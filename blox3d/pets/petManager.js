/**
 * blox3d/pets/petManager.js (Phase 4A Production)
 * Central Pet Lifecycle Manager:
 * - Non-destructive v10 -> v11 Player Data Migration (Zero Data Loss)
 * - Duplicate Pet Prevention (Unique petUid + Idempotent Acquisition Guard)
 * - Timed Egg Incubator + English Study Accelerator + Transparent Pity Rolls
 * - Rare Item Exchange & Achievement Unlocks
 * - Pet XP / Leveling / English Pronunciation Training & Skill Unlocks
 * - Digimon-Style Branching Evolution Validator & Executor
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  function createUid(prefix) {
    return (prefix || 'pet') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  class PetManager {
    constructor() {
      this.listeners = new Set();
      this.inFlight = new Set();
    }

    getDataLib() {
      return B3D.Pets && B3D.Pets.Data;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit(eventType, payload) {
      this.listeners.forEach((fn) => {
        try { fn(eventType, payload); } catch (e) {}
      });
    }

    /**
     * รับรองว่า DataStore มีโครงสร้าง advancedPets v11 โดยคงข้อมูล v10 เดิมทั้งหมด
     */
    ensureStore() {
      const store = B3D.DataStore;
      const d = store.get();
      const D = this.getDataLib();
      if (!D) throw new Error('Blox3D.Pets.Data must load before PetManager');

      if (!d.advancedPets || typeof d.advancedPets !== 'object') {
        const legacyType = (d.pets && d.pets.equippedType) || 'dragon';
        const validSpecies = D.SPECIES[legacyType] ? legacyType : 'ember_pup';
        const starterPet = this.buildPetRecord(validSpecies, {
          ownerId: d.profile.userId,
          acquiredFrom: 'legacy_migration',
          customColorHex: d.pets && d.pets.colorHex ? d.pets.colorHex : null
        });

        d.advancedPets = {
          version: 11,
          roster: [starterPet],
          equippedUid: starterPet.petUid,
          showcaseUids: [starterPet.petUid],
          incubators: [],
          maxIncubators: 3,
          pity: { hatchesSinceEpic: 0, hatchesSinceLegendary: 0, totalHatches: 0 },
          englishStats: { totalWordsTrained: 0, totalVoiceCrits: 0 },
          claimedAcquisitions: {},
          ranked: { rating: 1000, wins: 0, losses: 0, draws: 0, streak: 0, history: [] }
        };

        // ย้ายไข่ pendingEgg เดิมจากโซน Desert เข้าตู้ฟักไข่อัตโนมัติหากมี
        if (d.inventory && d.inventory.pendingEgg) {
          d.advancedPets.incubators.push({
            eggUid: createUid('egg'),
            eggTypeId: 'zone_relic_egg',
            startedAt: Date.now(),
            hatchDurationSec: 45,
            studyProgress: 0,
            studyRequired: 2,
            source: 'desert_pending_egg',
            legacyColorHex: d.inventory.pendingEgg.hex || null
          });
        }
        store.save();
      }

      // ตรวจสอบให้มีสัตว์เลี้ยงอย่างน้อย 1 ตัวเสมอ
      if (!Array.isArray(d.advancedPets.roster) || d.advancedPets.roster.length === 0) {
        const fallbackPet = this.buildPetRecord('ember_pup', { ownerId: d.profile.userId, acquiredFrom: 'starter_grant' });
        d.advancedPets.roster = [fallbackPet];
        d.advancedPets.equippedUid = fallbackPet.petUid;
        d.advancedPets.showcaseUids = [fallbackPet.petUid];
        store.save();
      }

      this.syncLegacyFields(d);
      return d.advancedPets;
    }

    /**
     * ซิงก์กลับไปยัง d.pets เดิม เพื่อให้โซนทั้ง 6 และ Blox3D v10 ทำงานร่วมกันได้โดยไม่พัง
     */
    syncLegacyFields(d) {
      const ap = d.advancedPets;
      if (!ap) return;
      const eq = ap.roster.find((p) => p.petUid === ap.equippedUid) || ap.roster[0];
      if (!eq) return;
      d.pets = d.pets || { equippedType: 'dragon', colorHex: 0xfacc15, unlocked: ['dragon', 'cat', 'dino', 'unicorn'] };
      d.pets.equippedType = eq.speciesId;
      d.pets.colorHex = eq.appearance.primaryColor;
      if (d.pets.unlocked.indexOf(eq.speciesId) === -1) d.pets.unlocked.push(eq.speciesId);
    }

    buildPetRecord(speciesId, opts) {
      const D = this.getDataLib();
      const sp = D.SPECIES[speciesId] || D.SPECIES.ember_pup;
      const o = opts || {};
      const rec = {
        petUid: createUid('pet'),
        speciesId: sp.id,
        nickname: o.nickname || sp.name,
        rarity: sp.rarity,
        element: sp.element,
        stage: 1,
        branchId: null,
        level: 1,
        xp: 0,
        skills: sp.skills.slice(),
        appearance: {
          primaryColor: o.customColorHex || sp.colors.primary,
          secondaryColor: sp.colors.secondary,
          accentColor: sp.colors.accent,
          pattern: sp.pattern,
          shiny: Boolean(o.shiny)
        },
        englishMastery: {
          wordsLearned: 0,
          voiceCrits: 0,
          trainingSessions: 0
        },
        battleStats: {
          wins: 0,
          losses: 0,
          draws: 0,
          kos: 0
        },
        ownerId: o.ownerId || B3D.DataStore.get().profile.userId,
        acquiredFrom: o.acquiredFrom || 'unknown',
        acquiredAt: new Date().toISOString()
      };
      rec.stats = D.computePetStats(rec);
      return rec;
    }

    getRoster() {
      return this.ensureStore().roster;
    }

    getPetByUid(petUid) {
      return this.ensureStore().roster.find((p) => p.petUid === petUid) || null;
    }

    getEquippedPet() {
      const ap = this.ensureStore();
      return ap.roster.find((p) => p.petUid === ap.equippedUid) || ap.roster[0];
    }

    equipPet(petUid) {
      const store = B3D.DataStore;
      const ap = this.ensureStore();
      const found = ap.roster.find((p) => p.petUid === petUid);
      if (!found) return false;
      ap.equippedUid = found.petUid;
      this.syncLegacyFields(store.get());
      store.save();
      this.emit('pet_equipped', found);
      return true;
    }

    setShowcasePets(uidList) {
      const ap = this.ensureStore();
      const valid = (uidList || [])
        .filter((uid) => ap.roster.some((p) => p.petUid === uid))
        .slice(0, 4);
      if (valid.length === 0 && ap.equippedUid) valid.push(ap.equippedUid);
      ap.showcaseUids = valid;
      B3D.DataStore.save();
      this.emit('showcase_updated', valid);
      return valid;
    }

    renamePet(petUid, newName) {
      const pet = this.getPetByUid(petUid);
      const clean = String(newName || '').trim().slice(0, 22);
      if (!pet || !clean) return false;
      pet.nickname = clean;
      B3D.DataStore.save();
      this.emit('pet_updated', pet);
      return true;
    }

    // ==================== ACQUISITION, INCUBATOR & DUPLICATE GUARD ====================
    grantPet(speciesId, source, claimId, extraOpts) {
      const ap = this.ensureStore();
      const cid = claimId ? String(claimId) : createUid('acq');
      if (this.inFlight.has(cid) || ap.claimedAcquisitions[cid]) {
        return { granted: false, duplicate: true, pet: null };
      }
      this.inFlight.add(cid);
      try {
        ap.claimedAcquisitions[cid] = Date.now();
        const pet = this.buildPetRecord(speciesId, Object.assign({ acquiredFrom: source }, extraOpts || {}));
        ap.roster.unshift(pet);
        if (ap.showcaseUids.length < 4) ap.showcaseUids.push(pet.petUid);
        B3D.DataStore.save();
        this.emit('pet_acquired', pet);
        return { granted: true, duplicate: false, pet };
      } finally {
        this.inFlight.delete(cid);
      }
    }

    addEggToIncubator(eggTypeId, source, claimId) {
      const D = this.getDataLib();
      const ap = this.ensureStore();
      const spec = D.EGG_CATALOG[eggTypeId];
      if (!spec) return { ok: false, reason: 'ไม่พบชนิดไข่ที่เลือก' };
      if (ap.incubators.length >= ap.maxIncubators) {
        return { ok: false, reason: 'ตู้ฟักไข่เต็มแล้ว (' + ap.maxIncubators + '/' + ap.maxIncubators + ') กรุณาฟักไข่เดิมก่อนครับ' };
      }
      if (claimId && ap.claimedAcquisitions[claimId]) {
        return { ok: false, duplicate: true, reason: 'รับไข่ใบนี้ไปแล้ว' };
      }

      // หากซื้อด้วย Gold ให้ตรวจยอดและหักก่อน
      const d = B3D.DataStore.get();
      if (source === 'shop' && spec.costGold > 0) {
        if (d.stats.gold < spec.costGold) {
          return { ok: false, reason: 'Gold ไม่พอ (ต้องใช้ ' + spec.costGold + ' Gold)' };
        }
        d.stats.gold -= spec.costGold;
      }

      if (claimId) ap.claimedAcquisitions[claimId] = Date.now();
      const egg = {
        eggUid: createUid('egg'),
        eggTypeId: spec.id,
        startedAt: Date.now(),
        hatchDurationSec: spec.hatchDurationSec,
        studyProgress: 0,
        studyRequired: spec.studyRequired,
        source: source || 'quest'
      };
      ap.incubators.push(egg);
      B3D.DataStore.save();
      this.emit('egg_added', egg);
      return { ok: true, egg };
    }

    /**
     * เรียน/ตอบคำศัพท์ภาษาอังกฤษช่วยลดเวลาและเติมเกจฟักไข่
     */
    accelerateIncubatorByStudy(eggUid, studyPoints) {
      const ap = this.ensureStore();
      const egg = ap.incubators.find((e) => e.eggUid === eggUid) || ap.incubators[0];
      if (!egg) return null;
      const pts = Math.max(1, Number(studyPoints) || 1);
      egg.studyProgress = Math.min(egg.studyRequired, egg.studyProgress + pts);
      // ลดเวลาฟักลง 15 วินาทีต่อการฝึก 1 ครั้ง
      egg.startedAt -= pts * 15000;
      B3D.DataStore.save();
      this.emit('egg_progressed', egg);
      return egg;
    }

    getIncubatorStatus(egg) {
      const elapsedSec = Math.floor((Date.now() - egg.startedAt) / 1000);
      const remainSec = Math.max(0, egg.hatchDurationSec - elapsedSec);
      const studyDone = egg.studyProgress >= egg.studyRequired;
      return {
        remainSec,
        studyDone,
        ready: remainSec <= 0 && studyDone
      };
    }

    rollRarityTransparent(eggSpec, pity) {
      // Effort-based Pity Protection (โปร่งใส ไม่บังคับเติมเงิน)
      if (pity.hatchesSinceLegendary >= 39) return 'legendary';
      if (pity.hatchesSinceEpic >= 14) return 'epic';

      const order = ['secret', 'mythical', 'legendary', 'epic', 'rare', 'uncommon', 'common'];
      const r = Math.random() * 100;
      let acc = 0;
      for (let i = 0; i < order.length; i++) {
        const key = order[i];
        acc += Number(eggSpec.rates[key]) || 0;
        if (r <= acc) return key;
      }
      return 'common';
    }

    hatchIncubator(eggUid) {
      const D = this.getDataLib();
      const ap = this.ensureStore();
      const idx = ap.incubators.findIndex((e) => e.eggUid === eggUid);
      if (idx === -1) return { ok: false, reason: 'ไม่พบไข่ในตู้ฟัก' };

      const egg = ap.incubators[idx];
      const st = this.getIncubatorStatus(egg);
      if (!st.ready) {
        return {
          ok: false,
          reason: !st.studyDone
            ? ('ต้องฝึกคำศัพท์อีก ' + (egg.studyRequired - egg.studyProgress) + ' ครั้งจึงจะฟักได้')
            : ('เหลือเวลาฟักอีก ' + st.remainSec + ' วินาที (ฝึกคำศัพท์เพื่อเร่งเวลาได้!)')
        };
      }

      const eggSpec = D.EGG_CATALOG[egg.eggTypeId] || D.EGG_CATALOG.standard_egg;
      const rolledRarity = this.rollRarityTransparent(eggSpec, ap.pity);
      let pool = D.getSpeciesByRarity(rolledRarity);
      if (!pool.length) pool = D.getSpeciesByRarity('common');
      const chosen = pool[Math.floor(Math.random() * pool.length)];

      // Update Pity Counters
      ap.pity.totalHatches += 1;
      const rarRank = D.RARITIES[chosen.rarity].rank;
      ap.pity.hatchesSinceEpic = rarRank >= 4 ? 0 : ap.pity.hatchesSinceEpic + 1;
      ap.pity.hatchesSinceLegendary = rarRank >= 5 ? 0 : ap.pity.hatchesSinceLegendary + 1;

      ap.incubators.splice(idx, 1);
      const shiny = Math.random() < 0.05;
      const res = this.grantPet(chosen.id, 'hatch:' + eggSpec.id, 'hatch_' + egg.eggUid, {
        shiny,
        customColorHex: egg.legacyColorHex || null
      });
      return { ok: res.granted, pet: res.pet, rarity: chosen.rarity, shiny };
    }

    /**
     * แลกสัตว์เลี้ยงหายากด้วยไอเทมสะสม / ความสำเร็จ (Guaranteed Acquisition)
     */
    exchangeRecipeForPet(recipeId) {
      const D = this.getDataLib();
      const d = B3D.DataStore.get();
      const ap = this.ensureStore();
      const rec = D.EXCHANGE_RECIPES.find((r) => r.id === recipeId);
      if (!rec) return { ok: false, reason: 'ไม่พบสูตรแลกสัตว์เลี้ยง' };

      if (rec.requiresAchievement && d.achievements.indexOf(rec.requiresAchievement) === -1) {
        return { ok: false, reason: 'ต้องปลดล็อก Achievement: ' + rec.requiresAchievement + ' ก่อน' };
      }
      if (rec.requiresVoiceCrits && (ap.englishStats.totalVoiceCrits || 0) < rec.requiresVoiceCrits) {
        return { ok: false, reason: 'ต้องฝึกออกเสียงผ่านไมค์ครบ ' + rec.requiresVoiceCrits + ' ครั้งก่อน' };
      }
      if (d.stats.gold < (rec.costGold || 0)) {
        return { ok: false, reason: 'Gold ไม่พอ (ต้องการ ' + rec.costGold + ' Gold)' };
      }

      // ตรวจไอเทมใน Inventory ให้ครบก่อนหักจริง (Atomic check)
      for (let i = 0; i < (rec.costItems || []).length; i++) {
        const req = rec.costItems[i];
        const inv = d.inventory.items.find((x) => x.id === req.id);
        if (!inv || inv.qty < req.qty) {
          return { ok: false, reason: 'ไอเทม "' + req.id + '" ไม่พอ (ต้องการ ' + req.qty + ' ชิ้น)' };
        }
      }

      // หักไอเทมและ Gold
      d.stats.gold -= (rec.costGold || 0);
      (rec.costItems || []).forEach((req) => {
        const inv = d.inventory.items.find((x) => x.id === req.id);
        if (inv) inv.qty -= req.qty;
      });
      d.inventory.items = d.inventory.items.filter((x) => x.qty > 0);

      const res = this.grantPet(rec.speciesId, 'exchange:' + rec.id, 'ex_' + rec.id + '_' + Date.now());
      B3D.DataStore.save();
      return { ok: res.granted, pet: res.pet };
    }

    // ==================== TRAINING (ENGLISH XP) & EVOLUTION ====================
    grantPetXp(petUid, xpAmount, meta) {
      const D = this.getDataLib();
      const ap = this.ensureStore();
      const pet = this.getPetByUid(petUid) || this.getEquippedPet();
      if (!pet) return null;

      const m = meta || {};
      const addXp = Math.max(0, Math.round(Number(xpAmount) || 0));
      pet.xp += addXp;

      if (m.wordLearned) {
        pet.englishMastery.wordsLearned += 1;
        ap.englishStats.totalWordsTrained += 1;
      }
      if (m.voiceCrit) {
        pet.englishMastery.voiceCrits += 1;
        ap.englishStats.totalVoiceCrits += 1;
      }
      if (m.trainingSession) {
        pet.englishMastery.trainingSessions += 1;
      }

      let levelsGained = 0;
      while (pet.level < 50 && pet.xp >= D.xpRequiredForLevel(pet.level)) {
        pet.xp -= D.xpRequiredForLevel(pet.level);
        pet.level += 1;
        levelsGained += 1;
      }

      // ตรวจปลดล็อก Ultimate Skill จากความสำเร็จทางภาษาอังกฤษ
      const sp = D.SPECIES[pet.speciesId];
      const unlockedSkills = [];
      if (sp && sp.ultSkill && pet.skills.indexOf(sp.ultSkill) === -1) {
        const sk = D.SKILLS[sp.ultSkill];
        if (sk && sk.unlockReq) {
          const okWords = !sk.unlockReq.wordsLearned || pet.englishMastery.wordsLearned >= sk.unlockReq.wordsLearned;
          const okVoice = !sk.unlockReq.voiceCrits || pet.englishMastery.voiceCrits >= sk.unlockReq.voiceCrits;
          if (okWords && okVoice) {
            pet.skills.push(sp.ultSkill);
            unlockedSkills.push(sk);
          }
        }
      }

      pet.stats = D.computePetStats(pet);
      B3D.DataStore.save();
      this.emit('pet_trained', { pet, addXp, levelsGained, unlockedSkills });
      return { pet, levelsGained, unlockedSkills };
    }

    getEvolutionOptions(petUid) {
      const D = this.getDataLib();
      const d = B3D.DataStore.get();
      const pet = this.getPetByUid(petUid);
      if (!pet || pet.stage >= 4) return [];

      const sp = D.SPECIES[pet.speciesId];
      const nextStage = pet.stage + 1;
      const branchesObj = sp.evolutions[nextStage].branches;
      const allowedKeys = pet.stage === 1 ? Object.keys(branchesObj) : [pet.branchId || 'striker'];

      return allowedKeys.map((bKey) => {
        const spec = branchesObj[bKey];
        const req = spec.req || {};
        const missing = [];

        if (req.level && pet.level < req.level) missing.push('Level ' + req.level + ' (ปัจจุบัน ' + pet.level + ')');
        if (req.trainingSessions && pet.englishMastery.trainingSessions < req.trainingSessions) {
          missing.push('ฝึกฝน ' + req.trainingSessions + ' ครั้ง (ปัจจุบัน ' + pet.englishMastery.trainingSessions + ')');
        }
        if (req.wordsLearned && pet.englishMastery.wordsLearned < req.wordsLearned) {
          missing.push('คำศัพท์ ' + req.wordsLearned + ' คำ (ปัจจุบัน ' + pet.englishMastery.wordsLearned + ')');
        }
        if (req.voiceCrits && pet.englishMastery.voiceCrits < req.voiceCrits) {
          missing.push('ออกเสียงผ่านไมค์ ' + req.voiceCrits + ' ครั้ง (ปัจจุบัน ' + pet.englishMastery.voiceCrits + ')');
        }
        if (req.itemId) {
          const inv = d.inventory.items.find((x) => x.id === req.itemId);
          if (!inv || inv.qty < 1) missing.push('ไอเทม "' + req.itemId + '" 1 ชิ้น');
        }

        return {
          nextStage,
          branchId: bKey,
          name: spec.name,
          title: spec.title,
          req,
          canEvolve: missing.length === 0,
          missing
        };
      });
    }

    evolvePet(petUid, branchId) {
      const D = this.getDataLib();
      const d = B3D.DataStore.get();
      const pet = this.getPetByUid(petUid);
      if (!pet) return { ok: false, reason: 'ไม่พบสัตว์เลี้ยง' };

      const opts = this.getEvolutionOptions(petUid);
      const chosen = opts.find((o) => o.branchId === branchId);
      if (!chosen) return { ok: false, reason: 'ไม่พบเส้นทางวิวัฒนาการนี้' };
      if (!chosen.canEvolve) return { ok: false, reason: 'เงื่อนไขยังไม่ครบ: ' + chosen.missing.join(', ') };

      // หักไอเทมวิวัฒนาการถ้ามีกำหนดไว้
      if (chosen.req.itemId) {
        const inv = d.inventory.items.find((x) => x.id === chosen.req.itemId);
        if (inv) inv.qty -= 1;
        d.inventory.items = d.inventory.items.filter((x) => x.qty > 0);
      }

      const prevStage = pet.stage;
      pet.stage = chosen.nextStage;
      pet.branchId = chosen.branchId;
      const stSpec = D.getStageSpec(pet.speciesId, pet.stage, pet.branchId);
      if (stSpec.unlockSkill && pet.skills.indexOf(stSpec.unlockSkill) === -1) {
        pet.skills.push(stSpec.unlockSkill);
      }
      pet.stats = D.computePetStats(pet);
      B3D.DataStore.save();

      this.emit('pet_evolved', { pet, prevStage, newStage: pet.stage, branchId: pet.branchId, newName: stSpec.name });
      return { ok: true, pet, stageSpec: stSpec };
    }
  }

  B3D.Pets.Manager = new PetManager();
})();