/**
 * blox3d/core/multiplayer.js
 * Zone-Scoped Multiplayer Manager (BroadcastChannel + Pluggable Realtime Transport)
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});

  class MultiplayerManager {
    constructor() {
      this.localId = 'p_' + Math.random().toString(36).slice(2, 10);
      this.currentZoneId = null;
      this.currentInstanceId = 'public-1';
      this.remotePlayers = new Map(); // playerId -> { id, name, zoneId, instanceId, state, mesh, lastSeen }
      this.sceneRef = null;
      this.channel = null;
      this.customTransport = null;
      this.lastBroadcastAt = 0;
      this.initLocalChannel();
    }

    initLocalChannel() {
      if (typeof window.BroadcastChannel === 'undefined') return;
      try {
        this.channel = new BroadcastChannel('blox3d_mp_v10');
        this.channel.onmessage = (ev) => this.handleIncoming(ev.data);
      } catch (e) {
        this.channel = null;
      }
    }

    /**
     * เชื่อม Realtime Server ภายนอก (เช่น WebSocket / Firebase)
     * adapter = { send(msgObj), onMessage(cb), close() }
     */
    connectTransport(adapter) {
      this.customTransport = adapter;
      if (adapter && typeof adapter.onMessage === 'function') {
        adapter.onMessage((msg) => this.handleIncoming(msg));
      }
    }

    sendPacket(packet) {
      const payload = Object.assign({}, packet, { senderId: this.localId, ts: Date.now() });
      if (this.channel) {
        try { this.channel.postMessage(payload); } catch (e) {}
      }
      if (this.customTransport && typeof this.customTransport.send === 'function') {
        try { this.customTransport.send(payload); } catch (e) {}
      }
    }

    joinZone(zoneId, instanceId, scene) {
      this.leaveZone();
      this.currentZoneId = zoneId;
      this.currentInstanceId = instanceId || (zoneId + '-room-1');
      this.sceneRef = scene;

      const d = B3D.DataStore.get();
      this.sendPacket({
        type: 'join',
        zoneId: this.currentZoneId,
        instanceId: this.currentInstanceId,
        name: d.profile.displayName,
        level: d.stats.level
      });
    }

    leaveZone() {
      if (this.currentZoneId) {
        this.sendPacket({
          type: 'leave',
          zoneId: this.currentZoneId,
          instanceId: this.currentInstanceId
        });
      }
      this.clearAllRemoteMeshes();
      this.currentZoneId = null;
      this.sceneRef = null;
    }

    clearAllRemoteMeshes() {
      this.remotePlayers.forEach((rp) => {
        if (rp.mesh && this.sceneRef) {
          try { this.sceneRef.remove(rp.mesh); } catch (e) {}
        }
      });
      this.remotePlayers.clear();
    }

    broadcastTransform(avatar, inCar) {
      if (!this.currentZoneId || !avatar) return;
      const now = performance.now();
      if (now - this.lastBroadcastAt < 90) return; // ~11 Hz ประหยัดแบนด์วิดท์
      this.lastBroadcastAt = now;

      const d = B3D.DataStore.get();
      this.sendPacket({
        type: 'state',
        zoneId: this.currentZoneId,
        instanceId: this.currentInstanceId,
        name: d.profile.displayName,
        level: d.stats.level,
        x: Number(avatar.position.x.toFixed(2)),
        y: Number(avatar.position.y.toFixed(2)),
        z: Number(avatar.position.z.toFixed(2)),
        rotY: Number(avatar.rotation.y.toFixed(2)),
        inCar: Boolean(inCar)
      });
    }

    handleIncoming(msg) {
      if (!msg || !msg.senderId || msg.senderId === this.localId) return;
      // กรองเข้มงวด: รับเฉพาะผู้เล่นที่อยู่ใน Zone และ Instance เดียวกันเท่านั้น
      if (!this.currentZoneId || msg.zoneId !== this.currentZoneId || msg.instanceId !== this.currentInstanceId) {
        if (this.remotePlayers.has(msg.senderId)) {
          this.removeRemotePlayer(msg.senderId);
        }
        return;
      }

      if (msg.type === 'leave') {
        this.removeRemotePlayer(msg.senderId);
        return;
      }

      if (msg.type === 'join' || msg.type === 'state') {
        let rp = this.remotePlayers.get(msg.senderId);
        if (!rp) {
          const mesh = this.spawnRemoteAvatarMesh();
          rp = {
            id: msg.senderId,
            name: msg.name || 'Player',
            level: msg.level || 1,
            targetX: msg.x || 0,
            targetY: msg.y || 0.25,
            targetZ: msg.z || 0,
            targetRotY: msg.rotY || 0,
            mesh,
            lastSeen: Date.now()
          };
          if (mesh && this.sceneRef) {
            mesh.position.set(rp.targetX, rp.targetY, rp.targetZ);
            this.sceneRef.add(mesh);
          }
          this.remotePlayers.set(msg.senderId, rp);
        }
        rp.name = msg.name || rp.name;
        rp.level = msg.level || rp.level;
        if (typeof msg.x === 'number') rp.targetX = msg.x;
        if (typeof msg.y === 'number') rp.targetY = msg.y;
        if (typeof msg.z === 'number') rp.targetZ = msg.z;
        if (typeof msg.rotY === 'number') rp.targetRotY = msg.rotY;
        rp.lastSeen = Date.now();
      }
    }

    spawnRemoteAvatarMesh() {
      if (B3D.Assets && typeof B3D.Assets.buildBlockyAvatar3D === 'function') {
        return B3D.Assets.buildBlockyAvatar3D(0x10b981, 0xf59e0b);
      }
      if (!window.THREE) return null;
      const T = window.THREE;
      const g = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(1.1, 2.2, 0.7), new T.MeshStandardMaterial({ color: 0x10b981 }));
      body.position.y = 1.4;
      g.add(body);
      return g;
    }

    removeRemotePlayer(id) {
      const rp = this.remotePlayers.get(id);
      if (!rp) return;
      if (rp.mesh && this.sceneRef) {
        try { this.sceneRef.remove(rp.mesh); } catch (e) {}
      }
      this.remotePlayers.delete(id);
    }

    update(dt) {
      const now = Date.now();
      const lerp = Math.min(1, dt * 10);
      this.remotePlayers.forEach((rp, id) => {
        if (now - rp.lastSeen > 8000) {
          this.removeRemotePlayer(id);
          return;
        }
        if (rp.mesh) {
          rp.mesh.position.x += (rp.targetX - rp.mesh.position.x) * lerp;
          rp.mesh.position.y += (rp.targetY - rp.mesh.position.y) * lerp;
          rp.mesh.position.z += (rp.targetZ - rp.mesh.position.z) * lerp;
          rp.mesh.rotation.y = rp.targetRotY;
        }
      });
    }

    getRemoteLabels() {
      const out = [];
      this.remotePlayers.forEach((rp) => {
        if (rp.mesh) {
          out.push({
            pos: rp.mesh.position.clone().add(new window.THREE.Vector3(0, 3.8, 0)),
            text: '👤 ' + rp.name + ' Lv.' + rp.level,
            cls: 'bg-emerald-600/90 text-white border border-white/50'
          });
        }
      });
      return out;
    }

    getPlayerCount() {
      return 1 + this.remotePlayers.size;
    }
  }

  B3D.Multiplayer = new MultiplayerManager();
})();