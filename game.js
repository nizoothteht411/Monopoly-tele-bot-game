const Telegram = window.Telegram?.WebApp;
if (Telegram) { Telegram.ready(); Telegram.expand(); }

// ---------- i18n ----------
const I18N = {
  en: {
    title: "🇲🇲 Myanmar Monopoly",
    roll: "Roll Dice", buy: "Buy", endTurn: "End Turn", reset: "New Game",
    start: "Start", jail: "Jail", free: "Free Parking", gotojail: "Go to Jail",
    chance: "Chance", tax: "Tax", railway: "Railway", electric: "Electric", water: "Water",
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
    jailMsg: (n) => `Player ${n} is in jail (skip 1 turn)`,
    pname: (i) => `Player ${i + 1}`,
    centerTitle: "MYANMAR MONOPOLY",
    centerSub: "မြန်မာ မိုနိုပိုလီ",
  },
  my: {
    title: "🇲🇲 မြန်မာ မိုနိုပိုလီ",
    roll: "အန်စာတံ", buy: "ဝယ်မည်", endTurn: "အလှည့်ပြီး", reset: "ဂိမ်းအသစ်",
    start: "စတင်", jail: "ထောင်", free: "အခမဲ့ရပ်နား", gotojail: "ထောင်ကျ",
    chance: "အခွင့်အရေး", tax: "အခွန်", railway: "ရထားလမ်း", electric: "လျှပ်စစ်", water: "ရေ",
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
    jailMsg: (n) => `ကစားသမား ${n} ထောင်ကျ (၁ ကြိမ်ကျော်)`,
    pname: (i) => `ကစားသမား ${i + 1}`,
    centerTitle: "မြန်မာ မိုနိုပိုလီ",
    centerSub: "Myanmar Monopoly",
  }
};

let lang = "my";
function t(key, ...args) {
  const v = I18N[lang][key];
  return typeof v === "function" ? v(...args) : v;
}

