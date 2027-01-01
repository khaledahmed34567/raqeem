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
      "@media (max-width:520px){#rqTop{bottom:84px;inset-inline-end:12px;width:38px;height:38px}}";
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
      if (e.key === "Escape") {
        var s2 = searchInput();
        if (s2 && document.activeElement === s2) {
          if (s2.value) {
            s2.value = "";
            try { s2.dispatchEvent(new Event("input", { bubbles: true })); } catch (err) {}
          }
          s2.blur();
        }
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

  function init() {
    css();
    topButton();
    shortcuts();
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
        new MutationObserver(function () { decorateAll(); })
          .observe(g, { childList: true, subtree: true });
      } catch (e) {}
    }
    // language toggle re-renders labels
    try {
      new MutationObserver(function () { decorateAll(); renderRecent(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
