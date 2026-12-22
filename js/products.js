/* 讀菇 產品頁互動 */
(function () {
  const { $, $$, reveal } = window.UI, D = window.DUGU, TR = window.TRAIL, B = D.byId;

  const GS = s => s.replace('gill/', 'gill/s/');   // 小張菌褶（420 寬）

  // 開場：菇與菌褶浮在黑底上
  $('#pHeroArt').innerHTML = [
    ['g', GS(B.muscaria.gill), 'right:-6%;top:-10%;width:46vw;max-width:640px'],
    ['m', B.muscaria.img, 'right:16%;bottom:-2%;height:62%'],
    ['m', B.inocybe.img, 'right:4%;bottom:6%;height:46%'],
    ['m', B.chloro.img, 'right:30%;bottom:4%;height:30%']
  ].map(([k, src, st], i) => `<img class="${k}" src="${src}" alt="" style="${st};--dl:-${i * 1.6}s">`).join('');

  // 燈：兩款攝影棚圖切換＋開關＋商品說明（連到菌菇說明卡）
  const stage = $('#lampStage'), sw = $('#lampSwitch');
  sw.addEventListener('click', () => { const off = stage.classList.toggle('off'); sw.setAttribute('aria-pressed', !off); $('span', sw).textContent = off ? '關燈中' : '開燈中'; });
  const LAMPS = [
    { id: 'leucocoprinus', no: 'No.1', name: '純黃白鬼傘燈', img: 'img/prod/lamp-inocybe.webp?v=2', gy: '30%',
      lead: '卵圓形、像小鐘一樣的燈罩，取自純黃白鬼傘還沒完全張開的菌蓋；摺紙的山谷線一圈圈往下展開，就像菌蓋上細細的射狀條紋。開燈後，暖光從摺痕間透出，紙面的纖維紋理也跟著浮現。',
      spec: [['高度', '約 30 cm'], ['燈罩', '手工摺紙・鐘形'], ['燈座', '雷切木作・三層菇柄'], ['光源', '暖白 LED']] },
    { id: 'muscaria', no: 'No.2', name: '毒蠅鵝膏菌燈', img: 'img/prod/lamp-muscaria.webp?v=2', gy: '33%',
      lead: '寬闊平展的燈罩呼應毒蠅鵝膏菌成熟後攤開的菌傘，摺紙的鋸齒紋從中心向外放射，就像翻過來看到的菌褶。木作菇柄保留了菌環與基部膨大的輪廓。',
      spec: [['高度', '約 28 cm'], ['燈罩', '手工摺紙・平展傘形'], ['燈座', '雷切木作・菌環造型'], ['光源', '暖白 LED']] },
    { id: 'inocybe', no: 'No.3', name: '汙白絲蓋傘燈', img: 'img/prod/lamp-inocybe2.webp?v=2', gy: '33%',
      lead: '汙白絲蓋傘的錐狀蕈傘中央有個尖頂，邊緣向外張開、還帶著裂開的纖維狀毛。燈罩就從尖頂往外摺成一大片，邊緣保留不規則的翻摺；木作菇柄頂端是一圈層疊的菌褶。',
      spec: [['高度', '約 30 cm'], ['燈罩', '手工摺紙・錐狀尖頂'], ['燈座', '雷切木作・層疊菌褶'], ['光源', '暖白 LED']] }
  ];
  let cur = 0;
  $('#lampTabs').innerHTML = LAMPS.map((l, i) => `<button role="tab" data-lamp="${i}" aria-selected="${!i}">${l.tab || l.name}</button>`).join('');
  function showLamp(i) {
    cur = i; const l = LAMPS[i], m = B[l.id], img = $('#lampImg');
    $$('[data-lamp]').forEach(b => { const on = +b.dataset.lamp === i; b.classList.toggle('on', on); if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', on); });
    stage.style.setProperty('--gy', l.gy);
    img.style.opacity = 0;
    setTimeout(() => { img.src = l.img; img.alt = l.name; $('#lampBg').style.backgroundImage = `url(${l.img})`; img.style.opacity = 1; }, img.src ? 220 : 0);
    $('#lampInfo').innerHTML = `<small class="li-no">LAMP ${l.no}</small><h3>${l.name}</h3>
      <p class="li-mush">靈感菇種 <b>${m.name}</b> <i>${m.sci}</i><span class="li-type" style="--c:${D.TYPES[m.type].color}">${D.TYPES[m.type].name}</span></p>
      <p class="li-lead">${l.lead}</p>
      <dl class="spec">${l.spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="li-acts"><button class="li-btn" data-mush="${l.id}">看${m.name}說明 →</button><a class="li-link" href="dugu-trail/index.html">到《毒菇山行》找牠</a></div>
      <p class="li-hint">試試燈上的開關，看光穿過菌褶的樣子。</p>`;
  }
  $('#lampTabs').addEventListener('click', e => { const b = e.target.closest('[data-lamp]'); if (b) showLamp(+b.dataset.lamp); });
  // 4 款燈：前兩款可切換到上方舞台，另外兩款待公布
  $('#lampRow').innerHTML = [...LAMPS.map((l, i) => `<button class="lc rv" style="--rd:${i * .08}s" data-lamp="${i}"><div class="lc-art"><img class="photo" src="${l.img}" alt="${l.name}" loading="lazy"></div><div class="lc-txt"><small>LAMP ${l.no}</small><b>${l.name}</b></div></button>`),
    ...[4].map((n, i) => `<button class="lc rv" style="--rd:${(i + LAMPS.length) * .08}s" disabled><span class="lc-tag soon">即將公開</span><div class="lc-art"><span class="q">?</span></div><div class="lc-txt"><small>LAMP No.${n}</small><b>第四款</b></div></button>`)].join('');
  $('#lampRow').addEventListener('click', e => { const b = e.target.closest('[data-lamp]'); if (!b) return; showLamp(+b.dataset.lamp); $('#lampStage').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  showLamp(0);

  // 杯墊：主圖切換
  const SHOTS = [['img/prod/coaster-chloro.webp', '綠褶菇杯墊 ・ 渲染圖'], ['img/prod/coaster-chloro-2.webp', '綠褶菇杯墊 ・ 渲染圖（側光）'],
    ['img/prod/coaster-chloro-3.webp', '綠褶菇杯墊 ・ 渲染圖（斜放）'], ['img/prod/coaster-photo.webp', '綠褶菇杯墊 ・ 雷雕打樣實拍']];
  $('#coThumbs').innerHTML = SHOTS.map(([s, c], i) => `<button class="${i ? '' : 'on'}" data-i="${i}" aria-label="${c}"><img src="${s}" alt=""></button>`).join('');
  $('#coThumbs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#coThumbs button').forEach(x => x.classList.toggle('on', x === b));
    const [s, c] = SHOTS[+b.dataset.i], img = $('#coMain');
    img.style.opacity = 0; setTimeout(() => { img.src = s; $('#coCap').textContent = c; img.style.opacity = 1; }, 200);
  });
  // 10 款菌褶
  const CO = ['chloro', 'muscaria', 'inocybe', 'russula', 'omphalotus', 'pantherina', 'phallus', 'panaeolus', 'entoloma', 'psilocybe'];
  $('#coList').innerHTML = CO.map((id, i) => { const m = B[id];
    return `<button class="co rv" data-mush="${id}" style="--rd:${(i % 5) * .06}s"><div class="co-disc"><img class="dk" loading="lazy" src="${GS(m.gill)}" alt=""><img class="lt" loading="lazy" src="${GS(m.gill).replace('.webp', '-light.webp')}" alt=""></div><b>${m.name}</b><small>${D.TYPES[m.type].name}</small></button>`; }).join('');
  $$('.seg button').forEach(b => b.addEventListener('click', () => {
    $$('.seg button').forEach(x => x.classList.toggle('on', x === b));
    $('#coList').classList.toggle('acrylic', b.dataset.look === 'acrylic');
  }));

  // 小卡：篩選＋傾斜
  const cards = D.M.filter(m => m.card).sort((a, b) => a.card.localeCompare(b.card));
  $('#chips').innerHTML = `<button class="on" data-f="all">全部 ${cards.length}</button>` + ['gi', 'ne', 'li'].map(k => `<button data-f="${k}" style="--c:${D.TYPES[k].color}"><i></i>${D.TYPES[k].name} ${cards.filter(m => m.type === k).length}</button>`).join('');
  $('#cardGrid').innerHTML = cards.map((m, i) => `<button class="ac rv" data-mush="${m.id}" data-t="${m.type}" style="--rd:${(i % 6) * .05}s" aria-label="${m.name} 小卡"><img src="${m.card}" alt="${m.name} 壓克力攜帶小卡" loading="lazy"></button>`).join('');
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#chips button').forEach(x => x.classList.toggle('on', x === b));
    $$('.ac').forEach(c => c.classList.toggle('hide', b.dataset.f !== 'all' && c.dataset.t !== b.dataset.f));
  });
  $('#cardGrid').addEventListener('pointermove', e => {
    const c = e.target.closest('.ac'); if (!c || e.pointerType !== 'mouse') return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(10px)`; c.style.setProperty('--gx', `${(x + .5) * 100}%`);
  });
  $('#cardGrid').addEventListener('pointerout', e => { const c = e.target.closest('.ac'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });

  // 卷軸縮圖
  const segs = TR.ART.slice().sort((a, b) => b.stages[0] - a.stages[0]);
  $('#gcScroll').innerHTML = `<div>${segs.map((a, i) => `<img src="dugu-trail/${a.src.replace('art/', 'art/m/')}" alt="" loading="lazy" style="margin-top:${i && a.blend ? -(a.blend * a.h / a.w * 100).toFixed(2) : 0}%;position:relative;z-index:${i}">`).join('')}</div>`;

  $('#footGrass').innerHTML = Array.from({ length: 14 }, (_, i) => `<img src="img/scene/${i % 3 ? 'grass-blob' : 'grass-a'}.webp" alt="">`).join('');
  reveal();
})();
