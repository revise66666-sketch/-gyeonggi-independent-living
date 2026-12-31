/* ============================================================
   SIT — 상황 연습 (1단계 토스형 보기 4개 → 2단계 ‘직접 해 보기’ 체험)
   · 1단계에서 정답을 고르면, 오른쪽 화면이 그 대처를 직접 해 보는 체험으로 이어져요.
   · 체험 유형(6가지): 눈 맞추기·말풍선 / 상태 게이지 타이밍 / 가리키기 /
     “잠깐만요, 다시 보여주세요”·돋보기 / 감사 카드·스티커·음성 / 그림 카드·AAC·손 신호
     → js/hands.js, js/hands-data.js
   · 오선택 시 3D 얼굴 포트레이트 표정 급변 + 수습 롤플레이 분기
   ============================================================ */
'use strict';

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  stage: null, repair: false, repairBad: 0, fb: null, _timers: [],
  A: null,

  clearTimers() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    if (typeof HANDS !== 'undefined' && HANDS.stop) HANDS.stop();
    if (typeof BOARD !== 'undefined' && BOARD.clearT) BOARD.clearT();
  },
  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    this.repair = false; this.repairBad = 0;
    this.A = {
      face: s.bd.face || '🙂', faceLabel: '지켜보는 중', faceLine: s.bd.status || '', tone: '',
    };
    this.fb = { kind: 'hint', text: '오른쪽 화면의 상대를 살펴보고, 왼쪽 카드에서 알맞은 대처를 골라요.' };
    this.render();
  },

  /* ================= full layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L07.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-chips"><span class="chip blue">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip green">${esc(s.goal)}</span>${s.relay ? '<span class="chip amber">🔗 이어서</span>' : ''}</div>
            <div class="q-text">${esc(s.q)}</div>
          </div>
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
          ${s.tip ? `<details class="teacher-tip"><summary>👩‍🏫 교사용 지도 팁</summary><p>${esc(s.tip)}${s.tipSrc ? `<small>${esc(s.tipSrc)}</small>` : ''}</p></details>` : ''}
        </section>
        <section class="sv-board" id="svBoard"><div id="svBoardHost"></div></section>
      </main>
    </div>`;
    window.scrollTo(0, 0);
    this.renderLeft();
    this.renderBoardHost();
    this.setFb(this.fb);
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">정답을 맞히면 오른쪽에서 직접 해 봐요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>오른쪽에서 직접 해 보세요</b>`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    const locked = this.repair || this.step !== 1;
    return `<button class="opt ${locked ? 'locked' : ''}" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = (window.HANDS && HANDS.tasks()) || [];
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-h"><span class="s2-ar">👉</span> 직접 해 보는 순서</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : (i + 1)}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc((window.HANDS && HANDS.tip()) || '오른쪽에서 차례대로 해 보세요.')}</div>
    </div>`;
  },
  refreshChecklist() {
    if (this.step !== 2) return;
    const card = document.querySelector('.s2-card');
    if (card) card.outerHTML = this.step2Html();
  },

  /* ================= right column: hands-on host ================= */
  renderBoardHost() {
    const host = document.getElementById('svBoardHost'); if (!host) return;
    const s = this.sit, A = this.A;
    if (this.step === 1) {
      const hp = (window.HANDS && HANDS.preview(s)) || { tasks: [] };
      const thread = hp.tasks.map((t, i) => `<div class="db-prev-row"><span class="db-prev-tag">${i + 1}</span><span class="db-prev-bub">${esc(t)}</span></div>${i < hp.tasks.length - 1 ? '<div class="db-prev-ar">↓</div>' : ''}`).join('');
      host.innerHTML = `<div class="dboard preview" id="svBoardCard">
        <div class="db-head">
          <span class="db-title">🙏 직접 해 보기</span>
          <span class="db-prog"><i class="bp">1단계 정답 후 열림</i></span>
        </div>
        <div class="db-body">
          <section class="bsec db-sec-look">
            <div class="bsec-h"><span class="ico">👀</span>상대 표정 살펴보기 <span class="cnt">1단계 정답 후 열림</span></div>
            <div class="react-card ${A.tone === 'bad' ? 'bad' : (A.tone === 'good' ? 'good' : '')}" id="reactCard">
              <div class="react-pt-wrap"><img src="${esc(s.bd.pt)}" alt="${esc(s.bd.who)} 3D 얼굴" class="react-pt"><span class="react-face-emoji">${esc(A.face)}</span></div>
              <div class="react-meta">
                <div class="rm-top"><span class="rm-who">${esc(s.bd.who)} · ${esc(s.bd.role || '')}</span><span class="rm-label">${esc(A.faceLabel)}</span></div>
                <div class="rm-line">${esc(A.faceLine)}</div>
              </div>
            </div>
          </section>
          <section class="bsec db-sec-talk">
            <div class="bsec-h"><span class="ico">👆</span>직접 해 보는 순서 <span class="cnt">${hp.tasks.length}가지</span></div>
            <div class="db-steps-prev">${thread}</div>
            <div class="db-lockbox"><b>🔒 1단계 정답을 맞히면 열려요</b><span>왼쪽에서 알맞은 대처를 고르면, 고른 대로 오른쪽에서 직접 해 볼 수 있어요!</span></div>
          </section>
        </div>
      </div>`;
      return;
    }
    HANDS.mount(s, {
      refresh: () => { this.refreshChecklist(); },
      onDone: () => { this.complete(); },
    }, 'svBoardHost');
    this.refreshChecklist();
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1 || this.repair) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      this.A.face = s.bd.face || '🙂'; this.A.faceLabel = '지켜보는 중'; this.A.faceLine = s.bd.status || ''; this.A.tone = '';
      if (el) el.classList.add('correct');
      this.renderLeft(); this.renderBoardHost();
      this.setFb({ kind: 'ok', text: '정답이에요! 이제 오른쪽에서 직접 해 보세요.', sub: s.ok });
      const bd = document.getElementById('svBoard');
      if (bd && window.innerWidth <= 860) this.later(() => { try { bd.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 80);
    } else {
      this.wrongCount++; this.repair = true; this.repairBad = 0;
      Snd.err(); Snd.broken();
      const b = s.bad || { face: '😞', label: '서운함', line: '…그렇게 말하니까 마음이 상해.' };
      this.A.face = b.face; this.A.faceLabel = b.label; this.A.faceLine = b.line; this.A.tone = 'bad';
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.renderLeft(); this.renderBoardHost();
      this.showRepair(o);
    }
  },
  showRepair(o) {
    const s = this.sit, rp = s.repair || {};
    const note = this.repairBad > 0 ? `<div class="rp-note" style="color:#B45309;font-size:12px;font-weight:800;margin-top:4px">아직 상대가 더 난처해해요. 진심이 담긴 수습 문장을 다시 골라요.</div>` : '';
    this.setFbHtml(`<div class="fb err repair" id="fbBar">
      <span class="fb-ico">💔</span>
      <div class="repair-box">
        <div class="fb-txt">방금 그 말 때문에 상대방 표정이 굳었어요! 지금 수습해 볼까요?<small>${esc(o.fb || s.retry || '')}</small>${note}</div>
        <div class="repair-acts">
          <button class="repair-btn" onclick="SIT.repairPick(true)">🙏 ${esc(rp.good || '죄송해요, 제가 너무 성급하게 말했어요. 다시 말씀드려도 될까요?')}</button>
          <button class="repair-btn" onclick="SIT.repairPick(false)">✕ ${esc(rp.bad || '별거 아니잖아요. 왜 그러세요?')}</button>
        </div>
      </div>
    </div>`);
  },
  repairPick(good) {
    if (!this.repair) return;
    const s = this.sit, A = this.A;
    if (good) {
      Snd.ok();
      this.repair = false;
      A.face = '😌'; A.faceLabel = '표정이 조금 풀림'; A.faceLine = '“아… 네, 이제 알겠어요. 다시 말씀해 보세요.”'; A.tone = 'good';
      this.renderLeft(); this.renderBoardHost();
      this.setFb({ kind: 'hint', text: '좋아요, 분위기가 조금 풀렸어요! 이제 알맞은 대처를 다시 골라요.', sub: s.retry || '' });
      Snd.ping();
    } else {
      this.repairBad++; this.wrongCount++;
      Snd.broken();
      A.face = '😒'; A.faceLabel = '더 굳은 표정'; A.faceLine = '“수습하려는 말이 오히려 더 불편하게 들려요…”'; A.tone = 'bad';
      this.renderBoardHost();
      this.showRepair({ fb: s.retry });
    }
  },

  /* ================= finish ================= */
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    this.A.tone = 'good';
    const wasDone = !!L07.done[s.id];
    L07.markDone(s.id);
    Snd.fanfare();
    this.refreshChecklist();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L07.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L07.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },
  setFb(fb) {
    const slot = document.getElementById('fbSlot'); if (!slot) return;
    slot.innerHTML = `<div class="fb ${fb.kind}" id="fbBar">
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt">${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
      ${fb.next ? `<button class="btn" id="nextBtn" onclick="SIT.next()">${this.nextLabel()}</button>` : ''}
    </div>`;
    requestAnimationFrame(() => { const b = document.getElementById('fbBar'); if (b) b.classList.add('show'); });
  },
  setFbHtml(html) {
    const slot = document.getElementById('fbSlot'); if (!slot) return;
    slot.innerHTML = html;
    requestAnimationFrame(() => { const b = document.getElementById('fbBar'); if (b) b.classList.add('show'); });
  },
  nextLabel() {
    const s = this.sit, g = this.stage, pos = g.ids.indexOf(s.id);
    if (pos < g.ids.length - 1) return '다음 →';
    return '스테이지 나가기';
  },
  next() {
    if (!this.finished) return;
    Snd.click();
    const s = this.sit, g = this.stage, pos = g.ids.indexOf(s.id);
    if (pos < g.ids.length - 1) {
      const nidx = D.sits.findIndex(x => x.id === g.ids[pos + 1]);
      this.open(nidx);
    } else {
      L07.go('stage', g.no);
    }
  },
};
