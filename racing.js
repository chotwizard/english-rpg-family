/**
 * =====================================================================
 * SUPERCAR HYBRID RACING & DREAM GARAGE MODULE (racing.js v6.6 HD - Learning Pace Edition)
 * 2.5D HD Arcade Visual Engine: Parallax HD Worlds + 3D Rear Supercars
 * Drop-in module for English RPG Mastery - Family Edition (GitHub Pages)
 * =====================================================================
 */
(function () {
  'use strict';

  // ==================== CATALOGS & CONSTANTS ====================
  const CARS = {
    solar_v12: {
      id: 'solar_v12', name: 'Solar V12', subtitle: 'Aventador SVJ Style',
      img: './images/car_solar_v12.png', rearImg: './images/car_rear_solar_v12.png',
      exhaustX: [-0.145, 0.145], exhaustY: 0.62,
      costGold: 0, baseSpeed: 84, baseNitro: 82,
      defaultColor: '#f59e0b', badge: 'STARTER'
    },
    blue_phantom: {
      id: 'blue_phantom', name: 'Blue Phantom', subtitle: 'Chiron Super Sport Style',
      img: './images/car_blue_phantom.png', rearImg: './images/car_rear_blue_phantom.png',
      exhaustX: [-0.225, 0.225], exhaustY: 0.72,
      costGold: 0, baseSpeed: 88, baseNitro: 80,
      defaultColor: '#1d4ed8', badge: 'STARTER'
    },
    red_thunder: {
      id: 'red_thunder', name: 'Red Thunder', subtitle: 'Ferrari 488 Pista Style',
      img: './images/car_red_thunder.png', rearImg: './images/car_rear_red_thunder.png',
      exhaustX: [-0.185, 0.185], exhaustY: 0.78,
      costGold: 350, baseSpeed: 91, baseNitro: 88,
      defaultColor: '#dc2626', badge: '350 💰'
    },
    dragon_spirit: {
      id: 'dragon_spirit', name: 'Dragon Spirit', subtitle: 'LB-Silhouette GT-RR Style',
      img: './images/car_dragon_spirit.png', rearImg: './images/car_rear_dragon_spirit.png',
      exhaustX: [-0.30, -0.22, 0.22, 0.30], exhaustY: 0.80,
      costGold: 600, baseSpeed: 94, baseNitro: 95,
      defaultColor: '#f8fafc', badge: '600 💰'
    }
  };

  const RIVAL_REAR_IMG = './images/car_rear_rival.png';

  const WORLDS = [
    {
      id: 'tokyo', name: 'WORLD 1 – TOKYO NEON', short: 'Tokyo Neon', icon: '🗼',
      desc: 'เมืองญี่ปุ่นยามค่ำคืน แสงนีออน รถไฟฟ้า และถนนลอยฟ้า',
      bgImg: './images/bg_world_tokyo.jpg', propStyle: 'neon',
      unlockPts: 0, reqWorld: '', skyTop: '#070b24', skyBot: '#1e1b4b',
      ground: '#090d1f', road: '#141a2e', shoulderA: '#ec4899', shoulderB: '#22d3ee',
      accent: '#38bdf8', glowA: 'rgba(236,72,153,0.38)', glowB: 'rgba(34,211,238,0.34)',
      stamp: '🗼 TOKYO', rivalSpeed: 0.94
    },
    {
      id: 'miami', name: 'WORLD 2 – MIAMI COAST', short: 'Miami Coast', icon: '🌴',
      desc: 'ถนนเลียบทะเล พระอาทิตย์ตก และสะพานขนาดใหญ่',
      bgImg: './images/bg_world_miami.jpg', propStyle: 'palm',
      unlockPts: 100, reqWorld: 'tokyo', skyTop: '#4c1d95', skyBot: '#f97316',
      ground: '#134e4a', road: '#293245', shoulderA: '#facc15', shoulderB: '#fb7185',
      accent: '#f472b6', glowA: 'rgba(251,146,60,0.36)', glowB: 'rgba(253,224,71,0.30)',
      stamp: '🌴 MIAMI', rivalSpeed: 0.98
    },
    {
      id: 'grandprix', name: 'WORLD 3 – GRAND PRIX', short: 'Grand Prix', icon: '🏁',
      desc: 'สนามแข่งระดับโลก มีโค้งและทางตรงสำหรับแซง',
      bgImg: './images/bg_world_grandprix.jpg', propStyle: 'gp',
      unlockPts: 300, reqWorld: 'miami', skyTop: '#0c4a6e', skyBot: '#38bdf8',
      ground: '#14532d', road: '#262b36', shoulderA: '#ef4444', shoulderB: '#facc15',
      accent: '#facc15', glowA: 'rgba(255,255,255,0.12)', glowB: 'rgba(250,204,21,0.14)',
      stamp: '🏁 GRAND PRIX', rivalSpeed: 1.03
    },
    {
      id: 'alpine', name: 'WORLD 4 – ALPINE DRAGON', short: 'Alpine Dragon', icon: '🏔️',
      desc: 'ถนนภูเขาสูง วิวหิมะ และทางโค้งสุดท้าทาย',
      bgImg: './images/bg_world_alpine.jpg', propStyle: 'alpine',
      unlockPts: 600, reqWorld: 'grandprix', skyTop: '#1e3a5f', skyBot: '#cbd5e1',
      ground: '#cbd5e1', road: '#374151', shoulderA: '#38bdf8', shoulderB: '#f8fafc',
      accent: '#7dd3fc', glowA: 'rgba(224,242,254,0.22)', glowB: 'rgba(56,189,248,0.22)',
      stamp: '🏔️ ALPINE', rivalSpeed: 1.08
    },
    {
      id: 'galaxy', name: 'WORLD 5 – GALAXY X', short: 'Galaxy X', icon: '🌌',
      desc: 'สนามแข่งอวกาศ ปลดล็อกเมื่อก้าวสู่ระดับแชมป์!',
      bgImg: './images/bg_world_galaxy.jpg', propStyle: 'galaxy',
      unlockPts: 1000, reqWorld: 'alpine', skyTop: '#020617', skyBot: '#3b0764',
      ground: '#050414', road: '#0c1026', shoulderA: '#e879f9', shoulderB: '#22d3ee',
      accent: '#c084fc', glowA: 'rgba(232,121,249,0.42)', glowB: 'rgba(34,211,238,0.42)',
      stamp: '🌌 GALAXY X', rivalSpeed: 1.13
    }
  ];

  // ==================== v6.6 HD ASSET CACHE & SMART PRELOADER ====================
  const hdAssets = {
    bgs: {},     // worldId -> { img, loaded }
    rears: {}    // carId | 'rival' -> { img, loaded }
  };

  function loadSmartCanvasImg(url, onReady) {
    const entry = { img: new Image(), loaded: false };
    const cands = (typeof buildSmartAssetCandidates === 'function')
      ? buildSmartAssetCandidates(url, '')
      : [url];
    let idx = 0;
    entry.img.onload = function () {
      entry.loaded = true;
      if (onReady) onReady(entry.img);
    };
    entry.img.onerror = function () {
      idx += 1;
      if (idx < cands.length) {
        entry.img.src = cands[idx];
      } else {
        entry.img.onerror = null;
      }
    };
    if (cands.length > 0) entry.img.src = cands[0];
    return entry;
  }

  function preloadHdRacingAssets() {
    WORLDS.forEach(w => {
      if (!hdAssets.bgs[w.id]) {
        hdAssets.bgs[w.id] = loadSmartCanvasImg(w.bgImg);
      }
    });
    Object.values(CARS).forEach(c => {
      if (!hdAssets.rears[c.id]) {
        hdAssets.rears[c.id] = loadSmartCanvasImg(c.rearImg);
      }
    });
    if (!hdAssets.rears.rival) {
      hdAssets.rears.rival = loadSmartCanvasImg(RIVAL_REAR_IMG);
    }
  }

  const RANKS = [
    { minPts: 0, title: 'Rookie Racer', th: 'นักแข่งมือใหม่', icon: '🔰' },
    { minPts: 250, title: 'Street Pro', th: 'นักซิ่งสตรีทโปร', icon: '🔥' },
    { minPts: 600, title: 'Grand Tourer', th: 'ยอดนักขับจีที', icon: '⚡' },
    { minPts: 1100, title: 'Master Racer', th: 'เจ้าสนามมาสเตอร์', icon: '👑' },
    { minPts: 1800, title: 'World Champion', th: 'แชมป์โลกซูเปอร์คาร์', icon: '🏆' }
  ];

  const BODY_COLORS = [
    { hex: '#f59e0b', label: 'ทองโซลาร์' },
    { hex: '#1d4ed8', label: 'น้ำเงินคาร์บอน' },
    { hex: '#dc2626', label: 'แดงธันเดอร์' },
    { hex: '#f8fafc', label: 'ขาวมุกญี่ปุ่น' },
    { hex: '#10b981', label: 'เขียวมรกต' },
    { hex: '#9333ea', label: 'ม่วงนีออน' }
  ];

  const DECALS = [
    { id: 'none', label: 'เรียบหรู' },
    { id: 'stripes', label: 'แถบแข่งคู่' },
    { id: 'lightning', label: 'สายฟ้า' },
    { id: 'dragon', label: 'ลายมังกร' },
    { id: 'champ_star', label: '⭐ ลายแชมป์โลก (Dad)', reqPart: 'part_champ_livery' }
  ];

  const RIMS = [
    { id: 'gold', label: 'ทอง', color: '#facc15' },
    { id: 'orange', label: 'ส้มสปอร์ต', color: '#fb923c' },
    { id: 'carbon', label: 'ดำคาร์บอน', color: '#334155' },
    { id: 'chrome', label: 'โครเมียม', color: '#e2e8f0' },
    { id: 'dragon_gold', label: '🐉 ล้อมังกรทอง (Dad)', color: '#fde047', reqPart: 'part_dragon_rims' }
  ];

  const UNDERGLOWS = [
    { id: 'none', label: 'ปิดไฟ', color: '' },
    { id: 'cyan', label: 'นีออนฟ้า', color: '#22d3ee' },
    { id: 'gold', label: 'ทองอร่าม', color: '#facc15' },
    { id: 'red', label: 'แดงเพลิง', color: '#f43f5e' },
    { id: 'purple', label: 'ม่วงไซเบอร์', color: '#c084fc' },
    { id: 'plasma', label: '🌌 พลาสมา (Dad)', color: '#38bdf8', reqPart: 'part_galaxy_glow' }
  ];

  const DAD_PARTS = {
    part_hyper_v12: '⚡ Hyper V12 Twin-Turbo Core (+1 Engine)',
    part_dragon_rims: '🐉 Forged Dragon Gold Rims (ล้อแม็กมังกรทอง)',
    part_galaxy_glow: '🌌 Galaxy Plasma Underglow (ไฟใต้ท้องพลาสมา)',
    part_champ_livery: '⭐ World Champion Star Livery (ลายแชมป์โลก)',
    part_nitro_reactor: '🔵 Blue Nova Nitro Reactor (+1 Nitro)',
    part_royal_carbon: '🦅 Royal Carbon Aero Wing (สปอยเลอร์คาร์บอนพิเศษ)'
  };

  const READING_PACE_KEY = 'english_rpg_racing_pace_v1';

  const READING_PACES = {
    SLOW: {
      id: 'SLOW', label: '🐢 ฝึกอ่านช้าพิเศษ (~14 วิ)',
      gateRate: 0.056, pauseAtY: 0, roadFactor: 0.34,
      desc: 'สโลว์โมชันอัตโนมัติ มีเวลาอ่าน ~14 วินาที เลือกเลนแล้วกด ⚡ พุ่งชนเลย! ได้ทันที'
    },
    PAUSE: {
      id: 'PAUSE', label: '🛑 หยุดรอให้เลือก (น้องเล็ก)',
      gateRate: 0.095, pauseAtY: 0.56, roadFactor: 0.25,
      desc: 'ป้ายคำตอบจะหยุดรอชัดๆ หน้าตัวรถ จนกว่าน้องจะเลือกเลนแล้วกดปุ่ม ⚡ พุ่งชนเลย!'
    },
    NORMAL: {
      id: 'NORMAL', label: '🚗 มาตรฐานสโลว์โมชัน (~9 วิ)',
      gateRate: 0.088, pauseAtY: 0, roadFactor: 0.42,
      desc: 'สโลว์โมชันกำลังดี มีเวลาอ่าน ~9 วินาที พร้อมอ่านออกเสียงย้ำ 2 รอบ'
    },
    PRO: {
      id: 'PRO', label: '⚡ โปรสปีด (~5 วิ)',
      gateRate: 0.155, pauseAtY: 0, roadFactor: 0.72,
      desc: 'ความเร็วท้าทาย ~5 วินาที สำหรับพี่โตหรือคุณพ่อ'
    }
  };

  function getSavedReadingPace() {
    try {
      const v = localStorage.getItem(READING_PACE_KEY);
      if (v && READING_PACES[v]) return v;
    } catch (e) {}
    return (typeof isKidMode !== 'undefined' && isKidMode) ? 'SLOW' : 'NORMAL';
  }

  function saveReadingPace(paceId) {
    if (!READING_PACES[paceId]) return;
    raceState.readingPace = paceId;
    try { localStorage.setItem(READING_PACE_KEY, paceId); } catch (e) {}
  }

  // ==================== MODULE STATE ====================
  let raceState = {
    garage: null,
    challenges: [],
    championships: [],
    members: [],
    selectedWorldId: 'tokyo',
    selectedDiff: 'AUTO',
    readingPace: 'SLOW',
    activeChampId: '',
    activeTab: 'worlds',
    useCtr3d: false
  };

  let twoP = null;
  let eng = null;
  let rafId = null;
  let fireworkRafId = null;
  let activeDadQuiz = null;

  let ctrScriptPromise = null;
  function ensureCtr3dLoaded() {
    if (window.CTR3DEngine) return Promise.resolve(window.CTR3DEngine);
    if (ctrScriptPromise) return ctrScriptPromise;
    ctrScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './racing_ctr3d.js?v=8.1';
      s.onload = () => (window.CTR3DEngine ? resolve(window.CTR3DEngine) : reject(new Error('CTR3DEngine not found')));
      s.onerror = () => { ctrScriptPromise = null; reject(new Error('โหลด racing_ctr3d.js ไม่สำเร็จ')); };
      document.head.appendChild(s);
    });
    return ctrScriptPromise;
  }

  // ==================== BOOTSTRAP & INTEGRATION ====================
  function bootstrap() {
    injectHomeRacingButton();
    injectRacingViewAndModals();
    wrapShowView();
    bindKeyboardControls();
  }

  function injectHomeRacingButton() {
    const home = document.getElementById('homeView');
    if (!home || document.getElementById('btnOpenSupercarRacing')) return;

    const card = document.createElement('button');
    card.id = 'btnOpenSupercarRacing';
    card.type = 'button';
    card.className = 'kid-bouncy-btn w-full bg-gradient-to-r from-amber-950/90 via-rose-950/85 to-indigo-950/90 border-2 border-amber-400/60 hover:border-cyan-300 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition text-left shadow-xl';
    card.innerHTML =
      '<div class="flex items-center gap-3 min-w-0">' +
        '<div class="w-14 h-12 rounded-xl bg-slate-950/75 border border-amber-400/40 flex items-center justify-center overflow-hidden shrink-0">' +
          '<img id="homeCarPreviewImg" src="./images/car_solar_v12.png" alt="Supercar" class="w-14 h-11 object-contain">' +
        '</div>' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-extrabold text-amber-300 text-sm sm:text-base">🏎️ Supercar Hybrid Racing</span>' +
            '<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950">v6.5 HD</span>' +
          '</div>' +
          '<div class="text-xs text-amber-100/80 truncate">ขับ 3 เลนชนคำตอบ • 5 โลก • โรงรถแต่งซูเปอร์คาร์ • Dad\'s Challenge</div>' +
        '</div>' +
      '</div>' +
      '<span class="text-xl text-amber-300 shrink-0">→</span>';

    card.addEventListener('click', () => openRacingHub('worlds'));

    const evoCard = document.getElementById('evolutionShowcaseCard');
    if (evoCard && evoCard.parentNode === home) {
      evoCard.insertAdjacentElement('afterend', card);
    } else {
      home.prepend(card);
    }
    setCarImageSafe(document.getElementById('homeCarPreviewImg'), './images/car_solar_v12.png', '');
  }

  function wrapShowView() {
    if (typeof window.showView !== 'function' || window.__racingShowViewWrapped) return;
    const origShowView = window.showView;
    window.__racingShowViewWrapped = true;
    window.showView = function (viewId) {
      const rv = document.getElementById('racingView');
      if (viewId !== 'racingView') {
        stopRaceEngine();
        stopFireworks();
        if (rv) rv.classList.add('hidden');
        origShowView(viewId);
      } else {
        origShowView('homeView');
        const hv = document.getElementById('homeView');
        if (hv) hv.classList.add('hidden');
        if (rv) rv.classList.remove('hidden');
        const hdr = document.getElementById('mainHeaderBar');
        if (hdr) hdr.classList.remove('hidden');
      }
    };
  }

  function injectRacingViewAndModals() {
    if (document.getElementById('racingView')) return;
    const container = document.getElementById('homeView') ? document.getElementById('homeView').parentNode : document.body;

    const view = document.createElement('div');
    view.id = 'racingView';
    view.className = 'hidden space-y-3';
    view.innerHTML = [
      '<div id="rcHubPanel" class="card-glass rounded-2xl p-4 space-y-3.5">',
        '<div class="flex justify-between items-center gap-2">',
          '<div>',
            '<h2 class="font-extrabold text-amber-300 text-lg leading-tight">🏎️ Dream Supercar Racing</h2>',
            '<p id="rcHubSubtitle" class="text-[11px] text-slate-400">จากนักแข่งมือใหม่สู่แชมป์โลก • 5 โลกแห่งความฝัน</p>',
          '</div>',
          '<button type="button" id="rcBtnBackHome" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 shrink-0">← หน้าหลัก</button>',
        '</div>',

        '<div class="rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-amber-400/35 p-3 flex items-center justify-between gap-2">',
          '<div class="flex items-center gap-2.5 min-w-0">',
            '<img id="rcBannerCarImg" src="" alt="Car" class="w-16 h-12 object-contain shrink-0">',
            '<div class="min-w-0">',
              '<div id="rcBannerRacer" class="font-extrabold text-sm text-white truncate">Racer</div>',
              '<div id="rcBannerTeam" class="text-[11px] text-cyan-300 truncate">Team Turbo</div>',
              '<div id="rcBannerRank" class="text-[10px] text-amber-300 font-bold">🔰 Rookie Racer • 0 pts</div>',
            '</div>',
          '</div>',
          '<div class="text-right shrink-0">',
            '<div class="text-[10px] text-slate-400">รถที่เลือก</div>',
            '<div id="rcBannerCarName" class="text-xs font-extrabold text-amber-300">Solar V12</div>',
            '<div id="rcBannerStats" class="text-[10px] text-emerald-300">⚡Lv.1 • 🔥Lv.1</div>',
          '</div>',
        '</div>',

        '<div class="grid grid-cols-5 gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700 text-[10px] sm:text-xs">',
          '<button type="button" data-rctab="worlds" class="rc-tab-btn py-2 rounded-lg font-bold transition">🌍 5 โลก</button>',
          '<button type="button" data-rctab="garage" class="rc-tab-btn py-2 rounded-lg font-bold transition">🔧 โรงรถ</button>',
          '<button type="button" data-rctab="passport" class="rc-tab-btn py-2 rounded-lg font-bold transition">🛂 พาสปอร์ต</button>',
          '<button type="button" data-rctab="versus" class="rc-tab-btn py-2 rounded-lg font-bold transition">👥 2 คน</button>',
          '<button type="button" data-rctab="dad" class="rc-tab-btn py-2 rounded-lg font-bold transition">🎯 พ่อสั่ง</button>',
        '</div>',

        '<div id="rcTabWorlds" class="space-y-3">',
          '<div class="rounded-xl bg-slate-900/80 border border-slate-700 p-3 space-y-2 text-xs">',
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">',
              '<div>',
                '<label class="block text-[10px] font-bold text-cyan-300 mb-1">🎚️ ระดับความยากโจทย์:</label>',
                '<select id="rcDiffSelect" class="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white font-semibold text-xs">',
                  '<option value="AUTO">✨ อัตโนมัติตามโปรไฟล์</option>',
                  '<option value="KIDS">🌟 เด็กเล็ก / Kids (คำศัพท์ง่าย)</option>',
                  '<option value="A1">📘 อังกฤษ A1 (เริ่มต้น)</option>',
                  '<option value="A2">📗 อังกฤษ A2 (ระดับกลาง)</option>',
                  '<option value="B1">📙 อังกฤษ B1 (ผู้ใหญ่/พี่โต)</option>',
                  '<option value="MATH_EASY">➕ คณิตศาสตร์ (บวก-ลบ สนุกๆ)</option>',
                  '<option value="MATH_PRO">✖️ คณิตศาสตร์ (สูตรคูณ-คิดไว)</option>',
                '</select>',
              '</div>',
              '<div>',
                '<label class="block text-[10px] font-bold text-amber-300 mb-1">⏱️ จังหวะความเร็วการอ่าน (Bullet Time):</label>',
                '<select id="rcPaceSelect" class="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white font-semibold text-xs">',
                  '<option value="SLOW">🐢 ฝึกอ่านช้าพิเศษ (~14 วิ)</option>',
                  '<option value="PAUSE">🛑 หยุดรอให้เลือก (น้องเล็ก)</option>',
                  '<option value="NORMAL">🚗 มาตรฐานสโลว์โมชัน (~9 วิ)</option>',
                  '<option value="PRO">⚡ โปรสปีด (~5 วิ)</option>',
                '</select>',
              '</div>',
            '</div>',
            '<div id="rcPaceHint" class="text-[11px] text-slate-300 bg-slate-950/60 rounded-lg px-2.5 py-1.5 border border-slate-800"></div>',
          '</div>',
          '<div id="rcWorldsGrid" class="space-y-2.5"></div>',
        '</div>',

        '<div id="rcTabGarage" class="hidden space-y-3"></div>',
        '<div id="rcTabPassport" class="hidden space-y-3"></div>',
        '<div id="rcTabVersus" class="hidden space-y-3"></div>',
        '<div id="rcTabDad" class="hidden space-y-3"></div>',
      '</div>',

      '<div id="rcArenaPanel" class="hidden space-y-2.5">',
        '<div class="card-glass rounded-2xl p-3 space-y-2">',
          '<div class="flex justify-between items-center text-xs gap-2">',
            '<button type="button" id="rcBtnAbortRace" class="text-slate-400 hover:text-white font-semibold">✕ ออก</button>',
            '<span id="rcHudWorldTitle" class="font-extrabold text-amber-300 truncate">🗼 Tokyo Neon</span>',
            '<span id="rcHudPhasePill" class="px-2 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 font-bold text-[10px]">CRUISE</span>',
          '</div>',

          '<div id="rcQuestionBanner" class="hidden rounded-xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-2 border-amber-400/80 p-2.5 flex items-center justify-between gap-2 shadow-lg">',
            '<div class="min-w-0 flex-1">',
              '<div class="flex items-center gap-1.5 flex-wrap">',
                '<span id="rcQBadgeLabel" class="text-[10px] text-amber-300 font-bold">🚦 สโลว์โมชัน! เลือกเลนให้ตรงแล้วกด ⚡ พุ่งชนเลย!</span>',
                '<span id="rcQRematchPill" class="hidden px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">🔁 แก้มือ!</span>',
              '</div>',
              '<div class="flex items-baseline gap-2 flex-wrap mt-0.5">',
                '<div id="rcQuestionText" class="text-lg sm:text-xl font-extrabold text-white leading-tight">dinosaur</div>',
                '<div id="rcQuestionIpa" class="text-xs text-cyan-300 font-medium"></div>',
              '</div>',
            '</div>',
            '<div class="flex gap-1.5 shrink-0">',
              '<button type="button" id="rcBtnSpeakQSlow" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold text-white" title="ฟังช้าๆ">🐢</button>',
              '<button type="button" id="rcBtnSpeakQ" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">🔊 ฟัง</button>',
            '</div>',
          '</div>',

          '<div class="grid grid-cols-4 gap-1.5 text-[11px] font-bold">',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">รอบ</span><span id="rcHudLap" class="text-amber-300">1/2</span></div>',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">ระยะ</span><span id="rcHudDist" class="text-cyan-300">0%</span></div>',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">เหรียญ</span><span id="rcHudCoins" class="text-amber-300">💰0</span></div>',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">แต้ม</span><span id="rcHudScore" class="text-emerald-300">0</span></div>',
          '</div>',

          '<div class="relative w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">',
            '<div id="rcRivalBar" class="absolute inset-y-0 left-0 bg-rose-500/45 transition-all duration-150" style="width:0%"></div>',
            '<div id="rcPlayerBar" class="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-150" style="width:0%"></div>',
          '</div>',

          '<div class="relative rounded-xl overflow-hidden border border-slate-600 bg-slate-950 select-none">',
            '<canvas id="rcCanvas" width="720" height="460" class="w-full h-auto block touch-none"></canvas>',
            '<div id="rcOverlayFeedback" class="hidden absolute top-3 inset-x-3 text-center pointer-events-none">',
              '<span id="rcOverlayBadge" class="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold shadow-xl"></span>',
            '</div>',
          '</div>',

          '<div class="grid grid-cols-3 gap-2 pt-0.5">',
            '<button type="button" id="rcBtnLeft" class="kid-bouncy-btn py-4 rounded-2xl bg-slate-800 active:bg-cyan-600 border border-slate-600 font-extrabold text-xl text-white select-none">⬅️ ซ้าย</button>',
            '<button type="button" id="rcBtnNitro" class="kid-bouncy-btn py-4 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 disabled:opacity-40 border border-cyan-300/60 font-extrabold text-sm text-white select-none">🔥 NITRO <span id="rcNitroPct">0%</span></button>',
            '<button type="button" id="rcBtnRight" class="kid-bouncy-btn py-4 rounded-2xl bg-slate-800 active:bg-cyan-600 border border-slate-600 font-extrabold text-xl text-white select-none">ขวา ➡️</button>',
          '</div>',
          '<div class="text-center text-[10px] text-slate-400">💡 แตะปุ่มซ้าย/ขวา แตะเลนบนถนนโดยตรง หรือใช้ปุ่มลูกศร ← / → และ Spacebar (Nitro)</div>',
        '</div>',
      '</div>',

      '<div id="rcResultPanel" class="hidden card-glass rounded-2xl p-5 text-center space-y-4 relative overflow-hidden">',
        '<canvas id="rcFireworksCanvas" width="540" height="220" class="absolute inset-0 w-full h-full pointer-events-none opacity-80"></canvas>',
        '<div class="relative z-10 space-y-3">',
          '<div id="rcResTrophyIcon" class="text-5xl animate-bounce">🏆</div>',
          '<div id="rcResBadge" class="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-xs font-extrabold text-amber-300">VICTORY CELEBRATION</div>',
          '<h2 id="rcResTitle" class="text-2xl font-extrabold text-white">แชมป์ประจำสนาม!</h2>',
          '<p id="rcResMessage" class="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md mx-auto"></p>',
          '<div class="flex justify-center"><img id="rcResCarImg" src="" alt="Car" class="w-40 h-24 object-contain drop-shadow-2xl"></div>',
          '<div class="grid grid-cols-4 gap-2 text-xs">',
            '<div class="bg-slate-900/85 rounded-xl p-2"><div class="text-[10px] text-slate-400">คะแนน</div><div id="rcResScore" class="font-extrabold text-amber-300 text-base">0</div></div>',
            '<div class="bg-slate-900/85 rounded-xl p-2"><div class="text-[10px] text-slate-400">ตอบถูก</div><div id="rcResAcc" class="font-extrabold text-emerald-300 text-base">0/0</div></div>',
            '<div class="bg-slate-900/85 rounded-xl p-2"><div class="text-[10px] text-slate-400">Career</div><div id="rcResPts" class="font-extrabold text-cyan-300 text-base">+0</div></div>',
            '<div class="bg-slate-900/85 rounded-xl p-2"><div class="text-[10px] text-slate-400">รางวัล</div><div id="rcResGold" class="font-extrabold text-yellow-300 text-sm pt-0.5">+0💰</div></div>',
          '</div>',
          '<div id="rcTwoPCompareBox" class="hidden rounded-xl bg-indigo-950/85 border border-cyan-400/50 p-3 text-xs space-y-1"></div>',
          '<div id="rcPitStopBox" class="hidden rounded-2xl bg-slate-900/90 border border-cyan-400/40 p-3.5 text-left space-y-2"></div>',
          '<div class="grid grid-cols-2 gap-2 pt-1">',
            '<button type="button" id="rcResBtnPrimary" class="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm">🏎️ แข่งอีกครั้ง</button>',
            '<button type="button" id="rcResBtnHub" class="py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm">กลับสู่สนามแข่ง</button>',
          '</div>',
        '</div>',
      '</div>',

      '<div id="rcDadQuizModal" class="hidden fixed inset-0 bg-slate-950/90 z-[75] flex items-center justify-center p-4">',
        '<div class="card-glass rounded-2xl p-5 w-full max-w-md space-y-4 border-2 border-amber-400/60 shadow-2xl">',
          '<div class="flex justify-between items-center">',
            '<h3 id="rcDqTitle" class="font-extrabold text-amber-300 text-base">🎯 ภารกิจจากคุณพ่อ</h3>',
            '<button type="button" id="rcDqClose" class="text-slate-400 hover:text-white text-sm font-bold">✕</button>',
          '</div>',
          '<div class="flex justify-between text-xs text-slate-300">',
            '<span id="rcDqProgress">ข้อที่ 1 / 10</span>',
            '<span id="rcDqRewardTag" class="text-cyan-300 font-bold"></span>',
          '</div>',
          '<div class="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden"><div id="rcDqBar" class="bg-gradient-to-r from-amber-400 to-emerald-400 h-full transition-all" style="width:0%"></div></div>',
          '<div id="rcDqPrompt" class="text-xl font-extrabold text-white text-center py-3 bg-slate-900/80 rounded-xl border border-slate-700"></div>',
          '<div id="rcDqChoices" class="grid grid-cols-2 gap-2.5"></div>',
          '<div id="rcDqFeedback" class="hidden text-center text-xs font-bold py-1.5 rounded-lg"></div>',
        '</div>',
      '</div>'
    ].join('');

    container.appendChild(view);

    document.getElementById('rcBtnBackHome').addEventListener('click', () => loadDashboard());
    document.getElementById('rcBtnAbortRace').addEventListener('click', () => {
      if (confirm('ออกจากการแข่งขันรอบนี้ใช่ไหมครับ?')) {
        stopRaceEngine();
        twoP = null;
        showRacingPanel('hub');
      }
    });

    document.querySelectorAll('.rc-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchRacingTab(btn.dataset.rctab));
    });

    document.getElementById('rcDiffSelect').addEventListener('change', (e) => {
      raceState.selectedDiff = e.target.value;
    });

    document.getElementById('rcPaceSelect').addEventListener('change', (e) => {
      saveReadingPace(e.target.value);
      updatePaceHintUI();
    });

    const bindSteer = (id, fn) => {
      const el = document.getElementById(id);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    };
    bindSteer('rcBtnLeft', () => moveLane(-1));
    bindSteer('rcBtnRight', () => moveLane(1));
    bindSteer('rcBtnNitro', () => handleCenterActionBtn());

    document.getElementById('rcCanvas').addEventListener('pointerdown', (e) => {
      if (!eng || !eng.running) return;
      const rect = e.target.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const targetLane = relX < 0.34 ? 0 : (relX > 0.66 ? 2 : 1);
      eng.targetLane = targetLane;
      playRaceSfx('steer');
    });

    document.getElementById('rcBtnSpeakQ').addEventListener('click', () => {
      if (window.CTR3DEngine && window.CTR3DEngine.isActive()) {
        window.CTR3DEngine.speakGate(isKidMode ? 0.88 : 0.96);
        return;
      }
      if (eng && eng.activeGate && eng.activeGate.speakText) {
        speakText(eng.activeGate.speakText, isKidMode ? 0.88 : 0.96);
      }
    });

    document.getElementById('rcBtnSpeakQSlow').addEventListener('click', () => {
      if (window.CTR3DEngine && window.CTR3DEngine.isActive()) {
        window.CTR3DEngine.speakGate(0.68);
        return;
      }
      if (eng && eng.activeGate && eng.activeGate.speakText) {
        speakText(eng.activeGate.speakText, 0.68);
      }
    });

    document.getElementById('rcResBtnHub').addEventListener('click', () => {
      stopFireworks();
      twoP = null;
      openRacingHub('worlds');
    });

    document.getElementById('rcDqClose').addEventListener('click', () => {
      document.getElementById('rcDadQuizModal').classList.add('hidden');
      activeDadQuiz = null;
    });
  }

  function bindKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      if (!eng || !eng.running) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); moveLane(-1); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); moveLane(1); }
      else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); handleCenterActionBtn(); }
    });
  }

  // ==================== HUB LOADING & NAVIGATION ====================
  async function openRacingHub(defaultTab) {
    preloadHdRacingAssets();
    stopRaceEngine();
    stopFireworks();
    showView('racingView');
    showRacingPanel('hub');
    setLoading(true, 'กำลังเปิดโรงรถและสนามแข่งซูเปอร์คาร์...');
    try {
      const res = await apiCall('race_get_state', {});
      raceState.garage = res.data.garage;
      raceState.challenges = res.data.challenges || [];
      raceState.championships = res.data.championships || [];
      raceState.members = res.data.members || [];
      raceState.readingPace = getSavedReadingPace();
      const paceSel = document.getElementById('rcPaceSelect');
      if (paceSel) paceSel.value = raceState.readingPace;
      updatePaceHintUI();
      renderHubBanner();
      switchRacingTab(defaultTab || raceState.activeTab || 'worlds');
    } catch (err) {
      showToast('โหลดข้อมูลสนามแข่งไม่สำเร็จ: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  function showRacingPanel(panel) {
    document.getElementById('rcHubPanel').classList.toggle('hidden', panel !== 'hub');
    document.getElementById('rcArenaPanel').classList.toggle('hidden', panel !== 'arena');
    document.getElementById('rcResultPanel').classList.toggle('hidden', panel !== 'result');
  }

  function getCarCustom(carId) {
    const g = raceState.garage || {};
    const cust = (g.customizations && g.customizations[carId]) || {};
    const spec = CARS[carId] || CARS.solar_v12;
    return {
      bodyColor: cust.bodyColor || spec.defaultColor,
      decal: cust.decal || 'stripes',
      rimStyle: cust.rimStyle || 'gold',
      underglow: cust.underglow || 'cyan',
      engineLv: Number(cust.engineLv) || 1,
      nitroLv: Number(cust.nitroLv) || 1
    };
  }

  function getRankInfo(pts) {
    let cur = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (pts >= RANKS[i].minPts) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function updatePaceHintUI() {
    const p = READING_PACES[raceState.readingPace] || READING_PACES.SLOW;
    const hint = document.getElementById('rcPaceHint');
    if (hint) hint.textContent = '💡 ' + p.desc;
  }

  function renderHubBanner() {
    const g = raceState.garage;
    if (!g) return;
    const car = CARS[g.activeCarId] || CARS.solar_v12;
    const cust = getCarCustom(car.id);
    const rk = getRankInfo(g.careerPoints || 0);

    setCarImageSafe(document.getElementById('rcBannerCarImg'), car.img, cust.underglow);
    document.getElementById('rcBannerRacer').textContent = g.racerName || 'Racer';
    document.getElementById('rcBannerTeam').textContent = '🏁 ' + (g.teamName || 'Team Family Turbo');
    document.getElementById('rcBannerRank').textContent = rk.cur.icon + ' ' + rk.cur.title + ' • ' + (g.careerPoints || 0) + ' pts';
    document.getElementById('rcBannerCarName').textContent = car.name;
    document.getElementById('rcBannerStats').textContent = '⚡เครื่อง Lv.' + cust.engineLv + ' • 🔥ไนโตร Lv.' + cust.nitroLv;

    const homeImg = document.getElementById('homeCarPreviewImg');
    if (homeImg) setCarImageSafe(homeImg, car.img, '');
  }

  function setCarImageSafe(imgEl, url, underglowId) {
    if (!imgEl) return;
    const ug = UNDERGLOWS.find(u => u.id === underglowId);
    imgEl.style.filter = (ug && ug.color) ? ('drop-shadow(0 6px 12px ' + ug.color + ')') : 'drop-shadow(0 6px 10px rgba(0,0,0,0.75))';
    if (typeof buildSmartAssetCandidates === 'function') {
      const cands = buildSmartAssetCandidates(url, '');
      let idx = 0;
      imgEl.onerror = () => { idx++; if (idx < cands.length) imgEl.src = cands[idx]; else imgEl.onerror = null; };
      imgEl.src = cands[0];
    } else {
      imgEl.src = url;
    }
  }

  function switchRacingTab(tab) {
    raceState.activeTab = tab;
    document.querySelectorAll('.rc-tab-btn').forEach(b => {
      const active = b.dataset.rctab === tab;
      b.className = 'rc-tab-btn py-2 rounded-lg font-bold transition ' + (active ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-300 hover:bg-slate-800');
    });
    ['worlds', 'garage', 'passport', 'versus', 'dad'].forEach(t => {
      const id = 'rcTab' + t.charAt(0).toUpperCase() + t.slice(1);
      document.getElementById(id).classList.toggle('hidden', t !== tab);
    });

    if (tab === 'worlds') renderWorldsTab();
    else if (tab === 'garage') renderGarageTab();
    else if (tab === 'passport') renderPassportTab();
    else if (tab === 'versus') renderVersusTab();
    else if (tab === 'dad') renderDadTab();
  }

  // ==================== TAB 1: 5 WORLDS ====================
  function isWorldUnlocked(w) {
    const g = raceState.garage;
    if (!g || w.unlockPts === 0) return true;
    const stamps = g.passportStamps || [];
    const pts = Number(g.careerPoints) || 0;
    if (pts >= w.unlockPts) return true;
    if (w.reqWorld && stamps.indexOf(w.reqWorld) !== -1) return true;
    return false;
  }

  function renderWorldsTab() {
    const g = raceState.garage || {};
    const trophies = g.worldTrophies || {};
    const grid = document.getElementById('rcWorldsGrid');
    grid.innerHTML = '';

    // แถบสลับโหมด CTR 3D 6 เลน (Roblox Studio) vs 2.5D HD เดิม + การ์ดสนามใหญ่ 5,568 Studs
    const ctrCard = document.createElement('div');
    ctrCard.className = 'rounded-2xl p-3.5 border-2 border-cyan-400/80 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 space-y-2.5 shadow-xl';
    ctrCard.innerHTML =
      '<div class="flex items-center justify-between gap-2 flex-wrap">' +
        '<div>' +
          '<div class="font-black text-yellow-300 text-sm">🏆 CTR 6-LANE 3D GRAND CIRCUIT (5,568 STUDS)</div>' +
          '<div class="text-[11px] text-cyan-200">6 คัน (AI 5 คัน) • 5 ไบโอมรวด • กล่อง "?" จรวด/TNT/Blue Fire • ดริฟต์ • ประตูคำศัพท์!</div>' +
        '</div>' +
        '<button type="button" id="rcStartGrandCtr" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-amber-400 text-slate-950 font-black text-xs shadow-lg">🚀 ซิ่ง 6 เลน 3D!</button>' +
      '</div>' +
      '<div class="flex items-center justify-between text-[11px] border-t border-white/15 pt-2">' +
        '<span class="text-slate-300">🎮 เอนจินสนามแข่ง: <b class="text-emerald-300">' + (raceState.useCtr3d ? '3D CTR 6 เลน (Roblox Style)' : '2.5D HD Arcade เดิม') + '</b></span>' +
        '<button type="button" id="rcToggleCtrMode" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-[10px]">สลับเป็น ' + (raceState.useCtr3d ? '2.5D HD' : '3D CTR 6 เลน') + '</button>' +
      '</div>';
    grid.appendChild(ctrCard);

    ctrCard.querySelector('#rcStartGrandCtr').addEventListener('click', () => {
      raceState.useCtr3d = true;
      twoP = null;
      raceState.activeChampId = '';
      startHybridRace('grand_circuit', raceState.selectedDiff, g.activeCarId, g.racerName);
    });
    ctrCard.querySelector('#rcToggleCtrMode').addEventListener('click', () => {
      raceState.useCtr3d = !raceState.useCtr3d;
      renderWorldsTab();
    });

    WORLDS.forEach(w => {
      const unlocked = isWorldUnlocked(w);
      const tr = trophies[w.id] || '';
      const trIcon = tr === 'GOLD' ? '🥇 GOLD' : tr === 'SILVER' ? '🥈 SILVER' : tr === 'BRONZE' ? '🥉 BRONZE' : '';

      const card = document.createElement('div');
      card.className = 'relative overflow-hidden rounded-2xl p-3.5 border transition shadow-lg ' + (unlocked
        ? 'border-slate-500/80 hover:border-amber-400 cursor-pointer'
        : 'border-slate-800 opacity-65');
      card.style.background = 'linear-gradient(135deg, ' + w.skyTop + ' 0%, ' + w.skyBot + ' 100%)';

      card.innerHTML =
        '<img src="' + w.bgImg + '" alt="' + escapeHtml(w.short) + '" class="rc-world-cover absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none" onerror="this.remove()">' +
        '<div class="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/35 pointer-events-none"></div>' +
        '<div class="relative z-10 flex items-center justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5 flex-wrap">' +
              '<span class="font-extrabold text-white text-sm drop-shadow">' + w.icon + ' ' + escapeHtml(w.name) + '</span>' +
              (trIcon ? '<span class="px-1.5 py-0.5 rounded bg-black/65 border border-amber-400/40 text-amber-300 text-[10px] font-bold">' + trIcon + '</span>' : '') +
            '</div>' +
            '<div class="text-[11px] text-slate-100/90 mt-0.5 drop-shadow">' + escapeHtml(w.desc) + '</div>' +
            (!unlocked ? '<div class="text-[10px] text-amber-300 font-bold mt-1">🔒 ผ่านสนามก่อนหน้า หรือสะสม ' + w.unlockPts + ' Career Pts</div>' : '') +
          '</div>' +
          '<button type="button" ' + (unlocked ? '' : 'disabled') + ' class="rc-start-world shrink-0 px-3.5 py-2 rounded-xl font-extrabold text-xs ' +
            (unlocked ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg' : 'bg-slate-800 text-slate-500') + '">' +
            (unlocked ? '🏁 แข่งเลย!' : '🔒 ล็อก') + '</button>' +
        '</div>';

      if (unlocked) {
        card.querySelector('.rc-start-world').addEventListener('click', (e) => {
          e.stopPropagation();
          twoP = null;
          raceState.activeChampId = '';
          startHybridRace(w.id, raceState.selectedDiff, g.activeCarId, g.racerName);
        });
      }
      grid.appendChild(card);
    });
  }

  // ==================== TAB 2: MY DREAM GARAGE ====================
  function renderGarageTab() {
    const g = raceState.garage;
    if (!g) return;
    const activeId = g.activeCarId || 'solar_v12';
    const activeCar = CARS[activeId] || CARS.solar_v12;
    const cust = getCarCustom(activeId);
    const unlocked = g.unlockedCars || ['solar_v12', 'blue_phantom'];
    const ownedParts = g.specialParts || [];
    const el = document.getElementById('rcTabGarage');

    const engCost = cust.engineLv * 120;
    const nitCost = cust.nitroLv * 120;

    el.innerHTML = [
      '<div class="rounded-xl bg-slate-900/80 border border-slate-700 p-3 space-y-2 text-xs">',
        '<div class="font-bold text-amber-300">🪪 ข้อมูลนักแข่งและทีมของคุณ</div>',
        '<div class="grid grid-cols-2 gap-2">',
          '<input id="rcInpRacerName" type="text" maxlength="32" value="' + escapeHtml(g.racerName) + '" placeholder="ชื่อนักแข่ง" class="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white">',
          '<input id="rcInpTeamName" type="text" maxlength="36" value="' + escapeHtml(g.teamName) + '" placeholder="ชื่อทีมแข่ง" class="px-2.5 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white">',
        '</div>',
      '</div>',

      '<div class="grid grid-cols-2 gap-2">',
        Object.values(CARS).map(c => {
          const isOwned = unlocked.indexOf(c.id) !== -1;
          const isSel = c.id === activeId;
          return '<div class="rounded-xl p-2.5 border transition text-center space-y-1 ' +
            (isSel ? 'bg-indigo-950/90 border-amber-400 shadow-lg' : 'bg-slate-900/75 border-slate-700') + '">' +
            '<img data-carimg="' + c.img + '" src="' + c.img + '" alt="' + c.name + '" class="rc-garage-carimg w-full h-20 object-contain mx-auto ' + (isOwned ? '' : 'opacity-45 grayscale') + '">' +
            '<div class="font-extrabold text-xs text-white">' + c.name + '</div>' +
            '<div class="text-[10px] text-slate-400">' + c.subtitle + '</div>' +
            (isOwned
              ? '<button type="button" data-selcar="' + c.id + '" class="rc-sel-car w-full py-1.5 rounded-lg text-[11px] font-bold ' + (isSel ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 hover:bg-slate-600 text-white') + '">' + (isSel ? '✅ ใช้งานอยู่' : 'เลือกคันนี้') + '</button>'
              : '<button type="button" data-buycar="' + c.id + '" class="rc-buy-car w-full py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white">🔓 ปลดล็อก (' + c.costGold + ' 💰)</button>') +
          '</div>';
        }).join(''),
      '</div>',

      '<div class="rounded-2xl bg-slate-900/85 border border-cyan-500/35 p-3.5 space-y-3 text-xs">',
        '<div class="flex justify-between items-center">',
          '<span class="font-extrabold text-cyan-300">🎨 แต่งรถ: ' + activeCar.name + '</span>',
          '<span class="text-amber-300 font-bold">💰 ' + (playerProfile.gold || 0) + '</span>',
        '</div>',

        '<div><div class="text-[11px] text-slate-400 mb-1">สีตัวถัง (แสดงสดในสนามแข่ง)</div><div class="flex flex-wrap gap-1.5">' +
          BODY_COLORS.map(bc => '<button type="button" data-color="' + bc.hex + '" class="rc-pick-color px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1 ' + (cust.bodyColor === bc.hex ? 'border-white bg-slate-700 font-bold' : 'border-slate-700 bg-slate-800') + '"><span class="w-3 h-3 rounded-full inline-block border border-white/40" style="background:' + bc.hex + '"></span>' + bc.label + '</button>').join('') +
        '</div></div>',

        '<div class="grid grid-cols-3 gap-2">',
          '<div><label class="block text-[10px] text-slate-400 mb-1">ลายสติกเกอร์</label><select id="rcSelDecal" class="w-full px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white text-[11px]">' +
            DECALS.filter(d => !d.reqPart || ownedParts.indexOf(d.reqPart) !== -1)
              .map(d => '<option value="' + d.id + '"' + (cust.decal === d.id ? ' selected' : '') + '>' + d.label + '</option>').join('') +
          '</select></div>',
          '<div><label class="block text-[10px] text-slate-400 mb-1">ล้อแม็ก</label><select id="rcSelRim" class="w-full px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white text-[11px]">' +
            RIMS.filter(r => !r.reqPart || ownedParts.indexOf(r.reqPart) !== -1)
              .map(r => '<option value="' + r.id + '"' + (cust.rimStyle === r.id ? ' selected' : '') + '>' + r.label + '</option>').join('') +
          '</select></div>',
          '<div><label class="block text-[10px] text-slate-400 mb-1">ไฟใต้ท้องรถ</label><select id="rcSelGlow" class="w-full px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white text-[11px]">' +
            UNDERGLOWS.filter(u => !u.reqPart || ownedParts.indexOf(u.reqPart) !== -1)
              .map(u => '<option value="' + u.id + '"' + (cust.underglow === u.id ? ' selected' : '') + '>' + u.label + '</option>').join('') +
          '</select></div>',
        '</div>',

        '<div class="grid grid-cols-2 gap-2 pt-1">',
          '<button type="button" id="rcBtnUpgEng" ' + (cust.engineLv >= 5 ? 'disabled' : '') + ' class="py-2 px-2.5 rounded-xl bg-sky-900/70 hover:bg-sky-800 border border-sky-400/40 text-left disabled:opacity-45">' +
            '<div class="font-bold text-sky-200">⚡ เครื่องยนต์ Lv.' + cust.engineLv + '/5</div>' +
            '<div class="text-[10px] text-amber-300">' + (cust.engineLv >= 5 ? 'MAX LEVEL' : 'อัปเกรด (' + engCost + ' 💰)') + '</div>' +
          '</button>',
          '<button type="button" id="rcBtnUpgNit" ' + (cust.nitroLv >= 5 ? 'disabled' : '') + ' class="py-2 px-2.5 rounded-xl bg-purple-900/70 hover:bg-purple-800 border border-purple-400/40 text-left disabled:opacity-45">' +
            '<div class="font-bold text-purple-200">🔥 ไนโตร Lv.' + cust.nitroLv + '/5</div>' +
            '<div class="text-[10px] text-amber-300">' + (cust.nitroLv >= 5 ? 'MAX LEVEL' : 'อัปเกรด (' + nitCost + ' 💰)') + '</div>' +
          '</button>',
        '</div>',

        '<button type="button" id="rcBtnSaveGarage" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-extrabold text-white">💾 บันทึกการแต่งรถและชื่อทีม</button>',
      '</div>',

      '<div class="rounded-xl bg-amber-950/40 border border-amber-500/35 p-3 text-xs space-y-1.5">',
        '<div class="font-bold text-amber-300">🎁 ชิ้นส่วนรถพิเศษจาก DAD\'S CHALLENGE (' + ownedParts.length + '/6)</div>',
        ownedParts.length === 0
          ? '<div class="text-[11px] text-slate-400">ยังไม่มีชิ้นส่วนพิเศษ — ทำภารกิจจากคุณพ่อในแท็บ "🎯 พ่อสั่ง" เพื่อปลดล็อก!</div>'
          : '<div class="flex flex-wrap gap-1.5">' + ownedParts.map(pid => '<span class="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold">' + escapeHtml(DAD_PARTS[pid] || pid) + '</span>').join('') + '</div>',
      '</div>'
    ].join('');

    el.querySelectorAll('.rc-garage-carimg').forEach(img => {
      setCarImageSafe(img, img.dataset.carimg, '');
    });

    let chosenColor = cust.bodyColor;
    el.querySelectorAll('.rc-pick-color').forEach(btn => {
      btn.addEventListener('click', () => {
        chosenColor = btn.dataset.color;
        el.querySelectorAll('.rc-pick-color').forEach(b => b.classList.remove('border-white', 'bg-slate-700', 'font-bold'));
        btn.classList.add('border-white', 'bg-slate-700', 'font-bold');
      });
    });

    el.querySelectorAll('.rc-sel-car').forEach(btn => {
      btn.addEventListener('click', () => saveGarageAction({ activeCarId: btn.dataset.selcar }));
    });

    el.querySelectorAll('.rc-buy-car').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.buycar;
        if (confirm('ยืนยันปลดล็อก ' + CARS[cid].name + ' ด้วย ' + CARS[cid].costGold + ' Gold?')) {
          saveGarageAction({ unlockCarId: cid });
        }
      });
    });

    document.getElementById('rcBtnUpgEng').addEventListener('click', () => saveGarageAction({ upgradeType: 'engine', carId: activeId }));
    document.getElementById('rcBtnUpgNit').addEventListener('click', () => saveGarageAction({ upgradeType: 'nitro', carId: activeId }));

    document.getElementById('rcBtnSaveGarage').addEventListener('click', () => {
      const nextCust = {};
      nextCust[activeId] = {
        bodyColor: chosenColor,
        decal: document.getElementById('rcSelDecal').value,
        rimStyle: document.getElementById('rcSelRim').value,
        underglow: document.getElementById('rcSelGlow').value
      };
      saveGarageAction({
        racerName: document.getElementById('rcInpRacerName').value.trim(),
        teamName: document.getElementById('rcInpTeamName').value.trim(),
        activeCarId: activeId,
        customizations: nextCust
      });
    });
  }

  async function saveGarageAction(payload) {
    setLoading(true, 'กำลังบันทึกโรงรถ...');
    try {
      const res = await apiCall('race_save_garage', payload);
      raceState.garage = res.data.garage;
      if (res.data.newGold !== null && res.data.newGold !== undefined) {
        playerProfile.gold = res.data.newGold;
        document.getElementById('goldVal').textContent = res.data.newGold;
      }
      playSfx('powerup');
      showToast(res.message || 'บันทึกสำเร็จ!', 'success');
      renderHubBanner();
      renderGarageTab();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  // ==================== TAB 3: DREAM RACER PASSPORT & CAREER ====================
  function renderPassportTab() {
    const g = raceState.garage || {};
    const pts = Number(g.careerPoints) || 0;
    const rk = getRankInfo(pts);
    const stamps = g.passportStamps || [];
    const trophies = g.worldTrophies || {};
    const pct = rk.next ? Math.min(100, Math.round(((pts - rk.cur.minPts) / (rk.next.minPts - rk.cur.minPts)) * 100)) : 100;

    document.getElementById('rcTabPassport').innerHTML = [
      '<div class="rounded-2xl bg-gradient-to-br from-indigo-950/90 to-slate-900 border border-amber-400/40 p-4 space-y-2.5">',
        '<div class="flex justify-between items-center">',
          '<div><div class="text-[11px] text-slate-400">เส้นทางนักแข่ง (Racing Career)</div><div class="text-base font-extrabold text-amber-300">' + rk.cur.icon + ' ' + rk.cur.title + ' (' + rk.cur.th + ')</div></div>',
          '<div class="text-right text-xs"><div class="font-extrabold text-white">' + pts + ' pts</div><div class="text-[10px] text-emerald-300">ชนะ ' + (g.totalWins || 0) + ' / ' + (g.totalRaces || 0) + ' สนาม</div></div>',
        '</div>',
        '<div class="w-full h-3 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-400 to-cyan-400" style="width:' + pct + '%"></div></div>',
        '<div class="text-[11px] text-slate-300">' + (rk.next ? ('อีก ' + (rk.next.minPts - pts) + ' คะแนน → เลื่อนขั้นเป็น ' + rk.next.icon + ' ' + rk.next.title) : '🏆 คุณคือแชมป์โลกซูเปอร์คาร์สูงสุดแล้ว!') + '</div>',
      '</div>',

      '<div class="rounded-2xl bg-slate-900/85 border border-cyan-400/35 p-4 space-y-2.5">',
        '<div class="flex justify-between items-center">',
          '<span class="font-extrabold text-cyan-300 text-sm">🛂 Dream Racer Passport</span>',
          '<span class="text-xs font-bold text-amber-300">ตราประทับ ' + stamps.length + ' / 5 โลก</span>',
        '</div>',
        '<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">',
          WORLDS.map(w => {
            const has = stamps.indexOf(w.id) !== -1;
            const tr = trophies[w.id] || '';
            const badge = tr === 'GOLD' ? '🥇 GOLD CUP' : tr === 'SILVER' ? '🥈 SILVER' : tr === 'BRONZE' ? '🥉 BRONZE' : 'ยังไม่ผ่าน';
            return '<div class="rounded-xl p-3 text-center border ' + (has ? 'bg-indigo-950/70 border-amber-400/60' : 'bg-slate-950/60 border-slate-800 opacity-50') + '">' +
              '<div class="text-2xl">' + w.icon + '</div>' +
              '<div class="font-extrabold text-xs text-white mt-1">' + w.short + '</div>' +
              '<div class="text-[10px] mt-0.5 font-bold ' + (has ? 'text-amber-300' : 'text-slate-500') + '">' + badge + '</div>' +
            '</div>';
          }).join(''),
        '</div>',
      '</div>'
    ].join('');
  }

  // ==================== TAB 4: TWO PLAYER & FAMILY CHAMPIONSHIP ====================
  function renderVersusTab() {
    const members = raceState.members || [];
    const champs = raceState.championships || [];
    const isAdmin = Boolean(userPermissions && userPermissions.canManageMembers);
    const el = document.getElementById('rcTabVersus');

    const worldOpts = WORLDS.map(w => '<option value="' + w.id + '">' + w.icon + ' ' + w.short + '</option>').join('');
    const diffOpts = '<option value="KIDS">🌟 เด็กเล็ก (Kids)</option><option value="A1">📘 A1</option><option value="A2">📗 A2</option><option value="B1">📙 B1 (ผู้ใหญ่)</option><option value="MATH_EASY">➕ คณิตฯ ง่าย</option><option value="MATH_PRO">✖️ คณิตฯ คูณไว</option>';
    const carOpts = Object.values(CARS).map(c => '<option value="' + c.id + '">' + c.name + '</option>').join('');

    const p1Def = (raceState.garage && raceState.garage.racerName) || 'พี่คนโต';
    const otherMem = members.find(m => m.userId !== activeUserId);
    const p2Def = otherMem ? otherMem.displayName : 'น้องคนเล็ก';

    el.innerHTML = [
      '<div class="rounded-2xl bg-gradient-to-br from-rose-950/70 to-indigo-950/80 border border-rose-400/45 p-3.5 space-y-3 text-xs">',
        '<div class="font-extrabold text-amber-300 text-sm">👥 Two Player Mode (พี่น้องแข่งกัน 1 เครื่อง!)</div>',
        '<p class="text-[11px] text-slate-300">ตั้งระดับความยากแยกกันได้ตามวัย ผลัดกันซิ่งคนละ 1 รอบ แล้วประกาศชื่อแชมป์พร้อมพลุฉลอง!</p>',
        '<div class="grid grid-cols-2 gap-2">',
          '<div class="rounded-xl bg-slate-900/80 p-2.5 space-y-1.5 border border-indigo-400/40">',
            '<div class="font-bold text-indigo-300">🏎️ นักแข่งที่ 1 (P1)</div>',
            '<input id="rc2pName1" type="text" value="' + escapeHtml(p1Def) + '" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">',
            '<select id="rc2pCar1" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">' + carOpts + '</select>',
            '<select id="rc2pDiff1" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">' + diffOpts + '</select>',
          '</div>',
          '<div class="rounded-xl bg-slate-900/80 p-2.5 space-y-1.5 border border-cyan-400/40">',
            '<div class="font-bold text-cyan-300">🏎️ นักแข่งที่ 2 (P2)</div>',
            '<input id="rc2pName2" type="text" value="' + escapeHtml(p2Def) + '" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">',
            '<select id="rc2pCar2" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">' + carOpts + '</select>',
            '<select id="rc2pDiff2" class="w-full px-2 py-1.5 rounded bg-slate-800 border border-slate-600 text-white">' + diffOpts + '</select>',
          '</div>',
        '</div>',
        '<div class="flex gap-2 items-center">',
          '<select id="rc2pWorld" class="flex-1 px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-bold">' + worldOpts + '</select>',
          '<button type="button" id="rcBtnStart2P" class="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-extrabold">🏁 เริ่มแข่ง 2 คน!</button>',
        '</div>',
      '</div>',

      '<div class="rounded-2xl bg-slate-900/85 border border-amber-400/35 p-3.5 space-y-3 text-xs">',
        '<div class="font-extrabold text-amber-300 text-sm">🏆 Family Championship (ทัวร์นาเมนต์ครอบครัว)</div>',
        isAdmin ? (
          '<div class="rounded-xl bg-slate-800/80 p-2.5 space-y-2 border border-slate-700">' +
            '<div class="font-bold text-cyan-300">👑 คุณพ่อสร้างรายการแข่งใหม่</div>' +
            '<input id="rcChampTitle" type="text" placeholder="เช่น ศึกชิงแชมป์ซูเปอร์คาร์วันอาทิตย์" class="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-white">' +
            '<div class="grid grid-cols-3 gap-1.5">' +
              '<select id="rcChampWorld" class="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-white">' + worldOpts + '</select>' +
              '<select id="rcChampRounds" class="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-white"><option value="1">1 รอบ/คน</option><option value="2" selected>2 รอบ/คน</option><option value="3">3 รอบ/คน</option></select>' +
              '<button type="button" id="rcBtnCreateChamp" class="rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-white">➕ เปิดศึก</button>' +
            '</div>' +
          '</div>'
        ) : '',
        '<div id="rcChampList" class="space-y-2">' +
          (champs.length === 0
            ? '<div class="text-slate-500 text-center py-3">ยังไม่มีรายการ Family Championship</div>'
            : champs.map(ch => {
                const w = WORLDS.find(x => x.id === ch.worldId) || WORLDS[0];
                const rows = Object.values(ch.standings || {}).sort((a, b) => b.points - a.points);
                const isActive = ch.status === 'ACTIVE';
                return '<div class="rounded-xl bg-slate-800/80 border ' + (isActive ? 'border-amber-400/50' : 'border-slate-700') + ' p-3 space-y-2">' +
                  '<div class="flex justify-between items-center gap-2">' +
                    '<div><div class="font-extrabold text-white">' + escapeHtml(ch.title) + '</div><div class="text-[10px] text-slate-400">' + w.icon + ' ' + w.short + ' • แข่งคนละ ' + ch.targetRaces + ' รอบ</div></div>' +
                    '<div class="flex gap-1">' +
                      (isActive ? '<button type="button" data-champid="' + ch.champId + '" data-champworld="' + ch.worldId + '" class="rc-join-champ px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-[11px]">🏁 แข่งเก็บแต้ม</button>' : '<span class="px-2 py-1 rounded bg-emerald-600/30 text-emerald-300 font-bold text-[10px]">🏆 ' + escapeHtml(ch.championName) + '</span>') +
                      (isAdmin ? '<button type="button" data-delchamp="' + ch.champId + '" class="rc-del-champ px-2 py-1 rounded-lg bg-rose-900/70 text-rose-200 text-[10px]">ลบ</button>' : '') +
                    '</div>' +
                  '</div>' +
                  (rows.length > 0
                    ? '<div class="space-y-1 pt-1 border-t border-slate-700">' + rows.map((r, idx) => '<div class="flex justify-between text-[11px]"><span>' + (idx === 0 ? '🥇 ' : '🥈 ') + escapeHtml(r.racerName) + ' (' + r.races + '/' + ch.targetRaces + ' รอบ)</span><span class="font-bold text-amber-300">' + r.points + ' pts</span></div>').join('') + '</div>'
                    : '<div class="text-[10px] text-slate-400">ยังไม่มีผู้ลงแข่ง กด "แข่งเก็บแต้ม" ได้เลย!</div>') +
                '</div>';
              }).join('')) +
        '</div>',
      '</div>'
    ].join('');

    const car2Sel = document.getElementById('rc2pCar2');
    if (car2Sel) car2Sel.value = 'blue_phantom';

    document.getElementById('rcBtnStart2P').addEventListener('click', () => {
      twoP = {
        p1Name: document.getElementById('rc2pName1').value.trim() || 'Player 1',
        p1Car: document.getElementById('rc2pCar1').value,
        p1Diff: document.getElementById('rc2pDiff1').value,
        p1Score: 0,
        p2Name: document.getElementById('rc2pName2').value.trim() || 'Player 2',
        p2Car: document.getElementById('rc2pCar2').value,
        p2Diff: document.getElementById('rc2pDiff2').value,
        p2Score: 0,
        worldId: document.getElementById('rc2pWorld').value,
        currentTurn: 1
      };
      raceState.activeChampId = '';
      showToast('รอบของ ' + twoP.p1Name + ' เตรียมตัวซิ่ง!', 'info');
      startHybridRace(twoP.worldId, twoP.p1Diff, twoP.p1Car, twoP.p1Name);
    });

    if (isAdmin) {
      document.getElementById('rcBtnCreateChamp').addEventListener('click', async () => {
        const title = document.getElementById('rcChampTitle').value.trim() || 'Family Grand Prix Cup';
        const worldId = document.getElementById('rcChampWorld').value;
        const targetRaces = Number(document.getElementById('rcChampRounds').value) || 2;
        setLoading(true, 'กำลังสร้างรายการแข่งขัน...');
        try {
          const res = await apiCall('champ_create', { title, worldId, targetRaces });
          showToast(res.message, 'success');
          await openRacingHub('versus');
        } catch (err) { showToast(err.message, 'error'); setLoading(false); }
      });
    }

    el.querySelectorAll('.rc-join-champ').forEach(btn => {
      btn.addEventListener('click', () => {
        twoP = null;
        raceState.activeChampId = btn.dataset.champid;
        const g = raceState.garage;
        startHybridRace(btn.dataset.champworld, raceState.selectedDiff, g.activeCarId, g.racerName);
      });
    });

    el.querySelectorAll('.rc-del-champ').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('ลบรายการแข่งขันนี้ใช่ไหมครับ?')) return;
        setLoading(true, 'กำลังลบ...');
        try {
          await apiCall('champ_delete', { champId: btn.dataset.delchamp });
          await openRacingHub('versus');
        } catch (err) { showToast(err.message, 'error'); setLoading(false); }
      });
    });
  }

  // ==================== TAB 5: DAD'S CHALLENGE ====================
  function renderDadTab() {
    const isAdmin = Boolean(userPermissions && userPermissions.canManageMembers);
    const members = raceState.members || [];
    const list = raceState.challenges || [];
    const el = document.getElementById('rcTabDad');

    const targetOpts = '<option value="ALL">👨‍👧‍👦 ลูกทุกคน</option>' +
      members.map(m => '<option value="' + escapeHtml(m.userId) + '">' + escapeHtml(m.displayName) + '</option>').join('');
    const partOpts = Object.keys(DAD_PARTS).map(k => '<option value="' + k + '">' + escapeHtml(DAD_PARTS[k]) + '</option>').join('');

    el.innerHTML = [
      isAdmin ? (
        '<div class="rounded-2xl bg-gradient-to-br from-amber-950/75 to-slate-900 border border-amber-400/50 p-3.5 space-y-2.5 text-xs">' +
          '<div class="font-extrabold text-amber-300 text-sm">👑 DAD\'S CHALLENGE — คุณพ่อสร้างภารกิจพิเศษ</div>' +
          '<input id="rcDadTitle" type="text" placeholder="เช่น ตอบคณิตศาสตร์ให้ครบ 10 ข้อ หรือ ทบทวนภาษาอังกฤษ 5 นาที" class="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white">' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<select id="rcDadTarget" class="px-2 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white">' + targetOpts + '</select>' +
            '<select id="rcDadCat" class="px-2 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white">' +
              '<option value="math_10">➕ คณิตศาสตร์ (ตอบโจทย์ในเกม)</option>' +
              '<option value="vocab_10">📘 คำศัพท์อังกฤษ (ตอบโจทย์ในเกม)</option>' +
              '<option value="english_5min">⏱️ ทบทวนภาษาอังกฤษ / กิจกรรมจริง</option>' +
            '</select>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-2">' +
            '<input id="rcDadCount" type="number" min="3" max="20" value="10" class="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white" title="จำนวนข้อเป้าหมาย">' +
            '<select id="rcDadPart" class="col-span-2 px-2 py-2 rounded-lg bg-slate-900 border border-slate-600 text-white">' + partOpts + '</select>' +
          '</div>' +
          '<button type="button" id="rcBtnCreateDad" class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold">🚀 ส่งภารกิจให้ลูก (แจ้งเตือน Telegram)</button>' +
        '</div>'
      ) : '',

      '<div class="space-y-2">',
        '<div class="text-xs font-bold text-cyan-300">🎯 รายการภารกิจจากคุณพ่อ</div>',
        list.length === 0
          ? '<div class="rounded-xl bg-slate-900/70 border border-slate-700 p-4 text-center text-xs text-slate-400">ยังไม่มีภารกิจจากคุณพ่อในตอนนี้</div>'
          : list.map(ch => {
              const done = ch.status === 'COMPLETED';
              const pct = Math.min(100, Math.round(((ch.currentProgress || 0) / Math.max(1, ch.targetCount)) * 100));
              return '<div class="rounded-xl p-3 border text-xs space-y-2 ' + (done ? 'bg-emerald-950/40 border-emerald-500/40' : 'bg-slate-900/85 border-amber-400/50') + '">' +
                '<div class="flex justify-between items-start gap-2">' +
                  '<div class="min-w-0">' +
                    '<div class="font-extrabold text-white text-sm">' + (done ? '✅ ' : '🎯 ') + escapeHtml(ch.title) + '</div>' +
                    '<div class="text-[11px] text-slate-400">สำหรับ: ' + escapeHtml(ch.targetName) + ' • ความคืบหน้า ' + ch.currentProgress + '/' + ch.targetCount + '</div>' +
                    '<div class="text-[11px] text-amber-300 font-bold mt-0.5">🎁 ' + escapeHtml(ch.rewardPartName) + ' (+' + ch.rewardGold + ' 💰)</div>' +
                  '</div>' +
                  '<div class="flex flex-col gap-1 shrink-0">' +
                    (!done ? '<button type="button" data-playdad="' + ch.challengeId + '" class="rc-play-dad px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-[11px]">▶ ทำภารกิจ</button>' : '<span class="px-2 py-1 rounded bg-emerald-600/30 text-emerald-300 font-bold text-[10px]">สำเร็จแล้ว</span>') +
                    (!done && isAdmin ? '<button type="button" data-approvedad="' + ch.challengeId + '" class="rc-approve-dad px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px]">✔ พ่ออนุมัติ</button>' : '') +
                    (isAdmin ? '<button type="button" data-deldad="' + ch.challengeId + '" class="rc-del-dad px-2 py-1 rounded bg-rose-900/70 text-rose-200 text-[10px]">ลบ</button>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-amber-400 to-emerald-400" style="width:' + pct + '%"></div></div>' +
              '</div>';
            }).join(''),
      '</div>'
    ].join('');

    if (isAdmin) {
      document.getElementById('rcBtnCreateDad').addEventListener('click', async () => {
        const title = document.getElementById('rcDadTitle').value.trim();
        if (!title) { showToast('กรุณาพิมพ์ชื่อภารกิจก่อนครับ', 'warning'); return; }
        const sel = document.getElementById('rcDadTarget');
        setLoading(true, 'กำลังส่งภารกิจจากคุณพ่อ...');
        try {
          const res = await apiCall('dad_create_challenge', {
            title,
            targetUserId: sel.value,
            targetName: sel.options[sel.selectedIndex].text,
            taskCategory: document.getElementById('rcDadCat').value,
            targetCount: Number(document.getElementById('rcDadCount').value) || 10,
            rewardPartId: document.getElementById('rcDadPart').value,
            rewardGold: 150
          });
          showToast(res.message, 'success');
          await openRacingHub('dad');
        } catch (err) { showToast(err.message, 'error'); setLoading(false); }
      });
    }

    el.querySelectorAll('.rc-play-dad').forEach(btn => {
      btn.addEventListener('click', () => {
        const ch = list.find(x => x.challengeId === btn.dataset.playdad);
        if (ch) startDadChallengeQuiz(ch);
      });
    });

    el.querySelectorAll('.rc-approve-dad').forEach(btn => {
      btn.addEventListener('click', async () => {
        setLoading(true, 'กำลังอนุมัติและมอบชิ้นส่วนพิเศษ...');
        try {
          const res = await apiCall('dad_update_progress', { challengeId: btn.dataset.approvedad, forceComplete: true });
          playSfx('victory');
          showToast(res.message, 'success');
          await openRacingHub('dad');
        } catch (err) { showToast(err.message, 'error'); setLoading(false); }
      });
    });

    el.querySelectorAll('.rc-del-dad').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('ลบภารกิจนี้?')) return;
        setLoading(true, 'กำลังลบ...');
        try {
          await apiCall('dad_delete_challenge', { challengeId: btn.dataset.deldad });
          await openRacingHub('dad');
        } catch (err) { showToast(err.message, 'error'); setLoading(false); }
      });
    });
  }

  async function startDadChallengeQuiz(ch) {
    const remaining = Math.max(1, (ch.targetCount || 10) - (ch.currentProgress || 0));
    let questions = [];
    if (ch.taskCategory === 'math_10') {
      questions = generateMathQuestions(remaining, isKidMode ? 'MATH_EASY' : 'MATH_PRO', 4);
    } else {
      questions = await loadRacingQuestionBank(isKidMode ? 'KIDS' : 'A2', remaining, 4);
    }

    activeDadQuiz = { ch, questions, idx: 0, correct: 0 };
    document.getElementById('rcDqTitle').textContent = '🎯 ' + ch.title;
    document.getElementById('rcDqRewardTag').textContent = '🎁 ' + ch.rewardPartName;
    document.getElementById('rcDadQuizModal').classList.remove('hidden');
    renderDadQuizStep();
  }

  function renderDadQuizStep() {
    if (!activeDadQuiz) return;
    const { ch, questions, idx } = activeDadQuiz;
    const q = questions[idx];
    document.getElementById('rcDqProgress').textContent = 'ข้อที่ ' + (idx + 1) + ' / ' + questions.length;
    document.getElementById('rcDqBar').style.width = Math.round((idx / questions.length) * 100) + '%';
    document.getElementById('rcDqPrompt').textContent = q.prompt;
    const fb = document.getElementById('rcDqFeedback');
    fb.classList.add('hidden');

    if (q.speakText) speakText(q.speakText, isKidMode ? 0.88 : 0.95);

    const choicesEl = document.getElementById('rcDqChoices');
    choicesEl.innerHTML = '';
    q.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'py-3 px-2 rounded-xl bg-slate-800 hover:bg-indigo-600 border border-slate-600 font-bold text-sm text-white transition';
      btn.textContent = opt;
      btn.addEventListener('click', async () => {
        const right = String(opt) === String(q.answer);
        if (right) {
          playSfx('attack');
          fb.textContent = '✅ เยี่ยมมาก! ถูกต้อง!';
          fb.className = 'text-center text-xs font-bold py-1.5 rounded-lg bg-emerald-950/80 text-emerald-300';
          activeDadQuiz.correct++;
          activeDadQuiz.idx++;
          if (activeDadQuiz.idx >= questions.length) {
            document.getElementById('rcDadQuizModal').classList.add('hidden');
            setLoading(true, 'กำลังปลดล็อกชิ้นส่วนรถพิเศษจากคุณพ่อ...');
            try {
              const res = await apiCall('dad_update_progress', { challengeId: ch.challengeId, addProgress: activeDadQuiz.correct });
              playSfx('victory');
              showToast(res.message, 'success');
              await openRacingHub('dad');
            } catch (err) { showToast(err.message, 'error'); setLoading(false); }
            activeDadQuiz = null;
          } else {
            setTimeout(renderDadQuizStep, 420);
          }
        } else {
          playSfx('hit');
          fb.textContent = '💪 ลองอีกทีนะ! (เลือกคำตอบใหม่ได้เลย)';
          fb.className = 'text-center text-xs font-bold py-1.5 rounded-lg bg-rose-950/80 text-rose-300';
          btn.disabled = true;
          btn.classList.add('opacity-35');
        }
      });
      choicesEl.appendChild(btn);
    });
  }

  // ==================== QUESTION GENERATOR (ADAPTIVE ENGLISH + MATH) ====================
  function generateMathQuestions(count, mode, optCount) {
    const out = [];
    const numOpts = optCount || 3;
    for (let i = 0; i < count; i++) {
      let a, b, ans, sym;
      if (mode === 'MATH_PRO') {
        if (Math.random() < 0.65) {
          a = Math.floor(2 + Math.random() * 11);
          b = Math.floor(2 + Math.random() * 10);
          ans = a * b; sym = '×';
        } else {
          a = Math.floor(20 + Math.random() * 50);
          b = Math.floor(10 + Math.random() * 35);
          ans = a + b; sym = '+';
        }
      } else {
        if (Math.random() < 0.6) {
          a = Math.floor(2 + Math.random() * 18);
          b = Math.floor(2 + Math.random() * 15);
          ans = a + b; sym = '+';
        } else {
          a = Math.floor(10 + Math.random() * 20);
          b = Math.floor(1 + Math.random() * (a - 1));
          ans = a - b; sym = '-';
        }
      }
      const wrongs = new Set();
      while (wrongs.size < numOpts - 1) {
        const delta = Math.floor(1 + Math.random() * 7) * (Math.random() < 0.5 ? 1 : -1);
        const cand = Math.max(0, ans + delta);
        if (cand !== ans) wrongs.add(String(cand));
      }
      out.push({
        id: 'MATH_' + i,
        isMath: true,
        prompt: a + ' ' + sym + ' ' + b + ' = ?',
        speakText: '',
        answer: String(ans),
        options: shuffle([String(ans), ...Array.from(wrongs)])
      });
    }
    return out;
  }

  async function loadRacingQuestionBank(diffMode, count, optCount) {
    if (diffMode === 'MATH_EASY' || diffMode === 'MATH_PRO') {
      return generateMathQuestions(count, diffMode, optCount || 3);
    }

    const cefrFilter = diffMode === 'AUTO' ? (isKidMode ? 'KIDS' : 'ALL') : diffMode;
    try {
      const res = await apiCall('get_session_pack', { mode: 'vocab', limit: Math.max(12, count), cefrFilter });
      const items = (res.data && res.data.items) || [];
      if (items.length > 0) {
        return items.slice(0, count).map(it => {
          const wrongs = shuffle((it.distractors || []).filter(d => d && d !== it.meaning)).slice(0, (optCount || 3) - 1);
          while (wrongs.length < (optCount || 3) - 1) wrongs.push('ไม่ใช่คำนี้');
          return {
            id: it.id,
            type: 'vocab',
            isMath: false,
            word: it.word,
            ipa: it.ipa || '',
            prompt: it.word + (it.pos ? ' (' + it.pos + ')' : ''),
            speakText: it.word,
            answer: it.meaning,
            options: shuffle([it.meaning, ...wrongs])
          };
        });
      }
    } catch (e) {}

    const fb = [
      { prompt: 'dinosaur', ipa: '/ˈdaɪ.nə.sɔːr/', answer: 'ไดโนเสาร์', d: ['จรวด', 'ปราสาท'] },
      { prompt: 'rocket', ipa: '/ˈrɒk.ɪt/', answer: 'จรวด', d: ['ภูเขา', 'มหาสมุทร'] },
      { prompt: 'champion', ipa: '/ˈtʃæm.pi.ən/', answer: 'แชมเปียน', d: ['นักบิน', 'คุณหมอ'] },
      { prompt: 'victory', ipa: '/ˈvɪk.tər.i/', answer: 'ชัยชนะ', d: ['ความเร็ว', 'ถนน'] },
      { prompt: 'speed', ipa: '/spiːd/', answer: 'ความเร็ว', d: ['พวงมาลัย', 'สะพาน'] },
      { prompt: 'treasure', ipa: '/ˈtreʒ.ər/', answer: 'สมบัติ', d: ['หิมะ', 'ทะเล'] },
      { prompt: 'galaxy', ipa: '/ˈɡæl.ək.si/', answer: 'กาแล็กซี', d: ['สนามแข่ง', 'สายฟ้า'] },
      { prompt: 'engine', ipa: '/ˈen.dʒɪn/', answer: 'เครื่องยนต์', d: ['ล้อรถ', 'ภูเขาไฟ'] },
      { prompt: 'adventure', ipa: '/ədˈven.tʃər/', answer: 'การผจญภัย', d: ['การบ้าน', 'อาหารเย็น'] },
      { prompt: 'planet', ipa: '/ˈplæn.ɪt/', answer: 'ดาวเคราะห์', d: ['ดวงจันทร์', 'เมฆฝน'] },
      { prompt: 'shield', ipa: '/ʃiːld/', answer: 'โล่ป้องกัน', d: ['ดาบเหล็ก', 'คทาเวท'] },
      { prompt: 'robot', ipa: '/ˈrəʊ.bɒt/', answer: 'หุ่นยนต์', d: ['มังกร', 'แม่มด'] }
    ];
    return shuffle(fb).slice(0, count).map((x, i) => ({
      id: 'FB_' + i, isMath: false, word: x.prompt, ipa: x.ipa, prompt: x.prompt, speakText: x.prompt,
      answer: x.answer, options: shuffle([x.answer, ...x.d.slice(0, (optCount || 3) - 1)])
    }));
  }

  // ==================== HYBRID RACING 60FPS HD ENGINE (v6.6 LEARNING PACE) ====================
  async function startHybridRace(worldId, diffMode, carId, racerName) {
    preloadHdRacingAssets();
    const world = WORLDS.find(w => w.id === worldId) || WORLDS[0];
    const cid = CARS[carId] ? carId : 'solar_v12';
    const cust = getCarCustom(cid);
    const pace = READING_PACES[raceState.readingPace] || READING_PACES.SLOW;

    setLoading(true, 'กำลังสตาร์ทเครื่องยนต์ที่ ' + world.short + '...');
    const baseQuestionCount = 9;
    const questions = await loadRacingQuestionBank(diffMode, baseQuestionCount, 3);
    setLoading(false);

    showRacingPanel('arena');
    document.getElementById('rcHudWorldTitle').textContent = world.icon + ' ' + world.short + ' • ' + racerName;
    document.getElementById('rcQuestionBanner').classList.add('hidden');
    document.getElementById('rcOverlayFeedback').classList.add('hidden');

    // เปิดเอนจิน CTR 6-Lane 3D (Roblox Studio Style) เมื่อเปิดใช้งาน
    if (raceState.useCtr3d || worldId === 'grand_circuit') {
      try {
        const ctr = await ensureCtr3dLoaded();
        const worldSpec = worldId === 'grand_circuit'
          ? Object.assign({}, WORLDS[0], { id: 'tokyo', short: '5-Biome Grand Circuit', stamp: '🏆 CTR 5,568m' })
          : world;
        await ctr.start({
          UNDERGLOWS,
          playRaceSfx,
          showOverlayBanner,
          finishFromCtr3d: (wonFlag, snapObj) => completeHybridRace(wonFlag, snapObj)
        }, { worldId, world: worldSpec, pace, carId: cid, racerName, cust, questions });
        return;
      } catch (ctrErr) {
        console.warn('[CTR3D fallback to 2.5D]', ctrErr);
      }
    }

    const speedFactor = 1 + (cust.engineLv - 1) * 0.045;
    const nitroPower = 1 + (cust.nitroLv - 1) * 0.12;

    const initProps = [];
    for (let i = 0; i < 8; i++) {
      const d = (i + 0.5) / 8;
      initProps.push({ side: -1, y: d, variant: i % 3 });
      initProps.push({ side: 1, y: d, variant: (i + 1) % 3 });
    }

    eng = {
      running: true,
      world,
      pace,
      carId: cid,
      racerName,
      cust,
      speedFactor,
      nitroPower,
      lane: 1,
      targetLane: 1,
      laneX: 1,
      tilt: 0,
      dist: 0,
      finishDist: 9800,
      lapAnnounced: 1,
      rivalDist: 180,
      speed: 315,
      baseSpeed: 315 * speedFactor,
      nitroGauge: 25,
      nitroTimer: 0,
      slowTimer: 0,
      roadOffset: 0,
      curve: 0,
      targetCurve: 0,
      curveTimer: 2.5,
      parallaxX: 0,
      elapsed: 0,
      shakeTimer: 0,
      coins: 0,
      score: 0,
      combo: 0,
      questions,
      qIndex: 0,
      correctCount: 0,
      totalAnswered: 0,
      rematchIds: {},
      rematchCount: 0,
      vocabLog: {},
      srsResults: [],
      obstacles: [],
      pickups: [],
      props: initProps,
      particles: [],
      snowflakes: Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), r: 1.4 + Math.random() * 2.2, vx: -0.04 + Math.random() * 0.08, vy: 0.15 + Math.random() * 0.25 })),
      stars: Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * 0.44, r: 1 + Math.random() * 1.8 })),
      activeGate: null,
      nextGateDist: 660,
      gateInterval: 860,
      spawnTimer: 0,
      echoTimer: null,
      postSpeakTimer: null,
      lastBtnMode: '',
      lastNitroRounded: -1,
      lastTs: performance.now()
    };

    syncCenterActionButton();
    playRaceSfx('start');
    showOverlayBanner('🚦 LAP 1 / 2 — 3... 2... 1... GO!!', 'bg-amber-400 text-slate-950', 1700);
    rafId = requestAnimationFrame(raceLoop);
  }

  function clearRaceTimers() {
    if (!eng) return;
    if (eng.echoTimer) { clearTimeout(eng.echoTimer); eng.echoTimer = null; }
    if (eng.postSpeakTimer) { clearTimeout(eng.postSpeakTimer); eng.postSpeakTimer = null; }
  }

  function stopRaceEngine() {
    if (window.CTR3DEngine) window.CTR3DEngine.stop();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (eng) {
      clearRaceTimers();
      eng.running = false;
    }
    eng = null;
  }

  function moveLane(delta) {
    if (window.CTR3DEngine && window.CTR3DEngine.isActive()) { window.CTR3DEngine.steer(delta); return; }
    if (!eng || !eng.running) return;
    const next = Math.max(0, Math.min(2, eng.targetLane + delta));
    if (next !== eng.targetLane) {
      eng.targetLane = next;
      for (let i = 0; i < 6; i++) {
        eng.particles.push({
          x: 0, y: 0, laneBased: true, lane: eng.laneX,
          vx: -delta * (1.2 + Math.random() * 2), vy: 1 + Math.random() * 1.5,
          life: 0.35, maxLife: 0.35, r: 5 + Math.random() * 5,
          color: 'rgba(226,232,240,0.55)'
        });
      }
      playRaceSfx('steer');
    }
  }

  function handleCenterActionBtn() {
    if (window.CTR3DEngine && window.CTR3DEngine.isActive()) { window.CTR3DEngine.centerAction(); return; }
    if (!eng || !eng.running) return;
    if (eng.activeGate) {
      if (!eng.activeGate.dashing) {
        eng.activeGate.dashing = true;
        playRaceSfx('powerup');
      }
      return;
    }
    activateManualNitro();
  }

  function activateManualNitro() {
    if (!eng || !eng.running || eng.nitroGauge < 50) return;
    eng.nitroGauge = Math.max(0, eng.nitroGauge - 50);
    eng.nitroTimer = Math.max(eng.nitroTimer, 2.3 * eng.nitroPower);
    eng.shakeTimer = 0.25;
    playRaceSfx('nitro');
    showOverlayBanner('🔥 TURBO NITRO BOOST!!', 'bg-cyan-400 text-slate-950', 1400);
  }

  function syncCenterActionButton() {
    if (!eng) return;
    const btn = document.getElementById('rcBtnNitro');
    if (!btn) return;
    const mode = eng.activeGate ? 'dash' : 'nitro';
    const pct = Math.round(eng.nitroGauge);
    if (mode === 'dash') {
      if (eng.lastBtnMode !== 'dash') {
        eng.lastBtnMode = 'dash';
        btn.disabled = false;
        btn.className = 'kid-bouncy-btn py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-400 border-2 border-white font-extrabold text-sm text-slate-950 shadow-lg animate-pulse select-none';
        btn.innerHTML = '⚡ พุ่งชนเลย!';
      }
    } else {
      if (eng.lastBtnMode !== 'nitro' || eng.lastNitroRounded !== pct) {
        eng.lastBtnMode = 'nitro';
        eng.lastNitroRounded = pct;
        btn.disabled = eng.nitroGauge < 50;
        btn.className = 'kid-bouncy-btn py-4 rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 disabled:opacity-40 border border-cyan-300/60 font-extrabold text-sm text-white select-none';
        btn.innerHTML = '🔥 NITRO <span id="rcNitroPct">' + pct + '%</span>';
      }
    }
  }

  function showOverlayBanner(text, cls, durationMs) {
    const wrap = document.getElementById('rcOverlayFeedback');
    const badge = document.getElementById('rcOverlayBadge');
    badge.textContent = text;
    badge.className = 'inline-block px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold shadow-2xl border border-white/30 ' + cls;
    wrap.classList.remove('hidden');
    clearTimeout(wrap._t);
    wrap._t = setTimeout(() => wrap.classList.add('hidden'), durationMs || 1500);
  }

  function raceLoop(ts) {
    if (!eng || !eng.running) return;
    const dt = Math.min(0.05, Math.max(0.005, (ts - eng.lastTs) / 1000));
    eng.lastTs = ts;

    updateRacePhysics(dt);
    drawRaceFrame();

    if (eng && eng.running) {
      rafId = requestAnimationFrame(raceLoop);
    }
  }

  function recordVocabLog(q, isCorrect) {
    const key = q.id || q.prompt;
    if (!eng.vocabLog[key]) {
      eng.vocabLog[key] = {
        id: key,
        word: q.word || q.prompt,
        prompt: q.prompt,
        ipa: q.ipa || '',
        answer: q.answer,
        speakText: q.speakText || '',
        isMath: Boolean(q.isMath),
        firstWrong: !isCorrect,
        solvedOnRematch: false,
        everCorrect: isCorrect,
        attempts: 1
      };
    } else {
      const rec = eng.vocabLog[key];
      rec.attempts += 1;
      if (isCorrect) {
        rec.everCorrect = true;
        if (rec.firstWrong) rec.solvedOnRematch = true;
      }
    }
  }

  function updateRacePhysics(dt) {
    eng.elapsed += dt;
    if (eng.nitroTimer > 0) eng.nitroTimer = Math.max(0, eng.nitroTimer - dt);
    if (eng.slowTimer > 0) eng.slowTimer = Math.max(0, eng.slowTimer - dt);
    if (eng.shakeTimer > 0) eng.shakeTimer = Math.max(0, eng.shakeTimer - dt);

    const pace = eng.pace || READING_PACES.SLOW;
    const inBulletTime = Boolean(eng.activeGate && !eng.activeGate.dashing);

    // Bullet Time slows down road & rival fairly while child reads!
    let targetSpd;
    if (eng.activeGate && eng.activeGate.dashing) {
      targetSpd = eng.baseSpeed * 1.45;
    } else if (inBulletTime) {
      targetSpd = eng.baseSpeed * pace.roadFactor;
    } else if (eng.nitroTimer > 0) {
      targetSpd = eng.baseSpeed * 1.65;
    } else if (eng.slowTimer > 0) {
      targetSpd = eng.baseSpeed * 0.65;
    } else {
      targetSpd = eng.baseSpeed;
    }
    eng.speed += (targetSpd - eng.speed) * Math.min(1, dt * 7);

    // Pseudo-3D road curves (straighten out during Answer Gate)
    eng.curveTimer -= dt;
    if (eng.activeGate) {
      eng.targetCurve = 0;
    } else if (eng.curveTimer <= 0) {
      eng.curveTimer = 2.6 + Math.random() * 2.2;
      const maxCurve = (eng.world.id === 'grandprix' || eng.world.id === 'alpine' || eng.world.id === 'galaxy') ? 0.72 : 0.42;
      eng.targetCurve = (Math.random() * 2 - 1) * maxCurve;
    }
    eng.curve += (eng.targetCurve - eng.curve) * Math.min(1, dt * 1.6);

    const prevX = eng.laneX;
    eng.laneX += (eng.targetLane - eng.laneX) * Math.min(1, dt * 13);
    eng.tilt = (eng.laneX - prevX) * 3.1;
    eng.lane = Math.round(eng.laneX);

    const desiredParallax = -eng.curve * 32 - (eng.laneX - 1) * 14;
    eng.parallaxX += (desiredParallax - eng.parallaxX) * Math.min(1, dt * 4);

    // Distance & Fair Rival Pace (rival slows down during Bullet Time too!)
    eng.dist += eng.speed * dt * 0.34;
    eng.roadOffset = (eng.roadOffset + eng.speed * dt * 0.95) % 80;
    const pct = Math.min(1, eng.dist / eng.finishDist);

    // Lap 2 Announcement at 50%
    const curLap = pct >= 0.5 ? 2 : 1;
    if (curLap === 2 && eng.lapAnnounced < 2) {
      eng.lapAnnounced = 2;
      playRaceSfx('start');
      showOverlayBanner('🏁 LAP 2 / 2 — ครึ่งหลังแล้ว ลุยต่อเลย!', 'bg-cyan-400 text-slate-950', 1900);
    }

    const rivalScale = inBulletTime ? pace.roadFactor : 1.0;
    const rivalBase = eng.baseSpeed * eng.world.rivalSpeed * 0.312 * rivalScale;
    const rubber = pct > 0.80 ? (eng.dist > eng.rivalDist ? 1.05 : 0.94) : 1.0;
    eng.rivalDist += rivalBase * rubber * dt;

    const pill = document.getElementById('rcHudPhasePill');
    if (pct >= 0.82 && !eng.activeGate) {
      pill.textContent = '🔥 FINAL SPRINT!';
      pill.className = 'px-2 py-0.5 rounded-full bg-rose-600 text-white font-extrabold text-[10px] animate-pulse';
    } else if (eng.activeGate) {
      pill.textContent = eng.activeGate.waiting ? '🛑 รอเลือกคำตอบ' : '🐢 BULLET TIME';
      pill.className = 'px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px]';
    } else {
      pill.textContent = '🏎️ LAP ' + curLap + '/2 CRUISE';
      pill.className = 'px-2 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 font-bold text-[10px]';
    }

    // Spawn Answer Gate
    if (!eng.activeGate && eng.qIndex < eng.questions.length && eng.dist >= eng.nextGateDist && pct < 0.93) {
      const q = eng.questions[eng.qIndex];
      eng.activeGate = {
        q,
        y: 0.04,
        options: q.options.slice(0, 3),
        speakText: q.speakText,
        dashing: false,
        waiting: false
      };
      eng.obstacles = [];

      const qNum = eng.qIndex + 1;
      const qTot = eng.questions.length;
      document.getElementById('rcQBadgeLabel').textContent = pace.pauseAtY > 0
        ? ('🛑 ด่านคำถาม ' + qNum + '/' + qTot + ' • เลือกเลนแล้วกด ⚡ พุ่งชนเลย!')
        : ('🐢 ด่านคำถาม ' + qNum + '/' + qTot + ' • เลือกเลนให้ตรง (หรือกด ⚡ พุ่งชนเลย!)');
      document.getElementById('rcQRematchPill').classList.toggle('hidden', !q.isRematch);
      document.getElementById('rcQuestionText').textContent = q.prompt;
      document.getElementById('rcQuestionIpa').textContent = q.ipa || '';
      document.getElementById('rcQuestionBanner').classList.remove('hidden');

      // Audio Immersion: Speak twice automatically (1st normal -> 2nd slow 0.70x)
      clearRaceTimers();
      if (q.speakText) {
        speakText(q.speakText, isKidMode ? 0.88 : 0.96);
        eng.echoTimer = setTimeout(() => {
          if (eng && eng.running && eng.activeGate && eng.activeGate.q === q) {
            speakText(q.speakText, 0.70);
          }
        }, 2200);
      }
    }

    // Spawn Pickups & Obstacles during Cruise
    if (!eng.activeGate && pct < 0.95) {
      eng.spawnTimer -= dt;
      if (eng.spawnTimer <= 0) {
        eng.spawnTimer = 0.66;
        const lane = Math.floor(Math.random() * 3);
        const r = Math.random();
        if (r < 0.34) {
          eng.obstacles.push({ lane, y: 0.02, hit: false });
        } else if (r < 0.79) {
          eng.pickups.push({ lane, y: 0.02, kind: 'coin', taken: false });
        } else {
          eng.pickups.push({ lane, y: 0.02, kind: 'nitro', taken: false });
        }
      }
    }

    const travelRate = (eng.speed / 320) * 0.44 * dt;

    eng.props.forEach(pr => {
      pr.y += travelRate * 1.15;
      if (pr.y > 1.06) {
        pr.y = 0.02;
        pr.variant = Math.floor(Math.random() * 3);
      }
    });

    if (eng.world.id === 'alpine') {
      eng.snowflakes.forEach(sf => {
        sf.x = (sf.x + sf.vx * dt + 1) % 1;
        sf.y = (sf.y + sf.vy * dt) % 1;
      });
    }

    eng.particles.forEach(pt => {
      pt.x += pt.vx * dt * 60;
      pt.y += pt.vy * dt * 60;
      pt.life -= dt;
    });
    eng.particles = eng.particles.filter(pt => pt.life > 0);

    eng.pickups.forEach(p => {
      p.y += travelRate;
      if (!p.taken && p.y >= 0.78 && p.y <= 0.94 && Math.abs(p.lane - eng.laneX) < 0.48) {
        p.taken = true;
        if (p.kind === 'coin') {
          eng.coins += 5;
          eng.score += 25;
          playRaceSfx('coin');
        } else {
          eng.nitroGauge = Math.min(100, eng.nitroGauge + 30);
          eng.score += 35;
          playRaceSfx('powerup');
        }
      }
    });
    eng.pickups = eng.pickups.filter(p => !p.taken && p.y < 1.05);

    eng.obstacles.forEach(ob => {
      ob.y += travelRate;
      if (!ob.hit && ob.y >= 0.80 && ob.y <= 0.94 && Math.abs(ob.lane - eng.laneX) < 0.42) {
        ob.hit = true;
        if (eng.nitroTimer > 0) {
          eng.score += 40;
          eng.shakeTimer = 0.15;
          playRaceSfx('coin');
        } else {
          eng.slowTimer = 1.0;
          eng.shakeTimer = 0.25;
          eng.combo = 0;
          playRaceSfx('bump');
          showOverlayBanner('💥 ชนกรวย! เบรกนิดหน่อย ซิ่งต่อ!', 'bg-rose-600 text-white', 1200);
        }
      }
    });
    eng.obstacles = eng.obstacles.filter(ob => !ob.hit && ob.y < 1.05);

    // Move Answer Gate (Bullet Time / Pause-Wait / Manual Dash)
    if (eng.activeGate) {
      const g = eng.activeGate;
      if (g.dashing) {
        g.waiting = false;
        g.y += 2.35 * dt;
      } else if (pace.pauseAtY > 0 && g.y >= pace.pauseAtY) {
        g.waiting = true;
      } else {
        g.y += pace.gateRate * dt;
      }

      if (g.y >= 0.84) {
        clearRaceTimers();
        const chosenIdx = Math.max(0, Math.min(2, eng.lane));
        const chosenText = g.options[chosenIdx];
        const q = g.q;
        const isCorrect = String(chosenText) === String(q.answer);
        const wordLabel = q.word || q.prompt;

        eng.totalAnswered++;
        recordVocabLog(q, isCorrect);
        if (!q.isMath && q.id && !q.isRematch) {
          eng.srsResults.push({ id: q.id, type: 'vocab', isCorrect });
        }

        if (isCorrect) {
          eng.correctCount++;
          eng.combo++;
          const ptsGain = (q.isRematch ? 160 : 140) + eng.combo * 25;
          eng.score += ptsGain;
          eng.nitroTimer = 2.6 * eng.nitroPower;
          eng.nitroGauge = Math.min(100, eng.nitroGauge + 35);
          eng.shakeTimer = 0.22;
          playRaceSfx('nitro');
          const prefix = q.isRematch ? '🔁 แก้มือสำเร็จ! ' : '🔥 ถูกต้อง! ';
          showOverlayBanner(prefix + wordLabel + ' = ' + q.answer + ' (+' + ptsGain + ')', 'bg-emerald-500 text-slate-950', 2800);
        } else {
          eng.combo = 0;
          eng.slowTimer = 1.1;
          eng.shakeTimer = 0.24;
          playRaceSfx('bump');

          // Instant Rematch: queue missed question back into this same race!
          let rematchNote = '';
          const qKey = q.id || q.prompt;
          if (!q.isRematch && !eng.rematchIds[qKey] && eng.rematchCount < 3) {
            eng.rematchIds[qKey] = true;
            eng.rematchCount++;
            const rematchQ = Object.assign({}, q, {
              isRematch: true,
              options: shuffle(q.options.slice())
            });
            const insertPos = Math.min(eng.questions.length, eng.qIndex + 3);
            eng.questions.splice(insertPos, 0, rematchQ);
            // Ensure track is long enough for all remaining questions + Final Sprint
            const remAfter = eng.questions.length - (eng.qIndex + 1);
            const neededDist = eng.dist + (remAfter + 1) * eng.gateInterval + 950;
            if (neededDist > eng.finishDist) eng.finishDist = neededDist;
            rematchNote = ' (เดี๋ยวมีรอบแก้มือ!)';
          }
          showOverlayBanner('💡 จำไว้นะ! ' + wordLabel + ' = ' + q.answer + rematchNote, 'bg-amber-400 text-slate-950', 2900);
        }

        // Echo Memory: pronounce English word again alongside the 2.8s reveal banner
        if (q.speakText) {
          eng.postSpeakTimer = setTimeout(() => {
            if (eng && eng.running) speakText(q.speakText, 0.84);
          }, 260);
        }

        eng.qIndex++;
        eng.nextGateDist = eng.dist + eng.gateInterval;
        eng.activeGate = null;
        document.getElementById('rcQuestionBanner').classList.add('hidden');
      }
    }

    document.getElementById('rcHudLap').textContent = curLap + '/2';
    document.getElementById('rcHudDist').textContent = Math.round(pct * 100) + '%';
    document.getElementById('rcHudCoins').textContent = '💰' + eng.coins;
    document.getElementById('rcHudScore').textContent = eng.score;
    document.getElementById('rcPlayerBar').style.width = Math.round(pct * 100) + '%';
    document.getElementById('rcRivalBar').style.width = Math.min(100, Math.round((eng.rivalDist / eng.finishDist) * 100)) + '%';
    syncCenterActionButton();

    if (eng.dist >= eng.finishDist) {
      const won = eng.dist >= eng.rivalDist || eng.correctCount >= Math.ceil(Math.max(1, eng.totalAnswered) * 0.55);
      completeHybridRace(won);
    }
  }

  // ==================== 2.5D HD ARCADE CANVAS RENDERER ====================
  function drawRaceFrame() {
    const canvas = document.getElementById('rcCanvas');
    if (!canvas || !eng) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const w = eng.world;
    const horizonY = H * 0.42;

    ctx.save();
    if (eng.shakeTimer > 0) {
      const mag = eng.shakeTimer * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. HD Panoramic World Backdrop (Parallax) or Gradient Fallback
    const bgAsset = hdAssets.bgs[w.id];
    if (bgAsset && bgAsset.loaded) {
      // Draw upper panoramic region (top ~56% of source image) spanning above & slightly below horizon
      const srcH = bgAsset.img.naturalHeight * 0.58;
      const drawW = W + 96;
      const drawH = horizonY + 24;
      const drawX = -48 + eng.parallaxX;
      ctx.drawImage(bgAsset.img, 0, 0, bgAsset.img.naturalWidth, srcH, drawX, 0, drawW, drawH);

      // Soft horizon atmospheric glow blending photo into road
      const haze = ctx.createLinearGradient(0, horizonY - 38, 0, horizonY + 18);
      haze.addColorStop(0, 'rgba(0,0,0,0)');
      haze.addColorStop(0.75, w.glowA || 'rgba(15,23,42,0.45)');
      haze.addColorStop(1, w.ground || '#090d1a');
      ctx.fillStyle = haze;
      ctx.fillRect(0, horizonY - 38, W, 56);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, w.skyTop);
      sky.addColorStop(1, w.skyBot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY + 4);
      drawWorldSceneryFallback(ctx, W, H, horizonY, w);
    }

    // 2. Ground Plane below Horizon (Rich world-themed gradient)
    const gnd = ctx.createLinearGradient(0, horizonY, 0, H);
    gnd.addColorStop(0, w.ground || '#090d1a');
    gnd.addColorStop(1, '#050811');
    ctx.fillStyle = gnd;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Helper: Curved Perspective Road Slice X & Half-Width
    const topHalf = W * 0.11;
    const botHalf = W * 0.49;
    const baseCx = W / 2;

    const roadSlice = (p) => {
      // p in [0..1]: 0 at horizon, 1 at bottom of screen
      const sy = horizonY + p * (H - horizonY);
      const hw = topHalf + p * (botHalf - topHalf);
      const curveShift = eng.curve * Math.pow(1 - p, 1.85) * (W * 0.24);
      return { cx: baseCx + curveShift, y: sy, hw };
    };

    const project = (laneFloat, depth) => {
      const p = Math.pow(Math.max(0, Math.min(1.12, depth)), 1.55);
      const sl = roadSlice(p);
      const laneOffset = (laneFloat - 1) * (sl.hw * 0.65);
      return { x: sl.cx + laneOffset, y: sl.y, s: 0.22 + p * 0.98, hw: sl.hw, cx: sl.cx };
    };

    // 3. Draw Segmented Curved Pseudo-3D Road Strips
    const numStrips = 28;
    const phase = (eng.roadOffset / 80); // 0..1
    for (let i = 0; i < numStrips; i++) {
      const t0 = i / numStrips;
      const t1 = (i + 1) / numStrips;
      const p0 = t0 * t0;
      const p1 = t1 * t1;
      const s0 = roadSlice(p0);
      const s1 = roadSlice(p1);

      const bandIdx = Math.floor((1 - t0) * 10 + phase * 2);
      const isAlt = bandIdx % 2 === 0;

      // Asphalt Strip
      ctx.beginPath();
      ctx.moveTo(s0.cx - s0.hw, s0.y);
      ctx.lineTo(s0.cx + s0.hw, s0.y);
      ctx.lineTo(s1.cx + s1.hw, s1.y + 1);
      ctx.lineTo(s1.cx - s1.hw, s1.y + 1);
      ctx.closePath();

      if (w.id === 'galaxy') {
        ctx.fillStyle = isAlt ? '#111638' : '#0b0f29';
      } else if (w.id === 'tokyo') {
        ctx.fillStyle = isAlt ? '#161b30' : '#101526';
      } else {
        ctx.fillStyle = isAlt ? w.road : shadeHex(w.road, -12);
      }
      ctx.fill();

      // World-Specific Surface Shimmer / Reflections on Road
      if (w.id === 'tokyo') {
        // Wet neon pink (right) & cyan (left) puddles reflecting skyscrapers
        ctx.fillStyle = isAlt ? w.glowB : 'rgba(56,189,248,0.14)';
        ctx.beginPath();
        ctx.moveTo(s0.cx - s0.hw * 0.92, s0.y);
        ctx.lineTo(s0.cx - s0.hw * 0.25, s0.y);
        ctx.lineTo(s1.cx - s1.hw * 0.25, s1.y + 1);
        ctx.lineTo(s1.cx - s1.hw * 0.92, s1.y + 1);
        ctx.fill();

        ctx.fillStyle = isAlt ? 'rgba(236,72,153,0.16)' : w.glowA;
        ctx.beginPath();
        ctx.moveTo(s0.cx + s0.hw * 0.15, s0.y);
        ctx.lineTo(s0.cx + s0.hw * 0.92, s0.y);
        ctx.lineTo(s1.cx + s1.hw * 0.92, s1.y + 1);
        ctx.lineTo(s1.cx + s1.hw * 0.15, s1.y + 1);
        ctx.fill();
      } else if (w.id === 'miami') {
        // Golden sunset glint down center lane
        ctx.fillStyle = isAlt ? 'rgba(253,224,71,0.16)' : 'rgba(251,146,60,0.20)';
        ctx.beginPath();
        ctx.moveTo(s0.cx - s0.hw * 0.26, s0.y);
        ctx.lineTo(s0.cx + s0.hw * 0.26, s0.y);
        ctx.lineTo(s1.cx + s1.hw * 0.26, s1.y + 1);
        ctx.lineTo(s1.cx - s1.hw * 0.26, s1.y + 1);
        ctx.fill();
      } else if (w.id === 'galaxy') {
        // Glowing neon lane rails across cosmic track
        [-0.86, -0.33, 0.33, 0.86].forEach((frac, li) => {
          ctx.strokeStyle = li === 0 || li === 3 ? '#e879f9' : '#22d3ee';
          ctx.lineWidth = Math.max(1.5, p1 * 5);
          ctx.beginPath();
          ctx.moveTo(s0.cx + s0.hw * frac, s0.y);
          ctx.lineTo(s1.cx + s1.hw * frac, s1.y + 1);
          ctx.stroke();
        });
      }

      // Curbs / Neon Side Rails
      const cw0 = Math.max(4, s0.hw * 0.065);
      const cw1 = Math.max(5, s1.hw * 0.065);
      ctx.fillStyle = isAlt ? w.shoulderA : w.shoulderB;
      ctx.beginPath();
      ctx.moveTo(s0.cx - s0.hw - cw0, s0.y); ctx.lineTo(s0.cx - s0.hw, s0.y);
      ctx.lineTo(s1.cx - s1.hw, s1.y + 1); ctx.lineTo(s1.cx - s1.hw - cw1, s1.y + 1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s0.cx + s0.hw, s0.y); ctx.lineTo(s0.cx + s0.hw + cw0, s0.y);
      ctx.lineTo(s1.cx + s1.hw + cw1, s1.y + 1); ctx.lineTo(s1.cx + s1.hw, s1.y + 1);
      ctx.fill();

      // 2 Inner Dashed Lane Dividers
      if (isAlt && w.id !== 'galaxy') {
        ctx.strokeStyle = w.id === 'tokyo' ? 'rgba(186,230,253,0.75)' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = Math.max(1.5, p1 * 4.5);
        [-1 / 3, 1 / 3].forEach(frac => {
          ctx.beginPath();
          ctx.moveTo(s0.cx + s0.hw * frac, s0.y);
          ctx.lineTo(s1.cx + s1.hw * frac, s1.y);
          ctx.stroke();
        });
      }
    }

    // 4. Draw Roadside 2.5D Props (sorted far -> near)
    const sortedProps = eng.props.slice().sort((a, b) => a.y - b.y);
    sortedProps.forEach(pr => {
      const p = Math.pow(Math.max(0, Math.min(1.06, pr.y)), 1.55);
      const sl = roadSlice(p);
      const sc = 0.2 + p * 1.15;
      const px = sl.cx + pr.side * (sl.hw * 1.24);
      drawRoadsideProp(ctx, px, sl.y, sc, pr.side, w.propStyle, pr.variant);
    });

    // 5. Draw Pickups (Coins & Nitro Orbs)
    eng.pickups.forEach(pk => {
      const pt = project(pk.lane, pk.y);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      const r = 15 * pt.s;
      const bob = Math.sin(eng.elapsed * 8 + pk.lane) * 4 * pt.s;
      ctx.shadowColor = pk.kind === 'coin' ? '#facc15' : '#22d3ee';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, -r + bob, r, 0, Math.PI * 2);
      ctx.fillStyle = pk.kind === 'coin' ? '#facc15' : '#22d3ee';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 ' + Math.max(10, Math.round(15 * pt.s)) + 'px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pk.kind === 'coin' ? '$' : 'N', 0, -r + bob + 1);
      ctx.restore();
    });

    // 6. Draw Obstacles (Glowing Hazard Cones)
    eng.obstacles.forEach(ob => {
      const pt = project(ob.lane, ob.y);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      const sz = 25 * pt.s;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 0.85, sz * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -sz * 1.45);
      ctx.lineTo(sz * 0.72, 0);
      ctx.lineTo(-sz * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-sz * 0.36, -sz * 0.72, sz * 0.72, sz * 0.24);
      ctx.restore();
    });

    // 7. Draw Holographic 3-Lane Answer Gate (Multi-line readable + Target Arrow + Bullet Time Frame)
    if (eng.activeGate) {
      const g = eng.activeGate;
      const ptMid = project(1, g.y);
      const gateW = (ptMid.hw * 2) / 3;
      const gateH = Math.max(40, 82 * ptMid.s);

      // Subtle Bullet-Time Edge Glow
      if (!g.dashing) {
        ctx.save();
        ctx.strokeStyle = g.waiting ? 'rgba(250, 204, 21, 0.72)' : 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        ctx.restore();
      }

      g.options.forEach((optText, laneIdx) => {
        const pt = project(laneIdx, g.y);
        const gx = pt.x - gateW * 0.47;
        const gy = pt.y - gateH;
        const bw = gateW * 0.94;
        const isTargeted = eng.lane === laneIdx;

        ctx.save();
        ctx.shadowColor = isTargeted ? '#fde047' : '#38bdf8';
        ctx.shadowBlur = isTargeted ? 22 : 10;
        const grad = ctx.createLinearGradient(gx, gy, gx, gy + gateH);
        if (isTargeted) {
          grad.addColorStop(0, 'rgba(250, 204, 21, 0.96)');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0.95)');
        } else {
          grad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
          grad.addColorStop(1, 'rgba(30, 41, 59, 0.90)');
        }
        ctx.fillStyle = grad;
        ctx.strokeStyle = isTargeted ? '#ffffff' : '#38bdf8';
        ctx.lineWidth = isTargeted ? 4 : 2;
        roundRect(ctx, gx, gy, bw, gateH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Glowing Target Arrow above selected lane
        if (isTargeted) {
          const arrowBob = Math.sin(eng.elapsed * 10) * 4;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(pt.x, gy - 4 + arrowBob);
          ctx.lineTo(pt.x - 10 * ptMid.s, gy - 17 * ptMid.s + arrowBob);
          ctx.lineTo(pt.x + 10 * ptMid.s, gy - 17 * ptMid.s + arrowBob);
          ctx.closePath();
          ctx.fill();
        }

        // Smart 1-or-2 line text wrapping so Thai meanings are 100% readable
        const rawStr = String(optText || '').trim();
        const fontSize = Math.max(12, Math.min(21, Math.round(18.5 * ptMid.s)));
        ctx.fillStyle = isTargeted ? '#0f172a' : '#ffffff';
        ctx.font = '800 ' + fontSize + 'px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const maxChars = Math.max(9, Math.floor((bw - 14) / (fontSize * 0.62)));
        if (rawStr.length <= maxChars) {
          ctx.fillText(rawStr, pt.x, gy + gateH / 2);
        } else {
          let splitAt = rawStr.lastIndexOf(' ', maxChars);
          if (splitAt < Math.floor(maxChars * 0.45)) splitAt = maxChars;
          const line1 = rawStr.slice(0, splitAt).trim();
          let line2 = rawStr.slice(splitAt).trim();
          if (line2.length > maxChars) line2 = line2.slice(0, maxChars - 1) + '…';
          ctx.fillText(line1, pt.x, gy + gateH * 0.35);
          ctx.fillText(line2, pt.x, gy + gateH * 0.68);
        }
        ctx.restore();
      });
    }

    // 8. Draw Rival Supercar during Final Sprint (last 22% of Lap 2)
    const pct = eng.dist / eng.finishDist;
    if (pct >= 0.78) {
      const gap = (eng.rivalDist - eng.dist) / 280;
      const rivalDepth = Math.max(0.26, Math.min(0.95, 0.86 - gap * 0.45));
      const rivalLane = eng.targetLane === 2 ? 0 : 2;
      const rpt = project(rivalLane, rivalDepth);
      drawHdRearSupercar(ctx, rpt.x, rpt.y, rpt.s * 0.92, 0, 'rival', {
        bodyColor: '#111827', decal: 'none', rimStyle: 'carbon', underglow: 'red'
      }, false, false, 'RIVAL');
    }

    // 9. Draw Tire Smoke & Spark Particles
    eng.particles.forEach(pt => {
      const basePt = pt.laneBased ? project(pt.lane, 0.91) : { x: 0, y: 0 };
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(basePt.x + pt.x, basePt.y + pt.y - 6, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 10. Draw Player's 3D HD Rear-View Supercar
    const carPt = project(eng.laneX, 0.90);
    const bounceY = Math.sin(eng.elapsed * (eng.nitroTimer > 0 ? 36 : 20)) * (eng.nitroTimer > 0 ? 2.2 : 1.0);
    drawHdRearSupercar(ctx, carPt.x, carPt.y + bounceY, 1.06, eng.tilt, eng.carId, eng.cust, eng.nitroTimer > 0, eng.slowTimer > 0, '');

    // 11. Alpine Falling Snowflakes Overlay
    if (w.id === 'alpine') {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      eng.snowflakes.forEach(sf => {
        ctx.beginPath();
        ctx.arc(sf.x * W, sf.y * H, sf.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 12. Nitro High-Speed Motion Lines & Vignette
    if (eng.nitroTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.60)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const lx = baseCx + side * (W * 0.28 + ((i * 53 + eng.roadOffset * 4) % (W * 0.24)));
        const ly = horizonY + ((i * 37 + eng.roadOffset * 5) % (H - horizonY));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + side * 48, ly + 42);
        ctx.stroke();
      }
    }

    // 13. Digital Speedometer HUD (KM/H) bottom-right on Canvas
    const kmh = Math.round((eng.speed / 315) * 235 + (eng.nitroTimer > 0 ? 45 : 0));
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.strokeStyle = eng.nitroTimer > 0 ? '#22d3ee' : 'rgba(148,163,184,0.45)';
    ctx.lineWidth = 2;
    roundRect(ctx, W - 122, H - 56, 110, 44, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = eng.nitroTimer > 0 ? '#38bdf8' : '#facc15';
    ctx.font = '800 22px Prompt, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(kmh), W - 46, H - 27);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px Prompt, sans-serif';
    ctx.fillText('KM/H', W - 18, H - 27);
    ctx.restore();

    ctx.restore();
  }

  function drawRoadsideProp(ctx, x, y, sc, side, style, variant) {
    ctx.save();
    ctx.translate(x, y);
    if (style === 'neon') {
      // Glowing Tokyo Streetlamp / Neon Sign Pole
      const h = 92 * sc;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = Math.max(2, 5 * sc);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
      const col = variant === 0 ? '#ec4899' : (variant === 1 ? '#22d3ee' : '#facc15');
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.fillRect(side * -14 * sc, -h * 0.85, 14 * sc, 28 * sc);
      ctx.shadowBlur = 0;
    } else if (style === 'palm') {
      // Miami Palm Tree Silhouette
      const h = 96 * sc;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = Math.max(2, 6 * sc);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * -10 * sc, -h * 0.5, side * -4 * sc, -h);
      ctx.stroke();
      ctx.fillStyle = '#064e3b';
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI + (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.ellipse(side * -4 * sc + Math.cos(ang) * 18 * sc, -h + Math.sin(ang) * 8 * sc, 20 * sc, 5 * sc, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'gp') {
      // Grand Prix Racing Banner Pole
      const h = 76 * sc;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1.5, 3 * sc);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
      ctx.fillStyle = variant % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.fillRect(0, -h, side * -18 * sc, 22 * sc);
    } else if (style === 'alpine') {
      // Snow Marker Post
      const h = 44 * sc;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-3 * sc, -h, 6 * sc, h);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-3 * sc, -h + 4 * sc, 6 * sc, 10 * sc);
    } else if (style === 'galaxy') {
      // Floating Glowing Space Crystal
      const sz = 26 * sc;
      const floatY = -36 * sc + Math.sin(eng.elapsed * 4 + variant) * 6 * sc;
      ctx.fillStyle = variant % 2 === 0 ? '#22d3ee' : '#c084fc';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, floatY - sz);
      ctx.lineTo(sz * 0.45, floatY);
      ctx.lineTo(0, floatY + sz * 0.6);
      ctx.lineTo(-sz * 0.45, floatY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function drawHdRearSupercar(ctx, x, y, scale, tilt, carId, cust, nitroOn, isBraking, tagText) {
    const rearAsset = hdAssets.rears[carId];
    if (!rearAsset || !rearAsset.loaded) {
      drawSupercarChaseFallback(ctx, x, y, scale, tilt, cust, nitroOn, tagText);
      return;
    }

    const img = rearAsset.img;
    const carSpec = CARS[carId] || { exhaustX: [-0.14, 0.14], exhaustY: 0.68 };
    const drawW = 198 * scale;
    const drawH = drawW * (img.naturalHeight / Math.max(1, img.naturalWidth));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * 0.11);

    // 1. Underglow Neon Aura (matches Garage selection!)
    const ug = UNDERGLOWS.find(u => u.id === cust.underglow);
    if (ug && ug.color) {
      ctx.save();
      ctx.shadowColor = ug.color;
      ctx.shadowBlur = 26;
      ctx.fillStyle = ug.color;
      ctx.globalAlpha = 0.46;
      ctx.beginPath();
      ctx.ellipse(0, -4 * scale, drawW * 0.48, 13 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Realistic Contact Shadow under Tires
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.beginPath();
    ctx.ellipse(0, -2 * scale, drawW * 0.47, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Red Tail-Light Reflection Pool on Road behind Car
    const tailGlow = ctx.createRadialGradient(0, 8 * scale, 4, 0, 8 * scale, drawW * 0.48);
    tailGlow.addColorStop(0, isBraking ? 'rgba(255, 30, 66, 0.65)' : 'rgba(255, 30, 66, 0.32)');
    tailGlow.addColorStop(1, 'rgba(255, 30, 66, 0)');
    ctx.fillStyle = tailGlow;
    ctx.beginPath();
    ctx.ellipse(0, 8 * scale, drawW * 0.50, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Crisp 3D Rear-View Supercar PNG Sprite
    ctx.drawImage(img, -drawW / 2, -drawH + 6 * scale, drawW, drawH);

    // 5. Customized Decal Badge Indicator on Rear Deck (if unlocked/selected)
    if (carId !== 'rival' && cust.decal === 'champ_star') {
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 8;
      ctx.font = 'bold ' + Math.round(16 * scale) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, -drawH * 0.42);
      ctx.shadowBlur = 0;
    }

    // 6. Dual / Quad Nitro Afterburner Flames shooting straight out of real exhausts!
    if (nitroOn) {
      const exList = carSpec.exhaustX || [-0.15, 0.15];
      const exY = (-drawH + 6 * scale) + drawH * (carSpec.exhaustY || 0.72);
      exList.forEach(normX => {
        const ex = normX * drawW;
        const flameLen = (26 + Math.random() * 24) * scale;
        const grad = ctx.createLinearGradient(ex, exY, ex, exY + flameLen);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.32, '#38bdf8');
        grad.addColorStop(0.7, '#818cf8');
        grad.addColorStop(1, 'rgba(99,102,241,0)');
        ctx.fillStyle = grad;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(ex - 7 * scale, exY);
        ctx.lineTo(ex + 7 * scale, exY);
        ctx.lineTo(ex, exY + flameLen);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    // 7. Rival Tag
    if (tagText) {
      ctx.fillStyle = 'rgba(225,29,72,0.9)';
      roundRect(ctx, -28 * scale, -drawH - 18 * scale, 56 * scale, 18 * scale, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 ' + Math.max(9, Math.round(11 * scale)) + 'px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, 0, -drawH - 9 * scale);
    }

    ctx.restore();
  }

  function shadeHex(hex, amt) {
    try {
      const num = parseInt(String(hex).replace('#', ''), 16);
      const r = Math.max(0, Math.min(255, (num >> 16) + amt));
      const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
      const b = Math.max(0, Math.min(255, (num & 255) + amt));
      return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
    } catch (e) {
      return hex;
    }
  }

  function drawWorldSceneryFallback(ctx, W, H, hy, w) {
    if (w.id === 'tokyo' || w.id === 'galaxy') {
      ctx.fillStyle = '#ffffff';
      eng.stars.forEach(st => {
        ctx.globalAlpha = 0.4 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    if (w.id === 'tokyo') {
      for (let i = 0; i < 16; i++) {
        const bx = i * 48;
        const bh = 42 + ((i * 31) % 80);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx, hy - bh, 42, bh);
        ctx.fillStyle = i % 2 === 0 ? '#ec4899' : '#38bdf8';
        ctx.fillRect(bx + 6, hy - bh + 8, 28, 4);
      }
    } else if (w.id === 'miami') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(W * 0.5, hy - 16, 54, Math.PI, 0);
      ctx.fill();
    } else if (w.id === 'alpine') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, hy); ctx.lineTo(160, hy - 105); ctx.lineTo(320, hy);
      ctx.lineTo(500, hy - 115); ctx.lineTo(W, hy); ctx.fill();
    } else if (w.id === 'galaxy') {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath(); ctx.arc(W * 0.78, hy - 78, 36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(W * 0.78, hy - 78, 64, 15, -0.25, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawSupercarChaseFallback(ctx, x, y, scale, tilt, cust, nitroOn, tagText) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * 0.14);
    ctx.scale(scale * 1.15, scale * 1.15);

    const ug = UNDERGLOWS.find(u => u.id === cust.underglow);
    if (ug && ug.color) {
      ctx.shadowColor = ug.color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = ug.color;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(0, 2, 54, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    const rim = RIMS.find(r => r.id === cust.rimStyle) || RIMS[0];
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-48, -14, 16, 18);
    ctx.fillRect(32, -14, 16, 18);
    ctx.fillStyle = rim.color;
    ctx.fillRect(-46, -9, 3, 9);
    ctx.fillRect(43, -9, 3, 9);

    ctx.fillStyle = cust.bodyColor || '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-46, -4); ctx.lineTo(-42, -26); ctx.lineTo(-26, -44);
    ctx.lineTo(26, -44); ctx.lineTo(42, -26); ctx.lineTo(46, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.fillRect(-47, -36, 94, 6);
    ctx.fillStyle = '#ff1e42';
    ctx.fillRect(-40, -21, 18, 5);
    ctx.fillRect(22, -21, 18, 5);

    if (nitroOn) {
      const fl = 18 + Math.random() * 18;
      [-14, 14].forEach(ex => {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(ex - 5, -4); ctx.lineTo(ex + 5, -4); ctx.lineTo(ex, fl); ctx.closePath();
        ctx.fill();
      });
    }
    if (tagText) {
      ctx.fillStyle = '#fb7185';
      ctx.font = 'bold 11px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tagText, 0, -50);
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ==================== FINISH, VICTORY CELEBRATION & ENCOURAGEMENT ====================
  async function completeHybridRace(won, externalSnap) {
    const snap = externalSnap || {
      world: eng.world,
      carId: eng.carId,
      racerName: eng.racerName,
      score: eng.score,
      coins: eng.coins,
      correctCount: eng.correctCount,
      totalAnswered: eng.totalAnswered,
      srsResults: eng.srsResults,
      vocabLog: Object.values(eng.vocabLog || {})
    };
    stopRaceEngine();

    if (twoP && twoP.currentTurn === 1) {
      twoP.p1Score = snap.score;
      twoP.currentTurn = 2;
      showRacingPanel('result');
      document.getElementById('rcResTrophyIcon').textContent = '🏁';
      document.getElementById('rcResBadge').textContent = 'TWO PLAYER — จบรอบที่ 1';
      document.getElementById('rcResTitle').textContent = twoP.p1Name + ' ทำได้ ' + snap.score + ' แต้ม!';
      document.getElementById('rcResMessage').textContent = 'ส่งเครื่องให้ ' + twoP.p2Name + ' เตรียมตัวซิ่งรอบที่ 2 เพื่อตัดสินแชมป์ได้เลย!';
      setCarImageSafe(document.getElementById('rcResCarImg'), CARS[twoP.p2Car].img, 'cyan');
      document.getElementById('rcResScore').textContent = snap.score;
      document.getElementById('rcResAcc').textContent = snap.correctCount + '/' + snap.totalAnswered;
      document.getElementById('rcResPts').textContent = 'รอบ 1';
      document.getElementById('rcResGold').textContent = '💰 ' + snap.coins;
      document.getElementById('rcTwoPCompareBox').classList.add('hidden');
      renderPitStopReview(snap.vocabLog);

      const btn = document.getElementById('rcResBtnPrimary');
      btn.textContent = '🏎️ ตาของ ' + twoP.p2Name + ' เริ่มซิ่ง!';
      btn.onclick = () => startHybridRace(twoP.worldId, twoP.p2Diff, twoP.p2Car, twoP.p2Name);
      playSfx('victory');
      return;
    }

    if (twoP && twoP.currentTurn === 2) {
      twoP.p2Score = snap.score;
      const winner = twoP.p1Score === twoP.p2Score ? 'เสมอกันทั้งคู่!' : (twoP.p1Score > twoP.p2Score ? twoP.p1Name : twoP.p2Name);
      showRacingPanel('result');
      startFireworks();
      playSfx('victory');
      document.getElementById('rcResTrophyIcon').textContent = '🏆';
      document.getElementById('rcResBadge').textContent = '🎉 TWO PLAYER CHAMPION';
      document.getElementById('rcResTitle').textContent = twoP.p1Score === twoP.p2Score ? '🤝 เสมอกันสุดมันส์!' : ('🏆 แชมป์คือ ' + winner + '!');
      document.getElementById('rcResMessage').textContent = 'สุดยอดทั้งพี่ทั้งน้อง! สนุกและเก่งมากทั้งคู่เลยครับ!';
      setCarImageSafe(document.getElementById('rcResCarImg'), CARS[twoP.p1Score >= twoP.p2Score ? twoP.p1Car : twoP.p2Car].img, 'gold');
      document.getElementById('rcResScore').textContent = Math.max(twoP.p1Score, twoP.p2Score);
      document.getElementById('rcResAcc').textContent = snap.correctCount + '/' + snap.totalAnswered;
      document.getElementById('rcResPts').textContent = '2P CUP';
      document.getElementById('rcResGold').textContent = '🎉';

      const cmp = document.getElementById('rcTwoPCompareBox');
      cmp.classList.remove('hidden');
      cmp.innerHTML =
        '<div class="font-bold text-amber-300">📊 สรุปคะแนนพี่น้อง</div>' +
        '<div>🏎️ ' + escapeHtml(twoP.p1Name) + ': <b>' + twoP.p1Score + ' คะแนน</b></div>' +
        '<div>🏎️ ' + escapeHtml(twoP.p2Name) + ': <b>' + twoP.p2Score + ' คะแนน</b></div>';

      renderPitStopReview(snap.vocabLog);
      announceWinnerVoice(winner, 'Family Two Player Cup');
      const btn = document.getElementById('rcResBtnPrimary');
      btn.textContent = '🔄 แข่งกันอีกรอบ!';
      btn.onclick = () => { stopFireworks(); openRacingHub('versus'); };
      twoP = null;
      return;
    }

    setLoading(true, 'กำลังบันทึกถ้วยรางวัลและตราประทับพาสปอร์ต...');
    let resData = null;
    try {
      const res = await apiCall('race_finish_race', {
        worldId: snap.world.id,
        won,
        raceScore: snap.score,
        coinsCollected: snap.coins,
        correctCount: snap.correctCount,
        totalQuestions: snap.totalAnswered,
        srsResults: snap.srsResults,
        champId: raceState.activeChampId || ''
      });
      resData = res.data;
      raceState.garage = resData.garage;
      if (resData.profileUpdate && resData.profileUpdate.profile) {
        renderProfile(resData.profileUpdate.profile);
      }
    } catch (err) {
      showToast('บันทึกผลไม่สำเร็จ: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }

    showRacingPanel('result');
    document.getElementById('rcTwoPCompareBox').classList.add('hidden');
    setCarImageSafe(document.getElementById('rcResCarImg'), CARS[snap.carId].img, won ? 'gold' : 'cyan');

    if (won) {
      startFireworks();
      playSfx('victory');
      document.getElementById('rcResTrophyIcon').textContent = '🏆';
      document.getElementById('rcResBadge').textContent = '🎉 VICTORY CELEBRATION • ' + snap.world.stamp;
      document.getElementById('rcResTitle').textContent = 'แชมป์สนาม ' + snap.world.short + '!';
      document.getElementById('rcResMessage').textContent =
        'ยินดีด้วย ' + snap.racerName + '! คุณเข้าเส้นชัยเป็นอันดับ 1 พร้อมรับถ้วยทองและตราประทับลง Dream Racer Passport เรียบร้อยแล้ว!';
      announceWinnerVoice(snap.racerName, snap.world.short);
    } else {
      playSfx('heal');
      document.getElementById('rcResTrophyIcon').textContent = '🌟';
      document.getElementById('rcResBadge').textContent = '💪 GREAT EFFORT RACER!';
      document.getElementById('rcResTitle').textContent = 'ยอดเยี่ยมมาก ' + snap.racerName + '!';
      document.getElementById('rcResMessage').textContent =
        'เกือบแซงได้แล้วนิดเดียวเอง! ทุกรอบที่ขับคุณเก่งขึ้นเสมอ แถมยังได้รับเหรียญ, XP และคะแนนสะสมเข้าโรงรถด้วย ลองอัปเกรดเครื่องยนต์หรือกด Nitro แซงรอบหน้าได้เลย!';
    }

    document.getElementById('rcResScore').textContent = snap.score;
    document.getElementById('rcResAcc').textContent = snap.correctCount + '/' + snap.totalAnswered;
    document.getElementById('rcResPts').textContent = '+' + (resData ? resData.ptsGained : 50);
    document.getElementById('rcResGold').textContent = '+' + (resData ? resData.goldGained : snap.coins) + '💰';
    renderPitStopReview(snap.vocabLog);

    const btn = document.getElementById('rcResBtnPrimary');
    btn.textContent = '🏎️ แข่งสนามนี้อีกรอบ';
    btn.onclick = () => {
      stopFireworks();
      startHybridRace(snap.world.id, raceState.selectedDiff, snap.carId, snap.racerName);
    };
  }

  function renderPitStopReview(vocabList) {
    const box = document.getElementById('rcPitStopBox');
    if (!box) return;
    if (!Array.isArray(vocabList) || vocabList.length === 0) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    // Sort: missed words first, then rematched words, then mastered words
    const sorted = vocabList.slice().sort((a, b) => {
      const rank = (x) => (!x.everCorrect ? 0 : (x.solvedOnRematch ? 1 : 2));
      return rank(a) - rank(b);
    });

    box.classList.remove('hidden');
    box.innerHTML =
      '<div class="flex justify-between items-center gap-2">' +
        '<span class="font-extrabold text-cyan-300 text-xs sm:text-sm">📚 Pit Stop — สรุปคำศัพท์ในสนามนี้ (' + sorted.length + ' คำ)</span>' +
        '<span class="text-[10px] text-slate-400">แตะ 🔊 ฟังซ้ำได้</span>' +
      '</div>' +
      '<div id="rcPitStopList" class="space-y-1.5 max-h-48 overflow-y-auto pr-1"></div>';

    const listEl = box.querySelector('#rcPitStopList');
    sorted.forEach(item => {
      const isMissed = !item.everCorrect;
      const isRematched = item.solvedOnRematch;
      const statusBadge = isMissed
        ? '<span class="px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-400/50 text-rose-200 text-[9px] font-bold">💡 ทบทวน</span>'
        : (isRematched
          ? '<span class="px-1.5 py-0.5 rounded bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 text-[9px] font-bold">🔁 แก้มือสำเร็จ</span>'
          : '<span class="px-1.5 py-0.5 rounded bg-emerald-600/30 border border-emerald-400/50 text-emerald-200 text-[9px] font-bold">✅ แม่นแล้ว</span>');

      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-2 p-2 rounded-xl border text-xs ' +
        (isMissed ? 'bg-rose-950/45 border-rose-500/45' : 'bg-slate-800/75 border-slate-700/80');
      row.innerHTML =
        '<div class="min-w-0 flex-1">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="font-extrabold text-white text-sm">' + escapeHtml(item.word) + '</span>' +
            (item.ipa ? '<span class="text-[10px] text-slate-400">' + escapeHtml(item.ipa) + '</span>' : '') +
            statusBadge +
          '</div>' +
          '<div class="text-teal-300 font-semibold text-xs mt-0.5">' + escapeHtml(item.answer) + '</div>' +
        '</div>' +
        (item.speakText
          ? '<div class="flex gap-1 shrink-0">' +
              '<button type="button" class="rc-ps-slow px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs" title="ฟังช้าๆ">🐢</button>' +
              '<button type="button" class="rc-ps-speak px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">🔊</button>' +
            '</div>'
          : '');

      if (item.speakText) {
        row.querySelector('.rc-ps-speak').addEventListener('click', () => speakText(item.speakText, 0.90));
        row.querySelector('.rc-ps-slow').addEventListener('click', () => speakText(item.speakText, 0.68));
      }
      listEl.appendChild(row);
    });
  }

  function announceWinnerVoice(racerName, worldShort) {
    try {
      const team = (raceState.garage && raceState.garage.teamName) || 'Team Turbo';
      speakText('Congratulations ' + racerName + ' from ' + team + '! You are the champion of ' + worldShort + '!', 0.94);
    } catch (e) {}
  }

  // ==================== VICTORY FIREWORKS ANIMATION ====================
  function startFireworks() {
    stopFireworks();
    const canvas = document.getElementById('rcFireworksCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const particles = [];
    const colors = ['#facc15', '#38bdf8', '#f472b6', '#34d399', '#fb923c', '#c084fc'];
    let tick = 0;

    function burst() {
      const cx = 60 + Math.random() * (canvas.width - 120);
      const cy = 30 + Math.random() * (canvas.height * 0.55);
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24;
        const spd = 1.4 + Math.random() * 2.8;
        particles.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 45 + Math.random() * 20, col });
      }
    }

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (tick % 28 === 0) burst();
      tick++;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life--;
        ctx.globalAlpha = Math.max(0, p.life / 60);
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        if (p.life <= 0) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      fireworkRafId = requestAnimationFrame(step);
    }
    step();
  }

  function stopFireworks() {
    if (fireworkRafId) { cancelAnimationFrame(fireworkRafId); fireworkRafId = null; }
  }

  // ==================== RACING WEB AUDIO SFX ====================
  function playRaceSfx(kind) {
    if (typeof sfxEnabled !== 'undefined' && !sfxEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__rcAudioCtx) window.__rcAudioCtx = new AC();
      const ctx = window.__rcAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;

      const tone = (f1, f2, dur, wave, vol) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = wave || 'triangle';
        osc.frequency.setValueAtTime(f1, now);
        if (f2) osc.frequency.exponentialRampToValueAtTime(f2, now + dur);
        g.gain.setValueAtTime(vol || 0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + dur);
      };

      if (kind === 'steer') tone(260, 340, 0.07, 'sine', 0.08);
      else if (kind === 'coin') tone(880, 1320, 0.12, 'triangle', 0.12);
      else if (kind === 'nitro') tone(180, 760, 0.35, 'sawtooth', 0.13);
      else if (kind === 'bump') tone(140, 65, 0.22, 'square', 0.13);
      else if (kind === 'start') { tone(440, 440, 0.15, 'triangle', 0.12); setTimeout(() => tone(880, 920, 0.28, 'triangle', 0.14), 220); }
      else if (kind === 'powerup') tone(520, 980, 0.16, 'triangle', 0.12);
    } catch (e) {}
  }

  window.openRacingHub = openRacingHub;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
