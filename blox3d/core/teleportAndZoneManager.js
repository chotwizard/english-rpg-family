/**
 * blox3d/core/teleportAndZoneManager.js
 * Central ZoneManager + TeleportManager + Deep Three.js Resource Disposer
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Zones = B3D.Zones || {};

  function disposeMaterial(mat) {
    if (!mat) return;
    const maps = ['map', 'lightMap', 'bumpMap', 'normalMap', 'specularMap', 'envMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'];
    maps.forEach((k) => {
      if (mat[k] && typeof mat[k].dispose === 'function') mat[k].dispose();
    });
    if (typeof mat.dispose === 'function') mat.dispose();
  }

  function disposeThreeScene(scene) {
    if (!scene) return;
    scene.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial);
        else disposeMaterial(obj.material);
      }
    });
    while (scene.children.length > 0) {
      scene.remove(scene.children[0]);
    }
  }

  class ZoneManager {
    constructor() {
      this.currentZoneId = null;
      this.currentZone = null;     // { id, scene, spawn, update, getSurfaceY, getLabels, getGuideTarget, getContextAction, onContextAction, dispose }
      this.scene = null;
      this.engine = null;          // ผูกกับ engine core ใน blox3d.js
      this.isTransitioning = false;
      this.sessionNonce = '';
      this.missionEnded = false;
    }

    attachEngine(engine) {
      this.engine = engine;
    }

    getZoneModule(zoneId) {
      return B3D.Zones[zoneId] || null;
    }

    /**
     * สร้างและสลับไปยัง Independent World Instance ใหม่พร้อมล้าง Scene เก่าสมบูรณ์
     */
    async mountZone(zoneId, options) {
      const opts = options || {};
      const mod = this.getZoneModule(zoneId);
      if (!mod || typeof mod.create !== 'function') {
        throw new Error('ไม่พบโมดูลโซน: ' + zoneId);
      }

      // 1. ออกจาก Multiplayer ของโซนเดิมและล้าง Scene เดิมทิ้งทั้งหมด
      B3D.Multiplayer.leaveZone();
      if (this.currentZone && typeof this.currentZone.dispose === 'function') {
        try { this.currentZone.dispose(this.engine); } catch (e) {}
      }
      if (this.scene) {
        disposeThreeScene(this.scene);
      }

      this.currentZone = null;
      this.scene = null;
      this.missionEnded = false;
      this.sessionNonce = zoneId + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);

      // 2. สร้าง THREE.Scene ใหม่ที่เป็นอิสระ 100%
      const T = this.engine.THREE;
      const freshScene = new T.Scene();
      this.engine.resetPlayerStateForZone(freshScene, zoneId);

      // 3. ให้โมดูลโซนประกอบฉาก, NPC, ศัตรู และภารกิจเฉพาะของโซนนี้เท่านั้น
      const instance = await mod.create({
        THREE: T,
        scene: freshScene,
        engine: this.engine,
        dataStore: B3D.DataStore,
        sessionNonce: this.sessionNonce,
        options: opts
      });

      this.scene = freshScene;
      this.currentZone = instance;
      this.currentZoneId = zoneId;

      // 4. วางผู้เล่นและสัตว์เลี้ยงที่จุดเกิดของโซนนี้
      const sp = instance.spawn || { x: 0, y: 0.25, z: 4, yaw: 0 };
      this.engine.placePlayerAt(sp.x, sp.y, sp.z, sp.yaw || 0);
      this.engine.hp = instance.maxHp || 100;
      this.engine.maxHp = instance.maxHp || 100;
      this.engine.lives = typeof instance.lives === 'number' ? instance.lives : 2;
      this.engine.invulnTimer = 1.5;

      // 5. เข้าห้อง Multiplayer ของโซนนี้
      B3D.Multiplayer.joinZone(zoneId, opts.instanceId || (zoneId + '-public-1'), freshScene);

      // 6. อัปเดต HUD (แสดง/ซ่อนปุ่ม Exit และป้ายสถานะ Hub vs Zone)
      this.engine.onZoneMounted(zoneId, instance);
      return instance;
    }

    /**
     * จบภารกิจ / ออก / ตาย — กันรางวัลซ้ำและบังคับแสดงสรุปก่อนกลับ Blox Plaza
     */
    async finishCurrentZone(summary) {
      if (this.missionEnded || this.currentZoneId === 'plaza') return;
      this.missionEnded = true;

      const zoneId = this.currentZoneId;
      const meta = B3D.ZONE_META[zoneId] || { thName: zoneId, icon: '🌍' };
      const claimId = summary.claimId || ('finish_' + this.sessionNonce);

      let rewardRes = { applied: false, duplicate: false, xp: 0, gold: 0, leveledUp: false, newAchievements: [] };
      if ((summary.xp || 0) > 0 || (summary.gold || 0) > 0 || summary.status === 'success') {
        rewardRes = await B3D.DataStore.claimReward(claimId, {
          zoneId,
          title: summary.title || meta.thName,
          status: summary.status || 'success',
          xp: summary.xp || 0,
          gold: summary.gold || 0,
          srs: summary.srs || [],
          itemReward: summary.itemReward || null
        });
      }

      // แสดงหน้าต่างสรุปรางวัลและปุ่มกลับ Blox Plaza
      this.engine.showMissionSummaryModal({
        zoneId,
        icon: meta.icon,
        zoneName: meta.thName,
        status: summary.status || 'success',
        headline: summary.headline || (summary.status === 'success' ? 'ภารกิจสำเร็จ!' : summary.status === 'failed' ? 'ภารกิจล้มเหลว!' : 'ออกจากโซนแล้ว'),
        detail: summary.detail || '',
        xp: rewardRes.xp,
        gold: rewardRes.gold,
        leveledUp: rewardRes.leveledUp,
        newAchievements: rewardRes.newAchievements || []
      });
    }

    /**
     * จัดการเมื่อผู้เล่น HP หมดในโซน (Respawn ตามจำนวนชีวิต หากหมดให้กลับ Blox Plaza)
     */
    handlePlayerDeath(reason) {
      if (!this.currentZone || this.currentZoneId === 'plaza' || this.missionEnded) return;

      this.engine.lives = Math.max(0, (this.engine.lives || 0) - 1);
      if (this.engine.lives > 0) {
        const cp = (this.currentZone.getRespawnPoint && this.currentZone.getRespawnPoint()) || this.currentZone.spawn || { x: 0, y: 0.3, z: 0 };
        this.engine.hp = this.engine.maxHp;
        this.engine.invulnTimer = 2.5;
        this.engine.placePlayerAt(cp.x, cp.y, cp.z, cp.yaw || 0);
        this.engine.showBanner('❤️ Respawn แล้ว! เหลือโอกาสอีก ' + this.engine.lives + ' ครั้ง (' + (reason || 'ระวังตัวด้วย!') + ')', 'bg-amber-400 text-slate-950');
        this.engine.updatePlayerHud();
      } else {
        this.finishCurrentZone({
          status: 'failed',
          headline: '💀 พลังชีวิตหมดแล้ว!',
          detail: (reason || 'คุณหมดสติในโซนนี้') + ' — ระบบจะพากลับไปพักฟื้นที่ Blox Plaza',
          xp: 10,
          gold: 5
        });
      }
    }
  }

  class TeleportManager {
    constructor(zoneManager) {
      this.zm = zoneManager;
    }

    /**
     * กฎหลัก: ห้ามวาร์ปข้าม Zone โดยตรง (ต้องมาจาก Plaza หรือกลับไป Plaza เท่านั้น)
     */
    canTeleport(fromZoneId, toZoneId) {
      if (!toZoneId || !B3D.ZONE_META[toZoneId]) return { ok: false, reason: 'ไม่พบปลายทางที่เลือก' };
      if (!fromZoneId) return { ok: toZoneId === 'plaza', reason: 'ต้องเริ่มต้นที่ Blox Plaza เท่านั้น' };
      if (fromZoneId === toZoneId) return { ok: false, reason: 'คุณอยู่ในโซนนี้อยู่แล้ว' };
      if (fromZoneId !== 'plaza' && toZoneId !== 'plaza') {
        return { ok: false, reason: 'ห้ามวาร์ปข้ามโซนโดยตรง กรุณากลับไปที่ Blox Plaza ก่อนครับ' };
      }
      return { ok: true };
    }

    async enterZoneFromHub(targetZoneId, options) {
      return this.teleportTo(targetZoneId, options);
    }

    async returnToHub(reason) {
      return this.teleportTo('plaza', { reason });
    }

    async teleportTo(targetZoneId, options) {
      const zm = this.zm;
      const eng = zm.engine;
      if (!eng || zm.isTransitioning) return false;

      const check = this.canTeleport(zm.currentZoneId, targetZoneId);
      if (!check.ok) {
        eng.showBanner('🚫 ' + check.reason, 'bg-rose-600 text-white');
        return false;
      }

      zm.isTransitioning = true;
      const meta = B3D.ZONE_META[targetZoneId];
      eng.setLoadingOverlay(true, meta.icon + ' กำลังโหลด ' + meta.thName + '...', meta.desc, 25);

      try {
        // หน่วงเฟรมสั้นๆ เพื่อให้ Loading Screen เรนเดอร์ก่อนประกอบ Scene ใหม่
        await new Promise((r) => setTimeout(r, 220));
        eng.setLoadingOverlay(true, meta.icon + ' กำลังสร้างโลก ' + meta.name + '...', 'เตรียมฉาก, NPC และข้อมูลผู้เล่น...', 65);

        await zm.mountZone(targetZoneId, options);
        eng.setLoadingOverlay(true, meta.icon + ' พร้อมลุยแล้ว!', meta.thName, 100);
        await new Promise((r) => setTimeout(r, 180));
        eng.setLoadingOverlay(false);
        return true;
      } catch (err) {
        console.error('[Blox3D.TeleportManager] Load zone failed:', targetZoneId, err);
        eng.setLoadingOverlay(false);
        if (targetZoneId !== 'plaza') {
          eng.showBanner('⚠️ โหลดโซนไม่สำเร็จ กำลังพากลับ Blox Plaza อย่างปลอดภัย...', 'bg-rose-600 text-white');
          try {
            await zm.mountZone('plaza', { recoveredFromError: true });
          } catch (fatalErr) {
            console.error('[Blox3D] Plaza fallback failed:', fatalErr);
          }
        }
        return false;
      } finally {
        zm.isTransitioning = false;
      }
    }
  }

  B3D.disposeThreeScene = disposeThreeScene;
  B3D.ZoneManager = new ZoneManager();
  B3D.TeleportManager = new TeleportManager(B3D.ZoneManager);
})();