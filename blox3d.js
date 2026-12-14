/**
 * =====================================================================
 * BLOX3D MEGA OPEN WORLD ENGINE (blox3d.js v9.2 - iPhone Landscape Viewport & Camera Framing Fix)
 * True 3D WebGL Roblox-Style Open World built with Three.js
 * Drop-in module for English RPG Mastery - Family Edition (GitHub Pages)
 *
 * Features in v9.0:
 *   - Hybrid Fullscreen Mode (Desktop + Android + iPhone Safari 100vw x 100dvh)
 *   - 6 Seamless Open-World Zones + Driving + Pet Barn:
 *       1. Forest Camp (99 Nights in the Forest): Find English items & fuel campfire
 *       2. Egg Desert & Bridge (Steal An Egg): Speed-boost steal eggs & hatch at Plaza
 *       3. Boss Island (Blox Fruits 3D): Elemental fruit attacks + Voice Crit x2
 *       4. Burger & Ice Cream Cafe 3D (Restaurant Tycoon): Serve 3D food orders
 *       5. 3D Sky Obby Tower: 8-floor real 3D jumping tower with English pads & Treasure Chest
 *       6. Harbor Pier Fishing 3D: Cast line, catch 3D sea creatures & learn English names
 *   - Drivable 3D Blocky Supercar + A-Z Alphabet Road Coins + Jump Ramps + Horn
 *   - Pet Barn (4 3D Pets: Golden Dragon, Rainbow Cat, T-Rex Dino, Star Unicorn) + Pet Buddy Quests
 * =====================================================================
 */
