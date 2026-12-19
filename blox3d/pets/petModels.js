/**
 * blox3d/pets/petModels.js (v12.0 — 28 Species Bespoke 3D Models)
 * Archetypes: canine, feline, aquatic, dino, avian, equine, dragon,
 *             + sorcerer (Gojo Satoru), kaiju (Godzilla 2026),
 *             + turtle (Isobu), ape (Son Goku), slug (Saiken), beetle (Chomei), ox (Gyuki)
 *             + Dynamic Multi-Tail Generator (1 to 9 tails, flame/tentacle/shell/wing6)
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  function hexToRgb(hex) {
    const n = Number(hex) || 0;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbStr(c, a) {
    return a !== undefined
      ? 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')'
      : 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
  }

  function createPetPatternTexture(pattern, primaryHex, secondaryHex, accentHex, shiny) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const c1 = hexToRgb(primaryHex), c2 = hexToRgb(secondaryHex), c3 = hexToRgb(accentHex);

    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, rgbStr(c1));
    bg.addColorStop(1, 'rgb(' + Math.max(0, c1.r - 22) + ',' + Math.max(0, c1.g - 22) + ',' + Math.max(0, c1.b - 22) + ')');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);

    if (pattern === 'scales') {
      ctx.strokeStyle = rgbStr(c2, 0.58); ctx.lineWidth = 3;
      for (let r = 0; r < 6; r++) for (let col = -1; col < 5; col++) {
        ctx.beginPath(); ctx.arc(col * 32 + (r % 2) * 16, r * 24, 15, 0, Math.PI); ctx.stroke();
      }
    } else if (pattern === 'stripes') {
      ctx.fillStyle = rgbStr(c3, 0.55);
      for (let y = 12; y < 128; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y - 10); ctx.lineTo(128, y + 4); ctx.lineTo(0, y + 14); ctx.fill();
      }
    } else if (pattern === 'flames') {
      ctx.fillStyle = rgbStr(c2, 0.72);
      for (let i = 0; i < 6; i++) { const fx = i * 24 + 8; ctx.beginPath(); ctx.moveTo(fx - 12, 128); ctx.quadraticCurveTo(fx, 68 - (i % 2) * 18, fx + 12, 128); ctx.fill(); }
    } else if (pattern === 'lightning') {
      ctx.strokeStyle = rgbStr(c3, 0.88); ctx.lineWidth = 5;
      [28, 92].forEach((x0) => { ctx.beginPath(); ctx.moveTo(x0, 8); ctx.lineTo(x0 - 14, 48); ctx.lineTo(x0 + 10, 56); ctx.lineTo(x0 - 10, 118); ctx.stroke(); });
    } else if (pattern === 'waves') {
      ctx.strokeStyle = rgbStr(c2, 0.65); ctx.lineWidth = 5;
      for (let y = 20; y < 128; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(32, y - 14, 64, y); ctx.quadraticCurveTo(96, y + 14, 128, y); ctx.stroke(); }
    } else if (pattern === 'leaves') {
      ctx.fillStyle = rgbStr(c2, 0.65);
      [[28, 30, 0.4], [94, 44, -0.5], [46, 92, -0.3]].forEach(([x, y, rot]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    } else if (pattern === 'frost') {
      ctx.strokeStyle = rgbStr(c2, 0.78); ctx.lineWidth = 3;
      [[34, 34], [94, 86]].forEach(([cx, cy]) => { for (let a = 0; a < 3; a++) { const ang = (a * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * 16, cy - Math.sin(ang) * 16); ctx.lineTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16); ctx.stroke(); } });
    } else if (pattern === 'stars') {
      ctx.fillStyle = rgbStr(c3, 0.85);
      [[26, 26, 8], [94, 38, 10], [56, 78, 9], [104, 104, 7]].forEach(([sx, sy, sr]) => { ctx.beginPath(); ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35); ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35); ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35); ctx.fill(); });
    } else if (pattern === 'runes') {
      ctx.strokeStyle = rgbStr(c3, 0.85); ctx.lineWidth = 3.5;
      [[32, 42], [92, 84]].forEach(([rx, ry]) => { ctx.strokeRect(rx - 14, ry - 14, 28, 28); ctx.beginPath(); ctx.moveTo(rx, ry - 20); ctx.lineTo(rx, ry + 20); ctx.stroke(); });
    } else if (pattern === 'galaxy') {
      const neb = ctx.createRadialGradient(64, 64, 8, 64, 64, 72);
      neb.addColorStop(0, rgbStr(c3, 0.72)); neb.addColorStop(0.55, rgbStr(c1, 0.55)); neb.addColorStop(1, rgbStr(c2, 0.92));
      ctx.fillStyle = neb; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 22; i++) ctx.fillRect((i * 37) % 124, (i * 53) % 124, 2.5, 2.5);
    } else if (pattern === 'rainbow') {
      const rb = ctx.createLinearGradient(0, 0, 128, 128);
      rb.addColorStop(0, '#f472b6'); rb.addColorStop(0.35, '#facc15'); rb.addColorStop(0.7, '#38bdf8'); rb.addColorStop(1, '#c084fc');
      ctx.fillStyle = rb; ctx.fillRect(0, 0, 128, 128);
    }

    if (shiny) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      [[18, 22], [68, 16], [112, 48], [32, 84]].forEach(([x, y]) => { ctx.fillRect(x - 1, y - 5, 2, 10); ctx.fillRect(x - 5, y - 1, 10, 2); });
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function buildExpressiveEye(T, irisHex, pupilHex, scale) {
    const s = scale || 1;
    const g = new T.Group();
    g.add(new T.Mesh(new T.BoxGeometry(0.24 * s, 0.28 * s, 0.06 * s), new T.MeshBasicMaterial({ color: 0xffffff })));
    const iris = new T.Mesh(new T.BoxGeometry(0.18 * s, 0.22 * s, 0.08 * s), new T.MeshBasicMaterial({ color: irisHex }));
    iris.position.z = 0.015 * s; g.add(iris);
    const pupil = new T.Mesh(new T.BoxGeometry(0.11 * s, 0.14 * s, 0.095 * s), new T.MeshBasicMaterial({ color: pupilHex || 0x0f172a }));
    pupil.position.z = 0.024 * s; g.add(pupil);
    const glint = new T.Mesh(new T.BoxGeometry(0.065 * s, 0.065 * s, 0.11 * s), new T.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(0.045 * s, 0.055 * s, 0.03 * s); g.add(glint);
    return g;
  }

  function buildLeg(T, mainMat, pawMat, w, h, d, px, py, pz) {
    const piv = new T.Group(); piv.position.set(px, py, pz);
    const u = new T.Mesh(new T.BoxGeometry(w, h, d), mainMat); u.position.y = -h * 0.5; u.castShadow = true; piv.add(u);
    const p = new T.Mesh(new T.BoxGeometry(w * 1.15, h * 0.28, d * 1.28), pawMat); p.position.set(0, -h, d * 0.12); piv.add(p);
    return piv;
  }

  function buildDetailedWing(T, side, span, matMain, matTrim, isFeathered) {
    const piv = new T.Group();
    const s = side < 0 ? -1 : 1;
    if (isFeathered) {
      const inner = new T.Mesh(new T.BoxGeometry(0.75 * span, 0.14, 0.62), matMain); inner.position.set(s * 0.38 * span, 0, -0.04); piv.add(inner);
      const outer = new T.Mesh(new T.BoxGeometry(0.62 * span, 0.1, 0.44), matTrim); outer.position.set(s * 0.96 * span, 0.04, -0.14); outer.rotation.y = s * -0.22; piv.add(outer);
    } else {
      const spar = new T.Mesh(new T.BoxGeometry(1.15 * span, 0.14, 0.16), matTrim); spar.position.set(s * 0.56 * span, 0.12, 0.16); piv.add(spar);
      const mem = new T.Mesh(new T.BoxGeometry(0.95 * span, 0.08, 0.68), matMain); mem.position.set(s * 0.52 * span, 0.02, -0.14); piv.add(mem);
    }
    return piv;
  }

  // Dynamic Multi-Tail Fan (renders 1 to 9 tails cleanly!)
  function attachBijuuTails(T, tailPivot, count, style, matMain, matAccent, matBelly) {
    if (!count || count <= 0) return;
    const isFlame = style === 'flame';
    const isTentacle = style === 'tentacle';
    const isThick = style === 'thick';
    const isShell = style === 'shell';

    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * Math.min(2.3, 0.42 * count);
      const lift = 0.25 + (1 - Math.abs(spread) / 1.4) * 0.45;
      const tGrp = new T.Group();
      const len = isThick ? 1.25 : (count >= 8 ? 1.38 : 1.15);
      const rad = isThick ? 0.34 : (isTentacle ? 0.17 : 0.22);

      const seg1 = new T.Mesh(
        new T.ConeGeometry(rad, len, isShell ? 4 : 6),
        i % 2 === 0 ? matMain : (isFlame ? matAccent : matMain)
      );
      seg1.rotation.x = -Math.PI / 2 - lift * 0.55;
      seg1.position.set(Math.sin(spread) * 0.45, lift * 0.5, -len * 0.42);
      tGrp.add(seg1);

      if (isFlame || count === 9 || isTentacle) {
        const tip = new T.Mesh(new T.SphereGeometry(rad * 0.72, 6, 6), isFlame ? matAccent : matBelly);
        tip.position.set(Math.sin(spread) * 0.78, lift * 0.95, -len * 0.85);
        tGrp.add(tip);
      }

      tGrp.rotation.y = -spread * 0.65;
      tailPivot.add(tGrp);
    }
  }

  function normalizePetInput(petOrId, legacyHex) {
    const D = B3D.Pets && B3D.Pets.Data;
    if (!D) return null;
    if (petOrId && typeof petOrId === 'object') {
      const sp = D.SPECIES[petOrId.speciesId] || D.SPECIES.dragon;
      return {
        species: sp, stage: Number(petOrId.stage) || 1, branchId: petOrId.branchId || null,
        rarity: petOrId.rarity || sp.rarity, level: Number(petOrId.level) || 1,
        nickname: petOrId.nickname || sp.name,
        appearance: Object.assign({ primaryColor: sp.colors.primary, secondaryColor: sp.colors.secondary, accentColor: sp.colors.accent, pattern: sp.pattern, shiny: false }, petOrId.appearance || {})
      };
    }
    const sp = D.SPECIES[petOrId] || D.SPECIES.dragon;
    return {
      species: sp, stage: 1, branchId: null, rarity: sp.rarity, level: 1, nickname: sp.name,
      appearance: { primaryColor: legacyHex || sp.colors.primary, secondaryColor: sp.colors.secondary, accentColor: sp.colors.accent, pattern: sp.pattern, shiny: false }
    };
  }

  function buildAdvancedPet3D(petOrId, legacyHex) {
    const T = window.THREE;
    const D = B3D.Pets && B3D.Pets.Data;
    const info = normalizePetInput(petOrId, legacyHex);
    if (!info || !D) return new T.Group();

    const sp = info.species, app = info.appearance;
    const stSpec = D.getStageSpec(sp.id, info.stage, info.branchId);
    const elem = D.ELEMENTS[sp.element] || D.ELEMENTS.fire;
    const rar = D.RARITIES[info.rarity] || D.RARITIES.common;
    const arch = sp.bodyArchetype || 'dragon';

    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const patternTex = createPetPatternTexture(app.pattern, app.primaryColor, app.secondaryColor, app.accentColor, app.shiny);
    const matBody = new T.MeshStandardMaterial({ map: patternTex, color: 0xffffff, roughness: arch === 'kaiju' ? 0.65 : 0.35, metalness: info.stage >= 3 || app.shiny ? 0.3 : 0.1 });
    const matBelly = new T.MeshStandardMaterial({ color: app.secondaryColor, roughness: 0.45 });
    const matAccent = new T.MeshStandardMaterial({ color: app.accentColor, emissive: arch === 'kaiju' ? 0x38bdf8 : elem.hex, emissiveIntensity: arch === 'kaiju' ? 0.95 : (info.stage >= 2 ? 0.3 : 0.12), roughness: 0.25 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.18 });
    const matArmor = new T.MeshStandardMaterial({ color: info.branchId === 'scholar' ? 0xf8fafc : 0x1e293b, metalness: 0.72, roughness: 0.22 });

    const legs = [];
    const headPivot = new T.Group();
    const tailPivot = new T.Group();
    let wingL = null, wingR = null;
    const customOrbitColors = [];

    // -------- NEW BESPOKE ARCHETYPE 1: SORCERER (GOJO SATORU) --------
    if (arch === 'sorcerer') {
      const uniformMat = new T.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.25 });
      const skinMat = new T.MeshStandardMaterial({ color: 0xffe4c4, roughness: 0.4 });
      const hairMat = new T.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xbae6fd, emissiveIntensity: 0.22, roughness: 0.35 });
      const blindMat = new T.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });
      const sixEyesMat = new T.MeshBasicMaterial({ color: 0x22d3ee });

      const torso = new T.Mesh(new T.BoxGeometry(0.92, 1.15, 0.56), uniformMat);
      torso.position.y = 1.48; torso.castShadow = true; rig.add(torso);
      const collar = new T.Mesh(new T.BoxGeometry(0.68, 0.36, 0.62), uniformMat);
      collar.position.y = 2.08; rig.add(collar);

      headPivot.position.set(0, 2.52, 0);
      headPivot.add(new T.Mesh(new T.BoxGeometry(0.76, 0.76, 0.74), skinMat));
      // Blindfold with subtle Six Eyes cyan glint at higher stages
      const band = new T.Mesh(new T.BoxGeometry(0.8, 0.28, 0.78), blindMat);
      band.position.y = 0.08; headPivot.add(band);
      if (info.stage >= 2) {
        [-0.18, 0.18].forEach((ex) => {
          const e = new T.Mesh(new T.BoxGeometry(0.14, 0.08, 0.05), sixEyesMat);
          e.position.set(ex, 0.08, 0.4); headPivot.add(e);
        });
      }
      // Spiky Silver-White Hair
      const hairBase = new T.Mesh(new T.BoxGeometry(0.84, 0.32, 0.82), hairMat);
      hairBase.position.y = 0.42; headPivot.add(hairBase);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new T.Mesh(new T.ConeGeometry(0.18, 0.56, 4), hairMat);
        spike.position.set(Math.cos(a) * 0.28, 0.62, Math.sin(a) * 0.26);
        spike.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
        headPivot.add(spike);
      }
      rig.add(headPivot);

      const armL = buildLeg(T, uniformMat, skinMat, 0.3, 0.85, 0.32, -0.62, 1.98, 0);
      const armR = buildLeg(T, uniformMat, skinMat, 0.3, 0.85, 0.32, 0.62, 1.98, 0);
      armR.rotation.x = -0.9; // Signature hand-sign raise
      rig.add(armL, armR);
      legs.push(buildLeg(T, uniformMat, uniformMat, 0.34, 0.9, 0.38, -0.24, 0.92, 0));
      legs.push(buildLeg(T, uniformMat, uniformMat, 0.34, 0.9, 0.38, 0.24, 0.92, 0));
      legs.forEach((l) => rig.add(l));
      customOrbitColors.push(0x38bdf8, 0xef4444, 0xa855f7, 0xfef08a); // Blue, Red, Hollow Purple, Void!
    }
    // -------- NEW BESPOKE ARCHETYPE 2: KAIJU (GODZILLA MINUS ZERO 2026) --------
    else if (arch === 'kaiju') {
      const skinDark = new T.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.78, metalness: 0.15 });
      const finBlue = new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.95, roughness: 0.18 });
      const mouthGlow = new T.MeshBasicMaterial({ color: 0x7dd3fc });

      const torso = new T.Mesh(new T.BoxGeometry(1.42, 1.75, 1.25), skinDark);
      torso.position.set(0, 1.48, 0); torso.rotation.x = 0.16; torso.castShadow = true; rig.add(torso);
      const chest = new T.Mesh(new T.BoxGeometry(1.05, 1.35, 0.34), new T.MeshStandardMaterial({ color: 0x374151, roughness: 0.7 }));
      chest.position.set(0, 1.4, 0.62); rig.add(chest);

      headPivot.position.set(0, 2.55, 0.45);
      const skull = new T.Mesh(new T.BoxGeometry(0.96, 0.76, 1.15), skinDark); skull.castShadow = true; headPivot.add(skull);
      const jaw = new T.Mesh(new T.BoxGeometry(0.84, 0.28, 0.96), skinDark); jaw.position.set(0, -0.4, 0.16); headPivot.add(jaw);
      const throat = new T.Mesh(new T.BoxGeometry(0.54, 0.16, 0.62), mouthGlow); throat.position.set(0, -0.22, 0.35); headPivot.add(throat);
      [-0.36, 0.36].forEach((ex) => {
        const eye = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.1), mouthGlow);
        eye.position.set(ex, 0.14, 0.56); headPivot.add(eye);
      });
      rig.add(headPivot);

      // Iconic Jagged Glowing Blue Dorsal Fins (2026 Heat Ray Ver.)
      for (let i = 0; i < 6; i++) {
        const h = i === 2 || i === 3 ? 1.05 : (0.68 + (i % 2) * 0.15);
        const fin = new T.Mesh(new T.ConeGeometry(0.28, h, 4), finBlue);
        fin.position.set(0, 2.38 - i * 0.26, -0.58 - i * 0.28);
        fin.rotation.x = -0.65; rig.add(fin);
      }

      tailPivot.position.set(0, 0.85, -0.78);
      for (let t = 0; t < 3; t++) {
        const s = 0.62 - t * 0.16;
        const seg = new T.Mesh(new T.BoxGeometry(s * 1.15, s, 0.85), skinDark);
        seg.position.set(0, -t * 0.12, -0.4 - t * 0.72); tailPivot.add(seg);
        const tf = new T.Mesh(new T.ConeGeometry(0.18, 0.45, 4), finBlue);
        tf.position.set(0, s * 0.65 - t * 0.12, -0.4 - t * 0.72); tailPivot.add(tf);
      }
      rig.add(tailPivot);

      // Heavy kaiju legs & clawed arms
      [[-0.58, 0.72, 0], [0.58, 0.72, 0]].forEach(([lx, ly, lz]) => {
        const lg = buildLeg(T, skinDark, skinDark, 0.46, 0.72, 0.58, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
      [-0.86, 0.86].forEach((ax) => {
        const arm = new T.Mesh(new T.BoxGeometry(0.32, 0.68, 0.42), skinDark);
        arm.position.set(ax, 1.56, 0.56); arm.rotation.x = -0.7; rig.add(arm);
      });
      customOrbitColors.push(0x38bdf8, 0x0ea5e9, 0x7dd3fc, 0x22d3ee);
    }
    // -------- NEW BIJUU ARCHETYPES (TURTLE / APE / SLUG / BEETLE / OX) --------
    else if (arch === 'turtle') {
      const shell = new T.Mesh(new T.SphereGeometry(0.88, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), matBody);
      shell.scale.set(1.15, 0.92, 1.25); shell.position.y = 0.65; shell.castShadow = true; rig.add(shell);
      for (let i = 0; i < 6; i++) {
        const spk = new T.Mesh(new T.ConeGeometry(0.18, 0.48, 4), matAccent);
        spk.position.set((i % 2 === 0 ? -0.42 : 0.42), 1.38, 0.4 - Math.floor(i / 2) * 0.45); rig.add(spk);
      }
      headPivot.position.set(0, 0.78, 1.05);
      headPivot.add(new T.Mesh(new T.BoxGeometry(0.68, 0.54, 0.68), matBody));
      const eye = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.9); eye.position.set(0.18, 0.08, 0.35); headPivot.add(eye);
      rig.add(headPivot);
      tailPivot.position.set(0, 0.62, -0.98); rig.add(tailPivot);
      [[-0.58, 0.46, 0.52], [0.58, 0.46, 0.52], [-0.58, 0.46, -0.52], [0.58, 0.46, -0.52]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.28, 0.46, 0.3, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'ape') {
      const torso = new T.Mesh(new T.BoxGeometry(1.18, 1.2, 0.96), matBody);
      torso.position.y = 1.22; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 2.15, 0.15);
      headPivot.add(new T.Mesh(new T.BoxGeometry(0.92, 0.8, 0.82), matBody));
      const mane = new T.Mesh(new T.BoxGeometry(1.1, 0.52, 0.42), matBelly); mane.position.set(0, -0.25, 0.3); headPivot.add(mane);
      [-0.28, 0.28].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.12, 0.42); headPivot.add(e); });
      rig.add(headPivot);
      tailPivot.position.set(0, 0.78, -0.5); rig.add(tailPivot);
      [[-0.82, 1.25, 0.2], [0.82, 1.25, 0.2]].forEach(([ax, ay, az]) => { const a = buildLeg(T, matBody, matBelly, 0.36, 0.96, 0.38, ax, ay, az); rig.add(a); });
      [[-0.4, 0.65, 0], [0.4, 0.65, 0]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.36, 0.65, 0.42, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'slug') {
      const base = new T.Mesh(new T.BoxGeometry(1.1, 0.78, 1.65), matBody);
      base.position.y = 0.45; base.castShadow = true; rig.add(base);
      const upper = new T.Mesh(new T.BoxGeometry(0.92, 0.88, 0.92), matBody);
      upper.position.set(0, 1.12, 0.32); rig.add(upper);
      headPivot.position.set(0, 1.68, 0.48);
      headPivot.add(new T.Mesh(new T.BoxGeometry(0.76, 0.62, 0.68), matBody));
      [-0.24, 0.24].forEach((sx) => { const stalk = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.56, 6), matAccent); stalk.position.set(sx, 0.5, 0.18); headPivot.add(stalk); });
      rig.add(headPivot);
      tailPivot.position.set(0, 0.45, -0.82); rig.add(tailPivot);
    } else if (arch === 'beetle') {
      const shell = new T.Mesh(new T.BoxGeometry(1.12, 0.96, 1.38), matBody);
      shell.position.y = 0.98; shell.castShadow = true; rig.add(shell);
      headPivot.position.set(0, 1.25, 0.85);
      headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.66, 0.72), matBelly));
      const horn = new T.Mesh(new T.ConeGeometry(0.18, 0.95, 5), matAccent); horn.rotation.x = 0.55; horn.position.set(0, 0.45, 0.5); headPivot.add(horn);
      [-0.28, 0.28].forEach((ex) => { const e = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.9); e.position.set(ex, 0.06, 0.37); headPivot.add(e); });
      rig.add(headPivot);
      tailPivot.position.set(0, 0.82, -0.72); rig.add(tailPivot);
      // 6 Beetle Wings + 1 Main Tail = 7 Tails!
      wingL = new T.Group(); wingL.position.set(-0.56, 1.18, 0);
      wingR = new T.Group(); wingR.position.set(0.56, 1.18, 0);
      for (let w = 0; w < 3; w++) {
        const wl = new T.Mesh(new T.BoxGeometry(1.35 - w * 0.18, 0.08, 0.34), matAccent); wl.position.set(-0.68, w * 0.2 - 0.1, -w * 0.25); wingL.add(wl);
        const wr = new T.Mesh(new T.BoxGeometry(1.35 - w * 0.18, 0.08, 0.34), matAccent); wr.position.set(0.68, w * 0.2 - 0.1, -w * 0.25); wingR.add(wr);
      }
      rig.add(wingL, wingR);
      [[-0.4, 0.52, 0.4], [0.4, 0.52, 0.4], [-0.4, 0.52, -0.4], [0.4, 0.52, -0.4]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBelly, matAccent, 0.2, 0.52, 0.2, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'ox') {
      const torso = new T.Mesh(new T.BoxGeometry(1.32, 1.18, 1.48), matBody);
      torso.position.y = 1.2; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.88, 0.72);
      headPivot.add(new T.Mesh(new T.BoxGeometry(1.02, 0.84, 0.88), matBody));
      [-0.65, 0.65].forEach((hx) => { const hn = new T.Mesh(new T.ConeGeometry(0.18, 0.95, 5), matBelly); hn.position.set(hx, 0.42, 0.18); hn.rotation.z = hx > 0 ? -0.85 : 0.85; headPivot.add(hn); });
      [-0.32, 0.32].forEach((ex) => { const e = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.95); e.position.set(ex, 0.12, 0.45); headPivot.add(e); });
      rig.add(headPivot);
      tailPivot.position.set(0, 0.88, -0.78); rig.add(tailPivot);
      [[-0.5, 0.68, 0.48], [0.5, 0.68, 0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.34, 0.68, 0.36, lx, ly, lz); rig.add(l); legs.push(l); });
    }
    // -------- 7 ORIGINAL ARCHETYPES (CANINE / FELINE / AQUATIC / DINO / AVIAN / EQUINE / DRAGON) --------
    else if (arch === 'canine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.78, 1.48), matBody); torso.position.y = 0.72; torso.castShadow = true; rig.add(torso);
      const ruff = new T.Mesh(new T.BoxGeometry(1.06, 0.62, 0.56), matBelly); ruff.position.set(0, 0.86, 0.58); rig.add(ruff);
      headPivot.position.set(0, 1.18, 0.78); headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.72, 0.8), matBody));
      [-0.28, 0.28].forEach((ex) => { const ear = new T.Mesh(new T.ConeGeometry(0.19, 0.54, 4), matAccent); ear.position.set(ex, 0.54, -0.05); headPivot.add(ear); const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.92); e.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.88, -0.74); rig.add(tailPivot);
      [[-0.34, 0.46, 0.48], [0.34, 0.46, 0.48], [-0.34, 0.46, -0.48], [0.34, 0.46, -0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.24, 0.46, 0.24, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'feline') {
      const torso = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 1.32), matBody); torso.position.y = 0.68; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.12, 0.66); headPivot.add(new T.Mesh(new T.BoxGeometry(0.88, 0.76, 0.76), matBody));
      [-0.32, 0.32].forEach((ex) => { const ear = new T.Mesh(new T.ConeGeometry(0.2, 0.44, 4), matAccent); ear.position.set(ex, 0.54, 0.04); headPivot.add(ear); const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05); e.position.set(ex * 0.82, 0.04, 0.39); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.82, -0.66); rig.add(tailPivot);
      [[-0.3, 0.42, 0.42], [0.3, 0.42, 0.42], [-0.3, 0.42, -0.42], [0.3, 0.42, -0.42]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.22, 0.42, 0.22, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'aquatic') {
      const body = new T.Mesh(new T.BoxGeometry(0.94, 0.82, 1.65), matBody); body.position.y = 0.88; body.castShadow = true; rig.add(body);
      headPivot.position.set(0, 0.96, 0.88); headPivot.add(new T.Mesh(new T.BoxGeometry(0.82, 0.68, 0.72), matBody));
      [-0.3, 0.3].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.06, 0.37); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.84, -0.84);
      const fluke = new T.Mesh(new T.BoxGeometry(1.1, 0.14, 0.56), matAccent); fluke.position.set(0, 0, -0.35); tailPivot.add(fluke); rig.add(tailPivot);
      wingL = new T.Group(); wingL.position.set(-0.52, 0.78, 0.2); wingL.add(new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent)); rig.add(wingL);
      wingR = new T.Group(); wingR.position.set(0.52, 0.78, 0.2); wingR.add(new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent)); rig.add(wingR);
    } else if (arch === 'dino') {
      const torso = new T.Mesh(new T.BoxGeometry(1.08, 1.08, 1.32), matBody); torso.position.y = 0.96; torso.rotation.x = 0.18; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.66, 0.68); headPivot.add(new T.Mesh(new T.BoxGeometry(0.92, 0.76, 1.15), matBody));
      [-0.36, 0.36].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.12, 0.58); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.82, -0.68);
      const tm = new T.Mesh(new T.ConeGeometry(0.42, 1.55, 6), matBody); tm.rotation.x = -Math.PI / 2 - 0.15; tm.position.set(0, -0.05, -0.72); tailPivot.add(tm); rig.add(tailPivot);
      [[-0.44, 0.62, -0.05], [0.44, 0.62, -0.05]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.36, 0.62, 0.42, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'avian') {
      const torso = new T.Mesh(new T.BoxGeometry(0.96, 1.04, 1.02), matBody); torso.position.y = 0.96; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.66, 0.22); headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.74, 0.8), matBody));
      const beak = new T.Mesh(new T.ConeGeometry(0.2, 0.46, 4), matGold); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.04, 0.58); headPivot.add(beak);
      [-0.3, 0.3].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05); e.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.72, -0.52); rig.add(tailPivot);
      [[-0.28, 0.48, 0.05], [0.28, 0.48, 0.05]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matGold, matGold, 0.16, 0.48, 0.2, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'equine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.84, 1.62), matBody); torso.position.y = 0.95; torso.castShadow = true; rig.add(torso);
      const neck = new T.Mesh(new T.BoxGeometry(0.52, 0.82, 0.56), matBody); neck.position.set(0, 1.44, 0.62); neck.rotation.x = 0.25; rig.add(neck);
      headPivot.position.set(0, 1.88, 0.88); headPivot.add(new T.Mesh(new T.BoxGeometry(0.66, 0.62, 1.05), matBody));
      [-0.26, 0.26].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.9); e.position.set(ex * 1.1, 0.08, 0.53); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 1.05, -0.82); rig.add(tailPivot);
      [[-0.34, 0.64, 0.56], [0.34, 0.64, 0.56], [-0.34, 0.64, -0.56], [0.34, 0.64, -0.56]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matGold, 0.22, 0.64, 0.22, lx, ly, lz); rig.add(l); legs.push(l); });
    } else {
      const torso = new T.Mesh(new T.BoxGeometry(1.12, 0.98, 1.52), matBody); torso.position.y = 0.92; torso.castShadow = true; rig.add(torso);
      const neck = new T.Mesh(new T.BoxGeometry(0.62, 0.65, 0.62), matBody); neck.position.set(0, 1.44, 0.58); rig.add(neck);
      headPivot.position.set(0, 1.82, 0.78); headPivot.add(new T.Mesh(new T.BoxGeometry(0.88, 0.72, 0.98), matBody));
      [-0.32, 0.32].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.96); e.position.set(ex, 0.1, 0.5); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.84, -0.78); rig.add(tailPivot);
      [[-0.42, 0.54, 0.48], [0.42, 0.54, 0.48], [-0.42, 0.54, -0.48], [0.42, 0.54, -0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.28, 0.54, 0.28, lx, ly, lz); rig.add(l); legs.push(l); });
    }

    // Attach dynamic multi-tail fan (for Bijuu 1-9 & Eclipse Kitsune, or default 1 tail)
    if (sp.tailCount && sp.tailCount >= 1) {
      attachBijuuTails(T, tailPivot, sp.tailCount, sp.tailStyle || 'normal', matBody, matAccent, matBelly);
    } else if (tailPivot.children.length === 0 && arch !== 'sorcerer' && arch !== 'kaiju') {
      attachBijuuTails(T, tailPivot, 1, 'normal', matBody, matAccent, matBelly);
    }

    // Evolution morphs (skip generic horns/wings on Gojo/Godzilla/Bijuu with custom silhouette)
    if (stSpec.hasHorns && arch !== 'sorcerer' && arch !== 'kaiju') {
      const hornH = 0.45 + info.stage * 0.16;
      if (arch === 'equine') {
        const spHorn = new T.Mesh(new T.ConeGeometry(0.14, hornH * 1.45, 7), matGold);
        spHorn.position.set(0, 0.55, 0.36); spHorn.rotation.x = 0.42; headPivot.add(spHorn);
      } else {
        [-0.3, 0.3].forEach((hx) => {
          const h = new T.Mesh(new T.ConeGeometry(0.14, hornH, 5), info.stage >= 3 ? matGold : matAccent);
          h.position.set(hx, 0.52 + info.stage * 0.06, -0.1); h.rotation.z = hx > 0 ? -0.34 : 0.34; headPivot.add(h);
        });
      }
    }
    if ((stSpec.hasWings || arch === 'avian') && arch !== 'aquatic' && arch !== 'beetle' && arch !== 'sorcerer' && arch !== 'kaiju' && !wingL) {
      const span = stSpec.wingSpan || 1.0;
      wingL = buildDetailedWing(T, -1, span, matBody, matAccent, arch === 'avian' || arch === 'equine' || info.branchId === 'scholar');
      wingL.position.set(-0.56, 1.12, -0.05); rig.add(wingL);
      wingR = buildDetailedWing(T, 1, span, matBody, matAccent, arch === 'avian' || arch === 'equine' || info.branchId === 'scholar');
      wingR.position.set(0.56, 1.12, -0.05); rig.add(wingR);
    }
    if (stSpec.hasArmor && arch !== 'sorcerer' && arch !== 'kaiju') {
      [-0.64, 0.64].forEach((sx) => { const pl = new T.Mesh(new T.BoxGeometry(0.36, 0.34, 0.62), matArmor); pl.position.set(sx, 1.16, 0.32); rig.add(pl); });
    }
    if (stSpec.hasCrown && arch !== 'kaiju') {
      const halo = new T.Mesh(new T.TorusGeometry(0.46, 0.065, 8, 20), matGold);
      halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.92, 0); headPivot.add(halo);
    }

    // Aura & Orbiters (Secret / Mythical / Evolved / Shiny)
    let auraRing = null;
    const orbiters = [];
    if (stSpec.auraIntensity > 0 || rar.rank >= 5 || app.shiny || arch === 'sorcerer' || arch === 'kaiju') {
      auraRing = new T.Mesh(
        new T.RingGeometry(0.95, 1.28, 24),
        new T.MeshBasicMaterial({ color: app.shiny ? 0xfef08a : (arch === 'kaiju' ? 0x38bdf8 : elem.hex), transparent: true, opacity: Math.max(0.52, stSpec.auraIntensity || 0.65), side: T.DoubleSide })
      );
      auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.08; root.add(auraRing);

      if (info.stage >= 3 || rar.rank >= 6 || customOrbitColors.length > 0) {
        const orbCount = customOrbitColors.length > 0 ? customOrbitColors.length : (info.stage >= 4 ? 4 : 2);
        for (let i = 0; i < orbCount; i++) {
          const col = customOrbitColors[i] || elem.hex;
          const orb = new T.Mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshBasicMaterial({ color: col }));
          root.add(orb);
          orbiters.push({ mesh: orb, phase: (i / orbCount) * Math.PI * 2 });
        }
      }
    }

    const baseScale = (stSpec.scale || 1.0) * (arch === 'kaiju' ? 1.12 : 1.0);
    rig.scale.setScalar(baseScale);

    root.userData = {
      petType: sp.id, bodyMat: matBody, wingL, wingR, tail: tailPivot,
      rig, accentMat: matAccent, headPivot, tailPivot, legs, auraRing, orbiters,
      speciesId: sp.id, pattern: app.pattern,
      canFly: Boolean(stSpec.canFly || arch === 'avian' || arch === 'aquatic' || arch === 'beetle' || arch === 'sorcerer'),
      stage: info.stage, branchId: info.branchId, rarity: info.rarity, element: sp.element,
      baseScale, animState: 'idle', attackTimer: 0, emoteTimer: 0, emoteKind: 'happy'
    };
    return root;
  }

  function triggerAttackAnim(petGroup) { if (petGroup && petGroup.userData) petGroup.userData.attackTimer = 0.65; }
  function triggerEmote(petGroup, kind) { if (petGroup && petGroup.userData) { petGroup.userData.emoteTimer = 1.2; petGroup.userData.emoteKind = kind || 'happy'; } }

  function animate(petGroup, state, dt, elapsed) {
    if (!petGroup || !petGroup.userData || !petGroup.userData.rig) return;
    const u = petGroup.userData, rig = u.rig, t = elapsed || 0;
    let active = state || 'idle';
    if (u.attackTimer > 0) { u.attackTimer = Math.max(0, u.attackTimer - dt); active = 'attack'; }
    else if (u.emoteTimer > 0) { u.emoteTimer = Math.max(0, u.emoteTimer - dt); active = 'emote'; }
    u.animState = active;

    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    if (u.pattern === 'rainbow' && u.bodyMat) u.bodyMat.color.setHSL((t * 0.22) % 1, 0.35, 0.92);
    if (u.auraRing) u.auraRing.rotation.z += dt * (active === 'attack' ? 4.2 : 1.6);
    if (u.orbiters) u.orbiters.forEach((o) => { const a = t * 2.5 + o.phase; o.mesh.position.set(Math.cos(a) * 1.55, 1.35 + Math.sin(t * 3 + o.phase) * 0.35, Math.sin(a) * 1.55); o.mesh.rotation.y += dt * 3; });
    if (u.tailPivot) u.tailPivot.rotation.y = Math.sin(t * (active === 'run' ? 11 : 4.2)) * 0.28;

    if (active === 'attack') {
      const l = Math.sin((1 - u.attackTimer / 0.65) * Math.PI);
      rig.position.z = l * 1.35; rig.position.y = l * 0.55; rig.rotation.x = l * 0.3;
    } else if (active === 'emote') {
      rig.position.y = Math.abs(Math.sin(t * 10)) * 0.6; rig.rotation.y = Math.sin(t * 12) * 0.35;
    } else if (active === 'fly') {
      rig.position.y = 0.65 + Math.sin(t * 4.2) * 0.26;
      if (u.wingL && u.wingR) { const fl = Math.sin(t * 13) * 0.56; u.wingL.rotation.z = fl; u.wingR.rotation.z = -fl; }
    } else if (active === 'walk' || active === 'run') {
      const f = active === 'run' ? 15 : 9, amp = active === 'run' ? 0.72 : 0.45;
      rig.position.y = Math.abs(Math.sin(t * f)) * 0.16;
      u.legs.forEach((lg, idx) => { lg.rotation.x = Math.sin(t * f) * amp * (idx % 2 === 0 ? 1 : -1); });
    } else {
      rig.position.y = u.canFly ? (0.4 + Math.sin(t * 3.5) * 0.18) : (Math.sin(t * 3.2) * 0.04);
      u.legs.forEach((lg) => { lg.rotation.x *= 0.82; });
      if (u.wingL && u.wingR) { const fl = Math.sin(t * 7) * (u.canFly ? 0.3 : 0.08); u.wingL.rotation.z = fl; u.wingR.rotation.z = -fl; }
    }
  }

  function playPetCry(speciesId, mood) {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    const D = B3D.Pets && B3D.Pets.Data;
    const sp = (D && D.SPECIES[speciesId]) || { bodyArchetype: 'dragon', voicePitch: 360 };
    const ctx = B3D.Assets && B3D.Assets.Music ? B3D.Assets.Music.ensureContext() : null;
    if (!ctx || (B3D.Assets.Music && B3D.Assets.Music.muted)) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const f0 = (sp.voicePitch || 400) * (mood === 'happy' ? 1.18 : (mood === 'evolve' ? 1.35 : 1.0));
    const chirp = (f1, f2, dur, wave, vol, d) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = wave; o.frequency.setValueAtTime(f1, now + d); o.frequency.exponentialRampToValueAtTime(Math.max(35, f2), now + d + dur);
      g.gain.setValueAtTime(vol, now + d); g.gain.exponentialRampToValueAtTime(0.001, now + d + dur);
      o.connect(g); g.connect(ctx.destination); o.start(now + d); o.stop(now + d + dur + 0.02);
    };

    if (sp.bodyArchetype === 'kaiju') { chirp(f0 * 1.4, 52, 0.72, 'sawtooth', 0.16, 0); chirp(95, 40, 0.65, 'square', 0.1, 0.08); }
    else if (sp.bodyArchetype === 'sorcerer') { chirp(520, 1040, 0.25, 'sine', 0.11, 0); chirp(1040, 780, 0.3, 'triangle', 0.09, 0.14); }
    else chirp(f0 * 1.1, f0 * 0.65, 0.26, 'sawtooth', 0.11, 0);
  }

  function createEvolutionEffect(scene, originPos, elementHex) {
    const T = window.THREE, grp = new T.Group();
    grp.position.copy(originPos);
    const col = elementHex || 0xfacc15;
    const pillar = new T.Mesh(new T.CylinderGeometry(1.4, 2.2, 16, 16, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, side: T.DoubleSide }));
    pillar.position.y = 8; grp.add(pillar);
    const ring = new T.Mesh(new T.TorusGeometry(2.2, 0.16, 8, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2; grp.add(ring);
    scene.add(grp);
    let age = 0;
    return {
      update(dt) {
        age += dt;
        const p = Math.min(1, age / 2.0);
        pillar.rotation.y += dt * 4.5; pillar.material.opacity = Math.max(0, 0.5 * (1 - p));
        ring.position.y = p * 7.5; ring.scale.setScalar(1 + p * 1.4); ring.material.opacity = Math.max(0, 1 - p);
        if (age >= 2.0) { scene.remove(grp); return false; }
        return true;
      }
    };
  }

  B3D.Pets.Models = { createPetPatternTexture, buildAdvancedPet3D, animate, triggerAttackAnim, triggerEmote, playPetCry, createEvolutionEffect };
})();