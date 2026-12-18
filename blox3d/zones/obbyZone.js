/**
 * blox3d/zones/obbyZone.js (Phase 2C Production)
 * Independent World 5: 3D Sky Obby Tower
 * 8 Ascending English Floors + Moving Sky Obstacles + Floating Horizon Islands +
 * Giant Summit Treasure Chest + Tempo-Escalating Synthwave Music
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function buildFloatingSkyIsland(T, A, scale) {
    const g = new T.Group();
    const s = scale || 1;
    const top = new T.Mesh(
      new T.CylinderGeometry(5.5 * s, 4.2 * s, 1.4 * s, 7),
      A.createPBRStudMaterial(0x22c55e, 3, 3)
    );
    top.position.y = 0;
    g.add(top);

    const rock = new T.Mesh(
      new T.ConeGeometry(4.2 * s, 6.2 * s, 7),
      new T.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    rock.rotation.x = Math.PI;
    rock.position.y = -3.8 * s;
    g.add(rock);

    const treeTrunk = new T.Mesh(new T.BoxGeometry(0.9 * s, 2.8 * s, 0.9 * s), new T.MeshStandardMaterial({ color: 0x713f12 }));
    treeTrunk.position.set(1.2 * s, 2.0 * s, 0);
    g.add(treeTrunk);
    const treeLeaf = new T.Mesh(new T.BoxGeometry(3.2 * s, 2.2 * s, 3.2 * s), new T.MeshStandardMaterial({ color: 0x16a34a }));
    treeLeaf.position.set(1.2 * s, 4.0 * s, 0);
    g.add(treeLeaf);
    return g;
  }

  B3D.Zones.obby = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const isToddler = store.get().profile.ageMode === 'toddler';

      // 1. Exciting Sky Obby Synthwave Music
      A.Music.playZone('obby');
      A.Music.setSituation('mission_start');

      // 2. Crisp High-Altitude Sky & Panorama Lighting
      scene.background = new T.Color(0x38bdf8);
      scene.fog = new T.FogExp2(0xbae6fd, 0.0038);

      scene.add(new T.HemisphereLight(0xf0f9ff, 0x312e81, 1.05));
      const sun = new T.DirectionalLight(0xfffbeb, 1.25);
      sun.position.set(40, 75, 45);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 200;
      const dSh = 58;
      sun.shadow.camera.left = -dSh; sun.shadow.camera.right = dSh;
      sun.shadow.camera.top = dSh; sun.shadow.camera.bottom = -dSh;
      scene.add(sun);

      // 3. Starting Sky Plaza Platform (x: -14..14, z: 12..34)
      const startDeck = new T.Mesh(
        new T.BoxGeometry(28, 1.2, 22),
        A.createPBRStudMaterial(0x6366f1, 9, 7, { roughness: 0.42 })
      );
      startDeck.position.set(0, -0.35, 23);
      startDeck.receiveShadow = true;
      scene.add(startDeck);

      const startArch = new T.Mesh(
        new T.TorusGeometry(6.8, 0.42, 8, 28, Math.PI),
        new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.45 })
      );
      startArch.position.set(0, 0.3, 13.5);
      scene.add(startArch);

      const startSign = A.createBillboardSign(
        ['🌈 3D SKY OBBY TOWER', 'กระโดดพิชิตคำศัพท์ 8 ชั้น สู่หีบสมบัติ!', 'แท่นถูกปลดล็อก Checkpoint อัตโนมัติ'],
        '#312e81',
        '#facc15',
        7.8,
        2.6
      );
      startSign.position.set(0, 8.6, 13.5);
      scene.add(startSign);

      // Return Portal on Start Deck (0, 0.25, 31)
      const exitRing = new T.Mesh(
        new T.TorusGeometry(2.2, 0.22, 8, 22),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      exitRing.position.set(0, 3.0, 31);
      scene.add(exitRing);

      // 4. Scenic Floating Horizon Islands & Drifting Clouds
      const skyIslands = [];
      [
        [-28, 8, 6, 1.2], [30, 12, -4, 1.35], [-34, 18, -22, 1.15],
        [32, 22, -30, 1.25], [-22, 26, -46, 1.0], [24, 24, -48, 1.1]
      ].forEach(([ix, iy, iz, sc], idx) => {
        const isl = buildFloatingSkyIsland(T, A, sc);
        isl.position.set(ix, iy, iz);
        scene.add(isl);
        skyIslands.push({ mesh: isl, baseY: iy, phase: idx * 1.1 });
      });

      const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      const clouds = [];
      for (let i = 0; i < 16; i++) {
        const cl = new T.Group();
        const b1 = new T.Mesh(new T.BoxGeometry(10, 2.2, 5.2), cloudMat);
        const b2 = new T.Mesh(new T.BoxGeometry(5.5, 2.0, 4.0), cloudMat);
        b2.position.set(2, 1.3, 0);
        cl.add(b1, b2);
        const cx = -55 + Math.random() * 110;
        const cy = 2 + Math.random() * 28;
        const cz = -52 + Math.random() * 88;
        cl.position.set(cx, cy, cz);
        scene.add(cl);
        clouds.push({ mesh: cl, spd: 1.2 + Math.random() * 1.6 });
      }

      // 5. Build 8 Ascending 3D English Obby Floors + Moving Sweeper Beams (Floors 4..7)
      // Step height = 1.95 (easily cleared by jump height ~3.24), horizontal gap ~1.2 units
      const obbyPlatforms = [];
      const movingObstacles = [];
      const beamMat = new T.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.65 });

      A.OBBY_QUESTIONS_3D.forEach((oq, idx) => {
        const py = 2.0 + idx * 1.95;
        const pz = 8.4 - idx * 4.6;
        const rightOnLeft = (idx % 2 === 0);
        const specs = [
          { x: -4.2, isRight: rightOnLeft, label: rightOnLeft ? oq.right : oq.wrong, col: rightOnLeft ? oq.rCol : oq.wCol },
          { x: 4.2, isRight: !rightOnLeft, label: !rightOnLeft ? oq.right : oq.wrong, col: !rightOnLeft ? oq.rCol : oq.wCol }
        ];

        specs.forEach((sp) => {
          const mat = A.createPBRStudMaterial(sp.col, 2, 2, { roughness: 0.35 });
          const pm = new T.Mesh(new T.BoxGeometry(6.2, 0.85, 3.4), mat);
          pm.position.set(sp.x, py - 0.425, pz);
          pm.castShadow = true;
          pm.receiveShadow = true;
          scene.add(pm);

          // Decorative neon underside rim
          const rim = new T.Mesh(
            new T.BoxGeometry(6.35, 0.14, 3.55),
            new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
          );
          rim.position.set(sp.x, py - 0.82, pz);
          scene.add(rim);

          obbyPlatforms.push({
            floor: idx,
            x: sp.x,
            y: py,
            z: pz,
            w: 6.2,
            d: 3.4,
            isRight: sp.isRight,
            label: sp.label,
            mesh: pm,
            unlocked: false
          });
        });

        // Add gentle moving obstacle bar on upper floors (idx 4..7) for non-toddler challenge
        if (!isToddler && idx >= 4) {
          const bar = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 4.4, 8), beamMat);
          bar.rotation.z = Math.PI / 2;
          bar.position.set(0, py + 0.85, pz + 2.1);
          scene.add(bar);
          movingObstacles.push({
            mesh: bar,
            y: py + 0.85,
            z: pz + 2.1,
            phase: idx * 1.4,
            spd: 1.55 + (idx - 4) * 0.25,
            amp: 5.8
          });
        }
      });

      // 6. Grand Golden Summit Platform + Giant Animated Treasure Chest
      const summitY = 2.0 + A.OBBY_QUESTIONS_3D.length * 1.95;
      const summitZ = 8.4 - A.OBBY_QUESTIONS_3D.length * 4.6 - 2.0;

      const summitMesh = new T.Mesh(
        new T.BoxGeometry(14, 1.1, 10),
        A.createPBRStudMaterial(0xfacc15, 4, 3, { emissive: 0xb45309, emissiveIntensity: 0.28 })
      );
      summitMesh.position.set(0, summitY - 0.55, summitZ);
      summitMesh.receiveShadow = true;
      scene.add(summitMesh);

      obbyPlatforms.push({
        floor: 99,
        x: 0,
        y: summitY,
        z: summitZ,
        w: 14,
        d: 10,
        isRight: true,
        isSummit: true,
        label: '🏆 TREASURE CHEST',
        mesh: summitMesh
      });

      const chestGroup = new T.Group();
      const cBase = new T.Mesh(
        new T.BoxGeometry(3.2, 1.8, 2.2),
        new T.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.55, roughness: 0.22 })
      );
      cBase.position.y = 0.9;
      cBase.castShadow = true;
      chestGroup.add(cBase);

      const cBand = new T.Mesh(
        new T.BoxGeometry(3.32, 0.38, 2.32),
        new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.7 })
      );
      cBand.position.y = 1.35;
      chestGroup.add(cBand);

      const cBeam = new T.Mesh(
        new T.CylinderGeometry(1.4, 2.4, 14, 12, 1, true),
        new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: T.DoubleSide })
      );
      cBeam.position.y = 7.5;
      chestGroup.add(cBeam);

      chestGroup.position.set(0, summitY, summitZ - 1.0);
      scene.add(chestGroup);

      // 7. Obby Progression State
      let obbyFloor = 0;
      let obbyCheckPt = { x: 0, y: 0.35, z: 16, yaw: Math.PI };
      let bounceCd = 0;
      let summitReached = false;
      let tempoBoosted = false;
      const pendingTimers = [];

      A.speak(A.OBBY_QUESTIONS_3D[0].speak, isToddler);

      function respawnAtCheckpoint(eng, msg) {
        bounceCd = 0.85;
        A.playSfx('oof');
        if (msg) eng.showBanner(msg, 'bg-rose-500 text-white');
        eng.placePlayerAt(obbyCheckPt.x, obbyCheckPt.y + 0.6, obbyCheckPt.z, obbyCheckPt.yaw);
        eng.vy = 4.5;
      }

      function handlePlatformLanding(plat, eng) {
        if (summitReached || bounceCd > 0) return;

        if (plat.isSummit) {
          summitReached = true;
          bounceCd = 3.0;
          const cur = store.get();
          cur.zoneProgress.obby.obbyWins += 1;
          cur.zoneProgress.obby.bestFloor = A.OBBY_QUESTIONS_3D.length;
          cur.zoneProgress.obby.clears += 1;
          store.save();

          A.playSfx('hatch');
          A.Music.setSituation('victory');
          eng.spawnBurst(new T.Vector3(0, summitY + 2.0, summitZ - 1.0), 0xfacc15);
          eng.spawnBurst(new T.Vector3(-3, summitY + 3.0, summitZ - 1.0), 0x38bdf8);
          eng.spawnBurst(new T.Vector3(3, summitY + 3.0, summitZ - 1.0), 0xf472b6);
          A.speak('Amazing! You conquered the 3D Sky Obby Tower!', false);
          eng.showBanner('🏆 พิชิตหอคอย Sky Obby 3D สำเร็จ!!', 'bg-yellow-300 text-slate-950');

          pendingTimers.push(setTimeout(() => {
            B3D.ZoneManager.finishCurrentZone({
              claimId: 'obby_summit_' + ctx.sessionNonce,
              title: 'พิชิตหอคอย Sky Obby 3D',
              status: 'success',
              headline: '🌈🏆 พิชิตหอคอย Sky Obby 3D สำเร็จ!',
              detail: 'ผ่านคำศัพท์ครบทั้ง 8 ชั้นและเปิดหีบสมบัติยอดหอคอย (สะสมชัยชนะ ' + cur.zoneProgress.obby.obbyWins + ' ครั้ง)',
              xp: 110,
              gold: 100,
              itemReward: { id: 'sky_crown', name: 'Sky Tower Crown', icon: '👑', qty: 1 }
            });
          }, 1150));
          return;
        }

        if (plat.floor < obbyFloor) return;

        if (plat.isRight || isToddler) {
          if (!plat.unlocked) {
            plat.unlocked = true;
            plat.mesh.material.emissive = new T.Color(0x22c55e);
            plat.mesh.material.emissiveIntensity = 0.42;
          }
          obbyFloor = Math.max(obbyFloor, plat.floor + 1);
          obbyCheckPt = { x: plat.x, y: plat.y + 0.15, z: plat.z, yaw: Math.PI };
          bounceCd = 0.55;

          const cur = store.get();
          if (obbyFloor > cur.zoneProgress.obby.bestFloor) {
            cur.zoneProgress.obby.bestFloor = obbyFloor;
            store.save();
          }

          if (obbyFloor >= 6 && !tempoBoosted) {
            tempoBoosted = true;
            A.Music.setSituation('obby_summit');
          }

          A.playSfx('pickup');
          eng.spawnBurst(new T.Vector3(plat.x, plat.y + 0.6, plat.z), 0x4ade80);
          eng.showBanner('✅ ผ่านชั้น ' + (plat.floor + 1) + '/8! ปลดล็อก Checkpoint แล้ว!', 'bg-emerald-400 text-slate-950');
          eng.refreshMissionHud();

          if (obbyFloor < A.OBBY_QUESTIONS_3D.length) {
            A.speak(A.OBBY_QUESTIONS_3D[obbyFloor].speak, isToddler);
          } else {
            A.speak('Jump to the golden summit for the treasure chest!', false);
          }
        } else {
          respawnAtCheckpoint(eng, '😆 แท่นปลอม! เด้งกลับจุด Checkpoint ลองอีกข้างนะ!');
          const curQ = A.OBBY_QUESTIONS_3D[Math.min(A.OBBY_QUESTIONS_3D.length - 1, obbyFloor)];
          if (curQ) A.speak(curQ.speak, true);
        }
      }

      return {
        id: 'obby',
        isHub: false,
        scene,
        bounds: { minX: -22, maxX: 22, minZ: -44, maxZ: 34 },
        spawn: { x: 0, y: 0.35, z: 22, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 99,

        getRespawnPoint() {
          return obbyCheckPt;
        },

        getSurfaceY(x, z, curY) {
          let bestY = -12; // Void below tower triggers safe checkpoint respawn
          if (Math.abs(x) <= 14.3 && z >= 11.7 && z <= 34.3) {
            bestY = 0.28;
          }
          const checkY = typeof curY === 'number' ? curY : 99;
          for (let i = 0; i < obbyPlatforms.length; i++) {
            const p = obbyPlatforms[i];
            if (Math.abs(x - p.x) <= p.w * 0.56 && Math.abs(z - p.z) <= p.d * 0.58) {
              if (checkY >= p.y - 1.15 && p.y > bestY) {
                bestY = p.y;
              }
            }
          }
          return bestY;
        },

        getMissionInfo() {
          const isPro = store.get().profile.ageMode === 'pro';
          if (obbyFloor >= A.OBBY_QUESTIONS_3D.length) {
            return {
              tag: '🏆 ถึงยอดหอคอยแล้ว!',
              text: 'กระโดดขึ้นแท่นสีทองไปเปิดหีบสมบัติยักษ์เลย!',
              speak: 'Jump onto the golden summit platform!'
            };
          }
          const oq = A.OBBY_QUESTIONS_3D[obbyFloor];
          return {
            tag: '🌈 SKY OBBY 3D — ชั้นที่ ' + (obbyFloor + 1) + '/8',
            text: oq.prompt + (isPro ? '' : (' — ' + oq.th)),
            speak: oq.speak
          };
        },

        update(dt, eng) {
          if (bounceCd > 0) bounceCd = Math.max(0, bounceCd - dt);
          const px = eng.avatar.position.x;
          const py = eng.physY;
          const pz = eng.avatar.position.z;

          // Animate Chest, Exit Ring, Sky Islands & Clouds
          chestGroup.rotation.y += dt * 1.4;
          exitRing.rotation.z += dt * 1.5;

          skyIslands.forEach((isl) => {
            isl.mesh.position.y = isl.baseY + Math.sin(eng.elapsed * 0.9 + isl.phase) * 0.8;
          });
          clouds.forEach((cl) => {
            cl.mesh.position.x += cl.spd * dt;
            if (cl.mesh.position.x > 62) cl.mesh.position.x = -62;
          });

          // Update Moving Sky Obstacle Bars (Floors 4..7)
          movingObstacles.forEach((ob) => {
            const nx = Math.sin(eng.elapsed * ob.spd + ob.phase) * ob.amp;
            ob.mesh.position.x = nx;
            if (!summitReached && bounceCd <= 0) {
              if (Math.abs(px - nx) < 2.4 && Math.abs(pz - ob.z) < 0.85 && Math.abs((py + 0.8) - ob.y) < 1.1) {
                respawnAtCheckpoint(eng, '⚡ โดนคานเลื่อน! เด้งกลับ Checkpoint กระโดดข้ามจังหวะใหม่นะ!');
              }
            }
          });

          // Fell off the sky tower -> safe respawn at Checkpoint
          if (py < -2.2) {
            respawnAtCheckpoint(eng, '☁️ ตกหอคอย! วาร์ปกลับจุด Checkpoint ให้แล้วครับ!');
            return;
          }

          // Detect landing on Obby platforms
          if (eng.onGround && bounceCd <= 0) {
            for (let i = 0; i < obbyPlatforms.length; i++) {
              const p = obbyPlatforms[i];
              if (
                Math.abs(px - p.x) <= p.w * 0.54 &&
                Math.abs(pz - p.z) <= p.d * 0.56 &&
                Math.abs(py - p.y) < 0.35
              ) {
                handlePlatformLanding(p, eng);
                break;
              }
            }
          }
        },

        getContextAction(eng) {
          if (Math.hypot(eng.avatar.position.x, eng.avatar.position.z - 31) < 5.0 && eng.physY < 1.2) {
            return { id: 'exit_obby', label: '🏠 กลับสู่ Blox Plaza' };
          }
          return null;
        },

        onContextAction(actionId) {
          if (actionId === 'exit_obby') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🌈 ออกจากหอคอย Sky Obby',
              detail: 'ขึ้นไปได้ถึงชั้น ' + obbyFloor + '/8 — กลับมาพิชิตต่อได้ทุกเมื่อที่ Blox Plaza',
              xp: obbyFloor * 8,
              gold: obbyFloor * 6
            });
          }
        },

        getGuideTarget() {
          const nxt = obbyPlatforms.find((p) => p.floor === obbyFloor && p.isRight) || obbyPlatforms.find((p) => p.isSummit);
          return nxt ? new T.Vector3(nxt.x, nxt.y + 1.2, nxt.z) : null;
        },

        getLabels() {
          const list = [
            { pos: new T.Vector3(0, 5.8, 31), text: '🏠 ประตูกลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
          obbyPlatforms.forEach((p) => {
            if (p.isSummit || (p.floor >= obbyFloor && p.floor <= obbyFloor + 1)) {
              list.push({
                pos: new T.Vector3(p.x, p.y + 1.15, p.z),
                text: p.label,
                cls: p.isSummit ? 'bg-yellow-300 text-slate-950 font-black' : 'bg-slate-950/90 text-white border border-white/60'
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