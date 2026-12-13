/* =========================================================
   MATEMATİK USTASI — Gökçe'nin Matematik Dünyası
   Tamamen Çevrimdışı, Kişiselleştirilebilir PWA Mantığı
   ========================================================= */

'use strict';

/**
 * Yapılandırılabilir Uygulama ve Geliştirici Bilgileri
 * GitHub deposu oluşturulduğunda aşağıdaki alanları güncelleyebilirsiniz.
 */
const APP_CONFIG = {
  projectName: 'Matematik Ustası',
  subtitleSuffix: 'Matematik Dünyası',
  slogan: 'Eğlenerek öğren, öğrenerek güçlen!',
  developerName: 'Fatih PATIR',
  developerRole: 'Bilişim Teknolojileri Öğretmeni',
  version: 'v1.0.0',
  copyrightYear: '2026',
  githubUsername: '', // Örn: 'fatihpatir'
  githubRepoUrl: '',  // Örn: 'https://github.com/fatihpatir/matematik-ustasi'
  projectWebUrl: ''   // Örn: 'https://fatihpatir.github.io/matematik-ustasi/'
};

const STORAGE_KEY = 'matematik_ustasi_state_v1';
const RACE_DURATION_SEC = 60;
const MISTAKE_MASTER_STREAK = 3;

const THEMES = [
  { id: 'lavender', name: 'Lavanta Dünyası', swatch: 'linear-gradient(135deg,#8b5cf6,#ec4899)', themeColor: '#8b5cf6', decor: ['⭐', '✨', '🌸', '💜', '🦋'] },
  { id: 'ocean', name: 'Okyanus Macerası', swatch: 'linear-gradient(135deg,#06b6d4,#0284c7)', themeColor: '#0284c7', decor: ['🐠', '🐬', '🌊', '☁️', '🐚'] },
  { id: 'space', name: 'Uzay Kaşifi', swatch: 'linear-gradient(135deg,#1e3a8a,#38bdf8)', themeColor: '#1e1b4b', decor: ['🚀', '🪐', '⭐', '🌙', '✨'] },
  { id: 'nature', name: 'Doğa Kaşifi', swatch: 'linear-gradient(135deg,#22c55e,#eab308)', themeColor: '#16a34a', decor: ['🌿', '🌻', '🐞', '🦊', '🍃'] },
  { id: 'rainbow', name: 'Gökkuşağı', swatch: 'linear-gradient(135deg,#f43f5e,#f59e0b,#06b6d4)', themeColor: '#ec4899', decor: ['🌈', '🔺', '🔵', '⭐', '🎨'] }
];

const BADGES = [
  { id: 'first_step', icon: '🌱', title: 'İlk Adım', desc: 'İlk soruyu çöz' },
  { id: 'curious', icon: '🦉', title: 'Çarpım Meraklısı', desc: '10 soru çöz' },
  { id: 'math_star', icon: '🌟', title: 'Matematik Yıldızı', desc: '50 doğru cevap ver' },
  { id: 'fast_mind', icon: '⚡', title: 'Hızlı Zihin', desc: 'Süreli yarışta en az 50 puan al' },
  { id: 'master_student', icon: '👑', title: 'Usta Öğrenci', desc: "1'den 10'a bütün tabloları çalış" }
];

const PRAISE_MESSAGES = [
  'Harika gidiyorsun!',
  'Süpersin!',
  'Tam isabet, bravo!',
  'Matematik ustası gibisin!',
  'Çok hızlısın!'
];

const ENCOURAGE_MESSAGES = [
  'Bir kez daha deneyelim!',
  'Başarabilirsin!',
  'Yanılmak öğrenmenin parçası, devam et!',
  'Bir sonraki soruda yakalayacaksın!'
];

/* ------------------ DURUM YÖNETİMİ ------------------ */
function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createEmptyTableStats() {
  const obj = {};
  for (let i = 1; i <= 10; i += 1) {
    obj[i] = { correct: 0, wrong: 0 };
  }
  return obj;
}

function createDefaultState() {
  return {
    childName: 'Gökçe',
    onboarded: false,
    theme: 'lavender',
    soundEnabled: false,
    inputMode: 'mc',
    stars: 0,
    totalSolved: 0,
    totalCorrect: 0,
    totalWrong: 0,
    highScoreRace: 0,
    daily: {
      date: getTodayKey(),
      solved: 0,
      correct: 0
    },
    studiedTables: [],
    tableStats: createEmptyTableStats(),
    mistakes: {},
    badges: []
  };
}

function loadState() {
  const def = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    const merged = {
      ...def,
      ...parsed,
      tableStats: { ...def.tableStats, ...(parsed.tableStats || {}) },
      mistakes: parsed.mistakes && typeof parsed.mistakes === 'object' ? parsed.mistakes : {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      studiedTables: Array.isArray(parsed.studiedTables) ? parsed.studiedTables : []
    };
    const today = getTodayKey();
    if (!merged.daily || merged.daily.date !== today) {
      merged.daily = { date: today, solved: 0, correct: 0 };
    }
    if (!merged.childName || !String(merged.childName).trim()) {
      merged.childName = 'Gökçe';
    }
    return merged;
  } catch (err) {
    return def;
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Depolama dolu veya gizli mod ise sessizce devam et
  }
}

function ensureDailyCurrent() {
  const today = getTodayKey();
  if (state.daily.date !== today) {
    state.daily = { date: today, solved: 0, correct: 0 };
  }
}

