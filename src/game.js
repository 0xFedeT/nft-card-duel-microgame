import { cardCatalog, getCardById, rarityMeta, rarityValue } from "./cards.js";

const weightedMintTable = [
  "tide-bulwark",
  "tide-bulwark",
  "tide-bulwark",
  "stone-mender",
  "stone-mender",
  "stone-mender",
  "ember-ronin",
  "ember-ronin",
  "void-jester",
  "void-jester",
  "neon-oracle",
  "solar-lancer",
];

export const startingHealth = 18;

export function mintPack({ count = 3, rng = Math.random, now = Date.now } = {}) {
  return Array.from({ length: count }, (_, index) => {
    const catalogId = weightedMintTable[Math.floor(rng() * weightedMintTable.length)];
    const card = getCardById(catalogId);
    const serial = Math.floor(rng() * 9000) + 1000;
    return {
      ...card,
      tokenId: `MOCK-${now()}-${index + 1}-${serial}`,
      mintedAt: new Date(now()).toISOString(),
      chainMode: "mock",
    };
  });
}

export function mintStarterSet({ now = Date.now } = {}) {
  return ["ember-ronin", "tide-bulwark", "neon-oracle"].map((id, index) => {
    const card = getCardById(id);
    return {
      ...card,
      tokenId: `MOCK-STARTER-${now()}-${index + 1}`,
      mintedAt: new Date(now()).toISOString(),
      chainMode: "mock",
    };
  });
}

export function buildCpuHand({ count = 5, rng = Math.random, now = Date.now } = {}) {
  return Array.from({ length: count }, (_, index) => {
    const card = cardCatalog[Math.floor(rng() * cardCatalog.length)];
    return {
      ...card,
      tokenId: `CPU-${now()}-${index + 1}`,
      chainMode: "cpu-simulated",
    };
  });
}

function attackModifier(attacker, defender, roundNumber) {
  let modifier = rarityMeta[attacker.rarity]?.boost ?? 0;

  if (attacker.trait === "low-guard-burn" && defender.defense <= 3) {
    modifier += 2;
  }

  if (attacker.trait === "first-vision" && roundNumber === 1) {
    modifier += 3;
  }

  if (attacker.trait === "punch-up" && rarityValue(defender) > rarityValue(attacker)) {
    modifier += 2;
  }

  return modifier;
}

function effectiveDefense(defender, attacker) {
  if (attacker.trait === "pierce") {
    return Math.max(0, defender.defense - 2);
  }

  return defender.defense;
}

function reduceIncoming(defender, damage) {
  if (defender.trait === "shield-wall") {
    return Math.max(1, damage - 2);
  }

  return damage;
}

function outgoingDamage(attacker, defender, roundNumber) {
  const rawDamage = attacker.attack + attackModifier(attacker, defender, roundNumber);
  const guardedDamage = rawDamage - effectiveDefense(defender, attacker);
  return Math.max(1, guardedDamage);
}

export function resolveRound(playerCard, cpuCard, roundNumber) {
  const playerRawDamage = outgoingDamage(playerCard, cpuCard, roundNumber);
  const cpuRawDamage = outgoingDamage(cpuCard, playerCard, roundNumber);
  const playerDamage = reduceIncoming(cpuCard, playerRawDamage);
  const cpuDamage = reduceIncoming(playerCard, cpuRawDamage);
  const playerHealing =
    playerCard.trait === "last-stand" && cpuDamage > playerDamage ? 2 : 0;
  const cpuHealing = cpuCard.trait === "last-stand" && playerDamage > cpuDamage ? 2 : 0;

  let outcome = "draw";
  if (playerDamage > cpuDamage) {
    outcome = "player";
  }
  if (cpuDamage > playerDamage) {
    outcome = "cpu";
  }

  return {
    outcome,
    playerDamage,
    cpuDamage,
    playerHealing,
    cpuHealing,
    playerAttackTotal: playerCard.attack + attackModifier(playerCard, cpuCard, roundNumber),
    cpuAttackTotal: cpuCard.attack + attackModifier(cpuCard, playerCard, roundNumber),
    cpuDefenseUsed: effectiveDefense(cpuCard, playerCard),
    playerDefenseUsed: effectiveDefense(playerCard, cpuCard),
  };
}

export function applyRound(state, playerCard, cpuCard) {
  const result = resolveRound(playerCard, cpuCard, state.round);
  const nextPlayerHealth = clampHealth(
    state.playerHealth - result.cpuDamage + result.playerHealing,
  );
  const nextCpuHealth = clampHealth(state.cpuHealth - result.playerDamage + result.cpuHealing);
  const usedTokenIds = new Set(state.usedTokenIds);
  usedTokenIds.add(playerCard.tokenId);

  let status = "active";
  if (nextCpuHealth <= 0 && nextPlayerHealth <= 0) {
    status = result.playerDamage >= result.cpuDamage ? "won" : "lost";
  } else if (nextCpuHealth <= 0) {
    status = "won";
  } else if (nextPlayerHealth <= 0) {
    status = "lost";
  } else if (usedTokenIds.size >= state.collectionSize) {
    status = nextPlayerHealth >= nextCpuHealth ? "won" : "lost";
  }

  return {
    ...state,
    status,
    round: state.round + 1,
    playerHealth: nextPlayerHealth,
    cpuHealth: nextCpuHealth,
    usedTokenIds,
    lastResult: {
      ...result,
      playerCard,
      cpuCard,
      round: state.round,
    },
  };
}

export function createDuelState(collectionSize) {
  return {
    status: "active",
    round: 1,
    playerHealth: startingHealth,
    cpuHealth: startingHealth,
    usedTokenIds: new Set(),
    collectionSize,
    lastResult: null,
  };
}

function clampHealth(value) {
  return Math.max(0, Math.min(startingHealth, value));
}
