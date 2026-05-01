const DINOS = [
  {
    id: "therizino",
    name: "テリジノサウルス",
    emoji: "🌿",
    color: "#7acb6d",
    accent: "#ffe47a",
    dark: "#4f9c53",
    habitat: "leafy",
    personality: "やさしいつめの名人",
    favorite: "木の実",
    sound: "しゃきーん！",
    action: "ながいつめで葉っぱをチョキチョキ！",
    parts: { crest: true, claws: true, tail: "leaf" },
    names: ["つめまる", "リジー", "はっぱん", "モフつめ"],
  },
  {
    id: "trex",
    name: "ティラノサウルス",
    emoji: "🍖",
    color: "#f28b57",
    accent: "#ffe07d",
    dark: "#b85a3e",
    habitat: "volcano",
    personality: "げんきなあまえんぼう",
    favorite: "ほねつき肉",
    sound: "がおー！",
    action: "大きな声でがおー！でも自分でびっくり！",
    parts: { teeth: true, tinyArms: true, tail: "spike" },
    names: ["がおちゃん", "ティラまる", "にくたろう", "ガブりん"],
  },
  {
    id: "pteranodon",
    name: "プテラノドン",
    emoji: "☁️",
    color: "#70b7ef",
    accent: "#fff4a8",
    dark: "#3d86bd",
    habitat: "sky",
    personality: "そらとぶ好奇心さん",
    favorite: "さかな",
    sound: "ぴゅーん！",
    action: "羽をひろげてくるっと空中ターン！",
    parts: { wings: true, beak: true, tail: "short" },
    names: ["そらぴょん", "プテぴ", "はねまる", "くるる"],
  },
  {
    id: "mosasaurus",
    name: "モササウルス",
    emoji: "🐟",
    color: "#56c3c9",
    accent: "#b9f8ff",
    dark: "#238995",
    habitat: "water",
    personality: "ぷかぷか遊びの天才",
    favorite: "イカ",
    sound: "ぷくぷく！",
    action: "水しぶきをあげてぷかぷか泳ぐよ！",
    parts: { fins: true, smile: true, tail: "fin" },
    names: ["ぷかぷか", "モサぽん", "あわまる", "すいすい"],
  },
];

const ACTIONS = [
  { id: "feed", label: "ごはん", icon: "🍽️", speech: "もぐもぐ！おいしいね", boosts: { hunger: 28, mood: 6, growth: 4 }, tone: 523 },
  { id: "play", label: "あそぶ", icon: "🎈", speech: "いっしょにあそぼ！", boosts: { mood: 24, energy: -8, bond: 8, growth: 5 }, tone: 659 },
  { id: "bath", label: "おふろ", icon: "🫧", speech: "ぴかぴかになったよ", boosts: { energy: 12, mood: 10, bond: 4 }, tone: 784 },
  { id: "sleep", label: "ねる", icon: "🌙", speech: "すやすや回復中...", boosts: { energy: 30, hunger: -5, growth: 3 }, tone: 392 },
  { id: "pet", label: "なでる", icon: "💗", speech: "なでなで大すき！", boosts: { mood: 12, bond: 16 }, tone: 880 },
  { id: "explore", label: "たんけん", icon: "🧭", speech: "宝物をさがしにいこう！", boosts: { mood: 10, energy: -10, bond: 6, growth: 8 }, tone: 698 },
];

const STAT_META = {
  hunger: { label: "おなか", icon: "🍎" },
  mood: { label: "ごきげん", icon: "😊" },
  energy: { label: "げんき", icon: "⚡" },
  bond: { label: "なかよし", icon: "💞" },
  growth: { label: "せいちょう", icon: "🌱" },
};

const TREASURES = [
  "きれいな石",
  "古代の葉っぱ",
  "小さな化石",
  "星のかけら",
  "まんまる貝がら",
  "虹色の羽",
  "火山のガラス",
  "水色サンゴ",
];