/* ------------------ YARDIMCI FONKSİYONLAR ------------------ */
function formatPossessive(name) {
  const clean = String(name || 'Gökçe').trim() || 'Gökçe';
  const lower = clean.toLocaleLowerCase('tr-TR');
  const vowels = 'aeıioöuü';
  let lastVowel = '';
  for (let i = lower.length - 1; i >= 0; i -= 1) {
    if (vowels.includes(lower[i])) {
      lastVowel = lower[i];
      break;
    }
  }
  const endsWithVowel = vowels.includes(lower[lower.length - 1]);
  let suffix = 'in';
  if (lastVowel === 'a' || lastVowel === 'ı') suffix = 'ın';
  else if (lastVowel === 'e' || lastVowel === 'i') suffix = 'in';
  else if (lastVowel === 'o' || lastVowel === 'u') suffix = 'un';
  else if (lastVowel === 'ö' || lastVowel === 'ü') suffix = 'ün';
  return `${clean}'${endsWithVowel ? 'n' : ''}${suffix}`;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* ------------------ BAYKUŞ MASKOT SVG ------------------ */
function getOwlSvgMarkup() {
  return `
    <svg viewBox="0 0 140 140" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sevimli baykuş maskot">
      <polygon points="34,42 26,18 54,30" fill="var(--owl-body)" stroke="var(--owl-accent)" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="106,42 114,18 86,30" fill="var(--owl-body)" stroke="var(--owl-accent)" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="70" cy="76" rx="44" ry="46" fill="var(--owl-body)" stroke="var(--owl-accent)" stroke-width="3"/>
      <ellipse cx="30" cy="82" rx="12" ry="24" fill="var(--owl-wing)"/>
      <ellipse cx="110" cy="82" rx="12" ry="24" fill="var(--owl-wing)"/>
      <ellipse cx="70" cy="92" rx="28" ry="24" fill="var(--owl-belly)"/>
      <circle cx="52" cy="60" r="16" fill="#e0f2fe" stroke="var(--owl-accent)" stroke-width="2.5"/>
      <circle cx="88" cy="60" r="16" fill="#e0f2fe" stroke="var(--owl-accent)" stroke-width="2.5"/>
      <circle cx="52" cy="60" r="12" fill="#ffffff"/>
      <circle cx="88" cy="60" r="12" fill="#ffffff"/>
      <circle cx="53" cy="61" r="6.5" fill="#1e293b"/>
      <circle cx="87" cy="61" r="6.5" fill="#1e293b"/>
      <circle cx="55" cy="58" r="2.2" fill="#ffffff"/>
      <circle cx="89" cy="58" r="2.2" fill="#ffffff"/>
      <ellipse cx="38" cy="74" rx="6" ry="3.8" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="102" cy="74" rx="6" ry="3.8" fill="#fb7185" opacity="0.55"/>
      <polygon points="64,68 76,68 70,79" fill="#fbbf24"/>
      <ellipse cx="55" cy="122" rx="9" ry="4.5" fill="#f59e0b"/>
      <ellipse cx="85" cy="122" rx="9" ry="4.5" fill="#f59e0b"/>
      <text x="70" y="99" text-anchor="middle" font-size="16" font-weight="900" fill="var(--owl-accent)">×</text>
    </svg>
  `;
}

function renderMascots() {
  const svg = getOwlSvgMarkup();
  ['homeOwl', 'practiceOwl', 'raceOwl', 'welcomeOwl'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = svg;
  });
}

function triggerOwlCelebrate(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('celebrate');
  void el.offsetWidth;
  el.classList.add('celebrate');
}

/* ------------------ SESLENDİRME ------------------ */
function speakTurkish(text) {
  if (!state.soundEnabled) return;
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'tr-TR';
    utter.rate = 0.95;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch (err) {
    // Ses motoru desteklenmiyorsa sessizce geç
  }
}

/* ------------------ TEMA YÖNETİMİ ------------------ */
function applyTheme(themeId) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  state.theme = theme.id;
  document.documentElement.setAttribute('data-theme', theme.id);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme.themeColor);

  const decor = document.getElementById('themeDecor');
  if (decor) {
    const positions = [
      { top: '8%', left: '4%', delay: '0s' },
      { top: '14%', right: '6%', delay: '1.2s' },
      { top: '48%', left: '2%', delay: '2.1s' },
      { top: '66%', right: '4%', delay: '0.8s' },
      { bottom: '8%', left: '12%', delay: '1.7s' }
    ];
    decor.innerHTML = theme.decor.map((icon, idx) => {
      const p = positions[idx % positions.length];
      const posCss = Object.entries(p)
        .filter(([k]) => k !== 'delay')
        .map(([k, v]) => `${k}:${v}`)
        .join(';');
      return `<span class="decor-item" style="${posCss};animation-delay:${p.delay}">${icon}</span>`;
    }).join('');
  }
}

/* ------------------ ROZET SİSTEMİ ------------------ */
function showBadgeToast(badge) {
  const toast = document.getElementById('badgeToast');
  const iconEl = document.getElementById('badgeToastIcon');
  const nameEl = document.getElementById('badgeToastName');
  if (!toast || !iconEl || !nameEl) return;
  iconEl.textContent = badge.icon;
  nameEl.textContent = `${badge.title} — ${badge.desc}`;
  toast.classList.remove('hidden');
  clearTimeout(showBadgeToast._timer);
  showBadgeToast._timer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 4200);
}

function checkAndUnlockBadges() {
  const checks = {
    first_step: state.totalSolved >= 1,
    curious: state.totalSolved >= 10,
    math_star: state.totalCorrect >= 50,
    fast_mind: state.highScoreRace >= 50,
    master_student: state.studiedTables.length >= 10
  };
  let newlyUnlocked = null;
  BADGES.forEach((b) => {
    if (checks[b.id] && !state.badges.includes(b.id)) {
      state.badges.push(b.id);
      newlyUnlocked = b;
    }
  });
  if (newlyUnlocked) {
    saveState();
    showBadgeToast(newlyUnlocked);
  }
}

function markTableStudied(tableNum) {
  if (tableNum >= 1 && tableNum <= 10 && !state.studiedTables.includes(tableNum)) {
    state.studiedTables.push(tableNum);
    checkAndUnlockBadges();
    saveState();
  }
}

/* ------------------ SORU ÜRETİCİLERİ ------------------ */
function generateOptions(answer, minVal, maxVal, candidatePool = []) {
  const set = new Set([answer]);
  for (const c of candidatePool) {
    if (set.size >= 4) break;
    if (Number.isInteger(c) && c >= minVal && c <= maxVal && c !== answer) {
      set.add(c);
    }
  }
  let guard = 0;
  while (set.size < 4 && guard < 120) {
    guard += 1;
    const spread = Math.max(6, Math.ceil(Math.abs(answer) * 0.35));
    const offset = randInt(-spread, spread);
    const candidate = answer + offset;
    if (candidate >= minVal && candidate <= maxVal && candidate !== answer) {
      set.add(candidate);
    }
  }
  let fallback = Math.max(minVal, 1);
  while (set.size < 4) {
    if (fallback !== answer) set.add(fallback);
    fallback += 1;
  }
  return shuffle(Array.from(set));
}

function buildMultiplicationQuestion(a, b) {
  const answer = a * b;
  const candidates = [
    a * Math.max(1, b - 1),
    a * Math.min(10, b + 1),
    Math.max(1, a - 1) * b,
    Math.min(10, a + 1) * b,
    answer + 2,
    Math.max(1, answer - 2),
    answer + 10,
    Math.max(1, answer - 10)
  ];
  return {
    key: `mul:${a}x${b}`,
    tag: 'Çarpma',
    prompt: `${a} × ${b} = ?`,
    answer,
    table: a,
    b,
    isMultiplication: true,
    options: generateOptions(answer, 1, 120, candidates)
  };
}

function pickWeightedMistake() {
  const entries = Object.values(state.mistakes);
  if (!entries.length) return null;
  let totalWeight = 0;
  entries.forEach((m) => {
    totalWeight += Math.max(1, m.weight || 2);
  });
  let r = Math.random() * totalWeight;
  for (const m of entries) {
    r -= Math.max(1, m.weight || 2);
    if (r <= 0) return m;
  }
  return entries[0];
}

