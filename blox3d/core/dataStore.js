/**
 * blox3d/core/dataStore.js
 * Central Player Data Store + v9->v10 Migration + Idempotent RewardGuard
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});

  // เมทาดาทาของ Hub และทั้ง 6 โซนอิสระ (ใช้ร่วมกันทั้ง Plaza, TeleportManager และ HUD)
  B3D.ZONE_META = {
    plaza: {
      id: 'plaza',
      isHub: true,
      name: 'Blox Plaza',
      thName: 'ลานกลาง Blox Plaza (Main Hub)',
      icon: '🏠',
      color: 0x38bdf8,
      desc: 'ศูนย์กลางหลัก รวมบ้าน, Pet Barn, แท่นฟักไข่, ซูเปอร์คาร์ และประตูวาร์ปทั้ง 6 โซน'
    },
    forest: {
      id: 'forest',
      isHub: false,
      name: 'Forest 99 Nights',
      thName: 'ป่า 99 คืน',
      icon: '🏕️',
      color: 0x22c55e,
      portalPos: [-20, 0.25, -18],
      desc: 'ตามหาไอเทมคำศัพท์ในป่ามืด เติมกองไฟเอาชีวิตรอดและหลบเงาราตรี'
    },
    desert: {
      id: 'desert',
      isHub: false,
      name: 'Egg Desert',
      thName: 'ลานขโมยไข่',
      icon: '🥚',
      color: 0xfbbf24,
      portalPos: [20, 0.25, -18],
      desc: 'ขโมยไข่คำศัพท์ หลบผู้คุมทะเลทราย แล้วนำกลับมาฟักที่แท่นใน Blox Plaza'
    },
    island: {
      id: 'island',
      isHub: false,
      name: 'Boss Island',
      thName: 'เกาะบอส 3D',
      icon: '🍉',
      color: 0xa855f7,
      portalPos: [-26, 0.25, 2],
      desc: 'ดวลบอสคริสตัลด้วยพลังผลไม้และการออกเสียง Voice Crit x2'
    },
    cafe: {
      id: 'cafe',
      isHub: false,
      name: 'Blox Cafe 3D',
      thName: 'คาเฟ่ 3D',
      icon: '🍔',
      color: 0xf472b6,
      portalPos: [26, 0.25, 2],
      desc: 'รับออเดอร์ภาษาอังกฤษ หยิบอาหาร 3D เสิร์ฟลูกค้าให้ครบกะ'
    },
    obby: {
      id: 'obby',
      isHub: false,
      name: 'Sky Obby Tower',
      thName: 'หอคอย Obby 3D',
      icon: '🌈',
      color: 0x6366f1,
      portalPos: [-20, 0.25, 20],
      desc: 'กระโดดพิชิตหอคอยคำศัพท์ 8 ชั้น ปลดล็อก Checkpoint สู่หีบสมบัติ'
    },
    pier: {
      id: 'pier',
      isHub: false,
      name: 'Harbor Fishing Pier',
      thName: 'ท่าเรือตกปลา 3D',
      icon: '🎣',
      color: 0x06b6d4,
      portalPos: [20, 0.25, 20],
      desc: 'เหวี่ยงเบ็ดตกสัตว์ทะเล 3D ตอบคำศัพท์สะสมคอลเลกชัน'
    }
  };

  const ACHIEVEMENT_RULES = [
    { id: 'FIRST_NIGHT', label: '🔥 ผู้พิชิตคืนแรก', check: (d) => d.zoneProgress.forest.nightNum >= 2 },
    { id: 'EGG_HUNTER', label: '🥚 นักฟักไข่มือโปร', check: (d) => d.zoneProgress.desert.eggsHatched >= 1 },
    { id: 'BOSS_SLAYER', label: '⚔️ ผู้ปราบบอสคริสตัล', check: (d) => d.zoneProgress.island.bossesDefeated >= 1 },
    { id: 'MASTER_CHEF', label: '🍔 เชฟ Blox Cafe', check: (d) => d.zoneProgress.cafe.cafeServed >= 3 },
    { id: 'SKY_CONQUEROR', label: '🌈 ผู้พิชิตหอคอย Obby', check: (d) => d.zoneProgress.obby.obbyWins >= 1 },
    { id: 'OCEAN_ANGLER', label: '🎣 นักตกปลาแห่งท่าเรือ', check: (d) => d.zoneProgress.pier.fishCaught >= 3 },
    { id: 'WORLD_EXPLORER', label: '🌍 นักสำรวจครบ 6 โลก', check: (d) => ['forest', 'desert', 'island', 'cafe', 'obby', 'pier'].every((z) => d.zoneProgress[z].clears >= 1) }
  ];

  const inFlightClaims = new Set();

  function getUserId() {
    return (typeof window.activeUserId !== 'undefined' && window.activeUserId) ? String(window.activeUserId) : 'guest';
  }

  function getDisplayName() {
    if (window.playerProfile && window.playerProfile.playerName) return String(window.playerProfile.playerName);
    if (window.playerProfile && window.playerProfile.displayName) return String(window.playerProfile.displayName);
    return getUserId() === 'guest' ? 'Blox Hero' : getUserId();
  }

  function getV10Key() {
    return 'blox3d_save_v10_' + getUserId();
  }

  function getV9Key() {
    return 'blox3d_save_v9_' + getUserId();
  }

  function createDefaultData() {
    const p = window.playerProfile || {};
    const defaultAge = (typeof window.isKidMode !== 'undefined' && window.isKidMode) ? 'kids' : 'pro';
    return {
      version: 10,
      profile: {
        userId: getUserId(),
        displayName: getDisplayName(),
        ageMode: defaultAge,
        updatedAt: Date.now()
      },
      stats: {
        level: Number(p.level) || 1,
        xp: Number(p.xp) || 0,
        gold: Number(p.gold) || 0,
        hpMax: 100
      },
      inventory: {
        items: [],        // [{ id, name, icon, qty }]
        pendingEgg: null, // ไข่ที่ขโมยจาก Desert รอนำมาฟักที่ Blox Plaza
        fruitIdx: 0
      },
      pets: {
        equippedType: 'dragon',
        colorHex: 0xfacc15,
        unlocked: ['dragon', 'cat', 'dino', 'unicorn']
      },
      zoneProgress: {
        forest: { nightNum: 1, campLevel: 1, clears: 0 },
        desert: { eggsHatched: 0, eggsStolen: 0, clears: 0 },
        island: { bossesDefeated: 0, bossTier: 1, clears: 0 },
        cafe: { cafeServed: 0, clears: 0 },
        obby: { obbyWins: 0, bestFloor: 0, clears: 0 },
        pier: { fishCaught: 0, species: [], clears: 0 }
      },
      questHistory: [],   // จำกัดเก็บล่าสุด 50 รายการ
      achievements: [],   // [achievementId]
      claimedRewards: {}  // { [claimId]: timestamp } ป้องกันรับรางวัลซ้ำ
    };
  }

  function deepMergeDefaults(def, raw) {
    const out = Object.assign({}, def, raw || {});
    out.profile = Object.assign({}, def.profile, (raw && raw.profile) || {});
    out.stats = Object.assign({}, def.stats, (raw && raw.stats) || {});
    out.inventory = Object.assign({}, def.inventory, (raw && raw.inventory) || {});
    if (!Array.isArray(out.inventory.items)) out.inventory.items = [];
    out.pets = Object.assign({}, def.pets, (raw && raw.pets) || {});
    if (!Array.isArray(out.pets.unlocked)) out.pets.unlocked = def.pets.unlocked.slice();
    out.zoneProgress = {};
    Object.keys(def.zoneProgress).forEach((z) => {
      out.zoneProgress[z] = Object.assign({}, def.zoneProgress[z], (raw && raw.zoneProgress && raw.zoneProgress[z]) || {});
    });
    if (!Array.isArray(out.questHistory)) out.questHistory = [];
    if (!Array.isArray(out.achievements)) out.achievements = [];
    if (!out.claimedRewards || typeof out.claimedRewards !== 'object') out.claimedRewards = {};
    return out;
  }

  class PlayerDataStore {
    constructor() {
      this.data = null;
      this.listeners = new Set();
    }

    load() {
      const def = createDefaultData();
      try {
        const rawV10 = localStorage.getItem(getV10Key());
        if (rawV10) {
          this.data = deepMergeDefaults(def, JSON.parse(rawV10));
        } else {
          // ย้ายข้อมูลจาก v9 เดิมโดยไม่ให้ข้อมูลหาย
          const rawV9 = localStorage.getItem(getV9Key());
          if (rawV9) {
            const old = JSON.parse(rawV9);
            def.profile.ageMode = old.ageMode || def.profile.ageMode;
            def.inventory.fruitIdx = Number(old.fruitIdx) || 0;
            def.pets.equippedType = old.petType || 'dragon';
            def.pets.colorHex = Number(old.petColor) || 0xfacc15;
            def.zoneProgress.forest.nightNum = Number(old.nightNum) || 1;
            def.zoneProgress.forest.campLevel = Number(old.campLevel) || 1;
            def.zoneProgress.desert.eggsHatched = Number(old.eggsHatched) || 0;
            def.zoneProgress.island.bossesDefeated = Number(old.bossesDefeated) || 0;
            def.zoneProgress.cafe.cafeServed = Number(old.cafeServed) || 0;
            def.zoneProgress.obby.obbyWins = Number(old.obbyWins) || 0;
            def.zoneProgress.pier.fishCaught = Number(old.fishCaught) || 0;
          }
          this.data = def;
          this.save();
        }
      } catch (e) {
        this.data = def;
      }

      // ซิงก์ค่า Profile หลักจาก index.html หากล็อกอินแล้ว
      this.syncFromHostProfile();
      this.evaluateAchievements();
      this.save();
      return this.data;
    }

    syncFromHostProfile() {
      if (!this.data) return;
      this.data.profile.userId = getUserId();
      this.data.profile.displayName = getDisplayName();
      if (window.playerProfile) {
        const hp = window.playerProfile;
        if (typeof hp.level === 'number' && hp.level > this.data.stats.level) this.data.stats.level = hp.level;
        if (typeof hp.xp === 'number' && hp.xp > this.data.stats.xp) this.data.stats.xp = hp.xp;
        if (typeof hp.gold === 'number') this.data.stats.gold = Math.max(0, Number(hp.gold) || 0);
      }
    }

    save() {
      if (!this.data) return;
      this.data.profile.updatedAt = Date.now();
      // ตัดประวัติ Claim เก่าเกิน 200 รายการเพื่อคุมขนาด localStorage
      const keys = Object.keys(this.data.claimedRewards);
      if (keys.length > 200) {
        keys.sort((a, b) => this.data.claimedRewards[a] - this.data.claimedRewards[b])
          .slice(0, keys.length - 150)
          .forEach((k) => { delete this.data.claimedRewards[k]; });
      }
      try {
        localStorage.setItem(getV10Key(), JSON.stringify(this.data));
      } catch (e) {
        console.warn('[Blox3D.DataStore] localStorage save failed:', e);
      }
      this.emit();
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit() {
      this.listeners.forEach((fn) => {
        try { fn(this.data); } catch (e) {}
      });
    }

    get() {
      return this.data || this.load();
    }

    addInventoryItem(itemSpec, qty) {
      const d = this.get();
      const addQty = Math.max(1, Number(qty) || 1);
      const found = d.inventory.items.find((x) => x.id === itemSpec.id);
      if (found) found.qty += addQty;
      else d.inventory.items.push({ id: itemSpec.id, name: itemSpec.name || itemSpec.word || itemSpec.id, icon: itemSpec.icon || '🎒', qty: addQty });
      this.save();
    }

    getTotalInventoryCount() {
      const d = this.get();
      const sum = d.inventory.items.reduce((acc, it) => acc + (Number(it.qty) || 0), 0);
      return sum + (d.inventory.pendingEgg ? 1 : 0);
    }

    evaluateAchievements() {
      const d = this.get();
      const newlyUnlocked = [];
      ACHIEVEMENT_RULES.forEach((rule) => {
        if (d.achievements.indexOf(rule.id) === -1 && rule.check(d)) {
          d.achievements.push(rule.id);
          newlyUnlocked.push(rule);
        }
      });
      return newlyUnlocked;
    }

    getZoneStatusText(zoneId) {
      const zp = this.get().zoneProgress[zoneId];
      if (!zp) return 'พร้อมออกสำรวจ';
      if (zoneId === 'forest') return 'คืนที่ ' + zp.nightNum + ' • กองไฟ Lv.' + zp.campLevel + ' • ผ่าน ' + zp.clears + ' ครั้ง';
      if (zoneId === 'desert') return 'ฟักไข่แล้ว ' + zp.eggsHatched + ' ฟอง' + (this.get().inventory.pendingEgg ? ' • มีไข่รอฟัก!' : '');
      if (zoneId === 'island') return 'ปราบบอส ' + zp.bossesDefeated + ' ตัว • ระดับ ' + zp.bossTier;
      if (zoneId === 'cafe') return 'เสิร์ฟแล้ว ' + zp.cafeServed + ' ออเดอร์';
      if (zoneId === 'obby') return 'พิชิตหอคอย ' + zp.obbyWins + ' ครั้ง • สูงสุดชั้น ' + zp.bestFloor + '/8';
      if (zoneId === 'pier') return 'ตกปลา ' + zp.fishCaught + ' ตัว • สะสม ' + (zp.species ? zp.species.length : 0) + '/8 ชนิด';
      return 'ผ่าน ' + (zp.clears || 0) + ' ครั้ง';
    }

    /**
     * RewardGuard: ป้องกันรับรางวัลซ้ำด้วย claimId + inFlight Lock
     */
    async claimReward(claimId, opts) {
      const d = this.get();
      const cid = String(claimId || '').trim();
      if (!cid) throw new Error('claimId is required to prevent duplicate rewards');

      if (inFlightClaims.has(cid) || d.claimedRewards[cid]) {
        return { applied: false, duplicate: true, xp: 0, gold: 0, newAchievements: [] };
      }

      inFlightClaims.add(cid);
      try {
        const xpGain = Math.max(0, Math.round(Number(opts.xp) || 0));
        const goldGain = Math.max(0, Math.round(Number(opts.gold) || 0));

        // บันทึกสิทธิ์ทันทีแบบ Atomic ฝั่ง Client ก่อนยิง API
        d.claimedRewards[cid] = Date.now();
        d.stats.gold += goldGain;
        d.stats.xp += xpGain;

        let leveledUp = false;
        while (d.stats.xp >= d.stats.level * 200) {
          d.stats.xp -= d.stats.level * 200;
          d.stats.level += 1;
          leveledUp = true;
        }

        if (opts.itemReward) {
          this.addInventoryItem(opts.itemReward, opts.itemReward.qty || 1);
        }

        if (opts.zoneId && opts.logQuest !== false) {
          d.questHistory.unshift({
            id: cid,
            zoneId: opts.zoneId,
            title: opts.title || opts.zoneId,
            status: opts.status || 'success',
            xp: xpGain,
            gold: goldGain,
            at: new Date().toISOString()
          });
          if (d.questHistory.length > 50) d.questHistory.length = 50;
        }

        const newAchievements = this.evaluateAchievements();
        this.save();

        // ซิงก์รางวัลกับ Google Apps Script Backend ของ index.html (ข้ามเมื่อรัน Self-Test)
        if (!opts.skipSync && (xpGain > 0 || goldGain > 0 || (opts.srs && opts.srs.length > 0)) && typeof window.apiCall === 'function') {
          try {
            const res = await window.apiCall('save_session_results', {
              results: opts.srs || [],
              xpGained: xpGain,
              goldGained: goldGain
            });
            if (res && res.data && res.data.profile) {
              if (typeof window.renderProfile === 'function') window.renderProfile(res.data.profile);
              const hasNum = (v) => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v));
              if (hasNum(res.data.profile.gold)) d.stats.gold = Math.max(0, Number(res.data.profile.gold));
              if (hasNum(res.data.profile.level)) d.stats.level = Math.max(1, Number(res.data.profile.level));
              if (hasNum(res.data.profile.xp)) d.stats.xp = Math.max(0, Number(res.data.profile.xp));
              this.save();
            }
          } catch (netErr) {
            // Fallback อัปเดต UI ทองบนหน้าเว็บเมื่อออฟไลน์
            if (window.playerProfile) {
              window.playerProfile.gold = d.stats.gold;
              const gv = document.getElementById('goldVal');
              if (gv) gv.textContent = d.stats.gold;
            }
          }
        }

        if (opts.toast && typeof window.showToast === 'function') {
          window.showToast(opts.toast, 'success');
        }

        return { applied: true, duplicate: false, xp: xpGain, gold: goldGain, leveledUp, newAchievements };
      } finally {
        inFlightClaims.delete(cid);
      }
    }
  }

  B3D.DataStore = new PlayerDataStore();
})();