const STICKERS = [
  "にこにこシール",
  "がおーシール",
  "おひるねシール",
  "キラキラたまごシール",
  "ぷくぷくシール",
  "たんけんシール",
  "なかよしシール",
  "もぐもぐシール",
];

const MISSIONS = [
  { id: "feed", text: "ごはんをあげよう", action: "feed", reward: "もぐもぐシール" },
  { id: "pet", text: "なでなでしよう", action: "pet", reward: "なかよしシール" },
  { id: "explore", text: "たんけんに行こう", action: "explore", reward: "たんけんシール" },
];

const STORAGE_KEY = "dinocchi-browser-pet";

const defaultState = () => ({
  phase: "egg",
  eggTaps: 0,
  selectedDinoId: null,
  petName: "",
  stats: { hunger: 58, mood: 62, energy: 70, bond: 8, growth: 0 },
  discoveredDinos: [],
  treasures: [],
  stickers: ["キラキラたまごシール"],
  missions: Object.fromEntries(MISSIONS.map((mission) => [mission.id, false])),
  lastTick: Date.now(),
  activeTab: "dinos",
});

let state = loadState();
let audio = null;
let soundOn = false;
let actionLock = false;
let bgmTimer = null;
let activeActionId = null;

const els = {
  statusPanel: document.querySelector("#statusPanel"),
  petMount: document.querySelector("#petMount"),
  speechBubble: document.querySelector("#speechBubble"),
  namePanel: document.querySelector("#namePanel"),
  petName: document.querySelector("#petName"),
  suggestName: document.querySelector("#suggestName"),
  saveName: document.querySelector("#saveName"),
  careActions: document.querySelector("#careActions"),
  missionList: document.querySelector("#missionList"),
  missionCount: document.querySelector("#missionCount"),
  collectionGrid: document.querySelector("#collectionGrid"),
  roomDecor: document.querySelector("#roomDecor"),
  soundToggle: document.querySelector("#soundToggle"),
  resetGame: document.querySelector("#resetGame"),
  toast: document.querySelector("#toast"),
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultState(), ...saved, stats: { ...defaultState().stats, ...saved.stats } } : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState() {
  state.lastTick = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currentDino() {
  return DINOS.find((dino) => dino.id === state.selectedDinoId);
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function addUnique(collection, item) {
  if (!state[collection].includes(item)) {
    state[collection].push(item);
    return true;
  }
  return false;
}

function applyBoosts(boosts) {
  Object.entries(boosts).forEach(([key, value]) => {
    state.stats[key] = clamp((state.stats[key] ?? 0) + value);
  });
}

function render() {
  renderStatus();
  renderPet();
  renderActions();
  renderMissions();
  renderCollections();
  renderRoom();
  els.namePanel.classList.toggle("hidden", state.phase !== "hatched" || Boolean(state.petName));
  els.soundToggle.classList.toggle("active", soundOn);
  els.soundToggle.setAttribute("aria-label", soundOn ? "音をオフにする" : "音をオンにする");
}

function renderStatus() {
  els.statusPanel.innerHTML = "";
  if (state.phase === "egg") {
    els.statusPanel.innerHTML = `
      <article class="egg-status">
        <strong>ふしぎなたまご</strong>
        <span>あと ${Math.max(0, 4 - state.eggTaps)} 回タップで生まれるかも？</span>
      </article>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();
  Object.entries(STAT_META).forEach(([key, meta]) => {
    const template = document.querySelector("#statTemplate").content.cloneNode(true);
    const value = state.stats[key];
    template.querySelector(".stat-icon").textContent = meta.icon;
    template.querySelector(".stat-label").textContent = meta.label;
    template.querySelector(".stat-value").textContent = `${value}`;
    template.querySelector(".meter span").style.width = `${value}%`;
    fragment.append(template);
  });
  els.statusPanel.append(fragment);
}

function renderPet() {
  if (state.phase === "egg") {
    els.petMount.innerHTML = `
      <button class="egg ${state.eggTaps > 1 ? "cracked" : ""}" type="button" aria-label="たまごをタップ">
        <span class="egg-shine"></span>
        <span class="crack crack-one"></span>
        <span class="crack crack-two"></span>
      </button>
    `;
    els.petMount.querySelector(".egg").addEventListener("click", tapEgg);
    return;
  }

  const dino = currentDino();
  const stage = state.stats.growth >= 70 ? "こども" : "あかちゃん";
  const sleepClass = state.stats.energy < 25 ? " sleepy" : "";
  const hungryClass = state.stats.hunger < 25 ? " hungry" : "";
  const actionClass = activeActionId ? ` action-${activeActionId}` : "";
  els.petMount.innerHTML = `
    <button class="dino ${dino.id}${sleepClass}${hungryClass}${actionClass}" type="button" aria-label="${dino.name}をなでる" style="--dino:${dino.color}; --accent:${dino.accent}; --dino-dark:${dino.dark}">
      <span class="dino-shadow"></span>
      <span class="tail ${dino.parts.tail}"></span>
      ${dino.parts.wings ? '<span class="wing left"></span><span class="wing right"></span>' : ""}
      <span class="body">
        ${dino.parts.fins ? '<span class="fin left"></span><span class="fin right"></span>' : ""}
        <span class="belly"></span>
        ${dino.parts.tinyArms ? '<span class="arm left"></span><span class="arm right"></span>' : ""}
        ${dino.parts.claws ? '<span class="claw left"></span><span class="claw right"></span>' : ""}
      </span>
      <span class="head">
        ${dino.parts.crest ? '<span class="crest"></span>' : ""}
        ${dino.parts.beak ? '<span class="beak"></span>' : ""}
        <span class="eye left"></span>
        <span class="eye right"></span>
        <span class="cheek left"></span>
        <span class="cheek right"></span>
        <span class="mouth"></span>
        ${dino.parts.teeth ? '<span class="tooth one"></span><span class="tooth two"></span>' : ""}
      </span>
      <span class="foot left"></span>
      <span class="foot right"></span>
      <span class="stage-badge">${stage}</span>
    </button>
  `;
  els.petMount.querySelector(".dino").addEventListener("click", () => runCareAction("pet"));
}

function renderActions() {
  els.careActions.innerHTML = "";
  ACTIONS.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "care-button";
    button.disabled = state.phase === "egg";
    button.innerHTML = `<span>${action.icon}</span><strong>${action.label}</strong>`;
    button.addEventListener("click", () => runCareAction(action.id));
    els.careActions.append(button);
  });
}

function renderMissions() {
  const done = MISSIONS.filter((mission) => state.missions[mission.id]).length;
  els.missionCount.textContent = `${done}/${MISSIONS.length}`;
  els.missionList.innerHTML = "";
  MISSIONS.forEach((mission) => {
    const li = document.createElement("li");
    li.className = state.missions[mission.id] ? "done" : "";
    li.innerHTML = `<span>${state.missions[mission.id] ? "✅" : "⭐"}</span><strong>${mission.text}</strong><small>${mission.reward}</small>`;
    els.missionList.append(li);
  });
}

function renderCollections() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === state.activeTab);
  });

  els.collectionGrid.innerHTML = "";
  if (state.activeTab === "dinos") {
    DINOS.forEach((dino) => {
      const found = state.discoveredDinos.includes(dino.id);
      els.collectionGrid.append(collectionItem(found ? dino.name : "？？？", found ? dino.emoji : "🥚", found ? dino.personality : "まだ出会っていないよ"));
    });
  }
  if (state.activeTab === "treasures") {
    TREASURES.forEach((treasure) => {
      const found = state.treasures.includes(treasure);
      els.collectionGrid.append(collectionItem(found ? treasure : "？？？", found ? "💎" : "❔", found ? "たんけんで見つけた宝物" : "探検してみよう"));
    });
  }
  if (state.activeTab === "stickers") {
    STICKERS.forEach((sticker) => {
      const found = state.stickers.includes(sticker);
      els.collectionGrid.append(collectionItem(found ? sticker : "？？？", found ? "🏅" : "◌", found ? "よくできました！" : "ミッションで集めよう"));
    });
  }
}

function collectionItem(title, icon, sub) {
  const item = document.createElement("article");
  item.className = title === "？？？" ? "collection-item locked" : "collection-item";
  item.innerHTML = `<span>${icon}</span><strong>${title}</strong><small>${sub}</small>`;
  return item;
}

function renderRoom() {
  const dino = currentDino();
  const habitat = dino?.habitat ?? "egg";
  els.roomDecor.className = `room-decor ${habitat}`;
  const treasureDots = state.treasures.slice(0, 5).map((_, index) => `<i style="--i:${index}"></i>`).join("");
  els.roomDecor.innerHTML = `
    <span class="hill one"></span>
    <span class="hill two"></span>
    <span class="pond"></span>
    <span class="tree"></span>
    <span class="treasure-dots">${treasureDots}</span>
  `;
}

function tapEgg() {
  state.eggTaps += 1;
  say(["コンコン！", "中でゆれてるよ", "ヒビが入ってきた！"][Math.min(state.eggTaps - 1, 2)] ?? "もうすぐ生まれる！");
  playJingle([440, 554, 659]);
  if (state.eggTaps >= 4) {
    hatch();
  }
  saveState();
  render();
}

function hatch() {
  const dino = DINOS[Math.floor(Math.random() * DINOS.length)];
  state.phase = "hatched";
  state.selectedDinoId = dino.id;
  state.petName = "";
  state.stats = { hunger: 72, mood: 78, energy: 82, bond: 18, growth: 8 };
  addUnique("discoveredDinos", dino.id);
  addUnique("stickers", "キラキラたまごシール");
  say(`${dino.name}が生まれた！ ${dino.sound}`);
  toast(`${dino.name}が生まれた！`);
  confettiHearts();
  playJingle([523, 659, 784, 1046]);
}

function runCareAction(actionId) {
  if (state.phase === "egg" || actionLock) return;
  const action = ACTIONS.find((item) => item.id === actionId);
  const dino = currentDino();
  actionLock = true;
  applyBoosts(action.boosts);

  let message = action.speech;
  if (actionId === "feed") {
    message = `${dino.favorite}が大すき！もぐもぐ`;
  }
  if (actionId === "play") {
    message = dino.action;
  }
  if (actionId === "explore") {
    const treasure = TREASURES[Math.floor(Math.random() * TREASURES.length)];
    const isNew = addUnique("treasures", treasure);
    message = `${treasure}を${isNew ? "見つけた" : "また見つけた"}よ！`;
  }

  const mission = MISSIONS.find((item) => item.action === actionId);
  if (mission && !state.missions[mission.id]) {
    state.missions[mission.id] = true;
    addUnique("stickers", mission.reward);
    toast(`ミッション達成！${mission.reward}`);
  } else {
    maybeAwardSticker(actionId);
  }

  say(message);
  animateCare(actionId);
  playCareSound(action.tone);
  confettiHearts(actionId === "bath" ? "bubble" : "heart");
  saveState();
  render();
  setTimeout(() => {
    actionLock = false;
  }, 650);
}

function maybeAwardSticker(actionId) {
  const stickerMap = {
    feed: "もぐもぐシール",
    play: "がおーシール",
    bath: "ぷくぷくシール",
    sleep: "おひるねシール",
    pet: "にこにこシール",
    explore: "たんけんシール",
  };
  if (Math.random() < 0.24 && addUnique("stickers", stickerMap[actionId])) {
    toast(`${stickerMap[actionId]}をもらった！`);
  }
}

function animateCare(actionId) {
  activeActionId = actionId;
  setTimeout(() => {
    activeActionId = null;
    renderPet();
  }, 700);
}

function say(message) {
  els.speechBubble.textContent = message;
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  setTimeout(() => els.toast.classList.remove("show"), 1800);
}

function confettiHearts(kind = "heart") {
  const stage = document.querySelector(".stage");
  for (let i = 0; i < 10; i += 1) {
    const bit = document.createElement("span");
    bit.className = `pop-bit ${kind}`;
    bit.textContent = kind === "bubble" ? "○" : ["♥", "★", "♪"][i % 3];
    bit.style.left = `${20 + Math.random() * 60}%`;
    bit.style.animationDelay = `${Math.random() * 0.25}s`;
    stage.append(bit);
    setTimeout(() => bit.remove(), 1200);
  }
}

function decayStats() {
  if (state.phase === "egg") return;
  const elapsedMinutes = Math.max(0, (Date.now() - state.lastTick) / 60000);
  const gentleDecay = Math.min(8, elapsedMinutes * 0.8);
  state.stats.hunger = clamp(state.stats.hunger - gentleDecay);
  state.stats.mood = clamp(state.stats.mood - gentleDecay * 0.65);
  state.stats.energy = clamp(state.stats.energy - gentleDecay * 0.45);

  if (state.stats.hunger < 24) say("おなかが ぐぅ〜。ごはんほしいな");
  else if (state.stats.energy < 24) say("ちょっとねむいみたい...");
  saveState();
}

function idleChatter() {
  if (state.phase === "egg" || actionLock) return;
  const dino = currentDino();
  const lines = [
    `${state.petName || dino.name}はおへやをてくてく`,
    `${dino.sound} ${dino.personality}`,
    "タップするとよろこぶよ",
    state.stats.bond > 60 ? "なかよしだからダンスしたいみたい！" : "もっとなかよくなれるよ",
  ];
  say(lines[Math.floor(Math.random() * lines.length)]);
}

function suggestName() {
  const dino = currentDino();
  els.petName.value = dino.names[Math.floor(Math.random() * dino.names.length)];
}

function saveName() {
  const dino = currentDino();
  state.petName = (els.petName.value || dino.names[0]).trim().slice(0, 8);
  say(`${state.petName}、よろしくね！`);
  toast("なまえをつけたよ");
  saveState();
  render();
}

function resetGame() {
  if (!window.confirm("新しいたまごから始める？ 図鑑とシールは残ります。")) return;
  const keep = {
    discoveredDinos: state.discoveredDinos,
    treasures: state.treasures,
    stickers: state.stickers,
    activeTab: state.activeTab,
  };
  state = { ...defaultState(), ...keep };
  say("新しいたまごをタップしてね！");
  saveState();
  render();
}

function setupAudio() {
  if (audio) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  audio = new AudioContext();
}

function playTone(frequency, duration = 0.13, type = "sine", gainValue = 0.06) {
  if (!soundOn || !audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

function playJingle(notes) {
  notes.forEach((note, index) => {
    setTimeout(() => playTone(note, 0.16, index % 2 ? "triangle" : "sine", 0.07), index * 90);
  });
}

function playCareSound(tone) {
  playJingle([tone, tone * 1.25, tone * 1.5]);
}

function startBgm() {
  if (!soundOn || !audio) return;
  if (bgmTimer) return;
  const melody = [262, 330, 392, 523, 392, 330, 294, 349];
  let index = 0;
  bgmTimer = setInterval(() => {
    if (!soundOn || document.hidden) return;
    playTone(melody[index % melody.length], 0.22, "triangle", 0.025);
    index += 1;
  }, 850);
}

els.soundToggle.addEventListener("click", async () => {
  setupAudio();
  if (audio.state === "suspended") await audio.resume();
  soundOn = !soundOn;
  if (soundOn) {
    playJingle([523, 659, 784]);
    startBgm();
  }
  render();
});

els.suggestName.addEventListener("click", suggestName);
els.saveName.addEventListener("click", saveName);
els.petName.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveName();
});
els.resetGame.addEventListener("click", resetGame);
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.activeTab = tab.dataset.tab;
    saveState();
    renderCollections();
  });
});

decayStats();
render();
setInterval(() => {
  decayStats();
  render();
}, 60000);
setInterval(idleChatter, 9000);
