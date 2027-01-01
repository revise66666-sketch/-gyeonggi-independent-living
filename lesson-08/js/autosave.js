/* ============================================================================
   경기온라인학교 「내일을 여는 독립생활 준비, 실천편」 — 1~12차시 공용 자동 저장 모듈
   (2026-12-31 · work/_autosave_kit/autosave.js)

   ■ 학생이 하는 일 (딱 한 번)
     - 메인 허브(hub_web.html)에서 자기 번호(1번~15번)를 한 번 누르면
       → 모든 차시 링크에 ?student=3번 이 붙고, 이 기기에도 기억(localStorage)된다.
     - 번호를 아직 안 골랐으면 결과 카드가 열릴 때 큰 [1번~15번] 버튼 창이 한 번 뜬다. 탭 한 번이면 끝.
   ■ 그다음은 무클릭 자동
     - 결과 카드(RC.open)가 열리면 → 점수·별점·요약·한 줄 기록을 계산해
       Apps Script 웹 앱(/exec)으로 자동 전송 → 결과 카드 맨 위에 상태 배지가 보인다.
         ⏳ 선생님 시트에 저장 중…   →   ✅ 자동으로 저장됐어요!
     - 전송 뒤 doGet(JSONP)으로 "시트에 그 기록이 실제로 들어갔는지"를 확인한다.
     - 오프라인이거나 실패하면 localStorage 대기열에 보관했다가 연결되면 다시 보낸다.
     - ENDPOINT 가 비어 있으면 '연결 전(이 기기에만 저장)' 모드로 에러 없이 동작한다.
   ■ 기존 기능(결과 카드 PNG 저장 · 한 줄 점수 복사)은 손대지 않는다.

   ■ 차시에 붙이는 방법 (core.js 다음 줄 + 맨 아래 한 줄)
       <script src="js/core.js"></script>
       <script src="js/autosave.js"></script>
       ...
       <script>window.addEventListener('DOMContentLoaded', function () { AutoSave.install(12); });</script>
     - 차시 번호는 생략해도 된다(주소의 lesson12 / 제목의 "12차시"에서 자동 인식).
     - 점수·별점·요약 규칙은 work/_form_setup/submit_helper.js 와 같은 식을 그대로 쓴다.
   ============================================================================ */
