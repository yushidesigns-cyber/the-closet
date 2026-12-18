// Calls the Anthropic Messages API directly from the browser using the
// user's own API key (entered in Settings, stored in this device's
// IndexedDB and included in exported backups on request — never sent
// anywhere but api.anthropic.com). Anthropic disables client-side use of its SDKs by
// default because a key embedded in browser JS is visible to anyone
// inspecting network requests; the "dangerous direct browser access" header
// below is Anthropic's own documented opt-in for exactly this shape of app
// (a personal, single-user tool running entirely in one person's browser).
const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-5-5';
const EFFORT = 'medium';

async function callClaude(apiKey, body, workspaceId) {
  let res;
  try {
    res = await fetch(API_URL, {
      method: 'POST',
      headers: Object.assign({
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      }, workspaceId ? { 'anthropic-workspace-id': workspaceId } : {}),
      body: JSON.stringify(body)
    });
  } catch (e) {
    throw new Error('Could not reach Claude — check your connection and try again.');
  }
  if (!res.ok) {
    let msg = 'Claude API error (' + res.status + ').';
    try { const err = await res.json(); if (err && err.error && err.error.message) msg = err.error.message; } catch (e) { /* non-JSON error body */ }
    if (res.status === 401) msg = 'That API key was rejected. Check it in Settings.';
    if (res.status === 429) msg = 'Rate limited by Claude — wait a moment and try again.';
    // "identity-linked" API keys span multiple workspaces and reject every
    // request until told which workspace to run in — surface that as a
    // pointer to the field we added for it rather than the raw API wording.
    if (res.status === 400 && /workspace/i.test(msg)) msg = 'This API key needs a Workspace ID too — add it in Settings under Claude fashion match.';
    throw new Error(msg);
  }
  const data = await res.json();
  const textBlock = (data.content || []).find(b => b.type === 'text');
  if (!textBlock) throw new Error('Claude returned no usable response.');
  try { return JSON.parse(textBlock.text); } catch (e) { throw new Error("Could not parse Claude's response."); }
}

// Downscales+recompresses a photo before it goes anywhere near the API —
// wardrobe/camera photos are far larger than useful here, and image cost is
// pixel-driven, so this is what keeps a multi-candidate match affordable.
export function resizeImageToBase64(blob, maxEdge) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        const scale = maxEdge / Math.max(width, height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      resolve({ base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mediaType: 'image/jpeg' });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')); };
    img.src = url;
  });
}

// Stage 1: look at the inspiration photo alone and describe it in terms of
// this wardrobe's own vocabulary (exact category/jewellery-type names), so
// the result can be used to pull real candidates out of the closet.
export async function analyzeInspiration(apiKey, base64, mediaType, cats, jtypes, moods, workspaceId) {
  const schema = {
    type: 'object',
    properties: {
      mood: { type: 'string', enum: moods },
      summary: { type: 'string' },
      slots: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            category: { type: 'string', enum: cats },
            jtype: { type: 'string', enum: jtypes.concat(['']) },
            description: { type: 'string' }
          },
          required: ['category', 'jtype', 'description'],
          additionalProperties: false
        }
      }
    },
    required: ['mood', 'summary', 'slots'],
    additionalProperties: false
  };
  const prompt = 'This is a photo of an outfit someone likes — the inspiration, not necessarily their own clothes. ' +
    'List every distinct wearable piece visible as a "slot": the main garment(s), each jewellery piece as its own slot, footwear, and a bag if visible. ' +
    'For "category" use exactly one of the allowed category names. For a jewellery slot, set "jtype" to exactly one of the allowed jewellery type names; for every non-jewellery slot set "jtype" to an empty string. ' +
    'In "description", note that piece\'s color(s), pattern, and style in one short sentence — it will be used to find visually similar pieces later. ' +
    'In "summary", describe the overall look in one sentence. Pick the single closest "mood" from the allowed list.';
  const body = {
    model: MODEL,
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
        { type: 'text', text: prompt }
      ]
    }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema } }
  };
  const result = await callClaude(apiKey, body, workspaceId);
  result.slots = (result.slots || []).map(s => ({ ...s, jtype: s.jtype || null }));
  return result;
}

