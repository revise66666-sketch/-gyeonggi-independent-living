/* ============================================================
   SIT — 상황 연습: 왼쪽 3D 얼굴 + 짧은 말풍선 + 보기 4개
   1단계 정답 → 2단계: 오른쪽이 그 행동을 직접 해 보는 조작 화면(XP)으로 바뀐다.
   · S01~S18 각 문제마다 몸 그림·예약 앱·전화기·인식대·문진표·수납기·E-Gen·119 등
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "S01": { src: "img/sit-S01.jpg", alt: "목을 잡고 아파하는 지우 (교실)" },
  "S02": { src: "img/sit-S02.jpg", alt: "체육관에서 부은 발목을 잡고 우는 민수" },
  "S03": { src: "img/sit-S03.jpg", alt: "팔에 붉은 두드러기가 올라온 서연" },
  "S03B": { src: "img/sit-S03B.jpg", alt: "주사실 문 앞에서 굳어 선 아이와 간호사" },
  "S04": { src: "img/sit-S04.jpg", alt: "저녁 책상에서 예약 앱을 누르는 민수" },
  "S05": { src: "img/sit-S05.jpg", alt: "메모지 앞에서 전화로 예약하는 민수" },
  "S06": { src: "img/sit-S06.jpg", alt: "소파에서 확정 문자를 확인하는 서연" },
  "S07": { src: "img/sit-S07.jpg", alt: "접수 창구에서 신분증을 내미는 민수" },
  "S08": { src: "img/sit-S08.jpg", alt: "접수 창구에서 머리를 긁적이며 묻는 민수" },
  "S09": { src: "img/sit-S09.jpg", alt: "빈 지갑을 열어 보이는 민수와 접수 직원" },
  "S10": { src: "img/sit-S10.jpg", alt: "문진표와 펜을 건네는 간호사와 학생" },
  "S10B": { src: "img/sit-S10B.jpg", alt: "대기실에서 초조하게 기다리는 민수" },
  "S11": { src: "img/sit-S11.jpg", alt: "알레르기를 묻는 의사와 생각에 잠긴 민수" },
  "S12": { src: "img/sit-S12.jpg", alt: "진료실에서 목을 가리키며 증상을 말하는 민수" },
  "S13": { src: "img/sit-S13.jpg", alt: "수납 창구에서 처방전·영수증을 받는 민수" },
  "S14": { src: "img/sit-S14.jpg", alt: "무인 수납기 화면을 누르는 민수" },
  "S15": { src: "img/sit-S15.jpg", alt: "창구에서 진단서·영수증 서류를 요청하는 민수" },
  "S16": { src: "img/sit-S16.jpg", alt: "밤 11시, 열이 나 침대에 누운 서연" },
  "S17": { src: "img/sit-S17.jpg", alt: "밤에 휴대폰으로 E-Gen 지도를 보는 민수" },
  "S18": { src: "img/sit-S18.jpg", alt: "쓰러진 사람 옆에서 119에 전화하는 민수" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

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
            <div class="q-main">
              <div class="q-info">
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
              <figure class="q-scene">${sitSceneHtml(s)}</figure>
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
    this.paintBoard(el);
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
  paintBoard(el) {
    el.innerHTML = XP.html();
    if (window.XP && XP.afterRender) XP.afterRender();
  },
  boardRefresh() {
    const el = document.getElementById('svBoard');
    if (el) this.paintBoard(el);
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
