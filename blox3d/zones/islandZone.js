/**
 * blox3d/zones/islandZone.js (Phase 2B Production)
 * Independent World 3: Boss Island — 3-Phase Crystal Overlord Raid
 * Scale: 110x110 | Animated Waterfall, Crystal Pylons with HP, AoE Telegraph Hitboxes,
 * Blox Fruits Quiz + Voice Crit x2, Dynamic Boss Music Escalation
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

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

  B3D.Zones.island = {
    async create(ctx) {
      const T = ctx.THREE;
      const scene = ctx.scene;
      const A = B3D.Assets;
      const store = ctx.dataStore;
      const d = store.get();
      const ageMode = d.profile.ageMode || 'kids';
      const isToddler = ageMode === 'toddler';
      const bossTier = d.zoneProgress.island.bossTier || 1;

      // โหลดคำศัพท์บอสจาก Google Sheets (หรือ Fallback)
      const bossWords = await A.fetchBossWords(ageMode);
      let bossWordIdx = 0;

      // 1. Dynamic Intense Boss Music
      A.Music.playZone('island');
      A.Music.setSituation('mission_start');

      // 2. Twilight Volcanic-Crystal Sky & Dramatic Lighting
      scene.background = new T.Color(0x1e1b4b);
      scene.fog = new T.FogExp2(0x312e81, 0.0056);

      scene.add(new T.HemisphereLight(0xa5b4fc, 0x3b0764, 0.85));
      const keyLight = new T.DirectionalLight(0xfef08a, 1.15);
      keyLight.position.set(42, 68, 36);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 5;
      keyLight.shadow.camera.far = 190;
      const dSh = 56;
      keyLight.shadow.camera.left = -dSh; keyLight.shadow.camera.right = dSh;
      keyLight.shadow.camera.top = dSh; keyLight.shadow.camera.bottom = -dSh;
      scene.add(keyLight);

      const bossGlowLight = new T.PointLight(0x22d3ee, 2.8, 38);
      bossGlowLight.position.set(0, 8, -8);
      scene.add(bossGlowLight);

      // 3. Large 110x110 Island Terrain + Ocean + Volcanic Rim
      const islandMat = A.createPBRStudMaterial(0x065f46, 32, 32, { roughness: 0.72 });
      const islandBase = new T.Mesh(new T.BoxGeometry(110, 2.4, 110), islandMat);
      islandBase.position.set(0, -1.2, 0);
      islandBase.receiveShadow = true;
      scene.add(islandBase);

      const oceanTex = A.createSurfaceTexture('water', '#0c4a6e', 'rgba(56,189,248,0.45)', 30, 30);
      const ocean = new T.Mesh(
        new T.PlaneGeometry(420, 420),
        new T.MeshStandardMaterial({ map: oceanTex, roughness: 0.2, metalness: 0.25 })
      );
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.y = -0.9;
      scene.add(ocean);

      // Central Boss Arena Platform (Stone Circle Radius 24)
      const arenaDeck = new T.Mesh(
        new T.CylinderGeometry(24, 26, 0.6, 32),
        new T.MeshStandardMaterial({
          map: A.createSurfaceTexture('stone', '#334155', '#1e293b', 10, 10),
          roughness: 0.7
        })
      );
      arenaDeck.position.set(0, 0.3, -8);
      arenaDeck.receiveShadow = true;
      scene.add(arenaDeck);

      const arenaRing = new T.Mesh(
        new T.RingGeometry(21.5, 22.8, 36),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7, side: T.DoubleSide })
      );
      arenaRing.rotation.x = -Math.PI / 2;
      arenaRing.position.set(0, 0.64, -8);
      scene.add(arenaRing);

      // 4. Mountain Cliff & Animated 3D Waterfall behind Arena (z = -40)
      const rockMat = new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
      [[-18, -42, 22, 16], [0, -44, 28, 22], [18, -42, 20, 15]].forEach(([mx, mz, mh, mr]) => {
        const peak = new T.Mesh(new T.ConeGeometry(mr, mh, 6), rockMat);
        peak.position.set(mx, mh * 0.45, mz);
        peak.castShadow = true;
        scene.add(peak);
      });

      const waterfallTex = A.createSurfaceTexture('water', '#38bdf8', '#e0f2fe', 2, 6);
      const waterfall = new T.Mesh(
        new T.BoxGeometry(8.5, 22, 1.4),
        new T.MeshStandardMaterial({
          map: waterfallTex,
          emissive: 0x0284c7,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.88
        })
      );
      waterfall.position.set(0, 11, -35.5);
      scene.add(waterfall);

      const lagoon = new T.Mesh(
        new T.CylinderGeometry(11, 11, 0.35, 24),
        new T.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.45, roughness: 0.12 })
      );
      lagoon.position.set(0, 0.18, -32);
      scene.add(lagoon);

      // Waterfall Mist Orbs
      const mistOrbs = [];
      const mistGeo = new T.SphereGeometry(0.95, 8, 8);
      const mistMat = new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5 });
      for (let i = 0; i < 8; i++) {
        const m = new T.Mesh(mistGeo, mistMat);
        m.position.set((Math.random() - 0.5) * 7, 1.0, -34.2 + (Math.random() - 0.5) * 2);
        scene.add(m);
        mistOrbs.push({ mesh: m, phase: i * 0.85 });
      }

      // Instanced Outer Crystal Clusters (24)
      const crystalGeo = new T.OctahedronGeometry(1.6, 0);
      const crystalInstMat = new T.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7e22ce,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.3
      });
      const crystalClusters = new T.InstancedMesh(crystalGeo, crystalInstMat, 24);
      const dummy = new T.Object3D();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r = 34 + (i % 3) * 6;
        const sc = 0.8 + (i % 4) * 0.45;
        dummy.position.set(Math.cos(a) * r, 1.4 * sc, -4 + Math.sin(a) * r);
        dummy.rotation.set(i * 0.3, i * 0.7, 0);
        dummy.scale.set(sc * 0.75, sc * 1.5, sc * 0.75);
        dummy.updateMatrix();
        crystalClusters.setMatrixAt(i, dummy.matrix);
      }
      crystalClusters.instanceMatrix.needsUpdate = true;
      scene.add(crystalClusters);

      // Exit Portal at South (0, 0.25, 42)
      const exitRing = new T.Mesh(
        new T.TorusGeometry(2.3, 0.24, 8, 22),
        new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      exitRing.position.set(0, 3.1, 42);
      scene.add(exitRing);

      // 5. 6 Interactive Crystal Pylons around Arena (With HP & Shield Laser Beams!)
      const pylons = [];
      const pilStoneMat = A.createPBRStudMaterial(0x64748b, 1, 3, { roughness: 0.65 });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const px = Math.cos(ang) * 18.5;
        const pz = -8 + Math.sin(ang) * 18.5;

        const grp = new T.Group();
        const col = new T.Mesh(new T.BoxGeometry(2.0, 6.2, 2.0), pilStoneMat);
        col.position.y = 3.1;
        col.castShadow = true;
        grp.add(col);

        const orbMat = new T.MeshStandardMaterial({
          color: 0x475569,
          emissive: 0x000000,
          emissiveIntensity: 0.2,
          roughness: 0.2
        });
        const orb = new T.Mesh(new T.OctahedronGeometry(1.15, 0), orbMat);
        orb.position.y = 7.6;
        grp.add(orb);

        grp.position.set(px, 0.4, pz);
        scene.add(grp);

        // Energy Shield Beam from Pylon to Boss Core (hidden until Phase 2 Shield)
        const beamLen = Math.hypot(px, pz - (-8));
        const beam = new T.Mesh(
          new T.CylinderGeometry(0.18, 0.18, beamLen, 6),
          new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 })
        );
        beam.position.set(px / 2, 6.8, (-8 + pz) / 2);
        beam.lookAt(0, 6.8, -8);
        beam.rotateX(Math.PI / 2);
        beam.visible = false;
        scene.add(beam);

        pylons.push({
          idx: i,
          group: grp,
          orb,
          orbMat,
          beam,
          pos: new T.Vector3(px, 7.6, pz),
          hp: 40,
          maxHp: 40,
          active: false,
          broken: false
        });
      }

      // 6. Boss Model (3 Phases + Enrage)
      const boss3d = A.buildBossMonster3D();
      boss3d.scale.setScalar(1.22);
      boss3d.position.set(0, 0.65, -8);
      scene.add(boss3d);

      // Boss Raid State Machine
      const bossMaxHp = isToddler ? 100 : (ageMode === 'kids' ? 140 : 160 + Math.min(120, (bossTier - 1) * 30));
      let bossHp = bossMaxHp;
      let bossPhase = 1; // 1 = Normal, 2 = Shield Pylons, 3 = Enrage
      let shieldTriggered = false;
      let bossShake = 0;
      let bossQ = null;
      let raidFinished = false;
      const raidSrs = [];
      const localVfx = [];
      const telegraphs = []; // { mesh, fillMesh, x, z, radius, timer, duration }
      let nextTelegraphCd = 2.6;
      const pendingTimers = [];

      function getActivePylons() {
        return pylons.filter((p) => p.active && !p.broken);
      }

      function activateShieldPylons() {
        const count = (isToddler || ageMode === 'kids') ? 2 : 3;
        const picked = A.shuffle(pylons.slice()).slice(0, count);
        picked.forEach((p) => {
          p.active = true;
          p.broken = false;
          p.hp = isToddler ? 28 : 40;
          p.maxHp = p.hp;
          p.orbMat.color.setHex(0x22d3ee);
          p.orbMat.emissive.setHex(0x06b6d4);
          p.orbMat.emissiveIntensity = 0.95;
          p.beam.visible = true;
        });
        boss3d.userData.auraRing.material.color.setHex(0x38bdf8);
        A.Music.setSituation('boss_phase2');
        A.playSfx('fire');
        ctx.engine.showBanner('🛡️ เฟส 2! บอสเปิดเกราะเสาคริสตัล ' + count + ' ต้น — ตอบคำศัพท์ทำลายเสาก่อน!', 'bg-cyan-400 text-slate-950');
        A.speak('Phase two! Destroy the glowing crystal pylons!', false);
        ctx.engine.refreshMissionHud();
      }

      function spawnTelegraphRing(tx, tz, radius, duration) {
        const outer = new T.Mesh(
          new T.RingGeometry(radius - 0.35, radius, 28),
          new T.MeshBasicMaterial({ color: 0xf43f5e, side: T.DoubleSide, transparent: true, opacity: 0.9 })
        );
        outer.rotation.x = -Math.PI / 2;
        outer.position.set(tx, 0.68, tz);
        scene.add(outer);

        const fill = new T.Mesh(
          new T.CircleGeometry(radius, 24),
          new T.MeshBasicMaterial({ color: 0xef4444, side: T.DoubleSide, transparent: true, opacity: 0.35 })
        );
        fill.rotation.x = -Math.PI / 2;
        fill.position.set(tx, 0.66, tz);
        fill.scale.setScalar(0.05);
        scene.add(fill);

        telegraphs.push({ mesh: outer, fillMesh: fill, x: tx, z: tz, radius, timer: 0, duration });
      }

      function spawnLocalProjectile(fromPos, toPos, colorHex) {
        const orb = new T.Mesh(new T.SphereGeometry(0.95, 10, 10), new T.MeshBasicMaterial({ color: colorHex }));
        orb.position.copy(fromPos);
        orb.position.y += 1.9;
        scene.add(orb);
        localVfx.push({ start: orb.position.clone(), end: toPos.clone(), mesh: orb, t: 0, color: colorHex });
      }

      function openBossQuizModal() {
        const ov = document.getElementById('b3dBossOverlay');
        if (!ov || raidFinished) return;
        ov.classList.remove('hidden');
        loadNextBossQuestion();
      }

      function loadNextBossQuestion() {
        if (raidFinished) return;
        const q = bossWords[bossWordIdx % bossWords.length];
        bossWordIdx += 1;
        bossQ = q;
        const opts = A.shuffle([q.meaning, ...q.d.slice(0, 2)]);
        const activePyls = getActivePylons();

        const qEl = document.getElementById('b3dBossQ');
        const msgEl = document.getElementById('b3dBossMsg');
        const spkBtn = document.getElementById('b3dBossSpeak');
        const micBtn = document.getElementById('b3dBossVoice');
        const box = document.getElementById('b3dBossChoices');
        if (!qEl || !box) return;

        qEl.textContent = q.word.toUpperCase();
        msgEl.textContent = activePyls.length > 0
          ? ('🛡️ เสาคริสตัลคุ้มกันเหลือ ' + activePyls.length + ' ต้น! ตอบถูก/พูดไมค์เพื่อยิงทำลายเสา!')
          : ('👾 Boss Phase ' + bossPhase + ' HP: ' + bossHp + '/' + bossMaxHp + ' — เลือกคำแปลหรือกดพูด x2!');

        if (spkBtn) spkBtn.onclick = () => A.speak(q.word, true);
        if (micBtn) {
          micBtn.onclick = () => {
            A.listenVoice(
              q.word,
              (ok, heard) => {
                if (ok) castFruitAttack(true, '🎙️ VOICE CRIT ("' + heard + '")');
                else msgEl.textContent = '🎙️ ได้ยิน "' + heard + '" ลองพูด "' + q.word + '" หรือกดคำแปลได้เลย!';
              },
              (m) => { msgEl.textContent = m; }
            );
          };
        }

        box.innerHTML = '';
        opts.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'py-2.5 px-2 rounded-xl bg-indigo-600 hover:bg-amber-400 hover:text-slate-950 font-extrabold text-white text-xs transition';
          btn.textContent = opt;
          btn.onclick = () => {
            if (opt === q.meaning) castFruitAttack(false, '✅ ' + q.word + ' = ' + q.meaning);
            else {
              A.playSfx('oof');
              btn.disabled = true;
              btn.classList.add('opacity-35');
            }
          };
          box.appendChild(btn);
        });
        A.speak(q.word, false);
      }

      function castFruitAttack(isVoiceCrit, label) {
        if (raidFinished) return;
        const frIdx = store.get().inventory.fruitIdx || 0;
        const fr = A.FRUITS_3D[frIdx % A.FRUITS_3D.length] || A.FRUITS_3D[0];
        const rawDmg = isVoiceCrit ? Math.round(fr.dmg * 1.8) : fr.dmg;

        if (bossQ && bossQ.fromSheet) {
          raidSrs.push({ id: bossQ.id, type: 'vocab', isCorrect: true });
        }

        A.playSfx('blast');
        const activePyls = getActivePylons();

        if (activePyls.length > 0) {
          // โจมตีเสาคริสตัลที่กำลังสร้างเกราะก่อน
          const targetPyl = activePyls[0];
          targetPyl.hp = Math.max(0, targetPyl.hp - rawDmg);
          spawnLocalProjectile(ctx.engine.avatar.position, targetPyl.pos, fr.color);

          if (targetPyl.hp <= 0) {
            targetPyl.broken = true;
            targetPyl.active = false;
            targetPyl.beam.visible = false;
            targetPyl.orb.visible = false;
            ctx.engine.spawnBurst(targetPyl.pos, 0x22d3ee);
            A.playSfx('hatch');

            const remain = getActivePylons().length;
            if (remain === 0) {
              bossHp = Math.max(1, bossHp - 20);
              bossShake = 0.7;
              ctx.engine.showBanner('💥 ทำลายเสาคริสตัลครบแล้ว! เกราะบอสแตก (-20 HP โบนัส)!', 'bg-emerald-400 text-slate-950');
              A.speak('Shield broken! Attack the boss now!', false);
            } else {
              ctx.engine.showBanner('💎 ทำลายเสาคริสตัลสำเร็จ! เหลืออีก ' + remain + ' ต้น!', 'bg-cyan-400 text-slate-950');
            }
          } else {
            ctx.engine.showBanner(fr.icon + ' ยิงเสาคริสตัล -' + rawDmg + ' HP! ' + label, 'bg-amber-400 text-slate-950');
          }
          ctx.engine.refreshMissionHud();
          pendingTimers.push(setTimeout(loadNextBossQuestion, 720));
          return;
        }

        // โจมตีตัวบอสโดยตรง
        bossHp = Math.max(0, bossHp - rawDmg);
        bossShake = 0.5;
        spawnLocalProjectile(ctx.engine.avatar.position, boss3d.position.clone().add(new T.Vector3(0, 5.5, 0)), fr.color);
        ctx.engine.showBanner(fr.icon + ' -' + rawDmg + ' HP! ' + label, 'bg-amber-400 text-slate-950');

        const hpRatio = bossHp / bossMaxHp;
        if (bossHp > 0 && hpRatio <= 0.65 && !shieldTriggered) {
          bossPhase = 2;
          shieldTriggered = true;
          activateShieldPylons();
        } else if (bossHp > 0 && hpRatio <= 0.3 && bossPhase < 3) {
          bossPhase = 3;
          boss3d.userData.coreMat.color.setHex(0xf43f5e);
          boss3d.userData.coreMat.emissive.setHex(0xe11d48);
          boss3d.userData.auraRing.material.color.setHex(0xf43f5e);
          bossGlowLight.color.setHex(0xf43f5e);
          A.Music.setSituation('boss_enrage');
          ctx.engine.showBanner('🔥 เฟส 3 ENRAGE!! บอสคลั่งแล้ว รีบปิดฉากเลย!', 'bg-rose-600 text-white');
          A.speak('Final phase! Defeat the Crystal Boss!', false);
        }

        if (bossHp <= 0) {
          raidFinished = true;
          A.stopMic();
          const ov = document.getElementById('b3dBossOverlay');
          if (ov) ov.classList.add('hidden');

          const cur = store.get();
          cur.zoneProgress.island.bossesDefeated += 1;
          cur.zoneProgress.island.bossTier += 1;
          cur.zoneProgress.island.clears += 1;
          store.save();

          A.playSfx('hatch');
          A.Music.setSituation('victory');
          ctx.engine.spawnBurst(boss3d.position.clone().add(new T.Vector3(0, 4.5, 0)), 0xfacc15);
          ctx.engine.spawnBurst(boss3d.position.clone().add(new T.Vector3(0, 7.5, 0)), 0x22d3ee);
          boss3d.visible = false;

          A.speak('Victory! You defeated the Crystal Overlord Boss!', false);
          ctx.engine.showBanner('🏆 ปราบบอสคริสตัล Tier ' + bossTier + ' สำเร็จ!!', 'bg-emerald-400 text-slate-950');

          pendingTimers.push(setTimeout(() => {
            B3D.ZoneManager.finishCurrentZone({
              claimId: 'island_boss_' + ctx.sessionNonce,
              title: 'ปราบบอสเกาะคริสตัล (Tier ' + bossTier + ')',
              status: 'success',
              headline: '🏆 ปราบบอส Crystal Overlord สำเร็จ!',
              detail: 'ผ่านครบ 3 เฟสและทำลายเสาคริสตัลสำเร็จ! บอสระดับถัดไปปลดล็อกเป็น Tier ' + cur.zoneProgress.island.bossTier,
              xp: 110,
              gold: 95,
              srs: raidSrs,
              itemReward: { id: 'boss_core', name: 'Crystal Boss Core', icon: '🔮', qty: 1 }
            });
          }, 1100));
        } else {
          ctx.engine.refreshMissionHud();
          pendingTimers.push(setTimeout(loadNextBossQuestion, 720));
        }
      }

      return {
        id: 'island',
        isHub: false,
        scene,
        bounds: { minX: -48, maxX: 48, minZ: -28, maxZ: 48 },
        spawn: { x: 0, y: 0.62, z: 22, yaw: Math.PI },
        allowCar: false,
        maxHp: 100,
        lives: 2,

        getRespawnPoint() {
          return { x: 0, y: 0.62, z: 24, yaw: Math.PI };
        },

        getSurfaceY(x, z) {
          if (Math.hypot(x, z - (-8)) <= 24.5) return 0.62;
          return 0.25;
        },

        getMissionInfo() {
          const activePyls = getActivePylons().length;
          if (activePyls > 0) {
            return {
              tag: '🛡️ BOSS PHASE 2 — เกราะเสาคริสตัล (' + activePyls + ' ต้น)',
              text: 'หลบวงสกิลแดงแล้วกดปุ่ม "⚔️ โจมตีบอส!" เพื่อยิงทำลายเสาคริสตัลก่อน!',
              speak: 'Destroy the crystal pylons to break the boss shield!'
            };
          }
          return {
            tag: '🍉 BOSS ISLAND — PHASE ' + bossPhase + '/3 (Tier ' + bossTier + ')',
            text: 'Boss HP: ' + bossHp + '/' + bossMaxHp + ' • หลบวงเตือนสีแดงบนพื้นแล้วกด "⚔️ สู้บอส 3D!"',
            speak: 'Battle the Crystal Overlord with your English fruit skills!'
          };
        },

        update(dt, eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;

          // Animate Waterfall, Ocean, Mist & Exit Ring
          waterfallTex.offset.y = (waterfallTex.offset.y + dt * 1.15) % 1;
          oceanTex.offset.x = (oceanTex.offset.x + dt * 0.03) % 1;
          exitRing.rotation.z += dt * 1.5;
          mistOrbs.forEach((m) => {
            m.mesh.position.y = 0.9 + Math.abs(Math.sin(eng.elapsed * 2.5 + m.phase)) * 1.4;
            m.mesh.scale.setScalar(0.8 + Math.sin(eng.elapsed * 3 + m.phase) * 0.25);
          });

          // Animate Boss & Pylons
          if (boss3d.visible) {
            if (bossShake > 0) bossShake = Math.max(0, bossShake - dt);
            boss3d.position.y = 0.65 + Math.sin(eng.elapsed * (bossPhase === 3 ? 4.8 : 2.6)) * 0.35;
            boss3d.position.x = bossShake > 0 ? (Math.random() - 0.5) * 1.2 : 0;
            boss3d.userData.core.rotation.y += dt * (bossPhase === 3 ? 6 : 3);
            boss3d.userData.auraRing.rotation.z += dt * (bossPhase === 3 ? 2.5 : 1.1);
            boss3d.userData.armL.rotation.x = -0.35 + Math.sin(eng.elapsed * 2.5) * 0.28;
            boss3d.userData.armR.rotation.x = -0.35 - Math.sin(eng.elapsed * 2.5) * 0.28;
          }

          pylons.forEach((p) => {
            if (p.orb.visible) {
              p.orb.rotation.y += dt * (p.active ? 3.5 : 1.0);
              p.orb.position.y = 7.6 + Math.sin(eng.elapsed * 3 + p.idx) * 0.25;
            }
          });

          // Update Local Skill Projectiles
          for (let i = localVfx.length - 1; i >= 0; i--) {
            const v = localVfx[i];
            v.t += dt * 2.9;
            v.mesh.position.lerpVectors(v.start, v.end, Math.min(1, v.t));
            if (v.t >= 1) {
              eng.spawnBurst(v.end, v.color);
              scene.remove(v.mesh);
              localVfx.splice(i, 1);
            }
          }

          // Boss AoE Telegraph System (ชะลอเวลาขณะเปิดหน้าต่างตอบคำถาม เพื่อให้เด็กอ่าน/พูดได้ไม่โดนตีฟรี)
          const quizEl = document.getElementById('b3dBossOverlay');
          const quizOpen = quizEl && !quizEl.classList.contains('hidden');
          const timeScale = quizOpen ? 0.12 : 1.0;

          if (!raidFinished) {
            nextTelegraphCd -= dt * timeScale;
            if (nextTelegraphCd <= 0 && Math.hypot(px, pz - (-8)) < 28) {
              nextTelegraphCd = bossPhase === 3 ? 2.6 : (bossPhase === 2 ? 3.2 : 3.8);
              const count = bossPhase === 3 ? 2 : 1;
              for (let k = 0; k < count; k++) {
                const ox = k === 0 ? px : (px + (Math.random() - 0.5) * 12);
                const oz = k === 0 ? pz : (pz + (Math.random() - 0.5) * 12);
                spawnTelegraphRing(ox, oz, bossPhase === 3 ? 4.4 : 3.8, bossPhase === 3 ? 1.35 : 1.65);
              }
            }
          }

          for (let i = telegraphs.length - 1; i >= 0; i--) {
            const tg = telegraphs[i];
            tg.timer += dt * timeScale;
            const prog = Math.min(1, tg.timer / tg.duration);
            tg.fillMesh.scale.setScalar(Math.max(0.05, prog));
            if (prog >= 1) {
              eng.spawnBurst(new T.Vector3(tg.x, 1.2, tg.z), bossPhase === 3 ? 0xf43f5e : 0xa855f7);
              A.playSfx('blast');
              // ตรวจ Hitbox บนพื้น (กระโดดพ้นหรือวิ่งออกนอกวงจะหลบได้!)
              if (!raidFinished && Math.hypot(px - tg.x, pz - tg.z) <= tg.radius && eng.avatar.position.y < 2.2) {
                A.playSfx('oof');
                eng.showBanner('💥 โดนคลื่นพลังบอส! รีบวิ่งหรือกระโดดหลบวงสีแดง!', 'bg-rose-600 text-white');
                applyZoneDamage(eng, isToddler ? 10 : 20, 'โดนสกิลวงกว้างของบอสคริสตัล');
              }
              scene.remove(tg.mesh);
              scene.remove(tg.fillMesh);
              telegraphs.splice(i, 1);
            }
          }
        },

        getContextAction(eng) {
          const px = eng.avatar.position.x;
          const pz = eng.avatar.position.z;
          if (Math.hypot(px, pz - 42) < 5.2) {
            return { id: 'exit_island', label: '🏠 ออกจากเกาะบอสกลับ Blox Plaza' };
          }
          if (!raidFinished && Math.hypot(px, pz - (-8)) < 25) {
            const hasShield = getActivePylons().length > 0;
            return { id: 'boss_quiz', label: hasShield ? '💎 ยิงทำลายเสาคริสตัล!' : '⚔️ สู้บอส 3D!' };
          }
          return null;
        },

        onContextAction(actionId) {
          if (actionId === 'boss_quiz') {
            openBossQuizModal();
          } else if (actionId === 'exit_island') {
            A.playSfx('portal');
            B3D.ZoneManager.finishCurrentZone({
              status: 'exit',
              headline: '🍉 ถอนทัพจากเกาะบอส',
              detail: 'กลับไปเตรียมผลพลังและฟื้นฟูที่ Blox Plaza',
              xp: 0,
              gold: 0
            });
          }
        },

        getGuideTarget() {
          const activePyls = getActivePylons();
          if (activePyls.length > 0) return activePyls[0].pos;
          return boss3d.position;
        },

        getLabels() {
          const list = [
            { pos: new T.Vector3(0, 6.0, 42), text: '🏠 ประตูกลับ Blox Plaza', cls: 'bg-sky-500/95 text-white' }
          ];
          if (boss3d.visible) {
            const shTag = getActivePylons().length > 0 ? ' 🛡️ SHIELDED' : (bossPhase === 3 ? ' 🔥 ENRAGE' : '');
            list.push({
              pos: new T.Vector3(0, 14.0, -8),
              text: '👾 BOSS P' + bossPhase + ' HP: ' + bossHp + '/' + bossMaxHp + shTag,
              cls: 'bg-rose-600/95 text-white border border-yellow-300'
            });
          }
          pylons.forEach((p) => {
            if (p.active && !p.broken) {
              list.push({
                pos: new T.Vector3(p.pos.x, 9.6, p.pos.z),
                text: '💎 PYLON HP: ' + p.hp + '/' + p.maxHp,
                cls: 'bg-cyan-500/95 text-slate-950 border border-white'
              });
            }
          });
          return list;
        },

        dispose() {
          pendingTimers.forEach((t) => clearTimeout(t));
          A.stopMic();
          const ov = document.getElementById('b3dBossOverlay');
          if (ov) ov.classList.add('hidden');
        }
      };
    }
  };
})();