/**
 * blox3d/pets/petData.js (Phase 4A Production)
 * Advanced Pet System Catalog:
 * - 7 Rarity Tiers (Common -> Secret) with Transparent Rates & Pity Rules
 * - 6-Element Advantage Matrix
 * - 12 Distinct Pet Species (including 4 Legacy-Compatible Starters)
 * - Digimon-Style 4-Stage Branching Evolution Trees & Visual Morph Specs
 * - Skills (including English-Unlocked Ultimate Skills), Eggs & Exchange Recipes
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  // ==================== 1. RARITY TIERS ====================
  const RARITIES = {
    common:    { id: 'common',    label: 'Common',    th: 'ทั่วไป',     rank: 1, mult: 1.00, hex: 0x94a3b8, css: '#94a3b8', badgeCls: 'bg-slate-600 text-white' },
    uncommon:  { id: 'uncommon',  label: 'Uncommon',  th: 'ไม่ธรรมดา', rank: 2, mult: 1.12, hex: 0x22c55e, css: '#22c55e', badgeCls: 'bg-emerald-600 text-white' },
    rare:      { id: 'rare',      label: 'Rare',      th: 'หายาก',     rank: 3, mult: 1.28, hex: 0x3b82f6, css: '#3b82f6', badgeCls: 'bg-sky-600 text-white' },
    epic:      { id: 'epic',      label: 'Epic',      th: 'มหากาพย์',   rank: 4, mult: 1.45, hex: 0xa855f7, css: '#a855f7', badgeCls: 'bg-purple-600 text-white' },
    legendary: { id: 'legendary', label: 'Legendary', th: 'ตำนาน',     rank: 5, mult: 1.68, hex: 0xf59e0b, css: '#f59e0b', badgeCls: 'bg-amber-500 text-slate-950' },
    mythical:  { id: 'mythical',  label: 'Mythical',  th: 'เทพนิยาย',   rank: 6, mult: 1.92, hex: 0xec4899, css: '#ec4899', badgeCls: 'bg-pink-500 text-white' },
    secret:    { id: 'secret',    label: 'Secret',    th: 'ความลับ',    rank: 7, mult: 2.15, hex: 0x22d3ee, css: '#22d3ee', badgeCls: 'bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-300 text-slate-950' }
  };

  // ==================== 2. ELEMENT SYSTEM & TYPE ADVANTAGE ====================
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

  // ==================== 3. PET SKILLS (NORMAL + ENGLISH-UNLOCKED ULTIMATES) ====================
  const SKILLS = {
    quick_bite:    { id: 'quick_bite',    name: 'Quick Bite',    th: 'กัดรวดเร็ว',       element: 'nature',   power: 28, cd: 0, effect: null,    vfx: 'slash',  phrase: 'Quick strike!' },
    flame_claw:    { id: 'flame_claw',    name: 'Flame Claw',    th: 'กรงเล็บเพลิง',     element: 'fire',     power: 36, cd: 1, effect: 'burn',  vfx: 'fire',   phrase: 'Flame claw!' },
    aqua_jet:      { id: 'aqua_jet',      name: 'Aqua Jet',      th: 'คลื่นพุ่งทะยาน',    element: 'water',    power: 35, cd: 1, effect: 'spdUp', vfx: 'water',  phrase: 'Aqua jet!' },
    vine_whip:     { id: 'vine_whip',     name: 'Vine Storm',    th: 'พายุเถาวัลย์',      element: 'nature',   power: 35, cd: 1, effect: 'heal',  vfx: 'nature', phrase: 'Vine storm!' },
    spark_dash:    { id: 'spark_dash',    name: 'Spark Dash',    th: 'สายฟ้าพุ่งชน',     element: 'electric', power: 37, cd: 1, effect: 'stun',  vfx: 'bolt',   phrase: 'Spark dash!' },
    star_ray:      { id: 'star_ray',      name: 'Star Ray',      th: 'ลำแสงดวงดาว',     element: 'light',    power: 38, cd: 1, effect: 'shield',vfx: 'light',  phrase: 'Star ray!' },
    shadow_pulse:  { id: 'shadow_pulse',  name: 'Shadow Pulse',  th: 'คลื่นเงาแห่งรัตติกาล', element: 'dark',   power: 38, cd: 1, effect: 'drain', vfx: 'dark',   phrase: 'Shadow pulse!' },
    iron_guard:    { id: 'iron_guard',    name: 'Iron Guard',    th: 'เกราะป้องกันแกร่ง', element: 'light',    power: 0,  cd: 2, effect: 'defUp', vfx: 'shield', phrase: 'Shield up!' },
    // English-Unlocked Ultimate Skills (ต้องปลดล็อกจากความสำเร็จด้านภาษาอังกฤษหรือ Stage 3-4)
    solar_nova:    { id: 'solar_nova',    name: 'Solar Supernova', th: 'ซูเปอร์โนวาเพลิงสุริยัน', element: 'fire',     power: 62, cd: 3, effect: 'burn',   vfx: 'nova',   phrase: 'Solar supernova!',   unlockReq: { voiceCrits: 5 } },
    prism_thunder: { id: 'prism_thunder', name: 'Prism Tempest',   th: 'พายุสายฟ้าสีรุ้ง',       element: 'electric', power: 60, cd: 3, effect: 'stun',   vfx: 'bolt',   phrase: 'Prism tempest!',     unlockReq: { wordsLearned: 15 } },
    glacial_aegis: { id: 'glacial_aegis', name: 'Glacial Aegis',   th: 'พายุน้ำแข็งนิรันดร์',     element: 'water',    power: 58, cd: 3, effect: 'shield', vfx: 'water',  phrase: 'Glacial aegis!',     unlockReq: { wordsLearned: 12 } },
    gaia_roar:     { id: 'gaia_roar',     name: 'Ancient Roar',    th: 'คำรามบรรพกาล',           element: 'nature',   power: 60, cd: 3, effect: 'heal',   vfx: 'nature', phrase: 'Ancient roar!',      unlockReq: { wordsLearned: 12 } },
    celestial_arc: { id: 'celestial_arc', name: 'Celestial Arc',   th: 'ลำแสงสวรรค์พิพากษา',      element: 'light',    power: 68, cd: 3, effect: 'heal',   vfx: 'nova',   phrase: 'Celestial light!',   unlockReq: { voiceCrits: 8 } },
    chrono_rift:   { id: 'chrono_rift',   name: 'Chrono Infinity', th: 'มิติเวลาไร้ขีดจำกัด',     element: 'dark',     power: 72, cd: 3, effect: 'drain',  vfx: 'dark',   phrase: 'Chrono infinity!',   unlockReq: { voiceCrits: 10, wordsLearned: 25 } }
  };

  // ==================== 4. EVOLUTION VISUAL MORPH PRESETS ====================
  function makeStages(cfg) {
    return {
      1: {
        stage: 1, tierName: 'Rookie', name: cfg.s1,
        scale: 0.92, canFly: Boolean(cfg.flyAt1),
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
            scale: 1.16, canFly: true, hasWings: true, wingSpan: 1.35,
            hasHorns: true, hasArmor: false, hasCrown: true, auraIntensity: 0.42,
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
            scale: 1.42, canFly: true, hasWings: true, wingSpan: 1.65,
            hasHorns: true, hasArmor: true, hasCrown: false, auraIntensity: 0.65,
            statBonus: 1.62, atkBias: 1.18, defBias: 1.02, spdBias: 1.12,
            req: { level: 18, trainingSessions: 6, itemId: cfg.evoItem || 'firewood' }
          },
          scholar: {
            branchId: 'scholar', name: cfg.s3b, title: 'ร่างอัลติเมทปราชญ์',
            scale: 1.40, canFly: true, hasWings: true, wingSpan: 1.75,
            hasHorns: true, hasArmor: true, hasCrown: true, auraIntensity: 0.75,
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
            scale: 1.68, canFly: true, hasWings: true, wingSpan: 2.1,
            hasHorns: true, hasArmor: true, hasCrown: true, auraIntensity: 1.0,
            statBonus: 2.05, atkBias: 1.24, defBias: 1.08, spdBias: 1.18,
            unlockSkill: cfg.ultSkill,
            req: { level: 30, voiceCrits: 8, itemId: 'boss_core' }
          },
          scholar: {
            branchId: 'scholar', name: cfg.s4b, title: 'เมก้าแสงแห่งปัญญา',
            scale: 1.65, canFly: true, hasWings: true, wingSpan: 2.2,
            hasHorns: true, hasArmor: true, hasCrown: true, auraIntensity: 1.0,
            statBonus: 2.10, atkBias: 1.16, defBias: 1.22, spdBias: 1.20,
            unlockSkill: cfg.ultSkill,
            req: { level: 30, wordsLearned: 30, voiceCrits: 10 }
          }
        }
      }
    };
  }

  // ==================== 5. 12 SPECIES CATALOG (ALL 7 RARITIES) ====================
  const SPECIES = {
    ember_pup: {
      id: 'ember_pup', name: 'Ember Pup', th: 'ลูกสุนัขเปลวไฟ', icon: '🦊',
      rarity: 'common', element: 'fire', bodyArchetype: 'canine',
      vocab: { word: 'spark', meaning: 'ประกายไฟ', phonetic: '/spɑːrk/', sample: 'A bright spark lights the dark.' },
      colors: { primary: 0xf97316, secondary: 0xfef08a, accent: 0xef4444, eye: 0x0f172a },
      pattern: 'flames', voicePitch: 520,
      baseStats: { hp: 96, atk: 24, def: 16, spd: 22 },
      skills: ['quick_bite', 'flame_claw', 'iron_guard'],
      ultSkill: 'solar_nova',
      evolutions: makeStages({ s1: 'Ember Pup', s2a: 'Blaze Hound', s2b: 'Lantern Fox', s3a: 'Inferno Fang', s3b: 'Solar Kitsune', s4a: 'Pyro Fenrir', s4b: 'Sunburst Sage', evoItem: 'firewood', ultSkill: 'solar_nova' })
    },
    leaf_kit: {
      id: 'leaf_kit', name: 'Leaf Sprout', th: 'ภูตใบไม้น้อย', icon: '🌱',
      rarity: 'common', element: 'nature', bodyArchetype: 'feline',
      vocab: { word: 'sprout', meaning: 'ต้นอ่อน', phonetic: '/spraʊt/', sample: 'Green leaves sprout after the rain.' },
      colors: { primary: 0x22c55e, secondary: 0xd9f99d, accent: 0x15803d, eye: 0x052e16 },
      pattern: 'leaves', voicePitch: 640,
      baseStats: { hp: 104, atk: 20, def: 20, spd: 20 },
      skills: ['quick_bite', 'vine_whip', 'iron_guard'],
      ultSkill: 'gaia_roar',
      evolutions: makeStages({ s1: 'Leaf Sprout', s2a: 'Thorn Lynx', s2b: 'Bloom Spirit', s3a: 'Forest Stalker', s3b: 'Emerald Dryad', s4a: 'Verdant King', s4b: 'World Tree Guardian', evoItem: 'mushroom', ultSkill: 'gaia_roar' })
    },
    bubble_fin: {
      id: 'bubble_fin', name: 'Bubble Fin', th: 'โลมาฟองคลื่น', icon: '🐬',
      rarity: 'uncommon', element: 'water', bodyArchetype: 'aquatic',
      vocab: { word: 'ripple', meaning: 'ระลอกคลื่น', phonetic: '/ˈrɪp.əl/', sample: 'A gentle ripple crosses the ocean.' },
      colors: { primary: 0x38bdf8, secondary: 0xe0f2fe, accent: 0x0284c7, eye: 0x0f172a },
      pattern: 'waves', voicePitch: 720,
      baseStats: { hp: 108, atk: 23, def: 21, spd: 25 },
      skills: ['quick_bite', 'aqua_jet', 'iron_guard'],
      ultSkill: 'glacial_aegis',
      evolutions: makeStages({ s1: 'Bubble Fin', s2a: 'Tide Shark', s2b: 'Coral Spirit', s3a: 'Tsunami Fin', s3b: 'Siren Tide', s4a: 'Abyssal Admiral', s4b: 'Oceanic Oracle', flyAt2: true, evoItem: 'fish_turtle', ultSkill: 'glacial_aegis' })
    },
    dino: {
      id: 'dino', name: 'T-Rex Dino', th: 'ไดโนเสาร์ทีเร็กซ์', icon: '🦖',
      rarity: 'uncommon', element: 'nature', bodyArchetype: 'dino',
      vocab: { word: 'roar', meaning: 'เสียงคำราม', phonetic: '/rɔːr/', sample: 'The mighty dinosaur lets out a roar.' },
      colors: { primary: 0x16a34a, secondary: 0xfef08a, accent: 0xfacc15, eye: 0x0f172a },
      pattern: 'stripes', voicePitch: 210,
      baseStats: { hp: 118, atk: 27, def: 22, spd: 18 },
      skills: ['quick_bite', 'vine_whip', 'iron_guard'],
      ultSkill: 'gaia_roar',
      evolutions: makeStages({ s1: 'T-Rex Dino', s2a: 'Raptor Rex', s2b: 'Fossil Scholar', s3a: 'Mecha Tyrant', s3b: 'Ancient Titan', s4a: 'Apex GigaRex', s4b: 'Primeval Emperor', hornsAt1: true, evoItem: 'firewood', ultSkill: 'gaia_roar' })
    },
    cat: {
      id: 'cat', name: 'Rainbow Cat', th: 'แมวสายรุ้ง', icon: '🐱',
      rarity: 'rare', element: 'electric', bodyArchetype: 'feline',
      vocab: { word: 'prism', meaning: 'ปริซึมสีรุ้ง', phonetic: '/ˈprɪz.əm/', sample: 'Light passes through a crystal prism.' },
      colors: { primary: 0xf472b6, secondary: 0x38bdf8, accent: 0xfacc15, eye: 0x0f172a },
      pattern: 'rainbow', voicePitch: 780,
      baseStats: { hp: 105, atk: 26, def: 19, spd: 30 },
      skills: ['quick_bite', 'spark_dash', 'star_ray'],
      ultSkill: 'prism_thunder',
      evolutions: makeStages({ s1: 'Rainbow Cat', s2a: 'Neon Tiger', s2b: 'Prism Neko', s3a: 'Cyber Panther', s3b: 'Aurora Sphinx', s4a: 'Hyper Volt Tiger', s4b: 'Spectrum Empress', flyAt2: true, evoItem: 'crystal', ultSkill: 'prism_thunder' })
    },
    volt_fox: {
      id: 'volt_fox', name: 'Volt Fox', th: 'จิ้งจอกสายฟ้า', icon: '⚡',
      rarity: 'rare', element: 'electric', bodyArchetype: 'canine',
      vocab: { word: 'thunder', meaning: 'ฟ้าร้อง', phonetic: '/ˈθʌn.dər/', sample: 'Thunder rumbles across the sky.' },
      colors: { primary: 0xfacc15, secondary: 0x0f172a, accent: 0x38bdf8, eye: 0x1e293b },
      pattern: 'lightning', voicePitch: 600,
      baseStats: { hp: 102, atk: 29, def: 18, spd: 32 },
      skills: ['quick_bite', 'spark_dash', 'iron_guard'],
      ultSkill: 'prism_thunder',
      evolutions: makeStages({ s1: 'Volt Fox', s2a: 'Storm Wolf', s2b: 'Spark Sage', s3a: 'Tempest Raiju', s3b: 'Astral Conduit', s4a: 'Thunder Sovereign', s4b: 'Plasma Archmage', evoItem: 'crystal', ultSkill: 'prism_thunder' })
    },
    frost_owl: {
      id: 'frost_owl', name: 'Frost Owl', th: 'นกฮูกธารน้ำแข็ง', icon: '🦉',
      rarity: 'epic', element: 'water', bodyArchetype: 'avian',
      vocab: { word: 'glacier', meaning: 'ธารน้ำแข็ง', phonetic: '/ˈɡleɪ.ʃər/', sample: 'A glacier shines blue in the sun.' },
      colors: { primary: 0x7dd3fc, secondary: 0xf8fafc, accent: 0x0ea5e9, eye: 0x1e3a8a },
      pattern: 'frost', voicePitch: 460,
      baseStats: { hp: 112, atk: 28, def: 24, spd: 28 },
      skills: ['aqua_jet', 'star_ray', 'iron_guard'],
      ultSkill: 'glacial_aegis',
      evolutions: makeStages({ s1: 'Frost Owl', s2a: 'Blizzard Hawk', s2b: 'Winter Scholar', s3a: 'Cryo Valkyrie', s3b: 'Tundra Oracle', s4a: 'Subzero Monarch', s4b: 'Frost Wisdom', flyAt1: true, flyAt2: true, evoItem: 'fish_whale', ultSkill: 'glacial_aegis' })
    },
    unicorn: {
      id: 'unicorn', name: 'Star Unicorn', th: 'ยูนิคอร์นดวงดาว', icon: '🦄',
      rarity: 'epic', element: 'light', bodyArchetype: 'equine',
      vocab: { word: 'constellation', meaning: 'กลุ่มดาว', phonetic: '/ˌkɒn.stəˈleɪ.ʃən/', sample: 'We see a bright constellation at night.' },
      colors: { primary: 0xf8fafc, secondary: 0xf472b6, accent: 0xfde047, eye: 0x312e81 },
      pattern: 'stars', voicePitch: 690,
      baseStats: { hp: 116, atk: 27, def: 25, spd: 29 },
      skills: ['star_ray', 'vine_whip', 'iron_guard'],
      ultSkill: 'celestial_arc',
      evolutions: makeStages({ s1: 'Star Unicorn', s2a: 'Comet Pegasus', s2b: 'Lumina Steed', s3a: 'Nova Alicorn', s3b: 'Nebula Muse', s4a: 'Astral Paladin', s4b: 'Starlight Seraph', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'sky_crown', ultSkill: 'celestial_arc' })
    },
    dragon: {
      id: 'dragon', name: 'Golden Dragon', th: 'มังกรทองคำ', icon: '🐉',
      rarity: 'legendary', element: 'fire', bodyArchetype: 'dragon',
      vocab: { word: 'sovereign', meaning: 'ผู้ครองบัลลังก์', phonetic: '/ˈsɒv.rɪn/', sample: 'The golden dragon is sovereign of the sky.' },
      colors: { primary: 0xfacc15, secondary: 0xf97316, accent: 0xef4444, eye: 0x0f172a },
      pattern: 'scales', voicePitch: 250,
      baseStats: { hp: 126, atk: 33, def: 27, spd: 27 },
      skills: ['flame_claw', 'star_ray', 'iron_guard'],
      ultSkill: 'solar_nova',
      evolutions: makeStages({ s1: 'Golden Dragon', s2a: 'Crimson Drake', s2b: 'Aurelia Wyrm', s3a: 'Inferno Wyvern', s3b: 'Sunscale Elder', s4a: 'Emperor Bahamut', s4b: 'Radiant Sky Sovereign', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'solar_nova' })
    },
    shadow_griffin: {
      id: 'shadow_griffin', name: 'Shadow Griffin', th: 'กริฟฟอนเงาจันทรา', icon: '🦅',
      rarity: 'legendary', element: 'dark', bodyArchetype: 'avian',
      vocab: { word: 'eclipse', meaning: 'สุริยุปราคา', phonetic: '/ɪˈklɪps/', sample: 'During an eclipse the sky turns dark.' },
      colors: { primary: 0x4c1d95, secondary: 0x1e1b4b, accent: 0x22d3ee, eye: 0xfde047 },
      pattern: 'runes', voicePitch: 310,
      baseStats: { hp: 120, atk: 34, def: 24, spd: 32 },
      skills: ['shadow_pulse', 'spark_dash', 'iron_guard'],
      ultSkill: 'chrono_rift',
      evolutions: makeStages({ s1: 'Shadow Griffin', s2a: 'Night Talon', s2b: 'Umbra Seer', s3a: 'Void Sovereign', s3b: 'Moonlit Archon', s4a: 'Eclipse Warlord', s4b: 'Astral Shadow', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'chrono_rift' })
    },
    celestial_phoenix: {
      id: 'celestial_phoenix', name: 'Celestial Phoenix', th: 'ฟีนิกซ์สุริยันนิรันดร์', icon: '🔥',
      rarity: 'mythical', element: 'light', bodyArchetype: 'avian',
      vocab: { word: 'eternity', meaning: 'ความเป็นนิรันดร์', phonetic: '/ɪˈtɜː.nə.ti/', sample: 'Its golden flame shines for eternity.' },
      colors: { primary: 0xec4899, secondary: 0xfde047, accent: 0xf97316, eye: 0xffffff },
      pattern: 'flames', voicePitch: 540,
      baseStats: { hp: 132, atk: 35, def: 28, spd: 33 },
      skills: ['flame_claw', 'star_ray', 'solar_nova'],
      ultSkill: 'celestial_arc',
      evolutions: makeStages({ s1: 'Celestial Phoenix', s2a: 'Radiant Falcon', s2b: 'Dawn Seraph', s3a: 'Supernova Bird', s3b: 'Eternal Luminary', s4a: 'Omega Phoenix', s4b: 'Archangel of Dawn', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'sky_crown', ultSkill: 'celestial_arc' })
    },
    chrono_leviathan: {
      id: 'chrono_leviathan', name: 'Chrono Leviathan', th: 'มังกรกาลเวลาแห่งความลับ', icon: '🌌',
      rarity: 'secret', element: 'dark', bodyArchetype: 'dragon',
      vocab: { word: 'infinity', meaning: 'อนันต์ไร้ขีดจำกัด', phonetic: '/ɪnˈfɪn.ə.ti/', sample: 'Knowledge opens a world of infinity.' },
      colors: { primary: 0x06b6d4, secondary: 0x3b0764, accent: 0xf472b6, eye: 0xfef08a },
      pattern: 'galaxy', voicePitch: 180,
      baseStats: { hp: 142, atk: 38, def: 32, spd: 34 },
      skills: ['shadow_pulse', 'aqua_jet', 'chrono_rift'],
      ultSkill: 'chrono_rift',
      evolutions: makeStages({ s1: 'Chrono Leviathan', s2a: 'Rift Serpent', s2b: 'Starlight Weaver', s3a: 'Dimension Wyrm', s3b: 'Cosmic Sage', s4a: 'Infinity Dragon', s4b: 'Eternal Lexicon', flyAt1: true, flyAt2: true, hornsAt1: true, evoItem: 'boss_core', ultSkill: 'chrono_rift' })
    }
  };

  // ==================== 6. TRANSPARENT EGG CATALOG (NO PAY-TO-WIN) ====================
  const EGG_CATALOG = {
    standard_egg: {
      id: 'standard_egg',
      name: 'Explorer Egg',
      th: 'ไข่นักสำรวจ',
      icon: '🥚',
      hex: 0x38bdf8,
      hatchDurationSec: 45,
      studyRequired: 2,
      costGold: 60,
      rates: { common: 52.0, uncommon: 26.0, rare: 13.0, epic: 6.0, legendary: 2.2, mythical: 0.65, secret: 0.15 }
    },
    zone_relic_egg: {
      id: 'zone_relic_egg',
      name: 'Zone Relic Egg',
      th: 'ไข่โบราณจาก 6 โซน',
      icon: '🏺',
      hex: 0xf59e0b,
      hatchDurationSec: 90,
      studyRequired: 3,
      costGold: 0, // ได้จากภารกิจ Desert / Forest / Obby / Pier
      rates: { common: 30.0, uncommon: 28.0, rare: 22.0, epic: 13.0, legendary: 5.0, mythical: 1.65, secret: 0.35 }
    },
    boss_crystal_egg: {
      id: 'boss_crystal_egg',
      name: 'Boss Crystal Egg',
      th: 'ไข่คริสตัลบอส (Boss Drop)',
      icon: '🔮',
      hex: 0xa855f7,
      hatchDurationSec: 120,
      studyRequired: 4,
      costGold: 0, // ได้จากการปราบบอส Island
      rates: { common: 0, uncommon: 15.0, rare: 35.0, epic: 30.0, legendary: 15.0, mythical: 4.0, secret: 1.0 }
    },
    english_scholar_egg: {
      id: 'english_scholar_egg',
      name: 'English Scholar Egg',
      th: 'ไข่ปราชญ์ภาษาอังกฤษ',
      icon: '📚',
      hex: 0xec4899,
      hatchDurationSec: 60,
      studyRequired: 5,
      costGold: 0, // ได้จาก Limited Quest / ความสำเร็จด้านภาษาอังกฤษ
      rates: { common: 0, uncommon: 0, rare: 38.0, epic: 38.0, legendary: 17.0, mythical: 5.5, secret: 1.5 }
    }
  };

  // ==================== 7. GUARANTEED ITEM EXCHANGE & MILESTONE RECIPES ====================
  const EXCHANGE_RECIPES = [
    {
      id: 'craft_frost_owl',
      speciesId: 'frost_owl',
      title: '🦉 แลก Frost Owl (Epic)',
      desc: 'ใช้หีบสมบัติ/ปลาจากท่าเรือและไอเทมป่า',
      costItems: [{ id: 'firewood', qty: 2 }, { id: 'fish_shark', qty: 1 }],
      costGold: 80
    },
    {
      id: 'craft_shadow_griffin',
      speciesId: 'shadow_griffin',
      title: '🦅 แลก Shadow Griffin (Legendary)',
      desc: 'ใช้ Crystal Boss Core จากการปราบบอส 2 ชิ้น',
      costItems: [{ id: 'boss_core', qty: 2 }],
      costGold: 150
    },
    {
      id: 'craft_celestial_phoenix',
      speciesId: 'celestial_phoenix',
      title: '🔥 แลก Celestial Phoenix (Mythical)',
      desc: 'ใช้ Boss Core 3 ชิ้น + Sky Crown 2 ชิ้น + Chef Badge 2 ชิ้น',
      costItems: [{ id: 'boss_core', qty: 3 }, { id: 'sky_crown', qty: 2 }, { id: 'golden_burger_badge', qty: 2 }],
      costGold: 250
    },
    {
      id: 'secret_chrono_leviathan',
      speciesId: 'chrono_leviathan',
      title: '🌌 ปลดล็อก Chrono Leviathan (Secret)',
      desc: 'ผ่านครบทั้ง 6 โลก (Achievement WORLD_EXPLORER) + ฝึกออกเสียงสำเร็จ 10 ครั้ง',
      requiresAchievement: 'WORLD_EXPLORER',
      requiresVoiceCrits: 10,
      costItems: [{ id: 'boss_core', qty: 3 }],
      costGold: 0
    }
  ];

  // ==================== 8. HELPER FUNCTIONS ====================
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
      hp: Math.round(sp.baseStats.hp * mult),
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
    RARITIES,
    ELEMENTS,
    SKILLS,
    SPECIES,
    EGG_CATALOG,
    EXCHANGE_RECIPES,
    getElementMultiplier,
    getStageSpec,
    computePetStats,
    xpRequiredForLevel,
    getSpeciesByRarity
  };
})();