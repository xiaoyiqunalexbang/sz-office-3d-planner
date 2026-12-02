/* 深圳新办公室 3D 交互空间规划器 V3 定制版
 * 核心升级：
 * 1. 默认启动进入厂长拍板【方案三】：砍掉北东算力架，东侧单组 15 台紧凑三层（3×5）无椅算力屏墙
 * 2. 厂长米白电动升降桌移入北东隐蔽角落，沙龙客背对不看见；直播时面对东北手写大屏 + 东侧15台屏墙
 * 3. 沙龙观众席大扩容至 20 座（4排×5列），通道宽敞零穿模
 * 4. 全面升级多维度配色：8种新购办公桌色 + 8种椅凳色 + 5种地毯色（含无地毯） + 6种屏幕色 + 6套一键整屋软装搭配
 * 5. 原房硬装与自有设备（米白升降桌 + 深灰外壳手写大屏）永久锁定真实外观不改色
 */
(function () {
  'use strict';

  // ==================== 1. 真实物理尺寸（11550mm x 6950mm） ====================
  const ROOM_W = 11.55; // X: -5.775 (西) ~ +5.775 (东落地窗)
  const ROOM_D = 6.95;  // Z: -3.475 (北墙) ~ +3.475 (南墙)
  const ROOM_H = 5.20;  // 挑空层高
  const WEST_X = -1.65; // 西侧复式与东侧挑空大厅分界
  const MEZZ_Y = 2.65;  // 二层夹层楼板高

  // ==================== 2. 多维度软装配色系统（绝不改原房硬装与自有设备） ====================
  // 2.1 新购办公桌配色（8种：算力屏墙框架/台面 + 员工3工位）
  const DESK_COLORS = {
    charcoal:  { name: '哑光炭黑',   top: 0x252932, leg: 0x161920, rack: 0x1c2028 },
    walnut:    { name: '深胡桃木',   top: 0x5c3d28, leg: 0x1c1c20, rack: 0x252220 },
    ivory:     { name: '极简柔白',   top: 0xefede7, leg: 0xcbd0d8, rack: 0xd9dde4 },
    oak:       { name: '温润浅橡木', top: 0xc29b70, leg: 0x2a2d34, rack: 0x333740 },
    spacegray: { name: '深空枪灰',   top: 0x47505e, leg: 0x20252e, rack: 0x2c323e },
    smokedoak: { name: '烟熏黑橡',   top: 0x3d332c, leg: 0x181615, rack: 0x26211d },
    mistgray:  { name: '柔雾浅灰',   top: 0x9aa3b2, leg: 0x3e4552, rack: 0x525a68 },
    ashwood:   { name: '日式白蜡木', top: 0xd6c3a5, leg: 0xd8dde4, rack: 0xbec5cf }
  };

  // 2.2 椅子与沙龙凳配色（8种：老板主椅 + 员工3把工学椅 + 沙龙20座观众椅）
  const CHAIR_COLORS = {
    charcoal: { name: '炭黑',       hex: 0x22262f },
    caramel:  { name: '焦糖马鞍棕', hex: 0xa65e32 },
    oatmeal:  { name: '燕麦米灰',   hex: 0xb8b0a4 },
    navy:     { name: '午夜藏蓝',   hex: 0x263b5e },
    olive:    { name: '复古橄榄绿', hex: 0x4d5d46 },
    mocha:    { name: '高级暖咖',   hex: 0x6b4e3d },
    silver:   { name: '极简浅云灰', hex: 0x9aa3b2 },
    burgundy: { name: '勃艮第酒红', hex: 0x6e2c35 }
  };

  // 2.3 地毯配色（5种：none 直接隐藏地毯露出原房浅灰地砖）
  const CARPET_COLORS = {
    slate:    { name: '深岩灰',           hex: 0x3b4250 },
    fog:      { name: '浅雾灰',           hex: 0xa8b0bc },
    sand:     { name: '暖沙米',           hex: 0xc6b9a6 },
    midnight: { name: '午夜藏蓝',         hex: 0x25324a },
    none:     { name: '无地毯(原房地砖)', hex: null }
  };

  // 2.4 屏幕显示色彩主题（6种：15台算力屏 + 员工/主控屏 + 手写大屏独立可调）
  const SCREEN_THEMES = {
    cyan: {
      name: '冰蓝科技',
      bg: '#070c16',
      panel: '#0f172a',
      primary: '#38bdf8',
      secondary: '#818cf8',
      accent: '#22d3ee',
      text: '#e2e8f0',
      wbBg: '#0c1220',
      wbText: '#ffffff',
      wbAccent: '#38bdf8',
      glowHex: 0x38bdf8
    },
    green: {
      name: '矩阵极客绿',
      bg: '#050d08',
      panel: '#0a1c12',
      primary: '#22c55e',
      secondary: '#4ade80',
      accent: '#86efac',
      text: '#dcfce7',
      wbBg: '#07140d',
      wbText: '#ecfdf5',
      wbAccent: '#22c55e',
      glowHex: 0x22c55e
    },
    gold: {
      name: '黑金琥珀',
      bg: '#110d08',
      panel: '#1f170d',
      primary: '#f59e0b',
      secondary: '#fbbf24',
      accent: '#fb923c',
      text: '#fef3c7',
      wbBg: '#14100a',
      wbText: '#fffbeb',
      wbAccent: '#f59e0b',
      glowHex: 0xf59e0b
    },
    bw: {
      name: '黑白板书',
      bg: '#0d0e11',
      panel: '#181a20',
      primary: '#f8fafc',
      secondary: '#cbd5e1',
      accent: '#94a3b8',
      text: '#ffffff',
      wbBg: '#111215',
      wbText: '#ffffff',
      wbAccent: '#e2e8f0',
      glowHex: 0xe2e8f0
    },
    purple: {
      name: '霓虹紫电',
      bg: '#0c0718',
      panel: '#170f2e',
      primary: '#a855f7',
      secondary: '#38bdf8',
      accent: '#e879f9',
      text: '#f3e8ff',
      wbBg: '#110a22',
      wbText: '#faf5ff',
      wbAccent: '#c084fc',
      glowHex: 0xa855f7
    },
    aurora: {
      name: '极光青白',
      bg: '#061218',
      panel: '#0d222c',
      primary: '#2dd4bf',
      secondary: '#e0f2fe',
      accent: '#38bdf8',
      text: '#f0fdfa',
      wbBg: '#091820',
      wbText: '#ffffff',
      wbAccent: '#2dd4bf',
      glowHex: 0x2dd4bf
    }
  };

  // 2.5 一键整屋软装搭配预设（6套）
  const PRESETS = {
    geek_bw:     { name: '极简黑白极客', desk: 'charcoal',  chair: 'charcoal', carpet: 'slate',    scr: 'cyan' },
    walnut_gold: { name: '胡桃黑金商务', desk: 'walnut',    chair: 'caramel',  carpet: 'sand',     scr: 'gold' },
    cream_pure:  { name: '奶油米白通透', desk: 'ivory',     chair: 'oatmeal',  carpet: 'fog',      scr: 'bw' },
    oak_salon:   { name: '暖木森系沙龙', desk: 'oak',       chair: 'olive',    carpet: 'sand',     scr: 'green' },
    navy_tech:   { name: '深蓝科技指挥', desk: 'spacegray', chair: 'navy',     carpet: 'midnight', scr: 'purple' },
    mocha_lux:   { name: '暖咖意式轻奢', desk: 'smokedoak', chair: 'mocha',    carpet: 'sand',     scr: 'gold' }
  };

  // ==================== 3. 四大场景模式 ====================
  const MODES = {
    office: {
      name: '日常办公',
      curtain: 0,
      deskH: 0.76,
      ambientMul: 1.0,
      sunMul: 1.15,
      spotMul: 0.65,
      screenMul: 0.88,
      showSalon: false,
      screenPosKey: 'default'
    },
    live: {
      name: '直播模式',
      curtain: 85,
      deskH: 0.78,
      ambientMul: 0.44,
      sunMul: 0.16,
      spotMul: 1.45,
      screenMul: 1.38,
      showSalon: false,
      screenPosKey: 'live'
    },
    salon: {
      name: '沙龙模式',
      curtain: 35,
      deskH: 0.92,
      ambientMul: 0.92,
      sunMul: 0.72,
      spotMul: 1.15,
      screenMul: 1.0,
      showSalon: true,
      screenPosKey: 'salon'
    },
    keynote: {
      name: '年度演讲',
      curtain: 100,
      deskH: 1.12,
      ambientMul: 0.38,
      sunMul: 0.08,
      spotMul: 1.65,
      screenMul: 1.30,
      showSalon: false,
      screenPosKey: 'keynote'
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

  function redrawAllScreens(themeKey) {
    const st = SCREEN_THEMES[themeKey] || SCREEN_THEMES.cyan;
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
      g.fillText(variant === 0 ? 'COMPUTE WALL · 15 NODES ONLINE' : variant === 1 ? 'AI AGENT TELEMETRY · LIVE' : 'MULTI-MODEL CLUSTER · RUNNING', 70, 18);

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
        g.fillText('15台三层算力屏墙实时吞吐', 22, 104);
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
    wg.font = 'bold 44px "PingFang SC", sans-serif';
    wg.fillText('一人公司 × 15台三层算力屏墙核心架构', 64, 96);
    wg.fillStyle = st.wbAccent;
    wg.fillRect(64, 118, 410, 5);

    const boxes = [
      { x: 64,  y: 175, w: 260, h: 145, t: '01 · 满屏直播间', s: '东北角大屏 + 15台三层屏墙' },
      { x: 382, y: 175, w: 260, h: 145, t: '02 · 15台算力墙', s: '3层×5列无人值守全天候并行' },
      { x: 700, y: 175, w: 260, h: 145, t: '03 · 20座沙龙厅', s: '南墙白墙免逆光高客单转化' }
    ];
    boxes.forEach((b, idx) => {
      wg.strokeStyle = idx === 1 ? st.wbAccent : 'rgba(255,255,255,0.55)';
      wg.lineWidth = 3;
      wg.strokeRect(b.x, b.y, b.w, b.h);
      wg.fillStyle = st.wbText;
      wg.font = 'bold 26px "PingFang SC", sans-serif';
      wg.fillText(b.t, b.x + 20, b.y + 56);
      wg.fillStyle = 'rgba(255,255,255,0.78)';
      wg.font = '19px "PingFang SC", sans-serif';
      wg.fillText(b.s, b.x + 20, b.y + 104);
      if (idx < 2) {
        wg.strokeStyle = st.wbAccent;
        wg.lineWidth = 4;
        wg.beginPath(); wg.moveTo(b.x + b.w + 8, b.y + 72); wg.lineTo(b.x + b.w + 50, b.y + 72); wg.stroke();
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
  camera.position.set(1.8, 9.2, 11.2);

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
  controls.target.set(1.6, 0.8, -0.1);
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
  spotMain.position.set(0.8, 4.9, -0.2);
  spotMain.target.position.set(2.4, 0.8, -1.6);
  scene.add(spotMain, spotMain.target);

  const spotMatrix = new THREE.SpotLight(0x38bdf8, 0.78, 14, Math.PI / 2.5, 0.65, 1.2);
  spotMatrix.position.set(3.2, 4.9, -0.2);
  spotMatrix.target.position.set(5.0, 1.1, 0.05);
  scene.add(spotMatrix, spotMatrix.target);

  const spotStage = new THREE.SpotLight(0xfff1dc, 0.95, 14, Math.PI / 2.8, 0.6, 1.2);
  spotStage.position.set(1.95, 4.8, 1.4);
  spotStage.target.position.set(1.95, 1.2, 2.8);
  scene.add(spotStage, spotStage.target);

  // 原房硬装材质与自有设备固定材质（永久锁定按实景，不随任何配色改变！）
  const FIXED_MAT = {
    wallWhite: new THREE.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.88, metalness: 0.01 }),
    wallSoft: new THREE.MeshStandardMaterial({ color: 0xe7e9ed, roughness: 0.86 }),
    floorTile: new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.42, metalness: 0.04 }),
    mezzWood: new THREE.MeshStandardMaterial({ color: 0x9b724a, roughness: 0.64 }),
    skirting: new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5 }),
    barSlat: new THREE.MeshStandardMaterial({ color: 0x8a7562, roughness: 0.72 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x432e20, roughness: 0.6 }),
    whiteMarble: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.28 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.38, metalness: 0.68 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9ec5e8, transparent: true, opacity: 0.22, roughness: 0.1 }),
    frostedGlass: new THREE.MeshStandardMaterial({ color: 0xdbe3ec, transparent: true, opacity: 0.5, roughness: 0.35 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.28, metalness: 0.85 }),
    curtain: new THREE.MeshStandardMaterial({ color: 0x3b4250, roughness: 0.92, side: THREE.DoubleSide }),
    sofa2F: new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.86 }),
    blanket: new THREE.MeshStandardMaterial({ color: 0xe8d9c5, roughness: 0.92 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xc97340, roughness: 0.85 }),
    // 自有两件核心装备（永久锁定真实颜色！）
    bossDeskIvoryTop: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.52, metalness: 0.04 }),
    bossDeskIvoryLeg: new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.45, metalness: 0.2 }),
    screenDarkGrayShell: new THREE.MeshStandardMaterial({ color: 0x3c414d, roughness: 0.42, metalness: 0.55 }),
    salonChairLeg: new THREE.MeshStandardMaterial({ color: 0x272c35, roughness: 0.4, metalness: 0.65 })
  };

  // 可换色的新购办公桌材质（8色）
  const DESK_MAT = {
    top: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.top, roughness: 0.56, metalness: 0.06 }),
    leg: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.leg, roughness: 0.42, metalness: 0.58 }),
    rack: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.rack, roughness: 0.45, metalness: 0.52 })
  };

  // 可换色的椅子与沙龙凳材质（8色：同时控制老板主椅 + 员工3把工学椅 + 沙龙20座观众椅）
  const CHAIR_MAT = {
    seat: new THREE.MeshStandardMaterial({ color: CHAIR_COLORS.charcoal.hex, roughness: 0.72, metalness: 0.04 })
  };

  // 可换色的地毯材质（5色含无地毯）
  const CARPET_MAT = new THREE.MeshStandardMaterial({ color: CARPET_COLORS.slate.hex, roughness: 0.95 });

  // ==================== 6. 构建原房 1:1 真实建筑本体 ====================
  const archGroup = new THREE.Group();
  scene.add(archGroup);
  const cutawayWalls = [];
  let curtainMesh = null;

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function buildArchitecture() {
    // 一层原房浅灰白瓷砖地板
    addBox(archGroup, ROOM_W, 0.14, ROOM_D, 0, -0.07, 0, FIXED_MAT.floorTile, false, true);
    const grid = new THREE.GridHelper(12, 12, 0x94a3b8, 0xcbd5e1);
    grid.position.set(0.2, 0.003, 0);
    grid.material.opacity = 0.24;
    grid.material.transparent = true;
    archGroup.add(grid);

    // 四周原房纯白墙面 + 黑色细踢脚线
    const t = 0.2;
    addBox(archGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, -ROOM_D / 2 - t / 2, FIXED_MAT.wallWhite, true, true); // 北墙
    addBox(archGroup, ROOM_W, 0.10, 0.025, 0, 0.05, -ROOM_D / 2 + 0.012, FIXED_MAT.skirting, false, false);
    addBox(archGroup, t, ROOM_H, ROOM_D, -ROOM_W / 2 - t / 2, ROOM_H / 2, 0, FIXED_MAT.wallWhite, true, true); // 西墙

    const southWall = addBox(archGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, ROOM_D / 2 + t / 2, FIXED_MAT.wallWhite, false, true);
    cutawayWalls.push(southWall);
    addBox(archGroup, ROOM_W + t * 2, 0.20, t, 0, 0.10, ROOM_D / 2 + t / 2, FIXED_MAT.wallSoft, false, true);

    // 东北角原房深胡桃木黑框玻璃通顶展示柜
    addBox(archGroup, 0.55, 4.7, 1.38, ROOM_W / 2 - 0.28, 2.35, -2.76, FIXED_MAT.woodDark, true, true);
    addBox(archGroup, 0.04, 4.5, 1.26, ROOM_W / 2 - 0.56, 2.35, -2.76, FIXED_MAT.glass, false, false);
    for (let sy = 0.8; sy <= 3.6; sy += 0.7) {
      addBox(archGroup, 0.48, 0.03, 1.28, ROOM_W / 2 - 0.28, sy, -2.76, FIXED_MAT.gold, false, false);
    }

    // 东侧 5.52m 通高黑框玻璃幕墙
    const winLen = 5.52;
    const winCz = -2.05 + winLen / 2;
    addBox(archGroup, 0.06, ROOM_H - 0.3, winLen, ROOM_W / 2 + 0.03, ROOM_H / 2, winCz, FIXED_MAT.glass, false, false);
    for (let z = -2.05; z <= 3.5; z += 1.38) {
      addBox(archGroup, 0.12, ROOM_H, 0.08, ROOM_W / 2 + 0.04, ROOM_H / 2, z, FIXED_MAT.darkMetal, false, false);
    }
    addBox(archGroup, 0.12, 0.10, winLen, ROOM_W / 2 + 0.04, 3.3, winCz, FIXED_MAT.darkMetal, false, false);
    addBox(archGroup, 0.14, 0.16, winLen, ROOM_W / 2 + 0.04, 0.08, winCz, FIXED_MAT.darkMetal, false, false);

    // 窗外天光与绿植
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshBasicMaterial({ color: 0x6ba4d9, side: THREE.DoubleSide }));
    skyPlane.rotation.y = -Math.PI / 2;
    skyPlane.position.set(ROOM_W / 2 + 3.2, 3.2, 0.6);
    archGroup.add(skyPlane);
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x4b8f52, roughness: 0.9 });
    for (let i = 0; i < 3; i++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.95 + i * 0.15, 12, 10), treeMat);
      bush.position.set(ROOM_W / 2 + 1.8, 1.3 + (i % 2) * 0.4, -0.5 + i * 1.9);
      archGroup.add(bush);
    }

    // 电动遮光卷帘
    curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(winLen - 0.12, ROOM_H - 0.3), FIXED_MAT.curtain);
    curtainMesh.rotation.y = -Math.PI / 2;
    curtainMesh.position.set(ROOM_W / 2 - 0.06, ROOM_H - 0.15, winCz);
    curtainMesh.scale.y = 0.02;
    archGroup.add(curtainMesh);
    addBox(archGroup, 0.24, 0.18, winLen, ROOM_W / 2 - 0.12, ROOM_H - 0.12, winCz, FIXED_MAT.darkMetal, false, false);

    // 挑空纯白吊顶与线性灯带
    const ceilGroup = new THREE.Group();
    addBox(ceilGroup, ROOM_W, 0.15, ROOM_D, 0, ROOM_H + 0.075, 0, FIXED_MAT.wallWhite, false, false);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    addBox(ceilGroup, 6.2, 0.04, 0.07, 2.0, ROOM_H - 0.04, -1.6, ledMat, false, false);
    addBox(ceilGroup, 6.2, 0.04, 0.07, 2.0, ROOM_H - 0.04, 1.6, ledMat, false, false);
    archGroup.add(ceilGroup);
    cutawayWalls.push(ceilGroup);

    // 西侧一层原房结构：门厅、楼梯、厨房、竖格栅大理石吧台、外卫、高柜
    addBox(archGroup, 2.8, 2.56, 0.16, -4.2, 1.28, -1.75, FIXED_MAT.wallWhite);
    addBox(archGroup, 0.08, 2.2, 1.0, -ROOM_W / 2 + 0.05, 1.1, -2.55, FIXED_MAT.woodDark);
    for (let i = 0; i < 12; i++) {
      addBox(archGroup, 1.05, 0.22, 0.25, -5.15, 0.11 + i * 0.22, -1.35 + i * 0.24, FIXED_MAT.woodDark);
    }
    addBox(archGroup, 0.65, 0.88, 3.0, -4.15, 0.44, -0.05, FIXED_MAT.wallSoft);
    addBox(archGroup, 0.68, 0.05, 3.04, -4.15, 0.90, -0.05, FIXED_MAT.whiteMarble);
    addBox(archGroup, 0.42, 0.72, 2.6, -4.25, 2.02, -0.05, FIXED_MAT.woodDark);
    addBox(archGroup, 0.68, 1.92, 0.72, -4.15, 0.96, -1.3, FIXED_MAT.darkMetal);

    // 开放式竖格栅大理石吧台 + 3 高脚凳
    addBox(archGroup, 0.62, 1.02, 2.65, -2.05, 0.51, 0.05, FIXED_MAT.barSlat);
    for (let z = -1.2; z <= 1.3; z += 0.11) {
      addBox(archGroup, 0.03, 0.98, 0.04, -1.73, 0.51, z, FIXED_MAT.woodDark, false, false);
    }
    addBox(archGroup, 0.74, 0.06, 2.75, -2.02, 1.04, 0.05, FIXED_MAT.whiteMarble);
    [-0.75, 0.05, 0.85].forEach(bz => {
      addBox(archGroup, 0.34, 0.05, 0.34, -1.52, 0.72, bz, FIXED_MAT.darkMetal);
      addBox(archGroup, 0.04, 0.72, 0.04, -1.52, 0.36, bz, FIXED_MAT.darkMetal);
    });

    // 外卫隔断与 2.56m 高柜（紧贴二层楼板绝不穿模）
    addBox(archGroup, 3.85, 2.56, 0.14, -3.85, 1.28, 1.65, FIXED_MAT.wallWhite);
    addBox(archGroup, 0.14, 2.56, 1.82, -1.92, 1.28, 2.56, FIXED_MAT.wallWhite);
    addBox(archGroup, 0.62, 2.56, 1.4, -2.05, 1.28, 2.72, FIXED_MAT.woodDark);

    // 二层夹层 21.4㎡ + 原木地板 + 黑框磨砂玻璃护栏
    const mezzW = WEST_X - (-ROOM_W / 2);
    const mezzCx = -ROOM_W / 2 + mezzW / 2;
    addBox(archGroup, mezzW, 0.18, ROOM_D, mezzCx, MEZZ_Y - 0.09, 0, FIXED_MAT.mezzWood, true, true);
    addBox(archGroup, 0.04, 1.02, ROOM_D - 0.2, WEST_X - 0.04, MEZZ_Y + 0.51, 0, FIXED_MAT.frostedGlass, false, false);
    addBox(archGroup, 0.08, 0.06, ROOM_D - 0.1, WEST_X - 0.04, MEZZ_Y + 1.04, 0, FIXED_MAT.darkMetal);
    for (let z = -3.2; z <= 3.2; z += 1.6) {
      addBox(archGroup, 0.06, 1.05, 0.06, WEST_X - 0.04, MEZZ_Y + 0.52, z, FIXED_MAT.darkMetal);
    }

    // 二楼茶歇长桌 + 午休贵妃椅
    addBox(archGroup, 1.15, 0.05, 1.9, -2.95, MEZZ_Y + 0.72, 0.85, FIXED_MAT.woodDark);
    [[-3.42, 0.05], [-2.48, 0.05], [-3.42, 1.65], [-2.48, 1.65]].forEach(([lx, lz]) => {
      addBox(archGroup, 0.07, 0.72, 0.07, lx, MEZZ_Y + 0.36, lz, FIXED_MAT.darkMetal);
    });
    addBox(archGroup, 0.52, 0.04, 0.36, -2.95, MEZZ_Y + 0.76, 0.85, FIXED_MAT.darkMetal);
    [-0.35, 0.35].forEach(dz => {
      addBox(archGroup, 0.42, 0.44, 0.42, -3.82, MEZZ_Y + 0.22, 0.85 + dz, FIXED_MAT.sofa2F);
      addBox(archGroup, 0.42, 0.44, 0.42, -2.10, MEZZ_Y + 0.22, 0.85 + dz, FIXED_MAT.sofa2F);
    });
    addBox(archGroup, 1.85, 0.38, 0.88, -3.45, MEZZ_Y + 0.19, -2.15, FIXED_MAT.sofa2F);
    addBox(archGroup, 0.28, 0.65, 0.88, -4.25, MEZZ_Y + 0.42, -2.15, FIXED_MAT.sofa2F);
    addBox(archGroup, 0.34, 0.18, 0.42, -4.02, MEZZ_Y + 0.46, -2.15, FIXED_MAT.pillow);
    addBox(archGroup, 0.75, 0.06, 0.78, -2.95, MEZZ_Y + 0.41, -2.15, FIXED_MAT.blanket);

    // 原房地面 3 处金色地插
    [0.85, 1.95, 3.05].forEach(gx => {
      addBox(archGroup, 0.22, 0.015, 0.22, gx, 0.008, -1.15, FIXED_MAT.gold, false, false);
    });

    // 尺寸参考边线 (11.55m x 6.95m)
    const dimMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 });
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
    const mw = isTier3 ? 0.46 : isCompact ? 0.48 : 0.56;
    const mh = isTier3 ? 0.255 : isCompact ? 0.29 : 0.34;
    const standClear = isTier3 ? 0.045 : 0.11;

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

  // 【V3 核心】紧凑多层无椅算力屏墙（支持 2 层双层架 与 3 层 × 5 列 = 15 台零椅子立体屏墙）
  function createThreeTierComputeWall(name, length = 2.75, depth = 0.62, cols = 5) {
    return createCompactComputeRack(name, length, depth, cols, false, 3, cols * 3);
  }

  function createCompactComputeRack(name, length, depth, colsPerRow, isDoubleSided, tiers = 2, maxCount = null) {
    const group = new THREE.Group();
    const isThreeTier = tiers === 3 && !isDoubleSided;
    const deskH = isThreeTier ? 0.72 : 0.74;
    const shelf2H = isThreeTier ? 1.08 : 1.15;
    const shelf3H = 1.44;
    const lx = length / 2 - 0.10;

    // 底层主桌面 + 三段钢架腿 + 隐藏式理线供电槽
    addBox(group, length, 0.042, depth, 0, deskH, 0, DESK_MAT.top);
    addBox(group, 0.055, deskH, depth - 0.08, -lx, deskH / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, deskH, depth - 0.08, lx, deskH / 2, 0, DESK_MAT.leg);
    if (length > 2.2) addBox(group, 0.055, deskH, depth - 0.08, 0, deskH / 2, 0, DESK_MAT.leg);
    addBox(group, length - 0.2, 0.10, 0.14, 0, deskH - 0.10, 0, DESK_MAT.rack, false, false);

    let placed = 0;
    const canPlace = () => (maxCount == null || placed < maxCount);
    const step = (length - 0.16) / colsPerRow;
    const startX = -(length - 0.16) / 2 + step / 2;

    if (isThreeTier) {
      // 3层紧凑发光屏墙（总高约 1.76m，屏幕全部朝向 +Z）
      const s2Depth = 0.34, s2Z = -0.10;
      const s3Depth = 0.30, s3Z = -0.13;
      addBox(group, length - 0.06, 0.03, s2Depth, 0, shelf2H, s2Z, DESK_MAT.top);
      addBox(group, length - 0.06, 0.03, s3Depth, 0, shelf3H, s3Z, DESK_MAT.top);

      // 4 根垂直立柱 + 背部横梁加固（屏幕墙支架感）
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
      // 2层紧凑立体算力架（单面或双面）
      const shelfDepth = isDoubleSided ? depth * 0.62 : 0.28;
      const shelfZ = isDoubleSided ? 0 : -depth / 2 + 0.16;
      addBox(group, length - 0.06, 0.032, shelfDepth, 0, shelf2H, shelfZ, DESK_MAT.top);
      [-lx, 0, lx].forEach(px => {
        addBox(group, 0.04, shelf2H - deskH, 0.04, px, (deskH + shelf2H) / 2, shelfZ, DESK_MAT.rack);
      });

      // A 面（朝 +Z）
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

      // B 面（双面中岛背面朝 -Z）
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

  // 员工 3 人正式办公工位区（3 套电脑 + 3 把人体工学椅接入 CHAIR_MAT）
  function createStaffDeskBank(name) {
    const group = new THREE.Group();
    const w = 2.65, d = 0.72, h = 0.75;
    addBox(group, w, 0.045, d, 0, h, 0, DESK_MAT.top);
    addBox(group, 0.055, h, d - 0.10, -w / 2 + 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, w / 2 - 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, 0, h / 2, 0, DESK_MAT.leg);
    // 简约工位低矮隔断板
    addBox(group, 0.025, 0.28, d - 0.12, -w / 6, h + 0.15, -0.02, DESK_MAT.rack, false, false);
    addBox(group, 0.025, 0.28, d - 0.12, w / 6, h + 0.15, -0.02, DESK_MAT.rack, false, false);

    [-0.86, 0, 0.86].forEach((px, idx) => {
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

  // 【桌面与立柱永久锁定米白】厂长米白色电动升降桌（老板主椅接入 CHAIR_MAT 8色可换）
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
    // 哑光米白色宽大桌面 (1.72m x 0.80m)
    addBox(topG, 1.72, 0.05, 0.80, 0, 0, 0, FIXED_MAT.bossDeskIvoryTop);

    // 主控双屏 + 直播悬臂动圈麦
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

    // 老板高背主椅（接入 CHAIR_MAT 配色系统）
    const bossChair = createOfficeChair(CHAIR_MAT.seat);
    bossChair.position.set(0, 0, 0.60);
    bossChair.rotation.y = Math.PI;
    addBox(bossChair, 0.28, 0.15, 0.06, 0, 1.12, -0.20, CHAIR_MAT.seat);
    group.add(bossChair);

    group.userData = { selectable: true, label: '米白电动升降桌 · 隐蔽主控位', kind: 'desk' };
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

  // 沙龙观众席（方案三扩容为 4排×5列 = 20座，座背接入 CHAIR_MAT 配色系统）
  function createSalonSeating(cfg) {
    const g = new THREE.Group();
    const rows = cfg.rows || 4;
    const cols = cfg.cols || 5;
    const gapX = cfg.gapX || 0.78;
    const gapZ = cfg.gapZ || 0.78;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const chair = new THREE.Group();
        addBox(chair, 0.44, 0.05, 0.44, 0, 0.44, 0, CHAIR_MAT.seat);
        addBox(chair, 0.44, 0.40, 0.045, 0, 0.66, -0.20, CHAIR_MAT.seat);
        [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(([lx, lz]) => {
          addBox(chair, 0.03, 0.44, 0.03, lx, 0.22, lz, FIXED_MAT.salonChairLeg, false, false);
        });
        const ox = (c - (cols - 1) / 2) * gapX;
        const oz = (r - (rows - 1) / 2) * gapZ;
        chair.position.set(ox, 0, oz);
        g.add(chair);
      }
    }
    g.position.set(cfg.x, 0, cfg.z);
    g.rotation.y = (cfg.rot * Math.PI) / 180;
    g.userData = { selectable: true, label: `沙龙观众席 (${rows * cols}座)`, kind: 'salon' };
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

    if (pos[1] < 2.2) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, pos[1], 8), FIXED_MAT.darkMetal);
      pole.position.set(0, -pos[1] / 2, 0);
      g.add(pole);
    }

    g.userData = { selectable: true, label, kind: 'camera', camKey, bodyG };
    return g;
  }

  // ==================== 8. 三套空间方案布局（统一 15 台算力口径；方案三为终极定制默认方案） ====================
  const PLAN_CONFIGS = {
    1: {
      name: '方案一 · 北墙立体算力墙 + 开放沙龙厅',
      racks: [
        { id: 'r1', name: '北墙双层算力架·西 (8台·无椅)', w: 2.35, d: 0.62, cols: 4, dbl: false, tiers: 2, maxCount: 8, x: 0.35, z: -3.10, rot: 0 },
        { id: 'r2', name: '北墙双层算力架·东 (7台·无椅)', w: 2.35, d: 0.62, cols: 4, dbl: false, tiers: 2, maxCount: 7, x: 2.95, z: -3.10, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: 0.35, z: 3.05, rot: 180 },
      desk: { x: -0.45, z: -0.85, rot: -115 },
      screenPos: {
        default: { x: 4.72, z: -0.95, rot: -65 },
        live:    { x: 4.55, z: -1.10, rot: -58 },
        salon:   { x: 4.85, z: 0.65,  rot: -90 },
        keynote: { x: 4.85, z: 0.65,  rot: -90 }
      },
      salon: { x: 1.75, z: 0.55, rot: 90, rows: 3, cols: 5, gapX: 0.72, gapZ: 0.92 },
      carpet: { x: 2.15, z: 0.55, w: 5.8, d: 3.4 },
      softboxes: [
        { x: 3.65, z: -0.95, rot: 0.8 },
        { x: 3.65, z: 2.05,  rot: 2.3 }
      ],
      spotMatrixPos: [2.2, 4.9, -2.0],
      spotMatrixTgt: [2.2, 0.9, -2.8],
      spotStagePos: [2.6, 4.8, 0.65],
      spotStageTgt: [4.6, 1.2, 0.65],
      cams: {
        camA: { label: '机位A · 二楼俯拍直播全景', color: 0x38bdf8, pos: [-1.62, 3.48, 1.35], look: [1.65, 1.25, -1.55], vf: 'portrait',  fov: 64, hint: '9:16 竖屏：前景米白升降桌 + 北墙15台双层发光算力墙 + 右侧深灰大屏' },
        camB: { label: '机位B · 沙龙15人全景机位', color: 0x22c55e, pos: [-0.95, 2.05, 2.10], look: [3.25, 1.15, 0.55],  vf: 'landscape', fov: 54, hint: '16:9 沙龙全景：完整收下听众互动 + 东端主讲人与手写大屏' },
        camC: { label: '机位C · 线上年度演讲主摄', color: 0xf97316, pos: [-1.05, 1.54, 0.65], look: [4.85, 1.42, 0.65],  vf: 'landscape', fov: 38, hint: '6m超长纵深演讲：东窗拉全遮光帘，米白升降桌升起作演讲台' },
        camD: { label: '机位D · 短视频手写屏机位', color: 0xa855f7, pos: [2.45, 1.46, 0.65],  look: [4.85, 1.42, 0.65],  vf: 'portrait',  fov: 44, hint: '竖屏干货短视频：特写深灰外壳手写大屏板书' }
      }
    },
    2: {
      name: '方案二 · 地插算力岛 + 北墙员工区',
      racks: [
        { id: 'r1', name: '双面双层算力中岛 (15台·接原地插·无椅)', w: 2.75, d: 0.94, cols: 4, dbl: true, tiers: 2, maxCount: 15, x: 1.95, z: -1.15, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: 1.95, z: -3.05, rot: 0 },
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
      spotMatrixPos: [1.95, 4.9, -0.6],
      spotMatrixTgt: [1.95, 0.9, -1.15],
      spotStagePos: [2.6, 4.8, 1.55],
      spotStageTgt: [4.7, 1.2, 1.55],
      cams: {
        camA: { label: '机位A · 二楼俯拍算力中岛', color: 0x38bdf8, pos: [-1.60, 3.48, 1.15], look: [1.95, 1.32, -1.15], vf: 'portrait',  fov: 60, hint: '9:16 竖屏：前景米白升降桌 + 中央15台双面发光算力岛直压3地插' },
        camB: { label: '机位B · 南区沙龙全景机位', color: 0x22c55e, pos: [-1.10, 1.95, 2.75], look: [3.45, 1.15, 1.55],  vf: 'landscape', fov: 52, hint: '南区专属沙龙：北侧员工办公与南区沙龙互不干扰' },
        camC: { label: '机位C · 线上年度演讲主摄', color: 0xf97316, pos: [-1.05, 1.54, 1.55], look: [4.88, 1.42, 1.55],  vf: 'landscape', fov: 38, hint: '6m纵深演讲舞台：背靠东窗全遮光帘，左侧带出算力岛发光虚化' },
        camD: { label: '机位D · 短视频手写屏机位', color: 0xa855f7, pos: [2.45, 1.46, 1.55],  look: [4.88, 1.42, 1.55],  vf: 'portrait',  fov: 44, hint: '竖屏手写干货：固定对准深灰外壳手写大屏' }
      }
    },
    3: {
      name: '方案三 · 东侧15台三层屏墙 + 隐蔽角工位 + 20座沙龙厅',
      racks: [
        { id: 'r1', name: '东侧三层算力屏墙 (15台·3×5·无椅)', w: 2.75, d: 0.62, cols: 5, dbl: false, tiers: 3, maxCount: 15, x: 5.10, z: 0.05, rot: -90 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: -0.15, z: -3.05, rot: 0 },
      // 紧靠北墙东段隐蔽角：厂长坐北朝南偏东(-165°)，背墙不露工位，抬头即见东北手写大屏与右侧15台三层屏墙
      desk: { x: 3.05, z: -2.55, rot: -165 },
      screenPos: {
        default: { x: 4.45, z: -2.05, rot: -48 }, // 东北角核心位斜朝西南
        live:    { x: 4.45, z: -2.05, rot: -48 }, // 直播满屏模式：东北大屏 + 15台屏墙 + 双主控屏
        salon:   { x: 1.95, z: 3.05,  rot: 180 }, // 沙龙模式自动滑移至南墙纯白墙正中不逆光
        keynote: { x: 1.95, z: 3.05,  rot: 180 }  // 年度演讲模式位于南墙正中，东窗100%闭帘
      },
      salon: { x: 1.65, z: 0.35, rot: 0, rows: 4, cols: 5, gapX: 0.78, gapZ: 0.78 }, // 20座正对南墙大屏，东西南北过道均 > 1.0m
      carpet: { x: 1.75, z: 0.55, w: 4.8, d: 3.9 },
      softboxes: [
        { x: 0.25, z: 2.25, rot: 0.55 },
        { x: 3.65, z: 2.25, rot: -0.55 }
      ],
      spotMatrixPos: [3.1, 4.9, -0.2],
      spotMatrixTgt: [5.0, 1.15, 0.05],
      spotStagePos: [1.95, 4.8, 1.2],
      spotStageTgt: [1.95, 1.2, 2.9],
      cams: {
        camA: { label: '机位A · 满屏直播俯拍',     color: 0x38bdf8, pos: [-1.55, 3.45, 0.85], look: [3.65, 1.32, -1.35], vf: 'portrait',  fov: 60, hint: '9:16 满屏直播：东北角米白升降桌 + 东北手写大屏 + 东侧15台三层发光算力墙' },
        camB: { label: '机位B · 20座沙龙全景',     color: 0x22c55e, pos: [-1.15, 2.25, -1.25], look: [1.95, 1.15, 2.35], vf: 'landscape', fov: 58, hint: '16:9 沙龙全景：完整收入20座观众席 + 南墙纯白墙手写大屏与主讲舞台' },
        camC: { label: '机位C · 年度演讲主摄',     color: 0xf97316, pos: [1.95, 1.50, -0.55], look: [1.95, 1.42, 3.05],  vf: 'landscape', fov: 44, hint: '纵深直拍南墙纯白墙 + 深灰大屏，10秒开机免拆灯，拉帘即讲' },
        camD: { label: '机位D · 东北屏幕近景直播', color: 0xa855f7, pos: [1.45, 1.48, -0.45], look: [4.25, 1.32, -1.65], vf: 'portrait',  fov: 56, hint: '一楼近景竖屏：米白升降桌前对着东北手写大屏与15台三层屏墙震撼直播' }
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

  function storageKey(planId) { return 'sz_office_3d_v3_p' + planId; }
  function loadOverrides(planId) {
    try { return JSON.parse(localStorage.getItem(storageKey(planId)) || '{}'); } catch { return {}; }
  }
  function saveOverrides() {
    const map = {};
    selectables.forEach(obj => {
      if (obj.userData.uid) {
        map[obj.userData.uid] = {
          x: Number(obj.position.x.toFixed(3)),
          z: Number(obj.position.z.toFixed(3)),
          rot: Number((obj.rotation.y * 180 / Math.PI).toFixed(1))
        };
      }
    });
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

    // 灯光随方案微调指向
    if (cfg.spotMatrixPos && cfg.spotMatrixTgt) {
      spotMatrix.position.set(...cfg.spotMatrixPos);
      spotMatrix.target.position.set(...cfg.spotMatrixTgt);
    }
    if (cfg.spotStagePos && cfg.spotStageTgt) {
      spotStage.position.set(...cfg.spotStagePos);
      spotStage.target.position.set(...cfg.spotStageTgt);
    }

    // 1. 地毯（接入 CARPET_MAT，none 时隐藏露出原房浅灰地砖）
    if (cfg.carpet) {
      carpetMesh = addBox(dynamicGroup, cfg.carpet.w, 0.014, cfg.carpet.d, cfg.carpet.x, 0.007, cfg.carpet.z, CARPET_MAT, false, true);
      carpetMesh.visible = state.carpetColor !== 'none';
    }

    // 2. 紧凑无椅算力墙 / 算力岛（方案三为单组 3×5 = 15 台三层发光屏墙）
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
      add3DLabel(rack, r.name, r.tiers === 3 ? 1.92 : 1.72);
    });

    // 3. 员工 3 工位区（带 3 把人体工学椅）
    const staff = createStaffDeskBank(cfg.staff.name);
    const ovSt = overrides[cfg.staff.id];
    staff.position.set(ovSt ? ovSt.x : cfg.staff.x, 0, ovSt ? ovSt.z : cfg.staff.z);
    staff.rotation.y = ((ovSt ? ovSt.rot : cfg.staff.rot) * Math.PI) / 180;
    staff.userData.uid = cfg.staff.id;
    dynamicGroup.add(staff);
    selectables.push(staff);
    add3DLabel(staff, cfg.staff.name, 1.38, 'staff');

    // 4. 厂长米白色电动升降桌（方案三位于北东隐蔽角落）
    deskObj = createBossStandingDesk();
    const ovD = overrides['desk'];
    deskObj.position.set(ovD ? ovD.x : cfg.desk.x, 0, ovD ? ovD.z : cfg.desk.z);
    deskObj.rotation.y = ((ovD ? ovD.rot : cfg.desk.rot) * Math.PI) / 180;
    deskObj.userData.uid = 'desk';
    dynamicGroup.add(deskObj);
    selectables.push(deskObj);
    add3DLabel(deskObj, planId === 3 ? '米白升降桌 · 隐蔽角工位' : '米白升降桌 · 主控位', 1.56);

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
    add3DLabel(screenObj, `深灰外壳 ${state.screenInch}寸手写屏`, 2.25);

    // 6. 沙龙观众席（方案三 20 座，仅沙龙模式或切到机位B可见）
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
    add3DLabel(salonObj, salonObj.userData.label, 1.05);

    // 7. 专业补光柔光箱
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
      add3DLabel(rig, c.label, 0.35, camCls[k]);
    });

    // 固定地标标签
    const anchor2F = new THREE.Object3D(); anchor2F.position.set(-3.3, MEZZ_Y + 0.9, -0.5); dynamicGroup.add(anchor2F);
    add3DLabel(anchor2F, '二层 21.4㎡ · 茶歇+午休贵妃椅', 0.4);
    const anchorPlug = new THREE.Object3D(); anchorPlug.position.set(1.95, 0.05, -1.15); dynamicGroup.add(anchorPlug);
    add3DLabel(anchorPlug, '原3处金色地插', 0.2);

    applyDeskColor(state.deskColor, false);
    applyChairColor(state.chairColor, false);
    applyCarpetColor(state.carpetColor, false);
    applyScreenColor(state.screenColor, false);
    syncPresetUI();
    applyDeskHeight(state.deskH);
    applyScreenInch(state.screenInch);
    applyMode(state.mode, false);
    applyCutaway(state.cutaway);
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
    redrawAllScreens(scrKey);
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
    if (curtainMesh) {
      const s = Math.max(0.02, pct / 100);
      curtainMesh.scale.y = s;
      const fullH = ROOM_H - 0.3;
      curtainMesh.position.y = ROOM_H - 0.15 - (fullH * s) / 2;
    }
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
  }

  function applyScreenInch(inch) {
    state.screenInch = inch;
    const b60 = document.getElementById('btn-scr-60');
    const b86 = document.getElementById('btn-scr-86');
    if (b60) b60.classList.toggle('active', inch === 60);
    if (b86) b86.classList.toggle('active', inch === 86);
    if (screenPanelGroup) {
      const sc = inch === 86 ? 1.42 : 1.0;
      screenPanelGroup.scale.set(sc, sc, 1);
      screenPanelGroup.position.y = inch === 86 ? 1.62 : 1.48;
    }
    labelEntries.forEach(it => {
      if (it.obj === screenObj) it.el.textContent = `深灰外壳 ${inch}寸手写屏`;
    });
  }

  function applyCutaway(enabled) {
    const actualCut = enabled && (state.view === 'orbit' || state.view === 'top');
    cutawayWalls.forEach(w => { w.visible = !actualCut; });
  }

  function applyMode(modeKey, autoJumpView = true) {
    if (!MODES[modeKey]) return;
    state.mode = modeKey;
    const m = MODES[modeKey];
    applyCurtain(m.curtain);
    applyDeskHeight(m.deskH);

    // 控制沙龙观众席展开/收纳
    if (salonObj) salonObj.visible = m.showSalon;

    // 未手动覆盖手写大屏位置时，按模式自动移至最佳落位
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
    const cfg = PLAN_CONFIGS[state.plan].cams[state.view];
    if (!cfg) return;
    const frame = document.getElementById('vf-frame');
    if (frame) frame.className = 'vf-frame ' + cfg.vf;
    const badge = document.getElementById('vf-badge');
    if (badge) badge.textContent = cfg.vf === 'portrait' ? '9:16 竖屏实时取景预览' : '16:9 横屏实时取景预览';
    const lens = document.getElementById('vf-lens');
    if (lens) lens.textContent = cfg.label;
    const hint = document.getElementById('vf-hint');
    if (hint) hint.textContent = cfg.hint;
    const hud = document.getElementById('vf-live-hud');
    if (hud) hud.style.display = ((state.view === 'camA' || state.view === 'camD') && state.mode === 'live') ? 'block' : 'none';
    vf.classList.add('active');
  }

  function setView(viewKey) {
    state.view = viewKey;
    document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewKey));

    const inCamView = viewKey.startsWith('cam');
    Object.keys(camRigs).forEach(k => {
      camRigs[k].visible = state.showCams && !inCamView;
    });

    if (viewKey === 'orbit') {
      if (salonObj) salonObj.visible = MODES[state.mode].showSalon;
      moveScreenToPosKey(MODES[state.mode].screenPosKey);
      flyTo([1.8, 9.2, 11.2], [1.6, 0.8, -0.1], 44);
    } else if (viewKey === 'top') {
      if (salonObj) salonObj.visible = MODES[state.mode].showSalon;
      moveScreenToPosKey(MODES[state.mode].screenPosKey);
      flyTo([1.4, 15.8, 0.01], [1.4, 0.0, 0.0], 44);
    } else if (inCamView) {
      const cfg = PLAN_CONFIGS[state.plan].cams[viewKey];
      if (!cfg) return;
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
      // 机位联动最佳大屏与沙龙席状态（若未被用户手动拖改）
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
      const drawerEl = document.getElementById('drawer');
      if (drawerEl && window.innerWidth < 1100) drawerEl.classList.add('collapsed');
    }
    applyCutaway(state.cutaway);
    updateViewfinder();
  }

  // ==================== 12. 射线点选与 iPad 触控微调 ====================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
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
    state.dragMode = false;
    controls.enabled = true;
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
    obj.position.x = Math.max(-1.6, Math.min(ROOM_W / 2 - 0.55, obj.position.x));
    obj.position.z = Math.max(-ROOM_D / 2 + 0.45, Math.min(ROOM_D / 2 - 0.45, obj.position.z));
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
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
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
    const hitPt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(floorPlane, hitPt)) {
      selectedObj.position.x = hitPt.x + dragOffset.x;
      selectedObj.position.z = hitPt.z + dragOffset.z;
      clampPosition(selectedObj);
      refreshInspector();
      saveOverrides();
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
      saveOverrides();
    });
  });
  document.querySelectorAll('[data-rot]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!selectedObj) return;
      selectedObj.rotation.y += (Number(btn.dataset.rot) * Math.PI) / 180;
      refreshInspector();
      saveOverrides();
    });
  });
  const btnDragMode = document.getElementById('btn-drag-mode');
  if (btnDragMode) {
    btnDragMode.addEventListener('click', (e) => {
      state.dragMode = !state.dragMode;
      controls.enabled = !state.dragMode;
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
      showToast('已恢复本方案默认布局');
    });
  }

  const btnExport = document.getElementById('btn-export');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const presetLabel = state.preset && PRESETS[state.preset] ? PRESETS[state.preset].name : '自定义混搭';
      const lines = [
        `【深圳办公室3D微调结果 V3】`,
        `当前方案：${PLAN_CONFIGS[state.plan].name}`,
        `整屋软装搭配：${presetLabel}`,
        `新购办公桌色：${DESK_COLORS[state.deskColor].name}（原房白墙与浅灰地砖不变）`,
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

  // ==================== 14. 渲染循环 ====================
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
    for (let i = 0; i < labelEntries.length; i++) {
      const item = labelEntries[i];
      if (hideAll || !item.obj.visible) {
        item.el.style.opacity = '0';
        continue;
      }
      projVec.setFromMatrixPosition(item.obj.matrixWorld);
      projVec.y += item.yOffset;
      projVec.project(camera);
      if (projVec.z > 1) {
        item.el.style.opacity = '0';
      } else {
        item.el.style.left = ((projVec.x * 0.5 + 0.5) * w) + 'px';
        item.el.style.top = ((-projVec.y * 0.5 + 0.5) * h) + 'px';
        item.el.style.opacity = '1';
      }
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
  redrawAllScreens(initScr);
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
