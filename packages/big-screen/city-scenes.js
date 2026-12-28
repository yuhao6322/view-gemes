(function () {
  'use strict';

  const THEME_LABELS = {
    imperial: '中原古韵 · 编钟堂鼓',
    folk: '老城烟火 · 轻快民乐',
    jiangnan: '公园清风 · 悠扬丝竹',
    coastal: '黄河奔腾 · 浪涌琴音',
    cyber: '郑东摩登 · 明亮电子音',
    go: '二七起点 · 凯旋金币',
    station: '米字枢纽 · 站台广播铃',
    utility: '市政能源 · 清脆水电音',
    park: 'CBD公园 · 轻松微风',
    tax: '税费结算 · 提示音效',
    jail: '胡辣汤休整 · 舒缓提醒',
    chance: '机会时刻 · 魔法琶音',
    fate: '命运宝箱 · 神秘弦乐'
  };

  function svgWrap(inner, viewBox) {
    return `<svg viewBox="${viewBox || '0 0 64 40'}" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true">${inner}</svg>`;
  }

  /* ==================== ZHENGZHOU 22 LANDMARK + SPECIAL SVGS (Fallback when JPG/PNG absent) ==================== */
  const LANDMARKS = {
    dehua: svgWrap('<rect x="8" y="14" width="48" height="22" rx="2"/><path d="M6 14l8-7h36l8 7H6z"/><rect x="14" y="19" width="8" height="11" fill="#fff7e6"/><rect x="28" y="19" width="8" height="17" fill="#fff7e6"/><rect x="42" y="19" width="8" height="11" fill="#fff7e6"/><circle cx="32" cy="10" r="2.2" fill="#fff7e6"/>'),
    pingdeng: svgWrap('<path d="M8 36V19l10-6 10 6v17H8zm24 0V16l12-7 12 7v20H32z"/><rect x="14" y="24" width="7" height="12" fill="#fff7e6"/><rect x="40" y="22" width="8" height="14" fill="#fff7e6"/><path d="M6 36h52" stroke="currentColor" stroke-width="3"/>'),
    youhuachang: svgWrap('<rect x="10" y="18" width="28" height="18" rx="2"/><path d="M10 18l9-7v7l9-7v7l10-7v7"/><rect x="42" y="8" width="7" height="28" rx="1"/><rect x="41" y="5" width="9" height="4" rx="1"/><circle cx="19" cy="26" r="4" fill="#fff7e6"/><rect x="27" y="22" width="6" height="8" fill="#fff7e6"/>'),
    jiankang: svgWrap('<path d="M10 20h44v16H10z" opacity=".88"/><path d="M8 20l6-7h36l6 7H8z"/><circle cx="18" cy="10" r="3.5" fill="#EE3A3A"/><circle cx="32" cy="10" r="3.5" fill="#F7B500"/><circle cx="46" cy="10" r="3.5" fill="#EE3A3A"/><rect x="16" y="24" width="12" height="7" fill="#fff7e6"/><rect x="36" y="24" width="12" height="7" fill="#fff7e6"/>'),
    huayuan: svgWrap('<rect x="8" y="12" width="14" height="24" rx="2"/><rect x="24" y="6" width="16" height="30" rx="2"/><rect x="42" y="15" width="14" height="21" rx="2"/><rect x="28" y="11" width="8" height="3" fill="#fff7e6"/><rect x="28" y="18" width="8" height="3" fill="#fff7e6"/><rect x="28" y="25" width="8" height="3" fill="#fff7e6"/>'),
    guancheng: svgWrap('<path d="M4 36V18h7v4h7v-4h8v4h8v-4h8v4h7v-4h7v18H4z"/><path d="M24 36v-9a8 8 0 0 1 16 0v9H24z" fill="#fff7e6"/><rect x="4" y="14" width="56" height="2" opacity=".35"/>'),
    shangdu: svgWrap('<path d="M10 34l6-18h32l6 18H10z"/><rect x="20" y="10" width="24" height="7" rx="1"/><rect x="18" y="22" width="28" height="5" fill="#fff7e6" opacity=".6"/><rect x="6" y="34" width="52" height="3.5" rx="1"/>'),
    zzmuseum: svgWrap('<path d="M10 35l4-15 18-11 18 11 4 15H10z"/><path d="M20 35l12-16 12 16H20z" fill="#fff7e6" opacity=".45"/><rect x="8" y="34" width="48" height="3.5" rx="1"/>'),
    zijingshan: svgWrap('<path d="M8 35c6-15 16-20 24-20s18 5 24 20H8z" opacity=".35"/><path d="M22 22l10-12 10 12H22zm-2 0v13h24V22H20z"/><circle cx="14" cy="24" r="5" opacity=".75"/><circle cx="50" cy="25" r="4.5" opacity=".75"/><rect x="6" y="34" width="52" height="3" rx="1"/>'),
    yellowriver: svgWrap('<path d="M6 26c8-12 18-14 26-8s18 4 26-6v24H6V26z" opacity=".55"/><path d="M4 31q7-4 14 0t14 0 14 0 14 0" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M6 36q7-3 14 0t14 0 14 0 12 0" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".65"/>'),
    yanhuang: svgWrap('<path d="M10 35l6-18 6-6 6 6 2 18H10zm24 0l2-18 6-6 6 6 6 18H34z"/><circle cx="22" cy="14" r="3" fill="#fff7e6" opacity=".45"/><circle cx="42" cy="14" r="3" fill="#fff7e6" opacity=".45"/><rect x="6" y="34" width="52" height="3.5" rx="1"/>'),
    greenexpo: svgWrap('<circle cx="20" cy="19" r="9"/><circle cx="44" cy="19" r="9"/><circle cx="32" cy="13" r="10"/><rect x="18" y="25" width="4" height="11"/><rect x="30" y="21" width="4" height="15"/><rect x="42" y="25" width="4" height="11"/><rect x="6" y="34" width="52" height="3" rx="1"/>'),
    filmtown: svgWrap('<path d="M8 35V16l10-6 10 6v19H8zm24 0V12l12-6 12 6v23H32z"/><rect x="13" y="21" width="9" height="9" fill="#fff7e6"/><rect x="37" y="18" width="14" height="6" fill="#fff7e6"/><path d="M16 7l8 4-8 4V7z" fill="#EE3A3A"/>'),
    onlyhenan: svgWrap('<rect x="8" y="12" width="12" height="24" rx="1"/><rect x="24" y="12" width="16" height="24" rx="1"/><rect x="44" y="12" width="12" height="24" rx="1"/><rect x="28" y="19" width="8" height="17" fill="#fff7e6" opacity=".75"/><path d="M6 35h52" stroke="currentColor" stroke-width="3"/>'),
    songyang: svgWrap('<path d="M12 35V21h40v14H12zm-4-14l24-12 24 12H8z"/><rect x="26" y="24" width="12" height="11" fill="#fff7e6"/><rect x="16" y="24" width="6" height="7" fill="#fff7e6"/><rect x="42" y="24" width="6" height="7" fill="#fff7e6"/>'),
    zhongyue: svgWrap('<path d="M10 35V23h44v12H10zm-3-12l25-8 25 8H7zm8-8l17-9 17 9H15z"/><rect x="27" y="26" width="10" height="9" fill="#fff7e6"/>'),
    shaolin: svgWrap('<path d="M14 35V24h36v11H14zm-4-11l22-8 22 8H10zm8-8l14-8 14 8H18z"/><path d="M29 4h6v5h-6z"/><rect x="28" y="27" width="8" height="8" fill="#fff7e6"/><circle cx="14" cy="18" r="3" opacity=".6"/><circle cx="50" cy="18" r="3" opacity=".6"/>'),
    erqi: svgWrap('<rect x="17" y="10" width="11" height="26" rx="1"/><rect x="36" y="10" width="11" height="26" rx="1"/><rect x="28" y="14" width="8" height="22" opacity=".8"/><path d="M15 10l7.5-7 7.5 7H15zm19 0l7.5-7 7.5 7H34z"/><path d="M17 16h11v2H17zm19 0h11v2H36zm-19 7h11v2H17zm19 0h11v2H36z" fill="#fff7e6" opacity=".75"/><rect x="9" y="35" width="46" height="3" rx="1"/>'),
    henanmuseum: svgWrap('<path d="M8 35l10-20h28l10 20H8z"/><path d="M16 15l16-10 16 10H16z"/><rect x="24" y="21" width="16" height="14" fill="#fff7e6" opacity=".45"/><rect x="6" y="34" width="52" height="3.5" rx="1"/>'),
    ruyihu: svgWrap('<path d="M12 29q10-9 20 0t20 0" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="16" r="6" fill="#F7B500"/><path d="M6 34q7-3 14 0t14 0 14 0 10 0" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".65"/>'),
    financeisland: svgWrap('<ellipse cx="32" cy="24" rx="22" ry="9" fill="none" stroke="currentColor" stroke-width="3.2"/><rect x="20" y="14" width="7" height="14" rx="1"/><rect x="29" y="10" width="7" height="18" rx="1"/><rect x="38" y="15" width="7" height="13" rx="1"/><path d="M6 35h52" stroke="currentColor" stroke-width="2.5" opacity=".5"/>'),
    bigcorn: svgWrap('<path d="M23 36c0-15 3-28 9-33 6 5 9 18 9 33H23z"/><path d="M25 14h14M24 20h16M23 26h18M23 31h18" stroke="#fff7e6" stroke-width="1.6" opacity=".72"/><rect x="10" y="27" width="11" height="9" opacity=".45"/><rect x="43" y="25" width="11" height="11" opacity=".45"/><rect x="8" y="35" width="48" height="3" rx="1"/>')
  };

  /* ==================== ALL 40 ZHENGZHOU TILE SCENES ==================== */
  const TILE_SCENES = {
    0: {
      isCity: false, cityName: '起点·二七广场', emoji: '🚩', svg: LANDMARKS.erqi,
      spotName: '起点 · 二七广场出发',
      subtitle: '绕郑州环游一圈领大红包 +¥2,000（按倍率放大！）',
      kidTip: '每经过起点一次都能领零花钱奖励，开着倍率跑得更爽快！',
      voiceText: '欢迎来到郑州环游起点，二七广场到了！每次经过这里都能领取旅行零花钱哦！',
      theme: 'go', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#cffbe5,#fffaf0)'
    },
    1: {
      isCity: true, cityName: '德化街', svg: LANDMARKS.dehua,
      spotName: '德化百年步行街',
      subtitle: '郑州最热闹的老字号逛吃一条街！',
      kidTip: '德化街已经有上百年历史啦，老照片里大家都在这里买好吃的！',
      voiceText: '德化街到了！这是郑州最古老、最热闹的百年步行街，快来逛逛吧！',
      theme: 'folk', fx: 'lanterns', bg: 'linear-gradient(135deg,#f8dfca,#fff8ef)'
    },
    2: {
      isCity: false, cityName: '命运宝箱', emoji: '🎁',
      spotName: '命运宝箱 · 惊喜揭晓',
      subtitle: '快打开金闪闪的宝箱看看今天有什么奇遇！',
      kidTip: '可能抽到奖金、护盾或者直接去大站台哦！',
      voiceText: '命运宝箱到了！快看看会开出什么惊喜奖励吧！',
      theme: 'fate', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#fff0b3,#fffaf0)'
    },
    3: {
      isCity: true, cityName: '平等街', svg: LANDMARKS.pingdeng,
      spotName: '平等街 · 文艺老巷',
      subtitle: '青砖小院里藏着满满的老郑州故事！',
      kidTip: '平等街紧挨着二七广场，是拍照超好看的老城文艺街区！',
      voiceText: '平等街到了！青砖小院配咖啡香气，这里藏着老郑州的温暖故事！',
      theme: 'folk', fx: 'lanterns', bg: 'linear-gradient(135deg,#f5dac4,#fff7ee)'
    },
    4: {
      isCity: false, cityName: '城市建设税', emoji: '🧾',
      spotName: '城市建设税',
      subtitle: '大家一起凑钱把郑州修得更漂亮！',
      kidTip: '修地铁、建公园、装路灯都要靠大家一起出力哦！',
      voiceText: '城市建设税到了！交一点点税费，一起把郑州建得更美丽吧！',
      theme: 'tax', fx: 'none', bg: 'linear-gradient(135deg,#ffd9d9,#fff5f5)'
    },
    5: {
      isCity: false, cityName: '郑州站', emoji: '🚆',
      spotName: '郑州站 · 中原铁路心脏',
      subtitle: '百年老站连通全国，触发突袭或金库大劫案！',
      kidTip: '郑州站被称为“中国铁路心脏”，南北东西列车都在这里交汇！',
      voiceText: '郑州站到了！这里是中国铁路的心脏，快准备触发枢纽派对事件吧！',
      theme: 'station', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#dbe8ff,#f5f9ff)'
    },
    6: {
      isCity: true, cityName: '油化厂创意园', svg: LANDMARKS.youhuachang,
      spotName: '油化厂创意园',
      subtitle: '老肥皂厂变身彩色潮玩打卡乐园！',
      kidTip: '以前这里是做香皂的老工厂，红砖烟囱留下来变成了超酷的艺术区！',
      voiceText: '油化厂创意园到了！老工厂变身潮玩小街区，红砖房子超好拍！',
      theme: 'folk', fx: 'bamboo_petals', bg: 'linear-gradient(135deg,#ccf1ff,#f4fcff)'
    },
    7: {
      isCity: false, cityName: '机会时刻', emoji: '❓',
      spotName: '机会时刻 · 好运降临',
      subtitle: '翻开机会卡，看看是加速前进还是领分红！',
      kidTip: '每一步都充满惊喜，好运正在路上！',
      voiceText: '机会时刻到了！快翻开机会卡看看今天的好运气吧！',
      theme: 'chance', fx: 'lanterns', bg: 'linear-gradient(135deg,#ffe2d4,#fff8f4)'
    },
    8: {
      isCity: true, cityName: '健康路夜市', svg: LANDMARKS.jiankang,
      spotName: '健康路夜市 · 烟火美食',
      subtitle: '华灯初上，全郑州最香的夜宵小摊集结！',
      kidTip: '烤面筋、杏仁茶、冰粉应有尽有，小朋友最爱跟着爸妈逛夜市！',
      voiceText: '健康路夜市到了！香喷喷的烤面筋和杏仁茶，满街都是快乐的烟火气！',
      theme: 'folk', fx: 'lanterns', bg: 'linear-gradient(135deg,#d3f3ff,#f5fdff)'
    },
    9: {
      isCity: true, cityName: '花园路商圈', svg: LANDMARKS.huayuan,
      spotName: '花园路商圈 · 活力地标',
      subtitle: '琳琅满目的商场和超酷的潮玩手办店！',
      kidTip: '花园路是郑州超年轻的繁华商圈，周末全家都爱来逛！',
      voiceText: '花园路商圈到了！好多漂亮的大商场和好玩的潮玩店呢！',
      theme: 'cyber', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#cceeff,#f4fbff)'
    },
    10: {
      isCity: false, cityName: '喝碗胡辣汤', emoji: '🥣',
      spotName: '喝碗胡辣汤 · 需要休息一回合',
      subtitle: '热腾腾的胡辣汤配油条，先休息一回合充好电！',
      kidTip: '胡辣汤是郑州人早晨最爱的特色美食，喝完元气满满再出发！',
      voiceText: '喝碗胡辣汤站到了！需要休息一回合哦，先喝口热乎乎的胡辣汤充充电！',
      theme: 'jail', fx: 'lotus_mist', bg: 'linear-gradient(135deg,#ffe5c2,#fff8ee)'
    },
    11: {
      isCity: true, cityName: '管城古城墙', svg: LANDMARKS.guancheng,
      spotName: '管城古城墙 · 三千六百年',
      subtitle: '商朝留下的夯土城墙，默默守护郑州！',
      kidTip: '这道城墙已经三千六百多岁啦，比很多古镇都要老好多呢！',
      voiceText: '管城古城墙到了！哇，这道商朝留下的古城墙已经有三千六百多岁啦！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#ffd6ea,#fff5fa)'
    },
    12: {
      isCity: false, cityName: '郑州热力', emoji: '🔥',
      spotName: '郑州热力 · 暖冬能量站',
      subtitle: '冬天把暖气送到千家万户的超级管家！',
      kidTip: '拥有郑州热力和郑州水务两座市政设施，租金会大幅上涨哦！',
      voiceText: '郑州热力到了！冬天家里暖呼呼的，全靠它们送温暖呢！',
      theme: 'utility', fx: 'lanterns', bg: 'linear-gradient(135deg,#e3ebf2,#f7fafc)'
    },
    13: {
      isCity: true, cityName: '商都遗址博物院', svg: LANDMARKS.shangdu,
      spotName: '商都遗址博物院',
      subtitle: '穿越回三千多年前的古老商城！',
      kidTip: '里面能看到青铜大鼎和超多古代小贝壳货币，像寻宝一样有趣！',
      voiceText: '商都遗址博物院到了！快来穿越回三千多年前，看看古代的大青铜器吧！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#fcd9eb,#fff6fb)'
    },
    14: {
      isCity: true, cityName: '郑州博物馆新馆', svg: LANDMARKS.zzmuseum,
      spotName: '郑州博物馆新馆 · 嵩山之光',
      subtitle: '长得像金色大皇冠一样的现代超级博物馆！',
      kidTip: '外形灵感来自青铜方鼎，里面藏着超多会讲故事的河南宝贝！',
      voiceText: '郑州博物馆新馆到了！宏伟又现代的大展馆，藏着好多神奇的文物宝贝！',
      theme: 'imperial', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#fad3e7,#fff4fa)'
    },
    15: {
      isCity: false, cityName: '二七广场地铁站', emoji: '🚇',
      spotName: '二七广场地铁站',
      subtitle: '地下交通大换乘，出发触发突袭或金库大劫案！',
      kidTip: '地铁从市中心地底嗖地穿过，不堵车超方便！',
      voiceText: '二七广场地铁站到了！嘀嘀，快准备开启枢纽派对事件吧！',
      theme: 'station', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#d9e6fa,#f4f8ff)'
    },
    16: {
      isCity: true, cityName: '紫荆山公园', svg: LANDMARKS.zijingshan,
      spotName: '紫荆山公园 · 满园荷香',
      subtitle: '郑州人从小逛到大的快乐城市大公园！',
      kidTip: '春天看紫荆花、夏天赏大荷花，还有好多小朋友喜欢的游乐项目！',
      voiceText: '紫荆山公园到了！满园花香鸟叫，是郑州人从小逛到大的快乐公园！',
      theme: 'jiangnan', fx: 'lotus_mist', bg: 'linear-gradient(135deg,#ffe2be,#fff8ef)'
    },
    17: {
      isCity: false, cityName: '命运宝箱', emoji: '🎁',
      spotName: '命运宝箱 · 惊喜揭晓',
      subtitle: '神秘宝箱再次打开，会是护盾还是大红包？',
      kidTip: '护盾最多能存 3 面，用来保护你的高级地标！',
      voiceText: '命运宝箱到了！快看看今天能开出什么幸运礼物吧！',
      theme: 'fate', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#fff0b3,#fffaf0)'
    },
    18: {
      isCity: true, cityName: '黄河文化公园', svg: LANDMARKS.yellowriver,
      spotName: '黄河文化公园 · 母亲河畔',
      subtitle: '站在高坡上远望宽宽的金色大黄河！',
      kidTip: '黄河是中华民族的母亲河，波涛滚滚特别壮观！',
      voiceText: '黄河文化公园到了！快抬头远望宽宽的母亲河，真是太壮观啦！',
      theme: 'coastal', fx: 'ocean_waves', bg: 'linear-gradient(135deg,#ffe4b5,#fff8ec)'
    },
    19: {
      isCity: true, cityName: '炎黄二帝巨塑', svg: LANDMARKS.yanhuang,
      spotName: '炎黄二帝巨塑',
      subtitle: '高达一百零六米的山顶巨型雕像！',
      kidTip: '雕像高过三十层楼，远远就能看见炎帝和黄帝慈祥的脸庞！',
      voiceText: '炎黄二帝巨塑到了！一百多米高的山顶大雕像，站在下面可震撼啦！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#ffdcb0,#fff7eb)'
    },
    20: {
      isCity: false, cityName: 'CBD中心公园', emoji: '🌳',
      spotName: 'CBD中心公园 · 自由停',
      subtitle: '大草坪上野餐吹风，领取津贴 +¥500！',
      kidTip: '绿油油的大草坪适合放风筝，还可以远远看见大玉米大楼！',
      voiceText: 'CBD中心公园到了！歇歇脚看看大草坪，领取公园野餐津贴吧！',
      theme: 'park', fx: 'bamboo_petals', bg: 'linear-gradient(135deg,#cbf7e0,#f2fff8)'
    },
    21: {
      isCity: true, cityName: '郑州绿博园', svg: LANDMARKS.greenexpo,
      spotName: '郑州绿博园 · 四季花海',
      subtitle: '像大植物王国一样的绿色主题公园！',
      kidTip: '里面有来自全国各地的小特色园子，一步换一个风景！',
      voiceText: '郑州绿博园到了！到处都是鲜花和大草坪，像走进了森林童话！',
      theme: 'jiangnan', fx: 'bamboo_petals', bg: 'linear-gradient(135deg,#ffd8d8,#fff5f5)'
    },
    22: {
      isCity: false, cityName: '机会时刻', emoji: '❓',
      spotName: '机会时刻 · 好运降临',
      subtitle: '机会卡翻一翻，说不定能直达终点拿大奖！',
      kidTip: '勇敢前进，好运总是青睐爱探索的小旅人！',
      voiceText: '机会时刻到了！快看看机会卡给你准备了什么新惊喜！',
      theme: 'chance', fx: 'lanterns', bg: 'linear-gradient(135deg,#ffe2d4,#fff8f4)'
    },
    23: {
      isCity: true, cityName: '建业电影小镇', svg: LANDMARKS.filmtown,
      spotName: '建业电影小镇 · 穿越片场',
      subtitle: '像走进老电影街区一样的奇妙大乐园！',
      kidTip: '晚上灯光亮起来有好多精彩演出和巡游，超热闹！',
      voiceText: '建业电影小镇到了！复古小街配璀璨灯光，就像走进了热闹的大电影！',
      theme: 'folk', fx: 'lanterns', bg: 'linear-gradient(135deg,#ffd3d3,#fff4f4)'
    },
    24: {
      isCity: true, cityName: '只有河南·戏剧幻城', svg: LANDMARKS.onlyhenan,
      spotName: '只有河南 · 戏剧幻城',
      subtitle: '二十一个大剧场讲述河南五千年故事！',
      kidTip: '金色麦浪加上高高的夯土黄墙，里面像一座会讲故事的大迷宫！',
      voiceText: '只有河南戏剧幻城到了！二十一个大剧场，藏着数不尽的精彩故事！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#ffd8c4,#fff5ef)'
    },
    25: {
      isCity: false, cityName: '郑州东站', emoji: '🚄',
      spotName: '郑州东站 · 米字高铁枢纽',
      subtitle: '超现代超级高铁站，触发突袭或金库大劫案！',
      kidTip: '从郑州东站坐高铁，两三个小时就能飞奔到好多大城市！',
      voiceText: '郑州东站到了！米字形高铁枢纽真威风，快准备触发派对事件吧！',
      theme: 'station', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#dbe8ff,#f5f9ff)'
    },
    26: {
      isCity: true, cityName: '嵩阳书院', svg: LANDMARKS.songyang,
      spotName: '嵩阳书院 · 千年古树',
      subtitle: '古代大学霸们读书写字的大书院！',
      kidTip: '院子里有两棵四千五百岁的将军柏，粗得要好几个小朋友手拉手抱住！',
      voiceText: '嵩阳书院到了！院子里有四千多岁的古柏树，好多大文人都在这里读过书！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#fff0b3,#fffbee)'
    },
    27: {
      isCity: true, cityName: '中岳庙', svg: LANDMARKS.zhongyue,
      spotName: '中岳庙 · 嵩山古建筑群',
      subtitle: '红墙黄瓦层层叠叠的巍峨古庙宇！',
      kidTip: '这是五岳里规模超级大的古建筑群，大门前站着威风的铁人雕塑！',
      voiceText: '中岳庙到了！红墙金瓦层层叠叠，真是一座壮观的千年古建筑！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#ffefb3,#fffbee)'
    },
    28: {
      isCity: false, cityName: '郑州水务', emoji: '💧',
      spotName: '郑州水务 · 清泉守护站',
      subtitle: '让全城水龙头哗啦啦流清水的超级工程！',
      kidTip: '节约用水小卫士：刷牙洗脸记得关紧水龙头哦！',
      voiceText: '郑州水务到了！清澈的自来水全靠它们默默守护！',
      theme: 'utility', fx: 'ocean_waves', bg: 'linear-gradient(135deg,#d6eff7,#f3fbff)'
    },
    29: {
      isCity: true, cityName: '少林寺', svg: LANDMARKS.shaolin,
      spotName: '少林寺 · 天下功夫出少林',
      subtitle: '嵩山森林里的千年古刹与酷炫武术！',
      kidTip: '小朋友都知道少林功夫超厉害，旁边的塔林还站着两百多座古老小塔！',
      voiceText: '少林寺到了！嘿哈，天下功夫出少林，快来嵩山看帅气的少林武术吧！',
      theme: 'imperial', fx: 'bamboo_petals', bg: 'linear-gradient(135deg,#ffecb0,#fffbee)'
    },
    30: {
      isCity: false, cityName: '金水路早高峰', emoji: '🚦',
      spotName: '金水路早高峰 · 需要休息一回合',
      subtitle: '哎呀堵车啦！直接前往【喝碗胡辣汤】休息一回合！',
      kidTip: '早高峰车多慢行，先去喝碗热胡辣汤歇一会儿最舒服啦！',
      voiceText: '哎呀，遇上金水路早高峰堵车啦！先去喝碗胡辣汤休息一回合哦！',
      theme: 'jail', fx: 'none', bg: 'linear-gradient(135deg,#ffd6d6,#fff5f5)'
    },
    31: {
      isCity: true, cityName: '二七纪念塔', svg: LANDMARKS.erqi,
      spotName: '二七广场 · 二七纪念塔',
      subtitle: '两座连在一起的双胞胎六角小高塔！',
      kidTip: '郑州最知名的地标，整点还会敲响清脆的《东方红》钟声！',
      voiceText: '二七广场到了！二七纪念塔到了！两座像双胞胎一样的高塔可神气啦！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#c9f7e0,#f2fff8)'
    },
    32: {
      isCity: true, cityName: '河南博物院', svg: LANDMARKS.henanmuseum,
      spotName: '河南博物院 · 镇院国宝',
      subtitle: '藏着九千岁骨笛与莲鹤方壶的宝藏宫殿！',
      kidTip: '馆里能买到超火的考古盲盒，自己动手拿小刷子“挖文物”！',
      voiceText: '河南博物院到了！快来这里听听九千岁小骨笛的故事，还能挖考古盲盒哦！',
      theme: 'imperial', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#cff7e3,#f3fff9)'
    },
    33: {
      isCity: false, cityName: '命运宝箱', emoji: '🎁',
      spotName: '命运宝箱 · 惊喜揭晓',
      subtitle: '金色宝箱闪闪发光，快来翻开你的命运！',
      kidTip: '好运随时翻倍，记得留意自己有几面护盾哦！',
      voiceText: '命运宝箱到了！叮咚，快看看里面藏着什么宝贝！',
      theme: 'fate', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#fff0b3,#fffaf0)'
    },
    34: {
      isCity: true, cityName: '如意湖', svg: LANDMARKS.ruyihu,
      spotName: '如意湖 · 碧波倒影',
      subtitle: '像一把玉如意一样绕着郑东新区转圈！',
      kidTip: '晚上音乐喷泉配上大玉米灯光倒影，湖面漂亮得像画一样！',
      voiceText: '如意湖到了！从天上看湖水像一把玉如意，晚上的灯光倒影美极啦！',
      theme: 'jiangnan', fx: 'lotus_mist', bg: 'linear-gradient(135deg,#c6f5e0,#f1fff9)'
    },
    35: {
      isCity: false, cityName: '新郑国际机场', emoji: '✈️',
      spotName: '新郑国际机场',
      subtitle: '大飞机起飞啦，触发城市突袭或金库大劫案！',
      kidTip: '这里是中部超级繁忙的大机场，连接世界好多国家！',
      voiceText: '新郑国际机场到了！飞机呼呼起飞啦，快准备开启枢纽大事件吧！',
      theme: 'station', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#d8e7fc,#f4f8ff)'
    },
    36: {
      isCity: false, cityName: '机会时刻', emoji: '❓',
      spotName: '机会时刻 · 好运降临',
      subtitle: '马上就到大玉米和金融岛了，翻张机会卡冲刺！',
      kidTip: '加油！终极皇冠地标就在前面！',
      voiceText: '机会时刻到了！离大玉米不远啦，快翻开机会卡加速冲刺吧！',
      theme: 'chance', fx: 'lanterns', bg: 'linear-gradient(135deg,#ffe2d4,#fff8f4)'
    },
    37: {
      isCity: true, cityName: '龙湖金融岛', svg: LANDMARKS.financeisland,
      spotName: '龙湖金融岛 · 摩登湖心',
      subtitle: '被碧蓝湖水包围的圆环摩天大楼群！',
      kidTip: '整座小岛长得像一个大甜甜圈，里面全是闪闪发光的现代大楼！',
      voiceText: '龙湖金融岛到了！一座圆圆的湖心岛，上面建满了闪亮的新地标！',
      theme: 'cyber', fx: 'neon_skyline', bg: 'linear-gradient(135deg,#cce0ff,#f2f7ff)'
    },
    38: {
      isCity: false, cityName: '都市附加税', emoji: '💎',
      spotName: '都市附加税',
      subtitle: '守护绿水青山与都市灯光秀的小小税费！',
      kidTip: '合理规划零花钱，保持现金充裕才能升级更多地标哦！',
      voiceText: '都市附加税到了！交一点点税费，一起守护美丽的郑东新区吧！',
      theme: 'tax', fx: 'none', bg: 'linear-gradient(135deg,#ffd9d9,#fff5f5)'
    },
    39: {
      isCity: true, cityName: '大玉米·千玺广场', svg: LANDMARKS.bigcorn,
      spotName: '大玉米 · 千玺广场',
      subtitle: '两百八十米高、金灿灿的郑州最高王牌地标！',
      kidTip: '它本来叫千玺广场，因为长得太像一根金黄的大玉米，大家都叫它“大玉米”！',
      voiceText: '大玉米千玺广场到了！这是郑州最闪亮、最高的王牌地标，金灿灿的好像一根大玉米！',
      theme: 'cyber', fx: 'golden_leaves', bg: 'linear-gradient(135deg,#c9dcff,#f2f6ff)'
    }
  };

  function getTileLandmarkSvg(tileId) {
    const s = TILE_SCENES[tileId];
    return s && s.svg ? s.svg : '';
  }

  function getSceneForTile(tile, visitIndex) {
    if (!tile) return null;
    const s = TILE_SCENES[tile.id];
    if (!s) return null;
    return {
      isCity: Boolean(s.isCity),
      cityName: s.cityName,
      landmarkName: s.spotName,
      svg: s.svg || '',
      emoji: s.emoji || '📍',
      assetPath: tile.assetPath || '',
      spotName: s.spotName,
      subtitle: s.subtitle,
      kidTip: s.kidTip || '',
      voiceText: s.voiceText || `${s.cityName}到了！`,
      bg: s.bg || 'linear-gradient(135deg,#fff7e6,#ffffff)',
      fx: s.fx || 'none',
      soundKind: s.isCity ? 'city' : 'event',
      soundTheme: s.theme || 'go',
      soundLabel: THEME_LABELS[s.theme] || '郑州特色音效',
      spotNumber: 1,
      totalSpots: 1
    };
  }

  window.RichmanCityScenes = {
    TILE_SCENES,
    CITY_SCENES: TILE_SCENES,
    THEME_LABELS,
    getTileLandmarkSvg,
    getSceneForTile
  };
})();
