/* ==========================================================================
   رقيم — إضافات المتجر (ملف مستقل، مش بيلمس كود الصفحة)
   Raqeem store extras: recently viewed, share a product, ask about a product.
   Loaded with one <script defer> tag. Everything is additive: it observes the
   product grid and injects its own buttons; it never edits the store's markup.
   ========================================================================== */
(function () {
  "use strict";
  var KEY = "rq_recent_v1";
  var MAX = 8;

  function lang() {
    var l = (document.documentElement.lang || "ar").toLowerCase();
    return l.indexOf("en") === 0 ? "en" : "ar";
  }
  function t(ar, en) { return lang() === "ar" ? ar : en; }

  /* ---------------------------------------------------------- storage --- */
  function readRecent() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { return []; }
  }
  function pushRecent(item) {
    if (!item || !item.id) return;
    var list = readRecent().filter(function (x) { return x.id !== item.id; });
    list.unshift(item);
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch (e) {}
  }

  /* ------------------------------------------------------- card reading --- */
  function cardInfo(card) {
    var oc = card.getAttribute("onclick") || "";
    var m = oc.match(/showP\('([^']+)'\)/);
    var id = m ? m[1] : card.querySelector("[data-id]") && card.querySelector("[data-id]").getAttribute("data-id");
    if (!id) return null;
    var h = card.querySelector("h3");
    var name = h ? h.textContent.trim() : "";
    var ph = card.querySelector(".ph");
    var img = "";
    if (ph) {
      var bg = ph.getAttribute("style") || "";
      var mm = bg.match(/url\(['"]?([^'")]+)['"]?\)/);
      if (mm) img = mm[1];
    }
    return { id: id, name: name, img: img };
  }

  /* ------------------------------------------------------------ styles --- */
  function css() {
    if (document.getElementById("rq-extras-css")) return;
    var s = document.createElement("style");
    s.id = "rq-extras-css";
    s.textContent = [
      "#rqRecent{margin:18px 0 6px;display:none}",
      "#rqRecent.on{display:block}",
      "#rqRecent h3{font-size:15px;margin:0 0 10px;color:var(--t,#f6f3ee);font-weight:700}",
      "#rqRecent .row{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}",
      "#rqRecent .it{flex:0 0 132px;cursor:pointer;border:1px solid var(--l,#2c221d);border-radius:10px;overflow:hidden;background:var(--p,#1a1310)}",
      "#rqRecent .it .im{height:86px;background-size:cover;background-position:center}",
      "#rqRecent .it .nm{font-size:11.5px;padding:7px 8px;color:var(--m,#a79e94);line-height:1.5;max-height:3em;overflow:hidden}",
      ".rqshare{position:absolute;inset-inline-start:8px;top:8px;z-index:3;width:32px;height:32px;border-radius:50%;",
      "border:1px solid rgba(255,255,255,.22);background:rgba(11,9,8,.72);color:#f6f3ee;display:grid;place-items:center;cursor:pointer;padding:0}",
      ".rqshare svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
      ".rqshare:active{transform:scale(.94)}",
      ".rqask{position:absolute;inset-inline-start:8px;top:46px;z-index:3;width:32px;height:32px;border-radius:50%;",
      "border:1px solid rgba(255,255,255,.22);background:rgba(11,9,8,.72);color:#f6f3ee;display:grid;place-items:center;cursor:pointer;padding:0}",
      ".rqask svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
    ].join("");
    document.head.appendChild(s);
  }

  /* back-to-top */
  function cssTop() {
    if (document.getElementById("rqTopCss")) return;
    var st = document.createElement("style");
    st.id = "rqTopCss";
    st.textContent =
      "#rqTop{position:fixed;inset-inline-end:16px;bottom:96px;z-index:60;width:42px;height:42px;border-radius:50%;" +
      "display:none;align-items:center;justify-content:center;cursor:pointer;padding:0;" +
      "background:rgba(11,9,8,.92);color:#e05424;border:1px solid rgba(224,84,36,.55);" +
      "box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .18s,transform .18s}" +
      "#rqTop:hover{transform:translateY(-2px)}" +
      "#rqTop[data-on=\"1\"]{display:flex}" +
      "#rqTop svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}" +
      "@media (max-width:520px){#rqTop{bottom:84px;inset-inline-end:12px;width:38px;height:38px}}" +
      ".rqprint{position:absolute;inset-inline-start:8px;top:84px;z-index:3;width:32px;height:32px;border-radius:50%;" +
      "display:grid;place-items:center;cursor:pointer;background:rgba(11,9,8,.72);color:#f4f1ec;border:1px solid rgba(255,255,255,.18)}" +
      ".rqprint svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      "@media print{body.rq-printing *{visibility:hidden!important}" +
      "body.rq-printing .rq-print-target,body.rq-printing .rq-print-target *{visibility:visible!important}" +
      "body.rq-printing .rq-print-target{position:absolute!important;inset-inline-start:0!important;top:0!important;width:100%!important;box-shadow:none!important}}" +
      "@media (max-width:480px){.rqshare,.rqask,.rqprint{width:40px;height:40px}" +
      ".rqask{top:52px}.rqprint{top:96px}" +
      ".rqshare svg,.rqask svg{width:18px;height:18px}.rqprint svg{width:17px;height:17px}}" +
      "@media print{.rqprint,.rqshare,.rqask,#rqTop{display:none!important}}";
    document.head.appendChild(st);
  }

  /* ------------------------------------------------------------- share --- */
  function shareUrl(info) {
    return location.origin + "/?p=" + encodeURIComponent(info.id);
  }
  function doShare(info, btn) {
    var url = shareUrl(info);
    var text = t("شوف المنتج ده في رقيم: ", "Have a look at this in Raqeem: ") + (info.name || "") + "\n" + url;
    if (navigator.share) {
      navigator.share({ title: info.name || "Raqeem", text: text, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        btn.setAttribute("data-done", "1");
        btn.style.color = "#1fa971";
        setTimeout(function () { btn.style.color = ""; btn.removeAttribute("data-done"); }, 1500);
      }).catch(function () {});
      return;
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  /* ---------------------------------------------------------- decorate --- */
  function decorate(card) {
    if (card.getAttribute("data-rqshare") === "1") return;
    var info = cardInfo(card);
    if (!info) return;
    var ph = card.querySelector(".ph");
    if (!ph) return;
    if (getComputedStyle(ph).position === "static") ph.style.position = "relative";
    card.setAttribute("data-rqshare", "1");

    var s = document.createElement("button");
    s.type = "button";
    s.className = "rqshare";
    s.setAttribute("aria-label", t("شارك المنتج", "Share this product"));
    s.title = t("شارك المنتج", "Share this product");
    s.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
    s.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); doShare(info, s); });
    ph.appendChild(s);

    var pr = document.createElement("button");
    pr.type = "button";
    pr.className = "rqprint";
    pr.setAttribute("aria-label", t("اطبع بطاقة المنتج", "Print this product"));
    pr.title = t("اطبع بطاقة المنتج", "Print this product");
    pr.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6"/><rect x="6" y="13" width="12" height="8"/><path d="M6 17H3V9h18v8h-3"/></svg>';
    pr.addEventListener("click", function (e) {
      e.stopPropagation();
      e.preventDefault();
      document.body.classList.add("rq-printing");
      card.classList.add("rq-print-target");
      var done = function () {
        document.body.classList.remove("rq-printing");
        card.classList.remove("rq-print-target");
        window.removeEventListener("afterprint", done);
      };
      window.addEventListener("afterprint", done);
      setTimeout(function () { try { window.print(); } catch (err) { done(); } }, 60);
    });
    ph.appendChild(pr);


    var q = document.createElement("button");
    q.type = "button";
    q.className = "rqask";
    q.setAttribute("aria-label", t("اسأل عن المنتج", "Ask about this product"));
    q.title = t("اسأل عن المنتج", "Ask about this product");
    q.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.8L3 21l1.8-5.7A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z"/></svg>';
    q.addEventListener("click", function (e) {
      e.stopPropagation(); e.preventDefault();
      var u = "/support.html?ask=" + encodeURIComponent(info.name || "") + "&pid=" + encodeURIComponent(info.id);
      location.href = u;
    });
    ph.appendChild(q);
  }

  function decorateAll() {
    var g = document.getElementById("grid");
    if (!g) return;
    Array.prototype.forEach.call(g.querySelectorAll(".card"), decorate);
  }

  /* --------------------------------------------------- recently viewed --- */
  function renderRecent() {
    var g = document.getElementById("grid");
    if (!g || !g.parentNode) return;
    var list = readRecent();
    var box = document.getElementById("rqRecent");
    if (!box) {
      box = document.createElement("div");
      box.id = "rqRecent";
      // sit at the top of the shop section, above the toolbar and the grid
      var shop = document.getElementById("shop");
      var h2 = shop ? shop.querySelector("h2") : null;
      if (shop && h2 && h2.parentNode === shop) shop.insertBefore(box, h2.nextSibling);
      else if (shop) shop.insertBefore(box, shop.firstChild);
      else g.parentNode.insertBefore(box, g);
    }
    if (!list.length) { box.classList.remove("on"); return; }
    box.innerHTML = '<h3>' + t("شاهدته مؤخرًا", "Recently viewed") + "</h3><div class=\"row\"></div>";
    var row = box.querySelector(".row");
    list.forEach(function (it) {
      var d = document.createElement("div");
      d.className = "it";
      d.setAttribute("role", "button");
      d.tabIndex = 0;
      d.innerHTML = '<div class="im" style="background-image:url(' + (it.img || "") + ')"></div><div class="nm">' + (it.name || "") + "</div>";
      d.addEventListener("click", function () { if (window.showP) window.showP(it.id); });
      d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (window.showP) window.showP(it.id); } });
      row.appendChild(d);
    });
    box.classList.add("on");
  }

  /* ------------------------------------------------------------- wiring --- */
  function searchInput() {
    return document.querySelector('input[type="search"][oninput*="setQ"]') ||
           document.getElementById("qs") ||
           document.querySelector('input[type="search"]');
  }

  /* ------------------------------------------------------ saved searches --- */
  var SEARCH_KEY = "rq_searches";

  function readSearches() {
    try {
      var a = JSON.parse(localStorage.getItem(SEARCH_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function saveSearch(q) {
    var v = String(q || "").trim();
    if (v.length < 2) return;
    var list = readSearches().filter(function (x) { return x.toLowerCase() !== v.toLowerCase(); });
    list.unshift(v);
    try { localStorage.setItem(SEARCH_KEY, JSON.stringify(list.slice(0, 6))); } catch (e) {}
    paintSearches();
  }
  function paintSearches() {
    var input = searchInput();
    if (!input || !input.parentNode) return;
    var list = readSearches();
    var box = document.getElementById("rqSaved");
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("div");
      box.id = "rqSaved";
      box.className = "rq-row";
      box.style.cssText = "gap:8px;flex-wrap:wrap;margin:8px 0 0;font-size:12px;align-items:center";
      input.parentNode.insertAdjacentElement("afterend", box);
    }
    var markup = '<span style="opacity:.65">' + t("بحثت عنه قبل كده:", "You searched before:") + "</span>" +
      list.map(function (q, i) {
        return '<button type="button" data-sq="' + i + '" style="border:1px solid rgba(224,84,36,.45);background:transparent;color:inherit;border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;cursor:pointer">' + q.replace(/[<>&"]/g, "") + "</button>";
      }).join("");
    if (box.innerHTML !== markup) {
      box.innerHTML = markup;
      Array.prototype.forEach.call(box.querySelectorAll("[data-sq]"), function (b) {
        b.addEventListener("click", function () {
          var q = list[+b.getAttribute("data-sq")] || "";
          var inp = searchInput();
          if (!inp) return;
          inp.value = q;
          try { inp.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
          inp.focus();
        });
      });
    }
  }
  function watchSearch() {
    var input = searchInput();
    if (!input || input.getAttribute("data-rqsaved") === "1") return;
    input.setAttribute("data-rqsaved", "1");
    var timer = null;
    input.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { saveSearch(input.value); }, 1200);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { clearTimeout(timer); saveSearch(input.value); }
    });
    paintSearches();
  }

  function shortcuts() {
    if (window.__rqKeys) return;
    window.__rqKeys = 1;
    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var el = e.target;
      var tag = el && el.tagName ? el.tagName.toLowerCase() : "";
      var typing = tag === "input" || tag === "textarea" || tag === "select" || (el && el.isContentEditable);

      if (e.key === "/" && !typing) {
        var s = searchInput();
        if (!s) return;
        e.preventDefault();
        try { s.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (err) {}
        s.focus();
        if (s.select) s.select();
        return;
      }
    }, true);
  }

  function topButton() {
    cssTop();
    var b = document.getElementById("rqTop");
    if (!b) {
      b = document.createElement("button");
      b.id = "rqTop";
      b.type = "button";
      b.setAttribute("aria-label", t("ارجع لأول الصفحة", "Back to top"));
      b.title = t("ارجع لأول الصفحة", "Back to top");
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V6M6 12l6-6 6 6"/></svg>';
      b.addEventListener("click", function () {
        try { window.scrollTo({ top: 0, behavior: "smooth" }); }
        catch (e) { window.scrollTo(0, 0); }
      });
      document.body.appendChild(b);
    }
    var ticking = false;
    function sync() {
      ticking = false;
      var on = (window.pageYOffset || document.documentElement.scrollTop || 0) > 600;
      b.setAttribute("data-on", on ? "1" : "0");
    }
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(sync);
    }, { passive: true });
    sync();
  }

  /* --------------------------------------------------- error log --- */
  var EKEY = "rq_err_v1", EMAX = 20;
  function readErrs() {
    try { return JSON.parse(localStorage.getItem(EKEY) || "[]") || []; } catch (e) { return []; }
  }
  function logErr(entry) {
    try {
      var list = readErrs();
      var last = list[0];
      if (last && last.m === entry.m && Math.abs(last.t - entry.t) < 5000) return;
      list.unshift(entry);
      localStorage.setItem(EKEY, JSON.stringify(list.slice(0, EMAX)));
    } catch (e) {}
  }
  function errPanel() {
    var old = document.getElementById("rqErrBox");
    if (old) { old.parentNode.removeChild(old); return; }
    var box = document.createElement("div");
    box.id = "rqErrBox";
    box.style.cssText = "position:fixed;inset-inline:12px;bottom:12px;z-index:99999;max-height:50vh;overflow:auto;background:#1a1310;color:#f6f3ee;border:1px solid #2c221d;border-radius:12px;padding:12px;font:12px/1.6 monospace;direction:ltr;text-align:left";
    var list = readErrs();
    var head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;align-items:center";
    head.innerHTML = '<b>' + list.length + ' errors</b>';
    var tools_ = document.createElement("span");
    var clr = document.createElement("button"); clr.textContent = "clear";
    var cls = document.createElement("button"); cls.textContent = "close";
    [clr, cls].forEach(function (b) { b.style.cssText = "cursor:pointer;margin-inline-start:6px"; });
    clr.onclick = function () { try { localStorage.removeItem(EKEY); } catch (e) {} if (box.parentNode) box.parentNode.removeChild(box); };
    cls.onclick = function () { if (box.parentNode) box.parentNode.removeChild(box); };
    tools_.appendChild(clr); tools_.appendChild(cls); head.appendChild(tools_);
    box.appendChild(head);
    if (!list.length) {
      var none = document.createElement("div");
      none.textContent = "no errors logged";
      box.appendChild(none);
    }
    list.forEach(function (e) {
      var d = document.createElement("div");
      d.style.cssText = "border-top:1px solid #2c221d;padding:6px 0;white-space:pre-wrap;word-break:break-word";
      var when = "";
      try { when = new Date(e.t).toLocaleString(); } catch (x) { when = String(e.t); }
      d.textContent = when + " · " + e.m + (e.s ? " @ " + e.s + ":" + (e.l || 0) : "");
      box.appendChild(d);
    });
    document.body.appendChild(box);
  }
  function watchErrors() {
    window.addEventListener("error", function (ev) {
      if (!ev) return;
      var m = (ev.message || (ev.error && ev.error.message) || "error");
      logErr({ t: Date.now(), m: String(m).slice(0, 300), s: String(ev.filename || "").slice(0, 120), l: ev.lineno || 0 });
    });
    window.addEventListener("unhandledrejection", function (ev) {
      var r = ev && ev.reason;
      var m = (r && (r.message || String(r))) || "rejection";
      logErr({ t: Date.now(), m: String(m).slice(0, 300) });
    });
    if (/[?&]rqerr=1/.test(location.search)) setTimeout(errPanel, 600);
  }

  /* ---------------------------------------------- offline shell (PWA) --- */
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (/[?&]nosw=1/.test(location.search)) {
      try {
        navigator.serviceWorker.getRegistrations().then(function (list) {
          list.forEach(function (r) { r.unregister(); });
        });
      } catch (e) {}
      return;
    }
    window.addEventListener("load", function () {
      setTimeout(function () {
        try { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); } catch (e) {}
      }, 2500);
    });
  }

  /* ------------------------------------------- footer help links --- */
  var FLINKS = [
    ["/about.html", "من نحن", "About"],
    ["/track.html", "تتبّع طلبك", "Track your order"],
    ["/guide.html", "دليل الشراء", "Buying guide"],
    ["/glossary.html", "قاموس المصطلحات", "Glossary"],
    ["/charger.html", "اختيار الشاحن", "Choosing a charger"],
    ["/privacy.html", "الخصوصية", "Privacy"]
  ];
  function footerLinks() {
    try {
      var f = document.querySelector("footer");
      if (!f || document.getElementById("rqFLinks")) return;
      var row = document.createElement("div");
      row.id = "rqFLinks";
      row.style.cssText = "display:flex;flex-wrap:wrap;gap:10px 16px;justify-content:center;padding:14px 12px 0;font-size:13px";
      FLINKS.forEach(function (l) {
        var a = document.createElement("a");
        a.href = l[0];
        a.textContent = t(l[1], l[2]);
        a.style.cssText = "color:inherit;opacity:.78;text-decoration:none;border-bottom:1px solid transparent";
        a.addEventListener("mouseenter", function () { a.style.opacity = "1"; });
        a.addEventListener("mouseleave", function () { a.style.opacity = ".78"; });
        row.appendChild(a);
      });
      f.appendChild(row);
    } catch (e) {}
  }

  /* ------------------------------------------------ reading options --- */
  function a11y() {
    try {
      var root = document.documentElement;
      if (!document.getElementById("rqA11yCss")) {
        var st = document.createElement("style");
        st.id = "rqA11yCss";
        st.textContent = "html[data-rq-text=lg]{zoom:1.12}" +
          "html[data-rq-contrast=high]{--rq-muted:#d8d1c8;--rq-line:#5a4638;--rq-line-strong:#7d6353}";
        document.head.appendChild(st);
      }
      function getFs() { try { return localStorage.getItem("rq_fs") || "md"; } catch (e) { return "md"; } }
      function getHc() { try { return localStorage.getItem("rq_hc") === "1"; } catch (e) { return false; } }
      function paint() {
        if (getFs() === "lg") root.setAttribute("data-rq-text", "lg");
        else root.removeAttribute("data-rq-text");
        if (getHc()) root.setAttribute("data-rq-contrast", "high");
        else root.removeAttribute("data-rq-contrast");
      }
      paint();
      if (document.getElementById("rqA11y")) return;
      var f = document.querySelector("footer");
      if (!f) return;
      var row = document.createElement("div");
      row.id = "rqA11y";
      row.style.cssText = "display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:10px 12px 2px;font-size:13px";
      var lab = document.createElement("span");
      lab.textContent = t("تسهيل القراءة:", "Reading:");
      lab.style.opacity = ".7";
      row.appendChild(lab);
      function mk(key, ar, en) {
        var b = document.createElement("button");
        b.type = "button";
        b.style.cssText = "min-height:36px;padding:6px 12px;border-radius:999px;border:1px solid var(--rq-line,#2c221d);background:transparent;color:inherit;cursor:pointer;font:inherit;line-height:1";
        b.textContent = t(ar, en);
        b.setAttribute("aria-pressed", key === "fs" ? (getFs() === "lg" ? "true" : "false") : (getHc() ? "true" : "false"));
        b.addEventListener("click", function () {
          if (key === "fs") {
            var on = getFs() === "lg";
            try { localStorage.setItem("rq_fs", on ? "md" : "lg"); } catch (e) {}
            b.setAttribute("aria-pressed", on ? "false" : "true");
          } else {
            var on2 = getHc();
            try { localStorage.setItem("rq_hc", on2 ? "0" : "1"); } catch (e) {}
            b.setAttribute("aria-pressed", on2 ? "false" : "true");
          }
          paint();
        });
        row.appendChild(b);
        return b;
      }
      mk("fs", "نص أكبر", "Larger text");
      mk("hc", "تباين أعلى", "Higher contrast");
      f.appendChild(row);
    } catch (e) {}
  }

  function init() {
    css();
    a11y();
    watchErrors();
    registerSW();
    footerLinks();
    topButton();
    shortcuts();
    watchSearch();
    decorateAll();
    renderRecent();

    var g = document.getElementById("grid");
    if (g) {
      // record what the customer opens, then refresh the strip
      g.addEventListener("click", function (e) {
        var card = e.target.closest ? e.target.closest(".card") : null;
        if (!card) return;
        var info = cardInfo(card);
        if (info) { pushRecent(info); setTimeout(renderRecent, 400); }
      }, true);

      // new cards arrive on filter, search and sort
      try {
        new MutationObserver(function () { decorateAll(); paintSearches(); })
          .observe(g, { childList: true, subtree: true });
      } catch (e) {}
    }
    // language toggle re-renders labels
    try {
      new MutationObserver(function () { decorateAll(); renderRecent(); paintSearches(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
  }

  /* ------------------------------------------------- payment methods row --- */
  var PAY_CSS = "rqPayCss";
  function payCss() {
  if (document.getElementById(PAY_CSS)) return;
  var s = document.createElement("style");
  s.id = PAY_CSS;
  s.textContent = "#rqPay{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 2px;font-size:12px;color:var(--rq-muted,#9b9189)}" +
  "#rqPay b{font-weight:600;color:inherit;margin-inline-end:2px}" +
  "#rqPay span.p{display:inline-flex;align-items:center;gap:4px;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:3px 8px;line-height:1.4}" +
  "#rqPay svg{width:13px;height:13px;flex:none;opacity:.9}" +
      "#rqQA{margin:10px 0 2px;font-size:12.5px;color:var(--rq-muted,#9b9189)}" +
      "#rqQA>b{display:block;font-weight:600;margin-bottom:6px}" +
      "#rqQA details{border-top:1px solid rgba(255,255,255,.08);padding:6px 0}" +
      "#rqQA summary{cursor:pointer;font-size:12.5px;color:var(--rq-text,#eee)}" +
      "#rqQA p{margin:6px 0 0;line-height:1.7}";
  document.head.appendChild(s);
  }
  function payIcons() {
  var ov = document.getElementById("ovP");
  if (!ov) return;
  var open = /(^|\s)on(\s|$)/.test(ov.className || "");
  var old = document.getElementById("rqPay");
  if (!open) { if (old) old.remove(); var qa0 = document.getElementById("rqQA"); if (qa0) qa0.remove(); return; }
  if (old) return;
  payCss();
  var host = document.getElementById("pb") || ov;
  var row = document.createElement("div");
  row.id = "rqPay";
  row.setAttribute("role", "note");
  row.innerHTML = "<b>" + t("الدفع:", "Payment:") + "</b>" +
  '<span class="p"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.4"/><path d="M10 18.5h4"/></svg>' + t("فودافون كاش", "Vodafone Cash") + "</span>" +
  '<span class="p"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 8.5h16M4 6h16v12H4z"/><path d="M8 14h4"/></svg>' + t("إنستاباي", "InstaPay") + "</span>" +
  '<span class="p"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>' + t("عند الاستلام", "Cash on delivery") + "</span>";
  var addBtn = null;
  Array.prototype.forEach.call(host.querySelectorAll("button"), function (b) {
  var tx = (b.textContent || "").trim();
  if (!addBtn && (tx.indexOf("أضف للسلة") > -1 || /add to (cart|bag)/i.test(tx))) addBtn = b;
  });
  if (addBtn && addBtn.parentElement && addBtn.parentElement.parentElement) {
  addBtn.parentElement.insertAdjacentElement("afterend", row);
  } else {
  host.appendChild(row);
  }
  qaBlock(row);
  }
  function qaBlock(anchorEl) {
  var old = document.getElementById("rqQA");
  if (old) {
  if (anchorEl && anchorEl.nextElementSibling !== old) anchorEl.insertAdjacentElement("afterend", old);
  return;
  }
  if (!anchorEl || !anchorEl.parentElement) return;
  var wrap = document.createElement("div");
  wrap.id = "rqQA";
  var head = document.createElement("b");
  head.textContent = t("أسئلة سريعة", "Quick answers");
  wrap.appendChild(head);
  var items = [
  [t("التوصيل بكام؟", "How much is delivery?"),
  t("رسوم التوصيل بتختلف حسب المركز اللي تختاره، وبتظهر في السلة قبل ما تأكد الطلب.", "The fee depends on the area you choose and is shown in the cart before you confirm.")],
  [t("أقدر أرجّعه؟", "Can I return it?"),
  t("١٤ يوم من الاستلام للاسترجاع، و٣٠ يوم على عيوب الصناعة، والمنتج لازم يكون بحالته وعلبته.", "14 days from delivery for returns, 30 days on manufacturing defects, in its original condition and box.")],
  [t("الدفع إزاي؟", "How do I pay?"),
  t("فودافون كاش أو إنستاباي أو عند الاستلام.", "Vodafone Cash, InstaPay, or cash on delivery.")]
  ];
  items.forEach(function (q) {
  var d = document.createElement("details");
  var sm = document.createElement("summary");
  sm.textContent = q[0];
  var pp = document.createElement("p");
  pp.textContent = q[1];
  d.appendChild(sm);
  d.appendChild(pp);
  wrap.appendChild(d);
  });
  anchorEl.insertAdjacentElement("afterend", wrap);
  }

  function watchPay() {
  var ov = document.getElementById("ovP");
  if (!ov || ov.getAttribute("data-rqpay") === "1") return;
  ov.setAttribute("data-rqpay", "1");
  var later = null;
  var fire = function () { if (later) clearTimeout(later); later = setTimeout(function () { try { payIcons(); } catch (e) {} }, 120); };
  try { new MutationObserver(fire).observe(ov, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true }); } catch (e) {}
  try { payIcons(); } catch (e) {}
  }

  try { watchPay(); } catch (e) {}

  /* ------------------------------------------------ search with no result --- */
  var rqTotal = 0;
  var rqHintT = null;
  function rqNoHit() {
    var qs = document.getElementById("qs");
    var grid = document.getElementById("grid");
    if (!qs || !grid) return;
    var box = document.getElementById("rqNoHit");
    var q = (qs.value || "").trim();
    var cards = Array.prototype.filter.call(grid.querySelectorAll(".card"), function (c) {
      return !c.classList.contains("sk") && !c.classList.contains("askc");
    });
    if (cards.length > rqTotal) rqTotal = cards.length;
    var ql = q.toLowerCase();
    if (q.length < 2 || !cards.length) { if (box) box.remove(); return; }
    var hit = cards.some(function (c) { return (c.innerText || "").toLowerCase().indexOf(ql) > -1; });
    var allShown = rqTotal > 0 && cards.length >= rqTotal;
    if (hit || !allShown) { if (box) box.remove(); return; }
    if (box) { var t0 = box.querySelector("b"); if (t0) t0.textContent = "«" + q + "»"; return; }
    var bar = document.querySelector(".tbar");
    if (!bar || !bar.parentElement) return;
    var wrap = document.createElement("div");
    wrap.id = "rqNoHit";
    wrap.setAttribute("role", "status");
    wrap.style.cssText = "margin:8px 0 0;font-size:12.5px;color:var(--rq-muted,#9b9189)";
    var txt = document.createElement("span");
    txt.textContent = "مفيش منتج فيه ";
    var b = document.createElement("b");
    b.textContent = "«" + q + "»";
    var rest = document.createElement("span");
    rest.textContent = ". دي كل المنتجات عندنا، ولو بتدوّر على حاجة مش موجودة كلّمنا على واتساب.";
    wrap.appendChild(txt); wrap.appendChild(b); wrap.appendChild(rest);
    bar.parentElement.insertBefore(wrap, bar.nextSibling);
  }
  function rqWatchSearchHint() {
    var qs = document.getElementById("qs");
    if (!qs || qs.getAttribute("data-rqhint") === "1") return;
    qs.setAttribute("data-rqhint", "1");
    qs.addEventListener("input", function () {
      if (rqHintT) clearTimeout(rqHintT);
      rqHintT = setTimeout(function () { try { rqNoHit(); } catch (e) {} }, 450);
    });
  }

  try { rqWatchSearchHint(); } catch (e) {}

  /* ------------------------------------------------ more products in sheet --- */
  var rqCur = "";
  document.addEventListener("click", function (e) {
    var c = e.target && e.target.closest ? e.target.closest("#grid .card") : null;
    if (!c) return;
    var m = (c.getAttribute("onclick") || "").match(/showP\('([^']+)'\)/);
    if (m) rqCur = m[1];
  }, true);

  function rqAlso() {
    var ov = document.getElementById("ovP");
    if (!ov) return;
    var open = /(^|\s)on(\s|$)/.test(ov.className || "");
    var old = document.getElementById("rqAlso");
    if (!open) { if (old) old.remove(); return; }
    var anchor = document.getElementById("rqQA") || document.getElementById("rqPay");
    if (!anchor || !anchor.parentElement) return;
    var items = [];
    Array.prototype.forEach.call(document.querySelectorAll("#grid .card"), function (c) {
      if (c.classList.contains("sk") || c.classList.contains("askc")) return;
      var m = (c.getAttribute("onclick") || "").match(/showP\('([^']+)'\)/);
      if (!m || m[1] === rqCur) return;
      var h = c.querySelector("h3");
      var b = c.querySelector(".pr") || c.querySelector("b");
      var ph = c.querySelector(".ph");
      var img = "";
      if (ph) { var sm = (ph.getAttribute("style") || "").match(/url\('?"?([^"')]+)/); if (sm) img = sm[1]; }
      var price = b ? (b.textContent || "").trim() : "";
      var pm = price.match(/[0-9\u0660-\u0669]+\s*ج\.م/);
      items.push({ id: m[1], name: h ? h.textContent.trim() : "", price: pm ? pm[0] : price.slice(0, 12), img: img });
    });
    items = items.slice(0, 3);
    if (!items.length) { if (old) old.remove(); return; }
    var key = rqCur + "|" + items.map(function (i) { return i.id; }).join(",");
    if (old && old.getAttribute("data-k") === key) return;
    if (old) old.remove();
    var wrap = document.createElement("div");
    wrap.id = "rqAlso";
    wrap.setAttribute("data-k", key);
    wrap.style.cssText = "margin:14px 0 2px;border-top:1px solid rgba(255,255,255,.08);padding-top:12px";
    var ttl = document.createElement("b");
    ttl.style.cssText = "display:block;margin-bottom:8px;font-size:12.5px";
    ttl.textContent = t("باقي المنتجات", "More products");
    wrap.appendChild(ttl);
    var row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
    items.forEach(function (it) {
      var a = document.createElement("button");
      a.type = "button";
      a.style.cssText = "display:flex;gap:8px;align-items:center;border:1px solid rgba(255,255,255,.12);background:transparent;border-radius:10px;padding:6px;cursor:pointer;max-width:100%;color:inherit;text-align:start";
      var im = document.createElement("span");
      im.style.cssText = "width:44px;height:44px;flex:none;border-radius:8px;background-size:cover;background-position:center";
      if (it.img) im.style.backgroundImage = "url('" + it.img + "')";
      var tx = document.createElement("span");
      tx.style.cssText = "display:flex;flex-direction:column;gap:2px;font-size:12px";
      var nm = document.createElement("span");
      nm.textContent = it.name.slice(0, 34);
      var pr = document.createElement("span");
      pr.style.opacity = ".8";
      pr.textContent = it.price;
      tx.appendChild(nm); tx.appendChild(pr);
      a.appendChild(im); a.appendChild(tx);
      a.setAttribute("aria-label", it.name + " — " + it.price);
      a.addEventListener("click", function () {
        rqCur = it.id;
        try { if (typeof window.showP === "function") window.showP(it.id); } catch (e) {}
        setTimeout(function () { try { rqAlso(); } catch (e) {} }, 600);
      });
      row.appendChild(a);
    });
    wrap.appendChild(row);
    anchor.insertAdjacentElement("afterend", wrap);
  }

  var rqAlsoT = null;
  (function () {
    var ov = document.getElementById("ovP");
    if (!ov || ov.getAttribute("data-rqalso") === "1") return;
    ov.setAttribute("data-rqalso", "1");
    var fire = function () { if (rqAlsoT) clearTimeout(rqAlsoT); rqAlsoT = setTimeout(function () { try { rqAlso(); } catch (e) {} }, 200); };
    try { new MutationObserver(fire).observe(ov, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true }); } catch (e) {}
  })();

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  /* keep the payment row right under the buy buttons */
  document.addEventListener("click", function () {
    setTimeout(function () {
      try {
        var r = document.getElementById("rqPay");
        if (!r) return;
        var b = null;
        Array.prototype.forEach.call(document.querySelectorAll("#ovP button"), function (x) {
          var tx = (x.textContent || "").trim();
          if (!b && (tx.indexOf("أضف للسلة") > -1 || /add to (cart|bag)/i.test(tx))) b = x;
        });
        if (b && b.parentElement && r.previousElementSibling !== b.parentElement) b.parentElement.insertAdjacentElement("afterend", r);
        var q = document.getElementById("rqQA");
        if (q && r.nextElementSibling !== q) r.insertAdjacentElement("afterend", q);
      } catch (e) {}
    }, 420);
  }, true);
})();
