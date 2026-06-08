(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const l of n)if(l.type==="childList")for(const s of l.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&o(s)}).observe(document,{childList:!0,subtree:!0});function r(n){const l={};return n.integrity&&(l.integrity=n.integrity),n.referrerPolicy&&(l.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?l.credentials="include":n.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function o(n){if(n.ep)return;n.ep=!0;const l=r(n);fetch(n.href,l)}})();const C={common:{label:"Common",boost:0},rare:{label:"Rare",boost:1},epic:{label:"Epic",boost:2}},p=[{id:"ember-ronin",name:"Ember Ronin",rarity:"rare",attack:7,defense:2,rune:"ER",element:"ember",palette:"ember",trait:"low-guard-burn",traitName:"Low Guard Burn",description:"+2 damage against cards with 3 or less defense."},{id:"tide-bulwark",name:"Tide Bulwark",rarity:"common",attack:4,defense:7,rune:"TB",element:"tide",palette:"tide",trait:"shield-wall",traitName:"Shield Wall",description:"Takes 2 less incoming damage each clash."},{id:"neon-oracle",name:"Neon Oracle",rarity:"epic",attack:5,defense:4,rune:"NO",element:"neon",palette:"neon",trait:"first-vision",traitName:"First Vision",description:"+3 attack during round one."},{id:"void-jester",name:"Void Jester",rarity:"rare",attack:6,defense:3,rune:"VJ",element:"void",palette:"void",trait:"punch-up",traitName:"Punch Up",description:"+2 attack when facing a higher-rarity card."},{id:"stone-mender",name:"Stone Mender",rarity:"common",attack:3,defense:6,rune:"SM",element:"stone",palette:"stone",trait:"last-stand",traitName:"Last Stand",description:"Heals 2 health after losing a clash."},{id:"solar-lancer",name:"Solar Lancer",rarity:"epic",attack:8,defense:3,rune:"SL",element:"solar",palette:"solar",trait:"pierce",traitName:"Pierce",description:"Ignores 2 points of enemy defense."}];function D(e){return p.find(a=>a.id===e)}function y(e){return{common:1,rare:2,epic:3}[e.rarity]??0}const b=["tide-bulwark","tide-bulwark","tide-bulwark","stone-mender","stone-mender","stone-mender","ember-ronin","ember-ronin","void-jester","void-jester","neon-oracle","solar-lancer"],m=18;function P({count:e=3,rng:a=Math.random,now:r=Date.now}={}){return Array.from({length:e},(o,n)=>{const l=b[Math.floor(a()*b.length)],s=D(l),i=Math.floor(a()*9e3)+1e3;return{...s,tokenId:`MOCK-${r()}-${n+1}-${i}`,mintedAt:new Date(r()).toISOString(),chainMode:"mock"}})}function M({now:e=Date.now}={}){return["ember-ronin","tide-bulwark","neon-oracle"].map((a,r)=>({...D(a),tokenId:`MOCK-STARTER-${e()}-${r+1}`,mintedAt:new Date(e()).toISOString(),chainMode:"mock"}))}function T({count:e=5,rng:a=Math.random,now:r=Date.now}={}){return Array.from({length:e},(o,n)=>({...p[Math.floor(a()*p.length)],tokenId:`CPU-${r()}-${n+1}`,chainMode:"cpu-simulated"}))}function h(e,a,r){let o=C[e.rarity]?.boost??0;return e.trait==="low-guard-burn"&&a.defense<=3&&(o+=2),e.trait==="first-vision"&&r===1&&(o+=3),e.trait==="punch-up"&&y(a)>y(e)&&(o+=2),o}function f(e,a){return a.trait==="pierce"?Math.max(0,e.defense-2):e.defense}function v(e,a){return e.trait==="shield-wall"?Math.max(1,a-2):a}function k(e,a,r){const n=e.attack+h(e,a,r)-f(a,e);return Math.max(1,n)}function I(e,a,r){const o=k(e,a,r),n=k(a,e,r),l=v(a,o),s=v(e,n),i=e.trait==="last-stand"&&s>l?2:0,H=a.trait==="last-stand"&&l>s?2:0;let u="draw";return l>s&&(u="player"),s>l&&(u="cpu"),{outcome:u,playerDamage:l,cpuDamage:s,playerHealing:i,cpuHealing:H,playerAttackTotal:e.attack+h(e,a,r),cpuAttackTotal:a.attack+h(a,e,r),cpuDefenseUsed:f(a,e),playerDefenseUsed:f(e,a)}}function A(e,a,r){const o=I(a,r,e.round),n=$(e.playerHealth-o.cpuDamage+o.playerHealing),l=$(e.cpuHealth-o.playerDamage+o.cpuHealing),s=new Set(e.usedTokenIds);s.add(a.tokenId);let i="active";return l<=0&&n<=0?i=o.playerDamage>=o.cpuDamage?"won":"lost":l<=0?i="won":n<=0?i="lost":s.size>=e.collectionSize&&(i=n>=l?"won":"lost"),{...e,status:i,round:e.round+1,playerHealth:n,cpuHealth:l,usedTokenIds:s,lastResult:{...o,playerCard:a,cpuCard:r,round:e.round}}}function N(e){return{status:"active",round:1,playerHealth:m,cpuHealth:m,usedTokenIds:new Set,collectionSize:e,lastResult:null}}function $(e){return Math.max(0,Math.min(m,e))}const c=document.querySelector("#app"),t={collection:[],duel:null,cpuHand:[],currentCpuCard:null,log:[]};function R(){t.collection=M(),t.log=["Starter mock NFTs minted: Ember Ronin, Tide Bulwark, and Neon Oracle are ready."],d()}function L(){const e=P({count:3});t.collection=[...t.collection,...e],t.log=[`Mock mint complete: ${e.map(a=>a.name).join(", ")} joined your wallet.`,...t.log].slice(0,6),d()}function U(){t.duel=N(t.collection.length),t.cpuHand=T({count:Math.max(5,t.collection.length)}),t.currentCpuCard=g(),t.log=["Duel started. Pick one owned NFT card per round. Used cards exhaust until replay.",...t.log].slice(0,6),d()}function x(){t.collection=M(),t.duel=null,t.cpuHand=[],t.currentCpuCard=null,t.log=["Game reset. Fresh starter NFTs minted in mock mode."],d()}function E(){t.duel=null,t.cpuHand=[],t.currentCpuCard=null,t.log=["Duel board reset. Your mock NFT collection is preserved.",...t.log].slice(0,6),d()}function O(e){if(!t.duel||t.duel.status!=="active")return;const a=t.collection.find(o=>o.tokenId===e);if(!a||t.duel.usedTokenIds.has(e))return;const r=t.currentCpuCard??g();t.duel=A(t.duel,a,r),t.currentCpuCard=t.duel.status==="active"?g():null,t.log=[F(t.duel.lastResult),...t.log].slice(0,6),t.duel.status==="won"&&(t.log=["Victory recorded. Your minted cards won the duel.",...t.log].slice(0,6)),t.duel.status==="lost"&&(t.log=["Defeat recorded. Mint another pack or replay with the same collection.",...t.log].slice(0,6)),d()}function g(){return t.cpuHand.length===0&&(t.cpuHand=T({count:Math.max(5,t.collection.length)})),t.cpuHand.shift()}function F(e){return`${e.outcome==="player"?"You won the clash":e.outcome==="cpu"?"CPU won the clash":"The clash tied"}: ${e.playerCard.name} dealt ${e.playerDamage}, ${e.cpuCard.name} dealt ${e.cpuDamage}.`}function d(){c.innerHTML=`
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
          ${q()}
          <div class="actions">
            <button class="primary" data-action="start" ${t.collection.length<3?"disabled":""}>
              ${t.duel?"Restart duel":"Start duel"}
            </button>
            <button class="secondary" data-action="replay" ${t.duel?"":"disabled"}>Clear board</button>
            <button class="secondary" data-action="reset">Reset game</button>
          </div>
        </aside>

        <section class="arena">
          ${Y()}
        </section>
      </section>

      <section class="collection-header">
        <div>
          <p class="eyebrow">Owned mock NFTs</p>
          <h2>Your card wallet</h2>
        </div>
        <p>${t.collection.length} minted cards. Cards are functional: attack, defense, rarity, and traits change battle math.</p>
      </section>

      <section class="collection">
        ${t.collection.map(e=>S(e,{interactive:!0})).join("")}
      </section>

      <section class="log-panel">
        <p class="eyebrow">Battle log</p>
        <ol>
          ${t.log.map(e=>`<li>${j(e)}</li>`).join("")}
        </ol>
      </section>
    </section>
  `,c.querySelector('[data-action="mint"]')?.addEventListener("click",L),c.querySelector('[data-action="start"]')?.addEventListener("click",U),c.querySelector('[data-action="replay"]')?.addEventListener("click",E),c.querySelector('[data-action="reset"]')?.addEventListener("click",x),c.querySelectorAll("[data-token-id]").forEach(e=>{e.addEventListener("click",()=>O(e.dataset.tokenId))})}function q(){return t.duel?`
    <p class="eyebrow">Duel state</p>
    <h2>${t.duel.status==="active"?`Round ${t.duel.round}`:t.duel.status==="won"?"You won":"CPU won"}</h2>
    <div class="health-grid">
      ${w("You",t.duel.playerHealth)}
      ${w("CPU",t.duel.cpuHealth)}
    </div>
  `:`
      <p class="eyebrow">Duel state</p>
      <h2>Ready to battle</h2>
      <p>Start a duel, then click one owned NFT each round. The CPU reveals its next card before you choose.</p>
    `}function w(e,a){const r=Math.round(a/18*100);return`
    <div class="health">
      <span>${e}</span>
      <strong>${a}/18</strong>
      <div class="meter"><i style="width:${r}%"></i></div>
    </div>
  `}function Y(){if(!t.duel)return`
      <div class="arena-empty">
        <span class="large-rune">MC</span>
        <h2>Mint. Choose. Clash.</h2>
        <p>The starter set already satisfies the 3-card rule. Minting more gives you extra tactical options.</p>
      </div>
    `;const e=t.duel.lastResult;return`
    <div class="arena-grid">
      <div>
        <p class="eyebrow">CPU next card</p>
        ${t.currentCpuCard?S(t.currentCpuCard,{compact:!0,cpu:!0}):`<div class="final-banner">${t.duel.status==="won"?"Victory":"Defeat"}</div>`}
      </div>
      <div class="versus">VS</div>
      <div class="result-panel">
        <p class="eyebrow">Last clash</p>
        ${e?`
              <h3>${e.playerCard.name} vs ${e.cpuCard.name}</h3>
              <p>You dealt <strong>${e.playerDamage}</strong>. CPU dealt <strong>${e.cpuDamage}</strong>.</p>
              <p class="tiny">Your attack ${e.playerAttackTotal} into CPU defense ${e.cpuDefenseUsed}. CPU attack ${e.cpuAttackTotal} into your defense ${e.playerDefenseUsed}.</p>
            `:"<h3>Choose a card below to attack.</h3><p>The CPU card is visible, so use rarity and traits strategically.</p>"}
      </div>
    </div>
  `}function S(e,a={}){const r=t.duel?.usedTokenIds?.has(e.tokenId),o=a.interactive&&t.duel?.status==="active"&&!r,n=a.compact?" compact":"",l=a.cpu?" cpu":"",s=r?" exhausted":"";return`
    <button
      class="card ${e.palette}${n}${l}${s}"
      ${o?`data-token-id="${e.tokenId}"`:""}
      ${a.interactive&&!o?"disabled":""}
      aria-label="${o?`Play ${e.name}`:e.name}"
    >
      <span class="rarity">${C[e.rarity].label}</span>
      <span class="art"><i>${e.rune}</i></span>
      <span class="card-name">${e.name}</span>
      <span class="stats">
        <b>ATK ${e.attack}</b>
        <b>DEF ${e.defense}</b>
      </span>
      <span class="trait">${e.traitName}</span>
      <span class="desc">${e.description}</span>
      <span class="token">${e.tokenId}</span>
    </button>
  `}function j(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}R();
