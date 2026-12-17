// Fashion IQ's guided, local-first style profile. UI adapted from the supplied onboarding HTML.
const S=[
 {t:"Body & measurements",short:"Body",d:"Used only to judge fit and proportion. Drag each ruler, or leave it blank.",q:[
  {id:"height",q:"How tall are you?",m:{u:["cm","ft/in"],min:140,max:190,def:160,step:1}},
  {id:"weight",q:"What is your weight?",m:{u:["kg","lb"],min:35,max:130,def:60,step:1}},
  {id:"bust",q:"What is your bust measurement?",m:{u:["in","cm"],min:28,max:50,def:34,step:.5}},
  {id:"waist",q:"What is your waist measurement?",m:{u:["in","cm"],min:22,max:46,def:28,step:.5}},
  {id:"hip",q:"What is your hip measurement?",m:{u:["in","cm"],min:30,max:54,def:38,step:.5}},
  {id:"emphasise",q:"What would you like your outfits to emphasise?",o:["Waist","Shoulders","Collarbones","Arms","Legs","Height / long lines","Curves","A balanced silhouette","Face — via necklines and colour","Comfort over emphasis"]}]},
 {t:"Fit & silhouettes",short:"Fit",d:"How you like clothes to sit on you.",q:[
  {id:"fitWaistHip",q:"How do you like clothes to fit at the waist and hips?",o:["Fitted and defined","Belted","Skims the body","Relaxed","Oversized","Wrap styles","Peplum","Empire line","Depends on the outfit"]},
  {id:"bottomFit",q:"How should bottoms fit around your hips and thighs?",o:["Skinny / close fit","Straight","Slim straight","Wide-leg","Flared / bootcut","Relaxed / mom fit","Barrel","Palazzo","Tapered","Stretch for comfort"]},
  {id:"necklinesLove",q:"Which necklines do you enjoy?",o:["V-neck","Scoop","Square","Sweetheart","Boat / bateau","Halter","Off-shoulder","One-shoulder","High neck","Collared","Crew","Cowl","Keyhole","Mandarin collar"]},
  {id:"necklinesAvoid",q:"Which necklines or cuts do you avoid?",o:["Deep V / plunging","High neck","Turtleneck","Off-shoulder","Strapless","Halter","Boat neck","Crew neck","Backless","High slits","Bodycon cuts","None — I'm open"]},
  {id:"cropped",q:"How do you feel about cropped tops?",o:["Love them","With high-rise bottoms only","Slightly cropped only","Under a layer or jacket","For holidays or parties","Not for me"]},
  {id:"rise",q:"Which bottom rises do you prefer?",o:["High-rise","Mid-rise","Low-rise","Paper-bag waist","Elasticated waist","Depends on the top"]},
  {id:"dresses",q:"Which dress silhouettes do you enjoy?",o:["Wrap","A-line","Fit-and-flare","Slip","Shift","Shirt dress","Bodycon","Sheath","Maxi","Midi","Mini","Tiered","Empire","Sweater dress","I rarely wear dresses"]},
  {id:"skin",q:"How comfortable are you showing midriff, back, shoulders, arms and legs?",o:["Midriff — yes","Back — yes","Shoulders — yes","Arms — yes","Legs above the knee — yes","Legs below the knee only","Keep arms covered","Keep midriff covered","Keep back covered","Depends on the occasion","More coverage overall"]},
  {id:"support",q:"What kind of bust support or room do you prefer?",o:["Built-in support","Room for a regular bra","Bralette-friendly","Strapless-bra friendly","Extra room at the bust","Firm, structured cups","Soft and unstructured","No preference"]}]},
 {t:"Fabrics & colours",short:"Fabrics & colour",d:"What feels good on your skin and what looks good on you.",q:[
  {id:"fabricsLove",q:"Which fabrics do you enjoy wearing?",o:["Cotton","Linen","Silk","Satin","Chiffon","Georgette","Crepe","Denim","Knits","Wool","Cashmere","Leather","Velvet","Chanderi","Mulmul","Khadi","Organza"]},
  {id:"fabricsAvoid",q:"Which fabrics or finishes do you dislike?",o:["Polyester","Sequins","Shiny satin","Sheer fabrics","Heavy embroidery","Scratchy wool","Stiff fabrics","Clingy jersey","Synthetic linings","Faux leather","Distressed / ripped","None"]},
  {id:"structure",one:1,q:"Do you prefer structured, soft, draped or a mix?",o:["Structured","Soft","Draped","A mix","Depends on the occasion"]},
  {id:"layering",q:"How do you feel about layering?",o:["Love layering","Light layers only","Jackets and blazers","Shrugs and cardigans","Dupattas and stoles","Only in cooler weather","Keep it simple"]},
  {id:"season",one:1,q:"Do you know your colour season?",o:["Spring","Summer","Autumn","Winter","Not sure — help me find it"]},
  {id:"temp",one:1,q:"Do you prefer warm, cool or neutral colours?",o:["Warm","Cool","Neutral","A mix","Not sure"]},
  {id:"coloursLove",q:"Which colours do you love wearing?",o:["Black","White","Ivory / cream","Beige","Brown","Grey","Navy","Blue","Green","Olive","Red","Maroon","Pink","Blush","Yellow","Mustard","Orange","Rust","Purple","Lavender","Teal","Gold","Silver"]},
  {id:"coloursAvoid",q:"Which colours do you avoid?",o:["Black","White","Beige","Brown","Grey","Neon","Pastels","Red","Pink","Yellow","Orange","Green","Purple","None"]},
  {id:"combine",q:"How do you like colours combined?",o:["Monochrome","Tonal shades","Neutrals with one accent","Contrasting","Colour-blocking","Complementary pairs","Print with plain","All neutrals"]},
  {id:"prints",q:"What prints and patterns do you enjoy?",o:["Solids only","Stripes","Checks / plaid","Florals","Polka dots","Animal print","Geometric","Abstract","Paisley","Block print","Bandhani","Ikat","Kalamkari","Tie-dye","Small prints only","Bold prints"]}]},
 {t:"Occasions & outfits",short:"Occasions",d:"Where you'll be wearing what Fashion IQ suggests.",q:[
  {id:"occasions",q:"What occasions should Fashion IQ style for?",o:["Work / office","Client meetings","Casual everyday","Weekend","Brunch","Date night","Parties","Weddings","Festivals / pujas","Travel","Gym / athleisure","Lounge / home","Formal events","Vacation"]},
  {id:"dayLevel",one:1,q:"How dressed up do you like to be for daytime occasions?",o:["Relaxed casual","Polished casual","Smart casual","Business casual","Dressed up"]},
  {id:"evening",q:"What is your preferred direction for evening outfits?",o:["Minimal and chic","Glamorous","Classic black","Bold colour","Sleek co-ords","Dresses","Tailored trousers","Indo-western","Sparkle or shine","Relaxed but elevated"]},
  {id:"party",q:"Are there party details you enjoy or avoid?",o:["Enjoy sequins","Avoid sequins","Enjoy metallics","Enjoy cut-outs","Avoid cut-outs","Enjoy feathers / fringe","Enjoy statement sleeves","Enjoy high slits","Avoid very short hemlines","Prefer flat-friendly looks"]},
  {id:"indian",q:"Which Indian outfits do you wear most?",o:["Kurta sets","Kurta with jeans","Saree","Lehenga","Anarkali","Salwar kameez","Sharara","Gharara","Palazzo sets","Indo-western","Co-ord sets","Dhoti pants","Kaftan"]},
  {id:"ethnicEveryday",q:"How do you prefer everyday ethnic styling?",o:["Simple and minimal","Cotton and handloom","Kurta with western bottoms","With a dupatta","Without a dupatta","Light jewellery","Juttis / kolhapuris","Sneakers with kurtas","Fusion layering"]},
  {id:"ethnicFormal",q:"How do you prefer formal or special ethnic styling?",o:["Traditional and heavy","Modern minimal","Pastel palette","Rich jewel tones","Statement jewellery","Heavy embroidery","Light embellishment","Drapes and concept sarees","Fusion / Indo-western"]},
  {id:"travel",q:"What matters most in travel outfits?",o:["Comfort","Wrinkle-free fabrics","Mix-and-match pieces","Layering for weather","Photo-ready looks","Light packing","Easy-care fabrics","Comfortable shoes","Modest options for local customs"]}]},
 {t:"Accessories",short:"Accessories",d:"The finishing pieces.",q:[
  {id:"metals",q:"Which jewellery metals do you prefer?",o:["Gold","Rose gold","Silver","Oxidised silver","Platinum / white gold","Mixed metals","Brass / antique","No preference"]},
  {id:"jewellery",q:"What jewellery styles do you enjoy?",o:["Minimal / dainty","Statement","Layered necklaces","Studs","Hoops","Jhumkas","Chandbalis","Kundan","Polki","Pearls","Temple jewellery","Rings","Bangles / kadas","Watches"]},
  {id:"accessories",q:"Which accessories do you enjoy?",o:["Belts","Scarves","Stoles / dupattas","Sunglasses","Hair accessories","Hats","Watches","Brooches","Potli bags","None really"]},
  {id:"footwear",q:"Which footwear styles do you wear?",o:["Sneakers","Flats / ballet flats","Loafers","Mules","Sandals","Juttis","Kolhapuris","Block heels","Stilettos","Wedges","Kitten heels","Ankle boots","Knee-high boots","Sports shoes"]},
  {id:"bags",q:"Which bag styles do you use?",o:["Tote","Shoulder bag","Crossbody","Backpack","Clutch","Potli","Mini bag","Baguette","Laptop bag","Belt bag"]},
  {id:"heels",q:"Do you have any heel-height or comfort limits?",o:["Flats only","Up to 2 inches","Up to 3 inches","Any height","Block heels only","No stilettos","Need cushioned soles","Long walking days","Comfort first"]}]},
 {t:"Your styling approach",short:"Approach",d:"How Fashion IQ should suggest and explain.",q:[
  {id:"adventure",one:1,q:"How adventurous should outfit suggestions be?",o:["Safe — familiar looks","Experimental — small stretches","Bold — push me","Show all three side by side"]},
  {id:"owned",one:1,q:"Should Fashion IQ prioritise clothes you already own?",o:["Only what I own","Mostly what I own","Mix in a few new pieces","Open to shopping suggestions"]},
  {id:"discover",one:1,q:"Are you open to discovering unfamiliar combinations?",o:["Yes, surprise me","Occasionally","Rarely","Not really"]},
  {id:"explain",one:1,q:"How much explanation do you want with each outfit?",o:["Just the outfit","One-line reason","Short styling notes","Detailed, expandable"]},
  {id:"seasonal",q:"Which seasonal styling options do you need?",o:["Summer","Monsoon","Winter","Transitional","Festive season","Wedding season","Holiday / travel","Rainy-day commuting"]},
  {id:"feedback",q:"How would you like to give outfit feedback?",o:["Like / dislike","Star rating","Save favourites","Mark as worn","Quick reason tags","Short written note","Swap one piece","Photo of the worn look"]}]}
];

