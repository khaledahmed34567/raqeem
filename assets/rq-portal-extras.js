/* ==========================================================================
   رقيم — إضافات بوابة الدعم (ملف مستقل، مش بيلمس كود الصفحة)
   Raqeem support-portal extras: per-ticket actions, a summary line above the
   saved list, a duplicate-order guard, and a text export. Loaded with one
   <script src> line; the portal keeps working if this file is removed.
   ========================================================================== */
(function () {
  "use strict";

  var STORE_KEY = "rq_tk";
  var MAX_AGE_MS = 24 * 60 * 60 * 1000;

  function isAr() {
    return (document.documentElement.lang || "ar").indexOf("ar") === 0;
  }
  function t(ar, en) { return isAr() ? ar : en; }

  function read() {
    try {
      var a = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 20))); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(ts) {
    try { return new Date(ts).toLocaleString(isAr() ? "ar-EG" : "en-GB"); } catch (e) { return ""; }
  }
  var REMIND_KEY = "rq_tk_remind";
  var REMIND_MS = 3 * 24 * 60 * 60 * 1000;
  function reminders() {
    try { var o = JSON.parse(localStorage.getItem(REMIND_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function setRemind(tno, ts) {
    try {
      var o = reminders();
      if (ts) o[tno] = ts; else delete o[tno];
      localStorage.setItem(REMIND_KEY, JSON.stringify(o));
    } catch (e) {}
  }
  var curCat = "";
  function applyFilter() {
    var grid = document.getElementById("myTickets");
    if (!grid) return;
    var byNo = {};
    read().forEach(function (r) { byNo[r.tno] = r; });
    Array.prototype.forEach.call(grid.children, function (card) {
      if (!card.querySelector) return;
      var n = card.querySelector(".rq-mono");
      var rec = n ? byNo[n.textContent.trim()] : null;
      var show = !curCat || (rec && rec.cat === curCat);
      card.style.display = show ? "" : "none";
    });
  }
  function filters() {
    var grid = document.getElementById("myTickets");
    if (!grid || !grid.parentNode) return;
    var list = read();
    var host = document.getElementById("rqFilter");
    if (list.length < 2) {
      if (host) host.remove();
      curCat = "";
      return;
    }
    var cats = [];
    list.forEach(function (r) { if (r.cat && cats.indexOf(r.cat) < 0) cats.push(r.cat); });
    if (!host) {
      host = document.createElement("div");
      host.id = "rqFilter";
      host.className = "rq-row";
      host.style.cssText = "gap:8px;flex-wrap:wrap;margin:0 0 12px";
      host.setAttribute("role", "group");
      host.setAttribute("aria-label", t("تصفية التذاكر بالنوع", "Filter tickets by type"));
      grid.parentNode.insertBefore(host, grid);
    }
    host.textContent = "";
    [{ v: "", l: t("الكل", "All") }].concat(cats.map(function (c) { return { v: c, l: catLabel(c) }; })).forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rq-btn ghost";
      b.setAttribute("aria-pressed", curCat === o.v ? "true" : "false");
      if (curCat === o.v) b.style.fontWeight = "600";
      b.textContent = o.l;
      b.addEventListener("click", function () { curCat = o.v; filters(); applyFilter(); });
      host.appendChild(b);
    });
  }

  // the saved card prints the raw category code; take the label from the page's own select
  function catLabel(code) {
    try {
      var o = document.querySelector('#f-cat option[value="' + code + '"]');
      if (o) return o.textContent.trim();
    } catch (e) {}
    return code;
  }
  var NOTES_KEY = "rq_tk_notes";
  function notes() {
    try { var o = JSON.parse(localStorage.getItem(NOTES_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function saveNote(tno, text) {
    try {
      var o = notes();
      if (text) o[tno] = text.slice(0, 400); else delete o[tno];
      localStorage.setItem(NOTES_KEY, JSON.stringify(o));
    } catch (e) {}
  }
  function noteRow(card, tno) {
    if (card.getAttribute("data-rqnote") === "1") return;
    card.setAttribute("data-rqnote", "1");
    var row = document.createElement("div");
    row.className = "rq-small";
    row.style.cssText = "margin-top:10px;display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap";
    card.appendChild(row);
    function view() {
      var all = notes();
      var cur = all[tno] || "";
      row.textContent = "";
      if (cur) {
        var p = document.createElement("span");
        p.style.cssText = "flex:1 1 220px;white-space:pre-wrap";
        p.textContent = t("ملاحظتك: ", "Your note: ") + cur;
        row.appendChild(p);
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rq-btn ghost";
      b.textContent = cur ? t("عدّل الملاحظة", "Edit note") : t("أضف ملاحظة", "Add a note");
      b.addEventListener("click", edit);
      row.appendChild(b);
    }
    function edit() {
      var all = notes();
      row.textContent = "";
      var ta = document.createElement("textarea");
      ta.value = all[tno] || "";
      ta.maxLength = 400;
      ta.rows = 2;
      ta.style.cssText = "flex:1 1 220px;resize:vertical";
      ta.setAttribute("aria-label", t("ملاحظتك على التذكرة", "Your note on this ticket"));
      var save = document.createElement("button");
      save.type = "button"; save.className = "rq-btn"; save.textContent = t("احفظ", "Save");
      var cancel = document.createElement("button");
      cancel.type = "button"; cancel.className = "rq-btn ghost"; cancel.textContent = t("إلغاء", "Cancel");
      save.addEventListener("click", function () { saveNote(tno, ta.value.trim()); view(); });
      cancel.addEventListener("click", view);
      row.appendChild(ta); row.appendChild(save); row.appendChild(cancel);
      ta.focus();
    }
    view();
  }

  var SHOP_WA = "201097916886";
  function waHref(rec, tno) {
    var txt = t("مرحباً، بخصوص تذكرة رقم ", "Hello, about ticket ") + tno +
      (rec && rec.subj ? t(" — ", " — ") + rec.subj : "");
    return "https://wa.me/" + SHOP_WA + "?text=" + encodeURIComponent(txt);
  }
  function arPlural(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few.replace("N", n);
    return many.replace("N", n);
  }
  function age(ts) {
    var d = Date.now() - new Date(ts).getTime();
    if (!isFinite(d) || d < 0) return "";
    var h = Math.floor(d / 3600000);
    if (h < 1) return t("منذ أقل من ساعة", "less than an hour ago");
    if (h < 24) return t(arPlural(h, "منذ ساعة", "منذ ساعتين", "منذ N ساعات", "منذ N ساعة"), h + "h ago");
    var days = Math.floor(h / 24);
    return t(arPlural(days, "منذ يوم", "منذ يومين", "منذ N أيام", "منذ N يوم"), days + "d ago");
  }

  /* ------------------------------------------- related articles on receipt --- */
  function relatedFor(subject) {
    var q = words(subject);
    if (!q.length) return [];
    var items = [].slice.call(document.querySelectorAll("#kbList .kb-item"));
    var hits = [];
    items.forEach(function (it) {
      var h3 = it.querySelector("h3");
      var tt = norm(h3 ? h3.innerText : "");
      var bt = norm(it.innerText);
      var sc = 0;
      q.forEach(function (w) {
        if (tt.indexOf(w) >= 0) sc += 3;
        else if (bt.indexOf(w) >= 0) sc += 1;
      });
      if (sc > 0) hits.push({ it: it, score: sc, title: (h3 || it).innerText.trim() });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits.slice(0, 3);
  }

  function receiptRemind() {
    var box = document.getElementById("receipt");
    if (!box || box.hidden) return;
    var numEl = box.querySelector(".num");
    var tno = numEl ? numEl.textContent.trim() : "";
    if (!tno) return;
    if (box.getAttribute("data-rqremind") === tno) return;
    box.setAttribute("data-rqremind", tno);
    var old = document.getElementById("rqRecRemind");
    if (old) old.remove();
    var row = document.createElement("div");
    row.id = "rqRecRemind";
    row.className = "rq-row";
    row.style.cssText = "gap:8px;flex-wrap:wrap;margin-top:14px;align-items:center";
    var b = document.createElement("button");
    b.type = "button";
    b.className = "rq-btn ghost";
    b.textContent = t("فكّرني أتابع التذكرة دي بعد ٣ أيام", "Remind me to follow this ticket up in 3 days");
    var msg = document.createElement("span");
    msg.className = "rq-small";
    b.addEventListener("click", function () {
      setRemind(tno, Date.now() + REMIND_MS);
      msg.textContent = t("تمام، هتلاقي التذكرة معلّمة «محتاجة متابعة» في «تذاكري» يوم " + new Date(Date.now() + REMIND_MS).toLocaleDateString(isAr() ? "ar-EG" : "en-GB") + ".",
                          "Done. The ticket will be marked as due in My tickets on " + new Date(Date.now() + REMIND_MS).toLocaleDateString("en-GB") + ".");
      b.disabled = true;
      summary();
    });
    row.appendChild(b);
    row.appendChild(msg);
    var host = box.querySelector(".recv") || box;
    host.appendChild(row);
  }

  function receiptHelp() {
    var box = document.getElementById("receipt");
    if (!box || box.hidden) return;
    var subj = document.getElementById("f-subj");
    var text = (subj && subj.value) || "";
    var hits = relatedFor(text);
    var host = box.querySelector(".recv") || box;
    var old = document.getElementById("rqRecHelp");
    if (!hits.length) { if (old) old.remove(); return; }
    var key = hits.map(function (h) { return h.title; }).join("|");
    if (old && old.getAttribute("data-k") === key) return;
    if (old) old.remove();
    var wrap = document.createElement("div");
    wrap.id = "rqRecHelp";
    wrap.setAttribute("data-k", key);
    wrap.style.cssText = "margin-top:14px;border-top:1px solid rgba(255,255,255,.08);padding-top:12px";
    wrap.innerHTML = '<p class="rq-small" style="margin:0 0 8px">' +
      esc(t("يمكن ده يفيدك وانت مستني:", "This may help while you wait:")) + "</p>" +
      hits.map(function (h, i) {
        return '<button class="rq-btn ghost" type="button" data-rh="' + i + '" style="margin:2px 4px 0 0;padding:4px 10px;font-size:inherit">' +
          esc(h.title.slice(0, 70)) + "</button>";
      }).join("");
    host.appendChild(wrap);
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-rh]"), function (b) {
      b.addEventListener("click", function () {
        var h = hits[+b.getAttribute("data-rh")];
        if (!h) return;
        h.it.scrollIntoView({ behavior: "smooth", block: "center" });
        h.it.style.transition = "background .3s";
        h.it.style.background = "rgba(224,84,36,.18)";
        setTimeout(function () { h.it.style.background = ""; }, 1600);
      });
    });
  }

  /* ----------------------------------------------------- escalate a ticket --- */
 /* ------------------------------------------------ escalate from a card --- */
 function escalateCards() {
 var grid = document.getElementById("myTickets");
 if (!grid) return;
 var list = read();
 var byNo = {};
 list.forEach(function (r) { byNo[r.tno] = r; });
 Array.prototype.forEach.call(grid.children, function (card) {
 if (!card.querySelector) return;
 var prevA = card.querySelector("[data-esc]");
 if (prevA) { prevA.textContent = t("تصعيد على واتساب", "Escalate on WhatsApp"); return; }
 var numEl = card.querySelector(".rq-mono");
 var tno = numEl ? numEl.textContent.trim() : "";
 if (!tno) return;
 var a = document.createElement("a");
 a.setAttribute("data-esc", "1");
 a.className = "rq-small";
 a.href = waHref(byNo[tno] || {}, tno);
 a.target = "_blank";
 a.rel = "noopener";
 a.style.cssText = "display:inline-block;margin-top:8px;color:var(--rq-orange);text-decoration:none";
 a.textContent = t("تصعيد على واتساب", "Escalate on WhatsApp");
 a.setAttribute("aria-label", t("تصعيد التذكرة رقم ", "Escalate ticket ") + tno + t(" على واتساب", " on WhatsApp"));
 card.appendChild(a);
 });
 }

 /* ------------------------------------------------ share a tracking link --- */
 function trackWatch() {
 var btn = document.getElementById("lookupBtn");
 if (!btn || btn.getAttribute("data-rqtw") === "1") return;
 btn.setAttribute("data-rqtw", "1");
 btn.addEventListener("click", function () {
 var n = 0;
 var t0 = setInterval(function () {
 n++;
 trackShare();
 if (document.getElementById("rqTrackShare") || n > 20) clearInterval(t0);
 }, 200);
 });
 }

 function trackShare() {
 var out = document.getElementById("lookupOut");
 var inp = document.getElementById("lookupNo");
 if (!out || !inp) return;
 var no = (inp.value || "").trim().toUpperCase();
 var box = document.getElementById("rqTrackShare");
 if (!/^RQ-[0-9]{6}-[A-Z0-9]{4,8}$/.test(no)) { if (box) box.remove(); return; }
 if (!(out.innerText || "").trim()) { if (box) box.remove(); return; }
 if (box) { box.textContent = t("انسخ رابط التتبع", "Copy tracking link"); return; }
 var b = document.createElement("button");
 b.type = "button";
 b.id = "rqTrackShare";
 b.className = "rq-btn ghost";
 b.style.cssText = "margin-top:8px";
 b.textContent = t("انسخ رابط التتبع", "Copy tracking link");
 var msg = document.createElement("span");
 msg.className = "rq-small";
 msg.style.cssText = "margin-inline-start:8px";
 b.addEventListener("click", function () {
 var link = location.origin + location.pathname + "?no=" + encodeURIComponent(no) + "#track";
 var done = function () { msg.textContent = t("اتنسخ — ابعته لأي حد.", "Copied - send it to anyone."); };
 try {
 if (navigator.clipboard && navigator.clipboard.writeText) {
 navigator.clipboard.writeText(link).then(done, function () { window.prompt(t("انسخ الرابط:", "Copy the link:"), link); });
 } else { window.prompt(t("انسخ الرابط:", "Copy the link:"), link); }
 } catch (e) { window.prompt(t("انسخ الرابط:", "Copy the link:"), link); }
 });
 out.appendChild(b);
 out.appendChild(msg);
 }

 function trackPrefill() {
 if (trackPrefill.done) return;
 trackPrefill.done = 1;
 var m = /[?&]no=([^&]+)/.exec(location.search);
 if (!m) return;
 var inp = document.getElementById("lookupNo");
 var btn = document.getElementById("lookupBtn");
 if (!inp || !btn) return;
 try { inp.value = decodeURIComponent(m[1]); } catch (e) { return; }
 setTimeout(function () { try { btn.click(); } catch (e) {} }, 250);
 }

 function escalate() {
 var box = document.getElementById("receipt");
 if (!box || box.hidden) return;
 var numEl = box.querySelector(".num");
 var tno = numEl ? numEl.textContent.trim() : "";
 var old = document.getElementById("rqEscalate");
 if (!tno) { if (old) old.remove(); return; }
 if (old && old.getAttribute("data-k") === tno) {
 var op = old.querySelector("span"), oa = old.querySelector("a");
 if (op) op.textContent = t("محتاج حد من الفريق يتابع بنفسه؟ ابعت التذكرة على واتساب ورقمها معاك في الرسالة.", "Need a person from the team to follow up? Send it on WhatsApp and the ticket number goes with the message.");
 if (oa) { oa.textContent = t("تصعيد على واتساب", "Escalate on WhatsApp"); oa.setAttribute("aria-label", t("تصعيد التذكرة رقم ", "Escalate ticket ") + tno + t(" على واتساب", " on WhatsApp")); }
 return;
 }
 if (old) old.remove();
 var subjEl = document.getElementById("f-subj");
 var wrap = document.createElement("div");
 wrap.id = "rqEscalate";
 wrap.setAttribute("data-k", tno);
 wrap.style.cssText = "margin-top:12px;border-top:1px solid rgba(255,255,255,.08);padding-top:12px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap";
 var p = document.createElement("span");
 p.style.cssText = "flex:1 1 240px;font-size:var(--rq-fs-sm);opacity:.85";
 p.textContent = t("محتاج حد من الفريق يتابع بنفسه؟ ابعت التذكرة على واتساب ورقمها معاك في الرسالة.",
 "Need a person from the team to follow up? Send it on WhatsApp and the ticket number goes with the message.");
 var a = document.createElement("a");
 a.className = "rq-btn ghost";
 a.href = waHref({ subj: subjEl ? subjEl.value.trim() : "" }, tno);
 a.target = "_blank";
 a.rel = "noopener";
 a.textContent = t("تصعيد على واتساب", "Escalate on WhatsApp");
 a.setAttribute("aria-label", t("تصعيد التذكرة رقم ", "Escalate ticket ") + tno + t(" على واتساب", " on WhatsApp"));
 wrap.appendChild(p);
 wrap.appendChild(a);
 var host = box.querySelector(".recv") || box;
 host.appendChild(wrap);
 }

 /* ------------------------------------------------------- print a ticket --- */
  function printCss() {
    if (document.getElementById("rqPrintCss")) return;
    var st = document.createElement("style");
    st.id = "rqPrintCss";
    st.textContent =
      "@media print{body.rq-tk-printing *{visibility:hidden!important}" +
      "body.rq-tk-printing .rq-print-ticket,body.rq-tk-printing .rq-print-ticket *{visibility:visible!important}" +
      "body.rq-tk-printing .rq-print-ticket{position:absolute!important;inset-inline-start:0!important;top:0!important;width:100%!important;box-shadow:none!important;background:#fff!important;color:#111!important}" +
      "body.rq-tk-printing .rq-print-ticket button{display:none!important}}";
    document.head.appendChild(st);
  }
  function printTicket(card) {
    printCss();
    document.body.classList.add("rq-tk-printing");
    card.classList.add("rq-print-ticket");
    var done = function () {
      document.body.classList.remove("rq-tk-printing");
      card.classList.remove("rq-print-ticket");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60);
  }

  /* -------------------------------------------------- most-read articles --- */
  var READ_KEY = "rq_kb_read";

  function readCounts() {
    try {
      var o = JSON.parse(localStorage.getItem(READ_KEY) || "{}");
      return o && typeof o === "object" ? o : {};
    } catch (e) { return {}; }
  }
  function bumpRead(title) {
    if (!title) return;
    var c = readCounts();
    c[title] = (c[title] || 0) + 1;
    try { localStorage.setItem(READ_KEY, JSON.stringify(c)); } catch (e) {}
    paintMostRead();
  }
  function paintMostRead() {
    var list = document.getElementById("kbList");
    if (!list || !list.parentNode) return;
    var counts = readCounts();
    var top = Object.keys(counts)
      .filter(function (k) { return counts[k] > 0; })
      .sort(function (a, b) { return counts[b] - counts[a]; })
      .slice(0, 3);
    var box = document.getElementById("rqMostRead");
    if (top.length < 2) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement("div");
      box.id = "rqMostRead";
      box.className = "rq-row";
      box.style.cssText = "gap:8px;flex-wrap:wrap;margin:10px 0;font-size:12px;align-items:center";
      list.parentNode.insertBefore(box, list);
    }
    var markup = '<span style="opacity:.65">' + t("أكتر حاجة قريتها:", "You read most:") + "</span>" +
      top.map(function (q, i) {
        return '<button type="button" data-mr="' + i + '" style="border:1px solid rgba(224,84,36,.45);background:transparent;color:inherit;border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;cursor:pointer">' + esc(q.slice(0, 42)) + "</button>";
      }).join("");
    if (box.innerHTML === markup) return;
    box.innerHTML = markup;
    Array.prototype.forEach.call(box.querySelectorAll("[data-mr]"), function (b) {
      b.addEventListener("click", function () {
        var want = top[+b.getAttribute("data-mr")];
        var items = [].slice.call(document.querySelectorAll("#kbList .kb-item"));
        var hit = items.filter(function (it) {
          var h = it.querySelector("h3");
          return h && h.innerText.trim() === want;
        })[0];
        if (!hit) return;
        hit.scrollIntoView({ behavior: "smooth", block: "center" });
        hit.style.transition = "background .3s";
        hit.style.background = "rgba(224,84,36,.18)";
        setTimeout(function () { hit.style.background = ""; }, 1600);
      });
    });
  }
  function watchReads() {
    var list = document.getElementById("kbList");
    if (!list || list.getAttribute("data-rqread") === "1") return;
    list.setAttribute("data-rqread", "1");
    list.addEventListener("click", function (e) {
      var item = e.target.closest ? e.target.closest(".kb-item") : null;
      if (!item) return;
      var h = item.querySelector("h3");
      bumpRead(h ? h.innerText.trim() : "");
    }, true);
    paintMostRead();
  }

  /* ------------------------------------------------------- document title --- */
  var TITLES = { ar: "الدعم الفني | رقيم", en: "Support | Raqeem" };
  function title() {
    var want = isAr() ? TITLES.ar : TITLES.en;
    if (document.title !== want) document.title = want;
  }

  /* ------------------------------------------------------------ export ---- */
  function asText(rec) {
    var lines = [
      "Raqeem — " + t("تذكرة دعم", "support ticket"),
      "--------------------------------",
      t("رقم التذكرة", "Ticket") + ": " + (rec.tno || ""),
      t("الموضوع", "Subject") + ": " + (rec.subj || ""),
      t("الفئة", "Category") + ": " + (rec.cat || ""),
      rec.order ? t("رقم الطلب", "Order") + ": " + rec.order : null,
      t("التواصل", "Channel") + ": " + (rec.chan || ""),
      t("التاريخ", "Date") + ": " + fmt(rec.at),
      rec.msg ? "\n" + t("الرسالة", "Message") + ":\n" + rec.msg : null
    ].filter(Boolean);
    return lines.join("\n") + "\n";
  }
  function download(name, text) {
    try {
      var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
    } catch (e) {}
  }

  /* --------------------------------------------------------- summary bar --- */
  function summary() {
    var grid = document.getElementById("myTickets");
    if (!grid || !grid.parentNode) return;
    var list = read();
    var bar = document.getElementById("rqTkBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "rqTkBar";
      bar.className = "rq-row";
      bar.style.cssText = "justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px";
      grid.parentNode.insertBefore(bar, grid);
    }
    if (!list.length) { if (bar.innerHTML !== "") bar.innerHTML = ""; return; }
    var rem = reminders();
    var dueCount = list.filter(function (r) { var ts = rem[r.tno] || 0; return ts && ts <= Date.now(); }).length;
    var markup =
      '<span class="rq-small">' +
      esc(t("عندك " + list.length + " تذكرة محفوظة على الجهاز ده", list.length + " ticket(s) saved on this device")) +
      (dueCount ? esc(t(" · " + dueCount + " محتاجة متابعة", " · " + dueCount + " need follow-up")) : "") +
      "</span>" +
      '<span class="rq-row" style="gap:8px">' +
      (list.length >= 3
        ? '<input id="rqTkFind" type="search" class="rq-input" style="max-width:220px" placeholder="' +
          esc(t("دوّر في تذاكرك", "Search your tickets")) + '" aria-label="' + esc(t("دوّر في تذاكرك", "Search your tickets")) + '">'
        : "") +
      '<button class="rq-btn ghost" type="button" id="rqTkCopy">' + esc(t("انسخ الملخص", "Copy summary")) + "</button>" +
      '<button class="rq-btn ghost" type="button" id="rqTkAll">' + esc(t("نزّل الكل", "Download all")) + "</button>" +
      "</span>";
    if (bar.innerHTML === markup) return;
    bar.innerHTML = markup;
    var all = document.getElementById("rqTkAll");
    if (all) all.addEventListener("click", function () {
      download("raqeem-tickets.txt", read().map(asText).join("\n\n"));
    });
    var cp = document.getElementById("rqTkCopy");
    if (cp) cp.addEventListener("click", function () {
      var rem = reminders();
      var txt = read().map(function (r) {
        var line = r.tno + " — " + (r.subj || "") + " — " + fmt(r.at);
        var ts = rem[r.tno] || 0;
        if (ts && ts <= Date.now()) line += t(" (محتاجة متابعة)", " (follow-up due)");
        return line;
      }).join("\n");
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        cp.textContent = t("النسخ مش متاح هنا", "Copy is not available here");
        setTimeout(summary, 2200);
        return;
      }
      navigator.clipboard.writeText(txt).then(function () {
        cp.textContent = t("اتنسخ", "Copied");
        setTimeout(summary, 1800);
      }).catch(function () {
        cp.textContent = t("النسخ مش متاح هنا", "Copy is not available here");
        setTimeout(summary, 2200);
      });
    });
    var find = document.getElementById("rqTkFind");
    if (find) {
      if (find.getAttribute("data-wired") !== "1") {
        find.setAttribute("data-wired", "1");
        find.addEventListener("input", function () { filter(find.value); });
      }
      filter(find.value);
    }
  }

  function filter(q) {
    var grid = document.getElementById("myTickets");
    if (!grid) return;
    var needle = String(q || "").trim().toLowerCase();
    var shown = 0;
    Array.prototype.forEach.call(grid.children, function (card) {
      var hay = (card.innerText || "").toLowerCase();
      var ok = !needle || hay.indexOf(needle) >= 0;
      card.hidden = !ok;
      if (ok) shown++;
    });
    var empty = document.getElementById("rqTkNone");
    if (!needle || shown) { if (empty) empty.remove(); return; }
    if (!empty) {
      empty = document.createElement("p");
      empty.id = "rqTkNone";
      empty.className = "rq-small";
      empty.textContent = t("مفيش تذكرة بالكلمة دي.", "No ticket matches that.");
      grid.parentNode.insertBefore(empty, grid.nextSibling);
    }
  }

  /* ------------------------------------------------------ per-card tools --- */
  function decorate() {
    var grid = document.getElementById("myTickets");
    if (!grid) return;
    var list = read();
    var byNo = {};
    list.forEach(function (r) { byNo[r.tno] = r; });

    Array.prototype.forEach.call(grid.children, function (card) {
      if (!card.querySelector) return;
      if (card.getAttribute("data-rqx") === "1") return;
      var numEl = card.querySelector(".rq-mono");
      var tno = numEl ? numEl.textContent.trim() : "";
      if (!tno || !byNo[tno]) return;
      var rec = byNo[tno];
      card.setAttribute("data-rqx", "1");

      // the saved copy cannot know the live status, so never claim the ticket is open
      var badge = card.querySelector(".rq-badge");
      if (badge) {
        var label = t("محفوظة على الجهاز", "Saved on this device");
        if (badge.textContent.trim() !== label) badge.textContent = label;
        badge.className = "rq-badge";
        badge.title = t("الحالة الفعلية بنعرفها من لوحة الإدارة. الرقم محفوظ عندك هنا للمتابعة.",
                        "The live status lives in the admin panel. This number is saved here for follow-up.");
      }

      Array.prototype.forEach.call(card.querySelectorAll("p"), function (p) {
        if (p.className === "rq-small") return;
        var tx = (p.textContent || "").trim();
        if (tx === rec.cat || tx.indexOf(rec.cat + " \u00b7 ") === 0) {
          p.textContent = catLabel(rec.cat) + tx.slice(rec.cat.length);
        }
      });

      var meta = document.createElement("p");
      meta.className = "rq-small";
      meta.style.margin = "6px 0 0";
      meta.textContent = age(rec.at);
      var host = card.querySelector(".rq-small");
      if (host && host.parentNode === card) host.insertAdjacentElement("afterend", meta);
      else card.appendChild(meta);

      var bar = document.createElement("div");
      bar.className = "rq-row";
      bar.style.cssText = "gap:8px;flex-wrap:wrap;margin-top:10px";
      bar.innerHTML =
        '<button class="rq-btn ghost" type="button" data-act="copy">' + esc(t("انسخ الرقم", "Copy number")) + "</button>" +
        '<a class="rq-btn ghost" data-act="wa" target="_blank" rel="noopener noreferrer" href="' + esc(waHref(rec, tno)) + '">' + esc(t("تابع على واتساب", "Follow up on WhatsApp")) + "</a>" +
        '<button class="rq-btn ghost" type="button" data-act="save">' + esc(t("نزّل نسخة", "Download")) + "</button>" +
        '<button class="rq-btn ghost" type="button" data-act="print">' + esc(t("اطبع التذكرة", "Print")) + "</button>" +
        '<button class="rq-btn ghost" type="button" data-act="del">' + esc(t("احذف من القائمة", "Remove")) + "</button>";
      card.appendChild(bar);

      var rts = reminders()[tno] || 0;
      var rb = document.createElement("button");
      rb.type = "button";
      rb.className = "rq-btn ghost";
      rb.setAttribute("data-act", "remind");
      rb.textContent = !rts ? t("فكّرني بعد ٣ أيام", "Remind me in 3 days")
        : (rts > Date.now() ? t("شيل التذكير", "Clear reminder") : t("مدّد ٣ أيام", "Snooze 3 days"));
      bar.appendChild(rb);
      if (rts && rts <= Date.now()) {
        var due = document.createElement("span");
        due.className = "rq-badge";
        due.setAttribute("data-rqdue", "1");
        due.style.cssText = "margin-inline-start:8px";
        due.textContent = t("محتاجة متابعة", "Follow-up due");
        var head = card.querySelector(".rq-row");
        if (head) head.appendChild(due); else card.appendChild(due);
      }

      noteRow(card, tno);

      bar.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("[data-act]") : null;
        if (!b) return;
        var act = b.getAttribute("data-act");
        if (act === "copy") {
          navigator.clipboard && navigator.clipboard.writeText(tno).then(function () {
            b.textContent = t("اتنسخ", "Copied");
            setTimeout(function () { b.textContent = t("انسخ الرقم", "Copy number"); }, 1800);
          }).catch(function () {});
        } else if (act === "save") {
          download("raqeem-" + tno + ".txt", asText(rec));
        } else if (act === "print") {
          printTicket(card);
        } else if (act === "remind") {
          var cur = reminders()[tno] || 0;
          var next = (!cur || cur <= Date.now()) ? Date.now() + REMIND_MS : 0;
          setRemind(tno, next);
          if (!next) {
            b.textContent = t("فكّرني بعد ٣ أيام", "Remind me in 3 days");
            var db = card.querySelector("[data-rqdue]");
            if (db) db.remove();
          } else {
            b.textContent = t("شيل التذكير", "Clear reminder");
          }
          summary();
        } else if (act === "del") {
          write(read().filter(function (r) { return r.tno !== tno; }));
          card.remove();
          summary();
        }
      });
    });
    filters();
    applyFilter();
  }

  /* ---------------------------------------------------- quick services ----- */
  var QUICK = [
    { id: "inv", cat: "pay", ar: "أعيدوا لي الفاتورة", en: "Resend my invoice",
      subjAr: "طلب إعادة إرسال الفاتورة", subjEn: "Please resend my invoice",
      msgAr: "محتاج نسخة من فاتورة الطلب.\nرقم الطلب: ", msgEn: "I need a copy of my order invoice.\nOrder number: " },
    { id: "ship", cat: "order", ar: "أعدّل بيانات الشحن", en: "Change shipping details",
      subjAr: "تعديل بيانات الشحن", subjEn: "Change shipping details",
      msgAr: "عايز أعدّل بيانات الشحن للطلب.\nرقم الطلب: \nالبيانات الصح: ", msgEn: "I want to change the shipping details.\nOrder number: \nCorrect details: " },
    { id: "cancel", cat: "order", ar: "ألغي طلب", en: "Cancel an order",
      subjAr: "طلب إلغاء أوردر", subjEn: "Request to cancel an order",
      msgAr: "عايز ألغي الطلب من فضلكم.\nرقم الطلب: ", msgEn: "I would like to cancel this order.\nOrder number: " }
  ];

  function quick() {
    var sec = document.getElementById("ticket");
    if (!sec || sec.getAttribute("data-rqq") === "1") return;
    var h = sec.querySelector("h2");
    if (!h) return;
    sec.setAttribute("data-rqq", "1");

    var wrap = document.createElement("div");
    wrap.className = "rq-row";
    wrap.style.cssText = "gap:8px;flex-wrap:wrap;margin:10px 0 4px";
    wrap.innerHTML = QUICK.map(function (q) {
      return '<button class="rq-btn ghost" type="button" data-q="' + q.id + '">' + esc(t(q.ar, q.en)) + "</button>";
    }).join("");
    h.insertAdjacentElement("afterend", wrap);

    wrap.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-q]") : null;
      if (!b) return;
      var q = QUICK.filter(function (x) { return x.id === b.getAttribute("data-q"); })[0];
      if (!q) return;
      var cat = document.getElementById("f-cat");
      var subj = document.getElementById("f-subj");
      var msg = document.getElementById("f-msg");
      if (cat) cat.value = q.cat;
      if (subj) subj.value = t(q.subjAr, q.subjEn);
      if (msg) {
        msg.value = t(q.msgAr, q.msgEn);
        try { msg.dispatchEvent(new Event("input", { bubbles: true })); } catch (err) {}
      }
      try { document.getElementById("f-order").focus(); } catch (err) {}
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ------------------------------------------- help suggestions on subject --- */
  var STOP = ["في","من","على","عن","مع","هو","هي","انا","أنا","عايز","عاوز","محتاج","مش","لا","ايه","إيه","ازاي","إزاي","ليه","و","او","أو","the","and","for","with","about","need","want","my","is","are","to","of"];

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .map(function (w) { return w.replace(/^ال/, ""); })
      .filter(Boolean)
      .join(" ");
  }

  function words(q) {
    return norm(q).split(/\s+/)
      .filter(function (w) { return w.length >= 3 && STOP.indexOf(w) < 0; });
  }

  function suggest() {
    var subj = document.getElementById("f-subj");
    var sec = document.getElementById("ticket");
    if (!subj || !sec) return;
    var box = document.getElementById("rqSugg");
    if (!box) {
      box = document.createElement("div");
      box.id = "rqSugg";
      box.className = "rq-small";
      box.style.cssText = "margin:6px 0 0";
      subj.insertAdjacentElement("afterend", box);
    }
    var q = words(subj.value);
    if (!q.length) { box.innerHTML = ""; box.hidden = true; return; }

    var items = [].slice.call(document.querySelectorAll("#kbList .kb-item"));
    var hits = [];
    items.forEach(function (it) {
      var h3 = it.querySelector("h3");
      var titleTxt = norm(h3 ? h3.innerText : "");
      var bodyTxt = norm(it.innerText);
      var score = 0;
      q.forEach(function (w) {
        if (titleTxt.indexOf(w) >= 0) score += 3;
        else if (bodyTxt.indexOf(w) >= 0) score += 1;
      });
      if (score > 0) hits.push({ it: it, score: score, title: (h3 || it).innerText.trim() });
    });
    // a body-only match is usually noise: keep title matches when there are any
    var strong = hits.filter(function (h) { return h.score >= 3; });
    if (strong.length) hits = strong;
    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 3);
    if (!hits.length) { box.innerHTML = ""; box.hidden = true; return; }

    box.hidden = false;
    box.innerHTML = "<span>" + esc(t("قبل ما تبعت، يمكن تلاقي الإجابة هنا: ", "Before you send, one of these may answer it: ")) + "</span>" +
      hits.map(function (h, i) {
        return '<button class="rq-btn ghost" type="button" data-s="' + i + '" style="margin:2px 4px 0 0;padding:4px 10px;font-size:inherit">' + esc(h.title.slice(0, 70)) + "</button>";
      }).join("");

    Array.prototype.forEach.call(box.querySelectorAll("[data-s]"), function (b) {
      b.addEventListener("click", function () {
        var h = hits[+b.getAttribute("data-s")];
        if (!h) return;
        h.it.scrollIntoView({ behavior: "smooth", block: "center" });
        h.it.style.transition = "background .3s";
        h.it.style.background = "rgba(224,84,36,.18)";
        setTimeout(function () { h.it.style.background = ""; }, 1600);
      });
    });
  }

  /* ------------------------------------------------------ pre-send recap --- */
  function recap() {
    var form = document.getElementById("f-msg");
    var subj = document.getElementById("f-subj");
    if (!form || !subj) return;
    var sec = document.getElementById("ticket");
    var box = document.getElementById("rqRecap");
    if (!box) {
      box = document.createElement("div");
      box.id = "rqRecap";
      box.className = "rq-card";
      box.style.cssText = "margin:10px 0;display:none";
      var send = sec ? sec.querySelector("button[type=submit], #sendTk, .rq-btn") : null;
      var host = form.closest ? form.closest(".rq-field") : null;
      if (host && host.parentNode) host.insertAdjacentElement("afterend", box);
      else if (sec) sec.appendChild(box);
    }
    var subjV = (subj.value || "").trim();
    var msgV = (form.value || "").trim();
    if (subjV.length < 4 || msgV.length < 10) { box.style.display = "none"; return; }

    var cat = document.getElementById("f-cat");
    var catTxt = cat && cat.selectedIndex >= 0 ? cat.options[cat.selectedIndex].textContent : "";
    var name = (document.getElementById("f-name") || {}).value || "";
    var phone = (document.getElementById("f-phone") || {}).value || "";
    var order = (document.getElementById("f-order") || {}).value || "";

    box.style.display = "";
    box.innerHTML =
      '<p class="rq-small" style="margin:0 0 8px;font-weight:700">' + esc(t("مراجعة سريعة قبل الإرسال", "Quick check before sending")) + "</p>" +
      '<table class="rq-table"><tbody>' +
      (name ? "<tr><th>" + esc(t("الاسم", "Name")) + "</th><td>" + esc(name) + "</td></tr>" : "") +
      (phone ? "<tr><th>" + esc(t("الموبايل", "Phone")) + "</th><td dir=\"ltr\">" + esc(phone) + "</td></tr>" : "") +
      '<tr><th>' + esc(t("النوع", "Category")) + "</th><td>" + esc(catTxt) + "</td></tr>" +
      (order ? "<tr><th>" + esc(t("رقم الطلب", "Order")) + "</th><td dir=\"ltr\">" + esc(order) + "</td></tr>" : "") +
      '<tr><th>' + esc(t("الموضوع", "Subject")) + "</th><td>" + esc(subjV) + "</td></tr>" +
      '<tr><th>' + esc(t("التفاصيل", "Details")) + "</th><td>" + esc(msgV.slice(0, 140)) + (msgV.length > 140 ? "…" : "") + "</td></tr>" +
      "</tbody></table>";
  }

  /* ---------------------------------------------------- draft reminder ----- */
  function draft() {
    var sec = document.getElementById("ticket");
    if (!sec || sec.getAttribute("data-rqd") === "1") return;
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem("rq_tk_draft") || "null"); } catch (e) {}
    var hasContent = raw && (raw.name || raw.phone || raw.subj || raw.msg);
    var box = document.getElementById("rqDraft");
    if (!hasContent) { if (box) box.remove(); return; }
    if (box) return;
    var h = sec.querySelector("h2");
    if (!h) return;
    sec.setAttribute("data-rqd", "1");

    box = document.createElement("div");
    box.id = "rqDraft";
    box.className = "rq-card";
    box.style.cssText = "margin:10px 0 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap";
    box.innerHTML =
      '<span class="rq-small">' + esc(t("عندك مسودة تذكرة محفوظة على الجهاز — الحقول مليانة بيها تحت.", "You have a saved ticket draft on this device — the fields below are filled from it.")) + "</span>" +
      '<span class="rq-row" style="gap:8px">' +
      '<button class="rq-btn" type="button" data-d="go">' + esc(t("كمّل التذكرة", "Continue")) + "</button>" +
      '<button class="rq-btn ghost" type="button" data-d="clear">' + esc(t("امسح المسودة", "Discard draft")) + "</button>" +
      "</span>";
    var chips = sec.querySelector("[data-q]");
    if (chips && chips.parentNode) chips.parentNode.insertAdjacentElement("afterend", box);
    else h.insertAdjacentElement("afterend", box);

    box.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-d]") : null;
      if (!b) return;
      if (b.getAttribute("data-d") === "go") {
        try { document.getElementById("f-msg").focus(); } catch (err) {}
      } else {
        try { localStorage.removeItem("rq_tk_draft"); } catch (err) {}
        ["f-name", "f-phone", "f-email", "f-order", "f-subj", "f-msg"].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) { el.value = ""; try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (err) {} }
        });
        box.remove();
        sec.removeAttribute("data-rqd");
      }
    });
  }

  /* --------------------------------------------------- duplicate guard ----- */
  function guard() {
    ["f-subj", "f-msg", "f-name", "f-phone", "f-order", "f-cat"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getAttribute("data-rqr") !== "1") {
        el.setAttribute("data-rqr", "1");
        el.addEventListener("input", function () { try { recap(); } catch (e) {} });
        el.addEventListener("change", function () { try { recap(); } catch (e) {} });
      }
    });
    var subj = document.getElementById("f-subj");
    if (subj && subj.getAttribute("data-rqs") !== "1") {
      subj.setAttribute("data-rqs", "1");
      subj.addEventListener("input", function () { try { suggest(); } catch (e) {} });
    }
    var order = document.getElementById("f-order");
    if (!order || order.getAttribute("data-rqg") === "1") return;
    order.setAttribute("data-rqg", "1");
    var note = document.createElement("p");
    note.className = "rq-small";
    note.style.cssText = "margin:6px 0 0;color:#e05424";
    note.hidden = true;
    order.insertAdjacentElement("afterend", note);

    order.addEventListener("input", function () {
      var v = order.value.trim().toUpperCase();
      if (v.length < 4) { note.hidden = true; return; }
      var hit = read().filter(function (r) {
        return (r.order || "").toUpperCase() === v &&
          Date.now() - new Date(r.at).getTime() < MAX_AGE_MS;
      })[0];
      if (hit) {
        note.hidden = false;
        note.textContent = t(
          "فيه تذكرة على نفس الطلب من أقل من ٢٤ ساعة (" + hit.tno + "). تقدر تتابعها بدل ما تفتح واحدة جديدة.",
          "A ticket for this order was opened in the last 24h (" + hit.tno + "). You can follow it up instead."
        );
      } else { note.hidden = true; }
    });
  }

    /* --------------------------------------------------- offline notice ---- */
  function offline() {
    if (document.getElementById("rqOff")) return;
    var st = document.createElement("style");
    st.id = "rqOffCss";
    st.textContent =
      "#rqOff{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:9999;" +
      "max-width:min(92vw,520px);padding:10px 14px;border-radius:12px;font-size:.86rem;line-height:1.7;" +
      "box-shadow:0 8px 24px rgba(0,0,0,.18);display:none;text-align:center}" +
      "#rqOff.on{display:block}" +
      "#rqOff.off{background:#7a1f1f;color:#fff}" +
      "#rqOff.back{background:#1f5d3a;color:#fff}" +
      "@media print{#rqOff{display:none!important}}";
    document.head.appendChild(st);
    var b = document.createElement("div");
    b.id = "rqOff";
    b.setAttribute("role", "status");
    b.setAttribute("aria-live", "polite");
    document.body.appendChild(b);
    var timer = null;
    var showing = false;
    function paint(isOff) {
      clearTimeout(timer);
      if (isOff) {
        showing = true;
        b.className = "on off";
        b.textContent = t(
          "مفيش اتصال بالإنترنت. التذاكر المحفوظة على جهازك زي ما هي، وأي إرسال هيستنى لما الاتصال يرجع.",
          "You are offline. Your saved tickets stay on this device, and sending waits until you reconnect."
        );
      } else if (showing) {
        showing = false;
        b.className = "on back";
        b.textContent = t("رجع الاتصال.", "Back online.");
        timer = setTimeout(function () { b.className = ""; b.textContent = ""; }, 2500);
      }
    }
    // The browser's own onLine flag can be wrong (VPNs, some proxies), so probe
    // before telling anyone they are offline. Only a failed probe shows the bar.
    function reachable(next) {
      var done = false;
      var finish = function (ok) { if (!done) { done = true; next(ok); } };
      setTimeout(function () { finish(true); }, 4000);
      try {
        fetch(location.href, { method: "HEAD", cache: "no-store" })
          .then(function (r) { finish(!!r); })
          .catch(function () { finish(false); });
      } catch (e) { finish(false); }
    }
    function check(force) {
      if (navigator.onLine === false || force) reachable(function (ok) { paint(!ok); });
      else paint(false);
    }
    window.addEventListener("offline", function () { check(true); });
    window.addEventListener("online", function () { check(true); });
    if (navigator.onLine === false) check(true);
  }

  /* ------------------------------------------------- phone hint ---- */
  function phoneHint() {
    var el = document.getElementById("f-phone");
    if (!el || el.getAttribute("data-rqph") === "1") return;
    el.setAttribute("data-rqph", "1");
    var hint = document.createElement("div");
    hint.className = "hint";
    hint.id = "rqPhoneHint";
    hint.setAttribute("aria-live", "polite");
    hint.hidden = true;
    el.parentNode.appendChild(hint);
    var ok = function (v) { return /^(?:\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, "")); };
    var upd = function () {
      var v = (el.value || "").trim();
      if (!v || ok(v)) { hint.hidden = true; hint.textContent = ""; return; }
      hint.hidden = false;
      hint.textContent = t(
        "الرقم المصري ١١ رقم ويبدأ بـ 01 (أو +20).",
        "An Egyptian mobile is 11 digits and starts with 01 (or +20)."
      );
    };
    el.addEventListener("input", upd);
    el.addEventListener("blur", upd);
    upd();
  }

  /* ------------------------------------------------- order id hint --- */
  function orderHint() {
    var el = document.getElementById("f-order");
    if (!el || el.getAttribute("data-rqor") === "1") return;
    el.setAttribute("data-rqor", "1");
    var hint = document.createElement("div");
    hint.className = "hint";
    hint.id = "rqOrderHint";
    hint.setAttribute("aria-live", "polite");
    hint.hidden = true;
    el.parentNode.appendChild(hint);

    var arDigits = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
    var toLatin = function (v) {
      var out = "";
      for (var i = 0; i < v.length; i++) {
        var c = v.charAt(i);
        var k = arDigits.indexOf(c);
        out += k > -1 ? String(k % 10) : c;
      }
      return out;
    };
    var clean = function (v) {
      return toLatin(String(v || "")).replace(/\s+/g, "").toUpperCase();
    };
    var ok = function (v) { return /^RQ-\d{6}-[A-Z0-9]{2,12}$/.test(v); };

    var tidy = function () {
      var raw = el.value || "";
      var c = clean(raw);
      if (c && c !== raw) el.value = c;
    };
    var upd = function () {
      var v = clean(el.value);
      if (!v || ok(v)) { hint.hidden = true; hint.textContent = ""; return; }
      hint.hidden = false;
      hint.textContent = t(
        "رقم الطلب شكله RQ-YYMMDD-XXXXXX، وهو موجود في رسالة التأكيد وفي صفحة «حسابي».",
        "An order number looks like RQ-YYMMDD-XXXXXX, from the confirmation message or your account page."
      );
    };
    el.addEventListener("blur", function () { tidy(); upd(); });
    el.addEventListener("input", upd);
    upd();
  }

  /* ------------------------------------------------ report a site problem --- */
  function siteReport() {
    var ta = document.getElementById("f-msg");
    if (!ta || document.getElementById("rqRep")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "rqRep";
    b.style.cssText = "margin-top:8px;font-size:14px;padding:8px 14px;border-radius:10px;border:1px solid var(--rq-line);background:transparent;color:inherit;cursor:pointer";
    b.textContent = t("فيه مشكلة في الموقع؟ املأ التفاصيل", "Something wrong with the site? Fill in the details");
    b.addEventListener("click", function () {
      var tpl = t("مشكلة في الموقع:\n", "Site problem:\n") +
        t("الصفحة: ", "Page: ") + location.href + "\n" +
        t("المتصفح: ", "Browser: ") + navigator.userAgent + "\n" +
        t("الوصف: ", "What happened: ");
      if (!ta.value.trim()) ta.value = tpl;
      else ta.value = ta.value.replace(/\s+$/, "") + "\n\n" + tpl;
      ta.focus();
      try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
      b.textContent = t("اتضاف — كمّل الوصف فوق", "Added — finish the description above");
    });
    ta.parentNode.insertBefore(b, ta.nextSibling);
  }

  /* ------------------------------------------------ help answers ---- */
  var QA = [
    ["التوصيل بكام؟", "التكلفة بتظهرلك قبل ما تأكد الطلب، حسب المحافظة والمركز والقرية. فيه مناطق توصيلها مجاني وده بيبان في نفس الخطوة.",
     "How much is delivery?", "The cost shows before you confirm the order, based on governorate, markaz and village. Some areas have free delivery and that shows in the same step."],
    ["أقدر أرجّع المنتج؟", "الاسترجاع خلال ١٤ يوم من الاستلام، والضمان ٣٠ يوم على عيوب الصناعة. التفاصيل الكاملة في صفحة الاسترجاع.",
     "Can I return a product?", "Returns within 14 days of delivery, and a 30-day warranty on manufacturing defects. Full details are on the returns page."],
    ["أدفع إزاي؟", "كاش عند التوصيل، أو تحويل على فودافون كاش أو إنستاباي. لو حوّلت، ارفع صورة الإيصال وبنراجعها قبل التجهيز.",
     "How do I pay?", "Cash on delivery, or a transfer to Vodafone Cash or InstaPay. If you transfer, upload the receipt and we review it before preparing the order."],
    ["أتابع طلبي إزاي؟", "رقم الطلب بيبدأ بـ RQ-، وتلاقيه في رسالة التأكيد وفي صفحة «طلباتي» في المتجر، وتقدر تتابع حالته من هناك.",
     "How do I track my order?", "The order number starts with RQ-. You'll find it in the confirmation message and in My Orders in the store, and you can follow its status there."],
    ["ألغي الطلب إزاي؟", "طول ما الطلب ما خرجش للتوصيل، تقدر تلغيه من «طلباتي». لو خرج خلاص، افتح تذكرة واكتب رقم الطلب.",
     "How do I cancel an order?", "As long as the order hasn't gone out for delivery you can cancel it from My Orders. If it's already out, open a ticket with the order number."],
    ["اتأخر عليّ الطلب، أعمل إيه؟", "افتح تذكرة واكتب رقم الطلب، واختار واتساب لو محتاج رد أسرع، وهنرجعلك من نفس القناة اللي تختارها.",
     "My order is late, what do I do?", "Open a ticket with the order number, pick WhatsApp if you need a faster reply, and we'll get back to you on the channel you choose."]
  ];
  function qaText(pair) {
    return isAr() ? [pair[0], pair[1]] : [pair[2], pair[3]];
  }
  var QA_PAGES = [
    [["طلب", "تتبع", "تتبّع", "شحن", "توصيل", "order", "track", "ship", "deliver"], "track.html", "تتبّع الطلب", "Order tracking"],
    [["استرجاع", "ارجاع", "إرجاع", "ضمان", "return", "warranty", "refund"], "returns.html", "الاسترجاع والضمان", "Returns and warranty"],
    [["شاحن", "واط", "كابل", "منفذ", "charger", "watt", "cable"], "charger.html", "اختيار الشاحن", "Choosing a charger"],
    [["usb", "hdmi", "displayport", "mah", "hub", "dock"], "glossary.html", "قاموس المصطلحات", "Glossary"],
    [["شراء", "اختار", "مقارنة", "دليل", "guide", "buy", "choose", "compare"], "guide.html", "دليل الشراء", "Buying guide"]
  ];
  function qaPage(q) {
    var s = String(q || "").toLowerCase();
    if (!s) return null;
    for (var i = 0; i < QA_PAGES.length; i++) {
      var keys = QA_PAGES[i][0];
      for (var j = 0; j < keys.length; j++) {
        if (s.indexOf(keys[j]) > -1) return QA_PAGES[i];
      }
    }
    return null;
  }
  function helpQA() {
    if (document.getElementById("rqHelpQA")) return;
    var anchor = document.getElementById("ticket");
    if (!anchor || !anchor.parentNode) return;
    var sec = document.createElement("section");
    sec.className = "rq-section";
    sec.id = "rqHelpQA";
    var wrap = document.createElement("div");
    wrap.className = "rq-wrap";
    var h = document.createElement("h2");
    h.textContent = t("إجابات سريعة", "Quick answers");
    var lead = document.createElement("p");
    lead.className = "rq-muted";
    lead.style.fontSize = "var(--rq-fs-sm)";
    lead.textContent = t("لو إجابتك هنا، مش محتاج تفتح تذكرة.", "If your answer is here, you don't need a ticket.");
    var box = document.createElement("div");
    box.className = "rq-card";
    var inp = document.createElement("input");
    inp.type = "search";
    inp.id = "rqHelpQ";
    inp.setAttribute("aria-label", t("دوّر في الإجابات", "Search the answers"));
    inp.placeholder = t("دوّر: توصيل، استرجاع، دفع…", "Search: delivery, returns, payment…");
    inp.style.cssText = "width:100%;margin-bottom:10px";
    var list = document.createElement("div");
    list.id = "rqHelpList";
    var items = [];
    QA.forEach(function (pair) {
      var tx = qaText(pair);
      var d = document.createElement("details");
      d.style.cssText = "border-top:1px solid var(--rq-line);padding:10px 0";
      var sum = document.createElement("summary");
      sum.textContent = tx[0];
      sum.style.cssText = "cursor:pointer;font-weight:600;font-size:var(--rq-fs-sm)";
      var p = document.createElement("p");
      p.textContent = tx[1];
      p.style.cssText = "margin:8px 0 0;line-height:1.9;color:var(--rq-muted)";
      d.appendChild(sum);
      d.appendChild(p);
      list.appendChild(d);
      items.push({ el: d, sum: sum, p: p, pair: pair, hay: (tx[0] + " " + tx[1]) });
    });
    var none = document.createElement("div");
    none.className = "rq-muted";
    none.style.cssText = "padding:10px 0;display:none";
    var noneMsg = document.createElement("div");
    noneMsg.textContent = t("مفيش إجابة مطابقة. افتح تذكرة تحت وهنرد عليك.", "No matching answer. Open a ticket below.");
    var sug = document.createElement("a");
    sug.className = "rq-qasug";
    sug.style.cssText = "display:none;margin-top:8px;font-weight:600";
    none.appendChild(noneMsg);
    none.appendChild(sug);
    inp.addEventListener("input", function () {
      var v = (inp.value || "").trim().toLowerCase();
      var shown = 0;
      items.forEach(function (it) {
        var hay = (it.pair[0] + " " + it.pair[1] + " " + it.pair[2] + " " + it.pair[3]).toLowerCase();
        var ok = !v || hay.indexOf(v) > -1;
        it.el.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      none.style.display = shown ? "none" : "block";
      var pg = shown ? null : qaPage(v);
      if (pg) {
        sug.href = "/" + pg[1];
        sug.textContent = t("اقرأ: " + pg[2], "Read: " + pg[3]);
        sug.style.display = "inline-block";
      } else {
        sug.style.display = "none";
        sug.removeAttribute("href");
      }
    });
    box.appendChild(inp);
    box.appendChild(list);
    box.appendChild(none);
    wrap.appendChild(h);
    wrap.appendChild(lead);
    wrap.appendChild(box);
    sec.appendChild(wrap);
    anchor.parentNode.insertBefore(sec, anchor);
  }

  function repaintQA() {
    var sec = document.getElementById("rqHelpQA");
    if (!sec) return;
    var h = sec.querySelector("h2");
    if (h) h.textContent = t("إجابات سريعة", "Quick answers");
    var lead = sec.querySelector("p.rq-muted");
    if (lead) lead.textContent = t("لو إجابتك هنا، مش محتاج تفتح تذكرة.", "If your answer is here, you don't need a ticket.");
    var inp = document.getElementById("rqHelpQ");
    if (inp) {
      inp.placeholder = t("دوّر: توصيل، استرجاع، دفع…", "Search: delivery, returns, payment…");
      inp.setAttribute("aria-label", t("دوّر في الإجابات", "Search the answers"));
    }
    var list = document.getElementById("rqHelpList");
    if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll("details"), function (d, i) {
      var pair = QA[i];
      if (!pair) return;
      var tx = qaText(pair);
      var sum = d.querySelector("summary");
      var p = d.querySelector("p");
      if (sum) sum.textContent = tx[0];
      if (p) p.textContent = tx[1];
    });
    var rb = document.getElementById("rqRep");
    if (rb) rb.textContent = t("فيه مشكلة في الموقع؟ املأ التفاصيل", "Something wrong with the site? Fill in the details");
    var qin = document.getElementById("rqHelpQ");
    if (qin && qin.value) {
      var ev = document.createEvent("Event");
      ev.initEvent("input", true, true);
      qin.dispatchEvent(ev);
    }
  }

  /* ------------------------------------------------ help articles --- */
  var ART = [
    ["/track.html", "تتبّع طلبك", "Track your order", "رقم الطلب وحالاته وكل خطوة لحد التسليم.", "Order number, statuses and every step until delivery."],
    ["/guide.html", "دليل الشراء الأول", "First buying guide", "من أول ما تختار لحد ما يوصلك، والدفع والتوصيل خطوة بخطوة.", "From picking a product to delivery, payment and shipping step by step."],
    ["/glossary.html", "قاموس المصطلحات", "Glossary", "USB-C وPD والواط وmAh بأسلوب مبسّط.", "USB-C, PD, watts and mAh explained simply."],
    ["/charger.html", "اختيار الشاحن المناسب", "Choosing a charger", "الواط والمنفذ والكابل قبل ما تشتري شاحن.", "Watts, connector and cable before you buy a charger."],
    ["/original.html", "الشاحن الأصلي ولا مقلد", "Genuine or a copy", "سبع علامات تفرّق بين الأصلي والمقلد قبل ما يضر جهازك.", "Seven signs that tell a genuine charger from a copy."],
    ["/returns.html", "الاسترجاع والضمان", "Returns and warranty", "١٤ يوم استرجاع و٣٠ يوم ضمان على العيوب.", "14-day returns and a 30-day warranty on defects."],
    ["/terms.html", "الشروط والأحكام", "Terms", "شروط البيع والتوصيل والدفع كاملة.", "The full terms for buying, delivery and payment."]
  ];
  function helpLinks() {
    if (document.getElementById("rqArt")) return;
    var anchor = document.getElementById("ticket");
    if (!anchor || !anchor.parentNode) return;
    var sec = document.createElement("section");
    sec.className = "rq-section";
    sec.id = "rqArt";
    var wrap = document.createElement("div");
    wrap.className = "rq-wrap";
    var h = document.createElement("h2");
    h.textContent = t("مقالات تساعدك", "Helpful pages");
    var lead = document.createElement("p");
    lead.className = "rq-muted";
    lead.style.fontSize = "var(--rq-fs-sm)";
    lead.textContent = t("شرح مختصر لكل حاجة قبل ما تسأل.", "Short explanations before you ask.");
    var grid = document.createElement("div");
    grid.id = "rqArtList";
    grid.style.cssText = "display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))";
    ART.forEach(function (a) {
      var card = document.createElement("a");
      card.className = "rq-card";
      card.href = a[0];
      card.style.cssText = "display:block;text-decoration:none;color:inherit";
      var tt = document.createElement("b");
      tt.style.cssText = "display:block;margin-bottom:6px";
      tt.textContent = t(a[1], a[2]);
      var dd = document.createElement("div");
      dd.className = "rq-muted";
      dd.style.cssText = "font-size:var(--rq-fs-sm);line-height:1.8";
      dd.textContent = t(a[3], a[4]);
      card.appendChild(tt);
      card.appendChild(dd);
      grid.appendChild(card);
    });
    wrap.appendChild(h);
    wrap.appendChild(lead);
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    anchor.parentNode.insertBefore(sec, anchor);
  }

/* ------------------------------------------------------------- wiring ---- */
  var pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    setTimeout(function () {
      pending = false;
      try { title(); summary(); decorate(); quick(); draft(); suggest(); recap(); guard(); receiptHelp(); receiptRemind(); escalate(); escalateCards(); trackShare(); trackPrefill(); trackWatch(); watchReads(); phoneHint(); orderHint(); siteReport(); repaintQA(); } catch (e) {}
    }, 150);
  }

  function run() {
    title();
    summary();
    decorate();
    quick();
    draft();
    suggest();
    recap();
    guard();
    receiptHelp();
    receiptRemind();
    escalate(); escalateCards(); trackShare(); trackPrefill(); trackWatch();
    try { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {}); } catch (e) {}
    watchReads();
    phoneHint();
    orderHint();
    siteReport();
    helpQA();
    helpLinks();
    offline();
    try {
      new MutationObserver(title).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
    var rec = document.getElementById("receipt");
    if (rec) {
      try { new MutationObserver(refresh).observe(rec, { childList: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
    }
    var grid = document.getElementById("myTickets");
    if (grid) {
      try { new MutationObserver(refresh).observe(grid, { childList: true }); } catch (e) {}
    }
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#langBtn") : null;
      if (b) setTimeout(refresh, 80);
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
