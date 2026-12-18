/**
 * blox3d/zones/cafeZone.js (Phase 2C Production)
 * Independent World 4: Blox Cafe 3D — Restaurant & Kitchen Tycoon
 * Scale: 80x80 | Full Cafe Building, Kitchen Appliances + Steam, Dining Patio,
 * Detailed 3D Foods, Animated Customers & Warm Lo-Fi Jazz Music
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function buildDiningSet(T, A) {
    const g = new T.Group();
    const woodMat = new T.MeshStandardMaterial({
      map: A.createSurfaceTexture('wood', '#b45309', '#92400e', 2, 2),
      roughness: 0.65
    });
    const metalMat = new T.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 });
    const seatMat = A.createPBRStudMaterial(0xf472b6, 1, 1, { roughness: 0.45 });
    const umbMat = A.createPBRStudMaterial(0x38bdf8, 2, 2, { roughness: 0.5 });

    // Table top + leg
    const top = new T.Mesh(new T.CylinderGeometry(1.85, 1.85, 0.22, 14), woodMat);
    top.position.y = 1.55;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);

    const leg = new T.Mesh(new T.CylinderGeometry(0.18, 0.32, 1.55, 8), metalMat);
    leg.position.y = 0.78;
    g.add(leg);

    // Patio umbrella
    const pole = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 4.6, 8), metalMat);
    pole.position.y = 2.4;
    g.add(pole);

    const canopy = new T.Mesh(new T.ConeGeometry(3.0, 1.2, 8), umbMat);
    canopy.position.y = 4.65;
    canopy.castShadow = true;
    g.add(canopy);

    // 2 Chairs
    [-2.4, 2.4].forEach((cx) => {
      const seat = new T.Mesh(new T.BoxGeometry(1.15, 0.22, 1.15), seatMat);
      seat.position.set(cx, 0.95, 0);
      seat.castShadow = true;
      g.add(seat);
      const back = new T.Mesh(new T.BoxGeometry(0.22, 1.1, 1.15), seatMat);
      back.position.set(cx + (cx > 0 ? 0.48 : -0.48), 1.48, 0);
      g.add(back);
      const cLeg = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 0.95, 6), metalMat);
      cLeg.position.set(cx, 0.48, 0);
      g.add(cLeg);
    });

    return g;
  }

  function buildKitchenAppliances(T, A, scene) {
    const steelMat = new T.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.22 });
    const darkMat = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 });
    const glowMat = new T.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.85 });

    // Stainless Fridge (Left Kitchen)
    const fridge = new T.Group();
    const fBody = new T.Mesh(new T.BoxGeometry(3.0, 5.2, 2.4), steelMat);
    fBody.position.y = 2.6;
    fBody.castShadow = true;
    fridge.add(fBody);
    const fHandle = new T.Mesh(new T.BoxGeometry(0.18, 1.5, 0.22), darkMat);
    fHandle.position.set(0.9, 3.2, 1.25);
    fridge.add(fHandle);
    fridge.position.set(-10.5, 0.25, -20.5);
    scene.add(fridge);

    // Burger Grill & Oven (Center Kitchen)
    const grill = new T.Group();
    const gBody = new T.Mesh(new T.BoxGeometry(6.4, 2.1, 2.4), darkMat);
    gBody.position.y = 1.05;
    gBody.castShadow = true;
    grill.add(gBody);
    const hotplate = new T.Mesh(new T.BoxGeometry(5.6, 0.18, 1.8), glowMat);
    hotplate.position.y = 2.15;
    grill.add(hotplate);
    const hood = new T.Mesh(new T.BoxGeometry(6.8, 1.4, 2.8), steelMat);
    hood.position.y = 5.6;
    grill.add(hood);
    grill.position.set(-1.5, 0.25, -20.5);
    scene.add(grill);

    // Espresso & Juice Station (Right Kitchen)
    const coffee = new T.Group();
    const cCounter = new T.Mesh(new T.BoxGeometry(5.4, 2.1, 2.4), A.createPBRStudMaterial(0xf59e0b, 2, 1));
    cCounter.position.y = 1.05;
    coffee.add(cCounter);
    const machine = new T.Mesh(new T.BoxGeometry(2.2, 1.6, 1.5), new T.MeshStandardMaterial({ color: 0xef4444, metalness: 0.55, roughness: 0.2 }));
    machine.position.set(-1.1, 2.9, 0);
    coffee.add(machine);
    const dispenser = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 1.7, 10), new T.MeshStandardMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 }));
    dispenser.position.set(1.3, 2.95, 0);
    coffee.add(dispenser);
    coffee.position.set(8.5, 0.25, -20.5);
    scene.add(coffee);

    // Animated Kitchen Steam Puffs above Grill
    const steamPuffs = [];
    const puffGeo = new T.SphereGeometry(0.45, 8, 8);
    const puffMat = new T.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45 });
    for (let i = 0; i < 8; i++) {
      const p = new T.Mesh(puffGeo, puffMat);
      const yOff = (i / 8) * 3.0;
      p.position.set(-3.4 + (i % 4) * 1.3, 2.6 + yOff, -20.5);
      scene.add(p);
      steamPuffs.push({ mesh: p, baseX: p.position.x, y: 2.6 + yOff, spd: 0.9 + (i % 3) * 0.35 });
    }
    return steamPuffs;
  }

  B3D.Zones.cafe = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const d = store.get();
      const isToddler = d.profile.ageMode === 'toddler';
      const targetOrders = isToddler ? 2 : 3;

      // 1. Warm Relaxing Lo-Fi Cafe Music
      A.Music.playZone('cafe');
      A.Music.setSituation('mission_start');

      // 2. Cozy Sunny Afternoon Lighting
      scene.background = new T.Color(0x93c5fd);
      scene.fog = new T.FogExp2(0xe0f2fe, 0.0042);

      scene.add(new T.HemisphereLight(0xfffbeb, 0x78350f, 1.05));
      const sun = new T.DirectionalLight(0xfff7ed, 1.2);
      sun.position.set(34, 62, 36);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 170;
      const dSh = 46;
      sun.shadow.camera.left = -dSh; sun.shadow.camera.right = dSh;
      sun.shadow.camera.top = dSh; sun.shadow.camera.bottom = -dSh;
      scene.add(sun);

      const cafeWarmLight = new T.PointLight(0xfde68a, 1.6, 36);
      cafeWarmLight.position.set(0, 8, -12);
      scene.add(cafeWarmLight);

      // 3. 80x80 Cafe Courtyard + Checkered Bistro Floor + Wooden Terrace
      const grassMat = A.createPBRStudMaterial(0x4ade80, 24, 24, { roughness: 0.7 });
      const base = new T.Mesh(new T.BoxGeometry(80, 2, 80), grassMat);
      base.position.set(0, -1, 0);
      base.receiveShadow = true;
      scene.add(base);

      const bistroFloor = new T.Mesh(
        new T.BoxGeometry(36, 0.28, 34),
        new T.MeshStandardMaterial({
          map: A.createSurfaceTexture('checker', '#f8fafc', '#38bdf8', 10, 9),
          roughness: 0.42
        })
      );
      bistroFloor.position.set(0, 0.14, -7);
      bistroFloor.receiveShadow = true;
      scene.add(bistroFloor);

      const patioDeck = new T.Mesh(
        new T.BoxGeometry(44, 0.22, 22),
        new T.MeshStandardMaterial({
          map: A.createSurfaceTexture('wood', '#d97706', '#b45309', 10, 5),
          roughness: 0.65
        })
      );
      patioDeck.position.set(0, 0.11, 18);
      patioDeck.receiveShadow = true;
      scene.add(patioDeck);

      // 4. Full Cafe Architecture (Walls, Striped Awning, Neon Menu Sign)
      const wallMat = new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
      const backWall = new T.Mesh(new T.BoxGeometry(32, 8.2, 1.2), wallMat);
      backWall.position.set(0, 4.1, -23);
      backWall.receiveShadow = true;
      scene.add(backWall);

      [-15.5, 15.5].forEach((wx) => {
        const sideWall = new T.Mesh(new T.BoxGeometry(1.2, 8.2, 14), wallMat);
        sideWall.position.set(wx, 4.1, -16.5);
        sideWall.castShadow = true;
        scene.add(sideWall);
      });

      const roofDeck = new T.Mesh(new T.BoxGeometry(34, 0.9, 16), A.createPBRStudMaterial(0xf97316, 8, 4));
      roofDeck.position.set(0, 8.5, -16);
      roofDeck.castShadow = true;
      scene.add(roofDeck);

      // Striped front awning
      for (let i = 0; i < 8; i++) {
        const stripe = new T.Mesh(
          new T.BoxGeometry(4.0, 0.35, 4.8),
          new T.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xf8fafc, roughness: 0.45 })
        );
        stripe.position.set(-14 + i * 4.0, 7.6, -7.2);
        stripe.rotation.x = 0.25;
        scene.add(stripe);
      }

      const menuBoard = A.createBillboardSign(
        ['🍔 BLOX CAFE 3D MENU', 'BURGER • PIZZA • ICE CREAM • JUICE', 'เสิร์ฟให้ครบ ' + targetOrders + ' ออเดอร์รับรางวัล!'],
        '#7c2d12',
        '#facc15',
        12.5,
        3.6
      );
      menuBoard.position.set(0, 11.0, -8.5);
      scene.add(menuBoard);

      // Kitchen Appliances & Steam
      const steamPuffs = buildKitchenAppliances(T, A, scene);

      // 5. Serving Counter + 4 Detailed 3D Food Stations (slotX: -9, -3, 3, 9 at z = -12)
      const counter = new T.Mesh(
        new T.BoxGeometry(25, 1.7, 2.8),
        A.createPBRStudMaterial(0xf472b6, 8, 1, { roughness: 0.35 })
      );
      counter.position.set(0, 0.95, -12);
      counter.castShadow = true;
      counter.receiveShadow = true;
      scene.add(counter);

      const counterTop = new T.Mesh(
        new T.BoxGeometry(25.4, 0.22, 3.2),
        new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.1 })
      );
      counterTop.position.set(0, 1.88, -12);
      scene.add(counterTop);

      const cafeFoodMeshes = [];
      A.CAFE_FOODS_3D.forEach((f) => {
        const fm = A.buildFood3DMesh(f);
        fm.position.set(f.slotX, 2.0, -12);
        scene.add(fm);

        const padRing = new T.Mesh(
          new T.RingGeometry(1.15, 1.45, 16),
          new T.MeshBasicMaterial({ color: f.color, side: T.DoubleSide, transparent: true, opacity: 0.75 })
        );
        padRing.rotation.x = -Math.PI / 2;
        padRing.position.set(f.slotX, 0.3, -9.2);
        scene.add(padRing);

        cafeFoodMeshes.push({ spec: f, mesh: fm, pickZ: -9.2 });
      });

      // 6. Dining Furniture & Ambient Seated Customers
      [[-13, 2], [13, 2], [-14, 15], [14, 15], [-6, 22], [6, 22]].forEach(([tx, tz]) => {
        const set = buildDiningSet(T, A);
        set.position.set(tx, 0.22, tz);
        scene.add(set);
      });

      const guest1 = A.buildBlockyAvatar3D(0xa855f7, 0xfacc15);
      guest1.position.set(-15.4, 0.25, 2);
      guest1.rotation.y = Math.PI / 2;
      scene.add(guest1);

      const guest2 = A.buildBlockyAvatar3D(0x0ea5e9, 0xf43f5e);
      guest2.position.set(15.4, 0.25, 2);
      guest2.rotation.y = -Math.PI / 2;
      scene.add(guest2);

      // Main Ordering Customer at (0, 0.28, 1.5) + Glowing Serve Zone Mat
      const serveMat = new T.Mesh(
        new T.RingGeometry(2.4, 2.9, 24),
        new T.MeshBasicMaterial({ color: 0x22c55e, side: T.DoubleSide, transparent: true, opacity: 0.75 })
      );
      serveMat.rotation.x = -Math.PI / 2;
      serveMat.position.set(0, 0.32, 1.5);
      scene.add(serveMat);

      let cafeNpc = A.buildBlockyAvatar3D(0x10b981, 0x0ea5e9);
      cafeNpc.position.set(0, 0.28, 1.5);
      cafeNpc.rotation.y = Math.PI;
      scene.add(cafeNpc);

      // Instanced Courtyard Trees & Lamps
      A.scatterInstancedTrees(scene, [
        [-32, -28, 1.1], [32, -28, 1.1], [-34, 0, 1.05], [34, 0, 1.05],
        [-32, 28, 1.15], [32, 28, 1.15], [-24, -32, 0.95], [24, -32, 0.95]
      ], { leafColor: 0x22c55e });

      A.scatterInstancedLamps(scene, [
        [-20, -4], [20, -4], [-20, 12], [20, 12], [-10, 28], [10, 28]
      ]);

      // Exit Portal at South Courtyard (0, 0.25, 32)
      const exitRing = new T.Mesh(
        new T.TorusGeometry(2.3, 0.24, 8, 22),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      exitRing.position.set(0, 3.0, 32);
      scene.add(exitRing);

      // 7. Cafe Shift Gameplay State
      let servedThisShift = 0;
      let cafeOrder = null;
      let shiftDone = false;
      const shirtColors = [0x10b981, 0x6366f1, 0xf97316, 0xec4899, 0x06b6d4];
      const pendingTimers = [];

      function pickNextOrder(autoSpeak) {
        const prevId = cafeOrder ? cafeOrder.id : '';
        const pool = A.CAFE_FOODS_3D.filter((x) => x.id !== prevId);
        cafeOrder = pool[Math.floor(Math.random() * pool.length)] || A.CAFE_FOODS_3D[0];

        // เปลี่ยนลูกค้าคนใหม่ให้มีชีวิตชีวา
        scene.remove(cafeNpc);
        const col = shirtColors[servedThisShift % shirtColors.length];
        cafeNpc = A.buildBlockyAvatar3D(col, 0xfacc15);
        cafeNpc.position.set(0, 0.28, 1.5);
        cafeNpc.rotation.y = Math.PI;
        scene.add(cafeNpc);

        if (ctx.engine) ctx.engine.refreshMissionHud();
        if (autoSpeak) {
          A.speak('Hello! Can I have ' + cafeOrder.word + ', please?', isToddler);
        }
      }

      pickNextOrder(true);

      return {
        id: 'cafe',
        isHub: false,
        scene,
        bounds: { minX: -36, maxX: 36, minZ: -10, maxZ: 36 },
        spawn: { x: 0, y: 0.28, z: 11, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 99,

        getMissionInfo() {
          const isPro = store.get().profile.ageMode === 'pro';
          if (ctx.engine.carried && ctx.engine.carried.kind === 'food') {
            return {
              tag: '🍽️ เสิร์ฟลูกค้า (' + servedThisShift + '/' + targetOrders + ')',
              text: 'ถือ ' + ctx.engine.carried.spec.icon + ' ' + ctx.engine.carried.spec.word + ' เดินไปวางที่วงสีเขียวหน้าลูกค้า!',
              speak: 'Serve the ' + ctx.engine.carried.spec.word + ' to the customer!'
            };
          }
          if (cafeOrder) {
            return {
              tag: '🍔 BLOX CAFE 3D — ออเดอร์ ' + (servedThisShift + 1) + '/' + targetOrders,
              text: 'Customer: "I want ' + cafeOrder.word + ', please!"' + (isPro ? '' : (' (' + cafeOrder.icon + ' ' + cafeOrder.th + ')')),
              speak: 'Hello! I want ' + cafeOrder.word + ', please!'
            };
          }
          return { tag: '🍔 BLOX CAFE 3D', text: 'ปิดกะเรียบร้อยแล้ว!', speak: 'Great job chef!' };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          exitRing.rotation.z += dt * 1.4;
          serveMat.rotation.z += dt * 0.9;

          // Animate kitchen steam & customer waving
          steamPuffs.forEach((sp) => {
            sp.y += sp.spd * dt;
            if (sp.y > 5.4) sp.y = 2.5;
            sp.mesh.position.y = sp.y;
            sp.mesh.position.x = sp.baseX + Math.sin(eng.elapsed * 2.5 + sp.y) * 0.28;
          });

          if (cafeNpc && cafeNpc.userData.armR) {
            cafeNpc.userData.armR.rotation.x = -2.4 + Math.sin(eng.elapsed * 5.5) * 0.35;
          }

          // Spin 3D foods & check counter pickup
          cafeFoodMeshes.forEach((fm) => {
            fm.mesh.rotation.y += dt * 1.5;
            if (shiftDone || eng.carried) return;
            if (Math.hypot(px - fm.spec.slotX, pz - fm.pickZ) < 2.5) {
              if (cafeOrder && (fm.spec.id === cafeOrder.id || isToddler)) {
                const cf = A.buildFood3DMesh(fm.spec);
                eng.setCarried('food', fm.spec, cf, '🍽️ ' + fm.spec.icon + ' ' + fm.spec.word);
                A.playSfx('pickup');
                A.speak(fm.spec.word + '! Serve the customer!', isToddler);
                eng.showBanner('🍽️ หยิบ ' + fm.spec.icon + ' ' + fm.spec.word + ' แล้ว! เอาไปเสิร์ฟลูกค้าเลย!', 'bg-pink-400 text-slate-950');
                eng.refreshMissionHud();
              } else {
                A.playSfx('oof');
                eng.showBanner('💡 นั่นคือ ' + fm.spec.word + ' — ลูกค้าสั่ง "' + cafeOrder.word + '" นะ!', 'bg-amber-400 text-slate-950');
                A.speak(cafeOrder.word, true);
                eng.avatar.position.z += 2.0;
              }
            }
          });

          // Deliver carried food to Customer at (0, 1.5)
          if (!shiftDone && eng.carried && eng.carried.kind === 'food' && Math.hypot(px, pz - 1.5) < 3.6) {
            const fd = eng.carried.spec;
            eng.clearCarried();
            servedThisShift += 1;

            const cur = store.get();
            cur.zoneProgress.cafe.cafeServed += 1;
            store.save();

            A.playSfx('hatch');
            eng.spawnBurst(new T.Vector3(0, 2.8, 1.5), 0xf472b6);
            if (typeof eng.progressPetQuest === 'function') eng.progressPetQuest('cafe');

            if (servedThisShift >= targetOrders) {
              shiftDone = true;
              cur.zoneProgress.cafe.clears += 1;
              store.save();

              A.Music.setSituation('victory');
              A.speak('Thank you! You are the best chef! Returning to Blox Plaza!', false);
              eng.showBanner('🏆 ปิดกะ Blox Cafe สำเร็จครบ ' + targetOrders + ' ออเดอร์!!', 'bg-emerald-400 text-slate-950');

              pendingTimers.push(setTimeout(() => {
                B3D.ZoneManager.finishCurrentZone({
                  claimId: 'cafe_shift_' + ctx.sessionNonce,
                  title: 'เชฟ Blox Cafe 3D (' + targetOrders + ' ออเดอร์)',
                  status: 'success',
                  headline: '🍔 ปิดกะ Blox Cafe 3D สำเร็จ!',
                  detail: 'เสิร์ฟอาหารครบ ' + targetOrders + ' ออเดอร์ (สะสมทั้งหมด ' + cur.zoneProgress.cafe.cafeServed + ' ออเดอร์)',
                  xp: 55,
                  gold: 65,
                  itemReward: { id: 'golden_burger_badge', name: 'Chef Star Badge', icon: '🍔', qty: 1 }
                });
              }, 950));
            } else {
              A.speak('Thank you! Delicious ' + fd.word + '! Next customer please!', false);
              eng.showBanner('🍔 เสิร์ฟ ' + fd.word + ' สำเร็จ (' + servedThisShift + '/' + targetOrders + ')! เตรียมรับลูกค้าคนถัดไป!', 'bg-emerald-400 text-slate-950');
              pendingTimers.push(setTimeout(() => pickNextOrder(true), 700));
            }
          }
        },

        getContextAction(eng) {
          if (Math.hypot(eng.avatar.position.x, eng.avatar.position.z - 32) < 5.0) {
            return { id: 'exit_cafe', label: '🏠 กลับสู่ Blox Plaza' };
          }
          return null;
        },

        onContextAction(actionId) {
          if (actionId === 'exit_cafe') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🍔 ออกจาก Blox Cafe 3D',
              detail: 'เสิร์ฟไปแล้ว ' + servedThisShift + '/' + targetOrders + ' ออเดอร์',
              xp: servedThisShift * 15,
              gold: servedThisShift * 15
            });
          }
        },

        getGuideTarget(eng) {
          if (eng.carried && eng.carried.kind === 'food') return new T.Vector3(0, 2.6, 1.5);
          if (cafeOrder) return new T.Vector3(cafeOrder.slotX, 2.2, -12);
          return null;
        },

        getLabels() {
          const list = [
            { pos: new T.Vector3(0, 6.0, 32), text: '🏠 ประตูกลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
          if (cafeOrder && !shiftDone) {
            list.push({
              pos: new T.Vector3(0, 4.6, 1.5),
              text: '💬 I want ' + cafeOrder.icon + ' ' + cafeOrder.word + '!',
              cls: 'bg-white text-slate-900 border-2 border-pink-400'
            });
          }
          cafeFoodMeshes.forEach((fm) => {
            list.push({
              pos: new T.Vector3(fm.spec.slotX, 3.6, -12),
              text: fm.spec.icon + ' ' + fm.spec.word,
              cls: 'bg-slate-950/90 text-amber-300 border border-white/40'
            });
          });
          return list;
        },

        dispose() {
          pendingTimers.forEach((t) => clearTimeout(t));
        }
      };
    }
  };
})();