function nextMultiplicationQuestion(mode, selectedTable, lastKey) {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    let a = randInt(1, 10);
    let b = randInt(1, 10);

    if (mode === 'table') {
      a = selectedTable;
      b = randInt(1, 10);
    } else if (mode === 'mistakes') {
      const m = pickWeightedMistake();
      if (m) {
        a = m.a;
        b = m.b;
      }
    } else if (mode === 'mixed' && Object.keys(state.mistakes).length > 0 && Math.random() < 0.4) {
      const m = pickWeightedMistake();
      if (m) {
        a = m.a;
        b = m.b;
      }
    }

    const q = buildMultiplicationQuestion(a, b);
    if (q.key !== lastKey || (mode === 'mistakes' && Object.keys(state.mistakes).length === 1)) {
      return q;
    }
  }
  return buildMultiplicationQuestion(randInt(1, 10), randInt(1, 10));
}

function nextAdditionQuestion(lastKey) {
  let q = null;
  for (let i = 0; i < 15; i += 1) {
    const a = randInt(5, 65);
    const b = randInt(4, 45);
    const key = `add:${a}+${b}`;
    const answer = a + b;
    q = {
      key,
      tag: 'Toplama',
      prompt: `${a} + ${b} = ?`,
      answer,
      isMultiplication: false,
      options: generateOptions(answer, 2, 130, [answer + 1, answer - 1, answer + 10, answer - 10, answer + 2])
    };
    if (key !== lastKey) return q;
  }
  return q;
}

function nextSubtractionQuestion(lastKey) {
  let q = null;
  for (let i = 0; i < 15; i += 1) {
    const a = randInt(15, 95);
    const b = randInt(4, a - 1);
    const key = `sub:${a}-${b}`;
    const answer = a - b;
    q = {
      key,
      tag: 'Çıkarma',
      prompt: `${a} - ${b} = ?`,
      answer,
      isMultiplication: false,
      options: generateOptions(answer, 1, 95, [answer + 1, Math.max(1, answer - 1), answer + 10, Math.max(1, answer - 10)])
    };
    if (key !== lastKey) return q;
  }
  return q;
}

function nextDivisionQuestion(lastKey) {
  let q = null;
  for (let i = 0; i < 15; i += 1) {
    const divisor = randInt(2, 10);
    const quotient = randInt(1, 10);
    const dividend = divisor * quotient;
    const key = `div:${dividend}/${divisor}`;
    q = {
      key,
      tag: 'Bölme',
      prompt: `${dividend} ÷ ${divisor} = ?`,
      answer: quotient,
      isMultiplication: false,
      options: generateOptions(quotient, 1, 15, [quotient + 1, Math.max(1, quotient - 1), divisor, quotient + 2])
    };
    if (key !== lastKey) return q;
  }
  return q;
}

function nextLogicQuestion(lastKey) {
  for (let i = 0; i < 20; i += 1) {
    const kind = randInt(1, 4);
    let q = null;

    if (kind === 1) {
      // Sayı örüntüsü: sabit artış veya azalış (her terim pozitif, tek doğru cevap)
      const ascending = Math.random() < 0.7;
      if (ascending) {
        const start = randInt(1, 15);
        const step = randInt(2, 9);
        const terms = [start, start + step, start + step * 2, start + step * 3];
        const answer = start + step * 4;
        q = {
          key: `log:seq:${start}:${step}`,
          tag: 'Mantık · Örüntü',
          prompt: `${terms.join(', ')}, ?`,
          hint: 'Sayıların artış kuralını bul ve sıradaki sayıyı seç.',
          answer,
          options: generateOptions(answer, 1, 120, [answer + step, answer - 1, answer + 1, answer + 2])
        };
      } else {
        const step = randInt(2, 6);
        const end = randInt(3, 15);
        const terms = [end + step * 4, end + step * 3, end + step * 2, end + step];
        const answer = end;
        q = {
          key: `log:seqd:${end}:${step}`,
          tag: 'Mantık · Örüntü',
          prompt: `${terms.join(', ')}, ?`,
          hint: 'Sayıların azalış kuralını keşfet!',
          answer,
          options: generateOptions(answer, 1, 100, [answer + step, Math.max(1, answer - step), answer + 2, answer + 1])
        };
      }
    } else if (kind === 2) {
      // Tek bilinmeyenli eksik sayı bulmaca
      const variant = randInt(1, 3);
      if (variant === 1) {
        const x = randInt(4, 25);
        const b = randInt(5, 25);
        const c = x + b;
        q = {
          key: `log:miss1:${x}:${b}`,
          tag: 'Mantık · Eksik Sayı',
          prompt: `? + ${b} = ${c}`,
          hint: 'Soru işareti yerine hangi sayı gelmelidir?',
          answer: x,
          options: generateOptions(x, 1, 60, [x + 2, Math.max(1, x - 2), c + b, x + 10])
        };
      } else if (variant === 2) {
        const x = randInt(3, 10);
        const a = randInt(2, 9);
        const c = a * x;
        q = {
          key: `log:miss2:${a}:${x}`,
          tag: 'Mantık · Eksik Sayı',
          prompt: `${a} × ? = ${c}`,
          hint: 'Çarpma ilişkisini kullanarak eksik sayıyı bul.',
          answer: x,
          options: generateOptions(x, 1, 20, [x + 1, Math.max(1, x - 1), x + 2, a])
        };
      } else {
        const x = randInt(4, 22);
        const c = randInt(5, 25);
        const a = x + c;
        q = {
          key: `log:miss3:${a}:${x}`,
          tag: 'Mantık · Eksik Sayı',
          prompt: `${a} - ? = ${c}`,
          hint: 'Çıkarma işleminde eksik sayıyı bul.',
          answer: x,
          options: generateOptions(x, 1, 50, [x + 1, Math.max(1, x - 1), a + c, x + 3])
        };
      }
    } else if (kind === 3) {
      // Benzersiz çözümlü şekil soruları
      const sub = randInt(1, 3);
      if (sub === 1) {
        const star = randInt(3, 12);
        const tri = randInt(2, 15);
        q = {
          key: `log:shp1:${star}:${tri}`,
          tag: 'Mantık · Şekiller',
          prompt: `★ + ★ = ${star * 2}\n★ + ▲ = ${star + tri}\n▲ = ?`,
          hint: 'Önce ★ değerini bul, sonra ▲ değerini hesapla.',
          answer: tri,
          options: generateOptions(tri, 1, 40, [star, tri + 2, Math.max(1, tri - 2), star + tri])
        };
      } else if (sub === 2) {
        const sq = randInt(2, 12);
        q = {
          key: `log:shp2:${sq}`,
          tag: 'Mantık · Şekiller',
          prompt: `■ + ■ + ■ = ${sq * 3}\n■ = ?`,
          hint: 'Üç aynı karenin toplamı verilmiştir.',
          answer: sq,
          options: generateOptions(sq, 1, 30, [sq + 1, Math.max(1, sq - 1), sq * 2, sq + 3])
        };
      } else {
        const cir = randInt(2, 9);
        const mul = randInt(2, 5);
        const add = randInt(1, 9);
        const ans = cir * mul + add;
        q = {
          key: `log:shp3:${cir}:${mul}:${add}`,
          tag: 'Mantık · Şekiller',
          prompt: `● = ${cir}\n● × ${mul} + ${add} = ?`,
          hint: 'Verilen ● değerini işlemde yerine koy.',
          answer: ans,
          options: generateOptions(ans, 2, 80, [ans + 2, Math.max(1, ans - 2), cir * (mul + add), ans + mul])
        };
      }
    } else {
      // Kural keşfi
      const k = randInt(2, 5);
      const a = randInt(2, 5);
      const b = a + 1;
      const c = a + 2;
      const d = randInt(6, 10);
      const ans = d * k;
      q = {
        key: `log:rule:${k}:${d}`,
        tag: 'Mantık · Kural Keşfi',
        prompt: `${a} → ${a * k},  ${b} → ${b * k},  ${c} → ${c * k}\n${d} → ?`,
        hint: 'Okların arasındaki çarpma kuralını keşfet!',
        answer: ans,
        options: generateOptions(ans, 2, 70, [ans + k, Math.max(2, ans - k), d + k, ans + 2])
      };
    }

    if (q && q.key !== lastKey) return q;
  }
  return nextAdditionQuestion(lastKey);
}

