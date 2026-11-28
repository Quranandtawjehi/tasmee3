/* صفحة العرض الخاصة بالطالب */
(function () {
  "use strict";
  const T = window.T3, { nf, esc } = T;
  const $ = s => document.querySelector(s);
  let DATA = null, ST = null, selPage = null, weekMode = "new";

  async function load() {
    const btn = $("#refresh"); btn.classList.add("spin");
    try {
      const r = await T.loadData();
      DATA = r.data; ST = T.computeStats(DATA);
      $("#notice").innerHTML = r.source === "github" ? "" :
        r.source === "cache" ? '<div class="notice">ما في اتصال بالإنترنت، هاي آخر نسخة محفوظة على جهازك.</div>'
        : (T.repoInfo().owner ? '<div class="notice">ما قدرت أوصل لبيانات GitHub، بعرض النسخة المحلية.</div>' : "");
      render();
      $("#updated").textContent = DATA.updatedAt ? "آخر تسجيل " + relTime(DATA.updatedAt) : "تحديث";
    } catch (e) {
      $("#app").innerHTML = '<div class="notice">صار خطأ بالتحميل: ' + esc(e.message) + "</div>";
    } finally { btn.classList.remove("spin"); }
  }
  function relTime(iso) {
    const diff = (Date.now() - new Date(iso).getTime()) / 6e4;
    if (diff < 2) return "هلّق"; if (diff < 60) return "قبل " + nf(diff) + " د";
    if (diff < 1440) return "قبل " + nf(diff / 60) + " س"; return "قبل " + nf(diff / 1440) + " يوم";
  }

  function render() {
    if (DATA.student) $("#studentName").textContent = DATA.student;
    $("#app").innerHTML = hero() + tiles() + homework() + projection() + mapCard() + chartsCard() + reviewCard() + logCard();
    drawRing(); bindMap(); drawWeeks(); drawMastery();
    document.querySelectorAll("[data-wk]").forEach(b => b.onclick = () => { weekMode = b.dataset.wk; document.querySelectorAll("[data-wk]").forEach(x => x.classList.toggle("on", x === b)); drawWeeks(); });
  }

  // ===== البطاقة الرئيسية =====
  function hero() {
    const juzDone = (ST.memorizedCount / 20.13);
    return `<section class="card hero">
      <div class="ring" id="ring"></div>
      <div class="hero-text">
        <div class="big">حافظ <em>${nf(ST.memorizedCount)}</em> من ${nf(T.TOTAL_PAGES)} صفحة</div>
        <p>${ST.remaining ? "باقي " + nf(ST.remaining) + " صفحة للختمة" : "ما شاء الله، تمّت الختمة"}</p>
        <div class="chips">
          <span class="chip">≈ ${nf(juzDone, 1)} جزء</span>
          ${ST.streak ? `<span class="chip">${nf(ST.streak)} يوم تسميع ورا بعض</span>` : ""}
          ${ST.newTotal ? `<span class="chip">+${nf(ST.newTotal)} صفحة جديدة</span>` : ""}
        </div>
      </div>
    </section>`;
  }
  function drawRing() {
    const r = 56, c = 2 * Math.PI * r, p = ST.pct / 100;
    $("#ring").innerHTML = `<svg width="132" height="132" viewBox="0 0 132 132">
      <circle cx="66" cy="66" r="${r}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="12"/>
      <circle cx="66" cy="66" r="${r}" fill="none" stroke="#e9cf8e" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${c * p} ${c}" style="transition:stroke-dasharray .8s"/></svg>
      <div class="val"><div><b>${nf(ST.pct, 1)}%</b><span>نسبة الإنجاز</span></div></div>`;
  }

  function tiles() {
    const m = ST.masteryAll;
    return `<section class="tiles">
      <div class="tile"><div class="k">باقي للختمة</div><div class="v">${nf(ST.remaining)}<small>صفحة</small></div><div class="d">${nf(100 - ST.pct, 1)}% من المصحف</div></div>
      <div class="tile"><div class="k">آخر 7 أيام</div><div class="v">${nf(ST.week)}<small>صفحة</small></div><div class="d">${nf(ST.rates.weekly, 1)} صفحة باليوم</div></div>
      <div class="tile"><div class="k">آخر 30 يوم</div><div class="v">${nf(ST.month)}<small>صفحة</small></div><div class="d">${nf(ST.rates.monthly, 1)} صفحة باليوم</div></div>
      <div class="tile"><div class="k">معدل الإتقان</div><div class="v">${m == null ? "—" : nf(m) + "<small>%</small>"}</div><div class="d">${T.masteryWord(m)}${ST.errPerPage != null ? " · " + nf(ST.errPerPage, 1) + " خطأ/صفحة" : ""}</div></div>
    </section>`;
  }

  function homework() {
    const h = DATA.homework;
    if (!h || !h.text) return "";
    return `<section class="card homework">
      <h2>الواجب الجاي <span class="sub">من الشيخ</span></h2>
      <div class="hw-main">${esc(h.text)}</div>
      <div class="hw-meta">${h.from && h.to ? "صفحة " + nf(h.from) + " ← " + nf(h.to) + " · " + esc(T.rangeLabel(h.from, h.to)) + " · " : ""}${h.due ? "موعد التسميع: " + weekdayDate(h.due) : ""}</div>
    </section>`;
  }
  const weekdayDate = s => T.weekday(s) + " " + T.fmtDate(s);

  function projection() {
    const P = ST.projection, g = ST.goal;
    const row = (title, sub, pr) => {
      let right;
      if (!pr) right = `<b>—</b><span>ما في تسميع جديد بعد</span>`;
      else if (pr.done) right = `<b>تمّت</b><span>الحمد لله</span>`;
      else right = `<b>${T.fmtDate(pr.date, true)}</b><span>بعد ${nf(pr.days)} يوم تقريباً</span>`;
      return `<div class="proj-row"><div class="l"><b>${title}</b>${sub}</div><div class="r">${right}</div></div>`;
    };
    let goalHtml = "";
    if (g) {
      const pctNow = ST.memorizedCount / T.TOTAL_PAGES * 100, pctExp = g.expected / T.TOTAL_PAGES * 100;
      const ahead = g.diff >= 0;
      goalHtml = `<div style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;font-size:13.5px"><b>الهدف: الختمة بتاريخ ${T.fmtDate(g.end, true)}</b><span class="muted">باقي ${nf(g.daysLeft)} يوم</span></div>
        <div class="bar"><i style="width:${pctNow}%"></i><span class="exp" style="inset-inline-start:${pctExp}%"></span></div>
        <div class="tiny">الخط الذهبي = وين المفروض تكون حسب الخطة (${nf(g.expected)} صفحة)</div>
        <div class="status ${ahead ? "good" : "bad"}">
          ${ahead ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9.5"/></svg>'}
          <div>${ahead ? (g.diff > 0 ? `متقدم على الخطة بـ ${nf(g.diff)} صفحة.` : "ماشي على الخطة تماماً.") : `متأخر عن الخطة بـ ${nf(-g.diff)} صفحة.`}
          عشان تختم بالموعد لازم <b>${nf(g.perDay, 1)} صفحة باليوم</b> (≈ ${nf(g.perDay * 7)} بالأسبوع).</div>
        </div></div>`;
    }
    return `<section class="card"><h2>متى متوقع تختم؟ <span class="sub">حسب سرعتك</span></h2>
      <div class="proj">
        ${row("حسب سرعة الأسبوع", `${nf(ST.rates.weekly, 1)} صفحة/يوم`, P.weekly)}
        ${row("حسب سرعة الشهر", `${nf(ST.rates.monthly, 1)} صفحة/يوم`, P.monthly)}
      </div>${goalHtml || `<div class="tiny" style="margin-top:12px">ما في هدف ختمة محدد. الشيخ بيقدر يحدده من الإعدادات بصفحته.</div>`}</section>`;
  }

  // ===== خريطة الختمة =====
  function mapCard() {
    let rows = "";
    for (let j = 1; j <= 30; j++) {
      const [a, b] = T.juzRange(j);
      let cells = "";
      for (let p = a; p <= b; p++) {
        const pi = ST.pageInfo[p];
        let style = "", cls = "cell";
        if (pi.memorized) {
          const t = T.masteryTier(pi.mastery);
          if (t) style = `background:${T.TIER_COLORS[t]}`; else cls += " base";
        }
        cells += `<button class="${cls}" style="${style}" data-p="${p}" aria-label="صفحة ${p}"></button>`;
      }
      rows += `<div class="juz-row"><div class="jn">${nf(j)}</div><div class="cells">${cells}</div></div>`;
    }
    const lg = [1, 2, 3, 4].map(t => `<span><i style="background:${T.TIER_COLORS[t]}"></i>${T.TIER_LABELS[t]}</span>`).join("");
    return `<section class="card"><h2>خريطة الختمة <span class="sub">كل مربع صفحة · كل سطر جزء</span></h2>
      <div class="legend"><span><i style="background:var(--empty)"></i>لسا</span><span><i style="background:var(--base)"></i>محفوظ (بدون تقييم)</span>${lg}</div>
      <div class="map" id="map">${rows}</div>
      <div class="page-info" id="pageInfo"><span class="muted">اضغط على أي مربع عشان تشوف تفاصيل الصفحة.</span></div></section>`;
  }
  function bindMap() {
    $("#map").addEventListener("click", e => {
      const b = e.target.closest(".cell"); if (!b) return;
      document.querySelectorAll(".cell.sel").forEach(x => x.classList.remove("sel"));
      b.classList.add("sel"); selPage = +b.dataset.p;
      const pi = ST.pageInfo[selPage];
      let st = !pi.memorized ? "لسا ما انحفظت" : pi.mastery != null ? `الإتقان ${nf(pi.mastery)}% (${T.masteryWord(pi.mastery)})` : "محفوظة من قبل · لسا ما انقيّمت";
      $("#pageInfo").innerHTML = `<b>صفحة ${nf(selPage)}</b> · ${esc(T.surahLabel(selPage))} · الجزء ${nf(T.juzOfPage(selPage))}<br>
        <span class="muted">${st}${pi.last ? " · آخر تسميع " + T.fmtDate(pi.last) : ""}${pi.reviews ? " · راجعتها " + nf(pi.reviews) + " مرة" : ""}</span>`;
    });
  }

  // ===== الرسوم =====
  function chartsCard() {
    return `<section class="card"><h2>الصفحات بالأسبوع
        <span class="tabs-mini"><button data-wk="new" class="on">حفظ جديد</button><button data-wk="review">مراجعة</button></span></h2>
      <div class="chart" id="weeks"></div><div class="tiny" style="margin-top:6px">آخر 10 أسابيع</div></section>
      <section class="card"><h2>نسبة الإتقان بكل جلسة <span class="sub">آخر 20 جلسة</span></h2><div class="chart" id="mastery"></div></section>`;
  }
  function tipper(el) {
    let tip = el.querySelector(".tip"); if (!tip) { tip = document.createElement("div"); tip.className = "tip"; el.appendChild(tip); }
    return { show(html, x, y) { tip.innerHTML = html; tip.style.left = x + "px"; tip.style.top = y + "px"; tip.style.transform = "translate(-50%,-115%)"; tip.classList.add("on"); }, hide() { tip.classList.remove("on"); } };
  }
  function drawWeeks() {
    const el = $("#weeks"), W = 360, H = 180, padL = 4, padR = 26, padT = 10, padB = 22;
    const vals = ST.weeks.map(w => weekMode === "new" ? w.newPages : w.reviewPages);
    const max = Math.max(5, ...vals), step = niceStep(max), top = Math.ceil(max / step) * step;
    const iw = W - padL - padR, ih = H - padT - padB, bw = iw / vals.length, barW = Math.min(20, bw * 0.6);
    const color = weekMode === "new" ? "#1d7f4b" : "#a87b22";
    let g = "";
    for (let v = 0; v <= top; v += step) { const y = padT + ih - v / top * ih; g += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}"/><text class="axis" x="${W - padR + 6}" y="${y + 4}">${nf(v)}</text>`; }
    let bars = "", labels = "", hits = "";
    vals.forEach((v, i) => {
      const x = W - padR - (vals.length - i - 0.5) * bw; // الأحدث على اليمين
      const h = v / top * ih, y = padT + ih - h;
      if (v > 0) bars += `<path d="${roundTop(x - barW / 2, y, barW, h, 4)}" fill="${color}"/>`;
      if (i % 2 === 1 || i === vals.length - 1) labels += `<text class="axis" text-anchor="middle" x="${x}" y="${H - 6}">${T.fmtShort(ST.weeks[i].start)}</text>`;
      hits += `<rect x="${x - bw / 2}" y="${padT}" width="${bw}" height="${ih}" fill="transparent" data-i="${i}"/>`;
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="الصفحات بالأسبوع">${g}<line x1="${padL}" x2="${W - padR}" y1="${padT + ih}" y2="${padT + ih}" stroke="#cfc6b3"/>${bars}${labels}${hits}</svg>`;
    const tp = tipper(el), svg = el.querySelector("svg");
    svg.querySelectorAll("rect[data-i]").forEach(r => {
      const show = () => { const i = +r.dataset.i, w = ST.weeks[i], v = vals[i]; const bb = svg.getBoundingClientRect(), sc = bb.width / W;
        const x = (+r.getAttribute("x") + bw / 2) * sc, y = (padT + ih - v / top * ih) * sc;
        tp.show(`<b>${nf(v)} صفحة</b> · ${T.fmtShort(w.start)} – ${T.fmtShort(w.end)}`, x, y); };
      r.addEventListener("mouseenter", show); r.addEventListener("click", show); r.addEventListener("mouseleave", tp.hide);
    });
  }
  function roundTop(x, y, w, h, r) { r = Math.min(r, h, w / 2); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; }
  function niceStep(max) { const raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag; }

  function drawMastery() {
    const el = $("#mastery");
    const list = ST.sessions.filter(s => typeof s.mastery === "number").slice(-20);
    if (list.length < 2) { el.innerHTML = '<div class="empty">الرسم بيظهر بعد جلستين تسميع.</div>'; return; }
    const W = 360, H = 170, padL = 8, padR = 32, padT = 10, padB = 22, iw = W - padL - padR, ih = H - padT - padB;
    const minV = Math.max(0, Math.floor(Math.min(...list.map(s => s.mastery)) / 10) * 10 - 10), top = 100;
    const X = i => W - padR - (list.length === 1 ? iw / 2 : (list.length - 1 - i) / (list.length - 1) * iw);
    const Y = v => padT + ih - (v - minV) / (top - minV) * ih;
    let g = ""; for (let v = minV; v <= top; v += (top - minV) / 4) g += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis" x="${W - padR + 6}" y="${Y(v) + 4}">${nf(v)}%</text>`;
    const pts = list.map((s, i) => [X(i), Y(s.mastery)]);
    const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
    const dots = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${list[i].type === "review" ? "#a87b22" : "#1d7f4b"}" stroke="#fffdf8" stroke-width="2"/>`).join("");
    const hits = pts.map((p, i) => `<rect x="${p[0] - iw / list.length / 2}" y="${padT}" width="${iw / list.length}" height="${ih}" fill="transparent" data-i="${i}"/>`).join("");
    const lbl = `<text class="axis" text-anchor="middle" x="${pts[0][0]}" y="${H - 6}">${T.fmtShort(list[0].date)}</text><text class="axis" text-anchor="middle" x="${pts[pts.length - 1][0]}" y="${H - 6}">${T.fmtShort(list[list.length - 1].date)}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="الإتقان بكل جلسة">${g}<path d="${path}" fill="none" stroke="#1d7f4b" stroke-width="2" stroke-linejoin="round"/>${dots}${lbl}${hits}</svg>
      <div class="legend" style="margin:8px 0 0"><span><i style="background:#1d7f4b;border-radius:50%"></i>حفظ جديد</span><span><i style="background:#a87b22;border-radius:50%"></i>مراجعة</span></div>`;
    const tp = tipper(el), svg = el.querySelector("svg");
    svg.querySelectorAll("rect[data-i]").forEach(r => {
      const show = () => { const i = +r.dataset.i, s = list[i], sc = svg.getBoundingClientRect().width / W;
        tp.show(`<b>${nf(s.mastery)}%</b> · ${s.type === "review" ? "مراجعة" : "حفظ"} ص${nf(s.from)}–${nf(s.to)} · ${T.fmtShort(s.date)}`, pts[i][0] * sc, pts[i][1] * sc); };
      r.addEventListener("mouseenter", show); r.addEventListener("click", show); r.addEventListener("mouseleave", tp.hide);
    });
  }

  // ===== المراجعة =====
  function reviewCard() {
    const top = ST.juzPriority.slice(0, 5);
    const items = top.map(p => `<div class="prio-item"><div><b>الجزء ${nf(p.juz)}</b> <small>· ${nf(p.pages)}/${nf(p.total)} صفحة محفوظة</small></div>
      <small>${p.since == null ? "ما انراجع بالتطبيق" : "آخر مرة قبل " + nf(p.since) + " يوم"}${p.avg != null ? " · " + nf(p.avg) + "%" : ""}</small></div>`).join("");
    return `<section class="card"><h2>المراجعة <span class="sub">${nf(ST.reviewWeek)} صفحة مراجعة آخر 7 أيام${ST.masteryReview != null ? " · إتقان " + nf(ST.masteryReview) + "%" : ""}</span></h2>
      <div class="tiny" style="margin-bottom:8px">أولى الأجزاء بالمراجعة (الأقدم والأضعف أول):</div>
      <div class="prio">${items || '<div class="empty">لسا ما في محفوظ.</div>'}</div></section>`;
  }

  // ===== السجل =====
  function logCard() {
    const list = [...ST.sessions].reverse().slice(0, 30);
    const items = list.map(s => {
      const e = s.errors || {}, n = s.to - s.from + 1;
      const errs = [e.hifz ? nf(e.hifz) + " حفظ" : "", e.tajweed ? nf(e.tajweed) + " تجويد" : "", e.tanbih ? nf(e.tanbih) + " تنبيه" : ""].filter(Boolean).join(" · ");
      const [, , d] = s.date.split("-").map(Number);
      return `<div class="log-item">
        <div class="when"><b>${nf(d)}</b>${T.fmtDate(s.date).split(" ").slice(1).join(" ")}</div>
        <div class="what"><span class="badge ${s.type === "review" ? "rev" : ""}">${s.type === "review" ? "مراجعة" : "حفظ جديد"}</span>
          <b> ص${nf(s.from)}${s.to !== s.from ? "–" + nf(s.to) : ""}</b> <span class="tiny">· ${nf(n)} ${n > 2 && n < 11 ? "صفحات" : "صفحة"}</span>
          <div>${esc(T.rangeLabel(s.from, s.to))}${errs ? " · الأخطاء: " + errs : " · بدون أخطاء"}</div></div>
        <div class="score">${typeof s.mastery === "number" ? nf(s.mastery) + "%" : "—"}<small>${T.masteryWord(s.mastery)}</small></div>
      </div>`;
    }).join("");
    return `<section class="card"><h2>سجل التسميع <span class="sub">${nf(ST.sessions.length)} جلسة</span></h2>
      <div class="log">${items || '<div class="empty">لسا ما سجّل الشيخ أي جلسة. أول ما يسجل بتظهر هون.</div>'}</div></section>`;
  }

  $("#refresh").onclick = load;
  document.addEventListener("visibilitychange", () => { if (!document.hidden && DATA) load(); });
  load();
})();
