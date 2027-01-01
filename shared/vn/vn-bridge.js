/* ============================================================
   VN 브리지 (대화형 05 · 07 · 08 · 09 · 10 · 11 공용)
   --------------------------------------------------------------------------
   기존 시뮬레이션(SIM)의 완료 처리·진단·오토세이브는 그대로 두고,
   대화 턴이 열려 있는 동안만 승인 시안(1인칭 VN UI — vn-dialogue.css/js)을
   화면 전체에 얹는다. 선택하면 VN 선택지를 잠깐 보여 준 뒤,
   원래 SIM 의 선택 함수를 그대로 호출해 나머지 흐름은 기존 코드가 처리한다.
   · localStorage · AutoSave · RC 에 아무것도 쓰지 않는다.
   · ?demo=1(칠판 시범 모드)에서도 학생 기록을 건드리지 않는다.
   ============================================================ */
(function () {
  'use strict';
  if (!window.VNDialogue || typeof SIM === 'undefined') return;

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

  function display(cfg, handlers) {
    var c = Object.assign({}, cfg);
    c.showBack = true;
    c.onBack = onBack;
    c.onSelect = onSelect;
    c.onAdvance = null;
    c.onHint = null;
    c.typewriter = true;
    c.typeSpeed = 18;
    c.lockOnSelect = true;
    cur = handlers || null;
    ensureStage();
    stage.style.display = 'block';
    document.body.classList.add('vn-on');
    active = true;
    if (!vn) vn = VNDialogue.mount(stage, c);
    else vn.setScene(c);
  }

  function onSelect(choice, idx) {
    if (busy) return;
    var snap = cur;
    busy = true;
    pendingTimer = setTimeout(function () {
      pendingTimer = null;
      destroyOnly();
      try { if (snap && snap.pick) snap.pick(idx); } catch (e) { /* */ }
      busy = false;
      evaluate();
      if (needEval) { needEval = false; evaluate(); }
    }, 420);
  }

  function onBack() {
    var snap = cur;
    destroyOnly();
    try { if (snap && snap.back) snap.back(); } catch (e) { /* */ }
    evaluate();
  }

  function backToSimList() {
    var b = document.querySelector('#simRoot .sim-top .sbtn');
    if (b) b.click();
  }

  /* ---------- 가족 B: ctrl.dlg(s) + SIM.pick(i) (05 · 10) ---------- */
  function evalB() {
    var s = SIM.s, c = SIM.ctrl;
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
    var choices = opts.map(function (op, i) {
      var known = (op.k === 'good' || op.k === 'bad');
      var ok = op.k === 'good' || op.ok === true;
      return {
        id: 'o' + i, label: op.t,
        result: known ? (ok ? 'correct' : 'wrong') : undefined,
        delta: known ? (ok ? 10 : -15) : undefined
      };
    });
    var trust = Math.round(typeof s.mood === 'number' ? s.mood : (typeof s.trust === 'number' ? s.trust : 60));
    var portrait = o.pic ? (typeof window.faceSrc === 'function' ? window.faceSrc(o.pic) : ('img/p-' + o.pic + '.jpg')) : '';
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: portrait,
      mood: moodOf(ex, null, o.tone), speaker: o.who || '친구', speakerColor: '#3884FC',
      text: plain(o.text), hint: plain(o.tip || ''), choices: choices,
      trust: trust, stepLabel: step
    };
    var key = [bg, cfg.mood, cfg.speaker, cfg.text, cfg.hint, choices.map(function (x) { return x.label; }).join('|'), trust].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, { pick: function (i) { SIM.pick(i); }, back: backToSimList });
  }

  /* ---------- 가족 A: SIM.s.talk + SIM.talkChoice(i) (07 · 08 · 09) ---------- */
  function evalA() {
    var s = SIM.s, c = SIM.ctrl;
    if (!s || !c || !s.talk || typeof SIM.talkChoice !== 'function') return closeVN();
    var script = (typeof SIM.activeScript === 'function') ? SIM.activeScript() : ((c.talks && c.talks[s.talk]) || (s.talk === 'final' ? c.finalTalk : null));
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
      pick = function (i) { SIM.talkRepair(i === 0); };
    } else if (turn) {
      text = turn.say || '';
      hint = turn.tip || script.tip || '';
      choices = (turn.choices || []).map(function (ch, i) {
        return { id: 'c' + i, label: ch.t, result: ch.ok ? 'correct' : 'wrong', delta: ch.ok ? 10 : -15 };
      });
      step = '대화 ' + Math.min(s.talkTurn + 1, n) + '/' + n;
      pick = function (i) { SIM.talkChoice(i); };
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
    display(cfg, { pick: pick, back: backToSimList });
  }

  /* ---------- 가족 C: SIM.dlg(o) + SIM.dlgTap(i) (11) ---------- */
  function evalC() {
    var s = SIM.s, c = SIM.ctrl;
    var d = document.getElementById('simDlg');
    var o = curDlg;
    if (!s || !c || !o || !d || d.style.display === 'none' || !document.getElementById('simRoot')) return closeVN();
    var face = o.face || '';
    if (!o.who || !/^img\/p-/.test(face) || !o.text) return closeVN();
    var btns = o.buttons || [];
    if (!btns.length) return closeVN();
    var w = document.getElementById('world');
    var bg = (w && urlOf(w.style.backgroundImage)) || SIM.worldUrl || c.world || '';
    var choices = btns.map(function (b, i) { return { id: 'b' + i, label: b.t }; });
    var trust = Math.round((typeof s.safety === 'number' ? s.safety : 0) || (typeof s.manner === 'number' ? s.manner : 0) || 60);
    var cfg = {
      bg: bg, bgPos: '50% 45%', portrait: face,
      mood: (/p-boy/.test(face) ? '생각 중' : '지켜보는 중'), speaker: o.who, speakerColor: '#3884FC',
      text: plain(o.text), hint: plain(o.tip || ''), choices: choices,
      trust: trust, stepLabel: '대화'
    };
    var key = [bg, cfg.speaker, cfg.text, cfg.hint, choices.map(function (x) { return x.label; }).join('|')].join('~');
    if (active && key === lastKey) return;
    lastKey = key;
    display(cfg, {
      pick: function (i) { SIM.dlgTap(i); },
      back: function () { try { SIM.closeDlg(); } catch (e) { /* */ } backToSimList(); }
    });
  }

  function evaluate() {
    if (busy) { needEval = true; return; }
    if (!document.getElementById('simRoot')) return closeVN();
    if (typeof SIM.pick === 'function') return evalB();
    if (typeof SIM.talkChoice === 'function') return evalA();
    if (typeof SIM.dlgTap === 'function') return evalC();
    return closeVN();
  }

  /* ---------- 기존 SIM 메서드에 조용히 얹기 (원래 동작은 그대로) ---------- */
  function wrap(name, after) {
    var orig = SIM[name];
    if (typeof orig !== 'function' || orig.__vnWrapped) return;
    var fn = function () {
      var r = orig.apply(this, arguments);
      try { after(); } catch (e) { /* */ }
      return r;
    };
    fn.__vnWrapped = true;
    SIM[name] = fn;
  }
  wrap('updDlg', evaluate);          // 가족 B
  wrap('renderTalk', evaluate);      // 가족 A (07)
  wrap('renderTalkPanel', evaluate); // 가족 A (08·09)
  wrap('closeDlg', function () { curDlg = null; evaluate(); });

  if (typeof SIM.dlg === 'function' && typeof SIM.dlgTap === 'function') {
    var origDlg = SIM.dlg;
    var wrapped = function (o) {
      curDlg = o || null;
      var r = origDlg.apply(this, arguments);
      try { evaluate(); } catch (e) { /* */ }
      return r;
    };
    wrapped.__vnWrapped = true;
    SIM.dlg = wrapped;
  }

  /* SIM 이 새로 만들어지거나 사라질 때를 대비한 가벼운 감시 */
  var tick = setInterval(function () {
    try {
      if (!document.getElementById('simRoot')) {
        if (active || vn) closeVN();
        curDlg = null;
        return;
      }
      evaluate();
    } catch (e) { /* */ }
  }, 300);
  timers.push(tick);

  window.VNBridge = {
    evaluate: evaluate,
    close: closeVN,
    isActive: function () { return active; },
    stop: function () { timers.forEach(function (t) { clearInterval(t); }); closeVN(); }
  };
})();