/* ------------------ EKRAN & GEZİNTİ DURUMU ------------------ */
let currentView = 'home';
const practiceCtx = {
  activity: 'multiplication', // multiplication | mistakes | addition | subtraction | division | logic
  mulMode: 'all',             // all | table | mixed
  selectedTable: 3,
  lastKey: null,
  currentQuestion: null,
  answered: false,
  sessionCorrect: 0,
  sessionTotal: 0,
  sessionStreak: 0
};

const raceCtx = {
  running: false,
  endTime: 0,
  timerId: null,
  score: 0,
  correct: 0,
  wrong: 0,
  lastKey: null,
  currentQuestion: null
};

let learnSelectedTable = 2;

function showView(viewId) {
  // Süreli yarıştan çıkılırsa zamanlayıcıyı durdur
  if (currentView === 'race' && viewId !== 'race') {
    stopRaceTimer();
  }
  currentView = viewId;
  document.querySelectorAll('.view').forEach((v) => {
    v.classList.toggle('active', v.id === `view-${viewId}`);
  });
  document.getElementById('btnBackHome').classList.toggle('hidden', viewId === 'home');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (viewId === 'home') renderHome();
  else if (viewId === 'learn') renderLearnView();
  else if (viewId === 'mistakes') renderMistakesView();
  else if (viewId === 'achievements') renderAchievementsView();
  else if (viewId === 'settings') renderSettingsView();
  else if (viewId === 'race') resetRaceToIntro();
}

/* ------------------ HEADER & KİŞİSELLEŞTİRME ------------------ */
function updateHeaderAndGlobalTexts() {
  ensureDailyCurrent();
  const possessive = formatPossessive(state.childName);
  const subtitle = `${possessive} ${APP_CONFIG.subtitleSuffix}`;

  document.title = `${APP_CONFIG.projectName} — ${subtitle}`;
  document.getElementById('headerSubtitle').textContent = subtitle;
  document.getElementById('headerStars').textContent = String(state.stars);

  const soundBtn = document.getElementById('btnSoundToggle');
  const soundIcon = document.getElementById('soundIcon');
  soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
  soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
}

function renderHome() {
  updateHeaderAndGlobalTexts();
  document.getElementById('homeGreeting').textContent =
    `Merhaba ${state.childName}! Bugün kaç yıldız kazanacaksın?`;
  document.getElementById('dailySummaryChip').textContent =
    `📅 Bugün: ${state.daily.solved} soru · ${state.daily.correct} doğru`;
  document.getElementById('bestStreakChip').textContent =
    `🏆 Süreli Rekor: ${state.highScoreRace}`;

  const mistakeCount = Object.keys(state.mistakes).length;
  const badge = document.getElementById('homeMistakeBadge');
  badge.textContent = String(mistakeCount);
  badge.classList.toggle('hidden', mistakeCount === 0);
}

