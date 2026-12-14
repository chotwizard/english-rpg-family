/**
 * =====================================================================
 * BLOXVERSE ENGLISH WORLD (bloxworld.js v7.0)
 * All-in-One Roblox-Style 5-Mode English Learning Module
 * Drop-in companion for English RPG Mastery - Family Edition
 * Modes:
 *   1. Word Obby & Sky Tower (Listening, Reading, Spelling, Prepositions)
 *   2. Pet Hatch & Care Simulator (Speaking, Listening, Daily Life + 2yo Corner)
 *   3. Blox Cafe & Burger Tycoon (Listening, Reading, Speaking, Tycoon Upgrades)
 *   4. Mystery Doors 50 (Speaking, Writing/Spelling, Listening Reflex, Reading)
 *   5. Blox Word Fruits Arena (Grammar Sentence Builder + Voice Awakening)
 * =====================================================================
 */
(function () {
  'use strict';

  // ==================== ASSETS & CONFIG ====================
  const BLOX_ASSETS = {
    bgPlaza: './images/blox_bg_plaza.jpg',
    bgObby: './images/blox_bg_obby.jpg',
    bgCafe: './images/blox_bg_cafe.jpg',
    bgDoors: './images/blox_bg_doors.jpg',
    bgFruits: './images/blox_bg_fruits.jpg',
    avatarHero: './images/blox_avatar_hero.png',
    petDragon: './images/blox_pet_dragon.png',
    petCat: './images/blox_pet_cat.png',
    eggMythic: './images/blox_egg_mythic.png',
    monsterBoss: './images/blox_monster_boss.png'
  };

  const AVATAR_STYLES = [
    { id: 'classic', name: 'Classic Star', filter: 'none', badge: '⭐', color: '#2563eb' },
    { id: 'emerald', name: 'Emerald Ninja', filter: 'hue-rotate(115deg) saturate(1.15)', badge: '🍃', color: '#10b981' },
    { id: 'cyber', name: 'Cyber Neon', filter: 'hue-rotate(255deg) saturate(1.25)', badge: '⚡', color: '#9333ea' },
    { id: 'flame', name: 'Flame Hero', filter: 'hue-rotate(-40deg) saturate(1.3)', badge: '🔥', color: '#ef4444' },
    { id: 'gold', name: 'Golden VIP', filter: 'sepia(0.55) saturate(1.8) brightness(1.08)', badge: '👑', color: '#f59e0b' }
  ];

  const PET_CATALOG = [
    { id: 'rainbow_cat', name: 'Rainbow Cube Cat', th: 'แมวกล่องสีรุ้ง', rarity: 'RARE', sprite: BLOX_ASSETS.petCat, emoji: '🐱', bonusGold: 15, filter: 'none', egg: 'starter' },
    { id: 'golden_dragon', name: 'Golden Cube Dragon', th: 'มังกรทองทรงเหลี่ยม', rarity: 'MYTHIC', sprite: BLOX_ASSETS.petDragon, emoji: '🐉', bonusGold: 35, filter: 'none', egg: 'golden' },
    { id: 'aqua_cat', name: 'Sky Cube Kitty', th: 'เหมียวฟ้าสกายบล็อก', rarity: 'COMMON', sprite: BLOX_ASSETS.petCat, emoji: '🐱', bonusGold: 10, filter: 'hue-rotate(175deg)', egg: 'starter' },
    { id: 'mint_dino', name: 'Emerald Cube Dragon', th: 'มังกรมรกต', rarity: 'RARE', sprite: BLOX_ASSETS.petDragon, emoji: '🦖', bonusGold: 20, filter: 'hue-rotate(95deg)', egg: 'starter' },
    { id: 'berry_cat', name: 'Berry Pop Kitty', th: 'เหมียวสตรอว์เบอร์รี', rarity: 'COMMON', sprite: BLOX_ASSETS.petCat, emoji: '🍓', bonusGold: 10, filter: 'hue-rotate(-30deg) saturate(1.3)', egg: 'starter' },
    { id: 'cyber_dragon', name: 'Cyber Violet Dragon', th: 'มังกรม่วงไซเบอร์', rarity: 'EPIC', sprite: BLOX_ASSETS.petDragon, emoji: '👾', bonusGold: 28, filter: 'hue-rotate(235deg) saturate(1.3)', egg: 'golden' },
    { id: 'frost_cat', name: 'Diamond Ice Cat', th: 'แมวคริสตัลน้ำแข็ง', rarity: 'EPIC', sprite: BLOX_ASSETS.petCat, emoji: '❄️', bonusGold: 25, filter: 'hue-rotate(155deg) brightness(1.12)', egg: 'golden' },
    { id: 'galaxy_dragon', name: 'Galaxy Rainbow Dragon', th: 'มังกรจักรวาลสีรุ้ง', rarity: 'MYTHIC', sprite: BLOX_ASSETS.petDragon, emoji: '🌌', bonusGold: 45, filter: 'hue-rotate(280deg) saturate(1.5) brightness(1.1)', egg: 'mythic' }
  ];

  const RARITY_STYLES = {
    COMMON: { label: 'COMMON', cls: 'bg-slate-600 text-white border-slate-400' },
    RARE: { label: 'RARE', cls: 'bg-sky-600 text-white border-sky-300' },
    EPIC: { label: 'EPIC', cls: 'bg-purple-600 text-white border-purple-300' },
    MYTHIC: { label: 'MYTHIC ✨', cls: 'bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-slate-950 border-yellow-200' }
  };

  const PET_CARE_ITEMS = [
    { id: 'apple', word: 'apple', th: 'แอปเปิล', icon: '🍎', request: "I'm hungry! I want an APPLE!", thReq: 'หิวจัง! ขอกินแอปเปิลหน่อย!' },
    { id: 'banana', word: 'banana', th: 'กล้วย', icon: '🍌', request: "I'm hungry! Give me a BANANA!", thReq: 'หิวแล้ว! ขอกล้วยหน่อยนะ!' },
    { id: 'water', word: 'water', th: 'น้ำดื่ม', icon: '💧', request: "I'm thirsty! I need WATER!", thReq: 'หิวน้ำจัง! ขอน้ำดื่มหน่อย!' },
    { id: 'bed', word: 'bed', th: 'เตียงนอน', icon: '🛏️', request: "I'm sleepy! Take me to BED!", thReq: 'ง่วงนอนแล้ว! พาไปที่เตียงหน่อย!' },
    { id: 'soap', word: 'soap', th: 'สบู่อาบน้ำ', icon: '🧼', request: "I'm muddy! Wash me with SOAP!", thReq: 'ตัวเลอะแล้ว! อาบน้ำถูสบู่ให้หน่อย!' },
    { id: 'ball', word: 'ball', th: 'ลูกบอล', icon: '⚽', request: "I'm bored! Let's play with the BALL!", thReq: 'อยากเล่นจัง! โยนลูกบอลให้หน่อย!' },
    { id: 'icecream', word: 'ice cream', th: 'ไอศกรีม', icon: '🍦', request: "Yummy! I want ICE CREAM please!", thReq: 'อยากกินไอศกรีมเย็นๆ จัง!' },
    { id: 'milk', word: 'milk', th: 'นมสด', icon: '🥛', request: "Can I have warm MILK please?", thReq: 'ขอดื่มนมอุ่นๆ หน่อยนะ!' }
  ];

  const TODDLER_CARDS = {
    animals: [
      { word: 'Dog', th: 'น้องหมา', icon: '🐶', sound: 'Woof woof!', bg: 'from-amber-400 to-orange-500' },
      { word: 'Cat', th: 'น้องแมว', icon: '🐱', sound: 'Meow meow!', bg: 'from-pink-400 to-rose-500' },
      { word: 'Duck', th: 'เป็ดน้อย', icon: '🦆', sound: 'Quack quack!', bg: 'from-yellow-400 to-amber-500' },
      { word: 'Cow', th: 'แม่วัว', icon: '🐮', sound: 'Moo moo!', bg: 'from-emerald-400 to-teal-500' },
      { word: 'Lion', th: 'สิงโต', icon: '🦁', sound: 'Roar!', bg: 'from-orange-400 to-red-500' },
      { word: 'Dragon', th: 'มังกร', icon: '🐉', sound: 'Whoosh!', bg: 'from-indigo-400 to-purple-600' }
    ],
    colors: [
      { word: 'Red', th: 'สีแดง', icon: '❤️', sound: 'Red!', bg: 'from-red-500 to-rose-600' },
      { word: 'Blue', th: 'สีฟ้า', icon: '💙', sound: 'Blue!', bg: 'from-sky-400 to-blue-600' },
      { word: 'Yellow', th: 'สีเหลือง', icon: '💛', sound: 'Yellow!', bg: 'from-yellow-300 to-amber-500' },
      { word: 'Green', th: 'สีเขียว', icon: '💚', sound: 'Green!', bg: 'from-lime-400 to-emerald-600' },
      { word: 'Purple', th: 'สีม่วง', icon: '💜', sound: 'Purple!', bg: 'from-purple-400 to-fuchsia-600' },
      { word: 'Pink', th: 'สีชมพู', icon: '🩷', sound: 'Pink!', bg: 'from-pink-400 to-rose-500' }
    ],
    fruits: [
      { word: 'Apple', th: 'แอปเปิล', icon: '🍎', sound: 'Yummy Apple!', bg: 'from-rose-400 to-red-600' },
      { word: 'Banana', th: 'กล้วย', icon: '🍌', sound: 'Sweet Banana!', bg: 'from-yellow-300 to-amber-500' },
      { word: 'Orange', th: 'ส้ม', icon: '🍊', sound: 'Juicy Orange!', bg: 'from-orange-400 to-amber-600' },
      { word: 'Watermelon', th: 'แตงโม', icon: '🍉', sound: 'Fresh Watermelon!', bg: 'from-emerald-400 to-green-600' },
      { word: 'Grape', th: 'องุ่น', icon: '🍇', sound: 'Purple Grape!', bg: 'from-violet-400 to-purple-600' },
      { word: 'Strawberry', th: 'สตรอว์เบอร์รี', icon: '🍓', sound: 'Sweet Strawberry!', bg: 'from-pink-500 to-rose-600' }
    ]
  };

  const CAFE_MENU = [
    { id: 'burger', label: 'Burger', th: 'เบอร์เกอร์', icon: '🍔', cat: 'food' },
    { id: 'pizza', label: 'Pizza', th: 'พิซซ่า', icon: '🍕', cat: 'food' },
    { id: 'fries', label: 'Fries', th: 'เฟรนช์ฟรายส์', icon: '🍟', cat: 'food' },
    { id: 'icecream', label: 'Ice Cream', th: 'ไอศกรีม', icon: '🍦', cat: 'food' },
    { id: 'cheese', label: 'Cheese', th: 'ชีสเพิ่ม', icon: '🧀', cat: 'extra' },
    { id: 'milk', label: 'Milk', th: 'นมสด', icon: '🥛', cat: 'drink' },
    { id: 'juice', label: 'Orange Juice', th: 'น้ำส้ม', icon: '🍊', cat: 'drink' },
    { id: 'coffee', label: 'Hot Coffee', th: 'กาแฟร้อน', icon: '☕', cat: 'drink' }
  ];

  const CAFE_UPGRADES = [
    { id: 'ice_machine', name: '🍦 เครื่องทำไอศกรีมบล็อก', cost: 80, mult: 0.25, desc: '+25% รายได้ทุกออเดอร์' },
    { id: 'turbo_grill', name: '🔥 เตาย่างเบอร์เกอร์เทอร์โบ', cost: 140, mult: 0.35, desc: '+35% รายได้ทุกออเดอร์' },
    { id: 'robot_waiter', name: '🤖 หุ่นยนต์เสิร์ฟอาหาร', cost: 220, mult: 0.50, desc: '+50% ทิปโบนัสอัตโนมัติ' },
    { id: 'vip_tables', name: '✨ โต๊ะนีออน VIP', cost: 320, mult: 0.70, desc: '+70% รายได้ลูกค้า VIP' }
  ];

  const WORD_FRUITS = [
    { id: 'flame', name: 'Flame Fruit', th: 'ผลไฟอัคคี', icon: '🔥', unlockMastery: 0, color: '#f97316', skill: 'Fireball Burst!', dmg: 26 },
    { id: 'ice', name: 'Ice Fruit', th: 'ผลน้ำแข็งเยือกแข็ง', icon: '❄️', unlockMastery: 0, color: '#38bdf8', skill: 'Glacier Spikes!', dmg: 26 },
    { id: 'rumble', name: 'Rumble Fruit', th: 'ผลสายฟ้าคำราม', icon: '⚡', unlockMastery: 80, color: '#facc15', skill: 'Thunder Strike!', dmg: 32 },
    { id: 'dragon', name: 'Dragon Fruit', th: 'ผลมังกรสวรรค์', icon: '🐉', unlockMastery: 180, color: '#ec4899', skill: 'Dragon Breath!', dmg: 38 },
    { id: 'light', name: 'Light Fruit', th: 'ผลแสงสว่างศักดิ์สิทธิ์', icon: '✨', unlockMastery: 320, color: '#fde047', skill: 'Supernova Beam!', dmg: 45 }
  ];

  const SENTENCE_DECK = {
    kids: [
      { words: ['The', 'cat', 'is', 'happy.'], th: 'แมวมีความสุข' },
      { words: ['I', 'like', 'red', 'apples.'], th: 'ฉันชอบแอปเปิลสีแดง' },
      { words: ['The', 'dog', 'can', 'run.'], th: 'สุนัขสามารถวิ่งได้' },
      { words: ['She', 'has', 'a', 'dragon.'], th: 'เธอมีมังกรหนึ่งตัว' },
      { words: ['We', 'love', 'ice', 'cream.'], th: 'พวกเราชอบไอศกรีม' },
      { words: ['Look', 'at', 'the', 'star.'], th: 'ดูที่ดวงดาวสิ' },
      { words: ['He', 'drinks', 'cold', 'milk.'], th: 'เขาดื่มนมเย็น' },
      { words: ['My', 'pet', 'is', 'cute.'], th: 'สัตว์เลี้ยงของฉันน่ารัก' },
      { words: ['The', 'sun', 'is', 'yellow.'], th: 'ดวงอาทิตย์สีเหลือง' },
      { words: ['I', 'can', 'jump', 'high.'], th: 'ฉันกระโดดได้สูง' }
    ],
    pro: [
      { words: ['The', 'golden', 'dragon', 'flies', 'over', 'the', 'island.'], th: 'มังกรทองบินอยู่เหนือเกาะ' },
      { words: ['Can', 'I', 'have', 'a', 'big', 'burger', 'please?'], th: 'ขอเบอร์เกอร์ชิ้นใหญ่หน่อยได้ไหมครับ?' },
      { words: ['We', 'are', 'playing', 'a', 'fun', 'game', 'together.'], th: 'พวกเรากำลังเล่นเกมสนุกๆ ด้วยกัน' },
      { words: ['She', 'always', 'speaks', 'English', 'very', 'clearly.'], th: 'เธอพูดภาษาอังกฤษได้ชัดเจนเสมอ' },
      { words: ['Please', 'open', 'the', 'blue', 'door', 'quickly.'], th: 'กรุณาเปิดประตูสีน้ำเงินอย่างรวดเร็ว' },
      { words: ['My', 'little', 'brother', 'loves', 'fast', 'supercars.'], th: 'น้องชายของฉันชอบรถซูเปอร์คาร์เร็วๆ' },
      { words: ['They', 'found', 'a', 'secret', 'treasure', 'box.'], th: 'พวกเขาพบหีบสมบัติลับ' },
      { words: ['Every', 'hero', 'needs', 'a', 'brave', 'heart.'], th: 'ฮีโร่ทุกคนต้องการหัวใจที่กล้าหาญ' }
    ]
  };

  const FALLBACK_WORDS = {
    kids: [
      { word: 'cat', meaning: 'แมว', d: ['สุนัข', 'เป็ด'] },
      { word: 'dog', meaning: 'สุนัข', d: ['ปลา', 'นก'] },
      { word: 'sun', meaning: 'ดวงอาทิตย์', d: ['ก้อนเมฆ', 'สายฝน'] },
      { word: 'star', meaning: 'ดวงดาว', d: ['ภูเขา', 'ต้นไม้'] },
      { word: 'apple', meaning: 'แอปเปิล', d: ['กล้วย', 'ขนมปัง'] },
      { word: 'rocket', meaning: 'จรวด', d: ['จักรยาน', 'เรือ'] },
      { word: 'dragon', meaning: 'มังกร', d: ['กระต่าย', 'เต่า'] },
      { word: 'happy', meaning: 'มีความสุข', d: ['ง่วงนอน', 'หนาว'] },
      { word: 'green', meaning: 'สีเขียว', d: ['สีแดง', 'สีเหลือง'] },
      { word: 'water', meaning: 'น้ำ', d: ['ไฟ', 'ลม'] },
      { word: 'jump', meaning: 'กระโดด', d: ['นอนหลับ', 'นั่ง'] },
      { word: 'book', meaning: 'หนังสือ', d: ['ช้อน', 'หมวก'] },
      { word: 'cake', meaning: 'เค้ก', d: ['สบู่', 'รองเท้า'] },
      { word: 'bird', meaning: 'นก', d: ['ช้าง', 'งู'] }
    ],
    pro: [
      { word: 'adventure', meaning: 'การผจญภัย', d: ['ความเงียบ', 'ความเหนื่อย'] },
      { word: 'treasure', meaning: 'สมบัติ', d: ['หน้าต่าง', 'สะพาน'] },
      { word: 'courage', meaning: 'ความกล้าหาญ', d: ['ความหิว', 'ความหนาว'] },
      { word: 'mystery', meaning: 'ความลึกลับ', d: ['ความอร่อย', 'ความเร็ว'] },
      { word: 'champion', meaning: 'แชมเปียน', d: ['ผู้ชม', 'นักท่องเที่ยว'] },
      { word: 'delicious', meaning: 'อร่อยมาก', d: ['อันตราย', 'เปียกชื้น'] },
      { word: 'whisper', meaning: 'กระซิบ', d: ['ตะโกน', 'กระโดด'] },
      { word: 'discover', meaning: 'ค้นพบ', d: ['ซ่อนเร้น', 'ทำหาย'] },
      { word: 'island', meaning: 'เกาะ', d: ['ทะเลทราย', 'น้ำตก'] },
      { word: 'victory', meaning: 'ชัยชนะ', d: ['การเดินทาง', 'คำสัญญา'] }
    ]
  };

  // ==================== STATE ====================
  let bxData = null;
  let bxMode = 'plaza'; // plaza | obby | pets | cafe | doors | fruits
  let bxVocabCache = [];
  let bxActiveMic = null;
  let bxObby = null;
  let bxObbyRaf = null;
  let bxCafe = null;
  let bxDoors = null;
  let bxDoorsTimer = null;
  let bxFruits = null;
  let bxPetCareReq = null;
  let bxHatchState = null;

  // ==================== PERSISTENCE (Per User) ====================
  function getUserKey() {
    const uid = (typeof activeUserId !== 'undefined' && activeUserId) ? activeUserId : 'guest';
    return 'bloxverse_v7_' + uid;
  }

  function getDefaultSave() {
    return {
      ageMode: (typeof isKidMode !== 'undefined' && isKidMode) ? 'kids' : 'pro', // toddler | kids | pro
      avatarStyle: 'classic',
      pets: [{ uid: 'p_init', id: 'rainbow_cat', tier: 'NORMAL', level: 1 }],
      equippedPetUid: 'p_init',
      bestObbyFloor: 0,
      cafeCash: 0,
      cafeOrdersDone: 0,
      cafeUpgrades: [],
      bestDoor: 1,
      fruitMastery: 0,
      equippedFruit: 'flame',
      bossesDefeated: 0
    };
  }

  function loadBloxSave() {
    try {
      const raw = localStorage.getItem(getUserKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        bxData = Object.assign(getDefaultSave(), parsed);
        if (!Array.isArray(bxData.pets) || bxData.pets.length === 0) {
          bxData.pets = getDefaultSave().pets;
          bxData.equippedPetUid = bxData.pets[0].uid;
        }
        return bxData;
      }
    } catch (e) {}
    bxData = getDefaultSave();
    return bxData;
  }

  function saveBloxData() {
    if (!bxData) return;
    try { localStorage.setItem(getUserKey(), JSON.stringify(bxData)); } catch (e) {}
  }

  function getEquippedPet() {
    if (!bxData) loadBloxSave();
    const owned = bxData.pets.find(p => p.uid === bxData.equippedPetUid) || bxData.pets[0];
    const spec = PET_CATALOG.find(c => c.id === owned.id) || PET_CATALOG[0];
    return { owned, spec };
  }

  function getAvatarStyleObj() {
    if (!bxData) loadBloxSave();
    return AVATAR_STYLES.find(a => a.id === bxData.avatarStyle) || AVATAR_STYLES[0];
  }

  // ==================== SMART ASSET HELPER ====================
  function setBloxImg(imgEl, url, fallbackEmoji) {
    if (!imgEl) return;
    const baseNoExt = url.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const cands = [
      url,
      baseNoExt + '.jpg',
      baseNoExt + '.png',
      baseNoExt + '.jpeg',
      baseNoExt + '.webp',
      url + '.jpg',
      url + '.png'
    ];
    const unique = cands.filter((v, i, a) => a.indexOf(v) === i);
    let idx = 0;
    imgEl.onerror = () => {
      idx++;
      if (idx < unique.length) {
        imgEl.src = unique[idx];
      } else {
        imgEl.onerror = null;
        if (fallbackEmoji) {
          imgEl.style.display = 'none';
          const sp = document.createElement('span');
          sp.className = 'text-4xl';
          sp.textContent = fallbackEmoji;
          if (imgEl.parentNode) imgEl.parentNode.appendChild(sp);
        }
      }
    };
    imgEl.src = unique[0];
  }

  function setBloxBg(el, url, fallbackGradient) {
    if (!el) return;
    el.style.backgroundImage = fallbackGradient;
    const baseNoExt = url.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const cands = [url, baseNoExt + '.jpg', baseNoExt + '.png', baseNoExt + '.jpeg', baseNoExt + '.webp'];
    let idx = 0;
    function tryNext() {
      if (idx >= cands.length) return;
      const im = new Image();
      const u = cands[idx++];
      im.onload = () => {
        el.style.backgroundImage = 'linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0.58) 100%), url("' + u + '")';
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
      };
      im.onerror = tryNext;
      im.src = u;
    }
    tryNext();
  }

  // ==================== SYNC GOLD / XP / SRS WITH GOOGLE SHEETS ====================
  async function syncBloxRewards(xpGained, goldGained, srsResults, toastMsg) {
    if (!xpGained && !goldGained && (!srsResults || srsResults.length === 0)) return;
    try {
      const res = await apiCall('save_session_results', {
        results: srsResults || [],
        xpGained: Math.round(xpGained || 0),
        goldGained: Math.round(goldGained || 0)
      });
      if (res && res.data && res.data.profile && typeof renderProfile === 'function') {
        renderProfile(res.data.profile);
      }
      if (toastMsg && typeof showToast === 'function') showToast(toastMsg, 'success');
    } catch (err) {
      // Update local UI gracefully even if offline
      if (typeof playerProfile !== 'undefined' && playerProfile) {
        playerProfile.gold = Math.max(0, (Number(playerProfile.gold) || 0) + Math.round(goldGained || 0));
        const gv = document.getElementById('goldVal');
        if (gv) gv.textContent = playerProfile.gold;
      }
    }
  }

  async function fetchBloxWords(count) {
    const mode = bxData ? bxData.ageMode : 'kids';
    const cefr = mode === 'pro' ? 'ALL' : 'KIDS';
    try {
      const res = await apiCall('get_session_pack', { mode: 'vocab', limit: Math.max(12, count), cefrFilter: cefr });
      const items = (res && res.data && res.data.items) || [];
      if (items.length >= 4) {
        bxVocabCache = items.map(it => {
          const wrongs = shuffle((it.distractors || []).filter(d => d && d !== it.meaning)).slice(0, 2);
          while (wrongs.length < 2) wrongs.push('ไม่ใช่คำนี้');
          return { id: it.id, word: String(it.word || '').trim(), meaning: String(it.meaning || '').trim(), d: wrongs, fromSheet: true };
        });
        return shuffle(bxVocabCache).slice(0, count);
      }
    } catch (e) {}
    const pool = mode === 'pro' ? FALLBACK_WORDS.pro : FALLBACK_WORDS.kids;
    return shuffle(pool).slice(0, count).map((w, i) => ({
      id: 'BX_' + i, word: w.word, meaning: w.meaning, d: w.d.slice(), fromSheet: false
    }));
  }

  // ==================== VOICE SPEAK & MIC RECOGNITION ====================
  function bloxSpeak(text, slow) {
    try {
      stopBloxMic();
      if (typeof speakText === 'function') {
        speakText(text, slow ? 0.72 : (bxData && bxData.ageMode !== 'pro' ? 0.88 : 0.96));
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = slow ? 0.72 : 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function stopBloxMic() {
    if (bxActiveMic) {
      try { bxActiveMic.abort(); } catch (e) {}
      bxActiveMic = null;
    }
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  function isSpeechMatch(heard, target) {
    const h = String(heard || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    const t = String(target || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
    if (!h || !t) return false;
    if (h.indexOf(t) !== -1 || t.indexOf(h) !== -1) return true;
    const tWords = t.split(/\s+/).filter(Boolean);
    const hWords = h.split(/\s+/).filter(Boolean);
    let matched = 0;
    tWords.forEach(tw => {
      const ok = hWords.some(hw => {
        if (hw === tw) return true;
        const maxDist = tw.length <= 4 ? 1 : 2;
        return levenshtein(hw, tw) <= maxDist;
      });
      if (ok) matched++;
    });
    return matched >= Math.ceil(tWords.length * 0.65);
  }

  function startBloxVoiceListen(targetPhrase, onResult, onStatus) {
    stopBloxMic();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onStatus) onStatus('⚠️ อุปกรณ์นี้ไม่รองรับไมค์ กดปุ่มสำรองได้เลยครับ');
      return false;
    }
    const rec = new SR();
    bxActiveMic = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    if (onStatus) onStatus('🎙️ กำลังฟัง... พูดคำว่า "' + targetPhrase + '" เลย!');
    rec.onresult = (ev) => {
      const alts = [];
      for (let i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript);
      const best = alts[0] || '';
      const matched = alts.some(a => isSpeechMatch(a, targetPhrase));
      bxActiveMic = null;
      if (onResult) onResult(matched, best);
    };
    rec.onerror = (ev) => {
      bxActiveMic = null;
      if (onStatus) onStatus('🎙️ ไม่ได้ยินเสียง (' + ev.error + ') ลองกดไมค์พูดอีกครั้งหรือกดปุ่มสำรองได้ครับ');
    };
    rec.onend = () => { bxActiveMic = null; };
    try { rec.start(); return true; } catch (e) { bxActiveMic = null; return false; }
  }

  // ==================== ROBLOX WEB AUDIO SFX ====================
  function playBloxSfx(kind) {
    if (typeof sfxEnabled !== 'undefined' && !sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__bxAudioCtx) window.__bxAudioCtx = new AC();
      const ctx = window.__bxAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const beep = (f1, f2, dur, wave, vol, delay) => {
        const t = now + (delay || 0);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = wave || 'triangle';
        osc.frequency.setValueAtTime(f1, t);
        if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(vol || 0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + dur);
      };
      if (kind === 'jump') beep(280, 620, 0.16, 'sine', 0.13);
      else if (kind === 'oof') { beep(240, 110, 0.18, 'sawtooth', 0.12); beep(160, 80, 0.16, 'square', 0.08, 0.08); }
      else if (kind === 'crack') beep(420, 190, 0.1, 'square', 0.12);
      else if (kind === 'hatch') { beep(523, 523, 0.1, 'triangle', 0.14, 0); beep(659, 659, 0.1, 'triangle', 0.14, 0.1); beep(784, 1046, 0.28, 'triangle', 0.16, 0.2); }
      else if (kind === 'cash') { beep(987, 1318, 0.1, 'triangle', 0.14, 0); beep(1318, 1760, 0.18, 'triangle', 0.14, 0.1); }
      else if (kind === 'door') { beep(320, 480, 0.12, 'triangle', 0.12, 0); beep(640, 880, 0.18, 'sine', 0.12, 0.12); }
      else if (kind === 'spooky') { beep(180, 110, 0.35, 'sawtooth', 0.11, 0); beep(140, 90, 0.35, 'sawtooth', 0.09, 0.2); }
      else if (kind === 'blast') { beep(640, 140, 0.28, 'sawtooth', 0.14, 0); beep(880, 300, 0.22, 'triangle', 0.12, 0.05); }
      else if (kind === 'pop') beep(560, 820, 0.09, 'sine', 0.11);
    } catch (e) {}
  }

  // ==================== INJECT ROBLOX CSS & UI ====================
  function injectStyles() {
    if (document.getElementById('bloxVerseStyles')) return;
    const st = document.createElement('style');
    st.id = 'bloxVerseStyles';
    st.textContent = [
      '.blox-studs {',
      '  background-image: radial-gradient(rgba(255,255,255,0.22) 22%, transparent 24%), radial-gradient(rgba(0,0,0,0.14) 22%, transparent 24%);',
      '  background-size: 22px 22px;',
      '  background-position: 0 0, 1px 2px;',
      '}',
      '.blox-btn {',
      '  border-bottom-width: 5px;',
      '  box-shadow: inset 0 2px 0 rgba(255,255,255,0.35), 0 4px 10px rgba(0,0,0,0.3);',
      '  transition: transform 0.08s ease, border-bottom-width 0.08s ease;',
      '}',
      '.blox-btn:active { transform: translateY(3px); border-bottom-width: 2px; }',
      '.blox-card {',
      '  border: 3px solid rgba(255,255,255,0.22);',
      '  box-shadow: 0 8px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.25);',
      '}',
      '@keyframes bxFloat { 0%,100%{ transform: translateY(0px); } 50%{ transform: translateY(-8px); } }',
      '@keyframes bxShake { 0%,100%{ transform: rotate(0deg); } 25%{ transform: rotate(-9deg); } 75%{ transform: rotate(9deg); } }',
      '.bx-float { animation: bxFloat 2.4s ease-in-out infinite; }',
      '.bx-shake { animation: bxShake 0.25s ease-in-out infinite; }',
      '@keyframes bxRainbow { 0%{ filter: hue-rotate(0deg); } 100%{ filter: hue-rotate(360deg); } }',
      '.bx-rainbow { animation: bxRainbow 3s linear infinite; }',
      '@keyframes bxFlicker { 0%,100%{ opacity: 1; } 40%{ opacity: 0.35; } 60%{ opacity: 0.85; } 80%{ opacity: 0.2; } }',
      '.bx-flicker { animation: bxFlicker 0.45s linear infinite; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function injectHomeBloxButton() {
    const home = document.getElementById('homeView');
    if (!home || document.getElementById('btnOpenBloxVerse')) return;

    const btn = document.createElement('button');
    btn.id = 'btnOpenBloxVerse';
    btn.type = 'button';
    btn.className = 'blox-btn blox-studs w-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 border-emerald-800 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left text-white';
    btn.innerHTML =
      '<div class="flex items-center gap-3 min-w-0">' +
        '<div class="w-14 h-12 rounded-xl bg-slate-950/55 border-2 border-white/50 flex items-center justify-center overflow-hidden shrink-0">' +
          '<img id="homeBloxAvatarImg" alt="BloxVerse" class="w-12 h-12 object-contain">' +
        '</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-extrabold text-white text-sm sm:text-base drop-shadow">🧱 BloxVerse English World</span>' +
            '<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded-md bg-yellow-300 text-slate-950 shadow">5 MODES ROBLOX!</span>' +
          '</div>' +
          '<div class="text-xs text-white/95 font-medium truncate drop-shadow-sm">Obby • ฟักไข่สัตว์เลี้ยง • คาเฟ่ • ประตู 50 • ผลปีศาจคำศัพท์</div>' +
        '</div>' +
      '</div>' +
      '<span class="text-2xl font-black text-yellow-200 shrink-0 drop-shadow">▶</span>';

    btn.addEventListener('click', () => openBloxVerse('plaza'));

    const raceBtn = document.getElementById('btnOpenSupercarRacing');
    if (raceBtn && raceBtn.parentNode === home) {
      raceBtn.insertAdjacentElement('afterend', btn);
    } else {
      home.prepend(btn);
    }
    setBloxImg(document.getElementById('homeBloxAvatarImg'), BLOX_ASSETS.avatarHero, '🧱');
  }

  function wrapShowView() {
    if (typeof window.showView !== 'function' || window.__bloxShowViewWrapped) return;
    const origShowView = window.showView;
    window.__bloxShowViewWrapped = true;
    window.showView = function (viewId) {
      const bv = document.getElementById('bloxView');
      if (viewId !== 'bloxView') {
        stopAllBloxLoops();
        if (bv) bv.classList.add('hidden');
        origShowView(viewId);
      } else {
        origShowView('homeView');
        const hv = document.getElementById('homeView');
        if (hv) hv.classList.add('hidden');
        if (bv) bv.classList.remove('hidden');
        const hdr = document.getElementById('mainHeaderBar');
        if (hdr) hdr.classList.remove('hidden');
      }
    };
  }

  function stopAllBloxLoops() {
    stopBloxMic();
    if (bxObbyRaf) { cancelAnimationFrame(bxObbyRaf); bxObbyRaf = null; }
    if (bxObby) bxObby.running = false;
    if (bxDoorsTimer) { clearInterval(bxDoorsTimer); bxDoorsTimer = null; }
  }

  function injectBloxView() {
    if (document.getElementById('bloxView')) return;
    const container = document.getElementById('homeView') ? document.getElementById('homeView').parentNode : document.body;
    const view = document.createElement('div');
    view.id = 'bloxView';
    view.className = 'hidden space-y-3';
    view.innerHTML = [
      // ROBLOX STYLE TOP HUD BAR
      '<div class="rounded-2xl bg-slate-900/95 border-2 border-sky-400/50 p-2.5 flex items-center justify-between gap-2 shadow-xl">',
        '<div class="flex items-center gap-2 min-w-0">',
          '<button type="button" id="bxBtnBackHome" class="blox-btn px-3 py-1.5 rounded-xl bg-slate-700 border-slate-900 text-xs font-extrabold text-white shrink-0">🏠 หน้าหลัก</button>',
          '<button type="button" id="bxBtnToPlaza" class="hidden blox-btn px-3 py-1.5 rounded-xl bg-sky-500 border-sky-700 text-xs font-extrabold text-white shrink-0">🧱 Plaza</button>',
          '<div id="bxTopTitle" class="font-extrabold text-sm sm:text-base text-yellow-300 truncate">🧱 BloxVerse Plaza</div>',
        '</div>',
        '<div class="flex items-center gap-1.5 shrink-0">',
          '<select id="bxAgeSelect" class="px-2 py-1 rounded-lg bg-slate-800 border border-sky-400/50 text-[11px] font-bold text-white">',
            '<option value="toddler">👶 น้อง 2 ขวบ</option>',
            '<option value="kids">🧒 เด็ก 7–9 ขวบ</option>',
            '<option value="pro">🔥 พี่โต/ผู้ใหญ่</option>',
          '</select>',
        '</div>',
      '</div>',

      // DYNAMIC STAGE CONTAINER
      '<div id="bxStageRoot" class="space-y-3"></div>'
    ].join('');

    container.appendChild(view);

    document.getElementById('bxBtnBackHome').addEventListener('click', () => {
      stopAllBloxLoops();
      if (typeof loadDashboard === 'function') loadDashboard();
      else if (typeof showView === 'function') showView('homeView');
    });

    document.getElementById('bxBtnToPlaza').addEventListener('click', () => openBloxMode('plaza'));

    document.getElementById('bxAgeSelect').addEventListener('change', (e) => {
      if (!bxData) loadBloxSave();
      bxData.ageMode = e.target.value;
      saveBloxData();
      playBloxSfx('pop');
      if (bxMode === 'plaza') renderPlaza();
      else openBloxMode(bxMode);
    });
  }

  // ==================== ENTRY & ROUTER ====================
  function openBloxVerse(initialMode) {
    loadBloxSave();
    showView('bloxView');
    document.getElementById('bxAgeSelect').value = bxData.ageMode || 'kids';
    openBloxMode(initialMode || 'plaza');
  }

  function openBloxMode(mode) {
    stopAllBloxLoops();
    bxMode = mode;
    const plazaBtn = document.getElementById('bxBtnToPlaza');
    const titleEl = document.getElementById('bxTopTitle');
    plazaBtn.classList.toggle('hidden', mode === 'plaza');

    const titles = {
      plaza: '🧱 BloxVerse Plaza',
      obby: '🌈 Word Obby & Sky Tower',
      pets: '🥚 Pet Hatch & Care Simulator',
      cafe: '🍔 Blox Cafe & Burger Tycoon',
      doors: '🚪 Mystery Doors 50',
      fruits: '🍉 Blox Word Fruits Arena'
    };
    titleEl.textContent = titles[mode] || titles.plaza;

    if (mode === 'plaza') renderPlaza();
    else if (mode === 'obby') initObbyMode();
    else if (mode === 'pets') initPetsMode();
    else if (mode === 'cafe') initCafeMode();
    else if (mode === 'doors') initDoorsMode();
    else if (mode === 'fruits') initFruitsMode();
  }

  // ==================== HUB: BLOX PLAZA ====================
  function renderPlaza() {
    const root = document.getElementById('bxStageRoot');
    const av = getAvatarStyleObj();
    const { owned: eqPet, spec: eqSpec } = getEquippedPet();
    const goldNow = (typeof playerProfile !== 'undefined' && playerProfile) ? (playerProfile.gold || 0) : 0;
    const playerName = (typeof playerProfile !== 'undefined' && playerProfile && playerProfile.displayName) ? playerProfile.displayName : 'Blox Hero';

    root.innerHTML = [
      // HERO PLAZA SHOWCASE
      '<div id="bxPlazaHeroBanner" class="blox-card rounded-3xl p-4 relative overflow-hidden min-h-[210px] flex flex-col justify-between">',
        '<div class="flex justify-between items-start gap-2 relative z-10">',
          '<div class="bg-slate-950/75 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-white/25">',
            '<div class="text-[10px] text-sky-300 font-bold">BLOX AVATAR</div>',
            '<div class="font-extrabold text-white text-sm">' + av.badge + ' ' + escapeHtml(playerName) + '</div>',
          '</div>',
          '<div class="bg-slate-950/75 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-yellow-300/50 text-right">',
            '<div class="text-[10px] text-yellow-200 font-bold">BLOX GOLD</div>',
            '<div class="font-extrabold text-yellow-300 text-sm">💰 ' + goldNow + '</div>',
          '</div>',
        '</div>',

        '<div class="flex items-end justify-center gap-4 py-2 relative z-10">',
          '<div class="text-center">',
            '<img id="bxPlazaAvatarImg" alt="Avatar" class="w-28 h-28 sm:w-32 sm:h-32 object-contain drop-shadow-2xl bx-float" style="filter:' + av.filter + '">',
          '</div>',
          '<div class="text-center">',
            '<div class="inline-block px-2 py-0.5 rounded-full bg-slate-950/80 border border-yellow-300/60 text-[10px] font-extrabold text-yellow-300 mb-1">' + escapeHtml(eqSpec.name) + (eqPet.tier !== 'NORMAL' ? ' [' + eqPet.tier + ']' : '') + '</div>',
            '<img id="bxPlazaPetImg" alt="Pet" class="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-2xl bx-float ' + (eqPet.tier === 'RAINBOW' ? 'bx-rainbow' : '') + '" style="animation-delay:0.5s;filter:' + eqSpec.filter + '">',
          '</div>',
        '</div>',

        // AVATAR COLOR PICKER STRIP
        '<div class="relative z-10 bg-slate-950/75 backdrop-blur-sm rounded-xl p-2 flex items-center justify-between gap-2 flex-wrap">',
          '<span class="text-[11px] font-bold text-white">👕 เปลี่ยนชุด Avatar:</span>',
          '<div class="flex gap-1.5 flex-wrap">' +
            AVATAR_STYLES.map(s =>
              '<button type="button" data-avstyle="' + s.id + '" class="bx-av-btn px-2 py-1 rounded-lg text-[10px] font-extrabold border-2 transition ' +
              (s.id === av.id ? 'bg-yellow-300 text-slate-950 border-white scale-105' : 'bg-slate-800 text-white border-slate-600') + '">' +
              s.badge + ' ' + s.name + '</button>'
            ).join('') +
          '</div>',
        '</div>',
      '</div>',

      // ROBLOX DISCOVER 5-GAME GRID
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">',
        buildGameCard('obby', '🌈 1. Word Obby & Sky Tower', 'กระโดดแท่นลอยฟ้า • ฟัง อ่าน สะกดคำ ทิศทาง', 'สูงสุด: ด่าน ' + bxData.bestObbyFloor + '/10', 'from-sky-500 to-indigo-600', 'border-sky-800', BLOX_ASSETS.bgObby),
        buildGameCard('pets', '🥚 2. Pet Hatch & Care Simulator', 'พูดตอกไข่ฟักสัตว์เลี้ยง • ดูแลสัตว์ + มุมน้อง 2 ขวบ!', 'สะสมแล้ว: ' + bxData.pets.length + ' ตัว', 'from-pink-500 to-amber-500', 'border-rose-800', BLOX_ASSETS.bgPlaza),
        buildGameCard('cafe', '🍔 3. Blox Cafe & Burger Tycoon', 'เปิดร้านรับออเดอร์อังกฤษ • พูดเสิร์ฟรับทิป อัปเกรดร้าน', 'เสิร์ฟแล้ว: ' + bxData.cafeOrdersDone + ' ออเดอร์', 'from-amber-500 to-orange-600', 'border-orange-800', BLOX_ASSETS.bgCafe),
        buildGameCard('doors', '🚪 4. Mystery Doors 50', 'เปิดประตู 1–50 • รหัสเสียง สะกดคำ ซ่อนตู้หนีมอนสเตอร์!', 'ถึงประตู: #' + String(bxData.bestDoor).padStart(2, '0') + '/50', 'from-purple-600 to-slate-800', 'border-purple-950', BLOX_ASSETS.bgDoors),
        buildGameCard('fruits', '🍉 5. Blox Word Fruits Arena', 'ต่อประโยคไวยากรณ์ปล่อยพลังผลไม้ + ตะโกนปลุกพลัง!', 'Mastery: ' + bxData.fruitMastery + ' • บอส ' + bxData.bossesDefeated, 'from-emerald-500 to-cyan-600', 'border-emerald-800', BLOX_ASSETS.bgFruits, true),
      '</div>'
    ].join('');

    setBloxBg(document.getElementById('bxPlazaHeroBanner'), BLOX_ASSETS.bgPlaza, 'linear-gradient(135deg,#0284c7,#22c55e)');
    setBloxImg(document.getElementById('bxPlazaAvatarImg'), BLOX_ASSETS.avatarHero, '🧱');
    setBloxImg(document.getElementById('bxPlazaPetImg'), eqSpec.sprite, eqSpec.emoji);

    // Load game card thumbnails
    root.querySelectorAll('[data-cardbg]').forEach(el => {
      setBloxBg(el, el.dataset.cardbg, 'linear-gradient(135deg,#1e293b,#334155)');
    });

    root.querySelectorAll('.bx-av-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        bxData.avatarStyle = btn.dataset.avstyle;
        saveBloxData();
        playBloxSfx('pop');
        renderPlaza();
      });
    });

    root.querySelectorAll('[data-openmode]').forEach(btn => {
      btn.addEventListener('click', () => {
        playBloxSfx('jump');
        openBloxMode(btn.dataset.openmode);
      });
    });
  }

  function buildGameCard(mode, title, desc, badge, grad, borderCls, bgImg, fullSpan) {
    return [
      '<button type="button" data-openmode="' + mode + '" class="blox-btn rounded-2xl overflow-hidden text-left bg-slate-900 ' + borderCls + ' flex flex-col ' + (fullSpan ? 'sm:col-span-2' : '') + '">',
        '<div data-cardbg="' + bgImg + '" class="h-28 w-full relative p-2.5 flex flex-col justify-between">',
          '<div class="flex justify-between items-start">',
            '<span class="px-2 py-0.5 rounded-lg bg-slate-950/80 text-yellow-300 text-[10px] font-extrabold border border-white/25">' + escapeHtml(badge) + '</span>',
            '<span class="px-2.5 py-0.5 rounded-lg bg-gradient-to-r ' + grad + ' text-white text-[11px] font-extrabold shadow">▶ PLAY</span>',
          '</div>',
        '</div>',
        '<div class="p-3 bg-slate-900 space-y-0.5">',
          '<div class="font-extrabold text-white text-sm">' + escapeHtml(title) + '</div>',
          '<div class="text-[11px] text-slate-300">' + escapeHtml(desc) + '</div>',
        '</div>',
      '</button>'
    ].join('');
  }

  // ==================== MODE 1: WORD OBBY & SKY TOWER ====================
  async function initObbyMode() {
    const root = document.getElementById('bxStageRoot');
    root.innerHTML = '<div class="text-center py-8 text-sky-300 font-bold">🌈 กำลังสร้างหอคอยลอยฟ้า Word Obby...</div>';
    const words = await fetchBloxWords(10);
    const av = getAvatarStyleObj();
    const { spec: eqSpec } = getEquippedPet();

    root.innerHTML = [
      '<div class="blox-card rounded-3xl bg-slate-900/95 p-3 space-y-2.5">',
        '<div class="flex justify-between items-center text-xs font-extrabold">',
          '<span id="bxObbyStageLbl" class="px-2.5 py-1 rounded-xl bg-sky-500 text-white">🌈 STAGE 1 / 10</span>',
          '<span id="bxObbyTypeLbl" class="px-2.5 py-1 rounded-xl bg-pink-500 text-white">🎧 ฟังแล้วกระโดด!</span>',
          '<span id="bxObbyScoreLbl" class="px-2.5 py-1 rounded-xl bg-yellow-400 text-slate-950">⭐ 0</span>',
        '</div>',

        // PROMPT BANNER
        '<div class="rounded-2xl bg-gradient-to-r from-indigo-950 via-sky-950 to-indigo-950 border-2 border-yellow-300/70 p-3 flex items-center justify-between gap-2">',
          '<div class="min-w-0 flex-1">',
            '<div id="bxObbyHint" class="text-[11px] text-yellow-300 font-bold">กระโดดลงแท่นความหมายที่ถูกต้อง!</div>',
            '<div id="bxObbyPrompt" class="text-lg sm:text-xl font-extrabold text-white leading-snug">Loading...</div>',
          '</div>',
          '<div class="flex gap-1.5 shrink-0">',
            '<button type="button" id="bxObbySlow" class="blox-btn px-2.5 py-2 rounded-xl bg-amber-500 border-amber-700 text-slate-950 font-extrabold text-xs">🐢</button>',
            '<button type="button" id="bxObbySpeak" class="blox-btn px-3 py-2 rounded-xl bg-sky-500 border-sky-700 text-white font-extrabold text-xs">🔊 ฟัง</button>',
          '</div>',
        '</div>',

        // ROBLOX OBBY 2.5D CANVAS
        '<div class="relative rounded-2xl overflow-hidden border-2 border-sky-300/60 bg-sky-950">',
          '<canvas id="bxObbyCanvas" width="600" height="300" class="w-full h-auto block"></canvas>',
          '<div id="bxObbyToast" class="hidden absolute top-3 inset-x-4 text-center pointer-events-none">',
            '<span id="bxObbyToastBadge" class="inline-block px-4 py-1.5 rounded-full text-sm font-extrabold shadow-2xl"></span>',
          '</div>',
        '</div>',

        // CHUNKY ROBLOX JUMP CONTROLS
        '<div id="bxObbyControls" class="grid grid-cols-3 gap-2"></div>',
      '</div>'
    ].join('');

    // Preload images for canvas
    const bgIm = new Image();
    const avIm = new Image();
    const petIm = new Image();
    loadCanvasImg(bgIm, BLOX_ASSETS.bgObby);
    loadCanvasImg(avIm, BLOX_ASSETS.avatarHero);
    loadCanvasImg(petIm, eqSpec.sprite);

    bxObby = {
      running: true,
      words,
      stage: 0, // 0..9
      totalStages: 10,
      score: 0,
      gold: 0,
      srs: [],
      curQ: null,
      spellIdx: 0,
      avatarX: 300,
      avatarY: 220,
      startX: 300,
      startY: 220,
      targetX: 300,
      targetY: 220,
      jumpT: 1,
      falling: false,
      fallY: 0,
      particles: [],
      bgIm, avIm, petIm, avFilter: av.filter,
      locked: false
    };

    document.getElementById('bxObbySpeak').addEventListener('click', () => {
      if (bxObby && bxObby.curQ) bloxSpeak(bxObby.curQ.speak, false);
    });
    document.getElementById('bxObbySlow').addEventListener('click', () => {
      if (bxObby && bxObby.curQ) bloxSpeak(bxObby.curQ.speak, true);
    });
    document.getElementById('bxObbyCanvas').addEventListener('pointerdown', (e) => {
      if (!bxObby || !bxObby.running || bxObby.locked || !bxObby.curQ) return;
      if (bxObby.curQ.kind !== 'bridge' && bxObby.curQ.kind !== 'color_dir') return;
      const rect = e.target.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const idx = rx < 0.34 ? 0 : (rx > 0.66 ? 2 : 1);
      handleObbyPadJump(idx);
    });

    setupObbyStage();
    bxObbyRaf = requestAnimationFrame(renderObbyLoop);
  }

  function loadCanvasImg(im, url) {
    const base = url.replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const list = [url, base + '.jpg', base + '.png', base + '.webp'];
    let i = 0;
    im.onerror = () => { i++; if (i < list.length) im.src = list[i]; else im.onerror = null; };
    im.src = list[0];
  }

  function setupObbyStage() {
    if (!bxObby || !bxObby.running) return;
    if (bxObby.stage >= bxObby.totalStages) {
      finishObbyTower();
      return;
    }

    bxObby.locked = false;
    bxObby.avatarX = 300;
    bxObby.avatarY = 235;
    bxObby.targetX = 300;
    bxObby.targetY = 235;
    bxObby.jumpT = 1;
    bxObby.falling = false;

    const wObj = bxObby.words[bxObby.stage % bxObby.words.length];
    const mode = bxData.ageMode;

    // Cycle 3 Obby types: Bridge Vocab, Spelling Stones, Direction/Color!
    let stageKind = 'bridge';
    if (mode === 'toddler') {
      stageKind = (bxObby.stage % 2 === 0) ? 'color_dir' : 'bridge';
    } else if (bxObby.stage % 3 === 1 && wObj.word.length <= 7 && /^[a-zA-Z]+$/.test(wObj.word)) {
      stageKind = 'spelling';
    } else if (bxObby.stage % 3 === 2) {
      stageKind = 'color_dir';
    }

    document.getElementById('bxObbyStageLbl').textContent = '🌈 STAGE ' + (bxObby.stage + 1) + ' / ' + bxObby.totalStages;
    document.getElementById('bxObbyScoreLbl').textContent = '⭐ ' + bxObby.score;

    const ctrl = document.getElementById('bxObbyControls');
    ctrl.innerHTML = '';

    if (stageKind === 'bridge') {
      const opts = shuffle([wObj.meaning, ...wObj.d.slice(0, 2)]);
      const colors = ['#ec4899', '#06b6d4', '#22c55e'];
      bxObby.curQ = {
        kind: 'bridge',
        wObj,
        speak: wObj.word,
        answer: wObj.meaning,
        pads: opts.map((txt, idx) => ({ x: 110 + idx * 190, y: 125, label: txt, color: colors[idx] }))
      };
      document.getElementById('bxObbyTypeLbl').textContent = '🎧 สะพานคำศัพท์';
      document.getElementById('bxObbyHint').textContent = 'ฟังเสียงแล้วกระโดดลงแท่นความหมายที่ถูกต้อง!';
      document.getElementById('bxObbyPrompt').textContent = '🔊 "' + wObj.word.toUpperCase() + '"';
      bloxSpeak(wObj.word, false);

      ctrl.className = 'grid grid-cols-3 gap-2';
      opts.forEach((txt, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'blox-btn blox-studs py-3.5 px-2 rounded-2xl font-extrabold text-white text-xs sm:text-sm border-black/40';
        b.style.backgroundColor = colors[idx];
        b.textContent = txt;
        b.addEventListener('click', () => handleObbyPadJump(idx));
        ctrl.appendChild(b);
      });
    } else if (stageKind === 'color_dir') {
      const dirs = [
        { idx: 0, speak: 'Jump on the PINK platform on the LEFT!', prompt: 'Jump LEFT (PINK)!', label: '⬅️ PINK', color: '#ec4899' },
        { idx: 1, speak: 'Jump on the YELLOW platform in the CENTER!', prompt: 'Jump CENTER (YELLOW)!', label: '⬆️ YELLOW', color: '#eab308' },
        { idx: 2, speak: 'Jump on the GREEN platform on the RIGHT!', prompt: 'Jump RIGHT (GREEN)!', label: '➡️ GREEN', color: '#22c55e' }
      ];
      const pick = dirs[Math.floor(Math.random() * 3)];
      bxObby.curQ = {
        kind: 'color_dir',
        speak: pick.speak,
        answerIdx: pick.idx,
        pads: dirs.map((d, idx) => ({ x: 110 + idx * 190, y: 125, label: d.label, color: d.color }))
      };
      document.getElementById('bxObbyTypeLbl').textContent = '🧭 ด่านทิศทาง & สี';
      document.getElementById('bxObbyHint').textContent = 'ฟังคำสั่งภาษาอังกฤษแล้วกระโดดให้ถูกฝั่ง!';
      document.getElementById('bxObbyPrompt').textContent = '🎙️ ' + pick.prompt;
      bloxSpeak(pick.speak, false);

      ctrl.className = 'grid grid-cols-3 gap-2';
      dirs.forEach((d, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'blox-btn blox-studs py-4 px-2 rounded-2xl font-extrabold text-white text-xs sm:text-sm border-black/40';
        b.style.backgroundColor = d.color;
        b.textContent = d.label;
        b.addEventListener('click', () => handleObbyPadJump(idx));
        ctrl.appendChild(b);
      });
    } else {
      // SPELLING STEPPING STONES
      const letters = wObj.word.toUpperCase().split('');
      bxObby.spellIdx = 0;
      const uniqueChoices = shuffle(Array.from(new Set(letters.concat(['A', 'E', 'O', 'S', 'T', 'R']))).slice(0, Math.max(6, letters.length)));
      const padColors = ['#f97316', '#38bdf8', '#a855f7', '#22c55e', '#ec4899', '#eab308', '#14b8a6'];
      bxObby.curQ = {
        kind: 'spelling',
        wObj,
        speak: wObj.word,
        letters,
        pads: letters.map((ch, i) => ({
          x: 75 + (i * (450 / Math.max(1, letters.length - 1))),
          y: 128,
          label: '?',
          realChar: ch,
          done: false,
          color: padColors[i % padColors.length]
        }))
      };
      document.getElementById('bxObbyTypeLbl').textContent = '🔤 กระโดดสะกดคำ';
      document.getElementById('bxObbyHint').textContent = 'กดตัวอักษรเรียงทีละตัวให้ครบคำว่า "' + wObj.meaning + '"';
      updateSpellingPrompt();
      bloxSpeak(wObj.word, true);

      ctrl.className = 'grid grid-cols-4 sm:grid-cols-6 gap-2';
      uniqueChoices.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'blox-btn blox-studs py-3 rounded-xl font-black text-lg text-white border-black/40';
        b.style.backgroundColor = padColors[idx % padColors.length];
        b.textContent = ch;
        b.addEventListener('click', () => handleObbySpellTap(ch));
        ctrl.appendChild(b);
      });
    }
  }

  function updateSpellingPrompt() {
    if (!bxObby || !bxObby.curQ || bxObby.curQ.kind !== 'spelling') return;
    const q = bxObby.curQ;
    const shown = q.letters.map((c, i) => i < bxObby.spellIdx ? c : '_').join(' ');
    document.getElementById('bxObbyPrompt').textContent = shown + '  (' + q.wObj.meaning + ')';
  }

  function showObbyToast(msg, cls) {
    const wrap = document.getElementById('bxObbyToast');
    const b = document.getElementById('bxObbyToastBadge');
    if (!wrap || !b) return;
    b.textContent = msg;
    b.className = 'inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl ' + cls;
    wrap.classList.remove('hidden');
    clearTimeout(wrap._t);
    wrap._t = setTimeout(() => wrap.classList.add('hidden'), 1300);
  }

  function spawnObbyParticles(x, y, color) {
    if (!bxObby) return;
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 3.5;
      bxObby.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 28, color });
    }
  }

  function handleObbyPadJump(padIdx) {
    if (!bxObby || bxObby.locked || !bxObby.curQ) return;
    const q = bxObby.curQ;
    const pad = q.pads[padIdx];
    bxObby.locked = true;
    bxObby.startX = bxObby.avatarX;
    bxObby.startY = bxObby.avatarY;
    bxObby.targetX = pad.x;
    bxObby.targetY = pad.y - 26;
    bxObby.jumpT = 0;
    playBloxSfx('jump');

    const isRight = q.kind === 'bridge' ? (pad.label === q.answer) : (padIdx === q.answerIdx);
    if (q.kind === 'bridge' && q.wObj && q.wObj.fromSheet) {
      bxObby.srs.push({ id: q.wObj.id, type: 'vocab', isCorrect: isRight });
    }

    setTimeout(() => {
      if (!bxObby || !bxObby.running) return;
      if (isRight) {
        bxObby.score += 100;
        bxObby.gold += 15;
        playBloxSfx('hatch');
        spawnObbyParticles(pad.x, pad.y, '#facc15');
        showObbyToast('🌟 CHECKPOINT! ยอดเยี่ยมมาก (+100)', 'bg-emerald-400 text-slate-950');
        bxObby.stage++;
        if (bxObby.stage > bxData.bestObbyFloor) {
          bxData.bestObbyFloor = bxObby.stage;
          saveBloxData();
        }
        setTimeout(setupObbyStage, 900);
      } else {
        bxObby.falling = true;
        bxObby.fallY = 0;
        playBloxSfx('oof');
        showObbyToast('😆 อุ๊ย! แท่นปลอม! เด้งกลับจุดเดิมลองใหม่นะ!', 'bg-rose-500 text-white');
        setTimeout(() => {
          if (!bxObby || !bxObby.running) return;
          bxObby.falling = false;
          bxObby.avatarX = 300;
          bxObby.avatarY = 235;
          bxObby.targetX = 300;
          bxObby.targetY = 235;
          bxObby.locked = false;
          bloxSpeak(q.speak, true);
        }, 1050);
      }
    }, 360);
  }

  function handleObbySpellTap(ch) {
    if (!bxObby || bxObby.locked || !bxObby.curQ || bxObby.curQ.kind !== 'spelling') return;
    const q = bxObby.curQ;
    const expected = q.letters[bxObby.spellIdx];
    if (ch === expected) {
      const pad = q.pads[bxObby.spellIdx];
      pad.done = true;
      pad.label = ch;
      bxObby.startX = bxObby.avatarX;
      bxObby.startY = bxObby.avatarY;
      bxObby.targetX = pad.x;
      bxObby.targetY = pad.y - 26;
      bxObby.jumpT = 0;
      bxObby.spellIdx++;
      playBloxSfx('jump');
      spawnObbyParticles(pad.x, pad.y, pad.color);
      updateSpellingPrompt();

      if (bxObby.spellIdx >= q.letters.length) {
        bxObby.locked = true;
        bxObby.score += 150;
        bxObby.gold += 20;
        if (q.wObj && q.wObj.fromSheet) bxObby.srs.push({ id: q.wObj.id, type: 'vocab', isCorrect: true });
        playBloxSfx('hatch');
        bloxSpeak(q.wObj.word, false);
        showObbyToast('🎉 สะกดครบคำ ' + q.wObj.word.toUpperCase() + '! (+150)', 'bg-yellow-300 text-slate-950');
        bxObby.stage++;
        if (bxObby.stage > bxData.bestObbyFloor) { bxData.bestObbyFloor = bxObby.stage; saveBloxData(); }
        setTimeout(setupObbyStage, 1100);
      }
    } else {
      playBloxSfx('oof');
      showObbyToast('💡 ลองดูตัวถัดไปนะ: คำใบ้ขึ้นต้นด้วย "' + expected + '"', 'bg-amber-400 text-slate-950');
    }
  }

  function renderObbyLoop() {
    if (!bxObby || !bxObby.running) return;
    const canvas = document.getElementById('bxObbyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    // Sky + BG image
    if (bxObby.bgIm && bxObby.bgIm.complete && bxObby.bgIm.naturalWidth > 0) {
      ctx.drawImage(bxObby.bgIm, 0, 0, W, H);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
      ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0ea5e9'); g.addColorStop(1, '#bae6fd');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // Draw Starter Checkpoint Pad
    drawStudPlatform(ctx, 230, 245, 140, 28, '#3b82f6', 'CHECKPOINT');

    // Draw Target Pads
    if (bxObby.curQ && bxObby.curQ.pads) {
      const pads = bxObby.curQ.pads;
      const pw = pads.length > 3 ? Math.min(68, 420 / pads.length) : 146;
      pads.forEach(p => {
        drawStudPlatform(ctx, p.x - pw / 2, p.y, pw, 30, p.done ? '#22c55e' : p.color, p.label);
      });
    }

    // Update Jump Arc
    if (bxObby.jumpT < 1) {
      bxObby.jumpT = Math.min(1, bxObby.jumpT + 0.06);
      const t = bxObby.jumpT;
      bxObby.avatarX = bxObby.startX + (bxObby.targetX - bxObby.startX) * t;
      const linearY = bxObby.startY + (bxObby.targetY - bxObby.startY) * t;
      bxObby.avatarY = linearY - Math.sin(t * Math.PI) * 70;
    } else if (bxObby.falling) {
      bxObby.fallY += 7.5;
    }

    const ax = bxObby.avatarX;
    const ay = bxObby.avatarY + bxObby.fallY;

    // Draw Companion Cube Pet hovering next to avatar
    const hover = Math.sin(performance.now() / 260) * 6;
    if (bxObby.petIm && bxObby.petIm.complete && bxObby.petIm.naturalWidth > 0) {
      ctx.drawImage(bxObby.petIm, ax - 70, ay - 36 + hover, 44, 44);
    }

    // Draw Blocky Avatar
    ctx.save();
    if (bxObby.avFilter && bxObby.avFilter !== 'none') ctx.filter = bxObby.avFilter;
    if (bxObby.avIm && bxObby.avIm.complete && bxObby.avIm.naturalWidth > 0) {
      ctx.drawImage(bxObby.avIm, ax - 36, ay - 62, 72, 72);
    } else {
      ctx.fillStyle = '#facc15'; ctx.fillRect(ax - 12, ay - 52, 24, 20);
      ctx.fillStyle = '#2563eb'; ctx.fillRect(ax - 16, ay - 32, 32, 26);
    }
    ctx.restore();

    // Particles
    for (let i = bxObby.particles.length - 1; i >= 0; i--) {
      const pt = bxObby.particles[i];
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.14; pt.life--;
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / 28);
      ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
      if (pt.life <= 0) bxObby.particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;

    bxObbyRaf = requestAnimationFrame(renderObbyLoop);
  }

  function drawStudPlatform(ctx, x, y, w, h, color, label) {
    ctx.save();
    // 3D Bottom shadow block
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, y + 6, w, h);
    // Main plastic block
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    // Top specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y, w, 5);
    // Roblox plastic studs on top edge
    const studCount = Math.max(2, Math.floor(w / 24));
    for (let i = 0; i < studCount; i++) {
      const sx = x + 10 + i * ((w - 20) / Math.max(1, studCount - 1));
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(sx - 5, y - 5, 10, 5);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortTxt = String(label || '').length > 14 ? String(label).slice(0, 13) + '…' : String(label || '');
    ctx.fillText(shortTxt, x + w / 2, y + h / 2 + 1);
    ctx.restore();
  }

  async function finishObbyTower() {
    const earnedGold = bxObby.gold + 50;
    const earnedXp = 120;
    const srs = bxObby.srs.slice();
    const finalScore = bxObby.score;
    stopAllBloxLoops();
    playBloxSfx('hatch');
    bloxSpeak('Amazing! You reached the Rainbow Sky Tower!', false);

    await syncBloxRewards(earnedXp, earnedGold, srs, '🌈 ผ่าน Word Obby รับ +' + earnedGold + ' Gold!');

    document.getElementById('bxStageRoot').innerHTML = [
      '<div class="blox-card rounded-3xl bg-gradient-to-br from-sky-900 via-indigo-950 to-purple-950 p-6 text-center space-y-4">',
        '<div class="text-6xl animate-bounce">🌈🏆</div>',
        '<h2 class="text-2xl font-extrabold text-yellow-300">พิชิตหอคอยสายรุ้ง Sky Tower สำเร็จ!</h2>',
        '<p class="text-sm text-sky-100">เก่งมากๆ เลย! กระโดดผ่านครบทั้ง 10 ด่านแล้ว</p>',
        '<div class="grid grid-cols-3 gap-2 text-xs">',
          '<div class="bg-slate-900/80 rounded-xl p-2.5"><div class="text-slate-400">คะแนน</div><div class="text-lg font-black text-yellow-300">' + finalScore + '</div></div>',
          '<div class="bg-slate-900/80 rounded-xl p-2.5"><div class="text-slate-400">XP</div><div class="text-lg font-black text-emerald-300">+' + earnedXp + '</div></div>',
          '<div class="bg-slate-900/80 rounded-xl p-2.5"><div class="text-slate-400">Gold</div><div class="text-lg font-black text-amber-300">+' + earnedGold + ' 💰</div></div>',
        '</div>',
        '<div class="grid grid-cols-2 gap-2">',
          '<button type="button" id="bxObbyAgain" class="blox-btn py-3 rounded-2xl bg-emerald-500 border-emerald-700 font-extrabold text-white">🌈 เล่นอีกรอบ</button>',
          '<button type="button" id="bxObbyPlaza" class="blox-btn py-3 rounded-2xl bg-sky-500 border-sky-700 font-extrabold text-white">🧱 กลับ Plaza</button>',
        '</div>',
      '</div>'
    ].join('');
    document.getElementById('bxObbyAgain').addEventListener('click', () => openBloxMode('obby'));
    document.getElementById('bxObbyPlaza').addEventListener('click', () => openBloxMode('plaza'));
  }

  // ==================== MODE 2: PET HATCH & CARE SIMULATOR ====================
  function initPetsMode(subTab) {
    const activeSub = subTab || (bxData.ageMode === 'toddler' ? 'toddler' : 'hatch');
    const root = document.getElementById('bxStageRoot');
    const goldNow = (typeof playerProfile !== 'undefined' && playerProfile) ? (playerProfile.gold || 0) : 0;

    root.innerHTML = [
      '<div class="blox-card rounded-3xl bg-slate-900/95 p-3.5 space-y-3">',
        '<div class="grid grid-cols-4 gap-1.5 text-[11px] font-extrabold">',
          '<button type="button" data-ptab="hatch" class="bx-ptab py-2 rounded-xl ' + (activeSub === 'hatch' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300') + '">🥚 ฟักไข่</button>',
          '<button type="button" data-ptab="care" class="bx-ptab py-2 rounded-xl ' + (activeSub === 'care' ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-300') + '">❤️ ดูแลสัตว์</button>',
          '<button type="button" data-ptab="bag" class="bx-ptab py-2 rounded-xl ' + (activeSub === 'bag' ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300') + '">📦 กระเป๋า (' + bxData.pets.length + ')</button>',
          '<button type="button" data-ptab="toddler" class="bx-ptab py-2 rounded-xl ' + (activeSub === 'toddler' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-300') + '">👶 2 ขวบ</button>',
        '</div>',
        '<div class="flex justify-between items-center text-xs px-1">',
          '<span class="text-slate-300">สัตว์เลี้ยงคู่หู: <b class="text-yellow-300">' + escapeHtml(getEquippedPet().spec.name) + '</b></span>',
          '<span class="font-extrabold text-yellow-300">💰 ' + goldNow + ' Gold</span>',
        '</div>',
        '<div id="bxPetBody" class="space-y-3"></div>',
      '</div>'
    ].join('');

    root.querySelectorAll('.bx-ptab').forEach(b => {
      b.addEventListener('click', () => { playBloxSfx('pop'); initPetsMode(b.dataset.ptab); });
    });

    if (activeSub === 'hatch') renderPetHatchSub();
    else if (activeSub === 'care') renderPetCareSub();
    else if (activeSub === 'bag') renderPetBagSub();
    else renderPetToddlerSub('animals');
  }

  function renderPetHatchSub() {
    const body = document.getElementById('bxPetBody');
    const words = FALLBACK_WORDS.kids;
    const speakTarget = words[Math.floor(Math.random() * words.length)];
    bxHatchState = { cracks: 0, targetWord: speakTarget.word, targetTh: speakTarget.meaning, eggType: 'starter' };

    body.innerHTML = [
      '<div id="bxEggStage" class="rounded-2xl p-4 text-center space-y-3 border-2 border-yellow-300/50 relative overflow-hidden">',
        '<div class="inline-block px-3 py-1 rounded-full bg-slate-950/80 text-xs font-extrabold text-yellow-300">🎙️ พูดคำศัพท์ภาษาอังกฤษเพื่อตอกไข่ หรือแตะไข่ 3 ครั้ง!</div>',
        '<div class="flex justify-center py-1">',
          '<button type="button" id="bxEggTapBtn" class="relative focus:outline-none">',
            '<img id="bxEggImg" alt="Egg" class="w-36 h-36 object-contain drop-shadow-2xl bx-float">',
            '<div id="bxEggCrackTag" class="mt-1 px-3 py-0.5 rounded-full bg-slate-950/80 text-xs font-black text-cyan-300">รอยร้าว: 0 / 3</div>',
          '</button>',
        '</div>',
        '<div class="rounded-xl bg-slate-950/80 p-2.5 border border-white/20 space-y-2">',
          '<div class="text-xs text-slate-300">คำวิเศษตอกไข่รอบนี้: <b class="text-lg text-yellow-300">' + speakTarget.word.toUpperCase() + '</b> (' + speakTarget.meaning + ')</div>',
          '<div class="grid grid-cols-3 gap-2">',
            '<button type="button" id="bxEggHear" class="blox-btn py-2 rounded-xl bg-sky-500 border-sky-700 text-xs font-extrabold text-white">🔊 ฟังคำ</button>',
            '<button type="button" id="bxEggVoice" class="blox-btn py-2 rounded-xl bg-pink-500 border-pink-700 text-xs font-extrabold text-white">🎙️ พูดตอกไข่!</button>',
            '<button type="button" id="bxEggTapAct" class="blox-btn py-2 rounded-xl bg-emerald-500 border-emerald-700 text-xs font-extrabold text-white">👆 แตะตอกไข่</button>',
          '</div>',
          '<div id="bxEggMicStatus" class="text-[11px] text-cyan-200 font-bold"></div>',
        '</div>',
      '</div>',

      // EGG TIER SELECTOR
      '<div class="grid grid-cols-3 gap-2 text-xs">',
        '<button type="button" data-egg="starter" class="bx-egg-tier blox-btn p-2.5 rounded-2xl bg-sky-600 border-sky-800 text-white text-center font-extrabold">🥚 ไข่เริ่มต้น<div class="text-[10px] text-yellow-200">ฟรี! (ฝึกพูด)</div></button>',
        '<button type="button" data-egg="golden" class="bx-egg-tier blox-btn p-2.5 rounded-2xl bg-amber-500 border-amber-700 text-slate-950 text-center font-extrabold">🌟 ไข่ทองคำ<div class="text-[10px]">60 💰 (Rare+)</div></button>',
        '<button type="button" data-egg="mythic" class="bx-egg-tier blox-btn p-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-cyan-500 border-purple-900 text-white text-center font-extrabold">🌈 ไข่สายรุ้ง<div class="text-[10px]">140 💰 (Mythic!)</div></button>',
      '</div>',
      '<div id="bxHatchResult" class="hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-950 to-pink-950 border-2 border-yellow-300 p-4 text-center space-y-2"></div>'
    ].join('');

    setBloxBg(document.getElementById('bxEggStage'), BLOX_ASSETS.bgPlaza, 'linear-gradient(135deg,#0284c7,#7c3aed)');
    setBloxImg(document.getElementById('bxEggImg'), BLOX_ASSETS.eggMythic, '🥚');

    document.getElementById('bxEggHear').addEventListener('click', () => bloxSpeak(bxHatchState.targetWord, true));
    document.getElementById('bxEggTapBtn').addEventListener('click', () => crackEggStep(1, false));
    document.getElementById('bxEggTapAct').addEventListener('click', () => crackEggStep(1, false));

    document.getElementById('bxEggVoice').addEventListener('click', () => {
      startBloxVoiceListen(
        bxHatchState.targetWord,
        (matched, heard) => {
          const st = document.getElementById('bxEggMicStatus');
          if (matched) {
            if (st) st.textContent = '🎉 พูดชัดมาก! ("' + heard + '") พลังเสียงตอกไข่ x3 + โบนัส Rare!';
            crackEggStep(3, true);
          } else {
            if (st) st.textContent = '🎙️ ได้ยิน "' + heard + '" — เกือบแล้ว! ลองพูด "' + bxHatchState.targetWord + '" อีกรอบ (ได้ +1 รอยร้าว)';
            crackEggStep(1, false);
          }
        },
        (msg) => { const st = document.getElementById('bxEggMicStatus'); if (st) st.textContent = msg; }
      );
    });

    body.querySelectorAll('.bx-egg-tier').forEach(btn => {
      btn.addEventListener('click', () => {
        const tier = btn.dataset.egg;
        const cost = tier === 'mythic' ? 140 : (tier === 'golden' ? 60 : 0);
        const curGold = (typeof playerProfile !== 'undefined' && playerProfile) ? (playerProfile.gold || 0) : 0;
        if (cost > 0 && curGold < cost) {
          showToast('Gold ไม่พอ (ต้องใช้ ' + cost + ' 💰) — เล่น Obby หรือดูแลสัตว์หา Gold เพิ่มได้ครับ!', 'warning');
          return;
        }
        bxHatchState.eggType = tier;
        bxHatchState.cost = cost;
        playBloxSfx('pop');
        showToast('เลือก ' + btn.textContent.trim().split('\n')[0] + ' แล้ว! ตอกไข่เลย!', 'info');
      });
    });
  }

  async function crackEggStep(amount, voiceBoost) {
    if (!bxHatchState) return;
    const eggImg = document.getElementById('bxEggImg');
    if (eggImg) { eggImg.classList.add('bx-shake'); setTimeout(() => eggImg.classList.remove('bx-shake'), 350); }
    playBloxSfx('crack');
    bxHatchState.cracks = Math.min(3, bxHatchState.cracks + amount);
    const tag = document.getElementById('bxEggCrackTag');
    if (tag) tag.textContent = 'รอยร้าว: ' + bxHatchState.cracks + ' / 3';

    if (bxHatchState.cracks >= 3) {
      const tier = bxHatchState.eggType || 'starter';
      const cost = bxHatchState.cost || 0;
      let pool = PET_CATALOG.filter(p => p.egg === 'starter');
      if (tier === 'golden' || voiceBoost) pool = PET_CATALOG.filter(p => p.rarity !== 'COMMON');
      if (tier === 'mythic') pool = PET_CATALOG.filter(p => p.rarity === 'EPIC' || p.rarity === 'MYTHIC');

      const spec = pool[Math.floor(Math.random() * pool.length)];
      const variant = (tier === 'mythic' || (voiceBoost && Math.random() < 0.35)) ? 'RAINBOW' : (Math.random() < 0.25 ? 'GOLDEN' : 'NORMAL');
      const newPet = { uid: 'p_' + Date.now(), id: spec.id, tier: variant, level: 1 };
      bxData.pets.unshift(newPet);
      bxData.equippedPetUid = newPet.uid;
      saveBloxData();

      playBloxSfx('hatch');
      bloxSpeak('Congratulations! You hatched a ' + spec.name + '!', false);
      await syncBloxRewards(voiceBoost ? 25 : 10, -cost + (voiceBoost ? 15 : 0), [], '');

      const rBox = document.getElementById('bxHatchResult');
      const rStyle = RARITY_STYLES[spec.rarity] || RARITY_STYLES.COMMON;
      rBox.classList.remove('hidden');
      rBox.innerHTML = [
        '<div class="text-xs font-black text-yellow-300">🎉 HATCHED NEW CUBIC PET!</div>',
        '<img id="bxHatchedImg" alt="Pet" class="w-28 h-28 object-contain mx-auto bx-float ' + (variant === 'RAINBOW' ? 'bx-rainbow' : '') + '" style="filter:' + spec.filter + '">',
        '<div class="font-extrabold text-white text-lg">' + escapeHtml(spec.name) + ' (' + escapeHtml(spec.th) + ')</div>',
        '<div class="flex justify-center gap-1.5">',
          '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ' + rStyle.cls + '">' + rStyle.label + '</span>',
          (variant !== 'NORMAL' ? '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-yellow-300 text-slate-950">✨ ' + variant + '</span>' : ''),
        '</div>',
        '<button type="button" id="bxHatchNext" class="blox-btn px-5 py-2 rounded-xl bg-emerald-500 border-emerald-700 font-extrabold text-white text-xs mt-1">🥚 ฟักใบต่อไป!</button>'
      ].join('');
      setBloxImg(document.getElementById('bxHatchedImg'), spec.sprite, spec.emoji);
      document.getElementById('bxHatchNext').addEventListener('click', () => initPetsMode('hatch'));
    }
  }

  function renderPetCareSub() {
    const body = document.getElementById('bxPetBody');
    const { owned, spec } = getEquippedPet();
    const req = PET_CARE_ITEMS[Math.floor(Math.random() * PET_CARE_ITEMS.length)];
    bxPetCareReq = req;
    const choices = shuffle([req, ...shuffle(PET_CARE_ITEMS.filter(i => i.id !== req.id)).slice(0, 3)]);

    body.innerHTML = [
      '<div id="bxCareStage" class="rounded-2xl p-4 text-center space-y-3 border-2 border-pink-400/50">',
        '<div class="inline-block bg-white text-slate-900 rounded-2xl px-4 py-2 font-extrabold text-sm shadow-xl relative">',
          '<div>💬 "' + escapeHtml(req.request) + '"</div>',
          '<div class="text-[11px] text-slate-500 font-semibold">' + escapeHtml(req.thReq) + '</div>',
        '</div>',
        '<div class="flex justify-center items-center gap-3">',
          '<img id="bxCarePetImg" alt="Pet" class="w-32 h-32 object-contain bx-float ' + (owned.tier === 'RAINBOW' ? 'bx-rainbow' : '') + '" style="filter:' + spec.filter + '">',
        '</div>',
        '<button type="button" id="bxCareSpeak" class="blox-btn px-4 py-1.5 rounded-xl bg-sky-500 border-sky-700 text-xs font-extrabold text-white">🔊 ฟังสัตว์เลี้ยงพูดอีกครั้ง</button>',
      '</div>',
      '<div class="grid grid-cols-2 gap-2.5">' +
        choices.map(c =>
          '<button type="button" data-careid="' + c.id + '" class="bx-care-btn blox-btn blox-studs p-3 rounded-2xl bg-slate-800 hover:bg-indigo-700 border-slate-950 text-center space-y-1">' +
            '<div class="text-4xl">' + c.icon + '</div>' +
            '<div class="font-extrabold text-white text-sm">' + escapeHtml(c.word.toUpperCase()) + '</div>' +
            '<div class="text-[11px] text-slate-300">' + escapeHtml(c.th) + '</div>' +
          '</button>'
        ).join('') +
      '</div>'
    ].join('');

    setBloxBg(document.getElementById('bxCareStage'), BLOX_ASSETS.bgPlaza, 'linear-gradient(135deg,#ec4899,#6366f1)');
    setBloxImg(document.getElementById('bxCarePetImg'), spec.sprite, spec.emoji);
    bloxSpeak(req.request, false);
    document.getElementById('bxCareSpeak').addEventListener('click', () => bloxSpeak(req.request, true));

    body.querySelectorAll('.bx-care-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (btn.dataset.careid === bxPetCareReq.id) {
          playBloxSfx('hatch');
          bloxSpeak('Thank you! I love ' + req.word + '!', false);
          owned.level = (owned.level || 1) + 1;
          saveBloxData();
          await syncBloxRewards(18, 20, [], '❤️ สัตว์เลี้ยงดีใจมาก! +20 Gold, +18 XP');
          setTimeout(renderPetCareSub, 900);
        } else {
          playBloxSfx('oof');
          showToast('💡 สัตว์เลี้ยงขอ "' + req.word.toUpperCase() + '" (' + req.th + ') นะครับ ลองแตะใหม่!', 'warning');
          bloxSpeak(req.word, true);
        }
      });
    });
  }

  function renderPetBagSub() {
    const body = document.getElementById('bxPetBody');
    // Check fusable groups (3 of same id + tier where tier != RAINBOW)
    const groups = {};
    bxData.pets.forEach(p => {
      if (p.tier === 'RAINBOW') return;
      const k = p.id + '|' + p.tier;
      groups[k] = (groups[k] || 0) + 1;
    });
    const fuseKeys = Object.keys(groups).filter(k => groups[k] >= 3);
    const fuseHtml = fuseKeys.length > 0
      ? '<div class="rounded-xl bg-gradient-to-r from-amber-500/25 via-pink-500/25 to-cyan-500/25 border border-yellow-300/60 p-2.5 space-y-1.5">' +
          '<div class="text-xs font-extrabold text-yellow-300">✨ พร้อมรวมร่าง 3 ตัวอัปเกรดระดับ!</div>' +
          fuseKeys.map(k => {
            const parts = k.split('|');
            const sp = PET_CATALOG.find(c => c.id === parts[0]) || PET_CATALOG[0];
            const nextTier = parts[1] === 'NORMAL' ? 'GOLDEN' : 'RAINBOW';
            return '<button type="button" data-fusekey="' + k + '" class="bx-fuse-btn blox-btn w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 border-amber-700 text-slate-950 font-black text-xs">✨ รวม 3x ' + escapeHtml(sp.name) + ' → ' + nextTier + '!</button>';
          }).join('') +
        '</div>'
      : '';

    body.innerHTML = [
      '<div class="text-xs text-slate-300">แตะเลือกสัตว์เลี้ยงเพื่อพาไปเดินตามในทุกเกม! (สะสมซ้ำ 3 ตัวรวมร่างเป็น ✨ GOLDEN / RAINBOW ได้!)</div>',
      fuseHtml,
      '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">' +
        bxData.pets.map(p => {
          const sp = PET_CATALOG.find(c => c.id === p.id) || PET_CATALOG[0];
          const isEq = p.uid === bxData.equippedPetUid;
          const rs = RARITY_STYLES[sp.rarity] || RARITY_STYLES.COMMON;
          return '<button type="button" data-eqpet="' + p.uid + '" class="blox-btn p-2.5 rounded-2xl text-center space-y-1 ' +
            (isEq ? 'bg-indigo-900 border-yellow-400 ring-2 ring-yellow-300' : 'bg-slate-800 border-slate-950') + '">' +
            '<img data-petsprite="' + sp.sprite + '" alt="Pet" class="w-16 h-16 object-contain mx-auto ' + (p.tier === 'RAINBOW' ? 'bx-rainbow' : '') + '" style="filter:' + sp.filter + '">' +
            '<div class="font-extrabold text-white text-xs truncate">' + escapeHtml(sp.name) + '</div>' +
            '<div class="text-[10px] text-yellow-300 font-bold">Lv.' + (p.level || 1) + ' • ' + p.tier + '</div>' +
            '<span class="inline-block px-2 py-0.5 rounded-full text-[9px] font-black border ' + rs.cls + '">' + (isEq ? '✅ กำลังใช้' : rs.label) + '</span>' +
          '</button>';
        }).join('') +
      '</div>'
    ].join('');

    body.querySelectorAll('[data-petsprite]').forEach(im => setBloxImg(im, im.dataset.petsprite, '🐾'));
    body.querySelectorAll('[data-eqpet]').forEach(btn => {
      btn.addEventListener('click', () => {
        bxData.equippedPetUid = btn.dataset.eqpet;
        saveBloxData();
        playBloxSfx('pop');
        showToast('เปลี่ยนสัตว์เลี้ยงคู่หูแล้ว!', 'success');
        initPetsMode('bag');
      });
    });
    body.querySelectorAll('.bx-fuse-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const parts = btn.dataset.fusekey.split('|');
        const pid = parts[0], curTier = parts[1];
        const nextTier = curTier === 'NORMAL' ? 'GOLDEN' : 'RAINBOW';
        let removed = 0;
        bxData.pets = bxData.pets.filter(p => {
          if (p.id === pid && p.tier === curTier && removed < 3) { removed++; return false; }
          return true;
        });
        const fused = { uid: 'p_fuse_' + Date.now(), id: pid, tier: nextTier, level: 3 };
        bxData.pets.unshift(fused);
        bxData.equippedPetUid = fused.uid;
        saveBloxData();
        playBloxSfx('hatch');
        bloxSpeak('Awesome! Super Pet Upgrade!', false);
        showToast('✨ รวมร่างสำเร็จ! ได้รับสัตว์เลี้ยงระดับ ' + nextTier + '!', 'success');
        initPetsMode('bag');
      });
    });
  }

  function renderPetToddlerSub(cat) {
    const body = document.getElementById('bxPetBody');
    const cards = TODDLER_CARDS[cat] || TODDLER_CARDS.animals;
    const { spec } = getEquippedPet();

    body.innerHTML = [
      '<div class="rounded-2xl bg-gradient-to-r from-pink-500/30 via-yellow-400/25 to-sky-500/30 border-2 border-yellow-300/60 p-3 text-center space-y-2">',
        '<div class="font-extrabold text-yellow-300 text-sm">👶 มุมน้องเล็ก 2 ขวบ — แตะรูปฟังเสียงภาษาอังกฤษ!</div>',
        '<div class="flex justify-center gap-2 text-xs font-extrabold">',
          '<button type="button" data-tcat="animals" class="bx-tcat px-3 py-1.5 rounded-xl ' + (cat === 'animals' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-white') + '">🐶 สัตว์</button>',
          '<button type="button" data-tcat="colors" class="bx-tcat px-3 py-1.5 rounded-xl ' + (cat === 'colors' ? 'bg-pink-500 text-white' : 'bg-slate-800 text-white') + '">🌈 สี</button>',
          '<button type="button" data-tcat="fruits" class="bx-tcat px-3 py-1.5 rounded-xl ' + (cat === 'fruits' ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-white') + '">🍎 ผลไม้</button>',
        '</div>',
        '<div class="flex justify-center items-center gap-2">',
          '<img id="bxTodPet" alt="Pet" class="w-16 h-16 object-contain bx-float" style="filter:' + spec.filter + '">',
          '<div id="bxTodBubble" class="px-3 py-1.5 rounded-2xl bg-white text-slate-900 font-extrabold text-sm shadow">แตะปุ่มสีด้านล่างเลย! 💖</div>',
        '</div>',
      '</div>',
      '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">' +
        cards.map((c, i) =>
          '<button type="button" data-tidx="' + i + '" class="bx-tcard blox-btn blox-studs p-4 rounded-3xl bg-gradient-to-br ' + c.bg + ' border-black/30 text-center space-y-1">' +
            '<div class="text-5xl drop-shadow">' + c.icon + '</div>' +
            '<div class="font-black text-white text-lg drop-shadow">' + c.word + '</div>' +
            '<div class="text-xs font-bold text-white/90">' + c.th + '</div>' +
          '</button>'
        ).join('') +
      '</div>'
    ].join('');

    setBloxImg(document.getElementById('bxTodPet'), spec.sprite, spec.emoji);
    body.querySelectorAll('.bx-tcat').forEach(b => b.addEventListener('click', () => { playBloxSfx('pop'); renderPetToddlerSub(b.dataset.tcat); }));
    body.querySelectorAll('.bx-tcard').forEach(b => {
      b.addEventListener('click', () => {
        const c = cards[Number(b.dataset.tidx)];
        playBloxSfx('hatch');
        bloxSpeak(c.word + '! ' + c.sound, true);
        const bub = document.getElementById('bxTodBubble');
        if (bub) bub.textContent = c.icon + ' ' + c.word + '! ' + c.sound + ' 💖';
        const pt = document.getElementById('bxTodPet');
        if (pt) { pt.classList.add('bx-shake'); setTimeout(() => pt.classList.remove('bx-shake'), 450); }
      });
    });
  }

  // ==================== MODE 3: BLOX CAFE & BURGER TYCOON ====================
  function initCafeMode() {
    bxCafe = { order: null, tray: [], streak: 0 };
    renderCafeScreen();
    nextCafeCustomer();
  }

  function getCafeMult() {
    let m = 1;
    (bxData.cafeUpgrades || []).forEach(uid => {
      const u = CAFE_UPGRADES.find(x => x.id === uid);
      if (u) m += u.mult;
    });
    return m;
  }

  function renderCafeScreen() {
    const root = document.getElementById('bxStageRoot');
    const stars = Math.min(5, 1 + (bxData.cafeUpgrades || []).length);

    root.innerHTML = [
      '<div class="blox-card rounded-3xl bg-slate-900/95 p-3.5 space-y-3">',
        '<div class="flex justify-between items-center text-xs font-extrabold">',
          '<span class="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950">🍔 Blox Cafe ' + '⭐'.repeat(stars) + '</span>',
          '<span id="bxCafeCashLbl" class="px-2.5 py-1 rounded-xl bg-emerald-500 text-white">💵 Cafe Cash: $' + (bxData.cafeCash || 0) + '</span>',
        '</div>',

        // CAFE COUNTER SCENE
        '<div id="bxCafeScene" class="rounded-2xl p-3.5 border-2 border-amber-300/60 space-y-2.5 relative overflow-hidden">',
          '<div class="flex items-start gap-3">',
            '<div class="w-16 h-16 rounded-2xl bg-slate-950/75 border-2 border-white/40 flex items-center justify-center shrink-0">',
              '<img id="bxCafeCustImg" alt="Customer" class="w-14 h-14 object-contain" style="filter:hue-rotate(190deg)">',
            '</div>',
            '<div class="flex-1 bg-white text-slate-900 rounded-2xl p-2.5 shadow-xl space-y-1">',
              '<div class="flex justify-between items-center">',
                '<span id="bxCafeCustName" class="text-[11px] font-black text-indigo-600">ลูกค้า Blox</span>',
                '<button type="button" id="bxCafeHear" class="px-2 py-0.5 rounded-lg bg-sky-500 text-white text-[10px] font-bold">🔊 ฟังออเดอร์</button>',
              '</div>',
              '<div id="bxCafeOrderEn" class="font-extrabold text-sm leading-snug">Hello!</div>',
              '<div id="bxCafeOrderTh" class="text-[11px] text-slate-500"></div>',
            '</div>',
          '</div>',

          // SERVING TRAY
          '<div class="rounded-xl bg-slate-950/80 border border-amber-300/50 p-2.5 flex items-center justify-between gap-2">',
            '<div class="min-w-0 flex-1">',
              '<div class="text-[10px] text-amber-300 font-bold">🍽️ ถาดอาหารของคุณ (แตะอาหารด้านล่างเพื่อจัดถาด):</div>',
              '<div id="bxCafeTrayList" class="text-sm font-extrabold text-white min-h-[24px] flex flex-wrap gap-1.5 pt-1"></div>',
            '</div>',
            '<button type="button" id="bxCafeClear" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold shrink-0">ล้างถาด</button>',
          '</div>',
        '</div>',

        // KITCHEN MENU BUTTONS
        '<div class="grid grid-cols-4 gap-1.5">' +
          CAFE_MENU.map(m =>
            '<button type="button" data-food="' + m.id + '" class="bx-food-btn blox-btn blox-studs py-2 px-1 rounded-xl bg-slate-800 hover:bg-amber-600 border-slate-950 text-center">' +
              '<div class="text-2xl">' + m.icon + '</div>' +
              '<div class="text-[10px] font-extrabold text-white leading-tight">' + m.label + '</div>' +
              '<div class="text-[9px] text-slate-300">' + m.th + '</div>' +
            '</button>'
          ).join('') +
        '</div>',

        // SERVE + VOICE TIP BUTTONS
        '<div class="grid grid-cols-2 gap-2">',
          '<button type="button" id="bxCafeServe" class="blox-btn py-3 rounded-2xl bg-emerald-500 border-emerald-700 font-extrabold text-white text-xs sm:text-sm">🛎️ เสิร์ฟออเดอร์เลย!</button>',
          '<button type="button" id="bxCafeVoiceServe" class="blox-btn py-3 rounded-2xl bg-pink-500 border-pink-700 font-extrabold text-white text-xs sm:text-sm">🎙️ พูด "Here you go!" (+50% ทิป)</button>',
        '</div>',
        '<div id="bxCafeMsg" class="text-center text-xs font-bold text-cyan-300 min-h-[18px]"></div>',

        // TYCOON UPGRADE SHOP
        '<div class="rounded-2xl bg-slate-800/80 border border-slate-700 p-3 space-y-2">',
          '<div class="text-xs font-extrabold text-amber-300">🏪 อัปเกรดร้าน Tycoon (ตัวคูณรายได้ปัจจุบัน x' + getCafeMult().toFixed(2) + ')</div>',
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
            CAFE_UPGRADES.map(u => {
              const owned = (bxData.cafeUpgrades || []).indexOf(u.id) !== -1;
              return '<button type="button" data-cafeupg="' + u.id + '" ' + (owned ? 'disabled' : '') + ' class="bx-cafe-upg p-2 rounded-xl border text-left text-xs flex justify-between items-center ' +
                (owned ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' : 'bg-slate-900 hover:bg-slate-700 border-amber-400/40 text-white') + '">' +
                '<div><div class="font-bold">' + u.name + '</div><div class="text-[10px] text-slate-400">' + u.desc + '</div></div>' +
                '<span class="font-black text-amber-300 shrink-0 ml-2">' + (owned ? '✅ มีแล้ว' : '$' + u.cost) + '</span>' +
              '</button>';
            }).join('') +
          '</div>',
        '</div>',
      '</div>'
    ].join('');

    setBloxBg(document.getElementById('bxCafeScene'), BLOX_ASSETS.bgCafe, 'linear-gradient(135deg,#f59e0b,#ea580c)');
    setBloxImg(document.getElementById('bxCafeCustImg'), BLOX_ASSETS.avatarHero, '🧑');

    document.getElementById('bxCafeHear').addEventListener('click', () => {
      if (bxCafe && bxCafe.order) bloxSpeak(bxCafe.order.en, true);
    });
    document.getElementById('bxCafeClear').addEventListener('click', () => {
      bxCafe.tray = [];
      renderCafeTray();
      playBloxSfx('pop');
    });
    root.querySelectorAll('.bx-food-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (bxCafe.tray.length >= 4) return;
        bxCafe.tray.push(btn.dataset.food);
        playBloxSfx('pop');
        renderCafeTray();
      });
    });

    document.getElementById('bxCafeServe').addEventListener('click', () => submitCafeOrder(false));
    document.getElementById('bxCafeVoiceServe').addEventListener('click', () => {
      startBloxVoiceListen(
        'Here you go',
        (matched, heard) => {
          const m = document.getElementById('bxCafeMsg');
          if (matched) {
            if (m) m.textContent = '🌟 สำเนียงเยี่ยมมาก ("' + heard + '") รับทิปโบนัส +50%!';
            submitCafeOrder(true);
          } else {
            if (m) m.textContent = '🎙️ ได้ยิน "' + heard + '" — เสิร์ฟให้ลูกค้าก่อนนะ!';
            submitCafeOrder(false);
          }
        },
        (msg) => { const m = document.getElementById('bxCafeMsg'); if (m) m.textContent = msg; }
      );
    });

    root.querySelectorAll('.bx-cafe-upg').forEach(btn => {
      btn.addEventListener('click', () => {
        const upg = CAFE_UPGRADES.find(u => u.id === btn.dataset.cafeupg);
        if (!upg) return;
        if ((bxData.cafeCash || 0) < upg.cost) {
          showToast('Cafe Cash ยังไม่พอ (ต้องใช้ $' + upg.cost + ') เสิร์ฟออเดอร์เพิ่มอีกนิดนะครับ!', 'warning');
          return;
        }
        bxData.cafeCash -= upg.cost;
        bxData.cafeUpgrades.push(upg.id);
        saveBloxData();
        playBloxSfx('hatch');
        showToast('🎉 ซื้อ ' + upg.name + ' สำเร็จ!', 'success');
        renderCafeScreen();
        if (bxCafe && bxCafe.order) showCafeOrderUI();
      });
    });
  }

  function nextCafeCustomer() {
    const foods = CAFE_MENU.filter(m => m.cat === 'food');
    const drinks = CAFE_MENU.filter(m => m.cat === 'drink');
    const f1 = foods[Math.floor(Math.random() * foods.length)];
    const d1 = drinks[Math.floor(Math.random() * drinks.length)];
    const wantsCheese = bxData.ageMode !== 'toddler' && f1.id === 'burger' && Math.random() < 0.6;
    const isPro = bxData.ageMode === 'pro';
    const items = bxData.ageMode === 'toddler' ? [f1.id] : (wantsCheese ? [f1.id, 'cheese', d1.id] : [f1.id, d1.id]);

    let en = '';
    let th = '';
    if (bxData.ageMode === 'toddler') {
      en = 'Hello! I want ' + f1.label + ', please!';
      th = 'สวัสดี! ขอ ' + f1.th + ' หน่อยนะ!';
    } else if (wantsCheese) {
      en = (isPro ? 'Good afternoon! Could I order a ' : 'Hello! Can I have a ') + f1.label + ' with Cheese and ' + d1.label + ', please?';
      th = 'ขอ ' + f1.th + ' + ชีสเพิ่ม + ' + d1.th;
    } else {
      en = (isPro ? 'Hi there! I would like ' : 'Hello! Can I have ') + f1.label + ' and ' + d1.label + ', please?';
      th = 'ขอ ' + f1.th + ' และ ' + d1.th;
    }

    const names = ['Blox Boy', 'Chef Sunny', 'Ninja Kai', 'Princess Mia', 'Captain Leo'];
    bxCafe.order = { custName: names[Math.floor(Math.random() * names.length)], items, en, th };
    bxCafe.tray = [];
    showCafeOrderUI();
    bloxSpeak(en, false);
  }

  function showCafeOrderUI() {
    if (!bxCafe || !bxCafe.order) return;
    document.getElementById('bxCafeCustName').textContent = '🧑 ' + bxCafe.order.custName;
    document.getElementById('bxCafeOrderEn').textContent = '"' + bxCafe.order.en + '"';
    document.getElementById('bxCafeOrderTh').textContent = bxData.ageMode === 'pro' ? '(โหมดโปร: ฟังและอ่านภาษาอังกฤษเอง)' : ('คำใบ้: ' + bxCafe.order.th);
    renderCafeTray();
  }

  function renderCafeTray() {
    const el = document.getElementById('bxCafeTrayList');
    if (!el || !bxCafe) return;
    if (bxCafe.tray.length === 0) {
      el.innerHTML = '<span class="text-slate-500 text-xs">ยังว่างอยู่...</span>';
      return;
    }
    el.innerHTML = bxCafe.tray.map(id => {
      const m = CAFE_MENU.find(x => x.id === id);
      return '<span class="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-black">' + (m ? m.icon + ' ' + m.label : id) + '</span>';
    }).join('');
  }

  async function submitCafeOrder(voiceBonus) {
    if (!bxCafe || !bxCafe.order) return;
    const reqSorted = bxCafe.order.items.slice().sort().join(',');
    const traySorted = bxCafe.tray.slice().sort().join(',');
    const msgEl = document.getElementById('bxCafeMsg');

    if (reqSorted === traySorted) {
      const baseCash = 35 * getCafeMult();
      const earnedCash = Math.round(baseCash * (voiceBonus ? 1.5 : 1));
      const earnedGold = voiceBonus ? 25 : 15;
      bxData.cafeCash = (bxData.cafeCash || 0) + earnedCash;
      bxData.cafeOrdersDone = (bxData.cafeOrdersDone || 0) + 1;
      saveBloxData();

      playBloxSfx('cash');
      bloxSpeak('Thank you! Delicious!', false);
      if (msgEl) msgEl.textContent = '💵 เสิร์ฟถูกต้อง! ได้รับ $' + earnedCash + ' Cafe Cash + ' + earnedGold + ' Gold!';
      const cashLbl = document.getElementById('bxCafeCashLbl');
      if (cashLbl) cashLbl.textContent = '💵 Cafe Cash: $' + bxData.cafeCash;
      await syncBloxRewards(18, earnedGold, [], '');
      setTimeout(nextCafeCustomer, 1100);
    } else {
      playBloxSfx('oof');
      if (msgEl) msgEl.textContent = '😅 เมนูยังไม่ตรงออเดอร์นะ! กด "ล้างถาด" แล้วฟังออเดอร์อีกรอบได้เลย';
      bloxSpeak(bxCafe.order.en, true);
    }
  }

  // ==================== MODE 4: MYSTERY DOORS 50 ====================
  async function initDoorsMode() {
    const root = document.getElementById('bxStageRoot');
    root.innerHTML = '<div class="text-center py-8 text-purple-300 font-bold">🚪 กำลังเปิดประตูโรงแรม Mystery Doors 50...</div>';
    const words = await fetchBloxWords(15);
    const startDoor = Math.max(1, Math.floor(((bxData.bestDoor || 1) - 1) / 5) * 5 + 1);
    bxDoors = { door: Math.min(50, startDoor), words, wordIdx: 0, srs: [], typed: '', hideTarget: null };
    renderDoorRoom();
  }

  function renderDoorRoom() {
    if (bxDoorsTimer) { clearInterval(bxDoorsTimer); bxDoorsTimer = null; }
    if (!bxDoors) return;
    if (bxDoors.door > 50) {
      bxData.bestDoor = 50; saveBloxData();
      playBloxSfx('hatch');
      syncBloxRewards(150, 120, bxDoors.srs, '🚪🏆 พิชิต Mystery Doors ครบ 50 ประตู!');
      document.getElementById('bxStageRoot').innerHTML =
        '<div class="blox-card rounded-3xl bg-purple-950 p-6 text-center space-y-4">' +
        '<div class="text-6xl">🚪🏆✨</div><h2 class="text-2xl font-extrabold text-yellow-300">พิชิตประตูที่ 50 สำเร็จ!</h2>' +
        '<button type="button" id="bxDoorWinBack" class="blox-btn px-6 py-3 rounded-2xl bg-sky-500 border-sky-700 font-extrabold text-white">🧱 กลับ Blox Plaza</button></div>';
      document.getElementById('bxDoorWinBack').addEventListener('click', () => openBloxMode('plaza'));
      return;
    }

    const dNum = bxDoors.door;
    const wObj = bxDoors.words[bxDoors.wordIdx % bxDoors.words.length];
    bxDoors.wordIdx++;

    // Rotate 4 Door Events!
    const eventTypes = bxData.ageMode === 'toddler' ? ['hide', 'riddle'] : ['riddle', 'voice', 'hide', 'keypad'];
    const kind = eventTypes[(dNum - 1) % eventTypes.length];

    const root = document.getElementById('bxStageRoot');
    root.innerHTML = [
      '<div class="blox-card rounded-3xl bg-slate-900/95 p-3.5 space-y-3">',
        '<div class="flex justify-between items-center text-xs font-extrabold">',
          '<span class="px-3 py-1 rounded-xl bg-amber-400 text-slate-950">🚪 DOOR #' + String(dNum).padStart(2, '0') + ' / 50</span>',
          '<span class="text-purple-300">Checkpoint ทุกๆ 5 ประตู</span>',
        '</div>',

        '<div id="bxDoorHall" class="rounded-2xl p-4 min-h-[210px] border-2 border-amber-400/50 flex flex-col justify-between relative overflow-hidden">',
          '<div class="flex justify-between items-start relative z-10">',
            '<span id="bxDoorEventTag" class="px-2.5 py-1 rounded-lg bg-slate-950/85 text-amber-300 text-xs font-extrabold border border-amber-400/50">🔑 MYSTERY DOOR</span>',
            '<button type="button" id="bxDoorHear" class="px-2.5 py-1 rounded-lg bg-sky-500 text-white text-xs font-bold">🔊 ฟังเสียง</button>',
          '</div>',
          '<div id="bxDoorCenter" class="flex justify-center items-center py-2 relative z-10"></div>',
          '<div id="bxDoorPromptBox" class="relative z-10 rounded-xl bg-slate-950/85 border border-white/25 p-2.5 text-center text-white font-extrabold text-sm"></div>',
        '</div>',

        '<div id="bxDoorActionArea" class="space-y-2"></div>',
      '</div>'
    ].join('');

    setBloxBg(document.getElementById('bxDoorHall'), BLOX_ASSETS.bgDoors, 'linear-gradient(135deg,#1e1b4b,#312e81)');

    if (kind === 'hide') {
      setupDoorHideEvent();
    } else if (kind === 'voice') {
      setupDoorVoiceEvent(wObj);
    } else if (kind === 'keypad' && /^[a-zA-Z]{3,8}$/.test(wObj.word)) {
      setupDoorKeypadEvent(wObj);
    } else {
      setupDoorRiddleEvent(wObj);
    }
  }

  function unlockCurrentDoor(wObj) {
    if (bxDoorsTimer) { clearInterval(bxDoorsTimer); bxDoorsTimer = null; }
    playBloxSfx('door');
    if (wObj && wObj.fromSheet) bxDoors.srs.push({ id: wObj.id, type: 'vocab', isCorrect: true });
    bxDoors.door++;
    if (bxDoors.door > bxData.bestDoor) { bxData.bestDoor = bxDoors.door; saveBloxData(); }

    if ((bxDoors.door - 1) % 5 === 0) {
      playBloxSfx('hatch');
      syncBloxRewards(45, 50, bxDoors.srs.splice(0), '🎁 Checkpoint ประตู #' + (bxDoors.door - 1) + '! รับ +50 Gold +45 XP!');
    }
    setTimeout(renderDoorRoom, 650);
  }

  function setupDoorHideEvent() {
    const hall = document.getElementById('bxDoorHall');
    hall.classList.add('bx-flicker');
    setTimeout(() => hall.classList.remove('bx-flicker'), 1200);
    playBloxSfx('spooky');

    const isBlue = Math.random() < 0.5;
    const cmd = isBlue ? 'Quick! Hide in the BLUE wardrobe on the LEFT!' : 'Quick! Hide in the RED wardrobe on the RIGHT!';
    bloxSpeak(cmd, false);

    document.getElementById('bxDoorEventTag').textContent = '👾 มอนสเตอร์กำลังเดินผ่าน!';
    document.getElementById('bxDoorCenter').innerHTML = '<img id="bxDoorMonImg" alt="Monster" class="w-28 h-28 object-contain bx-float">';
    setBloxImg(document.getElementById('bxDoorMonImg'), BLOX_ASSETS.monsterBoss, '👾');
    document.getElementById('bxDoorPromptBox').innerHTML = '⚡ ไฟกระพริบแล้ว! ฟังเสียงแล้วรีบซ่อนในตู้ให้ถูกสี!<div class="w-full h-2 bg-slate-800 rounded-full mt-2 overflow-hidden"><div id="bxHideBar" class="h-full bg-rose-500 transition-all" style="width:100%"></div></div>';
    document.getElementById('bxDoorHear').onclick = () => bloxSpeak(cmd, true);

    const area = document.getElementById('bxDoorActionArea');
    area.innerHTML =
      '<div class="grid grid-cols-2 gap-3">' +
        '<button type="button" id="bxHideBlue" class="blox-btn blox-studs py-4 rounded-2xl bg-blue-600 border-blue-900 text-white font-extrabold text-base">🚪 ตู้สีน้ำเงิน (BLUE)</button>' +
        '<button type="button" id="bxHideRed" class="blox-btn blox-studs py-4 rounded-2xl bg-red-600 border-red-900 text-white font-extrabold text-base">🚪 ตู้สีแดง (RED)</button>' +
      '</div>';

    let leftMs = bxData.ageMode === 'pro' ? 6500 : 10000;
    const maxMs = leftMs;
    bxDoorsTimer = setInterval(() => {
      leftMs -= 200;
      const bar = document.getElementById('bxHideBar');
      if (bar) bar.style.width = Math.max(0, Math.round((leftMs / maxMs) * 100)) + '%';
      if (leftMs <= 0) {
        clearInterval(bxDoorsTimer); bxDoorsTimer = null;
        playBloxSfx('oof');
        showToast('😆 มอนสเตอร์จ๊ะเอ๋! ลองฟังแล้วซ่อนใหม่อีกรอบนะ!', 'warning');
        setupDoorHideEvent();
      }
    }, 200);

    const pick = (choseBlue) => {
      if (choseBlue === isBlue) {
        showToast('🛡️ ซ่อนทันเวลา! มอนสเตอร์เดินผ่านไปแล้ว!', 'success');
        unlockCurrentDoor(null);
      } else {
        playBloxSfx('oof');
        showToast('💡 ผิดตู้นะ! ฟังสีอีกครั้ง (' + (isBlue ? 'BLUE สีน้ำเงิน' : 'RED สีแดง') + ')', 'warning');
        bloxSpeak(cmd, true);
      }
    };
    document.getElementById('bxHideBlue').onclick = () => pick(true);
    document.getElementById('bxHideRed').onclick = () => pick(false);
  }

  function setupDoorVoiceEvent(wObj) {
    const phrase = 'Open ' + wObj.word;
    document.getElementById('bxDoorEventTag').textContent = '🎙️ ประตูรหัสเสียง (Voice Lock)';
    document.getElementById('bxDoorCenter').innerHTML = '<div class="text-5xl animate-pulse">🔒🎙️</div>';
    document.getElementById('bxDoorPromptBox').innerHTML = 'พูดคาถาเปิดประตู: <span class="text-yellow-300 text-lg">"' + escapeHtml(phrase.toUpperCase()) + '"</span><div class="text-xs text-slate-300 mt-0.5">(' + escapeHtml(wObj.meaning) + ')</div>';
    document.getElementById('bxDoorHear').onclick = () => bloxSpeak(phrase, true);
    bloxSpeak(phrase, false);

    const area = document.getElementById('bxDoorActionArea');
    area.innerHTML =
      '<div class="grid grid-cols-2 gap-2">' +
        '<button type="button" id="bxDoorVoiceBtn" class="blox-btn py-3.5 rounded-2xl bg-pink-500 border-pink-800 font-extrabold text-white">🎙️ กดพูดเปิดประตู!</button>' +
        '<button type="button" id="bxDoorVoiceSkip" class="blox-btn py-3.5 rounded-2xl bg-amber-500 border-amber-700 font-extrabold text-slate-950">🔑 ใช้กุญแจสำรอง</button>' +
      '</div>' +
      '<div id="bxDoorVoiceMsg" class="text-center text-xs font-bold text-cyan-300"></div>';

    document.getElementById('bxDoorVoiceBtn').onclick = () => {
      startBloxVoiceListen(
        wObj.word,
        (ok, heard) => {
          const m = document.getElementById('bxDoorVoiceMsg');
          if (ok) {
            if (m) m.textContent = '✨ แม่กุญแจปลดล็อกแล้ว! ("' + heard + '")';
            unlockCurrentDoor(wObj);
          } else {
            if (m) m.textContent = '🎙️ ได้ยิน "' + heard + '" ลองพูดคำว่า "' + wObj.word + '" อีกครั้งนะ!';
          }
        },
        (msg) => { const m = document.getElementById('bxDoorVoiceMsg'); if (m) m.textContent = msg; }
      );
    };
    document.getElementById('bxDoorVoiceSkip').onclick = () => setupDoorRiddleEvent(wObj);
  }

  function setupDoorKeypadEvent(wObj) {
    const target = wObj.word.toUpperCase();
    bxDoors.typed = '';
    document.getElementById('bxDoorEventTag').textContent = '⌨️ ประตูรหัสสะกดคำ (Keypad)';
    document.getElementById('bxDoorCenter').innerHTML = '<div id="bxKeypadDisp" class="px-5 py-2.5 rounded-xl bg-slate-950 border-2 border-cyan-400 font-mono text-2xl tracking-widest text-cyan-300">' + '_ '.repeat(target.length) + '</div>';
    document.getElementById('bxDoorPromptBox').innerHTML = 'กดแป้นพิมพ์สะกดคำว่า: <span class="text-yellow-300">' + escapeHtml(wObj.meaning) + '</span>';
    document.getElementById('bxDoorHear').onclick = () => bloxSpeak(wObj.word, true);
    bloxSpeak(wObj.word, true);

    const keys = shuffle(Array.from(new Set(target.split('').concat(['A', 'E', 'I', 'O', 'R', 'S', 'T']))).slice(0, Math.max(8, target.length)));
    const area = document.getElementById('bxDoorActionArea');
    area.innerHTML =
      '<div class="grid grid-cols-4 gap-1.5">' +
        keys.map(k => '<button type="button" data-k="' + k + '" class="bx-kbtn blox-btn py-2.5 rounded-xl bg-slate-800 border-slate-950 font-black text-lg text-white">' + k + '</button>').join('') +
      '</div>' +
      '<div class="grid grid-cols-2 gap-2 pt-1">' +
        '<button type="button" id="bxKeyDel" class="py-2 rounded-xl bg-rose-700 text-white text-xs font-bold">⌫ ลบตัวท้าย</button>' +
        '<button type="button" id="bxKeyHint" class="py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">💡 ใบ้ตัวถัดไป</button>' +
      '</div>';

    const refreshDisp = () => {
      const d = document.getElementById('bxKeypadDisp');
      if (!d) return;
      let out = '';
      for (let i = 0; i < target.length; i++) out += (bxDoors.typed[i] || '_') + ' ';
      d.textContent = out.trim();
    };

    area.querySelectorAll('.bx-kbtn').forEach(btn => {
      btn.onclick = () => {
        if (bxDoors.typed.length >= target.length) return;
        bxDoors.typed += btn.dataset.k;
        playBloxSfx('pop');
        refreshDisp();
        if (bxDoors.typed === target) {
          showToast('🔓 รหัสถูกต้อง! ' + target, 'success');
          unlockCurrentDoor(wObj);
        } else if (bxDoors.typed.length >= target.length) {
          playBloxSfx('oof');
          showToast('💡 ยังไม่ถูกนะ ลองลบแล้วพิมพ์ใหม่!', 'warning');
          bxDoors.typed = '';
          setTimeout(refreshDisp, 400);
        }
      };
    });
    document.getElementById('bxKeyDel').onclick = () => { bxDoors.typed = bxDoors.typed.slice(0, -1); refreshDisp(); };
    document.getElementById('bxKeyHint').onclick = () => {
      const nextCh = target[bxDoors.typed.length];
      if (nextCh) {
        bxDoors.typed += nextCh;
        refreshDisp();
        if (bxDoors.typed === target) unlockCurrentDoor(wObj);
      }
    };
  }

  function setupDoorRiddleEvent(wObj) {
    const opts = shuffle([wObj.meaning, ...wObj.d.slice(0, 2)]);
    document.getElementById('bxDoorEventTag').textContent = '🔑 ประตูปริศนากุญแจทอง';
    document.getElementById('bxDoorCenter').innerHTML = '<div class="text-5xl">🗝️✨</div>';
    document.getElementById('bxDoorPromptBox').innerHTML = 'เลือกกุญแจที่แปลว่า: <span class="text-yellow-300 text-lg">"' + escapeHtml(wObj.word.toUpperCase()) + '"</span>';
    document.getElementById('bxDoorHear').onclick = () => bloxSpeak(wObj.word, true);
    bloxSpeak(wObj.word, false);

    const area = document.getElementById('bxDoorActionArea');
    area.innerHTML = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      opts.map(o => '<button type="button" data-rk="' + escapeHtml(o) + '" class="bx-rkey blox-btn blox-studs py-3.5 px-3 rounded-2xl bg-indigo-600 hover:bg-amber-500 border-indigo-900 font-extrabold text-white text-sm">🔑 ' + escapeHtml(o) + '</button>').join('') +
    '</div>';

    area.querySelectorAll('.bx-rkey').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.rk === wObj.meaning) {
          showToast('🔓 ไขกุญแจเปิดประตูสำเร็จ!', 'success');
          unlockCurrentDoor(wObj);
        } else {
          playBloxSfx('oof');
          btn.disabled = true;
          btn.classList.add('opacity-40');
          showToast('ลองกุญแจดอกอื่นดูนะ!', 'warning');
        }
      };
    });
  }

  // ==================== MODE 5: BLOX WORD FRUITS ARENA ====================
  function initFruitsMode() {
    bxFruits = {
      bossHp: 100,
      bossMaxHp: 100,
      awakening: 0,
      curSentence: null,
      pickedWords: [],
      poolWords: []
    };
    renderFruitsArena();
    nextFruitSentence();
  }

  function getActiveFruit() {
    return WORD_FRUITS.find(f => f.id === bxData.equippedFruit) || WORD_FRUITS[0];
  }

  function renderFruitsArena() {
    const root = document.getElementById('bxStageRoot');
    const fr = getActiveFruit();
    const av = getAvatarStyleObj();
    const { spec: petSpec } = getEquippedPet();

    root.innerHTML = [
      '<div class="blox-card rounded-3xl bg-slate-900/95 p-3.5 space-y-3">',
        // FRUIT SELECTOR BAR
        '<div class="flex gap-1.5 overflow-x-auto pb-1">' +
          WORD_FRUITS.map(f => {
            const unlocked = (bxData.fruitMastery || 0) >= f.unlockMastery;
            const active = f.id === fr.id;
            return '<button type="button" data-fr="' + f.id + '" ' + (unlocked ? '' : 'disabled') + ' class="bx-fr-btn shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border-2 ' +
              (active ? 'bg-yellow-300 text-slate-950 border-white' : (unlocked ? 'bg-slate-800 text-white border-slate-600' : 'bg-slate-950 text-slate-500 border-slate-800')) + '">' +
              f.icon + ' ' + f.name + (unlocked ? '' : ' 🔒' + f.unlockMastery) + '</button>';
          }).join('') +
        '</div>',

        // TROPICAL BLOCKY ISLAND BATTLE STAGE
        '<div id="bxFruitIsland" class="rounded-2xl p-3.5 border-2 border-cyan-400/50 space-y-2.5 relative overflow-hidden">',
          '<div class="flex justify-between items-center text-xs font-extrabold">',
            '<span class="px-2.5 py-1 rounded-lg bg-slate-950/80 text-yellow-300">' + fr.icon + ' ' + fr.name + ' (Mastery ' + (bxData.fruitMastery || 0) + ')</span>',
            '<span class="px-2.5 py-1 rounded-lg bg-rose-950/90 text-rose-200 border border-rose-400/50">👾 Boss HP: <b id="bxBossHpTxt">100/100</b></span>',
          '</div>',

          '<div class="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-rose-400/50"><div id="bxBossHpBar" class="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300" style="width:100%"></div></div>',

          '<div class="flex items-end justify-between px-2 py-2 relative">',
            '<div class="flex items-end gap-1">',
              '<img id="bxFrPetImg" alt="Pet" class="w-12 h-12 object-contain bx-float" style="filter:' + petSpec.filter + '">',
              '<img id="bxFrHeroImg" alt="Hero" class="w-24 h-24 object-contain drop-shadow-2xl" style="filter:' + av.filter + '">',
            '</div>',
            '<div id="bxFrVfx" class="hidden text-4xl font-black animate-ping">' + fr.icon + '💥</div>',
            '<div>',
              '<img id="bxFrBossImg" alt="Boss" class="w-28 h-28 object-contain drop-shadow-2xl bx-float">',
            '</div>',
          '</div>',

          // AWAKENING GAUGE
          '<div class="flex items-center gap-2 text-[11px] font-bold">',
            '<span class="text-cyan-200 shrink-0">⚡ ปลุกพลัง:</span>',
            '<div class="flex-1 h-2.5 bg-slate-950/80 rounded-full overflow-hidden"><div id="bxAwakeBar" class="h-full bg-gradient-to-r from-cyan-400 to-yellow-300 transition-all" style="width:0%"></div></div>',
            '<button type="button" id="bxAwakeBtn" disabled class="blox-btn px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-pink-500 border-amber-700 text-slate-950 font-black text-[10px] disabled:opacity-40">🎙️ AWAKEN!</button>',
          '</div>',
        '</div>',

        // GRAMMAR COMBO BUILDER
        '<div class="rounded-2xl bg-slate-800/90 border border-indigo-400/40 p-3 space-y-2.5">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-bold text-cyan-300">⚔️ เรียงบล็อกประโยคให้ถูกต้องเพื่อปล่อยท่าไม้ตาย!</span>',
            '<button type="button" id="bxFrHear" class="px-2 py-0.5 rounded-lg bg-sky-500 text-white font-bold text-[11px]">🔊 ฟังประโยค</button>',
          '</div>',
          '<div id="bxFrThaiHint" class="text-sm font-extrabold text-yellow-300"></div>',
          '<div id="bxFrAnswerSlot" class="min-h-[44px] rounded-xl bg-slate-950 border-2 border-dashed border-cyan-400/50 p-2 flex flex-wrap gap-1.5 items-center"></div>',
          '<div id="bxFrTilePool" class="flex flex-wrap gap-2"></div>',
          '<div class="grid grid-cols-2 gap-2 pt-1">',
            '<button type="button" id="bxFrReset" class="py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold">↺ เรียงใหม่</button>',
            '<button type="button" id="bxFrAttack" class="blox-btn py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 border-rose-800 text-white text-xs font-extrabold">' + fr.icon + ' ปล่อยท่าไม้ตาย!</button>',
          '</div>',
          '<div id="bxFrMsg" class="text-center text-xs font-bold text-amber-300"></div>',
        '</div>',
      '</div>'
    ].join('');

    setBloxBg(document.getElementById('bxFruitIsland'), BLOX_ASSETS.bgFruits, 'linear-gradient(135deg,#0ea5e9,#10b981)');
    setBloxImg(document.getElementById('bxFrHeroImg'), BLOX_ASSETS.avatarHero, '🧱');
    setBloxImg(document.getElementById('bxFrPetImg'), petSpec.sprite, petSpec.emoji);
    setBloxImg(document.getElementById('bxFrBossImg'), BLOX_ASSETS.monsterBoss, '👾');

    root.querySelectorAll('.bx-fr-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        bxData.equippedFruit = btn.dataset.fr;
        saveBloxData();
        playBloxSfx('pop');
        renderFruitsArena();
        updateFruitsHud();
        renderFruitTiles();
      });
    });

    document.getElementById('bxFrHear').onclick = () => {
      if (bxFruits && bxFruits.curSentence) bloxSpeak(bxFruits.curSentence.words.join(' '), true);
    };
    document.getElementById('bxFrReset').onclick = () => {
      bxFruits.pickedWords = [];
      bxFruits.poolWords.forEach(p => { p.used = false; });
      renderFruitTiles();
    };
    document.getElementById('bxFrAttack').onclick = checkFruitGrammarAttack;
    document.getElementById('bxAwakeBtn').onclick = triggerFruitAwakeningVoice;
  }

  function nextFruitSentence() {
    const deck = bxData.ageMode === 'pro' ? SENTENCE_DECK.pro : SENTENCE_DECK.kids;
    const pick = deck[Math.floor(Math.random() * deck.length)];
    bxFruits.curSentence = pick;
    bxFruits.pickedWords = [];
    bxFruits.poolWords = shuffle(pick.words.map((w, i) => ({ id: i, text: w, used: false })));
    renderFruitTiles();
    bloxSpeak(pick.words.join(' '), false);
  }

  function renderFruitTiles() {
    if (!bxFruits || !bxFruits.curSentence) return;
    document.getElementById('bxFrThaiHint').textContent = '🇹🇭 "' + bxFruits.curSentence.th + '"';
    const slot = document.getElementById('bxFrAnswerSlot');
    const pool = document.getElementById('bxFrTilePool');

    slot.innerHTML = bxFruits.pickedWords.length === 0
      ? '<span class="text-xs text-slate-500">แตะบล็อกคำศัพท์ด้านล่างเพื่อเรียงประโยค...</span>'
      : bxFruits.pickedWords.map((item, idx) =>
          '<button type="button" data-unpick="' + idx + '" class="blox-btn px-3 py-1.5 rounded-xl bg-cyan-500 border-cyan-700 text-slate-950 font-extrabold text-sm">' + escapeHtml(item.text) + '</button>'
        ).join('');

    pool.innerHTML = bxFruits.poolWords.map((item, idx) =>
      '<button type="button" data-pick="' + idx + '" ' + (item.used ? 'disabled' : '') + ' class="blox-btn blox-studs px-3.5 py-2 rounded-xl bg-indigo-600 border-indigo-900 text-white font-extrabold text-sm ' + (item.used ? 'opacity-25' : '') + '">' + escapeHtml(item.text) + '</button>'
    ).join('');

    pool.querySelectorAll('[data-pick]').forEach(b => {
      b.onclick = () => {
        const it = bxFruits.poolWords[Number(b.dataset.pick)];
        if (it.used) return;
        it.used = true;
        bxFruits.pickedWords.push(it);
        playBloxSfx('pop');
        renderFruitTiles();
      };
    });
    slot.querySelectorAll('[data-unpick]').forEach(b => {
      b.onclick = () => {
        const rem = bxFruits.pickedWords.splice(Number(b.dataset.unpick), 1)[0];
        if (rem) rem.used = false;
        playBloxSfx('pop');
        renderFruitTiles();
      };
    });
  }

  async function checkFruitGrammarAttack() {
    if (!bxFruits || !bxFruits.curSentence) return;
    const built = bxFruits.pickedWords.map(x => x.text).join(' ');
    const target = bxFruits.curSentence.words.join(' ');
    const fr = getActiveFruit();
    const msg = document.getElementById('bxFrMsg');

    if (built === target) {
      playBloxSfx('blast');
      bloxSpeak(target, false);
      applyBossDamage(fr.dmg, fr.icon + ' ' + fr.skill + ' (-' + fr.dmg + ' HP)');
      bxFruits.awakening = Math.min(100, bxFruits.awakening + 50);
      updateFruitsHud();
      if (bxFruits.bossHp > 0) setTimeout(nextFruitSentence, 1100);
    } else {
      playBloxSfx('oof');
      if (msg) msg.textContent = '💡 ยังเรียงไม่ถูกนะ! กด "🔊 ฟังประโยค" หรือเรียงใหม่อีกครั้งได้เลย';
      bloxSpeak(target, true);
    }
  }

  function triggerFruitAwakeningVoice() {
    if (!bxFruits || bxFruits.awakening < 100 || !bxFruits.curSentence) return;
    const phrase = bxFruits.curSentence.words.join(' ');
    const msg = document.getElementById('bxFrMsg');
    startBloxVoiceListen(
      phrase,
      (ok, heard) => {
        const dmg = Math.round(getActiveFruit().dmg * 2.4);
        bxFruits.awakening = 0;
        playBloxSfx('blast');
        applyBossDamage(dmg, '⚡ FRUIT AWAKENING! ("' + heard + '") -' + dmg + ' HP!');
        updateFruitsHud();
        if (bxFruits.bossHp > 0) setTimeout(nextFruitSentence, 1200);
      },
      (m) => { if (msg) msg.textContent = m; }
    );
  }

  async function applyBossDamage(dmg, text) {
    bxFruits.bossHp = Math.max(0, bxFruits.bossHp - dmg);
    bxData.fruitMastery = (bxData.fruitMastery || 0) + 20;
    const vfx = document.getElementById('bxFrVfx');
    const boss = document.getElementById('bxFrBossImg');
    const msg = document.getElementById('bxFrMsg');
    if (vfx) { vfx.classList.remove('hidden'); setTimeout(() => vfx.classList.add('hidden'), 600); }
    if (boss) { boss.classList.add('bx-shake'); setTimeout(() => boss.classList.remove('bx-shake'), 500); }
    if (msg) msg.textContent = text;
    updateFruitsHud();

    if (bxFruits.bossHp <= 0) {
      bxData.bossesDefeated = (bxData.bossesDefeated || 0) + 1;
      saveBloxData();
      playBloxSfx('hatch');
      bloxSpeak('Victory! You defeated the Island Boss!', false);
      await syncBloxRewards(80, 70, [], '🍉🏆 ปราบบอสเกาะผลไม้สำเร็จ! +70 Gold +80 XP!');
      setTimeout(() => {
        if (bxMode === 'fruits') {
          bxFruits.bossHp = 100;
          updateFruitsHud();
          nextFruitSentence();
        }
      }, 1500);
    } else {
      saveBloxData();
    }
  }

  function updateFruitsHud() {
    if (!bxFruits) return;
    const txt = document.getElementById('bxBossHpTxt');
    const bar = document.getElementById('bxBossHpBar');
    const ab = document.getElementById('bxAwakeBar');
    const abtn = document.getElementById('bxAwakeBtn');
    if (txt) txt.textContent = bxFruits.bossHp + '/' + bxFruits.bossMaxHp;
    if (bar) bar.style.width = Math.round((bxFruits.bossHp / bxFruits.bossMaxHp) * 100) + '%';
    if (ab) ab.style.width = bxFruits.awakening + '%';
    if (abtn) abtn.disabled = bxFruits.awakening < 100;
  }

  // ==================== BOOTSTRAP ====================
  function bootstrap() {
    injectStyles();
    injectHomeBloxButton();
    injectBloxView();
    wrapShowView();
  }

  window.openBloxVerse = openBloxVerse;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
