(function () {
  'use strict';
  var KZ = window.KosherZmanim, B = window.BOARD;
  var DT = KZ.Luxon.DateTime, TZ = B.location.tz;
  var fmt = new KZ.HebrewDateFormatter(); fmt.setHebrewFormat(true);
  var $ = function (id) { return document.getElementById(id); };
  var safe = function (fn, fallback) { try { return fn(); } catch (e) { return fallback; } };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

  // התאמת הלוח (1920x1080) לגודל המסך
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    $('stage').style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); fit();

  function now() { return DT.now().setZone(TZ); }
  function zcal(day) {
    var loc = new KZ.GeoLocation(B.location.name, B.location.lat, B.location.lon, 0, TZ);
    var c = new KZ.ComprehensiveZmanimCalendar(loc);
    c.setLocalDate(day.startOf('day'));
    c.setCandleLightingOffset(B.candleMinutes || 18);
    return c;
  }
  function jcal(day) { return new KZ.JewishCalendar(day.startOf('day')); }
  // מעגלים דקה: סוף זמן כלפי מטה, תחילת זמן כלפי מעלה
  function hm(dt, up) {
    if (!dt) return '--:--';
    var d = dt.setZone(TZ);
    d = up && d.second > 0 ? d.plus({ minutes: 1 }) : d;
    return d.toFormat('h:mm');
  }

  var ZMANIM = [
    ['עלות השחר', 'getAlosBaalHatanya', false],
    ['זמן טלית ותפילין', 'getMisheyakir10Point2Degrees', true],
    ['הנץ החמה', 'getSunrise', true],
    ['סוף זמן קריאת שמע', 'getSofZmanShmaBaalHatanya', false],
    ['סוף זמן תפילה', 'getSofZmanTfilaBaalHatanya', false],
    ['חצות היום', 'getChatzos', true],
    ['מנחה גדולה', 'getMinchaGedolaBaalHatanya', true],
    ['מנחה קטנה', 'getMinchaKetanaBaalHatanya', true],
    ['פלג המנחה', 'getPlagHaminchaBaalHatanya', true],
    ['שקיעת החמה', 'getSunset', false],
    ['צאת הכוכבים', 'getTzaisBaalHatanya', true]
  ];

  var ALIYOT = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי'];
  var TEHILLIM = ['א-ט', 'י-יז', 'יח-כב', 'כג-כח', 'כט-לד', 'לה-לח', 'לט-מג', 'מד-מח', 'מט-נד', 'נה-נט',
    'ס-סה', 'סו-סח', 'סט-עא', 'עב-עו', 'עז-עח', 'עט-פב', 'פג-פז', 'פח-פט', 'צ-צו', 'צז-קג',
    'קד-קה', 'קו-קז', 'קח-קיב', 'קיג-קיח', 'קיט (א-צו)', 'קיט (צז-קעו)', 'קכ-קלד', 'קלה-קלט', 'קמ-קמד', 'קמה-קנ'];
  var MONTHS = { nisan: 1, nissan: 1, iyar: 2, iyyar: 2, sivan: 3, tammuz: 4, tamuz: 4, av: 5, elul: 6, tishrei: 7, tishri: 7, cheshvan: 8, kislev: 9, tevet: 10, teves: 10, shevat: 11, shvat: 11,
    adar: 12, 'adar i': 12, 'adar 1': 12, 'adar ii': 13, 'adar 2': 13,
    'ניסן': 1, 'אייר': 2, 'סיון': 3, 'תמוז': 4, 'אב': 5, 'אלול': 6, 'תשרי': 7, 'חשון': 8, 'כסלו': 9, 'טבת': 10, 'שבט': 11, 'אדר': 12, 'אדר א': 12, 'אדר ב': 13 };
  var TYPES = { birthday: 'יום הולדת', yahrzeit: 'יארצייט', yahrtzeit: 'יארצייט', anniversary: 'יום נישואין' };
  var norm = function (v) { return String(v == null ? '' : v).trim().toLowerCase(); };
  // שם חודש: מנקים גרשיים וניקוד כתיב, ומאחדים כתיבים נפוצים
  var MONTH_ALIASES = { 'מרחשון': 'חשון', 'מרחשוון': 'חשון', 'חשוון': 'חשון', 'סיוון': 'סיון', 'מנחם אב': 'אב', 'אדר ראשון': 'אדר א', 'אדר שני': 'אדר ב', 'אדר 1': 'אדר א', 'אדר 2': 'אדר ב' };
  var normMonth = function (v) {
    var m = norm(v).replace(/["'`׳״’]/g, '').replace(/\s+/g, ' ').trim();
    return MONTH_ALIASES[m] || m;
  };
  // יום בחודש: מספר (20) או אותיות (כ, כ׳, כ״ה)
  var GEM = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30 };
  var parseDay = function (v) {
    var s = String(v == null ? '' : v).trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    var n = 0, bad = false;
    s.replace(/["'`׳״’.\s]/g, '').split('').forEach(function (ch) { if (GEM[ch]) n += GEM[ch]; else bad = true; });
    return bad ? 0 : n;
  };
  // מי שכתב הכול בתא אחד ("כ כסלו") – מפרידים ליום ולחודש
  var splitDate = function (b) {
    var d = String(b.Day == null ? '' : b.Day).trim(), m = String(b.Month == null ? '' : b.Month).trim();
    if (!m && /\s/.test(d)) { var i = d.search(/\s/); m = d.slice(i + 1); d = d.slice(0, i); }
    return { day: parseDay(d), month: normMonth(m) };
  };
  var GMONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function tick() {
    var n = now();
    $('clock').textContent = n.toFormat('h:mm');
    $('sec').textContent = n.toFormat('ss');
    $('ampm').textContent = n.hour < 12 ? 'AM' : 'PM';
  }

  function render() {
    var n = now(), cal = zcal(n);
    var sunset = cal.getSunset();
    var night = sunset && n.toMillis() >= sunset.toMillis();
    // התאריך העברי מתחלף בשקיעה
    var hDay = night ? n.plus({ days: 1 }) : n;
    var jc = jcal(hDay);

    $('hdate').textContent = (night ? 'אור ל' : '') + fmt.format(jc);
    $('weekday').textContent = (night ? 'ליל ' : 'יום ') + fmt.formatDayOfWeek(jc);
    $('gdate').textContent = GMONTHS[n.month - 1] + ' ' + n.day + ', ' + n.year;

    // ---- זמני היום ----
    var nextSet = false;
    $('zmanim').innerHTML = ZMANIM.map(function (z) {
      var t = safe(function () { return cal[z[1]](); }, null);
      var cls = '';
      if (t && t.toMillis() < n.toMillis()) cls = 'past';
      else if (t && !nextSet) { cls = 'next'; nextSet = true; }
      return '<li class="' + cls + '"><span>' + z[0] + '</span><b>' + hm(t, z[2]) + '</b></li>';
    }).join('');

    // ---- שבת ----
    var dow = n.weekday % 7; // 0=ראשון ... 6=שבת
    var sat = n.plus({ days: 6 - dow }), fri = sat.minus({ days: 1 });
    var satJc = jcal(sat);
    var parsha = safe(function () { return fmt.formatParshah(satJc); }, '');
    var yomtov = safe(function () { return fmt.formatYomTov(satJc); }, '');
    $('parsha').textContent = parsha ? 'פרשת ' + parsha : (yomtov || 'שבת קודש');
    var special = safe(function () { return fmt.formatSpecialParshah(satJc); }, '');
    var mev = safe(function () { return satJc.isShabbosMevorchim(); }, false);
    $('parsha-sub').textContent = [special, mev ? 'שבת מברכים' : ''].filter(Boolean).join(' · ');
    $('candles').textContent = hm(safe(function () { return zcal(fri).getCandleLighting(); }, null), false);
    $('havdalah').textContent = hm(safe(function () { return zcal(sat).getTzaisGeonim8Point5Degrees(); }, null), true);

    // ---- תפילות ----
    var isShabbat = (dow === 6 && !night) || (dow === 5 && night);
    var list = isShabbat ? B.prayers.shabbat : B.prayers.weekday;
    $('prayers-title').textContent = isShabbat ? 'תפילות שבת' : 'תפילות יום חול';
    $('prayers').innerHTML = list.map(function (p) {
      return '<li><span>' + esc(p.name) + '</span><b>' + esc(p.time) + '</b></li>';
    }).join('');
    $('prayers-alt-title').textContent = isShabbat ? 'יום חול' : 'שבת קודש';
    $('prayers-alt').innerHTML = (isShabbat ? B.prayers.weekday : B.prayers.shabbat).map(function (p) {
      return '<span>' + esc(p.name) + ' <b>' + esc(p.time) + '</b></span>';
    }).join('');

    // ---- אירועי הקהילה ----
    var todayAbs = jc.getAbsDate(), year = jc.getJewishYear();
    var evs = (B.events || []).map(function (b) {
      var sd = splitDate(b), mKey = sd.month, day = sd.day, best = null;
      if (!b.Name || /^(example|דוגמה)/i.test(b.Name) || !MONTHS[mKey] || day < 1 || day > 30) return null;
      for (var y = year; y <= year + 1 && best === null; y++) {
        var d = safe(function () {
          var jd = new KZ.JewishDate(); jd.setJewishDate(y, 7, 1);
          var leap = jd.isJewishLeapYear(), m = MONTHS[mKey];
          if (!leap && m === 13) m = 12;                       // אדר ב בשנה פשוטה = אדר
          if (leap && (mKey === 'adar' || mKey === 'אדר')) m = 13; // אדר סתם בשנה מעוברת = אדר ב
          jd.setJewishDate(y, m, 1);
          jd.setJewishDate(y, m, Math.min(day, jd.getDaysInJewishMonth()));
          return jd;
        }, null);
        if (d && d.getAbsDate() >= todayAbs) best = d;
      }
      return best && { name: b.Name, tag: b.Note || TYPES[norm(b.Type)] || '', yz: /^yah?rt?zeit$/.test(norm(b.Type)),
        in: best.getAbsDate() - todayAbs, label: fmt.formatHebrewNumber(best.getJewishDayOfMonth()) + ' ' + fmt.formatMonth(best) };
    }).filter(Boolean).sort(function (a, b) { return a.in - b.in; }).slice(0, 5);
    $('birthdays').innerHTML = evs.map(function (b) {
      var when = b.in === 0 ? 'היום' : b.in === 1 ? 'מחר' : b.label;
      return '<li class="' + (b.in === 0 ? 'today' : '') + (b.yz ? ' yz' : '') + '"><span>' + esc(b.name) + '<em>' + esc(b.tag) + '</em></span><b>' + when + '</b></li>';
    }).join('');

    // ---- לימוד יומי וציוני היום ----
    var study = [];
    var chParsha = safe(function () { return fmt.formatParshah(jcal(sat)); }, '');
    var hDow = jc.getDayOfWeek(); // 1=ראשון ... 7=שבת
    if (chParsha) study.push(['חומש', chParsha + ' · ' + ALIYOT[hDow - 1]]);
    var dom = jc.getJewishDayOfMonth();
    var teh = TEHILLIM[dom - 1];
    if (dom === 29 && jc.getDaysInJewishMonth() === 29) teh = 'קמ-קנ';
    study.push(['תהלים', teh]);
    var daf = safe(function () { return fmt.formatDafYomiBavli(KZ.YomiCalculator.getDafYomiBavli(jc)); }, '');
    if (daf) study.push(['דף יומי', daf]);
    $('study').innerHTML = study.map(function (s) { return '<div><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join('');

    var notes = [];
    safe(function () { var y = fmt.formatYomTov(jc); if (y) notes.push(y); });
    safe(function () { if (jc.isRoshChodesh()) notes.push('ראש חודש · יעלה ויבוא'); });
    safe(function () { var o = jc.getDayOfOmer(); if (o > 0) notes.push(fmt.formatOmer(jc)); });
    safe(function () { if (jc.isErevRoshChodesh()) notes.push('ערב ראש חודש'); });
    $('today-note').textContent = notes.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' · ');
    $('today-note').style.visibility = notes.length ? '' : 'hidden';
  }

  // ---- טעינת האירועים מגוגל שיט (עם עותק שמור למקרה שאין רשת) ----
  function parseCsv(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    row.push(cell); rows.push(row);
    var head = rows.shift().map(function (h) { return h.trim(); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || '').trim(); }); return o;
    });
  }
  function applySheet(d) {
    if (d.events && d.events.length) B.events = d.events;
    if (d.prayers && d.prayers.length) {
      var pick = function (day) {
        return d.prayers.filter(function (p) { return norm(p.Day) === day && p.Name; }).map(function (p) { return { name: p.Name, time: p.Time }; });
      };
      var wd = pick('weekday'), sh = pick('shabbat');
      if (wd.length) B.prayers.weekday = wd;
      if (sh.length) B.prayers.shabbat = sh;
    }
    if (d.announcements) {
      var ann = d.announcements.map(function (r) { return r.Text; }).filter(Boolean);
      if (ann.length) B.announcements = ann;
    }
    B.demo = false; $('demo').style.display = 'none';
  }
  function loadSheet() {
    if (!B.sheetUrl && !B.sheetId) return;
    var tabs = B.sheetTabs || {}, keys = Object.keys(tabs), got = {}, left = keys.length;
    // קישור Publish to web אם הוגדר, אחרת קריאה ישירה מהשיט המשותף בקישור (עם כתובת גיבוי)
    var urls = function (gid) {
      if (B.sheetUrl) return [B.sheetUrl.split('?')[0] + '?single=true&output=csv&gid=' + gid];
      var root = 'https://docs.google.com/spreadsheets/d/' + B.sheetId;
      return [root + '/gviz/tq?tqx=out:csv&headers=1&gid=' + gid, root + '/export?format=csv&gid=' + gid];
    };
    var getCsv = function (list) {
      return fetch(list[0], { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
        .then(function (t) { if (/^\s*</.test(t)) throw 0; return t; })
        .catch(function (e) { if (list.length > 1) return getCsv(list.slice(1)); throw e; });
    };
    keys.forEach(function (k) {
      getCsv(urls(tabs[k]))
        .then(function (t) { got[k] = parseCsv(t); })
        .catch(function () {})
        .then(function () {
          if (--left) return;
          if (!Object.keys(got).length) return;
          var saved = safe(function () { return JSON.parse(localStorage.getItem('board-sheet') || '{}'); }, {});
          keys.forEach(function (x) { if (got[x]) saved[x] = got[x]; });
          safe(function () { localStorage.setItem('board-sheet', JSON.stringify(saved)); });
          applySheet(saved); safe(render);
        });
    });
  }
  if (B.sheetUrl || B.sheetId) safe(function () {
    var saved = JSON.parse(localStorage.getItem('board-sheet') || 'null');
    if (saved) applySheet(saved);
  });

  // הודעות מתחלפות
  var annIdx = 0;
  function rotate() {
    var a = B.announcements || [];
    if (!a.length) { $('announce').textContent = ''; return; }
    var el = $('announce');
    el.classList.add('fade');
    setTimeout(function () { el.textContent = a[annIdx % a.length]; annIdx++; el.classList.remove('fade'); }, 500);
  }

  // ---- פס חדשות (אפשר לכבות ב-data.js: news.enabled = false) ----
  var headlines = [], newsIdx = 0;
  function showNews(on) { $('stage').classList[on ? 'add' : 'remove']('has-news'); }
  function nextHeadline() {
    if (!headlines.length) return;
    var el = $('headline');
    el.classList.add('fade');
    setTimeout(function () { el.textContent = headlines[newsIdx % headlines.length]; newsIdx++; el.classList.remove('fade'); }, 250);
  }
  function loadNews() {
    var feeds = [].concat(B.news.rss);
    var clean = function (list) { return list.map(function (t) { return String(t || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean); };
    var viaJson = function (url) {
      return fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(url)).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { if (!d.items || !d.items.length) throw 0; return d.items.map(function (i) { return i.title; }); });
    };
    var viaXml = function (url) {
      return fetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(url)).then(function (r) { if (!r.ok) throw 0; return r.text(); })
        .then(function (t) {
          var doc = new DOMParser().parseFromString(t, 'text/xml');
          var out = [].slice.call(doc.querySelectorAll('item > title')).map(function (n) { return n.textContent; });
          if (!out.length) throw 0; return out;
        });
    };
    var tryFeed = function (i) {
      if (i >= feeds.length) return Promise.reject(0);
      return viaJson(feeds[i]).catch(function () { return viaXml(feeds[i]); }).catch(function () { return tryFeed(i + 1); });
    };
    tryFeed(0).then(function (list) {
      list = clean(list);
      if (!list.length) return;
      var first = !headlines.length;
      headlines = list; showNews(true);
      if (first) { $('headline').textContent = headlines[0]; newsIdx = 1; }
    }).catch(function () { if (!headlines.length) { showNews(false); setTimeout(loadNews, 60000); } });
  }
  if (B.news && B.news.enabled) {
    $('news-label').textContent = B.news.label;
    loadNews(); setInterval(loadNews, 10 * 60000);
    setInterval(nextHeadline, (B.news.seconds || 4) * 1000);
  }

  $('shul').textContent = B.shulName; $('shul-sub').textContent = B.shulSub || '';
  $('demo').style.display = B.demo ? '' : 'none';
  $('dedication').innerHTML = B.dedication ? esc(B.dedication.text) + ' <b>' + esc(B.dedication.name) + '</b>' : '';
  $('announce').textContent = (B.announcements || [''])[0]; annIdx = 1;
  tick(); safe(render);
  setInterval(tick, 1000);
  setInterval(function () { safe(render); }, 30000);
  setInterval(rotate, 9000);
  loadSheet(); setInterval(loadSheet, 30 * 60000);

  // רענון לילי (3:00) כדי לקלוט עדכונים, רק אם יש חיבור לרשת
  setInterval(function () {
    var n = now();
    if (n.hour === 3 && n.minute === 0) {
      fetch('data.js', { cache: 'no-store' }).then(function (r) { if (r.ok) location.reload(); }).catch(function () {});
    }
  }, 60000);
})();
