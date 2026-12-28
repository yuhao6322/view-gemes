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
        { name: '圣索菲亚教堂', subtitle: '洋葱圆顶与白鸽齐飞的异域风情', theme: 'snow', bg: 'linear-gradient(135deg,#dceeff,#f7fbff)' },
        { name: '冰雪大世界', subtitle: '琉璃冰灯照亮松花江畔冬夜', theme: 'snow', bg: 'linear-gradient(135deg,#cbe8ff,#eef8ff)' },
        { name: '中央大街', subtitle: '百年面包石路上的俄式建筑群', theme: 'snow', bg: 'linear-gradient(135deg,#f0e3cf,#fbf6ee)' },
        { name: '太阳岛风景区', subtitle: '银装雪雕与盛夏避暑林荫', theme: 'snow', bg: 'linear-gradient(135deg,#d8f0ec,#f4fcfb)' }
      ]
    },
    3: {
      cityName: '郑州', landmarkName: '二七纪念塔', icon: LANDMARKS.zhengzhou,
      spots: [
        { name: '二七纪念塔', subtitle: '双塔凌空，见证中原铁路风云', theme: 'imperial', bg: 'linear-gradient(135deg,#f5e4d4,#fff7ee)' },
        { name: '少林寺塔林', subtitle: '嵩山古刹苍松间的千年禅意', theme: 'imperial', bg: 'linear-gradient(135deg,#e9e2d2,#faf6ee)' },
        { name: '河南博物院', subtitle: '华夏礼乐，贾湖骨笛与莲鹤方壶', theme: 'imperial', bg: 'linear-gradient(135deg,#f2e5d0,#fdf8f0)' }
      ]
    },
    6: {
      cityName: '昆明', landmarkName: '石林奇峰', icon: LANDMARKS.kunming,
      spots: [
        { name: '石林风景区', subtitle: '喀斯特奇峰耸立，阿诗玛故乡', theme: 'folk', bg: 'linear-gradient(135deg,#d8efea,#f3fbf9)' },
        { name: '滇池海埂大坝', subtitle: '西山睡美人与漫天红嘴鸥', theme: 'coastal', bg: 'linear-gradient(135deg,#d6ecfb,#f3faff)' },
        { name: '斗南花市', subtitle: '亚洲最大鲜花交易的绚丽花海', theme: 'folk', bg: 'linear-gradient(135deg,#fce3eb,#fff5f8)' }
      ]
    },
    8: {
      cityName: '合肥', landmarkName: '清风阁', icon: LANDMARKS.hefei,
      spots: [
        { name: '包公园清风阁', subtitle: '碧水环绕，清风正气满江淮', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e1f0e8,#f5fbf7)' },
        { name: '三河古镇', subtitle: '小桥流水人家的徽派青砖街巷', theme: 'jiangnan', bg: 'linear-gradient(135deg,#dfe9ee,#f4f8fa)' },
        { name: '巢湖姥山岛', subtitle: '八百里巢湖波光与古塔倒影', theme: 'coastal', bg: 'linear-gradient(135deg,#d8eefb,#f4fbff)' }
      ]
    },
    9: {
      cityName: '大连', landmarkName: '星海大桥', icon: LANDMARKS.dalian,
      spots: [
        { name: '星海广场跨海大桥', subtitle: '海天一色，灯火映照黄海之滨', theme: 'coastal', bg: 'linear-gradient(135deg,#d5ebfc,#f2f9ff)' },
        { name: '滨海路木栈道', subtitle: '依山傍海的浪漫情侣徒步线', theme: 'coastal', bg: 'linear-gradient(135deg,#d6f0ee,#f3fbfa)' },
        { name: '渔人码头', subtitle: '彩色欧式小屋与摇曳渔船', theme: 'coastal', bg: 'linear-gradient(135deg,#f8ead8,#fff7ee)' }
      ]
    },
    11: {
      cityName: '珠海', landmarkName: '日月贝大剧院', icon: LANDMARKS.zhuhai,
      spots: [
        { name: '日月贝大剧院', subtitle: '立于碧海之上的双贝艺术殿堂', theme: 'coastal', bg: 'linear-gradient(135deg,#d9effb,#f5fbff)' },
        { name: '情侣路珠海渔女', subtitle: '南海海风轻拂的珍珠传说', theme: 'coastal', bg: 'linear-gradient(135deg,#e0f3f1,#f5fcfb)' },
        { name: '港珠澳大桥', subtitle: '卧波伶仃洋的超级跨海长虹', theme: 'cyber', bg: 'linear-gradient(135deg,#dfe7fb,#f5f8ff)' }
      ]
    },
    13: {
      cityName: '宁波', landmarkName: '天一阁', icon: LANDMARKS.ningbo,
      spots: [
        { name: '天一阁藏书楼', subtitle: '亚洲最古老私家藏书楼墨香悠远', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e6ece4,#f7faf6)' },
        { name: '老外滩三江口', subtitle: '甬江、姚江、奉化江交汇灯影', theme: 'coastal', bg: 'linear-gradient(135deg,#dfe9f5,#f4f8fc)' },
        { name: '东钱湖', subtitle: '太湖气魄、西子风韵的江南明珠', theme: 'jiangnan', bg: 'linear-gradient(135deg,#daf0ec,#f3fbfa)' }
      ]
    },
    14: {
      cityName: '厦门', landmarkName: '鼓浪屿日光岩', icon: LANDMARKS.xiamen,
      spots: [
        { name: '鼓浪屿琴声', subtitle: '海上花园，红瓦巷陌飘来钢琴曲', theme: 'coastal', bg: 'linear-gradient(135deg,#fce9de,#fff7f2)' },
        { name: '环岛路椰风', subtitle: '蓝色海岸线与金色沙滩单车行', theme: 'coastal', bg: 'linear-gradient(135deg,#d6effb,#f4fbff)' },
        { name: '曾厝垵渔村', subtitle: '文艺小店与闽南古厝烟火', theme: 'folk', bg: 'linear-gradient(135deg,#f8ead4,#fff8ee)' }
      ]
    },
    16: {
      cityName: '长沙', landmarkName: '岳麓山爱晚亭', icon: LANDMARKS.changsha,
      spots: [
        { name: '橘子洲头', subtitle: '湘江北去，独立寒秋的诗意长岛', theme: 'folk', bg: 'linear-gradient(135deg,#f9e5da,#fff7f2)' },
        { name: '岳麓山爱晚亭', subtitle: '停车坐爱枫林晚，霜叶红于二月花', theme: 'imperial', bg: 'linear-gradient(135deg,#f7dfd6,#fff5f1)' },
        { name: '太平老街', subtitle: '青石古巷里弥漫湘味人间烟火', theme: 'folk', bg: 'linear-gradient(135deg,#f6ead7,#fff8ee)' }
      ]
    },
    18: {
      cityName: '青岛', landmarkName: '栈桥回澜阁', icon: LANDMARKS.qingdao,
      spots: [
        { name: '栈桥回澜阁', subtitle: '长虹卧波，飞阁回澜听潮声', theme: 'coastal', bg: 'linear-gradient(135deg,#d8ecfa,#f4faff)' },
        { name: '五四广场五月风', subtitle: '海风里的红色旋风地标雕塑', theme: 'coastal', bg: 'linear-gradient(135deg,#fce5e2,#fff6f5)' },
        { name: '八大关红瓦绿树', subtitle: '万国建筑与梧桐落叶的童话街区', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e4efe3,#f6fbf5)' }
      ]
    },
    19: {
      cityName: '天津', landmarkName: '天津之眼', icon: LANDMARKS.tianjin,
      spots: [
        { name: '天津之眼摩天轮', subtitle: '海河之上，跨桥旋转的璀璨明珠', theme: 'cyber', bg: 'linear-gradient(135deg,#e1e8fc,#f5f7ff)' },
        { name: '五大道小洋楼', subtitle: '马蹄声声里的百年风云老街', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f3e8d8,#fcf7f0)' },
        { name: '古文化街', subtitle: '杨柳青年画与泥人张彩塑津韵', theme: 'folk', bg: 'linear-gradient(135deg,#f8e4d4,#fff6ef)' }
      ]
    },
    21: {
      cityName: '武汉', landmarkName: '黄鹤楼', icon: LANDMARKS.wuhan,
      spots: [
        { name: '黄鹤楼登高', subtitle: '昔人已乘黄鹤去，大江奔流天地间', theme: 'imperial', bg: 'linear-gradient(135deg,#f8e8d2,#fff8ef)' },
        { name: '东湖绿道', subtitle: '樱花掩映的百里湖光山水画卷', theme: 'jiangnan', bg: 'linear-gradient(135deg,#fae6ec,#fff6f9)' },
        { name: '武汉长江大桥', subtitle: '一桥飞架南北，天堑变通途', theme: 'folk', bg: 'linear-gradient(135deg,#ddeaf5,#f4f9fc)' }
      ]
    },
    23: {
      cityName: '重庆', landmarkName: '洪崖洞', icon: LANDMARKS.chongqing,
      spots: [
        { name: '洪崖洞夜景', subtitle: '千灯叠翠，嘉陵江畔的巴渝吊脚楼', theme: 'folk', bg: 'linear-gradient(135deg,#f9e1d2,#fff5ee)' },
        { name: '李子坝轻轨穿楼', subtitle: '魔幻 8D 山城的奇特立体交通', theme: 'cyber', bg: 'linear-gradient(135deg,#e2e7f9,#f5f7fe)' },
        { name: '长江索道', subtitle: '飞渡两江云雾之间的山城空中巴士', theme: 'folk', bg: 'linear-gradient(135deg,#e6ecee,#f6f9fa)' }
      ]
    },
    24: {
      cityName: '成都', landmarkName: '大熊猫', icon: LANDMARKS.chengdu,
      spots: [
        { name: '大熊猫繁育基地', subtitle: '竹林里悠哉啃笋的圆滚滚国宝', theme: 'folk', bg: 'linear-gradient(135deg,#dff0e0,#f4fbf4)' },
        { name: '宽窄巷子', subtitle: '青瓦盖碗茶里的天府慢时光', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f2e8da,#fcf7f0)' },
        { name: '武侯祠锦里', subtitle: '红墙竹影，灯笼映照三国古街', theme: 'imperial', bg: 'linear-gradient(135deg,#f7e1dc,#fff6f4)' }
      ]
    },
    26: {
      cityName: '苏州', landmarkName: '虎丘塔', icon: LANDMARKS.suzhou,
      spots: [
        { name: '拙政园水阁', subtitle: '一步一景，粉墙黛瓦映荷风', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e0efe6,#f4fbf7)' },
        { name: '虎丘斜塔', subtitle: '吴中第一名胜的千年古塔风姿', theme: 'jiangnan', bg: 'linear-gradient(135deg,#f1e8d6,#fcf8f0)' },
        { name: '平江路评弹', subtitle: '摇橹声与吴侬软语交织的水巷', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e1ecf2,#f4f9fc)' }
      ]
    },
    27: {
      cityName: '南京', landmarkName: '中山陵/夫子庙', icon: LANDMARKS.nanjing,
      spots: [
        { name: '夫子庙 · 秦淮画舫', subtitle: '十里秦淮灯影荡漾，江南文枢夜未央', theme: 'jiangnan', fx: 'lanterns', spotSvg: LANDMARKS.nanjingFuzimiao, bg: 'linear-gradient(135deg,#fce4cc,#fff7ec)' },
        { name: '中山陵 · 钟山苍翠', subtitle: '紫金山巅392级石阶，俯瞰六朝古都', theme: 'imperial', fx: 'golden_leaves', spotSvg: LANDMARKS.nanjingZhongshanling, bg: 'linear-gradient(135deg,#d6e7f7,#f2f7fc)' },
        { name: '玄武湖 · 台城烟柳', subtitle: '古城墙下荷风送爽，五洲碧波如镜', theme: 'jiangnan', fx: 'lotus_mist', spotSvg: LANDMARKS.nanjingXuanwuhu, bg: 'linear-gradient(135deg,#d7f1e7,#f3fcf8)' },
        { name: '明孝陵 · 神道石象', subtitle: '梧桐落金的百年神道，秋色满金陵', theme: 'imperial', fx: 'golden_leaves', spotSvg: LANDMARKS.nanjingMingxiaoling, bg: 'linear-gradient(135deg,#f6e2c2,#fff6e8)' }
      ]
    },
    29: {
      cityName: '西安', landmarkName: '大雁塔', icon: LANDMARKS.xian,
      spots: [
        { name: '大雁塔广场', subtitle: '玄奘译经之地，晨钟暮鼓长安城', theme: 'imperial', bg: 'linear-gradient(135deg,#f6e5ce,#fdf7ee)' },
        { name: '大唐不夜城', subtitle: '流光溢彩，梦回盛唐繁华街市', theme: 'imperial', bg: 'linear-gradient(135deg,#fbe2d4,#fff5ef)' },
        { name: '明城墙钟楼', subtitle: '青砖巍峨环绕十三朝古都中轴', theme: 'imperial', bg: 'linear-gradient(135deg,#ebe2d4,#faf6ef)' },
        { name: '秦始皇兵马俑', subtitle: '千军万马肃立地下两千年的奇迹', theme: 'imperial', bg: 'linear-gradient(135deg,#e8dfd1,#f8f4ed)' }
      ]
    },
    31: {
      cityName: '杭州', landmarkName: '雷峰塔', icon: LANDMARKS.hangzhou,
      spots: [
        { name: '西湖断桥残雪', subtitle: '欲把西湖比西子，淡妆浓抹总相宜', theme: 'jiangnan', bg: 'linear-gradient(135deg,#dff0f4,#f4fbfc)' },
        { name: '雷峰夕照', subtitle: '暮色金辉洒满南屏晚钟古塔', theme: 'jiangnan', bg: 'linear-gradient(135deg,#fae8d2,#fff8ef)' },
        { name: '灵隐古刹', subtitle: '飞来峰翠竹幽深，禅钟悠扬', theme: 'imperial', bg: 'linear-gradient(135deg,#e2eee2,#f5faf5)' }
      ]
    },
    32: {
      cityName: '广州', landmarkName: '广州塔', icon: LANDMARKS.guangzhou,
      spots: [
        { name: '广州塔小蛮腰', subtitle: '珠江畔流光旋转的云端地标', theme: 'cyber', bg: 'linear-gradient(135deg,#f7e0f0,#fdf4fa)' },
        { name: '珠江夜游', subtitle: '霓虹倒映江面，岭南风情画廊', theme: 'coastal', bg: 'linear-gradient(135deg,#dce6fb,#f3f6fe)' },
        { name: '陈家祠', subtitle: '三雕两塑精妙绝伦的岭南建筑明珠', theme: 'imperial', bg: 'linear-gradient(135deg,#f6e6d6,#fdf7f1)' }
      ]
    },
    34: {
      cityName: '深圳', landmarkName: '平安金融中心', icon: LANDMARKS.shenzhen,
      spots: [
        { name: '平安金融中心', subtitle: '云际观光层俯瞰湾区创新天际线', theme: 'cyber', bg: 'linear-gradient(135deg,#dbe8fc,#f3f8ff)' },
        { name: '深圳湾公园', subtitle: '跨海椰风与白鹭翩跹的滨海长廊', theme: 'coastal', bg: 'linear-gradient(135deg,#daf0f2,#f3fcfd)' },
        { name: '世界之窗', subtitle: '微缩奇观汇集全球风情之夜', theme: 'cyber', bg: 'linear-gradient(135deg,#eae2fc,#f8f5ff)' }
      ]
    },
    37: {
      cityName: '上海', landmarkName: '东方明珠塔', icon: LANDMARKS.shanghai,
      spots: [
        { name: '东方明珠电视塔', subtitle: '大小珠球凌空，浦江两岸流光璀璨', theme: 'cyber', bg: 'linear-gradient(135deg,#fae0eb,#fff5f9)' },
        { name: '外滩万国建筑群', subtitle: '百年石雕立面映照黄浦江风情', theme: 'jiangnan', bg: 'linear-gradient(135deg,#efe6d6,#fcf8f1)' },
        { name: '豫园九曲桥', subtitle: '飞檐亭阁与灯会映照老城厢雅韵', theme: 'jiangnan', bg: 'linear-gradient(135deg,#fae7d4,#fff7ee)' },
        { name: '陆家嘴天际线', subtitle: '摩天三件套直入云霄的现代都会', theme: 'cyber', bg: 'linear-gradient(135deg,#dbe6fc,#f3f7ff)' }
      ]
    },
    39: {
      cityName: '北京', landmarkName: '天坛祈年殿', icon: LANDMARKS.beijing,
      spots: [
        { name: '天坛祈年殿', subtitle: '三重鎏金宝顶，祈愿风调雨顺', theme: 'imperial', bg: 'linear-gradient(135deg,#dce6f7,#f3f6fc)' },
        { name: '故宫太和殿', subtitle: '红墙黄瓦，气势恢宏的紫禁之巅', theme: 'imperial', bg: 'linear-gradient(135deg,#fae2d6,#fff6f1)' },
        { name: '八达岭长城', subtitle: '巨龙蜿蜒崇山峻岭间的千年雄关', theme: 'imperial', bg: 'linear-gradient(135deg,#ece5d8,#faf7f2)' },
        { name: '颐和园昆明湖', subtitle: '十七孔桥落日金光与万寿山佛香阁', theme: 'jiangnan', bg: 'linear-gradient(135deg,#e2eef6,#f4f9fc)' }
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
        bg: spot.bg,
        fx: inferFx(spot, tile),
        soundKind: 'city',
        soundTheme: spot.theme,
        soundLabel: THEME_LABELS[spot.theme] || '城市特色氛围音',
        spotNumber: idx + 1,
        totalSpots: city.spots.length
      };
    }

    const specials = {
      go: { emoji: '🚩', spotName: '起点 · 出发领薪', subtitle: '欢庆环游一周，银行发放补贴 +¥2,000', bg: 'linear-gradient(135deg,#fff0d4,#fffaf0)', soundTheme: 'go', fx: 'golden_leaves' },
      station: { emoji: tile.icon || '🚄', spotName: tile.name, subtitle: '高速枢纽网络，集齐多座租金飙升', bg: 'linear-gradient(135deg,#e2eaf2,#f5f8fb)', soundTheme: 'station', fx: 'neon_skyline' },
      utility: { emoji: tile.icon || '⚡', spotName: tile.name, subtitle: '城市基础设施，按掷出点数收取服务费', bg: 'linear-gradient(135deg,#dff2f0,#f4fbfa)', soundTheme: 'utility', fx: 'ocean_waves' },
      park: { emoji: '🌳', spotName: '免费停车 · 林荫歇脚', subtitle: '停下歇息顺便领取公园津贴 +¥500', bg: 'linear-gradient(135deg,#e0f2e3,#f4fbf5)', soundTheme: 'park', fx: 'bamboo_petals' },
      tax: { emoji: tile.icon || '🧾', spotName: tile.name, subtitle: `履行城市义务，缴纳 ${tile.sub || '税费'}`, bg: 'linear-gradient(135deg,#fbe2e2,#fff5f5)', soundTheme: 'tax', fx: 'none' },
      jail: { emoji: '☕', spotName: '休息站 · 休整探监', subtitle: '暂缓脚步喝杯热茶，下回合暂停一次', bg: 'linear-gradient(135deg,#ede6dc,#f9f6f2)', soundTheme: 'jail', fx: 'lotus_mist' },
      goto_jail: { emoji: '🚧', spotName: '前往休息站', subtitle: '临时交通管制，直达休息站休整 1 回合', bg: 'linear-gradient(135deg,#f5e3d6,#fcf5ef)', soundTheme: 'jail', fx: 'none' },
      chance: { emoji: '❓', spotName: '机会卡 · 城市奇遇', subtitle: '意外惊喜还是小插曲？命运即刻揭晓', bg: 'linear-gradient(135deg,#fef0d6,#fffaf0)', soundTheme: 'chance', fx: 'lanterns' },
      fate: { emoji: '🎴', spotName: '命运卡 · 未知转折', subtitle: '翻开属于你的城市命运篇章', bg: 'linear-gradient(135deg,#ebe2fa,#f7f4fe)', soundTheme: 'fate', fx: 'neon_skyline' }
    };
    const s = specials[tile.type] || { emoji: tile.icon || '📍', spotName: tile.name, subtitle: tile.sub || '', bg: 'linear-gradient(135deg,#f4ece0,#fdf9f2)', soundTheme: 'go', fx: 'none' };
    return {
      isCity: false,
      cityName: tile.name,
      landmarkName: tile.name,
      svg: '',
      emoji: s.emoji,
      spotName: s.spotName,
      subtitle: s.subtitle,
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
