const Telegram = window.Telegram?.WebApp;
if (Telegram) { Telegram.ready(); Telegram.expand(); }

// ---------- i18n ----------
const I18N = {
  en: {
    title: "🇲🇲 Myanmar Monopoly",
    roll: "Roll Dice", buy: "Buy", endTurn: "End Turn", reset: "New Game",
    you: "Player", turn: "Turn", money: "Money", pos: "Position",
    start: "Start", jail: "Jail", free: "Free Parking", chance: "Chance", tax: "Tax",
    rolled: (n, d, t) => `Player ${n} rolled ${d} → ${t}`,
    passGo: (n, b) => `Player ${n} passed Start, +$${b}`,
    canBuy: (t, p) => `${t} is unowned — buy for $${p}`,
    bought: (n, t, p) => `Player ${n} bought ${t} for $${p}`,
    rent: (a, b, r) => `Player ${a} paid $${r} rent to Player ${b}`,
    taxPaid: (n, t) => `Player ${n} paid $${t} tax`,
    chanceBonus: (n, b) => `Player ${n} got $${b} from Chance`,
    bankrupt: (n) => `Player ${n} is bankrupt! Game over.`,
    newGame: "New game started!",
    turnOf: (n) => `Player ${n}'s turn`,
    notEnough: "Not enough money",
    pname: (i) => `Player ${i + 1}`,
  },
  my: {
    title: "🇲🇲 မြန်မာ မိုနိုပိုလီ",
    roll: "အန်စာတံ", buy: "ဝယ်မည်", endTurn: "အလှည့်ပြီး", reset: "ဂိမ်းအသစ်",
    you: "ကစားသမား", turn: "အလှည့်", money: "ငွေ", pos: "နေရာ",
    start: "စတင်", jail: "ထောင်�", free: "အခမဲ့ရပ်နား", chance: "အခွင့်အရေး", tax: "အခွန်",
    rolled: (n, d, t) => `ကစားသမား ${n} အန်စာ ${d} ကျ၍ ${t} သို့ရောက်`,
    passGo: (n, b) => `ကစားသမား ${n} စတင်ကိုကျော်၍ $${b} ရ`,
    canBuy: (t, p) => `${t} မပိုင်ရှင်ရှိ — $${p} ဖြင့်ဝယ်နိုင်`,
    bought: (n, t, p) => `ကစားသမား ${n} ${t} ကို $${p} ဖြင့်ဝယ်`,
    rent: (a, b, r) => `ကစားသမား ${a} မှ ကစားသမား ${b} သို့ ငှားရမ်းခ $${r} ပေး`,
    taxPaid: (n, t) => `ကစားသမား ${n} အခွန် $${t} ပေး`,
    chanceBonus: (n, b) => `ကစားသမား ${n} အခွင့်အရေးကတ်မှ $${b} ရ`,
    bankrupt: (n) => `ကစားသမား ${n} ဒေဝါလီခံ — ဂိမ်းပြီး`,
    newGame: "ဂိမ်းအသစ် စတင်ပြီး!",
    turnOf: (n) => `ကစားသမား ${n} အလှည့်`,
    notEnough: "ငွေမလုံလောက်",
    pname: (i) => `ကစားသမား ${i + 1}`,
  }
};

let lang = "my"; // default Burmese
function t(key, ...args) {
  const v = I18N[lang][key];
  return typeof v === "function" ? v(...args) : v;
}

