/**
 * blox3d/zones/ctrZone.js (v12.9 — Full All-in-One: Online 6P Multiplayer, 3-Tier AI Difficulty,
 *                           HD 15km Curved Circuit, Custom Racing Stripes & Live Voice Announcer)
 * Blox3D Zone 7: CTR GT Grand Tour 3D
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  const DISPLAY_METERS = 15000;
  const TRACK_LEN = 8400;
  const BASE_SPD = 62; // ล็อกความเร็วระดับ 2 ขวบเป็นโหมดเดียว (ขับสบาย อ่านคำศัพท์ทัน)
  const TRACK_HALF_W = 13.4;
  const LANE_X = [-10.8, -6.5, -2.2, 2.2, 6.5, 10.8];
  const LIVERY_STORAGE_KEY = 'blox3d_ctr_livery_v1';
  const AI_DIFF_STORAGE_KEY = 'blox3d_ctr_aidiff_v1';

  const AI_DIFFS = {
    easy: {
      id: 'easy', label: '😊 ง่าย', desc: 'ชิลๆ น้องเล็กแซงสบาย',
      speedMult: 0.88, smartMult: 0.65, aggroMult: 0.35, atkCd: 24, missileRate: 0.12,
      rubAhead: 0.78, rubMid: 0.92, rubBehind: 1.02, mpPace: 0.90, boostMult: 1.14, scBoost: 1.2, scDist: 6
    },
    normal: {
      id: 'normal', label: '🔥 กลาง', desc: 'สูสี แซงสนุกพอดีมือ',
      speedMult: 1.00, smartMult: 1.00, aggroMult: 1.00, atkCd: 16, missileRate: 0.30,
      rubAhead: 0.84, rubMid: 0.98, rubBehind: 1.08, mpPace: 0.97, boostMult: 1.22, scBoost: 1.8, scDist: 14
    },
    hard: {
      id: 'hard', label: '😈 โหด', desc: 'บี้ติดดุดัน สายท้าทาย!',
      speedMult: 1.08, smartMult: 1.25, aggroMult: 1.60, atkCd: 9, missileRate: 0.50,
      rubAhead: 0.90, rubMid: 1.03, rubBehind: 1.16, mpPace: 1.04, boostMult: 1.34, scBoost: 2.6, scDist: 30
    }
  };

  function loadSavedAiDiff() {
    try {
      const v = localStorage.getItem(AI_DIFF_STORAGE_KEY);
      if (v && AI_DIFFS[v]) return v;
    } catch (e) {}
    return 'normal';
  }

  function saveAiDiff(id) {
    try { localStorage.setItem(AI_DIFF_STORAGE_KEY, id); } catch (e) {}
  }

  const PEERJS_CDNS = [
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];

  const CAR_COLORS = [
    { id: 'gold',   label: 'ทองโซลาร์',    hex: '#f59e0b', num: 0xf59e0b, accent: '#ffffff', glow: 0x22d3ee },
    { id: 'red',    label: 'แดงเฟอร์รารี',  hex: '#dc2626', num: 0xdc2626, accent: '#fef08a', glow: 0xf97316 },
    { id: 'blue',   label: 'น้ำเงินไซเบอร์', hex: '#2563eb', num: 0x2563eb, accent: '#38bdf8', glow: 0x38bdf8 },
    { id: 'green',  label: 'เขียวนีออน',   hex: '#10b981', num: 0x10b981, accent: '#fef08a', glow: 0x4ade80 },
    { id: 'purple', label: 'ม่วงมิดไนท์',  hex: '#7e22ce', num: 0x7e22ce, accent: '#f472b6', glow: 0xc084fc },
    { id: 'white',  label: 'ขาวมุกญี่ปุ่น', hex: '#f1f5f9', num: 0xf1f5f9, accent: '#ef4444', glow: 0x38bdf8 }
  ];

  const STRIPE_STYLES = [
    { id: 'twin',      label: '🏁 แถบคู่ซิ่ง (Twin)' },
    { id: 'lightning', label: '⚡ ลายสายฟ้า (Bolt)' },
    { id: 'flame',     label: '🔥 ลายเปลวไฟ (Flame)' },
    { id: 'checkered', label: '🏁 หมากรุก (GP Flag)' },
    { id: 'dragon',    label: '🐉 มังกรทอง (Dragon)' }
  ];

  const BIOMES = [
    {
      id: 'coastal', name: 'PACIFIC CRASH COVE', th: 'ชายฝั่งมหาสมุทร', icon: '🏝️',
      skyTop: '#0369a1', skyMid: '#38bdf8', skyHor: '#fef3c7', sunCol: '#fef08a',
      fog: 0x7dd3fc, fogDens: 0.0022, hemiSky: 0xe0f2fe, hemiGnd: 0x0c4a6e, sunHex: 0xfffbeb,
      roadA: '#3d4554', roadB: '#353d4b', curbA: '#ef4444', curbB: '#ffffff',
      groundHex: 0x0284c7, waterMode: true, lavaMode: false, accent: 0xfacc15,
      announcerLine: 'ว้าว! สนามชายฝั่งมหาสมุทรสวยมาก ซิ่งลุยกันเลย!'
    },
    {
      id: 'temple', name: 'TIGER CANYON TEMPLE', th: 'หุบเขาวิหารคบเพลิง', icon: '🐯',
      skyTop: '#1e1b4b', skyMid: '#9a3412', skyHor: '#fdba74', sunCol: '#fed7aa',
      fog: 0x5c2208, fogDens: 0.0030, hemiSky: 0xffedd5, hemiGnd: 0x44403c, sunHex: 0xffedd5,
      roadA: '#524b45', roadB: '#47403b', curbA: '#f59e0b', curbB: '#fef3c7',
      groundHex: 0x7c2d12, waterMode: false, lavaMode: false, accent: 0xf97316,
      announcerLine: 'โอ้โห! เข้าสู่หุบเขาวิหารคบเพลิงแล้ว ไฟลุกโชนสุดๆ ระวังโค้งด้วยนะ!'
    },
    {
      id: 'skyway', name: 'ALPINE HOT AIR SKYWAY', th: 'ทางด่วนลอยฟ้าหิมะ', icon: '🎈',
      skyTop: '#1d4ed8', skyMid: '#60a5fa', skyHor: '#e0f2fe', sunCol: '#ffffff',
      fog: 0xbae6fd, fogDens: 0.0020, hemiSky: 0xf0f9ff, hemiGnd: 0x64748b, sunHex: 0xffffff,
      roadA: '#3f4d63', roadB: '#364357', curbA: '#38bdf8', curbB: '#ffffff',
      groundHex: 0xcbd5e1, waterMode: false, lavaMode: false, accent: 0x38bdf8,
      announcerLine: 'ว้าว! ขึ้นสู่ทางด่วนลอยฟ้าแล้ว บอลลูนยักษ์เต็มฟ้าเลย!'
    },
    {
      id: 'valley', name: 'SAKURA WINDMILL VALLEY', th: 'หุบเขาซากุระกังหันลม', icon: '🌸',
      skyTop: '#0ea5e9', skyMid: '#7dd3fc', skyHor: '#dcfce7', sunCol: '#fef9c3',
      fog: 0xbaf0ff, fogDens: 0.0022, hemiSky: 0xf0fdf4, hemiGnd: 0x15803d, sunHex: 0xfffbeb,
      roadA: '#4b5563', roadB: '#414a57', curbA: '#f472b6', curbB: '#fef08a',
      groundHex: 0x16a34a, waterMode: false, lavaMode: false, accent: 0xf472b6,
      announcerLine: 'สวยจังเลย! ถึงหุบเขาซากุระกังหันลมแล้ว เหยียบคันเร่งต่อเลย!'
    },
    {
      id: 'castle', name: 'OBSIDIAN LAVA FORTRESS', th: 'ปราสาทสะพานลาวา', icon: '🌋',
      skyTop: '#090418', skyMid: '#2e1065', skyHor: '#9a3412', sunCol: '#c084fc',
      fog: 0x2e1065, fogDens: 0.0034, hemiSky: 0xe9d5ff, hemiGnd: 0xb45309, sunHex: 0xf3e8ff,
      roadA: '#2a2466', roadB: '#231e57', curbA: '#c084fc', curbB: '#f97316',
      groundHex: 0xea580c, waterMode: false, lavaMode: true, accent: 0xc084fc,
      announcerLine: 'โค้งสุดท้ายแล้ว! สะพานกระจกลาวาเดือด สุดตื่นเต้น สู้ให้เต็มที่เลย!'
    }
  ];

  // ค่าพลังพื้นฐาน AI ที่ปรับสมดุลแล้ว (คูณเพิ่ม/ลดตามปุ่ม ง่าย / กลาง / โหด)
  const AI_RIVALS = [
    { name: 'Shadow GT-R',   colorHex: '#1e293b', colorNum: 0x1e293b, accent: '#ef4444', stripe: 'twin',      glow: 0xef4444, pace: 0.975, smart: 0.68, aggro: 0.50 },
    { name: 'Rosso Viper',   colorHex: '#dc2626', colorNum: 0xdc2626, accent: '#fef08a', stripe: 'flame',     glow: 0xf97316, pace: 0.955, smart: 0.64, aggro: 0.45 },
    { name: 'Nismo Phantom', colorHex: '#f1f5f9', colorNum: 0xf1f5f9, accent: '#0ea5e9', stripe: 'checkered', glow: 0x38bdf8, pace: 0.935, smart: 0.60, aggro: 0.40 },
    { name: 'Emerald Apex',  colorHex: '#10b981', colorNum: 0x10b981, accent: '#fef08a', stripe: 'lightning', glow: 0x34d399, pace: 0.910, smart: 0.55, aggro: 0.35 },
    { name: 'Hyper Cortex',  colorHex: '#7e22ce', colorNum: 0x7e22ce, accent: '#facc15', stripe: 'dragon',    glow: 0xc084fc, pace: 0.985, smart: 0.72, aggro: 0.55 }
  ];

  const ITEMS = {
    missile:   { id: 'missile',   icon: '🚀', label: '🚀 ยิงจรวดล็อกเป้า!' },
    tnt:       { id: 'tnt',       icon: '💣', label: '💣 วางกับดัก TNT!' },
    blue_fire: { id: 'blue_fire', icon: '🔵', label: '🔵 เปิด BLUE FIRE!' },
    shield:    { id: 'shield',    icon: '🛡️', label: '🛡️ เปิดโล่พลาสมา!' }
  };

  let peerJsPromise = null;
  function ensurePeerJs() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (peerJsPromise) return peerJsPromise;
    peerJsPromise = new Promise((resolve, reject) => {
      let i = 0;
      function next() {
        if (i >= PEERJS_CDNS.length) {
          peerJsPromise = null;
          reject(new Error('โหลดระบบออนไลน์ PeerJS ไม่สำเร็จ'));
          return;
        }
        const s = document.createElement('script');
        s.src = PEERJS_CDNS[i++];
        s.async = true;
        s.onload = () => (window.Peer ? resolve(window.Peer) : next());
        s.onerror = next;
        document.head.appendChild(s);
      }
      next();
    });
    return peerJsPromise;
  }

  function loadSavedLivery() {
    try {
      const raw = localStorage.getItem(LIVERY_STORAGE_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.colorId && obj.stripeId) return obj;
      }
    } catch (e) {}
    return { colorId: 'gold', stripeId: 'twin' };
  }

  function saveLivery(cfg) {
    try { localStorage.setItem(LIVERY_STORAGE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  // ==================== REAL-TIME MULTIPLAYER MANAGER (PEERJS WEBRTC) ====================
  class CTRMultiplayerNet {
    constructor(callbacks) {
      this.cb = callbacks;
      this.peer = null;
      this.isHost = false;
      this.connected = false;
      this.roomCode = '';
      this.myId = '';
      this.hostConn = null;
      this.guestConns = new Map();
      this.roster = [];
      this.destroyed = false;
    }

    async hostRoom(profile) {
      const Peer = await ensurePeerJs();
      this.close();
      this.destroyed = false;
      this.isHost = true;
      this.roomCode = String(Math.floor(1000 + Math.random() * 9000));
      const peerId = 'blox3d-ctr-v12-' + this.roomCode;

      return new Promise((resolve, reject) => {
        const p = new Peer(peerId, {
          config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] }
        });
        this.peer = p;
        let settled = false;
        const tOut = setTimeout(() => {
          if (!settled) { settled = true; reject(new Error('เชื่อมต่อเซิร์ฟเวอร์ห้องไม่ทันเวลา กรุณาลองใหม่')); }
        }, 10000);

        p.on('open', (id) => {
          if (settled) return;
          settled = true; clearTimeout(tOut);
          this.myId = id;
          this.connected = true;
          this.roster = [{ id, name: profile.name, colorId: profile.colorId, stripeId: profile.stripeId, slot: 0, isHost: true }];
          this.cb.onLobbyUpdate(this.roster, this.roomCode, true);
          resolve(this.roomCode);
        });

        p.on('connection', (conn) => {
          if (this.roster.length >= 6) {
            conn.on('open', () => { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 300); });
            return;
          }
          conn.on('open', () => { this.guestConns.set(conn.peer, conn); });
          conn.on('data', (msg) => this.handleHostReceive(conn, msg));
          conn.on('close', () => {
            this.guestConns.delete(conn.peer);
            this.roster = this.roster.filter((r) => r.id !== conn.peer);
            this.broadcast({ t: 'lobby', roster: this.roster });
            this.cb.onLobbyUpdate(this.roster, this.roomCode, true);
            this.cb.onPeerLeft(conn.peer);
          });
        });

        p.on('error', (err) => {
          if (!settled) {
            settled = true; clearTimeout(tOut);
            reject(new Error(err && err.type === 'unavailable-id' ? 'รหัสห้องซ้ำ กดสร้างใหม่อีกครั้งครับ' : ('เชื่อมต่อห้องไม่ได้: ' + (err.message || err.type))));
          }
        });
      });
    }

    async joinRoom(code, profile) {
      const Peer = await ensurePeerJs();
      this.close();
      this.destroyed = false;
      this.isHost = false;
      this.roomCode = String(code || '').replace(/\D/g, '').slice(0, 4);
      if (this.roomCode.length !== 4) throw new Error('กรุณากรอกเลขห้อง 4 หลักครับ');

      return new Promise((resolve, reject) => {
        const p = new Peer(undefined, {
          config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] }
        });
        this.peer = p;
        let settled = false;
        const tOut = setTimeout(() => {
          if (!settled) { settled = true; reject(new Error('หาห้อง ' + this.roomCode + ' ไม่เจอ (เช็กเลข 4 หลัก หรือให้หัวหน้าห้องเปิดหน้าล็อบบี้ค้างไว้)')); }
        }, 10000);

        p.on('open', (myId) => {
          this.myId = myId;
          const conn = p.connect('blox3d-ctr-v12-' + this.roomCode, { reliable: true });
          this.hostConn = conn;

          conn.on('open', () => {
            if (settled) return;
            settled = true; clearTimeout(tOut);
            this.connected = true;
            conn.send({ t: 'hello', id: myId, name: profile.name, colorId: profile.colorId, stripeId: profile.stripeId });
            resolve(this.roomCode);
          });

          conn.on('data', (msg) => this.handleGuestReceive(msg));
          conn.on('close', () => {
            this.connected = false;
            this.cb.onHostDisconnected();
          });
          conn.on('error', (err) => {
            if (!settled) { settled = true; clearTimeout(tOut); reject(new Error('เข้าห้องไม่ได้: ' + (err.message || err))); }
          });
        });

        p.on('error', () => {
          if (!settled) {
            settled = true; clearTimeout(tOut);
            reject(new Error('หาห้อง ' + this.roomCode + ' ไม่พบ หรือสัญญาณขัดข้อง'));
          }
        });
      });
    }

    handleHostReceive(conn, msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'hello') {
        const existing = this.roster.find((r) => r.id === conn.peer);
        if (!existing) {
          const used = new Set(this.roster.map((r) => r.slot));
          let slot = 1;
          while (used.has(slot) && slot < 6) slot++;
          this.roster.push({
            id: conn.peer,
            name: String(msg.name || 'เพื่อนนักซิ่ง').slice(0, 16),
            colorId: msg.colorId || 'blue',
            stripeId: msg.stripeId || 'twin',
            slot,
            isHost: false
          });
        }
        this.broadcast({ t: 'lobby', roster: this.roster });
        this.cb.onLobbyUpdate(this.roster, this.roomCode, true);
      } else if (msg.t === 'livery') {
        const entry = this.roster.find((r) => r.id === conn.peer);
        if (entry) {
          entry.colorId = msg.colorId;
          entry.stripeId = msg.stripeId;
          this.broadcast({ t: 'lobby', roster: this.roster });
          this.cb.onLobbyUpdate(this.roster, this.roomCode, true);
          this.cb.onRemoteLivery(conn.peer, msg.colorId, msg.stripeId);
        }
      } else if (msg.t === 'st') {
        this.cb.onRemoteState(conn.peer, msg);
      } else if (msg.t === 'atk') {
        this.broadcast(msg, conn.peer);
        this.cb.onRemoteAttack(msg);
      }
    }

    handleGuestReceive(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'full') this.cb.onRoomFull();
      else if (msg.t === 'lobby') {
        this.roster = msg.roster || [];
        this.cb.onLobbyUpdate(this.roster, this.roomCode, false);
      } else if (msg.t === 'start') {
        this.roster = msg.roster || this.roster;
        this.cb.onRaceStart(msg);
      } else if (msg.t === 'snap') {
        this.cb.onHostSnapshot(msg.list || []);
      } else if (msg.t === 'atk') {
        this.cb.onRemoteAttack(msg);
      }
    }

    broadcast(payload, excludePeerId) {
      if (!this.isHost) return;
      this.guestConns.forEach((conn, pid) => {
        if (pid !== excludePeerId && conn && conn.open) {
          try { conn.send(payload); } catch (e) {}
        }
      });
    }

    sendToHost(payload) {
      if (!this.isHost && this.hostConn && this.hostConn.open) {
        try { this.hostConn.send(payload); } catch (e) {}
      }
    }

    sendLivery(colorId, stripeId) {
      if (!this.connected) return;
      if (this.isHost) {
        const me = this.roster.find((r) => r.id === this.myId);
        if (me) { me.colorId = colorId; me.stripeId = stripeId; }
        this.broadcast({ t: 'lobby', roster: this.roster });
        this.cb.onLobbyUpdate(this.roster, this.roomCode, true);
      } else {
        this.sendToHost({ t: 'livery', colorId, stripeId });
      }
    }

    sendAttack(atkPayload) {
      if (!this.connected) return;
      if (this.isHost) this.broadcast(atkPayload);
      else this.sendToHost(atkPayload);
    }

    startMultiplayerRace(wordsPayload) {
      if (!this.isHost || !this.connected) return;
      const startMsg = { t: 'start', roster: this.roster, words: wordsPayload };
      this.broadcast(startMsg);
      this.cb.onRaceStart(startMsg);
    }

    close() {
      this.destroyed = true;
      this.connected = false;
      this.guestConns.forEach((c) => { try { c.close(); } catch (e) {} });
      this.guestConns.clear();
      if (this.hostConn) { try { this.hostConn.close(); } catch (e) {} this.hostConn = null; }
      if (this.peer) { try { this.peer.destroy(); } catch (e) {} this.peer = null; }
    }
  }

  // ==================== EMOTIONAL LIVE VOICE ANNOUNCER ====================
  class ExpressiveAnnouncer {
    constructor() {
      this.enabled = true;
      this.thaiVoice = null;
      this.lastSpokenAt = 0;
      this.englishLockUntil = 0;
      this.lastEventTime = {};
      this.initVoice();
    }

    initVoice() {
      if (!('speechSynthesis' in window)) return;
      const pick = () => {
        const list = window.speechSynthesis.getVoices() || [];
        this.thaiVoice =
          list.find((v) => /th/i.test(v.lang) && /premwadee|google|natural|online/i.test(v.name)) ||
          list.find((v) => /th/i.test(v.lang)) ||
          null;
      };
      pick();
      if (window.speechSynthesis.onvoiceschanged !== undefined) window.speechSynthesis.onvoiceschanged = pick;
    }

    playCrowdStinger(kind) {
      if (!this.enabled || (B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.muted)) return;
      const ctx = B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.ensureContext ? B3D.Assets.Music.ensureContext() : null;
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const tone = (f1, f2, dur, wave, vol, d) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = wave; o.frequency.setValueAtTime(f1, now + d);
        o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + d + dur);
        g.gain.setValueAtTime(vol, now + d);
        g.gain.exponentialRampToValueAtTime(0.001, now + d + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + d); o.stop(now + d + dur + 0.02);
      };
      if (kind === 'fanfare') {
        tone(523, 523, 0.12, 'triangle', 0.11, 0);
        tone(659, 659, 0.12, 'triangle', 0.11, 0.11);
        tone(784, 1046, 0.28, 'triangle', 0.13, 0.22);
      } else if (kind === 'alarm') {
        tone(880, 640, 0.14, 'sawtooth', 0.09, 0);
        tone(880, 640, 0.14, 'sawtooth', 0.09, 0.16);
      } else if (kind === 'boom') {
        tone(170, 38, 0.42, 'sawtooth', 0.15, 0);
      }
    }

    say(eventKey, lines, mood, priority) {
      if (!this.enabled || !('speechSynthesis' in window)) return;
      if (B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.muted) return;
      const now = performance.now();
      const prio = priority || 1;
      if (now < this.englishLockUntil && prio < 9) return;
      if (prio < 5 && (now - this.lastSpokenAt) < 3400) return;
      if (this.lastEventTime[eventKey] && (now - this.lastEventTime[eventKey]) < 5500 && prio < 7) return;

      const text = Array.isArray(lines) ? lines[Math.floor(Math.random() * lines.length)] : String(lines || '');
      if (!text) return;

      const profiles = {
        hype:   { pitch: 1.32, rate: 1.18 },
        cheer:  { pitch: 1.28, rate: 1.12 },
        urgent: { pitch: 1.38, rate: 1.26 },
        wow:    { pitch: 1.22, rate: 1.06 },
        oops:   { pitch: 0.96, rate: 1.02 },
        warm:   { pitch: 1.10, rate: 0.98 }
      };
      const prof = profiles[mood] || profiles.cheer;

      try {
        if (prio >= 5 || !window.speechSynthesis.speaking) window.speechSynthesis.cancel();
        else return;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'th-TH';
        if (this.thaiVoice) u.voice = this.thaiVoice;
        u.pitch = prof.pitch; u.rate = prof.rate; u.volume = 1.0;
        window.speechSynthesis.speak(u);
        this.lastSpokenAt = now;
        this.lastEventTime[eventKey] = now;
      } catch (e) {}
    }

    speakEnglishPriority(word, slow) {
      this.englishLockUntil = performance.now() + 2600;
      if (B3D.Assets && typeof B3D.Assets.speak === 'function') B3D.Assets.speak(word, Boolean(slow));
    }

    stop() {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // ==================== TRACK SPLINE: REAL 3D CURVES & HILLS ====================
  function getCurvature(s) {
    if (s < 140 || s > TRACK_LEN - 180) return 0;
    return (
      Math.sin(s * 0.0036) * 0.0023 +
      Math.sin(s * 0.0092 + 1.1) * 0.0013 +
      Math.cos(s * 0.0019) * 0.0009
    );
  }

  function getElevation(s) {
    if (s < 120 || s > TRACK_LEN - 160) return 0;
    return Math.sin(s * 0.0054) * 5.4 + Math.cos(s * 0.011) * 2.1;
  }

  function projectTrackOffset(playerDist, dz) {
    const k = getCurvature(playerDist + dz * 0.45);
    const bendX = 0.5 * k * dz * dz;
    const h0 = getElevation(playerDist);
    const slope0 = (getElevation(playerDist + 2) - getElevation(playerDist - 2)) * 0.25;
    const bendY = (getElevation(playerDist + dz) - h0) - slope0 * dz * 0.42;
    return { x: bendX, y: bendY, k };
  }

  function makeCanvasTex(T, w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const tex = new T.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ==================== TEXTURES ====================
  function createSkyDomeTex(T, b) {
    return makeCanvasTex(T, 256, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, b.skyTop); g.addColorStop(0.46, b.skyMid);
      g.addColorStop(0.62, b.skyHor); g.addColorStop(1.0, b.skyMid);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sx = W * 0.5, sy = H * 0.43;
      const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 32);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.35, b.sunCol); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 32, 0, Math.PI * 2); ctx.fill();
      if (b.id === 'castle' || b.id === 'temple') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 40; i++) ctx.fillRect((i * 47) % W, (i * 23) % (H * 0.42), 1.5, 1.5);
      }
    });
  }

  function createHighwayTex(T, b, maxAniso) {
    const tex = makeCanvasTex(T, 512, 512, (ctx, W, H) => {
      if (b.lavaMode) {
        ctx.fillStyle = 'rgba(34, 28, 92, 0.72)'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.88)'; ctx.lineWidth = 4;
        for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else {
        ctx.fillStyle = b.roadA; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = b.roadB; ctx.fillRect(0, 0, W, H / 2);
        for (let i = 0; i < 650; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.10)';
          ctx.fillRect((i * 113) % W, (i * 71) % H, 3, 5);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        const iw = W - 64;
        for (let ln = 0; ln < 6; ln++) {
          const cx = 32 + (iw / 6) * (ln + 0.5);
          ctx.fillRect(cx - 14, 0, 7, H); ctx.fillRect(cx + 7, 0, 7, H);
        }
      }
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? b.curbA : b.curbB;
        ctx.fillRect(0, y, 24, 64); ctx.fillRect(W - 24, y, 24, 64);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(26, 0, 6, H); ctx.fillRect(W - 32, 0, 6, H);
      const iw = W - 64;
      for (let ln = 1; ln < 6; ln++) {
        const lx = 32 + (iw / 6) * ln;
        if (ln === 3) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(lx - 6, 0, 4, H); ctx.fillRect(lx + 2, 0, 4, H);
        } else {
          ctx.fillStyle = '#ffffff';
          for (let y = 24; y < H; y += 128) ctx.fillRect(lx - 3, y, 6, 76);
          ctx.fillStyle = '#38bdf8';
          for (let y = 112; y < H; y += 128) ctx.fillRect(lx - 3, y, 6, 8);
        }
      }
    });
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    if (maxAniso) tex.anisotropy = maxAniso;
    return tex;
  }

  function paintLiveryCanvas(canvas, bodyHex, accentHex, stripeStyle) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = bodyHex || '#f59e0b';
    ctx.fillRect(0, 0, W, H);
    const sheen = ctx.createLinearGradient(0, 0, W, 0);
    sheen.addColorStop(0, 'rgba(0,0,0,0.14)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = accentHex || '#ffffff';
    if (stripeStyle === 'twin') {
      ctx.fillRect(W * 0.36, 0, W * 0.11, H); ctx.fillRect(W * 0.53, 0, W * 0.11, H);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(W * 0.33, 0, W * 0.02, H); ctx.fillRect(W * 0.65, 0, W * 0.02, H);
    } else if (stripeStyle === 'lightning') {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(W * 0.45, 0); ctx.lineTo(W * 0.34, H * 0.32); ctx.lineTo(W * 0.54, H * 0.42);
      ctx.lineTo(W * 0.38, H * 0.74); ctx.lineTo(W * 0.58, H); ctx.lineTo(W * 0.68, H);
      ctx.lineTo(W * 0.54, H * 0.68); ctx.lineTo(W * 0.68, H * 0.36); ctx.lineTo(W * 0.48, H * 0.26);
      ctx.lineTo(W * 0.58, 0); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#fde047'; ctx.fill();
    } else if (stripeStyle === 'flame') {
      const fg = ctx.createLinearGradient(0, 0, 0, H);
      fg.addColorStop(0, '#fef08a'); fg.addColorStop(0.45, '#f97316'); fg.addColorStop(1, '#dc2626');
      ctx.fillStyle = fg;
      for (let i = 0; i < 5; i++) {
        const fx = W * (0.14 + i * 0.18), len = i % 2 === 0 ? H * 0.85 : H * 0.62;
        ctx.beginPath(); ctx.moveTo(fx - 26, 0); ctx.quadraticCurveTo(fx - 8, len * 0.55, fx, len);
        ctx.quadraticCurveTo(fx + 14, len * 0.5, fx + 26, 0); ctx.closePath(); ctx.fill();
      }
    } else if (stripeStyle === 'checkered') {
      const sq = 22;
      for (let r = 0; r < Math.ceil(H / sq); r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#0f172a';
          ctx.fillRect(W * 0.5 - sq * 2 + c * sq, r * sq, sq, sq);
        }
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(W * 0.5 - sq * 2 - 8, 0, 5, H); ctx.fillRect(W * 0.5 + sq * 2 + 3, 0, 5, H);
    } else if (stripeStyle === 'dragon') {
      ctx.fillStyle = '#fde047'; ctx.fillRect(W * 0.46, 0, W * 0.08, H);
      for (let y = 24; y < H; y += 54) {
        ctx.beginPath(); ctx.moveTo(W * 0.5, y); ctx.lineTo(W * 0.18, y + 26); ctx.lineTo(W * 0.34, y + 34);
        ctx.lineTo(W * 0.5, y + 18); ctx.lineTo(W * 0.66, y + 34); ctx.lineTo(W * 0.82, y + 26); ctx.closePath(); ctx.fill();
      }
    }
  }

  function createLiveryTexture(T, bodyHex, accentHex, stripeStyle) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    paintLiveryCanvas(c, bodyHex, accentHex, stripeStyle);
    const tex = new T.CanvasTexture(c); tex.needsUpdate = true;
    return { tex, canvas: c };
  }

  function createRampTex(T) {
    return makeCanvasTex(T, 256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? '#facc15' : '#0f172a';
        ctx.fillRect(0, y, 28, 32); ctx.fillRect(W - 28, y, 28, 32);
      }
      for (let i = 0; i < 3; i++) {
        const y0 = 26 + i * 76; ctx.fillStyle = i === 0 ? '#38bdf8' : '#fde047';
        ctx.beginPath(); ctx.moveTo(W / 2, y0); ctx.lineTo(W - 44, y0 + 44); ctx.lineTo(W - 44, y0 + 62);
        ctx.lineTo(W / 2, y0 + 20); ctx.lineTo(44, y0 + 62); ctx.lineTo(44, y0 + 44); ctx.closePath(); ctx.fill();
      }
    });
  }

  function createPadTex(T, isShortcut) {
    const tex = makeCanvasTex(T, 128, 256, (ctx, W, H) => {
      ctx.fillStyle = isShortcut ? '#312e81' : '#042f2e'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = isShortcut ? '#facc15' : '#22d3ee'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      for (let i = 0; i < 3; i++) {
        const y0 = 24 + i * 76;
        ctx.fillStyle = isShortcut ? (i === 0 ? '#fde047' : '#f472b6') : (i === 0 ? '#22d3ee' : '#4ade80');
        ctx.beginPath(); ctx.moveTo(W / 2, y0); ctx.lineTo(W - 16, y0 + 44); ctx.lineTo(W - 16, y0 + 64);
        ctx.lineTo(W / 2, y0 + 22); ctx.lineTo(16, y0 + 64); ctx.lineTo(16, y0 + 44); ctx.closePath(); ctx.fill();
      }
    });
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function createCrateTex(T) {
    return makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#fcd34d'); g.addColorStop(1, '#b45309');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(W - 10, H - 10); ctx.moveTo(W - 10, 10); ctx.lineTo(10, H - 10); ctx.stroke();
      ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, W - 12, H - 12);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 80px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', W / 2 + 3, H / 2 + 7);
      ctx.fillStyle = '#ffffff'; ctx.fillText('?', W / 2, H / 2 + 4);
    });
  }

  function createPlateTex(T) {
    return makeCanvasTex(T, 128, 48, (ctx, W, H) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2563eb'; ctx.fillRect(0, 0, 18, H);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 22px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BLOX GT', W / 2 + 8, H / 2 + 2);
    });
  }

  function createOceanOrLavaTex(T, isLava) {
    const tex = makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = isLava ? '#7f1d1d' : '#0369a1'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) {
        const gx = (i * 37) % W, gy = (i * 59) % H, r = isLava ? 22 : 16;
        const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
        if (isLava) { g.addColorStop(0, '#fef08a'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, 'rgba(127,29,29,0)'); }
        else { g.addColorStop(0, 'rgba(186,230,253,0.45)'); g.addColorStop(1, 'rgba(3,105,161,0)'); }
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
      }
    });
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 18);
    return tex;
  }

  // ==================== HIGH-DETAIL WIDEBODY GT SUPERCAR ====================
  function createSharedSupercarGeos(T) {
    const bodyShape = new T.Shape();
    bodyShape.moveTo(-2.65, 0.28); bodyShape.lineTo(-2.65, 0.48); bodyShape.lineTo(-1.85, 0.74);
    bodyShape.lineTo(-0.85, 0.88); bodyShape.lineTo(1.80, 0.94); bodyShape.lineTo(2.50, 0.88);
    bodyShape.lineTo(2.60, 0.42); bodyShape.lineTo(2.46, 0.26); bodyShape.lineTo(-2.65, 0.28);
    const bodyGeo = new T.ExtrudeGeometry(bodyShape, { depth: 2.12, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 2 });
    bodyGeo.translate(0, 0, -1.06); bodyGeo.rotateY(-Math.PI / 2);

    const cabinShape = new T.Shape();
    cabinShape.moveTo(-1.08, 0.82); cabinShape.lineTo(-0.36, 1.36); cabinShape.lineTo(0.68, 1.38);
    cabinShape.lineTo(1.75, 0.90); cabinShape.lineTo(-1.08, 0.82);
    const cabinGeo = new T.ExtrudeGeometry(cabinShape, { depth: 1.56, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    cabinGeo.translate(0, 0, -0.78); cabinGeo.rotateY(-Math.PI / 2);

    return {
      bodyGeo, cabinGeo,
      hoodLiveryGeo: new T.PlaneGeometry(1.75, 1.85), roofLiveryGeo: new T.PlaneGeometry(1.38, 1.15),
      deckLiveryGeo: new T.PlaneGeometry(1.72, 1.05), wingLiveryGeo: new T.PlaneGeometry(2.42, 0.56),
      sideSkirtGeo: new T.BoxGeometry(0.18, 0.34, 2.55), fenderFlareGeo: new T.BoxGeometry(0.28, 0.44, 1.38),
      splitterGeo: new T.BoxGeometry(2.54, 0.10, 5.32), canardGeo: new T.BoxGeometry(0.28, 0.12, 0.48),
      diffuserGeo: new T.BoxGeometry(2.28, 0.30, 0.36), diffFinGeo: new T.BoxGeometry(0.06, 0.28, 0.42),
      roofScoopGeo: new T.BoxGeometry(0.46, 0.18, 0.72), v12BlockGeo: new T.BoxGeometry(0.26, 0.14, 0.82),
      wingGeo: new T.BoxGeometry(2.58, 0.09, 0.60), wingEndGeo: new T.BoxGeometry(0.08, 0.38, 0.68),
      strutGeo: new T.BoxGeometry(0.10, 0.58, 0.24), mirrorGeo: new T.BoxGeometry(0.36, 0.14, 0.22),
      headGeo: new T.BoxGeometry(0.58, 0.12, 0.16), tailBarGeo: new T.BoxGeometry(2.18, 0.16, 0.12),
      tailDotGeo: new T.BoxGeometry(0.32, 0.12, 0.14), plateGeo: new T.PlaneGeometry(0.68, 0.24),
      exhaustGeo: new T.CylinderGeometry(0.11, 0.13, 0.34, 8),
      tireF: new T.CylinderGeometry(0.46, 0.46, 0.44, 14), tireR: new T.CylinderGeometry(0.52, 0.52, 0.56, 14),
      rimF: new T.CylinderGeometry(0.31, 0.31, 0.46, 8), rimR: new T.CylinderGeometry(0.36, 0.36, 0.58, 8),
      spokeGeo: new T.BoxGeometry(0.58, 0.56, 0.09), discGeo: new T.CylinderGeometry(0.27, 0.27, 0.10, 10),
      caliperGeo: new T.BoxGeometry(0.48, 0.22, 0.16),
      flameOut: new T.ConeGeometry(0.34, 2.5, 8), flameCore: new T.ConeGeometry(0.16, 1.5, 6),
      ugGeo: new T.PlaneGeometry(2.8, 5.1), shieldGeo: new T.SphereGeometry(3.1, 14, 10),
      matCarbon: new T.MeshPhongMaterial({ color: 0x0f172a, specular: 0x64748b, shininess: 48 }),
      matGlass: new T.MeshPhongMaterial({ color: 0x091526, specular: 0xe0f2fe, shininess: 160 }),
      matChrome: new T.MeshPhongMaterial({ color: 0xf1f5f9, specular: 0xffffff, shininess: 140 }),
      matRim: new T.MeshPhongMaterial({ color: 0xe2e8f0, specular: 0xffffff, shininess: 110 }),
      matV12: new T.MeshBasicMaterial({ color: 0xf97316 }), matCaliper: new T.MeshBasicMaterial({ color: 0xef4444 }),
      matHead: new T.MeshBasicMaterial({ color: 0xfef9c3 }), matTail: new T.MeshBasicMaterial({ color: 0xff1e42 }),
      matTailGlow: new T.MeshBasicMaterial({ color: 0xfef08a }), matPlate: new T.MeshBasicMaterial({ map: createPlateTex(T) }),
      matWhiteGlow: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }),
      matShield: new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, wireframe: true, blending: T.AdditiveBlending })
    };
  }

  function buildRealisticSupercar3D(T, colorHex, colorNum, accentHex, stripeStyle, glowHex, shared) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const matPaint = new T.MeshPhongMaterial({ color: colorNum, specular: 0xffffff, shininess: 105 });
    const liv = createLiveryTexture(T, colorHex, accentHex, stripeStyle);
    const matLivery = new T.MeshPhongMaterial({ map: liv.tex, specular: 0xffffff, shininess: 95 });

    rig.add(new T.Mesh(shared.bodyGeo, matPaint));
    rig.add(new T.Mesh(shared.cabinGeo, shared.matGlass));

    const hoodLiv = new T.Mesh(shared.hoodLiveryGeo, matLivery); hoodLiv.rotation.x = -Math.PI / 2 + 0.14; hoodLiv.position.set(0, 0.92, -1.72); rig.add(hoodLiv);
    const roofLiv = new T.Mesh(shared.roofLiveryGeo, matLivery); roofLiv.rotation.x = -Math.PI / 2; roofLiv.position.set(0, 1.47, 0.16); rig.add(roofLiv);
    const deckLiv = new T.Mesh(shared.deckLiveryGeo, matLivery); deckLiv.rotation.x = -Math.PI / 2 - 0.12; deckLiv.position.set(0, 1.07, 1.98); rig.add(deckLiv);

    const scoop = new T.Mesh(shared.roofScoopGeo, shared.matCarbon); scoop.position.set(0, 1.50, 0.25); rig.add(scoop);
    [-0.26, 0.26].forEach((vx) => { const bank = new T.Mesh(shared.v12BlockGeo, shared.matV12); bank.position.set(vx, 1.12, 1.24); rig.add(bank); });

    [-1.18, 1.18].forEach((sx) => {
      const sk = new T.Mesh(shared.sideSkirtGeo, shared.matCarbon); sk.position.set(sx, 0.34, -0.05); rig.add(sk);
      const ff = new T.Mesh(shared.fenderFlareGeo, matPaint); ff.position.set(sx, 0.62, -1.48); rig.add(ff);
      const rf = new T.Mesh(shared.fenderFlareGeo, matPaint); rf.position.set(sx * 1.04, 0.68, 1.42); rig.add(rf);
      const cn = new T.Mesh(shared.canardGeo, shared.matCarbon); cn.position.set(sx * 1.04, 0.42, -2.35); rig.add(cn);
      const mr = new T.Mesh(shared.mirrorGeo, matPaint); mr.position.set(sx * 0.95, 0.98, -0.58); rig.add(mr);
    });

    const spl = new T.Mesh(shared.splitterGeo, shared.matCarbon); spl.position.set(0, 0.23, -0.05); rig.add(spl);
    const diff = new T.Mesh(shared.diffuserGeo, shared.matCarbon); diff.position.set(0, 0.36, 2.55); rig.add(diff);
    [-0.85, -0.32, 0.32, 0.85].forEach((dx) => { const fin = new T.Mesh(shared.diffFinGeo, shared.matCarbon); fin.position.set(dx, 0.32, 2.66); rig.add(fin); });

    const wing = new T.Mesh(shared.wingGeo, shared.matCarbon); wing.position.set(0, 1.52, 2.22); rig.add(wing);
    const wingLiv = new T.Mesh(shared.wingLiveryGeo, matLivery); wingLiv.rotation.x = -Math.PI / 2; wingLiv.position.set(0, 1.58, 2.22); rig.add(wingLiv);
    [-1.29, 1.29].forEach((wx) => { const ep = new T.Mesh(shared.wingEndGeo, matPaint); ep.position.set(wx, 1.52, 2.22); rig.add(ep); });
    [-0.62, 0.62].forEach((sx) => { const strut = new T.Mesh(shared.strutGeo, shared.matCarbon); strut.position.set(sx, 1.22, 2.22); rig.add(strut); });

    [-0.80, 0.80].forEach((lx) => { const hl = new T.Mesh(shared.headGeo, shared.matHead); hl.position.set(lx, 0.56, -2.66); hl.rotation.y = lx > 0 ? -0.18 : 0.18; rig.add(hl); });
    const tl = new T.Mesh(shared.tailBarGeo, shared.matTail); tl.position.set(0, 0.78, 2.66); rig.add(tl);
    [-0.78, 0.78].forEach((tx) => { const td = new T.Mesh(shared.tailDotGeo, shared.matTailGlow); td.position.set(tx, 0.78, 2.68); rig.add(td); });
    const plate = new T.Mesh(shared.plateGeo, shared.matPlate); plate.position.set(0, 0.56, 2.68); rig.add(plate);

    [-0.74, -0.46, 0.46, 0.74].forEach((ex) => { const pipe = new T.Mesh(shared.exhaustGeo, shared.matChrome); pipe.rotation.x = Math.PI / 2; pipe.position.set(ex, 0.39, 2.68); rig.add(pipe); });

    const wheels = [], frontWheels = [];
    [[-1.25, -1.52, true], [1.25, -1.52, true], [-1.30, 1.42, false], [1.30, 1.42, false]].forEach(([wx, wz, isFront]) => {
      const piv = new T.Group(); piv.position.set(wx, isFront ? 0.46 : 0.52, wz);
      const spin = new T.Group();
      const tire = new T.Mesh(isFront ? shared.tireF : shared.tireR, shared.matCarbon); tire.rotation.z = Math.PI / 2; spin.add(tire);
      const rim = new T.Mesh(isFront ? shared.rimF : shared.rimR, shared.matRim); rim.rotation.z = Math.PI / 2; spin.add(rim);
      spin.add(new T.Mesh(shared.spokeGeo, shared.matCarbon));
      const sp2 = new T.Mesh(shared.spokeGeo, shared.matCarbon); sp2.rotation.x = Math.PI / 2; spin.add(sp2);
      const disc = new T.Mesh(shared.discGeo, shared.matChrome); disc.rotation.z = Math.PI / 2; piv.add(disc);
      const cal = new T.Mesh(shared.caliperGeo, shared.matCaliper); cal.position.set(0, 0.10, -0.14); piv.add(cal);
      piv.add(spin); root.add(piv); wheels.push(spin); if (isFront) frontWheels.push(piv);
    });

    const ugMat = new T.MeshBasicMaterial({ color: glowHex || 0x22d3ee, transparent: true, opacity: 0.46, side: T.DoubleSide, blending: T.AdditiveBlending });
    const ug = new T.Mesh(shared.ugGeo, ugMat); ug.rotation.x = -Math.PI / 2; ug.position.y = 0.07; root.add(ug);

    const flames = [];
    const flameOuterMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
    [-0.60, 0.60].forEach((fx) => {
      const fg = new T.Group();
      const out = new T.Mesh(shared.flameOut, flameOuterMat); out.rotation.x = Math.PI / 2;
      const cor = new T.Mesh(shared.flameCore, shared.matWhiteGlow); cor.rotation.x = Math.PI / 2; cor.position.z = -0.4;
      fg.add(out, cor); fg.position.set(fx, 0.40, 3.92); fg.visible = false; rig.add(fg); flames.push(fg);
    });

    const shieldDome = new T.Mesh(shared.shieldGeo, shared.matShield); shieldDome.position.y = 1.05; shieldDome.visible = false; root.add(shieldDome);

    root.userData = {
      rig, wheels, frontWheels, flames, flameOuterMat, shieldDome, ugMat, matPaint,
      applyLivery(cObj, sId) {
        matPaint.color.setHex(cObj.num);
        ugMat.color.setHex(cObj.glow);
        paintLiveryCanvas(liv.canvas, cObj.hex, cObj.accent, sId);
        liv.tex.needsUpdate = true;
      }
    };
    return root;
  }

  // ==================== REALISTIC TRACK PROPS & CURVED HIGHWAY ====================
  function buildRealisticTntMesh(T) {
    const g = new T.Group();
    const stickMat = new T.MeshPhongMaterial({ color: 0xdc2626, specular: 0xfca5a5, shininess: 40 });
    const strapMat = new T.MeshLambertMaterial({ color: 0x1e293b });
    const stickGeo = new T.CylinderGeometry(0.42, 0.42, 2.2, 10);
    [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.44], [0.44, 0.44]].forEach(([sx, sz]) => {
      const st = new T.Mesh(stickGeo, stickMat); st.position.set(sx, 1.1, sz); g.add(st);
    });
    [0.55, 1.65].forEach((by) => { const band = new T.Mesh(new T.BoxGeometry(1.88, 0.24, 1.88), strapMat); band.position.y = by; g.add(band); });
    const cap = new T.Mesh(new T.BoxGeometry(1.2, 0.42, 1.2), strapMat); cap.position.y = 2.32; g.add(cap);
    const ledMat = new T.MeshBasicMaterial({ color: 0xff0000 });
    const led = new T.Mesh(new T.SphereGeometry(0.34, 8, 8), ledMat); led.position.y = 2.66; g.add(led);
    g.userData = { ledMat };
    return g;
  }

  function buildRealisticRampMesh(T, rampMat) {
    const g = new T.Group();
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(13, 0); sh.lineTo(13, 3.0); sh.lineTo(0, 0);
    const wedgeGeo = new T.ExtrudeGeometry(sh, { depth: 6.4, bevelEnabled: false });
    wedgeGeo.translate(-6.5, 0, -3.2); wedgeGeo.rotateY(Math.PI / 2);
    g.add(new T.Mesh(wedgeGeo, new T.MeshLambertMaterial({ color: 0x334155 })));
    const deckLen = Math.hypot(13, 3.0);
    const deck = new T.Mesh(new T.PlaneGeometry(6.3, deckLen), rampMat);
    deck.rotation.x = -Math.PI / 2 + Math.atan2(3.0, 13); deck.position.set(0, 1.56, 0); g.add(deck);
    const railMat = new T.MeshBasicMaterial({ color: 0x22d3ee });
    [-3.25, 3.25].forEach((rx) => {
      const r = new T.Mesh(new T.BoxGeometry(0.22, 0.35, deckLen), railMat);
      r.rotation.x = Math.atan2(3.0, 13); r.position.set(rx, 1.72, 0); g.add(r);
    });
    return g;
  }

  function buildRealisticCrateMesh(T, crateMat) {
    const g = new T.Group();
    g.add(new T.Mesh(new T.BoxGeometry(2.3, 2.3, 2.3), crateMat));
    const frameMat = new T.MeshPhongMaterial({ color: 0xfde047, specular: 0xffffff, shininess: 90 });
    const ring = new T.Mesh(new T.TorusGeometry(1.85, 0.11, 6, 18), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78 }));
    ring.rotation.x = Math.PI / 2; g.add(ring);
    const capTop = new T.Mesh(new T.BoxGeometry(2.46, 0.22, 2.46), frameMat); capTop.position.y = 1.12; g.add(capTop);
    const capBot = new T.Mesh(new T.BoxGeometry(2.46, 0.22, 2.46), frameMat); capBot.position.y = -1.12; g.add(capBot);
    g.userData = { ring };
    return g;
  }

  function buildRealisticMissileMesh(T) {
    const g = new T.Group();
    const whiteMat = new T.MeshPhongMaterial({ color: 0xf8fafc, specular: 0xffffff, shininess: 80 });
    const redMat = new T.MeshBasicMaterial({ color: 0xef4444 });
    const bd = new T.Mesh(new T.CylinderGeometry(0.32, 0.38, 2.9, 10), whiteMat); bd.rotation.x = Math.PI / 2; g.add(bd);
    const stripe = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.65, 10), redMat); stripe.rotation.x = Math.PI / 2; stripe.position.z = -0.35; g.add(stripe);
    const tip = new T.Mesh(new T.ConeGeometry(0.34, 1.0, 10), redMat); tip.rotation.x = -Math.PI / 2; tip.position.z = -1.95; g.add(tip);
    const finGeo = new T.BoxGeometry(1.25, 0.08, 0.75);
    const f1 = new T.Mesh(finGeo, redMat); f1.position.z = 1.15; g.add(f1);
    const f2 = new T.Mesh(finGeo, redMat); f2.rotation.z = Math.PI / 2; f2.position.z = 1.15; g.add(f2);
    const fl = new T.Mesh(new T.ConeGeometry(0.34, 1.6, 8), new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending }));
    fl.rotation.x = Math.PI / 2; fl.position.z = 2.2; g.add(fl);
    return g;
  }

  function buildDynamicHighwayMesh(T, roadMat, railMat, neonMat) {
    const SEGS = 28;
    const zSamples = [];
    for (let i = 0; i <= SEGS; i++) zSamples.push(-16 + Math.pow(i / SEGS, 1.35) * 234);

    function makeRibbonGeo(widthHalf, nx, ny, nz) {
      const vCount = (SEGS + 1) * 2;
      const verts = new Float32Array(vCount * 3);
      const norms = new Float32Array(vCount * 3);
      const uvs = new Float32Array(vCount * 2);
      for (let i = 0; i < vCount; i++) { norms[i * 3] = nx; norms[i * 3 + 1] = ny; norms[i * 3 + 2] = nz; }
      const indices = [];
      for (let i = 0; i < SEGS; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; indices.push(a, b, c, b, d, c); }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(verts, 3));
      geo.setAttribute('normal', new T.BufferAttribute(norms, 3));
      geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return { geo, verts, uvs, widthHalf };
    }

    const roadRib = makeRibbonGeo(TRACK_HALF_W + 0.5, 0, 1, 0);
    const railL = makeRibbonGeo(0.45, 1, 0.3, 0);
    const railR = makeRibbonGeo(0.45, -1, 0.3, 0);
    const neonL = makeRibbonGeo(0.18, 1, 0, 0);
    const neonR = makeRibbonGeo(0.18, -1, 0, 0);

    const group = new T.Group();
    [new T.Mesh(roadRib.geo, roadMat), new T.Mesh(railL.geo, railMat), new T.Mesh(railR.geo, railMat), new T.Mesh(neonL.geo, neonMat), new T.Mesh(neonR.geo, neonMat)]
      .forEach((m) => { m.frustumCulled = false; group.add(m); });

    function updateCurve(playerDist) {
      for (let i = 0; i <= SEGS; i++) {
        const dz = zSamples[i], off = projectTrackOffset(playerDist, dz), z = -dz;
        const vCoord = (playerDist + dz) / 28.0, vi = i * 6, ui = i * 4;
        roadRib.verts[vi] = off.x - roadRib.widthHalf; roadRib.verts[vi + 1] = off.y; roadRib.verts[vi + 2] = z;
        roadRib.verts[vi + 3] = off.x + roadRib.widthHalf; roadRib.verts[vi + 4] = off.y; roadRib.verts[vi + 5] = z;
        roadRib.uvs[ui] = 0; roadRib.uvs[ui + 1] = vCoord; roadRib.uvs[ui + 2] = 1; roadRib.uvs[ui + 3] = vCoord;

        const lx = off.x - (TRACK_HALF_W + 0.65), rx = off.x + (TRACK_HALF_W + 0.65);
        railL.verts[vi] = lx; railL.verts[vi + 1] = off.y; railL.verts[vi + 2] = z;
        railL.verts[vi + 3] = lx; railL.verts[vi + 4] = off.y + 1.05; railL.verts[vi + 5] = z;
        railR.verts[vi] = rx; railR.verts[vi + 1] = off.y + 1.05; railR.verts[vi + 2] = z;
        railR.verts[vi + 3] = rx; railR.verts[vi + 4] = off.y; railR.verts[vi + 5] = z;

        neonL.verts[vi] = lx + 0.08; neonL.verts[vi + 1] = off.y + 0.78; neonL.verts[vi + 2] = z;
        neonL.verts[vi + 3] = lx + 0.08; neonL.verts[vi + 4] = off.y + 1.04; neonL.verts[vi + 5] = z;
        neonR.verts[vi] = rx - 0.08; neonR.verts[vi + 1] = off.y + 1.04; neonR.verts[vi + 2] = z;
        neonR.verts[vi + 3] = rx - 0.08; neonR.verts[vi + 4] = off.y + 0.78; neonR.verts[vi + 5] = z;
      }
      roadRib.geo.attributes.position.needsUpdate = true; roadRib.geo.attributes.uv.needsUpdate = true;
      railL.geo.attributes.position.needsUpdate = true; railR.geo.attributes.position.needsUpdate = true;
      neonL.geo.attributes.position.needsUpdate = true; neonR.geo.attributes.position.needsUpdate = true;
    }

    updateCurve(0);
    return { group, updateCurve };
  }

  function buildScenicBiomeGroup(T, biomeId) {
    const grp = new T.Group(), items = [];
    const mWood = new T.MeshLambertMaterial({ color: 0x78350f }), mLeaf = new T.MeshLambertMaterial({ color: 0x15803d });
    const mSand = new T.MeshLambertMaterial({ color: 0xe6c883 }), mStone = new T.MeshLambertMaterial({ color: 0x57534e });
    const mGold = new T.MeshLambertMaterial({ color: 0xf59e0b }), mFire = new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending });
    const mFireCore = new T.MeshBasicMaterial({ color: 0xfef08a, blending: T.AdditiveBlending }), mWhite = new T.MeshLambertMaterial({ color: 0xf8fafc });
    const mPink = new T.MeshLambertMaterial({ color: 0xf472b6 }), mRed = new T.MeshLambertMaterial({ color: 0xe11d48 });
    const mDark = new T.MeshLambertMaterial({ color: 0x1e1b4b }), mPurple = new T.MeshBasicMaterial({ color: 0xc084fc });
    const mBalloons = [0xef4444, 0xfacc15, 0xec4899, 0x22c55e].map((c) => new T.MeshLambertMaterial({ color: c }));

    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1, g = new T.Group(), baseDist = i * 21;
      let spinObj = null, floatObj = null, flameObj = null;

      if (biomeId === 'coastal') {
        const islet = new T.Mesh(new T.CylinderGeometry(4.6, 6.4, 2.2, 7), mSand); islet.position.y = -0.9; g.add(islet);
        const tr = new T.Mesh(new T.CylinderGeometry(0.32, 0.56, 10.5, 6), mWood); tr.position.set(-side * 0.6, 5.0, 0); tr.rotation.z = side * 0.16; g.add(tr);
        for (let f = 0; f < 5; f++) {
          const a = (f / 5) * Math.PI * 2 + 0.3, lf = new T.Mesh(new T.BoxGeometry(4.5, 0.22, 1.15), mLeaf);
          lf.position.set(-side * 1.4 + Math.cos(a) * 1.9, 10.0, Math.sin(a) * 1.9); lf.rotation.y = -a; lf.rotation.z = -0.36; g.add(lf);
        }
        if (i % 3 === 0) { const cliff = new T.Mesh(new T.ConeGeometry(15, 25, 6), new T.MeshLambertMaterial({ color: 0x0f766e })); cliff.position.set(side * 23, 10, 0); g.add(cliff); }
      } else if (biomeId === 'temple') {
        const col = new T.Mesh(new T.BoxGeometry(2.6, 12.5, 2.6), mStone); col.position.y = 6.2; g.add(col);
        const cap = new T.Mesh(new T.BoxGeometry(3.4, 1.2, 3.4), mGold); cap.position.y = 12.6; g.add(cap);
        flameObj = new T.Mesh(new T.ConeGeometry(1.2, 3.4, 6), mFire); flameObj.position.y = 14.8; g.add(flameObj);
        const fCore = new T.Mesh(new T.ConeGeometry(0.55, 2.0, 5), mFireCore); fCore.position.y = 14.2; g.add(fCore);
        if (i % 4 === 0 && side === -1) { const beam = new T.Mesh(new T.BoxGeometry(36, 2.6, 3.4), mStone); beam.position.set(18.5, 12.2, 0); g.add(beam); }
        if (i % 2 === 0) { const mesa = new T.Mesh(new T.CylinderGeometry(7, 13, 28, 6), new T.MeshLambertMaterial({ color: 0x9a3412 })); mesa.position.set(side * 24, 12, 0); g.add(mesa); }
      } else if (biomeId === 'skyway') {
        floatObj = new T.Group(); floatObj.add(new T.Mesh(new T.SphereGeometry(4.8, 12, 9), mBalloons[i % 4]));
        const bnd = new T.Mesh(new T.TorusGeometry(4.78, 0.34, 6, 16), mWhite); bnd.rotation.x = Math.PI / 2; floatObj.add(bnd);
        const bsk = new T.Mesh(new T.BoxGeometry(1.7, 1.4, 1.7), mWood); bsk.position.y = -6.4; floatObj.add(bsk);
        floatObj.position.set(side * 7, 14 + (i % 3) * 3, 0); g.add(floatObj);
        const cl = new T.Mesh(new T.BoxGeometry(9.5, 2.4, 6.2), mWhite); cl.position.set(side * 2.5, 0.5, 0); g.add(cl);
        if (i % 3 === 0) { const peak = new T.Mesh(new T.ConeGeometry(16, 34, 5), mWhite); peak.position.set(side * 28, 12, 0); g.add(peak); }
      } else if (biomeId === 'valley') {
        const wall = new T.Mesh(new T.CylinderGeometry(1.9, 3.0, 12, 8), new T.MeshLambertMaterial({ color: 0xfef3c7 })); wall.position.y = 6; g.add(wall);
        const roof = new T.Mesh(new T.ConeGeometry(2.8, 3.6, 8), mRed); roof.position.y = 13.8; g.add(roof);
        spinObj = new T.Group(); spinObj.position.set(0, 10.2, 2.3);
        for (let b = 0; b < 4; b++) { const sl = new T.Mesh(new T.BoxGeometry(1.15, 5.6, 0.14), mWhite); const ang = (b * Math.PI) / 2; sl.rotation.z = ang; sl.position.set(Math.sin(ang) * 2.8, Math.cos(ang) * 2.8, 0); spinObj.add(sl); }
        g.add(spinObj);
        const sak = new T.Mesh(new T.SphereGeometry(2.8, 7, 6), mPink); sak.position.set(-side * 2.5, 4.8, 4); g.add(sak);
        const trk = new T.Mesh(new T.CylinderGeometry(0.35, 0.48, 4.2, 6), mWood); trk.position.set(-side * 2.5, 2.1, 4); g.add(trk);
      } else {
        const tw = new T.Mesh(new T.BoxGeometry(3.8, 17, 3.8), mDark); tw.position.y = 8.5; g.add(tw);
        const sp = new T.Mesh(new T.ConeGeometry(2.8, 6.5, 4), mDark); sp.position.y = 20; sp.rotation.y = Math.PI / 4; g.add(sp);
        const wn = new T.Mesh(new T.BoxGeometry(1.3, 4.8, 4.0), i % 2 === 0 ? mPurple : mFire); wn.position.y = 11; g.add(wn);
        if (i % 3 === 0) { const volc = new T.Mesh(new T.ConeGeometry(18, 30, 5), new T.MeshLambertMaterial({ color: 0x27272a })); volc.position.set(side * 28, 11, 0); g.add(volc); }
      }
      grp.add(g);
      items.push({ mesh: g, side, offsetOut: biomeId === 'skyway' ? 20 : 18, baseDist, spinObj, floatObj, flameObj, phase: i * 0.7 });
    }
    grp.visible = false;
    return { group: grp, items };
  }

  function createPrebakedGateData(T, q, A) {
    const opts = q.fixedOpts ? q.fixedOpts.slice(0, 3) : A.shuffle([q.meaning, ...(q.d || ['ไม่ใช่คำนี้', 'ผิดข้อ']).slice(0, 2)]);
    const correctDoor = opts.indexOf(q.meaning);
    const doorColors = ['#38bdf8', '#a855f7', '#f472b6'];

    const headTex = makeCanvasTex(T, 512, 96, (ctx, W, H) => {
      ctx.fillStyle = '#1e1b4b'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
      ctx.fillStyle = '#fde047'; ctx.font = '900 38px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('📘 ' + String(q.word || '').toUpperCase(), W / 2, H / 2);
    });

    const doorTexes = opts.slice(0, 3).map((txt, idx) =>
      makeCanvasTex(T, 256, 160, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = doorColors[idx]; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const s = String(txt || '').trim();
        ctx.font = s.length > 10 ? '900 28px Prompt, sans-serif' : '900 36px Prompt, sans-serif';
        if (s.length <= 13) ctx.fillText(s, W / 2, H / 2);
        else { const m = Math.ceil(s.length / 2); ctx.fillText(s.slice(0, m), W / 2, H * 0.36); ctx.fillText(s.slice(m), W / 2, H * 0.66); }
      })
    );

    return { q, opts, correctDoor, headTex, doorTexes };
  }

  // ==================== REGISTER ZONE 7: CTR GT GRAND TOUR (v12.9) ====================
  B3D.Zones.ctr = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const ageMode = store.get().profile.ageMode || 'kids';

      const prevShadowEnabled = ctx.engine.renderer.shadowMap.enabled;
      ctx.engine.renderer.shadowMap.enabled = false;
      if (ctx.engine.avatar) ctx.engine.avatar.visible = false;

      const maxAniso = ctx.engine.renderer.capabilities && ctx.engine.renderer.capabilities.getMaxAnisotropy
        ? Math.min(8, ctx.engine.renderer.capabilities.getMaxAnisotropy()) : 1;

      const announcer = new ExpressiveAnnouncer();

      // Load 14 English words
      const rawWords = await A.fetchBossWords(ageMode);
      const shuffledPool = A.shuffle(rawWords.slice());
      const pickedWords = [];
      for (let i = 0; i < 14; i++) {
        const w = Object.assign({}, shuffledPool[i % shuffledPool.length]);
        w.fixedOpts = A.shuffle([w.meaning, ...(w.d || ['ไม่ใช่คำนี้', 'ผิดข้อ']).slice(0, 2)]);
        pickedWords.push(w);
      }
      let bakedGates = pickedWords.map((w) => createPrebakedGateData(T, w, A));

      if (A.Music && typeof A.Music.playZone === 'function') A.Music.playZone('obby');

      // Pre-bake 5 Biomes
      const prebakedTex = BIOMES.map((b) => ({
        skyTex: createSkyDomeTex(T, b),
        roadTex: createHighwayTex(T, b, maxAniso)
      }));
      const biomeLandmarkSets = BIOMES.map((b) => {
        const set = buildScenicBiomeGroup(T, b.id);
        scene.add(set.group);
        return set;
      });

      let biomeIdx = 0;
      let biome = BIOMES[0];
      scene.fog = new T.FogExp2(biome.fog, biome.fogDens);

      const hemi = new T.HemisphereLight(biome.hemiSky, biome.hemiGnd, 1.05); scene.add(hemi);
      const sun = new T.DirectionalLight(biome.sunHex, 1.12); sun.position.set(35, 85, 35); scene.add(sun);

      const skyMat = new T.MeshBasicMaterial({ map: prebakedTex[0].skyTex, side: T.BackSide, fog: false });
      scene.add(new T.Mesh(new T.SphereGeometry(250, 14, 10), skyMat));

      const oceanTex = createOceanOrLavaTex(T, false);
      const lavaTex = createOceanOrLavaTex(T, true);
      const groundMat = new T.MeshLambertMaterial({ map: oceanTex, color: 0xffffff });
      const groundMesh = new T.Mesh(new T.PlaneGeometry(500, 460), groundMat);
      groundMesh.rotation.x = -Math.PI / 2; groundMesh.position.set(0, -14, -145); scene.add(groundMesh);

      const roadMat = new T.MeshLambertMaterial({ map: prebakedTex[0].roadTex, side: T.DoubleSide });
      const railMat = new T.MeshLambertMaterial({ color: 0xe2e8f0, side: T.DoubleSide });
      const neonRailMat = new T.MeshBasicMaterial({ color: biome.accent, side: T.DoubleSide });
      const highway = buildDynamicHighwayMesh(T, roadMat, railMat, neonRailMat);
      scene.add(highway.group);

      // Load Saved Livery & AI Difficulty
      const liveryState = loadSavedLivery();
      let aiDiffId = loadSavedAiDiff();
      function getAiDiff() { return AI_DIFFS[aiDiffId] || AI_DIFFS.normal; }

      const initColor = CAR_COLORS.find((c) => c.id === liveryState.colorId) || CAR_COLORS[0];

      const carShared = createSharedSupercarGeos(T);
      const playerKart = buildRealisticSupercar3D(T, initColor.hex, initColor.num, initColor.accent, liveryState.stripeId, initColor.glow, carShared);
      scene.add(playerKart);

      const player = {
        id: 'local_player', name: store.get().profile.displayName || 'Blox Racer', isPlayer: true, isHuman: true,
        x: 0, vx: 0, dist: 0, speed: 0, baseSpeed: BASE_SPD,
        blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
        shortcutTimer: 0, steerHoldTimer: 0, steerDir: 0, wasBoostBtn: false,
        heldItem: null, mesh: playerKart
      };

      const rivals = AI_RIVALS.map((cfg, idx) => {
        const ln = idx < 2 ? idx : idx + 1;
        const mesh = buildRealisticSupercar3D(T, cfg.colorHex, cfg.colorNum, cfg.accent, cfg.stripe, cfg.glow, carShared);
        scene.add(mesh);
        return {
          id: 'ai_' + idx, slotIdx: idx, name: cfg.name, isPlayer: false, isHuman: false, peerId: null,
          x: LANE_X[ln], targetX: LANE_X[ln], y: 0, targetY: 0, vy: 0, flipVel: 0,
          dist: idx % 2 === 0 ? 7 : -3, targetDist: idx % 2 === 0 ? 7 : -3,
          speed: 0, baseSpeed: BASE_SPD * cfg.pace,
          smart: cfg.smart, aggro: cfg.aggro,
          blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
          decisionCd: 0.5 + idx * 0.2, attackCd: 8 + idx * 3, mesh
        };
      });
      const allRacers = [player].concat(rivals);

      // Reusable 3D Split-Gate Rig
      const gateRig = new T.Group();
      const postGeo = new T.BoxGeometry(0.65, 9.5, 0.85);
      const postMat = new T.MeshLambertMaterial({ color: 0x0f172a });
      [-13.4, -4.45, 4.45, 13.4].forEach((px) => { const c = new T.Mesh(postGeo, postMat); c.position.set(px, 4.75, 0); gateRig.add(c); });
      const gateHeadMat = new T.MeshBasicMaterial({ map: bakedGates[0] ? bakedGates[0].headTex : null });
      const gateHead = new T.Mesh(new T.BoxGeometry(27.6, 2.5, 0.7), gateHeadMat); gateHead.position.set(0, 9.4, 0); gateRig.add(gateHead);
      const gateDoorMats = [0, 1, 2].map(() => new T.MeshBasicMaterial({ transparent: true, opacity: 0.92, side: T.DoubleSide }));
      const gateDoors = [-8.9, 0, 8.9].map((dx, i) => {
        const p = new T.Mesh(new T.PlaneGeometry(8.2, 4.7), gateDoorMats[i]); p.position.set(dx, 4.0, 0); gateRig.add(p); return p;
      });
      gateRig.visible = false; scene.add(gateRig);

      // Pooled Track Props
      const padTex = createPadTex(T, false);
      const shortcutTex = createPadTex(T, true);
      const rampMat = new T.MeshBasicMaterial({ map: createRampTex(T) });
      const crateMat = new T.MeshLambertMaterial({ map: createCrateTex(T) });

      const padPool = Array.from({ length: 4 }, () => {
        const g = new T.Group();
        const base = new T.Mesh(new T.BoxGeometry(4.8, 0.14, 10.6), new T.MeshLambertMaterial({ color: 0x0f172a })); base.position.y = 0.07; g.add(base);
        const surf = new T.Mesh(new T.PlaneGeometry(4.3, 10.0), new T.MeshBasicMaterial({ map: padTex, transparent: true, opacity: 0.96 })); surf.rotation.x = -Math.PI / 2; surf.position.y = 0.16; g.add(surf);
        const railL = new T.Mesh(new T.BoxGeometry(0.18, 0.28, 10.4), new T.MeshBasicMaterial({ color: 0x22d3ee })); railL.position.set(-2.35, 0.2, 0); g.add(railL);
        const railR = railL.clone(); railR.position.x = 2.35; g.add(railR);
        g.visible = false; scene.add(g);
        return { mesh: g, x: 0, dist: -999, active: false, hitBy: new Set() };
      });

      const rampPool = Array.from({ length: 3 }, () => {
        const m = buildRealisticRampMesh(T, rampMat); m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, active: false, hitBy: new Set() };
      });

      const scSignTex = makeCanvasTex(T, 256, 64, (ctx, W, H) => {
        ctx.fillStyle = '#312e81'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
        ctx.fillStyle = '#fde047'; ctx.font = '900 32px Prompt, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚡ SHORTCUT', W / 2, H / 2 + 2);
      });

      const shortcutPool = Array.from({ length: 2 }, () => {
        const g = new T.Group();
        const pad = new T.Mesh(new T.PlaneGeometry(5.2, 16), new T.MeshBasicMaterial({ map: shortcutTex, transparent: true, opacity: 0.95 }));
        pad.rotation.x = -Math.PI / 2; pad.position.y = 0.14; g.add(pad);
        const pMat = new T.MeshLambertMaterial({ color: 0x1e293b }), bMat = new T.MeshBasicMaterial({ color: 0xfacc15 });
        [-2.7, 2.7].forEach((px) => {
          const p = new T.Mesh(new T.BoxGeometry(0.5, 5.4, 0.5), pMat); p.position.set(px, 2.7, 0); g.add(p);
          const bc = new T.Mesh(new T.OctahedronGeometry(0.55, 0), bMat); bc.position.set(px, 5.9, 0); g.add(bc);
        });
        const sign = new T.Mesh(new T.BoxGeometry(6.2, 1.4, 0.4), new T.MeshBasicMaterial({ map: scSignTex })); sign.position.set(0, 5.3, 0); g.add(sign);
        g.visible = false; scene.add(g);
        return { mesh: g, x: 0, side: 1, dist: -999, active: false, hitBy: new Set() };
      });

      const cratePool = Array.from({ length: 6 }, () => {
        const m = buildRealisticCrateMesh(T, crateMat); m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, active: false };
      });

      const tntPool = Array.from({ length: 8 }, () => {
        const m = buildRealisticTntMesh(T); m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, ownerId: '', ownerName: '', active: false };
      });

      const missilePool = Array.from({ length: 6 }, () => {
        const g = buildRealisticMissileMesh(T); g.visible = false; scene.add(g);
        return { mesh: g, x: 0, dist: 0, speed: 0, target: null, fromPlayer: true, attackerName: '', active: false };
      });

      const lockRing = new T.Mesh(new T.RingGeometry(2.2, 2.65, 16), new T.MeshBasicMaterial({ color: 0xef4444, side: T.DoubleSide, transparent: true, opacity: 0.92 }));
      lockRing.visible = false; scene.add(lockRing);

      const blastPool = Array.from({ length: 5 }, () => {
        const g = new T.Group();
        const ballMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
        const ball = new T.Mesh(new T.SphereGeometry(1.4, 10, 8), ballMat);
        const ringMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending });
        const ring = new T.Mesh(new T.RingGeometry(0.8, 1.8, 18), ringMat); ring.rotation.x = -Math.PI / 2;
        g.add(ball, ring); g.visible = false; scene.add(g);
        return { group: g, ball, ballMat, ring, ringMat, x: 0, dist: 0, age: 0, dur: 0.7, active: false };
      });
      function triggerBlast3D(x, dist, c1, c2) {
        const b = blastPool.find((o) => !o.active) || blastPool[0];
        b.active = true; b.age = 0; b.x = x; b.dist = dist;
        b.ballMat.color.setHex(c1 || 0xf97316); b.ringMat.color.setHex(c2 || 0xfde047);
        b.group.visible = true;
      }

      const sparkGeo = new T.BoxGeometry(0.4, 0.4, 0.4);
      const sparkPool = Array.from({ length: 28 }, () => {
        const m = new T.Mesh(sparkGeo, new T.MeshBasicMaterial({ color: 0xfacc15 })); m.visible = false; scene.add(m);
        return { mesh: m, vx: 0, vy: 0, vz: 0, life: 0 };
      });
      let sparkCursor = 0;
      function emitSparks(x, y, z, col, cnt) {
        for (let i = 0; i < Math.min(8, cnt || 4); i++) {
          const sp = sparkPool[sparkCursor]; sparkCursor = (sparkCursor + 1) % sparkPool.length;
          sp.mesh.position.set(x, y, z); sp.mesh.material.color.setHex(col);
          sp.mesh.scale.setScalar(1); sp.mesh.visible = true;
          sp.vx = (Math.random() - 0.5) * 11; sp.vy = 2.5 + Math.random() * 6; sp.vz = (Math.random() - 0.5) * 10;
          sp.life = 0.42;
        }
      }

      const speedLines = new T.Group();
      const slGeo = new T.BoxGeometry(0.08, 0.08, 7.2);
      const slMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.58, blending: T.AdditiveBlending });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const ln = new T.Mesh(slGeo, slMat); ln.position.set(Math.cos(a) * 7.5, Math.sin(a) * 4.5 + 3.5, -10 - (i % 4) * 3);
        speedLines.add(ln);
      }
      speedLines.visible = false; scene.add(speedLines);

      function applyBiome(idx) {
        biomeIdx = idx; biome = BIOMES[idx];
        scene.fog.color.setHex(biome.fog); scene.fog.density = biome.fogDens;
        hemi.color.setHex(biome.hemiSky); hemi.groundColor.setHex(biome.hemiGnd);
        sun.color.setHex(biome.sunHex); neonRailMat.color.setHex(biome.accent);

        skyMat.map = prebakedTex[idx].skyTex; skyMat.needsUpdate = true;
        roadMat.map = prebakedTex[idx].roadTex;
        roadMat.transparent = biome.lavaMode; roadMat.opacity = biome.lavaMode ? 0.78 : 1.0;
        roadMat.needsUpdate = true;

        if (biome.lavaMode) {
          groundMat.map = lavaTex; groundMat.color.setHex(0xffffff);
          groundMat.emissive = new T.Color(0xea580c); groundMat.emissiveIntensity = 0.85;
        } else if (biome.waterMode) {
          groundMat.map = oceanTex; groundMat.color.setHex(0xffffff);
          groundMat.emissive = new T.Color(0x000000); groundMat.emissiveIntensity = 0;
        } else {
          groundMat.map = null; groundMat.color.setHex(biome.groundHex);
          groundMat.emissive = new T.Color(0x000000); groundMat.emissiveIntensity = 0;
        }
        groundMat.needsUpdate = true;
        biomeLandmarkSets.forEach((set, i) => { set.group.visible = (i === idx); });
      }
      applyBiome(0);

      // ==================== GAME & MULTIPLAYER STATE ====================
      let phase = 'LOBBY'; // 'LOBBY' -> 'COUNTDOWN' -> 'RACING' -> 'FINISHED'
      let isMultiplayer = false;
      let pausedForGarage = false;
      let countdown = 2.6;
      let elapsed = 0;
      let smoothDt = 0.016;
      let qIdx = 0;
      let activeGate = null;
      let nextGateDist = 420;
      let nextPadDist = 175;
      let nextRampDist = 330;
      let nextShortcutDist = 880;
      let nextCrateDist = 225;
      let correctWords = 0;
      let score = 0;
      let shakeTimer = 0;
      let lightningTimer = 3.5;
      let wasAirborne = false;
      let lastHudTick = -1;
      let prevRank = 6;
      let camZoomZ = 0;
      let netSyncAccum = 0;
      let echoTimer = null;
      let feedbackVoiceTimer = null;
      const srsLog = [];

      function getStandings() { return allRacers.slice().sort((a, b) => b.dist - a.dist); }
      function getPlayerRank() { return getStandings().findIndex((r) => r.isPlayer) + 1; }

      function spawnTnt(x, dist, ownerId, ownerName) {
        const t = tntPool.find((o) => !o.active);
        if (!t) return;
        t.active = true; t.x = x; t.dist = dist; t.ownerId = ownerId; t.ownerName = ownerName || 'คู่แข่ง';
        t.mesh.visible = true;
      }

      function fireMissile(shooter, target, fromPlayer, attackerName) {
        const m = missilePool.find((o) => !o.active);
        if (!m) return;
        m.active = true; m.x = shooter.x; m.dist = shooter.dist + (fromPlayer ? 4 : -4);
        m.speed = fromPlayer ? 195 : Math.max(98, player.speed + 38);
        m.target = target; m.fromPlayer = fromPlayer; m.attackerName = attackerName || shooter.name;
        m.mesh.rotation.y = fromPlayer ? 0 : Math.PI;
        m.mesh.visible = true;
      }

      function rollItem(eng) {
        const rk = getPlayerRank();
        const pool = rk >= 4 ? ['blue_fire', 'missile', 'blue_fire', 'shield'] : (rk === 1 ? ['tnt', 'shield', 'missile', 'blue_fire'] : ['missile', 'blue_fire', 'tnt', 'shield']);
        player.heldItem = ITEMS[pool[Math.floor(Math.random() * pool.length)]];
        A.playSfx('pickup');
        eng.showBanner('🎁 เก็บกล่อง ? ได้: ' + player.heldItem.label, 'bg-amber-400 text-slate-950');
        announcer.say('item_get', ['เย้! ได้ไอเทมแล้ว กดปุ่มปล่อยเลย!', 'ว้าว! เก็บกล่องปริศนาได้แล้ว ลุยเลย!'], 'cheer', 2);
      }

      function applyRosterToRivals(roster) {
        const myId = mpNet.myId;
        const others = roster.filter((r) => r.id !== myId);
        const meEntry = roster.find((r) => r.id === myId);
        if (meEntry) {
          player.id = myId;
          player.x = LANE_X[meEntry.slot % 6];
          player.dist = meEntry.slot % 2 === 0 ? 4 : 0;
        }
        rivals.forEach((rv, i) => {
          const remote = others[i];
          if (remote) {
            rv.isHuman = true;
            rv.peerId = remote.id;
            rv.id = remote.id;
            rv.name = remote.name;
            rv.x = LANE_X[remote.slot % 6];
            rv.targetX = rv.x;
            rv.dist = remote.slot % 2 === 0 ? 4 : 0;
            rv.targetDist = rv.dist;
            const cObj = CAR_COLORS.find((c) => c.id === remote.colorId) || CAR_COLORS[1];
            rv.mesh.userData.applyLivery(cObj, remote.stripeId || 'twin');
          } else {
            rv.isHuman = false;
            rv.peerId = null;
            rv.id = 'ai_' + i;
            rv.name = AI_RIVALS[i].name;
          }
        });
      }

      function beginRaceCountdown(sharedWords) {
        if (Array.isArray(sharedWords) && sharedWords.length > 0) {
          bakedGates.forEach((gd) => {
            if (gd.headTex && gd.headTex !== gateHeadMat.map) gd.headTex.dispose();
            gd.doorTexes.forEach((tx, idx) => { if (tx && tx !== gateDoorMats[idx].map) tx.dispose(); });
          });
          bakedGates = sharedWords.map((w) => createPrebakedGateData(T, w, A));
        }
        if (lobbyModal) lobbyModal.classList.add('hidden');
        if (livModal) livModal.classList.add('hidden');
        pausedForGarage = false;
        countdown = 2.6;
        phase = 'COUNTDOWN';
        announcer.say('countdown', isMultiplayer ? 'ศึกแข่งหลายคนพร้อมแล้ว! สาม... สอง... หนึ่ง!' : 'เตรียมตัวให้พร้อมนะนักซิ่ง! สาม... สอง... หนึ่ง!', 'hype', 6);
      }

      const mpNet = new CTRMultiplayerNet({
        onLobbyUpdate(roster, roomCode, isHost) {
          renderLobbyRoster(roster, roomCode, isHost);
        },
        onRaceStart(msg) {
          isMultiplayer = true;
          applyRosterToRivals(msg.roster || []);
          beginRaceCountdown(msg.words);
        },
        onRemoteLivery(peerId, colorId, stripeId) {
          const rv = rivals.find((r) => r.peerId === peerId);
          if (rv) {
            const cObj = CAR_COLORS.find((c) => c.id === colorId) || CAR_COLORS[1];
            rv.mesh.userData.applyLivery(cObj, stripeId || 'twin');
          }
        },
        onRemoteState(peerId, st) {
          const rv = rivals.find((r) => r.peerId === peerId);
          if (!rv) return;
          rv.targetX = st.x;
          rv.targetY = st.y || 0;
          rv.targetDist = st.dist;
          rv.speed = st.spd || BASE_SPD;
          rv.blueFireTimer = st.bf ? 0.5 : 0;
          rv.spinTimer = st.sp ? 0.5 : 0;
          rv.shieldTimer = st.sh ? 0.5 : 0;
        },
        onHostSnapshot(list) {
          if (mpNet.isHost) return;
          list.forEach((st) => {
            if (st.id === mpNet.myId) return;
            const rv = rivals.find((r) => r.id === st.id);
            if (!rv) return;
            rv.targetX = st.x;
            rv.targetY = st.y || 0;
            rv.targetDist = st.dist;
            rv.speed = st.spd || BASE_SPD;
            rv.blueFireTimer = st.bf ? 0.5 : 0;
            rv.spinTimer = st.sp ? 0.5 : 0;
            rv.shieldTimer = st.sh ? 0.5 : 0;
          });
        },
        onRemoteAttack(atk) {
          if (atk.kind === 'tnt') {
            spawnTnt(atk.x, atk.dist, atk.attackerId, atk.attackerName);
          } else if (atk.kind === 'missile') {
            if (atk.targetId === player.id) {
              fireMissile({ x: atk.x, dist: atk.dist, name: atk.attackerName }, player, false, atk.attackerName);
              announcer.playCrowdStinger('alarm');
              announcer.say('pvp_warn', 'ระวัง! ' + atk.attackerName + ' ยิงจรวดไล่หลังมาแล้ว กดกระโดดเร็ว!', 'urgent', 7);
              ctx.engine.showBanner('🚨 ' + atk.attackerName + ' ยิงจรวดใส่คุณ! กด ⬆️ กระโดด หรือ 🛡️ โล่!', 'bg-rose-600 text-white');
            } else {
              const tgt = rivals.find((r) => r.id === atk.targetId);
              if (tgt) fireMissile({ x: atk.x, dist: atk.dist, name: atk.attackerName }, tgt, true, atk.attackerName);
            }
          }
        },
        onPeerLeft(peerId) {
          const rv = rivals.find((r) => r.peerId === peerId);
          if (rv) {
            ctx.engine.showBanner('👋 ' + rv.name + ' ออกจากห้อง (AI ขับแทนให้ต่อ)', 'bg-slate-800 text-amber-300');
            rv.isHuman = false; rv.peerId = null;
          }
        },
        onHostDisconnected() {
          if (phase === 'RACING') {
            isMultiplayer = false;
            rivals.forEach((r) => { r.isHuman = false; r.peerId = null; });
            ctx.engine.showBanner('⚠️ หัวหน้าห้องหลุดการเชื่อมต่อ — ซิ่งกับ AI ต่อจนจบได้เลย!', 'bg-amber-400 text-slate-950');
          } else if (phase === 'LOBBY') {
            setLobbyStatus('หัวหน้าห้องปิดห้องแล้ว กดสร้างห้องใหม่หรือเข้าห้องอื่นได้เลยครับ', 'text-rose-300');
          }
        },
        onRoomFull() {
          setLobbyStatus('ห้องนี้ครบ 6 คนแล้วครับ!', 'text-rose-300');
        }
      });

      // ==================== HUD + MULTIPLAYER LOBBY MODAL + LIVERY PICKER ====================
      const wrap = document.getElementById('b3dViewportWrap');

      let hudEl = document.getElementById('b3dCtrHudPill');
      if (!hudEl && wrap) {
        hudEl = document.createElement('div');
        hudEl.id = 'b3dCtrHudPill';
        hudEl.className = 'absolute top-[84px] right-2 z-20 pointer-events-none flex flex-col items-end gap-1';
        hudEl.innerHTML =
          '<div class="flex items-center gap-1 pointer-events-auto">' +
            '<button type="button" id="b3dCtrLiveryBtn" class="px-2 py-0.5 rounded-lg bg-amber-400 hover:bg-amber-300 border border-white/50 text-[10px] font-black text-slate-950 shadow">🎨 ลายรถ</button>' +
            '<button type="button" id="b3dCtrVoiceToggle" class="px-2 py-0.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-500 border border-white/30 text-[10px] font-extrabold text-white shadow">🎙️ พากย์: เปิด</button>' +
            '<div id="b3dCtrRankTxt" class="px-2.5 py-0.5 rounded-xl bg-slate-950/90 border border-amber-400 text-xs font-black text-yellow-300 shadow">🥇 อันดับ 1/6</div>' +
          '</div>' +
          '<div id="b3dCtrStatTxt" class="px-2 py-0.5 rounded-lg bg-slate-950/85 border border-cyan-400/50 text-[10px] font-bold text-cyan-200">0 / 15,000m • 0 KM/H</div>' +
          '<div id="b3dCtrWarnPill" class="hidden px-2.5 py-0.5 rounded-lg bg-rose-600/95 border border-yellow-300 text-[10px] font-black text-white animate-pulse">⚠️ เตือน!</div>';
        wrap.appendChild(hudEl);
      }
      if (hudEl) hudEl.classList.remove('hidden');

      // Pre-Race Lobby Modal (rebuilt cleanly so AI Difficulty bar is always present)
      let lobbyModal = document.getElementById('b3dCtrLobbyModal');
      if (lobbyModal) lobbyModal.remove();
      if (wrap) {
        lobbyModal = document.createElement('div');
        lobbyModal.id = 'b3dCtrLobbyModal';
        lobbyModal.className = 'absolute inset-0 z-40 flex items-center justify-center p-2 bg-slate-950/60 backdrop-blur-[2px]';
        lobbyModal.innerHTML = [
          '<div class="w-full max-w-sm rounded-2xl bg-slate-950/95 border-2 border-cyan-400 p-3.5 space-y-2.5 shadow-2xl text-xs max-h-[92%] overflow-y-auto">',
            '<div class="text-center">',
              '<div class="text-base font-black text-yellow-300">🏎️ CTR GT GRAND TOUR 15KM</div>',
              '<div class="text-[11px] text-cyan-200">เลือกซิ่งคนเดียว หรือเปิดห้องแข่งกันสูงสุด 6 เครื่องพร้อมกัน!</div>',
            '</div>',

            '<div class="flex items-center gap-1.5">',
              '<input id="b3dCtrMyName" type="text" maxlength="16" placeholder="ชื่อนักแข่งของคุณ" class="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-600 text-white font-bold text-xs">',
              '<button type="button" id="b3dCtrLobLivery" class="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0">🎨 แต่งรถ</button>',
            '</div>',

            '<div class="rounded-xl bg-slate-900/90 border border-slate-700 p-2 space-y-1.5">',
              '<div class="flex items-center justify-between text-[10px]">',
                '<span class="font-bold text-slate-300">🤖 ระดับความเก่ง AI:</span>',
                '<span id="b3dCtrDiffDesc" class="font-bold text-amber-300">สูสี แซงสนุกพอดีมือ</span>',
              '</div>',
              '<div id="b3dCtrDiffBar" class="grid grid-cols-3 gap-1.5"></div>',
            '</div>',

            '<div id="b3dCtrLobMenu" class="space-y-2">',
              '<button type="button" id="b3dCtrPlaySolo" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm shadow-lg">🏎️ แข่งคนเดียว (ลุย AI 5 คันเลย!)</button>',
              '<div class="border-t border-slate-700/80 pt-2 space-y-2">',
                '<div class="text-[11px] font-black text-amber-300 text-center">👥 โหมดแข่งหลายคน (มือถือ/คอม คนละเครื่อง)</div>',
                '<button type="button" id="b3dCtrHostBtn" class="w-full py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black text-xs shadow">👑 สร้างห้องใหม่ (รับรหัส 4 หลัก)</button>',
                '<div class="flex gap-1.5">',
                  '<input id="b3dCtrCodeInp" type="text" inputmode="numeric" maxlength="4" placeholder="ใส่รหัส 4 หลัก" class="w-32 text-center tracking-widest px-2 py-2 rounded-xl bg-slate-900 border border-cyan-500/60 text-yellow-300 font-black text-sm">',
                  '<button type="button" id="b3dCtrJoinBtn" class="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs">🔗 เข้าร่วมห้องเพื่อน</button>',
                '</div>',
              '</div>',
            '</div>',

            '<div id="b3dCtrLobRoom" class="hidden space-y-2">',
              '<div class="rounded-xl bg-indigo-950/90 border border-amber-400/70 p-2.5 text-center">',
                '<div class="text-[10px] text-cyan-200 font-bold">บอกรหัส 4 หลักนี้ให้เพื่อน/ลูกหลานกดเข้าร่วม:</div>',
                '<div id="b3dCtrRoomCodeDisp" class="text-3xl font-black tracking-[0.25em] text-yellow-300 my-0.5">0000</div>',
                '<div id="b3dCtrRoomSub" class="text-[10px] text-emerald-300 font-bold">รอสมาชิกเข้าห้อง... (ช่องว่างจะเติม AI ให้ครบ 6 คัน)</div>',
              '</div>',
              '<div id="b3dCtrRosterList" class="space-y-1 max-h-32 overflow-y-auto"></div>',
              '<div class="flex gap-1.5">',
                '<button type="button" id="b3dCtrLeaveRoom" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs">← ยกเลิก</button>',
                '<button type="button" id="b3dCtrHostStart" class="hidden flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-black text-sm shadow-lg animate-pulse">🚀 เริ่มแข่งพร้อมกันเลย!</button>',
              '</div>',
            '</div>',

            '<div id="b3dCtrLobStatus" class="hidden text-center text-[11px] font-bold"></div>',
          '</div>'
        ].join('');
        wrap.appendChild(lobbyModal);
      }

      const nameInp = document.getElementById('b3dCtrMyName');
      if (nameInp) nameInp.value = player.name;
      const statusEl = document.getElementById('b3dCtrLobStatus');

      function renderAiDiffButtons() {
        const bar = document.getElementById('b3dCtrDiffBar');
        const desc = document.getElementById('b3dCtrDiffDesc');
        if (!bar) return;
        const cur = getAiDiff();
        if (desc) desc.textContent = cur.desc;
        bar.innerHTML = ['easy', 'normal', 'hard'].map((id) => {
          const d = AI_DIFFS[id];
          const active = id === aiDiffId;
          const activeCls = id === 'easy'
            ? 'bg-emerald-500 border-white text-slate-950 shadow'
            : (id === 'hard' ? 'bg-rose-600 border-yellow-300 text-white shadow' : 'bg-amber-400 border-white text-slate-950 shadow');
          return '<button type="button" data-aidiff="' + id + '" class="py-1.5 rounded-lg border font-black text-xs transition ' +
            (active ? activeCls : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700') + '">' +
            d.label + '</button>';
        }).join('');

        bar.querySelectorAll('[data-aidiff]').forEach((btn) => {
          btn.onclick = () => {
            aiDiffId = btn.dataset.aidiff;
            saveAiDiff(aiDiffId);
            A.playSfx('pickup');
            renderAiDiffButtons();
          };
        });
      }
      renderAiDiffButtons();

      function setLobbyStatus(msg, cls) {
        if (!statusEl) return;
        if (!msg) { statusEl.classList.add('hidden'); return; }
        statusEl.textContent = msg;
        statusEl.className = 'text-center text-[11px] font-bold ' + (cls || 'text-cyan-300');
        statusEl.classList.remove('hidden');
      }

      function renderLobbyRoster(roster, code, isHost) {
        document.getElementById('b3dCtrLobMenu').classList.add('hidden');
        document.getElementById('b3dCtrLobRoom').classList.remove('hidden');
        document.getElementById('b3dCtrRoomCodeDisp').textContent = code;
        document.getElementById('b3dCtrRoomSub').textContent = isHost
          ? ('ออนไลน์ในห้อง ' + roster.length + '/6 คน — กดเริ่มแข่งได้ทุกเมื่อ!')
          : ('เชื่อมต่อห้อง ' + code + ' แล้ว (' + roster.length + '/6 คน) • รอหัวหน้าห้องกดเริ่ม...');
        const startBtn = document.getElementById('b3dCtrHostStart');
        if (startBtn) startBtn.classList.toggle('hidden', !isHost);

        const listEl = document.getElementById('b3dCtrRosterList');
        if (listEl) {
          listEl.innerHTML = roster.map((r, i) => {
            const cObj = CAR_COLORS.find((c) => c.id === r.colorId) || CAR_COLORS[0];
            const sObj = STRIPE_STYLES.find((s) => s.id === r.stripeId) || STRIPE_STYLES[0];
            return '<div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                '<span class="w-3 h-3 rounded-full border border-white/60 shrink-0" style="background:' + cObj.hex + '"></span>' +
                '<span class="font-extrabold text-white truncate">' + (r.isHost ? '👑 ' : '👤 ') + r.name + '</span>' +
              '</div>' +
              '<span class="text-[10px] text-amber-300 shrink-0">' + sObj.label.split(' ')[0] + ' ช่อง ' + (i + 1) + '</span>' +
            '</div>';
          }).join('');
        }
        applyRosterToRivals(roster);
      }

      document.getElementById('b3dCtrPlaySolo').onclick = () => {
        player.name = (nameInp && nameInp.value.trim()) || player.name;
        isMultiplayer = false;
        mpNet.close();
        beginRaceCountdown(null);
      };

      document.getElementById('b3dCtrHostBtn').onclick = async () => {
        player.name = (nameInp && nameInp.value.trim()) || player.name;
        setLobbyStatus('⏳ กำลังสร้างห้องออนไลน์...', 'text-cyan-300');
        try {
          await mpNet.hostRoom({ name: player.name, colorId: liveryState.colorId, stripeId: liveryState.stripeId });
          setLobbyStatus('', '');
          A.playSfx('pickup');
        } catch (err) {
          setLobbyStatus('❌ ' + err.message, 'text-rose-300');
        }
      };

      document.getElementById('b3dCtrJoinBtn').onclick = async () => {
        player.name = (nameInp && nameInp.value.trim()) || player.name;
        const code = (document.getElementById('b3dCtrCodeInp').value || '').trim();
        setLobbyStatus('⏳ กำลังเชื่อมต่อห้อง ' + code + '...', 'text-cyan-300');
        try {
          await mpNet.joinRoom(code, { name: player.name, colorId: liveryState.colorId, stripeId: liveryState.stripeId });
          setLobbyStatus('✅ เข้าห้อง ' + code + ' สำเร็จ! รอหัวหน้าห้องกดเริ่ม...', 'text-emerald-300');
          A.playSfx('pickup');
        } catch (err) {
          setLobbyStatus('❌ ' + err.message, 'text-rose-300');
        }
      };

      document.getElementById('b3dCtrLeaveRoom').onclick = () => {
        mpNet.close();
        document.getElementById('b3dCtrLobRoom').classList.add('hidden');
        document.getElementById('b3dCtrLobMenu').classList.remove('hidden');
        setLobbyStatus('', '');
      };

      document.getElementById('b3dCtrHostStart').onclick = () => {
        mpNet.startMultiplayerRace(pickedWords);
      };

      // Custom Racing Stripes & Color Picker Drawer
      let livModal = document.getElementById('b3dCtrLiveryModal');
      if (!livModal && wrap) {
        livModal = document.createElement('div');
        livModal.id = 'b3dCtrLiveryModal';
        livModal.className = 'hidden absolute top-[122px] right-2 z-50 w-[265px] rounded-2xl bg-slate-950/95 border-2 border-amber-400 p-3 space-y-2.5 shadow-2xl text-xs';
        livModal.innerHTML =
          '<div class="flex items-center justify-between">' +
            '<span class="font-black text-amber-300">🎨 แต่งสี & ลายแถบซิ่ง GT</span>' +
            '<button type="button" id="b3dCtrLivDone" class="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px]">✅ ตกลง!</button>' +
          '</div>' +
          '<div><div class="text-[10px] text-slate-300 font-bold mb-1">สีตัวรถ (6 สี):</div><div id="b3dCtrColorGrid" class="grid grid-cols-3 gap-1"></div></div>' +
          '<div><div class="text-[10px] text-slate-300 font-bold mb-1">ลายแถบซิ่ง (5 สไตล์):</div><div id="b3dCtrStripeGrid" class="space-y-1"></div></div>';
        wrap.appendChild(livModal);
      }
      if (livModal) livModal.classList.add('hidden');

      function renderLiveryPickerUi() {
        const cg = document.getElementById('b3dCtrColorGrid');
        const sg = document.getElementById('b3dCtrStripeGrid');
        if (!cg || !sg) return;
        cg.innerHTML = CAR_COLORS.map((c) =>
          '<button type="button" data-cid="' + c.id + '" class="py-1 px-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 ' +
            (liveryState.colorId === c.id ? 'border-white bg-slate-700 text-yellow-300' : 'border-slate-700 bg-slate-900 text-slate-200') + '">' +
            '<span class="w-3 h-3 rounded-full shrink-0 border border-white/50" style="background:' + c.hex + '"></span>' +
            '<span class="truncate">' + c.label + '</span></button>'
        ).join('');
        sg.innerHTML = STRIPE_STYLES.map((s) =>
          '<button type="button" data-sid="' + s.id + '" class="w-full text-left py-1.5 px-2 rounded-lg border text-[11px] font-bold ' +
            (liveryState.stripeId === s.id ? 'border-amber-300 bg-indigo-700 text-white' : 'border-slate-700 bg-slate-900 text-slate-300') + '">' + s.label + '</button>'
        ).join('');

        const applyChoice = () => {
          const cObj = CAR_COLORS.find((x) => x.id === liveryState.colorId) || CAR_COLORS[0];
          playerKart.userData.applyLivery(cObj, liveryState.stripeId);
          saveLivery(liveryState);
          mpNet.sendLivery(liveryState.colorId, liveryState.stripeId);
          A.playSfx('pickup');
          renderLiveryPickerUi();
        };
        cg.querySelectorAll('[data-cid]').forEach((b) => { b.onclick = () => { liveryState.colorId = b.dataset.cid; applyChoice(); }; });
        sg.querySelectorAll('[data-sid]').forEach((b) => { b.onclick = () => { liveryState.stripeId = b.dataset.sid; applyChoice(); }; });
      }

      const openLiveryToggle = () => {
        pausedForGarage = !pausedForGarage;
        if (livModal) livModal.classList.toggle('hidden', !pausedForGarage);
        if (pausedForGarage) renderLiveryPickerUi();
      };
      const livBtn = document.getElementById('b3dCtrLiveryBtn');
      const lobLivBtn = document.getElementById('b3dCtrLobLivery');
      const livDone = document.getElementById('b3dCtrLivDone');
      if (livBtn) livBtn.onclick = openLiveryToggle;
      if (lobLivBtn) lobLivBtn.onclick = openLiveryToggle;
      if (livDone) livDone.onclick = () => { pausedForGarage = false; if (livModal) livModal.classList.add('hidden'); };

      const vtBtn = document.getElementById('b3dCtrVoiceToggle');
      if (vtBtn) {
        vtBtn.textContent = '🎙️ พากย์: เปิด';
        vtBtn.onclick = () => {
          announcer.enabled = !announcer.enabled;
          if (!announcer.enabled) announcer.stop();
          vtBtn.textContent = announcer.enabled ? '🎙️ พากย์: เปิด' : '🔇 พากย์: ปิด';
        };
      }

      // Dedicated English Focus Card (top-[128px] — clear of banners!)
      let engCard = document.getElementById('b3dCtrEngCard');
      if (!engCard && wrap) {
        engCard = document.createElement('div');
        engCard.id = 'b3dCtrEngCard';
        engCard.className = 'hidden absolute top-[128px] left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[90%] max-w-md rounded-2xl bg-slate-950/92 border-2 border-yellow-300 p-2 text-center shadow-2xl space-y-1';
        engCard.innerHTML =
          '<div class="text-[10px] font-extrabold text-cyan-300">🐢 ENGLISH FOCUS — โยกเข้าช่องคำแปลที่ถูกเพื่อรับ 🔵 BLUE FIRE!</div>' +
          '<div id="b3dCtrEngWord" class="text-lg sm:text-xl font-black text-yellow-300 tracking-wide">WORD</div>' +
          '<div id="b3dCtrEngOpts" class="grid grid-cols-3 gap-1 text-[10px] sm:text-xs font-extrabold">' +
            '<div id="b3dCtrOpt0" class="py-1 px-1 rounded-lg border"><div class="text-[9px] opacity-80">⬅️ ซ้าย</div><div class="truncate"></div></div>' +
            '<div id="b3dCtrOpt1" class="py-1 px-1 rounded-lg border"><div class="text-[9px] opacity-80">⬆️ กลาง</div><div class="truncate"></div></div>' +
            '<div id="b3dCtrOpt2" class="py-1 px-1 rounded-lg border"><div class="text-[9px] opacity-80">➡️ ขวา</div><div class="truncate"></div></div>' +
          '</div>';
        wrap.appendChild(engCard);
      } else if (engCard) {
        engCard.classList.remove('top-[88px]');
        engCard.classList.add('top-[128px]', 'hidden');
      }

      const optEls = [0, 1, 2].map((i) => document.getElementById('b3dCtrOpt' + i));
      let lastHighlightedDoor = -1;
      function openEngFocusCard(gateData) {
        if (!engCard) return;
        if (!gateData) { engCard.classList.add('hidden'); lastHighlightedDoor = -1; return; }
        engCard.classList.remove('hidden');
        document.getElementById('b3dCtrEngWord').textContent = '📘 ' + String(gateData.q.word || '').toUpperCase();
        for (let i = 0; i < 3; i++) if (optEls[i]) optEls[i].lastElementChild.textContent = gateData.opts[i] || '';
        lastHighlightedDoor = -1;
        highlightEngDoor(1);
      }
      function highlightEngDoor(doorIdx) {
        if (doorIdx === lastHighlightedDoor) return;
        lastHighlightedDoor = doorIdx;
        for (let i = 0; i < 3; i++) {
          if (!optEls[i]) continue;
          optEls[i].className = 'py-1 px-1 rounded-lg border transition ' +
            (i === doorIdx ? 'bg-yellow-400 border-white text-slate-950 scale-105' : 'bg-slate-900 border-slate-600 text-white');
        }
      }

      if (ctx.engine.avatar) ctx.engine.avatar.position.set(0, 0.28, 0);

      return {
        id: 'ctr',
        isHub: false,
        scene,
        bounds: { minX: -60, maxX: 60, minZ: -60, maxZ: 60 },
        spawn: { x: 0, y: 0.28, z: 0, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 99,

        getSurfaceY() { return 0.28; },

        getMissionInfo() {
          if (phase === 'LOBBY') {
            return {
              tag: '👥 CTR MULTIPLAYER LOBBY',
              text: 'เลือกระดับ AI (ง่าย/กลาง/โหด) แล้วซิ่งคนเดียว หรือสร้าง/เข้าร่วมห้อง 4 หลัก สูงสุด 6 คน!',
              speak: 'Choose solo or multiplayer room to start racing!'
            };
          }
          if (activeGate) {
            return {
              tag: '🐢 ENGLISH FOCUS • โหมดสโลว์โมชัน',
              text: 'คำว่า "' + activeGate.q.word.toUpperCase() + '" แปลว่าอะไร? โยกเข้าช่อง ซ้าย / กลาง / ขวา!',
              speak: activeGate.q.word
            };
          }
          return {
            tag: biome.icon + (isMultiplayer ? ' ศึกออนไลน์ 6 คัน — ' : ' GT GRAND TOUR 15KM — ') + biome.th.toUpperCase(),
            text: 'AI: ' + getAiDiff().label + ' • กด 🎨 ลายรถ แต่งแถบซิ่ง • เข้า ⚡ ทางลัด • เก็บกล่อง ? ยิงจรวด!',
            speak: 'Race fifteen kilometers through five scenic worlds!'
          };
        },

        update(rawDt, eng) {
          if (phase === 'FINISHED') return;
          smoothDt += (Math.min(0.035, Math.max(0.008, rawDt)) - smoothDt) * 0.25;
          const dt = smoothDt;
          elapsed += dt;
          eng.camYaw = 0;

          if (phase === 'LOBBY' || (pausedForGarage && !isMultiplayer)) {
            eng.avatar.position.x = 0; eng.avatar.position.z = 0;
            playerKart.position.set(player.x, 0, 0);
            playerKart.rotation.y += dt * 0.65;
            rivals.forEach((rv) => {
              const dz = rv.dist - player.dist;
              const off = projectTrackOffset(player.dist, dz);
              rv.mesh.position.set(off.x + rv.x, off.y, -dz);
            });
            eng.camera.position.set(player.x, 4.4, 9.6);
            eng.camera.lookAt(player.x, 1.0, -2);
            return;
          }

          padTex.offset.y = (padTex.offset.y - dt * 1.8) % 1;
          shortcutTex.offset.y = (shortcutTex.offset.y - dt * 2.2) % 1;

          // 1. Snappy Steering
          const moveRef = (eng.boostTimer > 0 ? 23.56 : 15.5) * Math.max(0.005, rawDt);
          const rawSteer = eng.avatar.position.x / moveRef;
          const steerAxis = Math.max(-1, Math.min(1, rawSteer * 1.48));
          eng.avatar.position.x = 0; eng.avatar.position.z = 0;

          // 2. Starting Countdown
          if (phase === 'COUNTDOWN') {
            playerKart.rotation.y = 0;
            countdown -= dt;
            if (countdown <= 0) {
              phase = 'RACING';
              A.playSfx('boost');
              announcer.playCrowdStinger('fanfare');
              announcer.say('go', isMultiplayer ? 'ไปเลยยยย! ศึกแข่งหลายคนเริ่มแล้ว ใครจะเข้าเส้นชัยคนแรก!' : 'ไปเลยยยย! ซิ่งให้สุดเลยนักซิ่งตัวน้อย!', 'hype', 7);
              eng.showBanner('🚦 GO!! ศึก GT 6 เลน 15,000m (' + getAiDiff().label + ') เริ่มแล้ว!!', 'bg-emerald-400 text-slate-950');
            }
          }

          const started = phase === 'RACING';

          // 3. Biome Swap
          const nextBi = Math.min(4, Math.floor((player.dist / TRACK_LEN) * 5));
          if (nextBi !== biomeIdx) {
            applyBiome(nextBi);
            A.playSfx('portal');
            announcer.playCrowdStinger('fanfare');
            announcer.say('biome_' + biome.id, biome.announcerLine, 'wow', 6);
            eng.showBanner(biome.icon + ' เข้าสู่ ' + biome.name + ' (' + biome.th + ')!', 'bg-indigo-500 text-white');
            eng.refreshMissionHud();
          }

          if (biome.waterMode) oceanTex.offset.y = (oceanTex.offset.y - dt * 0.12) % 1;
          if (biome.lavaMode) {
            lavaTex.offset.y = (lavaTex.offset.y - dt * 0.22) % 1;
            lightningTimer -= dt;
            if (lightningTimer <= 0) { lightningTimer = 3.6 + Math.random() * 4; hemi.intensity = 2.1; }
            else hemi.intensity += (1.05 - hemi.intensity) * Math.min(1, dt * 8);
          }

          // 4. Player Speed & Controls
          if (player.blueFireTimer > 0) player.blueFireTimer = Math.max(0, player.blueFireTimer - dt);
          if (player.nitroTimer > 0) player.nitroTimer = Math.max(0, player.nitroTimer - dt);
          if (player.spinTimer > 0) player.spinTimer = Math.max(0, player.spinTimer - dt);
          if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
          if (player.shortcutTimer > 0) player.shortcutTimer = Math.max(0, player.shortcutTimer - dt);
          if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

          const boostPressed = eng.boostTimer > 2.4;
          if (started && boostPressed && !player.wasBoostBtn) {
            player.blueFireTimer = Math.max(player.blueFireTimer, 2.8);
            shakeTimer = 0.18;
            triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x7dd3fc);
            announcer.say('bluefire', ['โอ้โห! บลูไฟร์พุ่งแรงสุดๆ แซงให้หมดเลย!', 'แรงทะลุมิติ! เร็วสุดยอดไปเลย!'], 'hype', 4);
            eng.showBanner('🔵 BLUE FIRE TURBO!!', 'bg-cyan-400 text-slate-950');
          }
          player.wasBoostBtn = boostPressed;

          const inEngFocus = Boolean(activeGate && (activeGate.dist - player.dist) < 155);
          let tgtSpd = 0;
          if (started) {
            tgtSpd = player.baseSpeed;
            if (inEngFocus) tgtSpd *= 0.38;
            else if (player.shortcutTimer > 0) tgtSpd *= 1.56;
            else if (player.spinTimer > 0) tgtSpd *= 0.48;
            else if (player.blueFireTimer > 0) tgtSpd *= 1.44;
            else if (player.nitroTimer > 0) tgtSpd *= 1.22;
          }
          player.speed += (tgtSpd - player.speed) * Math.min(1, dt * 5.0);
          player.dist += player.speed * dt;

          const curK = getCurvature(player.dist);
          if (started) {
            const steerTargetVx = steerAxis * 29.0;
            player.vx += (steerTargetVx - player.vx) * Math.min(1, dt * 14);
            const curvePull = (inEngFocus || player.shortcutTimer > 0) ? 0 : (-curK * player.speed * 11.5);
            player.x += (player.vx + curvePull) * dt;
            const maxX = player.shortcutTimer > 0 ? (TRACK_HALF_W + 2.6) : (TRACK_HALF_W - 1.35);
            player.x = Math.max(-maxX, Math.min(maxX, player.x));
          }

          if (started && !inEngFocus && Math.abs(steerAxis) > 0.65 && eng.onGround && player.spinTimer <= 0) {
            player.steerDir = steerAxis > 0 ? 1 : -1;
            player.steerHoldTimer += dt;
            if (player.steerHoldTimer > 0.32 && Math.random() < 0.42) {
              emitSparks(player.x - player.steerDir * 1.1, 0.3, 1.9, player.steerHoldTimer > 0.8 ? 0x22d3ee : 0xfacc15, 2);
            }
          } else {
            if (player.steerHoldTimer >= 0.72) {
              player.nitroTimer = Math.max(player.nitroTimer, 1.7); A.playSfx('boost');
              announcer.say('drift', ['ดริฟต์สวยมาก! พุ่งแซงไปเลย!', 'โอ้โห โค้งนี้ดริฟต์อย่างเท่!'], 'cheer', 2);
              eng.showBanner('🌀 DRIFT EXIT BOOST!!', 'bg-amber-400 text-slate-950');
            }
            player.steerHoldTimer = 0;
          }

          const jumpH = Math.max(0, eng.physY - 0.28) + (player.shortcutTimer > 0 ? 1.8 : 0);
          if (wasAirborne && jumpH <= 0.1 && started) {
            player.nitroTimer = Math.max(player.nitroTimer, 1.3);
            shakeTimer = 0.14; emitSparks(player.x, 0.4, 1.5, 0xfacc15, 6); A.playSfx('pickup');
          }
          wasAirborne = jumpH > 1.8;

          // 5. Network Sync (15Hz WebRTC State Broadcast)
          if (isMultiplayer && mpNet.connected && started) {
            netSyncAccum += dt;
            if (netSyncAccum >= 0.066) {
              netSyncAccum = 0;
              if (mpNet.isHost) {
                const list = allRacers.map((r) => ({
                  id: r.id,
                  x: Math.round(r.x * 10) / 10,
                  y: Math.round((r.isPlayer ? jumpH : r.y) * 10) / 10,
                  dist: Math.round(r.dist * 10) / 10,
                  spd: Math.round(r.speed),
                  bf: r.blueFireTimer > 0 ? 1 : 0,
                  sp: r.spinTimer > 0 ? 1 : 0,
                  sh: r.shieldTimer > 0 ? 1 : 0
                }));
                mpNet.broadcast({ t: 'snap', list });
              } else {
                mpNet.sendToHost({
                  t: 'st',
                  x: Math.round(player.x * 10) / 10,
                  y: Math.round(jumpH * 10) / 10,
                  dist: Math.round(player.dist * 10) / 10,
                  spd: Math.round(player.speed),
                  bf: player.blueFireTimer > 0 ? 1 : 0,
                  sp: player.spinTimer > 0 ? 1 : 0,
                  sh: player.shieldTimer > 0 ? 1 : 0
                });
              }
            }
          }

          // 6. Update Curved Highway & Landmarks
          highway.updateCurve(player.dist);
          const activeLm = biomeLandmarkSets[biomeIdx].items;
          for (let i = 0; i < activeLm.length; i++) {
            const lm = activeLm[i];
            let rel = (lm.baseDist - (player.dist % 252));
            if (rel < -18) rel += 252;
            const off = projectTrackOffset(player.dist, rel);
            lm.mesh.position.set(off.x + lm.side * lm.offsetOut, off.y, -rel);
            if (lm.spinObj) lm.spinObj.rotation.z += dt * 1.5;
            if (lm.floatObj) lm.floatObj.position.y = 14 + Math.sin(elapsed * 1.5 + lm.phase) * 2.0;
            if (lm.flameObj) lm.flameObj.scale.set(1, 0.84 + Math.sin(elapsed * 16 + lm.phase) * 0.22, 1);
          }

          // 7. Player Car & Companion Pet
          playerKart.position.set(player.x, jumpH, 0);
          if (player.spinTimer > 0) playerKart.rotation.y += dt * 13;
          else {
            const tgtYaw = player.steerHoldTimer > 0.28 ? (-player.steerDir * 0.24) : (-player.vx * 0.0085);
            playerKart.rotation.y += (tgtYaw - playerKart.rotation.y) * Math.min(1, dt * 11);
          }
          playerKart.rotation.x = jumpH > 0.15 ? Math.max(-0.28, Math.min(0.32, eng.vy * 0.018)) : 0;

          const u = playerKart.userData;
          u.rig.rotation.z = -player.vx * 0.0055;
          u.frontWheels.forEach((fw) => { fw.rotation.y = Math.max(-0.38, Math.min(0.38, -steerAxis * 0.34)); });
          u.wheels.forEach((w) => { w.rotation.x -= dt * (player.speed * 0.20); });

          const flamesOn = player.blueFireTimer > 0 || player.nitroTimer > 0 || player.shortcutTimer > 0 || player.steerHoldTimer > 0.32;
          u.flameOuterMat.color.setHex((player.blueFireTimer > 0 || player.shortcutTimer > 0) ? 0x22d3ee : (player.nitroTimer > 0 ? 0xfde047 : 0xf97316));
          u.flames.forEach((fl) => { fl.visible = flamesOn; if (flamesOn) fl.scale.set(player.blueFireTimer > 0 ? 1.4 : 1, 0.85 + Math.random() * 0.8, player.blueFireTimer > 0 ? 1.4 : 1); });
          u.shieldDome.visible = player.shieldTimer > 0 || player.shortcutTimer > 0;
          if (u.shieldDome.visible) u.shieldDome.rotation.y += dt * 3;

          if (eng.pet) { eng.pet.position.set(player.x - 3.6, jumpH + 2.4 + Math.sin(elapsed * 5) * 0.3, 0.8); eng.pet.rotation.y = Math.PI; }

          // 8. Spawn Pooled Track Props
          const nearGateSpawn = (d) => activeGate && Math.abs(d - activeGate.dist) < 85;
          if (started && player.dist >= nextPadDist && player.dist < TRACK_LEN - 220) {
            nextPadDist += 165 + Math.random() * 50;
            const slot = padPool.find((p) => !p.active), spD = player.dist + 185;
            if (slot && !nearGateSpawn(spD)) { slot.active = true; slot.x = LANE_X[Math.floor(Math.random() * 6)]; slot.dist = spD; slot.hitBy.clear(); slot.mesh.visible = true; }
          }
          if (started && player.dist >= nextRampDist && player.dist < TRACK_LEN - 260) {
            nextRampDist += 280 + Math.random() * 90;
            const slot = rampPool.find((r) => !r.active), spD = player.dist + 190;
            if (slot && !nearGateSpawn(spD)) { slot.active = true; slot.x = LANE_X[1 + Math.floor(Math.random() * 4)]; slot.dist = spD; slot.hitBy.clear(); slot.mesh.visible = true; }
          }
          if (started && player.dist >= nextShortcutDist && player.dist < TRACK_LEN - 340) {
            nextShortcutDist += 920;
            const slot = shortcutPool.find((s) => !s.active), spD = player.dist + 200;
            if (slot && !nearGateSpawn(spD)) {
              const side = getCurvature(spD) >= 0 ? 1 : -1;
              slot.active = true; slot.side = side; slot.x = side * (TRACK_HALF_W - 2.4); slot.dist = spD; slot.hitBy.clear(); slot.mesh.visible = true;
            }
          }
          if (started && player.dist >= nextCrateDist && player.dist < TRACK_LEN - 220) {
            nextCrateDist += 225;
            const spD = player.dist + 175;
            if (!nearGateSpawn(spD)) {
              [0, 2, 4].forEach((off) => {
                const slot = cratePool.find((c) => !c.active);
                if (slot) { slot.active = true; slot.x = LANE_X[off + (Math.random() < 0.5 ? 0 : 1)]; slot.dist = spD; slot.mesh.visible = true; }
              });
            }
          }

          // 9. Update 5 Rivals (Remote Real Players + Difficulty-Scaled AI)
          const isGuestClient = isMultiplayer && !mpNet.isHost;
          rivals.forEach((rv) => {
            if (rv.isHuman || isGuestClient) {
              if (started) {
                rv.x += (rv.targetX - rv.x) * Math.min(1, dt * 11);
                rv.y += (rv.targetY - rv.y) * Math.min(1, dt * 11);
                const predicted = rv.dist + rv.speed * dt;
                rv.dist = predicted + (rv.targetDist - predicted) * Math.min(1, dt * 9);
              }
            } else {
              // Local / Host AI Driver Logic (scales with selected AI difficulty!)
              const df = getAiDiff();
              if (rv.blueFireTimer > 0) rv.blueFireTimer = Math.max(0, rv.blueFireTimer - dt);
              if (rv.spinTimer > 0) rv.spinTimer = Math.max(0, rv.spinTimer - dt);
              if (started) {
                rv.decisionCd -= dt; rv.attackCd -= dt;
                if (rv.decisionCd <= 0) {
                  rv.decisionCd = 0.45 + Math.random() * 0.45;
                  const smartRate = Math.min(0.92, rv.smart * df.smartMult);
                  const tntNear = tntPool.find((t) => t.active && Math.abs(t.x - rv.x) < 2.8 && t.dist > rv.dist && t.dist - rv.dist < 38);
                  const scNear = shortcutPool.find((s) => s.active && s.dist > rv.dist && s.dist - rv.dist < 85);
                  const padNear = padPool.find((tp) => tp.active && tp.dist > rv.dist && tp.dist - rv.dist < 60);
                  if (tntNear) rv.targetX = Math.max(-10.8, Math.min(10.8, rv.x + (rv.x > 0 ? -4.8 : 4.8)));
                  else if (activeGate && activeGate.dist > rv.dist && activeGate.dist - rv.dist < 90) {
                    const door = Math.random() < smartRate ? activeGate.correctDoor : Math.floor(Math.random() * 3);
                    rv.targetX = [-8.9, 0, 8.9][door] + (Math.random() - 0.5) * 2.8;
                  } else if (scNear && Math.random() < smartRate) rv.targetX = scNear.x;
                  else if (padNear) rv.targetX = padNear.x;
                  else if (Math.random() < 0.35) rv.targetX = LANE_X[Math.floor(Math.random() * 6)];
                }

                if (!inEngFocus && rv.attackCd <= 0 && rv.spinTimer <= 0) {
                  rv.attackCd = df.atkCd + Math.random() * 10;
                  const agg = rv.aggro * df.aggroMult;
                  if (rv.dist > player.dist + 18 && rv.dist < player.dist + 55 && Math.random() < agg) {
                    spawnTnt(rv.x, rv.dist - 5, rv.id, rv.name);
                  } else if (rv.dist < player.dist - 14 && rv.dist > player.dist - 62 && Math.random() < agg * df.missileRate) {
                    fireMissile(rv, player, false, rv.name);
                    announcer.playCrowdStinger('alarm');
                    announcer.say('warn_missile', ['ระวัง! มีจรวดไล่หลัง รีบกดกระโดดเลย!', 'อันตราย! คู่แข่งยิงจรวดมาแล้ว กดกระโดดหลบเร็ว!'], 'urgent', 6);
                    eng.showBanner('⚠️ ' + rv.name + ' ยิงจรวดไล่หลัง! กด ⬆️ กระโดด หรือ 🛡️ โล่!', 'bg-rose-600 text-white');
                  }
                }

                const gap = rv.dist - player.dist;
                const rubber = isMultiplayer ? df.mpPace : (gap > 55 ? df.rubAhead : (gap < -65 ? df.rubBehind : df.rubMid));
                let aiTgt = rv.baseSpeed * df.speedMult * rubber * (!isMultiplayer && inEngFocus ? 0.40 : 1.0);
                if (rv.spinTimer > 0) aiTgt *= 0.32;
                else if (rv.blueFireTimer > 0) aiTgt *= df.boostMult;

                rv.speed += (aiTgt - rv.speed) * Math.min(1, dt * 5.0);
                rv.dist += rv.speed * dt;
                rv.x += (rv.targetX - rv.x) * Math.min(1, dt * 5.8);
                rv.vy -= 34 * dt; rv.y = Math.max(0, rv.y + rv.vy * dt);
                if (rv.y === 0) { rv.vy = 0; rv.flipVel = 0; }
              }
            }

            const dz = rv.dist - player.dist;
            rv.mesh.visible = dz > -24 && dz < 215;
            if (rv.mesh.visible) {
              const off = projectTrackOffset(player.dist, dz);
              rv.mesh.position.set(off.x + rv.x, off.y + rv.y, -dz);
              if (rv.spinTimer > 0) { rv.mesh.rotation.y += dt * 15; rv.mesh.rotation.x += (rv.flipVel || 0) * dt; }
              else { rv.mesh.rotation.y = -(rv.targetX - rv.x) * 0.05; rv.mesh.rotation.x = 0; }
              rv.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 14; });
              rv.mesh.userData.flameOuterMat.color.setHex(rv.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
              rv.mesh.userData.flames.forEach((fl) => { fl.visible = rv.blueFireTimer > 0 || rv.speed > BASE_SPD * 1.04; });
              rv.mesh.userData.shieldDome.visible = rv.shieldTimer > 0;
            }
          });

          // 10. Collisions (Pads, Ramps, Shortcuts, Crates, TNT, Missiles)
          padPool.forEach((tp) => {
            if (!tp.active) return;
            const dz = tp.dist - player.dist;
            if (dz < -22) { tp.active = false; tp.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            tp.mesh.position.set(off.x + tp.x, off.y + 0.02, -dz);
            allRacers.forEach((r) => {
              if (tp.hitBy.has(r.id) || (r.isPlayer ? jumpH : r.y) > 1.5) return;
              if (Math.abs(r.dist - tp.dist) < 5.6 && Math.abs(r.x - tp.x) < 3.1) {
                tp.hitBy.add(r.id);
                if (!r.isHuman || r.isPlayer) r.blueFireTimer = Math.max(r.blueFireTimer, 2.8);
                if (r.isPlayer) {
                  score += 60; shakeTimer = 0.16; triggerBlast3D(r.x, r.dist, 0x22d3ee, 0x7dd3fc); A.playSfx('boost');
                  announcer.say('pad', ['พุ่งแรงมาก! เหยียบแท่นเทอร์โบแล้ว!', 'ฟิ้ววว! เร็วปรื๊ดเลย!'], 'hype', 3);
                  eng.showBanner('⚡ TURBO PAD → BLUE FIRE!! (+60)', 'bg-cyan-400 text-slate-950');
                }
              }
            });
          });

          rampPool.forEach((rm) => {
            if (!rm.active) return;
            const dz = rm.dist - player.dist;
            if (dz < -26) { rm.active = false; rm.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            rm.mesh.position.set(off.x + rm.x, off.y, -dz);
            allRacers.forEach((r) => {
              if (rm.hitBy.has(r.id) || (r.isPlayer ? jumpH : r.y) > 2.0) return;
              if (Math.abs(r.dist - rm.dist) < 6.0 && Math.abs(r.x - rm.x) < 3.8) {
                rm.hitBy.add(r.id);
                if (r.isPlayer) {
                  eng.vy = 22.5; eng.onGround = false; score += 75;
                  emitSparks(r.x, 1.0, 0, 0x22d3ee, 7); A.playSfx('jump');
                  announcer.say('jump', ['วู้ฮู้! เหินฟ้าไปแล้ว สุดยอดมาก!', 'กระโดดสูงปรี๊ดเลย เก่งจัง!'], 'hype', 3);
                  eng.showBanner('🚀 MEGA JUMP!! เหินฟ้า!! (+75)', 'bg-sky-400 text-slate-950');
                } else if (!r.isHuman) { r.vy = 20; }
              }
            });
          });

          shortcutPool.forEach((sc) => {
            if (!sc.active) return;
            const dz = sc.dist - player.dist;
            if (dz < -26) { sc.active = false; sc.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            sc.mesh.position.set(off.x + sc.x, off.y + 0.05, -dz);
            allRacers.forEach((r) => {
              if (sc.hitBy.has(r.id)) return;
              if (Math.abs(r.dist - sc.dist) < 7.5 && Math.abs(r.x - sc.x) < 3.6) {
                sc.hitBy.add(r.id);
                if (r.isPlayer) {
                  player.shortcutTimer = 3.2; player.blueFireTimer = Math.max(player.blueFireTimer, 3.2);
                  score += 180; shakeTimer = 0.22; triggerBlast3D(r.x, r.dist, 0xfacc15, 0x22d3ee); A.playSfx('hatch');
                  announcer.playCrowdStinger('fanfare');
                  announcer.say('shortcut', 'เจ๋งสุดๆ! เจอทางลัดลับแล้ว พุ่งแซงคู่แข่งไปเลย!', 'hype', 6);
                  eng.showBanner('⚡ SHORTCUT!! เข้าทางลัดลับ พุ่งทะยานแซง!! (+180)', 'bg-yellow-300 text-slate-950');
                } else if (!r.isHuman) {
                  const df = getAiDiff();
                  r.blueFireTimer = Math.max(r.blueFireTimer, df.scBoost);
                  r.dist += df.scDist;
                }
              }
            });
          });

          cratePool.forEach((cr) => {
            if (!cr.active) return;
            const dz = cr.dist - player.dist;
            if (dz < -20) { cr.active = false; cr.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            cr.mesh.position.set(off.x + cr.x, off.y + 1.55 + Math.sin(elapsed * 5) * 0.22, -dz);
            cr.mesh.rotation.y += dt * 2.2;
            if (cr.mesh.userData.ring) cr.mesh.userData.ring.rotation.z -= dt * 4.5;
            if (jumpH < 2.8 && Math.abs(dz) < 4.8 && Math.abs(cr.x - player.x) < 2.8) {
              cr.active = false; cr.mesh.visible = false; score += 45;
              emitSparks(cr.x, 1.4, 0, 0xfacc15, 6);
              if (!player.heldItem) rollItem(eng);
              else { player.nitroTimer = Math.max(player.nitroTimer, 1.5); A.playSfx('pickup'); }
            }
          });

          const blinkOn = Math.floor(elapsed * 8) % 2 === 0;
          tntPool.forEach((t) => {
            if (!t.active) return;
            const dz = t.dist - player.dist;
            if (dz < -24) { t.active = false; t.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            t.mesh.position.set(off.x + t.x, off.y, -dz);
            if (t.mesh.userData.ledMat) t.mesh.userData.ledMat.color.setHex(blinkOn ? 0xff1111 : 0x550000);

            allRacers.forEach((r) => {
              if (!t.active || r.id === t.ownerId) return;
              if (r.isPlayer && (inEngFocus || jumpH > 1.8)) return;
              if (Math.abs(r.dist - t.dist) < 4.5 && Math.abs(r.x - t.x) < 2.6) {
                t.active = false; t.mesh.visible = false;
                triggerBlast3D(t.x, t.dist, 0xf97316, 0xef4444);
                emitSparks(off.x + t.x, off.y + 1.6, -dz, 0xf97316, 8);
                announcer.playCrowdStinger('boom');
                if (r.shieldTimer > 0 || r.blueFireTimer > 0) {
                  if (r.isPlayer) { announcer.say('block_tnt', 'เกราะสุดแกร่ง! ชนทีเอ็นทีแตกกระจายเลย!', 'cheer', 4); eng.showBanner('🛡️ เกราะ/Blue Fire ชน TNT แตกกระจาย!', 'bg-sky-400 text-slate-950'); }
                } else {
                  r.spinTimer = r.isPlayer ? 0.75 : 2.1;
                  if (r.isPlayer) {
                    shakeTimer = 0.25; A.playSfx('oof');
                    announcer.say('hit_tnt', 'อุ๊ย! เหยียบกับดักทีเอ็นทีของ ' + t.ownerName + ' ไม่เป็นไร ซิ่งตามต่อเลย!', 'oops', 5);
                    eng.showBanner('💥 เหยียบ TNT ของ ' + t.ownerName + '!', 'bg-rose-600 text-white');
                  } else {
                    r.vy = 18; r.flipVel = 10; score += 120; A.playSfx('blast');
                    announcer.say('ai_tnt', 'ฮ่าๆ! ' + r.name + ' เหยียบทีเอ็นทีปลิวกลางอากาศเลย!', 'hype', 5);
                    eng.showBanner('💥 KABOOM! ' + r.name + ' เหยียบ TNT ปลิวกลางอากาศ! (+120)', 'bg-emerald-400 text-slate-950');
                  }
                }
              }
            });
          });

          // Target Lock-On Ring
          let lockTarget = null;
          if (player.heldItem && player.heldItem.id === 'missile') {
            lockTarget = rivals.filter((a) => a.dist > player.dist - 4 && a.dist < player.dist + 165).sort((a, b) => a.dist - b.dist)[0] || null;
          }
          if (lockTarget && lockTarget.mesh.visible) {
            lockRing.visible = true;
            lockRing.position.copy(lockTarget.mesh.position).add(new T.Vector3(0, 1.35, 0));
            lockRing.rotation.z += dt * 5;
            lockRing.scale.setScalar(1 + Math.sin(elapsed * 14) * 0.14);
          } else lockRing.visible = false;

          let incomingMissileWarn = false;
          missilePool.forEach((m) => {
            if (!m.active) return;
            m.dist += m.speed * dt;
            if (m.fromPlayer) { if (m.target) m.x += (m.target.x - m.x) * Math.min(1, dt * 10); }
            else { m.x += (player.x - m.x) * Math.min(1, dt * 6); if (m.dist < player.dist) incomingMissileWarn = true; }

            const dz = m.dist - player.dist;
            const off = projectTrackOffset(player.dist, dz);
            m.mesh.position.set(off.x + m.x, off.y + 1.35, -dz);
            if (Math.random() < 0.6) emitSparks(off.x + m.x, off.y + 1.3, -dz + 1.2, 0xf97316, 1);

            const tgt = m.target;
            if (tgt && Math.abs(m.dist - tgt.dist) < 5.6 && Math.abs(m.x - tgt.x) < 2.9) {
              m.active = false; m.mesh.visible = false;
              triggerBlast3D(tgt.x, tgt.dist, 0xef4444, 0xfde047);
              emitSparks(off.x + tgt.x, off.y + 1.8, -dz, 0xef4444, 8);
              announcer.playCrowdStinger('boom');
              shakeTimer = 0.28;
              if (m.fromPlayer) {
                tgt.spinTimer = 2.2; tgt.vy = 21; tgt.flipVel = 12; score += 150; A.playSfx('blast');
                announcer.say('missile_hit', 'ตู้มมม! จรวดซัด ' + tgt.name + ' ปลิวหมุนกลางอากาศเลย สะใจมาก!', 'hype', 5);
                eng.showBanner('🚀 BOOM! จรวดซัด ' + tgt.name + ' ปลิวกลางอากาศ! (+150)', 'bg-amber-400 text-slate-950');
              } else if (!inEngFocus && jumpH < 2.0) {
                if (player.shieldTimer > 0 || player.blueFireTimer > 0) {
                  A.playSfx('pickup');
                  announcer.say('shield_block', 'สุดยอด! กันจรวดของ ' + m.attackerName + ' ได้สบายๆ เลย!', 'cheer', 5);
                  eng.showBanner('🛡️ โล่/Blue Fire กันจรวดของ ' + m.attackerName + ' ได้สำเร็จ!', 'bg-sky-400 text-slate-950');
                } else {
                  player.spinTimer = 0.8; A.playSfx('oof');
                  announcer.say('got_hit', 'โอ๊ย! โดนจรวดของ ' + m.attackerName + ' เข้าเต็มๆ เร่งเครื่องเอาคืนเลย!', 'oops', 6);
                  eng.showBanner('💥 โดนจรวดของ ' + m.attackerName + '! เร่งเครื่องเอาคืน!', 'bg-rose-600 text-white');
                }
              }
            }
            if (dz > 210 || dz < -55) { m.active = false; m.mesh.visible = false; }
          });

          blastPool.forEach((b) => {
            if (!b.active) return;
            b.age += dt;
            if (b.age >= b.dur) { b.active = false; b.group.visible = false; return; }
            const p = b.age / b.dur, dz = b.dist - player.dist, off = projectTrackOffset(player.dist, dz);
            b.group.position.set(off.x + b.x, off.y + 1.4, -dz);
            b.ball.scale.setScalar(1 + p * 3.8); b.ballMat.opacity = Math.max(0, 0.9 * (1 - p));
            b.ring.scale.setScalar(1 + p * 5.8); b.ringMat.opacity = Math.max(0, 0.95 * (1 - p));
          });

          // 11. Dedicated English Focus Split-Gate (14 Shared Gates across 15,000m)
          if (started && !activeGate && qIdx < bakedGates.length && player.dist >= nextGateDist && player.dist < TRACK_LEN - 280) {
            const gd = bakedGates[qIdx];
            gateHeadMat.map = gd.headTex; gateHeadMat.needsUpdate = true;
            for (let i = 0; i < 3; i++) { gateDoorMats[i].map = gd.doorTexes[i]; gateDoorMats[i].needsUpdate = true; }
            gateRig.visible = true;
            activeGate = { q: gd.q, opts: gd.opts, correctDoor: gd.correctDoor, dist: player.dist + 175 };
            openEngFocusCard(activeGate);
            eng.refreshMissionHud();

            if (echoTimer) clearTimeout(echoTimer);
            announcer.speakEnglishPriority(gd.q.word, true);
            echoTimer = setTimeout(() => {
              if (phase === 'RACING' && activeGate && activeGate.q === gd.q) announcer.speakEnglishPriority(gd.q.word, true);
            }, 2400);
          }

          if (activeGate) {
            const dz = activeGate.dist - player.dist, off = projectTrackOffset(player.dist, dz);
            gateRig.position.set(off.x, off.y, -dz);
            const doorNow = player.x < -4.45 ? 0 : (player.x > 4.45 ? 2 : 1);
            gateDoors.forEach((d, idx) => { d.scale.setScalar(idx === doorNow ? 1.08 : 0.95); });
            highlightEngDoor(doorNow);

            if (player.dist >= activeGate.dist) {
              if (echoTimer) { clearTimeout(echoTimer); echoTimer = null; }
              const chosen = activeGate.opts[doorNow], q = activeGate.q, ok = chosen === q.meaning;
              if (q.fromSheet) srsLog.push({ id: q.id, type: 'vocab', isCorrect: ok });

              if (ok) {
                correctWords++; score += 200;
                player.blueFireTimer = Math.max(player.blueFireTimer, 3.8);
                player.shieldTimer = Math.max(player.shieldTimer, 4.0);
                shakeTimer = 0.2; triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x4ade80);
                A.playSfx('hatch'); announcer.playCrowdStinger('fanfare');
                eng.showBanner('🔵 ยอดเยี่ยม! ' + q.word.toUpperCase() + ' = ' + q.meaning + ' → SUPER BLUE FIRE!', 'bg-emerald-400 text-slate-950');
              } else {
                player.spinTimer = 0.5; A.playSfx('oof');
                eng.showBanner('💡 จำไว้นะ! ' + q.word.toUpperCase() + ' = ' + q.meaning, 'bg-amber-400 text-slate-950');
              }
              announcer.speakEnglishPriority(q.word, false);
              if (feedbackVoiceTimer) clearTimeout(feedbackVoiceTimer);
              feedbackVoiceTimer = setTimeout(() => {
                if (phase !== 'RACING') return;
                announcer.englishLockUntil = 0;
                if (ok) announcer.say('q_ok', ['เก่งมากเลย! ตอบถูกเป๊ะ รับพลังบลูไฟร์พุ่งแซงเลย!', 'สุดยอดไปเลยคนเก่ง ถูกต้องครับ!'], 'cheer', 6);
                else announcer.say('q_miss', ['ไม่เป็นไรนะคนเก่ง จำคำนี้ไว้ รอบหน้าต้องได้แน่!', 'เกือบถูกแล้ว สู้ต่อไปนะ!'], 'warm', 6);
              }, 1150);

              gateRig.visible = false; activeGate = null; openEngFocusCard(null);
              qIdx++; nextGateDist = player.dist + 560;
              eng.refreshMissionHud();
            }
          }

          // 12. Pooled Sparks & Zero-Stutter Chase Camera (NEVER mutates camera.fov!)
          for (let i = 0; i < sparkPool.length; i++) {
            const sp = sparkPool[i];
            if (sp.life <= 0) continue;
            sp.life -= dt;
            if (sp.life <= 0) sp.mesh.visible = false;
            else { sp.mesh.position.x += sp.vx * dt; sp.mesh.position.y += sp.vy * dt; sp.mesh.position.z += sp.vz * dt; sp.vy -= 16 * dt; sp.mesh.scale.setScalar(sp.life * 2.1); }
          }

          const isNarrow = (eng.camera.aspect || 1) < 1.15;
          const targetZoom = (player.blueFireTimer > 0 || player.shortcutTimer > 0) ? 2.4 : (player.nitroTimer > 0 ? 1.1 : 0);
          camZoomZ += (targetZoom - camZoomZ) * Math.min(1, dt * 5);

          const lookOff = projectTrackOffset(player.dist, 30);
          const camZ = (isNarrow ? 15.8 : 11.8) + camZoomZ;
          const camY = (isNarrow ? 7.2 : 5.2) + jumpH * 0.65;
          const shkX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
          const shkY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.30 : 0;

          eng.camera.position.set(player.x * (isNarrow ? 0.65 : 0.80) + shkX, camY + shkY, camZ);
          eng.camera.lookAt(player.x * 0.52 + lookOff.x * 0.25, 1.6 + jumpH * 0.45 + lookOff.y * 0.25, -22);

          speedLines.visible = player.blueFireTimer > 0 || player.shortcutTimer > 0;
          if (speedLines.visible) {
            speedLines.position.set(eng.camera.position.x, eng.camera.position.y - 3, eng.camera.position.z);
            speedLines.children.forEach((ln) => { ln.position.z += dt * 68; if (ln.position.z > 2) ln.position.z = -24; });
          }

          // 13. HUD & Live Overtake Commentary (4Hz)
          if (Math.floor(elapsed * 4) !== lastHudTick) {
            lastHudTick = Math.floor(elapsed * 4);
            const rk = getPlayerRank();
            if (started && rk === 1 && prevRank > 1 && player.dist > 350) {
              announcer.say('lead_1st', ['แซงขึ้นอันดับหนึ่งแล้ว! เยี่ยมมาก อย่าให้ใครตามทันนะ!', 'นำเป็นที่หนึ่งแล้ว สุดยอดนักซิ่ง!'], 'cheer', 4);
            }
            prevRank = rk;

            const dispM = Math.min(DISPLAY_METERS, Math.round((player.dist / TRACK_LEN) * DISPLAY_METERS));
            const kmh = Math.round(player.speed * 1.65);
            const rEl = document.getElementById('b3dCtrRankTxt');
            const sEl = document.getElementById('b3dCtrStatTxt');
            const wEl = document.getElementById('b3dCtrWarnPill');
            if (rEl) rEl.textContent = (rk === 1 ? '🥇' : (rk === 2 ? '🥈' : (rk === 3 ? '🥉' : '🏁'))) + ' อันดับ ' + rk + '/6' + (isMultiplayer ? ' 👥' : '');
            if (sEl) sEl.textContent = dispM.toLocaleString() + ' / 15,000m • ' + kmh + ' KM/H';

            if (wEl) {
              const kAhead = getCurvature(player.dist + 80);
              const scSoon = shortcutPool.find((s) => s.active && s.dist > player.dist && s.dist - player.dist < 130);
              if (incomingMissileWarn) { wEl.textContent = '🚨 จรวดไล่หลัง! กระโดด/โล่!'; wEl.classList.remove('hidden'); }
              else if (scSoon) { wEl.textContent = '⚡ ทางลัดด้าน' + (scSoon.side > 0 ? 'ขวา ➡️' : 'ซ้าย ⬅️'); wEl.classList.remove('hidden'); }
              else if (Math.abs(kAhead) > 0.0027) { wEl.textContent = kAhead > 0 ? '➡️ โค้งขวาข้างหน้า!' : '⬅️ โค้งซ้ายข้างหน้า!'; wEl.classList.remove('hidden'); }
              else wEl.classList.add('hidden');
            }
          }

          // 14. Finish Line at 15,000m
          if (player.dist >= TRACK_LEN) {
            phase = 'FINISHED';
            if (echoTimer) clearTimeout(echoTimer);
            if (feedbackVoiceTimer) clearTimeout(feedbackVoiceTimer);
            openEngFocusCard(null);
            if (livModal) livModal.classList.add('hidden');

            const standings = getStandings();
            const finalRank = standings.findIndex((r) => r.isPlayer) + 1;
            const isPodium = finalRank <= 3;
            const d = store.get();
            if (!d.zoneProgress.ctr) d.zoneProgress.ctr = { racesWon: 0, bestRank: 6, clears: 0 };
            d.zoneProgress.ctr.clears += 1;
            if (finalRank === 1) d.zoneProgress.ctr.racesWon += 1;
            if (finalRank < d.zoneProgress.ctr.bestRank) d.zoneProgress.ctr.bestRank = finalRank;
            store.save();

            const xpGain = isPodium ? (finalRank === 1 ? 160 : 120) : 85;
            const goldGain = isPodium ? (finalRank === 1 ? 140 : 100) : 65;
            const top3Txt = standings.slice(0, 3).map((r, i) => '#' + (i + 1) + ' ' + r.name).join(' | ');

            A.playSfx('hatch');
            if (A.Music) A.Music.setSituation('victory');
            announcer.playCrowdStinger('fanfare');
            announcer.englishLockUntil = 0;
            announcer.say(
              'finish',
              finalRank === 1
                ? ('ไชโย! ' + player.name + ' เข้าเส้นชัยเป็นแชมป์อันดับหนึ่งแล้ว สุดยอดนักซิ่งตัวจริง!')
                : (isPodium ? ('เย้! เข้าเส้นชัยติดอันดับ ' + finalRank + ' เก่งมากๆ เลย!') : 'เข้าเส้นชัยแล้ว! ขับเก่งมาก รอบหน้ามาชิงแชมป์กันใหม่นะ!'),
              'hype',
              9
            );

            B3D.ZoneManager.finishCurrentZone({
              status: 'success',
              title: (isMultiplayer ? '👥 แข่งหลายคน ' : '') + 'GT Grand Tour 15km (' + getAiDiff().label + ' • อันดับ ' + finalRank + '/6)',
              headline: finalRank === 1 ? '🏆 แชมป์ GT Grand Tour 15,000m!' : ('🏁 เข้าเส้นชัยอันดับ ' + finalRank + ' / 6!'),
              detail: 'ผล 3 อันดับแรก: ' + top3Txt + ' • ตอบคำศัพท์ถูก ' + correctWords + '/' + bakedGates.length + ' ข้อ • คะแนนรวม ' + score,
              xp: xpGain,
              gold: goldGain,
              srs: srsLog,
              itemReward: finalRank <= 2 ? { id: 'ctr_trophy', name: 'CTR GT Champion Trophy', icon: '🏆', qty: 1 } : null
            });
          }
        },

        getContextAction() {
          if (player.heldItem && phase === 'RACING' && !pausedForGarage) {
            return { id: 'use_item', label: player.heldItem.label };
          }
          return null;
        },

        onContextAction(actionId, eng) {
          if (actionId !== 'use_item' || !player.heldItem) return;
          const it = player.heldItem;
          player.heldItem = null;
          if (it.id === 'blue_fire') {
            player.blueFireTimer = Math.max(player.blueFireTimer, 3.8);
            shakeTimer = 0.22; triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x7dd3fc); A.playSfx('boost');
            announcer.say('item_bf', 'บูสต์บลูไฟร์เต็มกำลัง พุ่งแซงไปเลย!', 'hype', 5);
            eng.showBanner('🔵 ULTRA BLUE FIRE OVERDRIVE!!', 'bg-cyan-400 text-slate-950');
          } else if (it.id === 'shield') {
            player.shieldTimer = 8.0; triggerBlast3D(player.x, player.dist, 0x38bdf8, 0xffffff); A.playSfx('pickup');
            announcer.say('item_sh', 'เปิดโล่พลาสมาแล้ว ปลอดภัยหายห่วง!', 'cheer', 5);
            eng.showBanner('🛡️ เปิดโล่พลาสมาป้องกันจรวด & TNT!', 'bg-sky-400 text-slate-950');
          } else if (it.id === 'tnt') {
            spawnTnt(player.x, player.dist - 6, player.id, player.name); A.playSfx('pop');
            if (isMultiplayer) mpNet.sendAttack({ t: 'atk', kind: 'tnt', x: player.x, dist: player.dist - 6, attackerId: player.id, attackerName: player.name });
            announcer.say('item_tnt', 'วางกับดักทีเอ็นทีไว้แล้ว คอยดูคู่แข่งเหยียบนะ!', 'cheer', 4);
            eng.showBanner('💣 วางกับดัก TNT ด้านหลังแล้ว!', 'bg-orange-500 text-white');
          } else if (it.id === 'missile') {
            const tgt = rivals.filter((a) => a.dist > player.dist - 5).sort((a, b) => a.dist - b.dist)[0] || rivals[0];
            fireMissile(player, tgt, true, player.name); A.playSfx('blast');
            if (isMultiplayer && tgt) {
              mpNet.sendAttack({ t: 'atk', kind: 'missile', targetId: tgt.id, x: player.x, dist: player.dist, attackerId: player.id, attackerName: player.name });
            }
            announcer.say('item_ms', 'ยิงจรวดล็อกเป้าใส่ ' + tgt.name + ' ไปแล้ว ลุ้นกันเลย!', 'hype', 5);
            eng.showBanner('🚀 ล็อกเป้ายิงจรวดใส่ ' + tgt.name + '!!', 'bg-rose-500 text-white');
          }
        },

        getLabels() {
          const out = [];
          rivals.forEach((rv) => {
            if (rv.mesh.visible && Math.abs(rv.dist - player.dist) < 75) {
              out.push({
                pos: rv.mesh.position.clone().add(new T.Vector3(0, 2.35, 0)),
                text: (rv.isHuman ? '👤 ' : '🤖 ') + rv.name,
                cls: rv.isHuman
                  ? 'bg-cyan-500/95 text-slate-950 font-black border border-white'
                  : 'bg-slate-950/85 text-amber-300 border border-white/30'
              });
            }
          });
          return out;
        },

        dispose(eng) {
          if (echoTimer) clearTimeout(echoTimer);
          if (feedbackVoiceTimer) clearTimeout(feedbackVoiceTimer);
          announcer.stop();
          mpNet.close();
          ['b3dCtrHudPill', 'b3dCtrEngCard', 'b3dCtrLiveryModal', 'b3dCtrLobbyModal'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
          });
          if (eng) {
            if (eng.renderer) eng.renderer.shadowMap.enabled = prevShadowEnabled;
            if (eng.avatar) eng.avatar.visible = true;
          }
          prebakedTex.forEach((bk) => {
            if (bk.skyTex && bk.skyTex !== skyMat.map) bk.skyTex.dispose();
            if (bk.roadTex && bk.roadTex !== roadMat.map) bk.roadTex.dispose();
          });
          bakedGates.forEach((gd) => {
            if (gd.headTex && gd.headTex !== gateHeadMat.map) gd.headTex.dispose();
            gd.doorTexes.forEach((tx, idx) => { if (tx && tx !== gateDoorMats[idx].map) tx.dispose(); });
          });
          if (oceanTex && oceanTex !== groundMat.map) oceanTex.dispose();
          if (lavaTex && lavaTex !== groundMat.map) lavaTex.dispose();
        }
      };
    }
  };
})();