// ---------- Board (40 tiles with images) ----------
const BOARD = [
  { key: "start", type: "start", price: 0, rent: 0, corner: true, icon: "🏁" },
  { en: "Yangon", my: "ရန်ကုန်", type: "property", price: 60, rent: 10, group: "#ef4444", img: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=200&q=60" },
  { en: "Mandalay", my: "မန္တလေး", type: "property", price: 60, rent: 10, group: "#ef4444", img: "https://images.unsplash.com/photo-1548013146-72479768bada?w=200&q=60" },
  { key: "chance", type: "chance", price: 0, rent: 0, icon: "❓" },
  { en: "Bago", my: "ပဲခူး", type: "property", price: 80, rent: 15, group: "#f59e0b", img: "https://images.unsplash.com/photo-1600011689032-8b628b8a8747?w=200&q=60" },
  { en: "Myeik", my: "မြိတ်", type: "property", price: 80, rent: 15, group: "#f59e0b", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&q=60" },
  { en: "Taunggyi", my: "တောင်ကြီး", type: "property", price: 100, rent: 20, group: "#f59e0b", img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&q=60" },
  { key: "jail", type: "jail", price: 0, rent: 0, corner: true, icon: "🚔" },
  { en: "Myitkyina", my: "မြစ်ကြီးနား", type: "property", price: 100, rent: 20, group: "#3b82f6", img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=200&q=60" },
  { en: "Hpa-An", my: "ဘားအံ", type: "property", price: 120, rent: 25, group: "#3b82f6", img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=200&q=60" },
  { key: "chance", type: "chance", price: 0, rent: 0, icon: "❓" },
  { en: "Pathein", my: "ပုသိမ်", type: "property", price: 120, rent: 25, group: "#3b82f6", img: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=200&q=60" },
  { en: "Thanlyin", my: "သန်လျင်", type: "property", price: 140, rent: 30, group: "#22c55e", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&q=60" },
  { key: "railway", type: "railway", price: 200, rent: 25, group: "#374151", icon: "🚂" },
  { en: "Mawlamyine", my: "မော်လမြိုင်", type: "property", price: 140, rent: 30, group: "#22c55e", img: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=200&q=60" },
  { en: "Monywa", my: "မုံရွာ", type: "property", price: 160, rent: 35, group: "#22c55e", img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=200&q=60" },
  { key: "free", type: "free", price: 0, rent: 0, corner: true, icon: "🅿️" },
  { en: "Lashio", my: "လားရှိုး", type: "property", price: 160, rent: 35, group: "#8b5cf6", img: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=200&q=60" },
  { key: "chance", type: "chance", price: 0, rent: 0, icon: "❓" },
  { en: "Hinthada", my: "ဟင်္သာတ", type: "property", price: 200, rent: 50, group: "#8b5cf6", img: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=200&q=60" },
  { en: "Sittwe", my: "စစ်တွေ", type: "property", price: 200, rent: 50, group: "#8b5cf6", img: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=200&q=60" },
  { key: "tax", type: "tax", price: 0, rent: 0, icon: "💸" },
  { en: "Kyaukpyu", my: "ကျောက်ဖြူ", type: "property", price: 220, rent: 55, group: "#ec4899", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&q=60" },
  { en: "Mawlamyinegyunn", my: "မော်လမြိုင်ကျွန်း", type: "property", price: 220, rent: 55, group: "#ec4899", img: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=200&q=60" },
  { key: "gotojail", type: "gotojail", price: 0, rent: 0, corner: true, icon: "👮" },
  { en: "Maubin", my: "မအူပင်", type: "property", price: 240, rent: 60, group: "#14b8a6", img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=200&q=60" },
  { en: "Myaungmya", my: "မြောင်းမြ", type: "property", price: 240, rent: 60, group: "#14b8a6", img: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=200&q=60" },
  { key: "chance", type: "chance", price: 0, rent: 0, icon: "❓" },
  { en: "Pyay", my: "ပြည်", type: "property", price: 260, rent: 65, group: "#14b8a6", img: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=200&q=60" },
  { en: "Bogale", my: "ဘိုကလေး", type: "property", price: 260, rent: 65, group: "#14b8a6", img: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=200&q=60" },
  { key: "electric", type: "electric", price: 150, rent: 20, group: "#facc15", icon: "⚡" },
  { key: "water", type: "water", price: 150, rent: 20, group: "#38bdf8", icon: "💧" },
  { en: "Mrauk U", my: "မြောက်ဦး", type: "property", price: 280, rent: 70, group: "#f97316", img: "https://images.unsplash.com/photo-1548013146-72479768bada?w=200&q=60" },
  { en: "Kalay", my: "ကလေး", type: "property", price: 280, rent: 70, group: "#f97316", img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=200&q=60" },
  { key: "chance", type: "chance", price: 0, rent: 0, icon: "❓" },
  { en: "Dawei", my: "ထားဝယ်", type: "property", price: 300, rent: 75, group: "#f97316", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200&q=60" },
  { en: "Myawaddy", my: "မြဝတီ", type: "property", price: 300, rent: 75, group: "#f97316", img: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=200&q=60" },
  { key: "tax", type: "tax", price: 0, rent: 0, icon: "💸" },
  { en: "Kengtung", my: "ကျိုင်းတုံ", type: "property", price: 350, rent: 90, group: "#f97316", img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=200&q=60" },
  { en: "Loikaw", my: "လွိုင်ကော်", type: "property", price: 400, rent: 100, group: "#f97316", img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200&q=60" },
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
    players.push({ id: i, money: START_MONEY, position: 0, color: COLORS[i], inJail: false });
  }
  return { players, currentPlayer: 0, owners: {}, rolled: false, gameOver: false };
}

// ---------- Render ----------
function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";

  const center = document.createElement("div");
  center.className = "center-board";
  center.innerHTML = `<h2>${t("centerTitle")}</h2><p>${t("centerSub")}</p>`;
  boardEl.appendChild(center);

  BOARD.forEach((tile, i) => {
    const div = document.createElement("div");
    div.className = "tile";
    if (tile.corner) div.classList.add("corner");
    if (state.owners[i] !== undefined) div.classList.add("owned");
    if (state.players[state.currentPlayer]?.position === i) div.classList.add("current");

    const pos = getGridPos(i);
    div.style.gridColumn = pos.col;
    div.style.gridRow = pos.row;

    if (tile.img) {
      div.style.backgroundImage = `url("${tile.img}")`;
    } else if (tile.group) {
      div.style.backgroundColor = tile.group;
    }

    const ownerId = state.owners[i];
    if (ownerId !== undefined) {
      const dot = document.createElement("div");
      dot.className = "owner-dot";
      dot.style.background = state.players[ownerId].color;
      div.appendChild(dot);
    }

    if (tile.icon) {
      const iconEl = document.createElement("div");
      iconEl.style.fontSize = "0.9rem";
      iconEl.textContent = tile.icon;
      div.appendChild(iconEl);
    }

    const nameEl = document.createElement("div");
    nameEl.className = "name";
    nameEl.textContent = tileName(tile);
    div.appendChild(nameEl);

    if (tile.price > 0) {
      const priceEl = document.createElement("div");
      priceEl.className = "price";
      priceEl.textContent = `$${tile.price}`;
      div.appendChild(priceEl);
    }

    if (tile.group) {
      div.style.borderTop = `3px solid ${tile.group}`;
    }

    boardEl.appendChild(div);
  });
}

function getGridPos(i) {
  if (i <= 10) return { col: 11 - i, row: 11 };
  if (i <= 19) return { col: 1, row: 11 - (i - 10) };
  if (i <= 29) return { col: 1 + (i - 19), row: 1 };
  return { col: 11, row: 1 + (i - 29) };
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
      <div style="font-size:0.6rem;color:#aaa">${tileName(BOARD[p.position])}</div>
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
  const p = state.players[state.currentPlayer];
  if (p.inJail) {
    p.inJail = false;
    state.rolled = true;
    log(t("jailMsg", p.id + 1));
    renderAll();
    updateButtons();
    return;
  }

  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const d = d1 + d2;
  state.rolled = true;
  const oldPos = p.position;
  p.position = (p.position + d) % BOARD.length;

  if (p.position < oldPos) {
    p.money += PASS_GO_BONUS;
    log(t("passGo", p.id + 1, PASS_GO_BONUS));
  }

  log(t("rolled", p.id + 1, d, tileName(BOARD[p.position])));
  handleLanding(p);
  renderAll();
  updateButtons();
}

function handleLanding(p) {
  const tile = BOARD[p.position];

  if (tile.type === "property" || tile.type === "railway" || tile.type === "electric" || tile.type === "water") {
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
  } else if (tile.type === "gotojail") {
    p.position = 7;
    p.inJail = true;
    log(t("jailMsg", p.id + 1));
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
  const buyable = ["property", "railway", "electric", "water"];
  if (!buyable.includes(tile.type) || state.owners[pos] !== undefined) return;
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
  const buyable = ["property", "railway", "electric", "water"];
  const canBuy = state.rolled
    && buyable.includes(tile.type)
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
document.getElementById("resetBtn
