/* 2027 · 时光星河 — 配置、音效、Canvas 渲染与交互逻辑（由原单文件 <script> 内容拆出） */
(() => {
  'use strict';

  /* =========================================================================
   * 1. 配置与 URL 专属定制解析
   * ========================================================================= */
  const CONFIG = {
    targetYear: '2027',
    oldYear: '2026',
    targetTime: '2027-01-01T00:00:00',
    startAtCountdownSeconds: 5,
    recipientName: '',
    senderName: '',
    customMessage: '',
    dateStamp: '2026.12.31 → 2027.01.01',
    subtitleLines: [
      '这一年辛苦了',
      '那些没说出口的温柔，都留在了星河里',
      '跨过这一秒，去往更明亮的远方',
      '新年快乐，愿往后岁岁常欢愉'
    ]
  };

  // 解析 URL 专属参数 ?to=&from=&w=&skin=&preview=
  let initialSkin = 'aurora';
  let previewParam = '';
  try {
    const sp = new URLSearchParams(window.location.search);
    const to = (sp.get('to') || '').trim().slice(0, 12);
    const from = (sp.get('from') || '').trim().slice(0, 12);
    const msg = (sp.get('w') || '').trim().slice(0, 120);
    const sk = (sp.get('skin') || '').trim();
    previewParam = (sp.get('preview') || sp.get('state') || '').trim();
    if (to) CONFIG.recipientName = to;
    if (from) CONFIG.senderName = from;
    if (msg) CONFIG.customMessage = msg;
    if (['aurora', 'tang', 'cyber', 'snow'].includes(sk)) initialSkin = sk;
  } catch (_) {}

  // 本地保存皮肤偏好 & 旅人编号
  let travelerNo = 1827;
  try {
    const savedSkin = localStorage.getItem('sr2027_skin');
    if (savedSkin && ['aurora', 'tang', 'cyber', 'snow'].includes(savedSkin) && !previewParam) {
      initialSkin = savedSkin;
    }
    const savedNo = localStorage.getItem('sr2027_traveler');
    if (savedNo) {
      travelerNo = Math.max(1, parseInt(savedNo, 10) || 1827);
    } else {
      travelerNo = 1000 + Math.floor(Math.random() * 8800);
      localStorage.setItem('sr2027_traveler', String(travelerNo));
    }
  } catch (_) {}

  /* =========================================================================
   * 2. 主题皮肤、信笺盲盒、星运签与弹幕预设
   * ========================================================================= */
  const SKINS = {
    aurora: {
      name: '极光海',
      skyTop: ['#050819', '#0d102a', '#16112d'],
      skyMid: ['#0f1c3f', '#2d1c3d', '#3e233b'],
      skyBot: ['#193452', '#5b3347', '#865341'],
      aurora1: [66, 232, 200],
      aurora2: [138, 106, 255],
      mountainFar: '#0c1328',
      mountainNear: '#070b18',
      cityColor: '#050812',
      windowColors: ['#ffdca0', '#ffbe70', '#c2e4ff'],
      lakeTint: 'rgba(10, 18, 40, 0.36)',
      silhouette: 'modern',
      snow: false,
      themeIndices: [0, 1, 2, 3, 4]
    },
    tang: {
      name: '绯金盛唐',
      skyTop: ['#14050c', '#210812', '#2d0c14'],
      skyMid: ['#38101c', '#52171e', '#6d251b'],
      skyBot: ['#6e2920', '#9a4326', '#bf6a2c'],
      aurora1: [255, 118, 72],
      aurora2: [255, 204, 96],
      mountainFar: '#1f0b12',
      mountainNear: '#13060a',
      cityColor: '#0e0407',
      windowColors: ['#ffdf8e', '#ff9d52', '#ff6454'],
      lakeTint: 'rgba(34, 10, 14, 0.36)',
      silhouette: 'pagoda',
      snow: false,
      themeIndices: [0, 4, 0, 1]
    },
    cyber: {
      name: '赛博霓虹',
      skyTop: ['#08041c', '#12072e', '#1a0a38'],
      skyMid: ['#141446', '#281154', '#39155e'],
      skyBot: ['#0f3e63', '#491d6d', '#75256f'],
      aurora1: [0, 232, 255],
      aurora2: [226, 78, 255],
      mountainFar: '#0e0c29',
      mountainNear: '#09071d',
      cityColor: '#060414',
      windowColors: ['#00f2ff', '#ff5fe6', '#ffe473'],
      lakeTint: 'rgba(14, 8, 36, 0.38)',
      silhouette: 'cyber',
      snow: false,
      themeIndices: [2, 3, 2, 1]
    },
    snow: {
      name: '雪夜森林',
      skyTop: ['#071225', '#0d1a32', '#17233e'],
      skyMid: ['#152c4a', '#243c5e', '#344c6e'],
      skyBot: ['#2e5272', '#4c6d89', '#7f8fa6'],
      aurora1: [148, 224, 255],
      aurora2: [214, 238, 255],
      mountainFar: '#1b2b44',
      mountainNear: '#0f1c2e',
      cityColor: '#0b1422',
      windowColors: ['#ffd488', '#ffb35c', '#fff2d0'],
      lakeTint: 'rgba(16, 28, 48, 0.32)',
      silhouette: 'forest',
      snow: true,
      themeIndices: [2, 0, 3, 4]
    }
  };

  let currentSkinKey = initialSkin;
  let skin = SKINS[currentSkinKey];

  const LETTER_BOX = [
    {
      tag: '治愈系',
      body: '愿你走过的所有夜路，终将化作此刻眼底的星光。\n把这一年的遗憾与疲惫轻轻放进风里，\n带着被爱与热爱的勇气，推开 2027 的门。\n新年快乐，愿你平安喜乐，万事胜意，岁岁常欢愉。'
    },
    {
      tag: '暴富上岸',
      body: '2027 年，愿你的努力都有回响，期待都不落空。\n考试上岸、项目顺遂、财运滚滚、烦恼清零。\n不必焦虑走得太慢，每一步踏实向前，\n终会抵达你想去的那片宽阔山海。'
    },
    {
      tag: '致爱人',
      body: '世界很大，烟花易冷，幸好转头时你就在身边。\n谢谢你在 2026 接住我所有的欢喜与笨拙。\n新的一年没什么宏大的愿望，\n只想把往后的四季、日落与每一个零点，都分你一半。'
    },
    {
      tag: '致挚友',
      body: '人生海海，能一路同行已是万分幸运。\n愿我们新的一年依旧有说走就走的勇气，\n有随时能聊天的底气，有各自闪耀的自由。\n不管隔着多少公里，碰杯的声音永远响亮。'
    },
    {
      tag: '致家人',
      body: '外面的风再大，想到家里亮着灯就觉得安心。\n2027 年只求爸妈身体康健、少些操劳、笑口常开。\n愿我成长的速度赶得上时光，\n往后岁岁年年，一家人平安顺遂，团圆常在。'
    },
    {
      tag: '给一年后的自己',
      body: '此刻看着漫天星河的你，大概也有一些未竟的心愿吧。\n请记住今晚的决心与光亮，允许自己偶尔停下来休息。\n一年后再次打开这页时，希望你笑着说：\n“原来 2027，真的比想象中还要明亮。”'
    }
  ];
  let currentLetterIdx = 0;

  const FORTUNE_SLIPS = [
    '【破晓 · 万事顺遂】',
    '【星驰 · 财源广进】',
    '【清欢 · 平安喜乐】',
    '【乘风 · 上岸成真】',
    '【良缘 · 如期而至】',
    '【鎏金 · 心想事成】'
  ];

  const MEMORY_BOTTLES = [
    '“2026 年最棒的事，是你熬过了那些以为熬不过去的夜晚。”',
    '“这一年路过的晚霞、吃过的好饭、笑出声的瞬间，都是被收藏的礼物。”',
    '“哪怕只有一点点进步，也值得在零点钟声里给自己一个大大的拥抱。”',
    '“没关系，没实现的愿望我们带去 2027，星河一直在等你。”'
  ];

  // 全地点覆盖祝福库：34 省级行政区 + 6 海外华人枢纽（共 70 地）
  // 格式：[地点, 昵称, 祝福语, 是否置顶高光(可选)]
  const CITY_BLESSINGS = [
    // 华北（京、津、冀、晋、蒙）
    ['广州', '小琳', '祝小琳天天开心，2027 奔赴山海万事胜意', true],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小琼', '小琼越来越美，2027 前程似锦安逸明朗', true],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
              
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['昆明', '小候', '愿小候在春城日日有暖阳，步步生花'],
    ['昆明', '小候', '祝小候如滇池春水，清澈自在从容向前'],
    ['昆明', '小候', '愿小候被昆明温柔以待，岁岁平安喜乐'],
    ['昆明', '小候', '祝小候春城无处不飞花，好运常伴左右'],
    ['昆明', '小候', '愿小候眼里有光，心中有暖，前程似锦'],
    ['昆明', '小候', '祝小候如蓝花楹盛放，浪漫且自在生长'],
    ['昆明', '小候', '愿小候所求皆如愿，所行化坦途'],
    ['昆明', '小候', '祝小候看遍春城繁花，依旧热爱如初'],
    ['昆明', '小候', '愿小候与海鸥同自由，与春风共温柔'],
    ['昆明', '小候', '祝小候万事顺遂，平安喜乐，得偿所愿'],
    ['昆明', '小候', '愿小候的生活像昆明的天，永远晴朗'],
    ['昆明', '小候', '祝小候新的一年，繁花似锦，未来可期'],
    ['昆明', '小候', '愿小候不惧风雨，向阳而生，光芒万丈'],
    ['昆明', '小候', '祝小候遍历山河，仍觉人间值得，万事可爱'],
    ['昆明', '小候', '愿小候在四季花城里，收获满满的幸福'],
    ['昆明', '小候', '祝小候平安顺遂无虞，所愿皆成皆甜'],
    ['昆明', '小候', '愿小候青春热烈，奔赴山海，不负热爱'],
    ['昆明', '小候', '祝小候常有春风拂面，常有好事发生'],
    ['昆明', '小候', '愿小候2027一路生花，前程万里晴朗'],
    ['天津', '小周', '祝小周热气腾腾过新年，海河晚风常伴'],
    ['石家庄', '小安', '祝小安踏实稳进，家人康健顺遂无忧'],
    ['保定', '小宇', '祝小宇所有努力都有回响，满载好运'],
    ['太原', '小晋', '祝小晋岁末常安，眼里总有星光'],
    ['大同', '小岳', '祝小岳穿越风雪，迎接盛大破晓'],
    ['呼和浩特', '小风', '祝小风心如草原辽阔，自由热烈顺遂'],
    ['呼伦贝尔', '小牧', '祝小牧策马奔赴热爱，一路繁花相伴'],

    // 东北（辽、吉、黑）
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['沈阳', '小冬', '祝小冬好运有声，新年暴富又平安'],
    ['大连', '小海', '祝小海有风吹散疲惫，浪漫常在'],
    ['长春', '小松', '祝小松凛冬散尽，美好如期而至'],
    ['延边', '小栗', '祝小栗三餐四季温暖，被世界温柔以待'],
    ['哈尔滨', '小雪', '祝小雪冰雪晶莹，心灯长亮去见想见的人'],

    // 华东（沪、苏、浙、皖、闽、赣、鲁）
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['上海', '小陆', '祝小陆灯火可亲，所得皆所期闪闪发光'],
    ['南京', '小宁', '祝小宁梧桐迎春，所有的等待都有答案'],
    ['苏州', '小苏', '祝小苏烟雨温柔，岁岁清欢平安顺遂'],
    ['无锡', '小溪', '祝小溪日子清澈舒缓，喜乐安康'],
    ['杭州', '小杭', '祝小杭风吹西湖，所爱皆所得'],
    ['宁波', '小舟', '祝小舟乘风破浪，前程宽阔明亮'],
    ['温州', '小温', '祝小温底气十足，2027 财运滚滚来'],
    ['合肥', '小禾', '祝小禾日子向暖，走的每一步都算数'],
    ['黄山', '小峰', '祝小峰云海日出在眼前，步步高升'],
    ['福州', '小福', '祝小福福气满满，平安顺遂万事顺心'],
    ['厦门', '小屿', '祝小屿少熬夜多看海，温柔留给自己'],
    ['泉州', '小棠', '祝小棠半城烟火相伴，喜乐常在岁岁安'],
    ['南昌', '小赣', '祝小赣落霞星光同行，耀眼又自由'],
    ['景德镇', '小瓷', '祝小瓷慢慢打磨生活，遇见专属的光'],
    ['济南', '小泉', '祝小泉烦恼清零，万事如意迎新岁'],
    ['青岛', '小夏', '祝小夏 2027 清爽热烈，天天好心情'],

    // 华中（豫、鄂、湘）
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['郑州', '小川', '祝小川万象更新，新岁收获满满'],
    ['洛阳', '小洛', '祝小洛所求皆如愿，所行皆坦途'],
    ['武汉', '小江', '祝小江身体健康，工作学业双顺利'],
    ['宜昌', '小晴', '祝小晴心宽路广，天天笑口常开'],
    ['长沙', '小湘', '祝小湘吃好喝好，热烈自由好运不断'],
    ['张家界', '小岚', '祝小岚眼界开朗，烦忧随风散去'],

    // 华南（粤、桂、琼）
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['广州', '小粤', '祝小粤暴富顺遂，身体健康最重要'],
    ['深圳', '小深', '祝小深奔赴理想的路上，常有星空相伴'],
    ['珠海', '小汐', '祝小汐海风轻拂，慢享温柔时光'],
    ['佛山', '小嘉', '祝小嘉三餐安稳，阖家团圆平安喜乐'],
    ['东莞', '小程', '祝小程拼搏终有硕果，2027 步步稳赢'],
    ['南宁', '小满', '祝小满绿城常春，心怀欢喜即是圆满'],
    ['桂林', '小栀', '祝小栀眼里无尘，心上有光岁岁顺意'],
    ['海口', '小椰', '祝小椰阳光正好，新一年轻松明亮'],
    ['三亚', '小暖', '祝小暖告别冬日寒意，拥抱温暖阳光'],

    // 西南（渝、川、贵、云、藏）
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['重庆', '小渝', '祝小渝烟火寻常，往后岁岁皆欢愉'],
    ['乐山', '小桃', '祝小桃吃好睡好，所有烦恼全消'],
    ['贵阳', '小筑', '祝小筑清风微凉，自在如风日子明亮'],
    ['昆明', '小候', '祝小候四季如春，鲜花盛开心情晴朗'],
    ['大理', '小云', '祝小云苍山洱海见证，自由浪漫永相随'],
    ['丽江', '小鹿', '祝小鹿星河万里，重逢惊喜如约而至'],
    ['拉萨', '小星', '祝小星日光倾城，平安健康永驻'],

    // 西北（陕、甘、青、宁、新）
    ['西安', '小唐', '祝小唐长安灯火辉映，岁岁常欢愉'],
    ['汉中', '小榆', '祝小榆平顺安康，万事皆可期'],
    ['兰州', '小冉', '祝小冉脚下有力量，心中有方向'],
    ['敦煌', '小月', '祝小月与飞天星河同辉，梦想熠熠生辉'],
    ['西宁', '小澈', '祝小澈轻装上阵，2027 顺利前行'],
    ['银川', '小然', '祝小然塞上江南福泽绵长，家人顺遂'],
    ['乌鲁木齐', '小晨', '祝小晨日出东方，新岁热烈精彩'],
    ['喀什', '小橙', '祝小橙阳光温暖如旧，所念皆在身旁'],

    // 港澳台
    ['台北', '小希', '祝小希灯火同亮，平安顺遂天天开心'],
    ['高雄', '小澄', '祝小澄晚风温柔，好梦都能成真'],
    ['香港', '小港', '祝小港维港璀璨，前路宽阔事事顺利'],
    ['澳门', '小莲', '祝小莲岁岁平安，阖家安康福气满满'],

    // 海外华人枢纽
    ['东京', '小柚', '祝小柚异乡同见星河，学业工作平安顺利'],
    ['首尔', '小乔', '祝小乔跨过零点钟声，照顾好自己一切变好'],
    ['新加坡', '小泽', '祝小泽赤道晚风轻柔，顺心如意常喜乐'],
    ['悉尼', '小南', '祝小南盛夏焰火相伴，永远闪耀明媚'],
    ['伦敦', '小遥', '祝小遥跨年顺遂，所求皆成归期有光'],
    ['纽约', '小柯', '祝小柯跨过所有时区，2027 新年快乐平安']
  ];

  // 支持 URL 参数 ?pins=广州:小琳:祝小琳天天开心|昆明:小候:小候越来越美 动态置顶
  try {
    const spPins = new URLSearchParams(window.location.search).get('pins');
    if (spPins) {
      spPins.split('|').slice(0, 12).reverse().forEach(entry => {
        const parts = entry.split(':');
        if (parts.length >= 3) {
          const city = parts[0].trim().slice(0, 8);
          const name = parts[1].trim().slice(0, 10);
          const msg = parts.slice(2).join(':').trim().slice(0, 48);
          if (city && msg) {
            CITY_BLESSINGS.unshift([city, name, msg, true]);
          }
        }
      });
    }
  } catch (_) {}

  const EASTER_BLESSINGS = [
    '接到流星许愿 · 2027 万事胜意！',
    '星芒爆裂 · 愿你所求皆如愿！',
    '好运降临 · 新年暴富上岸！',
    '岁末彩蛋 · 愿你眼里总有光！'
  ];

  const PALETTE = {
    gold:     [255, 217, 138],
    amber:    [255, 158, 94],
    rose:     [255, 163, 184],
    lavender: [197, 163, 255],
    ice:      [154, 216, 255],
    ivory:    [255, 246, 229],
    cyan:     [102, 242, 255],
    crimson:  [255, 108, 98]
  };
  const PALETTE_KEYS = Object.keys(PALETTE);

  const CINEMA_THEMES = [
    { stops: [[255,248,232], [255,217,138], [244,162,92],  [164,86,58]],   sprite: 'gold' },
    { stops: [[255,244,248], [255,176,198], [255,116,154], [156,108,255]], sprite: 'rose' },
    { stops: [[242,252,255], [136,228,255], [76,184,255],  [192,158,255]], sprite: 'ice' },
    { stops: [[255,246,255], [220,180,255], [255,152,210], [255,216,146]], sprite: 'lavender' },
    { stops: [[255,248,236], [255,198,146], [255,134,132], [202,148,255]], sprite: 'amber' }
  ];

  /* =========================================================================
   * 3. 工具函数
   * ========================================================================= */
  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = n => (n < 10 ? '0' + n : '' + n);

  function lerpRGB(a, b, t) {
    return [
      Math.round(lerp(a[0], b[0], t)),
      Math.round(lerp(a[1], b[1], t)),
      Math.round(lerp(a[2], b[2], t))
    ];
  }
  function rgbStr(c, a = 1) {
    return a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  }
  function sampleThemeColor(themeIdx, t) {
    const stops = CINEMA_THEMES[themeIdx % CINEMA_THEMES.length].stops;
    const x = clamp(t, 0, 1) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(x));
    return lerpRGB(stops[i], stops[i + 1], x - i);
  }
  const THEME_LUT = CINEMA_THEMES.map((_, idx) => {
    const arr = new Array(32);
    for (let i = 0; i < 32; i++) arr[i] = rgbStr(sampleThemeColor(idx, i / 31));
    return arr;
  });

  function detectMobile() {
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const ua = /Android|iPhone|iPad|iPod|MicroMessenger|Mobile/i.test(navigator.userAgent || '');
    return coarse || ua || window.innerWidth < 768;
  }

  let toastTimer = 0;
  function showToast(msg, duration = 2500) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), duration);
  }

  function vibratePattern(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  /* =========================================================================
   * 4. Web Audio 空间延迟拟真音效引擎（零外部音频依赖）
   * ========================================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.ambientGain = null;
      this.noiseBuf = null;
      this.unlocked = false;
      this.muted = false;
      this.padNodes = [];
    }

    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.78;

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -8;
        comp.knee.value = 12;
        comp.ratio.value = 5;
        comp.attack.value = 0.008;
        comp.release.value = 0.22;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        // 预生成白噪声缓冲（用于烟花绽放与金柳噼啪）
        const sampleRate = this.ctx.sampleRate;
        const len = sampleRate * 2.2;
        this.noiseBuf = this.ctx.createBuffer(1, len, sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        // 解锁静音缓冲（适配 iOS Safari / 微信）
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const ssrc = this.ctx.createBufferSource();
        ssrc.buffer = silent;
        ssrc.connect(this.ctx.destination);
        ssrc.start(0);

        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }

        this.startAmbientPad();
        this.unlocked = true;
        this.updateUI();
      } catch (_) {}
    }

    startAmbientPad() {
      if (!this.ctx || this.padNodes.length) return;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.065;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 620;
      lp.Q.value = 0.8;
      this.ambientGain.connect(lp);
      lp.connect(this.master);

      // 温暖治愈的 Cmaj9 长音底衬
      const freqs = [130.81, 196.00, 246.94, 293.66];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1.5) * 4;
        const g = this.ctx.createGain();
        g.gain.value = idx === 0 ? 0.36 : 0.2;
        osc.connect(g);
        g.connect(this.ambientGain);
        osc.start();
        this.padNodes.push({ osc, g });
      });
    }

    toggleMute() {
      if (!this.unlocked) {
        this.muted = false;
        this.unlock();
        showToast('星河音效已开启');
        return;
      }
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.12);
      }
      this.updateUI();
    }

    updateUI() {
      const on = this.unlocked && !this.muted;
      document.getElementById('iconAudioOn').style.display = on ? 'block' : 'none';
      document.getElementById('iconAudioOff').style.display = on ? 'none' : 'block';
      document.getElementById('btnAudio').classList.toggle('active', on);
      document.getElementById('labelAudio').textContent = on ? '音效开' : '音效';
    }

    canPlay() {
      return this.unlocked && !this.muted && this.ctx && this.ctx.state === 'running';
    }

    playLaunch(pitch = 1) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(1050 * pitch, now + 0.55);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    playBurst(power = 1, isWillow = false) {
      if (!this.canPlay() || !this.noiseBuf) return;
      const now = this.ctx.currentTime;
      const delay = rand(0.04, 0.18); // 模拟高空距离延迟

      // 低频轰鸣
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(98 * clamp(1.15 - power * 0.18, 0.72, 1.2), now + delay);
      sub.frequency.exponentialRampToValueAtTime(28, now + delay + 0.42);
      sg.gain.setValueAtTime(0.0001, now + delay);
      sg.gain.linearRampToValueAtTime(clamp(0.28 * power, 0.14, 0.4), now + delay + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.58);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now + delay);
      sub.stop(now + delay + 0.62);

      // 高空空气炸裂噪声
      const ns = this.ctx.createBufferSource();
      ns.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isWillow ? 780 : 1120, now + delay);
      bp.frequency.exponentialRampToValueAtTime(220, now + delay + 0.85);
      bp.Q.value = 0.75;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now + delay);
      ng.gain.linearRampToValueAtTime(clamp(0.22 * power, 0.1, 0.34), now + delay + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + delay + (isWillow ? 1.35 : 0.78));
      ns.connect(bp);
      bp.connect(ng);
      ng.connect(this.master);
      ns.start(now + delay);
      ns.stop(now + delay + 1.45);

      // 金柳二次噼啪碎裂
      if (isWillow) {
        for (let i = 0; i < 4; i++) {
          const ct = now + delay + 0.35 + i * rand(0.12, 0.22);
          const cs = this.ctx.createBufferSource();
          cs.buffer = this.noiseBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 2600 + rand(-400, 700);
          const cg = this.ctx.createGain();
          cg.gain.setValueAtTime(0.0001, ct);
          cg.gain.linearRampToValueAtTime(0.045, ct + 0.008);
          cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.08);
          cs.connect(hp);
          hp.connect(cg);
          cg.connect(this.master);
          cs.start(ct, rand(0, 0.8), 0.1);
        }
      }
    }

    playTick(secLeft) {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      const urgency = clamp(1 - secLeft / 5, 0, 1);
      // 心跳 + 秒针递进
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + urgency * 280, now);
      osc.frequency.exponentialRampToValueAtTime(62 + urgency * 40, now + 0.16);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.18 + urgency * 0.14, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.26);

      // 金属清脆滴答
      const hi = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      hi.type = 'sine';
      hi.frequency.value = secLeft <= 3 ? 1318.5 : 880;
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.06 + urgency * 0.04, now + 0.006);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      hi.connect(hg);
      hg.connect(this.master);
      hi.start(now);
      hi.stop(now + 0.24);
    }

    playMidnightBell() {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      // 浑厚悠远的跨年钟声泛音列
      const partials = [
        { f: 130.81, a: 0.38, d: 4.5 },
        { f: 261.63, a: 0.28, d: 3.8 },
        { f: 392.00, a: 0.16, d: 3.2 },
        { f: 523.25, a: 0.14, d: 2.8 },
        { f: 659.25, a: 0.11, d: 2.6 },
        { f: 783.99, a: 0.07, d: 2.1 }
      ];
      partials.forEach(p => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(p.a, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + p.d + 0.1);
      });
    }

    playChime() {
      if (!this.canPlay()) return;
      const now = this.ctx.currentTime;
      [659.25, 987.77, 1318.51].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + i * 0.08);
        g.gain.linearRampToValueAtTime(0.08, now + i * 0.08 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.95);
      });
    }
  }

  const audio = new SoundEngine();

  /* =========================================================================
   * 5. DOM 引用与初始化文案
   * ========================================================================= */
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const flashOverlay = document.getElementById('flashOverlay');
  const entryOverlay = document.getElementById('entryOverlay');
  const hudCenter = document.getElementById('hudCenter');
  const countdownLabel = document.getElementById('countdownLabel');
  const countdownDigits = document.getElementById('countdownDigits');
  const countdownSub = document.getElementById('countdownSub');
  const progressArc = document.getElementById('progressArc');
  const finalNum = document.getElementById('finalNum');
  const subtitleText = document.getElementById('subtitleText');
  const midnightToast = document.getElementById('midnightToast');
  const letterBeacon = document.getElementById('letterBeacon');
  const danmakuLayer = document.getElementById('danmakuLayer');
  const fpsBadge = document.getElementById('fpsBadge');

  const letterOverlay = document.getElementById('letterOverlay');
  const waxSeal = document.getElementById('waxSeal');
  const letterDate = document.getElementById('letterDate');
  const letterThemeTag = document.getElementById('letterThemeTag');
  const letterRecipient = document.getElementById('letterRecipient');
  const letterBody = document.getElementById('letterBody');
  const letterSign = document.getElementById('letterSign');
  const letterWitness = document.getElementById('letterWitness');

  const wishModal = document.getElementById('wishModal');
  const wishInput = document.getElementById('wishInput');
  const customModal = document.getElementById('customModal');
  const bottleModal = document.getElementById('bottleModal');
  const saveModal = document.getElementById('saveModal');
  const savePreviewImg = document.getElementById('savePreviewImg');
  const savePreviewHint = document.getElementById('savePreviewHint');
  const menuPanel = document.getElementById('menuPanel');

  function applyIdentityCopy() {
    const rec = CONFIG.recipientName.trim();
    const titleStr = rec ? `与 ${rec} 共赴 2027` : '2027 · 时光星河';
    document.getElementById('brandTitle').textContent = titleStr;
    document.getElementById('entryTitle').textContent = rec ? `献给 ${rec} · 2027 星河` : '2027 · 时光星河';
    document.getElementById('rwTitle').textContent = titleStr;
    document.getElementById('entrySub').textContent = rec
      ? '有人为你定制了整片夜空与无人机星阵'
      : '五层动态剧场 · 无人机星阵 · 实时镜面湖水';

    waxSeal.textContent = CONFIG.targetYear;
    letterDate.textContent = CONFIG.dateStamp;
    if (rec) {
      letterRecipient.textContent = `致 ${rec}`;
      letterRecipient.style.display = 'block';
    } else {
      letterRecipient.style.display = 'none';
    }
    const signName = CONFIG.senderName.trim() || '时光星河';
    letterSign.textContent = `—— ${signName} · 岁末留信`;
    letterWitness.textContent = `第 ${travelerNo} 位点亮 2027 星河的旅人`;
    updateLetterContent();
  }

  function updateLetterContent() {
    if (CONFIG.customMessage.trim()) {
      letterThemeTag.textContent = '专属定制信笺';
      letterBody.textContent = CONFIG.customMessage.trim();
    } else {
      const box = LETTER_BOX[currentLetterIdx % LETTER_BOX.length];
      letterThemeTag.textContent = `盲盒信笺 · ${box.tag}`;
      letterBody.textContent = box.body;
    }
  }
  applyIdentityCopy();

  /* =========================================================================
   * 6. 生命周期状态机（4 幕跨年大秀）
   * ========================================================================= */
  const PHASE = {
    WAITING: 'WAITING',
    APPROACHING: 'APPROACHING',
    COUNTDOWN: 'COUNTDOWN',
    CLIMAX: 'CLIMAX',
    AFTERMATH: 'AFTERMATH'
  };

  class Lifecycle {
    constructor() {
      this.targetMs = new Date(CONFIG.targetTime).getTime();
      if (!Number.isFinite(this.targetMs)) {
        this.targetMs = new Date('2027-01-01T00:00:00').getTime();
      }
      this.offsetMs = 0; // 虚拟时间偏移
      this.phase = PHASE.WAITING;
      this.climaxStartMs = 0;
      this.lastTickSec = -1;
      this.climaxStep = 0;
      this.beaconShown = false;
      this.mood = 0; // 0 待机 -> 0.5 蓄势 -> 1 零点鎏金破晓
    }

    getNow() {
      return Date.now() + this.offsetMs;
    }

    jumpToDiff(sec) {
      this.offsetMs = this.targetMs - sec * 1000 - Date.now();
      this.lastTickSec = -1;
      this.climaxStep = 0;
      this.beaconShown = false;
      letterBeacon.classList.remove('show');
      midnightToast.classList.remove('show');
      if (sec > 0) {
        this.climaxStartMs = 0;
      }
      this.evaluate(true);
    }

    evaluate(force = false) {
      const now = this.getNow();
      const diff = (this.targetMs - now) / 1000;
      let next = PHASE.WAITING;
      if (diff > 60) next = PHASE.WAITING;
      else if (diff > 5.2) next = PHASE.APPROACHING;
      else if (diff > 0) next = PHASE.COUNTDOWN;
      else if (diff > -58) next = PHASE.CLIMAX;
      else next = PHASE.AFTERMATH;

      if (next !== this.phase || force) {
        const prev = this.phase;
        this.phase = next;
        if (next === PHASE.CLIMAX && prev !== PHASE.CLIMAX) {
          this.climaxStartMs = performance.now();
          this.climaxStep = 0;
          triggerMidnightClimax();
        }
        if (next === PHASE.AFTERMATH && !this.beaconShown) {
          this.beaconShown = true;
          letterBeacon.classList.add('show');
        }
      }

      // 情绪色彩进度（驱动极光与天空从深海蓝紫 -> 暮光瑰金 -> 鎏金香槟破晓）
      const targetMood =
        this.phase === PHASE.WAITING ? 0.0 :
        this.phase === PHASE.APPROACHING ? clamp(1 - (diff - 5) / 55, 0, 1) * 0.55 :
        this.phase === PHASE.COUNTDOWN ? lerp(0.55, 0.85, clamp(1 - diff / 5, 0, 1)) :
        this.phase === PHASE.CLIMAX ? 1.0 : 0.72;
      this.mood = lerp(this.mood, targetMood, 0.04);

      return diff;
    }
  }
  const lifecycle = new Lifecycle();

  /* =========================================================================
   * 7. 画布尺寸、自适应画质 & 离屏精灵贴图（严禁循环内 shadowBlur）
   * ========================================================================= */
  let W = 0, H = 0, dpr = 1, horizonY = 0, lakeH = 0, scaleFactor = 1;
  let isMobile = detectMobile();
  let qualityTier = isMobile ? 1 : 2; // 0 低 / 1 中 / 2 高

  const trailCanvas = document.createElement('canvas');
  const trailCtx = trailCanvas.getContext('2d');
  const reflCanvas = document.createElement('canvas');
  const reflCtx = reflCanvas.getContext('2d');
  const textSampleCanvas = document.createElement('canvas');
  const textSampleCtx = textSampleCanvas.getContext('2d', { willReadFrequently: true });
  const bgStaticCanvas = document.createElement('canvas');
  const bgStaticCtx = bgStaticCanvas.getContext('2d');

  // 离屏辉光贴图
  const GLOW_SPRITES = {};
  function buildGlowSprites() {
    PALETTE_KEYS.forEach(k => {
      const [r, g, b] = PALETTE[k];
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const g2 = c.getContext('2d');
      const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, `rgba(${r},${g},${b},0.92)`);
      gr.addColorStop(0.45, `rgba(${r},${g},${b},0.34)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      g2.fillStyle = gr;
      g2.fillRect(0, 0, 64, 64);
      GLOW_SPRITES[k] = c;
    });
  }
  buildGlowSprites();

  const MOON_HALO = (() => {
    const c = document.createElement('canvas');
    c.width = 200; c.height = 200;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(100, 100, 8, 100, 100, 100);
    gr.addColorStop(0, 'rgba(255, 245, 214, 0.52)');
    gr.addColorStop(0.32, 'rgba(202, 222, 255, 0.22)');
    gr.addColorStop(1, 'rgba(180, 206, 255, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 200, 200);
    return c;
  })();

  let stars = [];
  let starTrails = [];
  let cityBuildings = [];
  let mountainPtsFar = [];
  let mountainPtsNear = [];
  let snowFlakes = [];
  let reeds = [];
  let cloudsGlow = [];

  function setAppHeightVar() {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
  }

  function initGeometry() {
    // 远近三档星等
    const starCount = qualityTier === 2 ? 200 : qualityTier === 1 ? 130 : 80;
    stars = [];
    for (let i = 0; i < starCount; i++) {
      const tier = Math.random() < 0.14 ? 2 : (Math.random() < 0.45 ? 1 : 0);
      stars.push({
        x: Math.random() * W,
        y: Math.random() * horizonY * 0.92,
        r: tier === 2 ? rand(1.4, 2.3) : tier === 1 ? rand(0.9, 1.45) : rand(0.45, 0.95),
        tier,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.8, 2.6),
        color: pick(['#ffffff', '#fff3d6', '#cfe8ff', '#ffd9ec'])
      });
    }

    // 长曝光同心圆星轨
    starTrails = [];
    const trailCount = isMobile ? 28 : 48;
    const maxR = Math.hypot(W, horizonY) * 0.85;
    for (let i = 0; i < trailCount; i++) {
      starTrails.push({
        r: rand(maxR * 0.12, maxR),
        a: rand(0, Math.PI * 2),
        len: rand(0.08, 0.24),
        alpha: rand(0.04, 0.12),
        w: rand(0.7, 1.4)
      });
    }

    // 远山剪影
    mountainPtsFar = [];
    mountainPtsNear = [];
    const segs = 14;
    for (let i = 0; i <= segs; i++) {
      const x = (i / segs) * W;
      mountainPtsFar.push({
        x,
        y: horizonY - (34 + Math.sin(i * 0.85 + 0.6) * 28 + Math.cos(i * 1.9) * 14) * scaleFactor
      });
      mountainPtsNear.push({
        x,
        y: horizonY - (18 + Math.cos(i * 1.05 + 1.4) * 18 + Math.sin(i * 2.3) * 8) * scaleFactor
      });
    }

    // 都市天际线 / 建筑群
    cityBuildings = [];
    let cx = -10;
    while (cx < W + 20) {
      const bw = rand(22, 54) * clamp(scaleFactor, 0.78, 1.15);
      const bh = rand(22, 92) * clamp(scaleFactor, 0.72, 1.15);
      const distCenter = Math.abs(cx + bw * 0.5 - W * 0.5) / (W * 0.5);
      const finalH = bh * (0.58 + (1 - clamp(distCenter, 0, 1)) * 0.65);
      const wins = [];
      const cols = Math.max(1, Math.floor((bw - 8) / 8));
      const rows = Math.max(1, Math.floor((finalH - 12) / 10));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.42) {
            wins.push({
              x: 4 + c * 8,
              y: 8 + r * 10,
              w: 3.5,
              h: 4.5,
              phase: rand(0, Math.PI * 2),
              colorIdx: randInt(0, 2)
            });
          }
        }
      }
      cityBuildings.push({
        x: cx,
        w: bw,
        h: finalH,
        roof: Math.random() < 0.25 ? 'spire' : (Math.random() < 0.35 ? 'step' : 'flat'),
        wins
      });
      cx += bw + rand(-3, 7);
    }

    // 雪花（雪夜森林主题）
    snowFlakes = [];
    const snowCount = isMobile ? 65 : 110;
    for (let i = 0; i < snowCount; i++) {
      snowFlakes.push({
        x: rand(0, W),
        y: rand(0, H),
        r: rand(1.0, 2.8),
        vx: rand(-12, 12),
        vy: rand(22, 58),
        phase: rand(0, Math.PI * 2)
      });
    }

    // 前景芦苇剪影（视差锚点）
    reeds = [];
    const reedCount = isMobile ? 16 : 26;
    for (let i = 0; i < reedCount; i++) {
      const side = i % 2 === 0 ? rand(-0.02, 0.22) : rand(0.78, 1.02);
      reeds.push({
        x: side * W,
        h: rand(36, 98) * clamp(scaleFactor, 0.78, 1.25),
        sway: rand(0, Math.PI * 2),
        w: rand(1.2, 2.2)
      });
    }

    // 预烘焙银河星云底图（提升 60FPS 效率）
    bgStaticCanvas.width = W;
    bgStaticCanvas.height = horizonY;
    bgStaticCtx.clearRect(0, 0, W, horizonY);
    bgStaticCtx.save();
    bgStaticCtx.translate(W * 0.5, horizonY * 0.42);
    bgStaticCtx.rotate(-0.24);
    const mwGrad = bgStaticCtx.createLinearGradient(0, -horizonY * 0.22, 0, horizonY * 0.22);
    mwGrad.addColorStop(0, 'rgba(130, 165, 255, 0)');
    mwGrad.addColorStop(0.35, 'rgba(165, 190, 255, 0.08)');
    mwGrad.addColorStop(0.5, 'rgba(255, 224, 178, 0.12)');
    mwGrad.addColorStop(0.65, 'rgba(168, 152, 255, 0.07)');
    mwGrad.addColorStop(1, 'rgba(130, 165, 255, 0)');
    bgStaticCtx.fillStyle = mwGrad;
    bgStaticCtx.fillRect(-W * 0.9, -horizonY * 0.22, W * 1.8, horizonY * 0.44);
    for (let i = 0; i < 120; i++) {
      const gx = rand(-W * 0.65, W * 0.65);
      const gy = (Math.random() - 0.5 + (Math.random() - 0.5)) * horizonY * 0.24;
      bgStaticCtx.fillStyle = `rgba(255,244,220,${rand(0.08, 0.34).toFixed(2)})`;
      bgStaticCtx.fillRect(gx, gy, rand(1, 2.2), rand(1, 2.2));
    }
    bgStaticCtx.restore();
  }

  function resize(force = false) {
    setAppHeightVar();
    isMobile = detectMobile();
    const nw = Math.max(320, window.innerWidth);
    const nh = Math.max(420, window.visualViewport ? window.visualViewport.height : window.innerHeight);
    if (!force && Math.abs(nw - W) < 2 && Math.abs(nh - H) < 2) return;
    W = nw;
    H = nh;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
    scaleFactor = clamp(Math.min(W / 420, H / 760), 0.72, 1.48);

    // 底部 24% 为镜面湖水
    horizonY = Math.round(H * 0.76);
    lakeH = H - horizonY;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    trailCanvas.width = W;
    trailCanvas.height = horizonY;
    reflCanvas.width = Math.max(160, Math.round(W * 0.5));
    reflCanvas.height = Math.max(120, Math.round(horizonY * 0.4));

    initGeometry();
    if (drone.active && drone.currentKey) {
      morphDroneToKey(drone.currentKey, true);
    }
  }

  /* =========================================================================
   * 8. 主角演出实体：烟花 / 无人机字阵 / 孔明灯 / 流星 / 记忆星瓶 / 仙女棒
   * ========================================================================= */
  const SHAPE = {
    WILLOW: 'willow',
    SATURN: 'saturn',
    HEART: 'heart',
    PEONY: 'peony',
    RING: 'ring'
  };

  let shells = [];
  let particles = [];
  let pulseRings = [];
  let ripples = [];
  let lanterns = [];
  let meteors = [];
  let bottles = [];
  let coldFountains = [];
  let flashAlpha = 0;
  let shakeMag = 0;

  // 无人机粒子矩阵（待机时钟环 -> 10..1 -> 2027 -> 万事胜意 -> 锦鲤/星心）
  const drone = {
    active: true,
    currentKey: '__RING__',
    particles: [],
    rot: 0,
    shimmer: 0
  };

  // 手势状态（轻点燃放 / 长按星河漩涡 / 滑动仙女棒）
  let pointerX = 0.5, pointerY = 0.5;
  let parallaxX = 0, parallaxY = 0;
  let gyroEnabled = false, gyroX = 0, gyroY = 0;
  const activePointers = new Map();
  let lastTapTime = 0;

  function maxParticleCap() {
    return qualityTier === 2 ? 1500 : qualityTier === 1 ? 950 : 580;
  }

  function pushParticle(p) {
    if (particles.length >= maxParticleCap()) {
      particles[Math.floor(Math.random() * particles.length)] = p;
    } else {
      particles.push(p);
    }
  }

  function spawnFirework(opts = {}) {
    const tx = opts.tx !== undefined ? opts.tx : rand(W * 0.14, W * 0.86);
    const ty = opts.ty !== undefined ? opts.ty : rand(horizonY * 0.14, horizonY * 0.46);
    const startX = opts.sx !== undefined ? opts.sx : tx + rand(-W * 0.08, W * 0.08);
    const tIdx = opts.themeIdx !== undefined ? opts.themeIdx : pick(skin.themeIndices);
    const shape = opts.shape || pick([SHAPE.WILLOW, SHAPE.SATURN, SHAPE.PEONY, SHAPE.RING, SHAPE.HEART]);
    const power = opts.power || rand(0.92, 1.25);
    const flightTime = clamp(rand(0.62, 0.92), 0.52, 1.05);

    shells.push({
      x: startX,
      y: horizonY - 2,
      sx: startX,
      sy: horizonY - 2,
      tx,
      ty,
      t: 0,
      dur: flightTime,
      themeIdx: tIdx,
      shape,
      power,
      colorKey: CINEMA_THEMES[tIdx % CINEMA_THEMES.length].sprite,
      silent: !!opts.silent
    });
    if (!opts.silent) {
      audio.playLaunch(rand(0.88, 1.18));
    }
  }

  function burstShell(s) {
    const baseCount = Math.round((qualityTier === 2 ? 115 : qualityTier === 1 ? 82 : 56) * s.power);
    const isWillow = s.shape === SHAPE.WILLOW;

    if (!s.silent) {
      audio.playBurst(s.power, isWillow);
    }

    // 照亮极光与云层
    cloudsGlow.push({
      x: s.tx,
      y: s.ty,
      r: (isWillow ? 260 : 210) * scaleFactor * s.power,
      color: PALETTE[s.colorKey] || PALETTE.gold,
      life: 1.0
    });

    // 冲击波光环（高空礼花标志）
    pulseRings.push({
      x: s.tx,
      y: s.ty,
      r: 8,
      maxR: (isWillow ? 165 : 135) * scaleFactor * s.power,
      alpha: 0.65,
      color: PALETTE[s.colorKey] || PALETTE.gold
    });

    // 湖面涟漪
    ripples.push({
      x: s.tx,
      y: horizonY + rand(12, lakeH * 0.45),
      r: 6,
      maxR: rand(38, 72) * scaleFactor,
      alpha: 0.55
    });

    if (s.shape === SHAPE.HEART) {
      const cnt = Math.round(baseCount * 0.9);
      const hr = rand(4.8, 6.8) * scaleFactor * s.power;
      for (let i = 0; i < cnt; i++) {
        const t = (i / cnt) * Math.PI * 2;
        const vx = 16 * Math.pow(Math.sin(t), 3) * hr * 0.85;
        const vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * hr * 0.85;
        pushParticle({
          x: s.tx, y: s.ty, px: s.tx, py: s.ty,
          vx: vx + rand(-14, 14), vy: vy + rand(-14, 14),
          g: 62, drag: 0.96, life: rand(1.4, 2.2), maxLife: 2.2,
          size: rand(1.8, 3.0) * scaleFactor,
          themeIdx: 1, sprite: 'rose', twinkle: true, willow: false
        });
      }
      return;
    }

    if (s.shape === SHAPE.SATURN) {
      // 核心球体
      const coreCnt = Math.round(baseCount * 0.5);
      for (let i = 0; i < coreCnt; i++) {
        const a = rand(0, Math.PI * 2);
        const spd = rand(40, 140) * scaleFactor * s.power;
        pushParticle({
          x: s.tx, y: s.ty, px: s.tx, py: s.ty,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
          g: 75, drag: 0.955, life: rand(1.2, 1.8), maxLife: 1.8,
          size: rand(1.6, 2.7) * scaleFactor,
          themeIdx: s.themeIdx, sprite: s.colorKey, twinkle: false, willow: false
        });
      }
      // 倾斜双环（3D 透视感）
      const ringCnt = Math.round(baseCount * 0.65);
      const tilt = rand(-0.42, 0.42);
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      for (let i = 0; i < ringCnt; i++) {
        const a = (i / ringCnt) * Math.PI * 2;
        const rx = Math.cos(a) * 210 * scaleFactor * s.power;
        const ry = Math.sin(a) * 58 * scaleFactor * s.power;
        const vx = rx * cosT - ry * sinT;
        const vy = rx * sinT + ry * cosT;
        pushParticle({
          x: s.tx, y: s.ty, px: s.tx, py: s.ty,
          vx, vy,
          g: 36, drag: 0.958, life: rand(1.5, 2.3), maxLife: 2.3,
          size: rand(1.8, 2.9) * scaleFactor,
          themeIdx: (s.themeIdx + 2) % CINEMA_THEMES.length,
          sprite: i % 3 === 0 ? 'ivory' : 'ice', twinkle: true, willow: false
        });
      }
      return;
    }

    if (s.shape === SHAPE.RING) {
      const layers = 2;
      for (let l = 0; l < layers; l++) {
        const cnt = Math.round(baseCount * (l === 0 ? 0.65 : 0.42));
        const spdBase = (l === 0 ? 195 : 108) * scaleFactor * s.power;
        for (let i = 0; i < cnt; i++) {
          const a = (i / cnt) * Math.PI * 2 + rand(-0.04, 0.04);
          const spd = spdBase * rand(0.92, 1.08);
          pushParticle({
            x: s.tx, y: s.ty, px: s.tx, py: s.ty,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            g: 68, drag: 0.96, life: rand(1.3, 2.0), maxLife: 2.0,
            size: rand(1.8, 3.0) * scaleFactor,
            themeIdx: l === 0 ? s.themeIdx : (s.themeIdx + 1) % CINEMA_THEMES.length,
            sprite: l === 0 ? s.colorKey : 'ivory', twinkle: l === 1, willow: false
          });
        }
      }
      return;
    }

    // WILLOW（金柳垂瀑） & PEONY（繁花牡丹）
    for (let i = 0; i < baseCount; i++) {
      const a = rand(0, Math.PI * 2);
      const rFactor = Math.sqrt(Math.random());
      const spd = (isWillow ? rand(75, 225) : rand(55, 205)) * rFactor * scaleFactor * s.power;
      pushParticle({
        x: s.tx, y: s.ty, px: s.tx, py: s.ty,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (isWillow ? 24 : 8),
        g: isWillow ? 112 : 76,
        drag: isWillow ? 0.968 : 0.955,
        life: isWillow ? rand(2.2, 3.4) : rand(1.2, 2.0),
        maxLife: isWillow ? 3.4 : 2.0,
        size: (isWillow ? rand(1.4, 2.4) : rand(1.6, 2.8)) * scaleFactor,
        themeIdx: isWillow ? 0 : s.themeIdx,
        sprite: isWillow ? (Math.random() < 0.72 ? 'gold' : 'ivory') : s.colorKey,
        twinkle: isWillow || Math.random() < 0.25,
        willow: isWillow
      });
    }
  }

  function spawnColdFountain(count = 6) {
    for (let i = 0; i < count; i++) {
      const px = W * ((i + 0.5) / count);
      coldFountains.push({ x: px, life: 1.5 });
    }
  }

  // 无人机粒子目标点采样
  function samplePointsForKey(key) {
    const sw = Math.max(260, Math.min(760, Math.round(W * 0.9)));
    const sh = Math.round(horizonY * 0.54);
    textSampleCanvas.width = sw;
    textSampleCanvas.height = sh;
    textSampleCtx.clearRect(0, 0, sw, sh);

    const pts = [];
    const maxPts = qualityTier === 2 ? 380 : qualityTier === 1 ? 260 : 180;

    if (key === '__RING__') {
      // 3D 旋转星辰时钟行星环
      const rx = Math.min(W * 0.28, horizonY * 0.42);
      const ry = rx * 0.34;
      for (let i = 0; i < maxPts; i++) {
        const isClock = i < 12;
        const a = isClock ? (i / 12) * Math.PI * 2 : (i / (maxPts - 12)) * Math.PI * 2 * 2;
        const band = isClock ? 0.65 : (i % 3 === 0 ? 1.12 : 0.96);
        pts.push({
          ox: Math.cos(a) * rx * band,
          oy: Math.sin(a) * ry * band,
          oz: Math.sin(a) * rx * 0.22 * band,
          x: W * 0.5 + Math.cos(a) * rx * band,
          y: horizonY * 0.36 + Math.sin(a) * ry * band,
          sprite: isClock ? 'ivory' : (i % 5 === 0 ? 'ice' : 'gold'),
          isOrbit: true
        });
      }
      return pts;
    }

    if (key === '__HEART__') {
      const hr = Math.min(W * 0.25, horizonY * 0.25) / 16;
      for (let i = 0; i < maxPts; i++) {
        const t = (i / maxPts) * Math.PI * 2;
        const layer = (i % 3 === 0) ? 0.72 : 1.0;
        const hx = 16 * Math.pow(Math.sin(t), 3) * hr * layer;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * hr * layer;
        pts.push({
          x: W * 0.5 + hx,
          y: horizonY * 0.37 + hy,
          sprite: layer < 1 ? 'gold' : 'rose',
          isOrbit: false
        });
      }
      return pts;
    }

    if (key === '__BUTTERFLY__') {
      // 振翅星蝶
      const s = Math.min(W * 0.32, horizonY * 0.32) / 3.2;
      for (let i = 0; i < maxPts; i++) {
        const t = (i / maxPts) * Math.PI * 12;
        const r = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) + Math.pow(Math.sin(t / 12), 5);
        const bx = Math.sin(t) * r * s * 0.65;
        const by = -Math.cos(t) * r * s * 0.58;
        pts.push({
          x: W * 0.5 + bx,
          y: horizonY * 0.38 + by,
          sprite: i % 4 === 0 ? 'ivory' : (i % 2 === 0 ? 'ice' : 'lavender'),
          isOrbit: false
        });
      }
      return pts;
    }

    const text = String(key);
    textSampleCtx.fillStyle = '#ffffff';
    textSampleCtx.textAlign = 'center';
    textSampleCtx.textBaseline = 'middle';

    const targetW = sw * 0.86;
    const isDigit = /^\d{1,2}$/.test(text);
    const isYear = /^\d{4}$/.test(text);
    let fontSize = isDigit ? Math.min(sh * 0.78, isMobile ? 165 : 220) : Math.min(sh * 0.58, isMobile ? 110 : 148);
    textSampleCtx.font = `${isDigit ? 600 : isYear ? 300 : 500} ${fontSize}px ${isYear || isDigit ? '"Helvetica Neue","PingFang SC",sans-serif' : '"Songti SC","PingFang SC",serif'}`;
    const mw = textSampleCtx.measureText(text).width;
    if (mw > targetW) fontSize = Math.floor(fontSize * (targetW / mw));

    if (fontSize < 34 && text.length > 5) {
      const mid = Math.ceil(text.length / 2);
      const l1 = text.slice(0, mid);
      const l2 = text.slice(mid);
      fontSize = clamp(Math.floor(targetW / Math.max(l1.length, l2.length)), 30, 62);
      textSampleCtx.font = `500 ${fontSize}px "Songti SC","PingFang SC",serif`;
      textSampleCtx.fillText(l1, sw * 0.5, sh * 0.34);
      textSampleCtx.fillText(l2, sw * 0.5, sh * 0.66);
    } else {
      textSampleCtx.font = `${isDigit ? 600 : isYear ? 300 : 500} ${fontSize}px ${isYear || isDigit ? '"Helvetica Neue","PingFang SC",sans-serif' : '"Songti SC","PingFang SC",serif'}`;
      textSampleCtx.fillText(text, sw * 0.5, sh * 0.5);
    }

    const img = textSampleCtx.getImageData(0, 0, sw, sh).data;
    const step = isMobile ? 5 : 4;
    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        if (img[(y * sw + x) * 4 + 3] > 140) {
          pts.push({
            x: W * 0.5 - sw * 0.5 + x,
            y: horizonY * 0.38 - sh * 0.5 + y,
            sprite: isDigit ? (Math.random() < 0.5 ? 'ivory' : 'gold') : (isYear ? (Math.random() < 0.68 ? 'gold' : 'ivory') : (Math.random() < 0.55 ? 'gold' : 'rose')),
            isOrbit: false
          });
        }
      }
    }

    if (pts.length > maxPts) {
      const reduced = [];
      const stride = pts.length / maxPts;
      for (let i = 0; i < maxPts; i++) reduced.push(pts[Math.floor(i * stride)]);
      return reduced;
    }
    return pts;
  }

  function morphDroneToKey(key, snap = false) {
    drone.active = true;
    drone.currentKey = key;
    const targets = samplePointsForKey(key);
    while (drone.particles.length < targets.length) {
      drone.particles.push({
        x: W * 0.5 + rand(-W * 0.25, W * 0.25),
        y: horizonY * 0.38 + rand(-80, 80),
        tx: W * 0.5,
        ty: horizonY * 0.38,
        ox: 0, oy: 0, oz: 0, isOrbit: false,
        sprite: 'gold',
        phase: rand(0, Math.PI * 2),
        size: rand(4.6, 8.2) * clamp(scaleFactor, 0.8, 1.25),
        active: true
      });
    }
    for (let i = 0; i < drone.particles.length; i++) {
      const d = drone.particles[i];
      if (i < targets.length) {
        const t = targets[i];
        d.tx = t.x; d.ty = t.y;
        d.ox = t.ox || 0; d.oy = t.oy || 0; d.oz = t.oz || 0;
        d.isOrbit = !!t.isOrbit;
        d.sprite = t.sprite || 'gold';
        d.active = true;
        if (snap) { d.x = t.x; d.y = t.y; }
      } else {
        d.active = false;
        d.tx = W * 0.5 + rand(-W * 0.4, W * 0.4);
        d.ty = horizonY * 0.32 + rand(-100, 100);
      }
    }
  }

  function spawnLantern(wishText = '', startX = undefined, isInit = false) {
    const isWish = !!wishText;
    const depth = isWish ? 1.18 : rand(0.45, 0.96);
    lanterns.push({
      x: startX !== undefined ? startX : rand(W * 0.06, W * 0.94),
      y: isInit ? rand(horizonY * 0.14, horizonY - 12) : horizonY + 12,
      vx: rand(-5, 5),
      vy: (isWish ? rand(-24, -18) : rand(-22, -10)) * depth,
      w: (isWish ? 20 : rand(9, 15)) * depth * clamp(scaleFactor, 0.82, 1.18),
      h: (isWish ? 28 : rand(12, 20)) * depth * clamp(scaleFactor, 0.82, 1.18),
      phase: rand(0, Math.PI * 2),
      alpha: isWish ? 1 : rand(0.46, 0.9),
      wish: wishText,
      isWish
    });
  }

  function spawnMeteor() {
    const fromLeft = Math.random() < 0.6;
    const x = fromLeft ? rand(-40, W * 0.65) : rand(W * 0.35, W + 40);
    const y = rand(18, horizonY * 0.38);
    const angle = fromLeft ? rand(0.32, 0.58) : Math.PI - rand(0.32, 0.58);
    const spd = rand(460, 680) * clamp(scaleFactor, 0.85, 1.2);
    meteors.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      len: rand(75, 130) * scaleFactor,
      life: rand(0.9, 1.5),
      maxLife: 1.5,
      color: pick([PALETTE.cyan, PALETTE.rose, PALETTE.gold])
    });
  }

  function spawnBottle() {
    if (bottles.length >= 2) return;
    bottles.push({
      x: -40,
      y: rand(horizonY * 0.24, horizonY * 0.56),
      vx: rand(22, 34),
      phase: rand(0, Math.PI * 2),
      quote: pick(MEMORY_BOTTLES)
    });
  }

  function seedEcologicalLanterns() {
    lanterns = [];
    const cnt = isMobile ? 20 : 30;
    for (let i = 0; i < cnt; i++) spawnLantern('', undefined, true);
  }

  /* =========================================================================
   * 9. 弹幕心愿河引擎（全地点洗牌轮询 + 轨道防撞 + 景深满屏）
   * ========================================================================= */
  let danmakuMode = 'gentle'; // 'off' | 'gentle' | 'full'
  let danmakuEnabled = true;
  let danmakuTimer = 0;
  let climaxBurstDone = false;
  let shuffleQueue = [];
  let laneReadyAt = []; // 每条轨道允许发射下一条的时间戳（ms）
  let activeDmCount = 0;

  // 弹幕滚动速度倍率（数值越大越快；原速度 × 此值）
  const DANMAKU_SPEED_SCALE = 1.8;

  // 无需触发 DOM 回流的快速宽度估算
  function estimateTextWidth(text, fontSize) {
    let w = 0;
    for (let i = 0; i < text.length; i++) {
      w += text.charCodeAt(i) > 127 ? fontSize * 1.06 : fontSize * 0.6;
    }
    return w + 42;
  }

  function refillShuffleQueue() {
    shuffleQueue = CITY_BLESSINGS.slice();
    for (let i = shuffleQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffleQueue[i], shuffleQueue[j]] = [shuffleQueue[j], shuffleQueue[i]];
    }
    // 因为 nextCityBlessing() 使用 pop() 从队尾取值，将置顶项排到队尾确保开闸首屏可见
    shuffleQueue.sort((a, b) => (a[3] ? 1 : 0) - (b[3] ? 1 : 0));
  }

  function setDanmakuMode(mode, prefill = false) {
    danmakuMode = mode;
    danmakuEnabled = mode !== 'off';
    danmakuLayer.classList.toggle('hidden', !danmakuEnabled);
    danmakuLayer.classList.toggle('full', mode === 'full');
    const badge = document.getElementById('danmakuState');
    if (badge) {
      badge.textContent = mode === 'off' ? '关' : mode === 'gentle' ? '清雅' : '满屏';
    }
    if (!danmakuEnabled) {
      danmakuLayer.innerHTML = '';
      activeDmCount = 0;
      laneReadyAt = [];
    } else if (mode === 'full') {
      triggerFullScreenWave(undefined, prefill);
    }
  }

  function emitDanmaku(rawItem, isMine = false, prefill = false) {
    if (!danmakuEnabled) return;
    if (document.body.classList.contains('pure-mode') && !document.body.classList.contains('keep-dm')) return;

    const cap = isMobile ? 60 : 90;
    if (!isMine && activeDmCount >= cap) return;

    const isObj = Array.isArray(rawItem);
    const city = isObj ? rawItem[0] : '';
    const msg = isObj ? rawItem[2] : String(rawItem);
    const isHero = isMine || (isObj && !!rawItem[3]);

    // 决定景深层级
    const tier = isHero ? 'hero' : (Math.random() < 0.34 ? 'far' : 'mid');
    const fontSize = tier === 'hero' ? 16 : tier === 'mid' ? 13.5 : 11.5;

    // 计算可用轨道数（按当前容器高度动态自适应）
    const layerH = danmakuMode === 'full' ? Math.round(H) : (danmakuLayer.clientHeight || Math.round(H * 0.3));
    const laneH = isMobile ? 30 : 32;
    const laneCount = Math.max(4, Math.floor(layerH / laneH));
    while (laneReadyAt.length < laneCount) laneReadyAt.push(0);

    const now = performance.now();
    // 优先选已空闲的轨道
    const freeLanes = [];
    for (let i = 0; i < laneCount; i++) {
      if (now >= laneReadyAt[i]) freeLanes.push(i);
    }
    if (!freeLanes.length && !isHero) return; // 无空轨且非主角祝福则跳过，绝不撞字
    const laneIdx = freeLanes.length ? pick(freeLanes) : Math.floor(Math.random() * laneCount);

    // 恒定像素速度防追尾
    const baseSpeed = tier === 'hero' ? (isMobile ? 90 : 115) : tier === 'mid' ? (isMobile ? 84 : 108) : (isMobile ? 64 : 80);
    const speed = baseSpeed * DANMAKU_SPEED_SCALE; // 整体加速：1.8 倍
    const fullText = city ? `${city} · ${msg}` : msg;
    const estW = estimateTextWidth(fullText, fontSize);
    const startX = W + 24;
    const endX = -estW - 36;
    const durSec = (startX - endX) / speed;

    // 满屏背景波次：普通弹幕直接从屏幕中途随机位置出现，开屏即铺满；重点弹幕仍从右侧进入
    const prefillFraction = (prefill && danmakuMode === 'full' && !isHero)
      ? 0.06 + (laneIdx / Math.max(1, laneCount - 1)) * 0.66
      : 0;

    // 占用该轨道，直到本条完全移出右侧安全间距后再允许发下一条
    const safeGap = estW + (tier === 'hero' ? 96 : 64);
    laneReadyAt[laneIdx] = now + (safeGap / speed) * 1000;

    const el = document.createElement('div');
    el.className = `dm-item ${tier}${isMine ? ' mine' : ''}`;
    if (city) {
      const citySpan = document.createElement('span');
      citySpan.className = 'dm-city';
      citySpan.textContent = `${city} ·`;
      el.appendChild(citySpan);
      el.appendChild(document.createTextNode(msg));
    } else {
      el.textContent = msg;
    }

    el.style.top = `${Math.round(laneIdx * laneH + rand(2, 6))}px`;
    el.style.setProperty('--dm-start', `${startX}px`);
    el.style.setProperty('--dm-end', `${endX}px`);
    el.style.animationDuration = `${durSec.toFixed(2)}s`;
    if (prefillFraction > 0) el.style.animationDelay = `-${(durSec * prefillFraction).toFixed(2)}s`;

    activeDmCount++;
    el.addEventListener('animationend', () => {
      if (el.parentNode) el.parentNode.removeChild(el);
      activeDmCount = Math.max(0, activeDmCount - 1);
    }, { once: true });

    danmakuLayer.appendChild(el);
  }

  function nextCityBlessing() {
    if (!shuffleQueue.length) refillShuffleQueue();
    return shuffleQueue.pop(); // 弹出后确保本轮 70 地不重复
  }

  // 满屏开闸瞬间：错峰铺开 8~10 条，第一眼就饱满
  function triggerFullScreenWave(count = isMobile ? 28 : 46, prefill = false) {
    // 开场预铺：每条轨道放一条横向错开的背景祝福，立刻铺满整屏；
    // 之后的常规波次仍从右侧开始，避免同轨叠字。
    if (prefill) {
      const laneH = isMobile ? 30 : 32;
      const laneCount = Math.max(4, Math.floor(H / laneH));
      for (let i = 0; i < laneCount; i++) emitDanmaku(nextCityBlessing(), false, true);
      return;
    }
    const stagger = isMobile ? 80 : 55;
    for (let i = 0; i < count; i++) {
      setTimeout(() => emitDanmaku(nextCityBlessing(), false), i * stagger);
    }
  }

  /* =========================================================================
   * 10. 零点盛典编排
   * ========================================================================= */
  function triggerMidnightClimax() {
    flashAlpha = 0.88;
    shakeMag = 10;
    audio.playMidnightBell();
    vibratePattern([180, 90, 220, 90, 320]);
    spawnColdFountain(isMobile ? 5 : 8);

    const rec = CONFIG.recipientName.trim();
    const banner = rec ? `${rec} · 新年快乐` : '2027 新年快乐';
    morphDroneToKey(CONFIG.targetYear, false);

    midnightToast.textContent = rec ? `与 ${rec} 一同跨入 ${CONFIG.targetYear}` : '跨过零点 · 万事胜意，岁岁常欢愉';
    midnightToast.classList.add('show');

    // 黄金破晓齐射金柳瀑布
    [0.16, 0.36, 0.64, 0.84].forEach((px, idx) => {
      setTimeout(() => {
        spawnFirework({ tx: W * px, ty: horizonY * rand(0.18, 0.34), shape: SHAPE.WILLOW, themeIdx: 0, power: 1.28 });
      }, idx * 140);
    });
    // 万灯升腾
    for (let i = 0; i < (isMobile ? 6 : 10); i++) spawnLantern('', undefined, false);
    emitDanmaku(`零点钟声 · ${banner} ✨`, true);
  }

  function updateClimaxChoreography(elapsed) {
    if (elapsed > 6 && lifecycle.climaxStep < 1) {
      lifecycle.climaxStep = 1;
      spawnMeteor();
      spawnMeteor();
      spawnFirework({ tx: W * 0.22, ty: horizonY * 0.28, shape: SHAPE.SATURN, themeIdx: 2, power: 1.2 });
      spawnFirework({ tx: W * 0.78, ty: horizonY * 0.3, shape: SHAPE.SATURN, themeIdx: 3, power: 1.2 });
      morphDroneToKey('__BUTTERFLY__', false);
    }
    if (elapsed > 16 && lifecycle.climaxStep < 2) {
      lifecycle.climaxStep = 2;
      const rec = CONFIG.recipientName.trim();
      morphDroneToKey(rec ? `${rec}\n新年快乐`.replace('\n', '') : '万事胜意', false);
      spawnColdFountain(isMobile ? 5 : 7);
    }
    if (elapsed > 28 && lifecycle.climaxStep < 3) {
      lifecycle.climaxStep = 3;
      const rec = CONFIG.recipientName.trim();
      morphDroneToKey(rec ? '2027' : '__HEART__', false);
      spawnFirework({ tx: W * 0.5, ty: horizonY * 0.24, shape: SHAPE.HEART, themeIdx: 1, power: 1.22 });
    }
    if (elapsed > 44 && lifecycle.climaxStep < 4) {
      lifecycle.climaxStep = 4;
      morphDroneToKey(CONFIG.targetYear, false);
      if (!lifecycle.beaconShown) {
        lifecycle.beaconShown = true;
        letterBeacon.classList.add('show');
      }
    }
  }

  /* =========================================================================
   * 11. 模拟步进与渲染管线（5 层电影级景深 + 实时镜面湖水）
   * ========================================================================= */
  let simTime = 0;
  let lastFrameTime = performance.now();
  let lastAutoFw = 0;
  let lastSubIdx = -1;
  let lastSubSwitch = 0;
  let lastBottleSpawn = 0;

  // 自适应 FPS 监测
  let showFps = false;
  let fpsSamples = [];
  let qualityEvaluated = false;

  function updateHUD(diff) {
    const rwTime = document.getElementById('rwTime');
    const vd = new Date(lifecycle.getNow());
    rwTime.textContent = `${vd.getFullYear()}.${pad2(vd.getMonth() + 1)}.${pad2(vd.getDate())} ${pad2(vd.getHours())}:${pad2(vd.getMinutes())}:${pad2(vd.getSeconds())}`;

    if (lifecycle.phase === PHASE.COUNTDOWN) {
      const sec = Math.max(1, Math.ceil(diff));
      hudCenter.classList.add('dimmed');
      if (sec !== lifecycle.lastTickSec) {
        lifecycle.lastTickSec = sec;
        finalNum.textContent = String(sec);
        finalNum.classList.remove('show');
        void finalNum.offsetWidth;
        finalNum.classList.add('show');
        morphDroneToKey(String(sec), false);
        audio.playTick(sec);
        vibratePattern(sec <= 3 ? 65 : 30);
        spawnColdFountain(sec <= 3 ? 6 : 4);
      }
      return;
    }

    finalNum.classList.remove('show');

    if (lifecycle.phase === PHASE.CLIMAX || lifecycle.phase === PHASE.AFTERMATH) {
      hudCenter.classList.add('hidden');
      return;
    }

    hudCenter.classList.remove('hidden', 'dimmed');
    const total = Math.max(0, Math.floor(diff));
    const hh = Math.floor(total / 3600);
    const mm = Math.floor((total % 3600) / 60);
    const ss = total % 60;
    countdownLabel.textContent = `距离 ${CONFIG.targetYear} 还有`;
    countdownDigits.textContent = `${pad2(hh)} : ${pad2(mm)} : ${pad2(ss)}`;

    // 年进度条（按今年最后 24 小时展示平滑推进）
    const pct = clamp(100 - (diff / (24 * 3600)) * 100, 12, 99.6);
    progressArc.style.width = `${pct.toFixed(1)}%`;
  }

  function step(dt) {
    simTime += dt;
    const diff = lifecycle.evaluate(false);
    updateHUD(diff);

    // 字幕轮播（WAITING / APPROACHING / AFTERMATH）
    if (lifecycle.phase !== PHASE.COUNTDOWN && simTime - lastSubSwitch > 4.6) {
      lastSubSwitch = simTime;
      lastSubIdx = (lastSubIdx + 1) % CONFIG.subtitleLines.length;
      subtitleText.classList.remove('show');
      setTimeout(() => {
        subtitleText.textContent = CONFIG.subtitleLines[lastSubIdx];
        subtitleText.classList.add('show');
      }, 320);
    }

    // 弹幕节奏自动随生命周期切换
    if (lifecycle.phase === PHASE.COUNTDOWN) {
      // 倒计时最后 5 秒暂停发新弹幕，不抢数字高光
    } else {
      if (lifecycle.phase === PHASE.CLIMAX && !climaxBurstDone) {
        const elapsed = (performance.now() - lifecycle.climaxStartMs) / 1000;
        if (elapsed > 10 && danmakuEnabled) {
          climaxBurstDone = true;
          if (danmakuMode !== 'full') setDanmakuMode('full');
        }
      }
      if (lifecycle.phase === PHASE.AFTERMATH && danmakuMode === 'gentle') {
        setDanmakuMode('full');
      }

      danmakuTimer += dt;
      const interval = danmakuMode === 'full' ? 0.10 : 3.0;
      if (danmakuTimer >= interval) {
        danmakuTimer = 0;
        emitDanmaku(nextCityBlessing(), false);
      }
    }

    // 视差平滑插值
    const tx = gyroEnabled ? gyroX : (pointerX - 0.5) * 2;
    const ty = gyroEnabled ? gyroY : (pointerY - 0.5) * 2;
    parallaxX = lerp(parallaxX, tx, 0.06);
    parallaxY = lerp(parallaxY, ty, 0.06);

    // 闪回与震屏衰减
    if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 1.45);
    flashOverlay.style.opacity = flashAlpha.toFixed(3);
    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 22);

    // 自动烟花与氛围节奏
    const fwInterval =
      lifecycle.phase === PHASE.CLIMAX ? rand(0.65, 1.35) :
      lifecycle.phase === PHASE.AFTERMATH ? rand(1.8, 3.2) :
      lifecycle.phase === PHASE.COUNTDOWN ? 1.8 : rand(2.2, 3.6);
    if (simTime - lastAutoFw > fwInterval) {
      lastAutoFw = simTime;
      spawnFirework({ power: lifecycle.phase === PHASE.CLIMAX ? rand(1.0, 1.32) : rand(0.85, 1.12) });
    }

    if (lifecycle.phase === PHASE.CLIMAX) {
      updateClimaxChoreography((performance.now() - lifecycle.climaxStartMs) / 1000);
    } else if (lifecycle.phase === PHASE.WAITING && drone.currentKey !== '__RING__') {
      morphDroneToKey('__RING__', false);
    }

    // 流星与记忆星瓶
    if (Math.random() < dt * (lifecycle.phase === PHASE.CLIMAX ? 0.55 : 0.22)) spawnMeteor();
    if (simTime - lastBottleSpawn > 16 && lifecycle.phase !== PHASE.COUNTDOWN) {
      lastBottleSpawn = simTime;
      spawnBottle();
    }

    // 升空弹体
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      s.t += dt / s.dur;
      if (s.t >= 1) {
        burstShell(s);
        shells.splice(i, 1);
      } else {
        const ease = 1 - Math.pow(1 - s.t, 2.2);
        s.x = lerp(s.sx, s.tx, ease);
        s.y = lerp(s.sy, s.ty, ease);
      }
    }

    // 粒子物理（长按引力漩涡）
    let vortex = null;
    activePointers.forEach(p => {
      if (p.holding && performance.now() - p.downAt > 260) {
        vortex = p;
      }
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > horizonY + 12) {
        particles.splice(i, 1);
        continue;
      }
      p.px = p.x;
      p.py = p.y;
      if (vortex) {
        const dx = vortex.x - p.x;
        const dy = vortex.y - p.y;
        const dist = Math.hypot(dx, dy) + 18;
        if (dist < 280) {
          p.vx += (dx / dist) * 260 * dt - (dy / dist) * 140 * dt;
          p.vy += (dy / dist) * 260 * dt + (dx / dist) * 140 * dt;
        }
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // 冷烟花喷泉
    for (let i = coldFountains.length - 1; i >= 0; i--) {
      const f = coldFountains[i];
      f.life -= dt;
      if (f.life <= 0) { coldFountains.splice(i, 1); continue; }
      for (let k = 0; k < 2; k++) {
        pushParticle({
          x: f.x + rand(-4, 4), y: horizonY - 2,
          px: f.x, py: horizonY - 2,
          vx: rand(-48, 48), vy: rand(-240, -135) * scaleFactor,
          g: 230, drag: 0.97, life: rand(0.55, 0.95), maxLife: 0.95,
          size: rand(1.4, 2.2) * scaleFactor,
          themeIdx: 0, sprite: 'ivory', twinkle: true, willow: false
        });
      }
    }

    // 无人机矩阵插值与 3D 环旋转
    drone.rot += dt * (lifecycle.phase === PHASE.APPROACHING ? 0.85 : 0.36);
    drone.shimmer += dt;
    const morphSpd = lifecycle.phase === PHASE.COUNTDOWN ? 8.5 : 4.2;
    for (let i = 0; i < drone.particles.length; i++) {
      const d = drone.particles[i];
      if (d.isOrbit) {
        const c = Math.cos(drone.rot), s = Math.sin(drone.rot);
        const rx = d.ox * c - d.oz * s;
        d.tx = W * 0.5 + rx;
        d.ty = horizonY * 0.36 + d.oy + Math.sin(drone.rot + d.phase) * 8;
      }
      d.x = lerp(d.x, d.tx, clamp(dt * morphSpd, 0, 1));
      d.y = lerp(d.y, d.ty, clamp(dt * morphSpd, 0, 1));
    }

    // 生态孔明灯
    const speedMul = lifecycle.phase === PHASE.APPROACHING ? 1.85 : 1.0;
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.x += (l.vx + Math.sin(simTime * 0.9 + l.phase) * 7) * dt;
      l.y += l.vy * speedMul * dt;
      if (l.y < -60) {
        if (l.isWish) lanterns.splice(i, 1);
        else { l.y = horizonY + 12; l.x = rand(W * 0.05, W * 0.95); }
      }
    }

    // 流星
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
      if (m.life <= 0) meteors.splice(i, 1);
    }

    // 记忆星瓶
    for (let i = bottles.length - 1; i >= 0; i--) {
      const b = bottles[i];
      b.x += b.vx * dt;
      if (b.x > W + 60) bottles.splice(i, 1);
    }

    // 扩散环、涟漪、云层辉光
    for (let i = pulseRings.length - 1; i >= 0; i--) {
      const r = pulseRings[i];
      r.r += (r.maxR - r.r) * dt * 4.2;
      r.alpha -= dt * 0.9;
      if (r.alpha <= 0) pulseRings.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dt * 32;
      rp.alpha -= dt * 0.48;
      if (rp.alpha <= 0) ripples.splice(i, 1);
    }
    for (let i = cloudsGlow.length - 1; i >= 0; i--) {
      cloudsGlow[i].life -= dt * 1.1;
      if (cloudsGlow[i].life <= 0) cloudsGlow.splice(i, 1);
    }

    // 飘雪
    if (skin.snow) {
      for (let i = 0; i < snowFlakes.length; i++) {
        const f = snowFlakes[i];
        f.x += (f.vx + Math.sin(simTime + f.phase) * 10) * dt;
        f.y += f.vy * dt;
        if (f.y > H) { f.y = -6; f.x = rand(0, W); }
        if (f.x < 0) f.x = W;
        if (f.x > W) f.x = 0;
      }
    }
  }

  function drawSkyAndAurora(c) {
    const m = lifecycle.mood;
    const top = m < 0.5 ? lerpRGB(hexToRgb(skin.skyTop[0]), hexToRgb(skin.skyTop[1]), m * 2) : lerpRGB(hexToRgb(skin.skyTop[1]), hexToRgb(skin.skyTop[2]), (m - 0.5) * 2);
    const mid = m < 0.5 ? lerpRGB(hexToRgb(skin.skyMid[0]), hexToRgb(skin.skyMid[1]), m * 2) : lerpRGB(hexToRgb(skin.skyMid[1]), hexToRgb(skin.skyMid[2]), (m - 0.5) * 2);
    const bot = m < 0.5 ? lerpRGB(hexToRgb(skin.skyBot[0]), hexToRgb(skin.skyBot[1]), m * 2) : lerpRGB(hexToRgb(skin.skyBot[1]), hexToRgb(skin.skyBot[2]), (m - 0.5) * 2);

    const g = c.createLinearGradient(0, 0, 0, horizonY);
    g.addColorStop(0, rgbStr(top));
    g.addColorStop(0.58, rgbStr(mid));
    g.addColorStop(1, rgbStr(bot));
    c.fillStyle = g;
    c.fillRect(0, 0, W, horizonY + 2);

    // 银河底图
    c.save();
    c.globalAlpha = 0.85;
    c.drawImage(bgStaticCanvas, parallaxX * -6, parallaxY * -4);
    c.restore();

    // L0 双层流动极光带
    c.save();
    c.globalCompositeOperation = 'screen';
    const bands = [
      { rgb: skin.aurora1, yBase: horizonY * 0.30, amp: 28, freq: 0.0045, spd: 0.35, h: 120 * scaleFactor, alpha: 0.22 },
      { rgb: skin.aurora2, yBase: horizonY * 0.44, amp: 34, freq: 0.0036, spd: -0.26, h: 145 * scaleFactor, alpha: 0.18 }
    ];
    bands.forEach(b => {
      c.beginPath();
      const step = 36;
      for (let x = -40; x <= W + 40; x += step) {
        const y = b.yBase + Math.sin(x * b.freq + simTime * b.spd) * b.amp + Math.cos(x * b.freq * 0.5 - simTime * 0.2) * 16;
        if (x === -40) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      for (let x = W + 40; x >= -40; x -= step) {
        const y = b.yBase + b.h + Math.sin(x * b.freq + simTime * b.spd + 1.1) * b.amp * 0.7;
        c.lineTo(x, y);
      }
      c.closePath();
      const ag = c.createLinearGradient(0, b.yBase - 30, 0, b.yBase + b.h + 20);
      ag.addColorStop(0, rgbStr(b.rgb, 0));
      ag.addColorStop(0.42, rgbStr(b.rgb, b.alpha));
      ag.addColorStop(0.7, rgbStr(b.rgb, b.alpha * 0.55));
      ag.addColorStop(1, rgbStr(b.rgb, 0));
      c.fillStyle = ag;
      c.fill();
    });
    c.restore();

    // 烟花照亮极光与云层的短暂反光
    if (cloudsGlow.length) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < cloudsGlow.length; i++) {
        const cl = cloudsGlow[i];
        const gr = c.createRadialGradient(cl.x, cl.y, 4, cl.x, cl.y, cl.r);
        gr.addColorStop(0, rgbStr(cl.color, cl.life * 0.22));
        gr.addColorStop(1, rgbStr(cl.color, 0));
        c.fillStyle = gr;
        c.fillRect(cl.x - cl.r, cl.y - cl.r, cl.r * 2, cl.r * 2);
      }
      c.restore();
    }

    // L1 缓慢旋转的同心圆长曝光星轨（蓄势期变加速超空间感）
    c.save();
    c.translate(W * 0.5 + parallaxX * -8, horizonY * 0.22 + parallaxY * -5);
    const warp = lifecycle.phase === PHASE.APPROACHING ? 0.08 : 0.015;
    c.rotate(simTime * warp);
    c.strokeStyle = 'rgba(255, 240, 210, 0.12)';
    for (let i = 0; i < starTrails.length; i++) {
      const st = starTrails[i];
      c.lineWidth = st.w;
      c.globalAlpha = st.alpha * (lifecycle.phase === PHASE.APPROACHING ? 1.8 : 1);
      c.beginPath();
      c.arc(0, 0, st.r, st.a, st.a + st.len * (lifecycle.phase === PHASE.APPROACHING ? 2.1 : 1));
      c.stroke();
    }
    c.restore();

    // 远中近三档闪烁星等
    const px = parallaxX * -10, py = parallaxY * -6;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.45 + 0.55 * Math.sin(simTime * s.speed + s.phase);
      c.globalAlpha = tw * (s.tier === 2 ? 0.95 : s.tier === 1 ? 0.72 : 0.46);
      c.fillStyle = s.color;
      c.beginPath();
      c.arc(s.x + px * (0.4 + s.tier * 0.3), s.y + py * (0.4 + s.tier * 0.3), s.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // 弦月与柔和月晕
    const mx = W * 0.8 + parallaxX * -14;
    const my = horizonY * 0.18 + parallaxY * -8;
    const mr = clamp(W * 0.042, 16, 26);
    c.drawImage(MOON_HALO, mx - mr * 3.8, my - mr * 3.8, mr * 7.6, mr * 7.6);
    c.save();
    c.fillStyle = '#fff5dc';
    c.beginPath();
    c.arc(mx, my, mr, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = rgbStr(top);
    c.beginPath();
    c.arc(mx - mr * 0.38, my - mr * 0.16, mr * 0.86, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function renderTrailLayer() {
    // 柔和拖尾衰减
    trailCtx.save();
    trailCtx.globalCompositeOperation = 'destination-out';
    trailCtx.fillStyle = 'rgba(0,0,0,0.22)';
    trailCtx.fillRect(0, 0, W, horizonY);

    trailCtx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const lifeRatio = clamp(p.life / p.maxLife, 0, 1);
      const alpha = lifeRatio * (p.twinkle ? (0.6 + 0.4 * Math.sin(simTime * 22 + i)) : 1);
      const lut = THEME_LUT[p.themeIdx % THEME_LUT.length];
      trailCtx.strokeStyle = lut[clamp(Math.floor((1 - lifeRatio) * 31), 0, 31)];
      trailCtx.globalAlpha = alpha * (p.willow ? 0.72 : 0.62);
      trailCtx.lineWidth = p.size * (p.willow ? 1.05 : 0.85);
      trailCtx.beginPath();
      trailCtx.moveTo(p.px, p.py);
      trailCtx.lineTo(p.x, p.y);
      trailCtx.stroke();
    }
    trailCtx.restore();
  }

  function drawHeroEntities(c) {
    // 冲击波扩散环
    for (let i = 0; i < pulseRings.length; i++) {
      const r = pulseRings[i];
      c.save();
      c.strokeStyle = rgbStr(r.color, r.alpha * 0.55);
      c.lineWidth = 2;
      c.beginPath();
      c.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // 升空弹体
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < shells.length; i++) {
      const s = shells[i];
      const sp = GLOW_SPRITES[s.colorKey] || GLOW_SPRITES.gold;
      c.drawImage(sp, s.x - 10, s.y - 10, 20, 20);
    }

    // 粒子核心辉光（零 shadowBlur）
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const lr = clamp(p.life / p.maxLife, 0, 1);
      const sp = GLOW_SPRITES[p.sprite] || GLOW_SPRITES.gold;
      const sz = p.size * (3.2 + (p.willow ? 0.8 : 0));
      c.globalAlpha = lr * (p.twinkle ? (0.52 + 0.48 * Math.sin(simTime * 24 + i)) : 0.92);
      c.drawImage(sp, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
    }

    // 无人机发光矩阵
    if (drone.active) {
      for (let i = 0; i < drone.particles.length; i++) {
        const d = drone.particles[i];
        const sp = GLOW_SPRITES[d.sprite] || GLOW_SPRITES.gold;
        const pulse = 0.72 + 0.28 * Math.sin(drone.shimmer * 4.2 + d.phase);
        const sz = d.size * (d.active ? 2.2 : 1.0) * pulse;
        c.globalAlpha = (d.active ? 0.92 : 0.16) * pulse;
        c.drawImage(sp, d.x - sz * 0.5, d.y - sz * 0.5, sz, sz);
      }
    }
    c.restore();

    // 流星
    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      const spd = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / spd) * m.len;
      const ty = m.y - (m.vy / spd) * m.len;
      const mg = c.createLinearGradient(tx, ty, m.x, m.y);
      mg.addColorStop(0, rgbStr(m.color, 0));
      mg.addColorStop(1, rgbStr(m.color, clamp(m.life / 0.8, 0, 1) * 0.95));
      c.strokeStyle = mg;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(m.x, m.y);
      c.stroke();
      c.drawImage(GLOW_SPRITES.ivory, m.x - 10, m.y - 10, 20, 20);
    }

    // 记忆星瓶
    for (let i = 0; i < bottles.length; i++) {
      const b = bottles[i];
      const by = b.y + Math.sin(simTime * 2 + b.phase) * 9;
      c.save();
      c.drawImage(GLOW_SPRITES.cyan, b.x - 24, by - 24, 48, 48);
      c.fillStyle = 'rgba(220, 248, 255, 0.9)';
      c.strokeStyle = 'rgba(255, 224, 152, 0.85)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(b.x - 7, by - 11, 14, 22, 5);
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(255, 240, 204, 0.78)';
      c.font = '10px "PingFang SC", sans-serif';
      c.textAlign = 'center';
      c.fillText('星瓶', b.x, by + 23);
      c.restore();
    }

    // 生态孔明灯星海
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      const flick = 0.84 + 0.16 * Math.sin(simTime * 7 + l.phase);
      c.save();
      c.globalAlpha = l.alpha * flick;
      c.translate(l.x, l.y);
      c.rotate(Math.sin(simTime * 1.1 + l.phase) * 0.06);

      // 外光晕
      c.globalCompositeOperation = 'lighter';
      const gs = l.w * 2.8;
      c.drawImage(GLOW_SPRITES.amber, -gs * 0.5, -gs * 0.5, gs, gs);

      c.globalCompositeOperation = 'source-over';
      const lg = c.createLinearGradient(0, -l.h * 0.5, 0, l.h * 0.5);
      lg.addColorStop(0, l.isWish ? '#ffe099' : '#ffc578');
      lg.addColorStop(1, '#ff7d38');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(-l.w * 0.42, -l.h * 0.45);
      c.quadraticCurveTo(0, -l.h * 0.62, l.w * 0.42, -l.h * 0.45);
      c.lineTo(l.w * 0.34, l.h * 0.45);
      c.lineTo(-l.w * 0.34, l.h * 0.45);
      c.closePath();
      c.fill();
      if (l.isWish) {
        c.strokeStyle = 'rgba(255, 244, 198, 0.9)';
        c.lineWidth = 1.4;
        c.stroke();
        c.font = '12px "Songti SC", "PingFang SC", serif';
        c.textAlign = 'center';
        c.fillStyle = '#fff6dc';
        c.fillText(l.wish, 0, -l.h * 0.85);
      }
      c.restore();
    }
  }

  function drawSkylineAndMountains(c) {
    const px = parallaxX * -18;
    // 远山
    c.fillStyle = skin.mountainFar;
    c.beginPath();
    c.moveTo(-20, horizonY + 2);
    mountainPtsFar.forEach(p => c.lineTo(p.x + px * 0.45, p.y));
    c.lineTo(W + 20, horizonY + 2);
    c.closePath();
    c.fill();

    // 近山
    c.fillStyle = skin.mountainNear;
    c.beginPath();
    c.moveTo(-20, horizonY + 2);
    mountainPtsNear.forEach(p => c.lineTo(p.x + px * 0.72, p.y));
    c.lineTo(W + 20, horizonY + 2);
    c.closePath();
    c.fill();

    // L2 都市天际线 / 盛唐楼阁 / 雪夜松林
    c.fillStyle = skin.cityColor;
    if (skin.silhouette === 'forest') {
      const treeStep = isMobile ? 22 : 28;
      for (let x = -20; x < W + 20; x += treeStep) {
        const th = (28 + Math.abs(Math.sin(x * 0.08)) * 44) * scaleFactor;
        const tx = x + px;
        c.beginPath();
        c.moveTo(tx, horizonY - th);
        c.lineTo(tx - 16 * scaleFactor, horizonY + 2);
        c.lineTo(tx + 16 * scaleFactor, horizonY + 2);
        c.closePath();
        c.fill();
      }
      // 温暖小木屋窗灯
      const cabinX = W * 0.24 + px;
      c.fillRect(cabinX - 18, horizonY - 22, 36, 22);
      c.beginPath();
      c.moveTo(cabinX - 24, horizonY - 22);
      c.lineTo(cabinX, horizonY - 40);
      c.lineTo(cabinX + 24, horizonY - 22);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffd588';
      c.fillRect(cabinX - 10, horizonY - 14, 7, 7);
      c.fillRect(cabinX + 3, horizonY - 14, 7, 7);
      return;
    }

    const climaxBoost = lifecycle.phase === PHASE.CLIMAX ? 1 : 0;
    for (let i = 0; i < cityBuildings.length; i++) {
      const b = cityBuildings[i];
      const bx = b.x + px;
      const by = horizonY - b.h;
      c.fillStyle = skin.cityColor;
      c.fillRect(bx, by, b.w, b.h + 2);

      if (skin.silhouette === 'pagoda' && i % 3 === 0) {
        // 盛唐飞檐轮廓
        c.beginPath();
        c.moveTo(bx - 7, by + 2);
        c.quadraticCurveTo(bx + b.w * 0.5, by - 16, bx + b.w + 7, by + 2);
        c.closePath();
        c.fill();
      } else if (b.roof === 'spire') {
        c.fillRect(bx + b.w * 0.5 - 1, by - 14, 2, 14);
      }

      // 呼吸窗灯
      for (let j = 0; j < b.wins.length; j++) {
        const w = b.wins[j];
        const pulse = 0.5 + 0.5 * Math.sin(simTime * (1.2 + climaxBoost * 3.8) + w.phase);
        if (pulse > 0.25 || climaxBoost) {
          c.globalAlpha = 0.35 + pulse * 0.55;
          c.fillStyle = skin.windowColors[w.colorIdx];
          c.fillRect(bx + w.x, by + w.y, w.w, w.h);
        }
      }
      c.globalAlpha = 1;
    }

    // 缓缓转动的摩天轮剪影（都市地标锚点）
    if (skin.silhouette === 'modern' || skin.silhouette === 'cyber') {
      const fx = W * 0.72 + px;
      const fr = clamp(32 * scaleFactor, 22, 42);
      const fy = horizonY - fr - 10;
      c.save();
      c.strokeStyle = skin.silhouette === 'cyber' ? 'rgba(0, 232, 255, 0.55)' : 'rgba(255, 220, 148, 0.42)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(fx, fy, fr, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(fx - fr * 0.55, horizonY);
      c.lineTo(fx, fy);
      c.lineTo(fx + fr * 0.55, horizonY);
      c.stroke();
      const rot = simTime * 0.16;
      for (let k = 0; k < 12; k++) {
        const a = rot + (k / 12) * Math.PI * 2;
        const px2 = fx + Math.cos(a) * fr;
        const py2 = fy + Math.sin(a) * fr;
        c.fillStyle = skin.silhouette === 'cyber' ? '#ff64e8' : '#ffd98a';
        c.beginPath();
        c.arc(px2, py2, 2.0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }

  function drawLakeReflection(c) {
    // 拷贝上半天空至低分镜面缓冲
    reflCtx.clearRect(0, 0, reflCanvas.width, reflCanvas.height);
    reflCtx.drawImage(canvas, 0, 0, W * dpr, horizonY * dpr, 0, 0, reflCanvas.width, reflCanvas.height);

    c.save();
    // 湖水底色
    c.fillStyle = '#070c1e';
    c.fillRect(0, horizonY, W, lakeH);

    // 逐行正弦水波纹扭曲倒影
    const rowStep = qualityTier === 2 ? 3 : qualityTier === 1 ? 4 : 6;
    const waveSpeed = lifecycle.phase === PHASE.APPROACHING ? 5.2 : 2.8;
    for (let y = 0; y < lakeH; y += rowStep) {
      const t = y / lakeH;
      const srcY = Math.max(0, reflCanvas.height * (1 - t * 0.92) - 2);
      const amp = (1.5 + t * 8.5) * (lifecycle.phase === PHASE.COUNTDOWN ? 1.55 : 1);
      const dx = Math.sin(t * 28 + simTime * waveSpeed) * amp;
      c.globalAlpha = clamp(0.68 - t * 0.34, 0.2, 0.72);
      c.drawImage(reflCanvas, 0, srcY, reflCanvas.width, Math.max(2, rowStep * 0.6), dx, horizonY + y, W, rowStep + 0.5);
    }

    // 湖面氛围色遮罩与波光
    c.globalAlpha = 1;
    c.fillStyle = skin.lakeTint;
    c.fillRect(0, horizonY, W, lakeH);

    // 水面涟漪
    c.strokeStyle = 'rgba(255, 228, 178, 0.24)';
    c.lineWidth = 1.2;
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      c.globalAlpha = rp.alpha;
      c.beginPath();
      c.ellipse(rp.x, rp.y, rp.r, rp.r * 0.24, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // 水平面微光分隔线
    c.globalAlpha = 0.28;
    const hl = c.createLinearGradient(0, horizonY, W, horizonY);
    hl.addColorStop(0, 'rgba(255,217,138,0)');
    hl.addColorStop(0.5, 'rgba(255,226,166,0.9)');
    hl.addColorStop(1, 'rgba(255,217,138,0)');
    c.fillStyle = hl;
    c.fillRect(0, horizonY - 1, W, 2);
    c.restore();
  }

  function drawForegroundAndSnow(c) {
    // 飘雪
    if (skin.snow) {
      c.save();
      c.fillStyle = 'rgba(240, 248, 255, 0.78)';
      for (let i = 0; i < snowFlakes.length; i++) {
        const f = snowFlakes[i];
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // 前景微视差芦苇剪影（L4 纵深锚点）
    c.save();
    c.strokeStyle = 'rgba(5, 8, 16, 0.85)';
    const px = parallaxX * -32;
    for (let i = 0; i < reeds.length; i++) {
      const r = reeds[i];
      const sway = Math.sin(simTime * 1.4 + r.sway) * 9;
      c.lineWidth = r.w;
      c.beginPath();
      c.moveTo(r.x + px, H + 4);
      c.quadraticCurveTo(r.x + px + sway * 0.5, H - r.h * 0.5, r.x + px + sway, H - r.h);
      c.stroke();
    }
    c.restore();
  }

  function render() {
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate(rand(-shakeMag, shakeMag), rand(-shakeMag, shakeMag));
    }

    drawSkyAndAurora(ctx);
    renderTrailLayer();
    ctx.drawImage(trailCanvas, 0, 0);
    drawHeroEntities(ctx);
    drawSkylineAndMountains(ctx);
    drawLakeReflection(ctx);
    drawForegroundAndSnow(ctx);

    ctx.restore();
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  let rafId = 0;
  function loop(now) {
    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = clamp(rawDt, 0.004, 0.05);

    // 静默监测前 60 帧真实帧率并自动调级
    if (!qualityEvaluated && rawDt > 0) {
      fpsSamples.push(1 / rawDt);
      if (fpsSamples.length >= 60) {
        const avg = fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length;
        if (avg < 36) qualityTier = 0;
        else if (avg < 50) qualityTier = 1;
        qualityEvaluated = true;
      }
    }
    if (showFps && rawDt > 0 && Math.random() < 0.1) {
      fpsBadge.textContent = `${Math.round(1 / rawDt)} FPS`;
    }

    step(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  /* =========================================================================
   * 12. 交互事件：轻点燃放 / 长按漩涡 / 滑动仙女棒 / 点流星 / 点星瓶 / 双击纯净录屏
   * ========================================================================= */
  canvas.addEventListener('pointerdown', (e) => {
    menuPanel.classList.remove('open');
    audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerX = x / W;
    pointerY = y / H;
    activePointers.set(e.pointerId, { x, y, downAt: performance.now(), moved: false, holding: true });

    // 检查是否点击了记忆星瓶
    for (let i = bottles.length - 1; i >= 0; i--) {
      const b = bottles[i];
      if (Math.hypot(x - b.x, y - b.y) < 34) {
        document.getElementById('bottleQuote').textContent = b.quote;
        bottleModal.classList.add('open');
        bottleModal.setAttribute('aria-hidden', 'false');
        bottles.splice(i, 1);
        audio.playChime();
        return;
      }
    }

    // 检查是否点击了流星
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      if (Math.hypot(x - m.x, y - m.y) < 42) {
        spawnFirework({ tx: m.x, ty: m.y, shape: SHAPE.RING, themeIdx: 2, power: 1.08 });
        meteors.splice(i, 1);
        audio.playChime();
        showToast(pick(EASTER_BLESSINGS));
        return;
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerX = x / W;
    pointerY = y / H;
    const p = activePointers.get(e.pointerId);
    if (!p) return;
    if (Math.hypot(x - p.x, y - p.y) > 8) p.moved = true;
    p.x = x; p.y = y;

    // 滑动拖出仙女棒金色星尘丝带
    for (let i = 0; i < 2; i++) {
      pushParticle({
        x: x + rand(-4, 4), y: Math.min(y, horizonY - 4) + rand(-4, 4),
        px: x, py: Math.min(y, horizonY - 4),
        vx: rand(-35, 35), vy: rand(-25, 18),
        g: 135, drag: 0.94, life: rand(0.4, 0.72), maxLife: 0.72,
        size: rand(1.3, 2.3) * scaleFactor,
        themeIdx: 0, sprite: Math.random() < 0.5 ? 'gold' : 'ivory', twinkle: true, willow: false
      });
    }
  });

  function onPointerUp(e) {
    const p = activePointers.get(e.pointerId);
    if (!p) return;
    const heldMs = performance.now() - p.downAt;
    activePointers.delete(e.pointerId);

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 长按松手 -> 超级彗星礼花
    if (heldMs > 350) {
      spawnFirework({ tx: x, ty: Math.min(y, horizonY * 0.55), shape: SHAPE.WILLOW, themeIdx: 0, power: 1.42 });
      vibratePattern(50);
      return;
    }

    // 双击 -> 切换纯净录屏模式
    const now = performance.now();
    if (!p.moved && now - lastTapTime < 280) {
      togglePureMode();
      lastTapTime = 0;
      return;
    }
    lastTapTime = now;

    // 轻点燃放指定烟花
    if (!p.moved && y < horizonY) {
      spawnFirework({ tx: x, ty: clamp(y, 38, horizonY * 0.65), power: rand(0.95, 1.2) });
    }
  }
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  /* =========================================================================
   * 13. 菜单、主题切换、纯净录屏、陀螺仪、定制链接 & 9:16 电影级海报生成
   * ========================================================================= */
  function togglePureMode(forceVal) {
    const next = forceVal !== undefined ? forceVal : !document.body.classList.contains('pure-mode');
    document.body.classList.toggle('pure-mode', next);
    menuPanel.classList.remove('open');
    if (next) showToast('纯净录屏模式 · 双击屏幕恢复');
  }

  function applySkin(key) {
    if (!SKINS[key]) return;
    currentSkinKey = key;
    skin = SKINS[key];
    document.querySelectorAll('.theme-chip').forEach(el => {
      el.classList.toggle('active', el.dataset.skin === key);
    });
    try { localStorage.setItem('sr2027_skin', key); } catch (_) {}
    spawnFirework({ tx: W * 0.5, ty: horizonY * 0.28, shape: SHAPE.WILLOW, themeIdx: skin.themeIndices[0], power: 1.18 });
    showToast(`已切换为「${skin.name}」`);
  }

  document.getElementById('btnMenu').addEventListener('click', (e) => {
    e.stopPropagation();
    menuPanel.classList.toggle('open');
  });
  document.getElementById('btnPureQuick').addEventListener('click', () => togglePureMode());
  document.getElementById('menuPure').addEventListener('click', () => togglePureMode(true));

  document.querySelectorAll('.theme-chip').forEach(chip => {
    chip.addEventListener('click', () => applySkin(chip.dataset.skin));
  });

  document.getElementById('menuDanmaku').addEventListener('click', () => {
    const order = ['gentle', 'full', 'off'];
    const next = order[(order.indexOf(danmakuMode) + 1) % order.length];
    setDanmakuMode(next);
    showToast(next === 'full' ? '已开启满屏地点祝福' : next === 'gentle' ? '已切回清雅弹幕' : '已关闭弹幕');
  });

  document.getElementById('menuKeepDm').addEventListener('click', () => {
    const keep = document.body.classList.toggle('keep-dm');
    document.getElementById('keepDmState').textContent = keep ? '开' : '关';
    showToast(keep ? '纯净录屏将保留弹幕' : '纯净录屏将隐藏弹幕');
  });

  document.getElementById('menuFps').addEventListener('click', () => {
    showFps = !showFps;
    fpsBadge.style.display = showFps ? 'inline' : 'none';
    document.getElementById('fpsState').textContent = showFps ? '开' : '关';
  });

  document.getElementById('menuGyro').addEventListener('click', () => {
    if (gyroEnabled) {
      gyroEnabled = false;
      document.getElementById('gyroState').textContent = '已关闭';
      return;
    }
    const attach = () => {
      window.addEventListener('deviceorientation', (ev) => {
        if (ev.gamma === null || ev.beta === null) return;
        gyroX = clamp(ev.gamma / 28, -1, 1);
        gyroY = clamp((ev.beta - 45) / 28, -1, 1);
      }, { passive: true });
      gyroEnabled = true;
      document.getElementById('gyroState').textContent = '已开启';
      showToast('陀螺仪微视差已开启');
    };
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(res => {
        if (res === 'granted') attach();
        else showToast('未获得陀螺仪权限');
      }).catch(() => showToast('当前设备不支持陀螺仪'));
    } else if (typeof DeviceOrientationEvent !== 'undefined') {
      attach();
    } else {
      showToast('当前设备不支持陀螺仪');
    }
  });

  // 定制给 TA 链接生成
  document.getElementById('menuCustomize').addEventListener('click', () => {
    menuPanel.classList.remove('open');
    document.getElementById('customTo').value = CONFIG.recipientName;
    document.getElementById('customFrom').value = CONFIG.senderName;
    document.getElementById('customMsg').value = CONFIG.customMessage;
    document.getElementById('shareBox').classList.remove('show');
    customModal.classList.add('open');
    customModal.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('customCloseBtn').addEventListener('click', () => {
    customModal.classList.remove('open');
    customModal.setAttribute('aria-hidden', 'true');
  });
  document.getElementById('customGenerateBtn').addEventListener('click', () => {
    const to = document.getElementById('customTo').value.trim();
    const from = document.getElementById('customFrom').value.trim();
    const msg = document.getElementById('customMsg').value.trim();
    CONFIG.recipientName = to;
    CONFIG.senderName = from;
    CONFIG.customMessage = msg;
    applyIdentityCopy();

    let url = window.location.origin + window.location.pathname;
    if (window.location.protocol === 'file:') url = window.location.href.split('?')[0];
    const params = new URLSearchParams();
    if (to) params.set('to', to);
    if (from) params.set('from', from);
    if (msg) params.set('w', msg);
    if (currentSkinKey !== 'aurora') params.set('skin', currentSkinKey);
    const fullUrl = params.toString() ? `${url}?${params.toString()}` : url;

    const shareBox = document.getElementById('shareBox');
    shareBox.textContent = fullUrl;
    shareBox.classList.add('show');

    const copyText = (txt) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(txt).catch(() => fallbackCopy(txt));
      }
      return fallbackCopy(txt);
    };
    const fallbackCopy = (txt) => {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      return Promise.resolve();
    };
    copyText(fullUrl).then(() => {
      showToast('已生成并复制专属链接！');
      if (to) morphDroneToKey(to, false);
    });
  });

  // 记忆星瓶弹窗关闭
  document.getElementById('bottleCloseBtn').addEventListener('click', () => {
    bottleModal.classList.remove('open');
    bottleModal.setAttribute('aria-hidden', 'true');
  });

  // 心愿灯
  function openWishModal() {
    audio.unlock();
    menuPanel.classList.remove('open');
    wishModal.classList.add('open');
    wishModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => wishInput.focus(), 120);
  }
  function closeWishModal() {
    wishInput.blur();
    wishModal.classList.remove('open');
    wishModal.setAttribute('aria-hidden', 'true');
  }
  let lastUserWish = '愿 2027 岁岁常欢愉，万事胜意';
  function submitWish() {
    const val = wishInput.value.trim();
    const text = val || '愿 2027 岁岁常欢愉';
    lastUserWish = text;
    closeWishModal();
    closeLetter();
    wishInput.value = '';
    spawnLantern(text, W * rand(0.32, 0.68), false);
    emitDanmaku(`心愿灯 · ${text}`, true);
    audio.playChime();
    showToast('心愿灯已携光升入星河');
  }
  document.querySelectorAll('.quick-chip').forEach(btn => {
    btn.addEventListener('click', () => { wishInput.value = btn.dataset.wish; });
  });
  document.getElementById('wishCancelBtn').addEventListener('click', closeWishModal);
  document.getElementById('wishSubmitBtn').addEventListener('click', submitWish);
  wishInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitWish(); }
  });

  // 信笺
  function openLetter() {
    audio.unlock();
    menuPanel.classList.remove('open');
    letterOverlay.classList.add('visible');
    letterOverlay.setAttribute('aria-hidden', 'false');
    document.getElementById('btnLetter').classList.add('active');
    letterBeacon.classList.remove('show');
  }
  function closeLetter() {
    letterOverlay.classList.remove('visible');
    letterOverlay.setAttribute('aria-hidden', 'true');
    document.getElementById('btnLetter').classList.remove('active');
  }
  document.getElementById('letterShuffleBtn').addEventListener('click', () => {
    CONFIG.customMessage = '';
    currentLetterIdx = (currentLetterIdx + 1) % LETTER_BOX.length;
    updateLetterContent();
    audio.playChime();
  });
  document.getElementById('letterWishBtn').addEventListener('click', () => { closeLetter(); openWishModal(); });
  document.getElementById('letterSaveBtn').addEventListener('click', generatePoster);
  document.getElementById('letterReplayBtn').addEventListener('click', replayLast10);
  document.getElementById('letterCloseBtn').addEventListener('click', closeLetter);
  letterBeacon.addEventListener('click', openLetter);

  // 模拟最后 10 秒
  function replayLast10() {
    audio.unlock();
    menuPanel.classList.remove('open');
    closeLetter();
    shells = [];
    particles = [];
    pulseRings = [];
    coldFountains = [];
    flashAlpha = 0;
    trailCtx.clearRect(0, 0, W, horizonY);
    climaxBurstDone = false;
    setDanmakuMode('full');
    lifecycle.jumpToDiff(5.0);
    showToast('已进入最后 5 秒跨年高光时刻');
  }

  // 9:16 电影级小红书海报生成器
  let lastPosterUrl = '';
  let saveBusy = false;
  function generatePoster() {
    if (saveBusy) return;
    saveBusy = true;
    audio.unlock();
    menuPanel.classList.remove('open');

    const pw = 1080, ph = 1920;
    const p = document.createElement('canvas');
    p.width = pw; p.height = ph;
    const pc = p.getContext('2d');

    // 海报底色
    const bg = pc.createLinearGradient(0, 0, 0, ph);
    bg.addColorStop(0, '#070a1a');
    bg.addColorStop(0.55, '#11132b');
    bg.addColorStop(1, '#181122');
    pc.fillStyle = bg;
    pc.fillRect(0, 0, pw, ph);

    // 上半部分：当前实时星河与湖面倒影高光帧（居中裁切 1080x1140）
    const topH = 1160;
    const srcRatio = canvas.width / canvas.height;
    const dstRatio = pw / topH;
    let sx = 0, sy = 0, sw = canvas.width, sh = canvas.height;
    if (srcRatio > dstRatio) {
      sw = canvas.height * dstRatio;
      sx = (canvas.width - sw) * 0.5;
    } else {
      sh = canvas.width / dstRatio;
      sy = Math.max(0, (canvas.height - sh) * 0.35);
    }
    pc.drawImage(canvas, sx, sy, sw, sh, 0, 0, pw, topH);

    // 上下柔化过渡
    const fade = pc.createLinearGradient(0, topH - 220, 0, topH + 20);
    fade.addColorStop(0, 'rgba(17,19,43,0)');
    fade.addColorStop(1, 'rgba(17,19,43,1)');
    pc.fillStyle = fade;
    pc.fillRect(0, topH - 220, pw, 250);

    // 细金边框
    pc.strokeStyle = 'rgba(255, 217, 138, 0.32)';
    pc.lineWidth = 3;
    pc.strokeRect(42, 42, pw - 84, ph - 84);

    // 中部鎏金衬线体 2027
    pc.textAlign = 'center';
    pc.fillStyle = '#ffdf9a';
    pc.font = '300 132px Georgia, "Songti SC", serif';
    pc.fillText('2027', pw * 0.5, 1270);

    pc.fillStyle = 'rgba(255, 240, 208, 0.85)';
    pc.font = '400 34px "Songti SC", "PingFang SC", serif';
    const subTitle = CONFIG.recipientName.trim()
      ? `与 ${CONFIG.recipientName.trim()} 共赴时光星河`
      : '时 光 星 河 · 跨 年 纪 念';
    pc.fillText(subTitle, pw * 0.5, 1336);

    // 新年星运签
    const slip = pick(FORTUNE_SLIPS);
    pc.fillStyle = 'rgba(255, 217, 138, 0.16)';
    pc.beginPath();
    pc.roundRect(pw * 0.5 - 230, 1386, 460, 66, 33);
    pc.fill();
    pc.strokeStyle = 'rgba(255, 217, 138, 0.52)';
    pc.lineWidth = 2;
    pc.stroke();
    pc.fillStyle = '#ffe5ab';
    pc.font = '500 32px "Songti SC", "PingFang SC", serif';
    pc.fillText(slip, pw * 0.5, 1431);

    // 用户手写感心愿
    pc.fillStyle = '#fff8ea';
    pc.font = '400 36px "Songti SC", "KaiTi", serif';
    pc.fillText(`“${lastUserWish}”`, pw * 0.5, 1545);

    // 旅人编号
    pc.fillStyle = 'rgba(255, 232, 185, 0.68)';
    pc.font = '300 26px "PingFang SC", sans-serif';
    pc.fillText(`第 ${travelerNo} 位点亮星河的旅人`, pw * 0.5, 1612);

    // 底部红色火漆印章 + 纪念戳
    const sealX = pw * 0.5, sealY = 1718;
    const sg = pc.createRadialGradient(sealX - 10, sealY - 10, 6, sealX, sealY, 44);
    sg.addColorStop(0, '#d85555');
    sg.addColorStop(1, '#7e1e1e');
    pc.fillStyle = sg;
    pc.beginPath();
    pc.arc(sealX, sealY, 42, 0, Math.PI * 2);
    pc.fill();
    pc.strokeStyle = 'rgba(255, 224, 178, 0.55)';
    pc.lineWidth = 2;
    pc.stroke();
    pc.fillStyle = '#ffebd0';
    pc.font = 'bold 26px Georgia, serif';
    pc.fillText('2027', sealX, sealY + 9);

    pc.fillStyle = 'rgba(255, 232, 185, 0.64)';
    pc.font = '300 24px ui-monospace, monospace';
    pc.fillText('2026.12.31 → 2027.01.01', pw * 0.5, 1808);

    const showUrl = (url) => {
      if (lastPosterUrl && lastPosterUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(lastPosterUrl); } catch (_) {}
      }
      lastPosterUrl = url;
      saveBusy = false;
      savePreviewImg.src = url;
      savePreviewHint.textContent = isMobile ? '长按上方图片保存至相册，分享至小红书 / 朋友圈' : '点击下方下载按钮保存 9:16 竖版海报';
      saveModal.classList.add('open');
      saveModal.setAttribute('aria-hidden', 'false');
    };

    if (p.toBlob) {
      try {
        p.toBlob((blob) => {
          if (!blob) { saveBusy = false; showToast('海报生成失败，请重试'); return; }
          showUrl(URL.createObjectURL(blob));
        }, 'image/png');
        return;
      } catch (_) {}
    }
    try {
      showUrl(p.toDataURL('image/png'));
    } catch (_) {
      saveBusy = false;
      showToast('海报生成失败，请重试');
    }
  }

  function downloadPoster() {
    if (!lastPosterUrl) return;
    const a = document.createElement('a');
    a.href = lastPosterUrl;
    a.download = `2027_star_river_poster_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('已触发海报下载');
  }
  document.getElementById('saveCloseBtn').addEventListener('click', () => {
    saveModal.classList.remove('open');
    saveModal.setAttribute('aria-hidden', 'true');
  });
  document.getElementById('saveDownloadBtn').addEventListener('click', downloadPoster);

  // 点击遮罩关闭弹窗
  [wishModal, customModal, bottleModal, saveModal].forEach(m => {
    m.addEventListener('click', (e) => {
      if (e.target === m) {
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
      }
    });
  });

  // 底部 5 键
  document.getElementById('btnAudio').addEventListener('click', () => audio.toggleMute());
  document.getElementById('btnReplay').addEventListener('click', replayLast10);
  document.getElementById('btnWish').addEventListener('click', openWishModal);
  document.getElementById('btnSave').addEventListener('click', generatePoster);
  document.getElementById('btnLetter').addEventListener('click', () => {
    if (letterOverlay.classList.contains('visible')) closeLetter();
    else openLetter();
  });

  // 开屏启幕按钮（解锁音频 + 开始最后 10 秒大秀）
  document.getElementById('btnStartShow').addEventListener('click', () => {
    audio.unlock();
    entryOverlay.classList.add('hidden');
    audio.playChime();
    spawnFirework({ tx: W * 0.24, ty: horizonY * 0.28, shape: SHAPE.WILLOW, themeIdx: 0, power: 1.24 });
    setTimeout(() => {
      spawnFirework({ tx: W * 0.76, ty: horizonY * 0.30, shape: SHAPE.HEART, themeIdx: 1, power: 1.15 });
    }, 320);
    if (!previewParam && CONFIG.startAtCountdownSeconds > 0) {
      lifecycle.jumpToDiff(CONFIG.startAtCountdownSeconds);
    }
  });

  // 页面尺寸 & 可见性恢复
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resize(false), 120);
  });
  window.addEventListener('orientationchange', () => setTimeout(() => resize(true), 220));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (audio.ctx && audio.ctx.state === 'running') audio.ctx.suspend().catch(() => {});
    } else {
      lastFrameTime = performance.now();
      if (audio.ctx && audio.unlocked && !audio.muted) audio.ctx.resume().catch(() => {});
      lifecycle.evaluate(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.top-actions')) menuPanel.classList.remove('open');
  });

  /* =========================================================================
   * 14. 启动第 1 帧（开屏即绝美，绝不干等黑屏）
   * ========================================================================= */
  resize(true);
  document.querySelectorAll('.theme-chip').forEach(el => {
    el.classList.toggle('active', el.dataset.skin === currentSkinKey);
  });
  seedEcologicalLanterns();
  morphDroneToKey(CONFIG.recipientName.trim() ? CONFIG.recipientName.trim() : '__RING__', true);
  if (previewParam === 'climax') {
    entryOverlay.classList.add('hidden');
    lifecycle.jumpToDiff(0.5);
  } else {
    lifecycle.jumpToDiff(18);
  }

  // 迎宾烟花与流星（第 1 帧立即出片）
  spawnFirework({ tx: W * 0.2, ty: horizonY * 0.30, shape: SHAPE.WILLOW, themeIdx: 0, power: 1.18, silent: true });
  setTimeout(() => {
    spawnFirework({ tx: W * 0.78, ty: horizonY * 0.34, shape: SHAPE.SATURN, themeIdx: 2, power: 1.12, silent: true });
    spawnMeteor();
  }, 420);
  setTimeout(() => emitDanmaku(nextCityBlessing(), false), 900);
  setDanmakuMode('full', true);

  audio.updateUI();
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
})();
