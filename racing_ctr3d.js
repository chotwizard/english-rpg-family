/**
 * =====================================================================
 * racing_ctr3d.js (v8.0 — TRUE ROBLOX STUDIO CTR 6-LANE 3D EDITION)
 * Full 5,568-Stud Circuit across 5 Iconic CTR Biomes:
 *   1. Crash Cove       (Tropical Beach, Ocean, Palm Trees, Wooden Arches)
 *   2. Tiger Temple     (Ancient Stone, Flaming Torch Tunnels, Temple Pillars)
 *   3. Hot Air Skyway   (Cloud Highway, Giant Hot Air Balloons, Mega Jumps)
 *   4. Coco Park        (Green Hills, Flower Beds, Spinning Giant Windmills)
 *   5. Cortex Castle    (Gothic Towers, Transparent Glass Lava Bridge, Lightning)
 * Physics & Feel:
 *   - Smooth Free-Analog Steering across 6-Lane Highway (NO endless-runner lane snap!)
 *   - CTR Hop + Power-Slide Drift Gauge (Mini-Turbo -> Sacred Fire -> Blue Fire!)
 *   - Real 3D Mega Jump Ramps (Gravity, Pitch Angle, Air-Time Trick Boost)
 *   - Track-Embedded Animated Turbo Pads + Mystery Crates (?) + Missiles + TNT + Shield
 *   - Procedural Engine RPM Audio Synth + Fullscreen Toggle + 3D Stadium Leaderboard
 * =====================================================================
 */
