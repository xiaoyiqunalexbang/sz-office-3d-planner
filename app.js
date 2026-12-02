/* 深圳新办公室 3D 交互空间规划器 · 专为 iPad 触控与多方案对比打磨 */
(function () {
  'use strict';

  // ==================== 1. 基础尺寸常量（严格按 11550mm x 6950mm 实景） ====================
  const ROOM_W = 11.55; // X: -5.775 ~ +5.775 (西 -> 东)
  const ROOM_D = 6.95;  // Z: -3.475 ~ +3.475 (北 -> 南)
  const ROOM_H = 5.20;  // 挑空层高
  const WEST_X = -1.65; // 西侧复式与东侧挑空大厅分界线 (东侧净长约 7.42m)
  const MEZZ_Y = 2.65;  // 二层夹层楼板高度

  // ==================== 2. 四套配色与软装风格 ====================
  const THEMES = {
    cyber: {
      name: '暗夜赛博指挥舱',
      bg: 0x0f1420,
      wall: 0x353c4c,
      wallAccent: 0x2a3140,
      floor: 0x333947,
      mezzFloor: 0x73543d,
      deskTop: 0x3d322b,
      deskLeg: 0x1e222b,
      chair: 0x282e3a,
      carpet: 0x273042,
      sofa: 0x4b5568,
      curtain: 0x272e3d,
      slatColor: 0x573f2c,
      showSlats: true,
      screenGlow: 1.25,
      ambientColor: 0xc2d8f8,
      warmLight: 0xffd093
    },
    gallery: {
      name: '极简黑白画廊风',
      bg: 0x161922,
      wall: 0xf1f3f5,
      wallAccent: 0xe5e7eb,
      floor: 0xe8eaed,
      mezzFloor: 0x9b7653,
      deskTop: 0x24262b,
      deskLeg: 0x141414,
      chair: 0x202226,
      carpet: 0xd1d5db,
      sofa: 0x4b5563,
      curtain: 0x4b5563,
      slatColor: 0x2a2a2a,
      showSlats: false,
      screenGlow: 0.92,
      ambientColor: 0xffffff,
      warmLight: 0xfff1dc
    },
    warmwood: {
      name: '暖木高端会所风',
      bg: 0x171411,
      wall: 0xede6da,
      wallAccent: 0xd8cbb8,
      floor: 0xd9d2c7,
      mezzFloor: 0x8b5e3c,
      deskTop: 0x6b472d,
      deskLeg: 0x25201c,
      chair: 0x322b26,
      carpet: 0xc2b7a6,
      sofa: 0xb66e41,
      curtain: 0x5b5248,
      slatColor: 0x7c5233,
      showSlats: true,
      screenGlow: 0.95,
      ambientColor: 0xffeedb,
      warmLight: 0xffcb8c
    },
    spacegray: {
      name: '太空灰科技总部',
      bg: 0x10141c,
      wall: 0xcbd2dc,
      wallAccent: 0xb4becc,
      floor: 0xbec6d1,
      mezzFloor: 0x7c6e60,
      deskTop: 0x3c4350,
      deskLeg: 0x8c96a6,
      chair: 0x2b313c,
      carpet: 0x647082,
      sofa: 0x475569,
      curtain: 0x3b4454,
      slatColor: 0x4b5563,
      showSlats: false,
      screenGlow: 1.08,
      ambientColor: 0xdbeafe,
      warmLight: 0xe0f2fe
    }
  };

  // ==================== 3. 四大场景模式参数 ====================
  const MODES = {
    office: {
      name: '日常办公',
      curtain: 0,
      deskH: 0.76,
      ambientMul: 1.0,
      sunMul: 1.15,
      spotMul: 0.55,
      screenMul: 0.85,
      keynotePos: false
    },
    live: {
      name: '直播模式',
      curtain: 85,
      deskH: 0.78,
      ambientMul: 0.48,
      sunMul: 0.18,
      spotMul: 1.45,
      screenMul: 1.35,
      keynotePos: false
    },
    keynote: {
      name: '线上年度演讲',
      curtain: 100,
      deskH: 1.12,
      ambientMul: 0.42,
      sunMul: 0.08,
      spotMul: 1.65,
      screenMul: 1.25,
      keynotePos: true
    },
    claude: {
      name: 'Claude 模式',
      curtain: 65,
      deskH: 0.76,
      ambientMul: 0.56,
      sunMul: 0.35,
      spotMul: 1.15,
      screenMul: 1.45,
      keynotePos: false
    }
  };

  // ==================== 4. 程序化 Canvas 高清纹理 ====================
  function makeScreenTexture(variant) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 288;
    const g = c.getContext('2d');
    g.fillStyle = '#070b14';
    g.fillRect(0, 0, 512, 288);

    // 顶栏
    g.fillStyle = '#111827';
    g.fillRect(0, 0, 512, 28);
    ['#ef4444', '#f59e0b', '#22c55e'].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath(); g.arc(16 + i * 16, 14, 4.5, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = '#94a3b8';
    g.font = 'bold 12px monospace';
    g.fillText(variant === 0 ? 'AI-AGENT CLUSTER · LIVE' : variant === 1 ? 'TOKEN TELEMETRY · 20 NODES' : 'CODE PIPELINE · RUNNING', 72, 18);

    if (variant === 0) {
      // 代码终端风
      const colors = ['#38bdf8', '#a855f7', '#4ade80', '#e2e8f0', '#fb923c'];
      for (let i = 0; i < 14; i++) {
        const y = 44 + i * 17;
        g.fillStyle = '#334155';
        g.fillRect(14, y, 22, 8);
        const indent = (i % 4) * 18;
        g.fillStyle = colors[i % colors.length];
        g.fillRect(46 + indent, y, 70 + ((i * 53) % 160), 8);
        g.fillStyle = '#1e293b';
        g.fillRect(300, y, 188, 10);
        g.fillStyle = i % 3 === 0 ? '#38bdf8' : '#22c55e';
        g.fillRect(300, y, 40 + ((i * 37) % 135), 10);
      }
    } else if (variant === 1) {
      // 柱状图与大盘数据
      g.fillStyle = '#38bdf8';
      g.font = 'bold 34px sans-serif';
      g.fillText('76.8 亿', 22, 82);
      g.fillStyle = '#94a3b8';
      g.font = '14px sans-serif';
      g.fillText('今日多模型算力调度吞吐', 22, 104);
      for (let i = 0; i < 12; i++) {
        const bh = 35 + ((i * 29) % 115);
        g.fillStyle = i % 2 === 0 ? '#38bdf8' : '#818cf8';
        g.fillRect(24 + i * 38, 260 - bh, 24, bh);
      }
    } else {
      // 节点监控矩阵
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 4; k++) {
          const x = 18 + k * 122, y = 44 + r * 78;
          g.fillStyle = '#0f172a';
          g.strokeStyle = (r + k) % 2 === 0 ? '#38bdf8' : '#22c55e';
          g.lineWidth = 2;
          g.fillRect(x, y, 108, 64);
          g.strokeRect(x, y, 108, 64);
          g.fillStyle = '#e2e8f0';
          g.font = 'bold 12px monospace';
          g.fillText('NODE-' + String(r * 4 + k + 1).padStart(2, '0'), x + 10, y + 22);
          g.fillStyle = '#38bdf8';
          g.fillRect(x + 10, y + 36, 30 + ((r * 19 + k * 23) % 62), 10);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeWhiteboardTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 576;
    const g = c.getContext('2d');
    // 黑白极简手写干货板书风（贴合厂长短视频标志性视觉）
    g.fillStyle = '#10141d';
    g.fillRect(0, 0, 1024, 576);
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 1;
    for (let x = 0; x < 1024; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 576); g.stroke(); }
    for (let y = 0; y < 576; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }

    g.fillStyle = '#ffffff';
    g.font = 'bold 46px "PingFang SC", sans-serif';
    g.fillText('一人公司 × AI 算力军团核心飞轮', 64, 96);
    g.fillStyle = '#38bdf8';
    g.fillRect(64, 118, 360, 5);

    const boxes = [
      { x: 64, y: 175, w: 260, h: 145, t: '01 · 强人设流量', s: '短视频 + 直播高密度出镜' },
      { x: 382, y: 175, w: 260, h: 145, t: '02 · 20台AI算力阵', s: '内容/剪辑/交付全天候并行' },
      { x: 700, y: 175, w: 260, h: 145, t: '03 · 高客单私域转化', s: '年度演讲 + 闭门成交闭环' }
    ];
    boxes.forEach((b, idx) => {
      g.strokeStyle = idx === 1 ? '#38bdf8' : '#e2e8f0';
      g.lineWidth = 3;
      g.strokeRect(b.x, b.y, b.w, b.h);
      g.fillStyle = '#ffffff';
      g.font = 'bold 26px "PingFang SC", sans-serif';
      g.fillText(b.t, b.x + 20, b.y + 56);
      g.fillStyle = '#cbd5e1';
      g.font = '20px "PingFang SC", sans-serif';
      g.fillText(b.s, b.x + 20, b.y + 104);
      if (idx < 2) {
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(b.x + b.w + 8, b.y + 72); g.lineTo(b.x + b.w + 50, b.y + 72); g.stroke();
      }
    });

    // 手写曲线
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(80, 480);
    g.quadraticCurveTo(360, 450, 560, 390);
    g.quadraticCurveTo(760, 355, 930, 365);
    g.stroke();
    g.fillStyle = '#fcd34d';
    g.font = 'bold 24px "PingFang SC", sans-serif';
    g.fillText('60寸手写大屏 · 支持一键切换86寸比例预览', 64, 520);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeTileTexture(baseHex, lineHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = lineHex; g.lineWidth = 2;
    g.strokeRect(1, 1, 254, 254);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 8);
    return tex;
  }

  const SCREEN_TEXS = [makeScreenTexture(0), makeScreenTexture(1), makeScreenTexture(2)];
  const WB_TEX = makeWhiteboardTexture();

  // ==================== 5. Three.js 场景初始化 ====================
  const wrap = document.getElementById('canvas-wrap');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(THEMES.cyber.bg);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(1.8, 9.2, 11.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  wrap.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.minDistance = 2.0;
  controls.maxDistance = 22.0;
  controls.target.set(1.6, 0.8, -0.1);
  controls.update();

  // 灯光系统（多层次建筑柔光 + 重点射灯，确保暗夜风也通透有层次）
  const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.45);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x3b3f4a, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.25);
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

  // 挑空区轨道暖金/冷白射灯
  const spotMain = new THREE.SpotLight(0xffd29d, 1.25, 16, Math.PI / 3.2, 0.55, 1.2);
  spotMain.position.set(0.2, 4.9, 0.4);
  spotMain.target.position.set(0.2, 0.8, 0.2);
  scene.add(spotMain, spotMain.target);

  const spotMatrix = new THREE.SpotLight(0x7dd3fc, 0.9, 14, Math.PI / 2.6, 0.6, 1.2);
  spotMatrix.position.set(2.2, 4.9, -1.6);
  spotMatrix.target.position.set(2.2, 0.8, -1.6);
  scene.add(spotMatrix, spotMatrix.target);

  const spotStage = new THREE.SpotLight(0xffe6c7, 0.9, 14, Math.PI / 3.0, 0.6, 1.2);
  spotStage.position.set(2.8, 4.8, 2.0);
  spotStage.target.position.set(2.8, 1.2, 2.4);
  scene.add(spotStage, spotStage.target);

  // 共享可换肤材质池
  const MAT = {
    wall: new THREE.MeshStandardMaterial({ color: THEMES.cyber.wall, roughness: 0.86, metalness: 0.02 }),
    wallAccent: new THREE.MeshStandardMaterial({ color: THEMES.cyber.wallAccent, roughness: 0.82 }),
    floor: new THREE.MeshStandardMaterial({ color: THEMES.cyber.floor, roughness: 0.55, metalness: 0.05 }),
    mezzFloor: new THREE.MeshStandardMaterial({ color: THEMES.cyber.mezzFloor, roughness: 0.68 }),
    deskTop: new THREE.MeshStandardMaterial({ color: THEMES.cyber.deskTop, roughness: 0.58, metalness: 0.08 }),
    deskLeg: new THREE.MeshStandardMaterial({ color: THEMES.cyber.deskLeg, roughness: 0.4, metalness: 0.55 }),
    chair: new THREE.MeshStandardMaterial({ color: THEMES.cyber.chair, roughness: 0.65 }),
    carpet: new THREE.MeshStandardMaterial({ color: THEMES.cyber.carpet, roughness: 0.95 }),
    sofa: new THREE.MeshStandardMaterial({ color: THEMES.cyber.sofa, roughness: 0.85 }),
    curtain: new THREE.MeshStandardMaterial({ color: THEMES.cyber.curtain, roughness: 0.9, side: THREE.DoubleSide }),
    slat: new THREE.MeshStandardMaterial({ color: THEMES.cyber.slatColor, roughness: 0.72 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9ec5e8, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.1 }),
    frostedGlass: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.45, roughness: 0.35 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.28, metalness: 0.85 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.35, metalness: 0.7 }),
    whiteMarble: new THREE.MeshStandardMaterial({ color: 0xf0f1f3, roughness: 0.32 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x422d1e, roughness: 0.62 }),
    blanket: new THREE.MeshStandardMaterial({ color: 0xe6d5c1, roughness: 0.92 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xc26d3a, roughness: 0.85 })
  };

  // ==================== 6. 构建 1:1 真实建筑本体（静物层） ====================
  const archGroup = new THREE.Group();
  scene.add(archGroup);

  const cutawayWalls = []; // 南墙与屋顶，用于俯瞰时自动半透明剖切
  let slatsGroup = null;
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
    // 1. 一层地板 (11.55 x 6.95)
    addBox(archGroup, ROOM_W, 0.14, ROOM_D, 0, -0.07, 0, MAT.floor, false, true);

    // 地面网格参考细线（极淡，帮助看清尺度，每 1 米一格）
    const grid = new THREE.GridHelper(12, 12, 0x475569, 0x334155);
    grid.position.set(0.2, 0.003, 0);
    grid.material.opacity = 0.14;
    grid.material.transparent = true;
    archGroup.add(grid);

    // 2. 四周墙体：北墙(z=-3.475)、西墙(x=-5.775)、南墙(z=+3.475可剖切)、东侧通高落地窗(x=+5.775)
    const t = 0.2;
    addBox(archGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, -ROOM_D / 2 - t / 2, MAT.wall, true, true); // 北墙
    addBox(archGroup, t, ROOM_H, ROOM_D, -ROOM_W / 2 - t / 2, ROOM_H / 2, 0, MAT.wall, true, true); // 西墙
    const southWall = addBox(archGroup, ROOM_W + t * 2, ROOM_H, t, 0, ROOM_H / 2, ROOM_D / 2 + t / 2, MAT.wall, false, true); // 南墙
    cutawayWalls.push(southWall);
    // 南墙剖切时的低矮边界踢脚线，始终提示南墙准确边界不挡视线
    addBox(archGroup, ROOM_W + t * 2, 0.22, t, 0, 0.11, ROOM_D / 2 + t / 2, MAT.wallAccent, false, true);

    // 吸音木格栅（北墙装饰段，暗夜与暖木风格下开启）
    slatsGroup = new THREE.Group();
    for (let x = -1.2; x <= 4.1; x += 0.14) {
      addBox(slatsGroup, 0.055, 4.5, 0.04, x, 2.35, -ROOM_D / 2 + 0.025, MAT.slat, false, true);
    }
    archGroup.add(slatsGroup);

    // 3. 东侧：东北角通顶黑框玻璃展示柜 + 5.5m 通高落地幕墙
    // 东北角展示柜 (z: -3.475 ~ -2.05)
    addBox(archGroup, 0.55, 4.7, 1.38, ROOM_W / 2 - 0.28, 2.35, -2.76, MAT.woodDark, true, true);
    addBox(archGroup, 0.04, 4.5, 1.26, ROOM_W / 2 - 0.56, 2.35, -2.76, MAT.glass, false, false);
    for (let sy = 0.8; sy <= 3.6; sy += 0.7) {
      addBox(archGroup, 0.48, 0.03, 1.28, ROOM_W / 2 - 0.28, sy, -2.76, MAT.gold, false, false);
    }

    // 东侧落地玻璃窗 (z: -2.05 ~ +3.475)
    const winLen = 5.52;
    const winCz = -2.05 + winLen / 2;
    addBox(archGroup, 0.06, ROOM_H - 0.3, winLen, ROOM_W / 2 + 0.03, ROOM_H / 2, winCz, MAT.glass, false, false);
    // 窗框竖梃与横梁
    for (let z = -2.05; z <= 3.5; z += 1.38) {
      addBox(archGroup, 0.12, ROOM_H, 0.08, ROOM_W / 2 + 0.04, ROOM_H / 2, z, MAT.darkMetal, false, false);
    }
    addBox(archGroup, 0.12, 0.10, winLen, ROOM_W / 2 + 0.04, 3.3, winCz, MAT.darkMetal, false, false);
    addBox(archGroup, 0.14, 0.16, winLen, ROOM_W / 2 + 0.04, 0.08, winCz, MAT.darkMetal, false, false);

    // 窗外柔和天光背景板 + 远景写字楼剪影 + 绿树
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x3b6ea5, side: THREE.DoubleSide });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), skyMat);
    skyPlane.rotation.y = -Math.PI / 2;
    skyPlane.position.set(ROOM_W / 2 + 3.2, 3.2, 0.6);
    archGroup.add(skyPlane);
    // 窗外树冠
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x3f7a44, roughness: 0.9 });
    for (let i = 0; i < 3; i++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.95 + i * 0.15, 12, 10), treeMat);
      bush.position.set(ROOM_W / 2 + 1.8, 1.3 + (i % 2) * 0.4, -0.5 + i * 1.9);
      archGroup.add(bush);
    }

    // 东侧电动全遮光卷帘（高度随 0~100% 实时伸缩）
    curtainMesh = new THREE.Mesh(new THREE.PlaneGeometry(winLen - 0.12, ROOM_H - 0.3), MAT.curtain);
    curtainMesh.rotation.y = -Math.PI / 2;
    curtainMesh.position.set(ROOM_W / 2 - 0.06, ROOM_H - 0.15, winCz);
    curtainMesh.scale.y = 0.02;
    archGroup.add(curtainMesh);
    // 窗帘盒
    addBox(archGroup, 0.24, 0.18, winLen, ROOM_W / 2 - 0.12, ROOM_H - 0.12, winCz, MAT.darkMetal, false, false);

    // 4. 挑空吊顶与线性磁吸轨道灯（归入剖切列表，俯视自动隐去）
    const ceilGroup = new THREE.Group();
    addBox(ceilGroup, ROOM_W, 0.15, ROOM_D, 0, ROOM_H + 0.075, 0, MAT.wallAccent, false, false);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed });
    addBox(ceilGroup, 6.2, 0.04, 0.07, 2.0, ROOM_H - 0.04, -1.6, ledMat, false, false);
    addBox(ceilGroup, 6.2, 0.04, 0.07, 2.0, ROOM_H - 0.04, 1.6, ledMat, false, false);
    archGroup.add(ceilGroup);
    cutawayWalls.push(ceilGroup);

    // 5. 西侧一层：门厅玄关、楼梯、厨房、开放吧台、卫生间
    // 门厅隔断矮墙/装饰柱（西北）
    addBox(archGroup, 2.8, 2.6, 0.16, -4.2, 1.3, -1.75, MAT.wallAccent);
    // 入户棕色防盗门（西墙西北角）
    addBox(archGroup, 0.08, 2.2, 1.0, -ROOM_W / 2 + 0.05, 1.1, -2.55, MAT.woodDark);
    // 楼梯（x: -5.65 ~ -4.55, z: -1.65 ~ +1.55）
    for (let i = 0; i < 12; i++) {
      addBox(archGroup, 1.05, 0.22, 0.25, -5.15, 0.11 + i * 0.22, -1.35 + i * 0.24, MAT.woodDark);
    }
    // 下沉式厨餐区橱柜（x: -4.4 ~ -3.4）
    addBox(archGroup, 0.65, 0.88, 3.0, -4.15, 0.44, -0.05, MAT.wallAccent);
    addBox(archGroup, 0.68, 0.05, 3.04, -4.15, 0.90, -0.05, MAT.whiteMarble);
    addBox(archGroup, 0.42, 0.72, 2.6, -4.25, 2.02, -0.05, MAT.woodDark);
    // 冰箱
    addBox(archGroup, 0.68, 1.92, 0.72, -4.15, 0.96, -1.3, MAT.darkMetal);

    // 开放式竖格栅大理石吧台（x: -2.05, z: 0.0, 长 2.65m）
    addBox(archGroup, 0.62, 1.02, 2.65, -2.05, 0.51, 0.05, MAT.woodDark);
    for (let z = -1.2; z <= 1.3; z += 0.11) {
      addBox(archGroup, 0.03, 0.98, 0.04, -1.73, 0.51, z, MAT.slat, false, false);
    }
    addBox(archGroup, 0.74, 0.06, 2.75, -2.02, 1.04, 0.05, MAT.whiteMarble);
    // 3 把黑色高脚吧台凳
    [-0.75, 0.05, 0.85].forEach(bz => {
      addBox(archGroup, 0.36, 0.05, 0.36, -1.52, 0.72, bz, MAT.chair);
      addBox(archGroup, 0.04, 0.72, 0.04, -1.52, 0.36, bz, MAT.darkMetal);
    });

    // 外卫隔断与高柜（西南角 x: -5.77 ~ -1.85, z: 1.65 ~ 3.47）
    addBox(archGroup, 3.85, 2.62, 0.14, -3.85, 1.31, 1.65, MAT.wallAccent);
    addBox(archGroup, 0.14, 2.62, 1.82, -1.92, 1.31, 2.56, MAT.wallAccent);
    // 面向大厅的深色高柜（吧台以南，紧贴二层楼板底面不穿模）
    addBox(archGroup, 0.62, 2.56, 1.4, -2.05, 1.28, 2.72, MAT.woodDark);

    // 6. 二层夹层 (21.4㎡, x: -5.775 ~ -1.65, z: -3.475 ~ +3.475, y = 2.65)
    const mezzW = WEST_X - (-ROOM_W / 2); // 4.125m
    const mezzCx = -ROOM_W / 2 + mezzW / 2;
    addBox(archGroup, mezzW, 0.18, ROOM_D, mezzCx, MEZZ_Y - 0.09, 0, MAT.mezzFloor, true, true);
    // 二层面向挑空大厅的黑框磨砂玻璃护栏（实拍视频标志性元素！）
    addBox(archGroup, 0.04, 1.02, ROOM_D - 0.2, WEST_X - 0.04, MEZZ_Y + 0.51, 0, MAT.frostedGlass, false, false);
    addBox(archGroup, 0.08, 0.06, ROOM_D - 0.1, WEST_X - 0.04, MEZZ_Y + 1.04, 0, MAT.darkMetal);
    for (let z = -3.2; z <= 3.2; z += 1.6) {
      addBox(archGroup, 0.06, 1.05, 0.06, WEST_X - 0.04, MEZZ_Y + 0.52, z, MAT.darkMetal);
    }

    // 二层家具：喝茶接待长桌 + 4椅 + 午休贵妃椅（配小枕头和盖毯！）
    // 茶桌（二楼偏南中）
    addBox(archGroup, 1.15, 0.05, 1.9, -2.95, MEZZ_Y + 0.72, 0.85, MAT.woodDark);
    addBox(archGroup, 0.08, 0.72, 0.08, -3.42, MEZZ_Y + 0.36, 0.05, MAT.darkMetal);
    addBox(archGroup, 0.08, 0.72, 0.08, -2.48, MEZZ_Y + 0.36, 0.05, MAT.darkMetal);
    addBox(archGroup, 0.08, 0.72, 0.08, -3.42, MEZZ_Y + 0.36, 1.65, MAT.darkMetal);
    addBox(archGroup, 0.08, 0.72, 0.08, -2.48, MEZZ_Y + 0.36, 1.65, MAT.darkMetal);
    // 茶具
    addBox(archGroup, 0.52, 0.04, 0.36, -2.95, MEZZ_Y + 0.76, 0.85, MAT.darkMetal);
    // 4 把茶椅
    [-0.35, 0.35].forEach(dz => {
      addBox(archGroup, 0.42, 0.44, 0.42, -3.82, MEZZ_Y + 0.22, 0.85 + dz, MAT.sofa);
      addBox(archGroup, 0.42, 0.44, 0.42, -2.10, MEZZ_Y + 0.22, 0.85 + dz, MAT.sofa);
    });
    // 午休贵妃椅（二楼偏北安静区，配小抱枕+米色盖毯）
    addBox(archGroup, 1.85, 0.38, 0.88, -3.45, MEZZ_Y + 0.19, -2.15, MAT.sofa);
    addBox(archGroup, 0.28, 0.65, 0.88, -4.25, MEZZ_Y + 0.42, -2.15, MAT.sofa); // 靠背
    addBox(archGroup, 0.34, 0.18, 0.42, -4.02, MEZZ_Y + 0.46, -2.15, MAT.pillow); // 小枕头
    addBox(archGroup, 0.75, 0.06, 0.78, -2.95, MEZZ_Y + 0.41, -2.15, MAT.blanket); // 午休盖毯

    // 7. 地面 3 处金色地插（挑空大厅北半区中轴真实还原）
    [0.85, 1.95, 3.05].forEach(gx => {
      addBox(archGroup, 0.22, 0.015, 0.22, gx, 0.008, -1.15, MAT.gold, false, false);
    });

    // 8. 建筑外框精确尺寸标尺线 (11.55m x 6.95m)
    const dimMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
    const northDim = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-ROOM_W / 2, 0.05, -ROOM_D / 2 - 0.55),
      new THREE.Vector3(ROOM_W / 2, 0.05, -ROOM_D / 2 - 0.55)
    ]);
    archGroup.add(new THREE.Line(northDim, dimMat));
    const eastDim = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(ROOM_W / 2 + 0.55, 0.05, -ROOM_D / 2),
      new THREE.Vector3(ROOM_W / 2 + 0.55, 0.05, ROOM_D / 2)
    ]);
    archGroup.add(new THREE.Line(eastDim, dimMat));
  }

  buildArchitecture();

  // ==================== 7. 可复用的精细 3D 家具工厂 ====================
  const screenMeshes = []; // 用于随模式动态调节屏幕自发光强度

  function createSinglePC(variantIdx) {
    const g = new THREE.Group();
    // 27 寸显示器
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.36, 0.028), MAT.darkMetal);
    bezel.position.set(0, 0.32, 0);
    bezel.castShadow = true;
    g.add(bezel);

    const sMat = new THREE.MeshStandardMaterial({
      map: SCREEN_TEXS[variantIdx % 3],
      emissive: 0xffffff,
      emissiveMap: SCREEN_TEXS[variantIdx % 3],
      emissiveIntensity: 1.0,
      roughness: 0.2
    });
    screenMeshes.push(sMat);
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.33), sMat);
    disp.position.set(0, 0.32, 0.016);
    g.add(disp);

    // 显示器支架与底座
    addBox(g, 0.04, 0.16, 0.03, 0, 0.11, -0.02, MAT.darkMetal, false, false);
    addBox(g, 0.22, 0.016, 0.16, 0, 0.008, 0, MAT.darkMetal, false, false);

    // 迷你主机 + 蓝色运行灯 + 键盘
    addBox(g, 0.16, 0.045, 0.16, 0.21, 0.023, 0.02, MAT.darkMetal, false, false);
    addBox(g, 0.36, 0.015, 0.12, -0.02, 0.008, 0.16, MAT.chair, false, false);
    return g;
  }

  function createOfficeChair() {
    const g = new THREE.Group();
    // 五星脚简化十字底+轮子
    addBox(g, 0.50, 0.04, 0.06, 0, 0.06, 0, MAT.darkMetal, false, false);
    addBox(g, 0.06, 0.04, 0.50, 0, 0.06, 0, MAT.darkMetal, false, false);
    addBox(g, 0.05, 0.38, 0.05, 0, 0.25, 0, MAT.darkMetal, false, false);
    // 座垫与网布靠背
    addBox(g, 0.48, 0.07, 0.46, 0, 0.45, 0, MAT.chair);
    addBox(g, 0.46, 0.52, 0.05, 0, 0.74, -0.21, MAT.chair);
    return g;
  }

  // 创建单排或双面电脑长桌组（自动排入指定数量电脑与工学椅）
  function createComputerBank(name, length, depth, countSideA, countSideB, showChairs) {
    const group = new THREE.Group();
    const deskH = 0.75;
    // 桌面与稳固钢架腿
    addBox(group, length, 0.045, depth, 0, deskH, 0, MAT.deskTop);
    const lx = length / 2 - 0.12;
    const lz = depth / 2 - 0.08;
    addBox(group, 0.06, deskH, depth - 0.12, -lx, deskH / 2, 0, MAT.deskLeg);
    addBox(group, 0.06, deskH, depth - 0.12, lx, deskH / 2, 0, MAT.deskLeg);
    if (length > 2.6) addBox(group, 0.06, deskH, depth - 0.12, 0, deskH / 2, 0, MAT.deskLeg);
    // 桌底中央理线槽
    addBox(group, length - 0.24, 0.10, 0.14, 0, deskH - 0.10, 0, MAT.darkMetal, false, false);

    // Side A (朝 +Z 方向看屏，电脑在 -Z 侧或居中)
    if (countSideA > 0) {
      const step = (length - 0.26) / countSideA;
      const startX = -(length - 0.26) / 2 + step / 2;
      for (let i = 0; i < countSideA; i++) {
        const px = startX + i * step;
        const pc = createSinglePC(i);
        pc.position.set(px, deskH + 0.025, countSideB > 0 ? 0.18 : -depth / 2 + 0.22);
        group.add(pc);
        if (showChairs) {
          const ch = createOfficeChair();
          ch.position.set(px, 0, depth / 2 + 0.36);
          ch.rotation.y = Math.PI;
          group.add(ch);
        }
      }
    }

    // Side B (双面背靠背，朝 -Z 方向看屏)
    if (countSideB > 0) {
      const step = (length - 0.26) / countSideB;
      const startX = -(length - 0.26) / 2 + step / 2;
      for (let i = 0; i < countSideB; i++) {
        const px = startX + i * step;
        const pc = createSinglePC(i + 1);
        pc.position.set(px, deskH + 0.025, -0.18);
        pc.rotation.y = Math.PI;
        group.add(pc);
        if (showChairs) {
          const ch = createOfficeChair();
          ch.position.set(px, 0, -depth / 2 - 0.36);
          group.add(ch);
        }
      }
    }

    group.userData = { selectable: true, label: name, kind: 'bank' };
    return group;
  }

  // 创建厂长电动升降桌（高度可实时升降！）
  let standingDeskTopGroup = null;
  function createStandingDesk() {
    const group = new THREE.Group();
    // 固定底脚与下套管
    addBox(group, 0.08, 0.04, 0.72, -0.68, 0.02, 0, MAT.darkMetal);
    addBox(group, 0.08, 0.04, 0.72, 0.68, 0.02, 0, MAT.darkMetal);
    addBox(group, 0.08, 0.68, 0.08, -0.68, 0.36, 0, MAT.darkMetal);
    addBox(group, 0.08, 0.68, 0.08, 0.68, 0.36, 0, MAT.darkMetal);

    // 可升降上半部分
    const topG = new THREE.Group();
    topG.position.y = 0.76;
    // 内伸缩柱
    addBox(topG, 0.06, 0.55, 0.06, -0.68, -0.28, 0, MAT.deskLeg, false, false);
    addBox(topG, 0.06, 0.55, 0.06, 0.68, -0.28, 0, MAT.deskLeg, false, false);
    // 1.75m x 0.82m 宽大主控桌面
    addBox(topG, 1.75, 0.05, 0.82, 0, 0, 0, MAT.deskTop);
    // 双联主控大屏 + 笔记本 + 专业动圈直播麦
    const pcL = createSinglePC(0); pcL.position.set(-0.34, 0.025, -0.18); pcL.rotation.y = 0.14; topG.add(pcL);
    const pcR = createSinglePC(1); pcR.position.set(0.32, 0.025, -0.18); pcR.rotation.y = -0.14; topG.add(pcR);
    // 桌面小算力塔 & 直播麦克风悬臂
    addBox(topG, 0.28, 0.02, 0.22, -0.58, 0.035, 0.16, MAT.darkMetal);
    addBox(topG, 0.03, 0.42, 0.03, 0.66, 0.22, 0.08, MAT.darkMetal);
    addBox(topG, 0.34, 0.03, 0.03, 0.50, 0.42, 0.12, MAT.darkMetal);
    const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12), MAT.gold);
    mic.rotation.z = Math.PI / 2.4;
    mic.position.set(0.32, 0.38, 0.16);
    topG.add(mic);

    group.add(topG);
    standingDeskTopGroup = topG;

    // 老板高背工学主椅（放在 +Z 方向，坐下朝 -Z 看屏幕）
    const bossChair = createOfficeChair();
    bossChair.position.set(0, 0, 0.68);
    bossChair.rotation.y = Math.PI;
    // 加头枕凸显主椅
    addBox(bossChair, 0.28, 0.15, 0.06, 0, 1.12, -0.21, MAT.chair);
    group.add(bossChair);

    group.userData = { selectable: true, label: '电动升降桌 · 主控C位', kind: 'desk' };
    return group;
  }

  // 创建 60 英寸移动手写大显示屏（支持一键切 60寸 / 86寸 对比！）
  let screenPanelGroup = null;
  function createMobileScreen() {
    const group = new THREE.Group();
    // 重型带锁万向轮 H 型底座
    addBox(group, 1.18, 0.06, 0.72, 0, 0.10, 0, MAT.darkMetal);
    [[-0.52, -0.30], [0.52, -0.30], [-0.52, 0.30], [0.52, 0.30]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), MAT.chair);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.045, wz);
      group.add(wheel);
    });
    // 双立柱
    addBox(group, 0.06, 1.48, 0.06, -0.32, 0.84, -0.05, MAT.darkMetal);
    addBox(group, 0.06, 1.48, 0.06, 0.32, 0.84, -0.05, MAT.darkMetal);

    // 屏幕面板组（60 英寸约 1.38m x 0.80m；86 英寸缩放 1.42 倍约 1.96m x 1.13m）
    const panelG = new THREE.Group();
    panelG.position.set(0, 1.48, 0.02);
    addBox(panelG, 1.42, 0.84, 0.055, 0, 0, 0, MAT.darkMetal);
    const wbMat = new THREE.MeshStandardMaterial({
      map: WB_TEX,
      emissive: 0xffffff,
      emissiveMap: WB_TEX,
      emissiveIntensity: 0.72,
      roughness: 0.25
    });
    screenMeshes.push(wbMat);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.78), wbMat);
    face.position.set(0, 0, 0.03);
    panelG.add(face);

    group.add(panelG);
    screenPanelGroup = panelG;
    group.userData = { selectable: true, label: '60寸移动手写大屏', kind: 'screen' };
    return group;
  }

  // 创建轻会客单椅组合
  function createLoungeSet() {
    const g = new THREE.Group();
    // 圆茶几
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), MAT.deskTop);
    top.position.set(0, 0.48, 0);
    g.add(top);
    addBox(g, 0.06, 0.48, 0.06, 0, 0.24, 0, MAT.darkMetal);
    // 两把休闲单椅
    [-0.78, 0.78].forEach((cx, i) => {
      const ch = new THREE.Group();
      addBox(ch, 0.68, 0.28, 0.68, 0, 0.28, 0, MAT.sofa);
      addBox(ch, 0.68, 0.56, 0.14, 0, 0.56, -0.28, MAT.sofa);
      ch.position.set(cx, 0, 0);
      ch.rotation.y = i === 0 ? Math.PI / 2.6 : -Math.PI / 2.6;
      g.add(ch);
    });
    g.userData = { selectable: true, label: '轻会客休闲角', kind: 'lounge' };
    return g;
  }

  // 创建专业柔光灯架
  function createSoftbox(x, z, rotY) {
    const g = new THREE.Group();
    addBox(g, 0.04, 1.9, 0.04, 0, 0.95, 0, MAT.darkMetal);
    addBox(g, 0.55, 0.04, 0.04, 0, 0.04, 0, MAT.darkMetal);
    addBox(g, 0.04, 0.04, 0.55, 0, 0.04, 0, MAT.darkMetal);
    addBox(g, 0.52, 0.52, 0.22, 0, 1.95, 0.08, MAT.darkMetal);
    const diff = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), new THREE.MeshBasicMaterial({ color: 0xfff8eb }));
    diff.position.set(0, 1.95, 0.20);
    g.add(diff);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    return g;
  }

  // 创建 3D 机位模型 + 半透明视场角锥体
  function createCameraRig(camKey, label, colorHex, pos, lookAt) {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);

    // 相机机身朝向目标点
    const bodyG = new THREE.Group();
    const camMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, roughness: 0.3 });
    addBox(bodyG, 0.18, 0.14, 0.24, 0, 0, 0, camMat, false, false);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 16), MAT.darkMetal);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0, 0.16);
    bodyG.add(lens);

    // 半透明视场角四棱锥 (朝 +Z 方向延伸)
    const coneGeo = new THREE.ConeGeometry(1.15, 2.5, 4, 1, true);
    coneGeo.rotateY(Math.PI / 4);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.translate(0, 0, 1.4);
    const coneMat = new THREE.MeshBasicMaterial({
      color: colorHex, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    bodyG.add(cone);

    g.add(bodyG);
    g.updateMatrixWorld(true);
    bodyG.lookAt(new THREE.Vector3(lookAt[0], lookAt[1], lookAt[2]));

    // 若在一楼，加细长三脚架立杆到地面
    if (pos[1] < 2.2) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, pos[1], 8), MAT.darkMetal);
      pole.position.set(0, -pos[1] / 2, 0);
      g.add(pole);
    }

    g.userData = {
      selectable: true,
      label: label,
      kind: 'camera',
      camKey: camKey,
      bodyG: bodyG,
      lookTarget: new THREE.Vector3(lookAt[0], lookAt[1], lookAt[2])
    };
    return g;
  }

  // ==================== 8. 三套空间方案布局数据 ====================
  const PLAN_CONFIGS = {
    1: {
      name: '方案一 · 指挥舱环抱型',
      desc: '北墙10台 + 中岛压地插10台，二楼45°俯拍直出对标算力大片',
      banks: [
        { id: 'b1', name: '北墙算力排·西 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 0.35, z: -3.05, rot: 0 },
        { id: 'b2', name: '北墙算力排·东 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 3.20, z: -3.05, rot: 0 },
        { id: 'b3', name: '中岛算力阵 (10台·接原地插)', w: 3.35, d: 1.24, a: 5, b: 5, x: 1.95, z: -1.15, rot: 0 }
      ],
      desk: { x: -0.45, z: 0.25, rot: -118 }, // 背靠西南、朝东北面向20台电脑
      screen: { x: 4.55, z: 0.55, rot: -55 },
      screenKeynote: { x: 3.85, z: 2.55, rot: -150 },
      carpet: { x: 2.1, z: 2.25, w: 5.4, d: 2.1 },
      lounge: null,
      softboxes: [
        { x: 0.45, z: 1.65, rot: 0.6 },
        { x: 4.15, z: 1.75, rot: -0.6 }
      ],
      cams: {
        camA: { label: '机位A · 二楼俯拍直播全景', color: 0x38bdf8, pos: [-1.62, 3.45, 1.05], look: [1.95, 1.45, -0.95], vf: 'portrait', fov: 62, hint: '9:16 竖屏：左下前景升降桌 + 中景20台电脑矩阵 + 右后60寸大屏 + 上方挑空留白' },
        camB: { label: '机位B · 升降桌正拍特写', color: 0x22c55e, pos: [0.85, 1.38, 1.05], look: [-0.45, 1.05, 0.25], vf: 'landscape', fov: 42, hint: '中近景口播：背靠吧台与挑空建筑层次，画质干净立体' },
        camC: { label: '机位C · 线上年度演讲主摄', color: 0xf97316, pos: [-0.85, 1.52, 2.35], look: [3.85, 1.42, 2.35], vf: 'landscape', fov: 40, hint: '16:9 横屏演讲：4.5m 电影纵深，前景手写大屏，后方电脑矩阵浅景深虚化' },
        camD: { label: '机位D · 南墙短视频机位', color: 0xa855f7, pos: [2.20, 1.45, 0.55], look: [2.20, 1.35, 3.35], vf: 'portrait', fov: 44, hint: '竖屏干货短视频：正对纯白无窗南墙，彻底无逆光' }
      }
    },
    2: {
      name: '方案二 · 中轴纵深剧场型',
      desc: '南北双翼各10台电脑 + 3.5m中央大道 + 6.5m超长演讲纵深',
      banks: [
        { id: 'b1', name: '北翼算力阵·西 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 0.45, z: -3.05, rot: 0 },
        { id: 'b2', name: '北翼算力阵·东 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 3.30, z: -3.05, rot: 0 },
        { id: 'b3', name: '南翼算力阵·西 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 0.85, z: 3.05, rot: 180 },
        { id: 'b4', name: '南翼算力阵·东 (5台)', w: 2.75, d: 0.72, a: 5, b: 0, x: 3.70, z: 3.05, rot: 180 }
      ],
      desk: { x: -0.30, z: 0.0, rot: -90 }, // 居中面朝东
      screen: { x: 4.85, z: 0.0, rot: -90 },
      screenKeynote: { x: 4.75, z: 0.0, rot: -90 },
      carpet: { x: 2.2, z: 0.0, w: 6.2, d: 2.6 },
      lounge: { x: -0.88, z: 2.25, rot: 18 },
      softboxes: [
        { x: 3.25, z: -1.35, rot: 0.9 },
        { x: 3.25, z: 1.35, rot: 2.2 }
      ],
      cams: {
        camA: { label: '机位A · 二楼正中对称俯拍', color: 0x38bdf8, pos: [-1.62, 3.48, 0.0], look: [2.45, 1.42, 0.0], vf: 'portrait', fov: 62, hint: '中轴对称俯拍：前景居中升降桌 + 左右两翼对称算力长阵 + 上方挑空留白' },
        camB: { label: '机位B · 东侧反拍挑空背景', color: 0x22c55e, pos: [3.65, 1.46, -1.35], look: [-0.35, 1.15, 0.0], vf: 'landscape', fov: 42, hint: '顺自然光回拍：以开放吧台与双层玻璃挑空作建筑级背景' },
        camC: { label: '机位C · 6.5m纵深年度演讲', color: 0xf97316, pos: [-1.15, 1.54, 0.0], look: [4.75, 1.42, 0.0], vf: 'landscape', fov: 38, hint: '王牌发布会机位：东窗拉下全遮光帘，两翼电脑作视觉引导线' },
        camD: { label: '机位D · 短视频侧拍机位', color: 0xa855f7, pos: [2.15, 1.42, 1.25], look: [2.15, 1.25, -3.15], vf: 'portrait', fov: 44, hint: '中轴侧拍：宽敞 3.5m 通道随时支灯拍片' }
      }
    },
    3: {
      name: '方案三 · 算力工坊 + 独立影棚',
      desc: '北半区高密度集中20台电脑，南墙大屏常驻免拆灯光10秒开拍',
      banks: [
        { id: 'b1', name: '北墙算力排 (6台)', w: 3.30, d: 0.70, a: 6, b: 0, x: 1.95, z: -3.05, rot: 0 },
        { id: 'b2', name: '算力岛·西 (7台·接原地插)', w: 2.25, d: 1.20, a: 4, b: 3, x: 1.05, z: -1.25, rot: 0 },
        { id: 'b3', name: '算力岛·东 (7台·接原地插)', w: 2.25, d: 1.20, a: 4, b: 3, x: 3.55, z: -1.25, rot: 0 }
      ],
      desk: { x: -0.78, z: -1.25, rot: -90 }, // 紧贴算力岛西侧
      screen: { x: 1.65, z: 3.05, rot: 180 }, // 常驻南墙白墙正中
      screenKeynote: { x: 1.65, z: 3.05, rot: 180 },
      carpet: { x: 2.2, z: 1.95, w: 5.8, d: 2.5 },
      lounge: { x: 4.55, z: 1.95, rot: -90 },
      softboxes: [
        { x: 0.45, z: 1.75, rot: 0.45 },
        { x: 2.85, z: 1.75, rot: -0.45 }
      ],
      cams: {
        camA: { label: '机位A · 斜跨俯拍算力工坊', color: 0x38bdf8, pos: [-1.62, 3.48, 1.75], look: [1.85, 1.42, -1.35], vf: 'portrait', fov: 62, hint: '斜跨俯拍：前景升降桌 + 中景20台高密度算力岛 + 上方挑空留白' },
        camB: { label: '机位B · 常驻短视频与演讲主摄', color: 0x22c55e, pos: [1.65, 1.48, 0.25], look: [1.65, 1.42, 3.05], vf: 'portrait', fov: 44, hint: '灯光永久固定免拆装：站到南墙60寸大屏前10秒直接开拍' },
        camC: { label: '机位C · 落地窗自然光访谈', color: 0xf97316, pos: [1.85, 1.38, 1.85], look: [4.55, 1.05, 1.95], vf: 'landscape', fov: 44, hint: '对谈短视频机位：东南窗边自然侧逆光，出片极温柔' },
        camD: { label: '机位D · Claude桌面实战近景', color: 0xa855f7, pos: [0.10, 1.30, -0.25], look: [-0.78, 1.05, -1.25], vf: 'landscape', fov: 44, hint: '多屏操作特写：录屏与人像画中画随时开录' }
      }
    }
  };

  // ==================== 9. 动态场景状态管理 ====================
  const dynamicGroup = new THREE.Group();
  scene.add(dynamicGroup);

  const state = {
    plan: 1,
    theme: 'cyber',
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
  let selectedObj = null;
  let selBoxHelper = null;
  let labelEntries = [];

  // 本地存储键（按方案记住厂长微调的位置）
  function storageKey(planId) { return 'sz_office_3d_overrides_v1_p' + planId; }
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
    // 清理旧动态物体
    while (dynamicGroup.children.length) dynamicGroup.remove(dynamicGroup.children[0]);
    selectables = [];
    camRigs = {};
    deskObj = null;
    screenObj = null;
    clearSelection();
    clearLabels();

    const cfg = PLAN_CONFIGS[planId];
    const overrides = loadOverrides(planId);

    // 1. 地毯
    if (cfg.carpet) {
      addBox(dynamicGroup, cfg.carpet.w, 0.014, cfg.carpet.d, cfg.carpet.x, 0.007, cfg.carpet.z, MAT.carpet, false, true);
    }

    // 2. 电脑桌矩阵（共20台）
    cfg.banks.forEach(b => {
      const bank = createComputerBank(b.name, b.w, b.d, b.a, b.b, true);
      const ov = overrides[b.id];
      bank.position.set(ov ? ov.x : b.x, 0, ov ? ov.z : b.z);
      bank.rotation.y = ((ov ? ov.rot : b.rot) * Math.PI) / 180;
      bank.userData.uid = b.id;
      dynamicGroup.add(bank);
      selectables.push(bank);
      add3DLabel(bank, b.name, 1.38);
    });

    // 3. 厂长电动升降桌
    deskObj = createStandingDesk();
    const ovD = overrides['desk'];
    deskObj.position.set(ovD ? ovD.x : cfg.desk.x, 0, ovD ? ovD.z : cfg.desk.z);
    deskObj.rotation.y = ((ovD ? ovD.rot : cfg.desk.rot) * Math.PI) / 180;
    deskObj.userData.uid = 'desk';
    dynamicGroup.add(deskObj);
    selectables.push(deskObj);
    add3DLabel(deskObj, '电动升降桌 · C位', 1.58);

    // 4. 60/86 寸移动手写大屏
    screenObj = createMobileScreen();
    const ovS = overrides['screen'];
    const baseS = (MODES[state.mode].keynotePos && !ovS) ? cfg.screenKeynote : cfg.screen;
    screenObj.position.set(ovS ? ovS.x : baseS.x, 0, ovS ? ovS.z : baseS.z);
    screenObj.rotation.y = ((ovS ? ovS.rot : baseS.rot) * Math.PI) / 180;
    screenObj.userData.uid = 'screen';
    dynamicGroup.add(screenObj);
    selectables.push(screenObj);
    add3DLabel(screenObj, state.screenInch + '寸手写大屏', 2.25);

    // 5. 轻会客角（若有）
    if (cfg.lounge) {
      const lg = createLoungeSet();
      const ovL = overrides['lounge'];
      lg.position.set(ovL ? ovL.x : cfg.lounge.x, 0, ovL ? ovL.z : cfg.lounge.z);
      lg.rotation.y = ((ovL ? ovL.rot : cfg.lounge.rot) * Math.PI) / 180;
      lg.userData.uid = 'lounge';
      dynamicGroup.add(lg);
      selectables.push(lg);
      add3DLabel(lg, '轻会客角', 1.15);
    }

    // 6. 补光灯架
    cfg.softboxes.forEach(s => dynamicGroup.add(createSoftbox(s.x, s.z, s.rot)));

    // 7. 四个机位
    const camCls = { camA: 'cam-a', camB: 'cam-b', camC: 'cam-c', camD: 'cam-d' };
    Object.keys(cfg.cams).forEach(k => {
      const c = cfg.cams[k];
      const ovC = overrides[k];
      const pos = ovC ? [ovC.x, c.pos[1], ovC.z] : c.pos;
      const rig = createCameraRig(k, c.label, c.color, pos, c.look);
      if (ovC) rig.rotation.y = (ovC.rot * Math.PI) / 180;
      rig.userData.uid = k;
      rig.visible = state.showCams;
      dynamicGroup.add(rig);
      selectables.push(rig);
      camRigs[k] = rig;
      add3DLabel(rig, c.label, 0.35, camCls[k]);
    });

    // 固定地标标签（二楼、地插、东窗）
    const anchor2F = new THREE.Object3D(); anchor2F.position.set(-3.3, MEZZ_Y + 0.9, -0.5); dynamicGroup.add(anchor2F);
    add3DLabel(anchor2F, '二层夹层 21.4㎡ · 茶歇+午休贵妃椅', 0.4);
    const anchorPlug = new THREE.Object3D(); anchorPlug.position.set(1.95, 0.05, -1.15); dynamicGroup.add(anchorPlug);
    add3DLabel(anchorPlug, '原3处金色地插', 0.2);

    applyDeskHeight(state.deskH);
    applyScreenInch(state.screenInch);
    applyTheme(state.theme);
    applyMode(state.mode, false);
    applyCutaway(state.cutaway);
  }

  // ==================== 10. 主题、模式、硬件联动应用 ====================
  function applyTheme(themeKey) {
    state.theme = themeKey;
    const t = THEMES[themeKey];
    scene.background.setHex(t.bg);
    MAT.wall.color.setHex(t.wall);
    MAT.wallAccent.color.setHex(t.wallAccent);
    MAT.floor.color.setHex(t.floor);
    MAT.mezzFloor.color.setHex(t.mezzFloor);
    MAT.deskTop.color.setHex(t.deskTop);
    MAT.deskLeg.color.setHex(t.deskLeg);
    MAT.chair.color.setHex(t.chair);
    MAT.carpet.color.setHex(t.carpet);
    MAT.sofa.color.setHex(t.sofa);
    MAT.curtain.color.setHex(t.curtain);
    MAT.slat.color.setHex(t.slatColor);
    if (slatsGroup) slatsGroup.visible = t.showSlats;
    hemiLight.color.setHex(t.ambientColor);
    spotMain.color.setHex(t.warmLight);
    updateLighting();
  }

  function updateLighting() {
    const t = THEMES[state.theme];
    const m = MODES[state.mode];
    const openFactor = 1 - state.curtain / 100;
    ambientLight.intensity = 0.52 * (0.62 + 0.38 * m.ambientMul);
    hemiLight.intensity = 0.92 * m.ambientMul * (0.65 + 0.35 * openFactor);
    sunLight.intensity = 1.25 * m.sunMul * (0.15 + 0.85 * openFactor);
    spotMain.intensity = 1.45 * m.spotMul;
    spotMatrix.intensity = 1.15 * m.spotMul;
    spotStage.intensity = 1.15 * m.spotMul;
    const glow = t.screenGlow * m.screenMul;
    screenMeshes.forEach(mat => { mat.emissiveIntensity = glow; });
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
    const tag = h >= 1.0 ? '站姿演讲' : h >= 0.86 ? '微升过渡' : '坐姿办公';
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
      if (it.obj === screenObj) it.el.textContent = inch + '寸手写大屏';
    });
  }

  function applyCutaway(enabled) {
    // 处于机位第一人称视角时，强制闭合墙体和天花板以看到最真实的实拍效果
    const actualCut = enabled && (state.view === 'orbit' || state.view === 'top');
    cutawayWalls.forEach(w => { w.visible = !actualCut; });
  }

  function applyMode(modeKey, autoJumpView = true) {
    state.mode = modeKey;
    const m = MODES[modeKey];
    applyCurtain(m.curtain);
    applyDeskHeight(m.deskH);

    // 若未手动覆盖大屏坐标，演讲模式自动滑移至演讲位
    const ov = loadOverrides(state.plan);
    if (screenObj && !ov['screen']) {
      const cfg = PLAN_CONFIGS[state.plan];
      const dst = m.keynotePos ? cfg.screenKeynote : cfg.screen;
      screenObj.position.set(dst.x, 0, dst.z);
      screenObj.rotation.y = (dst.rot * Math.PI) / 180;
    }

    // 同步按钮高亮
    document.querySelectorAll('[data-mode]').forEach(el => {
      el.classList.toggle('active', el.dataset.mode === modeKey);
    });

    if (autoJumpView) {
      if (modeKey === 'live') setView('camA');
      else if (modeKey === 'keynote') setView('camC');
      else if (modeKey === 'claude') setView('camA');
      else setView('orbit');
    }
    updateLighting();
  }

  // ==================== 11. 平滑镜头飞行与机位第一人称预览 ====================
  let camAnim = null;

  function flyTo(posArr, targetArr, fov = 46) {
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
    document.getElementById('vf-live-hud').style.display = (state.view === 'camA' && (state.mode === 'live' || state.mode === 'claude')) ? 'block' : 'none';
    vf.classList.add('active');
  }

  function setView(viewKey) {
    state.view = viewKey;
    document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewKey));

    // 机位视角下隐藏全部实体机位标注模型，还原纯净真实拍摄画面
    const inCamView = viewKey.startsWith('cam');
    Object.keys(camRigs).forEach(k => {
      camRigs[k].visible = state.showCams && !inCamView;
    });

    if (viewKey === 'orbit') {
      flyTo([1.8, 9.2, 11.2], [1.6, 0.8, -0.1], 44);
    } else if (viewKey === 'top') {
      flyTo([1.4, 15.8, 0.01], [1.4, 0.0, 0.0], 44);
    } else if (viewKey.startsWith('cam')) {
      const cfg = PLAN_CONFIGS[state.plan].cams[viewKey];
      const rig = camRigs[viewKey];
      const p = rig ? [rig.position.x, rig.position.y, rig.position.z] : cfg.pos;
      // 若机位被旋转微调过，按当前朝向推算视点
      let tgt = cfg.look;
      if (rig) {
        rig.updateMatrixWorld(true);
        const dir = new THREE.Vector3(0, 0, 1);
        rig.userData.bodyG.getWorldDirection(dir);
        const targetVec = rig.position.clone().add(dir.multiplyScalar(4.0));
        tgt = [targetVec.x, targetVec.y, targetVec.z];
      }
      flyTo(p, tgt, cfg.fov);
      // 切入真实机位时自动收起右侧抽屉让 iPad 满屏看画面
      if (window.innerWidth < 1100) document.getElementById('drawer').classList.add('collapsed');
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
    // 换算成距西墙与北墙的实用厘米读数，方便施工沟通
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
    const hits = raycaster.intersectObjects(selectables, true);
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
    if (isDraggingObj) {
      isDraggingObj = false;
      return;
    }
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist < 8 && !state.view.startsWith('cam')) {
      const hit = getHitSelectable(e.clientX, e.clientY);
      if (hit) selectObject(hit);
    }
  });

  // ==================== 13. UI 按钮事件绑定 ====================
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // 右侧抽屉开关（iPad 竖屏默认收起，横屏默认展开）
  const drawer = document.getElementById('drawer');
  if (window.innerWidth < 960) drawer.classList.add('collapsed');
  document.getElementById('btn-drawer').addEventListener('click', () => {
    drawer.classList.toggle('collapsed');
  });

  // 切换方案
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

  // 切换配色风格
  document.querySelectorAll('.theme-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const tk = btn.dataset.theme;
      document.querySelectorAll('.theme-card').forEach(b => b.classList.toggle('active', b.dataset.theme === tk));
      applyTheme(tk);
      showToast('已切换配色：' + THEMES[tk].name);
    });
  });

  // 切换四大模式
  document.querySelectorAll('[data-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mk = btn.dataset.mode;
      applyMode(mk, true);
      showToast('已进入：' + MODES[mk].name);
    });
  });

  // 底部视角/机位按钮
  document.querySelectorAll('.cam-btn').forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  // 滑块与开关
  document.getElementById('rng-desk-h').addEventListener('input', e => applyDeskHeight(parseFloat(e.target.value)));
  document.getElementById('rng-curtain').addEventListener('input', e => applyCurtain(parseInt(e.target.value, 10)));
  document.getElementById('btn-scr-60').addEventListener('click', () => { applyScreenInch(60); showToast('大屏已切为 60 英寸实景比例'); });
  document.getElementById('btn-scr-86').addEventListener('click', () => { applyScreenInch(86); showToast('大屏已切为 86 英寸实景比例'); });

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
    Object.keys(camRigs).forEach(k => { camRigs[k].visible = v && state.view !== k; });
  });
  bindSwitch('sw-labels', v => { state.showLabels = v; });
  bindSwitch('sw-cutaway', v => { state.cutaway = v; applyCutaway(v); });
  bindSwitch('sw-vf', v => { state.showVf = v; updateViewfinder(); });

  // 选中家具微调按钮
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

  // 恢复默认 & 复制当前调整坐标
  document.getElementById('btn-reset').addEventListener('click', () => {
    try { localStorage.removeItem(storageKey(state.plan)); } catch {}
    buildPlan(state.plan);
    showToast('已恢复本方案默认布局');
  });

  document.getElementById('btn-export').addEventListener('click', () => {
    const lines = [
      `【深圳办公室3D微调结果】`,
      `当前方案：${PLAN_CONFIGS[state.plan].name}`,
      `软装配色：${THEMES[state.theme].name}`,
      `大屏尺寸：${state.screenInch}英寸 · 升降桌高 ${state.deskH.toFixed(2)}m · 遮光帘 ${state.curtain}%`
    ];
    selectables.forEach(obj => {
      const fx = (obj.position.x + ROOM_W / 2).toFixed(2);
      const fz = (obj.position.z + ROOM_D / 2).toFixed(2);
      const deg = Math.round(((obj.rotation.y * 180 / Math.PI) % 360 + 360) % 360);
      lines.push(`- ${obj.userData.label}：距西墙 ${fx}m，距北墙 ${fz}m，朝向 ${deg}°`);
    });
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('已复制坐标摘要，直接粘回群里即可')).catch(() => prompt('请全选复制：', text));
    } else {
      prompt('请全选复制：', text);
    }
  });

  // ==================== 14. 渲染循环与 3D 悬浮标签投影 ====================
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

    // 更新悬浮 3D 标签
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
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        item.el.style.left = sx + 'px';
        item.el.style.top = sy + 'px';
        item.el.style.opacity = '1';
      }
    }
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 启动默认方案（并支持 URL 参数直达指定方案/配色/模式/机位）
  const sp = new URLSearchParams(window.location.search);
  const initPlan = [1, 2, 3].includes(Number(sp.get('plan'))) ? Number(sp.get('plan')) : 1;
  const initTheme = THEMES[sp.get('theme')] ? sp.get('theme') : 'cyber';
  const initMode = MODES[sp.get('mode')] ? sp.get('mode') : 'office';
  const initView = sp.get('view') || 'orbit';

  state.plan = initPlan;
  state.theme = initTheme;
  state.mode = initMode;
  document.querySelectorAll('.plan-card').forEach(b => b.classList.toggle('active', Number(b.dataset.plan) === initPlan));
  document.querySelectorAll('.theme-card').forEach(b => b.classList.toggle('active', b.dataset.theme === initTheme));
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
