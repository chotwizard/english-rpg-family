/**
 * blox3d/zones/plazaZone.js (Phase 4C Production — 5x Grand City Main Hub)
 * Scale: 250x250 (~5x Area of 112x112)
 * Districts:
 *   - Center: Grand Fountain Square, Supercar Ring Road, 4 Jump Ramps, 16 ABC Coins, 4 Speed Boost Pads
 *   - North:  Grand 6-Zone Portal Promenade
 *   - West:   Pet District (Brookhaven Grand Villa, Pet Barn, 4-Pet Showcase, Hatchery & Evolution Sanctuary)
 *   - East:   Pet Battle Colosseum (3D Stadium, Live Exhibition Pets, Ranked Leaderboard & PvP Entry)
 *   - South:  Trophy & English Hall of Fame, Rare Pet Exchange Stall & Hidden Secret Chrono Shrine
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  // 16 Alphabet Road Coins distributed along the expanded ±34 Supercar Ring Road
  const PLAZA_ABC_COINS = [
    { l: 'A', w: 'Apple',     x: 34,  z: -24 }, { l: 'B', w: 'Ball',      x: 34,  z: -8  },
    { l: 'C', w: 'Cat',       x: 34,  z: 22  }, { l: 'D', w: 'Dog',       x: 24,  z: 34  },
    { l: 'E', w: 'Egg',       x: 8,   z: 34  }, { l: 'F', w: 'Fish',      x: -22, z: 34  },
    { l: 'G', w: 'Green',     x: -34, z: 24  }, { l: 'H', w: 'Happy',     x: -34, z: 8   },
    { l: 'I', w: 'Ice Cream', x: -34, z: -22 }, { l: 'J', w: 'Jump',      x: -24, z: -34 },
    { l: 'K', w: 'King',      x: -8,  z: -34 }, { l: 'L', w: 'Lion',      x: 22,  z: -34 },
    { l: 'M', w: 'Magic',     x: 0,   z: -54 }, { l: 'N', w: 'Night',     x: 0,   z: 54  },
    { l: 'R', w: 'Rocket',    x: -54, z: 0   }, { l: 'S', w: 'Star',      x: 50,  z: 0   }
  ];

  // Semicircular Grand Portal Promenade (North District) — All 6 Independent Worlds
  const PORTAL_LAYOUT = [
    { id: 'forest', x: -50, z: -74 },
    { id: 'desert', x: -30, z: -86 },
    { id: 'island', x: -10, z: -92 },
    { id: 'cafe',   x: 10,  z: -92 },
    { id: 'obby',   x: 30,  z: -86 },
    { id: 'pier',   x: 50,  z: -74 }
  ];

  // 4 Speed Boost Pads along the 4 main avenues for rapid foot/car travel across the 250x250 hub
  const SPEED_PADS = [
    { x: 0,   z: -44, rotY: 0 },
    { x: 0,   z: 44,  rotY: Math.PI },
    { x: -44, z: 0,   rotY: Math.PI / 2 },
    { x: 44,  z: 0,   rotY: -Math.PI / 2 }
  ];

  // ==================== ARCHITECTURAL BUILDERS ====================
  function buildGrandFountain(T, A) {
    const g = new T.Group();
    const marbleMat = A.createPBRStudMaterial(0xe2e8f0, 4, 2, { roughness: 0.32 });
    const trimMat = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.72, roughness: 0.22 });
    const waterMat = new T.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.42, roughness: 0.1, metalness: 0.18
    });

    const basin1 = new T.Mesh(new T.CylinderGeometry(7.2, 7.8, 0.9, 20), marbleMat);
    basin1.position.y = 0.45; basin1.receiveShadow = true; basin1.castShadow = true; g.add(basin1);
    const pool1 = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, 0.75, 20), waterMat);
    pool1.position.y = 0.6; g.add(pool1);

    const tier2 = new T.Mesh(new T.CylinderGeometry(3.8, 4.4, 1.4, 16), marbleMat);
    tier2.position.y = 1.6; tier2.castShadow = true; g.add(tier2);
    const pool2 = new T.Mesh(new T.CylinderGeometry(3.2, 3.2, 0.35, 16), waterMat);
    pool2.position.y = 2.35; g.add(pool2);

    const spire = new T.Mesh(new T.CylinderGeometry(0.9, 1.4, 2.8, 12), marbleMat);
    spire.position.y = 3.6; g.add(spire);
    const goldRing = new T.Mesh(new T.TorusGeometry(2.4, 0.16, 8, 28), trimMat);
    goldRing.rotation.x = Math.PI / 2; goldRing.position.y = 5.4; g.add(goldRing);

    const crystal = new T.Mesh(
      new T.OctahedronGeometry(1.55, 0),
      new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.75, metalness: 0.55, roughness: 0.15 })
    );
    crystal.position.y = 6.2; g.add(crystal);

    g.userData = { crystal, goldRing };
    return g;
  }

  function buildGrandPortalGate(T, A, meta, statusText) {
    const g = new T.Group();
    const stoneMat = A.createPBRStudMaterial(0xe2e8f0, 2, 2, { roughness: 0.42 });
    const trimMat = new T.MeshStandardMaterial({ color: meta.color, metalness: 0.48, roughness: 0.24 });
    const glowMat = new T.MeshStandardMaterial({
      color: meta.color, emissive: meta.color, emissiveIntensity: 0.88, transparent: true, opacity: 0.88
    });
    const vortexMat = new T.MeshBasicMaterial({
      color: meta.color, transparent: true, opacity: 0.3, side: T.DoubleSide
    });

    const step1 = new T.Mesh(new T.CylinderGeometry(5.6, 6.2, 0.48, 18), stoneMat);
    step1.position.y = 0.24; step1.receiveShadow = true; g.add(step1);
    const step2 = new T.Mesh(new T.CylinderGeometry(4.4, 4.8, 0.36, 18), trimMat);
    step2.position.y = 0.62; step2.receiveShadow = true; g.add(step2);

    [-3.4, 3.4].forEach((px) => {
      const col = new T.Mesh(new T.BoxGeometry(1.25, 7.6, 1.25), stoneMat);
      col.position.set(px, 4.35, 0); col.castShadow = true; g.add(col);
      const cap = new T.Mesh(new T.BoxGeometry(1.6, 0.6, 1.6), trimMat);
      cap.position.set(px, 8.35, 0); g.add(cap);
    });

    const lintel = new T.Mesh(new T.BoxGeometry(8.8, 1.1, 1.5), stoneMat);
    lintel.position.set(0, 8.8, 0); lintel.castShadow = true; g.add(lintel);

    const ring = new T.Mesh(new T.TorusGeometry(2.65, 0.28, 10, 26), glowMat);
    ring.position.set(0, 4.5, 0); g.add(ring);
    const vortex = new T.Mesh(new T.CircleGeometry(2.45, 22), vortexMat);
    vortex.position.set(0, 4.5, 0); g.add(vortex);
    const core = new T.Mesh(new T.OctahedronGeometry(0.95, 0), glowMat);
    core.position.set(0, 4.5, 0); g.add(core);

    const hexStr = '#' + meta.color.toString(16).padStart(6, '0');
    const sign = A.createBillboardSign(
      [meta.icon + ' ' + meta.thName, meta.name.toUpperCase(), statusText],
      '#0f172a',
      hexStr,
      7.6,
      2.8
    );
    sign.position.set(0, 11.0, 0.2);
    g.add(sign);

    g.userData = { ring, core, vortex, zoneId: meta.id };
    return g;
  }

  function buildBrookhavenGrandVilla(T, A) {
    const g = new T.Group();
    const wallMat = A.createPBRStudMaterial(0xf472b6, 5, 3, { roughness: 0.45 });
    const trimMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const roofMat = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 });
    const winMat = new T.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35, roughness: 0.1 });
    const woodMat = new T.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 });

    // Ground floor & raised patio
    const patio = new T.Mesh(new T.BoxGeometry(18, 0.5, 16), A.createPBRStudMaterial(0xe2e8f0, 5, 4));
    patio.position.y = 0.25; patio.receiveShadow = true; g.add(patio);

    const floor1 = new T.Mesh(new T.BoxGeometry(15, 5.2, 11), wallMat);
    floor1.position.set(0, 3.1, -1.2); floor1.castShadow = true; floor1.receiveShadow = true; g.add(floor1);

    // Second story + front balcony
    const floor2 = new T.Mesh(new T.BoxGeometry(11.5, 4.4, 8.6), trimMat);
    floor2.position.set(0, 7.9, -2.0); floor2.castShadow = true; g.add(floor2);

    const balcony = new T.Mesh(new T.BoxGeometry(11.8, 0.35, 3.2), trimMat);
    balcony.position.set(0, 5.85, 3.4); g.add(balcony);
    const balcRail = new T.Mesh(new T.BoxGeometry(11.8, 1.0, 0.22), roofMat);
    balcRail.position.set(0, 6.5, 4.9); g.add(balcRail);

    // Pitched Roof + Chimney
    const roof = new T.Mesh(new T.ConeGeometry(9.6, 4.2, 4), roofMat);
    roof.position.set(0, 12.1, -2.0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
    const chimney = new T.Mesh(new T.BoxGeometry(1.4, 3.4, 1.4), new T.MeshStandardMaterial({ color: 0x991b1b }));
    chimney.position.set(3.8, 11.4, -3.5); g.add(chimney);

    // Door & glowing windows
    const door = new T.Mesh(new T.BoxGeometry(2.4, 3.6, 0.35), woodMat);
    door.position.set(0, 2.3, 4.35); g.add(door);
    [[-4.4, 3.0, 4.35], [4.4, 3.0, 4.35], [-3.2, 8.0, 2.35], [0, 8.0, 2.35], [3.2, 8.0, 2.35]].forEach(([wx, wy, wz]) => {
      const win = new T.Mesh(new T.BoxGeometry(2.1, 1.6, 0.22), winMat);
      win.position.set(wx, wy, wz); g.add(win);
    });

    const sign = A.createBillboardSign(['🏡 BROOKHAVEN GRAND VILLA', 'บ้านพักฮีโร่แห่ง Blox Plaza'], '#831843', '#facc15', 7.2, 2.1);
    sign.position.set(0, 14.8, 1.5);
    g.add(sign);

    return g;
  }

  function buildPetBarnBuilding(T, A) {
    const g = new T.Group();
    const redMat = A.createPBRStudMaterial(0xef4444, 4, 3, { roughness: 0.48 });
    const whiteMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 });

    const deck = new T.Mesh(new T.BoxGeometry(14, 0.45, 13), A.createPBRStudMaterial(0xfef3c7, 4, 4));
    deck.position.y = 0.22; deck.receiveShadow = true; g.add(deck);

    const body = new T.Mesh(new T.BoxGeometry(11.5, 6.2, 9.2), redMat);
    body.position.set(0, 3.5, -0.5); body.castShadow = true; g.add(body);

    const roof = new T.Mesh(new T.ConeGeometry(9.2, 3.8, 4), whiteMat);
    roof.position.set(0, 8.4, -0.5); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);

    const gate = new T.Mesh(new T.BoxGeometry(3.8, 3.8, 0.35), goldMat);
    gate.position.set(0, 2.35, 4.15); g.add(gate);

    // Decorative white barn cross-trim
    const cross1 = new T.Mesh(new T.BoxGeometry(3.8, 0.26, 0.42), whiteMat);
    cross1.position.set(0, 2.35, 4.2); cross1.rotation.z = 0.72; g.add(cross1);
    const cross2 = new T.Mesh(new T.BoxGeometry(3.8, 0.26, 0.42), whiteMat);
    cross2.position.set(0, 2.35, 4.2); cross2.rotation.z = -0.72; g.add(cross2);

    const sign = A.createBillboardSign(['🐾 GRAND PET BARN', 'จัดทีมสัตว์เลี้ยง & ฝึกคำศัพท์เพิ่ม XP'], '#7f1d1d', '#fde047', 7.4, 2.2);
    sign.position.set(0, 10.8, 2.2);
    g.add(sign);

    return g;
  }

  function buildPetShowcasePlaza(T, A, store) {
    const g = new T.Group();
    const stageMat = A.createPBRStudMaterial(0xf472b6, 4, 4, { roughness: 0.32 });
    const marbleMat = A.createPBRStudMaterial(0xf8fafc, 4, 4, { roughness: 0.28 });
    const trimMat = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.65, roughness: 0.22 });

    const outer = new T.Mesh(new T.CylinderGeometry(10.5, 11.4, 0.55, 24), marbleMat);
    outer.position.y = 0.28; outer.receiveShadow = true; g.add(outer);

    const inner = new T.Mesh(new T.CylinderGeometry(8.2, 8.6, 0.45, 24), stageMat);
    inner.position.y = 0.72; inner.receiveShadow = true; g.add(inner);

    const rim = new T.Mesh(new T.TorusGeometry(8.2, 0.18, 8, 32), trimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.98; g.add(rim);

    // 4 Pedestals around stage
    const pedCoords = [[-4.2, -3.5], [4.2, -3.5], [-4.2, 3.5], [4.2, 3.5]];
    const pedMeshes = [];
    pedCoords.forEach(([px, pz]) => {
      const ped = new T.Mesh(
        new T.CylinderGeometry(1.65, 1.9, 0.95, 12),
        new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.35 })
      );
      ped.position.set(px, 1.4, pz); ped.castShadow = true; g.add(ped);
      const pRing = new T.Mesh(new T.TorusGeometry(1.65, 0.1, 6, 18), trimMat);
      pRing.rotation.x = Math.PI / 2; pRing.position.set(px, 1.9, pz); g.add(pRing);
      pedMeshes.push({ x: px, z: pz, ped });
    });

    const petsHolder = new T.Group();
    g.add(petsHolder);

    const sign = A.createBillboardSign(['✨ PET SHOWCASE PLAZA', 'จัดแสดงคู่หูตัวโปรด 4 อันดับของคุณ'], '#4c1d95', '#f472b6', 8.4, 2.4);
    sign.position.set(0, 7.6, -7.2);
    g.add(sign);

    const showcasePets = [];

    function populateShowcase() {
      while (petsHolder.children.length > 0) petsHolder.remove(petsHolder.children[0]);
      showcasePets.length = 0;

      const PM = B3D.Pets && B3D.Pets.Manager;
      const PMod = B3D.Pets && B3D.Pets.Models;
      let entries = [];

      if (PM) {
        const ap = PM.ensureStore();
        const uids = (ap.showcaseUids && ap.showcaseUids.length) ? ap.showcaseUids : [ap.equippedUid];
        entries = uids.map((uid) => PM.getPetByUid(uid)).filter(Boolean).slice(0, 4);
      }

      // เติมด้วยสายพันธุ์มาตรฐานหากมีในทีมน้อยกว่า 4 ตัว
      const fallbackTypes = ['dragon', 'cat', 'dino', 'unicorn'];
      for (let i = 0; i < 4; i++) {
        const petRec = entries[i] || null;
        const specId = petRec ? petRec.speciesId : fallbackTypes[i];
        const mesh = (PMod && petRec)
          ? PMod.buildAdvancedPet3D(petRec)
          : A.buildPetModel3D(specId, petRec ? petRec.appearance.primaryColor : null);
        const pc = pedCoords[i];
        const baseY = 2.05;
        mesh.position.set(pc[0], baseY, pc[1]);
        mesh.lookAt(0, baseY, 12);
        petsHolder.add(mesh);

        const labelName = petRec
          ? (petRec.nickname + ' Lv.' + petRec.level + ' ★' + petRec.stage)
          : (A.PET_TYPES_3D.find((x) => x.id === specId)?.name || specId);
        showcasePets.push({ mesh, baseY, phase: i * 1.4, petRec, specId, labelName, x: pc[0], z: pc[1] });
      }
    }

    populateShowcase();
    g.userData = { showcasePets, populateShowcase };
    return g;
  }

  function buildHatcheryAndEvolutionSanctuary(T, A, store) {
    const g = new T.Group();
    const stoneMat = A.createPBRStudMaterial(0x1e293b, 5, 4, { roughness: 0.45 });
    const cyanMat = new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.18 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.5, metalness: 0.65, roughness: 0.2 });
    const glassMat = new T.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.2 });

    // Unified Sanctuary Terrace (26 x 16)
    const terrace = new T.Mesh(new T.BoxGeometry(26, 0.5, 16), stoneMat);
    terrace.position.y = 0.25; terrace.receiveShadow = true; g.add(terrace);

    // LEFT HALF (-6, 0): 3 Timed Egg Incubator Pods
    const pods = [];
    [-10, -6, -2].forEach((ix, idx) => {
      const pod = new T.Group();
      const base = new T.Mesh(new T.CylinderGeometry(1.5, 1.8, 0.9, 14), cyanMat);
      base.position.y = 0.7; pod.add(base);
      const dome = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 3.2, 14, 1, true), glassMat);
      dome.position.y = 2.6; pod.add(dome);
      const cap = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, 0.32, 14), cyanMat);
      cap.position.y = 4.3; pod.add(cap);
      const eggHolder = new T.Group();
      eggHolder.position.y = 1.25;
      pod.add(eggHolder);
      pod.position.set(ix, 0.2, -1.5);
      g.add(pod);
      pods.push({ idx, pod, eggHolder });
    });

    const hatchSign = A.createBillboardSign(['🥚 HATCHERY & INCUBATOR', 'ฟักไข่ 3 ช่อง • ฝึกภาษาช่วยเร่งเวลา!'], '#0c4a6e', '#38bdf8', 8.0, 2.2);
    hatchSign.position.set(-6, 6.8, -5.2);
    g.add(hatchSign);

    // RIGHT HALF (+7, 0): Digital Evolution Altar
    const altar = new T.Group();
    const altarBase = new T.Mesh(new T.CylinderGeometry(4.6, 5.2, 0.75, 16), goldMat);
    altarBase.position.y = 0.6; altarBase.receiveShadow = true; altar.add(altarBase);
    const runeRing = new T.Mesh(
      new T.TorusGeometry(4.1, 0.16, 8, 28),
      new T.MeshBasicMaterial({ color: 0xfef08a })
    );
    runeRing.rotation.x = Math.PI / 2; runeRing.position.y = 1.15; altar.add(runeRing);

    const evoCrystal = new T.Mesh(
      new T.OctahedronGeometry(1.25, 0),
      new T.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.75, metalness: 0.4 })
    );
    evoCrystal.position.y = 5.2; altar.add(evoCrystal);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new T.Mesh(new T.BoxGeometry(0.85, 5.0, 0.85), stoneMat);
      col.position.set(Math.cos(a) * 4.2, 3.0, Math.sin(a) * 4.2); col.castShadow = true; altar.add(col);
      const tip = new T.Mesh(new T.OctahedronGeometry(0.45, 0), goldMat);
      tip.position.set(Math.cos(a) * 4.2, 5.9, Math.sin(a) * 4.2); altar.add(tip);
    }
    altar.position.set(7.0, 0.2, -0.5);
    g.add(altar);

    const evoSign = A.createBillboardSign(['✨ EVOLUTION SANCTUARY', 'วิวัฒนาการ 4 ขั้น แตกสาย Striker / Scholar'], '#581c87', '#facc15', 8.4, 2.2);
    evoSign.position.set(7.0, 7.6, -5.2);
    g.add(evoSign);

    function refreshIncubators() {
      const PM = B3D.Pets && B3D.Pets.Manager;
      const PD = B3D.Pets && B3D.Pets.Data;
      const incList = PM ? PM.ensureStore().incubators : [];
      pods.forEach((p, idx) => {
        while (p.eggHolder.children.length > 0) p.eggHolder.remove(p.eggHolder.children[0]);
        const eggRec = incList[idx];
        if (eggRec && PD) {
          const spec = PD.EGG_CATALOG[eggRec.eggTypeId] || PD.EGG_CATALOG.standard_egg;
          const m = A.createEgg3DMesh(T, { hex: eggRec.legacyColorHex || spec.hex });
          m.scale.setScalar(0.82);
          p.eggHolder.add(m);
        }
      });
    }

    refreshIncubators();
    g.userData = { runeRing, evoCrystal, pods, refreshIncubators };
    return g;
  }

  function buildPetBattleColosseum(T, A, store) {
    const g = new T.Group();
    const stoneMat = A.createPBRStudMaterial(0xe2e8f0, 4, 3, { roughness: 0.55 });
    const darkMat = new T.MeshStandardMaterial({
      map: A.createSurfaceTexture('stone', '#334155', '#1e293b', 10, 10),
      roughness: 0.7
    });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.24 });

    // Raised Arena Floor (Radius 25)
    const floor = new T.Mesh(new T.CylinderGeometry(25, 26.5, 0.65, 32), darkMat);
    floor.position.y = 0.32; floor.receiveShadow = true; g.add(floor);

    // Center Battle Line & Elemental Combat Rings
    const centerRing = new T.Mesh(
      new T.RingGeometry(15.2, 16.0, 36),
      new T.MeshBasicMaterial({ color: 0xf43f5e, side: T.DoubleSide, transparent: true, opacity: 0.72 })
    );
    centerRing.rotation.x = -Math.PI / 2; centerRing.position.y = 0.68; g.add(centerRing);

    const p1Ring = new T.Mesh(
      new T.RingGeometry(3.2, 3.7, 24),
      new T.MeshBasicMaterial({ color: 0x38bdf8, side: T.DoubleSide })
    );
    p1Ring.rotation.x = -Math.PI / 2; p1Ring.position.set(-7.5, 0.69, 0); g.add(p1Ring);

    const p2Ring = new T.Mesh(
      new T.RingGeometry(3.2, 3.7, 24),
      new T.MeshBasicMaterial({ color: 0xf97316, side: T.DoubleSide })
    );
    p2Ring.rotation.x = -Math.PI / 2; p2Ring.position.set(7.5, 0.69, 0); g.add(p2Ring);

    // Instanced Perimeter Colosseum Pillars (20 pillars leaving West entrance open!)
    const colGeo = new T.CylinderGeometry(1.1, 1.3, 10.5, 10);
    const colPositions = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      // Leave West entrance (ang ~ PI) wide open for players & cars
      if (Math.abs(ang - Math.PI) < 0.42) continue;
      colPositions.push([Math.cos(ang) * 23.2, Math.sin(ang) * 23.2, ang]);
    }
    const pillars = new T.InstancedMesh(colGeo, stoneMat, colPositions.length);
    pillars.castShadow = true;
    const dummy = new T.Object3D();
    colPositions.forEach(([cx, cz, ang], i) => {
      dummy.position.set(cx, 5.6, cz);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pillars.setMatrixAt(i, dummy.matrix);
    });
    pillars.instanceMatrix.needsUpdate = true;
    g.add(pillars);

    // Upper Crown Ring & Entrance Arch on West side
    const crownRing = new T.Mesh(new T.TorusGeometry(23.2, 0.9, 8, 36), stoneMat);
    crownRing.rotation.x = Math.PI / 2; crownRing.position.y = 11.1; g.add(crownRing);

    // Ranked Leaderboard Jumbotron facing West entrance
    const PM = B3D.Pets && B3D.Pets.Manager;
    const rk = PM ? PM.ensureStore().ranked : { rating: 1000, wins: 0, losses: 0 };
    const jumbo = A.createBillboardSign(
      [
        '⚔️ PET BATTLE COLOSSEUM (ONLINE PvP)',
        '🏆 Ranked Rating: ' + rk.rating + '  |  W:' + rk.wins + ' / L:' + rk.losses,
        'เดินเข้าสนามเพื่อท้าดวล Turn-Based & จัดอันดับ!'
      ],
      '#4c0519',
      '#facc15',
      13.5,
      4.4
    );
    jumbo.position.set(19.5, 14.5, 0);
    jumbo.rotation.y = -Math.PI / 2;
    g.add(jumbo);

    // Registration Podium at West Entrance (-22, 0, 0)
    const regPad = new T.Mesh(new T.CylinderGeometry(2.6, 3.0, 0.45, 16), goldMat);
    regPad.position.set(-22, 0.35, 0); g.add(regPad);

    // Live 3D Exhibition Pets facing off in the arena!
    const PMod = B3D.Pets && B3D.Pets.Models;
    const demoA = PMod
      ? PMod.buildAdvancedPet3D({ speciesId: 'dragon', stage: 3, branchId: 'striker', rarity: 'legendary' })
      : A.buildPetModel3D('dragon', 0xfacc15);
    demoA.position.set(-7.5, 1.0, 0);
    demoA.rotation.y = Math.PI / 2;
    g.add(demoA);

    const demoB = PMod
      ? PMod.buildAdvancedPet3D({ speciesId: 'shadow_griffin', stage: 3, branchId: 'scholar', rarity: 'legendary' })
      : A.buildPetModel3D('unicorn', 0x6d28d9);
    demoB.position.set(7.5, 1.0, 0);
    demoB.rotation.y = -Math.PI / 2;
    g.add(demoB);

    g.userData = { centerRing, demoA, demoB };
    return g;
  }

  function buildTrophyHall(T, A, store) {
    const g = new T.Group();
    const d = store.get();
    const marbleMat = A.createPBRStudMaterial(0xf8fafc, 4, 3, { roughness: 0.28 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.18, emissive: 0xb45309, emissiveIntensity: 0.25 });
    const dimMat = new T.MeshStandardMaterial({ color: 0x475569, metalness: 0.3, roughness: 0.65 });

    const deck = new T.Mesh(new T.BoxGeometry(20, 0.7, 10), marbleMat);
    deck.position.y = 0.35; deck.receiveShadow = true; g.add(deck);

    const trophies = [];
    ['forest', 'desert', 'island', 'cafe', 'obby', 'pier'].forEach((zid, i) => {
      const unlocked = (d.zoneProgress[zid] && d.zoneProgress[zid].clears >= 1);
      const px = -7.5 + i * 3.0;
      const ped = new T.Mesh(new T.CylinderGeometry(0.65, 0.8, 1.5, 10), marbleMat);
      ped.position.set(px, 1.45, 1.2); ped.castShadow = true; g.add(ped);

      const cup = new T.Group();
      const bowl = new T.Mesh(new T.CylinderGeometry(0.48, 0.22, 0.7, 10), unlocked ? goldMat : dimMat);
      const stem = new T.Mesh(new T.CylinderGeometry(0.14, 0.34, 0.42, 8), unlocked ? goldMat : dimMat);
      stem.position.y = -0.5;
      cup.add(bowl, stem);
      cup.position.set(px, 2.9, 1.2);
      g.add(cup);
      trophies.push({ mesh: cup, unlocked });
    });

    const PM = B3D.Pets && B3D.Pets.Manager;
    const petCount = PM ? PM.getRoster().length : 4;
    const board = A.createBillboardSign(
      [
        '🏆 HALL OF FAME — ' + d.profile.displayName + ' (Lv.' + d.stats.level + ')',
        '💰 Gold: ' + d.stats.gold + '  |  ⭐ XP: ' + d.stats.xp + '  |  🐾 Pets: ' + petCount,
        '🎖️ Achievements: ' + d.achievements.length + '/7 • 🎒 Items: ' + store.getTotalInventoryCount()
      ],
      '#1e1b4b',
      '#facc15',
      12.4,
      3.8
    );
    board.position.set(0, 5.4, -3.5);
    g.add(board);

    g.userData = { trophies };
    return g;
  }

  function buildExchangeMarket(T, A) {
    const g = new T.Group();
    const woodMat = new T.MeshStandardMaterial({ map: A.createSurfaceTexture('wood', '#92400e', '#78350f', 3, 2), roughness: 0.72 });
    const counter = new T.Mesh(new T.BoxGeometry(10, 1.8, 3.6), woodMat);
    counter.position.y = 0.9; counter.castShadow = true; g.add(counter);

    [-4.4, 4.4].forEach((px) => {
      const post = new T.Mesh(new T.BoxGeometry(0.55, 5.4, 0.55), woodMat);
      post.position.set(px, 2.7, -1.4); g.add(post);
    });
    const awning = new T.Mesh(new T.BoxGeometry(11.2, 0.45, 5.2), A.createPBRStudMaterial(0x7c3aed, 4, 2));
    awning.position.set(0, 5.5, 0); awning.rotation.x = 0.16; g.add(awning);

    const sign = A.createBillboardSign(['🎁 RARE PET EXCHANGE', 'แลกสัตว์เลี้ยง Epic / Legendary / Mythical ด้วยไอเทม!'], '#3b0764', '#c084fc', 8.6, 2.2);
    sign.position.set(0, 7.2, 0.4); g.add(sign);

    const npc = A.buildBlockyAvatar3D(0x7c3aed, 0xfacc15);
    npc.position.set(0, 0.2, -2.6); g.add(npc);
    return g;
  }

  function buildSecretChronoShrine(T, A) {
    const g = new T.Group();
    const darkMat = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 });
    const cyanMat = new T.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 });

    const base = new T.Mesh(new T.CylinderGeometry(5.5, 6.5, 0.9, 8), darkMat);
    base.position.y = 0.45; g.add(base);
    const ring = new T.Mesh(new T.TorusGeometry(3.4, 0.18, 8, 24), cyanMat);
    ring.position.y = 4.2; g.add(ring);
    const core = new T.Mesh(new T.OctahedronGeometry(1.1, 0), new T.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.9 }));
    core.position.y = 4.2; g.add(core);

    g.userData = { ring, core };
    return g;
  }

  // ==================== MAIN ZONE DEFINITION ====================
  B3D.Zones.plaza = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;

      // ขยายระยะมองเห็นกล้องให้รองรับเมืองขนาด 250x250 ได้คมชัดไม่ตัดฉากหลัง
      if (ctx.engine && ctx.engine.camera && ctx.engine.camera.far < 520) {
        ctx.engine.camera.far = 520;
        ctx.engine.camera.updateProjectionMatrix();
      }

      // เตรียมระบบสัตว์เลี้ยง v11 หากโหลดโมดูลแล้ว
      const PM = B3D.Pets && B3D.Pets.Manager;
      const PMod = B3D.Pets && B3D.Pets.Models;
      if (PM) PM.ensureStore();

      // 1. Dynamic Music for Blox Plaza
      A.Music.playZone('plaza');

      // 2. Expansive Daylight Sky, Balanced Fog & Shadows
      scene.background = new T.Color(0x60a5fa);
      scene.fog = new T.FogExp2(0x93c5fd, 0.0021);

      scene.add(new T.HemisphereLight(0xe0f2fe, 0x166534, 1.08));
      const sun = new T.DirectionalLight(0xfffbeb, 1.22);
      sun.position.set(80, 120, 68);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 340;
      const dSh = 105;
      sun.shadow.camera.left = -dSh; sun.shadow.camera.right = dSh;
      sun.shadow.camera.top = dSh; sun.shadow.camera.bottom = -dSh;
      scene.add(sun);

      // 3. 250x250 Main Hub Island (~5x Area!) + Cliff Skirt + Animated Ocean
      const grassMat = A.createPBRStudMaterial(0x22c55e, 68, 68, { roughness: 0.72 });
      const islandBase = new T.Mesh(new T.BoxGeometry(250, 2.4, 250), grassMat);
      islandBase.position.set(0, -1.2, 0); islandBase.receiveShadow = true; scene.add(islandBase);

      const cliffMat = new T.MeshStandardMaterial({ map: A.createSurfaceTexture('stone', '#64748b', '#475569', 30, 2), roughness: 0.85 });
      const cliff = new T.Mesh(new T.BoxGeometry(256, 4.2, 256), cliffMat);
      cliff.position.set(0, -4.4, 0); scene.add(cliff);

      const waterTex = A.createSurfaceTexture('water', '#0284c7', 'rgba(186,230,253,0.48)', 64, 64);
      const ocean = new T.Mesh(
        new T.PlaneGeometry(760, 760),
        new T.MeshStandardMaterial({ map: waterTex, roughness: 0.18, metalness: 0.22 })
      );
      ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.92; scene.add(ocean);

      // Distant Scenic Horizon Peaks
      const distMat = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 });
      [[-185, -175, 42], [190, -165, 48], [-190, 170, 40], [185, 180, 44]].forEach(([mx, mz, mh]) => {
        const mtn = new T.Mesh(new T.ConeGeometry(42, mh, 6), distMat);
        mtn.position.set(mx, mh * 0.42, mz); scene.add(mtn);
      });

      // 4. CENTRAL DISTRICT: Grand Square, Spawn Emblem, Tiered Fountain, Supercar Ring Road & 4 Avenues
      const centerTile = new T.Mesh(
        new T.BoxGeometry(46, 0.28, 46),
        A.createPBRStudMaterial(0xe2e8f0, 14, 14, { roughness: 0.4 })
      );
      centerTile.position.set(0, 0.14, 0); centerTile.receiveShadow = true; scene.add(centerTile);

      const spawnRing = new T.Mesh(
        new T.RingGeometry(2.6, 3.3, 28),
        new T.MeshBasicMaterial({ color: 0xfacc15, side: T.DoubleSide })
      );
      spawnRing.rotation.x = -Math.PI / 2; spawnRing.position.set(0, 0.31, 14); scene.add(spawnRing);

      const fountain = buildGrandFountain(T, A);
      fountain.position.set(0, 0.22, -2);
      scene.add(fountain);

      // Supercar Ring Road (±34) + 4 Grand Boulevards to N/S/E/W Districts
      const roadTexV = A.createSurfaceTexture('road', '#1e293b', '#facc15', 1, 12);
      const roadMatV = new T.MeshStandardMaterial({ map: roadTexV, roughness: 0.78 });
      const roadMatH = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
      [
        // Inner Grand Ring
        [34,  0.14, 0,   7.5, 76, roadMatV],
        [-34, 0.14, 0,   7.5, 76, roadMatV],
        [0,   0.14, -34, 75.5, 7.5, roadMatH],
        [0,   0.14, 34,  75.5, 7.5, roadMatH],
        // 4 Outer Boulevards connecting the 5 Districts
        [0,   0.14, -60, 9.5, 48, roadMatV],  // North -> Portal Promenade
        [0,   0.14, 54,  9.5, 36, roadMatV],  // South -> Trophy Hall
        [-58, 0.14, 0,   44, 9.5, roadMatH],  // West  -> Pet District
        [48,  0.14, 0,   24, 9.5, roadMatH]   // East  -> Colosseum
      ].forEach(([rx, ry, rz, rw, rd, mat]) => {
        const s = new T.Mesh(new T.BoxGeometry(rw, 0.2, rd), mat);
        s.position.set(rx, ry, rz); s.receiveShadow = true; scene.add(s);
      });

      // 4 Neon Jump Ramps around the Supercar Ring
      const rampMat = A.createPBRStudMaterial(0xfacc15, 2, 2, { roughness: 0.28, emissive: 0xb45309, emissiveIntensity: 0.18 });
      const ramps = [
        { x: 34,  z: 10,  w: 5.4, d: 6.2, rx: -0.22, rz: 0 },
        { x: -34, z: -10, w: 5.4, d: 6.2, rx: 0.22,  rz: 0 },
        { x: 10,  z: -34, w: 6.2, d: 5.4, rx: 0,     rz: 0.22 },
        { x: -10, z: 34,  w: 6.2, d: 5.4, rx: 0,     rz: -0.22 }
      ];
      ramps.forEach((rm) => {
        const m = new T.Mesh(new T.BoxGeometry(rm.w, 0.65, rm.d), rampMat);
        m.position.set(rm.x, 0.42, rm.z);
        m.rotation.set(rm.rx, 0, rm.rz);
        scene.add(m);
      });

      // 4 Glowing Speed Boost Pads on the 4 Boulevards
      const padMat = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85, side: T.DoubleSide });
      const speedPadMeshes = [];
      SPEED_PADS.forEach((sp) => {
        const pm = new T.Mesh(new T.PlaneGeometry(4.4, 4.4), padMat);
        pm.rotation.x = -Math.PI / 2;
        pm.position.set(sp.x, 0.28, sp.z);
        scene.add(pm);
        speedPadMeshes.push({ x: sp.x, z: sp.z, mesh: pm });
      });

      // 5. NORTH DISTRICT: Grand 6-Zone Portal Promenade
      const promDeck = new T.Mesh(
        new T.CylinderGeometry(58, 60, 0.34, 32, 1, false, Math.PI, Math.PI),
        A.createPBRStudMaterial(0xcbd5e1, 16, 12, { roughness: 0.45 })
      );
      promDeck.position.set(0, 0.17, -46);
      promDeck.receiveShadow = true;
      scene.add(promDeck);

      const portals = [];
      PORTAL_LAYOUT.forEach((loc) => {
        const meta = B3D.ZONE_META[loc.id];
        const statusText = store.getZoneStatusText(loc.id);
        const gate = buildGrandPortalGate(T, A, meta, statusText);
        gate.position.set(loc.x, 0.24, loc.z);
        gate.lookAt(0, 0.24, -46);
        scene.add(gate);
        portals.push({ zoneId: loc.id, meta, gate });
      });

      // 6. WEST DISTRICT: Brookhaven Grand Villa + Pet Barn + Pet Showcase + Hatchery & Evolution Sanctuary
      const villa = buildBrookhavenGrandVilla(T, A);
      villa.position.set(-96, 0.2, -36);
      villa.rotation.y = Math.PI * 0.35;
      scene.add(villa);

      const barn = buildPetBarnBuilding(T, A);
      barn.position.set(-64, 0.2, -26);
      barn.rotation.y = Math.PI / 2;
      scene.add(barn);

      const petShowcase = buildPetShowcasePlaza(T, A, store);
      petShowcase.position.set(-70, 0.2, 6);
      scene.add(petShowcase);

      const sanctuary = buildHatcheryAndEvolutionSanctuary(T, A, store);
      sanctuary.position.set(-76, 0.2, 38);
      scene.add(sanctuary);

      // Legacy Blue Hatch Pad positioned cleanly in front of Hatchery (-56, 0.2, 24)
      const hatchPad = new T.Mesh(
        new T.CylinderGeometry(3.8, 4.3, 0.52, 16),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.58, roughness: 0.2 })
      );
      hatchPad.position.set(-56, 0.26, 24);
      scene.add(hatchPad);
      const hatchRing = new T.Mesh(new T.TorusGeometry(3.7, 0.16, 8, 24), new T.MeshBasicMaterial({ color: 0xfde047 }));
      hatchRing.rotation.x = Math.PI / 2;
      hatchRing.position.set(-56, 0.65, 24);
      scene.add(hatchRing);

      // 7. EAST DISTRICT: Pet Battle Colosseum at (82, 0)
      const colosseum = buildPetBattleColosseum(T, A, store);
      colosseum.position.set(82, 0.2, 0);
      scene.add(colosseum);

      // 8. SOUTH DISTRICT: Trophy Hall + Rare Pet Exchange + Hidden Secret Chrono Shrine
      const trophyHall = buildTrophyHall(T, A, store);
      trophyHall.position.set(0, 0.2, 78);
      trophyHall.rotation.y = Math.PI;
      scene.add(trophyHall);

      const exchangeMarket = buildExchangeMarket(T, A);
      exchangeMarket.position.set(-28, 0.2, 74);
      exchangeMarket.rotation.y = Math.PI * 0.85;
      scene.add(exchangeMarket);

      const secretShrine = buildSecretChronoShrine(T, A);
      secretShrine.position.set(92, 0.2, 92);
      scene.add(secretShrine);

      // 9. Supercar 3D & 16 Alphabet Road Coins
      const car3d = A.buildBlockyCar3D();
      car3d.position.set(14, 0.25, 16);
      scene.add(car3d);

      const abcCoins = [];
      const coinMat = new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.42, metalness: 0.65, roughness: 0.18 });
      PLAZA_ABC_COINS.forEach((spec) => {
        const mesh = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.26, 14), coinMat);
        mesh.rotation.z = Math.PI / 2;
        mesh.position.set(spec.x, 1.45, spec.z);
        scene.add(mesh);
        abcCoins.push({ spec, mesh, cooldown: 0 });
      });

      // 10. Instanced City Nature (Trees + Streetlamps + Scenic Clouds — Ultra Low Draw Calls)
      const treeCoords = [];
      // Outer park belt around the 250x250 perimeter
      for (let i = 0; i < 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const r = 108 + (i % 3) * 5;
        const tx = Math.cos(ang) * r;
        const tz = Math.sin(ang) * r;
        if (Math.hypot(tx - 92, tz - 92) < 12) continue; // Keep secret shrine clearing open
        treeCoords.push([tx, tz, 1.05 + (i % 4) * 0.18]);
      }
      // Inner park accents framing the central square & avenues
      [
        [-24, -24, 1.0], [24, -24, 1.0], [-24, 24, 1.0], [24, 24, 1.0],
        [-48, -48, 1.15], [48, -48, 1.15], [-46, 56, 1.1], [46, 56, 1.1],
        [76, 76, 1.25], [104, 80, 1.2], [80, 104, 1.2], [68, 92, 1.15]
      ].forEach((p) => treeCoords.push(p));
      A.scatterInstancedTrees(scene, treeCoords, { leafColor: 0x16a34a });

      A.scatterInstancedLamps(scene, [
        [-26, -26], [26, -26], [-26, 26], [26, 26],
        [-8, -44], [8, -44], [-8, -62], [8, -62],
        [-8, 44], [8, 44], [-8, 62], [8, 62],
        [-44, -8], [-44, 8], [-54, -8], [-54, 8],
        [44, -8], [44, 8], [54, -8], [54, 8],
        [-40, -68], [40, -68], [-22, 66], [22, 66]
      ]);

      const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
      const clouds = [];
      for (let i = 0; i < 16; i++) {
        const cl = new T.Group();
        const b1 = new T.Mesh(new T.BoxGeometry(14, 2.5, 6.5), cloudMat);
        const b2 = new T.Mesh(new T.BoxGeometry(8, 2.2, 5.0), cloudMat);
        b2.position.set(3, 1.6, 0);
        cl.add(b1, b2);
        cl.position.set(-120 + Math.random() * 240, 44 + Math.random() * 14, -120 + Math.random() * 240);
        scene.add(cl);
        clouds.push({ mesh: cl, spd: 1.0 + Math.random() * 1.2 });
      }

      // 11. Live Event Subscriptions (Refresh Showcase/Incubators when Pets change)
      const activeEvoFx = [];
      let unsubPetMgr = null;
      if (PM) {
        unsubPetMgr = PM.subscribe((evType, payload) => {
          if (evType === 'showcase_updated' || evType === 'pet_equipped' || evType === 'pet_evolved' || evType === 'pet_acquired') {
            petShowcase.userData.populateShowcase();
          }
          if (evType === 'egg_added' || evType === 'egg_progressed' || evType === 'pet_acquired') {
            sanctuary.userData.refreshIncubators();
          }
          if (evType === 'pet_evolved' && PMod && payload && payload.pet) {
            const elem = B3D.Pets.Data.ELEMENTS[payload.pet.element];
            const fx = PMod.createEvolutionEffect(scene, new T.Vector3(-69, 0.8, 37.5), elem ? elem.hex : 0xfacc15);
            activeEvoFx.push(fx);
            PMod.playPetCry(payload.pet.speciesId, 'evolve');
          }
        });
      }

      // Restore pendingEgg from Desert on player's head if present
      const pendingEgg = store.get().inventory.pendingEgg;
      if (pendingEgg) {
        const ce = A.createEgg3DMesh(T, pendingEgg);
        ce.scale.setScalar(0.66);
        ce.position.y = -0.3;
        ctx.engine.setCarried('egg', pendingEgg, ce, '🥚 ' + pendingEgg.colorName + ' ' + pendingEgg.word);
      }

      let demoAtkTimer = 3.2;

      return {
        id: 'plaza',
        isHub: true,
        scene,
        bounds: { minX: -120, maxX: 120, minZ: -120, maxZ: 120 },
        spawn: { x: 0, y: 0.28, z: 14, yaw: Math.PI },
        allowCar: true,
        car3d,
        maxHp: 100,
        lives: 99,

        getSurfaceY(x, z) {
          // Raised Colosseum Arena Floor at (82, 0)
          if (Math.hypot(x - 82, z) <= 25.2) return 0.68;
          // Raised Pet Showcase Stage at (-70, 6)
          if (Math.hypot(x - (-70), z - 6) <= 10.6) return 0.62;
          // Raised Hatchery & Evolution Sanctuary at (-76, 38)
          if (Math.abs(x - (-76)) <= 13.2 && Math.abs(z - 38) <= 8.2) return 0.52;
          return 0.28;
        },

        getMissionInfo() {
          const d = store.get();
          if (d.inventory.pendingEgg) {
            return {
              tag: '🥚 มีไข่รอฟักที่ Pet District (ทิศตะวันตก)!',
              text: 'นำไข่ ' + d.inventory.pendingEgg.colorName + ' ' + d.inventory.pendingEgg.word + ' ไปฟักที่แท่นสีฟ้าฝั่งตะวันตก หรือกด 🗺️ วาร์ป!',
              speak: 'Bring your egg to the Hatchery in the West Pet District!'
            };
          }
          return {
            tag: '🏙️ BLOX PLAZA 5× — GRAND MAIN HUB',
            text: 'เหนือ: วาร์ป 6 โลก • ตะวันตก: สัตว์เลี้ยง/ฟักไข่/วิวัฒนาการ • ตะวันออก: สนามประลอง PvP • ใต้: ถ้วยรางวัล',
            speak: 'Welcome to the Grand Blox Plaza! Explore all districts or enter the six worlds!'
          };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // 1. Animate Environment (Fountain, Water, Clouds, Portals, Trophies, Shrine)
          fountain.userData.crystal.rotation.y += dt * 1.5;
          fountain.userData.crystal.position.y = 6.2 + Math.sin(eng.elapsed * 3) * 0.3;
          fountain.userData.goldRing.rotation.z += dt * 0.8;

          waterTex.offset.x = (waterTex.offset.x + dt * 0.025) % 1;
          waterTex.offset.y = (waterTex.offset.y + dt * 0.018) % 1;
          hatchRing.rotation.z += dt * 1.3;
          sanctuary.userData.runeRing.rotation.z += dt * 1.1;
          sanctuary.userData.evoCrystal.rotation.y += dt * 2.2;
          sanctuary.userData.evoCrystal.position.y = 5.2 + Math.sin(eng.elapsed * 3.2) * 0.28;
          sanctuary.userData.pods.forEach((p) => { p.eggHolder.rotation.y += dt * 1.4; });

          colosseum.userData.centerRing.rotation.z += dt * 0.6;
          secretShrine.userData.ring.rotation.y += dt * 1.4;
          secretShrine.userData.core.rotation.y -= dt * 2.4;

          clouds.forEach((cl) => {
            cl.mesh.position.x += cl.spd * dt;
            if (cl.mesh.position.x > 135) cl.mesh.position.x = -135;
          });

          portals.forEach((p) => {
            p.gate.userData.ring.rotation.z += dt * 1.5;
            p.gate.userData.core.rotation.y += dt * 2.5;
            p.gate.userData.core.position.y = 4.5 + Math.sin(eng.elapsed * 3.5) * 0.24;
          });

          trophyHall.userData.trophies.forEach((tr, i) => {
            if (tr.unlocked) {
              tr.mesh.rotation.y += dt * 1.8;
              tr.mesh.position.y = 2.9 + Math.sin(eng.elapsed * 3 + i) * 0.14;
            }
          });

          // Animate 4 Showcase Pets & 2 Colosseum Exhibition Pets using Phase 4B Rig
          petShowcase.userData.showcasePets.forEach((sp) => {
            if (PMod && sp.mesh.userData && sp.mesh.userData.rig) {
              PMod.animate(sp.mesh, sp.mesh.userData.canFly ? 'fly' : 'idle', dt, eng.elapsed + sp.phase);
              sp.mesh.rotation.y += dt * 0.45;
            } else {
              sp.mesh.position.y = sp.baseY + Math.sin(eng.elapsed * 4 + sp.phase) * 0.22;
              sp.mesh.rotation.y += dt * 0.7;
            }
          });

          demoAtkTimer -= dt;
          if (demoAtkTimer <= 0 && PMod) {
            demoAtkTimer = 3.6;
            PMod.triggerAttackAnim(Math.random() < 0.5 ? colosseum.userData.demoA : colosseum.userData.demoB);
          }
          if (PMod) {
            PMod.animate(colosseum.userData.demoA, 'idle', dt, eng.elapsed);
            PMod.animate(colosseum.userData.demoB, 'idle', dt, eng.elapsed + 1.2);
          }

          // Update Active Evolution Cutscene Effects
          for (let i = activeEvoFx.length - 1; i >= 0; i--) {
            if (!activeEvoFx[i].update(dt)) activeEvoFx.splice(i, 1);
          }

          // 2. Speed Boost Pads (Makes traversing the 5x city fast & fun!)
          speedPadMeshes.forEach((sp) => {
            if (Math.hypot(px - sp.x, pz - sp.z) < 2.8 && eng.boostTimer < 1.2) {
              eng.boostTimer = 2.6;
              A.playSfx('boost');
            }
          });

          // 3. Supercar Jump Ramps (4 Ramps on the ±34 Ring Road)
          if (eng.inCar && eng.onGround) {
            for (let i = 0; i < ramps.length; i++) {
              const rm = ramps[i];
              if (Math.abs(px - rm.x) < 3.0 && Math.abs(pz - rm.z) < 3.0) {
                eng.vy = 14.2;
                eng.onGround = false;
                A.playSfx('boost');
                break;
              }
            }
          }

          // 4. Collect 16 Alphabet Road Coins
          abcCoins.forEach((c) => {
            if (c.cooldown > 0) {
              c.cooldown -= dt;
              c.mesh.visible = c.cooldown <= 0;
              return;
            }
            c.mesh.rotation.y += dt * 2.6;
            if (Math.hypot(px - c.spec.x, pz - c.spec.z) < (eng.inCar ? 3.2 : 2.2)) {
              c.cooldown = 14;
              c.mesh.visible = false;
              A.playSfx('pickup');
              eng.spawnBurst(c.mesh.position.clone(), 0xfacc15);
              A.speak(c.spec.l + '! ' + c.spec.w + '!', store.get().profile.ageMode === 'toddler');
              eng.showBanner('🪙 ' + c.spec.l + ' — ' + c.spec.w.toUpperCase() + '! (+5 Gold)', 'bg-yellow-300 text-slate-950');
              store.claimReward('plaza_coin_' + c.spec.l + '_' + Math.floor(Date.now() / 10000), {
                zoneId: 'plaza', logQuest: false, xp: 5, gold: 5
              });
              if (PM) {
                const eq = PM.getEquippedPet();
                if (eq) PM.grantPetXp(eq.petUid, 8, { wordLearned: true });
              }
            }
          });

          // 5. Legacy Desert Egg Hatching at West Hatch Pad (-56, 24)
          const egg = store.get().inventory.pendingEgg;
          if (egg && Math.hypot(px - (-56), pz - 24) < 5.0) {
            const hatched = Object.assign({}, egg);
            const d = store.get();
            d.inventory.pendingEgg = null;
            d.zoneProgress.desert.eggsHatched += 1;
            d.pets.colorHex = hatched.hex;
            store.save();

            eng.clearCarried();
            if (eng.pet && eng.pet.userData && eng.pet.userData.bodyMat) {
              eng.pet.userData.bodyMat.color.setHex(hatched.hex);
            }
            // Add a Zone Relic Egg to the new Incubator System as bonus if loaded!
            if (PM) PM.addEggToIncubator('zone_relic_egg', 'desert_hatch_bonus', 'desert_egg_' + Date.now());

            A.playSfx('hatch');
            A.Music.setSituation('victory');
            eng.spawnBurst(new T.Vector3(-56, 2.5, 24), hatched.hex);
            A.speak('You hatched the ' + hatched.colorName + ' ' + hatched.word + ' egg!', false);
            eng.showBanner('🎉 ฟักไข่ ' + hatched.icon + ' ' + hatched.colorName + ' ' + hatched.word + ' สำเร็จ! (+45 Gold)', 'bg-yellow-300 text-slate-950');
            store.claimReward('hatch_' + hatched.word + '_' + Date.now(), {
              zoneId: 'desert',
              title: 'ฟักไข่ ' + hatched.colorName + ' ' + hatched.word,
              status: 'success',
              xp: 45,
              gold: 45
            });
            eng.refreshMissionHud();
          }
        },

        getContextAction(eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // 1. Grand 6-Zone Portals (North Promenade)
          for (let i = 0; i < portals.length; i++) {
            const p = portals[i];
            if (Math.hypot(px - p.gate.position.x, pz - p.gate.position.z) < 6.4) {
              return { id: 'portal:' + p.zoneId, label: p.meta.icon + ' เข้าสู่ ' + p.meta.thName };
            }
          }
          // 2. Pet Battle Colosseum (East District)
          if (Math.hypot(px - 60, pz) < 6.5 || Math.hypot(px - 82, pz) < 12.0) {
            return { id: 'battle_arena', label: '⚔️ เข้าสู่ Pet Battle Colosseum (PvP)' };
          }
          // 3. Pet Barn (West District)
          if (Math.hypot(px - (-64), pz - (-26)) < 8.5 && !eng.inCar) {
            return { id: 'barn', label: '🐾 เปิด Pet Barn & ฝึกสัตว์เลี้ยง' };
          }
          // 4. Hatchery Incubators (-82, 36.5)
          if (Math.hypot(px - (-82), pz - 36.5) < 7.0 && !eng.inCar) {
            return { id: 'hatchery', label: '🥚 เปิดศูนย์ฟักไข่ (Incubator)' };
          }
          // 5. Evolution Sanctuary Altar (-69, 37.5)
          if (Math.hypot(px - (-69), pz - 37.5) < 7.0 && !eng.inCar) {
            return { id: 'evolve', label: '✨ เปิดแท่นวิวัฒนาการสัตว์เลี้ยง' };
          }
          // 6. Rare Pet Exchange Market (-28, 74)
          if (Math.hypot(px - (-28), pz - 74) < 7.5 && !eng.inCar) {
            return { id: 'exchange', label: '🎁 เปิดร้านแลกสัตว์เลี้ยงหายาก' };
          }
          // 7. Hidden Secret Chrono Shrine (92, 92)
          if (Math.hypot(px - 92, pz - 92) < 7.5 && !eng.inCar) {
            return { id: 'secret_shrine', label: '🌌 สำรวจวิหารลับ Chrono Leviathan' };
          }
          // 8. Supercar 3D Controls
          if (eng.inCar) return { id: 'horn', label: '📯 บีบแตรรถ!' };
          if (Math.hypot(px - car3d.position.x, pz - car3d.position.z) < 6.0) {
            return { id: 'car_in', label: '🚗 ขับซูเปอร์คาร์ 3D!' };
          }
          return null;
        },

        onContextAction(actionId, eng) {
          const PUI = B3D.Pets && B3D.Pets.UI;
          const PBat = B3D.Pets && B3D.Pets.Battle;

          if (actionId.indexOf('portal:') === 0) {
            const targetZone = actionId.split(':')[1];
            A.playSfx('portal');
            if (eng.inCar) eng.toggleCar();
            B3D.TeleportManager.enterZoneFromHub(targetZone);
          } else if (actionId === 'barn') {
            if (PUI && typeof PUI.openBarn === 'function') PUI.openBarn();
            else eng.openPetBarnModal();
          } else if (actionId === 'hatchery') {
            if (PUI && typeof PUI.openHatchery === 'function') PUI.openHatchery();
            else eng.showBanner('🥚 ศูนย์ฟักไข่พร้อมใช้งานเต็มรูปแบบใน Phase 4E (นำไข่ Desert วางที่แท่นสีฟ้าได้เลย!)', 'bg-sky-400 text-slate-950');
          } else if (actionId === 'evolve') {
            if (PUI && typeof PUI.openEvolution === 'function') PUI.openEvolution();
            else {
              if (PMod) activeEvoFx.push(PMod.createEvolutionEffect(scene, new T.Vector3(-69, 0.8, 37.5), 0xfacc15));
              A.playSfx('hatch');
              eng.showBanner('✨ แท่นวิวัฒนาการ 4 ขั้นพร้อมใช้งานเต็มรูปแบบใน Phase 4E!', 'bg-purple-500 text-white');
            }
          } else if (actionId === 'battle_arena') {
            if (PBat && typeof PBat.openLobby === 'function') PBat.openLobby();
            else eng.showBanner('⚔️ สนามประลอง Pet Battle PvP พร้อมเชื่อมต่อระบบต่อสู้ใน Phase 4D!', 'bg-rose-500 text-white');
          } else if (actionId === 'exchange') {
            if (PUI && typeof PUI.openExchange === 'function') PUI.openExchange();
            else eng.showBanner('🎁 ร้านแลกสัตว์เลี้ยงหายาก (Epic/Legendary/Mythical) พร้อมใช้งานใน Phase 4E!', 'bg-amber-400 text-slate-950');
          } else if (actionId === 'secret_shrine') {
            A.playSfx('portal');
            if (PMod) PMod.playPetCry('chrono_leviathan', 'happy');
            if (PUI && typeof PUI.openExchange === 'function') PUI.openExchange('secret_chrono_leviathan');
            else eng.showBanner('🌌 คุณพบวิหารลับ Chrono Leviathan! ผ่านครบ 6 โลก + ออกเสียง 10 ครั้งเพื่อปลดล็อก!', 'bg-cyan-400 text-slate-950');
          } else if (actionId === 'car_in') {
            eng.toggleCar();
          } else if (actionId === 'horn') {
            eng.honkHorn();
          }
        },

        getGuideTarget() {
          if (store.get().inventory.pendingEgg) return new T.Vector3(-56, 2.2, 24);
          return null;
        },

        getLabels(eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;
          const list = [];
          const near = (x, z, maxD) => Math.hypot(px - x, pz - z) <= maxD;

          // District Landmarks (visible within 95 units so mobile stays uncluttered)
          if (near(0, -82, 110))  list.push({ pos: new T.Vector3(0, 14.5, -90), text: '🗺️ GRAND 6-ZONE PROMENADE', cls: 'bg-emerald-600/95 text-white border border-yellow-300' });
          if (near(-64, -26, 85)) list.push({ pos: new T.Vector3(-64, 12.2, -26), text: '🐾 PET BARN', cls: 'bg-pink-500/95 text-white' });
          if (near(-70, 6, 75))   list.push({ pos: new T.Vector3(-70, 9.6, 6), text: '✨ PET SHOWCASE', cls: 'bg-purple-600/95 text-white' });
          if (near(-56, 24, 75))  list.push({ pos: new T.Vector3(-56, 3.2, 24), text: '🥚 แท่นฟักไข่ (HATCH PAD)', cls: 'bg-sky-500/95 text-white' });
          if (near(-76, 38, 75))  list.push({ pos: new T.Vector3(-76, 9.2, 38), text: '🔮 HATCHERY & EVOLUTION', cls: 'bg-indigo-600/95 text-yellow-300' });
          if (near(82, 0, 105))   list.push({ pos: new T.Vector3(82, 16.5, 0), text: '⚔️ PET BATTLE COLOSSEUM (PvP)', cls: 'bg-rose-600/95 text-white border border-yellow-300' });
          if (near(0, 78, 90))    list.push({ pos: new T.Vector3(0, 9.2, 78), text: '🏆 TROPHY HALL OF FAME', cls: 'bg-amber-400/95 text-slate-950' });
          if (near(-28, 74, 70))  list.push({ pos: new T.Vector3(-28, 8.8, 74), text: '🎁 RARE PET EXCHANGE', cls: 'bg-purple-700/95 text-white' });
          if (near(92, 92, 42))   list.push({ pos: new T.Vector3(92, 6.8, 92), text: '🌌 SECRET CHRONO SHRINE', cls: 'bg-cyan-400/95 text-slate-950 border border-white' });

          if (!eng.inCar && near(car3d.position.x, car3d.position.z, 55)) {
            list.push({ pos: new T.Vector3(car3d.position.x, 3.4, car3d.position.z), text: '🏎️ SUPERCAR 3D', cls: 'bg-rose-500/95 text-white' });
          }

          // Showcase individual pet names when standing close to Showcase Plaza
          if (near(-70, 6, 26)) {
            petShowcase.userData.showcasePets.forEach((sp) => {
              list.push({
                pos: new T.Vector3(-70 + sp.x, 4.6, 6 + sp.z),
                text: sp.labelName,
                cls: 'bg-slate-950/90 text-yellow-300 border border-pink-400/60'
              });
            });
          }

          // Nearby Road ABC Coins
          abcCoins.forEach((c) => {
            if (c.cooldown <= 0 && near(c.spec.x, c.spec.z, 26)) {
              list.push({ pos: new T.Vector3(c.spec.x, 2.9, c.spec.z), text: c.spec.l + ' (' + c.spec.w + ')', cls: 'bg-yellow-400/95 text-slate-950' });
            }
          });

          return list;
        },

        dispose() {
          if (unsubPetMgr) unsubPetMgr();
          activeEvoFx.length = 0;
        }
      };
    }
  };
})();