(function () {
  'use strict';

  const THREE_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
  ];

  const TRACK_HALF_W = 13.5; // Total drivable 6-lane width = 27 studs
  const LANE_CENTERS = [-11.25, -6.75, -2.25, 2.25, 6.75, 11.25];
  const TRACK_STUDS = 5568;

  // 5 Iconic Roblox Studio CTR Biomes
  const CTR_BIOMES = [
    {
      id: 'crash_cove', legacyId: 'miami', name: 'CRASH COVE', th: 'อ่าวแครชโคฟ', icon: '🏝️',
      sky: 0x38bdf8, fog: 0x7dd3fc, fogDensity: 0.0042,
      road: 0xc29b61, roadAlt: 0xb58d52, ground: 0x0284c7,
      curbA: 0xef4444, curbB: 0xf8fafc, accent: 0xfacc15, isGlassLava: false
    },
    {
      id: 'tiger_temple', legacyId: 'tokyo', name: 'TIGER TEMPLE', th: 'วิหารเสือเพลิง', icon: '🐯',
      sky: 0x1e293b, fog: 0x334155, fogDensity: 0.0056,
      road: 0x475569, roadAlt: 0x3f4c5e, ground: 0x14532d,
      curbA: 0xf59e0b, curbB: 0x78350f, accent: 0xf97316, isGlassLava: false
    },
    {
      id: 'hot_air_skyway', legacyId: 'alpine', name: 'HOT AIR SKYWAY', th: 'ถนนลอยฟ้าบอลลูน', icon: '🎈',
      sky: 0x60a5fa, fog: 0xbae6fd, fogDensity: 0.0036,
      road: 0x334155, roadAlt: 0x1e293b, ground: 0xe0f2fe,
      curbA: 0xfacc15, curbB: 0x38bdf8, accent: 0xf43f5e, isGlassLava: false
    },
    {
      id: 'coco_park', legacyId: 'grandprix', name: 'COCO PARK', th: 'สวนกังหันลมโคโค่', icon: '🌸',
      sky: 0x7dd3fc, fog: 0xbaf0ff, fogDensity: 0.0038,
      road: 0xd97706, roadAlt: 0xb45309, ground: 0x22c55e,
      curbA: 0xf472b6, curbB: 0xfef08a, accent: 0xf472b6, isGlassLava: false
    },
    {
      id: 'cortex_castle', legacyId: 'galaxy', name: 'CORTEX CASTLE', th: 'ปราสาทสะพานลาวา', icon: '🏰',
      sky: 0x140826, fog: 0x2e1065, fogDensity: 0.0052,
      road: 0x1e1b4b, roadAlt: 0x312e81, ground: 0xea580c,
      curbA: 0xa855f7, curbB: 0xf97316, accent: 0xc084fc, isGlassLava: true
    }
  ];

  const AI_PRESETS = [
    { name: 'Crash Bot',   color: 0xf97316, helm: 0x2563eb, underglow: 0xfacc15, pace: 0.96, smart: 0.72 },
    { name: 'Coco Speed',  color: 0xec4899, helm: 0xfde047, underglow: 0xf472b6, pace: 0.95, smart: 0.76 },
    { name: 'Tiny Titan',  color: 0x22c55e, helm: 0xef4444, underglow: 0x4ade80, pace: 0.93, smart: 0.62 },
    { name: 'Polar Drift', color: 0x38bdf8, helm: 0xf8fafc, underglow: 0x22d3ee, pace: 0.91, smart: 0.66 },
    { name: 'Cortex X',    color: 0x9333ea, helm: 0xfacc15, underglow: 0xc084fc, pace: 0.98, smart: 0.80 }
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
    const n = parseInt(String(hex || '').replace('#', '').trim(), 16);
    return Number.isFinite(n) ? n : (fallback || 0xf59e0b);
  }

  function toCssHex(num) {
    return '#' + (Number(num) || 0).toString(16).padStart(6, '0');
  }

  function makeCanvasTex(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const tex = new window.THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ==================== PROCEDURAL TEXTURES ====================
  function createBiomeRoadTexture(biome) {
    const T = window.THREE;
    const tex = makeCanvasTex(512, 256, (ctx, W, H) => {
      if (biome.isGlassLava) {
        // Cortex Castle Translucent Glass Grid Bridge over Lava!
        ctx.fillStyle = 'rgba(30, 27, 75, 0.56)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
        ctx.lineWidth = 4;
        for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else {
        ctx.fillStyle = toCssHex(biome.road);
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = toCssHex(biome.roadAlt);
        ctx.fillRect(0, 0, W, H / 2);
        // Stud/Asphalt tactile detail
        for (let i = 0; i < 220; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)';
          ctx.fillRect((i * 83) % W, (i * 59) % H, 5, 5);
        }
      }
      // Vibrant CTR Curbs
      const cA = toCssHex(biome.curbA);
      const cB = toCssHex(biome.curbB);
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (y / 64) % 2 === 0 ? cA : cB;
        ctx.fillRect(0, y, 24, 64);
        ctx.fillRect(W - 24, y, 24, 64);
      }
      // 6-Lane Guide Markings
      const innerW = W - 48;
      for (let ln = 1; ln < 6; ln++) {
        const lx = 24 + (innerW / 6) * ln;
        ctx.fillStyle = ln === 3 ? 'rgba(253,224,71,0.85)' : 'rgba(255,255,255,0.52)';
        ctx.fillRect(lx - 2, 14, 4, 88);
        ctx.fillRect(lx - 2, 142, 4, 88);
      }
    });
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(1, 20);
    return tex;
  }

  function createLavaTexture() {
    const T = window.THREE;
    const tex = makeCanvasTex(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 28; i++) {
        const gx = (i * 47) % W, gy = (i * 71) % H;
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, 36);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.45, '#f97316');
        g.addColorStop(1, 'rgba(153,27,27,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(gx, gy, 36, 0, Math.PI * 2); ctx.fill();
      }
    });
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(14, 18);
    return tex;
  }

  function createTurboPadTexture() {
    return makeCanvasTex(128, 256, (ctx, W, H) => {
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, W - 8, H - 8);
      for (let i = 0; i < 3; i++) {
        const y0 = 36 + i * 74;
        ctx.fillStyle = i === 0 ? '#22d3ee' : (i === 1 ? '#4ade80' : '#fde047');
        ctx.beginPath();
        ctx.moveTo(W / 2, y0);
        ctx.lineTo(W - 18, y0 + 42);
        ctx.lineTo(W - 18, y0 + 62);
        ctx.lineTo(W / 2, y0 + 22);
        ctx.lineTo(18, y0 + 62);
        ctx.lineTo(18, y0 + 42);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function createCrateTexture() {
    return makeCanvasTex(128, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#fbbf24'); g.addColorStop(1, '#b45309');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, W - 12, H - 12);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 78px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', W / 2, H / 2 + 4);
    });
  }

  function createTntTexture() {
    return makeCanvasTex(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(8, 36, W - 16, 56);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 42px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('TNT', W / 2, H / 2 + 2);
    });
  }

  // ==================== ROBLOX-STYLE CTR KART / SUPERCAR WITH DRIVER ====================
  function buildRobloxCtrKart3D(T, bodyHex, helmHex, underglowHex, isPlayer) {
    const root = new T.Group();
    const bodyRig = new T.Group(); // tilts/rolls for suspension & drift!
    root.add(bodyRig);

    const matBody = new T.MeshStandardMaterial({ color: bodyHex, metalness: 0.42, roughness: 0.25 });
    const matDark = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.25 });
    const matChrome = new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.18 });
    const matAccent = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.25 });
    const matSkin = new T.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 });
    const matHelm = new T.MeshStandardMaterial({ color: helmHex || 0x2563eb, roughness: 0.3 });

    // Sculpted Kart/Supercar Base + Side Pods + Front Nose
    const chassis = new T.Mesh(new T.BoxGeometry(2.3, 0.58, 4.1), matBody);
    chassis.position.y = 0.62; bodyRig.add(chassis);

    const nose = new T.Mesh(new T.BoxGeometry(1.55, 0.42, 1.25), matBody);
    nose.position.set(0, 0.54, -2.35); bodyRig.add(nose);

    const frontWing = new T.Mesh(new T.BoxGeometry(2.45, 0.14, 0.55), matDark);
    frontWing.position.set(0, 0.34, -2.8); bodyRig.add(frontWing);

    // Side Exhausts + Rear Engine Block + GT Spoiler
    const engineBlk = new T.Mesh(new T.BoxGeometry(1.3, 0.58, 1.05), matChrome);
    engineBlk.position.set(0, 1.02, 1.45); bodyRig.add(engineBlk);

    const spoiler = new T.Mesh(new T.BoxGeometry(2.55, 0.15, 0.62), matBody);
    spoiler.position.set(0, 1.68, 1.85); bodyRig.add(spoiler);
    [-0.9, 0.9].forEach((sx) => {
      const strut = new T.Mesh(new T.BoxGeometry(0.14, 0.72, 0.2), matDark);
      strut.position.set(sx, 1.32, 1.85); bodyRig.add(strut);
    });

    // Twin Tailpipes
    [-0.55, 0.55].forEach((px) => {
      const pipe = new T.Mesh(new T.CylinderGeometry(0.18, 0.22, 0.85, 8), matChrome);
      pipe.rotation.x = Math.PI / 2 - 0.18;
      pipe.position.set(px, 1.08, 2.2);
      bodyRig.add(pipe);
    });

    // Roblox Blocky Driver sitting in cockpit!
    const driver = new T.Group();
    driver.position.set(0, 0.92, 0.1);
    const torso = new T.Mesh(new T.BoxGeometry(0.86, 0.76, 0.52), matHelm);
    torso.position.y = 0.38; driver.add(torso);
    const headPivot = new T.Group();
    headPivot.position.y = 0.98;
    headPivot.add(new T.Mesh(new T.BoxGeometry(0.68, 0.68, 0.68), matSkin));
    const helmet = new T.Mesh(new T.BoxGeometry(0.76, 0.42, 0.76), matHelm);
    helmet.position.y = 0.22; headPivot.add(helmet);
    const visor = new T.Mesh(new T.BoxGeometry(0.66, 0.2, 0.12), new T.MeshBasicMaterial({ color: 0x38bdf8 }));
    visor.position.set(0, 0.08, -0.37); headPivot.add(visor);
    driver.add(headPivot);
    bodyRig.add(driver);

    // Taillights
    [-0.85, 0.85].forEach((tx) => {
      const tl = new T.Mesh(new T.BoxGeometry(0.45, 0.18, 0.1), new T.MeshBasicMaterial({ color: 0xff1e42 }));
      tl.position.set(tx, 0.72, 2.08); bodyRig.add(tl);
    });

    // Underglow Aura
    if (underglowHex) {
      const ug = new T.Mesh(
        new T.PlaneGeometry(2.5, 4.3),
        new T.MeshBasicMaterial({ color: underglowHex, transparent: true, opacity: 0.45, side: T.DoubleSide })
      );
      ug.rotation.x = -Math.PI / 2; ug.position.y = 0.08; root.add(ug);
    }

    // 4 Oversized CTR Racing Tires
    const wheels = [];
    [[-1.36, -1.42], [1.36, -1.42], [-1.42, 1.28], [1.42, 1.28]].forEach(([wx, wz], idx) => {
      const wg = new T.Group();
      const rad = idx >= 2 ? 0.56 : 0.48;
      const tire = new T.Mesh(new T.CylinderGeometry(rad, rad, 0.48, 12), matDark);
      tire.rotation.z = Math.PI / 2; wg.add(tire);
      const rim = new T.Mesh(new T.CylinderGeometry(rad * 0.55, rad * 0.55, 0.52, 6), matAccent);
      rim.rotation.z = Math.PI / 2; wg.add(rim);
      wg.position.set(wx, rad, wz);
      root.add(wg);
      wheels.push(wg);
    });

    // Exhaust Flame Cones (Orange -> Yellow -> Blue Fire!)
    const flames = [];
    const flameMat = new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92, blending: T.AdditiveBlending });
    [-0.55, 0.55].forEach((fx) => {
      const fl = new T.Mesh(new T.ConeGeometry(0.28, 1.9, 7), flameMat);
      fl.rotation.x = Math.PI / 2;
      fl.position.set(fx, 1.08, 3.35);
      fl.visible = false;
      bodyRig.add(fl);
      flames.push(fl);
    });

    // Plasma Shield Dome
    const shieldDome = new T.Mesh(
      new T.SphereGeometry(2.9, 14, 10),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3, wireframe: true })
    );
    shieldDome.position.y = 1.2; shieldDome.visible = false; root.add(shieldDome);

    root.userData = { bodyRig, headPivot, wheels, flames, flameMat, shieldDome, isPlayer };
    return root;
  }

  // ==================== 5 BIOME-SPECIFIC 3D LANDMARK SCENERY ====================
  function buildBiomeLandmark(T, biomeId, side, variant) {
    const g = new T.Group();
    if (biomeId === 'crash_cove') {
      // Curved Tropical Palm Tree + Beach Rock
      const trunkMat = new T.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
      const leafMat = new T.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
      const trunk = new T.Mesh(new T.CylinderGeometry(0.32, 0.55, 9.5, 6), trunkMat);
      trunk.position.set(0, 4.6, 0);
      trunk.rotation.z = side * 0.16;
      g.add(trunk);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(3.8, 0.25, 1.05), leafMat);
        frond.position.set(-side * 0.8 + Math.cos(a) * 1.8, 9.2, Math.sin(a) * 1.8);
        frond.rotation.y = -a; frond.rotation.z = -0.35;
        g.add(frond);
      }
      const rock = new T.Mesh(new T.DodecahedronGeometry(1.7, 0), new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }));
      rock.position.set(side * 1.6, 1.1, 1.5); g.add(rock);
    } else if (biomeId === 'tiger_temple') {
      // Ancient Temple Pillar + Flaming Torch Brazier (and occasional full Torch Tunnel Arch!)
      const stone = new T.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 });
      const gold = new T.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.3 });
      const flameMat = new T.MeshBasicMaterial({ color: 0xf97316, blending: T.AdditiveBlending });
      const col = new T.Mesh(new T.BoxGeometry(2.4, 11.5, 2.4), stone);
      col.position.y = 5.75; g.add(col);
      const cap = new T.Mesh(new T.BoxGeometry(3.1, 1.1, 3.1), gold);
      cap.position.y = 11.8; g.add(cap);
      const flame = new T.Mesh(new T.ConeGeometry(1.05, 2.8, 6), flameMat);
      flame.position.y = 13.7; g.add(flame);
      g.userData.animFlame = flame;
      // Overhead Torch Tunnel Beam every 3rd piece (only on side -1 to avoid duplicates)
      if (variant === 0 && side === -1) {
        const beam = new T.Mesh(new T.BoxGeometry(34, 2.4, 3.2), stone);
        beam.position.set(17.5, 11.6, 0); g.add(beam);
      }
    } else if (biomeId === 'hot_air_skyway') {
      // Floating Giant Hot Air Balloon + Puffy Cloud!
      const colors = [0xef4444, 0xfacc15, 0xec4899, 0x22c55e];
      const bCol = colors[variant % colors.length];
      const balloon = new T.Group();
      const sphere = new T.Mesh(new T.SphereGeometry(4.4, 12, 10), new T.MeshStandardMaterial({ color: bCol, roughness: 0.45 }));
      const stripe = new T.Mesh(new T.TorusGeometry(4.35, 0.35, 6, 16), new T.MeshBasicMaterial({ color: 0xffffff }));
      stripe.rotation.x = Math.PI / 2;
      const basket = new T.Mesh(new T.BoxGeometry(1.6, 1.3, 1.6), new T.MeshStandardMaterial({ color: 0x78350f }));
      basket.position.y = -6.2;
      balloon.add(sphere, stripe, basket);
      balloon.position.set(side * 6, 14 + (variant % 3) * 4, 0);
      g.add(balloon);
      g.userData.floatObj = balloon;

      const cloud = new T.Mesh(new T.BoxGeometry(8.5, 2.2, 5.5), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }));
      cloud.position.set(side * 2, 1.2, 0); g.add(cloud);
    } else if (biomeId === 'coco_park') {
      // Spinning Giant Windmill + Colorful Flower Bed!
      const wall = new T.Mesh(new T.CylinderGeometry(1.8, 2.8, 12, 8), new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
      wall.position.y = 6; g.add(wall);
      const roof = new T.Mesh(new T.ConeGeometry(2.6, 3.2, 8), new T.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 }));
      roof.position.y = 13.5; g.add(roof);
      const blades = new T.Group();
      blades.position.set(0, 10.2, 2.3);
      const bMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
      for (let i = 0; i < 4; i++) {
        const b = new T.Mesh(new T.BoxGeometry(1.1, 6.2, 0.2), bMat);
        b.rotation.z = (i * Math.PI) / 2;
        b.position.set(Math.sin(b.rotation.z) * 2.8, Math.cos(b.rotation.z) * 2.8, 0);
        blades.add(b);
      }
      g.add(blades);
      g.userData.spinObj = blades;
      // Bright flower patch near curb
      const flw = new T.Mesh(new T.BoxGeometry(2.6, 0.7, 4.5), new T.MeshStandardMaterial({ color: variant % 2 === 0 ? 0xf472b6 : 0xfacc15 }));
      flw.position.set(-side * 2.2, 0.35, 0); g.add(flw);
    } else {
      // Cortex Castle Gothic Dark Tower + Glowing Neon Crystal Spire!
      const dark = new T.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.65, metalness: 0.3 });
      const glow = new T.MeshBasicMaterial({ color: variant % 2 === 0 ? 0xa855f7 : 0xf97316 });
      const tower = new T.Mesh(new T.BoxGeometry(3.4, 16, 3.4), dark);
      tower.position.y = 8; g.add(tower);
      const spire = new T.Mesh(new T.ConeGeometry(2.4, 5.5, 4), dark);
      spire.position.y = 18.7; g.add(spire);
      const win = new T.Mesh(new T.BoxGeometry(1.2, 4.2, 3.6), glow);
      win.position.y = 10.5; g.add(win);
    }
    return g;
  }

  // ==================== 3D SPLIT-GATE (6 LANES -> 3 WIDE PORTALS) ====================
  function buildSplitGate3D(T, options, questionText) {
    const grp = new T.Group();
    const postMat = new T.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 });
    [-13.8, -4.6, 4.6, 13.8].forEach((px) => {
      const col = new T.Mesh(new T.BoxGeometry(0.7, 9.6, 0.9), postMat);
      col.position.set(px, 4.8, 0); grp.add(col);
    });

    const headTex = makeCanvasTex(768, 128, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#312e81'); g.addColorStop(0.5, '#0f172a'); g.addColorStop(1, '#312e81');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      ctx.fillStyle = '#fde047'; ctx.font = '900 48px Prompt, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(questionText || '').slice(0, 28).toUpperCase(), W / 2, H / 2);
    });
    const header = new T.Mesh(new T.BoxGeometry(28.4, 2.5, 0.75), new T.MeshBasicMaterial({ map: headTex }));
    header.position.set(0, 9.4, 0); grp.add(header);

    const doorCenters = [-9.2, 0, 9.2];
    const doorColors = ['#38bdf8', '#a855f7', '#f472b6'];
    const doors = [];

    options.slice(0, 3).forEach((optText, idx) => {
      const dTex = makeCanvasTex(384, 224, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = doorColors[idx]; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const txt = String(optText || '').trim();
        ctx.font = txt.length > 11 ? '900 38px Prompt, sans-serif' : '900 48px Prompt, sans-serif';
        if (txt.length <= 13) ctx.fillText(txt, W / 2, H / 2);
        else {
          const mid = Math.ceil(txt.length / 2);
          ctx.fillText(txt.slice(0, mid), W / 2, H * 0.36);
          ctx.fillText(txt.slice(mid), W / 2, H * 0.66);
        }
      });
      const panel = new T.Mesh(new T.PlaneGeometry(8.4, 4.8), new T.MeshBasicMaterial({ map: dTex, transparent: true, opacity: 0.92, side: T.DoubleSide }));
      panel.position.set(doorCenters[idx], 4.0, 0);
      grp.add(panel);
      doors.push({ mesh: panel, idx });
    });

    grp.userData = { doors };
    return grp;
  }

  // ==================== 3D STADIUM LEADERBOARD ARCH ====================
  function buildStadiumArch3D(T) {
    const grp = new T.Group();
    const metal = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.25 });
    [-14.8, 14.8].forEach((px) => {
      const p = new T.Mesh(new T.BoxGeometry(1.2, 13.5, 1.2), metal);
      p.position.set(px, 6.75, 0); grp.add(p);
    });
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const tex = new T.CanvasTexture(c);
    const scr = new T.Mesh(new T.BoxGeometry(28.5, 4.4, 0.8), new T.MeshBasicMaterial({ map: tex }));
    scr.position.set(0, 12.8, 0); grp.add(scr);

    grp.userData = {
      updateBoard(biome, standings) {
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 512, 160);
        ctx.strokeStyle = toCssHex(biome.accent); ctx.lineWidth = 8; ctx.strokeRect(4, 4, 504, 152);
        ctx.fillStyle = '#fde047'; ctx.font = '900 28px Prompt, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🏟️ CTR STADIUM • ' + biome.icon + ' ' + biome.name, 256, 40);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Prompt, sans-serif';
        ctx.fillText(standings.slice(0, 3).map((r, i) => '#' + (i + 1) + ' ' + r.name.slice(0, 9)).join('   |   '), 256, 92);
        ctx.fillStyle = '#22d3ee'; ctx.font = '700 18px Prompt, sans-serif';
        ctx.fillText('TURBO PADS • MEGA JUMPS • BLUE FIRE • 5,568 STUDS!', 256, 134);
        tex.needsUpdate = true;
      }
    };
    return grp;
  }

  // ==================== CONTINUOUS ENGINE RPM SOUND SYNTH ====================
  class EngineAudioSynth {
    constructor() {
      this.ctx = null;
      this.osc = null;
      this.sub = null;
      this.gain = null;
      this.started = false;
    }
    start() {
      if (this.started || (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled)) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = window.__rcAudioCtx || new AC();
        window.__rcAudioCtx = this.ctx;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        this.osc = this.ctx.createOscillator();
        this.sub = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        this.gain = this.ctx.createGain();

        this.osc.type = 'sawtooth';
        this.sub.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        this.gain.gain.value = 0.032;

        this.osc.connect(filter);
        this.sub.connect(filter);
        filter.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.osc.start();
        this.sub.start();
        this.started = true;
      } catch (e) {}
    }
    update(speed, isBlueFire, isDrifting, airborne) {
      if (!this.started || !this.osc || !this.ctx) return;
      if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) {
        this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
        return;
      }
      const norm = Math.max(0, Math.min(2.2, speed / 170));
      const baseHz = 48 + norm * 92 + (isBlueFire ? 55 : 0) + (airborne ? 28 : 0);
      this.osc.frequency.setTargetAtTime(baseHz, this.ctx.currentTime, 0.05);
      this.sub.frequency.setTargetAtTime(baseHz * 0.5, this.ctx.currentTime, 0.05);
      const vol = speed < 5 ? 0.014 : (isBlueFire ? 0.05 : (isDrifting ? 0.044 : 0.032));
      this.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.06);
    }
    stop() {
      if (!this.started) return;
      try {
        if (this.osc) this.osc.stop();
        if (this.sub) this.sub.stop();
        if (this.gain) this.gain.disconnect();
      } catch (e) {}
      this.started = false;
      this.osc = null;
      this.sub = null;
      this.gain = null;
    }
  }

  // ==================== MAIN ROBLOX-FEEL CTR 3D SESSION ====================
  class CTR3DRaceSession {
    constructor(THREE, host, config) {
      this.T = THREE;
      this.host = host;
      this.cfg = config;
      this.running = true;
      this.disposed = false;
      this.isFullscreen = false;

      this.isGrandCircuit = config.worldId === 'grand_circuit';
      const mappedIdx = CTR_BIOMES.findIndex((b) => b.legacyId === config.worldId || b.id === config.worldId);
      this.biomeIdx = this.isGrandCircuit ? 0 : Math.max(0, mappedIdx);
      this.biome = CTR_BIOMES[this.biomeIdx];
      this.pace = config.pace;

      this.phase = 'LOBBY';
      this.lobbyTimer = 10.0;
      this.elapsed = 0;
      this.lastTs = performance.now();
      this.rafId = null;

      // Player Physics (TRUE Analog X, Velocity, Jump Y/VY, CTR Power-Slide!)
      const cust = config.cust || {};
      this.speedFactor = 1 + ((cust.engineLv || 1) - 1) * 0.045;
      this.nitroPower = 1 + ((cust.nitroLv || 1) - 1) * 0.12;
      this.steerInput = 0;       // -1 (Left), 0, +1 (Right)
      this.pointerTargetX = null;

      this.player = {
        id: 'player', name: config.racerName || 'Racer', isPlayer: true,
        x: LANE_CENTERS[2], vx: 0, y: 0, vy: 0, pitch: 0, roll: 0,
        dist: 0, speed: 0, baseSpeed: 174 * this.speedFactor,
        blueFireTimer: 0, nitroTimer: 0, spinTimer: 0, shieldTimer: 0,
        nitroGauge: 40, driftActive: false, driftDir: 0, driftCharge: 0, driftBoostChain: 0,
        heldItem: null, mesh: null
      };

      // 5 Tactical AI Racers with Real Jump & Boost Pad Physics
      this.aiRacers = AI_PRESETS.map((ai, idx) => {
        const startLane = idx < 2 ? idx : idx + 1;
        return {
          id: 'ai_' + idx, name: ai.name, isPlayer: false,
          x: LANE_CENTERS[startLane], targetX: LANE_CENTERS[startLane], y: 0, vy: 0,
          dist: (idx % 2 === 0 ? 5 : -4), speed: 0,
          baseSpeed: 174 * ai.pace * (config.world.rivalSpeed || 1.0),
          smart: ai.smart, color: ai.color, helm: ai.helm, underglow: ai.underglow,
          blueFireTimer: 0, spinTimer: 0, shieldTimer: 0,
          decisionCd: 0.7 + idx * 0.25, mesh: null
        };
      });
      this.allRacers = [this.player].concat(this.aiRacers);

      // Questions & Rewards
      this.questions = config.questions || [];
      this.qIndex = 0;
      this.activeGate = null;
      this.nextGateDist = 480;
      this.gateInterval = 540;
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

      // Track Features: Turbo Pads, Mega Jump Ramps, Crates, TNT, Missiles, Particles, Landmarks
      this.turboPads = [];
      this.ramps = [];
      this.crates = [];
      this.tnts = [];
      this.missiles = [];
      this.particles = [];
      this.landmarks = [];
      this.nextPadDist = 170;
      this.nextRampDist = 310;
      this.nextCrateDist = 230;
      this.shakeTimer = 0;
      this.lightningTimer = 0;

      this.engineAudio = new EngineAudioSynth();

      this.setupUi();
      this.setupScene();
      this.bindInputs();
      this.updateStandingsUi();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }

    setupUi() {
      if (!document.getElementById('rcCtr3dMobileStyles')) {
        const st = document.createElement('style');
        st.id = 'rcCtr3dMobileStyles';
        st.textContent = [
          '#rcCtr3dMount { height: min(50vh, 360px); min-height: 280px; }',
          '@media (min-width: 640px) { #rcCtr3dMount { height: 460px; } }',
          '#rcCtr3dMount canvas { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; display: block !important; touch-action: none !important; }',
          '#rcBtnLeft, #rcBtnRight, #rcBtnNitro, #rcCtrDriftBtn, #rcCtrItemBtn { touch-action: none !important; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }',
          '#rcOverlayFeedback { z-index: 30 !important; }'
        ].join('\n');
        document.head.appendChild(st);
      }

      const oldCanvas = document.getElementById('rcCanvas');
      const wrap = oldCanvas ? oldCanvas.parentNode : document.getElementById('rcArenaPanel');
      this.viewportWrap = wrap;
      if (oldCanvas) oldCanvas.classList.add('hidden');

      let mount = document.getElementById('rcCtr3dMount');
      if (!mount) {
        mount = document.createElement('div');
        mount.id = 'rcCtr3dMount';
        mount.className = 'w-full relative overflow-hidden touch-none bg-slate-950';
        wrap.insertBefore(mount, oldCanvas || wrap.firstChild);
      }
      mount.innerHTML = '';
      mount.classList.remove('hidden');
      this.mountEl = mount;

      let hud = document.getElementById('rcCtr3dOverlay');
      if (!hud) {
        hud = document.createElement('div');
        hud.id = 'rcCtr3dOverlay';
        hud.className = 'absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-2';
        hud.innerHTML = [
          // TOP: RANK + BIOME + FULLSCREEN BUTTON
          '<div class="flex items-start justify-between gap-2">',
            '<div id="rcCtrRankPill" class="px-3 py-1 rounded-xl bg-slate-950/85 border-2 border-amber-400 text-xs sm:text-sm font-black text-yellow-300 shadow-lg">🥇 อันดับ 1 / 6</div>',
            '<div class="flex items-center gap-1.5 pointer-events-auto">',
              '<div id="rcCtrBiomePill" class="px-2.5 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/70 text-[10px] sm:text-xs font-extrabold text-cyan-200 shadow">🏝️ CRASH COVE • 0 / 5,568m</div>',
              '<button type="button" id="rcCtrFsBtn" class="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow">⛶</button>',
            '</div>',
          '</div>',

          // CENTER: 10s STARTING GRID LOBBY
          '<div id="rcCtrLobbyBox" class="pointer-events-auto self-center rounded-2xl bg-slate-950/92 border-2 border-amber-400 px-5 py-3 text-center space-y-2 shadow-2xl">',
            '<div class="text-xs font-extrabold text-cyan-300">🚦 ROBLOX CTR 6-LANE GRID (5,568 STUDS)</div>',
            '<div id="rcCtrLobbyCount" class="text-4xl font-black text-yellow-300">10</div>',
            '<div class="text-[10px] text-slate-300">กดค้าง ⬅️/➡️ บังคับอิสระ • กดค้าง 🌀 ดริฟต์สะสม Blue Fire • เหยียบแท่นบูสต์ & เนิน Mega Jump!</div>',
            '<button type="button" id="rcCtrSkipLobby" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-amber-400 text-slate-950 font-black text-xs shadow-lg">🚀 ออกตัวเลย!</button>',
          '</div>',

          // BOTTOM: MINI STANDINGS + CTR DRIFT GAUGE + SPEEDOMETER
          '<div class="flex items-end justify-between gap-2">',
            '<div id="rcCtrMiniBoard" class="hidden sm:flex gap-1.5 bg-slate-950/75 border border-white/15 rounded-lg px-2.5 py-1 text-[10px] font-bold text-slate-200"></div>',
            '<div class="ml-auto flex items-center gap-2">',
              '<div id="rcCtrDriftMeter" class="hidden flex-col items-end bg-slate-950/88 border-2 border-orange-400 rounded-xl px-2.5 py-1">',
                '<div class="text-[9px] font-black text-amber-300">🌀 CTR DRIFT BOOST</div>',
                '<div class="w-24 h-2.5 bg-slate-800 rounded-full overflow-hidden mt-0.5"><div id="rcCtrDriftBar" class="h-full bg-gradient-to-r from-emerald-400 via-yellow-400 to-rose-500 transition-all duration-75" style="width:0%"></div></div>',
              '</div>',
              '<div id="rcCtrKmh" class="px-3 py-1 rounded-xl bg-slate-950/88 border-2 border-cyan-400/70 text-sm font-black text-amber-300 shadow">0 KM/H</div>',
            '</div>',
          '</div>'
        ].join('');
        wrap.appendChild(hud);
      }
      hud.classList.remove('hidden');
      document.getElementById('rcCtrLobbyBox').classList.remove('hidden');

      // CTR Action Bar (Drift + Item)
      let ctrBar = document.getElementById('rcCtrActionBar');
      if (!ctrBar) {
        const leftBtn = document.getElementById('rcBtnLeft');
        const ctrlRow = leftBtn ? leftBtn.parentNode : null;
        if (ctrlRow && ctrlRow.parentNode) {
          ctrBar = document.createElement('div');
          ctrBar.id = 'rcCtrActionBar';
          ctrBar.className = 'grid grid-cols-2 gap-2 pt-1';
          ctrBar.innerHTML = [
            '<button type="button" id="rcCtrDriftBtn" class="kid-bouncy-btn py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 border-2 border-yellow-200 text-slate-950 font-black text-xs shadow select-none">🌀 กดค้างเพื่อดริฟต์ + ปล่อยพุ่ง! (Shift)</button>',
            '<button type="button" id="rcCtrItemBtn" disabled class="kid-bouncy-btn py-3 rounded-xl bg-slate-800 border border-cyan-400/60 text-white font-black text-xs disabled:opacity-45 select-none">🎁 ไอเทม: ว่าง (ชนกล่อง ?)</button>'
          ].join('');
          ctrlRow.parentNode.insertBefore(ctrBar, ctrlRow);
        }
      }
      if (ctrBar) ctrBar.classList.remove('hidden');
    }

    setupScene() {
      const T = this.T;
      const rect = this.mountEl.getBoundingClientRect();
      const W = Math.max(240, Math.round(rect.width || this.mountEl.clientWidth || window.innerWidth - 24));
      const H = Math.max(240, Math.round(rect.height || this.mountEl.clientHeight || 340));

      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(64, W / H, 0.3, 320);
      this.camera.position.set(0, 7.6, 15.6);

      this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      this.renderer.setSize(W, H, false);
      this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
      this.mountEl.appendChild(this.renderer.domElement);

      setTimeout(() => this.resizeRenderer(), 120);
      setTimeout(() => this.resizeRenderer(), 380);

      this.hemi = new T.HemisphereLight(0xf0f9ff, 0x1e293b, 1.15);
      this.scene.add(this.hemi);
      this.sun = new T.DirectionalLight(0xfffbeb, 1.2);
      this.sun.position.set(45, 80, 35);
      this.scene.add(this.sun);

      // Ground / Ocean / Molten Lava Bed underneath Bridge
      this.lavaTex = createLavaTexture();
      this.groundMat = new T.MeshStandardMaterial({ color: this.biome.ground, roughness: 0.85 });
      this.groundMesh = new T.Mesh(new T.PlaneGeometry(420, 480), this.groundMat);
      this.groundMesh.rotation.x = -Math.PI / 2;
      this.groundMesh.position.set(0, -1.6, -150);
      this.scene.add(this.groundMesh);

      // 6-Lane Highway Surface (transparent in Cortex Castle so Lava shines through!)
      this.roadTex = createBiomeRoadTexture(this.biome);
      this.roadMat = new T.MeshStandardMaterial({ map: this.roadTex, transparent: false, opacity: 1.0, roughness: 0.65 });
      this.roadMesh = new T.Mesh(new T.PlaneGeometry(28.5, 360), this.roadMat);
      this.roadMesh.rotation.x = -Math.PI / 2;
      this.roadMesh.position.set(0, 0, -145);
      this.scene.add(this.roadMesh);

      // Side Guard Rails along 6-lane bridge
      const railMat = new T.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.35 });
      [-14.5, 14.5].forEach((rx) => {
        const rail = new T.Mesh(new T.BoxGeometry(0.6, 1.1, 360), railMat);
        rail.position.set(rx, 0.55, -145);
        this.scene.add(rail);
      });

      // 3D Stadium Leaderboard Arch
      this.stadiumArch = buildStadiumArch3D(T);
      this.stadiumArch.position.set(0, 0, -68);
      this.scene.add(this.stadiumArch);

      // Starting Grid Gantry Lights
      this.startArch = new T.Group();
      const gMat = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 });
      [-14.5, 14.5].forEach((px) => {
        const p = new T.Mesh(new T.BoxGeometry(1.0, 9.5, 1.0), gMat); p.position.set(px, 4.75, 0); this.startArch.add(p);
      });
      const bar = new T.Mesh(new T.BoxGeometry(30, 1.5, 1.0), gMat); bar.position.set(0, 9.2, 0); this.startArch.add(bar);
      this.startLights = [];
      [-4.5, 0, 4.5].forEach((lx) => {
        const lm = new T.MeshBasicMaterial({ color: 0xef4444 });
        const sp = new T.Mesh(new T.SphereGeometry(0.72, 10, 10), lm);
        sp.position.set(lx, 8.1, 0.5); this.startArch.add(sp); this.startLights.push(lm);
      });
      this.startArch.position.set(0, 0, -14);
      this.scene.add(this.startArch);

      // Build Player Roblox Kart/Supercar + 5 AI Karts
      const cust = this.cfg.cust || {};
      const ugObj = (this.host.UNDERGLOWS || []).find((u) => u.id === cust.underglow);
      const pBodyHex = hexStrToInt(cust.bodyColor, 0xf59e0b);
      const pUgHex = ugObj && ugObj.color ? hexStrToInt(ugObj.color, 0x22d3ee) : 0x22d3ee;

      this.player.mesh = buildRobloxCtrKart3D(T, pBodyHex, 0x2563eb, pUgHex, true);
      this.player.mesh.position.set(this.player.x, 0, 0);
      this.scene.add(this.player.mesh);

      this.aiRacers.forEach((ai) => {
        ai.mesh = buildRobloxCtrKart3D(T, ai.color, ai.helm, ai.underglow, false);
        ai.mesh.position.set(ai.x, 0, -(ai.dist - this.player.dist));
        this.scene.add(ai.mesh);
      });

      this.turboPadTex = createTurboPadTexture();
      this.crateTex = createCrateTexture();
      this.tntTex = createTntTexture();
      this.applyBiomeVisuals(this.biome);
    }

    rebuildBiomeLandmarks(biomeId) {
      this.landmarks.forEach((l) => this.scene.remove(l.mesh));
      this.landmarks = [];
      for (let i = 0; i < 20; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const m = buildBiomeLandmark(this.T, biomeId, side, i % 3);
        const offsetX = biomeId === 'hot_air_skyway' ? 21 : 17.5;
        m.position.set(side * offsetX, 0, -i * 15);
        this.scene.add(m);
        this.landmarks.push({ mesh: m, side, baseY: 0, phase: i * 0.7 });
      }
    }

    applyBiomeVisuals(b) {
      this.biome = b;
      this.scene.background = new this.T.Color(b.sky);
      this.scene.fog = new this.T.FogExp2(b.fog, b.fogDensity || 0.0045);

      if (b.isGlassLava) {
        this.groundMat.map = this.lavaTex;
        this.groundMat.color.setHex(0xffffff);
        this.groundMat.emissive = new this.T.Color(0xea580c);
        this.groundMat.emissiveIntensity = 0.75;
        this.roadMat.transparent = true;
        this.roadMat.opacity = 0.68;
      } else {
        this.groundMat.map = null;
        this.groundMat.color.setHex(b.ground);
        this.groundMat.emissive = new this.T.Color(0x000000);
        this.groundMat.emissiveIntensity = 0;
        this.roadMat.transparent = false;
        this.roadMat.opacity = 1.0;
      }
      this.groundMat.needsUpdate = true;

      const oldTex = this.roadTex;
      this.roadTex = createBiomeRoadTexture(b);
      this.roadMat.map = this.roadTex;
      this.roadMat.needsUpdate = true;
      if (oldTex) oldTex.dispose();

      this.rebuildBiomeLandmarks(b.id);
    }

    // ==================== TRUE HOLD-TO-STEER CONTROLS + FULLSCREEN ====================
    bindInputs() {
      this.keysDown = {};
      this._holdL = false;
      this._holdR = false;
      const cleanups = [];

      this._onKeyDown = (e) => {
        if (!this.running) return;
        const k = e.key.toLowerCase();
        this.keysDown[k] = true;
        if (k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') e.preventDefault();
        if (k === ' ' || k === 'arrowup') { e.preventDefault(); this.triggerCenterAction(); }
        if (k === 'shift') this.setDrift(true);
        if (k === 'e' || k === 'f') this.useHeldItem();
      };
      this._onKeyUp = (e) => {
        const k = e.key.toLowerCase();
        this.keysDown[k] = false;
        if (k === 'shift') this.setDrift(false);
      };
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);

      // แยก touch identifier เพื่อให้กดค้างเลี้ยว + กดค้างดริฟต์พร้อมกันบนมือถือได้ลื่น
      const bindHoldButton = (el, onDown, onUp) => {
        if (!el) return;
        let activeTouchId = null;
        const tStart = (e) => {
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
          if (activeTouchId === null && e.changedTouches[0]) {
            activeTouchId = e.changedTouches[0].identifier;
            onDown();
          }
        };
        const tEnd = (e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === activeTouchId) {
              activeTouchId = null;
              onUp();
              break;
            }
          }
        };
        const pDown = (e) => { if (e.pointerType !== 'touch') onDown(); };
        const pUp = (e) => { if (e.pointerType !== 'touch') onUp(); };

        el.addEventListener('touchstart', tStart, { passive: false });
        window.addEventListener('touchend', tEnd, { passive: true });
        window.addEventListener('touchcancel', tEnd, { passive: true });
        el.addEventListener('pointerdown', pDown);
        el.addEventListener('pointerup', pUp);
        el.addEventListener('pointerleave', pUp);

        cleanups.push(() => {
          el.removeEventListener('touchstart', tStart);
          window.removeEventListener('touchend', tEnd);
          window.removeEventListener('touchcancel', tEnd);
          el.removeEventListener('pointerdown', pDown);
          el.removeEventListener('pointerup', pUp);
          el.removeEventListener('pointerleave', pUp);
        });
      };

      bindHoldButton(
        document.getElementById('rcBtnLeft'),
        () => { this._holdL = true; this.pointerTargetX = null; },
        () => { this._holdL = false; }
      );
      bindHoldButton(
        document.getElementById('rcBtnRight'),
        () => { this._holdR = true; this.pointerTargetX = null; },
        () => { this._holdR = false; }
      );
      bindHoldButton(
        document.getElementById('rcCtrDriftBtn'),
        () => this.setDrift(true),
        () => this.setDrift(false)
      );

      // ลากนิ้วบนจอ 3D เพื่อบังคับพวงมาลัยโดยตรง
      let dragging = false;
      const setPtrX = (clientX) => {
        const rect = this.mountEl.getBoundingClientRect();
        const norm = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        this.pointerTargetX = Math.max(-TRACK_HALF_W + 1.2, Math.min(TRACK_HALF_W - 1.2, norm * TRACK_HALF_W));
      };
      this.mountEl.onpointerdown = (e) => { if (!this.running) return; if (e.cancelable) e.preventDefault(); dragging = true; setPtrX(e.clientX); };
      this.mountEl.onpointermove = (e) => { if (dragging && this.running) { if (e.cancelable) e.preventDefault(); setPtrX(e.clientX); } };
      this.mountEl.onpointerup = () => { dragging = false; this.pointerTargetX = null; };
      this.mountEl.onpointercancel = () => { dragging = false; this.pointerTargetX = null; };

      const skipBtn = document.getElementById('rcCtrSkipLobby');
      if (skipBtn) skipBtn.onclick = () => this.launchRaceFromGrid();

      const itemBtn = document.getElementById('rcCtrItemBtn');
      if (itemBtn) itemBtn.onclick = () => this.useHeldItem();

      const fsBtn = document.getElementById('rcCtrFsBtn');
      if (fsBtn) fsBtn.onclick = () => this.toggleFullscreen();

      this._cleanupMobileBtns = () => cleanups.forEach((fn) => fn());
      this._onResize = () => this.resizeRenderer();
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', this._onResize);
    }

    resizeRenderer() {
      if (!this.renderer || !this.mountEl) return;
      const rect = this.mountEl.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || this.mountEl.clientWidth || window.innerWidth - 24));
      const h = Math.max(240, Math.round(rect.height || this.mountEl.clientHeight || 340));
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      this.renderer.setSize(w, h, false);
    }

    toggleFullscreen() {
      const panel = document.getElementById('rcArenaPanel');
      if (!panel) return;
      this.isFullscreen = !this.isFullscreen;
      const btn = document.getElementById('rcCtrFsBtn');
      if (this.isFullscreen) {
        panel.classList.add('fixed', 'inset-0', 'z-[90]', 'bg-slate-950', 'p-2', 'overflow-y-auto');
        this.mountEl.style.height = '58vh';
        if (btn) btn.textContent = '✕';
        try { if (panel.requestFullscreen) panel.requestFullscreen().catch(() => {}); } catch (e) {}
      } else {
        panel.classList.remove('fixed', 'inset-0', 'z-[90]', 'bg-slate-950', 'p-2', 'overflow-y-auto');
        this.mountEl.style.height = '';
        if (btn) btn.textContent = '⛶';
        try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
      }
      setTimeout(() => this.resizeRenderer(), 120);
      setTimeout(() => this.resizeRenderer(), 380);
    }

    steer(delta) {
      if (this.phase !== 'RACE') return;
      if (this._holdL || this._holdR) return; // กันแรงเหวี่ยงซ้อนขณะกดค้างบนมือถือ
      this.player.vx += delta * 10;
      this.player.driftDir = delta;
    }

    setDrift(on) {
      if (this.phase !== 'RACE') return;
      const p = this.player;
      if (on && !p.driftActive) {
        // CTR Hop into Power-Slide!
        p.driftActive = true;
        p.driftCharge = 0;
        if (p.y <= 0.1) p.vy = 6.2;
        if (!p.driftDir) p.driftDir = this.getSteerAxis() || 1;
        this.host.playRaceSfx('steer');
      } else if (!on && p.driftActive) {
        p.driftActive = false;
        if (p.driftCharge >= 0.72) {
          p.driftBoostChain++;
          if (p.driftBoostChain >= 2 || p.driftCharge >= 0.94) {
            p.blueFireTimer = Math.max(p.blueFireTimer, 2.7 * this.nitroPower);
            this.shakeTimer = 0.22;
            this.host.showOverlayBanner('🔵 PERFECT CTR DRIFT → BLUE FIRE!!', 'bg-cyan-400 text-slate-950', 1400);
          } else {
            p.nitroTimer = Math.max(p.nitroTimer, 1.8 * this.nitroPower);
            this.host.showOverlayBanner('🔥 SUPER DRIFT BOOST! (x' + p.driftBoostChain + ')', 'bg-amber-400 text-slate-950', 1200);
          }
          p.nitroGauge = Math.min(100, p.nitroGauge + 18);
          this.host.playRaceSfx('nitro');
        } else {
          p.driftBoostChain = 0;
        }
        p.driftCharge = 0;
      }
    }

    getSteerAxis() {
      let ax = 0;
      if (this.keysDown.arrowleft || this.keysDown.a || this._holdL) ax -= 1;
      if (this.keysDown.arrowright || this.keysDown.d || this._holdR) ax += 1;
      return ax;
    }

    triggerCenterAction() {
      if (this.phase === 'LOBBY') { this.launchRaceFromGrid(); return; }
      if (this.activeGate) {
        if (!this.activeGate.dashing) { this.activeGate.dashing = true; this.host.playRaceSfx('powerup'); }
        return;
      }
      if (this.player.nitroGauge >= 50) {
        this.player.nitroGauge = Math.max(0, this.player.nitroGauge - 50);
        this.player.blueFireTimer = Math.max(this.player.blueFireTimer, 2.8 * this.nitroPower);
        this.shakeTimer = 0.25;
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🔵 BLUE FIRE TURBO OVERDRIVE!!', 'bg-cyan-400 text-slate-950', 1400);
      }
    }

    launchRaceFromGrid() {
      if (this.phase !== 'LOBBY') return;
      this.phase = 'RACE';
      this.startLights.forEach((m) => m.color.setHex(0x22c55e));
      document.getElementById('rcCtrLobbyBox').classList.add('hidden');
      this.engineAudio.start();
      this.host.playRaceSfx('start');
      this.host.showOverlayBanner('🚦 GO!! 5,568-STUD CTR GRAND PRIX!', 'bg-emerald-400 text-slate-950', 1500);
    }

    // ==================== ITEMS, TURBO PADS & MEGA JUMP RAMPS ====================
    rollMysteryItem() {
      const rank = this.getPlayerRank();
      const pool = rank >= 4 ? ['blue_fire', 'missile', 'blue_fire', 'shield'] : (rank === 1 ? ['tnt', 'shield', 'blue_fire', 'tnt'] : ['missile', 'blue_fire', 'tnt', 'shield']);
      this.player.heldItem = ITEMS[pool[Math.floor(Math.random() * pool.length)]];
      this.syncItemButton();
      this.host.playRaceSfx('powerup');
      this.host.showOverlayBanner('🎁 ' + this.player.heldItem.icon + ' ได้ ' + this.player.heldItem.label + '!', 'bg-amber-400 text-slate-950', 1200);
    }

    syncItemButton() {
      const btn = document.getElementById('rcCtrItemBtn');
      if (!btn) return;
      const it = this.player.heldItem;
      if (it) {
        btn.disabled = false;
        btn.className = 'kid-bouncy-btn py-3 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 border-2 border-yellow-300 text-white font-black text-xs animate-pulse select-none';
        btn.textContent = it.icon + ' ใช้: ' + it.label + ' (E)';
      } else {
        btn.disabled = true;
        btn.className = 'kid-bouncy-btn py-3 rounded-xl bg-slate-800 border border-cyan-400/50 text-slate-400 font-black text-xs disabled:opacity-50 select-none';
        btn.textContent = '🎁 ไอเทม: ว่าง (ชนกล่อง ?)';
      }
    }

    useHeldItem() {
      if (this.phase !== 'RACE' || !this.player.heldItem) return;
      const it = this.player.heldItem;
      this.player.heldItem = null;
      this.syncItemButton();
      if (it.id === 'blue_fire') {
        this.player.blueFireTimer = Math.max(this.player.blueFireTimer, 3.6 * this.nitroPower);
        this.shakeTimer = 0.28;
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🔵 ULTRA BLUE FIRE!!', 'bg-cyan-400 text-slate-950', 1500);
      } else if (it.id === 'shield') {
        this.player.shieldTimer = 7.5;
        this.host.playRaceSfx('powerup');
        this.host.showOverlayBanner('🛡️ โล่พลาสมาป้องกัน TNT & จรวด!', 'bg-sky-400 text-slate-950', 1400);
      } else if (it.id === 'tnt') {
        this.spawnTntAt(this.player.x, this.player.dist - 6, 'player');
        this.host.playRaceSfx('steer');
        this.host.showOverlayBanner('💣 วางกับดัก TNT ด้านหลัง!', 'bg-orange-500 text-white', 1200);
      } else if (it.id === 'missile') {
        const tgt = this.aiRacers.filter((a) => a.dist > this.player.dist - 4).sort((a, b) => a.dist - b.dist)[0] || this.aiRacers[0];
        this.spawnMissile(this.player, tgt);
        this.host.playRaceSfx('nitro');
        this.host.showOverlayBanner('🚀 ล็อกเป้ายิงจรวดใส่ ' + tgt.name + '!!', 'bg-rose-500 text-white', 1400);
      }
    }

    spawnTntAt(x, dist, ownerId) {
      const m = new this.T.Mesh(new this.T.BoxGeometry(2.2, 2.2, 2.2), new this.T.MeshStandardMaterial({ map: this.tntTex, roughness: 0.4 }));
      m.position.set(x, 1.1, -(dist - this.player.dist));
      this.scene.add(m);
      this.tnts.push({ mesh: m, x, dist, ownerId, alive: true });
    }

    spawnMissile(shooter, target) {
      const T = this.T;
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(0.3, 0.38, 2.6, 8), new T.MeshBasicMaterial({ color: 0xef4444 }));
      body.rotation.x = Math.PI / 2; g.add(body);
      const tip = new T.Mesh(new T.ConeGeometry(0.36, 0.8, 8), new T.MeshBasicMaterial({ color: 0xfde047 }));
      tip.rotation.x = -Math.PI / 2; tip.position.z = -1.6; g.add(tip);
      g.position.set(shooter.x, 1.3, -(shooter.dist - this.player.dist));
      this.scene.add(g);
      this.missiles.push({ mesh: g, x: shooter.x, dist: shooter.dist + 3, target, shooterId: shooter.id, alive: true });
    }

    spawnTurboPad(x, dist) {
      const m = new this.T.Mesh(
        new this.T.PlaneGeometry(4.2, 9.5),
        new this.T.MeshBasicMaterial({ map: this.turboPadTex, transparent: true, opacity: 0.95 })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.08, -(dist - this.player.dist));
      this.scene.add(m);
      this.turboPads.push({ mesh: m, x, dist, triggeredBy: new Set() });
    }

    spawnMegaRamp(x, dist, isMega) {
      const T = this.T;
      const w = isMega ? 7.8 : 5.2;
      const len = isMega ? 14 : 9.5;
      const h = isMega ? 3.2 : 1.9;
      const g = new T.Group();
      const slope = new T.Mesh(
        new T.BoxGeometry(w, 0.45, len),
        new T.MeshStandardMaterial({ color: isMega ? 0x22d3ee : 0xfacc15, emissive: isMega ? 0x0284c7 : 0xd97706, emissiveIntensity: 0.45 })
      );
      slope.position.set(0, h * 0.45, 0);
      slope.rotation.x = Math.atan2(h, len);
      g.add(slope);
      g.position.set(x, 0, -(dist - this.player.dist));
      this.scene.add(g);
      this.ramps.push({ mesh: g, x, dist, w, isMega, triggeredBy: new Set() });
    }

    spawnBurst3D(x, y, z, colorHex, count) {
      const T = this.T;
      for (let i = 0; i < (count || 8); i++) {
        const m = new T.Mesh(new T.BoxGeometry(0.42, 0.42, 0.42), new T.MeshBasicMaterial({ color: colorHex }));
        m.position.set(x, y, z);
        this.scene.add(m);
        this.particles.push({ mesh: m, vx: (Math.random() - 0.5) * 14, vy: 3 + Math.random() * 8, vz: (Math.random() - 0.5) * 14, life: 0.52 });
      }
    }

    getStandings() { return this.allRacers.slice().sort((a, b) => b.dist - a.dist); }
    getPlayerRank() { return this.getStandings().findIndex((r) => r.isPlayer) + 1; }

    updateStandingsUi() {
      const st = this.getStandings();
      const rank = st.findIndex((r) => r.isPlayer) + 1;
      const rp = document.getElementById('rcCtrRankPill');
      if (rp) rp.textContent = (rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : '🏁'))) + ' อันดับ ' + rank + ' / 6';
      const bp = document.getElementById('rcCtrBiomePill');
      if (bp) bp.textContent = this.biome.icon + ' ' + this.biome.name + ' • ' + Math.min(TRACK_STUDS, Math.round(this.player.dist)) + ' / ' + TRACK_STUDS + 'm';
      const mini = document.getElementById('rcCtrMiniBoard');
      if (mini) mini.innerHTML = st.map((r, i) => '<span class="' + (r.isPlayer ? 'text-yellow-300 font-black' : 'text-slate-300') + '">' + (i + 1) + '.' + r.name.slice(0, 7) + '</span>').join(' · ');
      if (this.stadiumArch && this.stadiumArch.userData.updateBoard) this.stadiumArch.userData.updateBoard(this.biome, st);
    }

    // ==================== MAIN 60FPS LOOP ====================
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

      // 1. Starting Grid Lobby
      if (this.phase === 'LOBBY') {
        this.lobbyTimer -= dt;
        const ce = document.getElementById('rcCtrLobbyCount');
        if (ce) ce.textContent = String(Math.max(1, Math.ceil(this.lobbyTimer)));
        if (this.lobbyTimer <= 3) this.startLights.forEach((m) => m.color.setHex(0xfacc15));
        if (this.lobbyTimer <= 0) this.launchRaceFromGrid();
        const isNarrowLob = (this.camera.aspect || 1) < 1.15;
        this.camera.position.set(
          p.x + Math.sin(this.elapsed * 0.9) * (isNarrowLob ? 2.4 : 4),
          isNarrowLob ? 8.2 : 6.8,
          isNarrowLob ? 16.5 : 12.8
        );
        this.camera.lookAt(0, 1.5, -8);
        return;
      }

      // 2. Biome Progression across 5,568 Studs (Crash Cove -> Tiger Temple -> Hot Air Skyway -> Coco Park -> Cortex Castle)
      if (this.isGrandCircuit) {
        const nextIdx = Math.min(4, Math.floor((p.dist / TRACK_STUDS) * 5));
        if (nextIdx !== this.biomeIdx) {
          this.biomeIdx = nextIdx;
          this.applyBiomeVisuals(CTR_BIOMES[nextIdx]);
          this.host.playRaceSfx('powerup');
          this.host.showOverlayBanner(this.biome.icon + ' เข้าสู่ ' + this.biome.name + ' (' + this.biome.th + ')!', 'bg-indigo-500 text-white', 2000);
        }
      }

      // Scroll Molten Lava under Cortex Castle Glass Bridge + Storm Lightning
      if (this.biome.isGlassLava) {
        this.lavaTex.offset.y = (this.lavaTex.offset.y - dt * 0.25) % 1;
        this.lavaTex.offset.x = Math.sin(this.elapsed * 0.6) * 0.08;
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 3.5 + Math.random() * 4;
          this.hemi.intensity = 2.6;
        } else {
          this.hemi.intensity += (1.15 - this.hemi.intensity) * Math.min(1, dt * 8);
        }
      }

      // 3. Player Timers, Free Steering, CTR Drift, Gravity & Speed
      if (p.blueFireTimer > 0) p.blueFireTimer = Math.max(0, p.blueFireTimer - dt);
      if (p.nitroTimer > 0) p.nitroTimer = Math.max(0, p.nitroTimer - dt);
      if (p.spinTimer > 0) p.spinTimer = Math.max(0, p.spinTimer - dt);
      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      const inBullet = Boolean(this.activeGate && !this.activeGate.dashing);
      const paceFactor = inBullet ? (this.pace.roadFactor || 0.36) : 1.0;

      let tgtSpd = p.baseSpeed;
      if (this.activeGate && this.activeGate.dashing) tgtSpd = p.baseSpeed * 1.5;
      else if (inBullet) tgtSpd = p.baseSpeed * paceFactor;
      else if (p.spinTimer > 0) tgtSpd = p.baseSpeed * 0.38;
      else if (p.blueFireTimer > 0) tgtSpd = p.baseSpeed * 1.66;
      else if (p.nitroTimer > 0) tgtSpd = p.baseSpeed * 1.32;

      p.speed += (tgtSpd - p.speed) * Math.min(1, dt * 5.8);
      p.dist += p.speed * dt;
      p.nitroGauge = Math.min(100, p.nitroGauge + dt * 3.8);

      // TRUE Free Analog Lateral Physics (Smooth inertia & grip)
      let steer = this.getSteerAxis();
      if (steer === 0 && this.pointerTargetX !== null) {
        const diff = this.pointerTargetX - p.x;
        if (Math.abs(diff) > 0.35) steer = Math.max(-1, Math.min(1, diff / 3.5));
      }
      if (steer !== 0) p.driftDir = steer > 0 ? 1 : -1;

      const lateralAccel = p.driftActive ? 68 : 84;
      const maxLatSpd = p.driftActive ? 22 : 26;
      if (steer !== 0) {
        p.vx += steer * lateralAccel * dt;
        p.vx = Math.max(-maxLatSpd, Math.min(maxLatSpd, p.vx));
      } else {
        p.vx *= Math.pow(0.001, dt); // Crisp damping when releasing wheel
      }
      p.x = Math.max(-TRACK_HALF_W + 1.3, Math.min(TRACK_HALF_W - 1.3, p.x + p.vx * dt));

      // Vertical Gravity & Mega Jump Air Physics!
      const wasAirborne = p.y > 0.25;
      p.vy -= 36 * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) {
        if (wasAirborne && p.vy < -12) {
          // Landing from Mega Jump grants CTR Hang-Time Trick Boost!
          p.nitroTimer = Math.max(p.nitroTimer, 1.4);
          this.shakeTimer = 0.18;
          this.spawnBurst3D(p.x, 0.3, 1.5, 0xfacc15, 10);
          this.host.playRaceSfx('powerup');
          this.host.showOverlayBanner('🦅 MEGA JUMP TRICK BOOST!!', 'bg-amber-400 text-slate-950', 1100);
        }
        p.y = 0;
        p.vy = 0;
      }

      // CTR Drift Gauge Filling + Tire Sparks
      if (p.driftActive && p.y <= 0.15 && p.spinTimer <= 0 && !inBullet) {
        p.driftCharge = Math.min(1.0, p.driftCharge + dt * 0.85);
        if (Math.random() < 0.72) {
          const spkCol = p.driftCharge >= 0.88 ? 0x22d3ee : (p.driftCharge >= 0.55 ? 0xf97316 : 0xfef08a);
          this.spawnBurst3D(p.x - p.driftDir * 1.1, 0.3, 1.8, spkCol, 2);
        }
      }
      const dm = document.getElementById('rcCtrDriftMeter');
      if (dm) {
        dm.classList.toggle('hidden', !p.driftActive);
        dm.classList.toggle('flex', p.driftActive);
        const db = document.getElementById('rcCtrDriftBar');
        if (db) db.style.width = Math.round(p.driftCharge * 100) + '%';
      }

      // Player Kart Mesh Animation (Pitch on Jumps, Body Roll on Turns, Driver Head Turn)
      p.mesh.position.set(p.x, p.y, 0);
      if (p.spinTimer > 0) {
        p.mesh.rotation.y += dt * 15;
      } else {
        const tgtYaw = p.driftActive ? (-p.driftDir * 0.34) : (-p.vx * 0.012);
        p.mesh.rotation.y += (tgtYaw - p.mesh.rotation.y) * Math.min(1, dt * 10);
      }
      const tgtPitch = p.y > 0.1 ? Math.max(-0.35, Math.min(0.42, p.vy * 0.022)) : 0;
      p.pitch += (tgtPitch - p.pitch) * Math.min(1, dt * 10);
      p.mesh.rotation.x = p.pitch;
      p.mesh.userData.bodyRig.rotation.z = -p.vx * 0.008;
      p.mesh.userData.headPivot.rotation.y = -steer * 0.45;
      p.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * (p.speed * 0.16); });

      const flamesOn = p.blueFireTimer > 0 || p.nitroTimer > 0 || p.driftActive;
      p.mesh.userData.flameMat.color.setHex(p.blueFireTimer > 0 ? 0x22d3ee : (p.nitroTimer > 0 ? 0xfde047 : 0xf97316));
      p.mesh.userData.flames.forEach((fl) => {
        fl.visible = flamesOn;
        if (flamesOn) fl.scale.set(p.blueFireTimer > 0 ? 1.45 : 1, 0.85 + Math.random() * 0.95, p.blueFireTimer > 0 ? 1.45 : 1);
      });
      p.mesh.userData.shieldDome.visible = p.shieldTimer > 0;
      if (p.shieldTimer > 0) p.mesh.userData.shieldDome.rotation.y += dt * 3;

      // Update Continuous Engine Audio Synth!
      this.engineAudio.update(p.speed, p.blueFireTimer > 0, p.driftActive, p.y > 0.3);

      // Scroll Road, Landmarks & Jumbotron
      this.roadTex.offset.y = (this.roadTex.offset.y - (p.speed * dt * 0.056)) % 1;
      this.startArch.position.z = -(14 - p.dist);
      this.startArch.visible = this.startArch.position.z < 30;
      this.stadiumArch.position.z += p.speed * dt;
      if (this.stadiumArch.position.z > 24) {
        this.stadiumArch.position.z = -195;
        this.updateStandingsUi();
      }
      this.landmarks.forEach((lm) => {
        lm.mesh.position.z += p.speed * dt;
        if (lm.mesh.position.z > 22) lm.mesh.position.z -= 300;
        if (lm.mesh.userData.spinObj) lm.mesh.userData.spinObj.rotation.z += dt * 1.4;
        if (lm.mesh.userData.floatObj) lm.mesh.userData.floatObj.position.y = 14 + Math.sin(this.elapsed * 1.6 + lm.phase) * 2.2;
        if (lm.mesh.userData.animFlame) lm.mesh.userData.animFlame.scale.set(1, 0.85 + Math.sin(this.elapsed * 18 + lm.phase) * 0.25, 1);
      });

      // 4. Spawn Track-Embedded Turbo Pads, Mega Jump Ramps & Mystery Crates
      if (p.dist >= this.nextPadDist && p.dist < TRACK_STUDS - 240) {
        this.nextPadDist += 185 + Math.random() * 65;
        const padX = LANE_CENTERS[Math.floor(Math.random() * 6)];
        this.spawnTurboPad(padX, p.dist + 185);
      }
      if (p.dist >= this.nextRampDist && p.dist < TRACK_STUDS - 300) {
        const isSkyway = this.biome.id === 'hot_air_skyway';
        this.nextRampDist += isSkyway ? 210 : 340;
        const rX = LANE_CENTERS[1 + Math.floor(Math.random() * 4)];
        this.spawnMegaRamp(rX, p.dist + 195, isSkyway || Math.random() < 0.55);
      }
      if (p.dist >= this.nextCrateDist && p.dist < TRACK_STUDS - 260) {
        this.nextCrateDist += 285;
        const dSp = p.dist + 175;
        [0, 2, 4].forEach((off) => {
          const ln = off + (Math.random() < 0.5 ? 0 : 1);
          const m = new this.T.Mesh(new this.T.BoxGeometry(2.3, 2.3, 2.3), new this.T.MeshStandardMaterial({ map: this.crateTex, emissive: 0xd97706, emissiveIntensity: 0.28 }));
          m.position.set(LANE_CENTERS[ln], 1.35, -(dSp - p.dist));
          this.scene.add(m);
          this.crates.push({ mesh: m, x: LANE_CENTERS[ln], dist: dSp, taken: false });
        });
      }

      // 5. Update 5 Tactical AI Racers
      this.aiRacers.forEach((ai) => {
        if (ai.blueFireTimer > 0) ai.blueFireTimer = Math.max(0, ai.blueFireTimer - dt);
        if (ai.spinTimer > 0) ai.spinTimer = Math.max(0, ai.spinTimer - dt);
        ai.decisionCd -= dt;

        if (ai.decisionCd <= 0) {
          ai.decisionCd = 0.55 + Math.random() * 0.65;
          const tntNear = this.tnts.find((t) => t.alive && Math.abs(t.x - ai.x) < 2.6 && t.dist > ai.dist && t.dist - ai.dist < 42);
          const padNear = this.turboPads.find((tp) => tp.dist > ai.dist && tp.dist - ai.dist < 65 && Math.abs(tp.x - ai.x) < 8);
          if (tntNear) {
            ai.targetX = Math.max(-11, Math.min(11, ai.x + (ai.x > 0 ? -5 : 5)));
          } else if (this.activeGate && this.activeGate.dist > ai.dist && this.activeGate.dist - ai.dist < 90) {
            const pickRight = Math.random() < ai.smart;
            const door = pickRight ? this.activeGate.correctDoor : Math.floor(Math.random() * 3);
            ai.targetX = [-9.2, 0, 9.2][door] + (Math.random() - 0.5) * 3.5;
          } else if (padNear) {
            ai.targetX = padNear.x;
          } else if (Math.random() < 0.35) {
            ai.targetX = LANE_CENTERS[Math.floor(Math.random() * 6)];
          }
          if (ai.dist > p.dist + 22 && ai.dist < p.dist + 75 && Math.random() < (window.isKidMode ? 0.025 : 0.06)) {
            this.spawnTntAt(ai.x, ai.dist - 5, ai.id);
          }
        }

        const gap = ai.dist - p.dist;
        const rubber = gap > 95 ? 0.90 : (gap < -95 ? 1.10 : 1.0);
        let aiTgt = ai.baseSpeed * rubber * paceFactor;
        if (ai.spinTimer > 0) aiTgt *= 0.35;
        else if (ai.blueFireTimer > 0) aiTgt *= 1.42;

        ai.speed += (aiTgt - ai.speed) * Math.min(1, dt * 5);
        ai.dist += ai.speed * dt;
        ai.x += (ai.targetX - ai.x) * Math.min(1, dt * 5.5);

        ai.vy -= 36 * dt;
        ai.y = Math.max(0, ai.y + ai.vy * dt);
        if (ai.y === 0) ai.vy = 0;

        const relZ = -(ai.dist - p.dist);
        ai.mesh.visible = relZ > -240 && relZ < 32;
        ai.mesh.position.set(ai.x, ai.y, relZ);
        if (ai.spinTimer > 0) ai.mesh.rotation.y += dt * 14;
        else ai.mesh.rotation.y = -(ai.targetX - ai.x) * 0.05;
        ai.mesh.rotation.x = ai.y > 0.1 ? Math.max(-0.3, Math.min(0.35, ai.vy * 0.02)) : 0;
        ai.mesh.userData.wheels.forEach((w) => { w.rotation.x -= dt * 17; });
        ai.mesh.userData.flameMat.color.setHex(ai.blueFireTimer > 0 ? 0x22d3ee : 0xf97316);
        ai.mesh.userData.flames.forEach((fl) => { fl.visible = ai.blueFireTimer > 0 || ai.speed > 165; });
      });

      // 6. Collisions: Turbo Pads, Mega Jump Ramps, Crates, TNT, Missiles
      for (let i = this.turboPads.length - 1; i >= 0; i--) {
        const tp = this.turboPads[i];
        tp.mesh.position.z = -(tp.dist - p.dist);
        this.allRacers.forEach((r) => {
          if (tp.triggeredBy.has(r.id)) return;
          if (r.y < 1.2 && Math.abs(r.dist - tp.dist) < 5.2 && Math.abs(r.x - tp.x) < 2.9) {
            tp.triggeredBy.add(r.id);
            r.blueFireTimer = Math.max(r.blueFireTimer, 2.9 * (r.isPlayer ? this.nitroPower : 0.85));
            if (r.isPlayer) {
              this.score += 55;
              this.shakeTimer = 0.2;
              this.spawnBurst3D(r.x, 0.6, 1.5, 0x22d3ee, 10);
              this.host.playRaceSfx('nitro');
              this.host.showOverlayBanner('⚡ TURBO PAD → BLUE FIRE!! (+55)', 'bg-cyan-400 text-slate-950', 1100);
            }
          }
        });
        if (tp.dist < p.dist - 30) { this.scene.remove(tp.mesh); this.turboPads.splice(i, 1); }
      }

      for (let i = this.ramps.length - 1; i >= 0; i--) {
        const rm = this.ramps[i];
        rm.mesh.position.z = -(rm.dist - p.dist);
        this.allRacers.forEach((r) => {
          if (rm.triggeredBy.has(r.id)) return;
          if (r.y < 1.8 && Math.abs(r.dist - rm.dist) < 5.5 && Math.abs(r.x - rm.x) < rm.w * 0.56) {
            rm.triggeredBy.add(r.id);
            r.vy = rm.isMega ? 24.5 : 17.5;
            if (r.isPlayer) {
              this.score += rm.isMega ? 75 : 40;
              this.spawnBurst3D(r.x, 1.0, 0, rm.isMega ? 0x22d3ee : 0xfacc15, 12);
              this.host.playRaceSfx('powerup');
              if (rm.isMega) this.host.showOverlayBanner('🚀 MEGA JUMP!! เหินฟ้า!! (+75)', 'bg-sky-400 text-slate-950', 1100);
            }
          }
        });
        if (rm.dist < p.dist - 35) { this.scene.remove(rm.mesh); this.ramps.splice(i, 1); }
      }

      for (let i = this.crates.length - 1; i >= 0; i--) {
        const cr = this.crates[i];
        cr.mesh.position.z = -(cr.dist - p.dist);
        cr.mesh.rotation.y += dt * 2.5;
        cr.mesh.position.y = 1.35 + Math.sin(this.elapsed * 5 + i) * 0.25;
        if (!cr.taken && p.y < 2.6 && Math.abs(cr.dist - p.dist) < 4.5 && Math.abs(cr.x - p.x) < 2.5) {
          cr.taken = true;
          this.coins += 10; this.score += 40;
          this.spawnBurst3D(cr.x, 1.4, 0, 0xfacc15, 10);
          if (!p.heldItem) this.rollMysteryItem();
          else { p.nitroGauge = Math.min(100, p.nitroGauge + 30); this.host.playRaceSfx('coin'); }
        }
        if (cr.taken || cr.dist < p.dist - 25) { this.scene.remove(cr.mesh); this.crates.splice(i, 1); }
      }

      for (let i = this.tnts.length - 1; i >= 0; i--) {
        const t = this.tnts[i];
        t.mesh.position.z = -(t.dist - p.dist);
        if (t.alive) {
          this.allRacers.forEach((r) => {
            if (!t.alive || r.id === t.ownerId || r.y > 2.2) return;
            if (Math.abs(r.dist - t.dist) < 4.2 && Math.abs(r.x - t.x) < 2.4) {
              t.alive = false;
              this.spawnBurst3D(t.x, 1.4, -(t.dist - p.dist), 0xf97316, 16);
              if (r.shieldTimer > 0 || r.blueFireTimer > 0) {
                if (r.isPlayer) this.host.showOverlayBanner('🛡️ โล่/Blue Fire ชน TNT แตก!', 'bg-sky-400 text-slate-950', 1100);
              } else {
                r.spinTimer = r.isPlayer ? 1.0 : 1.7;
                if (r.isPlayer) {
                  this.shakeTimer = 0.35; this.host.playRaceSfx('bump');
                  this.host.showOverlayBanner('💥 โดนกับดัก TNT!', 'bg-rose-600 text-white', 1200);
                } else {
                  this.score += 90; this.host.playRaceSfx('coin');
                  this.host.showOverlayBanner('💥 ' + r.name + ' เหยียบ TNT ของคุณ! (+90)', 'bg-emerald-400 text-slate-950', 1400);
                }
              }
            }
          });
        }
        if (!t.alive || t.dist < p.dist - 25) { this.scene.remove(t.mesh); this.tnts.splice(i, 1); }
      }

      for (let i = this.missiles.length - 1; i >= 0; i--) {
        const m = this.missiles[i];
        m.dist += 310 * dt;
        if (m.target) m.x += (m.target.x - m.x) * Math.min(1, dt * 8);
        m.mesh.position.set(m.x, 1.3, -(m.dist - p.dist));
        if (m.target && Math.abs(m.dist - m.target.dist) < 5.5 && Math.abs(m.x - m.target.x) < 2.8) {
          m.alive = false; m.target.spinTimer = 1.9; this.score += 110; this.shakeTimer = 0.24;
          this.spawnBurst3D(m.target.x, 1.6, -(m.target.dist - p.dist), 0xef4444, 18);
          this.host.playRaceSfx('bump');
          this.host.showOverlayBanner('🚀 จรวดซัด ' + m.target.name + ' หมุนติ้ว! (+110)', 'bg-amber-400 text-slate-950', 1400);
        }
        if (!m.alive || m.dist > p.dist + 220) { this.scene.remove(m.mesh); this.missiles.splice(i, 1); }
      }

      // 7. English Split-Gate (3 Wide Portals covering the 6-lane highway)
      if (!this.activeGate && this.qIndex < this.questions.length && p.dist >= this.nextGateDist && p.dist < TRACK_STUDS - 340) {
        const q = this.questions[this.qIndex];
        const opts = q.options.slice(0, 3);
        const correctDoor = opts.findIndex((o) => String(o) === String(q.answer));
        const gateDist = p.dist + (this.pace.pauseAtY > 0 ? 120 : Math.round(155 / Math.max(0.45, this.pace.roadFactor)));
        const mesh = buildSplitGate3D(this.T, opts, q.prompt);
        mesh.position.set(0, 0, -(gateDist - p.dist));
        this.scene.add(mesh);

        this.activeGate = { q, options: opts, correctDoor, dist: gateDist, mesh, dashing: false, speakText: q.speakText };
        document.getElementById('rcQBadgeLabel').textContent = '🚦 ประตูคำศัพท์ CTR (' + (this.qIndex + 1) + '/' + this.questions.length + ') • เลือกช่องแล้วกด ⚡ พุ่งชนเลย!';
        document.getElementById('rcQRematchPill').classList.toggle('hidden', !q.isRematch);
        document.getElementById('rcQuestionText').textContent = q.prompt;
        document.getElementById('rcQuestionIpa').textContent = q.ipa || '';
        document.getElementById('rcQuestionBanner').classList.remove('hidden');

        this.clearSpeakTimers();
        if (q.speakText && typeof window.speakText === 'function') {
          window.speakText(q.speakText, window.isKidMode ? 0.88 : 0.96);
          this.echoTimer = setTimeout(() => { if (this.running && this.activeGate && this.activeGate.q === q) window.speakText(q.speakText, 0.70); }, 2200);
        }
      }

      if (this.activeGate) {
        const g = this.activeGate;
        if (this.pace.pauseAtY > 0 && !g.dashing && (g.dist - p.dist) < 36) g.dist = p.dist + 36;
        g.mesh.position.z = -(g.dist - p.dist);
        const doorNow = p.x < -4.6 ? 0 : (p.x > 4.6 ? 2 : 1);
        g.mesh.userData.doors.forEach((dr) => { dr.mesh.scale.setScalar(dr.idx === doorNow ? 1.07 : 0.96); });

        if (p.dist >= g.dist) {
          this.clearSpeakTimers();
          const chosenText = g.options[doorNow];
          const q = g.q;
          const isCorrect = String(chosenText) === String(q.answer);
          const wordLabel = q.word || q.prompt;

          this.totalAnswered++;
          this.recordVocabLog(q, isCorrect);
          if (!q.isMath && q.id && !q.isRematch) this.srsResults.push({ id: q.id, type: 'vocab', isCorrect });

          if (isCorrect) {
            this.correctCount++; this.combo++;
            const pts = (q.isRematch ? 170 : 150) + this.combo * 25;
            this.score += pts;
            p.blueFireTimer = Math.max(p.blueFireTimer, 3.0 * this.nitroPower);
            p.nitroGauge = Math.min(100, p.nitroGauge + 35);
            this.shakeTimer = 0.22;
            this.spawnBurst3D(p.x, 2.0, 0, 0x22d3ee, 16);
            this.host.playRaceSfx('nitro');
            this.host.showOverlayBanner('🔵 ถูกต้อง! ' + wordLabel + ' = ' + q.answer + ' → BLUE FIRE (+' + pts + ')', 'bg-emerald-400 text-slate-950', 2500);
          } else {
            this.combo = 0; p.spinTimer = 0.75;
            this.host.playRaceSfx('bump');
            const qKey = q.id || q.prompt;
            if (!q.isRematch && !this.rematchIds[qKey] && this.rematchCount < 3) {
              this.rematchIds[qKey] = true; this.rematchCount++;
              this.questions.splice(Math.min(this.questions.length, this.qIndex + 2), 0, Object.assign({}, q, { isRematch: true, options: window.shuffle(q.options.slice()) }));
            }
            this.host.showOverlayBanner('💡 จำไว้นะ! ' + wordLabel + ' = ' + q.answer, 'bg-amber-400 text-slate-950', 2500);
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

      // 8. Burst Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt;
        pt.vy -= 18 * dt; pt.life -= dt; pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.6));
        if (pt.life <= 0) { this.scene.remove(pt.mesh); this.particles.splice(i, 1); }
      }

      // 9. Dynamic Roblox CTR Chase Camera (Auto-pullback for Portrait Mobile)
      const isNarrow = (this.camera.aspect || 1) < 1.15;
      const baseFov = isNarrow ? 72 : 64;
      const tgtFov = p.blueFireTimer > 0 ? baseFov + 14 : (p.nitroTimer > 0 ? baseFov + 8 : baseFov);
      this.camera.fov += (tgtFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();

      const camYBase = isNarrow ? 7.6 : 5.8;
      const camZBase = isNarrow
        ? (p.blueFireTimer > 0 ? 14.2 : 15.6)
        : (p.blueFireTimer > 0 ? 10.4 : 11.6);
      const shkX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 0.7 : 0;
      const shkY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 0.5 : 0;
      this.camera.position.x += ((p.x * (isNarrow ? 0.65 : 0.8) + shkX) - this.camera.position.x) * Math.min(1, dt * 7.5);
      this.camera.position.y += ((camYBase + p.y * 0.65 + shkY) - this.camera.position.y) * Math.min(1, dt * 7);
      this.camera.position.z = camZBase;
      this.camera.lookAt(p.x * 0.58, 1.5 + p.y * 0.5, -16);

      // 10. HUD Sync
      const pct = Math.min(1, p.dist / TRACK_STUDS);
      document.getElementById('rcHudLap').textContent = (pct >= 0.5 ? 2 : 1) + '/2';
      document.getElementById('rcHudDist').textContent = Math.round(pct * 100) + '%';
      document.getElementById('rcHudCoins').textContent = '💰' + this.coins;
      document.getElementById('rcHudScore').textContent = this.score;
      document.getElementById('rcPlayerBar').style.width = Math.round(pct * 100) + '%';
      const leadAi = Math.max.apply(null, this.aiRacers.map((a) => a.dist));
      document.getElementById('rcRivalBar').style.width = Math.min(100, Math.round((leadAi / TRACK_STUDS) * 100)) + '%';

      const kmh = document.getElementById('rcCtrKmh');
      if (kmh) kmh.textContent = Math.round(p.speed * 1.48) + ' KM/H';

      const pill = document.getElementById('rcHudPhasePill');
      if (pill) {
        if (this.activeGate) { pill.textContent = '🐢 SPLIT-GATE'; pill.className = 'px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px]'; }
        else if (p.blueFireTimer > 0) { pill.textContent = '🔵 BLUE FIRE!'; pill.className = 'px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-[10px] animate-pulse'; }
        else { pill.textContent = this.biome.icon + ' ' + this.biome.name; pill.className = 'px-2 py-0.5 rounded-full bg-indigo-600/80 text-white font-bold text-[10px]'; }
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

      // 11. Finish Line at 5,568 Studs
      if (p.dist >= TRACK_STUDS) {
        const finalRank = this.getPlayerRank();
        const won = finalRank <= 2;
        this.score += (7 - finalRank) * 65;
        const snap = {
          world: this.cfg.world, carId: this.cfg.carId, racerName: this.cfg.racerName,
          score: this.score, coins: this.coins, correctCount: this.correctCount,
          totalAnswered: this.totalAnswered, srsResults: this.srsResults,
          vocabLog: Object.values(this.vocabLog), ctrRank: finalRank
        };
        this.dispose();
        this.host.finishFromCtr3d(won, snap);
      }
    }

    recordVocabLog(q, isCorrect) {
      const key = q.id || q.prompt;
      if (!this.vocabLog[key]) {
        this.vocabLog[key] = { id: key, word: q.word || q.prompt, prompt: q.prompt, ipa: q.ipa || '', answer: q.answer, speakText: q.speakText || '', isMath: Boolean(q.isMath), firstWrong: !isCorrect, solvedOnRematch: false, everCorrect: isCorrect, attempts: 1 };
      } else {
        const rec = this.vocabLog[key]; rec.attempts++;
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
      this.engineAudio.stop();
      if (this.isFullscreen) this.toggleFullscreen();
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }

      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('resize', this._onResize);

      const btnL = document.getElementById('rcBtnLeft');
      const btnR = document.getElementById('rcBtnRight');
      window.removeEventListener('orientationchange', this._onResize);
      if (typeof this._cleanupMobileBtns === 'function') {
        this._cleanupMobileBtns();
        this._cleanupMobileBtns = null;
      }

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
    stop() { if (activeSession) activeSession.dispose(); activeSession = null; },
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
