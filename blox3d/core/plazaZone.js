/**
 * blox3d/zones/plazaZone.js
 * Independent Main Hub Scene: Blox Plaza
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  const PLAZA_ABC_COINS = [
    { l: 'A', w: 'Apple', x: 15, z: -10 }, { l: 'B', w: 'Ball', x: 15, z: 0 },
    { l: 'C', w: 'Cat', x: 15, z: 10 },   { l: 'D', w: 'Dog', x: 8, z: 15 },
    { l: 'E', w: 'Egg', x: 0, z: 15 },     { l: 'F', w: 'Fish', x: -8, z: 15 },
    { l: 'G', w: 'Green', x: -15, z: 10 }, { l: 'H', w: 'Happy', x: -15, z: 0 },
    { l: 'I', w: 'Ice Cream', x: -15, z: -10 }, { l: 'J', w: 'Jump', x: -8, z: -15 },
    { l: 'R', w: 'Rocket', x: 0, z: -15 }, { l: 'S', w: 'Star', x: 8, z: -15 }
  ];

  const PORTAL_ZONES = ['forest', 'desert', 'island', 'cafe', 'obby', 'pier', 'ctr'];

  function buildPortalGate(T, meta) {
    const g = new T.Group();
    const pillarMat = new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const glowMat = new T.MeshStandardMaterial({
      color: meta.color,
      emissive: meta.color,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.82
    });

    const base = new T.Mesh(new T.CylinderGeometry(3.2, 3.6, 0.45, 12), pillarMat);
    base.position.y = 0.22;
    base.receiveShadow = true;
    g.add(base);

    const archL = new T.Mesh(new T.BoxGeometry(0.75, 5.2, 0.75), pillarMat);
    archL.position.set(-2.2, 2.8, 0);
    archL.castShadow = true;
    g.add(archL);

    const archR = new T.Mesh(new T.BoxGeometry(0.75, 5.2, 0.75), pillarMat);
    archR.position.set(2.2, 2.8, 0);
    archR.castShadow = true;
    g.add(archR);

    const topBar = new T.Mesh(new T.BoxGeometry(5.3, 0.85, 0.9), pillarMat);
    topBar.position.set(0, 5.4, 0);
    g.add(topBar);

    const ring = new T.Mesh(new T.TorusGeometry(1.75, 0.22, 8, 20), glowMat);
    ring.position.set(0, 2.9, 0);
    g.add(ring);

    const core = new T.Mesh(new T.OctahedronGeometry(0.72, 0), glowMat);
    core.position.set(0, 2.9, 0);
    g.add(core);

    g.userData = { ring, core, zoneId: meta.id };
    return g;
  }

  B3D.Zones.plaza = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;

      // 1. ท้องฟ้า แสง และหมอกเฉพาะ Blox Plaza
      scene.background = new T.Color(0x60a5fa);
      scene.fog = new T.FogExp2(0x7dd3fc, 0.0048);

      scene.add(new T.HemisphereLight(0xe0f2fe, 0x1e3a2f, 0.98));
      const sun = new T.DirectionalLight(0xfffbeb, 1.15);
      sun.position.set(36, 62, 28);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 160;
      const d = 48;
      sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
      sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
      scene.add(sun);

      // 2. เกาะลานกลางอิสระ (84 x 84) + มหาสมุทรล้อมรอบ
      const grassMat = new T.MeshStandardMaterial({ map: A.createStudTexture(0x22c55e, 24, 24), roughness: 0.65 });
      const islandBase = new T.Mesh(new T.BoxGeometry(84, 2, 84), grassMat);
      islandBase.position.set(0, -1, 0);
      islandBase.receiveShadow = true;
      scene.add(islandBase);

      const ocean = new T.Mesh(
        new T.PlaneGeometry(340, 340),
        new T.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.16 })
      );
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.y = -0.82;
      scene.add(ocean);

      // 3. ลานหินกลาง + จุดเกิด (Spawn Emblem)
      const plazaTile = new T.Mesh(
        new T.BoxGeometry(24, 0.24, 24),
        new T.MeshStandardMaterial({ map: A.createStudTexture(0xe2e8f0, 8, 8), roughness: 0.5 })
      );
      plazaTile.position.set(0, 0.12, 0);
      plazaTile.receiveShadow = true;
      scene.add(plazaTile);

      const spawnRing = new T.Mesh(
        new T.RingGeometry(2.2, 2.9, 24),
        new T.MeshBasicMaterial({ color: 0xfacc15, side: T.DoubleSide })
      );
      spawnRing.rotation.x = -Math.PI / 2;
      spawnRing.position.set(0, 0.28, 0);
      scene.add(spawnRing);

      // 4. ถนนวนรอบลาน + ทางลาดกระโดด 2 จุด
      const roadMat = new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
      [
        [15, 0.1, 0, 5.5, 36],
        [-15, 0.1, 0, 5.5, 36],
        [0, 0.1, -15, 35.5, 5.5],
        [0, 0.1, 15, 35.5, 5.5]
      ].forEach(([rx, ry, rz, rw, rd]) => {
        const strip = new T.Mesh(new T.BoxGeometry(rw, 0.18, rd), roadMat);
        strip.position.set(rx, ry, rz);
        strip.receiveShadow = true;
        scene.add(strip);
      });

      const rampMat = new T.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
      const ramp1 = new T.Mesh(new T.BoxGeometry(4.4, 0.6, 5.2), rampMat);
      ramp1.position.set(15, 0.35, 5);
      ramp1.rotation.x = -0.22;
      scene.add(ramp1);

      const ramp2 = new T.Mesh(new T.BoxGeometry(4.4, 0.6, 5.2), rampMat);
      ramp2.position.set(-15, 0.35, -5);
      ramp2.rotation.x = 0.22;
      scene.add(ramp2);

      // 5. บ้าน Brookhaven + Pet Barn + แท่นฟักไข่
      const house = new T.Group();
      const hBody = new T.Mesh(new T.BoxGeometry(8, 5, 6), new T.MeshStandardMaterial({ map: A.createStudTexture(0xf472b6, 3, 2) }));
      hBody.position.y = 2.5; hBody.castShadow = true; house.add(hBody);
      const hRoof = new T.Mesh(new T.ConeGeometry(6.4, 2.8, 4), new T.MeshStandardMaterial({ color: 0xfacc15 }));
      hRoof.position.y = 6.4; hRoof.rotation.y = Math.PI / 4; house.add(hRoof);
      const hDoor = new T.Mesh(new T.BoxGeometry(1.6, 2.7, 0.3), new T.MeshStandardMaterial({ color: 0x78350f }));
      hDoor.position.set(0, 1.35, 3.1); house.add(hDoor);
      house.position.set(0, 0.2, -26);
      scene.add(house);

      const barn = new T.Group();
      const bBody = new T.Mesh(new T.BoxGeometry(6.5, 4.4, 5.5), new T.MeshStandardMaterial({ map: A.createStudTexture(0xef4444, 2, 2) }));
      bBody.position.y = 2.2; bBody.castShadow = true; barn.add(bBody);
      const bRoof = new T.Mesh(new T.ConeGeometry(5.3, 2.4, 4), new T.MeshStandardMaterial({ color: 0xf8fafc }));
      bRoof.position.y = 5.6; bRoof.rotation.y = Math.PI / 4; barn.add(bRoof);
      const bGate = new T.Mesh(new T.BoxGeometry(2.4, 2.5, 0.3), new T.MeshStandardMaterial({ color: 0xfde047 }));
      bGate.position.set(0, 1.25, 2.8); barn.add(bGate);
      barn.position.set(-8.5, 0.2, -7.5);
      scene.add(barn);

      const hatchPad = new T.Mesh(
        new T.CylinderGeometry(3.2, 3.6, 0.45, 10),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
      );
      hatchPad.position.set(8.5, 0.3, -7.5);
      scene.add(hatchPad);

      // 6. รถซูเปอร์คาร์ 3D + เหรียญ A–Z บนถนนรอบ Plaza
      const car3d = A.buildBlockyCar3D();
      car3d.position.set(7.5, 0.25, 6);
      scene.add(car3d);

      const abcCoins = [];
      const coinMat = new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2 });
      PLAZA_ABC_COINS.forEach((spec) => {
        const mesh = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.25, 12), coinMat);
        mesh.rotation.z = Math.PI / 2;
        mesh.position.set(spec.x, 1.35, spec.z);
        scene.add(mesh);
        abcCoins.push({ spec, mesh, cooldown: 0 });
      });

      // 7. ประตูวาร์ป 3D ทั้ง 6 โซน (เรียงรอบ Blox Plaza)
      const portals = [];
      PORTAL_ZONES.forEach((zid) => {
        const meta = B3D.ZONE_META[zid];
        const gate = buildPortalGate(T, meta);
        gate.position.set(meta.portalPos[0], meta.portalPos[1], meta.portalPos[2]);
        gate.lookAt(0, meta.portalPos[1], 0);
        scene.add(gate);
        portals.push({ zoneId: zid, meta, gate });
      });

      // เมฆลอยประดับฉาก
      const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      for (let i = 0; i < 10; i++) {
        const cl = new T.Group();
        const b1 = new T.Mesh(new T.BoxGeometry(9, 2.0, 5), cloudMat);
        const b2 = new T.Mesh(new T.BoxGeometry(5, 1.8, 3.8), cloudMat);
        b2.position.set(2, 1.3, 0);
        cl.add(b1); cl.add(b2);
        cl.position.set(-45 + Math.random() * 90, 26 + Math.random() * 8, -45 + Math.random() * 90);
        scene.add(cl);
      }

      // ถ้ามีไข่ติดกลับมาจากโซน Desert แสดงไข่บนหัวตัวละครทันที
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
        bounds: { minX: -39, maxX: 39, minZ: -39, maxZ: 39 },
        spawn: { x: 0, y: 0.25, z: 2, yaw: 0 },
        allowCar: true,
        car3d,
        maxHp: 100,
        lives: 99,

        getMissionInfo() {
          const d = store.get();
          if (d.inventory.pendingEgg) {
            return {
              tag: '🥚 มีไข่รอฟักที่แท่น!',
              text: 'เดินไปที่แท่นวงกลมสีฟ้า (ขวาบน) เพื่อฟักไข่ ' + d.inventory.pendingEgg.colorName + ' ' + d.inventory.pendingEgg.word + '!',
              speak: 'Bring your egg to the blue hatch pad!'
            };
          }
          return {
            tag: '🏠 BLOX PLAZA — MAIN HUB',
            text: 'เดินเข้าประตูวาร์ป 6 โซนรอบลาน, กด 🗺️ แผนที่วาร์ป, ขับรถเก็บ A–Z หรือแวะ Pet Barn!',
            speak: 'Welcome to Blox Plaza! Choose one of the six adventure zones!'
          };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // หมุนแกนประตูวาร์ปทั้ง 6 โซน
          portals.forEach((p) => {
            p.gate.userData.ring.rotation.z += dt * 1.4;
            p.gate.userData.core.rotation.y += dt * 2.4;
          });

          // ทางลาดกระโดดเมื่อขับรถ
          if (eng.inCar && eng.onGround) {
            const onR1 = Math.abs(px - 15) < 2.6 && Math.abs(pz - 5) < 2.8;
            const onR2 = Math.abs(px - (-15)) < 2.6 && Math.abs(pz - (-5)) < 2.8;
            if (onR1 || onR2) {
              eng.vy = 13.0;
              eng.onGround = false;
              A.playSfx('boost');
            }
          }

          // เก็บเหรียญ A–Z รอบถนน Plaza (ผ่าน RewardGuard ป้องกันซ้ำในรอบเดียวกัน)
          abcCoins.forEach((c) => {
            if (c.cooldown > 0) {
              c.cooldown -= dt;
              c.mesh.visible = c.cooldown <= 0;
              return;
            }
            c.mesh.rotation.y += dt * 2.5;
            if (Math.hypot(px - c.spec.x, pz - c.spec.z) < (eng.inCar ? 2.8 : 2.0)) {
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

          // ฟักไข่ที่นำกลับมาจาก Desert เมื่อเดินถึงแท่นสีฟ้า (8.5, -7.5)
          const egg = store.get().inventory.pendingEgg;
          if (egg && Math.hypot(px - 8.5, pz - (-7.5)) < 4.2) {
            const hatched = Object.assign({}, egg);
            const d = store.get();
            d.inventory.pendingEgg = null;
            d.zoneProgress.desert.eggsHatched += 1;
            d.pets.colorHex = hatched.hex;
            store.save();

            eng.clearCarried();
            if (eng.pet && eng.pet.userData.bodyMat) eng.pet.userData.bodyMat.color.setHex(hatched.hex);
            A.playSfx('hatch');
            eng.spawnBurst(new T.Vector3(8.5, 2.2, -7.5), hatched.hex);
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

          // ตรวจระยะประตูวาร์ป 6 โซนก่อน
          for (let i = 0; i < portals.length; i++) {
            const p = portals[i];
            if (Math.hypot(px - p.gate.position.x, pz - p.gate.position.z) < 4.5) {
              return { id: 'portal:' + p.zoneId, label: p.meta.icon + ' เข้าสู่ ' + p.meta.thName };
            }
          }
          if (Math.hypot(px - (-8.5), pz - (-7.5)) < 5.5 && !eng.inCar) {
            return { id: 'barn', label: '🐾 เปลี่ยนสัตว์เลี้ยง' };
          }
          if (eng.inCar) return { id: 'horn', label: '📯 บีบแตรรถ!' };
          if (Math.hypot(px - car3d.position.x, pz - car3d.position.z) < 5.2) {
            return { id: 'car_in', label: '🚗 ขับรถ 3D!' };
          }
          return null;
        },

        onContextAction(actionId, eng) {
          if (actionId.indexOf('portal:') === 0) {
            const targetZone = actionId.split(':')[1];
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
          if (store.get().inventory.pendingEgg) return new T.Vector3(8.5, 2, -7.5);
          return null;
        },

        getLabels(eng) {
          const list = [
            { pos: new T.Vector3(8.5, 2.7, -7.5), text: '🥚 แท่นฟักไข่ (HATCH PAD)', cls: 'bg-sky-500/95 text-white' },
            { pos: new T.Vector3(-8.5, 7.0, -7.5), text: '🐾 PET BARN', cls: 'bg-pink-500/95 text-white' },
            { pos: new T.Vector3(0, 7.8, -26), text: '🏡 HOME HOUSE', cls: 'bg-amber-400/95 text-slate-950' }
          ];
          if (!eng.inCar) {
            list.push({ pos: new T.Vector3(car3d.position.x, 3.0, car3d.position.z), text: '🏎️ SUPERCAR 3D', cls: 'bg-rose-500/95 text-white' });
          }
          // ป้ายชื่อโซน + สถานะภารกิจเหนือประตูวาร์ปทั้ง 6 โซน
          portals.forEach((p) => {
            const st = store.getZoneStatusText(p.zoneId);
            list.push({
              pos: new T.Vector3(p.gate.position.x, 6.4, p.gate.position.z),
              text: p.meta.icon + ' ' + p.meta.thName + ' • ' + st,
              cls: 'bg-slate-950/90 text-yellow-300 border border-white/50'
            });
          });
          abcCoins.forEach((c) => {
            if (c.cooldown <= 0 && Math.hypot(eng.avatar.position.x - c.spec.x, eng.avatar.position.z - c.spec.z) < 18) {
              list.push({ pos: new T.Vector3(c.spec.x, 2.7, c.spec.z), text: c.spec.l + ' (' + c.spec.w + ')', cls: 'bg-yellow-400/95 text-slate-950' });
            }
          });
          return list;
        },

        dispose() {}
      };
    }
  };
})();
