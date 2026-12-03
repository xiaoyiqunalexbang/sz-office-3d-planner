/* 深圳新办公室 3D 交互空间规划器 V5 定制精装与多配色引擎版
 * 核心升级：
 * 1. 完整保留 V4 1:1 实景建筑精装还原：11.55m × 6.95m × 4.90m 挑空双天池吊顶、21.4㎡ L形夹层与西北全挑空门厅
 * 2. 方案三深度定制：米白电动升降桌贴北墙面朝北坐（与员工3工位留0.89m宽距）+ 东侧15台三层屏墙 + 4×5=20座宽距沙龙 + 满屏零遮挡直播四大机位
 * 3. 多维度软装配色全面扩容：12种办公桌色、12种椅子/沙龙凳色、8种地毯色、8种屏幕显示色彩、10套一键整屋搭配
 * 4. 完整保留 V4 全部交互与状态机修复：增量持久化（V5 独立缓存键）、取景锁定、动态拖移平面、2D 标签避让
 */
(function () {
  'use strict';

  // ==================== 1. 真实物理尺寸（11550mm x 6950mm） ====================
  const ROOM_W = 11.55;        // X: -5.775 (西) ~ +5.775 (东落地窗)
  const ROOM_D = 6.95;         // Z: -3.475 (北墙) ~ +3.475 (南墙)
  const ROOM_H = 4.90;         // 中央回字双天池内凹挑空顶
  const CEIL_BORDER_Y = 4.55;  // 四周下挂边顶高度
  const WEST_X = -1.75;        // 西侧复式东沿，释放 7.525m 宽东大厅
  const MEZZ_Y = 2.68;         // 一层厨餐净高 2.35m + 0.33m 纯白厚楼板封边梁
  const MEZZ_Z_MIN = -1.75;    // 二层北界，释放西北门厅 Z: -3.475 ~ -1.75 全挑空

  // ==================== 2. 多维度软装配色系统（12桌 × 12椅 × 8毯 × 8屏 × 10套整屋，绝不改原房硬装与自有设备） ====================
  const DESK_COLORS = {
    charcoal:   { name: '哑光炭黑',   top: 0x252932, leg: 0x161920, rack: 0x1c2028 },
    walnut:     { name: '深胡桃木',   top: 0x5c3d28, leg: 0x1c1c20, rack: 0x252220 },
    ivory:      { name: '极简柔白',   top: 0xefede7, leg: 0xcbd0d8, rack: 0xd9dde4 },
    oak:        { name: '温润浅橡木', top: 0xc29b70, leg: 0x2a2d34, rack: 0x333740 },
    spacegray:  { name: '深空枪灰',   top: 0x47505e, leg: 0x20252e, rack: 0x2c323e },
    smokedoak:  { name: '烟熏黑橡',   top: 0x3d332c, leg: 0x181615, rack: 0x26211d },
    mistgray:   { name: '柔雾浅灰',   top: 0x9aa3b2, leg: 0x3e4552, rack: 0x525a68 },
    ashwood:    { name: '日式白蜡木', top: 0xd6c3a5, leg: 0xd8dde4, rack: 0xbec5cf },
    cherry:     { name: '樱桃木',     top: 0x8c4a32, leg: 0x1e2026, rack: 0x2a2624 },
    navywood:   { name: '哑光藏蓝',   top: 0x273852, leg: 0x161c26, rack: 0x1e293b },
    slateblack: { name: '岩板深灰',   top: 0x323842, leg: 0x161920, rack: 0x22262e },
    almond:     { name: '奶油杏',     top: 0xe3d5c3, leg: 0xc2b8aa, rack: 0xd0c6b8 }
  };

  const CHAIR_COLORS = {
    charcoal:  { name: '炭黑',       hex: 0x22262f },
    caramel:   { name: '焦糖马鞍棕', hex: 0xa65e32 },
    oatmeal:   { name: '燕麦米灰',   hex: 0xb8b0a4 },
    navy:      { name: '午夜藏蓝',   hex: 0x263b5e },
    olive:     { name: '复古橄榄绿', hex: 0x4d5d46 },
    mocha:     { name: '高级暖咖',   hex: 0x6b4e3d },
    silver:    { name: '极简浅云灰', hex: 0x9aa3b2 },
    burgundy:  { name: '勃艮第酒红', hex: 0x6e2c35 },
    hazeblue:  { name: '雾霾蓝',     hex: 0x5c7894 },
    pinegreen: { name: '墨松绿',     hex: 0x264438 },
    amber:     { name: '琥珀橙',     hex: 0xc96f2d },
    cream:     { name: '奶白色',     hex: 0xe8e2d7 }
  };

  const CARPET_COLORS = {
    slate:    { name: '深岩灰',           hex: 0x3b4250 },
    fog:      { name: '浅雾灰',           hex: 0xa8b0bc },
    sand:     { name: '暖沙米',           hex: 0xc6b9a6 },
    midnight: { name: '午夜藏蓝',         hex: 0x25324a },
    none:     { name: '无地毯(原房地砖)', hex: null },
    linen:    { name: '浅亚麻',           hex: 0xdcd3c4 },
    obsidian: { name: '墨石黑',           hex: 0x20242c },
    taupe:    { name: '暖棕灰',           hex: 0x7d7166 }
  };

  const SCREEN_THEMES = {
    cyan: {
      name: '冰蓝科技',
      bg: '#070c16', panel: '#0f172a', primary: '#38bdf8', secondary: '#818cf8',
      accent: '#22d3ee', text: '#e2e8f0', wbBg: '#0c1220', wbText: '#ffffff',
      wbAccent: '#38bdf8', glowHex: 0x38bdf8
    },
    green: {
      name: '矩阵极客绿',
      bg: '#050d08', panel: '#0a1c12', primary: '#22c55e', secondary: '#4ade80',
      accent: '#86efac', text: '#dcfce7', wbBg: '#07140d', wbText: '#ecfdf5',
      wbAccent: '#22c55e', glowHex: 0x22c55e
    },
    gold: {
      name: '黑金琥珀',
      bg: '#110d08', panel: '#1f170d', primary: '#f59e0b', secondary: '#fbbf24',
      accent: '#fb923c', text: '#fef3c7', wbBg: '#14100a', wbText: '#fffbeb',
      wbAccent: '#f59e0b', glowHex: 0xf59e0b
    },
    bw: {
      name: '黑白板书',
      bg: '#0d0e11', panel: '#181a20', primary: '#f8fafc', secondary: '#cbd5e1',
      accent: '#94a3b8', text: '#ffffff', wbBg: '#111215', wbText: '#ffffff',
      wbAccent: '#e2e8f0', glowHex: 0xe2e8f0
    },
    purple: {
      name: '霓虹紫电',
      bg: '#0c0718', panel: '#170f2e', primary: '#a855f7', secondary: '#38bdf8',
      accent: '#e879f9', text: '#f3e8ff', wbBg: '#110a22', wbText: '#faf5ff',
      wbAccent: '#c084fc', glowHex: 0xa855f7
    },
    aurora: {
      name: '极光青白',
      bg: '#061218', panel: '#0d222c', primary: '#2dd4bf', secondary: '#e0f2fe',
      accent: '#38bdf8', text: '#f0fdfa', wbBg: '#091820', wbText: '#ffffff',
      wbAccent: '#2dd4bf', glowHex: 0x2dd4bf
    },
    lava: {
      name: '熔岩橙金',
      bg: '#16090c', panel: '#261116', primary: '#fb7185', secondary: '#fb923c',
      accent: '#fbbf24', text: '#ffe4e6', wbBg: '#180a0e', wbText: '#fff1f2',
      wbAccent: '#fb7185', glowHex: 0xfb7185
    },
    rose: {
      name: '樱绯赛博',
      bg: '#150816', panel: '#251028', primary: '#f472b6', secondary: '#c084fc',
      accent: '#38bdf8', text: '#fce7f3', wbBg: '#170a1a', wbText: '#fdf2f8',
      wbAccent: '#f472b6', glowHex: 0xf472b6
    }
  };

  const PRESETS = {
    geek_bw:       { name: '极简黑白极客', desk: 'charcoal',  chair: 'charcoal',  carpet: 'slate',    scr: 'cyan' },
    walnut_gold:   { name: '胡桃黑金商务', desk: 'walnut',    chair: 'caramel',   carpet: 'sand',     scr: 'gold' },
    cream_pure:    { name: '奶油米白通透', desk: 'ivory',     chair: 'oatmeal',   carpet: 'fog',      scr: 'bw' },
    oak_salon:     { name: '暖木森系沙龙', desk: 'oak',       chair: 'olive',     carpet: 'sand',     scr: 'green' },
    navy_tech:     { name: '深蓝科技指挥', desk: 'spacegray', chair: 'navy',      carpet: 'midnight', scr: 'purple' },
    mocha_lux:     { name: '暖咖意式轻奢', desk: 'smokedoak', chair: 'mocha',     carpet: 'sand',     scr: 'gold' },
    apple_lab:     { name: '银白极客实验', desk: 'ivory',     chair: 'silver',    carpet: 'none',     scr: 'aurora' },
    nordic_ash:    { name: '北欧原木清风', desk: 'ashwood',   chair: 'hazeblue',  carpet: 'linen',    scr: 'cyan' },
    obsidian_red:  { name: '黑曜酒红私董', desk: 'charcoal',  chair: 'burgundy',  carpet: 'obsidian', scr: 'lava' },
    forest_walnut: { name: '复古胡桃墨绿', desk: 'walnut',    chair: 'pinegreen', carpet: 'taupe',    scr: 'gold' }
  };

  // ==================== 3. 四大场景模式 ====================
  const MODES = {
    office: {
      name: '日常办公',
      curtain: 0, deskH: 0.76,
      ambientMul: 1.0, sunMul: 1.15, spotMul: 0.65, screenMul: 0.88,
      showSalon: false, screenPosKey: 'default'
    },
    live: {
      name: '直播模式',
      curtain: 85, deskH: 0.78,
      ambientMul: 0.44, sunMul: 0.16, spotMul: 1.45, screenMul: 1.38,
      showSalon: false, screenPosKey: 'live'
    },
    salon: {
      name: '沙龙模式',
      curtain: 35, deskH: 0.92,
      ambientMul: 0.92, sunMul: 0.72, spotMul: 1.15, screenMul: 1.0,
      showSalon: true, screenPosKey: 'salon'
    },
    keynote: {
      name: '年度演讲',
      curtain: 100, deskH: 1.12,
      ambientMul: 0.38, sunMul: 0.08, spotMul: 1.65, screenMul: 1.30,
      showSalon: false, screenPosKey: 'keynote'
    }
  };

  // ==================== 4. 动态 Canvas 纹理（15台算力屏 + 深灰手写大屏） ====================
  const screenCanvases = [0, 1, 2].map(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 288;
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return { c, g: c.getContext('2d'), tex };
  });

  const wbCanvas = (() => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 576;
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return { c, g: c.getContext('2d'), tex };
  })();

  const PLAN_WB_COPY = {
    1: {
      title: '一人公司 × 北墙15台双层算力墙架构',
      sub: '北墙15台双层算力矩阵实时吞吐',
      boxes: [
        { t: '01 · 北墙算力墙', s: '双层15台无椅紧凑零遮挡' },
        { t: '02 · 东端演讲台', s: '6m超长纵深一键切换舞台' },
        { t: '03 · 15座沙龙厅', s: '中央全开放动线舒适流畅' }
      ]
    },
    2: {
      title: '一人公司 × 中央15台地插算力岛架构',
      sub: '中央15台双面算力岛直压3连地插',
      boxes: [
        { t: '01 · 3地插直供', s: '算力岛直压地面3连排铜插' },
        { t: '02 · 北墙独立区', s: '员工3工位安静专注互不扰' },
        { t: '03 · 南区沙龙厅', s: '南半区专属12座私密沙龙' }
      ]
    },
    3: {
      title: '一人公司 × 15台三层算力屏墙核心架构',
      sub: '东侧15台三层算力屏墙实时吞吐',
      boxes: [
        { t: '01 · 满屏直播间', s: '北墙主位 + 东北大屏 + 15机屏墙' },
        { t: '02 · 15台算力墙', s: '3层×5列无人值守全天候并行' },
        { t: '03 · 20座沙龙厅', s: '4排×5列宽距直面南大屏' }
      ]
    }
  };

  function redrawAllScreens(themeKey, planId = 3) {
    const st = SCREEN_THEMES[themeKey] || SCREEN_THEMES.cyan;
    const copy = PLAN_WB_COPY[planId] || PLAN_WB_COPY[3];

    screenCanvases.forEach((sc, variant) => {
      const g = sc.g;
      g.fillStyle = st.bg;
      g.fillRect(0, 0, 512, 288);
      g.fillStyle = st.panel;
      g.fillRect(0, 0, 512, 28);
      ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
        g.fillStyle = col;
        g.beginPath(); g.arc(16 + i * 16, 14, 4.5, 0, Math.PI * 2); g.fill();
      });
      g.fillStyle = st.text;
      g.font = 'bold 12px monospace';
      g.fillText(
        variant === 0 ? 'COMPUTE WALL · 15 NODES ONLINE'
          : variant === 1 ? 'AI AGENT TELEMETRY · LIVE'
          : 'MULTI-MODEL CLUSTER · RUNNING',
        70, 18
      );

      if (variant === 0) {
        const palette = [st.primary, st.secondary, st.accent, st.text];
        for (let i = 0; i < 14; i++) {
          const y = 44 + i * 17;
          g.fillStyle = 'rgba(255,255,255,0.22)';
          g.fillRect(14, y, 22, 8);
          const indent = (i % 4) * 18;
          g.fillStyle = palette[i % palette.length];
          g.fillRect(46 + indent, y, 72 + ((i * 53) % 155), 8);
          g.fillStyle = st.panel;
          g.fillRect(302, y, 188, 10);
          g.fillStyle = i % 2 === 0 ? st.primary : st.secondary;
          g.fillRect(302, y, 42 + ((i * 37) % 132), 10);
        }
      } else if (variant === 1) {
        g.fillStyle = st.primary;
        g.font = 'bold 34px sans-serif';
        g.fillText('76.8 亿', 22, 82);
        g.fillStyle = st.text;
        g.font = '14px sans-serif';
        g.fillText(copy.sub, 22, 104);
        for (let i = 0; i < 12; i++) {
          const bh = 38 + ((i * 29) % 116);
          g.fillStyle = i % 2 === 0 ? st.primary : st.secondary;
          g.fillRect(24 + i * 38, 260 - bh, 24, bh);
        }
      } else {
        for (let r = 0; r < 3; r++) {
          for (let k = 0; k < 5; k++) {
            const x = 14 + k * 98, y = 44 + r * 78;
            g.fillStyle = st.panel;
            g.strokeStyle = (r + k) % 2 === 0 ? st.primary : st.accent;
            g.lineWidth = 2;
            g.fillRect(x, y, 88, 64);
            g.strokeRect(x, y, 88, 64);
            g.fillStyle = st.text;
            g.font = 'bold 11px monospace';
            g.fillText('NODE-' + String(r * 5 + k + 1).padStart(2, '0'), x + 8, y + 22);
            g.fillStyle = st.primary;
            g.fillRect(x + 8, y + 36, 26 + ((r * 19 + k * 23) % 46), 10);
          }
        }
      }
      sc.tex.needsUpdate = true;
    });

    // 重绘深灰外壳手写大屏画面
    const wg = wbCanvas.g;
    wg.fillStyle = st.wbBg;
    wg.fillRect(0, 0, 1024, 576);
    wg.strokeStyle = 'rgba(255,255,255,0.06)';
    wg.lineWidth = 1;
    for (let x = 0; x < 1024; x += 48) { wg.beginPath(); wg.moveTo(x, 0); wg.lineTo(x, 576); wg.stroke(); }
    for (let y = 0; y < 576; y += 48) { wg.beginPath(); wg.moveTo(0, y); wg.lineTo(1024, y); wg.stroke(); }

    wg.fillStyle = st.wbText;
    wg.font = 'bold 42px "PingFang SC", sans-serif';
    wg.fillText(copy.title, 64, 96);
    wg.fillStyle = st.wbAccent;
    wg.fillRect(64, 118, 410, 5);

    const xs = [64, 382, 700];
    copy.boxes.forEach((b, idx) => {
      const bx = xs[idx], by = 175, bw = 260, bh = 145;
      wg.strokeStyle = idx === 1 ? st.wbAccent : 'rgba(255,255,255,0.55)';
      wg.lineWidth = 3;
      wg.strokeRect(bx, by, bw, bh);
      wg.fillStyle = st.wbText;
      wg.font = 'bold 26px "PingFang SC", sans-serif';
      wg.fillText(b.t, bx + 20, by + 56);
      wg.fillStyle = 'rgba(255,255,255,0.78)';
      wg.font = '19px "PingFang SC", sans-serif';
      wg.fillText(b.s, bx + 20, by + 104);
      if (idx < 2) {
        wg.strokeStyle = st.wbAccent;
        wg.lineWidth = 4;
        wg.beginPath(); wg.moveTo(bx + bw + 8, by + 72); wg.lineTo(bx + bw + 50, by + 72); wg.stroke();
      }
    });

    wg.strokeStyle = st.wbAccent;
    wg.lineWidth = 4;
    wg.beginPath();
    wg.moveTo(80, 480);
    wg.quadraticCurveTo(360, 445, 560, 390);
    wg.quadraticCurveTo(760, 355, 930, 368);
    wg.stroke();
    wg.fillStyle = st.wbAccent;
    wg.font = 'bold 24px "PingFang SC", sans-serif';
    wg.fillText('深灰外壳手写大屏 · 屏幕色彩主题：' + st.name, 64, 522);
    wbCanvas.tex.needsUpdate = true;
  }

  // ==================== 5. Three.js 场景与材质初始化 ====================
  const wrap = document.getElementById('canvas-wrap');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161b26);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(1.2, 8.8, 10.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  wrap.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.minDistance = 2.0;
  controls.maxDistance = 22.0;
  controls.target.set(0.6, 1.0, -0.1);
  controls.update();

  // 灯光系统
  const ambientLight = new THREE.AmbientLight(0xf8fafc, 0.50);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x52525b, 0.88);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e8, 1.18);
  sunLight.position.set(11, 8, 2.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  sunLight.shadow.camera.left = -8;
  sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 7;
  sunLight.shadow.camera.bottom = -7;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const spotMain = new THREE.SpotLight(0xfff0d6, 1.2, 16, Math.PI / 3.0, 0.55, 1.2);
  spotMain.position.set(1.2, 4.45, -0.5);
  spotMain.target.position.set(3.10, 0.85, -3.02);
  scene.add(spotMain, spotMain.target);

  const spotMatrix = new THREE.SpotLight(0x38bdf8, 0.78, 14, Math.PI / 2.5, 0.65, 1.2);
  spotMatrix.position.set(3.2, 4.45, 0.6);
  spotMatrix.target.position.set(5.02, 1.25, 0.85);
  scene.add(spotMatrix, spotMatrix.target);

  const spotStage = new THREE.SpotLight(0xfff1dc, 0.95, 14, Math.PI / 2.8, 0.6, 1.2);
  spotStage.position.set(1.65, 4.45, 1.4);
  spotStage.target.position.set(1.65, 1.2, 3.10);
  scene.add(spotStage, spotStage.target);

  // 原房硬装与自有设备锁定材质（按实景像素采样独立拆分，严禁混用棕色）
  const FIXED_MAT = {
    wallWhite:           new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.90, metalness: 0.0 }),
    wallSoft:            new THREE.MeshStandardMaterial({ color: 0xeaeae6, roughness: 0.86, metalness: 0.0 }),
    floorTile:           new THREE.MeshStandardMaterial({ color: 0xf1f3f4, roughness: 0.26, metalness: 0.05 }),
    cabinetCharcoal:     new THREE.MeshStandardMaterial({ color: 0x242527, roughness: 0.62, metalness: 0.08 }),
    cabinetShelf:        new THREE.MeshStandardMaterial({ color: 0x2f3134, roughness: 0.55, metalness: 0.10 }),
    smokedGlass:         new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.58 }),
    curtain:             new THREE.MeshStandardMaterial({ color: 0xd4d0c8, roughness: 0.92, side: THREE.DoubleSide }),
    curtainFold:         new THREE.MeshStandardMaterial({ color: 0xc8c3ba, roughness: 0.94, side: THREE.DoubleSide }),
    windowFrame:         new THREE.MeshStandardMaterial({ color: 0x454c50, roughness: 0.42, metalness: 0.58 }),
    glass:               new THREE.MeshStandardMaterial({ color: 0xd6e2df, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.18 }),
    barSlat:             new THREE.MeshStandardMaterial({ color: 0x6c665f, roughness: 0.68, metalness: 0.04 }),
    barGroove:           new THREE.MeshStandardMaterial({ color: 0x46423d, roughness: 0.72, metalness: 0.04 }),
    whiteMarble:         new THREE.MeshStandardMaterial({ color: 0xf3f2ef, roughness: 0.24, metalness: 0.02 }),
    kitchenBlackCeiling: new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.12, metalness: 0.45 }),
    kitchenCabinetBeige: new THREE.MeshStandardMaterial({ color: 0xb6a899, roughness: 0.58, metalness: 0.04 }),
    applianceBlack:      new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.15, metalness: 0.25 }),
    fridgeMetal:         new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: 0.35, metalness: 0.55 }),
    skirting:            new THREE.MeshStandardMaterial({ color: 0x191b1d, roughness: 0.42, metalness: 0.25 }),
    foyerSlatWall:       new THREE.MeshStandardMaterial({ color: 0x8e8678, roughness: 0.72, metalness: 0.02 }),
    foyerSlatGroove:     new THREE.MeshStandardMaterial({ color: 0x6b6458, roughness: 0.78, metalness: 0.02 }),
    foyerBlackGloss:     new THREE.MeshStandardMaterial({ color: 0x151618, roughness: 0.14, metalness: 0.25 }),
    entryDoor:           new THREE.MeshStandardMaterial({ color: 0x4f2c24, roughness: 0.36, metalness: 0.28 }),
    foyerShoeCabinet:    new THREE.MeshStandardMaterial({ color: 0x524c44, roughness: 0.62, metalness: 0.04 }),
    stairWood:           new THREE.MeshStandardMaterial({ color: 0x381f14, roughness: 0.28, metalness: 0.05 }),
    mezzWood:            new THREE.MeshStandardMaterial({ color: 0xa57b4c, roughness: 0.52, metalness: 0.03 }),
    frostedGlass:        new THREE.MeshStandardMaterial({ color: 0xe2e5e2, roughness: 0.55, transparent: true, opacity: 0.82 }),
    gold:                new THREE.MeshStandardMaterial({ color: 0xbca064, roughness: 0.32, metalness: 0.72 }),
    darkMetal:           new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.38, metalness: 0.68 }),
    steelSink:           new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.32, metalness: 0.72 }),
    sofa2F:              new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.86 }),
    table2F:             new THREE.MeshStandardMaterial({ color: 0x614e3d, roughness: 0.58 }),
    blanket:             new THREE.MeshStandardMaterial({ color: 0xe8d9c5, roughness: 0.92 }),
    pillow:              new THREE.MeshStandardMaterial({ color: 0xc97340, roughness: 0.85 }),
    outdoorStone:        new THREE.MeshStandardMaterial({ color: 0xd8dad6, roughness: 0.75 }),
    outdoorFacade:       new THREE.MeshStandardMaterial({ color: 0xdce0e4, roughness: 0.65 }),
    // 自有两件核心装备（永久锁定真实外观）
    bossDeskIvoryTop:    new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.52, metalness: 0.04 }),
    bossDeskIvoryLeg:    new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.45, metalness: 0.20 }),
    screenDarkGrayShell: new THREE.MeshStandardMaterial({ color: 0x3c414d, roughness: 0.42, metalness: 0.55 }),
    salonChairLeg:       new THREE.MeshStandardMaterial({ color: 0x272c35, roughness: 0.40, metalness: 0.65 })
  };

  // 可换色的新购办公桌材质（12色）
  const DESK_MAT = {
    top:  new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.top,  roughness: 0.56, metalness: 0.06 }),
    leg:  new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.leg,  roughness: 0.42, metalness: 0.58 }),
    rack: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.rack, roughness: 0.45, metalness: 0.52 })
  };

  // 可换色的椅子与沙龙凳材质（12色）
  const CHAIR_MAT = {
    seat: new THREE.MeshStandardMaterial({ color: CHAIR_COLORS.charcoal.hex, roughness: 0.72, metalness: 0.04 })
  };

  // 可换色的地毯材质（8色含无地毯）
  const CARPET_MAT = new THREE.MeshStandardMaterial({ color: CARPET_COLORS.slate.hex, roughness: 0.95 });

  // ==================== 6. 构建原房 1:1 真实建筑本体 ====================
  const archGroup = new THREE.Group();
  scene.add(archGroup);
  const cutawayWalls = [];
  let curtainLeftGroup = null;
  let curtainRightGroup = null;
  const WIN_Z_MIN = -1.95;
  const WIN_Z_MAX = 2.98;
  const WIN_LEN = WIN_Z_MAX - WIN_Z_MIN; // 4.93m

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function buildBarStool(parent, x, z) {
    const g = new THREE.Group();
    // 四条细黑金属腿 + 脚踏横撑
    [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(([lx, lz]) => {
      addBox(g, 0.022, 0.68, 0.022, lx, 0.34, lz, FIXED_MAT.applianceBlack, true, false);
    });
    addBox(g, 0.28, 0.018, 0.018, 0, 0.24, 0.14, FIXED_MAT.applianceBlack, false, false);
    addBox(g, 0.28, 0.018, 0.018, 0, 0.24, -0.14, FIXED_MAT.applianceBlack, false, false);
    addBox(g, 0.018, 0.018, 0.28, 0.14, 0.24, 0, FIXED_MAT.applianceBlack, false, false);
    addBox(g, 0.018, 0.018, 0.28, -0.14, 0.24, 0, FIXED_MAT.applianceBlack, false, false);
    // 纯黑软坐垫 + 低靠背（靠背在东侧 +X，人坐下朝西面向吧台）
    addBox(g, 0.35, 0.048, 0.35, 0, 0.70, 0, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(g, 0.04, 0.19, 0.35, 0.155, 0.81, 0, FIXED_MAT.cabinetCharcoal, true, false);
    g.position.set(x, 0, z);
    parent.add(g);
  }

  function buildArchitecture() {
    const t = 0.20;

    // 1) 一层原房纯浅亮灰大板瓷砖地面（无蓝灰 GridHelper）
    addBox(archGroup, ROOM_W, 0.14, ROOM_D, 0, -0.07, 0, FIXED_MAT.floorTile, false, true);

    // 2) 北墙、西墙、南墙 + 黑色踢脚线与墙顶 2.5cm 阴影黑线
    addBox(archGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, -ROOM_D / 2 - t / 2, FIXED_MAT.wallWhite, true, true);
    // 北墙大厅段踢脚线（门厅东折墙 X=-1.81 至东北展示柜西沿 X=+5.35）
    addBox(archGroup, 7.16, 0.08, 0.02, 1.77, 0.04, -ROOM_D / 2 + 0.01, FIXED_MAT.skirting, false, false);
    // 北墙顶部 2.5cm 极细黑阴影线
    addBox(archGroup, ROOM_W, 0.025, 0.02, 0, CEIL_BORDER_Y - 0.0125, -ROOM_D / 2 + 0.01, FIXED_MAT.skirting, false, false);

    // 西墙
    addBox(archGroup, t, ROOM_H, ROOM_D, -ROOM_W / 2 - t / 2, ROOM_H / 2, 0, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.02, 0.025, ROOM_D, -ROOM_W / 2 + 0.01, CEIL_BORDER_Y - 0.0125, 0, FIXED_MAT.skirting, false, false);

    // 南墙组（随剖切隐藏）+ 保留底部矮标线
    const southGroup = new THREE.Group();
    addBox(southGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, ROOM_D / 2 + t / 2, FIXED_MAT.wallWhite, false, true);
    addBox(southGroup, 6.95, 0.08, 0.02, 1.72, 0.04, ROOM_D / 2 - 0.01, FIXED_MAT.skirting, false, false);
    addBox(southGroup, ROOM_W, 0.025, 0.02, 0, CEIL_BORDER_Y - 0.0125, ROOM_D / 2 - 0.01, FIXED_MAT.skirting, false, false);
    archGroup.add(southGroup);
    cutawayWalls.push(southGroup);
    addBox(archGroup, ROOM_W + t * 2, 0.14, t, 0, 0.07, ROOM_D / 2 + t / 2, FIXED_MAT.wallSoft, false, true);

    // 3) 东北角通顶炭黑茶玻展示柜（X: +5.35 ~ +5.775, Z: -3.475 ~ -1.95, H = 4.55m）
    const neW = 0.425, neD = 1.525, neCx = 5.5625, neCz = -2.7125;
    // 上段封闭炭黑柜体 Y: 2.45 ~ 4.55
    addBox(archGroup, neW, 2.10, neD, neCx, 3.50, neCz, FIXED_MAT.cabinetCharcoal, true, true);
    // 下段 Y: 0 ~ 2.45 炭黑背板、侧板、底顶板（零棕木、零金层板）
    addBox(archGroup, 0.04, 2.45, neD, ROOM_W / 2 - 0.02, 1.225, neCz, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, neW, 2.45, 0.04, neCx, 1.225, -3.455, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, neW, 2.45, 0.04, neCx, 1.225, -1.97, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, neW, 0.06, neD, neCx, 0.03, neCz, FIXED_MAT.cabinetCharcoal, false, true);
    addBox(archGroup, neW, 0.04, neD, neCx, 2.43, neCz, FIXED_MAT.cabinetCharcoal, false, false);
    // 深灰细层板（0x2f3134）
    [0.52, 0.99, 1.46, 1.93].forEach(sy => {
      addBox(archGroup, neW - 0.06, 0.024, neD - 0.08, neCx + 0.01, sy, neCz, FIXED_MAT.cabinetShelf, false, false);
    });
    // 下段 3 扇黑框深烟灰茶玻门
    const doorD = (neD - 0.06) / 3;
    for (let i = 0; i < 3; i++) {
      const dz = -3.445 + doorD * (i + 0.5);
      addBox(archGroup, 0.016, 2.38, doorD - 0.024, 5.358, 1.22, dz, FIXED_MAT.smokedGlass, false, false);
      addBox(archGroup, 0.022, 2.42, 0.02, 5.352, 1.22, dz - doorD / 2 + 0.012, FIXED_MAT.applianceBlack, false, false);
      addBox(archGroup, 0.022, 2.42, 0.02, 5.352, 1.22, dz + doorD / 2 - 0.012, FIXED_MAT.applianceBlack, false, false);
      addBox(archGroup, 0.018, 0.24, 0.014, 5.342, 1.08, dz + (i === 2 ? -0.14 : 0.14), FIXED_MAT.darkMetal, false, false);
    }

    // 4) 东南角通高圆弧承重柱（X: +5.18 ~ +5.775, Z: +2.98 ~ +3.475, H = 4.55m）
    addBox(archGroup, 0.32, CEIL_BORDER_Y, 0.495, 5.615, CEIL_BORDER_Y / 2, 3.2275, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.595, CEIL_BORDER_Y, 0.22, 5.4775, CEIL_BORDER_Y / 2, 3.365, FIXED_MAT.wallWhite, true, true);
    const colArc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, CEIL_BORDER_Y, 24), FIXED_MAT.wallWhite);
    colArc.position.set(5.46, CEIL_BORDER_Y / 2, 3.26);
    colArc.castShadow = true;
    colArc.receiveShadow = true;
    archGroup.add(colArc);
    // 东南弧角踢脚线与顶部极细黑线
    const colSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.288, 0.288, 0.08, 24), FIXED_MAT.skirting);
    colSkirt.position.set(5.46, 0.04, 3.26);
    archGroup.add(colSkirt);
    const colTopShadow = new THREE.Mesh(new THREE.CylinderGeometry(0.288, 0.288, 0.025, 24), FIXED_MAT.skirting);
    colTopShadow.position.set(5.46, CEIL_BORDER_Y - 0.0125, 3.26);
    archGroup.add(colTopShadow);

    // 5) 东侧 3 大跨落地窗（Z: -1.95 ~ +2.98, 净宽 4.93m, 高 4.30m）+ 左右双开浅米灰布帘
    const winCz = (WIN_Z_MIN + WIN_Z_MAX) / 2; // +0.515
    const winGlassH = 4.30;
    const winGlassCy = 0.16 + winGlassH / 2; // 2.31
    addBox(archGroup, 0.04, winGlassH, WIN_LEN, ROOM_W / 2 + 0.02, winGlassCy, winCz, FIXED_MAT.glass, false, false);
    // 底部低窗槛 + Y = 3.28m 横梁 + 顶部横框 + 4 根深枪灰粗铝竖框（3大跨）
    addBox(archGroup, 0.16, 0.16, WIN_LEN + 0.08, ROOM_W / 2 + 0.04, 0.08, winCz, FIXED_MAT.windowFrame, false, false);
    addBox(archGroup, 0.12, 0.10, WIN_LEN + 0.04, ROOM_W / 2 + 0.04, 3.28, winCz, FIXED_MAT.windowFrame, false, false);
    addBox(archGroup, 0.14, 0.10, WIN_LEN + 0.08, ROOM_W / 2 + 0.04, 4.50, winCz, FIXED_MAT.windowFrame, false, false);
    for (let i = 0; i <= 3; i++) {
      const mz = WIN_Z_MIN + (WIN_LEN / 3) * i;
      addBox(archGroup, 0.12, CEIL_BORDER_Y, 0.085, ROOM_W / 2 + 0.04, CEIL_BORDER_Y / 2, mz, FIXED_MAT.windowFrame, false, false);
    }
    // 顶部暗藏窗帘盒
    addBox(archGroup, 0.22, 0.12, WIN_LEN + 0.10, ROOM_W / 2 - 0.12, CEIL_BORDER_Y - 0.06, winCz, FIXED_MAT.wallWhite, false, false);

    // 左右双开浅暖米灰布帘（curtainLeft 从北侧 Z=-1.95 展开，curtainRight 从南侧 Z=+2.98 展开）
    const curH = 4.44;
    curtainLeftGroup = new THREE.Group();
    curtainLeftGroup.position.set(ROOM_W / 2 - 0.12, curH / 2 + 0.04, WIN_Z_MIN);
    addBox(curtainLeftGroup, 0.035, curH, 1.0, 0, 0, 0.5, FIXED_MAT.curtain, false, true);
    for (let f = 0; f < 5; f++) {
      addBox(curtainLeftGroup, 0.055, curH, 0.08, -0.015, 0, 0.10 + f * 0.20, FIXED_MAT.curtainFold, false, false);
    }
    archGroup.add(curtainLeftGroup);

    curtainRightGroup = new THREE.Group();
    curtainRightGroup.position.set(ROOM_W / 2 - 0.12, curH / 2 + 0.04, WIN_Z_MAX);
    addBox(curtainRightGroup, 0.035, curH, 1.0, 0, 0, -0.5, FIXED_MAT.curtain, false, true);
    for (let f = 0; f < 5; f++) {
      addBox(curtainRightGroup, 0.055, curH, 0.08, -0.015, 0, -0.10 - f * 0.20, FIXED_MAT.curtainFold, false, false);
    }
    archGroup.add(curtainRightGroup);

    // 6) 窗外 2.2m 半室外浅灰石材连廊 + 现代写字楼立面 + 多层次嫩绿乔木
    addBox(archGroup, 2.20, 0.14, 8.6, ROOM_W / 2 + 1.12, -0.07, 0.4, FIXED_MAT.outdoorStone, false, true);
    addBox(archGroup, 0.08, 1.05, 8.6, ROOM_W / 2 + 2.18, 0.525, 0.4, FIXED_MAT.windowFrame, false, false);
    addBox(archGroup, 0.03, 0.90, 8.5, ROOM_W / 2 + 2.18, 0.50, 0.4, FIXED_MAT.glass, false, false);
    // 柔和天光背景与对面现代办公楼立面
    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 10),
      new THREE.MeshBasicMaterial({ color: 0xcbe0f2, side: THREE.DoubleSide })
    );
    skyPlane.rotation.y = -Math.PI / 2;
    skyPlane.position.set(ROOM_W / 2 + 7.2, 4.4, 0.5);
    archGroup.add(skyPlane);
    addBox(archGroup, 1.2, 10.0, 12.0, ROOM_W / 2 + 6.4, 4.8, 0.5, FIXED_MAT.outdoorFacade, false, false);
    for (let wy = 1.2; wy <= 7.8; wy += 1.65) {
      addBox(archGroup, 0.06, 0.95, 11.4, ROOM_W / 2 + 5.76, wy, 0.5, FIXED_MAT.windowFrame, false, false);
    }
    // 多层次嫩绿乔木
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4b3c, roughness: 0.9 });
    const leafDark = new THREE.MeshStandardMaterial({ color: 0x4f8a48, roughness: 0.88 });
    const leafLight = new THREE.MeshStandardMaterial({ color: 0x7ab85d, roughness: 0.86 });
    [
      { x: ROOM_W / 2 + 3.05, z: -1.45, h: 2.3, r: 1.05 },
      { x: ROOM_W / 2 + 3.45, z: 0.55,  h: 2.9, r: 1.25 },
      { x: ROOM_W / 2 + 2.95, z: 2.55,  h: 2.1, r: 0.95 }
    ].forEach((tr, idx) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, tr.h, 8), trunkMat);
      trunk.position.set(tr.x, tr.h / 2, tr.z);
      archGroup.add(trunk);
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(tr.r, 12, 10), leafDark);
      c1.position.set(tr.x, tr.h + 0.55, tr.z);
      archGroup.add(c1);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(tr.r * 0.72, 12, 10), leafLight);
      c2.position.set(tr.x - 0.35, tr.h + 0.95, tr.z + (idx % 2 === 0 ? 0.4 : -0.4));
      archGroup.add(c2);
    });

    // 7) 挑空双天池吊顶 + 黑色磁吸轨道灯 + 西侧双条形空调风口（全归入 cutawayWalls）
    const ceilGroup = new THREE.Group();
    // 顶部总封板 Y = ROOM_H = 4.90
    addBox(ceilGroup, ROOM_W, 0.14, ROOM_D, 0, ROOM_H + 0.07, 0, FIXED_MAT.wallWhite, false, false);
    // 四周下挂边顶（高度 Y: 4.55 ~ 4.90, 厚 0.35m）
    const dropH = ROOM_H - CEIL_BORDER_Y; // 0.35
    const dropCy = CEIL_BORDER_Y + dropH / 2; // 4.725
    // 西侧复式上方平顶 X: -5.775 ~ -1.75
    addBox(ceilGroup, 4.025, dropH, ROOM_D, -3.7625, dropCy, 0, FIXED_MAT.wallWhite, false, false);
    // 东大厅北/南/东下挂边顶 + 中央分隔梁形成双天池内凹挑空顶
    addBox(ceilGroup, 7.525, dropH, 0.85, 2.0125, dropCy, -3.05, FIXED_MAT.wallWhite, false, false);
    addBox(ceilGroup, 7.525, dropH, 0.85, 2.0125, dropCy, 3.05, FIXED_MAT.wallWhite, false, false);
    addBox(ceilGroup, 0.75, dropH, 5.25, 5.40, dropCy, 0, FIXED_MAT.wallWhite, false, false);
    addBox(ceilGroup, 0.55, dropH, 5.25, -1.475, dropCy, 0, FIXED_MAT.wallWhite, false, false);
    // 双天池中梁（将中央挑空分为南北或东西双天池）
    addBox(ceilGroup, 6.25, dropH, 0.42, 1.91, dropCy, 0, FIXED_MAT.wallWhite, false, false);

    // 双天池暗藏暖白洗顶灯槽
    const warmLed = new THREE.MeshBasicMaterial({ color: 0xfff5e4 });
    [-1.42, 1.42].forEach(cz => {
      addBox(ceilGroup, 5.85, 0.03, 0.04, 1.91, CEIL_BORDER_Y + 0.04, cz - 1.15, warmLed, false, false);
      addBox(ceilGroup, 5.85, 0.03, 0.04, 1.91, CEIL_BORDER_Y + 0.04, cz + 1.15, warmLed, false, false);
    });
    // 黑色磁吸轨道灯（沿中梁与两侧边顶）
    [-2.78, 0, 2.78].forEach(tz => {
      addBox(ceilGroup, 6.10, 0.035, 0.055, 1.95, CEIL_BORDER_Y - 0.015, tz, FIXED_MAT.applianceBlack, false, false);
      [-0.2, 1.9, 4.0].forEach(sx => {
        addBox(ceilGroup, 0.14, 0.06, 0.045, sx, CEIL_BORDER_Y - 0.05, tz, FIXED_MAT.darkMetal, false, false);
      });
    });
    // 西侧双条形黑色空调出风口
    addBox(ceilGroup, 0.04, 0.09, 1.90, -1.72, CEIL_BORDER_Y - 0.12, -0.85, FIXED_MAT.applianceBlack, false, false);
    addBox(ceilGroup, 0.04, 0.09, 1.90, -1.72, CEIL_BORDER_Y - 0.12, 1.35, FIXED_MAT.applianceBlack, false, false);

    archGroup.add(ceilGroup);
    cutawayWalls.push(ceilGroup);

    // 8) 二楼夹层 L 形楼板（精准 21.4㎡，避开楼梯井 + 释放西北门厅 Z: -3.475 ~ -1.75 全挑空）
    // 主板：X: -4.82 ~ -1.75 (w=3.07, cx=-3.285), Z: -1.75 ~ +3.475 (d=5.225, cz=+0.8625)
    // 西南板：X: -5.775 ~ -4.82 (w=0.955, cx=-5.30), Z: +1.35 ~ +3.475 (d=2.125, cz=+2.4125)
    // 8.1 下层 0.29m 纯白封边厚梁（Y: 2.35 ~ 2.64）+ 东侧 0.33m 整面纯白封边外立面（避开高柜南段零共面闪烁）
    addBox(archGroup, 3.05, 0.29, 5.225, -3.295, 2.495, 0.8625, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.025, 0.33, 3.75, -1.7625, 2.515, 0.125, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.955, 0.29, 2.125, -5.30, 2.495, 2.4125, FIXED_MAT.wallWhite, true, true);
    // 8.2 顶面暖橡木地板铺装（仅在 Y = 2.64 ~ 2.68，东沿内缩 2.5cm 避开白梁外立面）
    addBox(archGroup, 3.045, 0.04, 5.205, -3.2975, 2.66, 0.8625, FIXED_MAT.mezzWood, false, true);
    addBox(archGroup, 0.955, 0.04, 2.125, -5.30, 2.66, 2.4125, FIXED_MAT.mezzWood, false, true);
    // 8.3 底面镜面黑吊顶（Y = 2.345，覆盖厨房、吧台与夹层底面）
    addBox(archGroup, 3.05, 0.01, 5.205, -3.29, 2.345, 0.8625, FIXED_MAT.kitchenBlackCeiling, false, false);
    addBox(archGroup, 0.95, 0.01, 2.11, -5.30, 2.345, 2.4125, FIXED_MAT.kitchenBlackCeiling, false, false);

    // 8.4 二楼北封墙（悬空大白墙：X: -5.775 ~ -1.75, Z = -1.75, Y: 2.35 ~ 4.55；下方 X: -3.70 ~ -1.75 完全敞开无墙）
    addBox(archGroup, 4.025, 2.20, 0.14, -3.7625, 3.45, MEZZ_Z_MIN, FIXED_MAT.wallWhite, true, true);

    // 8.5 二楼东侧高雾度磨砂玻璃护栏（X = -1.77, Z: -1.75 ~ +2.00, Y: 2.68 ~ 3.73，仅四边黑框 + 3 块无缝磨砂玻璃，无中间粗立柱）
    const railD = 3.75;
    const railCz = 0.125;
    addBox(archGroup, 0.05, 0.04, railD, -1.77, MEZZ_Y + 1.03, railCz, FIXED_MAT.applianceBlack, true, false); // 顶黑扶手
    addBox(archGroup, 0.05, 0.04, railD, -1.77, MEZZ_Y + 0.02, railCz, FIXED_MAT.applianceBlack, false, false); // 底黑槽
    addBox(archGroup, 0.05, 1.05, 0.04, -1.77, MEZZ_Y + 0.525, -1.73, FIXED_MAT.applianceBlack, false, false); // 北端框
    addBox(archGroup, 0.05, 1.05, 0.04, -1.77, MEZZ_Y + 0.525, 1.98, FIXED_MAT.applianceBlack, false, false);  // 南端框
    const paneD = (railD - 0.10) / 3;
    for (let i = 0; i < 3; i++) {
      const pz = -1.70 + paneD * (i + 0.5);
      addBox(archGroup, 0.022, 0.97, paneD - 0.008, -1.77, MEZZ_Y + 0.525, pz, FIXED_MAT.frostedGlass, false, false);
    }

    // 8.6 楼梯井东边二层防坠矮墙/护栏（X = -4.82, Z: -1.75 ~ +1.35）
    addBox(archGroup, 0.06, 1.00, 3.10, -4.82, MEZZ_Y + 0.50, -0.20, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.075, 0.04, 3.12, -4.82, MEZZ_Y + 1.02, -0.20, FIXED_MAT.applianceBlack, false, false);

    // 9) 西北全挑空门厅实景还原（Z: -3.475 ~ -1.75，高 4.55m）
    // 9.1 北墙西段亚麻灰褐竖条护墙板（X: -5.775 ~ -1.81）
    addBox(archGroup, 3.965, CEIL_BORDER_Y, 0.04, -3.7925, CEIL_BORDER_Y / 2, -3.455, FIXED_MAT.foyerSlatWall, false, true);
    for (let sx = -5.65; sx <= -1.92; sx += 0.12) {
      if (sx > -4.16 && sx < -3.34) continue; // 正中留给纯黑亮面竖饰带
      addBox(archGroup, 0.025, CEIL_BORDER_Y, 0.02, sx, CEIL_BORDER_Y / 2, -3.43, FIXED_MAT.foyerSlatGroove, false, false);
    }
    // 9.2 东端折墙（X = -1.81, Z: -3.475 ~ -2.20, H = 4.55m，南端与二楼北封墙间留 0.45m 通高采光竖缝）
    addBox(archGroup, 0.12, CEIL_BORDER_Y, 1.275, -1.81, CEIL_BORDER_Y / 2, -2.8375, FIXED_MAT.foyerSlatWall, true, true);
    for (let sz = -3.40; sz <= -2.26; sz += 0.12) {
      addBox(archGroup, 0.135, CEIL_BORDER_Y, 0.024, -1.81, CEIL_BORDER_Y / 2, sz, FIXED_MAT.foyerSlatGroove, false, false);
    }
    // 9.3 门厅正中纯黑亮面竖饰带 + 黑色亮面悬空玄关长台
    addBox(archGroup, 0.76, CEIL_BORDER_Y, 0.045, -3.75, CEIL_BORDER_Y / 2, -3.435, FIXED_MAT.foyerBlackGloss, false, true);
    addBox(archGroup, 2.35, 0.24, 0.36, -3.75, 0.78, -3.26, FIXED_MAT.foyerBlackGloss, true, true);
    // 9.4 西墙入户子母防盗门（Z = -2.65, d = 1.35, h = 2.20）+ 门口灰白菱格地垫
    addBox(archGroup, 0.09, 2.26, 1.42, -ROOM_W / 2 + 0.03, 1.13, -2.65, FIXED_MAT.applianceBlack, false, false);
    addBox(archGroup, 0.07, 2.20, 1.35, -ROOM_W / 2 + 0.05, 1.10, -2.65, FIXED_MAT.entryDoor, true, true);
    addBox(archGroup, 0.03, 2.18, 0.015, -ROOM_W / 2 + 0.09, 1.10, -2.42, FIXED_MAT.applianceBlack, false, false); // 子母门中缝
    addBox(archGroup, 0.04, 0.26, 0.03, -ROOM_W / 2 + 0.10, 1.05, -2.35, FIXED_MAT.darkMetal, false, false);      // 门拉手
    // 灰白菱格地垫
    addBox(archGroup, 0.88, 0.012, 1.24, -5.22, 0.006, -2.65, FIXED_MAT.wallSoft, false, true);
    addBox(archGroup, 0.76, 0.014, 1.12, -5.22, 0.007, -2.65, FIXED_MAT.sofa2F, false, true);
    // 9.5 楼梯口东侧嵌入深灰双开鞋柜暗门（X: -4.78 ~ -3.85, Z = -1.75, H = 2.35m）
    addBox(archGroup, 0.93, 2.35, 0.16, -4.315, 1.175, MEZZ_Z_MIN, FIXED_MAT.foyerShoeCabinet, true, true);
    addBox(archGroup, 0.012, 2.33, 0.17, -4.315, 1.175, MEZZ_Z_MIN, FIXED_MAT.applianceBlack, false, false);

    // 10) 紧贴西墙直跑楼梯（X: -5.775 ~ -4.875, Z: -1.50 ~ +1.35, 13 级深红褐亮漆实木踏步）+ 东隔墙
    const stairSteps = 13;
    const stepH = MEZZ_Y / stairSteps;
    const stepD = 2.85 / stairSteps;
    for (let i = 0; i < stairSteps; i++) {
      const topY = (i + 1) * stepH;
      const sz = -1.50 + (i + 0.5) * stepD;
      // 白色实体楼梯结构踢面
      addBox(archGroup, 0.90, Math.max(0.16, topY - 0.035), stepD, -5.325, (topY - 0.035) / 2, sz, FIXED_MAT.wallWhite, true, true);
      // 深红褐实木亮漆踏面板
      addBox(archGroup, 0.90, 0.038, stepD + 0.025, -5.325, topY - 0.019, sz - 0.01, FIXED_MAT.stairWood, true, true);
    }
    // 楼梯东隔墙 X = -4.825, Z: -1.75 ~ +2.00, Y: 0 ~ 2.35
    addBox(archGroup, 0.10, 2.35, 3.75, -4.825, 1.175, 0.125, FIXED_MAT.wallWhite, true, true);

    // 11) 开放厨房（紧贴楼梯东隔墙 X: -4.77 ~ -4.05）
    // 嵌入式枪灰双门冰箱（北端 Z = -1.25）
    addBox(archGroup, 0.70, 2.08, 0.78, -4.40, 1.04, -1.25, FIXED_MAT.fridgeMetal, true, true);
    addBox(archGroup, 0.015, 2.06, 0.016, -4.045, 1.04, -1.25, FIXED_MAT.applianceBlack, false, false);
    addBox(archGroup, 0.02, 0.55, 0.02, -4.035, 1.15, -1.31, FIXED_MAT.applianceBlack, false, false);
    addBox(archGroup, 0.02, 0.55, 0.02, -4.035, 1.15, -1.19, FIXED_MAT.applianceBlack, false, false);
    // 浅暖奶茶米灰地柜 + 白色大理石台面 + 水槽与黑晶灶
    addBox(archGroup, 0.68, 0.85, 2.74, -4.41, 0.425, 0.56, FIXED_MAT.kitchenCabinetBeige, true, true);
    addBox(archGroup, 0.72, 0.04, 2.78, -4.40, 0.87, 0.56, FIXED_MAT.whiteMarble, true, true);
    addBox(archGroup, 0.44, 0.015, 0.64, -4.38, 0.896, 1.32, FIXED_MAT.steelSink, false, false);
    addBox(archGroup, 0.44, 0.015, 0.68, -4.38, 0.896, 0.30, FIXED_MAT.applianceBlack, false, false);
    // 浅奶茶灰与炭黑双拼吊柜 + 纯黑亮面侧吸油烟机
    addBox(archGroup, 0.40, 0.72, 1.24, -4.55, 1.98, 1.32, FIXED_MAT.kitchenCabinetBeige, true, true);
    addBox(archGroup, 0.40, 0.72, 0.74, -4.55, 1.98, -0.46, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, 0.38, 0.52, 0.76, -4.54, 1.78, 0.30, FIXED_MAT.applianceBlack, true, false);
    const hoodGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.76), FIXED_MAT.applianceBlack);
    hoodGlass.position.set(-4.38, 1.66, 0.30);
    hoodGlass.rotation.z = -0.35;
    archGroup.add(hoodGlass);

    // 12) 开放式吧台（X: -2.57 ~ -1.75, Z: -0.38 ~ +2.00）+ 北端面烟灰竖格栅 + 2 把纯黑高脚凳
    // 柜体东面内退留膝盖空间（X: -2.57 ~ -1.99, w=0.58, cx=-2.28）
    addBox(archGroup, 0.58, 0.96, 2.34, -2.28, 0.48, 0.81, FIXED_MAT.barSlat, true, true);
    // 北端面（Z = -0.36）做烟灰竖条格栅，凹槽 0x46423d
    for (let bx = -2.54; bx <= -2.01; bx += 0.065) {
      addBox(archGroup, 0.035, 0.94, 0.024, bx, 0.48, -0.365, FIXED_MAT.barGroove, false, false);
    }
    // 悬挑鱼肚白大理石台面（X: -2.57 ~ -1.75, w=0.82, cx=-2.16）
    addBox(archGroup, 0.82, 0.055, 2.38, -2.16, 0.99, 0.81, FIXED_MAT.whiteMarble, true, true);
    // 2 把纯黑低靠背细腿高脚凳（X = -1.48, Z = +0.40 / +1.25）
    buildBarStool(archGroup, -1.48, 0.40);
    buildBarStool(archGroup, -1.48, 1.25);

    // 13) 外卫隔断 & 西南通顶炭黑高柜（X: -2.57 ~ -1.75, Z: +2.00 ~ +3.475, 通顶 4.55m）
    addBox(archGroup, 3.175, 2.35, 0.12, -4.1875, 1.175, 2.00, FIXED_MAT.wallWhite, true, true);
    addBox(archGroup, 0.12, 2.35, 1.475, -2.60, 1.175, 2.7375, FIXED_MAT.wallWhite, true, true);
    // 西南通顶炭黑高柜：上段 Y: 2.15 ~ 4.55 整体炭黑；下段 Y: 0 ~ 2.15 东面做 3 层黑色电器开放格
    const swCx = -2.16, swCz = 2.7375, swW = 0.82, swD = 1.475;
    addBox(archGroup, swW, 2.40, swD, swCx, 3.35, swCz, FIXED_MAT.cabinetCharcoal, true, true);
    // 下段柜体核心（背靠外卫东墙，东面退缩 0.36m 露出 3 层开放格）
    addBox(archGroup, 0.46, 2.15, swD, -2.34, 1.075, swCz, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, swW, 0.46, swD, swCx, 0.23, swCz, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, swW, 2.15, 0.08, swCx, 1.075, 2.04, FIXED_MAT.cabinetCharcoal, true, true);
    addBox(archGroup, swW, 2.15, 0.08, swCx, 1.075, 3.435, FIXED_MAT.cabinetCharcoal, true, true);
    // 3 层电器开放格层板与暗黑电器剪影
    [0.98, 1.54, 2.12].forEach((gy, gi) => {
      addBox(archGroup, 0.36, 0.032, swD - 0.16, -1.93, gy, swCz, FIXED_MAT.cabinetShelf, false, false);
      if (gi < 2) {
        addBox(archGroup, 0.26, 0.28, 0.48, -1.96, gy - 0.36, 2.52 + gi * 0.36, FIXED_MAT.applianceBlack, false, false);
      }
    });

    // 14) 二楼真实 21.4㎡ 内家具（100% 落主板不悬空、绝不挡楼梯口）
    // 14.1 午休贵妃椅迁至 (-3.20, MEZZ_Y, -0.95)
    addBox(archGroup, 1.68, 0.38, 0.84, -3.20, MEZZ_Y + 0.19, -0.95, FIXED_MAT.sofa2F, true, true);
    addBox(archGroup, 0.26, 0.64, 0.84, -3.91, MEZZ_Y + 0.42, -0.95, FIXED_MAT.sofa2F, true, true);
    addBox(archGroup, 0.30, 0.18, 0.42, -3.68, MEZZ_Y + 0.46, -0.95, FIXED_MAT.pillow, false, false);
    addBox(archGroup, 0.68, 0.05, 0.74, -2.75, MEZZ_Y + 0.405, -0.95, FIXED_MAT.blanket, false, false);

    // 14.2 茶歇长桌（1.00m × 1.80m）+ 4 凳迁至 (-3.20, MEZZ_Y, +1.35)（东侧距护栏留 0.45m）
    addBox(archGroup, 1.00, 0.05, 1.80, -3.20, MEZZ_Y + 0.72, 1.35, FIXED_MAT.table2F, true, true);
    [[-3.62, 0.56], [-2.78, 0.56], [-3.62, 2.14], [-2.78, 2.14]].forEach(([lx, lz]) => {
      addBox(archGroup, 0.06, 0.72, 0.06, lx, MEZZ_Y + 0.36, lz, FIXED_MAT.darkMetal, true, false);
    });
    addBox(archGroup, 0.48, 0.035, 0.32, -3.20, MEZZ_Y + 0.76, 1.35, FIXED_MAT.darkMetal, false, false);
    [0.90, 1.80].forEach(dz => {
      addBox(archGroup, 0.40, 0.44, 0.40, -3.96, MEZZ_Y + 0.22, dz, FIXED_MAT.sofa2F, true, true);
      addBox(archGroup, 0.40, 0.44, 0.40, -2.42, MEZZ_Y + 0.22, dz, FIXED_MAT.sofa2F, true, true);
    });

    // 15) 地面 3 连排香槟金小铜地插（X = [1.88, 2.05, 2.22], Z = -1.85, 单只 0.12×0.006×0.12m, y = 0.003）
    [1.88, 2.05, 2.22].forEach(gx => {
      addBox(archGroup, 0.12, 0.006, 0.12, gx, 0.003, -1.85, FIXED_MAT.gold, false, false);
    });

    // 尺寸参考边线 (11.55m x 6.95m)
    const dimMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 });
    archGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-ROOM_W / 2, 0.05, -ROOM_D / 2 - 0.55),
      new THREE.Vector3(ROOM_W / 2, 0.05, -ROOM_D / 2 - 0.55)
    ]), dimMat));
    archGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(ROOM_W / 2 + 0.55, 0.05, -ROOM_D / 2),
      new THREE.Vector3(ROOM_W / 2 + 0.55, 0.05, ROOM_D / 2)
    ]), dimMat));
  }

  buildArchitecture();

  // ==================== 7. 精细化家具工厂 ====================
  let screenMeshes = [];

  // sizeMode: 'full' | 'compact' | 'tier3'
  function createSinglePC(variantIdx, sizeMode = 'full') {
    const g = new THREE.Group();
    const isTier3 = sizeMode === 'tier3';
    const isCompact = sizeMode === 'compact' || sizeMode === true;
    // tier3 改真实 24 寸 (0.54 x 0.315m) + 低位矮柱 0.065m (总高 0.38m，41cm净空零压屏)
    const mw = isTier3 ? 0.54 : isCompact ? 0.48 : 0.56;
    const mh = isTier3 ? 0.315 : isCompact ? 0.29 : 0.34;
    const standClear = isTier3 ? 0.065 : 0.11;

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.025), FIXED_MAT.darkMetal);
    bezel.position.set(0, mh / 2 + standClear, 0);
    bezel.castShadow = true;
    g.add(bezel);

    const sMat = new THREE.MeshStandardMaterial({
      map: screenCanvases[variantIdx % 3].tex,
      emissive: 0xffffff,
      emissiveMap: screenCanvases[variantIdx % 3].tex,
      emissiveIntensity: 1.0,
      roughness: 0.18
    });
    screenMeshes.push(sMat);
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(mw - 0.024, mh - 0.024), sMat);
    disp.position.set(0, mh / 2 + standClear, 0.015);
    g.add(disp);

    const neckH = standClear + 0.02;
    addBox(g, 0.035, neckH, 0.028, 0, neckH / 2, -0.015, FIXED_MAT.darkMetal, false, false);
    addBox(g, isTier3 ? 0.16 : 0.18, 0.012, isTier3 ? 0.11 : 0.13, 0, 0.006, 0, FIXED_MAT.darkMetal, false, false);
    // 迷你算力主机盒
    addBox(g, 0.13, 0.038, 0.13, mw * 0.31, 0.019, isTier3 ? -0.04 : 0.04, FIXED_MAT.darkMetal, false, false);
    return g;
  }

  function createOfficeChair(matOverride) {
    const cm = matOverride || CHAIR_MAT.seat;
    const g = new THREE.Group();
    addBox(g, 0.48, 0.04, 0.06, 0, 0.06, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.06, 0.04, 0.48, 0, 0.06, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.05, 0.38, 0.05, 0, 0.25, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.46, 0.07, 0.45, 0, 0.45, 0, cm);
    addBox(g, 0.45, 0.50, 0.05, 0, 0.73, -0.20, cm);
    return g;
  }

  // 紧凑多层无椅算力屏墙（默认真实商用 2.96m × 0.62m，三层 0.72 / 1.16 / 1.60m 净空 41cm 零压屏）
  function createThreeTierComputeWall(name, length = 2.96, depth = 0.62, cols = 5) {
    return createCompactComputeRack(name, length, depth, cols, false, 3, cols * 3);
  }

  function createCompactComputeRack(name, length, depth, colsPerRow, isDoubleSided, tiers = 2, maxCount = null) {
    const group = new THREE.Group();
    const isThreeTier = tiers === 3 && !isDoubleSided;
    const deskH = isThreeTier ? 0.72 : 0.74;
    const shelf2H = isThreeTier ? 1.16 : 1.20; // 双层升至 1.20m 彻底消除压屏
    const shelf3H = 1.60;
    const lx = length / 2 - 0.10;

    addBox(group, length, 0.042, depth, 0, deskH, 0, DESK_MAT.top);
    addBox(group, 0.055, deskH, depth - 0.08, -lx, deskH / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, deskH, depth - 0.08, lx, deskH / 2, 0, DESK_MAT.leg);
    if (length > 2.2) addBox(group, 0.055, deskH, depth - 0.08, 0, deskH / 2, 0, DESK_MAT.leg);
    addBox(group, length - 0.2, 0.10, 0.14, 0, deskH - 0.10, 0, DESK_MAT.rack, false, false);

    let placed = 0;
    const canPlace = () => (maxCount == null || placed < maxCount);
    const step = (length - 0.12) / colsPerRow;
    const startX = -(length - 0.12) / 2 + step / 2;

    if (isThreeTier) {
      const s2Depth = 0.34, s2Z = -0.10;
      const s3Depth = 0.30, s3Z = -0.13;
      addBox(group, length - 0.06, 0.03, s2Depth, 0, shelf2H, s2Z, DESK_MAT.top);
      addBox(group, length - 0.06, 0.03, s3Depth, 0, shelf3H, s3Z, DESK_MAT.top);

      const postH = shelf3H - deskH + 0.02;
      [-lx, -lx * 0.34, lx * 0.34, lx].forEach(px => {
        addBox(group, 0.04, postH, 0.04, px, deskH + postH / 2, -depth / 2 + 0.06, DESK_MAT.rack);
      });
      addBox(group, length - 0.12, 0.03, 0.03, 0, shelf2H - 0.03, -depth / 2 + 0.06, DESK_MAT.rack, false, false);
      addBox(group, length - 0.12, 0.03, 0.03, 0, shelf3H - 0.03, -depth / 2 + 0.06, DESK_MAT.rack, false, false);

      const tierSpecs = [
        { y: deskH + 0.021,   z: 0.10 },
        { y: shelf2H + 0.015, z: s2Z + 0.08 },
        { y: shelf3H + 0.015, z: s3Z + 0.07 }
      ];
      tierSpecs.forEach((ts, tIdx) => {
        for (let i = 0; i < colsPerRow; i++) {
          if (!canPlace()) break;
          const px = startX + i * step;
          const pc = createSinglePC(i + tIdx, 'tier3');
          pc.position.set(px, ts.y, ts.z);
          group.add(pc);
          placed++;
        }
      });
    } else {
      const shelfDepth = isDoubleSided ? depth * 0.62 : 0.28;
      const shelfZ = isDoubleSided ? 0 : -depth / 2 + 0.16;
      addBox(group, length - 0.06, 0.032, shelfDepth, 0, shelf2H, shelfZ, DESK_MAT.top);
      [-lx, 0, lx].forEach(px => {
        addBox(group, 0.04, shelf2H - deskH, 0.04, px, (deskH + shelf2H) / 2, shelfZ, DESK_MAT.rack);
      });

      for (let i = 0; i < colsPerRow; i++) {
        if (!canPlace()) break;
        const px = startX + i * step;
        const pcLow = createSinglePC(i, 'compact');
        pcLow.position.set(px, deskH + 0.022, isDoubleSided ? depth * 0.28 : 0.10);
        group.add(pcLow);
        placed++;

        if (!canPlace()) break;
        const pcHigh = createSinglePC(i + 1, 'compact');
        pcHigh.position.set(px, shelf2H + 0.018, isDoubleSided ? shelfDepth * 0.28 : shelfZ + 0.03);
        group.add(pcHigh);
        placed++;
      }

      if (isDoubleSided) {
        for (let i = 0; i < colsPerRow; i++) {
          if (!canPlace()) break;
          const px = startX + i * step;
          const pcLowB = createSinglePC(i + 2, 'compact');
          pcLowB.position.set(px, deskH + 0.022, -depth * 0.28);
          pcLowB.rotation.y = Math.PI;
          group.add(pcLowB);
          placed++;

          if (!canPlace()) break;
          const pcHighB = createSinglePC(i, 'compact');
          pcHighB.position.set(px, shelf2H + 0.018, -shelfDepth * 0.28);
          pcHighB.rotation.y = Math.PI;
          group.add(pcHighB);
          placed++;
        }
      }
    }

    group.userData = { selectable: true, label: name, kind: 'compute' };
    return group;
  }

  // 员工 3 工位区（扩至真实商用 3.00m × 0.72m，人均整 1.00m，隔板 ±0.50m，人位 -1.00/0/+1.00）
  function createStaffDeskBank(name) {
    const group = new THREE.Group();
    const w = 3.00, d = 0.72, h = 0.75;
    addBox(group, w, 0.045, d, 0, h, 0, DESK_MAT.top);
    addBox(group, 0.055, h, d - 0.10, -w / 2 + 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, w / 2 - 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, 0, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.025, 0.28, d - 0.12, -0.50, h + 0.15, -0.02, DESK_MAT.rack, false, false);
    addBox(group, 0.025, 0.28, d - 0.12, 0.50, h + 0.15, -0.02, DESK_MAT.rack, false, false);

    [-1.00, 0, 1.00].forEach((px, idx) => {
      const pc = createSinglePC(idx, 'full');
      pc.position.set(px, h + 0.024, -0.14);
      group.add(pc);
      addBox(group, 0.36, 0.015, 0.12, px, h + 0.03, 0.16, FIXED_MAT.darkMetal, false, false);
      const ch = createOfficeChair(CHAIR_MAT.seat);
      ch.position.set(px, 0, d / 2 + 0.36);
      ch.rotation.y = Math.PI;
      group.add(ch);
    });

    group.userData = { selectable: true, label: name, kind: 'staff' };
    return group;
  }

  // 【桌面与立柱永久锁定米白】厂长米白色电动升降桌（补齐老板椅头枕颈柱，主椅接入 CHAIR_MAT）
  let standingDeskTopGroup = null;
  function createBossStandingDesk() {
    const group = new THREE.Group();
    addBox(group, 0.08, 0.04, 0.72, -0.68, 0.02, 0, FIXED_MAT.bossDeskIvoryLeg);
    addBox(group, 0.08, 0.04, 0.72, 0.68, 0.02, 0, FIXED_MAT.bossDeskIvoryLeg);
    addBox(group, 0.08, 0.68, 0.08, -0.68, 0.36, 0, FIXED_MAT.bossDeskIvoryLeg);
    addBox(group, 0.08, 0.68, 0.08, 0.68, 0.36, 0, FIXED_MAT.bossDeskIvoryLeg);

    const topG = new THREE.Group();
    topG.position.y = 0.76;
    addBox(topG, 0.06, 0.55, 0.06, -0.68, -0.28, 0, FIXED_MAT.bossDeskIvoryLeg, false, false);
    addBox(topG, 0.06, 0.55, 0.06, 0.68, -0.28, 0, FIXED_MAT.bossDeskIvoryLeg, false, false);
    addBox(topG, 1.72, 0.05, 0.80, 0, 0, 0, FIXED_MAT.bossDeskIvoryTop);

    const pcL = createSinglePC(0, 'full'); pcL.position.set(-0.33, 0.025, -0.17); pcL.rotation.y = 0.14; topG.add(pcL);
    const pcR = createSinglePC(1, 'full'); pcR.position.set(0.32, 0.025, -0.17); pcR.rotation.y = -0.14; topG.add(pcR);
    addBox(topG, 0.28, 0.02, 0.22, -0.58, 0.035, 0.16, FIXED_MAT.darkMetal);
    addBox(topG, 0.03, 0.42, 0.03, 0.66, 0.22, 0.08, FIXED_MAT.darkMetal);
    addBox(topG, 0.34, 0.03, 0.03, 0.50, 0.42, 0.12, FIXED_MAT.darkMetal);
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12), FIXED_MAT.gold);
    mic.rotation.z = Math.PI / 2.4;
    mic.position.set(0.32, 0.38, 0.16);
    topG.add(mic);

    group.add(topG);
    standingDeskTopGroup = topG;

    // 老板高背主椅（补齐头枕连接颈柱，绝不悬空）
    const bossChair = createOfficeChair(CHAIR_MAT.seat);
    bossChair.position.set(0, 0, 0.60);
    bossChair.rotation.y = Math.PI;
    addBox(bossChair, 0.055, 0.13, 0.032, 0, 1.02, -0.205, FIXED_MAT.darkMetal, false, false);
    addBox(bossChair, 0.28, 0.15, 0.06, 0, 1.12, -0.20, CHAIR_MAT.seat);
    group.add(bossChair);

    group.userData = { selectable: true, label: '米白电动升降桌 · 北墙主控位', kind: 'desk' };
    return group;
  }

  // 【外壳永久锁定深灰】深灰色外壳移动手写大显示屏（60寸 / 86寸可切）
  let screenPanelGroup = null;
  function createMobileScreen() {
    const group = new THREE.Group();
    addBox(group, 1.20, 0.06, 0.72, 0, 0.10, 0, FIXED_MAT.screenDarkGrayShell);
    [[-0.52, -0.30], [0.52, -0.30], [-0.52, 0.30], [0.52, 0.30]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), FIXED_MAT.darkMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.045, wz);
      group.add(wheel);
    });
    addBox(group, 0.06, 1.48, 0.06, -0.32, 0.84, -0.05, FIXED_MAT.screenDarkGrayShell);
    addBox(group, 0.06, 1.48, 0.06, 0.32, 0.84, -0.05, FIXED_MAT.screenDarkGrayShell);

    const panelG = new THREE.Group();
    panelG.position.set(0, 1.48, 0.02);
    addBox(panelG, 1.44, 0.86, 0.06, 0, 0, 0, FIXED_MAT.screenDarkGrayShell);
    const wbMat = new THREE.MeshStandardMaterial({
      map: wbCanvas.tex,
      emissive: 0xffffff,
      emissiveMap: wbCanvas.tex,
      emissiveIntensity: 0.78,
      roughness: 0.22
    });
    screenMeshes.push(wbMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.78), wbMat);
    face.position.set(0, 0, 0.032);
    panelG.add(face);

    group.add(panelG);
    screenPanelGroup = panelG;
    group.userData = { selectable: true, label: '深灰外壳手写大屏', kind: 'screen' };
    return group;
  }

  // 沙龙观众席（单椅真实商用 0.46m 宽 × 0.52m 深，方案三为 4排×5列 = 20座）
  function createSalonSeating(cfg) {
    const g = new THREE.Group();
    const rows = cfg.rows || 4;
    const cols = cfg.cols || 5;
    const gapX = cfg.gapX || 0.72;
    const gapZ = cfg.gapZ || 0.86;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const chair = new THREE.Group();
        addBox(chair, 0.46, 0.05, 0.48, 0, 0.44, 0.02, CHAIR_MAT.seat);
        addBox(chair, 0.46, 0.42, 0.045, 0, 0.67, -0.235, CHAIR_MAT.seat);
        [[-0.20, -0.20], [0.20, -0.20], [-0.20, 0.22], [0.20, 0.22]].forEach(([lx, lz]) => {
          addBox(chair, 0.028, 0.44, 0.028, lx, 0.22, lz, FIXED_MAT.salonChairLeg, false, false);
        });
        const ox = (c - (cols - 1) / 2) * gapX;
        const oz = (r - (rows - 1) / 2) * gapZ;
        chair.position.set(ox, 0, oz);
        g.add(chair);
      }
    }
    g.position.set(cfg.x, 0, cfg.z);
    g.rotation.y = (cfg.rot * Math.PI) / 180;
    g.userData = { selectable: true, label: `沙龙观众席 (${rows * cols}座)`, shortLabel: `${rows * cols}座沙龙席`, kind: 'salon' };
    return g;
  }

  function createSoftbox(x, z, rotY) {
    const g = new THREE.Group();
    addBox(g, 0.04, 1.9, 0.04, 0, 0.95, 0, FIXED_MAT.darkMetal);
    addBox(g, 0.52, 0.04, 0.04, 0, 0.04, 0, FIXED_MAT.darkMetal);
    addBox(g, 0.04, 0.04, 0.52, 0, 0.04, 0, FIXED_MAT.darkMetal);
    addBox(g, 0.50, 0.50, 0.20, 0, 1.95, 0.08, FIXED_MAT.darkMetal);
    const diff = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ color: 0xfff8eb }));
    diff.position.set(0, 1.95, 0.19);
    g.add(diff);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    return g;
  }

  function createCameraRig(camKey, label, colorHex, pos, lookAt) {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);

    const bodyG = new THREE.Group();
    const camMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, roughness: 0.3 });
    addBox(bodyG, 0.18, 0.14, 0.24, 0, 0, 0, camMat, false, false);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 16), FIXED_MAT.darkMetal);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0, 0.16);
    bodyG.add(lens);

    const coneGeo = new THREE.ConeGeometry(1.1, 2.4, 4, 1, true);
    coneGeo.rotateY(Math.PI / 4);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.translate(0, 0, 1.35);
    const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({
      color: colorHex, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false
    }));
    bodyG.add(cone);

    g.add(bodyG);
    g.updateMatrixWorld(true);
    bodyG.lookAt(new THREE.Vector3(lookAt[0], lookAt[1], lookAt[2]));

    // 一层机位（pos[1] < MEZZ_Y）画落地三脚架落到 Y = 0；二楼机位画短大力夹云台杆下接护栏扶手 Y = MEZZ_Y + 1.05
    if (pos[1] < MEZZ_Y) {
      const h = pos[1];
      const stemH = Math.max(0.25, h * 0.45);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, stemH, 8), FIXED_MAT.darkMetal);
      pole.position.set(0, -stemH / 2, 0);
      g.add(pole);

      const legTopY = -stemH * 0.85;
      const legBotY = -h;
      const legR = Math.min(0.42, 0.24 + h * 0.08);
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
        const pTop = new THREE.Vector3(0, legTopY, 0);
        const pBot = new THREE.Vector3(Math.cos(ang) * legR, legBotY, Math.sin(ang) * legR);
        const diff = pBot.clone().sub(pTop);
        const legLen = diff.length();
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, legLen, 6), FIXED_MAT.darkMetal);
        leg.position.copy(pTop).addScaledVector(diff, 0.5);
        leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize());
        g.add(leg);
      }
    } else {
      const railTopY = MEZZ_Y + 1.05; // 3.73m
      const drop = Math.max(0.08, pos[1] - railTopY);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, drop, 8), FIXED_MAT.darkMetal);
      rod.position.set(0, -drop / 2, 0);
      g.add(rod);
      // 护栏大力夹钳口
      addBox(g, 0.09, 0.075, 0.08, 0, -drop - 0.01, 0, FIXED_MAT.applianceBlack, false, false);
    }

    g.userData = { selectable: true, label, kind: 'camera', camKey, bodyG };
    return g;
  }

  // ==================== 8. 三套空间方案布局（统一 15 台算力口径；方案三为终极默认方案） ====================
  const PLAN_CONFIGS = {
    1: {
      name: '方案一 · 北墙立体算力墙 + 开放沙龙厅',
      rackShort: '北墙15机双层墙',
      racks: [
        { id: 'r1', name: '北墙双层算力架·西 (8台·无椅)', shortLabel: '北西8机架', w: 2.35, d: 0.62, cols: 4, dbl: false, tiers: 2, maxCount: 8, x: 0.35, z: -3.10, rot: 0 },
        { id: 'r2', name: '北墙双层算力架·东 (7台·无椅)', shortLabel: '北东7机架', w: 2.35, d: 0.62, cols: 4, dbl: false, tiers: 2, maxCount: 7, x: 2.95, z: -3.10, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', shortLabel: '员工3工位', x: 0.35, z: 3.05, rot: 180 },
      desk: { x: -0.45, z: -0.85, rot: -115 },
      screenPos: {
        default: { x: 4.72, z: -0.95, rot: -65 },
        live:    { x: 4.55, z: -1.10, rot: -58 },
        salon:   { x: 4.85, z: 0.65,  rot: -90 },
        keynote: { x: 4.85, z: 0.65,  rot: -90 }
      },
      salon: { x: 1.75, z: 0.25, rot: 90, rows: 3, cols: 5, gapX: 0.72, gapZ: 0.92 },
      carpet: { x: 2.15, z: 0.35, w: 5.8, d: 3.4 },
      softboxes: [
        { x: 3.65, z: -0.95, rot: 0.8 },
        { x: 3.65, z: 2.05,  rot: 2.3 }
      ],
      spotMatrixPos: [2.2, 4.45, -2.0],
      spotMatrixTgt: [2.2, 0.9, -2.8],
      spotStagePos: [2.6, 4.45, 0.65],
      spotStageTgt: [4.6, 1.2, 0.65],
      cams: {
        camA: { label: '机位A · 二楼俯拍直播全景', shortLabel: '机位A·直播', color: 0x38bdf8, pos: [-1.77, 3.85, 1.25], look: [1.65, 1.25, -1.55], vf: 'portrait',  fov: 62, hint: '9:16 竖屏：前景米白升降桌 + 北墙15台双层发光算力墙 + 右侧深灰大屏' },
        camB: { label: '机位B · 沙龙15人全景机位', shortLabel: '机位B·沙龙', color: 0x22c55e, pos: [-0.95, 2.05, 2.10], look: [3.25, 1.15, 0.35],  vf: 'landscape', fov: 54, hint: '16:9 沙龙全景：完整收下听众互动 + 东端主讲人与手写大屏' },
        camC: { label: '机位C · 线上年度演讲主摄', shortLabel: '机位C·演讲', color: 0xf97316, pos: [-1.05, 1.54, 0.65], look: [4.85, 1.42, 0.65],  vf: 'landscape', fov: 38, hint: '6m超长纵深演讲：东窗拉全遮光帘，米白升降桌升起作演讲台' },
        camD: { label: '机位D · 短视频手写屏机位', shortLabel: '机位D·近景', color: 0xa855f7, pos: [2.45, 1.46, 0.65],  look: [4.85, 1.42, 0.65],  vf: 'portrait',  fov: 44, hint: '竖屏干货短视频：特写深灰外壳手写大屏板书' }
      }
    },
    2: {
      name: '方案二 · 地插算力岛 + 北墙员工区',
      rackShort: '中央15机算力岛',
      racks: [
        { id: 'r1', name: '双面双层算力中岛 (15台·接原地插·无椅)', shortLabel: '15机算力岛', w: 2.75, d: 0.94, cols: 4, dbl: true, tiers: 2, maxCount: 15, x: 2.05, z: -1.65, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', shortLabel: '员工3工位', x: 1.95, z: -3.08, rot: 0 },
      desk: { x: -0.58, z: -0.55, rot: -105 },
      screenPos: {
        default: { x: 4.78, z: -0.85, rot: -70 },
        live:    { x: 4.65, z: -1.05, rot: -65 },
        salon:   { x: 4.88, z: 1.55,  rot: -90 },
        keynote: { x: 4.88, z: 1.55,  rot: -90 }
      },
      salon: { x: 1.65, z: 1.55, rot: 90, rows: 3, cols: 4, gapX: 0.72, gapZ: 0.92 },
      carpet: { x: 2.05, z: 1.55, w: 6.2, d: 2.9 },
      softboxes: [
        { x: 3.65, z: 0.45, rot: 0.9 },
        { x: 3.65, z: 2.65, rot: 2.2 }
      ],
      spotMatrixPos: [2.05, 4.45, -0.6],
      spotMatrixTgt: [2.05, 0.9, -1.65],
      spotStagePos: [2.6, 4.45, 1.55],
      spotStageTgt: [4.7, 1.2, 1.55],
      cams: {
        camA: { label: '机位A · 二楼俯拍算力中岛', shortLabel: '机位A·直播', color: 0x38bdf8, pos: [-1.77, 3.85, 1.15], look: [1.95, 1.32, -1.35], vf: 'portrait',  fov: 58, hint: '9:16 竖屏：前景米白升降桌 + 中央15台双面发光算力岛直压3地插' },
        camB: { label: '机位B · 南区沙龙全景机位', shortLabel: '机位B·沙龙', color: 0x22c55e, pos: [-1.10, 1.95, 2.75], look: [3.45, 1.15, 1.55],  vf: 'landscape', fov: 52, hint: '南区专属沙龙：北侧员工办公与南区沙龙互不干扰' },
        camC: { label: '机位C · 线上年度演讲主摄', shortLabel: '机位C·演讲', color: 0xf97316, pos: [-1.05, 1.54, 1.55], look: [4.88, 1.42, 1.55],  vf: 'landscape', fov: 38, hint: '6m纵深演讲舞台：背靠东窗全遮光帘，左侧带出算力岛发光虚化' },
        camD: { label: '机位D · 短视频手写屏机位', shortLabel: '机位D·近景', color: 0xa855f7, pos: [2.45, 1.46, 1.55],  look: [4.88, 1.42, 1.55],  vf: 'portrait',  fov: 44, hint: '竖屏手写干货：固定对准深灰外壳手写大屏' }
      }
    },
    3: {
      name: '方案三定制 · 北墙面墙主位 + 东15机 + 20座沙龙',
      rackShort: '东侧15机屏墙',
      racks: [
        { id: 'r1', name: '东侧三层算力屏墙 (15台·3×5·无椅)', shortLabel: '东侧15机屏墙', w: 2.96, d: 0.62, cols: 5, dbl: false, tiers: 3, maxCount: 15, x: 5.02, z: 0.85, rot: -90 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', shortLabel: '员工3工位', x: -0.15, z: -3.08, rot: 0 },
      // 北墙面墙主位：与员工3工位同向平行贴北墙（间距0.89m），距北墙踢脚线留3cm走线隙，坐姿起身彻底不顶墙
      desk: { x: 3.10, z: -3.02, rot: 0 },
      screenPos: {
        default: { x: 4.42, z: -1.75, rot: -48 },
        live:    { x: 4.42, z: -1.75, rot: -48 },
        salon:   { x: 1.65, z: 3.10,  rot: 180 },
        keynote: { x: 1.65, z: 3.10,  rot: 180 }
      },
      // 清爽纵列 4排 × 5列 = 20座，净腿距 34cm，前排距南大屏留 1.60m 主讲舞台，左右主过道均 1.4m
      salon: { x: 1.65, z: -0.05, rot: 0, rows: 4, cols: 5, gapX: 0.72, gapZ: 0.86 },
      carpet: { x: 1.65, z: 0.35, w: 4.8, d: 4.3 },
      softboxes: [
        { x: -0.35, z: 2.35, rot: 0.55 },
        { x: 3.65,  z: 2.35, rot: -0.55 }
      ],
      spotMatrixPos: [3.1, 4.45, 0.65],
      spotMatrixTgt: [5.02, 1.32, 0.85],
      spotStagePos: [1.65, 4.45, 1.35],
      spotStageTgt: [1.65, 1.25, 3.10],
      cams: {
        camA: { label: '机位A · 二楼护栏满屏直播', shortLabel: '机位A·直播', color: 0x38bdf8, pos: [-1.77, 3.85, 0.75], look: [3.65, 1.25, -1.35], vf: 'portrait',  fov: 56, hint: '9:16 满屏直播：二楼护栏45°俯拍北墙面墙双屏主位 + 东北手写大屏 + 东侧15台三层屏墙' },
        camB: { label: '机位B · 20座沙龙全景',     shortLabel: '机位B·沙龙', color: 0x22c55e, pos: [-1.15, 2.20, -1.35], look: [1.75, 1.10, 2.15], vf: 'landscape', fov: 58, hint: '16:9 沙龙全景：完整收入4排×5列20座宽距观众席 + 南墙纯白墙手写大屏与主讲舞台' },
        camC: { label: '机位C · 年度演讲主摄',     shortLabel: '机位C·演讲', color: 0xf97316, pos: [1.65, 1.50, -0.85], look: [1.65, 1.42, 3.10],  vf: 'landscape', fov: 44, hint: '纵深直拍南墙纯白墙 + 深灰大屏，拉帘即讲免拆灯' },
        camD: { label: '机位D · 东北屏幕近景直播', shortLabel: '机位D·近景', color: 0xa855f7, pos: [1.35, 1.52, -0.35], look: [3.95, 1.32, -1.85], vf: 'portrait',  fov: 54, hint: '一楼近景零遮挡竖屏：侧身面朝北墙双屏主位 + 东北手写大屏 + 东侧15台发光屏墙' }
      }
    }
  };

  // ==================== 9. 动态状态与场景装配 ====================
  const dynamicGroup = new THREE.Group();
  scene.add(dynamicGroup);

  const state = {
    plan: 3,
    preset: 'geek_bw',
    deskColor: 'charcoal',
    chairColor: 'charcoal',
    carpetColor: 'slate',
    screenColor: 'cyan',
    mode: 'office',
    view: 'orbit',
    screenInch: 60,
    deskH: 0.76,
    curtain: 0,
    showCams: true,
    showLabels: true,
    cutaway: true,
    showVf: true,
    dragMode: false
  };

  let selectables = [];
  let camRigs = {};
  let deskObj = null;
  let screenObj = null;
  let salonObj = null;
  let carpetMesh = null;
  let selectedObj = null;
  let selBoxHelper = null;
  let labelEntries = [];

  function storageKey(planId) { return 'sz_office_3d_v5_p' + planId; }
  function loadOverrides(planId) {
    try { return JSON.parse(localStorage.getItem(storageKey(planId)) || '{}'); } catch { return {}; }
  }
  // 增量写入：仅持久化本次真正被用户移动/旋转过的对象，绝不固化未动过的 screen
  function saveOverrides(targetObj) {
    if (!targetObj || !targetObj.userData || !targetObj.userData.uid) return;
    const map = loadOverrides(state.plan);
    map[targetObj.userData.uid] = {
      x: Number(targetObj.position.x.toFixed(3)),
      z: Number(targetObj.position.z.toFixed(3)),
      rot: Number((targetObj.rotation.y * 180 / Math.PI).toFixed(1))
    };
    try { localStorage.setItem(storageKey(state.plan), JSON.stringify(map)); } catch {}
  }

  function clearLabels() {
    const layer = document.getElementById('labels-layer');
    if (layer) layer.innerHTML = '';
    labelEntries = [];
  }

  function add3DLabel(obj, text, yOffset, cls = '') {
    const layer = document.getElementById('labels-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'tag3d ' + cls;
    el.textContent = text;
    layer.appendChild(el);
    labelEntries.push({ obj, el, yOffset });
  }

  function buildPlan(planId) {
    while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
    selectables = [];
    screenMeshes = [];
    camRigs = {};
    deskObj = null;
    screenObj = null;
    salonObj = null;
    carpetMesh = null;
    clearSelection();
    clearLabels();

    const cfg = PLAN_CONFIGS[planId] || PLAN_CONFIGS[3];
    const overrides = loadOverrides(planId);

    if (cfg.spotMatrixPos && cfg.spotMatrixTgt) {
      spotMatrix.position.set(...cfg.spotMatrixPos);
      spotMatrix.target.position.set(...cfg.spotMatrixTgt);
    }
    if (cfg.spotStagePos && cfg.spotStageTgt) {
      spotStage.position.set(...cfg.spotStagePos);
      spotStage.target.position.set(...cfg.spotStageTgt);
    }

    // 1. 地毯
    if (cfg.carpet) {
      carpetMesh = addBox(dynamicGroup, cfg.carpet.w, 0.014, cfg.carpet.d, cfg.carpet.x, 0.007, cfg.carpet.z, CARPET_MAT, false, true);
      carpetMesh.visible = state.carpetColor !== 'none';
    }

    // 2. 算力墙 / 算力岛
    cfg.racks.forEach(r => {
      const rack = r.tiers === 3
        ? createThreeTierComputeWall(r.name, r.w, r.d, r.cols)
        : createCompactComputeRack(r.name, r.w, r.d, r.cols, r.dbl, r.tiers || 2, r.maxCount);
      const ov = overrides[r.id];
      rack.position.set(ov ? ov.x : r.x, 0, ov ? ov.z : r.z);
      rack.rotation.y = ((ov ? ov.rot : r.rot) * Math.PI) / 180;
      rack.userData.uid = r.id;
      dynamicGroup.add(rack);
      selectables.push(rack);
      add3DLabel(rack, r.shortLabel || r.name, r.tiers === 3 ? 2.10 : 1.78);
    });

    // 3. 员工 3 工位区
    const staff = createStaffDeskBank(cfg.staff.name);
    const ovSt = overrides[cfg.staff.id];
    staff.position.set(ovSt ? ovSt.x : cfg.staff.x, 0, ovSt ? ovSt.z : cfg.staff.z);
    staff.rotation.y = ((ovSt ? ovSt.rot : cfg.staff.rot) * Math.PI) / 180;
    staff.userData.uid = cfg.staff.id;
    dynamicGroup.add(staff);
    selectables.push(staff);
    add3DLabel(staff, cfg.staff.shortLabel || '员工3工位', 1.38, 'staff');

    // 4. 厂长米白色电动升降桌
    deskObj = createBossStandingDesk();
    const ovD = overrides['desk'];
    deskObj.position.set(ovD ? ovD.x : cfg.desk.x, 0, ovD ? ovD.z : cfg.desk.z);
    deskObj.rotation.y = ((ovD ? ovD.rot : cfg.desk.rot) * Math.PI) / 180;
    deskObj.userData.uid = 'desk';
    dynamicGroup.add(deskObj);
    selectables.push(deskObj);
    add3DLabel(deskObj, '米白升降桌', state.deskH + 0.82);

    // 5. 深灰外壳手写大屏
    screenObj = createMobileScreen();
    const ovS = overrides['screen'];
    const pKey = MODES[state.mode].screenPosKey;
    const baseS = cfg.screenPos[pKey] || cfg.screenPos.default;
    screenObj.position.set(ovS ? ovS.x : baseS.x, 0, ovS ? ovS.z : baseS.z);
    screenObj.rotation.y = ((ovS ? ovS.rot : baseS.rot) * Math.PI) / 180;
    screenObj.userData.uid = 'screen';
    dynamicGroup.add(screenObj);
    selectables.push(screenObj);
    add3DLabel(screenObj, `深灰${state.screenInch}寸大屏`, state.screenInch === 86 ? 2.58 : 2.22);

    // 6. 沙龙观众席
    salonObj = createSalonSeating(cfg.salon);
    const ovSal = overrides['salon'];
    if (ovSal) {
      salonObj.position.set(ovSal.x, 0, ovSal.z);
      salonObj.rotation.y = (ovSal.rot * Math.PI) / 180;
    }
    salonObj.userData.uid = 'salon';
    salonObj.visible = MODES[state.mode].showSalon;
    dynamicGroup.add(salonObj);
    selectables.push(salonObj);
    add3DLabel(salonObj, salonObj.userData.shortLabel || '20座沙龙席', 1.08);

    // 7. 补光柔光箱
    cfg.softboxes.forEach(s => dynamicGroup.add(createSoftbox(s.x, s.z, s.rot)));

    // 8. 四大机位
    const camCls = { camA: 'cam-a', camB: 'cam-b', camC: 'cam-c', camD: 'cam-d' };
    Object.keys(cfg.cams).forEach(k => {
      const c = cfg.cams[k];
      const ovC = overrides[k];
      const pos = ovC ? [ovC.x, c.pos[1], ovC.z] : c.pos;
      const rig = createCameraRig(k, c.label, c.color, pos, c.look);
      if (ovC) rig.rotation.y = (ovC.rot * Math.PI) / 180;
      rig.userData.uid = k;
      rig.visible = state.showCams && !state.view.startsWith('cam');
      dynamicGroup.add(rig);
      selectables.push(rig);
      camRigs[k] = rig;
      add3DLabel(rig, c.shortLabel || c.label, 0.35, camCls[k]);
    });

    // 固定地标标签
    const anchor2F = new THREE.Object3D(); anchor2F.position.set(-3.20, MEZZ_Y + 0.9, 0.30); dynamicGroup.add(anchor2F);
    add3DLabel(anchor2F, '二层茶歇', 0.35);
    const anchorPlug = new THREE.Object3D(); anchorPlug.position.set(2.05, 0.05, -1.85); dynamicGroup.add(anchorPlug);
    add3DLabel(anchorPlug, '3连排地插', 0.20);

    applyDeskColor(state.deskColor, false);
    applyChairColor(state.chairColor, false);
    applyCarpetColor(state.carpetColor, false);
    applyScreenColor(state.screenColor, false);
    syncPresetUI();
    applyDeskHeight(state.deskH);
    applyScreenInch(state.screenInch);
    applyMode(state.mode, false);
    applyCutaway(state.cutaway);
    updateViewfinder();
  }

  // ==================== 10. 多维度配色、整屋搭配与模式联动 ====================
  function clearPresetActive() {
    state.preset = null;
    syncPresetUI();
  }

  function syncPresetUI() {
    document.querySelectorAll('[data-preset]').forEach(el => {
      el.classList.toggle('active', Boolean(state.preset && el.dataset.preset === state.preset));
    });
  }

  function applyDeskColor(colorKey, clearPreset = true) {
    if (!DESK_COLORS[colorKey]) return;
    state.deskColor = colorKey;
    const c = DESK_COLORS[colorKey];
    DESK_MAT.top.color.setHex(c.top);
    DESK_MAT.leg.color.setHex(c.leg);
    DESK_MAT.rack.color.setHex(c.rack);
    document.querySelectorAll('[data-deskcolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.deskcolor === colorKey);
    });
    if (clearPreset) clearPresetActive();
  }

  function applyChairColor(colorKey, clearPreset = true) {
    if (!CHAIR_COLORS[colorKey]) return;
    state.chairColor = colorKey;
    CHAIR_MAT.seat.color.setHex(CHAIR_COLORS[colorKey].hex);
    document.querySelectorAll('[data-chaircolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.chaircolor === colorKey);
    });
    if (clearPreset) clearPresetActive();
  }

  function applyCarpetColor(colorKey, clearPreset = true) {
    if (!CARPET_COLORS[colorKey]) return;
    state.carpetColor = colorKey;
    const c = CARPET_COLORS[colorKey];
    if (c.hex === null) {
      if (carpetMesh) carpetMesh.visible = false;
    } else {
      CARPET_MAT.color.setHex(c.hex);
      if (carpetMesh) carpetMesh.visible = true;
    }
    document.querySelectorAll('[data-carpetcolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.carpetcolor === colorKey);
    });
    if (clearPreset) clearPresetActive();
  }

  function applyScreenColor(scrKey, clearPreset = true) {
    if (!SCREEN_THEMES[scrKey]) return;
    state.screenColor = scrKey;
    redrawAllScreens(scrKey, state.plan);
    spotMatrix.color.setHex(SCREEN_THEMES[scrKey].glowHex);
    document.querySelectorAll('[data-scrcolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.scrcolor === scrKey);
    });
    if (clearPreset) clearPresetActive();
  }

  function applyPreset(presetKey) {
    const p = PRESETS[presetKey];
    if (!p) return;
    state.preset = presetKey;
    applyDeskColor(p.desk, false);
    applyChairColor(p.chair, false);
    applyCarpetColor(p.carpet, false);
    applyScreenColor(p.scr, false);
    syncPresetUI();
  }

  function moveScreenToPosKey(posKey) {
    const ov = loadOverrides(state.plan);
    if (!screenObj || ov['screen']) return;
    const cfg = PLAN_CONFIGS[state.plan];
    const dst = cfg.screenPos[posKey] || cfg.screenPos.default;
    screenObj.position.set(dst.x, 0, dst.z);
    screenObj.rotation.y = (dst.rot * Math.PI) / 180;
  }

  function updateLighting() {
    const m = MODES[state.mode];
    const openFactor = 1 - state.curtain / 100;
    ambientLight.intensity = 0.54 * (0.55 + 0.45 * m.ambientMul);
    hemiLight.intensity = 0.90 * m.ambientMul * (0.62 + 0.38 * openFactor);
    sunLight.intensity = 1.22 * m.sunMul * (0.12 + 0.88 * openFactor);
    spotMain.intensity = 1.30 * m.spotMul;
    spotMatrix.intensity = 0.95 * m.spotMul;
    spotStage.intensity = 1.10 * m.spotMul;
    screenMeshes.forEach(mat => { mat.emissiveIntensity = m.screenMul; });
  }

  function applyCurtain(pct) {
    state.curtain = pct;
    const rng = document.getElementById('rng-curtain');
    const val = document.getElementById('val-curtain');
    if (rng) rng.value = pct;
    if (val) val.textContent = pct === 0 ? '全开 0%' : pct === 100 ? '全遮光 100%' : `遮光 ${pct}%`;
    // 左右两片布帘从南北两侧（全开各宽 0.38m）向中间对开合拢覆盖整面 4.93m 落地窗
    const halfWin = WIN_LEN / 2;
    const minW = 0.38;
    const curW = minW + (halfWin - minW) * (pct / 100);
    if (curtainLeftGroup) curtainLeftGroup.scale.z = curW;
    if (curtainRightGroup) curtainRightGroup.scale.z = curW;
    updateLighting();
  }

  function applyDeskHeight(h) {
    state.deskH = h;
    const rng = document.getElementById('rng-desk-h');
    const val = document.getElementById('val-desk-h');
    if (rng) rng.value = h;
    const tag = h >= 1.0 ? '站姿演讲' : h >= 0.86 ? '微升沙龙' : '坐姿办公';
    if (val) val.textContent = `${h.toFixed(2)} m ${tag}`;
    if (standingDeskTopGroup) standingDeskTopGroup.position.y = h;
    labelEntries.forEach(it => {
      if (it.obj === deskObj) it.yOffset = h + 0.82;
    });
  }

  function applyScreenInch(inch) {
    state.screenInch = inch;
    const b60 = document.getElementById('btn-scr-60');
    const b86 = document.getElementById('btn-scr-86');
    if (b60) b60.classList.toggle('active', inch === 60);
    if (b86) b86.classList.toggle('active', inch === 86);
    if (screenPanelGroup) {
      // 86 寸真实物理比例 1.36（真实宽 1.958m）
      const sc = inch === 86 ? 1.36 : 1.0;
      screenPanelGroup.scale.set(sc, sc, 1);
      screenPanelGroup.position.y = inch === 86 ? 1.62 : 1.48;
    }
    labelEntries.forEach(it => {
      if (it.obj === screenObj) {
        it.el.textContent = `深灰${inch}寸大屏`;
        it.yOffset = inch === 86 ? 2.58 : 2.22;
      }
    });
  }

  function applyCutaway(enabled) {
    const actualCut = enabled && (state.view === 'orbit' || state.view === 'top');
    cutawayWalls.forEach(w => { w.visible = !actualCut; });
  }

  function applyMode(modeKey, autoJumpView = true) {
    clearSelection();
    if (!MODES[modeKey]) return;
    state.mode = modeKey;
    const m = MODES[modeKey];
    applyCurtain(m.curtain);
    applyDeskHeight(m.deskH);

    if (salonObj) salonObj.visible = m.showSalon;
    moveScreenToPosKey(m.screenPosKey);

    document.querySelectorAll('[data-mode]').forEach(el => {
      el.classList.toggle('active', el.dataset.mode === modeKey);
    });

    if (autoJumpView) {
      if (modeKey === 'live') setView('camA');
      else if (modeKey === 'salon') setView('orbit');
      else if (modeKey === 'keynote') setView('camC');
      else setView('orbit');
    }
    updateLighting();
  }

  // ==================== 11. 镜头平滑飞行与机位预览 ====================
  let camAnim = null;

  function flyTo(posArr, targetArr, fov = 44) {
    camAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
      startTgt: controls.target.clone(),
      endTgt: new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]),
      startFov: camera.fov,
      endFov: fov,
      t: 0
    };
  }

  function updateViewfinder() {
    const vf = document.getElementById('viewfinder');
    if (!vf) return;
    const isCam = state.view.startsWith('cam');
    if (!isCam || !state.showVf) {
      vf.classList.remove('active');
      return;
    }
    const planCfg = PLAN_CONFIGS[state.plan];
    const cfg = planCfg && planCfg.cams[state.view];
    if (!cfg) return;
    const frame = document.getElementById('vf-frame');
    if (frame) frame.className = 'vf-frame ' + cfg.vf;
    const badge = document.getElementById('vf-badge');
    if (badge) badge.textContent = cfg.vf === 'portrait' ? '9:16 竖屏实时取景预览' : '16:9 横屏实时取景预览';
    const lens = document.getElementById('vf-lens');
    if (lens) lens.textContent = cfg.label;
    const hint = document.getElementById('vf-hint');
    if (hint) hint.textContent = cfg.hint;
    const rackNameEl = document.getElementById('vf-rack-name');
    if (rackNameEl) rackNameEl.textContent = planCfg.rackShort || '东侧15机屏墙';
    const hud = document.getElementById('vf-live-hud');
    if (hud) hud.style.display = (state.view === 'camA' || state.view === 'camD') ? 'block' : 'none';
    vf.classList.add('active');
  }

  function setView(viewKey) {
    clearSelection();
    state.view = viewKey;
    document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewKey));

    const inCamView = viewKey.startsWith('cam');
    Object.keys(camRigs).forEach(k => {
      camRigs[k].visible = state.showCams && !inCamView;
    });

    if (viewKey === 'orbit') {
      controls.enabled = true;
      if (salonObj) salonObj.visible = MODES[state.mode].showSalon;
      moveScreenToPosKey(MODES[state.mode].screenPosKey);
      flyTo([1.2, 8.8, 10.8], [0.6, 1.0, -0.1], 44);
    } else if (viewKey === 'top') {
      controls.enabled = true;
      if (salonObj) salonObj.visible = MODES[state.mode].showSalon;
      moveScreenToPosKey(MODES[state.mode].screenPosKey);
      flyTo([0.2, 16.5, 0.01], [0.2, 0.0, 0.0], 44);
    } else if (inCamView) {
      const cfg = PLAN_CONFIGS[state.plan].cams[viewKey];
      if (!cfg) return;
      controls.enabled = false; // 机位取景锁定，防止手划歪
      const rig = camRigs[viewKey];
      const p = rig ? [rig.position.x, rig.position.y, rig.position.z] : cfg.pos;
      let tgt = cfg.look;
      if (rig) {
        rig.updateMatrixWorld(true);
        const dir = new THREE.Vector3(0, 0, 1);
        rig.userData.bodyG.getWorldDirection(dir);
        const tv = rig.position.clone().add(dir.multiplyScalar(4.0));
        tgt = [tv.x, tv.y, tv.z];
      }
      if (viewKey === 'camB') {
        if (salonObj) salonObj.visible = true;
        moveScreenToPosKey('salon');
      } else if (viewKey === 'camC') {
        if (salonObj) salonObj.visible = false;
        moveScreenToPosKey('keynote');
      } else if (viewKey === 'camA' || viewKey === 'camD') {
        if (salonObj) salonObj.visible = MODES[state.mode].showSalon;
        moveScreenToPosKey('live');
      }
      flyTo(p, tgt, cfg.fov);
      // 切入机位自动收起右侧抽屉（不限视口宽度）
      const drawerEl = document.getElementById('drawer');
      if (drawerEl) drawerEl.classList.add('collapsed');
    }
    applyCutaway(state.cutaway);
    updateViewfinder();
  }

  // ==================== 12. 射线点选与 iPad 触控微调 ====================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let isDraggingObj = false;
  let dragOffset = new THREE.Vector3();
  let pointerDownPos = { x: 0, y: 0 };

  function selectObject(obj) {
    clearSelection();
    selectedObj = obj;
    selBoxHelper = new THREE.BoxHelper(obj, 0x38bdf8);
    scene.add(selBoxHelper);
    const insp = document.getElementById('inspector');
    if (insp) insp.classList.add('show');
    refreshInspector();
  }

  function clearSelection() {
    selectedObj = null;
    isDraggingObj = false;
    state.dragMode = false;
    controls.enabled = !state.view.startsWith('cam');
    const dragBtn = document.getElementById('btn-drag-mode');
    if (dragBtn) {
      dragBtn.classList.remove('active');
      dragBtn.textContent = '✋ 开启单指直接拖移';
    }
    if (selBoxHelper) { scene.remove(selBoxHelper); selBoxHelper = null; }
    const insp = document.getElementById('inspector');
    if (insp) insp.classList.remove('show');
  }

  function refreshInspector() {
    if (!selectedObj) return;
    const nameEl = document.getElementById('insp-name');
    const posEl = document.getElementById('insp-pos');
    if (nameEl) nameEl.textContent = '已选：' + selectedObj.userData.label;
    const deg = Math.round(((selectedObj.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
    const fromWest = (selectedObj.position.x + ROOM_W / 2).toFixed(2);
    const fromNorth = (selectedObj.position.z + ROOM_D / 2).toFixed(2);
    if (posEl) posEl.textContent = `距西墙 ${fromWest}m · 距北墙 ${fromNorth}m · 朝向 ${deg}°`;
    if (selBoxHelper) selBoxHelper.update();
  }

  function clampPosition(obj) {
    const isCam = obj.userData && obj.userData.kind === 'camera';
    if (isCam && obj.position.y >= MEZZ_Y) {
      // 二楼机位约束在真实夹层区域及东护栏线上
      obj.position.x = Math.max(-5.20, Math.min(-1.77, obj.position.x));
      obj.position.z = Math.max(-1.65, Math.min(3.35, obj.position.z));
    } else if (isCam) {
      obj.position.x = Math.max(-1.65, Math.min(ROOM_W / 2 - 0.35, obj.position.x));
      obj.position.z = Math.max(-ROOM_D / 2 + 0.35, Math.min(ROOM_D / 2 - 0.35, obj.position.z));
    } else {
      // 一层家具约束在东侧大厅内
      obj.position.x = Math.max(-1.65, Math.min(ROOM_W / 2 - 0.55, obj.position.x));
      obj.position.z = Math.max(-ROOM_D / 2 + 0.45, Math.min(ROOM_D / 2 - 0.45, obj.position.z));
    }
  }

  function getHitSelectable(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visibleTargets = selectables.filter(o => o.visible);
    const hits = raycaster.intersectObjects(visibleTargets, true);
    if (!hits.length) return null;
    let cur = hits[0].object;
    while (cur && !cur.userData.selectable) cur = cur.parent;
    return cur || null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    if (state.dragMode && selectedObj) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      // 动态使用选中物体当前 Y 高度平面求交
      dragPlane.set(new THREE.Vector3(0, 1, 0), -selectedObj.position.y);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
        isDraggingObj = true;
        dragOffset.copy(selectedObj.position).sub(hitPt);
        dragOffset.y = 0;
      }
    }
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!isDraggingObj || !selectedObj) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    dragPlane.set(new THREE.Vector3(0, 1, 0), -selectedObj.position.y);
    const hitPt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
      selectedObj.position.x = hitPt.x + dragOffset.x;
      selectedObj.position.z = hitPt.z + dragOffset.z;
      clampPosition(selectedObj);
      refreshInspector();
      saveOverrides(selectedObj);
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (isDraggingObj) { isDraggingObj = false; return; }
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist < 8 && !state.view.startsWith('cam')) {
      const hit = getHitSelectable(e.clientX, e.clientY);
      if (hit) selectObject(hit);
    }
  });

  // ==================== 13. UI 事件绑定 ====================
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  const drawer = document.getElementById('drawer');
  if (drawer && window.innerWidth < 960) drawer.classList.add('collapsed');
  const btnDrawer = document.getElementById('btn-drawer');
  if (btnDrawer && drawer) {
    btnDrawer.addEventListener('click', () => drawer.classList.toggle('collapsed'));
  }

  const btnExitVf = document.getElementById('btn-exit-vf');
  if (btnExitVf) {
    btnExitVf.addEventListener('click', () => setView('orbit'));
  }

  document.querySelectorAll('.plan-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = Number(btn.dataset.plan);
      if (!PLAN_CONFIGS[pid]) return;
      state.plan = pid;
      document.querySelectorAll('.plan-card').forEach(b => b.classList.toggle('active', Number(b.dataset.plan) === pid));
      buildPlan(pid);
      if (state.view.startsWith('cam')) setView(state.view);
      showToast('已切换：' + PLAN_CONFIGS[pid].name);
    });
  });

  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pk = btn.dataset.preset;
      if (!PRESETS[pk]) return;
      applyPreset(pk);
      showToast('已套用整屋搭配：' + PRESETS[pk].name);
    });
  });

  document.querySelectorAll('[data-deskcolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ck = btn.dataset.deskcolor;
      if (!DESK_COLORS[ck]) return;
      applyDeskColor(ck, true);
      showToast('办公桌已切换为：' + DESK_COLORS[ck].name);
    });
  });

  document.querySelectorAll('[data-chaircolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ck = btn.dataset.chaircolor;
      if (!CHAIR_COLORS[ck]) return;
      applyChairColor(ck, true);
      showToast('椅子与沙龙凳已切换为：' + CHAIR_COLORS[ck].name);
    });
  });

  document.querySelectorAll('[data-carpetcolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ck = btn.dataset.carpetcolor;
      if (!CARPET_COLORS[ck]) return;
      applyCarpetColor(ck, true);
      showToast('地毯已切换为：' + CARPET_COLORS[ck].name);
    });
  });

  document.querySelectorAll('[data-scrcolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sk = btn.dataset.scrcolor;
      if (!SCREEN_THEMES[sk]) return;
      applyScreenColor(sk, true);
      showToast('屏幕色彩已切换为：' + SCREEN_THEMES[sk].name);
    });
  });

  document.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mk = btn.dataset.mode;
      if (!MODES[mk]) return;
      applyMode(mk, true);
      showToast('已切换模式：' + MODES[mk].name);
    });
  });

  document.querySelectorAll('.cam-btn').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  const rngDeskH = document.getElementById('rng-desk-h');
  if (rngDeskH) rngDeskH.addEventListener('input', e => applyDeskHeight(parseFloat(e.target.value)));
  const rngCurtain = document.getElementById('rng-curtain');
  if (rngCurtain) rngCurtain.addEventListener('input', e => applyCurtain(parseInt(e.target.value, 10)));
  const btnScr60 = document.getElementById('btn-scr-60');
  if (btnScr60) btnScr60.addEventListener('click', () => { applyScreenInch(60); showToast('深灰大屏已切为 60 英寸比例'); });
  const btnScr86 = document.getElementById('btn-scr-86');
  if (btnScr86) btnScr86.addEventListener('click', () => { applyScreenInch(86); showToast('深灰大屏已切为 86 英寸比例'); });

  function bindSwitch(id, onToggle) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', () => {
      const next = !el.classList.contains('on');
      el.classList.toggle('on', next);
      onToggle(next);
    });
  }
  bindSwitch('sw-cams', v => {
    state.showCams = v;
    const inCamView = state.view.startsWith('cam');
    Object.keys(camRigs).forEach(k => { camRigs[k].visible = v && !inCamView; });
  });
  bindSwitch('sw-labels', v => { state.showLabels = v; });
  bindSwitch('sw-cutaway', v => { state.cutaway = v; applyCutaway(v); });
  bindSwitch('sw-vf', v => { state.showVf = v; updateViewfinder(); });

  const inspClose = document.getElementById('insp-close');
  if (inspClose) inspClose.addEventListener('click', clearSelection);
  document.querySelectorAll('[data-move]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!selectedObj) return;
      const [dx, dz] = btn.dataset.move.split(',').map(Number);
      selectedObj.position.x += dx;
      selectedObj.position.z += dz;
      clampPosition(selectedObj);
      refreshInspector();
      saveOverrides(selectedObj);
    });
  });
  document.querySelectorAll('[data-rot]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!selectedObj) return;
      selectedObj.rotation.y += (Number(btn.dataset.rot) * Math.PI) / 180;
      refreshInspector();
      saveOverrides(selectedObj);
    });
  });
  const btnDragMode = document.getElementById('btn-drag-mode');
  if (btnDragMode) {
    btnDragMode.addEventListener('click', (e) => {
      if (!selectedObj) return;
      state.dragMode = !state.dragMode;
      controls.enabled = !state.dragMode && !state.view.startsWith('cam');
      e.target.classList.toggle('active', state.dragMode);
      e.target.textContent = state.dragMode ? '✅ 拖移中（点此恢复旋转）' : '✋ 开启单指直接拖移';
      showToast(state.dragMode ? '已锁定视角：单指直接拖动选中家具' : '已恢复视角旋转');
    });
  }

  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      try { localStorage.removeItem(storageKey(state.plan)); } catch {}
      buildPlan(state.plan);
      if (state.view !== 'orbit') setView(state.view);
      showToast('已恢复本方案默认布局');
    });
  }

  const btnExport = document.getElementById('btn-export');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const presetLabel = state.preset && PRESETS[state.preset] ? PRESETS[state.preset].name : '自定义混搭';
      const lines = [
        `【深圳办公室3D微调结果 V5】`,
        `当前方案：${PLAN_CONFIGS[state.plan].name}`,
        `整屋软装搭配：${presetLabel}`,
        `新购办公桌色：${DESK_COLORS[state.deskColor].name}（原房硬装与自有设备锁定）`,
        `椅子与沙龙凳色：${CHAIR_COLORS[state.chairColor].name}`,
        `地毯颜色：${CARPET_COLORS[state.carpetColor].name}`,
        `屏幕显示色彩：${SCREEN_THEMES[state.screenColor].name}`,
        `场景与硬件：${MODES[state.mode].name} · 米白升降桌高 ${state.deskH.toFixed(2)}m · 深灰外壳大屏 ${state.screenInch}英寸 · 遮光帘 ${state.curtain}%`
      ];
      selectables.forEach(obj => {
        const fx = (obj.position.x + ROOM_W / 2).toFixed(2);
        const fz = (obj.position.z + ROOM_D / 2).toFixed(2);
        const deg = Math.round(((obj.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
        const visTag = obj.visible ? '' : '（当前隐藏）';
        lines.push(`- ${obj.userData.label}${visTag}：距西墙 ${fx}m，距北墙 ${fz}m，朝向 ${deg}°`);
      });
      const text = lines.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('已复制坐标与整屋配色，直接粘回群里即可')).catch(() => prompt('请全选复制：', text));
      } else {
        prompt('请全选复制：', text);
      }
    });
  }

  // ==================== 14. 渲染循环（含 2D 标签防叠字与抽屉裁切避让） ====================
  const projVec = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (camAnim) {
      camAnim.t = Math.min(1, camAnim.t + 0.065);
      const k = 1 - Math.pow(1 - camAnim.t, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, k);
      controls.target.lerpVectors(camAnim.startTgt, camAnim.endTgt, k);
      camera.fov = camAnim.startFov + (camAnim.endFov - camAnim.startFov) * k;
      camera.updateProjectionMatrix();
      if (camAnim.t >= 1) camAnim = null;
    }
    controls.update();
    if (selBoxHelper) selBoxHelper.update();
    renderer.render(scene, camera);

    const w = window.innerWidth, h = window.innerHeight;
    const hideAll = !state.showLabels || state.view.startsWith('cam');
    const drawerOpen = Boolean(drawer && !drawer.classList.contains('collapsed'));
    const placed = [];

    for (let i = 0; i < labelEntries.length; i++) {
      const item = labelEntries[i];
      if (hideAll || !item.obj.visible) {
        item.el.style.opacity = '0';
        continue;
      }
      projVec.setFromMatrixPosition(item.obj.matrixWorld);
      projVec.y += item.yOffset;
      projVec.project(camera);
      if (projVec.z > 1 || projVec.z < -1) {
        item.el.style.opacity = '0';
        continue;
      }
      const sx = (projVec.x * 0.5 + 0.5) * w;
      let sy = (-projVec.y * 0.5 + 0.5) * h;

      // 右侧抽屉展开时，自动隐藏被抽屉挡住或贴边裁切的标签
      if (drawerOpen && sx > w - 355) {
        item.el.style.opacity = '0';
        continue;
      }
      if (sx < 24 || sx > w - 24 || sy < 52 || sy > h - 64) {
        item.el.style.opacity = '0';
        continue;
      }

      // 2D AABB 避让逻辑：相交则 Y 轴错开 24px
      const bw = item.el.offsetWidth || 86;
      const bh = 22;
      for (let step = 0; step < 5; step++) {
        let hit = false;
        for (let j = 0; j < placed.length; j++) {
          const p = placed[j];
          if (Math.abs(sx - p.x) < (bw + p.w) * 0.5 + 6 && Math.abs(sy - p.y) < bh + 2) {
            sy = sy > 88 ? sy - 24 : sy + 24;
            hit = true;
            break;
          }
        }
        if (!hit) break;
      }
      placed.push({ x: sx, y: sy, w: bw });

      item.el.style.left = sx + 'px';
      item.el.style.top = sy + 'px';
      item.el.style.opacity = '1';
    }
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ==================== 15. 启动初始化与 URL 参数解析 ====================
  const sp = new URLSearchParams(window.location.search);
  const initPlan = [1, 2, 3].includes(Number(sp.get('plan'))) ? Number(sp.get('plan')) : 3;
  const qPreset = sp.get('preset');
  const validPreset = PRESETS[qPreset] ? qPreset : null;

  let initDesk   = validPreset ? PRESETS[validPreset].desk   : PRESETS.geek_bw.desk;
  let initChair  = validPreset ? PRESETS[validPreset].chair  : PRESETS.geek_bw.chair;
  let initCarpet = validPreset ? PRESETS[validPreset].carpet : PRESETS.geek_bw.carpet;
  let initScr    = validPreset ? PRESETS[validPreset].scr    : PRESETS.geek_bw.scr;
  let initPreset = validPreset || 'geek_bw';

  if (DESK_COLORS[sp.get('desk')])     { initDesk   = sp.get('desk');   initPreset = null; }
  if (CHAIR_COLORS[sp.get('chair')])   { initChair  = sp.get('chair');  initPreset = null; }
  if (CARPET_COLORS[sp.get('carpet')]) { initCarpet = sp.get('carpet'); initPreset = null; }
  if (SCREEN_THEMES[sp.get('scr')])    { initScr    = sp.get('scr');    initPreset = null; }

  const initMode = MODES[sp.get('mode')] ? sp.get('mode') : 'office';
  const initView = sp.get('view') || 'orbit';

  state.plan = initPlan;
  state.preset = initPreset;
  state.deskColor = initDesk;
  state.chairColor = initChair;
  state.carpetColor = initCarpet;
  state.screenColor = initScr;
  state.mode = initMode;

  document.querySelectorAll('.plan-card').forEach(b => b.classList.toggle('active', Number(b.dataset.plan) === initPlan));
  redrawAllScreens(initScr, initPlan);
  buildPlan(initPlan);

  if (initView !== 'orbit') {
    setView(initView);
    if (camAnim) {
      camera.position.copy(camAnim.endPos);
      controls.target.copy(camAnim.endTgt);
      camera.fov = camAnim.endFov;
      camera.updateProjectionMatrix();
      controls.update();
      camAnim = null;
    }
  }
  animate();
})();
