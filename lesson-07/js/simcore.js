/* ============================================================
   SIM — 실전 시뮬레이션 엔진 (7차시 · 🙏 도움 요청 & 감사 보드)
   표지 → 시작 → 단서 확대(실물 모달) → 3D 얼굴 포트레이트 멀티턴 대화 → 돌발 →
   수습/조율 대화 → 도움 요청 & 감사 보드(표정 살피기 + 3단계 말풍선 조립) →
   실제 행동 후 감사·마무리 확인 → 결과
   · 오선택 시 표정 급변 · 분위기 전환 · -15 💔 플로팅 · 수습 분기
   · 정답/공감 시 +10 ❤️ 플로팅 · 🏆 상황별 칭호·뱃지
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null,
  _timers: [], _flashT: null, _tintT: null, _ribT: null, _sceneKey: '', _openClue: null,

  enter(id) {
    this.stop();
    this.id = id;
    this.ctrl = window.L07_SIM_CTRL[id];
    this._sceneKey = '';
    this.buildIntro();
  },
  stop() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    clearTimeout(this._flashT); clearTimeout(this._tintT); clearTimeout(this._ribT);
    if (typeof BOARD !== 'undefined' && BOARD.clear) BOARD.clear();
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
        <button class="sbtn" onclick="L07.backSim()">‹ 목록</button>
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
      doneClues: {}, doneTalks: {}, fired: {}, scene: c.startScene || 'base',
      trust: 65, face: '🙂', faceLabel: '지켜보는 중', faceLine: '', tone: 'calm',
      talk: null, talkTurn: 0, talkReply: null, repair: null, talkBad: null, talkLog: [],
      boardUnlocked: false, boardDone: false, bst: null,
      mistakes: 0, ribbon: null, ribbonKind: '', finished: false,
    };
    this.s = s;
    if (c.init) c.init(s);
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
        <button class="sbtn" onclick="L07.backSim()">‹ 목록</button>
        <span class="sbtn" style="pointer-events:none;background:rgba(46,16,101,.82)">${esc(c.badge)} · ${esc(c.short)}</span>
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
    const sc = (c.scenes && c.scenes[key]) || (c.scenes && c.scenes.base) || { img: c.world };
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
    };
    if (instant) {
      style(a); a.classList.add('on'); b.classList.remove('on');
    } else {
      style(nxt);
      nxt.classList.add('on');
      cur.classList.remove('on');
      if (sc.name) this.ribbon('🎬 ' + sc.name, 'clue', 3600);
      Snd.pop();
    }
    this.renderScene();
  },

  ribbon(text, kind, ms) {
    const s = this.s; if (!s) return;
    s.ribbon = text; s.ribbonKind = kind || '';
    const el = document.getElementById('eventRib');
    if (el) el.innerHTML = text ? `<div class="event-rib ${kind || ''}">${esc(text)}</div>` : '';
    clearTimeout(this._ribT);
    if (text && ms !== 0) this._ribT = setTimeout(() => { if (this.s) { this.s.ribbon = null; const e = document.getElementById('eventRib'); if (e) e.innerHTML = ''; } }, ms || 4200);
  },

  renderAll() {
    if (!this.s || !this.ctrl) return;
    this.renderHud();
    this.renderScene();
    this.renderTalkPanel();
    this.renderBoard();
    this.updHots();
  },

  /* ---------- HUD (미션 + 3D 얼굴 반응 카드 + ❤️ 마음 온도) ---------- */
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
          <div class="trust-pt-wrap">
            <img class="trust-pt" src="${esc(this.speakerPt())}" alt="상대 3D 얼굴">
            <span class="trust-face" id="trustFace">${s.face}</span>
          </div>
          <div class="trust-meta">
            <div class="tm-who">${esc(this.speakerName())}의 지금 표정</div>
            <div><span class="tm-label" id="trustLabel">${esc(s.faceLabel)}</span></div>
            <div class="tm-line" id="trustLine">${esc(s.faceLine)}</div>
          </div>
        </div>
        <div class="trust-bar-row"><span>❤️ 마음 온도</span><span class="trust-bar"><i id="trustFill" style="width:${Math.max(0, Math.min(100, s.trust))}%"></i></span><span class="trust-num" id="trustNum">${Math.round(s.trust)}</span></div>
        <div class="pop-layer" id="popLayer"></div>
      </div>`;
  },
  speakerName() {
    const c = this.ctrl, s = this.s;
    if (s && s.talk) { const sc = this.activeScript(); if (sc) return sc.who; }
    return (c && c.helper && c.helper.name) || '상대';
  },
  speakerPt() {
    const c = this.ctrl, s = this.s;
    if (s && s.talk) { const sc = this.activeScript(); if (sc && sc.pt) return sc.pt; }
    return (c && c.helper && c.helper.pt) || 'img/pt-woman.jpg';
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
    const s = this.s; if (!s) return;
    const sc = document.getElementById('simScene'); if (!sc) return;
    sc.classList.remove('tint-bad', 'tint-good');
    if (s.tone === 'bad') sc.classList.add('tint-bad');
    if (s.tone === 'good') sc.classList.add('tint-good');
    const tag = document.getElementById('beatTag');
    if (tag) {
      const cur = (this.ctrl.scenes && this.ctrl.scenes[s.scene]) || {};
      tag.textContent = s.talk ? '💬 대화 모드' : ('📍 ' + (cur.name || this.ctrl.loc));
    }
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
        hs.push({ key: 'talk:' + p.talk, x: p.hot.x, y: p.hot.y, pt: p.pt, label: (s.doneTalks[p.talk] ? '✓ ' : '💬 ') + (p.hot.label || (p.name + '와 대화')), done: !!s.doneTalks[p.talk], urgent: !s.doneTalks[p.talk] });
      });
    }
    el.innerHTML = hs.map(h => `<button class="hot ${h.x > 64 ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.tapHot('${h.key}')"><span class="ring">${h.done ? '✓' : (h.pt ? `<img src="${esc(h.pt)}" alt="">` : '')}</span><span class="lab">${esc(h.label)}</span></button>`).join('');
  },

  tapHot(key) {
    const s = this.s; if (!s || s.talk) return;
    if (key.indexOf('clue:') === 0) this.openClueById(key.slice(5));
    else if (key.indexOf('talk:') === 0) this.startTalk(key.slice(5));
  },

  /* ---------- 단서 = 실물 확대 모달 ---------- */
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
      this.checkBoardUnlock();
      this.renderAll();
    } else { this.renderAll(); }
  },
  closeModal() { this.closeClueModal(); },

  /* ---------- 인물 = 3D 얼굴 포트레이트 멀티턴 대화 ---------- */
  activeScript() {
    const s = this.s, c = this.ctrl; if (!s || !c) return null;
    if (s.talk === 'final') return c.finalTalk || null;
    return (c.talks && c.talks[s.talk]) || null;
  },
  talkScene(key, script) {
    const c = this.ctrl;
    if (script.talkScene && c.scenes[script.talkScene]) return script.talkScene;
    if (c.scenes.heart) return 'heart';
    if (c.scenes.base) return 'base';
    return null;
  },
  startTalk(key) {
    const c = this.ctrl, s = this.s; if (!c || !s || s.talk) return;
    const script = key === 'final' ? c.finalTalk : (c.talks && c.talks[key]);
    if (!script) return;
    Snd.pop();
    const sc = this.talkScene(key, script);
    if (sc) this.applyScene(sc, false);
    s.talk = key; s.talkTurn = 0; s.talkReply = null; s.repair = null; s.talkBad = null; s.tone = 'calm';
    s.talkLog = script.intro ? [{ who: 'npc', text: script.intro }] : [];
    s.face = script.face || '🙂'; s.faceLabel = script.startLabel || '이야기 시작'; s.faceLine = script.startLine || '';
    s.ribbon = '💬 ' + (script.who || '상대') + '와 대화 중'; s.ribbonKind = 'clue';
    this.renderAll();
    const tk = document.getElementById('simTalk');
    if (tk && window.innerWidth <= 900) this.later(() => { try { tk.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 80);
  },
  talkChoice(i) {
    const s = this.s, script = this.activeScript(); if (!s || !script || s.repair || s.talkReply) return;
    const turn = script.turns[s.talkTurn]; if (!turn) return;
    const ch = turn.choices[i]; if (!ch) return;
    if (ch.ok) {
      Snd.ok(); Snd.love();
      s.talkBad = null;
      s.talkLog.push({ who: 'me', text: ch.t });
      s.talkLog.push({ who: 'npc', text: ch.reply || '…' });
      s.face = ch.replyFace || '😊'; s.faceLabel = ch.replyLabel || '한결 편안함'; s.faceLine = ch.reply || ''; s.tone = 'good';
      this.addTrust(10);
      if (ch.scene && this.ctrl.scenes && this.ctrl.scenes[ch.scene]) this.applyScene(ch.scene, false);
      s.talkReply = { say: ch.reply || '…', face: ch.replyFace || '😊', label: ch.replyLabel || '한결 편안함' };
      this.renderHud(); this.applyTint('good');
      this.renderTalkPanel(); this.updHots();
      this.pop('+10 ❤️', true);
      this.later(() => {
        if (this.s !== s) return;
        s.talkReply = null;
        this.nextTurn();
      }, 1250);
    } else {
      this.talkMistake(ch, turn);
    }
  },
  talkMistake(ch, turn) {
    const s = this.s; if (!s) return;
    s.mistakes++;
    Snd.err(); Snd.broken();
    const r = ch.react || { face: '😞', label: '서운함', line: '…그렇게 말하니 마음이 상해요.' };
    s.talkLog.push({ who: 'me', text: ch.t, bad: true });
    s.talkLog.push({ who: 'npc', text: r.line, bad: true });
    s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
    s.repair = { badCount: 0 }; s.talkBad = r;
    if (this.ctrl.scenes && this.ctrl.scenes.tense) this.applyScene('tense', false);
    this.addTrust(-15);
    this.renderAll();
    this.pop('-15 💔', false);
    this.flash('방금 그 말 때문에 상대가 더 불편해졌어요! 지금 수습해 볼까요?', 'bad');
    this.later(() => { if (this.s === s) this.renderAll(); }, 30);
  },
  talkRepair(good) {
    const s = this.s, script = this.activeScript(); if (!s || !script || !s.repair) return;
    const turn = script.turns[s.talkTurn] || {};
    if (good) {
      Snd.ok(); Snd.love();
      s.repair = null; s.talkBad = null;
      s.talkLog.push({ who: 'me', text: turn.repairGood || script.repairGood || '죄송해요. 다시 말씀드릴게요.' });
      s.talkLog.push({ who: 'npc', text: '아… 네, 이제 알겠어요. 다시 말씀해 보세요.' });
      const sc = this.talkScene(s.talk, script);
      if (sc) this.applyScene(sc, false);
      s.face = '😌'; s.faceLabel = '표정이 조금 풀림'; s.faceLine = '“고마워요… 다시 이야기해 줄게요.”'; s.tone = 'good';
      this.addTrust(10);
      this.renderAll();
      this.pop('+10 ❤️', true);
      this.flash('진심이 전해졌어요! 이제 다시 대화를 이어가요.', 'good');
    } else {
      s.mistakes++;
      Snd.broken();
      const r = turn.repairBadReact || { face: '😒', label: '더 굳은 표정', line: '수습하려는 말이 오히려 더 불편하게 들렸어요.' };
      s.talkLog.push({ who: 'me', text: turn.repairBad || script.repairBad || '별거 아니잖아요.', bad: true });
      s.talkLog.push({ who: 'npc', text: r.line, bad: true });
      s.face = r.face; s.faceLabel = r.label; s.faceLine = r.line; s.tone = 'bad';
      if (this.ctrl.scenes && this.ctrl.scenes.tense) this.applyScene('tense', false);
      s.repair.badCount = (s.repair.badCount || 0) + 1;
      this.addTrust(-15);
      this.renderAll();
      this.pop('-15 💔', false);
      this.flash('아직 상대가 더 불편해해요. 진심이 담긴 수습 문장을 골라요.', 'bad');
    }
  },
  nextTurn() {
    const s = this.s, script = this.activeScript(); if (!s || !script) return;
    s.talkTurn++;
    if (s.talkTurn >= script.turns.length) { this.completeTalk(); return; }
    s.tone = 'calm';
    this.renderAll();
  },
  completeTalk() {
    const c = this.ctrl, s = this.s; if (!c || !s) return;
    const key = s.talk, script = this.activeScript();
    s.talk = null; s.talkTurn = 0; s.talkReply = null; s.repair = null; s.talkBad = null;
    if (key !== 'final') s.doneTalks[key] = true;
    if (key !== 'final' && c.scenes.base) this.applyScene('base', false);
    s.face = '🥳'; s.faceLabel = '환하게 웃음'; s.faceLine = (script && script.doneLine) || '“이야기해 줘서 고마워요!”'; s.tone = 'good';
    Snd.ping(); Snd.love();
    this.addTrust(key === 'final' ? 0 : 10);
    this.flash((script && script.doneFlash) || '💬 대화를 마쳤어요!', 'good');
    this.checkEvents();
    this.checkBoardUnlock();
    this.renderAll();
    this.pop('+10 ❤️', true);
    if (key === 'final') this.later(() => { if (this.s === s) this.finish(); }, 1100);
  },

  /* ---------- 돌발 이벤트 ---------- */
  checkEvents() {
    const c = this.ctrl, s = this.s; if (!c || !s || s.finished) return;
    for (const ev of (c.events || [])) {
      if (s.fired[ev.id]) continue;
      if (!ev.when || ev.when(s)) {
        s.fired[ev.id] = true;
        if (ev.scene) this.applyScene(ev.scene, false);
        if (ev.ribbon) this.ribbon(ev.ribbon, ev.ribbonKind || '', 0);
        if (ev.face) { s.face = ev.face; s.faceLabel = ev.label || '달라진 표정'; s.faceLine = ev.line || ''; s.tone = ev.tone || 'bad'; }
        Snd.ping();
        this.flash(ev.flash || '돌발!', ev.flashKind || '');
        this.renderAll();
        break;
      }
    }
  },

  /* ---------- 🙏 도움 요청 & 감사 보드 (실전 공용) ---------- */
  progress() {
    const c = this.ctrl, s = this.s;
    const nc = c.needClues || [], nt = c.needTalks || [];
    const total = nc.length + nt.length;
    const done = nc.filter(id => s.doneClues[id]).length + nt.filter(id => s.doneTalks[id]).length;
    return { done, total, clues: nc.length, cluesDone: nc.filter(id => s.doneClues[id]).length, talks: nt.length, talksDone: nt.filter(id => s.doneTalks[id]).length };
  },
  boardReady() {
    const c = this.ctrl, s = this.s; if (!c || !s) return false;
    if (typeof c.boardWhen === 'function') return !!c.boardWhen(s);
    const p = this.progress();
    return p.done >= p.total;
  },
  checkBoardUnlock() {
    const s = this.s; if (!s || s.boardUnlocked || s.finished) return;
    if (!this.boardReady()) return;
    s.boardUnlocked = true;
    s.bst = BOARD.initState();
    this.flash('🙏 도움 요청 & 감사 보드가 열렸어요! 오른쪽 보드에서 상대 표정을 살피고 말풍선을 조립해요.', 'good');
    Snd.ping();
  },
  boardRefresh() {
    const p = this.progress();
    const el = document.getElementById('simBoardProg');
    if (el) el.innerHTML = `<span class="bp ${p.cluesDone === p.clues ? 'done' : ''}">단서 ${p.cluesDone}/${p.clues}</span><span class="bp ${p.talksDone === p.talks ? 'done' : ''}">대화 ${p.talksDone}/${p.talks}</span>`;
    this.renderTalkPanel();
  },

  renderBoard() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simBoard'); if (!el) return;
    if (!c || !s) return;
    const clues = this.cluesVisible();
    const p = this.progress();
    const seen = clues.filter(cl => s.doneClues[cl.id]);
    const ready = s.boardUnlocked;
    const done = s.boardDone;
    const slots = (s.bst && s.bst.slots) || [null, null, null];
    const filled = slots.filter(x => x != null).length;
    el.innerHTML = `<div class="sim-board-in">
      <div class="sb-head">
        <span class="sb-title">🙏 도움 요청 &amp; 감사 보드</span>
        <span class="sb-prog" id="simBoardProg"><span class="bp ${p.cluesDone === p.clues ? 'done' : ''}">단서 ${p.cluesDone}/${p.clues}</span><span class="bp ${p.talksDone === p.talks ? 'done' : ''}">대화 ${p.talksDone}/${p.talks}</span></span>
      </div>
      <div class="sb-body">
        <section class="bsec">
          <div class="bsec-h"><span class="ico">🔎</span>현장 단서 <span class="cnt ${p.cluesDone >= p.clues ? 'ok' : ''}">${p.cluesDone >= p.clues ? '확인 완료' : '눌러서 확대'}</span></div>
          <div class="clue-row">${clues.map((cl, i) => `<button class="clue-chip ${s.doneClues[cl.id] ? 'seen' : ''} ${(c.needClues || []).indexOf(cl.id) >= 0 && !s.doneClues[cl.id] ? 'need' : ''}" onclick="SIM.openClue(${i})"><span class="tick">${s.doneClues[cl.id] ? '✓' : ''}</span><span class="cc-ico">${cl.icon || '🔎'}</span>${esc(cl.name)}</button>`).join('') || '<div class="clue-empty">무대의 사물을 눌러 단서를 확인해 보세요.</div>'}</div>
        </section>
        <section class="bsec">
          <div class="bsec-h"><span class="ico">🎒</span>내 가방 <span class="cnt ${seen.length ? 'ok' : ''}">${seen.length}개 · 눌러서 다시 보기</span></div>
          ${seen.length ? `<div class="bag-row">${seen.map(cl => `<button class="bag-item" onclick="SIM.openClueById('${cl.id}')" aria-label="${esc(cl.name)} 다시 보기"><span class="bag-ico">${cl.icon || '📄'}</span><span>${esc(cl.name)}</span></button>`).join('')}</div>`
            : '<div class="clue-empty">단서를 확인하면 가방에 담겨요. 가방의 물건을 누르면 실물 확대로 다시 볼 수 있어요.</div>'}
        </section>
        <section class="bsec sb-boardsec">
          <div class="bsec-h"><span class="ico">🙏</span>상대 표정 살피고 3단계 말풍선 조립 <span class="cnt ${done ? 'ok' : ''}">${done ? '완성!' : (ready ? '말풍선 ' + filled + '/3' : '단서·대화 ' + p.done + '/' + p.total + ' 확인 후 열림')}</span></div>
          ${done ? `<div class="sb-board-done">🎉 도움 요청 &amp; 감사 보드 완성! 표정 살피기 · 부르기 · 상황 말하기 · 감사 인사까지 해냈어요.</div>`
            : ready ? `<div id="simBoardHost"></div>`
            : `<div class="sb-board-lock"><b>🔒 아직 보드가 잠겨 있어요</b><span>무대의 <b>사물</b>을 눌러 단서를 확인하고, <b>사람</b>을 눌러 3D 얼굴과 대화를 나눠요. (${p.done}/${p.total})</span></div>`}
        </section>
      </div>
    </div>`;
    if (ready && !done) {
      BOARD.mount(c.board, s.bst, {
        refresh: () => this.boardRefresh(),
        onLook: () => this.boardRefresh(),
        onDone: () => this.onBoardDone(),
      }, 'simBoardHost');
    }
  },
  onBoardDone() {
    const s = this.s; if (!s || s.boardDone) return;
    s.boardDone = true;
    this.addTrust(10);
    Snd.fanfare();
    this.pop('+10 ❤️', true);
    this.ribbon('🎉 도움 요청 & 감사 보드 완성!', 'clue', 3600);
    this.flash('🎉 보드 완성! 이제 실제 행동 — 감사 인사와 마무리 확인을 해요.', 'good');
    s.face = '🥳'; s.faceLabel = '환하게 웃음'; s.faceLine = '“도움 요청을 멋지게 잘했어요!”'; s.tone = 'good';
    this.renderAll();
    this.later(() => {
      if (this.s !== s) return;
      if (this.ctrl.finalTalk) this.startTalk('final');
      else this.finish();
    }, 1300);
  },

  /* ---------- 가운데 대화/안내 패널 ---------- */
  renderTalkPanel() {
    const c = this.ctrl, s = this.s;
    const el = document.getElementById('simTalk'); if (!el) return;
    if (s.talk) {
      const script = this.activeScript(); if (!script) { s.talk = null; return; }
      const n = script.turns.length;
      const turn = script.turns[Math.min(s.talkTurn, n - 1)];
      const rp = s.talkReply;
      const faceCls = s.tone === 'bad' ? 'bad' : s.tone === 'good' ? 'good' : '';
      const faceE = rp ? rp.face : s.face;
      const logHtml = s.talkLog.slice(-6).map(l => l.who === 'me'
        ? `<div class="tl-row me"><div class="tl-bub me ${l.bad ? 'bad' : ''}"><b>나</b> ${esc(l.text)}</div><span class="tl-av me"><img src="${esc(c.mePt || 'img/pt-boy.jpg')}" alt="나 3D 얼굴"><em>${esc(l.bad ? '😣' : '😊')}</em></span></div>`
        : `<div class="tl-row npc"><span class="tl-av"><img src="${esc(script.pt || c.helper.pt)}" alt="${esc(script.who)}"><em>${esc(l.bad ? ((s.talkBad && s.talkBad.face) || '😟') : faceE)}</em></span><div class="tl-bub npc ${l.bad ? 'bad' : ''}"><b>${esc(script.who)}</b> ${esc(l.text)}</div></div>`).join('')
        + ((turn && !rp && !s.repair) ? `<div class="tl-row npc cur"><span class="tl-av"><img src="${esc(script.pt || c.helper.pt)}" alt="${esc(script.who)}"><em>${esc(faceE)}</em></span><div class="tl-bub npc"><b>${esc(script.who)}</b> ${esc(turn.say)}</div></div>` : '');
      let acts = '';
      if (s.repair) {
        acts = `<div class="repair-card" id="repairCard">
            <div class="rp-h"><span class="rp-ico">💔</span><span>방금 그 말 때문에 상대가 더 불편해졌어요!<br>지금 수습해 볼까요?</span></div>
            <div class="rp-opts">
              <button class="choice-btn solve" onclick="SIM.talkRepair(true)"><span class="cn">🙏</span><span>${esc(turn.repairGood || script.repairGood || '죄송해요. 제가 너무 성급하게 말했어요. 다시 말씀드려도 될까요?')}</span></button>
              <button class="choice-btn" onclick="SIM.talkRepair(false)"><span class="cn">✕</span><span>${esc(turn.repairBad || script.repairBad || '별거 아니잖아요. 왜 그러세요?')}</span></button>
            </div>
            ${(s.repair.badCount || 0) > 0 ? '<div class="rp-note">아직 상대가 더 불편해해요. 진심이 담긴 수습 문장을 다시 골라요.</div>' : ''}
          </div>`;
      } else if (rp) {
        acts = `<div class="talk-hint">💬 ${esc(rp.label)} — 다음 이야기로 이어가요…</div>`;
      } else if (turn) {
        acts = `<div class="talk-prompt">${esc(turn.prompt || '어떻게 말하면 상대가 편하게 도와줄 수 있을까요? 알맞은 말을 골라요.')}</div>
          <div class="talk-acts">${turn.choices.map((ch, i) => `<button class="choice-btn" onclick="SIM.talkChoice(${i})"><span class="cn">${i + 1}</span><span>${esc(ch.t)}</span></button>`).join('')}</div>`;
      }
      el.innerHTML = `<div class="talk-card ${faceCls}" id="talkCard">
        <div class="tl-head">
          <div class="tl-pt-wrap"><img class="tl-pt" src="${esc(script.pt || c.helper.pt)}" alt="${esc(script.who)} 3D 얼굴"><span class="tl-face">${esc(faceE)}</span></div>
          <div class="tl-who"><b>${esc(script.who)}</b><small>${esc(script.role || '')} · ${esc(s.faceLabel)}</small></div>
          <span class="tl-turn">💬 ${this.s.talk === 'final' ? '감사·마무리' : '대화'} ${Math.min(s.talkTurn + 1, n)}/${n}턴</span>
        </div>
        <div class="tl-log" id="talkLog">${logHtml}</div>
        ${acts}
      </div>`;
      const lg = document.getElementById('talkLog'); if (lg) lg.scrollTop = lg.scrollHeight;
      return;
    }
    /* 기본 안내 */
    const p = this.progress();
    let hint;
    if (s.finished) hint = '🎉 오늘의 도움 요청을 모두 마쳤어요!';
    else if (s.boardDone) hint = '🎉 보드를 완성했어요! 이제 감사 인사와 마무리 확인을 이어가요.';
    else if (s.boardUnlocked) hint = '✨ 단서와 대화를 모두 모았어요! <b>오른쪽 도움 요청 &amp; 감사 보드</b>에서 ① 상대 표정을 살피고 ② 3단계 말풍선을 조립해 보세요.';
    else hint = (c.hint || '무대의 <b>사물</b>을 누르면 단서를 크게 볼 수 있고, <b>사람</b>을 누르면 3D 얼굴과 대화를 나눌 수 있어요.') + ` <span style="opacity:.75">(${p.done}/${p.total})</span>`;
    el.innerHTML = `<div class="talk-card idle">
        <div class="tl-head">
          <div class="tl-pt-wrap"><img class="tl-pt" src="${esc(c.helper.pt)}" alt="${esc(c.helper.name)} 3D 얼굴"><span class="tl-face">${esc(s.face)}</span></div>
          <div class="tl-who"><b>${esc(c.helper.name)}</b><small>${esc(c.helper.role || '')} · ${esc(s.faceLabel)}</small></div>
          <span class="tl-turn">👆 무대에서 눌러요</span>
        </div>
        <div class="tl-note">${hint}</div>
        <div class="tl-tip">🔍 <b>사물</b> = 단서 확대 모달 · 🧑 <b>사람</b> = 3D 얼굴 멀티턴 대화</div>
      </div>`;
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
    const rec = { stars: stars, title: c.badgeTitle || '도움 요청 달인', emoji: c.badgeEmoji || '🙏', trust: Math.round(s.trust), at: new Date().toISOString() };
    const prev = L07.sim[this.id];
    const keep = prev && (prev.stars > rec.stars || (prev.stars === rec.stars && prev.trust > rec.trust));
    const saved = keep ? prev : rec;
    L07.sim[this.id] = saved;
    lsSet('l07:sim:' + this.id, JSON.stringify(saved));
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
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L07.backSim()">목록으로</button></div>
    </div></div>`;
    this.renderAll();
  },
};