// Stage 2: show Claude the inspiration photo again alongside real candidate
// photos pulled from the closet (already filtered to the right category by
// the caller), and ask it to actually compare them visually slot by slot.
export async function matchCandidates(apiKey, base64, mediaType, slots, workspaceId) {
  const content = [
    { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
    { type: 'text', text: "That's the inspiration photo. Below are real candidate pieces from this person's own wardrobe, grouped by slot. For each slot, pick the single candidate that is the closest visual match to what that slot needs (color, pattern, silhouette, style) — not just the same category. If none of a slot's candidates are a reasonable match, set has_match to false for that slot rather than forcing a pick." }
  ];
  slots.forEach((sl, i) => {
    content.push({ type: 'text', text: 'Slot ' + i + ' (' + (sl.jtype || sl.category) + '): ' + sl.description });
    sl.images.forEach(img => {
      content.push({ type: 'text', text: 'Item id=' + img.id + ':' });
      content.push({ type: 'image', source: { type: 'base64', media_type: img.mediaType, data: img.base64 } });
    });
  });
  const schema = {
    type: 'object',
    properties: {
      slot_matches: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            slot_index: { type: 'integer' },
            has_match: { type: 'boolean' },
            best_item_id: { type: 'integer' },
            confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
            reasoning: { type: 'string' },
            alternate_item_ids: { type: 'array', items: { type: 'integer' } }
          },
          required: ['slot_index', 'has_match', 'best_item_id', 'confidence', 'reasoning', 'alternate_item_ids'],
          additionalProperties: false
        }
      }
    },
    required: ['slot_matches'],
    additionalProperties: false
  };
  const body = {
    model: MODEL,
    max_tokens: 2000,
    messages: [{ role: 'user', content }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema } }
  };
  return callClaude(apiKey, body, workspaceId);
}


// Evaluate a complete outfit using the actual wardrobe photos. The response
// separates general styling judgement from the user's learned preferences.
export async function evaluateOutfit(apiKey, outfit, mood, workspaceId) {
  const content = [];
  outfit.forEach((piece, index) => {
    content.push({ type: 'text', text:
      'Piece ' + (index + 1) + ' | slot: ' + piece.label +
      ' | item: ' + piece.name + ' | category: ' + piece.category +
      ' | subtype: ' + (piece.sub || 'not specified') +
      ' | photo available: ' + (piece.photoAvailable ? 'yes' : 'no') + '\n' +
      ' | wardrobe tags: ' + (piece.moods || []).join(', ') +
      ' | user likes: ' + (piece.fav ? 'starred' : 'not starred') +
      ' | wears: ' + piece.wears
    });
    if (piece.base64) content.push({ type: 'image', source: { type: 'base64', media_type: piece.mediaType, data: piece.base64 } });
  });
  content.push({ type: 'text', text:
    'Judge this real outfit for the mood "' + mood + '". Use the photos as the primary evidence. ' +
    'Assess colour harmony, proportions and silhouette, pattern/texture balance, style consistency, accessory balance and suitability for the selected mood. ' +
    'Do not invent garment details that cannot be seen. Be candid but constructive. A high score is not required. ' +
    'General styling judgement must be independent of the wearer\'s personal taste signals. Personal signals are only weak context. ' +
    'If a piece is missing a photo, say so in limitations. Recommend specific changes only using the pieces shown. ' +
    'If the combination is weak, say that clearly and give practical changes. Do not force praise.'
  });
  const schema = {
    type: 'object',
    properties: {
      score: { type: 'integer', minimum: 0, maximum: 100 },
      verdict: { type: 'string', enum: ['Strong combination', 'Works with a few changes', 'Needs reworking'] },
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      concerns: { type: 'array', items: { type: 'string' } },
      changes: { type: 'array', items: { type: 'string' } },
      mood_fit: { type: 'string' },
      limitations: { type: 'array', items: { type: 'string' } }
    },
    required: ['score', 'verdict', 'summary', 'strengths', 'concerns', 'changes', 'mood_fit', 'limitations'],
    additionalProperties: false
  };
  const body = {
    model: MODEL,
    max_tokens: 1800,
    messages: [{ role: 'user', content }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema } }
  };
  return callClaude(apiKey, body, workspaceId);
}


