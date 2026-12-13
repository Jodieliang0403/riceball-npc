import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ==========================================
// 1. 網址參數解析與狀態管理 (方案 B)
// ==========================================
const urlParams = new URLSearchParams(window.location.search);
// mode 可為 'central' (中央展間) 或 'zone' (主題四展區，預設)
const MODE = urlParams.get('mode') === 'central' ? 'central' : 'zone';
// 支援網址參數 ?bg=transparent 讓嵌入元宇宙時背景完全透明
if (urlParams.get('bg') === 'transparent') {
  document.body.classList.add('transparent-bg');
}

// ==========================================
// 2. NPC 對話腳本資料庫 (完全對應定稿內容)
// ==========================================
const SCRIPTS = {
  central: {
    badge: "📍 中央展間｜總入口",
    role: "展覽總嚮導",
    pages: [
      `<p>嗨，歡迎來到這裡！我是你的展覽嚮導<strong>「飯糰小農」</strong>，代表著滋養校園營養午餐的台灣在地食材。</p>
       <p>廚餘桶裡的秘密、爭議不斷的菜單、還有卡關的法規⋯⋯最近新聞吵得沸沸揚揚的校園午餐，到底真相為何呢？</p>
       <p>調查員，請領取你的<strong>《調查手冊》</strong>，準備好進入四個展間，把真相與線索通通找出來！</p>`
    ],
    menus: []
  },
  zone: {
    badge: "📍 主題展區｜四站調查中心",
    role: "分區導覽與諮詢",
    introPages: [
      `<p>嗨！親愛的調查員：<br>歡迎來到<strong>「主題展區」</strong>，我是你的嚮導<strong>「飯糰小農」</strong>！</p>
       <p>接下來請在四個主題展區解開校園午餐背後的真相。如果你在逛展時有任何疑問，我在這裡隨時幫你解答！</p>`,
      `<p>請逐一探索四個展區吧：</p>
       <div class="highlight-station"><strong>第一站「午餐時光」</strong>：走進熟悉的教室，喚醒你的午餐記憶</div>
       <div class="highlight-station"><strong>第二站「黑盒子」</strong>：走進資料室，揭開餐盤背後被秤重的真相與制度壓力</div>
       <div class="highlight-station"><strong>第三站「產地到餐桌」</strong>：順著台灣地圖與物流動線，看見在地食材如何翻轉困境</div>
       <div class="highlight-station"><strong>第四站「未來餐盤」</strong>：換你走進實驗室，化身「菜色設計師」，親手搭配出你心目中的理想午餐！</div>
       <p style="margin-top:8px;"><strong>準備好了嗎？拿起手冊出發吧！</strong></p>`
    ],
    routeReminder: [
      `<p><strong>🧭 動線與任務提醒：</strong></p>
       <p>每到一個展間，別忘了看看牆上資料並完成四個展區的互動活動，把所有線索都記錄在《調查手冊》裡喔！</p>`
    ],
    encyclopedia: [
      `<p><strong>📖 名詞小百科：</strong></p>
       <div class="highlight-station"><strong>1. 三章一Q</strong>：台灣在地食材的身分證，包含有機、產銷履歷、CAS 和生產追溯。</div>
       <div class="highlight-station"><strong>2. 學校午餐專法</strong>：是為了讓全台孩子的餐費、營養師配置與食材品質更有保障的重要法案。</div>`
    ],
    completed: [
      `<p>哇，你已經把四個展間的線索都調查完畢了！🎉</p>
       <p>從教室回憶、75 元的現實壓力，到產地溯源與未來菜單設計，是不是對每天吃的營養午餐有很不一樣的看法呢？</p>
       <p>別忘了帶著你的<strong>「理想午餐提案」</strong>，回到<strong>中央展間的宣言牆</strong>留下你的聲音，讓更多人看見你對未來校園午餐的期待吧！</p>`
    ]
  }
};

// ==========================================
// 3. UI 控制器與雙軌集章接口 (自動 + 手動)
// ==========================================
const zoneBadge = document.getElementById('zone-badge');
const npcRoleTag = document.getElementById('npc-role-tag');
const dialogueText = document.getElementById('dialogue-text');
const paginationControls = document.getElementById('pagination-controls');
const prevPageBtn = document.getElementById('prev-page-btn');
const nextPageBtn = document.getElementById('next-page-btn');
const pageIndicator = document.getElementById('page-indicator');
const actionMenu = document.getElementById('action-menu');
const dialogueWrapper = document.getElementById('dialogue-wrapper');
const toggleUiBtn = document.getElementById('toggle-ui-btn');

let currentPages = [];
let currentPageIdx = 0;

function renderDialogue(pages, activeBtnId = null) {
  currentPages = pages;
  currentPageIdx = 0;
  updatePageView();

  // 更新按鈕選取狀態
  document.querySelectorAll('.menu-btn').forEach(btn => {
    btn.classList.toggle('active', btn.id === activeBtnId);
  });
}

