/* ============================================================
   HANDS — 상황 연습 2단계 ‘직접 해 보기’ 체험 엔진 (7차시)
   선택지(1단계)에서 정답을 고르면, 그 대처를 오른쪽에서 그대로 직접 해 본다.
   유형: eye(눈 맞추기·말풍선) / timing(상태 게이지 타이밍) / point(가리키기)
        recheck(“잠깐만요, 다시 보여주세요”·돋보기·상자) /
        thanks(감사 카드·스티커·음성 건네기) / aac(그림 카드·AAC 격자판·손 신호)
   · 말풍선 문구는 data.js의 bd.bub에서 그대로 읽는다.
   · 3D 얼굴 포트레이트(pt-*.jpg)와 마음 온도(❤️)를 그대로 사용한다.
   ============================================================ */
'use strict';

/* [현실감 업] 눈맞춤 S101~S103 — 1인칭 상대 얼굴 클로즈업 3D 포트레이트 */
const EYE_IMG = { S101: 'img/step2-eye-1.jpg', S102: 'img/step2-eye-2.jpg', S103: 'img/step2-eye-3.jpg' };
const EYE_ALT = { S101: '조리사 선생님 얼굴 클로즈업', S102: '서하 얼굴 클로즈업', S103: '담임 선생님 얼굴 클로즈업' };

