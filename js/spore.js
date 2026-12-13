/* =========================================================
   讀菇 孢子印辨識台
   印版＝本專題手繪菌褶線稿（dugu-trail/img/gill/）
   做法：隨機孢子粉點 → 以菌褶線稿遮罩（destination-in）→ 粉末累積成孢子印
   紙：左白右黑（實際做孢子印也這樣放，淺色、深色孢子都看得到）
   孢子印顏色請組員再依圖鑑核對（SP 的 g 欄）
   ========================================================= */
(function () {
  const root = document.getElementById('spore'), D = window.DUGU;
  if (!root || !D) return;
  const $ = s => root.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UI = () => window.UI || {};

  // ---------- 孢子印顏色分組 ----------
  const G = {
    white: { name: '白色', c: '#f8f3e7', dark: false,
      read: '白色孢子印的毒菇最多：鵝膏屬（毒鵝膏、白毒鵝膏、毒蠅鵝膏菌⋯）全都是白色。白色孢子印，再加上菌環和菌托，是最需要警覺的組合。' },
    green: { name: '灰綠色', c: '#7f9868', dark: true,
      read: '綠色孢子印非常少見。綠褶菇長得像可食的大型白色傘菇，這層灰綠色，是分辨牠的關鍵線索之一。' },
    pink: { name: '粉紅色', c: '#d49686', dark: true,
      read: '粉褶菌屬的孢子印是粉紅色，菌褶成熟後也會透出粉色。外形普通，最常被誤當成可食菇。' },
    rust: { name: '鏽褐色', c: '#ad5f2c', dark: true,
      read: '像撒了一層鐵鏽粉。裸傘、錐蓋傘這幾類多是鏽褐色，菌褶成熟後也會跟著染上鏽色。' },
    brown: { name: '土褐色', c: '#8a6b4b', dark: true,
      read: '菌蓋是白的，孢子卻是褐色——絲蓋傘的菌褶成熟後由白轉褐。只看菌蓋顏色，會完全猜錯。' },
    purple: { name: '紫黑色', c: '#3e2b3f', dark: true,
      read: '紫褐到紫黑色的孢子印，菌褶也會隨成熟變深。裸蓋傘屬多半是這個顏色。' },
    black: { name: '黑色', c: '#1f1b19', dark: true,
      read: '斑褶菇的孢子成熟得不均勻，菌褶會出現黑白相間的斑紋，名字就是這樣來的；孢子印是黑色。' },
    olive: { name: '橄欖褐色', c: '#7b6c3b', dark: true,
      read: '牛肝菌沒有菌褶，傘下是一根根細管（菌管）。一樣印得出孢子印，顏色是橄欖褐，印出來是一片細密的孔紋。' }
  };
  // ---------- 每種菇：孢子印顏色、菌蓋顏色與表面 ----------
  // f：w 鱗片斑點、u 中央突起、s 金屬光澤、p 粉末
  const SP = {
    muscaria: { g: 'white', cap: '#c8381f', f: 'w' },
    pantherina: { g: 'white', cap: '#8a6542', f: 'w' },
    phalloides: { g: 'white', cap: '#a7a56a' },
    verna: { g: 'white', cap: '#efeadf' },
    virosa: { g: 'white', cap: '#f1ece2', f: 'u' },
    russula: { g: 'white', cap: '#c53a35' },
    omphalotus: { g: 'white', cap: '#d9862a' },
    leucocoprinus: { g: 'white', cap: '#e8cd38', f: 'p' },
    chloro: { g: 'green', cap: '#e6d8bd', f: 'w' },
    entoloma: { g: 'pink', cap: '#bdae96' },
    nitidum: { g: 'pink', cap: '#45506a', f: 's' },
    gymnopilus: { g: 'rust', cap: '#d9832b' },
    conocybe: { g: 'rust', cap: '#efe6d2', f: 'u' },
    inocybe: { g: 'brown', cap: '#ebe6dc', f: 'u' },
    psilocybe: { g: 'purple', cap: '#c79e58', f: 'u' },
    panaeolus: { g: 'black', cap: '#8c7f70', f: 'u' },
    pulvero: { g: 'olive', cap: '#e2c02b', f: 'p' }
  };
  const NOPRINT = {
    phallus: '竹蓀沒有菌褶。孢子藏在頂端那層橄欖綠、帶臭味的黏液裡，引蒼蠅來吃，再被帶到別處——所以做不出孢子印。',
    mutinus: '蛇頭菌和竹蓀是同一類：孢子在頂端發臭的黏液裡，靠昆蟲傳播，沒有菌褶，也沒有孢子印。',
    gyromitra: '鹿花菌是子囊菌，孢子長在腦狀皺褶表面的小囊裡，成熟時直接彈射出去，沒有菌褶可以印。',
    cornu: '火焰茸也是子囊菌，沒有菌傘和菌褶。光是觸摸都可能讓皮膚發炎，千萬別拿來做孢子印。'
  };
  const LIST = D.M.filter(m => SP[m.id] && m.gill).concat(D.M.filter(m => NOPRINT[m.id]));
  const CAN = id => !!(SP[id] && D.byId[id] && D.byId[id].gill);
  const FULL = 4.6;            // 按住幾秒＝一整夜
  const KEY = 'dugu-spore';

  // ---------- 工具 ----------
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const rng = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const imgs = {};
  const loadImg = src => imgs[src] || (imgs[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  const fitDraw = (c, img, L, ox = 0, oy = 0) => { const s = Math.min(L / img.width, L / img.height), w = img.width * s, h = img.height * s; c.drawImage(img, ox + (L - w) / 2, oy + (L - h) / 2, w, h); };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };

  // ---------- 畫布 ----------
  const cv = $('#spCv'), ctx = cv.getContext('2d');
  const paper = document.createElement('canvas'), pc = paper.getContext('2d');
  const PR = document.createElement('canvas'), pr = PR.getContext('2d');   // 粉末（未遮罩）
  const PH = document.createElement('canvas'), ph = PH.getContext('2d');   // 菌褶之間的薄霧
  const PM = document.createElement('canvas'), pm = PM.getContext('2d');   // 遮罩後的孢子印
  let S = 0, dpr = 1, R = 0;
  let cur = null, gimg = null, k = 0, state = 'ready', holdStart = 0, kStart = 0, parts = [];

  function grain(c, w, h, base, amt, seed) {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < w * h / 90; i++) {
      c.fillStyle = r() < .5 ? `rgba(0,0,0,${amt * r()})` : `rgba(255,255,255,${amt * r()})`;
      c.fillRect(r() * w, r() * h, 1 + r() * 1.5 * dpr, 1);
    }
    // 纖維
    c.lineWidth = .6 * dpr;
    for (let i = 0; i < w * h / 6000; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = (6 + r() * 18) * dpr; c.strokeStyle = `rgba(${base === '#f6f0e4' ? '120,100,70' : '255,255,255'},${amt * .9})`; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  }
  function buildPaper() {
    paper.width = paper.height = S;
    const h = S / 2;
    pc.save(); pc.beginPath(); pc.rect(0, 0, h, S); pc.clip(); grain(pc, S, S, '#f6f0e4', .05, 7); pc.restore();
    pc.save(); pc.beginPath(); pc.rect(h, 0, h, S); pc.clip(); grain(pc, S, S, '#1b1713', .07, 11); pc.restore();
    // 接縫：黑卡紙壓在白紙上的陰影
    const g = pc.createLinearGradient(h - 10 * dpr, 0, h + 2 * dpr, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
    pc.fillStyle = g; pc.fillRect(h - 10 * dpr, 0, 12 * dpr, S);
    pc.fillStyle = 'rgba(255,255,255,.08)'; pc.fillRect(h, 0, 1 * dpr, S);
    // 鉛筆標註
    pc.font = `500 ${11 * dpr}px "IBM Plex Mono", monospace`;
    pc.fillStyle = 'rgba(60,48,36,.55)'; pc.fillText('WHITE SHEET', 14 * dpr, 22 * dpr);
    pc.fillStyle = 'rgba(244,238,226,.45)'; pc.fillText('BLACK CARD', h + 14 * dpr, 22 * dpr);
  }
  function sizeAll() {
    const w = cv.clientWidth; if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const n = Math.round(w * dpr); if (n === S) return;
    const oldR = R, old = PM.width ? (() => { const c = document.createElement('canvas'); c.width = PR.width; c.height = PR.height; c.getContext('2d').drawImage(PR, 0, 0); return c; })() : null;
    const oldH = PH.width ? (() => { const c = document.createElement('canvas'); c.width = PH.width; c.height = PH.height; c.getContext('2d').drawImage(PH, 0, 0); return c; })() : null;
    S = n; cv.width = cv.height = S; R = Math.round(S * .37);
    buildPaper();
    PR.width = PR.height = PH.width = PH.height = PM.width = PM.height = R * 2;
    if (old && oldR) { pr.drawImage(old, 0, 0, R * 2, R * 2); ph.drawImage(oldH, 0, 0, R * 2, R * 2); compose(); }
  }

  // ---------- 孢子粉 ----------
  function powder(n, a) {
    const sp = G[SP[cur].g], s = Math.max(1, dpr * 1.1);
    pr.fillStyle = sp.c; ph.fillStyle = sp.c;
    for (let i = 0; i < n; i++) {
      const t = Math.random() * 6.2832, r = Math.sqrt(Math.random()) * R * .97, x = R + Math.cos(t) * r, y = R + Math.sin(t) * r;
      pr.globalAlpha = a * (.5 + Math.random() * .5); pr.fillRect(x, y, s, s);
      if (r > R * .2 && i % 6 === 0) { ph.globalAlpha = a * .22; ph.fillRect(x, y, s * 1.4, s * 1.4); }
    }
    pr.globalAlpha = ph.globalAlpha = 1;
  }
  function compose() {
    pm.clearRect(0, 0, PM.width, PM.height);
    if (!gimg) return;
    pm.globalCompositeOperation = 'source-over'; pm.drawImage(PR, 0, 0);
    pm.globalCompositeOperation = 'destination-in'; fitDraw(pm, gimg, R * 2);
    pm.globalCompositeOperation = 'source-over';
  }
  function clearPrint() { pr.clearRect(0, 0, PR.width, PR.height); ph.clearRect(0, 0, PH.width, PH.height); pm.clearRect(0, 0, PM.width, PM.height); k = 0; parts = []; }

  // ---------- 插畫菇與落下的孢子：疊在透視紙面上方，不跟著傾斜 ----------
  const sheet = $('.sp-sheet'), mushEl = $('#spMush'), fx = $('#spFx'), fc = fx.getContext('2d'), nightEl = $('#spNight');
  const setState = s => { state = s; root.dataset.sp = s; };
  function sizeFx() { const n = Math.round(sheet.clientWidth * dpr), m = Math.round(sheet.clientHeight * dpr); if (fx.width !== n || fx.height !== m) { fx.width = n; fx.height = m; } }
  function spawn(n) {
    const sr = sheet.getBoundingClientRect(), ir = mushEl.getBoundingClientRect(); if (!ir.width) return;
    const W = fx.width, H = fx.height, cx0 = (ir.left - sr.left + ir.width / 2) * dpr, top = (ir.top - sr.top + ir.height * .3) * dpr, half = ir.width * .3 * dpr;
    const rx = W * .27, ry = rx * .62;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.2832, r = Math.sqrt(Math.random());
      parts.push({ sx: cx0 + (Math.random() * 2 - 1) * half, sy: top + Math.random() * 6 * dpr, tx: W / 2 + Math.cos(a) * r * rx, ty: H * .6 + Math.sin(a) * r * ry, t: 0, d: 1 + Math.random() * 1.1, w: (Math.random() * 2 - 1) * 9 * dpr });
    }
  }
  function drawFx(dt) {
    fc.clearRect(0, 0, fx.width, fx.height);
    if (!parts.length || !cur || !SP[cur]) return;
    const g = G[SP[cur].g], s = 1.9 * dpr, halo = g.dark ? 'rgb(255,248,232)' : 'rgb(30,20,10)';
    parts = parts.filter(p => (p.t += dt / p.d) < 1);
    for (const p of parts) {
      const x = p.sx + (p.tx - p.sx) * p.t + Math.sin(p.t * 7 + p.w) * p.w, y = p.sy + (p.ty - p.sy) * p.t * p.t;
      const a = p.t < .12 ? p.t / .12 : p.t > .85 ? (1 - p.t) / .15 : 1;
      fc.globalAlpha = a * .16; fc.fillStyle = halo; fc.beginPath(); fc.arc(x, y, s * .95, 0, 6.2832); fc.fill();
      fc.globalAlpha = a * .9; fc.fillStyle = g.c; fc.beginPath(); fc.arc(x, y, s * .42, 0, 6.2832); fc.fill();
    }
    fc.globalAlpha = 1;
  }

  // ---------- 紙面（孢子印） ----------
  function draw() {
    if (!S) return;
    ctx.drawImage(paper, 0, 0);
    if (k > 0) { const c = S / 2; ctx.drawImage(PH, c - R, c - R); ctx.drawImage(PM, c - R, c - R); }
  }

  // ---------- 狀態 ----------
  const clockEl = $('#spClock'), hintEl = $('#spHint'), holdBtn = $('#spHold');
  function clockText(v) { const m = Math.round(22 * 60 + v * 8 * 60) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  let liftTimer = 0;
  function startPress() {
    if (!cur || !CAN(cur) || !gimg || state === 'press') return;
    clearTimeout(liftTimer);
    setState('press'); holdStart = performance.now() + (reduce ? 0 : 450); kStart = k;
    root.classList.add('pressing'); holdBtn.setAttribute('aria-pressed', 'true');
    hintEl.textContent = '菇放上紙了，孢子正從菌褶間落下⋯⋯';
    go();
  }
  function endPress() {
    if (state !== 'press') return;
    root.classList.remove('pressing'); holdBtn.setAttribute('aria-pressed', 'false'); nightEl.style.opacity = 0;
    if (k <= 0) { setState('ready'); hintEl.textContent = '要按住久一點，孢子才會落下來。'; return; }
    setState('lift');
    const prev = saved[cur] || 0; saved[cur] = Math.max(prev, Math.min(1, k)); save();
    showResult(); thumb(cur); go();
    liftTimer = setTimeout(() => { if (state === 'lift') setState('done'); }, reduce ? 0 : 1100);
  }
  function step(dt, now) {
    if (state !== 'press') return;
    const prevK = k; k = Math.max(kStart, Math.min(1, kStart + (now - holdStart) / 1000 / FULL));
    const dk = k - prevK;
    if (dk > 0) { powder(Math.round(dk * 2.2 * Math.PI * R * R / (dpr * dpr * 1.21)), .55); compose(); draw(); }
    if (!reduce && now > holdStart && k < 1) spawn(3);
    nightEl.style.opacity = (Math.sin(Math.PI * k) * .9).toFixed(3);
    clockEl.textContent = clockText(k);
    clockEl.dataset.dawn = k >= 1 ? '1' : '';
    if (k >= 1) hintEl.textContent = '天亮了。放開，把菇拿起來看看。';
  }
  let raf = 0, last = 0, onScreen = false;
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    step(dt, now); drawFx(dt);
    if (onScreen && (state === 'press' || parts.length)) raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) { sizeAll(); sizeFx(); draw(); go(); } }).observe(sheet);
  new ResizeObserver(() => { sizeAll(); sizeFx(); draw(); }).observe(cv);

  // 按住：紙面或按鈕（觸控、滑鼠、鍵盤）
  const down = e => { if (e.button > 0) return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} startPress(); };
  [sheet, holdBtn].forEach(el => { el.addEventListener('pointerdown', down); el.addEventListener('pointerup', endPress); el.addEventListener('pointercancel', endPress); el.addEventListener('lostpointercapture', endPress); el.addEventListener('contextmenu', e => e.preventDefault()); });
  holdBtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startPress(); } });
  holdBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') endPress(); });

  // ---------- 結果面板 ----------
  const panel = $('#spPanel');
  function intro() {
    const m = D.byId[cur];
    if (!CAN(cur)) {
      panel.innerHTML = `<p class="sp-step">沒有菌褶</p><h3 class="sp-name">${m.name}</h3><div class="sci">${m.sci}</div>
        <p class="sp-read">${NOPRINT[cur]}</p>
        <div class="sp-acts"><button class="btn btn-line" type="button" data-mush="${cur}">看${m.name}說明</button></div>`;
      return;
    }
    panel.innerHTML = `<p class="sp-step">已放上：${m.name}</p>
      <ol class="sp-how"><li><b>按住紙面</b>把菇放到紙上，按住＝放一整夜。</li><li><b>看孢子落下</b>按得越久，孢子落得越多、印子越深。</li><li><b>放開</b>拿起菇，紙面攤平，讀出孢子印的顏色。</li></ol>
      <p class="sp-note">左邊白紙看深色孢子，右邊黑卡看淺色孢子。</p>`;
  }
  function showResult() {
    const m = D.byId[cur], g = G[SP[cur].g], kk = Math.min(1, k);
    const same = LIST.filter(x => SP[x.id] && SP[x.id].g === SP[cur].g && x.id !== cur);
    const faint = kk < .3;
    hintEl.textContent = faint ? '時間太短，印子很淡。實際要放 6 到 12 小時。' : '這就是' + m.name + '的孢子印。';
    panel.innerHTML = `<p class="sp-step">${faint ? '印子太淡' : '孢子印'}</p>
      <div class="sp-color"><i style="--c:${g.c}" data-dark="${g.dark ? 1 : 0}"></i><b>${g.name}</b></div>
      <h3 class="sp-name">${m.name}</h3><div class="sci">${m.sci}</div>
      <p class="sp-read">${g.read}</p>
      ${same.length ? `<p class="sp-same"><span>同樣是${g.name}</span>${same.map(x => `<button type="button" data-pick="${x.id}" class="${saved[x.id] ? 'got' : ''}">${x.name}</button>`).join('')}</p>` : ''}
      <p class="sp-warn">孢子印只能縮小「是哪一類」，不能判斷能不能吃。同一種顏色裡，有可食，也有劇毒。</p>
      <div class="sp-acts"><button class="btn btn-ink" type="button" id="spSave">存成孢子印卡 <span class="arr">↓</span></button><button class="btn btn-line" type="button" data-mush="${cur}">看${m.name}說明</button></div>`;
  }

  // ---------- 選菇＝標本冊 ----------
  const shelf = $('#spShelf');
  shelf.innerHTML = LIST.map((m, i) => `${i && NOPRINT[m.id] && !NOPRINT[LIST[i - 1].id] ? '<li class="sp-gap" aria-hidden="true"><span>沒有菌褶</span></li>' : ''}<li><button type="button" class="sp-pick${NOPRINT[m.id] ? ' np' : ''}" data-pick="${m.id}" aria-pressed="false"><span class="sp-img"><img src="${m.img}" alt="" loading="lazy"></span><span class="sp-dot"><canvas width="64" height="64" aria-hidden="true"></canvas></span><span class="sp-nm">${m.name}</span></button></li>`).join('');
  const count = () => { const n = Object.keys(saved).filter(CAN).length; $('#spCount').textContent = n; $('#spTotal').textContent = LIST.filter(m => CAN(m.id)).length; };
  async function thumb(id) {
    const b = shelf.querySelector(`[data-pick="${id}"]`); if (!b || !saved[id] || !CAN(id)) return;
    const img = await loadImg(D.byId[id].gill); if (!img) return;
    const c = b.querySelector('canvas'), x = c.getContext('2d'), L = 64, g = G[SP[id].g];
    const t = document.createElement('canvas'); t.width = t.height = L; const tx = t.getContext('2d');
    tx.fillStyle = g.c; const n = Math.round(9000 * saved[id]);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, r = Math.sqrt(Math.random()) * L / 2; tx.globalAlpha = .5; tx.fillRect(L / 2 + Math.cos(a) * r, L / 2 + Math.sin(a) * r, 1, 1); }
    tx.globalAlpha = 1; tx.globalCompositeOperation = 'destination-in'; fitDraw(tx, img, L);
    x.clearRect(0, 0, L, L); x.fillStyle = g.dark ? '#f6f0e4' : '#1b1713'; x.beginPath(); x.arc(L / 2, L / 2, L / 2, 0, 6.2832); x.fill();
    x.drawImage(t, 0, 0); b.classList.add('got'); count();
  }
  async function pick(id, quiet) {
    if (!D.byId[id] || (!CAN(id) && !NOPRINT[id])) return;
    if (state === 'press') return;
    cur = id; clearTimeout(liftTimer); setState(CAN(id) ? 'ready' : 'np'); clearPrint(); nightEl.style.opacity = 0;
    const mm = D.byId[id]; mushEl.classList.add('swap'); setTimeout(() => { mushEl.src = mm.img; mushEl.alt = mm.name + '（本專題手繪）'; mushEl.classList.remove('swap'); }, reduce ? 0 : 220);
    shelf.querySelectorAll('.sp-pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id));
    root.classList.toggle('noprint', !CAN(id));
    $('#spNo').innerHTML = CAN(id) ? '' : '<span>沒有菌褶，做不出孢子印</span>';
    clockEl.textContent = '22:00'; clockEl.dataset.dawn = '';
    hintEl.textContent = CAN(id) ? '按住紙面，把菇放到紙上。' : '';
    holdBtn.disabled = !CAN(id);
    intro();
    gimg = CAN(id) ? await loadImg(D.byId[id].gill) : null;
    if (cur !== id) return;
    sizeAll(); sizeFx(); draw();
    if (!quiet) { const b = shelf.querySelector(`[data-pick="${id}"]`); if (b) shelf.scrollTo({ left: b.offsetLeft - (shelf.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  root.addEventListener('click', e => {
    const p = e.target.closest('[data-pick]'); if (p) { pick(p.dataset.pick); return; }
    if (e.target.closest('#spSave')) saveCard();
  });
  $('#spPrev').addEventListener('click', () => shelf.scrollBy({ left: -shelf.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }));
  $('#spNext').addEventListener('click', () => shelf.scrollBy({ left: shelf.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }));

  // ---------- 孢子印卡（1080×1350 PNG） ----------
  async function saveCard() {
    const m = D.byId[cur], g = G[SP[cur].g];
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#f4eee2'; x.fillRect(0, 0, W, H);
    const P = 920, ox = 80, oy = 80;
    x.drawImage(paper, ox, oy, P, P);
    const pr2 = P * R / S;
    x.drawImage(PH, ox + P / 2 - pr2, oy + P / 2 - pr2, pr2 * 2, pr2 * 2);
    x.drawImage(PM, ox + P / 2 - pr2, oy + P / 2 - pr2, pr2 * 2, pr2 * 2);
    x.strokeStyle = 'rgba(20,19,15,.18)'; x.lineWidth = 2; x.strokeRect(ox, oy, P, P);
    x.fillStyle = '#14130f'; x.font = '900 64px "Noto Serif TC", serif'; x.fillText(m.name, ox, oy + P + 92);
    x.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif'; x.fillStyle = '#5a4c3c'; x.fillText(m.sci, ox, oy + P + 140);
    x.font = '700 30px "Noto Sans TC", sans-serif'; const lab = '孢子印・' + g.name, tw = x.measureText(lab).width;
    x.beginPath(); x.arc(W - ox - tw - 40, oy + P + 73, 22, 0, 6.2832); x.fillStyle = g.c; x.fill(); x.strokeStyle = 'rgba(20,19,15,.35)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#14130f'; x.textAlign = 'right'; x.fillText(lab, W - ox, oy + P + 84);
    x.font = '500 20px "IBM Plex Mono", monospace'; x.fillStyle = 'rgba(20,19,15,.55)'; x.fillText('讀菇 READ THE MUSHROOMS', W - ox, oy + P + 140);
    x.textAlign = 'left'; x.font = '400 22px "Noto Sans TC", sans-serif'; x.fillStyle = 'rgba(20,19,15,.6)';
    x.fillText('孢子印只能縮小範圍，不能判斷能不能吃。看到野生菇，不要採來吃。', ox, H - 44);
    const name = `讀菇-孢子印-${m.name}.png`;
    try {
      c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png');
    } catch (e) { hintEl.textContent = '這個瀏覽器無法存圖，請改用截圖。'; }
  }

  // ---------- 外部入口：#spore=菇id、菇卡「做孢子印」 ----------
  function fromHash() {
    const h = /^#spore=([\w-]+)/.exec(location.hash); if (!h) return;
    if (UI().closeMush) UI().closeMush();
    pick(h[1], true); root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  addEventListener('hashchange', fromHash);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#spore="]'); if (!a) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); fromHash();
  });

  window.SPORE = { pick, can: id => CAN(id) || !!NOPRINT[id] };
  LIST.forEach(m => saved[m.id] && thumb(m.id)); count();
  const h0 = /^#spore=([\w-]+)/.exec(location.hash);
  pick(h0 && window.SPORE.can(h0[1]) ? h0[1] : 'muscaria', true);
  if (/^#spore=/.test(location.hash)) setTimeout(fromHash, 400);
})();