function updatePageView() {
  dialogueText.innerHTML = currentPages[currentPageIdx];
  dialogueText.scrollTop = 0;

  if (currentPages.length > 1) {
    paginationControls.style.display = 'flex';
    pageIndicator.textContent = `${currentPageIdx + 1} / ${currentPages.length}`;
    prevPageBtn.disabled = currentPageIdx === 0;
    nextPageBtn.disabled = currentPageIdx === currentPages.length - 1;
  } else {
    paginationControls.style.display = 'none';
  }
}

prevPageBtn.addEventListener('click', () => {
  if (currentPageIdx > 0) {
    currentPageIdx--;
    updatePageView();
  }
});

nextPageBtn.addEventListener('click', () => {
  if (currentPageIdx < currentPages.length - 1) {
    currentPageIdx++;
    updatePageView();
  }
});

toggleUiBtn.addEventListener('click', () => {
  const isMin = dialogueWrapper.classList.toggle('minimized');
  toggleUiBtn.textContent = isMin ? '💬 顯示對話' : '💬 隱藏對話';
});

// 初始化介面模式
function initUI() {
  if (MODE === 'central') {
    zoneBadge.textContent = SCRIPTS.central.badge;
    npcRoleTag.textContent = SCRIPTS.central.role;
    renderDialogue(SCRIPTS.central.pages);
  } else {
    zoneBadge.textContent = SCRIPTS.zone.badge;
    npcRoleTag.textContent = SCRIPTS.zone.role;

    // 建立主題展區功能選單
    actionMenu.innerHTML = `
      <button class="menu-btn" id="btn-intro">🗺️ 四站導覽</button>
      <button class="menu-btn" id="btn-route">🧭 動線與任務提醒</button>
      <button class="menu-btn" id="btn-wiki">📖 名詞小百科</button>
      <button class="menu-btn primary" id="btn-complete">✅ 確認完成集章</button>
    `;

    document.getElementById('btn-intro').addEventListener('click', () => {
      renderDialogue(SCRIPTS.zone.introPages, 'btn-intro');
    });
    document.getElementById('btn-route').addEventListener('click', () => {
      renderDialogue(SCRIPTS.zone.routeReminder, 'btn-route');
    });
    document.getElementById('btn-wiki').addEventListener('click', () => {
      renderDialogue(SCRIPTS.zone.encyclopedia, 'btn-wiki');
    });
    document.getElementById('btn-complete').addEventListener('click', () => {
      triggerStampCompleted();
    });

    // 檢查是否已經透過自動接口完成集章
    const isCompletedParam = urlParams.get('completed') === 'true';
    const isCompletedStorage = localStorage.getItem('lunch_exhibition_stamps_completed') === 'true';

    if (isCompletedParam || isCompletedStorage) {
      triggerStampCompleted();
    } else {
      renderDialogue(SCRIPTS.zone.introPages, 'btn-intro');
    }
  }
}

// 觸發「確認完展間手冊集章後」的收束狀態
function triggerStampCompleted() {
  if (MODE !== 'zone') return;
  localStorage.setItem('lunch_exhibition_stamps_completed', 'true');
  renderDialogue(SCRIPTS.zone.completed, 'btn-complete');
  // 讓 3D 飯糰小農開心跳躍慶祝
  celebrateJump = true;
}

// 【自動接口 1】監聽來自外部《展覽手冊》網頁的 postMessage 訊號
window.addEventListener('message', (event) => {
  const data = event.data;
  if (data && (data.type === 'STAMPS_COMPLETED' || data.stampsCompleted === true)) {
    triggerStampCompleted();
  }
});

// 【自動接口 2】監聽同網域下其他分頁對 localStorage 的更新
window.addEventListener('storage', (event) => {
  if (event.key === 'lunch_exhibition_stamps_completed' && event.newValue === 'true') {
    triggerStampCompleted();
  }
});

// 【自動接口 3】暴露全域函式供外部直接呼叫
window.RiceballNPC = {
  completeStamps: triggerStampCompleted,
  resetStamps: () => {
    localStorage.removeItem('lunch_exhibition_stamps_completed');
    renderDialogue(SCRIPTS.zone.introPages, 'btn-intro');
  }
};

// ==========================================
// 4. Three.js 3D 舞台與「飯糰小農」模型載入
// ==========================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.8, 4.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 2.8;
controls.maxDistance = 8.0;
controls.target.set(0, 1.0, 0);

// 溫暖策展燈光配置
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffe4b5, 1.3);
hemiLight.position.set(0, 10, 0);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.6);
dirLight.position.set(3, 6, 4);
dirLight.castShadow = true;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0xf3f76d, 0.7);
rimLight.position.set(-4, 3, -3);
scene.add(rimLight);

// 腳下發光展台底座（呼應專屬色票）
const baseGroup = new THREE.Group();
const outerRing = new THREE.Mesh(
  new THREE.CylinderGeometry(1.15, 1.25, 0.08, 32),
  new THREE.MeshStandardMaterial({ color: 0x002D7A, roughness: 0.6 })
);
outerRing.position.y = -0.04;
baseGroup.add(outerRing);