/* ------------------ TABLOLARI ÖĞREN ------------------ */
function renderLearnView() {
  const selector = document.getElementById('learnTableSelector');
  selector.innerHTML = '';
  for (let t = 1; t <= 10; t += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const studied = state.studiedTables.includes(t);
    btn.className = `table-chip${t === learnSelectedTable ? ' active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(t === learnSelectedTable));
    btn.textContent = studied ? `${t}'ler ✓` : `${t}'ler`;
    btn.addEventListener('click', () => {
      learnSelectedTable = t;
      markTableStudied(t);
      renderLearnView();
    });
    selector.appendChild(btn);
  }

  markTableStudied(learnSelectedTable);

  const grid = document.getElementById('learnRowsGrid');
  grid.innerHTML = '';
  for (let i = 1; i <= 10; i += 1) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'learn-row-card';
    const result = learnSelectedTable * i;
    card.innerHTML = `
      <span>${learnSelectedTable} × ${i} =</span>
      <span class="learn-result-pill">${result}</span>
    `;
    card.addEventListener('click', () => {
      document.querySelectorAll('.learn-row-card').forEach((c) => c.classList.remove('speaking'));
      card.classList.add('speaking');
      speakTurkish(`${learnSelectedTable} kere ${i} eşittir ${result}`);
      setTimeout(() => card.classList.remove('speaking'), 700);
    });
    grid.appendChild(card);
  }
}

/* ------------------ ALIŞTIRMA VE DİĞER ETKİNLİKLER ------------------ */
function startPracticeActivity(activity, mulMode = null, tableNum = null) {
  practiceCtx.activity = activity;
  if (mulMode) practiceCtx.mulMode = mulMode;
  if (tableNum) practiceCtx.selectedTable = tableNum;
  practiceCtx.lastKey = null;
  practiceCtx.sessionCorrect = 0;
  practiceCtx.sessionTotal = 0;
  practiceCtx.sessionStreak = 0;

  const titles = {
    multiplication: ['🎯 Çarpım Alıştırması', `${state.childName}, doğru cevabı seç ve yıldız kazan!`],
    mistakes: ['🧩 Eksiklerimi Çalış', 'Yanlış yapılan işlemleri tekrar ederek ustalaş!'],
    addition: ['➕ Toplama Etkinliği', 'Sayıları topla, yıldızları topla!'],
    subtraction: ['➖ Çıkarma Etkinliği', 'Farkı bul, yıldız kazan!'],
    division: ['➗ Bölme Etkinliği', 'Çarpım tablosu bilgini bölmede kullan!'],
    logic: ['🧠 Mantık Etkinliği', 'Örüntü ve kuralları keşfet!']
  };

  const [title, sub] = titles[activity] || titles.multiplication;
  document.getElementById('practiceTitle').textContent = title;
  document.getElementById('practiceSubtitle').textContent = sub;
  document.getElementById('multiplicationControls').classList.toggle('hidden', activity !== 'multiplication');

  updatePracticeControlsUI();
  updatePracticeSessionUI();
  document.getElementById('practiceMascotMsg').textContent = `Haydi ${state.childName}, matematik ustası olalım!`;
  showView('practice');
  loadNextPracticeQuestion();
}

function updatePracticeControlsUI() {
  document.querySelectorAll('#multiplicationControls .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.pmode === practiceCtx.mulMode);
  });
  const sel = document.getElementById('practiceTableSelect');
  sel.value = String(practiceCtx.selectedTable);
  sel.classList.toggle('hidden', practiceCtx.mulMode !== 'table');

  const isWriteAllowed = practiceCtx.activity === 'multiplication' || practiceCtx.activity === 'mistakes' ||
    practiceCtx.activity === 'addition' || practiceCtx.activity === 'subtraction' || practiceCtx.activity === 'division';
  document.getElementById('currentInputModeLabel').textContent =
    state.inputMode === 'write' && isWriteAllowed ? 'Yazarak' : '4 Seçenek';
}

function updatePracticeSessionUI() {
  document.getElementById('sessionScoreLabel').textContent =
    `${practiceCtx.sessionCorrect} / ${practiceCtx.sessionTotal}`;
  document.getElementById('sessionStreakLabel').textContent = `🔥 ${practiceCtx.sessionStreak}`;
}

function generateQuestionForPractice() {
  switch (practiceCtx.activity) {
    case 'mistakes':
      return nextMultiplicationQuestion('mistakes', practiceCtx.selectedTable, practiceCtx.lastKey);
    case 'addition':
      return nextAdditionQuestion(practiceCtx.lastKey);
    case 'subtraction':
      return nextSubtractionQuestion(practiceCtx.lastKey);
    case 'division':
      return nextDivisionQuestion(practiceCtx.lastKey);
    case 'logic':
      return nextLogicQuestion(practiceCtx.lastKey);
    case 'multiplication':
    default:
      return nextMultiplicationQuestion(practiceCtx.mulMode, practiceCtx.selectedTable, practiceCtx.lastKey);
  }
}

function loadNextPracticeQuestion() {
  if (practiceCtx.activity === 'mistakes' && Object.keys(state.mistakes).length === 0) {
    showView('mistakes');
    return;
  }
  practiceCtx.answered = false;
  const q = generateQuestionForPractice();
  practiceCtx.currentQuestion = q;
  practiceCtx.lastKey = q.key;

  document.getElementById('questionTag').textContent = q.tag;
  const promptEl = document.getElementById('questionPrompt');
  promptEl.innerHTML = '';
  q.prompt.split('\n').forEach((line, idx) => {
    if (idx > 0) promptEl.appendChild(document.createElement('br'));
    promptEl.appendChild(document.createTextNode(line));
  });

  const hintEl = document.getElementById('questionHint');
  if (q.hint) {
    hintEl.textContent = q.hint;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }

  document.getElementById('practiceFeedback').classList.add('hidden');

  const useWrite = state.inputMode === 'write' && practiceCtx.activity !== 'logic';
  const mcGrid = document.getElementById('mcOptionsGrid');
  const writePanel = document.getElementById('writeModePanel');

  if (useWrite) {
    mcGrid.classList.add('hidden');
    writePanel.classList.remove('hidden');
    const inp = document.getElementById('writeAnswerInput');
    inp.value = '';
    inp.disabled = false;
    inp.focus();
  } else {
    writePanel.classList.add('hidden');
    mcGrid.classList.remove('hidden');
    mcGrid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.value = String(opt);
      btn.innerHTML = `
        <span class="option-letter">${letters[idx]}</span>
        <span>${opt}</span>
      `;
      btn.addEventListener('click', () => handlePracticeAnswer(opt, btn));
      mcGrid.appendChild(btn);
    });
  }
}

function recordMultiplicationResult(q, isCorrect) {
  const t = q.table;
  if (t >= 1 && t <= 10) {
    if (!state.tableStats[t]) state.tableStats[t] = { correct: 0, wrong: 0 };
    if (isCorrect) state.tableStats[t].correct += 1;
    else state.tableStats[t].wrong += 1;
    markTableStudied(t);
  }

  const mKey = `${q.table}x${q.b}`;
  if (!isCorrect) {
    const existing = state.mistakes[mKey] || { a: q.table, b: q.b, wrongCount: 0, streak: 0, weight: 2 };
    existing.wrongCount += 1;
    existing.streak = 0;
    existing.weight = Math.min(6, existing.wrongCount + 2);
    existing.lastSeen = Date.now();
    state.mistakes[mKey] = existing;
  } else if (state.mistakes[mKey]) {
    const existing = state.mistakes[mKey];
    existing.streak += 1;
    existing.weight = Math.max(1, 3 - existing.streak);
    existing.lastSeen = Date.now();
    if (existing.streak >= MISTAKE_MASTER_STREAK) {
      delete state.mistakes[mKey];
    }
  }
}

function handlePracticeAnswer(chosenVal, clickedBtn = null) {
  if (practiceCtx.answered || !practiceCtx.currentQuestion) return;
  const q = practiceCtx.currentQuestion;
  const numericVal = Number(chosenVal);
  if (!Number.isFinite(numericVal)) return;

  practiceCtx.answered = true;
  ensureDailyCurrent();

  const isCorrect = numericVal === q.answer;
  practiceCtx.sessionTotal += 1;
  state.totalSolved += 1;
  state.daily.solved += 1;

  if (q.isMultiplication) {
    recordMultiplicationResult(q, isCorrect);
  }

  // Seçenekleri kilitle ve vurgula
  document.querySelectorAll('#mcOptionsGrid .option-btn').forEach((btn) => {
    btn.disabled = true;
    const val = Number(btn.dataset.value);
    if (val === q.answer) {
      btn.classList.add('is-correct');
    } else if (btn === clickedBtn && !isCorrect) {
      btn.classList.add('is-wrong');
    }
  });

  const writeInp = document.getElementById('writeAnswerInput');
  if (writeInp) writeInp.disabled = true;

  const fb = document.getElementById('practiceFeedback');
  const fbText = document.getElementById('feedbackText');
  fb.classList.remove('hidden', 'good', 'bad');

  if (isCorrect) {
    practiceCtx.sessionCorrect += 1;
    practiceCtx.sessionStreak += 1;
    state.totalCorrect += 1;
    state.daily.correct += 1;
    state.stars += 1;

    const praise = randomPick(PRAISE_MESSAGES);
    fb.classList.add('good');
    fbText.textContent = `⭐ Doğru! ${praise} (+1 Yıldız)`;
    document.getElementById('practiceMascotMsg').textContent = `${state.childName}, ${praise.toLocaleLowerCase('tr-TR')}`;
    triggerOwlCelebrate('practiceOwl');
    speakTurkish(praise);
  } else {
    practiceCtx.sessionStreak = 0;
    state.totalWrong += 1;
    const enc = randomPick(ENCOURAGE_MESSAGES);
    fb.classList.add('bad');
    fbText.textContent = `Doğru cevap: ${q.answer} — ${enc}`;
    document.getElementById('practiceMascotMsg').textContent = enc;
    speakTurkish(`Doğru cevap ${q.answer}. Tekrar deneyelim!`);
  }

  saveState();
  checkAndUnlockBadges();
  updateHeaderAndGlobalTexts();
  updatePracticeSessionUI();
}

/* ------------------ SÜRELİ YARIŞ ------------------ */
function stopRaceTimer() {
  if (raceCtx.timerId !== null) {
    clearInterval(raceCtx.timerId);
    raceCtx.timerId = null;
  }
  raceCtx.running = false;
}

function resetRaceToIntro() {
  stopRaceTimer();
  document.getElementById('raceIntroHighScore').textContent = String(state.highScoreRace);
  document.getElementById('raceIntroPanel').classList.remove('hidden');
  document.getElementById('raceActivePanel').classList.add('hidden');
  document.getElementById('raceResultPanel').classList.add('hidden');
}

function startRace() {
  stopRaceTimer();
  raceCtx.running = true;
  raceCtx.score = 0;
  raceCtx.correct = 0;
  raceCtx.wrong = 0;
  raceCtx.lastKey = null;
  raceCtx.endTime = Date.now() + RACE_DURATION_SEC * 1000;

  document.getElementById('raceIntroPanel').classList.add('hidden');
  document.getElementById('raceResultPanel').classList.add('hidden');
  document.getElementById('raceActivePanel').classList.remove('hidden');
  document.getElementById('raceFlashFeedback').classList.add('hidden');

  updateRaceHud(RACE_DURATION_SEC);
  loadNextRaceQuestion();

  raceCtx.timerId = setInterval(() => {
    const remainingMs = Math.max(0, raceCtx.endTime - Date.now());
    const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
    updateRaceHud(remainingSec);
    if (remainingMs <= 0) {
      finishRace();
    }
  }, 200);
}

function updateRaceHud(secondsLeft) {
  const safeSec = Math.max(0, secondsLeft);
  document.getElementById('raceTimeLeft').textContent = String(safeSec);
  document.getElementById('raceScore').textContent = String(raceCtx.score);
  document.getElementById('raceCorrect').textContent = String(raceCtx.correct);
  document.getElementById('raceWrong').textContent = String(raceCtx.wrong);
  document.getElementById('raceTimerPill').classList.toggle('urgent', safeSec <= 10);
  const pct = Math.max(0, Math.min(100, (safeSec / RACE_DURATION_SEC) * 100));
  document.getElementById('raceTimerBar').style.width = `${pct}%`;
}

function loadNextRaceQuestion() {
  if (!raceCtx.running) return;
  const q = nextMultiplicationQuestion('all', 1, raceCtx.lastKey);
  raceCtx.currentQuestion = q;
  raceCtx.lastKey = q.key;

  document.getElementById('raceQuestionPrompt').textContent = q.prompt;
  const grid = document.getElementById('raceOptionsGrid');
  grid.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="option-letter">${letters[idx]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => handleRaceAnswer(opt));
    grid.appendChild(btn);
  });
}

function handleRaceAnswer(chosenVal) {
  if (!raceCtx.running || !raceCtx.currentQuestion) return;
  const q = raceCtx.currentQuestion;
  const isCorrect = Number(chosenVal) === q.answer;
  ensureDailyCurrent();

  state.totalSolved += 1;
  state.daily.solved += 1;
  recordMultiplicationResult(q, isCorrect);

  const flash = document.getElementById('raceFlashFeedback');
  flash.classList.remove('hidden');

  if (isCorrect) {
    raceCtx.score += 10;
    raceCtx.correct += 1;
    state.totalCorrect += 1;
    state.daily.correct += 1;
    state.stars += 1;
    flash.textContent = '⭐ +10 Puan!';
    flash.style.color = 'var(--good)';
  } else {
    raceCtx.wrong += 1;
    state.totalWrong += 1;
    flash.textContent = `Doğrusu ${q.answer} — Devam et!`;
    flash.style.color = 'var(--bad)';
  }

  saveState();
  updateHeaderAndGlobalTexts();
  const remainingSec = Math.max(0, Math.ceil((raceCtx.endTime - Date.now()) / 1000));
  updateRaceHud(remainingSec);

  if (raceCtx.running) {
    loadNextRaceQuestion();
  }
}

function finishRace() {
  if (!raceCtx.running) return;
  stopRaceTimer();

  const isNewRecord = raceCtx.score > state.highScoreRace && raceCtx.score > 0;
  if (raceCtx.score > state.highScoreRace) {
    state.highScoreRace = raceCtx.score;
  }
  saveState();
  checkAndUnlockBadges();
  updateHeaderAndGlobalTexts();

  document.getElementById('raceActivePanel').classList.add('hidden');
  document.getElementById('raceResultPanel').classList.remove('hidden');
  document.getElementById('raceNewRecordBadge').classList.toggle('hidden', !isNewRecord);
  document.getElementById('resTotalScore').textContent = String(raceCtx.score);
  document.getElementById('resCorrect').textContent = String(raceCtx.correct);
  document.getElementById('resWrong').textContent = String(raceCtx.wrong);
  document.getElementById('resHighScore').textContent = String(state.highScoreRace);
  document.getElementById('raceResultMessage').textContent =
    isNewRecord
      ? `Tebrikler ${state.childName}, yeni en yüksek puan rekorunu kırdın!`
      : `Harika çaba ${state.childName}! Bir tur daha deneyip rekorunu geliştirebilirsin.`;
  speakTurkish(isNewRecord ? 'Tebrikler, yeni rekor!' : 'Yarış tamamlandı, harikasın!');
}

/* ------------------ EKSİKLERİMİ ÇALIŞ ------------------ */
function renderMistakesView() {
  const entries = Object.values(state.mistakes).sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  const emptyEl = document.getElementById('mistakesEmptyState');
  const gridEl = document.getElementById('mistakesListGrid');
  const startBtn = document.getElementById('btnStartMistakesPractice');

  if (entries.length === 0) {
    emptyEl.classList.remove('hidden');
    gridEl.innerHTML = '';
    startBtn.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  startBtn.classList.remove('hidden');
  gridEl.innerHTML = '';

  entries.forEach((m) => {
    const card = document.createElement('div');
    card.className = 'mistake-card';
    const dots = Array.from({ length: MISTAKE_MASTER_STREAK }, (_, idx) =>
      `<span class="streak-dot${idx < (m.streak || 0) ? ' filled' : ''}"></span>`
    ).join('');
    card.innerHTML = `
      <div class="mistake-op">${m.a} × ${m.b}</div>
      <div class="mistake-meta">Yanlış sayısı: ${m.wrongCount || 1}</div>
      <div class="mistake-meta">Ustalaşma serisi (${m.streak || 0}/${MISTAKE_MASTER_STREAK}):</div>
      <div class="streak-dots" aria-label="Ustalaşma ilerlemesi">${dots}</div>
    `;
    gridEl.appendChild(card);
  });
}

/* ------------------ BAŞARILARIM ------------------ */
function renderAchievementsView() {
  document.getElementById('achievementsSubtitle').textContent =
    `${state.childName} için matematik gelişim raporu ve rozetler`;

  const pct = state.totalSolved > 0
    ? Math.round((state.totalCorrect / state.totalSolved) * 100)
    : 0;

  const kpis = [
    { label: 'Toplam Soru', val: state.totalSolved },
    { label: 'Doğru Cevap', val: state.totalCorrect },
    { label: 'Yanlış Cevap', val: state.totalWrong },
    { label: 'Başarı Yüzdesi', val: `%${pct}` },
    { label: 'Kazanılan Yıldız', val: state.stars },
    { label: 'Yarış Rekoru', val: state.highScoreRace }
  ];
  document.getElementById('achievementsKpiGrid').innerHTML = kpis.map((k) => `
    <div class="kpi-card">
      <span>${k.label}</span>
      <strong>${k.val}</strong>
    </div>
  `).join('');

  // Tablo bazında durum
  const tableList = document.getElementById('tableProgressList');
  tableList.innerHTML = '';
  for (let t = 1; t <= 10; t += 1) {
    const ts = state.tableStats[t] || { correct: 0, wrong: 0 };
    const total = ts.correct + ts.wrong;
    let rate = 0;
    let label = 'Yeni';
    let cls = '';
    if (total > 0) {
      rate = Math.round((ts.correct / total) * 100);
      if (rate >= 80 && ts.correct >= 3) {
        label = 'Çok iyi';
        cls = 'good';
      } else if (rate >= 55) {
        label = 'Gelişiyor';
        cls = 'mid';
      } else {
        label = 'Tekrar edilmeli';
        cls = 'warn';
      }
    }
    const row = document.createElement('div');
    row.className = 'table-prog-row';
    row.innerHTML = `
      <strong>${t}'ler</strong>
      <div class="prog-bar-track"><div class="prog-bar-fill" style="width:${rate}%"></div></div>
      <span class="status-pill ${cls}">${label}</span>
    `;
    tableList.appendChild(row);
  }

  // Rozetler
  document.getElementById('badgesGrid').innerHTML = BADGES.map((b) => {
    const unlocked = state.badges.includes(b.id);
    return `
      <div class="badge-card${unlocked ? ' unlocked' : ''}">
        <span class="badge-icon" aria-hidden="true">${b.icon}</span>
        <div class="badge-info">
          <strong>${b.title}</strong>
          <small>${b.desc}${unlocked ? ' ✓' : ''}</small>
        </div>
      </div>
    `;
  }).join('');

  // En çok zorlanılan işlemler
  const hardest = Object.values(state.mistakes)
    .sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1))
    .slice(0, 8);
  const hardestEl = document.getElementById('hardestOpsList');
  if (hardest.length === 0) {
    hardestEl.innerHTML = '<p class="setting-help">Şu an zorlanılan bir işlem kaydı yok. Harika!</p>';
  } else {
    hardestEl.innerHTML = hardest.map((m) =>
      `<span class="hardest-chip">${m.a} × ${m.b} (${m.wrongCount} yanlış)</span>`
    ).join('');
  }
}

/* ------------------ AYARLAR ------------------ */
function renderSettingsView() {
  document.getElementById('settingsNameInput').value = state.childName;
  document.querySelectorAll('[data-quickname]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.quickname === state.childName);
  });

  const themeGrid = document.getElementById('themeSelectorGrid');
  themeGrid.innerHTML = '';
  THEMES.forEach((th) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theme-option${state.theme === th.id ? ' active' : ''}`;
    btn.innerHTML = `
      <span class="theme-swatch" style="background:${th.swatch}"></span>
      <span>${th.name}</span>
    `;
    btn.addEventListener('click', () => {
      applyTheme(th.id);
      saveState();
      renderSettingsView();
    });
    themeGrid.appendChild(btn);
  });

  const soundBtn = document.getElementById('btnSettingsSoundToggle');
  soundBtn.classList.toggle('on', state.soundEnabled);
  soundBtn.textContent = state.soundEnabled ? 'Açık' : 'Kapalı';
  soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));

  document.getElementById('setModeMc').classList.toggle('active', state.inputMode === 'mc');
  document.getElementById('setModeWrite').classList.toggle('active', state.inputMode === 'write');

  const pct = state.totalSolved > 0 ? Math.round((state.totalCorrect / state.totalSolved) * 100) : 0;
  document.getElementById('settingsStatsSummary').innerHTML = `
    <div>⭐ Toplam Yıldız: <strong>${state.stars}</strong></div>
    <div>📝 Çözülen Soru: <strong>${state.totalSolved}</strong> (Başarı: %${pct})</div>
    <div>🏆 Süreli Yarış Rekoru: <strong>${state.highScoreRace}</strong></div>
    <div>🏅 Kazanılan Rozet: <strong>${state.badges.length} / ${BADGES.length}</strong></div>
  `;
}

