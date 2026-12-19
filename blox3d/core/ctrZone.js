/**
 * blox3d/zones/ctrZone.js (v12.2 — Blox3D Zone 7: CTR Turbo Speedway 3D)
 * Kid-Friendly Auto-Drive + High-Detail PBR 3D Graphics Edition
 * - 6-Lane 5,568-Stud Circuit across 5 Iconic CTR Biomes:
 *   Crash Cove -> Tiger Temple -> Hot Air Skyway -> Coco Park -> Cortex Castle (Glass Lava Bridge)
 * - Uses Blox3D Native Virtual Joystick, Jump, Boost, Context Item Button & Hybrid Fullscreen
 * - Sky Dome Gradients, Volumetric Headlight Beams, Dynamic Underglow PointLight, Spinning Windmills,
 *   Flaming Torch Tunnels, Hot Air Balloons, Mega Jump Ramps, Turbo Pads, 5 AI Racers & English Split-Gates
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  const TRACK_STUDS = 5568;
  const TRACK_HALF_W = 13.0;
  const LANE_X = [-10.8, -6.5, -2.2, 2.2, 6.5, 10.8];

  const CTR_BIOMES = [
    {
      id: 'crash_cove', name: 'CRASH COVE', th: 'อ่าวแครชโคฟ', icon: '🏝️',
      skyTop: '#0284c7', skyMid: '#38bdf8', skyHor: '#fef3c7', sunColor: '#fef08a',
      fog: 0x7dd3fc, fogDensity: 0.0032, hemiSky: 0xe0f2fe, hemiGnd: 0x0c4a6e, sunHex: 0xfffbeb,
      roadA: '#c9a368', roadB: '#bd965a', curbA: '#ef4444', curbB: '#ffffff',
      groundHex: 0x0284c7, waterMode: true, lavaMode: false, accent: 0xfacc15
    },
    {
      id: 'tiger_temple', name: 'TIGER TEMPLE', th: 'วิหารเสือเพลิง', icon: '🐯',
      skyTop: '#1e1b4b', skyMid: '#9a3412', skyHor: '#fb923c', sunColor: '#fdba74',
      fog: 0x451a03, fogDensity: 0.0044, hemiSky: 0xfed7aa, hemiGnd: 0x1c1917, sunHex: 0xffedd5,
      roadA: '#57534e', roadB: '#44403c', curbA: '#f59e0b', curbB: '#78350f',
      groundHex: 0x14532d, waterMode: false, lavaMode: false, accent: 0xf97316
    },
    {
      id: 'hot_air_skyway', name: 'HOT AIR SKYWAY', th: 'ถนนลอยฟ้าบอลลูน', icon: '🎈',
      skyTop: '#1d4ed8', skyMid: '#60a5fa', skyHor: '#fde68a', sunColor: '#ffffff',
      fog: 0xbae6fd, fogDensity: 0.0028, hemiSky: 0xf0f9ff, hemiGnd: 0x93c5fd, sunHex: 0xffffff,
      roadA: '#334155', roadB: '#1e293b', curbA: '#facc15', curbB: '#38bdf8',
      groundHex: 0xe0f2fe, waterMode: false, lavaMode: false, accent: 0x38bdf8
    },
    {
      id: 'coco_park', name: 'COCO PARK', th: 'สวนกังหันลมโคโค่', icon: '🌸',
      skyTop: '#0ea5e9', skyMid: '#7dd3fc', skyHor: '#ecfccb', sunColor: '#fef9c3',
      fog: 0xbaf0ff, fogDensity: 0.0030, hemiSky: 0xf0fdf4, hemiGnd: 0x15803d, sunHex: 0xfffbeb,
      roadA: '#d97706', roadB: '#c26808', curbA: '#f472b6', curbB: '#fef08a',
      groundHex: 0x22c55e, waterMode: false, lavaMode: false, accent: 0xf472b6
    },
    {
      id: 'cortex_castle', name: 'CORTEX CASTLE', th: 'ปราสาทสะพานลาวา', icon: '🏰',
      skyTop: '#090418', skyMid: '#2e1065', skyHor: '#7c2d12', sunColor: '#c084fc',
      fog: 0x2e1065, fogDensity: 0.0048, hemiSky: 0xc084fc, hemiGnd: 0x9a3412, sunHex: 0xe9d5ff,
      roadA: '#1e1b4b', roadB: '#312e81', curbA: '#c084fc', curbB: '#f97316',
      groundHex: 0xea580c, waterMode: false, lavaMode: true, accent: 0xc084fc
    }
  ];

  const AI_RACERS_CFG = [
    { name: 'Crash Turbo', color: 0xf97316, helm: 0x2563eb, glow: 0xfacc15, pace: 0.94, smart: 0.72 },
    { name: 'Coco Star',   color: 0xec4899, helm: 0xfde047, glow: 0xf472b6, pace: 0.92, smart: 0.76 },
    { name: 'Tiny Rex',    color: 0x22c55e, helm: 0xef4444, glow: 0x4ade80, pace: 0.90, smart: 0.64 },
    { name: 'Polar Ice',   color: 0x38bdf8, helm: 0xf8fafc, glow: 0x22d3ee, pace: 0.88, smart: 0.68 },
    { name: 'Cortex X',    color: 0x9333ea, helm: 0xfacc15, glow: 0xc084fc, pace: 0.96, smart: 0.80 }
  ];

  const ITEMS = {
    missile:   { id: 'missile',   icon: '🚀', label: '🚀 ยิงจรวดล็อกเป้า!' },
    tnt:       { id: 'tnt',       icon: '💣', label: '💣 วางกับดัก TNT!' },
    blue_fire: { id: 'blue_fire', icon: '🔵', label: '🔵 เปิด BLUE FIRE!' },
    shield:    { id: 'shield',    icon: '🛡️', label: '🛡️ เปิดโล่พลาสมา!' }
  };

  function makeCanvasTex(T, w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const tex = new T.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ==================== HIGH-DETAIL PROCEDURAL TEXTURES ====================
  function createSkyDomeTexture(T, b) {
    return makeCanvasTex(T, 512, 256, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, b.skyTop);
      g.addColorStop(0.45, b.skyMid);
      g.addColorStop(0.62, b.skyHor);
      g.addColorStop(1.0, b.skyMid);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Glowing Sun or Purple Moon Disc on horizon ahead
      const sx = W * 0.5, sy = H * 0.43;
      const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 58);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.32, b.sunColor);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 58, 0, Math.PI * 2); ctx.fill();

      // Twinkling stars in night/castle biomes
      if (b.id === 'cortex_castle' || b.id === 'tiger_temple') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 65; i++) {
          ctx.fillRect((i * 79) % W, (i * 37) % (H * 0.42), (i % 3 === 0 ? 2.5 : 1.5), (i % 3 === 0 ? 2.5 : 1.5));
        }
      }
    });
  }

  function createHighwayTexture(T, b) {
    const tex = makeCanvasTex(T, 512, 256, (ctx, W, H) => {
      if (b.lavaMode) {
        // Translucent glowing Cyber-Glass Bridge for Cortex Castle
        ctx.fillStyle = 'rgba(22, 18, 62, 0.56)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
        ctx.lineWidth = 4;
        for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else {
        ctx.fillStyle = b.roadA;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = b.roadB;
        ctx.fillRect(0, 0, W, H / 2);

        // Realistic asphalt/stone micro-grain & subtle dual tire-wear tracks per lane
        for (let i = 0; i < 360; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.08)';
          ctx.fillRect((i * 97) % W, (i * 53) % H, 4, 7);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.07)';
        const innerW = W - 48;
        for (let ln = 0; ln < 6; ln++) {
          const cx = 24 + (innerW / 6) * (ln + 0.5);
          ctx.fillRect(cx - 14, 0, 7, H);
          ctx.fillRect(cx + 7, 0, 7, H);
        }
      }

      // Crisp Rumble Curbs
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? b.curbA : b.curbB;
        ctx.fillRect(0, y, 24, 64);
        ctx.fillRect(W - 24, y, 24, 64);
      }

      // 5 Inner Dashed Lane Markers (Golden Center Double-Line)
      const innerW = W - 48;
      for (let ln = 1; ln < 6; ln++) {
        const lx = 24 + (innerW / 6) * ln;
        if (ln === 3) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(lx - 4, 0, 3, H);
          ctx.fillRect(lx + 1, 0, 3, H);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.68)';
          ctx.fillRect(lx - 2, 16, 4, 86);
          ctx.fillRect(lx - 2, 144, 4, 86);
        }
      }
    });
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(1, 20);
    return tex;
  }

  function createOceanOrLavaTex(T, isLava) {
    const tex = makeCanvasTex(T, 256, 256, (ctx, W, H) => {
      ctx.fillStyle = isLava ? '#7f1d1d' : '#0369a1';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 34; i++) {
        const gx = (i * 53) % W, gy = (i * 79) % H;
        const r = isLava ? 38 : 28;
        const g = ctx.createRadialGradient(gx, gy, 3, gx, gy, r);
        if (isLava) {
          g.addColorStop(0, '#fef08a');
          g.addColorStop(0.45, '#f97316');
          g.addColorStop(1, 'rgba(127,29,29,0)');
        } else {
          g.addColorStop(0, 'rgba(186,230,253,0.55)');
          g.addColorStop(0.5, 'rgba(56,189,248,0.28)');
          g.addColorStop(1, 'rgba(3,105,161,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
      }
    });
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(16, 20);
    return tex;
  }

  function createTurboPadTex(T) {
    return makeCanvasTex(T, 128, 256, (ctx, W, H) => {
      ctx.fillStyle = '#042f2e';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      for (let i = 0; i < 3; i++) {
        const y0 = 32 + i * 74;
        ctx.fillStyle = i === 0 ? '#22d3ee' : (i === 1 ? '#4ade80' : '#fde047');
        ctx.beginPath();
        ctx.moveTo(W / 2, y0);
        ctx.lineTo(W - 16, y0 + 44);
        ctx.lineTo(W - 16, y0 + 64);
        ctx.lineTo(W / 2, y0 + 22);
        ctx.lineTo(16, y0 + 64);
        ctx.lineTo(16, y0 + 44);
        ctx.closePath();
        ctx.fill();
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
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', W / 2, H / 2 + 4);
    });
  }

  function createTntTex(T) {
    return makeCanvasTex(T, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(8, 36, W - 16, 56);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 42px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('TNT', W / 2, H / 2 + 2);
    });
  }

  // ==================== HIGH-DETAIL SCULPTED 3D SUPERCAR / CTR KART ====================
  function buildDetailedSupercar3D(T, bodyHex, helmHex, underglowHex, isPlayer) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const matPaint = new T.MeshStandardMaterial({ color: bodyHex, metalness: 0.58, roughness: 0.18 });
    const matCarbon = new T.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.45 });
    const matChrome = new T.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.88, roughness: 0.14 });
    const matRim = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.2 });
    const matStripe = new T.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.3, roughness: 0.22 });
    const matHead = new T.MeshBasicMaterial({ color: 0xfef9c3 });
    const matTail = new T.MeshBasicMaterial({ color: 0xff1e42 });

    // Lower Carbon Splitter & Sculpted Main Tub
    const splitter = new T.Mesh(new T.BoxGeometry(2.55, 0.16, 4.95), matCarbon);
    splitter.position.set(0, 0.32, -0.15);
    rig.add(splitter);

    const body = new T.Mesh(new T.BoxGeometry(2.38, 0.56, 4.15), matPaint);
    body.position.set(0, 0.66, 0.05);
    body.castShadow = isPlayer;
    rig.add(body);

    // Aerodynamic Sloped Front Nose & Hood Scoop
    const nose = new T.Mesh(new T.BoxGeometry(1.88, 0.42, 1.35), matPaint);
    nose.position.set(0, 0.56, -2.25);
    nose.rotation.x = 0.14;
    rig.add(nose);

    const stripe = new T.Mesh(new T.BoxGeometry(0.42, 0.59, 4.55), matStripe);
    stripe.position.set(0, 0.67, -0.2);
    rig.add(stripe);

    // Sculpted Side Air Intakes (Left & Right)
    [-1.28, 1.28].forEach((sx) => {
      const pod = new T.Mesh(new T.BoxGeometry(0.42, 0.48, 2.35), matPaint);
      pod.position.set(sx, 0.62, 0.2);
      rig.add(pod);
      const vent = new T.Mesh(new T.BoxGeometry(0.45, 0.32, 0.55), matCarbon);
      vent.position.set(sx, 0.62, -0.75);
      rig.add(vent);
    });

    // Chrome Rear V12 Engine Block & Twin Turbo Exhaust Pipes
    const engBlk = new T.Mesh(new T.BoxGeometry(1.32, 0.54, 1.15), matChrome);
    engBlk.position.set(0, 1.04, 1.38);
    rig.add(engBlk);

    [-0.58, 0.58].forEach((px) => {
      const pipe = new T.Mesh(new T.CylinderGeometry(0.17, 0.22, 0.9, 8), matChrome);
      pipe.rotation.x = Math.PI / 2 - 0.16;
      pipe.position.set(px, 1.06, 2.25);
      rig.add(pipe);
    });

    // Multi-Tier Carbon GT Spoiler Wing
    const wing = new T.Mesh(new T.BoxGeometry(2.72, 0.14, 0.65), matCarbon);
    wing.position.set(0, 1.72, 1.92);
    rig.add(wing);
    [-1.34, 1.34].forEach((wx) => {
      const endPlate = new T.Mesh(new T.BoxGeometry(0.1, 0.44, 0.72), matPaint);
      endPlate.position.set(wx, 1.72, 1.92);
      rig.add(endPlate);
    });
    [-0.86, 0.86].forEach((sx) => {
      const strut = new T.Mesh(new T.BoxGeometry(0.14, 0.78, 0.22), matCarbon);
      strut.position.set(sx, 1.32, 1.92);
      rig.add(strut);
    });

    // Glowing LED Headlights + Volumetric Road Light Cones (for Player)
    [-0.78, 0.78].forEach((lx) => {
      const hl = new T.Mesh(new T.BoxGeometry(0.48, 0.18, 0.12), matHead);
      hl.position.set(lx, 0.66, -2.85);
      rig.add(hl);
      if (isPlayer) {
        const beam = new T.Mesh(
          new T.ConeGeometry(1.65, 8.5, 10, 1, true),
          new T.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.13, side: T.DoubleSide, blending: T.AdditiveBlending })
        );
        beam.rotation.x = Math.PI / 2;
        beam.position.set(lx, 0.55, -7.1);
        rig.add(beam);
      }
    });

    // Full-Width Neon Red Tail-Light Bar
    const tailBar = new T.Mesh(new T.BoxGeometry(2.15, 0.18, 0.12), matTail);
    tailBar.position.set(0, 0.82, 2.15);
    rig.add(tailBar);

    // Steering Wheel (visible inside open cockpit)
    const steerWheel = new T.Mesh(new T.TorusGeometry(0.28, 0.055, 6, 12), matCarbon);
    steerWheel.position.set(0, 1.18, -0.58);
    steerWheel.rotation.x = 0.45;
    rig.add(steerWheel);

    // AI Driver (Player uses their own live Blox3D Avatar!)
    if (!isPlayer) {
      const matHelm = new T.MeshStandardMaterial({ color: helmHex || 0x2563eb, roughness: 0.25, metalness: 0.3 });
      const matSkin = new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 });
      const torso = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 0.5), matHelm);
      torso.position.set(0, 1.28, 0.12);
      rig.add(torso);
      const head = new T.Mesh(new T.BoxGeometry(0.66, 0.66, 0.66), matSkin);
      head.position.set(0, 1.88, 0.12);
      rig.add(head);
      const helm = new T.Mesh(new T.BoxGeometry(0.74, 0.42, 0.74), matHelm);
      helm.position.set(0, 2.08, 0.12);
      rig.add(helm);
    }

    // Underglow Aura Plane + Real Dynamic PointLight (Player)
    if (underglowHex) {
      const ug = new T.Mesh(
        new T.PlaneGeometry(2.75, 4.65),
        new T.MeshBasicMaterial({ color: underglowHex, transparent: true, opacity: 0.48, side: T.DoubleSide, blending: T.AdditiveBlending })
      );
      ug.rotation.x = -Math.PI / 2;
      ug.position.y = 0.08;
      root.add(ug);
    }
    let glowLight = null;
    if (isPlayer) {
      glowLight = new T.PointLight(underglowHex || 0x22d3ee, 1.8, 12);
      glowLight.position.set(0, 1.1, 0.8);
      root.add(glowLight);
    }

    // 4 Oversized Racing Wheels with Alloy Rims & Turning Front Axles
    const wheels = [];
    const frontWheels = [];
    [[-1.42, -1.42, true], [1.42, -1.42, true], [-1.48, 1.28, false], [1.48, 1.28, false]].forEach(([wx, wz, isFront]) => {
      const steerPivot = new T.Group();
      steerPivot.position.set(wx, isFront ? 0.48 : 0.56, wz);
      const spinGrp = new T.Group();
      const rad = isFront ? 0.48 : 0.56;
      const tire = new T.Mesh(new T.CylinderGeometry(rad, rad, 0.5, 14), matCarbon);
      tire.rotation.z = Math.PI / 2;
      spinGrp.add(tire);
      const rim = new T.Mesh(new T.CylinderGeometry(rad * 0.58, rad * 0.58, 0.53, 8), matRim);
      rim.rotation.z = Math.PI / 2;
      spinGrp.add(rim);
      const hub = new T.Mesh(new T.BoxGeometry(0.55, rad * 0.85, 0.14), matChrome);
      spinGrp.add(hub);
      steerPivot.add(spinGrp);
      root.add(steerPivot);
      wheels.push(spinGrp);
      if (isFront) frontWheels.push(steerPivot);
    });

    // Layered Volumetric Exhaust Flame Cones (Outer + Bright Core)
    const flames = [];
    const flameOuterMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88, blending: T.AdditiveBlending });
    const flameCoreMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending });
    [-0.58, 0.58].forEach((fx) => {
      const fg = new T.Group();
      const outer = new T.Mesh(new T.ConeGeometry(0.32, 2.2, 8), flameOuterMat);
      outer.rotation.x = Math.PI / 2;
      const core = new T.Mesh(new T.ConeGeometry(0.16, 1.4, 6), flameCoreMat);
      core.rotation.x = Math.PI / 2;
      core.position.z = -0.35;
      fg.add(outer, core);
      fg.position.set(fx, 1.06, 3.55);
      fg.visible = false;
      rig.add(fg);
      flames.push(fg);
    });

    // Plasma Shield Dome
    const shieldDome = new T.Mesh(
      new T.SphereGeometry(2.95, 16, 12),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.34, wireframe: true, blending: T.AdditiveBlending })
    );
    shieldDome.position.y = 1.25;
    shieldDome.visible = false;
    root.add(shieldDome);

    root.userData = { rig, steerWheel, wheels, frontWheels, flames, flameOuterMat, shieldDome, glowLight };
    return root;
  }

  // ==================== DETAILED 5-BIOME 3D LANDMARKS ====================
  function buildLandmark3D(T, biomeId, side, variant) {
    const g = new T.Group();

    if (biomeId === 'crash_cove') {
      // Sandy islet embankment + curved coconut palm + tropical foliage
      const sand = new T.Mesh(new T.CylinderGeometry(4.2, 5.8, 1.8, 7), new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 }));
      sand.position.set(side * 1.2, -0.7, 0);
      g.add(sand);

      const trunkMat = new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
      for (let s = 0; s < 4; s++) {
        const seg = new T.Mesh(new T.CylinderGeometry(0.36 - s * 0.04, 0.44 - s * 0.04, 2.5, 6), trunkMat);
        seg.position.set(-side * s * 0.45, 1.2 + s * 2.2, 0);
        seg.rotation.z = side * (0.12 + s * 0.06);
        g.add(seg);
      }
      const leafMat = new T.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 });
      const topX = -side * 1.4;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(4.2, 0.22, 1.15), leafMat);
        frond.position.set(topX + Math.cos(a) * 1.9, 9.6, Math.sin(a) * 1.9);
        frond.rotation.y = -a; frond.rotation.z = -0.38;
        g.add(frond);
      }
      if (variant === 0 && side === -1) {
        // Wooden Beach Archway over highway
        const wood = new T.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
        const beam = new T.Mesh(new T.BoxGeometry(33, 1.6, 1.6), wood);
        beam.position.set(17, 10.5, 0);
        g.add(beam);
      }
    } else if (biomeId === 'tiger_temple') {
      // Carved Temple Columns + Volumetric Flaming Torch Braziers + Torch Tunnel Arch
      const stone = new T.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 });
      const gold = new T.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.25 });
      const col = new T.Mesh(new T.BoxGeometry(2.6, 12, 2.6), stone);
      col.position.y = 6; g.add(col);
      const trim = new T.Mesh(new T.BoxGeometry(3.2, 1.2, 3.2), gold);
      trim.position.y = 12.2; g.add(trim);
      const fireOuter = new T.Mesh(new T.ConeGeometry(1.15, 3.2, 7), new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, blending: T.AdditiveBlending }));
      fireOuter.position.y = 14.3; g.add(fireOuter);
      const fireCore = new T.Mesh(new T.ConeGeometry(0.58, 2.0, 6), new T.MeshBasicMaterial({ color: 0xfef08a, blending: T.AdditiveBlending }));
      fireCore.position.y = 13.8; g.add(fireCore);
      g.userData.animFlame = fireOuter;

      if (variant === 0 && side === -1) {
        const arch = new T.Mesh(new T.BoxGeometry(34, 2.6, 3.4), stone);
        arch.position.set(17, 11.8, 0); g.add(arch);
      }
    } else if (biomeId === 'hot_air_skyway') {
      // Multi-Color Hot Air Balloon with Glowing Burner + Layered Clouds
      const pal = [0xef4444, 0xfacc15, 0xec4899, 0x22c55e];
      const balloon = new T.Group();
      const env = new T.Mesh(new T.SphereGeometry(4.8, 16, 12), new T.MeshStandardMaterial({ color: pal[variant % pal.length], roughness: 0.4 }));
      const band1 = new T.Mesh(new T.TorusGeometry(4.78, 0.36, 8, 20), new T.MeshBasicMaterial({ color: 0xffffff }));
      band1.rotation.x = Math.PI / 2;
      const burner = new T.Mesh(new T.SphereGeometry(0.7, 8, 8), new T.MeshBasicMaterial({ color: 0xfde047, blending: T.AdditiveBlending }));
      burner.position.y = -5.1;
      const basket = new T.Mesh(new T.BoxGeometry(1.7, 1.4, 1.7), new T.MeshStandardMaterial({ color: 0x78350f }));
      basket.position.y = -6.8;
      balloon.add(env, band1, burner, basket);
      balloon.position.set(side * 6, 15 + variant * 3, 0);
      g.add(balloon);
      g.userData.floatObj = balloon;

      const cMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
      const cl1 = new T.Mesh(new T.SphereGeometry(3.8, 10, 8), cMat); cl1.scale.set(1.8, 0.65, 1.2); cl1.position.set(side * 2, 0.5, 0);
      const cl2 = new T.Mesh(new T.SphereGeometry(2.8, 10, 8), cMat); cl2.scale.set(1.5, 0.7, 1.1); cl2.position.set(side * 5, 1.4, 1.2);
      g.add(cl1, cl2);
    } else if (biomeId === 'coco_park') {
      // Spinning Dutch Windmill + Vibrant Flower Beds
      const wall = new T.Mesh(new T.CylinderGeometry(1.9, 3.0, 12.5, 10), new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }));
      wall.position.y = 6.2; g.add(wall);
      const roof = new T.Mesh(new T.ConeGeometry(2.8, 3.6, 10), new T.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 }));
      roof.position.y = 14.2; g.add(roof);
      const hub = new T.Group();
      hub.position.set(0, 10.6, 2.4);
      const sailMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
      const sparMat = new T.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
      for (let i = 0; i < 4; i++) {
        const arm = new T.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        const spar = new T.Mesh(new T.BoxGeometry(0.24, 6.4, 0.24), sparMat); spar.position.y = 3.2; arm.add(spar);
        const sail = new T.Mesh(new T.BoxGeometry(1.2, 5.2, 0.12), sailMat); sail.position.set(0.55, 3.6, 0); arm.add(sail);
        hub.add(arm);
      }
      g.add(hub);
      g.userData.spinObj = hub;

      const flower = new T.Mesh(new T.BoxGeometry(2.8, 0.75, 5.2), new T.MeshStandardMaterial({ color: variant % 2 === 0 ? 0xf472b6 : 0xfacc15 }));
      flower.position.set(-side * 2.2, 0.35, 0); g.add(flower);
    } else {
      // Cortex Castle Gothic Spire + Glowing Stained Glass + Floating Crystal
      const dark = new T.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.35, roughness: 0.6 });
      const glow = new T.MeshBasicMaterial({ color: variant % 2 === 0 ? 0xc084fc : 0xf97316 });
      const tower = new T.Mesh(new T.BoxGeometry(3.6, 17, 3.6), dark);
      tower.position.y = 8.5; g.add(tower);
      const spire = new T.Mesh(new T.ConeGeometry(2.7, 6.2, 4), dark);
      spire.position.y = 20; spire.rotation.y = Math.PI / 4; g.add(spire);
      const win = new T.Mesh(new T.BoxGeometry(1.3, 4.8, 3.8), glow);
      win.position.y = 11; g.add(win);
    }
    return g;
  }

  // ==================== 3D SPLIT-GATE & STADIUM LEADERBOARD ====================
  function buildSplitGate3D(T, options, wordText) {
    const grp = new T.Group();
    const postMat = new T.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.65, roughness: 0.25 });
    [-13.4, -4.45, 4.45, 13.4].forEach((px) => {
      const c = new T.Mesh(new T.BoxGeometry(0.65, 9.5, 0.85), postMat);
      c.position.set(px, 4.75, 0); grp.add(c);
    });

    const headTex = makeCanvasTex(T, 768, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#312e81'); g.addColorStop(0.5, '#0f172a'); g.addColorStop(1, '#312e81');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.fillStyle = '#fde047'; ctx.font = '900 48px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('📘 ' + String(wordText || '').toUpperCase(), W / 2, H / 2);
    });
    const headMesh = new T.Mesh(new T.BoxGeometry(27.6, 2.5, 0.75), new T.MeshBasicMaterial({ map: headTex }));
    headMesh.position.set(0, 9.4, 0); grp.add(headMesh);

    const doorCenters = [-8.9, 0, 8.9];
    const doorColors = ['#38bdf8', '#a855f7', '#f472b6'];
    const doors = [];

    options.slice(0, 3).forEach((txt, idx) => {
      const tex = makeCanvasTex(T, 384, 224, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.90)'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = doorColors[idx]; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const s = String(txt || '').trim();
        ctx.font = s.length > 10 ? '900 38px Prompt, sans-serif' : '900 48px Prompt, sans-serif';
        if (s.length <= 13) ctx.fillText(s, W / 2, H / 2);
        else { const m = Math.ceil(s.length / 2); ctx.fillText(s.slice(0, m), W / 2, H * 0.36); ctx.fillText(s.slice(m), W / 2, H * 0.66); }
      });
      const panel = new T.Mesh(new T.PlaneGeometry(8.2, 4.7), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, side: T.DoubleSide }));
      panel.position.set(doorCenters[idx], 4.0, 0);
      grp.add(panel);
      doors.push({ mesh: panel, idx });
    });

    grp.userData = { doors };
    return grp;
  }

  function buildStadiumArch3D(T) {
    const grp = new T.Group();
    const metal = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.25 });
    [-14.4, 14.4].forEach((px) => {
      const p = new T.Mesh(new T.BoxGeometry(1.15, 13.5, 1.15), metal); p.position.set(px, 6.75, 0); grp.add(p);
    });
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const tex = new T.CanvasTexture(c);
    const scr = new T.Mesh(new T.BoxGeometry(27.8, 4.3, 0.8), new T.MeshBasicMaterial({ map: tex }));
    scr.position.set(0, 12.8, 0); grp.add(scr);

    grp.userData = {
      updateBoard(biome, standings) {
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = '#' + biome.accent.toString(16).padStart(6, '0');
        ctx.lineWidth = 8; ctx.strokeRect(4, 4, 504, 152);
        ctx.fillStyle = '#fde047'; ctx.font = '900 28px Prompt, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🏟️ BLOX CTR • ' + biome.icon + ' ' + biome.name, 256, 40);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Prompt, sans-serif';
        ctx.fillText(standings.slice(0, 3).map((r, i) => '#' + (i + 1) + ' ' + r.name.slice(0, 9)).join('   |   '), 256, 94);
        ctx.fillStyle = '#38bdf8'; ctx.font = '700 18px Prompt, sans-serif';
        ctx.fillText('6 LANES • MEGA JUMPS • TURBO PADS • BLUE FIRE!', 256, 136);
        tex.needsUpdate = true;
      }
    };
    return grp;
  }

  // ==================== REGISTER ZONE 7: CTR TURBO SPEEDWAY ====================
  B3D.Zones.ctr = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const ageMode = store.get().profile.ageMode || 'kids';

      // Load English vocabulary words for Split-Gates
      const words = await A.fetchBossWords(ageMode);
      const questions = A.shuffle(words.slice()).slice(0, 8);

      // Start energetic racing BGM
      if (A.Music && typeof A.Music.playZone === 'function') A.Music.playZone('obby');

      // 1. Lighting & Sky Dome (High-Detail Atmosphere)
      let biomeIdx = 0;
      let biome = CTR_BIOMES[0];
      scene.fog = new T.FogExp2(biome.fog, biome.fogDensity);

      const hemi = new T.HemisphereLight(biome.hemiSky, biome.hemiGnd, 1.18);
      scene.add(hemi);
      const sun = new T.DirectionalLight(biome.sunHex, 1.35);
      sun.position.set(42, 78, 35);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      scene.add(sun);

      const skyMat = new T.MeshBasicMaterial({ map: createSkyDomeTexture(T, biome), side: T.BackSide, fog: false });
      const skyDome = new T.Mesh(new T.SphereGeometry(260, 20, 14), skyMat);
      scene.add(skyDome);

      // 2. Ground (Ocean / Meadow / Glowing Molten Lava) + 6-Lane Glossy Highway
      const oceanTex = createOceanOrLavaTex(T, false);
      const lavaTex = createOceanOrLavaTex(T, true);
      const groundMat = new T.MeshStandardMaterial({ map: oceanTex, color: 0xffffff, roughness: 0.35, metalness: 0.15 });
      const groundMesh = new T.Mesh(new T.PlaneGeometry(440, 480), groundMat);
      groundMesh.rotation.x = -Math.PI / 2;
      groundMesh.position.set(0, -1.8, -155);
      scene.add(groundMesh);

      let roadTex = createHighwayTexture(T, biome);
      const roadMat = new T.MeshStandardMaterial({ map: roadTex, roughness: 0.42, metalness: 0.12 });
      const roadMesh = new T.Mesh(new T.PlaneGeometry(27.5, 360), roadMat);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.position.set(0, 0, -145);
      roadMesh.receiveShadow = true;
      scene.add(roadMesh);

      // Metallic Side Guard Rails with Neon Accent Strip
      const railMat = new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 });
      const neonRailMat = new T.MeshBasicMaterial({ color: biome.accent });
      [-14.1, 14.1].forEach((rx) => {
        const rail = new T.Mesh(new T.BoxGeometry(0.55, 1.15, 360), railMat);
        rail.position.set(rx, 0.58, -145); scene.add(rail);
        const strip = new T.Mesh(new T.BoxGeometry(0.62, 0.22, 360), neonRailMat);
        strip.position.set(rx, 0.92, -145); scene.add(strip);
      });

      // 3. Stadium Arch & Starting Lights
      const stadiumArch = buildStadiumArch3D(T);
      stadiumArch.position.set(0, 0, -68);
      scene.add(stadiumArch);

      const startArch = new T.Group();
      const archMat = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55 });
      [-14.2, 14.2].forEach((px) => { const p = new T.Mesh(new T.BoxGeometry(1, 9.5, 1), archMat); p.position.set(px, 4.75, 0); startArch.add(p); });
      const topBar = new T.Mesh(new T.BoxGeometry(29.5, 1.5, 1), archMat); topBar.position.set(0, 9.2, 0); startArch.add(topBar);
      const startLights = [-4.2, 0, 4.2].map((lx) => {
        const lm = new T.MeshBasicMaterial({ color: 0xef4444 });
        const sp = new T.Mesh(new T.SphereGeometry(0.68, 10, 10), lm);
        sp.position.set(lx, 8.1, 0.52); startArch.add(sp); return lm;
      });
      startArch.position.set(0, 0, -14);
      scene.add(startArch);

      // 4. Player Supercar + 5 AI Supercars
      const playerKart = buildDetailedSupercar3D(T, 0xf59e0b, 0x2563eb, 0x22d3ee, true);
      scene.add(playerKart);

      const player = {
        id: 'player', name: store.get().profile.displayName || 'Blox Racer', isPlayer: true,
        x: 0, prevX: 0, dist: 0, speed: 0, baseSpeed: 182,
        blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
        steerHoldTimer: 0, steerDir: 0, wasBoostBtn: false,
        heldItem: null, mesh: playerKart
      };

      const aiRacers = AI_RACERS_CFG.map((cfg, idx) => {
        const ln = idx < 2 ? idx : idx + 1;
        const mesh = buildDetailedSupercar3D(T, cfg.color, cfg.helm, cfg.glow, false);
        mesh.position.set(LANE_X[ln], 0, -(idx % 2 === 0 ? 5 : -4));
        scene.add(mesh);
        return {
          id: 'ai_' + idx, name: cfg.name, isPlayer: false,
          x: LANE_X[ln], targetX: LANE_X[ln], y: 0, vy: 0,
          dist: idx % 2 === 0 ? 5 : -4, speed: 0, baseSpeed: 182 * cfg.pace,
          smart: cfg.smart, blueFireTimer: 0, spinTimer: 0, shieldTimer: 0,
          decisionCd: 0.7 + idx * 0.25, mesh
        };
      });
      const allRacers = [player].concat(aiRacers);

      // 5. Speed-Lines Group attached near camera (visible during Blue Fire!)
      const speedLines = new T.Group();
      const slMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.58, blending: T.AdditiveBlending });
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const ln = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 7.5), slMat);
        ln.position.set(Math.cos(ang) * 7.5, Math.sin(ang) * 4.5 + 3.5, -10 - (i % 4) * 3);
        speedLines.add(ln);
      }
      speedLines.visible = false;
      scene.add(speedLines);

      // Shared Textures & Dynamic Pools
      const turboPadTex = createTurboPadTex(T);
      const crateTex = createCrateTex(T);
      const tntTex = createTntTex(T);

      let landmarks = [];
      const turboPads = [];
      const ramps = [];
      const crates = [];
      const tnts = [];
      const missiles = [];

      function rebuildLandmarks(bId) {
        landmarks.forEach((l) => scene.remove(l.mesh));
        landmarks = [];
        for (let i = 0; i < 20; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const m = buildLandmark3D(T, bId, side, i % 3);
          m.position.set(side * (bId === 'hot_air_skyway' ? 20.5 : 17.5), 0, -i * 15);
          scene.add(m);
          landmarks.push({ mesh: m, phase: i * 0.7 });
        }
      }

      function applyBiome(b) {
        biome = b;
        scene.fog = new T.FogExp2(b.fog, b.fogDensity);
        hemi.color.setHex(b.hemiSky);
        hemi.groundColor.setHex(b.hemiGnd);
        sun.color.setHex(b.sunHex);
        neonRailMat.color.setHex(b.accent);

        if (skyMat.map) skyMat.map.dispose();
        skyMat.map = createSkyDomeTexture(T, b);
        skyMat.needsUpdate = true;

        if (b.lavaMode) {
          groundMat.map = lavaTex; groundMat.color.setHex(0xffffff);
          groundMat.emissive = new T.Color(0xea580c); groundMat.emissiveIntensity = 0.85;
          roadMat.transparent = true; roadMat.opacity = 0.66;
        } else if (b.waterMode) {
          groundMat.map = oceanTex; groundMat.color.setHex(0xffffff);
          groundMat.emissive = new T.Color(0x000000); groundMat.emissiveIntensity = 0;
          roadMat.transparent = false; roadMat.opacity = 1.0;
        } else {
          groundMat.map = null; groundMat.color.setHex(b.groundHex);
          groundMat.emissive = new T.Color(0x000000); groundMat.emissiveIntensity = 0;
          roadMat.transparent = false; roadMat.opacity = 1.0;
        }
        groundMat.needsUpdate = true;

        const oldRoad = roadTex;
        roadTex = createHighwayTexture(T, b);
        roadMat.map = roadTex; roadMat.needsUpdate = true;
        if (oldRoad) oldRoad.dispose();

        rebuildLandmarks(b.id);
      }

      applyBiome(biome);

      // 6. Lightweight Floating CTR Race Pill inside Blox3D Viewport
      let hudEl = document.getElementById('b3dCtrHudPill');
      if (!hudEl) {
        const wrap = document.getElementById('b3dViewportWrap');
        if (wrap) {
          hudEl = document.createElement('div');
          hudEl.id = 'b3dCtrHudPill';
          hudEl.className = 'absolute top-[92px] right-2 z-20 pointer-events-none flex flex-col items-end gap-1';
          hudEl.innerHTML =
            '<div id="b3dCtrRankTxt" class="px-2.5 py-0.5 rounded-xl bg-slate-950/85 border border-amber-400 text-xs font-black text-yellow-300 shadow">🥇 อันดับ 1/6</div>' +
            '<div id="b3dCtrStatTxt" class="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-cyan-400/50 text-[10px] font-bold text-cyan-200">0 / 5,568m • 0 KM/H</div>';
          wrap.appendChild(hudEl);
        }
      }
      if (hudEl) hudEl.classList.remove('hidden');

      // Race State
      let countdown = 3.0; // Crisp 3-2-1-GO!
      let started = false;
      let finished = false;
      let elapsed = 0;
      let qIdx = 0;
      let activeGate = null;
      let nextGateDist = 520;
      let nextPadDist = 175;
      let nextRampDist = 310;
      let nextCrateDist = 240;
      let correctWords = 0;
      let score = 0;
      let shakeTimer = 0;
      let lightningTimer = 3.0;
      let wasAirborne = false;
      let lastRankTick = -1;
      const srsLog = [];

      function getStandings() { return allRacers.slice().sort((a, b) => b.dist - a.dist); }
      function getPlayerRank() { return getStandings().findIndex((r) => r.isPlayer) + 1; }

      function spawnTnt(x, dist, ownerId) {
        const m = new T.Mesh(new T.BoxGeometry(2.2, 2.2, 2.2), new T.MeshStandardMaterial({ map: tntTex, roughness: 0.4 }));
        m.position.set(x, 1.1, -(dist - player.dist));
        scene.add(m);
        tnts.push({ mesh: m, x, dist, ownerId, alive: true });
      }

      function spawnMissile(shooter, target) {
        const g = new T.Group();
        const bd = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 2.5, 8), new T.MeshBasicMaterial({ color: 0xef4444 }));
        bd.rotation.x = Math.PI / 2; g.add(bd);
        const tp = new T.Mesh(new T.ConeGeometry(0.36, 0.8, 8), new T.MeshBasicMaterial({ color: 0xfde047 }));
        tp.rotation.x = -Math.PI / 2; tp.position.z = -1.55; g.add(tp);
        g.position.set(shooter.x, 1.3, -(shooter.dist - player.dist));
        scene.add(g);
        missiles.push({ mesh: g, x: shooter.x, dist: shooter.dist + 3, target, alive: true });
      }

      function rollItem(eng) {
        const rk = getPlayerRank();
        const pool = rk >= 4 ? ['blue_fire', 'missile', 'blue_fire', 'shield'] : ['missile', 'blue_fire', 'tnt', 'shield'];
        player.heldItem = ITEMS[pool[Math.floor(Math.random() * pool.length)]];
        A.playSfx('pickup');
        eng.showBanner('🎁 เก็บกล่อง ? ได้: ' + player.heldItem.label, 'bg-amber-400 text-slate-950');
      }

      return {
        id: 'ctr',
        isHub: false,
        scene,
        bounds: { minX: -TRACK_HALF_W + 1.4, maxX: TRACK_HALF_W - 1.4, minZ: -12, maxZ: 12 },
        spawn: { x: 0, y: 0.28, z: 0, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 99,

        getSurfaceY() { return 0.28; },

        getMissionInfo() {
          if (activeGate) {
            return {
              tag: '🚦 SPLIT-GATE • เลือกช่องให้ตรงคำแปล!',
              text: 'คำว่า "' + activeGate.q.word.toUpperCase() + '" แปลว่าอะไร? โยกจอยเข้าช่องคำตอบเลย!',
              speak: activeGate.q.word
            };
          }
          return {
            tag: biome.icon + ' CTR SPEEDWAY — ' + biome.th.toUpperCase(),
            text: 'โยกจอยซ้าย-ขวาเลี้ยว & ดริฟต์ • ⬆️ กระโดด • ⚡ Blue Fire • ชนกล่อง ? แล้วยิงไอเทม!',
            speak: 'Drive through five worlds and hit the right English gate!'
          };
        },

        update(dt, eng) {
          if (finished) return;
          elapsed += dt;

          // Lock camera yaw so Blox3D Joystick ALWAYS steers cleanly Left (-X) / Right (+X)
          eng.camYaw = 0;
          eng.avatar.position.z = 0;

          // 1. Crisp 3-2-1-GO Starting Grid
          if (!started) {
            countdown -= dt;
            const sec = Math.max(1, Math.ceil(countdown));
            if (countdown <= 1.2) startLights.forEach((m) => m.color.setHex(0xfacc15));
            if (countdown <= 0) {
              started = true;
              startLights.forEach((m) => m.color.setHex(0x22c55e));
              A.playSfx('boost');
              eng.showBanner('🚦 GO!! ลุยสนาม CTR 6 เลน 5,568 Studs!!', 'bg-emerald-400 text-slate-950');
            } else {
              eng.avatar.position.x = 0;
            }
          }

          // 2. Biome Progression across 5,568 Studs
          const nextBi = Math.min(4, Math.floor((player.dist / TRACK_STUDS) * 5));
          if (nextBi !== biomeIdx) {
            biomeIdx = nextBi;
            applyBiome(CTR_BIOMES[biomeIdx]);
            A.playSfx('portal');
            eng.showBanner(biome.icon + ' เข้าสู่ ' + biome.name + ' (' + biome.th + ')!', 'bg-indigo-500 text-white');
            eng.refreshMissionHud();
          }

          // Animate Ocean / Molten Lava & Castle Lightning
          if (biome.waterMode) { oceanTex.offset.y = (oceanTex.offset.y - dt * 0.16) % 1; }
          if (biome.lavaMode) {
            lavaTex.offset.y = (lavaTex.offset.y - dt * 0.28) % 1;
            lavaTex.offset.x = Math.sin(elapsed * 0.6) * 0.08;
            lightningTimer -= dt;
            if (lightningTimer <= 0) { lightningTimer = 3.2 + Math.random() * 4; hemi.intensity = 2.8; }
            else hemi.intensity += (1.18 - hemi.intensity) * Math.min(1, dt * 8);
          }

          // 3. Player Speed, Native Boost Button -> Blue Fire, Auto-Drift Boost
          if (player.blueFireTimer > 0) player.blueFireTimer = Math.max(0, player.blueFireTimer - dt);
          if (player.nitroTimer > 0) player.nitroTimer = Math.max(0, player.nitroTimer - dt);
          if (player.spinTimer > 0) player.spinTimer = Math.max(0, player.spinTimer - dt);
          if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
          if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

          // Native ⚡ Boost button triggers Blue Fire!
          const boostPressedNow = eng.boostTimer > 2.4;
          if (started && boostPressedNow && !player.wasBoostBtn) {
            player.blueFireTimer = Math.max(player.blueFireTimer, 2.8);
            shakeTimer = 0.22;
            eng.showBanner('🔵 BLUE FIRE TURBO!!', 'bg-cyan-400 text-slate-950');
          }
          player.wasBoostBtn = boostPressedNow;

          const slowGate = Boolean(activeGate && (activeGate.dist - player.dist) < 115);
          let tgtSpd = 0;
          if (started) {
            tgtSpd = player.baseSpeed;
            if (slowGate) tgtSpd *= (ageMode === 'toddler' ? 0.42 : 0.56);
            else if (player.spinTimer > 0) tgtSpd *= 0.45;
            else if (player.blueFireTimer > 0) tgtSpd *= 1.56;
            else if (player.nitroTimer > 0) tgtSpd *= 1.28;
          }
          player.speed += (tgtSpd - player.speed) * Math.min(1, dt * 5.5);
          player.dist += player.speed * dt;

          // Read smooth lateral steering from Blox3D's native Joystick/WASD
          player.x = eng.avatar.position.x;
          const vx = (player.x - player.prevX) / Math.max(0.005, dt);
          player.prevX = player.x;

          // Kid-Friendly Auto-Drift: hold steering smoothly -> charge sparks -> release for Mini-Turbo!
          const isSteeringHard = started && Math.abs(vx) > 6.5 && eng.onGround && player.spinTimer <= 0;
          if (isSteeringHard) {
            player.steerDir = vx > 0 ? 1 : -1;
            player.steerHoldTimer += dt;
            if (player.steerHoldTimer > 0.35 && Math.random() < 0.45) {
              eng.spawnBurst(new T.Vector3(player.x - player.steerDir * 1.1, 0.35, 1.8), player.steerHoldTimer > 0.85 ? 0x22d3ee : 0xfacc15);
            }
          } else {
            if (player.steerHoldTimer >= 0.72) {
              player.nitroTimer = Math.max(player.nitroTimer, 1.6);
              A.playSfx('boost');
              eng.showBanner('🌀 AUTO-DRIFT TURBO BOOST!', 'bg-amber-400 text-slate-950');
            }
            player.steerHoldTimer = 0;
          }

          // Jump & Landing Trick Boost
          const jumpH = Math.max(0, eng.physY - 0.28);
          if (wasAirborne && jumpH <= 0.05 && started) {
            player.nitroTimer = Math.max(player.nitroTimer, 1.3);
            shakeTimer = 0.16;
            eng.spawnBurst(new T.Vector3(player.x, 0.4, 1.4), 0xfacc15);
            A.playSfx('pickup');
          }
          wasAirborne = jumpH > 1.8;

          // Position Sculpted Supercar + Seat Blox3D Avatar inside Cockpit + Flying Companion Pet!
          playerKart.position.set(player.x, jumpH, 0);
          if (player.spinTimer > 0) {
            playerKart.rotation.y += dt * 14;
          } else {
            const driftAng = player.steerHoldTimer > 0.3 ? (-player.steerDir * 0.22) : (-vx * 0.011);
            playerKart.rotation.y += (driftAng - playerKart.rotation.y) * Math.min(1, dt * 10);
          }
          playerKart.rotation.x = jumpH > 0.1 ? Math.max(-0.32, Math.min(0.38, eng.vy * 0.02)) : 0;

          const u = playerKart.userData;
          u.rig.rotation.z = -vx * 0.008;
          u.steerWheel.rotation.z = -vx * 0.04;
          u.frontWheels.forEach((fw) => { fw.rotation.y = Math.max(-0.38, Math.min(0.38, -vx * 0.02)); });
          u.wheels.forEach((w) => { w.rotation.x -= dt * (player.speed * 0.14); });

          const flamesOn = player.blueFireTimer > 0 || player.nitroTimer > 0 || player.steerHoldTimer > 0.35;
          u.flameOuterMat.color.setHex(player.blueFireTimer > 0 ? 0x22d3ee : (player.nitroTimer > 0 ? 0xfde047 : 0xf97316));
          u.flames.forEach((fl) => {
            fl.visible = flamesOn;
            if (flamesOn) fl.scale.set(player.blueFireTimer > 0 ? 1.45 : 1, 0.8 + Math.random() * 0.9, player.blueFireTimer > 0 ? 1.45 : 1);
          });
          if (u.glowLight) u.glowLight.color.setHex(player.blueFireTimer > 0 ? 0x22d3ee : 0xf59e0b);
          u.shieldDome.visible = player.shieldTimer > 0;
          if (player.shieldTimer > 0) u.shieldDome.rotation.y += dt * 3;

          // Seat Player Avatar cleanly inside cockpit
          eng.avatar.position.set(player.x, jumpH + 0.56, 0.18);
          eng.avatar.rotation.y = Math.PI + playerKart.rotation.y;
          eng.avatar.userData.legL.rotation.x = -1.25;
          eng.avatar.userData.legR.rotation.x = -1.25;
          eng.avatar.userData.armL.rotation.x = -1.15;
          eng.avatar.userData.armR.rotation.x = -1.15;

          // Companion Pet flies & cheers right alongside the Supercar!
          if (eng.pet) {
            eng.pet.position.set(player.x - 3.3, jumpH + 2.3 + Math.sin(elapsed * 6) * 0.35, 0.8);
            eng.pet.rotation.y = Math.PI;
          }

          // Scroll Highway, Landmarks & Stadium Board
          roadTex.offset.y = (roadTex.offset.y - (player.speed * dt * 0.056)) % 1;
          startArch.position.z = -(14 - player.dist);
          startArch.visible = startArch.position.z < 30;
          stadiumArch.position.z += player.speed * dt;
          if (stadiumArch.position.z > 24) {
            stadiumArch.position.z = -195;
            stadiumArch.userData.updateBoard(biome, getStandings());
          }
          landmarks.forEach((lm) => {
            lm.mesh.position.z += player.speed * dt;
            if (lm.mesh.position.z > 24) lm.mesh.position.z -= 300;
            if (lm.mesh.userData.spinObj) lm.mesh.userData.spinObj.rotation.z += dt * 1.4;
            if (lm.mesh.userData.floatObj) lm.mesh.userData.floatObj.position.y = 15 + Math.sin(elapsed * 1.6 + lm.phase) * 2.2;
            if (lm.mesh.userData.animFlame) lm.mesh.userData.animFlame.scale.set(1, 0.82 + Math.sin(elapsed * 18 + lm.phase) * 0.25, 1);
          });

          // 4. Spawn Turbo Pads, Mega Jump Ramps & Mystery Crates (?)
          if (started && player.dist >= nextPadDist && player.dist < TRACK_STUDS - 240) {
            nextPadDist += 180 + Math.random() * 60;
            const px = LANE_X[Math.floor(Math.random() * 6)];
            const m = new T.Mesh(new T.PlaneGeometry(4.2, 9.6), new T.MeshBasicMaterial({ map: turboPadTex, transparent: true, opacity: 0.96 }));
            m.rotation.x = -Math.PI / 2; m.position.set(px, 0.08, -185);
            scene.add(m);
            turboPads.push({ mesh: m, x: px, dist: player.dist + 185, hitBy: new Set() });
          }

          if (started && player.dist >= nextRampDist && player.dist < TRACK_STUDS - 300) {
            const isSky = biome.id === 'hot_air_skyway';
            nextRampDist += isSky ? 210 : 340;
            const rx = LANE_X[1 + Math.floor(Math.random() * 4)];
            const isMega = isSky || Math.random() < 0.55;
            const w = isMega ? 7.6 : 5.4, len = isMega ? 14 : 9.5, h = isMega ? 3.2 : 1.9;
            const slope = new T.Mesh(
              new T.BoxGeometry(w, 0.45, len),
              new T.MeshStandardMaterial({ color: isMega ? 0x22d3ee : 0xfacc15, emissive: isMega ? 0x0284c7 : 0xd97706, emissiveIntensity: 0.5 })
            );
            slope.position.set(rx, h * 0.45, -195);
            slope.rotation.x = Math.atan2(h, len);
            scene.add(slope);
            ramps.push({ mesh: slope, x: rx, dist: player.dist + 195, w, isMega, hitBy: new Set() });
          }

          if (started && player.dist >= nextCrateDist && player.dist < TRACK_STUDS - 260) {
            nextCrateDist += 275;
            const dSp = player.dist + 175;
            [0, 2, 4].forEach((off) => {
              const ln = off + (Math.random() < 0.5 ? 0 : 1);
              const m = new T.Mesh(new T.BoxGeometry(2.35, 2.35, 2.35), new T.MeshStandardMaterial({ map: crateTex, emissive: 0xd97706, emissiveIntensity: 0.25 }));
              m.position.set(LANE_X[ln], 1.4, -175);
              scene.add(m);
              crates.push({ mesh: m, x: LANE_X[ln], dist: dSp, taken: false });
            });
          }

          // 5. Update 5 Tactical AI Racers
          aiRacers.forEach((ai) => {
            if (ai.blueFireTimer > 0) ai.blueFireTimer = Math.max(0, ai.blueFireTimer - dt);
            if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
            if (!started) return;

            ai.decisionCd -= dt;
            if (ai.decisionCd <= 0) {
              ai.decisionCd = 0.6 + Math.random() * 0.6;
              const tntAhead = tnts.find((t) => t.alive && Math.abs(t.x - ai.x) < 2.6 && t.dist > ai.dist && t.dist - ai.dist < 42);
              const padAhead = turboPads.find((tp) => tp.dist > ai.dist && tp.dist - ai.dist < 65 && Math.abs(tp.x - ai.x) < 8);
              if (tntAhead) ai.targetX = Math.max(-10.8, Math.min(10.8, ai.x + (ai.x > 0 ? -4.5 : 4.5)));
              else if (activeGate && activeGate.dist > ai.dist && activeGate.dist - ai.dist < 90) {
                const door = Math.random() < ai.smart ? activeGate.correctDoor : Math.floor(Math.random() * 3);
                ai.targetX = [-8.9, 0, 8.9][door] + (Math.random() - 0.5) * 3.2;
              } else if (padAhead) ai.targetX = padAhead.x;
              else if (Math.random() < 0.32) ai.targetX = LANE_X[Math.floor(Math.random() * 6)];
            }

            const gap = ai.dist - player.dist;
            const rubber = gap > 85 ? 0.88 : (gap < -85 ? 1.12 : 1.0);
            let aiTgt = ai.baseSpeed * rubber * (slowGate ? 0.56 : 1.0);
            if (ai.spinTimer > 0) aiTgt *= 0.38;
            else if (ai.blueFireTimer > 0) aiTgt *= 1.38;

            ai.speed += (aiTgt - ai.speed) * Math.min(1, dt * 5);
            ai.dist += ai.speed * dt;
            ai.x += (ai.targetX - ai.x) * Math.min(1, dt * 5.2);
            ai.vy -= 34 * dt; ai.y = Math.max(0, ai.y + ai.vy * dt); if (ai.y === 0) ai.vy = 0;

            const relZ = -(ai.dist - player.dist);
            ai.mesh.visible = relZ > -235 && relZ < 32;
            ai.mesh.position.set(ai.x, ai.y, relZ);
            if (ai.spinTimer > 0) ai.mesh.rotation.y += dt * 14;
            else ai.mesh.rotation.y = -(ai.targetX - ai.x) * 0.05;
            ai.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 16; });
            ai.mesh.userData.flameOuterMat.color.setHex(ai.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
            ai.mesh.userData.flames.forEach((fl) => { fl.visible = ai.blueFireTimer > 0 || ai.speed > 170; });
          });

          // 6. Collisions: Turbo Pads, Mega Jump Ramps, Crates, TNT, Missiles
          for (let i = turboPads.length - 1; i >= 0; i--) {
            const tp = turboPads[i];
            tp.mesh.position.z = -(tp.dist - player.dist);
            allRacers.forEach((r) => {
              const rY = r.isPlayer ? jumpH : r.y;
              if (tp.hitBy.has(r.id) || rY > 1.4) return;
              if (Math.abs(r.dist - tp.dist) < 5.5 && Math.abs(r.x - tp.x) < 3.0) {
                tp.hitBy.add(r.id);
                r.blueFireTimer = Math.max(r.blueFireTimer, 2.8);
                if (r.isPlayer) {
                  score += 55; shakeTimer = 0.2;
                  eng.spawnBurst(new T.Vector3(r.x, 0.7, 1.2), 0x22d3ee);
                  A.playSfx('boost');
                  eng.showBanner('⚡ TURBO PAD → BLUE FIRE!! (+55)', 'bg-cyan-400 text-slate-950');
                }
              }
            });
            if (tp.dist < player.dist - 30) { scene.remove(tp.mesh); turboPads.splice(i, 1); }
          }

          for (let i = ramps.length - 1; i >= 0; i--) {
            const rm = ramps[i];
            rm.mesh.position.z = -(rm.dist - player.dist);
            allRacers.forEach((r) => {
              const rY = r.isPlayer ? jumpH : r.y;
              if (rm.hitBy.has(r.id) || rY > 2.0) return;
              if (Math.abs(r.dist - rm.dist) < 5.6 && Math.abs(r.x - rm.x) < rm.w * 0.58) {
                rm.hitBy.add(r.id);
                if (r.isPlayer) {
                  eng.vy = rm.isMega ? 24.0 : 18.0; eng.onGround = false;
                  score += rm.isMega ? 75 : 40;
                  eng.spawnBurst(new T.Vector3(r.x, 1.0, 0), rm.isMega ? 0x22d3ee : 0xfacc15);
                  A.playSfx('jump');
                  if (rm.isMega) eng.showBanner('🚀 MEGA JUMP!! เหินฟ้า!! (+75)', 'bg-sky-400 text-slate-950');
                } else {
                  r.vy = rm.isMega ? 22 : 16;
                }
              }
            });
            if (rm.dist < player.dist - 35) { scene.remove(rm.mesh); ramps.splice(i, 1); }
          }

          for (let i = crates.length - 1; i >= 0; i--) {
            const cr = crates[i];
            cr.mesh.position.z = -(cr.dist - player.dist);
            cr.mesh.rotation.y += dt * 2.5;
            cr.mesh.position.y = 1.4 + Math.sin(elapsed * 5 + i) * 0.24;
            if (!cr.taken && jumpH < 2.8 && Math.abs(cr.dist - player.dist) < 4.8 && Math.abs(cr.x - player.x) < 2.8) {
              cr.taken = true; score += 45;
              eng.spawnBurst(new T.Vector3(cr.x, 1.4, 0), 0xfacc15);
              if (!player.heldItem) rollItem(eng);
              else { player.nitroTimer = Math.max(player.nitroTimer, 1.5); A.playSfx('pickup'); }
            }
            if (cr.taken || cr.dist < player.dist - 25) { scene.remove(cr.mesh); crates.splice(i, 1); }
          }

          for (let i = tnts.length - 1; i >= 0; i--) {
            const t = tnts[i];
            t.mesh.position.z = -(t.dist - player.dist);
            if (t.alive) {
              allRacers.forEach((r) => {
                const rY = r.isPlayer ? jumpH : r.y;
                if (!t.alive || r.id === t.ownerId || rY > 2.2) return;
                if (Math.abs(r.dist - t.dist) < 4.4 && Math.abs(r.x - t.x) < 2.5) {
                  t.alive = false;
                  eng.spawnBurst(new T.Vector3(t.x, 1.5, -(t.dist - player.dist)), 0xf97316);
                  if (r.shieldTimer > 0 || r.blueFireTimer > 0) {
                    if (r.isPlayer) eng.showBanner('🛡️ ชน TNT แตกกระจาย!', 'bg-sky-400 text-slate-950');
                  } else {
                    r.spinTimer = r.isPlayer ? 0.75 : 1.7;
                    if (r.isPlayer) { shakeTimer = 0.3; A.playSfx('oof'); eng.showBanner('💥 โดน TNT!', 'bg-rose-600 text-white'); }
                    else { score += 90; A.playSfx('blast'); eng.showBanner('💥 ' + r.name + ' เหยียบ TNT ของคุณ! (+90)', 'bg-emerald-400 text-slate-950'); }
                  }
                }
              });
            }
            if (!t.alive || t.dist < player.dist - 25) { scene.remove(t.mesh); tnts.splice(i, 1); }
          }

          for (let i = missiles.length - 1; i >= 0; i--) {
            const m = missiles[i];
            m.dist += 320 * dt;
            if (m.target) m.x += (m.target.x - m.x) * Math.min(1, dt * 8);
            m.mesh.position.set(m.x, 1.3, -(m.dist - player.dist));
            if (m.target && Math.abs(m.dist - m.target.dist) < 5.8 && Math.abs(m.x - m.target.x) < 2.9) {
              m.alive = false; m.target.spinTimer = 1.9; score += 110; shakeTimer = 0.24;
              eng.spawnBurst(new T.Vector3(m.target.x, 1.6, -(m.target.dist - player.dist)), 0xef4444);
              A.playSfx('blast');
              eng.showBanner('🚀 จรวดซัด ' + m.target.name + ' หมุนติ้ว! (+110)', 'bg-amber-400 text-slate-950');
            }
            if (!m.alive || m.dist > player.dist + 220) { scene.remove(m.mesh); missiles.splice(i, 1); }
          }

          // 7. English Split-Gate (3 Wide Holographic Doors across 6 Lanes)
          if (started && !activeGate && qIdx < questions.length && player.dist >= nextGateDist && player.dist < TRACK_STUDS - 340) {
            const q = questions[qIdx];
            const opts = A.shuffle([q.meaning, ...(q.d || ['ไม่ใช่คำนี้', 'ผิดข้อ']).slice(0, 2)]);
            const correctDoor = opts.indexOf(q.meaning);
            const gDist = player.dist + 185;
            const mesh = buildSplitGate3D(T, opts, q.word);
            mesh.position.set(0, 0, -185);
            scene.add(mesh);
            activeGate = { q, opts, correctDoor, dist: gDist, mesh };
            A.speak(q.word, ageMode === 'toddler');
            eng.refreshMissionHud();
          }

          if (activeGate) {
            activeGate.mesh.position.z = -(activeGate.dist - player.dist);
            const doorNow = player.x < -4.45 ? 0 : (player.x > 4.45 ? 2 : 1);
            activeGate.mesh.userData.doors.forEach((dr) => { dr.mesh.scale.setScalar(dr.idx === doorNow ? 1.08 : 0.95); });

            if (player.dist >= activeGate.dist) {
              const chosen = activeGate.opts[doorNow];
              const q = activeGate.q;
              const ok = chosen === q.meaning;
              if (q.fromSheet) srsLog.push({ id: q.id, type: 'vocab', isCorrect: ok });

              if (ok) {
                correctWords++; score += 160;
                player.blueFireTimer = Math.max(player.blueFireTimer, 3.0);
                shakeTimer = 0.22;
                eng.spawnBurst(new T.Vector3(player.x, 2.0, 0), 0x22d3ee);
                A.playSfx('hatch');
                eng.showBanner('🔵 ถูกต้อง! ' + q.word.toUpperCase() + ' = ' + q.meaning + ' → BLUE FIRE!', 'bg-emerald-400 text-slate-950');
              } else {
                player.spinTimer = 0.6;
                A.playSfx('oof');
                eng.showBanner('💡 จำไว้นะ! ' + q.word.toUpperCase() + ' = ' + q.meaning, 'bg-amber-400 text-slate-950');
              }
              A.speak(q.word, false);
              scene.remove(activeGate.mesh);
              activeGate = null;
              qIdx++;
              nextGateDist = player.dist + 560;
              eng.refreshMissionHud();
            }
          }

          // 8. Cinematic Dynamic Chase Camera (Auto-Adapts to Portrait Mobile & Fullscreen!)
          const isNarrow = (eng.camera.aspect || 1) < 1.15;
          const baseFov = isNarrow ? 70 : 62;
          const tgtFov = player.blueFireTimer > 0 ? baseFov + 14 : (player.nitroTimer > 0 ? baseFov + 7 : baseFov);
          eng.camera.fov += (tgtFov - eng.camera.fov) * Math.min(1, dt * 6);
          eng.camera.updateProjectionMatrix();

          const camZ = isNarrow ? (player.blueFireTimer > 0 ? 14.5 : 16.0) : (player.blueFireTimer > 0 ? 10.6 : 12.2);
          const camY = (isNarrow ? 7.6 : 5.8) + jumpH * 0.65;
          const shkX = shakeTimer > 0 ? (Math.random() - 0.5) * 0.65 : 0;
          const shkY = shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;

          eng.camera.position.set(player.x * (isNarrow ? 0.65 : 0.78) + shkX, camY + shkY, camZ);
          eng.camera.lookAt(player.x * 0.56, 1.6 + jumpH * 0.5, -18);

          // 3D Wind Speed Lines during Blue Fire!
          speedLines.visible = player.blueFireTimer > 0;
          if (speedLines.visible) {
            speedLines.position.set(eng.camera.position.x, eng.camera.position.y - 3, eng.camera.position.z);
            speedLines.children.forEach((ln) => {
              ln.position.z += dt * 75;
              if (ln.position.z > 2) ln.position.z = -24;
            });
          }

          // Update Floating Rank & Speed Pill (4Hz)
          if (Math.floor(elapsed * 4) !== lastRankTick) {
            lastRankTick = Math.floor(elapsed * 4);
            const rk = getPlayerRank();
            const rEl = document.getElementById('b3dCtrRankTxt');
            const sEl = document.getElementById('b3dCtrStatTxt');
            if (rEl) rEl.textContent = (rk === 1 ? '🥇' : (rk === 2 ? '🥈' : (rk === 3 ? '🥉' : '🏁'))) + ' อันดับ ' + rk + '/6';
            if (sEl) sEl.textContent = Math.min(TRACK_STUDS, Math.round(player.dist)) + ' / ' + TRACK_STUDS + 'm • ' + Math.round(player.speed * 1.45) + ' KM/H';
          }

          // 9. Cross Finish Line at 5,568 Studs!
          if (player.dist >= TRACK_STUDS) {
            finished = true;
            const finalRank = getPlayerRank();
            const isPodium = finalRank <= 3;
            const d = store.get();
            if (!d.zoneProgress.ctr) d.zoneProgress.ctr = { racesWon: 0, bestRank: 6, clears: 0 };
            d.zoneProgress.ctr.clears += 1;
            if (finalRank === 1) d.zoneProgress.ctr.racesWon += 1;
            if (finalRank < d.zoneProgress.ctr.bestRank) d.zoneProgress.ctr.bestRank = finalRank;
            store.save();

            const xpGain = isPodium ? (finalRank === 1 ? 110 : 85) : 55;
            const goldGain = isPodium ? (finalRank === 1 ? 95 : 70) : 45;

            A.playSfx('hatch');
            if (A.Music) A.Music.setSituation('victory');
            B3D.ZoneManager.finishCurrentZone({
              status: 'success',
              title: 'CTR Turbo Speedway (อันดับ ' + finalRank + '/6)',
              headline: finalRank === 1 ? '🏆 แชมป์ CTR 6 เลน 5,568 Studs!' : ('🏁 เข้าเส้นชัยอันดับ ' + finalRank + ' / 6!'),
              detail: 'พิชิตครบ 5 ไบโอม CTR (Crash Cove → Cortex Castle) • ตอบประตูคำศัพท์ถูก ' + correctWords + ' ข้อ • คะแนนรวม ' + score,
              xp: xpGain,
              gold: goldGain,
              srs: srsLog,
              itemReward: finalRank <= 2 ? { id: 'ctr_trophy', name: 'CTR Turbo Trophy', icon: '🏎️', qty: 1 } : null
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
            player.blueFireTimer = Math.max(player.blueFireTimer, 3.6);
            shakeTimer = 0.28; A.playSfx('boost');
            eng.showBanner('🔵 ULTRA BLUE FIRE!!', 'bg-cyan-400 text-slate-950');
          } else if (it.id === 'shield') {
            player.shieldTimer = 7.5; A.playSfx('pickup');
            eng.showBanner('🛡️ เปิดโล่พลาสมาป้องกัน TNT!', 'bg-sky-400 text-slate-950');
          } else if (it.id === 'tnt') {
            spawnTnt(player.x, player.dist - 6, 'player'); A.playSfx('pop');
            eng.showBanner('💣 วางกับดัก TNT ด้านหลังแล้ว!', 'bg-orange-500 text-white');
          } else if (it.id === 'missile') {
            const tgt = aiRacers.filter((a) => a.dist > player.dist - 5).sort((a, b) => a.dist - b.dist)[0] || aiRacers[0];
            spawnMissile(player, tgt); A.playSfx('blast');
            eng.showBanner('🚀 ยิงจรวดล็อกเป้าใส่ ' + tgt.name + '!!', 'bg-rose-500 text-white');
          }
        },

        getLabels() {
          const out = [];
          aiRacers.forEach((ai) => {
            if (ai.mesh.visible && Math.abs(ai.dist - player.dist) < 75) {
              out.push({
                pos: new T.Vector3(ai.x, ai.y + 2.8, -(ai.dist - player.dist)),
                text: '🏎️ ' + ai.name,
                cls: 'bg-slate-950/85 text-amber-300 border border-white/30'
              });
            }
          });
          return out;
        },

        dispose(eng) {
          const el = document.getElementById('b3dCtrHudPill');
          if (el) el.classList.add('hidden');
          if (eng && eng.camera) {
            eng.camera.fov = 58;
            eng.camera.updateProjectionMatrix();
          }
        }
      };
    }
  };
})();