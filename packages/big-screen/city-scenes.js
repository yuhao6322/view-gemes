(function () {
  'use strict';

  const THEME_LABELS = {
    jiangnan: '江南丝竹 · 水乡清韵',
    imperial: '古都编钟 · 庄严钟鼓',
    snow: '北国风铃 · 冰雪教堂',
    coastal: '海滨浪声 · 悠扬琴音',
    cyber: '摩登天际 · 电子和弦',
    folk: '山城烟火 · 轻快民乐',
    go: '起点凯旋 · 领薪金币',
    station: '交通枢纽 · 站台广播铃',
    utility: '市政能源 · 清脆水电音',
    park: '免费停车 · 休闲微风',
    tax: '税费结算 · 扣款提示音',
    jail: '休息休整 · 舒缓提醒音',
    chance: '机会奇遇 · 魔法琶音',
    fate: '命运转折 · 神秘弦乐'
  };

  /* ==================== 22 LANDMARK ARCHITECTURAL SVGS ==================== */
  // Compact architectural silhouettes rendered both inside board tiles and large center postcard
  function svgWrap(inner, viewBox) {
    return `<svg viewBox="${viewBox || '0 0 64 40'}" xmlns="http://www.w3.org/2000/svg" fill="currentColor" aria-hidden="true">${inner}</svg>`;
  }

  const LANDMARKS = {
    // 哈尔滨 - 圣索菲亚教堂洋葱顶
    harbin: svgWrap('<path d="M12 36V21l6-5 6 5v15H12zm14 0V14c0-5 6-8 6-11 0 3 6 6 6 11v22H26zm14 0V21l6-5 6 5v15H40z"/><path d="M15 16c0-3 3-5 3-7 0 2 3 4 3 7h-6zm28 0c0-3 3-5 3-7 0 2 3 4 3 7h-6z" opacity=".85"/><rect x="8" y="35" width="48" height="3" rx="1"/>'),
    // 郑州 - 二七纪念塔双塔
    zhengzhou: svgWrap('<rect x="18" y="10" width="11" height="26" rx="1"/><rect x="35" y="10" width="11" height="26" rx="1"/><rect x="29" y="14" width="6" height="22" opacity=".75"/><path d="M16 10l7.5-7 7.5 7H16zm17 0l7.5-7 7.5 7H33z"/><path d="M18 16h11v2H18zm17 0h11v2H35zm-17 7h11v2H18zm17 0h11v2H35z" fill="#fffdf8" opacity=".6"/><rect x="10" y="35" width="44" height="3" rx="1"/>'),
    // 昆明 - 石林奇峰
    kunming: svgWrap('<path d="M8 36l6-22 5 6 4-16 6 12 4-8 6 14 5-12 6 18 6-6v14H8z"/><path d="M16 36l4-10 4 10H16zm16 0l5-14 5 14H32z" fill="#fffdf8" opacity=".25"/><rect x="6" y="35" width="52" height="3" rx="1"/>'),
    // 合肥 - 清风阁
    hefei: svgWrap('<path d="M14 36V26h36v10H14zm4-10l14-6 14 6H18zm4-6l10-6 10 6H22zm4-6l6-6 6 6H26zm5-10h2v4h-2z"/><rect x="28" y="29" width="8" height="7" fill="#fffdf8" opacity=".55"/><rect x="8" y="35" width="48" height="3" rx="1"/>'),
    // 大连 - 星海跨海大桥
    dalian: svgWrap('<rect x="16" y="8" width="3.5" height="28"/><rect x="44.5" y="8" width="3.5" height="28"/><path d="M4 27h56v3H4z"/><path d="M4 27C10 27 14 10 18 10s10 14 14 14 10-14 14-14 8 17 14 17" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M6 34q6-3 12 0t12 0 12 0 12 0 6 0" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".6"/>'),
    // 珠海 - 日月贝大剧院
    zhuhai: svgWrap('<path d="M14 34c-2-14 6-24 16-24 7 0 11 10 9 24H14z"/><path d="M35 34c0-10 4-17 11-17 6 0 9 7 7 17H35z" opacity=".82"/><path d="M22 34c1-10 5-16 8-16" fill="none" stroke="#fffdf8" stroke-width="1.6" opacity=".55"/><rect x="6" y="34" width="52" height="3.5" rx="1.5"/>'),
    // 宁波 - 天一阁
    ningbo: svgWrap('<path d="M12 36V22h40v14H12zm-4-14l24-10 24 10H8zm8-9l16-7 16 7H16z"/><rect x="20" y="25" width="6" height="6" fill="#fffdf8" opacity=".5"/><rect x="29" y="25" width="6" height="11" fill="#fffdf8" opacity=".55"/><rect x="38" y="25" width="6" height="6" fill="#fffdf8" opacity=".5"/><rect x="8" y="35" width="48" height="3" rx="1"/>'),
    // 厦门 - 鼓浪屿日光岩与椰树
    xiamen: svgWrap('<path d="M6 34c8-18 22-24 36-18 8 3 14 10 16 18H6z" opacity=".9"/><path d="M20 14c1-4 4-7 7-7 2 0 4 2 4 6H20z"/><path d="M47 34V18m0 0c-4-3-8-2-10 0m10 0c4-4 8-3 10 0m-10 0c-2-5-5-6-8-5m8 5c2-5 6-6 9-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4" y="34" width="56" height="3" rx="1"/>'),
    // 长沙 - 岳麓山爱晚亭
    changsha: svgWrap('<path d="M10 36c6-16 16-22 22-22s16 6 22 22H10z" opacity=".32"/><path d="M16 18l16-10 16 10H16z"/><path d="M20 18v16M44 18v16M27 18v16M37 18v16" stroke="currentColor" stroke-width="2.6"/><rect x="14" y="33" width="36" height="4" rx="1"/>'),
    // 青岛 - 栈桥回澜阁
    qingdao: svgWrap('<path d="M4 28h56v3.5H4z"/><path d="M20 28V20h24v8H20zm-3-8l15-7 15 7H17zm6-7l9-6 9 6H23z"/><path d="M12 31v4m12-4v4m16-4v4m12-4v4" stroke="currentColor" stroke-width="2.4"/><path d="M6 36q6-2.5 12 0t12 0 12 0 12 0 6 0" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".6"/>'),
    // 天津 - 天津之眼摩天轮
    tianjin: svgWrap('<circle cx="32" cy="18" r="13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/><path d="M32 5v26M19 18h26M23 9l18 18M41 9L23 27" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path d="M24 35l8-15 8 15" fill="none" stroke="currentColor" stroke-width="3"/><rect x="8" y="34" width="48" height="3.5" rx="1.5"/>'),
    // 武汉 - 黄鹤楼
    wuhan: svgWrap('<path d="M12 36v-6h40v6H12zm-3-6l23-5 23 5H9zm7-5v-5h32v5H16zm-4-5l20-5 20 5H12zm8-5v-4h24v4H20zm-3-4l15-7 15 7H17z"/><rect x="30.5" y="1" width="3" height="4"/><rect x="8" y="35" width="48" height="3" rx="1"/>'),
    // 重庆 - 洪崖洞吊脚楼
    chongqing: svgWrap('<rect x="8" y="25" width="48" height="11" rx="1"/><rect x="12" y="16" width="40" height="9" rx="1"/><rect x="18" y="9" width="28" height="7" rx="1"/><path d="M10 16l22-3 22 3H10zm6-7l16-5 16 5H16z"/><path d="M14 28h5v4h-5zm9 0h5v4h-5zm9 0h5v4h-5zm9 0h5v4h-5zm-22-9h4v3h-4zm8 0h4v3h-4zm8 0h4v3h-4z" fill="#fffdf8" opacity=".65"/><rect x="4" y="35" width="56" height="3" rx="1"/>'),
    // 成都 - 大熊猫与竹影
    chengdu: svgWrap('<circle cx="20" cy="14" r="6"/><circle cx="44" cy="14" r="6"/><circle cx="32" cy="24" r="13" fill="#fffdf8" stroke="currentColor" stroke-width="2.5"/><ellipse cx="26.5" cy="22" rx="4" ry="3.2" transform="rotate(-18 26.5 22)"/><ellipse cx="37.5" cy="22" rx="4" ry="3.2" transform="rotate(18 37.5 22)"/><circle cx="27" cy="22" r="1.4" fill="#fffdf8"/><circle cx="37" cy="22" r="1.4" fill="#fffdf8"/><ellipse cx="32" cy="28" rx="2.6" ry="1.8"/><path d="M8 36V12M56 36V12" stroke="currentColor" stroke-width="2.4" opacity=".45"/>'),
    // 苏州 - 虎丘塔与园林拱门
    suzhou: svgWrap('<path d="M25 36L28 8h8l3 28H25z"/><path d="M22 14h20v2H22zm-1 7h22v2H21zm-1 7h24v2H20z"/><path d="M10 36V22a6 6 0 0 1 12 0v14H10zm32 0V22a6 6 0 0 1 12 0v14H42z" opacity=".35"/><rect x="6" y="35" width="52" height="3" rx="1"/>'),
    // 南京 - 紫金山/中山陵牌坊与城墙
    nanjing: svgWrap('<path d="M6 36V24h6v-3h6v3h6v-3h8v3h8v-3h6v3h6v-3h6v15H6z" opacity=".32"/><rect x="14" y="14" width="36" height="22" rx="1"/><path d="M10 14l22-10 22 10H10z"/><rect x="20" y="21" width="6" height="15" fill="#fffdf8" opacity=".6"/><rect x="29" y="19" width="6" height="17" fill="#fffdf8" opacity=".7"/><rect x="38" y="21" width="6" height="15" fill="#fffdf8" opacity=".6"/><rect x="6" y="35" width="52" height="3" rx="1"/>'),
    // 西安 - 大雁塔
    xian: svgWrap('<path d="M16 36l4-26h24l4 26H16z"/><path d="M18 30h28v2H18zm1-6h26v2H19zm1-6h24v2H20zm1-6h22v2H21z" fill="#fffdf8" opacity=".55"/><path d="M21 10l11-7 11 7H21z"/><rect x="30.5" y="1" width="3" height="3"/><rect x="8" y="35" width="48" height="3" rx="1"/>'),
    // 杭州 - 雷峰塔与西湖断桥
    hangzhou: svgWrap('<path d="M22 31l4-22h12l4 22H22z"/><path d="M19 14h26l-2-3H21l-2 3zm-1 6h28l-2-3H20l-2 3zm-1 6h30l-2-3H19l-2 3z"/><path d="M4 35c10-6 18-6 28 0s18 6 28 0" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M29 9l3-6 3 6h-6z"/>'),
    // 广州 - 广州塔小蛮腰
    guangzhou: svgWrap('<path d="M24 36c4-9 4-15 0-24h16c-4 9-4 15 0 24H24z"/><rect x="30.8" y="2" width="2.4" height="10"/><ellipse cx="32" cy="12" rx="8" ry="2.2"/><path d="M25 18h14M26 24h12M25 30h14" stroke="#fffdf8" stroke-width="1.4" opacity=".6"/><rect x="14" y="35" width="36" height="3" rx="1"/>'),
    // 深圳 - 平安金融中心
    shenzhen: svgWrap('<path d="M26 36V12l6-10 6 10v24H26z"/><rect x="10" y="20" width="12" height="16" opacity=".65"/><rect x="42" y="16" width="12" height="20" opacity=".75"/><path d="M29 14h6v2h-6zm0 5h6v2h-6zm0 5h6v2h-6zm0 5h6v2h-6z" fill="#fffdf8" opacity=".55"/><rect x="6" y="35" width="52" height="3" rx="1"/>'),
    // 上海 - 东方明珠塔
    shanghai: svgWrap('<rect x="30.5" y="1" width="3" height="10"/><circle cx="32" cy="12" r="4.5"/><rect x="29.5" y="16" width="5" height="6"/><circle cx="32" cy="24" r="6.5"/><path d="M22 36l8-8m12 8l-8-8M32 30v6" stroke="currentColor" stroke-width="2.6"/><rect x="10" y="26" width="8" height="10" opacity=".45"/><rect x="46" y="22" width="8" height="14" opacity=".55"/><rect x="6" y="35" width="52" height="3" rx="1"/>'),
    // 南京 4 大景点各自专属 SVG 插画
    nanjingFuzimiao: svgWrap('<path d="M12 15h40l-3-5H15l-3 5zm4 0v10h4V15h-4zm14 0v10h4V15h-4zm14 0v10h4V15h-4z"/><rect x="10" y="9" width="44" height="2.5" rx="1"/><circle cx="15" cy="20" r="2.2" fill="#d94f3d"/><circle cx="49" cy="20" r="2.2" fill="#d94f3d"/><path d="M8 31h48l-4 5H12l-4-5z"/><path d="M18 31v-4h28v4H18z" opacity=".8"/><rect x="22" y="25" width="20" height="2.5" rx="1"/><path d="M4 37q8-2.5 16 0t16 0 16 0 8 0" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".6"/>'),
    nanjingZhongshanling: svgWrap('<path d="M22 10h20l-4-5H26l-4 5z"/><rect x="20" y="10" width="24" height="7" rx="1"/><rect x="24" y="12.5" width="4" height="4.5" fill="#fffdf8" opacity=".75"/><rect x="30" y="12.5" width="4" height="4.5" fill="#fffdf8" opacity=".75"/><rect x="36" y="12.5" width="4" height="4.5" fill="#fffdf8" opacity=".75"/><path d="M18 19h28v2H18zm-3 3h34v2.2H15zm-3 3.2h40v2.4H12zm-3 3.4h46v2.6H9zm-3 3.6h52v3H6z"/><path d="M10 18l-3 10h6l-3-10zm44 0l-3 10h6l-3-10z" opacity=".55"/>'),
    nanjingXuanwuhu: svgWrap('<path d="M4 22V14h5v3h5v-3h5v3h5v-3h5v3h6v-3h5v3h5v-3h5v3h5v-3h5v8H4z" opacity=".85"/><rect x="28" y="16" width="8" height="6" rx="3" fill="#fffdf8" opacity=".65"/><path d="M14 29c0-2 3-4 6-4s6 2 6 4H14zm26 1c0-2 3-4 6-4s6 2 6 4H40z" opacity=".45"/><path d="M20 26c0-2 1.8-4 3-4s3 2 3 4c-1.5 1-4.5 1-6 0z" fill="#e86f8c"/><path d="M4 33q7-2.5 14 0t14 0 14 0 14 0" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><path d="M6 37q7-2 14 0t14 0 14 0 10 0" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".45"/>'),
    nanjingMingxiaoling: svgWrap('<path d="M14 34v-8c0-5 4-9 9-9h12c5 0 9 4 9 9v8h-5v-7h-4v7h-12v-7h-4v7h-5z"/><path d="M39 18c4 0 8 2 9 7 1 3-2 6-5 6-2 0-3-1.5-2-3 1-1.5 2-2 1-3.5-.8-1.2-2-1.5-3-1.5v-5z"/><circle cx="38" cy="21" r="1.1" fill="#fffdf8"/><path d="M6 12c4-5 11-5 14 0-3 1-10 1-14 0zm38-1c4-5 11-5 14 0-3 1-10 1-14 0z" opacity=".42"/><rect x="4" y="34" width="56" height="3.5" rx="1.5"/>'),
    // 北京 - 天坛祈年殿
    beijing: svgWrap('<path d="M12 36v-6h40v6H12zm6-6v-5h28v5H18zm-6-5l20-6 20 6H12zm4-6l16-6 16 6H16zm5-6l11-7 11 7H21z"/><rect x="30.5" y="2" width="3" height="5"/><rect x="24" y="31" width="16" height="5" fill="#fffdf8" opacity=".45"/><rect x="6" y="35" width="52" height="3" rx="1"/>')
  };

  /* ==================== 22 CITIES WITH ROTATING SCENIC SPOTS ==================== */
  const CITY_SCENES = {
    1: {
      cityName: '哈尔滨', landmarkName: '圣索菲亚教堂', icon: LANDMARKS.harbin,
      spots: [
        { name: '圣索菲亚教堂', subtitle: '洋葱圆顶和白鸽齐飞的童话城堡', kidTip: '绿绿的大圆顶长得像一颗超级大洋葱，冬天雪落上去像奶油蛋糕！', voiceText: '哈尔滨到了！圣索菲亚教堂到了！这里有像洋葱一样圆鼓鼓的大屋顶，还有好多白鸽子哦！', theme: 'snow', bg: 'linear-gradient(135deg,#c9ebff,#f4fbff)' },
        { name: '冰雪大世界', subtitle: '五颜六色的真冰城堡乐园', kidTip: '这里的房子和滑梯全是用松花江里的真冰块搭起来的！', voiceText: '哈尔滨到了！冰雪大世界到了！夜里亮起五彩灯光，就像走进了冰雪童话王国！', theme: 'snow', bg: 'linear-gradient(135deg,#b8e4ff,#eef9ff)' },
        { name: '中央大街', subtitle: '踩着圆滚滚的面包石逛吃老街', kidTip: '脚下铺的石头一块块像小面包，在这里咬一口冰棍超酷！', voiceText: '哈尔滨到了！中央大街到了！脚下的石头一块一块像小面包，快来尝一根冰棍吧！', theme: 'snow', bg: 'linear-gradient(135deg,#ffecd2,#fff9ef)' },
        { name: '太阳岛风景区', subtitle: '看大雪人、吹江风的快乐小岛', kidTip: '冬天有比楼还高的大雪雕，夏天变成绿油油的大公园！', voiceText: '哈尔滨到了！太阳岛到了！冬天有超级大的雪雕城堡，夏天满岛都是绿树和花香！', theme: 'snow', bg: 'linear-gradient(135deg,#ccf4ec,#f2fffc)' }
      ]
    },
    3: {
      cityName: '郑州', landmarkName: '二七纪念塔', icon: LANDMARKS.zhengzhou,
      spots: [
        { name: '二七广场 · 二七纪念塔', subtitle: '两座连在一起的双胞胎小高塔，站在郑州最热闹的市中心', kidTip: '小朋友知道吗？这两座六角小塔合在一起，是为了纪念一百多年前的铁路工人叔叔！', voiceText: '郑州到了！二七广场到了！这里有两座像双胞胎一样的二七纪念塔，可神气啦！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffe2b8,#fff8eb)' },
        { name: '少林寺塔林', subtitle: '嵩山大森林里排排站的古塔群', kidTip: '少林功夫可厉害啦，好多小朋友都想来嵩山看小武僧练拳！', voiceText: '郑州到了！少林寺塔林到了！嵩山里藏着好多古老的小塔，还有帅气的少林功夫呢！', theme: 'imperial', bg: 'linear-gradient(135deg,#f4e4c1,#fff9ee)' },
        { name: '河南博物院', subtitle: '藏着九千岁骨笛的超级宝藏馆', kidTip: '馆里有一支用鹤的骨头做的笛子，距今九千年了还能吹出好听的音乐！', voiceText: '郑州到了！河南博物院到了！里面藏着好多会讲故事的古代宝贝和千年小骨笛！', theme: 'imperial', bg: 'linear-gradient(135deg,#fae0cb,#fff8f0)' }
      ]
    },
    6: {
      cityName: '昆明', landmarkName: '石林奇峰', icon: LANDMARKS.kunming,
      spots: [
        { name: '石林风景区', subtitle: '像大石头森林一样神奇的迷宫', kidTip: '大自然用雨水雕出了成千上万根高高的石柱子，像捉迷藏乐园！', voiceText: '昆明到了！石林到了！数不清的大石头柱子排成森林，像一座神奇的石头迷宫！', theme: 'folk', bg: 'linear-gradient(135deg,#c9f2e4,#f1fff9)' },
        { name: '滇池海埂大坝', subtitle: '每年冬天飞来一大群白胖红嘴鸥', kidTip: '昆明四季都像春天一样暖和，红嘴鸥最爱来这里晒太阳！', voiceText: '昆明到了！滇池大坝到了！好多红嘴巴的小海鸥在蓝天上飞呀飞，快挥挥手吧！', theme: 'coastal', bg: 'linear-gradient(135deg,#c5ebff,#f1faff)' },
        { name: '斗南花市', subtitle: '香喷喷、五颜六色的鲜花海洋', kidTip: '这里是亚洲最大的鲜花市场，一束花比冰淇淋还便宜！', voiceText: '昆明到了！斗南花市到了！哇，到处都是香喷喷、五彩缤纷的大花海！', theme: 'folk', bg: 'linear-gradient(135deg,#ffd6e7,#fff4f9)' }
      ]
    },
    8: {
      cityName: '合肥', landmarkName: '清风阁', icon: LANDMARKS.hefei,
      spots: [
        { name: '包公园清风阁', subtitle: '清澈小河边的包青天爷爷故里', kidTip: '包公爷爷特别公正勇敢，小朋友都要向他学习讲道理哦！', voiceText: '合肥到了！包公园清风阁到了！碧绿的小河边，藏着包青天爷爷的正义故事！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#d3f5de,#f4fff7)' },
        { name: '三河古镇', subtitle: '三条小河交汇的徽派小桥小镇', kidTip: '古镇的房子都是白墙黑瓦，走过小石桥就能听见哗啦啦的流水声！', voiceText: '合肥到了！三河古镇到了！白墙黑瓦还有弯弯的小石桥，像一幅水墨画！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#d6edf7,#f2faff)' },
        { name: '巢湖姥山岛', subtitle: '大湖正中间的一座绿色小山岛', kidTip: '坐上小游船去湖心岛，还能看见高高尖尖的文峰塔！', voiceText: '合肥到了！巢湖姥山岛到了！大湖像一面蓝宝石镜子，中间还浮着一座小绿岛呢！', theme: 'coastal', bg: 'linear-gradient(135deg,#cbeeff,#f2fbff)' }
      ]
    },
    9: {
      cityName: '大连', landmarkName: '星海大桥', icon: LANDMARKS.dalian,
      spots: [
        { name: '星海广场跨海大桥', subtitle: '弯弯的长桥飞架在蓝色大海上', kidTip: '晚上大桥亮起彩色灯带，倒映在海面上像一条发光的大龙！', voiceText: '大连到了！星海跨海大桥到了！海风吹呀吹，长长的大桥飞过大海真壮观！', theme: 'coastal', bg: 'linear-gradient(135deg,#c2e7ff,#eff9ff)' },
        { name: '滨海路木栈道', subtitle: '一边是大山一边是大海的观景路', kidTip: '沿着木头栈道散步，还能看到好多可爱的小贝壳和海鸥！', voiceText: '大连到了！滨海路木栈道到了！一边是青山一边是蓝海，深呼吸一口海风吧！', theme: 'coastal', bg: 'linear-gradient(135deg,#c5f2ec,#f2fffd)' },
        { name: '渔人码头', subtitle: '像乐高积木一样的彩色海边小屋', kidTip: '码头停满摇摇晃晃的小渔船，拍照像明信片一样漂亮！', voiceText: '大连到了！渔人码头到了！五颜六色的海边小房子排成一排，像玩具小镇一样！', theme: 'coastal', bg: 'linear-gradient(135deg,#ffe5c2,#fff8ed)' }
      ]
    },
    11: {
      cityName: '珠海', landmarkName: '日月贝大剧院', icon: LANDMARKS.zhuhai,
      spots: [
        { name: '日月贝大剧院', subtitle: '海面上两颗亮晶晶的大贝壳', kidTip: '这两座大建筑一大一小，长得像打开的珍珠贝壳，里面能看音乐会！', voiceText: '珠海到了！日月贝大剧院到了！海边立着两颗闪闪发光的大贝壳，可漂亮啦！', theme: 'coastal', bg: 'linear-gradient(135deg,#cceeff,#f4fbff)' },
        { name: '情侣路珠海渔女', subtitle: '举着大珍珠的温柔渔女雕像', kidTip: '传说渔女姐姐把大海里最亮的珍珠送给了善良的人们！', voiceText: '珠海到了！珠海渔女到了！她高高举着一颗亮晶晶的大珍珠，欢迎小朋友来做客！', theme: 'coastal', bg: 'linear-gradient(135deg,#d1f5ee,#f4fffd)' },
        { name: '港珠澳大桥', subtitle: '世界上超级长的跨海大彩虹', kidTip: '大桥有一段还钻到海底隧道里去，汽车能开在大海下面哦！', voiceText: '珠海到了！港珠澳大桥到了！超级长的大桥横跨大海，还能钻进海底隧道呢！', theme: 'cyber', bg: 'linear-gradient(135deg,#d6e4ff,#f3f7ff)' }
      ]
    },
    13: {
      cityName: '宁波', landmarkName: '天一阁', icon: LANDMARKS.ningbo,
      spots: [
        { name: '天一阁藏书楼', subtitle: '像故事宝库一样古老的图书馆', kidTip: '天一阁快五百岁啦，是全亚洲最古老的私人藏书楼！', voiceText: '宁波到了！天一阁到了！这是快五百岁的古老藏书楼，里面藏着好多好书哦！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#dcefd8,#f6fcf4)' },
        { name: '老外滩三江口', subtitle: '三条小江在这里手拉手汇合', kidTip: '甬江、姚江和奉化江在这里拥抱在一起，晚上霓虹倒影超美！', voiceText: '宁波到了！三江口老外滩到了！三条大江在这里手拉手汇合，灯火闪闪真好看！', theme: 'coastal', bg: 'linear-gradient(135deg,#d1e8ff,#f3f9ff)' },
        { name: '东钱湖', subtitle: '比西湖还要大的江南山水明珠', kidTip: '沿着湖边骑小自行车，风儿软绵绵的，还能看见小鱼游来游去！', voiceText: '宁波到了！东钱湖到了！湖水碧绿碧绿的，吹着小风看风景真是太舒服啦！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#cdf2ea,#f3fffc)' }
      ]
    },
    14: {
      cityName: '厦门', landmarkName: '鼓浪屿日光岩', icon: LANDMARKS.xiamen,
      spots: [
        { name: '鼓浪屿琴声', subtitle: '没有汽车只有钢琴声的海上花园', kidTip: '小岛上有很多钢琴博物馆，走在红瓦小巷里总能听见叮咚琴声！', voiceText: '厦门到了！鼓浪屿到了！这个海上的小花园不许开汽车，到处都是好听的钢琴声！', theme: 'coastal', bg: 'linear-gradient(135deg,#ffe2cf,#fff7f1)' },
        { name: '环岛路椰风', subtitle: '金黄沙滩和晃呀晃的大椰子树', kidTip: '戴上小遮阳帽挖沙子、捡贝壳，沿着大海骑车超开心！', voiceText: '厦门到了！环岛路到了！高高的椰子树迎着海风摇呀摇，快来踩踩软绵绵的沙滩吧！', theme: 'coastal', bg: 'linear-gradient(135deg,#c9eeff,#f3fbff)' },
        { name: '曾厝垵渔村', subtitle: '藏着好多好吃小甜点的文艺小村', kidTip: '闽南老屋顶上常有弯弯的燕子尾巴造型，可有趣啦！', voiceText: '厦门到了！曾厝垵到了！弯弯的小屋顶下面，藏着好多香喷喷的小吃和可爱小店！', theme: 'folk', bg: 'linear-gradient(135deg,#ffe8c2,#fff9ef)' }
      ]
    },
    16: {
      cityName: '长沙', landmarkName: '岳麓山爱晚亭', icon: LANDMARKS.changsha,
      spots: [
        { name: '橘子洲头', subtitle: '湘江正中间飘着橘子香的小长岛', kidTip: '岛上真的种了好多橘子树，秋天结满黄澄澄的小橘子！', voiceText: '长沙到了！橘子洲头到了！江心的小岛上种满橘子树，风景开阔又热闹！', theme: 'folk', bg: 'linear-gradient(135deg,#ffd9c7,#fff5f0)' },
        { name: '岳麓山爱晚亭', subtitle: '被红红枫叶包围的古风小亭子', kidTip: '大诗人杜牧写过“停车坐爱枫林晚”，就是夸红枫叶比花儿还红！', voiceText: '长沙到了！爱晚亭到了！秋天整座山的枫叶都变红啦，像一片暖暖的红色云朵！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffd1c9,#fff4f2)' },
        { name: '太平老街', subtitle: '热气腾腾、香气扑鼻的千年古巷', kidTip: '老街上能找到糖油粑粑和好多有趣的手工艺糖人！', voiceText: '长沙到了！太平老街到了！古香古色的小街里满是热闹烟火气，香得让人流口水！', theme: 'folk', bg: 'linear-gradient(135deg,#ffe5bd,#fff8ec)' }
      ]
    },
    18: {
      cityName: '青岛', landmarkName: '栈桥回澜阁', icon: LANDMARKS.qingdao,
      spots: [
        { name: '栈桥回澜阁', subtitle: '一直伸进大海里的长长观景桥', kidTip: '桥尽头有一座八角小阁楼，海浪打过来像在给它鼓掌！', voiceText: '青岛到了！栈桥回澜阁到了！长长的桥一直伸进蓝色大海，快去尽头看看小阁楼吧！', theme: 'coastal', bg: 'linear-gradient(135deg,#c9ebff,#f3faff)' },
        { name: '五四广场五月风', subtitle: '像红色旋风一样的超级大雕塑', kidTip: '高高的红色螺旋雕塑叫“五月的风”，在蓝天白云下特别醒目！', voiceText: '青岛到了！五四广场到了！广场中央立着好大一团火红火红的五月风雕塑！', theme: 'coastal', bg: 'linear-gradient(135deg,#ffd7d3,#fff5f4)' },
        { name: '八大关红瓦绿树', subtitle: '红屋顶配大绿树的童话别墅街', kidTip: '秋天梧桐树叶铺满小马路，踩上去咔嚓咔嚓可好玩了！', voiceText: '青岛到了！八大关到了！红彤彤的屋顶躲在绿树里，像走进了欧美童话绘本！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#d6f2d4,#f5fcf4)' }
      ]
    },
    19: {
      cityName: '天津', landmarkName: '天津之眼', icon: LANDMARKS.tianjin,
      spots: [
        { name: '天津之眼摩天轮', subtitle: '唯一建在大桥上的超级大摩天轮', kidTip: '坐一圈要二十八分钟，升到最高点能把整个海河风景全收进眼睛里！', voiceText: '天津到了！天津之眼摩天轮到了！大大的摩天轮建在桥上，转一圈就能看到整座城市！', theme: 'cyber', bg: 'linear-gradient(135deg,#d5e0ff,#f4f7ff)' },
        { name: '五大道小洋楼', subtitle: '坐着嘀嗒马车逛百年老洋房', kidTip: '好多小洋楼长得像小城堡，每栋楼的屋顶和窗户都不一样！', voiceText: '天津到了！五大道到了！一排排小洋楼像彩色的积木城堡，还能听见清脆的马蹄声！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f6e4c8,#fdf7ee)' },
        { name: '古文化街', subtitle: '看年画、捏小泥人的欢乐老街', kidTip: '杨柳青年画里的胖娃娃抱着大鲤鱼，可喜庆啦！', voiceText: '天津到了！古文化街到了！这里有喜庆的胖娃娃年画，还有栩栩如生的小泥人！', theme: 'folk', bg: 'linear-gradient(135deg,#ffdfb8,#fff6eb)' }
      ]
    },
    21: {
      cityName: '武汉', landmarkName: '黄鹤楼', icon: LANDMARKS.wuhan,
      spots: [
        { name: '黄鹤楼登高', subtitle: '金瓦飞檐、能看大长江的传奇名楼', kidTip: '古代好多大诗人都在这里写诗，站在楼顶能一眼望见滚滚长江！', voiceText: '武汉到了！黄鹤楼到了！金黄色的屋顶像翅膀一样飞扬，登上去能看大长江哦！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffe4b5,#fff8eb)' },
        { name: '东湖绿道', subtitle: '开满粉粉樱花的超级大湖乐园', kidTip: '东湖比西湖大好多倍，春天满湖边都是下樱花雨的浪漫画面！', voiceText: '武汉到了！东湖绿道到了！春天一阵风吹过，粉红色的樱花瓣像小雪花一样飘下来！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#ffd9e6,#fff5f9)' },
        { name: '武汉长江大桥', subtitle: '上下两层又能跑火车又能走汽车', kidTip: '这是新中国在长江上建的第一座大桥，像一条巨龙拉起两岸！', voiceText: '武汉到了！武汉长江大桥到了！上面跑汽车、下面跑火车，真是一座了不起的大桥！', theme: 'folk', bg: 'linear-gradient(135deg,#cde6ff,#f2f9ff)' }
      ]
    },
    23: {
      cityName: '重庆', landmarkName: '洪崖洞', icon: LANDMARKS.chongqing,
      spots: [
        { name: '洪崖洞夜景', subtitle: '一层叠一层亮着金灯的魔法小楼', kidTip: '从1楼坐电梯到11楼，走出来竟然还是一条热闹的大马路！', voiceText: '重庆到了！洪崖洞到了！层层叠叠的小楼亮起金色灯光，就像魔法电影里的城堡！', theme: 'folk', bg: 'linear-gradient(135deg,#ffdab8,#fff4ea)' },
        { name: '李子坝轻轨穿楼', subtitle: '呜——小火车竟然钻进居民楼肚子', kidTip: '重庆建在大山上，设计师特别聪明，让轻轨列车直接从楼中间穿过！', voiceText: '重庆到了！李子坝轻轨到了！太神奇啦，小火车竟然从大高楼的肚子里面钻过去！', theme: 'cyber', bg: 'linear-gradient(135deg,#d6e2ff,#f4f7ff)' },
        { name: '长江索道', subtitle: '挂在天空中飞越大江的大缆车', kidTip: '坐在索道车厢里，脚底下就是宽宽的长江和好多小游船！', voiceText: '重庆到了！长江索道到了！像坐着会飞的空中巴士，一溜烟飞过大大的长江！', theme: 'folk', bg: 'linear-gradient(135deg,#d9edf2,#f5fbfc)' }
      ]
    },
    24: {
      cityName: '成都', landmarkName: '大熊猫', icon: LANDMARKS.chengdu,
      spots: [
        { name: '大熊猫繁育基地', subtitle: '圆滚滚的国宝抱大竹子咔嚓咔嚓', kidTip: '大熊猫宝宝刚出生时只有一支小口红那么大，长大会变成毛绒胖球！', voiceText: '成都到了！大熊猫基地到了！快看，黑白圆滚滚的国宝大熊猫正在抱着嫩竹子打滚呢！', theme: 'folk', bg: 'linear-gradient(135deg,#cef0cc,#f3fcf2)' },
        { name: '宽窄巷子', subtitle: '喝盖碗茶、看川剧变脸的安逸巷子', kidTip: '川剧演员一甩手、一转脸，面具一秒钟就能变出红蓝黑好多种颜色！', voiceText: '成都到了！宽窄巷子到了！这里有好多可爱小纪念品，还能看超神奇的川剧变脸！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f5e4c8,#fdf7ee)' },
        { name: '武侯祠锦里', subtitle: '挂满红灯笼的三国故事古街', kidTip: '这里是诸葛亮爷爷的纪念地，红墙配上绿竹影特别上镜！', voiceText: '成都到了！锦里古街到了！红红的大灯笼高高挂，快来听诸葛亮爷爷的聪明故事吧！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffd7cf,#fff5f3)' }
      ]
    },
    26: {
      cityName: '苏州', landmarkName: '虎丘塔', icon: LANDMARKS.suzhou,
      spots: [
        { name: '拙政园水阁', subtitle: '像立体迷宫画一样精致的古典园林', kidTip: '园子里每走一步看到的风景都不一样，小窗户还能把风景框成画！', voiceText: '苏州到了！拙政园到了！小桥、荷花、弯弯的走廊，走一步就像翻开一幅漂亮的水彩画！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#ccf0dc,#f2fcf6)' },
        { name: '虎丘斜塔', subtitle: '歪着小脑袋站了一千年的古塔', kidTip: '虎丘塔和意大利比萨斜塔一样微微斜着，已经稳稳站了一千多年！', voiceText: '苏州到了！虎丘斜塔到了！这座一千多岁的古塔歪着小脑袋站着，真是个小奇迹！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f5e5c4,#fdf8ee)' },
        { name: '平江路评弹', subtitle: '坐摇橹小船听软软的江南小调', kidTip: '船夫爷爷一边摇桨一边唱吴侬软语，水面晃出一圈圈小波纹！', voiceText: '苏州到了！平江路到了！小河里慢慢晃着乌篷摇橹船，还能听见温柔的评弹歌声！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#cfe8f5,#f3faff)' }
      ]
    },
    27: {
      cityName: '南京', landmarkName: '中山陵/夫子庙', icon: LANDMARKS.nanjing,
      spots: [
        { name: '夫子庙 · 秦淮画舫', subtitle: '挂满红灯笼、能坐大画舫的秦淮河', kidTip: '晚上画舫船亮着金光在水上飘，还能去状元门许愿变学霸！', voiceText: '南京到了！夫子庙到了！夜晚的秦淮河挂满红灯笼，还能坐画舫船听故事哦！', theme: 'jiangnan', fx: 'lanterns', spotSvg: LANDMARKS.nanjingFuzimiao, bg: 'linear-gradient(135deg,#ffdcb2,#fff6e8)' },
        { name: '中山陵 · 钟山苍翠', subtitle: '藏在紫金山森林里的392级大台阶', kidTip: '从下往上看全是白花花的台阶，从上往下看全是平坦的广场，超神奇！', voiceText: '南京到了！中山陵到了！数一数一共有三百九十二级大台阶，像爬山一样好玩！', theme: 'imperial', fx: 'golden_leaves', spotSvg: LANDMARKS.nanjingZhongshanling, bg: 'linear-gradient(135deg,#c9e4ff,#f2f8ff)' },
        { name: '玄武湖 · 台城烟柳', subtitle: '古城墙下开满粉色荷花的镜子湖', kidTip: '可以坐可爱的小鸭子脚踏船在湖里玩，夏天还有大大的莲蓬！', voiceText: '南京到了！玄武湖到了！湖水像大镜子，夏天有粉嘟嘟的荷花开满湖面！', theme: 'jiangnan', fx: 'lotus_mist', spotSvg: LANDMARKS.nanjingXuanwuhu, bg: 'linear-gradient(135deg,#c8f4e2,#f2fff9)' },
        { name: '明孝陵 · 神道石象', subtitle: '金黄梧桐路两旁站着胖嘟嘟石头象', kidTip: '这些石象、石骆驼和石狮子已经六百多岁啦，是南京最老的“动物园”！', voiceText: '南京到了！明孝陵到了！神道两旁站着好多胖乎乎的石头大象和石头狮子呢！', theme: 'imperial', fx: 'golden_leaves', spotSvg: LANDMARKS.nanjingMingxiaoling, bg: 'linear-gradient(135deg,#ffe0a8,#fff7e6)' }
      ]
    },
    29: {
      cityName: '西安', landmarkName: '大雁塔', icon: LANDMARKS.xian,
      spots: [
        { name: '大雁塔广场', subtitle: '唐僧玄奘法师翻译经书的高高古塔', kidTip: '晚上塔前的音乐喷泉会跟着音乐跳舞，水柱喷得可高啦！', voiceText: '西安到了！大雁塔到了！这是西游记里玄奘法师住过的地方，广场还有会跳舞的喷泉！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffe3b8,#fff8eb)' },
        { name: '大唐不夜城', subtitle: '穿汉服、看灯会的盛唐游乐园', kidTip: '街道晚上亮如白天，还有摇来摇去不会倒的不倒翁小姐姐！', voiceText: '西安到了！大唐不夜城到了！满街灯光灿烂得像穿越回唐朝，快来找不倒翁小姐姐吧！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffd6c2,#fff4ee)' },
        { name: '明城墙钟楼', subtitle: '宽得可以骑自行车绕一圈的大城墙', kidTip: '西安古城墙有六百多岁啦，租一辆亲子自行车兜风超爽！', voiceText: '西安到了！明城墙到了！高高的城墙宽得能骑自行车，绕一圈能看完整座古都！', theme: 'imperial', bg: 'linear-gradient(135deg,#efe0c2,#fcf7ee)' },
        { name: '秦始皇兵马俑', subtitle: '两千年前威风凛凛的陶土大军', kidTip: '几千个兵马俑叔叔的表情、发型和动作全都不一样，没有两个长得完全相同！', voiceText: '西安到了！兵马俑到了！几千位威风的陶土小勇士排好队，每个人的表情都不一样哦！', theme: 'imperial', bg: 'linear-gradient(135deg,#ecdcc3,#faf5ec)' }
      ]
    },
    31: {
      cityName: '杭州', landmarkName: '雷峰塔', icon: LANDMARKS.hangzhou,
      spots: [
        { name: '西湖断桥残雪', subtitle: '白娘子故事发生过的美丽大西湖', kidTip: '湖面上有好多小鱼和荷叶，坐着小木船能看见远处的雷峰塔！', voiceText: '杭州到了！西湖断桥到了！湖水闪着亮光，这里藏着白娘子和小青的神奇传说！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#ccf0f7,#f3fdff)' },
        { name: '雷峰夕照', subtitle: '夕阳下闪闪发光的金色大宝塔', kidTip: '现在的新雷峰塔里还藏着电梯，不用爬楼梯也能登顶看西湖！', voiceText: '杭州到了！雷峰塔到了！傍晚太阳照在塔顶金灿灿的，坐电梯上去能俯瞰整个西湖！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#ffe2b8,#fff8ec)' },
        { name: '灵隐古刹', subtitle: '躲在竹林大山里的清凉祈福古寺', kidTip: '旁边飞来峰的石头上刻着好多笑眯眯的大佛像！', voiceText: '杭州到了！灵隐寺到了！竹林青翠、钟声叮当，旁边的山上还有笑眯眯的小石佛！', theme: 'imperial', bg: 'linear-gradient(135deg,#d6f0d4,#f4fcf4)' }
      ]
    },
    32: {
      cityName: '广州', landmarkName: '广州塔', icon: LANDMARKS.guangzhou,
      spots: [
        { name: '广州塔小蛮腰', subtitle: '会亮彩虹灯的细腰摩天高塔', kidTip: '塔顶有横着转的太空摩天轮，还有超刺激的跳楼机“极速云霄”！', voiceText: '广州到了！广州塔小蛮腰到了！晚上它会变出彩虹灯光，塔顶还有高空摩天轮！', theme: 'cyber', bg: 'linear-gradient(135deg,#fad2ef,#fff3fb)' },
        { name: '珠江夜游', subtitle: '坐发光大游船欣赏两岸彩色大桥', kidTip: '广州早茶超级好吃，有圆胖胖的虾饺、菠萝包和软糯叉烧包！', voiceText: '广州到了！珠江夜游到了！坐上闪亮亮的大游船，两岸高楼灯光像彩虹瀑布一样美！', theme: 'coastal', bg: 'linear-gradient(135deg,#d0e2ff,#f2f7ff)' },
        { name: '陈家祠', subtitle: '屋顶上站满彩色泥塑小人的宝藏院', kidTip: '仔细找找屋顶脊背上，有好多微缩的戏台、花朵和神话小人！', voiceText: '广州到了！陈家祠到了！快抬头看屋顶，上面雕刻了好多五颜六色的小人和花鸟！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffe0be,#fff7ee)' }
      ]
    },
    34: {
      cityName: '深圳', landmarkName: '平安金融中心', icon: LANDMARKS.shenzhen,
      spots: [
        { name: '平安金融中心', subtitle: '高得能摸到白云朵的超级摩天楼', kidTip: '它有近六百米高，坐超级快电梯一分钟左右就能飞到云端看风景！', voiceText: '深圳到了！平安金融中心到了！这栋大楼高得快摸到白云啦，坐电梯嗖一下就到顶楼！', theme: 'cyber', bg: 'linear-gradient(135deg,#cde4ff,#f2f8ff)' },
        { name: '深圳湾公园', subtitle: '看白鹭飞过海面的大草坪海岸', kidTip: '退潮时海边会露出湿地，好多小白鹭和黑脸琵鹭在捉小鱼！', voiceText: '深圳到了！深圳湾公园到了！大大的海边草坪上，好多白鹭鸟儿正展翅飞翔呢！', theme: 'coastal', bg: 'linear-gradient(135deg,#ccf4f4,#f2ffff)' },
        { name: '世界之窗', subtitle: '一天就能“逛完全世界”的奇趣乐园', kidTip: '能和迷你埃菲尔铁塔、金字塔还有荷兰大风车一起拍照！', voiceText: '深圳到了！世界之窗到了！一天之内就能看见埃菲尔铁塔和金字塔，像环游地球一样！', theme: 'cyber', bg: 'linear-gradient(135deg,#e3d6ff,#f7f3ff)' }
      ]
    },
    37: {
      cityName: '上海', landmarkName: '东方明珠塔', icon: LANDMARKS.shanghai,
      spots: [
        { name: '东方明珠电视塔', subtitle: '串着好多大大小小圆珠子的粉高塔', kidTip: '塔上有全透明的玻璃走廊，低头能看到脚下的黄浦江和小蚂蚁一样的汽车！', voiceText: '上海到了！东方明珠到了！粉嘟嘟的大珠子串成超级高塔，上面还有透明玻璃栈道呢！', theme: 'cyber', bg: 'linear-gradient(135deg,#ffd3e6,#fff4f9)' },
        { name: '外滩万国建筑群', subtitle: '黄浦江边排排站的百年欧洲城堡', kidTip: '海关大楼的大钟每天都会叮咚敲响《东方红》乐曲！', voiceText: '上海到了！外滩到了！黄浦江边一排排宏伟的百年大建筑，到了晚上金光闪闪！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f5e4c8,#fdf8ee)' },
        { name: '豫园九曲桥', subtitle: '弯了九个大弯的红灯笼赏鱼桥', kidTip: '九曲桥下面的池塘里游着好多胖嘟嘟的红鲤鱼，传说走弯桥能招好运！', voiceText: '上海到了！豫园九曲桥到了！弯弯曲曲的小桥下面，游着好多喜庆的胖红鲤鱼！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#ffe2b8,#fff7eb)' },
        { name: '陆家嘴天际线', subtitle: '长得像打蛋器、开瓶器和注射器的大楼', kidTip: '小朋友常给上海“三件套”起外号，抬头看高楼尖尖像要戳破蓝天！', voiceText: '上海到了！陆家嘴到了！三座超级高楼直插云霄，像未来的科幻大城市一样酷！', theme: 'cyber', bg: 'linear-gradient(135deg,#cfe0ff,#f2f6ff)' }
      ]
    },
    39: {
      cityName: '北京', landmarkName: '天坛祈年殿', icon: LANDMARKS.beijing,
      spots: [
        { name: '天坛祈年殿', subtitle: '戴着三层蓝琉璃帽子的圆形大殿', kidTip: '整座大殿没用一根铁钉子，全是聪明的古人叔叔用木头卡在一起的！', voiceText: '北京到了！天坛祈年殿到了！蓝色的圆屋顶闪着金光，它竟然没有用一根铁钉子哦！', theme: 'imperial', bg: 'linear-gradient(135deg,#cee0ff,#f3f7ff)' },
        { name: '故宫太和殿', subtitle: '红墙黄瓦、住过24位皇帝的大皇宫', kidTip: '听说故宫有九千多间屋子，每天住一间都要住上二十多年！', voiceText: '北京到了！故宫到了！大大的红墙配金黄屋顶，听说里面藏着好多可爱的小脊兽呢！', theme: 'imperial', bg: 'linear-gradient(135deg,#ffd6c2,#fff5f0)' },
        { name: '八达岭长城', subtitle: '像大巨龙一样趴在高山上的城墙', kidTip: '长城超级长，爬上去以后别忘了拍一张“不到长城非好汉”合影！', voiceText: '北京到了！长城到了！弯弯曲曲的长城像一条大巨龙，趴在高高的山脊上面真威风！', theme: 'imperial', bg: 'linear-gradient(135deg,#f1e1c4,#fbf6ed)' },
        { name: '颐和园昆明湖', subtitle: '有十七个桥洞金光闪闪的大皇花园', kidTip: '每到冬天太阳落山时，金色阳光正好钻进十七孔桥的每一个桥洞！', voiceText: '北京到了！颐和园到了！碧蓝的昆明湖上横着十七孔桥，晚上还会泛起金色光圈呢！', theme: 'jiangnan', bg: 'linear-gradient(135deg,#d2ecfc,#f3faff)' }
      ]
    }
  };

  function getTileLandmarkSvg(tileId) {
    const c = CITY_SCENES[tileId];
    return c ? c.icon : '';
  }

  function inferFx(spot, tile) {
    if (spot && spot.fx) return spot.fx;
    const n = (spot && spot.name) || '';
    if (/灯|夜市|不夜城|豫园|洪崖洞|锦里|老街|古文化街|夫子庙|曾厝垵/.test(n)) return 'lanterns';
    if (/雪|冰|索菲亚|太阳岛/.test(n)) return 'snowflakes';
    if (/湖|园|阁|桥|柳|古镇|平江路|东湖|西湖|东钱湖|三河/.test(n)) return 'lotus_mist';
    if (/海|湾|滩|屿|岛|码头|珠江|栈桥|渔女|滇池/.test(n)) return 'ocean_waves';
    if (/塔|中心|轻轨|大桥|之眼|天际线|世界之窗/.test(n)) return 'neon_skyline';
    if (/熊猫|竹|花|石林|橘子洲|索道|宽窄/.test(n)) return 'bamboo_petals';
    if (spot && spot.theme === 'imperial') return 'golden_leaves';
    if (spot && spot.theme === 'snow') return 'snowflakes';
    if (spot && spot.theme === 'coastal') return 'ocean_waves';
    if (spot && spot.theme === 'cyber') return 'neon_skyline';
    if (spot && spot.theme === 'jiangnan') return 'lotus_mist';
    if (spot && spot.theme === 'folk') return 'lanterns';
    if (tile && tile.type === 'park') return 'bamboo_petals';
    return 'golden_leaves';
  }

  function getSceneForTile(tile, visitIndex) {
    if (!tile) return null;
    const city = CITY_SCENES[tile.id];
    if (city) {
      const idx = Math.abs(Number(visitIndex) || 0) % city.spots.length;
      const spot = city.spots[idx];
      return {
        isCity: true,
        cityName: city.cityName,
        landmarkName: city.landmarkName,
        svg: spot.spotSvg || city.icon,
        emoji: '',
        spotName: spot.name,
        subtitle: spot.subtitle,
        kidTip: spot.kidTip || '',
        voiceText: spot.voiceText || `${city.cityName}到了！${spot.name}到了！${spot.subtitle}`,
        bg: spot.bg,
        fx: inferFx(spot, tile),
        soundKind: 'city',
        soundTheme: spot.theme,
        soundLabel: THEME_LABELS[spot.theme] || '城市特色氛围音',
        spotNumber: idx + 1,
        totalSpots: city.spots.length
      };
    }

    const stationDetails = {
      5: {
        spotName: '京沪高铁 · 沿线直达',
        subtitle: '呜呜呜～沿京沪线只能直达北京、天津、南京、苏州、上海！',
        kidTip: '京沪高铁是连接北京和上海的超级列车，只能开往地图上高亮的沿线5座城市哦！',
        voiceText: '京沪高铁到站啦！快选一座沿线城市出发吧：北京、天津、南京、苏州、上海！'
      },
      15: {
        spotName: '浦东机场 · 国内航线',
        subtitle: '飞机起飞啦～直达哈尔滨、厦门、青岛、成都、深圳、北京！',
        kidTip: '大飞机只能沿固定航线飞往这6座城市，系好安全带出发吧！',
        voiceText: '浦东机场到了！系好安全带，可以直飞哈尔滨、厦门、青岛、成都、深圳或北京！'
      },
      25: {
        spotName: '京广高铁 · 沿线直达',
        subtitle: '呜呜呜～沿京广线只能直达北京、郑州、武汉、长沙、广州、深圳！',
        kidTip: '京广高铁纵贯南北，带你一口气逛遍沿线6座大城市！',
        voiceText: '京广高铁到站啦！沿线可以直达北京、郑州、武汉、长沙、广州、深圳！'
      },
      35: {
        spotName: '大兴机场 · 国内航线',
        subtitle: '像金色大凤凰一样的机场，直飞昆明、大连、珠海、重庆、杭州、上海！',
        kidTip: '大兴机场屋顶金灿灿的，只能飞往地图高亮的6座航线城市哦！',
        voiceText: '大兴机场到了！出发飞往昆明、大连、珠海、重庆、杭州或上海吧！'
      }
    };

    const stCustom = tile.type === 'station' ? stationDetails[tile.id] : null;
    const specials = {
      go: { emoji: '🚩', spotName: '起点 · 出发领零花钱', subtitle: '环游一圈真棒！银行奖励 +¥2,000', kidTip: '每路过起点一次都能领大红包，继续加油环游全国吧！', voiceText: '耶！回到起点啦，奖励两千元旅行零花钱！', bg: 'linear-gradient(135deg,#fff0be,#fffbef)', soundTheme: 'go', fx: 'golden_leaves' },
      station: { emoji: tile.icon || '🚄', spotName: stCustom ? stCustom.spotName : tile.name, subtitle: stCustom ? stCustom.subtitle : '高速交通枢纽，只能直达沿线城市哦', kidTip: stCustom ? stCustom.kidTip : '买下交通枢纽后，别人来乘车还要给你付车票钱呢！', voiceText: stCustom ? stCustom.voiceText : `${tile.name}到了！`, bg: 'linear-gradient(135deg,#cde8ff,#f3faff)', soundTheme: 'station', fx: 'neon_skyline' },
      utility: { emoji: tile.icon || '⚡', spotName: tile.name, subtitle: '给城市送电送水的超级能量站', kidTip: '家里的电灯和水龙头全靠它们工作，要节约用水用电哦！', voiceText: `${tile.name}到了！感谢它们给我们带来光亮和清水！`, bg: 'linear-gradient(135deg,#ccf5ee,#f3fffd)', soundTheme: 'utility', fx: 'ocean_waves' },
      park: { emoji: '🌳', spotName: '免费停车 · 森林野餐', subtitle: '树荫下歇歇脚，领取公园津贴 +¥500', kidTip: '旅行累了就停下来吃点水果、听听小鸟唱歌吧！', voiceText: '免费停车公园到了！快在树荫下歇歇脚，领取五百元津贴！', bg: 'linear-gradient(135deg,#cef2cf,#f3fff4)', soundTheme: 'park', fx: 'bamboo_petals' },
      tax: { emoji: tile.icon || '🧾', spotName: tile.name, subtitle: `大家一起建设城市，缴纳 ${tile.sub || '税费'}`, kidTip: '交税就像大家凑钱修公园、建学校，让城市变得更漂亮！', voiceText: `${tile.name}到了，交一点小小税费，一起把城市建得更美吧！`, bg: 'linear-gradient(135deg,#ffd9d9,#fff4f4)', soundTheme: 'tax', fx: 'none' },
      jail: { emoji: '☕', spotName: '休息站 · 需要休息一回合', subtitle: '小歇一回合，喝杯热可可下回合再出发！', kidTip: '旅途劳累要注意休息，休息一回合充好电跑得更快哦！', voiceText: '休息站到了！需要休息一回合哦，先喝杯热可可充充电，下回合再出发！', bg: 'linear-gradient(135deg,#f7e8d4,#fffaf2)', soundTheme: 'jail', fx: 'lotus_mist' },
      goto_jail: { emoji: '🚧', spotName: '前往休息站 · 休息一回合', subtitle: '前方修路改道啦，直接前往休息站需要休息一回合！', kidTip: '安全第一！遇到交通管制就乖乖去休息站歇一回合哦！', voiceText: '哎呀，前往休息站！前方修路啦，需要休息一回合哦！', bg: 'linear-gradient(135deg,#ffe4cc,#fff8f0)', soundTheme: 'jail', fx: 'none' },
      chance: { emoji: '❓', spotName: '机会卡 · 神奇盲盒', subtitle: '快翻开看看是惊喜大礼包还是小挑战！', kidTip: '旅行里总有意想不到的惊喜，祝你抽中好运气！', voiceText: '哇！机会卡到了！快打开神奇盲盒看看今天有什么好运吧！', bg: 'linear-gradient(135deg,#ffebb3,#fffbef)', soundTheme: 'chance', fx: 'lanterns' },
      fate: { emoji: '🎴', spotName: '命运卡 · 神秘冒险', subtitle: '转一转命运风车，故事要发生啦！', kidTip: '不管是小惊喜还是小波折，都是好玩的冒险故事！', voiceText: '命运卡到了！快看看今天会遇到什么有趣的冒险吧！', bg: 'linear-gradient(135deg,#e4d4ff,#f8f4ff)', soundTheme: 'fate', fx: 'neon_skyline' }
    };
    const s = specials[tile.type] || { emoji: tile.icon || '📍', spotName: tile.name, subtitle: tile.sub || '', kidTip: '', voiceText: `${tile.name}到了！`, bg: 'linear-gradient(135deg,#f4ece0,#fdf9f2)', soundTheme: 'go', fx: 'none' };
    return {
      isCity: false,
      cityName: tile.name,
      landmarkName: tile.name,
      svg: '',
      emoji: s.emoji,
      spotName: s.spotName,
      subtitle: s.subtitle,
      kidTip: s.kidTip || '',
      voiceText: s.voiceText || `${tile.name}到了！`,
      bg: s.bg,
      fx: s.fx || 'none',
      soundKind: 'event',
      soundTheme: s.soundTheme,
      soundLabel: THEME_LABELS[s.soundTheme] || '场景提示音',
      spotNumber: 1,
      totalSpots: 1
    };
  }

  window.RichmanCityScenes = {
    CITY_SCENES,
    THEME_LABELS,
    getTileLandmarkSvg,
    getSceneForTile
  };
})();
