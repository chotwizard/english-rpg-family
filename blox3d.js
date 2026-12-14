/**
 * =====================================================================
 * BLOX3D OPEN WORLD ENGINE (blox3d.js v8.0)
 * True 3D WebGL Roblox-Style Open World built with Three.js
 * Drop-in module for English RPG Mastery - Family Edition (GitHub Pages)
 *
 * 3 Seamless Open-World Zones on One Map:
 *   1. Forest Camp (99 Nights in the Forest): Find English items & fuel campfire
 *   2. Egg Desert & Bridge (Steal An Egg + Adopt Me): Speed-boost steal matching egg & hatch at home
 *   3. Boss Island (Blox Fruits): 3D Elemental skills, vocab/grammar/voice attacks & 3D Boss HP
 * =====================================================================
 */
(function () {
  'use strict';
  const _shuffle = (arr) => (typeof shuffle === 'function' ? shuffle(arr) : arr.slice().sort(() => Math.random() - 0.5));

  const THREE_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
  ];

  // ==================== WORD & MISSION DATA ====================
  const FOREST_ITEMS = [
    { id: 'firewood', word: 'firewood', th: 'ฟืนไม้', icon: '🪵', color: 0x92400e, shape: 'log' },
    { id: 'apple', word: 'apple', th: 'แอปเปิล', icon: '🍎', color: 0xef4444, shape: 'sphere' },
    { id: 'lantern', word: 'lantern', th: 'ตะเกียงไฟ', icon: '🏮', color: 0xfacc15, shape: 'box' },
    { id: 'water', word: 'water', th: 'น้ำดื่ม', icon: '💧', color: 0x38bdf8, shape: 'cyl' },
    { id: 'mushroom', word: 'mushroom', th: 'เห็ดป่า', icon: '🍄', color: 0xf43f5e, shape: 'shroom' },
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

  const ZONE_CENTERS = {
    plaza: { x: 0, z: 0, label: '🏠 ลานกลาง Plaza' },
    forest: { x: -34, z: -26, label: '🏕️ ป่า 99 คืน' },
    desert: { x: 36, z: -2, label: '🥚 ลานขโมยไข่' },
    island: { x: -32, z: 30, label: '🍉 เกาะบอส 3D' }
  };

  // ==================== MODULE STATE ====================
  let threePromise = null;
  let w3d = null; // Live 3D engine instance
  let save3d = null;
  let activeMic3d = null;

  function getSaveKey3d() {
    const uid = (typeof activeUserId !== 'undefined' && activeUserId) ? activeUserId : 'guest';
    return 'blox3d_save_v8_' + uid;
  }

  function loadSave3d() {
    const def = {
      ageMode: (typeof isKidMode !== 'undefined' && isKidMode) ? 'kids' : 'pro',
      nightNum: 1,
      campLevel: 1,
      eggsHatched: 0,
      bossesDefeated: 0,
      fruitIdx: 0,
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

  // ==================== THREE.JS DYNAMIC LOADER ====================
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
        sc.onload = () => {
          if (window.THREE) resolve(window.THREE);
          else tryLoad();
        };
        sc.onerror = tryLoad;
        document.head.appendChild(sc);
      }
      tryLoad();
    });
    return threePromise;
  }

  // ==================== AUDIO & VOICE HELPERS ====================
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

  // ==================== PROCEDURAL ROBLOX STUD TEXTURE ====================
  function createStudTexture(hexColor, repeatX, repeatY) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const col = new T.Color(hexColor);
    const r = Math.round(col.r * 255), g = Math.round(col.g * 255), b = Math.round(col.b * 255);
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(0, 0, 64, 64);

    // Subtle tile grid border
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);

    // Classic Roblox circular stud bump
    const cx = 32, cy = 32;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.arc(cx + 2, cy + 3, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.arc(cx - 1, cy - 1, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgb(' + Math.min(255, r + 14) + ',' + Math.min(255, g + 14) + ',' + Math.min(255, b + 14) + ')';
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();

    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    return tex;
  }

  function createFaceTexture() {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 128, 128);
    // Cute Roblox smile face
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
    // Glowing goofy yellow eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(42, 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.arc(42, 50, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(86, 50, 6, 0, Math.PI * 2); ctx.fill();
    // Playful grin
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(34, 78, 60, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(40, 78, 10, 9);
    ctx.fillRect(58, 78, 12, 9);
    ctx.fillRect(78, 78, 10, 9);
    return new T.CanvasTexture(c);
  }

  // ==================== BUILD 3D CHARACTERS ====================
  function buildBlockyAvatar3D() {
    const T = window.THREE;
    const g = new T.Group();

    const matSkin = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const matFace = new T.MeshStandardMaterial({ map: createFaceTexture(), roughness: 0.35 });
    const matShirt = new T.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 });
    const matJeans = new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5 });
    const matShoe = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    const matCap = new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.5, roughness: 0.2 });

    // Torso
    const torso = new T.Mesh(new T.BoxGeometry(1.15, 1.25, 0.65), matShirt);
    torso.position.y = 1.65;
    torso.castShadow = true;
    g.add(torso);

    // Gold star emblem on chest (front = +Z)
    const star = new T.Mesh(new T.OctahedronGeometry(0.2, 0), matGold);
    star.position.set(0, 1.72, 0.36);
    star.scale.set(1, 1, 0.4);
    g.add(star);

    // Head (box with face on +Z)
    const headMats = [matSkin, matSkin, matSkin, matSkin, matFace, matSkin];
    const head = new T.Mesh(new T.BoxGeometry(0.86, 0.86, 0.86), headMats);
    head.position.y = 2.76;
    head.castShadow = true;
    g.add(head);

    // Red Cap
    const capTop = new T.Mesh(new T.BoxGeometry(0.92, 0.28, 0.92), matCap);
    capTop.position.set(0, 3.24, 0);
    g.add(capTop);
    const capBrim = new T.Mesh(new T.BoxGeometry(0.9, 0.1, 0.45), matCap);
    capBrim.position.set(0, 3.12, 0.52);
    g.add(capBrim);

    // Arms (pivoted at shoulder)
    const makeLimb = (w, h, d, mat, px, py) => {
      const piv = new T.Group();
      piv.position.set(px, py, 0);
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      mesh.position.y = -h / 2;
      mesh.castShadow = true;
      piv.add(mesh);
      g.add(piv);
      return piv;
    };

    const armL = makeLimb(0.42, 1.15, 0.45, matShirt, -0.82, 2.22);
    const armR = makeLimb(0.42, 1.15, 0.45, matShirt, 0.82, 2.22);
    // Yellow hands
    const handL = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin);
    handL.position.y = -1.16; armL.add(handL);
    const handR = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin);
    handR.position.y = -1.16; armR.add(handR);

    // Legs (pivoted at hip)
    const legL = makeLimb(0.48, 1.0, 0.5, matJeans, -0.3, 1.02);
    const legR = makeLimb(0.48, 1.0, 0.5, matJeans, 0.3, 1.02);
    const shoeL = new T.Mesh(new T.BoxGeometry(0.5, 0.24, 0.65), matShoe);
    shoeL.position.set(0, -0.95, 0.08); legL.add(shoeL);
    const shoeR = new T.Mesh(new T.BoxGeometry(0.5, 0.24, 0.65), matShoe);
    shoeR.position.set(0, -0.95, 0.08); legR.add(shoeR);

    // Carry mount above head (for stolen eggs / firewood!)
    const carrySlot = new T.Group();
    carrySlot.position.set(0, 4.1, 0);
    g.add(carrySlot);

    g.userData = { armL, armR, legL, legR, carrySlot };
    return g;
  }

  function buildCubePet3D(colorHex) {
    const T = window.THREE;
    const g = new T.Group();
    const matBody = new T.MeshStandardMaterial({ color: colorHex || 0xfacc15, metalness: 0.35, roughness: 0.25 });
    const matAccent = new T.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
    const matEye = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });

    const body = new T.Mesh(new T.BoxGeometry(1.1, 1.0, 1.1), matBody);
    body.castShadow = true;
    g.add(body);

    // Cute eyes on +Z
    const eyeL = new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.08), matEye);
    eyeL.position.set(-0.26, 0.06, 0.56); g.add(eyeL);
    const eyeR = new T.Mesh(new T.BoxGeometry(0.22, 0.26, 0.08), matEye);
    eyeR.position.set(0.26, 0.06, 0.56); g.add(eyeR);

    // Little horns / ears
    const hornL = new T.Mesh(new T.BoxGeometry(0.2, 0.32, 0.2), matAccent);
    hornL.position.set(-0.3, 0.65, 0.15); g.add(hornL);
    const hornR = new T.Mesh(new T.BoxGeometry(0.2, 0.32, 0.2), matAccent);
    hornR.position.set(0.3, 0.65, 0.15); g.add(hornR);

    // Flapping wings
    const wingL = new T.Mesh(new T.BoxGeometry(0.65, 0.12, 0.45), matAccent);
    wingL.position.set(-0.82, 0.12, -0.05); g.add(wingL);
    const wingR = new T.Mesh(new T.BoxGeometry(0.65, 0.12, 0.45), matAccent);
    wingR.position.set(0.82, 0.12, -0.05); g.add(wingR);

    g.userData = { wingL, wingR };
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

    const legL = new T.Mesh(new T.BoxGeometry(1.1, 2.0, 1.2), matPurple);
    legL.position.set(-0.85, 1.0, 0); g.add(legL);
    const legR = new T.Mesh(new T.BoxGeometry(1.1, 2.0, 1.2), matPurple);
    legR.position.set(0.85, 1.0, 0); g.add(legR);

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
    const eL = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.2), matEye);
    eL.position.set(-0.4, 2.0, 0.72); g.add(eL);
    const eR = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.2), matEye);
    eR.position.set(0.4, 2.0, 0.72); g.add(eR);
    return g;
  }

  // ==================== BUILD 3D OPEN WORLD SCENE ====================
  function buildOpenWorldScene(THREE) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x60a5fa);
    scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0068);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a2f, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
    sun.position.set(35, 58, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 160;
    const d = 62;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // 1. STUDDED GREEN MAIN BASEPLATE (Meadow + Plaza)
    const grassMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0x22c55e, 34, 34), roughness: 0.65 });
    const baseplate = new THREE.Mesh(new THREE.BoxGeometry(118, 2, 118), grassMat);
    baseplate.position.set(0, -1, 0);
    baseplate.receiveShadow = true;
    scene.add(baseplate);

    // Surrounding sparkling blocky ocean
    const oceanMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.22, metalness: 0.15 });
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.85;
    scene.add(ocean);

    // Central Colorful Plaza Walkway + Home Egg Hatch Pedestal (Adopt Me + Steal An Egg Base)
    const plazaMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0xe2e8f0, 8, 8), roughness: 0.5 });
    const plazaTile = new THREE.Mesh(new THREE.BoxGeometry(20, 0.25, 20), plazaMat);
    plazaTile.position.set(0, 0.12, 0);
    plazaTile.receiveShadow = true;
    scene.add(plazaTile);

    // Home Egg Hatch Pad (Glowing Rainbow Ring at 0, 0, -4)
    const homePadMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 });
    const homePad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.45, 8), homePadMat);
    homePad.position.set(0, 0.3, -4);
    scene.add(homePad);

    // Cute Brookhaven / Adopt Me pastel house near plaza
    const house = new THREE.Group();
    const wallM = new THREE.MeshStandardMaterial({ map: createStudTexture(0xf472b6, 3, 2), roughness: 0.5 });
    const roofM = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(9, 5.5, 7), wallM);
    hBody.position.y = 2.75; hBody.castShadow = true; house.add(hBody);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.2, 4), roofM);
    hRoof.position.y = 7.0; hRoof.rotation.y = Math.PI / 4; hRoof.castShadow = true; house.add(hRoof);
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    hDoor.position.set(0, 1.5, 3.55); house.add(hDoor);
    house.position.set(0, 0, -17);
    scene.add(house);

    // Adopt Me Style River + Arch Bridge heading East to Steal An Egg Desert
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.25, roughness: 0.18 });
    const river = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 118), riverMat);
    river.position.set(17, 0.02, 0);
    scene.add(river);

    const bridgeMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0xf59e0b, 4, 2), roughness: 0.45 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.55, 8.5), bridgeMat);
    bridge.position.set(17, 0.35, -2);
    bridge.receiveShadow = true;
    scene.add(bridge);
    // Bridge rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0xfef08a });
    [-4.1, 4.1].forEach(rz => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.9, 0.35), railMat);
      rail.position.set(17, 1.0, -2 + rz);
      scene.add(rail);
    });

    // ==================== ZONE 1: FOREST CAMP (99 NIGHTS STYLE, x:-34, z:-26) ====================
    const forestFloorMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0x166534, 14, 14), roughness: 0.8 });
    const forestPad = new THREE.Mesh(new THREE.BoxGeometry(42, 0.22, 42), forestFloorMat);
    forestPad.position.set(-34, 0.11, -26);
    forestPad.receiveShadow = true;
    scene.add(forestPad);

    // Blocky Pine Trees around Forest Zone
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });
    const treeCoords = [
      [-48, -38], [-42, -41], [-22, -40], [-18, -32], [-49, -24],
      [-47, -14], [-21, -15], [-30, -42], [-38, -11], [-44, -30]
    ];
    treeCoords.forEach(([tx, tz]) => {
      const tr = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), trunkMat);
      trunk.position.y = 1.8; trunk.castShadow = true; tr.add(trunk);
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 4.2), leafMat);
      l1.position.y = 4.2; l1.castShadow = true; tr.add(l1);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.0, 3.0), leafMat);
      l2.position.y = 6.0; l2.castShadow = true; tr.add(l2);
      const l3 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), leafMat);
      l3.position.y = 7.5; tr.add(l3);
      tr.position.set(tx, 0.2, tz);
      scene.add(tr);
    });

    // 3D Campfire at (-34, 0, -26)
    const campGroup = new THREE.Group();
    campGroup.position.set(-34, 0.2, -26);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.95), stoneMat);
      st.position.set(Math.cos(a) * 2.1, 0.3, Math.sin(a) * 2.1);
      campGroup.add(st);
    }
    const log1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.5), trunkMat);
    log1.position.y = 0.25; log1.rotation.y = 0.5; campGroup.add(log1);
    const log2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.5), trunkMat);
    log2.position.y = 0.35; log2.rotation.y = -0.8; campGroup.add(log2);

    const flameOuter = new THREE.Mesh(
      new THREE.ConeGeometry(1.2, 3.0, 5),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
    );
    flameOuter.position.y = 1.6; campGroup.add(flameOuter);
    const flameInner = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 2.0, 5),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    flameInner.position.y = 1.25; campGroup.add(flameInner);
    const campLight = new THREE.PointLight(0xfb923c, 2.2, 24);
    campLight.position.set(0, 2.8, 0);
    campGroup.add(campLight);
    scene.add(campGroup);

    // ==================== ZONE 2: EGG DESERT (STEAL AN EGG STYLE, x:+36, z:-2) ====================
    const sandMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0xfbbf24, 12, 12), roughness: 0.7 });
    const desertPad = new THREE.Mesh(new THREE.BoxGeometry(36, 0.24, 42), sandMat);
    desertPad.position.set(39, 0.12, -2);
    desertPad.receiveShadow = true;
    scene.add(desertPad);

    // Blocky Cacti in Desert
    const cacMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    [[28, -16], [50, -14], [48, 12], [29, 13]].forEach(([cx, cz]) => {
      const c = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.8, 1.0), cacMat);
      stem.position.y = 1.9; stem.castShadow = true; c.add(stem);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.8), cacMat);
      arm.position.set(0.9, 2.3, 0); c.add(arm);
      c.position.set(cx, 0.2, cz);
      scene.add(c);
    });

    // Guard Monster patrolling Egg Desert
    const guard = buildGuardMonster3D();
    guard.position.set(36, 0.2, -10);
    scene.add(guard);

    // ==================== ZONE 3: BLOX FRUITS BOSS ISLAND (x:-32, z:+30) ====================
    const islandMat = new THREE.MeshStandardMaterial({ map: createStudTexture(0x10b981, 10, 10), roughness: 0.55 });
    const arenaPad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.4, 34), islandMat);
    arenaPad.position.set(-32, 0.2, 30);
    arenaPad.receiveShadow = true;
    scene.add(arenaPad);

    // Glowing Battle Colosseum Ring
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(8.2, 9.2, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-32, 0.45, 30);
    scene.add(ring);

    // Stone Pillars around Arena
    const pilMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.5, 1.6), pilMat);
      pil.position.set(-32 + Math.cos(a) * 12.5, 2.9, 30 + Math.sin(a) * 12.5);
      pil.castShadow = true;
      scene.add(pil);
    }

    // 3D Crystal Boss at center of Boss Island
    const boss3d = buildBossMonster3D();
    boss3d.position.set(-32, 0.4, 30);
    scene.add(boss3d);

    // Chunky White Roblox Clouds floating high in the sky
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    for (let i = 0; i < 12; i++) {
      const cl = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(9, 2.2, 5), cloudMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(5, 2.0, 4), cloudMat);
      b2.position.set(2, 1.4, 0);
      cl.add(b1); cl.add(b2);
      cl.position.set(-60 + Math.random() * 120, 26 + Math.random() * 10, -60 + Math.random() * 120);
      scene.add(cl);
    }

    // 3D Floating Directional Guide Arrow above Player (points to current objective!)
    const guideArrow = new THREE.Group();
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.5, 1.25, 4),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    arrowCone.rotation.x = Math.PI / 2;
    guideArrow.add(arrowCone);
    scene.add(guideArrow);

    return {
      scene,
      sun,
      hemi,
      campGroup,
      flameOuter,
      flameInner,
      campLight,
      homePad,
      guard,
      boss3d,
      guideArrow
    };
  }

  // ==================== BUILD INTERACTIVE 3D PICKUPS & EGGS ====================
  function createForestPickupMesh(THREE, itemSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: itemSpec.color, emissive: itemSpec.color, emissiveIntensity: 0.22, roughness: 0.3 });
    let mesh;
    if (itemSpec.shape === 'log') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.8, 7), mat);
      mesh.rotation.z = Math.PI / 2;
    } else if (itemSpec.shape === 'sphere') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 10), mat);
    } else if (itemSpec.shape === 'cyl') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.35, 8), mat);
    } else if (itemSpec.shape === 'octa') {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), mat);
    }
    mesh.position.y = 0.9;
    mesh.castShadow = true;
    g.add(mesh);

    // Glow base ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.15, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.25;
    g.add(ring);
    return g;
  }

  function createEgg3DMesh(THREE, eggSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: eggSpec.hex,
      emissive: eggSpec.hex,
      emissiveIntensity: 0.28,
      metalness: 0.25,
      roughness: 0.2
    });
    const egg = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), mat);
    egg.scale.set(0.95, 1.32, 0.95);
    egg.position.y = 1.4;
    egg.castShadow = true;
    g.add(egg);

    // Stud belt
    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(1.04, 1.04, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.5, roughness: 0.2 })
    );
    belt.position.y = 1.35;
    g.add(belt);
    return g;
  }

  // ==================== INJECT HOME BUTTON & VIEW DOM ====================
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
            '<span class="font-extrabold text-white text-sm sm:text-base drop-shadow">🌍 Blox3D Open World</span>' +
            '<span class="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-yellow-300 text-slate-950">THREE.JS 3D แท้!</span>' +
          '</div>' +
          '<div class="text-xs text-cyan-50 truncate">เดิน-วิ่ง-กระโดด 3D • ป่า 99 คืน • ขโมยไข่ • เกาะบอส Blox Fruits</div>' +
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
      // TOP CONTROLS & ZONE TELEPORT BAR
      '<div class="rounded-2xl bg-slate-900/95 border-2 border-cyan-400/50 p-2.5 space-y-2 shadow-xl">',
        '<div class="flex items-center justify-between gap-2">',
          '<button type="button" id="b3dBackBtn" class="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold text-white shrink-0">🏠 หน้าหลัก</button>',
          '<div id="b3dZoneName" class="text-xs sm:text-sm font-extrabold text-yellow-300 truncate">🌍 Blox3D Open World</div>',
          '<select id="b3dAgeSel" class="px-2 py-1 rounded-lg bg-slate-800 border border-cyan-400/50 text-[11px] font-bold text-white shrink-0">',
            '<option value="toddler">👶 2 ขวบ</option>',
            '<option value="kids">🧒 7–9 ขวบ</option>',
            '<option value="pro">🔥 พี่โต/ผู้ใหญ่</option>',
          '</select>',
        '</div>',

        // QUICK TELEPORT TO 3 ZONES
        '<div class="grid grid-cols-4 gap-1.5 text-[10px] sm:text-xs font-extrabold">',
          '<button type="button" data-warp="plaza" class="b3d-warp py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white">🏠 Plaza</button>',
          '<button type="button" data-warp="forest" class="b3d-warp py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white">🏕️ 99 คืน</button>',
          '<button type="button" data-warp="desert" class="b3d-warp py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950">🥚 ขโมยไข่</button>',
          '<button type="button" data-warp="island" class="b3d-warp py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white">🍉 เกาะบอส</button>',
        '</div>',
      '</div>',

      // ACTIVE ENGLISH MISSION CARD
      '<div class="rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 border-2 border-yellow-300/70 p-2.5 flex items-center justify-between gap-2 shadow-lg">',
        '<div class="min-w-0 flex-1">',
          '<div id="b3dMissionTag" class="text-[10px] font-black text-amber-300">🎯 MISSION</div>',
          '<div id="b3dMissionText" class="text-xs sm:text-sm font-extrabold text-white leading-snug">กำลังสร้างโลก 3 มิติ...</div>',
        '</div>',
        '<div class="flex gap-1 shrink-0">',
          '<button type="button" id="b3dSpeakSlow" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold text-white" title="ฟังช้าๆ">🐢</button>',
          '<button type="button" id="b3dSpeakBtn" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">🔊 ฟัง</button>',
        '</div>',
      '</div>',

      // 3D VIEWPORT CONTAINER (WITH FLOATING LABELS + TOUCH JOYSTICK + BOSS MODAL)
      '<div id="b3dViewportWrap" class="relative rounded-2xl overflow-hidden border-2 border-sky-400/60 bg-slate-950 select-none touch-none" style="height:430px;">',
        '<div id="b3dCanvasMount" class="w-full h-full"></div>',
        '<div id="b3dLabelsLayer" class="absolute inset-0 pointer-events-none overflow-hidden"></div>',

        // TOP-RIGHT STATS BADGE
        '<div id="b3dStatsChip" class="absolute top-2 right-2 bg-slate-950/75 backdrop-blur-sm border border-white/25 rounded-xl px-2.5 py-1 text-[10px] font-extrabold text-yellow-300 pointer-events-none">🏕️ คืน 1 • 🥚 0 • 🍉 0</div>',

        // FLOATING BANNER TOAST
        '<div id="b3dBanner" class="hidden absolute top-11 inset-x-4 text-center pointer-events-none">',
          '<span id="b3dBannerTxt" class="inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl"></span>',
        '</div>',

        // VIRTUAL JOYSTICK (LEFT BOTTOM - TOUCH FRIENDLY)
        '<div id="b3dJoyBase" class="absolute bottom-4 left-4 w-28 h-28 rounded-full bg-slate-950/45 border-2 border-white/40 flex items-center justify-center touch-none">',
          '<div id="b3dJoyKnob" class="w-12 h-12 rounded-full bg-white/80 shadow-xl pointer-events-none" style="transform:translate(0px,0px);"></div>',
        '</div>',

        // ACTION BUTTONS (RIGHT BOTTOM - JUMP, BOOST, BOSS FIGHT)
        '<div class="absolute bottom-4 right-4 flex flex-col items-end gap-2">',
          '<button type="button" id="b3dBtnFight" class="hidden px-3.5 py-2 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 border-2 border-white text-slate-950 font-black text-xs shadow-2xl animate-bounce">⚔️ สู้บอส 3D!</button>',
          '<div class="flex gap-2">',
            '<button type="button" id="b3dBtnBoost" class="w-16 h-16 rounded-full bg-amber-500/90 active:scale-95 border-2 border-white text-slate-950 font-black text-xs shadow-xl flex flex-col items-center justify-center leading-tight">⚡<span>วิ่งไว</span></button>',
            '<button type="button" id="b3dBtnJump" class="w-16 h-16 rounded-full bg-sky-500/90 active:scale-95 border-2 border-white text-white font-black text-xs shadow-xl flex flex-col items-center justify-center leading-tight">⬆️<span>กระโดด</span></button>',
          '</div>',
        '</div>',

        // COMPACT BLOX FRUITS BOSS QUIZ OVERLAY (INSIDE 3D VIEWPORT)
        '<div id="b3dBossOverlay" class="hidden absolute inset-x-2 bottom-2 bg-slate-950/92 backdrop-blur-md border-2 border-purple-400 rounded-2xl p-3 space-y-2 z-20 shadow-2xl">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-extrabold text-amber-300">🍉 Blox Fruits 3D Battle • ตอบถูกปล่อยพลัง!</span>',
            '<button type="button" id="b3dBossClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕ ปิด</button>',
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
      '</div>',

      // ROBLOX STYLE HOTBAR FOOTER
      '<div class="rounded-2xl bg-slate-900/95 border border-slate-700 p-2 flex items-center justify-between gap-2 text-[11px]">',
        '<div class="flex items-center gap-1.5 overflow-x-auto">',
          '<div id="b3dHotCarry" class="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-amber-400/50 text-amber-200 font-bold shrink-0">🎒 มือว่าง</div>',
          '<button type="button" id="b3dHotFruit" class="px-2.5 py-1.5 rounded-xl bg-purple-900/80 border border-purple-400/60 text-white font-bold shrink-0">🔥 ผลไฟ (แตะสลับ)</button>',
          '<button type="button" id="b3dCamLeft" class="px-2 py-1.5 rounded-xl bg-slate-800 text-white font-bold shrink-0" title="หมุนกล้องซ้าย">↺</button>',
          '<button type="button" id="b3dCamRight" class="px-2 py-1.5 rounded-xl bg-slate-800 text-white font-bold shrink-0" title="หมุนกล้องขวา">↻</button>',
        '</div>',
        '<div class="hidden sm:block text-[10px] text-slate-400 shrink-0">WASD เดิน • Space กระโดด • ลากเมาส์หมุนกล้อง</div>',
      '</div>'
    ].join('');

    container.appendChild(view);

    document.getElementById('b3dBackBtn').addEventListener('click', () => {
      disposeBlox3D();
      if (typeof loadDashboard === 'function') loadDashboard();
      else if (typeof showView === 'function') showView('homeView');
    });

    document.getElementById('b3dAgeSel').addEventListener('change', (e) => {
      if (!save3d) loadSave3d();
      save3d.ageMode = e.target.value;
      persistSave3d();
      refreshMissionBanner3d();
    });

    view.querySelectorAll('.b3d-warp').forEach(btn => {
      btn.addEventListener('click', () => warpToZone3d(btn.dataset.warp));
    });

    document.getElementById('b3dSpeakBtn').addEventListener('click', () => speakCurrentMission3d(false));
    document.getElementById('b3dSpeakSlow').addEventListener('click', () => speakCurrentMission3d(true));

    document.getElementById('b3dHotFruit').addEventListener('click', () => {
      if (!save3d) return;
      save3d.fruitIdx = ((save3d.fruitIdx || 0) + 1) % FRUITS_3D.length;
      persistSave3d();
      const fr = FRUITS_3D[save3d.fruitIdx];
      document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name + ' (แตะสลับ)';
      playSfx3d('pickup');
    });

    document.getElementById('b3dCamLeft').addEventListener('click', () => { if (w3d) w3d.camYaw -= 0.5; });
    document.getElementById('b3dCamRight').addEventListener('click', () => { if (w3d) w3d.camYaw += 0.5; });

    document.getElementById('b3dBtnJump').addEventListener('pointerdown', (e) => { e.preventDefault(); triggerJump3d(); });
    document.getElementById('b3dBtnBoost').addEventListener('pointerdown', (e) => { e.preventDefault(); triggerBoost3d(); });
    document.getElementById('b3dBtnFight').addEventListener('click', () => openBossBattleOverlay3d());
    document.getElementById('b3dBossClose').addEventListener('click', () => {
      document.getElementById('b3dBossOverlay').classList.add('hidden');
      stopMic3d();
    });

    bindTouchJoystickAndCamera();
    bindKeyboard3d();
  }

  // ==================== INPUT HANDLERS (JOYSTICK, ORBIT, KEYBOARD) ====================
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
    });
    window.addEventListener('keyup', (e) => {
      keys3d[e.key.toLowerCase()] = false;
    });
  }

  function bindTouchJoystickAndCamera() {
    const base = document.getElementById('b3dJoyBase');
    const knob = document.getElementById('b3dJoyKnob');
    const mount = document.getElementById('b3dCanvasMount');

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      joy3d.active = true;
      joy3d.id = e.pointerId;
      base.setPointerCapture(e.pointerId);
      updateJoyPos(e);
    });
    base.addEventListener('pointermove', (e) => {
      if (!joy3d.active || e.pointerId !== joy3d.id) return;
      updateJoyPos(e);
    });
    const endJoy = (e) => {
      if (e.pointerId !== joy3d.id) return;
      joy3d.active = false; joy3d.id = null; joy3d.dx = 0; joy3d.dy = 0;
      knob.style.transform = 'translate(0px,0px)';
    };
    base.addEventListener('pointerup', endJoy);
    base.addEventListener('pointercancel', endJoy);

    function updateJoyPos(e) {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      joy3d.dx = dx / maxR;
      joy3d.dy = dy / maxR;
    }

    // Drag on 3D canvas to rotate camera smoothly
    mount.addEventListener('pointerdown', (e) => {
      orbit3d.active = true;
      orbit3d.id = e.pointerId;
      orbit3d.lastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!orbit3d.active || e.pointerId !== orbit3d.id || !w3d) return;
      const deltaX = e.clientX - orbit3d.lastX;
      orbit3d.lastX = e.clientX;
      w3d.camYaw -= deltaX * 0.0085;
    });
    const endOrb = (e) => {
      if (e.pointerId === orbit3d.id) { orbit3d.active = false; orbit3d.id = null; }
    };
    window.addEventListener('pointerup', endOrb);
    window.addEventListener('pointercancel', endOrb);
  }

  function triggerJump3d() {
    if (!w3d || !w3d.running) return;
    if (w3d.onGround) {
      w3d.vy = 13.5;
      w3d.onGround = false;
      playSfx3d('jump');
    }
  }

  function triggerBoost3d() {
    if (!w3d || !w3d.running) return;
    if (w3d.boostTimer <= 0.2) {
      w3d.boostTimer = 2.6;
      playSfx3d('boost');
      showBanner3d('⚡ SPEED BOOST!!', 'bg-amber-400 text-slate-950');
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
    wrap._t = setTimeout(() => wrap.classList.add('hidden'), 2000);
  }

  // ==================== START & DISPOSE 3D OPEN WORLD ====================
  async function openBlox3D() {
    loadSave3d();
    showView('blox3dView');
    document.getElementById('b3dAgeSel').value = save3d.ageMode || 'kids';
    const fr = FRUITS_3D[save3d.fruitIdx || 0] || FRUITS_3D[0];
    document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name + ' (แตะสลับ)';
    document.getElementById('b3dBossOverlay').classList.add('hidden');

    if (typeof setLoading === 'function') setLoading(true, 'กำลังโหลดโลก 3 มิติ Three.js Open World...');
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
    const H = mount.clientHeight || 430;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 260);
    const built = buildOpenWorldScene(THREE);

    // Player Avatar + Companion Pet
    const avatar = buildBlockyAvatar3D();
    avatar.position.set(0, 0.25, 4);
    built.scene.add(avatar);

    const pet = buildCubePet3D(save3d.petColor || 0xfacc15);
    pet.position.set(-2.2, 1.5, 5.5);
    built.scene.add(pet);

    const onResize = () => {
      if (!w3d || !mount) return;
      const nw = mount.clientWidth || 540;
      const nh = mount.clientHeight || 430;
      w3d.camera.aspect = nw / nh;
      w3d.camera.updateProjectionMatrix();
      w3d.renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    w3d = {
      running: true,
      THREE,
      renderer,
      camera,
      onResize,
      scene: built.scene,
      sun: built.sun,
      hemi: built.hemi,
      campGroup: built.campGroup,
      flameOuter: built.flameOuter,
      flameInner: built.flameInner,
      campLight: built.campLight,
      homePad: built.homePad,
      guard: built.guard,
      boss3d: built.boss3d,
      guideArrow: built.guideArrow,
      avatar,
      pet,
      camYaw: 0,
      vy: 0,
      onGround: true,
      boostTimer: 0,
      walkCycle: 0,
      elapsed: 0,
      activeZone: 'forest',
      carried: null, // { kind: 'forest'|'egg', spec, mesh }
      forestPickups: [],
      forestTarget: null,
      desertEggs: [],
      eggTarget: null,
      bossWords,
      bossWordIdx: 0,
      bossHp: 100,
      bossMaxHp: 100,
      bossQ: null,
      bossShake: 0,
      vfx: [],
      lastTs: performance.now(),
      rafId: null
    };

    spawnForestMission3d();
    spawnDesertEggs3d();
    updateHudStats3d();
    warpToZone3d('forest');

    w3d.rafId = requestAnimationFrame(loop3d);
  }

  function disposeBlox3D() {
    stopMic3d();
    if (!w3d) return;
    w3d.running = false;
    if (w3d.rafId) cancelAnimationFrame(w3d.rafId);
    if (w3d.onResize) window.removeEventListener('resize', w3d.onResize);
    try { w3d.renderer.dispose(); } catch (e) {}
    const mount = document.getElementById('b3dCanvasMount');
    if (mount) mount.innerHTML = '';
    const labels = document.getElementById('b3dLabelsLayer');
    if (labels) labels.innerHTML = '';
    w3d = null;
  }

  // ==================== ZONE MISSIONS (FOREST / DESERT / ISLAND) ====================
  function clearCarried3d() {
    if (!w3d || !w3d.carried) return;
    while (w3d.avatar.userData.carrySlot.children.length > 0) w3d.avatar.userData.carrySlot.remove(w3d.avatar.userData.carrySlot.children[0]);
    w3d.carried = null;
    const hc = document.getElementById('b3dHotCarry');
    if (hc) hc.textContent = '🎒 มือว่าง';
  }

  function spawnForestMission3d() {
    if (!w3d) return;
    w3d.forestPickups.forEach(p => w3d.scene.remove(p.mesh));
    w3d.forestPickups = [];

    const chosen = _shuffle(FOREST_ITEMS).slice(0, 4);
    const spots = [
      [-43, -34], [-24, -35], [-44, -17], [-24, -18]
    ];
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
    const spots = [
      [35, -13], [45, -7], [45, 5], [35, 9]
    ];
    chosen.forEach((spec, idx) => {
      const m = createEgg3DMesh(w3d.THREE, spec);
      m.position.set(spots[idx][0], 0.2, spots[idx][1]);
      w3d.scene.add(m);
      w3d.desertEggs.push({ spec, mesh: m, taken: false });
    });
    w3d.eggTarget = chosen[0];
    if (w3d.activeZone === 'desert') refreshMissionBanner3d(true);
  }

  function warpToZone3d(zoneKey) {
    if (!w3d) return;
    w3d.activeZone = zoneKey;
    document.getElementById('b3dBossOverlay').classList.add('hidden');
    if (zoneKey === 'plaza') {
      w3d.avatar.position.set(0, 0.3, 4);
    } else if (zoneKey === 'forest') {
      w3d.avatar.position.set(-34, 0.3, -18);
    } else if (zoneKey === 'desert') {
      w3d.avatar.position.set(27, 0.3, -2);
    } else if (zoneKey === 'island') {
      w3d.avatar.position.set(-32, 0.5, 19);
    }
    w3d.pet.position.set(w3d.avatar.position.x - 2, 1.5, w3d.avatar.position.z + 2);
    playSfx3d('jump');
    refreshMissionBanner3d(true);
  }

  function speakCurrentMission3d(slow) {
    if (!w3d) return;
    if (w3d.activeZone === 'forest' && w3d.forestTarget) {
      speak3d('Find the ' + w3d.forestTarget.word + ' and bring it to the campfire!', slow);
    } else if (w3d.activeZone === 'desert' && w3d.eggTarget) {
      speak3d('Steal the ' + w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word + ' egg and run across the bridge!', slow);
    } else if (w3d.activeZone === 'island') {
      speak3d('Defeat the Island Crystal Boss using English power!', slow);
    } else {
      speak3d('Welcome to Blox 3D Open World! Explore any zone!', slow);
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
        txt.textContent = 'วิ่งนำ ' + w3d.carried.spec.icon + ' ' + w3d.carried.spec.word.toUpperCase() + ' กลับไปเติมกองไฟตรงกลางป่าเลย!';
      } else if (w3d.forestTarget) {
        const ft = w3d.forestTarget;
        tag.textContent = '🏕️ ภารกิจ 99 คืนในป่า (เดินหาของเติมไฟ)';
        txt.textContent = 'Find the "' + ft.word.toUpperCase() + '"!' + (isPro ? '' : (' (' + ft.icon + ' ' + ft.th + ')'));
        if (autoSpeak) speak3d('Find the ' + ft.word + '!', false);
      }
    } else if (w3d.activeZone === 'desert') {
      zEl.textContent = '🥚 ลานขโมยไข่ (Steal An Egg)';
      if (w3d.carried && w3d.carried.kind === 'egg') {
        tag.textContent = '🏃 รีบอุ้มไข่ข้ามสะพานกลับบ้าน!';
        txt.textContent = 'วิ่งหนีผู้คุม ข้ามสะพานสีทองไปวางที่แท่นสีฟ้าใน Plaza!';
      } else if (w3d.eggTarget) {
        const eg = w3d.eggTarget;
        tag.textContent = '🥚 ภารกิจขโมยไข่คำศัพท์';
        txt.textContent = 'Steal the "' + eg.colorName + ' ' + eg.word + '" egg!' + (isPro ? '' : (' (' + eg.colorTh + ' ' + eg.icon + eg.wordTh + ')'));
        if (autoSpeak) speak3d('Steal the ' + eg.colorName + ' ' + eg.word + ' egg!', false);
      }
    } else if (w3d.activeZone === 'island') {
      zEl.textContent = '🍉 เกาะบอส Blox Fruits 3D';
      tag.textContent = '⚔️ ภารกิจปราบบอสเกาะผลไม้';
      txt.textContent = 'เดินเข้าวงแหวนสีฟ้าหรือกดปุ่ม "⚔️ สู้บอส 3D!" เพื่อปล่อยสกิลคำศัพท์!';
      if (autoSpeak) speak3d('Battle the Crystal Boss!', false);
    } else {
      zEl.textContent = '🏠 ลานกลาง Blox Plaza';
      tag.textContent = '🌍 OPEN WORLD FREE ROAM';
      txt.textContent = w3d.carried && w3d.carried.kind === 'egg'
        ? '🥚 เดินไปที่แท่นวงกลมสีฟ้ากลางลานเพื่อฟักไข่เลย!'
        : 'วิ่งเล่นข้ามสะพานได้อิสระ หรือกดปุ่มด้านบนเพื่อวาร์ปไป 3 โซนภารกิจ!';
    }
  }

  function updateHudStats3d() {
    const el = document.getElementById('b3dStatsChip');
    if (el && save3d) {
      el.textContent = '🏕️ คืน ' + save3d.nightNum + ' • 🥚 ' + save3d.eggsHatched + ' • 🍉 ' + save3d.bossesDefeated;
    }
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
    document.getElementById('b3dBossMsg').textContent = 'Boss HP: ' + w3d.bossHp + '/' + w3d.bossMaxHp + ' — เลือกคำแปลหรือกดพูดใส่ไมค์เพื่อโจมตีแรง x2!';
    document.getElementById('b3dBossSpeak').onclick = () => speak3d(q.word, true);
    document.getElementById('b3dBossVoice').onclick = () => {
      listenVoice3d(
        q.word,
        (ok, heard) => {
          if (ok) {
            castFruitSkill3d(true, '🎙️ VOICE CRIT ("' + heard + '")');
          } else {
            document.getElementById('b3dBossMsg').textContent = '🎙️ ได้ยิน "' + heard + '" ลองพูด "' + q.word + '" หรือกดเลือกคำแปลได้เลย!';
          }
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
        if (opt === q.meaning) {
          castFruitSkill3d(false, '✅ ' + q.word + ' = ' + q.meaning);
        } else {
          playSfx3d('oof');
          btn.disabled = true;
          btn.classList.add('opacity-35');
          document.getElementById('b3dBossMsg').textContent = '💡 ยังไม่ถูกนะ ลองอีกตัวเลือก!';
        }
      };
      box.appendChild(btn);
    });
    speak3d(q.word, false);
  }

  function spawn3dSkillVfx(fromPos, toPos, colorHex) {
    if (!w3d) return;
    const T = w3d.THREE;
    const orb = new T.Mesh(
      new T.SphereGeometry(0.9, 10, 10),
      new T.MeshBasicMaterial({ color: colorHex })
    );
    orb.position.copy(fromPos);
    orb.position.y += 1.8;
    w3d.scene.add(orb);
    w3d.vfx.push({
      kind: 'proj',
      mesh: orb,
      start: orb.position.clone(),
      end: toPos.clone().add(new T.Vector3(0, 3.2, 0)),
      t: 0,
      color: colorHex
    });
  }

  function spawn3dBurst(pos, colorHex) {
    if (!w3d) return;
    const T = w3d.THREE;
    for (let i = 0; i < 14; i++) {
      const p = new T.Mesh(new T.BoxGeometry(0.55, 0.55, 0.55), new T.MeshBasicMaterial({ color: colorHex }));
      p.position.copy(pos);
      w3d.scene.add(p);
      w3d.vfx.push({
        kind: 'part',
        mesh: p,
        vx: (Math.random() - 0.5) * 14,
        vy: 4 + Math.random() * 9,
        vz: (Math.random() - 0.5) * 14,
        life: 0.75
      });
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
      await syncRewards3d(90, 80, srs, '🍉 ปราบบอสเกาะ Blox Fruits 3D สำเร็จ! +80 Gold');
      setTimeout(() => { if (w3d) w3d.bossHp = w3d.bossMaxHp; }, 1600);
    } else {
      if (srs.length) syncRewards3d(15, 10, srs, '');
      setTimeout(loadNextBossQ3d, 700);
    }
  }

  // ==================== MAIN 60FPS 3D GAME LOOP ====================
  function loop3d(ts) {
    if (!w3d || !w3d.running) return;
    const dt = Math.min(0.05, Math.max(0.005, (ts - w3d.lastTs) / 1000));
    w3d.lastTs = ts;
    w3d.elapsed += dt;

    updatePlayerAndWorld3d(dt);
    updateFloatingLabels3d();
    w3d.renderer.render(w3d.scene, w3d.camera);

    w3d.rafId = requestAnimationFrame(loop3d);
  }

  function updatePlayerAndWorld3d(dt) {
    const T = w3d.THREE;
    if (w3d.boostTimer > 0) w3d.boostTimer = Math.max(0, w3d.boostTimer - dt);
    if (w3d.bossShake > 0) w3d.bossShake = Math.max(0, w3d.bossShake - dt);

    // 1. Camera Yaw from Q / E keys
    if (keys3d['q']) w3d.camYaw += 2.1 * dt;
    if (keys3d['e']) w3d.camYaw -= 2.1 * dt;

    // 2. Movement Vector (Keyboard + Touch Joystick relative to Camera Yaw)
    let inX = joy3d.dx;
    let inZ = joy3d.dy;
    if (keys3d['w'] || keys3d['arrowup']) inZ -= 1;
    if (keys3d['s'] || keys3d['arrowdown']) inZ += 1;
    if (keys3d['a'] || keys3d['arrowleft']) inX -= 1;
    if (keys3d['d'] || keys3d['arrowright']) inX += 1;

    const mag = Math.hypot(inX, inZ);
    const moveSpd = (w3d.boostTimer > 0 ? 22.5 : 13.5);
    if (mag > 0.08) {
      const nx = inX / Math.max(1, mag);
      const nz = inZ / Math.max(1, mag);
      const sinY = Math.sin(w3d.camYaw);
      const cosY = Math.cos(w3d.camYaw);
      const wx = nx * cosY + nz * sinY;
      const wz = -nx * sinY + nz * cosY;

      w3d.avatar.position.x = Math.max(-54, Math.min(54, w3d.avatar.position.x + wx * moveSpd * dt));
      w3d.avatar.position.z = Math.max(-54, Math.min(54, w3d.avatar.position.z + wz * moveSpd * dt));
      w3d.avatar.rotation.y = Math.atan2(wx, wz);

      // Walk cycle limb swing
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

      // Golden speed-boost smoke trail
      if (w3d.boostTimer > 0 && Math.random() < 0.45) {
        const sm = new T.Mesh(new T.BoxGeometry(0.45, 0.45, 0.45), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.75 }));
        sm.position.set(w3d.avatar.position.x, 0.5, w3d.avatar.position.z);
        w3d.scene.add(sm);
        w3d.vfx.push({ kind: 'part', mesh: sm, vx: 0, vy: 1.5, vz: 0, life: 0.35 });
      }
    } else {
      w3d.avatar.userData.legL.rotation.x *= 0.85;
      w3d.avatar.userData.legR.rotation.x *= 0.85;
      if (!w3d.carried) {
        w3d.avatar.userData.armL.rotation.x *= 0.85;
        w3d.avatar.userData.armR.rotation.x *= 0.85;
      }
    }

    // 3. Jump Gravity
    const groundY = 0.25;
    w3d.vy -= 34 * dt;
    w3d.avatar.position.y += w3d.vy * dt;
    if (w3d.avatar.position.y <= groundY) {
      w3d.avatar.position.y = groundY;
      w3d.vy = 0;
      w3d.onGround = true;
    }

    // 4. Companion Cube Pet smoothly follows behind Avatar
    const desiredPetX = w3d.avatar.position.x - Math.sin(w3d.avatar.rotation.y) * 2.4 - Math.cos(w3d.avatar.rotation.y) * 1.4;
    const desiredPetZ = w3d.avatar.position.z - Math.cos(w3d.avatar.rotation.y) * 2.4 + Math.sin(w3d.avatar.rotation.y) * 1.4;
    w3d.pet.position.x += (desiredPetX - w3d.pet.position.x) * Math.min(1, dt * 5);
    w3d.pet.position.z += (desiredPetZ - w3d.pet.position.z) * Math.min(1, dt * 5);
    w3d.pet.position.y = 1.5 + Math.sin(w3d.elapsed * 5) * 0.35;
    w3d.pet.rotation.y = w3d.avatar.rotation.y;
    const flap = Math.sin(w3d.elapsed * 14) * 0.45;
    w3d.pet.userData.wingL.rotation.z = flap;
    w3d.pet.userData.wingR.rotation.z = -flap;

    // 5. Third-Person Roblox Chase Camera
    const camDist = 11.5;
    const camH = 6.2;
    const targetCamX = w3d.avatar.position.x + Math.sin(w3d.camYaw) * camDist;
    const targetCamZ = w3d.avatar.position.z + Math.cos(w3d.camYaw) * camDist;
    w3d.camera.position.x += (targetCamX - w3d.camera.position.x) * Math.min(1, dt * 8);
    w3d.camera.position.z += (targetCamZ - w3d.camera.position.z) * Math.min(1, dt * 8);
    w3d.camera.position.y += (w3d.avatar.position.y + camH - w3d.camera.position.y) * Math.min(1, dt * 8);
    w3d.camera.lookAt(w3d.avatar.position.x, w3d.avatar.position.y + 2.2, w3d.avatar.position.z);

    // 6. Auto-detect Current Zone + Dynamic Atmosphere (Cozy Twilight in Forest vs Sunny Elsewhere)
    const px = w3d.avatar.position.x, pz = w3d.avatar.position.z;
    let detectedZone = 'plaza';
    if (px < -12 && pz < -5) detectedZone = 'forest';
    else if (px > 18) detectedZone = 'desert';
    else if (px < -12 && pz > 10) detectedZone = 'island';

    if (detectedZone !== w3d.activeZone) {
      w3d.activeZone = detectedZone;
      refreshMissionBanner3d(false);
    }
    const targetSky = detectedZone === 'forest' ? new T.Color(0x1e293b) : new T.Color(0x60a5fa);
    w3d.scene.background.lerp(targetSky, Math.min(1, dt * 2.5));
    w3d.scene.fog.color.lerp(targetSky, Math.min(1, dt * 2.5));

    // 7. Animate Campfire, Pickups, Eggs, Guard & Boss
    const fScale = 1 + Math.sin(w3d.elapsed * 14) * 0.14;
    w3d.flameOuter.scale.set(fScale, 1 + Math.cos(w3d.elapsed * 11) * 0.18, fScale);
    w3d.flameInner.scale.set(fScale, fScale, fScale);
    w3d.campLight.intensity = 2.0 + Math.sin(w3d.elapsed * 18) * 0.45;

    // Forest Pickup Collision
    w3d.forestPickups.forEach(p => {
      if (p.taken) return;
      p.mesh.rotation.y += dt * 1.8;
      const dist = Math.hypot(px - p.mesh.position.x, pz - p.mesh.position.z);
      if (dist < 2.3 && !w3d.carried) {
        if (w3d.forestTarget && p.spec.id === w3d.forestTarget.id) {
          p.taken = true;
          w3d.scene.remove(p.mesh);
          const carryM = createForestPickupMesh(T, p.spec);
          carryM.scale.setScalar(0.8);
          while (w3d.avatar.userData.carrySlot.children.length > 0) w3d.avatar.userData.carrySlot.remove(w3d.avatar.userData.carrySlot.children[0]);
          w3d.avatar.userData.carrySlot.add(carryM);
          w3d.carried = { kind: 'forest', spec: p.spec };
          document.getElementById('b3dHotCarry').textContent = '🎒 ถือ: ' + p.spec.icon + ' ' + p.spec.word;
          playSfx3d('pickup');
          speak3d(p.spec.word + '! Bring it to the campfire!', false);
          showBanner3d('🪵 เก็บ ' + p.spec.word.toUpperCase() + ' แล้ว! รีบวิ่งไปเติมกองไฟ!', 'bg-emerald-400 text-slate-950');
          refreshMissionBanner3d(false);
        } else if (save3d && save3d.ageMode === 'toddler') {
          p.taken = true;
          w3d.scene.remove(p.mesh);
          playSfx3d('pickup');
          spawn3dBurst(p.mesh.position.clone(), p.spec.color);
          speak3d(p.spec.word + '!', true);
          showBanner3d('💖 ' + p.spec.icon + ' ' + p.spec.word.toUpperCase() + ' (' + p.spec.th + ')!', 'bg-pink-400 text-slate-950');
          if (w3d.forestPickups.every(x => x.taken)) setTimeout(spawnForestMission3d, 900);
        } else {
          playSfx3d('oof');
          p.mesh.position.x += (p.mesh.position.x - px) * 0.35;
          showBanner3d('💡 อันนี้คือ ' + p.spec.word.toUpperCase() + ' (' + p.spec.th + ') — ลองหา "' + w3d.forestTarget.word.toUpperCase() + '" นะ!', 'bg-amber-400 text-slate-950');
          speak3d(w3d.forestTarget.word, true);
        }
      }
    });

    // Campfire Drop-off Check
    if (w3d.carried && w3d.carried.kind === 'forest') {
      const dCamp = Math.hypot(px - (-34), pz - (-26));
      if (dCamp < 4.2) {
        const delivered = w3d.carried.spec;
        clearCarried3d();
        save3d.nightNum = (save3d.nightNum || 1) + 1;
        save3d.campLevel = Math.min(10, 1 + Math.floor(save3d.nightNum / 2));
        persistSave3d();
        playSfx3d('fire');
        spawn3dBurst(new T.Vector3(-34, 2.2, -26), 0xf97316);
        speak3d('Awesome! Campfire upgraded! Night ' + save3d.nightNum + '!', false);
        showBanner3d('🔥 เติมไฟสำเร็จ! ผ่านคืนที่ ' + (save3d.nightNum - 1) + ' (+30 Gold)', 'bg-amber-400 text-slate-950');
        syncRewards3d(35, 30, [], '');
        spawnForestMission3d();
      }
    }

    // Desert Guard Patrol & Egg Steal Check
    w3d.guard.position.x = 39 + Math.sin(w3d.elapsed * 1.1) * 7.5;
    w3d.guard.position.z = -2 + Math.cos(w3d.elapsed * 0.9) * 8.5;
    w3d.guard.rotation.y = Math.atan2(Math.cos(w3d.elapsed * 1.1), -Math.sin(w3d.elapsed * 0.9));

    if (w3d.carried && w3d.carried.kind === 'egg') {
      const dGuard = Math.hypot(px - w3d.guard.position.x, pz - w3d.guard.position.z);
      if (dGuard < 2.2) {
        playSfx3d('oof');
        showBanner3d('😆 ผู้คุมจับได้! รีบกด ⚡ วิ่งไว หนีข้ามสะพานนะ!', 'bg-rose-500 text-white');
        w3d.avatar.position.x -= 4;
      }
    }

    w3d.desertEggs.forEach(e => {
      if (e.taken) return;
      e.mesh.rotation.y += dt * 1.4;
      const dist = Math.hypot(px - e.mesh.position.x, pz - e.mesh.position.z);
      if (dist < 2.4 && !w3d.carried) {
        if (w3d.eggTarget && e.spec.word === w3d.eggTarget.word && e.spec.colorName === w3d.eggTarget.colorName) {
          e.taken = true;
          w3d.scene.remove(e.mesh);
          const carryEgg = createEgg3DMesh(T, e.spec);
          carryEgg.scale.setScalar(0.68);
          carryEgg.position.y = -0.3;
          while (w3d.avatar.userData.carrySlot.children.length > 0) w3d.avatar.userData.carrySlot.remove(w3d.avatar.userData.carrySlot.children[0]);
          w3d.avatar.userData.carrySlot.add(carryEgg);
          w3d.carried = { kind: 'egg', spec: e.spec };
          document.getElementById('b3dHotCarry').textContent = '🥚 อุ้มไข่: ' + e.spec.colorName + ' ' + e.spec.word;
          playSfx3d('pickup');
          w3d.boostTimer = 3.0;
          speak3d('Run! Bring the ' + e.spec.colorName + ' ' + e.spec.word + ' egg home!', false);
          showBanner3d('🥚 ขโมยไข่สำเร็จ! รีบวิ่งข้ามสะพานกลับ Plaza!', 'bg-cyan-400 text-slate-950');
          refreshMissionBanner3d(false);
        } else if (save3d && save3d.ageMode === 'toddler') {
          e.taken = true;
          w3d.scene.remove(e.mesh);
          playSfx3d('hatch');
          spawn3dBurst(e.mesh.position.clone(), e.spec.hex);
          w3d.pet.children[0].material.color.setHex(e.spec.hex);
          speak3d(e.spec.colorName + ' ' + e.spec.word + '!', true);
          showBanner3d('💖 ' + e.spec.icon + ' ' + e.spec.colorName + ' ' + e.spec.word + ' (' + e.spec.colorTh + ')!', 'bg-yellow-300 text-slate-950');
          if (w3d.desertEggs.every(x => x.taken)) setTimeout(spawnDesertEggs3d, 900);
        } else {
          playSfx3d('oof');
          e.mesh.position.z += (e.mesh.position.z - pz) * 0.25;
          showBanner3d('💡 นี่ไข่ ' + e.spec.colorName + ' ' + e.spec.word + ' — ลองหาไข่ ' + w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word + ' นะ!', 'bg-amber-400 text-slate-950');
          speak3d(w3d.eggTarget.colorName + ' ' + w3d.eggTarget.word, true);
        }
      }
    });

    // Home Pedestal Egg Hatch Check (0, 0, -4)
    if (w3d.carried && w3d.carried.kind === 'egg') {
      const dHome = Math.hypot(px - 0, pz - (-4));
      if (dHome < 4.3) {
        const hatched = w3d.carried.spec;
        clearCarried3d();
        save3d.eggsHatched = (save3d.eggsHatched || 0) + 1;
        save3d.petColor = hatched.hex;
        persistSave3d();
        // Change companion cube pet color to match hatched egg!
        w3d.pet.children[0].material.color.setHex(hatched.hex);
        playSfx3d('hatch');
        spawn3dBurst(new T.Vector3(0, 2.2, -4), hatched.hex);
        speak3d('Congratulations! You hatched the ' + hatched.colorName + ' ' + hatched.word + ' pet!', false);
        showBanner3d('🎉 ฟักไข่ ' + hatched.icon + ' ' + hatched.colorName + ' ' + hatched.word + ' สำเร็จ! (+45 Gold)', 'bg-yellow-300 text-slate-950');
        syncRewards3d(45, 45, [], '');
        spawnDesertEggs3d();
      }
    }

    // Boss Island Proximity & Idle Animation
    const dBoss = Math.hypot(px - (-32), pz - 30);
    const fightBtn = document.getElementById('b3dBtnFight');
    if (fightBtn) fightBtn.classList.toggle('hidden', dBoss > 16);
    w3d.boss3d.position.y = 0.4 + Math.sin(w3d.elapsed * 2.5) * 0.25;
    w3d.boss3d.userData.core.rotation.y += dt * 3;
    if (w3d.bossShake > 0) {
      w3d.boss3d.position.x = -32 + (Math.random() - 0.5) * 0.9;
    } else {
      w3d.boss3d.position.x = -32;
    }

    // 8. Update 3D Directional Guide Arrow above Player pointing at current objective!
    let targetPt = null;
    if (w3d.carried && w3d.carried.kind === 'forest') targetPt = new T.Vector3(-34, 2, -26);
    else if (w3d.carried && w3d.carried.kind === 'egg') targetPt = new T.Vector3(0, 2, -4);
    else if (w3d.activeZone === 'forest') {
      const f = w3d.forestPickups.find(x => !x.taken && w3d.forestTarget && x.spec.id === w3d.forestTarget.id);
      if (f) targetPt = f.mesh.position;
    } else if (w3d.activeZone === 'desert') {
      const e = w3d.desertEggs.find(x => !x.taken && w3d.eggTarget && x.spec.word === w3d.eggTarget.word);
      if (e) targetPt = e.mesh.position;
    } else if (w3d.activeZone === 'island') {
      targetPt = w3d.boss3d.position;
    }
    if (targetPt) {
      w3d.guideArrow.visible = true;
      w3d.guideArrow.position.set(px, w3d.avatar.position.y + 4.8 + Math.sin(w3d.elapsed * 6) * 0.2, pz);
      w3d.guideArrow.lookAt(targetPt.x, w3d.guideArrow.position.y, targetPt.z);
    } else {
      w3d.guideArrow.visible = false;
    }

    // 9. Update 3D VFX Projectiles & Burst Particles
    for (let i = w3d.vfx.length - 1; i >= 0; i--) {
      const v = w3d.vfx[i];
      if (v.kind === 'proj') {
        v.t += dt * 2.8;
        v.mesh.position.lerpVectors(v.start, v.end, Math.min(1, v.t));
        if (v.t >= 1) {
          spawn3dBurst(v.end, v.color);
          w3d.scene.remove(v.mesh);
          w3d.vfx.splice(i, 1);
        }
      } else {
        v.mesh.position.x += v.vx * dt;
        v.mesh.position.y += v.vy * dt;
        v.mesh.position.z += v.vz * dt;
        v.vy -= 18 * dt;
        v.life -= dt;
        v.mesh.scale.setScalar(Math.max(0.01, v.life * 1.3));
        if (v.life <= 0) {
          w3d.scene.remove(v.mesh);
          w3d.vfx.splice(i, 1);
        }
      }
    }
  }

  // ==================== 3D -> 2D CRISP FLOATING WORLD LABELS ====================
  function updateFloatingLabels3d() {
    const layer = document.getElementById('b3dLabelsLayer');
    if (!layer || !w3d) return;
    const W = layer.clientWidth;
    const H = layer.clientHeight;
    const T = w3d.THREE;
    const items = [];

    const addLbl = (pos, text, cls) => {
      const v = pos.clone().project(w3d.camera);
      if (v.z > 1) return; // behind camera
      const sx = (v.x * 0.5 + 0.5) * W;
      const sy = (-v.y * 0.5 + 0.5) * H;
      if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 20) return;
      items.push('<div style="position:absolute;left:' + sx.toFixed(0) + 'px;top:' + sy.toFixed(0) + 'px;transform:translate(-50%,-100%);" class="whitespace-nowrap px-2 py-0.5 rounded-lg text-[10px] font-extrabold shadow ' + cls + '">' + text + '</div>');
    };

    // Campfire label
    addLbl(new T.Vector3(-34, 4.2, -26), '🔥 CAMPFIRE Lv.' + save3d.campLevel, 'bg-orange-500/90 text-white');
    // Home Hatch Pad label
    addLbl(new T.Vector3(0, 2.5, -4), '🥚 HOME HATCH PAD', 'bg-sky-500/90 text-white');
    // Boss HP label
    addLbl(new T.Vector3(-32, 9.2, 30), '👾 BOSS HP: ' + w3d.bossHp + '/' + w3d.bossMaxHp, 'bg-rose-600/95 text-white border border-yellow-300');

    // Forest items labels
    w3d.forestPickups.forEach(p => {
      if (!p.taken) {
        addLbl(new T.Vector3(p.mesh.position.x, 2.5, p.mesh.position.z), p.spec.icon + ' ' + p.spec.word.toUpperCase(), 'bg-slate-950/85 text-yellow-300 border border-white/40');
      }
    });

    // Desert eggs labels
    w3d.desertEggs.forEach(e => {
      if (!e.taken) {
        addLbl(new T.Vector3(e.mesh.position.x, 3.2, e.mesh.position.z), e.spec.icon + ' ' + e.spec.colorName + ' ' + e.spec.word, 'bg-slate-950/85 text-cyan-200 border border-yellow-300/60');
      }
    });

    layer.innerHTML = items.join('');
  }

  // ==================== BOOTSTRAP ====================
  function bootstrap3d() {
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
