/**
 * blox3d/events/eventManager.js (v13.5 — Mobile Cinema Split-View & Punchy Mobile WebAudio SFX, Admin Studio & Epic World Boss Raid)
 * Features:
 *   - Admin Event Studio (Schedule Date/Time, 1-Click Quick Launch, XP Multiplier x1.5–x5, Custom Rewards & Egg Drops)
 *   - Automatic Global Pet XP Multiplier Hook on B3D.Pets.Manager.grantPetXp()
 *   - 4 Playable Event Modes:
 *       1. WORLD_BOSS  — Full-Viewport 3D Colossal Raid Boss (3 Phases, Shield Break, Charge Parry, Voice Crit x2.5, Pet Ult, Family Co-op HP)
 *       2. VOICE_RUSH  — High-Energy Voice Pronunciation Fever Rush with Pet Cheering
 *       3. WORD_SPRINT — Focused Speed Vocab / Missed-Words Challenge
 *       4. CTR_GP      — Live Event Banner & Pet XP Multiplier Boost inside CTR 6-Lane Speedway
 *   - Seamless Dual Storage: Online Sync via EventServer.gs (Google Sheets) + Instant Local Mode Fallback
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Events = B3D.Events || {};

  const STORAGE_KEY = 'blox3d_live_event_v13_3';
  const CLAIM_KEY   = 'blox3d_event_claims_v13_3';

  const BOSS_CATALOG = {
    sukuna_raid: { id: 'sukuna_raid', name: 'Heian Sovereign Sukuna', th: 'ราชาคำสาป สุคุนะ (ร่างจุติ 4 แขน)', icon: '⛩️', accent: '#ef4444', quote1: 'จงแสดงพลังภาษาอังกฤษของเจ้ามาซะ!', quote2: 'น่าสนใจดีนี่... รับคมมีดอารามสงฆ์ไป!', quote3: 'พินาศไปพร้อมกับอารามสงฆ์ซ่อนมาร!' },
    void_dragon: { id: 'void_dragon', name: 'Bahamut Eclipse',        th: 'มังกรทมิฬสุริยุปราคา',              icon: '🐉', accent: '#a855f7', quote1: 'เงามืดสุริยุปราคาจะกลืนกินทุกสรรพสิ่ง!', quote2: 'เพลิงแห่งความว่างเปล่ากำลังตื่นขึ้น!', quote3: 'จงรับมหาอัสนีแห่งการดับสูญ!' },
    titan_kaiju: { id: 'titan_kaiju', name: 'Zero-Alpha Titan',       th: 'ไททันไคจูปรมาณู',                   icon: '⚡', accent: '#38bdf8', quote1: 'โฮกกกก! พลังปรมาณูเริ่มชาร์จแล้ว!', quote2: 'ครีบพลังงานกำลังลุกโชนถึงขีดสุด!', quote3: 'ลำแสงปรมาณูสีเลือดกำลังจะยิงแล้ว!' }
  };

  const DIFF_PRESETS = {
    NORMAL:    { id: 'NORMAL',    label: '⚔️ ปกติ (Normal)',       bossHp: 1200, hearts: 5, parrySec: 9.0, shieldPips: 2, chargePerTurn: 34, bonusXp: 250, bonusGold: 150, eggId: 'english_scholar_egg' },
    HARD:      { id: 'HARD',      label: '🔥 ยาก (Hard)',          bossHp: 2200, hearts: 5, parrySec: 7.5, shieldPips: 3, chargePerTurn: 42, bonusXp: 450, bonusGold: 300, eggId: 'boss_crystal_egg' },
    NIGHTMARE: { id: 'NIGHTMARE', label: '💀 มหาโหด (Nightmare)', bossHp: 3600, hearts: 4, parrySec: 6.2, shieldPips: 4, chargePerTurn: 50, bonusXp: 800, bonusGold: 500, eggId: 'bijuu_scroll_egg' }
  };

  const EGG_OPTIONS = [
    { id: 'none',                label: 'ไม่แจกไข่ (เน้น Pet XP)' },
    { id: 'standard_egg',        label: '🥚 Standard Egg' },
    { id: 'english_scholar_egg', label: '📚 English Scholar Egg' },
    { id: 'boss_crystal_egg',    label: '🔮 Boss Crystal Egg' },
    { id: 'bijuu_scroll_egg',    label: '📜 Bijuu Scroll Egg (ลุ้นโกโจ/สุคุนะ!)' }
  ];

  const EXTRA_RAID_VOCAB = [
    { word: 'victory', meaning: 'ชัยชนะ', ipa: '/ˈvɪktəri/', d: ['พ่ายแพ้', 'พักผ่อน', 'หลงทาง'] },
    { word: 'dragon', meaning: 'มังกร', ipa: '/ˈdræɡən/', d: ['แมวเหมียว', 'ก้อนหิน', 'รองเท้า'] },
    { word: 'thunder', meaning: 'ฟ้าร้อง', ipa: '/ˈθʌndər/', d: ['สายลม', 'น้ำแข็ง', 'ใบไม้'] },
    { word: 'shield', meaning: 'โล่ป้องกัน', ipa: '/ʃiːld/', d: ['ดาบสั้น', 'หมวกแก๊ป', 'หนังสือ'] },
    { word: 'courage', meaning: 'ความกล้าหาญ', ipa: '/ˈkɜːrɪdʒ/', d: ['ความง่วง', 'ความหิว', 'ความเงียบ'] },
    { word: 'galaxy', meaning: 'กาแล็กซี', ipa: '/ˈɡæləksi/', d: ['แม่น้ำ', 'สนามหญ้า', 'ภูเขาไฟ'] },
    { word: 'legend', meaning: 'ตำนาน', ipa: '/ˈledʒənd/', d: ['กระเป๋า', 'หน้าต่าง', 'ปากกา'] },
    { word: 'power', meaning: 'พลัง', ipa: '/ˈpaʊər/', d: ['ความช้า', 'กระดาษ', 'เก้าอี้'] },
    { word: 'crystal', meaning: 'คริสตัล / ผลึก', ipa: '/ˈkrɪstəl/', d: ['ดินเหนียว', 'ก้อนเมฆ', 'ผ้าห่ม'] },
    { word: 'shrine', meaning: 'ศาลเจ้า / อาราม', ipa: '/ʃraɪn/', d: ['ตลาดสด', 'โรงจอดรถ', 'ชายหาด'] },
    { word: 'infinity', meaning: 'ไร้ขอบเขต / อนันต์', ipa: '/ɪnˈfɪnəti/', d: ['เล็กจิ๋ว', 'หยุดนิ่ง', 'สั้นมาก'] },
    { word: 'phoenix', meaning: 'นกฟีนิกซ์', ipa: '/ˈfiːnɪks/', d: ['เต่าทะเล', 'กระต่าย', 'ปลาวาฬ'] },
    { word: 'warrior', meaning: 'นักรบ', ipa: '/ˈwɔːriər/', d: ['พ่อครัว', 'คนสวน', 'ชาวประมง'] },
    { word: 'treasure', meaning: 'สมบัติ', ipa: '/ˈtreʒər/', d: ['ขยะ', 'ก้อนกรวด', 'ใบหญ้า'] },
    { word: 'protect', meaning: 'ปกป้อง', ipa: '/prəˈtekt/', d: ['ทำลาย', 'ลืมเลือน', 'วิ่งหนี'] },
    { word: 'challenge', meaning: 'ความท้าทาย', ipa: '/ˈtʃælɪndʒ/', d: ['การนอน', 'การเดินเล่น', 'ของหวาน'] }
  ];

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toLocalInputVal(ts) {
    const d = new Date(ts || Date.now());
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtCountdown(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? (h + ':' + pad(m) + ':' + pad(sec)) : (pad(m) + ':' + pad(sec));
  }

  // ==================== STANDALONE MOBILE-READY WEB AUDIO SFX ENGINE ====================
  const RaidSfx = {
    ctx: null,
    master: null,
    noiseBuf: null,
    muted: false,

    ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        try {
          this.ctx = new AC();
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.ratio.value = 6;
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.85;
          this.master.connect(comp);
          comp.connect(this.ctx.destination);
        } catch (e) { return null; }
      }
      if (!this.noiseBuf && this.ctx) {
        const len = Math.floor(this.ctx.sampleRate * 0.6);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      return this.ctx;
    },

    // MUST be called synchronously inside a user tap/click BEFORE any await!
    unlock() {
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const sBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = sBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (e) {}
    },

    toggleMute() {
      this.muted = !this.muted;
      if (!this.muted) this.unlock();
      return this.muted;
    },

    play(kind) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const run = () => this._synth(ctx, kind);
      if (ctx.state === 'suspended') {
        ctx.resume().then(run).catch(() => {});
      } else {
        run();
      }
    },

    _synth(ctx, kind) {
      const out = this.master || ctx.destination;
      const now = ctx.currentTime + 0.005;

      const tone = (f1, f2, dur, wave, vol, d) => {
        try {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = wave;
          o.frequency.setValueAtTime(Math.max(20, f1), now + (d || 0));
          o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + (d || 0) + dur);
          g.gain.setValueAtTime(0.0001, now + (d || 0));
          g.gain.linearRampToValueAtTime(vol, now + (d || 0) + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0008, now + (d || 0) + dur);
          o.connect(g); g.connect(out);
          o.start(now + (d || 0));
          o.stop(now + (d || 0) + dur + 0.03);
        } catch (e) {}
      };

      const noise = (dur, filterType, freqStart, freqEnd, vol, d) => {
        if (!this.noiseBuf) return;
        try {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuf;
          const flt = ctx.createBiquadFilter();
          flt.type = filterType || 'lowpass';
          flt.frequency.setValueAtTime(freqStart, now + (d || 0));
          flt.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + (d || 0) + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime(vol, now + (d || 0));
          g.gain.exponentialRampToValueAtTime(0.001, now + (d || 0) + dur);
          src.connect(flt); flt.connect(g); g.connect(out);
          src.start(now + (d || 0));
          src.stop(now + (d || 0) + dur + 0.03);
        } catch (e) {}
      };

      if (kind === 'hit') {
        noise(0.18, 'bandpass', 1800, 320, 0.36, 0);
        tone(340, 68, 0.22, 'sawtooth', 0.34, 0);
        tone(760, 220, 0.14, 'triangle', 0.28, 0.02);
      } else if (kind === 'crit') {
        noise(0.28, 'highpass', 2400, 600, 0.42, 0);
        tone(580, 95, 0.32, 'sawtooth', 0.42, 0);
        tone(1174, 1760, 0.22, 'triangle', 0.32, 0.03);
        tone(1760, 2349, 0.28, 'sine', 0.26, 0.10);
      } else if (kind === 'ult') {
        noise(0.55, 'lowpass', 2200, 140, 0.52, 0.05);
        tone(180, 30, 0.95, 'sawtooth', 0.48, 0);
        tone(90, 28, 1.05, 'sine', 0.50, 0.02);
        [523, 659, 784, 1046, 1568].forEach((hz, i) => tone(hz, hz * 1.04, 0.45, 'triangle', 0.26, 0.08 + i * 0.07));
      } else if (kind === 'shatter') {
        noise(0.32, 'highpass', 3800, 1200, 0.45, 0);
        [2200, 1680, 2600, 1240, 1950].forEach((hz, i) => tone(hz, hz * 0.62, 0.20, 'square', 0.22, i * 0.035));
        tone(190, 36, 0.52, 'sawtooth', 0.44, 0.04);
      } else if (kind === 'parry') {
        noise(0.16, 'bandpass', 4200, 1800, 0.32, 0);
        tone(1396, 2793, 0.24, 'triangle', 0.38, 0);
        tone(987, 1975, 0.36, 'sine', 0.34, 0.05);
        tone(2093, 2093, 0.30, 'sine', 0.22, 0.11);
      } else if (kind === 'phase') {
        noise(0.58, 'lowpass', 900, 160, 0.48, 0);
        tone(130, 36, 1.15, 'sawtooth', 0.45, 0);
        tone(195, 58, 1.0, 'triangle', 0.34, 0.08);
      } else if (kind === 'alarm') {
        tone(920, 620, 0.14, 'sawtooth', 0.30, 0);
        tone(920, 620, 0.14, 'sawtooth', 0.30, 0.18);
      } else if (kind === 'boss_hit') {
        noise(0.35, 'lowpass', 1200, 120, 0.50, 0);
        tone(160, 32, 0.45, 'sawtooth', 0.48, 0);
      } else if (kind === 'victory') {
        [523, 659, 784, 1046, 1318].forEach((hz, i) => tone(hz, hz, 0.34, 'triangle', 0.32, i * 0.12));
        noise(0.25, 'highpass', 3000, 1500, 0.18, 0.45);
      }
    }
  };

  function playRaidAudio(kind) {
    RaidSfx.play(kind);
  }

  // ==================== MAIN LIVE EVENT & COLOSSAL RAID MANAGER ====================
  class LiveEventManager {
    constructor() {
      this.engine = null;
      this.activeEvent = null;
      this.serverOnline = false;
      this.xpHookInstalled = false;
      this.tickTimer = null;
      this.pollTimer = null;

      // Active Raid / Mini-Event Session State
      this.raidStage = null;
      this.raid = null;
      this.parryRaf = null;
      this.mini = null;
    }

    getMyUser() {
      const store = B3D.DataStore ? B3D.DataStore.get() : null;
      let uid = store && store.profile ? store.profile.userId : 'guest';
      let name = store && store.profile ? store.profile.displayName : 'Hero';
      let role = 'member';
      try {
        if (typeof activeUserId !== 'undefined' && activeUserId) uid = String(activeUserId);
        const sess = (typeof authSession !== 'undefined' && authSession) ? authSession : window.authSession;
        if (sess && sess.member) {
          uid = String(sess.member.userId || uid);
          name = String(sess.member.displayName || name);
          role = String(sess.member.role || (sess.member.isAdmin ? 'admin' : 'member')).toLowerCase();
        }
      } catch (e) {}
      return { userId: String(uid || 'guest'), displayName: String(name || 'Hero'), role };
    }

    isAdminUser() {
      try {
        const sess = (typeof authSession !== 'undefined' && authSession) ? authSession : window.authSession;
        if (sess && sess.member) {
          const r = String(sess.member.role || '').toLowerCase();
          return r === 'admin' || sess.member.isAdmin === true;
        }
        if (typeof window.isAdmin === 'boolean') return window.isAdmin;
      } catch (e) {}
      // Fallback: detect visible Admin button in main header bar
      const hdr = document.getElementById('mainHeaderBar');
      if (hdr) {
        const btns = hdr.querySelectorAll('button');
        for (let i = 0; i < btns.length; i++) {
          const b = btns[i];
          if (/admin/i.test(b.textContent || '') && !b.classList.contains('hidden') && b.offsetParent !== null) {
            return true;
          }
        }
      }
      return false;
    }

    syncAdminButtonVisibility() {
      const btn = document.getElementById('b3dBtnOpenEventStudio');
      const isAdmin = this.isAdminUser();
      if (btn) btn.classList.toggle('hidden', !isAdmin);
      if (!isAdmin) {
        const am = document.getElementById('b3dEventAdminModal');
        if (am) am.classList.add('hidden');
      }
    }

    isEventClaimed(eventId) {
      try {
        const arr = JSON.parse(localStorage.getItem(CLAIM_KEY) || '[]');
        return arr.indexOf(eventId) !== -1;
      } catch (e) { return false; }
    }

    markEventClaimed(eventId) {
      try {
        const arr = JSON.parse(localStorage.getItem(CLAIM_KEY) || '[]');
        if (arr.indexOf(eventId) === -1) { arr.push(eventId); localStorage.setItem(CLAIM_KEY, JSON.stringify(arr.slice(-40))); }
      } catch (e) {}
    }

    loadLocalEvent() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }

    saveLocalEvent(evt) {
      try {
        if (!evt) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, JSON.stringify(evt));
      } catch (e) {}
    }

    isEventLiveNow(evt) {
      if (!evt || evt.status === 'OFF') return false;
      const now = Date.now();
      if (evt.status === 'FORCE_ON') return !evt.endAt || now < new Date(evt.endAt).getTime();
      const s = evt.startAt ? new Date(evt.startAt).getTime() : 0;
      const e = evt.endAt ? new Date(evt.endAt).getTime() : (now + 3600000);
      return now >= s && now < e;
    }

    getCurrentXpMultiplier() {
      if (this.activeEvent && this.isEventLiveNow(this.activeEvent)) {
        return Math.max(1, Number(this.activeEvent.xpMult) || 1);
      }
      return 1;
    }

    // Safely hook grantPetXp ONCE so active Events multiply ALL Pet XP across Blox3D!
    installPetXpHook() {
      if (this.xpHookInstalled) return;
      const PM = B3D.Pets && B3D.Pets.Manager;
      if (!PM || typeof PM.grantPetXp !== 'function') return;
      const origGrant = PM.grantPetXp.bind(PM);
      const self = this;
      PM.grantPetXp = function (petUid, amount, opts) {
        const skipEventMult = opts && opts._skipEventMult;
        const mult = skipEventMult ? 1 : self.getCurrentXpMultiplier();
        const boosted = Math.round((Number(amount) || 0) * mult);
        return origGrant(petUid, boosted, opts);
      };
      this.xpHookInstalled = true;
    }

    // ==================== ATTACH & UI INJECTION ====================
    attach(engine) {
      this.engine = engine;
      this.installPetXpHook();
      this.injectStylesAndUi();
      this.syncAdminButtonVisibility();
      this.refreshEventFromServerAndLocal();

      if (this.tickTimer) clearInterval(this.tickTimer);
      this.tickTimer = setInterval(() => this.updateBannerTick(), 1000);

      if (this.pollTimer) clearInterval(this.pollTimer);
      this.pollTimer = setInterval(() => this.refreshEventFromServerAndLocal(), 10000);
    }

    onZoneChanged(zoneId) {
      const bar = document.getElementById('b3dEventLiveBar');
      if (!bar) return;
      if (zoneId === 'ctr') bar.classList.add('hidden');
      else this.updateBannerTick();
    }

    injectStylesAndUi() {
      if (!document.getElementById('b3dEventCss')) {
        const st = document.createElement('style');
        st.id = 'b3dEventCss';
        st.textContent = [
          '@keyframes b3dEvShake { 0%,100%{transform:translate(0,0)} 20%{transform:translate(-8px,5px)} 40%{transform:translate(8px,-5px)} 60%{transform:translate(-6px,-4px)} 80%{transform:translate(6px,4px)} }',
          '@keyframes b3dEvFloat { 0%{opacity:0;transform:translate(-50%,0) scale(0.5)} 20%{opacity:1;transform:translate(-50%,-24px) scale(1.22)} 70%{opacity:1;transform:translate(-50%,-52px) scale(1)} 100%{opacity:0;transform:translate(-50%,-86px) scale(0.85)} }',
          '@keyframes b3dEvPhaseIn { 0%{opacity:0;transform:scaleY(0.1) scaleX(1.25)} 18%{opacity:1;transform:scaleY(1) scaleX(1)} 82%{opacity:1;transform:scaleY(1)} 100%{opacity:0;transform:scaleY(0.15)} }',
          '.b3d-ev-shake { animation: b3dEvShake 0.38s ease-out; }',
          '.b3d-ev-float { position:absolute; pointer-events:none; font-weight:900; text-shadow:0 3px 12px rgba(0,0,0,0.95), 0 0 18px currentColor; animation: b3dEvFloat 1.2s ease-out forwards; white-space:nowrap; z-index:45; }',
          '.b3d-ev-phase-banner { animation: b3dEvPhaseIn 2.6s cubic-bezier(.16,1,.3,1) forwards; }',
          '#b3dWorldBossOverlay { position:fixed !important; inset:0 !important; width:100vw !important; height:100dvh !important; height:100vh; z-index:9999 !important; display:flex; flex-direction:column; background:#020617; }',
          '#b3dWorldBossOverlay.hidden { display:none !important; }',
          '#b3dRaidStageBox { position:relative; flex:1 1 56%; min-height:220px; width:100%; overflow:hidden; background:#020617; }',
          '#b3dRaidDeck { flex:0 0 auto; width:100%; max-height:46dvh; overflow-y:auto; }',
          '@media (orientation: landscape) and (max-height: 540px) {',
          '  #b3dWorldBossOverlay { flex-direction:row !important; }',
          '  #b3dRaidStageBox { flex:1 1 58% !important; height:100% !important; min-height:0 !important; }',
          '  #b3dRaidDeck { flex:0 0 42% !important; width:42% !important; max-width:390px !important; height:100% !important; max-height:100% !important; margin:0 !important; border-radius:0 !important; border-top:none !important; border-right:none !important; border-bottom:none !important; display:flex; flex-direction:column; justify-content:center; }',
          '}'
        ].join('\n');
        document.head.appendChild(st);
      }

      // 1. Add compact "🎉 จัด Event" button to Blox3D Top Bar (STRICTLY ADMIN ONLY!)
      const topBar = document.getElementById('b3dAgeSel') ? document.getElementById('b3dAgeSel').parentNode : null;
      if (topBar && !document.getElementById('b3dBtnOpenEventStudio')) {
        const btn = document.createElement('button');
        btn.id = 'b3dBtnOpenEventStudio';
        btn.type = 'button';
        btn.className = 'hidden px-2.5 py-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-rose-500 hover:brightness-110 text-white text-[11px] font-black shadow';
        btn.textContent = '🎉 จัด Event';
        btn.onclick = () => this.openAdminStudio();
        topBar.insertBefore(btn, topBar.firstChild);
      }
      this.syncAdminButtonVisibility();

      const wrap = document.getElementById('b3dViewportWrap');
      if (!wrap) return;

      // 2. Stacked Live Event Countdown Banner inside #b3dTopHud (NEVER overlaps Mission Bar on mobile!)
      if (!document.getElementById('b3dEventLiveBar')) {
        const bar = document.createElement('div');
        bar.id = 'b3dEventLiveBar';
        bar.className = 'hidden pointer-events-auto rounded-xl border-2 border-fuchsia-400/90 px-2.5 py-1 flex items-center justify-between gap-2 shadow-[0_0_20px_rgba(217,70,239,0.5)]';
        bar.style.background = 'linear-gradient(90deg, rgba(15,23,42,0.92) 0%, rgba(88,28,135,0.92) 50%, rgba(159,18,57,0.92) 100%)';
        bar.innerHTML = [
          '<div class="min-w-0 flex-1">',
            '<div class="flex items-center gap-1.5 flex-wrap">',
              '<span id="b3dEvBarBadge" class="px-1.5 py-0.5 rounded bg-yellow-300 text-slate-950 font-black text-[9px]">⚡ LIVE EVENT</span>',
              '<span id="b3dEvBarTitle" class="font-black text-white text-[11px] sm:text-xs truncate">Event Title</span>',
            '</div>',
            '<div id="b3dEvBarMeta" class="text-[9px] sm:text-[10px] font-bold text-cyan-200 truncate">⏱️ 00:00 • Pet XP x3</div>',
          '</div>',
          '<button type="button" id="b3dEvBarPlayBtn" class="kid-bouncy-btn shrink-0 px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 font-black text-[11px] shadow-lg">⚔️ ลุยเลย!</button>'
        ].join('');
        const topHud = document.getElementById('b3dTopHud');
        if (topHud) topHud.appendChild(bar);
        else wrap.appendChild(bar);
        document.getElementById('b3dEvBarPlayBtn').onclick = () => {
          RaidSfx.unlock();
          this.launchActiveEvent();
        };
      }

      // 3. Admin Event Studio Modal
      if (!document.getElementById('b3dEventAdminModal')) {
        const am = document.createElement('div');
        am.id = 'b3dEventAdminModal';
        am.className = 'hidden absolute inset-1.5 z-[60] bg-slate-950/96 backdrop-blur-md border-2 border-fuchsia-400 rounded-2xl p-3 flex flex-col gap-2.5 overflow-y-auto shadow-2xl text-xs text-slate-200';
        am.innerHTML = [
          '<div class="flex items-center justify-between border-b border-slate-700 pb-2">',
            '<div>',
              '<div class="font-black text-fuchsia-300 text-sm">🎉 Admin Event Studio — กำหนดเวลา &amp; ปล่อยบอสฝึกภาษา</div>',
              '<div id="b3dEvSyncHint" class="text-[10px] text-cyan-300 font-bold">ตั้งเวลาล่วงหน้าหรือกดปุ่มด่วนเพื่อเปิด Event เพิ่ม Pet XP ทันที</div>',
            '</div>',
            '<button type="button" id="b3dEvAdminClose" class="px-2.5 py-1 rounded-lg bg-slate-800 text-white font-bold">✕</button>',
          '</div>',

          // 1-Click Quick Launch Presets
          '<div class="space-y-1.5">',
            '<div class="font-black text-amber-300 text-[11px]">🚀 เปิด Event ด่วนใน 1 คลิก (เริ่มทันที!):</div>',
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">',
              '<button type="button" data-qpreset="sukuna_boss" class="p-2 rounded-xl bg-gradient-to-r from-red-900 to-rose-700 hover:brightness-115 border border-red-400 text-left font-black text-white">⛩️ ปล่อยเรดบอส สุคุนะ 4 แขน (30 นาที • XP ×3)</button>',
              '<button type="button" data-qpreset="dragon_boss" class="p-2 rounded-xl bg-gradient-to-r from-purple-900 to-indigo-700 hover:brightness-115 border border-purple-400 text-left font-black text-white">🐉 ปล่อยเรดบอส มังกรทมิฬ (30 นาที • XP ×3)</button>',
              '<button type="button" data-qpreset="kaiju_boss" class="p-2 rounded-xl bg-gradient-to-r from-sky-900 to-cyan-700 hover:brightness-115 border border-cyan-400 text-left font-black text-white">⚡ ปล่อยเรดบอส ไททันไคจู (30 นาที • XP ×3)</button>',
              '<button type="button" data-qpreset="voice_rush" class="p-2 rounded-xl bg-gradient-to-r from-pink-800 to-fuchsia-700 hover:brightness-115 border border-pink-400 text-left font-black text-white">🎙️ ชั่วโมงพลังเสียง Voice Rush (15 นาที • XP ×2.5)</button>',
              '<button type="button" data-qpreset="word_sprint" class="p-2 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-700 hover:brightness-115 border border-emerald-400 text-left font-black text-white">⚡ ภารกิจคำศัพท์ Word Sprint (15 นาที • XP ×2)</button>',
              '<button type="button" data-qpreset="ctr_gp" class="p-2 rounded-xl bg-gradient-to-r from-amber-700 to-orange-600 hover:brightness-115 border border-yellow-300 text-left font-black text-white">🏎️ ทัวร์นาเมนต์แข่งรถ CTR GP (45 นาที • XP ×2.5)</button>',
            '</div>',
          '</div>',

          // Custom Scheduler Form
          '<div class="rounded-xl bg-slate-900/90 border border-slate-700 p-2.5 space-y-2">',
            '<div class="font-black text-cyan-300 text-[11px]">🗓️ กำหนดเวลา &amp; กติกา Event เอง:</div>',
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">',
              '<div><label class="text-[10px] text-slate-400">ชื่อ Event</label><input id="evInpTitle" type="text" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold" value="⛩️ ศึกโค่นราชาคำสาป สุคุนะ!"></div>',
              '<div><label class="text-[10px] text-slate-400">รูปแบบเกมพิเศษ</label><select id="evInpMode" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"><option value="WORLD_BOSS">👹 เรดบอสยักษ์ 3D (World Boss)</option><option value="VOICE_RUSH">🎙️ ชั่วโมงพลังเสียง (Voice Rush)</option><option value="WORD_SPRINT">⚡ สปรินต์คำศัพท์ (Word Sprint)</option><option value="CTR_GP">🏎️ ทัวร์นาเมนต์แข่งรถ CTR (XP Boost)</option></select></div>',
              '<div><label class="text-[10px] text-slate-400">ตัวบอส (สำหรับ World Boss)</label><select id="evInpBoss" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"><option value="sukuna_raid">⛩️ ราชาคำสาป สุคุนะ (4 แขน)</option><option value="void_dragon">🐉 มังกรทมิฬสุริยุปราคา</option><option value="titan_kaiju">⚡ ไททันไคจูปรมาณู</option></select></div>',
              '<div><label class="text-[10px] text-slate-400">ระดับความยาก &amp; เลือดบอส</label><select id="evInpDiff" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"><option value="NORMAL">⚔️ ปกติ (HP 1,200)</option><option value="HARD" selected>🔥 ยาก (HP 2,200)</option><option value="NIGHTMARE">💀 มหาโหด (HP 3,600)</option></select></div>',
              '<div><label class="text-[10px] text-slate-400">เวลาเริ่ม (Start)</label><input id="evInpStart" type="datetime-local" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"></div>',
              '<div><label class="text-[10px] text-slate-400">เวลาจบ (End)</label><input id="evInpEnd" type="datetime-local" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"></div>',
              '<div><label class="text-[10px] text-slate-400">ตัวคูณ Pet XP</label><select id="evInpMult" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-yellow-300 font-black"><option value="1.5">⚡ x1.5 Pet XP</option><option value="2">⚡ x2.0 Pet XP</option><option value="2.5">⚡ x2.5 Pet XP</option><option value="3" selected>🔥 x3.0 Pet XP</option><option value="4">🔥 x4.0 Pet XP</option><option value="5">👑 x5.0 Pet XP</option></select></div>',
              '<div><label class="text-[10px] text-slate-400">โบนัส Pet XP เมื่อพิชิต</label><input id="evInpBonusXp" type="number" min="50" max="5000" step="50" value="450" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-emerald-300 font-black"></div>',
              '<div><label class="text-[10px] text-slate-400">ไข่รางวัลพิเศษเมื่อจบ Event</label><select id="evInpEgg" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-amber-300 font-bold">' + EGG_OPTIONS.map((o) => '<option value="' + o.id + '">' + o.label + '</option>').join('') + '</select></div>',
              '<div><label class="text-[10px] text-slate-400">สถานะเปิดใช้งาน</label><select id="evInpStatus" class="w-full mt-0.5 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-white font-bold"><option value="FORCE_ON">🟢 เปิดทันทีเลย (FORCE_ON)</option><option value="AUTO">⏰ เปิดตามเวลาที่ตั้ง (AUTO)</option><option value="OFF">🔴 ปิด Event (OFF)</option></select></div>',
            '</div>',
            '<div class="flex gap-2 pt-1">',
              '<button type="button" id="b3dEvAdminSave" class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 text-slate-950 font-black text-xs shadow-lg">💾 บันทึก &amp; ประกาศ Event!</button>',
              '<button type="button" id="b3dEvAdminStop" class="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-700 text-rose-200 font-bold text-xs">🛑 ปิด Event</button>',
            '</div>',
          '</div>'
        ].join('');
        wrap.appendChild(am);

        document.getElementById('b3dEvAdminClose').onclick = () => am.classList.add('hidden');
        document.getElementById('b3dEvAdminSave').onclick = () => this.saveAdminForm();
        document.getElementById('b3dEvAdminStop').onclick = () => this.stopActiveEvent();
        document.getElementById('evInpDiff').onchange = (e) => {
          const dp = DIFF_PRESETS[e.target.value] || DIFF_PRESETS.HARD;
          document.getElementById('evInpBonusXp').value = dp.bonusXp;
          document.getElementById('evInpEgg').value = dp.eggId;
        };
        am.querySelectorAll('[data-qpreset]').forEach((b) => {
          b.onclick = () => this.triggerQuickPreset(b.dataset.qpreset);
        });
      }

      // 4. TRUE FULL-SCREEN SPLIT-VIEW 3D COLOSSAL WORLD BOSS RAID OVERLAY (Zero UI Overlap on Mobile!)
      const oldWb = document.getElementById('b3dWorldBossOverlay');
      if (oldWb) oldWb.remove();
      {
        const wb = document.createElement('div');
        wb.id = 'b3dWorldBossOverlay';
        wb.className = 'hidden select-none';
        wb.innerHTML = [
          // ==================== SECTION A: DEDICATED UNOBSTRUCTED 3D STAGE ====================
          '<div id="b3dRaidStageBox">',
            // 3D Live Stage Canvas Mount (100% open & centered!)
            '<div id="b3dRaid3dMount" class="absolute inset-0 z-0"></div>',

            // 2D VFX Overlay (Screen Flash, Phase Cut-In, Floating Damage Numbers)
            '<div id="b3dRaidVfxLayer" class="absolute inset-0 z-20 pointer-events-none overflow-hidden">',
              '<div id="b3dRaidFlash" class="absolute inset-0 opacity-0 transition-opacity duration-150"></div>',
              '<div id="b3dRaidPhaseCutIn" class="hidden absolute inset-x-0 top-[34%] flex justify-center"></div>',
            '</div>',

            // ULTRA-SLIM TOP BOSS HP HEADER (takes only ~54px at very top edge!)
            '<div class="absolute top-0 inset-x-0 z-30 px-2 pt-1.5 pb-2 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-transparent space-y-1">',
              '<div class="flex items-center justify-between gap-1">',
                '<div class="flex items-center gap-1 min-w-0">',
                  '<span id="b3dRaidPhasePill" class="px-1.5 py-0.5 rounded bg-indigo-600 border border-cyan-300 text-white font-black text-[9px] shrink-0">PHASE 1</span>',
                  '<span id="b3dRaidBossTitle" class="font-black text-white text-[11px] sm:text-sm truncate drop-shadow">⛩️ HEIAN SOVEREIGN SUKUNA</span>',
                '</div>',
                '<div class="flex items-center gap-1 shrink-0">',
                  '<span id="b3dRaidTimerPill" class="px-1.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/60 text-amber-300 font-black text-[10px]">⏱️ 29:59</span>',
                  '<button type="button" id="b3dRaidSfxBtn" class="px-2 py-0.5 rounded bg-slate-900/90 border border-cyan-400/60 text-white font-black text-[11px]" title="เปิด/ปิดเสียงเอฟเฟกต์">🔊</button>',
                  '<button type="button" id="b3dRaidExitBtn" class="px-2 py-0.5 rounded bg-rose-700/95 hover:bg-rose-600 text-white font-black text-[11px]" title="ออก">✕</button>',
                '</div>',
              '</div>',

              // Slim Glowing Boss HP Bar
              '<div class="relative w-full h-4 rounded-full bg-slate-950/90 border border-red-400/90 overflow-hidden shadow-[0_0_14px_rgba(239,68,68,0.55)]">',
                '<div id="b3dRaidHpBar" class="h-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400 transition-all duration-300" style="width:100%"></div>',
                '<div id="b3dRaidHpTxt" class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow-[0_1px_3px_#000]">2,200 / 2,200 HP (100%)</div>',
              '</div>',
            '</div>',

            // SLIM BOTTOM CORNER BADGES INSIDE 3D STAGE (never blocks center Boss or Pet!)
            '<div class="absolute bottom-1.5 inset-x-2 z-30 flex items-end justify-between gap-1.5 pointer-events-none">',
              '<div class="flex flex-col items-start gap-1">',
                '<div id="b3dRaidComboPill" class="hidden px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-[10px] shadow">🔥 3 COMBO</div>',
                '<div id="b3dRaidHearts" class="px-2 py-0.5 rounded-full bg-slate-950/80 border border-rose-400/50 text-[11px] font-black tracking-wide">❤️❤️❤️❤️❤️</div>',
              '</div>',

              '<div class="flex flex-col items-end gap-1 text-[9px]">',
                '<div id="b3dRaidShieldBox" class="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-cyan-400/50 font-bold text-cyan-200"><span id="b3dRaidShieldTxt">⚔️ ปกติ</span></div>',
                '<div class="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-950/80 border border-rose-500/50">',
                  '<span class="font-bold text-rose-200">⚠️ชาร์จ <span id="b3dRaidChgPct">0%</span></span>',
                  '<div class="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div id="b3dRaidChgBar" class="h-full bg-gradient-to-r from-amber-400 to-rose-600" style="width:0%"></div></div>',
                  '<span class="font-bold text-cyan-200">⚡อัลติ</span>',
                  '<div class="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden"><div id="b3dRaidUltBar" class="h-full bg-gradient-to-r from-cyan-400 to-yellow-300" style="width:0%"></div></div>',
                '</div>',
                '<div id="b3dRaidMvpBox" class="hidden sm:block px-2 py-0.5 rounded-lg bg-slate-950/80 border border-amber-400/40 font-bold text-amber-200">👑 ดาเมจสะสม: 0</div>',
              '</div>',
            '</div>',
          '</div>',

          // ==================== SECTION B: SEPARATE COMMAND DECK (NEVER COVERS 3D STAGE!) ====================
          '<div id="b3dRaidDeck" class="relative z-30 bg-slate-950 border-t-2 border-amber-400/75 px-2.5 py-2 space-y-1.5 shadow-2xl">',
            // Parry Urgent Timer Strip
            '<div id="b3dRaidParryWrap" class="hidden rounded-lg bg-rose-950/95 border border-rose-400 px-2 py-1 space-y-0.5">',
              '<div class="flex justify-between text-[10px] font-black text-yellow-300 animate-pulse"><span>🚨 รีบตอบ/พูดให้ทันเพื่อ PERFECT PARRY!</span><span id="b3dRaidParrySec">7.0s</span></div>',
              '<div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden"><div id="b3dRaidParryBar" class="h-full bg-gradient-to-r from-yellow-300 to-rose-500" style="width:100%"></div></div>',
            '</div>',

            // Compact Word & Audio Row
            '<div class="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-2.5 py-1.5 border border-indigo-400/50">',
              '<div class="min-w-0">',
                '<div class="flex items-center gap-1.5">',
                  '<span id="b3dRaidWord" class="text-base sm:text-xl font-black text-yellow-300 tracking-wide uppercase">VICTORY</span>',
                  '<span id="b3dRaidIpa" class="text-[10px] text-cyan-300 font-bold truncate">/ˈvɪktəri/</span>',
                '</div>',
                '<div id="b3dRaidHint" class="text-[9px] sm:text-[10px] text-slate-300 truncate">เลือกคำแปลหรือกดพูดภาษาอังกฤษ CRIT ×2.5!</div>',
              '</div>',
              '<div class="flex gap-1 shrink-0">',
                '<button type="button" id="b3dRaidSpeakSlow" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs">🐢</button>',
                '<button type="button" id="b3dRaidSpeakNorm" class="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs">🔊</button>',
              '</div>',
            '</div>',

            // 4 Finger-Friendly Answer Choices
            '<div id="b3dRaidChoices" class="grid grid-cols-2 sm:grid-cols-4 gap-1.5"></div>',

            // Power Actions: Voice Crit x2.5 + Pet Ultimate Sync
            '<div class="grid grid-cols-2 gap-1.5">',
              '<button type="button" id="b3dRaidVoiceBtn" class="kid-bouncy-btn py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:brightness-110 border border-pink-300 text-white font-black text-[11px] sm:text-xs shadow">🎙️ พูด CRIT ×2.5!</button>',
              '<button type="button" id="b3dRaidUltBtn" disabled class="kid-bouncy-btn py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-400 font-black text-[11px] sm:text-xs disabled:opacity-50">⚡ อัลติคู่หู (0%)</button>',
            '</div>',
          '</div>',

          // RAID VICTORY / DEFEAT LOOT CHEST OVERLAY
          '<div id="b3dRaidResultModal" class="hidden absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">',
            '<div class="w-full max-w-sm rounded-2xl bg-slate-900 border-2 border-yellow-300 p-4 text-center space-y-3 shadow-2xl">',
              '<div id="b3dRaidResIcon" class="text-5xl">🏆</div>',
              '<div id="b3dRaidResHead" class="text-xl font-black text-yellow-300">พิชิตเรดบอสสำเร็จ!!</div>',
              '<div id="b3dRaidResStats" class="text-xs text-slate-200 leading-relaxed"></div>',
              '<div id="b3dRaidResLoot" class="rounded-xl bg-indigo-950/80 border border-cyan-400/60 p-2.5 text-xs font-extrabold text-cyan-200 space-y-1"></div>',
              '<button type="button" id="b3dRaidResCloseBtn" class="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-black text-sm shadow-xl">🎁 รับรางวัล &amp; กลับ Blox Plaza!</button>',
            '</div>',
          '</div>'
        ].join('');

        // Mount directly on document.body so fixed inset-0 fills 100% of mobile screen cleanly!
        document.body.appendChild(wb);

        // Unlock WebAudio synchronously on ANY touch/tap inside Raid!
        const unlockHandler = () => RaidSfx.unlock();
        wb.addEventListener('touchstart', unlockHandler, { passive: true });
        wb.addEventListener('pointerdown', unlockHandler, { passive: true });

        document.getElementById('b3dRaidExitBtn').onclick = () => this.closeWorldBossRaid();
        document.getElementById('b3dRaidResCloseBtn').onclick = () => this.closeWorldBossRaid();
        document.getElementById('b3dRaidSfxBtn').onclick = () => {
          const muted = RaidSfx.toggleMute();
          const sb = document.getElementById('b3dRaidSfxBtn');
          if (sb) sb.textContent = muted ? '🔇' : '🔊';
          if (!muted) playRaidAudio('parry');
        };
        document.getElementById('b3dRaidSpeakNorm').onclick = () => { RaidSfx.unlock(); if (this.raid && this.raid.curQ) B3D.Assets.speak(this.raid.curQ.word, false); };
        document.getElementById('b3dRaidSpeakSlow').onclick = () => { RaidSfx.unlock(); if (this.raid && this.raid.curQ) B3D.Assets.speak(this.raid.curQ.word, true); };
        document.getElementById('b3dRaidVoiceBtn').onclick = () => { RaidSfx.unlock(); this.triggerRaidVoiceAttack(); };
        document.getElementById('b3dRaidUltBtn').onclick = () => { RaidSfx.unlock(); this.triggerRaidPetUltimate(); };
      }

      // 5. VOICE RUSH / WORD SPRINT MINI-EVENT MODAL
      if (!document.getElementById('b3dMiniEventModal')) {
        const mm = document.createElement('div');
        mm.id = 'b3dMiniEventModal';
        mm.className = 'hidden absolute inset-2 z-[55] bg-slate-950/96 backdrop-blur-md border-2 border-cyan-400 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-2xl text-center';
        mm.innerHTML = [
          '<div class="flex items-center justify-between border-b border-slate-700 pb-2">',
            '<div class="text-left"><div id="b3dMiniTitle" class="font-black text-yellow-300 text-sm">🎙️ VOICE RUSH EVENT</div><div id="b3dMiniSub" class="text-[10px] text-cyan-200 font-bold">พูดคำศัพท์ให้ครบเป้าหมาย รับโบนัส Pet XP ก้อนโต!</div></div>',
            '<button type="button" id="b3dMiniClose" class="px-2.5 py-1 rounded-lg bg-slate-800 text-white font-bold text-xs">✕</button>',
          '</div>',
          '<div class="space-y-2">',
            '<div class="flex justify-between text-xs font-extrabold"><span id="b3dMiniProgTxt" class="text-emerald-300">ความคืบหน้า: 0 / 10</span><span id="b3dMiniComboTxt" class="text-amber-300">🔥 Combo x0</span></div>',
            '<div class="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-cyan-400/50"><div id="b3dMiniProgBar" class="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300" style="width:0%"></div></div>',
          '</div>',
          '<div class="rounded-2xl bg-slate-900 border-2 border-indigo-400/60 p-4 space-y-2">',
            '<div id="b3dMiniWord" class="text-3xl font-black text-yellow-300 tracking-wide uppercase">VICTORY</div>',
            '<div id="b3dMiniMeaning" class="text-sm font-bold text-cyan-200">ชัยชนะ</div>',
            '<div class="flex justify-center gap-2 pt-1">',
              '<button type="button" id="b3dMiniSpeakSlow" class="px-3 py-1.5 rounded-xl bg-slate-700 text-white font-bold text-xs">🐢 ฟังช้าๆ</button>',
              '<button type="button" id="b3dMiniSpeakNorm" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs">🔊 ฟังออกเสียง</button>',
            '</div>',
          '</div>',
          '<div id="b3dMiniActionArea" class="space-y-2"></div>',
          '<div id="b3dMiniFeedback" class="text-xs font-extrabold text-pink-300 min-h-[20px]"></div>'
        ].join('');
        wrap.appendChild(mm);
        document.getElementById('b3dMiniClose').onclick = () => {
          B3D.Assets.stopMic();
          mm.classList.add('hidden');
          this.mini = null;
        };
      }
    }

    // ==================== SERVER SYNC & LIVE BANNER ====================
    async refreshEventFromServerAndLocal() {
      this.syncAdminButtonVisibility();
      let serverResponded = false;
      let chosen = null;
      this.lastServerError = '';

      if (typeof window.apiCall === 'function') {
        try {
          const res = await window.apiCall('event_get_active', {});
          if (res && res.ok) {
            this.serverOnline = true;
            serverResponded = true;
            chosen = (res.data && res.data.event) ? res.data.event : null;
            // Sync server truth to local cache (clears stale events when Admin stops them)
            this.saveLocalEvent(chosen);
          } else {
            this.serverOnline = false;
            this.lastServerError = (res && res.message) ? res.message : 'เซิร์ฟเวอร์ยังไม่รู้จักคำสั่ง event_get_active';
          }
        } catch (e) {
          this.serverOnline = false;
          this.lastServerError = (e && e.message) ? e.message : 'เชื่อมต่อ EventServer.gs ไม่ได้';
        }
      }

      // Only fall back to localStorage preview for Admin if server isn't wired yet; kids only see synced server events!
      if (!serverResponded) {
        chosen = this.isAdminUser() ? this.loadLocalEvent() : null;
      }

      this.activeEvent = chosen;
      this.updateBannerTick();
    }

    updateBannerTick() {
      const bar = document.getElementById('b3dEventLiveBar');
      if (!bar) return;
      const inCtr = Boolean(B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'ctr');
      const evt = this.activeEvent;
      if (!evt || !this.isEventLiveNow(evt) || inCtr) {
        bar.classList.add('hidden');
        return;
      }

      const endMs = evt.endAt ? new Date(evt.endAt).getTime() : (Date.now() + 1800000);
      const rem = Math.max(0, endMs - Date.now());
      if (rem <= 0) {
        bar.classList.add('hidden');
        return;
      }

      bar.classList.remove('hidden');
      const modeIcons = { WORLD_BOSS: '👹 WORLD BOSS', VOICE_RUSH: '🎙️ VOICE RUSH', WORD_SPRINT: '⚡ WORD SPRINT', CTR_GP: '🏎️ CTR GP' };
      document.getElementById('b3dEvBarBadge').textContent = (modeIcons[evt.mode] || '🎉 EVENT') + ' • XP ×' + (evt.xpMult || 2) + (this.serverOnline ? ' 🌐' : ' (เฉพาะเครื่องนี้)');
      document.getElementById('b3dEvBarTitle').textContent = evt.title || 'English Pet XP Event';
      document.getElementById('b3dEvBarMeta').textContent = '⏱️ เหลือเวลา ' + fmtCountdown(rem) + ' • โบนัส +' + (evt.bonusPetXp || 250) + ' Pet XP' + (evt.bonusEggId && evt.bonusEggId !== 'none' ? ' + ไข่พิเศษ!' : '');

      const playBtn = document.getElementById('b3dEvBarPlayBtn');
      playBtn.textContent = evt.mode === 'WORLD_BOSS' ? '⚔️ สู้บอสเลย!' : (evt.mode === 'CTR_GP' ? '🏎️ ลงสนามแข่ง!' : '🎯 ลุย Event!');

      // Also keep raid timer updated if raid open
      const rt = document.getElementById('b3dRaidTimerPill');
      if (rt && this.raid) rt.textContent = '⏱️ ' + fmtCountdown(rem);
    }

    // ==================== ADMIN EVENT STUDIO ====================
    async openAdminStudio() {
      if (!this.isAdminUser()) {
        if (this.engine) this.engine.showBanner('🔒 เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่จัด Event ได้ครับ', 'bg-rose-600 text-white');
        return;
      }
      const am = document.getElementById('b3dEventAdminModal');
      if (!am) return;
      await this.refreshEventFromServerAndLocal();
      const now = Date.now();
      const evt = this.activeEvent || {};
      document.getElementById('evInpTitle').value = evt.title || '⛩️ ศึกโค่นราชาคำสาป สุคุนะ!';
      document.getElementById('evInpMode').value = evt.mode || 'WORLD_BOSS';
      document.getElementById('evInpBoss').value = evt.bossId || 'sukuna_raid';
      document.getElementById('evInpDiff').value = evt.difficulty || 'HARD';
      document.getElementById('evInpStart').value = toLocalInputVal(evt.startAt ? new Date(evt.startAt).getTime() : now);
      document.getElementById('evInpEnd').value = toLocalInputVal(evt.endAt ? new Date(evt.endAt).getTime() : (now + 30 * 60000));
      document.getElementById('evInpMult').value = String(evt.xpMult || 3);
      document.getElementById('evInpBonusXp').value = String(evt.bonusPetXp || 450);
      document.getElementById('evInpEgg').value = evt.bonusEggId || 'boss_crystal_egg';
      document.getElementById('evInpStatus').value = evt.status || 'FORCE_ON';

      const hint = document.getElementById('b3dEvSyncHint');
      if (hint) {
        if (this.serverOnline) {
          hint.textContent = '🟢 เชื่อมต่อ EventServer.gs แล้ว — บันทึกแล้วทุกเครื่องของลูกและหลานจะเห็นภายใน 10 วินาที!';
          hint.className = 'text-[10px] text-emerald-300 font-bold';
        } else {
          hint.textContent = '🔴 ยังไม่เชื่อม EventServer.gs (' + (this.lastServerError || 'กรุณาเพิ่มใน Code.gs และ Deploy เวอร์ชันใหม่') + ') — เครื่องลูกหลานจะยังไม่เห็น!';
          hint.className = 'text-[10px] text-rose-300 font-bold';
        }
      }
      am.classList.remove('hidden');
    }

    async publishEvent(evt) {
      if (!this.isAdminUser()) {
        if (this.engine) this.engine.showBanner('🔒 เฉพาะ Admin เท่านั้นที่ประกาศ Event ได้ครับ', 'bg-rose-600 text-white');
        return;
      }
      let syncedToServer = false;
      let errMsg = '';
      if (typeof window.apiCall === 'function') {
        try {
          const res = await window.apiCall('event_admin_save', { event: evt });
          if (res && res.ok) {
            this.serverOnline = true;
            syncedToServer = true;
          } else {
            this.serverOnline = false;
            errMsg = (res && res.message) ? res.message : 'เซิร์ฟเวอร์ปฏิเสธหรือยังไม่รู้จัก event_admin_save';
          }
        } catch (e) {
          this.serverOnline = false;
          errMsg = (e && e.message) ? e.message : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้';
        }
      }

      this.activeEvent = evt;
      this.saveLocalEvent(evt);
      this.updateBannerTick();
      document.getElementById('b3dEventAdminModal').classList.add('hidden');

      if (this.engine) {
        if (syncedToServer) {
          this.engine.showBanner('🟢 ประกาศ Event สำเร็จลง Google Sheets! ลูกหลานจะเห็นใน 10 วิ!', 'bg-emerald-500 text-slate-950');
        } else {
          this.engine.showBanner('⚠️ เปิดได้เฉพาะเครื่องนี้ (เซิร์ฟเวอร์: ' + errMsg + ') — เช็ก EventServer.gs & Deploy เวอร์ชันใหม่!', 'bg-rose-600 text-white');
        }
      }
      B3D.Assets.playSfx(syncedToServer ? 'hatch' : 'oof');
    }

    triggerQuickPreset(key) {
      const now = Date.now();
      const presets = {
        sukuna_boss: { title: '⛩️ เรดบอส: ราชาคำสาป สุคุนะ (4 แขน)', mode: 'WORLD_BOSS', bossId: 'sukuna_raid', difficulty: 'HARD', mins: 30, xpMult: 3, bonusPetXp: 450, bonusGold: 300, bonusEggId: 'bijuu_scroll_egg', targetCount: 10 },
        dragon_boss: { title: '🐉 เรดบอส: มังกรทมิฬสุริยุปราคา',       mode: 'WORLD_BOSS', bossId: 'void_dragon', difficulty: 'HARD', mins: 30, xpMult: 3, bonusPetXp: 450, bonusGold: 300, bonusEggId: 'boss_crystal_egg', targetCount: 10 },
        kaiju_boss:  { title: '⚡ เรดบอส: ไททันไคจูปรมาณู',            mode: 'WORLD_BOSS', bossId: 'titan_kaiju', difficulty: 'NIGHTMARE', mins: 30, xpMult: 3.5, bonusPetXp: 650, bonusGold: 450, bonusEggId: 'bijuu_scroll_egg', targetCount: 12 },
        voice_rush:  { title: '🎙️ ชั่วโมงพลังเสียง Voice Rush!',       mode: 'VOICE_RUSH', bossId: 'sukuna_raid', difficulty: 'NORMAL', mins: 15, xpMult: 2.5, bonusPetXp: 300, bonusGold: 200, bonusEggId: 'english_scholar_egg', targetCount: 8 },
        word_sprint: { title: '⚡ ภารกิจสปรินต์คำศัพท์ภาษาอังกฤษ',    mode: 'WORD_SPRINT', bossId: 'void_dragon', difficulty: 'NORMAL', mins: 15, xpMult: 2, bonusPetXp: 250, bonusGold: 180, bonusEggId: 'english_scholar_egg', targetCount: 10 },
        ctr_gp:      { title: '🏎️ ทัวร์นาเมนต์แข่งรถภาษาอังกฤษ 6 คน!', mode: 'CTR_GP', bossId: 'titan_kaiju', difficulty: 'NORMAL', mins: 45, xpMult: 2.5, bonusPetXp: 300, bonusGold: 200, bonusEggId: 'standard_egg', targetCount: 1 }
      };
      const p = presets[key] || presets.sukuna_boss;
      const dp = DIFF_PRESETS[p.difficulty] || DIFF_PRESETS.HARD;
      const evt = {
        eventId: 'EVT_' + key.toUpperCase() + '_' + Date.now().toString(36),
        title: p.title, mode: p.mode, bossId: p.bossId, difficulty: p.difficulty,
        bossMaxHp: dp.bossHp, bossCurHp: dp.bossHp,
        startAt: new Date(now).toISOString(),
        endAt: new Date(now + p.mins * 60000).toISOString(),
        xpMult: p.xpMult, targetCount: p.targetCount,
        bonusPetXp: p.bonusPetXp, bonusGold: p.bonusGold, bonusEggId: p.bonusEggId,
        status: 'FORCE_ON', mvpMap: {}
      };
      this.publishEvent(evt);
    }

    saveAdminForm() {
      const diffId = document.getElementById('evInpDiff').value || 'HARD';
      const dp = DIFF_PRESETS[diffId] || DIFF_PRESETS.HARD;
      const sVal = document.getElementById('evInpStart').value;
      const eVal = document.getElementById('evInpEnd').value;
      const evt = {
        eventId: 'EVT_CUSTOM_' + Date.now().toString(36),
        title: (document.getElementById('evInpTitle').value || '').trim() || '🔥 English Pet XP Event!',
        mode: document.getElementById('evInpMode').value || 'WORLD_BOSS',
        bossId: document.getElementById('evInpBoss').value || 'sukuna_raid',
        difficulty: diffId,
        bossMaxHp: dp.bossHp,
        bossCurHp: dp.bossHp,
        startAt: sVal ? new Date(sVal).toISOString() : new Date().toISOString(),
        endAt: eVal ? new Date(eVal).toISOString() : new Date(Date.now() + 30 * 60000).toISOString(),
        xpMult: Number(document.getElementById('evInpMult').value) || 3,
        targetCount: 10,
        bonusPetXp: Number(document.getElementById('evInpBonusXp').value) || dp.bonusXp,
        bonusGold: dp.bonusGold,
        bonusEggId: document.getElementById('evInpEgg').value || dp.eggId,
        status: document.getElementById('evInpStatus').value || 'FORCE_ON',
        mvpMap: {}
      };
      this.publishEvent(evt);
    }

    async stopActiveEvent() {
      if (!this.isAdminUser()) return;
      const offEvt = this.activeEvent ? Object.assign({}, this.activeEvent, { status: 'OFF' }) : null;
      this.activeEvent = null;
      this.saveLocalEvent(null);
      let synced = false;
      if (offEvt && typeof window.apiCall === 'function') {
        try {
          const res = await window.apiCall('event_admin_save', { event: offEvt });
          if (res && res.ok) synced = true;
        } catch (e) {}
      }
      this.updateBannerTick();
      document.getElementById('b3dEventAdminModal').classList.add('hidden');
      if (this.engine) {
        this.engine.showBanner(synced ? '🛑 ปิด Event ทุกเครื่องเรียบร้อยแล้ว' : '🛑 ปิด Event บนเครื่องนี้แล้ว', 'bg-slate-800 text-amber-300');
      }
    }

    // ==================== LAUNCH ACTIVE EVENT ====================
    launchActiveEvent() {
      const evt = this.activeEvent;
      if (!evt || !this.isEventLiveNow(evt)) return;
      if (evt.mode === 'WORLD_BOSS') this.openWorldBossRaid(evt);
      else if (evt.mode === 'VOICE_RUSH' || evt.mode === 'WORD_SPRINT') this.openMiniEvent(evt);
      else if (evt.mode === 'CTR_GP') {
        if (B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'plaza') {
          B3D.TeleportManager.enterZoneFromHub('ctr');
        } else if (this.engine) {
          this.engine.showBanner('🏎️ กลับ Blox Plaza แล้วเข้าสนาม CTR 3D เพื่อรับ Pet XP ×' + evt.xpMult + '!', 'bg-amber-400 text-slate-950');
        }
      }
    }

    async buildWordPool() {
      const ageMode = B3D.DataStore ? (B3D.DataStore.get().profile.ageMode || 'kids') : 'kids';
      let baseWords = [];
      try {
        if (B3D.Assets && typeof B3D.Assets.fetchBossWords === 'function') {
          baseWords = await B3D.Assets.fetchBossWords(ageMode);
        }
      } catch (e) {}
      const merged = (baseWords || []).concat(EXTRA_RAID_VOCAB);
      return B3D.Assets && B3D.Assets.shuffle ? B3D.Assets.shuffle(merged) : merged;
    }

    // ==================== EPIC 3D COLOSSAL WORLD BOSS RAID ====================
    async openWorldBossRaid(evt) {
      RaidSfx.unlock();
      const ov = document.getElementById('b3dWorldBossOverlay');
      if (!ov) return;
      document.body.style.overflow = 'hidden';
      const diff = DIFF_PRESETS[evt.difficulty] || DIFF_PRESETS.HARD;
      const bossSpec = BOSS_CATALOG[evt.bossId] || BOSS_CATALOG.sukuna_raid;
      const PM = B3D.Pets && B3D.Pets.Manager;
      const eq = PM ? PM.getEquippedPet() : null;
      const words = await this.buildWordPool();

      const maxHp = Number(evt.bossMaxHp) || diff.bossHp;
      const curHp = (typeof evt.bossCurHp === 'number' && evt.bossCurHp > 0) ? Math.min(maxHp, evt.bossCurHp) : maxHp;

      this.raid = {
        evt, diff, bossSpec, eq, words, wIdx: 0, curQ: null,
        maxHp, hp: curHp, phase: 1,
        maxHearts: diff.hearts, hearts: diff.hearts, reviveUsed: false,
        shieldPips: 0, breakBonusTurns: 0,
        bossCharge: 0, parryActive: false, parryEndTs: 0,
        ultGauge: 25, combo: 0, maxCombo: 0,
        totalDmg: 0, correctCnt: 0, voiceCrits: 0,
        busy: false, ended: false
      };

      // Hide Plaza chrome while in Raid
      ['#b3dTopHud', '#b3dBottomBar', '#b3dJoyPad', '.b3d-act-zone', '#b3dLabelsLayer', '#b3dEventLiveBar', '#b3dGojoDomainBtn'].forEach((s) => {
        const el = document.querySelector(s); if (el) el.classList.add('hidden');
      });
      document.getElementById('b3dRaidResultModal').classList.add('hidden');
      ov.classList.remove('hidden');

      // Boot Dedicated 3D Colossal Boss Stage!
      if (this.raidStage) { this.raidStage.dispose(); this.raidStage = null; }
      const mount = document.getElementById('b3dRaid3dMount');
      if (B3D.Events.RaidBossStage3D && mount) {
        this.raidStage = new B3D.Events.RaidBossStage3D(mount, bossSpec.id, eq);
      }

      document.getElementById('b3dRaidBossTitle').textContent = bossSpec.icon + ' ' + bossSpec.th + ' (' + diff.label + ')';
      if (B3D.Assets && B3D.Assets.Music) B3D.Assets.Music.playZone('island');
      playRaidAudio('phase');
      this.showRaidPhaseBanner('⚔️ RAID BOSS APPEARS!', bossSpec.icon + ' ' + bossSpec.name.toUpperCase(), bossSpec.quote1, bossSpec.accent);

      this.updateRaidHud();
      this.nextRaidQuestion(false);
    }

    closeWorldBossRaid() {
      if (this.parryRaf) { cancelAnimationFrame(this.parryRaf); this.parryRaf = null; }
      B3D.Assets.stopMic();
      if (this.raidStage) { this.raidStage.dispose(); this.raidStage = null; }
      this.raid = null;
      const ov = document.getElementById('b3dWorldBossOverlay');
      if (ov) ov.classList.add('hidden');
      document.body.style.overflow = '';

      ['#b3dTopHud', '#b3dBottomBar', '#b3dJoyPad', '.b3d-act-zone', '#b3dLabelsLayer'].forEach((s) => {
        const el = document.querySelector(s); if (el) el.classList.remove('hidden');
      });
      if (B3D.Assets && B3D.Assets.Music && B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'plaza') {
        B3D.Assets.Music.playZone('plaza');
      }
      this.updateBannerTick();
    }

    showRaidPhaseBanner(kicker, title, quote, accentCss) {
      const box = document.getElementById('b3dRaidPhaseCutIn');
      if (!box) return;
      box.innerHTML =
        '<div class="b3d-ev-phase-banner w-full py-3 px-4 text-center border-y-2 shadow-2xl" style="border-color:' + accentCss + ';background:linear-gradient(90deg,rgba(2,6,23,0.95),rgba(30,27,75,0.94),rgba(2,6,23,0.95));box-shadow:0 0 36px ' + accentCss + ';">' +
          '<div class="text-[10px] font-black tracking-[0.3em] text-amber-300">' + esc(kicker) + '</div>' +
          '<div class="text-lg sm:text-2xl font-black text-white drop-shadow">' + esc(title) + '</div>' +
          '<div class="text-[11px] font-bold text-cyan-200 mt-0.5">"' + esc(quote) + '"</div>' +
        '</div>';
      box.classList.remove('hidden');
      clearTimeout(box._t);
      box._t = setTimeout(() => box.classList.add('hidden'), 2650);
    }

    flashRaidScreen(cssColor, shake) {
      const fl = document.getElementById('b3dRaidFlash');
      if (fl) {
        fl.style.background = cssColor; fl.style.opacity = '0.62';
        setTimeout(() => { fl.style.opacity = '0'; }, 140);
      }
      if (shake) {
        const ov = document.getElementById('b3dWorldBossOverlay');
        if (ov) { ov.classList.remove('b3d-ev-shake'); void ov.offsetWidth; ov.classList.add('b3d-ev-shake'); }
      }
    }

    spawnRaidFloatText(onBoss, text, colorCss, big) {
      const layer = document.getElementById('b3dRaidVfxLayer');
      if (!layer || !this.raidStage) return;
      const pt = onBoss ? this.raidStage.getBossScreenPt() : this.raidStage.getPetScreenPt();
      const el = document.createElement('div');
      el.className = 'b3d-ev-float ' + (big ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl');
      el.style.left = (pt.x + (Math.random() - 0.5) * 40).toFixed(0) + 'px';
      el.style.top = pt.y.toFixed(0) + 'px';
      el.style.color = colorCss || '#fde047';
      el.textContent = text;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1220);
    }

    updateRaidHud() {
      const r = this.raid;
      if (!r) return;
      const pct = Math.max(0, Math.round((r.hp / Math.max(1, r.maxHp)) * 100));
      document.getElementById('b3dRaidHpBar').style.width = pct + '%';
      document.getElementById('b3dRaidHpTxt').textContent = Math.max(0, r.hp).toLocaleString() + ' / ' + r.maxHp.toLocaleString() + ' HP (' + pct + '%)';

      const pp = document.getElementById('b3dRaidPhasePill');
      if (r.phase === 1) { pp.textContent = 'PHASE 1'; pp.className = 'px-2 py-0.5 rounded-md bg-indigo-600 border border-cyan-300 text-white font-black text-[10px] shrink-0'; }
      else if (r.phase === 2) { pp.textContent = 'PHASE 2 🔥 ENRAGE'; pp.className = 'px-2 py-0.5 rounded-md bg-red-600 border border-amber-300 text-white font-black text-[10px] shrink-0 animate-pulse'; }
      else { pp.textContent = 'PHASE 3 💀 APOCALYPSE'; pp.className = 'px-2 py-0.5 rounded-md bg-purple-700 border border-pink-300 text-yellow-200 font-black text-[10px] shrink-0 animate-pulse'; }

      const shTxt = document.getElementById('b3dRaidShieldTxt');
      if (r.shieldPips > 0) {
        shTxt.textContent = '🛡️ เกราะ: ' + '🔷'.repeat(r.shieldPips);
        shTxt.className = 'text-cyan-300 font-black';
      } else if (r.breakBonusTurns > 0) {
        shTxt.textContent = '💥 แตก! ×2 (' + r.breakBonusTurns + 't)';
        shTxt.className = 'text-yellow-300 font-black animate-pulse';
      } else {
        shTxt.textContent = '⚔️ เกราะ: เปิดอยู่';
        shTxt.className = 'text-slate-300 font-bold';
      }

      document.getElementById('b3dRaidChgPct').textContent = Math.min(100, Math.round(r.bossCharge)) + '%';
      document.getElementById('b3dRaidChgBar').style.width = Math.min(100, Math.round(r.bossCharge)) + '%';
      document.getElementById('b3dRaidMvpBox').textContent = '👑 ดาเมจของคุณ: ' + r.totalDmg.toLocaleString() + ' (ถูก ' + r.correctCnt + ' คำ)';
      document.getElementById('b3dRaidHearts').textContent = '❤️'.repeat(Math.max(0, r.hearts)) + '🖤'.repeat(Math.max(0, r.maxHearts - r.hearts));

      const cp = document.getElementById('b3dRaidComboPill');
      if (r.combo >= 2) {
        cp.textContent = '🔥 ' + r.combo + ' COMBO • DMG ×' + (1 + Math.min(1.0, r.combo * 0.12)).toFixed(2);
        cp.classList.remove('hidden');
      } else cp.classList.add('hidden');

      const uPct = Math.min(100, Math.round(r.ultGauge));
      document.getElementById('b3dRaidUltBar').style.width = uPct + '%';
      const uBtn = document.getElementById('b3dRaidUltBtn');
      uBtn.disabled = uPct < 100 || r.busy || r.ended;
      if (uPct >= 100) {
        uBtn.className = 'kid-bouncy-btn py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-300 border-2 border-white text-slate-950 font-black text-xs shadow-[0_0_20px_rgba(250,204,21,0.85)] animate-pulse';
        uBtn.textContent = '⚡ ปลดปล่อยอัลติเมทคู่หู (100% พร้อม!)';
      } else {
        uBtn.className = 'kid-bouncy-btn py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-400 font-black text-xs disabled:opacity-55';
        uBtn.textContent = '⚡ อัลติเมทคู่หู (' + uPct + '%)';
      }
    }

    nextRaidQuestion(isParryMode) {
      const r = this.raid;
      if (!r || r.ended) return;
      if (this.parryRaf) { cancelAnimationFrame(this.parryRaf); this.parryRaf = null; }

      const q = r.words[r.wIdx % r.words.length];
      r.wIdx++;
      r.curQ = q;
      r.parryActive = Boolean(isParryMode);

      const distractors = (q.d && q.d.length >= 3) ? q.d.slice(0, 3) : ['ความลับ', 'เมฆฝน', 'ภูเขาสูง'];
      const opts = B3D.Assets.shuffle([q.meaning].concat(distractors.slice(0, 3)));

      document.getElementById('b3dRaidWord').textContent = String(q.word || '').toUpperCase();
      document.getElementById('b3dRaidIpa').textContent = q.ipa || '';
      document.getElementById('b3dRaidHint').textContent = r.parryActive
        ? '🚨 รีบเลือกคำแปลหรือพูดภาษาอังกฤษก่อนหมดเวลาเพื่อปัดท่าไม้ตายบอส!'
        : ('⚡ Event Pet XP ×' + (r.evt.xpMult || 2) + ' • ตอบถูกทุกข้อรับ Pet XP ทันที + สะสมคอมโบ!');

      const grid = document.getElementById('b3dRaidChoices');
      grid.innerHTML = '';
      opts.forEach((txt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'kid-bouncy-btn py-2 px-2 rounded-xl bg-slate-800 hover:bg-indigo-700 border-2 border-slate-600 hover:border-yellow-300 text-white font-black text-xs transition truncate';
        b.textContent = txt;
        b.onclick = () => { RaidSfx.unlock(); this.resolveRaidAnswer(txt === q.meaning, false); };
        grid.appendChild(b);
      });

      const pWrap = document.getElementById('b3dRaidParryWrap');
      const deck = document.getElementById('b3dRaidDeck');
      if (r.parryActive) {
        pWrap.classList.remove('hidden');
        deck.classList.add('border-rose-500');
        if (this.raidStage) this.raidStage.setBossCharging(true);
        playRaidAudio('alarm');
        const totalMs = r.diff.parrySec * 1000;
        r.parryEndTs = performance.now() + totalMs;

        const parryLoop = () => {
          if (!this.raid || !this.raid.parryActive || this.raid.ended) return;
          const left = Math.max(0, r.parryEndTs - performance.now());
          document.getElementById('b3dRaidParrySec').textContent = (left / 1000).toFixed(1) + 's';
          document.getElementById('b3dRaidParryBar').style.width = ((left / totalMs) * 100).toFixed(1) + '%';
          if (left <= 0) {
            this.resolveRaidAnswer(false, false);
            return;
          }
          this.parryRaf = requestAnimationFrame(parryLoop);
        };
        this.parryRaf = requestAnimationFrame(parryLoop);
      } else {
        pWrap.classList.add('hidden');
        deck.classList.remove('border-rose-500');
        if (this.raidStage) this.raidStage.setBossCharging(false);
      }

      if (B3D.Assets && typeof B3D.Assets.speak === 'function') {
        B3D.Assets.speak(q.word, false);
      }
      this.updateRaidHud();
    }

    triggerRaidVoiceAttack() {
      const r = this.raid;
      if (!r || r.busy || r.ended || !r.curQ) return;
      const btn = document.getElementById('b3dRaidVoiceBtn');
      const hint = document.getElementById('b3dRaidHint');
      btn.textContent = '🎙️ กำลังฟังเสียงพูด "' + r.curQ.word.toUpperCase() + '"...';
      B3D.Assets.listenVoice(
        r.curQ.word,
        (ok, heard) => {
          btn.textContent = '🎙️ พูดภาษาอังกฤษ CRIT ×2.5!';
          if (!this.raid || this.raid.ended) return;
          if (ok) {
            this.resolveRaidAnswer(true, true);
          } else if (hint) {
            hint.textContent = '🎙️ ได้ยิน "' + heard + '" — ลองพูด "' + r.curQ.word.toUpperCase() + '" ใหม่ หรือแตะเลือกคำแปลได้เลย!';
          }
        },
        (msg) => { if (hint) hint.textContent = msg; }
      );
    }

    triggerRaidPetUltimate() {
      const r = this.raid;
      if (!r || r.busy || r.ended || r.ultGauge < 100) return;
      r.ultGauge = 0;
      r.hearts = Math.min(r.maxHearts, r.hearts + 1); // Heals 1 heart!
      const base = 360 + (r.eq ? (r.eq.stats.atk || 35) * 4 : 120);
      this.applyDamageToBoss(Math.round(base), 'pet_ult', true);
    }

    resolveRaidAnswer(isCorrect, isVoice) {
      const r = this.raid;
      if (!r || r.busy || r.ended) return;
      r.busy = true;
      B3D.Assets.stopMic();
      if (this.parryRaf) { cancelAnimationFrame(this.parryRaf); this.parryRaf = null; }
      const wasParry = r.parryActive;
      r.parryActive = false;

      if (isCorrect) {
        r.correctCnt++;
        r.combo++;
        if (r.combo > r.maxCombo) r.maxCombo = r.combo;
        if (isVoice) r.voiceCrits++;

        // Grant instant per-word Pet XP (automatically multiplied by active Event xpMult!)
        if (r.eq && B3D.Pets && B3D.Pets.Manager) {
          B3D.Pets.Manager.grantPetXp(r.eq.petUid, isVoice ? 26 : 14, { wordLearned: true, voiceCrit: isVoice });
        }

        const atkStat = r.eq && r.eq.stats ? r.eq.stats.atk : 35;
        const comboMult = 1 + Math.min(1.0, r.combo * 0.12);
        let dmg = Math.round((85 + atkStat * 2.1) * comboMult * (isVoice ? 2.5 : 1.0));

        if (wasParry) {
          r.bossCharge = 0;
          r.ultGauge = Math.min(100, r.ultGauge + 38);
          dmg = Math.round(dmg * 1.65);
          playRaidAudio('parry');
          this.flashRaidScreen('rgba(250,204,21,0.55)', true);
          this.spawnRaidFloatText(false, '🛡️ PERFECT PARRY!!', '#facc15', true);
          if (this.raidStage) this.raidStage.playBossAttack(true);
          setTimeout(() => this.applyDamageToBoss(dmg, 'parry_counter', false), 360);
        } else {
          r.ultGauge = Math.min(100, r.ultGauge + (isVoice ? 40 : 25));
          this.applyDamageToBoss(dmg, isVoice ? 'voice_crit' : 'normal', false);
        }
      } else {
        // Missed answer or failed Parry -> Boss Counter-Attacks!
        r.combo = 0;
        const heartLoss = wasParry ? 2 : 1;
        if (wasParry) r.bossCharge = 0;
        r.hearts = Math.max(0, r.hearts - heartLoss);

        playRaidAudio('boss_hit');
        this.flashRaidScreen('rgba(239,68,68,0.65)', true);
        if (this.raidStage) this.raidStage.playBossAttack(false);
        this.spawnRaidFloatText(false, wasParry ? '💥 โดนท่าไม้ตาย! -2 ❤️' : ('💥 พลาด! คำตอบคือ ' + r.curQ.meaning), '#f87171', wasParry);
        this.updateRaidHud();

        setTimeout(() => {
          if (!this.raid || this.raid.ended) return;
          r.busy = false;
          if (r.hearts <= 0) {
            if (!r.reviveUsed) {
              r.reviveUsed = true;
              r.hearts = Math.min(r.maxHearts, 3);
              this.showRaidPhaseBanner('💖 SECOND WIND!', 'พลังใจคู่หูปลุกให้ฟื้นคืนชีพ!', 'สู้ต่อให้จบ อย่าเพิ่งยอมแพ้นะ (+3 หัวใจ)!', '#38bdf8');
              playRaidAudio('parry');
              this.updateRaidHud();
              this.nextRaidQuestion(false);
            } else {
              this.finishWorldBossRaid(false);
            }
          } else {
            this.nextRaidQuestion(false);
          }
        }, 1050);
      }
    }

    applyDamageToBoss(rawDmg, kind, isUlt) {
      const r = this.raid;
      if (!r || r.ended) return;
      let dmg = rawDmg;

      // Shield Mechanics!
      let shattered = false;
      if (r.shieldPips > 0) {
        const pipDamage = (isUlt || kind === 'voice_crit') ? 2 : 1;
        r.shieldPips = Math.max(0, r.shieldPips - pipDamage);
        if (r.shieldPips === 0) {
          shattered = true;
          r.breakBonusTurns = 2;
          dmg = Math.round(dmg * 1.4);
        } else {
          dmg = Math.round(dmg * 0.35);
        }
      } else if (r.breakBonusTurns > 0) {
        dmg = Math.round(dmg * 2.0);
        r.breakBonusTurns--;
      }

      r.hp = Math.max(0, r.hp - dmg);
      r.totalDmg += dmg;
      r.evt.bossCurHp = r.hp;
      this.saveLocalEvent(r.evt);

      // Sync Co-op Boss Hit to Apps Script in background (non-blocking for 60FPS!)
      if (this.serverOnline && typeof window.apiCall === 'function') {
        const me = this.getMyUser();
        window.apiCall('event_boss_hit', { eventId: r.evt.eventId, damage: dmg, displayName: me.displayName }).then((res) => {
          if (res && res.ok && res.data && this.raid && !this.raid.ended) {
            if (typeof res.data.bossCurHp === 'number') this.raid.hp = Math.min(this.raid.hp, res.data.bossCurHp);
            this.updateRaidHud();
          }
        }).catch(() => {});
      }

      // 3D Attack VFX & Sound
      if (kind !== 'parry_counter' && this.raidStage) {
        this.raidStage.playPlayerAttack(kind, r.eq ? r.eq.speciesId : 'dragon');
      }
      playRaidAudio(isUlt ? 'ult' : (kind === 'voice_crit' ? 'crit' : 'hit'));
      this.flashRaidScreen(isUlt ? 'rgba(250,204,21,0.55)' : (kind === 'voice_crit' ? 'rgba(244,114,182,0.45)' : 'rgba(56,189,248,0.28)'), isUlt || kind === 'voice_crit');

      const dmgColor = isUlt ? '#fde047' : (kind === 'voice_crit' ? '#f472b6' : (kind === 'parry_counter' ? '#facc15' : '#38bdf8'));
      const dmgSuffix = isUlt ? ' ⚡ULTIMATE!!' : (kind === 'voice_crit' ? ' 🎙️CRIT ×2.5!' : (kind === 'parry_counter' ? ' 🛡️COUNTER!' : ''));
      this.spawnRaidFloatText(true, '-' + dmg + dmgSuffix, dmgColor, isUlt || kind === 'voice_crit');

      if (shattered) {
        playRaidAudio('shatter');
        if (this.raidStage) this.raidStage.shatterShield();
        this.spawnRaidFloatText(true, '💥 SHIELD SHATTERED! DMG ×2!', '#38bdf8', true);
      }

      // Check Boss Defeat!
      if (r.hp <= 0) {
        r.ended = true;
        this.updateRaidHud();
        playRaidAudio('victory');
        if (this.raidStage) this.raidStage.playVictoryCollapse();
        setTimeout(() => this.finishWorldBossRaid(true), 1550);
        return;
      }

      // Check Phase Transitions (65% -> Phase 2 ENRAGE, 30% -> Phase 3 APOCALYPSE!)
      const hpRatio = r.hp / Math.max(1, r.maxHp);
      let phaseChanged = false;
      if (r.phase === 1 && hpRatio <= 0.65) {
        r.phase = 2; phaseChanged = true;
        r.shieldPips = r.diff.shieldPips;
        if (this.raidStage) { this.raidStage.setPhase(2); this.raidStage.setShield(true); }
        playRaidAudio('phase');
        this.showRaidPhaseBanner('🔥 PHASE 2 — BOSS ENRAGE!', r.bossSpec.icon + ' บอสโกรธจัด + กางเกราะพลังงาน!', r.bossSpec.quote2, '#ef4444');
      } else if (r.phase === 2 && hpRatio <= 0.30) {
        r.phase = 3; phaseChanged = true;
        r.shieldPips = r.diff.shieldPips;
        if (this.raidStage) { this.raidStage.setPhase(3); this.raidStage.setShield(true); }
        playRaidAudio('phase');
        this.showRaidPhaseBanner('💀 PHASE 3 — APOCALYPSE!!', r.bossSpec.icon + ' ร่างปลดปล่อยขีดสุด!', r.bossSpec.quote3, '#e879f9');
      }

      // Boss Charge Meter builds up (triggers exhilarating Parry Challenge at 100%!)
      if (!isUlt && kind !== 'parry_counter') {
        r.bossCharge = Math.min(100, r.bossCharge + r.diff.chargePerTurn);
      }

      this.updateRaidHud();

      const nextDelay = phaseChanged ? 1750 : (isUlt ? 1100 : 750);
      setTimeout(() => {
        if (!this.raid || this.raid.ended) return;
        r.busy = false;
        const triggerParry = r.bossCharge >= 100 && !phaseChanged;
        this.nextRaidQuestion(triggerParry);
      }, nextDelay);
    }

    async finishWorldBossRaid(won) {
      const r = this.raid;
      if (!r) return;
      r.ended = true;
      const evt = r.evt;
      const alreadyClaimed = this.isEventClaimed(evt.eventId);

      const mult = Math.max(1, Number(evt.xpMult) || 2);
      const basePetXp = won ? (Number(evt.bonusPetXp) || r.diff.bonusXp) : Math.max(40, Math.round(r.correctCnt * 18));
      const finalPetXp = alreadyClaimed ? Math.round(basePetXp * 0.35) : Math.round(basePetXp * mult);
      const goldGain = won ? (alreadyClaimed ? 50 : (evt.bonusGold || r.diff.bonusGold)) : 35;

      const lootLines = ['🐾 Pet XP ที่ได้รับ: +' + finalPetXp + ' XP (ตัวคูณ Event ×' + mult + ')'];
      if (r.eq && B3D.Pets && B3D.Pets.Manager) {
        const res = B3D.Pets.Manager.grantPetXp(r.eq.petUid, finalPetXp, { _skipEventMult: true, trainingSession: true });
        if (res && res.levelsGained > 0) lootLines.push('🎉 ' + r.eq.nickname + ' เลื่อนเลเวลขึ้น +' + res.levelsGained + ' Level!');
      }

      if (won && !alreadyClaimed) {
        this.markEventClaimed(evt.eventId);
        if (evt.bonusEggId && evt.bonusEggId !== 'none' && B3D.Pets && B3D.Pets.Manager) {
          const drop = B3D.Pets.Manager.addEggToIncubator(evt.bonusEggId, 'event_boss:' + evt.eventId, 'ev_egg_' + evt.eventId);
          if (drop && drop.ok) {
            const eggMeta = EGG_OPTIONS.find((e) => e.id === evt.bonusEggId);
            lootLines.push('🎁 ปลดล็อกไข่รางวัล: ' + (eggMeta ? eggMeta.label : evt.bonusEggId) + ' เข้าตู้ฟักแล้ว!');
          }
        }
        // Reset local boss HP so family can rematch if event still live
        evt.bossCurHp = evt.bossMaxHp;
        this.saveLocalEvent(evt);
      }

      if (B3D.DataStore) {
        await B3D.DataStore.claimReward('ev_raid_' + evt.eventId + '_' + Date.now(), {
          zoneId: 'plaza', title: 'World Boss Event: ' + r.bossSpec.name,
          status: won ? 'success' : 'failed', xp: won ? 120 : 35, gold: goldGain
        });
      }
      lootLines.push('💰 Gold: +' + goldGain + (won ? ' • 🏆 ตรานักล่าบอส!' : ''));

      document.getElementById('b3dRaidResIcon').textContent = won ? '🏆' : '💪';
      document.getElementById('b3dRaidResHead').textContent = won ? '🎉 พิชิต ' + r.bossSpec.th + ' สำเร็จ!!' : '💪 สู้สุดใจแล้ว! ฝึกต่อแล้วมาแก้มือนะ!';
      document.getElementById('b3dRaidResStats').textContent =
        'ดาเมจรวม ' + r.totalDmg.toLocaleString() + ' • ตอบถูก ' + r.correctCnt + ' คำ • พูดภาษาอังกฤษ Crit ' + r.voiceCrits + ' ครั้ง • Max Combo ' + r.maxCombo;
      document.getElementById('b3dRaidResLoot').innerHTML = lootLines.map((l) => '<div>' + esc(l) + '</div>').join('');
      document.getElementById('b3dRaidResultModal').classList.remove('hidden');
    }

    // ==================== VOICE RUSH & WORD SPRINT MINI-EVENTS ====================
    async openMiniEvent(evt) {
      const mm = document.getElementById('b3dMiniEventModal');
      if (!mm) return;
      const words = await this.buildWordPool();
      const target = Math.max(5, Number(evt.targetCount) || 8);
      this.mini = { evt, words, wIdx: 0, prog: 0, target, combo: 0, curQ: null };

      document.getElementById('b3dMiniTitle').textContent = (evt.mode === 'VOICE_RUSH' ? '🎙️ ' : '⚡ ') + evt.title;
      document.getElementById('b3dMiniSub').textContent = 'เป้าหมาย ' + target + ' คำ • ตัวคูณ Pet XP ×' + (evt.xpMult || 2) + ' • โบนัส +' + (evt.bonusPetXp || 250) + ' Pet XP!';
      document.getElementById('b3dMiniFeedback').textContent = '';
      mm.classList.remove('hidden');

      document.getElementById('b3dMiniSpeakNorm').onclick = () => { if (this.mini && this.mini.curQ) B3D.Assets.speak(this.mini.curQ.word, false); };
      document.getElementById('b3dMiniSpeakSlow').onclick = () => { if (this.mini && this.mini.curQ) B3D.Assets.speak(this.mini.curQ.word, true); };
      this.nextMiniQuestion();
    }

    nextMiniQuestion() {
      const m = this.mini;
      if (!m) return;
      document.getElementById('b3dMiniProgTxt').textContent = 'ความคืบหน้า: ' + m.prog + ' / ' + m.target;
      document.getElementById('b3dMiniComboTxt').textContent = '🔥 Combo x' + m.combo;
      document.getElementById('b3dMiniProgBar').style.width = Math.min(100, Math.round((m.prog / m.target) * 100)) + '%';

      const q = m.words[m.wIdx % m.words.length];
      m.wIdx++; m.curQ = q;
      document.getElementById('b3dMiniWord').textContent = String(q.word || '').toUpperCase();
      document.getElementById('b3dMiniMeaning').textContent = m.evt.mode === 'VOICE_RUSH' ? ('(' + q.meaning + ') — กดไมค์แล้วออกเสียงคำนี้!') : 'เลือกความหมายภาษาไทยที่ถูกต้อง!';

      const area = document.getElementById('b3dMiniActionArea');
      area.innerHTML = '';

      if (m.evt.mode === 'VOICE_RUSH') {
        const micBtn = document.createElement('button');
        micBtn.type = 'button';
        micBtn.className = 'kid-bouncy-btn w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 to-amber-500 border-2 border-white text-white font-black text-base shadow-xl';
        micBtn.textContent = '🎙️ กดแล้วพูดคำว่า "' + q.word.toUpperCase() + '"!';
        micBtn.onclick = () => {
          micBtn.textContent = '🎙️ กำลังฟัง... พูดได้เลย!';
          B3D.Assets.listenVoice(
            q.word,
            (ok, heard) => {
              if (!this.mini) return;
              if (ok) this.completeMiniStep(true, '🎉 ออกเสียงเป๊ะมาก!!');
              else {
                micBtn.textContent = '🎙️ ลองพูด "' + q.word.toUpperCase() + '" อีกครั้ง!';
                document.getElementById('b3dMiniFeedback').textContent = 'ได้ยิน "' + heard + '" — กด 🔊 ฟังตัวอย่างแล้วลองพูดใหม่นะ!';
              }
            },
            (msg) => { document.getElementById('b3dMiniFeedback').textContent = msg; }
          );
        };
        area.appendChild(micBtn);
      } else {
        const distractors = (q.d && q.d.length >= 2) ? q.d.slice(0, 2) : ['ก้อนเมฆ', 'ดินสอ'];
        const opts = B3D.Assets.shuffle([q.meaning].concat(distractors));
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-3 gap-2';
        opts.forEach((txt) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'kid-bouncy-btn py-3 px-2 rounded-xl bg-slate-800 hover:bg-indigo-700 border-2 border-cyan-400/50 text-white font-black text-xs';
          b.textContent = txt;
          b.onclick = () => {
            if (txt === q.meaning) this.completeMiniStep(true, '✅ ถูกต้อง! ' + q.word.toUpperCase() + ' = ' + q.meaning);
            else {
              m.combo = 0; B3D.Assets.playSfx('oof');
              document.getElementById('b3dMiniFeedback').textContent = '💡 ยังไม่ใช่นะ ลองฟัง 🔊 แล้วเลือกใหม่!';
            }
          };
          grid.appendChild(b);
        });
        area.appendChild(grid);
      }
      B3D.Assets.speak(q.word, false);
    }

    completeMiniStep(ok, msg) {
      const m = this.mini;
      if (!m || !ok) return;
      m.prog++; m.combo++;
      B3D.Assets.playSfx('hatch');
      document.getElementById('b3dMiniFeedback').textContent = msg + ' (+Pet XP ×' + (m.evt.xpMult || 2) + ')';

      const PM = B3D.Pets && B3D.Pets.Manager;
      const eq = PM ? PM.getEquippedPet() : null;
      if (eq) PM.grantPetXp(eq.petUid, 20, { wordLearned: true, voiceCrit: m.evt.mode === 'VOICE_RUSH' });
      if (this.engine && this.engine.pet && B3D.Pets.Models) B3D.Pets.Models.triggerEmote(this.engine.pet, 'cheer');

      if (m.prog >= m.target) {
        const bonusXp = Math.round((Number(m.evt.bonusPetXp) || 250) * (Number(m.evt.xpMult) || 2));
        if (eq) PM.grantPetXp(eq.petUid, bonusXp, { _skipEventMult: true, trainingSession: true });
        if (m.evt.bonusEggId && m.evt.bonusEggId !== 'none' && !this.isEventClaimed(m.evt.eventId) && PM) {
          this.markEventClaimed(m.evt.eventId);
          PM.addEggToIncubator(m.evt.bonusEggId, 'mini_event:' + m.evt.eventId, 'mev_' + m.evt.eventId);
        }
        playRaidAudio('victory');
        document.getElementById('b3dMiniEventModal').classList.add('hidden');
        if (this.engine) this.engine.showBanner('🏆 พิชิต Event สำเร็จ! รับโบนัส +' + bonusXp + ' Pet XP!', 'bg-emerald-400 text-slate-950');
        this.mini = null;
      } else {
        setTimeout(() => { if (this.mini) this.nextMiniQuestion(); }, 650);
      }
    }

    dispose() {
      if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
      if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
      this.closeWorldBossRaid();
      ['b3dEventLiveBar', 'b3dEventAdminModal', 'b3dMiniEventModal'].forEach((id) => {
        const el = document.getElementById(id); if (el) el.classList.add('hidden');
      });
    }
  }

  B3D.Events.Manager = new LiveEventManager();
  B3D.Events.attach = (eng) => B3D.Events.Manager.attach(eng);
  B3D.Events.onZoneChanged = (z) => B3D.Events.Manager.onZoneChanged(z);
  B3D.Events.dispose = () => B3D.Events.Manager.dispose();
})();