function updateChildName(newName) {
  const cleaned = String(newName || '').trim().slice(0, 20) || 'Gökçe';
  state.childName = cleaned;
  saveState();
  updateHeaderAndGlobalTexts();
  if (currentView === 'home') renderHome();
  if (currentView === 'settings') renderSettingsView();
  if (currentView === 'achievements') renderAchievementsView();
}

/* ------------------ HAKKINDA & MODALLAR ------------------ */
function renderAboutModal() {
  const possessive = formatPossessive(state.childName);
  document.getElementById('aboutSubtitle').textContent = `${possessive} ${APP_CONFIG.subtitleSuffix}`;

  const fields = [
    ['Proje Adı', APP_CONFIG.projectName],
    ['Geliştirici', `${APP_CONFIG.developerName} (${APP_CONFIG.developerRole})`],
    ['GitHub Kullanıcı Adı', APP_CONFIG.githubUsername || 'Yapılandırılabilir (Henüz girilmedi)'],
    ['GitHub Depo Adresi', APP_CONFIG.githubRepoUrl || 'Yapılandırılabilir (Henüz girilmedi)'],
    ['Proje Web Adresi', APP_CONFIG.projectWebUrl || 'Yapılandırılabilir (Henüz girilmedi)'],
    ['Sürüm Numarası', APP_CONFIG.version]
  ];

  document.getElementById('aboutMetaList').innerHTML = fields
    .map(([k, v]) => `<dt>${k}:</dt><dd>${v}</dd>`)
    .join('');

  document.getElementById('aboutVersionCopy').textContent =
    `Sürüm: ${APP_CONFIG.version} · © ${APP_CONFIG.copyrightYear} ${APP_CONFIG.projectName}`;

  const ghLink = document.getElementById('btnGithubLink');
  if (APP_CONFIG.githubRepoUrl && /^https?:\/\//i.test(APP_CONFIG.githubRepoUrl)) {
    ghLink.href = APP_CONFIG.githubRepoUrl;
    ghLink.classList.remove('hidden');
  } else {
    ghLink.href = '#';
    ghLink.classList.add('hidden');
  }
}

