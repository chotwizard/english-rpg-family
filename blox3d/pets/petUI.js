/**
 * blox3d/pets/petUI.js (Phase 4E Production)
 * Unified Advanced Pet System UI:
 * - Tab 1: Pet Barn & Roster (Equip, Rename, 4-Slot Plaza Showcase, Stats, Skills, Emote/Cry)
 * - Tab 2: English & Voice Training (Vocab Quiz + SpeechRecognition -> Pet XP, Incubator Boost, Skill Unlocks)
 * - Tab 3: Evolution Sanctuary (Digimon-Style 4 Stages, Striker vs Scholar Branches, 3D Evolution Cutscene)
 * - Tab 4: Hatchery & Transparent Drop Rates (3 Timed Incubators, Study Accelerator, Pity Tracker, 7-Rarity Table)
 * - Tab 5: Rare Exchange & 12-Species Pet Dex (Guaranteed Crafting + Secret Unlock + Interactive Cries)
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class PetUIController {
    constructor() {
      this.activeTab = 'barn';
      this.selectedPetUid = null;
      this.highlightRecipeId = null;
      this.tickTimer = null;
      this.trainWords = [];
      this.trainIdx = 0;
      this.currentQuiz = null;
      this.hatchReveal = null;
      this.evoReveal = null;
    }

    ensureInjected() {
      if (document.getElementById('b3dAdvPetModal')) return;
      const wrap = document.getElementById('b3dViewportWrap') || document.body;

      const html = [
        '<div id="b3dAdvPetModal" class="hidden absolute inset-2 z-50 bg-slate-950/96 backdrop-blur-md border-2 border-pink-400/80 rounded-2xl p-3 flex flex-col gap-2 overflow-hidden shadow-2xl">',
          // HEADER
          '<div class="flex justify-between items-center border-b border-slate-700 pb-2 shrink-0">',
            '<div class="min-w-0">',
              '<div class="font-black text-pink-300 text-sm truncate">🐾 Advanced Pet Center — เลี้ยง • ฝึกภาษา • วิวัฒนาการ • ฟักไข่</div>',
              '<div id="b3dPetUiSub" class="text-[10px] text-amber-300 font-bold truncate">💰 0 Gold • 🐾 1 ตัว • 🎙️ Voice Crits: 0</div>',
            '</div>',
            '<button type="button" id="b3dAdvPetClose" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs shrink-0">✕</button>',
          '</div>',

          // 5 NAVIGATION TABS
          '<div class="grid grid-cols-5 gap-1 text-[10px] sm:text-xs font-extrabold shrink-0">',
            '<button type="button" data-puitab="barn" class="b3d-pui-tab py-1.5 rounded-xl bg-pink-600 text-white">🐾 คอกสัตว์</button>',
            '<button type="button" data-puitab="train" class="b3d-pui-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">🎓 ฝึกภาษา</button>',
            '<button type="button" data-puitab="evolve" class="b3d-pui-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">✨ วิวัฒนาการ</button>',
            '<button type="button" data-puitab="hatch" class="b3d-pui-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">🥚 ฟักไข่</button>',
            '<button type="button" data-puitab="dex" class="b3d-pui-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">📖 แลก/Dex</button>',
          '</div>',

          // SCROLLABLE CONTENT BODY
          '<div id="b3dAdvPetBody" class="flex-1 overflow-y-auto pr-1 space-y-2.5 text-xs text-slate-200"></div>',
        '</div>'
      ].join('');

      wrap.insertAdjacentHTML('beforeend', html);

      document.getElementById('b3dAdvPetClose').addEventListener('click', () => this.close());
      document.querySelectorAll('.b3d-pui-tab').forEach((btn) => {
        btn.addEventListener('click', () => this.switchTab(btn.dataset.puitab));
      });
    }

    open(tab, opts) {
      this.ensureInjected();
      const PM = B3D.Pets.Manager;
      PM.ensureStore();
      const o = opts || {};
      if (o.petUid) this.selectedPetUid = o.petUid;
      if (!this.selectedPetUid || !PM.getPetByUid(this.selectedPetUid)) {
        const eq = PM.getEquippedPet();
        this.selectedPetUid = eq ? eq.petUid : null;
      }
      this.highlightRecipeId = o.highlightRecipeId || null;
      this.hatchReveal = null;
      this.evoReveal = null;

      document.getElementById('b3dAdvPetModal').classList.remove('hidden');
      this.startTick();
      this.switchTab(tab || 'barn');
    }

    openBarn() { this.open('barn'); }
    openTraining(petUid) { this.open('train', { petUid }); }
    openEvolution(petUid) { this.open('evolve', { petUid }); }
    openHatchery() { this.open('hatch'); }
    openExchange(recipeId) { this.open('dex', { highlightRecipeId: recipeId || null }); }
    openDex() { this.open('dex'); }

    close() {
      this.stopTick();
      if (B3D.Assets) B3D.Assets.stopMic();
      const el = document.getElementById('b3dAdvPetModal');
      if (el) el.classList.add('hidden');
    }

    startTick() {
      this.stopTick();
      this.tickTimer = setInterval(() => {
        const modal = document.getElementById('b3dAdvPetModal');
        if (!modal || modal.classList.contains('hidden')) {
          this.stopTick();
          return;
        }
        if (this.activeTab === 'hatch' && !this.hatchReveal) {
          this.updateIncubatorCountdowns();
        }
      }, 1000);
    }

    stopTick() {
      if (this.tickTimer) {
        clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    }

    updateHeaderSub() {
      const d = B3D.DataStore.get();
      const ap = B3D.Pets.Manager.ensureStore();
      const el = document.getElementById('b3dPetUiSub');
      if (el) {
        el.textContent =
          '💰 ' + d.stats.gold + ' Gold • 🐾 สะสม ' + ap.roster.length + ' ตัว • 📚 คำศัพท์ ' +
          ap.englishStats.totalWordsTrained + ' • 🎙️ Voice ' + ap.englishStats.totalVoiceCrits;
      }
    }

    async switchTab(tab) {
      this.activeTab = tab;
      if (B3D.Assets) B3D.Assets.stopMic();
      document.querySelectorAll('.b3d-pui-tab').forEach((b) => {
        const active = b.dataset.puitab === tab;
        b.className = 'b3d-pui-tab py-1.5 rounded-xl ' + (active ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300');
      });
      this.updateHeaderSub();

      if (tab === 'barn') this.renderBarnTab();
      else if (tab === 'train') await this.renderTrainTab();
      else if (tab === 'evolve') this.renderEvolveTab();
      else if (tab === 'hatch') this.renderHatchTab();
      else this.renderDexAndExchangeTab();
    }

    getSelectedPet() {
      const PM = B3D.Pets.Manager;
      return PM.getPetByUid(this.selectedPetUid) || PM.getEquippedPet();
    }

    renderPetSelectorStrip() {
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const roster = PM.getRoster();
      const sel = this.getSelectedPet();
      return (
        '<div class="flex gap-1.5 overflow-x-auto pb-1">' +
          roster.map((p) => {
            const sp = PD.SPECIES[p.speciesId] || PD.SPECIES.ember_pup;
            const active = sel && sel.petUid === p.petUid;
            return (
              '<button type="button" data-selpet="' + esc(p.petUid) + '" class="shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold transition ' +
                (active ? 'bg-pink-600/85 border-yellow-300 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800') + '">' +
                sp.icon + ' ' + esc(p.nickname) + ' <span class="text-amber-300">Lv.' + p.level + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>'
      );
    }

    bindPetSelectorStrip(container, onPick) {
      container.querySelectorAll('[data-selpet]').forEach((btn) => {
        btn.onclick = () => {
          this.selectedPetUid = btn.dataset.selpet;
          if (B3D.Assets) B3D.Assets.playSfx('pop');
          onPick();
        };
      });
    }

    // ==================== TAB 1: PET BARN & SHOWCASE ====================
    renderBarnTab() {
      const body = document.getElementById('b3dAdvPetBody');
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const PMod = B3D.Pets.Models;
      const ap = PM.ensureStore();
      const pet = this.getSelectedPet();
      if (!pet) return;

      const sp = PD.SPECIES[pet.speciesId] || PD.SPECIES.ember_pup;
      const rar = PD.RARITIES[pet.rarity] || PD.RARITIES.common;
      const elem = PD.ELEMENTS[pet.element] || PD.ELEMENTS.fire;
      const stSpec = PD.getStageSpec(pet.speciesId, pet.stage, pet.branchId);
      const needXp = PD.xpRequiredForLevel(pet.level);
      const xpPct = Math.min(100, Math.round((pet.xp / Math.max(1, needXp)) * 100));
      const isEq = ap.equippedUid === pet.petUid;
      const inShow = ap.showcaseUids.indexOf(pet.petUid) !== -1;

      const skillChips = (pet.skills || []).map((sid) => {
        const sk = PD.SKILLS[sid];
        if (!sk) return '';
        const se = PD.ELEMENTS[sk.element] || elem;
        return '<span class="px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-600 text-[10px] font-bold text-white">' + se.icon + ' ' + esc(sk.name) + ' (' + (sk.power || 'BUFF') + ')</span>';
      }).join('');

      body.innerHTML = [
        this.renderPetSelectorStrip(),

        // SELECTED PET PROFILE CARD
        '<div class="rounded-2xl bg-slate-900 border-2 border-pink-400/50 p-3 space-y-2.5">',
          '<div class="flex justify-between items-start gap-2">',
            '<div class="min-w-0">',
              '<div class="flex items-center gap-1.5 flex-wrap">',
                '<span class="text-2xl">' + sp.icon + '</span>',
                '<span class="font-black text-white text-base">' + esc(pet.nickname) + (pet.appearance && pet.appearance.shiny ? ' ✨' : '') + '</span>',
                '<span class="px-1.5 py-0.5 rounded text-[9px] font-black ' + rar.badgeCls + '">' + rar.label + '</span>',
                '<span class="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[9px] font-bold">' + elem.icon + ' ' + elem.th + '</span>',
              '</div>',
              '<div class="text-[11px] text-cyan-200 mt-0.5">ร่างปัจจุบัน: <b>' + esc(stSpec.name) + '</b> (Stage ' + pet.stage + '/4' + (pet.branchId ? ' • สาย ' + pet.branchId : '') + ')</div>',
              '<div class="text-[10px] text-slate-400">คำศัพท์ประจำตัว: <b class="text-yellow-300">' + esc(sp.vocab.word.toUpperCase()) + '</b> (' + esc(sp.vocab.meaning) + ') • ชนะ/แพ้: ' + pet.battleStats.wins + '/' + pet.battleStats.losses + '</div>',
            '</div>',
            '<div class="flex flex-col gap-1 shrink-0">',
              '<button type="button" id="b3dPuiCryBtn" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold">🔊 ฟังเสียง</button>',
              '<button type="button" id="b3dPuiRenameBtn" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold">✏️ เปลี่ยนชื่อ</button>',
            '</div>',
          '</div>',

          // LEVEL & XP PROGRESS BAR
          '<div class="space-y-1">',
            '<div class="flex justify-between text-[10px] font-bold"><span class="text-emerald-300">Level ' + pet.level + ' / 50</span><span class="text-slate-300">XP: ' + pet.xp + ' / ' + needXp + '</span></div>',
            '<div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-emerald-400 to-cyan-400" style="width:' + xpPct + '%"></div></div>',
          '</div>',

          // 4 COMBAT STATS
          '<div class="grid grid-cols-4 gap-1.5 text-center">',
            '<div class="rounded-lg bg-slate-800/90 p-1.5"><div class="text-[9px] text-slate-400">❤️ HP</div><div class="font-black text-emerald-300">' + pet.stats.hp + '</div></div>',
            '<div class="rounded-lg bg-slate-800/90 p-1.5"><div class="text-[9px] text-slate-400">⚔️ ATK</div><div class="font-black text-rose-300">' + pet.stats.atk + '</div></div>',
            '<div class="rounded-lg bg-slate-800/90 p-1.5"><div class="text-[9px] text-slate-400">🛡️ DEF</div><div class="font-black text-sky-300">' + pet.stats.def + '</div></div>',
            '<div class="rounded-lg bg-slate-800/90 p-1.5"><div class="text-[9px] text-slate-400">⚡ SPD</div><div class="font-black text-amber-300">' + pet.stats.spd + '</div></div>',
          '</div>',

          // SKILLS
          '<div><div class="text-[10px] text-slate-400 mb-1">สกิลต่อสู้ (' + (pet.skills || []).length + '/4):</div><div class="flex flex-wrap gap-1">' + skillChips + '</div></div>',

          // PRIMARY ACTIONS
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">',
            '<button type="button" id="b3dPuiEquipBtn" ' + (isEq ? 'disabled' : '') + ' class="py-2 rounded-xl font-black text-[11px] ' + (isEq ? 'bg-emerald-700/60 text-emerald-200' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950') + '">' + (isEq ? '✅ กำลังติดตาม' : '🐾 พาเดินตาม') + '</button>',
            '<button type="button" id="b3dPuiShowBtn" class="py-2 rounded-xl font-black text-[11px] ' + (inShow ? 'bg-purple-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200') + '">' + (inShow ? '✨ โชว์บนเวที (' + ap.showcaseUids.length + '/4)' : '🏛️ ตั้งโชว์ Plaza') + '</button>',
            '<button type="button" id="b3dPuiGoTrain" class="py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-[11px]">🎓 ฝึกเพิ่ม XP</button>',
            '<button type="button" id="b3dPuiGoEvo" class="py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px]">✨ วิวัฒนาการ</button>',
          '</div>',
        '</div>',

        // ENGLISH MASTERY SUMMARY
        '<div class="rounded-xl bg-slate-900/80 border border-slate-700 p-2.5 flex justify-between items-center text-[11px]">',
          '<span>📚 คำศัพท์ที่ฝึกกับคู่หูนี้: <b class="text-cyan-300">' + pet.englishMastery.wordsLearned + ' คำ</b> • 🎙️ Voice Crits: <b class="text-pink-300">' + pet.englishMastery.voiceCrits + '</b></span>',
          '<span class="text-slate-400 text-[10px]">ได้รับจาก: ' + esc(pet.acquiredFrom) + '</span>',
        '</div>'
      ].join('');

      this.bindPetSelectorStrip(body, () => this.renderBarnTab());

      document.getElementById('b3dPuiCryBtn').onclick = () => {
        if (PMod) PMod.playPetCry(pet.speciesId, 'happy');
        B3D.Assets.speak(sp.vocab.word + '! ' + sp.vocab.sample, false);
        const eng = B3D.ZoneManager && B3D.ZoneManager.engine;
        if (eng && eng.pet && PMod && isEq) PMod.triggerEmote(eng.pet, 'happy');
      };

      document.getElementById('b3dPuiRenameBtn').onclick = () => {
        const next = prompt('ตั้งชื่อเล่นให้คู่หูของคุณ (ไม่เกิน 22 ตัวอักษร):', pet.nickname);
        if (next && PM.renamePet(pet.petUid, next)) {
          B3D.Assets.playSfx('pop');
          this.renderBarnTab();
        }
      };

      document.getElementById('b3dPuiEquipBtn').onclick = () => {
        PM.equipPet(pet.petUid);
        if (PMod) PMod.playPetCry(pet.speciesId, 'happy');
        B3D.Assets.playSfx('hatch');
        this.renderBarnTab();
      };

      document.getElementById('b3dPuiShowBtn').onclick = () => {
        let list = ap.showcaseUids.slice();
        const idx = list.indexOf(pet.petUid);
        if (idx !== -1) list.splice(idx, 1);
        else {
          if (list.length >= 4) list.shift();
          list.push(pet.petUid);
        }
        PM.setShowcasePets(list);
        B3D.Assets.playSfx('pop');
        this.renderBarnTab();
      };

      document.getElementById('b3dPuiGoTrain').onclick = () => this.switchTab('train');
      document.getElementById('b3dPuiGoEvo').onclick = () => this.switchTab('evolve');
    }

    // ==================== TAB 2: ENGLISH & VOICE TRAINING ====================
    async renderTrainTab() {
      const body = document.getElementById('b3dAdvPetBody');
      const PD = B3D.Pets.Data;
      const pet = this.getSelectedPet();
      if (!pet) return;
      const sp = PD.SPECIES[pet.speciesId] || PD.SPECIES.ember_pup;

      if (this.trainWords.length === 0) {
        body.innerHTML = '<div class="text-center py-8 text-cyan-300 font-bold">📚 กำลังเตรียมชุดคำศัพท์ฝึกคู่หู...</div>';
        this.trainWords = await B3D.Assets.fetchBossWords(B3D.DataStore.get().profile.ageMode);
      }

      if (!this.currentQuiz) {
        this.pickNextTrainQuiz(sp);
      }
      const q = this.currentQuiz;
      const opts = B3D.Assets.shuffle([q.meaning, ...q.d.slice(0, 2)]);

      body.innerHTML = [
        this.renderPetSelectorStrip(),

        // SPECIES SIGNATURE VOCAB CARD
        '<div class="rounded-xl bg-gradient-to-r from-indigo-950 to-slate-900 border border-indigo-400/50 p-2.5 flex items-center justify-between gap-2">',
          '<div class="min-w-0">',
            '<div class="text-[10px] text-amber-300 font-bold">📖 คำศัพท์ประจำตัวของ ' + esc(pet.nickname) + '</div>',
            '<div class="font-black text-white text-sm">' + sp.icon + ' ' + esc(sp.vocab.word.toUpperCase()) + ' <span class="text-xs font-normal text-cyan-300">' + esc(sp.vocab.phonetic) + '</span> = ' + esc(sp.vocab.meaning) + '</div>',
            '<div class="text-[10px] text-slate-300 italic">"' + esc(sp.vocab.sample) + '"</div>',
          '</div>',
          '<button type="button" id="b3dTrainSpSpeak" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs">🔊 ฟัง</button>',
        '</div>',

        // ACTIVE TRAINING QUIZ + VOICE RECOGNITION CARD
        '<div class="rounded-2xl bg-slate-900 border-2 border-cyan-400/60 p-3 space-y-2.5">',
          '<div class="flex justify-between items-center">',
            '<span class="text-[11px] font-black text-cyan-300">🎓 ฝึกภาษาเพิ่ม Pet XP + เร่งเวลาฟักไข่!</span>',
            '<div class="flex gap-1">',
              '<button type="button" id="b3dTrainSlow" class="px-2 py-1 rounded-lg bg-slate-700 text-white font-bold text-[10px]">🐢 ช้าๆ</button>',
              '<button type="button" id="b3dTrainHear" class="px-2 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[10px]">🔊 ฟังคำ</button>',
            '</div>',
          '</div>',
          '<div class="text-center py-2 rounded-xl bg-slate-950 border border-slate-800">',
            '<div class="text-2xl font-black text-yellow-300 tracking-wide">' + esc(q.word.toUpperCase()) + '</div>',
            '<div class="text-[10px] text-slate-400 mt-0.5">เลือกความหมาย (+28 Pet XP) หรือกดพูดออกเสียงใส่ไมค์ (+50 Pet XP + ปลดล็อกสาย Scholar!)</div>',
          '</div>',
          '<div id="b3dTrainChoices" class="grid grid-cols-3 gap-1.5">' +
            opts.map((o) => '<button type="button" data-topt="' + esc(o) + '" class="py-2.5 px-2 rounded-xl bg-sky-700 hover:bg-amber-400 hover:text-slate-950 font-extrabold text-white text-xs transition">' + esc(o) + '</button>').join('') +
          '</div>',
          '<button type="button" id="b3dTrainVoiceBtn" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:brightness-110 font-black text-white text-xs shadow-lg">🎙️ กดพูดออกเสียง "' + esc(q.word) + '" (Voice Crit x2 XP!)</button>',
          '<div id="b3dTrainMsg" class="text-center text-[11px] font-bold text-emerald-300 min-h-[16px]"></div>',
        '</div>'
      ].join('');

      this.bindPetSelectorStrip(body, () => {
        this.currentQuiz = null;
        this.renderTrainTab();
      });

      document.getElementById('b3dTrainSpSpeak').onclick = () => B3D.Assets.speak(sp.vocab.word + '. ' + sp.vocab.sample, false);
      document.getElementById('b3dTrainHear').onclick = () => B3D.Assets.speak(q.word, false);
      document.getElementById('b3dTrainSlow').onclick = () => B3D.Assets.speak(q.word, true);
      B3D.Assets.speak(q.word, false);

      const handleTrainSuccess = (isVoice, label) => {
        const PM = B3D.Pets.Manager;
        const PMod = B3D.Pets.Models;
        const xpAdd = isVoice ? 50 : 28;
        const res = PM.grantPetXp(pet.petUid, xpAdd, { wordLearned: true, voiceCrit: isVoice, trainingSession: true });
        PM.accelerateIncubatorByStudy(null, isVoice ? 2 : 1);

        B3D.Assets.playSfx('hatch');
        if (PMod) PMod.playPetCry(pet.speciesId, 'happy');
        const eng = B3D.ZoneManager && B3D.ZoneManager.engine;
        if (eng && eng.pet && PMod) PMod.triggerEmote(eng.pet, 'cheer');

        // บันทึก SRS เข้าฐานข้อมูลหลักถ้าเป็นคำจาก Google Sheets
        if (q.fromSheet) {
          B3D.DataStore.claimReward('pet_train_' + q.id + '_' + Date.now(), {
            zoneId: 'plaza', logQuest: false, xp: isVoice ? 12 : 6, gold: isVoice ? 8 : 4,
            srs: [{ id: q.id, type: 'vocab', isCorrect: true }]
          });
        }

        let msg = label + ' (+' + xpAdd + ' Pet XP • เร่งเวลาฟักไข่แล้ว!)';
        if (res && res.levelsGained > 0) msg += ' 🎉 LEVEL UP → Lv.' + res.pet.level + '!';
        if (res && res.unlockedSkills && res.unlockedSkills.length > 0) {
          msg += ' ⚡ ปลดล็อกสกิลใหม่: ' + res.unlockedSkills[0].name + '!';
        }
        const mEl = document.getElementById('b3dTrainMsg');
        if (mEl) mEl.textContent = msg;
        this.updateHeaderSub();

        setTimeout(() => {
          this.currentQuiz = null;
          if (this.activeTab === 'train') this.renderTrainTab();
        }, 950);
      };

      body.querySelectorAll('[data-topt]').forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.topt === q.meaning) {
            body.querySelectorAll('[data-topt]').forEach((b) => { b.disabled = true; });
            handleTrainSuccess(false, '✅ ถูกต้อง! ' + q.word + ' = ' + q.meaning);
          } else {
            B3D.Assets.playSfx('oof');
            btn.disabled = true;
            btn.classList.add('opacity-35');
            B3D.Assets.speak(q.word, true);
          }
        };
      });

      document.getElementById('b3dTrainVoiceBtn').onclick = () => {
        const mEl = document.getElementById('b3dTrainMsg');
        B3D.Assets.listenVoice(
          q.word,
          (ok, heard) => {
            if (ok) handleTrainSuccess(true, '🎙️ ออกเสียงเยี่ยมมาก ("' + heard + '")!');
            else if (mEl) mEl.textContent = '🎙️ ได้ยิน "' + heard + '" — ลองพูดคำว่า "' + q.word + '" อีกครั้งนะ!';
          },
          (st) => { if (mEl) mEl.textContent = st; }
        );
      };
    }

    pickNextTrainQuiz(sp) {
      // สลับคำศัพท์ประจำตัวของสัตว์เลี้ยง (25%) กับคลังคำศัพท์จาก Google Sheets (75%)
      if (Math.random() < 0.28 || !this.trainWords.length) {
        const others = Object.values(B3D.Pets.Data.SPECIES)
          .filter((x) => x.id !== sp.id)
          .map((x) => x.vocab.meaning);
        this.currentQuiz = {
          id: 'sp_' + sp.id,
          word: sp.vocab.word,
          meaning: sp.vocab.meaning,
          d: B3D.Assets.shuffle(others).slice(0, 2),
          fromSheet: false
        };
      } else {
        const pick = this.trainWords[this.trainIdx % this.trainWords.length];
        this.trainIdx += 1;
        this.currentQuiz = pick;
      }
    }

    // ==================== TAB 3: EVOLUTION SANCTUARY (4 STAGES & BRANCHES) ====================
    renderEvolveTab() {
      const body = document.getElementById('b3dAdvPetBody');
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const pet = this.getSelectedPet();
      if (!pet) return;

      const sp = PD.SPECIES[pet.speciesId] || PD.SPECIES.ember_pup;
      const curSpec = PD.getStageSpec(pet.speciesId, pet.stage, pet.branchId);
      const opts = PM.getEvolutionOptions(pet.petUid);

      const revealHtml = this.evoReveal
        ? '<div class="rounded-2xl bg-gradient-to-r from-amber-500/25 via-pink-500/25 to-cyan-500/25 border-2 border-yellow-300 p-3 text-center space-y-1 animate-pulse">' +
            '<div class="text-lg font-black text-yellow-300">✨ EVOLUTION COMPLETE!! ✨</div>' +
            '<div class="text-sm font-extrabold text-white">' + esc(this.evoReveal.pet.nickname) + ' วิวัฒนาการเป็น ' + esc(this.evoReveal.stageSpec.name) + ' (Stage ' + this.evoReveal.pet.stage + ') แล้ว!</div>' +
          '</div>'
        : '';

      const optionsHtml = pet.stage >= 4
        ? '<div class="rounded-2xl bg-emerald-950/60 border border-emerald-400/50 p-4 text-center space-y-1"><div class="text-3xl">👑✨</div><div class="font-black text-yellow-300 text-sm">ร่างสูงสุด Mega Awakened (Stage 4/4) แล้ว!</div><div class="text-[11px] text-emerald-200">คู่หูของคุณปลดล็อกพลังและสกิลสูงสุดครบสมบูรณ์แล้ว</div></div>'
        : '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' + opts.map((o) =>
            '<div class="rounded-2xl bg-slate-900 border-2 p-3 space-y-2 ' + (o.canEvolve ? 'border-yellow-300 shadow-lg' : 'border-slate-700') + '">' +
              '<div class="flex justify-between items-center">' +
                '<span class="font-black text-white text-sm">' + (o.branchId === 'scholar' ? '📚 ' : '⚔️ ') + esc(o.name) + '</span>' +
                '<span class="px-2 py-0.5 rounded bg-purple-700 text-white text-[9px] font-bold">Stage ' + o.nextStage + '</span>' +
              '</div>' +
              '<div class="text-[11px] text-cyan-200">' + esc(o.title) + '</div>' +
              '<div class="text-[10px] space-y-0.5 ' + (o.canEvolve ? 'text-emerald-300 font-bold' : 'text-rose-300') + '">' +
                (o.canEvolve ? '✅ เงื่อนไขครบทั้งหมด พร้อมวิวัฒนาการทันที!' : ('🔒 ยังขาด: ' + esc(o.missing.join(' • ')))) +
              '</div>' +
              '<button type="button" data-evobranch="' + esc(o.branchId) + '" ' + (o.canEvolve ? '' : 'disabled') + ' class="w-full py-2 rounded-xl font-black text-xs transition ' +
                (o.canEvolve ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 hover:brightness-110' : 'bg-slate-800 text-slate-500 cursor-not-allowed') + '">✨ เริ่มพิธีวิวัฒนาการ!</button>' +
            '</div>'
          ).join('') + '</div>';

      body.innerHTML = [
        this.renderPetSelectorStrip(),
        revealHtml,
        '<div class="rounded-xl bg-slate-900 border border-purple-400/50 p-3 flex justify-between items-center">',
          '<div>',
            '<div class="font-black text-white text-sm">' + sp.icon + ' ' + esc(pet.nickname) + ' — ' + esc(curSpec.name) + '</div>',
            '<div class="text-[10px] text-slate-300">Stage ' + pet.stage + '/4 • Lv.' + pet.level + ' • คำศัพท์ ' + pet.englishMastery.wordsLearned + ' • Voice ' + pet.englishMastery.voiceCrits + ' • ฝึก ' + pet.englishMastery.trainingSessions + ' ครั้ง</div>',
          '</div>',
          '<button type="button" id="b3dEvoGoTrain" class="px-2.5 py-1.5 rounded-lg bg-sky-600 text-white font-bold text-[10px] shrink-0">🎓 ไปฝึกเพิ่ม</button>',
        '</div>',
        optionsHtml
      ].join('');

      this.bindPetSelectorStrip(body, () => {
        this.evoReveal = null;
        this.renderEvolveTab();
      });

      document.getElementById('b3dEvoGoTrain').onclick = () => this.switchTab('train');

      body.querySelectorAll('[data-evobranch]').forEach((btn) => {
        btn.onclick = () => {
          const res = PM.evolvePet(pet.petUid, btn.dataset.evobranch);
          if (!res.ok) {
            alert(res.reason);
            return;
          }
          this.evoReveal = res;
          B3D.Assets.playSfx('hatch');
          B3D.Assets.Music.setSituation('victory');
          B3D.Assets.speak('Evolution complete! ' + res.stageSpec.name + '!', false);
          this.updateHeaderSub();
          this.renderEvolveTab();
        };
      });
    }

    // ==================== TAB 4: HATCHERY & TRANSPARENT DROP RATES ====================
    renderHatchTab() {
      const body = document.getElementById('b3dAdvPetBody');
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const ap = PM.ensureStore();
      const gold = B3D.DataStore.get().stats.gold;

      const revealHtml = this.hatchReveal
        ? (() => {
            const p = this.hatchReveal.pet;
            const sp = PD.SPECIES[p.speciesId];
            const rar = PD.RARITIES[p.rarity];
            return (
              '<div class="rounded-2xl bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 border-2 border-yellow-300 p-3.5 text-center space-y-1.5">' +
                '<div class="text-xs font-black text-yellow-300">🎉 HATCHED NEW COMPANION!' + (this.hatchReveal.shiny ? ' ✨ SHINY VARIANT!' : '') + '</div>' +
                '<div class="text-4xl">' + sp.icon + '</div>' +
                '<div class="text-base font-black text-white">' + esc(p.nickname) + ' (' + esc(sp.th) + ')</div>' +
                '<div><span class="px-2 py-0.5 rounded-full text-[10px] font-black ' + rar.badgeCls + '">' + rar.label + ' • ' + rar.th + '</span></div>' +
                '<div class="text-[11px] text-cyan-200">คำศัพท์ประจำตัว: <b>' + esc(sp.vocab.word.toUpperCase()) + '</b> (' + esc(sp.vocab.meaning) + ')</div>' +
                '<button type="button" id="b3dHatchEquipNow" class="mt-1 px-4 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs">🐾 พาตัวนี้เดินตามทันที</button>' +
              '</div>'
            );
          })()
        : '';

      const incHtml = ap.incubators.length === 0
        ? '<div class="rounded-xl bg-slate-900 border border-slate-700 p-4 text-center text-slate-400">ตู้ฟักไข่ว่างอยู่ (0/' + ap.maxIncubators + ') — ซื้อไข่นักสำรวจด้านล่าง หรือรับไข่พิเศษฟรีจากภารกิจ 6 โซน!</div>'
        : '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' + ap.incubators.map((egg) => {
            const spec = PD.EGG_CATALOG[egg.eggTypeId] || PD.EGG_CATALOG.standard_egg;
            const st = PM.getIncubatorStatus(egg);
            return (
              '<div class="rounded-xl bg-slate-900 border-2 p-2.5 space-y-1.5 ' + (st.ready ? 'border-emerald-400' : 'border-sky-500/50') + '">' +
                '<div class="font-black text-white text-xs">' + spec.icon + ' ' + esc(spec.th) + '</div>' +
                '<div data-inc-timer="' + esc(egg.eggUid) + '" class="text-[11px] font-bold ' + (st.remainSec <= 0 ? 'text-emerald-300' : 'text-amber-300') + '">' +
                  (st.remainSec <= 0 ? '⏱️ เวลาครบแล้ว!' : ('⏱️ เหลือ ' + st.remainSec + ' วินาที')) +
                '</div>' +
                '<div class="text-[10px] text-cyan-200">📚 ฝึกคำศัพท์: ' + egg.studyProgress + ' / ' + egg.studyRequired + '</div>' +
                (st.ready
                  ? '<button type="button" data-hatchuid="' + esc(egg.eggUid) + '" class="w-full py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[11px] animate-pulse">🐣 ฟักไข่เลย!</button>'
                  : '<button type="button" data-studyboost="1" class="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px]">🎓 ฝึกภาษาเร่งเวลา (-15วิ)</button>') +
              '</div>'
            );
          }).join('') + '</div>';

      // Transparent Drop Rates Table (All 7 Rarities — No Pay-to-Win)
      const rarKeys = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'secret'];
      const rateRows = Object.values(PD.EGG_CATALOG).map((eg) =>
        '<tr class="border-t border-slate-800">' +
          '<td class="py-1.5 pr-2 font-bold text-white whitespace-nowrap">' + eg.icon + ' ' + esc(eg.th) + '</td>' +
          rarKeys.map((rk) => '<td class="py-1.5 px-1 text-center text-[10px] ' + (eg.rates[rk] > 0 ? 'text-slate-200' : 'text-slate-600') + '">' + eg.rates[rk] + '%</td>').join('') +
        '</tr>'
      ).join('');

      body.innerHTML = [
        revealHtml,
        '<div class="flex justify-between items-center bg-slate-900 border border-amber-400/40 rounded-xl px-3 py-2">',
          '<div class="text-[11px]"><b class="text-amber-300">🥚 ซื้อไข่นักสำรวจ (Explorer Egg)</b><div class="text-[10px] text-slate-400">การันตี Epic ทุก 15 ฟอง (' + ap.pity.hatchesSinceEpic + '/15) • Legendary ทุก 40 ฟอง (' + ap.pity.hatchesSinceLegendary + '/40)</div></div>',
          '<button type="button" id="b3dBuyStdEgg" ' + (gold < 60 ? 'disabled' : '') + ' class="shrink-0 px-3 py-1.5 rounded-xl font-black text-xs ' + (gold >= 60 ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500') + '">ซื้อ 60 💰</button>',
        '</div>',
        '<div><div class="font-bold text-cyan-300 mb-1">🧪 ตู้ฟักไข่ของคุณ (' + ap.incubators.length + '/' + ap.maxIncubators + ')</div>' + incHtml + '</div>',
        '<div class="rounded-xl bg-slate-900/90 border border-slate-700 p-2.5 overflow-x-auto">',
          '<div class="font-bold text-amber-300 mb-1.5 text-[11px]">📊 ตารางอัตราการฟักไข่โปร่งใส (Transparent Drop Rates — ไม่มีการเติมเงิน)</div>',
          '<table class="w-full text-[10px]"><thead><tr class="text-slate-400"><th class="text-left pb-1">ชนิดไข่</th>' +
            rarKeys.map((rk) => '<th class="pb-1 px-1">' + PD.RARITIES[rk].label.slice(0, 4) + '</th>').join('') +
          '</tr></thead><tbody>' + rateRows + '</tbody></table>',
        '</div>'
      ].join('');

      if (this.hatchReveal) {
        const eqBtn = document.getElementById('b3dHatchEquipNow');
        if (eqBtn) {
          eqBtn.onclick = () => {
            PM.equipPet(this.hatchReveal.pet.petUid);
            this.selectedPetUid = this.hatchReveal.pet.petUid;
            B3D.Assets.playSfx('pop');
            this.switchTab('barn');
          };
        }
      }

      document.getElementById('b3dBuyStdEgg').onclick = () => {
        const res = PM.addEggToIncubator('standard_egg', 'shop');
        if (!res.ok) alert(res.reason);
        else {
          B3D.Assets.playSfx('pickup');
          this.updateHeaderSub();
          this.renderHatchTab();
        }
      };

      body.querySelectorAll('[data-studyboost]').forEach((btn) => {
        btn.onclick = () => this.switchTab('train');
      });

      body.querySelectorAll('[data-hatchuid]').forEach((btn) => {
        btn.onclick = () => {
          const res = PM.hatchIncubator(btn.dataset.hatchuid);
          if (!res.ok) {
            alert(res.reason);
            return;
          }
          this.hatchReveal = res;
          B3D.Assets.playSfx('hatch');
          B3D.Assets.Music.setSituation('victory');
          if (B3D.Pets.Models) B3D.Pets.Models.playPetCry(res.pet.speciesId, 'happy');
          B3D.Assets.speak('Congratulations! You hatched ' + res.pet.nickname + '!', false);
          this.updateHeaderSub();
          this.renderHatchTab();
        };
      });
    }

    updateIncubatorCountdowns() {
      const PM = B3D.Pets.Manager;
      const ap = PM.ensureStore();
      let needFullRefresh = false;
      ap.incubators.forEach((egg) => {
        const el = document.querySelector('[data-inc-timer="' + egg.eggUid + '"]');
        if (!el) return;
        const st = PM.getIncubatorStatus(egg);
        if (st.remainSec <= 0) {
          if (el.textContent.indexOf('เหลือ') !== -1) needFullRefresh = true;
        } else {
          el.textContent = '⏱️ เหลือ ' + st.remainSec + ' วินาที';
        }
      });
      if (needFullRefresh) this.renderHatchTab();
    }

    // ==================== TAB 5: RARE EXCHANGE & 12-SPECIES PET DEX ====================
    renderDexAndExchangeTab() {
      const body = document.getElementById('b3dAdvPetBody');
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const PMod = B3D.Pets.Models;
      const ownedSpecies = new Set(PM.getRoster().map((p) => p.speciesId));

      const exHtml = PD.EXCHANGE_RECIPES.map((rec) => {
        const sp = PD.SPECIES[rec.speciesId];
        const rar = PD.RARITIES[sp.rarity];
        const isHi = this.highlightRecipeId === rec.id;
        const costParts = (rec.costItems || []).map((c) => c.id + ' ×' + c.qty);
        if (rec.costGold > 0) costParts.push(rec.costGold + ' Gold');
        if (rec.requiresAchievement) costParts.push('🎖️ ' + rec.requiresAchievement);
        if (rec.requiresVoiceCrits) costParts.push('🎙️ Voice ×' + rec.requiresVoiceCrits);

        return (
          '<div class="rounded-xl bg-slate-900 border-2 p-2.5 flex items-center justify-between gap-2 ' + (isHi ? 'border-cyan-400 shadow-lg' : 'border-slate-700') + '">' +
            '<div class="min-w-0">' +
              '<div class="flex items-center gap-1.5 flex-wrap">' +
                '<span class="font-black text-white text-xs">' + esc(rec.title) + '</span>' +
                '<span class="px-1.5 py-0.5 rounded text-[9px] font-black ' + rar.badgeCls + '">' + rar.label + '</span>' +
              '</div>' +
              '<div class="text-[10px] text-slate-300">' + esc(rec.desc) + '</div>' +
              '<div class="text-[10px] text-amber-300 font-bold mt-0.5">เงื่อนไข: ' + esc(costParts.join(' + ')) + '</div>' +
            '</div>' +
            '<button type="button" data-craftrec="' + esc(rec.id) + '" class="shrink-0 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-[11px]">🎁 แลกรับ</button>' +
          '</div>'
        );
      }).join('');

      const dexHtml = Object.values(PD.SPECIES).map((sp) => {
        const rar = PD.RARITIES[sp.rarity];
        const elem = PD.ELEMENTS[sp.element];
        const has = ownedSpecies.has(sp.id);
        return (
          '<button type="button" data-dexsp="' + esc(sp.id) + '" class="p-2 rounded-xl border text-left transition ' +
            (has ? 'bg-slate-900 border-emerald-400/60 hover:border-yellow-300' : 'bg-slate-950/70 border-slate-800 opacity-75 hover:opacity-100') + '">' +
            '<div class="flex justify-between items-center">' +
              '<span class="text-xl">' + sp.icon + '</span>' +
              '<span class="px-1.5 py-0.5 rounded text-[8px] font-black ' + rar.badgeCls + '">' + rar.label + '</span>' +
            '</div>' +
            '<div class="font-extrabold text-white text-[11px] truncate mt-1">' + esc(sp.name) + '</div>' +
            '<div class="text-[9px] text-cyan-200 truncate">' + elem.icon + ' ' + esc(sp.vocab.word.toUpperCase()) + ' (' + esc(sp.vocab.meaning) + ')</div>' +
            '<div class="text-[9px] mt-0.5 ' + (has ? 'text-emerald-300 font-bold' : 'text-slate-500') + '">' + (has ? '✅ สะสมแล้ว • แตะฟังเสียง' : '🔒 ยังไม่พบ') + '</div>' +
          '</button>'
        );
      }).join('');

      body.innerHTML = [
        '<div><div class="font-bold text-purple-300 mb-1.5">🎁 ร้านแลกสัตว์เลี้ยงหายาก & วิหารลับ (Guaranteed — ไม่ต้องพึ่งดวง)</div><div class="space-y-1.5">' + exHtml + '</div></div>',
        '<div><div class="font-bold text-cyan-300 mb-1.5">📖 สารานุกรมสัตว์เลี้ยง Pet Dex (' + ownedSpecies.size + '/' + Object.keys(PD.SPECIES).length + ' สายพันธุ์)</div><div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">' + dexHtml + '</div></div>'
      ].join('');

      body.querySelectorAll('[data-craftrec]').forEach((btn) => {
        btn.onclick = () => {
          const res = PM.exchangeRecipeForPet(btn.dataset.craftrec);
          if (!res.ok) {
            alert(res.reason);
            return;
          }
          B3D.Assets.playSfx('hatch');
          if (PMod) PMod.playPetCry(res.pet.speciesId, 'happy');
          B3D.Assets.speak('Unlocked ' + res.pet.nickname + '!', false);
          this.selectedPetUid = res.pet.petUid;
          this.updateHeaderSub();
          this.switchTab('barn');
        };
      });

      body.querySelectorAll('[data-dexsp]').forEach((btn) => {
        btn.onclick = () => {
          const sp = PD.SPECIES[btn.dataset.dexsp];
          if (!sp) return;
          if (PMod) PMod.playPetCry(sp.id, 'happy');
          B3D.Assets.speak(sp.name + '! ' + sp.vocab.word, false);
        };
      });
    }
  }

  B3D.Pets.UI = new PetUIController();
})();
