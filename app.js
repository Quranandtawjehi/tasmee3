/* تسميعي — منطق مشترك بين صفحة الطالب وصفحة الشيخ */
(function () {
  "use strict";

  // ===== بيانات المصحف (مصحف المدينة 604 صفحات) =====
  const TOTAL_PAGES = 604;
  const SURAH_NAMES = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
  // صفحة بداية كل سورة (من مكتبة quran-meta، رواية حفص)
  const SURAH_START = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
  const JUZ_START = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];

  // أول وآخر سورة على كل صفحة (مولّدة من quran-meta)
  const PAGE_FIRST_SURAH = [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,13,14,14,14,14,14,14,15,15,15,15,15,15,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,17,18,18,18,18,18,18,18,18,18,18,18,19,19,19,19,19,19,19,19,20,20,20,20,20,20,20,20,20,21,21,21,21,21,21,21,21,21,21,22,22,22,22,22,22,22,22,22,22,23,23,23,23,23,23,23,23,24,24,24,24,24,24,24,24,24,24,25,25,25,25,25,25,25,26,26,26,26,26,26,26,26,26,26,27,27,27,27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,30,30,30,30,30,30,31,31,31,31,32,32,32,33,33,33,33,33,33,33,33,33,33,34,34,34,34,34,34,34,35,35,35,35,35,35,36,36,36,36,36,37,37,37,37,37,37,37,38,38,38,38,38,38,39,39,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,40,41,41,41,41,41,41,42,42,42,42,42,42,42,43,43,43,43,43,43,44,44,44,45,45,45,45,46,46,46,46,47,47,47,47,48,48,48,48,48,49,49,50,50,50,51,51,51,52,52,53,53,53,54,54,54,55,55,55,56,56,56,57,57,57,57,58,58,58,58,59,59,59,60,60,60,61,62,62,63,64,64,65,65,66,66,67,67,67,68,68,69,69,70,70,71,72,72,73,73,74,74,75,76,76,77,78,78,79,80,81,82,83,83,85,86,87,89,89,91,92,95,97,98,100,103,106,109,112];
  const PAGE_LAST_SURAH = [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,14,14,14,14,14,14,14,15,15,15,15,15,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,18,18,18,18,18,18,18,18,18,18,18,18,19,19,19,19,19,19,19,20,20,20,20,20,20,20,20,20,20,21,21,21,21,21,21,21,21,21,21,22,22,22,22,22,22,22,22,22,22,23,23,23,23,23,23,23,23,24,24,24,24,24,24,24,24,24,25,25,25,25,25,25,25,25,26,26,26,26,26,26,26,26,26,26,27,27,27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,30,30,30,30,30,30,30,31,31,31,31,32,32,32,33,33,33,33,33,33,33,33,33,33,34,34,34,34,34,34,35,35,35,35,35,35,36,36,36,36,36,36,37,37,37,37,37,37,37,38,38,38,38,38,39,39,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,40,40,41,41,41,41,41,41,42,42,42,42,42,42,43,43,43,43,43,43,43,44,44,44,45,45,45,46,46,46,46,46,47,47,47,47,48,48,48,48,49,49,49,50,50,51,51,51,52,52,52,53,53,54,54,54,55,55,55,56,56,56,57,57,57,57,57,58,58,58,59,59,59,59,60,60,61,61,62,63,63,64,64,65,65,66,66,67,67,68,68,69,69,70,70,71,71,72,72,73,74,74,75,76,76,77,77,78,79,79,80,81,83,83,84,85,87,88,89,90,92,94,96,98,100,102,105,108,111,114];
  function surahsOnPage(p) {
    const out = [];
    for (let s = PAGE_FIRST_SURAH[p - 1]; s <= PAGE_LAST_SURAH[p - 1]; s++) out.push(s - 1);
    return out;
  }
  function surahLabel(p) {
    const list = surahsOnPage(p);
    if (list.length <= 2) return list.map(i => SURAH_NAMES[i]).join("، ");
    return SURAH_NAMES[list[0]] + " … " + SURAH_NAMES[list[list.length - 1]];
  }
  function juzOfPage(p) { let j = 1; for (let i = 0; i < 30; i++) if (JUZ_START[i] <= p) j = i + 1; return j; }
  function juzRange(j) { return [JUZ_START[j - 1], j < 30 ? JUZ_START[j] - 1 : TOTAL_PAGES]; }
  function rangeLabel(from, to) {
    const a = surahsOnPage(from)[0], b = surahsOnPage(to);
    const bl = b[b.length - 1];
    const sa = SURAH_NAMES[a], sb = SURAH_NAMES[bl];
    return sa === sb ? sa : sa + " ← " + sb;
  }

  // ===== تواريخ =====
  const pad = n => String(n).padStart(2, "0");
  function todayStr() { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayNum(s) { const [y, m, d] = s.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function fromDayNum(n) { const d = new Date(n * 864e5); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  const AR_MONTHS = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
  function fmtDate(s, withYear) { const [y, m, d] = s.split("-").map(Number); return d + " " + AR_MONTHS[m - 1] + (withYear ? " " + y : ""); }
  function fmtShort(s) { const [, m, d] = s.split("-").map(Number); return d + "/" + m; }
  const WEEKDAYS = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  function weekday(s) { return WEEKDAYS[new Date(dayNum(s) * 864e5).getUTCDay()]; }

  // ===== المستودع =====
  function repoInfo() {
    const c = window.TASMEE3_CONFIG || {};
    let owner = c.owner, repo = c.repo;
    if ((!owner || !repo) && /\.github\.io$/.test(location.hostname)) {
      owner = owner || location.hostname.split(".")[0];
      repo = repo || location.pathname.split("/").filter(Boolean)[0];
    }
    return { owner, repo, branch: c.branch || "main" };
  }
  function b64ToUtf8(b64) { const bin = atob(b64.replace(/\n/g, "")); const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0)); return new TextDecoder().decode(bytes); }
  function utf8ToB64(str) { const bytes = new TextEncoder().encode(str); let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }

  async function ghGetFile(path, token) {
    const { owner, repo, branch } = repoInfo();
    if (!owner || !repo) throw new Error("NO_REPO");
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}&t=${Date.now()}`;
    const headers = { Accept: "application/vnd.github+json" };
    if (token) headers.Authorization = "Bearer " + token;
    const r = await fetch(url, { headers, cache: "no-store" });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("GET " + r.status);
    const j = await r.json();
    return { text: b64ToUtf8(j.content), sha: j.sha };
  }
  async function ghPutFile(path, text, sha, message, token) {
    const { owner, repo, branch } = repoInfo();
    const body = { message, content: utf8ToB64(text), branch };
    if (sha) body.sha = sha;
    const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
      method: "PUT",
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!r.ok) { let m = ""; try { m = (await r.json()).message || ""; } catch (x) {} const e = new Error("PUT " + r.status + (m ? " — " + m : "")); e.status = r.status; e.ghMessage = m; throw e; }
    return (await r.json()).content.sha;
  }

  async function loadData() {
    try {
      const f = await ghGetFile("data.json");
      if (f) { const d = JSON.parse(f.text); try { localStorage.setItem("tasmee3_cache", f.text); } catch (e) {} return { data: normalize(d), sha: f.sha, source: "github" }; }
    } catch (e) { console.warn(e); }
    try { const c = localStorage.getItem("tasmee3_cache"); if (c) return { data: normalize(JSON.parse(c)), source: "cache" }; } catch (e) {}
    const r = await fetch("data.json?t=" + Date.now(), { cache: "no-store" });
    return { data: normalize(await r.json()), source: "local" };
  }
  function normalize(d) {
    d.sessions = d.sessions || []; d.baseline = d.baseline || []; d.goal = d.goal || {};
    return d;
  }

  // تعديل البيانات بأمان: يقرأ آخر نسخة، يطبق التعديل، ويحفظ (مع إعادة محاولة عند التعارض)
  async function mutateData(token, fn, message) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const f = await ghGetFile("data.json", token);
      const d = normalize(f ? JSON.parse(f.text) : { version: 1, sessions: [], baseline: [], goal: {} });
      fn(d);
      d.updatedAt = new Date().toISOString();
      try {
        await ghPutFile("data.json", JSON.stringify(d, null, 2) + "\n", f && f.sha, message, token);
        try { localStorage.setItem("tasmee3_cache", JSON.stringify(d)); } catch (e) {}
        return d;
      } catch (e) { if (e.status !== 409 && e.status !== 422) throw e; }
    }
    throw new Error("CONFLICT");
  }

  // ===== تشفير التوكن برمز الشيخ =====
  const ITER = 310000;
  const enc = new TextEncoder();
  const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function deriveKey(pin, salt) {
    const base = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function encryptToken(token, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, salt);
    const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(token));
    return { s: toB64(salt), i: toB64(iv), c: toB64(c), it: ITER };
  }
  async function decryptToken(blob, pin) {
    const key = await deriveKey(pin, fromB64(blob.s));
    const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(blob.i) }, key, fromB64(blob.c));
    return new TextDecoder().decode(p);
  }

  // ===== الإحصائيات =====
  function computeStats(d, today) {
    today = today || todayStr();
    const tN = dayNum(today);
    const sessions = [...d.sessions].sort((a, b) => (a.date + (a.createdAt || "")).localeCompare(b.date + (b.createdAt || "")));
    const pageInfo = new Array(TOTAL_PAGES + 1).fill(null).map(() => ({ memorized: false, baseline: false, mastery: null, last: null, newDate: null, reviews: 0 }));

    for (const b of d.baseline) for (let p = b.from; p <= b.to; p++) { pageInfo[p].memorized = true; pageInfo[p].baseline = true; }
    for (const s of sessions) {
      for (let p = s.from; p <= s.to; p++) {
        const pi = pageInfo[p];
        if (s.type === "new") { if (!pi.memorized || pi.baseline) { pi.newDate = pi.newDate || s.date; } pi.memorized = true; }
        else pi.reviews++;
        if (typeof s.mastery === "number") pi.mastery = s.mastery;
        pi.last = s.date;
      }
    }
    const memorizedCount = pageInfo.reduce((n, p, i) => n + (i > 0 && p.memorized ? 1 : 0), 0);
    const baselineCount = pageInfo.reduce((n, p, i) => n + (i > 0 && p.baseline ? 1 : 0), 0);
    const remaining = TOTAL_PAGES - memorizedCount;
    const pct = memorizedCount / TOTAL_PAGES * 100;

    // صفحات جديدة (أول مرة تنحفظ) حسب اليوم
    const newByDay = {};
    for (let p = 1; p <= TOTAL_PAGES; p++) { const pi = pageInfo[p]; if (pi.newDate && !pi.baseline) newByDay[pi.newDate] = (newByDay[pi.newDate] || 0) + 1; }
    const newDays = Object.keys(newByDay).sort();
    const firstNew = newDays[0] || null;
    const sumNewSince = (days) => { let n = 0; for (const k in newByDay) { const diff = tN - dayNum(k); if (diff >= 0 && diff < days) n += newByDay[k]; } return n; };
    const newTotal = Object.values(newByDay).reduce((a, b) => a + b, 0);

    const startN = d.goal && d.goal.start ? dayNum(d.goal.start) : (firstNew ? dayNum(firstNew) : tN);
    const activeStart = Math.min(startN, firstNew ? dayNum(firstNew) : startN);
    const daysActive = Math.max(1, tN - activeStart + 1);
    const winDays = (w) => Math.max(1, Math.min(w, daysActive));
    const week = sumNewSince(7), month = sumNewSince(30);
    const rates = {
      weekly: week / winDays(7),
      monthly: month / winDays(30),
      overall: newTotal / daysActive
    };
    const projection = {};
    for (const k in rates) {
      const r = rates[k];
      if (remaining === 0) projection[k] = { done: true };
      else if (r > 0) { const days = Math.ceil(remaining / r); projection[k] = { days, date: fromDayNum(tN + days), rate: r }; }
      else projection[k] = null;
    }

    // الهدف
    let goal = null;
    if (d.goal && d.goal.start && d.goal.end) {
      const s = dayNum(d.goal.start), e = dayNum(d.goal.end);
      const daysLeft = Math.max(0, e - tN);
      const baseAtStart = baselineCount; // المحفوظ قبل البداية
      const totalPlan = TOTAL_PAGES - baseAtStart;
      const elapsed = Math.min(Math.max(tN - s + 1, 0), e - s);
      const expected = Math.round(baseAtStart + totalPlan * elapsed / Math.max(1, e - s));
      goal = {
        start: d.goal.start, end: d.goal.end, daysLeft,
        perDay: daysLeft > 0 ? remaining / daysLeft : remaining,
        expected, diff: memorizedCount - expected,
        planPerDay: totalPlan / Math.max(1, e - s)
      };
    }

    // الإتقان
    const newSessions = sessions.filter(s => s.type === "new");
    const reviewSessions = sessions.filter(s => s.type === "review");
    const wAvg = (list) => { let w = 0, t = 0; for (const s of list) if (typeof s.mastery === "number") { const n = s.to - s.from + 1; w += n; t += s.mastery * n; } return w ? t / w : null; };
    const errs = { hifz: 0, tajweed: 0, tanbih: 0 };
    let errPages = 0;
    for (const s of sessions) { const e = s.errors || {}; errs.hifz += e.hifz || 0; errs.tajweed += e.tajweed || 0; errs.tanbih += e.tanbih || 0; errPages += s.to - s.from + 1; }

    // أسابيع (آخر 10 أسابيع متحركة)
    const weeks = [];
    for (let w = 9; w >= 0; w--) {
      const endN = tN - w * 7, startW = endN - 6;
      let nw = 0, rv = 0;
      for (const k in newByDay) { const n = dayNum(k); if (n >= startW && n <= endN) nw += newByDay[k]; }
      for (const s of reviewSessions) { const n = dayNum(s.date); if (n >= startW && n <= endN) rv += s.to - s.from + 1; }
      weeks.push({ start: fromDayNum(startW), end: fromDayNum(endN), newPages: nw, reviewPages: rv });
    }

    // أيام متتالية فيها تسميع
    const daysSet = new Set(sessions.map(s => s.date));
    let streak = 0;
    { let n = daysSet.has(today) ? tN : tN - 1; while (daysSet.has(fromDayNum(n))) { streak++; n--; } }

    // أولوية المراجعة لكل جزء محفوظ
    const juzPriority = [];
    for (let j = 1; j <= 30; j++) {
      const [a, b] = juzRange(j);
      let mem = 0, mSum = 0, mN = 0, lastN = -Infinity, lowest = 101;
      for (let p = a; p <= b; p++) { const pi = pageInfo[p]; if (!pi.memorized) continue; mem++; if (pi.mastery != null) { mSum += pi.mastery; mN++; lowest = Math.min(lowest, pi.mastery); } if (pi.last) lastN = Math.max(lastN, dayNum(pi.last)); }
      if (!mem) continue;
      const since = lastN === -Infinity ? null : tN - lastN;
      const avg = mN ? mSum / mN : null;
      const score = (since == null ? 60 : since) + (avg == null ? 15 : (100 - avg) * 1.5);
      juzPriority.push({ juz: j, pages: mem, total: b - a + 1, avg, since, score });
    }
    juzPriority.sort((x, y) => y.score - x.score);

    const reviewWeek = reviewSessions.filter(s => tN - dayNum(s.date) < 7).reduce((n, s) => n + s.to - s.from + 1, 0);

    return {
      today, pageInfo, memorizedCount, baselineCount, remaining, pct, newTotal, week, month, rates, projection, goal,
      masteryNew: wAvg(newSessions), masteryReview: wAvg(reviewSessions), masteryAll: wAvg(sessions),
      errs, errPerPage: errPages ? (errs.hifz + errs.tajweed) / errPages : null,
      weeks, streak, juzPriority, reviewWeek, sessions, newSessions, reviewSessions, firstNew
    };
  }

  function masteryTier(m) {
    if (m == null) return null;
    if (m >= 95) return 4; if (m >= 85) return 3; if (m >= 70) return 2; return 1;
  }
  const TIER_COLORS = { 1: "#7cc79a", 2: "#3fa36b", 3: "#1d7f4b", 4: "#0d5532" };
  const TIER_LABELS = { 1: "أقل من 70%", 2: "70–84%", 3: "85–94%", 4: "95% فأكثر" };
  function masteryWord(m) { if (m == null) return "—"; if (m >= 95) return "ممتاز"; if (m >= 85) return "جيد جداً"; if (m >= 70) return "جيد"; return "يحتاج تثبيت"; }

  const nf = (n, dgt) => Number(n).toLocaleString("en-US", { maximumFractionDigits: dgt == null ? 0 : dgt, minimumFractionDigits: 0 });
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  window.T3 = {
    TOTAL_PAGES, SURAH_NAMES, SURAH_START, JUZ_START, surahsOnPage, surahLabel, juzOfPage, juzRange, rangeLabel,
    todayStr, dayNum, fromDayNum, fmtDate, fmtShort, weekday,
    repoInfo, ghGetFile, ghPutFile, loadData, mutateData, encryptToken, decryptToken,
    computeStats, masteryTier, TIER_COLORS, TIER_LABELS, masteryWord, nf, esc, uid
  };
})();
