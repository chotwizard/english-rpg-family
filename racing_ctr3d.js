/**
 * =====================================================================
 * racing_ctr3d.js (v7.0 — Roblox Studio CTR 6-Lane 3D Racing Engine)
 * Drop-in 3D WebGL Engine for racing.js (English RPG Mastery)
 * Features:
 *   - 6-Lane 5,568-Stud Circuit across 5 Biomes (Tokyo, Miami, GP, Alpine, Galaxy)
 *   - 10s Starting Grid Lobby (2x3 Grid, Overhead Lights, Instant Skip)
 *   - 6 Racers (Player + 5 Tactical AI: Overtaking, Drifting, Trap Dodging, Gate Seeking)
 *   - Mystery Crates (?): Homing Missile, TNT Trap, Blue Fire Turbo, Plasma Shield
 *   - Drift Mechanic with Tire Sparks & Exhaust Flames + Live 3D Stadium Leaderboard
 *   - 3D Split-Gates (6 Lanes -> 3 Wide Bilingual Portals) + Bullet Time & Pit Stop
 * =====================================================================
 */
(function () {
  'use strict';

  const THREE_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
  ];

  const LANE_X = [-10, -6, -2, 2, 6, 10]; // 6 Lanes (width 4 units each, total 24)
  const TRACK_STUDS = 5568;

  const BIOMES = [
    { id: 'tokyo',     name: 'TOKYO NEON',    icon: '🗼', sky: 0x0b102c, fog: 0x1e1b4b, road: 0x161b30, ground: 0x090d1f, curbA: 0xec4899, curbB: 0x22d3ee, propCol: 0xec4899, accent: 0x38bdf8 },
    { id: 'miami',     name: 'MIAMI COAST',   icon: '🌴', sky: 0xf97316, fog: 0x9a3412, road: 0x293245, ground: 0x0f766e, curbA: 0xfacc15, curbB: 0xfb7185, propCol: 0x16a34a, accent: 0xfde047 },
    { id: 'grandprix', name: 'GRAND PRIX',    icon: '🏁', sky: 0x38bdf8, fog: 0x7dd3fc, road: 0x272c38, ground: 0x15803d, curbA: 0xef4444, curbB: 0xf8fafc, propCol: 0xef4444, accent: 0xfacc15 },
    { id: 'alpine',    name: 'ALPINE DRAGON', icon: '🏔️', sky: 0x64748b, fog: 0xcbd5e1, road: 0x334155, ground: 0xe2e8f0, curbA: 0x38bdf8, curbB: 0xf8fafc, propCol: 0xf97316, accent: 0x7dd3fc },
    { id: 'galaxy',    name: 'GALAXY X',      icon: '🌌', sky: 0x05041a, fog: 0x3b0764, road: 0x0d1130, ground: 0x020617, curbA: 0xe879f9, curbB: 0x22d3ee, propCol: 0xc084fc, accent: 0x22d3ee }
  ];

  const AI_PRESETS = [
    { name: 'Turbo Max',   color: 0xef4444, underglow: 0xf97316, basePace: 0.965, smart: 0.72 },
    { name: 'Neon Drift',  color: 0xec4899, underglow: 0x22d3ee, basePace: 0.945, smart: 0.68 },
    { name: 'Cyber Rex',   color: 0x22c55e, underglow: 0x4ade80, basePace: 0.925, smart: 0.64 },
    { name: 'Sky Volt',    color: 0x38bdf8, underglow: 0xfacc15, basePace: 0.905, smart: 0.60 },
    { name: 'Shadow X',    color: 0xa855f7, underglow: 0xe879f9, basePace: 0.985, smart: 0.76 }
  ];

  const ITEMS = {
    missile:   { id: 'missile',   icon: '🚀', label: 'จรวดล็อกเป้า',   color: 0xef4444 },
    tnt:       { id: 'tnt',       icon: '💣', label: 'วางกับดัก TNT',  color: 0xf97316 },
    blue_fire: { id: 'blue_fire', icon: '🔵', label: 'BLUE FIRE!',     color: 0x22d3ee },
    shield:    { id: 'shield',    icon: '🛡️', label: 'โล่พลาสมา',      color: 0x38bdf8 }
  };

  let threePromise = null;
  let activeSession = null;

  function ensureThree() {
    if (window.THREE && window.THREE.WebGLRenderer) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      let i = 0;
      function next() {
        if (i >= THREE_CDNS.length) {
          threePromise = null;
          reject(new Error('โหลด Three.js ไม่สำเร็จ'));
          return;
        }
        const s = document.createElement('script');
        s.src = THREE_CDNS[i++];
        s.async = true;
        s.onload = () => (window.THREE ? resolve(window.THREE) : next());
        s.onerror = next;
        document.head.appendChild(s);
      }
      next();
    });
    return threePromise;
  }

  function hexStrToInt(hex, fallback) {
    if (typeof hex === 'number') return hex;
    const clean = String(hex || '').replace('#', '').trim();
    const n = parseInt(clean, 16);
    return Number.isFinite(n) ? n : (fallback || 0xf59e0b);
  }

  function makeCanvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new window.THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createRoadTexture(biome) {
    const T = window.THREE;
    const tex = makeCanvasTex(512, 256, (ctx, W, H) => {
      ctx.fillStyle = '#' + biome.road.toString(16).padStart(6, '0');
      ctx.fillRect(0, 0, W, H);
      // Subtle asphalt grain
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect((i * 73) % W, (i * 41) % H, 3, 6);
      }
      // Alternating curb strips on left & right edges
      const cA = '#' + biome.curbA.toString(16).padStart(6, '0');
      const cB = '#' + biome.curbB.toString(16).padStart(6, '0');
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? cA : cB;
        ctx.fillRect(0, y, 22, 64);
        ctx.fillRect(W - 22, y, 22, 64);
      }
      // 5 Inner Dashed Lane Lines dividing 6 clear lanes
      const roadW = W - 44;
      for (let lane = 1; lane < 6; lane++) {
        const lx = 22 + (roadW / 6) * lane;
        ctx.fillStyle = lane === 3 ? '#facc15' : 'rgba(255,255,255,0.68)';
        ctx.fillRect(lx - 2, 18, 4, 84);
        ctx.fillRect(lx - 2, 146, 4, 84);
      }
    });
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(1, 22);
    return tex;
  }

  function createCrateTexture() {
    return makeCanvasTex(128, 128, (ctx, W, H) => {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 10;
      ctx.strokeRect(6, 6, W - 12, H - 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 76px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', W / 2, H / 2 + 4);
    });
  }

  function createTntTexture() {
    return makeCanvasTex(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(8, 38, W - 16, 52);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 42px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TNT', W / 2, H / 2 + 2);
    });
  }

  // ==================== 3D SUPERCAR BUILDER (WELDED RIG FOR 60FPS) ====================
  function buildCtrSupercar3D(T, bodyHex, underglowHex, isPlayer) {
    const g = new T.Group();
    const matBody = new T.MeshStandardMaterial({ color: bodyHex, metalness: 0.45, roughness: 0.22 });
    const matDark = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.3 });
    const matGlass = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, roughness: 0.08 });
    const matRim = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.2 });
    const matTail = new T.MeshBasicMaterial({ color: 0xff1e42 });
    const matHead = new T.MeshBasicMaterial({ color: 0xfef08a });

    const chassis = new T.Mesh(new T.BoxGeometry(2.35, 0.68, 4.4), matBody);
    chassis.position.y = 0.68;
    chassis.castShadow = isPlayer;
    g.add(chassis);

    const cabin = new T.Mesh(new T.BoxGeometry(1.78, 0.56, 2.0), matGlass);
    cabin.position.set(0, 1.24, -0.15);
    g.add(cabin);

    const stripe = new T.Mesh(new T.BoxGeometry(0.42, 0.71, 4.44), new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
    stripe.position.y = 0.69;
    g.add(stripe);

    // Rear GT Wing
    const wing = new T.Mesh(new T.BoxGeometry(2.45, 0.14, 0.58), matDark);
    wing.position.set(0, 1.48, 1.9);
    g.add(wing);
    [-0.85, 0.85].forEach((sx) => {
      const st = new T.Mesh(new T.BoxGeometry(0.14, 0.54, 0.18), matDark);
      st.position.set(sx, 1.22, 1.9);
      g.add(st);
    });

    // Headlights (front = -Z) & Taillights (rear = +Z)
    [-0.78, 0.78].forEach((lx) => {
      const hl = new T.Mesh(new T.BoxGeometry(0.45, 0.22, 0.1), matHead);
      hl.position.set(lx, 0.74, -2.22);
      g.add(hl);
      const tl = new T.Mesh(new T.BoxGeometry(0.58, 0.2, 0.1), matTail);
      tl.position.set(lx, 0.78, 2.22);
      g.add(tl);
    });

    // Underglow Neon Strip
    if (underglowHex) {
      const ug = new T.Mesh(
        new T.PlaneGeometry(2.4, 4.1),
        new T.MeshBasicMaterial({ color: underglowHex, transparent: true, opacity: 0.42, side: T.DoubleSide })
      );
      ug.rotation.x = -Math.PI / 2;
      ug.position.y = 0.08;
      g.add(ug);
    }

    // 4 Spinning Wheels
    const wheels = [];
    [[-1.24, -1.3], [1.24, -1.3], [-1.24, 1.3], [1.24, 1.3]].forEach(([wx, wz]) => {
      const wg = new T.Group();
      const tire = new T.Mesh(new T.CylinderGeometry(0.44, 0.44, 0.36, 10), matDark);
      tire.rotation.z = Math.PI / 2;
      wg.add(tire);
      const rim = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.39, 6), matRim);
      rim.rotation.z = Math.PI / 2;
      wg.add(rim);
      wg.position.set(wx, 0.44, wz);
      g.add(wg);
      wheels.push(wg);
    });

    // Dual Exhaust Flames (Orange normal / Blue Fire Turbo!)
    const flames = [];
    const flameMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
    [-0.45, 0.45].forEach((fx) => {
      const fl = new T.Mesh(new T.ConeGeometry(0.24, 1.35, 6), flameMat);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(fx, 0.56, 2.85);
      fl.visible = false;
      g.add(fl);
      flames.push(fl);
    });

    // Plasma Shield Dome (hidden until shield active)
    const shieldDome = new T.Mesh(
      new T.SphereGeometry(2.75, 14, 10),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, wireframe: true })
    );
    shieldDome.position.y = 1.05;
    shieldDome.visible = false;
    g.add(shieldDome);

    g.userData = { wheels, flames, flameMat, shieldDome };
    return g;
  }

  // ==================== 3D SPLIT-GATE GANTRY (6 LANES -> 3 WIDE DOORS) ====================
  function buildSplitGate3D(T, options, questionText) {
    const grp = new T.Group();
    const postMat = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.35 });

    // 4 Pillars separating the 3 wide 2-lane doors (-12, -4, +4, +12)
    [-12.2, -4.0, 4.0, 12.2].forEach((px) => {
      const col = new T.Mesh(new T.BoxGeometry(0.65, 8.8, 0.9), postMat);
      col.position.set(px, 4.4, 0);
      grp.add(col);
    });

    // Top Header Banner showing the English/Math Prompt in 3D
    const headTex = makeCanvasTex(768, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#1e1b4b'); g.addColorStop(0.5, '#0f172a'); g.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 48px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(questionText || '').slice(0, 28).toUpperCase(), W / 2, H / 2);
    });
    const header = new T.Mesh(new T.BoxGeometry(25.2, 2.4, 0.7), new T.MeshBasicMaterial({ map: headTex }));
    header.position.set(0, 8.8, 0);
    grp.add(header);

    // 3 Wide Holographic Answer Portals (Left: lanes 0-1, Mid: 2-3, Right: 4-5)
    const doorCenters = [-8, 0, 8];
    const doorColors = ['#0ea5e9', '#a855f7', '#ec4899'];
    const doors = [];

    options.slice(0, 3).forEach((optText, idx) => {
      const dTex = makeCanvasTex(384, 224, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = doorColors[idx];
        ctx.lineWidth = 12;
        ctx.strokeRect(6, 6, W - 12, H - 12);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const txt = String(optText || '').trim();
        ctx.font = txt.length > 12 ? '900 38px Prompt, sans-serif' : '900 48px Prompt, sans-serif';
        if (txt.length <= 14) {
          ctx.fillText(txt, W / 2, H / 2);
        } else {
          const mid = Math.ceil(txt.length / 2);
          ctx.fillText(txt.slice(0, mid), W / 2, H * 0.36);
          ctx.fillText(txt.slice(mid), W / 2, H * 0.66);
        }
      });
      const mat = new T.MeshBasicMaterial({ map: dTex, transparent: true, opacity: 0.92, side: T.DoubleSide });
      const panel = new T.Mesh(new T.PlaneGeometry(7.3, 4.4), mat);
      panel.position.set(doorCenters[idx], 3.8, 0);
      grp.add(panel);
      doors.push({ mesh: panel, mat, idx });
    });

    grp.userData = { doors };
    return grp;
  }

  // ==================== 3D STADIUM JUMBOTRON ARCH ====================
  function buildStadiumArch3D(T) {
    const grp = new T.Group();
    const metalMat = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
    [-13.5, 13.5].forEach((px) => {
      const p = new T.Mesh(new T.BoxGeometry(1.1, 13, 1.1), metalMat);
      p.position.set(px, 6.5, 0);
      grp.add(p);
    });
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 160;
    const screenTex = new T.CanvasTexture(screenCanvas);
    const screen = new T.Mesh(new T.BoxGeometry(26, 4.2, 0.8), new T.MeshBasicMaterial({ map: screenTex }));
    screen.position.set(0, 12.2, 0);
    grp.add(screen);

    grp.userData = {
      updateBoard(biome, standings) {
        const ctx = screenCanvas.getContext('2d');
        ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = '#' + biome.accent.toString(16).padStart(6, '0');
        ctx.lineWidth = 8; ctx.strokeRect(4, 4, 504, 152);
        ctx.fillStyle = '#fde047'; ctx.font = '900 28px Prompt, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🏟️ CTR LIVE STADIUM • ' + biome.icon + ' ' + biome.name, 256, 40);
        ctx.font = '800 22px Prompt, sans-serif';
        const top3 = standings.slice(0, 3).map((r, idx) => '#' + (idx + 1) + ' ' + r.name.slice(0, 10)).join('   |   ');
        ctx.fillStyle = '#ffffff';
        ctx.fillText(top3, 256, 92);
        ctx.fillStyle = '#38bdf8'; ctx.font = '700 18px Prompt, sans-serif';
        ctx.fillText('6-LANE 5,568-STUD CIRCUIT • SMASH "?" FOR ITEMS!', 256, 134);
        screenTex.needsUpdate = true;
      }
    };
    return grp;
  }

  // ==================== MAIN CTR 3D RACE CONTROLLER ====================
  class CTR3DRaceSession {
    constructor(THREE, host, config) {
      this.T = THREE;
      this.host = host;
      this.cfg = config;
      this.running = true;
      this.disposed = false;

      this.isGrandCircuit = config.worldId === 'grand_circuit';
      this.biomeIdx = this.isGrandCircuit ? 0 : Math.max(0, BIOMES.findIndex((b) => b.id === config.worldId));
      this.biome = BIOMES[this.biomeIdx] || BIOMES[0];
      this.pace = config.pace;

      this.finishDist = TRACK_STUDS;
      this.phase = 'LOBBY'; // LOBBY (10s grid lock) -> RACE -> DONE
      this.lobbyTimer = 10.0;
      this.elapsed = 0;
      this.lastTs = performance.now();
      this.rafId = null;

      // Player State
      const cust = config.cust || {};
      this.speedFactor = 1 + ((cust.engineLv || 1) - 1) * 0.045;
      this.nitroPower = 1 + ((cust.nitroLv || 1) - 1) * 0.12;
      this.player = {
        id: 'player', name: config.racerName || 'Racer', isPlayer: true,
        lane: 2, targetLane: 2, laneX: LANE_X[2],
        dist: 0, speed: 0, baseSpeed: 162 * this.speedFactor,
        blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
        nitroGauge: 35, driftActive: false, driftCharge: 0, driftDir: 0,
        heldItem: null, mesh: null
      };

      // 5 Tactical AI Racers
      this.aiRacers = AI_PRESETS.map((ai, idx) => {
        const startLane = idx < 2 ? idx : idx + 1;
        return {
          id: 'ai_' + idx, name: ai.name, isPlayer: false,
          lane: startLane, targetLane: startLane, laneX: LANE_X[startLane],
          dist: (idx % 2 === 0 ? 4 : -4), speed: 0,
          baseSpeed: 162 * ai.basePace * (config.world.rivalSpeed || 1.0),
          smart: ai.smart, color: ai.color, underglow: ai.underglow,
          blueFireTimer: 0, spinTimer: 0, shieldTimer: 0,
          decisionCd: 0.8 + idx * 0.35, mesh: null
        };
      });

      this.allRacers = [this.player].concat(this.aiRacers);

      // Questions & Rewards tracking (100% compatible with racing.js Pit Stop & GAS)
      this.questions = config.questions || [];
      this.qIndex = 0;
      this.activeGate = null;
      this.nextGateDist = 420;
      this.gateInterval = 520;
      this.correctCount = 0;
      this.totalAnswered = 0;
      this.combo = 0;
      this.coins = 0;
      this.score = 0;
      this.rematchIds = {};
      this.rematchCount = 0;
      this.vocabLog = {};
      this.srsResults = [];
      this.echoTimer = null;
      this.postSpeakTimer = null;

      // Dynamic Track Objects
      this.crates = [];
      this.tnts = [];
      this.missiles = [];
      this.particles = [];
      this.props = [];
      this.nextCrateDist = 260;
      this.curve = 0;
      this.targetCurve = 0;
      this.curveTimer = 3.0;
      this.shakeTimer = 0;

      this.setupUi();
      this.setupScene();
      this.bindInputs();
      this.updateStandingsUi();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }

    setupUi() {
      const oldCanvas = document.getElementById('rcCanvas');
      const wrap = oldCanvas ? oldCanvas.parentNode : document.getElementById('rcArenaPanel');
      if (oldCanvas) oldCanvas.classList.add('hidden');

      let mount = document.getElementById('rcCtr3dMount');
      if (!mount) {
        mount = document.createElement('div');
        mount.id = 'rcCtr3dMount';
        mount.className = 'w-full h-[300px] sm:h-[400px] relative overflow-hidden touch-none';
        wrap.insertBefore(mount, oldCanvas || wrap.firstChild);
      }
      mount.innerHTML = '';
      mount.classList.remove('hidden');
      this.mountEl = mount;

      // Inject CTR Overlay HUD (Live 1st-6th Standings + Lobby Skip + Item/Drift Bar)
      let hud = document.getElementById('rcCtr3dOverlay');
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'rcCtr3dOverlay';
        hud.className = 'absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-2';
        hud.innerHTML = [
          '<div class="flex items-start justify-between gap-2">',
            '<div id="rcCtrRankPill" class="px-2.5 py-1 rounded-xl bg-slate-950/85 border border-amber-400/70 text-xs font-black text-yellow-300 shadow">🏆 อันดับ 1 / 6</div>',
            '<div id="rcCtrBiomePill" class="px-2.5 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/60 text-[10px] font-extrabold text-cyan-200 shadow">🗼 TOKYO NEON • 0 / 5,568m</div>',
          '</div>',

          // 10s STARTING GRID LOBBY BANNER
          '<div id="rcCtrLobbyBox" class="pointer-events-auto self-center rounded-2xl bg-slate-950/92 border-2 border-amber-400 px-5 py-3 text-center space-y-2 shadow-2xl">',
            '<div class="text-xs font-extrabold text-cyan-300">🚦 CTR 6-LANE STARTING GRID (LOCKED)</div>',
            '<div id="rcCtrLobbyCount" class="text-3xl font-black text-yellow-300">10</div>',
            '<div class="text-[10px] text-slate-300">นักแข่ง 6 คันเข้าซองพร้อมแล้ว • เก็บกล่อง "?" • ดริฟต์ • ชนประตูคำศัพท์!</div>',
            '<button type="button" id="rcCtrSkipLobby" class="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 text-slate-950 font-black text-xs shadow-lg">🚀 ออกตัวทันที!</button>',
          '</div>',

          // BOTTOM MINI STANDINGS + DRIFT GAUGE
          '<div class="flex items-end justify-between gap-2">',
            '<div id="rcCtrMiniBoard" class="hidden sm:flex gap-1 bg-slate-950/75 border border-white/15 rounded-lg px-2 py-1 text-[9px] font-bold text-slate-200"></div>',
            '<div class="ml-auto flex items-center gap-1.5">',
              '<div id="rcCtrDriftWrap" class="hidden items-center gap-1 bg-slate-950/85 border border-orange-400/60 rounded-lg px-2 py-1 text-[10px] font-black text-orange-300">🌀 DRIFT <span id="rcCtrDriftPct">0%</span></div>',
              '<div id="rcCtrKmh" class="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-cyan-400/50 text-xs font-black text-amber-300">0 KM/H</div>',
            '</div>',
          '</div>'
        ].join('');
        wrap.appendChild(hud);
      }
      hud.classList.remove('hidden');
      document.getElementById('rcCtrLobbyBox').classList.remove('hidden');

      // Inject CTR Combat Bar (Drift + Combat Item) right above existing Left/Nitro/Right buttons
      let ctrBar = document.getElementById('rcCtrActionBar');
      if (!ctrBar) {
        const leftBtn = document.getElementById('rcBtnLeft');
        const ctrlRow = leftBtn ? leftBtn.parentNode : null;
        if (ctrlRow && ctrlRow.parentNode) {
          ctrBar = document.createElement('div');
          ctrBar.id = 'rcCtrActionBar';
          ctrBar.className = 'grid grid-cols-2 gap-2 pt-1';
          ctrBar.innerHTML = [
            '<button type="button" id="rcCtrDriftBtn" class="kid-bouncy-btn py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 border border-yellow-300/70 text-slate-950 font-black text-xs select-none">🌀 กดค้างเพื่อดริฟต์ (Shift)</button>',
            '<button type="button" id="rcCtrItemBtn" disabled class="kid-bouncy-btn py-2.5 rounded-xl bg-slate-800 border border-cyan-400/60 text-white font-black text-xs disabled:opacity-45 select-none">🎁 ไอเทม: ว่าง (E)</button>'
          ].join('');
          ctrlRow.parentNode.insertBefore(ctrBar, ctrlRow);
        }
      }
      if (ctrBar) ctrBar.classList.remove('hidden');
    }

    setupScene() {
      const T = this.T;
      const W = this.mountEl.clientWidth || 680;
      const H = this.mountEl.clientHeight || 380;

      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(62, W / H, 0.3, 280);
      this.camera.position.set(0, 7.5, 13.5);

      this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(W, H, false);
      this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      this.mountEl.appendChild(this.renderer.domElement);

      this.hemi = new T.HemisphereLight(0xf0f9ff, 0x1e293b, 1.05);
      this.scene.add(this.hemi);
      this.sun = new T.DirectionalLight(0xfffbeb, 1.15);
      this.sun.position.set(35, 65, 30);
      this.scene.add(this.sun);

      // Ground Plane & 6-Lane Highway Ribbon
      this.groundMat = new T.MeshStandardMaterial({ color: this.biome.ground, roughness: 0.9 });
      this.groundMesh = new T.Mesh(new T.PlaneGeometry(360, 420), this.groundMat);
      this.groundMesh.rotation.x = -Math.PI / 2;
      this.groundMesh.position.set(0, -0.08, -140);
      this.scene.add(this.groundMesh);

      this.roadTex = createRoadTexture(this.biome);
      this.roadMat = new T.MeshStandardMaterial({ map: this.roadTex, roughness: 0.72 });
      this.roadMesh = new T.Mesh(new T.PlaneGeometry(25.2, 340), this.roadMat);
      this.roadMesh.rotation.x = -Math.PI / 2;
      this.roadMesh.position.set(0, 0, -135);
      this.scene.add(this.roadMesh);

      // Overhead 3D Stadium Leaderboard Arch (recycles ahead of player!)
      this.stadiumArch = buildStadiumArch3D(T);
      this.stadiumArch.position.set(0, 0, -55);
      this.scene.add(this.stadiumArch);

      // Starting Grid Gantry Lights
      this.startArch = new T.Group();
      const gMat = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 });
      [-13, 13].forEach((px) => {
        const p = new T.Mesh(new T.BoxGeometry(0.9, 9, 0.9), gMat);
        p.position.set(px, 4.5, 0);
        this.startArch.add(p);
      });
      const bar = new T.Mesh(new T.BoxGeometry(27, 1.4, 0.9), gMat);
      bar.position.set(0, 8.6, 0);
      this.startArch.add(bar);
      this.startLights = [];
      [-4, 0, 4].forEach((lx) => {
        const lMat = new T.MeshBasicMaterial({ color: 0xef4444 });
        const lamp = new T.Mesh(new T.SphereGeometry(0.65, 10, 10), lMat);
        lamp.position.set(lx, 7.6, 0.45);
        this.startArch.add(lamp);
        this.startLights.push(lMat);
      });
      this.startArch.position.set(0, 0, -14);
      this.scene.add(this.startArch);

      // Biome Roadside Landmarks (Pooled 24 objects — zero GC!)
      this.propMat = new T.MeshStandardMaterial({ color: this.biome.propCol, emissive: this.biome.propCol, emissiveIntensity: 0.35, roughness: 0.4 });
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const grp = new T.Group();
        const pillar = new T.Mesh(new T.BoxGeometry(2.2, 7.5 + (i % 4) * 3, 2.2), this.propMat);
        pillar.position.y = 3.8 + (i % 4) * 1.5;
        grp.add(pillar);
        const cap = new T.Mesh(new T.OctahedronGeometry(1.4, 0), new T.MeshBasicMaterial({ color: this.biome.accent }));
        cap.position.y = 8.4 + (i % 4) * 3;
        grp.add(cap);
        grp.position.set(side * (16.5 + (i % 3) * 4.5), 0, -i * 11);
        this.scene.add(grp);
        this.props.push({ grp, side, cap });
      }

      // Build Player Car (using Dream Garage colors & underglow!)
      const cust = this.cfg.cust || {};
      const ugObj = (this.host.UNDERGLOWS || []).find((u) => u.id === cust.underglow);
      const pBodyHex = hexStrToInt(cust.bodyColor, 0xf59e0b);
      const pUgHex = ugObj && ugObj.color ? hexStrToInt(ugObj.color, 0x22d3ee) : 0x22d3ee;

      this.player.mesh = buildCtrSupercar3D(T, pBodyHex, pUgHex, true);
      this.player.mesh.position.set(this.player.laneX, 0, 0);
      this.scene.add(this.player.mesh);

      // Build 5 AI Cars on Grid
      this.aiRacers.forEach((ai) => {
        ai.mesh = buildCtrSupercar3D(T, ai.color, ai.underglow, false);
        ai.mesh.position.set(ai.laneX, 0, -(ai.dist - this.player.dist));
        this.scene.add(ai.mesh);
      });

      this.crateTex = createCrateTexture();
      this.tntTex = createTntTexture();
      this.applyBiomeVisuals(this.biome);
    }

    applyBiomeVisuals(b) {
      this.biome = b;
      this.scene.background = new this.T.Color(b.sky);
      this.scene.fog = new this.T.FogExp2(b.fog, 0.0068);
      this.groundMat.color.setHex(b.ground);
      this.propMat.color.setHex(b.propCol);
      this.propMat.emissive.setHex(b.propCol);
      this.props.forEach((p) => { p.cap.material.color.setHex(b.accent); });
      const oldTex = this.roadTex;
      this.roadTex = createRoadTexture(b);
      this.roadMat.map = this.roadTex;
      this.roadMat.needsUpdate = true;
      if (oldTex) oldTex.dispose();
    }

    bindInputs() {
      this._onKeyDown = (e) => {
        if (!this.running) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); this.steer(-1); }
        else if (k === 'arrowright' || k === 'd') { e.preventDefault(); this.steer(1); }
        else if (k === ' ' || k === 'arrowup') { e.preventDefault(); this.triggerCenterAction(); }
        else if (k === 'shift') { this.setDrift(true); }
        else if (k === 'e' || k === 'f') { this.useHeldItem(); }
      };
      this._onKeyUp = (e) => {
        if (e.key.toLowerCase() === 'shift') this.setDrift(false);
      };
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);

      const skipBtn = document.getElementById('rcCtrSkipLobby');
      if (skipBtn) skipBtn.onclick = () => this.launchRaceFromGrid();

      const driftBtn = document.getElementById('rcCtrDriftBtn');
      if (driftBtn) {
        driftBtn.onpointerdown = (e) => { e.preventDefault(); this.setDrift(true); };
        driftBtn.onpointerup = () => this.setDrift(false);
        driftBtn.onpointerleave = () => this.setDrift(false);
      }

      const itemBtn = document.getElementById('rcCtrItemBtn');
      if (itemBtn) itemBtn.onclick = () => this.useHeldItem();

      // Tap directly on 3D viewport to pick any of the 6 lanes!
      this.mountEl.onpointerdown = (e) => {
        if (!this.running) return;
        const rect = this.mountEl.getBoundingClientRect();
        const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
        const lane = Math.max(0, Math.min(5, Math.floor(rel * 6)));
        this.player.targetLane = lane;
        this.host.playRaceSfx('steer');
      };

      this._onResize = () => {
        if (!this.renderer || !this.mountEl) return;
        const w = this.mountEl.clientWidth || 680;
        const h = this.mountEl.clientHeight || 380;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      };
      window.addEventListener('resize', this._onResize);
    }

    steer(delta) {
      if (this.phase === 'LOBBY') return;
      const next = Math.max(0, Math.min(5, this.player.targetLane + delta));
      if (next !== this.player.targetLane) {
        this.player.targetLane = next;
        this.player.driftDir = delta;
        this.host.playRaceSfx('steer');
      }
    }

    setDrift(on) {
      if (this.phase !== 'RACE') return;
      if (!on && this.player.driftActive && this.player.driftCharge >= 0.45) {
        // Release Drift -> Mini-Turbo or Blue Fire!
        if (this.player.driftCharge >= 0.95) {
          this.player.blueFireTimer = Math.max(this.player.blueFireTimer, 2.2);
          this.host.showOverlayBanner('🔵 PERFECT DRIFT → BLUE FIRE TURBO!!', 'bg-cyan-400 text-slate-950', 1400);
        } else {
          this.player.nitroTimer = Math.max(this.player.nitroTimer, 1.5);
          this.host.showOverlayBanner('🔥 DRIFT MINI-TURBO!!', 'bg-amber-400 text-slate-950', 1100);
        }
        this.host.playRaceSfx('nitro');
      }
      this.player.driftActive = Boolean(on);
      if (!on) this.player.driftCharge = 0;
    }

    triggerCenterAction() {
      if (this.phase === 'LOBBY') {
        this.launchRaceFromGrid();
        return;
      }
      if (this.activeGate) {
        if (!this.activeGate.dashing) {
          this.activeGate.dashing = true;
          this.host.playRaceSfx('powerup');
        }
        return;
      }
      if (this.player.nitroGauge >= 50) {
        this.player.nitroGauge = Math.max(0, this.player.nitroGauge - 50);
        this.player.blueFireTimer = Math.max(this.player.blueFireTimer, 2.6 * this.nitroPower);
        this.shakeTimer = 0.25;
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🔵 BLUE FIRE NITRO BOOST!!', 'bg-cyan-400 text-slate-950', 1400);
      }
    }

    launchRaceFromGrid() {
      if (this.phase !== 'LOBBY') return;
      this.phase = 'RACE';
      this.startLights.forEach((m) => m.color.setHex(0x22c55e));
      document.getElementById('rcCtrLobbyBox').classList.add('hidden');
      this.host.playRaceSfx('start');
      this.host.showOverlayBanner('🚦 GO!! 6-LANE CTR RACE START!!', 'bg-emerald-400 text-slate-950', 1500);
    }

    // ==================== COMBAT ITEMS (CRATES, MISSILES, TNT, BLUE FIRE, SHIELD) ====================
    rollMysteryItem() {
      const rank = this.getPlayerRank();
      const pool = rank >= 4
        ? ['blue_fire', 'missile', 'blue_fire', 'shield']
        : (rank === 1 ? ['tnt', 'shield', 'blue_fire', 'tnt'] : ['missile', 'blue_fire', 'tnt', 'shield']);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      this.player.heldItem = ITEMS[pick];
      this.syncItemButton();
      this.host.playRaceSfx('powerup');
      this.host.showOverlayBanner('🎁 ได้ไอเทม: ' + this.player.heldItem.icon + ' ' + this.player.heldItem.label + '!', 'bg-amber-400 text-slate-950', 1300);
    }

    syncItemButton() {
      const btn = document.getElementById('rcCtrItemBtn');
      if (!btn) return;
      const it = this.player.heldItem;
      if (it) {
        btn.disabled = false;
        btn.className = 'kid-bouncy-btn py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 border-2 border-yellow-300 text-white font-black text-xs animate-pulse select-none';
        btn.textContent = it.icon + ' ใช้: ' + it.label + ' (E)';
      } else {
        btn.disabled = true;
        btn.className = 'kid-bouncy-btn py-2.5 rounded-xl bg-slate-800 border border-cyan-400/50 text-slate-400 font-black text-xs disabled:opacity-50 select-none';
        btn.textContent = '🎁 ไอเทม: ว่าง (ชนกล่อง ?)';
      }
    }

    useHeldItem() {
      if (this.phase !== 'RACE' || !this.player.heldItem) return;
      const it = this.player.heldItem;
      this.player.heldItem = null;
      this.syncItemButton();

      if (it.id === 'blue_fire') {
        this.player.blueFireTimer = Math.max(this.player.blueFireTimer, 3.4 * this.nitroPower);
        this.shakeTimer = 0.28;
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🔵 ULTRA BLUE FIRE TURBO!!', 'bg-cyan-400 text-slate-950', 1600);
      } else if (it.id === 'shield') {
        this.player.shieldTimer = 7.0;
        this.host.playRaceSfx('powerup');
        this.host.showOverlayBanner('🛡️ เปิดโล่พลาสมา กัน TNT และจรวด!', 'bg-sky-400 text-slate-950', 1500);
      } else if (it.id === 'tnt') {
        this.spawnTntAt(this.player.laneX, this.player.dist - 6, 'player');
        this.host.playRaceSfx('steer');
        this.host.showOverlayBanner('💣 วางกับดัก TNT ด้านหลังแล้ว!', 'bg-orange-500 text-white', 1200);
      } else if (it.id === 'missile') {
        // Lock onto closest racer ahead!
        const ahead = this.aiRacers
          .filter((a) => a.dist > this.player.dist - 5)
          .sort((a, b) => a.dist - b.dist)[0] || this.aiRacers[0];
        this.spawnMissile(this.player, ahead);
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🚀 ยิงจรวดล็อกเป้าใส่ ' + ahead.name + '!!', 'bg-rose-500 text-white', 1400);
      }
    }

    spawnTntAt(x, dist, ownerId) {
      const m = new this.T.Mesh(
        new this.T.BoxGeometry(2.1, 2.1, 2.1),
        new this.T.MeshStandardMaterial({ map: this.tntTex, roughness: 0.4 })
      );
      m.position.set(x, 1.05, -(dist - this.player.dist));
      this.scene.add(m);
      this.tnts.push({ mesh: m, x, dist, ownerId, alive: true });
    }

    spawnMissile(shooter, target) {
      const T = this.T;
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 2.4, 8), new T.MeshBasicMaterial({ color: 0xef4444 }));
      body.rotation.x = Math.PI / 2;
      g.add(body);
      const tip = new T.Mesh(new T.ConeGeometry(0.32, 0.75, 8), new T.MeshBasicMaterial({ color: 0xfde047 }));
      tip.rotation.x = -Math.PI / 2;
      tip.position.z = -1.5;
      g.add(tip);
      g.position.set(shooter.laneX, 1.2, -(shooter.dist - this.player.dist));
      this.scene.add(g);
      this.missiles.push({ mesh: g, x: shooter.laneX, dist: shooter.dist + 3, target, shooterId: shooter.id, alive: true });
    }

    spawnBurst3D(x, y, z, colorHex, count) {
      const T = this.T;
      const n = count || 10;
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(new T.BoxGeometry(0.42, 0.42, 0.42), new T.MeshBasicMaterial({ color: colorHex }));
        m.position.set(x, y, z);
        this.scene.add(m);
        this.particles.push({
          mesh: m,
          vx: (Math.random() - 0.5) * 14,
          vy: 3 + Math.random() * 8,
          vz: (Math.random() - 0.5) * 14,
          life: 0.55
        });
      }
    }

    getStandings() {
      return this.allRacers.slice().sort((a, b) => b.dist - a.dist);
    }

    getPlayerRank() {
      const st = this.getStandings();
      return st.findIndex((r) => r.isPlayer) + 1;
    }

    updateStandingsUi() {
      const st = this.getStandings();
      const rank = st.findIndex((r) => r.isPlayer) + 1;
      const rPill = document.getElementById('rcCtrRankPill');
      if (rPill) rPill.textContent = (rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : '🏁'))) + ' อันดับ ' + rank + ' / 6';

      const bPill = document.getElementById('rcCtrBiomePill');
      if (bPill) bPill.textContent = this.biome.icon + ' ' + this.biome.name + ' • ' + Math.min(TRACK_STUDS, Math.round(this.player.dist)) + ' / ' + TRACK_STUDS + 'm';

      const mini = document.getElementById('rcCtrMiniBoard');
      if (mini) {
        mini.innerHTML = st.map((r, i) =>
          '<span class="' + (r.isPlayer ? 'text-yellow-300 font-black' : 'text-slate-300') + '">' + (i + 1) + '.' + r.name.slice(0, 7) + '</span>'
        ).join(' · ');
      }
      if (this.stadiumArch && this.stadiumArch.userData.updateBoard) {
        this.stadiumArch.userData.updateBoard(this.biome, st);
      }
    }

    // ==================== MAIN 60FPS PHYSICS & RENDER LOOP ====================
    loop(ts) {
      if (!this.running || this.disposed) return;
      const dt = Math.min(0.05, Math.max(0.005, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.elapsed += dt;

      this.update(dt);
      this.renderer.render(this.scene, this.camera);
      if (this.running) this.rafId = requestAnimationFrame((n) => this.loop(n));
    }

    update(dt) {
      const p = this.player;

      // 1. 10-Second Starting Grid Lobby Phase
      if (this.phase === 'LOBBY') {
        this.lobbyTimer -= dt;
        const sec = Math.max(1, Math.ceil(this.lobbyTimer));
        const cntEl = document.getElementById('rcCtrLobbyCount');
        if (cntEl) cntEl.textContent = String(sec);
        if (this.lobbyTimer <= 3) this.startLights.forEach((m) => m.color.setHex(0xfacc15));
        if (this.lobbyTimer <= 0) this.launchRaceFromGrid();
        // Smooth grid camera pan
        this.camera.position.set(p.laneX + Math.sin(this.elapsed * 0.9) * 3.5, 6.8, 12.5);
        this.camera.lookAt(0, 1.5, -8);
        return;
      }

      // 2. Biome Transitions across 5,568 Studs (Grand Circuit Mode)
      if (this.isGrandCircuit) {
        const nextBiomeIdx = Math.min(4, Math.floor((p.dist / TRACK_STUDS) * 5));
        if (nextBiomeIdx !== this.biomeIdx) {
          this.biomeIdx = nextBiomeIdx;
          this.applyBiomeVisuals(BIOMES[nextBiomeIdx]);
          this.host.playRaceSfx('powerup');
          this.host.showOverlayBanner('🌍 เข้าสู่ไบโอมใหม่: ' + this.biome.icon + ' ' + this.biome.name + '!', 'bg-indigo-500 text-white', 1800);
        }
      }

      // 3. Player Timers, Bullet Time & Speed
      if (p.blueFireTimer > 0) p.blueFireTimer = Math.max(0, p.blueFireTimer - dt);
      if (p.nitroTimer > 0) p.nitroTimer = Math.max(0, p.nitroTimer - dt);
      if (p.spinTimer > 0) p.spinTimer = Math.max(0, p.spinTimer - dt);
      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      const inBullet = Boolean(this.activeGate && !this.activeGate.dashing);
      const paceFactor = inBullet ? (this.pace.roadFactor || 0.36) : 1.0;

      let tgtSpd = p.baseSpeed;
      if (this.activeGate && this.activeGate.dashing) tgtSpd = p.baseSpeed * 1.48;
      else if (inBullet) tgtSpd = p.baseSpeed * paceFactor;
      else if (p.spinTimer > 0) tgtSpd = p.baseSpeed * 0.38;
      else if (p.blueFireTimer > 0) tgtSpd = p.baseSpeed * 1.62;
      else if (p.nitroTimer > 0) tgtSpd = p.baseSpeed * 1.32;

      p.speed += (tgtSpd - p.speed) * Math.min(1, dt * 6.5);
      p.dist += p.speed * dt;
      p.nitroGauge = Math.min(100, p.nitroGauge + dt * 3.5);

      // Lane steering + Drift charging
      const targetX = LANE_X[p.targetLane];
      const prevX = p.laneX;
      p.laneX += (targetX - p.laneX) * Math.min(1, dt * 12);
      p.lane = Math.max(0, Math.min(5, Math.round((p.laneX + 10) / 4)));
      const steerVel = p.laneX - prevX;

      if (p.driftActive && p.spinTimer <= 0 && !inBullet) {
        p.driftCharge = Math.min(1.0, p.driftCharge + dt * 0.72);
        if (Math.random() < 0.55) {
          this.spawnBurst3D(p.laneX, 0.35, 2.2, p.driftCharge > 0.85 ? 0x22d3ee : 0xfacc15, 2);
        }
      }
      const dw = document.getElementById('rcCtrDriftWrap');
      if (dw) {
        dw.classList.toggle('hidden', !p.driftActive);
        dw.classList.toggle('flex', p.driftActive);
        const dp = document.getElementById('rcCtrDriftPct');
        if (dp) dp.textContent = Math.round(p.driftCharge * 100) + '%';
      }

      // Player Mesh Visuals (Drift Angle, Spinout, Exhaust Flames, Shield)
      p.mesh.position.set(p.laneX, 0, 0);
      if (p.spinTimer > 0) {
        p.mesh.rotation.y += dt * 14;
      } else {
        const driftYaw = p.driftActive ? ((p.driftDir || 1) * -0.26) : (-steerVel * 0.35);
        p.mesh.rotation.y += (driftYaw - p.mesh.rotation.y) * Math.min(1, dt * 10);
      }
      p.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * (p.speed * 0.14); });
      const flamesOn = p.blueFireTimer > 0 || p.nitroTimer > 0 || p.driftActive;
      p.mesh.userData.flameMat.color.setHex(p.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
      p.mesh.userData.flames.forEach((fl) => {
        fl.visible = flamesOn;
        if (flamesOn) fl.scale.set(1, 0.8 + Math.random() * 0.8, 1);
      });
      p.mesh.userData.shieldDome.visible = p.shieldTimer > 0;
      if (p.shieldTimer > 0) p.mesh.userData.shieldDome.rotation.y += dt * 3;

      // Scroll Road, Landmarks & Stadium Jumbotron
      this.roadTex.offset.y = (this.roadTex.offset.y - (p.speed * dt * 0.055)) % 1;
      this.startArch.position.z = -(14 - p.dist);
      this.startArch.visible = this.startArch.position.z < 30;

      this.stadiumArch.position.z += p.speed * dt;
      if (this.stadiumArch.position.z > 22) {
        this.stadiumArch.position.z = -180;
        this.updateStandingsUi();
      }

      this.props.forEach((pr) => {
        pr.grp.position.z += p.speed * dt;
        pr.cap.rotation.y += dt * 2;
        if (pr.grp.position.z > 20) pr.grp.position.z -= 264;
      });

      // 4. Update 5 Tactical AI Racers
      this.aiRacers.forEach((ai) => {
        if (ai.blueFireTimer > 0) ai.blueFireTimer = Math.max(0, ai.blueFireTimer - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        ai.decisionCd -= dt;

        // Tactical decisions: dodge TNT, pick English Split-Gate, overtake
        if (ai.decisionCd <= 0) {
          ai.decisionCd = 0.65 + Math.random() * 0.7;
          const tntAhead = this.tnts.find((t) => t.alive && Math.abs(t.x - ai.laneX) < 2.2 && t.dist > ai.dist && t.dist - ai.dist < 38);
          if (tntAhead) {
            ai.targetLane = Math.max(0, Math.min(5, ai.lane + (ai.lane > 2 ? -1 : 1)));
          } else if (this.activeGate && this.activeGate.dist > ai.dist && this.activeGate.dist - ai.dist < 85) {
            const pickRight = Math.random() < ai.smart;
            const doorIdx = pickRight ? this.activeGate.correctDoor : Math.floor(Math.random() * 3);
            ai.targetLane = doorIdx * 2 + (Math.random() < 0.5 ? 0 : 1);
          } else if (Math.random() < 0.35) {
            ai.targetLane = Math.max(0, Math.min(5, ai.lane + (Math.random() < 0.5 ? -1 : 1)));
          }
          // AI occasionally drops a TNT trap if ahead of player (gentler in Kids mode)
          if (ai.dist > p.dist + 18 && ai.dist < p.dist + 70 && Math.random() < (window.isKidMode ? 0.03 : 0.07)) {
            this.spawnTntAt(ai.laneX, ai.dist - 5, ai.id);
          }
        }

        // Rubber-band slightly so race stays thrilling right to 5,568m!
        const gap = ai.dist - p.dist;
        const rubber = gap > 95 ? 0.91 : (gap < -95 ? 1.09 : 1.0);
        let aiTgt = ai.baseSpeed * rubber * paceFactor;
        if (ai.spinTimer > 0) aiTgt *= 0.35;
        else if (ai.blueFireTimer > 0) aiTgt *= 1.38;

        ai.speed += (aiTgt - ai.speed) * Math.min(1, dt * 5);
        ai.dist += ai.speed * dt;
        ai.laneX += (LANE_X[ai.targetLane] - ai.laneX) * Math.min(1, dt * 7);
        ai.lane = Math.max(0, Math.min(5, Math.round((ai.laneX + 10) / 4)));

        const relZ = -(ai.dist - p.dist);
        ai.mesh.visible = relZ > -220 && relZ < 30;
        ai.mesh.position.set(ai.laneX, 0, relZ);
        if (ai.spinTimer > 0) ai.mesh.rotation.y += dt * 14;
        else ai.mesh.rotation.y = -(LANE_X[ai.targetLane] - ai.laneX) * 0.08;
        ai.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 16; });
        ai.mesh.userData.flameMat.color.setHex(ai.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
        ai.mesh.userData.flames.forEach((fl) => { fl.visible = ai.blueFireTimer > 0 || ai.speed > 155; });
      });

      // 5. Spawn & Update Mystery Crates (?) across all 6 lanes
      if (p.dist >= this.nextCrateDist && p.dist < TRACK_STUDS - 260) {
        this.nextCrateDist += 290;
        const spawnD = p.dist + 165;
        [0, 2, 4].forEach((offset) => {
          const ln = offset + (Math.random() < 0.5 ? 0 : 1);
          const m = new this.T.Mesh(
            new this.T.BoxGeometry(2.2, 2.2, 2.2),
            new this.T.MeshStandardMaterial({ map: this.crateTex, emissive: 0xd97706, emissiveIntensity: 0.25 })
          );
          m.position.set(LANE_X[ln], 1.3, -(spawnD - p.dist));
          this.scene.add(m);
          this.crates.push({ mesh: m, x: LANE_X[ln], dist: spawnD, taken: false });
        });
      }

      for (let i = this.crates.length - 1; i >= 0; i--) {
        const cr = this.crates[i];
        cr.mesh.position.z = -(cr.dist - p.dist);
        cr.mesh.rotation.y += dt * 2.4;
        cr.mesh.position.y = 1.3 + Math.sin(this.elapsed * 5 + i) * 0.22;

        if (!cr.taken && Math.abs(cr.dist - p.dist) < 4.5 && Math.abs(cr.x - p.laneX) < 2.2) {
          cr.taken = true;
          this.coins += 10;
          this.score += 40;
          this.spawnBurst3D(cr.x, 1.4, 0, 0xfacc15, 10);
          if (!p.heldItem) this.rollMysteryItem();
          else {
            p.nitroGauge = Math.min(100, p.nitroGauge + 30);
            this.host.playRaceSfx('coin');
          }
        }
        if (cr.taken || cr.dist < p.dist - 25) {
          this.scene.remove(cr.mesh);
          this.crates.splice(i, 1);
        }
      }

      // 6. Update TNT Traps & Homing Missiles
      for (let i = this.tnts.length - 1; i >= 0; i--) {
        const t = this.tnts[i];
        t.mesh.position.z = -(t.dist - p.dist);
        if (t.alive) {
          this.allRacers.forEach((r) => {
            if (!t.alive || r.id === t.ownerId) return;
            if (Math.abs(r.dist - t.dist) < 4.0 && Math.abs(r.laneX - t.x) < 2.1) {
              t.alive = false;
              this.spawnBurst3D(t.x, 1.4, -(t.dist - p.dist), 0xf97316, 16);
              if (r.shieldTimer > 0 || r.blueFireTimer > 0) {
                if (r.isPlayer) this.host.showOverlayBanner('🛡️ โล่/Blue Fire ชน TNT แตกกระจาย!', 'bg-sky-400 text-slate-950', 1100);
              } else {
                r.spinTimer = r.isPlayer ? 1.1 : 1.7;
                if (r.isPlayer) {
                  this.shakeTimer = 0.35;
                  this.host.playRaceSfx('bump');
                  this.host.showOverlayBanner('💥 โดนกับดัก TNT! กด Nitro สปีดคืนเลย!', 'bg-rose-600 text-white', 1300);
                } else {
                  this.score += 85;
                  this.host.playRaceSfx('coin');
                  this.host.showOverlayBanner('💥 ' + r.name + ' เหยียบกับดัก TNT ของคุณ! (+85)', 'bg-emerald-400 text-slate-950', 1400);
                }
              }
            }
          });
        }
        if (!t.alive || t.dist < p.dist - 25) {
          this.scene.remove(t.mesh);
          this.tnts.splice(i, 1);
        }
      }

      for (let i = this.missiles.length - 1; i >= 0; i--) {
        const m = this.missiles[i];
        m.dist += 290 * dt;
        if (m.target) m.x += (m.target.laneX - m.x) * Math.min(1, dt * 8);
        m.mesh.position.set(m.x, 1.2, -(m.dist - p.dist));
        if (m.target && Math.abs(m.dist - m.target.dist) < 5.5 && Math.abs(m.x - m.target.laneX) < 2.6) {
          m.alive = false;
          m.target.spinTimer = 1.9;
          this.score += 110;
          this.shakeTimer = 0.25;
          this.spawnBurst3D(m.target.laneX, 1.6, -(m.target.dist - p.dist), 0xef4444, 18);
          this.host.playRaceSfx('bump');
          this.host.showOverlayBanner('🚀 จรวดซัด ' + m.target.name + ' หมุนติ้ว! (+110)', 'bg-amber-400 text-slate-950', 1500);
        }
        if (!m.alive || m.dist > p.dist + 210) {
          this.scene.remove(m.mesh);
          this.missiles.splice(i, 1);
        }
      }

      // 7. English Split-Gate Spawning & Resolution
      if (!this.activeGate && this.qIndex < this.questions.length && p.dist >= this.nextGateDist && p.dist < TRACK_STUDS - 340) {
        const q = this.questions[this.qIndex];
        const opts = q.options.slice(0, 3);
        const correctDoor = opts.findIndex((o) => String(o) === String(q.answer));
        const gateDist = p.dist + (this.pace.pauseAtY > 0 ? 115 : Math.round(145 / Math.max(0.45, this.pace.roadFactor)));
        const mesh = buildSplitGate3D(this.T, opts, q.prompt);
        mesh.position.set(0, 0, -(gateDist - p.dist));
        this.scene.add(mesh);

        this.activeGate = { q, options: opts, correctDoor, dist: gateDist, mesh, dashing: false, speakText: q.speakText };
        document.getElementById('rcQBadgeLabel').textContent = '🚦 ประตูคำศัพท์ 6 เลน (' + (this.qIndex + 1) + '/' + this.questions.length + ') • เลือกช่องแล้วกด ⚡ พุ่งชนเลย!';
        document.getElementById('rcQRematchPill').classList.toggle('hidden', !q.isRematch);
        document.getElementById('rcQuestionText').textContent = q.prompt;
        document.getElementById('rcQuestionIpa').textContent = q.ipa || '';
        document.getElementById('rcQuestionBanner').classList.remove('hidden');

        this.clearSpeakTimers();
        if (q.speakText && typeof window.speakText === 'function') {
          window.speakText(q.speakText, window.isKidMode ? 0.88 : 0.96);
          this.echoTimer = setTimeout(() => {
            if (this.running && this.activeGate && this.activeGate.q === q) window.speakText(q.speakText, 0.70);
          }, 2200);
        }
      }

      if (this.activeGate) {
        const g = this.activeGate;
        // Pause-Wait mode holds gate gently in front of player until they press Dash
        if (this.pace.pauseAtY > 0 && !g.dashing && (g.dist - p.dist) < 34) {
          g.dist = p.dist + 34;
        }
        g.mesh.position.z = -(g.dist - p.dist);

        // Highlight targeted 2-lane portal
        const targetedDoor = Math.floor(p.lane / 2);
        g.mesh.userData.doors.forEach((dr) => {
          dr.mesh.scale.setScalar(dr.idx === targetedDoor ? 1.07 : 0.96);
        });

        if (p.dist >= g.dist) {
          this.clearSpeakTimers();
          const chosenDoor = Math.max(0, Math.min(2, Math.floor(p.lane / 2)));
          const chosenText = g.options[chosenDoor];
          const q = g.q;
          const isCorrect = String(chosenText) === String(q.answer);
          const wordLabel = q.word || q.prompt;

          this.totalAnswered++;
          this.recordVocabLog(q, isCorrect);
          if (!q.isMath && q.id && !q.isRematch) this.srsResults.push({ id: q.id, type: 'vocab', isCorrect });

          if (isCorrect) {
            this.correctCount++;
            this.combo++;
            const pts = (q.isRematch ? 170 : 150) + this.combo * 25;
            this.score += pts;
            p.blueFireTimer = Math.max(p.blueFireTimer, 2.8 * this.nitroPower);
            p.nitroGauge = Math.min(100, p.nitroGauge + 35);
            this.shakeTimer = 0.22;
            this.spawnBurst3D(p.laneX, 2.0, 0, 0x22d3ee, 16);
            this.host.playRaceSfx('nitro');
            this.host.showOverlayBanner('🔵 ถูกต้อง! ' + wordLabel + ' = ' + q.answer + ' → BLUE FIRE (+' + pts + ')', 'bg-emerald-400 text-slate-950', 2600);
          } else {
            this.combo = 0;
            p.spinTimer = 0.75;
            this.host.playRaceSfx('bump');
            const qKey = q.id || q.prompt;
            if (!q.isRematch && !this.rematchIds[qKey] && this.rematchCount < 3) {
              this.rematchIds[qKey] = true;
              this.rematchCount++;
              const rq = Object.assign({}, q, { isRematch: true, options: window.shuffle(q.options.slice()) });
              this.questions.splice(Math.min(this.questions.length, this.qIndex + 2), 0, rq);
            }
            this.host.showOverlayBanner('💡 จำไว้นะ! ' + wordLabel + ' = ' + q.answer, 'bg-amber-400 text-slate-950', 2600);
          }

          if (q.speakText && typeof window.speakText === 'function') {
            this.postSpeakTimer = setTimeout(() => { if (this.running) window.speakText(q.speakText, 0.84); }, 250);
          }

          this.scene.remove(g.mesh);
          this.activeGate = null;
          this.qIndex++;
          this.nextGateDist = p.dist + this.gateInterval;
          document.getElementById('rcQuestionBanner').classList.add('hidden');
        }
      }

      // 8. Update 3D Burst Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.vy -= 18 * dt;
        pt.life -= dt;
        pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.6));
        if (pt.life <= 0) {
          this.scene.remove(pt.mesh);
          this.particles.splice(i, 1);
        }
      }

      // 9. Dynamic Chase Camera (FOV widens on Blue Fire Turbo + Shake)
      const targetFov = p.blueFireTimer > 0 ? 74 : (p.nitroTimer > 0 ? 68 : 62);
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();

      const shkX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 0.65 : 0;
      const shkY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
      this.camera.position.x += ((p.laneX * 0.72 + shkX) - this.camera.position.x) * Math.min(1, dt * 8);
      this.camera.position.y = 6.2 + shkY;
      this.camera.position.z = 11.4;
      this.camera.lookAt(p.laneX * 0.55, 1.9, -18);

      // 10. Sync Shared HUD Bars & Buttons
      const pct = Math.min(1, p.dist / TRACK_STUDS);
      const lap = pct >= 0.5 ? 2 : 1;
      document.getElementById('rcHudLap').textContent = lap + '/2';
      document.getElementById('rcHudDist').textContent = Math.round(pct * 100) + '%';
      document.getElementById('rcHudCoins').textContent = '💰' + this.coins;
      document.getElementById('rcHudScore').textContent = this.score;
      document.getElementById('rcPlayerBar').style.width = Math.round(pct * 100) + '%';
      const leadAi = Math.max.apply(null, this.aiRacers.map((a) => a.dist));
      document.getElementById('rcRivalBar').style.width = Math.min(100, Math.round((leadAi / TRACK_STUDS) * 100)) + '%';

      const kmhEl = document.getElementById('rcCtrKmh');
      if (kmhEl) kmhEl.textContent = Math.round(p.speed * 1.45) + ' KM/H';

      const pill = document.getElementById('rcHudPhasePill');
      if (pill) {
        if (this.activeGate) { pill.textContent = '🐢 SPLIT-GATE'; pill.className = 'px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px]'; }
        else if (p.blueFireTimer > 0) { pill.textContent = '🔵 BLUE FIRE!'; pill.className = 'px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-[10px] animate-pulse'; }
        else { pill.textContent = '🏎️ CTR 6-LANE'; pill.className = 'px-2 py-0.5 rounded-full bg-indigo-600/80 text-white font-bold text-[10px]'; }
      }

      const btn = document.getElementById('rcBtnNitro');
      if (btn) {
        if (this.activeGate) {
          btn.disabled = false;
          btn.className = 'kid-bouncy-btn py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-400 border-2 border-white font-extrabold text-sm text-slate-950 shadow-lg animate-pulse select-none';
          btn.innerHTML = '⚡ พุ่งชนเลย!';
        } else {
          const np = Math.round(p.nitroGauge);
          btn.disabled = np < 50;
          btn.className = 'kid-bouncy-btn py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 disabled:opacity-40 border border-cyan-300/60 font-extrabold text-sm text-white select-none';
          btn.innerHTML = '🔵 BLUE FIRE <span>' + np + '%</span>';
        }
      }

      if (Math.floor(this.elapsed * 4) !== this._lastRankTick) {
        this._lastRankTick = Math.floor(this.elapsed * 4);
        this.updateStandingsUi();
      }

      // 11. Finish Line at 5,568 Studs!
      if (p.dist >= TRACK_STUDS) {
        const finalRank = this.getPlayerRank();
        const won = finalRank <= 2; // Podium Top 2 or 1st counts as Victory!
        this.score += (7 - finalRank) * 60;
        const snap = {
          world: this.cfg.world,
          carId: this.cfg.carId,
          racerName: this.cfg.racerName,
          score: this.score,
          coins: this.coins,
          correctCount: this.correctCount,
          totalAnswered: this.totalAnswered,
          srsResults: this.srsResults,
          vocabLog: Object.values(this.vocabLog),
          ctrRank: finalRank
        };
        this.dispose();
        this.host.finishFromCtr3d(won, snap);
      }
    }

    recordVocabLog(q, isCorrect) {
      const key = q.id || q.prompt;
      if (!this.vocabLog[key]) {
        this.vocabLog[key] = {
          id: key, word: q.word || q.prompt, prompt: q.prompt, ipa: q.ipa || '',
          answer: q.answer, speakText: q.speakText || '', isMath: Boolean(q.isMath),
          firstWrong: !isCorrect, solvedOnRematch: false, everCorrect: isCorrect, attempts: 1
        };
      } else {
        const rec = this.vocabLog[key];
        rec.attempts++;
        if (isCorrect) { rec.everCorrect = true; if (rec.firstWrong) rec.solvedOnRematch = true; }
      }
    }

    clearSpeakTimers() {
      if (this.echoTimer) { clearTimeout(this.echoTimer); this.echoTimer = null; }
      if (this.postSpeakTimer) { clearTimeout(this.postSpeakTimer); this.postSpeakTimer = null; }
    }

    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.running = false;
      this.clearSpeakTimers();
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('resize', this._onResize);

      try {
        if (this.scene) {
          this.scene.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
              if (Array.isArray(o.material)) o.material.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
              else { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
            }
          });
        }
        if (this.renderer) this.renderer.dispose();
      } catch (e) {}

      const mount = document.getElementById('rcCtr3dMount');
      if (mount) { mount.innerHTML = ''; mount.classList.add('hidden'); }
      const hud = document.getElementById('rcCtr3dOverlay');
      if (hud) hud.classList.add('hidden');
      const bar = document.getElementById('rcCtrActionBar');
      if (bar) bar.classList.add('hidden');
      const oldCanvas = document.getElementById('rcCanvas');
      if (oldCanvas) oldCanvas.classList.remove('hidden');

      if (activeSession === this) activeSession = null;
    }
  }

  window.CTR3DEngine = {
    async start(host, config) {
      this.stop();
      const THREE = await ensureThree();
      activeSession = new CTR3DRaceSession(THREE, host, config);
      return activeSession;
    },
    stop() {
      if (activeSession) activeSession.dispose();
      activeSession = null;
    },
    steer(delta) { if (activeSession) activeSession.steer(delta); },
    centerAction() { if (activeSession) activeSession.triggerCenterAction(); },
    speakGate(rate) {
      if (activeSession && activeSession.activeGate && activeSession.activeGate.speakText && typeof window.speakText === 'function') {
        window.speakText(activeSession.activeGate.speakText, rate);
      }
    },
    isActive() { return Boolean(activeSession && activeSession.running); }
  };
})();