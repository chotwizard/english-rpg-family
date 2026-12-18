/**
 * blox3d/pets/petModels.js (Phase 4B Production)
 * High-Detail Articulated 3D Pet Models, Procedural Pattern Textures,
 * 4-Stage Branching Evolution Morphs, 7-State Animation Rig & Species Audio
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  // ==================== 1. PROCEDURAL SKIN / FUR / SCALE / GALAXY TEXTURES ====================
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
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    const c1 = hexToRgb(primaryHex);
    const c2 = hexToRgb(secondaryHex);
    const c3 = hexToRgb(accentHex);

    // Base coat gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, rgbStr(c1));
    bg.addColorStop(1, 'rgb(' + Math.max(0, c1.r - 22) + ',' + Math.max(0, c1.g - 22) + ',' + Math.max(0, c1.b - 22) + ')');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);

    if (pattern === 'scales') {
      ctx.strokeStyle = rgbStr(c2, 0.55);
      ctx.lineWidth = 3;
      for (let row = 0; row < 6; row++) {
        const y = row * 24;
        const off = (row % 2) * 16;
        for (let col = -1; col < 5; col++) {
          ctx.beginPath();
          ctx.arc(col * 32 + off, y, 15, 0, Math.PI);
          ctx.stroke();
        }
      }
    } else if (pattern === 'stripes') {
      ctx.fillStyle = rgbStr(c3, 0.55);
      for (let y = 12; y < 128; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(128, y - 10);
        ctx.lineTo(128, y + 4);
        ctx.lineTo(0, y + 14);
        ctx.closePath();
        ctx.fill();
      }
    } else if (pattern === 'flames') {
      ctx.fillStyle = rgbStr(c2, 0.72);
      for (let i = 0; i < 6; i++) {
        const fx = i * 24 + 8;
        ctx.beginPath();
        ctx.moveTo(fx - 12, 128);
        ctx.quadraticCurveTo(fx, 68 - (i % 2) * 18, fx + 12, 128);
        ctx.fill();
      }
      ctx.fillStyle = rgbStr(c3, 0.5);
      for (let i = 0; i < 5; i++) {
        const fx = i * 28 + 16;
        ctx.beginPath();
        ctx.moveTo(fx - 9, 128);
        ctx.quadraticCurveTo(fx, 86, fx + 9, 128);
        ctx.fill();
      }
    } else if (pattern === 'lightning') {
      ctx.strokeStyle = rgbStr(c3, 0.88);
      ctx.lineWidth = 5;
      [28, 92].forEach((x0) => {
        ctx.beginPath();
        ctx.moveTo(x0, 8);
        ctx.lineTo(x0 - 14, 48);
        ctx.lineTo(x0 + 10, 56);
        ctx.lineTo(x0 - 10, 118);
        ctx.stroke();
      });
    } else if (pattern === 'waves') {
      ctx.strokeStyle = rgbStr(c2, 0.65);
      ctx.lineWidth = 5;
      for (let y = 20; y < 128; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(32, y - 14, 64, y);
        ctx.quadraticCurveTo(96, y + 14, 128, y);
        ctx.stroke();
      }
    } else if (pattern === 'leaves') {
      ctx.fillStyle = rgbStr(c2, 0.65);
      [[28, 30, 0.4], [94, 44, -0.5], [46, 92, -0.3], [102, 98, 0.5]].forEach(([x, y, rot]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (pattern === 'frost') {
      ctx.strokeStyle = rgbStr(c2, 0.78);
      ctx.lineWidth = 3;
      [[34, 34], [94, 86], [88, 28]].forEach(([cx, cy]) => {
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(ang) * 16, cy - Math.sin(ang) * 16);
          ctx.lineTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
          ctx.stroke();
        }
      });
    } else if (pattern === 'stars') {
      ctx.fillStyle = rgbStr(c3, 0.85);
      [[26, 26, 8], [94, 38, 10], [56, 78, 9], [104, 104, 7], [24, 102, 6]].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
        ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
        ctx.lineTo(sx - sr, sy);
        ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
        ctx.closePath();
        ctx.fill();
      });
    } else if (pattern === 'runes') {
      ctx.strokeStyle = rgbStr(c3, 0.85);
      ctx.lineWidth = 3.5;
      [[32, 42], [92, 84]].forEach(([rx, ry]) => {
        ctx.strokeRect(rx - 14, ry - 14, 28, 28);
        ctx.beginPath();
        ctx.moveTo(rx, ry - 20);
        ctx.lineTo(rx, ry + 20);
        ctx.stroke();
      });
    } else if (pattern === 'galaxy') {
      const neb = ctx.createRadialGradient(64, 64, 8, 64, 64, 72);
      neb.addColorStop(0, rgbStr(c3, 0.72));
      neb.addColorStop(0.55, rgbStr(c1, 0.55));
      neb.addColorStop(1, rgbStr(c2, 0.92));
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 24; i++) {
        ctx.fillRect((i * 37) % 124, (i * 53) % 124, (i % 3) + 1.5, (i % 3) + 1.5);
      }
    } else if (pattern === 'rainbow') {
      const rb = ctx.createLinearGradient(0, 0, 128, 128);
      rb.addColorStop(0, '#f472b6');
      rb.addColorStop(0.35, '#facc15');
      rb.addColorStop(0.7, '#38bdf8');
      rb.addColorStop(1, '#c084fc');
      ctx.fillStyle = rb;
      ctx.fillRect(0, 0, 128, 128);
    }

    // Subtle organic grain / fur micro-detail
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect((i * 29) % 126, (i * 43) % 126, 2, 4);
    }

    // Shiny variant sparkle overlay
    if (shiny) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      [[18, 22], [68, 16], [112, 48], [32, 84], [88, 108]].forEach(([x, y]) => {
        ctx.fillRect(x - 1, y - 5, 2, 10);
        ctx.fillRect(x - 5, y - 1, 10, 2);
      });
    }

    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function buildExpressiveEye(T, irisHex, pupilHex, scale) {
    const s = scale || 1;
    const g = new T.Group();
    const sclera = new T.Mesh(
      new T.BoxGeometry(0.24 * s, 0.28 * s, 0.06 * s),
      new T.MeshBasicMaterial({ color: 0xffffff })
    );
    const iris = new T.Mesh(
      new T.BoxGeometry(0.18 * s, 0.22 * s, 0.08 * s),
      new T.MeshBasicMaterial({ color: irisHex })
    );
    iris.position.z = 0.015 * s;
    const pupil = new T.Mesh(
      new T.BoxGeometry(0.11 * s, 0.14 * s, 0.095 * s),
      new T.MeshBasicMaterial({ color: pupilHex || 0x0f172a })
    );
    pupil.position.z = 0.024 * s;
    const glint = new T.Mesh(
      new T.BoxGeometry(0.065 * s, 0.065 * s, 0.11 * s),
      new T.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(0.045 * s, 0.055 * s, 0.03 * s);
    g.add(sclera, iris, pupil, glint);
    return g;
  }

  function buildArticulatedLeg(T, mainMat, pawMat, w, h, d, px, py, pz) {
    const piv = new T.Group();
    piv.position.set(px, py, pz);
    const upper = new T.Mesh(new T.BoxGeometry(w, h, d), mainMat);
    upper.position.y = -h * 0.5;
    upper.castShadow = true;
    piv.add(upper);
    const paw = new T.Mesh(new T.BoxGeometry(w * 1.15, h * 0.28, d * 1.28), pawMat);
    paw.position.set(0, -h, d * 0.12);
    piv.add(paw);
    return piv;
  }

  function buildDetailedWing(T, side, span, matMain, matTrim, isFeathered) {
    const piv = new T.Group();
    const s = side < 0 ? -1 : 1;

    if (isFeathered) {
      const inner = new T.Mesh(new T.BoxGeometry(0.75 * span, 0.14, 0.62), matMain);
      inner.position.set(s * 0.38 * span, 0, -0.04);
      inner.castShadow = true;
      piv.add(inner);

      const outer = new T.Mesh(new T.BoxGeometry(0.62 * span, 0.1, 0.44), matTrim);
      outer.position.set(s * 0.96 * span, 0.04, -0.14);
      outer.rotation.y = s * -0.22;
      piv.add(outer);

      for (let i = 0; i < 3; i++) {
        const feather = new T.Mesh(new T.BoxGeometry(0.36 * span, 0.07, 0.16), matTrim);
        feather.position.set(s * (0.45 + i * 0.28) * span, -0.02, -0.34 - i * 0.04);
        feather.rotation.y = s * -0.3;
        piv.add(feather);
      }
    } else {
      // Draconic / Energy Wing with bony arm + membrane
      const spar = new T.Mesh(new T.BoxGeometry(1.15 * span, 0.14, 0.16), matTrim);
      spar.position.set(s * 0.56 * span, 0.12, 0.16);
      spar.rotation.z = s * 0.15;
      piv.add(spar);

      const mem1 = new T.Mesh(new T.BoxGeometry(0.95 * span, 0.08, 0.68), matMain);
      mem1.position.set(s * 0.52 * span, 0.02, -0.14);
      mem1.castShadow = true;
      piv.add(mem1);

      const tip = new T.Mesh(new T.ConeGeometry(0.28 * span, 0.72 * span, 4), matTrim);
      tip.rotation.z = s * -Math.PI / 2;
      tip.position.set(s * 1.18 * span, 0.16, -0.06);
      piv.add(tip);
    }
    return piv;
  }

  // ==================== 2. HIGH-DETAIL PET BUILDER (ALL 7 ARCHETYPES + 4 STAGES) ====================
  function normalizePetInput(petOrSpeciesId, legacyColorHex) {
    const D = B3D.Pets && B3D.Pets.Data;
    if (!D) return null;

    if (petOrSpeciesId && typeof petOrSpeciesId === 'object') {
      const sp = D.SPECIES[petOrSpeciesId.speciesId] || D.SPECIES.dragon;
      return {
        species: sp,
        stage: Number(petOrSpeciesId.stage) || 1,
        branchId: petOrSpeciesId.branchId || null,
        rarity: petOrSpeciesId.rarity || sp.rarity,
        level: Number(petOrSpeciesId.level) || 1,
        nickname: petOrSpeciesId.nickname || sp.name,
        appearance: Object.assign(
          {
            primaryColor: sp.colors.primary,
            secondaryColor: sp.colors.secondary,
            accentColor: sp.colors.accent,
            pattern: sp.pattern,
            shiny: false
          },
          petOrSpeciesId.appearance || {}
        )
      };
    }

    const sp = D.SPECIES[petOrSpeciesId] || D.SPECIES.dragon;
    return {
      species: sp,
      stage: 1,
      branchId: null,
      rarity: sp.rarity,
      level: 1,
      nickname: sp.name,
      appearance: {
        primaryColor: legacyColorHex || sp.colors.primary,
        secondaryColor: sp.colors.secondary,
        accentColor: sp.colors.accent,
        pattern: sp.pattern,
        shiny: false
      }
    };
  }

  function buildAdvancedPet3D(petOrSpeciesId, legacyColorHex) {
    const T = window.THREE;
    const D = B3D.Pets && B3D.Pets.Data;
    const info = normalizePetInput(petOrSpeciesId, legacyColorHex);
    if (!info || !D) return new T.Group();

    const sp = info.species;
    const app = info.appearance;
    const stSpec = D.getStageSpec(sp.id, info.stage, info.branchId);
    const elem = D.ELEMENTS[sp.element] || D.ELEMENTS.fire;
    const rar = D.RARITIES[info.rarity] || D.RARITIES.common;
    const arch = sp.bodyArchetype || 'dragon';

    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    // Materials (Fresh per scene for safe GPU disposal)
    const patternTex = createPetPatternTexture(app.pattern, app.primaryColor, app.secondaryColor, app.accentColor, app.shiny);
    const matBody = new T.MeshStandardMaterial({
      map: patternTex,
      color: app.pattern === 'rainbow' ? 0xffffff : 0xffffff,
      roughness: arch === 'dragon' || arch === 'aquatic' ? 0.26 : 0.48,
      metalness: info.stage >= 3 || app.shiny ? 0.32 : 0.12
    });
    const matBelly = new T.MeshStandardMaterial({ color: app.secondaryColor, roughness: 0.45 });
    const matAccent = new T.MeshStandardMaterial({
      color: app.accentColor,
      emissive: elem.hex,
      emissiveIntensity: info.stage >= 2 ? 0.28 : 0.08,
      roughness: 0.3,
      metalness: 0.35
    });
    const matArmor = new T.MeshStandardMaterial({
      color: info.branchId === 'scholar' ? 0xf8fafc : 0x1e293b,
      emissive: info.branchId === 'scholar' ? elem.hex : 0x000000,
      emissiveIntensity: info.branchId === 'scholar' ? 0.35 : 0,
      metalness: 0.72,
      roughness: 0.22
    });
    const matGold = new T.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.78,
      roughness: 0.18
    });

    const legs = [];
    const headPivot = new T.Group();
    const tailPivot = new T.Group();
    let wingL = null;
    let wingR = null;

    // ---------- BUILD BODY BY ARCHETYPE ----------
    if (arch === 'canine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.78, 1.48), matBody);
      torso.position.y = 0.72; torso.castShadow = true; rig.add(torso);
      const ruff = new T.Mesh(new T.BoxGeometry(1.06, 0.62, 0.56), matBelly);
      ruff.position.set(0, 0.86, 0.58); rig.add(ruff);

      headPivot.position.set(0, 1.18, 0.78);
      const head = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 0.8), matBody);
      head.castShadow = true; headPivot.add(head);
      const snout = new T.Mesh(new T.BoxGeometry(0.46, 0.32, 0.46), matBelly);
      snout.position.set(0, -0.14, 0.52); headPivot.add(snout);
      const nose = new T.Mesh(new T.BoxGeometry(0.18, 0.12, 0.1), new T.MeshBasicMaterial({ color: 0x0f172a }));
      nose.position.set(0, -0.05, 0.76); headPivot.add(nose);
      [-0.28, 0.28].forEach((ex) => {
        const ear = new T.Mesh(new T.ConeGeometry(0.19, 0.54, 4), matAccent);
        ear.position.set(ex, 0.54, -0.05); ear.rotation.z = ex > 0 ? -0.16 : 0.16; headPivot.add(ear);
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.92);
        eye.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(eye);
      });
      rig.add(headPivot);

      tailPivot.position.set(0, 0.88, -0.74);
      const tailMain = new T.Mesh(new T.ConeGeometry(0.32, 1.05, 6), matAccent);
      tailMain.rotation.x = -0.95; tailMain.position.set(0, 0.32, -0.38); tailPivot.add(tailMain);
      rig.add(tailPivot);

      [[-0.34, 0.46, 0.48], [0.34, 0.46, 0.48], [-0.34, 0.46, -0.48], [0.34, 0.46, -0.48]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matBody, matAccent, 0.24, 0.46, 0.24, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
    } else if (arch === 'feline') {
      const torso = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 1.32), matBody);
      torso.position.y = 0.68; torso.castShadow = true; rig.add(torso);
      const belly = new T.Mesh(new T.BoxGeometry(0.58, 0.42, 0.95), matBelly);
      belly.position.set(0, 0.52, 0); rig.add(belly);

      headPivot.position.set(0, 1.12, 0.66);
      const head = new T.Mesh(new T.BoxGeometry(0.88, 0.76, 0.76), matBody);
      head.castShadow = true; headPivot.add(head);
      [-0.32, 0.32].forEach((ex) => {
        const ear = new T.Mesh(new T.ConeGeometry(0.2, 0.44, 4), matAccent);
        ear.position.set(ex, 0.54, 0.04); headPivot.add(ear);
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05);
        eye.position.set(ex * 0.82, 0.04, 0.39); headPivot.add(eye);
      });
      const gem = new T.Mesh(new T.OctahedronGeometry(0.12, 0), matAccent);
      gem.position.set(0, 0.24, 0.4); headPivot.add(gem);
      rig.add(headPivot);

      tailPivot.position.set(0, 0.82, -0.66);
      const t1 = new T.Mesh(new T.BoxGeometry(0.18, 0.68, 0.18), matAccent);
      t1.position.set(0, 0.3, -0.18); t1.rotation.x = -0.45; tailPivot.add(t1);
      const t2 = new T.Mesh(new T.SphereGeometry(0.16, 8, 8), matBelly);
      t2.position.set(0, 0.62, -0.34); tailPivot.add(t2);
      rig.add(tailPivot);

      [[-0.3, 0.42, 0.42], [0.3, 0.42, 0.42], [-0.3, 0.42, -0.42], [0.3, 0.42, -0.42]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matBody, matBelly, 0.22, 0.42, 0.22, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
    } else if (arch === 'aquatic') {
      const body = new T.Mesh(new T.BoxGeometry(0.94, 0.82, 1.65), matBody);
      body.position.y = 0.88; body.castShadow = true; rig.add(body);
      const belly = new T.Mesh(new T.BoxGeometry(0.76, 0.34, 1.48), matBelly);
      belly.position.set(0, 0.56, 0); rig.add(belly);
      const dorsal = new T.Mesh(new T.ConeGeometry(0.28, 0.72, 4), matAccent);
      dorsal.position.set(0, 1.52, -0.1); dorsal.rotation.x = -0.35; rig.add(dorsal);

      headPivot.position.set(0, 0.96, 0.88);
      const head = new T.Mesh(new T.BoxGeometry(0.82, 0.68, 0.72), matBody);
      headPivot.add(head);
      const snout = new T.Mesh(new T.BoxGeometry(0.42, 0.28, 0.48), matBelly);
      snout.position.set(0, -0.1, 0.48); headPivot.add(snout);
      const pearl = new T.Mesh(new T.OctahedronGeometry(0.15, 0), matGold);
      pearl.position.set(0, 0.28, 0.36); headPivot.add(pearl);
      [-0.3, 0.3].forEach((ex) => {
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95);
        eye.position.set(ex, 0.06, 0.37); headPivot.add(eye);
      });
      rig.add(headPivot);

      tailPivot.position.set(0, 0.84, -0.84);
      const fluke = new T.Mesh(new T.BoxGeometry(1.1, 0.14, 0.56), matAccent);
      fluke.position.set(0, 0, -0.35); tailPivot.add(fluke);
      rig.add(tailPivot);

      // Pectoral fins serve as flipper wings
      wingL = new T.Group(); wingL.position.set(-0.52, 0.78, 0.2);
      const flL = new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent); flL.position.x = -0.36; wingL.add(flL);
      rig.add(wingL);
      wingR = new T.Group(); wingR.position.set(0.52, 0.78, 0.2);
      const flR = new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent); flR.position.x = 0.36; wingR.add(flR);
      rig.add(wingR);
    } else if (arch === 'dino') {
      const torso = new T.Mesh(new T.BoxGeometry(1.08, 1.08, 1.32), matBody);
      torso.position.set(0, 0.96, 0); torso.rotation.x = 0.18; torso.castShadow = true; rig.add(torso);
      const belly = new T.Mesh(new T.BoxGeometry(0.76, 0.84, 0.25), matBelly);
      belly.position.set(0, 0.88, 0.62); rig.add(belly);

      headPivot.position.set(0, 1.66, 0.68);
      const head = new T.Mesh(new T.BoxGeometry(0.92, 0.76, 1.15), matBody);
      head.castShadow = true; headPivot.add(head);
      const jaw = new T.Mesh(new T.BoxGeometry(0.76, 0.24, 0.92), matBelly);
      jaw.position.set(0, -0.38, 0.1); headPivot.add(jaw);
      [-0.36, 0.36].forEach((ex) => {
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95);
        eye.position.set(ex, 0.12, 0.58); headPivot.add(eye);
      });
      for (let i = 0; i < 4; i++) {
        const spk = new T.Mesh(new T.ConeGeometry(0.15, 0.34, 4), matAccent);
        spk.position.set(0, 1.56 - i * 0.16, 0.25 - i * 0.35); rig.add(spk);
      }
      rig.add(headPivot);

      tailPivot.position.set(0, 0.82, -0.68);
      const tMesh = new T.Mesh(new T.ConeGeometry(0.42, 1.55, 6), matBody);
      tMesh.rotation.x = -Math.PI / 2 - 0.15; tMesh.position.set(0, -0.05, -0.72); tailPivot.add(tMesh);
      rig.add(tailPivot);

      // Strong hind legs + cute tiny arms
      [[-0.44, 0.62, -0.05], [0.44, 0.62, -0.05]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matBody, matAccent, 0.36, 0.62, 0.42, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
      [-0.58, 0.58].forEach((ax) => {
        const tinyArm = new T.Mesh(new T.BoxGeometry(0.18, 0.38, 0.22), matBody);
        tinyArm.position.set(ax, 1.05, 0.58); tinyArm.rotation.x = -0.6; rig.add(tinyArm);
      });
    } else if (arch === 'avian') {
      const torso = new T.Mesh(new T.BoxGeometry(0.96, 1.04, 1.02), matBody);
      torso.position.y = 0.96; torso.castShadow = true; rig.add(torso);
      const chest = new T.Mesh(new T.BoxGeometry(0.74, 0.78, 0.24), matBelly);
      chest.position.set(0, 0.9, 0.48); rig.add(chest);

      headPivot.position.set(0, 1.66, 0.22);
      const head = new T.Mesh(new T.BoxGeometry(0.84, 0.74, 0.8), matBody);
      head.castShadow = true; headPivot.add(head);
      const beak = new T.Mesh(new T.ConeGeometry(0.2, 0.46, 4), matGold);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.04, 0.58); headPivot.add(beak);
      [-0.3, 0.3].forEach((ex) => {
        const crest = new T.Mesh(new T.ConeGeometry(0.16, 0.46, 4), matAccent);
        crest.position.set(ex, 0.5, -0.06); crest.rotation.z = ex > 0 ? -0.35 : 0.35; headPivot.add(crest);
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05);
        eye.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(eye);
      });
      rig.add(headPivot);

      tailPivot.position.set(0, 0.72, -0.52);
      const tailFan = new T.Mesh(new T.BoxGeometry(0.88, 0.12, 0.85), matAccent);
      tailFan.position.set(0, -0.08, -0.4); tailFan.rotation.x = -0.3; tailPivot.add(tailFan);
      rig.add(tailPivot);

      [[-0.28, 0.48, 0.05], [0.28, 0.48, 0.05]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matGold, matGold, 0.16, 0.48, 0.2, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
    } else if (arch === 'equine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.84, 1.62), matBody);
      torso.position.y = 0.95; torso.castShadow = true; rig.add(torso);
      const neck = new T.Mesh(new T.BoxGeometry(0.52, 0.82, 0.56), matBody);
      neck.position.set(0, 1.44, 0.62); neck.rotation.x = 0.25; rig.add(neck);
      const mane = new T.Mesh(new T.BoxGeometry(0.24, 0.9, 0.28), matBelly);
      mane.position.set(0, 1.54, 0.34); mane.rotation.x = 0.25; rig.add(mane);

      headPivot.position.set(0, 1.88, 0.88);
      const head = new T.Mesh(new T.BoxGeometry(0.66, 0.62, 1.05), matBody);
      head.castShadow = true; headPivot.add(head);
      [-0.26, 0.26].forEach((ex) => {
        const ear = new T.Mesh(new T.ConeGeometry(0.14, 0.38, 4), matBelly);
        ear.position.set(ex, 0.44, -0.2); headPivot.add(ear);
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.9);
        eye.position.set(ex * 1.1, 0.08, 0.53); headPivot.add(eye);
      });
      rig.add(headPivot);

      tailPivot.position.set(0, 1.05, -0.82);
      const flowTail = new T.Mesh(new T.BoxGeometry(0.32, 0.92, 0.26), matBelly);
      flowTail.position.set(0, -0.35, -0.18); flowTail.rotation.x = 0.35; tailPivot.add(flowTail);
      rig.add(tailPivot);

      [[-0.34, 0.64, 0.56], [0.34, 0.64, 0.56], [-0.34, 0.64, -0.56], [0.34, 0.64, -0.56]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matBody, matGold, 0.22, 0.64, 0.22, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
    } else {
      // DRAGON archetype (default for dragon & chrono_leviathan)
      const torso = new T.Mesh(new T.BoxGeometry(1.12, 0.98, 1.52), matBody);
      torso.position.y = 0.92; torso.castShadow = true; rig.add(torso);
      const chest = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 0.26), matBelly);
      chest.position.set(0, 0.86, 0.76); rig.add(chest);
      const neck = new T.Mesh(new T.BoxGeometry(0.62, 0.65, 0.62), matBody);
      neck.position.set(0, 1.44, 0.58); rig.add(neck);

      headPivot.position.set(0, 1.82, 0.78);
      const head = new T.Mesh(new T.BoxGeometry(0.88, 0.72, 0.98), matBody);
      head.castShadow = true; headPivot.add(head);
      const snout = new T.Mesh(new T.BoxGeometry(0.66, 0.4, 0.52), matBody);
      snout.position.set(0, -0.12, 0.64); headPivot.add(snout);
      [-0.32, 0.32].forEach((ex) => {
        const eye = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.96);
        eye.position.set(ex, 0.1, 0.5); headPivot.add(eye);
      });
      rig.add(headPivot);

      tailPivot.position.set(0, 0.84, -0.78);
      const t1 = new T.Mesh(new T.BoxGeometry(0.44, 0.38, 0.95), matBody);
      t1.position.set(0, 0, -0.45); tailPivot.add(t1);
      const tTip = new T.Mesh(new T.ConeGeometry(0.32, 0.72, 4), matAccent);
      tTip.rotation.x = -Math.PI / 2; tTip.position.set(0, 0.04, -1.2); tailPivot.add(tTip);
      rig.add(tailPivot);

      [[-0.42, 0.54, 0.48], [0.42, 0.54, 0.48], [-0.42, 0.54, -0.48], [0.42, 0.54, -0.48]].forEach(([lx, ly, lz]) => {
        const lg = buildArticulatedLeg(T, matBody, matAccent, 0.28, 0.54, 0.28, lx, ly, lz);
        rig.add(lg); legs.push(lg);
      });
    }

    // ---------- EVOLUTION MORPHING PARTS (HORNS, WINGS, ARMOR, CROWN, AURA) ----------
    if (stSpec.hasHorns) {
      const hornH = 0.45 + info.stage * 0.16;
      if (arch === 'equine') {
        const spiral = new T.Mesh(new T.ConeGeometry(0.14, hornH * 1.45, 7), matGold);
        spiral.position.set(0, 0.55, 0.36); spiral.rotation.x = 0.42; headPivot.add(spiral);
      } else {
        [-0.3, 0.3].forEach((hx) => {
          const horn = new T.Mesh(new T.ConeGeometry(0.14, hornH, 5), info.stage >= 3 ? matGold : matAccent);
          horn.position.set(hx, 0.52 + info.stage * 0.06, -0.1);
          horn.rotation.z = hx > 0 ? -0.34 : 0.34;
          horn.rotation.x = -0.25;
          headPivot.add(horn);
        });
      }
    }

    if ((stSpec.hasWings || arch === 'avian') && arch !== 'aquatic') {
      const isFeathered = arch === 'avian' || arch === 'equine' || info.branchId === 'scholar';
      const span = stSpec.wingSpan || 1.0;
      wingL = buildDetailedWing(T, -1, span, matBody, matAccent, isFeathered);
      wingL.position.set(-0.56, 1.12, -0.05);
      rig.add(wingL);

      wingR = buildDetailedWing(T, 1, span, matBody, matAccent, isFeathered);
      wingR.position.set(0.56, 1.12, -0.05);
      rig.add(wingR);
    }

    if (stSpec.hasArmor) {
      // Battle shoulder pauldrons & chest crest
      [-0.64, 0.64].forEach((sx) => {
        const pauldron = new T.Mesh(new T.BoxGeometry(0.36, 0.34, 0.62), matArmor);
        pauldron.position.set(sx, 1.16, 0.32);
        rig.add(pauldron);
      });
      const chestCore = new T.Mesh(new T.OctahedronGeometry(0.24, 0), matAccent);
      chestCore.position.set(0, 1.02, 0.82);
      rig.add(chestCore);
    }

    if (stSpec.hasCrown) {
      const halo = new T.Mesh(
        new T.TorusGeometry(0.46, 0.065, 8, 20),
        matGold
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.88, 0);
      headPivot.add(halo);
    }

    // Aura Ring & Orbiting Elemental Crystals for Evolved / High-Rarity / Shiny Pets
    let auraRing = null;
    const orbiters = [];
    const showAura = stSpec.auraIntensity > 0 || rar.rank >= 5 || app.shiny;
    if (showAura) {
      auraRing = new T.Mesh(
        new T.RingGeometry(0.95, 1.24, 24),
        new T.MeshBasicMaterial({
          color: app.shiny ? 0xfef08a : elem.hex,
          transparent: true,
          opacity: Math.max(0.45, stSpec.auraIntensity || 0.55),
          side: T.DoubleSide
        })
      );
      auraRing.rotation.x = -Math.PI / 2;
      auraRing.position.y = 0.08;
      root.add(auraRing);

      if (info.stage >= 3 || rar.rank >= 6) {
        const orbCount = info.stage >= 4 ? 4 : 2;
        const orbMat = new T.MeshBasicMaterial({ color: elem.hex });
        for (let i = 0; i < orbCount; i++) {
          const orb = new T.Mesh(new T.OctahedronGeometry(0.18, 0), orbMat);
          root.add(orb);
          orbiters.push({ mesh: orb, phase: (i / orbCount) * Math.PI * 2 });
        }
      }
    }

    const baseScale = stSpec.scale || 1.0;
    rig.scale.setScalar(baseScale);

    root.userData = {
      // Legacy compatibility fields
      petType: sp.id,
      bodyMat: matBody,
      wingL,
      wingR,
      tail: tailPivot,
      // Advanced Phase 4B rig fields
      rig,
      accentMat: matAccent,
      headPivot,
      tailPivot,
      legs,
      auraRing,
      orbiters,
      speciesId: sp.id,
      pattern: app.pattern,
      canFly: Boolean(stSpec.canFly || arch === 'avian' || arch === 'aquatic'),
      stage: info.stage,
      branchId: info.branchId,
      rarity: info.rarity,
      element: sp.element,
      baseScale,
      animState: 'idle',
      attackTimer: 0,
      emoteTimer: 0,
      emoteKind: 'happy'
    };

    return root;
  }

  // ==================== 3. 7-STATE ANIMATION CONTROLLER ====================
  function triggerAttackAnim(petGroup) {
    if (!petGroup || !petGroup.userData) return;
    petGroup.userData.attackTimer = 0.65;
  }

  function triggerEmote(petGroup, kind) {
    if (!petGroup || !petGroup.userData) return;
    petGroup.userData.emoteTimer = 1.2;
    petGroup.userData.emoteKind = kind || 'happy';
  }

  /**
   * อัปเดตแอนิเมชันครบ 7 สถานะ: idle | walk | run | jump | fly | attack | emote
   */
  function animate(petGroup, state, dt, elapsed) {
    if (!petGroup || !petGroup.userData || !petGroup.userData.rig) return;
    const u = petGroup.userData;
    const rig = u.rig;
    const t = elapsed || 0;

    // Auto-override state when attack/emote timer active
    let activeState = state || 'idle';
    if (u.attackTimer > 0) {
      u.attackTimer = Math.max(0, u.attackTimer - dt);
      activeState = 'attack';
    } else if (u.emoteTimer > 0) {
      u.emoteTimer = Math.max(0, u.emoteTimer - dt);
      activeState = 'emote';
    }
    u.animState = activeState;

    // Reset base transforms smoothly
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);

    // Rainbow shimmer for rainbow pattern
    if (u.pattern === 'rainbow' && u.bodyMat) {
      u.bodyMat.color.setHSL((t * 0.22) % 1, 0.35, 0.92);
    }

    // Aura & Orbiting Crystals
    if (u.auraRing) u.auraRing.rotation.z += dt * (activeState === 'attack' ? 4.2 : 1.4);
    if (u.orbiters && u.orbiters.length) {
      u.orbiters.forEach((o) => {
        const ang = t * 2.4 + o.phase;
        o.mesh.position.set(Math.cos(ang) * 1.45, 1.15 + Math.sin(t * 3 + o.phase) * 0.35, Math.sin(ang) * 1.45);
        o.mesh.rotation.y += dt * 3;
      });
    }

    // Tail wag baseline
    if (u.tailPivot) {
      u.tailPivot.rotation.y = Math.sin(t * (activeState === 'run' ? 11 : 4.5)) * 0.32;
    }

    // State-specific choreography
    if (activeState === 'attack') {
      const prog = 1 - u.attackTimer / 0.65; // 0 -> 1
      const lunge = Math.sin(prog * Math.PI);
      rig.position.z = lunge * 1.35;
      rig.position.y = lunge * 0.55;
      rig.rotation.x = lunge * 0.32;
      if (u.wingL && u.wingR) {
        u.wingL.rotation.z = 0.65 - lunge * 1.1;
        u.wingR.rotation.z = -(0.65 - lunge * 1.1);
      }
      if (u.headPivot) u.headPivot.rotation.x = -lunge * 0.25;
    } else if (activeState === 'emote') {
      const hop = Math.abs(Math.sin(t * 10)) * 0.62;
      rig.position.y = hop;
      rig.rotation.y = u.emoteKind === 'cheer' ? Math.sin(t * 12) * 0.45 : Math.sin(t * 8) * 0.22;
      if (u.headPivot) u.headPivot.rotation.z = Math.sin(t * 10) * 0.25;
      if (u.wingL && u.wingR) {
        const fl = Math.sin(t * 18) * 0.65;
        u.wingL.rotation.z = fl;
        u.wingR.rotation.z = -fl;
      }
    } else if (activeState === 'jump') {
      rig.position.y = 0.28;
      rig.rotation.x = -0.22;
      u.legs.forEach((lg) => { lg.rotation.x = 0.55; });
      if (u.wingL && u.wingR) {
        u.wingL.rotation.z = 0.55;
        u.wingR.rotation.z = -0.55;
      }
    } else if (activeState === 'fly') {
      rig.position.y = 0.72 + Math.sin(t * 4.2) * 0.28;
      rig.rotation.x = 0.14;
      u.legs.forEach((lg) => { lg.rotation.x = 0.35; });
      if (u.wingL && u.wingR) {
        const fl = Math.sin(t * 13) * 0.58;
        u.wingL.rotation.z = fl;
        u.wingR.rotation.z = -fl;
      }
    } else if (activeState === 'walk' || activeState === 'run') {
      const isRun = activeState === 'run';
      const freq = isRun ? 15 : 9;
      const amp = isRun ? 0.78 : 0.48;
      rig.position.y = Math.abs(Math.sin(t * freq)) * (isRun ? 0.22 : 0.1);
      rig.rotation.x = isRun ? 0.12 : 0.04;
      u.legs.forEach((lg, idx) => {
        const sign = idx % 2 === 0 ? 1 : -1;
        lg.rotation.x = Math.sin(t * freq) * amp * sign;
      });
      if (u.wingL && u.wingR) {
        const fl = Math.sin(t * (isRun ? 14 : 8)) * (u.canFly ? 0.45 : 0.2);
        u.wingL.rotation.z = fl;
        u.wingR.rotation.z = -fl;
      }
    } else {
      // idle breathing + hover if flying archetype
      const hoverY = u.canFly ? (0.45 + Math.sin(t * 3.5) * 0.2) : (Math.sin(t * 3.2) * 0.04);
      rig.position.y = hoverY;
      if (u.headPivot) {
        u.headPivot.rotation.y = Math.sin(t * 1.4) * 0.18;
        u.headPivot.rotation.x = Math.sin(t * 2.2) * 0.06;
      }
      u.legs.forEach((lg) => { lg.rotation.x *= 0.82; });
      if (u.wingL && u.wingR) {
        const fl = Math.sin(t * (u.canFly ? 9 : 4)) * (u.canFly ? 0.38 : 0.1);
        u.wingL.rotation.z = fl;
        u.wingR.rotation.z = -fl;
      }
    }
  }

  // ==================== 4. SPECIES-SPECIFIC SYNTHESIZED PET CRIES ====================
  function playPetCry(speciesId, mood) {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    const D = B3D.Pets && B3D.Pets.Data;
    const sp = (D && D.SPECIES[speciesId]) || { bodyArchetype: 'dragon', voicePitch: 360 };
    const A = B3D.Assets;
    let ctx = null;
    if (A && A.Music && typeof A.Music.ensureContext === 'function') {
      if (A.Music.muted) return;
      ctx = A.Music.ensureContext();
    } else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = window.__b3dAudio || new AC();
      window.__b3dAudio = ctx;
    }
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const base = sp.voicePitch || 400;
    const pitchMult = mood === 'happy' ? 1.18 : (mood === 'hurt' ? 0.78 : (mood === 'evolve' ? 1.35 : 1.0));
    const f0 = base * pitchMult;

    const chirp = (fStart, fEnd, dur, wave, vol, delay) => {
      const t = now + (delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave || 'triangle';
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t + dur);
      g.gain.setValueAtTime(vol || 0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    const arch = sp.bodyArchetype;
    if (arch === 'canine') {
      chirp(f0 * 0.9, f0 * 1.35, 0.09, 'sawtooth', 0.09, 0);
      chirp(f0 * 1.1, f0 * 0.75, 0.12, 'triangle', 0.1, 0.11);
    } else if (arch === 'feline') {
      chirp(f0 * 0.85, f0 * 1.28, 0.14, 'sine', 0.11, 0);
      chirp(f0 * 1.28, f0 * 0.92, 0.22, 'triangle', 0.1, 0.14);
    } else if (arch === 'aquatic') {
      chirp(f0, f0 * 1.65, 0.08, 'sine', 0.1, 0);
      chirp(f0 * 1.3, f0 * 1.9, 0.1, 'sine', 0.1, 0.09);
      chirp(f0 * 1.7, f0 * 1.2, 0.14, 'sine', 0.09, 0.2);
    } else if (arch === 'dino') {
      chirp(f0 * 1.1, f0 * 0.52, 0.34, 'sawtooth', 0.13, 0);
      chirp(f0 * 0.65, f0 * 0.42, 0.28, 'square', 0.07, 0.06);
    } else if (arch === 'avian') {
      chirp(f0 * 1.4, f0 * 0.88, 0.13, 'triangle', 0.11, 0);
      chirp(f0 * 1.55, f0 * 1.15, 0.18, 'sine', 0.1, 0.14);
    } else if (arch === 'equine') {
      chirp(f0 * 0.9, f0 * 1.5, 0.16, 'sine', 0.1, 0);
      chirp(f0 * 1.5, f0 * 1.85, 0.22, 'triangle', 0.1, 0.15);
    } else {
      // dragon resonant roar
      chirp(f0 * 1.25, f0 * 0.58, 0.36, 'sawtooth', 0.12, 0);
      chirp(f0 * 1.8, f0 * 0.9, 0.32, 'triangle', 0.08, 0.04);
    }
  }

  // ==================== 5. EVOLUTION 3D CUTSCENE VFX HELPER ====================
  function createEvolutionEffect(scene, originPos, elementHex) {
    const T = window.THREE;
    const grp = new T.Group();
    grp.position.copy(originPos);

    const col = elementHex || 0xfacc15;
    const pillar = new T.Mesh(
      new T.CylinderGeometry(1.4, 2.2, 16, 16, 1, true),
      new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, side: T.DoubleSide })
    );
    pillar.position.y = 8;
    grp.add(pillar);

    const ring1 = new T.Mesh(
      new T.TorusGeometry(2.2, 0.16, 8, 24),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    ring1.rotation.x = Math.PI / 2;
    grp.add(ring1);

    const ring2 = ring1.clone();
    ring2.position.y = 2.0;
    grp.add(ring2);

    scene.add(grp);
    let age = 0;
    const duration = 2.0;

    return {
      update(dt) {
        age += dt;
        const p = Math.min(1, age / duration);
        pillar.rotation.y += dt * 4.5;
        pillar.material.opacity = Math.max(0, 0.5 * (1 - p));
        ring1.position.y = p * 7.5;
        ring1.scale.setScalar(1 + p * 1.4);
        ring1.material.opacity = Math.max(0, 1 - p);
        ring2.position.y = (1 - p) * 5.0;
        ring2.scale.setScalar(1.6 - p * 0.7);
        ring2.material.opacity = Math.max(0, 1 - p);
        if (age >= duration) {
          scene.remove(grp);
          return false;
        }
        return true;
      }
    };
  }

  B3D.Pets.Models = {
    createPetPatternTexture,
    buildAdvancedPet3D,
    animate,
    triggerAttackAnim,
    triggerEmote,
    playPetCry,
    createEvolutionEffect
  };
})();