/* ============================================================
   SIT — 상황 연습: 왼쪽 3D 얼굴 + 짧은 말풍선 + 보기 4개
   1단계 정답 → 2단계: 오른쪽이 그 행동을 직접 해 보는 조작 화면(XP)으로 바뀐다.
   · S01~S18 각 문제마다 몸 그림·예약 앱·전화기·인식대·문진표·수납기·E-Gen·119 등
   ============================================================ */
'use strict';

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  A: null, timers: [], stage: null,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; if (window.XP && XP.clearTimers) XP.clearTimers(); },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    if (window.XP && XP.clear) XP.clear();
    this.A = { x: XP.initState(s.id), done: false };
    this.render();
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L05.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-chips"><span class="chip em">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span>${s.relay ? '<span class="chip green">🔗 이어서</span>' : ''}</div>
            <div class="q-text">${esc(s.q)}</div>
            <div class="q-say">
              <div class="qs-pw">
                <img class="qs-pic" src="img/p-${s.who.pic}.jpg" alt="${esc(s.who.name)} 3D 얼굴">
                <span class="qs-smile" aria-hidden="true">😊</span>
              </div>
              <div class="qs-bub"><b>${esc(s.who.name)}${s.who.role ? ` <em>${esc(s.who.role)}</em>` : ''}</b><span>“${esc(s.say)}”</span></div>
            </div>
          </div>
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
          ${s.tip ? `<details class="teacher-tip"><summary>👩‍🏫 교사용 지도 팁</summary><p>${esc(s.tip)}${s.tipSrc ? `<small>${esc(s.tipSrc)}</small>` : ''}</p></details>` : ''}
        </section>
        <section class="sv-dock">
          <div class="sv-board" id="svBoard"></div>
          <div class="sv-note" id="svNote">🖱️ 오른쪽 화면은 1단계 정답을 고르면 열려요</div>
        </section>
      </main>
    </div>`;
    this.renderLeft();
    this.renderBoard();
    this.setFb({ kind: 'hint', text: '상황을 읽고, 알맞은 대처를 골라요. 정답을 고르면 오른쪽에서 직접 해볼 수 있어요!' });
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">오른쪽은 정답을 고르면 열려요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>직접 해 보세요</b>${this.finished ? '<span class="sb-d">✓ 완료</span>' : ''}`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = XP.checklist();
    const now = items.findIndex(x => !x.done);
    const doneN = items.filter(x => x.done).length;
    return `<div class="s2-card">
      <div class="s2-prog"><b>할 일</b><span>${doneN}/${items.length}${this.finished ? ' · 완료 ✓' : ''}</span></div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">💡 ${esc(this.sit.ok)}</div>
    </div>`;
  },

  /* ================= right column: direct experience (XP) ================= */
  renderBoard() {
    const el = document.getElementById('svBoard');
    if (!el) return;
    const s = this.sit;
    if (this.step === 1) {
      el.innerHTML = XP.lockHtml(s);
      this.setNote('🖱️ 오른쪽 화면은 1단계 정답을 고르면 열려요');
      return;
    }
    if (!XP.H || XP.H.st !== this.A.x) this.mountXp();
    el.innerHTML = XP.html();
    const d = XP.def();
    if (d && d.note) this.setNote(d.note);
  },
  setNote(t) { const n = document.getElementById('svNote'); if (n && t) n.textContent = t; },
  mountXp() {
    const s = this.sit;
    XP.mount(s.id, this.A.x, {
      msg: (kind, text, shake) => {
        this.setFb({ kind: kind === 'hint' ? 'hint' : kind, text: text, sub: shake ? '다시 살펴보고 골라요!' : '' });
        if (shake) this.shakeBoard();
      },
      refresh: () => { this.boardRefresh(); },
      done: (text) => this.complete(text),
    });
  },
  boardRefresh() {
    const el = document.getElementById('svBoard');
    if (el) el.innerHTML = XP.html();
    this.renderLeft();
    const pw = document.querySelector('.qs-pw');
    if (pw) pw.classList.toggle('happy', this.finished);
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
      this.mountXp();
      this.renderLeft();
      this.renderBoard();
      const pw = document.querySelector('.qs-pw'); if (pw) pw.classList.add('picked');
      this.setFb({ kind: 'ok', text: '정답이에요!', sub: s.ok });
      if (window.innerWidth <= 860) this.later(() => { const b = document.getElementById('svBoard'); if (b) { try { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* */ } } }, 90);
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
    const wasDone = !!L05.done[s.id];
    L05.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: text || s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L05.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L05.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },

  setFb(fb) {
    const slot = document.getElementById('fbSlot');
    if (!slot) return;
    slot.innerHTML = `<div class="fb ${fb.kind}" id="fbBar">
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt">${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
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
      L05.go('stage', g.no);
    }
  },
};
