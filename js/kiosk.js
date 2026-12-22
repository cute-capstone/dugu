/* 展場模式＋觸控提示（讀菇、灰燼生花共用同一支；放在 <head> 最前面（字型連結之前）、不要加 defer）
   用法：網址加 ?kiosk 開啟（同一個分頁換頁也會記得），?kiosk=off 關閉。平常瀏覽完全不受影響。
   開啟後：
   - 75 秒沒人碰 → 問「還在參觀嗎？」倒數 15 秒 → 清掉這一組留在這台機器的紀錄、回到首頁
   - 外部連結、新分頁、下載、分享都擋下來，改顯示一句提示，不會跳出網站
   - 關掉長按選單、雙指縮放、選字；螢幕不自動變暗（瀏覽器支援才有）
   - 斷網時先不換頁，等網路回來再回首頁
   放在總入口的展位（iframe）裡時，倒數與攔截交給總入口處理。
   script 標籤：data-id 代號、data-keys 要清的 localStorage 開頭（逗號分隔） */
(() => {
  "use strict";
  const me = document.currentScript, html = document.documentElement;
  const ID = me.dataset.id, KEYS = (me.dataset.keys || "").split(",").filter(Boolean);
  const ROOT = new URL("..", me.src).href, HOME = ROOT + "index.html";
  const IDLE_MS = 75000, WARN_S = 15;
  const K = ID + "-kiosk", WIPE = K + "-wipe", DIRTY = K + "-dirty";
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };

  /* 操作提示：滑鼠看 .h-m、觸控看 .h-t */
  const css = document.createElement("style");
  css.textContent = ".h-t{display:none}html.touch .h-m{display:none}html.touch .h-t{display:inline}";
  document.head.append(css);

  const q = new URLSearchParams(location.search);
  if (q.has("kiosk")) {
    if (q.get("kiosk") === "off") { ss.del(K); ss.del(DIRTY); } else ss.set(K, "1");
    q.delete("kiosk");   // 從網址拿掉，分享出去的連結才不會帶著展場模式
    const s = q.toString(); try { history.replaceState(history.state, "", location.pathname + (s ? "?" + s : "") + location.hash); } catch (e) {}
  }
  const framed = window.top !== window.self, ON = ss.get(K) === "1" && !framed;
  if (ON || matchMedia("(hover: none)").matches) html.classList.add("touch");
  if (!ON) return;

  html.classList.add("kiosk");
  if (ss.get(WIPE)) {   // 清紀錄放在新的一頁做：離開舊頁時，網站會再存一次，太早清會被寫回去
    ss.del(WIPE); ss.del(DIRTY);
    try { Object.keys(localStorage).forEach(k => { if (KEYS.some(p => k.startsWith(p))) localStorage.removeItem(k); }); } catch (e) {}
  }
  css.textContent += `
html.kiosk{touch-action:pan-x pan-y;overscroll-behavior:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html.kiosk body{user-select:none;-webkit-user-select:none}
html.kiosk input,html.kiosk textarea{user-select:text;-webkit-user-select:text}
html.kiosk img{-webkit-user-drag:none}
.kio-warn{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;background:rgba(12,11,10,.66);opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}
.kio-warn.on{opacity:1;visibility:visible}
.kio-box{margin:20px;padding:36px 44px;background:#f4efe6;color:#1b1815;text-align:center;border-radius:6px;font-family:"Noto Serif TC","Songti TC",serif}
.kio-box b{display:block;font-weight:600;font-size:26px;letter-spacing:.1em}
.kio-box i{display:block;margin:12px 0;font:400 52px/1 Georgia,serif}
.kio-box span{font:400 15px/1.8 "Noto Sans TC","PingFang TC",sans-serif;color:#5a534b}
.kio-tip{position:fixed;left:50%;bottom:9vh;z-index:99991;transform:translate(-50%,16px);width:max-content;max-width:calc(100vw - 32px);padding:14px 24px;border-radius:40px;background:rgba(20,18,16,.94);color:#f4efe6;font:400 15px/1.6 "Noto Sans TC","PingFang TC",sans-serif;text-align:center;opacity:0;pointer-events:none;transition:.3s}
.kio-tip.on{opacity:1;transform:translate(-50%,0)}`;

  /* ---------- 不跳出網站 ---------- */
  let tip, tipT;
  const say = t => {
    if (!tip) { tip = document.createElement("div"); tip.className = "kio-tip"; tip.setAttribute("role", "status"); document.body.append(tip); }
    tip.textContent = t; requestAnimationFrame(() => tip.classList.add("on")); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove("on"), 3200);
  };
  const T_OUT = "展場螢幕不開外部網站，請用自己的手機看", T_DL = "展場螢幕不能下載，可以用手機把畫面拍下來";
  const inside = u => u.href.startsWith(ROOT) || (u.origin === location.origin && /\/dugu-(home|trail)\//.test(u.pathname));
  const check = a => {   // 回傳：null 放行、字串＝提示、URL＝站內頁改在同一個視窗開
    const h = a.getAttribute("href"); if (!h) return null;
    const u = new URL(a.href, location.href);
    if (a.hasAttribute("download") || /^(blob|data):$/.test(u.protocol)) return T_DL;
    if (!/^(https?|file):$/.test(u.protocol) || !inside(u)) return T_OUT;
    return a.target && a.target !== "_self" ? u : null;
  };
  addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    const r = check(a); if (!r) return;
    e.preventDefault(); e.stopImmediatePropagation();
    typeof r === "string" ? say(r) : location.assign(r.href);
  }, true);
  const click = HTMLAnchorElement.prototype.click;   // 程式產生的下載（沒有放進畫面的 <a>）
  HTMLAnchorElement.prototype.click = function () { const r = check(this); if (typeof r === "string") return say(r); return click.call(this); };
  window.open = u => { let x; try { x = new URL(u, location.href); } catch (e) {} if (x && /^https?:$/.test(x.protocol) && inside(x)) location.assign(x.href); else say(T_OUT); return null; };
  try { if (navigator.share) navigator.share = () => { say(T_OUT); return Promise.resolve(); }; } catch (e) {}
  addEventListener("submit", e => { const f = e.target; if (f.getAttribute("action") && !inside(new URL(f.action, location.href))) { e.preventDefault(); say(T_OUT); } }, true);
  addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("dragstart", e => { if (e.target.closest && e.target.closest("a,img")) e.preventDefault(); });
  ["gesturestart", "gesturechange"].forEach(n => addEventListener(n, e => e.preventDefault(), { passive: false }));

  /* ---------- 閒置回首頁 ---------- */
  let last = Date.now(), left = 0, going = false, box;
  const act = () => { last = Date.now(); ss.set(DIRTY, "1"); if (left || going) { left = 0; going = false; box.classList.remove("on"); } };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"].forEach(n => addEventListener(n, act, { passive: true, capture: true }));
  const goHome = async () => {
    try { const r = await fetch(HOME, { cache: "no-store" }); if (!r.ok) throw 0; } catch (e) { if (location.protocol !== "file:") { setTimeout(() => going && goHome(), 10000); return; } }
    if (!going) return;   // 等網路的時候有人回來了
    ss.set(WIPE, "1");
    const h = new URL(HOME); location.pathname === h.pathname && !location.hash && !location.search ? location.reload() : location.replace(HOME);
  };
  setInterval(() => {
    if (left) { left--; box.querySelector("i").textContent = left; if (left <= 0) { going = true; goHome(); } return; }
    if (!ss.get(DIRTY) || Date.now() - last < IDLE_MS || going) return;   // 沒人碰過就不必一直重來
    if (!box) { box = document.createElement("div"); box.className = "kio-warn"; box.setAttribute("role", "alertdialog"); box.innerHTML = "<div class='kio-box'><b>還在參觀嗎？</b><i></i><span>碰一下畫面就能繼續。<br>時間到會回到首頁，留給下一位觀眾。</span></div>"; document.body.append(box); }
    left = WARN_S; box.querySelector("i").textContent = left; box.classList.add("on");
  }, 1000);

  /* ---------- 螢幕不變暗 ---------- */
  const wake = () => { if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").catch(() => {}); };
  wake(); document.addEventListener("visibilitychange", wake);
})();
