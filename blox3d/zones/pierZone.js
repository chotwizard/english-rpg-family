/**
 * blox3d/zones/pierZone.js (Phase 2C Production)
 * Independent World 6: Harbor Fishing Pier 3D
 * Coastal Beach, 42-Unit Timber Pier, Rotating Lighthouse, Bobbing Fishing Boats,
 * Swimming 3D Ocean Fish, Fishing Line + Bobber, English Catch Quiz & Seaside Music
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function buildLighthouse(T) {
    const g = new T.Group();
    const whiteMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const redMat = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const rockMat = new T.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });

    const rock = new T.Mesh(new T.CylinderGeometry(5.5, 7.2, 3.0, 8), rockMat);
    rock.position.y = 1.2;
    g.add(rock);

    const segs = [
      { rT: 2.5, rB: 2.9, y: 4.0, mat: whiteMat },
      { rT: 2.15, rB: 2.5, y: 7.0, mat: redMat },
      { rT: 1.85, rB: 2.15, y: 10.0, mat: whiteMat },
      { rT: 1.55, rB: 1.85, y: 13.0, mat: redMat }
    ];
    segs.forEach((s) => {
      const m = new T.Mesh(new T.CylinderGeometry(s.rT, s.rB, 3.0, 12), s.mat);
      m.position.y = s.y;
      m.castShadow = true;
      g.add(m);
    });

    const lantern = new T.Mesh(
      new T.CylinderGeometry(1.35, 1.35, 2.2, 12),
      new T.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.95 })
    );
    lantern.position.y = 15.6;
    g.add(lantern);

    const roof = new T.Mesh(new T.ConeGeometry(1.9, 2.1, 12), redMat);
    roof.position.y = 17.7;
    g.add(roof);

    // Rotating lighthouse light beam
    const beamPivot = new T.Group();
    beamPivot.position.y = 15.6;
    const beamMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.18, side: T.DoubleSide });
    const beam1 = new T.Mesh(new T.ConeGeometry(3.2, 22, 10, 1, true), beamMat);
    beam1.rotation.z = Math.PI / 2;
    beam1.position.x = 11.5;
    beamPivot.add(beam1);
    g.add(beamPivot);

    g.userData = { beamPivot };
    return g;
  }

  function buildFishingBoat(T, hullHex) {
    const g = new T.Group();
    const hullMat = new T.MeshStandardMaterial({ color: hullHex || 0xef4444, roughness: 0.4 });
    const deckMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const cabinMat = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 });

    const hull = new T.Mesh(new T.BoxGeometry(4.2, 1.5, 9.6), hullMat);
    hull.position.y = 0.5;
    hull.castShadow = true;
    g.add(hull);

    const bow = new T.Mesh(new T.ConeGeometry(2.9, 3.2, 4), hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 0.5, 6.2);
    g.add(bow);

    const cabin = new T.Mesh(new T.BoxGeometry(2.8, 2.2, 3.4), deckMat);
    cabin.position.set(0, 2.1, -1.2);
    g.add(cabin);

    const win = new T.Mesh(new T.BoxGeometry(2.9, 0.85, 1.4), cabinMat);
    win.position.set(0, 2.4, -0.5);
    g.add(win);

    const mast = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 5.4, 6), deckMat);
    mast.position.set(0, 4.8, -1.2);
    g.add(mast);

    return g;
  }

  B3D.Zones.pier = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const isToddler = store.get().profile.ageMode === 'toddler';
      const targetCatch = isToddler ? 2 : 3;

      // 1. Relaxing Ocean Breeze Music + Wave & Seagull Ambience
      A.Music.playZone('pier');
      A.Music.setSituation('mission_start');

      // 2. Coastal Sunlight & Turquoise Horizon
      scene.background = new T.Color(0x7dd3fc);
      scene.fog = new T.FogExp2(0xbae6fd, 0.0038);

      scene.add(new T.HemisphereLight(0xf0f9ff, 0x0369a1, 1.08));
      const sun = new T.DirectionalLight(0xfffbeb, 1.25);
      sun.position.set(45, 72, 36);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 1024;
      sun.shadow.mapSize.height = 1024;
      sun.shadow.camera.near = 5;
      sun.shadow.camera.far = 200;
      const dSh = 58;
      sun.shadow.camera.left = -dSh; sun.shadow.camera.right = dSh;
      sun.shadow.camera.top = dSh; sun.shadow.camera.bottom = -dSh;
      scene.add(sun);

      // 3. Sandy Coastal Beach (z: 10..44) & Animated Ocean Surface
      const sandMat = new T.MeshStandardMaterial({
        map: A.createSurfaceTexture('sand', '#fde68a', '#f59e0b', 22, 10),
        roughness: 0.78
      });
      const beach = new T.Mesh(new T.BoxGeometry(100, 2.2, 34), sandMat);
      beach.position.set(0, -1.0, 27);
      beach.receiveShadow = true;
      scene.add(beach);

      const oceanTex = A.createSurfaceTexture('water', '#0284c7', 'rgba(186,230,253,0.58)', 38, 38);
      const ocean = new T.Mesh(
        new T.PlaneGeometry(460, 460),
        new T.MeshStandardMaterial({ map: oceanTex, roughness: 0.16, metalness: 0.22 })
      );
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.y = -0.75;
      scene.add(ocean);

      // 4. Wide 42-Unit Timber Pier extending North (x: -5.5..5.5, z: -30..12)
      const pierMat = new T.MeshStandardMaterial({
        map: A.createSurfaceTexture('wood', '#92400e', '#78350f', 4, 14),
        roughness: 0.72
      });
      const pierDeck = new T.Mesh(new T.BoxGeometry(11, 0.72, 42), pierMat);
      pierDeck.position.set(0, 0.36, -9);
      pierDeck.receiveShadow = true;
      pierDeck.castShadow = true;
      scene.add(pierDeck);

      // Wide T-head casting platform at Pier Tip (z: -32..-24)
      const pierHead = new T.Mesh(new T.BoxGeometry(18, 0.72, 9), pierMat);
      pierHead.position.set(0, 0.36, -28);
      pierHead.receiveShadow = true;
      scene.add(pierHead);

      // Timber support stilts + decorative crates
      const postMat = new T.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
      for (let pz = 8; pz >= -30; pz -= 7.5) {
        [-4.8, 4.8].forEach((px) => {
          const stilt = new T.Mesh(new T.CylinderGeometry(0.42, 0.45, 4.2, 8), postMat);
          stilt.position.set(px, -0.8, pz);
          scene.add(stilt);
        });
      }

      const crateMat = A.createPBRStudMaterial(0xd97706, 1, 1);
      [[-7.2, -26], [7.2, -26], [-7.0, -29]].forEach(([cx, cz]) => {
        const cr = new T.Mesh(new T.BoxGeometry(1.8, 1.5, 1.8), crateMat);
        cr.position.set(cx, 1.45, cz);
        cr.castShadow = true;
        scene.add(cr);
      });

      const pierSign = A.createBillboardSign(
        ['🎣 HARBOR FISHING PIER', 'ตกสัตว์ทะเล 3D ให้ครบ ' + targetCatch + ' ตัว', 'เดินไปปลายสะพานแล้วกด เหวี่ยงเบ็ด!'],
        '#0c4a6e',
        '#38bdf8',
        7.2,
        2.5
      );
      pierSign.position.set(7.5, 3.6, 10.5);
      scene.add(pierSign);

      // 5. Lighthouse, 2 Bobbing Fishing Boats & Instanced Palms/Lamps
      const lighthouse = buildLighthouse(T);
      lighthouse.position.set(-28, -0.5, -18);
      scene.add(lighthouse);

      const boat1 = buildFishingBoat(T, 0xef4444);
      boat1.position.set(22, -0.5, -16);
      boat1.rotation.y = -0.35;
      scene.add(boat1);

      const boat2 = buildFishingBoat(T, 0x2563eb);
      boat2.position.set(-22, -0.5, -36);
      boat2.rotation.y = 0.7;
      scene.add(boat2);

      A.scatterInstancedTrees(scene, [
        [-34, 24, 1.15], [-24, 28, 1.0], [-14, 34, 1.1],
        [16, 32, 1.05], [26, 26, 1.15], [36, 22, 1.1]
      ], { leafColor: 0x16a34a, trunkColor: 0x78350f });

      A.scatterInstancedLamps(scene, [
        [-4.8, 6], [4.8, 6], [-4.8, -10], [4.8, -10], [-7.5, -24.5], [7.5, -24.5]
      ]);

      // 6. Ambient Swimming 3D Fish Circling Pier Tip
      const ambientFish = [];
      for (let i = 0; i < 6; i++) {
        const spec = A.FISH_CATALOG_3D[i % A.FISH_CATALOG_3D.length];
        const m = A.buildSeaCreature3D(spec);
        m.scale.setScalar(0.62);
        scene.add(m);
        ambientFish.push({
          mesh: m,
          radius: 9 + (i % 3) * 4.5,
          ang: (i / 6) * Math.PI * 2,
          spd: (i % 2 === 0 ? 0.55 : -0.48)
        });
      }

      // Fishing Bobber + Visible 3D Fishing Line
      const bobber = new T.Mesh(
        new T.SphereGeometry(0.48, 10, 10),
        new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.4 })
      );
      bobber.position.set(0, -0.55, -38);
      bobber.visible = false;
      scene.add(bobber);

      const lineGeo = new T.BufferGeometry().setFromPoints([
        new T.Vector3(0, 2, -30),
        new T.Vector3(0, -0.5, -38)
      ]);
      const fishingLine = new T.Line(lineGeo, new T.LineBasicMaterial({ color: 0xf8fafc }));
      fishingLine.visible = false;
      scene.add(fishingLine);

      // Exit Portal on the Beach (0, 0.25, 32)
      const exitRing = new T.Mesh(
        new T.TorusGeometry(2.3, 0.24, 8, 22),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      exitRing.position.set(0, 3.0, 32);
      scene.add(exitRing);

      // 7. Fishing Gameplay State
      let fishState = 'idle'; // idle | waiting | bite | quiz | done
      let fishBiteAt = 0;
      let fishMesh = null;
      let caughtThisTrip = 0;
      let tripGoldEarned = 0;
      const pendingTimers = [];

      const closeBtn = document.getElementById('b3dFishClose');
      const onCloseFishModal = () => {
        const ov = document.getElementById('b3dFishOverlay');
        if (ov) ov.classList.add('hidden');
        if (fishState === 'quiz') {
          fishState = 'idle';
          if (fishMesh) { scene.remove(fishMesh); fishMesh = null; }
          ctx.engine.refreshMissionHud();
        }
      };
      if (closeBtn) closeBtn.addEventListener('click', onCloseFishModal);

      function recordCaughtFish(spec, eng) {
        caughtThisTrip += 1;
        tripGoldEarned += spec.gold;

        const cur = store.get();
        cur.zoneProgress.pier.fishCaught += 1;
        if (cur.zoneProgress.pier.species.indexOf(spec.id) === -1) {
          cur.zoneProgress.pier.species.push(spec.id);
        }
        store.addInventoryItem({ id: 'fish_' + spec.id, name: spec.word, icon: spec.icon }, 1);
        store.save();

        if (typeof eng.progressPetQuest === 'function') eng.progressPetQuest('fish');

        if (caughtThisTrip >= targetCatch) {
          fishState = 'done';
          cur.zoneProgress.pier.clears += 1;
          store.save();

          A.Music.setSituation('victory');
          A.speak('Fantastic catch! Fishing trip complete! Returning to Blox Plaza!', false);
          eng.showBanner('🏆 ตกปลาครบ ' + targetCatch + ' ตัวแล้ว!! กำลังสรุปรางวัล...', 'bg-yellow-300 text-slate-950');

          pendingTimers.push(setTimeout(() => {
            B3D.ZoneManager.finishCurrentZone({
              claimId: 'pier_trip_' + ctx.sessionNonce,
              title: 'ตกปลาท่าเรือ 3D (' + caughtThisTrip + ' ตัว)',
              status: 'success',
              headline: '🎣 ทริปตกปลา 3D สำเร็จ!',
              detail: 'ตกสัตว์ทะเลได้ ' + caughtThisTrip + ' ตัว (สะสมสายพันธุ์ ' + cur.zoneProgress.pier.species.length + '/8 ชนิด)',
              xp: caughtThisTrip * 28,
              gold: tripGoldEarned + 25
            });
          }, 1150));
        } else {
          pendingTimers.push(setTimeout(() => {
            if (fishMesh) { scene.remove(fishMesh); fishMesh = null; }
            fishState = 'idle';
            eng.refreshMissionHud();
          }, 1250));
        }
      }

      function castLine(eng) {
        if (fishState !== 'idle') return;
        fishState = 'waiting';
        fishBiteAt = eng.elapsed + 1.5 + Math.random() * 1.4;
        bobber.visible = true;
        fishingLine.visible = true;
        bobber.position.set(eng.avatar.position.x + (Math.random() - 0.5) * 3.5, -0.55, -37.5);
        A.playSfx('splash');
        eng.spawnBurst(bobber.position.clone(), 0x38bdf8);
        eng.showBanner('🎣 เหวี่ยงเบ็ดลงทะเลแล้ว... รอทุ่นกระตุกนะ!', 'bg-cyan-400 text-slate-950');
        eng.refreshMissionHud();
      }

      function reelInFish(eng) {
        if (fishState !== 'bite') return;
        fishState = 'quiz';
        bobber.visible = false;
        fishingLine.visible = false;

        const spec = A.FISH_CATALOG_3D[Math.floor(Math.random() * A.FISH_CATALOG_3D.length)];
        if (fishMesh) scene.remove(fishMesh);
        fishMesh = A.buildSeaCreature3D(spec);
        fishMesh.position.set(eng.avatar.position.x, eng.avatar.position.y + 3.4, eng.avatar.position.z - 3.8);
        scene.add(fishMesh);

        A.playSfx('hatch');
        eng.spawnBurst(fishMesh.position.clone(), spec.color);
        A.speak('You caught a ' + spec.word + '!', isToddler);

        if (isToddler) {
          eng.showBanner('💖 ตกได้ ' + spec.icon + ' ' + spec.word + ' (' + spec.th + ')! +' + spec.gold + ' Gold!', 'bg-yellow-300 text-slate-950');
          recordCaughtFish(spec, eng);
          return;
        }

        const ov = document.getElementById('b3dFishOverlay');
        const rarEl = document.getElementById('b3dFishRarity');
        const titEl = document.getElementById('b3dFishTitle');
        const hintEl = document.getElementById('b3dFishHint');
        const box = document.getElementById('b3dFishChoices');
        if (!ov || !box) {
          recordCaughtFish(spec, eng);
          return;
        }

        rarEl.textContent = '🎣 [' + spec.rare + '] ตกได้สัตว์ทะเล 3D! (' + (caughtThisTrip + 1) + '/' + targetCatch + ')';
        titEl.textContent = spec.icon + ' ' + spec.word;
        hintEl.textContent = 'เลือกคำแปลภาษาไทยที่ถูกต้องเพื่อเก็บเข้าคอลเลกชัน (+' + spec.gold + ' Gold)!';

        const opts = A.shuffle([spec.th, ...spec.d.slice(0, 2)]);
        box.innerHTML = '';
        opts.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'py-2.5 px-2 rounded-xl bg-sky-600 hover:bg-amber-400 hover:text-slate-950 font-extrabold text-white text-xs transition';
          btn.textContent = opt;
          btn.onclick = () => {
            if (opt === spec.th) {
              A.playSfx('hatch');
              ov.classList.add('hidden');
              eng.showBanner('🎣 เก่งมาก! ' + spec.word + ' = ' + spec.th + ' (+' + spec.gold + ' Gold)', 'bg-emerald-400 text-slate-950');
              recordCaughtFish(spec, eng);
            } else {
              A.playSfx('oof');
              btn.disabled = true;
              btn.classList.add('opacity-35');
              A.speak(spec.word, true);
            }
          };
          box.appendChild(btn);
        });
        ov.classList.remove('hidden');
      }

      return {
        id: 'pier',
        isHub: false,
        scene,
        bounds: { minX: -44, maxX: 44, minZ: -31.5, maxZ: 38 },
        spawn: { x: 0, y: 0.72, z: 4, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 99,

        getSurfaceY(x, z) {
          if (z < 12) return 0.72;
          return 0.26;
        },

        getMissionInfo() {
          if (fishState === 'bite') {
            return {
              tag: '🐟 ปลาติดเบ็ดแล้ว!! (' + caughtThisTrip + '/' + targetCatch + ')',
              text: 'รีบกดปุ่ม "🐟 ดึงเบ็ดเลย!" เพื่อจับสัตว์ทะเล 3D!',
              speak: 'A fish is biting! Reel it in now!'
            };
          }
          if (fishState === 'waiting') {
            return {
              tag: '🌊 กำลังรอปลากินเหยื่อ... (' + caughtThisTrip + '/' + targetCatch + ')',
              text: 'จับตาดูทุ่นสีแดงในทะเล รอจังหวะกระตุกแป๊บเดียว!',
              speak: 'Wait for the bobber to splash!'
            };
          }
          return {
            tag: '🎣 HARBOR FISHING PIER (' + caughtThisTrip + '/' + targetCatch + ' ตัว)',
            text: 'เดินไปปลายสะพานไม้ (ทิศเหนือ) แล้วกดปุ่ม "🎣 เหวี่ยงเบ็ด!"',
            speak: 'Walk to the end of the pier and cast your fishing rod!'
          };
        },

        update(dt, eng) {
          // กันตกทะเลเมื่อเดินอยู่บนสะพานไม้ (z < 11.5)
          if (eng.avatar.position.z < 11.5) {
            const halfW = eng.avatar.position.z < -23.5 ? 8.2 : 4.8;
            eng.avatar.position.x = Math.max(-halfW, Math.min(halfW, eng.avatar.position.x));
          }

          // Animate Ocean Waves, Lighthouse Beam, Boats, Swimming Fish & Exit Ring
          oceanTex.offset.x = (oceanTex.offset.x + dt * 0.04) % 1;
          oceanTex.offset.y = (oceanTex.offset.y + dt * 0.03) % 1;
          lighthouse.userData.beamPivot.rotation.y += dt * 0.85;
          exitRing.rotation.z += dt * 1.4;

          boat1.position.y = -0.5 + Math.sin(eng.elapsed * 1.9) * 0.22;
          boat1.rotation.z = Math.sin(eng.elapsed * 1.5) * 0.06;
          boat2.position.y = -0.5 + Math.cos(eng.elapsed * 1.7) * 0.22;
          boat2.rotation.z = Math.cos(eng.elapsed * 1.4) * 0.06;

          ambientFish.forEach((af) => {
            af.ang += af.spd * dt;
            const fx = Math.cos(af.ang) * af.radius;
            const fz = -34 + Math.sin(af.ang) * af.radius;
            af.mesh.rotation.y = Math.atan2(fx - af.mesh.position.x, fz - af.mesh.position.z) - Math.PI / 2;
            af.mesh.position.set(fx, -0.68, fz);
          });

          // Update Fishing Line & Bobber
          if (fishingLine.visible) {
            const posAttr = fishingLine.geometry.attributes.position;
            posAttr.setXYZ(0, eng.avatar.position.x + 0.5, eng.avatar.position.y + 2.1, eng.avatar.position.z - 0.6);
            posAttr.setXYZ(1, bobber.position.x, bobber.position.y, bobber.position.z);
            posAttr.needsUpdate = true;
          }

          if (fishState === 'waiting') {
            bobber.position.y = -0.55 + Math.sin(eng.elapsed * 5) * 0.14;
            if (eng.elapsed >= fishBiteAt) {
              fishState = 'bite';
              A.playSfx('splash');
              eng.spawnBurst(bobber.position.clone(), 0x38bdf8);
              eng.showBanner('🐟 ปลาติดเบ็ดแล้ว!! รีบกดปุ่ม "🐟 ดึงเบ็ดเลย!"', 'bg-yellow-300 text-slate-950');
              eng.refreshMissionHud();
            }
          } else if (fishState === 'bite') {
            bobber.position.y = -0.78 + Math.sin(eng.elapsed * 26) * 0.28;
          }

          if (fishMesh) fishMesh.rotation.y += dt * 2.5;
        },

        getContextAction(eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;
          if (Math.hypot(px, pz - 32) < 5.2) {
            return { id: 'exit_pier', label: '🏠 กลับสู่ Blox Plaza' };
          }
          if (pz < -22) {
            if (fishState === 'bite') return { id: 'fish_reel', label: '🐟 ดึงเบ็ดเลย!' };
            if (fishState === 'idle') return { id: 'fish_cast', label: '🎣 เหวี่ยงเบ็ด!' };
          }
          return null;
        },

        onContextAction(actionId, eng) {
          if (actionId === 'fish_cast') castLine(eng);
          else if (actionId === 'fish_reel') reelInFish(eng);
          else if (actionId === 'exit_pier') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🎣 ออกจากท่าเรือตกปลา 3D',
              detail: 'ตกปลาไปแล้ว ' + caughtThisTrip + '/' + targetCatch + ' ตัว',
              xp: caughtThisTrip * 20,
              gold: tripGoldEarned
            });
          }
        },

        getGuideTarget() {
          if (fishState === 'idle') return new T.Vector3(0, 1.5, -29);
          return null;
        },

        getLabels() {
          return [
            { pos: new T.Vector3(0, 3.2, -29.5), text: '🎣 จุดเหวี่ยงเบ็ด (' + caughtThisTrip + '/' + targetCatch + ')', cls: 'bg-cyan-500/95 text-slate-950' },
            { pos: new T.Vector3(0, 5.8, 32), text: '🏠 ประตูกลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
        },

        dispose() {
          pendingTimers.forEach((t) => clearTimeout(t));
          if (closeBtn) closeBtn.removeEventListener('click', onCloseFishModal);
          const ov = document.getElementById('b3dFishOverlay');
          if (ov) ov.classList.add('hidden');
        }
      };
    }
  };
})();