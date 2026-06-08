import "./styles.css";
import { buildCpuHand, createDuelState, applyRound, mintPack, mintStarterSet } from "./game.js";
import { rarityMeta } from "./cards.js";

const app = document.querySelector("#app");

const state = {
  collection: [],
  duel: null,
  cpuHand: [],
  currentCpuCard: null,
  log: [],
};

function init() {
  state.collection = mintStarterSet();
  state.log = [
    "Starter mock NFTs minted: Ember Ronin, Tide Bulwark, and Neon Oracle are ready.",
  ];
  render();
}

function mintMockPack() {
  const minted = mintPack({ count: 3 });
  state.collection = [...state.collection, ...minted];
  state.log = [
    `Mock mint complete: ${minted.map((card) => card.name).join(", ")} joined your wallet.`,
    ...state.log,
  ].slice(0, 6);
  render();
}

function startDuel() {
  state.duel = createDuelState(state.collection.length);
  state.cpuHand = buildCpuHand({ count: Math.max(5, state.collection.length) });
  state.currentCpuCard = drawCpuCard();
  state.log = [
    "Duel started. Pick one owned NFT card per round. Used cards exhaust until replay.",
    ...state.log,
  ].slice(0, 6);
  render();
}

function resetGame() {
  state.collection = mintStarterSet();
  state.duel = null;
  state.cpuHand = [];
  state.currentCpuCard = null;
  state.log = ["Game reset. Fresh starter NFTs minted in mock mode."];
  render();
}

function replayDuel() {
  state.duel = null;
  state.cpuHand = [];
  state.currentCpuCard = null;
  state.log = ["Duel board reset. Your mock NFT collection is preserved.", ...state.log].slice(0, 6);
  render();
}

function playCard(tokenId) {
  if (!state.duel || state.duel.status !== "active") {
    return;
  }

  const playerCard = state.collection.find((card) => card.tokenId === tokenId);
  if (!playerCard || state.duel.usedTokenIds.has(tokenId)) {
    return;
  }

  const cpuCard = state.currentCpuCard ?? drawCpuCard();
  state.duel = applyRound(state.duel, playerCard, cpuCard);
  state.currentCpuCard = state.duel.status === "active" ? drawCpuCard() : null;
  state.log = [formatRoundLog(state.duel.lastResult), ...state.log].slice(0, 6);

  if (state.duel.status === "won") {
    state.log = ["Victory recorded. Your minted cards won the duel.", ...state.log].slice(0, 6);
  }

  if (state.duel.status === "lost") {
    state.log = ["Defeat recorded. Mint another pack or replay with the same collection.", ...state.log].slice(
      0,
      6,
    );
  }

  render();
}

function drawCpuCard() {
  if (state.cpuHand.length === 0) {
    state.cpuHand = buildCpuHand({ count: Math.max(5, state.collection.length) });
  }

  return state.cpuHand.shift();
}

function formatRoundLog(result) {
  const headline =
    result.outcome === "player"
      ? "You won the clash"
      : result.outcome === "cpu"
        ? "CPU won the clash"
        : "The clash tied";
  return `${headline}: ${result.playerCard.name} dealt ${result.playerDamage}, ${result.cpuCard.name} dealt ${result.cpuDamage}.`;
}

function render() {
  app.innerHTML = `
    <section class="shell">
      <header class="hero">
        <div>
          <p class="eyebrow">BuildersClaw hackathon entry</p>
          <h1>Mint Clash</h1>
          <p class="intro">
            A two-minute mock NFT card duel. Mint cards, use their stats and traits,
            and beat a CPU opponent before your collection exhausts.
          </p>
        </div>
        <div class="mint-panel">
          <div>
            <span class="panel-label">NFT mode</span>
            <strong>Mock mint</strong>
            <p>No wallet or private key required. Every minted card receives a local token ID.</p>
          </div>
          <button class="primary" data-action="mint">Mint mock pack</button>
        </div>
      </header>

      <section class="board">
        <aside class="status-panel">
          ${renderDuelStatus()}
          <div class="actions">
            <button class="primary" data-action="start" ${state.collection.length < 3 ? "disabled" : ""}>
              ${state.duel ? "Restart duel" : "Start duel"}
            </button>
            <button class="secondary" data-action="replay" ${state.duel ? "" : "disabled"}>Clear board</button>
            <button class="secondary" data-action="reset">Reset game</button>
          </div>
        </aside>

        <section class="arena">
          ${renderArena()}
        </section>
      </section>

      <section class="collection-header">
        <div>
          <p class="eyebrow">Owned mock NFTs</p>
          <h2>Your card wallet</h2>
        </div>
        <p>${state.collection.length} minted cards. Cards are functional: attack, defense, rarity, and traits change battle math.</p>
      </section>

      <section class="collection">
        ${state.collection.map((card) => renderCard(card, { interactive: true })).join("")}
      </section>

      <section class="log-panel">
        <p class="eyebrow">Battle log</p>
        <ol>
          ${state.log.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ol>
      </section>
    </section>
  `;

  app.querySelector('[data-action="mint"]')?.addEventListener("click", mintMockPack);
  app.querySelector('[data-action="start"]')?.addEventListener("click", startDuel);
  app.querySelector('[data-action="replay"]')?.addEventListener("click", replayDuel);
  app.querySelector('[data-action="reset"]')?.addEventListener("click", resetGame);
  app.querySelectorAll("[data-token-id]").forEach((button) => {
    button.addEventListener("click", () => playCard(button.dataset.tokenId));
  });
}

