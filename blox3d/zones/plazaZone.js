/**
 * blox3d/zones/plazaZone.js (Phase 2 Upgraded Main Hub)
 * Blox Plaza — 112x112 Independent Main Hub with Grand Warp Gates,
 * Trophy & Achievement Pavilion, 4-Pet Showcase Stage, Villa, Barn, Hatch Pad & Supercar
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  const PLAZA_ABC_COINS = [
    { l: 'A', w: 'Apple', x: 18, z: -12 }, { l: 'B', w: 'Ball', x: 18, z: 0 },
    { l: 'C', w: 'Cat', x: 18, z: 12 },   { l: 'D', w: 'Dog', x: 10, z: 18 },
    { l: 'E', w: 'Egg', x: 0, z: 18 },     { l: 'F', w: 'Fish', x: -10, z: 18 },
    { l: 'G', w: 'Green', x: -18, z: 12 }, { l: 'H', w: 'Happy', x: -18, z: 0 },
    { l: 'I', w: 'Ice Cream', x: -18, z: -12 }, { l: 'J', w: 'Jump', x: -10, z: -18 },
    { l: 'R', w: 'Rocket', x: 0, z: -18 }, { l: 'S', w: 'Star', x: 10, z: -18 }
  ];

  // ตำแหน่งประตูวาร์ปใหญ่ทั้ง 6 โซน กระจายรอบลานกว้าง 112x112
  const PORTAL_LAYOUT = [
    { id: 'forest', x: -34, z: -28 },
    { id: 'desert', x: 34, z: -28 },
    { id: 'island', x: -40, z: 4 },
    { id: 'cafe', x: 40, z: 4 },
    { id: 'obby', x: -30, z: 34 },
    { id: 'pier', x: 30, z: 34 }
  ];

  function buildGrandPortalGate(T, A, meta, statusText) {
    const g = new T.Group();
    const stoneMat = A.createPBRStudMaterial(0xe2e8f0, 2, 2, { roughness: 0.45 });
    const trimMat = new T.MeshStandardMaterial({ color: meta.color, metalness: 0.45, roughness: 0.25 });
    const glowMat = new T.MeshStandardMaterial({
      color: meta.color,
      emissive: meta.color,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.86
    });
    const vortexMat = new T.MeshBasicMaterial({
      color: meta.color,
      transparent: true,
      opacity: 0.28,
      side: T.DoubleSide
    });

    // Stepped circular platform
    const step1 = new T.Mesh(new T.CylinderGeometry(4.8, 5.3, 0.45, 16), stoneMat);
    step1.position.y = 0.22; step1.receiveShadow = true; g.add(step1);
    const step2 = new T.Mesh(new T.CylinderGeometry(3.8, 4.1, 0.35, 16), trimMat);
    step2.position.y = 0.56; step2.receiveShadow = true; g.add(step2);

    // Grand twin columns
    [-2.9, 2.9].forEach((px) => {
      const col = new T.Mesh(new T.BoxGeometry(1.1, 6.8, 1.1), stoneMat);
      col.position.set(px, 3.9, 0); col.castShadow = true; g.add(col);
      const cap = new T.Mesh(new T.BoxGeometry(1.4, 0.55, 1.4), trimMat);
      cap.position.set(px, 7.45, 0); g.add(cap);
    });

    const lintel = new T.Mesh(new T.BoxGeometry(7.6, 1.0, 1.4), stoneMat);
    lintel.position.set(0, 7.8, 0); lintel.castShadow = true; g.add(lintel);

    // Spinning portal ring + translucent vortex + crystal core
    const ring = new T.Mesh(new T.TorusGeometry(2.25, 0.25, 10, 24), glowMat);
    ring.position.set(0, 4.1, 0); g.add(ring);
    const vortex = new T.Mesh(new T.CircleGeometry(2.1, 20), vortexMat);
    vortex.position.set(0, 4.1, 0); g.add(vortex);
    const core = new T.Mesh(new T.OctahedronGeometry(0.85, 0), glowMat);
    core.position.set(0, 4.1, 0); g.add(core);

    // 3D Billboard Sign mounted above arch
    const hexStr = '#' + meta.color.toString(16).padStart(6, '0');
    const sign = A.createBillboardSign(
      [meta.icon + ' ' + meta.thName, meta.name.toUpperCase(), statusText],
      '#0f172a',
      hexStr,
      6.8,
      2.6
    );
    sign.position.set(0, 9.8, 0.2);
    g.add(sign);

    g.userData = { ring, core, vortex, zoneId: meta.id };
    return g;
  }

  function buildTrophyPavilion(T, A, store) {
    const g = new T.Group();
    const d = store.get();
    const marbleMat = A.createPBRStudMaterial(0xf8fafc, 3, 3, { roughness: 0.3 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.18, emissive: 0xb45309, emissiveIntensity: 0.25 });
    const dimMat = new T.MeshStandardMaterial({ color: 0x475569, metalness: 0.3, roughness: 0.65 });

    const deck = new T.Mesh(new T.BoxGeometry(14, 0.6, 7), marbleMat);
    deck.position.y = 0.3; deck.receiveShadow = true; g.add(deck);

    // 6 Zone Trophy Pedestals
    const trophies = [];
    ['forest', 'desert', 'island', 'cafe', 'obby', 'pier'].forEach((zid, i) => {
      const unlocked = (d.zoneProgress[zid] && d.zoneProgress[zid].clears >= 1);
      const px = -5 + i * 2.0;
      const ped = new T.Mesh(new T.CylinderGeometry(0.55, 0.68, 1.3, 10), marbleMat);
      ped.position.set(px, 1.25, 0.8); ped.castShadow = true; g.add(ped);

      const cup = new T.Group();
      const bowl = new T.Mesh(new T.CylinderGeometry(0.42, 0.2, 0.62, 10), unlocked ? goldMat : dimMat);
      const stem = new T.Mesh(new T.CylinderGeometry(0.12, 0.3, 0.38, 8), unlocked ? goldMat : dimMat);
      stem.position.y = -0.45;
      cup.add(bowl, stem);
      cup.position.set(px, 2.55, 0.8);
      g.add(cup);
      trophies.push({ mesh: cup, unlocked });
    });

    // Live Player Stats & Achievement Board
    const board = A.createBillboardSign(
      [
        '🏆 ' + d.profile.displayName + ' • Lv.' + d.stats.level,
        '💰 Gold: ' + d.stats.gold + '  |  ⭐ XP: ' + d.stats.xp,
        '🎖️ Achievements: ' + d.achievements.length + '/7 • 🎒 Items: ' + store.getTotalInventoryCount()
      ],
      '#1e1b4b',
      '#facc15',
      9.4,
      3.4
    );
    board.position.set(0, 4.4, -2.6);
    g.add(board);

    g.userData = { trophies };
    return g;
  }

  function buildPetShowcaseStage(T, A, store) {
    const g = new T.Group();
    const d = store.get();
    const stageMat = A.createPBRStudMaterial(0xf472b6, 3, 3, { roughness: 0.35 });
    const trimMat = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.6, roughness: 0.25 });

    const base = new T.Mesh(new T.CylinderGeometry(5.6, 6.2, 0.55, 18), stageMat);
    base.position.y = 0.28; base.receiveShadow = true; g.add(base);
    const rim = new T.Mesh(new T.TorusGeometry(5.6, 0.16, 8, 28), trimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.56; g.add(rim);

    const showcasePets = [];
    A.PET_TYPES_3D.forEach((spec, idx) => {
      const ang = (idx / A.PET_TYPES_3D.length) * Math.PI * 2 + Math.PI / 4;
      const rx = Math.cos(ang) * 3.1;
      const rz = Math.sin(ang) * 3.1;
      const isEq = d.pets.equippedType === spec.id;

      const ped = new T.Mesh(
        new T.CylinderGeometry(1.1, 1.25, 0.85, 10),
        new T.MeshStandardMaterial({
          color: isEq ? 0xfacc15 : 0x334155,
          emissive: isEq ? 0xd97706 : 0x000000,
          emissiveIntensity: isEq ? 0.45 : 0
        })
      );
      ped.position.set(rx, 0.95, rz); g.add(ped);

      const petMesh = A.buildPetModel3D(spec.id, isEq ? d.pets.colorHex : spec.defaultHex);
      petMesh.position.set(rx, 2.25, rz);
      petMesh.lookAt(0, 2.25, 0);
      g.add(petMesh);
      showcasePets.push({ mesh: petMesh, baseY: 2.25, phase: idx * 1.4, type: spec.id });
    });

    const sign = A.createBillboardSign(['🐾 PET SHOWCASE STAGE', 'สะสมและเปลี่ยนคู่หูได้ที่ Pet Barn'], '#3b0764', '#f472b6', 5.8, 2.0);
    sign.position.set(0, 5.2, 0);
    g.add(sign);

    g.userData = { showcasePets };
    return g;
  }

  B3D.Zones.plaza = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;

      // เปิดเพลงประจำ Blox Plaza อัตโนมัติ
      A.Music.playZone('plaza');

      // 1. ท้องฟ้า แสงเงา และบรรยากาศสดใส
      scene.background = new T.Color(0x60a5fa);
      scene.fog = new T.FogExp2(0x93c5fd, 0.0036);

      scene.add(new T.HemisphereLight(0xe0f2fe, 0x166534, 1.05));
      const sun = new T.DirectionalLight(0xfffbeb, 1.2);
      sun.position.set(48, 76, 38);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 210;
      const dShadow = 62;
      sun.shadow.camera.left = -dShadow; sun.shadow.camera.right = dShadow;
      sun.shadow.camera.top = dShadow; sun.shadow.camera.bottom = -dShadow;
      scene.add(sun);

      // 2. เกาะหลักขนาดขยาย 112 x 112 + ขอบหน้าผาหิน + มหาสมุทรมีผิวคลื่น
      const grassMat = A.createPBRStudMaterial(0x22c55e, 34, 34, { roughness: 0.68 });
      const islandBase = new T.Mesh(new T.BoxGeometry(112, 2.2, 112), grassMat);
      islandBase.position.set(0, -1.1, 0); islandBase.receiveShadow = true; scene.add(islandBase);

      const cliffMat = new T.MeshStandardMaterial({ map: A.createSurfaceTexture('stone', '#64748b', '#475569', 16, 2), roughness: 0.85 });
      const cliff = new T.Mesh(new T.BoxGeometry(115, 3.2, 115), cliffMat);
      cliff.position.set(0, -3.5, 0); scene.add(cliff);

      const waterTex = A.createSurfaceTexture('water', '#0284c7', 'rgba(186,230,253,0.45)', 36, 36);
      const ocean = new T.Mesh(
        new T.PlaneGeometry(460, 460),
        new T.MeshStandardMaterial({ map: waterTex, roughness: 0.18, metalness: 0.22 })
      );
      ocean.rotation.x = -Math.PI / 2; ocean.position.y = -0.88; scene.add(ocean);

      // เกาะภูเขาประดับเส้นขอบฟ้าไกลๆ (เพิ่มมิติโลกเปิด)
      const distMat = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 });
      [[-115, -110, 26], [120, -95, 32], [-125, 95, 28], [115, 115, 24]].forEach(([mx, mz, mh]) => {
        const mtn = new T.Mesh(new T.ConeGeometry(28, mh, 6), distMat);
        mtn.position.set(mx, mh * 0.42, mz); scene.add(mtn);
      });

      // 3. ลานหินกลาง + น้ำพุพลังงาน (Spawn Landmark)
      const plazaTile = new T.Mesh(
        new T.BoxGeometry(28, 0.26, 28),
        A.createPBRStudMaterial(0xe2e8f0, 10, 10, { roughness: 0.42 })
      );
      plazaTile.position.set(0, 0.13, 0); plazaTile.receiveShadow = true; scene.add(plazaTile);

      const fountain = new T.Group();
      const fPool = new T.Mesh(new T.CylinderGeometry(3.8, 4.2, 0.65, 16), A.createPBRStudMaterial(0x94a3b8, 3, 1));
      fPool.position.y = 0.42; fountain.add(fPool);
      const fWater = new T.Mesh(new T.CylinderGeometry(3.3, 3.3, 0.55, 16), new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.12 }));
      fWater.position.y = 0.52; fountain.add(fWater);
      const fCrystal = new T.Mesh(new T.OctahedronGeometry(1.15, 0), new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.65, metalness: 0.5 }));
      fCrystal.position.y = 2.8; fountain.add(fCrystal);
      fountain.position.set(0, 0, -3);
      scene.add(fountain);

      // 4. ถนนซิ่งรอบ Plaza + ทางลาดกระโดด 2 จุด
      const roadTex = A.createSurfaceTexture('road', '#1e293b', '#facc15', 1, 8);
      const roadMatV = new T.MeshStandardMaterial({ map: roadTex, roughness: 0.78 });
      const roadMatH = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
      [
        [18, 0.12, 0, 5.8, 42, roadMatV],
        [-18, 0.12, 0, 5.8, 42, roadMatV],
        [0, 0.12, -18, 41.8, 5.8, roadMatH],
        [0, 0.12, 18, 41.8, 5.8, roadMatH]
      ].forEach(([rx, ry, rz, rw, rd, mat]) => {
        const s = new T.Mesh(new T.BoxGeometry(rw, 0.2, rd), mat);
        s.position.set(rx, ry, rz); s.receiveShadow = true; scene.add(s);
      });

      const rampMat = A.createPBRStudMaterial(0xfacc15, 2, 2, { roughness: 0.3, emissive: 0xb45309, emissiveIntensity: 0.15 });
      const ramp1 = new T.Mesh(new T.BoxGeometry(4.8, 0.65, 5.6), rampMat);
      ramp1.position.set(18, 0.38, 6); ramp1.rotation.x = -0.22; scene.add(ramp1);
      const ramp2 = new T.Mesh(new T.BoxGeometry(4.8, 0.65, 5.6), rampMat);
      ramp2.position.set(-18, 0.38, -6); ramp2.rotation.x = 0.22; scene.add(ramp2);

      // 5. Brookhaven Pastel Villa (อัปเกรด 2 ชั้น + หน้าต่าง + ปล่องไฟ)
      const house = new T.Group();
      const hMat = A.createPBRStudMaterial(0xf472b6, 4, 2, { roughness: 0.45 });
      const hBody = new T.Mesh(new T.BoxGeometry(10.5, 6.2, 8.2), hMat);
      hBody.position.y = 3.1; hBody.castShadow = true; house.add(hBody);
      const hRoof = new T.Mesh(new T.ConeGeometry(8.5, 3.6, 4), new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
      hRoof.position.y = 8.0; hRoof.rotation.y = Math.PI / 4; hRoof.castShadow = true; house.add(hRoof);
      const hDoor = new T.Mesh(new T.BoxGeometry(2.0, 3.2, 0.35), new T.MeshStandardMaterial({ color: 0x78350f }));
      hDoor.position.set(0, 1.6, 4.15); house.add(hDoor);
      const winMat = new T.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35, roughness: 0.1 });
      [[-3.0, 2.4], [3.0, 2.4], [-3.0, 4.7], [3.0, 4.7]].forEach(([wx, wy]) => {
        const w = new T.Mesh(new T.BoxGeometry(1.7, 1.4, 0.2), winMat);
        w.position.set(wx, wy, 4.15); house.add(w);
      });
      house.position.set(0, 0.2, -36);
      scene.add(house);

      // 6. Pet Barn + เวทีโชว์ Pets 4 ตัว
      const barn = new T.Group();
      const bBody = new T.Mesh(new T.BoxGeometry(7.6, 5.0, 6.2), A.createPBRStudMaterial(0xef4444, 3, 2));
      bBody.position.y = 2.5; bBody.castShadow = true; barn.add(bBody);
      const bRoof = new T.Mesh(new T.ConeGeometry(6.2, 2.8, 4), new T.MeshStandardMaterial({ color: 0xf8fafc }));
      bRoof.position.y = 6.4; bRoof.rotation.y = Math.PI / 4; barn.add(bRoof);
      const bGate = new T.Mesh(new T.BoxGeometry(2.8, 2.9, 0.35), new T.MeshStandardMaterial({ color: 0xfde047 }));
      bGate.position.set(0, 1.45, 3.15); barn.add(bGate);
      barn.position.set(-10.5, 0.2, -9.5);
      scene.add(barn);

      const petShowcase = buildPetShowcaseStage(T, A, store);
      petShowcase.position.set(-28, 0.2, -6);
      scene.add(petShowcase);

      // 7. โถงถ้วยรางวัลและป้ายสถิติ (Trophy & Achievement Pavilion)
      const trophyHall = buildTrophyPavilion(T, A, store);
      trophyHall.position.set(0, 0.2, 36);
      trophyHall.rotation.y = Math.PI;
      scene.add(trophyHall);

      // 8. แท่นฟักไข่พลังงาน (Egg Hatch Sanctuary)
      const hatchGroup = new T.Group();
      const hatchPad = new T.Mesh(
        new T.CylinderGeometry(3.6, 4.2, 0.52, 14),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.2 })
      );
      hatchPad.position.y = 0.26; hatchGroup.add(hatchPad);
      const hatchRing = new T.Mesh(
        new T.TorusGeometry(3.5, 0.16, 8, 24),
        new T.MeshBasicMaterial({ color: 0xfde047 })
      );
      hatchRing.rotation.x = Math.PI / 2; hatchRing.position.y = 0.65; hatchGroup.add(hatchRing);
      hatchGroup.position.set(10.5, 0.2, -9.5);
      scene.add(hatchGroup);

      // 9. ซูเปอร์คาร์ 3D + เหรียญ A–Z
      const car3d = A.buildBlockyCar3D();
      car3d.position.set(9.5, 0.25, 8);
      scene.add(car3d);

      const abcCoins = [];
      const coinMat = new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.4, metalness: 0.65, roughness: 0.18 });
      PLAZA_ABC_COINS.forEach((spec) => {
        const mesh = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 0.26, 14), coinMat);
        mesh.rotation.z = Math.PI / 2;
        mesh.position.set(spec.x, 1.4, spec.z);
        scene.add(mesh);
        abcCoins.push({ spec, mesh, cooldown: 0 });
      });

      // 10. ประตูวาร์ปใหญ่ทั้ง 6 โซน พร้อมป้าย 3D แสดงชื่อ คำอธิบาย และสถานะ
      const portals = [];
      PORTAL_LAYOUT.forEach((loc) => {
        const meta = B3D.ZONE_META[loc.id];
        const statusText = store.getZoneStatusText(loc.id);
        const gate = buildGrandPortalGate(T, A, meta, statusText);
        gate.position.set(loc.x, 0.2, loc.z);
        gate.lookAt(0, 0.2, 0);
        scene.add(gate);
        portals.push({ zoneId: loc.id, meta, gate });
      });

      // 11. ต้นไม้และโคมไฟประดับด้วย InstancedMesh (ประหยัด Draw Calls)
      A.scatterInstancedTrees(scene, [
        [-48, -46, 1.15], [-46, -12, 1.0], [-48, 22, 1.1], [-45, 46, 1.2],
        [48, -46, 1.15], [46, -12, 1.0], [48, 22, 1.1], [45, 46, 1.2],
        [-18, -48, 1.05], [18, -48, 1.05], [-16, 48, 1.05], [16, 48, 1.05]
      ], { leafColor: 0x16a34a });

      A.scatterInstancedLamps(scene, [
        [-13, -13], [13, -13], [-13, 13], [13, 13],
        [-22, -22], [22, -22], [-22, 22], [22, 22]
      ]);

      // เมฆลอยบนท้องฟ้า
      const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      for (let i = 0; i < 12; i++) {
        const cl = new T.Group();
        const b1 = new T.Mesh(new T.BoxGeometry(11, 2.2, 5.5), cloudMat);
        const b2 = new T.Mesh(new T.BoxGeometry(6, 2.0, 4.2), cloudMat);
        b2.position.set(2.2, 1.4, 0);
        cl.add(b1, b2);
        cl.position.set(-60 + Math.random() * 120, 32 + Math.random() * 10, -60 + Math.random() * 120);
        scene.add(cl);
      }

      // แสดงไข่บนหัวผู้เล่นทันทีหากเพิ่งขโมยกลับมาจากโซน Desert
      const pendingEgg = store.get().inventory.pendingEgg;
      if (pendingEgg) {
        const ce = A.createEgg3DMesh(T, pendingEgg);
        ce.scale.setScalar(0.66);
        ce.position.y = -0.3;
        ctx.engine.setCarried('egg', pendingEgg, ce, '🥚 ' + pendingEgg.colorName + ' ' + pendingEgg.word);
      }

      return {
        id: 'plaza',
        isHub: true,
        scene,
        bounds: { minX: -53, maxX: 53, minZ: -53, maxZ: 53 },
        spawn: { x: 0, y: 0.26, z: 5, yaw: 0 },
        allowCar: true,
        car3d,
        maxHp: 100,
        lives: 99,

        getMissionInfo() {
          const d = store.get();
          if (d.inventory.pendingEgg) {
            return {
              tag: '🥚 มีไข่รอฟักที่แท่นสีฟ้า!',
              text: 'นำไข่ ' + d.inventory.pendingEgg.colorName + ' ' + d.inventory.pendingEgg.word + ' ไปฟักที่แท่นด้านขวาบนเพื่อรับสัตว์เลี้ยงสีใหม่!',
              speak: 'Bring your egg to the blue hatch sanctuary!'
            };
          }
          return {
            tag: '🏠 BLOX PLAZA — MAIN HUB (6 WORLDS)',
            text: 'เดินเข้าประตูวาร์ป 6 โซนรอบลาน, ชมโถงรางวัล, เวทีสัตว์เลี้ยง หรือขับรถเก็บเหรียญ A–Z!',
            speak: 'Welcome to Blox Plaza! Pick any portal to start your adventure!'
          };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // แอนิเมชันน้ำพุ, น้ำทะเล, ประตูวาร์ป, ถ้วยรางวัล และเวทีสัตว์เลี้ยง
          fCrystal.rotation.y += dt * 1.6;
          fCrystal.position.y = 2.8 + Math.sin(eng.elapsed * 3) * 0.25;
          waterTex.offset.x = (waterTex.offset.x + dt * 0.03) % 1;
          waterTex.offset.y = (waterTex.offset.y + dt * 0.02) % 1;
          hatchRing.rotation.z += dt * 1.2;

          portals.forEach((p) => {
            p.gate.userData.ring.rotation.z += dt * 1.5;
            p.gate.userData.core.rotation.y += dt * 2.5;
            p.gate.userData.core.position.y = 4.1 + Math.sin(eng.elapsed * 3.5) * 0.22;
          });

          trophyHall.userData.trophies.forEach((tr, i) => {
            if (tr.unlocked) {
              tr.mesh.rotation.y += dt * 1.8;
              tr.mesh.position.y = 2.55 + Math.sin(eng.elapsed * 3 + i) * 0.12;
            }
          });

          petShowcase.userData.showcasePets.forEach((sp) => {
            sp.mesh.position.y = sp.baseY + Math.sin(eng.elapsed * 4 + sp.phase) * 0.22;
            sp.mesh.rotation.y += dt * 0.8;
            if (sp.mesh.userData.wingL) {
              const fl = Math.sin(eng.elapsed * 12 + sp.phase) * 0.42;
              sp.mesh.userData.wingL.rotation.z = fl;
              sp.mesh.userData.wingR.rotation.z = -fl;
            }
            if (sp.type === 'cat' && sp.mesh.userData.bodyMat) {
              sp.mesh.userData.bodyMat.color.setHSL((eng.elapsed * 0.2) % 1, 0.78, 0.7);
            }
          });

          // ทางลาดกระโดดรถ
          if (eng.inCar && eng.onGround) {
            const onR1 = Math.abs(px - 18) < 2.8 && Math.abs(pz - 6) < 3.0;
            const onR2 = Math.abs(px - (-18)) < 2.8 && Math.abs(pz - (-6)) < 3.0;
            if (onR1 || onR2) {
              eng.vy = 13.5;
              eng.onGround = false;
              A.playSfx('boost');
            }
          }

          // เก็บเหรียญ A–Z
          abcCoins.forEach((c) => {
            if (c.cooldown > 0) {
              c.cooldown -= dt;
              c.mesh.visible = c.cooldown <= 0;
              return;
            }
            c.mesh.rotation.y += dt * 2.6;
            if (Math.hypot(px - c.spec.x, pz - c.spec.z) < (eng.inCar ? 2.9 : 2.1)) {
              c.cooldown = 14;
              c.mesh.visible = false;
              A.playSfx('pickup');
              eng.spawnBurst(c.mesh.position.clone(), 0xfacc15);
              A.speak(c.spec.l + '! ' + c.spec.w + '!', store.get().profile.ageMode === 'toddler');
              eng.showBanner('🪙 ' + c.spec.l + ' — ' + c.spec.w.toUpperCase() + '! (+5 Gold)', 'bg-yellow-300 text-slate-950');
              store.claimReward('plaza_coin_' + c.spec.l + '_' + Math.floor(Date.now() / 10000), {
                zoneId: 'plaza',
                logQuest: false,
                xp: 5,
                gold: 5
              });
            }
          });

          // ฟักไข่จากโซน Desert ที่แท่น (10.5, -9.5)
          const egg = store.get().inventory.pendingEgg;
          if (egg && Math.hypot(px - 10.5, pz - (-9.5)) < 4.5) {
            const hatched = Object.assign({}, egg);
            const d = store.get();
            d.inventory.pendingEgg = null;
            d.zoneProgress.desert.eggsHatched += 1;
            d.pets.colorHex = hatched.hex;
            store.save();

            eng.clearCarried();
            if (eng.pet && eng.pet.userData.bodyMat) eng.pet.userData.bodyMat.color.setHex(hatched.hex);
            A.playSfx('hatch');
            A.Music.setSituation('victory');
            eng.spawnBurst(new T.Vector3(10.5, 2.4, -9.5), hatched.hex);
            A.speak('You hatched the ' + hatched.colorName + ' ' + hatched.word + ' pet!', false);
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
          for (let i = 0; i < portals.length; i++) {
            const p = portals[i];
            if (Math.hypot(px - p.gate.position.x, pz - p.gate.position.z) < 5.6) {
              return { id: 'portal:' + p.zoneId, label: p.meta.icon + ' เข้าสู่ ' + p.meta.thName };
            }
          }
          if (Math.hypot(px - (-10.5), pz - (-9.5)) < 6.0 && !eng.inCar) {
            return { id: 'barn', label: '🐾 เปิด Pet Barn เปลี่ยนสัตว์เลี้ยง' };
          }
          if (eng.inCar) return { id: 'horn', label: '📯 บีบแตรรถ!' };
          if (Math.hypot(px - car3d.position.x, pz - car3d.position.z) < 5.5) {
            return { id: 'car_in', label: '🚗 ขับซูเปอร์คาร์ 3D!' };
          }
          return null;
        },

        onContextAction(actionId, eng) {
          if (actionId.indexOf('portal:') === 0) {
            const targetZone = actionId.split(':')[1];
            A.playSfx('portal');
            if (eng.inCar) eng.toggleCar();
            B3D.TeleportManager.enterZoneFromHub(targetZone);
          } else if (actionId === 'barn') {
            eng.openPetBarnModal();
          } else if (actionId === 'car_in') {
            eng.toggleCar();
          } else if (actionId === 'horn') {
            eng.honkHorn();
          }
        },

        getGuideTarget() {
          if (store.get().inventory.pendingEgg) return new T.Vector3(10.5, 2, -9.5);
          return null;
        },

        getLabels(eng) {
          const list = [
            { pos: new T.Vector3(10.5, 2.8, -9.5), text: '🥚 แท่นฟักไข่ (HATCH SANCTUARY)', cls: 'bg-sky-500/95 text-white' },
            { pos: new T.Vector3(-10.5, 7.6, -9.5), text: '🐾 PET BARN', cls: 'bg-pink-500/95 text-white' },
            { pos: new T.Vector3(0, 9.6, -36), text: '🏡 HOME VILLA', cls: 'bg-amber-400/95 text-slate-950' }
          ];
          if (!eng.inCar) {
            list.push({ pos: new T.Vector3(car3d.position.x, 3.2, car3d.position.z), text: '🏎️ SUPERCAR 3D', cls: 'bg-rose-500/95 text-white' });
          }
          abcCoins.forEach((c) => {
            if (c.cooldown <= 0 && Math.hypot(eng.avatar.position.x - c.spec.x, eng.avatar.position.z - c.spec.z) < 20) {
              list.push({ pos: new T.Vector3(c.spec.x, 2.8, c.spec.z), text: c.spec.l + ' (' + c.spec.w + ')', cls: 'bg-yellow-400/95 text-slate-950' });
            }
          });
          return list;
        },

        dispose() {}
      };
    }
  };
})();