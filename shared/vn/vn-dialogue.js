/* ============================================================================
 * vn-dialogue.js — 1인칭 대화형 VN UI 공통 키트 (zero-dependency vanilla JS)
 * 승인 시안: downloads/vn-mockup-final.png · CSS: vn-dialogue.css
 * ----------------------------------------------------------------------------
 * window.VNDialogue.mount(container, config) → VNDialogue 인스턴스
 *
 *   const vn = VNDialogue.mount(document.getElementById('vn-stage'), {
 *     bg: 'img/scene-hallway.jpg',
 *     mood: '걱정', speaker: '민수', speakerColor: '#3884FC',
 *     text: '저기... 발표 자료를 못 찾겠어. 같이 찾아줄 수 있어?',
 *     choices: [{ id:'c1', label:'응, 같이 찾아보자!', result:'correct', delta:+15 }],
 *     hint: '민수는 어깨를 움츠린 채 발끝만 보고 있어요.',
 *     trust: 64, stepLabel: '1/4 대화하기',
 *     onSelect(choice, index) { … }
 *   });
 *
 *   vn.setScene({ ...같은 config 형태... })  // 장면·표정·대사·선택지 전환
 *   vn.setTrust(79, +15)  /  vn.markChoice(0, 'correct')  /  vn.speak()  …
 *
 * 모든 상태는 DOM(class/aria)으로만 표현하고, 학습 기록(telemetry)은 절대
 * 건드리지 않는다 — 선택 결과는 onSelect(choice, index) 콜백으로만 넘긴다.
 * ========================================================================== */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';

  /* 발화자 색을 지정하지 않았을 때 이름 해시로 고르는 기본 팔레트 */
  var SPEAKER_PALETTE = ['#3884FC', '#0EA5E9', '#16A34A', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#14B8A6'];

  var DEFAULTS = {
    mode: 'trust',            // 'trust' | 'mission'
    trust: 60,                // 0~100
    mission: null,            // { icon:'🛒', label:'장바구니', current:2, total:3 }
    bg: '',                   // 배경 이미지 URL (또는 CSS gradient 문자열)
    bgPos: '50% 50%',         // background-position (PC)
    bgPosMobile: null,        // ≤640px 일 때 background-position
    portrait: '',             // 캐릭터 PNG URL (문자열 또는 { 표정: URL } 맵)
    mood: '',                 // '걱정' → 표정 chip '표정: 걱정'
    speaker: '',              // 발화자 이름
    speakerColor: '',         // 발화자 pill 색 (비우면 이름 해시 팔레트)
    text: '',
    choices: [],              // [{ id, label, result:'correct'|'wrong', delta:+15, ... }]
    hint: '',                 // 💡 눈치 힌트 1줄
    hintOpen: false,
    stepLabel: '',            // '1/4 대화하기'
    typewriter: true,
    typeSpeed: 24,            // ms / 글자
    tts: true,                // 발화자 pill 안 🔊 버튼
    ttsLang: 'ko-KR',
    ttsRate: 0.95,
    showBack: true,
    showHintButton: true,
    lockOnSelect: true,       // 선택 즉시 선택지 잠금 (다음 setScene 에서 풀림)
    onSelect: null,           // function(choice, index)
    onAdvance: null,          // 대사 클릭/스페이스 (선택지가 없을 때)
    onBack: null,             // 뒤로가기 버튼
    onHint: null,             // function(open)
    onTrustChange: null       // function(value, prev, delta)
  };

  /* ------------------------------------------------------------------ SVG */
  function svgHeartBig(uid) {
    return (
      '<svg viewBox="0 0 48 44" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="vn-heart-' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFA1AE"/><stop offset=".42" stop-color="#FF5C74"/>' +
      '<stop offset="1" stop-color="#F43F5E"/></linearGradient></defs>' +
      '<path d="M24 42.6C24 42.6 3.2 30 3.2 15.8 3.2 8 9.2 2.2 16.6 2.2c3.7 0 6.5 1.9 7.4 4.3.9-2.4 3.7-4.3 7.4-4.3 7.4 0 13.4 5.8 13.4 13.6C44.8 30 24 42.6 24 42.6Z" ' +
      'fill="url(#vn-heart-' + uid + ')"/>' +
      '<ellipse cx="15.2" cy="13.4" rx="6.2" ry="4" fill="#fff" opacity=".58" transform="rotate(-24 15.2 13.4)"/>' +
      '</svg>'
    );
  }

  function svgHeartKnob() {
    return (
      '<svg viewBox="0 0 48 44" aria-hidden="true" focusable="false">' +
      '<path d="M24 41C24 41 4.5 29.3 4.5 16.1 4.5 9 10.1 3.6 16.9 3.6c3.5 0 6.2 1.8 7.1 4.1.9-2.3 3.6-4.1 7.1-4.1 6.8 0 12.4 5.4 12.4 12.5C43.5 29.3 24 41 24 41Z" ' +
      'fill="#FF4D6A" stroke="#fff" stroke-width="5" stroke-linejoin="round" style="paint-order:stroke"/>' +
      '</svg>'
    );
  }

  function svgSpeaker() {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M3.6 9.1h3.1c.2 0 .4-.1.6-.2L12 5v14l-4.7-4c-.2-.1-.4-.2-.6-.2H3.6c-.6 0-1.1-.5-1.1-1.1v-3.5c0-.6.5-1.1 1.1-1.1Z" fill="currentColor"/>' +
      '<path class="vn-wave vn-wave-1" d="M15.1 8.5a4.9 4.9 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path class="vn-wave vn-wave-2" d="M17.9 5.8a8.7 8.7 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function svgBack() {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M19.5 12H4.8m0 0 6.2-6.2M4.8 12l6.2 6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function svgAdvance() {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M6.6 4.3v15.4c0 .9 1 1.5 1.8 1L20.4 13c.7-.4.7-1.5 0-1.9L8.4 3.3c-.8-.5-1.8.1-1.8 1Z" fill="currentColor"/>' +
      '</svg>'
    );
  }

  /* --------------------------------------------------------------- helpers */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function clamp(v, lo, hi) { v = Number(v); if (!isFinite(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }

  function uid() { return Math.random().toString(36).slice(2, 8); }

  function hashPick(str, arr) {
    var h = 0, s = String(str || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return arr[h % arr.length];
  }

  function isCssPaint(url) {
    return /^\s*(linear-gradient|radial-gradient|conic-gradient|#[0-9a-f]{3,8}\b|rgb|hsl)/i.test(url || '');
  }

  function cssBackground(url) {
    return isCssPaint(url) ? url : 'url("' + String(url).replace(/"/g, '%22') + '")';
  }

  function preload(url) {
    return new Promise(function (resolve) {
      if (!url || isCssPaint(url)) { resolve(true); return; }
      var img = new Image();
      img.onload = function () { resolve(true); };
      img.onerror = function () { resolve(false); };
      img.src = url;
    });
  }

  function isTypingTarget(t) {
    if (!t) return false;
    var tag = (t.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }

  /* ------------------------------------------------------------- template */
  function template(u) {
    return (
      '<div class="vn-root">' +
      '<div class="vn-backdrop" aria-hidden="true">' +
        '<div class="vn-bg"><div class="vn-bg-layer"></div><div class="vn-bg-layer"></div></div>' +
        '<div class="vn-portrait"><div class="vn-portrait-layer"></div><div class="vn-portrait-layer"></div></div>' +
        '<div class="vn-scrim vn-scrim-top"></div>' +
        '<div class="vn-scrim vn-scrim-bottom"></div>' +
      '</div>' +

      '<div class="vn-topbar">' +
        '<div class="vn-topleft">' +
          '<button class="vn-back" type="button" aria-label="뒤로 가기" title="뒤로 가기">' + svgBack() + '</button>' +
          '<section class="vn-pill vn-trust-pill" aria-label="신뢰도">' +
            '<span class="vn-heart-icon">' + svgHeartBig(u) + '</span>' +
            '<div class="vn-meter">' +
              '<div class="vn-meter-head"><span class="vn-meter-label">신뢰도</span></div>' +
              '<div class="vn-bar" role="progressbar" aria-label="신뢰도" aria-valuemin="0" aria-valuemax="100" aria-valuenow="60">' +
                '<div class="vn-bar-fill"><span class="vn-bar-knob">' + svgHeartKnob() + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="vn-step-chip" hidden></div>' +
            '<span class="vn-delta" aria-hidden="true"></span>' +
          '</section>' +
          '<section class="vn-pill vn-mission-pill" aria-label="진행률">' +
            '<span class="vn-mission-icon" aria-hidden="true">🛒</span>' +
            '<div class="vn-meter">' +
              '<div class="vn-meter-head"><span class="vn-meter-label">장바구니</span></div>' +
              '<div class="vn-bar" role="progressbar" aria-label="진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
                '<div class="vn-bar-fill"><span class="vn-bar-knob"></span></div>' +
              '</div>' +
            '</div>' +
            '<div class="vn-step-chip" hidden></div>' +
          '</section>' +
        '</div>' +
        '<div class="vn-topright">' +
          '<button class="vn-hint-btn" type="button" aria-pressed="false" aria-controls="' + u + '-hint">' +
            '<span class="vn-hint-emoji" aria-hidden="true">💡</span><span>눈치 힌트</span>' +
          '</button>' +
          '<div class="vn-mood-chip" aria-live="polite" hidden>표정: <b></b></div>' +
          '<div class="vn-hint-pop" id="' + u + '-hint" role="status" aria-live="polite" aria-hidden="true">' +
            '<span class="vn-hint-ico" aria-hidden="true">💡</span><span class="vn-hint-text"></span>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="vn-bottom">' +
        '<div class="vn-dialog" role="group" aria-label="대화">' +
          '<div class="vn-speaker">' +
            '<span class="vn-speaker-name"></span>' +
            '<button class="vn-tts" type="button" aria-label="소리로 듣기" title="소리로 듣기">' + svgSpeaker() + '</button>' +
          '</div>' +
          '<p class="vn-text" aria-live="polite"></p>' +
          '<span class="vn-advance" aria-hidden="true">' + svgAdvance() + '</span>' +
        '</div>' +
        '<div class="vn-choices" role="group" aria-label="선택지"></div>' +
      '</div>' +

      '<div class="vn-toast" role="status" aria-live="polite"></div>' +
      '</div>'
    );
  }

  /* =================================================================== */
  function VNDialogue(container, config) {
    if (!(this instanceof VNDialogue)) return new VNDialogue(container, config);
    if (!container || container.nodeType !== 1) {
      throw new Error('VNDialogue.mount(container, config): container 요소가 필요합니다.');
    }

    this.container = container;
    this._uid = uid();
    this._opts = {};
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) this._opts[k] = DEFAULTS[k];
    if (config) for (var c in config) if (Object.prototype.hasOwnProperty.call(config, c)) this._opts[c] = config[c];

    /* 상태 */
    this.state = {
      mode: 'trust', trust: 60, mission: null,
      bg: '', bgPos: '50% 50%', bgPosMobile: null, portrait: '', portraitMap: null,
      mood: '', speaker: '', speakerColor: '', moodLabel: '',
      text: '', choices: [], hint: '', hintOpen: false,
      stepLabel: '', locked: false
    };

    this._bgIdx = 0; this._bgUrl = null; this._bgToken = 0;
    this._ptIdx = 0; this._ptUrl = null; this._ptToken = 0;
    this._typing = null; this._fullText = '';
    this._timers = {};
    this._destroyed = false;

    /* 호스트 컨테이너 준비 */
    try {
      var cs = global.getComputedStyle(container);
      if (cs && cs.position === 'static') container.style.position = 'relative';
    } catch (e) { /* ignore */ }
    container.classList.add('vn-host');

    /* DOM 구성 */
    var wrap = document.createElement('div');
    wrap.innerHTML = template(this._uid);
    var root = wrap.firstElementChild;
    root.classList.add('vn-root');
    root.setAttribute('tabindex', '0');
    root.setAttribute('data-mode', 'trust');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', '대화형 스토리');
    container.appendChild(root);

    this.root = root;
    this.refs = {
      trustPill: root.querySelector('.vn-trust-pill'),
      missionPill: root.querySelector('.vn-mission-pill'),
      trustBar: root.querySelector('.vn-trust-pill .vn-bar'),
      trustFill: root.querySelector('.vn-trust-pill .vn-bar-fill'),
      trustKnob: root.querySelector('.vn-trust-pill .vn-bar-knob'),
      trustChip: root.querySelector('.vn-trust-pill .vn-step-chip'),
      trustDelta: root.querySelector('.vn-delta'),
      missionIcon: root.querySelector('.vn-mission-icon'),
      missionLabel: root.querySelector('.vn-mission-pill .vn-meter-label'),
      missionBar: root.querySelector('.vn-mission-pill .vn-bar'),
      missionFill: root.querySelector('.vn-mission-pill .vn-bar-fill'),
      missionKnob: root.querySelector('.vn-mission-pill .vn-bar-knob'),
      missionChip: root.querySelector('.vn-mission-pill .vn-step-chip'),
      back: root.querySelector('.vn-back'),
      hintBtn: root.querySelector('.vn-hint-btn'),
      hintPop: root.querySelector('.vn-hint-pop'),
      hintText: root.querySelector('.vn-hint-text'),
      moodChip: root.querySelector('.vn-mood-chip'),
      dialog: root.querySelector('.vn-dialog'),
      speaker: root.querySelector('.vn-speaker'),
      speakerName: root.querySelector('.vn-speaker-name'),
      tts: root.querySelector('.vn-tts'),
      text: root.querySelector('.vn-text'),
      advance: root.querySelector('.vn-advance'),
      choices: root.querySelector('.vn-choices'),
      bgLayers: root.querySelectorAll('.vn-bg-layer'),
      ptLayers: root.querySelectorAll('.vn-portrait-layer'),
      toast: root.querySelector('.vn-toast')
    };

    /* 화면 폭에 따른 배경 초점 */
    this._mq = global.matchMedia ? global.matchMedia('(max-width: 640px)') : null;
    this._onMq = (function (self) {
      return function () { self._applyBgPos(); };
    })(this);
    if (this._mq) {
      if (this._mq.addEventListener) this._mq.addEventListener('change', this._onMq);
      else if (this._mq.addListener) this._mq.addListener(this._onMq);
    }

    /* 이벤트 */
    this._bind();
    this._applyBgPos();

    /* 첫 장면 */
    this.setScene(this._opts, true);

    this.ready = true;
  }

  VNDialogue.prototype._bind = function () {
    var self = this, r = this.refs, root = this.root;

    r.back.addEventListener('click', function () {
      self._emit('back');
      if (typeof self._opts.onBack === 'function') self._opts.onBack(self);
    });

    r.hintBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      self.toggleHint();
    });

    r.tts.addEventListener('click', function (e) {
      e.stopPropagation();
      e.preventDefault();
      self.speak();
    });

    r.dialog.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('button')) return;
      self._focusRoot();
      if (self._typing) { self.skipTypewriter(); return; }
      if (self.state.choices && self.state.choices.length && !self.state.locked) {
        self._pulseAdvance();
        return;
      }
      self._emitAdvance();
    });

    /* 선택지 (이벤트 위임) */
    r.choices.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.vn-choice') : null;
      if (!btn || !r.choices.contains(btn)) return;
      self._focusRoot();
      self._onChoiceClick(parseInt(btn.getAttribute('data-index'), 10));
    });

    /* 키보드: Space/Enter = 건너뛰기·진행, 1~4 = 선택, H = 힌트, Esc = 힌트 닫기 */
    root.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (isTypingTarget(e.target)) return;
      var k = e.key;
      var onButton = !!(e.target && e.target.closest && e.target.closest('button'));
      if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
        if (onButton && e.target.closest('.vn-choice')) return;   /* 네이티브 클릭에 맡김 */
        if (onButton && e.target.closest('.vn-tts, .vn-hint-btn, .vn-back')) return;
        e.preventDefault();
        if (self._typing) self.skipTypewriter();
        else self._emitAdvance();
      } else if (/^[1-9]$/.test(k)) {
        var idx = parseInt(k, 10) - 1;
        if (self.state.choices[idx] && !self.state.locked) {
          e.preventDefault();
          self._onChoiceClick(idx);
        }
      } else if (k === 'h' || k === 'H') {
        if (self.state.hint) { e.preventDefault(); self.toggleHint(); }
      } else if (k === 'Escape') {
        if (self.state.hintOpen) { e.preventDefault(); self.toggleHint(false); }
      }
    });

    /* 화면 아무 곳이나 눌러도 키보드 포커스가 root 로 (탭 건너뛰기) */
    root.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      self._focusRoot();
    });
  };

  VNDialogue.prototype._focusRoot = function () {
    try { this.root.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  };

  VNDialogue.prototype._emit = function (name, detail) {
    try {
      var ev = new CustomEvent('vn:' + name, { detail: detail || {}, bubbles: true });
      this.root.dispatchEvent(ev);
    } catch (e) { /* ignore */ }
  };

  VNDialogue.prototype._setVar = function (obj, key, val) {
    if (obj && obj.style && obj.style.setProperty) obj.style.setProperty(key, val);
  };

  VNDialogue.prototype._later = function (key, fn, ms) {
    var self = this;
    clearTimeout(this._timers[key]);
    this._timers[key] = setTimeout(function () {
      if (!self._destroyed) fn();
    }, ms);
  };

  /* ----------------------------------------------------------- 배경 전환 */
  VNDialogue.prototype._applyBgPos = function () {
    var mobile = !!(this._mq && this._mq.matches && this.state.bgPosMobile);
    var pos = mobile ? this.state.bgPosMobile : (this.state.bgPos || '50% 50%');
    this._setVar(this.root, '--vn-bg-pos', pos);
  };

  VNDialogue.prototype._setBg = function (url, instant) {
    url = url || '';
    if (url === this._bgUrl) return;
    this._bgUrl = url;
    var token = ++this._bgToken;
    var self = this;
    var layers = this.refs.bgLayers;

    if (!url) {
      for (var i = 0; i < layers.length; i++) layers[i].classList.remove('is-active');
      return;
    }

    preload(url).then(function (ok) {
      if (self._destroyed || token !== self._bgToken) return;
      var nextIdx = self._bgIdx === 0 ? 1 : 0;
      var next = layers[nextIdx];
      var prev = layers[self._bgIdx];
      next.style.backgroundImage = cssBackground(url);
      if (instant) {
        next.style.transition = 'none';
        next.classList.add('is-active');
        prev.classList.remove('is-active');
        /* 다음 프레임에 transition 복원 */
        requestAnimationFrame(function () {
          if (!self._destroyed) next.style.transition = '';
        });
      } else {
        /* 강제 리플로우 후 페이드 */
        void next.offsetWidth;
        next.classList.add('is-active');
        prev.classList.remove('is-active');
      }
      self._bgIdx = nextIdx;
      self._emit('bgchange', { url: url, ok: ok });
    });
  };

  VNDialogue.prototype._resolvePortrait = function (portrait, mood) {
    if (!portrait) return '';
    if (typeof portrait === 'string') return portrait;
    if (typeof portrait === 'object') {
      return portrait[mood] || portrait['default'] || portrait['기본'] || '';
    }
    return '';
  };

  VNDialogue.prototype._setPortrait = function (url, instant) {
    url = url || '';
    if (url === this._ptUrl) return;
    this._ptUrl = url;
    var token = ++this._ptToken;
    var self = this;
    var layers = this.refs.ptLayers;
    if (!url) {
      for (var i = 0; i < layers.length; i++) layers[i].classList.remove('is-active');
      return;
    }
    preload(url).then(function () {
      if (self._destroyed || token !== self._ptToken) return;
      var nextIdx = self._ptIdx === 0 ? 1 : 0;
      var next = layers[nextIdx];
      var prev = layers[self._ptIdx];
      next.style.backgroundImage = cssBackground(url);
      if (instant) {
        next.style.transition = 'none';
        next.classList.add('is-active');
        prev.classList.remove('is-active');
        requestAnimationFrame(function () { if (!self._destroyed) next.style.transition = ''; });
      } else {
        void next.offsetWidth;
        next.classList.add('is-active');
        prev.classList.remove('is-active');
      }
      self._ptIdx = nextIdx;
    });
  };

  /* ----------------------------------------------------------- 신뢰도 */
  VNDialogue.prototype.setTrust = function (value, delta) {
    var prev = this.state.trust;
    var v = clamp(value, 0, 100);
    this.state.trust = v;
    var r = this.refs;
    if (r.trustFill) r.trustFill.style.setProperty('--p', v + '%');
    if (r.trustBar) {
      r.trustBar.setAttribute('aria-valuenow', String(Math.round(v)));
      r.trustBar.setAttribute('aria-valuetext', '신뢰도 ' + Math.round(v) + '%');
    }
    if (v !== prev) {
      if (r.trustKnob) {
        var bar = r.trustPill;
        bar.classList.remove('is-bounce');
        void bar.offsetWidth;
        bar.classList.add('is-bounce');
        this._later('bounce', function () { bar.classList.remove('is-bounce'); }, 800);
      }
    }
    if (delta != null && Number(delta) !== 0 && v !== prev) {
      this._showDelta(Number(delta));
    }
    if (v !== prev) {
      this._emit('trustchange', { value: v, prev: prev, delta: delta == null ? null : Number(delta) });
      if (typeof this._opts.onTrustChange === 'function') this._opts.onTrustChange(v, prev, delta == null ? null : Number(delta));
    }
    return v;
  };

  VNDialogue.prototype._showDelta = function (delta) {
    var d = this.refs.trustDelta;
    if (!d) return;
    var up = delta > 0;
    d.textContent = (up ? '+' : '') + delta + (up ? ' 신뢰' : ' 신뢰');
    d.classList.remove('is-up', 'is-down', 'is-show');
    void d.offsetWidth;
    d.classList.add(up ? 'is-up' : 'is-down', 'is-show');
    this._later('delta', function () { d.classList.remove('is-show'); }, 1800);
  };

  /* ----------------------------------------------------------- 표정 칩 */
  VNDialogue.prototype.setMood = function (mood, silent) {
    mood = mood == null ? '' : String(mood);
    this.state.mood = mood;
    var chip = this.refs.moodChip;
    if (!mood) {
      chip.hidden = true;
      return;
    }
    chip.hidden = false;
    chip.innerHTML = '표정: <b>' + esc(mood) + '</b>';
    if (!silent) {
      chip.classList.remove('is-pop');
      void chip.offsetWidth;
      chip.classList.add('is-pop');
    }
    if (this.state.portraitMap) {
      this._setPortrait(this._resolvePortrait(this.state.portraitMap, mood));
    }
  };

  /* ----------------------------------------------------------- 발화자 */
  VNDialogue.prototype._setSpeaker = function (name, color) {
    name = name == null ? '' : String(name);
    this.state.speaker = name;
    this.refs.speakerName.textContent = name;
    var c = color || (name ? hashPick(name, SPEAKER_PALETTE) : '#3884FC');
    this.state.speakerColor = c;
    this._setVar(this.root, '--vn-speaker', c);
    if (this.refs.tts) {
      this.refs.tts.setAttribute('aria-label', (name || '발화자') + ' 목소리로 듣기');
      this.refs.tts.setAttribute('title', (name || '발화자') + ' 목소리로 듣기');
    }
    this.refs.speaker.hidden = !name;
  };

  /* ----------------------------------------------------------- 대사·타이핑 */
  VNDialogue.prototype._typeText = function (text) {
    var self = this;
    clearTimeout(this._typingTimer);
    var el = this.refs.text;
    var dialog = this.refs.dialog;
    this._fullText = text == null ? '' : String(text);
    dialog.classList.remove('is-complete');

    if (!this.state.text || !this._fullText) {
      el.textContent = '';
      el.style.minHeight = '';
      this._typing = null;
      dialog.classList.add('is-complete');
      return;
    }

    if (!this._opts.typewriter || !(this._opts.typeSpeed > 0)) {
      el.textContent = this._fullText;
      el.style.minHeight = '';
      this._typing = null;
      dialog.classList.add('is-complete');
      return;
    }

    /* 최종 높이를 확보해 타이핑 중 레이아웃 점프 방지 */
    el.textContent = this._fullText;
    var h = el.offsetHeight;
    el.style.minHeight = h + 'px';
    el.textContent = '';

    this._typing = { i: 0, text: this._fullText };
    var step = function () {
      if (!self._typing) return;
      var t = self._typing;
      t.i += 1;
      el.textContent = t.text.slice(0, t.i);
      if (t.i < t.text.length) {
        var ch = t.text.charAt(t.i - 1);
        var d = self._opts.typeSpeed;
        if (/[.!?…]/.test(ch)) d += 120;
        else if (/[,·]/.test(ch)) d += 60;
        self._typingTimer = setTimeout(step, d);
      } else {
        self._finishTyping();
      }
    };
    this._typingTimer = setTimeout(step, 90);
  };

  VNDialogue.prototype._finishTyping = function () {
    clearTimeout(this._typingTimer);
    this._typing = null;
    this.refs.text.textContent = this._fullText;
    this.refs.text.style.minHeight = '';
    this.refs.dialog.classList.add('is-complete');
  };

  VNDialogue.prototype.skipTypewriter = function () {
    if (!this._typing) return false;
    this._finishTyping();
    return true;
  };

  VNDialogue.prototype.isTyping = function () { return !!this._typing; };

  /* ----------------------------------------------------------- 선택지 */
  VNDialogue.prototype._renderChoices = function (list) {
    var box = this.refs.choices;
    list = Array.isArray(list) ? list : [];
    this.state.choices = list;
    this.state.locked = false;
    box.classList.remove('is-locked');
    box.innerHTML = '';

    if (!list.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;

    var frag = document.createDocumentFragment();
    for (var i = 0; i < list.length; i++) {
      var ch = list[i];
      var label = typeof ch === 'string' ? ch : (ch && ch.label != null ? ch.label : '');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vn-choice is-enter';
      btn.setAttribute('data-index', String(i));
      btn.style.animationDelay = (i * 45) + 'ms';
      btn.innerHTML = '<span class="vn-choice-label">' + esc(label) + '</span>';
      frag.appendChild(btn);
    }
    box.appendChild(frag);
  };

  VNDialogue.prototype._lockChoices = function () {
    this.state.locked = true;
    this.refs.choices.classList.add('is-locked');
  };

  VNDialogue.prototype.markChoice = function (index, result) {
    var btns = this.refs.choices.querySelectorAll('.vn-choice');
    var btn = btns[index];
    if (!btn) return;
    btn.classList.remove('is-selected');
    btn.classList.add(result === 'correct' ? 'is-correct' : 'is-wrong');
    this.root.setAttribute('data-feedback', result === 'correct' ? 'correct' : 'wrong');

    var dialog = this.refs.dialog;
    var root = this.root;
    dialog.classList.remove('is-correct', 'is-wrong');
    void dialog.offsetWidth;
    dialog.classList.add(result === 'correct' ? 'is-correct' : 'is-wrong');
    this._later('fb', function () {
      dialog.classList.remove('is-correct', 'is-wrong');
      root.removeAttribute('data-feedback');
    }, 1500);
    this._lastFeedback = result;
    this._emit('feedback', { index: index, result: result });
  };

  VNDialogue.prototype.resetChoices = function () {
    this.state.locked = false;
    this.refs.choices.classList.remove('is-locked');
    var btns = this.refs.choices.querySelectorAll('.vn-choice');
    for (var i = 0; i < btns.length; i++) btns[i].classList.remove('is-correct', 'is-wrong', 'is-selected');
    this.refs.dialog.classList.remove('is-correct', 'is-wrong');
    this.root.removeAttribute('data-feedback');
  };

  VNDialogue.prototype._onChoiceClick = function (index) {
    if (this.state.locked) return;
    var ch = this.state.choices[index];
    if (!ch || ch.disabled) return;
    var choice = typeof ch === 'string' ? { label: ch } : ch;

    if (this._typing) this.skipTypewriter();

    /* 선택 즉시 잠금 — 다음 setScene 에서 새 선택지가 그려지며 풀린다 */
    if (this._opts.lockOnSelect) this._lockChoices();
    var btns = this.refs.choices.querySelectorAll('.vn-choice');
    if (btns[index]) btns[index].classList.add('is-selected');

    /* 시안 피드백 색 (correct / wrong) 자동 표시 */
    var result = choice.result;
    if (!result && choice.correct === true) result = 'correct';
    if (!result && choice.correct === false) result = 'wrong';
    if (result === 'correct' || result === 'wrong') this.markChoice(index, result);

    /* 선택지에 실린 신뢰도 델타가 있으면 바로 애니메이션 */
    var d = (choice.trustDelta != null) ? choice.trustDelta : choice.delta;
    if (typeof d === 'number') {
      this.setTrust(this.state.trust + d, d);
    } else if (typeof choice.trust === 'number') {
      this.setTrust(choice.trust);
    }

    this._emit('select', { choice: choice, index: index });
    if (typeof this._opts.onSelect === 'function') this._opts.onSelect(choice, index);
  };

  VNDialogue.prototype._emitAdvance = function () {
    this._emit('advance', { text: this._fullText });
    if (typeof this._opts.onAdvance === 'function') this._opts.onAdvance(this);
  };

  VNDialogue.prototype._pulseAdvance = function () {
    var adv = this.refs.advance;
    adv.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
      { duration: 320, easing: 'ease' }
    );
  };

  /* ----------------------------------------------------------- 눈치 힌트 */
  VNDialogue.prototype.setHint = function (text) {
    this.state.hint = text == null ? '' : String(text);
    this.refs.hintText.textContent = this.state.hint;
    var btn = this.refs.hintBtn;
    btn.hidden = !this._opts.showHintButton;
    if (!this.state.hint) {
      this.toggleHint(false, true);
      btn.disabled = true;
      btn.style.opacity = '0.55';
    } else {
      btn.disabled = false;
      btn.style.opacity = '';
    }
  };

  VNDialogue.prototype.toggleHint = function (force, quiet) {
    if (!this.state.hint && force !== false) return false;
    var open = force == null ? !this.state.hintOpen : !!force;
    if (open === this.state.hintOpen) return open;
    this.state.hintOpen = open;
    this.refs.hintBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    this.refs.hintPop.classList.toggle('is-open', open);
    this.refs.hintPop.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (!quiet) {
      this._emit('hint', { open: open, text: this.state.hint });
      if (typeof this._opts.onHint === 'function') this._opts.onHint(open, this.state.hint);
    }
    return open;
  };

  VNDialogue.prototype.isHintOpen = function () { return !!this.state.hintOpen; };

  /* ----------------------------------------------------------- TTS */
  VNDialogue.prototype._pickVoice = function (lang) {
    try {
      var synth = global.speechSynthesis;
      if (!synth || !synth.getVoices) return null;
      var vs = synth.getVoices() || [];
      var want = String(lang || 'ko-KR').toLowerCase().slice(0, 2);
      for (var i = 0; i < vs.length; i++) {
        if (String(vs[i].lang || '').toLowerCase().indexOf(want) === 0) return vs[i];
      }
    } catch (e) { /* ignore */ }
    return null;
  };

  VNDialogue.prototype.isTTSAvailable = function () {
    return !!(global.speechSynthesis && typeof global.SpeechSynthesisUtterance !== 'undefined');
  };

  VNDialogue.prototype.speak = function (text) {
    var t = text == null ? this._fullText : String(text);
    var btn = this.refs.tts;
    if (!this._opts.tts) return false;
    if (!t) return false;
    if (!this.isTTSAvailable()) {
      this._toast('이 기기에서는 소리 읽기를 지원하지 않아요');
      return false;
    }
    var synth = global.speechSynthesis;
    try { synth.cancel(); } catch (e) { /* ignore */ }
    clearTimeout(this._ttsTimer);

    var self = this;
    try {
      var u = new global.SpeechSynthesisUtterance(t);
      u.lang = this._opts.ttsLang || 'ko-KR';
      u.rate = this._opts.ttsRate || 0.95;
      u.pitch = 1;
      var v = this._pickVoice(u.lang);
      if (v) u.voice = v;
      var started = false;
      u.onstart = function () { started = true; btn.classList.add('is-speaking'); };
      u.onboundary = function () { started = true; btn.classList.add('is-speaking'); };
      var done = function () { clearTimeout(self._ttsTimer); btn.classList.remove('is-speaking'); };
      u.onend = done;
      u.onerror = done;
      btn.classList.add('is-speaking');
      synth.speak(u);
      /* 음성이 아예 없거나 차단된 브라우저: 0.9초 안에 시작 신호가 없으면 조용히 해제 */
      this._ttsTimer = setTimeout(function () {
        if (!started) btn.classList.remove('is-speaking');
      }, 900);
      this._emit('speak', { text: t });
      return true;
    } catch (e) {
      btn.classList.remove('is-speaking');
      this._toast('소리 읽기를 시작하지 못했어요');
      return false;
    }
  };

  VNDialogue.prototype.stopSpeak = function () {
    clearTimeout(this._ttsTimer);
    try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (this.refs.tts) this.refs.tts.classList.remove('is-speaking');
  };

  VNDialogue.prototype.isSpeaking = function () {
    return !!(this.refs.tts && this.refs.tts.classList.contains('is-speaking'));
  };

  VNDialogue.prototype._toast = function (msg) {
    var el = this.refs.toast, self = this;
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(this._timers.toast);
    this._timers.toast = setTimeout(function () {
      if (!self._destroyed) el.classList.remove('is-show');
    }, 1900);
  };

  /* ----------------------------------------------------------- 미션 pill */
  VNDialogue.prototype._applyMission = function (mission) {
    mission = mission || {};
    this.state.mission = mission;
    var r = this.refs;
    var cur = Number(mission.current);
    var tot = Number(mission.total);
    if (!isFinite(cur)) cur = 0;
    if (!isFinite(tot)) tot = 0;
    var pct = tot > 0 ? clamp((cur / tot) * 100, 0, 100) : 0;
    if (mission.icon != null) r.missionIcon.textContent = mission.icon;
    r.missionLabel.textContent = mission.label != null ? mission.label : '';
    r.missionFill.style.setProperty('--p', pct + '%');
    r.missionBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    r.missionBar.setAttribute('aria-valuetext', (mission.label || '진행률') + ' ' + cur + '/' + tot);
    if (tot > 0) {
      r.missionChip.hidden = false;
      r.missionChip.textContent = cur + '/' + tot;
    } else {
      r.missionChip.hidden = true;
    }
    /* 진행 중 살짝 튀는 효과 (첫 장면에서는 생략) */
    if (this._firstScene === false) {
      var bar = r.missionBar;
      bar.classList.remove('is-bounce');
      void bar.offsetWidth;
      bar.classList.add('is-bounce');
      this._later('mbounce', function () { bar.classList.remove('is-bounce'); }, 800);
    }
  };

  /* ============================================================== setScene */
  /**
   * 장면(배경·표정·발화자·대사·선택지·힌트·신뢰도·단계)을 한 번에 갱신한다.
   * 넘기지 않은 항목은 그대로 유지된다. (choices 만 예외: undefined=유지, []=지움)
   */
  VNDialogue.prototype.setScene = function (patch, isInitial) {
    if (this._destroyed) return this;
    patch = patch || {};
    var s = this.state;
    var r = this.refs;
    var has = function (k) { return Object.prototype.hasOwnProperty.call(patch, k); };
    var self = this;

    /* --- 패치 내 '옵션성' 값 반영 --- */
    ['typewriter', 'typeSpeed', 'tts', 'ttsLang', 'ttsRate', 'showBack', 'showHintButton', 'lockOnSelect'].forEach(function (k) {
      if (has(k)) self._opts[k] = patch[k];
    });
    if (has('onSelect')) this._opts.onSelect = patch.onSelect;
    if (has('onAdvance')) this._opts.onAdvance = patch.onAdvance;
    if (has('onBack')) this._opts.onBack = patch.onBack;
    if (has('onHint')) this._opts.onHint = patch.onHint;
    if (has('onTrustChange')) this._opts.onTrustChange = patch.onTrustChange;

    /* --- 뒤로가기 / 힌트 버튼 표시 --- */
    if (has('showBack')) r.back.hidden = !patch.showBack;

    /* --- 모드 / 미션 --- */
    var mission = has('mission') ? patch.mission : (has('progress') ? patch.progress : null);
    if (has('mode')) s.mode = patch.mode === 'mission' ? 'mission' : 'trust';
    else if (mission) s.mode = 'mission';
    this.root.setAttribute('data-mode', s.mode);
    if (mission) this._applyMission(mission);

    /* --- 배경 --- */
    if (has('bgPos')) s.bgPos = patch.bgPos || '50% 50%';
    if (has('bgPosMobile')) s.bgPosMobile = patch.bgPosMobile || null;
    this._applyBgPos();
    if (has('bg')) this._setBg(patch.bg, !!isInitial);

    /* --- 표정 / 초상 --- */
    var moodChanged = has('mood');
    if (has('portrait')) {
      if (patch.portrait && typeof patch.portrait === 'object') {
        s.portraitMap = patch.portrait;
        s.portrait = '';
      } else {
        s.portraitMap = null;
        s.portrait = patch.portrait || '';
      }
    }
    if (moodChanged) {
      s.moodLabel = patch.mood || '';
      this.setMood(patch.mood || '', !!isInitial);
    }
    if (has('portrait') || (moodChanged && s.portraitMap)) {
      var purl = s.portraitMap ? this._resolvePortrait(s.portraitMap, s.mood) : s.portrait;
      this._setPortrait(purl, !!isInitial);
    }

    /* --- 발화자 --- */
    if (has('speaker') || has('speakerColor')) {
      var nm = has('speaker') ? patch.speaker : s.speaker;
      var col = has('speakerColor') ? patch.speakerColor : (has('speaker') ? '' : s.speakerColor);
      this._setSpeaker(nm, col);
    }

    /* --- 대사 --- */
    var textChanged = false;
    if (has('text')) {
      textChanged = true;
      var newText = patch.text == null ? '' : String(patch.text);
      s.text = newText;
      if (newText !== this._fullText || !!isInitial) {
        this.stopSpeak();
        this._typeText(newText);
        r.dialog.classList.remove('is-enter');
        void r.dialog.offsetWidth;
        r.dialog.classList.add('is-enter');
      }
    }

    /* --- 힌트 --- */
    if (has('hint')) this.setHint(patch.hint);
    else if (has('showHintButton')) r.hintBtn.hidden = !this._opts.showHintButton;
    if (has('hintOpen')) this.toggleHint(!!patch.hintOpen);
    else if (textChanged && !isInitial) this.toggleHint(false, true);

    /* --- 단계 칩 --- */
    if (has('stepLabel')) {
      s.stepLabel = patch.stepLabel == null ? '' : String(patch.stepLabel);
      if (s.stepLabel) { r.trustChip.hidden = false; r.trustChip.textContent = s.stepLabel; }
      else r.trustChip.hidden = true;
    }

    /* --- 신뢰도 --- */
    var delta = has('trustDelta') ? patch.trustDelta : (has('delta') ? patch.delta : null);
    if (has('trust') && patch.trust != null) {
      if (isInitial) {
        s.trust = clamp(patch.trust, 0, 100);
        r.trustFill.style.setProperty('--p', s.trust + '%');
        r.trustBar.setAttribute('aria-valuenow', String(Math.round(s.trust)));
      } else {
        this.setTrust(patch.trust, delta);
      }
    } else if (delta != null && !isInitial) {
      this.setTrust(s.trust + Number(delta), Number(delta));
    }

    /* --- 선택지 --- */
    if (has('choices')) this._renderChoices(patch.choices);

    this._firstScene = false;
    this._emit('scene', { state: s });
    return this;
  };

  /* ----------------------------------------------------------- 기타 공개 API */
  VNDialogue.prototype.setChoices = function (list) {
    this._renderChoices(list);
    return this;
  };

  VNDialogue.prototype.showFeedback = function (result, index) {
    if (typeof index === 'number') this.markChoice(index, result);
    else {
      var dialog = this.refs.dialog;
      dialog.classList.remove('is-correct', 'is-wrong');
      void dialog.offsetWidth;
      dialog.classList.add(result === 'correct' ? 'is-correct' : 'is-wrong');
    }
    return this;
  };

  VNDialogue.prototype.setState = function () { return this.state; };

  VNDialogue.prototype.destroy = function () {
    if (this._destroyed) return;
    this._destroyed = true;
    this.stopSpeak();
    clearTimeout(this._typingTimer);
    for (var k in this._timers) clearTimeout(this._timers[k]);
    if (this._mq) {
      if (this._mq.removeEventListener) this._mq.removeEventListener('change', this._onMq);
      else if (this._mq.removeListener) this._mq.removeListener(this._onMq);
    }
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
    if (this.container) this.container.classList.remove('vn-host');
  };

  /* ============================================================== export */
  global.VNDialogue = {
    version: VERSION,
    mount: function (container, config) { return new VNDialogue(container, config); },
    create: function (container, config) { return new VNDialogue(container, config); }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = global.VNDialogue;
})(typeof window !== 'undefined' ? window : this);