// ---------- Myanmar-themed board (20 tiles) ----------
const BOARD = [
  { key: "start",   type: "start",    price: 0,   rent: 0 },
  { en: "Yangon",   my: "ရန်ကုန်",    type: "property", price: 60,  rent: 10 },
  { en: "Mandalay", my: "မန္တလေး",   type: "property", price: 60,  rent: 10 },
  { key: "chance",  type: "chance",   price: 0,   rent: 0 },
  { en: "Naypyidaw",my: "နေပြည်တော်", type: "property", price: 80,  rent: 15 },
  { en: "Bagan",    my: "ပုဂံ",       type: "property", price: 80,  rent: 15 },
  { key: "jail",    type: "jail",     price: 0,   rent: 0 },
  { en: "Inle",     my: "အင်းလေး",   type: "property", price: 100, rent: 20 },
  { en: "Taunggyi", my: "တောင်ကြီး", type: "property", price: 100, rent: 20 },
  { key: "chance",  type: "chance",   price: 0,   rent: 0 },
  { en: "Pathein",  my: "ပုသိမ်",     type: "property", price: 120, rent: 25 },
  { en: "Mawlamyine",my:"မော်လမြိုင်",type: "property", price: 120, rent: 25 },
  { key: "free",    type: "free",     price: 0,   rent: 0 },
  { en: "Pyin Oo Lwin", my: "ပြင်ဦးလွင်", type: "property", price: 140, rent: 30 },
  { en: "Hpa-An",   my: "ဘားအံ",     type: "property", price: 140, rent: 30 },
  { key: "chance",  type: "chance",   price: 0,   rent: 0 },
  { en: "Meiktila", my: "မိတ္ထီလာ",  type: "property", price: 160, rent: 35 },
  { en: "Sittwe",   my: "စစ်တွေ",    type: "property", price: 160, rent: 35 },
  { key: "tax",     type: "tax",      price: 0,   rent: 0 },
  { en: "Myitkyina",my: "မြစ်ကြီးနား", type: "property", price: 200, rent: 50 },
];

const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b"];
const START_MONEY = 1500;
const PASS_GO_BONUS = 200;

let state = null;

function tileName(tile) {
  if (tile.en) return lang === "my" ? tile.my : tile.en;
  return t(tile.key);
}

function createState(playerCount = 2) {
  const players = [];
  for (let i = 0; i < playerCount; i++) {
    players.push({
      id: i, money: START_MONEY, position: 0, color: COLORS[i],
    });
  }
  return { players, currentPlayer: 0, owners: {}, rolled: false, gameOver: false };
}

// ---------- Render ----------
function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";
  BOARD.forEach((tile, i) => {
    const div = document.createElement("div");
    div.className = "tile";
    if (state.owners[i] !== undefined) div.classList.add("owned");
    if (state.players[state.currentPlayer]?.position === i) div.classList.add("current");

    const ownerId = state.owners[i];
    if (ownerId !== undefined) {
      const dot = document.createElement("div");
      dot.className = "owner-dot";
      dot.style.background = state.players[ownerId].color;
      div.appendChild(dot);
    }

    const nameEl = document.createElement("div");
    nameEl.className = "name";
    nameEl.textContent = tileName(tile);
    div.appendChild(nameEl);

    if (tile.type === "property") {
      const priceEl = document.createElement("div");
      priceEl.className = "price";
      priceEl.textContent = `$${tile.price}`;
      div.appendChild(priceEl);
    }
    boardEl.appendChild(div);
  });
}

function renderPlayers() {
  const el = document.getElementById("players");
  el.innerHTML = "";
  state.players.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "player-card" + (i === state.currentPlayer ? " active" : "");
    card.innerHTML = `
      <div style="color:${p.color};font-weight:700">${t("pname", i)}</div>
      <div class="money">$${p.money}</div>
      <div style="font-size:0.65rem;color:#aaa">${t("pos")}: ${tileName(BOARD[p.position])}</div>
    `;
    el.appendChild(card);
  });
}

function updateStatus(text) {
  document.getElementById("status").textContent = text;
}

function log(msg) {
  const el = document.getElementById("log");
  const div = document.createElement("div");
  div.textContent = `> ${msg}`;
  el.prepend(div);
}

// ---------- Actions ----------
function rollDice() {
  if (state.gameOver || state.rolled) return;
  const d = Math.floor(Math.random() * 6) + 1;
  state.rolled = true;
  const p = state.players[state.currentPlayer];
  const oldPos = p.position;
  p.position = (p.position + d) % BOARD.length;

  if (p.position < oldPos) {
    p.money += PASS_GO_BONUS;
    log(t("passGo", state.currentPlayer + 1, PASS_GO_BONUS));
  }

  log(t("rolled", state.currentPlayer + 1, d, tileName(BOARD[p.position])));
  handleLanding(p);
  renderAll();
  updateButtons();
}

