export const rarityMeta = {
  common: {
    label: "Common",
    boost: 0,
  },
  rare: {
    label: "Rare",
    boost: 1,
  },
  epic: {
    label: "Epic",
    boost: 2,
  },
};

export const cardCatalog = [
  {
    id: "ember-ronin",
    name: "Ember Ronin",
    rarity: "rare",
    attack: 7,
    defense: 2,
    rune: "ER",
    element: "ember",
    palette: "ember",
    trait: "low-guard-burn",
    traitName: "Low Guard Burn",
    description: "+2 damage against cards with 3 or less defense.",
  },
  {
    id: "tide-bulwark",
    name: "Tide Bulwark",
    rarity: "common",
    attack: 4,
    defense: 7,
    rune: "TB",
    element: "tide",
    palette: "tide",
    trait: "shield-wall",
    traitName: "Shield Wall",
    description: "Takes 2 less incoming damage each clash.",
  },
  {
    id: "neon-oracle",
    name: "Neon Oracle",
    rarity: "epic",
    attack: 5,
    defense: 4,
    rune: "NO",
    element: "neon",
    palette: "neon",
    trait: "first-vision",
    traitName: "First Vision",
    description: "+3 attack during round one.",
  },
  {
    id: "void-jester",
    name: "Void Jester",
    rarity: "rare",
    attack: 6,
    defense: 3,
    rune: "VJ",
    element: "void",
    palette: "void",
    trait: "punch-up",
    traitName: "Punch Up",
    description: "+2 attack when facing a higher-rarity card.",
  },
  {
    id: "stone-mender",
    name: "Stone Mender",
    rarity: "common",
    attack: 3,
    defense: 6,
    rune: "SM",
    element: "stone",
    palette: "stone",
    trait: "last-stand",
    traitName: "Last Stand",
    description: "Heals 2 health after losing a clash.",
  },
  {
    id: "solar-lancer",
    name: "Solar Lancer",
    rarity: "epic",
    attack: 8,
    defense: 3,
    rune: "SL",
    element: "solar",
    palette: "solar",
    trait: "pierce",
    traitName: "Pierce",
    description: "Ignores 2 points of enemy defense.",
  },
];

export function getCardById(id) {
  return cardCatalog.find((card) => card.id === id);
}

export function rarityValue(card) {
  const order = {
    common: 1,
    rare: 2,
    epic: 3,
  };
  return order[card.rarity] ?? 0;
}
