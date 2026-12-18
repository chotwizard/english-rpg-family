/**
 * blox3d/pets/petBattle.js (Phase 4D Production — Complete)
 * 3D Turn-Based Pet Battle Arena & Server-Authoritative Online PvP Client
 * - Renders live 3D Battle Fighters & Elemental VFX inside Blox Plaza Colosseum
 * - Online PvP Matchmaking + Server-Authoritative Turn Resolution (PetServer.gs)
 * - Arena Bot Trial (Server) + Offline Practice Fallback (if GAS not yet deployed)
 * - English Voice Pronunciation Skill Boost (+20% Damage + Pet English XP)
 * - Ranked Leaderboard, Battle History & Idempotent Reward Settlement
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

  class PetBattleController {
    constructor() {
      this.mode = 'PVP';          // PVP | BOT | LOCAL_PRACTICE
      this.authoritative = true;
      this.serverOnline = false;
      this.lobbyData = null;

      this.matchId = '';
      this.status = 'IDLE';       // IDLE | WAITING | ACTIVE | FINISHED
      this.turnNumber = 1;
      this.activePlayerId = '';
      this.winnerId = '';
      this.state = null;
      this.busy = false;
      this.voiceBoostReady = false;
      this.settledMatches = new Set();

      this.pollTimer = null;
      this.animRaf = null;
      this.lastAnimTs = 0;

      // 3D Live Colosseum Stage Objects (reuses active Plaza WebGL context)
      this.stageGroup = null;
      this.meshP1 = null;
      this.meshP2 = null;
      this.projectiles = [];
    }

    getMyUserId() {
      try {
        if (typeof activeUserId !== 'undefined' && activeUserId) return String(activeUserId);
        if (typeof authSession !== 'undefined' && authSession && authSession.member && authSession.member.userId) {
          return String(authSession.member.userId);
        }
      } catch (e) {}
      const storeUid = B3D.DataStore.get().profile.userId;
      if (storeUid && storeUid !== 'guest') return String(storeUid);
      if (this.state && this.state.p1 && (this.mode === 'BOT' || this.mode === 'LOCAL_PRACTICE')) {
        return String(this.state.p1.ownerId);
      }
      return String(storeUid || 'guest');
    }

    setBattleChromeHidden(hidden) {
      ['#b3dJoyPad', '.b3d-act-zone', '#b3dTopHud', '#b3dBottomBar', '#b3dLabelsLayer'].forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) el.classList.toggle('hidden', Boolean(hidden));
      });
    }

    setPlazaActorsVisible(visible) {
      const zm = B3D.ZoneManager;
      const eng = zm && zm.engine;
      if (eng) {
        if (eng.avatar) eng.avatar.visible = visible;
        if (eng.pet) eng.pet.visible = visible;
        if (eng.guideArrow && !visible) eng.guideArrow.visible = false;
      }
      if (zm && zm.scene) {
        zm.scene.children.forEach((ch) => {
          if (ch && ch.userData && (ch.userData.demoA || ch.userData.demoB)) {
            if (ch.userData.demoA) ch.userData.demoA.visible = visible;
            if (ch.userData.demoB) ch.userData.demoB.visible = visible;
          }
        });
      }
    }

    // ==================== 1. INJECT BATTLE UI INSIDE 3D VIEWPORT ====================
    ensureUiInjected() {
      if (document.getElementById('b3dPetBattleLobby')) return;
      const wrap = document.getElementById('b3dViewportWrap') || document.body;

      const lobbyHtml = [
        '<div id="b3dPetBattleLobby" class="hidden absolute inset-2 z-50 bg-slate-950/95 backdrop-blur-md border-2 border-rose-400/80 rounded-2xl p-3 flex flex-col gap-2.5 overflow-y-auto shadow-2xl">',
          '<div class="flex justify-between items-center border-b border-slate-700 pb-2">',
            '<div>',
              '<div class="font-black text-rose-300 text-sm">⚔️ Pet Battle Colosseum — Online PvP & Ranked Arena</div>',
              '<div id="b3dPbAuthTag" class="text-[10px] text-emerald-300 font-bold">🛡️ Server-Authoritative Anti-Cheat</div>',
            '</div>',
            '<button type="button" id="b3dPbLobbyClose" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs">✕</button>',
          '</div>',
          '<div class="grid grid-cols-3 gap-1.5 text-xs font-extrabold">',
            '<button type="button" data-pbtab="play" class="b3d-pb-tab py-1.5 rounded-xl bg-rose-600 text-white">⚔️ จับคู่ประลอง</button>',
            '<button type="button" data-pbtab="rank" class="b3d-pb-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">🏆 จัดอันดับ</button>',
            '<button type="button" data-pbtab="hist" class="b3d-pb-tab py-1.5 rounded-xl bg-slate-800 text-slate-300">📜 ประวัติ</button>',
          '</div>',
          '<div id="b3dPbLobbyBody" class="space-y-2.5 text-xs text-slate-200 flex-1"></div>',
        '</div>'
      ].join('');

      const hudHtml = [
        '<div id="b3dPetBattleHud" class="hidden absolute inset-0 z-40 pointer-events-none flex flex-col justify-between p-2">',
          // TOP MATCHUP BAR
          '<div class="pointer-events-auto rounded-2xl bg-slate-950/90 backdrop-blur-md border-2 border-rose-400/70 p-2.5 space-y-2 shadow-2xl">',
            '<div class="flex items-center justify-between gap-2 text-[10px]">',
              '<span id="b3dPbModePill" class="px-2 py-0.5 rounded-full bg-rose-600 text-white font-black">⚔️ ONLINE PvP</span>',
              '<span id="b3dPbTurnPill" class="font-black text-yellow-300">TURN 1</span>',
              '<button type="button" id="b3dPbForfeitBtn" class="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-rose-700 text-slate-200 font-bold">🏳️ ออก / ยอมแพ้</button>',
            '</div>',
            '<div class="grid grid-cols-2 gap-2.5">',
              '<div class="space-y-1">',
                '<div class="flex justify-between text-[11px] font-extrabold"><span id="b3dPbP1Name" class="text-sky-300 truncate">P1</span><span id="b3dPbP1HpTxt" class="text-white">100/100</span></div>',
                '<div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-sky-400/40"><div id="b3dPbP1HpBar" class="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300" style="width:100%"></div></div>',
                '<div id="b3dPbP1Meta" class="text-[9px] text-slate-300 truncate"></div>',
              '</div>',
              '<div class="space-y-1">',
                '<div class="flex justify-between text-[11px] font-extrabold"><span id="b3dPbP2Name" class="text-rose-300 truncate">P2</span><span id="b3dPbP2HpTxt" class="text-white">100/100</span></div>',
                '<div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-rose-400/40"><div id="b3dPbP2HpBar" class="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300" style="width:100%"></div></div>',
                '<div id="b3dPbP2Meta" class="text-[9px] text-slate-300 truncate"></div>',
              '</div>',
            '</div>',
          '</div>',

          // BOTTOM COMMAND DECK / WAITING / RESULT
          '<div class="pointer-events-auto rounded-2xl bg-slate-950/92 backdrop-blur-md border-2 border-amber-400/70 p-2.5 space-y-2 shadow-2xl">',
            '<div id="b3dPbLog" class="text-[11px] font-bold text-cyan-200 text-center min-h-[18px] truncate">เตรียมพร้อมเข้าสู่การประลอง!</div>',
            '<div id="b3dPbWaitBox" class="hidden text-center py-2 space-y-1">',
              '<div id="b3dPbWaitTitle" class="text-xs font-extrabold text-amber-300 animate-pulse">⏳ กำลังรอคู่ต่อสู้...</div>',
              '<div id="b3dPbRoomCode" class="text-[10px] text-slate-300"></div>',
            '</div>',
            '<div id="b3dPbResultBox" class="hidden text-center py-1.5 space-y-2">',
              '<div id="b3dPbResTitle" class="text-base font-black text-yellow-300">🏆 VICTORY!</div>',
              '<div id="b3dPbResDetail" class="text-[11px] text-slate-200"></div>',
              '<button type="button" id="b3dPbResBackBtn" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-black text-xs">🏟️ กลับหน้าสนาม Colosseum</button>',
            '</div>',
            '<div id="b3dPbCommandDeck" class="space-y-2">',
              '<div class="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-2.5 py-1.5 border border-pink-500/40">',
                '<span id="b3dPbVoiceStatus" class="text-[10px] text-pink-200 font-bold truncate">🎙️ พูดคำศัพท์ภาษาอังกฤษเพื่อบัฟพลังโจมตี +20%!</span>',
                '<button type="button" id="b3dPbVoiceBtn" class="shrink-0 px-2.5 py-1 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-[10px] font-black">🎙️ พูดบัฟ +20%</button>',
              '</div>',
              '<div id="b3dPbSkillsGrid" class="grid grid-cols-2 sm:grid-cols-4 gap-1.5"></div>',
            '</div>',
          '</div>',
        '</div>'
      ].join('');

      wrap.insertAdjacentHTML('beforeend', lobbyHtml + hudHtml);

      document.getElementById('b3dPbLobbyClose').addEventListener('click', () => {
        document.getElementById('b3dPetBattleLobby').classList.add('hidden');
      });
      document.querySelectorAll('.b3d-pb-tab').forEach((btn) => {
        btn.addEventListener('click', () => this.renderLobbyTab(btn.dataset.pbtab));
      });
      document.getElementById('b3dPbForfeitBtn').addEventListener('click', () => this.handleForfeitOrExit());
      document.getElementById('b3dPbVoiceBtn').addEventListener('click', () => this.triggerVoiceBoost());
      document.getElementById('b3dPbResBackBtn').addEventListener('click', () => {
        this.exitBattleHud();
        this.openLobby();
      });
    }

    // ==================== 2. LOBBY, SERVER SYNC & LEADERBOARD ====================
    async openLobby() {
      this.ensureUiInjected();
      const lobby = document.getElementById('b3dPetBattleLobby');
      const body = document.getElementById('b3dPbLobbyBody');
      lobby.classList.remove('hidden');
      body.innerHTML = '<div class="text-center py-8 text-cyan-300 font-bold">⏳ กำลังซิงก์สัตว์เลี้ยงและเชื่อมต่อเซิร์ฟเวอร์จัดอันดับ...</div>';

      const PM = B3D.Pets.Manager;
      PM.ensureStore();
      this.lobbyData = null;
      this.serverOnline = false;

      if (typeof window.apiCall === 'function') {
        try {
          await window.apiCall('pet_sync_roster', { roster: PM.getRoster() });
          const res = await window.apiCall('pet_pvp_get_lobby', {});
          if (res && res.ok && res.data) {
            this.lobbyData = res.data;
            this.serverOnline = true;
          }
        } catch (err) {
          this.serverOnline = false;
        }
      }

      const tag = document.getElementById('b3dPbAuthTag');
      if (tag) {
        tag.textContent = this.serverOnline
          ? '🛡️ Server-Authoritative Online (ยืนยันค่าสถานะบนเซิร์ฟเวอร์แล้ว)'
          : '⚠️ โหมดฝึกซ้อมออฟไลน์ (Deploy PetServer.gs ใน Apps Script เพื่อเปิด Online PvP)';
        tag.className = 'text-[10px] font-bold ' + (this.serverOnline ? 'text-emerald-300' : 'text-amber-300');
      }

      this.renderLobbyTab('play');
    }

    renderLobbyTab(tab) {
      document.querySelectorAll('.b3d-pb-tab').forEach((b) => {
        const active = b.dataset.pbtab === tab;
        b.className = 'b3d-pb-tab py-1.5 rounded-xl ' + (active ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300');
      });

      const body = document.getElementById('b3dPbLobbyBody');
      const PM = B3D.Pets.Manager;
      const PD = B3D.Pets.Data;
      const eq = PM.getEquippedPet();
      const sp = PD.SPECIES[eq.speciesId] || PD.SPECIES.ember_pup;
      const rar = PD.RARITIES[eq.rarity] || PD.RARITIES.common;
      const elem = PD.ELEMENTS[eq.element] || PD.ELEMENTS.fire;
      const rank = (this.lobbyData && this.lobbyData.myRank) || PM.ensureStore().ranked;

      if (tab === 'play') {
        const waitingRooms = (this.lobbyData && this.lobbyData.waitingRooms) || [];
        const activeMatches = (this.lobbyData && this.lobbyData.activeMatches) || [];

        const roomsHtml = waitingRooms.length > 0
          ? waitingRooms.map((rm) =>
              '<div class="flex justify-between items-center bg-slate-900 border border-rose-500/40 rounded-xl p-2">' +
                '<div><div class="font-extrabold text-white">⚔️ ' + esc(rm.p1Name) + ' กำลังรอคู่ต่อสู้!</div><div class="text-[10px] text-slate-400">Room: ' + esc(rm.matchId) + '</div></div>' +
                '<button type="button" data-joinmatch="' + esc(rm.matchId) + '" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px]">เข้าร่วมสู้ ▶</button>' +
              '</div>'
            ).join('')
          : '<div class="text-[11px] text-slate-400 text-center py-2">ยังไม่มีห้องรอจับคู่ — กด "🌐 จับคู่ Online PvP" เพื่อเปิดห้องได้เลย!</div>';

        const resumeHtml = activeMatches.length > 0
          ? '<div class="space-y-1.5"><div class="font-bold text-amber-300">🔥 แมตช์ที่กำลังเปิดค้างอยู่</div>' +
            activeMatches.map((am) =>
              '<div class="flex justify-between items-center bg-amber-950/50 border border-amber-400/50 rounded-xl p-2">' +
                '<div><div class="font-bold text-white">' + esc(am.p1Name) + ' vs ' + esc(am.p2Name || 'รอคู่แข่ง') + '</div><div class="text-[10px] text-amber-200">' + esc(am.status) + ' • Turn ' + am.turnNumber + '</div></div>' +
                '<button type="button" data-resumematch="' + esc(am.matchId) + '" class="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px]">กลับเข้าสนาม</button>' +
              '</div>'
            ).join('') + '</div>'
          : '';

        body.innerHTML = [
          '<div class="rounded-xl bg-slate-900 border border-cyan-400/50 p-3 flex items-center justify-between gap-2">',
            '<div>',
              '<div class="flex items-center gap-1.5 flex-wrap">',
                '<span class="text-xl">' + sp.icon + '</span>',
                '<span class="font-black text-white text-sm">' + esc(eq.nickname) + '</span>',
                '<span class="px-1.5 py-0.5 rounded text-[9px] font-black ' + rar.badgeCls + '">' + rar.label + '</span>',
                '<span class="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[9px] font-bold">' + elem.icon + ' ' + elem.th + '</span>',
              '</div>',
              '<div class="text-[11px] text-cyan-200 mt-1">Lv.' + eq.level + ' • Stage ' + eq.stage + ' • ❤️' + eq.stats.hp + ' ⚔️' + eq.stats.atk + ' 🛡️' + eq.stats.def + ' ⚡' + eq.stats.spd + '</div>',
            '</div>',
            '<div class="text-right shrink-0">',
              '<div class="text-[10px] text-slate-400">Ranked Rating</div>',
              '<div class="text-base font-black text-yellow-300">🏆 ' + (rank.rating || 1000) + '</div>',
            '</div>',
          '</div>',
          resumeHtml,
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">',
            '<button type="button" id="b3dPbStartPvp" class="py-3 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 font-black text-white shadow-lg">🌐 จับคู่ Online PvP (Ranked)</button>',
            '<button type="button" id="b3dPbStartBot" class="py-3 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:brightness-110 font-black text-white shadow-lg">🤖 Arena Trial (ฝึกสู้จัดอันดับ)</button>',
          '</div>',
          '<div class="space-y-1.5">',
            '<div class="flex justify-between items-center"><span class="font-bold text-rose-300">🏟️ ห้อง Online PvP ที่รอคู่ต่อสู้</span><button type="button" id="b3dPbRefresh" class="text-[10px] text-cyan-300 underline">🔄 รีเฟรช</button></div>',
            roomsHtml,
          '</div>'
        ].join('');

        document.getElementById('b3dPbStartPvp').onclick = () => this.startMatch('PVP', '');
        document.getElementById('b3dPbStartBot').onclick = () => this.startMatch('BOT', '');
        document.getElementById('b3dPbRefresh').onclick = () => this.openLobby();
        body.querySelectorAll('[data-joinmatch]').forEach((b) => {
          b.onclick = () => this.startMatch('PVP', b.dataset.joinmatch);
        });
        body.querySelectorAll('[data-resumematch]').forEach((b) => {
          b.onclick = () => this.resumeExistingMatch(b.dataset.resumematch);
        });
      } else if (tab === 'rank') {
        const list = (this.lobbyData && this.lobbyData.leaderboard) || [];
        body.innerHTML = list.length === 0
          ? '<div class="text-center py-6 text-slate-400">ยังไม่มีอันดับบนเซิร์ฟเวอร์ ลองลงประลองรอบแรกเพื่อขึ้นกระดาน!</div>'
          : '<div class="space-y-1.5">' + list.map((it, idx) =>
              '<div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-xl px-3 py-2">' +
                '<div class="flex items-center gap-2"><span class="font-black text-amber-300 w-6">#' + (idx + 1) + '</span><div><div class="font-bold text-white">' + esc(it.displayName) + '</div><div class="text-[10px] text-slate-400">คู่หู: ' + esc(it.bestPetName || '-') + ' • ชนะ ' + it.wins + ' / แพ้ ' + it.losses + '</div></div></div>' +
                '<div class="text-right"><div class="font-black text-yellow-300">🏆 ' + it.rating + '</div><div class="text-[10px] text-emerald-300">🔥 Streak ' + it.winStreak + '</div></div>' +
              '</div>'
            ).join('') + '</div>';
      } else {
        const hist = (this.lobbyData && this.lobbyData.recentHistory) || PM.ensureStore().ranked.history || [];
        body.innerHTML = hist.length === 0
          ? '<div class="text-center py-6 text-slate-400">ยังไม่มีประวัติการต่อสู้</div>'
          : '<div class="space-y-1.5">' + hist.slice(0, 12).map((h) =>
              '<div class="flex justify-between items-center bg-slate-900 border border-slate-700 rounded-xl px-3 py-2">' +
                '<div><div class="font-bold text-white">' + esc(h.p1Name || 'You') + ' vs ' + esc(h.p2Name || 'Rival') + '</div><div class="text-[10px] text-slate-400">' + esc(h.mode || 'PVP') + ' • ' + esc(h.matchId || '') + '</div></div>' +
                '<span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold text-[10px]">Winner: ' + esc(h.winnerId || '-') + '</span>' +
              '</div>'
            ).join('') + '</div>';
      }
    }

    // ==================== 3. START / RESUME MATCH ====================
    async startMatch(mode, joinMatchId) {
      const PM = B3D.Pets.Manager;
      const eq = PM.getEquippedPet();
      const eng = B3D.ZoneManager.engine;
      document.getElementById('b3dPetBattleLobby').classList.add('hidden');

      if (this.serverOnline && typeof window.apiCall === 'function') {
        try {
          if (eng) eng.setLoadingOverlay(true, '⚔️ กำลังเชื่อมต่อสนามประลอง...', 'ตรวจสอบค่าสถานะสัตว์เลี้ยงกับเซิร์ฟเวอร์...', 45);
          const res = await window.apiCall('pet_pvp_matchmake', { mode, petUid: eq.petUid, joinMatchId: joinMatchId || '' });
          if (eng) eng.setLoadingOverlay(false);
          if (!res || !res.ok || !res.data) throw new Error((res && res.message) || 'จับคู่ไม่สำเร็จ');
          this.authoritative = true;
          this.enterBattleHud(res.data);
          return;
        } catch (err) {
          if (eng) eng.setLoadingOverlay(false);
          if (mode === 'PVP') {
            if (eng) eng.showBanner('⚠️ ' + err.message, 'bg-rose-600 text-white');
            return;
          }
        }
      }

      if (mode === 'PVP') {
        if (eng) eng.showBanner('⚠️ Online PvP ต้อง Deploy PetServer.gs ก่อน — กด Arena Trial เพื่อทดสอบสู้ได้เลยครับ', 'bg-amber-400 text-slate-950');
        return;
      }
      this.startLocalPracticeBattle(eq);
    }

    async resumeExistingMatch(matchId) {
      document.getElementById('b3dPetBattleLobby').classList.add('hidden');
      try {
        const res = await window.apiCall('pet_pvp_get_state', { matchId });
        if (res && res.ok && res.data) {
          this.authoritative = true;
          this.enterBattleHud(res.data);
        }
      } catch (err) {
        const eng = B3D.ZoneManager.engine;
        if (eng) eng.showBanner('⚠️ โหลดแมตช์ไม่สำเร็จ: ' + err.message, 'bg-rose-600 text-white');
      }
    }

    startLocalPracticeBattle(eq) {
      const PD = B3D.Pets.Data;
      const sp1 = PD.SPECIES[eq.speciesId] || PD.SPECIES.ember_pup;
      const keys = Object.keys(PD.SPECIES);
      const botSp = PD.SPECIES[keys[Math.floor(Math.random() * keys.length)]];
      const botLv = Math.max(1, eq.level);
      const botStage = botLv >= 30 ? 4 : (botLv >= 18 ? 3 : (botLv >= 8 ? 2 : 1));
      const botRec = { speciesId: botSp.id, rarity: botSp.rarity, stage: botStage, branchId: 'striker', level: botLv };
      const botStats = PD.computePetStats(botRec);

      const mkCds = (arr) => { const o = {}; arr.forEach((s) => { o[s] = 0; }); return o; };
      const uid = this.getMyUserId();

      this.authoritative = false;
      this.enterBattleHud({
        matchId: 'LOCAL_' + Date.now().toString(36),
        mode: 'LOCAL_PRACTICE',
        status: 'ACTIVE',
        turnNumber: 1,
        activePlayerId: uid,
        state: {
          p1: {
            ownerId: uid, ownerName: B3D.DataStore.get().profile.displayName,
            petUid: eq.petUid, speciesId: eq.speciesId, nickname: eq.nickname,
            rarity: eq.rarity, element: eq.element, stage: eq.stage, branchId: eq.branchId,
            level: eq.level, appearance: eq.appearance, skills: eq.skills.slice(), cooldowns: mkCds(eq.skills),
            maxHp: eq.stats.hp, hp: eq.stats.hp, atk: eq.stats.atk, def: eq.stats.def, spd: eq.stats.spd,
            shield: 0, buffDefTurns: 0, buffSpdTurns: 0, burnTurns: 0, stunned: false
          },
          p2: {
            ownerId: 'PRACTICE_AI', ownerName: '🤖 Practice Bot',
            petUid: 'prac_' + botSp.id, speciesId: botSp.id, nickname: botSp.name + ' (Practice)',
            rarity: botSp.rarity, element: botSp.element, stage: botStage, branchId: 'striker',
            level: botLv, appearance: {}, skills: botSp.skills.slice(), cooldowns: mkCds(botSp.skills),
            maxHp: botStats.hp, hp: botStats.hp, atk: botStats.atk, def: botStats.def, spd: botStats.spd,
            shield: 0, buffDefTurns: 0, buffSpdTurns: 0, burnTurns: 0, stunned: false
          },
          log: ['🤖 โหมดฝึกซ้อมออฟไลน์! ' + sp1.name + ' VS ' + botSp.name]
        }
      });
    }

    // ==================== 4. LIVE 3D COLOSSEUM STAGE & ELEMENTAL VFX ====================
    mountBattleStage3D() {
      this.disposeBattleStage3D();
      const zm = B3D.ZoneManager;
      const eng = zm && zm.engine;
      if (!eng || !zm.scene || !this.state) return;

      const T = eng.THREE;
      const PMod = B3D.Pets.Models;
      const grp = new T.Group();

      // ซ่อนจอยสติ๊ก ปุ่มบริบท ตัวละคร และมังกรโชว์ในสนามไม่ให้บังฉากประลอง
      this.setBattleChromeHidden(true);
      this.setPlazaActorsVisible(false);

      if (zm.currentZoneId === 'plaza') {
        if (eng.inCar) eng.toggleCar();
        eng.placePlayerAt(82, 0.7, 2.5, Math.PI);
        eng.camYaw = 0;
      }

      const originX = zm.currentZoneId === 'plaza' ? 82 : eng.avatar.position.x;
      const originZ = zm.currentZoneId === 'plaza' ? 0 : eng.avatar.position.z - 8;
      const baseY = zm.currentZoneId === 'plaza' ? 0.92 : eng.avatar.position.y + 0.2;
      grp.position.set(originX, baseY, originZ);

      if (this.state.p1) {
        this.meshP1 = PMod.buildAdvancedPet3D(this.state.p1);
        this.meshP1.position.set(-4.6, 0, 0);
        this.meshP1.rotation.y = Math.PI / 2;
        grp.add(this.meshP1);
      }
      if (this.state.p2) {
        this.meshP2 = PMod.buildAdvancedPet3D(this.state.p2);
        this.meshP2.position.set(4.6, 0, 0);
        this.meshP2.rotation.y = -Math.PI / 2;
        grp.add(this.meshP2);
      }

      zm.scene.add(grp);
      this.stageGroup = grp;
      this.projectiles = [];
      this.lastAnimTs = performance.now();

      const animTick = (ts) => {
        if (!this.stageGroup) return;
        const dt = Math.min(0.05, Math.max(0.005, (ts - this.lastAnimTs) / 1000));
        this.lastAnimTs = ts;
        const t = ts / 1000;

        if (this.meshP1) PMod.animate(this.meshP1, this.meshP1.userData.canFly ? 'fly' : 'idle', dt, t);
        if (this.meshP2) PMod.animate(this.meshP2, this.meshP2.userData.canFly ? 'fly' : 'idle', dt, t + 1.1);

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
          const pr = this.projectiles[i];
          pr.t += dt * 2.8;
          pr.mesh.position.lerpVectors(pr.start, pr.end, Math.min(1, pr.t));
          pr.mesh.rotation.y += dt * 8;
          if (pr.t >= 1) {
            if (eng) eng.spawnBurst(pr.worldEnd, pr.colorHex);
            this.stageGroup.remove(pr.mesh);
            this.projectiles.splice(i, 1);
          }
        }
        this.animRaf = requestAnimationFrame(animTick);
      };
      this.animRaf = requestAnimationFrame(animTick);
    }

    disposeBattleStage3D() {
      if (this.animRaf) {
        cancelAnimationFrame(this.animRaf);
        this.animRaf = null;
      }
      if (this.stageGroup && B3D.ZoneManager && B3D.ZoneManager.scene) {
        try { B3D.ZoneManager.scene.remove(this.stageGroup); } catch (e) {}
      }
      this.stageGroup = null;
      this.meshP1 = null;
      this.meshP2 = null;
      this.projectiles = [];
      this.setBattleChromeHidden(false);
      this.setPlazaActorsVisible(true);
    }

    playActionVfx(act) {
      if (!act || !this.stageGroup || !this.state) return;
      const PD = B3D.Pets.Data;
      const PMod = B3D.Pets.Models;
      const eng = B3D.ZoneManager.engine;
      const T = eng && eng.THREE;
      if (!T) return;

      const isP1Actor = this.state.p1 && act.actorId === this.state.p1.ownerId;
      const fromMesh = isP1Actor ? this.meshP1 : this.meshP2;
      const toMesh = isP1Actor ? this.meshP2 : this.meshP1;
      const actorData = isP1Actor ? this.state.p1 : this.state.p2;
      const elem = PD.ELEMENTS[act.element || (actorData && actorData.element)] || PD.ELEMENTS.fire;

      if (fromMesh) PMod.triggerAttackAnim(fromMesh);
      if (actorData) PMod.playPetCry(actorData.speciesId, 'attack');
      B3D.Assets.playSfx(act.damage > 0 ? 'blast' : 'pickup');

      if (fromMesh && toMesh && act.damage > 0) {
        const orb = new T.Mesh(
          new T.OctahedronGeometry(0.75, 0),
          new T.MeshBasicMaterial({ color: elem.hex })
        );
        const start = fromMesh.position.clone().add(new T.Vector3(0, 1.5, 0));
        const end = toMesh.position.clone().add(new T.Vector3(0, 1.5, 0));
        orb.position.copy(start);
        this.stageGroup.add(orb);
        const worldEnd = this.stageGroup.position.clone().add(end);
        this.projectiles.push({ mesh: orb, start, end, worldEnd, colorHex: elem.hex, t: 0 });
      } else if (fromMesh && eng) {
        eng.spawnBurst(this.stageGroup.position.clone().add(fromMesh.position).add(new T.Vector3(0, 1.4, 0)), elem.hex);
      }
    }

    // ==================== 5. BATTLE HUD, VOICE BOOST & TURN EXECUTION ====================
    enterBattleHud(matchData) {
      this.ensureUiInjected();
      this.matchId = matchData.matchId;
      this.mode = matchData.mode || 'PVP';
      this.status = matchData.status || 'ACTIVE';
      this.turnNumber = matchData.turnNumber || 1;
      this.activePlayerId = matchData.activePlayerId || '';
      this.winnerId = matchData.winnerId || '';
      this.state = matchData.state;
      this.busy = false;
      this.voiceBoostReady = false;

      B3D.Assets.Music.playZone('island');
      document.getElementById('b3dPetBattleHud').classList.remove('hidden');
      this.mountBattleStage3D();
      this.updateBattleHud();

      if (this.status === 'FINISHED') {
        this.settleBattleFinished(this.winnerId, matchData.rewards || null);
      } else {
        this.syncPollingState();
      }
    }

    exitBattleHud() {
      this.stopPolling();
      B3D.Assets.stopMic();
      this.disposeBattleStage3D();
      const hud = document.getElementById('b3dPetBattleHud');
      if (hud) hud.classList.add('hidden');
      this.status = 'IDLE';
      this.busy = false;
      if (B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'plaza') {
        B3D.Assets.Music.playZone('plaza');
      }
    }

    formatFighterMeta(f) {
      if (!f) return 'กำลังรอคู่ต่อสู้...';
      const PD = B3D.Pets.Data;
      const elem = PD.ELEMENTS[f.element] || PD.ELEMENTS.fire;
      const tags = [elem.icon + elem.th, 'Lv.' + f.level, 'S' + f.stage];
      if (f.shield > 0) tags.push('🛡️' + f.shield);
      if (f.burnTurns > 0) tags.push('🔥Burn');
      if (f.buffDefTurns > 0) tags.push('⬆️DEF');
      if (f.stunned) tags.push('⚡Stun');
      return tags.join(' • ');
    }

    updateBattleHud() {
      if (!this.state) return;
      const PD = B3D.Pets.Data;
      const myUid = this.getMyUserId();
      const p1 = this.state.p1;
      const p2 = this.state.p2;

      const modePill = document.getElementById('b3dPbModePill');
      modePill.textContent = this.mode === 'PVP' ? '🌐 ONLINE PvP' : (this.mode === 'BOT' ? '🤖 ARENA TRIAL' : '🧪 PRACTICE');
      document.getElementById('b3dPbTurnPill').textContent = 'TURN ' + this.turnNumber;

      if (p1) {
        document.getElementById('b3dPbP1Name').textContent = p1.nickname + ' (' + p1.ownerName + ')';
        document.getElementById('b3dPbP1HpTxt').textContent = p1.hp + '/' + p1.maxHp;
        document.getElementById('b3dPbP1HpBar').style.width = Math.max(0, Math.round((p1.hp / Math.max(1, p1.maxHp)) * 100)) + '%';
        document.getElementById('b3dPbP1Meta').textContent = this.formatFighterMeta(p1);
      }

      if (p2) {
        document.getElementById('b3dPbP2Name').textContent = p2.nickname + ' (' + p2.ownerName + ')';
        document.getElementById('b3dPbP2HpTxt').textContent = p2.hp + '/' + p2.maxHp;
        document.getElementById('b3dPbP2HpBar').style.width = Math.max(0, Math.round((p2.hp / Math.max(1, p2.maxHp)) * 100)) + '%';
        document.getElementById('b3dPbP2Meta').textContent = this.formatFighterMeta(p2);
      } else {
        document.getElementById('b3dPbP2Name').textContent = '⏳ รอคู่ต่อสู้เข้าห้อง...';
        document.getElementById('b3dPbP2HpTxt').textContent = '-/-';
        document.getElementById('b3dPbP2HpBar').style.width = '0%';
        document.getElementById('b3dPbP2Meta').textContent = 'Room: ' + this.matchId;
      }

      const logs = this.state.log || [];
      document.getElementById('b3dPbLog').textContent = logs.length ? logs[logs.length - 1] : 'เริ่มการประลอง!';

      const waitBox = document.getElementById('b3dPbWaitBox');
      const resBox = document.getElementById('b3dPbResultBox');
      const cmdDeck = document.getElementById('b3dPbCommandDeck');

      const isMyTurn = this.status === 'ACTIVE' && this.activePlayerId === myUid && !this.busy;
      waitBox.classList.toggle('hidden', this.status === 'FINISHED' || isMyTurn);
      resBox.classList.toggle('hidden', this.status !== 'FINISHED');
      cmdDeck.classList.toggle('hidden', !isMyTurn);

      if (this.status === 'WAITING') {
        document.getElementById('b3dPbWaitTitle').textContent = '⏳ กำลังรอผู้เล่นอื่นเข้าจับคู่ Online PvP...';
        document.getElementById('b3dPbRoomCode').textContent = 'รหัสห้อง: ' + this.matchId + ' (อีกเครื่องกดเข้า Colosseum จะเห็นห้องนี้ทันที)';
      } else if (this.status === 'ACTIVE' && !isMyTurn) {
        document.getElementById('b3dPbWaitTitle').textContent = this.busy ? '⚡ กำลังคำนวณผลการโจมตีบนเซิร์ฟเวอร์...' : '⏳ ตาของคู่ต่อสู้ กำลังรอเลือกสกิล...';
        document.getElementById('b3dPbRoomCode').textContent = 'ซิงก์สถานะอัตโนมัติทุก 2.5 วินาที';
      }

      if (isMyTurn) {
        const myFighter = p1 && p1.ownerId === myUid ? p1 : p2;
        const oppFighter = p1 && p1.ownerId === myUid ? p2 : p1;
        const grid = document.getElementById('b3dPbSkillsGrid');
        const sp = PD.SPECIES[myFighter.speciesId] || PD.SPECIES.ember_pup;

        const vSt = document.getElementById('b3dPbVoiceStatus');
        const vBtn = document.getElementById('b3dPbVoiceBtn');
        if (this.voiceBoostReady) {
          vSt.textContent = '🔥 VOICE BOOST พร้อมใช้งาน (+20% ATK ในเทิร์นนี้!)';
          vBtn.disabled = true;
          vBtn.textContent = '✅ +20% พร้อม!';
        } else {
          vSt.textContent = '🎙️ พูดคำว่า "' + sp.vocab.word.toUpperCase() + '" (' + sp.vocab.meaning + ') เพื่อบัฟ +20%!';
          vBtn.disabled = false;
          vBtn.textContent = '🎙️ พูดบัฟ +20%';
        }

        grid.innerHTML = '';
        (myFighter.skills || []).forEach((sid) => {
          const sk = PD.SKILLS[sid];
          if (!sk) return;
          const cdLeft = (myFighter.cooldowns && myFighter.cooldowns[sid]) || 0;
          const el = PD.ELEMENTS[sk.element] || PD.ELEMENTS.fire;
          const mult = oppFighter ? PD.getElementMultiplier(sk.element, oppFighter.element) : 1.0;
          const advHtml = mult > 1 ? '<span class="text-emerald-300">↑ชนะธาตุ</span>' : (mult < 1 ? '<span class="text-rose-300">↓แพ้ธาตุ</span>' : '');

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.disabled = cdLeft > 0;
          btn.className = 'p-2 rounded-xl border text-left transition ' +
            (cdLeft > 0
              ? 'bg-slate-900 border-slate-700 opacity-45 cursor-not-allowed'
              : 'bg-slate-800 hover:bg-indigo-700 border-slate-600 hover:border-yellow-300');
          btn.innerHTML =
            '<div class="flex justify-between items-center text-[11px] font-black text-white"><span>' + el.icon + ' ' + esc(sk.name) + '</span>' + (cdLeft > 0 ? '<span class="text-amber-300">CD ' + cdLeft + '</span>' : '') + '</div>' +
            '<div class="flex justify-between items-center text-[9px] text-slate-300 mt-0.5"><span>' + (sk.power > 0 ? 'PWR ' + sk.power : 'BUFF') + '</span>' + advHtml + '</div>';
          btn.onclick = () => this.useSkill(sid);
          grid.appendChild(btn);
        });
      }
    }

    triggerVoiceBoost() {
      if (this.voiceBoostReady || !this.state) return;
      const myUid = this.getMyUserId();
      const myFighter = this.state.p1 && this.state.p1.ownerId === myUid ? this.state.p1 : this.state.p2;
      const sp = B3D.Pets.Data.SPECIES[myFighter.speciesId] || B3D.Pets.Data.SPECIES.ember_pup;
      const targetWord = sp.vocab.word;
      const stEl = document.getElementById('b3dPbVoiceStatus');

      B3D.Assets.listenVoice(
        targetWord,
        (ok, heard) => {
          if (ok) {
            this.voiceBoostReady = true;
            B3D.Assets.playSfx('hatch');
            B3D.Pets.Manager.grantPetXp(myFighter.petUid, 18, { wordLearned: true, voiceCrit: true });
            this.updateBattleHud();
          } else {
            if (stEl) stEl.textContent = '🎙️ ได้ยิน "' + heard + '" — ลองพูด "' + targetWord + '" อีกครั้ง หรือกดสกิลได้เลย!';
          }
        },
        (msg) => { if (stEl) stEl.textContent = msg; }
      );
    }

    async useSkill(skillId) {
      if (this.busy || this.status !== 'ACTIVE') return;
      this.busy = true;
      const boostUsed = this.voiceBoostReady;
      this.voiceBoostReady = false;
      B3D.Assets.stopMic();
      this.updateBattleHud();

      if (this.authoritative && typeof window.apiCall === 'function') {
        try {
          const res = await window.apiCall('pet_pvp_submit_turn', {
            matchId: this.matchId,
            skillId,
            voiceBoost: boostUsed
          });
          if (!res || !res.ok || !res.data) throw new Error((res && res.message) || 'ส่งเทิร์นไม่สำเร็จ');
          const d = res.data;
          const actions = d.actions || [];
          this.state = d.state;
          this.turnNumber = d.turnNumber;
          this.activePlayerId = d.activePlayerId;
          this.status = d.status;
          this.winnerId = d.winnerId || '';

          // เล่น VFX ท่าโจมตีตามลำดับเหตุการณ์ที่เซิร์ฟเวอร์ตัดสิน
          if (actions[0]) this.playActionVfx(actions[0]);
          if (actions[1]) setTimeout(() => this.playActionVfx(actions[1]), 620);

          this.busy = false;
          this.updateBattleHud();

          if (this.status === 'FINISHED') {
            setTimeout(() => this.settleBattleFinished(this.winnerId, d.rewards || null), 750);
          } else {
            this.syncPollingState();
          }
          return;
        } catch (err) {
          this.busy = false;
          const eng = B3D.ZoneManager.engine;
          if (eng) eng.showBanner('⚠️ ' + err.message, 'bg-rose-600 text-white');
          this.updateBattleHud();
          return;
        }
      }

      // Local Practice Resolution (Offline Non-Ranked)
      this.resolveLocalPracticeTurn(skillId, boostUsed);
    }

    resolveLocalPracticeTurn(skillId, voiceBoost) {
      const PD = B3D.Pets.Data;
      const runOne = (atk, def, sid, vBoost) => {
        const sk = PD.SKILLS[sid] || PD.SKILLS.quick_bite;
        Object.keys(atk.cooldowns).forEach((k) => { if (atk.cooldowns[k] > 0) atk.cooldowns[k]--; });
        atk.cooldowns[sk.id] = sk.cd;
        let dmg = 0;
        const mult = PD.getElementMultiplier(sk.element, def.element);
        if (sk.power > 0) {
          const raw = (atk.atk * (sk.power / 24)) - (def.def * (def.buffDefTurns > 0 ? 0.56 : 0.42));
          dmg = Math.max(8, Math.round(raw * mult * (vBoost ? 1.2 : 1.0)));
          if (def.shield > 0) { const ab = Math.min(def.shield, dmg); def.shield -= ab; dmg -= ab; }
          def.hp = Math.max(0, def.hp - dmg);
        }
        if (sk.effect === 'heal') atk.hp = Math.min(atk.maxHp, atk.hp + Math.round(atk.maxHp * 0.14));
        if (sk.effect === 'shield') atk.shield += Math.round(atk.maxHp * 0.18);
        if (sk.effect === 'defUp') atk.buffDefTurns = 2;
        if (sk.effect === 'drain' && dmg > 0) atk.hp = Math.min(atk.maxHp, atk.hp + Math.round(dmg * 0.35));
        if (atk.buffDefTurns > 0) atk.buffDefTurns--;
        return {
          actorId: atk.ownerId, skillId: sk.id, element: sk.element, damage: dmg,
          text: atk.nickname + ' ใช้ ' + sk.name + (dmg > 0 ? (' -' + dmg + ' HP') : '!')
        };
      };

      const act1 = runOne(this.state.p1, this.state.p2, skillId, voiceBoost);
      this.state.log.push(act1.text);
      this.playActionVfx(act1);

      if (this.state.p2.hp <= 0) {
        this.status = 'FINISHED';
        this.winnerId = this.state.p1.ownerId;
        this.busy = false;
        this.updateBattleHud();
        setTimeout(() => this.settleBattleFinished(this.winnerId, null), 700);
        return;
      }

      setTimeout(() => {
        if (this.status !== 'ACTIVE') return;
        const ready = this.state.p2.skills.filter((s) => (this.state.p2.cooldowns[s] || 0) <= 0);
        const pick = ready.length ? ready[Math.floor(Math.random() * ready.length)] : this.state.p2.skills[0];
        const act2 = runOne(this.state.p2, this.state.p1, pick, false);
        this.state.log.push(act2.text);
        this.playActionVfx(act2);
        this.turnNumber += 1;

        if (this.state.p1.hp <= 0) {
          this.status = 'FINISHED';
          this.winnerId = this.state.p2.ownerId;
          this.busy = false;
          this.updateBattleHud();
          setTimeout(() => this.settleBattleFinished(this.winnerId, null), 700);
        } else {
          this.busy = false;
          this.updateBattleHud();
        }
      }, 720);
    }

    // ==================== 6. ONLINE PVP POLLING ====================
    syncPollingState() {
      this.stopPolling();
      if (!this.authoritative || this.status === 'FINISHED') return;
      const myUid = this.getMyUserId();
      const shouldPoll = this.status === 'WAITING' || (this.status === 'ACTIVE' && this.activePlayerId !== myUid);
      if (!shouldPoll) return;

      this.pollTimer = setInterval(async () => {
        if (this.busy || !this.matchId) return;
        try {
          const res = await window.apiCall('pet_pvp_get_state', { matchId: this.matchId });
          if (!res || !res.ok || !res.data) return;
          const d = res.data;
          const hadP2 = Boolean(this.state && this.state.p2);
          const turnChanged = d.turnNumber !== this.turnNumber || d.status !== this.status || d.activePlayerId !== this.activePlayerId;

          this.state = d.state;
          this.status = d.status;
          this.turnNumber = d.turnNumber;
          this.activePlayerId = d.activePlayerId;
          this.winnerId = d.winnerId || '';

          if (!hadP2 && this.state && this.state.p2) {
            this.mountBattleStage3D();
            B3D.Assets.playSfx('portal');
          }
          if (turnChanged && this.state && this.state.lastAction) {
            this.playActionVfx(this.state.lastAction);
          }
          this.updateBattleHud();

          if (this.status === 'FINISHED') {
            this.stopPolling();
            this.settleBattleFinished(this.winnerId, null);
          } else if (this.status === 'ACTIVE' && this.activePlayerId === myUid) {
            this.stopPolling();
          }
        } catch (e) {}
      }, 2500);
    }

    stopPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
    }

    // ==================== 7. SETTLE REWARDS, STATS & FORFEIT ====================
    async settleBattleFinished(winnerId, serverRewards) {
      this.stopPolling();
      const myUid = this.getMyUserId();
      const isDraw = winnerId === 'DRAW';
      const isWin = winnerId === myUid;
      const outcome = isDraw ? 'draw' : (isWin ? 'win' : 'lose');

      const myRew = (serverRewards && serverRewards[myUid]) || {
        outcome,
        ratingDelta: this.authoritative ? (isWin ? 14 : -6) : 0,
        xp: isWin ? 45 : 20,
        gold: isWin ? 40 : 15,
        petXp: isWin ? 55 : 25
      };

      // ป้องกันการรับรางวัลซ้ำด้วย claimId
      if (!this.settledMatches.has(this.matchId)) {
        this.settledMatches.add(this.matchId);
        const PM = B3D.Pets.Manager;
        const ap = PM.ensureStore();
        const eq = PM.getEquippedPet();

        if (eq) {
          eq.battleStats[outcome === 'win' ? 'wins' : (outcome === 'lose' ? 'losses' : 'draws')] += 1;
          PM.grantPetXp(eq.petUid, myRew.petXp || 30, { trainingSession: true });
        }
        if (myRew.newRating) ap.ranked.rating = myRew.newRating;
        ap.ranked[outcome === 'win' ? 'wins' : (outcome === 'lose' ? 'losses' : 'draws')] += 1;
        ap.ranked.history.unshift({
          matchId: this.matchId,
          mode: this.mode,
          p1Name: this.state && this.state.p1 ? this.state.p1.ownerName : 'You',
          p2Name: this.state && this.state.p2 ? this.state.p2.ownerName : 'Bot',
          winnerId: winnerId || '-'
        });
        if (ap.ranked.history.length > 20) ap.ranked.history.length = 20;
        B3D.DataStore.save();

        await B3D.DataStore.claimReward('petbat_' + this.matchId, {
          zoneId: 'plaza',
          title: 'Pet Battle (' + this.mode + ' — ' + outcome.toUpperCase() + ')',
          status: isWin ? 'success' : 'failed',
          xp: myRew.xp || 20,
          gold: myRew.gold || 15
        });
      }

      const PMod = B3D.Pets.Models;
      if (isWin && this.meshP1) PMod.triggerEmote(this.meshP1, 'cheer');
      B3D.Assets.Music.setSituation(isWin ? 'victory' : 'defeat');
      B3D.Assets.playSfx(isWin ? 'hatch' : 'oof');

      document.getElementById('b3dPbResTitle').textContent = isWin
        ? '🏆 VICTORY! ชนะการประลอง!'
        : (isDraw ? '🤝 DRAW! เสมอกันอย่างดุเดือด!' : '💪 DEFEAT! ฝึกคู่หูแล้วกลับมาแก้มือ!');
      const rateTxt = myRew.ratingDelta ? (' • Rating ' + (myRew.ratingDelta > 0 ? '+' : '') + myRew.ratingDelta) : '';
      document.getElementById('b3dPbResDetail').textContent =
        '+' + (myRew.xp || 0) + ' Player XP • +' + (myRew.gold || 0) + ' Gold • +' + (myRew.petXp || 0) + ' Pet XP' + rateTxt;
      this.updateBattleHud();
    }

    async handleForfeitOrExit() {
      if (this.status === 'FINISHED' || this.status === 'IDLE') {
        this.exitBattleHud();
        return;
      }
      if (!confirm('ต้องการออกจากสนามประลองตอนนี้ใช่ไหมครับ?')) return;
      if (this.authoritative && this.matchId && typeof window.apiCall === 'function') {
        try { await window.apiCall('pet_pvp_forfeit', { matchId: this.matchId }); } catch (e) {}
      }
      this.exitBattleHud();
    }
  }

  B3D.Pets.Battle = new PetBattleController();
})();
