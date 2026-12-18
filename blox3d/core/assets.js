/**
 * blox3d/core/assets.js (Phase 2 Production)
 * Central Catalogs, Procedural PBR Materials, High-Detail 3D Models,
 * InstancedMesh Helpers, Dynamic Multi-Track Music & Ambient Audio, SFX & Voice
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});

  const _shuffle = (arr) =>
    typeof window.shuffle === 'function'
      ? window.shuffle(arr)
      : arr.slice().sort(() => Math.random() - 0.5);

  // ==================== 1. SHARED GAME CATALOGS ====================
  const FOREST_ITEMS = [
    { id: 'firewood', word: 'firewood', th: 'ฟืนไม้', icon: '🪵', color: 0x92400e, shape: 'log' },
    { id: 'apple', word: 'apple', th: 'แอปเปิล', icon: '🍎', color: 0xef4444, shape: 'apple' },
    { id: 'lantern', word: 'lantern', th: 'ตะเกียงไฟ', icon: '🏮', color: 0xfacc15, shape: 'lantern' },
    { id: 'water', word: 'water', th: 'น้ำดื่ม', icon: '💧', color: 0x38bdf8, shape: 'flask' },
    { id: 'mushroom', word: 'mushroom', th: 'เห็ดป่า', icon: '🍄', color: 0xf43f5e, shape: 'mushroom' },
    { id: 'bread', word: 'bread', th: 'ขนมปัง', icon: '🍞', color: 0xd97706, shape: 'bread' },
    { id: 'berry', word: 'berry', th: 'ผลเบอร์รี', icon: '🫐', color: 0x6366f1, shape: 'berry' },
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
    { id: 'burger', word: 'BURGER', th: 'เบอร์เกอร์', icon: '🍔', color: 0xd97706, slotX: -9 },
    { id: 'pizza', word: 'PIZZA', th: 'พิซซ่า', icon: '🍕', color: 0xef4444, slotX: -3 },
    { id: 'icecream', word: 'ICE CREAM', th: 'ไอศกรีม', icon: '🍦', color: 0xf472b6, slotX: 3 },
    { id: 'juice', word: 'ORANGE JUICE', th: 'น้ำส้ม', icon: '🍊', color: 0xf97316, slotX: 9 }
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

  const FRUITS_3D = [
    { id: 'flame', name: 'Flame', icon: '🔥', color: 0xf97316, dmg: 28 },
    { id: 'ice', name: 'Ice', icon: '❄️', color: 0x38bdf8, dmg: 28 },
    { id: 'rumble', name: 'Lightning', icon: '⚡', color: 0xfacc15, dmg: 34 },
    { id: 'dragon', name: 'Dragon', icon: '🐉', color: 0xec4899, dmg: 40 }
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

  // ==================== 2. PROCEDURAL PBR TEXTURES ====================
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function wrapTex(canvas, repX, repY) {
    const T = window.THREE;
    const tex = new T.CanvasTexture(canvas);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repX || 1, repY || 1);
    return tex;
  }

  function createStudTexture(hexColor, repeatX, repeatY) {
    const T = window.THREE;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    const col = new T.Color(hexColor);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);

    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(0, 0, 128, 128);

    // Subtle plastic grain & beveled edge
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, 118, 118);

    // 2x2 crisp Roblox studs per tile
    [[34, 34], [94, 34], [34, 94], [94, 94]].forEach(([cx, cy]) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath(); ctx.arc(cx + 3, cy + 4, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(cx - 2, cy - 2, 16, 0, Math.PI * 2); ctx.fill();
      const grad = ctx.createRadialGradient(cx - 4, cy - 4, 3, cx, cy, 16);
      grad.addColorStop(0, 'rgb(' + Math.min(255, r + 32) + ',' + Math.min(255, g + 32) + ',' + Math.min(255, b + 32) + ')');
      grad.addColorStop(1, 'rgb(' + Math.max(0, r - 12) + ',' + Math.max(0, g - 12) + ',' + Math.max(0, b - 12) + ')');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
    });
    return wrapTex(c, repeatX, repeatY);
  }

  function createStudBumpTexture(repeatX, repeatY) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#707070';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#303030';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 124, 124);
    [[34, 34], [94, 34], [34, 94], [94, 94]].forEach(([cx, cy]) => {
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.75, '#d0d0d0');
      grad.addColorStop(1, '#606060');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
    });
    return wrapTex(c, repeatX, repeatY);
  }

  function createSurfaceTexture(kind, hexA, hexB, repX, repY) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = hexA || '#334155';
    ctx.fillRect(0, 0, 128, 128);

    if (kind === 'checker') {
      ctx.fillStyle = hexB || '#38bdf8';
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillRect(64, 64, 64, 64);
    } else if (kind === 'wood') {
      for (let i = 0; i < 4; i++) {
        const y = i * 32;
        ctx.fillStyle = i % 2 === 0 ? hexA : hexB;
        ctx.fillRect(0, y, 128, 30);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, y + 30, 128, 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(0, y + 10);
        ctx.bezierCurveTo(40, y + 4, 88, y + 18, 128, y + 12);
        ctx.stroke();
      }
    } else if (kind === 'sand') {
      ctx.strokeStyle = hexB || 'rgba(180,83,9,0.28)';
      ctx.lineWidth = 6;
      for (let y = 12; y < 128; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(36, y - 10, 92, y + 10, 128, y);
        ctx.stroke();
      }
    } else if (kind === 'stone') {
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 3;
      for (let row = 0; row < 4; row++) {
        const y = row * 32;
        const off = (row % 2) * 32;
        for (let col = -1; col < 3; col++) {
          const x = col * 64 + off;
          ctx.fillStyle = (row + col) % 2 === 0 ? hexA : hexB;
          ctx.fillRect(x + 2, y + 2, 60, 28);
          ctx.strokeRect(x + 2, y + 2, 60, 28);
        }
      }
    } else if (kind === 'water') {
      ctx.strokeStyle = hexB || 'rgba(186,230,253,0.45)';
      ctx.lineWidth = 3;
      for (let y = 10; y < 128; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(32, y - 8, 64, y);
        ctx.quadraticCurveTo(96, y + 8, 128, y);
        ctx.stroke();
      }
    } else if (kind === 'road') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(60, 16, 8, 36);
      ctx.fillRect(60, 76, 8, 36);
    }
    return wrapTex(c, repX, repY);
  }

  function createPBRStudMaterial(hexColor, repX, repY, opts) {
    const T = window.THREE;
    const o = opts || {};
    return new T.MeshStandardMaterial({
      map: createStudTexture(hexColor, repX, repY),
      bumpMap: createStudBumpTexture(repX, repY),
      bumpScale: o.bumpScale !== undefined ? o.bumpScale : 0.08,
      roughness: o.roughness !== undefined ? o.roughness : 0.48,
      metalness: o.metalness !== undefined ? o.metalness : 0.08,
      emissive: o.emissive !== undefined ? o.emissive : 0x000000,
      emissiveIntensity: o.emissiveIntensity || 0
    });
  }

  function createBillboardSign(lines, bgHex, borderHex, width, height) {
    const T = window.THREE;
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');

    // Gradient dark glass background
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, bgHex || '#0f172a');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = borderHex || '#38bdf8';
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 240);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const arr = Array.isArray(lines) ? lines : [String(lines || '')];
    arr.forEach((line, idx) => {
      const y = arr.length === 1 ? 128 : 54 + idx * (156 / Math.max(1, arr.length - 1));
      ctx.fillStyle = idx === 0 ? '#fde047' : idx === 1 ? '#ffffff' : '#bae6fd';
      ctx.font = idx === 0 ? 'bold 42px Prompt, sans-serif' : idx === 1 ? 'bold 28px Prompt, sans-serif' : '600 24px Prompt, sans-serif';
      ctx.fillText(String(line).slice(0, 34), 256, y);
    });

    const tex = new T.CanvasTexture(c);
    const mat = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide });
    return new T.Mesh(new T.PlaneGeometry(width || 5.4, height || 2.7), mat);
  }

  function createFaceTexture(bgHex) {
    const T = window.THREE;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex || '#facc15';
    ctx.fillRect(0, 0, 128, 128);
    // Cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
    ctx.beginPath(); ctx.ellipse(28, 72, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(100, 72, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.ellipse(44, 52, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(84, 52, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(47, 48, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(87, 48, 3.2, 0, Math.PI * 2); ctx.fill();
    // Smile
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(64, 68, 22, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    return new T.CanvasTexture(c);
  }

  function createBossFaceTexture() {
    const T = window.THREE;
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(0, 0, 128, 128);
    // Glowing angry eyes
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.moveTo(22, 36); ctx.lineTo(56, 48); ctx.lineTo(28, 60); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(106, 36); ctx.lineTo(72, 48); ctx.lineTo(100, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(40, 50, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(88, 50, 6, 0, Math.PI * 2); ctx.fill();
    // Jaw & fangs
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 78, 72, 26);
    ctx.fillStyle = '#f8fafc';
    [34, 50, 66, 82].forEach((fx) => {
      ctx.beginPath(); ctx.moveTo(fx, 78); ctx.lineTo(fx + 6, 92); ctx.lineTo(fx + 12, 78); ctx.fill();
    });
    return new T.CanvasTexture(c);
  }

  // ==================== 3. HIGH-DETAIL 3D MODELS ====================
  function buildBlockyAvatar3D(shirtHex, capHex) {
    const T = window.THREE;
    const g = new T.Group();
    const matSkin = new T.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 });
    const matFace = new T.MeshStandardMaterial({ map: createFaceTexture('#fde047'), roughness: 0.35 });
    const matShirt = new T.MeshStandardMaterial({ color: shirtHex || 0x2563eb, roughness: 0.38, metalness: 0.12 });
    const matArmor = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.35 });
    const matJeans = new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55 });
    const matShoe = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const matCap = new T.MeshStandardMaterial({ color: capHex || 0xdc2626, roughness: 0.32 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.2 });

    // Torso + chest emblem + adventurer backpack
    const torso = new T.Mesh(new T.BoxGeometry(1.18, 1.28, 0.68), matShirt);
    torso.position.y = 1.66; torso.castShadow = true; g.add(torso);

    const belt = new T.Mesh(new T.BoxGeometry(1.22, 0.2, 0.72), matArmor);
    belt.position.y = 1.12; g.add(belt);
    const buckle = new T.Mesh(new T.BoxGeometry(0.32, 0.22, 0.76), matGold);
    buckle.position.y = 1.12; g.add(buckle);

    const emblem = new T.Mesh(new T.OctahedronGeometry(0.22, 0), matGold);
    emblem.position.set(0, 1.76, 0.38); emblem.scale.set(1, 1, 0.42); g.add(emblem);

    const pack = new T.Mesh(new T.BoxGeometry(0.84, 0.92, 0.42), matArmor);
    pack.position.set(0, 1.72, -0.52); pack.castShadow = true; g.add(pack);
    const packTrim = new T.Mesh(new T.BoxGeometry(0.86, 0.16, 0.44), matGold);
    packTrim.position.set(0, 2.02, -0.52); g.add(packTrim);

    // Head + Cap + Visor
    const head = new T.Mesh(new T.BoxGeometry(0.88, 0.88, 0.88), [matSkin, matSkin, matSkin, matSkin, matFace, matSkin]);
    head.position.y = 2.78; head.castShadow = true; g.add(head);

    const capTop = new T.Mesh(new T.BoxGeometry(0.96, 0.28, 0.96), matCap);
    capTop.position.set(0, 3.28, 0); capTop.castShadow = true; g.add(capTop);
    const capBrim = new T.Mesh(new T.BoxGeometry(0.94, 0.1, 0.48), matCap);
    capBrim.position.set(0, 3.16, 0.54); g.add(capBrim);
    const capBadge = new T.Mesh(new T.BoxGeometry(0.26, 0.16, 0.08), matGold);
    capBadge.position.set(0, 3.28, 0.49); g.add(capBadge);

    const makeLimb = (w, h, d, mat, px, py) => {
      const piv = new T.Group(); piv.position.set(px, py, 0);
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      mesh.position.y = -h / 2; mesh.castShadow = true; piv.add(mesh);
      g.add(piv);
      return piv;
    };

    const armL = makeLimb(0.42, 1.15, 0.46, matShirt, -0.84, 2.24);
    const armR = makeLimb(0.42, 1.15, 0.46, matShirt, 0.84, 2.24);
    [-1, 1].forEach((s) => {
      const pauldron = new T.Mesh(new T.BoxGeometry(0.5, 0.22, 0.54), matGold);
      pauldron.position.y = -0.08;
      (s < 0 ? armL : armR).add(pauldron);
    });
    const handL = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin); handL.position.y = -1.16; armL.add(handL);
    const handR = new T.Mesh(new T.BoxGeometry(0.4, 0.28, 0.42), matSkin); handR.position.y = -1.16; armR.add(handR);

    const legL = makeLimb(0.48, 1.0, 0.5, matJeans, -0.31, 1.02);
    const legR = makeLimb(0.48, 1.0, 0.5, matJeans, 0.31, 1.02);
    const shoeL = new T.Mesh(new T.BoxGeometry(0.52, 0.26, 0.68), matShoe); shoeL.position.set(0, -0.94, 0.09); legL.add(shoeL);
    const shoeR = new T.Mesh(new T.BoxGeometry(0.52, 0.26, 0.68), matShoe); shoeR.position.set(0, -0.94, 0.09); legR.add(shoeR);

    const carrySlot = new T.Group();
    carrySlot.position.set(0, 4.15, 0);
    g.add(carrySlot);

    g.userData = { armL, armR, legL, legR, carrySlot };
    return g;
  }

  function buildPetModel3D(petType, colorHex) {
    if (B3D.Pets && B3D.Pets.Models && typeof B3D.Pets.Models.buildAdvancedPet3D === 'function') {
      return B3D.Pets.Models.buildAdvancedPet3D(petType, colorHex);
    }
    const T = window.THREE;
    const g = new T.Group();
    const spec = PET_TYPES_3D.find((p) => p.id === petType) || PET_TYPES_3D[0];
    const mainCol = colorHex || spec.defaultHex;
    const matBody = new T.MeshStandardMaterial({ color: mainCol, metalness: petType === 'dragon' ? 0.38 : 0.12, roughness: 0.26 });
    const matBelly = new T.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.45 });
    const matEye = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
    const matEyeHi = new T.MeshBasicMaterial({ color: 0xffffff });

    const body = new T.Mesh(new T.BoxGeometry(1.18, 1.02, 1.24), matBody);
    body.castShadow = true; g.add(body);
    const belly = new T.Mesh(new T.BoxGeometry(0.76, 0.62, 0.12), matBelly);
    belly.position.set(0, -0.14, 0.6); g.add(belly);

    [-0.28, 0.28].forEach((ex) => {
      const eye = new T.Mesh(new T.BoxGeometry(0.22, 0.28, 0.08), matEye);
      eye.position.set(ex, 0.14, 0.62); g.add(eye);
      const hi = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 0.09), matEyeHi);
      hi.position.set(ex + 0.04, 0.2, 0.64); g.add(hi);
    });

    // Cute paws
    [[-0.36, -0.56, 0.36], [0.36, -0.56, 0.36], [-0.36, -0.56, -0.36], [0.36, -0.56, -0.36]].forEach(([px, py, pz]) => {
      const paw = new T.Mesh(new T.BoxGeometry(0.26, 0.22, 0.26), matBody);
      paw.position.set(px, py, pz); g.add(paw);
    });

    let wingL = null, wingR = null, tail = null;
    if (petType === 'dragon') {
      const matAcc = new T.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.2, roughness: 0.3 });
      [-0.32, 0.32].forEach((hx) => {
        const horn = new T.Mesh(new T.ConeGeometry(0.14, 0.44, 5), matAcc);
        horn.position.set(hx, 0.7, 0.12); g.add(horn);
      });
      wingL = new T.Mesh(new T.BoxGeometry(0.85, 0.12, 0.56), matAcc); wingL.position.set(-0.92, 0.18, -0.05); g.add(wingL);
      wingR = new T.Mesh(new T.BoxGeometry(0.85, 0.12, 0.56), matAcc); wingR.position.set(0.92, 0.18, -0.05); g.add(wingR);
      tail = new T.Mesh(new T.ConeGeometry(0.24, 0.9, 5), matAcc);
      tail.rotation.x = -Math.PI / 2; tail.position.set(0, -0.06, -0.96); g.add(tail);
    } else if (petType === 'cat') {
      const matEar = new T.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3 });
      [-0.34, 0.34].forEach((ex) => {
        const ear = new T.Mesh(new T.ConeGeometry(0.24, 0.46, 4), matEar);
        ear.position.set(ex, 0.72, 0.22); g.add(ear);
      });
      tail = new T.Mesh(new T.BoxGeometry(0.22, 0.72, 0.22), new T.MeshStandardMaterial({ color: 0x38bdf8 }));
      tail.position.set(0, 0.32, -0.78); tail.rotation.x = -0.45; g.add(tail);
    } else if (petType === 'dino') {
      const matSpike = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
      const snout = new T.Mesh(new T.BoxGeometry(0.78, 0.48, 0.52), matBody); snout.position.set(0, -0.1, 0.76); g.add(snout);
      for (let i = 0; i < 3; i++) {
        const sp = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 4), matSpike);
        sp.position.set(0, 0.66, 0.28 - i * 0.36); g.add(sp);
      }
      tail = new T.Mesh(new T.BoxGeometry(0.46, 0.38, 0.85), matBody);
      tail.position.set(0, -0.1, -0.92); g.add(tail);
    } else {
      const matHorn = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.55 });
      const horn = new T.Mesh(new T.ConeGeometry(0.15, 0.72, 6), matHorn);
      horn.position.set(0, 0.82, 0.38); horn.rotation.x = 0.32; g.add(horn);
      const matWing = new T.MeshStandardMaterial({ color: 0xec4899, emissive: 0x9d174d, emissiveIntensity: 0.2, roughness: 0.25 });
      wingL = new T.Mesh(new T.BoxGeometry(0.76, 0.12, 0.52), matWing); wingL.position.set(-0.9, 0.16, -0.05); g.add(wingL);
      wingR = new T.Mesh(new T.BoxGeometry(0.76, 0.12, 0.52), matWing); wingR.position.set(0.9, 0.16, -0.05); g.add(wingR);
    }

    g.userData = { petType, bodyMat: matBody, wingL, wingR, tail };
    return g;
  }

  function buildBlockyCar3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matBody = new T.MeshStandardMaterial({ color: 0xef4444, metalness: 0.45, roughness: 0.18 });
    const matTrim = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.3 });
    const matRim = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.2 });
    const matGlass = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68, roughness: 0.08, metalness: 0.3 });
    const matLight = new T.MeshBasicMaterial({ color: 0xfef08a });
    const matTail = new T.MeshBasicMaterial({ color: 0xff1e42 });
    const matNeon = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 });

    // Sculpted chassis + front splitter + side skirts
    const chas = new T.Mesh(new T.BoxGeometry(2.9, 0.88, 5.4), matBody);
    chas.position.y = 0.94; chas.castShadow = true; g.add(chas);
    const hood = new T.Mesh(new T.BoxGeometry(2.4, 0.34, 1.85), matBody);
    hood.position.set(0, 1.44, 1.5); hood.rotation.x = 0.08; g.add(hood);
    const stripe = new T.Mesh(new T.BoxGeometry(0.55, 0.92, 5.44), new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));
    stripe.position.y = 0.96; g.add(stripe);
    const splitter = new T.Mesh(new T.BoxGeometry(3.0, 0.16, 0.6), matTrim);
    splitter.position.set(0, 0.56, 2.55); g.add(splitter);

    // Underglow strip
    const under = new T.Mesh(new T.BoxGeometry(2.5, 0.08, 4.6), matNeon);
    under.position.y = 0.44; g.add(under);

    // Windshield + cockpit seats + rear GT wing
    const wind = new T.Mesh(new T.BoxGeometry(2.35, 0.88, 0.2), matGlass);
    wind.position.set(0, 1.82, 0.95); wind.rotation.x = -0.4; g.add(wind);
    const seat = new T.Mesh(new T.BoxGeometry(1.9, 0.75, 0.4), matTrim);
    seat.position.set(0, 1.48, -0.75); g.add(seat);
    const wing = new T.Mesh(new T.BoxGeometry(3.0, 0.16, 0.72), matTrim);
    wing.position.set(0, 2.08, -2.35); wing.castShadow = true; g.add(wing);
    [-1.15, 1.15].forEach((sx) => {
      const strut = new T.Mesh(new T.BoxGeometry(0.18, 0.72, 0.24), matTrim);
      strut.position.set(sx, 1.72, -2.35); g.add(strut);
    });

    // Headlights, Taillights & Dual Exhaust
    [-1.0, 1.0].forEach((lx) => {
      const hl = new T.Mesh(new T.BoxGeometry(0.58, 0.28, 0.12), matLight);
      hl.position.set(lx, 1.02, 2.72); g.add(hl);
      const tl = new T.Mesh(new T.BoxGeometry(0.72, 0.24, 0.12), matTail);
      tl.position.set(lx, 1.08, -2.72); g.add(tl);
    });
    [-0.42, 0.42].forEach((ex) => {
      const pipe = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.32, 8), matRim);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(ex, 0.68, -2.78); g.add(pipe);
    });

    const wheels = [];
    [[-1.54, 1.6], [1.54, 1.6], [-1.54, -1.6], [1.54, -1.6]].forEach(([wx, wz]) => {
      const wg = new T.Group();
      const tire = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.46, 14), matTrim);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true; wg.add(tire);
      const rim = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.49, 8), matRim);
      rim.rotation.z = Math.PI / 2; wg.add(rim);
      wg.position.set(wx, 0.6, wz);
      g.add(wg);
      wheels.push(wg);
    });
    g.userData = { wheels };
    return g;
  }

  function buildBossMonster3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matObsidian = new T.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.32, metalness: 0.45 });
    const matArmor = new T.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.28, metalness: 0.5 });
    const matCyan = new T.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.85, roughness: 0.15 });
    const matFace = new T.MeshStandardMaterial({ map: createBossFaceTexture(), roughness: 0.3 });

    const torso = new T.Mesh(new T.BoxGeometry(4.2, 4.4, 2.6), matObsidian);
    torso.position.y = 4.6; torso.castShadow = true; g.add(torso);

    const chestPlate = new T.Mesh(new T.BoxGeometry(4.5, 2.1, 2.9), matArmor);
    chestPlate.position.y = 5.4; g.add(chestPlate);

    const core = new T.Mesh(new T.OctahedronGeometry(1.05, 0), matCyan);
    core.position.set(0, 5.2, 1.65); g.add(core);

    const head = new T.Mesh(new T.BoxGeometry(2.8, 2.5, 2.5), [matObsidian, matObsidian, matObsidian, matObsidian, matFace, matObsidian]);
    head.position.y = 8.1; head.castShadow = true; g.add(head);

    // Crown & floating crystal spikes
    const crown = new T.Mesh(new T.ConeGeometry(0.85, 2.1, 5), matCyan);
    crown.position.set(0, 10.2, 0); g.add(crown);
    [-1.4, 1.4].forEach((hx) => {
      const horn = new T.Mesh(new T.ConeGeometry(0.45, 1.8, 4), matCyan);
      horn.position.set(hx, 9.6, 0); horn.rotation.z = hx > 0 ? -0.35 : 0.35; g.add(horn);
    });

    // Articulated giant arms + shoulder pauldrons
    const armL = new T.Group(); armL.position.set(-3.1, 6.2, 0.2);
    const armLMesh = new T.Mesh(new T.BoxGeometry(1.45, 3.8, 1.45), matArmor);
    armLMesh.position.y = -1.6; armLMesh.castShadow = true; armL.add(armLMesh);
    const shL = new T.Mesh(new T.OctahedronGeometry(1.15, 0), matCyan); shL.position.y = 0.4; armL.add(shL);
    g.add(armL);

    const armR = new T.Group(); armR.position.set(3.1, 6.2, 0.2);
    const armRMesh = new T.Mesh(new T.BoxGeometry(1.45, 3.8, 1.45), matArmor);
    armRMesh.position.y = -1.6; armRMesh.castShadow = true; armR.add(armRMesh);
    const shR = new T.Mesh(new T.OctahedronGeometry(1.15, 0), matCyan); shR.position.y = 0.4; armR.add(shR);
    g.add(armR);

    const legL = new T.Mesh(new T.BoxGeometry(1.4, 2.5, 1.5), matObsidian); legL.position.set(-1.1, 1.25, 0); g.add(legL);
    const legR = new T.Mesh(new T.BoxGeometry(1.4, 2.5, 1.5), matObsidian); legR.position.set(1.1, 1.25, 0); g.add(legR);

    const auraRing = new T.Mesh(
      new T.TorusGeometry(4.4, 0.22, 8, 28),
      new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.7 })
    );
    auraRing.rotation.x = Math.PI / 2; auraRing.position.y = 0.6; g.add(auraRing);

    g.userData = { core, armL, armR, auraRing, coreMat: matCyan };
    return g;
  }

  function buildGuardMonster3D() {
    const T = window.THREE;
    const g = new T.Group();
    const matArmor = new T.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.35, metalness: 0.35 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 });
    const matEye = new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.85 });

    const body = new T.Mesh(new T.BoxGeometry(2.0, 2.4, 1.5), matArmor);
    body.position.y = 1.8; body.castShadow = true; g.add(body);
    const head = new T.Mesh(new T.BoxGeometry(1.4, 1.3, 1.3), matArmor);
    head.position.y = 3.5; head.castShadow = true; g.add(head);
    const crest = new T.Mesh(new T.BoxGeometry(0.35, 0.6, 1.45), matGold);
    crest.position.y = 4.35; g.add(crest);
    [-0.36, 0.36].forEach((ex) => {
      const eye = new T.Mesh(new T.BoxGeometry(0.32, 0.26, 0.15), matEye);
      eye.position.set(ex, 3.55, 0.65); g.add(eye);
    });
    // Spear
    const spear = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 4.2, 6), matGold);
    spear.position.set(1.3, 2.2, 0.4); spear.rotation.x = 0.25; g.add(spear);

    // Detection aura ring on sand
    const detRing = new T.Mesh(
      new T.RingGeometry(2.4, 2.8, 20),
      new T.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55, side: T.DoubleSide })
    );
    detRing.rotation.x = -Math.PI / 2; detRing.position.y = 0.15; g.add(detRing);
    return g;
  }

  function buildFood3DMesh(foodSpec) {
    const T = window.THREE;
    const g = new T.Group();
    const plate = new T.Mesh(new T.CylinderGeometry(1.05, 0.85, 0.12, 14), new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 }));
    plate.position.y = 0.06; g.add(plate);

    if (foodSpec.id === 'burger') {
      const bunM = new T.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
      const meatM = new T.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.7 });
      const cheeseM = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
      const letM = new T.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
      const b1 = new T.Mesh(new T.CylinderGeometry(0.75, 0.72, 0.28, 12), bunM); b1.position.y = 0.24; g.add(b1);
      const mt = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.26, 12), meatM); mt.position.y = 0.5; g.add(mt);
      const ch = new T.Mesh(new T.BoxGeometry(1.16, 0.08, 1.16), cheeseM); ch.position.y = 0.66; ch.rotation.y = 0.4; g.add(ch);
      const lt = new T.Mesh(new T.CylinderGeometry(0.84, 0.82, 0.12, 12), letM); lt.position.y = 0.76; g.add(lt);
      const b2 = new T.Mesh(new T.SphereGeometry(0.75, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), bunM); b2.position.y = 0.8; g.add(b2);
    } else if (foodSpec.id === 'icecream') {
      const cone = new T.Mesh(new T.ConeGeometry(0.44, 1.05, 10), new T.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 }));
      cone.rotation.x = Math.PI; cone.position.y = 0.62; g.add(cone);
      const sc1 = new T.Mesh(new T.SphereGeometry(0.5, 12, 12), new T.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 })); sc1.position.y = 1.2; g.add(sc1);
      const sc2 = new T.Mesh(new T.SphereGeometry(0.38, 12, 12), new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })); sc2.position.y = 1.66; g.add(sc2);
      const cherry = new T.Mesh(new T.SphereGeometry(0.14, 8, 8), new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 })); cherry.position.y = 2.08; g.add(cherry);
    } else if (foodSpec.id === 'pizza') {
      const crust = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.18, 14), new T.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.6 })); crust.position.y = 0.22; g.add(crust);
      const sauce = new T.Mesh(new T.CylinderGeometry(0.76, 0.76, 0.2, 14), new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })); sauce.position.y = 0.23; g.add(sauce);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const pep = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.06, 8), new T.MeshStandardMaterial({ color: 0x991b1b }));
        pep.position.set(Math.cos(a) * 0.4, 0.34, Math.sin(a) * 0.4); g.add(pep);
      }
    } else {
      const cup = new T.Mesh(new T.CylinderGeometry(0.48, 0.36, 1.15, 12), new T.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, roughness: 0.15 }));
      cup.position.y = 0.68; g.add(cup);
      const rim = new T.Mesh(new T.TorusGeometry(0.46, 0.05, 6, 14), new T.MeshStandardMaterial({ color: 0xfef08a }));
      rim.rotation.x = Math.PI / 2; rim.position.y = 1.25; g.add(rim);
      const straw = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.75, 6), new T.MeshStandardMaterial({ color: 0xffffff }));
      straw.position.set(0.14, 1.38, 0); straw.rotation.z = -0.22; g.add(straw);
    }
    return g;
  }

  function createForestPickupMesh(THREE, itemSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: itemSpec.color, emissive: itemSpec.color, emissiveIntensity: 0.25, roughness: 0.35 });
    if (itemSpec.shape === 'log') {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.9, 9), mat);
      log.rotation.z = Math.PI / 2; log.position.y = 0.75; log.castShadow = true; g.add(log);
    } else if (itemSpec.shape === 'mushroom') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.85, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      stem.position.y = 0.55; g.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      cap.position.y = 0.92; cap.castShadow = true; g.add(cap);
    } else if (itemSpec.shape === 'lantern') {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.95, 8), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.75 }));
      glass.position.y = 0.95; g.add(glass);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.4, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      top.position.y = 1.6; g.add(top);
    } else if (itemSpec.shape === 'octa') {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 0), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.55, metalness: 0.3, roughness: 0.15 }));
      gem.position.y = 1.05; gem.castShadow = true; g.add(gem);
    } else if (itemSpec.shape === 'flask') {
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.25, 10), mat);
      bot.position.y = 0.85; bot.castShadow = true; g.add(bot);
    } else {
      const obj = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 12), mat);
      obj.position.y = 0.95; obj.castShadow = true; g.add(obj);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
      leaf.position.set(0.18, 1.65, 0); leaf.rotation.z = 0.4; g.add(leaf);
    }
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.22; g.add(ring);
    return g;
  }

  function createEgg3DMesh(THREE, eggSpec) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: eggSpec.hex, emissive: eggSpec.hex, emissiveIntensity: 0.3, metalness: 0.32, roughness: 0.18 });
    const egg = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 14), mat);
    egg.scale.set(0.95, 1.35, 0.95); egg.position.y = 1.45; egg.castShadow = true; g.add(egg);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.12, 8, 18), new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.65, roughness: 0.2 }));
    belt.rotation.x = Math.PI / 2; belt.position.y = 1.4; g.add(belt);
    return g;
  }

  function buildSeaCreature3D(fishSpec) {
    const T = window.THREE;
    const g = new T.Group();
    const mat = new T.MeshStandardMaterial({ color: fishSpec.color, roughness: 0.28, metalness: 0.15 });
    const finMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const body = new T.Mesh(new T.BoxGeometry(2.2, 1.15, 1.15), mat);
    body.castShadow = true; g.add(body);
    const dorsal = new T.Mesh(new T.ConeGeometry(0.45, 0.95, 4), mat);
    dorsal.position.set(0.1, 0.9, 0); dorsal.rotation.z = -0.35; g.add(dorsal);
    const tail = new T.Mesh(new T.ConeGeometry(0.65, 1.1, 4), finMat);
    tail.position.set(-1.5, 0, 0); tail.rotation.z = Math.PI / 2; g.add(tail);
    const eye = new T.Mesh(new T.BoxGeometry(0.26, 0.26, 1.24), new T.MeshBasicMaterial({ color: 0xfef08a }));
    eye.position.set(0.68, 0.22, 0); g.add(eye);
    return g;
  }

  // ==================== 4. INSTANCED MESH OPTIMIZER (LOW DRAW CALLS) ====================
  function scatterInstancedTrees(scene, positions, opts) {
    const T = window.THREE;
    if (!positions || !positions.length) return;
    const o = opts || {};
    const count = positions.length;
    const trunkGeo = new T.CylinderGeometry(0.42, 0.6, 4.2, 7);
    const leaf1Geo = o.pine ? new T.ConeGeometry(2.7, 4.2, 7) : new T.BoxGeometry(4.2, 2.4, 4.2);
    const leaf2Geo = o.pine ? new T.ConeGeometry(2.0, 3.6, 7) : new T.BoxGeometry(2.9, 2.0, 2.9);

    const trunkMat = new T.MeshStandardMaterial({ color: o.trunkColor || 0x713f12, roughness: 0.85 });
    const leafMat = new T.MeshStandardMaterial({ color: o.leafColor || 0x15803d, roughness: 0.65 });

    const trunks = new T.InstancedMesh(trunkGeo, trunkMat, count);
    const leaves1 = new T.InstancedMesh(leaf1Geo, leafMat, count);
    const leaves2 = new T.InstancedMesh(leaf2Geo, leafMat, count);
    trunks.castShadow = true;
    leaves1.castShadow = true;

    const dummy = new T.Object3D();
    positions.forEach((p, idx) => {
      const sc = p[2] || (0.85 + (idx % 5) * 0.12);
      const rot = (idx * 1.37) % (Math.PI * 2);

      dummy.position.set(p[0], 2.1 * sc, p[1]);
      dummy.rotation.set(0, rot, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p[0], (o.pine ? 4.8 : 4.5) * sc, p[1]);
      dummy.updateMatrix();
      leaves1.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p[0], (o.pine ? 7.1 : 6.4) * sc, p[1]);
      dummy.updateMatrix();
      leaves2.setMatrixAt(idx, dummy.matrix);
    });

    trunks.instanceMatrix.needsUpdate = true;
    leaves1.instanceMatrix.needsUpdate = true;
    leaves2.instanceMatrix.needsUpdate = true;
    scene.add(trunks, leaves1, leaves2);
  }

  function scatterInstancedLamps(scene, positions) {
    const T = window.THREE;
    if (!positions || !positions.length) return;
    const count = positions.length;
    const poleGeo = new T.CylinderGeometry(0.16, 0.22, 5.2, 6);
    const bulbGeo = new T.OctahedronGeometry(0.5, 0);
    const poleMat = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
    const bulbMat = new T.MeshBasicMaterial({ color: 0xfef08a });

    const poles = new T.InstancedMesh(poleGeo, poleMat, count);
    const bulbs = new T.InstancedMesh(bulbGeo, bulbMat, count);
    const dummy = new T.Object3D();

    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 2.6, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 5.45, z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    scene.add(poles, bulbs);
  }

  // ==================== 5. DYNAMIC MULTI-TRACK MUSIC & AMBIENT ENGINE ====================
  const TRACK_DEFS = {
    plaza: {
      bpm: 118, leadWave: 'triangle', bassWave: 'sine',
      chords: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]],
      melody: [523.25, 0, 659.25, 587.33, 523.25, 0, 783.99, 659.25, 698.46, 0, 659.25, 587.33, 523.25, 587.33, 659.25, 0],
      bass: [130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0, 87.31, 0, 87.31, 0, 98.0, 0, 98.0, 110.0],
      drums: true, ambient: 'breeze'
    },
    forest: {
      bpm: 94, leadWave: 'sine', bassWave: 'triangle',
      chords: [[146.83, 174.61, 220.0], [130.81, 164.81, 196.0], [116.54, 146.83, 174.61], [110.0, 138.59, 164.81]],
      melody: [440.0, 0, 523.25, 440.0, 392.0, 0, 349.23, 0, 466.16, 440.0, 392.0, 0, 329.63, 0, 293.66, 0],
      bass: [73.42, 0, 0, 73.42, 65.41, 0, 0, 65.41, 58.27, 0, 0, 58.27, 55.0, 0, 65.41, 0],
      drums: false, ambient: 'forest'
    },
    desert: {
      bpm: 112, leadWave: 'sawtooth', bassWave: 'triangle', filterHz: 1100,
      chords: [[146.83, 185.0, 220.0], [155.56, 196.0, 233.08], [146.83, 185.0, 220.0], [130.81, 164.81, 196.0]],
      melody: [587.33, 622.25, 739.99, 622.25, 587.33, 0, 440.0, 587.33, 622.25, 739.99, 880.0, 739.99, 622.25, 587.33, 440.0, 0],
      bass: [73.42, 0, 73.42, 110.0, 77.78, 0, 77.78, 116.54, 73.42, 0, 73.42, 110.0, 65.41, 0, 73.42, 0],
      drums: true, ambient: 'desert'
    },
    island: {
      bpm: 138, leadWave: 'sawtooth', bassWave: 'sawtooth', filterHz: 1650,
      chords: [[164.81, 196.0, 246.94], [130.81, 164.81, 196.0], [146.83, 174.61, 220.0], [123.47, 155.56, 185.0]],
      melody: [659.25, 659.25, 783.99, 659.25, 987.77, 880.0, 783.99, 659.25, 587.33, 659.25, 739.99, 783.99, 659.25, 587.33, 493.88, 622.25],
      bass: [82.41, 82.41, 123.47, 82.41, 65.41, 65.41, 98.0, 65.41, 73.42, 73.42, 110.0, 73.42, 61.74, 61.74, 92.5, 123.47],
      drums: true, heavyDrums: true, ambient: 'volcano'
    },
    cafe: {
      bpm: 84, leadWave: 'sine', bassWave: 'sine',
      chords: [[174.61, 220.0, 261.63, 329.63], [146.83, 174.61, 220.0, 261.63], [196.0, 233.08, 293.66, 349.23], [130.81, 164.81, 196.0, 233.08]],
      melody: [523.25, 0, 440.0, 0, 392.0, 440.0, 523.25, 0, 587.33, 0, 523.25, 440.0, 392.0, 0, 349.23, 0],
      bass: [87.31, 0, 0, 110.0, 73.42, 0, 0, 87.31, 98.0, 0, 0, 116.54, 65.41, 0, 82.41, 0],
      drums: false, ambient: 'none'
    },
    obby: {
      bpm: 126, leadWave: 'square', bassWave: 'triangle', filterHz: 1500,
      chords: [[196.0, 246.94, 293.66], [146.83, 185.0, 220.0], [164.81, 196.0, 246.94], [130.81, 164.81, 196.0]],
      melody: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88, 392.0],
      bass: [98.0, 0, 146.83, 0, 73.42, 0, 110.0, 0, 82.41, 0, 123.47, 0, 65.41, 0, 98.0, 110.0],
      drums: true, ambient: 'breeze'
    },
    pier: {
      bpm: 92, leadWave: 'triangle', bassWave: 'sine',
      chords: [[220.0, 277.18, 329.63], [185.0, 220.0, 277.18], [146.83, 185.0, 220.0], [164.81, 207.65, 246.94]],
      melody: [554.37, 0, 440.0, 554.37, 659.25, 0, 554.37, 440.0, 587.33, 0, 554.37, 440.0, 493.88, 0, 440.0, 0],
      bass: [110.0, 0, 0, 110.0, 92.5, 0, 0, 92.5, 73.42, 0, 0, 73.42, 82.41, 0, 98.0, 0],
      drums: false, ambient: 'ocean'
    }
  };

  class DynamicMusicManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.ambientGain = null;
      this.volume = 0.45;
      this.muted = false;
      this.currentTrack = null;
      this.situation = 'normal';
      this.stepIdx = 0;
      this.timer = null;
      this.ambientNodes = [];
      this.sessionId = 0;
      this.unlocked = false;

      const unlockOnce = () => {
        this.unlock();
        window.removeEventListener('pointerdown', unlockOnce);
        window.removeEventListener('keydown', unlockOnce);
      };
      window.addEventListener('pointerdown', unlockOnce, { passive: true });
      window.addEventListener('keydown', unlockOnce, { passive: true });
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = window.__b3dAudio || new AC();
      window.__b3dAudio = this.ctx;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.001;
      this.musicGain.connect(this.masterGain);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.001;
      this.ambientGain.connect(this.masterGain);
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      this.unlocked = true;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, Number(v)));
      if (this.masterGain && this.ctx && !this.muted) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
      }
    }

    setMuted(m) {
      this.muted = Boolean(m);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
      }
    }

    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }

    stopAmbient() {
      this.ambientNodes.forEach((n) => {
        try { if (n.stop) n.stop(); } catch (e) {}
        try { if (n.disconnect) n.disconnect(); } catch (e) {}
      });
      this.ambientNodes = [];
    }

    startAmbient(kind) {
      this.stopAmbient();
      if (!kind || kind === 'none') return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      // White noise buffer (2 seconds looped) for ocean waves, forest wind, desert wind, volcano rumble
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      if (kind === 'ocean') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        g.gain.value = 0.16;
        // Wave swell LFO
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.18;
        lfoGain.gain.value = 0.11;
        lfo.connect(lfoGain);
        lfoGain.connect(g.gain);
        lfo.start();
        this.ambientNodes.push(lfo, lfoGain);
      } else if (kind === 'forest') {
        filter.type = 'bandpass';
        filter.frequency.value = 650;
        filter.Q.value = 1.4;
        g.gain.value = 0.07;
      } else if (kind === 'desert') {
        filter.type = 'bandpass';
        filter.frequency.value = 920;
        filter.Q.value = 2.2;
        g.gain.value = 0.06;
      } else if (kind === 'volcano') {
        filter.type = 'lowpass';
        filter.frequency.value = 160;
        g.gain.value = 0.14;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 500;
        g.gain.value = 0.035;
      }

      src.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      src.start();
      this.ambientNodes.push(src, filter, g);
    }

    playZone(zoneId) {
      const key = TRACK_DEFS[zoneId] ? zoneId : 'plaza';
      if (this.currentTrack === key && this.timer) return;

      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});

      const mySession = ++this.sessionId;
      // Smooth fade-out before switching
      const now = ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(0.001, now + 0.28);
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.linearRampToValueAtTime(0.001, now + 0.28);

      if (this.timer) { clearInterval(this.timer); this.timer = null; }

      setTimeout(() => {
        if (mySession !== this.sessionId) return;
        this.currentTrack = key;
        this.situation = 'normal';
        this.stepIdx = 0;
        const track = TRACK_DEFS[key];
        this.startAmbient(track.ambient);

        const t0 = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(t0);
        this.musicGain.gain.setValueAtTime(0.001, t0);
        this.musicGain.gain.linearRampToValueAtTime(0.75, t0 + 0.75);
        this.ambientGain.gain.cancelScheduledValues(t0);
        this.ambientGain.gain.setValueAtTime(0.001, t0);
        this.ambientGain.gain.linearRampToValueAtTime(0.65, t0 + 0.85);

        this.restartSequencer(mySession);
      }, 300);
    }

    restartSequencer(expectedSession) {
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      const track = TRACK_DEFS[this.currentTrack];
      if (!track) return;

      let bpm = track.bpm;
      if (this.situation === 'boss_phase2') bpm = Math.round(bpm * 1.07);
      else if (this.situation === 'boss_enrage' || this.situation === 'obby_summit') bpm = Math.round(bpm * 1.15);

      const stepMs = Math.max(120, Math.round((60 / bpm / 2) * 1000)); // 8th-note steps
      this.timer = setInterval(() => {
        if (expectedSession !== this.sessionId || !this.ctx || this.ctx.state !== 'running') return;
        this.triggerStep(track, this.stepIdx);
        this.stepIdx = (this.stepIdx + 1) % 16;
      }, stepMs);
    }

    triggerStep(track, step) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const chordIdx = Math.floor(step / 4) % track.chords.length;

      // 1. Warm Chord Pad every 4 steps
      if (step % 4 === 0) {
        track.chords[chordIdx].forEach((freq) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.045, now + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
          osc.connect(g); g.connect(this.musicGain);
          osc.start(now); osc.stop(now + 1.0);
        });
      }

      // 2. Bassline
      const bFreq = track.bass[step];
      if (bFreq > 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = track.bassWave || 'sine';
        osc.frequency.setValueAtTime(bFreq, now);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g); g.connect(this.musicGain);
        osc.start(now); osc.stop(now + 0.25);
      }

      // 3. Lead Melody with Lowpass Filter
      const mFreq = track.melody[step];
      if (mFreq > 0) {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = track.leadWave || 'triangle';
        osc.frequency.setValueAtTime(mFreq, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(track.filterHz || 2200, now);
        g.gain.setValueAtTime(0.075, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(flt); flt.connect(g); g.connect(this.musicGain);
        osc.start(now); osc.stop(now + 0.28);
      }

      // 4. Percussion (Kick & Hi-Hat)
      if (track.drums) {
        if (step % 4 === 0 || (track.heavyDrums && step % 4 === 2)) {
          const kick = ctx.createOscillator();
          const kg = ctx.createGain();
          kick.type = 'sine';
          kick.frequency.setValueAtTime(145, now);
          kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
          kg.gain.setValueAtTime(track.heavyDrums ? 0.18 : 0.12, now);
          kg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          kick.connect(kg); kg.connect(this.musicGain);
          kick.start(now); kick.stop(now + 0.14);
        }
        if (step % 2 === 1) {
          const hat = ctx.createOscillator();
          const hg = ctx.createGain();
          hat.type = 'square';
          hat.frequency.setValueAtTime(5400, now);
          hg.gain.setValueAtTime(0.015, now);
          hg.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          hat.connect(hg); hg.connect(this.musicGain);
          hat.start(now); hat.stop(now + 0.05);
        }
      }

      // 5. Periodic Nature Accents (Forest Cricket / Ocean Seagull)
      if (track.ambient === 'forest' && step === 14 && Math.random() < 0.45) {
        const cr = ctx.createOscillator();
        const cg = ctx.createGain();
        cr.type = 'sine'; cr.frequency.setValueAtTime(4200, now);
        cg.gain.setValueAtTime(0.018, now); cg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        cr.connect(cg); cg.connect(this.ambientGain);
        cr.start(now); cr.stop(now + 0.1);
      } else if (track.ambient === 'ocean' && step === 12 && Math.random() < 0.28) {
        const gull = ctx.createOscillator();
        const gg = ctx.createGain();
        gull.type = 'sine';
        gull.frequency.setValueAtTime(1480, now);
        gull.frequency.exponentialRampToValueAtTime(980, now + 0.35);
        gg.gain.setValueAtTime(0.028, now); gg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        gull.connect(gg); gg.connect(this.ambientGain);
        gull.start(now); gull.stop(now + 0.4);
      }
    }

    setSituation(sit) {
      if (sit === 'mission_start' || sit === 'victory' || sit === 'defeat') {
        this.playStinger(sit);
        return;
      }
      if (this.situation === sit) return;
      this.situation = sit;
      if (this.timer) this.restartSequencer(this.sessionId);
    }

    playStinger(kind) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const notes =
        kind === 'victory' ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'defeat' ? [392.0, 349.23, 311.13, 261.63]
        : [440.0, 554.37, 659.25];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + (idx === notes.length - 1 ? 0.45 : 0.16));
        osc.connect(g); g.connect(this.masterGain);
        osc.start(t); osc.stop(t + 0.48);
      });
    }

    stop(fadeSec) {
      this.sessionId++;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
      this.currentTrack = null;
      if (this.ctx && this.musicGain && this.ambientGain) {
        const now = this.ctx.currentTime;
        const dur = Math.max(0.05, Number(fadeSec) || 0.3);
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.linearRampToValueAtTime(0.001, now + dur);
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.linearRampToValueAtTime(0.001, now + dur);
        setTimeout(() => this.stopAmbient(), dur * 1000 + 40);
      } else {
        this.stopAmbient();
      }
    }
  }

  const Music = new DynamicMusicManager();

  // ==================== 6. SFX, SPEECH & VOICE RECOGNITION ====================
  let activeMic = null;

  function stopMic() {
    if (activeMic) {
      try { activeMic.abort(); } catch (e) {}
      activeMic = null;
    }
  }

  function speak(text, slow) {
    try {
      stopMic();
      const ageMode = B3D.DataStore ? B3D.DataStore.get().profile.ageMode : 'kids';
      if (typeof window.speakText === 'function') {
        window.speakText(text, slow ? 0.72 : (ageMode !== 'pro' ? 0.88 : 0.96));
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = slow ? 0.72 : 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function listenVoice(targetWord, onDone, onStatus) {
    stopMic();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onStatus) onStatus('⚠️ อุปกรณ์นี้ไม่รองรับไมค์');
      return;
    }
    const rec = new SR();
    activeMic = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    if (onStatus) onStatus('🎙️ กำลังฟัง... พูด "' + targetWord + '" เลย!');
    rec.onresult = (ev) => {
      const alts = [];
      for (let i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript);
      const t = String(targetWord || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
      const matched = alts.some((a) => {
        const h = String(a || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
        return h && (h.indexOf(t) !== -1 || t.indexOf(h) !== -1);
      });
      activeMic = null;
      if (onDone) onDone(matched, alts[0] || '');
    };
    rec.onerror = (ev) => {
      activeMic = null;
      if (onStatus) onStatus('🎙️ ลองกดพูดอีกครั้ง (' + ev.error + ')');
    };
    rec.onend = () => { activeMic = null; };
    try { rec.start(); } catch (e) { activeMic = null; }
  }

  function playSfx(kind) {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    try {
      const ctx = Music.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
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
      else if (kind === 'boost') tone(320, 920, 0.22, 'sawtooth', 0.1);
      else if (kind === 'horn') { tone(440, 440, 0.12, 'sawtooth', 0.1, 0); tone(554, 554, 0.16, 'sawtooth', 0.1, 0.14); }
      else if (kind === 'splash') { tone(360, 140, 0.2, 'sine', 0.12, 0); tone(680, 320, 0.15, 'triangle', 0.09, 0.08); }
      else if (kind === 'pop') tone(560, 820, 0.09, 'sine', 0.11);
      else if (kind === 'portal') { tone(330, 660, 0.22, 'sine', 0.12, 0); tone(660, 990, 0.24, 'triangle', 0.11, 0.08); }
    } catch (e) {}
  }

  async function fetchBossWords(ageMode) {
    const mode = ageMode || (B3D.DataStore ? B3D.DataStore.get().profile.ageMode : 'kids');
    const cefr = mode === 'pro' ? 'ALL' : 'KIDS';
    if (typeof window.apiCall === 'function') {
      try {
        const res = await window.apiCall('get_session_pack', { mode: 'vocab', limit: 12, cefrFilter: cefr });
        const items = (res && res.data && res.data.items) || [];
        if (items.length >= 4) {
          return items.map((it) => {
            const wrongs = _shuffle((it.distractors || []).filter((d) => d && d !== it.meaning)).slice(0, 2);
            while (wrongs.length < 2) wrongs.push('ไม่ใช่คำนี้');
            return { id: it.id, word: String(it.word || '').trim(), meaning: String(it.meaning || '').trim(), d: wrongs, fromSheet: true };
          });
        }
      } catch (e) {}
    }
    const fb = mode === 'pro' ? BOSS_FALLBACK_Q.pro : BOSS_FALLBACK_Q.kids;
    return _shuffle(fb).map((x) => Object.assign({}, x, { fromSheet: false }));
  }

  B3D.Assets = {
    shuffle: _shuffle,
    FOREST_ITEMS,
    EGG_TEMPLATES,
    CAFE_FOODS_3D,
    OBBY_QUESTIONS_3D,
    FISH_CATALOG_3D,
    PET_TYPES_3D,
    FRUITS_3D,
    BOSS_FALLBACK_Q,
    createStudTexture,
    createStudBumpTexture,
    createSurfaceTexture,
    createPBRStudMaterial,
    createBillboardSign,
    createFaceTexture,
    createBossFaceTexture,
    buildBlockyAvatar3D,
    buildPetModel3D,
    buildBlockyCar3D,
    buildBossMonster3D,
    buildGuardMonster3D,
    buildFood3DMesh,
    createForestPickupMesh,
    createEgg3DMesh,
    buildSeaCreature3D,
    scatterInstancedTrees,
    scatterInstancedLamps,
    Music,
    playSfx,
    speak,
    listenVoice,
    stopMic,
    fetchBossWords
  };
})();
