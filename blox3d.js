/**
 * =====================================================================
 * BLOX3D MEGA OPEN WORLD ENGINE (blox3d.js v10.0 — Modular Hub + 6 Worlds)
 * Drop-in Entry Loader, 3D Runtime Core, HUD, Audio Controls & Test Suite
 * Compatible with English RPG Mastery - Family Edition (GitHub Pages)
 * =====================================================================
 */
(function () {
  'use strict';

  const VERSION = '10.0';
  const THREE_CDNS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'
  ];

  // ลำดับโหลดโมดูลตาม Dependency (ห้ามสลับลำดับ)
  const MODULE_SCRIPTS = [
    './blox3d/core/dataStore.js',
    './blox3d/core/assets.js',
    './blox3d/core/multiplayer.js',
    './blox3d/core/teleportAndZoneManager.js',
    './blox3d/zones/plazaZone.js',
    './blox3d/zones/forestZone.js',
    './blox3d/zones/desertZone.js',
    './blox3d/zones/islandZone.js',
    './blox3d/zones/cafeZone.js',
    './blox3d/zones/obbyZone.js',
    './blox3d/zones/pierZone.js'
  ];

  const loadedScripts = new Set();
  let threePromise = null;
  let modulesPromise = null;
  let engine = null;
  let isFullscreen3d = false;
  let savedScrollY3d = 0;

  // Input state (shared with keyboard, multi-touch joystick & camera orbit)
  const keys3d = {};
  const joy3d = { active: false, id: null, dx: 0, dy: 0 };
  const orbit3d = { active: false, id: null, lastX: 0 };

  // ==================== 1. DYNAMIC LOADER (THREE.JS + MODULES) ====================
  function loadScriptOnce(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = src + (src.indexOf('?') === -1 ? '?v=' + VERSION : '');
      sc.async = false;
      sc.onload = () => {
        loadedScripts.add(src);
        resolve();
      };
      sc.onerror = () => reject(new Error('โหลดไฟล์โมดูลไม่สำเร็จ: ' + src));
      document.head.appendChild(sc);
    });
  }

  function ensureThreeLoaded() {
    if (window.THREE && window.THREE.WebGLRenderer) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise((resolve, reject) => {
      let idx = 0;
      function tryNext() {
        if (idx >= THREE_CDNS.length) {
          threePromise = null;
          reject(new Error('โหลด Three.js ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต'));
          return;
        }
        const sc = document.createElement('script');
        sc.src = THREE_CDNS[idx++];
        sc.async = true;
        sc.onload = () => (window.THREE ? resolve(window.THREE) : tryNext());
        sc.onerror = tryNext;
        document.head.appendChild(sc);
      }
      tryNext();
    });
    return threePromise;
  }

  function ensureModulesLoaded() {
    if (modulesPromise) return modulesPromise;
    modulesPromise = MODULE_SCRIPTS.reduce(
      (chain, path) => chain.then(() => loadScriptOnce(path)),
      Promise.resolve()
    ).catch((err) => {
      modulesPromise = null;
      throw err;
    });
    return modulesPromise;
  }

  // ==================== 2. STYLES, HOME BUTTON & VIEW INJECTION ====================
  function injectStyles3d() {
    if (document.getElementById('blox3dStyles')) return;
    const st = document.createElement('style');
    st.id = 'blox3dStyles';
    st.textContent = [
      '#b3dViewportWrap { height: 500px; }',
      '@media (orientation: landscape) and (max-height: 540px) {',
      '  #b3dViewportWrap:not(.b3d-fullscreen-active) {',
      '    height: calc(100dvh - 74px) !important; min-height: 240px !important; max-height: 430px !important;',
      '  }',
      '}',
      '#b3dViewportWrap, #b3dViewportWrap * { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }',
      '#b3dCanvasMount { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; touch-action: none; }',
      '#b3dCanvasMount canvas { width: 100% !important; height: 100% !important; display: block; touch-action: none; }',
      '.b3d-fullscreen-active {',
      '  position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;',
      '  width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important;',
      '  z-index: 9999 !important; border-radius: 0 !important; border: none !important; margin: 0 !important;',
      '}',
      '#b3dViewportWrap:fullscreen, #b3dViewportWrap:-webkit-full-screen { width: 100% !important; height: 100% !important; border-radius: 0 !important; border: none !important; }',
      '.b3d-touch-ctrl { touch-action: none !important; pointer-events: auto !important; -webkit-tap-highlight-color: transparent; }',
      '.b3d-joy-zone { left: max(18px, calc(env(safe-area-inset-left, 0px) + 14px)); bottom: max(58px, calc(env(safe-area-inset-bottom, 0px) + 52px)); }',
      '.b3d-act-zone { right: max(18px, calc(env(safe-area-inset-right, 0px) + 14px)); bottom: max(58px, calc(env(safe-area-inset-bottom, 0px) + 52px)); }',
      '.b3d-fullscreen-active .b3d-joy-zone { left: max(30px, calc(env(safe-area-inset-left, 0px) + 26px)); bottom: max(54px, calc(env(safe-area-inset-bottom, 0px) + 50px)); }',
      '.b3d-fullscreen-active .b3d-act-zone { right: max(30px, calc(env(safe-area-inset-right, 0px) + 26px)); bottom: max(54px, calc(env(safe-area-inset-bottom, 0px) + 50px)); }',
      '.b3d-btn-pressed { transform: scale(0.88) !important; filter: brightness(1.22); }',
      '.b3d-pool-lbl { position: absolute; left: 0; top: 0; will-change: transform; pointer-events: none; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function injectHome3dButton() {
    const home = document.getElementById('homeView');
    if (!home || document.getElementById('btnOpenBlox3D')) return;

    const btn = document.createElement('button');
    btn.id = 'btnOpenBlox3D';
    btn.type = 'button';
    btn.className = 'kid-bouncy-btn w-full bg-gradient-to-r from-emerald-600 via-cyan-600 to-indigo-600 border-2 border-yellow-300/80 hover:border-white rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left shadow-xl';
    btn.innerHTML =
      '<div class="flex items-center gap-3 min-w-0">' +
        '<div class="w-14 h-12 rounded-xl bg-slate-950/60 border-2 border-yellow-300/60 flex items-center justify-center text-3xl shrink-0">🌍</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-extrabold text-white text-sm sm:text-base drop-shadow">🌍 Blox3D Mega Open World</span>' +
            '<span class="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-yellow-300 text-slate-950">v10.0 Hub + 6 โลกอิสระ!</span>' +
          '</div>' +
          '<div class="text-xs text-cyan-50 truncate">Blox Plaza • ป่า 99 คืน • ขโมยไข่ • บอส 3 เฟส • คาเฟ่ • Obby • ตกปลา + เพลงไดนามิก!</div>' +
        '</div>' +
      '</div>' +
      '<span class="text-2xl font-black text-yellow-200 shrink-0">▶</span>';

    btn.addEventListener('click', () => openBlox3D());

    const bxBtn = document.getElementById('btnOpenBloxVerse');
    const raceBtn = document.getElementById('btnOpenSupercarRacing');
    if (bxBtn && bxBtn.parentNode === home) bxBtn.insertAdjacentElement('afterend', btn);
    else if (raceBtn && raceBtn.parentNode === home) raceBtn.insertAdjacentElement('afterend', btn);
    else home.prepend(btn);
  }

  function wrapShowView3d() {
    if (typeof window.showView !== 'function' || window.__blox3dShowViewWrapped) return;
    const orig = window.showView;
    window.__blox3dShowViewWrapped = true;
    window.showView = function (viewId) {
      const v3 = document.getElementById('blox3dView');
      if (viewId !== 'blox3dView') {
        exitFullscreen3d();
        disposeBlox3D();
        if (v3) v3.classList.add('hidden');
        orig(viewId);
      } else {
        orig('homeView');
        const hv = document.getElementById('homeView');
        if (hv) hv.classList.add('hidden');
        if (v3) v3.classList.remove('hidden');
        const hdr = document.getElementById('mainHeaderBar');
        if (hdr) hdr.classList.remove('hidden');
      }
    };
  }

  function injectBlox3dView() {
    if (document.getElementById('blox3dView')) return;
    const container = document.getElementById('homeView') ? document.getElementById('homeView').parentNode : document.body;

    const view = document.createElement('div');
    view.id = 'blox3dView';
    view.className = 'hidden space-y-2.5';
    view.innerHTML = [
      // TOP BAR OUTSIDE VIEWPORT
      '<div class="rounded-2xl bg-slate-900/95 border-2 border-cyan-400/50 p-2.5 flex items-center justify-between gap-2 shadow-xl">',
        '<button type="button" id="b3dBackBtn" class="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold text-white shrink-0">🏠 หน้าหลัก</button>',
        '<div id="b3dZoneName" class="text-xs sm:text-sm font-extrabold text-yellow-300 truncate">🏠 Blox Plaza (Main Hub)</div>',
        '<div class="flex items-center gap-1.5 shrink-0">',
          '<select id="b3dAgeSel" class="px-2 py-1 rounded-lg bg-slate-800 border border-cyan-400/50 text-[11px] font-bold text-white">',
            '<option value="toddler">👶 2 ขวบ</option>',
            '<option value="kids">🧒 7–9 ขวบ</option>',
            '<option value="pro">🔥 พี่โต</option>',
          '</select>',
          '<button type="button" id="b3dFsBtnTop" class="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black">⛶ เต็มจอ</button>',
        '</div>',
      '</div>',

      // MAIN 3D VIEWPORT
      '<div id="b3dViewportWrap" class="relative rounded-2xl overflow-hidden border-2 border-sky-400/60 bg-slate-950 select-none touch-none">',
        '<div id="b3dCanvasMount" class="w-full h-full"></div>',
        '<div id="b3dLabelsLayer" class="absolute inset-0 pointer-events-none overflow-hidden z-10"></div>',

        // TOP OVERLAY HUD: PLAYER STATS + HUB WARP / EXIT + AUDIO CONTROLS + FULLSCREEN
        '<div id="b3dTopHud" class="absolute top-2 inset-x-2 z-20 space-y-1.5 pointer-events-none">',
          '<div class="flex items-center justify-between gap-1.5 flex-wrap">',
            // LEFT: HUB WARP BUTTON (ONLY IN PLAZA) OR EXIT TO PLAZA BUTTON (ONLY IN ZONES) + PLAYER PROFILE CHIP
            '<div class="flex items-center gap-1 pointer-events-auto flex-wrap">',
              '<button type="button" id="b3dBtnWarpMap" class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-slate-950 text-[11px] font-black shadow-lg">🗺️ วาร์ป 6 โซน</button>',
              '<button type="button" id="b3dBtnExitZone" class="hidden px-2.5 py-1 rounded-lg bg-rose-600/95 hover:bg-rose-500 text-white text-[11px] font-black shadow-lg">🚪 กลับ Blox Plaza</button>',
              '<button type="button" id="b3dBtnInv" class="px-2 py-1 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-cyan-400/50 text-white text-[10px] font-extrabold shadow">⭐ Lv.<span id="b3dHudLv">1</span> • 💰<span id="b3dHudGold">0</span> • 🎒<span id="b3dHudInv">0</span></button>',
              '<span id="b3dHudMp" class="px-2 py-1 rounded-lg bg-emerald-900/80 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">👥 1</span>',
            '</div>',

            // RIGHT: HP BAR (IN COMBAT ZONES) + MUSIC MUTE/VOL + FULLSCREEN
            '<div class="flex items-center gap-1 shrink-0 pointer-events-auto">',
              '<div id="b3dHpWrap" class="hidden items-center gap-1 bg-slate-950/85 border border-rose-400/50 rounded-lg px-2 py-1 text-[10px] font-extrabold text-rose-200">',
                '<span>❤️ <span id="b3dHpTxt">100</span></span>',
                '<span class="text-amber-300">×<span id="b3dLivesTxt">2</span></span>',
              '</div>',
              '<button type="button" id="b3dMuteBtn" class="px-2 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-[11px] font-bold" title="เปิด/ปิดเพลง">🎵</button>',
              '<input type="range" id="b3dVolSlider" min="0" max="100" value="45" class="hidden sm:block w-14 accent-amber-400 cursor-pointer" title="ระดับเสียงเพลง">',
              '<button type="button" id="b3dFsBtnIn" class="px-2.5 py-1 rounded-lg bg-yellow-400/95 hover:bg-yellow-300 text-slate-950 text-[11px] font-black shadow-lg">⛶</button>',
            '</div>',
          '</div>',

          // ACTIVE MISSION BAR + PET BUDDY QUEST
          '<div id="b3dMissionBar" class="flex items-center justify-between gap-2 bg-slate-950/78 backdrop-blur-sm border border-yellow-300/50 rounded-xl px-2.5 py-1.5 pointer-events-auto shadow">',
            '<div class="min-w-0 flex-1">',
              '<div class="flex items-center gap-1.5 flex-wrap">',
                '<span id="b3dMissionTag" class="text-[9px] font-black text-amber-300">🏠 BLOX PLAZA</span>',
                '<span id="b3dPetQuestPill" class="hidden px-1.5 py-0.5 rounded bg-pink-600/90 text-white text-[9px] font-extrabold">🐾 ...</span>',
              '</div>',
              '<div id="b3dMissionText" class="text-[11px] sm:text-xs font-extrabold text-white leading-tight truncate">กำลังโหลดโลก 3 มิติ...</div>',
            '</div>',
            '<div class="flex gap-1 shrink-0">',
              '<button type="button" id="b3dSpeakSlow" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold text-white" title="ฟังช้าๆ">🐢</button>',
              '<button type="button" id="b3dSpeakBtn" class="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">🔊</button>',
            '</div>',
          '</div>',
        '</div>',

        // FLOATING CENTER BANNER TOAST
        '<div id="b3dBanner" class="hidden absolute top-24 inset-x-4 text-center pointer-events-none z-30">',
          '<span id="b3dBannerTxt" class="inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl"></span>',
        '</div>',

        // VIRTUAL JOYSTICK (BOTTOM LEFT)
        '<div id="b3dJoyPad" class="b3d-joy-zone b3d-touch-ctrl absolute z-30 p-3 -m-3 flex items-center justify-center">',
          '<div id="b3dJoyBase" class="b3d-touch-ctrl w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/50 border-2 border-white/50 flex items-center justify-center shadow-xl">',
            '<div id="b3dJoyKnob" class="w-11 h-11 rounded-full bg-white/90 shadow-xl pointer-events-none" style="transform:translate(0px,0px);"></div>',
          '</div>',
        '</div>',

        // RIGHT ACTION BUTTONS (CONTEXT + BOOST + JUMP)
        '<div class="b3d-act-zone absolute z-30 flex flex-col items-end gap-2 pointer-events-none">',
          '<button type="button" id="b3dCtxBtn" class="b3d-touch-ctrl hidden px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-400 border-2 border-white text-slate-950 font-black text-xs shadow-2xl animate-bounce">⚔️ แอ็กชัน!</button>',
          '<div class="flex gap-3 pointer-events-none">',
            '<button type="button" id="b3dBtnBoost" class="b3d-touch-ctrl w-16 h-16 rounded-full bg-amber-500/95 border-2 border-white text-slate-950 font-black text-xs shadow-2xl flex flex-col items-center justify-center leading-tight"><span class="pointer-events-none">⚡</span><span class="pointer-events-none">วิ่งไว</span></button>',
            '<button type="button" id="b3dBtnJump" class="b3d-touch-ctrl w-16 h-16 rounded-full bg-sky-500/95 border-2 border-white text-white font-black text-xs shadow-2xl flex flex-col items-center justify-center leading-tight"><span class="pointer-events-none">⬆️</span><span class="pointer-events-none">กระโดด</span></button>',
          '</div>',
        '</div>',

        // BOTTOM HOTBAR
        '<div id="b3dBottomBar" class="absolute bottom-1.5 inset-x-2 z-20 flex items-center justify-between gap-1.5 bg-slate-950/82 backdrop-blur-sm border border-white/20 rounded-xl px-2 py-1 text-[10px]">',
          '<div class="flex items-center gap-1 overflow-x-auto">',
            '<div id="b3dHotCarry" class="px-2 py-1 rounded-lg bg-slate-800 border border-amber-400/50 text-amber-200 font-bold shrink-0">🎒 มือว่าง</div>',
            '<button type="button" id="b3dHotCar" class="px-2 py-1 rounded-lg bg-rose-700/90 hover:bg-rose-600 text-white font-bold shrink-0">🚗 เรียกรถ</button>',
            '<button type="button" id="b3dHotPet" class="px-2 py-1 rounded-lg bg-pink-700/90 hover:bg-pink-600 text-white font-bold shrink-0">🐾 สัตว์เลี้ยง</button>',
            '<button type="button" id="b3dHotFruit" class="px-2 py-1 rounded-lg bg-purple-800/90 hover:bg-purple-700 text-white font-bold shrink-0">🔥 ผลไฟ</button>',
          '</div>',
          '<div class="flex items-center gap-1 shrink-0">',
            '<button type="button" id="b3dCamLeft" class="px-2 py-1 rounded-lg bg-slate-800 text-white font-bold">↺</button>',
            '<button type="button" id="b3dCamRight" class="px-2 py-1 rounded-lg bg-slate-800 text-white font-bold">↻</button>',
          '</div>',
        '</div>',

        // MODAL 1: HUB WARP MAP (6 INDEPENDENT ZONES — ONLY OPENABLE IN BLOX PLAZA)
        '<div id="b3dWarpOverlay" class="hidden absolute inset-2 z-50 bg-slate-950/95 backdrop-blur-md border-2 border-amber-400/80 rounded-2xl p-3 flex flex-col gap-2 overflow-y-auto shadow-2xl">',
          '<div class="flex justify-between items-center border-b border-slate-700 pb-2">',
            '<div>',
              '<div class="font-black text-amber-300 text-sm">🗺️ Blox Plaza — เลือกโลกผจญภัย (6 Independent Worlds)</div>',
              '<div class="text-[10px] text-slate-300">แต่ละโลกแยกฉาก ภารกิจ และเพลงประกอบอิสระ จบภารกิจจะสรุปรางวัลและกลับ Blox Plaza เสมอ</div>',
            '</div>',
            '<button type="button" id="b3dWarpClose" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs">✕</button>',
          '</div>',
          '<div id="b3dWarpGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>',
        '</div>',

        // MODAL 2: PLAYER PROFILE, INVENTORY, PETS & ACHIEVEMENTS
        '<div id="b3dInvOverlay" class="hidden absolute inset-2 z-50 bg-slate-950/95 backdrop-blur-md border-2 border-cyan-400/80 rounded-2xl p-3 flex flex-col gap-2.5 overflow-y-auto shadow-2xl">',
          '<div class="flex justify-between items-center border-b border-slate-700 pb-2">',
            '<div class="font-black text-cyan-300 text-sm">🎒 ข้อมูลผู้เล่น, กระเป๋า, ความก้าวหน้า & Achievements</div>',
            '<button type="button" id="b3dInvClose" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs">✕</button>',
          '</div>',
          '<div id="b3dInvBody" class="space-y-2.5 text-xs text-slate-200"></div>',
        '</div>',

        // MODAL 3: ZONE LOADING SCREEN (TRANSITION BETWEEN INDEPENDENT WORLDS)
        '<div id="b3dLoadOverlay" class="hidden absolute inset-0 z-50 bg-slate-950/96 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center gap-3">',
          '<div class="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>',
          '<div id="b3dLoadTitle" class="text-base sm:text-lg font-black text-yellow-300">🌍 กำลังเดินทางข้ามโลก...</div>',
          '<div id="b3dLoadSub" class="text-xs text-cyan-200 max-w-sm"></div>',
          '<div class="w-56 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-600">',
            '<div id="b3dLoadBar" class="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-200" style="width:20%"></div>',
          '</div>',
        '</div>',

        // MODAL 4: MISSION SUMMARY & MANDATORY RETURN TO BLOX PLAZA
        '<div id="b3dSummaryOverlay" class="hidden absolute inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-4">',
          '<div class="w-full max-w-sm rounded-2xl bg-slate-900 border-2 border-yellow-300/80 p-4 text-center space-y-3 shadow-2xl">',
            '<div id="b3dSumIcon" class="text-4xl">🏆</div>',
            '<div id="b3dSumHead" class="text-lg font-black text-yellow-300">ภารกิจสำเร็จ!</div>',
            '<div id="b3dSumDetail" class="text-xs text-slate-200 leading-relaxed"></div>',
            '<div class="grid grid-cols-2 gap-2 text-xs">',
              '<div class="rounded-xl bg-slate-800 p-2"><div class="text-slate-400">XP ที่ได้รับ</div><div id="b3dSumXp" class="text-lg font-black text-emerald-400">+0</div></div>',
              '<div class="rounded-xl bg-slate-800 p-2"><div class="text-slate-400">Gold ที่ได้รับ</div><div id="b3dSumGold" class="text-lg font-black text-amber-300">+0</div></div>',
            '</div>',
            '<div id="b3dSumBadges" class="hidden text-[11px] font-bold text-pink-300 bg-pink-950/60 border border-pink-400/40 rounded-xl p-2"></div>',
            '<button type="button" id="b3dSumReturnBtn" class="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-xl">🏠 กลับสู่ Blox Plaza</button>',
          '</div>',
        '</div>',

        // MODAL 5: BLOX FRUITS 3D BOSS QUIZ (USED BY islandZone.js)
        '<div id="b3dBossOverlay" class="hidden absolute inset-x-2 bottom-12 bg-slate-950/95 backdrop-blur-md border-2 border-purple-400 rounded-2xl p-3 space-y-2 z-40 shadow-2xl">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-extrabold text-amber-300">🍉 Blox Fruits 3D Battle • ตอบถูกปล่อยพลัง!</span>',
            '<button type="button" id="b3dBossClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div class="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-3 py-2 border border-purple-500/40">',
            '<div id="b3dBossQ" class="font-extrabold text-white text-base truncate">dragon</div>',
            '<div class="flex gap-1 shrink-0">',
              '<button type="button" id="b3dBossSpeak" class="px-2 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">🔊</button>',
              '<button type="button" id="b3dBossVoice" class="px-2 py-1 rounded-lg bg-pink-600 text-white text-xs font-bold">🎙️ พูด x2!</button>',
            '</div>',
          '</div>',
          '<div id="b3dBossChoices" class="grid grid-cols-3 gap-1.5"></div>',
          '<div id="b3dBossMsg" class="text-[11px] font-bold text-cyan-300 text-center"></div>',
        '</div>',

        // MODAL 6: FISHING CATCH ENGLISH QUIZ (USED BY pierZone.js)
        '<div id="b3dFishOverlay" class="hidden absolute inset-x-3 bottom-14 bg-slate-950/95 backdrop-blur-md border-2 border-cyan-400 rounded-2xl p-3 space-y-2 z-40 shadow-2xl text-center">',
          '<div class="flex justify-between items-center text-xs">',
            '<span id="b3dFishRarity" class="font-black text-yellow-300">🎣 ตกได้แล้ว!</span>',
            '<button type="button" id="b3dFishClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div id="b3dFishTitle" class="text-xl font-black text-white">🦈 SHARK</div>',
          '<div id="b3dFishHint" class="text-xs text-cyan-200">เลือกความหมายภาษาไทยเพื่อเก็บเข้าคอลเลกชัน!</div>',
          '<div id="b3dFishChoices" class="grid grid-cols-3 gap-1.5"></div>',
        '</div>',

        // MODAL 7: PET BARN SELECTOR
        '<div id="b3dPetOverlay" class="hidden absolute inset-x-3 bottom-14 bg-slate-950/95 backdrop-blur-md border-2 border-pink-400 rounded-2xl p-3 space-y-2.5 z-40 shadow-2xl">',
          '<div class="flex justify-between items-center text-xs">',
            '<span class="font-extrabold text-pink-300">🐾 โรงนาเปลี่ยนสัตว์เลี้ยง 3D (Pet Barn)</span>',
            '<button type="button" id="b3dPetClose" class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">✕</button>',
          '</div>',
          '<div id="b3dPetGrid" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>',
        '</div>',
      '</div>',

      // FOOTER CONTROLS & SELF-TEST BAR
      '<div class="flex items-center justify-between gap-2 text-[10px] text-slate-400 px-1 flex-wrap">',
        '<span>💡 PC: WASD เดิน • Space กระโดด • Shift วิ่งไว • F ขับรถ (Plaza) • H บีบแตร • ลากเมาส์หมุนกล้อง</span>',
        '<button type="button" id="b3dSelfTestBtn" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-bold">🧪 ทดสอบระบบ v10</button>',
      '</div>'
    ].join('');

    container.appendChild(view);
    bindStaticUiEvents();
    bindTouchJoystickAndCamera();
    bindKeyboard3d();
  }

  function bindStaticUiEvents() {
    document.getElementById('b3dBackBtn').addEventListener('click', () => {
      exitFullscreen3d();
      disposeBlox3D();
      if (typeof window.loadDashboard === 'function') window.loadDashboard();
      else if (typeof window.showView === 'function') window.showView('homeView');
    });

    document.getElementById('b3dAgeSel').addEventListener('change', (e) => {
      const B3D = window.Blox3D;
      if (!B3D || !B3D.DataStore) return;
      const d = B3D.DataStore.get();
      d.profile.ageMode = e.target.value;
      B3D.DataStore.save();
      if (engine) engine.refreshMissionHud();
    });

    document.getElementById('b3dFsBtnTop').addEventListener('click', toggleFullscreen3d);
    document.getElementById('b3dFsBtnIn').addEventListener('click', toggleFullscreen3d);

    document.getElementById('b3dBtnWarpMap').addEventListener('click', () => {
      if (engine) engine.openWarpMapModal();
    });
    document.getElementById('b3dWarpClose').addEventListener('click', () => {
      document.getElementById('b3dWarpOverlay').classList.add('hidden');
    });

    document.getElementById('b3dBtnExitZone').addEventListener('click', () => {
      const B3D = window.Blox3D;
      if (!B3D || !B3D.ZoneManager || B3D.ZoneManager.currentZoneId === 'plaza') return;
      B3D.Assets.playSfx('portal');
      B3D.ZoneManager.finishCurrentZone({
        status: 'exit',
        headline: '🚪 ออกจากโซนปัจจุบัน',
        detail: 'บันทึกความก้าวหน้าและข้อมูลผู้เล่นเรียบร้อยแล้ว กำลังพากลับสู่ Blox Plaza',
        xp: 0,
        gold: 0
      });
    });

    document.getElementById('b3dBtnInv').addEventListener('click', () => {
      if (engine) engine.openInventoryModal();
    });
    document.getElementById('b3dInvClose').addEventListener('click', () => {
      document.getElementById('b3dInvOverlay').classList.add('hidden');
    });

    document.getElementById('b3dSumReturnBtn').addEventListener('click', async () => {
      document.getElementById('b3dSummaryOverlay').classList.add('hidden');
      if (window.Blox3D && window.Blox3D.TeleportManager) {
        await window.Blox3D.TeleportManager.returnToHub('mission_summary');
      }
    });

    document.getElementById('b3dMuteBtn').addEventListener('click', () => {
      const B3D = window.Blox3D;
      if (!B3D || !B3D.Assets) return;
      const muted = B3D.Assets.Music.toggleMute();
      document.getElementById('b3dMuteBtn').textContent = muted ? '🔇' : '🎵';
    });

    document.getElementById('b3dVolSlider').addEventListener('input', (e) => {
      const B3D = window.Blox3D;
      if (!B3D || !B3D.Assets) return;
      const v = Number(e.target.value) / 100;
      B3D.Assets.Music.setVolume(v);
      if (v > 0 && B3D.Assets.Music.muted) {
        B3D.Assets.Music.setMuted(false);
        document.getElementById('b3dMuteBtn').textContent = '🎵';
      }
    });

    document.getElementById('b3dSpeakBtn').addEventListener('click', () => {
      if (engine) engine.speakCurrentMission(false);
    });
    document.getElementById('b3dSpeakSlow').addEventListener('click', () => {
      if (engine) engine.speakCurrentMission(true);
    });

    document.getElementById('b3dHotCar').addEventListener('click', () => {
      if (engine) engine.toggleCar();
    });
    document.getElementById('b3dHotPet').addEventListener('click', () => {
      if (engine) engine.openPetBarnModal();
    });
    document.getElementById('b3dHotFruit').addEventListener('click', () => {
      const B3D = window.Blox3D;
      if (!B3D || !B3D.DataStore || !B3D.Assets) return;
      const d = B3D.DataStore.get();
      d.inventory.fruitIdx = ((d.inventory.fruitIdx || 0) + 1) % B3D.Assets.FRUITS_3D.length;
      B3D.DataStore.save();
      const fr = B3D.Assets.FRUITS_3D[d.inventory.fruitIdx];
      document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name;
      B3D.Assets.playSfx('pickup');
    });

    document.getElementById('b3dCamLeft').addEventListener('click', () => { if (engine) engine.camYaw -= 0.5; });
    document.getElementById('b3dCamRight').addEventListener('click', () => { if (engine) engine.camYaw += 0.5; });

    const bindActionBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      let lastFire = 0;
      const fire = (e) => {
        if (e && e.cancelable) e.preventDefault();
        if (e) e.stopPropagation();
        const now = performance.now();
        if (now - lastFire < 130) return;
        lastFire = now;
        el.classList.add('b3d-btn-pressed');
        setTimeout(() => el.classList.remove('b3d-btn-pressed'), 140);
        fn();
      };
      el.addEventListener('touchstart', fire, { passive: false });
      el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') fire(e); });
      el.addEventListener('click', () => { if (performance.now() - lastFire >= 350) fire(); });
    };

    bindActionBtn('b3dBtnJump', () => { if (engine) engine.triggerJump(); });
    bindActionBtn('b3dBtnBoost', () => { if (engine) engine.triggerBoost(); });
    bindActionBtn('b3dCtxBtn', () => { if (engine) engine.triggerContextAction(); });

    document.getElementById('b3dBossClose').addEventListener('click', () => {
      document.getElementById('b3dBossOverlay').classList.add('hidden');
      if (window.Blox3D && window.Blox3D.Assets) window.Blox3D.Assets.stopMic();
    });
    document.getElementById('b3dPetClose').addEventListener('click', () => {
      document.getElementById('b3dPetOverlay').classList.add('hidden');
    });

    document.getElementById('b3dSelfTestBtn').addEventListener('click', () => runBlox3DSelfTests());

    document.addEventListener('fullscreenchange', syncNativeFsState3d);
    document.addEventListener('webkitfullscreenchange', syncNativeFsState3d);
  }

  // ==================== 3. HYBRID FULLSCREEN (DESKTOP + ANDROID + IOS SAFARI) ====================
  function clearFsInlineBox3d(wrap) {
    if (!wrap) return;
    ['left', 'top', 'width', 'height', 'right', 'bottom'].forEach((k) => { wrap.style[k] = ''; });
  }

  function syncFsVisualBox3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    if (!wrap) return;
    const isNativeFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFullscreen3d && !isNativeFs) {
      const vv = window.visualViewport;
      const vw = Math.round((vv && vv.width) ? vv.width : window.innerWidth);
      const vh = Math.round((vv && vv.height) ? vv.height : window.innerHeight);
      const vTop = Math.round((vv && typeof vv.offsetTop === 'number') ? vv.offsetTop : 0);
      const vLeft = Math.round((vv && typeof vv.offsetLeft === 'number') ? vv.offsetLeft : 0);
      wrap.style.setProperty('left', vLeft + 'px', 'important');
      wrap.style.setProperty('top', vTop + 'px', 'important');
      wrap.style.setProperty('width', vw + 'px', 'important');
      wrap.style.setProperty('height', vh + 'px', 'important');
      wrap.style.setProperty('right', 'auto', 'important');
      wrap.style.setProperty('bottom', 'auto', 'important');
    } else {
      clearFsInlineBox3d(wrap);
    }
  }

  function resize3dViewport() {
    if (!engine) return;
    syncFsVisualBox3d();
    const wrap = document.getElementById('b3dViewportWrap');
    const mount = document.getElementById('b3dCanvasMount');
    if (!mount || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const nw = Math.round(rect.width || wrap.clientWidth || mount.clientWidth || window.innerWidth);
    const nh = Math.round(rect.height || wrap.clientHeight || mount.clientHeight || window.innerHeight);
    if (nw > 0 && nh > 0) {
      const isShortLandscape = (nw > nh * 1.35) && (nh < 520);
      const targetFov = isShortLandscape ? 65 : 58;
      if (engine.camera.fov !== targetFov || engine.lastW !== nw || engine.lastH !== nh) {
        engine.lastW = nw;
        engine.lastH = nh;
        engine.isShortLandscape = isShortLandscape;
        engine.camera.fov = targetFov;
        engine.camera.aspect = nw / nh;
        engine.camera.updateProjectionMatrix();
        engine.renderer.setSize(nw, nh, false);
      }
    }
  }

  function scheduleResize3d() {
    resize3dViewport();
    [100, 280, 550, 900].forEach((ms) => setTimeout(resize3dViewport, ms));
  }

  function updateFsButtons3d() {
    const b1 = document.getElementById('b3dFsBtnTop');
    const b2 = document.getElementById('b3dFsBtnIn');
    if (b1) b1.textContent = isFullscreen3d ? '✕ ออกเต็มจอ' : '⛶ เต็มจอ';
    if (b2) b2.textContent = isFullscreen3d ? '✕' : '⛶';
  }

  function toggleFullscreen3d() {
    if (isFullscreen3d) exitFullscreen3d();
    else enterFullscreen3d();
  }

  function enterFullscreen3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    if (!wrap) return;
    savedScrollY3d = window.scrollY || 0;
    isFullscreen3d = true;
    wrap.classList.add('b3d-fullscreen-active');
    document.body.style.overflow = 'hidden';
    try { window.scrollTo(0, 0); } catch (e) {}
    try {
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {});
      else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    } catch (e) {}
    updateFsButtons3d();
    scheduleResize3d();
  }

  function exitFullscreen3d() {
    const wrap = document.getElementById('b3dViewportWrap');
    isFullscreen3d = false;
    if (wrap) {
      wrap.classList.remove('b3d-fullscreen-active');
      clearFsInlineBox3d(wrap);
    }
    document.body.style.overflow = '';
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (e) {}
    try { window.scrollTo(0, savedScrollY3d || 0); } catch (e) {}
    updateFsButtons3d();
    scheduleResize3d();
  }

  function syncNativeFsState3d() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl && isFullscreen3d) {
      const wrap = document.getElementById('b3dViewportWrap');
      if (wrap) {
        wrap.classList.remove('b3d-fullscreen-active');
        clearFsInlineBox3d(wrap);
      }
      document.body.style.overflow = '';
      isFullscreen3d = false;
      updateFsButtons3d();
      scheduleResize3d();
    } else if (fsEl) {
      scheduleResize3d();
    }
  }

  // ==================== 4. INPUT BINDINGS (KEYBOARD + MULTI-TOUCH) ====================
  function bindKeyboard3d() {
    window.addEventListener('keydown', (e) => {
      if (!engine || !engine.running) return;
      const k = e.key.toLowerCase();
      keys3d[k] = true;
      if (k === ' ' || e.code === 'Space') { e.preventDefault(); engine.triggerJump(); }
      if (k === 'shift') engine.triggerBoost();
      if (k === 'f') engine.toggleCar();
      if (k === 'h' && engine.inCar) engine.honkHorn();
    });
    window.addEventListener('keyup', (e) => { keys3d[e.key.toLowerCase()] = false; });
  }

  function bindTouchJoystickAndCamera() {
    const pad = document.getElementById('b3dJoyPad');
    const base = document.getElementById('b3dJoyBase');
    const knob = document.getElementById('b3dJoyKnob');
    const mount = document.getElementById('b3dCanvasMount');

    function updateJoy(cx, cy) {
      const rect = base.getBoundingClientRect();
      const ox = rect.left + rect.width / 2;
      const oy = rect.top + rect.height / 2;
      const maxR = Math.max(24, rect.width * 0.38);
      let dx = cx - ox;
      let dy = cy - oy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      joy3d.dx = dx / maxR;
      joy3d.dy = dy / maxR;
    }

    function resetJoy() {
      joy3d.active = false; joy3d.id = null; joy3d.dx = 0; joy3d.dy = 0;
      knob.style.transform = 'translate(0px,0px)';
    }

    pad.addEventListener('touchstart', (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (joy3d.active) return;
      const t = e.changedTouches[0];
      if (!t) return;
      joy3d.active = true; joy3d.id = t.identifier;
      updateJoy(t.clientX, t.clientY);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!engine || !engine.running) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (joy3d.active && t.identifier === joy3d.id) {
          if (e.cancelable) e.preventDefault();
          updateJoy(t.clientX, t.clientY);
        } else if (orbit3d.active && t.identifier === orbit3d.id) {
          const dx = t.clientX - orbit3d.lastX;
          orbit3d.lastX = t.clientX;
          engine.camYaw -= dx * 0.0085;
        }
      }
    }, { passive: false });

    const onTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (joy3d.active && t.identifier === joy3d.id) resetJoy();
        if (orbit3d.active && t.identifier === orbit3d.id) { orbit3d.active = false; orbit3d.id = null; }
      }
    };
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    mount.addEventListener('touchstart', (e) => {
      if (!engine || !engine.running) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (!orbit3d.active && (!joy3d.active || t.identifier !== joy3d.id)) {
          orbit3d.active = true; orbit3d.id = t.identifier; orbit3d.lastX = t.clientX;
          break;
        }
      }
    }, { passive: true });

    pad.addEventListener('mousedown', (e) => {
      e.preventDefault(); e.stopPropagation();
      joy3d.active = true; joy3d.id = 'mouse'; updateJoy(e.clientX, e.clientY);
    });
    mount.addEventListener('mousedown', (e) => {
      orbit3d.active = true; orbit3d.id = 'mouse'; orbit3d.lastX = e.clientX;
    });
    window.addEventListener('mousemove', (e) => {
      if (!engine || !engine.running) return;
      if (joy3d.active && joy3d.id === 'mouse') updateJoy(e.clientX, e.clientY);
      else if (orbit3d.active && orbit3d.id === 'mouse') {
        const dx = e.clientX - orbit3d.lastX;
        orbit3d.lastX = e.clientX;
        engine.camYaw -= dx * 0.0085;
      }
    });
    window.addEventListener('mouseup', () => {
      if (joy3d.id === 'mouse') resetJoy();
      if (orbit3d.id === 'mouse') { orbit3d.active = false; orbit3d.id = null; }
    });
  }

  // ==================== 5. BLOX3D RUNTIME ENGINE CORE ====================
  class Blox3DEngine {
    constructor(THREE) {
      this.THREE = THREE;
      this.B3D = window.Blox3D;
      this.running = true;
      this.scene = null;
      this.avatar = null;
      this.pet = null;
      this.guideArrow = null;

      this.inCar = false;
      this.carried = null;
      this.ctxActionObj = null;
      this.vfx = [];

      this.camYaw = 0;
      this.physY = 0.25;
      this.vy = 0;
      this.onGround = true;
      this.boostTimer = 0;
      this.walkCycle = 0;
      this.elapsed = 0;
      this.hp = 100;
      this.maxHp = 100;
      this.lives = 2;
      this.invulnTimer = 0;

      this.lastW = 0;
      this.lastH = 0;
      this.isShortLandscape = false;
      this.resizeTick = 0;
      this.slowFrames = 0;
      this.pixelRatioCap = Math.min(1.75, window.devicePixelRatio || 1);

      this.petQuest = null;
      this.labelPool = [];
      this.lastTs = performance.now();
      this.rafId = null;

      // WebGLRenderer Setup
      const mount = document.getElementById('b3dCanvasMount');
      mount.innerHTML = '';
      const W = mount.clientWidth || 540;
      const H = mount.clientHeight || 500;

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(W, H, false);
      this.renderer.setPixelRatio(this.pixelRatioCap);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      mount.appendChild(this.renderer.domElement);

      this.camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 340);

      // Subscribe DataStore updates to HUD
      this.unsubStore = this.B3D.DataStore.subscribe(() => this.updatePlayerHud());

      // Resize hooks
      this.onResize = () => scheduleResize3d();
      window.addEventListener('resize', this.onResize);
      window.addEventListener('orientationchange', this.onResize);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this.onResize);
        window.visualViewport.addEventListener('scroll', this.onResize);
      }

      this.assignNewPetQuest();
    }

    resetPlayerStateForZone(freshScene, zoneId) {
      const T = this.THREE;
      const A = this.B3D.Assets;
      const d = this.B3D.DataStore.get();

      this.scene = freshScene;
      this.inCar = false;
      this.carried = null;
      this.ctxActionObj = null;
      this.vfx = [];
      this.boostTimer = 0;
      this.vy = 0;
      this.onGround = true;

      const hc = document.getElementById('b3dHotCarry');
      if (hc) hc.textContent = '🎒 มือว่าง';
      const hcar = document.getElementById('b3dHotCar');
      if (hcar) hcar.textContent = '🚗 เรียกรถ';

      // สร้าง Avatar, Pet และ Guide Arrow ใหม่สำหรับ Scene นี้โดยเฉพาะ
      this.avatar = A.buildBlockyAvatar3D(0x2563eb, 0xdc2626);
      freshScene.add(this.avatar);

      this.pet = A.buildPetModel3D(d.pets.equippedType || 'dragon', d.pets.colorHex || 0xfacc15);
      freshScene.add(this.pet);

      this.guideArrow = new T.Group();
      const cone = new T.Mesh(new T.ConeGeometry(0.55, 1.35, 4), new T.MeshBasicMaterial({ color: 0xfde047 }));
      cone.rotation.x = Math.PI / 2;
      this.guideArrow.add(cone);
      this.guideArrow.visible = false;
      freshScene.add(this.guideArrow);

      // ซ่อนทุกป้ายใน DOM Pool ทันทีไม่ให้ค้างจากโซนเก่า
      this.hideAllPoolLabels();
    }

    placePlayerAt(x, y, z, yaw) {
      this.physY = y;
      this.vy = 0;
      this.onGround = true;
      if (this.avatar) {
        this.avatar.position.set(x, y, z);
        this.avatar.rotation.y = yaw || 0;
      }
      if (this.pet) {
        this.pet.position.set(x - 2.2, y + 1.5, z + 2.2);
      }
      const zid = this.B3D.ZoneManager.currentZoneId;
      this.camYaw = zid === 'plaza' ? 0 : ((yaw || 0) - Math.PI);
    }

    onZoneMounted(zoneId, instance) {
      const meta = this.B3D.ZONE_META[zoneId] || { icon: '🌍', thName: zoneId };
      const isHub = Boolean(instance && instance.isHub);

      // ปิดทุก Modal ชั่วคราว
      ['b3dWarpOverlay', 'b3dInvOverlay', 'b3dSummaryOverlay', 'b3dBossOverlay', 'b3dFishOverlay', 'b3dPetOverlay'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });

      const zTitle = document.getElementById('b3dZoneName');
      if (zTitle) zTitle.textContent = meta.icon + ' ' + meta.thName;

      // บังคับกฎ Hub: ปุ่มวาร์ป 6 โซนแสดงเฉพาะใน Plaza / ปุ่มกลับ Plaza แสดงเฉพาะนอก Plaza
      const warpBtn = document.getElementById('b3dBtnWarpMap');
      const exitBtn = document.getElementById('b3dBtnExitZone');
      if (warpBtn) warpBtn.classList.toggle('hidden', !isHub);
      if (exitBtn) exitBtn.classList.toggle('hidden', isHub);

      // ปุ่มรถแสดงเฉพาะโซนที่อนุญาต (Blox Plaza)
      const carBtn = document.getElementById('b3dHotCar');
      if (carBtn) carBtn.classList.toggle('hidden', !instance.allowCar);

      // แสดงแถบ HP เฉพาะโซนที่มีอันตราย (Forest, Desert, Island)
      const hpWrap = document.getElementById('b3dHpWrap');
      if (hpWrap) {
        const showHp = !isHub && instance.lives < 50;
        hpWrap.classList.toggle('hidden', !showHp);
        hpWrap.classList.toggle('flex', showHp);
      }

      this.updatePlayerHud();
      this.refreshMissionHud();
      scheduleResize3d();
    }

    updatePlayerHud() {
      const d = this.B3D.DataStore.get();
      const lv = document.getElementById('b3dHudLv');
      const gd = document.getElementById('b3dHudGold');
      const inv = document.getElementById('b3dHudInv');
      const mp = document.getElementById('b3dHudMp');
      const hpTxt = document.getElementById('b3dHpTxt');
      const lvTxt = document.getElementById('b3dLivesTxt');

      if (lv) lv.textContent = d.stats.level;
      if (gd) gd.textContent = d.stats.gold;
      if (inv) inv.textContent = this.B3D.DataStore.getTotalInventoryCount();
      if (mp) mp.textContent = '👥 ' + this.B3D.Multiplayer.getPlayerCount();
      if (hpTxt) hpTxt.textContent = Math.max(0, Math.round(this.hp));
      if (lvTxt) lvTxt.textContent = Math.max(0, this.lives);
    }

    refreshMissionHud() {
      const zone = this.B3D.ZoneManager.currentZone;
      if (!zone || typeof zone.getMissionInfo !== 'function') return;
      const info = zone.getMissionInfo();
      const tag = document.getElementById('b3dMissionTag');
      const txt = document.getElementById('b3dMissionText');
      if (tag && info.tag) tag.textContent = info.tag;
      if (txt && info.text) txt.textContent = info.text;
    }

    speakCurrentMission(slow) {
      const zone = this.B3D.ZoneManager.currentZone;
      if (!zone || typeof zone.getMissionInfo !== 'function') return;
      const info = zone.getMissionInfo();
      if (info && info.speak) this.B3D.Assets.speak(info.speak, slow);
    }

    setLoadingOverlay(show, title, sub, pct) {
      const ov = document.getElementById('b3dLoadOverlay');
      if (!ov) return;
      ov.classList.toggle('hidden', !show);
      if (show) {
        if (title) document.getElementById('b3dLoadTitle').textContent = title;
        if (sub !== undefined) document.getElementById('b3dLoadSub').textContent = sub;
        if (typeof pct === 'number') document.getElementById('b3dLoadBar').style.width = Math.max(5, Math.min(100, pct)) + '%';
      }
    }

    showMissionSummaryModal(sum) {
      const ov = document.getElementById('b3dSummaryOverlay');
      if (!ov) return;
      document.getElementById('b3dSumIcon').textContent = sum.status === 'success' ? '🏆' : (sum.status === 'failed' ? '💔' : (sum.icon || '🏠'));
      document.getElementById('b3dSumHead').textContent = sum.headline || 'จบภารกิจแล้ว';
      document.getElementById('b3dSumDetail').textContent = sum.detail || '';
      document.getElementById('b3dSumXp').textContent = '+' + (sum.xp || 0);
      document.getElementById('b3dSumGold').textContent = '+' + (sum.gold || 0);

      const badgeBox = document.getElementById('b3dSumBadges');
      const notes = [];
      if (sum.leveledUp) notes.push('🎉 LEVEL UP! เลื่อนเลเวลแล้ว!');
      (sum.newAchievements || []).forEach((a) => notes.push('🎖️ ปลดล็อก: ' + a.label));
      if (notes.length > 0) {
        badgeBox.textContent = notes.join(' • ');
        badgeBox.classList.remove('hidden');
      } else {
        badgeBox.classList.add('hidden');
      }

      if (sum.status === 'failed') this.B3D.Assets.Music.setSituation('defeat');
      ov.classList.remove('hidden');
    }

    showBanner(text, cls) {
      const wrap = document.getElementById('b3dBanner');
      const txt = document.getElementById('b3dBannerTxt');
      if (!wrap || !txt) return;
      txt.textContent = text;
      txt.className = 'inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl ' + (cls || 'bg-slate-800 text-white');
      wrap.classList.remove('hidden');
      clearTimeout(wrap._t);
      wrap._t = setTimeout(() => wrap.classList.add('hidden'), 2400);
    }

    damagePlayer(amount, reason) {
      if (this.invulnTimer > 0) return;
      this.invulnTimer = 1.6;
      this.hp = Math.max(0, this.hp - amount);
      this.updatePlayerHud();
      if (this.hp <= 0) {
        this.B3D.ZoneManager.handlePlayerDeath(reason);
      }
    }

    setCarried(kind, spec, mesh, labelTxt) {
      if (!this.avatar || !this.avatar.userData.carrySlot) return;
      const slot = this.avatar.userData.carrySlot;
      while (slot.children.length > 0) slot.remove(slot.children[0]);
      slot.add(mesh);
      this.carried = { kind, spec };
      const hc = document.getElementById('b3dHotCarry');
      if (hc) hc.textContent = labelTxt || '🎒 ถือไอเทม';
    }

    clearCarried() {
      if (!this.avatar || !this.avatar.userData.carrySlot) return;
      const slot = this.avatar.userData.carrySlot;
      while (slot.children.length > 0) slot.remove(slot.children[0]);
      this.carried = null;
      const hc = document.getElementById('b3dHotCarry');
      if (hc) hc.textContent = '🎒 มือว่าง';
    }

    spawnBurst(pos, colorHex) {
      if (!this.scene) return;
      const T = this.THREE;
      for (let i = 0; i < 12; i++) {
        const p = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5), new T.MeshBasicMaterial({ color: colorHex }));
        p.position.copy(pos);
        this.scene.add(p);
        this.vfx.push({
          mesh: p,
          vx: (Math.random() - 0.5) * 13,
          vy: 4 + Math.random() * 8,
          vz: (Math.random() - 0.5) * 13,
          life: 0.7
        });
      }
    }

    triggerJump() {
      if (!this.running || !this.onGround) return;
      this.vy = this.inCar ? 10.8 : 14.8;
      this.onGround = false;
      this.B3D.Assets.playSfx('jump');
      this.progressPetQuest('jump');
    }

    triggerBoost() {
      if (!this.running || this.boostTimer > 0.2) return;
      this.boostTimer = 2.8;
      this.B3D.Assets.playSfx('boost');
      this.showBanner(this.inCar ? '🔥 TURBO CAR BOOST!!' : '⚡ SPEED BOOST!!', 'bg-amber-400 text-slate-950');
    }

    triggerContextAction() {
      const zone = this.B3D.ZoneManager.currentZone;
      if (!zone || !this.ctxActionObj || typeof zone.onContextAction !== 'function') return;
      zone.onContextAction(this.ctxActionObj.id, this);
    }

    toggleCar() {
      const zone = this.B3D.ZoneManager.currentZone;
      if (!zone || !zone.allowCar || !zone.car3d) {
        this.showBanner('🚗 ขับรถซูเปอร์คาร์ได้เฉพาะในลานกลาง Blox Plaza ครับ', 'bg-amber-400 text-slate-950');
        return;
      }
      if (this.inCar) {
        this.inCar = false;
        this.avatar.position.x -= 2.5;
        document.getElementById('b3dHotCar').textContent = '🚗 เรียกรถ';
        this.B3D.Assets.playSfx('pop');
        this.showBanner('🚶 ลงจากซูเปอร์คาร์แล้ว', 'bg-slate-700 text-white');
      } else {
        zone.car3d.position.set(this.avatar.position.x, 0.25, this.avatar.position.z);
        zone.car3d.rotation.y = this.avatar.rotation.y;
        this.inCar = true;
        document.getElementById('b3dHotCar').textContent = '🚶 ลงรถ';
        this.honkHorn();
        this.showBanner('🏎️ ขึ้นซูเปอร์คาร์ 3D แล้ว! ขับเก็บเหรียญ A–Z เลย!', 'bg-rose-500 text-white');
        this.progressPetQuest('drive');
      }
    }

    honkHorn() {
      this.B3D.Assets.playSfx('horn');
      this.B3D.Assets.speak('Beep beep! Let us drive!', false);
      this.progressPetQuest('horn');
    }

    openWarpMapModal() {
      if (this.B3D.ZoneManager.currentZoneId !== 'plaza') {
        this.showBanner('🚫 ห้ามวาร์ปข้ามโซนโดยตรง กรุณากลับ Blox Plaza ก่อนครับ', 'bg-rose-600 text-white');
        return;
      }
      const grid = document.getElementById('b3dWarpGrid');
      const store = this.B3D.DataStore;
      const zones = ['forest', 'desert', 'island', 'cafe', 'obby', 'pier'];

      grid.innerHTML = zones.map((zid) => {
        const m = this.B3D.ZONE_META[zid];
        const status = store.getZoneStatusText(zid);
        return (
          '<button type="button" data-enterzone="' + zid + '" class="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 hover:border-yellow-300 text-left transition flex flex-col gap-1">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="font-black text-white text-sm">' + m.icon + ' ' + m.thName + '</span>' +
              '<span class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[10px]">เข้าโซน ▶</span>' +
            '</div>' +
            '<div class="text-[11px] text-slate-300 leading-snug">' + m.desc + '</div>' +
            '<div class="text-[10px] font-bold text-amber-300 pt-0.5">📊 ' + status + '</div>' +
          '</button>'
        );
      }).join('');

      grid.querySelectorAll('[data-enterzone]').forEach((btn) => {
        btn.onclick = () => {
          document.getElementById('b3dWarpOverlay').classList.add('hidden');
          if (this.inCar) this.toggleCar();
          this.B3D.Assets.playSfx('portal');
          this.B3D.TeleportManager.enterZoneFromHub(btn.dataset.enterzone);
        };
      });
      document.getElementById('b3dWarpOverlay').classList.remove('hidden');
    }

    openInventoryModal() {
      const store = this.B3D.DataStore;
      const d = store.get();
      const petSpec = this.B3D.Assets.PET_TYPES_3D.find((p) => p.id === d.pets.equippedType) || this.B3D.Assets.PET_TYPES_3D[0];
      const invHtml = d.inventory.items.length > 0
        ? d.inventory.items.map((it) => '<span class="px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 font-bold">' + it.icon + ' ' + it.name + ' ×' + it.qty + '</span>').join('')
        : '<span class="text-slate-400">ยังไม่มีไอเทมสะสม ลองออกผจญภัยใน 6 โซนดูครับ!</span>';

      const eggHtml = d.inventory.pendingEgg
        ? '<div class="p-2 rounded-xl bg-sky-950/70 border border-sky-400/50 text-sky-200 font-bold">🥚 มีไข่รอฟัก: ' + d.inventory.pendingEgg.icon + ' ' + d.inventory.pendingEgg.colorName + ' ' + d.inventory.pendingEgg.word + ' (นำไปวางที่แท่นสีฟ้าใน Blox Plaza!)</div>'
        : '';

      const zonesHtml = ['forest', 'desert', 'island', 'cafe', 'obby', 'pier'].map((z) => {
        const m = this.B3D.ZONE_META[z];
        return '<div class="flex justify-between bg-slate-900/90 px-2.5 py-1.5 rounded-lg border border-slate-800"><span>' + m.icon + ' ' + m.thName + '</span><span class="text-amber-300 font-bold">' + store.getZoneStatusText(z) + '</span></div>';
      }).join('');

      const histHtml = d.questHistory.slice(0, 5).map((q) =>
        '<div class="flex justify-between text-[11px] bg-slate-900/70 px-2 py-1 rounded"><span>' + q.title + '</span><span class="text-emerald-300">+' + q.xp + 'XP / +' + q.gold + 'G</span></div>'
      ).join('') || '<div class="text-slate-400">ยังไม่มีประวัติภารกิจ</div>';

      document.getElementById('b3dInvBody').innerHTML = [
        '<div class="grid grid-cols-3 gap-2 text-center">',
          '<div class="p-2 rounded-xl bg-slate-900 border border-slate-700"><div class="text-[10px] text-slate-400">ผู้เล่น</div><div class="font-black text-white truncate">' + d.profile.displayName + '</div><div class="text-[10px] text-cyan-300">Lv.' + d.stats.level + ' (' + d.stats.xp + ' XP)</div></div>',
          '<div class="p-2 rounded-xl bg-slate-900 border border-slate-700"><div class="text-[10px] text-slate-400">Gold</div><div class="font-black text-amber-300 text-base">💰 ' + d.stats.gold + '</div></div>',
          '<div class="p-2 rounded-xl bg-slate-900 border border-slate-700"><div class="text-[10px] text-slate-400">สัตว์เลี้ยง</div><div class="font-black text-pink-300">' + petSpec.icon + ' ' + petSpec.th + '</div></div>',
        '</div>',
        eggHtml,
        '<div><div class="font-bold text-amber-300 mb-1">🎒 กระเป๋าไอเทม (Inventory)</div><div class="flex flex-wrap gap-1.5">' + invHtml + '</div></div>',
        '<div><div class="font-bold text-cyan-300 mb-1">🌍 ความก้าวหน้าทั้ง 6 โลก (Zone Progress)</div><div class="space-y-1">' + zonesHtml + '</div></div>',
        '<div><div class="font-bold text-pink-300 mb-1">🎖️ Achievements (' + d.achievements.length + '/7)</div><div class="text-[11px] text-slate-300">' + (d.achievements.join(' • ') || 'ยังไม่ได้ปลดล็อก') + '</div></div>',
        '<div><div class="font-bold text-emerald-300 mb-1">📜 ประวัติภารกิจล่าสุด</div><div class="space-y-1">' + histHtml + '</div></div>'
      ].join('');

      document.getElementById('b3dInvOverlay').classList.remove('hidden');
    }

    openPetBarnModal() {
      const A = this.B3D.Assets;
      const store = this.B3D.DataStore;
      const d = store.get();
      const grid = document.getElementById('b3dPetGrid');
      grid.innerHTML = A.PET_TYPES_3D.map((p) => {
        const active = d.pets.equippedType === p.id;
        return '<button type="button" data-petpick="' + p.id + '" class="p-2.5 rounded-xl border-2 text-center transition ' +
          (active ? 'bg-pink-600/80 border-yellow-300 text-white' : 'bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700') + '">' +
          '<div class="text-2xl">' + p.icon + '</div>' +
          '<div class="text-xs font-extrabold">' + p.name + '</div>' +
          '<div class="text-[10px] text-amber-200">' + p.th + '</div>' +
        '</button>';
      }).join('');

      grid.querySelectorAll('[data-petpick]').forEach((btn) => {
        btn.onclick = () => {
          const spec = A.PET_TYPES_3D.find((x) => x.id === btn.dataset.petpick) || A.PET_TYPES_3D[0];
          d.pets.equippedType = spec.id;
          d.pets.colorHex = spec.defaultHex;
          store.save();
          if (this.scene && this.pet) {
            const oldPos = this.pet.position.clone();
            this.scene.remove(this.pet);
            this.pet = A.buildPetModel3D(spec.id, spec.defaultHex);
            this.pet.position.copy(oldPos);
            this.scene.add(this.pet);
          }
          A.playSfx('hatch');
          A.speak('Hello! I am your ' + spec.name + '!', false);
          this.showBanner('🐾 เปลี่ยนคู่หูเป็น ' + spec.icon + ' ' + spec.name + ' แล้ว!', 'bg-pink-400 text-slate-950');
          document.getElementById('b3dPetOverlay').classList.add('hidden');
        };
      });
      document.getElementById('b3dPetOverlay').classList.remove('hidden');
    }

    assignNewPetQuest() {
      const quests = [
        { kind: 'jump', target: 3, prog: 0, en: 'Jump 3 times with me!' },
        { kind: 'drive', target: 1, prog: 0, en: 'Drive the red car in Plaza!' },
        { kind: 'cafe', target: 1, prog: 0, en: 'Serve food at Blox Cafe!' },
        { kind: 'fish', target: 1, prog: 0, en: 'Catch a fish at the Pier!' }
      ];
      this.petQuest = quests[Math.floor(Math.random() * quests.length)];
      this.updatePetQuestPill();
    }

    updatePetQuestPill() {
      const pill = document.getElementById('b3dPetQuestPill');
      if (!pill || !this.petQuest) return;
      pill.classList.remove('hidden');
      pill.textContent = '🐾 คู่หูอ้อน: ' + this.petQuest.en + ' (' + this.petQuest.prog + '/' + this.petQuest.target + ')';
    }

    progressPetQuest(kind) {
      if (!this.petQuest) return;
      const q = this.petQuest;
      if (q.kind !== kind && !(q.kind === 'drive' && kind === 'horn')) return;
      q.prog += 1;
      if (q.prog >= q.target) {
        this.B3D.Assets.playSfx('hatch');
        if (this.pet) this.spawnBurst(this.pet.position.clone(), 0xf472b6);
        this.B3D.Assets.speak('Yay! Thank you best friend!', false);
        this.showBanner('🐾 คู่หูดีใจมาก! ทำภารกิจสัตว์เลี้ยงสำเร็จ +25 Gold!', 'bg-pink-400 text-slate-950');
        this.B3D.DataStore.claimReward('petq_' + q.kind + '_' + Date.now(), {
          zoneId: this.B3D.ZoneManager.currentZoneId || 'plaza',
          title: 'ภารกิจสัตว์เลี้ยงคู่หู (' + q.kind + ')',
          status: 'success',
          xp: 25,
          gold: 25
        });
        this.assignNewPetQuest();
      } else {
        this.updatePetQuestPill();
      }
    }

    // ==================== DOM LABEL POOL (ZERO INNERHTML THRASHING) ====================
    hideAllPoolLabels() {
      for (let i = 0; i < this.labelPool.length; i++) {
        this.labelPool[i].style.display = 'none';
      }
    }

    renderPooledLabels(labelSpecs) {
      const layer = document.getElementById('b3dLabelsLayer');
      if (!layer) return;
      const W = layer.clientWidth;
      const H = layer.clientHeight;
      let used = 0;

      for (let i = 0; i < labelSpecs.length; i++) {
        const sp = labelSpecs[i];
        if (!sp || !sp.pos) continue;
        const v = sp.pos.clone().project(this.camera);
        if (v.z > 1) continue;
        const sx = (v.x * 0.5 + 0.5) * W;
        const sy = (-v.y * 0.5 + 0.5) * H;
        if (sx < -50 || sx > W + 50 || sy < 42 || sy > H - 28) continue;

        let el = this.labelPool[used];
        if (!el) {
          el = document.createElement('div');
          layer.appendChild(el);
          this.labelPool.push(el);
        }
        const cls = 'b3d-pool-lbl whitespace-nowrap px-2 py-0.5 rounded-lg text-[10px] font-extrabold shadow ' + (sp.cls || '');
        if (el.className !== cls) el.className = cls;
        if (el.textContent !== sp.text) el.textContent = sp.text;
        el.style.display = 'block';
        el.style.transform = 'translate3d(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px,0) translate(-50%,-100%)';
        used++;
      }

      for (let j = used; j < this.labelPool.length; j++) {
        this.labelPool[j].style.display = 'none';
      }
    }

    // ==================== MAIN 60FPS LOOP ====================
    start() {
      const tick = (ts) => {
        if (!this.running) return;
        const rawDt = (ts - this.lastTs) / 1000;
        const dt = Math.min(0.05, Math.max(0.005, rawDt));
        this.lastTs = ts;
        this.elapsed += dt;

        // Auto-optimize pixelRatio on slower mobile devices
        if (rawDt > 0.042 && this.pixelRatioCap > 1.0) {
          this.slowFrames++;
          if (this.slowFrames > 45) {
            this.pixelRatioCap = 1.0;
            this.renderer.setPixelRatio(1.0);
            this.slowFrames = 0;
          }
        } else {
          this.slowFrames = Math.max(0, this.slowFrames - 1);
        }

        this.resizeTick = (this.resizeTick + 1) % 14;
        if (this.resizeTick === 0) resize3dViewport();

        this.step(dt);
        if (this.scene) {
          this.renderer.render(this.scene, this.camera);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    step(dt) {
      const zm = this.B3D.ZoneManager;
      const zone = zm.currentZone;
      if (!zone || !this.avatar || zm.isTransitioning) return;

      if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (keys3d['q']) this.camYaw += 2.1 * dt;
      if (keys3d['e']) this.camYaw -= 2.1 * dt;

      // 1. Movement & Bounds Clamping per Zone
      let inX = joy3d.dx;
      let inZ = joy3d.dy;
      if (keys3d['w'] || keys3d['arrowup']) inZ -= 1;
      if (keys3d['s'] || keys3d['arrowdown']) inZ += 1;
      if (keys3d['a'] || keys3d['arrowleft']) inX -= 1;
      if (keys3d['d'] || keys3d['arrowright']) inX += 1;

      const mag = Math.hypot(inX, inZ);
      const baseSpd = this.inCar ? 25.0 : 14.5;
      const moveSpd = this.boostTimer > 0 ? baseSpd * 1.48 : baseSpd;
      const b = zone.bounds || { minX: -50, maxX: 50, minZ: -50, maxZ: 50 };

      if (mag > 0.08) {
        const nx = inX / Math.max(1, mag);
        const nz = inZ / Math.max(1, mag);
        const sinY = Math.sin(this.camYaw);
        const cosY = Math.cos(this.camYaw);
        const wx = nx * cosY + nz * sinY;
        const wz = -nx * sinY + nz * cosY;

        this.avatar.position.x = Math.max(b.minX, Math.min(b.maxX, this.avatar.position.x + wx * moveSpd * dt));
        this.avatar.position.z = Math.max(b.minZ, Math.min(b.maxZ, this.avatar.position.z + wz * moveSpd * dt));
        this.avatar.rotation.y = Math.atan2(wx, wz);

        if (this.inCar && zone.car3d) {
          zone.car3d.userData.wheels.forEach((wh) => { wh.rotation.x += dt * 14; });
          this.avatar.userData.legL.rotation.x = -1.2;
          this.avatar.userData.legR.rotation.x = -1.2;
          this.avatar.userData.armL.rotation.x = -1.1;
          this.avatar.userData.armR.rotation.x = -1.1;
        } else {
          this.walkCycle += dt * (this.boostTimer > 0 ? 16 : 10);
          const sw = Math.sin(this.walkCycle) * 0.72;
          this.avatar.userData.legL.rotation.x = sw;
          this.avatar.userData.legR.rotation.x = -sw;
          if (this.carried) {
            this.avatar.userData.armL.rotation.x = -2.8;
            this.avatar.userData.armR.rotation.x = -2.8;
          } else {
            this.avatar.userData.armL.rotation.x = -sw * 0.85;
            this.avatar.userData.armR.rotation.x = sw * 0.85;
          }
        }
      } else if (!this.inCar) {
        this.avatar.userData.legL.rotation.x *= 0.85;
        this.avatar.userData.legR.rotation.x *= 0.85;
        if (!this.carried) {
          this.avatar.userData.armL.rotation.x *= 0.85;
          this.avatar.userData.armR.rotation.x *= 0.85;
        }
      }

      // 2. Gravity & Surface Support per Zone
      const prevY = this.physY;
      this.vy -= 32 * dt;
      this.physY += this.vy * dt;
      const groundY = typeof zone.getSurfaceY === 'function'
        ? zone.getSurfaceY(this.avatar.position.x, this.avatar.position.z, prevY)
        : 0.26;

      if (this.physY <= groundY) {
        this.physY = groundY;
        this.vy = 0;
        this.onGround = true;
      } else {
        this.onGround = false;
      }

      if (this.inCar && zone.car3d) {
        zone.car3d.position.set(this.avatar.position.x, this.physY, this.avatar.position.z);
        zone.car3d.rotation.y = this.avatar.rotation.y;
        this.avatar.position.y = this.physY + 0.55;
      } else {
        this.avatar.position.y = this.physY;
      }

      // 3. Companion Pet Follow & Wing/Rainbow Animation
      const px = this.avatar.position.x;
      const pz = this.avatar.position.z;
      if (this.pet) {
        const desX = px - Math.sin(this.avatar.rotation.y) * 2.6 - Math.cos(this.avatar.rotation.y) * 1.5;
        const desZ = pz - Math.cos(this.avatar.rotation.y) * 2.6 + Math.sin(this.avatar.rotation.y) * 1.5;
        this.pet.position.x += (desX - this.pet.position.x) * Math.min(1, dt * 5);
        this.pet.position.z += (desZ - this.pet.position.z) * Math.min(1, dt * 5);
        this.pet.position.y = this.avatar.position.y + 1.45 + Math.sin(this.elapsed * 5) * 0.35;
        this.pet.rotation.y = this.avatar.rotation.y;
        if (this.pet.userData.wingL) {
          const fl = Math.sin(this.elapsed * 14) * 0.45;
          this.pet.userData.wingL.rotation.z = fl;
          this.pet.userData.wingR.rotation.z = -fl;
        }
        if (this.pet.userData.petType === 'cat' && this.pet.userData.bodyMat) {
          this.pet.userData.bodyMat.color.setHSL((this.elapsed * 0.2) % 1, 0.78, 0.7);
        }
      }

      // 4. Third-Person Chase Camera
      const shortLand = !!this.isShortLandscape;
      const camDist = this.inCar ? (shortLand ? 15.5 : 13.8) : (shortLand ? 13.5 : 11.8);
      const camH = this.inCar ? (shortLand ? 5.8 : 6.8) : (shortLand ? 5.0 : 6.2);
      const lookY = shortLand ? 1.55 : 2.15;
      const tCamX = px + Math.sin(this.camYaw) * camDist;
      const tCamZ = pz + Math.cos(this.camYaw) * camDist;
      this.camera.position.x += (tCamX - this.camera.position.x) * Math.min(1, dt * 8);
      this.camera.position.z += (tCamZ - this.camera.position.z) * Math.min(1, dt * 8);
      this.camera.position.y += (this.avatar.position.y + camH - this.camera.position.y) * Math.min(1, dt * 8);
      this.camera.lookAt(px, this.avatar.position.y + lookY, pz);

      // 5. Zone-Specific Logic Update
      if (typeof zone.update === 'function') zone.update(dt, this);

      // 6. Multiplayer Sync (Zone-Scoped)
      this.B3D.Multiplayer.broadcastTransform(this.avatar, this.inCar);
      this.B3D.Multiplayer.update(dt);

      // 7. Context Action Button
      const ctxObj = typeof zone.getContextAction === 'function' ? zone.getContextAction(this) : null;
      this.ctxActionObj = ctxObj;
      const ctxBtn = document.getElementById('b3dCtxBtn');
      if (ctxBtn) {
        ctxBtn.classList.toggle('hidden', !ctxObj);
        if (ctxObj && ctxBtn.textContent !== ctxObj.label) ctxBtn.textContent = ctxObj.label;
      }

      // 8. 3D Yellow Guide Arrow
      const guidePt = typeof zone.getGuideTarget === 'function' ? zone.getGuideTarget(this) : null;
      if (this.guideArrow) {
        if (guidePt) {
          this.guideArrow.visible = true;
          this.guideArrow.position.set(px, this.avatar.position.y + 4.9 + Math.sin(this.elapsed * 6) * 0.2, pz);
          this.guideArrow.lookAt(guidePt.x, this.guideArrow.position.y, guidePt.z);
        } else {
          this.guideArrow.visible = false;
        }
      }

      // 9. Update Shared Burst VFX
      for (let i = this.vfx.length - 1; i >= 0; i--) {
        const v = this.vfx[i];
        v.mesh.position.x += v.vx * dt;
        v.mesh.position.y += v.vy * dt;
        v.mesh.position.z += v.vz * dt;
        v.vy -= 18 * dt;
        v.life -= dt;
        v.mesh.scale.setScalar(Math.max(0.01, v.life * 1.35));
        if (v.life <= 0) {
          if (this.scene) this.scene.remove(v.mesh);
          this.vfx.splice(i, 1);
        }
      }

      // 10. Pooled Floating Labels (Zone + Remote Players)
      const zoneLabels = typeof zone.getLabels === 'function' ? zone.getLabels(this) : [];
      const mpLabels = this.B3D.Multiplayer.getRemoteLabels();
      this.renderPooledLabels(zoneLabels.concat(mpLabels));
    }

    dispose() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.unsubStore) this.unsubStore();
      if (this.onResize) {
        window.removeEventListener('resize', this.onResize);
        window.removeEventListener('orientationchange', this.onResize);
        if (window.visualViewport) {
          window.visualViewport.removeEventListener('resize', this.onResize);
          window.visualViewport.removeEventListener('scroll', this.onResize);
        }
      }
      if (this.B3D) {
        if (this.B3D.Assets) {
          this.B3D.Assets.stopMic();
          this.B3D.Assets.Music.stop(0.2);
        }
        if (this.B3D.Multiplayer) this.B3D.Multiplayer.leaveZone();
        if (this.B3D.ZoneManager) {
          if (this.B3D.ZoneManager.currentZone && this.B3D.ZoneManager.currentZone.dispose) {
            try { this.B3D.ZoneManager.currentZone.dispose(this); } catch (e) {}
          }
          if (this.B3D.ZoneManager.scene && this.B3D.disposeThreeScene) {
            this.B3D.disposeThreeScene(this.B3D.ZoneManager.scene);
          }
          this.B3D.ZoneManager.currentZone = null;
          this.B3D.ZoneManager.currentZoneId = null;
          this.B3D.ZoneManager.scene = null;
        }
      }
      try { this.renderer.dispose(); } catch (e) {}
      const mount = document.getElementById('b3dCanvasMount');
      if (mount) mount.innerHTML = '';
      const layer = document.getElementById('b3dLabelsLayer');
      if (layer) layer.innerHTML = '';
      this.labelPool = [];
    }
  }

  // ==================== 6. OPEN & DISPOSE ENTRY ====================
  async function openBlox3D() {
    if (typeof window.showView === 'function') window.showView('blox3dView');
    if (typeof window.setLoading === 'function') window.setLoading(true, 'กำลังโหลด Blox3D v10.0 (Main Hub + 6 Independent Worlds)...');

    let THREE;
    try {
      THREE = await ensureThreeLoaded();
      await ensureModulesLoaded();
    } catch (err) {
      if (typeof window.setLoading === 'function') window.setLoading(false);
      if (typeof window.showToast === 'function') window.showToast(err.message, 'error');
      else alert(err.message);
      return;
    }

    if (typeof window.setLoading === 'function') window.setLoading(false);

    disposeBlox3D();

    const B3D = window.Blox3D;
    const d = B3D.DataStore.load();
    document.getElementById('b3dAgeSel').value = d.profile.ageMode || 'kids';
    const fr = B3D.Assets.FRUITS_3D[(d.inventory.fruitIdx || 0) % B3D.Assets.FRUITS_3D.length];
    document.getElementById('b3dHotFruit').textContent = fr.icon + ' ผล' + fr.name;

    engine = new Blox3DEngine(THREE);
    B3D.ZoneManager.attachEngine(engine);

    // เริ่มต้นที่ Main Hub (Blox Plaza) เสมอ
    await B3D.TeleportManager.teleportTo('plaza');
    engine.start();
  }

  function disposeBlox3D() {
    if (!engine) return;
    engine.dispose();
    engine = null;
  }

  // ==================== 7. AUTOMATED SELF-TEST SUITE (PHASE 3 QA) ====================
  async function runBlox3DSelfTests() {
    const B3D = window.Blox3D;
    if (!B3D || !engine) {
      alert('กรุณาเข้าสู่หน้า Blox3D ก่อนรันชุดทดสอบครับ');
      return;
    }
    const results = [];
    const assert = (name, cond, detail) => {
      results.push({ name, pass: Boolean(cond), detail: detail || '' });
    };

    try {
      // 1. All 7 worlds registered (plaza + 6 zones)
      const requiredZones = ['plaza', 'forest', 'desert', 'island', 'cafe', 'obby', 'pier'];
      const missing = requiredZones.filter((z) => !B3D.Zones[z] || typeof B3D.Zones[z].create !== 'function');
      assert('1. Register 7 Independent Worlds', missing.length === 0, missing.length ? 'ขาด: ' + missing.join(',') : 'ครบ 7 โลก');

      // 2. Teleport Rule: Block Direct Cross-Zone Warp
      const blockCross = B3D.TeleportManager.canTeleport('forest', 'desert');
      const allowFromHub = B3D.TeleportManager.canTeleport('plaza', 'forest');
      const allowToHub = B3D.TeleportManager.canTeleport('island', 'plaza');
      assert('2. Block Cross-Zone Teleport', !blockCross.ok && allowFromHub.ok && allowToHub.ok, 'forest→desert ถูกบล็อกถูกต้อง');

      // 3. Duplicate Reward Guard & Data Persistence (ทดสอบทั้งกดรัวพร้อมกันและเรียกซ้ำ โดยไม่ส่ง Gold ปลอมขึ้น Sheets)
      const store = B3D.DataStore;
      const beforeGold = store.get().stats.gold;
      const testClaimId = 'selftest_claim_' + Date.now();
      const [r1, r2] = await Promise.all([
        store.claimReward(testClaimId, { zoneId: 'plaza', logQuest: false, skipSync: true, xp: 0, gold: 10 }),
        store.claimReward(testClaimId, { zoneId: 'plaza', logQuest: false, skipSync: true, xp: 0, gold: 10 })
      ]);
      const r3 = await store.claimReward(testClaimId, { zoneId: 'plaza', logQuest: false, skipSync: true, xp: 0, gold: 10 });
      const afterGold = store.get().stats.gold;
      // คืนค่า Gold และลบ claimId ที่ใช้ทดสอบออกให้สะอาด
      store.get().stats.gold = beforeGold;
      delete store.get().claimedRewards[testClaimId];
      store.save();
      const appliedCount = [r1, r2, r3].filter((r) => r.applied).length;
      const dupCount = [r1, r2, r3].filter((r) => r.duplicate).length;
      assert(
        '3. Duplicate Reward Guard',
        appliedCount === 1 && dupCount === 2 && afterGold === beforeGold + 10,
        'รับจริง ' + appliedCount + ' ครั้ง / บล็อกซ้ำ ' + dupCount + ' ครั้ง (' + beforeGold + '→' + afterGold + ')'
      );

      // 4. Independent Scene Isolation (Plaza -> Forest -> Plaza)
      const plazaScene1 = B3D.ZoneManager.scene;
      await B3D.TeleportManager.enterZoneFromHub('forest');
      const forestScene = B3D.ZoneManager.scene;
      const isIsolated = (forestScene !== plazaScene1) && (B3D.ZoneManager.currentZoneId === 'forest');

      // 5. Respawn & Death Flow inside Forest
      engine.lives = 2;
      engine.hp = 10;
      engine.invulnTimer = 0;
      engine.damagePlayer(20, 'SelfTest Respawn');
      const respawnOk = engine.lives === 1 && engine.hp === engine.maxHp;

      // Return cleanly to Plaza
      await B3D.TeleportManager.returnToHub('selftest_done');
      const backAtHub = B3D.ZoneManager.currentZoneId === 'plaza' && B3D.ZoneManager.scene !== forestScene;
      assert('4. Independent Scene Isolation & Hub Return', isIsolated && backAtHub, 'แยก Scene จริงและกลับ Plaza สะอาด');
      assert('5. Respawn System', respawnOk, 'ลดชีวิตและ Respawn เต็ม HP ถูกต้อง');

      // 6. Zone-Scoped Multiplayer Filtering
      const mp = B3D.Multiplayer;
      const beforeCnt = mp.getPlayerCount();
      mp.handleIncoming({ senderId: 'bot_other_zone', type: 'join', zoneId: 'desert', instanceId: 'desert-public-1', name: 'Ghost' });
      const ignoredOther = mp.getPlayerCount() === beforeCnt;
      mp.handleIncoming({ senderId: 'bot_same_zone', type: 'join', zoneId: 'plaza', instanceId: mp.currentInstanceId, name: 'TestMate', x: 3, y: 0.26, z: 3 });
      const acceptedSame = mp.getPlayerCount() === beforeCnt + 1;
      mp.handleIncoming({ senderId: 'bot_same_zone', type: 'leave', zoneId: 'plaza', instanceId: mp.currentInstanceId });
      assert('6. Zone-Scoped Multiplayer Filter', ignoredOther && acceptedSame, 'รับเฉพาะผู้เล่นโซนเดียวกัน');
    } catch (err) {
      assert('Runtime Exception', false, err.message);
    }

    const passed = results.filter((r) => r.pass).length;
    const summaryText = results.map((r) => (r.pass ? '✅ ' : '❌ ') + r.name + (r.detail ? ' — ' + r.detail : '')).join('\n');
    console.table(results);
    alert('🧪 ผลทดสอบ Blox3D v10.0 (' + passed + '/' + results.length + ' ผ่าน)\n\n' + summaryText);
  }

  // ==================== 8. BOOTSTRAP ====================
  function bootstrap3d() {
    injectStyles3d();
    injectHome3dButton();
    injectBlox3dView();
    wrapShowView3d();
  }

  window.openBlox3D = openBlox3D;
  window.runBlox3DSelfTests = runBlox3DSelfTests;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap3d);
  } else {
    bootstrap3d();
  }
})();
