/* ============================================================
   SITUATION PLAYER — 왼쪽: 질문·보기 4개(위치 고정)
   정답 → 2단계: 오른쪽에서 '직접 해 보기' 체험(HANDS)!
   ============================================================ */
'use strict';

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  A: null, timers: [], stage: null,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    this.A = { st: HANDS.initState(s.act), done: false };
    this.render();
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    HANDS.clear();
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L06.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-top">
              <div class="q-face"><img class="q-face-img" src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span class="q-face-em">${s.em || '🙂'}</span></div>
              <div class="q-bubble"><b class="q-who">${esc(s.name || '친구')}</b><span class="q-say">${esc(s.say || '')}</span></div>
            </div>
            <div class="q-chips"><span class="chip em">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span>${s.relay ? '<span class="chip green">🔗 이어서</span>' : ''}</div>
            <div class="q-text">${esc(s.q)}</div>
          </div>
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
        </section>
        <section class="sv-dock">
          <div class="sv-board" id="svBoard"></div>
          <div class="sv-note" id="svNote">👆 오른쪽에서 직접 눌러(끌어서) 해 봐요</div>
        </section>
      </main>
    </div>`;
    this.renderLeft();
    this.renderBoard();
    this.setFb({ kind: 'hint', text: '상황을 읽고, 알맞은 대처를 골라요. 정답을 고르면 이어서 직접 해 볼 수 있어요!' });
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">정답을 고르면 이어져요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>직접 해 보기</b>${this.finished ? '<span class="sb-d">✓ 완료</span>' : ''}`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = HANDS.checklist(this.sit.act, this.A.st);
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-guide"><b>이렇게 해요</b><span>${esc(this.sit.act.hint || '')}</span></div>
      <div class="s2-tip">💡 ${esc(this.sit.ok)}</div>
    </div>`;
  },

  /* ================= right column: hands-on ================= */
  renderBoard() {
    const el = document.getElementById('svBoard');
    if (!el) return;
    const s = this.sit, a = s.act;
    if (this.step === 1) {
      el.innerHTML = HANDS.lockHtml(a);
      return;
    }
    if (!HANDS.H || HANDS.H.act !== a) this.mountHands();
    el.innerHTML = HANDS.html();
    HANDS.afterRender();
  },
  mountHands() {
    HANDS.mount(this.sit.act, this.A.st, {
      msg: (kind, text, shake) => {
        this.setFb({ kind: kind === 'hint' ? 'hint' : kind, text: text, sub: shake ? '다시 살펴보고 골라요!' : '' });
        if (shake) this.shakeBoard();
      },
      refresh: () => {
        const el = document.getElementById('svBoard');
        if (el) el.innerHTML = HANDS.html();
        HANDS.afterRender();
        this.renderLeft();
      },
      done: (text) => this.complete(text),
    });
  },
  boardRefresh() {
    const el = document.getElementById('svBoard');
    if (el) el.innerHTML = HANDS.html();
    HANDS.afterRender();
    this.renderLeft();
  },
  shakeBoard() { const b = document.getElementById('svBoard'); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1 || this.finished) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      if (el) el.classList.add('correct');
      document.querySelectorAll('.opt').forEach((b, k) => { if (k !== i) b.classList.add('dim'); });
      this.mountHands();
      this.renderLeft();
      this.renderBoard();
      this.setFb({ kind: 'ok', text: '정답이에요! 이제 직접 해 봐요.', sub: s.ok });
      if (window.innerWidth <= 860) this.later(() => { const b = document.getElementById('svBoard'); if (b) { try { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* */ } } }, 80);
    } else {
      this.wrongCount++; Snd.err();
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.setFb({ kind: 'err', text: o.fb || '다시 생각해 봐요.', sub: '다시 골라 보세요!' });
      this.shakeBoard();
    }
  },

  /* ================= finish ================= */
  complete(text) {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true; this.A.done = true;
    this.boardRefresh();
    const wasDone = !!L06.done[s.id];
    L06.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: text || s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L06.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L06.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },

  setFb(fb) {
    const slot = document.getElementById('fbSlot');
    if (!slot) return;
    const s = this.sit || {};
    const em = fb.kind === 'ok' ? '😊' : fb.kind === 'err' ? '😟' : '🙂';
    const pic = s.pic || 'boy', nm = s.name || '친구';
    slot.innerHTML = `<div class="fb ${fb.kind}" id="fbBar">
      <span class="fb-face"><img class="fb-face-img" src="${faceSrc(pic)}" alt="${esc(nm)} 3D 얼굴"><span class="fb-em">${em}</span></span>
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt"><b class="fb-who">${esc(nm)}</b> ${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
      ${fb.next ? `<button class="btn" id="nextBtn" onclick="SIT.next()">${this.nextLabel()}</button>` : ''}
    </div>`;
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
      SIT.open(nidx);
    } else {
      L06.go('stage', g.no);
    }
  },
};