function handleLanding(p) {
  const tile = BOARD[p.position];

  if (tile.type === "property") {
    const owner = state.owners[p.position];
    if (owner === undefined) {
      updateStatus(t("canBuy", tileName(tile), tile.price));
    } else if (owner !== p.id) {
      const rent = tile.rent;
      p.money -= rent;
      state.players[owner].money += rent;
      log(t("rent", p.id + 1, owner + 1, rent));
      checkBankrupt(p);
    }
  } else if (tile.type === "tax") {
    const tax = 50;
    p.money -= tax;
    log(t("taxPaid", p.id + 1, tax));
    checkBankrupt(p);
  } else if (tile.type === "chance") {
    const bonus = Math.floor(Math.random() * 100) + 20;
    p.money += bonus;
    log(t("chanceBonus", p.id + 1, bonus));
  }
}

function checkBankrupt(p) {
  if (p.money < 0) {
    p.money = 0;
    log(t("bankrupt", p.id + 1));
    state.gameOver = true;
    updateStatus(t("bankrupt", p.id + 1));
  }
}

function buyProperty() {
  if (state.gameOver || !state.rolled) return;
  const p = state.players[state.currentPlayer];
  const pos = p.position;
  const tile = BOARD[pos];
  if (tile.type !== "property" || state.owners[pos] !== undefined) return;
  if (p.money < tile.price) { log(t("notEnough")); return; }

  p.money -= tile.price;
  state.owners[pos] = p.id;
  log(t("bought", p.id + 1, tileName(tile), tile.price));
  renderAll();
  updateButtons();
}

function endTurn() {
  if (state.gameOver || !state.rolled) return;
  state.rolled = false;
  state.currentPlayer = (state.currentPlayer + 1) % state.players.length;
  updateStatus(t("turnOf", state.currentPlayer + 1));
  renderAll();
  updateButtons();
}

function updateButtons() {
  const rollBtn = document.getElementById("rollBtn");
  const buyBtn = document.getElementById("buyBtn");
  const endBtn = document.getElementById("endTurnBtn");

  if (state.gameOver) {
    rollBtn.disabled = buyBtn.disabled = endBtn.disabled = true;
    return;
  }
  rollBtn.disabled = state.rolled;
  endBtn.disabled = !state.rolled;

  const p = state.players[state.currentPlayer];
  const tile = BOARD[p.position];
  const canBuy = state.rolled
    && tile.type === "property"
    && state.owners[p.position] === undefined
    && p.money >= tile.price;
  buyBtn.disabled = !canBuy;
}

function renderAll() {
  renderBoard();
  renderPlayers();
  updateButtons();
}

function refreshTexts() {
  document.getElementById("title").textContent = t("title");
  document.getElementById("rollBtn").title = t("roll");
  document.getElementById("buyBtn").title = t("buy");
  document.getElementById("endTurnBtn").title = t("endTurn");
  document.getElementById("resetBtn").title = t("reset");
}

function resetGame() {
  state = createState(2);
  document.getElementById("log").innerHTML = "";
  log(t("newGame"));
  updateStatus(t("turnOf", 1));
  refreshTexts();
  renderAll();
}

// ---------- Init ----------
document.getElementById("rollBtn").addEventListener("click", rollDice);
document.getElementById("buyBtn").addEventListener("click", buyProperty);
document.getElementById("endTurnBtn").addEventListener("click", endTurn);
document.getElementById("resetBtn").addEventListener("click", resetGame);

document.getElementById("langBtn").addEventListener("click", () => {
  lang = lang === "my" ? "en" : "my";
  document.getElementById("langBtn").textContent = lang === "my" ? "English" : "မြန်မာ";
  refreshTexts();
  renderAll();
  updateStatus(state.gameOver
    ? t("bankrupt", state.players[state.currentPlayer].id + 1)
    : t("turnOf", state.currentPlayer + 1));
});

resetGame();