function renderDuelStatus() {
  if (!state.duel) {
    return `
      <p class="eyebrow">Duel state</p>
      <h2>Ready to battle</h2>
      <p>Start a duel, then click one owned NFT each round. The CPU reveals its next card before you choose.</p>
    `;
  }

  const title =
    state.duel.status === "active"
      ? `Round ${state.duel.round}`
      : state.duel.status === "won"
        ? "You won"
        : "CPU won";

  return `
    <p class="eyebrow">Duel state</p>
    <h2>${title}</h2>
    <div class="health-grid">
      ${renderHealth("You", state.duel.playerHealth)}
      ${renderHealth("CPU", state.duel.cpuHealth)}
    </div>
  `;
}

function renderHealth(label, value) {
  const pct = Math.round((value / 18) * 100);
  return `
    <div class="health">
      <span>${label}</span>
      <strong>${value}/18</strong>
      <div class="meter"><i style="width:${pct}%"></i></div>
    </div>
  `;
}

function renderArena() {
  if (!state.duel) {
    return `
      <div class="arena-empty">
        <span class="large-rune">MC</span>
        <h2>Mint. Choose. Clash.</h2>
        <p>The starter set already satisfies the 3-card rule. Minting more gives you extra tactical options.</p>
      </div>
    `;
  }

  const last = state.duel.lastResult;
  const currentCpu = state.currentCpuCard
    ? renderCard(state.currentCpuCard, { compact: true, cpu: true })
    : `<div class="final-banner">${state.duel.status === "won" ? "Victory" : "Defeat"}</div>`;

  return `
    <div class="arena-grid">
      <div>
        <p class="eyebrow">CPU next card</p>
        ${currentCpu}
      </div>
      <div class="versus">VS</div>
      <div class="result-panel">
        <p class="eyebrow">Last clash</p>
        ${
          last
            ? `
              <h3>${last.playerCard.name} vs ${last.cpuCard.name}</h3>
              <p>You dealt <strong>${last.playerDamage}</strong>. CPU dealt <strong>${last.cpuDamage}</strong>.</p>
              <p class="tiny">Your attack ${last.playerAttackTotal} into CPU defense ${last.cpuDefenseUsed}. CPU attack ${last.cpuAttackTotal} into your defense ${last.playerDefenseUsed}.</p>
            `
            : "<h3>Choose a card below to attack.</h3><p>The CPU card is visible, so use rarity and traits strategically.</p>"
        }
      </div>
    </div>
  `;
}

function renderCard(card, options = {}) {
  const exhausted = state.duel?.usedTokenIds?.has(card.tokenId);
  const canPlay = options.interactive && state.duel?.status === "active" && !exhausted;
  const compactClass = options.compact ? " compact" : "";
  const cpuClass = options.cpu ? " cpu" : "";
  const exhaustedClass = exhausted ? " exhausted" : "";

  return `
    <button
      class="card ${card.palette}${compactClass}${cpuClass}${exhaustedClass}"
      ${canPlay ? `data-token-id="${card.tokenId}"` : ""}
      ${options.interactive && !canPlay ? "disabled" : ""}
      aria-label="${canPlay ? `Play ${card.name}` : card.name}"
    >
      <span class="rarity">${rarityMeta[card.rarity].label}</span>
      <span class="art"><i>${card.rune}</i></span>
      <span class="card-name">${card.name}</span>
      <span class="stats">
        <b>ATK ${card.attack}</b>
        <b>DEF ${card.defense}</b>
      </span>
      <span class="trait">${card.traitName}</span>
      <span class="desc">${card.description}</span>
      <span class="token">${card.tokenId}</span>
    </button>
  `;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

init();