(function () {
  'use strict';

  const _shuffle = (arr) => (typeof shuffle === 'function' ? shuffle(arr) : arr.slice().sort(() => Math.random() - 0.5));

  const THREE_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
  ];

  // ==================== CATALOGS & LEARNING DATA ====================
  const FOREST_ITEMS = [
    { id: 'firewood', word: 'firewood', th: 'ฟืนไม้', icon: '🪵', color: 0x92400e, shape: 'log' },
    { id: 'apple', word: 'apple', th: 'แอปเปิล', icon: '🍎', color: 0xef4444, shape: 'sphere' },
    { id: 'lantern', word: 'lantern', th: 'ตะเกียงไฟ', icon: '🏮', color: 0xfacc15, shape: 'box' },
    { id: 'water', word: 'water', th: 'น้ำดื่ม', icon: '💧', color: 0x38bdf8, shape: 'cyl' },
    { id: 'mushroom', word: 'mushroom', th: 'เห็ดป่า', icon: '🍄', color: 0xf43f5e, shape: 'sphere' },
    { id: 'bread', word: 'bread', th: 'ขนมปัง', icon: '🍞', color: 0xd97706, shape: 'box' },
    { id: 'berry', word: 'berry', th: 'ผลเบอร์รี', icon: '🫐', color: 0x6366f1, shape: 'sphere' },
    { id: 'gem', word: 'crystal', th: 'คริสตัล', icon: '💎', color: 0x22d3ee, shape: 'octa' }
  ];

  const EGG_TEMPLATES = [
    { colorName: 'RED', colorTh: 'สีแดง', hex: 0xef4444, word: 'DRAGON', wordTh: 'มังกร', icon: '🐉' },
    { colorName: 'BLUE', colorTh: 'สีฟ้า', hex: 0x3b82f6, word: 'ROCKET', wordTh: 'จรวด', icon: '🚀' },
    { colorName: 'GOLD', colorTh: 'สีทอง', hex: 0xfacc15, word: 'STAR', wordTh: 'ดวงดาว', icon: '⭐' },
    { colorName: 'GREEN', colorTh: 'สีเขียว', hex: 0x22c55e, word: 'DINO', wordTh: 'ไดโนเสาร์', icon: '🦖' },
    { colorName: 'PINK', colorTh: 'สีชมพู', hex: 0xec4899, word: 'CAT', wordTh: 'แมว', icon: '🐱' },
    { colorName: 'PURPLE', colorTh: 'สีม่วง', hex: 0xa855f7, word: 'ROBOT', wordTh: 'หุ่นยนต์', icon: '🤖' }
  ];

  const CAFE_FOODS_3D = [
    { id: 'burger', word: 'BURGER', th: 'เบอร์เกอร์', icon: '🍔', color: 0xd97706, x: -7.5, z: 40.5 },
    { id: 'pizza', word: 'PIZZA', th: 'พิซซ่า', icon: '🍕', color: 0xef4444, x: -2.5, z: 40.5 },
    { id: 'icecream', word: 'ICE CREAM', th: 'ไอศกรีม', icon: '🍦', color: 0xf472b6, x: 2.5, z: 40.5 },
    { id: 'juice', word: 'ORANGE JUICE', th: 'น้ำส้ม', icon: '🍊', color: 0xf97316, x: 7.5, z: 40.5 }
  ];

  const OBBY_QUESTIONS_3D = [
    { prompt: 'JUMP ON: BLUE', speak: 'Jump on the BLUE block!', th: 'กระโดดลงแท่นสีฟ้า', right: 'BLUE', wrong: 'RED', rCol: 0x3b82f6, wCol: 0xef4444 },
    { prompt: 'DOG = ?', speak: 'Dog!', th: 'คำว่า DOG แปลว่าอะไร?', right: 'สุนัข', wrong: 'แมว', rCol: 0x22c55e, wCol: 0xf59e0b },
    { prompt: 'JUMP ON: YELLOW', speak: 'Jump on the YELLOW block!', th: 'กระโดดลงแท่นสีเหลือง', right: 'YELLOW', wrong: 'PURPLE', rCol: 0xeab308, wCol: 0xa855f7 },
    { prompt: 'APPLE = ?', speak: 'Apple!', th: 'คำว่า APPLE แปลว่าอะไร?', right: 'แอปเปิล', wrong: 'กล้วย', rCol: 0xec4899, wCol: 0x06b6d4 },
    { prompt: 'SUN = ?', speak: 'Sun!', th: 'คำว่า SUN แปลว่าอะไร?', right: 'ดวงอาทิตย์', wrong: 'ดวงจันทร์', rCol: 0xf97316, wCol: 0x6366f1 },
    { prompt: 'BIG ↔ Opposite?', speak: 'What is the opposite of BIG?', th: 'ตรงข้ามกับ BIG คือ?', right: 'SMALL', wrong: 'TALL', rCol: 0x14b8a6, wCol: 0xf43f5e },
    { prompt: 'ROCKET = ?', speak: 'Rocket!', th: 'คำว่า ROCKET แปลว่าอะไร?', right: 'จรวด', wrong: 'เรือ', rCol: 0x0ea5e9, wCol: 0x84cc16 },
    { prompt: 'VICTORY = ?', speak: 'Victory!', th: 'คำว่า VICTORY แปลว่าอะไร?', right: 'ชัยชนะ', wrong: 'ความหิว', rCol: 0xfacc15, wCol: 0x8b5cf6 }
  ];

  const FISH_CATALOG_3D = [
    { id: 'shark', word: 'SHARK', th: 'ปลาฉลาม', icon: '🦈', color: 0x64748b, rare: 'EPIC', gold: 40, d: ['เต่าทะเล', 'ปูทะเล'] },
    { id: 'octopus', word: 'OCTOPUS', th: 'ปลาหมึกยักษ์', icon: '🐙', color: 0xec4899, rare: 'RARE', gold: 30, d: ['ปลาฉลาม', 'วาฬ'] },
    { id: 'turtle', word: 'TURTLE', th: 'เต่าทะเล', icon: '🐢', color: 0x22c55e, rare: 'RARE', gold: 28, d: ['ปลาหมึก', 'รองเท้าบูท'] },
    { id: 'whale', word: 'WHALE', th: 'ปลาวาฬ', icon: '🐳', color: 0x3b82f6, rare: 'MYTHIC', gold: 55, d: ['ปูทะเล', 'ปลาการ์ตูน'] },
    { id: 'crab', word: 'CRAB', th: 'ปูทะเล', icon: '🦀', color: 0xef4444, rare: 'COMMON', gold: 20, d: ['ปลาวาฬ', 'หีบสมบัติ'] },
    { id: 'fish', word: 'CLOWNFISH', th: 'ปลาการ์ตูน', icon: '🐠', color: 0xf97316, rare: 'COMMON', gold: 22, d: ['ปลาฉลาม', 'เต่าทะเล'] },
    { id: 'boot', word: 'BOOT', th: 'รองเท้าบูท', icon: '👢', color: 0x78350f, rare: 'FUNNY', gold: 15, d: ['ปลาวาฬ', 'ปลาหมึก'] },
    { id: 'chest', word: 'TREASURE', th: 'หีบสมบัติ', icon: '💰', color: 0xfacc15, rare: 'MYTHIC', gold: 65, d: ['รองเท้าบูท', 'ปูทะเล'] }
  ];

  const PET_TYPES_3D = [
    { id: 'dragon', name: 'Golden Dragon', th: 'มังกรทอง', icon: '🐉', defaultHex: 0xfacc15 },
    { id: 'cat', name: 'Rainbow Cat', th: 'แมวสายรุ้ง', icon: '🐱', defaultHex: 0xf472b6 },
    { id: 'dino', name: 'T-Rex Dino', th: 'ไดโนเสาร์ทีเร็กซ์', icon: '🦖', defaultHex: 0x22c55e },
    { id: 'unicorn', name: 'Star Unicorn', th: 'ยูนิคอร์นดวงดาว', icon: '🦄', defaultHex: 0xf8fafc }
  ];

  const ROAD_ABC_COINS = [
    { l: 'A', w: 'Apple', x: 14, z: 14 }, { l: 'B', w: 'Ball', x: 14, z: 2 },
    { l: 'C', w: 'Cat', x: 14, z: -12 }, { l: 'D', w: 'Dog', x: 14, z: -24 },
    { l: 'E', w: 'Egg', x: 0, z: -26 }, { l: 'F', w: 'Fish', x: -14, z: -24 },
    { l: 'G', w: 'Green', x: -16, z: -10 }, { l: 'H', w: 'Happy', x: -16, z: 4 },
    { l: 'I', w: 'Ice Cream', x: -16, z: 16 }, { l: 'J', w: 'Jump', x: -4, z: 18 },
    { l: 'R', w: 'Rocket', x: 30, z: -8 }, { l: 'S', w: 'Star', x: 30, z: 14 }
  ];

  const BOSS_FALLBACK_Q = {
    kids: [
      { id: 'B3D_1', word: 'dragon', meaning: 'มังกร', d: ['กระต่าย', 'เก้าอี้'] },
      { id: 'B3D_2', word: 'rocket', meaning: 'จรวด', d: ['รองเท้า', 'แม่น้ำ'] },
      { id: 'B3D_3', word: 'forest', meaning: 'ป่าไม้', d: ['ทะเลทราย', 'ขนมเค้ก'] },
      { id: 'B3D_4', word: 'campfire', meaning: 'กองไฟ', d: ['ก้อนเมฆ', 'สะพาน'] },
      { id: 'B3D_5', word: 'bridge', meaning: 'สะพาน', d: ['หน้าต่าง', 'ดินสอ'] },
      { id: 'B3D_6', word: 'treasure', meaning: 'สมบัติ', d: ['หมวก', 'ฝนตก'] },
      { id: 'B3D_7', word: 'shield', meaning: 'โล่ป้องกัน', d: ['ไอศกรีม', 'ลูกบอล'] },
      { id: 'B3D_8', word: 'island', meaning: 'เกาะ', d: ['ภูเขาไฟ', 'ดวงจันทร์'] }
    ],
    pro: [
      { id: 'B3P_1', word: 'adventure', meaning: 'การผจญภัย', d: ['ความเงียบ', 'ความเหนื่อย'] },
      { id: 'B3P_2', word: 'courage', meaning: 'ความกล้าหาญ', d: ['ความสงสัย', 'ความหิว'] },
      { id: 'B3P_3', word: 'survive', meaning: 'เอาชีวิตรอด', d: ['ยอมแพ้', 'พักผ่อน'] },
      { id: 'B3P_4', word: 'explore', meaning: 'สำรวจ', d: ['ซ่อนตัว', 'ลืมเลือน'] },
      { id: 'B3P_5', word: 'guardian', meaning: 'ผู้พิทักษ์', d: ['ผู้โดยสาร', 'นักดนตรี'] },
      { id: 'B3P_6', word: 'victory', meaning: 'ชัยชนะ', d: ['อุปสรรค', 'คำถาม'] }
    ]
  };

  const FRUITS_3D = [
    { id: 'flame', name: 'Flame', icon: '🔥', color: 0xf97316, dmg: 28 },
    { id: 'ice', name: 'Ice', icon: '❄️', color: 0x38bdf8, dmg: 28 },
    { id: 'rumble', name: 'Lightning', icon: '⚡', color: 0xfacc15, dmg: 34 },
    { id: 'dragon', name: 'Dragon', icon: '🐉', color: 0xec4899, dmg: 40 }
  ];

  // ==================== STATE & SAVE ====================
  let threePromise = null;
  let w3d = null;
  let save3d = null;
  let activeMic3d = null;
  let isFullscreen3d = false;

  function getSaveKey3d() {
    const uid = (typeof activeUserId !== 'undefined' && activeUserId) ? activeUserId : 'guest';
    return 'blox3d_save_v9_' + uid;
  }

  function loadSave3d() {
    const def = {
      ageMode: (typeof isKidMode !== 'undefined' && isKidMode) ? 'kids' : 'pro',
      nightNum: 1,
      campLevel: 1,
      eggsHatched: 0,
      bossesDefeated: 0,
      cafeServed: 0,
      obbyWins: 0,
      fishCaught: 0,
      fruitIdx: 0,
      petType: 'dragon',
      petColor: 0xfacc15
    };
    try {
      const raw = localStorage.getItem(getSaveKey3d());
      if (raw) {
        save3d = Object.assign(def, JSON.parse(raw));
        return save3d;
      }
    } catch (e) {}
    save3d = def;
    return save3d;
  }

  function persistSave3d() {
    if (!save3d) return;
    try { localStorage.setItem(getSaveKey3d(), JSON.stringify(save3d)); } catch (e) {}
  }

  // ==================== THREE.JS LOADER ====================
  function ensureThreeLoaded() {
    if (window.THREE && window.THREE.WebGLRenderer) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      let idx = 0;
      function tryLoad() {
        if (idx >= THREE_CDNS.length) {
          threePromise = null;
          reject(new Error('โหลด Three.js ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต'));
          return;
        }
        const sc = document.createElement('script');
        sc.src = THREE_CDNS[idx++];
        sc.async = true;
        sc.onload = () => (window.THREE ? resolve(window.THREE) : tryLoad());
        sc.onerror = tryLoad;
        document.head.appendChild(sc);
      }
      tryLoad();
    });
    return threePromise;
  }

  // ==================== AUDIO, VOICE & REWARDS ====================
  function speak3d(text, slow) {
    try {
      stopMic3d();
      if (typeof speakText === 'function') {
        speakText(text, slow ? 0.72 : (save3d && save3d.ageMode !== 'pro' ? 0.88 : 0.96));
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = slow ? 0.72 : 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function stopMic3d() {
    if (activeMic3d) {
      try { activeMic3d.abort(); } catch (e) {}
      activeMic3d = null;
    }
  }

  function listenVoice3d(targetWord, onDone, onStatus) {
    stopMic3d();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onStatus) onStatus('⚠️ อุปกรณ์นี้ไม่รองรับไมค์');
      return;
    }
    const rec = new SR();
    activeMic3d = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    if (onStatus) onStatus('🎙️ กำลังฟัง... พูด "' + targetWord + '" เลย!');
    rec.onresult = (ev) => {
      const alts = [];
      for (let i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript);
      const t = String(targetWord || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
      const matched = alts.some(a => {
        const h = String(a || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
        return h && (h.indexOf(t) !== -1 || t.indexOf(h) !== -1);
      });
      activeMic3d = null;
      if (onDone) onDone(matched, alts[0] || '');
    };
    rec.onerror = (ev) => {
      activeMic3d = null;
      if (onStatus) onStatus('🎙️ ลองกดพูดอีกครั้ง (' + ev.error + ')');
    };
    rec.onend = () => { activeMic3d = null; };
    try { rec.start(); } catch (e) { activeMic3d = null; }
  }

  function playSfx3d(kind) {
    if (typeof sfxEnabled !== 'undefined' && !sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__b3dAudio) window.__b3dAudio = new AC();
      const ctx = window.__b3dAudio;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const tone = (f1, f2, dur, wave, vol, delay) => {
        const t = now + (delay || 0);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = wave || 'triangle';
        o.frequency.setValueAtTime(f1, t);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(vol || 0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + dur);
      };
      if (kind === 'jump') tone(260, 580, 0.14, 'sine', 0.12);
      else if (kind === 'pickup') { tone(520, 780, 0.09, 'triangle', 0.12, 0); tone(780, 1046, 0.13, 'triangle', 0.12, 0.07); }
      else if (kind === 'fire') { tone(180, 420, 0.22, 'sawtooth', 0.11, 0); tone(520, 880, 0.24, 'triangle', 0.13, 0.1); }
      else if (kind === 'hatch') { tone(523, 523, 0.1, 'triangle', 0.14, 0); tone(659, 659, 0.1, 'triangle', 0.14, 0.1); tone(784, 1046, 0.3, 'triangle', 0.16, 0.2); }
      else if (kind === 'blast') { tone(620, 130, 0.28, 'sawtooth', 0.14, 0); tone(920, 320, 0.2, 'triangle', 0.11, 0.05); }
      else if (kind === 'oof') { tone(230, 110, 0.18, 'sawtooth', 0.12, 0); tone(150, 75, 0.16, 'square', 0.09, 0.09); }
      else if (kind === 'boost') tone(320, 920, 0.22, 'sawtooth', 0.10);
      else if (kind === 'horn') { tone(440, 440, 0.12, 'sawtooth', 0.10, 0); tone(554, 554, 0.16, 'sawtooth', 0.10, 0.14); }
      else if (kind === 'splash') { tone(360, 140, 0.2, 'sine', 0.12, 0); tone(680, 320, 0.15, 'triangle', 0.09, 0.08); }
      else if (kind === 'pop') tone(560, 820, 0.09, 'sine', 0.11);
    } catch (e) {}
  }

  async function syncRewards3d(xp, gold, srs, msg) {
    try {
      const res = await apiCall('save_session_results', {
        results: srs || [],
        xpGained: Math.round(xp || 0),
        goldGained: Math.round(gold || 0)
      });
      if (res && res.data && res.data.profile && typeof renderProfile === 'function') {
        renderProfile(res.data.profile);
      }
      if (msg && typeof showToast === 'function') showToast(msg, 'success');
    } catch (e) {
      if (typeof playerProfile !== 'undefined' && playerProfile) {
        playerProfile.gold = Math.max(0, (Number(playerProfile.gold) || 0) + Math.round(gold || 0));
        const gv = document.getElementById('goldVal');
        if (gv) gv.textContent = playerProfile.gold;
      }
    }
    updateHudStats3d();
  }

  async function fetchBossWords3d() {
    const mode = save3d ? save3d.ageMode : 'kids';
    const cefr = mode === 'pro' ? 'ALL' : 'KIDS';
    try {
      const res = await apiCall('get_session_pack', { mode: 'vocab', limit: 10, cefrFilter: cefr });
      const items = (res && res.data && res.data.items) || [];
      if (items.length >= 4) {
        return items.map(it => {
          const wrongs = _shuffle((it.distractors || []).filter(d => d && d !== it.meaning)).slice(0, 2);
          while (wrongs.length < 2) wrongs.push('ไม่ใช่คำนี้');
          return { id: it.id, word: String(it.word || '').trim(), meaning: String(it.meaning || '').trim(), d: wrongs, fromSheet: true };
        });
      }
    } catch (e) {}
    const fb = mode === 'pro' ? BOSS_FALLBACK_Q.pro : BOSS_FALLBACK_Q.kids;
    return _shuffle(fb).map(x => Object.assign({}, x, { fromSheet: false }));
  }

  // ==================== PROCEDURAL ROBLOX TEXTURES ====================
  function createStudTexture(hexColor, repeatX, repeatY) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const col = new T.Color(hexColor);
    const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.arc(34, 35, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.arc(31, 31, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgb(' + Math.min(255, r + 14) + ',' + Math.min(255, g + 14) + ',' + Math.min(255, b + 14) + ')';
    ctx.beginPath(); ctx.arc(32, 32, 11, 0, Math.PI * 2); ctx.fill();
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    return tex;
  }

  function createCheckerTexture(hexA, hexB, repX, repY) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hexA; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = hexB; ctx.fillRect(0, 0, 32, 32); ctx.fillRect(32, 32, 32, 32);
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repX || 6, repY || 6);
    return tex;
  }

  function createFaceTexture(bgHex) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex || '#facc15';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(44, 52, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(84, 52, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(46, 48, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, 48, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(64, 68, 22, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    return new T.CanvasTexture(c);
  }

  function createBossFaceTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(42, 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.arc(42, 50, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, 50, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(34, 78, 60, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(40, 78, 10, 9); ctx.fillRect(58, 78, 12, 9); ctx.fillRect(78, 78, 10, 9);
    return new T.CanvasTexture(c);
  }

  // ==================== 3D MODELS (AVATAR, 4 PETS, CAR, BOSS, NPC, FOOD, FISH) ====================
  function buildBlockyAvatar3D(shirtHex, capHex) {
    const T = window.THREE;
    const g = new T.Group();
    const matSkin = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const matFace = new T.MeshStandardMaterial({ map: createFaceTexture('#facc15'), roughness: 0.35 });
    const matShirt = new T.MeshStandardMaterial({ color: shirtHex || 0x2563eb, roughness: 0.4 });
    const matJeans = new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5 });
    const matShoe = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    const matCap = new T.MeshStandardMaterial({ color: capHex || 0xdc2626, roughness: 0.35 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.5, roughness: 0.2 });

    const torso = new T.Mesh(new T.BoxGeometry(1.15, 1.25, 0.65), matShirt);
    torso.position.y = 1.65; torso.castShadow = true; g.add(torso);
    const star = new T.Mesh(new T.OctahedronGeometry(0.2, 0), matGold);
    star.position.set(0, 1.72, 0.36); star.scale.set(1, 1, 0.4); g.add(star);

    const head = new T.Mesh(new T.BoxGeometry(0.86, 0.86, 0.86), [matSkin, matSkin, matSkin, matSkin, matFace, matSkin]);
    head.position.y = 2.76; head.castShadow = true; g.add(head);

    const capTop = new T.Mesh(new T.BoxGeometry(0.92, 0.28, 0.92), matCap);
    capTop.position.set(0, 3.24, 0); g.add(capTop);
    const capBrim = new T.Mesh(new T.BoxGeometry(0.9, 0.1, 0.45), matCap);
    capBrim.position.set(0, 3.12, 0.52); g.add(capBrim);

    const makeLimb = (w, h, d, mat, px, py) => {
      const piv = new T.Group(); piv.position.set(px, py, 0);
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      mesh.position.y = -h / 2; mesh.castShadow = true; piv.add(mesh);
      g.add(piv);
      return piv;
    };

    const armL = makeLimb(0.42, 1.15, 0.45, matShirt, -0.82, 2.22);
    const armR = makeLimb(0.42, 1.15, 0.45, matShirt, 0.82, 2.22);
    const handL = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin); handL.position.y = -1.16; armL.add(handL);
    const handR = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin); handR.position.y = -1.16; armR.add(handR);

    const legL = makeLimb(0.48, 1.0, 0.5, matJeans, -0.3, 1.02);
    const legR = makeLimb(0.48, 1.0, 0.5, matJeans, 0.3, 1.02);
    const shoeL = new T.Mesh(new T.BoxGeometry(0.5, 0.24, 0.65), matShoe); shoeL.position.set(0, -0.95, 0.08); legL.add(shoeL);
    const shoeR = new T.Mesh(new T.BoxGeometry(0.5, 0.24, 0.65), matShoe); shoeR.position.set(0, -0.95, 0.08); legR.add(shoeR);

    const carrySlot = new T.Group();
    carrySlot.position.set(0, 4.1, 0);
    g.add(carrySlot);

    g.userData = { armL, armR, legL, legR, carrySlot };
    return g;
  }

  function buildPetModel3D(petType, colorHex) {
    const T = window.THREE;
    const g = new T.Group();
    const spec = PET_TYPES_3D.find(p => p.id === petType) || PET_TYPES_3D[0];
    const mainCol = colorHex || spec.defaultHex;
    const matBody = new T.MeshStandardMaterial({ color: mainCol, metalness: petType === 'dragon' ? 0.35 : 0.1, roughness: 0.28 });
    const matEye = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });

    const body = new T.Mesh(new T.BoxGeometry(1.15, 1.02, 1.15), matBody);
    body.castShadow = true; g.add(body);

    const eyeL = new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.08), matEye); eyeL.position.set(-0.27, 0.08, 0.58); g.add(eyeL);
    const eyeR = new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.08), matEye); eyeR.position.set(0.27, 0.08, 0.58); g.add(eyeR);

    let wingL = null, wingR = null;
    if (petType === 'dragon') {
      const matAcc = new T.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
      const hL = new T.Mesh(new T.BoxGeometry(0.2, 0.36, 0.2), matAcc); hL.position.set(-0.3, 0.66, 0.15); g.add(hL);
      const hR = new T.Mesh(new T.BoxGeometry(0.2, 0.36, 0.2), matAcc); hR.position.set(0.3, 0.66, 0.15); g.add(hR);
      wingL = new T.Mesh(new T.BoxGeometry(0.7, 0.12, 0.45), matAcc); wingL.position.set(-0.85, 0.12, -0.05); g.add(wingL);
      wingR = new T.Mesh(new T.BoxGeometry(0.7, 0.12, 0.45), matAcc); wingR.position.set(0.85, 0.12, -0.05); g.add(wingR);
    } else if (petType === 'cat') {
      const matEar = new T.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3 });
      const eL = new T.Mesh(new T.ConeGeometry(0.24, 0.42, 4), matEar); eL.position.set(-0.34, 0.68, 0.2); g.add(eL);
      const eR = new T.Mesh(new T.ConeGeometry(0.24, 0.42, 4), matEar); eR.position.set(0.34, 0.68, 0.2); g.add(eR);
      const tail = new T.Mesh(new T.BoxGeometry(0.22, 0.6, 0.22), new T.MeshStandardMaterial({ color: 0x38bdf8 }));
      tail.position.set(0, 0.3, -0.72); tail.rotation.x = -0.4; g.add(tail);
    } else if (petType === 'dino') {
      const matSpike = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
      const snout = new T.Mesh(new T.BoxGeometry(0.75, 0.48, 0.48), matBody); snout.position.set(0, -0.1, 0.72); g.add(snout);
      for (let i = 0; i < 3; i++) {
        const sp = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 0.22), matSpike);
        sp.position.set(0, 0.62, 0.25 - i * 0.35); g.add(sp);
      }
      const tail = new T.Mesh(new T.BoxGeometry(0.45, 0.38, 0.7), matBody); tail.position.set(0, -0.1, -0.82); g.add(tail);
    } else {
      // Star Unicorn
      const matHorn = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.35, metalness: 0.5 });
      const horn = new T.Mesh(new T.ConeGeometry(0.16, 0.65, 6), matHorn);
      horn.position.set(0, 0.78, 0.35); horn.rotation.x = 0.3; g.add(horn);
      const matWing = new T.MeshStandardMaterial({ color: 0xec4899, roughness: 0.25 });
      wingL = new T.Mesh(new T.BoxGeometry(0.68, 0.12, 0.48), matWing); wingL.position.set(-0.84, 0.14, -0.05); g.add(wingL);
      wingR = new T.Mesh(new T.BoxGeometry(0.68, 0.12, 0.48), matWing); wingR.position.set(0.84, 0.14, -0.05); g.add(wingR);
    }

    g.userData = { petType, bodyMat: matBody, wingL, wingR };
    return g;
  }

  function buildBlockyCar3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matBody = new T.MeshStandardMaterial({ color: 0xef4444, metalness: 0.35, roughness: 0.22 });
    const matDark = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const matGlass = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, roughness: 0.1 });
    const matLight = new T.MeshBasicMaterial({ color: 0xfef08a });
    const matTail = new T.MeshBasicMaterial({ color: 0xff1e42 });

    // Lower chassis
    const chas = new T.Mesh(new T.BoxGeometry(2.8, 0.95, 5.2), matBody);
    chas.position.y = 0.95; chas.castShadow = true; g.add(chas);
    // Open-top cabin windshield + rear spoiler
    const wind = new T.Mesh(new T.BoxGeometry(2.3, 0.85, 0.22), matGlass);
    wind.position.set(0, 1.75, 0.95); wind.rotation.x = -0.35; g.add(wind);
    const wing = new T.Mesh(new T.BoxGeometry(2.8, 0.18, 0.65), matDark);
    wing.position.set(0, 1.95, -2.25); g.add(wing);
    [-1.1, 1.1].forEach(sx => {
      const st = new T.Mesh(new T.BoxGeometry(0.2, 0.6, 0.25), matDark);
      st.position.set(sx, 1.65, -2.25); g.add(st);
    });
    // Headlights & Taillights
    [-0.95, 0.95].forEach(lx => {
      const hl = new T.Mesh(new T.BoxGeometry(0.55, 0.28, 0.12), matLight);
      hl.position.set(lx, 1.0, 2.62); g.add(hl);
      const tl = new T.Mesh(new T.BoxGeometry(0.65, 0.25, 0.12), matTail);
      tl.position.set(lx, 1.05, -2.62); g.add(tl);
    });
    // 4 Blocky Wheels
    const wheels = [];
    [[-1.48, 1.55], [1.48, 1.55], [-1.48, -1.55], [1.48, -1.55]].forEach(([wx, wz]) => {
      const wh = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 0.42, 12), matDark);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.58, wz);
      wh.castShadow = true;
      g.add(wh);
      wheels.push(wh);
    });
    g.userData = { wheels };
    return g;
  }

  function buildBossMonster3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matPurple = new T.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.35 });
    const matCyan = new T.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.6, roughness: 0.2 });
    const matFace = new T.MeshStandardMaterial({ map: createBossFaceTexture(), roughness: 0.35 });

    const torso = new T.Mesh(new T.BoxGeometry(3.2, 3.2, 2.0), matPurple);
    torso.position.y = 3.6; torso.castShadow = true; g.add(torso);
    const core = new T.Mesh(new T.OctahedronGeometry(0.75, 0), matCyan);
    core.position.set(0, 3.6, 1.15); g.add(core);
    const head = new T.Mesh(new T.BoxGeometry(2.3, 2.1, 2.1), [matPurple, matPurple, matPurple, matPurple, matFace, matPurple]);
    head.position.y = 6.35; head.castShadow = true; g.add(head);
    const crown = new T.Mesh(new T.ConeGeometry(0.6, 1.4, 4), matCyan);
    crown.position.set(0, 7.9, 0); g.add(crown);
    const armL = new T.Mesh(new T.BoxGeometry(1.1, 2.8, 1.1), matPurple);
    armL.position.set(-2.3, 3.8, 0.4); armL.rotation.x = -0.35; g.add(armL);
    const armR = new T.Mesh(new T.BoxGeometry(1.1, 2.8, 1.1), matPurple);
    armR.position.set(2.3, 3.8, 0.4); armR.rotation.x = -0.35; g.add(armR);
    const legL = new T.Mesh(new T.BoxGeometry(1.1, 2.0, 1.2), matPurple); legL.position.set(-0.85, 1.0, 0); g.add(legL);
    const legR = new T.Mesh(new T.BoxGeometry(1.1, 2.0, 1.2), matPurple); legR.position.set(0.85, 1.0, 0); g.add(legR);

    g.userData = { core, armL, armR };
    return g;
  }

  function buildGuardMonster3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matRed = new T.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
    const matEye = new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.7 });
    const body = new T.Mesh(new T.BoxGeometry(1.8, 2.2, 1.4), matRed);
    body.position.y = 1.6; body.castShadow = true; g.add(body);
    const eL = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.2), matEye); eL.position.set(-0.4, 2.0, 0.72); g.add(eL);
    const eR = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.2), matEye); eR.position.set(0.4, 2.0, 0.72); g.add(eR);
    return g;
  }

  function buildFood3DMesh(foodSpec) {
    const T = window.THREE;
    const g = new T.Group();
    if (foodSpec.id === 'burger') {
      const bunM = new T.MeshStandardMaterial({ color: 0xd97706 });
      const meatM = new T.MeshStandardMaterial({ color: 0x713f12 });
      const letM = new T.MeshStandardMaterial({ color: 0x22c55e });
      const b1 = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.32, 10), bunM); b1.position.y = 0.2; g.add(b1);
      const mt = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.26, 10), meatM); mt.position.y = 0.5; g.add(mt);
      const lt = new T.Mesh(new T.CylinderGeometry(0.82, 0.82, 0.14, 10), letM); lt.position.y = 0.7; g.add(lt);
      const b2 = new T.Mesh(new T.SphereGeometry(0.75, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), bunM); b2.position.y = 0.76; g.add(b2);
    } else if (foodSpec.id === 'icecream') {
      const cone = new T.Mesh(new T.ConeGeometry(0.42, 1.0, 8), new T.MeshStandardMaterial({ color: 0xf59e0b }));
      cone.rotation.x = Math.PI; cone.position.y = 0.55; g.add(cone);
      const sc1 = new T.Mesh(new T.SphereGeometry(0.48, 10, 10), new T.MeshStandardMaterial({ color: 0xf472b6 })); sc1.position.y = 1.15; g.add(sc1);
      const sc2 = new T.Mesh(new T.SphereGeometry(0.36, 10, 10), new T.MeshStandardMaterial({ color: 0x38bdf8 })); sc2.position.y = 1.6; g.add(sc2);
    } else if (foodSpec.id === 'pizza') {
      const crust = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.2, 8), new T.MeshStandardMaterial({ color: 0xfbbf24 }));
      crust.position.y = 0.35; g.add(crust);
      const sauce = new T.Mesh(new T.CylinderGeometry(0.72, 0.72, 0.22, 8), new T.MeshStandardMaterial({ color: 0xef4444 }));
      sauce.position.y = 0.36; g.add(sauce);
    } else {
      const cup = new T.Mesh(new T.CylinderGeometry(0.46, 0.36, 1.1, 8), new T.MeshStandardMaterial({ color: 0xf97316 }));
      cup.position.y = 0.6; g.add(cup);
      const straw = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.7, 6), new T.MeshStandardMaterial({ color: 0xffffff }));
      straw.position.set(0.12, 1.3, 0); straw.rotation.z = -0.2; g.add(straw);
    }
    return g;
  }

  function createForestPickupMesh(THREE, itemSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: itemSpec.color, emissive: itemSpec.color, emissiveIntensity: 0.22, roughness: 0.3 });
    let mesh;
    if (itemSpec.shape === 'log') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.8, 7), mat); mesh.rotation.z = Math.PI / 2;
    } else if (itemSpec.shape === 'sphere') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), mat);
    } else if (itemSpec.shape === 'cyl') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.35, 8), mat);
    } else if (itemSpec.shape === 'octa') {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), mat);
    }
    mesh.position.y = 0.9; mesh.castShadow = true; g.add(mesh);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.25; g.add(ring);
    return g;
  }

  function createEgg3DMesh(THREE, eggSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: eggSpec.hex, emissive: eggSpec.hex, emissiveIntensity: 0.28, metalness: 0.25, roughness: 0.2 });
    const egg = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), mat);
    egg.scale.set(0.95, 1.32, 0.95); egg.position.y = 1.4; egg.castShadow = true; g.add(egg);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.5, roughness: 0.2 }));
    belt.position.y = 1.35; g.add(belt);
    return g;
  }

  function buildSeaCreature3D(fishSpec) {
    const T = window.THREE;
    const g = new T.Group();
    const mat = new T.MeshStandardMaterial({ color: fishSpec.color, roughness: 0.3 });
    const body = new T.Mesh(new T.BoxGeometry(2.0, 1.2, 1.2), mat);
    body.castShadow = true; g.add(body);
    const tail = new T.Mesh(new T.BoxGeometry(0.8, 0.9, 0.3), mat);
    tail.position.set(-1.35, 0, 0); g.add(tail);
    const eye = new T.Mesh(new T.BoxGeometry(0.25, 0.25, 1.28), new T.MeshBasicMaterial({ color: 0xfef08a }));
    eye.position.set(0.6, 0.22, 0); g.add(eye);
    return g;
  }

  // ==================== BUILD MEGA 6-ZONE 3D OPEN WORLD ====================
  function buildMegaWorldScene(THREE) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x60a5fa);
    scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0052);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a2f, 0.96);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
    sun.position.set(42, 68, 34);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 190;
    const d = 76;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // MAIN ISLAND BASEPLATE (132 x 132 -> -66 to +66)
    const grassMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0x22c55e, 38, 38), roughness: 0.65 });
    const baseplate = new THREE.Mesh(new THREE.BoxGeometry(132, 2, 132), grassMat);
    baseplate.position.set(0, -1, 0);
    baseplate.receiveShadow = true;
    scene.add(baseplate);

    // SPARKLING OCEAN SURROUNDING ISLAND
    const oceanMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.16 });
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.82;
    scene.add(ocean);

    // CENTRAL PLAZA + ROAD LOOP + JUMP RAMPS
    const plazaMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0xe2e8f0, 8, 8), roughness: 0.5 });
    const plazaTile = new THREE.Mesh(new THREE.BoxGeometry(22, 0.24, 22), plazaMat);
    plazaTile.position.set(0, 0.12, 0);
    plazaTile.receiveShadow = true;
    scene.add(plazaTile);

    // Asphalt Road Loop around Plaza (for 3D Supercar driving!)
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
    const roadStripE = new THREE.Mesh(new THREE.BoxGeometry(6, 0.18, 48), roadMat); roadStripE.position.set(14, 0.09, -4); scene.add(roadStripE);
    const roadStripW = new THREE.Mesh(new THREE.BoxGeometry(6, 0.18, 48), roadMat); roadStripW.position.set(-16, 0.09, -4); scene.add(roadStripW);
    const roadStripN = new THREE.Mesh(new THREE.BoxGeometry(36, 0.18, 6), roadMat); roadStripN.position.set(-1, 0.09, -26); scene.add(roadStripN);
    const roadStripS = new THREE.Mesh(new THREE.BoxGeometry(36, 0.18, 6), roadMat); roadStripS.position.set(-1, 0.09, 18); scene.add(roadStripS);

    // 2 Fun Neon Jump Ramps on the Road!
    const rampMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const ramp1 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.6, 5.5), rampMat);
    ramp1.position.set(14, 0.35, 8); ramp1.rotation.x = -0.22; scene.add(ramp1);
    const ramp2 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.6, 5.5), rampMat);
    ramp2.position.set(-16, 0.35, -2); ramp2.rotation.x = 0.22; scene.add(ramp2);

    // Home Egg Hatch Pad at (0, 0, -5)
    const homePad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 0.45, 8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
    );
    homePad.position.set(0, 0.3, -5);
    scene.add(homePad);

    // Brookhaven Pastel House at (2, 0, -17)
    const house = new THREE.Group();
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.2, 6.5), new THREE.MeshStandardMaterial({ map: createStudTexture(0xf472b6, 3, 2) }));
    hBody.position.y = 2.6; hBody.castShadow = true; house.add(hBody);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.0, 4), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    hRoof.position.y = 6.6; hRoof.rotation.y = Math.PI / 4; house.add(hRoof);
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.8, 0.3), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    hDoor.position.set(0, 1.4, 3.3); house.add(hDoor);
    house.position.set(2, 0, -17);
    scene.add(house);

    // PET BARN at (-10, 0, -14)
    const barn = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.4, 5.5), new THREE.MeshStandardMaterial({ map: createStudTexture(0xef4444, 2, 2) }));
    bBody.position.y = 2.2; bBody.castShadow = true; barn.add(bBody);
    const bRoof = new THREE.Mesh(new THREE.ConeGeometry(5.3, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    bRoof.position.y = 5.6; bRoof.rotation.y = Math.PI / 4; barn.add(bRoof);
    const bGate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.5, 0.3), new THREE.MeshStandardMaterial({ color: 0xfde047 }));
    bGate.position.set(0, 1.25, 2.8); barn.add(bGate);
    barn.position.set(-10, 0, -14);
    scene.add(barn);

    // 3D DRIVABLE SUPERCAR parked at (7.5, 0.25, 4)
    const car3d = buildBlockyCar3D();
    car3d.position.set(7.5, 0.25, 4);
    scene.add(car3d);

    // ROAD A-Z ALPHABET COINS
    const abcCoins = [];
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2 });
    ROAD_ABC_COINS.forEach(c => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.25, 12), coinMat);
      m.rotation.z = Math.PI / 2;
      m.position.set(c.x, 1.35, c.z);
      scene.add(m);
      abcCoins.push({ spec: c, mesh: m, cooldown: 0 });
    });

    // ADOPT ME RIVER (x = +23) + 2 GOLDEN BRIDGES (North to Desert, South to Obby)
    const river = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 0.28, 132),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.25, roughness: 0.18 })
    );
    river.position.set(23, 0.04, 0);
    scene.add(river);

    const bridgeMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0xf59e0b, 4, 2), roughness: 0.45 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xfef08a });
    [-8, 36].forEach(bz => {
      const br = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.55, 8.2), bridgeMat);
      br.position.set(23, 0.35, bz); br.receiveShadow = true; scene.add(br);
      [-3.9, 3.9].forEach(rz => {
        const rl = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.85, 0.32), railMat);
        rl.position.set(23, 1.0, bz + rz); scene.add(rl);
      });
    });

    // ==================== ZONE 1: FOREST CAMP (-44, -38) ====================
    const forestPad = new THREE.Mesh(
      new THREE.BoxGeometry(40, 0.22, 40),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0x166534, 14, 14), roughness: 0.8 })
    );
    forestPad.position.set(-44, 0.11, -38); forestPad.receiveShadow = true; scene.add(forestPad);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });
    [[-58, -50], [-52, -53], [-32, -52], [-28, -44], [-59, -36], [-57, -26], [-31, -27], [-40, -54], [-48, -23], [-54, -42]].forEach(([tx, tz]) => {
      const tr = new THREE.Group();
      const tk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), trunkMat); tk.position.y = 1.8; tk.castShadow = true; tr.add(tk);
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 4.2), leafMat); l1.position.y = 4.2; tr.add(l1);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 2.9), leafMat); l2.position.y = 6.0; tr.add(l2);
      tr.position.set(tx, 0.2, tz); scene.add(tr);
    });

    const campGroup = new THREE.Group();
    campGroup.position.set(-44, 0.2, -38);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.95), stoneMat);
      st.position.set(Math.cos(a) * 2.1, 0.3, Math.sin(a) * 2.1); campGroup.add(st);
    }
    const log1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.5), trunkMat); log1.position.y = 0.25; log1.rotation.y = 0.5; campGroup.add(log1);
    const log2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.5), trunkMat); log2.position.y = 0.35; log2.rotation.y = -0.8; campGroup.add(log2);
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.0, 5), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 }));
    flameOuter.position.y = 1.6; campGroup.add(flameOuter);
    const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.0, 5), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    flameInner.position.y = 1.25; campGroup.add(flameInner);
    const campLight = new THREE.PointLight(0xfb923c, 2.2, 24); campLight.position.set(0, 2.8, 0); campGroup.add(campLight);
    scene.add(campGroup);

    // ==================== ZONE 2: EGG DESERT (+46, -8) ====================
    const desertPad = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.24, 42),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0xfbbf24, 12, 12), roughness: 0.7 })
    );
    desertPad.position.set(46, 0.12, -8); desertPad.receiveShadow = true; scene.add(desertPad);

    const cacMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    [[34, -22], [58, -20], [56, 6], [35, 7]].forEach(([cx, cz]) => {
      const c = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.8, 1.0), cacMat); stem.position.y = 1.9; c.add(stem);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.8), cacMat); arm.position.set(0.9, 2.3, 0); c.add(arm);
      c.position.set(cx, 0.2, cz); scene.add(c);
    });

    const guard = buildGuardMonster3D();
    guard.position.set(46, 0.2, -16);
    scene.add(guard);

    // ==================== ZONE 3: BOSS ISLAND (-42, +38) ====================
    const arenaPad = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.4, 34),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0x10b981, 10, 10), roughness: 0.55 })
    );
    arenaPad.position.set(-42, 0.2, 38); arenaPad.receiveShadow = true; scene.add(arenaPad);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(8.2, 9.2, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(-42, 0.45, 38); scene.add(ring);

    const pilMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.5, 1.6), pilMat);
      pil.position.set(-42 + Math.cos(a) * 12.5, 2.9, 38 + Math.sin(a) * 12.5); scene.add(pil);
    }

    const boss3d = buildBossMonster3D();
    boss3d.position.set(-42, 0.4, 38);
    scene.add(boss3d);

    // ==================== ZONE 4: BLOX CAFE & BURGER TYCOON 3D (0, +35) ====================
    const cafeFloor = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.24, 24),
      new THREE.MeshStandardMaterial({ map: createCheckerTexture('#f8fafc', '#38bdf8', 7, 6), roughness: 0.45 })
    );
    cafeFloor.position.set(0, 0.12, 35); cafeFloor.receiveShadow = true; scene.add(cafeFloor);

    // Serving Counter & Back Wall
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(19, 1.5, 2.4),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0xf472b6, 6, 1) })
    );
    counter.position.set(0, 0.95, 40.5); counter.castShadow = true; scene.add(counter);

    const cafeWall = new THREE.Mesh(
      new THREE.BoxGeometry(21, 5.6, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
    );
    cafeWall.position.set(0, 3.0, 44.5); scene.add(cafeWall);

    const cafeAwning = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.7, 5.5),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    cafeAwning.position.set(0, 5.8, 42.2); scene.add(cafeAwning);

    // 4 3D Food Pickups resting on Cafe Counter
    const cafeFoodMeshes = [];
    CAFE_FOODS_3D.forEach(f => {
      const fm = buildFood3DMesh(f);
      fm.position.set(f.x, 1.8, f.z);
      scene.add(fm);
      cafeFoodMeshes.push({ spec: f, mesh: fm });
    });

    // Blocky Customer NPC standing in front of Cafe
    const cafeNpc = buildBlockyAvatar3D(0x10b981, 0x0ea5e9);
    cafeNpc.position.set(0, 0.25, 30.5);
    cafeNpc.rotation.y = Math.PI;
    scene.add(cafeNpc);

    // ==================== ZONE 5: 3D SKY OBBY TOWER (+44, +38) ====================
    const obbyBase = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.3, 30),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0x6366f1, 8, 8) })
    );
    obbyBase.position.set(44, 0.15, 38); obbyBase.receiveShadow = true; scene.add(obbyBase);

    // Build 8 ascending 3D pairs of Obby platforms + Top Treasure Chest Platform!
    const obbyPlatforms = []; // { floor, x, y, z, w, d, isRight, label, mesh, unlocked }
    OBBY_QUESTIONS_3D.forEach((oq, idx) => {
      const py = 1.6 + idx * 1.55;
      const pz = 28 + idx * 3.8;
      const rightOnLeft = (idx % 2 === 0);
      const specs = [
        { x: 40.5, isRight: rightOnLeft, label: rightOnLeft ? oq.right : oq.wrong, col: rightOnLeft ? oq.rCol : oq.wCol },
        { x: 47.5, isRight: !rightOnLeft, label: !rightOnLeft ? oq.right : oq.wrong, col: !rightOnLeft ? oq.rCol : oq.wCol }
      ];
      specs.forEach(sp => {
        const mat = new THREE.MeshStandardMaterial({ map: createStudTexture(sp.col, 2, 2), roughness: 0.35 });
        const pm = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.7, 3.0), mat);
        pm.position.set(sp.x, py - 0.35, pz);
        pm.castShadow = true; pm.receiveShadow = true;
        scene.add(pm);
        obbyPlatforms.push({ floor: idx, x: sp.x, y: py, z: pz, w: 5.6, d: 3.0, isRight: sp.isRight, label: sp.label, mesh: pm, unlocked: false });
      });
    });

    // Top Summit Platform (Floor 8) with Giant Golden Treasure Chest!
    const summitY = 1.6 + OBBY_QUESTIONS_3D.length * 1.55;
    const summitZ = 28 + OBBY_QUESTIONS_3D.length * 3.8 + 1.5;
    const summitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.8, 7),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0xfacc15, 3, 2), emissive: 0xb45309, emissiveIntensity: 0.25 })
    );
    summitMesh.position.set(44, summitY - 0.4, summitZ);
    scene.add(summitMesh);
    obbyPlatforms.push({ floor: 99, x: 44, y: summitY, z: summitZ, w: 11, d: 7, isRight: true, isSummit: true, label: '🏆 TREASURE', mesh: summitMesh });

    const chestGroup = new THREE.Group();
    const cBox = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.6), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.2 }));
    cBox.position.y = 0.75; chestGroup.add(cBox);
    const cBand = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.35, 1.7), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
    cBand.position.y = 1.1; chestGroup.add(cBand);
    chestGroup.position.set(44, summitY, summitZ);
    scene.add(chestGroup);

    // ==================== ZONE 6: HARBOR FISHING PIER (x: +2, z: -56 to -78) ====================
    const beach = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.24, 11),
      new THREE.MeshStandardMaterial({ map: createStudTexture(0xfde68a, 6, 3) })
    );
    beach.position.set(2, 0.12, -60); scene.add(beach);

    const pierMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0x92400e, 2, 6), roughness: 0.75 });
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.5, 22), pierMat);
    pierDeck.position.set(2, 0.4, -67); pierDeck.receiveShadow = true; scene.add(pierDeck);
    // Wooden support stilts in ocean
    [[-1.8, -66], [5.8, -66], [-1.8, -76], [5.8, -76]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 3.2, 6), trunkMat);
      post.position.set(px, -0.3, pz); scene.add(post);
    });

    // Fishing Bobber (hidden until cast)
    const bobber = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    bobber.position.set(2, -0.5, -82);
    bobber.visible = false;
    scene.add(bobber);

    // Chunky White Roblox Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    for (let i = 0; i < 14; i++) {
      const cl = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 5.5), cloudMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.0, 4.2), cloudMat); b2.position.set(2, 1.4, 0);
      cl.add(b1); cl.add(b2);
      cl.position.set(-70 + Math.random() * 140, 29 + Math.random() * 11, -70 + Math.random() * 140);
      scene.add(cl);
    }

    // Floating Yellow 3D Guide Arrow above Player
    const guideArrow = new THREE.Group();
    const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.25, 4), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    arrowCone.rotation.x = Math.PI / 2;
    guideArrow.add(arrowCone);
    scene.add(guideArrow);

    return {
      scene, sun, hemi, campGroup, flameOuter, flameInner, campLight,
      homePad, guard, boss3d, guideArrow, car3d, abcCoins, barn,
      cafeNpc, cafeFoodMeshes, obbyPlatforms, chestGroup, summitY, summitZ, bobber
    };
  }

  // ==================== INJECT CSS, HOME BUTTON & FULLSCREEN-READY VIEW ====================
  function injectStyles3d() {
    if (document.getElementById('blox3dStyles')) return;
    const st = document.createElement('style');
    st.id = 'blox3dStyles';
    st.textContent = [
      '#b3dViewportWrap {',
      '  height: 490px;',
      '}',
      '@media (orientation: landscape) and (max-height: 540px) {',
      '  #b3dViewportWrap:not(.b3d-fullscreen-active) {',
      '    height: calc(100dvh - 74px) !important;',
      '    min-height: 230px !important;',
      '    max-height: 420px !important;',
      '  }',
      '}',
      '#b3dViewportWrap, #b3dViewportWrap * {',
      '  -webkit-user-select: none;',
      '  user-select: none;',
      '  -webkit-touch-callout: none;',
      '}',
      '#b3dCanvasMount {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  z-index: 0;',
      '  touch-action: none;',
      '}',
      '#b3dCanvasMount canvas {',
      '  width: 100% !important;',
      '  height: 100% !important;',
      '  display: block;',
      '  touch-action: none;',
      '}',
      '.b3d-fullscreen-active {',
      '  position: fixed !important;',
      '  top: 0 !important;',
      '  left: 0 !important;',
      '  right: 0 !important;',
      '  bottom: 0 !important;',
      '  width: 100% !important;',
      '  height: 100% !important;',
      '  max-width: none !important;',
      '  max-height: none !important;',
      '  z-index: 9999 !important;',
      '  border-radius: 0 !important;',
      '  border: none !important;',
      '  margin: 0 !important;',
      '}',
      '#b3dViewportWrap:fullscreen, #b3dViewportWrap:-webkit-full-screen {',
      '  width: 100% !important;',
      '  height: 100% !important;',
      '  border-radius: 0 !important;',
      '  border: none !important;',
      '}',
      '.b3d-touch-ctrl {',
      '  touch-action: none !important;',
      '  pointer-events: auto !important;',
      '  -webkit-tap-highlight-color: transparent;',
      '}',
      '.b3d-joy-zone {',
      '  left: max(18px, calc(env(safe-area-inset-left, 0px) + 14px));',
      '  bottom: max(56px, calc(env(safe-area-inset-bottom, 0px) + 52px));',
      '}',
      '.b3d-act-zone {',
      '  right: max(18px, calc(env(safe-area-inset-right, 0px) + 14px));',
      '  bottom: max(56px, calc(env(safe-area-inset-bottom, 0px) + 52px));',
      '}',
      '.b3d-fullscreen-active .b3d-joy-zone {',
      '  left: max(30px, calc(env(safe-area-inset-left, 0px) + 26px));',
      '  bottom: max(54px, calc(env(safe-area-inset-bottom, 0px) + 50px));',
      '}',
      '.b3d-fullscreen-active .b3d-act-zone {',
      '  right: max(30px, calc(env(safe-area-inset-right, 0px) + 26px));',
      '  bottom: max(54px, calc(env(safe-area-inset-bottom, 0px) + 50px));',
      '}',
      '@media (orientation: landscape) and (max-height: 540px) {',
      '  #b3dTopHud {',
      '    top: 4px !important;',
      '    gap: 2px !important;',
      '  }',
      '  #b3dTopHud .b3d-warp {',
      '    padding: 2px 6px !important;',
      '    font-size: 9px !important;',
      '  }',
      '  #b3dMissionBar {',
      '    padding: 3px 8px !important;',
      '  }',
      '  #b3dBottomBar {',
      '    bottom: 4px !important;',
      '    padding: 2px 6px !important;',
      '  }',
      '  .b3d-joy-zone {',
      '    left: max(28px, calc(env(safe-area-inset-left, 0px) + 22px));',
      '    bottom: 44px;',
      '  }',
      '  .b3d-act-zone {',
      '    right: max(28px, calc(env(safe-area-inset-right, 0px) + 22px));',
      '    bottom: 44px;',
      '  }',
      '  .b3d-fullscreen-active .b3d-joy-zone {',
      '    left: max(36px, calc(env(safe-area-inset-left, 0px) + 32px));',
      '    bottom: 44px;',
      '  }',
      '  .b3d-fullscreen-active .b3d-act-zone {',
      '    right: max(36px, calc(env(safe-area-inset-right, 0px) + 32px));',
      '    bottom: 44px;',
      '  }',
      '  .b3d-fullscreen-active #b3dTopHud {',
      '    padding-left: max(24px, env(safe-area-inset-left, 0px));',
      '    padding-right: max(24px, env(safe-area-inset-right, 0px));',
      '  }',
      '  .b3d-fullscreen-active #b3dBottomBar {',
      '    left: max(24px, env(safe-area-inset-left, 0px)) !important;',
      '    right: max(24px, env(safe-area-inset-right, 0px)) !important;',
      '  }',
      '}',
      '.b3d-btn-pressed {',
      '  transform: scale(0.88) !important;',
      '  filter: brightness(1.22);',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function injectHome3dButton() {
    const home = document.getElementById('homeView');
    if (!home || document.getElementById('btnOpenBlox3D')) return;

    const btn = document.createElement('button');
    btn.id = 'btnOpenBlox3D';
    btn.type = 'button';
    btn.className = 'kid-bouncy-btn w-full bg-gradient-to-r from-emerald-600 via-cyan-600 to-indigo-600 border-2 border-yellow-300/80 hover:border-white rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left shadow-xl';
    btn.innerHTML =
      '<div class="flex items-center gap-3 min-w-0">' +
        '<div class="w-14 h-12 rounded-xl bg-slate-950/60 border-2 border-yellow-300/60 flex items-center justify-center text-3xl shrink-0">🌍</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-extrabold text-white text-sm sm:text-base drop-shadow">🌍 Blox3D Mega Open World</span>' +
            '<span class="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-yellow-300 text-slate-950">v9.2 เต็มจอ iPhone/Android/PC!</span>' +
          '</div>' +
          '<div class="text-xs text-cyan-50 truncate">ขับรถ 3D • ป่า 99 คืน • ขโมยไข่ • คาเฟ่ • หอคอย Obby • ตกปลา • บอส!</div>' +
        '</div>' +
      '</div>' +
      '<span class="text-2xl font-black text-yellow-200 shrink-0">▶</span>';

    btn.addEventListener('click', () => openBlox3D());

    const bxBtn = document.getElementById('btnOpenBloxVerse');
    const raceBtn = document.getElementById('btnOpenSupercarRacing');
    if (bxBtn && bxBtn.parentNode === home) bxBtn.insertAdjacentElement('afterend', btn);
    else if (raceBtn && raceBtn.parentNode === home) raceBtn.insertAdjacentElement('afterend', btn);
    else home.prepend(btn);
  }

  function wrapShowView3d() {
    if (typeof window.showView !== 'function' || window.__blox3dShowViewWrapped) return;
    const orig = window.showView;
    window.__blox3dShowViewWrapped = true;
    window.showView = function (viewId) {
      const v3 = document.getElementById('blox3dView');
      if (viewId !== 'blox3dView') {
        exitFullscreen3d();
        disposeBlox3D();
        if (v3) v3.classList.add('hidden');
        orig(viewId);
      } else {
        orig('homeView');
        const hv = document.getElementById('homeView');
        if (hv) hv.classList.add('hidden');
        if (v3) v3.classList.remove('hidden');
        const hdr = document.getElementById('mainHeaderBar');
        if (hdr) hdr.classList.remove('hidden');
      }
    };
  }

  function injectBlox3dView() {
    if (document.getElementById('blox3dView')) return;
    const container = document.getElementById('homeView') ? document.getElementById('homeView').parentNode : document.body;

    const view = document.createElement('div');
    view.id = 'blox3dView';
    view.className = 'hidden space-y-2.5';
    view.innerHTML = [
      // TOP BAR OUTSIDE VIEWPORT (Home, Age Mode, Quick Hint)
      '<div class="rounded-2xl bg-slate-900/95 border-2 border-cyan-400/50 p-2.5 flex items-center justify-between gap-2 shadow-xl">',
        '<button type="button" id="b3dBackBtn" class="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold text-white shrink-0">🏠 หน้าหลัก</button>',
        '<div id="b3dZoneName" class="text-xs sm:text-sm font-extrabold text-yellow-300 truncate">🌍 Blox3D Mega Open World</div>',
        '<div class="flex items-center gap-1.5 shrink-0">',
          '<select id="b3dAgeSel" class="px-2 py-1 rounded-lg bg-slate-800 border border-cyan-400/50 text-[11px] font-bold text-white">',
            '<option value="toddler">👶 2 ขวบ</option>',
            '<option value="kids">🧒 7–9 ขวบ</option>',
            '<option value="pro">🔥 พี่โต</option>',
          '</select>',
          '<button type="button" id="b3dFsBtnTop" class="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black">⛶ เต็มจอ</button>',
        '</div>',
      '</div>',

      // 3D VIEWPORT CONTAINER (EVERY IN-GAME HUD LIVES INSIDE HERE SO FULLSCREEN HAS 100% FEATURES!)
      '<div id="b3dViewportWrap" class="relative rounded-2xl overflow-hidden border-2 border-sky-400/60 bg-slate-950 select-none touch-none">',
        '<div id="b3dCanvasMount" class="w-full h-full"></div>',
        '<div id="b3dLabelsLayer" class="absolute inset-0 pointer-events-none overflow-hidden"></div>',

        // TOP OVERLAY HUD: WARP PILLS + MISSION + FULLSCREEN TOGGLE
        '<div id="b3dTopHud" class="absolute top-2 inset-x-2 z-20 space-y-1.5 pointer-events-none">',
          '<div class="flex items-center justify-between gap-1.5">',
            // SCROLLABLE 6-ZONE WARP PILLS
            '<div class="flex gap-1 overflow-x-auto pointer-events-auto pb-0.5 max-w-[74%]">',
              '<button type="button" data-warp="plaza" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-sky-600/90 hover:bg-sky-500 text-white text-[10px] font-extrabold shadow">🏠 Plaza</button>',
              '<button type="button" data-warp="forest" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-[10px] font-extrabold shadow">🏕️ 99คืน</button>',
              '<button type="button" data-warp="desert" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-amber-500/95 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold shadow">🥚 ไข่</button>',
              '<button type="button" data-warp="cafe" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-pink-500/95 hover:bg-pink-400 text-white text-[10px] font-extrabold shadow">🍔 คาเฟ่</button>',
              '<button type="button" data-warp="obby" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-indigo-500/95 hover:bg-indigo-400 text-white text-[10px] font-extrabold shadow">🌈 Obby</button>',
              '<button type="button" data-warp="pier" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-cyan-500/95 hover:bg-cyan-400 text-slate-950 text-[10px] font-extrabold shadow">🎣 ตกปลา</button>',
              '<button type="button" data-warp="island" class="b3d-warp shrink-0 px-2 py-1 rounded-lg bg-purple-600/95 hover:bg-purple-500 text-white text-[10px] font-extrabold shadow">🍉 บอส</button>',
            '</div>',
            // RIGHT STATS + FULLSCREEN BUTTON
            '<div class="flex items-center gap-1 shrink-0 pointer-events-auto">',
              '<span id="b3dStatsChip" class="hidden sm:inline-block bg-slate-950/75 border border-white/25 rounded-lg px-2 py-1 text-[10px] font-extrabold text-yellow-300">🏕️1 🥚0 🍔0 🎣0</span>',
              '<button type="button" id="b3dFsBtnIn" class="px-2.5 py-1 rounded-lg bg-yellow-400/95 hover:bg-yellow-300 text-slate-950 text-[11px] font-black shadow-lg">⛶ เต็มจอ</button>',
            '</div>',
          '</div>',

          // ACTIVE MISSION BAR + PET BUDDY QUEST PILL
          '<div id="b3dMissionBar" class="flex items-center justify-between gap-2 bg-slate-950/75 backdrop-blur-sm border border-yellow-300/50 rounded-xl px-2.5 py-1.5 pointer-events-auto shadow">',
            '<div class="min-w-0 flex-1">',
              '<div class="flex items-center gap-1.5 flex-wrap">',
                '<span id="b3dMissionTag" class="text-[9px] font-black text-amber-300">🎯 MISSION</span>',
                '<span id="b3dPetQuestPill" class="hidden px-1.5 py-0.5 rounded bg-pink-600/90 text-white text-[9px] font-extrabold">🐾 ...</span>',
              '</div>',
              '<div id="b3dMissionText" class="text-[11px] sm:text-xs font-extrabold text-white leading-tight truncate">กำลังสร้างโลก 3 มิติ...</div>',
            '</div>',
            '<div class="flex gap-1 shrink-0">',
              '<button type="button" id="b3dSpeakSlow" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold text-white" title="ฟังช้าๆ">🐢</button>',
              '<button type="button" id="b3dSpeakBtn" class="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">🔊</button>',
            '</div>',
          '</div>',
        '</div>',

        // FLOATING CENTER BANNER TOAST
        '<div id="b3dBanner" class="hidden absolute top-24 inset-x-4 text-center pointer-events-none z-20">',
          '<span id="b3dBannerTxt" class="inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl"></span>',
        '</div>',

        // VIRTUAL JOYSTICK (BOTTOM LEFT - LARGE SAFE-AREA MULTI-TOUCH PAD)
        '<div id="b3dJoyPad" class="b3d-joy-zone b3d-touch-ctrl absolute z-40 p-3 -m-3 flex items-center justify-center">',
          '<div id="b3dJoyBase" class="b3d-touch-ctrl w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/50 border-2 border-white/50 flex items-center justify-center shadow-xl">',
            '<div id="b3dJoyKnob" class="w-11 h-11 rounded-full bg-white/90 shadow-xl pointer-events-none" style="transform:translate(0px,0px);"></div>',
          '</div>',
        '</div>',

        // RIGHT ACTION BUTTONS (CONTEXT + BOOST + JUMP - MULTI-TOUCH SAFE-AREA)
        '<div class="b3d-act-zone absolute z-40 flex flex-col items-end gap-2 pointer-events-none">',
          '<button type="button" id="b3dCtxBtn" class="b3d-touch-ctrl hidden px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-400 border-2 border-white text-slate-950 font-black text-xs shadow-2xl animate-bounce">⚔️ แอ็กชัน!</button>',
          '<div class="flex gap-3 pointer-events-none">',
            '<button type="button" id="b3dBtnBoost" class="b3d-touch-ctrl w-16 h-16 rounded-full bg-amber-500/95 border-2 border-white text-slate-950 font-black text-xs shadow-2xl flex flex-col items-center justify-center leading-tight"><span class="pointer-events-none">⚡</span><span class="pointer-events-none">วิ่งไว</span></button>',
            '<button type="button" id="b3dBtnJump" class="b3d-touch-ctrl w-16 h-16 rounded-full bg-sky-500/95 border-2 border-white text-white font-black text-xs shadow-2xl flex flex-col items-center justify-center leading-tight"><span class="pointer-events-none">⬆️</span><span class="pointer-events-none">กระโดด</span></button>',
          '</div>',
        '</div>',

        // BOTTOM ROBLOX HOTBAR INSIDE VIEWPORT (WORKS IN FULLSCREEN TOO!)
        '<div id="b3dBottomBar" class="absolute bottom-1.5 inset-x-2 z-20 flex items-center justify-between gap-1.5 bg-slate-950/80 backdrop-blur-sm border border-white/20 rounded-xl px-2 py-1 text-[10px]">',
          '<div class="flex items-center gap-1 overflow-x-auto">',
            '<div id="b3dHotCarry" class="px-2 py-1 rounded-lg bg-slate-800 border border-amber-400/50 text-amber-200 font-bold shrink-0">🎒 มือว่าง</div>',
            '<button type="button" id="b3dHotCar" class="px-2 py-1 rounded-lg bg-rose-700/90 hover:bg-rose-600 text-white font-bold shrink-0">🚗 เรียกรถ</button>',
            '<button type="button" id="b3dHotPet" class="px-2 py-1 rounded-lg bg-pink-700/90 hover:bg-pink-600 text-white font-bold shrink-0">🐾 สัตว์เลี้ยง</button>',
            '<button type="button" id="b3dHotFruit" class="px-2 py-1 rounded-lg bg-purple-800/90 hover:bg-purple-700 text-white font-bold shrink-0">🔥 ผลไฟ</button>',
          '</div>',
          '<div class="flex items-center gap-1 shrink-0">',
            '<button type="button" id="b3dCamLeft" class="px-2 py-1 rounded-lg bg-slate-800 text-white font-bold">↺</button>',
            '<button type="button" id="b3dCamRight" class="px-2 py-1 rounded-lg bg-slate-800 text-white font-bold">↻</button>',
          '</div>',
        '</div>',

        // MODAL 1: BLOX FRUITS 3D BOSS QUIZ
        '<div id="b3dBossOverlay" class="hidden absolute inset-x-2 bottom-12 bg-slate-950/94 backdrop-blur-md border-2 border-purple-400 rounded-2xl p-3 space-y-2 z-50 shadow-2xl">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-extrabold text-amber-300">🍉 Blox Fruits 3D Battle • ตอบถูกปล่อยพลัง!</span>',
            '<button type="button" id="b3dBossClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div class="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-3 py-2 border border-purple-500/40">',
            '<div id="b3dBossQ" class="font-extrabold text-white text-base truncate">dragon</div>',
            '<div class="flex gap-1 shrink-0">',
              '<button type="button" id="b3dBossSpeak" class="px-2 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">🔊</button>',
              '<button type="button" id="b3dBossVoice" class="px-2 py-1 rounded-lg bg-pink-600 text-white text-xs font-bold">🎙️ พูด x2!</button>',
            '</div>',
          '</div>',
          '<div id="b3dBossChoices" class="grid grid-cols-3 gap-1.5"></div>',
          '<div id="b3dBossMsg" class="text-[11px] font-bold text-cyan-300 text-center"></div>',
        '</div>',

        // MODAL 2: FISHING CATCH ENGLISH QUIZ
        '<div id="b3dFishOverlay" class="hidden absolute inset-x-3 bottom-14 bg-slate-950/94 backdrop-blur-md border-2 border-cyan-400 rounded-2xl p-3 space-y-2 z-50 shadow-2xl text-center">',
          '<div class="flex justify-between items-center text-xs">',
            '<span id="b3dFishRarity" class="font-black text-yellow-300">🎣 ตกได้แล้ว!</span>',
            '<button type="button" id="b3dFishClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div id="b3dFishTitle" class="text-xl font-black text-white">🦈 SHARK</div>',
          '<div id="b3dFishHint" class="text-xs text-cyan-200">เลือกความหมายภาษาไทยเพื่อเก็บเข้าคอลเลกชัน!</div>',
          '<div id="b3dFishChoices" class="grid grid-cols-3 gap-1.5"></div>',
        '</div>',

        // MODAL 3: PET BARN SELECTOR
        '<div id="b3dPetOverlay" class="hidden absolute inset-x-3 bottom-14 bg-slate-950/94 backdrop-blur-md border-2 border-pink-400 rounded-2xl p-3 space-y-2.5 z-50 shadow-2xl">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-extrabold text-pink-300">🐾 โรงนาเปลี่ยนสัตว์เลี้ยง 3D (Pet Barn)</span>',
            '<button type="button" id="b3dPetClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div id="b3dPetGrid" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>',
        '</div>',
      '</div>',

      '<div class="text-center text-[10px] text-slate-400">💡 คอมพิวเตอร์: WASD เดิน • Space กระโดด • Shift วิ่งไว • F ขึ้น/ลงรถ • H บีบแตร • ลากเมาส์หมุนกล้อง | มือถือ: แตะ ⛶ เต็มจอ!</div>'
    ].join('');

    container.appendChild(view);

    document.getElementById('b3dBackBtn').addEventListener('click', () => {
      exitFullscreen3d();
      disposeBlox3D();
      if (typeof loadDashboard === 'function') loadDashboard();
      else if (typeof showView === 'function') showView('homeView');
    });

    document.getElementById('b3dAgeSel').addEventListener('change', (e) => {
      if (!save3d) loadSave3d();
      save3d.ageMode = e.target.value;
      persistSave3d();
      refreshMissionBanner3d(false);
    });

    document.getElementById('b3dFsBtnTop').addEventListener('click', toggleFullscreen3d);
    document.getElementById('b3dFsBtnIn').addEventListener('click', toggleFullscreen3d);

    view.querySelectorAll('.b3d-warp').forEach(btn => {
      btn.addEventListener('click', () => warpToZone3d(btn.dataset.warp));
    });

    document.getElementById('b3dSpeakBtn').addEventListener('click', () => speakCurrentMission3d(false));
    document.getElementById('b3dSpeakSlow').addEventListener('click', () => speakCurrentMission3d(true));

    document.getElementById('b3dHotCar').addEventListener('click', () => summonOrToggleCar3d());
    document.getElementById('b3dHotPet').addEventListener('click', () => openPetBarnModal3d());
    document.getElementById('b3dHotFruit').addEventListener('click', () => {
      if (!save3d) return;
      save3d.fruitIdx = ((save3d.fruitIdx || 0) + 1) % FRUITS_3D.length;
      persistSave3d();
      const fr = FRUITS_3D[save3d.fruitIdx];
      document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name;
      playSfx3d('pickup');
    });

    document.getElementById('b3dCamLeft').addEventListener('click', () => { if (w3d) w3d.camYaw -= 0.5; });
    document.getElementById('b3dCamRight').addEventListener('click', () => { if (w3d) w3d.camYaw += 0.5; });

    const bindGameActionBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      let lastFire = 0;
      const fire = (e) => {
        if (e && e.cancelable) e.preventDefault();
        if (e) e.stopPropagation();
        const now = performance.now();
        if (now - lastFire < 130) return;
        lastFire = now;
        el.classList.add('b3d-btn-pressed');
        setTimeout(() => el.classList.remove('b3d-btn-pressed'), 140);
        fn();
      };
      el.addEventListener('touchstart', fire, { passive: false });
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        fire(e);
      });
      el.addEventListener('click', (e) => {
        if (performance.now() - lastFire < 350) return;
        fire(e);
      });
    };
    bindGameActionBtn('b3dBtnJump', () => triggerJump3d());
    bindGameActionBtn('b3dBtnBoost', () => triggerBoost3d());
    bindGameActionBtn('b3dCtxBtn', () => handleContextAction3d());

    document.getElementById('b3dBossClose').addEventListener('click', () => {
      document.getElementById('b3dBossOverlay').classList.add('hidden');
      stopMic3d();
    });
    document.getElementById('b3dFishClose').addEventListener('click', () => {
      document.getElementById('b3dFishOverlay').classList.add('hidden');
      if (w3d) { w3d.fishState = 'idle'; if (w3d.fishMesh) { w3d.scene.remove(w3d.fishMesh); w3d.fishMesh = null; } }
    });
    document.getElementById('b3dPetClose').addEventListener('click', () => {
      document.getElementById('b3dPetOverlay').classList.add('hidden');
    });

    document.addEventListener('fullscreenchange', syncNativeFsState3d);
    document.addEventListener('webkitfullscreenchange', syncNativeFsState3d);

    bindTouchJoystickAndCamera();
    bindKeyboard3d();
  }

  // ==================== HYBRID FULLSCREEN (DESKTOP + ANDROID + IOS SAFARI) ====================
  let savedScrollY3d = 0;

  function clearFsInlineBox3d(wrap) {
    if (!wrap) return;
    wrap.style.left = '';
    wrap.style.top = '';
    wrap.style.width = '';
    wrap.style.height = '';
    wrap.style.right = '';
    wrap.style.bottom = '';
  }

  function syncFsVisualBox3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    if (!wrap) return;
    const isNativeFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFullscreen3d && !isNativeFs) {
      // iPhone Safari fallback: lock exact box to visualViewport so Safari's bars & rotation NEVER cut off bottom half!
      const vv = window.visualViewport;
      const vw = Math.round((vv && vv.width) ? vv.width : window.innerWidth);
      const vh = Math.round((vv && vv.height) ? vv.height : window.innerHeight);
      const vTop = Math.round((vv && typeof vv.offsetTop === 'number') ? vv.offsetTop : 0);
      const vLeft = Math.round((vv && typeof vv.offsetLeft === 'number') ? vv.offsetLeft : 0);
      wrap.style.setProperty('left', vLeft + 'px', 'important');
      wrap.style.setProperty('top', vTop + 'px', 'important');
      wrap.style.setProperty('width', vw + 'px', 'important');
      wrap.style.setProperty('height', vh + 'px', 'important');
      wrap.style.setProperty('right', 'auto', 'important');
      wrap.style.setProperty('bottom', 'auto', 'important');
    } else if (!isFullscreen3d) {
      clearFsInlineBox3d(wrap);
    } else {
      // Native fullscreen (Desktop / Android Chrome)
      clearFsInlineBox3d(wrap);
    }
  }

  function resize3dViewport() {
    if (!w3d) return;
    syncFsVisualBox3d();
    const wrap = document.getElementById('b3dViewportWrap');
    const mount = document.getElementById('b3dCanvasMount');
    if (!mount || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    let nw = Math.round(rect.width || wrap.clientWidth || mount.clientWidth || window.innerWidth);
    let nh = Math.round(rect.height || wrap.clientHeight || mount.clientHeight || window.innerHeight);
    if (nw > 0 && nh > 0) {
      const isShortLandscape = (nw > nh * 1.35) && (nh < 520);
      const targetFov = isShortLandscape ? 65 : 58;
      if (w3d.camera.fov !== targetFov || w3d.lastW !== nw || w3d.lastH !== nh) {
        w3d.lastW = nw;
        w3d.lastH = nh;
        w3d.isShortLandscape = isShortLandscape;
        w3d.camera.fov = targetFov;
        w3d.camera.aspect = nw / nh;
        w3d.camera.updateProjectionMatrix();
        w3d.renderer.setSize(nw, nh, false);
      }
    }
  }

  function scheduleResize3d() {
    resize3dViewport();
    setTimeout(resize3dViewport, 100);
    setTimeout(resize3dViewport, 280);
    setTimeout(resize3dViewport, 550);
    setTimeout(resize3dViewport, 900);
  }

  function updateFsButtons3d() {
    const label = isFullscreen3d ? '✕ ออกเต็มจอ' : '⛶ เต็มจอ';
    const b1 = document.getElementById('b3dFsBtnTop');
    const b2 = document.getElementById('b3dFsBtnIn');
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = label;
  }

  function toggleFullscreen3d() {
    if (isFullscreen3d) exitFullscreen3d();
    else enterFullscreen3d();
  }

  function enterFullscreen3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    if (!wrap) return;
    savedScrollY3d = window.scrollY || 0;
    isFullscreen3d = true;
    wrap.classList.add('b3d-fullscreen-active');
    document.body.style.overflow = 'hidden';
    try { window.scrollTo(0, 0); } catch (e) {}
    try {
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {});
      else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    } catch (e) {}
    updateFsButtons3d();
    scheduleResize3d();
  }

  function exitFullscreen3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    isFullscreen3d = false;
    if (wrap) {
      wrap.classList.remove('b3d-fullscreen-active');
      clearFsInlineBox3d(wrap);
    }
    document.body.style.overflow = '';
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (e) {}
    try { window.scrollTo(0, savedScrollY3d || 0); } catch (e) {}
    updateFsButtons3d();
    scheduleResize3d();
  }

  function syncNativeFsState3d() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl && isFullscreen3d) {
      const wrap = document.getElementById('b3dViewportWrap');
      if (wrap) {
        wrap.classList.remove('b3d-fullscreen-active');
        clearFsInlineBox3d(wrap);
      }
      document.body.style.overflow = '';
      isFullscreen3d = false;
      updateFsButtons3d();
      scheduleResize3d();
    } else if (fsEl) {
      scheduleResize3d();
    }
  }

  // ==================== INPUTS ====================
  const keys3d = {};
  const joy3d = { active: false, id: null, dx: 0, dy: 0 };
  const orbit3d = { active: false, id: null, lastX: 0 };

  function bindKeyboard3d() {
    window.addEventListener('keydown', (e) => {
      if (!w3d || !w3d.running) return;
      const k = e.key.toLowerCase();
      keys3d[k] = true;
      if (k === ' ' || e.code === 'Space') { e.preventDefault(); triggerJump3d(); }
      if (k === 'shift') triggerBoost3d();
      if (k === 'f') summonOrToggleCar3d();
      if (k === 'h' && w3d.inCar) honkCarHorn3d();
    });
    window.addEventListener('keyup', (e) => { keys3d[e.key.toLowerCase()] = false; });
  }

  function bindTouchJoystickAndCamera() {
    const pad = document.getElementById('b3dJoyPad');
    const base = document.getElementById('b3dJoyBase');
    const knob = document.getElementById('b3dJoyKnob');
    const mount = document.getElementById('b3dCanvasMount');

    function updateJoyClientXY(clientX, clientY) {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.max(24, rect.width * 0.38);
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      joy3d.dx = dx / maxR;
      joy3d.dy = dy / maxR;
    }

    function resetJoy() {
      joy3d.active = false;
      joy3d.id = null;
      joy3d.dx = 0;
      joy3d.dy = 0;
      knob.style.transform = 'translate(0px,0px)';
    }

    // ---- NATIVE MULTI-TOUCH FOR MOBILE / TABLET (Left thumb Joystick + Right thumb Jump/Boost/Camera independently!) ----
    pad.addEventListener('touchstart', (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (joy3d.active) return;
      const t = e.changedTouches[0];
      if (!t) return;
      joy3d.active = true;
      joy3d.id = t.identifier;
      updateJoyClientXY(t.clientX, t.clientY);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!w3d || !w3d.running) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (joy3d.active && t.identifier === joy3d.id) {
          if (e.cancelable) e.preventDefault();
          updateJoyClientXY(t.clientX, t.clientY);
        } else if (orbit3d.active && t.identifier === orbit3d.id) {
          const deltaX = t.clientX - orbit3d.lastX;
          orbit3d.lastX = t.clientX;
          w3d.camYaw -= deltaX * 0.0085;
        }
      }
    }, { passive: false });

    const onTouchEndAny = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (joy3d.active && t.identifier === joy3d.id) resetJoy();
        if (orbit3d.active && t.identifier === orbit3d.id) {
          orbit3d.active = false;
          orbit3d.id = null;
        }
      }
    };
    window.addEventListener('touchend', onTouchEndAny, { passive: true });
    window.addEventListener('touchcancel', onTouchEndAny, { passive: true });

    mount.addEventListener('touchstart', (e) => {
      if (!w3d || !w3d.running) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (!orbit3d.active && (!joy3d.active || t.identifier !== joy3d.id)) {
          orbit3d.active = true;
          orbit3d.id = t.identifier;
          orbit3d.lastX = t.clientX;
          break;
        }
      }
    }, { passive: true });

    // ---- MOUSE / PEN FALLBACK FOR DESKTOP ----
    pad.addEventListener('mousedown', (e) => {
      e.preventDefault(); e.stopPropagation();
      joy3d.active = true; joy3d.id = 'mouse';
      updateJoyClientXY(e.clientX, e.clientY);
    });
    mount.addEventListener('mousedown', (e) => {
      orbit3d.active = true; orbit3d.id = 'mouse'; orbit3d.lastX = e.clientX;
    });
    window.addEventListener('mousemove', (e) => {
      if (!w3d || !w3d.running) return;
      if (joy3d.active && joy3d.id === 'mouse') {
        updateJoyClientXY(e.clientX, e.clientY);
      } else if (orbit3d.active && orbit3d.id === 'mouse') {
        const deltaX = e.clientX - orbit3d.lastX;
        orbit3d.lastX = e.clientX;
        w3d.camYaw -= deltaX * 0.0085;
      }
    });
    window.addEventListener('mouseup', () => {
      if (joy3d.id === 'mouse') resetJoy();
      if (orbit3d.id === 'mouse') { orbit3d.active = false; orbit3d.id = null; }
    });
  }

  function triggerJump3d() {
    if (!w3d || !w3d.running) return;
    if (w3d.onGround) {
      w3d.vy = w3d.inCar ? 10.5 : 14.4;
      w3d.onGround = false;
      playSfx3d('jump');
      progressPetQuest3d('jump');
    }
  }

  function triggerBoost3d() {
    if (!w3d || !w3d.running) return;
    if (w3d.boostTimer <= 0.2) {
      w3d.boostTimer = 2.8;
      playSfx3d('boost');
      showBanner3d(w3d.inCar ? '🔥 TURBO CAR BOOST!!' : '⚡ SPEED BOOST!!', 'bg-amber-400 text-slate-950');
    }
  }

  function showBanner3d(text, cls) {
    const wrap = document.getElementById('b3dBanner');
    const txt = document.getElementById('b3dBannerTxt');
    if (!wrap || !txt) return;
    txt.textContent = text;
    txt.className = 'inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl ' + cls;
    wrap.classList.remove('hidden');
    clearTimeout(wrap._t);
    wrap._t = setTimeout(() => wrap.classList.add('hidden'), 2100);
  }

  // ==================== CAR DRIVING + PET BARN + PET QUESTS ====================
  function summonOrToggleCar3d() {
    if (!w3d) return;
    if (w3d.inCar) {
      // Exit car
      w3d.inCar = false;
      w3d.avatar.position.x -= 2.4;
      w3d.avatar.position.y = Math.max(0.25, w3d.avatar.position.y);
      document.getElementById('b3dHotCar').textContent = '🚗 เรียกรถ';
      playSfx3d('pop');
      showBanner3d('🚶 ลงจากรถแล้ว', 'bg-slate-700 text-white');
    } else {
      // Summon car near player if far, and hop right in!
      if (w3d.activeZone === 'obby' && w3d.avatar.position.y > 1.5) {
        showBanner3d('🌈 ลงจากหอคอย Obby ก่อนค่อยขับรถนะ!', 'bg-amber-400 text-slate-950');
        return;
      }
      w3d.car3d.position.set(w3d.avatar.position.x, 0.25, w3d.avatar.position.z);
      w3d.car3d.rotation.y = w3d.avatar.rotation.y;
      w3d.inCar = true;
      document.getElementById('b3dHotCar').textContent = '🚶 ลงรถ';
      honkCarHorn3d();
      showBanner3d('🏎️ ขึ้นรถซูเปอร์คาร์ 3D แล้ว! ขับเก็บเหรียญ A–Z เลย!', 'bg-rose-500 text-white');
      progressPetQuest3d('drive');
    }
  }

  function honkCarHorn3d() {
    playSfx3d('horn');
    speak3d('Beep beep! Let us drive!', false);
    progressPetQuest3d('horn');
  }

  function openPetBarnModal3d() {
    if (!w3d) return;
    const grid = document.getElementById('b3dPetGrid');
    grid.innerHTML = PET_TYPES_3D.map(p => {
      const active = save3d.petType === p.id;
      return '<button type="button" data-petpick="' + p.id + '" class="p-2.5 rounded-xl border-2 text-center transition ' +
        (active ? 'bg-pink-600/80 border-yellow-300 text-white' : 'bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700') + '">' +
        '<div class="text-2xl">' + p.icon + '</div>' +
        '<div class="text-xs font-extrabold">' + p.name + '</div>' +
        '<div class="text-[10px] text-amber-200">' + p.th + '</div>' +
      '</button>';
    }).join('');
    grid.querySelectorAll('[data-petpick]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.petpick;
        const spec = PET_TYPES_3D.find(x => x.id === pid) || PET_TYPES_3D[0];
        save3d.petType = spec.id;
        save3d.petColor = spec.defaultHex;
        persistSave3d();
        rebuildCompanionPet3d();
        playSfx3d('hatch');
        speak3d('Hello! I am your ' + spec.name + '!', false);
        showBanner3d('🐾 เปลี่ยนคู่หูเป็น ' + spec.icon + ' ' + spec.name + ' แล้ว!', 'bg-pink-400 text-slate-950');
        document.getElementById('b3dPetOverlay').classList.add('hidden');
      };
    });
    document.getElementById('b3dPetOverlay').classList.remove('hidden');
  }

  function rebuildCompanionPet3d() {
    if (!w3d) return;
    const oldPos = w3d.pet ? w3d.pet.position.clone() : new w3d.THREE.Vector3(-2, 1.5, 4);
    if (w3d.pet) w3d.scene.remove(w3d.pet);
    w3d.pet = buildPetModel3D(save3d.petType || 'dragon', save3d.petColor || 0xfacc15);
    w3d.pet.position.copy(oldPos);
    w3d.scene.add(w3d.pet);
  }

  function assignNewPetQuest3d() {
    if (!w3d) return;
    const quests = [
      { kind: 'jump', target: 3, prog: 0, en: 'Jump 3 times with me!', th: 'กระโดดพร้อมกัน 3 ครั้ง' },
      { kind: 'drive', target: 1, prog: 0, en: "Let's drive the red car!", th: 'ชวนขับรถสีแดงกันเถอะ' },
      { kind: 'cafe', target: 1, prog: 0, en: "I'm hungry! Serve food at the Cafe!", th: 'หิวจัง! ไปเสิร์ฟอาหารที่คาเฟ่' },
      { kind: 'fish', target: 1, prog: 0, en: 'Catch a fish at the Pier!', th: 'ไปตกปลากันที่ท่าเรือ' }
    ];
    w3d.petQuest = quests[Math.floor(Math.random() * quests.length)];
    updatePetQuestPill3d();
  }

  function updatePetQuestPill3d() {
    const pill = document.getElementById('b3dPetQuestPill');
    if (!pill || !w3d || !w3d.petQuest) return;
    const q = w3d.petQuest;
    pill.classList.remove('hidden');
    pill.textContent = '🐾 คู่หูอ้อน: ' + q.en + ' (' + q.prog + '/' + q.target + ')';
  }

  function progressPetQuest3d(kind) {
    if (!w3d || !w3d.petQuest) return;
    const q = w3d.petQuest;
    if (q.kind !== kind && !(q.kind === 'drive' && kind === 'horn')) return;
    q.prog++;
    if (q.prog >= q.target) {
      playSfx3d('hatch');
      spawn3dBurst(w3d.pet.position.clone(), 0xf472b6);
      speak3d('Yay! Thank you best friend!', false);
      showBanner3d('🐾 คู่หูดีใจมาก! ทำภารกิจสัตว์เลี้ยงสำเร็จ +25 Gold!', 'bg-pink-400 text-slate-950');
      syncRewards3d(25, 25, [], '');
      assignNewPetQuest3d();
    } else {
      updatePetQuestPill3d();
    }
  }

  // ==================== START & DISPOSE ENGINE ====================
  async function openBlox3D() {
    loadSave3d();
    showView('blox3dView');
    document.getElementById('b3dAgeSel').value = save3d.ageMode || 'kids';
    const fr = FRUITS_3D[save3d.fruitIdx || 0] || FRUITS_3D[0];
    document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name;
    ['b3dBossOverlay', 'b3dFishOverlay', 'b3dPetOverlay'].forEach(id => document.getElementById(id).classList.add('hidden'));

    if (typeof setLoading === 'function') setLoading(true, 'กำลังสร้างโลก 3 มิติ 6 โซน (Three.js)...');
    let THREE;
    try {
      THREE = await ensureThreeLoaded();
    } catch (err) {
      if (typeof setLoading === 'function') setLoading(false);
      if (typeof showToast === 'function') showToast(err.message, 'error');
      return;
    }

    const bossWords = await fetchBossWords3d();
    if (typeof setLoading === 'function') setLoading(false);

    disposeBlox3D();

    const mount = document.getElementById('b3dCanvasMount');
    mount.innerHTML = '';
    const W = mount.clientWidth || 540;
    const H = mount.clientHeight || 490;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(W, H, false);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 300);
    const built = buildMegaWorldScene(THREE);

    const avatar = buildBlockyAvatar3D(0x2563eb, 0xdc2626);
    avatar.position.set(0, 0.25, 4);
    built.scene.add(avatar);

    const pet = buildPetModel3D(save3d.petType || 'dragon', save3d.petColor || 0xfacc15);
    pet.position.set(-2.2, 1.5, 5.5);
    built.scene.add(pet);

    const onResize = () => scheduleResize3d();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
      window.visualViewport.addEventListener('scroll', onResize);
    }

    w3d = {
      running: true,
      THREE, renderer, camera, onResize,
      scene: built.scene,
      sun: built.sun, hemi: built.hemi,
      campGroup: built.campGroup, flameOuter: built.flameOuter, flameInner: built.flameInner, campLight: built.campLight,
      homePad: built.homePad, guard: built.guard, boss3d: built.boss3d, guideArrow: built.guideArrow,
      car3d: built.car3d, abcCoins: built.abcCoins, barn: built.barn,
      cafeNpc: built.cafeNpc, cafeFoodMeshes: built.cafeFoodMeshes,
      obbyPlatforms: built.obbyPlatforms, chestGroup: built.chestGroup, summitY: built.summitY, summitZ: built.summitZ,
      bobber: built.bobber,
      avatar, pet,
      inCar: false,
      camYaw: 0, physY: 0.25, vy: 0, onGround: true, boostTimer: 0, walkCycle: 0, elapsed: 0,
      lastW: 0, lastH: 0, isShortLandscape: false, resizeTick: 0,
      activeZone: 'plaza',
      ctxAction: null,
      carried: null,
      forestPickups: [], forestTarget: null,
      desertEggs: [], eggTarget: null,
      cafeOrder: null,
      obbyFloor: 0, obbyCheckPt: { x: 44, y: 0.4, z: 24.5 }, obbyBounceCd: 0,
      fishState: 'idle', fishBiteAt: 0, fishCaughtSpec: null, fishMesh: null,
      petQuest: null,
      bossWords, bossWordIdx: 0, bossHp: 100, bossMaxHp: 100, bossQ: null, bossShake: 0,
      vfx: [],
      lastTs: performance.now(),
      rafId: null
    };

    spawnForestMission3d();
    spawnDesertEggs3d();
    nextCafeOrder3d(false);
    assignNewPetQuest3d();
    updateHudStats3d();
    warpToZone3d('plaza');
    scheduleResize3d();

    w3d.rafId = requestAnimationFrame(loop3d);
  }

  function disposeBlox3D() {
    stopMic3d();
    if (!w3d) return;
    w3d.running = false;
    if (w3d.rafId) cancelAnimationFrame(w3d.rafId);
    if (w3d.onResize) {
      window.removeEventListener('resize', w3d.onResize);
      window.removeEventListener('orientationchange', w3d.onResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', w3d.onResize);
        window.visualViewport.removeEventListener('scroll', w3d.onResize);
      }
    }
    try { w3d.renderer.dispose(); } catch (e) {}
    const mount = document.getElementById('b3dCanvasMount'); if (mount) mount.innerHTML = '';
    const labels = document.getElementById('b3dLabelsLayer'); if (labels) labels.innerHTML = '';
    w3d = null;
  }

  // ==================== MISSIONS & ZONE WARPS ====================
  function clearCarried3d() {
    if (!w3d || !w3d.carried) return;
    while (w3d.avatar.userData.carrySlot.children.length > 0) {
      w3d.avatar.userData.carrySlot.remove(w3d.avatar.userData.carrySlot.children[0]);
    }
    w3d.carried = null;
    const hc = document.getElementById('b3dHotCarry');
    if (hc) hc.textContent = '🎒 มือว่าง';
  }

  function setCarried3d(kind, spec, mesh, labelTxt) {
    while (w3d.avatar.userData.carrySlot.children.length > 0) {
      w3d.avatar.userData.carrySlot.remove(w3d.avatar.userData.carrySlot.children[0]);
    }
    w3d.avatar.userData.carrySlot.add(mesh);
    w3d.carried = { kind, spec };
    const hc = document.getElementById('b3dHotCarry');
    if (hc) hc.textContent = labelTxt;
  }

  function spawnForestMission3d() {
    if (!w3d) return;
    w3d.forestPickups.forEach(p => w3d.scene.remove(p.mesh));
    w3d.forestPickups = [];
    const chosen = _shuffle(FOREST_ITEMS).slice(0, 4);
    const spots = [[-53, -46], [-34, -47], [-54, -29], [-34, -30]];
    chosen.forEach((spec, idx) => {
      const m = createForestPickupMesh(w3d.THREE, spec);
      m.position.set(spots[idx][0], 0.2, spots[idx][1]);
      w3d.scene.add(m);
      w3d.forestPickups.push({ spec, mesh: m, taken: false });
    });
    w3d.forestTarget = chosen[0];
    if (w3d.activeZone === 'forest') refreshMissionBanner3d(true);
  }

  function spawnDesertEggs3d() {
    if (!w3d) return;
    w3d.desertEggs.forEach(e => w3d.scene.remove(e.mesh));
    w3d.desertEggs = [];
    const chosen = _shuffle(EGG_TEMPLATES).slice(0, 4);
    const spots = [[42, -19], [52, -13], [52, -1], [42, 3]];
    chosen.forEach((spec, idx) => {
      const m = createEgg3DMesh(w3d.THREE, spec);
      m.position.set(spots[idx][0], 0.2, spots[idx][1]);
      w3d.scene.add(m);
      w3d.desertEggs.push({ spec, mesh: m, taken: false });
    });
    w3d.eggTarget = chosen[0];
    if (w3d.activeZone === 'desert') refreshMissionBanner3d(true);
  }

  function nextCafeOrder3d(autoSpeak) {
    if (!w3d) return;
    const pick = CAFE_FOODS_3D[Math.floor(Math.random() * CAFE_FOODS_3D.length)];
    w3d.cafeOrder = pick;
    if (w3d.activeZone === 'cafe') refreshMissionBanner3d(autoSpeak);
  }

  function warpToZone3d(zoneKey) {
    if (!w3d) return;
    if (w3d.inCar && (zoneKey === 'obby' || zoneKey === 'pier')) {
      w3d.inCar = false;
      document.getElementById('b3dHotCar').textContent = '🚗 เรียกรถ';
    }
    w3d.activeZone = zoneKey;
    ['b3dBossOverlay', 'b3dFishOverlay', 'b3dPetOverlay'].forEach(id => document.getElementById(id).classList.add('hidden'));
    const coords = {
      plaza: [0, 0.3, 4],
      forest: [-44, 0.3, -30],
      desert: [33, 0.3, -8],
      cafe: [0, 0.3, 25],
      obby: [44, 0.35, 24.5],
      pier: [2, 0.65, -66],
      island: [-42, 0.5, 26]
    };
    const [x, y, z] = coords[zoneKey] || coords.plaza;
    w3d.physY = y;
    w3d.avatar.position.set(x, y, z);
    w3d.vy = 0; w3d.onGround = true;
    if (w3d.inCar) w3d.car3d.position.set(x, 0.25, z);
    w3d.pet.position.set(x - 2, y + 1.5, z + 2);
    if (zoneKey === 'obby') {
      w3d.obbyFloor = 0;
      w3d.obbyCheckPt = { x: 44, y: 0.4, z: 24.5 };
    }
    playSfx3d('jump');
    refreshMissionBanner3d(true);
  }

  function speakCurrentMission3d(slow) {
    if (!w3d) return;
    if (w3d.activeZone === 'forest' && w3d.forestTarget) {
      speak3d('Find the ' + w3d.forestTarget.word + ' and bring it to the campfire!', slow);
    } else if (w3d.activeZone === 'desert' && w3d.eggTarget) {
      speak3d('Steal the ' + w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word + ' egg and run home!', slow);
    } else if (w3d.activeZone === 'cafe' && w3d.cafeOrder) {
      speak3d('Hello! Can I have ' + w3d.cafeOrder.word + ', please?', slow);
    } else if (w3d.activeZone === 'obby') {
      const oq = OBBY_QUESTIONS_3D[Math.min(OBBY_QUESTIONS_3D.length - 1, w3d.obbyFloor)];
      if (oq) speak3d(oq.speak, slow);
    } else if (w3d.activeZone === 'pier') {
      speak3d('Cast your fishing rod to catch ocean animals!', slow);
    } else if (w3d.activeZone === 'island') {
      speak3d('Battle the Crystal Boss with English skills!', slow);
    } else {
      speak3d('Welcome to Blox 3D Mega Open World! Drive the car or explore 6 zones!', slow);
    }
  }

  function refreshMissionBanner3d(autoSpeak) {
    if (!w3d) return;
    const tag = document.getElementById('b3dMissionTag');
    const txt = document.getElementById('b3dMissionText');
    const zEl = document.getElementById('b3dZoneName');
    const isPro = save3d && save3d.ageMode === 'pro';

    if (w3d.activeZone === 'forest') {
      zEl.textContent = '🏕️ ป่า 99 คืน (Night ' + save3d.nightNum + ')';
      if (w3d.carried && w3d.carried.kind === 'forest') {
        tag.textContent = '🔥 นำไอเทมไปเติมกองไฟ!';
        txt.textContent = 'วิ่งนำ ' + w3d.carried.spec.icon + ' ' + w3d.carried.spec.word.toUpperCase() + ' กลับไปเติมกองไฟตรงกลางป่า!';
      } else if (w3d.forestTarget) {
        const ft = w3d.forestTarget;
        tag.textContent = '🏕️ 99 คืนในป่า';
        txt.textContent = 'Find "' + ft.word.toUpperCase() + '"!' + (isPro ? '' : (' (' + ft.icon + ' ' + ft.th + ')'));
        if (autoSpeak) speak3d('Find the ' + ft.word + '!', false);
      }
    } else if (w3d.activeZone === 'desert') {
      zEl.textContent = '🥚 ลานขโมยไข่ (Steal An Egg)';
      if (w3d.carried && w3d.carried.kind === 'egg') {
        tag.textContent = '🏃 อุ้มไข่ข้ามสะพานกลับ Plaza!';
        txt.textContent = 'รีบวิ่งข้ามสะพานสีทองไปวางไข่ที่แท่นสีฟ้ากลางลาน Plaza!';
      } else if (w3d.eggTarget) {
        const eg = w3d.eggTarget;
        tag.textContent = '🥚 ขโมยไข่คำศัพท์';
        txt.textContent = 'Steal "' + eg.colorName + ' ' + eg.word + '" egg!' + (isPro ? '' : (' (' + eg.colorTh + ' ' + eg.icon + eg.wordTh + ')'));
        if (autoSpeak) speak3d('Steal the ' + eg.colorName + ' ' + eg.word + ' egg!', false);
      }
    } else if (w3d.activeZone === 'cafe') {
      zEl.textContent = '🍔 Blox Cafe 3D (เสิร์ฟ ' + save3d.cafeServed + ')';
      if (w3d.carried && w3d.carried.kind === 'food') {
        tag.textContent = '🍽️ เดินเอาอาหารไปเสิร์ฟลูกค้า!';
        txt.textContent = 'ถือ ' + w3d.carried.spec.icon + ' ' + w3d.carried.spec.word + ' เดินไปหาลูกค้าหน้าร้านเลย!';
      } else if (w3d.cafeOrder) {
        const od = w3d.cafeOrder;
        tag.textContent = '🍔 ออเดอร์ลูกค้าคาเฟ่ 3D';
        txt.textContent = 'Customer: "I want ' + od.word + ', please!"' + (isPro ? '' : (' (' + od.icon + ' ' + od.th + ')'));
        if (autoSpeak) speak3d('Hello! I want ' + od.word + ', please!', false);
      }
    } else if (w3d.activeZone === 'obby') {
      const fIdx = Math.min(OBBY_QUESTIONS_3D.length - 1, w3d.obbyFloor);
      const oq = OBBY_QUESTIONS_3D[fIdx];
      zEl.textContent = '🌈 Sky Obby 3D (ชั้น ' + (w3d.obbyFloor + 1) + '/8)';
      if (w3d.obbyFloor >= OBBY_QUESTIONS_3D.length) {
        tag.textContent = '🏆 ถึงยอดหอคอยแล้ว!';
        txt.textContent = 'กระโดดขึ้นแท่นสีทองไปเปิดหีบสมบัติยักษ์เลย!';
      } else {
        tag.textContent = '🌈 ชั้นที่ ' + (w3d.obbyFloor + 1) + '/8 • กระโดดลงแท่นที่ถูก!';
        txt.textContent = oq.prompt + (isPro ? '' : (' — ' + oq.th));
        if (autoSpeak) speak3d(oq.speak, false);
      }
    } else if (w3d.activeZone === 'pier') {
      zEl.textContent = '🎣 ท่าเรือตกปลา 3D (ตกได้ ' + save3d.fishCaught + ')';
      tag.textContent = '🎣 Harbor Pier Fishing';
      txt.textContent = w3d.fishState === 'bite'
        ? '🐟 ปลาติดเบ็ดแล้ว!! รีบกดปุ่ม "🎣 ดึงเบ็ดเลย!"'
        : (w3d.fishState === 'waiting' ? '🌊 รอทุ่นกระตุกแป๊บเดียวนะ...' : 'เดินไปที่ปลายสะพานไม้แล้วกดปุ่ม "🎣 เหวี่ยงเบ็ด!"');
      if (autoSpeak && w3d.fishState === 'idle') speak3d('Cast your fishing rod!', false);
    } else if (w3d.activeZone === 'island') {
      zEl.textContent = '🍉 เกาะบอส Blox Fruits 3D';
      tag.textContent = '⚔️ ปราบบอสคริสตัล';
      txt.textContent = 'เดินเข้าวงแหวนสีฟ้าแล้วกดปุ่ม "⚔️ สู้บอส 3D!" เพื่อปล่อยพลัง!';
      if (autoSpeak) speak3d('Battle the Crystal Boss!', false);
    } else {
      zEl.textContent = '🏠 ลานกลาง Blox Plaza';
      tag.textContent = '🌍 MEGA OPEN WORLD (6 โซน)';
      txt.textContent = w3d.carried && w3d.carried.kind === 'egg'
        ? '🥚 เดินไปที่แท่นวงกลมสีฟ้ากลางลานเพื่อฟักไข่เลย!'
        : 'กด 🚗 ขับรถเก็บเหรียญ A–Z, แวะ 🐾 โรงนาเปลี่ยนสัตว์เลี้ยง หรือวาร์ปไป 6 โซนด้านบน!';
    }
  }

  function updateHudStats3d() {
    const el = document.getElementById('b3dStatsChip');
    if (el && save3d) {
      el.textContent = '🏕️' + save3d.nightNum + ' 🥚' + save3d.eggsHatched + ' 🍔' + save3d.cafeServed + ' 🎣' + save3d.fishCaught + ' 🍉' + save3d.bossesDefeated;
    }
  }

  // ==================== CONTEXT ACTION BUTTON HANDLER ====================
  function handleContextAction3d() {
    if (!w3d || !w3d.ctxAction) return;
    if (w3d.ctxAction === 'boss') openBossBattleOverlay3d();
    else if (w3d.ctxAction === 'car_in' || w3d.ctxAction === 'car_out') summonOrToggleCar3d();
    else if (w3d.ctxAction === 'barn') openPetBarnModal3d();
    else if (w3d.ctxAction === 'fish_cast') castFishingLine3d();
    else if (w3d.ctxAction === 'fish_reel') reelInFish3d();
    else if (w3d.ctxAction === 'horn') honkCarHorn3d();
  }

  // ==================== ZONE 6: HARBOR FISHING LOGIC ====================
  function castFishingLine3d() {
    if (!w3d || w3d.fishState !== 'idle') return;
    w3d.fishState = 'waiting';
    w3d.fishBiteAt = w3d.elapsed + 1.6 + Math.random() * 1.4;
    w3d.bobber.visible = true;
    w3d.bobber.position.set(2 + (Math.random() - 0.5) * 3, -0.55, -81.5);
    playSfx3d('splash');
    spawn3dBurst(w3d.bobber.position.clone(), 0x38bdf8);
    showBanner3d('🎣 เหวี่ยงเบ็ดลงทะเลแล้ว... รอปลากินเหยื่อ!', 'bg-cyan-400 text-slate-950');
    refreshMissionBanner3d(false);
  }

  function reelInFish3d() {
    if (!w3d || w3d.fishState !== 'bite') return;
    w3d.fishState = 'quiz';
    w3d.bobber.visible = false;
    const spec = FISH_CATALOG_3D[Math.floor(Math.random() * FISH_CATALOG_3D.length)];
    w3d.fishCaughtSpec = spec;
    if (w3d.fishMesh) w3d.scene.remove(w3d.fishMesh);
    w3d.fishMesh = buildSeaCreature3D(spec);
    w3d.fishMesh.position.set(w3d.avatar.position.x, w3d.avatar.position.y + 3.2, w3d.avatar.position.z - 3.5);
    w3d.scene.add(w3d.fishMesh);

    playSfx3d('hatch');
    spawn3dBurst(w3d.fishMesh.position.clone(), spec.color);
    speak3d('You caught a ' + spec.word + '!', save3d.ageMode === 'toddler');

    if (save3d.ageMode === 'toddler') {
      save3d.fishCaught++;
      persistSave3d();
      showBanner3d('💖 ตกได้ ' + spec.icon + ' ' + spec.word + ' (' + spec.th + ')! +' + spec.gold + ' Gold!', 'bg-yellow-300 text-slate-950');
      syncRewards3d(25, spec.gold, [], '');
      progressPetQuest3d('fish');
      setTimeout(() => {
        if (w3d) { w3d.fishState = 'idle'; if (w3d.fishMesh) { w3d.scene.remove(w3d.fishMesh); w3d.fishMesh = null; } }
      }, 1800);
      return;
    }

    // Show 3-Choice English -> Thai Fish Quiz!
    document.getElementById('b3dFishRarity').textContent = '🎣 [' + spec.rare + '] ตกได้สัตว์ทะเล 3D!';
    document.getElementById('b3dFishTitle').textContent = spec.icon + ' ' + spec.word;
    document.getElementById('b3dFishHint').textContent = 'เลือกคำแปลภาษาไทยที่ถูกต้องเพื่อรับ +' + spec.gold + ' Gold!';
    const opts = _shuffle([spec.th, ...spec.d.slice(0, 2)]);
    const box = document.getElementById('b3dFishChoices');
    box.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'py-2.5 px-2 rounded-xl bg-sky-600 hover:bg-amber-400 hover:text-slate-950 font-extrabold text-white text-xs transition';
      btn.textContent = opt;
      btn.onclick = async () => {
        if (opt === spec.th) {
          save3d.fishCaught++;
          persistSave3d();
          playSfx3d('hatch');
          document.getElementById('b3dFishOverlay').classList.add('hidden');
          showBanner3d('🎣 เก่งมาก! ' + spec.word + ' = ' + spec.th + ' (+' + spec.gold + ' Gold)', 'bg-emerald-400 text-slate-950');
          await syncRewards3d(30, spec.gold, [], '');
          progressPetQuest3d('fish');
          if (w3d) { w3d.fishState = 'idle'; if (w3d.fishMesh) { w3d.scene.remove(w3d.fishMesh); w3d.fishMesh = null; } refreshMissionBanner3d(false); }
        } else {
          playSfx3d('oof');
          btn.disabled = true; btn.classList.add('opacity-35');
          speak3d(spec.word, true);
        }
      };
      box.appendChild(btn);
    });
    document.getElementById('b3dFishOverlay').classList.remove('hidden');
  }

  // ==================== ZONE 3: BLOX FRUITS 3D BOSS BATTLE ====================
  function openBossBattleOverlay3d() {
    if (!w3d) return;
    document.getElementById('b3dBossOverlay').classList.remove('hidden');
    loadNextBossQ3d();
  }

  function loadNextBossQ3d() {
    if (!w3d) return;
    const q = w3d.bossWords[w3d.bossWordIdx % w3d.bossWords.length];
    w3d.bossWordIdx++;
    w3d.bossQ = q;
    const opts = _shuffle([q.meaning, ...q.d.slice(0, 2)]);

    document.getElementById('b3dBossQ').textContent = q.word.toUpperCase();
    document.getElementById('b3dBossMsg').textContent = 'Boss HP: ' + w3d.bossHp + '/' + w3d.bossMaxHp + ' — เลือกคำแปลหรือกดพูดใส่ไมค์โจมตี x2!';
    document.getElementById('b3dBossSpeak').onclick = () => speak3d(q.word, true);
    document.getElementById('b3dBossVoice').onclick = () => {
      listenVoice3d(
        q.word,
        (ok, heard) => {
          if (ok) castFruitSkill3d(true, '🎙️ VOICE CRIT ("' + heard + '")');
          else document.getElementById('b3dBossMsg').textContent = '🎙️ ได้ยิน "' + heard + '" ลองพูด "' + q.word + '" หรือกดเลือกคำแปลได้เลย!';
        },
        (m) => { document.getElementById('b3dBossMsg').textContent = m; }
      );
    };

    const box = document.getElementById('b3dBossChoices');
    box.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'py-2.5 px-2 rounded-xl bg-indigo-600 hover:bg-amber-400 hover:text-slate-950 font-extrabold text-white text-xs transition';
      btn.textContent = opt;
      btn.onclick = () => {
        if (opt === q.meaning) castFruitSkill3d(false, '✅ ' + q.word + ' = ' + q.meaning);
        else { playSfx3d('oof'); btn.disabled = true; btn.classList.add('opacity-35'); }
      };
      box.appendChild(btn);
    });
    speak3d(q.word, false);
  }

  function spawn3dSkillVfx(fromPos, toPos, colorHex) {
    if (!w3d) return;
    const T = w3d.THREE;
    const orb = new T.Mesh(new T.SphereGeometry(0.9, 10, 10), new T.MeshBasicMaterial({ color: colorHex }));
    orb.position.copy(fromPos); orb.position.y += 1.8;
    w3d.scene.add(orb);
    w3d.vfx.push({ kind: 'proj', mesh: orb, start: orb.position.clone(), end: toPos.clone().add(new T.Vector3(0, 3.2, 0)), t: 0, color: colorHex });
  }

  function spawn3dBurst(pos, colorHex) {
    if (!w3d) return;
    const T = w3d.THREE;
    for (let i = 0; i < 14; i++) {
      const p = new T.Mesh(new T.BoxGeometry(0.55, 0.55, 0.55), new T.MeshBasicMaterial({ color: colorHex }));
      p.position.copy(pos);
      w3d.scene.add(p);
      w3d.vfx.push({ kind: 'part', mesh: p, vx: (Math.random() - 0.5) * 14, vy: 4 + Math.random() * 9, vz: (Math.random() - 0.5) * 14, life: 0.75 });
    }
  }

  async function castFruitSkill3d(isVoiceCrit, label) {
    if (!w3d) return;
    const fr = FRUITS_3D[save3d.fruitIdx || 0] || FRUITS_3D[0];
    const dmg = isVoiceCrit ? Math.round(fr.dmg * 1.8) : fr.dmg;
    w3d.bossHp = Math.max(0, w3d.bossHp - dmg);
    w3d.bossShake = 0.45;
    playSfx3d('blast');
    spawn3dSkillVfx(w3d.avatar.position, w3d.boss3d.position, fr.color);
    showBanner3d(fr.icon + ' -' + dmg + ' HP! ' + label, 'bg-amber-400 text-slate-950');

    const srs = (w3d.bossQ && w3d.bossQ.fromSheet) ? [{ id: w3d.bossQ.id, type: 'vocab', isCorrect: true }] : [];
    if (w3d.bossHp <= 0) {
      save3d.bossesDefeated = (save3d.bossesDefeated || 0) + 1;
      persistSave3d();
      playSfx3d('hatch');
      spawn3dBurst(w3d.boss3d.position.clone().add(new w3d.THREE.Vector3(0, 3, 0)), 0xfacc15);
      speak3d('Victory! You defeated the Island Boss!', false);
      showBanner3d('🏆 ปราบบอสเกาะ 3D สำเร็จ! +80 Gold +90 XP!', 'bg-emerald-400 text-slate-950');
      document.getElementById('b3dBossOverlay').classList.add('hidden');
      await syncRewards3d(90, 80, srs, '🍉 ปราบบอสเกาะ Blox Fruits 3D สำเร็จ!');
      setTimeout(() => { if (w3d) w3d.bossHp = w3d.bossMaxHp; }, 1600);
    } else {
      if (srs.length) syncRewards3d(15, 10, srs, '');
      setTimeout(loadNextBossQ3d, 700);
    }
  }

  // ==================== GROUND HEIGHT & 3D OBBY COLLISION ====================
  function getSurfaceSupport3d(x, z, curY) {
    let bestY = 0.25;
    let landedObby = null;

    // Pier deck extends over ocean (x in [-2.5..6.5], z in [-78..-55])
    if (x >= -2.4 && x <= 6.4 && z <= -55 && z >= -78) {
      bestY = 0.65;
    }

    // Check 3D Sky Obby Platforms!
    for (let i = 0; i < w3d.obbyPlatforms.length; i++) {
      const p = w3d.obbyPlatforms[i];
      if (Math.abs(x - p.x) <= p.w * 0.54 && Math.abs(z - p.z) <= p.d * 0.56) {
        if (curY >= p.y - 0.9 && p.y > bestY) {
          bestY = p.y;
          landedObby = p;
        }
      }
    }
    return { groundY: bestY, landedObby };
  }

  // ==================== MAIN 60FPS 3D LOOP ====================
  function loop3d(ts) {
    if (!w3d || !w3d.running) return;
    const dt = Math.min(0.05, Math.max(0.005, (ts - w3d.lastTs) / 1000));
    w3d.lastTs = ts;
    w3d.elapsed += dt;

    w3d.resizeTick = (w3d.resizeTick + 1) % 12;
    if (w3d.resizeTick === 0) resize3dViewport();
    updateMegaWorld3d(dt);
    updateFloatingLabels3d();
    w3d.renderer.render(w3d.scene, w3d.camera);

    w3d.rafId = requestAnimationFrame(loop3d);
  }

  function updateMegaWorld3d(dt) {
    const T = w3d.THREE;
    if (w3d.boostTimer > 0) w3d.boostTimer = Math.max(0, w3d.boostTimer - dt);
    if (w3d.bossShake > 0) w3d.bossShake = Math.max(0, w3d.bossShake - dt);
    if (w3d.obbyBounceCd > 0) w3d.obbyBounceCd = Math.max(0, w3d.obbyBounceCd - dt);

    if (keys3d['q']) w3d.camYaw += 2.1 * dt;
    if (keys3d['e']) w3d.camYaw -= 2.1 * dt;

    // 1. Movement (Walk vs Drive 3D Car!)
    let inX = joy3d.dx, inZ = joy3d.dy;
    if (keys3d['w'] || keys3d['arrowup']) inZ -= 1;
    if (keys3d['s'] || keys3d['arrowdown']) inZ += 1;
    if (keys3d['a'] || keys3d['arrowleft']) inX -= 1;
    if (keys3d['d'] || keys3d['arrowright']) inX += 1;

    const mag = Math.hypot(inX, inZ);
    const baseSpd = w3d.inCar ? 24.5 : 14.0;
    const moveSpd = w3d.boostTimer > 0 ? baseSpd * 1.48 : baseSpd;

    if (mag > 0.08) {
      const nx = inX / Math.max(1, mag), nz = inZ / Math.max(1, mag);
      const sinY = Math.sin(w3d.camYaw), cosY = Math.cos(w3d.camYaw);
      const wx = nx * cosY + nz * sinY;
      const wz = -nx * sinY + nz * cosY;

      let nextX = Math.max(-62, Math.min(62, w3d.avatar.position.x + wx * moveSpd * dt));
      let nextZ = Math.max(-77, Math.min(64, w3d.avatar.position.z + wz * moveSpd * dt));
      // Keep on pier if north of -64
      if (nextZ < -64) {
        if (nextX < -1.8 || nextX > 5.8) nextZ = -64;
      }
      w3d.avatar.position.x = nextX;
      w3d.avatar.position.z = nextZ;
      w3d.avatar.rotation.y = Math.atan2(wx, wz);

      if (w3d.inCar) {
        w3d.car3d.userData.wheels.forEach(wh => { wh.rotation.x += dt * 14; });
        w3d.avatar.userData.legL.rotation.x = -1.2;
        w3d.avatar.userData.legR.rotation.x = -1.2;
        w3d.avatar.userData.armL.rotation.x = -1.1;
        w3d.avatar.userData.armR.rotation.x = -1.1;
      } else {
        w3d.walkCycle += dt * (w3d.boostTimer > 0 ? 16 : 10);
        const sw = Math.sin(w3d.walkCycle) * 0.72;
        w3d.avatar.userData.legL.rotation.x = sw;
        w3d.avatar.userData.legR.rotation.x = -sw;
        if (w3d.carried) {
          w3d.avatar.userData.armL.rotation.x = -2.8;
          w3d.avatar.userData.armR.rotation.x = -2.8;
        } else {
          w3d.avatar.userData.armL.rotation.x = -sw * 0.85;
          w3d.avatar.userData.armR.rotation.x = sw * 0.85;
        }
      }

      // Road Jump Ramp auto-launch when driving!
      if (w3d.inCar && w3d.onGround) {
        const onRamp1 = Math.abs(nextX - 14) < 2.6 && Math.abs(nextZ - 8) < 2.8;
        const onRamp2 = Math.abs(nextX - (-16)) < 2.6 && Math.abs(nextZ - (-2)) < 2.8;
        if (onRamp1 || onRamp2) {
          w3d.vy = 13.0; w3d.onGround = false; playSfx3d('boost');
        }
      }

      if (w3d.boostTimer > 0 && Math.random() < 0.45) {
        const sm = new T.Mesh(new T.BoxGeometry(0.45, 0.45, 0.45), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.75 }));
        sm.position.set(w3d.avatar.position.x, w3d.avatar.position.y + 0.4, w3d.avatar.position.z);
        w3d.scene.add(sm);
        w3d.vfx.push({ kind: 'part', mesh: sm, vx: 0, vy: 1.5, vz: 0, life: 0.35 });
      }
    } else if (!w3d.inCar) {
      w3d.avatar.userData.legL.rotation.x *= 0.85;
      w3d.avatar.userData.legR.rotation.x *= 0.85;
      if (!w3d.carried) {
        w3d.avatar.userData.armL.rotation.x *= 0.85;
        w3d.avatar.userData.armR.rotation.x *= 0.85;
      }
    }

    // 2. Gravity + 3D Platform Landing (Real 3D Sky Obby Physics!)
    const prevY = w3d.physY;
    w3d.vy -= 32 * dt;
    w3d.physY += w3d.vy * dt;
    const supp = getSurfaceSupport3d(w3d.avatar.position.x, w3d.avatar.position.z, prevY);
    if (w3d.physY <= supp.groundY) {
      w3d.physY = supp.groundY;
      w3d.vy = 0;
      w3d.onGround = true;

      if (supp.landedObby && w3d.obbyBounceCd <= 0) {
        handleObbyStep3d(supp.landedObby);
      }
    }

    // Sync Avatar & Car Visual Heights cleanly (no jump drift!)
    if (w3d.inCar) {
      w3d.car3d.position.set(w3d.avatar.position.x, w3d.physY, w3d.avatar.position.z);
      w3d.car3d.rotation.y = w3d.avatar.rotation.y;
      w3d.avatar.position.y = w3d.physY + 0.55;
    } else {
      w3d.avatar.position.y = w3d.physY;
    }

    const px = w3d.avatar.position.x, pz = w3d.avatar.position.z;

    // 3. Companion Pet Follows Smoothly (+ Rainbow shimmer if Cat!)
    const desX = px - Math.sin(w3d.avatar.rotation.y) * 2.6 - Math.cos(w3d.avatar.rotation.y) * 1.5;
    const desZ = pz - Math.cos(w3d.avatar.rotation.y) * 2.6 + Math.sin(w3d.avatar.rotation.y) * 1.5;
    w3d.pet.position.x += (desX - w3d.pet.position.x) * Math.min(1, dt * 5);
    w3d.pet.position.z += (desZ - w3d.pet.position.z) * Math.min(1, dt * 5);
    w3d.pet.position.y = w3d.avatar.position.y + 1.45 + Math.sin(w3d.elapsed * 5) * 0.35;
    w3d.pet.rotation.y = w3d.avatar.rotation.y;
    if (w3d.pet.userData.wingL) {
      const fl = Math.sin(w3d.elapsed * 14) * 0.45;
      w3d.pet.userData.wingL.rotation.z = fl;
      w3d.pet.userData.wingR.rotation.z = -fl;
    }
    if (w3d.pet.userData.petType === 'cat') {
      w3d.pet.userData.bodyMat.color.setHSL((w3d.elapsed * 0.2) % 1, 0.78, 0.7);
    }

    // 4. Third-Person Chase Camera (auto-adapts framing for short iPhone landscape so full body stays centered!)
    const shortLand = !!w3d.isShortLandscape;
    const camDist = w3d.inCar ? (shortLand ? 15.2 : 13.5) : (shortLand ? 13.2 : 11.5);
    const camH = w3d.inCar ? (shortLand ? 5.6 : 6.6) : (shortLand ? 4.9 : 6.0);
    const lookY = shortLand ? 1.55 : 2.1;
    const tCamX = px + Math.sin(w3d.camYaw) * camDist;
    const tCamZ = pz + Math.cos(w3d.camYaw) * camDist;
    w3d.camera.position.x += (tCamX - w3d.camera.position.x) * Math.min(1, dt * 8);
    w3d.camera.position.z += (tCamZ - w3d.camera.position.z) * Math.min(1, dt * 8);
    w3d.camera.position.y += (w3d.avatar.position.y + camH - w3d.camera.position.y) * Math.min(1, dt * 8);
    w3d.camera.lookAt(px, w3d.avatar.position.y + lookY, pz);

    // 5. Auto Zone Detection (All 6 Zones + Plaza!)
    let det = 'plaza';
    if (px < -18 && pz < -12) det = 'forest';
    else if (px > 24 && pz < 18) det = 'desert';
    else if (px < -18 && pz > 16) det = 'island';
    else if (Math.abs(px) <= 18 && pz > 21) det = 'cafe';
    else if (px > 24 && pz >= 18) det = 'obby';
    else if (pz < -52 && Math.abs(px - 2) < 12) det = 'pier';

    if (det !== w3d.activeZone) {
      w3d.activeZone = det;
      refreshMissionBanner3d(false);
    }
    const targetSky = det === 'forest' ? new T.Color(0x1e293b) : new T.Color(0x60a5fa);
    w3d.scene.background.lerp(targetSky, Math.min(1, dt * 2.5));
    w3d.scene.fog.color.lerp(targetSky, Math.min(1, dt * 2.5));

    // 6. Road A-Z Alphabet Coins Collision
    w3d.abcCoins.forEach(c => {
      if (c.cooldown > 0) {
        c.cooldown -= dt;
        c.mesh.visible = c.cooldown <= 0;
        return;
      }
      c.mesh.rotation.y += dt * 2.5;
      if (Math.hypot(px - c.spec.x, pz - c.spec.z) < (w3d.inCar ? 2.8 : 2.0)) {
        c.cooldown = 12;
        c.mesh.visible = false;
        playSfx3d('pickup');
        spawn3dBurst(c.mesh.position.clone(), 0xfacc15);
        speak3d(c.spec.l + '! ' + c.spec.w + '!', save3d.ageMode === 'toddler');
        showBanner3d('🪙 ' + c.spec.l + ' — ' + c.spec.w.toUpperCase() + '! (+5 Gold)', 'bg-yellow-300 text-slate-950');
        syncRewards3d(5, 5, [], '');
      }
    });

    // 7. Zone 1 (Forest Campfire & Pickups)
    const fSc = 1 + Math.sin(w3d.elapsed * 14) * 0.14;
    w3d.flameOuter.scale.set(fSc, 1 + Math.cos(w3d.elapsed * 11) * 0.18, fSc);
    w3d.flameInner.scale.set(fSc, fSc, fSc);
    w3d.campLight.intensity = 2.0 + Math.sin(w3d.elapsed * 18) * 0.45;

    w3d.forestPickups.forEach(p => {
      if (p.taken) return;
      p.mesh.rotation.y += dt * 1.8;
      if (Math.hypot(px - p.mesh.position.x, pz - p.mesh.position.z) < 2.4 && !w3d.carried) {
        if (w3d.forestTarget && p.spec.id === w3d.forestTarget.id) {
          p.taken = true; w3d.scene.remove(p.mesh);
          const cm = createForestPickupMesh(T, p.spec); cm.scale.setScalar(0.75);
          setCarried3d('forest', p.spec, cm, '🎒 ' + p.spec.icon + ' ' + p.spec.word);
          playSfx3d('pickup');
          speak3d(p.spec.word + '! Bring it to the campfire!', false);
          showBanner3d('🪵 เก็บ ' + p.spec.word.toUpperCase() + ' แล้ว! รีบวิ่งไปเติมกองไฟ!', 'bg-emerald-400 text-slate-950');
          refreshMissionBanner3d(false);
        } else if (save3d.ageMode === 'toddler') {
          p.taken = true; w3d.scene.remove(p.mesh);
          playSfx3d('pickup'); spawn3dBurst(p.mesh.position.clone(), p.spec.color);
          speak3d(p.spec.word + '!', true);
          showBanner3d('💖 ' + p.spec.icon + ' ' + p.spec.word.toUpperCase() + ' (' + p.spec.th + ')', 'bg-pink-400 text-slate-950');
          if (w3d.forestPickups.every(x => x.taken)) setTimeout(spawnForestMission3d, 900);
        } else {
          playSfx3d('oof'); p.mesh.position.x += (p.mesh.position.x - px) * 0.35;
          showBanner3d('💡 นี่คือ ' + p.spec.word.toUpperCase() + ' — ลองหา "' + w3d.forestTarget.word.toUpperCase() + '" นะ!', 'bg-amber-400 text-slate-950');
          speak3d(w3d.forestTarget.word, true);
        }
      }
    });
    if (w3d.carried && w3d.carried.kind === 'forest' && Math.hypot(px - (-44), pz - (-38)) < 4.4) {
      clearCarried3d();
      save3d.nightNum++; save3d.campLevel = Math.min(10, 1 + Math.floor(save3d.nightNum / 2)); persistSave3d();
      playSfx3d('fire'); spawn3dBurst(new T.Vector3(-44, 2.2, -38), 0xf97316);
      speak3d('Awesome! Campfire upgraded! Night ' + save3d.nightNum + '!', false);
      showBanner3d('🔥 เติมไฟสำเร็จ! ผ่านคืนที่ ' + (save3d.nightNum - 1) + ' (+30 Gold)', 'bg-amber-400 text-slate-950');
      syncRewards3d(35, 30, [], '');
      spawnForestMission3d();
    }

    // 8. Zone 2 (Egg Desert & Guard)
    w3d.guard.position.x = 46 + Math.sin(w3d.elapsed * 1.1) * 7.5;
    w3d.guard.position.z = -8 + Math.cos(w3d.elapsed * 0.9) * 8.5;
    w3d.guard.rotation.y = Math.atan2(Math.cos(w3d.elapsed * 1.1), -Math.sin(w3d.elapsed * 0.9));
    if (w3d.carried && w3d.carried.kind === 'egg' && Math.hypot(px - w3d.guard.position.x, pz - w3d.guard.position.z) < 2.2) {
      playSfx3d('oof'); showBanner3d('😆 ผู้คุมจับได้! รีบกด ⚡ วิ่งไว หนีข้ามสะพานนะ!', 'bg-rose-500 text-white');
      w3d.avatar.position.x -= 4;
    }

    w3d.desertEggs.forEach(e => {
      if (e.taken) return;
      e.mesh.rotation.y += dt * 1.4;
      if (Math.hypot(px - e.mesh.position.x, pz - e.mesh.position.z) < 2.5 && !w3d.carried) {
        if (w3d.eggTarget && e.spec.word === w3d.eggTarget.word && e.spec.colorName === w3d.eggTarget.colorName) {
          e.taken = true; w3d.scene.remove(e.mesh);
          const ce = createEgg3DMesh(T, e.spec); ce.scale.setScalar(0.66); ce.position.y = -0.3;
          setCarried3d('egg', e.spec, ce, '🥚 ' + e.spec.colorName + ' ' + e.spec.word);
          playSfx3d('pickup'); w3d.boostTimer = 3.2;
          speak3d('Run! Bring the ' + e.spec.colorName + ' ' + e.spec.word + ' egg home!', false);
          showBanner3d('🥚 ขโมยไข่สำเร็จ! รีบข้ามสะพานกลับ Plaza!', 'bg-cyan-400 text-slate-950');
          refreshMissionBanner3d(false);
        } else if (save3d.ageMode === 'toddler') {
          e.taken = true; w3d.scene.remove(e.mesh);
          playSfx3d('hatch'); spawn3dBurst(e.mesh.position.clone(), e.spec.hex);
          w3d.pet.userData.bodyMat.color.setHex(e.spec.hex);
          speak3d(e.spec.colorName + ' ' + e.spec.word + '!', true);
          showBanner3d('💖 ' + e.spec.icon + ' ' + e.spec.colorName + ' ' + e.spec.word + '!', 'bg-yellow-300 text-slate-950');
          if (w3d.desertEggs.every(x => x.taken)) setTimeout(spawnDesertEggs3d, 900);
        } else {
          playSfx3d('oof'); e.mesh.position.z += (e.mesh.position.z - pz) * 0.25;
          showBanner3d('💡 นี่ไข่ ' + e.spec.colorName + ' ' + e.spec.word + ' — หาไข่ ' + w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word + ' นะ!', 'bg-amber-400 text-slate-950');
          speak3d(w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word, true);
        }
      }
    });
    if (w3d.carried && w3d.carried.kind === 'egg' && Math.hypot(px - 0, pz - (-5)) < 4.5) {
      const h = w3d.carried.spec;
      clearCarried3d();
      save3d.eggsHatched++; save3d.petColor = h.hex; persistSave3d();
      w3d.pet.userData.bodyMat.color.setHex(h.hex);
      playSfx3d('hatch'); spawn3dBurst(new T.Vector3(0, 2.2, -5), h.hex);
      speak3d('You hatched the ' + h.colorName + ' ' + h.word + ' pet!', false);
      showBanner3d('🎉 ฟักไข่ ' + h.icon + ' ' + h.colorName + ' ' + h.word + ' สำเร็จ! (+45 Gold)', 'bg-yellow-300 text-slate-950');
      syncRewards3d(45, 45, [], '');
      spawnDesertEggs3d();
    }

    // 9. Zone 4 (Blox Cafe 3D Pickup & Serve!)
    w3d.cafeFoodMeshes.forEach(fm => {
      fm.mesh.rotation.y += dt * 1.4;
      if (!w3d.carried && Math.hypot(px - fm.spec.x, pz - (fm.spec.z - 1.5)) < 2.4) {
        if (w3d.cafeOrder && (fm.spec.id === w3d.cafeOrder.id || save3d.ageMode === 'toddler')) {
          const cf = buildFood3DMesh(fm.spec);
          setCarried3d('food', fm.spec, cf, '🍽️ ' + fm.spec.icon + ' ' + fm.spec.word);
          playSfx3d('pickup');
          speak3d(fm.spec.word + '! Serve the customer!', false);
          showBanner3d('🍽️ หยิบ ' + fm.spec.icon + ' ' + fm.spec.word + ' แล้ว! เอาไปเสิร์ฟลูกค้าเลย!', 'bg-pink-400 text-slate-950');
          refreshMissionBanner3d(false);
        } else {
          playSfx3d('oof');
          showBanner3d('💡 นั่นคือ ' + fm.spec.word + ' — ลูกค้าสั่ง "' + w3d.cafeOrder.word + '" นะ!', 'bg-amber-400 text-slate-950');
          speak3d(w3d.cafeOrder.word, true);
          w3d.avatar.position.z -= 1.8;
        }
      }
    });
    if (w3d.carried && w3d.carried.kind === 'food' && Math.hypot(px - 0, pz - 30.5) < 3.4) {
      const fd = w3d.carried.spec;
      clearCarried3d();
      save3d.cafeServed++; persistSave3d();
      playSfx3d('hatch'); spawn3dBurst(new T.Vector3(0, 2.6, 30.5), 0xf472b6);
      speak3d('Thank you! Delicious ' + fd.word + '!', false);
      showBanner3d('🍔 เสิร์ฟ ' + fd.word + ' สำเร็จ! ลูกค้าให้ทิป +35 Gold!', 'bg-emerald-400 text-slate-950');
      syncRewards3d(30, 35, [], '');
      progressPetQuest3d('cafe');
      nextCafeOrder3d(true);
    }

    // 10. Zone 5 (Sky Obby Chest Spin)
    w3d.chestGroup.rotation.y += dt * 1.5;

    // 11. Zone 6 (Harbor Fishing Bobber Bite!)
    if (w3d.fishState === 'waiting') {
      w3d.bobber.position.y = -0.55 + Math.sin(w3d.elapsed * 5) * 0.14;
      if (w3d.elapsed >= w3d.fishBiteAt) {
        w3d.fishState = 'bite';
        playSfx3d('splash');
        spawn3dBurst(w3d.bobber.position.clone(), 0x38bdf8);
        showBanner3d('🐟 ปลาติดเบ็ดแล้ว!! รีบกดปุ่ม "🎣 ดึงเบ็ดเลย!"', 'bg-yellow-300 text-slate-950');
        refreshMissionBanner3d(false);
      }
    } else if (w3d.fishState === 'bite') {
      w3d.bobber.position.y = -0.75 + Math.sin(w3d.elapsed * 26) * 0.26;
    }
    if (w3d.fishMesh) w3d.fishMesh.rotation.y += dt * 2.5;

    // 12. Zone 3 (Boss Animation)
    w3d.boss3d.position.y = 0.4 + Math.sin(w3d.elapsed * 2.5) * 0.25;
    w3d.boss3d.userData.core.rotation.y += dt * 3;
    w3d.boss3d.position.x = w3d.bossShake > 0 ? (-42 + (Math.random() - 0.5) * 0.9) : -42;

    // 13. Smart Context Action Button (Boss / Fishing / Pet Barn / Car / Horn!)
    const ctxBtn = document.getElementById('b3dCtxBtn');
    const dBoss = Math.hypot(px - (-42), pz - 38);
    const dCar = Math.hypot(px - w3d.car3d.position.x, pz - w3d.car3d.position.z);
    const dBarn = Math.hypot(px - (-10), pz - (-14));
    const onPierTip = (pz < -60 && Math.abs(px - 2) < 6);

    let nextCtx = null, ctxTxt = '';
    if (w3d.fishState === 'bite' && onPierTip) { nextCtx = 'fish_reel'; ctxTxt = '🐟 ดึงเบ็ดเลย!'; }
    else if (w3d.fishState === 'idle' && onPierTip) { nextCtx = 'fish_cast'; ctxTxt = '🎣 เหวี่ยงเบ็ด!'; }
    else if (dBoss < 16) { nextCtx = 'boss'; ctxTxt = '⚔️ สู้บอส 3D!'; }
    else if (dBarn < 6.5 && !w3d.inCar) { nextCtx = 'barn'; ctxTxt = '🐾 เปลี่ยนสัตว์เลี้ยง'; }
    else if (w3d.inCar) { nextCtx = 'horn'; ctxTxt = '📯 บีบแตรรถ!'; }
    else if (dCar < 5.5) { nextCtx = 'car_in'; ctxTxt = '🚗 ขับรถ 3D!'; }

    w3d.ctxAction = nextCtx;
    if (ctxBtn) {
      ctxBtn.classList.toggle('hidden', !nextCtx);
      if (nextCtx) ctxBtn.textContent = ctxTxt;
    }

    // 14. 3D Yellow Guide Arrow above Player
    let targetPt = null;
    if (w3d.carried && w3d.carried.kind === 'forest') targetPt = new T.Vector3(-44, 2, -38);
    else if (w3d.carried && w3d.carried.kind === 'egg') targetPt = new T.Vector3(0, 2, -5);
    else if (w3d.carried && w3d.carried.kind === 'food') targetPt = new T.Vector3(0, 2, 30.5);
    else if (w3d.activeZone === 'forest') {
      const f = w3d.forestPickups.find(x => !x.taken && w3d.forestTarget && x.spec.id === w3d.forestTarget.id);
      if (f) targetPt = f.mesh.position;
    } else if (w3d.activeZone === 'desert') {
      const e = w3d.desertEggs.find(x => !x.taken && w3d.eggTarget && x.spec.word === w3d.eggTarget.word);
      if (e) targetPt = e.mesh.position;
    } else if (w3d.activeZone === 'cafe' && w3d.cafeOrder) {
      targetPt = new T.Vector3(w3d.cafeOrder.x, 2, w3d.cafeOrder.z);
    } else if (w3d.activeZone === 'obby') {
      const nxt = w3d.obbyPlatforms.find(p => p.floor === w3d.obbyFloor && p.isRight) || w3d.obbyPlatforms.find(p => p.isSummit);
      if (nxt) targetPt = new T.Vector3(nxt.x, nxt.y + 1, nxt.z);
    } else if (w3d.activeZone === 'pier') {
      targetPt = new T.Vector3(2, 1.5, -75);
    } else if (w3d.activeZone === 'island') {
      targetPt = w3d.boss3d.position;
    }
    if (targetPt) {
      w3d.guideArrow.visible = true;
      w3d.guideArrow.position.set(px, w3d.avatar.position.y + 4.9 + Math.sin(w3d.elapsed * 6) * 0.2, pz);
      w3d.guideArrow.lookAt(targetPt.x, w3d.guideArrow.position.y, targetPt.z);
    } else {
      w3d.guideArrow.visible = false;
    }

    // 15. Update 3D VFX
    for (let i = w3d.vfx.length - 1; i >= 0; i--) {
      const v = w3d.vfx[i];
      if (v.kind === 'proj') {
        v.t += dt * 2.8;
        v.mesh.position.lerpVectors(v.start, v.end, Math.min(1, v.t));
        if (v.t >= 1) { spawn3dBurst(v.end, v.color); w3d.scene.remove(v.mesh); w3d.vfx.splice(i, 1); }
      } else {
        v.mesh.position.x += v.vx * dt; v.mesh.position.y += v.vy * dt; v.mesh.position.z += v.vz * dt;
        v.vy -= 18 * dt; v.life -= dt;
        v.mesh.scale.setScalar(Math.max(0.01, v.life * 1.3));
        if (v.life <= 0) { w3d.scene.remove(v.mesh); w3d.vfx.splice(i, 1); }
      }
    }
  }

  function handleObbyStep3d(plat) {
    if (!w3d) return;
    if (plat.isSummit) {
      w3d.obbyBounceCd = 2.0;
      save3d.obbyWins++; persistSave3d();
      playSfx3d('hatch');
      spawn3dBurst(new w3d.THREE.Vector3(44, w3d.summitY + 1.2, w3d.summitZ), 0xfacc15);
      speak3d('Amazing! You conquered the 3D Sky Obby Tower!', false);
      showBanner3d('🏆 พิชิตหอคอย Obby 3D สำเร็จ! +100 Gold +100 XP!', 'bg-yellow-300 text-slate-950');
      syncRewards3d(100, 100, [], '🌈 พิชิตหอคอย Sky Obby 3D สำเร็จ!');
      setTimeout(() => { if (w3d && w3d.activeZone === 'obby') warpToZone3d('obby'); }, 2200);
      return;
    }

    if (plat.floor < w3d.obbyFloor) return;
    if (plat.isRight || save3d.ageMode === 'toddler') {
      if (!plat.unlocked) {
        plat.unlocked = true;
        plat.mesh.material.emissive = new w3d.THREE.Color(0x22c55e);
        plat.mesh.material.emissiveIntensity = 0.35;
      }
      w3d.obbyFloor = Math.max(w3d.obbyFloor, plat.floor + 1);
      w3d.obbyCheckPt = { x: plat.x, y: plat.y + 0.2, z: plat.z };
      w3d.obbyBounceCd = 0.55;
      playSfx3d('pickup');
      spawn3dBurst(new w3d.THREE.Vector3(plat.x, plat.y + 0.5, plat.z), 0x4ade80);
      showBanner3d('✅ ผ่านชั้น ' + (plat.floor + 1) + '/8! กระโดดขึ้นชั้นต่อไปเลย!', 'bg-emerald-400 text-slate-950');
      refreshMissionBanner3d(true);
    } else {
      w3d.obbyBounceCd = 1.0;
      playSfx3d('oof');
      showBanner3d('😆 แท่นปลอม! เด้งกลับจุด Checkpoint ลองอีกข้างนะ!', 'bg-rose-500 text-white');
      w3d.physY = w3d.obbyCheckPt.y + 0.5;
      w3d.avatar.position.set(w3d.obbyCheckPt.x, w3d.physY, w3d.obbyCheckPt.z);
      w3d.vy = 5;
      speakCurrentMission3d(true);
    }
  }

  // ==================== 3D -> 2D FLOATING WORLD LABELS ====================
  function updateFloatingLabels3d() {
    const layer = document.getElementById('b3dLabelsLayer');
    if (!layer || !w3d) return;
    const W = layer.clientWidth, H = layer.clientHeight;
    const T = w3d.THREE;
    const items = [];

    const addLbl = (pos, text, cls) => {
      const v = pos.clone().project(w3d.camera);
      if (v.z > 1) return;
      const sx = (v.x * 0.5 + 0.5) * W;
      const sy = (-v.y * 0.5 + 0.5) * H;
      if (sx < -40 || sx > W + 40 || sy < 45 || sy > H - 30) return;
      items.push('<div style="position:absolute;left:' + sx.toFixed(0) + 'px;top:' + sy.toFixed(0) + 'px;transform:translate(-50%,-100%);" class="whitespace-nowrap px-2 py-0.5 rounded-lg text-[10px] font-extrabold shadow ' + cls + '">' + text + '</div>');
    };

    // Landmarks
    addLbl(new T.Vector3(-44, 4.2, -38), '🔥 CAMPFIRE Lv.' + save3d.campLevel, 'bg-orange-500/90 text-white');
    addLbl(new T.Vector3(0, 2.5, -5), '🥚 HOME HATCH PAD', 'bg-sky-500/90 text-white');
    addLbl(new T.Vector3(-10, 7.2, -14), '🐾 PET BARN', 'bg-pink-500/95 text-white');
    addLbl(new T.Vector3(-42, 9.2, 38), '👾 BOSS HP: ' + w3d.bossHp + '/' + w3d.bossMaxHp, 'bg-rose-600/95 text-white border border-yellow-300');
    addLbl(new T.Vector3(2, 3.0, -75), '🎣 FISHING PIER', 'bg-cyan-500/95 text-slate-950');
    if (!w3d.inCar) addLbl(new T.Vector3(w3d.car3d.position.x, 3.0, w3d.car3d.position.z), '🏎️ SUPERCAR 3D', 'bg-rose-500/90 text-white');

    // Zone-specific dynamic labels (keeps screen super crisp and uncluttered!)
    if (w3d.activeZone === 'forest') {
      w3d.forestPickups.forEach(p => {
        if (!p.taken) addLbl(new T.Vector3(p.mesh.position.x, 2.5, p.mesh.position.z), p.spec.icon + ' ' + p.spec.word.toUpperCase(), 'bg-slate-950/85 text-yellow-300 border border-white/40');
      });
    } else if (w3d.activeZone === 'desert') {
      w3d.desertEggs.forEach(e => {
        if (!e.taken) addLbl(new T.Vector3(e.mesh.position.x, 3.2, e.mesh.position.z), e.spec.icon + ' ' + e.spec.colorName + ' ' + e.spec.word, 'bg-slate-950/85 text-cyan-200 border border-yellow-300/60');
      });
    } else if (w3d.activeZone === 'cafe') {
      if (w3d.cafeOrder) addLbl(new T.Vector3(0, 4.3, 30.5), '💬 I want ' + w3d.cafeOrder.icon + ' ' + w3d.cafeOrder.word + '!', 'bg-white text-slate-900 border-2 border-pink-400');
      w3d.cafeFoodMeshes.forEach(fm => addLbl(new T.Vector3(fm.spec.x, 3.4, fm.spec.z), fm.spec.icon + ' ' + fm.spec.word, 'bg-slate-950/85 text-amber-300'));
    } else if (w3d.activeZone === 'obby') {
      w3d.obbyPlatforms.forEach(p => {
        if (p.isSummit || (p.floor >= w3d.obbyFloor && p.floor <= w3d.obbyFloor + 1)) {
          addLbl(new T.Vector3(p.x, p.y + 0.9, p.z), p.label, p.isSummit ? 'bg-yellow-300 text-slate-950' : 'bg-slate-950/85 text-white border border-white/50');
        }
      });
    } else {
      // Road ABC coins near player
      w3d.abcCoins.forEach(c => {
        if (c.cooldown <= 0 && Math.hypot(w3d.avatar.position.x - c.spec.x, w3d.avatar.position.z - c.spec.z) < 22) {
          addLbl(new T.Vector3(c.spec.x, 2.7, c.spec.z), c.spec.l + ' (' + c.spec.w + ')', 'bg-yellow-400/90 text-slate-950');
        }
      });
    }

    layer.innerHTML = items.join('');
  }

  // ==================== BOOTSTRAP ====================
  function bootstrap3d() {
    injectStyles3d();
    injectHome3dButton();
    injectBlox3dView();
    wrapShowView3d();
  }

  window.openBlox3D = openBlox3D;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap3d);
  } else {
    bootstrap3d();
  }
})();
