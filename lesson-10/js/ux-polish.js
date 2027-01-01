/* ============================================================
   ux-polish.js — 1~12차시 공용 UX 폴리시 (원칙 5: 게임 효과음 + 모바일 진동 + 통합 음소거)
   --------------------------------------------------------------------------
   · 외부 mp3 없이 Web Audio로 짧은 게임 효과음을 합성한다.
       톡(pop) · 담기(plop) · 정답(chime) · 오답(buzz) · 반짝(sparkle) · 환호(fanfare)
   · 각 차시 core.js 의 Snd(Web Audio)가 있으면 같은 음색으로 자연스럽게 연결한다.
       Snd.tap/click → 톡, Snd.pop/drop → 담기, Snd.ok → 정답, Snd.err/broken → 오답,
       Snd.ping/heart/love → 반짝, Snd.fanfare → 환호
     (원래 Snd 에서 쓰던 알람·벨·다이얼음 등은 그대로 둔다.)
   · 진동: navigator.vibrate 를 지원하는 터치 기기에서만 아주 짧게(8~24ms) 울린다.
   · 음소거: 상단 막대의 기존 [data-mute] 🔊/🔇 버튼을 그대로 쓰되, 저장 키를
       localStorage['ux:mute'] 하나로 통일해 12차시·모든 화면에서 같은 설정을 유지한다.
   · 자동 트리거: 버튼·선택지 클릭(톡), 정답/오답 피드백 클래스가 새로 붙을 때(딩동/부저).
   · 안전장치: 소리·진동은 사용자 제스처 이후에만 시작되고, 실패해도 앱 동작에는 영향이 없다.
   ============================================================ */