const innerDisk = new THREE.Mesh(
  new THREE.CylinderGeometry(1.02, 1.02, 0.09, 32),
  new THREE.MeshStandardMaterial({ color: 0xEAB800, roughness: 0.7 })
);
innerDisk.position.y = -0.035;
baseGroup.add(innerDisk);
scene.add(baseGroup);

// 角色容器
const npcRoot = new THREE.Group();
scene.add(npcRoot);

// 嘗試載入 Blender 匯出的 riceball.glb 模型；若尚未放入則自動生成可愛的程式版 3D 飯糰小農
const loader = new GLTFLoader();
loader.load(
  './models/riceball.glb',
  (gltf) => {
    const model = gltf.scene;
    // 自動置中並縮放到合適展示大小
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2.2 / maxDim;

    model.scale.setScalar(scale);
    model.position.x = -center.x * scale;
    model.position.y = -box.min.y * scale;
    model.position.z = -center.z * scale;

    npcRoot.add(model);
    console.log('✅ 成功載入 Blender 3D 模型：models/riceball.glb');
  },
  undefined,
  () => {
    console.info('ℹ️ 尚未偵測到 models/riceball.glb，已自動啟用內建 3D 飯糰小農備援模型。');
    buildFallbackRiceball(npcRoot);
  }
);

// 內建 3D 飯糰小農（確保專案剛上傳 GitHub 就能立刻看到完整可愛角色）
function buildFallbackRiceball(parent) {
  const matRice = new THREE.MeshStandardMaterial({ color: 0xFAF9F2, roughness: 0.85 });
  const matNavy = new THREE.MeshStandardMaterial({ color: 0x002D7A, roughness: 0.7 });
  const matStraw = new THREE.MeshStandardMaterial({ color: 0xEAB800, roughness: 0.8 });
  const matOrange = new THREE.MeshStandardMaterial({ color: 0xFF7A00, roughness: 0.6 });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0xD8D8D8, metalness: 0.8, roughness: 0.25 });
  const matEye = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
  const matCheek = new THREE.MeshStandardMaterial({ color: 0xFF9999, roughness: 0.9 });

  // 圓潤飯糰身體
  const bodyGeo = new THREE.SphereGeometry(0.75, 32, 32);
  const posAttr = bodyGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let y = posAttr.getY(i);
    if (y > 0) {
      const factor = 1 - (y / 0.75) * 0.32;
      posAttr.setX(i, posAttr.getX(i) * factor);
      posAttr.setZ(i, posAttr.getZ(i) * factor);
    }
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, matRice);
  body.position.y = 0.95;
  body.scale.set(1.05, 1.15, 0.92);
  parent.add(body);

  // 深海藍吊帶褲
  const pants = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.72, 0.55, 32), matNavy);
  pants.position.y = 0.58;
  pants.scale.set(1.04, 1, 0.92);
  parent.add(pants);

  // 眼睛與腮紅
  [-0.22, 0.22].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), matEye);
    eye.position.set(x, 1.08, 0.63);
    parent.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), matCheek);
    cheek.scale.set(1.2, 0.7, 0.4);
    cheek.position.set(x * 1.75, 0.96, 0.6);
    parent.add(cheek);
  });

  // 草帽與活力橘緞帶
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 32), matStraw);
  hatBrim.position.set(0, 1.72, 0);
  hatBrim.rotation.x = 0.08;
  parent.add(hatBrim);

  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.38, 32), matStraw);
  hatTop.position.set(0, 1.9, -0.01);
  hatTop.rotation.x = 0.08;
  parent.add(hatTop);

  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 32), matOrange);
  ribbon.position.set(0, 1.76, 0);
  ribbon.rotation.x = 0.08;
  parent.add(ribbon);

  // 胸前迷你美援牛奶鐵杯
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 20), matSteel);
  cup.position.set(0, 0.75, 0.73);
  cup.rotation.x = -0.15;
  parent.add(cup);

  // 雙手與雙腳
  [-0.78, 0.78].forEach((x, idx) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.35, 8, 16), matRice);
    arm.position.set(x, 1.05, 0.1);
    arm.rotation.z = idx === 0 ? 0.75 : -0.75;
    parent.add(arm);
  });

  [-0.28, 0.28].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), matNavy);
    foot.scale.set(1, 0.7, 1.25);
    foot.position.set(x, 0.14, 0.06);
    parent.add(foot);
  });
}

// ==========================================
// 5. 動畫循環與視窗自適應
// ==========================================
const clock = new THREE.Clock();
let celebrateJump = false;
let jumpTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  // 溫和的呼吸漂浮與微幅擺動
  let yOffset = Math.sin(elapsed * 2.2) * 0.04;
  if (celebrateJump) {
    jumpTimer += 0.08;
    yOffset += Math.abs(Math.sin(jumpTimer)) * 0.28;
    if (jumpTimer > Math.PI * 2) {
      celebrateJump = false;
      jumpTimer = 0;
    }
  }

  npcRoot.position.y = yOffset;
  npcRoot.rotation.y = Math.sin(elapsed * 1.1) * 0.12;

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

initUI();
animate();
