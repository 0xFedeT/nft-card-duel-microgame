import { describe, expect, it } from "vitest";
import { getCardById } from "../src/cards.js";
import { applyRound, createDuelState, mintPack, resolveRound, startingHealth } from "../src/game.js";

describe("mock minting", () => {
  it("mints playable NFT cards with token IDs and stats", () => {
    const pack = mintPack({
      count: 3,
      rng: () => 0,
      now: () => 1000,
    });

    expect(pack).toHaveLength(3);
    expect(pack[0].tokenId).toContain("MOCK-1000-1");
    expect(pack[0].chainMode).toBe("mock");
    expect(pack[0].attack).toBeGreaterThan(0);
    expect(pack[0].defense).toBeGreaterThan(0);
  });
});

describe("battle resolution", () => {
  it("uses card traits and rarity in combat math", () => {
    const player = getCardById("ember-ronin");
    const cpu = getCardById("void-jester");
    const result = resolveRound(player, cpu, 2);

    expect(result.playerDamage).toBeGreaterThan(1);
    expect(result.playerAttackTotal).toBe(player.attack + 3);
  });

  it("applies played cards to duel state and can end in victory", () => {
    const state = {
      ...createDuelState(1),
      cpuHealth: 2,
    };
    const player = getCardById("solar-lancer");
    const cpu = getCardById("tide-bulwark");
    const next = applyRound(state, { ...player, tokenId: "player-1" }, { ...cpu, tokenId: "cpu-1" });

    expect(next.cpuHealth).toBeLessThan(2);
    expect(next.status).toBe("won");
    expect(next.usedTokenIds.has("player-1")).toBe(true);
  });

  it("never overheals beyond starting health", () => {
    const state = {
      ...createDuelState(1),
      playerHealth: startingHealth,
    };
    const player = getCardById("stone-mender");
    const cpu = getCardById("solar-lancer");
    const next = applyRound(state, { ...player, tokenId: "player-1" }, { ...cpu, tokenId: "cpu-1" });

    expect(next.playerHealth).toBeLessThanOrEqual(startingHealth);
  });
});
