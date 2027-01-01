/* ============================================================
   SIM — 실전 시뮬레이션 엔진 (갈등 탐정 보드)
   · 무대(장면 전환) + 사물 클릭 = 실물 확대 모달 + 인물 클릭 = 멀티턴 대화 모드
   · 오선택 시 표정 급변 · 마음 온도(-15 💔) · 수습 롤플레이 분기 · 배경 틴트
   · 정답/공감 시 +10 ❤️ · 장면 컷 전환 · 돌발 이벤트 · 표 표현 변화 · 원인 드롭존
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null,
  _timers: [], _flashT: null, _tintT: null, _ribT: null, _sceneKey: '', _sceneFlip: false, _openClue: null, _dragK: null,

  enter(id) {
    this.stop();
    this.id = id;
    this.ctrl = window.L09_SIM_CTRL[id];
    this.buildIntro();
  },
  stop() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    clearTimeout(this._flashT); clearTimeout(this._tintT); clearTimeout(this._ribT);
    this.ctrl = null; this.s = null; this._sceneKey = ''; this._openClue = null;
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
        <button class="sbtn" onclick="L09.backSim()">‹ 목록</button>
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
      trust: 65, face: '😐', faceLabel: '지켜보는 중', faceLine: '아직 서로의 마음을 잘 모르는 상태예요.', tone: 'calm', pic: 'boy',
      talk: null, talkTurn: 0, talkReply: null, repair: null, talkBad: null,
      cause: null, wrongK: null, wrongMsg: '', causeOpen: false,
      mistakes: 0, ribbon: null, ribbonKind: '', finished: false, _openClue: null,
    };
    this.s = s;
    c.init && c.init(s);
    if (c.people && c.people[0]) s.pic = portraitKey(c.people[0].name);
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
        <button class="sbtn" onclick="L09.backSim()">‹ 목록</button>
        <span class="sbtn" style="pointer-events:none;background:rgba(6,36,27,.82)">${esc(c.badge)} · ${esc(c.short)}</span>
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

  /* ---------- scene: 장면 전환 (크로스페이드 + 컷/줌/무드) ---------- */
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
    const ph = this.phase();
    el.innerHTML = `<div class="hud-card">
        <div class="hc-top">⚡ ${esc(c.badge)} · ${ph.n}/8단계 · ${esc(ph.name)}</div>
        <h3>${esc(c.title)}</h3>
        <div class="hc-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span></div>
        <ul class="hud-goals">${goals.map((g, i) => {
          if (!g.done && first < 0) first = i;
          return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${esc(g.t)}</span></li>`;
        }).join('')}</ul>
      </div>
      <div class="hud-card trust-card ${s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : ''}" id="trustCard">
        <div class="trust-top">
          <div class="trust-face" id="trustFace"><img class="tf-img" src="img/p-${s.pic || 'boy'}.jpg" alt="${esc(s.faceLabel || '상대')} 3D 얼굴"><span class="tf-em" id="trustFaceEm">${s.face}</span></div>
          <div class="trust-meta">
            <div class="tm-who">상대의 지금 표정</div>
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
    const ph = this.phase();
    if (tag) tag.textContent = s.repair ? '💔 수습 중' : (s.talk ? ('💬 대화 모드 ' + ph.n + '/8') : ('🔍 ' + ph.n + '/8 · ' + ph.name));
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
        hs.push({ key: 'clue:' + cl.id, x: cl.hot.x, y: cl.hot.y, label: (s.doneClues[cl.id] ? '✓ ' : '') + (cl.hot.label || cl.name), done: !!s.doneClues[cl.id], urgent: !s.doneClues[cl.id] && cl.urgent, clue: !s.doneClues[cl.id] });
      });
      this.peopleVisible().forEach(p => {
        hs.push({ key: 'talk:' + p.talk, x: p.hot.x, y: p.hot.y, label: (s.doneTalks[p.talk] ? '✓ ' : '💬 ') + (p.hot.label || (p.name + '와 대화')), done: !!s.doneTalks[p.talk], urgent: !s.doneTalks[p.talk] });
      });
    }
    el.innerHTML = hs.map(h => `<button class="hot ${h.x > 64 ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.tapHot('${h.key}')"><span class="ring">${h.done ? '✓' : ''}</span><span class="lab">${h.clue ? '<img class="mag3d hot-mag" src="img/3d/prop-magnifier.webp" alt="" draggable="false">' : ''}${esc(h.label)}</span></button>`).join('');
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
    if (m) m.innerHTML = ITEMVIEW.modal(Object.assign({}, cl, { art: 'sim-' + c.id + '-' + id }), 'SIM.closeClueModal()');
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
      this.renderAll();
    } else { this.renderAll(); }
  },
  closeModal() { this.closeClueModal(); },

  /* ---------- 인물 = 멀티턴 대화 모드 ---------- */
  activeScript() {
    const s = this.s, c = this.ctrl; if (!s || !c) return null;
    if (s.talk === 'final') return c.finalTalk || null;
    return (c.talks && c.talks[s.talk]) || null;
  },
  startTalk(key) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.talk) return;
    const script = key === 'final' ? c.finalTalk : (c.talks && c.talks[key]);
    if (!script) return;
    Snd.pop();
    if (c.scenes && c.scenes[key === 'final' ? 'warm' : 'heart']) this.applyScene(key === 'final' ? 'warm' : 'heart', false);
    s.talk = key; s.talkTurn = 0; s.talkReply = null; s.repair = null; s.talkBad = null; s.tone = 'calm';
    s.pic = portraitKey(script.who || 'boy');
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
      this.reactGood(ch.replyFace || '😊', ch.replyLabel || '한결 편안함', '');
      this.addTrust(10);
      s.talkReply = { say: ch.reply || '…', face: ch.replyFace || '😊', label: ch.replyLabel || '한결 편안함' };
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
      this.flash('아직 상대가 더 속상해요. 진심이 담긴 수습 문장을 골라요.', 'bad');
    }
  },
  reactGood(face, label, line) {
    const s = this.s; if (!s) return;
    s.face = face || '😊'; s.faceLabel = label || '기분이 풀림'; s.faceLine = line != null ? line : '표정이 확 풀렸어요!'; s.tone = 'good';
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
    if (key !== 'final') s.doneTalks[key] = true;
    if (key !== 'final' && this.ctrl.scenes && this.ctrl.scenes.base) this.applyScene('base', false);
    this.reactGood('🥳', '환하게 웃음', script && script.doneLine ? script.doneLine : '“이야기해 줘서 고마워!”');
    Snd.ping();
    this.flash((script && script.doneFlash) || '💬 대화를 마쳤어요!', 'good');
    this.checkEvents();
    this.renderAll();
    if (key === 'final') this.later(() => { if (this.s === s) this.finish(); }, 1100);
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
        if (ev.face) { s.face = ev.face; s.faceLabel = ev.label || '달라진 표정'; s.faceLine = ev.line || ''; s.tone = ev.tone || 'bad'; }
        Snd.ping();
        this.flash(ev.flash || '돌발 이벤트!', ev.flashKind || '');
        this.renderAll();
        break;
      }
    }
  },

  /* ---------- 원인 드롭존 (클릭 + 드래그) ---------- */
  causeReady() {
    const c = this.ctrl, s = this.s; if (!c || !s) return false;
    const nc = c.needClues || [], nt = c.needTalks || [];
    if (nc.some(id => !s.doneClues[id])) return false;
    if (nt.some(id => !s.doneTalks[id])) return false;
    if (!(s.flipA && s.flipB)) return false;
    return true;
  },
  causeProgress() {
    const c = this.ctrl, s = this.s;
    const nc = c.needClues || [], nt = c.needTalks || [];
    const total = nc.length + nt.length + 2;
    const done = nc.filter(id => s.doneClues[id]).length + nt.filter(id => s.doneTalks[id]).length + (s.flipA ? 1 : 0) + (s.flipB ? 1 : 0);
    return { done, total };
  },
  /* 기승전결 8단계 진행 표시 */
  phase() {
    const c = this.ctrl, s = this.s; if (!c || !s) return { n: 1, name: '단서 확인' };
    const names = ['', '단서 확인', '첫 번째 이야기', '돌발 확인', '남은 이야기', '마음 카드 뒤집기', '진짜 원인 찾기', '수습·화해·약속', '탐정 완료'];
    let n = 8;
    if (s.finished) n = 8;
    else if (s.cause) n = 7;
    else {
      const needC = c.needClues || [], needT = c.needTalks || [];
      const initC = (c.clues || []).filter(cl => needC.indexOf(cl.id) >= 0 && !cl.when).map(cl => cl.id);
      const evC = needC.filter(id => initC.indexOf(id) < 0);
      if (initC.some(id => !s.doneClues[id])) n = 1;
      else if (needT.length && !s.doneTalks[needT[0]]) n = 2;
      else if (evC.some(id => !s.doneClues[id])) n = 3;
      else if (needT.some(id => !s.doneTalks[id])) n = 4;
      else if (!(s.flipA && s.flipB)) n = 5;
      else n = 6;
    }
    return { n, name: names[n] };
  },
  dragStart(e, k) { BOARD.dragStart(this, e, k); },
  dragEnd(e) { BOARD.dragEnd(this, e); },
  dragOver(e) { if (this.causeReady() && !this.s.cause) BOARD.dragOver(this, e); },
  dragLeave(e) { BOARD.dragLeave(this, e); },
  dropCause(e) { BOARD.dropCause(this, e, 'SIM'); },
  pickCause(k) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.cause || s.talk) return;
    if (!this.causeReady()) {
      Snd.tap();
      const p = this.causeProgress();
      this.flash('아직이에요! 현장 단서·친구 이야기·마음 카드를 모두 확인해요 (' + p.done + '/' + p.total + ')', '');
      return;
    }
    if (k === c.cause.ok) {
      s.cause = k; s.wrongK = null; s.wrongMsg = '';
      this.addTrust(10);
      this.reactGood((c.cause.goodReact && c.cause.goodReact.face) || '🥳', (c.cause.goodReact && c.cause.goodReact.label) || '환하게 웃음', (c.cause.goodReact && c.cause.goodReact.line) || '“아, 이제 내 마음이 이해돼!”');
      Snd.ok();
      if (c.cause.scene) this.applyScene(c.cause.scene, false);
      this.flash('🎯 진짜 원인을 찾았어요! ' + (c.cause.why || ''), 'good');
      this.renderAll();
      Snd.love(); this.pop('+10 ❤️', true);
      this.later(() => {
        if (this.s !== s) return;
        if (c.finalTalk) this.startTalk('final');
        else this.finish();
      }, 1300);
    } else {
      s.wrongK = k; s.mistakes++; s.causeOpen = false;
      const msg = (c.cause.wrong && c.cause.wrong[k]) || '그 원인이 아닌 것 같아요. 다시 살펴보세요.';
      s.wrongMsg = msg;
      this.addTrust(-15);
      const r = (c.cause.wrongReact && c.cause.wrongReact[k]) || { face: '😒', label: '싸늘함', line: '“그게 진짜 이유가 아닌데… 다시 생각해 봐.”' };
      s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
      if (c.scenes && c.scenes.tense) this.applyScene('tense', false);
      Snd.err();
      this.renderAll();
      this.pop('-15 💔', false);
      this.flash('방금 그 말 때문에 상대방이 더 속상해했어요! 다시 살펴볼까요?', 'bad');
    }
  },

  /* ---------- 보드 ---------- */
  renderBoard() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simBoard'); if (!el) return;
    const clues = this.cluesForBoard();
    const needC = clues.filter(x => x.need).length;
    const fl = c.flip || { a: { who: 'A', face: '😐', outer: '', inner: '' }, b: { who: 'B', face: '😐', outer: '', inner: '' } };
    const ready = this.causeReady() && !s.cause;
    const p = this.causeProgress();
    const tbl = c.table ? c.table(s) : null;
    const causeState = { picked: s.wrongK || s.cause, wrongK: s.wrongK, wrongMsg: s.wrongMsg };
    el.innerHTML = `<div class="board ${s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : ''}" id="simBoardCard">
      <div class="board-head">
        <div class="bh-t"><span class="mag"><img class="mag3d" src="img/3d/prop-magnifier.webp" alt="" draggable="false"></span> 갈등 탐정 보드</div>
        <div class="board-prog"><span class="bp ${!needC ? 'done' : ''}">단서 ${clues.filter(x => x.seen).length}/${clues.length}</span><span class="bp ${(s.flipA && s.flipB) ? 'done' : ''}">마음 ${(s.flipA ? 1 : 0) + (s.flipB ? 1 : 0)}/2</span><span class="bp ${s.cause ? 'done' : ''}">원인 ${s.cause ? '✓' : '?'}</span></div>
      </div>
      <div class="board-tint"></div>
      <div class="board-body">
        <div class="bsec">
          <div class="bsec-h"><span class="ico">🔎</span>현장 단서 <span class="cnt ${needC === 0 ? 'ok' : ''}">${needC === 0 ? '확인 완료' : '더 확인 ' + needC + '개'}</span></div>
          ${clues.length ? `<div class="clue-row">${clues.map((x, i) => `<button class="clue-chip ${x.seen ? 'seen' : ''} ${x.need ? 'need' : ''}" onclick="SIM.openClue(${i})"><span class="tick">${x.seen ? '✓' : ''}</span>${esc(x.icon)} ${esc(x.name)}</button>`).join('')}</div>` : `<div class="clue-empty">주변의 사물을 눌러 단서를 확인해 보세요.</div>`}
        </div>
        ${tbl ? `<div class="bsec"><div class="bsec-h"><span class="ico">📋</span>${esc(tbl.head || '현장 표')} ${tbl.stageLabel ? `<span class="cnt ok">${esc(tbl.stageLabel)}</span>` : ''}</div>${BOARD.table(tbl)}</div>` : ''}
        <div class="bsec">
          <div class="bsec-h"><span class="ico">🎭</span>양쪽 마음 뒤집기 <span class="cnt">눌러서 속마음 보기</span></div>
          ${BOARD.flips(fl, { a: !!s.flipA, b: !!s.flipB }, 'SIM', null)}
        </div>
        <div class="bsec">
          <div class="bsec-h"><span class="ico">🎯</span>진짜 원인 찾기 <span class="cnt ${s.cause ? 'ok' : ''}">${s.cause ? '찾았어요!' : (!ready ? '단서·대화·마음 ' + p.done + '/' + p.total : '카드를 넣어 보세요')}</span></div>
          ${BOARD.causes(causeState, 'SIM')}
        </div>
      </div>
    </div>`;
  },
  flip(k) {
    const s = this.s; if (!s) return;
    const key = 'flip' + k.toUpperCase();
    if (s[key]) return;
    s[key] = true; Snd.ping();
    this.renderBoard();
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
      const face = rp ? rp.face : s.face;
      const faceCls = s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : '';
      let body = '';
      if (rp) {
        body = `<div class="talk-row"><div class="talk-face ${faceCls}"><img class="tf-img" src="img/p-${s.pic || 'boy'}.jpg" alt=""><span class="tf-em">${rp.face}</span></div><div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(rp.label)}</span></div><div class="talk-say">${esc(rp.say)}</div></div></div>
          <div class="talk-hint">💬 마음이 조금 풀렸어요! 다음 이야기로 이어가요…</div>`;
      } else if (s.repair) {
        body = `<div class="talk-row"><div class="talk-face bad"><img class="tf-img" src="img/p-${s.pic || 'boy'}.jpg" alt=""><span class="tf-em">${s.face}</span></div><div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(s.faceLabel)}</span></div><div class="talk-say">${esc(s.faceLine)}</div></div></div>
          <div class="repair-card" id="repairCard">
            <div class="rp-h"><span class="rp-ico">💔</span><span>방금 그 말 때문에 상대방이 더 속상해했어요!<br>지금 수습해 볼까요?</span></div>
            <div class="rp-opts">
              <button class="choice-btn solve" onclick="SIM.talkRepair(true)"><span class="cn">🙏</span><span>${esc(turn.repairGood || script.repairGood || '미안해. 내가 너무 심하게 말했어. 네 마음을 다시 들려줄래?')}</span></button>
              <button class="choice-btn" onclick="SIM.talkRepair(false)"><span class="cn">✕</span><span>${esc(turn.repairBad || script.repairBad || '별거 아니잖아. 왜 그렇게까지 화를 내?')}</span></button>
            </div>
            ${(s.repair.badCount || 0) > 0 ? '<div class="rp-note">아직 상대가 더 속상해요. 진심이 담긴 수습 문장을 다시 골라요.</div>' : ''}
          </div>`;
      } else if (turn) {
        body = `<div class="talk-row"><div class="talk-face ${faceCls}"><img class="tf-img" src="img/p-${s.pic || 'boy'}.jpg" alt=""><span class="tf-em">${turn.face || script.face || s.face}</span></div><div class="talk-main"><div class="talk-who">${esc(script.who)} <span style="opacity:.7">· ${esc(s.faceLabel)}</span> <span style="opacity:.6">(${Math.min(s.talkTurn + 1, script.turns.length)}/${script.turns.length}턴)</span></div><div class="talk-say">${esc(turn.say)}</div></div></div>
          <div class="talk-prompt">${esc(turn.prompt || '어떻게 말하면 상대의 마음이 풀릴까요? 알맞은 말을 골라요.')}</div>
          <div class="talk-acts">${turn.choices.map((ch, i) => `<button class="choice-btn" onclick="SIM.talkChoice(${i})"><span class="cn">${i + 1}</span><span>${esc(ch.t)}</span></button>`).join('')}</div>`;
      }
      el.innerHTML = body;
      return;
    }
    /* 기본 탐정 안내 */
    const ready = this.causeReady() && !s.cause;
    const p = this.causeProgress();
    let hint;
    if (s.cause) hint = '🎯 진짜 원인을 찾았어요! 이제 수습 대화를 이어가요.';
    else if (ready) hint = '✨ 단서·이야기·마음 카드를 모두 확인했어요! 오른쪽 보드의 <b>진짜 원인 카드</b>를 점선 칸에 끌어다 놓거나 눌러서 넣어 보세요.';
    else if (this.phase().n === 5) hint = '🎭 이제 오른쪽 보드에서 <b>양쪽 마음 카드</b>를 눌러 두 사람의 속마음을 뒤집어 확인해요.';
    else hint = (c.hint || '무대의 사물을 누르면 단서를 크게 볼 수 있고, 친구를 누르면 이야기를 나눌 수 있어요.') + ` <span style="opacity:.75">(${p.done}/${p.total})</span>`;
    const last = (this._lastGood || '');
    el.innerHTML = `<div class="talk-row">
        <div class="talk-face"><img class="mag3d talk-mag" src="img/3d/prop-magnifier.webp" alt="" draggable="false"></div>
        <div class="talk-main">
          <div class="talk-who">갈등 탐정 노트</div>
          <div class="talk-say">${hint}</div>
        </div>
      </div>
      ${last ? `<div class="talk-hint">💡 ${esc(last)}</div>` : `<div class="talk-hint">👆 무대 위 <b>사물</b>은 단서 확대, <b>친구</b>는 멀티턴 대화 모드로 열려요.</div>`}`;
  },

  flash(text, kind) {
    const f = document.getElementById('simFlash'); if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 3200);
  },

  /* ---------- 완료 ---------- */
  finish() {
    const c = this.ctrl, s = this.s; if (!c || !s || s.finished) return;
    s.finished = true;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    const rec = { stars, title: c.badgeTitle || '갈등 탐정', emoji: c.badgeEmoji || '🔍', trust: Math.round(s.trust), at: new Date().toISOString() };
    const prev = L09.sim[this.id];
    const keep = prev && (prev.stars > rec.stars || (prev.stars === rec.stars && prev.trust > rec.trust));
    const saved = keep ? prev : rec;
    L09.sim[this.id] = saved;
    lsSet('l09:sim:' + this.id, JSON.stringify(saved));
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
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L09.backSim()">목록으로</button></div>
    </div></div>`;
  },
};

function layerExists() { return !!document.getElementById('popLayer'); }