(function (global) {
  'use strict';
  if (global.UX && global.UX.__ux) return;

  var doc = global.document;
  var MUTE_KEY = 'ux:mute';
  function lsGet(k) { try { return global.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { global.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  var muted = lsGet(MUTE_KEY) === '1';
  var AC = null;
  var last = {};

  function audio() {
    if (!AC) {
      var C = global.AudioContext || global.webkitAudioContext;
      if (!C) return null;
      try { AC = new C(); } catch (e) { AC = null; }
    }
    if (AC && AC.state === 'suspended') { try { AC.resume().catch(function () {}); } catch (e) { /* ignore */ } }
    return AC;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted) return;
    var c = audio(); if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) { /* ignore */ }
  }
  function vibrate(p) {
    if (muted) return;
    var n = global.navigator;
    if (!n || typeof n.vibrate !== 'function') return;
    try {
      if (global.matchMedia && !global.matchMedia('(pointer: coarse)').matches) return;
      n.vibrate(p);
    } catch (e) { /* ignore */ }
  }
  function gate(name, ms) {
    var t = Date.now();
    if (t - (last[name] || 0) < ms) return false;
    last[name] = t;
    return true;
  }

  /* ---------------- 효과음 세트 ---------------- */
  var SFX = {
    tap: function () {                     // 톡 — 일반 버튼·선택지 탭
      if (!gate('tap', 90)) return;
      tone(660, 0.05, 'triangle', 0.06);
      vibrate(8);
    },
    pop: function () {                     // 톡(살짝 올라가는) — 카드·선택지
      if (!gate('tap', 90)) return;
      tone(520, 0.07, 'triangle', 0.085, 0, 900);
      vibrate(8);
    },
    plop: function () {                    // 쏙! — 가방·바구니에 담기
      if (!gate('plop', 130)) return;
      tone(440, 0.08, 'sine', 0.11, 0, 280);
      tone(260, 0.11, 'sine', 0.09, 0.05, 180);
      vibrate(14);
    },
    chime: function () {                   // 딩동~ — 정답·완료
      if (!gate('chime', 320)) return;
      tone(784, 0.13, 'sine', 0.12);
      tone(1046, 0.17, 'sine', 0.11, 0.09);
      tone(1318, 0.24, 'sine', 0.085, 0.18);
      vibrate([12, 36, 16]);
    },
    buzz: function () {                    // 부드러운 낮은 진동 — 오답·다시 시도
      if (!gate('buzz', 320)) return;
      tone(196, 0.16, 'triangle', 0.085);
      tone(165, 0.22, 'sine', 0.075, 0.09);
      vibrate([24, 28, 24]);
    },
    sparkle: function () {                 // 반짝 — 신뢰도·별·콤보 상승
      if (!gate('sparkle', 260)) return;
      [1046, 1318, 1568, 2093].forEach(function (f, i) { tone(f, 0.13, 'sine', 0.075, i * 0.055); });
      vibrate([8, 26, 12]);
    },
    fanfare: function () {                 // 완료 환호
      if (!gate('fan', 600)) return;
      [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.11, i * 0.1); });
      tone(1568, 0.42, 'sine', 0.09, 0.52);
      vibrate([12, 40, 20, 40, 30]);
    }
  };

  /* ---------------- 음소거 통합 ---------------- */
  function getSnd() {
    try { return (typeof Snd !== 'undefined' && Snd) ? Snd : null; } catch (e) { return null; }
  }
  function paintMute() {
    if (!doc || !doc.documentElement) return;
    try { doc.documentElement.classList.toggle('ux-muted', muted); } catch (e) { /* ignore */ }
    var btns = doc.querySelectorAll('[data-mute]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = muted ? '🔇' : '🔊';
      btns[i].setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
      btns[i].setAttribute('aria-pressed', muted ? 'true' : 'false');
      btns[i].setAttribute('title', muted ? '소리 켜기' : '소리 끄기');
    }
  }
  function setMuted(v, silent) {
    muted = !!v;
    lsSet(MUTE_KEY, muted ? '1' : '0');
    var s = getSnd();
    if (s) { try { s.on = !muted; } catch (e) { /* ignore */ } }
    paintMute();
    if (!muted && !silent) SFX.tap();
  }
  function toggleMute() { setMuted(!muted); }
  function isMuted() { return muted; }

  /* ---------------- 기존 Snd 연결 ---------------- */
  function patchSnd() {
    var s = getSnd();
    if (!s || s.__uxPatched) return;
    s.__uxPatched = true;
    try { s.on = !muted; } catch (e) { /* ignore */ }
    var map = {
      tap: 'tap', click: 'pop', pop: 'plop', ok: 'chime', err: 'buzz',
      ping: 'sparkle', heart: 'sparkle', love: 'sparkle',
      drop: 'plop', broken: 'buzz', fanfare: 'fanfare'
    };
    Object.keys(map).forEach(function (k) {
      if (typeof s[k] === 'function') {
        s[k] = function () { SFX[map[k]](); };
      }
    });
    s.toggle = function () { toggleMute(); };
  }

  /* ---------------- 자동 트리거: 클릭 + 피드백 클래스 ---------------- */
  function onClickCapture(ev) {
    var t = ev && ev.target;
    if (!t || !t.closest) return;
    var el;
    try { el = t.closest('button, a, [role="button"], .opt'); } catch (e) { el = null; }
    if (!el) return;
    if (el.hasAttribute && el.hasAttribute('data-mute')) { paintMute(); return; } // 토글 자체 소리
    if (el.disabled) return;
    SFX.tap();
  }

  var KG = /(^|\s)(correct|good)(\s|$)/;
  var KB = /(^|\s)(wrong|bad|err|xmark|miss)(\s|$)/;
  var mo = null;
  var paintQueued = false;
  function queuePaint() {
    if (paintQueued) return;
    paintQueued = true;
    setTimeout(function () { paintQueued = false; paintMute(); }, 40);
  }
  function observe() {
    if (typeof global.MutationObserver !== 'function' || !doc) return;
    mo = new global.MutationObserver(function (muts) {
      var needPaint = false;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'attributes' && m.target && m.target.classList) {
          var cls = m.target.className, old = ' ' + String(m.oldValue || '') + ' ';
          if (typeof cls !== 'string') continue;
          if (KG.test(cls) && !KG.test(old)) { SFX.chime(); }
          else if (KB.test(cls) && !KB.test(old)) { SFX.buzz(); }
          if (m.target.hasAttribute && m.target.hasAttribute('data-mute')) needPaint = true;
        } else if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.hasAttribute && n.hasAttribute('data-mute')) needPaint = true;
            if (n.classList && (KG.test(n.className) || KB.test(n.className)) &&
                !(n.classList.contains('fb') || n.classList.contains('sim')) && !n.hasAttribute('data-mute')) {
              // 새로 그려진 피드백 배너·카드
              if (n.classList.contains('ok') || n.classList.contains('correct') || n.classList.contains('good')) { SFX.chime(); }
              else if (n.classList.contains('bad') || n.classList.contains('wrong') || n.classList.contains('err')) { SFX.buzz(); }
            }
            if (n.querySelector && n.querySelector('[data-mute]')) needPaint = true;
          }
        }
      }
      if (needPaint) queuePaint();
    });
    mo.observe(doc.documentElement || doc.body, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true
    });
  }

  function boot() {
    patchSnd();
    paintMute();
    if (doc) {
      doc.addEventListener('click', onClickCapture, true);
      observe();
    }
  }
  if (doc && doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.UX = {
    __ux: '1.0',
    sfx: SFX,
    play: function (name) { if (SFX[name]) { SFX[name](); return true; } return false; },
    toggleMute: toggleMute,
    setMuted: setMuted,
    muted: isMuted,
    refreshMute: paintMute,
    _audio: audio
  };
})(window);
