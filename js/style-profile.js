// User-confirmed personal styling preferences. Kept separately from wardrobe items.
export const DEFAULT_STYLE_PROFILE = {
  version: 1,
  body: {
    heightInches: 63,
    bustInches: 40,
    waistInches: 34,
    hipInches: 44,
    measurementsApproximate: true,
    proportionsGenerallyStable: true
  },
  fit: {
    goals: ["balance proportions", "accentuate natural curves", "define waist where flattering", "create a longer-looking silhouette", "allow room around bust"],
    waistAndHipSilhouettes: ["fitted waist with fabric flowing over hips", "relaxed with waist definition through belt, tuck or styling"],
    hipAndThighFits: ["skim over curves", "follow curves", "loose and flowing"],
    preferredNecklines: ["V-neck", "sweetheart", "scoop", "square", "wrap", "draped"],
    avoidedNecklines: ["high neck", "neck-hugging"],
    croppedTops: "likes, especially with high-rise bottoms",
    bottomRise: ["mid-rise", "high-rise"],
    dressSilhouettes: ["wrap", "fit-and-flare", "bodycon", "straight or relaxed"],
    sleeves: "depends on outfit and occasion",
    exposureComfort: { midriff: "comfortable", back: "comfortable", shoulders: "comfortable", arms: "comfortable", legs: "comfortable" },
    bustSupport: "depends on garment"
  },
  fabrics: {
    preferred: ["cotton", "linen"],
    avoid: ["polyester satin-like finish"],
    likesStructuredGarments: true,
    layering: "limited in warm climate"
  },
  palette: {
    colourSeason: "Dark Autumn",
    temperature: "warm",
    preferredColours: ["burgundy", "wine", "red", "olive", "emerald", "sage", "pink", "mauve", "lavender"],
    dislikedColours: ["neon colours", "very cool colours"],
    styling: ["harmonious palettes", "neutrals with colour accents", "tonal outfits"],
    neutrals: "somewhat, but not regularly"
  },
  prints: {
    preferred: ["solid colours", "small delicate prints", "soft florals"],
    default: "mostly solid colours"
  },
  occasions: {
    priorities: ["lunches, brunches and coffee dates", "dinner dates and evening outings", "parties, birthdays and celebrations", "Indian ethnic wear", "travel and holidays"],
    daytimeEffort: "medium-high, venue-dependent",
    dinnerDirection: "elegance",
    partyDetails: ["sequins", "shimmer", "sheer fabrics", "statement silhouettes"],
    ethnicWear: {
      mostWorn: ["sarees", "suits"],
      everyday: "contemporary",
      formalOrSpecial: "traditional",
      blouseCutsAndDrapes: "existing owned styles are all acceptable"
    },
    travel: ["comfort", "rewearable pieces", "mix-and-match versatility", "photographs well"]
  },
  accessories: {
    jewelleryMetal: "gold",
    jewelleryStyle: "depends on clothing",
    beltsAndStylingDetails: ["belts", "scarves", "hair accessories", "sunglasses"],
    footwear: "all owned styles; choose by outfit and occasion",
    bags: ["handbags", "shoulder bags", "totes", "other owned bags"],
    leastPreferredBag: "clutch",
    heelHeight: "no fixed restriction"
  },
  stylingApproach: {
    generationDirections: ["safe", "experimental", "bold"],
    discovery: "open to unfamiliar combinations and learning how to dress for occasions",
    wardrobeFirst: true,
    suggestPurchasesOnlyWhenMeaningful: true,
    rejectForcedCombinations: true,
    explanationDefault: "brief reason why the pieces work together",
    expandableExplanation: "styling instructions including tucking, draping, sleeves, jewellery and footwear",
    seasonControl: ["summer", "winter"],
    weatherAutoDetection: false
  },
  learning: {
    wornCountsAsPositive: true,
    ratingOptions: ["Loved it", "Liked it", "Not for me", "Would change something"],
    rememberDislikedCombinations: true,
    revisitRejectedWhenContextChanges: true
  }
};
