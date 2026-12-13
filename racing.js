/**
 * =====================================================================
 * SUPERCAR HYBRID RACING & DREAM GARAGE MODULE (racing.js v6.0)
 * Drop-in module for English RPG Mastery - Family Edition (GitHub Pages)
 * =====================================================================
 */
(function () {
  'use strict';

  // ==================== CATALOGS & CONSTANTS ====================
  const CARS = {
    solar_v12: {
      id: 'solar_v12', name: 'Solar V12', subtitle: 'Aventador SVJ Style',
      img: './images/car_solar_v12.png', costGold: 0, baseSpeed: 84, baseNitro: 82,
      defaultColor: '#f59e0b', badge: 'STARTER'
    },
    blue_phantom: {
      id: 'blue_phantom', name: 'Blue Phantom', subtitle: 'Chiron Super Sport Style',
      img: './images/car_blue_phantom.png', costGold: 0, baseSpeed: 88, baseNitro: 80,
      defaultColor: '#1d4ed8', badge: 'STARTER'
    },
    red_thunder: {
      id: 'red_thunder', name: 'Red Thunder', subtitle: 'Ferrari 488 Pista Style',
      img: './images/car_red_thunder.png', costGold: 350, baseSpeed: 91, baseNitro: 88,
      defaultColor: '#dc2626', badge: '350 💰'
    },
    dragon_spirit: {
      id: 'dragon_spirit', name: 'Dragon Spirit', subtitle: 'LB-Silhouette GT-RR Style',
      img: './images/car_dragon_spirit.png', costGold: 600, baseSpeed: 94, baseNitro: 95,
      defaultColor: '#f8fafc', badge: '600 💰'
    }
  };

  const WORLDS = [
    {
      id: 'tokyo', name: 'WORLD 1 – TOKYO NEON', short: 'Tokyo Neon', icon: '🗼',
      desc: 'เมืองญี่ปุ่นยามค่ำคืน แสงนีออน รถไฟฟ้า และถนนลอยฟ้า',
      unlockPts: 0, reqWorld: '', skyTop: '#070b24', skyBot: '#1e1b4b',
      road: '#1e293b', shoulderA: '#ec4899', shoulderB: '#06b6d4', accent: '#38bdf8',
      stamp: '🗼 TOKYO', rivalSpeed: 0.94
    },
    {
      id: 'miami', name: 'WORLD 2 – MIAMI COAST', short: 'Miami Coast', icon: '🌴',
      desc: 'ถนนเลียบทะเล พระอาทิตย์ตก และสะพานขนาดใหญ่',
      unlockPts: 100, reqWorld: 'tokyo', skyTop: '#4c1d95', skyBot: '#f97316',
      road: '#334155', shoulderA: '#facc15', shoulderB: '#fb7185', accent: '#f472b6',
      stamp: '🌴 MIAMI', rivalSpeed: 0.98
    },
    {
      id: 'grandprix', name: 'WORLD 3 – GRAND PRIX', short: 'Grand Prix', icon: '🏁',
      desc: 'สนามแข่งระดับโลก มีโค้งและทางตรงสำหรับแซง',
      unlockPts: 300, reqWorld: 'miami', skyTop: '#0c4a6e', skyBot: '#38bdf8',
      road: '#1f2937', shoulderA: '#ef4444', shoulderB: '#ffffff', accent: '#facc15',
      stamp: '🏁 GRAND PRIX', rivalSpeed: 1.03
    },
    {
      id: 'alpine', name: 'WORLD 4 – ALPINE DRAGON', short: 'Alpine Dragon', icon: '🏔️',
      desc: 'ถนนภูเขาสูง วิวหิมะ และทางโค้งสุดท้าทาย',
      unlockPts: 600, reqWorld: 'grandprix', skyTop: '#0f172a', skyBot: '#64748b',
      road: '#334155', shoulderA: '#38bdf8', shoulderB: '#e2e8f0', accent: '#7dd3fc',
      stamp: '🏔️ ALPINE', rivalSpeed: 1.08
    },
    {
      id: 'galaxy', name: 'WORLD 5 – GALAXY X', short: 'Galaxy X', icon: '🌌',
      desc: 'สนามแข่งอวกาศ ปลดล็อกเมื่อก้าวสู่ระดับแชมป์!',
      unlockPts: 1000, reqWorld: 'alpine', skyTop: '#020617', skyBot: '#3b0764',
      road: '#0f172a', shoulderA: '#a855f7', shoulderB: '#22d3ee', accent: '#c084fc',
      stamp: '🌌 GALAXY X', rivalSpeed: 1.13
    }
  ];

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

  // ==================== MODULE STATE ====================
  let raceState = {
    garage: null,
    challenges: [],
    championships: [],
    members: [],
    selectedWorldId: 'tokyo',
    selectedDiff: 'AUTO',
    activeChampId: '',
    activeTab: 'worlds'
  };

  let twoP = null;
  let eng = null;
  let rafId = null;
  let fireworkRafId = null;
  let activeDadQuiz = null;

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
            '<span class="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950">v6.0 NEW</span>' +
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
          '<div class="rounded-xl bg-slate-900/80 border border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">',
            '<span class="font-bold text-cyan-300">🎚️ ปรับความยากตามผู้เล่น:</span>',
            '<select id="rcDiffSelect" class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-white font-semibold text-xs">',
              '<option value="AUTO">✨ อัตโนมัติตามโปรไฟล์</option>',
              '<option value="KIDS">🌟 เด็กเล็ก / Kids (คำศัพท์ง่าย)</option>',
              '<option value="A1">📘 อังกฤษ A1 (เริ่มต้น)</option>',
              '<option value="A2">📗 อังกฤษ A2 (ระดับกลาง)</option>',
              '<option value="B1">📙 อังกฤษ B1 (ผู้ใหญ่/พี่โต)</option>',
              '<option value="MATH_EASY">➕ คณิตศาสตร์ (บวก-ลบ สนุกๆ)</option>',
              '<option value="MATH_PRO">✖️ คณิตศาสตร์ (สูตรคูณ-คิดไว)</option>',
            '</select>',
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

          '<div id="rcQuestionBanner" class="hidden rounded-xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-2 border-amber-400/70 p-2.5 flex items-center justify-between gap-2 shadow-lg">',
            '<div class="min-w-0 flex-1">',
              '<div class="text-[10px] text-amber-300 font-bold">🚦 พุ่งชนป้ายคำตอบที่ถูกต้องเพื่อรับ NITRO!</div>',
              '<div id="rcQuestionText" class="text-base sm:text-lg font-extrabold text-white leading-tight truncate">dinosaur</div>',
            '</div>',
            '<button type="button" id="rcBtnSpeakQ" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shrink-0">🔊 ฟัง</button>',
          '</div>',

          '<div class="grid grid-cols-3 gap-2 text-[11px] font-bold">',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">ระยะทาง</span><span id="rcHudDist" class="text-cyan-300">0%</span></div>',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">เหรียญ</span><span id="rcHudCoins" class="text-amber-300">💰 0</span></div>',
            '<div class="bg-slate-900/80 rounded-lg px-2 py-1 flex justify-between"><span class="text-slate-400">คะแนน</span><span id="rcHudScore" class="text-emerald-300">0</span></div>',
          '</div>',

          '<div class="relative w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">',
            '<div id="rcRivalBar" class="absolute inset-y-0 left-0 bg-rose-500/45 transition-all duration-150" style="width:0%"></div>',
            '<div id="rcPlayerBar" class="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-150" style="width:0%"></div>',
          '</div>',

          '<div class="relative rounded-xl overflow-hidden border border-slate-600 bg-slate-950 select-none">',
            '<canvas id="rcCanvas" width="540" height="400" class="w-full h-auto block touch-none"></canvas>',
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

    const bindSteer = (id, fn) => {
      const el = document.getElementById(id);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    };
    bindSteer('rcBtnLeft', () => moveLane(-1));
    bindSteer('rcBtnRight', () => moveLane(1));
    bindSteer('rcBtnNitro', () => activateManualNitro());

    document.getElementById('rcCanvas').addEventListener('pointerdown', (e) => {
      if (!eng || !eng.running) return;
      const rect = e.target.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const targetLane = relX < 0.34 ? 0 : (relX > 0.66 ? 2 : 1);
      eng.targetLane = targetLane;
      playRaceSfx('steer');
    });

    document.getElementById('rcBtnSpeakQ').addEventListener('click', () => {
      if (eng && eng.activeGate && eng.activeGate.speakText) {
        speakText(eng.activeGate.speakText, isKidMode ? 0.85 : 0.95);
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
      else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); activateManualNitro(); }
    });
  }

  // ==================== HUB LOADING & NAVIGATION ====================
  async function openRacingHub(defaultTab) {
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

    WORLDS.forEach(w => {
      const unlocked = isWorldUnlocked(w);
      const tr = trophies[w.id] || '';
      const trIcon = tr === 'GOLD' ? '🥇 GOLD' : tr === 'SILVER' ? '🥈 SILVER' : tr === 'BRONZE' ? '🥉 BRONZE' : '';

      const card = document.createElement('div');
      card.className = 'rounded-2xl p-3.5 border transition ' + (unlocked
        ? 'border-slate-600 hover:border-amber-400 cursor-pointer'
        : 'border-slate-800 opacity-60');
      card.style.background = 'linear-gradient(135deg, ' + w.skyTop + ' 0%, ' + w.skyBot + ' 100%)';

      card.innerHTML =
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5 flex-wrap">' +
              '<span class="font-extrabold text-white text-sm">' + w.icon + ' ' + escapeHtml(w.name) + '</span>' +
              (trIcon ? '<span class="px-1.5 py-0.5 rounded bg-black/50 text-amber-300 text-[10px] font-bold">' + trIcon + '</span>' : '') +
            '</div>' +
            '<div class="text-[11px] text-slate-200/90 mt-0.5">' + escapeHtml(w.desc) + '</div>' +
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
      const res = await apiCall('get_session_pack', { mode: 'vocab', limit: Math.max(8, count), cefrFilter });
      const items = (res.data && res.data.items) || [];
      if (items.length > 0) {
        return items.slice(0, count).map(it => {
          const wrongs = shuffle((it.distractors || []).filter(d => d && d !== it.meaning)).slice(0, (optCount || 3) - 1);
          while (wrongs.length < (optCount || 3) - 1) wrongs.push('ไม่ใช่คำนี้');
          return {
            id: it.id,
            type: 'vocab',
            isMath: false,
            prompt: it.word + (it.pos ? ' (' + it.pos + ')' : ''),
            speakText: it.word,
            answer: it.meaning,
            options: shuffle([it.meaning, ...wrongs])
          };
        });
      }
    } catch (e) {}

    const fb = [
      { prompt: 'dinosaur', answer: 'ไดโนเสาร์', d: ['จรวด', 'ปราสาท'] },
      { prompt: 'rocket', answer: 'จรวด', d: ['ภูเขา', 'มหาสมุทร'] },
      { prompt: 'champion', answer: 'แชมเปียน', d: ['นักบิน', 'คุณหมอ'] },
      { prompt: 'victory', answer: 'ชัยชนะ', d: ['ความเร็ว', 'ถนน'] },
      { prompt: 'speed', answer: 'ความเร็ว', d: ['พวงมาลัย', 'สะพาน'] },
      { prompt: 'turbo', answer: 'เทอร์โบ', d: ['หิมะ', 'ทะเล'] }
    ];
    return shuffle(fb).slice(0, count).map((x, i) => ({
      id: 'FB_' + i, isMath: true, prompt: x.prompt, speakText: x.prompt,
      answer: x.answer, options: shuffle([x.answer, ...x.d.slice(0, (optCount || 3) - 1)])
    }));
  }

  // ==================== HYBRID RACING 60FPS CANVAS ENGINE ====================
  async function startHybridRace(worldId, diffMode, carId, racerName) {
    const world = WORLDS.find(w => w.id === worldId) || WORLDS[0];
    const cid = CARS[carId] ? carId : 'solar_v12';
    const cust = getCarCustom(cid);

    setLoading(true, 'กำลังสตาร์ทเครื่องยนต์ที่ ' + world.short + '...');
    const questions = await loadRacingQuestionBank(diffMode, 6, 3);
    setLoading(false);

    showRacingPanel('arena');
    document.getElementById('rcHudWorldTitle').textContent = world.icon + ' ' + world.short + ' • ' + racerName;
    document.getElementById('rcQuestionBanner').classList.add('hidden');
    document.getElementById('rcOverlayFeedback').classList.add('hidden');

    const speedFactor = 1 + (cust.engineLv - 1) * 0.045;
    const nitroPower = 1 + (cust.nitroLv - 1) * 0.12;

    eng = {
      running: true,
      world,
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
      finishDist: 5200,
      rivalDist: 140,
      speed: 310,
      baseSpeed: 310 * speedFactor,
      nitroGauge: 25,
      nitroTimer: 0,
      slowTimer: 0,
      roadOffset: 0,
      coins: 0,
      score: 0,
      combo: 0,
      questions,
      qIndex: 0,
      correctCount: 0,
      totalAnswered: 0,
      srsResults: [],
      obstacles: [],
      pickups: [],
      activeGate: null,
      nextGateDist: 680,
      gateInterval: 780,
      spawnTimer: 0,
      lastTs: performance.now(),
      stars: Array.from({ length: 36 }, () => ({ x: Math.random(), y: Math.random() * 0.42, r: 1 + Math.random() * 1.8 }))
    };

    playRaceSfx('start');
    showOverlayBanner('🚦 3... 2... 1... GO!!', 'bg-amber-400 text-slate-950');
    rafId = requestAnimationFrame(raceLoop);
  }

  function stopRaceEngine() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (eng) eng.running = false;
    eng = null;
  }

  function moveLane(delta) {
    if (!eng || !eng.running) return;
    const next = Math.max(0, Math.min(2, eng.targetLane + delta));
    if (next !== eng.targetLane) {
      eng.targetLane = next;
      playRaceSfx('steer');
    }
  }

  function activateManualNitro() {
    if (!eng || !eng.running || eng.nitroGauge < 50) return;
    eng.nitroGauge = Math.max(0, eng.nitroGauge - 50);
    eng.nitroTimer = Math.max(eng.nitroTimer, 2.2 * eng.nitroPower);
    playRaceSfx('nitro');
    showOverlayBanner('🔥 TURBO NITRO BOOST!!', 'bg-cyan-400 text-slate-950');
  }

  function showOverlayBanner(text, cls) {
    const wrap = document.getElementById('rcOverlayFeedback');
    const badge = document.getElementById('rcOverlayBadge');
    badge.textContent = text;
    badge.className = 'inline-block px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-2xl ' + cls;
    wrap.classList.remove('hidden');
    clearTimeout(wrap._t);
    wrap._t = setTimeout(() => wrap.classList.add('hidden'), 1400);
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

  function updateRacePhysics(dt) {
    if (eng.nitroTimer > 0) eng.nitroTimer = Math.max(0, eng.nitroTimer - dt);
    if (eng.slowTimer > 0) eng.slowTimer = Math.max(0, eng.slowTimer - dt);

    const targetSpd = eng.nitroTimer > 0
      ? eng.baseSpeed * 1.62
      : (eng.slowTimer > 0 ? eng.baseSpeed * 0.62 : eng.baseSpeed);
    eng.speed += (targetSpd - eng.speed) * Math.min(1, dt * 6);

    const prevX = eng.laneX;
    eng.laneX += (eng.targetLane - eng.laneX) * Math.min(1, dt * 13);
    eng.tilt = (eng.laneX - prevX) * 2.8;
    eng.lane = Math.round(eng.laneX);

    eng.dist += eng.speed * dt * 0.34;
    eng.roadOffset = (eng.roadOffset + eng.speed * dt * 0.9) % 80;
    const pct = Math.min(1, eng.dist / eng.finishDist);

    const rivalBase = eng.baseSpeed * eng.world.rivalSpeed * 0.315;
    const rubber = pct > 0.72 ? (eng.dist > eng.rivalDist ? 1.06 : 0.95) : 1.0;
    eng.rivalDist += rivalBase * rubber * dt;

    const pill = document.getElementById('rcHudPhasePill');
    if (pct >= 0.75) {
      pill.textContent = '🔥 FINAL SPRINT!';
      pill.className = 'px-2 py-0.5 rounded-full bg-rose-600 text-white font-extrabold text-[10px] animate-pulse';
    } else if (eng.activeGate) {
      pill.textContent = '🚦 ANSWER GATE';
      pill.className = 'px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px]';
    } else {
      pill.textContent = '🏎️ HIGHWAY CRUISE';
      pill.className = 'px-2 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400/50 text-cyan-200 font-bold text-[10px]';
    }

    if (!eng.activeGate && eng.qIndex < eng.questions.length && eng.dist >= eng.nextGateDist && pct < 0.94) {
      const q = eng.questions[eng.qIndex];
      eng.activeGate = {
        q,
        y: 0.05,
        options: q.options.slice(0, 3),
        speakText: q.speakText
      };
      eng.obstacles = [];
      document.getElementById('rcQuestionText').textContent = q.prompt;
      document.getElementById('rcQuestionBanner').classList.remove('hidden');
      if (q.speakText) speakText(q.speakText, isKidMode ? 0.85 : 0.95);
    }

    if (!eng.activeGate && pct < 0.95) {
      eng.spawnTimer -= dt;
      if (eng.spawnTimer <= 0) {
        eng.spawnTimer = 0.65;
        const lane = Math.floor(Math.random() * 3);
        const r = Math.random();
        if (r < 0.36) {
          eng.obstacles.push({ lane, y: 0.02, hit: false });
        } else if (r < 0.82) {
          eng.pickups.push({ lane, y: 0.02, kind: 'coin', taken: false });
        } else {
          eng.pickups.push({ lane, y: 0.02, kind: 'nitro', taken: false });
        }
      }
    }

    const travelRate = (eng.speed / 320) * 0.42 * dt;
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
          playRaceSfx('coin');
        } else {
          eng.slowTimer = 1.1;
          eng.combo = 0;
          playRaceSfx('bump');
          showOverlayBanner('💥 ชนกรวย! เบรกนิดหน่อย ซิ่งต่อ!', 'bg-rose-600 text-white');
        }
      }
    });
    eng.obstacles = eng.obstacles.filter(ob => !ob.hit && ob.y < 1.05);

    if (eng.activeGate) {
      const gateRate = isKidMode ? 0.145 : 0.175;
      eng.activeGate.y += gateRate * dt;
      if (eng.activeGate.y >= 0.84) {
        const chosenIdx = Math.max(0, Math.min(2, eng.lane));
        const chosenText = eng.activeGate.options[chosenIdx];
        const q = eng.activeGate.q;
        const isCorrect = String(chosenText) === String(q.answer);

        eng.totalAnswered++;
        if (!q.isMath && q.id) {
          eng.srsResults.push({ id: q.id, type: 'vocab', isCorrect });
        }

        if (isCorrect) {
          eng.correctCount++;
          eng.combo++;
          eng.score += 140 + eng.combo * 25;
          eng.nitroTimer = 2.6 * eng.nitroPower;
          eng.nitroGauge = Math.min(100, eng.nitroGauge + 35);
          playRaceSfx('nitro');
          showOverlayBanner('🔥 ถูกต้อง! NITRO BOOST!! (+' + (140 + eng.combo * 25) + ')', 'bg-emerald-500 text-slate-950');
        } else {
          eng.combo = 0;
          eng.slowTimer = 1.25;
          playRaceSfx('bump');
          showOverlayBanner('💡 เฉลย: ' + q.answer + ' (ซิ่งต่อได้เลย!)', 'bg-amber-500 text-slate-950');
        }

        eng.qIndex++;
        eng.nextGateDist = eng.dist + eng.gateInterval;
        eng.activeGate = null;
        document.getElementById('rcQuestionBanner').classList.add('hidden');
      }
    }

    document.getElementById('rcHudDist').textContent = Math.round(pct * 100) + '%';
    document.getElementById('rcHudCoins').textContent = '💰 ' + eng.coins;
    document.getElementById('rcHudScore').textContent = eng.score;
    document.getElementById('rcPlayerBar').style.width = Math.round(pct * 100) + '%';
    document.getElementById('rcRivalBar').style.width = Math.min(100, Math.round((eng.rivalDist / eng.finishDist) * 100)) + '%';
    document.getElementById('rcNitroPct').textContent = Math.round(eng.nitroGauge) + '%';
    document.getElementById('rcBtnNitro').disabled = eng.nitroGauge < 50;

    if (eng.dist >= eng.finishDist) {
      const won = eng.dist >= eng.rivalDist || eng.correctCount >= Math.ceil(eng.questions.length * 0.6);
      completeHybridRace(won);
    }
  }

  // ==================== CANVAS 3D CHASE-VIEW RENDERER ====================
  function drawRaceFrame() {
    const canvas = document.getElementById('rcCanvas');
    if (!canvas || !eng) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const w = eng.world;
    const horizonY = H * 0.36;

    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, w.skyTop);
    sky.addColorStop(1, w.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 4);

    drawWorldScenery(ctx, W, H, horizonY, w);

    ctx.fillStyle = w.id === 'alpine' ? '#cbd5e1' : (w.id === 'miami' ? '#0e7490' : '#090d1a');
    ctx.fillRect(0, horizonY, W, H - horizonY);

    const topHalf = W * 0.14;
    const botHalf = W * 0.48;
    const cx = W / 2;

    ctx.beginPath();
    ctx.moveTo(cx - topHalf, horizonY);
    ctx.lineTo(cx + topHalf, horizonY);
    ctx.lineTo(cx + botHalf, H);
    ctx.lineTo(cx - botHalf, H);
    ctx.closePath();
    ctx.fillStyle = w.road;
    ctx.fill();

    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const t0 = ((i + eng.roadOffset / 80) % segments) / segments;
      const t1 = Math.min(1, t0 + 0.055);
      const p0 = t0 * t0;
      const p1 = t1 * t1;
      const y0 = horizonY + p0 * (H - horizonY);
      const y1 = horizonY + p1 * (H - horizonY);
      const hw0 = topHalf + p0 * (botHalf - topHalf);
      const hw1 = topHalf + p1 * (botHalf - topHalf);

      ctx.fillStyle = i % 2 === 0 ? w.shoulderA : w.shoulderB;
      const cw0 = Math.max(3, hw0 * 0.06);
      const cw1 = Math.max(4, hw1 * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx - hw0 - cw0, y0); ctx.lineTo(cx - hw0, y0);
      ctx.lineTo(cx - hw1, y1); ctx.lineTo(cx - hw1 - cw1, y1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + hw0, y0); ctx.lineTo(cx + hw0 + cw0, y0);
      ctx.lineTo(cx + hw1 + cw1, y1); ctx.lineTo(cx + hw1, y1);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = Math.max(1.5, p1 * 4);
      [-1 / 3, 1 / 3].forEach(frac => {
        ctx.beginPath();
        ctx.moveTo(cx + hw0 * frac, y0);
        ctx.lineTo(cx + hw1 * frac, y1);
        ctx.stroke();
      });
    }

    const project = (laneFloat, depth) => {
      const p = Math.pow(Math.max(0, Math.min(1.1, depth)), 1.55);
      const sy = horizonY + p * (H - horizonY);
      const hw = topHalf + p * (botHalf - topHalf);
      const laneOffset = (laneFloat - 1) * (hw * 0.66);
      return { x: cx + laneOffset, y: sy, s: 0.22 + p * 0.95, hw };
    };

    eng.pickups.forEach(pk => {
      const pt = project(pk.lane, pk.y);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      const r = 13 * pt.s;
      ctx.beginPath();
      ctx.arc(0, -r, r, 0, Math.PI * 2);
      ctx.fillStyle = pk.kind === 'coin' ? '#facc15' : '#22d3ee';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold ' + Math.max(9, Math.round(13 * pt.s)) + 'px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pk.kind === 'coin' ? '$' : 'N', 0, -r + 4 * pt.s);
      ctx.restore();
    });

    eng.obstacles.forEach(ob => {
      const pt = project(ob.lane, ob.y);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      const sz = 22 * pt.s;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -sz * 1.4);
      ctx.lineTo(sz * 0.75, 0);
      ctx.lineTo(-sz * 0.75, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-sz * 0.38, -sz * 0.65, sz * 0.76, sz * 0.24);
      ctx.restore();
    });

    if (eng.activeGate) {
      const g = eng.activeGate;
      const ptMid = project(1, g.y);
      const gateW = (ptMid.hw * 2) / 3;
      const gateH = Math.max(26, 56 * ptMid.s);

      g.options.forEach((optText, laneIdx) => {
        const pt = project(laneIdx, g.y);
        const gx = pt.x - gateW * 0.46;
        const gy = pt.y - gateH;
        const bw = gateW * 0.92;
        const isTargeted = eng.lane === laneIdx;

        ctx.save();
        ctx.fillStyle = isTargeted ? 'rgba(56, 189, 248, 0.92)' : 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = isTargeted ? '#fef08a' : '#38bdf8';
        ctx.lineWidth = isTargeted ? 3.5 : 2;
        roundRect(ctx, gx, gy, bw, gateH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isTargeted ? '#0f172a' : '#ffffff';
        ctx.font = '800 ' + Math.max(10, Math.min(18, Math.round(16 * ptMid.s))) + 'px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = String(optText).length > 14 ? String(optText).slice(0, 13) + '…' : String(optText);
        ctx.fillText(label, pt.x, gy + gateH / 2);
        ctx.restore();
      });
    }

    const pct = eng.dist / eng.finishDist;
    if (pct >= 0.70) {
      const gap = (eng.rivalDist - eng.dist) / 280;
      const rivalDepth = Math.max(0.25, Math.min(0.95, 0.86 - gap * 0.45));
      const rivalLane = eng.targetLane === 2 ? 0 : 2;
      const rpt = project(rivalLane, rivalDepth);
      drawSupercarChase(ctx, rpt.x, rpt.y, rpt.s * 0.95, 0, {
        bodyColor: '#ef4444', decal: 'stripes', rimStyle: 'carbon', underglow: 'red'
      }, false, 'RIVAL');
    }

    const carPt = project(eng.laneX, 0.89);
    drawSupercarChase(ctx, carPt.x, carPt.y, 1.08, eng.tilt, eng.cust, eng.nitroTimer > 0, '');

    if (eng.nitroTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 10; i++) {
        const lx = (i * 61 + eng.roadOffset * 3) % W;
        ctx.beginPath();
        ctx.moveTo(lx, horizonY + 10);
        ctx.lineTo(lx + (lx < cx ? -35 : 35), H);
        ctx.stroke();
      }
    }
  }

  function drawWorldScenery(ctx, W, H, hy, w) {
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
      for (let i = 0; i < 14; i++) {
        const bx = i * 42;
        const bh = 35 + ((i * 29) % 68);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx, hy - bh, 36, bh);
        ctx.fillStyle = i % 2 === 0 ? '#ec4899' : '#38bdf8';
        ctx.fillRect(bx + 6, hy - bh + 8, 24, 4);
      }
    } else if (w.id === 'miami') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(W * 0.5, hy - 14, 44, Math.PI, 0);
      ctx.fill();
    } else if (w.id === 'alpine') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, hy); ctx.lineTo(110, hy - 85); ctx.lineTo(230, hy);
      ctx.lineTo(360, hy - 95); ctx.lineTo(540, hy); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(82, hy - 62); ctx.lineTo(110, hy - 85); ctx.lineTo(140, hy - 62); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(330, hy - 70); ctx.lineTo(360, hy - 95); ctx.lineTo(395, hy - 70); ctx.fill();
    } else if (w.id === 'galaxy') {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath(); ctx.arc(W * 0.78, hy - 65, 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(W * 0.78, hy - 65, 50, 12, -0.25, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(45, hy - 60, 8, 60);
      ctx.fillRect(W - 53, hy - 60, 8, 60);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(36, hy - 66, 26, 8);
      ctx.fillRect(W - 62, hy - 66, 26, 8);
    }
  }

  function drawSupercarChase(ctx, x, y, scale, tilt, cust, nitroOn, tagText) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * 0.14);
    ctx.scale(scale, scale);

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
    ctx.moveTo(-46, -4);
    ctx.lineTo(-42, -26);
    ctx.lineTo(-26, -44);
    ctx.lineTo(26, -44);
    ctx.lineTo(42, -26);
    ctx.lineTo(46, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (cust.decal === 'stripes') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(-9, -43, 6, 39);
      ctx.fillRect(3, -43, 6, 39);
    } else if (cust.decal === 'lightning') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, -40); ctx.lineTo(4, -24); ctx.lineTo(-6, -18); ctx.lineTo(12, -5); ctx.stroke();
    } else if (cust.decal === 'dragon') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(0, -34); ctx.lineTo(22, -22); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
    } else if (cust.decal === 'champ_star') {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, -18);
    }

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-22, -40); ctx.lineTo(22, -40); ctx.lineTo(28, -28); ctx.lineTo(-28, -28); ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.fillRect(-47, -36, 94, 6);
    ctx.fillRect(-26, -30, 5, 8);
    ctx.fillRect(21, -30, 5, 8);

    ctx.fillStyle = '#ff1e42';
    ctx.shadowColor = '#ff1e42';
    ctx.shadowBlur = 10;
    ctx.fillRect(-40, -21, 18, 5);
    ctx.fillRect(22, -21, 18, 5);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-28, -11, 56, 9);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(-14, -6, 3.5, 0, Math.PI * 2); ctx.arc(14, -6, 3.5, 0, Math.PI * 2); ctx.fill();

    if (nitroOn) {
      const fl = 18 + Math.random() * 18;
      [-14, 14].forEach(ex => {
        const grad = ctx.createLinearGradient(ex, -4, ex, fl);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, '#38bdf8');
        grad.addColorStop(1, 'rgba(99,102,241,0)');
        ctx.fillStyle = grad;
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
  async function completeHybridRace(won) {
    const snap = {
      world: eng.world,
      carId: eng.carId,
      racerName: eng.racerName,
      score: eng.score,
      coins: eng.coins,
      correctCount: eng.correctCount,
      totalAnswered: eng.totalAnswered,
      srsResults: eng.srsResults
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

    const btn = document.getElementById('rcResBtnPrimary');
    btn.textContent = '🏎️ แข่งสนามนี้อีกรอบ';
    btn.onclick = () => {
      stopFireworks();
      startHybridRace(snap.world.id, raceState.selectedDiff, snap.carId, snap.racerName);
    };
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
