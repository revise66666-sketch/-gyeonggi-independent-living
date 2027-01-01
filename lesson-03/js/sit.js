/* ============================================================
   SIT — 상황 연습
   1단계: 알맞은 선택 고르기 (질문·말풍선형 보기 4개)
   2단계: 고르자마자(큰 배너 없이) 오른쪽이 직접 조작 체험으로 슥 전환
          XP 6종: time · priority · cond · aac · flip · plan (js/exp.js)
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 */
const SIT_SCENE = {
  "S01": { src: "img/sit-S01.jpg", alt: "도서관 책을 들고 시계를 올려다보는 서연" },
  "S02": { src: "img/f01-done.jpg", alt: "집에서 저녁을 먹고 가방을 싸는 장면" },
  "S03": { src: "img/sit-S03.jpg", alt: "동아리실에서 시계를 보며 준비하는 도윤" },
  "S04": { src: "img/st2.jpg", alt: "숙제와 게임 사이에서 고민하는 책상" },
  "S05": { src: "img/f02-tablet.jpg", alt: "태블릿으로 발표 자료를 보여 주는 장면" },
  "S06": { src: "img/sit-S06.jpg", alt: "토요일 아침, 할 일 체크판과 시계를 보는 도윤" },
  "S07": { src: "img/sit-S07.jpg", alt: "비 오는 날 문가에서 후드티와 우비를 두고 고민하는 서연" },
  "S08": { src: "img/sit-S08.jpg", alt: "매운 떡볶이와 김밥·우동 사이에서 고민하는 도윤" },
  "S09": { src: "img/sit-S09.jpg", alt: "놀이공원·과학관 그림을 들고 묻는 선생님과 도윤" },
  "S10": { src: "img/sit-S10.jpg", alt: "목이 아파 메모지를 들고 선생님께 알리는 지훈" },
  "S11": { src: "img/sit-S11.jpg", alt: "시끄러운 복도에서 귀를 기울이는 친구와 도윤" },
  "S12": { src: "img/sit-S12.jpg", alt: "도서관에서 메모지로 조용히 알리는 서연" },
  "S13": { src: "img/f04-phone.jpg", alt: "밤 12시, 침대에서 쇼츠를 보고 있는 장면" },
  "S14": { src: "img/f05-cafe.jpg", alt: "카페에서 용돈을 생각하는 친구들" },
  "S15": { src: "img/f04-exam.jpg", alt: "시험 전날 밤, 책상 위 교재와 태블릿" },
  "S15B": { src: "img/sit-S15B.jpg", alt: "방에서 고개를 떨군 채 시무룩한 도윤" },
  "S16": { src: "img/f02-dead.jpg", alt: "배터리가 꺼진 태블릿을 든 친구들" },
  "S16B": { src: "img/f04-class.jpg", alt: "수학 시간, 책상에 앉아 힘들어하는 아이" },
  "S17": { src: "img/sit-S17.jpg", alt: "갑자기 쏟아진 비를 창밖으로 보는 선생님과 아이" },
  "S18": { src: "img/f05-msg.jpg", alt: "늦어진다는 문자를 확인하는 장면" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const FACE_SRC = {
  boy: 'img/p-boy.jpg', girl: 'img/p-girl.jpg', wheel: 'img/p-wheel.jpg',
  fteacher: 'img/p-fteacher.jpg', gen03: 'img/p-gen-l03.jpg', mteacher: 'img/p-mteacher.jpg',
};
function faceSrc(pic) { return FACE_SRC[pic] || 'img/p-boy.jpg'; }

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  stage: null, E: null, A: null, timers: [], _pop: false, _doneStage: false,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; },
  later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0; this._pop = false; this._doneStage = false;
    this.E = s.exp || null;
    this.A = XP.init(this.E);
    this.render();
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L03.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-main">
              <div class="q-info">
                <div class="q-top">
                  <div class="q-face"><img class="q-face-img" src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"></div>
                  <div class="q-bubble"><b class="q-who">${esc(s.name || '친구')}</b><span class="q-say">${esc(s.say || '')}</span></div>
                </div>
                <div class="q-chips"><span class="chip em">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span><span class="chip green">${esc(s.title)}</span></div>
                <div class="q-text">${esc(s.q)}</div>
              </div>
              <figure class="q-scene">${sitSceneHtml(s)}</figure>
            </div>
          </div>
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
          ${s.tip ? `<details class="teacher-tip"><summary>👩‍🏫 교사용 지도 팁 · 근거: ${esc(s.tip.src || '')}</summary><p>${esc(s.tip.t)}</p></details>` : ''}
        </section>
        <section class="sv-dock" id="svDock">
          <div class="sv-board" id="svBoard"></div>
          <div class="sv-note" id="svNote">👆 정답을 고르면 여기서 직접 해 볼 수 있어요</div>
        </section>
      </main>
    </div>`;
    document.documentElement.setAttribute('data-wide', '');
    this.renderLeft();
    this.renderDock();
    this.setFb('hint', '상황을 읽고, 알맞은 선택을 골라요.');
    window.scrollTo(0, 0);
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 선택을 고르세요</b><span class="sb-d">고르면 바로 직접 해요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>${this.finished ? '직접 해 보기 완료!' : '이제 직접 해 보세요!'}</b>${this.finished ? '<span class="sb-d done">✓ 완료</span>' : '<span class="sb-d">직접 손으로 조작해요</span>'}`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = XP.checklist(this.E, this.A);
    const now = items.findIndex(x => !x.done);
    let html = `<div class="s2-card">
      <div class="s2-cap">할 일</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">💡 ${esc((this.E && this.E.tip) || '화면에서 차례대로 손으로 해 보세요.')}</div>
    </div>`;
    if (this.finished) {
      html += `<div class="s2-ok"><b>정리해요</b><p>${esc(this.sit.ok || '')}</p></div>
        <button class="btn s2-next" id="s2Next" onclick="SIT.next()">${this._lastInStage() ? '스테이지 마치기 →' : '다음 문제 →'}</button>`;
    }
    return html;
  },
  _lastInStage() {
    const g = this.stage; return g.ids[g.ids.length - 1] === this.sit.id;
  },

  /* ================= right column: dock ================= */
  renderDock() {
    const el = document.getElementById('svBoard');
    if (!el) return;
    const note = document.getElementById('svNote');
    if (this.step === 1) {
      el.innerHTML = this.lockHtml();
      if (note) note.textContent = '👆 정답을 고르면 여기서 직접 해 볼 수 있어요';
      return;
    }
    const wrap = this.E ? XP.html(this.E, this.A) : '<div class="bd-lock"><b>직접 해 보기</b></div>';
    el.innerHTML = `<div class="${this._pop ? 'dock-pop' : ''}">${wrap}</div>`;
    this._pop = false;
    if (note) note.textContent = (this.E && this.E.note) || '화면을 눌러 직접 해 보세요';
  },
  lockHtml() {
    const E = this.E || {};
    return `<div class="bd-lock">
      <div class="bd-lock-ico">${E.icon || '🧭'}</div>
      <b>${esc(E.title || '직접 해 보기')}</b>
      <p>${E.lock || '왼쪽에서 알맞은 선택을 고르면<br>이 화면에서 직접 해 볼 수 있어요!'}</p>
      <span class="bd-lock-tag">🔒 1단계 정답을 고르면 열려요</span>
    </div>`;
  },
  refresh() {
    this.renderLeft();
    this.renderDock();
  },
  shakeBoard() {
    const b = document.getElementById('svBoard');
    if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
  },
  setFb(kind, text) {
    const el = document.getElementById('fbSlot');
    if (!el) return;
    el.className = 'fb-slot ' + (kind || 'hint');
    el.innerHTML = text ? `<span class="fb-ico">${kind === 'good' ? '✅' : (kind === 'bad' ? '💡' : 'ℹ️')}</span><span>${esc(text)}</span>` : '';
  },

  /* ================= step 1 → 2 ================= */
  pick(i) {
    if (this.step !== 1) return;
    const s = this.sit, o = s.opts[i];
    if (!o) return;
    if (o.ok) {
      const btn = document.getElementById('opt' + i);
      if (btn) btn.classList.add('good');
      Snd.ok();
      this.step = 2; this._pop = true;
      this.setFb('good', '좋아요! 이제 직접 해 보세요.');
      this.renderLeft();
      const dock = document.getElementById('svDock');
      if (dock) {
        dock.classList.remove('slide-in'); void dock.offsetWidth; dock.classList.add('slide-in');
        if (window.innerWidth <= 960) this.later(() => { try { dock.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 90);
      }
      this.renderDock();
      Snd.pop();
    } else {
      this.wrongCount += 1;
      Snd.err();
      const btn = document.getElementById('opt' + i);
      if (btn) { btn.classList.add('bad'); this.later(() => { const b2 = document.getElementById('opt' + i); if (b2) b2.classList.remove('bad'); }, 900); }
      this.setFb('bad', o.fb || '다시 생각해 보세요.');
    }
  },

  /* ================= done ================= */
  finishXp() {
    if (this.finished) return;
    this.finished = true;
    L03.markDone(this.sit.id);
    Snd.ping();
    this.setFb('good', '잘했어요! ' + (this.sit.ok || ''));
    this.renderLeft();
    this.renderDock();
    const btn = document.getElementById('s2Next');
    if (btn && window.innerWidth <= 960) this.later(() => { try { btn.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* ignore */ } }, 120);
  },

  next() {
    Snd.click();
    const g = this.stage;
    if (this._lastInStage()) {
      const no = g.no;
      const allDone = g.ids.every(id => L03.done[id]);
      L03.go('stage', no);
      if (allDone) this.later(() => RC.chapterDone(no), 120);
      return;
    }
    const idx = D.sits.indexOf(this.sit);
    const nextSit = D.sits[idx + 1];
    if (nextSit && g.ids.indexOf(nextSit.id) >= 0) { this.open(idx + 1); }
    else { L03.go('stage', g.no); }
  },
};
