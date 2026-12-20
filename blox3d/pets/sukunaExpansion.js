/**
 * blox3d/pets/sukunaExpansion.js (v13.2 — Ryomen Sukuna & Gojo Satoru Complete Skill Pack)
 * Safely extends B3D.Pets.Data right after petData.js loads:
 *   - Registers Species #29: Ryomen Sukuna (sukuna_king — Secret / Dark)
 *   - Registers all 4 Gojo Satoru techniques & all 4 Ryomen Sukuna techniques (usable from Lv.1!)
 *   - Adds Sukuna to Bijuu Scroll Egg (and any egg containing Gojo) + Exchange Recipes automatically
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};
  const D = B3D.Pets.Data;
  if (!D || !D.SPECIES || !D.SKILLS) return;

  // 1. Register / Upgrade all 4 Gojo Satoru & 4 Ryomen Sukuna Skills
  Object.assign(D.SKILLS, {
    // Gojo Satoru
    infinity_blue:     { id: 'infinity_blue',     name: 'Lapse: Blue',       th: 'ไสยเวทหมุนตาม: อาโอะ',           element: 'water', power: 44, cd: 0, effect: null,   vfx: 'blue_orb',      phrase: 'Cursed technique lapse: Blue!' },
    infinity_red:      { id: 'infinity_red',      name: 'Reversal: Red',     th: 'ไสยเวทหมุนทวน: อากะ',            element: 'fire',  power: 52, cd: 1, effect: 'burn', vfx: 'red_orb',       phrase: 'Cursed technique reversal: Red!' },
    hollow_purple:     { id: 'hollow_purple',     name: 'Hollow Purple',     th: 'ไสยเวทไร้สภาพ: มุราซากิ',         element: 'dark',  power: 68, cd: 2, effect: null,   vfx: 'purple_orb',    phrase: 'Hollow technique: Purple!' },
    unlimited_void:    { id: 'unlimited_void',    name: 'Unlimited Void',    th: 'กางอาณาเขต: พรมแดนไร้ขอบเขต',     element: 'light', power: 80, cd: 3, effect: 'stun', vfx: 'domain_void',   phrase: 'Domain expansion! Unlimited void!' },

    // Ryomen Sukuna
    sukuna_dismantle:  { id: 'sukuna_dismantle',  name: 'Dismantle',         th: 'ไค: คมมีดล่องหน',                element: 'dark',  power: 45, cd: 0, effect: null,   vfx: 'sukuna_slash',  phrase: 'Dismantle! Invisible slash!' },
    sukuna_cleave:     { id: 'sukuna_cleave',     name: 'Cleave',            th: 'ฮาจิ: สับละเอียด',               element: 'dark',  power: 55, cd: 1, effect: 'burn', vfx: 'sukuna_cleave', phrase: 'Cleave! Slice everything!' },
    sukuna_fuga:       { id: 'sukuna_fuga',       name: 'Fuga: Flame Arrow', th: 'ฟูกะ: ศรเพลิงเทวะ',              element: 'fire',  power: 72, cd: 2, effect: 'burn', vfx: 'sukuna_fuga',   phrase: 'Open! Divine flame arrow!' },
    malevolent_shrine: { id: 'malevolent_shrine', name: 'Malevolent Shrine', th: 'กางอาณาเขต: อารามสงฆ์ซ่อนมาร',    element: 'dark',  power: 84, cd: 3, effect: 'stun', vfx: 'domain_shrine', phrase: 'Domain expansion! Malevolent Shrine!' }
  });

  // 2. Ensure Gojo Satoru has all 4 techniques from Stage 1
  if (D.SPECIES.gojo_satoru) {
    D.SPECIES.gojo_satoru.skills = ['infinity_blue', 'infinity_red', 'hollow_purple', 'unlimited_void'];
    D.SPECIES.gojo_satoru.ultSkill = 'unlimited_void';
  }

  // 3. Register Ryomen Sukuna (clone Gojo's exact schema for 100% compatibility with petData/petManager/petUI)
  if (!D.SPECIES.sukuna_king) {
    const baseTpl = D.SPECIES.gojo_satoru || D.SPECIES.dragon || Object.values(D.SPECIES)[0] || {};
    const sukuna = JSON.parse(JSON.stringify(baseTpl));

    sukuna.id = 'sukuna_king';
    sukuna.name = 'Ryomen Sukuna';
    sukuna.th = 'เรียวเมน สุคุนะ (ราชาคำสาป)';
    if ('thName' in sukuna) sukuna.thName = 'เรียวเมน สุคุนะ';
    sukuna.icon = '⛩️';
    sukuna.rarity = 'secret';
    sukuna.element = 'dark';
    sukuna.bodyArchetype = 'curse_king';
    sukuna.pattern = 'runes';
    sukuna.voicePitch = 185;
    sukuna.colors = { primary: 0x1e1b2e, secondary: 0xf8fafc, accent: 0xdc2626, eye: 0xef4444 };
    if (sukuna.baseStats) sukuna.baseStats = { hp: 150, atk: 45, def: 33, spd: 37 };
    if (sukuna.base) sukuna.base = { hp: 150, atk: 45, def: 33, spd: 37 };
    sukuna.skills = ['sukuna_dismantle', 'sukuna_cleave', 'sukuna_fuga', 'malevolent_shrine'];
    sukuna.ultSkill = 'malevolent_shrine';
    sukuna.vocab = {
      word: 'shrine',
      meaning: 'ศาลเจ้า / อาราม',
      ipa: '/ʃraɪn/',
      sentence: 'The King of Curses opened Malevolent Shrine!'
    };
    if ('desc' in sukuna) {
      sukuna.desc = 'ราชาคำสาปในตำนาน ใช้คมมีดไค-ฮาจิ ศรเพลิงฟูกะ และกางอาณาเขตอารามสงฆ์ซ่อนมาร!';
    }
    if (Array.isArray(sukuna.stageNames)) {
      sukuna.stageNames = ['Sukuna Vessel', 'Shibuya Sukuna', 'Heian Sukuna', 'King of Curses'];
    }
    if (sukuna.stages && typeof sukuna.stages === 'object') {
      const names = ['Sukuna Vessel', 'Shibuya Sukuna', 'Heian King Sukuna', 'Cursed Emperor Sukuna'];
      if (Array.isArray(sukuna.stages)) {
        sukuna.stages.forEach((st, idx) => { if (st && st.name) st.name = names[idx] || st.name; });
      } else {
        Object.keys(sukuna.stages).forEach((k, idx) => {
          if (sukuna.stages[k] && sukuna.stages[k].name) sukuna.stages[k].name = names[idx] || sukuna.stages[k].name;
        });
      }
    }

    D.SPECIES.sukuna_king = sukuna;
  }

  // 4. Add Sukuna to any Egg pool that already contains Gojo Satoru (e.g., bijuu_scroll_egg)
  function injectIntoPool(obj) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      if (obj.indexOf('gojo_satoru') !== -1 && obj.indexOf('sukuna_king') === -1) {
        obj.push('sukuna_king');
      }
      obj.forEach((item) => {
        if (item && typeof item === 'object') injectIntoPool(item);
      });
      return;
    }
    Object.keys(obj).forEach((k) => injectIntoPool(obj[k]));
  }
  if (D.EGGS) injectIntoPool(D.EGGS);

  // 5. Clone Gojo's Exchange Recipe (if present) so players can also craft/unlock Sukuna directly!
  if (Array.isArray(D.EXCHANGE_RECIPES) && !D.EXCHANGE_RECIPES.some((r) => r && r.speciesId === 'sukuna_king')) {
    const gojoRec = D.EXCHANGE_RECIPES.find((r) => r && r.speciesId === 'gojo_satoru') || D.EXCHANGE_RECIPES[D.EXCHANGE_RECIPES.length - 1];
    if (gojoRec) {
      const sukRec = JSON.parse(JSON.stringify(gojoRec));
      sukRec.id = 'exchange_sukuna_king';
      sukRec.speciesId = 'sukuna_king';
      if (sukRec.name) sukRec.name = 'ปลดล็อก Ryomen Sukuna (Secret)';
      if (sukRec.title) sukRec.title = 'ปลดล็อก Ryomen Sukuna (Secret)';
      if (sukRec.label) sukRec.label = '⛩️ แลก Ryomen Sukuna (Secret)';
      if (sukRec.desc) sukRec.desc = 'ราชาคำสาปแห่งไสยเวท — กางอาณาเขตอารามสงฆ์ซ่อนมาร & ศรเพลิงฟูกะ!';
      D.EXCHANGE_RECIPES.push(sukRec);
    }
  }
})();
