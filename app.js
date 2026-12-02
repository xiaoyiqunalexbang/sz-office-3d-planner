/* 深圳新办公室 3D 交互空间规划器 V2
 * 迭代要点：
 * 1. 算力池 20 台电脑零椅子、紧凑双层阶梯立体排布，大幅释放厅内面积
 * 2. 专门配置员工 3 人正式办公工位（带 3 把人体工学椅）
 * 3. 四大模式重构为：日常办公 / 直播模式 / 沙龙模式（展开15座观众席）/ 年度演讲（线上为主）
 * 4. 原房纯白墙体与浅灰白地砖永久锁定不改色，配色专管新购办公桌颜色 + 屏幕显示色彩主题
 * 5. 自有设备外观按实景锁定：米白色电动升降桌 + 深灰色外壳手写大显示屏
 */
(function () {
  'use strict';

  // ==================== 1. 真实物理尺寸（11550mm x 6950mm） ====================
  const ROOM_W = 11.55; // X: -5.775 (西) ~ +5.775 (东落地窗)
  const ROOM_D = 6.95;  // Z: -3.475 (北墙) ~ +3.475 (南墙)
  const ROOM_H = 5.20;  // 挑空层高
  const WEST_X = -1.65; // 西侧复式与东侧挑空大厅分界
  const MEZZ_Y = 2.65;  // 二层夹层楼板高

  // ==================== 2. 新购办公桌配色方案（绝不改墙体与地板） ====================
  const DESK_COLORS = {
    charcoal: {
      name: '哑光炭黑',
      top: 0x252932,
      leg: 0x161920,
      rack: 0x1c2028,
      staffChair: 0x22262f,
      carpet: 0x3b4250
    },
    walnut: {
      name: '深胡桃木',
      top: 0x5c3d28,
      leg: 0x1c1c20,
      rack: 0x252220,
      staffChair: 0x2e3138,
      carpet: 0x5a5248
    },
    ivory: {
      name: '极简柔白',
      top: 0xefede7,
      leg: 0xcbd0d8,
      rack: 0xd9dde4,
      staffChair: 0x64748b,
      carpet: 0x9aa3b2
    },
    oak: {
      name: '温润浅橡木',
      top: 0xc29b70,
      leg: 0x2a2d34,
      rack: 0x333740,
      staffChair: 0x475569,
      carpet: 0x7b756b
    }
  };

  // ==================== 3. 屏幕显示色彩主题（20台算力屏 + 手写大屏独立可调） ====================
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
    }
  };

  // ==================== 4. 新四大场景模式 ====================
  const MODES = {
    office: {
      name: '日常办公',
      curtain: 0,
      deskH: 0.76,
      ambientMul: 1.0,
      sunMul: 1.15,
      spotMul: 0.65,
      screenMul: 0.85,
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

  // ==================== 5. 动态 Canvas 纹理（支持一键重绘屏幕色彩） ====================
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
    const st = SCREEN_THEMES[themeKey];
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
      g.fillText(variant === 0 ? 'COMPUTE POOL · 20 NODES ONLINE' : variant === 1 ? 'AI AGENT TELEMETRY · LIVE' : 'MULTI-MODEL CLUSTER · RUNNING', 70, 18);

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
        g.fillText('20台无人算力池实时吞吐', 22, 104);
        for (let i = 0; i < 12; i++) {
          const bh = 38 + ((i * 29) % 116);
          g.fillStyle = i % 2 === 0 ? st.primary : st.secondary;
          g.fillRect(24 + i * 38, 260 - bh, 24, bh);
        }
      } else {
        for (let r = 0; r < 3; r++) {
          for (let k = 0; k < 4; k++) {
            const x = 18 + k * 122, y = 44 + r * 78;
            g.fillStyle = st.panel;
            g.strokeStyle = (r + k) % 2 === 0 ? st.primary : st.accent;
            g.lineWidth = 2;
            g.fillRect(x, y, 108, 64);
            g.strokeRect(x, y, 108, 64);
            g.fillStyle = st.text;
            g.font = 'bold 12px monospace';
            g.fillText('GPU-' + String(r * 4 + k + 1).padStart(2, '0'), x + 10, y + 22);
            g.fillStyle = st.primary;
            g.fillRect(x + 10, y + 36, 32 + ((r * 19 + k * 23) % 60), 10);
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
    wg.font = 'bold 46px "PingFang SC", sans-serif';
    wg.fillText('一人公司 × 20台 AI 算力军团核心架构', 64, 96);
    wg.fillStyle = st.wbAccent;
    wg.fillRect(64, 118, 380, 5);

    const boxes = [
      { x: 64, y: 175, w: 260, h: 145, t: '01 · 强人设内容', s: '短视频 + 直播高密度获客' },
      { x: 382, y: 175, w: 260, h: 145, t: '02 · 20台算力池', s: '无人值守全天候并行运转' },
      { x: 700, y: 175, w: 260, h: 145, t: '03 · 沙龙与年度演讲', s: '线上线下高客单信任转化' }
    ];
    boxes.forEach((b, idx) => {
      wg.strokeStyle = idx === 1 ? st.wbAccent : 'rgba(255,255,255,0.55)';
      wg.lineWidth = 3;
      wg.strokeRect(b.x, b.y, b.w, b.h);
      wg.fillStyle = st.wbText;
      wg.font = 'bold 26px "PingFang SC", sans-serif';
      wg.fillText(b.t, b.x + 20, b.y + 56);
      wg.fillStyle = 'rgba(255,255,255,0.78)';
      wg.font = '20px "PingFang SC", sans-serif';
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

  // ==================== 6. Three.js 场景与原房固定材质初始化 ====================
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
  spotMain.position.set(0.2, 4.9, 0.2);
  spotMain.target.position.set(0.2, 0.8, 0.2);
  scene.add(spotMain, spotMain.target);

  const spotMatrix = new THREE.SpotLight(0x38bdf8, 0.75, 14, Math.PI / 2.6, 0.65, 1.2);
  spotMatrix.position.set(2.2, 4.9, -2.0);
  spotMatrix.target.position.set(2.2, 0.9, -2.6);
  scene.add(spotMatrix, spotMatrix.target);

  const spotStage = new THREE.SpotLight(0xfff1dc, 0.95, 14, Math.PI / 2.8, 0.6, 1.2);
  spotStage.position.set(2.6, 4.8, 1.5);
  spotStage.target.position.set(2.6, 1.1, 2.2);
  scene.add(spotStage, spotStage.target);

  // 原房硬装材质（永久锁定按实拍视频，不随办公桌配色改变！）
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
    // 厂长自有两件核心装备（永久锁定真实颜色！）
    bossDeskIvoryTop: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.52, metalness: 0.04 }),
    bossDeskIvoryLeg: new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.45, metalness: 0.2 }),
    bossChair: new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.65 }),
    screenDarkGrayShell: new THREE.MeshStandardMaterial({ color: 0x3c414d, roughness: 0.42, metalness: 0.55 }),
    salonChairSeat: new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.78 }),
    salonChairLeg: new THREE.MeshStandardMaterial({ color: 0x272c35, roughness: 0.4, metalness: 0.65 })
  };

  // 可换色的新购办公桌与员工椅材质（只改新买的桌椅！）
  const DESK_MAT = {
    top: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.top, roughness: 0.56, metalness: 0.06 }),
    leg: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.leg, roughness: 0.42, metalness: 0.58 }),
    rack: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.rack, roughness: 0.45, metalness: 0.52 }),
    staffChair: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.staffChair, roughness: 0.68 }),
    carpet: new THREE.MeshStandardMaterial({ color: DESK_COLORS.charcoal.carpet, roughness: 0.95 })
  };

  // ==================== 7. 构建原房 1:1 真实建筑本体 ====================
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

  // ==================== 8. 精细化家具工厂 ====================
  const screenMeshes = [];

  function createSinglePC(variantIdx, compact = false) {
    const g = new THREE.Group();
    const mw = compact ? 0.48 : 0.56;
    const mh = compact ? 0.29 : 0.34;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.025), FIXED_MAT.darkMetal);
    bezel.position.set(0, mh / 2 + 0.11, 0);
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
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(mw - 0.025, mh - 0.025), sMat);
    disp.position.set(0, mh / 2 + 0.11, 0.015);
    g.add(disp);

    addBox(g, 0.035, 0.12, 0.03, 0, 0.06, -0.015, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.18, 0.014, 0.13, 0, 0.007, 0, FIXED_MAT.darkMetal, false, false);
    // 迷你算力主机盒
    addBox(g, 0.14, 0.042, 0.14, mw * 0.32, 0.021, 0.04, FIXED_MAT.darkMetal, false, false);
    return g;
  }

  function createOfficeChair(matOverride) {
    const cm = matOverride || DESK_MAT.staffChair;
    const g = new THREE.Group();
    addBox(g, 0.48, 0.04, 0.06, 0, 0.06, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.06, 0.04, 0.48, 0, 0.06, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.05, 0.38, 0.05, 0, 0.25, 0, FIXED_MAT.darkMetal, false, false);
    addBox(g, 0.46, 0.07, 0.45, 0, 0.45, 0, cm);
    addBox(g, 0.45, 0.50, 0.05, 0, 0.73, -0.20, cm);
    return g;
  }

  // 【核心升级】紧凑双层立体算力台（零椅子！下层+上层双排紧凑放 10 台或双面 20 台）
  function createCompactComputeRack(name, length, depth, colsPerRow, isDoubleSided) {
    const group = new THREE.Group();
    const deskH = 0.74;
    const shelfH = 1.15;

    // 窄深主桌面 + 钢架腿（配色随 DESK_MAT 实时切换）
    addBox(group, length, 0.045, depth, 0, deskH, 0, DESK_MAT.top);
    const lx = length / 2 - 0.10;
    addBox(group, 0.055, deskH, depth - 0.08, -lx, deskH / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, deskH, depth - 0.08, lx, deskH / 2, 0, DESK_MAT.leg);
    if (length > 2.4) addBox(group, 0.055, deskH, depth - 0.08, 0, deskH / 2, 0, DESK_MAT.leg);
    // 隐藏式理线供电槽
    addBox(group, length - 0.2, 0.10, 0.14, 0, deskH - 0.10, 0, DESK_MAT.rack, false, false);

    // 上层阶梯算力搁板（立体叠放第二层电脑，极度省地且像交易大屏墙！）
    const shelfDepth = isDoubleSided ? depth * 0.62 : 0.28;
    const shelfZ = isDoubleSided ? 0 : -depth / 2 + 0.16;
    addBox(group, length - 0.06, 0.032, shelfDepth, 0, shelfH, shelfZ, DESK_MAT.top);
    [-lx, 0, lx].forEach(px => {
      addBox(group, 0.04, shelfH - deskH, 0.04, px, (deskH + shelfH) / 2, shelfZ, DESK_MAT.rack);
    });

    const step = (length - 0.18) / colsPerRow;
    const startX = -(length - 0.18) / 2 + step / 2;

    // A 面（朝 +Z）：下层 colsPerRow 台 + 上层 colsPerRow 台
    for (let i = 0; i < colsPerRow; i++) {
      const px = startX + i * step;
      const pcLow = createSinglePC(i, true);
      pcLow.position.set(px, deskH + 0.024, isDoubleSided ? depth * 0.28 : 0.10);
      group.add(pcLow);

      const pcHigh = createSinglePC(i + 1, true);
      pcHigh.position.set(px, shelfH + 0.018, isDoubleSided ? shelfDepth * 0.28 : shelfZ + 0.03);
      group.add(pcHigh);
    }

    // 若为双面紧凑算力岛，背面（朝 -Z）同样排下层 + 上层
    if (isDoubleSided) {
      for (let i = 0; i < colsPerRow; i++) {
        const px = startX + i * step;
        const pcLowB = createSinglePC(i + 2, true);
        pcLowB.position.set(px, deskH + 0.024, -depth * 0.28);
        pcLowB.rotation.y = Math.PI;
        group.add(pcLowB);

        const pcHighB = createSinglePC(i, true);
        pcHighB.position.set(px, shelfH + 0.018, -shelfDepth * 0.28);
        pcHighB.rotation.y = Math.PI;
        group.add(pcHighB);
      }
    }

    group.userData = { selectable: true, label: name, kind: 'compute' };
    return group;
  }

  // 【核心新增】员工 3 人正式办公工位区（含 3 套电脑 + 3 把人体工学椅）
  function createStaffDeskBank(name) {
    const group = new THREE.Group();
    const w = 2.65, d = 0.72, h = 0.75;
    addBox(group, w, 0.045, d, 0, h, 0, DESK_MAT.top);
    addBox(group, 0.055, h, d - 0.10, -w / 2 + 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, w / 2 - 0.1, h / 2, 0, DESK_MAT.leg);
    addBox(group, 0.055, h, d - 0.10, 0, h / 2, 0, DESK_MAT.leg);
    // 简约工位低矮隔断板（增强员工专注感）
    addBox(group, 0.025, 0.28, d - 0.12, -w / 6, h + 0.15, -0.02, DESK_MAT.rack, false, false);
    addBox(group, 0.025, 0.28, d - 0.12, w / 6, h + 0.15, -0.02, DESK_MAT.rack, false, false);

    [-0.86, 0, 0.86].forEach((px, idx) => {
      const pc = createSinglePC(idx, false);
      pc.position.set(px, h + 0.024, -0.14);
      group.add(pc);
      // 键盘
      addBox(group, 0.36, 0.015, 0.12, px, h + 0.03, 0.16, FIXED_MAT.darkMetal, false, false);
      // 员工人体工学椅（放在 +Z 侧，坐着面向 -Z 办公）
      const ch = createOfficeChair(DESK_MAT.staffChair);
      ch.position.set(px, 0, d / 2 + 0.36);
      ch.rotation.y = Math.PI;
      group.add(ch);
    });

    group.userData = { selectable: true, label: name, kind: 'staff' };
    return group;
  }

  // 【按实景锁定】厂长米白色电动升降桌
  let standingDeskTopGroup = null;
  function createBossStandingDesk() {
    const group = new THREE.Group();
    // 米白色底脚与下套管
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
    const pcL = createSinglePC(0, false); pcL.position.set(-0.33, 0.025, -0.17); pcL.rotation.y = 0.14; topG.add(pcL);
    const pcR = createSinglePC(1, false); pcR.position.set(0.32, 0.025, -0.17); pcR.rotation.y = -0.14; topG.add(pcR);
    addBox(topG, 0.28, 0.02, 0.22, -0.58, 0.035, 0.16, FIXED_MAT.darkMetal);
    addBox(topG, 0.03, 0.42, 0.03, 0.66, 0.22, 0.08, FIXED_MAT.darkMetal);
    addBox(topG, 0.34, 0.03, 0.03, 0.50, 0.42, 0.12, FIXED_MAT.darkMetal);
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12), FIXED_MAT.gold);
    mic.rotation.z = Math.PI / 2.4;
    mic.position.set(0.32, 0.38, 0.16);
    topG.add(mic);

    group.add(topG);
    standingDeskTopGroup = topG;

    // 老板高背主椅
    const bossChair = createOfficeChair(FIXED_MAT.bossChair);
    bossChair.position.set(0, 0, 0.66);
    bossChair.rotation.y = Math.PI;
    addBox(bossChair, 0.28, 0.15, 0.06, 0, 1.12, -0.20, FIXED_MAT.bossChair);
    group.add(bossChair);

    group.userData = { selectable: true, label: '米白电动升降桌 · 主控位', kind: 'desk' };
    return group;
  }

  // 【按实景锁定】深灰色外壳移动手写大显示屏（60寸 / 86寸可切，屏幕颜色独立可调）
  let screenPanelGroup = null;
  function createMobileScreen() {
    const group = new THREE.Group();
    // 深灰色重型带锁万向轮底座与立柱
    addBox(group, 1.20, 0.06, 0.72, 0, 0.10, 0, FIXED_MAT.screenDarkGrayShell);
    [[-0.52, -0.30], [0.52, -0.30], [-0.52, 0.30], [0.52, 0.30]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), FIXED_MAT.darkMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.045, wz);
      group.add(wheel);
    });
    addBox(group, 0.06, 1.48, 0.06, -0.32, 0.84, -0.05, FIXED_MAT.screenDarkGrayShell);
    addBox(group, 0.06, 1.48, 0.06, 0.32, 1.48 / 2 + 0.10, -0.05, FIXED_MAT.screenDarkGrayShell);

    const panelG = new THREE.Group();
    panelG.position.set(0, 1.48, 0.02);
    // 深灰色金属外框外壳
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

  // 【核心新增】沙龙模式观众席（仅沙龙模式展开：15把轻量化整齐沙龙椅）
  function createSalonSeating(cfg) {
    const g = new THREE.Group();
    const rows = cfg.rows || 3;
    const cols = cfg.cols || 5;
    const gapX = cfg.gapX || 0.76;
    const gapZ = cfg.gapZ || 0.88;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const chair = new THREE.Group();
        addBox(chair, 0.44, 0.05, 0.44, 0, 0.44, 0, FIXED_MAT.salonChairSeat);
        addBox(chair, 0.44, 0.40, 0.045, 0, 0.66, -0.20, FIXED_MAT.salonChairSeat);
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

  // ==================== 9. 三套空间方案布局（全部：20台无椅紧凑算力 + 3员工位 + 沙龙15座） ====================
  const PLAN_CONFIGS = {
    1: {
      name: '方案一 · 立体算力墙 + 开放沙龙厅',
      racks: [
        { id: 'r1', name: '北墙双层算力架·西 (10台·无椅)', w: 2.72, d: 0.62, cols: 5, dbl: false, x: 0.25, z: -3.10, rot: 0 },
        { id: 'r2', name: '北墙双层算力架·东 (10台·无椅)', w: 2.72, d: 0.62, cols: 5, dbl: false, x: 3.12, z: -3.10, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: 0.35, z: 3.05, rot: 180 }, // 贴南墙西段，背对中厅完全不挡沙龙
      desk: { x: -0.45, z: -0.85, rot: -115 }, // 米白升降桌居西偏北，斜朝东北20台立体算力墙
      screenPos: {
        default: { x: 4.72, z: -0.95, rot: -65 },
        live:    { x: 4.55, z: -1.10, rot: -58 },
        salon:   { x: 4.85, z: 0.65, rot: -90 },
        keynote: { x: 4.85, z: 0.65, rot: -90 }
      },
      salon: { x: 1.75, z: 0.55, rot: 90, rows: 3, cols: 5, gapX: 0.72, gapZ: 0.92 }, // 15座正对东端主讲台与大屏
      carpet: { x: 2.15, z: 0.55, w: 5.8, d: 3.4 },
      softboxes: [
        { x: 3.65, z: -0.95, rot: 0.8 },
        { x: 3.65, z: 2.05, rot: 2.3 }
      ],
      cams: {
        camA: { label: '机位A · 二楼俯拍直播全景', color: 0x38bdf8, pos: [-1.62, 3.48, 1.35], look: [1.65, 1.25, -1.55], vf: 'portrait', fov: 64, hint: '9:16 竖屏：前景米白升降桌 + 20台双层发光算力墙 + 右侧深灰大屏' },
        camB: { label: '机位B · 沙龙15人全景机位', color: 0x22c55e, pos: [-0.95, 2.05, 2.10], look: [3.25, 1.15, 0.55], vf: 'landscape', fov: 54, hint: '16:9 沙龙全景：完整收下15位听众互动 + 东端主讲人与手写大屏' },
        camC: { label: '机位C · 线上年度演讲主摄', color: 0xf97316, pos: [-1.05, 1.54, 0.65], look: [4.85, 1.42, 0.65], vf: 'landscape', fov: 38, hint: '6m超长纵深演讲：东窗拉全遮光帘，米白升降桌升起作演讲台' },
        camD: { label: '机位D · 短视频手写屏机位', color: 0xa855f7, pos: [2.45, 1.46, 0.65], look: [4.85, 1.42, 0.65], vf: 'portrait', fov: 44, hint: '竖屏干货短视频：特写深灰外壳手写大屏板书' }
      }
    },
    2: {
      name: '方案二 · 地插算力岛 + 北墙员工区',
      racks: [
        { id: 'r1', name: '双面双层算力中岛 (20台·接原地插·无椅)', w: 3.30, d: 0.94, cols: 5, dbl: true, x: 1.95, z: -1.15, rot: 0 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: 1.95, z: -3.05, rot: 0 }, // 贴北墙，与南半区沙龙/拍摄彻底隔离
      desk: { x: -0.58, z: -0.55, rot: -105 }, // 米白升降桌紧邻算力岛西侧
      screenPos: {
        default: { x: 4.78, z: -0.85, rot: -70 },
        live:    { x: 4.65, z: -1.05, rot: -65 },
        salon:   { x: 4.88, z: 1.55, rot: -90 },
        keynote: { x: 4.88, z: 1.55, rot: -90 }
      },
      salon: { x: 1.65, z: 1.55, rot: 90, rows: 3, cols: 4, gapX: 0.72, gapZ: 0.92 }, // 南半区12座正对东端大屏
      carpet: { x: 2.05, z: 1.55, w: 6.2, d: 2.9 },
      softboxes: [
        { x: 3.65, z: 0.45, rot: 0.9 },
        { x: 3.65, z: 2.65, rot: 2.2 }
      ],
      cams: {
        camA: { label: '机位A · 二楼俯拍算力中岛', color: 0x38bdf8, pos: [-1.60, 3.48, 1.15], look: [1.95, 1.32, -1.15], vf: 'portrait', fov: 60, hint: '9:16 竖屏：前景米白升降桌 + 中央20台双面发光算力岛直压3地插' },
        camB: { label: '机位B · 南区沙龙全景机位', color: 0x22c55e, pos: [-1.10, 1.95, 2.75], look: [3.45, 1.15, 1.55], vf: 'landscape', fov: 52, hint: '南区专属沙龙：北侧员工办公与南区沙龙互不干扰' },
        camC: { label: '机位C · 线上年度演讲主摄', color: 0xf97316, pos: [-1.05, 1.54, 1.55], look: [4.88, 1.42, 1.55], vf: 'landscape', fov: 38, hint: '6m纵深演讲舞台：背靠东窗全遮光帘，左侧带出算力岛发光虚化' },
        camD: { label: '机位D · 短视频手写屏机位', color: 0xa855f7, pos: [2.45, 1.46, 1.55], look: [4.88, 1.42, 1.55], vf: 'portrait', fov: 44, hint: '竖屏手写干货：固定对准深灰外壳手写大屏' }
      }
    },
    3: {
      name: '方案三 · L型算力角 + 南墙沙龙影棚',
      racks: [
        { id: 'r1', name: '北东双层算力架 (10台·无椅)', w: 2.68, d: 0.62, cols: 5, dbl: false, x: 3.15, z: -3.10, rot: 0 },
        { id: 'r2', name: '东侧转角算力架 (10台·无椅)', w: 2.68, d: 0.62, cols: 5, dbl: false, x: 5.10, z: -0.65, rot: -90 }
      ],
      staff: { id: 'staff', name: '员工办公区 · 3工位', x: 0.05, z: -3.05, rot: 0 }, // 靠近入口门厅，员工进门即落座
      desk: { x: 2.15, z: -1.25, rot: -135 }, // 米白升降桌置身L型20台算力角怀抱中央
      screenPos: {
        default: { x: 1.95, z: 3.05, rot: 180 }, // 常驻南墙纯白墙正中免搬动
        live:    { x: 1.95, z: 3.05, rot: 180 },
        salon:   { x: 1.95, z: 3.05, rot: 180 },
        keynote: { x: 1.95, z: 3.05, rot: 180 }
      },
      salon: { x: 1.95, z: 0.65, rot: 0, rows: 3, cols: 5, gapX: 0.78, gapZ: 0.85 }, // 15座正对南墙白墙大屏
      carpet: { x: 2.05, z: 1.65, w: 5.6, d: 3.2 },
      softboxes: [
        { x: 0.45, z: 1.85, rot: 0.45 },
        { x: 3.45, z: 1.85, rot: -0.45 }
      ],
      cams: {
        camA: { label: '机位A · 斜俯拍L型算力角', color: 0x38bdf8, pos: [-1.58, 3.48, 1.35], look: [3.25, 1.32, -1.65], vf: 'portrait', fov: 62, hint: '9:16 竖屏：L型20台无椅算力角半包围米白升降桌，环绕感最强' },
        camB: { label: '机位B · 南墙沙龙全景机位', color: 0x22c55e, pos: [-0.95, 2.05, -0.45], look: [1.95, 1.15, 2.55], vf: 'landscape', fov: 56, hint: '南墙白墙沙龙全景：15人面朝常驻手写大屏，完全不逆光' },
        camC: { label: '机位C · 常驻演讲与短视频主摄', color: 0xf97316, pos: [1.95, 1.50, -0.45], look: [1.95, 1.42, 3.05], vf: 'landscape', fov: 44, hint: '10秒开机免拆灯：对准南墙纯白墙与深灰大屏直接开讲' },
        camD: { label: '机位D · 竖屏短视频近景', color: 0xa855f7, pos: [1.95, 1.46, 0.55], look: [1.95, 1.42, 3.05], vf: 'portrait', fov: 44, hint: '纯白墙背景极佳反光：拍黑白手写干货短视频最快' }
      }
    }
  };

  // ==================== 10. 动态状态与场景装配 ====================
  const dynamicGroup = new THREE.Group();
  scene.add(dynamicGroup);

  const state = {
    plan: 1,
    deskColor: 'charcoal',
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
  let selectedObj = null;
  let selBoxHelper = null;
  let labelEntries = [];

  function storageKey(planId) { return 'sz_office_3d_v2_p' + planId; }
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
    document.getElementById('labels-layer').innerHTML = '';
    labelEntries = [];
  }

  function add3DLabel(obj, text, yOffset, cls = '') {
    const el = document.createElement('div');
    el.className = 'tag3d ' + cls;
    el.textContent = text;
    document.getElementById('labels-layer').appendChild(el);
    labelEntries.push({ obj, el, yOffset });
  }

  function buildPlan(planId) {
    while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
    selectables = [];
    camRigs = {};
    deskObj = null;
    screenObj = null;
    salonObj = null;
    clearSelection();
    clearLabels();

    const cfg = PLAN_CONFIGS[planId];
    const overrides = loadOverrides(planId);

    // 1. 地毯
    if (cfg.carpet) {
      addBox(dynamicGroup, cfg.carpet.w, 0.014, cfg.carpet.d, cfg.carpet.x, 0.007, cfg.carpet.z, DESK_MAT.carpet, false, true);
    }

    // 2. 紧凑无椅 20 台算力池
    cfg.racks.forEach(r => {
      const rack = createCompactComputeRack(r.name, r.w, r.d, r.cols, r.dbl);
      const ov = overrides[r.id];
      rack.position.set(ov ? ov.x : r.x, 0, ov ? ov.z : r.z);
      rack.rotation.y = ((ov ? ov.rot : r.rot) * Math.PI) / 180;
      rack.userData.uid = r.id;
      dynamicGroup.add(rack);
      selectables.push(rack);
      add3DLabel(rack, r.name, 1.72);
    });

    // 3. 员工 3 工位区（带 3 把工学椅）
    const staff = createStaffDeskBank(cfg.staff.name);
    const ovSt = overrides[cfg.staff.id];
    staff.position.set(ovSt ? ovSt.x : cfg.staff.x, 0, ovSt ? ovSt.z : cfg.staff.z);
    staff.rotation.y = ((ovSt ? ovSt.rot : cfg.staff.rot) * Math.PI) / 180;
    staff.userData.uid = cfg.staff.id;
    dynamicGroup.add(staff);
    selectables.push(staff);
    add3DLabel(staff, cfg.staff.name, 1.38, 'staff');

    // 4. 厂长米白色电动升降桌
    deskObj = createBossStandingDesk();
    const ovD = overrides['desk'];
    deskObj.position.set(ovD ? ovD.x : cfg.desk.x, 0, ovD ? ovD.z : cfg.desk.z);
    deskObj.rotation.y = ((ovD ? ovD.rot : cfg.desk.rot) * Math.PI) / 180;
    deskObj.userData.uid = 'desk';
    dynamicGroup.add(deskObj);
    selectables.push(deskObj);
    add3DLabel(deskObj, '米白升降桌 · 主控位', 1.56);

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

    // 6. 沙龙观众席（仅沙龙模式可见，可点选微调位置）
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

    applyDeskColor(state.deskColor);
    applyScreenColor(state.screenColor);
    applyDeskHeight(state.deskH);
    applyScreenInch(state.screenInch);
    applyMode(state.mode, false);
    applyCutaway(state.cutaway);
  }

  // ==================== 11. 办公桌配色、屏幕配色、模式联动 ====================
  function applyDeskColor(colorKey) {
    state.deskColor = colorKey;
    const c = DESK_COLORS[colorKey];
    DESK_MAT.top.color.setHex(c.top);
    DESK_MAT.leg.color.setHex(c.leg);
    DESK_MAT.rack.color.setHex(c.rack);
    DESK_MAT.staffChair.color.setHex(c.staffChair);
    DESK_MAT.carpet.color.setHex(c.carpet);
    document.querySelectorAll('[data-deskcolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.deskcolor === colorKey);
    });
  }

  function applyScreenColor(scrKey) {
    state.screenColor = scrKey;
    redrawAllScreens(scrKey);
    spotMatrix.color.setHex(SCREEN_THEMES[scrKey].glowHex);
    document.querySelectorAll('[data-scrcolor]').forEach(el => {
      el.classList.toggle('active', el.dataset.scrcolor === scrKey);
    });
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
    document.getElementById('rng-curtain').value = pct;
    document.getElementById('val-curtain').textContent = pct === 0 ? '全开 0%' : pct === 100 ? '全遮光 100%' : `遮光 ${pct}%`;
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
    document.getElementById('rng-desk-h').value = h;
    const tag = h >= 1.0 ? '站姿演讲' : h >= 0.86 ? '微升沙龙' : '坐姿办公';
    document.getElementById('val-desk-h').textContent = `${h.toFixed(2)} m ${tag}`;
    if (standingDeskTopGroup) standingDeskTopGroup.position.y = h;
  }

  function applyScreenInch(inch) {
    state.screenInch = inch;
    document.getElementById('btn-scr-60').classList.toggle('active', inch === 60);
    document.getElementById('btn-scr-86').classList.toggle('active', inch === 86);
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
    state.mode = modeKey;
    const m = MODES[modeKey];
    applyCurtain(m.curtain);
    applyDeskHeight(m.deskH);

    // 控制沙龙观众席展开/收纳
    if (salonObj) salonObj.visible = m.showSalon;

    // 若未手动覆盖手写大屏位置，按模式自动移至最佳落位
    const ov = loadOverrides(state.plan);
    if (screenObj && !ov['screen']) {
      const cfg = PLAN_CONFIGS[state.plan];
      const dst = cfg.screenPos[m.screenPosKey] || cfg.screenPos.default;
      screenObj.position.set(dst.x, 0, dst.z);
      screenObj.rotation.y = (dst.rot * Math.PI) / 180;
    }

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

  // ==================== 12. 镜头平滑飞行与机位预览 ====================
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
    const isCam = state.view.startsWith('cam');
    if (!isCam || !state.showVf) {
      vf.classList.remove('active');
      return;
    }
    const cfg = PLAN_CONFIGS[state.plan].cams[state.view];
    const frame = document.getElementById('vf-frame');
    frame.className = 'vf-frame ' + cfg.vf;
    document.getElementById('vf-badge').textContent = cfg.vf === 'portrait' ? '9:16 竖屏实时取景预览' : '16:9 横屏实时取景预览';
    document.getElementById('vf-lens').textContent = cfg.label;
    document.getElementById('vf-hint').textContent = cfg.hint;
    document.getElementById('vf-live-hud').style.display = (state.view === 'camA' && state.mode === 'live') ? 'block' : 'none';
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
      flyTo([1.8, 9.2, 11.2], [1.6, 0.8, -0.1], 44);
    } else if (viewKey === 'top') {
      flyTo([1.4, 15.8, 0.01], [1.4, 0.0, 0.0], 44);
    } else if (inCamView) {
      const cfg = PLAN_CONFIGS[state.plan].cams[viewKey];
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
      // 点机位B（沙龙全景）自动展开沙龙椅方便直看
      if (viewKey === 'camB' && salonObj) salonObj.visible = true;
      flyTo(p, tgt, cfg.fov);
      if (window.innerWidth < 1100) document.getElementById('drawer').classList.add('collapsed');
    }
    applyCutaway(state.cutaway);
    updateViewfinder();
  }

  // ==================== 13. 射线点选与 iPad 触控微调 ====================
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
    document.getElementById('inspector').classList.add('show');
    refreshInspector();
  }

  function clearSelection() {
    selectedObj = null;
    state.dragMode = false;
    controls.enabled = true;
    document.getElementById('btn-drag-mode').classList.remove('active');
    document.getElementById('btn-drag-mode').textContent = '✋ 开启单指直接拖移';
    if (selBoxHelper) { scene.remove(selBoxHelper); selBoxHelper = null; }
    document.getElementById('inspector').classList.remove('show');
  }

  function refreshInspector() {
    if (!selectedObj) return;
    document.getElementById('insp-name').textContent = '已选：' + selectedObj.userData.label;
    const deg = Math.round(((selectedObj.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
    const fromWest = (selectedObj.position.x + ROOM_W / 2).toFixed(2);
    const fromNorth = (selectedObj.position.z + ROOM_D / 2).toFixed(2);
    document.getElementById('insp-pos').textContent = `距西墙 ${fromWest}m · 距北墙 ${fromNorth}m · 朝向 ${deg}°`;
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

  // ==================== 14. UI 事件绑定 ====================
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  const drawer = document.getElementById('drawer');
  if (window.innerWidth < 960) drawer.classList.add('collapsed');
  document.getElementById('btn-drawer').addEventListener('click', () => drawer.classList.toggle('collapsed'));

  document.querySelectorAll('.plan-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = Number(btn.dataset.plan);
      state.plan = pid;
      document.querySelectorAll('.plan-card').forEach(b => b.classList.toggle('active', Number(b.dataset.plan) === pid));
      buildPlan(pid);
      if (state.view.startsWith('cam')) setView(state.view);
      showToast('已切换：' + PLAN_CONFIGS[pid].name);
    });
  });

  document.querySelectorAll('[data-deskcolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ck = btn.dataset.deskcolor;
      applyDeskColor(ck);
      showToast('办公桌已切换为：' + DESK_COLORS[ck].name);
    });
  });

  document.querySelectorAll('[data-scrcolor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sk = btn.dataset.scrcolor;
      applyScreenColor(sk);
      showToast('屏幕色彩已切换为：' + SCREEN_THEMES[sk].name);
    });
  });

  document.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mk = btn.dataset.mode;
      applyMode(mk, true);
      showToast('已切换模式：' + MODES[mk].name);
    });
  });

  document.querySelectorAll('.cam-btn').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  document.getElementById('rng-desk-h').addEventListener('input', e => applyDeskHeight(parseFloat(e.target.value)));
  document.getElementById('rng-curtain').addEventListener('input', e => applyCurtain(parseInt(e.target.value, 10)));
  document.getElementById('btn-scr-60').addEventListener('click', () => { applyScreenInch(60); showToast('深灰大屏已切为 60 英寸比例'); });
  document.getElementById('btn-scr-86').addEventListener('click', () => { applyScreenInch(86); showToast('深灰大屏已切为 86 英寸比例'); });

  function bindSwitch(id, onToggle) {
    const el = document.getElementById(id);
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

  document.getElementById('insp-close').addEventListener('click', clearSelection);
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
  document.getElementById('btn-drag-mode').addEventListener('click', (e) => {
    state.dragMode = !state.dragMode;
    controls.enabled = !state.dragMode;
    e.target.classList.toggle('active', state.dragMode);
    e.target.textContent = state.dragMode ? '✅ 拖移中（点此恢复旋转）' : '✋ 开启单指直接拖移';
    showToast(state.dragMode ? '已锁定视角：单指直接拖动选中家具' : '已恢复视角旋转');
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    try { localStorage.removeItem(storageKey(state.plan)); } catch {}
    buildPlan(state.plan);
    showToast('已恢复本方案默认布局');
  });

  document.getElementById('btn-export').addEventListener('click', () => {
    const lines = [
      `【深圳办公室3D微调结果 V2】`,
      `当前方案：${PLAN_CONFIGS[state.plan].name}`,
      `新购办公桌配色：${DESK_COLORS[state.deskColor].name}（原房白墙与浅灰地砖不变）`,
      `屏幕显示色彩：${SCREEN_THEMES[state.screenColor].name}`,
      `自有设备：米白升降桌高 ${state.deskH.toFixed(2)}m · 深灰外壳大屏 ${state.screenInch}英寸 · 遮光帘 ${state.curtain}%`
    ];
    selectables.filter(o => o.visible).forEach(obj => {
      const fx = (obj.position.x + ROOM_W / 2).toFixed(2);
      const fz = (obj.position.z + ROOM_D / 2).toFixed(2);
      const deg = Math.round(((obj.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
      lines.push(`- ${obj.userData.label}：距西墙 ${fx}m，距北墙 ${fz}m，朝向 ${deg}°`);
    });
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('已复制坐标与配色，直接粘回群里即可')).catch(() => prompt('请全选复制：', text));
    } else {
      prompt('请全选复制：', text);
    }
  });

  // ==================== 15. 渲染循环 ====================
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

  // 启动并支持 URL 参数
  const sp = new URLSearchParams(window.location.search);
  const initPlan = [1, 2, 3].includes(Number(sp.get('plan'))) ? Number(sp.get('plan')) : 1;
  const initDesk = DESK_COLORS[sp.get('desk')] ? sp.get('desk') : 'charcoal';
  const initScr = SCREEN_THEMES[sp.get('scr')] ? sp.get('scr') : 'cyan';
  const initMode = MODES[sp.get('mode')] ? sp.get('mode') : 'office';
  const initView = sp.get('view') || 'orbit';

  state.plan = initPlan;
  state.deskColor = initDesk;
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
