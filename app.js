/* 단단콩 · 무지출 저금통 — 30일 무지출 챌린지 & 소확행 저축 게임
   광고·회원가입 없음. 모든 기록은 이 브라우저(localStorage)에만 저장됩니다. */
(function () {
  'use strict';

  var LS = 'dandan-nospend-v1';
  var F_D = '"Jua","Gowun Dodum",system-ui,sans-serif';
  var F_B = '"Gowun Dodum",system-ui,sans-serif';

  var QUICK = [
    { k: 'coffee',   e: '☕', name: '커피 참기',        amt: 5000 },
    { k: 'delivery', e: '🍚', name: '배달 대신 집밥',    amt: 18000 },
    { k: 'taxi',     e: '🚌', name: '택시 대신 대중교통', amt: 8000 },
    { k: 'snack',    e: '🍪', name: '편의점 간식 참기',   amt: 3000 },
    { k: 'shopping', e: '🛍️', name: '충동쇼핑 참기',     amt: 20000 },
    { k: 'drink',    e: '🍺', name: '술자리 참기',       amt: 30000 }
  ];

  var LEVELS = [
    { at: 0,      e: '🌱', t: '새싹 저금통' },
    { at: 10000,  e: '🪙', t: '동전 줍는 중' },
    { at: 30000,  e: '☕', t: '커피값 수집가' },
    { at: 60000,  e: '🌿', t: '소확행 탐험가' },
    { at: 100000, e: '💰', t: '만 원 돌파' },
    { at: 150000, e: '🧚', t: '무지출 요정' },
    { at: 220000, e: '🛠️', t: '절약 장인' },
    { at: 300000, e: '🏆', t: '저축 고수' },
    { at: 400000, e: '✨', t: '소확행 마스터' },
    { at: 500000, e: '👑', t: '단단한 부자' }
  ];

  var EQUIV = [
    { e: '☕', n: '편의점 커피',      u: 1800 },
    { e: '🍰', n: '카페 케이크 세트',  u: 12000 },
    { e: '🍿', n: '영화 + 팝콘',      u: 18000 },
    { e: '🍗', n: '치킨 한 마리',     u: 23000 },
    { e: '✈️', n: '제주도 왕복 항공권', u: 120000 },
    { e: '🎧', n: '무선 이어폰',      u: 129000 },
    { e: '🎤', n: '아이돌 콘서트 티켓', u: 154000 },
    { e: '💻', n: '노트북 한 대',     u: 890000 }
  ];

  var BADGES = [
    { id: 'stamp1',    e: '👣', n: '첫 도장',      c: '무지출 1일',  ok: function (s) { return s.noSpend >= 1; } },
    { id: 'streak3',   e: '🔥', n: '3일 연속',     c: '연속 3일',    ok: function (s) { return s.best >= 3; } },
    { id: 'coffee10',  e: '☕', n: '커피 10잔 참기', c: '커피 10회',   ok: function (s) { return s.coffee >= 10; } },
    { id: 'save10',    e: '🪙', n: '만 원 모으기',   c: '누적 1만',     ok: function (s) { return s.total >= 10000; } },
    { id: 'delivery5', e: '🥡', n: '배달 5번 참기',  c: '배달 5회',     ok: function (s) { return s.delivery >= 5; } },
    { id: 'streak7',   e: '🌈', n: '7일 연속',     c: '연속 7일',    ok: function (s) { return s.best >= 7; } },
    { id: 'save50',    e: '💰', n: '5만 원 모으기',  c: '누적 5만',     ok: function (s) { return s.total >= 50000; } },
    { id: 'days20',    e: '🏅', n: '무지출 20일',   c: '도장 20개',    ok: function (s) { return s.noSpend >= 20; } },
    { id: 'save100',   e: '💎', n: '10만 원 모으기', c: '누적 10만',    ok: function (s) { return s.total >= 100000; } },
    { id: 'streak14',  e: '👑', n: '14일 연속',    c: '연속 14일',   ok: function (s) { return s.best >= 14; } },
    { id: 'save300',   e: '🏆', n: '30만 원 모으기', c: '누적 30만',    ok: function (s) { return s.total >= 300000; } },
    { id: 'full30',    e: '🎓', n: '30일 완주',    c: '챌린지 완주',  ok: function (s) { return s.elapsed > 30; } }
  ];

  /* ── 작은 도구들 ── */
  function el(id) { return document.getElementById(id); }
  function won(n) { return (Math.round(n) || 0).toLocaleString('ko-KR') + '원'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) {
    var p = String(s || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function dayDiff(a, b) { // b - a (일)
    var x = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    var y = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((y - x) / 86400000);
  }
  function todayKey() { return ymd(new Date()); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];
  function dateLabel(d) { return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOW[d.getDay()] + '요일'; }
  function shortWon(n) {
    if (n >= 10000) { var m = n / 10000; return (m >= 10 ? Math.round(m) : Math.round(m * 10) / 10) + '만'; }
    if (n >= 1000) { var k = n / 1000; return (Math.round(k * 10) / 10) + '천'; }
    return n > 0 ? String(n) : '';
  }

  /* ── 상태 ── */
  var S = load();
  function defaultState() {
    return { v: 1, start: todayKey(), goal: 100000, days: {}, badges: {} };
  }
  function load() {
    try {
      var raw = localStorage.getItem(LS);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.v) {
          o.days = o.days || {};
          o.badges = o.badges || {};
          if (!o.start) o.start = todayKey();
          if (!o.goal || o.goal < 1000) o.goal = 100000;
          return o;
        }
      }
    } catch (e) {}
    return defaultState();
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {}
  }
  function getDay(key, create) {
    var d = S.days[key];
    if (!d && create) { d = S.days[key] = { items: [], stamp: false }; }
    if (d && !d.items) d.items = [];
    return d;
  }
  function daySaved(key) {
    var d = S.days[key];
    if (!d || !d.items) return 0;
    var n = 0;
    for (var i = 0; i < d.items.length; i++) n += (+d.items[i].a || 0);
    return n;
  }
  function monthSaved(ym) {
    var n = 0;
    for (var k in S.days) if (k.slice(0, 7) === ym) n += daySaved(k);
    return n;
  }
  function totalSaved() {
    var n = 0;
    for (var k in S.days) n += daySaved(k);
    return n;
  }
  function noSpendTotal() {
    var n = 0;
    for (var k in S.days) if (S.days[k] && S.days[k].stamp) n++;
    return n;
  }
  function noSpendMonth(ym) {
    var n = 0;
    for (var k in S.days) if (k.slice(0, 7) === ym && S.days[k] && S.days[k].stamp) n++;
    return n;
  }
  function currentStreak() {
    var d = new Date();
    if (!(S.days[ymd(d)] && S.days[ymd(d)].stamp)) d = addDays(d, -1);
    var n = 0, guard = 0;
    while (guard++ < 400) {
      var k = ymd(d);
      if (S.days[k] && S.days[k].stamp) { n++; d = addDays(d, -1); } else break;
    }
    return n;
  }
  function bestStreak() {
    var keys = Object.keys(S.days).filter(function (k) { return S.days[k] && S.days[k].stamp; }).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      var d = parseYmd(k);
      if (!d) return;
      if (prev && dayDiff(prev, d) === 1) run += 1; else run = 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }
  function challengeDay() {
    var st = parseYmd(S.start) || new Date();
    return Math.max(1, dayDiff(st, new Date()) + 1);
  }
  function countKey(k) {
    var n = 0;
    for (var dk in S.days) {
      var d = S.days[dk];
      if (!d || !d.items) continue;
      for (var i = 0; i < d.items.length; i++) if (d.items[i].k === k) n++;
    }
    return n;
  }
  function stats() {
    var total = totalSaved();
    return {
      total: total,
      noSpend: noSpendTotal(),
      best: Math.max(bestStreak(), currentStreak()),
      coffee: countKey('coffee'),
      delivery: countKey('delivery'),
      elapsed: challengeDay()
    };
  }
  function levelInfo(total) {
    var i = 0;
    for (var j = 0; j < LEVELS.length; j++) if (total >= LEVELS[j].at) i = j;
    var cur = LEVELS[i], next = LEVELS[i + 1] || null;
    var span = next ? next.at - cur.at : 1;
    var got = total - cur.at;
    return {
      idx: i, cur: cur, next: next,
      pct: next ? Math.max(0, Math.min(1, got / span)) : 1,
      left: next ? Math.max(0, next.at - total) : 0
    };
  }

  /* ── 토스트 ── */
  var toastTimer = null;
  function toast(msg) {
    var t = el('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ── 뱃지 ── */
  function checkBadges() {
    var s = stats(), fresh = [];
    BADGES.forEach(function (b) {
      if (!S.badges[b.id] && b.ok(s)) {
        S.badges[b.id] = todayKey();
        fresh.push(b);
      }
    });
    if (fresh.length) {
      save();
      var names = fresh.map(function (b) { return b.e + ' ' + b.n; }).join(', ');
      setTimeout(function () {
        toast(fresh.length > 1 ? '새 뱃지 ' + fresh.length + '개! ' + names : '새 뱃지! ' + names);
      }, 420);
    }
    return fresh;
  }

  /* ── 오늘 탭 ── */
  function buildQuick() {
    var box = el('quickGrid');
    box.innerHTML = '';
    QUICK.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'qi';
      b.setAttribute('data-k', q.k);
      b.setAttribute('aria-label', q.name + ' ' + q.amt.toLocaleString('ko-KR') + '원 담기');
      b.innerHTML = '<span class="e" aria-hidden="true">' + q.e + '</span>' +
        '<span class="t"><b>' + q.name + '</b><span>' + won(q.amt) + '</span></span>';
      box.appendChild(b);
    });
    box.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.qi');
      if (!btn) return;
      var k = btn.getAttribute('data-k');
      var q = null;
      for (var i = 0; i < QUICK.length; i++) if (QUICK[i].k === k) q = QUICK[i];
      if (!q) return;
      addItem(q.k, q.name, q.amt, q.e, btn);
    });
  }

  function flyCoin(btn, amount) {
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'coin-fly';
    s.textContent = '+' + amount.toLocaleString('ko-KR') + '원';
    s.style.left = (r.left + r.width / 2) + 'px';
    s.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 950);
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }

  function addItem(key, name, amount, emoji, btn) {
    amount = Math.round(+amount || 0);
    if (!amount || amount < 1) { toast('금액을 1원 이상 넣어 주세요'); return; }
    if (amount > 100000000) amount = 100000000;
    var d = getDay(todayKey(), true);
    d.items.push({ id: uid(), k: key || 'custom', n: String(name || '아낀 돈').slice(0, 24), a: amount, e: emoji || '💰', ts: Date.now() });
    save();
    flyCoin(btn, amount);
    afterChange();
    checkBadges();
    toast(name + ' ' + won(amount) + ' 담았어요');
  }

  function afterChange() {
    renderHome();
    renderCalendar();
    renderGrowth();
    shareDirty = true;
  }

  function renderHome() {
    var now = new Date();
    el('topDate').textContent = '단단콩 · ' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' + DOW[now.getDay()] + '요일';
    var tk = todayKey();
    var tSaved = daySaved(tk);
    var ym = tk.slice(0, 7);
    var mSaved = monthSaved(ym);
    var pct = S.goal > 0 ? Math.min(1, mSaved / S.goal) : 0;

    el('todaySaved').textContent = won(tSaved);
    el('monthSaved').textContent = won(mSaved);
    el('goalBar').style.width = (pct * 100).toFixed(1) + '%';
    el('goalTxt').textContent = '목표 ' + won(S.goal) + ' · ' + Math.round(pct * 100) + '%';

    var fillH = pct * 118;
    var fill = el('jarFill');
    fill.setAttribute('height', fillH.toFixed(1));
    fill.setAttribute('y', (180 - fillH).toFixed(1));

    var day = challengeDay();
    var dayShown = Math.min(day, 30);
    el('dayNum').textContent = day > 30 ? '완주!' : day + '일차';
    el('dayLeft').textContent = day > 30
      ? '30일 챌린지를 끝까지 왔어요'
      : (30 - dayShown) + '일 남았어요';

    var circ = 2 * Math.PI * 25;
    el('ringBar').setAttribute('stroke-dasharray', circ.toFixed(2));
    el('ringBar').setAttribute('stroke-dashoffset', (circ * (1 - Math.min(1, dayShown / 30))).toFixed(2));

    var lv = levelInfo(totalSaved());
    el('levelChip').textContent = 'Lv.' + (lv.idx + 1) + ' ' + lv.cur.t;

    renderTodayList();
    renderStamp();
    var st = stats();
    el('sumStreak').textContent = currentStreak() + '일';
    el('sumMonthDays').textContent = noSpendMonth(ym) + '일';
    el('sumTotal').textContent = won(st.total);
  }

  function renderTodayList() {
    var d = S.days[todayKey()];
    var box = el('todayList');
    var empty = el('todayEmpty');
    box.innerHTML = '';
    if (!d || !d.items.length) {
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    d.items.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (it) {
      var li = document.createElement('li');
      var tm = new Date(it.ts);
      var e = it.e || '💰';
      li.innerHTML = '<span class="e" aria-hidden="true">' + e + '</span>' +
        '<span class="n"><b>' + escapeHtml(it.n) + '</b><small>' + pad(tm.getHours()) + ':' + pad(tm.getMinutes()) + '</small></span>' +
        '<strong>+' + it.a.toLocaleString('ko-KR') + '원</strong>';
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.setAttribute('aria-label', it.n + ' 삭제');
      del.textContent = '✕';
      del.addEventListener('click', function () {
        var day = getDay(todayKey());
        if (!day) return;
        day.items = day.items.filter(function (x) { return x.id !== it.id; });
        if (!day.items.length && !day.stamp) delete S.days[todayKey()];
        save();
        afterChange();
        toast('기록을 지웠어요');
      });
      li.appendChild(del);
      box.appendChild(li);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderStamp() {
    var d = S.days[todayKey()];
    var on = !!(d && d.stamp);
    var btn = el('stampBtn');
    btn.classList.toggle('on', on);
    el('stampIco').textContent = on ? '✔' : '✔';
    el('stampTitle').textContent = on ? '오늘 무지출 완료!' : '오늘 무지출 성공!';
    el('stampSub').textContent = on ? '도장이 찍혔어요 · 다시 누르면 취소' : '눌러서 오늘 도장 찍기';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /* ── 달력 탭 ── */
  var calY, calM;
  function initCal() {
    var n = new Date();
    calY = n.getFullYear();
    calM = n.getMonth();
  }
  function renderCalendar() {
    if (calY == null) initCal();
    var now = new Date();
    var tKey = todayKey();
    el('calTitle').textContent = calY + '년 ' + (calM + 1) + '월';
    var grid = el('calGrid');
    grid.innerHTML = '';
    var first = new Date(calY, calM, 1);
    var startDow = first.getDay();
    var daysIn = new Date(calY, calM + 1, 0).getDate();

    for (var i = 0; i < startDow; i++) {
      var b = document.createElement('div');
      b.className = 'cell blank';
      grid.appendChild(b);
    }
    for (var d = 1; d <= daysIn; d++) {
      (function (day) {
        var key = calY + '-' + pad(calM + 1) + '-' + pad(day);
        var rec = S.days[key];
        var cell = document.createElement('div');
        var cls = 'cell';
        if (key === tKey) cls += ' today';
        if (rec && rec.stamp) cls += ' stamp';
        if (key > tKey) cls += ' future';
        cell.className = cls;
        var html = '<span class="d">' + day + '</span>';
        if (rec && rec.stamp) html += '<span class="stampdot" aria-hidden="true">✔</span>';
        var amt = daySaved(key);
        if (amt > 0) html += '<span class="amt">' + shortWon(amt) + '</span>';
        cell.innerHTML = html;
        cell.setAttribute('aria-label', (calM + 1) + '월 ' + day + '일' + (rec && rec.stamp ? ' 무지출' : '') + (amt ? ' ' + won(amt) + ' 절약' : ''));
        grid.appendChild(cell);
      })(d);
    }

    var ym = calY + '-' + pad(calM + 1);
    var ms = monthSaved(ym);
    var md = noSpendMonth(ym);
    var daysCount = 0;
    for (var k in S.days) if (k.slice(0, 7) === ym && S.days[k].items.length) daysCount++;
    el('monthSum').innerHTML =
      '<div><b>' + md + '일</b><span>무지출 도장</span></div>' +
      '<div><b>' + (md ? Math.round(ms / md).toLocaleString('ko-KR') : 0) + '원</b><span>도장 하루 평균</span></div>' +
      '<div><b>' + won(ms) + '</b><span>이번 달 절약</span></div>';

    var pct = S.goal > 0 ? Math.min(1, ms / S.goal) : 0;
    el('calGoalTxt').textContent = '목표 ' + won(S.goal) + ' 중 ' + won(ms) + ' · ' + Math.round(pct * 100) + '%';
    el('calGoalBar').style.width = (pct * 100).toFixed(1) + '%';
  }

  /* ── 성장 탭 ── */
  function renderGrowth() {
    var st = stats();
    var lv = levelInfo(st.total);
    el('lvlEmoji').textContent = lv.cur.e;
    el('lvlNo').textContent = 'Lv.' + (lv.idx + 1);
    el('lvlTitle').textContent = lv.cur.t;
    el('lvlBar').style.width = (lv.pct * 100).toFixed(1) + '%';
    el('lvlNext').textContent = lv.next
      ? '다음 레벨 「' + lv.next.t + '」까지 ' + won(lv.left) + ' · 지금 ' + won(st.total)
      : '최고 레벨이에요 · ' + won(st.total) + ' 모았어요';

    var bg = el('badgeGrid');
    bg.innerHTML = '';
    var got = 0;
    BADGES.forEach(function (b) {
      var has = !!S.badges[b.id];
      if (has) got++;
      var div = document.createElement('div');
      div.className = 'badge ' + (has ? 'got' : 'locked');
      div.innerHTML = '<span class="be" aria-hidden="true">' + (has ? b.e : '🔒') + '</span>' +
        '<span class="bn">' + b.n + '</span>' +
        '<span class="bd">' + (has ? '획득' : b.c) + '</span>';
      div.title = b.n + ' — ' + b.c;
      bg.appendChild(div);
    });
    el('badgeCount').textContent = '· ' + got + '/' + BADGES.length;

    el('equivTotal').textContent = won(st.total);
    var lbox = el('equivList');
    lbox.innerHTML = '';
    EQUIV.forEach(function (q) {
      var cnt = Math.floor(st.total / q.u);
      var div = document.createElement('div');
      div.className = 'eq' + (cnt > 0 ? ' hit' : ' zero');
      var sub = cnt > 0 ? '지금 ' + cnt + '개 가능해요' : won(q.u - st.total) + ' 더 모으면 1개';
      div.innerHTML = '<span class="ee" aria-hidden="true">' + q.e + '</span>' +
        '<span class="en"><b>' + q.n + '</b><span>' + sub + '</span></span>' +
        '<span class="ec">' + (cnt > 0 ? cnt + '개' : '0개') + '</span>';
      lbox.appendChild(div);
    });

    var rb = el('roadmap');
    rb.innerHTML = '';
    LEVELS.forEach(function (L, i) {
      var reached = st.total >= L.at;
      var div = document.createElement('div');
      div.className = 'eq' + (reached ? ' hit' : ' zero');
      div.innerHTML = '<span class="ee" aria-hidden="true">' + (reached ? L.e : '🔒') + '</span>' +
        '<span class="en"><b>Lv.' + (i + 1) + ' ' + L.t + '</b><span>' + won(L.at) + '부터</span></span>' +
        '<span class="ec">' + (reached ? '완료' : '') + '</span>';
      rb.appendChild(div);
    });
  }

  /* ── 공유 카드 ── */
  var shareMode = 'today';
  var shareDirty = true;

  async function ensureFonts() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        document.fonts.load('400 40px Jua'),
        document.fonts.load('400 30px "Gowun Dodum"')
      ]);
      await document.fonts.ready;
    } catch (e) {}
  }

  function rr(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawJar(ctx, x, y, w, h, pct) {
    var jarW = w, jarH = h;
    var left = x, top = y;
    var bodyTop = top + jarH * 0.16;
    var bodyH = jarH * 0.80;
    ctx.save();
    // 그림자
    ctx.fillStyle = 'rgba(63,116,94,.10)';
    ctx.beginPath();
    ctx.ellipse(left + jarW / 2, top + jarH * 0.985, jarW * 0.36, jarH * 0.028, 0, 0, Math.PI * 2);
    ctx.fill();

    // 유리
    rr(ctx, left + jarW * 0.14, bodyTop, jarW * 0.72, bodyH, jarW * 0.14);
    ctx.fillStyle = 'rgba(250,255,252,.8)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(44,59,53,.16)';
    ctx.lineWidth = Math.max(2, jarW * 0.018);
    ctx.stroke();

    // 코인 채우기 (클립)
    ctx.save();
    rr(ctx, left + jarW * 0.14, bodyTop, jarW * 0.72, bodyH, jarW * 0.14);
    ctx.clip();
    var innerX = left + jarW * 0.14, innerW = jarW * 0.72;
    var innerBottom = bodyTop + bodyH;
    var innerH = bodyH - jarW * 0.10;
    var fh = innerH * Math.max(0, Math.min(1, pct));
    var fy = innerBottom - fh;
    var g = ctx.createLinearGradient(0, fy + fh, 0, fy);
    g.addColorStop(0, '#E9B23F');
    g.addColorStop(1, '#FFD98F');
    ctx.fillStyle = g;
    ctx.fillRect(innerX, fy, innerW, fh + 6);
    // 코인 동그라미
    var cr = innerW * 0.075;
    var rowN = 0;
    for (var cy0 = innerBottom - cr * 1.1; cy0 > fy + cr * 0.2; cy0 -= cr * 1.35) {
      for (var cx0 = innerX + (rowN % 2 ? cr : cr * 2); cx0 < innerX + innerW; cx0 += cr * 2.05) {
        ctx.beginPath();
        ctx.arc(cx0, cy0, cr, 0, Math.PI * 2);
        ctx.fillStyle = (Math.round(cx0 + cy0) % 3 === 0) ? 'rgba(255,232,175,.95)' : 'rgba(247,198,110,.95)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(198,141,30,.35)';
        ctx.lineWidth = Math.max(1, cr * 0.14);
        ctx.stroke();
      }
      rowN++;
    }
    // 표면 동전
    ctx.fillStyle = 'rgba(255,228,166,.95)';
    ctx.beginPath();
    ctx.ellipse(innerX + innerW * 0.62, fy, cr * 1.05, cr * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,141,30,.35)';
    ctx.stroke();
    // 유리 광
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    rr(ctx, left + jarW * 0.24, bodyTop + jarH * 0.06, jarW * 0.05, bodyH * 0.56, jarW * 0.03);
    ctx.fill();
    ctx.restore();

    // 뚜껑
    rr(ctx, left + jarW * 0.11, top + jarH * 0.06, jarW * 0.78, jarH * 0.11, jarH * 0.055);
    ctx.fillStyle = '#8FD3B2';
    ctx.fill();
    ctx.strokeStyle = '#5CB391';
    ctx.lineWidth = Math.max(2, jarW * 0.016);
    ctx.stroke();
    ctx.restore();
  }

  function makeCard() {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');

    var st = stats();
    var lv = levelInfo(st.total);
    var tk = todayKey();
    var tSaved = daySaved(tk);
    var ym = tk.slice(0, 7);
    var mSaved = monthSaved(ym);
    var streak = currentStreak();
    var isToday = shareMode === 'today';
    var amount = isToday ? tSaved : st.total;

    /* 배경 */
    var g = ctx.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, '#FFFCF4');
    g.addColorStop(.55, '#FBFEF9');
    g.addColorStop(1, '#E9F8F0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var rg = ctx.createRadialGradient(W * .92, H * .06, 10, W * .92, H * .06, W * .55);
    rg.addColorStop(0, 'rgba(255,222,150,.55)');
    rg.addColorStop(1, 'rgba(255,222,150,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    var rg2 = ctx.createRadialGradient(W * .06, H * .92, 10, W * .06, H * .92, W * .5);
    rg2.addColorStop(0, 'rgba(180,233,207,.5)');
    rg2.addColorStop(1, 'rgba(180,233,207,0)');
    ctx.fillStyle = rg2;
    ctx.fillRect(0, 0, W, H);

    /* 장식 동전 */
    ctx.save();
    for (var i = 0; i < 9; i++) {
      var cx = [70, 980, 130, 930, 1010, 60, 860, 200, 760][i];
      var cy = [250, 330, 700, 760, 980, 1080, 180, 1180, 1240][i];
      var r = [16, 12, 22, 15, 11, 18, 10, 13, 17][i];
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(233,178,63,.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(233,178,63,.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    /* 프레임 */
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    rr(ctx, 40, 40, W - 80, H - 80, 52);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    /* 브랜드 */
    ctx.fillStyle = 'rgba(87,105,95,.72)';
    ctx.font = '400 26px ' + F_B;
    ctx.fillText('단단콩 · 무지출 저금통', W / 2, 118);

    /* 날짜 */
    var now = new Date();
    ctx.fillStyle = 'rgba(138,155,146,.95)';
    ctx.font = '400 23px ' + F_B;
    ctx.fillText(dateLabel(now) + ' · 30일 챌린지 ' + Math.min(challengeDay(), 30) + '일차', W / 2, 160);

    /* 제목 */
    ctx.fillStyle = '#2C3B35';
    ctx.font = '400 66px ' + F_D;
    ctx.fillText(isToday ? (tSaved > 0 ? '오늘도 아꼈어요' : '오늘의 무지출') : '이만큼 모았어요', W / 2, 248);

    /* 금액 패널 */
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    rr(ctx, 92, 306, W - 184, 322, 44);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,1)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = isToday ? '#2E8763' : '#B98514';
    var amtTxt = Math.round(amount).toLocaleString('ko-KR');
    var size = amtTxt.length > 8 ? 108 : amtTxt.length > 6 ? 128 : 150;
    ctx.font = '400 ' + size + 'px ' + F_D;
    var amtW = ctx.measureText(amtTxt).width;
    var wonW = 0;
    ctx.save();
    ctx.font = '400 46px ' + F_D;
    wonW = ctx.measureText('원').width;
    ctx.restore();
    var startX = W / 2 - (amtW + wonW + 8) / 2;
    ctx.textAlign = 'left';
    ctx.font = '400 ' + size + 'px ' + F_D;
    ctx.fillText(amtTxt, startX, 452);
    ctx.font = '400 46px ' + F_D;
    ctx.fillText('원', startX + amtW + 10, 470);
    ctx.textAlign = 'center';

    ctx.fillStyle = 'rgba(87,105,95,.85)';
    ctx.font = '400 27px ' + F_B;
    ctx.fillText(isToday ? '오늘 참은 돈' : '지금까지 아낀 돈', W / 2, 566);

    /* 통계 3칸 */
    var stats3 = [
      { n: streak + '일', l: '연속 무지출' },
      { n: noSpendTotal() + '일', l: '무지출 데이' },
      { n: mSaved.toLocaleString('ko-KR') + '원', l: '이번 달 절약' }
    ];
    var pw = (W - 200 - 24) / 3;
    stats3.forEach(function (s, i) {
      var x = 100 + i * (pw + 12);
      ctx.save();
      ctx.fillStyle = 'rgba(240,249,244,.95)';
      rr(ctx, x, 632, pw, 146, 30);
      ctx.fill();
      ctx.strokeStyle = 'rgba(63,163,123,.14)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#2C3B35';
      var fs = s.n.length > 6 ? 34 : 40;
      ctx.font = '400 ' + fs + 'px ' + F_D;
      ctx.fillText(s.n, x + pw / 2, 690);
      ctx.fillStyle = 'rgba(138,155,146,.98)';
      ctx.font = '400 21px ' + F_B;
      ctx.fillText(s.l, x + pw / 2, 742);
    });

    /* 레벨 */
    ctx.fillStyle = '#B98514';
    ctx.font = '400 30px ' + F_D;
    ctx.fillText(lv.cur.e + '  Lv.' + (lv.idx + 1) + ' ' + lv.cur.t, W / 2, 828);

    /* 레벨 바 */
    ctx.save();
    ctx.fillStyle = 'rgba(63,116,94,.10)';
    rr(ctx, 150, 862, W - 300, 16, 8);
    ctx.fill();
    var bw = (W - 300) * lv.pct;
    if (bw > 3) {
      var bg2 = ctx.createLinearGradient(150, 0, 150 + (W - 300), 0);
      bg2.addColorStop(0, '#FFD98F');
      bg2.addColorStop(1, '#E9B23F');
      ctx.fillStyle = bg2;
      rr(ctx, 150, 862, bw, 16, 8);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(138,155,146,.98)';
    ctx.font = '400 21px ' + F_B;
    ctx.fillText(lv.next ? '다음 레벨까지 ' + won(lv.left) + ' · 이번 달 목표 ' + Math.round(Math.min(1, mSaved / S.goal) * 100) + '%' : '최고 레벨 · 이번 달 목표 ' + Math.round(Math.min(1, mSaved / S.goal) * 100) + '%', W / 2, 908);

    /* 이 돈이면 */
    var pick = EQUIV[0];
    for (var qi = EQUIV.length - 1; qi >= 0; qi--) {
      if (Math.floor(st.total / EQUIV[qi].u) >= 1) { pick = EQUIV[qi]; break; }
    }
    var cnt = Math.floor(st.total / pick.u);
    ctx.save();
    ctx.fillStyle = 'rgba(255,250,238,.95)';
    rr(ctx, 92, 946, W - 184, 116, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,178,63,.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#57695F';
    ctx.font = '400 26px ' + F_B;
    ctx.textAlign = 'left';
    var line = cnt >= 1
      ? '이 돈이면  ' + pick.e + '  ' + pick.n + '  ' + cnt + '개'
      : '이 돈이면  ' + pick.e + '  ' + pick.n + '  ' + Math.round((st.total / pick.u) * 100) + '%';
    ctx.fillText(line, 132, 1005);
    ctx.textAlign = 'center';

    /* 저금통 + 브랜드 */
    drawJar(ctx, 118, 1080, 190, 176, S.goal > 0 ? mSaved / S.goal : 0);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2C3B35';
    ctx.font = '400 34px ' + F_D;
    ctx.fillText(isToday && tSaved > 0 ? '한 번 더 참아 볼까요?' : '내일도 조금씩, 같이 해요', 344, 1140);
    ctx.fillStyle = 'rgba(138,155,146,.98)';
    ctx.font = '400 23px ' + F_B;
    ctx.fillText('광고 없음 · 회원가입 없음', 344, 1186);
    ctx.fillText('기록은 내 폰에만 저장돼요', 344, 1220);
    ctx.textAlign = 'center';

    /* 푸터 */
    ctx.fillStyle = 'rgba(138,155,146,.92)';
    ctx.font = '400 24px ' + F_B;
    ctx.fillText('dandankong95.github.io/dandan-nospend', W / 2, 1290);

    return cv;
  }

  var lastCard = null;

  async function renderShare() {
    try {
      await ensureFonts();
      var cv = makeCard();
      lastCard = cv;
      el('cardPreview').src = cv.toDataURL('image/png');
      shareDirty = false;
    } catch (e) {}
  }

  function caption() {
    var st = stats();
    var tk = todayKey();
    var tSaved = daySaved(tk);
    var ym = tk.slice(0, 7);
    if (shareMode === 'today') {
      var head = tSaved > 0 ? '오늘 ' + won(tSaved) + ' 아꼈어요 🌱' : '오늘 무지출 성공 🌱';
      return head + '\n무지출 ' + currentStreak() + '일째 · 이번 달 ' + won(monthSaved(ym)) + ' 모았어요'
        + '\n#무지출챌린지 #짠테크 #소확행저축 #단단콩';
    }
    return '무지출 챌린지 ' + Math.min(challengeDay(), 30) + '일째\n지금까지 ' + won(st.total) + ' 아꼈어요 💰'
      + '\n#무지출챌린지 #짠테크 #소확행저축 #단단콩';
  }

  function dataUrlBlob(cv) {
    var s = cv.toDataURL('image/png');
    var bin = atob(s.split(',')[1] || '');
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }

  function canvasBlob(cv) {
    return new Promise(function (resolve) {
      var settled = false;
      function finish(b) { if (settled) return; settled = true; clearTimeout(timer); resolve(b || dataUrlBlob(cv)); }
      var timer = setTimeout(function () { finish(null); }, 1500);
      try {
        cv.toBlob(function (b) { finish(b); }, 'image/png');
      } catch (e) {
        finish(null);
      }
    });
  }

  async function saveCanvas(cv, filename) {
    var blob = await canvasBlob(cv);
    if (!blob) { toast('이미지를 만들지 못했어요'); return; }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
    toast('이미지를 저장했어요 · 사진첩에서 확인해요');
  }

  async function shareCanvas(cv, filename, text) {
    var blob = await canvasBlob(cv);
    if (!blob) { toast('이미지를 만들지 못했어요'); return; }
    var file = null;
    try { file = new File([blob], filename, { type: 'image/png' }); } catch (e) {}
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (file && touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: text });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    await saveCanvas(cv, filename);
    copyText(text, '이미지를 저장했어요 · 문구도 복사했어요');
  }

  function copyText(txt, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        toast(msg || '문구를 복사했어요');
      }).catch(function () { legacyCopy(txt, msg); });
    } else {
      legacyCopy(txt, msg);
    }
  }
  function legacyCopy(txt, msg) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(msg || '문구를 복사했어요'); } catch (e) { toast('복사가 안 됐어요'); }
    ta.remove();
  }

  /* ── 탭 ── */
  function goTab(name) {
    ['today', 'cal', 'grow', 'share'].forEach(function (t) {
      var sec = el('tab-' + t);
      if (sec) sec.classList.toggle('active', t === name);
    });
    document.querySelectorAll('.nav button').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (name === 'cal') renderCalendar();
    if (name === 'grow') renderGrowth();
    if (name === 'share') renderShare();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── 설정 ── */
  function openSheet() {
    el('setStart').value = S.start;
    el('setGoal').value = String(S.goal);
    el('sheet').classList.add('show');
    el('sheet').setAttribute('aria-hidden', 'false');
  }
  function closeSheet() {
    el('sheet').classList.remove('show');
    el('sheet').setAttribute('aria-hidden', 'true');
  }
  function saveSettings() {
    var st = el('setStart').value;
    var d = parseYmd(st);
    if (d) {
      var t = new Date();
      var tomorrow = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
      if (d > tomorrow) { toast('시작일은 오늘까지만 고를 수 있어요'); return; }
      S.start = st;
    }
    var goal = Math.round(+(String(el('setGoal').value).replace(/[^\d]/g, '')) || 0);
    if (goal >= 1000) S.goal = Math.min(goal, 100000000);
    save();
    afterChange();
    closeSheet();
    toast('설정을 저장했어요');
  }
  function exportData() {
    try {
      var blob = new Blob([JSON.stringify({ app: 'dandan-nospend', exportedAt: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '무지출저금통_백업_' + todayKey() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
      toast('백업 파일을 내려받았어요');
    } catch (e) { toast('백업에 실패했어요'); }
  }
  function resetAll() {
    if (!confirm('모든 기록(도장·아낀 돈·뱃지)을 지울까요?\n지운 기록은 되돌릴 수 없어요.')) return;
    try { localStorage.removeItem(LS); } catch (e) {}
    S = defaultState();
    save();
    afterChange();
    closeSheet();
    toast('처음부터 다시 시작해요');
  }

  /* ── 이벤트 ── */
  document.querySelectorAll('.nav button').forEach(function (b) {
    b.addEventListener('click', function () { goTab(b.getAttribute('data-tab')); });
  });

  el('cusAdd').addEventListener('click', function () {
    var name = (el('cusName').value || '').trim();
    var amt = Math.round(+(String(el('cusAmt').value).replace(/[^\d]/g, '')) || 0);
    if (!name) name = '아낀 돈';
    if (!amt) { toast('금액을 숫자로 넣어 주세요'); el('cusAmt').focus(); return; }
    addItem('custom', name, amt, '💰', el('cusAdd'));
    el('cusName').value = '';
    el('cusAmt').value = '';
  });
  el('cusAmt').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); el('cusAdd').click(); }
  });
  el('cusName').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); el('cusAmt').focus(); }
  });

  el('stampBtn').addEventListener('click', function () {
    var tk = todayKey();
    var d = getDay(tk, true);
    d.stamp = !d.stamp;
    if (!d.items.length && !d.stamp) delete S.days[tk];
    save();
    afterChange();
    if (d.stamp) {
      toast('오늘 무지출 도장! 이번 달 ' + noSpendMonth(tk.slice(0, 7)) + '일째 🎉');
      checkBadges();
    } else {
      toast('도장을 취소했어요');
    }
  });

  el('calPrev').addEventListener('click', function () {
    calM--; if (calM < 0) { calM = 11; calY--; }
    renderCalendar();
  });
  el('calNext').addEventListener('click', function () {
    calM++; if (calM > 11) { calM = 0; calY++; }
    renderCalendar();
  });
  el('calGoalEdit').addEventListener('click', openSheet);

  el('openSettings').addEventListener('click', openSheet);
  el('closeSheet').addEventListener('click', closeSheet);
  el('sheet').addEventListener('click', function (e) { if (e.target === el('sheet')) closeSheet(); });
  el('saveSettings').addEventListener('click', saveSettings);
  el('exportBtn').addEventListener('click', exportData);
  el('resetBtn').addEventListener('click', resetAll);

  document.querySelectorAll('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      shareMode = b.getAttribute('data-mode');
      document.querySelectorAll('.seg button').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderShare();
    });
  });

  el('shareBtn').addEventListener('click', async function () {
    try {
      if (!lastCard || shareDirty) await renderShare();
      if (!lastCard) { toast('카드를 만들지 못했어요 · 잠시 뒤 다시 눌러 주세요'); return; }
      var name = '무지출저금통_' + (shareMode === 'today' ? '오늘인증' : '누적자랑') + '_' + todayKey() + '.png';
      await shareCanvas(lastCard, name, caption());
    } catch (e) {
      toast('카드 저장에 실패했어요 · ' + (e && e.message ? e.message : '다시 눌러 주세요'));
    }
  });
  el('copyBtn').addEventListener('click', function () { copyText(caption()); });
  el('shareAppBtn').addEventListener('click', function () {
    var url = 'https://dandankong95.github.io/dandan-nospend/';
    var txt = '오늘 참은 돈이 쌓이는 무지출 저금통 같이 해요 🌱 30일 무지출 챌린지 · 도장 달력 · 인증 카드까지 무료';
    if (navigator.share) {
      navigator.share({ title: '무지출 저금통', text: txt, url: url }).catch(function () {});
    } else {
      copyText(txt + '\n' + url, '링크를 복사했어요');
    }
  });

  // 자정 넘어 날짜가 바뀌면 다시 그리기
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { renderHome(); renderCalendar(); shareDirty = true; }
  });

  /* ── 시작 ── */
  buildQuick();
  renderHome();
  renderCalendar();
  renderGrowth();
  save();

  // PWA 서비스워커
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
