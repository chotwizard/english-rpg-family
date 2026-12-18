/**
 * blox3d/zones/forestZone.js (Phase 2B Production)
 * Independent World 1: Forest — 99 Nights Survival
 * Scale: 120x120 | Dense Instanced Pine Forest, Campfire Safe-Zone, Fog, Night Stalkers & Dynamic Music
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function buildRangerCabin(T, A) {
    const g = new T.Group();
    const woodMat = new T.MeshStandardMaterial({
      map: A.createSurfaceTexture('wood', '#78350f', '#5c2d0c', 3, 2),
      roughness: 0.82
    });
    const roofMat = A.createPBRStudMaterial(0x1e293b, 3, 2, { roughness: 0.7 });
    const winMat = new T.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75
    });

    const body = new T.Mesh(new T.BoxGeometry(8.5, 4.8, 6.5), woodMat);
    body.position.y = 2.4;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new T.Mesh(new T.ConeGeometry(7.0, 3.2, 4), roofMat);
    roof.position.y = 6.35;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    const door = new T.Mesh(new T.BoxGeometry(1.7, 2.9, 0.28), new T.MeshStandardMaterial({ color: 0x451a03 }));
    door.position.set(0, 1.45, 3.3);
    g.add(door);

    [-2.5, 2.5].forEach((wx) => {
      const win = new T.Mesh(new T.BoxGeometry(1.4, 1.2, 0.2), winMat);
      win.position.set(wx, 2.7, 3.3);
      g.add(win);
    });

    const porch = new T.Mesh(new T.BoxGeometry(8.8, 0.35, 2.4), woodMat);
    porch.position.set(0, 0.18, 4.4);
    porch.receiveShadow = true;
    g.add(porch);

    return g;
  }

  function buildNightStalker(T) {
    const g = new T.Group();
    const shadowMat = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.25 });
    const eyeMat = new T.MeshBasicMaterial({ color: 0xf43f5e });
    const auraMat = new T.MeshBasicMaterial({ color: 0xbe123c, transparent: true, opacity: 0.45, side: T.DoubleSide });

    const body = new T.Mesh(new T.BoxGeometry(1.6, 2.6, 1.2), shadowMat);
    body.position.y = 1.9;
    body.castShadow = true;
    g.add(body);

    const head = new T.Mesh(new T.BoxGeometry(1.25, 1.15, 1.15), shadowMat);
    head.position.y = 3.7;
    g.add(head);

    [-0.32, 0.32].forEach((ex) => {
      const eye = new T.Mesh(new T.BoxGeometry(0.28, 0.18, 0.12), eyeMat);
      eye.position.set(ex, 3.75, 0.58);
      g.add(eye);
      const horn = new T.Mesh(new T.ConeGeometry(0.18, 0.85, 4), shadowMat);
      horn.position.set(ex * 1.4, 4.55, 0);
      horn.rotation.z = ex > 0 ? -0.3 : 0.3;
      g.add(horn);
    });

    const armL = new T.Mesh(new T.BoxGeometry(0.45, 2.1, 0.45), shadowMat);
    armL.position.set(-1.15, 2.2, 0.35);
    armL.rotation.x = -0.55;
    g.add(armL);

    const armR = new T.Mesh(new T.BoxGeometry(0.45, 2.1, 0.45), shadowMat);
    armR.position.set(1.15, 2.2, 0.35);
    armR.rotation.x = -0.55;
    g.add(armR);

    const ring = new T.Mesh(new T.RingGeometry(1.8, 2.2, 16), auraMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.18;
    g.add(ring);

    g.userData = { armL, armR };
    return g;
  }

  function applyZoneDamage(eng, amount, reason) {
    if (typeof eng.damagePlayer === 'function') {
      eng.damagePlayer(amount, reason);
      return;
    }
    if (eng.invulnTimer > 0) return;
    eng.invulnTimer = 1.6;
    eng.hp = Math.max(0, (eng.hp || 100) - amount);
    if (typeof eng.updatePlayerHud === 'function') eng.updatePlayerHud();
    if (eng.hp <= 0) B3D.ZoneManager.handlePlayerDeath(reason);
  }

  B3D.Zones.forest = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const d = store.get();
      const nightNum = d.zoneProgress.forest.nightNum || 1;
      const isToddler = d.profile.ageMode === 'toddler';
      const targetQuota = isToddler ? 1 : 2;

      // 1. Dynamic Forest Music & Mystery Ambience
      A.Music.playZone('forest');
      A.Music.setSituation('mission_start');

      // 2. Deep Night Atmosphere, Moonlight & Fog
      scene.background = new T.Color(0x0b132b);
      scene.fog = new T.FogExp2(0x0f172a, 0.0155);

      scene.add(new T.HemisphereLight(0x64748b, 0x052e16, 0.72));
      const moon = new T.DirectionalLight(0x93c5fd, 0.78);
      moon.position.set(-42, 68, -32);
      moon.castShadow = true;
      moon.shadow.mapSize.width = 1024;
      moon.shadow.mapSize.height = 1024;
      moon.shadow.camera.near = 5;
      moon.shadow.camera.far = 180;
      const dSh = 58;
      moon.shadow.camera.left = -dSh; moon.shadow.camera.right = dSh;
      moon.shadow.camera.top = dSh; moon.shadow.camera.bottom = -dSh;
      scene.add(moon);

      // Glowing Crescent Moon in sky
      const moonMesh = new T.Mesh(
        new T.SphereGeometry(5.5, 16, 16),
        new T.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      moonMesh.position.set(-55, 65, -72);
      scene.add(moonMesh);

      // 3. Expansive 120x120 Forest Floor + Central Stone Clearing
      const groundMat = A.createPBRStudMaterial(0x14532d, 36, 36, { roughness: 0.85, bumpScale: 0.1 });
      const ground = new T.Mesh(new T.BoxGeometry(120, 2, 120), groundMat);
      ground.position.set(0, -1, 0);
      ground.receiveShadow = true;
      scene.add(ground);

      const clearing = new T.Mesh(
        new T.CylinderGeometry(13.5, 14.5, 0.28, 24),
        new T.MeshStandardMaterial({
          map: A.createSurfaceTexture('stone', '#475569', '#334155', 6, 6),
          roughness: 0.85
        })
      );
      clearing.position.set(0, 0.14, 0);
      clearing.receiveShadow = true;
      scene.add(clearing);

      // Safe-Zone Golden Light Ring around Campfire (Radius 11.5)
      const safeRing = new T.Mesh(
        new T.RingGeometry(11.2, 11.8, 36),
        new T.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.55, side: T.DoubleSide })
      );
      safeRing.rotation.x = -Math.PI / 2;
      safeRing.position.set(0, 0.3, 0);
      scene.add(safeRing);

      // 4. Hero Campfire with Animated Flames, Stones, Logs & Rising Embers
      const campGroup = new T.Group();
      const stoneMat = new T.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
      const trunkMat = new T.MeshStandardMaterial({ color: 0x713f12, roughness: 0.85 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const st = new T.Mesh(new T.DodecahedronGeometry(0.75, 0), stoneMat);
        st.position.set(Math.cos(a) * 2.5, 0.45, Math.sin(a) * 2.5);
        st.castShadow = true;
        campGroup.add(st);
      }
      for (let j = 0; j < 3; j++) {
        const lg = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 3.2, 7), trunkMat);
        lg.rotation.z = Math.PI / 2;
        lg.rotation.y = (j * Math.PI) / 3;
        lg.position.y = 0.45 + j * 0.08;
        campGroup.add(lg);
      }
      const flameOuter = new T.Mesh(
        new T.ConeGeometry(1.55, 3.8, 6),
        new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
      );
      flameOuter.position.y = 2.0;
      campGroup.add(flameOuter);

      const flameInner = new T.Mesh(
        new T.ConeGeometry(0.85, 2.4, 6),
        new T.MeshBasicMaterial({ color: 0xfef08a })
      );
      flameInner.position.y = 1.5;
      campGroup.add(flameInner);

      const campLight = new T.PointLight(0xfb923c, 3.2, 34);
      campLight.position.set(0, 4.2, 0);
      campGroup.add(campLight);
      scene.add(campGroup);

      // Rising Ember Particles
      const embers = [];
      const emberMat = new T.MeshBasicMaterial({ color: 0xfde047 });
      const emberGeo = new T.BoxGeometry(0.18, 0.18, 0.18);
      for (let i = 0; i < 18; i++) {
        const m = new T.Mesh(emberGeo, emberMat);
        const phase = Math.random() * 4;
        m.position.set((Math.random() - 0.5) * 2.2, 0.8 + phase, (Math.random() - 0.5) * 2.2);
        scene.add(m);
        embers.push({ mesh: m, y: 0.8 + phase, speed: 1.4 + Math.random() * 1.6, ang: Math.random() * Math.PI * 2 });
      }

      // 5. Ranger Cabin & Camp Signboard
      const cabin = buildRangerCabin(T, A);
      cabin.position.set(-16, 0.2, -16);
      cabin.rotation.y = Math.PI / 4;
      scene.add(cabin);

      const sign = A.createBillboardSign(
        ['🏕️ FOREST — NIGHT ' + nightNum, 'หาไอเทมคำศัพท์เติมกองไฟ ' + targetQuota + ' ชิ้น', 'ระวังเงาราตรีนอกวงแสงไฟ!'],
        '#052e16',
        '#fb923c',
        6.2,
        2.4
      );
      sign.position.set(0, 3.8, -11.5);
      scene.add(sign);

      // 6. Dense Pine Forest (68 Instanced Trees) + 26 Instanced Boulders
      const treePos = [];
      for (let i = 0; i < 68; i++) {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const rad = 18 + (i % 7) * 5.6 + ((i * 7) % 5);
        const tx = Math.cos(ang) * Math.min(54, rad);
        const tz = Math.sin(ang) * Math.min(54, rad);
        // เว้นทางเดินเข้ากระท่อม, จุดเกิด และประตูออก
        if (Math.hypot(tx - (-16), tz - (-16)) < 9.5) continue;
        if (Math.hypot(tx, tz - 16) < 7) continue;
        if (Math.hypot(tx, tz - 44) < 8) continue;
        treePos.push([tx, tz, 0.95 + (i % 4) * 0.18]);
      }
      A.scatterInstancedTrees(scene, treePos, { pine: true, leafColor: 0x166534, trunkColor: 0x451a03 });

      const rockGeo = new T.DodecahedronGeometry(1.35, 0);
      const rocks = new T.InstancedMesh(rockGeo, stoneMat, 26);
      const dummy = new T.Object3D();
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + 0.3;
        const r = 16 + (i % 5) * 8.2;
        const sc = 0.7 + (i % 3) * 0.45;
        dummy.position.set(Math.cos(a) * r, 0.65 * sc, Math.sin(a) * r);
        dummy.rotation.set(i * 0.4, i * 0.8, 0);
        dummy.scale.set(sc * 1.2, sc * 0.8, sc);
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
      }
      rocks.instanceMatrix.needsUpdate = true;
      scene.add(rocks);

      // Return Portal Gate back to Blox Plaza at South edge (0, 0.25, 44)
      const exitGate = new T.Group();
      const exitRing = new T.Mesh(
        new T.TorusGeometry(2.3, 0.24, 8, 22),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      exitRing.position.y = 3.0;
      exitGate.add(exitRing);
      const exitBase = new T.Mesh(new T.CylinderGeometry(3.2, 3.6, 0.4, 14), stoneMat);
      exitBase.position.y = 0.2;
      exitGate.add(exitBase);
      exitGate.position.set(0, 0.2, 44);
      scene.add(exitGate);

      // 7. Night Stalker Enemies (2 Patrolling outside Safe Ring)
      const stalkers = [];
      [
        { radius: 28, speed: 0.48, ang: 0.4 },
        { radius: 38, speed: -0.42, ang: 3.4 }
      ].forEach((cfg) => {
        const mesh = buildNightStalker(T);
        mesh.position.set(Math.cos(cfg.ang) * cfg.radius, 0.2, Math.sin(cfg.ang) * cfg.radius);
        scene.add(mesh);
        stalkers.push({ mesh, cfg, ang: cfg.ang, hitCd: 0 });
      });

      // 8. Mission State & Spawn English Forest Items
      let fueledCount = 0;
      let forestPickups = [];
      let forestTarget = null;
      let completed = false;
      const pendingTimers = [];

      const pickupSpots = [
        [-34, -26], [34, -26], [-36, 20], [36, 20],
        [0, -38], [-44, -2], [44, 2], [22, 32]
      ];

      function spawnRoundPickups() {
        forestPickups.forEach((p) => scene.remove(p.mesh));
        forestPickups = [];
        const chosen = A.shuffle(A.FOREST_ITEMS).slice(0, 4);
        const spots = A.shuffle(pickupSpots).slice(0, 4);
        chosen.forEach((spec, idx) => {
          const m = A.createForestPickupMesh(T, spec);
          m.position.set(spots[idx][0], 0.2, spots[idx][1]);
          scene.add(m);
          forestPickups.push({ spec, mesh: m, taken: false });
        });
        forestTarget = chosen[0];
        if (ctx.engine) {
          ctx.engine.refreshMissionHud();
          A.speak('Find the ' + forestTarget.word + ' and bring it to the campfire!', isToddler);
        }
      }

      spawnRoundPickups();

      return {
        id: 'forest',
        isHub: false,
        scene,
        bounds: { minX: -56, maxX: 56, minZ: -56, maxZ: 56 },
        spawn: { x: 0, y: 0.26, z: 15, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 2,

        getRespawnPoint() {
          return { x: 0, y: 0.26, z: 8, yaw: Math.PI };
        },

        getMissionInfo() {
          const isPro = store.get().profile.ageMode === 'pro';
          if (ctx.engine.carried && ctx.engine.carried.kind === 'forest') {
            return {
              tag: '🔥 เติมกองไฟ (' + fueledCount + '/' + targetQuota + ')',
              text: 'รีบนำ ' + ctx.engine.carried.spec.icon + ' ' + ctx.engine.carried.spec.word.toUpperCase() + ' กลับเข้าวงแสงเติมกองไฟ!',
              speak: 'Bring the ' + ctx.engine.carried.spec.word + ' to the campfire!'
            };
          }
          if (forestTarget) {
            return {
              tag: '🏕️ ป่า 99 คืน — Night ' + nightNum + ' (' + fueledCount + '/' + targetQuota + ')',
              text: 'Find "' + forestTarget.word.toUpperCase() + '"!' + (isPro ? '' : (' (' + forestTarget.icon + ' ' + forestTarget.th + ')')),
              speak: 'Find the ' + forestTarget.word + '!'
            };
          }
          return { tag: '🏕️ ป่า 99 คืน', text: 'เตรียมรับรางวัลคืนนี้...', speak: 'Night survived!' };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // Animate Campfire, Embers & Exit Ring
          const lvlBoost = 1 + fueledCount * 0.22;
          const fSc = (1 + Math.sin(eng.elapsed * 14) * 0.14) * lvlBoost;
          flameOuter.scale.set(fSc, (1 + Math.cos(eng.elapsed * 11) * 0.18) * lvlBoost, fSc);
          flameInner.scale.set(fSc, fSc, fSc);
          campLight.intensity = 2.8 + fueledCount * 0.6 + Math.sin(eng.elapsed * 18) * 0.5;
          exitRing.rotation.z += dt * 1.4;

          embers.forEach((em) => {
            em.y += em.speed * dt;
            if (em.y > 6.5) em.y = 0.8;
            em.mesh.position.y = em.y;
            em.mesh.position.x = Math.cos(eng.elapsed * 2 + em.ang) * (0.4 + em.y * 0.22);
            em.mesh.position.z = Math.sin(eng.elapsed * 2 + em.ang) * (0.4 + em.y * 0.22);
          });

          // Animate & Update Night Stalkers (Stay outside safe ring radius 12)
          const playerDistFromCamp = Math.hypot(px, pz);
          stalkers.forEach((st) => {
            if (st.hitCd > 0) st.hitCd -= dt;
            st.ang += st.cfg.speed * dt;
            let tx = Math.cos(st.ang) * st.cfg.radius;
            let tz = Math.sin(st.ang) * st.cfg.radius;

            // ไล่ผู้เล่นเมื่อออกนอกวงแสงไฟและไม่ได้อยู่ในโหมดเด็ก 2 ขวบ
            if (!isToddler && !completed && playerDistFromCamp > 13.5) {
              const distToPlayer = Math.hypot(px - st.mesh.position.x, pz - st.mesh.position.z);
              if (distToPlayer < 22) {
                tx = px;
                tz = pz;
              }
            }

            const dx = tx - st.mesh.position.x;
            const dz = tz - st.mesh.position.z;
            const dLen = Math.hypot(dx, dz) || 1;
            const spd = 6.2;
            const nx = st.mesh.position.x + (dx / dLen) * Math.min(dLen, spd * dt);
            const nz = st.mesh.position.z + (dz / dLen) * Math.min(dLen, spd * dt);

            // ห้ามเงาราตรีเข้าเขตวงแสงไฟปลอดภัย
            if (Math.hypot(nx, nz) >= 12.5) {
              st.mesh.position.x = nx;
              st.mesh.position.z = nz;
            }
            st.mesh.rotation.y = Math.atan2(dx, dz);
            st.mesh.position.y = 0.25 + Math.sin(eng.elapsed * 5 + st.ang) * 0.22;

            if (!isToddler && !completed && st.hitCd <= 0 && Math.hypot(px - st.mesh.position.x, pz - st.mesh.position.z) < 2.3) {
              st.hitCd = 1.8;
              A.playSfx('oof');
              eng.showBanner('👻 โดนเงาราตรีโจมตี! รีบวิ่งเข้าวงแสงกองไฟ!', 'bg-rose-600 text-white');
              // Knockback toward campfire
              const kbLen = Math.hypot(px, pz) || 1;
              eng.avatar.position.x -= (px / kbLen) * 3.5;
              eng.avatar.position.z -= (pz / kbLen) * 3.5;
              applyZoneDamage(eng, 25, 'ถูกเงาราตรีโจมตีในป่า 99 คืน');
            }
          });

          if (completed) return;

          // Check Forest Item Pickups
          forestPickups.forEach((p) => {
            if (p.taken) return;
            p.mesh.rotation.y += dt * 1.9;
            if (Math.hypot(px - p.mesh.position.x, pz - p.mesh.position.z) < 2.6 && !eng.carried) {
              const isMatch = forestTarget && p.spec.id === forestTarget.id;
              if (isMatch || isToddler) {
                p.taken = true;
                scene.remove(p.mesh);
                const cm = A.createForestPickupMesh(T, p.spec);
                cm.scale.setScalar(0.75);
                eng.setCarried('forest', p.spec, cm, '🎒 ' + p.spec.icon + ' ' + p.spec.word);
                A.playSfx('pickup');
                A.speak(p.spec.word + '! Bring it to the campfire!', isToddler);
                eng.showBanner('🪵 เก็บ ' + p.spec.word.toUpperCase() + ' แล้ว! รีบวิ่งไปเติมกองไฟ!', 'bg-emerald-400 text-slate-950');
                eng.refreshMissionHud();
              } else {
                A.playSfx('oof');
                p.mesh.position.x += (p.mesh.position.x - px) * 0.35;
                eng.showBanner('💡 นี่คือ ' + p.spec.word.toUpperCase() + ' — ลองหา "' + forestTarget.word.toUpperCase() + '" นะ!', 'bg-amber-400 text-slate-950');
                A.speak(forestTarget.word, true);
              }
            }
          });

          // Deposit Item into Central Campfire (0, 0)
          if (eng.carried && eng.carried.kind === 'forest' && Math.hypot(px, pz) < 4.6) {
            const delivered = eng.carried.spec;
            eng.clearCarried();
            fueledCount += 1;
            store.addInventoryItem({ id: delivered.id, name: delivered.word, icon: delivered.icon }, 1);
            A.playSfx('fire');
            eng.spawnBurst(new T.Vector3(0, 2.4, 0), 0xf97316);

            if (fueledCount >= targetQuota) {
              completed = true;
              const cur = store.get();
              cur.zoneProgress.forest.nightNum += 1;
              cur.zoneProgress.forest.campLevel = Math.min(10, 1 + Math.floor(cur.zoneProgress.forest.nightNum / 2));
              cur.zoneProgress.forest.clears += 1;
              store.save();

              A.Music.setSituation('victory');
              A.speak('Awesome! You survived Night ' + nightNum + '! Returning to Blox Plaza!', false);
              eng.showBanner('🔥 ผ่านคืนที่ ' + nightNum + ' สำเร็จ!! กำลังสรุปรางวัล...', 'bg-amber-400 text-slate-950');

              const tid = setTimeout(() => {
                B3D.ZoneManager.finishCurrentZone({
                  claimId: 'forest_clear_' + ctx.sessionNonce,
                  title: 'เอาชีวิตรอดป่า 99 คืน (Night ' + nightNum + ')',
                  status: 'success',
                  headline: '🔥 เอาชีวิตรอดคืนที่ ' + nightNum + ' สำเร็จ!',
                  detail: 'เติมกองไฟครบ ' + targetQuota + ' ชิ้น และอัปเกรดกองไฟเป็น Lv.' + cur.zoneProgress.forest.campLevel,
                  xp: 45,
                  gold: 40
                });
              }, 950);
              pendingTimers.push(tid);
            } else {
              A.speak('Great! Campfire is brighter! Find one more item!', false);
              eng.showBanner('🔥 เติมไฟสำเร็จ (' + fueledCount + '/' + targetQuota + ')! หาไอเทมอีกชิ้นเพื่อผ่านคืนนี้!', 'bg-amber-400 text-slate-950');
              spawnRoundPickups();
            }
          }
        },

        getContextAction(eng) {
          if (Math.hypot(eng.avatar.position.x, eng.avatar.position.z - 44) < 5.2) {
            return { id: 'exit_forest', label: '🏠 กลับสู่ Blox Plaza' };
          }
          return null;
        },

        onContextAction(actionId) {
          if (actionId === 'exit_forest') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🏕️ ออกจากป่า 99 คืน',
              detail: 'เติมกองไฟไปแล้ว ' + fueledCount + '/' + targetQuota + ' ชิ้น — กลับไปพักที่ Blox Plaza',
              xp: fueledCount * 15,
              gold: fueledCount * 10
            });
          }
        },

        getGuideTarget(eng) {
          if (eng.carried && eng.carried.kind === 'forest') return new T.Vector3(0, 2.5, 0);
          const f = forestPickups.find((x) => !x.taken && forestTarget && x.spec.id === forestTarget.id);
          return f ? f.mesh.position : null;
        },

        getLabels() {
          const list = [
            { pos: new T.Vector3(0, 4.8, 0), text: '🔥 CAMPFIRE Lv.' + store.get().zoneProgress.forest.campLevel + ' (' + fueledCount + '/' + targetQuota + ')', cls: 'bg-orange-500/95 text-white' },
            { pos: new T.Vector3(0, 6.2, 44), text: '🏠 ประตูกลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
          forestPickups.forEach((p) => {
            if (!p.taken) {
              list.push({
                pos: new T.Vector3(p.mesh.position.x, 2.7, p.mesh.position.z),
                text: p.spec.icon + ' ' + p.spec.word.toUpperCase(),
                cls: 'bg-slate-950/90 text-yellow-300 border border-white/50'
              });
            }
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