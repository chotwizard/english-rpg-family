/**
 * blox3d/zones/desertZone.js (Phase 2B Production)
 * Independent World 2: Egg Desert — Temple Heist & Bridge Escape
 * Scale: 120x100 | Stepped Pyramid, Egg Temple, Canyon Bridge, Oasis, Armored Guards & Dynamic Desert Music
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function buildDesertPyramid(T, A) {
    const g = new T.Group();
    const sandStone = A.createPBRStudMaterial(0xd97706, 6, 4, { roughness: 0.78 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.72, roughness: 0.22 });
    const levels = [
      { size: 22, h: 3.4, y: 1.7 },
      { size: 17, h: 3.4, y: 5.1 },
      { size: 12, h: 3.4, y: 8.5 },
      { size: 7, h: 3.2, y: 11.8 }
    ];
    levels.forEach((lv) => {
      const m = new T.Mesh(new T.BoxGeometry(lv.size, lv.h, lv.size), sandStone);
      m.position.y = lv.y;
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
    const cap = new T.Mesh(new T.ConeGeometry(4.2, 4.2, 4), goldMat);
    cap.position.y = 15.5;
    cap.rotation.y = Math.PI / 4;
    g.add(cap);
    return g;
  }

  function buildObelisk(T, A) {
    const g = new T.Group();
    const mat = A.createPBRStudMaterial(0xb45309, 1, 3, { roughness: 0.7 });
    const tipMat = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.65 });
    const base = new T.Mesh(new T.BoxGeometry(2.6, 1.2, 2.6), mat);
    base.position.y = 0.6;
    g.add(base);
    const shaft = new T.Mesh(new T.BoxGeometry(1.6, 8.2, 1.6), mat);
    shaft.position.y = 5.3;
    shaft.castShadow = true;
    g.add(shaft);
    const tip = new T.Mesh(new T.ConeGeometry(1.15, 2.2, 4), tipMat);
    tip.position.y = 10.5;
    tip.rotation.y = Math.PI / 4;
    g.add(tip);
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

  B3D.Zones.desert = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const isToddler = store.get().profile.ageMode === 'toddler';

      // 1. Dynamic Desert Adventure Music & Wind Ambience
      A.Music.playZone('desert');
      A.Music.setSituation('mission_start');

      // 2. Golden Sunlit Desert Sky & Warm Lighting
      scene.background = new T.Color(0xfdba74);
      scene.fog = new T.FogExp2(0xfde68a, 0.0052);

      scene.add(new T.HemisphereLight(0xfef3c7, 0x92400e, 0.98));
      const sun = new T.DirectionalLight(0xfff7ed, 1.35);
      sun.position.set(50, 74, 30);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 200;
      const dSh = 60;
      sun.shadow.camera.left = -dSh; sun.shadow.camera.right = dSh;
      sun.shadow.camera.top = dSh; sun.shadow.camera.bottom = -dSh;
      scene.add(sun);

      // 3. Desert Terrain Split by Canyon River (West Extraction Plateau & East Temple Grounds)
      const sandMat = new T.MeshStandardMaterial({
        map: A.createSurfaceTexture('sand', '#fbbf24', '#d97706', 28, 22),
        roughness: 0.78
      });

      const westLand = new T.Mesh(new T.BoxGeometry(42, 2.4, 100), sandMat);
      westLand.position.set(-38, -1.2, 0);
      westLand.receiveShadow = true;
      scene.add(westLand);

      const eastLand = new T.Mesh(new T.BoxGeometry(64, 2.4, 100), sandMat);
      eastLand.position.set(27, -1.2, 0);
      eastLand.receiveShadow = true;
      scene.add(eastLand);

      // Canyon River Water below (-17 to -5 on X)
      const waterTex = A.createSurfaceTexture('water', '#0284c7', 'rgba(186,230,253,0.55)', 4, 24);
      const river = new T.Mesh(
        new T.PlaneGeometry(16, 110),
        new T.MeshStandardMaterial({ map: waterTex, roughness: 0.16, metalness: 0.2 })
      );
      river.rotation.x = -Math.PI / 2;
      river.position.set(-11, -1.1, 0);
      scene.add(river);

      // Grand Golden-Timber Bridge across Canyon (x: -18..-4, z: -6.5..6.5)
      const bridgeDeckMat = new T.MeshStandardMaterial({
        map: A.createSurfaceTexture('wood', '#b45309', '#78350f', 4, 3),
        roughness: 0.7
      });
      const bridgeDeck = new T.Mesh(new T.BoxGeometry(16, 0.7, 12.6), bridgeDeckMat);
      bridgeDeck.position.set(-11, 0.25, 0);
      bridgeDeck.receiveShadow = true;
      bridgeDeck.castShadow = true;
      scene.add(bridgeDeck);

      const railMat = new T.MeshStandardMaterial({ color: 0xfde047, metalness: 0.45, roughness: 0.35 });
      [-6.1, 6.1].forEach((rz) => {
        const rail = new T.Mesh(new T.BoxGeometry(16, 0.9, 0.42), railMat);
        rail.position.set(-11, 1.05, rz);
        scene.add(rail);
        [-18, -11, -4].forEach((px) => {
          const post = new T.Mesh(new T.BoxGeometry(0.75, 2.4, 0.75), railMat);
          post.position.set(px, 1.3, rz);
          scene.add(post);
        });
      });

      // Canyon Rim Stone Fences (blocks walking over canyon outside bridge)
      const cliffWallMat = A.createPBRStudMaterial(0x92400e, 2, 1, { roughness: 0.85 });
      [
        [-17.2, -28, 38], [-17.2, 28, 38],
        [-4.8, -28, 38], [-4.8, 28, 38]
      ].forEach(([wx, wz, len]) => {
        const wall = new T.Mesh(new T.BoxGeometry(1.1, 1.4, len), cliffWallMat);
        wall.position.set(wx, 0.7, wz);
        scene.add(wall);
      });

      // 4. East Side: Egg Temple Courtyard, Stepped Pyramid & 4 Obelisks
      const templeFloor = new T.Mesh(
        new T.BoxGeometry(36, 0.35, 36),
        new T.MeshStandardMaterial({
          map: A.createSurfaceTexture('stone', '#f59e0b', '#b45309', 8, 8),
          roughness: 0.65
        })
      );
      templeFloor.position.set(24, 0.17, 0);
      templeFloor.receiveShadow = true;
      scene.add(templeFloor);

      const pyramid = buildDesertPyramid(T, A);
      pyramid.position.set(46, 0, -28);
      scene.add(pyramid);

      [[8, -16], [40, -16], [8, 16], [40, 16]].forEach(([ox, oz]) => {
        const ob = buildObelisk(T, A);
        ob.position.set(ox, 0.2, oz);
        scene.add(ob);
      });

      // 5. West Side: Extraction Portal to Blox Plaza + Desert Oasis
      const extractGate = new T.Group();
      const gateArch = new T.Mesh(
        new T.TorusGeometry(2.8, 0.3, 10, 24),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
      );
      gateArch.position.y = 3.6;
      extractGate.add(gateArch);
      const gatePad = new T.Mesh(
        new T.CylinderGeometry(3.8, 4.3, 0.5, 16),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.5 })
      );
      gatePad.position.y = 0.25;
      extractGate.add(gatePad);
      const extractSign = A.createBillboardSign(
        ['🏠 EXTRACTION PORTAL', 'นำไข่ข้ามสะพานมาส่งที่นี่', 'กลับไปฟักไข่ที่ Blox Plaza!'],
        '#0c4a6e',
        '#38bdf8',
        6.4,
        2.4
      );
      extractSign.position.set(0, 7.6, 0);
      extractGate.add(extractSign);
      extractGate.position.set(-42, 0.2, 0);
      extractGate.rotation.y = Math.PI / 2;
      scene.add(extractGate);

      // Oasis Lagoon & Palms on West South
      const oasis = new T.Mesh(
        new T.CylinderGeometry(8.5, 8.5, 0.18, 20),
        new T.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.35, roughness: 0.12 })
      );
      oasis.position.set(-34, 0.08, 26);
      scene.add(oasis);

      // 6. Instanced Cacti (24) & Sandstone Rocks (20)
      const cacMat = new T.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
      const cacStemGeo = new T.BoxGeometry(1.1, 4.2, 1.1);
      const cacArmGeo = new T.BoxGeometry(1.8, 0.75, 0.85);
      const stems = new T.InstancedMesh(cacStemGeo, cacMat, 24);
      const arms = new T.InstancedMesh(cacArmGeo, cacMat, 24);
      stems.castShadow = true;
      const dummy = new T.Object3D();
      const cacCoords = [
        [-28, -32], [-46, -24], [-26, -14], [-48, 18], [-25, 36], [-44, 38],
        [4, -34], [18, -36], [36, -38], [52, -10], [52, 8], [50, 26],
        [36, 36], [16, 34], [4, 28], [46, 38], [-34, -38], [-50, -8],
        [-22, 18], [12, -26], [30, 28], [48, -4], [26, -34], [-38, -22]
      ];
      cacCoords.forEach(([cx, cz], i) => {
        const sc = 0.85 + (i % 4) * 0.16;
        dummy.position.set(cx, 2.1 * sc, cz);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        stems.setMatrixAt(i, dummy.matrix);

        dummy.position.set(cx + Math.cos(i * 0.9) * 0.9 * sc, 2.5 * sc, cz - Math.sin(i * 0.9) * 0.9 * sc);
        dummy.updateMatrix();
        arms.setMatrixAt(i, dummy.matrix);
      });
      stems.instanceMatrix.needsUpdate = true;
      arms.instanceMatrix.needsUpdate = true;
      scene.add(stems, arms);

      // 7. Armored Desert Guards (2 Patrolling Temple & Bridge Entrance)
      const guard1 = A.buildGuardMonster3D();
      guard1.position.set(24, 0.2, -10);
      scene.add(guard1);

      const guard2 = A.buildGuardMonster3D();
      guard2.position.set(6, 0.2, 8);
      scene.add(guard2);

      const guards = [
        { mesh: guard1, cx: 24, cz: 0, rx: 11, rz: 12, spd: 1.05, phase: 0, hitCd: 0 },
        { mesh: guard2, cx: 7, cz: 0, rx: 4.5, rz: 14, spd: -0.95, phase: 1.8, hitCd: 0 }
      ];

      // 8. Spawn 4 English Color+Word Eggs on Temple Pedestals
      const eggPedestalSpots = [[16, -10], [32, -10], [32, 10], [16, 10]];
      const pedMat = A.createPBRStudMaterial(0xfef08a, 2, 2, { roughness: 0.35 });
      const chosenEggs = A.shuffle(A.EGG_TEMPLATES).slice(0, 4);
      const desertEggs = [];

      chosenEggs.forEach((spec, idx) => {
        const [ex, ez] = eggPedestalSpots[idx];
        const ped = new T.Mesh(new T.CylinderGeometry(1.6, 2.0, 0.65, 10), pedMat);
        ped.position.set(ex, 0.45, ez);
        scene.add(ped);

        const mesh = A.createEgg3DMesh(T, spec);
        mesh.position.set(ex, 0.78, ez);
        scene.add(mesh);
        desertEggs.push({ spec, mesh, taken: false });
      });

      const eggTarget = chosenEggs[0];
      let extracted = false;
      const pendingTimers = [];

      A.speak('Cross the bridge and steal the ' + eggTarget.colorName + ' ' + eggTarget.word + ' egg!', isToddler);

      return {
        id: 'desert',
        isHub: false,
        scene,
        bounds: { minX: -54, maxX: 54, minZ: -46, maxZ: 46 },
        spawn: { x: -30, y: 0.26, z: 0, yaw: Math.PI / 2 },
        allowCar: false,
        maxHp: 100,
        lives: 2,

        getRespawnPoint() {
          return { x: -28, y: 0.26, z: 0, yaw: Math.PI / 2 };
        },

        getSurfaceY(x, z) {
          if (x >= -18.5 && x <= -3.5 && Math.abs(z) <= 6.5) return 0.62;
          return 0.26;
        },

        getMissionInfo() {
          const isPro = store.get().profile.ageMode === 'pro';
          if (ctx.engine.carried && ctx.engine.carried.kind === 'egg') {
            return {
              tag: '🏃 วิ่งหนีข้ามสะพานกลับประตูวาร์ป!',
              text: 'อุ้มไข่ ' + ctx.engine.carried.spec.colorName + ' ' + ctx.engine.carried.spec.word + ' ข้ามสะพานไปเข้าประตูสีฟ้าฝั่งตะวันตก!',
              speak: 'Run across the bridge to the extraction portal!'
            };
          }
          return {
            tag: '🥚 ลานขโมยไข่ — TEMPLE HEIST',
            text: 'Steal "' + eggTarget.colorName + ' ' + eggTarget.word + '" egg!' + (isPro ? '' : (' (' + eggTarget.colorTh + ' ' + eggTarget.icon + eggTarget.wordTh + ')')),
            speak: 'Steal the ' + eggTarget.colorName + ' ' + eggTarget.word + ' egg!'
          };
        },

        update(dt, eng) {
          // ป้องกันการเดินตกหุบเหวแม่น้ำ (บังคับข้ามผ่านสะพาน z = -6..6)
          if (eng.avatar.position.x > -17.4 && eng.avatar.position.x < -4.6 && Math.abs(eng.avatar.position.z) > 5.8) {
            eng.avatar.position.x = eng.avatar.position.x < -11 ? -17.5 : -4.5;
          }

          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          waterTex.offset.y = (waterTex.offset.y + dt * 0.08) % 1;
          gateArch.rotation.z += dt * 1.6;

          // Update Patrol Guards (faster when player holds the stolen egg!)
          const alertMult = (eng.carried && eng.carried.kind === 'egg') ? 1.28 : 1.0;
          guards.forEach((gd) => {
            if (gd.hitCd > 0) gd.hitCd -= dt;
            const t = eng.elapsed * gd.spd * alertMult + gd.phase;
            const nx = gd.cx + Math.sin(t) * gd.rx;
            const nz = gd.cz + Math.cos(t * 0.85) * gd.rz;
            gd.mesh.rotation.y = Math.atan2(nx - gd.mesh.position.x, nz - gd.mesh.position.z);
            gd.mesh.position.set(nx, 0.25, nz);

            if (!extracted && gd.hitCd <= 0 && Math.hypot(px - nx, pz - nz) < 2.6) {
              gd.hitCd = 1.6;
              A.playSfx('oof');
              if (isToddler) {
                eng.showBanner('😆 ผู้คุมจ๊ะเอ๋! กด ⚡ วิ่งไว หนีข้ามสะพานเลย!', 'bg-amber-400 text-slate-950');
                eng.avatar.position.x -= 4.5;
              } else {
                eng.showBanner('⚔️ โดนผู้คุมวิหารตี! กด ⚡ วิ่งไว หนีข้ามสะพาน!', 'bg-rose-600 text-white');
                eng.avatar.position.x = Math.max(-52, px - 5.0);
                applyZoneDamage(eng, 25, 'ถูกผู้คุมวิหารทะเลทรายจับได้');
              }
            }
          });

          if (extracted) return;

          // Check Egg Theft in Temple Courtyard
          desertEggs.forEach((e) => {
            if (e.taken) return;
            e.mesh.rotation.y += dt * 1.6;
            if (Math.hypot(px - e.mesh.position.x, pz - e.mesh.position.z) < 2.8 && !eng.carried) {
              const isRight = e.spec.word === eggTarget.word && e.spec.colorName === eggTarget.colorName;
              if (isRight || isToddler) {
                e.taken = true;
                scene.remove(e.mesh);
                const ce = A.createEgg3DMesh(T, e.spec);
                ce.scale.setScalar(0.66);
                ce.position.y = -0.3;
                eng.setCarried('egg', e.spec, ce, '🥚 ' + e.spec.colorName + ' ' + e.spec.word);
                eng.boostTimer = 3.8;
                A.playSfx('pickup');
                A.speak('Run! Bring the ' + e.spec.colorName + ' ' + e.spec.word + ' egg to the portal!', isToddler);
                eng.showBanner('🥚 ขโมยไข่สำเร็จ! ได้บูสต์ความเร็ว รีบข้ามสะพานกลับประตูวาร์ป!', 'bg-cyan-400 text-slate-950');
                eng.refreshMissionHud();
              } else {
                A.playSfx('oof');
                eng.avatar.position.z += (pz - e.mesh.position.z) >= 0 ? 1.8 : -1.8;
                eng.showBanner('💡 นี่ไข่ ' + e.spec.colorName + ' ' + e.spec.word + ' — เป้าหมายคือ ' + eggTarget.colorName + ' ' + eggTarget.word + '!', 'bg-amber-400 text-slate-950');
                A.speak(eggTarget.colorName + ' ' + eggTarget.word, true);
              }
            }
          });

          // Reach Extraction Portal at (-42, 0) while carrying stolen egg -> Save to Inventory & Return to Plaza!
          if (eng.carried && eng.carried.kind === 'egg' && Math.hypot(px - (-42), pz) < 4.8) {
            extracted = true;
            const stolen = Object.assign({}, eng.carried.spec);
            const cur = store.get();
            cur.inventory.pendingEgg = stolen;
            cur.zoneProgress.desert.eggsStolen += 1;
            cur.zoneProgress.desert.clears += 1;
            store.save();

            A.playSfx('hatch');
            A.Music.setSituation('victory');
            eng.spawnBurst(new T.Vector3(-42, 2.5, 0), stolen.hex);
            A.speak('Great escape! Let us hatch the ' + stolen.colorName + ' ' + stolen.word + ' egg at Blox Plaza!', false);
            eng.showBanner('🎉 ขนไข่ข้ามสะพานสำเร็จ! กลับไปฟักไข่ที่ Blox Plaza กันเลย!', 'bg-yellow-300 text-slate-950');

            const tid = setTimeout(() => {
              B3D.ZoneManager.finishCurrentZone({
                claimId: 'desert_heist_' + ctx.sessionNonce,
                title: 'ขโมยไข่ ' + stolen.colorName + ' ' + stolen.word,
                status: 'success',
                headline: '🥚 ภารกิจขโมยไข่สำเร็จ!',
                detail: 'เก็บไข่ ' + stolen.icon + ' ' + stolen.colorName + ' ' + stolen.word + ' เข้ากระเป๋าแล้ว! นำไปวางที่แท่นสีฟ้าใน Blox Plaza เพื่อฟักไข่รับโบนัสเพิ่ม',
                xp: 40,
                gold: 35
              });
            }, 950);
            pendingTimers.push(tid);
          }
        },

        getContextAction(eng) {
          if (Math.hypot(eng.avatar.position.x - (-42), eng.avatar.position.z) < 5.5 && !(eng.carried && eng.carried.kind === 'egg')) {
            return { id: 'exit_desert', label: '🏠 กลับสู่ Blox Plaza' };
          }
          return null;
        },

        onContextAction(actionId) {
          if (actionId === 'exit_desert') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🏜️ ออกจากลานขโมยไข่',
              detail: 'กลับสู่ Blox Plaza เพื่อเตรียมตัวรอบใหม่',
              xp: 0,
              gold: 0
            });
          }
        },

        getGuideTarget(eng) {
          if (eng.carried && eng.carried.kind === 'egg') return new T.Vector3(-42, 2.5, 0);
          const e = desertEggs.find((x) => !x.taken && x.spec.word === eggTarget.word && x.spec.colorName === eggTarget.colorName);
          return e ? e.mesh.position : null;
        },

        getLabels() {
          const list = [
            { pos: new T.Vector3(-11, 3.2, 0), text: '🌉 GOLDEN BRIDGE', cls: 'bg-amber-500/95 text-slate-950' },
            { pos: new T.Vector3(-42, 6.2, 0), text: '🏠 ประตูส่งไข่กลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
          desertEggs.forEach((e) => {
            if (!e.taken) {
              list.push({
                pos: new T.Vector3(e.mesh.position.x, 3.6, e.mesh.position.z),
                text: e.spec.icon + ' ' + e.spec.colorName + ' ' + e.spec.word,
                cls: 'bg-slate-950/90 text-cyan-200 border border-yellow-300/70'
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