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
  // 每種顏色一句「重點」：顏色告訴你什麼、又不能告訴你什麼（請組員核對）
  const POINT = {
    white: '白色孢子印裡，有能吃的香菇、杏鮑菇，也有會致命的白毒鵝膏。白色只說明牠屬於哪一群，不代表安全。',
    green: '綠色孢子印非常少見，在台灣草地上幾乎就是綠褶菇——也是誤食案例最多的毒菇。',
    pink: '粉紅色孢子印的粉褶菌，常和可食的菇長得很像。印出粉紅色，就要更加小心。',
    rust: '鏽褐色是裸傘、錐蓋傘這幾群的線索。知道牠是哪一群，不等於知道牠能不能吃。',
    brown: '菌蓋明明是白的，孢子卻是褐色。只看外表顏色，會把牠和白色的菇搞混。',
    purple: '紫黑色孢子印是裸蓋傘這一群的線索，牠們含有管制成分，嚴禁採集。',
    black: '黑色孢子印的斑褶菇常長在草地與牛糞上，外形不起眼，誤食會影響神經。',
    olive: '很多人以為牛肝菌都能吃，但黃粉末牛肝菌會引起嚴重的腸胃中毒。'
  };
  const WARN = '孢子印的顏色，只能幫你猜牠是哪一類菇；同一種顏色裡，有能吃的，也有劇毒的。所以不論印出什麼顏色，野外的菇都不要採來吃。';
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
  const PG = document.createElement('canvas'), pg = PG.getContext('2d');   // 另一半紙上的淡淡印痕（白孢子在白紙、深孢子在黑卡上幾乎看不見）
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
    if (PG.width !== PM.width) { PG.width = PM.width; PG.height = PM.height; }
    pg.globalCompositeOperation = 'source-over'; pg.clearRect(0, 0, PG.width, PG.height); pg.drawImage(PM, 0, 0);
    pg.globalCompositeOperation = 'source-in'; pg.fillStyle = G[SP[cur].g].dark ? '#f6f0e4' : '#5a4630'; pg.fillRect(0, 0, PG.width, PG.height);
    pg.globalCompositeOperation = 'source-over';
  }
  function clearPrint() { pr.clearRect(0, 0, PR.width, PR.height); ph.clearRect(0, 0, PH.width, PH.height); pm.clearRect(0, 0, PM.width, PM.height); k = 0; parts = []; }

  // ---------- 標本圖版：左＝手繪菇、右＝孢子印紙；孢子從菌傘飄成一道流，落到紙上 ----------
  const sheet = $('.sp-sheet'), mushEl = $('#spMush'), fx = $('#spFx'), fc = fx.getContext('2d'), nightEl = $('#spNight'), paperBox = $('.sp-paper');
  const setState = s => { state = s; root.dataset.sp = s; };
  function sizeFx() { const n = Math.round(sheet.clientWidth * dpr), m = Math.round(sheet.clientHeight * dpr); if (fx.width !== n || fx.height !== m) { fx.width = n; fx.height = m; } }
  function spawn(n) {
    const sr = sheet.getBoundingClientRect(), ir = mushEl.getBoundingClientRect(), pr0 = paperBox.getBoundingClientRect(); if (!ir.width || !pr0.width) return;
    const ix = (ir.left - sr.left) * dpr, iy = (ir.top - sr.top) * dpr, iw = ir.width * dpr, ih = ir.height * dpr;
    const pcx = (pr0.left - sr.left + pr0.width / 2) * dpr, pcy = (pr0.top - sr.top + pr0.height / 2) * dpr, pr = pr0.width * (R / S) * .95 * dpr;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.2832, r = Math.sqrt(Math.random()) * pr;
      const sx = ix + iw * (.2 + Math.random() * .6), sy = iy + ih * (.1 + Math.random() * .22), tx = pcx + Math.cos(a) * r, ty = pcy + Math.sin(a) * r;
      parts.push({ sx, sy, tx, ty, mx: (sx + tx) / 2 + (Math.random() - .5) * 40 * dpr, my: Math.min(sy, ty) - (30 + Math.random() * 60) * dpr, t: 0, d: 1.6 + Math.random() * 1.2, z: .6 + Math.random() * .8 });
    }
  }
  function drawFx(dt) {
    fc.clearRect(0, 0, fx.width, fx.height);
    if (!parts.length || !cur || !SP[cur]) return;
    const g = G[SP[cur].g];
    parts = parts.filter(p => (p.t += dt / p.d) < 1);
    for (const p of parts) {
      const t = p.t, u = 1 - t, e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const x = u * u * p.sx + 2 * u * e * p.mx + e * e * p.tx, y = u * u * p.sy + 2 * u * e * p.my + e * e * p.ty;
      const a = t < .15 ? t / .15 : t > .8 ? (1 - t) / .2 : 1, s = p.z * 1.2 * dpr;
      fc.globalAlpha = a * .18; fc.fillStyle = '#fff6e0'; fc.beginPath(); fc.arc(x, y, s * 1.8, 0, 6.2832); fc.fill();
      fc.globalAlpha = a; fc.fillStyle = g.c; fc.beginPath(); fc.arc(x, y, s * .6, 0, 6.2832); fc.fill();
    }
    fc.globalAlpha = 1;
  }

  // ---------- 紙面（孢子印） ----------
  function draw() {
    if (!S) return;
    ctx.drawImage(paper, 0, 0);
    if (k > 0) {
      const c = S / 2; ctx.drawImage(PH, c - R, c - R); ctx.drawImage(PM, c - R, c - R);
      // 看不清楚的那一半：只留淡淡的印痕
      const dark = G[SP[cur].g].dark;
      ctx.save(); ctx.beginPath(); ctx.rect(dark ? c : 0, 0, c, S); ctx.clip(); ctx.globalAlpha = .13; ctx.drawImage(PG, c - R, c - R); ctx.restore();
    }
  }

  // ---------- 狀態 ----------
  const clockEl = $('#spClock'), hintEl = $('#spHint'), holdBtn = $('#spHold');
  function clockText(v) { const m = Math.round(22 * 60 + v * 8 * 60) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  const cueEl = $('#spCue');
  function startPress() {
    if (!cur || !CAN(cur) || !gimg || state === 'press') return;
    if (state === 'done' && k >= 1) { clearPrint(); }
    setState('press'); holdStart = performance.now() + (reduce ? 0 : 350); kStart = k;
    root.classList.add('pressing'); holdBtn.setAttribute('aria-pressed', 'true');
    hintEl.textContent = '入夜了。孢子從菌褶間飄落，一點一點印在紙上⋯⋯';
    go();
  }
  function endPress() {
    if (state !== 'press') return;
    root.classList.remove('pressing'); holdBtn.setAttribute('aria-pressed', 'false'); nightEl.style.opacity = 0;
    if (k <= 0) { setState('ready'); hintEl.textContent = '要按住久一點，孢子才會落下來。'; return; }
    setState('done');
    const prev = saved[cur] || 0; saved[cur] = Math.max(prev, Math.min(1, k)); save();
    showResult(); thumb(cur); go();
  }
  function step(dt, now) {
    if (state !== 'press') return;
    const prevK = k; k = Math.max(kStart, Math.min(1, kStart + (now - holdStart) / 1000 / FULL));
    const dk = k - prevK;
    if (dk > 0) { powder(Math.round(dk * 2.2 * Math.PI * R * R / (dpr * dpr * 1.21)), .55); compose(); draw(); }
    if (!reduce && now > holdStart && k < 1) spawn(2);
    nightEl.style.opacity = (Math.sin(Math.PI * Math.min(1, k * .98)) * .95 + (k >= 1 ? 0 : 0)).toFixed(3);
    clockEl.textContent = clockText(k);
    clockEl.dataset.dawn = k >= 1 ? '1' : '';
    if (k >= 1) hintEl.textContent = '天亮了。放開，看看留下什麼顏色。';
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
      <ol class="sp-how"><li><b>按住畫面＝放一整夜</b>天色變暗，孢子從菌傘下飄落到紙上。</li><li><b>按得越久，印子越清楚</b>撐到天亮，菌褶的紋路就完整印出來。</li><li><b>放開，讀顏色</b>孢子是什麼顏色，是辨識的第一條線索。</li></ol>
      <p class="sp-note">實際做法：切下菌傘，菌褶朝下蓋在半白半黑的紙上，放 6 到 12 小時。淺色孢子看黑卡，深色孢子看白紙。</p>`;
  }
  function showResult() {
    const m = D.byId[cur], g = G[SP[cur].g], kk = Math.min(1, k);
    const call = $('#spCall'); call.dataset.side = g.dark ? 'l' : 'r';
    call.textContent = g.dark ? `${g.name}孢子，在白紙上最清楚` : `${g.name}孢子，要落在黑卡上才看得見`;
    const same = LIST.filter(x => SP[x.id] && SP[x.id].g === SP[cur].g && x.id !== cur);
    const faint = kk < .3;
    hintEl.textContent = faint ? '時間太短，印子很淡。實際要放 6 到 12 小時。' : '這就是' + m.name + '的孢子印。';
    const ty = D.TYPES[m.type];
    panel.innerHTML = `<p class="sp-step">${faint ? '印子還很淡' : '孢子印結果'}</p>
      <h3 class="sp-name">${m.name}</h3><div class="sci">${m.sci}</div>
      <div class="sp-chip"><i style="--c:${g.c}" data-dark="${g.dark ? 1 : 0}"></i><div><small>孢子印</small><b>${g.name}</b><span style="--tc:${ty.color}">${ty.name}毒菇</span></div></div>
      <p class="sp-key">${POINT[SP[cur].g]}</p>
      <p class="sp-read">${g.read}</p>
      ${same.length ? `<p class="sp-same"><span>同樣印出${g.name}</span>${same.map(x => `<button type="button" data-pick="${x.id}" class="${saved[x.id] ? 'got' : ''}">${x.name}</button>`).join('')}</p>` : ''}
      <p class="sp-warn"><b>為什麼不能靠孢子印判斷能不能吃？</b>${WARN}</p>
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
    cur = id; setState(CAN(id) ? 'ready' : 'np'); clearPrint(); nightEl.style.opacity = 0;
    const mm = D.byId[id]; mushEl.classList.add('swap'); setTimeout(() => { mushEl.src = mm.img; mushEl.alt = mm.name + '（本專題手繪）'; mushEl.classList.remove('swap'); $('#spTagName').textContent = mm.name; $('#spTagSci').textContent = mm.sci; $('#spNo2').textContent = 'No. ' + String(LIST.indexOf(mm) + 1).padStart(2, '0') + ' / ' + String(LIST.length).padStart(2, '0'); }, reduce ? 0 : 220);
    shelf.querySelectorAll('.sp-pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id));
    root.classList.toggle('noprint', !CAN(id));
    $('#spNo').innerHTML = CAN(id) ? '' : '<span>沒有菌褶，做不出孢子印</span>';
    clockEl.textContent = '22:00'; clockEl.dataset.dawn = '';
    hintEl.textContent = CAN(id) ? '按住畫面，讓牠放一整夜。' : '';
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
  const cardEl = $('#spCard') || document.getElementById('spCard');
  let cardBlobUrl = '', cardName = '';
  async function saveCard() {
    const m = D.byId[cur], g = G[SP[cur].g];
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const ink = '#1b1712', soft = 'rgba(27,23,18,.58)', line = 'rgba(27,23,18,.22)', M = 72, ty = D.TYPES[m.type];
    const no = 'No. ' + String(LIST.indexOf(m) + 1).padStart(2, '0') + ' / ' + String(LIST.length).padStart(2, '0');
    const wrap = (t, x0, y0, w, lh, max) => { let ln = '', n = 0; for (const ch of t) { if (x.measureText(ln + ch).width > w && ln) { x.fillText(ln, x0, y0 + n * lh); ln = ch; if (++n >= max) return; } else ln += ch; } if (ln) x.fillText(ln, x0, y0 + n * lh); };
    // 紙底＋細框
    x.fillStyle = '#f2eadb'; x.fillRect(0, 0, W, H);
    const gr = x.createRadialGradient(W * .3, H * .2, 50, W * .5, H * .5, W); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(120,90,50,.08)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.strokeStyle = line; x.lineWidth = 1.5; x.strokeRect(36, 36, W - 72, H - 72); x.strokeRect(44, 44, W - 88, H - 88);
    // 表頭
    const logo = await loadImg('dugu-trail/img/logo-ink.png');
    if (logo) { const lh = 46; x.drawImage(logo, M, 78, logo.width * lh / logo.height, lh); }
    x.textAlign = 'right'; x.fillStyle = ink; x.font = '700 24px "Noto Serif TC", serif'; x.fillText('孢子印圖版', W - M, 100);
    x.font = '500 18px "IBM Plex Mono", monospace'; x.fillStyle = soft; x.fillText(no + '　SPORE PRINT', W - M, 128); x.textAlign = 'left';
    x.fillStyle = ink; x.fillRect(M, 150, W - M * 2, 2);
    // 孢子印紙（左）
    const P = 620, px = M, py = 184, pcx = px + P / 2, pcy = py + P / 2, pr2 = P * R / S;
    x.save(); x.shadowColor = 'rgba(42,33,25,.3)'; x.shadowBlur = 28; x.shadowOffsetY = 12; x.fillStyle = '#000'; x.fillRect(px, py, P, P); x.restore();
    x.drawImage(paper, px, py, P, P);
    x.drawImage(PH, pcx - pr2, pcy - pr2, pr2 * 2, pr2 * 2); x.drawImage(PM, pcx - pr2, pcy - pr2, pr2 * 2, pr2 * 2);
    x.save(); x.beginPath(); x.rect(g.dark ? pcx : px, py, P / 2, P); x.clip(); x.globalAlpha = .13; x.drawImage(PG, pcx - pr2, pcy - pr2, pr2 * 2, pr2 * 2); x.restore();
    x.font = '500 17px "Noto Sans TC", sans-serif'; x.fillStyle = 'rgba(90,70,48,.75)'; x.fillText('白紙', px + 18, py + 34);
    x.fillStyle = 'rgba(244,238,226,.6)'; x.textAlign = 'right'; x.fillText('黑卡', px + P - 18, py + 34); x.textAlign = 'left';
    // 右欄：手繪菇＋色票
    const rx = px + P + 40, rw = W - M - rx;
    const mi = await loadImg(m.img);
    const bh = P - 120;
    if (mi) { const sc = Math.min(rw / mi.width, (bh - 30) / mi.height), w = mi.width * sc, h = mi.height * sc; x.fillStyle = 'rgba(42,28,14,.14)'; x.beginPath(); x.ellipse(rx + rw / 2, py + bh - 4, rw * .34, 8, 0, 0, 6.2832); x.fill();
      x.save(); x.shadowColor = 'rgba(30,18,8,.22)'; x.shadowBlur = 16; x.shadowOffsetY = 8; x.drawImage(mi, rx + (rw - w) / 2, py + bh - 10 - h, w, h); x.restore(); }
    // 色票：細框小方塊
    const sy = py + P - 64, sq = 64;
    x.fillStyle = line; x.fillRect(rx, sy - 24, rw, 1);
    x.save(); x.shadowColor = 'rgba(42,33,25,.25)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = g.c; x.fillRect(rx, sy, sq, sq); x.restore();
    x.strokeStyle = 'rgba(27,23,18,.35)'; x.lineWidth = 1.2; x.strokeRect(rx + .5, sy + .5, sq - 1, sq - 1);
    x.fillStyle = soft; x.font = '500 16px "Noto Sans TC", sans-serif'; x.fillText('孢子印', rx + sq + 20, sy + 22);
    x.fillStyle = ink; x.font = '900 32px "Noto Serif TC", serif'; x.fillText(g.name, rx + sq + 20, sy + 60);
    // 名稱
    const ny = py + P + 92;
    x.fillStyle = ink; x.font = '900 60px "Noto Serif TC", serif'; x.fillText(m.name, M, ny);
    const nw = x.measureText(m.name).width;
    x.font = 'italic 600 29px "Cormorant Garamond", Georgia, serif'; x.fillStyle = '#6b5a45'; x.fillText(m.sci, M + nw + 22, ny - 4);
    // 標本籤表格
    const rows = [['毒性', ty.name], ['生長', (UI().BAND || {})[m.band] || ''], ['放置', Math.floor(Math.min(1, k) * 8) + ' 小時 ' + Math.round((Math.min(1, k) * 8 % 1) * 60) + ' 分']];
    let ry = ny + 32; x.fillStyle = ink; x.fillRect(M, ry, W - M * 2, 1.2);
    const colW = (W - M * 2) / 3;
    rows.forEach(([kk, v], i) => { const cx0 = M + i * colW; if (i) { x.fillStyle = line; x.fillRect(cx0, ry + 16, 1, 50); }
      x.font = '500 14px "Noto Sans TC", sans-serif'; x.fillStyle = soft; x.fillText(kk, cx0 + (i ? 20 : 0), ry + 36);
      x.font = '700 21px "Noto Sans TC", sans-serif'; x.fillStyle = i === 0 ? ty.color : ink; x.fillText(v, cx0 + (i ? 20 : 0), ry + 70); });
    ry += 86; x.fillStyle = line; x.fillRect(M, ry, W - M * 2, 1);
    // 重點一句
    x.fillStyle = '#a8301c'; x.fillRect(M, ry + 30, 2.5, 70);
    x.fillStyle = ink; x.font = '600 23px "Noto Serif TC", serif'; wrap(POINT[SP[cur].g], M + 22, ry + 54, W - M * 2 - 22, 38, 2);
    // 提醒
    const wy = H - 190;
    x.fillStyle = 'rgba(168,48,28,.06)'; x.fillRect(M, wy, W - M * 2, 92);
    x.fillStyle = '#8a2a18'; x.font = '700 17px "Noto Sans TC", sans-serif'; x.fillText('為什麼不能靠孢子印判斷能不能吃？', M + 20, wy + 34);
    x.fillStyle = '#5a4838'; x.font = '400 16px "Noto Sans TC", sans-serif'; wrap('同一種顏色裡，有能吃的，也有劇毒的。不論印出什麼顏色，野外的菇都不要採來吃。', M + 20, wy + 66, W - M * 2 - 40, 26, 1);
    // 頁尾
    x.font = '400 15px "Noto Sans TC", sans-serif'; x.fillStyle = soft;
    x.fillText('讀菇｜台灣毒蘑菇教育應用設計', M, H - 66);
    x.textAlign = 'right'; x.font = '500 15px "IBM Plex Mono", monospace'; x.fillText('READ THE MUSHROOMS', W - M, H - 66); x.textAlign = 'left';
    cardName = `讀菇-孢子印-${m.name}.png`;
    const box = document.getElementById('spCardImg'), msg = document.getElementById('spCardMsg'), dl = document.getElementById('spCardDl');
    if (cardBlobUrl) { URL.revokeObjectURL(cardBlobUrl); cardBlobUrl = ''; }
    box.innerHTML = ''; msg.textContent = '';
    let ok = true;
    try {
      const blob = await new Promise((res, rej) => { try { c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/png'); } catch (e) { rej(e); } });
      cardBlobUrl = URL.createObjectURL(blob);
      const im = new Image(); im.src = cardBlobUrl; im.alt = m.name + ' 孢子印卡'; box.appendChild(im);
      msg.textContent = '手機可以長按圖片存到相簿。';
    } catch (e) {
      ok = false; c.style.width = '100%'; box.appendChild(c);
      msg.textContent = '直接開本機檔案時，瀏覽器不允許存圖；網站上線後就能下載。現在可以先截圖。';
    }
    dl.hidden = !ok;
    document.getElementById('spCard').hidden = false;
  }
  document.getElementById('spCardDl').addEventListener('click', () => {
    if (!cardBlobUrl) return;
    const a = document.createElement('a'); a.href = cardBlobUrl; a.download = cardName; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
  });
  document.getElementById('spCard').addEventListener('click', e => { if (e.target.id === 'spCard' || e.target.closest('[data-spclose]')) document.getElementById('spCard').hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('spCard').hidden = true; });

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
  const first = () => pick(h0 && window.SPORE.can(h0[1]) ? h0[1] : 'muscaria', true);
  if (h0) first();   // 從別頁指定某朵菇進來：馬上準備；否則快捲到這一區才載圖
  else { const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); if (!cur || !mushEl.getAttribute('src')) first(); } }, { rootMargin: '120% 0px' }); near.observe(root); }
  if (/^#spore=/.test(location.hash)) setTimeout(fromHash, 400);
})();