(function (global) {
  'use strict';

  var CONFIG = {
    // ▼▼▼ Apps Script 배포 후 나온 웹 앱 주소(끝이 /exec)를 여기에 붙여넣으세요. 비어 있으면 데모(로컬 저장) 모드. ▼▼▼
    ENDPOINT: 'https://script.google.com/macros/s/AKfycbybUytm7Yi9VianvELhBlXOBhJ6-q_2a7LC_yyrVDVOquoLt-wyBEh5PAxnSGhGoFwYdw/exec',
    // 훈재이(pack_site.py --endpoint ...)가 사이트를 만들 때는 각 차시 js/autosave.js 맨 위에
    //   window.AUTOSAVE_ENDPOINT = 'https://.../exec';
    // 한 줄을 넣어 준다. 그 값이 위 ENDPOINT 보다 우선한다.
    STUDENT_COUNT: 15,      // 현황판 A5:A19 (1번~15번)
    TOKEN: '',              // Code.gs 의 SHARED_TOKEN 과 같게 (둘 다 비우면 사용 안 함)
    CHECK_TRIES: 3,         // 전송 후 "시트에 들어갔는지" 확인 횟수
    CHECK_GAP_MS: 1200,     // 확인 간격
    RETRY_MS: 15000,        // 대기열 자동 재시도 간격
    MAX_TRIES: 8            // 대기열 항목 최대 재시도 횟수
  };

  var K = {
    student: 'autosave:student',
    roster: 'autosave:roster',
    queue: 'autosave:queue',
    done: function (s, n) { return 'autosave:done:' + s + ':' + n; }
  };

  var ctx = {
    installed: false, lessonNo: 0, rc: null,
    state: 'idle', detail: '', payload: null,
    sending: false, pending: false, flushing: false,
    internal: false, nameTimer: null, picker: null, ticker: null
  };

  /* ------------------------------------------------------------- 작은 도구 */
  function enc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function storeGet(k) { try { return global.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { global.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function readJSON(k, def) {
    var raw = storeGet(k);
    if (raw == null || raw === '') return def;
    try { return JSON.parse(raw); } catch (e) { return def; }
  }
  function writeJSON(k, v) { storeSet(k, JSON.stringify(v)); }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function nowISO() { return new Date().toISOString(); }
  function hhmm(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var h = d.getHours(), ap = h < 12 ? '오전' : '오후', hh = h % 12 || 12;
    var mm = String(d.getMinutes()).padStart(2, '0');
    return ap + ' ' + hh + ':' + mm;
  }

  /** '3' · ' 3번 ' → '3번'  /  이름은 그대로 */
  function normStudent(v) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!s) return '';
    if (/^\d{1,3}$/.test(s)) return parseInt(s, 10) + '번';
    return s;
  }
  function normalizeName(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }

  function endpoint() {
    var v = (global.AUTOSAVE_ENDPOINT != null ? global.AUTOSAVE_ENDPOINT : CONFIG.ENDPOINT) || '';
    return String(v).replace(/^\s+|\s+$/g, '');
  }

  function roster() {
    var list = readJSON(K.roster, null);
    if (Array.isArray(list) && list.length) {
      var out = list.map(function (x) { return normStudent(x); }).filter(function (x) { return !!x; });
      if (out.length) return out;
    }
    var def = [];
    for (var i = 1; i <= CONFIG.STUDENT_COUNT; i++) def.push(i + '번');
    return def;
  }

  function urlParam(name) {
    try {
      var q = String(global.location.search || '').replace(/^\?/, '');
      if (!q) return '';
      var parts = q.split('&');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        if (decodeURIComponent(kv[0] || '') === name) return decodeURIComponent((kv.slice(1).join('=') || '').replace(/\+/g, ' '));
      }
    } catch (e) { /* ignore */ }
    return '';
  }

  function getStudent() { return normStudent(storeGet(K.student) || ''); }

  /** 주소(?student= / ?name=) → 이 기기에 저장된 번호 → 지금 결과 카드에 적힌 이름 순서로 찾는다 */
  function resolveStudent(rc) {
    rc = rc || ctx.rc;
    var q = normStudent(urlParam('student') || urlParam('name') || '');
    if (q) { storeSet(K.student, q); return q; }
    var st = getStudent();
    if (st) return st;
    try {
      if (rc && typeof rc.name === 'function') {
        var n = normStudent(rc.name());
        if (n) { storeSet(K.student, n); return n; }
      }
    } catch (e) { /* ignore */ }
    return '';
  }

  function findRC() {
    try { if (typeof RC !== 'undefined' && RC) return RC; } catch (e) { /* ignore */ }
    return global.RC || null;
  }

  /* --------------------------------------------- 점수·별점·요약 (submit_helper.js 와 같은 규칙) */
  // 점수(0~100) = 상황 연습 반영률 × 70 + 실전 시뮬레이션 별점 반영률 × 30
  function scoreOf(agg) {
    var sit = agg.total ? (agg.done / agg.total) : 0;
    var sims = agg.sims || [];
    var max = sims.length * 3, got = 0;
    for (var i = 0; i < sims.length; i++) got += (sims[i].stars || 0);
    var sim = max ? (got / max) : 0;
    return Math.round(sit * 70 + sim * 30);
  }
  // 별점·등급(★★★) = 실전 시뮬레이션 별점 합 ÷ 만점(개수×3) : 85%↑ ★★★ · 50%↑ ★★☆ · 1개라도 ★☆☆
  function starsOf(agg) {
    var sims = agg.sims || [];
    var max = sims.length * 3, got = 0;
    for (var i = 0; i < sims.length; i++) got += (sims[i].stars || 0);
    var ratio = max ? (got / max) : 0;
    if (ratio >= 0.85) return '★★★';
    if (ratio >= 0.5) return '★★☆';
    if (got > 0) return '★☆☆';
    return '';
  }
  // 완료 활동 요약 = "상황 20/20 · 실전 5/5"
  function summaryOf(agg) {
    return '상황 ' + agg.done + '/' + agg.total + ' · 실전 ' + (agg.simDone || 0) + '/' + ((agg.sims || []).length);
  }

  function payloadFor(rc, lessonNo) {
    rc = rc || ctx.rc;
    var agg = rc.agg();
    var student = normStudent((agg && agg.name) || (typeof rc.name === 'function' ? rc.name() : '')) || getStudent();
    var line = (rc && typeof rc.line === 'function') ? rc.line(agg) : '';
    return {
      student: student,
      lesson: lessonNo + '차시',
      lessonNo: lessonNo,
      score: scoreOf(agg) + '점',
      stars: starsOf(agg),
      summary: summaryOf(agg),
      line: String(line || ''),
      note: '',
      token: CONFIG.TOKEN || '',
      ts: nowISO(),
      app: 'autosave/1.0'
    };
  }

  function sigOf(p) {
    return [p.student, p.lesson, p.score, p.stars, p.summary, p.line].join('\u0001');
  }

  /* --------------------------------------------------------------- 저장 기록 */
  function saveDone(p, sent) {
    writeJSON(K.done(p.student, p.lessonNo), {
      at: nowISO(), sent: !!sent,
      student: p.student, lessonNo: p.lessonNo, lesson: p.lesson,
      score: p.score, stars: p.stars, summary: p.summary, line: p.line,
      sig: sigOf(p)
    });
  }

  /* ----------------------------------------------------------- 전송 + 확인 */
  // 1) POST  : mode:'no-cors' + text/plain → CORS 사전요청 없이 그대로 찌른다. 응답 내용은 읽지 못한다.
  function postRaw(p) {
    if (typeof fetch !== 'function') return Promise.resolve(false);
    var ep = endpoint();
    if (!ep) return Promise.resolve(false);
    try {
      var pr = fetch(ep, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-store',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(p),
        keepalive: true
      });
      return new Promise(function (resolve) {
        var done = false;
        var timer = setTimeout(function () { if (!done) { done = true; resolve(false); } }, 12000);
        pr.then(function () { if (!done) { done = true; clearTimeout(timer); resolve(true); } },
                function () { if (!done) { done = true; clearTimeout(timer); resolve(false); } });
      });
    } catch (e) { return Promise.resolve(false); }
  }

  // 2) 확인 : doGet?action=check 를 JSONP <script> 로 불러 "그 줄이 시트에 있는지"를 읽는다.
  function jsonpCheck(p) {
    return new Promise(function (resolve) {
      var ep = endpoint();
      if (!ep) return resolve('error');
      var cb = '__autosave_cb_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
      var s = document.createElement('script');
      var done = false;
      function finish(v) {
        if (done) return;
        done = true;
        try { delete global[cb]; } catch (e) { global[cb] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
        resolve(v);
      }
      global[cb] = function (res) {
        if (res && res.ok && res.match) finish('match');
        else if (res && res.ok && res.found) finish('old');
        else finish('none');
      };
      s.onerror = function () { finish('error'); };
      s.async = true;
      s.src = ep + (ep.indexOf('?') >= 0 ? '&' : '?') +
        'action=check&student=' + enc(p.student) + '&lesson=' + enc(p.lesson) +
        '&line=' + enc(p.line) + '&callback=' + cb + '&_=' + Date.now();
      (document.head || document.documentElement).appendChild(s);
      setTimeout(function () { finish('timeout'); }, 9000);
    });
  }

  function confirmSaved(p) {
    var attempt = 0;
    function step() {
      return jsonpCheck(p).then(function (r) {
        if (r === 'match') return 'confirmed';
        if (r === 'error' || r === 'timeout') return 'unknown';
        attempt++;
        if (attempt < CONFIG.CHECK_TRIES) return delay(CONFIG.CHECK_GAP_MS).then(step);
        return 'none';
      });
    }
    return step();
  }

  /** 반환: 'confirmed' | 'posted'(보냈고 확인은 못 함) | 'unconfirmed' | 'failed' */
  function transmit(p) {
    return postRaw(p).then(function (sent) {
      if (!sent) return 'failed';
      return confirmSaved(p).then(function (c) {
        if (c === 'confirmed') return 'confirmed';
        if (c === 'unknown') return 'posted';
        return 'unconfirmed';
      });
    });
  }

  /* ----------------------------------------------------------- 대기열(오프라인) */
  function queueList() {
    var q = readJSON(K.queue, []);
    return Array.isArray(q) ? q : [];
  }
  function enqueue(p) {
    var q = queueList();
    var sig = sigOf(p), found = false;
    for (var i = 0; i < q.length; i++) {
      if (q[i] && q[i].p && sigOf(q[i].p) === sig) { found = true; break; }
    }
    if (!found) q.push({ p: p, at: nowISO(), tries: 0 });
    writeJSON(K.queue, q.slice(-30));
  }
  function flush() {
    if (ctx.flushing) return Promise.resolve(0);
    var q = queueList();
    if (!q.length || !endpoint()) return Promise.resolve(0);
    ctx.flushing = true;
    var remaining = [], okCount = 0;
    var chain = Promise.resolve();
    q.forEach(function (item) {
      chain = chain.then(function () {
        if (!item || !item.p) return;
        if ((item.tries || 0) >= CONFIG.MAX_TRIES) { remaining.push(item); return; }
        item.tries = (item.tries || 0) + 1;
        return transmit(item.p).then(function (r) {
          if (r === 'confirmed' || r === 'posted') {
            saveDone(item.p, true);
            okCount++;
            if (item.p.student === getStudent() && item.p.lessonNo === ctx.lessonNo && ctx.state !== 'ok') {
              setState('ok', item.p);
            }
          } else {
            remaining.push(item);
          }
        });
      });
    });
    return chain.then(function () {
      writeJSON(K.queue, remaining);
      ctx.flushing = false;
      return okCount;
    }, function () { ctx.flushing = false; return okCount; });
  }

  /* -------------------------------------------------------------- 화면: CSS */
  function ensureStyle() {
    if (document.getElementById('asStyle')) return;
    var css =
      '.as-badge{display:flex;align-items:center;gap:9px;flex:none;margin:2px 22px 8px;padding:11px 14px;border-radius:14px;' +
        'font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;' +
        'font-size:14px;font-weight:800;line-height:1.35;letter-spacing:-.02em;background:#EEF4FF;color:#1B64DA;' +
        'border:1.5px solid #D5E5FF;box-shadow:none;}' +
      '.as-badge .as-ico{font-size:18px;line-height:1;flex:none;}' +
      '.as-badge .as-txt{min-width:0;flex:1 1 auto;}' +
      '.as-badge .as-sub{display:block;margin-top:2px;font-size:11.5px;font-weight:700;opacity:.78;}' +
      '.as-badge.ok{background:#E3F8F4;color:#00876F;border-color:#B5E3D9;}' +
      '.as-badge.warn{background:#FFF4DE;color:#8A5A00;border-color:#F3D9A2;}' +
      '.as-badge.gray{background:#F2F4F7;color:#4E5968;border-color:#E3E7EC;}' +
      '.as-badge[data-pick="1"]{cursor:pointer;}' +
      '@media (max-width:860px){.as-badge{margin:2px 16px 8px;font-size:13px;padding:9px 12px;}}' +
      /* 학생 번호 고르기 창 */
      '.as-picker{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:16px;' +
        'background:rgba(8,10,16,.66);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}' +
      '.as-picker-card{width:min(600px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;background:#fff;color:#191F28;' +
        'border-radius:26px;padding:22px 18px 20px;box-shadow:0 24px 70px rgba(0,0,0,.4);text-align:center;' +
        'font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;letter-spacing:-.02em;}' +
      '.as-pk-top{display:flex;align-items:center;justify-content:space-between;margin:0 4px 4px;}' +
      '.as-pk-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:#EEF4FF;color:#1B64DA;font-size:12.5px;font-weight:800;}' +
      '.as-pk-x{flex:none;width:42px;height:42px;border:0;border-radius:50%;background:#F2F4F7;color:#4E5968;font-size:17px;font-weight:800;cursor:pointer;}' +
      '.as-pk-h{margin:8px 0 0;font-size:clamp(22px,5.6vw,28px);font-weight:800;letter-spacing:-.035em;color:#191F28;}' +
      '.as-pk-p{margin:8px 0 0;font-size:14px;line-height:1.5;font-weight:600;color:#4E5968;}' +
      '.as-pk-grid{margin-top:16px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;}' +
      '.as-pk-b{min-height:62px;border:2px solid #E3E7EC;border-radius:16px;background:#F7F9FB;color:#191F28;font-size:21px;font-weight:800;' +
        'letter-spacing:-.02em;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .1s ease,background .15s ease,border-color .15s ease;}' +
      '.as-pk-b:hover{background:#EEF4FF;border-color:#B8D3FF;}' +
      '.as-pk-b:active{transform:scale(.95);}' +
      '.as-pk-b[data-on="1"]{background:#1B64DA;border-color:#1B64DA;color:#fff;}' +
      '.as-pk-b:focus-visible{outline:3px solid #3182F6;outline-offset:2px;}' +
      '@media (max-width:520px){.as-pk-grid{grid-template-columns:repeat(3,minmax(0,1fr));}.as-pk-b{min-height:58px;font-size:20px;}}' +
      '@media (prefers-reduced-motion: reduce){.as-pk-b{transition:none;}}';
    var st = document.createElement('style');
    st.id = 'asStyle';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------------------------------------------------------- 화면: 상태 배지 */
  var MESSAGE = {
    idle:        { ico: '⏳', text: '선생님 시트에 저장 중…', cls: '' },
    sending:     { ico: '⏳', text: '선생님 시트에 저장 중…', cls: '' },
    need:        { ico: '👇', text: '내 번호를 골라 주세요', cls: 'warn' },
    ok:          { ico: '✅', text: '자동으로 저장됐어요!', cls: 'ok' },
    posted:      { ico: '✅', text: '보냈어요! 잠시 뒤 시트에 반영돼요', cls: 'ok' },
    unconfirmed: { ico: '⏳', text: '저장 확인 중… 조금 뒤 다시 확인할게요', cls: '' },
    offline:     { ico: '📴', text: '연결이 끊겨 기기에 보관했어요 · 연결되면 다시 보내요', cls: 'warn' },
    local:       { ico: '💾', text: '이 기기에 저장됐어요 (선생님 시트 연결 전)', cls: 'gray' }
  };

  function stateSub() {
    var p = ctx.payload;
    if (!p) return '';
    if (ctx.state === 'ok' || ctx.state === 'posted') return p.student + ' · ' + p.lesson + ' · ' + hhmm(nowISO());
    if (ctx.state === 'sending' || ctx.state === 'unconfirmed' || ctx.state === 'offline') return p.student + ' · ' + p.lesson;
    if (ctx.state === 'local') return p.student + ' · ' + p.lesson;
    if (ctx.state === 'need') return endpoint() ? '번호를 고르면 바로 선생님 시트로 보내요' : '번호를 고르면 이 기기에 저장해요';
    return '';
  }

  function renderBadge() {
    var card = document.querySelector('.rc-card');
    if (!card) return;
    var b = document.getElementById('asBadge');
    if (!b) {
      b = document.createElement('div');
      b.id = 'asBadge';
      var top = card.querySelector('.rc-top');
      if (top && top.parentNode === card) card.insertBefore(b, top.nextSibling);
      else card.insertBefore(b, card.firstChild);
    }
    var m = MESSAGE[ctx.state] || MESSAGE.idle;
    var sub = stateSub();
    b.className = 'as-badge ' + (m.cls || '');
    b.setAttribute('role', 'status');
    b.setAttribute('aria-live', 'polite');
    if (ctx.state === 'need') b.setAttribute('data-pick', '1'); else b.removeAttribute('data-pick');
    b.innerHTML = '<span class="as-ico" aria-hidden="true">' + m.ico + '</span><span class="as-txt">' +
      escHtml(m.text) + (sub ? '<span class="as-sub">' + escHtml(sub) + '</span>' : '') + '</span>';
    if (ctx.state === 'need') {
      b.onclick = function () { openPicker(); };
    } else {
      b.onclick = null;
    }
  }

  function setState(state, payload) {
    ctx.state = state;
    if (payload) ctx.payload = payload;
    renderBadge();
  }

  /* -------------------------------------------------------- 화면: 번호 고르기 창 */
  function openPicker() {
    if (ctx.picker) return;
    ensureStyle();
    var list = roster();
    var cur = getStudent();
    var wrap = document.createElement('div');
    wrap.className = 'as-picker';
    wrap.id = 'asPicker';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', '내 번호 고르기');
    wrap.innerHTML =
      '<div class="as-picker-card">' +
        '<div class="as-pk-top"><span class="as-pk-chip">👋 잠깐!</span>' +
          '<button type="button" class="as-pk-x" aria-label="닫기">✕</button></div>' +
        '<h2 class="as-pk-h">내 번호를 골라 주세요</h2>' +
        '<p class="as-pk-p">한 번만 고르면 오늘은 계속 기억해요.<br>' +
          (endpoint() ? '누르면 선생님 시트에 바로 저장돼요.' : '누르면 이 기기에 저장돼요 (선생님 시트 연결 전).') + '</p>' +
        '<div class="as-pk-grid">' + list.map(function (s) {
          return '<button type="button" class="as-pk-b" data-s="' + escHtml(s) + '"' + (s === cur ? ' data-on="1"' : '') + '>' + escHtml(s) + '</button>';
        }).join('') + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    ctx.picker = wrap;
    wrap.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t === wrap) { closePicker(); return; }
      var b = t && t.closest ? t.closest('.as-pk-b') : null;
      if (b) { chooseStudent(b.getAttribute('data-s')); return; }
      var x = t && t.closest ? t.closest('.as-pk-x') : null;
      if (x) closePicker();
    });
    var first = wrap.querySelector('.as-pk-b');
    if (first && first.focus) { try { first.focus(); } catch (e) { /* ignore */ } }
  }

  function closePicker() {
    if (!ctx.picker) return;
    if (ctx.picker.parentNode) ctx.picker.parentNode.removeChild(ctx.picker);
    ctx.picker = null;
  }

  function applyName(v) {
    ctx.internal = true;
    try {
      if (ctx.rc && typeof ctx.rc.setName === 'function') ctx.rc.setName(v);
      var inp = document.getElementById('rcName');
      if (inp) inp.value = v;
    } catch (e) { /* UI만 못 바꾸는 경우 — 기존 기능은 그대로 */ }
    ctx.internal = false;
  }

  function chooseStudent(s) {
    s = normStudent(s);
    if (!s) return;
    storeSet(K.student, s);
    closePicker();
    applyName(s);
    submit(true);
  }

  /* ----------------------------------------------------------------- 자동 전송 */
  function submit(force) {
    var rc = ctx.rc;
    if (!rc) return;
    var p = payloadFor(rc, ctx.lessonNo);
    if (!p.student) {
      ctx.payload = null;
      ctx.state = 'need';
      renderBadge();
      return;
    }
    if (ctx.sending) { ctx.pending = true; return; }

    var sig = sigOf(p);
    var done = readJSON(K.done(p.student, p.lessonNo), null);

    if (!endpoint()) {                                   // 연결 전(데모) 모드 — 에러 없이 로컬 저장
      if (!done || done.sig !== sig || done.sent) saveDone(p, false);
      setState('local', p);
      return;
    }
    if (!force && done && done.sent && done.sig === sig) { setState('ok', p); return; }

    ctx.sending = true;
    ctx.pending = false;
    setState('sending', p);

    transmit(p).then(function (r) {
      ctx.sending = false;
      if (r === 'confirmed' || r === 'posted') {
        saveDone(p, true);
        setState(r === 'confirmed' ? 'ok' : 'posted', p);
      } else if (r === 'unconfirmed') {
        enqueue(p);
        setState('unconfirmed', p);
      } else {
        enqueue(p);
        setState('offline', p);
      }
      // 보내는 동안 이름이 바뀌는 등 내용이 달라졌으면 최신 내용으로 한 번 더
      var after = payloadFor(rc, ctx.lessonNo);
      if (after.student && (sigOf(after) !== sig || ctx.pending)) { ctx.pending = false; submit(true); }
    }).catch(function () {
      ctx.sending = false;
      enqueue(p);
      setState('offline', p);
    });
  }

  /* 결과 카드가 열린 직후 */
  function afterOpen() {
    if (!ctx.installed) return;
    ensureStyle();
    var rc = ctx.rc;
    var stu = resolveStudent(rc);
    if (stu) {
      var cur = '';
      try { cur = normStudent(rc.name()); } catch (e) { cur = ''; }
      if (cur !== stu) applyName(stu);
    }
    if (!stu) {
      ctx.payload = null;
      ctx.state = 'need';
      renderBadge();
      openPicker();
      return;
    }
    var p = payloadFor(rc, ctx.lessonNo);
    var done = readJSON(K.done(p.student, p.lessonNo), null);
    var same = !!(done && done.sig === sigOf(p));
    if (same && done.sent) { setState('ok', p); return; }
    if (same && !done.sent && !endpoint()) { setState('local', p); return; }
    submit(false);
  }

  /* 결과 카드의 이름 칸을 학생이 직접 고쳤을 때 (0.8초 뒤 반영) */
  function onNameEdited(v) {
    clearTimeout(ctx.nameTimer);
    ctx.nameTimer = setTimeout(function () {
      var s = normStudent(v);
      if (!s) return;
      if (getStudent() === s) return;
      storeSet(K.student, s);
      if (!document.querySelector('.rc-card')) return;   // 카드가 닫혀 있으면 저장만
      if (ctx.state === 'need') { closePicker(); }
      submit(true);
    }, 800);
  }

  /* ------------------------------------------------------------------- 설치 */
  function detectLessonNo() {
    var m = String(global.location.pathname || '').match(/lesson[-_ ]?0?(\d{1,2})/i);
    if (m) return parseInt(m[1], 10);
    m = String(document.title || '').match(/(\d{1,2})\s*차시/);
    if (m) return parseInt(m[1], 10);
    return 0;
  }

  function toLessonNo(x) {
    var n = parseInt(x, 10);
    return (n >= 1 && n <= 12) ? n : 0;
  }

  function install(lessonNo, rc) {
    rc = rc || findRC();
    if (!rc) return false;
    if (ctx.installed) return true;
    ctx.rc = rc;
    ctx.lessonNo = toLessonNo(lessonNo) || detectLessonNo();
    if (!ctx.lessonNo) return false;
    ctx.installed = true;

    if (typeof rc.open === 'function') {
      var _open = rc.open;
      rc.open = function () {
        var r = _open.apply(this, arguments);
        try { afterOpen(); } catch (e) { /* 배지만 못 붙는 경우 — 기존 기능은 그대로 */ }
        return r;
      };
    }
    if (typeof rc.setName === 'function') {
      var _setName = rc.setName;
      rc.setName = function (v) {
        var r = _setName.apply(this, arguments);
        try { if (!ctx.internal) onNameEdited(v); } catch (e) { /* ignore */ }
        return r;
      };
    }

    // 시작할 때: 주소·저장된 번호를 이 차시 이름 칸에도 채워 둔다(결과 카드에 바로 보이게)
    try {
      var stu = resolveStudent(rc);
      if (stu) {
        var cur = normStudent(rc.name ? rc.name() : '');
        if (cur !== stu) applyName(stu);
      }
    } catch (e) { /* ignore */ }

    global.addEventListener('online', function () { flush(); });
    if (queueList().length) setTimeout(function () { flush(); }, 600);
    if (ctx.ticker) clearInterval(ctx.ticker);
    ctx.ticker = setInterval(function () { if (queueList().length) flush(); }, CONFIG.RETRY_MS);
    return true;
  }

  global.AutoSave = {
    CONFIG: CONFIG,
    install: install,
    configure: function (o) {
      if (!o) return;
      if (typeof o.ENDPOINT === 'string') CONFIG.ENDPOINT = o.ENDPOINT;
      if (typeof o.TOKEN === 'string') CONFIG.TOKEN = o.TOKEN;
    },
    endpoint: endpoint,
    getStudent: getStudent,
    setStudent: function (s) { s = normStudent(s); if (s) storeSet(K.student, s); return s; },
    roster: roster,
    chooseStudent: chooseStudent,
    openPicker: openPicker,
    closePicker: closePicker,
    submit: function () { submit(true); },
    flush: flush,
    queue: queueList,
    state: function () { return ctx.state; },
    payloadFor: function (rc, n) { return payloadFor(rc || ctx.rc, n || ctx.lessonNo); },
    scoreOf: scoreOf, starsOf: starsOf, summaryOf: summaryOf,
    _ctx: ctx
  };
})(window);