const Q=S.flatMap((s,si)=>s.q.map(q=>({...q,si})));
const N=Q.length,R=S.length;
const MAP={
 height:"body.heightInches",weight:"body.weightKg",bust:"body.bustInches",waist:"body.waistInches",hip:"body.hipInches",emphasise:"body.fitGoals",
 fitWaistHip:"fit.waistAndHipSilhouettes",bottomFit:"fit.hipAndThighFits",necklinesLove:"fit.preferredNecklines",necklinesAvoid:"fit.avoidedNecklines",cropped:"fit.croppedTops",rise:"fit.bottomRise",dresses:"fit.dressSilhouettes",skin:"fit.exposureComfort",support:"fit.bustSupport",
 fabricsLove:"fabrics.preferred",fabricsAvoid:"fabrics.avoid",structure:"fabrics.construction",layering:"fabrics.layering",season:"palette.colourSeason",temp:"palette.temperature",coloursLove:"palette.preferredColours",coloursAvoid:"palette.dislikedColours",combine:"palette.styling",prints:"prints.preferred",
 occasions:"occasions.priorities",dayLevel:"occasions.daytimeEffort",evening:"occasions.dinnerDirection",party:"occasions.partyDetails",indian:"occasions.ethnicWear.mostWorn",ethnicEveryday:"occasions.ethnicWear.everyday",ethnicFormal:"occasions.ethnicWear.formalOrSpecial",travel:"occasions.travel",
 metals:"accessories.jewelleryMetal",jewellery:"accessories.jewelleryStyle",accessories:"accessories.beltsAndStylingDetails",footwear:"accessories.footwear",bags:"accessories.bags",heels:"accessories.heelHeight",
 adventure:"stylingApproach.generationDirections",owned:"stylingApproach.wardrobeFirst",discover:"stylingApproach.discovery",explain:"stylingApproach.explanationDefault",seasonal:"stylingApproach.seasonControl",feedback:"learning.ratingOptions"
};
const $=(root,id)=>root.querySelector('#'+id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=(obj,path)=>path.split('.').reduce((v,k)=>v?.[k],obj);
function baseValue(q,a){return a?.val??null}
function fmt(q,val,unit){
 if(val==null)return 'Not set';
 if(q.id==='height') return unit==='ft/in'?(()=>{let total=Math.round(val/2.54),ft=Math.floor(total/12),inch=total%12;return ft+'′ '+inch+'″'})():Math.round(val)+' cm';
 if(q.id==='weight') return unit==='lb'?Math.round(val*2.20462)+' lb':Math.round(val)+' kg';
 if(['bust','waist','hip'].includes(q.id)) return unit==='cm'?Math.round(val*2.54*10)/10+' cm':val+' in';
 return String(val);
}
function unitsFor(q){return q.m.u}
function rangeFor(q,unit){
 if(q.id==='height')return unit==='ft/in'?[55,75,1]:[140,190,1];
 if(q.id==='weight')return unit==='lb'?[77,287,1]:[35,130,1];
 if(['bust','waist','hip'].includes(q.id))return unit==='cm'?[q.m.min*2.54,q.m.max*2.54,1]:[q.m.min,q.m.max,q.m.step];
 return [q.m.min,q.m.max,q.m.step];
}
function toDisplay(q,val,unit){
 if(val==null)return null;
 if(q.id==='height')return unit==='ft/in'?Math.round(val/2.54):val;
 if(q.id==='weight')return unit==='lb'?Math.round(val*2.20462):val;
 if(['bust','waist','hip'].includes(q.id))return unit==='cm'?Math.round(val*2.54*10)/10:val;
 return val;
}
function toBase(q,val,unit){
 if(q.id==='height')return unit==='ft/in'?Math.round(val*2.54):val;
 if(q.id==='weight')return unit==='lb'?val/2.20462:val;
 if(['bust','waist','hip'].includes(q.id))return unit==='cm'?Math.round(val/2.54*2)/2:val;
 return val;
}
function legacyValue(profile,id){
 const v=get(profile,MAP[id]||'');
 if(v==null)return null;
 if(['height','bust','waist','hip'].includes(id))return Number(v);
 if(id==='weight')return Number(v);
 if(Array.isArray(v))return v;
 if(typeof v==='string' && ['emphasise','fitWaistHip','bottomFit','necklinesLove','necklinesAvoid','rise','dresses','skin','fabricsLove','fabricsAvoid','layering','coloursLove','coloursAvoid','combine','prints','occasions','party','indian','travel','jewellery','accessories','footwear','bags','heels','adventure','seasonal','feedback'].includes(id))return v.split(/,\s*/).filter(Boolean);
 return [v];
}
function persist(store,st){
 store.updateStyleProfile('onboarding',st);
 Object.entries(MAP).forEach(([id,path])=>{
  const a=st.a[id]; if(!a)return;
  let value;
  if(a.val!=null){
   value=['height','bust','waist','hip'].includes(id)?toBase(Q.find(q=>q.id===id),a.val,a.unit||Q.find(q=>q.id===id).m.u[0]):id==='weight'?toBase(Q.find(q=>q.id===id),a.val,a.unit||'kg'):a.val;
  } else if(a.sel?.length) value=Q.find(q=>q.id===id)?.one?a.sel[0]:a.sel;
  else value=null;
  store.updateStyleProfile(path,value);
 });
 store.updateStyleProfile('profileNotes',st.notes||{});
}
function count(st){return Q.filter(q=>{const a=st.a[q.id];return !!(a&&(a.val!=null||a.sel?.length))}).length}
function normalise(profile){
 const saved=profile.onboarding;
 if(saved?.a)return {p:Math.min(saved.p||0,R),a:saved.a||{},notes:saved.notes||{}};
 const st={p:0,a:{},notes:{}};
 Q.forEach(q=>{const v=legacyValue(profile,q.id);if(v==null)return;
  if(q.m){let base=Number(v);if(q.id==='height')base=Math.round(base*2.54);if(Number.isFinite(base)){const unit=q.m.u[0];st.a[q.id]={val:base,unit}}}
  else st.a[q.id]={sel:(Array.isArray(v)?v:[v]).filter(x=>q.o.includes(x)),unit:null};
 });
 st.notes=profile.profileNotes||{};return st;
}
function ruler(q,a){
 const unit=a.unit||q.m.u[0],base=a.val??null,[min,max,step]=rangeFor(q,unit),display=base==null?null:toDisplay(q,base,unit);
 const val=display==null?Math.round((min+max)/2):display;
 return '<div class="fiq-q" data-q="'+q.id+'"><div class="fiq-number">QUESTION '+(Q.findIndex(x=>x.id===q.id)+1)+'</div><h3>'+esc(q.q)+'</h3><p class="fiq-how">Drag to set. You can clear this measurement.</p><div class="fiq-ruler"><div class="fiq-ruler-top"><div class="fiq-ruler-value '+(base==null?'empty':'')+'" id="rv-'+q.id+'">'+esc(fmt(q,base,unit))+'</div><div class="fiq-units">'+unitsFor(q).map(u=>'<button type="button" data-unit="'+esc(u)+'" class="'+(u===unit?'on':'')+'">'+esc(u)+'</button>').join('')+'</div></div><input type="range" data-range="'+q.id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><div class="fiq-ticks"><span>'+esc(fmt(q,toBase(q,min,unit),unit))+'</span><span>'+esc(fmt(q,toBase(q,max,unit),unit))+'</span></div><button class="fiq-clear" type="button" data-clear="'+q.id+'">Clear measurement</button></div></div>';
}
function chips(q,a){
 const one=!!q.one;
 return '<div class="fiq-q '+(one?'one':'')+'" data-q="'+q.id+'"><div class="fiq-number">QUESTION '+(Q.findIndex(x=>x.id===q.id)+1)+'</div><h3>'+esc(q.q)+'</h3><p class="fiq-how">'+(one?'Choose one':'Select all that apply')+'</p><div class="fiq-chips" role="'+(one?'radiogroup':'group')+'" aria-label="'+esc(q.q)+'">'+q.o.map((o,k)=>'<button type="button" class="fiq-chip" data-choice="'+k+'" '+(one?'role="radio" aria-checked="'+!!a.sel?.includes(o)+'"':'aria-pressed="'+!!a.sel?.includes(o)+'"')+'>'+esc(o)+'</button>').join('')+'</div></div>';
}
function summary(st){
 return '<div class="fiq-review"><div class="fiq-intro"><div class="fiq-label">YOUR STYLE PROFILE</div><h2>Here’s what Fashion IQ will style from.</h2><p>Unanswered questions are left for Fashion IQ to learn over time.</p></div>'+S.map((s,si)=>'<section class="fiq-review-section"><div class="fiq-review-head"><h3>'+esc(s.t)+'</h3><button type="button" data-goto="'+si+'">Edit</button></div><dl>'+s.q.map(q=>{const a=st.a[q.id]||{sel:[]};const val=q.m?fmt(q,a.val,a.unit||q.m.u[0]):(a.sel||[]).join(' · ');return '<dt>'+esc(q.q)+'</dt><dd>'+(val&&val!=='Not set'?esc(val):'<span>Skipped</span>')+'</dd>'}).join('')+(st.notes[si]?.trim()?'<dt>Notes</dt><dd>'+esc(st.notes[si])+'</dd>':'')+'</dl></section>').join('')+'</div>';
}
export function renderStyleProfile(container,store){
 const profile=store.state.personalStyleProfile||{};
 let st=normalise(profile);
 const root=document.createElement('section');root.className='fiq-onboarding';
 function save(){persist(store,st);updateStatus()}
 function updateStatus(){
  const answered=count(st),saved=root.querySelector('#fiq-saved');
  if(saved)saved.innerHTML=answered+' of '+N+' answered<br>Saved on this device';
  const bar=root.querySelector('.fiq-progress-fill');
  if(bar)bar.style.width=(answered/N*100)+'%';
 }
 function goTo(next){
  if(!Number.isInteger(next)||next<0||next>R)return;
  st.p=next;draw();
  const scroller=root.closest('.screen');
  if(scroller)scroller.scrollTo({top:0,behavior:'auto'});
  else window.scrollTo({top:0,behavior:'auto'});
 }
 function draw(){
  const review=st.p===R;
  const tabs=S.map((s,i)=>'<button type="button" data-tab="'+i+'" class="'+(i===st.p?'on':'')+'" aria-selected="'+(i===st.p)+'">'+(i+1)+'. '+esc(s.short)+'</button>').join('')+
   '<button type="button" data-tab="'+R+'" class="'+(review?'on':'')+'" aria-selected="'+review+'">Review</button>';
  let body='';
  if(review)body=summary(st);
  else{
   const section=S[st.p],measure=section.q.filter(q=>q.m),choice=section.q.filter(q=>!q.m);
   body='<div class="fiq-intro"><div class="fiq-label">STEP '+(st.p+1)+' OF '+R+'</div><h2>'+esc(section.t)+'</h2><p>'+esc(section.d)+' Everything is optional.</p></div>';
   if(measure.length)body+='<div class="fiq-measures">'+measure.map(q=>ruler(q,st.a[q.id]||{})).join('')+'</div>';
   body+=choice.map(q=>chips(q,st.a[q.id]||{sel:[]})).join('');
   body+='<label class="fiq-note"><span class="fiq-label">ANYTHING ELSE ABOUT '+esc(section.short.toUpperCase())+'?</span><textarea data-note="'+st.p+'" placeholder="Optional: a fit note, a favourite piece, a rule you follow">'+esc(st.notes[st.p]||'')+'</textarea></label>';
  }
  root.innerHTML='<header class="fiq-header"><div class="fiq-head"><div><div class="fiq-label">THE CLOSET</div><h1>Fashion IQ</h1></div><div class="fiq-label">'+(review?'Review':'Step '+(st.p+1)+' of '+R)+'</div></div><nav class="fiq-tabs" aria-label="Profile sections">'+tabs+'</nav><div class="fiq-progress"><i class="fiq-progress-fill" style="width:'+(count(st)/N*100)+'%"></i></div></header><main class="fiq-main">'+body+'</main><footer class="fiq-footer"><span id="fiq-saved" class="fiq-saved">'+count(st)+' of '+N+' answered<br>Saved on this device</span><button type="button" class="fiq-btn" data-back '+(st.p===0?'hidden':'')+'>Back</button><button type="button" class="fiq-btn primary" data-next>'+(review?'Finish profile':st.p===R-1?'Review':'Continue')+'</button></footer>';
  bind();
 }
 function bind(){
  root.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();goTo(Number(btn.dataset.tab));}));
  const back=root.querySelector('[data-back]');
  if(back)back.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();goTo(Math.max(0,st.p-1));});
  const next=root.querySelector('[data-next]');
  if(next)next.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   if(st.p<R-1){goTo(st.p+1);return;}
   if(st.p===R-1){goTo(R);return;}
   persist(store,st);store.completeStyleProfile();store.set({settingsPage:'home',settingsProfileStep:0});
  });
  root.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   const q=Q.find(x=>x.id===btn.closest('[data-q]')?.dataset.q);if(!q)return;
   const a=st.a[q.id]||(st.a[q.id]={sel:[]}),choice=q.o[Number(btn.dataset.choice)];
   if(q.one)a.sel=a.sel[0]===choice?[]:[choice];
   else{const idx=a.sel.indexOf(choice);if(idx<0)a.sel.push(choice);else a.sel.splice(idx,1);}
   save();draw();
  }));
  root.querySelectorAll('[data-unit]').forEach(btn=>btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   const q=Q.find(x=>x.id===btn.closest('[data-q]')?.dataset.q);if(!q)return;
   const a=st.a[q.id]||(st.a[q.id]={val:null});
   const oldUnit=a.unit||q.m.u[0],oldVal=a.val;a.unit=btn.dataset.unit;
   if(oldVal!=null){const display=toDisplay(q,oldVal,oldUnit);a.val=toBase(q,display,a.unit);}
   save();draw();
  }));
  root.querySelectorAll('[data-clear]').forEach(btn=>btn.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();const q=Q.find(x=>x.id===btn.dataset.clear);if(!q)return;
   st.a[q.id]=st.a[q.id]||{};st.a[q.id].val=null;save();draw();
  }));
  root.querySelectorAll('[data-range]').forEach(input=>input.addEventListener('input',()=>{
   const q=Q.find(x=>x.id===input.dataset.range);if(!q)return;
   const a=st.a[q.id]||(st.a[q.id]={});a.unit=a.unit||q.m.u[0];a.val=toBase(q,Number(input.value),a.unit);
   const value=root.querySelector('#rv-'+q.id);if(value){value.textContent=fmt(q,a.val,a.unit);value.classList.remove('empty');}
   save();
  }));
  root.querySelectorAll('[data-note]').forEach(input=>input.addEventListener('input',()=>{st.notes[Number(input.dataset.note)]=input.value;save();}));
  root.querySelectorAll('[data-goto]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();goTo(Number(btn.dataset.goto));}));
 }
 draw();container.appendChild(root);return root;
}
