/**
 * blox3d/pets/petBattle.js (v13.2 — Gojo Satoru & Ryomen Sukuna Full Cinematic 3D VFX Edition)
 * 3D Turn-Based Pet Battle Arena & Server-Authoritative Online PvP Client
 * - Gojo Satoru: Unlimited Void 3D Space Domain + Hollow Purple Blue/Red Fusion VFX
 * - Ryomen Sukuna: Malevolent Shrine 3D Rising Temple + Fuga Divine Flame Bow & Nuclear Pillar + Cleave/Dismantle Slashes
 * - Auto-grants all 4 iconic techniques to existing saved Gojo & Sukuna pets from Lv.1!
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

  const SPECIAL_SKILL_SETS = {
    gojo_satoru: ['infinity_blue', 'infinity_red', 'hollow_purple', 'unlimited_void'],
    sukuna_king: ['sukuna_dismantle', 'sukuna_cleave', 'sukuna_fuga', 'malevolent_shrine']
  };

  function ensureSpecialRosterSkills() {
    const PM = B3D.Pets && B3D.Pets.Manager;
    if (!PM || typeof PM.getRoster !== 'function') return;
    const roster = PM.getRoster() || [];
    let changed = false;
    roster.forEach((p) => {
      const req = p && SPECIAL_SKILL_SETS[p.speciesId];
      if (req) {
        const cur = Array.isArray(p.skills) ? p.skills : [];
        if (!req.every((s) => cur.indexOf(s) !== -1)) {
          p.skills = req.slice();
          changed = true;
        }
      }
    });
    if (changed && B3D.DataStore && typeof B3D.DataStore.save === 'function') {
      B3D.DataStore.save();
    }
  }

  class PetBattleController {
    constructor() {
      this.mode = 'PVP';
      this.authoritative = true;
      this.serverOnline = false;
      this.lobbyData = null;

      this.matchId = '';
      this.status = 'IDLE';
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
      ['#b3dJoyPad', '.b3d-act-zone', '#b3dTopHud', '#b3dBottomBar', '#b3dLabelsLayer', '#b3dGojoDomainBtn'].forEach((sel) => {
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
          '<div id="b3dPbVfxLayer" class="absolute inset-0 pointer-events-none overflow-hidden z-30">',
            '<div id="b3dPbScreenFlash" class="absolute inset-0 opacity-0 transition-opacity duration-200 pointer-events-none"></div>',
            '<div id="b3dPbCutIn" class="hidden absolute left-0 right-0 top-[44%] flex justify-center pointer-events-none">',
              '<div id="b3dPbCutInBox" class="px-6 py-2 rounded-xl border-2 shadow-2xl text-center backdrop-blur-md"></div>',
            '</div>',
          '</div>',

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
      ensureSpecialRosterSkills();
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
        body.querySelectorAll('[data-joinmatch]').forEach((b) => { b.onclick = () => this.startMatch('PVP', b.dataset.joinmatch); });
        body.querySelectorAll('[data-resumematch]').forEach((b) => { b.onclick = () => this.resumeExistingMatch(b.dataset.resumematch); });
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
      ensureSpecialRosterSkills();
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
      ensureSpecialRosterSkills();
      const PD = B3D.Pets.Data;
      const sp1 = PD.SPECIES[eq.speciesId] || PD.SPECIES.ember_pup;
      const keys = Object.keys(PD.SPECIES);
      const botSp = PD.SPECIES[keys[Math.floor(Math.random() * keys.length)]];
      const botLv = Math.max(1, eq.level);
      const botStage = botLv >= 30 ? 4 : (botLv >= 18 ? 3 : (botLv >= 8 ? 2 : 1));
      const botRec = { speciesId: botSp.id, rarity: botSp.rarity, stage: botStage, branchId: 'striker', level: botLv };
      const botStats = PD.computePetStats(botRec);

      const p1Skills = SPECIAL_SKILL_SETS[eq.speciesId] ? SPECIAL_SKILL_SETS[eq.speciesId].slice() : eq.skills.slice();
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
            level: eq.level, appearance: eq.appearance, skills: p1Skills, cooldowns: mkCds(p1Skills),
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

        if (this.meshP1) {
          PMod.animate(this.meshP1, this.meshP1.userData.canFly ? 'fly' : 'idle', dt, t);
          if (this.p1Recoil > 0) {
            this.p1Recoil = Math.max(0, this.p1Recoil - dt * 2.6);
            this.meshP1.position.x = -4.6 - Math.sin(this.p1Recoil * Math.PI) * 1.45;
            this.meshP1.rotation.z = Math.sin(this.p1Recoil * Math.PI) * 0.28;
          } else { this.meshP1.position.x = -4.6; this.meshP1.rotation.z = 0; }
        }
        if (this.meshP2) {
          PMod.animate(this.meshP2, this.meshP2.userData.canFly ? 'fly' : 'idle', dt, t + 1.1);
          if (this.p2Recoil > 0) {
            this.p2Recoil = Math.max(0, this.p2Recoil - dt * 2.6);
            this.meshP2.position.x = 4.6 + Math.sin(this.p2Recoil * Math.PI) * 1.45;
            this.meshP2.rotation.z = -Math.sin(this.p2Recoil * Math.PI) * 0.28;
          } else { this.meshP2.position.x = 4.6; this.meshP2.rotation.z = 0; }
        }

        if (this.impactFlashLight && this.impactFlashTimer > 0) {
          this.impactFlashTimer = Math.max(0, this.impactFlashTimer - dt);
          this.impactFlashLight.intensity = (this.impactFlashTimer / 0.45) * 6.5;
        } else if (this.impactFlashLight) {
          this.impactFlashLight.intensity = 0;
        }

        for (let i = this.activeFx.length - 1; i >= 0; i--) {
          const fx = this.activeFx[i];
          const alive = fx.update(dt, t);
          if (!alive) {
            if (fx.obj) { this.stageGroup.remove(fx.obj); disposeObj3D(fx.obj); }
            this.activeFx.splice(i, 1);
          }
        }
        this.animRaf = requestAnimationFrame(animTick);
      };
      this.animRaf = requestAnimationFrame(animTick);
    }

    disposeBattleStage3D() {
      if (this.animRaf) { cancelAnimationFrame(this.animRaf); this.animRaf = null; }
      if (this.activeFx.length && this.stageGroup) {
        this.activeFx.forEach((fx) => { if (fx.obj) { this.stageGroup.remove(fx.obj); disposeObj3D(fx.obj); } });
      }
      this.activeFx = [];
      if (this.stageGroup && B3D.ZoneManager && B3D.ZoneManager.scene) {
        try { B3D.ZoneManager.scene.remove(this.stageGroup); } catch (e) {}
        disposeObj3D(this.stageGroup);
      }
      this.stageGroup = null; this.meshP1 = null; this.meshP2 = null; this.impactFlashLight = null;
      this.setBattleChromeHidden(false);
      this.setPlazaActorsVisible(true);
    }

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
      setTimeout(() => { fl.style.opacity = '0'; }, 140);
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
      const W = layer.clientWidth || 500, H = layer.clientHeight || 400;
      const sx = Math.max(55, Math.min(W - 55, (proj.x * 0.5 + 0.5) * W));
      const sy = Math.max(85, Math.min(H - 110, (-proj.y * 0.5 + 0.5) * H));

      const el = document.createElement('div');
      el.className = 'b3d-pb-float-dmg ' + (big ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl');
      el.style.left = sx.toFixed(0) + 'px'; el.style.top = sy.toFixed(0) + 'px';
      el.style.color = cssColor || '#fde047'; el.textContent = text;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1180);
    }

    playElementalSfx(elemId, isUlt, isBuff) {
      if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
      const A = B3D.Assets;
      const ctx = A && A.Music && typeof A.Music.ensureContext === 'function' ? A.Music.ensureContext() : null;
      if (!ctx || (A.Music && A.Music.muted)) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const tone = (f1, f2, dur, wave, vol, delay) => {
        const t = now + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = wave; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      };
      if (isBuff) { tone(392, 587, 0.22, 'sine', 0.12, 0); tone(587, 880, 0.32, 'triangle', 0.13, 0.12); return; }
      if (elemId === 'electric') { tone(1600, 180, 0.24, 'sawtooth', 0.15, 0); tone(950, 90, 0.34, 'square', 0.12, 0.08); }
      else if (elemId === 'fire') { tone(220, 48, 0.42, 'sawtooth', 0.18, 0); tone(520, 120, 0.3, 'triangle', 0.13, 0.06); }
      else if (elemId === 'light') { tone(1046, 1568, 0.22, 'sine', 0.13, 0); tone(880, 220, 0.45, 'triangle', 0.16, 0.1); }
      else if (elemId === 'dark') { tone(180, 42, 0.5, 'sawtooth', 0.16, 0); tone(310, 68, 0.42, 'square', 0.1, 0.08); }
      else if (elemId === 'water') { tone(440, 160, 0.28, 'sine', 0.14, 0); tone(680, 280, 0.25, 'triangle', 0.12, 0.09); }
      else { tone(360, 120, 0.3, 'triangle', 0.15, 0); tone(540, 240, 0.24, 'sawtooth', 0.1, 0.06); }
      if (isUlt) tone(140, 34, 0.65, 'sawtooth', 0.2, 0.04);
    }

    // ---- GOJO SPECIAL 3D VFX: HOLLOW PURPLE ----
    spawnHollowPurpleVfx(T, startPos, endPos, onImpact) {
      const grp = new T.Group();
      const dir = startPos.x < endPos.x ? 1 : -1;
      const castOrigin = startPos.clone().add(new T.Vector3(dir * 1.4, 2.0, 0));
      const targetPt = endPos.clone().add(new T.Vector3(0, 1.8, 0));
      grp.position.copy(castOrigin);

      const blueOrb = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }));
      const redOrb = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }));
      grp.add(blueOrb, redOrb);

      const purpleGrp = new T.Group(); purpleGrp.visible = false;
      purpleGrp.add(new T.Mesh(new T.SphereGeometry(1.15, 18, 14), new T.MeshBasicMaterial({ color: 0xffffff })));
      purpleGrp.add(new T.Mesh(new T.SphereGeometry(1.75, 18, 14), new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85, blending: T.AdditiveBlending })));
      const pRing1 = new T.Mesh(new T.TorusGeometry(2.1, 0.18, 8, 24), new T.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }));
      const pRing2 = new T.Mesh(new T.TorusGeometry(2.45, 0.14, 8, 24), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: T.AdditiveBlending }));
      pRing2.rotation.x = Math.PI / 2;
      purpleGrp.add(pRing1, pRing2); grp.add(purpleGrp);

      this.stageGroup.add(grp);
      this.playElementalSfx('light', false, true);
      let age = 0, fused = false;
      const self = this;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          if (age < 0.58) {
            const p = age / 0.58, sep = (1 - p) * 2.1, ang = age * 14;
            blueOrb.position.set(0, Math.sin(ang) * sep, Math.cos(ang) * sep);
            redOrb.position.set(0, -Math.sin(ang) * sep, -Math.cos(ang) * sep);
            return true;
          }
          if (!fused) {
            fused = true; blueOrb.visible = false; redOrb.visible = false; purpleGrp.visible = true;
            self.triggerScreenFlash('rgba(192,132,252,0.68)', 0.65); self.triggerScreenShake(true);
            self.playElementalSfx('dark', true, false);
          }
          const flyP = Math.min(1, (age - 0.58) / 0.48);
          grp.position.lerpVectors(castOrigin, targetPt, flyP);
          purpleGrp.rotation.x += dt * 11; purpleGrp.rotation.y += dt * 13;
          pRing1.rotation.z += dt * 15; pRing2.rotation.y -= dt * 14;
          purpleGrp.scale.setScalar(1.0 + Math.sin(age * 45) * 0.12);
          if (flyP >= 1) { if (onImpact) onImpact(); return false; }
          return true;
        }
      });
    }

    // ---- SUKUNA SPECIAL 3D VFX #1: FUGA (DIVINE FLAME BOW & NUCLEAR FIRE PILLAR!) ----
    spawnSukunaFugaVfx(T, startPos, endPos, onImpact) {
      const grp = new T.Group();
      const dir = startPos.x < endPos.x ? 1 : -1;
      const castOrigin = startPos.clone().add(new T.Vector3(dir * 1.4, 2.0, 0));
      const targetPt = endPos.clone().add(new T.Vector3(0, 1.5, 0));
      grp.position.copy(castOrigin);

      const fireMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92, blending: T.AdditiveBlending });
      const coreMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.98, blending: T.AdditiveBlending });
      // Blazing Flame Arrow
      const arrowGrp = new T.Group();
      const shaft = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 3.6, 8), coreMat);
      shaft.rotation.z = Math.PI / 2; arrowGrp.add(shaft);
      const aura = new T.Mesh(new T.CylinderGeometry(0.32, 0.45, 3.4, 8), fireMat);
      aura.rotation.z = Math.PI / 2; arrowGrp.add(aura);
      const head = new T.Mesh(new T.ConeGeometry(0.42, 1.1, 6), coreMat);
      head.rotation.z = dir > 0 ? -Math.PI / 2 : Math.PI / 2; head.position.x = dir * 2.1; arrowGrp.add(head);
      // Flame Bow Arc behind arrow
      const bow = new T.Mesh(new T.TorusGeometry(1.5, 0.12, 6, 18, Math.PI), fireMat);
      bow.rotation.z = dir > 0 ? -Math.PI / 2 : Math.PI / 2; bow.position.x = dir * 0.6;
      grp.add(bow, arrowGrp);

      // Towering Fire Pillar on Impact!
      const pillarGrp = new T.Group(); pillarGrp.visible = false;
      const pOutMat = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.82, side: T.DoubleSide, blending: T.AdditiveBlending });
      const pInMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95, blending: T.AdditiveBlending });
      const pOut = new T.Mesh(new T.CylinderGeometry(2.6, 3.4, 22, 16, 1, true), pOutMat); pOut.position.y = 11;
      const pIn = new T.Mesh(new T.CylinderGeometry(1.2, 1.7, 22, 12), pInMat); pIn.position.y = 11;
      pillarGrp.add(pOut, pIn);
      this.stageGroup.add(grp, pillarGrp);
      pillarGrp.position.set(endPos.x, 0, endPos.z);

      this.playElementalSfx('fire', false, false);
      let age = 0, impacted = false;
      const self = this;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          if (age < 0.45) {
            const p = age / 0.45;
            arrowGrp.position.x = -dir * p * 0.8;
            bow.scale.setScalar(0.8 + p * 0.35);
            return true;
          }
          if (age < 0.82) {
            bow.visible = false;
            const fp = Math.min(1, (age - 0.45) / 0.37);
            grp.position.lerpVectors(castOrigin, targetPt, fp);
            arrowGrp.rotation.x += dt * 16;
            return true;
          }
          if (!impacted) {
            impacted = true;
            arrowGrp.visible = false;
            pillarGrp.visible = true;
            self.triggerScreenFlash('rgba(249,115,22,0.72)', 0.7);
            self.triggerScreenShake(true);
            self.playElementalSfx('fire', true, false);
            if (onImpact) onImpact();
          }
          const pp = Math.min(1, (age - 0.82) / 0.72);
          pillarGrp.rotation.y += dt * 7;
          const sc = pp < 0.25 ? (0.4 + (pp / 0.25) * 0.9) : (1.3 - (pp - 0.25) * 0.6);
          pillarGrp.scale.set(sc, 1, sc);
          pOutMat.opacity = Math.max(0, 0.85 * (1 - pp));
          pInMat.opacity = Math.max(0, 0.95 * (1 - pp));
          if (pp >= 1) {
            self.stageGroup.remove(pillarGrp);
            disposeObj3D(pillarGrp);
            return false;
          }
          return true;
        }
      });
    }

    // ---- SUKUNA SPECIAL 3D VFX #2: DISMANTLE / CLEAVE CRIMSON SLASH STORM ----
    spawnSukunaSlashVfx(T, targetPos, isCleave, onImpact) {
      const grp = new T.Group();
      grp.position.set(targetPos.x, 1.8, targetPos.z);
      const count = isCleave ? 7 : 4;
      const blades = [];
      for (let i = 0; i < count; i++) {
        const mat = new T.MeshBasicMaterial({ color: i % 2 === 0 ? 0xef4444 : 0xfecaca, transparent: true, opacity: 0.96, blending: T.AdditiveBlending });
        const b = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 5.2), mat);
        b.rotation.set((i % 3 - 1) * 0.75, (i / count) * Math.PI, (i % 2 === 0 ? 0.65 : -0.65));
        b.position.set((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.2);
        grp.add(b);
        blades.push({ mesh: b, mat, delay: i * 0.065 });
      }
      this.stageGroup.add(grp);
      if (onImpact) onImpact();
      let age = 0;
      const dur = 0.62;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt;
          blades.forEach((bl) => {
            const loc = age - bl.delay;
            bl.mesh.visible = loc >= 0 && loc < 0.34;
            if (bl.mesh.visible) {
              const p = loc / 0.34;
              bl.mesh.scale.set(1, 1, 0.4 + p * 1.2);
              bl.mat.opacity = Math.max(0, 1 - p);
            }
          });
          return age < dur;
        }
      });
    }

    spawnShockwaveAndParticles(T, pos, colorHex, secondHex, scaleMult) {
      const s = scaleMult || 1.0, grp = new T.Group(); grp.position.copy(pos);
      const ringMat = new T.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending });
      const ring = new T.Mesh(new T.RingGeometry(0.4, 1.05, 28), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.25; grp.add(ring);
      const coreMat = new T.MeshBasicMaterial({ color: secondHex || 0xffffff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
      const core = new T.Mesh(new T.SphereGeometry(0.85 * s, 14, 12), coreMat); core.position.y = 1.4; grp.add(core);
      const shards = [], shardGeo = new T.OctahedronGeometry(0.28 * s, 0);
      for (let i = 0; i < 18; i++) {
        const sh = new T.Mesh(shardGeo, new T.MeshBasicMaterial({ color: i % 2 === 0 ? colorHex : (secondHex || 0xffffff), transparent: true, opacity: 1, blending: T.AdditiveBlending }));
        sh.position.set(0, 1.4, 0); grp.add(sh);
        const ang = (i / 18) * Math.PI * 2 + Math.random() * 0.4, spd = (5.5 + Math.random() * 6.5) * s;
        shards.push({ mesh: sh, vx: Math.cos(ang) * spd, vy: (2.8 + Math.random() * 6.5) * s, vz: Math.sin(ang) * spd });
      }
      this.stageGroup.add(grp);
      let age = 0, dur = 0.72;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt; const p = Math.min(1, age / dur);
          ring.scale.setScalar((0.6 + p * 4.8) * s); ringMat.opacity = Math.max(0, 0.95 * (1 - p));
          core.scale.setScalar((1 + p * 2.2) * s); coreMat.opacity = Math.max(0, 0.85 * (1 - p * 1.3));
          shards.forEach((sh) => {
            sh.mesh.position.x += sh.vx * dt; sh.mesh.position.y += sh.vy * dt; sh.mesh.position.z += sh.vz * dt;
            sh.vy -= 14 * dt; sh.mesh.rotation.x += dt * 9; sh.mesh.rotation.y += dt * 7;
            sh.mesh.scale.setScalar(Math.max(0.01, 1 - p)); sh.mesh.material.opacity = Math.max(0, 1 - p);
          });
          return age < dur;
        }
      });
    }

    spawnSkyLightningVfx(T, targetPos, isUlt, onImpact) {
      const grp = new T.Group(), bolts = [], boltCount = isUlt ? 4 : 2;
      for (let b = 0; b < boltCount; b++) {
        const pts = [], ox = b === 0 ? 0 : (Math.random() - 0.5) * 2.4, oz = b === 0 ? 0 : (Math.random() - 0.5) * 2.4;
        for (let seg = 0; seg <= 9; seg++) {
          const frac = seg / 9, y = 16 * (1 - frac) + 0.4;
          pts.push(new T.Vector3(targetPos.x + ox + (seg === 0 || seg === 9 ? 0 : (Math.random() - 0.5) * 1.9), y, targetPos.z + oz + (seg === 0 || seg === 9 ? 0 : (Math.random() - 0.5) * 1.9)));
        }
        const line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: b % 2 === 0 ? 0xfef08a : 0x38bdf8, transparent: true, opacity: 1 }));
        grp.add(line); bolts.push(line);
      }
      const coreMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, blending: T.AdditiveBlending });
      const coreBeam = new T.Mesh(new T.CylinderGeometry(0.18, isUlt ? 0.65 : 0.4, 16, 8), coreMat); coreBeam.position.set(targetPos.x, 8.2, targetPos.z); grp.add(coreBeam);
      this.stageGroup.add(grp);
      if (onImpact) onImpact();
      let age = 0, dur = 0.58;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt; const p = Math.min(1, age / dur), flicker = Math.sin(age * 65) > -0.2 ? 1 : 0.25;
          coreMat.opacity = Math.max(0, (1 - p) * 0.9 * flicker);
          bolts.forEach((l) => { l.material.opacity = Math.max(0, (1 - p) * flicker); });
          return age < dur;
        }
      });
    }

    spawnOrbitalLightBeamVfx(T, targetPos, isUlt, onImpact) {
      const grp = new T.Group(); grp.position.set(targetPos.x, 0, targetPos.z);
      const outerMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.72, side: T.DoubleSide, blending: T.AdditiveBlending });
      const innerMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending });
      const r = isUlt ? 2.1 : 1.3;
      const outer = new T.Mesh(new T.CylinderGeometry(r, r * 1.15, 22, 16, 1, true), outerMat); outer.position.y = 11;
      const inner = new T.Mesh(new T.CylinderGeometry(r * 0.45, r * 0.55, 22, 12), innerMat); inner.position.y = 11;
      grp.add(outer, inner);
      const halos = [];
      for (let i = 0; i < 3; i++) {
        const h = new T.Mesh(new T.TorusGeometry(r * (1.2 + i * 0.35), 0.14, 8, 24), new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
        h.rotation.x = Math.PI / 2; h.position.y = 1.2 + i * 2.4; grp.add(h); halos.push(h);
      }
      this.stageGroup.add(grp);
      if (onImpact) onImpact();
      let age = 0, dur = 0.85;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt; const p = Math.min(1, age / dur), sc = p < 0.25 ? (p / 0.25) : (1 - (p - 0.25) / 0.75);
          outer.scale.set(Math.max(0.05, sc), 1, Math.max(0.05, sc)); inner.scale.set(Math.max(0.05, sc), 1, Math.max(0.05, sc));
          outerMat.opacity = Math.max(0, 0.75 * (1 - p)); innerMat.opacity = Math.max(0, 0.95 * (1 - p));
          halos.forEach((h, idx) => { h.rotation.z += dt * (idx % 2 === 0 ? 5 : -5); h.position.y += dt * 3.5; h.material.opacity = Math.max(0, 1 - p); });
          return age < dur;
        }
      });
    }

    spawnProjectileSpellVfx(T, startPos, endPos, elemId, isUlt, onImpact) {
      const grp = new T.Group();
      const palette = {
        fire: { main: 0xf97316, sub: 0xfef08a }, water: { main: 0x38bdf8, sub: 0xe0f2fe },
        nature: { main: 0x22c55e, sub: 0xbef264 }, dark: { main: 0x9333ea, sub: 0x22d3ee },
        electric: { main: 0xfacc15, sub: 0x38bdf8 }, light: { main: 0xfef08a, sub: 0xffffff }
      }[elemId] || { main: 0xf97316, sub: 0xfde047 };
      const sc = isUlt ? 1.55 : 1.05;
      const core = new T.Mesh(new T.SphereGeometry(0.68 * sc, 14, 12), new T.MeshBasicMaterial({ color: elemId === 'dark' ? 0x0f172a : palette.sub }));
      const aura = new T.Mesh(new T.OctahedronGeometry(1.05 * sc, 0), new T.MeshBasicMaterial({ color: palette.main, transparent: true, opacity: 0.78, blending: T.AdditiveBlending }));
      const orbitRing = new T.Mesh(new T.TorusGeometry(1.15 * sc, 0.14 * sc, 8, 20), new T.MeshBasicMaterial({ color: palette.main, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
      grp.add(core, aura, orbitRing);
      const tail = [];
      for (let i = 0; i < 6; i++) {
        const tm = new T.Mesh(new T.SphereGeometry((0.45 - i * 0.06) * sc, 8, 8), new T.MeshBasicMaterial({ color: i % 2 === 0 ? palette.main : palette.sub, transparent: true, opacity: 0.7 - i * 0.09, blending: T.AdditiveBlending }));
        grp.add(tm); tail.push(tm);
      }
      const p0 = startPos.clone().add(new T.Vector3(0, 1.7, 0)), p1 = endPos.clone().add(new T.Vector3(0, 1.5, 0));
      grp.position.copy(p0); this.stageGroup.add(grp);
      let prog = 0, speed = isUlt ? 2.1 : 2.65, arcH = elemId === 'fire' || isUlt ? 2.6 : 1.0;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          prog += dt * speed; const clamped = Math.min(1, prog);
          grp.position.lerpVectors(p0, p1, clamped); grp.position.y += Math.sin(clamped * Math.PI) * arcH;
          aura.rotation.x += dt * 10; aura.rotation.y += dt * 12; orbitRing.rotation.x += dt * 8; orbitRing.rotation.z += dt * 9;
          const dirX = p0.x < p1.x ? -1 : 1;
          tail.forEach((tm, idx) => { tm.position.set(dirX * (idx + 1) * 0.45 * sc, Math.sin(prog * 18 + idx) * 0.18, Math.cos(prog * 18 + idx) * 0.18); });
          if (prog >= 1) { if (onImpact) onImpact(); return false; }
          return true;
        }
      });
    }

    spawnBuffAuraVfx(T, pos, colorHex) {
      const grp = new T.Group(); grp.position.copy(pos);
      const domeMat = new T.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.36, wireframe: true, blending: T.AdditiveBlending });
      const dome = new T.Mesh(new T.SphereGeometry(2.1, 14, 10), domeMat); dome.position.y = 1.3; grp.add(dome);
      const rings = [];
      for (let i = 0; i < 3; i++) {
        const r = new T.Mesh(new T.TorusGeometry(1.85, 0.12, 8, 24), new T.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
        r.rotation.x = Math.PI / 2; r.position.y = 0.2 + i * 0.7; grp.add(r); rings.push(r);
      }
      this.stageGroup.add(grp);
      let age = 0, dur = 0.95;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt; const p = Math.min(1, age / dur);
          dome.rotation.y += dt * 3; dome.scale.setScalar(0.8 + p * 0.45); domeMat.opacity = Math.max(0, 0.45 * (1 - p));
          rings.forEach((r) => { r.position.y += dt * 3.0; r.rotation.z += dt * 5; r.material.opacity = Math.max(0, 1 - p); });
          return age < dur;
        }
      });
    }

    playActionVfx(act) {
      if (!act || !this.stageGroup || !this.state) return;
      const PD = B3D.Pets.Data, PMod = B3D.Pets.Models;
      const eng = B3D.ZoneManager.engine, T = eng && eng.THREE;
      if (!T) return;

      const isP1Actor = this.state.p1 && act.actorId === this.state.p1.ownerId;
      const fromMesh = isP1Actor ? this.meshP1 : this.meshP2;
      const toMesh = isP1Actor ? this.meshP2 : this.meshP1;
      const actorData = isP1Actor ? this.state.p1 : this.state.p2;
      const sk = PD.SKILLS[act.skillId] || { name: act.skillId || 'Attack', power: act.damage > 0 ? 30 : 0, element: act.element || 'fire', effect: null };
      const elemId = act.element || sk.element || (actorData && actorData.element) || 'fire';
      const elem = PD.ELEMENTS[elemId] || PD.ELEMENTS.fire;
      const cssHex = '#' + elem.hex.toString(16).padStart(6, '0');
      const isUlt = (sk.power || 0) >= 55;
      const isVoice = String(act.text || '').indexOf('Voice+20%') !== -1;

      if (act.skillId === 'stunned') {
        if (fromMesh) this.spawnFloatingNumber(fromMesh.position.clone().add(new T.Vector3(0, 3.0, 0)), '⚡ STUNNED!', '#facc15', false);
        this.playElementalSfx('electric', false, false);
        return;
      }

      const startPos = fromMesh ? fromMesh.position : new T.Vector3(isP1Actor ? -4.6 : 4.6, 0, 0);
      const endPos = toMesh ? toMesh.position : new T.Vector3(isP1Actor ? 4.6 : -4.6, 0, 0);

      // 0A. GOJO DOMAIN EXPANSION: UNLIMITED VOID!
      if (act.skillId === 'unlimited_void' || sk.vfx === 'domain_void') {
        if (fromMesh) { PMod.triggerAttackAnim(fromMesh); if (typeof PMod.triggerUnlimitedVoid === 'function') PMod.triggerUnlimitedVoid(fromMesh, endPos); }
        setTimeout(() => {
          if (!this.stageGroup) return;
          this.spawnShockwaveAndParticles(T, endPos, 0x38bdf8, 0xc084fc, 2.0);
          this.triggerScreenShake(true); this.triggerScreenFlash('rgba(56,189,248,0.62)', 0.65);
          if (this.impactFlashLight) { this.impactFlashLight.color.setHex(0x38bdf8); this.impactFlashLight.position.set(endPos.x, 3.8, 1.5); this.impactFlashTimer = 0.55; }
          if (isP1Actor) this.p2Recoil = 1.0; else this.p1Recoil = 1.0;
          if (act.damage > 0) this.spawnFloatingNumber(endPos.clone().add(new T.Vector3(0, 3.4, 0)), '♾️ -' + act.damage + ' พรมแดนไร้ขอบเขต!', '#38bdf8', true);
        }, 1150);
        return;
      }

      // 0B. SUKUNA DOMAIN EXPANSION: MALEVOLENT SHRINE!
      if (act.skillId === 'malevolent_shrine' || sk.vfx === 'domain_shrine') {
        if (fromMesh) { PMod.triggerAttackAnim(fromMesh); if (typeof PMod.triggerMalevolentShrine === 'function') PMod.triggerMalevolentShrine(fromMesh, endPos); }
        setTimeout(() => {
          if (!this.stageGroup) return;
          this.spawnShockwaveAndParticles(T, endPos, 0xef4444, 0xfef08a, 2.1);
          this.triggerScreenShake(true); this.triggerScreenFlash('rgba(239,68,68,0.68)', 0.70);
          if (this.impactFlashLight) { this.impactFlashLight.color.setHex(0xef4444); this.impactFlashLight.position.set(endPos.x, 3.8, 1.5); this.impactFlashTimer = 0.6; }
          if (isP1Actor) this.p2Recoil = 1.0; else this.p1Recoil = 1.0;
          if (act.damage > 0) this.spawnFloatingNumber(endPos.clone().add(new T.Vector3(0, 3.4, 0)), '⛩️ -' + act.damage + ' อารามสงฆ์ซ่อนมาร!', '#f87171', true);
        }, 1150);
        return;
      }

      // 1. Cut-In Banner + Caster Lunge + Cry
      this.showSkillCutIn(actorData ? actorData.nickname : 'Pet', sk.name, elem.icon, cssHex, isUlt, isVoice);
      if (fromMesh) PMod.triggerAttackAnim(fromMesh);
      if (actorData) PMod.playPetCry(actorData.speciesId, 'attack');

      if (!act.damage || act.damage <= 0) {
        this.playElementalSfx(elemId, false, true);
        if (fromMesh) {
          this.spawnBuffAuraVfx(T, fromMesh.position, elem.hex);
          this.spawnFloatingNumber(fromMesh.position.clone().add(new T.Vector3(0, 3.1, 0)), '🛡️ ' + sk.name.toUpperCase() + '!', '#38bdf8', false);
        }
        return;
      }

      const onImpact = () => {
        const targetPos = toMesh ? toMesh.position : new T.Vector3(isP1Actor ? 4.6 : -4.6, 0, 0);
        const subHex = elemId === 'dark' ? 0x22d3ee : (elemId === 'water' ? 0xe0f2fe : 0xfef08a);
        const mainCol = (act.skillId === 'sukuna_dismantle' || act.skillId === 'sukuna_cleave') ? 0xef4444 : elem.hex;

        this.spawnShockwaveAndParticles(T, targetPos, mainCol, subHex, isUlt ? 1.65 : 1.15);
        this.playElementalSfx(elemId, isUlt, false);
        this.triggerScreenShake(isUlt || act.elemMult > 1);
        this.triggerScreenFlash(isUlt ? 'rgba(253,224,71,0.52)' : 'rgba(255,255,255,0.34)', isUlt ? 0.55 : 0.32);

        if (this.impactFlashLight) { this.impactFlashLight.color.setHex(mainCol); this.impactFlashLight.position.set(targetPos.x, 3.6, 1.5); this.impactFlashTimer = 0.45; }
        if (isP1Actor) this.p2Recoil = 1.0; else this.p1Recoil = 1.0;

        let dmgColor = act.elemMult > 1 ? '#fde047' : (act.elemMult < 1 ? '#94a3b8' : '#fb7185');
        let tag = act.elemMult > 1 ? ' 💥ชนะธาตุ!' : (isUlt ? ' 🔥ULT!' : '');
        if (act.skillId === 'hollow_purple') { dmgColor = '#e879f9'; tag = ' 🟣มุราซากิ!'; }
        else if (act.skillId === 'sukuna_fuga') { dmgColor = '#fb923c'; tag = ' 🔥ศรเพลิงฟูกะ!'; }
        else if (act.skillId === 'sukuna_cleave') { dmgColor = '#f87171'; tag = ' 🩸ฮาจิ!'; }
        this.spawnFloatingNumber(targetPos.clone().add(new T.Vector3(0, 3.1, 0)), '-' + act.damage + tag, dmgColor, isUlt || act.elemMult > 1);

        if ((sk.effect === 'heal' || sk.effect === 'drain') && fromMesh) {
          this.spawnBuffAuraVfx(T, fromMesh.position, 0x22c55e);
          this.spawnFloatingNumber(fromMesh.position.clone().add(new T.Vector3(0, 3.2, 0)), '💚 HEAL!', '#4ade80', false);
        } else if (sk.effect === 'shield' && fromMesh) {
          this.spawnBuffAuraVfx(T, fromMesh.position, 0x38bdf8);
          this.spawnFloatingNumber(fromMesh.position.clone().add(new T.Vector3(0, 3.2, 0)), '🛡️ SHIELD!', '#38bdf8', false);
        }
      };

      // Route to Special 3D Spell Choreography
      if (act.skillId === 'hollow_purple') {
        this.spawnHollowPurpleVfx(T, startPos, endPos, onImpact);
      } else if (act.skillId === 'sukuna_fuga') {
        this.spawnSukunaFugaVfx(T, startPos, endPos, onImpact);
      } else if (act.skillId === 'sukuna_dismantle' || act.skillId === 'sukuna_cleave') {
        setTimeout(() => this.spawnSukunaSlashVfx(T, endPos, act.skillId === 'sukuna_cleave', onImpact), 160);
      } else if (elemId === 'electric') {
        setTimeout(() => this.spawnSkyLightningVfx(T, endPos, isUlt, onImpact), 200);
      } else if (elemId === 'light') {
        setTimeout(() => this.spawnOrbitalLightBeamVfx(T, endPos, isUlt, onImpact), 200);
      } else {
        this.spawnProjectileSpellVfx(T, startPos, endPos, elemId, isUlt, onImpact);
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

      if (this.status === 'FINISHED') this.settleBattleFinished(this.winnerId, matchData.rewards || null);
      else this.syncPollingState();
    }

    exitBattleHud() {
      this.stopPolling();
      B3D.Assets.stopMic();
      this.disposeBattleStage3D();
      const hud = document.getElementById('b3dPetBattleHud');
      if (hud) hud.classList.add('hidden');
      this.status = 'IDLE'; this.busy = false;
      if (B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'plaza') B3D.Assets.Music.playZone('plaza');
    }

    formatFighterMeta(f) {
      if (!f) return 'กำลังรอคู่ต่อสู้...';
      const PD = B3D.Pets.Data, elem = PD.ELEMENTS[f.element] || PD.ELEMENTS.fire;
      const tags = [elem.icon + elem.th, 'Lv.' + f.level, 'S' + f.stage];
      if (f.shield > 0) tags.push('🛡️' + f.shield);
      if (f.burnTurns > 0) tags.push('🔥Burn');
      if (f.buffDefTurns > 0) tags.push('⬆️DEF');
      if (f.stunned) tags.push('⚡Stun');
      return tags.join(' • ');
    }

    updateBattleHud() {
      if (!this.state) return;
      const PD = B3D.Pets.Data, myUid = this.getMyUserId(), p1 = this.state.p1, p2 = this.state.p2;
      document.getElementById('b3dPbModePill').textContent = this.mode === 'PVP' ? '🌐 ONLINE PvP' : (this.mode === 'BOT' ? '🤖 ARENA TRIAL' : '🧪 PRACTICE');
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

      const isMyTurn = this.status === 'ACTIVE' && this.activePlayerId === myUid && !this.busy;
      document.getElementById('b3dPbWaitBox').classList.toggle('hidden', this.status === 'FINISHED' || isMyTurn);
      document.getElementById('b3dPbResultBox').classList.toggle('hidden', this.status !== 'FINISHED');
      document.getElementById('b3dPbCommandDeck').classList.toggle('hidden', !isMyTurn);

      if (this.status === 'WAITING') {
        document.getElementById('b3dPbWaitTitle').textContent = '⏳ กำลังรอผู้เล่นอื่นเข้าจับคู่ Online PvP...';
        document.getElementById('b3dPbRoomCode').textContent = 'รหัสห้อง: ' + this.matchId + ' (อีกเครื่องกดเข้า Colosseum จะเห็นห้องนี้ทันที)';
      } else if (this.status === 'ACTIVE' && !isMyTurn) {
        document.getElementById('b3dPbWaitTitle').textContent = this.busy ? '⚡ กำลังปล่อยสกิลและคำนวณผล...' : '⏳ ตาของคู่ต่อสู้ กำลังรอเลือกสกิล...';
        document.getElementById('b3dPbRoomCode').textContent = 'ซิงก์สถานะอัตโนมัติทุก 2.5 วินาที';
      }

      if (isMyTurn) {
        const myFighter = p1 && p1.ownerId === myUid ? p1 : p2;
        const oppFighter = p1 && p1.ownerId === myUid ? p2 : p1;
        const grid = document.getElementById('b3dPbSkillsGrid');
        const sp = PD.SPECIES[myFighter.speciesId] || PD.SPECIES.ember_pup;

        const vSt = document.getElementById('b3dPbVoiceStatus'), vBtn = document.getElementById('b3dPbVoiceBtn');
        if (this.voiceBoostReady) {
          vSt.textContent = '🔥 VOICE BOOST พร้อมใช้งาน (+20% ATK ในเทิร์นนี้!)';
          vBtn.disabled = true; vBtn.textContent = '✅ +20% พร้อม!';
        } else {
          vSt.textContent = '🎙️ พูดคำว่า "' + sp.vocab.word.toUpperCase() + '" (' + sp.vocab.meaning + ') เพื่อบัฟ +20%!';
          vBtn.disabled = false; vBtn.textContent = '🎙️ พูดบัฟ +20%';
        }

        grid.innerHTML = '';
        (myFighter.skills || []).forEach((sid) => {
          const sk = PD.SKILLS[sid];
          if (!sk) return;
          const cdLeft = (myFighter.cooldowns && myFighter.cooldowns[sid]) || 0;
          const el = PD.ELEMENTS[sk.element] || PD.ELEMENTS.fire;
          const mult = oppFighter ? PD.getElementMultiplier(sk.element, oppFighter.element) : 1.0;
          const advHtml = mult > 1 ? '<span class="text-emerald-300">↑ชนะธาตุ</span>' : (mult < 1 ? '<span class="text-rose-300">↓แพ้ธาตุ</span>' : '');

          let btnStyle = 'bg-slate-800 hover:bg-indigo-700 border-slate-600 hover:border-yellow-300';
          let titleTxt = el.icon + ' ' + esc(sk.name);
          let subTxt = sk.power > 0 ? 'PWR ' + sk.power : 'BUFF';

          if (cdLeft > 0) {
            btnStyle = 'bg-slate-900 border-slate-700 opacity-45 cursor-not-allowed';
          } else if (sid === 'unlimited_void') {
            btnStyle = 'bg-gradient-to-r from-slate-900 via-blue-700 to-purple-700 hover:brightness-125 border-cyan-300 shadow-[0_0_14px_rgba(56,189,248,0.65)]';
            titleTxt = '♾️ กางอาณาเขต!'; subTxt = 'พรมแดนไร้ขอบเขต • PWR ' + sk.power;
          } else if (sid === 'malevolent_shrine') {
            btnStyle = 'bg-gradient-to-r from-zinc-950 via-red-800 to-rose-600 hover:brightness-125 border-red-300 shadow-[0_0_14px_rgba(239,68,68,0.75)]';
            titleTxt = '⛩️ กางอาณาเขต!'; subTxt = 'อารามสงฆ์ซ่อนมาร • PWR ' + sk.power;
          } else if (sid === 'hollow_purple') {
            btnStyle = 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-indigo-700 hover:brightness-125 border-fuchsia-300';
            titleTxt = '🟣 มุราซากิ';
          } else if (sid === 'sukuna_fuga') {
            btnStyle = 'bg-gradient-to-r from-orange-600 via-red-600 to-amber-500 hover:brightness-125 border-amber-200';
            titleTxt = '🔥 ศรเพลิงฟูกะ';
          } else if (sid === 'sukuna_cleave') {
            btnStyle = 'bg-gradient-to-r from-rose-800 to-red-700 hover:brightness-115 border-rose-400';
            titleTxt = '🩸 ฮาจิ (สับ)';
          } else if (sid === 'sukuna_dismantle') {
            titleTxt = '⚔️ ไค (คมมีด)';
          } else if (sk.power >= 55) {
            btnStyle = 'bg-gradient-to-r from-amber-700 to-rose-700 hover:brightness-110 border-yellow-300';
          }

          const btn = document.createElement('button');
          btn.type = 'button'; btn.disabled = cdLeft > 0;
          btn.className = 'p-2 rounded-xl border text-left transition ' + btnStyle;
          btn.innerHTML =
            '<div class="flex justify-between items-center text-[11px] font-black text-white"><span>' + titleTxt + '</span>' + (cdLeft > 0 ? '<span class="text-amber-300">CD ' + cdLeft + '</span>' : '') + '</div>' +
            '<div class="flex justify-between items-center text-[9px] text-slate-200 mt-0.5"><span class="truncate">' + subTxt + '</span>' + advHtml + '</div>';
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
      const targetWord = sp.vocab.word, stEl = document.getElementById('b3dPbVoiceStatus');

      B3D.Assets.listenVoice(
        targetWord,
        (ok, heard) => {
          if (ok) {
            this.voiceBoostReady = true;
            B3D.Assets.playSfx('hatch');
            B3D.Pets.Manager.grantPetXp(myFighter.petUid, 18, { wordLearned: true, voiceCrit: true });
            const myMesh = this.state.p1 && this.state.p1.ownerId === myUid ? this.meshP1 : this.meshP2;
            const eng = B3D.ZoneManager && B3D.ZoneManager.engine;
            if (myMesh && eng && eng.THREE) {
              this.spawnBuffAuraVfx(eng.THREE, myMesh.position, 0xf472b6);
              this.spawnFloatingNumber(myMesh.position.clone().add(new eng.THREE.Vector3(0, 3.2, 0)), '🎙️ +20% ATK!', '#f472b6', true);
            }
            this.updateBattleHud();
          } else if (stEl) {
            stEl.textContent = '🎙️ ได้ยิน "' + heard + '" — ลองพูด "' + targetWord + '" อีกครั้ง หรือกดสกิลได้เลย!';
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

      const isDomain = skillId === 'unlimited_void' || skillId === 'malevolent_shrine';
      const isHeavyVfx = skillId === 'hollow_purple' || skillId === 'sukuna_fuga';

      if (this.authoritative && typeof window.apiCall === 'function') {
        try {
          const res = await window.apiCall('pet_pvp_submit_turn', { matchId: this.matchId, skillId, voiceBoost: boostUsed });
          if (!res || !res.ok || !res.data) throw new Error((res && res.message) || 'ส่งเทิร์นไม่สำเร็จ');
          const d = res.data, actions = d.actions || [];
          if (actions[0]) this.playActionVfx(actions[0]);

          const hasBotCounter = Boolean(actions[1]);
          const counterDelay = isDomain ? 2600 : (isHeavyVfx ? 1400 : 900);
          const settleDelay = hasBotCounter ? (counterDelay + 750) : (isDomain ? 2400 : (isHeavyVfx ? 1300 : 750));

          if (hasBotCounter) setTimeout(() => { if (this.stageGroup) this.playActionVfx(actions[1]); }, counterDelay);

          setTimeout(() => {
            this.state = d.state; this.turnNumber = d.turnNumber; this.activePlayerId = d.activePlayerId;
            this.status = d.status; this.winnerId = d.winnerId || ''; this.busy = false;
            this.updateBattleHud();
            if (this.status === 'FINISHED') setTimeout(() => this.settleBattleFinished(this.winnerId, d.rewards || null), 650);
            else this.syncPollingState();
          }, settleDelay);
          return;
        } catch (err) {
          this.busy = false;
          const eng = B3D.ZoneManager.engine;
          if (eng) eng.showBanner('⚠️ ' + err.message, 'bg-rose-600 text-white');
          this.updateBattleHud();
          return;
        }
      }

      this.resolveLocalPracticeTurn(skillId, boostUsed);
    }

    resolveLocalPracticeTurn(skillId, voiceBoost) {
      const PD = B3D.Pets.Data;
      const isDomain = skillId === 'unlimited_void' || skillId === 'malevolent_shrine';
      const isHeavyVfx = skillId === 'hollow_purple' || skillId === 'sukuna_fuga';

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
        if (sk.effect === 'stun') def.stunned = true;
        if (sk.effect === 'drain' && dmg > 0) atk.hp = Math.min(atk.maxHp, atk.hp + Math.round(dmg * 0.35));
        if (atk.buffDefTurns > 0) atk.buffDefTurns--;
        return {
          actorId: atk.ownerId, skillId: sk.id, element: sk.element, damage: dmg, elemMult: mult,
          text: atk.nickname + ' ใช้ ' + sk.name + (vBoost ? ' 🎙️Voice+20%' : '') + (dmg > 0 ? (' -' + dmg + ' HP') : '!')
        };
      };

      const act1 = runOne(this.state.p1, this.state.p2, skillId, voiceBoost);
      this.state.log.push(act1.text);
      this.playActionVfx(act1);

      const waitAfterP1 = isDomain ? 2700 : (isHeavyVfx ? 1400 : 950);

      if (this.state.p2.hp <= 0) {
        this.status = 'FINISHED'; this.winnerId = this.state.p1.ownerId; this.busy = false;
        setTimeout(() => { this.updateBattleHud(); this.settleBattleFinished(this.winnerId, null); }, isDomain ? 2400 : 900);
        return;
      }

      setTimeout(() => {
        if (this.status !== 'ACTIVE') return;
        let act2;
        if (this.state.p2.stunned) {
          this.state.p2.stunned = false;
          act2 = { actorId: this.state.p2.ownerId, skillId: 'stunned', damage: 0, text: this.state.p2.nickname + ' ติดสตั้นในอาณาเขต ขยับไม่ได้!' };
        } else {
          const ready = this.state.p2.skills.filter((s) => (this.state.p2.cooldowns[s] || 0) <= 0);
          const pick = ready.length ? ready[Math.floor(Math.random() * ready.length)] : this.state.p2.skills[0];
          act2 = runOne(this.state.p2, this.state.p1, pick, false);
        }
        this.state.log.push(act2.text);
        this.playActionVfx(act2);
        this.turnNumber += 1;

        setTimeout(() => {
          if (this.state.p1.hp <= 0) {
            this.status = 'FINISHED'; this.winnerId = this.state.p2.ownerId; this.busy = false;
            this.updateBattleHud();
            setTimeout(() => this.settleBattleFinished(this.winnerId, null), 750);
          } else { this.busy = false; this.updateBattleHud(); }
        }, 550);
      }, waitAfterP1);
    }

    syncPollingState() {
      this.stopPolling();
      if (!this.authoritative || this.status === 'FINISHED') return;
      const myUid = this.getMyUserId();
      if (!(this.status === 'WAITING' || (this.status === 'ACTIVE' && this.activePlayerId !== myUid))) return;

      this.pollTimer = setInterval(async () => {
        if (this.busy || !this.matchId) return;
        try {
          const res = await window.apiCall('pet_pvp_get_state', { matchId: this.matchId });
          if (!res || !res.ok || !res.data) return;
          const d = res.data, hadP2 = Boolean(this.state && this.state.p2);
          const turnChanged = d.turnNumber !== this.turnNumber || d.status !== this.status || d.activePlayerId !== this.activePlayerId;

          this.state = d.state; this.status = d.status; this.turnNumber = d.turnNumber;
          this.activePlayerId = d.activePlayerId; this.winnerId = d.winnerId || '';

          if (!hadP2 && this.state && this.state.p2) { this.mountBattleStage3D(); B3D.Assets.playSfx('portal'); }
          if (turnChanged && this.state && this.state.lastAction) this.playActionVfx(this.state.lastAction);
          this.updateBattleHud();

          if (this.status === 'FINISHED') { this.stopPolling(); this.settleBattleFinished(this.winnerId, null); }
          else if (this.status === 'ACTIVE' && this.activePlayerId === myUid) this.stopPolling();
        } catch (e) {}
      }, 2500);
    }

    stopPolling() { if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; } }

    async settleBattleFinished(winnerId, serverRewards) {
      this.stopPolling();
      const myUid = this.getMyUserId(), isDraw = winnerId === 'DRAW', isWin = winnerId === myUid;
      const outcome = isDraw ? 'draw' : (isWin ? 'win' : 'lose');
      const myRew = (serverRewards && serverRewards[myUid]) || {
        outcome, ratingDelta: this.authoritative ? (isWin ? 14 : -6) : 0,
        xp: isWin ? 45 : 20, gold: isWin ? 40 : 15, petXp: isWin ? 55 : 25
      };

      if (!this.settledMatches.has(this.matchId)) {
        this.settledMatches.add(this.matchId);
        const PM = B3D.Pets.Manager, ap = PM.ensureStore(), eq = PM.getEquippedPet();
        if (eq) {
          eq.battleStats[outcome === 'win' ? 'wins' : (outcome === 'lose' ? 'losses' : 'draws')] += 1;
          PM.grantPetXp(eq.petUid, myRew.petXp || 30, { trainingSession: true });
        }
        if (myRew.newRating) ap.ranked.rating = myRew.newRating;
        ap.ranked[outcome === 'win' ? 'wins' : (outcome === 'lose' ? 'losses' : 'draws')] += 1;
        ap.ranked.history.unshift({
          matchId: this.matchId, mode: this.mode,
          p1Name: this.state && this.state.p1 ? this.state.p1.ownerName : 'You',
          p2Name: this.state && this.state.p2 ? this.state.p2.ownerName : 'Bot',
          winnerId: winnerId || '-'
        });
        if (ap.ranked.history.length > 20) ap.ranked.history.length = 20;
        B3D.DataStore.save();

        await B3D.DataStore.claimReward('petbat_' + this.matchId, {
          zoneId: 'plaza', title: 'Pet Battle (' + this.mode + ' — ' + outcome.toUpperCase() + ')',
          status: isWin ? 'success' : 'failed', xp: myRew.xp || 20, gold: myRew.gold || 15
        });
      }

      const PMod = B3D.Pets.Models, eng = B3D.ZoneManager && B3D.ZoneManager.engine;
      if (isWin && this.meshP1) {
        PMod.triggerEmote(this.meshP1, 'cheer');
        if (eng && eng.THREE) this.spawnShockwaveAndParticles(eng.THREE, this.meshP1.position, 0xfacc15, 0x38bdf8, 1.5);
      }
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
      if (this.status === 'FINISHED' || this.status === 'IDLE') { this.exitBattleHud(); return; }
      if (!confirm('ต้องการออกจากสนามประลองตอนนี้ใช่ไหมครับ?')) return;
      if (this.authoritative && this.matchId && typeof window.apiCall === 'function') {
        try { await window.apiCall('pet_pvp_forfeit', { matchId: this.matchId }); } catch (e) {}
      }
      this.exitBattleHud();
    }
  }

  B3D.Pets.Battle = new PetBattleController();
})();
