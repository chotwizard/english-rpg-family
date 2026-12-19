/**
 * blox3d/pets/petData.js (v12.0 Expansion — 28 Species!)
 * 12 Classic + 5 Professor Originals + 9 Naruto Tailed Beasts (Mythical)
 * + Gojo Satoru & Godzilla Minus Zero 2026 (Secret)
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  const RARITIES = {
    common:    { id: 'common',    label: 'Common',    th: 'ทั่วไป',     rank: 1, mult: 1.00, hex: 0x94a3b8, css: '#94a3b8', badgeCls: 'bg-slate-600 text-white' },
    uncommon:  { id: 'uncommon',  label: 'Uncommon',  th: 'ไม่ธรรมดา', rank: 2, mult: 1.12, hex: 0x22c55e, css: '#22c55e', badgeCls: 'bg-emerald-600 text-white' },
    rare:      { id: 'rare',      label: 'Rare',      th: 'หายาก',     rank: 3, mult: 1.28, hex: 0x3b82f6, css: '#3b82f6', badgeCls: 'bg-sky-600 text-white' },
    epic:      { id: 'epic',      label: 'Epic',      th: 'มหากาพย์',   rank: 4, mult: 1.45, hex: 0xa855f7, css: '#a855f7', badgeCls: 'bg-purple-600 text-white' },
    legendary: { id: 'legendary', label: 'Legendary', th: 'ตำนาน',     rank: 5, mult: 1.68, hex: 0xf59e0b, css: '#f59e0b', badgeCls: 'bg-amber-500 text-slate-950' },
    mythical:  { id: 'mythical',  label: 'Mythical',  th: 'เทพนิยาย',   rank: 6, mult: 1.92, hex: 0xec4899, css: '#ec4899', badgeCls: 'bg-pink-500 text-white' },
    secret:    { id: 'secret',    label: 'Secret',    th: 'ความลับ',    rank: 7, mult: 2.15, hex: 0x22d3ee, css: '#22d3ee', badgeCls: 'bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-300 text-slate-950' }
  };

  const ELEMENTS = {
    fire:     { id: 'fire',     name: 'Fire',     th: 'ไฟ',     icon: '🔥', hex: 0xf97316, strongVs: ['nature'],            weakVs: ['water'] },
    water:    { id: 'water',    name: 'Water',    th: 'น้ำ',     icon: '💧', hex: 0x38bdf8, strongVs: ['fire'],              weakVs: ['nature', 'electric'] },
    nature:   { id: 'nature',   name: 'Nature',   th: 'ธรรมชาติ', icon: '🌿', hex: 0x22c55e, strongVs: ['water', 'electric'], weakVs: ['fire'] },
    electric: { id: 'electric', name: 'Electric', th: 'สายฟ้า',  icon: '⚡', hex: 0xfacc15, strongVs: ['water'],             weakVs: ['nature'] },
    light:    { id: 'light',    name: 'Light',    th: 'แสง',    icon: '✨', hex: 0xfef08a, strongVs: ['dark'],              weakVs: ['dark'] },
    dark:     { id: 'dark',     name: 'Dark',     th: 'ความมืด', icon: '🌑', hex: 0x9333ea, strongVs: ['light'],             weakVs: ['light'] }
  };

  function getElementMultiplier(atkElem, defElem) {
    const e = ELEMENTS[atkElem];
    if (!e || !defElem) return 1.0;
    if (e.strongVs.indexOf(defElem) !== -1) return 1.35;
    if (e.weakVs.indexOf(defElem) !== -1) return 0.75;
    return 1.0;
  }

  const SKILLS = {
    quick_bite:        { id: 'quick_bite',        name: 'Quick Bite',        th: 'กัดรวดเร็ว',            element: 'nature',   power: 28, cd: 0, effect: null,    vfx: 'slash',  phrase: 'Quick strike!' },
    flame_claw:        { id: 'flame_claw',        name: 'Flame Claw',        th: 'กรงเล็บเพลิง',          element: 'fire',     power: 36, cd: 1, effect: 'burn',  vfx: 'fire',   phrase: 'Flame claw!' },
    aqua_jet:          { id: 'aqua_jet',          name: 'Aqua Jet',          th: 'คลื่นพุ่งทะยาน',         element: 'water',    power: 35, cd: 1, effect: 'spdUp', vfx: 'water',  phrase: 'Aqua jet!' },
    vine_whip:         { id: 'vine_whip',         name: 'Vine Storm',        th: 'พายุเถาวัลย์',           element: 'nature',   power: 35, cd: 1, effect: 'heal',  vfx: 'nature', phrase: 'Vine storm!' },
    spark_dash:        { id: 'spark_dash',        name: 'Spark Dash',        th: 'สายฟ้าพุ่งชน',          element: 'electric', power: 37, cd: 1, effect: 'stun',  vfx: 'bolt',   phrase: 'Spark dash!' },
    star_ray:          { id: 'star_ray',          name: 'Star Ray',          th: 'ลำแสงดวงดาว',          element: 'light',    power: 38, cd: 1, effect: 'shield',vfx: 'light',  phrase: 'Star ray!' },
    shadow_pulse:      { id: 'shadow_pulse',      name: 'Shadow Pulse',      th: 'คลื่นเงารัตติกาล',       element: 'dark',     power: 38, cd: 1, effect: 'drain', vfx: 'dark',   phrase: 'Shadow pulse!' },
    iron_guard:        { id: 'iron_guard',        name: 'Iron Guard',        th: 'เกราะป้องกันแกร่ง',      element: 'light',    power: 0,  cd: 2, effect: 'defUp', vfx: 'shield', phrase: 'Shield up!' },
    sand_coffin:       { id: 'sand_coffin',       name: 'Sand Coffin',       th: 'โลงศพทรายผนึก',         element: 'nature',   power: 42, cd: 1, effect: 'defUp', vfx: 'nature', phrase: 'Sand coffin!' },
    lava_fist:         { id: 'lava_fist',         name: 'Lava Release',      th: 'หมัดลาวาเดือด',          element: 'fire',     power: 44, cd: 1, effect: 'burn',  vfx: 'fire',   phrase: 'Lava release!' },
    tail_whip_kaiju:   { id: 'tail_whip_kaiju',   name: 'Titan Tail Slam',   th: 'ฟาดหางไททัน',           element: 'water',    power: 44, cd: 1, effect: 'defUp', vfx: 'water',  phrase: 'Titan slam!' },
    infinity_blue:     { id: 'infinity_blue',     name: 'Limitless: Blue',   th: 'ไสยเวทหมุนตาม: อาโอะ',   element: 'water',    power: 44, cd: 1, effect: 'spdUp', vfx: 'water',  phrase: 'Lapse blue!' },
    infinity_red:      { id: 'infinity_red',      name: 'Reversal: Red',     th: 'ไสยเวทหมุนทวน: อากะ',   element: 'fire',     power: 48, cd: 1, effect: 'burn',  vfx: 'fire',   phrase: 'Reversal red!' },
    // Ultimates
    solar_nova:        { id: 'solar_nova',        name: 'Solar Supernova',   th: 'ซูเปอร์โนวาเพลิงสุริยัน', element: 'fire',     power: 62, cd: 3, effect: 'burn',  vfx: 'nova',   phrase: 'Solar supernova!',   unlockReq: { voiceCrits: 5 } },
    prism_thunder:     { id: 'prism_thunder',     name: 'Prism Tempest',     th: 'พายุสายฟ้าสีรุ้ง',        element: 'electric', power: 60, cd: 3, effect: 'stun',  vfx: 'bolt',   phrase: 'Prism tempest!',     unlockReq: { wordsLearned: 15 } },
    glacial_aegis:     { id: 'glacial_aegis',     name: 'Glacial Aegis',     th: 'พายุน้ำแข็งนิรันดร์',      element: 'water',    power: 58, cd: 3, effect: 'shield',vfx: 'water',  phrase: 'Glacial aegis!',     unlockReq: { wordsLearned: 12 } },
    gaia_roar:         { id: 'gaia_roar',         name: 'Ancient Roar',      th: 'คำรามบรรพกาล',          element: 'nature',   power: 60, cd: 3, effect: 'heal',  vfx: 'nature', phrase: 'Ancient roar!',      unlockReq: { wordsLearned: 12 } },
    celestial_arc:     { id: 'celestial_arc',     name: 'Celestial Arc',     th: 'ลำแสงสวรรค์พิพากษา',     element: 'light',    power: 68, cd: 3, effect: 'heal',  vfx: 'nova',   phrase: 'Celestial light!',   unlockReq: { voiceCrits: 8 } },
    chrono_rift:       { id: 'chrono_rift',       name: 'Chrono Infinity',   th: 'มิติเวลาไร้ขีดจำกัด',     element: 'dark',     power: 72, cd: 3, effect: 'drain', vfx: 'dark',   phrase: 'Chrono infinity!',   unlockReq: { voiceCrits: 10, wordsLearned: 25 } },
    tailed_beast_bomb: { id: 'tailed_beast_bomb', name: 'Tailed Beast Bomb', th: 'กระสุนสัตว์หาง',          element: 'dark',     power: 70, cd: 3, effect: 'burn',  vfx: 'nova',   phrase: 'Tailed beast bomb!', unlockReq: { wordsLearned: 15 } },
    hollow_purple:     { id: 'hollow_purple',     name: 'Hollow Purple',     th: 'มุราซากิ (สีม่วงกลืนกิน)', element: 'dark',    power: 78, cd: 3, effect: 'drain', vfx: 'nova',   phrase: 'Hollow purple!',     unlockReq: { voiceCrits: 6 } },
    unlimited_void:    { id: 'unlimited_void',    name: 'Unlimited Void',    th: 'กางอาณาเขต: พื้นที่ไร้มาตร', element: 'light',  power: 80, cd: 3, effect: 'stun',  vfx: 'nova',   phrase: 'Unlimited void!',    unlockReq: { voiceCrits: 10 } },
    atomic_heat_ray:   { id: 'atomic_heat_ray',   name: 'Atomic Heat Ray',   th: 'ลำแสงปรมาณูสีฟ้า 2026',  element: 'electric', power: 82, cd: 3, effect: 'burn',  vfx: 'bolt',   phrase: 'Atomic heat ray!',   unlockReq: { wordsLearned: 15 } }
  };

  function makeStages(cfg) {
    return {
      1: {
        stage: 1, tierName: 'Rookie', name: cfg.s1,
        scale: cfg.scale1 || 0.92, canFly: Boolean(cfg.flyAt1),
        hasWings: Boolean(cfg.flyAt1), wingSpan: 0.9, hasHorns: Boolean(cfg.hornsAt1),
        hasArmor: false, hasCrown: false, auraIntensity: 0.0, statBonus: 1.00
      },
      2: {
        stage: 2, tierName: 'Champion',
        branches: {
          striker: {
            branchId: 'striker', name: cfg.s2a, title: 'สายพลังโจมตี (Striker)',
            scale: 1.18, canFly: Boolean(cfg.flyAt2), hasWings: Boolean(cfg.flyAt2), wingSpan: 1.25,
            hasHorns: true, hasArmor: true, hasCrown: false, auraIntensity: 0.32,
            statBonus: 1.28, atkBias: 1.14, defBias: 0.96, spdBias: 1.08,
            req: { level: 8, trainingSessions: 2 }
          },
          scholar: {
            branchId: 'scholar', name: cfg.s2b, title: 'สายปราชญ์ภาษา (Scholar)',
            scale: 1.16, canFly: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), hasWings: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), wingSpan: 1.35,
            hasHorns: !cfg.noAutoWings, hasArmor: false, hasCrown: true, auraIntensity: 0.42,
            statBonus: 1.30, atkBias: 1.04, defBias: 1.14, spdBias: 1.10,
            req: { level: 8, wordsLearned: 8, voiceCrits: 2 }
          }
        }
      },
      3: {
        stage: 3, tierName: 'Ultimate',
        branches: {
          striker: {
            branchId: 'striker', name: cfg.s3a, title: 'ร่างอัลติเมทนักรบ',
            scale: 1.42, canFly: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), hasWings: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), wingSpan: 1.65,
            hasHorns: !cfg.noAutoWings, hasArmor: true, hasCrown: false, auraIntensity: 0.65,
            statBonus: 1.62, atkBias: 1.18, defBias: 1.02, spdBias: 1.12,
            req: { level: 18, trainingSessions: 6, itemId: cfg.evoItem || 'firewood' }
          },
          scholar: {
            branchId: 'scholar', name: cfg.s3b, title: 'ร่างอัลติเมทปราชญ์',
            scale: 1.40, canFly: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), hasWings: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), wingSpan: 1.75,
            hasHorns: !cfg.noAutoWings, hasArmor: true, hasCrown: true, auraIntensity: 0.75,
            statBonus: 1.66, atkBias: 1.10, defBias: 1.18, spdBias: 1.14,
            req: { level: 18, wordsLearned: 18, voiceCrits: 5 }
          }
        }
      },
      4: {
        stage: 4, tierName: 'Mega Awakened',
        branches: {
          striker: {
            branchId: 'striker', name: cfg.s4a, title: 'เมก้าจอมราชันย์',
            scale: 1.68, canFly: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), hasWings: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), wingSpan: 2.1,
            hasHorns: !cfg.noAutoWings, hasArmor: true, hasCrown: true, auraIntensity: 1.0,
            statBonus: 2.05, atkBias: 1.24, defBias: 1.08, spdBias: 1.18,
            unlockSkill: cfg.ultSkill,
            req: { level: 30, voiceCrits: 8, itemId: 'boss_core' }
          },
          scholar: {
            branchId: 'scholar', name: cfg.s4b, title: 'เมก้าแสงแห่งปัญญา',
            scale: 1.65, canFly: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), hasWings: Boolean(cfg.noAutoWings ? cfg.flyAt2 : true), wingSpan: 2.2,
            hasHorns: !cfg.noAutoWings, hasArmor: true, hasCrown: true, auraIntensity: 1.0,
            statBonus: 2.10, atkBias: 1.16, defBias: 1.22, spdBias: 1.20,
            unlockSkill: cfg.ultSkill,
            req: { level: 30, wordsLearned: 30, voiceCrits: 10 }
          }
        }
      }
    };
  }

  const SPECIES = {
    // -------- 12 CLASSIC SPECIES (PRESERVED) --------
    ember_pup: {
      id: 'ember_pup', name: 'Ember Pup', th: 'ลูกสุนัขเปลวไฟ', icon: '🦊',
      rarity: 'common', element: 'fire', bodyArchetype: 'canine',
      vocab: { word: 'spark', meaning: 'ประกายไฟ', phonetic: '/spɑːrk/', sample: 'A bright spark lights the dark.' },
      colors: { primary: 0xf97316, secondary: 0xfef08a, accent: 0xef4444, eye: 0x0f172a },
      pattern: 'flames', voicePitch: 520, baseStats: { hp: 96, atk: 24, def: 16, spd: 22 },
      skills: ['quick_bite', 'flame_claw', 'iron_guard'], ultSkill: 'solar_nova',
      evolutions: makeStages({ s1: 'Ember Pup', s2a: 'Blaze Hound', s2b: 'Lantern Fox', s3a: 'Inferno Fang', s3b: 'Solar Kitsune', s4a: 'Pyro Fenrir', s4b: 'Sunburst Sage', evoItem: 'firewood', ultSkill: 'solar_nova' })
    },
    leaf_kit: {
      id: 'leaf_kit', name: 'Leaf Sprout', th: 'ภูตใบไม้น้อย', icon: '🌱',
      rarity: 'common', element: 'nature', bodyArchetype: 'feline',
      vocab: { word: 'sprout', meaning: 'ต้นอ่อน', phonetic: '/spraʊt/', sample: 'Green leaves sprout after the rain.' },
      colors: { primary: 0x22c55e, secondary: 0xd9f99d, accent: 0x15803d, eye: 0x052e16 },
      pattern: 'leaves', voicePitch: 640, baseStats: { hp: 104, atk: 20, def: 20, spd: 20 },
      skills: ['quick_bite', 'vine_whip', 'iron_guard'], ultSkill: 'gaia_roar',
      evolutions: makeStages({ s1: 'Leaf Sprout', s2a: 'Thorn Lynx', s2b: 'Bloom Spirit', s3a: 'Forest Stalker', s3b: 'Emerald Dryad', s4a: 'Verdant King', s4b: 'World Tree Guardian', evoItem: 'mushroom', ultSkill: 'gaia_roar' })
    },
    pebble_cub: {
      id: 'pebble_cub', name: 'Pebble Cub', th: 'ลูกหมีหินมอสส์', icon: '🐻',
      rarity: 'common', element: 'nature', bodyArchetype: 'canine',
      vocab: { word: 'pebble', meaning: 'ก้อนกรวด', phonetic: '/ˈpeb.əl/', sample: 'She picked up a smooth pebble.' },
      colors: { primary: 0x64748b, secondary: 0x86efac, accent: 0x16a34a, eye: 0x0f172a },
      pattern: 'leaves', voicePitch: 360, baseStats: { hp: 112, atk: 21, def: 23, spd: 17 },
      skills: ['quick_bite', 'sand_coffin', 'iron_guard'], ultSkill: 'gaia_roar',
      evolutions: makeStages({ s1: 'Pebble Cub', s2a: 'Boulder Bear', s2b: 'Moss Warden', s3a: 'Granite Grizzly', s3b: 'Elder Golem', s4a: 'Mountain King', s4b: 'Terra Guardian', evoItem: 'firewood', ultSkill: 'gaia_roar' })
    },
    bubble_fin: {
      id: 'bubble_fin', name: 'Bubble Fin', th: 'โลมาฟองคลื่น', icon: '🐬',
      rarity: 'uncommon', element: 'water', bodyArchetype: 'aquatic',
      vocab: { word: 'ripple', meaning: 'ระลอกคลื่น', phonetic: '/ˈrɪp.əl/', sample: 'A gentle ripple crosses the ocean.' },
      colors: { primary: 0x38bdf8, secondary: 0xe0f2fe, accent: 0x0284c7, eye: 0x0f172a },
      pattern: 'waves', voicePitch: 720, baseStats: { hp: 108, atk: 23, def: 21, spd: 25 },
      skills: ['quick_bite', 'aqua_jet', 'iron_guard'], ultSkill: 'glacial_aegis',
      evolutions: makeStages({ s1: 'Bubble Fin', s2a: 'Tide Shark', s2b: 'Coral Spirit', s3a: 'Tsunami Fin', s3b: 'Siren Tide', s4a: 'Abyssal Admiral', s4b: 'Oceanic Oracle', flyAt2: true, evoItem: 'fish_turtle', ultSkill: 'glacial_aegis' })
    },
    dino: {
      id: 'dino', name: 'T-Rex Dino', th: 'ไดโนเสาร์ทีเร็กซ์', icon: '🦖',
      rarity: 'uncommon', element: 'nature', bodyArchetype: 'dino',
      vocab: { word: 'roar', meaning: 'เสียงคำราม', phonetic: '/rɔːr/', sample: 'The mighty dinosaur lets out a roar.' },
      colors: { primary: 0x16a34a, secondary: 0xfef08a, accent: 0xfacc15, eye: 0x0f172a },
      pattern: 'stripes', voicePitch: 210, baseStats: { hp: 118, atk: 27, def: 22, spd: 18 },
      skills: ['quick_bite', 'vine_whip', 'iron_guard'], ultSkill: 'gaia_roar',
      evolutions: makeStages({ s1: 'T-Rex Dino', s2a: 'Raptor Rex', s2b: 'Fossil Scholar', s3a: 'Mecha Tyrant', s3b: 'Ancient Titan', s4a: 'Apex GigaRex', s4b: 'Primeval Emperor', hornsAt1: true, evoItem: 'firewood', ultSkill: 'gaia_roar' })
    },
    aqua_axolotl: {
      id: 'aqua_axolotl', name: 'Aqua Axolotl', th: 'แอกโซลอเติลชมพู', icon: '🫧',
      rarity: 'uncommon', element: 'water', bodyArchetype: 'aquatic',
      vocab: { word: 'gill', meaning: 'เหงือกปลา', phonetic: '/ɡɪl/', sample: 'Axolotls breathe with feathery gills.' },
      colors: { primary: 0xf9a8d4, secondary: 0xfdf2f8, accent: 0xec4899, eye: 0x0f172a },
      pattern: 'waves', voicePitch: 790, baseStats: { hp: 114, atk: 21, def: 22, spd: 26 },
      skills: ['quick_bite', 'aqua_jet', 'vine_whip'], ultSkill: 'glacial_aegis',
      evolutions: makeStages({ s1: 'Aqua Axolotl', s2a: 'Coral Drake', s2b: 'Pearl Mystic', s3a: 'Lagoon Salamander', s3b: 'Lotl Oracle', s4a: 'Tideborn Sovereign', s4b: 'Spring Empress', evoItem: 'fish_turtle', ultSkill: 'glacial_aegis' })
    },
    cat: {
      id: 'cat', name: 'Rainbow Cat', th: 'แมวสายรุ้ง', icon: '🐱',
      rarity: 'rare', element: 'electric', bodyArchetype: 'feline',
      vocab: { word: 'prism', meaning: 'ปริซึมสีรุ้ง', phonetic: '/ˈprɪz.əm/', sample: 'Light passes through a crystal prism.' },
      colors: { primary: 0xf472b6, secondary: 0x38bdf8, accent: 0xfacc15, eye: 0x0f172a },
      pattern: 'rainbow', voicePitch: 780, baseStats: { hp: 105, atk: 26, def: 19, spd: 30 },
      skills: ['quick_bite', 'spark_dash', 'star_ray'], ultSkill: 'prism_thunder',
      evolutions: makeStages({ s1: 'Rainbow Cat', s2a: 'Neon Tiger', s2b: 'Prism Neko', s3a: 'Cyber Panther', s3b: 'Aurora Sphinx', s4a: 'Hyper Volt Tiger', s4b: 'Spectrum Empress', flyAt2: true, evoItem: 'crystal', ultSkill: 'prism_thunder' })
    },
    volt_fox: {
      id: 'volt_fox', name: 'Volt Fox', th: 'จิ้งจอกสายฟ้า', icon: '⚡',
      rarity: 'rare', element: 'electric', bodyArchetype: 'canine',
      vocab: { word: 'thunder', meaning: 'ฟ้าร้อง', phonetic: '/ˈθʌn.dər/', sample: 'Thunder rumbles across the sky.' },
      colors: { primary: 0xfacc15, secondary: 0x0f172a, accent: 0x38bdf8, eye: 0x1e293b },
      pattern: 'lightning', voicePitch: 600, baseStats: { hp: 102, atk: 29, def: 18, spd: 32 },
      skills: ['quick_bite', 'spark_dash', 'iron_guard'], ultSkill: 'prism_thunder',
      evolutions: makeStages({ s1: 'Volt Fox', s2a: 'Storm Wolf', s2b: 'Spark Sage', s3a: 'Tempest Raiju', s3b: 'Astral Conduit', s4a: 'Thunder Sovereign', s4b: 'Plasma Archmage', evoItem: 'crystal', ultSkill: 'prism_thunder' })
    },
    cloud_alpaca: {
      id: 'cloud_alpaca', name: 'Cloud Alpaca', th: 'อัลปากาปุยเมฆ', icon: '☁️',
      rarity: 'rare', element: 'light', bodyArchetype: 'equine',
      vocab: { word: 'fluffy', meaning: 'ปุยนุ่มฟู', phonetic: '/ˈflʌf.i/', sample: 'A fluffy cloud floats in the sky.' },
      colors: { primary: 0xf8fafc, secondary: 0xbae6fd, accent: 0xfde047, eye: 0x0c4a6e },
      pattern: 'stars', voicePitch: 700, baseStats: { hp: 118, atk: 22, def: 26, spd: 24 },
      skills: ['star_ray', 'vine_whip', 'iron_guard'], ultSkill: 'celestial_arc',
      evolutions: makeStages({ s1: 'Cloud Alpaca', s2a: 'Sky Strider', s2b: 'Cumulus Sage', s3a: 'Storm Fleece', s3b: 'Aero Seraph', s4a: 'Nimbus King', s4b: 'Horizon Keeper', flyAt2: true, evoItem: 'sky_crown', ultSkill: 'celestial_arc' })
    },
    frost_owl: {
      id: 'frost_owl', name: 'Frost Owl', th: 'นกฮูกธารน้ำแข็ง', icon: '🦉',
      rarity: 'epic', element: 'water', bodyArchetype: 'avian',
      vocab: { word: 'glacier', meaning: 'ธารน้ำแข็ง', phonetic: '/ˈɡleɪ.ʃər/', sample: 'A glacier shines blue in the sun.' },
      colors: { primary: 0x7dd3fc, secondary: 0xf8fafc, accent: 0x0ea5e9, eye: 0x1e3a8a },
      pattern: 'frost', voicePitch: 460, baseStats: { hp: 112, atk: 28, def: 24, spd: 28 },
      skills: ['aqua_jet', 'star_ray', 'iron_guard'], ultSkill: 'glacial_aegis',
      evolutions: makeStages({ s1: 'Frost Owl', s2a: 'Blizzard Hawk', s2b: 'Winter Scholar', s3a: 'Cryo Valkyrie', s3b: 'Tundra Oracle', s4a: 'Subzero Monarch', s4b: 'Frost Wisdom', flyAt1: true, flyAt2: true, evoItem: 'fish_whale', ultSkill: 'glacial_aegis' })
    },
    unicorn: {
      id: 'unicorn', name: 'Star Unicorn', th: 'ยูนิคอร์นดวงดาว', icon: '🦄',
      rarity: 'epic', element: 'light', bodyArchetype: 'equine',
      vocab: { word: 'constellation', meaning: 'กลุ่มดาว', phonetic: '/ˌkɒn.stəˈleɪ.ʃən/', sample: 'We see a bright constellation at night.' },
      colors: { primary: 0xf8fafc, secondary: 0xf472b6, accent: 0xfde047, eye: 0x312e81 },
      pattern: 'stars', voicePitch: 690, baseStats: { hp: 116, atk: 27, def: 25, spd: 29 },
      skills: ['star_ray', 'vine_whip', 'iron_guard'], ultSkill: 'celestial_arc',
      evolutions: makeStages({ s1: 'Star Unicorn', s2a: 'Comet Pegasus', s2b: 'Lumina Steed', s3a: 'Nova Alicorn', s3b: 'Nebula Muse', s4a: 'Astral Paladin', s4b: 'Starlight Seraph', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'sky_crown', ultSkill: 'celestial_arc' })
    },
    mecha_raptor: {
      id: 'mecha_raptor', name: 'Mecha Raptor', th: 'แร็ปเตอร์ไซเบอร์', icon: '🤖',
      rarity: 'epic', element: 'electric', bodyArchetype: 'dino',
      vocab: { word: 'circuit', meaning: 'วงจรไฟฟ้า', phonetic: '/ˈsɜː.kɪt/', sample: 'Power flows through a circuit.' },
      colors: { primary: 0x334155, secondary: 0x38bdf8, accent: 0x22d3ee, eye: 0xf43f5e },
      pattern: 'lightning', voicePitch: 320, baseStats: { hp: 115, atk: 32, def: 23, spd: 31 },
      skills: ['spark_dash', 'shadow_pulse', 'iron_guard'], ultSkill: 'prism_thunder',
      evolutions: makeStages({ s1: 'Mecha Raptor', s2a: 'Turbo CyberRex', s2b: 'Quantum Drone', s3a: 'Overdrive Mech', s3b: 'Core Architect', s4a: 'Hyper OmegaRex', s4b: 'AI Prime', hornsAt1: true, evoItem: 'crystal', ultSkill: 'prism_thunder' })
    },
    dragon: {
      id: 'dragon', name: 'Golden Dragon', th: 'มังกรทองคำ', icon: '🐉',
      rarity: 'legendary', element: 'fire', bodyArchetype: 'dragon',
      vocab: { word: 'sovereign', meaning: 'ผู้ครองบัลลังก์', phonetic: '/ˈsɒv.rɪn/', sample: 'The golden dragon is sovereign of the sky.' },
      colors: { primary: 0xfacc15, secondary: 0xf97316, accent: 0xef4444, eye: 0x0f172a },
      pattern: 'scales', voicePitch: 250, baseStats: { hp: 126, atk: 33, def: 27, spd: 27 },
      skills: ['flame_claw', 'star_ray', 'iron_guard'], ultSkill: 'solar_nova',
      evolutions: makeStages({ s1: 'Golden Dragon', s2a: 'Crimson Drake', s2b: 'Aurelia Wyrm', s3a: 'Inferno Wyvern', s3b: 'Sunscale Elder', s4a: 'Emperor Bahamut', s4b: 'Radiant Sky Sovereign', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'solar_nova' })
    },
    shadow_griffin: {
      id: 'shadow_griffin', name: 'Shadow Griffin', th: 'กริฟฟอนเงาจันทรา', icon: '🦅',
      rarity: 'legendary', element: 'dark', bodyArchetype: 'avian',
      vocab: { word: 'eclipse', meaning: 'สุริยุปราคา', phonetic: '/ɪˈklɪps/', sample: 'During an eclipse the sky turns dark.' },
      colors: { primary: 0x4c1d95, secondary: 0x1e1b4b, accent: 0x22d3ee, eye: 0xfde047 },
      pattern: 'runes', voicePitch: 310, baseStats: { hp: 120, atk: 34, def: 24, spd: 32 },
      skills: ['shadow_pulse', 'spark_dash', 'iron_guard'], ultSkill: 'chrono_rift',
      evolutions: makeStages({ s1: 'Shadow Griffin', s2a: 'Night Talon', s2b: 'Umbra Seer', s3a: 'Void Sovereign', s3b: 'Moonlit Archon', s4a: 'Eclipse Warlord', s4b: 'Astral Shadow', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'chrono_rift' })
    },
    eclipse_kitsune: {
      id: 'eclipse_kitsune', name: 'Eclipse Kitsune', th: 'จิ้งจอกสุริยคราส', icon: '🌌',
      rarity: 'legendary', element: 'dark', bodyArchetype: 'canine', tailCount: 3, tailStyle: 'flame',
      vocab: { word: 'twilight', meaning: 'สนธยา', phonetic: '/ˈtwaɪ.laɪt/', sample: 'Stars appear during twilight.' },
      colors: { primary: 0x312e81, secondary: 0xc084fc, accent: 0xfde047, eye: 0x22d3ee },
      pattern: 'stars', voicePitch: 480, baseStats: { hp: 122, atk: 32, def: 26, spd: 33 },
      skills: ['shadow_pulse', 'star_ray', 'iron_guard'], ultSkill: 'chrono_rift',
      evolutions: makeStages({ s1: 'Eclipse Kitsune', s2a: 'Dusk Phantom', s2b: 'Lunar Shrine', s3a: 'Nightmare Tails', s3b: 'Celestial Fox', s4a: 'Void Inari', s4b: 'Umbra Empress', evoItem: 'boss_core', ultSkill: 'chrono_rift' })
    },
    celestial_phoenix: {
      id: 'celestial_phoenix', name: 'Celestial Phoenix', th: 'ฟีนิกซ์สุริยันนิรันดร์', icon: '🔥',
      rarity: 'mythical', element: 'light', bodyArchetype: 'avian',
      vocab: { word: 'eternity', meaning: 'ความเป็นนิรันดร์', phonetic: '/ɪˈtɜː.nə.ti/', sample: 'Its golden flame shines for eternity.' },
      colors: { primary: 0xec4899, secondary: 0xfde047, accent: 0xf97316, eye: 0xffffff },
      pattern: 'flames', voicePitch: 540, baseStats: { hp: 132, atk: 35, def: 28, spd: 33 },
      skills: ['flame_claw', 'star_ray', 'solar_nova'], ultSkill: 'celestial_arc',
      evolutions: makeStages({ s1: 'Celestial Phoenix', s2a: 'Radiant Falcon', s2b: 'Dawn Seraph', s3a: 'Supernova Bird', s3b: 'Eternal Luminary', s4a: 'Omega Phoenix', s4b: 'Archangel of Dawn', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'sky_crown', ultSkill: 'celestial_arc' })
    },

    // -------- 9 NARUTO TAILED BEASTS (BIJUU — ALL MYTHICAL!) --------
    bijuu_1_shukaku: {
      id: 'bijuu_1_shukaku', name: 'Shukaku (1-Tail)', th: 'ชูคาคุ (1 หาง)', icon: '🏜️',
      rarity: 'mythical', element: 'nature', bodyArchetype: 'canine', tailCount: 1, tailStyle: 'thick',
      vocab: { word: 'sandstorm', meaning: 'พายุทะเลทราย', phonetic: '/ˈsænd.stɔːrm/', sample: 'A giant sandstorm swirls across the desert.' },
      colors: { primary: 0xd6b98c, secondary: 0xfef3c7, accent: 0x1e293b, eye: 0xfacc15 },
      pattern: 'runes', voicePitch: 240, baseStats: { hp: 136, atk: 32, def: 32, spd: 26 },
      skills: ['sand_coffin', 'iron_guard', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Shukaku', s2a: 'Dune Shukaku', s2b: 'Seal Tanuki', s3a: 'Magnet Fortress', s3b: 'Desert Sage', s4a: 'Ichibi Awakened', s4b: 'Grand Kazekage Spirit', noAutoWings: true, evoItem: 'boss_core', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_2_matatabi: {
      id: 'bijuu_2_matatabi', name: 'Matatabi (2-Tails)', th: 'มาทาทาบิ (2 หาง)', icon: '🔵',
      rarity: 'mythical', element: 'fire', bodyArchetype: 'feline', tailCount: 2, tailStyle: 'flame',
      vocab: { word: 'inferno', meaning: 'ทะเลเพลิง', phonetic: '/ɪnˈfɜː.nəʊ/', sample: 'Blue flames burn like a bright inferno.' },
      colors: { primary: 0x2563eb, secondary: 0x0f172a, accent: 0x38bdf8, eye: 0xfacc15 },
      pattern: 'flames', voicePitch: 620, baseStats: { hp: 126, atk: 36, def: 26, spd: 36 },
      skills: ['flame_claw', 'spark_dash', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Matatabi', s2a: 'Blueflare Neko', s2b: 'Spirit Flame Cat', s3a: 'Azure Inferno', s3b: 'Celestial Bakeneko', s4a: 'Nibi Overdrive', s4b: 'Azure Flame Sage', noAutoWings: true, evoItem: 'crystal', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_3_isobu: {
      id: 'bijuu_3_isobu', name: 'Isobu (3-Tails)', th: 'อิโซบุ (3 หาง)', icon: '🐢',
      rarity: 'mythical', element: 'water', bodyArchetype: 'turtle', tailCount: 3, tailStyle: 'shell',
      vocab: { word: 'shell', meaning: 'กระดอง/เปลือก', phonetic: '/ʃel/', sample: 'The turtle hides inside its hard shell.' },
      colors: { primary: 0x475569, secondary: 0x334155, accent: 0xf43f5e, eye: 0xf43f5e },
      pattern: 'scales', voicePitch: 195, baseStats: { hp: 146, atk: 30, def: 36, spd: 22 },
      skills: ['aqua_jet', 'iron_guard', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Isobu', s2a: 'Spiked Isobu', s2b: 'Mist Guardian', s3a: 'Coral Juggernaut', s3b: 'Deep Mirror Shell', s4a: 'Sanbi Leviathan', s4b: 'Abyssal Mizukage', noAutoWings: true, evoItem: 'fish_whale', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_4_songoku: {
      id: 'bijuu_4_songoku', name: 'Son Goku (4-Tails)', th: 'ซุนโกคู (4 หาง)', icon: '🦍',
      rarity: 'mythical', element: 'fire', bodyArchetype: 'ape', tailCount: 4, tailStyle: 'flame',
      vocab: { word: 'magma', meaning: 'หินหนืด/แม็กม่า', phonetic: '/ˈmæɡ.mə/', sample: 'Hot magma glows inside the volcano.' },
      colors: { primary: 0xdc2626, secondary: 0x22c55e, accent: 0xf97316, eye: 0xfacc15 },
      pattern: 'flames', voicePitch: 175, baseStats: { hp: 138, atk: 38, def: 30, spd: 28 },
      skills: ['lava_fist', 'flame_claw', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Son Goku', s2a: 'Lava King Ape', s2b: 'Mountain Sage', s3a: 'Volcano Titan', s3b: 'Flower-Fruit Lord', s4a: 'Yonbi Great Sage', s4b: 'Equal of Heaven', noAutoWings: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_5_kokuo: {
      id: 'bijuu_5_kokuo', name: 'Kokuo (5-Tails)', th: 'โคคุโอ (5 หาง)', icon: '🐎',
      rarity: 'mythical', element: 'water', bodyArchetype: 'equine', tailCount: 5, tailStyle: 'normal',
      vocab: { word: 'steam', meaning: 'ไอน้ำร้อน', phonetic: '/stiːm/', sample: 'White steam rises from hot water.' },
      colors: { primary: 0xf8fafc, secondary: 0xe2e8f0, accent: 0xef4444, eye: 0x0ea5e9 },
      pattern: 'waves', voicePitch: 420, baseStats: { hp: 134, atk: 34, def: 30, spd: 34 },
      skills: ['aqua_jet', 'star_ray', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Kokuo', s2a: 'Vapor Charger', s2b: 'Boil Spirit', s3a: 'Unrivaled Steed', s3b: 'Steam Empress', s4a: 'Gobi Rampage', s4b: 'Pure Mist Sovereign', noAutoWings: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_6_saiken: {
      id: 'bijuu_6_saiken', name: 'Saiken (6-Tails)', th: 'ไซเคน (6 หาง)', icon: '💧',
      rarity: 'mythical', element: 'water', bodyArchetype: 'slug', tailCount: 6, tailStyle: 'thick',
      vocab: { word: 'bubble', meaning: 'ฟองอากาศ', phonetic: '/ˈbʌb.əl/', sample: 'Shiny soap bubbles float upward.' },
      colors: { primary: 0xf1f5f9, secondary: 0xcbd5e1, accent: 0x38bdf8, eye: 0x0f172a },
      pattern: 'waves', voicePitch: 360, baseStats: { hp: 148, atk: 31, def: 34, spd: 24 },
      skills: ['aqua_jet', 'vine_whip', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Saiken', s2a: 'Bubble Slime', s2b: 'Mist Alchemist', s3a: 'Starch Typhoon', s3b: 'Dew Oracle', s4a: 'Rokubi Sovereign', s4b: 'Eternal Bubble Sage', noAutoWings: true, evoItem: 'fish_whale', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_7_chomei: {
      id: 'bijuu_7_chomei', name: 'Chomei (7-Tails)', th: 'โชเม (7 หาง)', icon: '🪲',
      rarity: 'mythical', element: 'nature', bodyArchetype: 'beetle', tailCount: 1, tailStyle: 'wing6',
      vocab: { word: 'cocoon', meaning: 'รังไหม/ดักแด้', phonetic: '/kəˈkuːn/', sample: 'A beetle transforms inside a cocoon.' },
      colors: { primary: 0x0ea5e9, secondary: 0x1e3a8a, accent: 0xf97316, eye: 0xfef08a },
      pattern: 'scales', voicePitch: 520, baseStats: { hp: 130, atk: 34, def: 29, spd: 37 },
      skills: ['vine_whip', 'spark_dash', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Chomei', s2a: 'Armor Beetle', s2b: 'Gale Wing', s3a: 'Sky Horn Knight', s3b: 'Seven-Winged Sage', s4a: 'Nanabi Cyclone', s4b: 'Lucky Seven Lord', flyAt1: true, flyAt2: true, noAutoWings: true, evoItem: 'sky_crown', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_8_gyuki: {
      id: 'bijuu_8_gyuki', name: 'Gyuki (8-Tails)', th: 'กิวคิ (8 หาง)', icon: '🐙',
      rarity: 'mythical', element: 'dark', bodyArchetype: 'ox', tailCount: 8, tailStyle: 'tentacle',
      vocab: { word: 'tentacle', meaning: 'หนวดหมึก', phonetic: '/ˈten.tə.kəl/', sample: 'An octopus moves eight strong tentacles.' },
      colors: { primary: 0x9a3412, secondary: 0x451a03, accent: 0xfacc15, eye: 0xef4444 },
      pattern: 'stripes', voicePitch: 160, baseStats: { hp: 144, atk: 38, def: 32, spd: 28 },
      skills: ['shadow_pulse', 'iron_guard', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Gyuki', s2a: 'Ushi-Oni Bull', s2b: 'Ink Tactician', s3a: 'Kraken Horn', s3b: 'Rhyme Warrior', s4a: 'Hachibi Titan', s4b: 'Cloud Champion', noAutoWings: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'tailed_beast_bomb' })
    },
    bijuu_9_kurama: {
      id: 'bijuu_9_kurama', name: 'Kurama (9-Tails)', th: 'คุรามะ (9 หาง)', icon: '🦊',
      rarity: 'mythical', element: 'fire', bodyArchetype: 'canine', tailCount: 9, tailStyle: 'flame',
      vocab: { word: 'chakra', meaning: 'พลังจักระ', phonetic: '/ˈtʃæk.rə/', sample: 'Golden chakra shines around the nine-tailed fox.' },
      colors: { primary: 0xf97316, secondary: 0xfef08a, accent: 0xdc2626, eye: 0xef4444 },
      pattern: 'flames', voicePitch: 215, baseStats: { hp: 142, atk: 40, def: 30, spd: 36 },
      skills: ['flame_claw', 'shadow_pulse', 'tailed_beast_bomb'], ultSkill: 'tailed_beast_bomb',
      evolutions: makeStages({ s1: 'Kurama', s2a: 'Nine-Tail Cloak', s2b: 'Sage Kurama', s3a: 'Golden Link Mode', s3b: 'Yang Kurama', s4a: 'Baryon Kurama', s4b: 'Nine-Tail Sovereign', noAutoWings: true, evoItem: 'boss_core', ultSkill: 'tailed_beast_bomb' })
    },

    // -------- 3 SECRET TIER LEGENDS --------
    chrono_leviathan: {
      id: 'chrono_leviathan', name: 'Chrono Leviathan', th: 'มังกรกาลเวลาแห่งความลับ', icon: '🌌',
      rarity: 'secret', element: 'dark', bodyArchetype: 'dragon',
      vocab: { word: 'infinity', meaning: 'อนันต์ไร้ขีดจำกัด', phonetic: '/ɪnˈfɪn.ə.ti/', sample: 'Knowledge opens a world of infinity.' },
      colors: { primary: 0x06b6d4, secondary: 0x3b0764, accent: 0xf472b6, eye: 0xfef08a },
      pattern: 'galaxy', voicePitch: 180, baseStats: { hp: 142, atk: 38, def: 32, spd: 34 },
      skills: ['shadow_pulse', 'aqua_jet', 'chrono_rift'], ultSkill: 'chrono_rift',
      evolutions: makeStages({ s1: 'Chrono Leviathan', s2a: 'Rift Serpent', s2b: 'Starlight Weaver', s3a: 'Dimension Wyrm', s3b: 'Cosmic Sage', s4a: 'Infinity Dragon', s4b: 'Eternal Lexicon', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'chrono_rift' })
    },
    gojo_satoru: {
      id: 'gojo_satoru', name: 'Gojo Satoru', th: 'โกโจ ซาโตรุ (เนตรริคุกัน)', icon: '♾️',
      rarity: 'secret', element: 'light', bodyArchetype: 'sorcerer',
      vocab: { word: 'limitless', meaning: 'ไร้ขีดจำกัด', phonetic: '/ˈlɪm.ɪt.ləs/', sample: 'His limitless power bends all space.' },
      colors: { primary: 0x1e293b, secondary: 0xf8fafc, accent: 0x38bdf8, eye: 0x22d3ee },
      pattern: 'galaxy', voicePitch: 320, baseStats: { hp: 146, atk: 42, def: 34, spd: 38 },
      skills: ['infinity_blue', 'infinity_red', 'hollow_purple'], ultSkill: 'unlimited_void',
      evolutions: makeStages({ s1: 'Gojo Satoru', s2a: 'Blindfold Gojo', s2b: 'Six Eyes Gojo', s3a: 'Awakened Honored', s3b: 'Domain Master', s4a: 'Strongest Sorcerer', s4b: 'Unlimited Void', flyAt1: true, flyAt2: true, noAutoWings: true, evoItem: 'boss_core', ultSkill: 'unlimited_void' })
    },
    godzilla_2026: {
      id: 'godzilla_2026', name: 'Godzilla (2026)', th: 'ก๊อตซิล่า Minus Zero (2026)', icon: '🦖',
      rarity: 'secret', element: 'electric', bodyArchetype: 'kaiju',
      vocab: { word: 'colossal', meaning: 'มหึมา/ใหญ่ยักษ์', phonetic: '/kəˈlɒs.əl/', sample: 'A colossal kaiju rises from the sea.' },
      colors: { primary: 0x1f2937, secondary: 0x0f172a, accent: 0x38bdf8, eye: 0x22d3ee },
      pattern: 'scales', voicePitch: 110, baseStats: { hp: 160, atk: 44, def: 36, spd: 28 },
      skills: ['tail_whip_kaiju', 'spark_dash', 'atomic_heat_ray'], ultSkill: 'atomic_heat_ray',
      evolutions: makeStages({ s1: 'Godzilla (2026)', s2a: 'Minus Zero Heat', s2b: 'Glowing Fin Ver.', s3a: 'Hyper Atomic 2026', s3b: 'Ocean Sovereign', s4a: 'King of Kaiju', s4b: 'Zero Point Atomic', noAutoWings: true, evoItem: 'boss_core', ultSkill: 'atomic_heat_ray' })
    }
  };

  const EGG_CATALOG = {
    standard_egg: {
      id: 'standard_egg', name: 'Explorer Egg', th: 'ไข่นักสำรวจ', icon: '🥚', hex: 0x38bdf8,
      hatchDurationSec: 45, studyRequired: 2, costGold: 60,
      rates: { common: 50.0, uncommon: 26.0, rare: 13.0, epic: 6.5, legendary: 2.5, mythical: 1.5, secret: 0.5 }
    },
    zone_relic_egg: {
      id: 'zone_relic_egg', name: 'Zone Relic Egg', th: 'ไข่โบราณจาก 6 โซน', icon: '🏺', hex: 0xf59e0b,
      hatchDurationSec: 90, studyRequired: 3, costGold: 0,
      rates: { common: 28.0, uncommon: 26.0, rare: 22.0, epic: 14.0, legendary: 6.0, mythical: 3.2, secret: 0.8 }
    },
    boss_crystal_egg: {
      id: 'boss_crystal_egg', name: 'Boss Crystal Egg', th: 'ไข่คริสตัลบอส', icon: '🔮', hex: 0xa855f7,
      hatchDurationSec: 120, studyRequired: 4, costGold: 0,
      rates: { common: 0, uncommon: 12.0, rare: 30.0, epic: 30.0, legendary: 17.0, mythical: 8.5, secret: 2.5 }
    },
    bijuu_scroll_egg: {
      id: 'bijuu_scroll_egg', name: 'Tailed Beast Scroll Egg', th: 'ไข่คัมภีร์สัตว์หาง (ลุ้น 9 สัตว์หาง!)', icon: '📜', hex: 0xf97316,
      hatchDurationSec: 90, studyRequired: 3, costGold: 180,
      rates: { common: 0, uncommon: 0, rare: 20.0, epic: 28.0, legendary: 24.0, mythical: 24.0, secret: 4.0 }
    },
    english_scholar_egg: {
      id: 'english_scholar_egg', name: 'English Scholar Egg', th: 'ไข่ปราชญ์ภาษาอังกฤษ', icon: '📚', hex: 0xec4899,
      hatchDurationSec: 60, studyRequired: 5, costGold: 0,
      rates: { common: 0, uncommon: 0, rare: 34.0, epic: 34.0, legendary: 18.0, mythical: 10.5, secret: 3.5 }
    }
  };

  const EXCHANGE_RECIPES = [
    {
      id: 'craft_frost_owl', speciesId: 'frost_owl', title: '🦉 แลก Frost Owl (Epic)',
      desc: 'ใช้ฟืนจากป่า 2 ชิ้น + ปลาฉลาม 1 ตัว',
      costItems: [{ id: 'firewood', qty: 2 }, { id: 'fish_shark', qty: 1 }], costGold: 80
    },
    {
      id: 'craft_eclipse_kitsune', speciesId: 'eclipse_kitsune', title: '🌌 แลก Eclipse Kitsune (Legendary)',
      desc: 'ใช้ Boss Core 1 ชิ้น + Sky Crown 1 ชิ้น',
      costItems: [{ id: 'boss_core', qty: 1 }, { id: 'sky_crown', qty: 1 }], costGold: 120
    },
    {
      id: 'craft_shadow_griffin', speciesId: 'shadow_griffin', title: '🦅 แลก Shadow Griffin (Legendary)',
      desc: 'ใช้ Crystal Boss Core 2 ชิ้น',
      costItems: [{ id: 'boss_core', qty: 2 }], costGold: 150
    },
    {
      id: 'craft_kurama', speciesId: 'bijuu_9_kurama', title: '🦊 แลก Kurama 9-Tails (Mythical)',
      desc: 'ใช้ Boss Core 2 ชิ้น + Sky Crown 1 ชิ้น + 200 Gold',
      costItems: [{ id: 'boss_core', qty: 2 }, { id: 'sky_crown', qty: 1 }], costGold: 200
    },
    {
      id: 'craft_celestial_phoenix', speciesId: 'celestial_phoenix', title: '🔥 แลก Celestial Phoenix (Mythical)',
      desc: 'ใช้ Boss Core 3 ชิ้น + Sky Crown 2 ชิ้น + Chef Badge 2 ชิ้น',
      costItems: [{ id: 'boss_core', qty: 3 }, { id: 'sky_crown', qty: 2 }, { id: 'golden_burger_badge', qty: 2 }], costGold: 250
    },
    {
      id: 'secret_chrono_leviathan', speciesId: 'chrono_leviathan', title: '🌌 ปลดล็อก Chrono Leviathan (Secret)',
      desc: 'ผ่านครบ 6 โลก (WORLD_EXPLORER) + ออกเสียง 10 ครั้ง',
      requiresAchievement: 'WORLD_EXPLORER', requiresVoiceCrits: 10,
      costItems: [{ id: 'boss_core', qty: 3 }], costGold: 0
    },
    {
      id: 'secret_gojo_satoru', speciesId: 'gojo_satoru', title: '♾️ ปลดล็อก Gojo Satoru (Secret)',
      desc: 'ฝึกออกเสียงผ่านไมค์ครบ 8 ครั้ง + Boss Core 2 ชิ้น + 220 Gold',
      requiresVoiceCrits: 8,
      costItems: [{ id: 'boss_core', qty: 2 }], costGold: 220
    },
    {
      id: 'secret_godzilla_2026', speciesId: 'godzilla_2026', title: '🦖 ปลดล็อก Godzilla Minus Zero 2026 (Secret)',
      desc: 'ปราบบอสเกาะ Island (BOSS_SLAYER) + Boss Core 3 ชิ้น + 220 Gold',
      requiresAchievement: 'BOSS_SLAYER',
      costItems: [{ id: 'boss_core', qty: 3 }], costGold: 220
    }
  ];

  function getStageSpec(speciesId, stage, branchId) {
    const sp = SPECIES[speciesId] || SPECIES.dragon;
    const stNum = Math.max(1, Math.min(4, Number(stage) || 1));
    if (stNum === 1) return sp.evolutions[1];
    const br = branchId && sp.evolutions[stNum].branches[branchId]
      ? sp.evolutions[stNum].branches[branchId]
      : sp.evolutions[stNum].branches.striker;
    return br;
  }

  function computePetStats(pet) {
    const sp = SPECIES[pet.speciesId] || SPECIES.dragon;
    const rar = RARITIES[pet.rarity || sp.rarity] || RARITIES.common;
    const stSpec = getStageSpec(pet.speciesId, pet.stage, pet.branchId);
    const lv = Math.max(1, Number(pet.level) || 1);
    const lvGrowth = 1 + (lv - 1) * 0.075;
    const mult = rar.mult * (stSpec.statBonus || 1.0) * lvGrowth;
    return {
      hp:  Math.round(sp.baseStats.hp  * mult),
      atk: Math.round(sp.baseStats.atk * mult * (stSpec.atkBias || 1.0)),
      def: Math.round(sp.baseStats.def * mult * (stSpec.defBias || 1.0)),
      spd: Math.round(sp.baseStats.spd * mult * (stSpec.spdBias || 1.0))
    };
  }

  function xpRequiredForLevel(level) {
    const lv = Math.max(1, Number(level) || 1);
    return Math.round(60 + lv * 35 + lv * lv * 4);
  }

  function getSpeciesByRarity(rarityId) {
    return Object.values(SPECIES).filter((s) => s.rarity === rarityId);
  }

  B3D.Pets.Data = {
    RARITIES, ELEMENTS, SKILLS, SPECIES, EGG_CATALOG, EXCHANGE_RECIPES,
    getElementMultiplier, getStageSpec, computePetStats, xpRequiredForLevel, getSpeciesByRarity
  };
})();