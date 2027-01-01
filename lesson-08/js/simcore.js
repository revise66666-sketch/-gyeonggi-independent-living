/* ============================================================
   SIM — 실전 시뮬레이션 엔진 (8차시 표현·거절 보드)
   · 표지 → 무대(장면 전환) + 사물 클릭 = 실물 확대 모달 + 인물 클릭 = 멀티턴 대화(얼굴 포트레이트)
   · 오선택 시 표정 급변 · 마음 온도(-15 💔) · 수습 롤플레이 분기 · 배경 틴트
   · 정답/공감 시 +10 ❤️ · 돌발 이벤트 · 온도계 · 말풍선 조립 · AAC 신호 · 후속 마무리 행동 → 결과 확인
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null,
  _timers: [], _flashT: null, _tintT: null, _ribT: null, _sceneKey: '', _openClue: null, _dragIdx: null, _readyAnnounced: false,

  enter(id) {
    this.stop();
    this.id = id;
    this.ctrl = window.L08_SIM_CTRL[id];
    this.buildIntro();
  },
  stop() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    clearTimeout(this._flashT); clearTimeout(this._tintT); clearTimeout(this._ribT);
    this.ctrl = null; this.s = null; this._sceneKey = ''; this._openClue = null; this._readyAnnounced = false;
  },
  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },

  /* ---------- 표지(인트로) ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${esc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L08.backSim()">‹ 목록</button>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </div>
      <div class="si-card">
        <div class="si-hero" style="background-image:url(${c.world})">
          <div class="si-hero-sh"></div>
          <div class="si-hero-tx">
            <span class="si-badge">⚡ ${esc(c.badge)} · 실전 활동</span>
            <h2>${esc(c.title)}</h2>
            <div class="si-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span></div>
          </div>
        </div>
        <div class="si-body">
          <div class="si-sec">
            <h4>어떤 상황인가요?</h4>
            <p>${esc(it.situation || '')}</p>
          </div>
          <div class="si-sec">
            <h4>해결할 미션</h4>
            <ul class="si-missions">${missions}</ul>
          </div>
        </div>
        <div class="si-foot"><button class="si-start" id="simStartBtn" onclick="SIM.start()">시뮬레이션 시작하기 →</button></div>
      </div>
    </div>`;
    window.onresize = null;
    document.documentElement.removeAttribute('data-wide');
  },

  start() {
    Snd.click();
    const c = this.ctrl;
    const s = {
      doneClues: {}, doneTalks: {}, fired: {}, scene: c.startScene || 'base', tableStage: 0,
      trust: 65, face: '😐', faceLabel: '지켜보는 중', faceLine: '아직 서로의 마음을 잘 모르는 상태예요.', tone: 'calm',
      talk: null, talkTurn: 0, talkReply: null, repair: null, talkBad: null,
      expr: { dial: 2, dialOk: false, bubble: {}, bubbleOk: false, aac: [], aacOk: false, wrongId: null, bubbleWrongId: null },
      exprDone: false, followDone: false, followBad: {}, showClues: false,
      mistakes: 0, ribbon: null, ribbonKind: '', finished: false, _openClue: null,
    };
    this.s = s;
    c.init && c.init(s);
    this.buildShell();
    this._sceneKey = '';
    this.applyScene(s.scene, true);
    this.renderAll();
    if (c.onStart) this.later(() => { if (this.s === s) c.onStart(this.s, this); }, 500);
  },

  restart() { Snd.click(); const id = this.id; this.enter(id); },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="sim-top">
        <button class="sbtn" onclick="L08.backSim()">‹ 목록</button>
        <span class="sbtn" style="pointer-events:none;background:rgba(24,14,42,.82)">${esc(c.badge)} · ${esc(c.short)}</span>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
        <button class="sbtn icon" onclick="SIM.restart()" aria-label="처음부터" title="처음부터">↻</button>
      </div>
      <div class="sim-body">
        <aside class="sim-hud" id="simHud"></aside>
        <section class="sim-center">
          <div class="sim-scene" id="simScene">
            <div class="scene-bg" id="sceneA"></div>
            <div class="scene-bg" id="sceneB"></div>
            <div class="tint"></div>
            <div id="hots"></div>
            <div id="eventRib"></div>
            <div class="beat-tag" id="beatTag"></div>
          </div>
          <div class="sim-talk" id="simTalk"></div>
        </section>
        <aside class="sim-board" id="simBoard"></aside>
      </div>
      <div class="flash" id="simFlash"></div>
      <div id="simModal"></div>
    </div>`;
    document.documentElement.removeAttribute('data-wide');
  },

  /* ---------- scene ---------- */
  applyScene(key, instant) {
    const c = this.ctrl, s = this.s;
    if (!c) return;
    const sc = (c.scenes && c.scenes[key]) || (c.scenes && c.scenes.base) || { img: c.world, pos: 'center', size: 'cover' };
    if (this._sceneKey === key && !instant) return;
    this._sceneKey = key; s.scene = key;
    const a = document.getElementById('sceneA'), b = document.getElementById('sceneB');
    if (!a || !b) return;
    const cur = a.classList.contains('on') ? a : b;
    const nxt = cur === a ? b : a;
    const style = (el) => {
      el.style.backgroundImage = `url(${sc.img || c.world})`;
      el.style.backgroundPosition = sc.pos || 'center';
      el.style.backgroundSize = sc.size || 'cover';
      el.style.filter = sc.filter || 'none';
    };
    if (instant) {
      style(a); a.classList.add('on'); b.classList.remove('on');
    } else {
      style(nxt);
      nxt.classList.add('on');
      cur.classList.remove('on');
      if (sc.name) this.ribbon('🎬 장면 전환 · ' + sc.name, 'clue', 3800);
      Snd.pop();
    }
  },

  ribbon(text, kind, ms) {
    const s = this.s; if (!s) return;
    s.ribbon = text; s.ribbonKind = kind || '';
    const el = document.getElementById('eventRib');
    if (el) el.innerHTML = text ? `<div class="event-rib ${kind || ''}">${esc(text)}</div>` : '';
    clearTimeout(this._ribT);
    if (text && ms !== 0) this._ribT = setTimeout(() => { if (this.s) { this.s.ribbon = null; const e = document.getElementById('eventRib'); if (e) e.innerHTML = ''; } }, ms || 4200);
  },

  /* ---------- render all ---------- */
  renderAll() {
    if (!this.s || !this.ctrl) return;
    this.renderHud();
    this.renderScene();
    this.renderTalk();
    this.renderBoard();
    this.updHots();
  },

  renderHud() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simHud'); if (!el) return;
    const goals = c.goals ? c.goals(s) : [];
    let first = -1;
    el.innerHTML = `<div class="hud-card">
        <div class="hc-top">⚡ ${esc(c.badge)} · 실전 활동</div>
        <h3>${esc(c.title)}</h3>
        <div class="hc-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span></div>
        <ul class="hud-goals">${goals.map((g, i) => {
          if (!g.done && first < 0) first = i;
          return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${esc(g.t)}</span></li>`;
        }).join('')}</ul>
      </div>
      <div class="hud-card trust-card ${s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : ''}" id="trustCard">
        <div class="trust-top">
          <div class="trust-face" id="trustFace" style="background-image:url(${esc(s.avatar || '')})">${s.avatar ? `<span class="trust-emoji">${s.face}</span>` : s.face}</div>
          <div class="trust-meta">
            <div class="tm-who">${esc(s.whoName || '상대의 지금 표정')}</div>
            <div><span class="tm-label" id="trustLabel">${esc(s.faceLabel)}</span></div>
            <div class="tm-line" id="trustLine">${esc(s.faceLine)}</div>
          </div>
        </div>
        <div class="trust-bar-row"><span>❤️ 마음 온도</span><span class="trust-bar"><i id="trustFill" style="width:${Math.max(0, Math.min(100, s.trust))}%"></i></span><span class="trust-num" id="trustNum">${Math.round(s.trust)}</span></div>
        <div class="pop-layer" id="popLayer"></div>
      </div>`;
  },

  reaction(r) {
    const s = this.s; if (!s) return;
    r = r || {};
    s.face = r.face || '😐';
    s.faceLabel = r.label || '차분함';
    s.faceLine = r.line || '';
    if (r.avatar) s.avatar = r.avatar;
    if (r.whoName) s.whoName = r.whoName;
    s.tone = r.tone || 'calm';
    this.renderHud();
    this.applyTint(s.tone);
  },
  applyTint(tone) {
    const sc = document.getElementById('simScene'); if (!sc) return;
    sc.classList.remove('tint-bad', 'tint-good');
    if (tone === 'bad') sc.classList.add('tint-bad');
    if (tone === 'good') sc.classList.add('tint-good');
    clearTimeout(this._tintT);
    if (tone === 'bad' || tone === 'good') {
      this._tintT = setTimeout(() => {
        if (!this.s) return;
        const el = document.getElementById('simScene'); if (el) el.classList.remove('tint-bad', 'tint-good');
        const tc = document.getElementById('trustCard'); if (tc) tc.classList.remove('bad', 'good');
      }, 2600);
    }
  },
  pop(text, good) {
    const layer = document.getElementById('popLayer'); if (!layer) return;
    const d = document.createElement('div');
    d.className = 'pop ' + (good ? 'good' : 'bad');
    d.textContent = text;
    layer.appendChild(d);
    setTimeout(() => { try { d.remove(); } catch (e) { /* ignore */ } }, 1350);
  },
  addTrust(delta) {
    const s = this.s;
    s.trust = Math.max(0, Math.min(100, s.trust + delta));
    return delta > 0 ? ('+' + delta + ' ❤️') : (delta + ' 💔');
  },

  renderScene() {
    const c = this.ctrl, s = this.s;
    const sc = document.getElementById('simScene'); if (!sc) return;
    sc.classList.remove('tint-bad', 'tint-good');
    if (s.tone === 'bad') sc.classList.add('tint-bad');
    if (s.tone === 'good') sc.classList.add('tint-good');
    const tag = document.getElementById('beatTag');
    const doneC = this.cluesVisible().filter(x => s.doneClues[x.id]).length;
    const allC = this.cluesVisible().length;
    if (tag) tag.textContent = s.talk ? '💬 대화 모드' : (s.exprDone ? '✅ 표현 완료' : ('🔍 단서 ' + doneC + '/' + allC));
  },

  cluesVisible() {
    const c = this.ctrl, s = this.s;
    return (c.clues || []).filter(cl => !cl.when || cl.when(s));
  },
  peopleVisible() {
    const c = this.ctrl, s = this.s;
    return (c.people || []).filter(p => !p.when || p.when(s));
  },

  updHots() {
    const el = document.getElementById('hots'); if (!el || !this.s) return;
    const s = this.s, hs = [];
    if (!s.talk) {
      this.cluesVisible().forEach(cl => {
        hs.push({ key: 'clue:' + cl.id, x: cl.hot.x, y: cl.hot.y, label: (s.doneClues[cl.id] ? '✓ ' : '🔍 ') + (cl.hot.label || cl.name), done: !!s.doneClues[cl.id], urgent: !s.doneClues[cl.id] && cl.urgent });
      });
      this.peopleVisible().forEach(p => {
        hs.push({ key: 'talk:' + p.talk, x: p.hot.x, y: p.hot.y, label: (s.doneTalks[p.talk] ? '✓ ' : '💬 ') + (p.hot.label || (p.name + '와 대화')), done: !!s.doneTalks[p.talk], urgent: !s.doneTalks[p.talk] && p.urgent, face: p.avatar });
      });
    }
    el.innerHTML = hs.map(h => `<button class="hot ${h.x > 64 ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.tapHot('${h.key}')"><span class="ring">${h.done ? '✓' : ''}</span><span class="lab">${esc(h.label)}</span></button>`).join('');
  },

  tapHot(key) {
    const s = this.s; if (!s || s.talk) return;
    if (key.indexOf('clue:') === 0) this.openClueById(key.slice(5));
    else if (key.indexOf('talk:') === 0) this.startTalk(key.slice(5));
  },

  /* ---------- 사물/단서 = 실물 확대 모달 ---------- */
  cluesForBoard() {
    return this.cluesVisible().map(cl => ({ id: cl.id, icon: cl.icon, name: cl.name, seen: !!this.s.doneClues[cl.id], need: !this.s.doneClues[cl.id] && this.isNeedClue(cl.id) }));
  },
  isNeedClue(id) { const c = this.ctrl; return (c.needClues || []).indexOf(id) >= 0; },
  openClue(i) {
    const list = this.cluesVisible(); const cl = list[i]; if (cl) this.openClueById(cl.id);
  },
  openClueById(id) {
    const c = this.ctrl, s = this.s; if (!c || !s) return;
    const cl = (c.clues || []).find(x => x.id === id); if (!cl) return;
    Snd.click();
    this._openClue = id; s._openClue = id;
    const m = document.getElementById('simModal');
    if (m) m.innerHTML = ITEMVIEW.modal(cl, 'SIM.closeClueModal()');
  },
  closeClueModal() {
    const s = this.s; if (!s) return;
    Snd.click();
    const m = document.getElementById('simModal'); if (m) m.innerHTML = '';
    const id = this._openClue || s._openClue; this._openClue = null; s._openClue = null;
    if (id && !s.doneClues[id]) {
      s.doneClues[id] = true;
      const cl = (this.ctrl.clues || []).find(x => x.id === id);
      this.flash('🔍 단서를 확인했어요 · ' + (cl ? cl.name : ''), 'good');
      this.checkEvents();
      this.announceReady();
      this.renderAll();
    } else { this.renderAll(); }
  },
  closeModal() { this.closeClueModal(); },

  /* ---------- 인물 = 멀티턴 대화 모드 ---------- */
  activeScript() {
    const s = this.s, c = this.ctrl; if (!s || !c) return null;
    return (c.talks && c.talks[s.talk]) || null;
  },
  startTalk(key) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.talk) return;
    const script = (c.talks && c.talks[key]);
    if (!script) return;
    Snd.pop();
    if (c.scenes && c.scenes[key === 'hold' ? 'tense' : 'heart'] && (key === 'hold' || s.tone !== 'bad')) {
      if (c.scenes.heart && key !== 'hold') this.applyScene('heart', false);
    }
    s.talk = key; s.talkTurn = 0; s.talkReply = null; s.repair = null; s.talkBad = null; s.tone = 'calm';
    s.avatar = script.avatar || s.avatar;
    s.whoName = script.who || '친구';
    const st = script.startReact || { face: script.face || '😐', label: script.startLabel || '이야기 시작', line: script.startLine || '' };
    s.face = st.face; s.faceLabel = st.label; s.faceLine = st.line;
    s.ribbon = '💬 ' + (script.who || '친구') + '와 대화 중'; s.ribbonKind = 'clue';
    this.renderAll();
    const tk = document.getElementById('simTalk');
    if (tk && window.innerWidth <= 900) this.later(() => { try { tk.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 80);
  },
  talkChoice(i) {
    const s = this.s, script = this.activeScript(); if (!s || !script || s.repair || s.talkReply) return;
    const turn = script.turns[s.talkTurn]; if (!turn) return;
    const ch = turn.choices[i]; if (!ch) return;
    if (ch.ok) {
      Snd.ok();
      s.talkBad = null;
      this.reactGood(ch.replyFace || '😊', ch.replyLabel || '한결 편안함', ch.replyLine || '');
      this.addTrust(10);
      s.talkReply = { say: ch.reply || '…', face: ch.replyFace || '😊', label: ch.replyLabel || '한결 편안함', by: ch.replyBy || '' };
      s.talkTurn++;
      if (s.scene === 'tense' && this.ctrl.scenes && this.ctrl.scenes.heart) this.applyScene('heart', false);
      this.renderAll();
      Snd.love(); this.pop('+10 ❤️', true);
      this.later(() => { if (this.s === s) { s.talkReply = null; this.nextTurn(); } }, 1350);
    } else {
      this.talkMistake(ch, turn);
    }
  },
  talkMistake(ch, turn) {
    const s = this.s; if (!s) return;
    s.mistakes++;
    Snd.err(); Snd.broken();
    const r = ch.react || { face: '😞', label: '서운함', line: '…그런 말을 들으니 더 속상해.' };
    s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
    s.repair = { badCount: 0 }; s.talkBad = r;
    if (this.ctrl.scenes && this.ctrl.scenes.tense) this.applyScene('tense', false);
    this.addTrust(-15);
    this.renderAll();
    this.pop('-15 💔', false);
    this.flash('방금 그 말 때문에 상대방이 더 속상해했어요! 지금 수습해 볼까요?', 'bad');
  },
  talkRepair(good) {
    const s = this.s, script = this.activeScript(); if (!s || !script || !s.repair) return;
    const turn = script.turns[s.talkTurn] || {};
    if (good) {
      Snd.ok();
      s.repair = null; s.talkBad = null;
      if (s.scene === 'tense' && this.ctrl.scenes && this.ctrl.scenes.heart) this.applyScene('heart', false);
      this.reactGood('😊', '마음이 조금 풀림', '“고마워… 그렇게 말해 주니까 마음이 좀 놓인다.”');
      this.addTrust(10);
      this.renderAll();
      this.pop('+10 ❤️', true);
      this.flash('진심이 전해졌어요! 이제 다시 대화를 이어가요.', 'good');
    } else {
      s.mistakes++;
      Snd.broken();
      const r = (turn.repairBadReact) || { face: '😒', label: '더 싸늘함', line: '수습하려는 말이 오히려 더 차갑게 들렸어요.' };
      s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
      if (this.ctrl.scenes && this.ctrl.scenes.tense) this.applyScene('tense', false);
      s.repair.badCount = (s.repair.badCount || 0) + 1;
      this.addTrust(-15);
      this.renderAll();
      this.pop('-15 💔', false);
      this.flash('아직 상대가 더 속상해해요. 진심이 담긴 수습 문장을 골라요.', 'bad');
    }
  },
  reactGood(face, label, line) {
    const s = this.s; if (!s) return;
    s.face = face || '😊'; s.faceLabel = label || '기분이 풀림'; s.faceLine = line != null && line !== '' ? line : '표정이 확 풀렸어요!'; s.tone = 'good';
  },
  nextTurn() {
    const s = this.s, script = this.activeScript(); if (!s || !script) return;
    if (s.talkTurn >= script.turns.length) { this.completeTalk(); return; }
    this.renderAll();
  },
  completeTalk() {
    const c = this.ctrl, s = this.s; if (!c || !s) return;
    const key = s.talk, script = this.activeScript();
    s.talk = null; s.talkTurn = 0; s.talkReply = null; s.repair = null; s.talkBad = null;
    s.doneTalks[key] = true;
    if (this.ctrl.scenes && this.ctrl.scenes.base) this.applyScene('base', false);
    this.reactGood('🥳', '환하게 웃음', script && script.doneLine ? script.doneLine : '“이야기해 줘서 고마워!”');
    Snd.ping();
    this.flash((script && script.doneFlash) || '💬 대화를 마쳤어요!', 'good');
    this.checkEvents();
    this.announceReady();
    this.renderAll();
  },

  /* ---------- 돌발 이벤트 체크 ---------- */
  checkEvents() {
    const c = this.ctrl, s = this.s; if (!c || !s || s.finished) return;
    for (const ev of (c.events || [])) {
      if (s.fired[ev.id]) continue;
      if (!ev.when || ev.when(s)) {
        s.fired[ev.id] = true;
        if (ev.scene) this.applyScene(ev.scene, false);
        if (ev.tableStage != null) s.tableStage = ev.tableStage;
        if (ev.ribbon) this.ribbon(ev.ribbon, ev.ribbonKind || '', 0);
        if (ev.face) {
          s.face = ev.face; s.faceLabel = ev.label || '달라진 표정'; s.faceLine = ev.line || ''; s.tone = ev.tone || 'bad';
          if (ev.avatar) s.avatar = ev.avatar;
          if (ev.whoName) s.whoName = ev.whoName;
        }
        Snd.ping();
        this.flash(ev.flash || '돌발 이벤트!', ev.flashKind || '');
        this.renderAll();
        break;
      }
    }
  },

  /* ---------- 표현 단계 (단서·대화 완료 후 열림) ---------- */
  exprReady() {
    const c = this.ctrl, s = this.s; if (!c || !s) return false;
    const nc = c.needClues || [], nt = c.needTalks || [];
    if (nc.some(id => !s.doneClues[id])) return false;
    if (nt.some(id => !s.doneTalks[id])) return false;
    return true;
  },
  exprProgress() {
    const c = this.ctrl, s = this.s;
    const nc = c.needClues || [], nt = c.needTalks || [];
    const total = nc.length + nt.length;
    const done = nc.filter(id => s.doneClues[id]).length + nt.filter(id => s.doneTalks[id]).length;
    return { done, total };
  },
  announceReady() {
    const s = this.s; if (!s || s.exprDone || this._readyAnnounced) return;
    if (this.exprReady()) {
      this._readyAnnounced = true;
      this.later(() => { if (this.s === s && !s.exprDone) this.flash('🔓 표현·거절 보드가 열렸어요! 온도계 · 말풍선 · 신호 카드를 조작해요.', 'good'); }, 600);
    }
  },
  exprCount() {
    const e = this.s.expr; let n = 0;
    if (e.dialOk) n++; if (e.bubbleOk) n++; if (e.aacOk) n++;
    return n;
  },
  finishExpr() {
    const s = this.s, c = this.ctrl; if (!s || s.exprDone) return;
    s.exprDone = true;
    if (c.expr && c.expr.afterScene) this.applyScene(c.expr.afterScene, false);
    if (c.expr && c.expr.afterTableStage != null) s.tableStage = c.expr.afterTableStage;
    this.flash('✅ 표현·거절 보드 완료! 이제 뒤처리를 해 볼까요?', 'good');
    this.checkEvents();
    this.renderAll();
  },
  exprWrong(msg) {
    const s = this.s; if (!s) return;
    s.mistakes++;
    Snd.err(); Snd.broken();
    s.tone = 'bad'; s.face = '😟'; s.faceLabel = '불편한 반응'; s.faceLine = msg;
    this.addTrust(-15);
    this.renderAll();
    this.pop('-15 💔', false);
    this.flash(msg, 'bad');
    this.later(() => { if (this.s === s && s.tone === 'bad') { s.tone = 'calm'; s.face = '🙂'; s.faceLabel = '다시 생각하는 중'; s.faceLine = '“다시 한번 생각해 볼까?”'; this.renderAll(); } }, 2200);
  },

  /* ① 온도계 (SIM) */
  dialInput(v) {
    const s = this.s; if (!s || s.expr.dialOk || !this.exprReady() || s.talk) return;
    v = Math.max(0, Math.min(4, +v));
    s.expr.dial = v;
    const L = window.L08_DIAL[v];
    const f = document.getElementById('dialFace'); if (f) f.textContent = L.emoji;
    const lb = document.getElementById('dialLabel'); if (lb) lb.textContent = L.label;
    const sb = document.getElementById('dialSub'); if (sb) sb.textContent = L.sub;
    document.querySelectorAll('.dial-ticks span').forEach(t => t.classList.toggle('on', +t.getAttribute('data-n') === v));
  },
  dialConfirm() {
    const c = this.ctrl, s = this.s; if (!c || !s || s.expr.dialOk || s.talk) return;
    if (!this.exprReady()) { Snd.tap(); this.flash('아직이에요! 현장 단서와 대화를 먼저 모두 확인해요.', ''); return; }
    const d = (c.expr && c.expr.dial) || {}, tgt = d.target || [2, 3];
    if (s.expr.dial < tgt[0]) { this.exprWrong('너무 약해요! 조용히 참으면 내 마음이 전해지지 않아요. 한 단계 더 분명하게 옮겨요.'); return; }
    if (s.expr.dial > tgt[1]) { this.exprWrong('너무 세요! 화를 내면 상대가 다칠 수 있어요. 한 단계 낮춰요.'); return; }
    s.expr.dialOk = true; s.expr.wrongId = null;
    this.addTrust(10); Snd.ok(); Snd.love();
    this.reactGood('😊', '고개를 끄덕임', '“그래, 그렇게 말해 줘서 고마워.”');
    this.pop('+10 ❤️', true);
    this.flash('🌡️ 감정·단호함 온도를 잘 맞췄어요! ' + (d.why || ''), 'good');
    this.afterExprStep();
  },

  /* ② 말풍선 (SIM) */
  blockClick(i) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.expr.bubbleOk || s.talk) return;
    if (!this.exprReady()) { Snd.tap(); this.flash('아직이에요! 현장 단서와 대화를 먼저 모두 확인해요.', ''); return; }
    const bk = c.expr.bubble.bank[i]; if (!bk) return;
    if (s.expr.bubble[bk.slot] && s.expr.bubble[bk.slot].id === bk.id) return;
    if (s.expr.bubble[bk.slot]) { Snd.tap(); this.flash('그 칸은 이미 채워졌어요. 아직 비어 있는 칸을 채워 보세요.', ''); return; }
    if (bk.ok) {
      s.expr.bubble[bk.slot] = bk; s.expr.bubbleWrongId = null;
      Snd.pop();
      if (s.expr.bubble.say && s.expr.bubble.why) {
        s.expr.bubbleOk = true;
        this.addTrust(10); Snd.ok(); Snd.love();
        this.reactGood('😊', '마음이 놓임', '“그렇게 말해 주니까 마음이 편해.”');
        this.pop('+10 ❤️', true);
        const say = s.expr.bubble.say.t, why = s.expr.bubble.why.t;
        this.flash('💬 말풍선을 완성했어요! “' + say + '. ' + why + '”', 'good');
        this.afterExprStep();
      } else { this.renderBoard(); this.flash('좋아요! 이제 다른 칸도 채워 보세요.', ''); }
    } else {
      s.expr.bubbleWrongId = bk.id;
      this.exprWrong(bk.why || '이 상황에 맞지 않는 말이에요. 다시 살펴봐요.');
    }
  },
  dragBlock(e, i) {
    const s = this.s; if (!s || s.expr.bubbleOk || s.talk) return;
    this._dragIdx = i;
    try { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'copy'; } catch (err) { /* ignore */ }
    const el = e.currentTarget; if (el) el.classList.add('dragging');
  },
  dragEnd(e) {
    this._dragIdx = null;
    document.querySelectorAll('.bank-block.dragging').forEach(el => el.classList.remove('dragging'));
    document.querySelectorAll('.bslot.over').forEach(el => el.classList.remove('over'));
  },
  dropOver(e, slotKey) {
    const s = this.s; if (!s || s.expr.bubbleOk || s.talk) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { /* ignore */ }
    const z = document.getElementById('slot-' + slotKey); if (z) z.classList.add('over');
  },
  dropLeave(e) { const z = e.currentTarget; if (z) z.classList.remove('over'); },
  dropBlock(e, slotKey) {
    e.preventDefault();
    let i = -1;
    try { i = parseInt(e.dataTransfer.getData('text/plain'), 10); } catch (err) { i = -1; }
    if (isNaN(i) || i < 0) i = this._dragIdx;
    this.dragEnd(e);
    const c = this.ctrl, s = this.s;
    if (!c || !s || s.expr.bubbleOk || s.talk || i == null || i < 0) return;
    const bk = c.expr.bubble.bank[i]; if (!bk) return;
    if (bk.slot !== slotKey) { Snd.err(); this.flash('이 블록은 이 칸에 어울리지 않아요. 다른 칸에 놓아 보세요.', 'bad'); return; }
    this.blockClick(i);
  },
  slotHint(slotKey) {
    const s = this.s; if (!s || s.expr.bubbleOk || s.talk) return;
    if (s.expr.bubble[slotKey]) return;
    this.flash('아래 블록 중 이 칸에 맞는 말을 눌러요. (끌어다 놓아도 돼요!)', '');
  },

  /* ③ AAC 신호 카드 (SIM) */
  aacPick(id) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.expr.aacOk || s.talk) return;
    if (!this.exprReady()) { Snd.tap(); this.flash('아직이에요! 현장 단서와 대화를 먼저 모두 확인해요.', ''); return; }
    const a = (c.expr && c.expr.aac) || {}, okList = a.ok || [];
    const pos = s.expr.aac.indexOf(id);
    if (pos >= 0) { s.expr.aac.splice(pos, 1); s.expr.wrongId = null; Snd.tap(); this.renderBoard(); return; }
    if (okList.indexOf(id) < 0) {
      s.expr.wrongId = id;
      const msg = (a.wrong && a.wrong[id]) || '이 상황에 맞지 않는 카드예요. 다시 살펴봐요.';
      this.exprWrong(msg);
      return;
    }
    s.expr.aac.push(id); s.expr.wrongId = null; Snd.ping();
    if (okList.every(k => s.expr.aac.indexOf(k) >= 0)) {
      s.expr.aacOk = true;
      this.addTrust(10); Snd.ok(); Snd.love();
      this.reactGood('😊', '고개를 끄덕임', '“그 신호라면 내 마음이 잘 전해져.”');
      this.pop('+10 ❤️', true);
      this.flash('🖐️ 알맞은 신호 카드를 골랐어요! ' + (a.why || ''), 'good');
      this.afterExprStep();
    } else { this.renderBoard(); this.flash('좋아요! 이 상황에 맞는 카드를 하나 더 골라 보세요.', ''); }
  },

  afterExprStep() {
    const s = this.s; if (!s) return;
    this.renderAll();
    if (s.expr.dialOk && s.expr.bubbleOk && s.expr.aacOk) this.later(() => { if (this.s === s && !s.exprDone) this.finishExpr(); }, 900);
  },

  /* ---------- 후속 마무리 행동 ---------- */
  followChoice(i) {
    const c = this.ctrl, s = this.s; if (!c || !s || !s.exprDone || s.followDone || !c.followUp) return;
    const o = c.followUp.opts[i]; if (!o) return;
    if (o.ok) {
      s.followDone = true;
      this.addTrust(10); Snd.ok(); Snd.fanfare();
      if (c.followUp.okScene && c.scenes && c.scenes[c.followUp.okScene]) this.applyScene(c.followUp.okScene, false);
      this.reactGood((o.react && o.react.face) || '🥳', (o.react && o.react.label) || '환하게 웃음', (o.react && o.react.line) || '“이렇게까지 해 주다니 정말 고마워!”');
      this.pop('+10 ❤️', true);
      this.flash((c.followUp.okFlash || '🎉 마무리까지 잘했어요!'), 'good');
      this.renderAll();
      this.later(() => { if (this.s === s) this.finish(); }, 1500);
    } else {
      s.followBad[i] = true; s.mistakes++;
      Snd.err(); Snd.broken();
      const r = o.react || { face: '😞', label: '아쉬움', line: '“그건 좋은 마무리가 아니야…”' };
      s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
      this.addTrust(-15);
      this.renderAll();
      this.pop('-15 💔', false);
      this.flash(o.fb || '다시 생각해 봐요. 내 마음을 지키는 마무리 행동을 골라요.', 'bad');
    }
  },

  toggleCluePanel() { const s = this.s; if (!s) return; Snd.tap(); s.showClues = !s.showClues; this.renderBoard(); },

  /* ---------- 보드 ---------- */
  renderBoard() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simBoard'); if (!el) return;
    const clues = this.cluesForBoard();
    const needC = clues.filter(x => x.need).length;
    const ready = this.exprReady();
    const p = this.exprProgress();
    const tbl = c.table ? c.table(s) : null;
    const e = s.expr, eN = this.exprCount();
    el.innerHTML = `<div class="board ${s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : ''}" id="simBoardCard">
      <div class="board-head">
        <div class="bh-t"><span class="mag"><img class="mini3d" src="img/3d/prop-hand-stop.webp" alt="" draggable="false"></span> 표현·거절 보드</div>
        <div class="board-prog"><span class="bp ${!needC ? 'done' : ''}">단서 ${clues.filter(x => x.seen).length}/${clues.length}</span><span class="bp ${s.exprDone ? 'done' : ''}">표현 ${eN}/3</span></div>
      </div>
      <div class="board-tint"></div>
      <div class="board-body">
        ${ready && !s.showClues ? `<div class="bsec bsec-mini"><div class="bsec-h" style="margin-bottom:0"><span class="ico">🔎</span>현장 단서 <span class="cnt ok">${clues.filter(x => x.seen).length}/${clues.length} 확인 완료</span><button class="clue-mini-btn" onclick="SIM.toggleCluePanel()">다시 보기 ▾</button></div></div>` : `<div class="bsec">
          <div class="bsec-h"><span class="ico">🔎</span>현장 단서 <span class="cnt ${needC === 0 ? 'ok' : ''}">${needC === 0 ? '확인 완료' : '더 확인 ' + needC + '개'}</span>${ready ? `<button class="clue-mini-btn" onclick="SIM.toggleCluePanel()">접기 ▴</button>` : ''}</div>
          ${clues.length ? `<div class="clue-row">${clues.map((x, i) => `<button class="clue-chip ${x.seen ? 'seen' : ''} ${x.need ? 'need' : ''}" onclick="SIM.openClue(${i})"><span class="tick">${x.seen ? '✓' : ''}</span>${esc(x.icon)} ${esc(x.name)}</button>`).join('')}</div>` : `<div class="clue-empty">주변의 사물을 눌러 단서를 확인해 보세요.</div>`}
        </div>`}
        ${tbl ? `<div class="bsec"><div class="bsec-h"><span class="ico">📋</span>${esc(tbl.head || '현장 표')} ${tbl.stageLabel ? `<span class="cnt ok">${esc(tbl.stageLabel)}</span>` : ''}</div>${BOARD.table(tbl)}</div>` : ''}
        ${!ready ? `<div class="expr-lock" id="exprLock"><b>🔒 표현·거절 보드</b><span>현장 단서와 친구들의 이야기를 모두 확인하면 열려요! (${p.done}/${p.total})</span></div>` : `
        <div class="bsec">
          <div class="bsec-h"><span class="ico">🌡️</span>감정·단호함 온도계 <span class="cnt ${e.dialOk ? 'ok' : ''}">${e.dialOk ? '맞췄어요!' : '슬라이더로 조절'}</span></div>
          ${BOARD.dial(c.expr.dial, { value: e.dial, ok: e.dialOk }, 'SIM')}
        </div>
        <div class="bsec">
          <div class="bsec-h"><span class="ico">💬</span>말풍선 블록 조립 <span class="cnt ${e.bubbleOk ? 'ok' : ''}">${e.bubbleOk ? '완성!' : '끌어다 놓기 / 눌러 넣기'}</span></div>
          ${BOARD.bubble(c.expr.bubble, { filled: e.bubble, wrongId: e.bubbleWrongId }, 'SIM')}
        </div>
        <div class="bsec">
          <div class="bsec-h"><span class="ico">🖐️</span>AAC ‘싫어요’ 카드·손 신호 <span class="cnt ${e.aacOk ? 'ok' : ''}">${e.aacOk ? '골랐어요!' : '알맞은 카드 고르기'}</span></div>
          ${BOARD.aac(c.expr.aac, { selected: e.aac, ok: e.aacOk, wrongId: e.wrongId }, 'SIM')}
        </div>`}
      </div>
    </div>`;
  },

  /* ---------- 가운데 대화/안내 패널 ---------- */
  renderTalk() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simTalk'); if (!el) return;
    if (s.talk) {
      const script = this.activeScript(); if (!script) { s.talk = null; return; }
      const turn = script.turns[Math.min(s.talkTurn, script.turns.length - 1)];
      const replying = !!s.talkReply;
      const rp = s.talkReply;
      const face = rp ? rp.face : (turn && turn.face ? turn.face : (script.face || s.face));
      const faceCls = s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : '';
      const av = script.avatar || s.avatar || '';
      const avHtml = av ? `<div class="talk-face has-img ${faceCls}" style="background-image:url(${esc(av)})"><span class="talk-emoji">${pic3(face)}</span></div>` : `<div class="talk-face ${faceCls}">${pic3(face)}</div>`;
      const meAv = `img/av-boy.jpg`;
      let body = '';
      if (rp) {
        body = `<div class="talk-row">${avHtml}<div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(rp.label)}</span></div><div class="talk-say">${esc(rp.say)}</div></div></div>
          <div class="talk-hint">💬 마음이 조금 풀렸어요! 다음 이야기로 이어가요…</div>`;
      } else if (s.repair) {
        body = `<div class="talk-row">${avHtml}<div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(s.faceLabel)}</span></div><div class="talk-say">${esc(s.faceLine)}</div></div></div>
          <div class="repair-card" id="repairCard">
            <div class="rp-h"><span class="rp-ico">💔</span><span>방금 그 말 때문에 상대방이 더 속상해했어요!<br>지금 수습해 볼까요?</span></div>
            <div class="rp-opts">
              <button class="choice-btn solve" onclick="SIM.talkRepair(true)"><span class="cn">🙏</span><span>${esc(turn.repairGood || script.repairGood || '미안해. 내가 너무 심하게 말했어. 네 마음을 다시 들려줄래?')}</span></button>
              <button class="choice-btn" onclick="SIM.talkRepair(false)"><span class="cn">✕</span><span>${esc(turn.repairBad || script.repairBad || '별거 아니잖아. 왜 그렇게까지 화를 내?')}</span></button>
            </div>
            ${(s.repair.badCount || 0) > 0 ? '<div class="rp-note">아직 상대가 더 속상해해요. 진심이 담긴 수습 문장을 다시 골라요.</div>' : ''}
          </div>`;
      } else if (turn) {
        body = `<div class="talk-row">${avHtml}<div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(turn.label || s.faceLabel)}</span> <span style="opacity:.6">(${Math.min(s.talkTurn + 1, script.turns.length)}/${script.turns.length}턴)</span></div><div class="talk-say">${esc(turn.say)}</div></div></div>
          <div class="talk-prompt">${esc(turn.prompt || '어떻게 말하면 상대의 마음이 풀릴까요? 알맞은 말을 골라요.')}</div>
          <div class="talk-acts">${turn.choices.map((ch, i) => `<button class="choice-btn" onclick="SIM.talkChoice(${i})"><span class="cn">${i + 1}</span><span>${esc(ch.t)}</span></button>`).join('')}</div>`;
      }
      el.innerHTML = body;
      return;
    }
    /* 표현 완료 후: 후속 마무리 행동 */
    if (s.exprDone && c.followUp && !s.followDone) {
      const fu = c.followUp;
      el.innerHTML = `<div class="talk-row">
          <div class="talk-face">🎯</div>
          <div class="talk-main">
            <div class="talk-who">마무리 행동</div>
            <div class="talk-say">${esc(fu.prompt || '이제 무엇을 할까요? 내 마음을 지키는 마무리 행동을 골라요.')}</div>
          </div>
        </div>
        <div class="talk-acts">${fu.opts.map((o, i) => `<button class="choice-btn ${s.followBad[i] ? 'badopt' : ''}" onclick="SIM.followChoice(${i})"><span class="cn">${i + 1}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
        <div class="talk-hint">👆 거절·표현 뒤에 꼭 해야 할 마무리 행동을 골라요.</div>`;
      return;
    }
    /* 기본 안내 */
    const ready = this.exprReady() && !s.exprDone;
    const p = this.exprProgress();
    let hint;
    if (s.exprDone) hint = '🎉 표현과 마무리까지 모두 마쳤어요! 결과를 확인해요.';
    else if (ready) hint = '✨ 단서와 이야기를 모두 모았어요! 오른쪽 <b>표현·거절 보드</b>에서 온도계 · 말풍선 · 신호 카드를 조작해 보세요.';
    else hint = (c.hint || '무대의 사물을 누르면 단서를 크게 볼 수 있고, 사람을 누르면 이야기를 나눌 수 있어요.') + ` <span style="opacity:.75">(${p.done}/${p.total})</span>`;
    el.innerHTML = `<div class="talk-row">
        <div class="talk-face"><img class="talk-face3d" src="img/3d/prop-hand-stop.webp" alt="" draggable="false"></div>
        <div class="talk-main">
          <div class="talk-who">표현·거절 노트</div>
          <div class="talk-say">${hint}</div>
        </div>
      </div>
      <div class="talk-hint">👆 무대 위 <b>사물</b>은 단서 확대, <b>사람</b>은 얼굴을 보며 멀티턴 대화로 열려요.</div>`;
  },

  flash(text, kind) {
    const f = document.getElementById('simFlash'); if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 3400);
  },

  /* ---------- 완료 ---------- */
  finish() {
    const c = this.ctrl, s = this.s; if (!c || !s || s.finished) return;
    s.finished = true;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    const rec = { stars, title: c.badgeTitle || '표현 지킴이', emoji: c.badgeEmoji || '✋', trust: Math.round(s.trust), at: new Date().toISOString() };
    const prev = L08.sim[this.id];
    const keep = prev && (prev.stars > rec.stars || (prev.stars === rec.stars && prev.trust > rec.trust));
    const saved = keep ? prev : rec;
    L08.sim[this.id] = saved;
    lsSet('l08:sim:' + this.id, JSON.stringify(saved));
    Snd.fanfare();
    const m = document.getElementById('simModal');
    if (m) m.innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="stars-big">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <div class="badge-t">${esc(rec.emoji)} ${esc(rec.title)}</div>
      <h2>${esc(c.resultHeading || '실전 활동 완료!')}</h2>
      <div class="rtitle">칭호 · ${esc(rec.title)}</div>
      <div class="trust-res">❤️ 마음 온도 ${rec.trust} · 실수 ${s.mistakes}번</div>
      <ul class="sum">${(c.summary || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L08.backSim()">목록으로</button></div>
    </div></div>`;
  },
};

function layerExists() { return !!document.getElementById('popLayer'); }
