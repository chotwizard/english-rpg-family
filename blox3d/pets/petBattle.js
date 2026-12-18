/**
 * blox3d/pets/petBattle.js (Phase 4D v11.2 — Epic 3D Elemental VFX Edition)
 * 3D Turn-Based Pet Battle Arena & Server-Authoritative Online PvP Client
 * - 6 Distinct 3D Elemental Spell VFX + Ultimate Cut-In Banners + Floating Damage Numbers
 * - Camera/Viewport Shake, Defender Knockback Recoil, Elemental Audio Synth & GPU Auto-Dispose
 * - Online PvP Matchmaking + Server-Authoritative Turn Resolution (PetServer.gs)
 * - Fixed Global userId Resolution & Clean Battle Stage Chrome Isolation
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

  function disposeObj3D(obj) {
    if (!obj) return;
    obj.traverse((ch) => {
      if (ch.geometry && typeof ch.geometry.dispose === 'function') ch.geometry.dispose();
      if (ch.material) {
        if (Array.isArray(ch.material)) ch.material.forEach((m) => m && m.dispose && m.dispose());
        else if (typeof ch.material.dispose === 'function') ch.material.dispose();
      }
    });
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

      // 3D Live Colosseum Stage & Epic VFX Objects
      this.stageGroup = null;
      this.meshP1 = null;
      this.meshP2 = null;
      this.p1Recoil = 0;
      this.p2Recoil = 0;
      this.activeFx = [];
      this.impactFlashLight = null;
      this.impactFlashTimer = 0;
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

    // ==================== 1. INJECT BATTLE UI & VFX CSS ====================
    ensureUiInjected() {
      if (!document.getElementById('b3dPbVfxStyles')) {
        const st = document.createElement('style');
        st.id = 'b3dPbVfxStyles';
        st.textContent = [
          '@keyframes b3dPbShakeLight { 0%,100%{transform:translate(0,0)} 25%{transform:translate(-5px,3px)} 50%{transform:translate(5px,-3px)} 75%{transform:translate(-3px,-2px)} }',
          '@keyframes b3dPbShakeHeavy { 0%,100%{transform:translate(0,0)} 15%{transform:translate(-10px,6px)} 30%{transform:translate(10px,-6px)} 45%{transform:translate(-8px,-5px)} 65%{transform:translate(8px,5px)} 85%{transform:translate(-4px,2px)} }',
          '@keyframes b3dPbCutIn { 0%{opacity:0;transform:translateY(-50%) scale(1.25) skewX(-10deg)} 18%{opacity:1;transform:translateY(-50%) scale(1) skewX(-10deg)} 78%{opacity:1;transform:translateY(-50%) scale(1.02) skewX(-10deg)} 100%{opacity:0;transform:translateY(-50%) scale(0.92) skewX(-10deg)} }',
          '@keyframes b3dPbFloatDmg { 0%{opacity:0;transform:translate(-50%,0) scale(0.45)} 22%{opacity:1;transform:translate(-50%,-22px) scale(1.22)} 65%{opacity:1;transform:translate(-50%,-46px) scale(1)} 100%{opacity:0;transform:translate(-50%,-78px) scale(0.85)} }',
          '.b3d-pb-shake-light { animation: b3dPbShakeLight 0.28s ease-out; }',
          '.b3d-pb-shake-heavy { animation: b3dPbShakeHeavy 0.42s ease-out; }',
          '.b3d-pb-cutin-anim { animation: b3dPbCutIn 1.05s cubic-bezier(0.22,1,0.36,1) forwards; }',
          '.b3d-pb-float-dmg { position:absolute; pointer-events:none; font-weight:900; text-shadow:0 3px 10px rgba(0,0,0,0.95), 0 0 14px currentColor; animation: b3dPbFloatDmg 1.15s ease-out forwards; white-space:nowrap; }'
        ].join('\n');
        document.head.appendChild(st);
      }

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
          // EPIC VFX 2D LAYER (CUT-IN BANNER + FLOATING DAMAGE NUMBERS + SCREEN FLASH)
          '<div id="b3dPbVfxLayer" class="absolute inset-0 pointer-events-none overflow-hidden z-30">',
            '<div id="b3dPbScreenFlash" class="absolute inset-0 opacity-0 transition-opacity duration-200 pointer-events-none"></div>',
            '<div id="b3dPbCutIn" class="hidden absolute left-0 right-0 top-[44%] flex justify-center pointer-events-none">',
              '<div id="b3dPbCutInBox" class="px-6 py-2 rounded-xl border-2 shadow-2xl text-center backdrop-blur-md"></div>',
            '</div>',
          '</div>',

          // TOP MATCHUP BAR
          '<div class="relative z-40 pointer-events-auto rounded-2xl bg-slate-950/90 backdrop-blur-md border-2 border-rose-400/70 p-2.5 space-y-2 shadow-2xl">',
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
          '<div class="relative z-40 pointer-events-auto rounded-2xl bg-slate-950/92 backdrop-blur-md border-2 border-amber-400/70 p-2.5 space-y-2 shadow-2xl">',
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

    // ==================== 4. LIVE 3D COLOSSEUM STAGE & EPIC ELEMENTAL VFX ====================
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

      // แสงแฟลชไดนามิกกลางสนามเวลาปล่อยสกิล/ระเบิด
      this.impactFlashLight = new T.PointLight(0xffffff, 0, 28);
      this.impactFlashLight.position.set(0, 4.5, 2);
      grp.add(this.impactFlashLight);
      this.impactFlashTimer = 0;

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
      this.activeFx = [];
      this.p1Recoil = 0;
      this.p2Recoil = 0;
      this.lastAnimTs = performance.now();

      const animTick = (ts) => {
        if (!this.stageGroup) return;
        const dt = Math.min(0.05, Math.max(0.005, (ts - this.lastAnimTs) / 1000));
        this.lastAnimTs = ts;
        const t = ts / 1000;

        // อัปเดตตัวละคร + แรงกระเด็นตอนโดนตี (Knockback Recoil)
        if (this.meshP1) {
          PMod.animate(this.meshP1, this.meshP1.userData.canFly ? 'fly' : 'idle', dt, t);
          if (this.p1Recoil > 0) {
            this.p1Recoil = Math.max(0, this.p1Recoil - dt * 2.6);
            this.meshP1.position.x = -4.6 - Math.sin(this.p1Recoil * Math.PI) * 1.45;
            this.meshP1.rotation.z = Math.sin(this.p1Recoil * Math.PI) * 0.28;
          } else {
            this.meshP1.position.x = -4.6;
            this.meshP1.rotation.z = 0;
          }
        }
        if (this.meshP2) {
          PMod.animate(this.meshP2, this.meshP2.userData.canFly ? 'fly' : 'idle', dt, t + 1.1);
          if (this.p2Recoil > 0) {
            this.p2Recoil = Math.max(0, this.p2Recoil - dt * 2.6);
            this.meshP2.position.x = 4.6 + Math.sin(this.p2Recoil * Math.PI) * 1.45;
            this.meshP2.rotation.z = -Math.sin(this.p2Recoil * Math.PI) * 0.28;
          } else {
            this.meshP2.position.x = 4.6;
            this.meshP2.rotation.z = 0;
          }
        }

        // แสงแฟลชจางลงนุ่มนวล
        if (this.impactFlashLight && this.impactFlashTimer > 0) {
          this.impactFlashTimer = Math.max(0, this.impactFlashTimer - dt);
          this.impactFlashLight.intensity = (this.impactFlashTimer / 0.45) * 6.5;
        } else if (this.impactFlashLight) {
          this.impactFlashLight.intensity = 0;
        }

        // อัปเดตเอฟเฟกต์ 3D ทั้งหมดที่กำลังเล่นอยู่
        for (let i = this.activeFx.length - 1; i >= 0; i--) {
          const fx = this.activeFx[i];
          const alive = fx.update(dt, t);
          if (!alive) {
            if (fx.obj) {
              this.stageGroup.remove(fx.obj);
              disposeObj3D(fx.obj);
            }
            this.activeFx.splice(i, 1);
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
      if (this.activeFx.length && this.stageGroup) {
        this.activeFx.forEach((fx) => {
          if (fx.obj) {
            this.stageGroup.remove(fx.obj);
            disposeObj3D(fx.obj);
          }
        });
      }
      this.activeFx = [];
      if (this.stageGroup && B3D.ZoneManager && B3D.ZoneManager.scene) {
        try { B3D.ZoneManager.scene.remove(this.stageGroup); } catch (e) {}
        disposeObj3D(this.stageGroup);
      }
      this.stageGroup = null;
      this.meshP1 = null;
      this.meshP2 = null;
      this.impactFlashLight = null;
      this.setBattleChromeHidden(false);
      this.setPlazaActorsVisible(true);
    }

    // ---- 2D VFX: Screen Shake, Screen Flash, Cut-In Banner, Floating Damage Numbers ----
    triggerScreenShake(heavy) {
      const wrap = document.getElementById('b3dViewportWrap');
      if (!wrap) return;
      wrap.classList.remove('b3d-pb-shake-light', 'b3d-pb-shake-heavy');
      void wrap.offsetWidth;
      wrap.classList.add(heavy ? 'b3d-pb-shake-heavy' : 'b3d-pb-shake-light');
    }

    triggerScreenFlash(cssColor, opacity) {
      const fl = document.getElementById('b3dPbScreenFlash');
      if (!fl) return;
      fl.style.background = cssColor || 'rgba(255,255,255,0.7)';
      fl.style.opacity = String(opacity || 0.45);
      setTimeout(() => { fl.style.opacity = '0'; }, 110);
    }

    showSkillCutIn(actorName, skillName, elemIcon, cssHex, isUlt, isVoice) {
      const wrap = document.getElementById('b3dPbCutIn');
      const box = document.getElementById('b3dPbCutInBox');
      if (!wrap || !box) return;
      box.style.borderColor = isUlt ? '#fde047' : cssHex;
      box.style.background = isUlt
        ? 'linear-gradient(90deg, rgba(88,28,135,0.92), rgba(217,119,6,0.92), rgba(190,24,93,0.92))'
        : 'linear-gradient(90deg, rgba(15,23,42,0.92), rgba(30,41,59,0.92))';
      box.innerHTML =
        '<div class="text-[10px] font-extrabold text-amber-200 tracking-wider">' + esc(actorName) + (isVoice ? ' • 🎙️ VOICE BOOST +20%' : '') + '</div>' +
        '<div class="' + (isUlt ? 'text-lg sm:text-xl text-yellow-300' : 'text-sm sm:text-base text-white') + ' font-black drop-shadow">' +
          elemIcon + ' ' + esc(skillName.toUpperCase()) + (isUlt ? '!!' : '!') +
        '</div>';
      wrap.classList.remove('hidden', 'b3d-pb-cutin-anim');
      void wrap.offsetWidth;
      wrap.classList.add('b3d-pb-cutin-anim');
      clearTimeout(wrap._t);
      wrap._t = setTimeout(() => wrap.classList.add('hidden'), 1080);
    }

    spawnFloatingNumber(localPos, text, cssColor, big) {
      const layer = document.getElementById('b3dPbVfxLayer');
      const eng = B3D.ZoneManager && B3D.ZoneManager.engine;
      if (!layer || !eng || !eng.camera || !this.stageGroup) return;

      const worldPos = this.stageGroup.position.clone().add(localPos);
      const proj = worldPos.project(eng.camera);
      const W = layer.clientWidth || 500;
      const H = layer.clientHeight || 400;
      const sx = Math.max(55, Math.min(W - 55, (proj.x * 0.5 + 0.5) * W));
      const sy = Math.max(85, Math.min(H - 110, (-proj.y * 0.5 + 0.5) * H));

      const el = document.createElement('div');
      el.className = 'b3d-pb-float-dmg ' + (big ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl');
      el.style.left = sx.toFixed(0) + 'px';
      el.style.top = sy.toFixed(0) + 'px';
      el.style.color = cssColor || '#fde047';
      el.textContent = text;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1180);
    }

    // ---- Elemental Impact Audio Synth (Zero External Files) ----
    playElementalSfx(elemId, isUlt, isBuff) {
      if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
      const A = B3D.Assets;
      const ctx = A && A.Music && typeof A.Music.ensureContext === 'function' ? A.Music.ensureContext() : null;
      if (!ctx || (A.Music && A.Music.muted)) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});

      const now = ctx.currentTime;
      const tone = (f1, f2, dur, wave, vol, delay) => {
        const t = now + (delay || 0);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = wave;
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      };

      if (isBuff) {
        tone(392, 587, 0.22, 'sine', 0.12, 0);
        tone(587, 880, 0.32, 'triangle', 0.13, 0.12);
        return;
      }
      if (elemId === 'electric') {
        tone(1600, 180, 0.24, 'sawtooth', 0.15, 0);
        tone(950, 90, 0.34, 'square', 0.12, 0.08);
      } else if (elemId === 'fire') {
        tone(220, 48, 0.42, 'sawtooth', 0.18, 0);
        tone(520, 120, 0.3, 'triangle', 0.13, 0.06);
      } else if (elemId === 'light') {
        tone(1046, 1568, 0.22, 'sine', 0.13, 0);
        tone(880, 220, 0.45, 'triangle', 0.16, 0.1);
      } else if (elemId === 'dark') {
        tone(180, 42, 0.5, 'sawtooth', 0.16, 0);
        tone(310, 68, 0.42, 'square', 0.1, 0.08);
      } else if (elemId === 'water') {
        tone(440, 160, 0.28, 'sine', 0.14, 0);
        tone(680, 280, 0.25, 'triangle', 0.12, 0.09);
      } else {
        tone(360, 120, 0.3, 'triangle', 0.15, 0);
        tone(540, 240, 0.24, 'sawtooth', 0.1, 0.06);
      }
      if (isUlt) {
        tone(140, 34, 0.65, 'sawtooth', 0.2, 0.04);
      }
    }

    // ---- 3D Multi-Part Spell Builders ----
    spawnShockwaveAndParticles(T, pos, colorHex, secondHex, scaleMult) {
      const s = scaleMult || 1.0;
      const grp = new T.Group();
      grp.position.copy(pos);

      // Expanding ground shockwave ring
      const ringMat = new T.MeshBasicMaterial({
        color: colorHex, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending
      });
      const ring = new T.Mesh(new T.RingGeometry(0.4, 1.05, 28), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.25;
      grp.add(ring);

      // Inner flash dome
      const coreMat = new T.MeshBasicMaterial({
        color: secondHex || 0xffffff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending
      });
      const core = new T.Mesh(new T.SphereGeometry(0.85 * s, 14, 12), coreMat);
      core.position.y = 1.4;
      grp.add(core);

      // 18 radial burst shards
      const shards = [];
      const shardGeo = new T.OctahedronGeometry(0.28 * s, 0);
      for (let i = 0; i < 18; i++) {
        const sm = new T.MeshBasicMaterial({
          color: i % 2 === 0 ? colorHex : (secondHex || 0xffffff),
          transparent: true, opacity: 1, blending: T.AdditiveBlending
        });
        const sh = new T.Mesh(shardGeo, sm);
        sh.position.set(0, 1.4, 0);
        grp.add(sh);
        const ang = (i / 18) * Math.PI * 2 + Math.random() * 0.4;
        const spd = (5.5 + Math.random() * 6.5) * s;
        shards.push({ mesh: sh, vx: Math.cos(ang) * spd, vy: (2.8 + Math.random() * 6.5) * s, vz: Math.sin(ang) * spd });
      }

      this.stageGroup.add(grp);
      let age = 0;
      const dur = 0.72;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          const p = Math.min(1, age / dur);
          ring.scale.setScalar((0.6 + p * 4.8) * s);
          ringMat.opacity = Math.max(0, 0.95 * (1 - p));
          core.scale.setScalar((1 + p * 2.2) * s);
          coreMat.opacity = Math.max(0, 0.85 * (1 - p * 1.3));
          shards.forEach((sh) => {
            sh.mesh.position.x += sh.vx * dt;
            sh.mesh.position.y += sh.vy * dt;
            sh.mesh.position.z += sh.vz * dt;
            sh.vy -= 14 * dt;
            sh.mesh.rotation.x += dt * 9;
            sh.mesh.rotation.y += dt * 7;
            sh.mesh.scale.setScalar(Math.max(0.01, 1 - p));
            sh.mesh.material.opacity = Math.max(0, 1 - p);
          });
          return age < dur;
        }
      });
    }

    spawnSkyLightningVfx(T, targetPos, isUlt, onImpact) {
      const grp = new T.Group();
      const bolts = [];
      const boltCount = isUlt ? 4 : 2;
      for (let b = 0; b < boltCount; b++) {
        const pts = [];
        const ox = b === 0 ? 0 : (Math.random() - 0.5) * 2.4;
        const oz = b === 0 ? 0 : (Math.random() - 0.5) * 2.4;
        for (let seg = 0; seg <= 9; seg++) {
          const frac = seg / 9;
          const y = 16 * (1 - frac) + 0.4;
          const jx = (seg === 0 || seg === 9) ? 0 : (Math.random() - 0.5) * 1.9;
          const jz = (seg === 0 || seg === 9) ? 0 : (Math.random() - 0.5) * 1.9;
          pts.push(new T.Vector3(targetPos.x + ox + jx, y, targetPos.z + oz + jz));
        }
        const geo = new T.BufferGeometry().setFromPoints(pts);
        const mat = new T.LineBasicMaterial({ color: b % 2 === 0 ? 0xfef08a : 0x38bdf8, transparent: true, opacity: 1 });
        const line = new T.Line(geo, mat);
        grp.add(line);
        bolts.push(line);
      }

      // Glowing cylinder bolt core
      const coreMat = new T.MeshBasicMaterial({
        color: 0xfacc15, transparent: true, opacity: 0.85, blending: T.AdditiveBlending
      });
      const coreBeam = new T.Mesh(new T.CylinderGeometry(0.18, isUlt ? 0.65 : 0.4, 16, 8), coreMat);
      coreBeam.position.set(targetPos.x, 8.2, targetPos.z);
      grp.add(coreBeam);

      this.stageGroup.add(grp);
      if (onImpact) onImpact();

      let age = 0;
      const dur = 0.58;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          const p = Math.min(1, age / dur);
          const flicker = Math.sin(age * 65) > -0.2 ? 1 : 0.25;
          coreMat.opacity = Math.max(0, (1 - p) * 0.9 * flicker);
          bolts.forEach((l) => { l.material.opacity = Math.max(0, (1 - p) * flicker); });
          return age < dur;
        }
      });
    }

    spawnOrbitalLightBeamVfx(T, targetPos, isUlt, onImpact) {
      const grp = new T.Group();
      grp.position.set(targetPos.x, 0, targetPos.z);

      const outerMat = new T.MeshBasicMaterial({
        color: 0xfde047, transparent: true, opacity: 0.72, side: T.DoubleSide, blending: T.AdditiveBlending
      });
      const innerMat = new T.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending
      });
      const r = isUlt ? 2.1 : 1.3;
      const outer = new T.Mesh(new T.CylinderGeometry(r, r * 1.15, 22, 16, 1, true), outerMat);
      outer.position.y = 11;
      const inner = new T.Mesh(new T.CylinderGeometry(r * 0.45, r * 0.55, 22, 12), innerMat);
      inner.position.y = 11;
      grp.add(outer, inner);

      const halos = [];
      for (let i = 0; i < 3; i++) {
        const hm = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
        const h = new T.Mesh(new T.TorusGeometry(r * (1.2 + i * 0.35), 0.14, 8, 24), hm);
        h.rotation.x = Math.PI / 2;
        h.position.y = 1.2 + i * 2.4;
        grp.add(h);
        halos.push(h);
      }

      this.stageGroup.add(grp);
      if (onImpact) onImpact();

      let age = 0;
      const dur = 0.85;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          const p = Math.min(1, age / dur);
          const sc = p < 0.25 ? (p / 0.25) : (1 - (p - 0.25) / 0.75);
          outer.scale.set(Math.max(0.05, sc), 1, Math.max(0.05, sc));
          inner.scale.set(Math.max(0.05, sc), 1, Math.max(0.05, sc));
          outerMat.opacity = Math.max(0, 0.75 * (1 - p));
          innerMat.opacity = Math.max(0, 0.95 * (1 - p));
          halos.forEach((h, idx) => {
            h.rotation.z += dt * (idx % 2 === 0 ? 5 : -5);
            h.position.y += dt * 3.5;
            h.material.opacity = Math.max(0, 1 - p);
          });
          return age < dur;
        }
      });
    }

    spawnProjectileSpellVfx(T, startPos, endPos, elemId, isUlt, onImpact) {
      const grp = new T.Group();
      const palette = {
        fire:     { main: 0xf97316, sub: 0xfef08a },
        water:    { main: 0x38bdf8, sub: 0xe0f2fe },
        nature:   { main: 0x22c55e, sub: 0xbef264 },
        dark:     { main: 0x9333ea, sub: 0x22d3ee },
        electric: { main: 0xfacc15, sub: 0x38bdf8 },
        light:    { main: 0xfef08a, sub: 0xffffff }
      }[elemId] || { main: 0xf97316, sub: 0xfde047 };

      const sc = isUlt ? 1.55 : 1.05;
      const core = new T.Mesh(
        new T.SphereGeometry(0.68 * sc, 14, 12),
        new T.MeshBasicMaterial({ color: elemId === 'dark' ? 0x0f172a : palette.sub })
      );
      const aura = new T.Mesh(
        new T.OctahedronGeometry(1.05 * sc, 0),
        new T.MeshBasicMaterial({ color: palette.main, transparent: true, opacity: 0.78, blending: T.AdditiveBlending })
      );
      const orbitRing = new T.Mesh(
        new T.TorusGeometry(1.15 * sc, 0.14 * sc, 8, 20),
        new T.MeshBasicMaterial({ color: palette.main, transparent: true, opacity: 0.9, blending: T.AdditiveBlending })
      );
      grp.add(core, aura, orbitRing);

      // Trailing magic tail spheres
      const tail = [];
      for (let i = 0; i < 6; i++) {
        const tm = new T.Mesh(
          new T.SphereGeometry((0.45 - i * 0.06) * sc, 8, 8),
          new T.MeshBasicMaterial({ color: i % 2 === 0 ? palette.main : palette.sub, transparent: true, opacity: 0.7 - i * 0.09, blending: T.AdditiveBlending })
        );
        grp.add(tm);
        tail.push(tm);
      }

      const p0 = startPos.clone().add(new T.Vector3(0, 1.7, 0));
      const p1 = endPos.clone().add(new T.Vector3(0, 1.5, 0));
      grp.position.copy(p0);
      this.stageGroup.add(grp);

      let prog = 0;
      const speed = isUlt ? 2.1 : 2.65;
      const arcH = elemId === 'fire' || isUlt ? 2.6 : 1.0;

      this.activeFx.push({
        obj: grp,
        update(dt) {
          prog += dt * speed;
          const clamped = Math.min(1, prog);
          grp.position.lerpVectors(p0, p1, clamped);
          grp.position.y += Math.sin(clamped * Math.PI) * arcH;
          aura.rotation.x += dt * 10;
          aura.rotation.y += dt * 12;
          orbitRing.rotation.x += dt * 8;
          orbitRing.rotation.z += dt * 9;

          const dirX = p0.x < p1.x ? -1 : 1;
          tail.forEach((tm, idx) => {
            tm.position.set(dirX * (idx + 1) * 0.45 * sc, Math.sin(prog * 18 + idx) * 0.18, Math.cos(prog * 18 + idx) * 0.18);
          });

          if (prog >= 1) {
            if (onImpact) onImpact();
            return false;
          }
          return true;
        }
      });
    }

    spawnBuffAuraVfx(T, pos, colorHex) {
      const grp = new T.Group();
      grp.position.copy(pos);

      const
