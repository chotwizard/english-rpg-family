/**
 * blox3d/events/eventBoss3d.js (v13.3 — Colossal 3D Raid Boss Colosseum Engine)
 * High-Detail Dedicated Three.js Cinematic Stage for Blox3D Family World Boss Events:
 *   - 3 Colossal Multi-Part 3D Raid Bosses (Heian Sukuna 4-Arm, Bahamut Eclipse Dragon, Zero-Alpha Titan Kaiju)
 *   - Dynamic 3-Phase Sky Dome, Rotating Runic Altar Floor, 8 Floating Monoliths & 64 Rising Embers
 *   - Boss Shield Dome + 28-Shard Shatter VFX, Boss Ultimate Charge Sphere, Perfect Parry Aegis Deflection
 *   - Equipped Player Pet stands heroically in foreground & fires signature Elemental / Ultimate Finishers
 *   - Smooth Cinematic Camera Choreography (Heroic Low-Angle Sway, Hit-Zoom, Shake) & Clean GPU Auto-Dispose
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Events = B3D.Events || {};

  function disposeObj(obj) {
    if (!obj) return;
    obj.traverse((ch) => {
      if (ch.geometry && typeof ch.geometry.dispose === 'function') ch.geometry.dispose();
      if (ch.material) {
        if (Array.isArray(ch.material)) ch.material.forEach((m) => { if (m && m.map) m.map.dispose(); if (m && m.dispose) m.dispose(); });
        else { if (ch.material.map) ch.material.map.dispose(); if (ch.material.dispose) ch.material.dispose(); }
      }
    });
  }

  function makeCanvasTex(T, w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const tex = new T.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // ==================== PROCEDURAL ATMOSPHERE TEXTURES ====================
  function createPhaseSkyTexture(T, phase) {
    return makeCanvasTex(T, 512, 256, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      if (phase === 1) {
        g.addColorStop(0.0, '#050816');
        g.addColorStop(0.45, '#1e1b4b');
        g.addColorStop(0.68, '#4338ca');
        g.addColorStop(1.0, '#0f172a');
      } else if (phase === 2) {
        g.addColorStop(0.0, '#0c0308');
        g.addColorStop(0.42, '#450a0a');
        g.addColorStop(0.66, '#b91c1c');
        g.addColorStop(1.0, '#1c0509');
      } else {
        g.addColorStop(0.0, '#020108');
        g.addColorStop(0.40, '#2e1065');
        g.addColorStop(0.64, '#9d174d');
        g.addColorStop(1.0, '#09020e');
      }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // Dramatic Eclipse / Blood Moon behind the Boss
      const mx = W * 0.5, my = H * 0.40;
      const haloCol = phase === 1 ? '#38bdf8' : (phase === 2 ? '#ef4444' : '#e879f9');
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 78);
      mg.addColorStop(0.0, '#000000');
      mg.addColorStop(0.28, '#000000');
      mg.addColorStop(0.34, '#ffffff');
      mg.addColorStop(0.50, haloCol);
      mg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 78, 0, Math.PI * 2); ctx.fill();

      // Cosmic stars & storm energy streaks
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 4 === 0 ? haloCol : '#ffffff';
        ctx.fillRect((i * 83) % W, (i * 47) % (H * 0.58), i % 7 === 0 ? 2.4 : 1.3, i % 7 === 0 ? 2.4 : 1.3);
      }
    });
  }

  function createRunicAltarTexture(T) {
    return makeCanvasTex(T, 512, 512, (ctx, W, H) => {
      const cx = W / 2, cy = H / 2;
      ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, H);

      // Stone cracks & volcanic subtle glow
      const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 240);
      bg.addColorStop(0, '#1e293b'); bg.addColorStop(0.65, '#0f172a'); bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Concentric glowing arcane raid rings
      [230, 198, 148, 92].forEach((r, idx) => {
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(56,189,248,0.75)' : 'rgba(250,204,21,0.55)';
        ctx.lineWidth = idx === 0 ? 6 : 3;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      });

      // 12 Arcane Runic Spokes & Diamond Glyphs
      ctx.strokeStyle = 'rgba(192,132,252,0.5)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
        ctx.lineTo(cx + Math.cos(a) * 230, cy + Math.sin(a) * 230);
        ctx.stroke();

        const gx = cx + Math.cos(a + 0.13) * 172, gy = cy + Math.sin(a + 0.13) * 172;
        ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#facc15';
        ctx.beginPath();
        ctx.moveTo(gx, gy - 10); ctx.lineTo(gx + 8, gy); ctx.lineTo(gx, gy + 10); ctx.lineTo(gx - 8, gy);
        ctx.closePath(); ctx.fill();
      }
    });
  }

  // ==================== COLOSSAL 3D RAID BOSS BUILDERS ====================
  function buildHeianSukunaColossus(T) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const kimono = new T.MeshPhongMaterial({ color: 0xf1ebe4, specular: 0xfca5a5, shininess: 35 });
    const darkArmor = new T.MeshPhongMaterial({ color: 0x111116, specular: 0xef4444, shininess: 60 });
    const crimson = new T.MeshPhongMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.45, shininess: 50 });
    const skin = new T.MeshPhongMaterial({ color: 0xf7cdb0, shininess: 24 });
    const hairMat = new T.MeshPhongMaterial({ color: 0xf472b6, emissive: 0xbe185d, emissiveIntensity: 0.3, shininess: 80 });
    const tatMat = new T.MeshBasicMaterial({ color: 0x09090b });
    const eyeRed = new T.MeshBasicMaterial({ color: 0xff1e2d });
    const eyeGold = new T.MeshBasicMaterial({ color: 0xfef08a });
    const glowRed = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88, blending: T.AdditiveBlending });

    // Lower Hakama + Royal Crimson Sash
    const lower = new T.Mesh(new T.CylinderGeometry(1.15, 1.55, 2.2, 12), darkArmor);
    lower.position.y = 1.1; rig.add(lower);
    const obi = new T.Mesh(new T.CylinderGeometry(1.22, 1.18, 0.55, 12), crimson);
    obi.position.y = 2.25; rig.add(obi);

    // Massive Sculpted Heian Torso + Royal Kimono + Shoulder Pauldrons
    const chest = new T.Mesh(new T.CylinderGeometry(1.48, 1.15, 2.2, 12), skin);
    chest.scale.set(1.15, 1, 0.72); chest.position.y = 3.55; rig.add(chest);
    [-0.95, 0.95].forEach((kx) => {
      const kp = new T.Mesh(new T.BoxGeometry(1.15, 2.25, 1.1), kimono); kp.position.set(kx, 3.55, 0.08); rig.add(kp);
      const lap = new T.Mesh(new T.BoxGeometry(0.32, 2.35, 0.38), darkArmor); lap.position.set(kx * 0.46, 3.50, 0.78); lap.rotation.z = kx > 0 ? -0.3 : 0.3; rig.add(lap);
      const pauld = new T.Mesh(new T.ConeGeometry(0.65, 1.2, 5), crimson); pauld.position.set(kx * 1.65, 4.45, 0); pauld.rotation.z = kx > 0 ? -0.6 : 0.6; rig.add(pauld);
    });
    // Cursed Stomach Mouth + Chest Tattoos
    const bellyMouth = new T.Mesh(new T.BoxGeometry(0.95, 0.24, 0.2), new T.MeshBasicMaterial({ color: 0xef4444 }));
    bellyMouth.position.set(0, 2.85, 0.88); rig.add(bellyMouth);

    // 4 Colossal Muscular Tattooed Arms (Upper Pair + Lower Pair!)
    const arms = [];
    const buildArm = (side, yPos, spreadZ) => {
      const a = new T.Group(); a.position.set(side * 1.75, yPos, spreadZ);
      const u = new T.Mesh(new T.CylinderGeometry(0.36, 0.30, 1.55, 8), skin); u.position.set(side * 0.45, -0.4, 0.35); u.rotation.z = side * 0.45; u.rotation.x = -0.5; a.add(u);
      const f = new T.Mesh(new T.CylinderGeometry(0.28, 0.24, 1.45, 8), skin); f.position.set(side * 0.85, -0.95, 1.05); f.rotation.x = -0.85; a.add(f);
      const orb = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), glowRed); orb.position.set(side * 0.92, -1.25, 1.62); a.add(orb);
      rig.add(a); arms.push(a);
    };
    buildArm(-1, 4.3, 0); buildArm(1, 4.3, 0);
    buildArm(-1, 3.25, 0.15); buildArm(1, 3.25, 0.15);

    // Colossal Head with 4 Blazing Red Eyes, Demonic Mask Ridge & Spiky Pink Hair
    const head = new T.Group(); head.position.set(0, 5.35, 0.15);
    const skull = new T.Mesh(new T.SphereGeometry(0.95, 16, 14), skin); skull.scale.set(0.95, 1.08, 0.96); head.add(skull);
    const maskRidge = new T.Mesh(new T.BoxGeometry(0.55, 0.9, 0.35), new T.MeshPhongMaterial({ color: 0xd6cfc7, shininess: 40 }));
    maskRidge.position.set(0.42, 0.1, 0.72); maskRidge.rotation.y = 0.35; head.add(maskRidge);
    [-0.34, 0.34].forEach((ex) => {
      const e1 = new T.Mesh(new T.BoxGeometry(0.32, 0.14, 0.12), eyeRed); e1.position.set(ex, 0.18, 0.88); head.add(e1);
      const e1c = new T.Mesh(new T.BoxGeometry(0.12, 0.11, 0.14), eyeGold); e1c.position.set(ex, 0.18, 0.90); head.add(e1c);
      const e2 = new T.Mesh(new T.BoxGeometry(0.22, 0.09, 0.12), eyeRed); e2.position.set(ex * 1.06, -0.05, 0.90); head.add(e2);
    });
    const noseTat = new T.Mesh(new T.BoxGeometry(0.75, 0.09, 0.1), tatMat); noseTat.position.set(0, 0.06, 0.91); head.add(noseTat);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const spk = new T.Mesh(new T.ConeGeometry(0.32, i % 2 === 0 ? 1.3 : 1.0, 5), hairMat);
      spk.position.set(Math.cos(a) * 0.65, 0.88 + (i % 3) * 0.14, Math.sin(a) * 0.62 - 0.15);
      spk.rotation.set(Math.sin(a) * 0.45 - 0.45, 0, -Math.cos(a) * 0.5); head.add(spk);
    }
    rig.add(head);

    // Floating 3D Malevolent Shrine Pagoda Hovering Behind Sukuna!
    const shrine = new T.Group(); shrine.position.set(0, 3.6, -3.4);
    const roof1 = new T.Mesh(new T.ConeGeometry(3.8, 1.5, 4), crimson); roof1.rotation.y = Math.PI / 4; roof1.position.y = 2.8; shrine.add(roof1);
    const roof2 = new T.Mesh(new T.ConeGeometry(2.7, 1.3, 4), crimson); roof2.rotation.y = Math.PI / 4; roof2.position.y = 4.0; shrine.add(roof2);
    [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]].forEach(([px, pz]) => {
      const pil = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 3.4, 8), darkArmor); pil.position.set(px, 1.1, pz); shrine.add(pil);
    });
    const shrineCore = new T.Mesh(new T.SphereGeometry(1.15, 12, 10), glowRed); shrineCore.position.y = 1.2; shrine.add(shrineCore);
    rig.add(shrine);

    // Orbiting Crimson Slash Rings
    const haloRing = new T.Mesh(new T.TorusGeometry(3.4, 0.12, 8, 32), glowRed);
    haloRing.position.set(0, 3.6, -0.5); rig.add(haloRing);

    root.userData = {
      rig, head, arms, haloRing, shrine, themeHex: 0xef4444,
      animate(dt, t, phase) {
        rig.position.y = 0.25 + Math.sin(t * 2.2) * 0.22;
        haloRing.rotation.z += dt * (phase >= 2 ? 3.5 : 1.4);
        shrine.position.y = 3.5 + Math.sin(t * 1.6) * 0.35;
        arms.forEach((a, idx) => { a.rotation.x = Math.sin(t * (2.5 + phase) + idx) * 0.14; });
      }
    };
    return root;
  }

  function buildBahamutEclipseDragon(T) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const obsMat = new T.MeshPhongMaterial({ color: 0x111827, specular: 0xc084fc, shininess: 95 });
    const plateMat = new T.MeshPhongMaterial({ color: 0x312e81, specular: 0xfacc15, shininess: 85 });
    const coreMat = new T.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.92, blending: T.AdditiveBlending });
    const goldMat = new T.MeshPhongMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.45, shininess: 120 });
    const wingMem = new T.MeshBasicMaterial({ color: 0x7e22ce, transparent: true, opacity: 0.72, side: T.DoubleSide, blending: T.AdditiveBlending });

    // Massive Armored Dragon Torso + Glowing Eclipse Chest Reactor
    const body = new T.Mesh(new T.CylinderGeometry(1.4, 1.1, 3.4, 10), obsMat);
    body.position.set(0, 2.8, 0); body.rotation.x = 0.22; rig.add(body);
    const chestCore = new T.Mesh(new T.OctahedronGeometry(0.95, 1), coreMat);
    chestCore.position.set(0, 3.2, 1.15); rig.add(chestCore);

    // Sweeping Neck & Horned Dragon Skull
    const neck = new T.Mesh(new T.CylinderGeometry(0.68, 0.95, 2.2, 10), plateMat);
    neck.position.set(0, 4.9, 0.75); neck.rotation.x = 0.35; rig.add(neck);
    const head = new T.Group(); head.position.set(0, 6.0, 1.45);
    head.add(new T.Mesh(new T.BoxGeometry(1.5, 1.15, 2.2), obsMat));
    const jaw = new T.Mesh(new T.BoxGeometry(1.2, 0.4, 1.85), plateMat); jaw.position.set(0, -0.62, 0.25); head.add(jaw);
    [-0.58, 0.58].forEach((hx) => {
      const h = new T.Mesh(new T.ConeGeometry(0.22, 1.8, 6), goldMat); h.position.set(hx, 0.95, -0.65); h.rotation.set(-0.65, 0, hx > 0 ? -0.35 : 0.35); head.add(h);
      const eye = new T.Mesh(new T.BoxGeometry(0.34, 0.18, 0.16), new T.MeshBasicMaterial({ color: 0xfde047 })); eye.position.set(hx * 1.15, 0.18, 0.95); head.add(eye);
    });
    rig.add(head);

    // Colossal Articulated Dragon Wings (Left & Right!)
    const makeWing = (side) => {
      const w = new T.Group(); w.position.set(side * 1.3, 4.1, -0.3);
      const spar1 = new T.Mesh(new T.BoxGeometry(4.2, 0.28, 0.32), obsMat); spar1.position.set(side * 2.1, 0.5, -0.2); spar1.rotation.z = side * 0.22; w.add(spar1);
      const spar2 = new T.Mesh(new T.BoxGeometry(3.4, 0.22, 0.25), goldMat); spar2.position.set(side * 5.2, 0.1, -0.5); spar2.rotation.z = side * -0.28; w.add(spar2);
      const mem1 = new T.Mesh(new T.PlaneGeometry(4.2, 2.6), wingMem); mem1.position.set(side * 2.2, -0.55, -0.35); w.add(mem1);
      const mem2 = new T.Mesh(new T.PlaneGeometry(3.2, 2.2), wingMem); mem2.position.set(side * 5.1, -0.95, -0.65); w.add(mem2);
      rig.add(w); return w;
    };
    const wingL = makeWing(-1), wingR = makeWing(1);

    // Giant Black Eclipse Sun Halo Behind Wings!
    const eclipseHalo = new T.Group(); eclipseHalo.position.set(0, 4.6, -2.5);
    eclipseHalo.add(new T.Mesh(new T.SphereGeometry(2.1, 18, 14), new T.MeshBasicMaterial({ color: 0x000000 })));
    const ring1 = new T.Mesh(new T.TorusGeometry(2.6, 0.16, 8, 32), coreMat);
    const ring2 = new T.Mesh(new T.TorusGeometry(3.3, 0.10, 8, 32), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, blending: T.AdditiveBlending }));
    eclipseHalo.add(ring1, ring2);
    rig.add(eclipseHalo);

    // Massive Spiked Tail
    const tail = new T.Mesh(new T.ConeGeometry(0.8, 4.8, 7), obsMat);
    tail.rotation.x = -Math.PI / 2 - 0.2; tail.position.set(0, 1.3, -2.6); rig.add(tail);

    root.userData = {
      rig, head, wingL, wingR, eclipseHalo, ring1, ring2, chestCore, themeHex: 0xa855f7,
      animate(dt, t, phase) {
        const flSpd = phase >= 2 ? 4.4 : 2.6;
        rig.position.y = 0.6 + Math.sin(t * flSpd) * 0.38;
        const fl = Math.sin(t * flSpd) * 0.42;
        wingL.rotation.z = fl; wingR.rotation.z = -fl;
        ring1.rotation.z += dt * 2.4; ring2.rotation.z -= dt * 1.9;
        chestCore.rotation.y += dt * 3.0;
        chestCore.scale.setScalar(0.95 + Math.sin(t * 7) * 0.14);
      }
    };
    return root;
  }

  function buildTitanKaijuColossus(T) {
    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const hideMat = new T.MeshPhongMaterial({ color: 0x1e293b, specular: 0x38bdf8, shininess: 48 });
    const bellyMat = new T.MeshPhongMaterial({ color: 0x334155, shininess: 35 });
    const finMat = new T.MeshPhongMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.95, shininess: 120 });
    const coreMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95, blending: T.AdditiveBlending });

    // Towering Armored Legs + Kaiju Body
    [-1.15, 1.15].forEach((lx) => {
      const leg = new T.Mesh(new T.CylinderGeometry(0.68, 0.85, 2.2, 8), hideMat); leg.position.set(lx, 1.1, 0); rig.add(leg);
    });
    const torso = new T.Mesh(new T.CylinderGeometry(1.5, 1.85, 3.6, 10), hideMat);
    torso.position.set(0, 3.4, -0.1); torso.rotation.x = 0.16; rig.add(torso);
    const chestPlate = new T.Mesh(new T.BoxGeometry(2.1, 2.6, 0.7), bellyMat); chestPlate.position.set(0, 3.3, 1.28); rig.add(chestPlate);
    const reactor = new T.Mesh(new T.OctahedronGeometry(0.75, 1), coreMat); reactor.position.set(0, 3.6, 1.65); rig.add(reactor);

    // Roaring Kaiju Head + Glowing Atomic Mouth
    const head = new T.Group(); head.position.set(0, 5.75, 0.95);
    head.add(new T.Mesh(new T.BoxGeometry(1.75, 1.25, 2.1), hideMat));
    const jaw = new T.Mesh(new T.BoxGeometry(1.5, 0.45, 1.75), hideMat); jaw.position.set(0, -0.75, 0.25); jaw.rotation.x = 0.28; head.add(jaw);
    const throat = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), coreMat); throat.position.set(0, -0.35, 0.72); head.add(throat);
    [-0.65, 0.65].forEach((ex) => { const eye = new T.Mesh(new T.BoxGeometry(0.32, 0.2, 0.18), coreMat); eye.position.set(ex, 0.24, 0.98); head.add(eye); });
    rig.add(head);

    // 9 Jagged Glowing Atomic Dorsal Spines!
    const fins = [];
    for (let i = 0; i < 9; i++) {
      const h = (i >= 2 && i <= 5) ? 2.1 : 1.35;
      const fin = new T.Mesh(new T.ConeGeometry(0.45, h, 4), finMat);
      fin.position.set(0, 5.4 - i * 0.48, -1.25 - i * 0.42);
      fin.rotation.x = -0.68; rig.add(fin); fins.push(fin);
    }

    // Thick Armored Kaiju Arms + Tail
    [-1.75, 1.75].forEach((ax) => {
      const arm = new T.Mesh(new T.BoxGeometry(0.68, 1.65, 0.85), hideMat); arm.position.set(ax, 3.8, 0.95); arm.rotation.x = -0.75; rig.add(arm);
    });
    const tail = new T.Mesh(new T.ConeGeometry(1.05, 5.2, 6), hideMat); tail.rotation.x = -Math.PI / 2 - 0.15; tail.position.set(0, 1.4, -3.2); rig.add(tail);

    const plasmaRing = new T.Mesh(new T.TorusGeometry(3.2, 0.14, 8, 28), coreMat);
    plasmaRing.rotation.x = Math.PI / 2; plasmaRing.position.y = 2.6; rig.add(plasmaRing);

    root.userData = {
      rig, head, fins, finMat, coreMat, reactor, plasmaRing, themeHex: 0x38bdf8,
      animate(dt, t, phase) {
        rig.position.y = Math.abs(Math.sin(t * 1.9)) * 0.18;
        plasmaRing.rotation.z += dt * (phase >= 2 ? 4.5 : 1.8);
        reactor.rotation.y += dt * 4;
        const pCol = phase === 3 ? 0xef4444 : (phase === 2 ? 0xf97316 : 0x38bdf8);
        finMat.emissive.setHex(pCol);
        coreMat.color.setHex(pCol);
        fins.forEach((f, idx) => { f.scale.y = 0.92 + Math.sin(t * 7 + idx) * 0.14; });
      }
    };
    return root;
  }

  // ==================== MAIN COLOSSAL 3D RAID STAGE CONTROLLER ====================
  class RaidBossStage3D {
    constructor(mountEl, bossId, equippedPet) {
      const T = window.THREE;
      this.T = T;
      this.mountEl = mountEl;
      this.bossId = bossId || 'sukuna_raid';
      this.phase = 1;
      this.disposed = false;
      this.elapsed = 0;
      this.lastTs = performance.now();
      this.rafId = null;

      this.bossRecoil = 0;
      this.petRecoil = 0;
      this.camShake = 0;
      this.camZoom = 0;
      this.flashTimer = 0;
      this.activeFx = [];
      this.isCharging = false;
      this.bossCollapsed = false;

      const W = Math.max(300, mountEl.clientWidth || 720);
      const H = Math.max(220, mountEl.clientHeight || 360);

      this.scene = new T.Scene();
      this.scene.fog = new T.FogExp2(0x1e1b4b, 0.015);

      this.camera = new T.PerspectiveCamera(54, W / H, 0.2, 220);
      this.camera.position.set(-2.5, 4.4, 15.2);

      this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));
      this.renderer.setSize(W, H, false);
      this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
      mountEl.innerHTML = '';
      mountEl.appendChild(this.renderer.domElement);

      // 1. Lighting Rig
      this.hemi = new T.HemisphereLight(0xc7d2fe, 0x1e1b4b, 0.95);
      this.scene.add(this.hemi);
      this.rimLight = new T.DirectionalLight(0xfffbeb, 1.25);
      this.rimLight.position.set(16, 26, 14);
      this.scene.add(this.rimLight);
      this.bossLight = new T.PointLight(0xef4444, 2.6, 28);
      this.bossLight.position.set(2.5, 5.5, -3.5);
      this.scene.add(this.bossLight);
      this.impactLight = new T.PointLight(0xffffff, 0, 32);
      this.impactLight.position.set(0, 4.5, 1.0);
      this.scene.add(this.impactLight);

      // 2. Dynamic 3-Phase Sky Dome
      this.skyTexes = [1, 2, 3].map((p) => createPhaseSkyTexture(T, p));
      this.skyMat = new T.MeshBasicMaterial({ map: this.skyTexes[0], side: T.BackSide, fog: false });
      this.skyDome = new T.Mesh(new T.SphereGeometry(95, 20, 14), this.skyMat);
      this.scene.add(this.skyDome);

      // 3. Ancient Runic Battle Altar + Floating Obsidian Monoliths
      this.altarTex = createRunicAltarTexture(T);
      const altar = new T.Mesh(
        new T.CylinderGeometry(16.5, 18.2, 1.4, 28),
        new T.MeshPhongMaterial({ map: this.altarTex, specular: 0x38bdf8, shininess: 40 })
      );
      altar.position.y = -0.7;
      this.scene.add(altar);

      this.runeRing = new T.Mesh(
        new T.RingGeometry(6.8, 7.6, 36),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, side: T.DoubleSide, blending: T.AdditiveBlending })
      );
      this.runeRing.rotation.x = -Math.PI / 2; this.runeRing.position.y = 0.06;
      this.scene.add(this.runeRing);

      // 8 Floating Obsidian Monolith Pillars with Glowing Elemental Crystals
      this.monoliths = [];
      const monoMat = new T.MeshPhongMaterial({ color: 0x0f172a, specular: 0x64748b, shininess: 50 });
      this.crysMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        const mg = new T.Group();
        const pil = new T.Mesh(new T.BoxGeometry(1.5, 7.5 + (i % 3) * 2.2, 1.5), monoMat);
        pil.position.y = 3.5; mg.add(pil);
        const cry = new T.Mesh(new T.OctahedronGeometry(0.75, 0), this.crysMat);
        cry.position.y = 8.4 + (i % 3) * 2.2; mg.add(cry);
        mg.position.set(Math.cos(a) * 18.5, 0, Math.sin(a) * 18.5 - 2);
        this.scene.add(mg);
        this.monoliths.push({ grp: mg, cry, phase: i * 0.85 });
      }

      // 4. 64 Rising Volcanic Embers / Cosmic Particles
      this.embers = [];
      const emGeo = new T.OctahedronGeometry(0.14, 0);
      this.emberMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82, blending: T.AdditiveBlending });
      for (let e = 0; e < 64; e++) {
        const m = new T.Mesh(emGeo, this.emberMat);
        const x = (Math.random() - 0.5) * 28, z = (Math.random() - 0.5) * 24 - 2;
        m.position.set(x, Math.random() * 14, z);
        this.scene.add(m);
        this.embers.push({ mesh: m, spd: 1.6 + Math.random() * 2.6, drift: Math.random() * 6 });
      }

      // 5. Colossal Raid Boss Mesh (Center-Back Right, Towering!)
      if (this.bossId === 'void_dragon') this.bossMesh = buildBahamutEclipseDragon(T);
      else if (this.bossId === 'titan_kaiju') this.bossMesh = buildTitanKaijuColossus(T);
      else this.bossMesh = buildHeianSukunaColossus(T);

      this.bossBasePos = new T.Vector3(1.5, 0.1, -4.2);
      this.bossMesh.position.copy(this.bossBasePos);
      this.bossMesh.rotation.y = -0.26;
      this.scene.add(this.bossMesh);

      // Boss Hexagonal Energy Shield Dome
      this.shieldMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.44, wireframe: true, blending: T.AdditiveBlending });
      this.shieldDome = new T.Mesh(new T.IcosahedronGeometry(4.4, 2), this.shieldMat);
      this.shieldDome.position.set(1.5, 3.6, -4.2);
      this.shieldDome.visible = false;
      this.scene.add(this.shieldDome);

      // Boss Charge-Up Ultimate Sphere
      this.chargeMat = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });
      this.chargeOrb = new T.Mesh(new T.SphereGeometry(1.5, 16, 12), this.chargeMat);
      this.chargeOrb.position.set(1.1, 3.8, -1.5);
      this.chargeOrb.visible = false;
      this.scene.add(this.chargeOrb);

      // 6. Player's Equipped 3D Companion Pet (Foreground-Left, Facing Boss Heroically!)
      const PMod = B3D.Pets && B3D.Pets.Models;
      if (PMod && equippedPet) {
        this.petMesh = PMod.buildAdvancedPet3D(equippedPet);
      } else {
        this.petMesh = new T.Group();
      }
      this.petBasePos = new T.Vector3(-2.7, 0.1, 4.2);
      this.petMesh.position.copy(this.petBasePos);
      this.petMesh.rotation.y = 2.52; // Faces straight toward the Boss!
      this.scene.add(this.petMesh);

      // Golden Perfect-Parry Aegis Shield around Player Pet
      this.parryMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0, side: T.DoubleSide, blending: T.AdditiveBlending });
      this.parryShield = new T.Mesh(new T.SphereGeometry(2.4, 16, 12), this.parryMat);
      this.parryShield.position.copy(this.petBasePos).add(new T.Vector3(0, 1.5, 0));
      this.scene.add(this.parryShield);

      this.setPhase(1);
      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', this._onResize);
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(mountEl);
      }
      setTimeout(() => this.resize(), 60);
      setTimeout(() => this.resize(), 260);
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }

    resize() {
      if (this.disposed || !this.mountEl || !this.renderer) return;
      const w = Math.max(260, this.mountEl.clientWidth || 720);
      const h = Math.max(200, this.mountEl.clientHeight || 360);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    setPhase(phaseNum) {
      this.phase = Math.max(1, Math.min(3, phaseNum || 1));
      const idx = this.phase - 1;
      this.skyMat.map = this.skyTexes[idx];
      this.skyMat.needsUpdate = true;

      const pal = [
        { fog: 0x1e1b4b, light: 0x38bdf8, cry: 0x38bdf8 },
        { fog: 0x450a0a, light: 0xef4444, cry: 0xf97316 },
        { fog: 0x2e1065, light: 0xe879f9, cry: 0xf43f5e }
      ][idx];

      this.scene.fog.color.setHex(pal.fog);
      this.bossLight.color.setHex(pal.light);
      this.bossLight.intensity = 2.4 + idx * 1.1;
      this.crysMat.color.setHex(pal.cry);
      this.emberMat.color.setHex(pal.cry);
      this.runeRing.material.color.setHex(pal.cry);

      if (this.phase > 1) {
        this.camShake = 0.55;
        this.flashTimer = 0.5;
        this.impactLight.color.setHex(pal.light);
        this.spawnBurst(this.bossBasePos.clone().add(new this.T.Vector3(0, 3.5, 0)), pal.light, 0xffffff, 2.2);
      }
    }

    setShield(active) {
      if (this.shieldDome) this.shieldDome.visible = Boolean(active);
    }

    shatterShield() {
      this.setShield(false);
      this.camShake = 0.65;
      this.flashTimer = 0.55;
      this.impactLight.color.setHex(0x38bdf8);
      this.spawnBurst(this.bossBasePos.clone().add(new this.T.Vector3(0, 3.6, 0)), 0x38bdf8, 0xffffff, 2.6);
    }

    setBossCharging(active) {
      this.isCharging = Boolean(active);
      if (this.chargeOrb) this.chargeOrb.visible = this.isCharging;
    }

    spawnBurst(pos, col1, col2, scaleMult) {
      const T = this.T, s = scaleMult || 1.2;
      const grp = new T.Group(); grp.position.copy(pos);

      const ringMat = new T.MeshBasicMaterial({ color: col1, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending });
      const ring = new T.Mesh(new T.RingGeometry(0.6, 1.5, 28), ringMat); ring.rotation.x = -Math.PI / 2; grp.add(ring);

      const coreMat = new T.MeshBasicMaterial({ color: col2 || 0xffffff, transparent: true, opacity: 0.92, blending: T.AdditiveBlending });
      const core = new T.Mesh(new T.SphereGeometry(1.1 * s, 12, 10), coreMat); grp.add(core);

      const shards = [], geo = new T.OctahedronGeometry(0.32 * s, 0);
      for (let i = 0; i < 24; i++) {
        const sm = new T.MeshBasicMaterial({ color: i % 2 === 0 ? col1 : (col2 || 0xffffff), transparent: true, opacity: 1, blending: T.AdditiveBlending });
        const m = new T.Mesh(geo, sm); grp.add(m);
        const a = (i / 24) * Math.PI * 2 + Math.random() * 0.3, spd = (6 + Math.random() * 8) * s;
        shards.push({ m, vx: Math.cos(a) * spd, vy: (2 + Math.random() * 8) * s, vz: Math.sin(a) * spd });
      }
      this.scene.add(grp);
      let age = 0, dur = 0.82;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          age += dt; const p = Math.min(1, age / dur);
          ring.scale.setScalar((0.7 + p * 5.2) * s); ringMat.opacity = Math.max(0, 0.95 * (1 - p));
          core.scale.setScalar((1 + p * 2.4) * s); coreMat.opacity = Math.max(0, 0.9 * (1 - p * 1.25));
          shards.forEach((sh) => {
            sh.m.position.x += sh.vx * dt; sh.m.position.y += sh.vy * dt; sh.m.position.z += sh.vz * dt;
            sh.vy -= 14 * dt; sh.m.rotation.x += dt * 9; sh.m.scale.setScalar(Math.max(0.01, 1 - p)); sh.m.material.opacity = Math.max(0, 1 - p);
          });
          return age < dur;
        }
      });
    }

    playPlayerAttack(kind, speciesId) {
      const T = this.T;
      if (B3D.Pets && B3D.Pets.Models && this.petMesh) B3D.Pets.Models.triggerAttackAnim(this.petMesh);

      const isUlt = kind === 'pet_ult';
      const isCrit = kind === 'voice_crit' || isUlt || kind === 'parry_counter';
      const start = this.petBasePos.clone().add(new T.Vector3(0.4, 2.0, -0.4));
      const target = this.bossBasePos.clone().add(new T.Vector3(0, 3.6, 0.8));

      let col1 = 0x38bdf8, col2 = 0xfef08a;
      if (speciesId === 'gojo_satoru') { col1 = isUlt ? 0xa855f7 : 0x38bdf8; col2 = 0xffffff; }
      else if (speciesId === 'sukuna_king') { col1 = 0xef4444; col2 = 0xf97316; }
      else if (kind === 'parry_counter') { col1 = 0xfacc15; col2 = 0xffffff; }
      else if (isCrit) { col1 = 0xf472b6; col2 = 0xfef08a; }

      const grp = new T.Group();
      const sc = isUlt ? 1.85 : (isCrit ? 1.35 : 0.95);
      grp.add(new T.Mesh(new T.SphereGeometry(0.72 * sc, 14, 12), new T.MeshBasicMaterial({ color: col2 })));
      const shell = new T.Mesh(new T.SphereGeometry(1.12 * sc, 14, 12), new T.MeshBasicMaterial({ color: col1, transparent: true, opacity: 0.8, blending: T.AdditiveBlending }));
      const r1 = new T.Mesh(new T.TorusGeometry(1.35 * sc, 0.14 * sc, 8, 22), new T.MeshBasicMaterial({ color: col1, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }));
      grp.add(shell, r1);
      grp.position.copy(start);
      this.scene.add(grp);

      if (isUlt) this.camZoom = 1.0;

      let prog = 0;
      const spd = isUlt ? 1.85 : 2.75;
      const self = this;
      this.activeFx.push({
        obj: grp,
        update(dt) {
          prog += dt * spd;
          const cl = Math.min(1, prog);
          grp.position.lerpVectors(start, target, cl);
          grp.position.y += Math.sin(cl * Math.PI) * (isUlt ? 2.4 : 1.1);
          r1.rotation.x += dt * 12; r1.rotation.y += dt * 10;
          if (prog >= 1) {
            self.bossRecoil = isUlt ? 1.25 : 0.95;
            self.camShake = isUlt ? 0.72 : (isCrit ? 0.45 : 0.25);
            self.flashTimer = isUlt ? 0.55 : 0.32;
            self.impactLight.color.setHex(col1);
            self.spawnBurst(target, col1, col2, isUlt ? 2.6 : (isCrit ? 1.75 : 1.25));
            if (isUlt) {
              // Extra Orbital Sky Pillar on Pet Ultimate!
              const pilMat = new T.MeshBasicMaterial({ color: col1, transparent: true, opacity: 0.85, side: T.DoubleSide, blending: T.AdditiveBlending });
              const pil = new T.Mesh(new T.CylinderGeometry(2.6, 3.6, 26, 16, 1, true), pilMat);
              pil.position.set(target.x, 12, target.z);
              self.scene.add(pil);
              let pa = 0;
              self.activeFx.push({
                obj: pil,
                update(pdt) { pa += pdt; const pp = Math.min(1, pa / 0.85); pil.rotation.y += pdt * 7; pil.scale.set(1.2 - pp * 0.7, 1, 1.2 - pp * 0.7); pilMat.opacity = Math.max(0, 0.85 * (1 - pp)); return pa < 0.85; }
              });
            }
            return false;
          }
          return true;
        }
      });
    }

    playBossAttack(parried) {
      const T = this.T;
      this.setBossCharging(false);
      const start = this.bossBasePos.clone().add(new T.Vector3(-0.5, 3.8, 1.4));
      const target = this.petBasePos.clone().add(new T.Vector3(0, 1.6, 0));
      const col = this.bossMesh && this.bossMesh.userData.themeHex ? this.bossMesh.userData.themeHex : 0xef4444;

      const orb = new T.Mesh(
        new T.SphereGeometry(1.35, 14, 12),
        new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, blending: T.AdditiveBlending })
      );
      orb.position.copy(start);
      this.scene.add(orb);

      let prog = 0;
      const self = this;
      this.activeFx.push({
        obj: orb,
        update(dt) {
          prog += dt * 2.5;
          const cl = Math.min(1, prog);
          orb.position.lerpVectors(start, target, cl);
          orb.scale.setScalar(1 + Math.sin(prog * 22) * 0.15);
          if (prog >= 1) {
            if (parried) {
              self.parryMat.opacity = 0.85;
              self.spawnBurst(target, 0xfacc15, 0xffffff, 1.8);
              self.playPlayerAttack('parry_counter', 'parry');
            } else {
              self.petRecoil = 1.0;
              self.camShake = 0.55;
              self.flashTimer = 0.45;
              self.impactLight.color.setHex(0xef4444);
              self.spawnBurst(target, 0xef4444, 0xf97316, 1.65);
            }
            return false;
          }
          return true;
        }
      });
    }

    playVictoryCollapse() {
      this.bossCollapsed = true;
      this.setShield(false);
      this.setBossCharging(false);
      const center = this.bossBasePos.clone().add(new this.T.Vector3(0, 3.6, 0));
      [0, 260, 540, 820, 1120].forEach((delay, idx) => {
        setTimeout(() => {
          if (this.disposed) return;
          const jitter = new this.T.Vector3((Math.random() - 0.5) * 3.2, (Math.random() - 0.5) * 2.8, (Math.random() - 0.5) * 2.0);
          this.spawnBurst(center.clone().add(jitter), idx % 2 === 0 ? 0xfacc15 : 0x38bdf8, 0xffffff, 2.2);
          this.camShake = 0.55;
          this.flashTimer = 0.4;
          this.impactLight.color.setHex(0xfacc15);
        }, delay);
      });
    }

    projectWorldPoint(vec3) {
      if (!this.camera || !this.mountEl) return { x: 200, y: 120 };
      const v = vec3.clone().project(this.camera);
      const W = this.mountEl.clientWidth || 600, H = this.mountEl.clientHeight || 340;
      return {
        x: Math.max(60, Math.min(W - 60, (v.x * 0.5 + 0.5) * W)),
        y: Math.max(65, Math.min(H - 65, (-v.y * 0.5 + 0.5) * H))
      };
    }

    getBossScreenPt() { return this.projectWorldPoint(this.bossBasePos.clone().add(new this.T.Vector3(0, 5.2, 0))); }
    getPetScreenPt()  { return this.projectWorldPoint(this.petBasePos.clone().add(new this.T.Vector3(0, 2.8, 0))); }

    loop(ts) {
      if (this.disposed) return;
      const dt = Math.min(0.05, Math.max(0.005, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.elapsed += dt;
      const t = this.elapsed;

      // Animate Environment
      this.skyDome.rotation.y += dt * (this.phase >= 2 ? 0.08 : 0.03);
      this.runeRing.rotation.z += dt * (0.6 + this.phase * 0.4);
      this.monoliths.forEach((m) => {
        m.grp.position.y = Math.sin(t * 1.4 + m.phase) * 0.45;
        m.cry.rotation.y += dt * 2.4;
      });
      this.embers.forEach((e) => {
        e.mesh.position.y += dt * e.spd * (this.phase >= 2 ? 1.5 : 1.0);
        e.mesh.position.x += Math.sin(t * 2 + e.drift) * dt * 0.8;
        if (e.mesh.position.y > 14) e.mesh.position.y = 0.2;
      });

      // Animate Colossal Boss + Recoil / Collapse
      if (this.bossMesh) {
        if (this.bossMesh.userData.animate) this.bossMesh.userData.animate(dt, t, this.phase);
        if (this.bossCollapsed) {
          this.bossMesh.position.y = Math.max(-7.5, this.bossMesh.position.y - dt * 3.8);
          this.bossMesh.rotation.z += dt * 0.4;
        } else if (this.bossRecoil > 0) {
          this.bossRecoil = Math.max(0, this.bossRecoil - dt * 2.6);
          const kb = Math.sin(this.bossRecoil * Math.PI);
          this.bossMesh.position.set(this.bossBasePos.x + kb * 0.7, this.bossBasePos.y, this.bossBasePos.z - kb * 1.4);
        } else {
          this.bossMesh.position.copy(this.bossBasePos);
        }
      }

      if (this.shieldDome && this.shieldDome.visible) {
        this.shieldDome.rotation.y += dt * 1.2;
        this.shieldDome.rotation.x += dt * 0.4;
        this.shieldMat.opacity = 0.32 + Math.sin(t * 6) * 0.14;
      }

      if (this.chargeOrb && this.chargeOrb.visible) {
        this.chargeOrb.scale.setScalar(1.0 + Math.sin(t * 16) * 0.25);
        this.chargeOrb.rotation.y += dt * 6;
      }

      if (this.parryMat.opacity > 0) {
        this.parryMat.opacity = Math.max(0, this.parryMat.opacity - dt * 1.6);
        this.parryShield.rotation.y += dt * 5;
      }

      // Animate Foreground Player Companion Pet
      if (this.petMesh && B3D.Pets && B3D.Pets.Models) {
        B3D.Pets.Models.animate(this.petMesh, this.petMesh.userData.canFly ? 'fly' : 'idle', dt, t);
        if (this.petRecoil > 0) {
          this.petRecoil = Math.max(0, this.petRecoil - dt * 2.8);
          this.petMesh.position.x = this.petBasePos.x - Math.sin(this.petRecoil * Math.PI) * 1.2;
        } else {
          this.petMesh.position.x = this.petBasePos.x;
        }
      }

      // Dynamic Impact Flash Light
      if (this.flashTimer > 0) {
        this.flashTimer = Math.max(0, this.flashTimer - dt);
        this.impactLight.intensity = (this.flashTimer / 0.55) * 7.5;
      } else {
        this.impactLight.intensity = 0;
      }

      // Update Active 3D FX
      for (let i = this.activeFx.length - 1; i >= 0; i--) {
        if (!this.activeFx[i].update(dt)) {
          this.scene.remove(this.activeFx[i].obj);
          disposeObj(this.activeFx[i].obj);
          this.activeFx.splice(i, 1);
        }
      }

      // Cinematic Low-Angle Raid Camera (Heroic sway + Zoom + Shake!)
      if (this.camZoom > 0) this.camZoom = Math.max(0, this.camZoom - dt * 1.3);
      if (this.camShake > 0) this.camShake = Math.max(0, this.camShake - dt * 1.8);
      const sx = this.camShake > 0 ? (Math.random() - 0.5) * this.camShake * 1.1 : 0;
      const sy = this.camShake > 0 ? (Math.random() - 0.5) * this.camShake * 0.85 : 0;

      const asp = this.camera.aspect || 1;
      const isNarrow = asp < 1.05;
      const baseZ = asp < 0.78 ? 19.5 : (isNarrow ? 16.4 : 13.8);
      const camX = (isNarrow ? -1.4 : -2.0) + Math.sin(t * 0.45) * (isNarrow ? 0.85 : 1.25) + sx;
      const camY = (isNarrow ? 4.4 : 3.9) + Math.cos(t * 0.65) * 0.24 + sy;
      const camZ = baseZ - this.camZoom * 2.4;

      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(0.1, 2.95, -1.8);

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame((n) => this.loop(n));
    }

    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('orientationchange', this._onResize);
      if (this._ro) { try { this._ro.disconnect(); } catch (e) {} this._ro = null; }
      try {
        if (this.scene) disposeObj(this.scene);
        if (this.skyTexes) this.skyTexes.forEach((tx) => tx && tx.dispose());
        if (this.altarTex) this.altarTex.dispose();
        if (this.renderer) this.renderer.dispose();
      } catch (e) {}
      if (this.mountEl) this.mountEl.innerHTML = '';
    }
  }

  B3D.Events.RaidBossStage3D = RaidBossStage3D;
})();
