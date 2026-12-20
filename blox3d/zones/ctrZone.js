/**
 * blox3d/zones/ctrZone.js (v12.4 — Realistic GT Curved Circuit, Tough AI & English Focus Edition)
 * Blox3D Zone 7: CTR GT Grand Tour 3D (6 Lanes • 10,000m • Real 3D Curves/Hills • Shortcuts)
 * Upgrades:
 *   - Dynamic 3D Curved & Undulating Highway Ribbon (1:1 UV lockstep — zero visual judder!)
 *   - Zero-GC Pooled Props, Effects, Pre-baked 5-Biome Groups & Pre-baked Gate Textures (60FPS locked)
 *   - Realistic Sculpted GT Supercar Models (ExtrudeGeometry Coupe, Diffuser, Quad Exhausts, Brake Calipers)
 *   - Direct Snappy Analog Steering (immune to diagonal joystick slowdown)
 *   - Dedicated English Focus Bullet-Time Card (large bilingual choices + calm slow-mo + auto double speech)
 *   - Competitive Aggressive AI (uses Crates, Missiles w/ Warning, TNT, Turbo Pads & Shortcuts)
 *   - Dramatic 3D Item VFX (Target Lock-On Ring, Fireball Explosions, Shockwave Rings, AI Air-Flip Knockup)
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  const DISPLAY_METERS = 10000;
  const TRACK_LEN = 7200; // สนามยาวจุใจ (~1.5 - 2 นาที ผ่านครบ 5 ไบโอม)
  const TRACK_HALF_W = 13.4;
  const LANE_X = [-10.8, -6.5, -2.2, 2.2, 6.5, 10.8];

  const BIOMES = [
    {
      id: 'coastal', name: 'PACIFIC CRASH COVE', th: 'ชายฝั่งมหาสมุทร', icon: '🏝️',
      skyTop: '#0369a1', skyMid: '#38bdf8', skyHor: '#fef3c7', sunCol: '#fef08a',
      fog: 0x7dd3fc, fogDens: 0.0024, hemiSky: 0xe0f2fe, hemiGnd: 0x0c4a6e, sunHex: 0xfffbeb,
      roadA: '#3b4252', roadB: '#333a49', curbA: '#ef4444', curbB: '#f8fafc',
      groundHex: 0x0284c7, waterMode: true, lavaMode: false, accent: 0xfacc15, mtHex: 0x1e6091
    },
    {
      id: 'temple', name: 'TIGER CANYON TEMPLE', th: 'หุบเขาวิหารคบเพลิง', icon: '🐯',
      skyTop: '#1e1b4b', skyMid: '#9a3412', skyHor: '#fdba74', sunCol: '#fed7aa',
      fog: 0x451a03, fogDens: 0.0034, hemiSky: 0xfed7aa, hemiGnd: 0x292524, sunHex: 0xffedd5,
      roadA: '#44403c', roadB: '#3a3632', curbA: '#f59e0b', curbB: '#78350f',
      groundHex: 0x7c2d12, waterMode: false, lavaMode: false, accent: 0xf97316, mtHex: 0x7c2d12
    },
    {
      id: 'skyway', name: 'ALPINE HOT AIR SKYWAY', th: 'ทางด่วนลอยฟ้าหิมะ', icon: '🎈',
      skyTop: '#1d4ed8', skyMid: '#60a5fa', skyHor: '#e0f2fe', sunCol: '#ffffff',
      fog: 0xbae6fd, fogDens: 0.0022, hemiSky: 0xf0f9ff, hemiGnd: 0x64748b, sunHex: 0xffffff,
      roadA: '#334155', roadB: '#283548', curbA: '#38bdf8', curbB: '#f8fafc',
      groundHex: 0xcbd5e1, waterMode: false, lavaMode: false, accent: 0x38bdf8, mtHex: 0xe2e8f0
    },
    {
      id: 'valley', name: 'SAKURA WINDMILL VALLEY', th: 'หุบเขาซากุระกังหันลม', icon: '🌸',
      skyTop: '#0ea5e9', skyMid: '#7dd3fc', skyHor: '#dcfce7', sunCol: '#fef9c3',
      fog: 0xbaf0ff, fogDens: 0.0024, hemiSky: 0xf0fdf4, hemiGnd: 0x15803d, sunHex: 0xfffbeb,
      roadA: '#475569', roadB: '#3c485a', curbA: '#f472b6', curbB: '#fef08a',
      groundHex: 0x16a34a, waterMode: false, lavaMode: false, accent: 0xf472b6, mtHex: 0x15803d
    },
    {
      id: 'castle', name: 'OBSIDIAN LAVA FORTRESS', th: 'ปราสาทสะพานลาวา', icon: '🌋',
      skyTop: '#090418', skyMid: '#2e1065', skyHor: '#9a3412', sunCol: '#c084fc',
      fog: 0x2e1065, fogDens: 0.0038, hemiSky: 0xc084fc, hemiGnd: 0x9a3412, sunHex: 0xe9d5ff,
      roadA: '#1e1b4b', roadB: '#2a2466', curbA: '#c084fc', curbB: '#f97316',
      groundHex: 0xea580c, waterMode: false, lavaMode: true, accent: 0xc084fc, mtHex: 0x1e1b4b
    }
  ];

  // AI คู่แข่งสายโหด (สปีดจัด ดุดัน ชอบแย่งทางลัดและยิงไอเทม!)
  const AI_RIVALS = [
    { name: 'Shadow GT-R',   color: 0x1e293b, stripe: 0xef4444, glow: 0xef4444, pace: 1.045, smart: 0.84, aggro: 0.85 },
    { name: 'Rosso Viper',   color: 0xdc2626, stripe: 0xfef08a, glow: 0xf97316, pace: 1.025, smart: 0.80, aggro: 0.78 },
    { name: 'Nismo Phantom', color: 0xf8fafc, stripe: 0x0ea5e9, glow: 0x38bdf8, pace: 1.005, smart: 0.76, aggro: 0.70 },
    { name: 'Emerald Apex',  color: 0x10b981, stripe: 0xf8fafc, glow: 0x34d399, pace: 0.985, smart: 0.72, aggro: 0.65 },
    { name: 'Hyper Cortex',  color: 0x7e22ce, stripe: 0xfacc15, glow: 0xc084fc, pace: 1.060, smart: 0.88, aggro: 0.90 }
  ];

  const ITEMS = {
    missile:   { id: 'missile',   icon: '🚀', label: '🚀 ยิงจรวดล็อกเป้า!' },
    tnt:       { id: 'tnt',       icon: '💣', label: '💣 วางกับดัก TNT!' },
    blue_fire: { id: 'blue_fire', icon: '🔵', label: '🔵 เปิด BLUE FIRE!' },
    shield:    { id: 'shield',    icon: '🛡️', label: '🛡️ เปิดโล่พลาสมา!' }
  };

  // ==================== TRACK SPLINE: REAL 3D CURVES, HILLS & SHORTCUTS ====================
  function getCurvature(s) {
    if (s < 160 || s > TRACK_LEN - 200) return 0;
    return (
      Math.sin(s * 0.0038) * 0.0024 +
      Math.sin(s * 0.0094 + 1.1) * 0.0014 +
      Math.cos(s * 0.0019) * 0.0010
    );
  }

  function getElevation(s) {
    if (s < 140 || s > TRACK_LEN - 180) return 0;
    return Math.sin(s * 0.0056) * 5.5 + Math.cos(s * 0.0112) * 2.2;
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

  // ==================== PROCEDURAL TEXTURES ====================
  function createSkyDomeTex(T, b) {
    return makeCanvasTex(T, 256, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, b.skyTop);
      g.addColorStop(0.46, b.skyMid);
      g.addColorStop(0.62, b.skyHor);
      g.addColorStop(1.0, b.skyMid);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sx = W * 0.5, sy = H * 0.43;
      const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 32);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.35, b.sunCol);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 32, 0, Math.PI * 2); ctx.fill();
      if (b.id === 'castle' || b.id === 'temple') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 42; i++) ctx.fillRect((i * 47) % W, (i * 23) % (H * 0.42), 1.5, 1.5);
      }
    });
  }

  function createHighwayTex(T, b) {
    const tex = makeCanvasTex(T, 512, 256, (ctx, W, H) => {
      if (b.lavaMode) {
        ctx.fillStyle = 'rgba(20, 16, 56, 0.56)'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'; ctx.lineWidth = 4;
        for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else {
        ctx.fillStyle = b.roadA; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = b.roadB; ctx.fillRect(0, 0, W, H / 2);
        // Subtle tire grooves & asphalt micro-grain
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        const iw = W - 48;
        for (let ln = 0; ln < 6; ln++) {
          const cx = 24 + (iw / 6) * (ln + 0.5);
          ctx.fillRect(cx - 13, 0, 6, H); ctx.fillRect(cx + 7, 0, 6, H);
        }
        for (let i = 0; i < 220; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
          ctx.fillRect((i * 97) % W, (i * 53) % H, 3, 6);
        }
      }
      // Rumble curbs
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? b.curbA : b.curbB;
        ctx.fillRect(0, y, 24, 64); ctx.fillRect(W - 24, y, 24, 64);
      }
      // 6-lane crisp highway markings
      const iw = W - 48;
      for (let ln = 1; ln < 6; ln++) {
        const lx = 24 + (iw / 6) * ln;
        if (ln === 3) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(lx - 4, 0, 3, H); ctx.fillRect(lx + 1, 0, 3, H);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fillRect(lx - 2, 18, 4, 84); ctx.fillRect(lx - 2, 146, 4, 84);
        }
      }
    });
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function createOceanOrLavaTex(T, isLava) {
    const tex = makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = isLava ? '#7f1d1d' : '#0369a1'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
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

  function createPadTex(T, isShortcut) {
    return makeCanvasTex(T, 128, 256, (ctx, W, H) => {
      ctx.fillStyle = isShortcut ? '#312e81' : '#042f2e'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = isShortcut ? '#facc15' : '#22d3ee'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      for (let i = 0; i < 3; i++) {
        const y0 = 28 + i * 74;
        ctx.fillStyle = isShortcut ? (i === 0 ? '#fde047' : '#f472b6') : (i === 0 ? '#22d3ee' : '#4ade80');
        ctx.beginPath();
        ctx.moveTo(W / 2, y0); ctx.lineTo(W - 16, y0 + 44); ctx.lineTo(W - 16, y0 + 64);
        ctx.lineTo(W / 2, y0 + 22); ctx.lineTo(16, y0 + 64); ctx.lineTo(16, y0 + 44);
        ctx.closePath(); ctx.fill();
      }
      if (isShortcut) {
        ctx.fillStyle = '#ffffff'; ctx.font = '900 22px Prompt, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText('SHORTCUT', W / 2, H - 14);
      }
    });
  }

  function createCrateTex(T) {
    return makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#fcd34d'); g.addColorStop(1, '#b45309');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, W - 12, H - 12);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 78px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', W / 2, H / 2 + 4);
    });
  }

  function createTntTex(T) {
    return makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(8, 36, W - 16, 56);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 42px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TNT', W / 2, H / 2 + 2);
    });
  }

  // ==================== REALISTIC SCULPTED 3D GT SUPERCAR (EXTRUDE GEOMETRY) ====================
  function createSharedSupercarGeos(T) {
    // Sleek low-slung GT supercar side profile (X = length -2.6 to +2.6, Y = height 0.25 to 1.25)
    const bodyShape = new T.Shape();
    bodyShape.moveTo(-2.55, 0.28);
    bodyShape.lineTo(-2.55, 0.50);
    bodyShape.lineTo(-1.85, 0.74); // aerodynamic hood
    bodyShape.lineTo(-0.85, 0.86); // cowl
    bodyShape.lineTo(1.75, 0.92);  // rear deck
    bodyShape.lineTo(2.45, 0.86);  // tail lip
    bodyShape.lineTo(2.55, 0.42);  // rear diffuser bumper
    bodyShape.lineTo(2.42, 0.26);
    bodyShape.lineTo(-2.55, 0.28);

    const bodyGeo = new T.ExtrudeGeometry(bodyShape, {
      depth: 2.04, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 2
    });
    // Rotate so length is along Z (front = -Z, rear = +Z) and center width along X
    bodyGeo.translate(0, 0, -1.02);
    bodyGeo.rotateY(-Math.PI / 2);

    // Sculpted fastback glass cabin canopy
    const cabinShape = new T.Shape();
    cabinShape.moveTo(-1.05, 0.80);
    cabinShape.lineTo(-0.35, 1.32); // raked windshield
    cabinShape.lineTo(0.65, 1.34);  // sleek roofline
    cabinShape.lineTo(1.65, 0.88);  // fastback louver rear
    cabinShape.lineTo(-1.05, 0.80);

    const cabinGeo = new T.ExtrudeGeometry(cabinShape, {
      depth: 1.54, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2
    });
    cabinGeo.translate(0, 0, -0.77);
    cabinGeo.rotateY(-Math.PI / 2);

    return {
      bodyGeo,
      cabinGeo,
      splitterGeo: new T.BoxGeometry(2.42, 0.10, 5.15),
      diffuserGeo: new T.BoxGeometry(2.22, 0.28, 0.35),
      fenderGeo: new T.CylinderGeometry(0.60, 0.62, 0.46, 12, 1, false, 0, Math.PI),
      wingGeo: new T.BoxGeometry(2.48, 0.10, 0.56),
      wingEndGeo: new T.BoxGeometry(0.08, 0.34, 0.64),
      strutGeo: new T.BoxGeometry(0.10, 0.55, 0.22),
      mirrorGeo: new T.BoxGeometry(0.32, 0.14, 0.20),
      headGeo: new T.BoxGeometry(0.56, 0.12, 0.16),
      tailGeo: new T.BoxGeometry(2.08, 0.14, 0.12),
      exhaustGeo: new T.CylinderGeometry(0.10, 0.12, 0.32, 8),
      stripeGeo: new T.BoxGeometry(0.34, 0.04, 4.95),
      tireF: new T.CylinderGeometry(0.45, 0.45, 0.42, 14),
      tireR: new T.CylinderGeometry(0.50, 0.50, 0.50, 14),
      rimF: new T.CylinderGeometry(0.30, 0.30, 0.44, 8),
      rimR: new T.CylinderGeometry(0.34, 0.34, 0.52, 8),
      caliperGeo: new T.BoxGeometry(0.48, 0.22, 0.16),
      flameOut: new T.ConeGeometry(0.32, 2.5, 8),
      flameCore: new T.ConeGeometry(0.15, 1.5, 6),
      ugGeo: new T.PlaneGeometry(2.7, 4.9),
      shieldGeo: new T.SphereGeometry(3.0, 14, 10),
      matCarbon: new T.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.4 }),
      matGlass: new T.MeshStandardMaterial({ color: 0x0c192c, metalness: 0.85, roughness: 0.08 }),
      matChrome: new T.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.9, roughness: 0.12 }),
      matRim: new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.18 }),
      matCaliper: new T.MeshBasicMaterial({ color: 0xef4444 }),
      matHead: new T.MeshBasicMaterial({ color: 0xfef9c3 }),
      matTail: new T.MeshBasicMaterial({ color: 0xff1e42 }),
      matWhiteGlow: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }),
      matShield: new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, wireframe: true, blending: T.AdditiveBlending })
    };
  }

  function buildRealisticSupercar3D(T, bodyHex, stripeHex, glowHex, shared) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const matPaint = new T.MeshStandardMaterial({ color: bodyHex, metalness: 0.68, roughness: 0.18 });
    const matStripe = new T.MeshStandardMaterial({ color: stripeHex || 0xf8fafc, metalness: 0.35, roughness: 0.22 });

    // Sculpted GT Body + Glass Coupe Canopy
    const body = new T.Mesh(shared.bodyGeo, matPaint);
    rig.add(body);
    const cabin = new T.Mesh(shared.cabinGeo, shared.matGlass);
    rig.add(cabin);

    // Racing Hood/Roof Center Stripe
    const st = new T.Mesh(shared.stripeGeo, matStripe);
    st.position.set(0, 0.96, 0.02);
    rig.add(st);

    // Lower Carbon Splitter & Rear Diffuser
    const spl = new T.Mesh(shared.splitterGeo, shared.matCarbon);
    spl.position.set(0, 0.24, -0.05);
    rig.add(spl);
    const diff = new T.Mesh(shared.diffuserGeo, shared.matCarbon);
    diff.position.set(0, 0.36, 2.48);
    rig.add(diff);

    // Side Wing Mirrors
    [-1.08, 1.08].forEach((mx) => {
      const mr = new T.Mesh(shared.mirrorGeo, matPaint);
      mr.position.set(mx, 0.96, -0.58);
      rig.add(mr);
    });

    // Swan-Neck Carbon GT Wing + Paint Endplates
    const wing = new T.Mesh(shared.wingGeo, shared.matCarbon);
    wing.position.set(0, 1.44, 2.15);
    rig.add(wing);
    [-1.24, 1.24].forEach((wx) => {
      const ep = new T.Mesh(shared.wingEndGeo, matPaint);
      ep.position.set(wx, 1.44, 2.15);
      rig.add(ep);
    });
    [-0.62, 0.62].forEach((sx) => {
      const strut = new T.Mesh(shared.strutGeo, shared.matCarbon);
      strut.position.set(sx, 1.15, 2.15);
      rig.add(strut);
    });

    // Aggressive LED Headlights & Full-Width LED Taillight Bar
    [-0.78, 0.78].forEach((lx) => {
      const hl = new T.Mesh(shared.headGeo, shared.matHead);
      hl.position.set(lx, 0.56, -2.56);
      hl.rotation.y = lx > 0 ? -0.18 : 0.18;
      rig.add(hl);
    });
    const tl = new T.Mesh(shared.tailGeo, shared.matTail);
    tl.position.set(0, 0.74, 2.58);
    rig.add(tl);

    // Quad Chrome Exhaust Tips
    [-0.72, -0.46, 0.46, 0.72].forEach((ex) => {
      const pipe = new T.Mesh(shared.exhaustGeo, shared.matChrome);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.40, 2.60);
      rig.add(pipe);
    });

    // 4 Realistic Alloy Wheels + Red Brake Calipers + Turning Front Axles
    const wheels = [];
    const frontWheels = [];
    [[-1.22, -1.52, true], [1.22, -1.52, true], [-1.26, 1.42, false], [1.26, 1.42, false]].forEach(([wx, wz, isFront]) => {
      const piv = new T.Group();
      piv.position.set(wx, isFront ? 0.45 : 0.50, wz);
      const spin = new T.Group();
      const tire = new T.Mesh(isFront ? shared.tireF : shared.tireR, shared.matCarbon);
      tire.rotation.z = Math.PI / 2; spin.add(tire);
      const rim = new T.Mesh(isFront ? shared.rimF : shared.rimR, shared.matRim);
      rim.rotation.z = Math.PI / 2; spin.add(rim);
      const cal = new T.Mesh(shared.caliperGeo, shared.matCaliper);
      cal.position.set(0, 0.08, -0.12); piv.add(cal);
      piv.add(spin);
      root.add(piv);
      wheels.push(spin);
      if (isFront) frontWheels.push(piv);
    });

    // Underglow Neon Strip
    const ugMat = new T.MeshBasicMaterial({ color: glowHex || 0x22d3ee, transparent: true, opacity: 0.46, side: T.DoubleSide, blending: T.AdditiveBlending });
    const ug = new T.Mesh(shared.ugGeo, ugMat);
    ug.rotation.x = -Math.PI / 2; ug.position.y = 0.07; root.add(ug);

    // Dual Plasma Afterburner Flames
    const flames = [];
    const flameOuterMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
    [-0.58, 0.58].forEach((fx) => {
      const fg = new T.Group();
      const out = new T.Mesh(shared.flameOut, flameOuterMat); out.rotation.x = Math.PI / 2;
      const cor = new T.Mesh(shared.flameCore, shared.matWhiteGlow); cor.rotation.x = Math.PI / 2; cor.position.z = -0.4;
      fg.add(out, cor);
      fg.position.set(fx, 0.42, 3.85);
      fg.visible = false;
      rig.add(fg);
      flames.push(fg);
    });

    // Plasma Shield Dome
    const shieldDome = new T.Mesh(shared.shieldGeo, shared.matShield);
    shieldDome.position.y = 1.05; shieldDome.visible = false; root.add(shieldDome);

    root.userData = { rig, wheels, frontWheels, flames, flameOuterMat, shieldDome, ugMat };
    return root;
  }

  // ==================== DYNAMIC CURVED 3D HIGHWAY RIBBON ====================
  function buildDynamicHighwayMesh(T, roadMat, railMat, neonMat) {
    const SEGS = 44;
    const zSamples = [];
    for (let i = 0; i <= SEGS; i++) {
      const t = i / SEGS;
      // More vertex density near camera, wider spacing far away
      zSamples.push(-16 + Math.pow(t, 1.38) * 236);
    }

    function makeRibbonGeo(widthHalf) {
      const verts = new Float32Array((SEGS + 1) * 2 * 3);
      const uvs = new Float32Array((SEGS + 1) * 2 * 2);
      const indices = [];
      for (let i = 0; i < SEGS; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return { geo, verts, uvs, widthHalf };
    }

    const roadRib = makeRibbonGeo(TRACK_HALF_W + 0.5);
    const roadMesh = new T.Mesh(roadRib.geo, roadMat);
    roadMesh.frustumCulled = false;

    const railL = makeRibbonGeo(0.45);
    const railR = makeRibbonGeo(0.45);
    const railLMesh = new T.Mesh(railL.geo, railMat);
    const railRMesh = new T.Mesh(railR.geo, railMat);
    railLMesh.frustumCulled = false;
    railRMesh.frustumCulled = false;

    const neonL = makeRibbonGeo(0.18);
    const neonR = makeRibbonGeo(0.18);
    const neonLMesh = new T.Mesh(neonL.geo, neonMat);
    const neonRMesh = new T.Mesh(neonR.geo, neonMat);
    neonLMesh.frustumCulled = false;
    neonRMesh.frustumCulled = false;

    const group = new T.Group();
    group.add(roadMesh, railLMesh, railRMesh, neonLMesh, neonRMesh);

    function updateCurve(playerDist) {
      for (let i = 0; i <= SEGS; i++) {
        const dz = zSamples[i];
        const off = projectTrackOffset(playerDist, dz);
        const z = -dz;
        const vCoord = (playerDist + dz) / 22.0; // EXACT 1:1 lockstep UV!
        const vi = i * 6;
        const ui = i * 4;

        // Road surface
        roadRib.verts[vi]     = off.x - roadRib.widthHalf; roadRib.verts[vi + 1] = off.y; roadRib.verts[vi + 2] = z;
        roadRib.verts[vi + 3] = off.x + roadRib.widthHalf; roadRib.verts[vi + 4] = off.y; roadRib.verts[vi + 5] = z;
        roadRib.uvs[ui] = 0; roadRib.uvs[ui + 1] = vCoord;
        roadRib.uvs[ui + 2] = 1; roadRib.uvs[ui + 3] = vCoord;

        // Vertical Guardrails L & R
        const lx = off.x - (TRACK_HALF_W + 0.65);
        const rx = off.x + (TRACK_HALF_W + 0.65);
        railL.verts[vi] = lx; railL.verts[vi + 1] = off.y; railL.verts[vi + 2] = z;
        railL.verts[vi + 3] = lx; railL.verts[vi + 4] = off.y + 1.05; railL.verts[vi + 5] = z;

        railR.verts[vi] = rx; railR.verts[vi + 1] = off.y + 1.05; railR.verts[vi + 2] = z;
        railR.verts[vi + 3] = rx; railR.verts[vi + 4] = off.y; railR.verts[vi + 5] = z;

        neonL.verts[vi] = lx + 0.08; neonL.verts[vi + 1] = off.y + 0.78; neonL.verts[vi + 2] = z;
        neonL.verts[vi + 3] = lx + 0.08; neonL.verts[vi + 4] = off.y + 1.04; neonL.verts[vi + 5] = z;

        neonR.verts[vi] = rx - 0.08; neonR.verts[vi + 1] = off.y + 1.04; neonR.verts[vi + 2] = z;
        neonR.verts[vi + 3] = rx - 0.08; neonR.verts[vi + 4] = off.y + 0.78; neonR.verts[vi + 5] = z;
      }
      roadRib.geo.attributes.position.needsUpdate = true;
      roadRib.geo.attributes.uv.needsUpdate = true;
      railL.geo.attributes.position.needsUpdate = true;
      railR.geo.attributes.position.needsUpdate = true;
      neonL.geo.attributes.position.needsUpdate = true;
      neonR.geo.attributes.position.needsUpdate = true;
    }

    updateCurve(0);
    return { group, updateCurve };
  }

  // ==================== SCENIC 5-BIOME LANDMARK BUILDER (PRE-BUILT ONCE) ====================
  function buildScenicBiomeGroup(T, biomeId) {
    const grp = new T.Group();
    const items = [];

    const mWood = new T.MeshLambertMaterial({ color: 0x78350f });
    const mLeaf = new T.MeshLambertMaterial({ color: 0x15803d });
    const mSand = new T.MeshLambertMaterial({ color: 0xe6c883 });
    const mStone = new T.MeshLambertMaterial({ color: 0x57534e });
    const mGold = new T.MeshLambertMaterial({ color: 0xf59e0b });
    const mFire = new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending });
    const mWhite = new T.MeshLambertMaterial({ color: 0xf8fafc });
    const mPink = new T.MeshLambertMaterial({ color: 0xf472b6 });
    const mRed = new T.MeshLambertMaterial({ color: 0xe11d48 });
    const mDark = new T.MeshLambertMaterial({ color: 0x1e1b4b });
    const mPurple = new T.MeshBasicMaterial({ color: 0xc084fc });
    const mBalloons = [0xef4444, 0xfacc15, 0xec4899, 0x22c55e].map((c) => new T.MeshLambertMaterial({ color: c }));

    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const g = new T.Group();
      const baseDist = i * 18;
      let spinObj = null, floatObj = null, flameObj = null;

      if (biomeId === 'coastal') {
        // Coastal rocky headland + curved palm tree + beach resort billboard
        const islet = new T.Mesh(new T.CylinderGeometry(4.5, 6.2, 2.2, 7), mSand);
        islet.position.y = -0.9; g.add(islet);
        const tr = new T.Mesh(new T.CylinderGeometry(0.32, 0.54, 10, 6), mWood);
        tr.position.set(-side * 0.6, 4.8, 0); tr.rotation.z = side * 0.16; g.add(tr);
        for (let f = 0; f < 4; f++) {
          const a = (f / 4) * Math.PI * 2 + 0.4;
          const lf = new T.Mesh(new T.BoxGeometry(4.4, 0.22, 1.15), mLeaf);
          lf.position.set(-side * 1.4 + Math.cos(a) * 1.9, 9.6, Math.sin(a) * 1.9);
          lf.rotation.y = -a; lf.rotation.z = -0.36; g.add(lf);
        }
        // Distant cliff peak further out
        if (i % 3 === 0) {
          const cliff = new T.Mesh(new T.ConeGeometry(14, 24, 6), new T.MeshLambertMaterial({ color: 0x0f766e }));
          cliff.position.set(side * 22, 10, 0); g.add(cliff);
        }
      } else if (biomeId === 'temple') {
        const col = new T.Mesh(new T.BoxGeometry(2.6, 12.5, 2.6), mStone); col.position.y = 6.2; g.add(col);
        const cap = new T.Mesh(new T.BoxGeometry(3.3, 1.2, 3.3), mGold); cap.position.y = 12.6; g.add(cap);
        flameObj = new T.Mesh(new T.ConeGeometry(1.15, 3.2, 6), mFire); flameObj.position.y = 14.8; g.add(flameObj);
        if (i % 4 === 0 && side === -1) {
          const beam = new T.Mesh(new T.BoxGeometry(36, 2.6, 3.4), mStone);
          beam.position.set(18.5, 12.2, 0); g.add(beam);
        }
        if (i % 2 === 0) {
          const mesa = new T.Mesh(new T.CylinderGeometry(7, 13, 28, 6), new T.MeshLambertMaterial({ color: 0x9a3412 }));
          mesa.position.set(side * 24, 12, 0); g.add(mesa);
        }
      } else if (biomeId === 'skyway') {
        floatObj = new T.Group();
        floatObj.add(new T.Mesh(new T.SphereGeometry(4.8, 12, 10), mBalloons[i % 4]));
        const bsk = new T.Mesh(new T.BoxGeometry(1.7, 1.4, 1.7), mWood); bsk.position.y = -6.2; floatObj.add(bsk);
        floatObj.position.set(side * 7, 14 + (i % 3) * 3, 0); g.add(floatObj);
        const cl = new T.Mesh(new T.BoxGeometry(9.5, 2.4, 6.2), mWhite); cl.position.set(side * 2.5, 0.5, 0); g.add(cl);
        if (i % 3 === 0) {
          const peak = new T.Mesh(new T.ConeGeometry(16, 34, 5), mWhite);
          peak.position.set(side * 28, 12, 0); g.add(peak);
        }
      } else if (biomeId === 'valley') {
        const wall = new T.Mesh(new T.CylinderGeometry(1.9, 3.0, 12, 8), new T.MeshLambertMaterial({ color: 0xfef3c7 })); wall.position.y = 6; g.add(wall);
        const roof = new T.Mesh(new T.ConeGeometry(2.8, 3.6, 8), mRed); roof.position.y = 13.8; g.add(roof);
        spinObj = new T.Group(); spinObj.position.set(0, 10.2, 2.3);
        for (let b = 0; b < 4; b++) {
          const sl = new T.Mesh(new T.BoxGeometry(1.15, 5.6, 0.14), mWhite);
          const ang = (b * Math.PI) / 2; sl.rotation.z = ang;
          sl.position.set(Math.sin(ang) * 2.8, Math.cos(ang) * 2.8, 0); spinObj.add(sl);
        }
        g.add(spinObj);
        // Sakura Blossom Tree + Flower Patch
        const sak = new T.Mesh(new T.SphereGeometry(2.8, 8, 6), mPink); sak.position.set(-side * 2.5, 4.8, 4); g.add(sak);
        const trk = new T.Mesh(new T.CylinderGeometry(0.35, 0.48, 4.2, 6), mWood); trk.position.set(-side * 2.5, 2.1, 4); g.add(trk);
      } else {
        const tw = new T.Mesh(new T.BoxGeometry(3.8, 17, 3.8), mDark); tw.position.y = 8.5; g.add(tw);
        const sp = new T.Mesh(new T.ConeGeometry(2.8, 6.5, 4), mDark); sp.position.y = 20; sp.rotation.y = Math.PI / 4; g.add(sp);
        const wn = new T.Mesh(new T.BoxGeometry(1.3, 4.8, 4.0), i % 2 === 0 ? mPurple : mFire); wn.position.y = 11; g.add(wn);
        if (i % 3 === 0) {
          const volc = new T.Mesh(new T.ConeGeometry(18, 30, 6), new T.MeshLambertMaterial({ color: 0x27272a }));
          volc.position.set(side * 28, 11, 0); g.add(volc);
        }
      }

      grp.add(g);
      items.push({ mesh: g, side, offsetOut: biomeId === 'skyway' ? 20 : 18, baseDist, spinObj, floatObj, flameObj, phase: i * 0.7 });
    }
    grp.visible = false;
    return { group: grp, items };
  }

  // ==================== 3D SPLIT-GATE (PRE-BAKED TEXTURES!) ====================
  function createPrebakedGateData(T, q, A) {
    const opts = A.shuffle([q.meaning, ...(q.d || ['ไม่ใช่คำนี้', 'ผิดข้อ']).slice(0, 2)]);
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

  // ==================== REGISTER ZONE 7: CTR GT GRAND TOUR ====================
  B3D.Zones.ctr = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const ageMode = store.get().profile.ageMode || 'kids';

      // ปิด Shadow Map ชั่วคราวระหว่างแข่งเพื่อให้มือถือและ PC นิ่ง 60FPS!
      const prevShadowEnabled = ctx.engine.renderer.shadowMap.enabled;
      ctx.engine.renderer.shadowMap.enabled = false;

      // ซ่อนอวาตาร์บล็อกกี้เพื่อโชว์รถ GT Supercar สมจริงเต็มคัน
      if (ctx.engine.avatar) ctx.engine.avatar.visible = false;

      const BASE_SPD = ageMode === 'toddler' ? 76 : (ageMode === 'pro' ? 114 : 92);

      // ดึงคำศัพท์ 10 ข้อและ Pre-bake เท็กซ์เจอร์ประตูทั้งหมดล่วงหน้า (ไม่กระตุกตอน Gate โผล่!)
      const rawWords = await A.fetchBossWords(ageMode);
      const pickedWords = A.shuffle(rawWords.slice()).slice(0, 10);
      const bakedGates = pickedWords.map((w) => createPrebakedGateData(T, w, A));

      if (A.Music && typeof A.Music.playZone === 'function') A.Music.playZone('obby');

      // 1. Pre-bake All 5 Biomes (Textures + Landmark Groups — ZERO Mid-Race Creation!)
      const prebakedTex = BIOMES.map((b) => ({
        skyTex: createSkyDomeTex(T, b),
        roadTex: createHighwayTex(T, b)
      }));
      const biomeLandmarkSets = BIOMES.map((b) => {
        const set = buildScenicBiomeGroup(T, b.id);
        scene.add(set.group);
        return set;
      });

      // 2. Lighting & Sky Dome
      let biomeIdx = 0;
      let biome = BIOMES[0];
      scene.fog = new T.FogExp2(biome.fog, biome.fogDens);

      const hemi = new T.HemisphereLight(biome.hemiSky, biome.hemiGnd, 0.92);
      scene.add(hemi);
      const sun = new T.DirectionalLight(biome.sunHex, 1.05);
      sun.position.set(40, 80, 30);
      scene.add(sun);

      const skyMat = new T.MeshBasicMaterial({ map: prebakedTex[0].skyTex, side: T.BackSide, fog: false });
      const skyDome = new T.Mesh(new T.SphereGeometry(260, 16, 12), skyMat);
      scene.add(skyDome);

      // 3. Ocean/Lava Ground + Dynamic Curved 3D Highway Ribbon
      const oceanTex = createOceanOrLavaTex(T, false);
      const lavaTex = createOceanOrLavaTex(T, true);
      const groundMat = new T.MeshLambertMaterial({ map: oceanTex, color: 0xffffff });
      const groundMesh = new T.Mesh(new T.PlaneGeometry(520, 480), groundMat);
      groundMesh.rotation.x = -Math.PI / 2;
      groundMesh.position.set(0, -14, -145);
      scene.add(groundMesh);

      const roadMat = new T.MeshLambertMaterial({ map: prebakedTex[0].roadTex });
      const railMat = new T.MeshLambertMaterial({ color: 0xe2e8f0, side: T.DoubleSide });
      const neonRailMat = new T.MeshBasicMaterial({ color: biome.accent, side: T.DoubleSide });
      const highway = buildDynamicHighwayMesh(T, roadMat, railMat, neonRailMat);
      scene.add(highway.group);

      // 4. Shared Realistic GT Supercar Models (Player + 5 Aggressive AI Rivals)
      const carShared = createSharedSupercarGeos(T);
      const playerKart = buildRealisticSupercar3D(T, 0xf59e0b, 0xf8fafc, 0x22d3ee, carShared);
      scene.add(playerKart);

      const player = {
        id: 'player', name: store.get().profile.displayName || 'Blox Racer', isPlayer: true,
        x: 0, vx: 0, dist: 0, speed: 0, baseSpeed: BASE_SPD,
        blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
        shortcutTimer: 0, shortcutSide: 1,
        steerHoldTimer: 0, steerDir: 0, wasBoostBtn: false,
        heldItem: null, mesh: playerKart
      };

      const aiRacers = AI_RIVALS.map((cfg, idx) => {
        const ln = idx < 2 ? idx : idx + 1;
        const mesh = buildRealisticSupercar3D(T, cfg.color, cfg.stripe, cfg.glow, carShared);
        scene.add(mesh);
        return {
          id: 'ai_' + idx, name: cfg.name, isPlayer: false,
          x: LANE_X[ln], targetX: LANE_X[ln], y: 0, vy: 0, flipVel: 0,
          dist: idx % 2 === 0 ? 7 : -3, speed: 0, baseSpeed: BASE_SPD * cfg.pace,
          smart: cfg.smart, aggro: cfg.aggro,
          blueFireTimer: 0, spinTimer: 0, shieldTimer: 0,
          decisionCd: 0.5 + idx * 0.2, attackCd: 6 + idx * 3, mesh
        };
      });
      const allRacers = [player].concat(aiRacers);

      // 5. Reusable Single 3D Split-Gate Rig (swaps pre-baked textures in 0.01ms!)
      const gateRig = new T.Group();
      const postGeo = new T.BoxGeometry(0.65, 9.5, 0.85);
      const postMat = new T.MeshLambertMaterial({ color: 0x0f172a });
      [-13.4, -4.45, 4.45, 13.4].forEach((px) => {
        const c = new T.Mesh(postGeo, postMat); c.position.set(px, 4.75, 0); gateRig.add(c);
      });
      const gateHeadMat = new T.MeshBasicMaterial({ map: bakedGates[0] ? bakedGates[0].headTex : null });
      const gateHead = new T.Mesh(new T.BoxGeometry(27.6, 2.5, 0.7), gateHeadMat);
      gateHead.position.set(0, 9.4, 0); gateRig.add(gateHead);
      const gateDoorMats = [0, 1, 2].map(() => new T.MeshBasicMaterial({ transparent: true, opacity: 0.92, side: T.DoubleSide }));
      const gateDoors = [-8.9, 0, 8.9].map((dx, i) => {
        const p = new T.Mesh(new T.PlaneGeometry(8.2, 4.7), gateDoorMats[i]);
        p.position.set(dx, 4.0, 0); gateRig.add(p); return p;
      });
      gateRig.visible = false;
      scene.add(gateRig);

      // 6. Reusable Track Object Pools (ZERO mid-race new/dispose!)
      const padTex = createPadTex(T, false);
      const shortcutTex = createPadTex(T, true);
      const crateTex = createCrateTex(T);
      const tntTex = createTntTex(T);

      const padPool = Array.from({ length: 4 }, () => {
        const m = new T.Mesh(new T.PlaneGeometry(4.4, 10), new T.MeshBasicMaterial({ map: padTex, transparent: true, opacity: 0.96 }));
        m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, active: false, hitBy: new Set() };
      });

      const rampPool = Array.from({ length: 3 }, () => {
        const m = new T.Mesh(new T.BoxGeometry(6.8, 0.45, 12), new T.MeshLambertMaterial({ color: 0x22d3ee, emissive: 0x0369a1, emissiveIntensity: 0.45 }));
        m.rotation.x = 0.24; m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, active: false, hitBy: new Set() };
      });

      // Shortcut Sky-Bridge Entries along curved inner corners!
      const shortcutPool = Array.from({ length: 2 }, () => {
        const g = new T.Group();
        const pad = new T.Mesh(new T.PlaneGeometry(5.2, 16), new T.MeshBasicMaterial({ map: shortcutTex, transparent: true, opacity: 0.95 }));
        pad.rotation.x = -Math.PI / 2; pad.position.y = 0.12; g.add(pad);
        const arch = new T.Mesh(new T.TorusGeometry(3.2, 0.24, 6, 16, Math.PI), new T.MeshBasicMaterial({ color: 0xfacc15 }));
        arch.position.set(0, 0.2, 0); g.add(arch);
        g.visible = false; scene.add(g);
        return { mesh: g, x: 0, side: 1, dist: -999, active: false, hitBy: new Set() };
      });

      const cratePool = Array.from({ length: 6 }, () => {
        const m = new T.Mesh(new T.BoxGeometry(2.35, 2.35, 2.35), new T.MeshLambertMaterial({ map: crateTex }));
        m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, active: false };
      });

      const tntPool = Array.from({ length: 6 }, () => {
        const m = new T.Mesh(new T.BoxGeometry(2.3, 2.3, 2.3), new T.MeshLambertMaterial({ map: tntTex, emissive: 0x991b1b, emissiveIntensity: 0.35 }));
        m.visible = false; scene.add(m);
        return { mesh: m, x: 0, dist: -999, ownerId: '', active: false };
      });

      // Missiles (supports both Player Homing Missiles & Incoming AI Missiles!)
      const missilePool = Array.from({ length: 4 }, () => {
        const g = new T.Group();
        const bd = new T.Mesh(new T.CylinderGeometry(0.32, 0.42, 2.8, 8), new T.MeshBasicMaterial({ color: 0xef4444 }));
        bd.rotation.x = Math.PI / 2; g.add(bd);
        const tp = new T.Mesh(new T.ConeGeometry(0.4, 0.9, 8), new T.MeshBasicMaterial({ color: 0xfef08a }));
        tp.rotation.x = -Math.PI / 2; tp.position.z = -1.75; g.add(tp);
        const fl = new T.Mesh(new T.ConeGeometry(0.32, 1.4, 6), new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending }));
        fl.rotation.x = Math.PI / 2; fl.position.z = 1.9; g.add(fl);
        g.visible = false; scene.add(g);
        return { mesh: g, x: 0, dist: 0, speed: 0, target: null, fromPlayer: true, active: false };
      });

      // 3D Target Lock-On Reticle Ring (pulses around target AI when holding a Missile!)
      const lockRing = new T.Mesh(
        new T.RingGeometry(2.2, 2.65, 18),
        new T.MeshBasicMaterial({ color: 0xef4444, side: T.DoubleSide, transparent: true, opacity: 0.92 })
      );
      lockRing.visible = false;
      scene.add(lockRing);

      // 3D Dramatic Explosion Spheres + Expanding Shockwave Rings Pool
      const blastPool = Array.from({ length: 4 }, () => {
        const g = new T.Group();
        const ballMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
        const ball = new T.Mesh(new T.SphereGeometry(1.4, 12, 10), ballMat);
        const ringMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending });
        const ring = new T.Mesh(new T.RingGeometry(0.8, 1.8, 22), ringMat);
        ring.rotation.x = -Math.PI / 2;
        g.add(ball, ring);
        g.visible = false; scene.add(g);
        return { group: g, ball, ballMat, ring, ringMat, x: 0, dist: 0, yOff: 1.5, age: 0, dur: 0.7, active: false };
      });
      function triggerBlast3D(x, dist, colorHex, ringHex) {
        const b = blastPool.find((o) => !o.active) || blastPool[0];
        b.active = true; b.age = 0; b.x = x; b.dist = dist;
        b.ballMat.color.setHex(colorHex || 0xf97316);
        b.ringMat.color.setHex(ringHex || 0xfde047);
        b.group.visible = true;
      }

      // Zero-GC Pooled Sparks
      const sparkGeo = new T.BoxGeometry(0.4, 0.4, 0.4);
      const sparkPool = Array.from({ length: 32 }, () => {
        const m = new T.Mesh(sparkGeo, new T.MeshBasicMaterial({ color: 0xfacc15 }));
        m.visible = false; scene.add(m);
        return { mesh: m, vx: 0, vy: 0, vz: 0, life: 0 };
      });
      let sparkCursor = 0;
      function emitSparks(x, y, z, col, cnt) {
        for (let i = 0; i < Math.min(8, cnt || 4); i++) {
          const sp = sparkPool[sparkCursor];
          sparkCursor = (sparkCursor + 1) % sparkPool.length;
          sp.mesh.position.set(x, y, z); sp.mesh.material.color.setHex(col);
          sp.mesh.scale.setScalar(1); sp.mesh.visible = true;
          sp.vx = (Math.random() - 0.5) * 12; sp.vy = 2.5 + Math.random() * 6.5; sp.vz = (Math.random() - 0.5) * 10;
          sp.life = 0.45;
        }
      }

      // Blue Fire 3D Speed Lines
      const speedLines = new T.Group();
      const slGeo = new T.BoxGeometry(0.08, 0.08, 7.5);
      const slMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.58, blending: T.AdditiveBlending });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const ln = new T.Mesh(slGeo, slMat);
        ln.position.set(Math.cos(a) * 7.5, Math.sin(a) * 4.5 + 3.5, -10 - (i % 4) * 3);
        speedLines.add(ln);
      }
      speedLines.visible = false; scene.add(speedLines);

      function applyBiome(idx) {
        biomeIdx = idx;
        biome = BIOMES[idx];
        scene.fog.color.setHex(biome.fog);
        scene.fog.density = biome.fogDens;
        hemi.color.setHex(biome.hemiSky);
        hemi.groundColor.setHex(biome.hemiGnd);
        sun.color.setHex(biome.sunHex);
        neonRailMat.color.setHex(biome.accent);

        skyMat.map = prebakedTex[idx].skyTex; skyMat.needsUpdate = true;
        roadMat.map = prebakedTex[idx].roadTex;
        roadMat.transparent = biome.lavaMode;
        roadMat.opacity = biome.lavaMode ? 0.68 : 1.0;
        roadMat.needsUpdate = true;

        if (biome.lavaMode) {
          groundMat.map = lavaTex; groundMat.color.setHex(0xffffff);
          groundMat.emissive = new T.Color(0xea580c); groundMat.emissiveIntensity = 0.8;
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

      // 7. Inject Clean CTR HUD + Dedicated English Focus Card + Turn Warning
      const wrap = document.getElementById('b3dViewportWrap');
      let hudEl = document.getElementById('b3dCtrHudPill');
      if (!hudEl && wrap) {
        hudEl = document.createElement('div');
        hudEl.id = 'b3dCtrHudPill';
        hudEl.className = 'absolute top-[86px] right-2 z-20 pointer-events-none flex flex-col items-end gap-1';
        hudEl.innerHTML =
          '<div id="b3dCtrRankTxt" class="px-2.5 py-0.5 rounded-xl bg-slate-950/90 border border-amber-400 text-xs font-black text-yellow-300 shadow">🥇 อันดับ 1/6</div>' +
          '<div id="b3dCtrStatTxt" class="px-2 py-0.5 rounded-lg bg-slate-950/85 border border-cyan-400/50 text-[10px] font-bold text-cyan-200">0 / 10,000m • 0 KM/H</div>' +
          '<div id="b3dCtrWarnPill" class="hidden px-2.5 py-0.5 rounded-lg bg-rose-600/95 border border-yellow-300 text-[10px] font-black text-white animate-pulse">⚠️ เตือน!</div>';
        wrap.appendChild(hudEl);
      }
      if (hudEl) hudEl.classList.remove('hidden');

      let engCard = document.getElementById('b3dCtrEngCard');
      if (!engCard && wrap) {
        engCard = document.createElement('div');
        engCard.id = 'b3dCtrEngCard';
        engCard.className = 'hidden absolute top-[88px] left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[90%] max-w-md rounded-2xl bg-slate-950/92 border-2 border-yellow-300 p-2 text-center shadow-2xl space-y-1';
        engCard.innerHTML =
          '<div class="text-[10px] font-extrabold text-cyan-300">🐢 ENGLISH FOCUS — โยกเข้าช่องคำแปลที่ถูกเพื่อรับ 🔵 BLUE FIRE!</div>' +
          '<div id="b3dCtrEngWord" class="text-lg sm:text-xl font-black text-yellow-300 tracking-wide">WORD</div>' +
          '<div id="b3dCtrEngOpts" class="grid grid-cols-3 gap-1 text-[10px] sm:text-xs font-extrabold"></div>';
        wrap.appendChild(engCard);
      }
      if (engCard) engCard.classList.add('hidden');

      // Race State
      let countdown = 2.4;
      let started = false;
      let finished = false;
      let elapsed = 0;
      let qIdx = 0;
      let activeGate = null;
      let nextGateDist = 520;
      let nextPadDist = 200;
      let nextRampDist = 380;
      let nextShortcutDist = 920;
      let nextCrateDist = 260;
      let correctWords = 0;
      let score = 0;
      let shakeTimer = 0;
      let lightningTimer = 3.5;
      let wasAirborne = false;
      let lastHudTick = -1;
      let echoTimer = null;
      const srsLog = [];

      function getStandings() { return allRacers.slice().sort((a, b) => b.dist - a.dist); }
      function getPlayerRank() { return getStandings().findIndex((r) => r.isPlayer) + 1; }

      function updateEngFocusCard(gateData, activeDoor) {
        if (!engCard) return;
        if (!gateData) { engCard.classList.add('hidden'); return; }
        engCard.classList.remove('hidden');
        document.getElementById('b3dCtrEngWord').textContent = '📘 ' + String(gateData.q.word || '').toUpperCase();
        const box = document.getElementById('b3dCtrEngOpts');
        const dirs = ['⬅️ ซ้าย', '⬆️ กลาง', '➡️ ขวา'];
        box.innerHTML = gateData.opts.slice(0, 3).map((txt, idx) =>
          '<div class="py-1 px-1 rounded-lg border transition ' +
            (idx === activeDoor ? 'bg-yellow-400 border-white text-slate-950 scale-105' : 'bg-slate-900 border-slate-600 text-white') + '">' +
            '<div class="text-[9px] opacity-80">' + dirs[idx] + '</div>' +
            '<div class="truncate">' + txt + '</div>' +
          '</div>'
        ).join('');
      }

      function spawnTnt(x, dist, ownerId) {
        const t = tntPool.find((o) => !o.active);
        if (!t) return;
        t.active = true; t.x = x; t.dist = dist; t.ownerId = ownerId;
        t.mesh.visible = true;
      }

      function fireMissile(shooter, target, fromPlayer) {
        const m = missilePool.find((o) => !o.active);
        if (!m) return;
        m.active = true; m.x = shooter.x; m.dist = shooter.dist + (fromPlayer ? 4 : -4);
        m.speed = fromPlayer ? 250 : Math.max(130, player.speed + 55);
        m.target = target; m.fromPlayer = fromPlayer;
        m.mesh.rotation.y = fromPlayer ? 0 : Math.PI;
        m.mesh.visible = true;
      }

      function rollItem(eng) {
        const rk = getPlayerRank();
        const pool = rk >= 4 ? ['blue_fire', 'missile', 'blue_fire', 'shield'] : (rk === 1 ? ['tnt', 'shield', 'missile', 'blue_fire'] : ['missile', 'blue_fire', 'tnt', 'shield']);
        player.heldItem = ITEMS[pool[Math.floor(Math.random() * pool.length)]];
        A.playSfx('pickup');
        eng.showBanner('🎁 เก็บกล่อง ? ได้: ' + player.heldItem.label, 'bg-amber-400 text-slate-950');
      }

      // Reset avatar center so first frame reads pure delta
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
          if (activeGate) {
            return {
              tag: '🐢 ENGLISH FOCUS • โหมดสโลว์โมชัน',
              text: 'คำว่า "' + activeGate.q.word.toUpperCase() + '" แปลว่าอะไร? โยกเข้าช่อง ซ้าย / กลาง / ขวา!',
              speak: activeGate.q.word
            };
          }
          return {
            tag: biome.icon + ' GT GRAND TOUR — ' + biome.th.toUpperCase(),
            text: 'โยกซ้าย-ขวาเลี้ยวรับโค้ง • เข้า ⚡ ทางลัด • เก็บกล่อง ? ยิงจรวดแซง AI โหด!',
            speak: 'Race through five scenic worlds and master English gates!'
          };
        },

        update(dt, eng) {
          if (finished) return;
          elapsed += dt;
          eng.camYaw = 0;

          // 1. Read PURE Snappy Analog Steering from Blox3D's Joystick / WASD!
          const moveRef = (eng.boostTimer > 0 ? 23.5 : 15.5) * dt;
          const rawSteer = moveRef > 0.0001 ? (eng.avatar.position.x / moveRef) : 0;
          const steerAxis = Math.max(-1, Math.min(1, rawSteer * 1.45)); // Boosted so even diagonal joystick gives full turn!
          // Reset hidden avatar X/Z to 0 so next frame gives clean input delta
          eng.avatar.position.x = 0;
          eng.avatar.position.z = 0;

          // 2. Starting Countdown
          if (!started) {
            countdown -= dt;
            if (countdown <= 0) {
              started = true;
              A.playSfx('boost');
              eng.showBanner('🚦 GO!! ศึก GT 6 เลน 10,000m เริ่มแล้ว!!', 'bg-emerald-400 text-slate-950');
            }
          }

          // 3. Smooth Zero-Freeze Biome Swap across 5 Scenic Worlds
          const nextBi = Math.min(4, Math.floor((player.dist / TRACK_LEN) * 5));
          if (nextBi !== biomeIdx) {
            applyBiome(nextBi);
            A.playSfx('portal');
            eng.showBanner(biome.icon + ' เข้าสู่ ' + biome.name + ' (' + biome.th + ')!', 'bg-indigo-500 text-white');
            eng.refreshMissionHud();
          }

          if (biome.waterMode) oceanTex.offset.y = (oceanTex.offset.y - dt * 0.14) % 1;
          if (biome.lavaMode) {
            lavaTex.offset.y = (lavaTex.offset.y - dt * 0.24) % 1;
            lightningTimer -= dt;
            if (lightningTimer <= 0) { lightningTimer = 3.5 + Math.random() * 4; hemi.intensity = 2.2; }
            else hemi.intensity += (0.92 - hemi.intensity) * Math.min(1, dt * 8);
          }

          // 4. Player Speed, English Bullet-Time, Shortcut Boost & Centrifugal Curve Physics
          if (player.blueFireTimer > 0) player.blueFireTimer = Math.max(0, player.blueFireTimer - dt);
          if (player.nitroTimer > 0) player.nitroTimer = Math.max(0, player.nitroTimer - dt);
          if (player.spinTimer > 0) player.spinTimer = Math.max(0, player.spinTimer - dt);
          if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
          if (player.shortcutTimer > 0) player.shortcutTimer = Math.max(0, player.shortcutTimer - dt);
          if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

          const boostPressed = eng.boostTimer > 2.4;
          if (started && boostPressed && !player.wasBoostBtn) {
            player.blueFireTimer = Math.max(player.blueFireTimer, 2.8);
            shakeTimer = 0.2;
            triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x7dd3fc);
            eng.showBanner('🔵 BLUE FIRE TURBO!!', 'bg-cyan-400 text-slate-950');
          }
          player.wasBoostBtn = boostPressed;

          const inEngFocus = Boolean(activeGate && (activeGate.dist - player.dist) < 165);
          let tgtSpd = 0;
          if (started) {
            tgtSpd = player.baseSpeed;
            if (inEngFocus) tgtSpd *= (ageMode === 'toddler' ? 0.34 : (ageMode === 'pro' ? 0.48 : 0.40));
            else if (player.shortcutTimer > 0) tgtSpd *= 1.62;
            else if (player.spinTimer > 0) tgtSpd *= 0.42;
            else if (player.blueFireTimer > 0) tgtSpd *= 1.48;
            else if (player.nitroTimer > 0) tgtSpd *= 1.24;
          }
          player.speed += (tgtSpd - player.speed) * Math.min(1, dt * 5.2);
          player.dist += player.speed * dt;

          // Responsive Arcade-Sim Steering + Gentle Curve Centrifugal Pull
          const curK = getCurvature(player.dist);
          if (started) {
            const steerTargetVx = steerAxis * 32.0; // Fast, crisp full-width turn in <0.8s!
            player.vx += (steerTargetVx - player.vx) * Math.min(1, dt * 14);
            // Gentle centrifugal push on corners (disabled during English Focus so steering is rock-steady!)
            const curvePull = (inEngFocus || player.shortcutTimer > 0) ? 0 : (-curK * player.speed * 13.5);
            player.x += (player.vx + curvePull) * dt;
            const maxX = player.shortcutTimer > 0 ? (TRACK_HALF_W + 2.8) : (TRACK_HALF_W - 1.35);
            player.x = Math.max(-maxX, Math.min(maxX, player.x));
          }

          // Smooth Auto-Drift Boost when carving through corners
          if (started && !inEngFocus && Math.abs(steerAxis) > 0.65 && eng.onGround && player.spinTimer <= 0) {
            player.steerDir = steerAxis > 0 ? 1 : -1;
            player.steerHoldTimer += dt;
            if (player.steerHoldTimer > 0.32 && Math.random() < 0.45) {
              emitSparks(player.x - player.steerDir * 1.1, 0.3, 1.9, player.steerHoldTimer > 0.8 ? 0x22d3ee : 0xfacc15, 2);
            }
          } else {
            if (player.steerHoldTimer >= 0.72) {
              player.nitroTimer = Math.max(player.nitroTimer, 1.8);
              A.playSfx('boost');
              eng.showBanner('🌀 DRIFT EXIT BOOST!!', 'bg-amber-400 text-slate-950');
            }
            player.steerHoldTimer = 0;
          }

          // Jump Height + Shortcut Elevation
          const jumpH = Math.max(0, eng.physY - 0.28) + (player.shortcutTimer > 0 ? 1.8 : 0);
          if (wasAirborne && jumpH <= 0.1 && started) {
            player.nitroTimer = Math.max(player.nitroTimer, 1.4);
            shakeTimer = 0.15; emitSparks(player.x, 0.4, 1.5, 0xfacc15, 6); A.playSfx('pickup');
          }
          wasAirborne = jumpH > 1.8;

          // 5. Update Dynamic Curved 3D Highway & Scenic Landmarks
          highway.updateCurve(player.dist);

          const activeLm = biomeLandmarkSets[biomeIdx].items;
          for (let i = 0; i < activeLm.length; i++) {
            const lm = activeLm[i];
            let rel = (lm.baseDist - (player.dist % 252));
            if (rel < -18) rel += 252;
            const off = projectTrackOffset(player.dist, rel);
            lm.mesh.position.set(off.x + lm.side * lm.offsetOut, off.y, -rel);
            if (lm.spinObj) lm.spinObj.rotation.z += dt * 1.5;
            if (lm.floatObj) lm.floatObj.position.y = 14 + Math.sin(elapsed * 1.5 + lm.phase) * 2.2;
            if (lm.flameObj) lm.flameObj.scale.set(1, 0.84 + Math.sin(elapsed * 16 + lm.phase) * 0.22, 1);
          }

          // 6. Position Realistic Player GT Supercar & Companion Pet
          playerKart.position.set(player.x, jumpH, 0);
          if (player.spinTimer > 0) {
            playerKart.rotation.y += dt * 14;
          } else {
            const tgtYaw = player.steerHoldTimer > 0.28 ? (-player.steerDir * 0.24) : (-player.vx * 0.0085);
            playerKart.rotation.y += (tgtYaw - playerKart.rotation.y) * Math.min(1, dt * 11);
          }
          playerKart.rotation.x = jumpH > 0.15 ? Math.max(-0.28, Math.min(0.32, eng.vy * 0.018)) : 0;

          const u = playerKart.userData;
          u.rig.rotation.z = -player.vx * 0.0055;
          u.frontWheels.forEach((fw) => { fw.rotation.y = Math.max(-0.38, Math.min(0.38, -steerAxis * 0.34)); });
          u.wheels.forEach((w) => { w.rotation.x -= dt * (player.speed * 0.18); });

          const flamesOn = player.blueFireTimer > 0 || player.nitroTimer > 0 || player.shortcutTimer > 0 || player.steerHoldTimer > 0.32;
          u.flameOuterMat.color.setHex((player.blueFireTimer > 0 || player.shortcutTimer > 0) ? 0x22d3ee : (player.nitroTimer > 0 ? 0xfde047 : 0xf97316));
          u.flames.forEach((fl) => {
            fl.visible = flamesOn;
            if (flamesOn) fl.scale.set(player.blueFireTimer > 0 ? 1.4 : 1, 0.85 + Math.random() * 0.85, player.blueFireTimer > 0 ? 1.4 : 1);
          });
          u.ugMat.color.setHex((player.blueFireTimer > 0 || player.shortcutTimer > 0) ? 0x22d3ee : 0xf59e0b);
          u.shieldDome.visible = player.shieldTimer > 0 || player.shortcutTimer > 0;
          if (u.shieldDome.visible) u.shieldDome.rotation.y += dt * 3;

          if (eng.pet) {
            eng.pet.position.set(player.x - 3.6, jumpH + 2.4 + Math.sin(elapsed * 5) * 0.3, 0.8);
            eng.pet.rotation.y = Math.PI;
          }

          // 7. Spawn Pooled Pads, Ramps, Shortcuts & Mystery Crates (clear of English Gates!)
          const nearGateSpawn = (d) => activeGate && Math.abs(d - activeGate.dist) < 90;

          if (started && player.dist >= nextPadDist && player.dist < TRACK_LEN - 260) {
            nextPadDist += 170 + Math.random() * 55;
            const slot = padPool.find((p) => !p.active);
            const spD = player.dist + 190;
            if (slot && !nearGateSpawn(spD)) {
              slot.active = true; slot.x = LANE_X[Math.floor(Math.random() * 6)]; slot.dist = spD;
              slot.hitBy.clear(); slot.mesh.visible = true;
            }
          }

          if (started && player.dist >= nextRampDist && player.dist < TRACK_LEN - 300) {
            nextRampDist += 290 + Math.random() * 90;
            const slot = rampPool.find((r) => !r.active);
            const spD = player.dist + 195;
            if (slot && !nearGateSpawn(spD)) {
              slot.active = true; slot.x = LANE_X[1 + Math.floor(Math.random() * 4)]; slot.dist = spD;
              slot.hitBy.clear(); slot.mesh.visible = true;
            }
          }

          // Shortcuts placed on the inside of upcoming curves!
          if (started && player.dist >= nextShortcutDist && player.dist < TRACK_LEN - 380) {
            nextShortcutDist += 980;
            const slot = shortcutPool.find((s) => !s.active);
            const spD = player.dist + 205;
            if (slot && !nearGateSpawn(spD)) {
              const kAhead = getCurvature(spD);
              const side = kAhead >= 0 ? 1 : -1; // Inside of turn!
              slot.active = true; slot.side = side; slot.x = side * (TRACK_HALF_W - 2.4); slot.dist = spD;
              slot.hitBy.clear(); slot.mesh.visible = true;
            }
          }

          if (started && player.dist >= nextCrateDist && player.dist < TRACK_LEN - 250) {
            nextCrateDist += 245;
            const spD = player.dist + 180;
            if (!nearGateSpawn(spD)) {
              [0, 2, 4].forEach((off) => {
                const slot = cratePool.find((c) => !c.active);
                if (slot) {
                  slot.active = true; slot.x = LANE_X[off + (Math.random() < 0.5 ? 0 : 1)]; slot.dist = spD;
                  slot.mesh.visible = true;
                }
              });
            }
          }

          // 8. Update Tough Aggressive AI Rivals (with Real Air-Flips & Attacks!)
          aiRacers.forEach((ai) => {
            if (ai.blueFireTimer > 0) ai.blueFireTimer = Math.max(0, ai.blueFireTimer - dt);
            if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
            if (!started) {
              const off = projectTrackOffset(player.dist, ai.dist - player.dist);
              ai.mesh.position.set(off.x + ai.x, off.y, -(ai.dist - player.dist));
              return;
            }

            ai.decisionCd -= dt;
            ai.attackCd -= dt;
            if (ai.decisionCd <= 0) {
              ai.decisionCd = 0.45 + Math.random() * 0.45;
              const tntNear = tntPool.find((t) => t.active && Math.abs(t.x - ai.x) < 2.8 && t.dist > ai.dist && t.dist - ai.dist < 40);
              const scNear = shortcutPool.find((s) => s.active && s.dist > ai.dist && s.dist - ai.dist < 85);
              const padNear = padPool.find((tp) => tp.active && tp.dist > ai.dist && tp.dist - ai.dist < 65);

              if (tntNear) ai.targetX = Math.max(-10.8, Math.min(10.8, ai.x + (ai.x > 0 ? -4.8 : 4.8)));
              else if (activeGate && activeGate.dist > ai.dist && activeGate.dist - ai.dist < 95) {
                const door = Math.random() < ai.smart ? activeGate.correctDoor : Math.floor(Math.random() * 3);
                ai.targetX = [-8.9, 0, 8.9][door] + (Math.random() - 0.5) * 2.8;
              } else if (scNear && Math.random() < ai.smart) ai.targetX = scNear.x;
              else if (padNear) ai.targetX = padNear.x;
              else if (Math.random() < 0.35) ai.targetX = LANE_X[Math.floor(Math.random() * 6)];
            }

            // Aggressive AI combat actions (never attacks during English Focus!)
            if (!inEngFocus && ai.attackCd <= 0 && ai.spinTimer <= 0) {
              ai.attackCd = (ageMode === 'toddler' ? 16 : 9) + Math.random() * 7;
              if (ai.dist > player.dist + 16 && ai.dist < player.dist + 65 && Math.random() < ai.aggro) {
                spawnTnt(ai.x, ai.dist - 5, ai.id);
              } else if (ai.dist < player.dist - 12 && ai.dist > player.dist - 75 && Math.random() < ai.aggro * 0.55) {
                fireMissile(ai, player, false);
                A.playSfx('oof');
                eng.showBanner('⚠️ ' + ai.name + ' ยิงจรวดไล่หลัง! กด ⬆️ กระโดด หรือ 🛡️ โล่!', 'bg-rose-600 text-white');
              }
            }

            // Competitive Rubber-banding so tough AI keeps pressure on all race!
            const gap = ai.dist - player.dist;
            const rubber = gap > 85 ? 0.90 : (gap < -65 ? 1.16 : 1.02);
            let aiTgt = ai.baseSpeed * rubber * (inEngFocus ? 0.42 : 1.0);
            if (ai.spinTimer > 0) aiTgt *= 0.32;
            else if (ai.blueFireTimer > 0) aiTgt *= 1.38;

            ai.speed += (aiTgt - ai.speed) * Math.min(1, dt * 5.2);
            ai.dist += ai.speed * dt;
            ai.x += (ai.targetX - ai.x) * Math.min(1, dt * 6.0);

            ai.vy -= 34 * dt; ai.y = Math.max(0, ai.y + ai.vy * dt);
            if (ai.y === 0) { ai.vy = 0; ai.flipVel = 0; }

            const dz = ai.dist - player.dist;
            ai.mesh.visible = dz > -24 && dz < 215;
            if (ai.mesh.visible) {
              const off = projectTrackOffset(player.dist, dz);
              ai.mesh.position.set(off.x + ai.x, off.y + ai.y, -dz);
              if (ai.spinTimer > 0) {
                ai.mesh.rotation.y += dt * 15;
                ai.mesh.rotation.x += ai.flipVel * dt;
              } else {
                ai.mesh.rotation.y = -(ai.targetX - ai.x) * 0.05;
                ai.mesh.rotation.x = 0;
              }
              ai.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 16; });
              ai.mesh.userData.flameOuterMat.color.setHex(ai.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
              ai.mesh.userData.flames.forEach((fl) => { fl.visible = ai.blueFireTimer > 0 || ai.speed > BASE_SPD * 1.02; });
            }
          });

          // 9. Update & Collide Pools (All following curved 3D highway!)
          padPool.forEach((tp) => {
            if (!tp.active) return;
            const dz = tp.dist - player.dist;
            if (dz < -22) { tp.active = false; tp.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            tp.mesh.position.set(off.x + tp.x, off.y + 0.1, -dz);
            allRacers.forEach((r) => {
              if (tp.hitBy.has(r.id) || (r.isPlayer ? jumpH : r.y) > 1.5) return;
              if (Math.abs(r.dist - tp.dist) < 5.6 && Math.abs(r.x - tp.x) < 3.1) {
                tp.hitBy.add(r.id);
                r.blueFireTimer = Math.max(r.blueFireTimer, 2.8);
                if (r.isPlayer) {
                  score += 60; shakeTimer = 0.18;
                  triggerBlast3D(r.x, r.dist, 0x22d3ee, 0x7dd3fc);
                  A.playSfx('boost');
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
            rm.mesh.position.set(off.x + rm.x, off.y + 1.2, -dz);
            allRacers.forEach((r) => {
              if (rm.hitBy.has(r.id) || (r.isPlayer ? jumpH : r.y) > 2.0) return;
              if (Math.abs(r.dist - rm.dist) < 6.0 && Math.abs(r.x - rm.x) < 3.8) {
                rm.hitBy.add(r.id);
                if (r.isPlayer) {
                  eng.vy = 23.0; eng.onGround = false; score += 75;
                  emitSparks(r.x, 1.0, 0, 0x22d3ee, 8); A.playSfx('jump');
                  eng.showBanner('🚀 MEGA JUMP!! เหินฟ้า!! (+75)', 'bg-sky-400 text-slate-950');
                } else { r.vy = 21; }
              }
            });
          });

          shortcutPool.forEach((sc) => {
            if (!sc.active) return;
            const dz = sc.dist - player.dist;
            if (dz < -26) { sc.active = false; sc.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            sc.mesh.position.set(off.x + sc.x, off.y + 0.1, -dz);
            allRacers.forEach((r) => {
              if (sc.hitBy.has(r.id)) return;
              if (Math.abs(r.dist - sc.dist) < 7.5 && Math.abs(r.x - sc.x) < 3.6) {
                sc.hitBy.add(r.id);
                if (r.isPlayer) {
                  player.shortcutTimer = 3.2;
                  player.blueFireTimer = Math.max(player.blueFireTimer, 3.2);
                  score += 180; shakeTimer = 0.25;
                  triggerBlast3D(r.x, r.dist, 0xfacc15, 0x22d3ee);
                  A.playSfx('hatch');
                  eng.showBanner('⚡ SHORTCUT!! เข้าทางลัดลับ พุ่งทะยานแซง!! (+180)', 'bg-yellow-300 text-slate-950');
                } else {
                  r.blueFireTimer = Math.max(r.blueFireTimer, 2.8);
                  r.dist += 45;
                }
              }
            });
          });

          cratePool.forEach((cr) => {
            if (!cr.active) return;
            const dz = cr.dist - player.dist;
            if (dz < -20) { cr.active = false; cr.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            cr.mesh.position.set(off.x + cr.x, off.y + 1.4 + Math.sin(elapsed * 5) * 0.22, -dz);
            cr.mesh.rotation.y += dt * 2.4;
            if (jumpH < 2.8 && Math.abs(dz) < 4.8 && Math.abs(cr.x - player.x) < 2.8) {
              cr.active = false; cr.mesh.visible = false; score += 45;
              emitSparks(cr.x, 1.4, 0, 0xfacc15, 6);
              if (!player.heldItem) rollItem(eng);
              else { player.nitroTimer = Math.max(player.nitroTimer, 1.5); A.playSfx('pickup'); }
            }
          });

          tntPool.forEach((t) => {
            if (!t.active) return;
            const dz = t.dist - player.dist;
            if (dz < -24) { t.active = false; t.mesh.visible = false; return; }
            const off = projectTrackOffset(player.dist, dz);
            t.mesh.position.set(off.x + t.x, off.y + 1.15, -dz);
            t.mesh.scale.setScalar(1 + Math.sin(elapsed * 14) * 0.08);

            allRacers.forEach((r) => {
              if (!t.active || r.id === t.ownerId) return;
              if (r.isPlayer && (inEngFocus || jumpH > 1.8)) return;
              if (Math.abs(r.dist - t.dist) < 4.5 && Math.abs(r.x - t.x) < 2.6) {
                t.active = false; t.mesh.visible = false;
                triggerBlast3D(t.x, t.dist, 0xf97316, 0xef4444);
                emitSparks(off.x + t.x, off.y + 1.6, -dz, 0xf97316, 8);
                if (r.shieldTimer > 0 || r.blueFireTimer > 0) {
                  if (r.isPlayer) eng.showBanner('🛡️ เกราะ/Blue Fire ชน TNT แตกกระจาย!', 'bg-sky-400 text-slate-950');
                } else {
                  r.spinTimer = r.isPlayer ? 0.75 : 2.1;
                  if (r.isPlayer) { shakeTimer = 0.3; A.playSfx('oof'); eng.showBanner('💥 เหยียบกับดัก TNT!', 'bg-rose-600 text-white'); }
                  else {
                    r.vy = 18; r.flipVel = 10; // AI launches spinning in the air!
                    score += 120; A.playSfx('blast');
                    eng.showBanner('💥 KABOOM! ' + r.name + ' เหยียบ TNT ปลิวกลางอากาศ! (+120)', 'bg-emerald-400 text-slate-950');
                  }
                }
              }
            });
          });

          // Target Lock-On Ring when Player holds a Missile
          let lockTarget = null;
          if (player.heldItem && player.heldItem.id === 'missile') {
            lockTarget = aiRacers.filter((a) => a.dist > player.dist - 4 && a.dist < player.dist + 160).sort((a, b) => a.dist - b.dist)[0] || null;
          }
          if (lockTarget && lockTarget.mesh.visible) {
            lockRing.visible = true;
            lockRing.position.copy(lockTarget.mesh.position).add(new T.Vector3(0, 1.35, 0));
            lockRing.rotation.z += dt * 5;
            lockRing.scale.setScalar(1 + Math.sin(elapsed * 14) * 0.14);
          } else {
            lockRing.visible = false;
          }

          // Missiles Flight + Dramatic Explosion Impact!
          let incomingMissileWarn = false;
          missilePool.forEach((m) => {
            if (!m.active) return;
            if (m.fromPlayer) {
              m.dist += m.speed * dt;
              if (m.target) m.x += (m.target.x - m.x) * Math.min(1, dt * 10);
            } else {
              m.dist += m.speed * dt;
              m.x += (player.x - m.x) * Math.min(1, dt * 6);
              if (m.dist < player.dist) incomingMissileWarn = true;
            }
            const dz = m.dist - player.dist;
            const off = projectTrackOffset(player.dist, dz);
            m.mesh.position.set(off.x + m.x, off.y + 1.35, -dz);
            if (Math.random() < 0.65) emitSparks(off.x + m.x, off.y + 1.3, -dz + 1.2, 0xf97316, 1);

            const tgt = m.target;
            if (tgt && Math.abs(m.dist - tgt.dist) < 5.6 && Math.abs(m.x - tgt.x) < 2.9) {
              m.active = false; m.mesh.visible = false;
              triggerBlast3D(tgt.x, tgt.dist, 0xef4444, 0xfde047);
              emitSparks(off.x + tgt.x, off.y + 1.8, -dz, 0xef4444, 8);
              shakeTimer = 0.32;
              if (m.fromPlayer) {
                tgt.spinTimer = 2.2; tgt.vy = 21; tgt.flipVel = 12; // Visible AI Air-Flip!
                score += 150; A.playSfx('blast');
                eng.showBanner('🚀 BOOM! จรวดซัด ' + tgt.name + ' ปลิวหมุนกลางอากาศ! (+150)', 'bg-amber-400 text-slate-950');
              } else if (!inEngFocus && jumpH < 2.0) {
                if (player.shieldTimer > 0 || player.blueFireTimer > 0) {
                  A.playSfx('pickup');
                  eng.showBanner('🛡️ โล่/Blue Fire กันจรวดศัตรูได้สำเร็จ!', 'bg-sky-400 text-slate-950');
                } else {
                  player.spinTimer = 0.8; A.playSfx('oof');
                  eng.showBanner('💥 โดนจรวดของคู่แข่ง! เร่งเครื่องตามต่อ!', 'bg-rose-600 text-white');
                }
              }
            }
            if (dz > 220 || dz < -60) { m.active = false; m.mesh.visible = false; }
          });

          // 3D Explosion Spheres & Shockwave Rings Animation
          blastPool.forEach((b) => {
            if (!b.active) return;
            b.age += dt;
            if (b.age >= b.dur) { b.active = false; b.group.visible = false; return; }
            const p = b.age / b.dur;
            const dz = b.dist - player.dist;
            const off = projectTrackOffset(player.dist, dz);
            b.group.position.set(off.x + b.x, off.y + 1.4, -dz);
            b.ball.scale.setScalar(1 + p * 3.8);
            b.ballMat.opacity = Math.max(0, 0.9 * (1 - p));
            b.ring.scale.setScalar(1 + p * 5.8);
            b.ringMat.opacity = Math.max(0, 0.95 * (1 - p));
          });

          // 10. Dedicated English Focus Split-Gate (Pre-baked — Zero Lag!)
          if (started && !activeGate && qIdx < bakedGates.length && player.dist >= nextGateDist && player.dist < TRACK_LEN - 320) {
            const gd = bakedGates[qIdx];
            gateHeadMat.map = gd.headTex; gateHeadMat.needsUpdate = true;
            for (let i = 0; i < 3; i++) { gateDoorMats[i].map = gd.doorTexes[i]; gateDoorMats[i].needsUpdate = true; }
            gateRig.visible = true;
            activeGate = { q: gd.q, opts: gd.opts, correctDoor: gd.correctDoor, dist: player.dist + 190 };
            updateEngFocusCard(activeGate, 1);
            eng.refreshMissionHud();

            // Clear double English pronunciation (normal -> slow)
            if (echoTimer) clearTimeout(echoTimer);
            A.speak(gd.q.word, ageMode === 'toddler');
            echoTimer = setTimeout(() => { if (!finished && activeGate && activeGate.q === gd.q) A.speak(gd.q.word, true); }, 2100);
          }

          if (activeGate) {
            const dz = activeGate.dist - player.dist;
            const off = projectTrackOffset(player.dist, dz);
            gateRig.position.set(off.x, off.y, -dz);
            const doorNow = player.x < -4.45 ? 0 : (player.x > 4.45 ? 2 : 1);
            gateDoors.forEach((d, idx) => { d.scale.setScalar(idx === doorNow ? 1.08 : 0.95); });
            if (Math.floor(elapsed * 8) !== activeGate._lastCardTick) {
              activeGate._lastCardTick = Math.floor(elapsed * 8);
              updateEngFocusCard(activeGate, doorNow);
            }

            if (player.dist >= activeGate.dist) {
              if (echoTimer) { clearTimeout(echoTimer); echoTimer = null; }
              const chosen = activeGate.opts[doorNow];
              const q = activeGate.q;
              const ok = chosen === q.meaning;
              if (q.fromSheet) srsLog.push({ id: q.id, type: 'vocab', isCorrect: ok });

              if (ok) {
                correctWords++; score += 200;
                player.blueFireTimer = Math.max(player.blueFireTimer, 3.6);
                player.shieldTimer = Math.max(player.shieldTimer, 4.0);
                shakeTimer = 0.22;
                triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x4ade80);
                A.playSfx('hatch');
                eng.showBanner('🔵 ยอดเยี่ยม! ' + q.word.toUpperCase() + ' = ' + q.meaning + ' → SUPER BLUE FIRE!', 'bg-emerald-400 text-slate-950');
              } else {
                player.spinTimer = 0.55;
                A.playSfx('oof');
                eng.showBanner('💡 จำไว้นะ! ' + q.word.toUpperCase() + ' = ' + q.meaning, 'bg-amber-400 text-slate-950');
              }
              A.speak(q.word, false);
              gateRig.visible = false;
              activeGate = null;
              updateEngFocusCard(null, 1);
              qIdx++;
              nextGateDist = player.dist + 640;
              eng.refreshMissionHud();
            }
          }

          // 11. Update Pooled Sparks
          for (let i = 0; i < sparkPool.length; i++) {
            const sp = sparkPool[i];
            if (sp.life <= 0) continue;
            sp.life -= dt;
            if (sp.life <= 0) sp.mesh.visible = false;
            else {
              sp.mesh.position.x += sp.vx * dt; sp.mesh.position.y += sp.vy * dt; sp.mesh.position.z += sp.vz * dt;
              sp.vy -= 16 * dt; sp.mesh.scale.setScalar(sp.life * 2.1);
            }
          }

          // 12. Dynamic Chase Camera following Curves & Elevation
          const isNarrow = (eng.camera.aspect || 1) < 1.15;
          const baseFov = isNarrow ? 70 : 62;
          const tgtFov = (player.blueFireTimer > 0 || player.shortcutTimer > 0) ? baseFov + 13 : (player.nitroTimer > 0 ? baseFov + 6 : baseFov);
          if (Math.abs(tgtFov - eng.camera.fov) > 0.08) {
            eng.camera.fov += (tgtFov - eng.camera.fov) * Math.min(1, dt * 6);
            eng.camera.updateProjectionMatrix();
          }

          const lookOff = projectTrackOffset(player.dist, 30);
          const camZ = isNarrow ? 15.4 : 11.6;
          const camY = (isNarrow ? 7.2 : 5.2) + jumpH * 0.65;
          const shkX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.55 : 0;
          const shkY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;

          eng.camera.position.set(player.x * (isNarrow ? 0.65 : 0.80) + shkX, camY + shkY, camZ);
          eng.camera.lookAt(player.x * 0.52 + lookOff.x * 0.25, 1.6 + jumpH * 0.45 + lookOff.y * 0.25, -22);

          speedLines.visible = player.blueFireTimer > 0 || player.shortcutTimer > 0;
          if (speedLines.visible) {
            speedLines.position.set(eng.camera.position.x, eng.camera.position.y - 3, eng.camera.position.z);
            speedLines.children.forEach((ln) => { ln.position.z += dt * 70; if (ln.position.z > 2) ln.position.z = -24; });
          }

          // 13. HUD & Curve / Missile Warning Sync (4Hz)
          if (Math.floor(elapsed * 4) !== lastHudTick) {
            lastHudTick = Math.floor(elapsed * 4);
            const rk = getPlayerRank();
            const dispM = Math.min(DISPLAY_METERS, Math.round((player.dist / TRACK_LEN) * DISPLAY_METERS));
            const kmh = Math.round(player.speed * 1.95);
            const rEl = document.getElementById('b3dCtrRankTxt');
            const sEl = document.getElementById('b3dCtrStatTxt');
            const wEl = document.getElementById('b3dCtrWarnPill');
            if (rEl) rEl.textContent = (rk === 1 ? '🥇' : (rk === 2 ? '🥈' : (rk === 3 ? '🥉' : '🏁'))) + ' อันดับ ' + rk + '/6';
            if (sEl) sEl.textContent = dispM.toLocaleString() + ' / 10,000m • ' + kmh + ' KM/H';

            if (wEl) {
              const kAhead = getCurvature(player.dist + 80);
              const scSoon = shortcutPool.find((s) => s.active && s.dist > player.dist && s.dist - player.dist < 135);
              if (incomingMissileWarn) {
                wEl.textContent = '🚨 จรวดไล่หลัง! กระโดด/โล่!'; wEl.classList.remove('hidden');
              } else if (scSoon) {
                wEl.textContent = '⚡ ทางลัดด้าน' + (scSoon.side > 0 ? 'ขวา ➡️' : 'ซ้าย ⬅️'); wEl.classList.remove('hidden');
              } else if (Math.abs(kAhead) > 0.0028) {
                wEl.textContent = kAhead > 0 ? '➡️ โค้งขวาข้างหน้า!' : '⬅️ โค้งซ้ายข้างหน้า!'; wEl.classList.remove('hidden');
              } else {
                wEl.classList.add('hidden');
              }
            }
          }

          // 14. Finish Line at 10,000m!
          if (player.dist >= TRACK_LEN) {
            finished = true;
            if (echoTimer) clearTimeout(echoTimer);
            updateEngFocusCard(null, 1);

            const finalRank = getPlayerRank();
            const isPodium = finalRank <= 3;
            const d = store.get();
            if (!d.zoneProgress.ctr) d.zoneProgress.ctr = { racesWon: 0, bestRank: 6, clears: 0 };
            d.zoneProgress.ctr.clears += 1;
            if (finalRank === 1) d.zoneProgress.ctr.racesWon += 1;
            if (finalRank < d.zoneProgress.ctr.bestRank) d.zoneProgress.ctr.bestRank = finalRank;
            store.save();

            const xpGain = isPodium ? (finalRank === 1 ? 140 : 105) : 70;
            const goldGain = isPodium ? (finalRank === 1 ? 120 : 85) : 55;

            A.playSfx('hatch');
            if (A.Music) A.Music.setSituation('victory');
            B3D.ZoneManager.finishCurrentZone({
              status: 'success',
              title: 'GT Grand Tour 10km (อันดับ ' + finalRank + '/6)',
              headline: finalRank === 1 ? '🏆 แชมป์ GT Grand Tour 10,000m!' : ('🏁 เข้าเส้นชัยอันดับ ' + finalRank + ' / 6!'),
              detail: 'ซิ่งผ่าน 5 ไบโอมทางโค้งและทางลัด • ตอบคำศัพท์ถูก ' + correctWords + '/' + bakedGates.length + ' ข้อ • คะแนนรวม ' + score,
              xp: xpGain,
              gold: goldGain,
              srs: srsLog,
              itemReward: finalRank <= 2 ? { id: 'ctr_trophy', name: 'CTR GT Champion Trophy', icon: '🏆', qty: 1 } : null
            });
          }
        },

        getContextAction() {
          if (player.heldItem && started && !finished) {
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
            shakeTimer = 0.25; triggerBlast3D(player.x, player.dist, 0x22d3ee, 0x7dd3fc); A.playSfx('boost');
            eng.showBanner('🔵 ULTRA BLUE FIRE OVERDRIVE!!', 'bg-cyan-400 text-slate-950');
          } else if (it.id === 'shield') {
            player.shieldTimer = 8.0; triggerBlast3D(player.x, player.dist, 0x38bdf8, 0xffffff); A.playSfx('pickup');
            eng.showBanner('🛡️ เปิดโล่พลาสมาป้องกันจรวด & TNT!', 'bg-sky-400 text-slate-950');
          } else if (it.id === 'tnt') {
            spawnTnt(player.x, player.dist - 6, 'player'); A.playSfx('pop');
            eng.showBanner('💣 วางกับดัก TNT ด้านหลังแล้ว!', 'bg-orange-500 text-white');
          } else if (it.id === 'missile') {
            const tgt = aiRacers.filter((a) => a.dist > player.dist - 5).sort((a, b) => a.dist - b.dist)[0] || aiRacers[0];
            fireMissile(player, tgt, true); A.playSfx('blast');
            eng.showBanner('🚀 ล็อกเป้ายิงจรวดใส่ ' + tgt.name + '!!', 'bg-rose-500 text-white');
          }
        },

        getLabels() {
          const out = [];
          aiRacers.forEach((ai) => {
            if (ai.mesh.visible && Math.abs(ai.dist - player.dist) < 70) {
              out.push({
                pos: ai.mesh.position.clone().add(new T.Vector3(0, 2.3, 0)),
                text: '🏎️ ' + ai.name,
                cls: 'bg-slate-950/85 text-amber-300 border border-white/30'
              });
            }
          });
          return out;
        },

        dispose(eng) {
          if (echoTimer) clearTimeout(echoTimer);
          const el = document.getElementById('b3dCtrHudPill');
          if (el) el.classList.add('hidden');
          const ec = document.getElementById('b3dCtrEngCard');
          if (ec) ec.classList.add('hidden');
          if (eng) {
            if (eng.renderer) eng.renderer.shadowMap.enabled = prevShadowEnabled;
            if (eng.avatar) eng.avatar.visible = true;
            if (eng.camera) { eng.camera.fov = 58; eng.camera.updateProjectionMatrix(); }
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