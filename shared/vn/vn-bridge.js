/* ============================================================
   VN 브리지 — 1인칭 대화형 VN UI 공통 브리지 (12차시 공용)
   --------------------------------------------------------------------------
   한 화면(#vn-stage)에 VNDialogue 를 얹고, 지금 화면에 열려 있는 '대화 턴'
   에만 붙인다. 선택하면 VN 피드백을 잠깐 보여 준 뒤 원래 차시의 선택 함수를
   그대로 호출해 완료·진단·오토세이브·?demo=1 흐름은 기존 코드가 처리한다.

   연결된 대화 가족
     · SIM 가족 B : ctrl.dlg(s) + SIM.pick(i)              (01·05·06·10)
     · SIM 가족 A : SIM.s.talk + SIM.talkChoice(i)          (07·08·09)
     · SIM 가족 C : SIM.dlg(o) + SIM.dlgTap(i)              (11 + 02·03·04·12의 안내 대화)
     · SIM 가족 T : TALK.def + TALK.pick(i)                 (02·03·04·12)
     · 상황연습 SIT 1단계 : SIT.sit.opts + SIT.pick(i)       (01~12 · 07·08·09 수습 대화 포함)
     · 체험 HANDS talk    : HANDS.H talk 단계 + HANDS.talkPick(i) (06)

   · localStorage · AutoSave · RC 에 아무것도 쓰지 않는다. (?demo=1 안전)
   · ux-polish 의 음소거(ux:mute)가 켜져 있으면 VN 의 🔊 TTS 도 울리지 않는다.
   ============================================================ */