// Select a complete, visually coherent outfit from real wardrobe candidates.
export async function styleOutfit(apiKey, mood, slots, workspaceId, tier = 'Safe') {
  const content = [{
    type: 'text',
    text: 'You are a highly discerning personal stylist. Build ONE complete, wearable outfit for the occasion/mood: "' + mood + '". STYLING DIRECTION: ' + tier + '. ' + (tier === 'Safe' ? 'Choose a polished, harmonious and dependable combination. Prioritise proven pairings, the user’s likely preferences and easy-to-wear styling. Avoid unnecessary risk. ' : tier === 'Experimental' ? 'Explore fresh, less obvious combinations from the available wardrobe. Try unexpected but coherent colour, texture, silhouette or accessory pairings. Avoid defaulting to the most familiar combinations. Keep the result wearable and intentional. ' : 'Create a confident, statement-making look using the strongest available pieces. Be more adventurous with silhouette, contrast, colour, texture and accessories, while maintaining visual coherence and occasion suitability. Do not choose novelty at the expense of fit or quality. ') + 'The slot list identifies required and optional pieces. REQUIRED: Saree outfits must include both a saree and a blouse; lehenga outfits must include both lehenga and blouse; separates outfits must include BOTH a top and a bottom; dresses, suits and jumpsuits must include their main garment. Never return an incomplete required combination. If no candidate works, return null for that slot and explain the limitation so the app can reject the incomplete outfit. Compare the actual photos first and treat visual profiles as supporting evidence. A top and bottom must look like an intentional pair, not merely belong to their categories. For saree/blouse and lehenga/blouse, carefully compare fabric appearance, sheen, weight, texture, embroidery, print, colour temperature and formality. Reject material clashes, competing prints, mismatched levels of ornamentation and combinations that look like unrelated sets. Check colour harmony, undertones, pattern scale, texture balance, silhouette, proportion and occasion fit. Avoid duplicate jewellery sets: if a necklace photo visibly includes matching earrings, do not select separate earrings unless the user has a clearly distinct pair and the combination is intentional. Accessories are optional and must improve the outfit, not fill every slot. Prefer fewer pieces over clutter. Locked pieces are fixed and must be retained. Never invent a piece or return an ID not listed for that slot. Give a short, specific reason for each selected piece and a concise explanation of the overall visual direction. If a candidate has no photo or profile, treat its evidence as limited and do not make confident claims about its material.'
  }];
  slots.forEach((slot, index) => {
    content.push({ type: 'text', text: 'SLOT ' + index + ' | ' + slot.label + (slot.locked ? ' | LOCKED: select this exact item' : '') });
    slot.candidates.forEach(candidate => {
      content.push({ type: 'text', text:
        'Candidate id=' + candidate.id + ' | name=' + candidate.name +
        ' | category=' + candidate.category + ' | subtype=' + (candidate.subtype || '') +
        ' | user tags=' + (candidate.moods || []).join(', ') +
        ' | visual profile=' + JSON.stringify(candidate.profile || {}) +
        ' | photo=' + (candidate.base64 ? 'attached' : 'not available')
      });
      if (candidate.base64) content.push({ type: 'image', source: { type: 'base64', media_type: candidate.mediaType, data: candidate.base64 } });
    });
  });
  const schema = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      styleDirection: { type: 'string' },
      selections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            slot_index: { type: 'integer' },
            item_id: { type: ['integer', 'null'] },
            reason: { type: 'string' }
          },
          required: ['slot_index', 'item_id', 'reason'],
          additionalProperties: false
        }
      },
      cautions: { type: 'array', items: { type: 'string' } }
    },
    required: ['summary', 'styleDirection', 'selections', 'cautions'],
    additionalProperties: false
  };
  const body = {
    model: MODEL,
    max_tokens: 1800,
    messages: [{ role: 'user', content }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema } }
  };
  return callClaude(apiKey, body, workspaceId);
}

// Build a structured visual profile from one real wardrobe photo.
export async function analyzeWardrobeItem(apiKey, base64, mediaType, item, workspaceId) {
  const schema = {
    type: 'object',
    properties: {
      garmentType: { type: 'string' },
      subtype: { type: 'string' },
      primaryColors: { type: 'array', items: { type: 'string' } },
      secondaryColors: { type: 'array', items: { type: 'string' } },
      pattern: { type: 'string' },
      print: { type: 'string' },
      texture: { type: 'string' },
      fabricAppearance: { type: 'string' },
      fit: { type: 'string' },
      silhouette: { type: 'string' },
      shape: { type: 'string' },
      formality: { type: 'string', enum: ['Very casual', 'Casual', 'Smart casual', 'Formal', 'Occasionwear', 'Unclear'] },
      occasions: { type: 'array', items: { type: 'string' } },
      styleTraits: { type: 'array', items: { type: 'string' } },
      visualNotes: { type: 'string' },
      uncertain: { type: 'array', items: { type: 'string' } }
    },
    required: ['garmentType','subtype','primaryColors','secondaryColors','pattern','print','texture','fabricAppearance','fit','silhouette','shape','formality','occasions','styleTraits','visualNotes','uncertain'],
    additionalProperties: false
  };
  const prompt = 'Analyse this single wardrobe item from its photograph. The user-entered category is ' + (item.category || 'not specified') +
    ' and subtype is ' + (item.subtype || 'not specified') + '. Identify only what the photo supports. ' +
    'Describe garment type and subtype, visible colours, pattern/print, texture and fabric appearance, fit, silhouette and shape, formality, likely occasions and style character. ' +
    'Use concise plain-language values. Colours should be specific but not overconfident. If fabric composition cannot be identified visually, describe its appearance rather than guessing the material. ' +
    'For jewellery, bags and footwear, adapt fit/silhouette/shape fields to the object or use an empty string where not applicable. ' +
    'Do not infer brand, price, exact fabric composition or hidden construction. Put uncertain observations in uncertain. Keep the original item category intact; this profile supplements rather than replaces the user category.';
  const body = {
    model: MODEL,
    max_tokens: 1600,
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
      { type: 'text', text: prompt }
    ] }],
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema } }
  };
  return callClaude(apiKey, body, workspaceId);
}
