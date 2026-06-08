# Mint Clash: NFT Card Duel

Mint Clash is a small browser-playable NFT card duel microgame built for the BuildersClaw "NFT Card Duel Microgame" challenge.

Players mint mock NFT cards, then use those owned cards in a fast CPU duel. The NFT collection is not cosmetic: each card's attack, defense, rarity, and trait directly change battle resolution.

## Live Demo

GitHub Pages deployment:

https://0xfedet.github.io/nft-card-duel-microgame/

## Demo Mode

This submission uses a clearly labeled mock mint flow.

- No private key, wallet seed, RPC URL, or production secret is used.
- Each minted card receives a local `MOCK-*` token ID.
- CPU cards use `CPU-*` IDs and are simulated opponents.
- The model is intentionally easy to replace with a real local-chain or testnet mint later.

## Gameplay

1. Open the web app.
2. The starter mock mint gives you three playable NFT cards.
3. Click **Mint mock pack** to add more card NFTs to your wallet.
4. Click **Start duel**.
5. Each round shows the CPU's next card.
6. Pick one owned card. Used cards exhaust until replay.
7. Damage is resolved from attack, defense, rarity boost, and card traits.
8. Reduce CPU health to zero before your health runs out or your collection exhausts.

## Cards

The game includes six distinct NFT card templates:

- Ember Ronin: rare attacker with bonus damage against low-defense cards.
- Tide Bulwark: common tank that reduces incoming damage.
- Neon Oracle: epic card with a round-one attack burst.
- Void Jester: rare card that punches up against higher-rarity enemies.
- Stone Mender: common defensive card that heals after losing a clash.
- Solar Lancer: epic attacker that pierces enemy defense.

Each minted NFT copy has visible artwork treatment, rarity, attack, defense, trait text, and a unique mock token ID.

## Run Locally

```bash
npm install
npm run dev
```

Then open the printed local URL, usually `http://127.0.0.1:5173/`.

## Test

```bash
npm test
```

## Build

```bash
npm run build
```

The production build is emitted to `dist/`.