(function () {
  'use strict';
  if (!window.VNDialogue) return;

  function getSIM() { try { return (typeof SIM !== 'undefined') ? SIM : null; } catch (e) { return null; } }
  function getSIT() { try { return (typeof SIT !== 'undefined') ? SIT : null; } catch (e) { return null; } }
  function getTALK() { try { return (typeof TALK !== 'undefined') ? TALK : null; } catch (e) { return null; } }
  function getHANDS() { return window.HANDS || null; }

  var stage = null, vn = null, active = false, busy = false, needEval = false;
  var lastKey = '', cur = null, curDlg = null, pendingTimer = null, timers = [];

  var EXPR_MOOD = {
    '🙂': '괜찮아', '😊': '안도', '😄': '기쁨', '😌': '편안함', '😟': '걱정', '😢': '서운함',
    '😠': '화남', '😤': '서운함', '😨': '당황', '😰': '불안', '😖': '곤란', '😞': '서운함',
    '😒': '굳은 표정', '🤔': '생각 중', '🥳': '기쁨', '😅': '미안함', '😮': '놀람', '😎': '자신감'
  };
  var MOOD_FALLBACK = { calm: '지켜보는 중', good: '마음이 놓임', bad: '불편한 반응' };

  function plain(h) {
    var d = document.createElement('div');
    d.innerHTML = h == null ? '' : String(h);
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function urlOf(bg) {
    var m = /url\(["']?([^"')]+)["']?\)/.exec(bg || '');
    return m ? m[1] : '';
  }
  function moodOf(e, label, tone) {
    return EXPR_MOOD[e] || label || MOOD_FALLBACK[tone] || '지켜보는 중';
  }
  function faceSrcOf(pic) {
    if (!pic) return '';
    pic = String(pic);
    if (/^img\//.test(pic) || /^data:/.test(pic)) return pic;
    try { if (typeof window.faceSrc === 'function') return window.faceSrc(pic); } catch (e) { /* */ }
    return 'img/p-' + pic + '.jpg';
  }
  function isMuted() {
    try {
      if (window.UX && typeof window.UX.muted === 'function') return !!window.UX.muted();
      if (document.documentElement && document.documentElement.classList.contains('ux-muted')) return true;
      return window.localStorage.getItem('ux:mute') === '1';
    } catch (e) { return false; }
  }
  function bindMute(v) {
    if (!v || v.__vnMuteBound) return;
    v.__vnMuteBound = true;
    var orig = v.speak;
    v.speak = function () {
      if (isMuted()) {
        try { if (v._toast) v._toast('🔇 음소거 중이에요 — 소리를 켜면 들을 수 있어요'); } catch (e) { /* */ }
        return false;
      }
      return orig.apply(v, arguments);
    };
  }

  /* ---------- 무대 ---------- */
  function ensureStage() {
    if (stage) return stage;
    stage = document.createElement('div');
    stage.id = 'vn-stage';
    stage.setAttribute('aria-label', '1인칭 대화 화면');
    document.body.appendChild(stage);
    return stage;
  }

  function destroyOnly() {
    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
    if (vn) { try { vn.destroy(); } catch (e) { /* */ } vn = null; }
    if (stage) stage.style.display = 'none';
    document.body.classList.remove('vn-on');
    active = false; lastKey = ''; cur = null;
  }
  function closeVN() { if (active || vn) destroyOnly(); }

  /* 모드 표시 — 상황연습(연습·코칭) vs 실전 시뮬(미션) 분위기 구분 */
  function applyMode(mode, stepLabel) {
    if (!stage) return;
    mode = (mode === 'sit') ? 'sit' : 'sim';
    stage.classList.toggle('vn-mode-sit', mode === 'sit');
    stage.classList.toggle('vn-mode-sim', mode === 'sim');
    stage.setAttribute('data-vn-mode', mode);
    if (vn && vn.root) {
      var tl = vn.root.querySelector('.vn-topleft');
      if (tl) {
        var tag = tl.querySelector('.vn-mode-tag');
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'vn-mode-tag';
          var backBtn = tl.querySelector('.vn-back');
          tl.insertBefore(tag, backBtn ? backBtn.nextSibling : tl.firstChild);
        }
        tag.textContent = (mode === 'sit')
          ? ('💡 연습' + (stepLabel ? ' · ' + stepLabel : ''))
          : '🔥 실전 미션';
      }
    }
  }

  function display(cfg, handlers) {
    var c = Object.assign({}, cfg);
    c.showBack = cfg.showBack !== false;
    c.onBack = onBack;
    c.onSelect = onSelect;
    c.onAdvance = function () {
      var h = cur;
      if (h && typeof h.advance === 'function') { try { h.advance(); } catch (e) { /* */ } }
    };
    c.onHint = null;
    if (c.typewriter == null) c.typewriter = true;
    if (c.typeSpeed == null) c.typeSpeed = 18;
    if (c.lockOnSelect == null) c.lockOnSelect = true;
    cur = handlers || null;
    ensureStage();
    stage.style.display = 'block';
    document.body.classList.add('vn-on');
    active = true;
    if (!vn) { vn = VNDialogue.mount(stage, c); bindMute(vn); }
    else vn.setScene(c);
    applyMode((handlers && handlers.mode) || 'sim', c.stepLabel || '');
  }

  function onSelect(choice, idx) {
    if (busy) return;
    var snap = cur;
    if (!snap) return;
    busy = true;
    var delay = (typeof snap.delay === 'number') ? snap.delay : 420;
    pendingTimer = setTimeout(function () {
      pendingTimer = null;
      destroyOnly();
      try { if (snap && typeof snap.pick === 'function') snap.pick(idx, choice); } catch (e) { /* */ }
      busy = false;
      evaluate();
      if (needEval) { needEval = false; evaluate(); }
    }, delay);
  }

  function onBack() {
    var snap = cur;
    destroyOnly();
    try { if (snap && typeof snap.back === 'function') snap.back(); } catch (e) { /* */ }
    evaluate();
  }

  function backToSimList() {
    var b = document.querySelector('#simRoot .sim-top .sbtn');
    if (b) b.click();
  }
  function backToStageList() {
    var b = document.querySelector('.sv-top .back') || document.querySelector('.sv .back');
    if (b) b.click();
    else closeVN();
  }

  /* ============================================================
     SIM — 가족 B: ctrl.dlg(s) + SIM.pick(i) (01 · 05 · 06 · 10)
     ============================================================ */
  function evalB() {
    var S = getSIM();
    var s = S && S.s, c = S && S.ctrl;
    var root = document.getElementById('simRoot');
    if (!s || !c || !root || typeof c.dlg !== 'function') return closeVN();
    if (!(s.turnMode === 'talk' || s.turnMode === 'repair')) return closeVN();
    var o = null;
    try { o = c.dlg(s); } catch (e) { o = null; }
    if (!o) return closeVN();
    if (!o.opts && !o.mine) return closeVN();

    var w = document.getElementById('world');
    var bg = (w && urlOf(w.style.backgroundImage)) || (c.cuts && c.cuts[s.cut || 'a']) || c.world || '';
    var ex = (s.exprs && o.who && s.exprs[o.who]) || '';
    var opts = o.opts || [];
    var turnIds = c.turns ? Object.keys(c.turns) : [];
    var step = turnIds.length ? ('대화 ' + Math.min(Math.max(turnIds.indexOf(s.turnId) + 1, 1), turnIds.length) + '/' + turnIds.length) : '대화';
    if (o.kind === 'repair') step = '수습 대화';
    var isRepair = (o.kind === 'repair' || s.turnMode === 'repair');
    var choices = opts.map(function (op, i) {
      var known = (op.k === 'good' || op.k === 'bad');
      var ok = op.k === 'good' || op.ok === true;
      return {
        id: 'o' + i, label: op.t,
        result: known ? (ok ? 'correct' : 'wrong') : undefined,
        delta: known ? (ok ? (isRepair ? 5 : 10) : (isRepair ? -5 : -15)) : undefined
      };
    });
    var trust = Math.round(typeof s.mood === 'number' ? s.mood : (typeof s.trust === 'number' ? s.trust : 60));
    var portrait = faceSrcOf(o.pic);
    var hint = plain(o.tip || '');
    var hintOpen = false;
    if (isRepair && hint && o.tipKind === 'bad') hintOpen = true;
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: portrait,
      mood: moodOf(ex, null, o.tone), speaker: o.who || '친구', speakerColor: '#3884FC',
      text: plain(o.text), hint: hint, hintOpen: hintOpen, choices: choices,
      trust: trust, stepLabel: step
    };
    var key = [bg, cfg.mood, cfg.speaker, cfg.text, cfg.hint, hintOpen ? 'o' : '', choices.map(function (x) { return x.label; }).join('|'), trust].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, { pick: function (i) { S.pick(i); }, back: backToSimList, mode: 'sim' });
  }

  /* ============================================================
     SIM — 가족 A: SIM.s.talk + SIM.talkChoice(i) (07 · 08 · 09)
     ============================================================ */
  function evalA() {
    var S = getSIM();
    var s = S && S.s, c = S && S.ctrl;
    if (!s || !c || !s.talk || typeof S.talkChoice !== 'function') return closeVN();
    var script = (typeof S.activeScript === 'function') ? S.activeScript() : ((c.talks && c.talks[s.talk]) || (s.talk === 'final' ? c.finalTalk : null));
    if (!script) return closeVN();
    var turns = script.turns || [];
    var n = turns.length;
    var turn = turns[Math.min(s.talkTurn, Math.max(0, n - 1))];
    var rp = s.talkReply;
    var sc = document.querySelector('.scene-bg.on') || document.querySelector('.scene-bg');
    var bg = (sc && urlOf(sc.style.backgroundImage)) || c.world || '';
    var face = rp ? rp.face : ((turn && turn.face) || script.face || s.face || '🙂');
    var portrait = script.pt || (c.helper && c.helper.pt) || '';
    var who = script.who || (c.helper && c.helper.name) || '친구';
    var text = '', hint = '', choices = [], step = '대화';
    var pick = null;
    if (rp) {
      text = rp.say || '';
      step = '대화 ' + Math.min(s.talkTurn + 1, n) + '/' + n;
      pick = function () { /* 반응 후 자동으로 다음 턴 */ };
    } else if (s.repair) {
      text = s.faceLine || (turn && turn.say) || '';
      hint = '방금 말 때문에 상대가 더 불편해졌어요. 수습할 말을 골라요.';
      var rg = (turn && turn.repairGood) || script.repairGood || '죄송해요. 제가 너무 성급하게 말했어요. 다시 말씀드려도 될까요?';
      var rb = (turn && turn.repairBad) || script.repairBad || '별거 아니잖아요. 왜 그러세요?';
      choices = [
        { id: 'r0', label: rg, result: 'correct', delta: 10 },
        { id: 'r1', label: rb, result: 'wrong', delta: -15 }
      ];
      step = '수습 대화';
      pick = function (i) { S.talkRepair(i === 0); };
    } else if (turn) {
      text = turn.say || '';
      hint = turn.tip || script.tip || '';
      choices = (turn.choices || []).map(function (ch, i) {
        return { id: 'c' + i, label: ch.t, result: ch.ok ? 'correct' : 'wrong', delta: ch.ok ? 10 : -15 };
      });
      step = '대화 ' + Math.min(s.talkTurn + 1, n) + '/' + n;
      pick = function (i) { S.talkChoice(i); };
    } else return closeVN();

    var trust = Math.round(typeof s.trust === 'number' ? s.trust : 65);
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: portrait,
      mood: moodOf(face, s.faceLabel), speaker: who, speakerColor: '#3884FC',
      text: plain(text), hint: plain(hint), choices: choices,
      trust: trust, stepLabel: step
    };
    var key = [bg, cfg.mood, cfg.speaker, cfg.text, cfg.hint, choices.map(function (x) { return x.label; }).join('|'), trust].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, { pick: pick, back: backToSimList, mode: 'sim' });
  }

  /* ============================================================
     SIM — 가족 C: SIM.dlg(o) + SIM.dlgTap(i)  (11 · 02 · 03 · 04 · 12)
     ============================================================ */
  function portraitOfDlg(o) {
    if (!o) return '';
    if (o.pic) return faceSrcOf(o.pic);
    if (typeof o.faceImg === 'string' && o.faceImg) return o.faceImg;
    if (typeof o.face === 'string') {
      if (/^img\//.test(o.face)) return o.face;
      var m = /<img[^>]+src=["']([^"']+)["']/i.exec(o.face);
      if (m) return m[1];
    }
    return '';
  }
  function faceEmojiOf(o) {
    var arr = [o && o.face];
    for (var i = 0; i < arr.length; i++) {
      var v = arr[i];
      if (typeof v !== 'string') continue;
      if (/<img/i.test(v)) continue;
      var m = v.replace(/<[^>]*>/g, '').trim();
      if (m && m.length <= 8) return m;
    }
    return '';
  }
  function simBg(S) {
    var w = document.getElementById('world');
    var bg = (w && urlOf(w.style.backgroundImage)) || '';
    if (!bg && S && S.ctrl) bg = S.ctrl.world || (S.ctrl.cuts && S.ctrl.cuts[(S.s && S.s.cut) || 'a']) || '';
    return bg || '';
  }
  function simTrust(S) {
    var s = (S && S.s) || {};
    var keys = ['safety', 'manner', 'mood', 'trust', 'sd', 'plan', 'conf'];
    for (var i = 0; i < keys.length; i++) {
      var v = s[keys[i]];
      if (typeof v === 'number' && isFinite(v)) return Math.round(v);
    }
    return 60;
  }

  function evalC() {
    var S = getSIM();
    var d = document.getElementById('simDlg');
    var o = curDlg;
    if (!S || !o || !d || d.style.display === 'none' || !document.getElementById('simRoot')) return closeVN();
    if (!o.who || !o.text) return closeVN();
    var btns = o.buttons || [];
    if (!btns.length) return closeVN();
    var bg = simBg(S);
    var portrait = portraitOfDlg(o);
    var emo = faceEmojiOf(o);
    var mood = '';
    if (emo && EXPR_MOOD[emo]) mood = EXPR_MOOD[emo];
    else if (portrait) mood = (/p-boy/.test(portrait) ? '생각 중' : '지켜보는 중');
    var choices = btns.map(function (b, i) { return { id: 'b' + i, label: b.t }; });
    var trust = simTrust(S);
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: portrait,
      mood: mood, speaker: o.who, speakerColor: '#3884FC',
      text: plain(o.text), hint: plain(o.tip || ''), choices: choices,
      trust: trust, stepLabel: '대화'
    };
    var key = [bg, cfg.speaker, cfg.mood, cfg.text, cfg.hint, choices.map(function (x) { return x.label; }).join('|'), trust].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, {
      pick: function (i) { S.dlgTap(i); },
      back: function () { try { S.closeDlg(); } catch (e) { /* */ } backToSimList(); },
      mode: 'sim'
    });
  }

  /* ============================================================
     SIM — 가족 T: TALK.def + TALK.pick(i) (02 · 03 · 04 · 12)
     ============================================================ */
  var talkFb = null;

  function portraitOfTalk(d) {
    if (!d) return '';
    var c = [d.avImg, d.img, d.portrait];
    for (var i = 0; i < c.length; i++) {
      if (typeof c[i] === 'string' && /^img\//.test(c[i])) return c[i];
    }
    if (typeof d.av === 'string' && /^img\//.test(d.av)) return d.av;
    if (typeof d.face === 'string') {
      var m = /<img[^>]+src=["']([^"']+)["']/i.exec(d.face);
      if (m) return m[1];
      if (/^img\//.test(d.face)) return d.face;
    }
    return '';
  }
  function faceEmojiOfTalk(d) {
    if (!d) return '';
    var arr = [d.face, d.av];
    for (var i = 0; i < arr.length; i++) {
      var v = arr[i];
      if (typeof v !== 'string') continue;
      if (/<img/i.test(v)) continue;
      var m = v.replace(/<[^>]*>/g, '').trim();
      if (m && m.length <= 8) return m;
    }
    return '';
  }
  function closeTalkQuiet() {
    var h = document.getElementById('simTalk'); if (h) h.innerHTML = '';
    var T = getTALK();
    if (T) { try { T.def = null; T.done = false; } catch (e) { /* */ } }
    talkFb = null;
  }

  function evalTalkSim(T) {
    var S = getSIM();
    var d = T.def;
    if (!d) return closeVN();
    var steps = d.steps || [];
    var done = !!T.done;
    if (!done && !steps.length) return closeVN();
    var st = done ? null : steps[Math.min(T.step, steps.length - 1)];
    var bg = simBg(S);
    var portrait = portraitOfTalk(d);
    var emo = faceEmojiOfTalk(d);
    var mood = (emo && EXPR_MOOD[emo]) ? EXPR_MOOD[emo] : (portrait ? '지켜보는 중' : '');
    var trust = simTrust(S);
    var text = '', hint = '', hintOpen = false, choices = [], stepLabel = '';
    if (done) {
      text = plain(d.closing || d.endNote || '대화를 마쳤어요.');
      hint = plain(d.endNote || '');
      choices = [{ id: 'tend', label: '대화 마치기 · 닫기' }];
      stepLabel = '대화 완료';
    } else {
      text = plain(st.say);
      if (talkFb && talkFb.step === T.step) { hint = '❗ ' + talkFb.text; hintOpen = true; }
      else hint = plain(d.role || '');
      choices = (st.choices || []).map(function (c, i) {
        var bad = !!c.bad;
        return { id: 'tc' + i, label: c.t, result: bad ? 'wrong' : 'correct', delta: bad ? -10 : 10 };
      });
      stepLabel = '대화 ' + Math.min(T.step + 1, steps.length) + '/' + steps.length;
    }
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: portrait, mood: mood,
      speaker: d.who || '친구', speakerColor: '#3884FC',
      text: text, hint: hint, hintOpen: hintOpen, choices: choices,
      trust: trust, stepLabel: stepLabel
    };
    var key = [bg, cfg.speaker, cfg.mood, cfg.text, cfg.hint, hintOpen ? 'o' : '', choices.map(function (x) { return x.label; }).join('|'), trust, stepLabel].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, {
      delay: 650,
      pick: function (i) {
        if (done) { try { T.close(); } catch (e) { /* */ } return; }
        var c = st.choices && st.choices[i]; if (!c) return;
        if (c.bad) {
          var t = (typeof c.bad === 'string') ? c.bad : (c.fb || '');
          talkFb = { step: T.step, text: plain(t || '다시 생각해 봐요.') };
        } else talkFb = null;
        try { T.pick(i); } catch (e) { /* */ }
      },
      back: function () { closeTalkQuiet(); backToSimList(); },
      mode: 'sim'
    });
  }

  /* ============================================================
     상황연습 SIT 1단계 — SIT.sit.opts + SIT.pick(i) (01~12)
     ============================================================ */
  var sitSeen = null, sitWrongIdx = -1, sitCorrected = null;

  function sitBg() {
    var pv = document.querySelector('.pv-bg');
    if (pv && pv.style && pv.style.backgroundImage) {
      var u = urlOf(pv.style.backgroundImage);
      if (u) return u;
    }
    var img = document.querySelector('.q-scene-img');
    if (img) { var s = img.getAttribute('src'); if (s) return s; }
    return '';
  }
  function portraitOfSit(s) {
    if (!s) return '';
    if (s.pic) return faceSrcOf(s.pic);
    if (s.who && typeof s.who === 'object' && s.who.pic) return faceSrcOf(s.who.pic);
    return '';
  }
  function phoneSpeaker(ph) {
    if (!ph) return '휴대전화';
    if (ph.view === 'picker') return '휴대전화 연락처';
    var msgs = ph.msgs || [];
    var senders = {}, lastBy = '';
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      if (m && m.t === 'in' && m.by) { senders[m.by] = 1; lastBy = m.by; }
    }
    var ks = Object.keys(senders);
    if (ks.length === 1 && ks[0].length > 1) return ks[0];
    if (ph.caller && ph.caller.name) return ph.caller.name;
    return ph.title || '휴대전화';
  }
  function phoneText(ph) {
    if (!ph) return '';
    var msgs = ph.msgs || [];
    var lines = [];
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i]; if (!m) continue;
      if (m.t === 'in' || m.t === 'sys' || m.t === 'draft' || m.t === 'link') {
        if (m.x) lines.push(String(m.x));
      }
    }
    if (lines.length) return lines.slice(-3).join(' / ');
    if (ph.rows && ph.rows.length) {
      return ph.rows.map(function (r) { return (r.name || '') + (r.sub ? ' (' + r.sub + ')' : ''); }).join(' / ');
    }
    if (ph.draft) return ph.draft;
    if (ph.caption) return ph.caption;
    if (ph.receipt) {
      var rc = ph.receipt, parts = [];
      if (rc.shop) parts.push(String(rc.shop));
      if (rc.lines && rc.lines.length) parts = parts.concat(rc.lines);
      if (rc.num) parts.push('매장 번호 ' + rc.num);
      if (parts.length) return parts.join(' · ');
    }
    if (ph.clue) {
      var cl = ph.clue;
      var rows = (cl.rows || []).map(function (r) { return (r.name || '') + (r.sub ? ' — ' + r.sub : ''); });
      if (rows.length) return (cl.title ? cl.title + ': ' : '') + rows.join(' / ');
    }
    if (ph.text) return ph.text;
    if (ph.title) return ph.title + (ph.sub ? ' · ' + ph.sub : '');
    return '';
  }
  function sitSceneInfo(s, A) {
    var out = { speaker: '상황 안내', portrait: '', mood: '지켜보는 중', text: '', hint: '', hintOpen: false };
    if (s.who && typeof s.who === 'object' && s.who.name) {
      out.speaker = s.who.name;
      out.portrait = faceSrcOf(s.who.pic);
      out.text = s.say || s.q || '';
      out.hint = s.q || '';
      return out;
    }
    if (s.say && s.name) {
      out.speaker = s.name; out.portrait = faceSrcOf(s.pic);
      out.text = s.say; out.hint = s.q || '';
      return out;
    }
    if (s.bd && s.bd.who) {
      out.speaker = s.bd.who;
      out.portrait = s.bd.pt || '';
      out.text = (A && A.faceLine) || s.bd.status || s.q || '';
      out.mood = (A && A.faceLabel) || '지켜보는 중';
      out.hint = s.q || '';
      return out;
    }
    if (s.flip && s.flip.b) {
      out.speaker = s.flip.b.who || '친구';
      var pvimg = document.querySelector('.pv-face img');
      out.portrait = pvimg ? (pvimg.getAttribute('src') || '') : '';
      out.text = (A && A.faceLine) || s.flip.b.outer || s.q || '';
      out.mood = (A && A.faceLabel) || '지켜보는 중';
      out.hint = s.q || '';
      return out;
    }
    if (s.avatar && s.who) {
      out.speaker = (A && A.who) || s.who;
      out.portrait = (A && A.avatar) || s.avatar || '';
      out.text = (A && A.faceLine) || s.q || '';
      out.mood = (A && A.faceLabel) || '지켜보는 중';
      out.hint = s.q || '';
      return out;
    }
    if (s.phone && typeof s.phone.caption === 'string' && s.phone.caption) {
      var caller = s.phone.caller || {};
      out.speaker = caller.name || '전화';
      out.text = s.phone.caption;
      var extra = [caller.num, caller.sub].filter(Boolean).join(' · ');
      out.hint = (s.q || '') + (extra ? ' (' + extra + ')' : '');
      out.mood = '전화 중';
      return out;
    }
    if (s.phone) {
      out.speaker = phoneSpeaker(s.phone);
      out.text = phoneText(s.phone) || s.q || '';
      out.hint = s.q || '';
      out.mood = '휴대전화';
      return out;
    }
    out.text = s.q || '';
    var memoTxt = '';
    if (s.task && s.task.memo && s.task.memo.lines) {
      memoTxt = (s.task.memo.title || '메모') + ' — ' + s.task.memo.lines.join(' · ');
    }
    out.hint = memoTxt || (s.task && s.task.hint) || s.retry || '';
    out.hintOpen = !!memoTxt;
    return out;
  }
  function sitState() {
    var S = getSIT();
    if (!S || !S.sit || S.step !== 1 || S.finished) return null;
    if (!document.querySelector('.sv .q-card') || !document.getElementById('svOpts')) return null;
    if (!document.querySelector('.sv-top .back') && !document.querySelector('.sv .back')) return null;
    return S;
  }
  function evalSit() {
    var S = getSIT(), s = S.sit, A = S.A || {};
    if (sitSeen !== s) { sitSeen = s; sitWrongIdx = -1; }
    /* 정답을 골라 2단계로 넘어가는 사이(일부 차시는 260ms 뒤 전환)에 VN 이 다시 열리지 않게 */
    if (sitCorrected === s) return closeVN();
    var bg = sitBg();
    var info = sitSceneInfo(s, A);
    var wrongOpt = (sitWrongIdx >= 0 && s.opts) ? s.opts[sitWrongIdx] : null;
    var trust = Math.max(0, Math.min(100, 70 - (S.wrongCount || 0) * 10));
    var cfg, handlers;
    if (S.repair) {
      var rp = s.repair || {}, bad = s.bad || {};
      var rf = (S.repairBad > 0) ? '아직 상대가 더 난처해해요. 진심이 담긴 수습 문장을 다시 골라요.'
        : ((wrongOpt && wrongOpt.fb) ? plain(wrongOpt.fb) : plain(s.retry || ''));
      var rChoices = [
        { id: 'r0', label: '🙏 ' + (rp.good || '죄송해요. 제가 너무 성급하게 말했어요. 다시 말씀드려도 될까요?'), result: 'correct', delta: 10 },
        { id: 'r1', label: '✕ ' + (rp.bad || '별거 아니잖아요. 왜 그러세요?'), result: 'wrong', delta: -10 }
      ];
      cfg = {
        bg: bg, bgPos: '50% 45%', portrait: info.portrait,
        mood: (A.faceLabel || bad.label || '서운함'), speaker: info.speaker, speakerColor: '#3884FC',
        text: plain(A.faceLine || bad.line || '…'), hint: rf, hintOpen: !!rf,
        choices: rChoices, trust: trust, stepLabel: '수습 대화'
      };
      handlers = {
        delay: 650,
        pick: function (i) { if (i === 0) sitWrongIdx = -1; try { S.repairPick(i === 0); } catch (e) { /* */ } },
        back: backToStageList, mode: 'sit'
      };
    } else {
      var choices = (s.opts || []).map(function (o, i) {
        return { id: 'o' + i, label: o.t, result: o.ok ? 'correct' : 'wrong', delta: o.ok ? 10 : -10 };
      });
      var hint = info.hint || '';
      var hintOpen = !!info.hintOpen;
      var fbText = wrongOpt ? plain(wrongOpt.fb || '') : '';
      if (fbText) { hint = '❗ ' + fbText; hintOpen = true; }
      cfg = {
        bg: bg, bgPos: '50% 45%', portrait: info.portrait,
        mood: info.mood, speaker: info.speaker, speakerColor: '#3884FC',
        text: plain(info.text), hint: hint, hintOpen: hintOpen,
        choices: choices, trust: trust, stepLabel: 'Q · ' + (s.id || '')
      };
      handlers = {
        delay: 700,
        pick: function (i) {
          var o = s.opts && s.opts[i];
          sitWrongIdx = (o && !o.ok) ? i : -1;
          if (o && o.ok) sitCorrected = s;
          try { S.pick(i); } catch (e) { /* */ }
        },
        back: backToStageList, mode: 'sit'
      };
    }
    var key = [bg, cfg.speaker, cfg.mood, cfg.text, cfg.hint, hintOpen ? 'o' : '', (cfg.choices || []).map(function (x) { return x.label; }).join('|'), trust, cfg.stepLabel].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, handlers);
  }

  /* ============================================================
     체험 HANDS talk — HANDS.H 의 talk 장면 + HANDS.talkPick(i) (06)
     ============================================================ */
  var talkH = null, talkLogShown = 0, talkWrong = 0;

  function handsTalkState() {
    var H = getHANDS();
    if (!H || !H.H || typeof H.ph !== 'function' || typeof H.pst !== 'function') return null;
    if (!document.querySelector('#svBoard .hs-talk')) return null;
    var ph, pst;
    try { ph = H.ph(); pst = H.pst(); } catch (e) { return null; }
    if (!ph || !pst || ph.scene !== 'talk') return null;
    return { H: H, ph: ph, pst: pst };
  }
  function evalHandsTalk(st) {
    var H = st.H, ph = st.ph, pst = st.pst;
    if (H.H !== talkH) { talkH = H.H; talkLogShown = (pst.log || []).length; talkWrong = 0; }
    if (pst.done) return closeVN();
    var steps = ph.steps || [];
    if (!steps.length) return closeVN();
    var log = pst.log || [];
    var S = getSIT();
    var sit = (S && S.sit) || {};
    var bg = sitBg();
    var trust = Math.max(0, Math.min(100, 70 + (pst.step || 0) * 10 - talkWrong * 10));
    var total = steps.length;
    var stepLabel = '대화 ' + Math.min((pst.step || 0) + 1, total) + '/' + total;
    var cfg = null, handlers = null;
    if (talkLogShown < log.length) {
      var e = log[talkLogShown] || {};
      var isMe = e.who === 'me';
      cfg = {
        bg: bg, bgPos: '50% 45%',
        portrait: isMe ? portraitOfSit(sit) : 'img/p-pharm.jpg',
        mood: isMe ? '내가 말해요' : '이야기 중',
        speaker: isMe ? (sit.name || '나') : '약사님', speakerColor: isMe ? '#0EA5E9' : '#3884FC',
        text: plain(e.t), hint: '', choices: [], trust: trust, stepLabel: stepLabel
      };
      handlers = {
        advance: function () { if (talkLogShown < log.length) { talkLogShown++; evaluate(); } },
        pick: null, back: backToStageList, mode: 'sit'
      };
    } else if (pst.lock || (pst.step || 0) >= total) {
      return;
    } else {
      var step = steps[pst.step] || {};
      var lastPharm = '';
      for (var k = log.length - 1; k >= 0; k--) {
        if (log[k] && log[k].who !== 'me') { lastPharm = log[k].t; break; }
      }
      var msg = (H._msg && (H._msg.kind === 'err' || H._msg.kind === 'hint')) ? H._msg : null;
      var hint = plain(step.prompt || '');
      var hintOpen = false;
      if (msg) { hint = (msg.kind === 'err' ? '❗ ' : '💡 ') + plain(msg.text); hintOpen = true; }
      var choices = (step.choices || []).map(function (c, i) {
        return { id: 'tc' + i, label: c.t, result: c.ok ? 'correct' : 'wrong', delta: c.ok ? 10 : -10 };
      });
      cfg = {
        bg: bg, bgPos: '50% 45%', portrait: 'img/p-pharm.jpg', mood: '이야기 중',
        speaker: '약사님', speakerColor: '#3884FC',
        text: plain(lastPharm), hint: hint, hintOpen: hintOpen,
        choices: choices, trust: trust, stepLabel: stepLabel
      };
      handlers = {
        delay: 650,
        pick: function (i) {
          var st2 = handsTalkState(); if (!st2) return;
          var step2 = (st2.ph.steps || [])[st2.pst.step]; if (!step2) return;
          var c = step2.choices && step2.choices[i]; if (!c) return;
          if (!c.ok) talkWrong++;
          try { st2.H.talkPick(i); } catch (e) { /* */ }
        },
        back: backToStageList, mode: 'sit'
      };
    }
    if (!cfg) return;
    var key = [bg, cfg.speaker, cfg.mood, cfg.text, cfg.hint, hintOpen ? 'o' : '', (cfg.choices || []).map(function (x) { return x.label; }).join('|'), trust, stepLabel].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, handlers);
  }

  /* ============================================================
     지금 화면에 맞는 대화 가족 찾기
     ============================================================ */
  function evaluate() {
    if (busy) { needEval = true; return; }
    var S = getSIM();
    if (document.getElementById('simRoot')) {
      var T = getTALK();
      if (T && T.def) return evalTalkSim(T);
      if (S) {
        if (typeof S.pick === 'function') return evalB();
        if (typeof S.talkChoice === 'function') return evalA();
        if (typeof S.dlgTap === 'function') return evalC();
      }
      curDlg = null; talkFb = null;
      return closeVN();
    }
    curDlg = null;
    var hs = handsTalkState();
    if (hs) return evalHandsTalk(hs);
    if (sitState()) return evalSit();
    return closeVN();
  }

  /* ============================================================
     기존 차시 메서드에 조용히 얹기 (원래 동작은 그대로)
     ============================================================ */
  function wrapOn(obj, name, after) {
    if (!obj) return;
    var orig = obj[name];
    if (typeof orig !== 'function' || orig.__vnWrapped) return;
    var fn = function () {
      var r = orig.apply(this, arguments);
      try { after(); } catch (e) { /* */ }
      return r;
    };
    fn.__vnWrapped = true;
    obj[name] = fn;
  }

  var SIMO = getSIM();
  if (SIMO) {
    wrapOn(SIMO, 'updDlg', evaluate);          // 가족 B
    wrapOn(SIMO, 'renderTalk', evaluate);      // 가족 A
    wrapOn(SIMO, 'renderTalkPanel', evaluate); // 가족 A
    wrapOn(SIMO, 'closeDlg', function () { curDlg = null; evaluate(); });
    if (typeof SIMO.dlg === 'function' && typeof SIMO.dlgTap === 'function') {
      var origDlg = SIMO.dlg;
      var wrappedDlg = function (o) {
        curDlg = o || null;
        var r = origDlg.apply(this, arguments);
        try { evaluate(); } catch (e) { /* */ }
        return r;
      };
      wrappedDlg.__vnWrapped = true;
      SIMO.dlg = wrappedDlg;
      wrapOn(SIMO, 'dlgTap', function () { evaluate(); });
    }
  }

  var TALKO = getTALK();
  if (TALKO) {
    wrapOn(TALKO, 'start', function () { talkFb = null; evaluate(); });
    wrapOn(TALKO, 'render', evaluate);
    wrapOn(TALKO, 'pick', evaluate);
    wrapOn(TALKO, 'close', function () { talkFb = null; evaluate(); });
  }

  var HANDO = getHANDS();
  if (HANDO) {
    wrapOn(HANDO, 'upd', evaluate);
    wrapOn(HANDO, 'talkPick', evaluate);
    wrapOn(HANDO, 'mount', evaluate);
    wrapOn(HANDO, 'nextPhase', evaluate);
    wrapOn(HANDO, 'phaseDone', evaluate);
    wrapOn(HANDO, 'clear', function () { if (talkH) { talkH = null; talkLogShown = 0; talkWrong = 0; } evaluate(); });
  }

  var SITO = getSIT();
  if (SITO) {
    wrapOn(SITO, 'open', function () { sitSeen = null; sitWrongIdx = -1; sitCorrected = null; talkH = null; talkLogShown = 0; talkWrong = 0; evaluate(); });
    wrapOn(SITO, 'render', evaluate);
    wrapOn(SITO, 'pick', evaluate);
    wrapOn(SITO, 'repairPick', evaluate);
    wrapOn(SITO, 'next', evaluate);
    wrapOn(SITO, 'complete', evaluate);
  }

  /* 화면 전환이 메서드를 거치지 않는 경우를 대비한 가벼운 감시 */
  var tick = setInterval(function () {
    try { evaluate(); } catch (e) { /* */ }
  }, 300);
  timers.push(tick);

  window.VNBridge = {
    evaluate: evaluate,
    close: closeVN,
    isActive: function () { return active; },
    mute: isMuted,
    stop: function () { timers.forEach(function (t) { clearInterval(t); }); closeVN(); }
  };
})();