const HANDS = {
  H: null, _timers: [], _ints: [],

  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },
  every(fn, ms) { const t = setInterval(fn, ms); this._ints.push(t); return t; },
  clearInts() { this._ints.forEach(t => clearInterval(t)); this._ints = []; },
  stop() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    this.clearInts();
    if (this.H && this.H.t && this.H.t.holdT) { clearTimeout(this.H.t.holdT); }
    this.H = null;
  },

  hash(s) {
    let h = 2166136261; s = String(s || 'L07');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  },
  orderedIdx(n, seed) {
    const a = []; for (let i = 0; i < n; i++) a.push(i);
    let h = this.hash(seed) || 1;
    for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  },

  spec(sit) {
    const list = window.L07_HANDS || {};
    return list[sit.id] || { type: 'eye', tasks: ['직접 해 보기'], cue: '' };
  },
  preview(sit) { const sp = this.spec(sit); return { tasks: sp.tasks || [] }; },

  tasks() {
    const H = this.H; if (!H) return [];
    return (H.sp.tasks || []).map((t, i) => ({ t: t, done: !!H.done[i] }));
  },
  tip() {
    const H = this.H; if (!H) return '';
    if (H.finished) return '잘했어요! 모두 해냈어요.';
    const sp = H.sp;
    if (sp.type === 'eye') {
      if (!H.t.eyeDone) return (sp.wait && !H.t.eyeReady) ? '잠시 기다렸다가 얼굴을 눌러 눈을 맞춰요.' : '상대의 얼굴(또는 버튼)을 눌러 눈을 맞춰요.';
      return '말풍선을 눌러 상대에게 보내요.';
    }
    if (sp.type === 'timing') {
      return H.t.timingDone ? '부드럽게 부르는 말풍선을 눌러 보내요.' : '상태 막대가 ‘지금!’ 칸에 들어올 때 🙋 말 걸기를 눌러요.';
    }
    if (sp.type === 'point') {
      return H.t.spot ? '정확한 도움 요청 말풍선을 눌러 보내요.' : '안 되는 부분을 눌러 가리켜요.';
    }
    if (sp.type === 'recheck') {
      if (!H.t.asked) return '“잠깐만요, 다시 보여주세요”를 눌러요.';
      if (!H.t.found) return sp.tool === 'lens' ? '돋보기를 견본 위로 움직여 다시 확인해요.' : '다시 들은 대로 알맞은 상자를 눌러요.';
      return '다시 확인한 말풍선을 눌러 보내요.';
    }
    if (sp.type === 'thanks') {
      if (!H.t.given) return '상황에 맞는 감사 인사를 눌러 건네요.';
      if (sp.extra === 'tidy' && !H.t.tidyDone) return '도구를 눌러 공구함에 담아요.';
      if (sp.extra === 'tidy' && !H.finished) return '작업대 높이를 원래대로 되돌려요.';
      return '감사 인사를 건네요.';
    }
    if (sp.type === 'aac') {
      if (sp.mode === 'cards') return H.t.pick == null ? '그림 카드를 눌러 골라요.' : (H.t.pickOk ? '“선생님께 보여 드리기”를 눌러요.' : '다른 그림 카드를 골라요.');
      if (sp.mode === 'grid') return H.t.words.length ? '▶ 말하기를 눌러 소리로 들려줘요.' : '격자판에서 낱말을 눌러요.';
      if (sp.mode === 'hand') return H.t.sig == null ? '손 신호를 눌러 보내요.' : '풀린 곳을 눌러 가리켜요.';
    }
    if (sp.type === 'fct') {
      if (sp.ebp) {
        if (!H.t.bc.done) {
          if (H.t.bc.phase === 'idle') return '어려워서 힘들면 먼저 ⏸️ 잠깐 쉬어요 카드를 눌러요.';
          if (H.t.bc.phase === 'ask') return '선생님께 보여 드려요를 눌러요.';
          if (H.t.bc.phase === 'timer') return '2분 쉬는 중이에요. 다 쉬면 다시 할게요를 눌러요.';
          return '이제 다시 할게요를 눌러요.';
        }
        if (!H.t.ts.done) return '쉬운 것부터 1→4 순서로 과제 단계 칩을 눌러요.';
      }
      if (!H.t.func) return 'ABC 장면을 보고, 이 행동이 무엇을 바랐던 신호였는지 기능 칩에서 골라요.';
      if (H.t.slotI < (sp.slots || []).length) return '대체 말하기 ' + (H.t.slotI + 1) + '번째 칸에 맞는 말을 골라요.';
      if (!H.t.said) return '🔊 말로 전하기를 눌러 선생님께 말해요.';
      if (H.t.replyPick == null) return '기능과 같은 결과를 주는 반응을 골라요.';
    }
    return '';
  },

  /* ---------- mount / setup ---------- */
  mount(sit, cb, hostId) {
    this.stop();
    const bd = sit.bd || {};
    const sp = this.spec(sit);
    const H = {
      sit: sit, bd: bd, sp: sp, cb: cb || {}, hostId: hostId,
      heart: 60, done: (sp.tasks || []).map(() => false),
      log: [], face: bd.face || '🙂', faceLabel: '지켜보는 중', line: bd.status || '',
      tone: '', msg: null, finished: false, t: {},
    };
    this.H = H;
    this.setup(H);
    this.render();
    if (sp.type === 'timing') {
      H.t.running = true;
      H.t.t0 = (window.performance && performance.now) ? performance.now() : Date.now();
      this.timingPhase(H, 'busy');
      this.render();
      this.every(() => this.timingTick(), 60);
    }
  },

  setup(H) {
    const sp = H.sp, bd = H.bd;
    if (sp.type === 'eye') {
      H.t = { eyeDone: false, eyeReady: true, bub: null, bubWrong: null, snap: null };
      if (sp.wait) {
        H.t.eyeReady = false;
        H.face = sp.wait.busyFace || '🙂'; H.faceLabel = sp.wait.busyLabel || '기다리는 중'; H.line = sp.wait.busyLine || '';
        this.setMsg(H, 'hint', sp.wait.waitMsg || '잠시 기다려요…');
        this.later(() => {
          if (this.H !== H || H.finished) return;
          H.t.eyeReady = true; H.tone = '';
          H.face = sp.wait.readyFace || '🙂'; H.faceLabel = sp.wait.readyLabel || '이쪽을 봅니다'; H.line = sp.wait.readyLine || '';
          Snd.ping();
          this.setMsg(H, 'hint', sp.wait.readyMsg || '이제 얼굴을 눌러 눈을 맞춰요.');
          this.render();
        }, sp.wait.ms || 2800);
      } else {
        H.face = bd.face || '🙂'; H.faceLabel = '지켜보는 중'; H.line = bd.status || '';
      }
    } else if (sp.type === 'timing') {
      H.t = { running: false, t0: 0, phase: 'busy', cycle: (sp.busyMs || 2200) + (sp.freeMs || 2000), timingDone: false, bub: null, bubWrong: null, snap: null };
    } else if (sp.type === 'point') {
      H.t = { spot: null, tryId: null, bub: null, bubWrong: null, snap: null };
    } else if (sp.type === 'recheck') {
      H.t = { asked: false, found: false, over: false, holdT: null, wrongBox: null, bub: null, bubWrong: null, snap: null };
    } else if (sp.type === 'thanks') {
      H.t = { given: false, wrongIdx: null, rightIdx: null, tools: (sp.tools || []).map(() => false), tidyDone: false };
    } else if (sp.type === 'aac') {
      H.t = { pick: null, pickOk: false, shown: false, words: [], spoken: false, sig: null, pointed: false, tryId: null };
    } else if (sp.type === 'fct') {
      H.t = { func: null, funcWrong: null, slotI: 0, picks: [], chipWrong: null, said: false, replyPick: null, replyWrong: null };
      if (sp.ebp) {
        /* NCAEP BrB(쉬기 카드) + TA·BMI(쉬운 것 먼저 과제 단계) */
        const n = (sp.ebp.tasksteps && sp.ebp.tasksteps.steps || []).length;
        H.t.bc = { phase: 'idle', sec: sp.ebp.breakcard.limitSec || 120, done: false, wrong: false };
        H.t.ts = { picked: [], wrong: null, order: this.orderedIdx(n, (H.sit.id || 'S304') + '|ts'), done: false, msg: '' };
        H.t.collapsed = false;
      }
    }
  },

  /* ---------- render ---------- */
  render() {
    const H = this.H; if (!H) return;
    const host = document.getElementById(H.hostId); if (!host) return;
    host.innerHTML = this.html(H);
    if (H.cb && H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    if (H.sp.type === 'timing' && H.t.running && !H.t.timingDone) this.paintPointer(H);
  },

  html(H) {
    const sp = H.sp;
    let stage = '';
    if (sp.type === 'eye') stage = this.stageEye(H);
    else if (sp.type === 'timing') stage = this.stageTiming(H);
    else if (sp.type === 'point') stage = this.stagePoint(H);
    else if (sp.type === 'recheck') stage = this.stageRecheck(H);
    else if (sp.type === 'thanks') stage = this.stageThanks(H);
    else if (sp.type === 'aac') stage = this.stageAac(H);
    else if (sp.type === 'fct') stage = this.stageFct(H);
    return `<div class="hnd-card ${H.tone === 'bad' ? 'bad' : H.tone === 'good' ? 'good' : ''} ${H.finished ? 'is-done' : ''}" id="hndCard">
      <div class="hnd-head">
        <span class="hnd-title">🙏 직접 해 보기</span>
        <span class="hnd-heart"><span>❤️ 마음 온도</span><span class="hnd-hbar"><i style="width:${Math.max(0, Math.min(100, H.heart))}%"></i></span><b id="hndHeart">${Math.round(H.heart)}</b></span>
      </div>
      <div class="hnd-body" id="hndBody">
        ${this.personHtml(H)}
        ${stage}
        ${this.logHtml(H)}
        ${this.msgHtml(H)}
      </div>
      <div class="pop-layer" id="hndPop"></div>
    </div>`;
  },

  personHtml(H) {
    const bd = H.bd, sp = H.sp;
    const tap = sp.type === 'eye' && !H.t.eyeDone;
    const eyeSrc = sp.type === 'eye' ? EYE_IMG[H.sit.id] : null;
    if (eyeSrc) {
      /* [현실감 업] 눈맞춤 S101~S103 — 60px 썸네일 대신 화면을 채우는 1인칭 얼굴 클로즈업 */
      const ready = H.t.eyeReady;
      const inner = `<img class="hnd-eye-img" src="${eyeSrc}" alt="${esc(EYE_ALT[H.sit.id] || (bd.who + ' 얼굴 클로즈업'))}" draggable="false"><span class="hnd-eye-face">${esc(H.face)}</span>${tap ? `<span class="hnd-eye-hint ${ready ? '' : 'wait'}">${ready ? '👆 얼굴을 눌러 눈을 맞춰요' : '⏳ 잠시 기다려요…'}</span>` : ''}`;
      const pic = tap
        ? `<button class="hnd-eye-pic tap ${ready ? 'ready' : ''}" onclick="HANDS.eyeTap()" aria-label="${esc(bd.who)}와 눈 맞추기">${inner}</button>`
        : `<div class="hnd-eye-pic">${inner}</div>`;
      return `<div class="hnd-person hnd-eye-hero ${H.tone === 'bad' ? 'bad' : H.tone === 'good' ? 'good' : ''}">
        ${pic}
        <div class="hnd-pin">
          <div class="hnd-who"><b>${esc(bd.who)}</b><small>${esc(bd.role || '')}</small><span class="hnd-flabel">${esc(H.faceLabel || '')}</span></div>
          <div class="hnd-line">${esc(H.line || '')}</div>
        </div>
      </div>`;
    }
    const inner = `<img class="hnd-pt" src="${esc(bd.pt)}" alt="${esc(bd.who)} 3D 얼굴"><span class="hnd-face">${esc(H.face)}</span>`;
    const ptEl = tap
      ? `<button class="hnd-pt-wrap tap ${H.t.eyeReady ? 'ready' : ''}" onclick="HANDS.eyeTap()" aria-label="${esc(bd.who)}와 눈 맞추기">${inner}</button>`
      : `<div class="hnd-pt-wrap">${inner}</div>`;
    return `<div class="hnd-person ${H.tone === 'bad' ? 'bad' : H.tone === 'good' ? 'good' : ''}">
      ${ptEl}
      <div class="hnd-pin">
        <div class="hnd-who"><b>${esc(bd.who)}</b><small>${esc(bd.role || '')}</small><span class="hnd-flabel">${esc(H.faceLabel || '')}</span></div>
        <div class="hnd-line">${esc(H.line || '')}</div>
      </div>
    </div>`;
  },

  logHtml(H) {
    if (!H.log.length) return '';
    return `<div class="hnd-log">
      <div class="hnd-log-t">내가 보낸 말</div>
      ${H.log.slice(-3).map(l => `<div class="hnd-log-row"><div class="hnd-log-bub">${esc(l.text)}</div><img class="hnd-log-av" src="img/pt-boy.jpg" alt="나"></div>`).join('')}
    </div>`;
  },

  msgHtml(H) {
    if (!H.msg) return '';
    const ico = H.msg.kind === 'ok' ? '✓' : H.msg.kind === 'err' ? '!' : '💡';
    return `<div class="hnd-msg ${H.msg.kind}">${ico} ${esc(H.msg.text)}</div>`;
  },

  /* ---------- 말풍선 선택지 (bd.bub 공용) ---------- */
  makeBubble(H, slot, isFinal) {
    const b = H.bd.bub || [];
    const okRow = b[slot === 0 ? 0 : 1] || [];
    const badRow = b[slot === 0 ? 3 : 4] || [];
    const opts = [{ t: okRow[2] || '', ok: true }, { t: badRow[2] || '', ok: false }];
    if (this.hash(H.sit.id + '|' + slot) % 2 === 1) opts.reverse();
    return { slot: slot, isFinal: !!isFinal, options: opts, wrongFb: badRow[3] || '다시 생각해 봐요.', correct: okRow[2] || '' };
  },
  bubbleHtml(H) {
    const bb = H.t.bub; if (!bb) return '';
    const sp = H.sp;
    let title = '💬 부르는 말풍선을 눌러 상대에게 보내요';
    if (bb.isFinal) {
      if (sp.type === 'timing') title = '💬 부드럽게 부르는 말을 눌러 보내요';
      else if (sp.type === 'eye') title = '💬 필요한 말을 눌러 보내요';
      else title = '💬 정확히 말하는 말풍선을 눌러 보내요';
    }
    return `<div class="hnd-bubs">
      <div class="hnd-bub-t">${title}</div>
      ${bb.options.map((o, i) => `<button class="hnd-bub ${H.t.bubWrong === i ? 'wrong' : ''}" onclick="HANDS.bubbleTap(${i})"><span class="hnd-bub-ico">💬</span><span>${esc(o.t)}</span></button>`).join('')}
    </div>`;
  },
  bubbleTap(i) {
    const H = this.H; if (!H || H.finished) return;
    const bb = H.t.bub; if (!bb) return;
    const o = bb.options[i]; if (!o) return;
    const LB = H.bd.lookBad || {};
    if (!o.ok) {
      Snd.err(); Snd.broken();
      if (!H.t.snap) H.t.snap = { face: H.face, faceLabel: H.faceLabel, line: H.line, msg: H.msg };
      H.t.bubWrong = i; H.tone = 'bad';
      H.face = LB.face || '😕'; H.faceLabel = LB.label || '난처함'; H.line = LB.line || '';
      this.setMsg(H, 'err', bb.wrongFb);
      this.render();
      this.later(() => {
        if (this.H !== H) return;
        H.t.bubWrong = null; H.tone = '';
        const sn = H.t.snap; H.t.snap = null;
        if (sn) { H.face = sn.face; H.faceLabel = sn.faceLabel; H.line = sn.line; H.msg = sn.msg; } else { H.msg = null; }
        this.render();
      }, 1600);
      return;
    }
    Snd.ok(); Snd.love();
    H.t.snap = null; H.t.bubWrong = null;
    H.t.bub = null; H.tone = 'good';
    this.addLog(H, 'me', o.t);
    if (!bb.isFinal) {
      H.done[1] = true;
      this.setMsg(H, 'ok', '좋아요! 이제 필요한 것을 정확히 말해요.');
      H.t.bub = this.makeBubble(H, 1, true);
      this.render(); this.pop(this.gain(H, 10), true);
    } else {
      const idx = H.sp.type === 'eye' ? 2 : 1;
      H.done[idx] = true;
      this.gain(H, 10);
      this.finishFlow(H, '+15 ❤️');
    }
  },

  /* ================= 유형 1 · eye (눈 맞추기) ================= */
  stageEye(H) {
    const sp = H.sp;
    if (!H.t.eyeDone) {
      const ready = H.t.eyeReady;
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.cue || '')}</div>
        <button class="hnd-eyebtn ${ready ? '' : 'wait'}" onclick="HANDS.eyeTap()">${ready ? esc(sp.eyeBtn || '👀 상대와 눈 맞추기') : '⏳ 잠시 기다려요…'}</button>
      </div>`;
    }
    if (H.t.bub) return `<div class="hnd-stage">${this.bubbleHtml(H)}</div>`;
    return '<div class="hnd-stage"></div>';
  },
  eyeTap() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'eye' || H.t.eyeDone) return;
    const sp = H.sp, bd = H.bd, LO = bd.lookOk || {}, LB = bd.lookBad || {};
    if (!H.t.eyeReady && sp.wait) {
      Snd.err(); Snd.broken();
      H.tone = 'bad'; H.face = sp.wait.earlyFace || '😅'; H.faceLabel = sp.wait.earlyLabel || '조금 놀람'; H.line = sp.wait.earlyLine || LB.line || '';
      this.setMsg(H, 'err', sp.wait.earlyFb || '아직이에요. 조금만 기다려요.');
      this.render();
      this.later(() => {
        if (this.H !== H || H.finished || H.t.eyeDone || H.t.eyeReady) return;
        H.tone = ''; H.face = sp.wait.busyFace || '🙂'; H.faceLabel = sp.wait.busyLabel || '기다리는 중'; H.line = sp.wait.busyLine || '';
        this.setMsg(H, 'hint', sp.wait.waitMsg || '');
        this.render();
      }, 1500);
      return;
    }
    H.t.eyeDone = true; H.done[0] = true; H.tone = 'good';
    H.face = LO.face || '😊'; H.faceLabel = LO.label || '눈이 마주침'; H.line = LO.line || '';
    Snd.ok(); Snd.love();
    this.setMsg(H, 'ok', '눈이 마주쳤어요! 이제 부드럽게 불러 볼까요?');
    H.t.bub = this.makeBubble(H, 0, false);
    this.render(); this.pop(this.gain(H, 10), true);
  },

  /* ================= 유형 2 · timing (상태 게이지) ================= */
  timingPhase(H, phase) {
    const bd = H.bd, sp = H.sp, LO = bd.lookOk || {}, LB = bd.lookBad || {};
    H.t.phase = phase;
    if (phase === 'free') {
      H.face = LO.face || '😊'; H.faceLabel = LO.label || '지금 말 걸어도 돼요'; H.line = sp.freeLine || LO.line || '';
      H.tone = 'good';
    } else {
      H.face = LB.face || '😥'; H.faceLabel = LB.label || '바빠 보여요'; H.line = sp.busyLine || LB.line || bd.status || '';
      H.tone = '';
    }
  },
  timingTick() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'timing' || !H.t.running || H.t.timingDone) return;
    const sp = H.sp, cyc = H.t.cycle;
    const e = ((window.performance && performance.now ? performance.now() : Date.now()) - H.t.t0) % cyc;
    const phase = e < (sp.busyMs || 2200) ? 'busy' : 'free';
    if (phase !== H.t.phase) {
      this.timingPhase(H, phase);
      H.msg = null;
      if (phase === 'free') Snd.ping(); else Snd.pop();
      this.render();
      this.paintPointer(H, e);
      return;
    }
    this.paintPointer(H, e);
  },
  paintPointer(H, e) {
    const ptr = document.getElementById('hndPtr'); if (!ptr) return;
    const cyc = H.t.cycle;
    const e2 = (e == null) ? (((window.performance && performance.now ? performance.now() : Date.now()) - H.t.t0) % cyc) : e;
    ptr.style.left = (e2 / cyc * 100) + '%';
  },
  stageTiming(H) {
    const sp = H.sp, bd = H.bd;
    if (H.t.timingDone) return `<div class="hnd-stage">${H.t.bub ? this.bubbleHtml(H) : ''}</div>`;
    const free = H.t.phase === 'free';
    const LO = bd.lookOk || {}, LB = bd.lookBad || {};
    return `<div class="hnd-stage">
      <div class="hnd-cue">${esc(sp.cue || '')}</div>
      <div class="hnd-gauge ${free ? 'free' : ''}" id="hndGauge">
        <div class="hnd-gstatus"><span class="hnd-gdot"></span><b>${esc(free ? (sp.free || '지금!') : (sp.busy || '바빠요'))}</b></div>
        <div class="hnd-gtrack" id="hndTrack">
          <div class="hnd-gzone busy">바빠요 · 기다리기</div>
          <div class="hnd-gzone free">지금! 말 걸어도 좋아요</div>
          <i class="hnd-gptr" id="hndPtr"></i>
        </div>
        <div class="hnd-gsub">${esc(free ? (sp.freeSub || '') : (sp.busySub || ''))}</div>
      </div>
      <button class="hnd-callbtn ${free ? 'now' : ''}" onclick="HANDS.timingTap()">🙋 말 걸기</button>
    </div>`;
  },
  timingTap() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'timing' || H.t.timingDone) return;
    const sp = H.sp, bd = H.bd, LO = bd.lookOk || {}, LB = bd.lookBad || {};
    if (H.t.phase === 'free') {
      H.t.timingDone = true; H.t.running = false; H.t.tone = 'good'; H.tone = 'good';
      this.clearInts();
      Snd.ok(); Snd.love();
      H.tone = 'good';
      H.face = LO.face || '😊'; H.faceLabel = LO.label || '지금 말 걸어도 돼요'; H.line = LO.line || '';
      this.setMsg(H, 'ok', '좋은 타이밍이에요! 이제 부드럽게 말을 걸어요.');
      H.t.bub = this.makeBubble(H, 0, true);   // 부르는 말풍선
      this.render(); this.pop(this.gain(H, 10), true);
    } else {
      Snd.err(); Snd.broken();
      H.tone = 'bad';
      H.face = LB.face || '😥'; H.faceLabel = LB.label || '더 바빠짐'; H.line = LB.line || '';
      this.setMsg(H, 'err', sp.busyFb || '아직 바쁘세요! 상태 막대가 ‘지금!’ 칸에 들어올 때 다시 눌러요.');
      this.render(); this.pop('😥 다시 기다려요', false);
      this.later(() => {
        if (this.H !== H || H.finished || H.t.timingDone) return;
        if (H.t.phase === 'busy') { H.tone = ''; }
        this.render();
      }, 1200);
    }
  },

  /* ================= 유형 3 · point (가리키기) ================= */
  correctSpot(sp) { return sp.scene === 'kiosk' ? 'pay' : sp.scene === 'racket' ? 'grip' : 'cloth'; },
  spotFb(H, id) {
    const sp = H.sp;
    if (sp.scene === 'kiosk') {
      if (id === 'cart') return '주문 내역은 잘 보여요. 눌러도 화면이 넘어가지 않는 곳을 찾아보세요.';
      return '메뉴는 잘 눌려요! 눌러도 화면이 넘어가지 않는 곳을 찾아보세요.';
    }
    if (sp.scene === 'racket') return '그 부분은 잘 보여요. 라켓을 어떻게 잡아야 할지 모르는 부분(손잡이)을 눌러 보세요.';
    return '여기는 괜찮아요. 셔츠 천이 끼어 있는 곳을 찾아 가리켜 보세요.';
  },
  stagePoint(H) {
    const sp = H.sp;
    let h = `<div class="hnd-cue">${esc(sp.cue || '')}</div>`;
    if (sp.scene === 'kiosk') h += this.kioskHtml(H);
    else if (sp.scene === 'racket') h += this.racketHtml(H);
    else h += this.zipperHtml(H);
    if (H.t.spot && H.t.bub) h += this.bubbleHtml(H);
    return `<div class="hnd-stage">${h}</div>`;
  },
  kioskHtml(H) {
    const found = H.t.spot === 'pay', tr = H.t.tryId;
    const item = (id, e, name, price) => `<button class="kp-item ${tr === id ? 'try' : ''}" onclick="HANDS.spotTap('${id}')"><span>${e} ${name}</span><small>${price}</small></button>`;
    return `<div class="kp-frame">
      <div class="kp-screen">
        <div class="kp-top">🍜 점심 주문 키오스크<span class="kp-step">메뉴 → 주문 확인 → 결제</span></div>
        <div class="kp-grid">
          ${item('m1', '🍚', '불고기 덮밥', '8,000원')}
          ${item('m2', '🍲', '김치찌개', '7,500원')}
          ${item('m3', '🍜', '라면', '4,500원')}
          ${item('m4', '🥟', '만두', '3,000원')}
        </div>
        <button class="kp-cart ${tr === 'cart' ? 'try' : ''}" onclick="HANDS.spotTap('cart')">🛒 주문 내역 · 불고기 덮밥 1개 · 8,000원</button>
        <button class="kp-pay ${found ? 'found' : ''}" onclick="HANDS.spotTap('pay')">결제 8,000원 →${found ? '<span class="hnd-mark">📍 여기!</span>' : ''}</button>
      </div>
    </div>`;
  },
  racketHtml(H) {
    const found = H.t.spot === 'grip', tr = H.t.tryId;
    return `<div class="rk">
      <img class="rk-img" src="img/3d/prop-badminton-racket.webp" alt="배드민턴 라켓 3D" draggable="false">
      <button class="rk-head ${tr === 'head' ? 'try' : ''}" onclick="HANDS.spotTap('head')" aria-label="라켓 면"><span class="rk-lbl">라켓 면</span></button>
      <button class="rk-shaft ${tr === 'shaft' ? 'try' : ''}" onclick="HANDS.spotTap('shaft')" aria-label="라켓 가운데"><i></i><span class="rk-lbl">가운데</span></button>
      <button class="rk-grip ${found ? 'found' : ''}" onclick="HANDS.spotTap('grip')" aria-label="라켓 손잡이"><span class="rk-lbl">손잡이</span>${found ? '<span class="hnd-mark">📍 여기!</span>' : ''}</button>
      <button class="rk-shuttle ${tr === 'shuttle' ? 'try' : ''}" onclick="HANDS.spotTap('shuttle')" aria-label="셔틀콕"><img class="rk-shuttle-img" src="img/3d/prop-shuttlecock.webp" alt="셔틀콕 3D" draggable="false"><span class="rk-lbl">셔틀콕</span></button>
    </div>`;
  },
  zipperHtml(H) {
    const found = H.t.spot === 'cloth', tr = H.t.tryId;
    const hot = (id, cls, t) => `<button class="zp-hot ${cls} ${tr === id ? 'try' : ''} ${found && id === 'cloth' ? 'found' : ''}" onclick="HANDS.spotTap('${id}')">${t}${found && id === 'cloth' ? '<span class="hnd-mark">📍 여기!</span>' : ''}</button>`;
    return `<div class="zp-stage">
      <img class="zp-img" src="img/3d/prop-coat-zipper.webp" alt="지퍼에 셔츠 천이 낀 외투 3D" draggable="false">
      ${hot('collar', 'h-collar', '옷깃')}
      ${hot('sleeve', 'h-sleeve', '소매')}
      ${hot('pocket', 'h-pocket', '주머니')}
      ${hot('cloth', 'h-cloth', '셔츠 천')}
    </div>`;
  },
  spotTap(id) {
    const H = this.H; if (!H || H.finished) return;
    const sp = H.sp;
    if (sp.type === 'point') {
      if (H.t.spot) return;
      if (id === this.correctSpot(sp)) {
        const LO = H.bd.lookOk || {};
        H.t.spot = id; H.t.tryId = null; H.done[0] = true; H.tone = 'good';
        H.face = LO.face || '😊'; H.faceLabel = LO.label || '이쪽을 봅니다'; H.line = LO.line || '';
        Snd.ok(); Snd.love();
        this.setMsg(H, 'ok', sp.foundMsg || '여기를 가리켰어요! 이제 정확히 말해요.');
        H.t.bub = this.makeBubble(H, 1, true);
        this.render(); this.pop(this.gain(H, 10), true);
      } else {
        Snd.err(); H.t.tryId = id; H.tone = 'bad';
        this.setMsg(H, 'err', this.spotFb(H, id));
        this.render();
        this.later(() => { if (this.H !== H || H.finished) return; H.t.tryId = null; H.tone = ''; this.render(); }, 1400);
      }
      return;
    }
    if (sp.type === 'aac' && sp.mode === 'hand') {
      if (H.t.pointed) return;
      if (id === 'lace') {
        H.t.pointed = true; H.done[1] = true; H.tone = 'good';
        Snd.ok(); Snd.love();
        this.addLog(H, 'me', '👟 풀린 신발 끈 가리키기');
        this.setMsg(H, 'ok', '바로 그곳이에요! 풀린 신발 끈을 가리켰어요.');
        this.gain(H, 12);
        this.render();
        this.later(() => { if (this.H !== H || H.finished) return; this.finishFlow(H, '+15 ❤️'); }, 650);
      } else {
        Snd.err(); H.t.tryId = id; H.tone = 'bad';
        this.setMsg(H, 'err', sp.wrongSpotFb || '풀린 곳을 가리켜 보세요.');
        this.render();
        this.later(() => { if (this.H !== H || H.finished) return; H.t.tryId = null; H.tone = ''; this.render(); }, 1400);
      }
    }
  },

  /* ================= 유형 4 · recheck (다시 보여주세요 · 돋보기/상자) ================= */
  stageRecheck(H) {
    const sp = H.sp;
    if (!H.t.asked) {
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.cue || '')}</div>
        <button class="hnd-eyebtn" onclick="HANDS.askTap()">${esc(sp.askLabel || '✋ 잠깐만요, 다시 보여주세요')}</button>
      </div>`;
    }
    if (!H.t.found) {
      if (sp.tool === 'lens') {
        return `<div class="hnd-stage">
          <div class="hnd-cue">${esc(sp.lensCue || '🔍 돋보기를 움직여 자세히 살펴보세요.')}</div>
          <div class="hnd-lenswrap" id="hndLensWrap" onpointermove="HANDS.lensMove(event)" onpointerdown="HANDS.lensMove(event)" onpointerleave="HANDS.lensLeave()" onpointerup="HANDS.lensLeave()" onpointercancel="HANDS.lensLeave()">
            <div class="hnd-objwrap" id="hndObj">${this.lensObjHtml(sp.scene, false)}</div>
            <div class="hnd-lens" id="hndLens"><div class="hnd-lens-in" id="hndLensIn">${this.lensObjHtml(sp.scene, true)}</div></div>
          </div>
        </div>`;
      }
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.boxCue || '다시 들은 대로 알맞은 상자를 눌러요.')}</div>
        ${this.boxesHtml(H)}
      </div>`;
    }
    return `<div class="hnd-stage">${this.foundCardHtml(H)}${H.t.bub ? this.bubbleHtml(H) : ''}</div>`;
  },
  lensObjHtml(scene, clone) {
    if (scene === 'sample') {
      return `<div class="smp">
        <div class="smp-old"><span class="smp-lbl">지난주 견본</span><span class="stk sq-blue"></span><span class="smp-tx">파란 네모 스티커</span></div>
        <div class="smp-now">
          <span class="smp-lbl now">오늘 작업대 위 견본</span>
          <span class="stk rd-lav ${clone ? '' : 'hnd-target'}"><em>연보라색 원형 스티커</em><small>2cm · 모서리 둥근 원형</small></span>
        </div>
      </div>`;
    }
    return `<div class="memo">
      <div class="memo-h">📄 가정통신문</div>
      <div class="memo-b">아래 내용을 확인해 주세요.<br>
        <span class="memo-hl ${clone ? '' : 'hnd-target'}">체험학습 참가 <b>희망서</b>를 <b>기한 내</b> 제출</span>
        <small class="memo-foot">※ 희망서: 체험학습에 가고 싶다는 종이 · 기한 내: 이번 주 금요일까지</small>
      </div>
    </div>`;
  },
  askTap() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'recheck' || H.t.asked) return;
    const sp = H.sp, bd = H.bd, LO = bd.lookOk || {};
    H.t.asked = true; H.done[0] = true; H.tone = 'good';
    Snd.ok();
    if (sp.tool === 'box') {
      this.say(H, bd.reply || '', LO.face || '😊', '다시 알려 줌', 'good');
      this.setMsg(H, 'hint', sp.boxCue || '다시 들은 대로 알맞은 상자를 눌러요.');
    } else {
      this.say(H, LO.line || '“그래, 무슨 일이니?”', LO.face || '😊', LO.label || '고개를 듦', 'good');
      this.setMsg(H, 'hint', sp.lensCue || '🔍 돋보기를 움직여 다시 확인해요.');
    }
    this.render();
    this.pop(this.gain(H, 10), true);
  },
  lensLeave() {
    const lens = document.getElementById('hndLens'); if (lens) lens.classList.remove('on', 'over');
    const H = this.H; if (H && H.t) { H.t.over = false; if (H.t.holdT) { clearTimeout(H.t.holdT); H.t.holdT = null; } }
  },
  lensMove(e) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'recheck' || H.sp.tool !== 'lens' || !H.t.asked || H.t.found) return;
    const wrap = document.getElementById('hndLensWrap'); if (!wrap) return;
    const lens = document.getElementById('hndLens'), inner = document.getElementById('hndLensIn'), src = document.getElementById('hndObj');
    if (!lens || !inner || !src) return;
    if (e && e.cancelable) { try { e.preventDefault(); } catch (err) { /* ignore */ } }
    const wr = wrap.getBoundingClientRect(), sr = src.getBoundingClientRect();
    const px = e.clientX, py = e.clientY;
    if (px < wr.left || px > wr.right || py < wr.top || py > wr.bottom) { this.lensLeave(); return; }
    lens.classList.add('on');
    const LR = lens.offsetWidth ? lens.offsetWidth / 2 : 58;
    const S = 2.5;
    lens.style.left = (px - wr.left - LR) + 'px';
    lens.style.top = (py - wr.top - LR) + 'px';
    inner.style.width = sr.width + 'px';
    inner.style.height = sr.height + 'px';
    inner.style.transform = `translate(${(LR - (px - sr.left) * S).toFixed(1)}px, ${(LR - (py - sr.top) * S).toFixed(1)}px) scale(${S})`;
    const tg = src.querySelector('.hnd-target');
    let over = false;
    if (tg) { const tr = tg.getBoundingClientRect(); over = px >= tr.left - 2 && px <= tr.right + 2 && py >= tr.top - 2 && py <= tr.bottom + 2; }
    lens.classList.toggle('over', over);
    if (over && !H.t.over) {
      H.t.over = true;
      if (H.t.holdT) clearTimeout(H.t.holdT);
      H.t.holdT = setTimeout(() => { H.t.holdT = null; if (this.H === H && H.t.over && H.t.asked && !H.t.found) this.lensFound(); }, 550);
    } else if (!over && H.t.over) {
      H.t.over = false; if (H.t.holdT) { clearTimeout(H.t.holdT); H.t.holdT = null; }
    }
  },
  lensFound() {
    const H = this.H; if (!H || H.finished || H.t.found) return;
    H.t.found = true; H.t.over = false; if (H.t.holdT) { clearTimeout(H.t.holdT); H.t.holdT = null; }
    H.done[1] = true; H.tone = 'good';
    Snd.ok(); Snd.love();
    this.setMsg(H, 'ok', H.sp.foundMsg || '확인했어요! 이제 다시 확인한 말을 전해요.');
    H.t.bub = this.makeBubble(H, 1, true);
    this.render(); this.pop(this.gain(H, 10), true);
  },
  foundCardHtml(H) {
    const sc = H.sp.scene;
    let body = '창문 쪽에 있는 <b>파란 상자</b>부터 옮기면 돼요.';
    if (sc === 'sample') body = '지난주: 파란 네모 스티커 → 오늘: <b>연보라색 원형 스티커</b>';
    else if (sc === 'notice') body = '‘희망서’ = 체험학습에 가고 싶다는 종이 · <b>이번 주 금요일까지</b> 제출';
    return `<div class="hnd-found"><b>✓ 다시 확인했어요</b><span>${body}</span></div>`;
  },
  boxesHtml(H) {
    const boxes = [
      { id: 'red', t: '빨간 상자' }, { id: 'blue', t: '파란 상자', win: true },
      { id: 'green', t: '초록 상자' }, { id: 'yellow', t: '노란 상자' },
    ];
    return `<div class="hnd-boxes">${boxes.map(b => `<button class="hnd-box ${H.t.wrongBox === b.id ? 'wrong' : ''}" onclick="HANDS.boxTap('${b.id}')">
      <span class="bx-e ${b.id}"></span><span>${b.t}</span>${b.win ? '<span class="bx-win">🪟 창문 쪽</span>' : ''}</button>`).join('')}</div>`;
  },
  boxTap(id) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'recheck' || H.sp.tool !== 'box' || !H.t.asked || H.t.found) return;
    if (id === 'blue') {
      H.t.found = true; H.t.wrongBox = null; H.done[1] = true; H.tone = 'good';
      Snd.ok(); Snd.love();
      this.say(H, '“맞아, 바로 그 창문 쪽 파란 상자야.”', '😊', '확인됨', 'good');
      this.setMsg(H, 'ok', H.sp.foundMsg || '맞아요! 이제 다시 확인한 말을 전해요.');
      H.t.bub = this.makeBubble(H, 1, true);
      this.render(); this.pop(this.gain(H, 10), true);
    } else {
      Snd.err(); H.t.wrongBox = id; H.tone = 'bad';
      this.setMsg(H, 'err', H.sp.wrongBoxFb || '다시 들은 대로 알맞은 상자를 찾아요.');
      this.render();
      this.later(() => { if (this.H !== H || H.finished) return; H.t.wrongBox = null; H.tone = ''; this.render(); }, 1400);
    }
  },

  /* ================= 유형 5 · thanks (감사 건네기) ================= */
  stageThanks(H) {
    const sp = H.sp;
    if (!H.t.given) {
      const order = this.orderedIdx(sp.items.length, H.sit.id + '|gift');
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.cue || '')}</div>
        <div class="hnd-gifts">${order.map(i => {
          const it = sp.items[i];
          return `<button class="hnd-gift k-${it.k} ${H.t.wrongIdx === i ? 'wrong' : ''}" onclick="HANDS.giftTap(${i})"><span class="gf-ico">${it.ico}</span><span class="gf-tx"><small>${esc(it.kind || '')}</small>${esc(it.t)}</span></button>`;
        }).join('')}</div>
      </div>`;
    }
    if (sp.extra === 'tidy' && !H.finished) {
      const tools = sp.tools || [];
      const cnt = H.t.tools.filter(Boolean).length;
      const allIn = cnt === tools.length;
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.tidyCue || '')}</div>
        <div class="hnd-bench">
          <div class="hnd-tools">${tools.map((tl, i) => `<button class="hnd-tool ${H.t.tools[i] ? 'gone' : ''}" onclick="HANDS.toolTap(${i})" ${H.t.tools[i] ? 'disabled' : ''}><span>${tl.e}</span><small>${esc(tl.t)}</small></button>`).join('')}</div>
          <div class="hnd-toolbox">🧰 공구함 <b>${cnt}/${tools.length}</b>${allIn ? ' <em>✓</em>' : ''}</div>
          <button class="hnd-eyebtn small ${H.t.tidyDone ? '' : 'wait'}" onclick="HANDS.resetTap()" ${H.t.tidyDone ? '' : 'disabled'}>↕️ 작업대 높이 원래대로 되돌리기</button>
        </div>
      </div>`;
    }
    return `<div class="hnd-stage"><div class="hnd-found"><b>✓ 감사 인사를 건넸어요</b><span>${esc(sp.doneLine || '')}</span></div></div>`;
  },
  giftTap(i) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'thanks' || H.t.given) return;
    const sp = H.sp, bd = H.bd, it = sp.items[i]; if (!it) return;
    const LB = bd.lookBad || {}, LO = bd.lookOk || {};
    if (!it.ok) {
      Snd.err(); Snd.broken(); H.t.wrongIdx = i; H.tone = 'bad';
      H.face = LB.face || '😞'; H.faceLabel = LB.label || '아쉬움'; H.line = LB.line || '';
      this.setMsg(H, 'err', it.fb || '다시 생각해 봐요.');
      this.render();
      this.later(() => {
        if (this.H !== H || H.finished) return;
        H.t.wrongIdx = null; H.tone = '';
        H.face = bd.face || '🙂'; H.faceLabel = '지켜보는 중'; H.line = bd.status || '';
        this.setMsg(H, 'hint', sp.cue || '');
        this.render();
      }, 1600);
      return;
    }
    H.t.given = true; H.t.rightIdx = i; H.done[0] = true; H.tone = 'good';
    Snd.ok(); Snd.love(); this.speak(it.t);
    this.addLog(H, 'me', (it.k === 'voice' ? '🎙️ ' : it.k === 'sticker' ? '🌟 ' : '💌 ') + it.t);
    this.gain(H, 15);
    if (sp.extra === 'tidy') {
      H.face = LO.face || '😊'; H.faceLabel = LO.label || '미소'; H.line = LO.line || '';
      this.setMsg(H, 'ok', '감사 인사를 잘 건넸어요! 이제 도구를 제자리에 정리해요.');
      this.render(); this.pop('+15 ❤️', true);
    } else {
      this.finishFlow(H, '+20 ❤️');
    }
  },
  toolTap(i) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'thanks' || H.t.tools[i]) return;
    H.t.tools[i] = true; Snd.tap();
    const tools = H.sp.tools || [];
    const allIn = H.t.tools.every(Boolean);
    if (allIn) {
      H.t.tidyDone = true; H.done[1] = true; H.tone = 'good';
      Snd.ok(); Snd.love();
      this.setMsg(H, 'ok', '도구를 다 정리했어요! 이제 작업대 높이를 원래대로 되돌려요.');
      this.render(); this.pop(this.gain(H, 10), true);
    } else {
      this.setMsg(H, 'hint', `도구를 공구함에 담았어요. (${H.t.tools.filter(Boolean).length}/${tools.length})`);
      this.render();
    }
  },
  resetTap() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'thanks' || !H.t.tidyDone) return;
    H.done[2] = true;
    Snd.ok(); Snd.love();
    this.gain(H, 10);
    this.finishFlow(H, '+15 ❤️');
  },

  /* ================= 유형 6 · aac (그림 카드 · AAC 격자판 · 손 신호) ================= */
  stageAac(H) {
    const sp = H.sp;
    if (sp.mode === 'cards') return this.stageCards(H);
    if (sp.mode === 'grid') return this.stageGrid(H);
    return this.stageHand(H);
  },
  stageCards(H) {
    const sp = H.sp;
    return `<div class="hnd-stage">
      <div class="hnd-cue">${esc(sp.cue || '')}</div>
      <div class="hnd-pcards">${sp.cards.map((c, i) => `<button class="hnd-pcard ${H.t.pick === i ? 'sel' : ''} ${H.t.shown && H.t.pick === i ? 'shown' : ''}" onclick="HANDS.pickCard(${i})"><span class="pc-e">${c.e}</span><span>${esc(c.t)}</span>${H.t.shown && H.t.pick === i ? '<b class="pc-ok">✓</b>' : ''}</button>`).join('')}</div>
      ${H.t.shown ? '' : `<button class="hnd-bigbtn" onclick="HANDS.showCard()" ${H.t.pick == null ? 'disabled' : ''}>${esc(sp.showLabel || '선생님께 보여 드리기')}</button>`}
    </div>`;
  },
  pickCard(i) {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'cards' || H.t.shown) return;
    const c = H.sp.cards[i]; if (!c) return;
    H.t.pick = i; H.t.pickOk = !!c.ok;
    Snd.tap();
    if (c.ok) {
      H.done[0] = true; H.tone = 'good';
      this.setMsg(H, 'ok', H.sp.pickedMsg || '좋아요! 이제 선생님께 보여 드려요.');
    } else {
      H.tone = '';
      this.setMsg(H, 'hint', '내 마음과 맞는 그림 카드인지 잘 보고 다시 골라요.');
    }
    this.render();
  },
  showCard() {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'cards' || H.t.pick == null) return;
    const c = H.sp.cards[H.t.pick]; if (!c) return;
    const LB = H.bd.lookBad || {};
    if (!c.ok) {
      Snd.err(); H.tone = 'bad';
      H.face = LB.face || '😕'; H.faceLabel = '갸우뚱'; H.line = '“어? 이 그림은 아닌 것 같은데…”';
      this.setMsg(H, 'err', c.fb || '다시 골라 봐요.');
      this.render();
      this.later(() => {
        if (this.H !== H || H.finished) return;
        H.tone = ''; H.face = H.bd.face || '🙂'; H.faceLabel = '지켜보는 중'; H.line = H.bd.status || '';
        this.render();
      }, 1600);
      return;
    }
    H.t.shown = true; H.done[1] = true; H.tone = 'good';
    Snd.ok(); Snd.love(); this.speak(c.t);
    this.addLog(H, 'me', '🖼️ ' + c.t);
    this.gain(H, 10);
    this.render();
    this.later(() => { if (this.H !== H || H.finished) return; this.finishFlow(H, '+15 ❤️'); }, 850);
  },
  stageGrid(H) {
    const sp = H.sp, w = H.t.words;
    return `<div class="hnd-stage">
      <div class="hnd-cue">${esc(sp.cue || '')}</div>
      <div class="aac">
        <div class="aac-bar">
          ${w.length ? w.map(x => `<span class="aac-chip">${esc(x)}</span>`).join('') : '<span class="aac-ph">낱말을 눌러 문장을 만들어요</span>'}
          ${w.length ? '<button class="aac-del" onclick="HANDS.delWord()" aria-label="지우기">⌫</button>' : ''}
          <button class="aac-saybtn" onclick="HANDS.sayTap()">▶ 말하기</button>
        </div>
        <div class="aac-grid">${sp.tiles.map((t, i) => `<button class="aac-tile" onclick="HANDS.tileTap(${i})"><span class="tl-e">${t.e}</span><span>${esc(t.w)}</span></button>`).join('')}</div>
      </div>
    </div>`;
  },
  gridValid(H) {
    const sp = H.sp, w = H.t.words;
    return w.length > 0 && w.indexOf(sp.must) >= 0 && w.every(x => (sp.okWords || []).indexOf(x) >= 0);
  },
  tileTap(i) {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'grid' || H.t.spoken) return;
    const t = H.sp.tiles[i]; if (!t) return;
    if (H.t.words.length >= 4) { this.setMsg(H, 'hint', '낱말은 4개까지 넣을 수 있어요. ⌫로 지우고 다시 골라요.'); this.render(); return; }
    H.t.words.push(t.w); Snd.tap(); this.speak(t.w);
    if (this.gridValid(H)) {
      if (!H.done[0]) { H.done[0] = true; H.tone = 'good'; }
      this.setMsg(H, 'ok', H.sp.okMsg || '‘도와주세요’가 들어간 문장이에요! ▶ 말하기를 눌러요.');
    } else if (H.t.words.length) {
      H.tone = '';
      this.setMsg(H, 'hint', '문장을 만들었어요. ‘도와주세요’가 들어갔는지 확인해요.');
    }
    this.render();
  },
  delWord() {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'grid' || H.t.spoken) return;
    H.t.words.pop(); Snd.tap();
    if (!this.gridValid(H)) { H.tone = ''; H.done[0] = !!H.done[0] && this.gridValid(H); }
    this.setMsg(H, 'hint', H.sp.cue || '');
    this.render();
  },
  sayTap() {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'grid' || H.t.spoken) return;
    const sp = H.sp, w = H.t.words, LB = H.bd.lookBad || {};
    if (!w.length) { this.setMsg(H, 'hint', sp.emptyMsg || '격자판에서 낱말을 먼저 눌러요.'); this.render(); return; }
    if (!this.gridValid(H)) {
      Snd.err(); H.tone = 'bad';
      H.face = '🤔'; H.faceLabel = '갸우뚱'; H.line = '“어? 무슨 뜻이지…”';
      this.setMsg(H, 'err', sp.wrongMsg || '지금은 ‘도와주세요’를 눌러 도움이 필요하다고 전해 보세요.');
      this.render();
      this.later(() => {
        if (this.H !== H || H.finished) return;
        H.tone = ''; H.face = H.bd.face || '🙂'; H.faceLabel = '지켜보는 중'; H.line = H.bd.status || '';
        this.render();
      }, 1600);
      return;
    }
    H.t.spoken = true; H.done[0] = true; H.done[1] = true; H.tone = 'good';
    Snd.ok(); Snd.love(); this.speak(w.join(', '));
    this.addLog(H, 'me', '🔊 ' + w.join(' '));
    this.gain(H, 10);
    this.render();
    this.later(() => { if (this.H !== H || H.finished) return; this.finishFlow(H, '+15 ❤️'); }, 850);
  },
  stageHand(H) {
    const sp = H.sp;
    if (H.t.sig == null) {
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.cue || '')}</div>
        <div class="hnd-signals">${sp.signals.map((sg, i) => `<button class="hnd-pcard hnd-sig" onclick="HANDS.sigTap(${i})"><span class="pc-e">${sg.e}</span><span>${esc(sg.t)}</span></button>`).join('')}</div>
      </div>`;
    }
    if (!H.finished) {
      return `<div class="hnd-stage">
        <div class="hnd-cue">${esc(sp.pointCue || '')}</div>
        <div class="hnd-shoe">
          <span class="sh-e" aria-hidden="true">👟</span>
          <button class="sh-spot sh-lace ${H.t.tryId === 'lace' ? 'try' : ''}" onclick="HANDS.spotTap('lace')" aria-label="신발 끈">신발 끈</button>
          <button class="sh-spot sh-toe ${H.t.tryId === 'toe' ? 'try' : ''}" onclick="HANDS.spotTap('toe')" aria-label="신발 앞코">앞코</button>
        </div>
      </div>`;
    }
    return `<div class="hnd-stage"><div class="hnd-found"><b>✓ 손 신호로 알렸어요</b><span>손을 크게 흔들고 풀린 신발 끈을 가리켰어요.</span></div></div>`;
  },
  sigTap(i) {
    const H = this.H; if (!H || H.finished || H.sp.mode !== 'hand' || H.t.sig != null) return;
    const sp = H.sp, sg = sp.signals[i]; if (!sg) return;
    if (!sg.ok) {
      Snd.err(); H.t.tryId = 'sig' + i; H.tone = 'bad';
      this.setMsg(H, 'err', sg.fb || '다른 손 신호를 골라요.');
      this.render();
      this.later(() => { if (this.H !== H || H.finished) return; H.t.tryId = null; H.tone = ''; this.render(); }, 1400);
      return;
    }
    H.t.sig = i; H.done[0] = true; H.tone = 'good';
    const LO = H.bd.lookOk || {};
    H.face = LO.face || '😊'; H.faceLabel = LO.label || '고개를 끄덕임'; H.line = LO.line || '';
    Snd.ok(); Snd.love(); this.speak('여기요!');
    this.setMsg(H, 'ok', '선생님이 이쪽을 봤어요! 이제 풀린 곳을 가리켜 보여요.');
    this.render(); this.pop(this.gain(H, 10), true);
  },

  /* ================= 유형 7 · fct (PBS·FCT — 기능 찾기 → 대체 말하기) ================= */
  stageFct(H) {
    const sp = H.sp, t = H.t;
    const slots = sp.slots || [];
    const allPicked = t.slotI >= slots.length;
    /* S304 — [전환] 3단계: ① 쉬기 카드 → ② 쉬운 것 먼저 4단계 → ③ 기능 질문 */
    if (sp.ebp) {
      const step = this.ebpStep(H), natural = this.ebpNature(H);
      const head = this.ebpHeadHtml(H, step, natural);
      if (step === 1) {
        return `<div class="hnd-stage fct ebp-stage ebp-s1 step-in">${head}<div class="hnd-cue"><b>먼저</b> 학습지가 너무 어려워 지쳤어요. ‘잠깐 쉬어요’ 카드를 선생님께 보여 드려요.</div>${this.ebpHtml(H, 'bc')}</div>`;
      }
      if (step === 2) {
        return `<div class="hnd-stage fct ebp-stage ebp-s2 step-in">${head}<div class="hnd-cue"><b>이어서</b> 2분 쉬고 왔어요! 쉬운 것부터 1→4 순서로 차근차근 해 봐요.</div>${this.ebpHtml(H, 'ts')}</div>`;
      }
      let h3 = `${head}<div class="hnd-cue">${esc(sp.cue || '')}</div>`;
      const body3 = this.fctBodyHtml(H);
      return `<div class="hnd-stage fct ebp-stage ebp-s3 step-in">${h3}${body3}</div>`;
    }
    return `<div class="hnd-stage fct"><div class="hnd-cue">${esc(sp.cue || '')}</div>${this.fctBodyHtml(H)}</div>`;
  },
  /* 기능 질문 단계(③) 본문 — 기존 fct 로직 그대로 */
  fctBodyHtml(H) {
    const sp = H.sp, t = H.t;
    const slots = sp.slots || [];
    const allPicked = t.slotI >= slots.length;
    let h = `<div class="fct-abc">${(sp.scene || []).map((c, i) => `<div class="fct-cut k-${c.k}"><span class="fct-tag">${esc(c.tag)}</span><em>${c.e}</em><p>${esc(c.t)}</p></div>${i < sp.scene.length - 1 ? '<i class="fct-ar" aria-hidden="true">→</i>' : ''}`).join('')}</div>`;

    /* ① 기능 고르기 */
    if (!t.func) {
      h += `<div class="fct-q"><span>1</span>${esc(sp.funcQ || '이 행동은 무엇을 바랐던 ‘신호’였을까요?')}</div>
        <div class="fct-funcs">${(sp.funcs || []).map(f => `<button class="fct-func ${t.funcWrong === f.id ? 'wrong' : ''}" onclick="HANDS.fctFunc('${f.id}')"><span class="ff-e">${f.e}</span><b>${esc(f.t)}</b></button>`).join('')}</div>`;
      return h;
    }

    /* ② 대체 말하기 3칸 조립 */
    const tray = slots.map((s, i) => {
      const pick = t.picks[i] != null ? s.chips[t.picks[i]] : null;
      return `<div class="fct-slot ${pick ? 'on' : ''} ${t.slotI === i ? 'now' : ''}"><i>${esc(s.label)}</i><b>${pick ? esc(pick.t) : '고르는 칸'}</b></div>`;
    }).join('<span class="fct-plus">+</span>');
    const card = sp.card ? `<div class="fct-card ${allPicked ? 'on' : ''}"><span>${sp.card.e}</span><b>${esc(sp.card.t)}</b><small>${esc(sp.card.sub)}</small></div>` : '';

    if (!allPicked) {
      const sl = slots[t.slotI];
      h += `<div class="fct-tray">${tray}</div>${card}
        <div class="fct-q"><span>2</span>[${esc(sl.label)}] 칸에 알맞은 말을 골라요 <em>${t.slotI + 1}/${slots.length}</em></div>
        <div class="fct-chips">${sl.chips.map((c, i) => `<button class="hnd-bub fct-chip ${t.chipWrong === i ? 'wrong' : ''}" onclick="HANDS.fctChip(${i})"><span class="hnd-bub-ico">💬</span><span>${esc(c.t)}</span></button>`).join('')}</div>`;
      return h;
    }

    /* ③ 🔊 말로 전하기 */
    if (!t.said) {
      h += `<div class="fct-tray done">${tray}</div>${card}
        <div class="fct-sayline">“${esc(sp.say || '')}”</div>
        <button class="hnd-callbtn fct-saybtn" onclick="HANDS.fctSay()">🔊 말로 전하기</button>`;
      return h;
    }

    /* ④ 기능과 같은 결과를 주는 반응 */
    if (t.replyPick == null) {
      h += `<div class="fct-tray done">${tray}</div>
        <div class="fct-q"><span>3</span>선생님이 어떻게 반응하셨어요? ‘원하는 결과’를 주는 반응을 골라요</div>
        <div class="fct-replies">${(sp.replies || []).map((r, i) => `<button class="hnd-bub fct-reply ${t.replyWrong === i ? 'wrong' : ''}" onclick="HANDS.fctReply(${i})"><span class="hnd-bub-ico">${r.e || '💬'}</span><span>${esc(r.t)}</span></button>`).join('')}</div>`;
      return h;
    }
    return h;
  },
  fctFunc(id) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'fct' || H.t.func) return;
    const sp = H.sp, t = H.t;
    const f = (sp.funcs || []).find(x => x.id === id); if (!f) return;
    if (!f.ok) {
      Snd.err(); Snd.broken();
      t.funcWrong = id; t.tone = 'bad';
      this.setMsg(H, 'err', f.fb || '다시 살펴봐요.');
      this.render();
      this.later(() => { if (this.H !== H) return; t.funcWrong = null; if (!H.finished && !t.func) { t.tone = ''; this.render(); } }, 1500);
      return;
    }
    t.func = id; H.done[2] = true; t.tone = 'good';
    Snd.ok(); Snd.love();
    this.setMsg(H, 'ok', sp.funcOk || '기능을 찾았어요! 이제 대체 말하기를 만들어요.');
    this.render(); this.pop(this.gain(H, 10), true);
  },
  fctChip(i) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'fct') return;
    const sp = H.sp, t = H.t;
    if (!t.func || t.slotI >= (sp.slots || []).length) return;
    const sl = sp.slots[t.slotI]; const c = sl.chips[i]; if (!c) return;
    if (!c.ok) {
      Snd.err(); Snd.broken();
      t.chipWrong = i; t.tone = 'bad';
      this.setMsg(H, 'err', c.fb || '다시 골라요.');
      this.render();
      this.later(() => { if (this.H !== H) return; t.chipWrong = null; if (!H.finished && t.slotI < (sp.slots || []).length) { t.tone = ''; this.render(); } }, 1500);
      return;
    }
    t.picks.push(i); t.slotI++; t.tone = 'good';
    Snd.pop();
    if (t.slotI >= sp.slots.length) {
      H.done[3] = true;
      this.setMsg(H, 'ok', '3칸을 다 채웠어요! 이제 🔊 말로 전해요.');
    } else {
      this.setMsg(H, 'hint', '좋아요! 다음 칸에 알맞은 말을 골라요.');
    }
    this.render();
  },
  fctSay() {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'fct') return;
    const sp = H.sp, t = H.t;
    if (!t.func || t.slotI < (sp.slots || []).length || t.said) return;
    t.said = true; H.done[4] = true; t.tone = 'good';
    Snd.ok(); Snd.love();
    this.addLog(H, 'me', sp.say || '');
    this.speak(sp.say || '');
    this.setMsg(H, 'ok', '말로 전했어요! 이제 선생님의 반응 중 ‘원하는 결과’를 주는 반응을 골라요.');
    this.render(); this.pop(this.gain(H, 10), true);
  },
  fctReply(i) {
    const H = this.H; if (!H || H.finished || H.sp.type !== 'fct' || H.t.replyPick != null || !H.t.said) return;
    const sp = H.sp, t = H.t;
    const r = (sp.replies || [])[i]; if (!r) return;
    if (!r.ok) {
      Snd.err(); Snd.broken();
      t.replyWrong = i; t.tone = 'bad';
      this.setMsg(H, 'err', r.fb || '말은 했는데 원하는 게 안 왔어요. 기능과 같은 결과를 주는 반응을 골라요.');
      this.render();
      this.later(() => { if (this.H !== H) return; t.replyWrong = null; if (!H.finished && t.replyPick == null) { t.tone = ''; this.render(); } }, 1600);
      return;
    }
    t.replyPick = i; H.done[5] = true; t.tone = 'good';
    Snd.ok(); Snd.love();
    this.speak(r.t || '');
    this.gain(H, 10);
    this.later(() => { if (this.H === H && !H.finished) this.finishFlow(H, '+15 ❤️'); }, 250);
  },

  /* ================= 유형 7-보조 · NCAEP BrB 쉬기 카드 + TA·BMI 과제 단계 ================= */
  ebpNature(H) { const t = H.t; return !t.bc.done ? 1 : (!t.ts.done ? 2 : 3); },
  ebpStep(H) {
    const n = this.ebpNature(H);
    if (typeof H.t.ebpView === 'number') return Math.max(1, Math.min(n, H.t.ebpView));
    return n;
  },
  ebpHeadHtml(H, step, natural) {
    const labels = ['쉬기 카드', '쉬운 것 먼저', '기능 질문'];
    const dots = labels.map((lb, i) => `<span class="eb7-step ${i + 1 === step ? 'now' : (i + 1 < step ? 'done' : '')}"><i>${i + 1 < step ? '✓' : i + 1}</i>${lb}</span>`).join('<em>›</em>');
    const btns = [];
    if (step > 1) btns.push(`<button class="eb7-nav back" onclick="HANDS.ebpNav(-1)">← 이전 단계</button>`);
    if (step < natural) btns.push(`<button class="eb7-nav next" onclick="HANDS.ebpNav(1)">다음 단계 →</button>`);
    return `<div class="eb7-head"><div class="eb7-steps">${dots}</div>${btns.length ? `<div class="eb7-navs">${btns.join('')}</div>` : ''}</div>`;
  },
  ebpNav(dir) {
    const H = this.H; if (!H || H.finished || !H.sp.ebp) return;
    const n = this.ebpNature(H), cur = this.ebpStep(H);
    const nv = Math.max(1, Math.min(n, cur + (dir || 0)));
    if (nv === n) delete H.t.ebpView; else H.t.ebpView = nv;
    Snd.click(); this.render();
  },
  ebpHtml(H, which) {
    const sp = H.sp, t = H.t, eb = sp.ebp, bc = t.bc, ts = t.ts;
    const bcd = eb.breakcard, tsd = eb.tasksteps;
    const tsDone = ts.done, bcDone = bc.done;
    /* ① 잠깐 쉬어요 카드 */
    let bcH = '';
    if (bc.phase === 'idle') {
      bcH = `<div class="eb7-card bc idle" id="eb7Bc">
          <div class="eb7-cap"><span class="eb7-n">1</span><span class="eb7-tt">어려워서 힘들 때</span></div>
          <button class="bc-cardbtn" id="bcCardBtn" onclick="HANDS.bcTap()">
            <span class="bc-ic">${esc(bcd.e || '⏸️')}</span><span class="bc-tx"><b>${esc(bcd.t)}</b><small>${esc(bcd.sub)}</small></span>
          </button>
          <div class="eb7-hint">${esc(bcd.hint || '카드를 눌러 선생님께 보여 드려요. 쉬고 싶은 마음은 나쁜 게 아니에요.')}</div>
        </div>`;
    } else if (bc.phase === 'ask') {
      bcH = `<div class="eb7-card bc ask" id="eb7Bc">
          <div class="eb7-cap"><span class="eb7-n">1</span><span class="eb7-tt">잠깐 쉬어요 카드</span><small>한 번 더</small></div>
          <div class="bc-cardstatic"><span class="bc-ic">${esc(bcd.e || '⏸️')}</span><span class="bc-tx"><b>${esc(bcd.t)}</b><small>${esc(bcd.sub)}</small></span></div>
          <button class="eb7-main" id="bcAskBtn" onclick="HANDS.bcAsk()">🙋 ${esc(bcd.askText || '선생님께 보여 드려요')}</button>
          <div class="eb7-hint">카드를 들었어요. 이제 선생님께 보여 드려요.</div>
        </div>`;
    } else if (bc.phase === 'timer') {
      bcH = `<div class="eb7-card bc timer" id="eb7Bc">
          <div class="bc-yes"><span>👍</span><b>${esc(bcd.yesText || '그래, 2분 쉬었다가 다시 하자.')}</b></div>
          <div class="bc-clock"><b id="bcClock">${esc(this.fmtBc(bc.sec))}</b><span>2분 쉬는 중… 조용히 쉬어도 돼요</span></div>
          <button class="eb7-main ghost" id="bcQuickBtn" onclick="HANDS.bcQuick()">▶ 2분 다 쉬었어요 (빨리 보기)</button>
        </div>`;
    } else if (bc.phase === 'return') {
      bcH = `<div class="eb7-card bc ret" id="eb7Bc">
          <div class="bc-clock done"><b id="bcClock">00:00</b><span>⏰ 2분 다 쉬었어요!</span></div>
          <button class="eb7-main" id="bcReturnBtn" onclick="HANDS.bcReturn()">▶ ${esc(bcd.returnText || '다시 할게요')}</button>
        </div>`;
    } else {
      bcH = `<div class="eb7-card bc done" id="eb7Bc"><div class="bc-done">✓ ${esc(bcd.praise || '쉬기 카드를 들었어요. 그래서 2분 쉬고 다시 할 수 있었어요.')}</div></div>`;
    }
    /* ② 쉬운 것 먼저! 과제 단계 */
    const steps = tsd.steps || [], n = steps.length;
    const need = ts.picked.length;
    const chips = ts.order.map(i => {
      const s = steps[i]; const done = ts.picked.indexOf(i) >= 0;
      return `<button class="ts-chip ${done ? 'done' : ''} ${ts.wrong === i ? 'wrong' : ''}" data-step="${i}" onclick="HANDS.tsPick(${i})" ${done ? 'disabled' : ''}>
          <i class="ts-mark">${done ? '✓' : ''}</i><em>${esc(s.e || '•')}</em><span>${esc(s.t)}</span>
        </button>`;
    }).join('');
    const tsMsg = ts.msg ? esc(ts.msg) : (ts.done ? '4단계를 다 해냈어요! 이제 아래에서 행동의 기능을 찾아봐요.' : `쉬운 것부터 1→${n} 순서로 눌러요. 1번은 제일 쉬운 것!`);
    const tsH = `<div class="eb7-card ts ${tsDone ? 'done' : ''}" id="eb7Ts">
        <div class="eb7-cap"><span class="eb7-n">2</span><span class="eb7-tt">${esc(tsd.title || '쉬운 것 먼저!')}</span><small>${tsDone ? n + '/' + n + ' ✓' : need + '/' + n}</small></div>
        <div class="ts-chips">${chips}</div>
        <div class="ts-msg ${ts.done ? 'ok' : ''}">${tsMsg}</div>
      </div>`;
    if (which === 'bc') return bcH;
    if (which === 'ts') return tsH;
    return `${bcH}${tsH}`;
  },
  fmtBc(sec) { sec = Math.max(0, Math.floor(sec || 0)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); },
  ebpToggle() {
    const H = this.H; if (!H || !H.t || !H.t.bc) return;
    Snd.click(); H.t.collapsed = !H.t.collapsed; this.render();
  },
  bcTap() {
    const H = this.H; if (!H || H.finished || !H.t.bc || H.t.bc.phase !== 'idle') return;
    Snd.pop(); H.t.bc.phase = 'ask';
    this.setMsg(H, 'hint', '카드를 들었어요. 선생님께 보여 드려요.');
    this.render();
  },
  bcAsk() {
    const H = this.H; if (!H || H.finished || !H.t.bc || H.t.bc.phase !== 'ask') return;
    const bc = H.t.bc, bcd = H.sp.ebp.breakcard;
    Snd.ok(); Snd.love();
    bc.phase = 'timer'; bc.sec = bcd.limitSec || 120;
    this.setMsg(H, 'ok', '선생님이 엄지척! “그래, 2분 쉬었다가 다시 하자.”');
    this.render();
    this.every(() => this.bcTick(H), 1000);
  },
  bcTick(H) {
    if (this.H !== H || H.finished) return;
    const bc = H.t.bc; if (!bc || bc.phase !== 'timer') return;
    bc.sec = Math.max(0, bc.sec - 1);
    const el = document.getElementById('bcClock'); if (el) el.textContent = this.fmtBc(bc.sec);
    if (bc.sec <= 0) {
      this.clearInts(); bc.phase = 'return';
      Snd.ping();
      this.setMsg(H, 'hint', '2분 다 쉬었어요. 이제 다시 할게요를 눌러요.');
      this.render();
    }
  },
  bcQuick() {
    const H = this.H; if (!H || H.finished || !H.t.bc || H.t.bc.phase !== 'timer') return;
    this.clearInts(); H.t.bc.sec = 0; H.t.bc.phase = 'return';
    Snd.ping();
    this.setMsg(H, 'hint', '2분 다 쉬었어요. 이제 다시 할게요를 눌러요.');
    this.render();
  },
  bcReturn() {
    const H = this.H; if (!H || H.finished || !H.t.bc || H.t.bc.phase !== 'return') return;
    const bc = H.t.bc;
    bc.phase = 'done'; bc.done = true; H.done[0] = true; H.tone = 'good'; delete H.t.ebpView;
    Snd.ok(); Snd.love();
    this.setMsg(H, 'ok', '잘 쉬었어요. 다시 왔어요! 이제 쉬운 것부터 해 봐요.');
    this.render(); this.pop(this.gain(H, 10), true);
    if (H.t.ts.done) { H.t.collapsed = true; this.render(); }
  },
  tsPick(i) {
    const H = this.H; if (!H || H.finished || !H.t.ts || H.t.ts.done) return;
    const ts = H.t.ts, steps = H.sp.ebp.tasksteps.steps || [];
    if (ts.picked.indexOf(i) >= 0) return;
    const need = ts.picked.length;
    if (i !== need) {
      Snd.err(); Snd.broken();
      ts.wrong = i;
      ts.msg = `지금은 ${steps[need].e || ''} ‘${steps[need].t}’ 차례예요. 먼저 할 것을 눌러요.`;
      this.setMsg(H, 'err', ts.msg);
      this.render();
      this.later(() => { if (this.H !== H || ts.done) return; ts.wrong = null; this.render(); }, 1400);
      return;
    }
    ts.picked.push(i); ts.wrong = null;
    const s = steps[i];
    ts.msg = s.praise || '';
    Snd.ok();
    if (ts.picked.length >= steps.length) {
      ts.done = true; H.done[1] = true; H.tone = 'good'; delete H.t.ebpView;
      ts.msg = '4단계를 다 해냈어요! 이제 기능 질문으로 넘어가요.';
      Snd.love(); this.pop(this.gain(H, 10), true);
      this.setMsg(H, 'ok', s.praise ? s.praise : '쉬운 것부터 차례로 해냈어요!');
      H.t.collapsed = H.t.bc.done;
      this.render();
      return;
    }
    this.setMsg(H, 'ok', s.praise || '좋아요! 다음 단계를 눌러요.');
    this.render();
  },

  /* ---------- 공용 helpers ---------- */
  say(H, line, face, label, tone) {
    if (line != null) H.line = line;
    if (face) H.face = face;
    if (label) H.faceLabel = label;
    if (tone != null) H.tone = tone;
  },
  setMsg(H, kind, text) { H.msg = text ? { kind: kind, text: text } : null; },
  addLog(H, who, text) { H.log.push({ who: who, text: text }); },
  gain(H, n) {
    H.heart = Math.max(0, Math.min(100, H.heart + n));
    return '+' + n + ' ❤️';
  },
  pop(text, good) {
    const layer = document.getElementById('hndPop'); if (!layer) return;
    const d = document.createElement('div');
    d.className = 'pop ' + (good ? 'good' : 'bad');
    d.textContent = text;
    layer.appendChild(d);
    setTimeout(() => { try { d.remove(); } catch (e) { /* ignore */ } }, 1350);
  },
  speak(text) {
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        const u = new window.SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'ko-KR'; u.rate = 0.92;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  },
  finishFlow(H, popText) {
    if (!H || H.finished) return;
    H.finished = true; H.tone = 'good';
    if (H.sp.type === 'timing' && H.t.running) { H.t.running = false; this.clearInts(); }
    if (H.sp.type === 'fct') this.clearInts();
    H.heart = Math.max(0, Math.min(100, H.heart + 5));
    this.say(H, H.bd.reply || '', '🥳', '환하게 웃음', 'good');
    H.msg = { kind: 'ok', text: H.sp.doneMsg || H.bd.doneMsg || '잘했어요!' };
    Snd.fanfare(); Snd.love();
    this.render();
    this.pop(popText || '🎉 완성!', true);
    if (H.cb && H.cb.refresh) { try { H.cb.refresh(); } catch (e) { /* ignore */ } }
    if (H.cb && H.cb.onDone) { try { H.cb.onDone(); } catch (e) { /* ignore */ } }
  },
};
window.HANDS = HANDS;