function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function resetAllProgress() {
  state = createDefaultState();
  state.onboarded = true;
  saveState();
  applyTheme(state.theme);
  updateHeaderAndGlobalTexts();
  closeModal('modalReset');
  showView('home');
}

/* ------------------ OLAY BAĞLANTILARI ------------------ */
function bindEvents() {
  document.getElementById('btnBackHome').addEventListener('click', () => showView('home'));
  document.getElementById('brandHomeTrigger').addEventListener('click', () => showView('home'));

  document.getElementById('btnSoundToggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateHeaderAndGlobalTexts();
    if (currentView === 'settings') renderSettingsView();
    if (state.soundEnabled) speakTurkish('Ses açıldı!');
  });

  document.getElementById('btnOpenSettings').addEventListener('click', () => showView('settings'));

  document.getElementById('btnOpenAbout').addEventListener('click', () => {
    renderAboutModal();
    openModal('modalAbout');
  });
  document.getElementById('btnCloseAbout').addEventListener('click', () => closeModal('modalAbout'));
  document.getElementById('modalAbout').addEventListener('click', (e) => {
    if (e.target.id === 'modalAbout') closeModal('modalAbout');
  });

  // Ana Ekran Butonları
  document.getElementById('btnHeroStart').addEventListener('click', () => {
    startPracticeActivity('multiplication', 'all');
  });

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (target === 'practice') startPracticeActivity('multiplication', practiceCtx.mulMode);
      else showView(target);
    });
  });

  document.querySelectorAll('[data-activity]').forEach((btn) => {
    btn.addEventListener('click', () => startPracticeActivity(btn.dataset.activity));
  });

  // Tabloları Öğren -> Bu tabloyu alıştır
  document.getElementById('btnPracticeSelectedTable').addEventListener('click', () => {
    startPracticeActivity('multiplication', 'table', learnSelectedTable);
  });

  // Alıştırma Mod Seçimi
  document.querySelectorAll('#multiplicationControls .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      practiceCtx.mulMode = btn.dataset.pmode;
      updatePracticeControlsUI();
      loadNextPracticeQuestion();
    });
  });

  document.getElementById('practiceTableSelect').addEventListener('change', (e) => {
    practiceCtx.selectedTable = Number(e.target.value) || 1;
    loadNextPracticeQuestion();
  });

  document.getElementById('btnToggleInputMode').addEventListener('click', () => {
    state.inputMode = state.inputMode === 'mc' ? 'write' : 'mc';
    saveState();
    updatePracticeControlsUI();
    loadNextPracticeQuestion();
  });

  document.getElementById('btnNextQuestion').addEventListener('click', () => {
    loadNextPracticeQuestion();
  });

  // Yazarak Cevaplama Tuş Takımı
  document.getElementById('btnSubmitWrite').addEventListener('click', () => {
    const val = document.getElementById('writeAnswerInput').value.trim();
    if (val !== '') handlePracticeAnswer(Number(val));
  });

  document.querySelectorAll('.num-key').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (practiceCtx.answered) return;
      const inp = document.getElementById('writeAnswerInput');
      const action = btn.dataset.num;
      if (action === 'clear') inp.value = '';
      else if (action === 'back') inp.value = inp.value.slice(0, -1);
      else if (inp.value.length < 4) inp.value += action;
    });
  });

  // Süreli Yarış
  document.getElementById('btnStartRace').addEventListener('click', startRace);
  document.getElementById('btnRaceRetry').addEventListener('click', startRace);
  document.getElementById('btnRaceHome').addEventListener('click', () => showView('home'));

  // Eksiklerim
  document.getElementById('btnStartMistakesPractice').addEventListener('click', () => {
    startPracticeActivity('mistakes');
  });
  document.getElementById('btnMistakeGoPractice').addEventListener('click', () => {
    startPracticeActivity('multiplication', 'mixed');
  });

  // Ayarlar
  document.getElementById('btnSaveName').addEventListener('click', () => {
    updateChildName(document.getElementById('settingsNameInput').value);
  });
  document.querySelectorAll('[data-quickname]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateChildName(btn.dataset.quickname);
    });
  });

  document.getElementById('btnSettingsSoundToggle').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    updateHeaderAndGlobalTexts();
    renderSettingsView();
    if (state.soundEnabled) speakTurkish('Ses açıldı!');
  });

  document.getElementById('setModeMc').addEventListener('click', () => {
    state.inputMode = 'mc';
    saveState();
    renderSettingsView();
  });
  document.getElementById('setModeWrite').addEventListener('click', () => {
    state.inputMode = 'write';
    saveState();
    renderSettingsView();
  });

  document.getElementById('btnSettingsViewAchievements').addEventListener('click', () => showView('achievements'));
  document.getElementById('btnOpenResetModal').addEventListener('click', () => openModal('modalReset'));
  document.getElementById('btnCancelReset').addEventListener('click', () => closeModal('modalReset'));
  document.getElementById('btnConfirmReset').addEventListener('click', resetAllProgress);

  // İlk Kullanım Karşılama
  document.querySelectorAll('[data-welcomename]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('welcomeNameInput').value = btn.dataset.welcomename;
    });
  });
  document.getElementById('btnWelcomeFinish').addEventListener('click', () => {
    const chosen = document.getElementById('welcomeNameInput').value;
    state.onboarded = true;
    updateChildName(chosen);
    closeModal('modalWelcome');
  });

  // Bilgisayar Klavye Desteği
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('modalAbout');
      closeModal('modalReset');
      return;
    }

    if (!document.getElementById('modalWelcome').classList.contains('hidden')) {
      if (e.key === 'Enter') {
        document.getElementById('btnWelcomeFinish').click();
      }
      return;
    }

    if (currentView === 'practice') {
      if (practiceCtx.answered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          loadNextPracticeQuestion();
        }
        return;
      }

      const useWrite = state.inputMode === 'write' && practiceCtx.activity !== 'logic';
      if (useWrite) {
        const inp = document.getElementById('writeAnswerInput');
        if (e.key === 'Enter') {
          e.preventDefault();
          if (inp.value.trim() !== '') handlePracticeAnswer(Number(inp.value.trim()));
        } else if (document.activeElement !== inp) {
          if (/^[0-9]$/.test(e.key) && inp.value.length < 4) inp.value += e.key;
          else if (e.key === 'Backspace') inp.value = inp.value.slice(0, -1);
        }
      } else {
        const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined) {
          const btns = document.querySelectorAll('#mcOptionsGrid .option-btn');
          if (btns[idx]) btns[idx].click();
        }
      }
    } else if (currentView === 'race' && raceCtx.running) {
      const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      const idx = keyMap[e.key.toLowerCase()];
      if (idx !== undefined) {
        const btns = document.querySelectorAll('#raceOptionsGrid .option-btn');
        if (btns[idx]) btns[idx].click();
      }
    }
  });
}

/* ------------------ PWA SERVICE WORKER ------------------ */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Yerel dosya protokolünde (file://) kayıt başarısız olabilir; HTTP/HTTPS üzerinde çalışır
    });
  });
}

/* ------------------ BAŞLATMA ------------------ */
function initApp() {
  renderMascots();
  applyTheme(state.theme);
  updateHeaderAndGlobalTexts();
  renderHome();
  bindEvents();
  registerServiceWorker();

  if (!state.onboarded) {
    document.getElementById('welcomeNameInput').value = state.childName;
    openModal('modalWelcome');
  }
}

document.addEventListener('DOMContentLoaded', initApp);
