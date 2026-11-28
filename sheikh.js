/* صفحة الشيخ: تسجيل الجلسات */
(function () {
  "use strict";
  const T = window.T3, { nf, esc } = T;
  const $ = s => document.querySelector(s);
  const cfg = window.TASMEE3_CONFIG || {};
  let TOKEN = null, DATA = null, ST = null, type = "new";
  const errs = { hifz: 0, tajweed: 0, tanbih: 0 };

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600); }

  // ===== البوابة =====
  // GitHub Pages بيخزّن الملفات لحوالي 10 دقائق، فبنقرأ الإعدادات الأحدث من المستودع مباشرة
  async function freshConfig() {
    try {
      const f = await T.ghGetFile("config.js");
      if (f) { const m = f.text.match(/=\s*(\{[\s\S]*\})\s*;?\s*$/); if (m) { const c = JSON.parse(m[1]); if (c.encToken) Object.assign(cfg, c); } }
    } catch (e) { console.warn(e); }
  }
  (async () => {
    $("#unlock").disabled = true;
    await freshConfig();
    $("#unlock").disabled = false;
    if (!cfg.encToken) {
      $("#gateBody").innerHTML = `<div class="notice">صفحة الشيخ لسا مش مجهزة. افتح <a href="setup.html">صفحة التجهيز</a> مرة وحدة عشان تحط الرمز السري.</div>`;
      return;
    }
    const saved = sessionStorage.getItem("t3_tok");
    if (saved) { TOKEN = saved; enter(); }
  })();
  async function unlock() {
    const pin = $("#pin").value.trim(); if (!pin) return;
    $("#unlock").disabled = true; $("#unlock").textContent = "جاري التحقق…"; $("#gateErr").textContent = "";
    try { TOKEN = await T.decryptToken(cfg.encToken, pin); sessionStorage.setItem("t3_tok", TOKEN); enter(); }
    catch (e) { $("#gateErr").textContent = "الرمز غلط، جرّب مرة ثانية."; }
    finally { $("#unlock").disabled = false; $("#unlock").textContent = "دخول"; }
  }
  $("#unlock") && ($("#unlock").onclick = unlock);
  $("#pin") && $("#pin").addEventListener("keydown", e => { if (e.key === "Enter") unlock(); });
  $("#lock").onclick = () => { sessionStorage.removeItem("t3_tok"); location.reload(); };

  async function enter() {
    $("#gate").classList.add("hidden"); $("#main").classList.remove("hidden");
    await refresh();
    initForm();
  }
  async function refresh() {
    const f = await T.ghGetFile("data.json", TOKEN).catch(() => null);
    DATA = f ? JSON.parse(f.text) : (await T.loadData()).data;
    DATA.sessions = DATA.sessions || []; DATA.baseline = DATA.baseline || []; DATA.goal = DATA.goal || {};
    ST = T.computeStats(DATA);
    $("#who").textContent = "الطالب: " + (DATA.student || "—") + " · " + nf(ST.memorizedCount) + " صفحة محفوظة";
    renderLog(); renderSettings(); renderQuick();
  }

  // ===== التبويبات =====
  document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
    document.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("on", x === b));
    ["rec", "log", "set"].forEach(t => $("#tab-" + t).classList.toggle("hidden", t !== b.dataset.tab));
  });

  // ===== النموذج =====
  function initForm() {
    $("#date").value = T.todayStr();
    const sp = $("#surahPick");
    if (sp.options.length < 2) T.SURAH_NAMES.forEach((n, i) => sp.insertAdjacentHTML("beforeend", `<option value="${i}">${nf(i + 1)}. ${n} (ص${nf(T.SURAH_START[i])})</option>`));
    sp.onchange = () => { if (sp.value === "") return; const p = T.SURAH_START[+sp.value]; $("#from").value = p; if (!$("#to").value || +$("#to").value < p) $("#to").value = p; preview(); };
    ["from", "to"].forEach(id => $("#" + id).addEventListener("input", preview));
    document.querySelectorAll("#typeSeg button").forEach(b => b.onclick = () => {
      type = b.dataset.type; document.querySelectorAll("#typeSeg button").forEach(x => x.classList.toggle("on", x === b)); renderQuick(); preview();
    });
    const m = $("#mastery"); m.oninput = () => setMastery(+m.value);
    $("#mQuick").innerHTML = [100, 95, 90, 85, 80, 70, 60].map(v => `<button data-m="${v}">${nf(v)}%</button>`).join("");
    $("#mQuick").onclick = e => { const b = e.target.closest("button"); if (b) setMastery(+b.dataset.m); };
    setMastery(90);
    document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const k = b.dataset.c; errs[k] = Math.max(0, errs[k] + +b.dataset.d); $("#c-" + k).textContent = errs[k]; });
    $("#save").onclick = save;
    // تعبئة من الواجب السابق
    const h = DATA.homework;
    if (h && h.from && h.to && type === "new") { $("#from").value = h.from; $("#to").value = h.to; }
    preview();
  }
  function setMastery(v) { $("#mastery").value = v; $("#mVal").textContent = nf(v); $("#mWord").textContent = T.masteryWord(v); document.querySelectorAll("#mQuick button").forEach(b => b.classList.toggle("on", +b.dataset.m === v)); }

  function nextUnmemorized(after) { for (let p = after + 1; p <= 604; p++) if (!ST.pageInfo[p].memorized) return p; for (let p = 1; p <= 604; p++) if (!ST.pageInfo[p].memorized) return p; return null; }
  function lastNewTo() { const n = ST.newSessions; return n.length ? n[n.length - 1].to : null; }

  function renderQuick() {
    if (!ST) return;
    const q = [];
    const h = DATA.homework;
    if (h && h.from && h.to) q.push({ l: "الواجب: ص" + nf(h.from) + "–" + nf(h.to), f: h.from, t: h.to });
    if (type === "new") {
      const start = nextUnmemorized(lastNewTo() || 0);
      if (start) [2, 4, 6].forEach(n => q.push({ l: "التالي " + nf(n) + " صفحات", f: start, t: Math.min(604, start + n - 1) }));
    } else {
      ST.juzPriority.slice(0, 3).forEach(p => { const [a, b] = T.juzRange(p.juz); q.push({ l: "الجزء " + nf(p.juz), f: a, t: b }); });
    }
    $("#rangeQuick").innerHTML = q.map((x, i) => `<button data-i="${i}">${x.l}</button>`).join("");
    $("#rangeQuick").onclick = e => { const b = e.target.closest("button"); if (!b) return; const x = q[+b.dataset.i]; $("#from").value = x.f; $("#to").value = x.t; preview(); };
  }

  function getRange() { const f = parseInt($("#from").value, 10), t = parseInt($("#to").value || $("#from").value, 10); if (!(f >= 1 && f <= 604 && t >= f && t <= 604)) return null; return [f, t]; }
  function preview() {
    const r = getRange();
    if (!r) { $("#rangePrev").innerHTML = $("#from").value ? '<span style="color:var(--warn)">الصفحات لازم تكون بين 1 و604، و"إلى" أكبر أو تساوي "من".</span>' : "حدد الصفحات"; renderHwQuick(); return; }
    const [f, t] = r, n = t - f + 1;
    let already = 0; for (let p = f; p <= t; p++) if (ST.pageInfo[p].memorized) already++;
    let warn = "";
    if (type === "new" && already) warn = `<br><span style="color:var(--warn)">تنبيه: ${nf(already)} من هاي الصفحات محفوظة أصلاً (رح تنحسب تقييم جديد إلها).</span>`;
    if (type === "review" && already < n) warn = `<br><span style="color:var(--warn)">تنبيه: ${nf(n - already)} صفحة من هاي لسا مش محفوظة.</span>`;
    $("#rangePrev").innerHTML = `<b>${nf(n)} ${n > 2 && n < 11 ? "صفحات" : "صفحة"}</b> · ${esc(T.rangeLabel(f, t))} · الجزء ${nf(T.juzOfPage(f))}${T.juzOfPage(t) !== T.juzOfPage(f) ? "–" + nf(T.juzOfPage(t)) : ""}${warn}`;
    renderHwQuick();
  }
  function renderHwQuick() {
    const r = getRange(); const base = r ? r[1] : (lastNewTo() || 0);
    const start = nextUnmemorized(type === "new" ? base : (lastNewTo() || 0));
    const opts = [];
    if (start) [2, 3, 4, 5].forEach(n => opts.push({ n, f: start, t: Math.min(604, start + n - 1) }));
    $("#hwQuick").innerHTML = opts.map((o, i) => `<button data-i="${i}">${nf(o.n)} صفحات جديدة</button>`).join("") + `<button data-i="none">بدون واجب</button>`;
    $("#hwQuick").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll("#hwQuick button").forEach(x => x.classList.toggle("on", x === b));
      if (b.dataset.i === "none") { $("#hwFrom").value = ""; $("#hwTo").value = ""; $("#hwText").value = ""; $("#hwDue").value = ""; return; }
      const o = opts[+b.dataset.i];
      $("#hwFrom").value = o.f; $("#hwTo").value = o.t;
      $("#hwText").value = `حفظ ${nf(o.n)} صفحات (ص${nf(o.f)}–${nf(o.t)}) من ${T.rangeLabel(o.f, o.t)}`;
      if (!$("#hwDue").value) $("#hwDue").value = T.fromDayNum(T.dayNum($("#date").value || T.todayStr()) + 1);
    };
  }

  async function save() {
    const r = getRange(); if (!r) { toast("حدد الصفحات صح أول"); return; }
    const date = $("#date").value || T.todayStr();
    const session = { id: T.uid(), date, type, from: r[0], to: r[1], mastery: +$("#mastery").value, errors: { ...errs }, createdAt: new Date().toISOString() };
    const hwText = $("#hwText").value.trim(), hf = parseInt($("#hwFrom").value, 10), ht = parseInt($("#hwTo").value, 10);
    const hw = hwText || (hf && ht) ? { text: hwText || `حفظ ص${hf}–${ht}`, from: hf || null, to: ht || null, due: $("#hwDue").value || null, setOn: date } : null;
    const btn = $("#save"); btn.disabled = true; btn.textContent = "جاري الحفظ…";
    try {
      DATA = await T.mutateData(TOKEN, d => { d.sessions.push(session); if (hw) d.homework = hw; else if (d.homework && d.homework.from && d.homework.from >= session.from && d.homework.to <= session.to) d.homework = null; },
        `تسميع ${type === "new" ? "حفظ" : "مراجعة"}: ص${session.from}-${session.to} (${session.mastery}%)`);
      ST = T.computeStats(DATA);
      toast("تم الحفظ ✓ " + (type === "new" ? "صار المحفوظ " + nf(ST.memorizedCount) + " صفحة" : ""));
      // تصفير
      Object.keys(errs).forEach(k => { errs[k] = 0; $("#c-" + k).textContent = 0; });
      ["from", "to", "hwFrom", "hwTo", "hwText", "hwDue"].forEach(id => $("#" + id).value = "");
      $("#surahPick").value = ""; setMastery(90);
      renderLog(); renderQuick(); preview();
      $("#who").textContent = "الطالب: " + (DATA.student || "—") + " · " + nf(ST.memorizedCount) + " صفحة محفوظة";
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast(e.status === 401 || e.status === 403 ? "التوكن منتهي أو ما إله صلاحية. جهّز الرمز من جديد." : "ما انحفظت: " + e.message);
    } finally { btn.disabled = false; btn.textContent = "حفظ الجلسة"; }
  }

  // ===== السجل =====
  function renderLog() {
    const list = [...DATA.sessions].sort((a, b) => (b.date + (b.createdAt || "")).localeCompare(a.date + (a.createdAt || "")));
    $("#logList").innerHTML = list.map(s => {
      const e = s.errors || {};
      return `<div class="log-item"><div class="when"><b>${nf(+s.date.slice(8))}</b>${T.fmtShort(s.date)}</div>
        <div class="what"><span class="badge ${s.type === "review" ? "rev" : ""}">${s.type === "review" ? "مراجعة" : "حفظ"}</span> <b>ص${nf(s.from)}–${nf(s.to)}</b> · ${nf(s.mastery)}%
        <div>${esc(T.rangeLabel(s.from, s.to))} · حفظ ${nf(e.hifz || 0)} · تجويد ${nf(e.tajweed || 0)} · تنبيه ${nf(e.tanbih || 0)}</div></div>
        <button class="btn danger" data-del="${s.id}">حذف</button></div>`;
    }).join("") || '<div class="empty">ما في جلسات بعد.</div>';
    $("#logList").onclick = async e => {
      const b = e.target.closest("[data-del]"); if (!b) return;
      if (!confirm("متأكد بدك تحذف هاي الجلسة؟ ما بترجع.")) return;
      b.disabled = true;
      try { DATA = await T.mutateData(TOKEN, d => { d.sessions = d.sessions.filter(s => s.id !== b.dataset.del); }, "حذف جلسة"); ST = T.computeStats(DATA); renderLog(); renderQuick(); toast("انحذفت"); }
      catch (err) { toast("ما انحذفت: " + err.message); b.disabled = false; }
    };
  }

  // ===== الإعدادات =====
  let baseDraft = [];
  function renderSettings() {
    $("#sName").value = DATA.student || "";
    $("#gStart").value = DATA.goal.start || ""; $("#gEnd").value = DATA.goal.end || "";
    baseDraft = DATA.baseline.map(b => ({ ...b })); drawBase(); goalPreview();
  }
  // أزرار سريعة لمدة الخطة + معاينة
  const addMonths = (s, m) => { const [y, mo, d] = s.split("-").map(Number); const dt = new Date(Date.UTC(y, mo - 1 + m, d)); return dt.toISOString().slice(0, 10); };
  $("#gQuick").innerHTML = [[1, "شهر"], [2, "شهرين"], [3, "3 شهور"], [6, "6 شهور"], [12, "سنة"]].map(([m, l]) => `<button data-gm="${m}">${l}</button>`).join("") + `<button data-gm="0">بدون هدف</button>`;
  $("#gQuick").onclick = e => {
    const b = e.target.closest("[data-gm]"); if (!b) return;
    const m = +b.dataset.gm;
    if (!m) { $("#gStart").value = ""; $("#gEnd").value = ""; }
    else { if (!$("#gStart").value) $("#gStart").value = T.todayStr(); $("#gEnd").value = addMonths($("#gStart").value, m); }
    goalPreview();
  };
  ["gStart", "gEnd"].forEach(id => $("#" + id).addEventListener("input", goalPreview));
  function goalPreview() {
    const s = $("#gStart").value, e = $("#gEnd").value, el = $("#gPrev");
    if (!s && !e) { el.textContent = "ما في هدف محدد."; return; }
    if (!s || !e) { el.textContent = "حدد التاريخين."; return; }
    const days = T.dayNum(e) - T.dayNum(s);
    if (days <= 0) { el.innerHTML = '<span style="color:var(--warn)">موعد الختمة لازم يكون بعد بداية الخطة.</span>'; return; }
    const left = Math.max(1, T.dayNum(e) - T.dayNum(T.todayStr()));
    const rem = ST ? ST.remaining : 0;
    el.innerHTML = `مدة الخطة <b>${nf(days)} يوم</b> · الباقي ${nf(rem)} صفحة يعني <b>${nf(rem / left, 1)} صفحة باليوم</b> من اليوم (≈ ${nf(rem / left * 7)} بالأسبوع)`;
  }
  function drawBase() {
    $("#baseList").innerHTML = baseDraft.map((b, i) => `<div class="base-row">
      <input class="inp" type="number" min="1" max="604" value="${b.from}" data-bi="${i}" data-k="from" placeholder="من">
      <input class="inp" type="number" min="1" max="604" value="${b.to}" data-bi="${i}" data-k="to" placeholder="إلى">
      <button class="btn danger" data-rm="${i}">×</button></div>
      <div class="tiny" style="margin:-4px 0 10px">${b.from && b.to && b.to >= b.from ? esc(T.rangeLabel(b.from, b.to)) + " · " + nf(b.to - b.from + 1) + " صفحة" : ""}</div>`).join("") || '<div class="tiny" style="margin-bottom:10px">ما في.</div>';
    $("#baseList").oninput = e => { const x = e.target.closest("[data-bi]"); if (x) baseDraft[+x.dataset.bi][x.dataset.k] = parseInt(x.value, 10) || ""; };
    $("#baseList").onchange = drawBase;
    $("#baseList").onclick = e => { const x = e.target.closest("[data-rm]"); if (x) { baseDraft.splice(+x.dataset.rm, 1); drawBase(); } };
  }
  $("#addBase").onclick = () => { baseDraft.push({ from: "", to: "" }); drawBase(); };
  $("#saveSet").onclick = async () => {
    const clean = baseDraft.filter(b => b.from >= 1 && b.to <= 604 && b.to >= b.from).map(b => ({ from: b.from, to: b.to, label: T.rangeLabel(b.from, b.to) }));
    const gs = $("#gStart").value || null, ge = $("#gEnd").value || null;
    if ((gs && !ge) || (!gs && ge)) { toast("حدد بداية الخطة وموعد الختمة، أو اتركهم فاضيين"); return; }
    if (gs && ge && T.dayNum(ge) <= T.dayNum(gs)) { toast("موعد الختمة لازم يكون بعد البداية"); return; }
    const btn = $("#saveSet"); btn.disabled = true;
    try {
      DATA = await T.mutateData(TOKEN, d => { d.student = $("#sName").value.trim() || d.student; d.goal = { start: gs, end: ge }; d.baseline = clean; }, "تعديل الإعدادات");
      ST = T.computeStats(DATA); renderSettings(); renderQuick(); toast("انحفظت الإعدادات ✓");
    } catch (e) { toast("ما انحفظت: " + e.message); } finally { btn.disabled = false; }
  };
})();
