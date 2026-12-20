/**
 * blox3d/pets/petModels.js (v13.2 — Gojo Satoru & Ryomen Sukuna Ultra Anime Remaster + Dual 3D Domains)
 * - Keeps all 29 Species intact (12 Original + 9 Bijuu + Godzilla + Gojo + Sukuna)
 * - Gojo Satoru ('sorcerer'): Ultra anime model + Domain Expansion: Unlimited Void (พรมแดนไร้ขอบเขต)
 * - Ryomen Sukuna ('curse_king'): Ultra anime King of Curses (White Kimono, Tattoos, 4 Glowing Red Eyes,
 *   Spiky Salmon-Pink Hair, Heian 4 Arms at Stage 3+, Orbiting Dismantle Blades & Fuga Flame Orb)
 *   + Full 3D Domain Expansion: Malevolent Shrine (อารามสงฆ์ซ่อนมาร — Rising 3D Temple + 48 Slash Beams!)
 * - Auto Quick Domain Button in Blox Plaza for BOTH Gojo and Sukuna!
 */
(function () {
  'use strict';

  const B3D = (window.Blox3D = window.Blox3D || {});
  B3D.Pets = B3D.Pets || {};

  function hexToRgb(hex) {
    const n = Number(hex) || 0;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbStr(c, a) {
    return a !== undefined
      ? 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')'
      : 'rgb(' + c.r + ',' + c.g + ',' + c.b + ')';
  }

  function createPetPatternTexture(pattern, primaryHex, secondaryHex, accentHex, shiny) {
    const T = window.THREE;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const c1 = hexToRgb(primaryHex), c2 = hexToRgb(secondaryHex), c3 = hexToRgb(accentHex);

    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, rgbStr(c1));
    bg.addColorStop(1, 'rgb(' + Math.max(0, c1.r - 22) + ',' + Math.max(0, c1.g - 22) + ',' + Math.max(0, c1.b - 22) + ')');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);

    if (pattern === 'scales') {
      ctx.strokeStyle = rgbStr(c2, 0.58); ctx.lineWidth = 3;
      for (let r = 0; r < 6; r++) for (let col = -1; col < 5; col++) {
        ctx.beginPath(); ctx.arc(col * 32 + (r % 2) * 16, r * 24, 15, 0, Math.PI); ctx.stroke();
      }
    } else if (pattern === 'stripes') {
      ctx.fillStyle = rgbStr(c3, 0.55);
      for (let y = 12; y < 128; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y - 10); ctx.lineTo(128, y + 4); ctx.lineTo(0, y + 14); ctx.fill();
      }
    } else if (pattern === 'flames') {
      ctx.fillStyle = rgbStr(c2, 0.72);
      for (let i = 0; i < 6; i++) { const fx = i * 24 + 8; ctx.beginPath(); ctx.moveTo(fx - 12, 128); ctx.quadraticCurveTo(fx, 68 - (i % 2) * 18, fx + 12, 128); ctx.fill(); }
    } else if (pattern === 'lightning') {
      ctx.strokeStyle = rgbStr(c3, 0.88); ctx.lineWidth = 5;
      [28, 92].forEach((x0) => { ctx.beginPath(); ctx.moveTo(x0, 8); ctx.lineTo(x0 - 14, 48); ctx.lineTo(x0 + 10, 56); ctx.lineTo(x0 - 10, 118); ctx.stroke(); });
    } else if (pattern === 'waves') {
      ctx.strokeStyle = rgbStr(c2, 0.65); ctx.lineWidth = 5;
      for (let y = 20; y < 128; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(32, y - 14, 64, y); ctx.quadraticCurveTo(96, y + 14, 128, y); ctx.stroke(); }
    } else if (pattern === 'leaves') {
      ctx.fillStyle = rgbStr(c2, 0.65);
      [[28, 30, 0.4], [94, 44, -0.5], [46, 92, -0.3]].forEach(([x, y, rot]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    } else if (pattern === 'frost') {
      ctx.strokeStyle = rgbStr(c2, 0.78); ctx.lineWidth = 3;
      [[34, 34], [94, 86]].forEach(([cx, cy]) => { for (let a = 0; a < 3; a++) { const ang = (a * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * 16, cy - Math.sin(ang) * 16); ctx.lineTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16); ctx.stroke(); } });
    } else if (pattern === 'stars') {
      ctx.fillStyle = rgbStr(c3, 0.85);
      [[26, 26, 8], [94, 38, 10], [56, 78, 9], [104, 104, 7]].forEach(([sx, sy, sr]) => { ctx.beginPath(); ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35); ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35); ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35); ctx.fill(); });
    } else if (pattern === 'runes') {
      ctx.strokeStyle = rgbStr(c3, 0.85); ctx.lineWidth = 3.5;
      [[32, 42], [92, 84]].forEach(([rx, ry]) => { ctx.strokeRect(rx - 14, ry - 14, 28, 28); ctx.beginPath(); ctx.moveTo(rx, ry - 20); ctx.lineTo(rx, ry + 20); ctx.stroke(); });
    } else if (pattern === 'galaxy') {
      const neb = ctx.createRadialGradient(64, 64, 8, 64, 64, 72);
      neb.addColorStop(0, rgbStr(c3, 0.72)); neb.addColorStop(0.55, rgbStr(c1, 0.55)); neb.addColorStop(1, rgbStr(c2, 0.92));
      ctx.fillStyle = neb; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 22; i++) ctx.fillRect((i * 37) % 124, (i * 53) % 124, 2.5, 2.5);
    } else if (pattern === 'rainbow') {
      const rb = ctx.createLinearGradient(0, 0, 128, 128);
      rb.addColorStop(0, '#f472b6'); rb.addColorStop(0.35, '#facc15'); rb.addColorStop(0.7, '#38bdf8'); rb.addColorStop(1, '#c084fc');
      ctx.fillStyle = rb; ctx.fillRect(0, 0, 128, 128);
    }

    if (shiny) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      [[18, 22], [68, 16], [112, 48], [32, 84]].forEach(([x, y]) => { ctx.fillRect(x - 1, y - 5, 2, 10); ctx.fillRect(x - 5, y - 1, 10, 2); });
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  function buildExpressiveEye(T, irisHex, pupilHex, scale) {
    const s = scale || 1;
    const g = new T.Group();
    g.add(new T.Mesh(new T.BoxGeometry(0.24 * s, 0.28 * s, 0.06 * s), new T.MeshBasicMaterial({ color: 0xffffff })));
    const iris = new T.Mesh(new T.BoxGeometry(0.18 * s, 0.22 * s, 0.08 * s), new T.MeshBasicMaterial({ color: irisHex }));
    iris.position.z = 0.015 * s; g.add(iris);
    const pupil = new T.Mesh(new T.BoxGeometry(0.11 * s, 0.14 * s, 0.095 * s), new T.MeshBasicMaterial({ color: pupilHex || 0x0f172a }));
    pupil.position.z = 0.024 * s; g.add(pupil);
    const glint = new T.Mesh(new T.BoxGeometry(0.065 * s, 0.065 * s, 0.11 * s), new T.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(0.045 * s, 0.055 * s, 0.03 * s); g.add(glint);
    return g;
  }

  function buildLeg(T, mainMat, pawMat, w, h, d, px, py, pz) {
    const piv = new T.Group(); piv.position.set(px, py, pz);
    const u = new T.Mesh(new T.BoxGeometry(w, h, d), mainMat); u.position.y = -h * 0.5; u.castShadow = true; piv.add(u);
    const p = new T.Mesh(new T.BoxGeometry(w * 1.15, h * 0.28, d * 1.28), pawMat); p.position.set(0, -h, d * 0.12); piv.add(p);
    return piv;
  }

  function buildDetailedWing(T, side, span, matMain, matTrim, isFeathered) {
    const piv = new T.Group();
    const s = side < 0 ? -1 : 1;
    if (isFeathered) {
      const inner = new T.Mesh(new T.BoxGeometry(0.75 * span, 0.14, 0.62), matMain); inner.position.set(s * 0.38 * span, 0, -0.04); piv.add(inner);
      const outer = new T.Mesh(new T.BoxGeometry(0.62 * span, 0.1, 0.44), matTrim); outer.position.set(s * 0.96 * span, 0.04, -0.14); outer.rotation.y = s * -0.22; piv.add(outer);
    } else {
      const spar = new T.Mesh(new T.BoxGeometry(1.15 * span, 0.14, 0.16), matTrim); spar.position.set(s * 0.56 * span, 0.12, 0.16); piv.add(spar);
      const mem = new T.Mesh(new T.BoxGeometry(0.95 * span, 0.08, 0.68), matMain); mem.position.set(s * 0.52 * span, 0.02, -0.14); piv.add(mem);
    }
    return piv;
  }

  function attachBijuuTails(T, tailPivot, count, style, matMain, matAccent, matBelly) {
    if (!count || count <= 0) return;
    const isFlame = style === 'flame', isTentacle = style === 'tentacle', isThick = style === 'thick', isShell = style === 'shell';
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * Math.min(2.3, 0.42 * count);
      const lift = 0.25 + (1 - Math.abs(spread) / 1.4) * 0.45;
      const tGrp = new T.Group();
      const len = isThick ? 1.25 : (count >= 8 ? 1.38 : 1.15);
      const rad = isThick ? 0.34 : (isTentacle ? 0.17 : 0.22);
      const seg1 = new T.Mesh(new T.ConeGeometry(rad, len, isShell ? 4 : 6), i % 2 === 0 ? matMain : (isFlame ? matAccent : matMain));
      seg1.rotation.x = -Math.PI / 2 - lift * 0.55;
      seg1.position.set(Math.sin(spread) * 0.45, lift * 0.5, -len * 0.42);
      tGrp.add(seg1);
      if (isFlame || count === 9 || isTentacle) {
        const tip = new T.Mesh(new T.SphereGeometry(rad * 0.72, 6, 6), isFlame ? matAccent : matBelly);
        tip.position.set(Math.sin(spread) * 0.78, lift * 0.95, -len * 0.85);
        tGrp.add(tip);
      }
      tGrp.rotation.y = -spread * 0.65;
      tailPivot.add(tGrp);
    }
  }

  function disposeGroupDeep(grp) {
    if (!grp) return;
    grp.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
        else { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      }
    });
  }

  // ==================== SHARED DOMAIN CUT-IN CSS ====================
  function ensureDomainCutInCss() {
    if (document.getElementById('jujutsuDomainCss')) return;
    const st = document.createElement('style');
    st.id = 'jujutsuDomainCss';
    st.textContent = [
      '@keyframes jjkSlashIn { 0%{opacity:0;transform:scaleY(0.1) scaleX(1.25);} 18%{opacity:1;transform:scaleY(1) scaleX(1);} 82%{opacity:1;transform:scaleY(1);} 100%{opacity:0;transform:scaleY(0.15);} }',
      '@keyframes jjkFlash { 0%{opacity:0.92;} 40%{opacity:0.35;} 100%{opacity:0;} }',
      '@keyframes jjkEyePulse { 0%,100%{transform:scale(1);filter:brightness(1.1);} 50%{transform:scale(1.14);filter:brightness(1.65);} }',
      '.jjk-domain-cutin { animation: jjkSlashIn 3.4s cubic-bezier(.16,1,.3,1) forwards; }',
      '.jjk-domain-flash { animation: jjkFlash 0.65s ease-out forwards; }',
      '.jjk-eye-orb { animation: jjkEyePulse 1.05s ease-in-out infinite; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==================== 1. GOJO SATORU — UNLIMITED VOID (3D + CUT-IN + AUDIO) ====================
  function createUnlimitedVoidSkyTexture(T) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, 512, 256);

    const neb1 = ctx.createRadialGradient(140, 110, 12, 140, 110, 150);
    neb1.addColorStop(0, 'rgba(56, 189, 248, 0.55)'); neb1.addColorStop(0.5, 'rgba(79, 70, 229, 0.28)'); neb1.addColorStop(1, 'rgba(2, 3, 10, 0)');
    ctx.fillStyle = neb1; ctx.fillRect(0, 0, 512, 256);

    const neb2 = ctx.createRadialGradient(380, 140, 10, 380, 140, 165);
    neb2.addColorStop(0, 'rgba(192, 132, 252, 0.52)'); neb2.addColorStop(0.45, 'rgba(14, 165, 233, 0.25)'); neb2.addColorStop(1, 'rgba(2, 3, 10, 0)');
    ctx.fillStyle = neb2; ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 64; i++) {
      const y = (i * 19 + 7) % 256, x = (i * 53) % 512, len = 24 + (i % 5) * 26;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.65)' : (i % 3 === 1 ? 'rgba(56,189,248,0.60)' : 'rgba(192,132,252,0.50)');
      ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (i % 2 === 0 ? 4 : -4)); ctx.stroke();
    }
    for (let s = 0; s < 190; s++) {
      ctx.fillStyle = s % 5 === 0 ? '#7dd3fc' : '#ffffff';
      ctx.beginPath(); ctx.arc((s * 89 + 13) % 512, (s * 43 + 7) % 256, s % 9 === 0 ? 2.2 : 1.1, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping;
    return tex;
  }

  function playUnlimitedVoidAudio() {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    if (B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.muted) return;
    try {
      const ctx = B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.ensureContext ? B3D.Assets.Music.ensureContext() : null;
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const now = ctx.currentTime;
        const tone = (f1, f2, dur, wave, vol, d) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = wave; o.frequency.setValueAtTime(f1, now + d);
          o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), now + d + dur);
          g.gain.setValueAtTime(vol, now + d); g.gain.exponentialRampToValueAtTime(0.001, now + d + dur);
          o.connect(g); g.connect(ctx.destination); o.start(now + d); o.stop(now + d + dur + 0.04);
        };
        tone(160, 28, 1.35, 'sine', 0.24, 0.15);
        tone(110, 32, 1.15, 'sawtooth', 0.10, 0.15);
        [880, 1174, 1568, 2093, 2637].forEach((hz, idx) => tone(hz, hz * 1.02, 0.9, 'triangle', 0.075, 0.35 + idx * 0.11));
        tone(68, 42, 2.2, 'sine', 0.14, 1.2);
      }
    } catch (e) {}
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('กางอาณาเขต... พรมแดนไร้ขอบเขต!');
        u.lang = 'th-TH';
        const thV = (window.speechSynthesis.getVoices() || []).find((v) => /th/i.test(v.lang));
        if (thV) u.voice = thV;
        u.pitch = 0.85; u.rate = 0.92; u.volume = 1.0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function showUnlimitedVoidCutIn() {
    ensureDomainCutInCss();
    const host = document.getElementById('b3dViewportWrap') || document.body;
    const old = document.getElementById('jjkDomainOverlay');
    if (old) old.remove();

    const wrap = document.createElement('div');
    wrap.id = 'jjkDomainOverlay';
    wrap.className = 'absolute inset-0 z-[65] pointer-events-none overflow-hidden flex items-center justify-center';
    wrap.innerHTML = [
      '<div class="jjk-domain-flash absolute inset-0" style="background:radial-gradient(circle, #ffffff 0%, #38bdf8 45%, #020617 100%);"></div>',
      '<div class="jjk-domain-cutin relative w-full py-3.5 px-4 text-center border-y-2 border-cyan-300 shadow-2xl" style="background:linear-gradient(90deg, rgba(2,6,23,0.94) 0%, rgba(15,23,42,0.96) 35%, rgba(30,27,75,0.95) 65%, rgba(2,6,23,0.94) 100%); box-shadow: 0 0 40px rgba(56,189,248,0.75);">',
        '<div class="flex items-center justify-center gap-3 mb-1">',
          '<div class="jjk-eye-orb w-8 h-4 rounded-full border-2 border-white" style="background:radial-gradient(circle, #ffffff 0%, #38bdf8 45%, #1d4ed8 85%, #020617 100%); box-shadow:0 0 18px #38bdf8, 0 0 32px #22d3ee;"></div>',
          '<span class="text-xs sm:text-sm font-black tracking-[0.35em] text-cyan-200 uppercase">領域展開 • DOMAIN EXPANSION</span>',
          '<div class="jjk-eye-orb w-8 h-4 rounded-full border-2 border-white" style="background:radial-gradient(circle, #ffffff 0%, #38bdf8 45%, #1d4ed8 85%, #020617 100%); box-shadow:0 0 18px #38bdf8, 0 0 32px #22d3ee;"></div>',
        '</div>',
        '<div class="text-xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-300 to-purple-300 drop-shadow-[0_0_16px_rgba(56,189,248,0.95)]">♾️ กางอาณาเขต : พรมแดนไร้ขอบเขต</div>',
        '<div class="text-[11px] sm:text-xs font-extrabold tracking-[0.28em] text-indigo-200 mt-0.5">UNLIMITED VOID — INFINITY OVERLOAD</div>',
      '</div>'
    ].join('');
    host.appendChild(wrap);
    setTimeout(() => { if (wrap && wrap.parentNode) wrap.remove(); }, 3600);
  }

  function triggerUnlimitedVoid(petGroup, targetPos) {
    const T = window.THREE;
    if (!T || !petGroup || !petGroup.parent) return;
    const scene = petGroup.parent;
    const u = petGroup.userData;

    if (u._domainFx) { scene.remove(u._domainFx.group); disposeGroupDeep(u._domainFx.group); u._domainFx = null; }
    showUnlimitedVoidCutIn();
    playUnlimitedVoidAudio();
    u.domainPoseTimer = 4.3;

    const fxGrp = new T.Group();
    const origin = petGroup.position.clone();
    fxGrp.position.copy(origin);
    scene.add(fxGrp);

    const skyTex = createUnlimitedVoidSkyTexture(T);
    const domeMat = new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, transparent: true, opacity: 0.96, fog: false });
    const dome = new T.Mesh(new T.SphereGeometry(38, 24, 16), domeMat); dome.scale.setScalar(0.04); fxGrp.add(dome);

    const shellMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, wireframe: true, blending: T.AdditiveBlending });
    const shell = new T.Mesh(new T.IcosahedronGeometry(3.2, 2), shellMat); fxGrp.add(shell);

    const bhGroup = new T.Group(); bhGroup.position.set(0, 7.5, -10);
    const bhCore = new T.Mesh(new T.SphereGeometry(3.4, 20, 16), new T.MeshBasicMaterial({ color: 0x000000, fog: false }));
    const bhRim = new T.Mesh(new T.RingGeometry(3.35, 4.45, 36), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }));
    const bhGlow = new T.Mesh(new T.RingGeometry(4.2, 6.8, 36), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }));
    const accRing1 = new T.Mesh(new T.TorusGeometry(5.6, 0.16, 8, 36), new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, fog: false })); accRing1.rotation.x = 1.2;
    const accRing2 = new T.Mesh(new T.TorusGeometry(6.8, 0.12, 8, 36), new T.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, fog: false })); accRing2.rotation.x = 1.35; accRing2.rotation.y = 0.55;
    bhGroup.add(bhCore, bhRim, bhGlow, accRing1, accRing2); bhGroup.scale.setScalar(0.01); fxGrp.add(bhGroup);

    const streaks = [], streakGeo = new T.BoxGeometry(0.11, 0.11, 5.2);
    const streakMats = [0xffffff, 0x38bdf8, 0xc084fc].map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, fog: false }));
    for (let i = 0; i < 44; i++) {
      const m = new T.Mesh(streakGeo, streakMats[i % 3]);
      const angle = (i / 44) * Math.PI * 2, rad = 4.2 + (i % 7) * 2.4, y = 0.8 + (i % 9) * 1.65;
      m.position.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad); m.rotation.y = -angle;
      fxGrp.add(m); streaks.push({ mesh: m, angle, rad, y, spd: 1.6 + (i % 5) * 0.55 });
    }

    const groundRing1 = new T.Mesh(new T.RingGeometry(2.4, 3.3, 32), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: T.DoubleSide, blending: T.AdditiveBlending }));
    groundRing1.rotation.x = -Math.PI / 2; groundRing1.position.y = 0.14;
    const groundRing2 = new T.Mesh(new T.RingGeometry(5.5, 6.2, 32), new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85, side: T.DoubleSide, blending: T.AdditiveBlending }));
    groundRing2.rotation.x = -Math.PI / 2; groundRing2.position.y = 0.16;
    fxGrp.add(groundRing1, groundRing2);

    let targetCage = null;
    if (targetPos) {
      targetCage = new T.Group(); targetCage.position.copy(targetPos).sub(origin);
      const pillar = new T.Mesh(new T.CylinderGeometry(1.8, 2.4, 18, 16, 1, true), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: T.DoubleSide, blending: T.AdditiveBlending }));
      pillar.position.y = 9; targetCage.add(pillar);
      [1.2, 2.4, 3.6].forEach((ry, idx) => {
        const tr = new T.Mesh(new T.TorusGeometry(2.1 + idx * 0.25, 0.11, 8, 24), new T.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xffffff : 0xc084fc, transparent: true, opacity: 0.92, blending: T.AdditiveBlending }));
        tr.position.y = ry; tr.rotation.x = Math.PI / 2 + (idx - 1) * 0.35; targetCage.add(tr);
      });
      fxGrp.add(targetCage);
    }

    u._domainFx = { kind: 'void', scene, group: fxGrp, dome, domeMat, shell, shellMat, bhGroup, accRing1, accRing2, streaks, groundRing1, groundRing2, targetCage, age: 0, duration: 4.4 };
  }

  // ==================== 2. RYOMEN SUKUNA — MALEVOLENT SHRINE (3D + CUT-IN + AUDIO) ====================
  function createShrineSkyTexture(T) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0.0, '#090204');
    bg.addColorStop(0.45, '#3b0712');
    bg.addColorStop(0.68, '#991b1b');
    bg.addColorStop(1.0, '#1c0509');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);

    // Blood Moon Glow
    const bm = ctx.createRadialGradient(256, 98, 14, 256, 98, 72);
    bm.addColorStop(0, '#fecaca'); bm.addColorStop(0.32, '#ef4444'); bm.addColorStop(0.65, 'rgba(153,27,27,0.5)'); bm.addColorStop(1, 'rgba(9,2,4,0)');
    ctx.fillStyle = bm; ctx.beginPath(); ctx.arc(256, 98, 72, 0, Math.PI * 2); ctx.fill();

    // Floating red cursed ash embers & dark slash scratches
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#fca5a5' : '#ef4444';
      ctx.fillRect((i * 73) % 512, (i * 41) % 256, 2.2, 2.2);
    }
    ctx.strokeStyle = 'rgba(255, 80, 80, 0.45)'; ctx.lineWidth = 2;
    for (let j = 0; j < 28; j++) {
      const sx = (j * 59) % 512, sy = (j * 37) % 220;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 48, sy + (j % 2 === 0 ? 22 : -22)); ctx.stroke();
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping;
    return tex;
  }

  function playMalevolentShrineAudio() {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    if (B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.muted) return;
    try {
      const ctx = B3D.Assets && B3D.Assets.Music && B3D.Assets.Music.ensureContext ? B3D.Assets.Music.ensureContext() : null;
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const now = ctx.currentTime;
        const tone = (f1, f2, dur, wave, vol, d) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = wave; o.frequency.setValueAtTime(f1, now + d);
          o.frequency.exponentialRampToValueAtTime(Math.max(22, f2), now + d + dur);
          g.gain.setValueAtTime(vol, now + d); g.gain.exponentialRampToValueAtTime(0.001, now + d + dur);
          o.connect(g); g.connect(ctx.destination); o.start(now + d); o.stop(now + d + dur + 0.04);
        };
        // Deep Ominous Temple Bell / Gong Drop
        tone(110, 46, 1.8, 'triangle', 0.26, 0.05);
        tone(220, 92, 1.4, 'sawtooth', 0.10, 0.08);
        // Rapid Metallic Cleave/Dismantle Slash Flurry!
        for (let i = 0; i < 8; i++) {
          tone(2200 - i * 90, 260, 0.14, 'sawtooth', 0.11, 0.75 + i * 0.22);
        }
      }
    } catch (e) {}
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('กางอาณาเขต... อารามสงฆ์ซ่อนมาร!');
        u.lang = 'th-TH';
        const thV = (window.speechSynthesis.getVoices() || []).find((v) => /th/i.test(v.lang));
        if (thV) u.voice = thV;
        u.pitch = 0.62; // Deep menacing King of Curses voice!
        u.rate = 0.88;
        u.volume = 1.0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function showMalevolentShrineCutIn() {
    ensureDomainCutInCss();
    const host = document.getElementById('b3dViewportWrap') || document.body;
    const old = document.getElementById('jjkDomainOverlay');
    if (old) old.remove();

    const wrap = document.createElement('div');
    wrap.id = 'jjkDomainOverlay';
    wrap.className = 'absolute inset-0 z-[65] pointer-events-none overflow-hidden flex items-center justify-center';
    wrap.innerHTML = [
      '<div class="jjk-domain-flash absolute inset-0" style="background:radial-gradient(circle, #fecaca 0%, #dc2626 42%, #090204 100%);"></div>',
      '<div class="jjk-domain-cutin relative w-full py-3.5 px-4 text-center border-y-2 border-red-500 shadow-2xl" style="background:linear-gradient(90deg, rgba(10,2,4,0.96) 0%, rgba(69,10,10,0.96) 35%, rgba(127,29,29,0.95) 65%, rgba(10,2,4,0.96) 100%); box-shadow: 0 0 42px rgba(239,68,68,0.85);">',
        '<div class="flex items-center justify-center gap-2.5 mb-1">',
          '<div class="flex flex-col gap-0.5 items-center"><div class="jjk-eye-orb w-8 h-3.5 rounded-full border border-amber-200" style="background:radial-gradient(circle,#fef08a 0%,#ef4444 55%,#450a0a 100%);box-shadow:0 0 16px #ef4444;"></div><div class="w-5 h-2 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]"></div></div>',
          '<span class="text-xs sm:text-sm font-black tracking-[0.35em] text-red-200 uppercase">領域展開 • DOMAIN EXPANSION</span>',
          '<div class="flex flex-col gap-0.5 items-center"><div class="jjk-eye-orb w-8 h-3.5 rounded-full border border-amber-200" style="background:radial-gradient(circle,#fef08a 0%,#ef4444 55%,#450a0a 100%);box-shadow:0 0 16px #ef4444;"></div><div class="w-5 h-2 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]"></div></div>',
        '</div>',
        '<div class="text-xl sm:text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-red-400 to-rose-200 drop-shadow-[0_0_18px_rgba(239,68,68,0.95)]">⛩️ กางอาณาเขต : อารามสงฆ์ซ่อนมาร</div>',
        '<div class="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-red-200 mt-0.5">MALEVOLENT SHRINE — CLEAVE &amp; DISMANTLE</div>',
      '</div>'
    ].join('');
    host.appendChild(wrap);
    setTimeout(() => { if (wrap && wrap.parentNode) wrap.remove(); }, 3600);
  }

  function build3DMalevolentShrineTemple(T) {
    const g = new T.Group();
    const darkWood = new T.MeshPhongMaterial({ color: 0x1c1214, specular: 0xef4444, shininess: 30 });
    const crimsonRoof = new T.MeshPhongMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.45, specular: 0xfca5a5, shininess: 40 });
    const boneMat = new T.MeshPhongMaterial({ color: 0xf5f5f4, emissive: 0x7f1d1d, emissiveIntensity: 0.15 });
    const coreMat = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, blending: T.AdditiveBlending });

    // Stone Altar Base
    const base = new T.Mesh(new T.BoxGeometry(8.8, 1.2, 6.2), darkWood); base.position.y = 0.6; g.add(base);
    // 4 Towering Dark Shrine Pillars
    [[-3.2, -2.0], [3.2, -2.0], [-3.2, 2.0], [3.2, 2.0]].forEach(([px, pz]) => {
      const p = new T.Mesh(new T.CylinderGeometry(0.42, 0.52, 6.2, 8), darkWood);
      p.position.set(px, 3.8, pz); g.add(p);
    });
    // Glowing Cursed Mouth / Core Sanctuary inside Shrine
    const mouth = new T.Mesh(new T.SphereGeometry(2.0, 14, 10), coreMat);
    mouth.scale.set(1.2, 0.85, 0.9); mouth.position.set(0, 3.0, 0); g.add(mouth);

    // Tiered Curved Demon Pagoda Roofs (Lower + Upper)
    const roof1 = new T.Mesh(new T.ConeGeometry(7.2, 2.4, 4), crimsonRoof);
    roof1.rotation.y = Math.PI / 4; roof1.position.y = 7.4; g.add(roof1);
    const roof2 = new T.Mesh(new T.ConeGeometry(5.2, 2.2, 4), crimsonRoof);
    roof2.rotation.y = Math.PI / 4; roof2.position.y = 9.5; g.add(roof2);

    // Iconic Demonic Horns & Ox Skulls adorning the Shrine Roof!
    [-3.6, 3.6].forEach((hx) => {
      const horn = new T.Mesh(new T.ConeGeometry(0.45, 3.2, 6), boneMat);
      horn.position.set(hx, 8.8, 0.8); horn.rotation.z = hx > 0 ? -0.58 : 0.58; g.add(horn);
      const skull = new T.Mesh(new T.SphereGeometry(0.75, 8, 8), boneMat);
      skull.position.set(hx * 0.52, 5.2, 2.4); g.add(skull);
    });
    // Crown Skull Crest at Apex
    const topSkull = new T.Mesh(new T.SphereGeometry(0.95, 10, 8), boneMat);
    topSkull.position.set(0, 11.1, 0); g.add(topSkull);

    return g;
  }

  function triggerMalevolentShrine(petGroup, targetPos) {
    const T = window.THREE;
    if (!T || !petGroup || !petGroup.parent) return;
    const scene = petGroup.parent;
    const u = petGroup.userData;

    if (u._domainFx) { scene.remove(u._domainFx.group); disposeGroupDeep(u._domainFx.group); u._domainFx = null; }
    showMalevolentShrineCutIn();
    playMalevolentShrineAudio();
    u.domainPoseTimer = 4.3;

    const fxGrp = new T.Group();
    const origin = petGroup.position.clone();
    fxGrp.position.copy(origin);
    scene.add(fxGrp);

    // 1. Expanding Blood-Red Cursed Sky Dome
    const skyTex = createShrineSkyTexture(T);
    const domeMat = new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, transparent: true, opacity: 0.96, fog: false });
    const dome = new T.Mesh(new T.SphereGeometry(38, 22, 14), domeMat); dome.scale.setScalar(0.04); fxGrp.add(dome);

    // 2. Crimson Shockwave Barrier
    const shellMat = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.78, wireframe: true, blending: T.AdditiveBlending });
    const shell = new T.Mesh(new T.IcosahedronGeometry(3.2, 2), shellMat); fxGrp.add(shell);

    // 3. Giant 3D Malevolent Shrine Temple rising behind Sukuna!
    const shrine = build3DMalevolentShrineTemple(T);
    shrine.position.set(0, -10, -8.5);
    shrine.scale.setScalar(0.78);
    fxGrp.add(shrine);

    // 4. 48 Rapid Crimson Slash Blades (Cleave & Dismantle Rain!)
    const slashes = [];
    const slashGeo = new T.BoxGeometry(0.14, 0.14, 5.8);
    const slashMats = [0xef4444, 0xfecaca, 0xf97316].map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, fog: false }));
    for (let i = 0; i < 48; i++) {
      const m = new T.Mesh(slashGeo, slashMats[i % 3]);
      const angle = (i / 48) * Math.PI * 2;
      const rad = 2.8 + (i % 7) * 2.1;
      const y = 0.7 + (i % 8) * 1.4;
      m.position.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
      m.rotation.set((i % 5 - 2) * 0.45, angle + 0.7, (i % 3 - 1) * 0.6);
      fxGrp.add(m);
      slashes.push({ mesh: m, angle, rad, y, phase: i * 0.45, spd: 2.8 + (i % 4) * 0.7 });
    }

    // 5. Blood-Crimson Ground Water/Altar Rings
    const groundRing1 = new T.Mesh(new T.RingGeometry(2.6, 3.8, 32), new T.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.92, side: T.DoubleSide, blending: T.AdditiveBlending }));
    groundRing1.rotation.x = -Math.PI / 2; groundRing1.position.y = 0.14;
    const groundRing2 = new T.Mesh(new T.RingGeometry(6.0, 7.0, 32), new T.MeshBasicMaterial({ color: 0x090204, transparent: true, opacity: 0.82, side: T.DoubleSide }));
    groundRing2.rotation.x = -Math.PI / 2; groundRing2.position.y = 0.12;
    fxGrp.add(groundRing1, groundRing2);

    // 6. Optional Target Slash Vortex Cage (in Pet Battle Arena!)
    let targetCage = null;
    if (targetPos) {
      targetCage = new T.Group();
      targetCage.position.copy(targetPos).sub(origin);
      for (let s = 0; s < 10; s++) {
        const blade = new T.Mesh(new T.BoxGeometry(0.16, 0.16, 4.6), slashMats[s % 3]);
        blade.position.y = 1.6 + (s % 4) * 0.55;
        blade.rotation.set((s % 3 - 1) * 0.7, (s / 10) * Math.PI * 2, (s % 2 === 0 ? 0.65 : -0.65));
        targetCage.add(blade);
      }
      fxGrp.add(targetCage);
    }

    u._domainFx = { kind: 'shrine', scene, group: fxGrp, dome, domeMat, shell, shellMat, shrine, slashes, groundRing1, groundRing2, targetCage, age: 0, duration: 4.4 };
  }

  function updateActiveDomainFx(petGroup, dt) {
    const fx = petGroup && petGroup.userData && petGroup.userData._domainFx;
    if (!fx) return;
    fx.age += dt;
    const t = fx.age, dur = fx.duration;

    if (t >= dur) {
      fx.scene.remove(fx.group);
      disposeGroupDeep(fx.group);
      petGroup.userData._domainFx = null;
      return;
    }

    fx.group.position.copy(petGroup.position);
    const openP = Math.min(1, t / 0.55);
    const fadeOut = t > (dur - 0.75) ? Math.max(0, (dur - t) / 0.75) : 1.0;
    const easeOut = 1 - Math.pow(1 - openP, 3);

    fx.dome.scale.setScalar(0.04 + easeOut * 0.96);
    fx.dome.rotation.y += dt * (fx.kind === 'shrine' ? -0.25 : 0.38);
    fx.domeMat.opacity = 0.96 * fadeOut;

    fx.shell.scale.setScalar(1 + t * 5.2);
    fx.shell.rotation.y += dt * 2.5;
    fx.shellMat.opacity = Math.max(0, (1 - t / 1.1) * 0.78);

    fx.groundRing1.rotation.z += dt * 3.2;
    fx.groundRing2.rotation.z -= dt * 2.4;
    fx.groundRing1.scale.setScalar((0.5 + easeOut * 1.15) * fadeOut);
    fx.groundRing2.scale.setScalar((0.4 + easeOut * 1.25) * fadeOut);

    if (fx.kind === 'void') {
      const bhP = Math.min(1, Math.max(0, (t - 0.25) / 0.65));
      fx.bhGroup.scale.setScalar((0.01 + bhP * 1.05) * fadeOut);
      fx.accRing1.rotation.z += dt * 4.5;
      fx.accRing2.rotation.z -= dt * 3.6;
      fx.bhGroup.position.y = 7.6 + Math.sin(t * 2.2) * 0.45;
      for (let i = 0; i < fx.streaks.length; i++) {
        const s = fx.streaks[i];
        s.angle += dt * s.spd;
        s.mesh.position.set(Math.cos(s.angle) * s.rad, s.y + Math.sin(t * 4 + i) * 0.35, Math.sin(s.angle) * s.rad);
        s.mesh.rotation.y = -s.angle;
        s.mesh.scale.set(1, 1, (0.7 + openP * 0.9) * fadeOut);
      }
    } else if (fx.kind === 'shrine') {
      // Dramatic Temple Rise from Earth!
      const riseP = Math.min(1, t / 0.85);
      const riseEase = 1 - Math.pow(1 - riseP, 3);
      fx.shrine.position.y = (-10.5 + riseEase * 10.6) - (1 - fadeOut) * 6.0;
      fx.shrine.scale.setScalar(0.78 * (0.4 + 0.6 * fadeOut));
      // Rapid erratic flashing slashes across the domain!
      for (let i = 0; i < fx.slashes.length; i++) {
        const s = fx.slashes[i];
        s.angle += dt * s.spd;
        const flash = Math.sin(t * 22 + s.phase);
        s.mesh.visible = flash > -0.15;
        s.mesh.position.set(Math.cos(s.angle) * s.rad, s.y + Math.sin(t * 9 + i) * 0.5, Math.sin(s.angle) * s.rad);
        s.mesh.scale.set(1, 1, (0.5 + Math.abs(flash) * 1.2) * fadeOut);
      }
    }

    if (fx.targetCage) {
      fx.targetCage.rotation.y += dt * (fx.kind === 'shrine' ? 12.0 : 5.5);
      fx.targetCage.scale.setScalar(fadeOut);
    }
  }

  // ==================== SHARED QUICK DOMAIN BUTTON IN BLOX PLAZA (GOJO & SUKUNA) ====================
  let activeDomainPetRef = null;
  function syncDomainQuickButton(petGroup) {
    const wrap = document.getElementById('b3dViewportWrap');
    if (!wrap) return;
    let btn = document.getElementById('b3dGojoDomainBtn');
    const sid = petGroup && petGroup.userData ? petGroup.userData.speciesId : '';
    const isGojo = sid === 'gojo_satoru';
    const isSukuna = sid === 'sukuna_king';
    const inCtr = Boolean(B3D.ZoneManager && B3D.ZoneManager.currentZoneId === 'ctr');
    const battleHud = document.getElementById('b3dPetBattleHud');
    const inBattle = Boolean(battleHud && !battleHud.classList.contains('hidden'));

    if ((isGojo || isSukuna) && !inCtr && !inBattle) {
      activeDomainPetRef = petGroup;
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'b3dGojoDomainBtn';
        btn.type = 'button';
        btn.className = 'kid-bouncy-btn absolute bottom-[52px] left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full font-black text-xs text-white border-2';
        wrap.appendChild(btn);
      }
      if (isGojo) {
        btn.style.background = 'linear-gradient(90deg, #0f172a 0%, #1d4ed8 45%, #7e22ce 100%)';
        btn.style.borderColor = '#67e8f9';
        btn.style.boxShadow = '0 0 18px rgba(56,189,248,0.85)';
        btn.textContent = '♾️ กางอาณาเขต : พรมแดนไร้ขอบเขต!';
        btn.onclick = () => { if (activeDomainPetRef && activeDomainPetRef.parent) triggerUnlimitedVoid(activeDomainPetRef, null); };
      } else {
        btn.style.background = 'linear-gradient(90deg, #090204 0%, #991b1b 48%, #dc2626 100%)';
        btn.style.borderColor = '#fca5a5';
        btn.style.boxShadow = '0 0 20px rgba(239,68,68,0.9)';
        btn.textContent = '⛩️ กางอาณาเขต : อารามสงฆ์ซ่อนมาร!';
        btn.onclick = () => { if (activeDomainPetRef && activeDomainPetRef.parent) triggerMalevolentShrine(activeDomainPetRef, null); };
      }
      btn.classList.remove('hidden');
    } else if (btn) {
      btn.classList.add('hidden');
    }
  }

  // ==================== BUILD ULTRA-DETAILED ANIME GOJO SATORU 3D ====================
  function buildGojoSatoru3D(T, rig, headPivot, legs, stage, isShiny) {
    const uniformMat = new T.MeshPhongMaterial({ color: 0x16213e, specular: 0x38bdf8, shininess: 42 });
    const trimMat    = new T.MeshPhongMaterial({ color: 0x0f172a, specular: 0x64748b, shininess: 55 });
    const bootMat    = new T.MeshPhongMaterial({ color: 0x111827, specular: 0x475569, shininess: 60 });
    const skinMat    = new T.MeshPhongMaterial({ color: 0xffe4cc, specular: 0xffffff, shininess: 22 });
    const hairMat    = new T.MeshPhongMaterial({ color: 0xf8fafc, emissive: 0xbae6fd, emissiveIntensity: 0.26, specular: 0xffffff, shininess: 95 });
    const blindMat   = new T.MeshPhongMaterial({ color: 0x0b0f19, specular: 0x334155, shininess: 35 });
    const goldBtnMat = new T.MeshPhongMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, specular: 0xffffff, shininess: 120 });
    const eyeGlowMat = new T.MeshBasicMaterial({ color: 0x38bdf8 });
    const eyeWhiteMat= new T.MeshBasicMaterial({ color: 0xffffff });
    const eyeDeepMat = new T.MeshBasicMaterial({ color: 0x0369a1 });
    const blueCursedMat = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });

    function buildAnimeLeg(lx) {
      const piv = new T.Group(); piv.position.set(lx, 1.02, 0);
      const thigh = new T.Mesh(new T.CylinderGeometry(0.135, 0.115, 0.48, 10), uniformMat); thigh.position.y = -0.24; piv.add(thigh);
      const knee = new T.Mesh(new T.SphereGeometry(0.115, 8, 8), uniformMat); knee.position.y = -0.48; piv.add(knee);
      const calf = new T.Mesh(new T.CylinderGeometry(0.112, 0.095, 0.44, 10), uniformMat); calf.position.y = -0.70; piv.add(calf);
      const boot = new T.Mesh(new T.BoxGeometry(0.21, 0.14, 0.34), bootMat); boot.position.set(0, -0.95, 0.06); piv.add(boot);
      return piv;
    }
    const legL = buildAnimeLeg(-0.17), legR = buildAnimeLeg(0.17);
    rig.add(legL, legR); legs.push(legL, legR);

    const waist = new T.Mesh(new T.CylinderGeometry(0.28, 0.25, 0.30, 12), uniformMat); waist.position.y = 1.15; rig.add(waist);
    const chest = new T.Mesh(new T.CylinderGeometry(0.35, 0.28, 0.56, 12), uniformMat); chest.scale.set(1.12, 1, 0.72); chest.position.y = 1.54; chest.castShadow = true; rig.add(chest);
    [-0.38, 0.38].forEach((sx) => { const sh = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), uniformMat); sh.position.set(sx, 1.74, 0); rig.add(sh); });

    const coatTails = new T.Group(); coatTails.position.y = 1.08;
    const backCoat = new T.Mesh(new T.BoxGeometry(0.60, 0.54, 0.08), uniformMat); backCoat.position.set(0, -0.22, -0.22); backCoat.rotation.x = 0.14; coatTails.add(backCoat);
    [-0.31, 0.31].forEach((cx) => { const sc = new T.Mesh(new T.BoxGeometry(0.08, 0.48, 0.38), uniformMat); sc.position.set(cx, -0.20, -0.02); sc.rotation.z = cx > 0 ? 0.12 : -0.12; coatTails.add(sc); });
    const belt = new T.Mesh(new T.CylinderGeometry(0.285, 0.285, 0.08, 12), trimMat); belt.scale.set(1.08, 1, 0.78); belt.position.y = 0.04; coatTails.add(belt);
    rig.add(coatTails);

    const collar = new T.Mesh(new T.CylinderGeometry(0.22, 0.24, 0.26, 12), uniformMat); collar.position.y = 1.88; rig.add(collar);
    const goldBtn = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.04, 10), goldBtnMat); goldBtn.rotation.x = Math.PI / 2; goldBtn.position.set(0.11, 1.84, 0.22); rig.add(goldBtn);
    if (stage >= 2 || isShiny) {
      const cTrim = new T.Mesh(new T.TorusGeometry(0.225, 0.018, 6, 18), new T.MeshBasicMaterial({ color: 0x38bdf8 })); cTrim.rotation.x = Math.PI / 2; cTrim.position.y = 1.99; rig.add(cTrim);
    }

    const armL = new T.Group(); armL.position.set(-0.42, 1.72, 0);
    const uArmL = new T.Mesh(new T.CylinderGeometry(0.105, 0.092, 0.42, 8), uniformMat); uArmL.position.y = -0.20; armL.add(uArmL);
    const fArmL = new T.Mesh(new T.CylinderGeometry(0.09, 0.078, 0.38, 8), uniformMat); fArmL.position.set(-0.04, -0.54, 0.12); fArmL.rotation.x = -0.55; armL.add(fArmL);
    const handL = new T.Mesh(new T.SphereGeometry(0.085, 8, 8), skinMat); handL.position.set(-0.05, -0.68, 0.24); armL.add(handL);
    const palmBlueOrb = new T.Mesh(new T.SphereGeometry(0.14, 10, 10), blueCursedMat); palmBlueOrb.position.set(-0.05, -0.66, 0.42); armL.add(palmBlueOrb);
    armL.rotation.z = -0.14; rig.add(armL);

    const armR = new T.Group(); armR.position.set(0.42, 1.72, 0);
    const uArmR = new T.Mesh(new T.CylinderGeometry(0.105, 0.092, 0.38, 8), uniformMat); uArmR.position.set(0.04, -0.14, 0.16); uArmR.rotation.x = -0.82; armR.add(uArmR);
    const fArmR = new T.Mesh(new T.CylinderGeometry(0.09, 0.075, 0.40, 8), uniformMat); fArmR.position.set(-0.05, 0.08, 0.34); fArmR.rotation.x = -0.22; fArmR.rotation.z = 0.28; armR.add(fArmR);
    const palmR = new T.Mesh(new T.SphereGeometry(0.085, 8, 8), skinMat); palmR.position.set(-0.11, 0.28, 0.39); armR.add(palmR);
    const f1 = new T.Mesh(new T.CylinderGeometry(0.024, 0.026, 0.20, 6), skinMat); f1.position.set(-0.12, 0.41, 0.40); f1.rotation.z = -0.08; armR.add(f1);
    const f2 = new T.Mesh(new T.CylinderGeometry(0.022, 0.024, 0.19, 6), skinMat); f2.position.set(-0.09, 0.40, 0.42); f2.rotation.z = 0.24; armR.add(f2);
    const fingerHalo = new T.Mesh(new T.TorusGeometry(0.18, 0.022, 6, 18), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
    fingerHalo.position.set(-0.11, 0.42, 0.41); armR.add(fingerHalo); rig.add(armR);

    const neck = new T.Mesh(new T.CylinderGeometry(0.11, 0.12, 0.22, 10), skinMat); neck.position.y = 1.98; rig.add(neck);
    headPivot.position.set(0, 2.26, 0.02);
    const skull = new T.Mesh(new T.SphereGeometry(0.32, 16, 14), skinMat); skull.scale.set(0.92, 1.05, 0.94); headPivot.add(skull);
    const smirk = new T.Mesh(new T.TorusGeometry(0.075, 0.012, 5, 10, Math.PI * 0.65), new T.MeshBasicMaterial({ color: 0x9a3412 })); smirk.rotation.z = Math.PI + 0.35; smirk.position.set(0.02, -0.12, 0.285); headPivot.add(smirk);

    const blindBand = new T.Mesh(new T.CylinderGeometry(0.318, 0.312, 0.19, 18), blindMat); blindBand.scale.set(0.93, 1, 0.96); blindBand.position.y = 0.06;
    if (stage >= 2) blindBand.rotation.z = 0.12; headPivot.add(blindBand);
    const knot = new T.Mesh(new T.SphereGeometry(0.075, 8, 8), blindMat); knot.position.set(0, 0.06, -0.31); headPivot.add(knot);
    [-0.07, 0.07].forEach((rx) => { const rib = new T.Mesh(new T.BoxGeometry(0.055, 0.28, 0.025), blindMat); rib.position.set(rx, -0.08, -0.34); rib.rotation.x = 0.28; rib.rotation.z = rx * 2.2; headPivot.add(rib); });

    [-0.115, 0.115].forEach((ex, idx) => {
      const isRevealed = stage >= 2 || idx === 1;
      const eyeGrp = new T.Group(); eyeGrp.position.set(ex, isRevealed && stage >= 2 ? 0.02 : 0.055, 0.295);
      const sc = new T.Mesh(new T.SphereGeometry(0.058, 10, 8), eyeWhiteMat); sc.scale.set(1.25, 0.72, 0.4); eyeGrp.add(sc);
      const ir = new T.Mesh(new T.SphereGeometry(0.044, 10, 8), eyeGlowMat); ir.scale.set(1.1, 0.85, 0.5); ir.position.z = 0.014; eyeGrp.add(ir);
      const pu = new T.Mesh(new T.SphereGeometry(0.022, 8, 8), eyeDeepMat); pu.position.z = 0.028; eyeGrp.add(pu);
      const gl = new T.Mesh(new T.SphereGeometry(0.015, 6, 6), eyeWhiteMat); gl.position.set(0.015, 0.014, 0.036); eyeGrp.add(gl);
      headPivot.add(eyeGrp);
    });

    const hairCap = new T.Mesh(new T.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat); hairCap.scale.set(0.96, 0.96, 1.0); hairCap.position.set(0, 0.09, -0.02); headPivot.add(hairCap);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, spk = new T.Mesh(new T.ConeGeometry(0.115, i % 2 === 0 ? 0.44 : 0.34, 5), hairMat);
      spk.position.set(Math.cos(a) * 0.20, 0.32 + (i % 3) * 0.05, Math.sin(a) * 0.19 - 0.03); spk.rotation.set(Math.sin(a) * 0.55 - 0.22, 0, -Math.cos(a) * 0.55); headPivot.add(spk);
    }
    [[0, 0.48, 0.04, -0.25, 0], [-0.12, 0.45, 0.08, -0.12, 0.32], [0.12, 0.45, 0.08, -0.12, -0.32], [-0.08, 0.46, -0.10, -0.45, 0.20], [0.08, 0.46, -0.10, -0.45, -0.20], [0, 0.44, -0.18, -0.62, 0]]
      .forEach(([hx, hy, hz, rx, rz]) => { const spk = new T.Mesh(new T.ConeGeometry(0.12, 0.46, 5), hairMat); spk.position.set(hx, hy, hz); spk.rotation.set(rx, 0, rz); headPivot.add(spk); });
    for (let b = 0; b < 6; b++) {
      const ang = Math.PI * 0.65 + (b / 5) * Math.PI * 1.7, lock = new T.Mesh(new T.ConeGeometry(0.105, 0.34, 5), hairMat);
      lock.position.set(Math.cos(ang) * 0.27, 0.10, Math.sin(ang) * 0.26); lock.rotation.set(Math.sin(ang) * 0.85, 0, -Math.cos(ang) * 0.85); headPivot.add(lock);
    }
    rig.add(headPivot);

    const infinityShell = new T.Mesh(new T.IcosahedronGeometry(1.18, 1), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, wireframe: true, blending: T.AdditiveBlending }));
    infinityShell.position.y = 1.48; rig.add(infinityShell);

    const makeCursedOrb = (coreHex, haloHex) => {
      const og = new T.Group();
      og.add(new T.Mesh(new T.SphereGeometry(0.20, 12, 10), new T.MeshBasicMaterial({ color: 0xffffff })));
      og.add(new T.Mesh(new T.SphereGeometry(0.29, 12, 10), new T.MeshBasicMaterial({ color: coreHex, transparent: true, opacity: 0.78, blending: T.AdditiveBlending })));
      const ring = new T.Mesh(new T.TorusGeometry(0.36, 0.032, 6, 18), new T.MeshBasicMaterial({ color: haloHex, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
      ring.rotation.x = Math.PI / 2; og.add(ring); return og;
    };
    const orbBlue = makeCursedOrb(0x22d3ee, 0x38bdf8), orbRed = makeCursedOrb(0xef4444, 0xf43f5e);
    const orbPurp = stage >= 3 ? makeCursedOrb(0xa855f7, 0xe879f9) : null;

    const wisps = [], wispGeo = new T.OctahedronGeometry(0.075, 0);
    const wispMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, blending: T.AdditiveBlending });
    for (let w = 0; w < 6; w++) { const m = new T.Mesh(wispGeo, wispMat); rig.add(m); wisps.push({ mesh: m, phase: (w / 6) * Math.PI * 2, rad: 0.62 + (w % 3) * 0.18 }); }

    return { armL, armR, coatTails, fingerHalo, palmBlueOrb, infinityShell, orbBlue, orbRed, orbPurp, wisps };
  }

  // ==================== BUILD ULTRA-DETAILED ANIME RYOMEN SUKUNA 3D ====================
  function buildSukunaKing3D(T, rig, headPivot, legs, stage, isShiny) {
    const kimonoMat  = new T.MeshPhongMaterial({ color: 0xf1ebe4, specular: 0xfca5a5, shininess: 28 }); // Iconic off-white Kimono
    const collarMat  = new T.MeshPhongMaterial({ color: 0x111116, specular: 0x475569, shininess: 40 }); // Black Kimono lapel
    const obiMat     = new T.MeshPhongMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.35, specular: 0xef4444, shininess: 45 }); // Crimson Obi Sash
    const hakamaMat  = new T.MeshPhongMaterial({ color: 0x18181b, specular: 0x3f3f46, shininess: 35 }); // Dark Hakama
    const skinMat    = new T.MeshPhongMaterial({ color: 0xfad7bc, specular: 0xffffff, shininess: 24 });
    const tattooMat  = new T.MeshBasicMaterial({ color: 0x09090b });
    const hairMat    = new T.MeshPhongMaterial({ color: 0xf48fb1, emissive: 0xbe185d, emissiveIntensity: 0.22, specular: 0xfce7f3, shininess: 75 }); // Iconic Salmon-Pink Hair
    const eyeRedMat  = new T.MeshBasicMaterial({ color: 0xff1e2d });
    const eyeGlowMat = new T.MeshBasicMaterial({ color: 0xfef08a });
    const slashMat   = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, blending: T.AdditiveBlending });

    // 1. Hakama Legs & Traditional Sandals
    function buildSukunaLeg(lx) {
      const piv = new T.Group(); piv.position.set(lx, 1.02, 0);
      const upper = new T.Mesh(new T.CylinderGeometry(0.17, 0.145, 0.56, 10), hakamaMat); upper.position.y = -0.28; piv.add(upper);
      const wrap = new T.Mesh(new T.CylinderGeometry(0.115, 0.10, 0.36, 10), kimonoMat); wrap.position.y = -0.72; piv.add(wrap);
      const sandal = new T.Mesh(new T.BoxGeometry(0.22, 0.11, 0.35), collarMat); sandal.position.set(0, -0.96, 0.06); piv.add(sandal);
      return piv;
    }
    const legL = buildSukunaLeg(-0.18), legR = buildSukunaLeg(0.18);
    rig.add(legL, legR); legs.push(legL, legR);

    // 2. Sculpted Muscular Torso + White Open Kimono + Black Lapels + Crimson Obi Sash + Chest Tattoos
    const waist = new T.Mesh(new T.CylinderGeometry(0.29, 0.27, 0.30, 12), obiMat); waist.position.y = 1.14; rig.add(waist);
    // Flowing Crimson Obi Tails & White Kimono Skirt
    const coatTails = new T.Group(); coatTails.position.y = 1.06;
    const backSkirt = new T.Mesh(new T.BoxGeometry(0.66, 0.56, 0.10), kimonoMat); backSkirt.position.set(0, -0.22, -0.24); backSkirt.rotation.x = 0.15; coatTails.add(backSkirt);
    [-0.33, 0.33].forEach((sx) => { const sideSk = new T.Mesh(new T.BoxGeometry(0.09, 0.50, 0.42), kimonoMat); sideSk.position.set(sx, -0.20, -0.02); sideSk.rotation.z = sx > 0 ? 0.14 : -0.14; coatTails.add(sideSk); });
    const sashKnot = new T.Mesh(new T.BoxGeometry(0.32, 0.18, 0.14), obiMat); sashKnot.position.set(0, 0.04, 0.24); coatTails.add(sashKnot);
    rig.add(coatTails);

    // Muscular Chest (partially open V-neck showing iconic Sukuna chest tattoos!)
    const chestCore = new T.Mesh(new T.CylinderGeometry(0.37, 0.30, 0.58, 12), skinMat);
    chestCore.scale.set(1.16, 1, 0.74); chestCore.position.y = 1.56; chestCore.castShadow = true; rig.add(chestCore);

    // White Kimono Left/Right Panels + Black Crossed Collar Trim
    const backKimono = new T.Mesh(new T.BoxGeometry(0.76, 0.62, 0.26), kimonoMat); backKimono.position.set(0, 1.56, -0.15); rig.add(backKimono);
    [-0.26, 0.26].forEach((kx) => {
      const panel = new T.Mesh(new T.BoxGeometry(0.32, 0.62, 0.28), kimonoMat); panel.position.set(kx, 1.56, 0.10); rig.add(panel);
      const lapel = new T.Mesh(new T.BoxGeometry(0.09, 0.66, 0.12), collarMat);
      lapel.position.set(kx * 0.48, 1.54, 0.24); lapel.rotation.z = kx > 0 ? -0.32 : 0.32; rig.add(lapel);
    });
    // Iconic Black Chest & Collarbone Tattoos
    [-0.14, 0.14].forEach((tx) => {
      const tLine = new T.Mesh(new T.BoxGeometry(0.14, 0.045, 0.05), tattooMat);
      tLine.position.set(tx, 1.72, 0.25); tLine.rotation.z = tx > 0 ? 0.25 : -0.25; rig.add(tLine);
    });
    const absTat = new T.Mesh(new T.BoxGeometry(0.18, 0.04, 0.05), tattooMat); absTat.position.set(0, 1.48, 0.27); rig.add(absTat);

    // 3. Muscular Tattooed Arms in Iconic Malevolent Shrine Hand Sign (Enmaten Mudra)
    function buildTattooedArm(side, yPos, isUpperHeian) {
      const arm = new T.Group();
      arm.position.set(side * 0.46, yPos, 0);
      // Wide Kimono Sleeve Shoulder (for upper arms)
      if (!isUpperHeian) {
        const sleeve = new T.Mesh(new T.CylinderGeometry(0.17, 0.22, 0.36, 8), kimonoMat);
        sleeve.position.set(side * 0.04, -0.10, 0.06); sleeve.rotation.z = side * -0.25; arm.add(sleeve);
      }
      const bicep = new T.Mesh(new T.CylinderGeometry(0.115, 0.10, 0.38, 8), skinMat);
      bicep.position.set(side * 0.05, -0.18, 0.14); bicep.rotation.x = -0.75; arm.add(bicep);
      // Black Double Band Arm Tattoos!
      [0.02, -0.16].forEach((ty) => {
        const band = new T.Mesh(new T.TorusGeometry(0.108, 0.018, 5, 12), tattooMat);
        band.position.set(side * 0.05, ty - 0.12, 0.14); band.rotation.x = Math.PI / 2 - 0.75; arm.add(band);
      });
      const forearm = new T.Mesh(new T.CylinderGeometry(0.095, 0.08, 0.42, 8), skinMat);
      forearm.position.set(side * -0.16, -0.24, 0.38); forearm.rotation.x = -0.35; forearm.rotation.z = side * 0.65; arm.add(forearm);
      const wristBand = new T.Mesh(new T.TorusGeometry(0.088, 0.018, 5, 12), tattooMat);
      wristBand.position.set(side * -0.26, -0.22, 0.45); arm.add(wristBand);
      const hand = new T.Mesh(new T.SphereGeometry(0.085, 8, 8), skinMat);
      hand.position.set(side * -0.34, -0.20, 0.48); arm.add(hand);
      return arm;
    }

    const armL = buildTattooedArm(-1, 1.72, false);
    const armR = buildTattooedArm(1, 1.72, false);
    rig.add(armL, armR);

    // Glowing Crimson Shrine Mudra Seal right between his clasped hands!
    const mudraSeal = new T.Mesh(new T.TorusGeometry(0.24, 0.028, 6, 18), slashMat);
    mudraSeal.position.set(0, 1.54, 0.54);
    rig.add(mudraSeal);

    // Stage 3+ HEIAN ERA TRUE FORM: Extra Pair of Muscular Tattooed Arms holding Blazing Crimson Energy!
    let extraArms = null;
    if (stage >= 3 || isShiny) {
      extraArms = new T.Group();
      const exL = buildTattooedArm(-1, 1.38, true); exL.rotation.z = -0.38; exL.rotation.x = -0.25;
      const exR = buildTattooedArm(1, 1.38, true); exR.rotation.z = 0.38; exR.rotation.x = -0.25;
      extraArms.add(exL, exR);
      rig.add(extraArms);
    }

    // 4. Sculpted King of Curses Head: 4 Glowing Crimson Eyes, Iconic Facial Markings & Swept Salmon-Pink Hair!
    const neck = new T.Mesh(new T.CylinderGeometry(0.12, 0.13, 0.22, 10), skinMat); neck.position.y = 1.98; rig.add(neck);
    headPivot.position.set(0, 2.27, 0.02);
    const skull = new T.Mesh(new T.SphereGeometry(0.32, 16, 14), skinMat); skull.scale.set(0.93, 1.05, 0.94); headPivot.add(skull);

    // Wicked Confident King Grin
    const grin = new T.Mesh(new T.TorusGeometry(0.095, 0.014, 5, 10, Math.PI * 0.72), new T.MeshBasicMaterial({ color: 0x450a0a }));
    grin.rotation.z = Math.PI + 0.38; grin.position.set(0, -0.13, 0.285); headPivot.add(grin);

    // Signature Sukuna Black Face Tattoos (Forehead Marks, Nose Bridge Line, Cheek Stripes!)
    const noseMark = new T.Mesh(new T.BoxGeometry(0.24, 0.032, 0.04), tattooMat); noseMark.position.set(0, 0.03, 0.295); headPivot.add(noseMark);
    const fhMark1 = new T.Mesh(new T.BoxGeometry(0.045, 0.15, 0.04), tattooMat); fhMark1.position.set(0, 0.18, 0.28); headPivot.add(fhMark1);
    [-0.14, 0.14].forEach((fx) => {
      const fSide = new T.Mesh(new T.BoxGeometry(0.08, 0.032, 0.04), tattooMat); fSide.position.set(fx, 0.17, 0.265); fSide.rotation.z = fx > 0 ? 0.35 : -0.35; headPivot.add(fSide);
      const cheek = new T.Mesh(new T.BoxGeometry(0.11, 0.030, 0.04), tattooMat); cheek.position.set(fx * 1.45, -0.07, 0.24); cheek.rotation.z = fx > 0 ? -0.4 : 0.4; headPivot.add(cheek);
    });

    // 4 Glowing Crimson Eyes (2 main fierce eyes + 2 lower secondary eyes!)
    [-0.115, 0.115].forEach((ex) => {
      const mainEye = new T.Group(); mainEye.position.set(ex, 0.065, 0.292);
      const eBg = new T.Mesh(new T.BoxGeometry(0.11, 0.045, 0.03), eyeRedMat); mainEye.add(eBg);
      const ePt = new T.Mesh(new T.BoxGeometry(0.04, 0.035, 0.04), eyeGlowMat); ePt.position.z = 0.008; mainEye.add(ePt);
      headPivot.add(mainEye);

      // Iconic lower second pair of Sukuna eyes!
      const subEye = new T.Mesh(new T.BoxGeometry(0.075, 0.028, 0.03), eyeRedMat);
      subEye.position.set(ex * 1.05, -0.005, 0.295); subEye.rotation.z = ex > 0 ? 0.15 : -0.15;
      headPivot.add(subEye);
    });

    // 20-Strand Swept-Back Spiky Salmon-Pink Hair (with dark undercut at nape)
    const hairCap = new T.Mesh(new T.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairCap.scale.set(0.96, 0.96, 1.02); hairCap.position.set(0, 0.09, -0.03); headPivot.add(hairCap);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spk = new T.Mesh(new T.ConeGeometry(0.11, i % 2 === 0 ? 0.42 : 0.34, 5), hairMat);
      spk.position.set(Math.cos(a) * 0.21, 0.30 + (i % 3) * 0.04, Math.sin(a) * 0.19 - 0.06);
      spk.rotation.set(Math.sin(a) * 0.45 - 0.48, 0, -Math.cos(a) * 0.48); // Swept fiercely backward!
      headPivot.add(spk);
    }
    [[0, 0.45, -0.04, -0.52, 0], [-0.13, 0.43, 0.02, -0.40, 0.28], [0.13, 0.43, 0.02, -0.40, -0.28], [-0.10, 0.40, -0.16, -0.72, 0.18], [0.10, 0.40, -0.16, -0.72, -0.18], [0, 0.38, -0.22, -0.82, 0]]
      .forEach(([hx, hy, hz, rx, rz]) => {
        const spk = new T.Mesh(new T.ConeGeometry(0.115, 0.44, 5), hairMat);
        spk.position.set(hx, hy, hz); spk.rotation.set(rx, 0, rz); headPivot.add(spk);
      });
    rig.add(headPivot);

    // 5. Orbiting Crimson Dismantle Slash Arcs + Blazing Fuga Divine Flame Orb + Rising Blood Embers!
    const slashBlade1 = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 5, 16, Math.PI * 1.15), slashMat);
    const slashBlade2 = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 5, 16, Math.PI * 1.15), new T.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.9, blending: T.AdditiveBlending }));
    const fugaOrb = new T.Group();
    fugaOrb.add(new T.Mesh(new T.SphereGeometry(0.18, 10, 8), new T.MeshBasicMaterial({ color: 0xfef08a })));
    fugaOrb.add(new T.Mesh(new T.SphereGeometry(0.28, 10, 8), new T.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78, blending: T.AdditiveBlending })));

    const embers = [], emberGeo = new T.OctahedronGeometry(0.08, 0);
    const emberMat = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.88, blending: T.AdditiveBlending });
    for (let e = 0; e < 6; e++) {
      const m = new T.Mesh(emberGeo, emberMat);
      rig.add(m);
      embers.push({ mesh: m, phase: (e / 6) * Math.PI * 2, rad: 0.65 + (e % 3) * 0.18 });
    }

    return { armL, armR, coatTails, mudraSeal, extraArms, slashBlade1, slashBlade2, fugaOrb, embers };
  }

  function normalizePetInput(petOrId, legacyHex) {
    const D = B3D.Pets && B3D.Pets.Data;
    if (!D) return null;
    if (petOrId && typeof petOrId === 'object') {
      const sp = D.SPECIES[petOrId.speciesId] || D.SPECIES.dragon;
      return {
        species: sp, stage: Number(petOrId.stage) || 1, branchId: petOrId.branchId || null,
        rarity: petOrId.rarity || sp.rarity, level: Number(petOrId.level) || 1,
        nickname: petOrId.nickname || sp.name,
        appearance: Object.assign({ primaryColor: sp.colors.primary, secondaryColor: sp.colors.secondary, accentColor: sp.colors.accent, pattern: sp.pattern, shiny: false }, petOrId.appearance || {})
      };
    }
    const sp = D.SPECIES[petOrId] || D.SPECIES.dragon;
    return {
      species: sp, stage: 1, branchId: null, rarity: sp.rarity, level: 1, nickname: sp.name,
      appearance: { primaryColor: legacyHex || sp.colors.primary, secondaryColor: sp.colors.secondary, accentColor: sp.colors.accent, pattern: sp.pattern, shiny: false }
    };
  }

  function buildAdvancedPet3D(petOrId, legacyHex) {
    const T = window.THREE;
    const D = B3D.Pets && B3D.Pets.Data;
    const info = normalizePetInput(petOrId, legacyHex);
    if (!info || !D) return new T.Group();

    const sp = info.species, app = info.appearance;
    const stSpec = D.getStageSpec(sp.id, info.stage, info.branchId);
    const elem = D.ELEMENTS[sp.element] || D.ELEMENTS.fire;
    const rar = D.RARITIES[info.rarity] || D.RARITIES.common;
    const arch = sp.bodyArchetype || 'dragon';

    const root = new T.Group();
    const rig = new T.Group();
    root.add(rig);

    const patternTex = createPetPatternTexture(app.pattern, app.primaryColor, app.secondaryColor, app.accentColor, app.shiny);
    const matBody = new T.MeshStandardMaterial({ map: patternTex, color: 0xffffff, roughness: arch === 'kaiju' ? 0.65 : 0.35, metalness: info.stage >= 3 || app.shiny ? 0.3 : 0.1 });
    const matBelly = new T.MeshStandardMaterial({ color: app.secondaryColor, roughness: 0.45 });
    const matAccent = new T.MeshStandardMaterial({ color: app.accentColor, emissive: arch === 'kaiju' ? 0x38bdf8 : elem.hex, emissiveIntensity: arch === 'kaiju' ? 0.95 : (info.stage >= 2 ? 0.3 : 0.12), roughness: 0.25 });
    const matGold = new T.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.78, roughness: 0.18 });
    const matArmor = new T.MeshStandardMaterial({ color: info.branchId === 'scholar' ? 0xf8fafc : 0x1e293b, metalness: 0.72, roughness: 0.22 });

    const legs = [];
    const headPivot = new T.Group();
    const tailPivot = new T.Group();
    let wingL = null, wingR = null;
    let gojoParts = null;
    let sukunaParts = null;
    const customOrbitColors = [];

    if (arch === 'sorcerer') {
      gojoParts = buildGojoSatoru3D(T, rig, headPivot, legs, info.stage, app.shiny);
      root.add(gojoParts.orbBlue, gojoParts.orbRed);
      if (gojoParts.orbPurp) root.add(gojoParts.orbPurp);
    } else if (arch === 'curse_king') {
      sukunaParts = buildSukunaKing3D(T, rig, headPivot, legs, info.stage, app.shiny);
      root.add(sukunaParts.slashBlade1, sukunaParts.slashBlade2, sukunaParts.fugaOrb);
    } else if (arch === 'kaiju') {
      const skinDark = new T.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.78, metalness: 0.15 });
      const finBlue = new T.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.95, roughness: 0.18 });
      const mouthGlow = new T.MeshBasicMaterial({ color: 0x7dd3fc });
      const torso = new T.Mesh(new T.BoxGeometry(1.42, 1.75, 1.25), skinDark); torso.position.set(0, 1.48, 0); torso.rotation.x = 0.16; torso.castShadow = true; rig.add(torso);
      const chest = new T.Mesh(new T.BoxGeometry(1.05, 1.35, 0.34), new T.MeshStandardMaterial({ color: 0x374151, roughness: 0.7 })); chest.position.set(0, 1.4, 0.62); rig.add(chest);
      headPivot.position.set(0, 2.55, 0.45);
      const skull = new T.Mesh(new T.BoxGeometry(0.96, 0.76, 1.15), skinDark); skull.castShadow = true; headPivot.add(skull);
      const jaw = new T.Mesh(new T.BoxGeometry(0.84, 0.28, 0.96), skinDark); jaw.position.set(0, -0.4, 0.16); headPivot.add(jaw);
      const throat = new T.Mesh(new T.BoxGeometry(0.54, 0.16, 0.62), mouthGlow); throat.position.set(0, -0.22, 0.35); headPivot.add(throat);
      [-0.36, 0.36].forEach((ex) => { const eye = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.1), mouthGlow); eye.position.set(ex, 0.14, 0.56); headPivot.add(eye); });
      rig.add(headPivot);
      for (let i = 0; i < 6; i++) {
        const h = i === 2 || i === 3 ? 1.05 : (0.68 + (i % 2) * 0.15);
        const fin = new T.Mesh(new T.ConeGeometry(0.28, h, 4), finBlue); fin.position.set(0, 2.38 - i * 0.26, -0.58 - i * 0.28); fin.rotation.x = -0.65; rig.add(fin);
      }
      tailPivot.position.set(0, 0.85, -0.78);
      for (let t = 0; t < 3; t++) {
        const s = 0.62 - t * 0.16;
        const seg = new T.Mesh(new T.BoxGeometry(s * 1.15, s, 0.85), skinDark); seg.position.set(0, -t * 0.12, -0.4 - t * 0.72); tailPivot.add(seg);
        const tf = new T.Mesh(new T.ConeGeometry(0.18, 0.45, 4), finBlue); tf.position.set(0, s * 0.65 - t * 0.12, -0.4 - t * 0.72); tailPivot.add(tf);
      }
      rig.add(tailPivot);
      [[-0.58, 0.72, 0], [0.58, 0.72, 0]].forEach(([lx, ly, lz]) => { const lg = buildLeg(T, skinDark, skinDark, 0.46, 0.72, 0.58, lx, ly, lz); rig.add(lg); legs.push(lg); });
      [-0.86, 0.86].forEach((ax) => { const arm = new T.Mesh(new T.BoxGeometry(0.32, 0.68, 0.42), skinDark); arm.position.set(ax, 1.56, 0.56); arm.rotation.x = -0.7; rig.add(arm); });
      customOrbitColors.push(0x38bdf8, 0x0ea5e9, 0x7dd3fc, 0x22d3ee);
    } else if (arch === 'turtle') {
      const shell = new T.Mesh(new T.SphereGeometry(0.88, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), matBody); shell.scale.set(1.15, 0.92, 1.25); shell.position.y = 0.65; shell.castShadow = true; rig.add(shell);
      for (let i = 0; i < 6; i++) { const spk = new T.Mesh(new T.ConeGeometry(0.18, 0.48, 4), matAccent); spk.position.set((i % 2 === 0 ? -0.42 : 0.42), 1.38, 0.4 - Math.floor(i / 2) * 0.45); rig.add(spk); }
      headPivot.position.set(0, 0.78, 1.05); headPivot.add(new T.Mesh(new T.BoxGeometry(0.68, 0.54, 0.68), matBody));
      const eye = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.9); eye.position.set(0.18, 0.08, 0.35); headPivot.add(eye); rig.add(headPivot);
      tailPivot.position.set(0, 0.62, -0.98); rig.add(tailPivot);
      [[-0.58, 0.46, 0.52], [0.58, 0.46, 0.52], [-0.58, 0.46, -0.52], [0.58, 0.46, -0.52]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.28, 0.46, 0.3, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'ape') {
      const torso = new T.Mesh(new T.BoxGeometry(1.18, 1.2, 0.96), matBody); torso.position.y = 1.22; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 2.15, 0.15); headPivot.add(new T.Mesh(new T.BoxGeometry(0.92, 0.8, 0.82), matBody));
      const mane = new T.Mesh(new T.BoxGeometry(1.1, 0.52, 0.42), matBelly); mane.position.set(0, -0.25, 0.3); headPivot.add(mane);
      [-0.28, 0.28].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.12, 0.42); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.78, -0.5); rig.add(tailPivot);
      [[-0.82, 1.25, 0.2], [0.82, 1.25, 0.2]].forEach(([ax, ay, az]) => { rig.add(buildLeg(T, matBody, matBelly, 0.36, 0.96, 0.38, ax, ay, az)); });
      [[-0.4, 0.65, 0], [0.4, 0.65, 0]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.36, 0.65, 0.42, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'slug') {
      const base = new T.Mesh(new T.BoxGeometry(1.1, 0.78, 1.65), matBody); base.position.y = 0.45; base.castShadow = true; rig.add(base);
      const upper = new T.Mesh(new T.BoxGeometry(0.92, 0.88, 0.92), matBody); upper.position.set(0, 1.12, 0.32); rig.add(upper);
      headPivot.position.set(0, 1.68, 0.48); headPivot.add(new T.Mesh(new T.BoxGeometry(0.76, 0.62, 0.68), matBody));
      [-0.24, 0.24].forEach((sx) => { const stalk = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.56, 6), matAccent); stalk.position.set(sx, 0.5, 0.18); headPivot.add(stalk); });
      rig.add(headPivot); tailPivot.position.set(0, 0.45, -0.82); rig.add(tailPivot);
    } else if (arch === 'beetle') {
      const shell = new T.Mesh(new T.BoxGeometry(1.12, 0.96, 1.38), matBody); shell.position.y = 0.98; shell.castShadow = true; rig.add(shell);
      headPivot.position.set(0, 1.25, 0.85); headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.66, 0.72), matBelly));
      const horn = new T.Mesh(new T.ConeGeometry(0.18, 0.95, 5), matAccent); horn.rotation.x = 0.55; horn.position.set(0, 0.45, 0.5); headPivot.add(horn);
      [-0.28, 0.28].forEach((ex) => { const e = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.9); e.position.set(ex, 0.06, 0.37); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.82, -0.72); rig.add(tailPivot);
      wingL = new T.Group(); wingL.position.set(-0.56, 1.18, 0); wingR = new T.Group(); wingR.position.set(0.56, 1.18, 0);
      for (let w = 0; w < 3; w++) {
        const wl = new T.Mesh(new T.BoxGeometry(1.35 - w * 0.18, 0.08, 0.34), matAccent); wl.position.set(-0.68, w * 0.2 - 0.1, -w * 0.25); wingL.add(wl);
        const wr = new T.Mesh(new T.BoxGeometry(1.35 - w * 0.18, 0.08, 0.34), matAccent); wr.position.set(0.68, w * 0.2 - 0.1, -w * 0.25); wingR.add(wr);
      }
      rig.add(wingL, wingR);
      [[-0.4, 0.52, 0.4], [0.4, 0.52, 0.4], [-0.4, 0.52, -0.4], [0.4, 0.52, -0.4]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBelly, matAccent, 0.2, 0.52, 0.2, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'ox') {
      const torso = new T.Mesh(new T.BoxGeometry(1.32, 1.18, 1.48), matBody); torso.position.y = 1.2; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.88, 0.72); headPivot.add(new T.Mesh(new T.BoxGeometry(1.02, 0.84, 0.88), matBody));
      [-0.65, 0.65].forEach((hx) => { const hn = new T.Mesh(new T.ConeGeometry(0.18, 0.95, 5), matBelly); hn.position.set(hx, 0.42, 0.18); hn.rotation.z = hx > 0 ? -0.85 : 0.85; headPivot.add(hn); });
      [-0.32, 0.32].forEach((ex) => { const e = buildExpressiveEye(T, sp.colors.eye, 0x0f172a, 0.95); e.position.set(ex, 0.12, 0.45); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.88, -0.78); rig.add(tailPivot);
      [[-0.5, 0.68, 0.48], [0.5, 0.68, 0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.34, 0.68, 0.36, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'canine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.78, 1.48), matBody); torso.position.y = 0.72; torso.castShadow = true; rig.add(torso);
      const ruff = new T.Mesh(new T.BoxGeometry(1.06, 0.62, 0.56), matBelly); ruff.position.set(0, 0.86, 0.58); rig.add(ruff);
      headPivot.position.set(0, 1.18, 0.78); headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.72, 0.8), matBody));
      [-0.28, 0.28].forEach((ex) => { const ear = new T.Mesh(new T.ConeGeometry(0.19, 0.54, 4), matAccent); ear.position.set(ex, 0.54, -0.05); headPivot.add(ear); const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.92); e.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.88, -0.74); rig.add(tailPivot);
      [[-0.34, 0.46, 0.48], [0.34, 0.46, 0.48], [-0.34, 0.46, -0.48], [0.34, 0.46, -0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.24, 0.46, 0.24, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'feline') {
      const torso = new T.Mesh(new T.BoxGeometry(0.84, 0.72, 1.32), matBody); torso.position.y = 0.68; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.12, 0.66); headPivot.add(new T.Mesh(new T.BoxGeometry(0.88, 0.76, 0.76), matBody));
      [-0.32, 0.32].forEach((ex) => { const ear = new T.Mesh(new T.ConeGeometry(0.2, 0.44, 4), matAccent); ear.position.set(ex, 0.54, 0.04); headPivot.add(ear); const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05); e.position.set(ex * 0.82, 0.04, 0.39); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.82, -0.66); rig.add(tailPivot);
      [[-0.3, 0.42, 0.42], [0.3, 0.42, 0.42], [-0.3, 0.42, -0.42], [0.3, 0.42, -0.42]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matBelly, 0.22, 0.42, 0.22, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'aquatic') {
      const body = new T.Mesh(new T.BoxGeometry(0.94, 0.82, 1.65), matBody); body.position.y = 0.88; body.castShadow = true; rig.add(body);
      headPivot.position.set(0, 0.96, 0.88); headPivot.add(new T.Mesh(new T.BoxGeometry(0.82, 0.68, 0.72), matBody));
      [-0.3, 0.3].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.06, 0.37); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.84, -0.84);
      const fluke = new T.Mesh(new T.BoxGeometry(1.1, 0.14, 0.56), matAccent); fluke.position.set(0, 0, -0.35); tailPivot.add(fluke); rig.add(tailPivot);
      wingL = new T.Group(); wingL.position.set(-0.52, 0.78, 0.2); wingL.add(new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent)); rig.add(wingL);
      wingR = new T.Group(); wingR.position.set(0.52, 0.78, 0.2); wingR.add(new T.Mesh(new T.BoxGeometry(0.75, 0.12, 0.42), matAccent)); rig.add(wingR);
    } else if (arch === 'dino') {
      const torso = new T.Mesh(new T.BoxGeometry(1.08, 1.08, 1.32), matBody); torso.position.y = 0.96; torso.rotation.x = 0.18; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.66, 0.68); headPivot.add(new T.Mesh(new T.BoxGeometry(0.92, 0.76, 1.15), matBody));
      [-0.36, 0.36].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.95); e.position.set(ex, 0.12, 0.58); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.82, -0.68);
      const tm = new T.Mesh(new T.ConeGeometry(0.42, 1.55, 6), matBody); tm.rotation.x = -Math.PI / 2 - 0.15; tm.position.set(0, -0.05, -0.72); tailPivot.add(tm); rig.add(tailPivot);
      [[-0.44, 0.62, -0.05], [0.44, 0.62, -0.05]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.36, 0.62, 0.42, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'avian') {
      const torso = new T.Mesh(new T.BoxGeometry(0.96, 1.04, 1.02), matBody); torso.position.y = 0.96; torso.castShadow = true; rig.add(torso);
      headPivot.position.set(0, 1.66, 0.22); headPivot.add(new T.Mesh(new T.BoxGeometry(0.84, 0.74, 0.8), matBody));
      const beak = new T.Mesh(new T.ConeGeometry(0.2, 0.46, 4), matGold); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.04, 0.58); headPivot.add(beak);
      [-0.3, 0.3].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 1.05); e.position.set(ex * 0.92, 0.08, 0.41); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.72, -0.52); rig.add(tailPivot);
      [[-0.28, 0.48, 0.05], [0.28, 0.48, 0.05]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matGold, matGold, 0.16, 0.48, 0.2, lx, ly, lz); rig.add(l); legs.push(l); });
    } else if (arch === 'equine') {
      const torso = new T.Mesh(new T.BoxGeometry(0.92, 0.84, 1.62), matBody); torso.position.y = 0.95; torso.castShadow = true; rig.add(torso);
      const neck = new T.Mesh(new T.BoxGeometry(0.52, 0.82, 0.56), matBody); neck.position.set(0, 1.44, 0.62); neck.rotation.x = 0.25; rig.add(neck);
      headPivot.position.set(0, 1.88, 0.88); headPivot.add(new T.Mesh(new T.BoxGeometry(0.66, 0.62, 1.05), matBody));
      [-0.26, 0.26].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.9); e.position.set(ex * 1.1, 0.08, 0.53); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 1.05, -0.82); rig.add(tailPivot);
      [[-0.34, 0.64, 0.56], [0.34, 0.64, 0.56], [-0.34, 0.64, -0.56], [0.34, 0.64, -0.56]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matGold, 0.22, 0.64, 0.22, lx, ly, lz); rig.add(l); legs.push(l); });
    } else {
      const torso = new T.Mesh(new T.BoxGeometry(1.12, 0.98, 1.52), matBody); torso.position.y = 0.92; torso.castShadow = true; rig.add(torso);
      const neck = new T.Mesh(new T.BoxGeometry(0.62, 0.65, 0.62), matBody); neck.position.set(0, 1.44, 0.58); rig.add(neck);
      headPivot.position.set(0, 1.82, 0.78); headPivot.add(new T.Mesh(new T.BoxGeometry(0.88, 0.72, 0.98), matBody));
      [-0.32, 0.32].forEach((ex) => { const e = buildExpressiveEye(T, elem.hex, sp.colors.eye, 0.96); e.position.set(ex, 0.1, 0.5); headPivot.add(e); });
      rig.add(headPivot); tailPivot.position.set(0, 0.84, -0.78); rig.add(tailPivot);
      [[-0.42, 0.54, 0.48], [0.42, 0.54, 0.48], [-0.42, 0.54, -0.48], [0.42, 0.54, -0.48]].forEach(([lx, ly, lz]) => { const l = buildLeg(T, matBody, matAccent, 0.28, 0.54, 0.28, lx, ly, lz); rig.add(l); legs.push(l); });
    }

    const isCustomHumanoid = arch === 'sorcerer' || arch === 'curse_king';
    if (sp.tailCount && sp.tailCount >= 1) {
      attachBijuuTails(T, tailPivot, sp.tailCount, sp.tailStyle || 'normal', matBody, matAccent, matBelly);
    } else if (tailPivot.children.length === 0 && !isCustomHumanoid && arch !== 'kaiju') {
      attachBijuuTails(T, tailPivot, 1, 'normal', matBody, matAccent, matBelly);
    }

    if (stSpec.hasHorns && !isCustomHumanoid && arch !== 'kaiju') {
      const hornH = 0.45 + info.stage * 0.16;
      if (arch === 'equine') {
        const spHorn = new T.Mesh(new T.ConeGeometry(0.14, hornH * 1.45, 7), matGold); spHorn.position.set(0, 0.55, 0.36); spHorn.rotation.x = 0.42; headPivot.add(spHorn);
      } else {
        [-0.3, 0.3].forEach((hx) => { const h = new T.Mesh(new T.ConeGeometry(0.14, hornH, 5), info.stage >= 3 ? matGold : matAccent); h.position.set(hx, 0.52 + info.stage * 0.06, -0.1); h.rotation.z = hx > 0 ? -0.34 : 0.34; headPivot.add(h); });
      }
    }
    if ((stSpec.hasWings || arch === 'avian') && arch !== 'aquatic' && arch !== 'beetle' && !isCustomHumanoid && arch !== 'kaiju' && !wingL) {
      const span = stSpec.wingSpan || 1.0;
      wingL = buildDetailedWing(T, -1, span, matBody, matAccent, arch === 'avian' || arch === 'equine' || info.branchId === 'scholar'); wingL.position.set(-0.56, 1.12, -0.05); rig.add(wingL);
      wingR = buildDetailedWing(T, 1, span, matBody, matAccent, arch === 'avian' || arch === 'equine' || info.branchId === 'scholar'); wingR.position.set(0.56, 1.12, -0.05); rig.add(wingR);
    }
    if (stSpec.hasArmor && !isCustomHumanoid && arch !== 'kaiju') {
      [-0.64, 0.64].forEach((sx) => { const pl = new T.Mesh(new T.BoxGeometry(0.36, 0.34, 0.62), matArmor); pl.position.set(sx, 1.16, 0.32); rig.add(pl); });
    }
    if (stSpec.hasCrown && !isCustomHumanoid && arch !== 'kaiju') {
      const halo = new T.Mesh(new T.TorusGeometry(0.46, 0.065, 8, 20), matGold); halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.92, 0); headPivot.add(halo);
    }

    let auraRing = null, auraRingOuter = null;
    const orbiters = [];

    if (arch === 'sorcerer') {
      auraRing = new T.Mesh(new T.RingGeometry(0.75, 1.02, 32), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82, side: T.DoubleSide, blending: T.AdditiveBlending }));
      auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.06; root.add(auraRing);
      auraRingOuter = new T.Mesh(new T.RingGeometry(1.12, 1.28, 32), new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.68, side: T.DoubleSide, blending: T.AdditiveBlending }));
      auraRingOuter.rotation.x = -Math.PI / 2; auraRingOuter.position.y = 0.08; root.add(auraRingOuter);
    } else if (arch === 'curse_king') {
      auraRing = new T.Mesh(new T.RingGeometry(0.78, 1.08, 32), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.86, side: T.DoubleSide, blending: T.AdditiveBlending }));
      auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.06; root.add(auraRing);
      auraRingOuter = new T.Mesh(new T.RingGeometry(1.16, 1.38, 32), new T.MeshBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.78, side: T.DoubleSide }));
      auraRingOuter.rotation.x = -Math.PI / 2; auraRingOuter.position.y = 0.05; root.add(auraRingOuter);
    } else if (stSpec.auraIntensity > 0 || rar.rank >= 5 || app.shiny || arch === 'kaiju') {
      auraRing = new T.Mesh(new T.RingGeometry(0.95, 1.28, 24), new T.MeshBasicMaterial({ color: app.shiny ? 0xfef08a : (arch === 'kaiju' ? 0x38bdf8 : elem.hex), transparent: true, opacity: Math.max(0.52, stSpec.auraIntensity || 0.65), side: T.DoubleSide }));
      auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.08; root.add(auraRing);
      if (info.stage >= 3 || rar.rank >= 6 || customOrbitColors.length > 0) {
        const orbCount = customOrbitColors.length > 0 ? customOrbitColors.length : (info.stage >= 4 ? 4 : 2);
        for (let i = 0; i < orbCount; i++) {
          const orb = new T.Mesh(new T.OctahedronGeometry(0.2, 0), new T.MeshBasicMaterial({ color: customOrbitColors[i] || elem.hex }));
          root.add(orb); orbiters.push({ mesh: orb, phase: (i / orbCount) * Math.PI * 2 });
        }
      }
    }

    const baseScale = isCustomHumanoid
      ? (0.95 + (info.stage - 1) * 0.07)
      : (stSpec.scale || 1.0) * (arch === 'kaiju' ? 1.12 : 1.0);
    rig.scale.setScalar(baseScale);

    const labelYOffset = isCustomHumanoid
      ? (3.60 * baseScale)
      : (arch === 'kaiju' ? (3.85 * baseScale) : (2.35 * baseScale + 0.35));

    root.userData = {
      petType: sp.id, bodyMat: matBody, wingL, wingR, tail: tailPivot,
      rig, accentMat: matAccent, headPivot, tailPivot, legs, auraRing, auraRingOuter, orbiters,
      gojoParts, sukunaParts, labelYOffset,
      speciesId: sp.id, pattern: app.pattern,
      canFly: Boolean(stSpec.canFly || arch === 'avian' || arch === 'aquatic' || arch === 'beetle' || arch === 'sorcerer'),
      stage: info.stage, branchId: info.branchId, rarity: info.rarity, element: sp.element,
      baseScale, animState: 'idle', attackTimer: 0, emoteTimer: 0, emoteKind: 'happy',
      domainPoseTimer: 0, _domainFx: null
    };
    return root;
  }

  function triggerAttackAnim(petGroup) { if (petGroup && petGroup.userData) petGroup.userData.attackTimer = 0.65; }
  function triggerEmote(petGroup, kind) { if (petGroup && petGroup.userData) { petGroup.userData.emoteTimer = 1.2; petGroup.userData.emoteKind = kind || 'happy'; } }

  function animate(petGroup, state, dt, elapsed) {
    if (!petGroup || !petGroup.userData || !petGroup.userData.rig) return;
    const u = petGroup.userData, rig = u.rig, t = elapsed || 0;

    if (u.speciesId === 'gojo_satoru' || u.speciesId === 'sukuna_king') {
      syncDomainQuickButton(petGroup);
      if (u._domainFx) updateActiveDomainFx(petGroup, dt);
      if (u.domainPoseTimer > 0) u.domainPoseTimer = Math.max(0, u.domainPoseTimer - dt);
    }

    let active = state || 'idle';
    if (u.attackTimer > 0) { u.attackTimer = Math.max(0, u.attackTimer - dt); active = 'attack'; }
    else if (u.emoteTimer > 0) { u.emoteTimer = Math.max(0, u.emoteTimer - dt); active = 'emote'; }
    u.animState = active;

    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    if (u.pattern === 'rainbow' && u.bodyMat) u.bodyMat.color.setHSL((t * 0.22) % 1, 0.35, 0.92);
    if (u.auraRing) u.auraRing.rotation.z += dt * (u.domainPoseTimer > 0 ? 6.5 : (active === 'attack' ? 4.2 : 1.8));
    if (u.auraRingOuter) u.auraRingOuter.rotation.z -= dt * (u.domainPoseTimer > 0 ? 5.2 : 1.4);

    // Gojo Satoru Bespoke Animation
    if (u.gojoParts) {
      const gp = u.gojoParts, inDomain = u.domainPoseTimer > 0;
      const orbSpd = inDomain ? 6.8 : (active === 'attack' ? 4.8 : 2.1), orbRad = inDomain ? 1.55 : 1.18;
      const hoverY = inDomain ? (1.15 + Math.sin(t * 6) * 0.14) : (0.28 + Math.sin(t * 3.4) * 0.12);
      rig.position.y = hoverY;
      if (active === 'attack') { const l = Math.sin((1 - u.attackTimer / 0.65) * Math.PI); rig.position.z = l * 1.1; rig.position.y = hoverY + l * 0.45; }

      gp.coatTails.rotation.x = Math.sin(t * (inDomain ? 9 : 4.2)) * (inDomain ? 0.16 : 0.06);
      gp.fingerHalo.rotation.z += dt * (inDomain ? 10 : 3.5);
      gp.fingerHalo.scale.setScalar(inDomain ? (1.45 + Math.sin(t * 14) * 0.2) : 1.0);
      gp.palmBlueOrb.scale.setScalar(0.88 + Math.sin(t * 7) * 0.16);
      gp.infinityShell.rotation.y += dt * (inDomain ? 3.2 : 0.7); gp.infinityShell.rotation.x += dt * 0.35;
      gp.infinityShell.material.opacity = inDomain ? 0.38 : (0.11 + Math.sin(t * 3.5) * 0.04);

      const aB = t * orbSpd, aR = aB + Math.PI;
      gp.orbBlue.position.set(Math.cos(aB) * orbRad, hoverY + 1.55 + Math.sin(t * 3.2) * 0.28, Math.sin(aB) * orbRad); gp.orbBlue.rotation.y += dt * 4;
      gp.orbRed.position.set(Math.cos(aR) * orbRad, hoverY + 1.55 + Math.cos(t * 3.2) * 0.28, Math.sin(aR) * orbRad); gp.orbRed.rotation.y -= dt * 4;
      if (gp.orbPurp) { const aP = -t * (orbSpd * 0.85); gp.orbPurp.position.set(Math.cos(aP) * (orbRad * 0.85), hoverY + 2.35 + Math.sin(t * 4) * 0.2, Math.sin(aP) * (orbRad * 0.85)); gp.orbPurp.rotation.z += dt * 5; }
      gp.wisps.forEach((w, idx) => { const prog = ((t * (inDomain ? 1.4 : 0.65) + idx / 6) % 1), ang = t * 1.4 + w.phase; w.mesh.position.set(Math.cos(ang) * w.rad, 0.2 + prog * 2.5, Math.sin(ang) * w.rad); w.mesh.scale.setScalar(Math.sin(prog * Math.PI) * (inDomain ? 1.5 : 1.0)); });
      const moveAmt = (active === 'walk' || active === 'run') ? 0.22 : 0.04;
      u.legs.forEach((lg, idx) => { lg.rotation.x = Math.sin(t * 5) * moveAmt * (idx === 0 ? 1 : -1) + (inDomain ? 0.14 : 0); });
      return;
    }

    // Ryomen Sukuna Bespoke Animation
    if (u.sukunaParts) {
      const sk = u.sukunaParts, inDomain = u.domainPoseTimer > 0;
      const orbSpd = inDomain ? 7.5 : (active === 'attack' ? 5.2 : 2.4), orbRad = inDomain ? 1.65 : 1.24;
      const stanceY = inDomain ? (0.75 + Math.sin(t * 7) * 0.10) : ((active === 'walk' || active === 'run') ? Math.abs(Math.sin(t * 10)) * 0.14 : Math.sin(t * 3.0) * 0.05);
      rig.position.y = stanceY;
      if (active === 'attack') { const l = Math.sin((1 - u.attackTimer / 0.65) * Math.PI); rig.position.z = l * 1.25; rig.position.y = stanceY + l * 0.35; }

      sk.coatTails.rotation.x = Math.sin(t * (inDomain ? 11 : 4.5)) * (inDomain ? 0.18 : 0.06);
      sk.mudraSeal.rotation.z -= dt * (inDomain ? 12 : 4.0);
      sk.mudraSeal.scale.setScalar(inDomain ? (1.55 + Math.sin(t * 16) * 0.24) : (0.95 + Math.sin(t * 5) * 0.12));

      // Orbiting Razor Dismantle Slash Arcs + Fuga Flame Orb
      const a1 = t * orbSpd, a2 = a1 + Math.PI;
      sk.slashBlade1.position.set(Math.cos(a1) * orbRad, stanceY + 1.45 + Math.sin(t * 4) * 0.25, Math.sin(a1) * orbRad);
      sk.slashBlade1.rotation.set(t * 5, -a1, t * 4);
      sk.slashBlade2.position.set(Math.cos(a2) * orbRad, stanceY + 1.45 + Math.cos(t * 4) * 0.25, Math.sin(a2) * orbRad);
      sk.slashBlade2.rotation.set(-t * 5, -a2, -t * 4);
      const aF = -t * (orbSpd * 0.78);
      sk.fugaOrb.position.set(Math.cos(aF) * (orbRad * 0.85), stanceY + 2.38 + Math.sin(t * 4.5) * 0.18, Math.sin(aF) * (orbRad * 0.85));
      sk.fugaOrb.scale.setScalar(inDomain ? 1.4 : (0.95 + Math.sin(t * 9) * 0.15));

      sk.embers.forEach((e, idx) => { const prog = ((t * (inDomain ? 1.6 : 0.75) + idx / 6) % 1), ang = -t * 1.6 + e.phase; e.mesh.position.set(Math.cos(ang) * e.rad, 0.15 + prog * 2.6, Math.sin(ang) * e.rad); e.mesh.scale.setScalar(Math.sin(prog * Math.PI) * (inDomain ? 1.6 : 1.05)); });
      const legAmp = (active === 'run' ? 0.65 : (active === 'walk' ? 0.38 : 0.02));
      u.legs.forEach((lg, idx) => { lg.rotation.x = Math.sin(t * (active === 'run' ? 13 : 8)) * legAmp * (idx === 0 ? 1 : -1); });
      return;
    }

    if (u.orbiters) u.orbiters.forEach((o) => { const a = t * 2.5 + o.phase; o.mesh.position.set(Math.cos(a) * 1.55, 1.35 + Math.sin(t * 3 + o.phase) * 0.35, Math.sin(a) * 1.55); o.mesh.rotation.y += dt * 3; });
    if (u.tailPivot) u.tailPivot.rotation.y = Math.sin(t * (active === 'run' ? 11 : 4.2)) * 0.28;

    if (active === 'attack') {
      const l = Math.sin((1 - u.attackTimer / 0.65) * Math.PI); rig.position.z = l * 1.35; rig.position.y = l * 0.55; rig.rotation.x = l * 0.3;
    } else if (active === 'emote') {
      rig.position.y = Math.abs(Math.sin(t * 10)) * 0.6; rig.rotation.y = Math.sin(t * 12) * 0.35;
    } else if (active === 'fly') {
      rig.position.y = 0.65 + Math.sin(t * 4.2) * 0.26;
      if (u.wingL && u.wingR) { const fl = Math.sin(t * 13) * 0.56; u.wingL.rotation.z = fl; u.wingR.rotation.z = -fl; }
    } else if (active === 'walk' || active === 'run') {
      const f = active === 'run' ? 15 : 9, amp = active === 'run' ? 0.72 : 0.45;
      rig.position.y = Math.abs(Math.sin(t * f)) * 0.16;
      u.legs.forEach((lg, idx) => { lg.rotation.x = Math.sin(t * f) * amp * (idx % 2 === 0 ? 1 : -1); });
    } else {
      rig.position.y = u.canFly ? (0.4 + Math.sin(t * 3.5) * 0.18) : (Math.sin(t * 3.2) * 0.04);
      u.legs.forEach((lg) => { lg.rotation.x *= 0.82; });
      if (u.wingL && u.wingR) { const fl = Math.sin(t * 7) * (u.canFly ? 0.3 : 0.08); u.wingL.rotation.z = fl; u.wingR.rotation.z = -fl; }
    }
  }

  function playPetCry(speciesId, mood) {
    if (typeof window.sfxEnabled !== 'undefined' && !window.sfxEnabled) return;
    const D = B3D.Pets && B3D.Pets.Data;
    const sp = (D && D.SPECIES[speciesId]) || { bodyArchetype: 'dragon', voicePitch: 360 };
    const ctx = B3D.Assets && B3D.Assets.Music ? B3D.Assets.Music.ensureContext() : null;
    if (!ctx || (B3D.Assets.Music && B3D.Assets.Music.muted)) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const f0 = (sp.voicePitch || 400) * (mood === 'happy' ? 1.18 : (mood === 'evolve' ? 1.35 : 1.0));
    const chirp = (f1, f2, dur, wave, vol, d) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = wave; o.frequency.setValueAtTime(f1, now + d); o.frequency.exponentialRampToValueAtTime(Math.max(35, f2), now + d + dur);
      g.gain.setValueAtTime(vol, now + d); g.gain.exponentialRampToValueAtTime(0.001, now + d + dur);
      o.connect(g); g.connect(ctx.destination); o.start(now + d); o.stop(now + d + dur + 0.02);
    };

    if (sp.bodyArchetype === 'kaiju') { chirp(f0 * 1.4, 52, 0.72, 'sawtooth', 0.16, 0); chirp(95, 40, 0.65, 'square', 0.1, 0.08); }
    else if (sp.bodyArchetype === 'sorcerer') { chirp(660, 1320, 0.22, 'sine', 0.11, 0); chirp(1320, 990, 0.32, 'triangle', 0.10, 0.14); }
    else if (sp.bodyArchetype === 'curse_king') { chirp(195, 72, 0.36, 'sawtooth', 0.15, 0); chirp(1400, 320, 0.16, 'square', 0.09, 0.16); }
    else chirp(f0 * 1.1, f0 * 0.65, 0.26, 'sawtooth', 0.11, 0);
  }

  function createEvolutionEffect(scene, originPos, elementHex) {
    const T = window.THREE, grp = new T.Group();
    grp.position.copy(originPos);
    const col = elementHex || 0xfacc15;
    const pillar = new T.Mesh(new T.CylinderGeometry(1.4, 2.2, 16, 16, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, side: T.DoubleSide }));
    pillar.position.y = 8; grp.add(pillar);
    const ring = new T.Mesh(new T.TorusGeometry(2.2, 0.16, 8, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2; grp.add(ring);
    scene.add(grp);
    let age = 0;
    return {
      update(dt) {
        age += dt;
        const p = Math.min(1, age / 2.0);
        pillar.rotation.y += dt * 4.5; pillar.material.opacity = Math.max(0, 0.5 * (1 - p));
        ring.position.y = p * 7.5; ring.scale.setScalar(1 + p * 1.4); ring.material.opacity = Math.max(0, 1 - p);
        if (age >= 2.0) { scene.remove(grp); return false; }
        return true;
      }
    };
  }

  B3D.Pets.Models = {
    createPetPatternTexture, buildAdvancedPet3D, animate, triggerAttackAnim, triggerEmote,
    playPetCry, createEvolutionEffect,
    triggerUnlimitedVoid, triggerMalevolentShrine,
    syncDomainQuickButton, syncGojoDomainQuickButton: syncDomainQuickButton
  };
})();
