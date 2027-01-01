/* ============================================================
   SIT — 상황 연습 (1단계 탐정 행동 고르기 → 2단계 현장 체험)
   · 정답을 고르면 오른쪽 현장이 잠금 보드가 아니라
     그 상황의 직접 체험(줄·자리 이동 → 정리·반납 → 중간선 → 다시 말 → 함께 가기 → 탐정 메모·도장)으로 슥 이어짐
   · 오선택 시 상대 표정 급변 + 수습 롤플레이 분기
   · 단서 돋보기 확대 모달 · 양쪽 속마음 뒤집기 · 진짜 원인
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "S101": { src: "img/sit-S101.jpg", alt: "급식실 줄에 끼어든 지훈, 화난 하린과 손짓하는 윤서" },
  "S102": { src: "img/sit-S102.jpg", alt: "카페 자리를 맡아 지키는 지훈과 가방을 내려놓는 민재" },
  "S103": { src: "img/sit-S103.jpg", alt: "픽업대의 똑같은 아이스티 두 잔, 한 잔을 집는 지훈과 화난 하준" },
  "S201": { src: "img/sit-S201.jpg", alt: "실습실에서 짝꿍 민수에게 화를 내는 지훈" },
  "S202": { src: "img/sit-S202.jpg", alt: "미술실 서랍에서 공용 가위를 발견한 지훈과 찾아온 지아" },
  "S203": { src: "img/sit-S203.jpg", alt: "공용 책상에 판재를 펼친 휠체어 도윤과 팔짱 낀 지훈" },
  "S301": { src: "img/sit-S301.jpg", alt: "창문을 연 하늘, 추워하는 지훈, 둘을 보는 선생님" },
  "S302": { src: "img/sit-S302.jpg", alt: "스피커를 크게 튼 서윤과 귀를 막은 지훈" },
  "S303": { src: "img/sit-S303.jpg", alt: "향수를 뿌린 유진과 냄새에 힘들어하는 지훈" },
  "S401": { src: "img/sit-S401.jpg", alt: "급하게 물건을 찾는 민준과 어리둥절한 지훈" },
  "S402": { src: "img/sit-S402.jpg", alt: "물통 들고 뛰며 지나가는 재현과 놀란 지훈" },
  "S403": { src: "img/sit-S403.jpg", alt: "카페에서 어색하게 손사래 치는 소민과 묻는 지훈" },
  "S404": { src: "img/sit-S404.jpg", alt: "무표정하게 먼저 가 버린 민재와 속상한 지훈" },
  "S501": { src: "img/sit-S501.jpg", alt: "복도 앞서 걷는 지훈과 뒤처진 휠체어 도현" },
  "S502": { src: "img/sit-S502.jpg", alt: "버스에 먼저 오르는 지훈과 정류장에 남은 도현" },
  "S503": { src: "img/sit-S503.jpg", alt: "닫힘 버튼을 누른 지훈과 문이 닫히려 놀란 도현" },
  "S601": { src: "img/sit-S601.jpg", alt: "친구에게 다가가 묻는 지훈과 표정이 굳은 하린" },
  "S602": { src: "img/sit-S602.jpg", alt: "설명하는 선배와 한눈파는 지훈 (동아리실)" },
  "S603": { src: "img/sit-S603.jpg", alt: "색칠만 하겠다는 민준과 화난 서연, 난처한 지훈" },
  "S405": { src: "img/sit-S405.jpg", alt: "필통이 떨어진 책상 옆, 주먹 쥔 지훈과 지나가던 하준" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  stage: null, repair: false, repairBad: 0, fb: null, _timers: [], _holdInt: null,

  clearTimers() {
    this._timers.forEach(t => clearTimeout(t)); this._timers = [];
    if (this._holdInt) { clearInterval(this._holdInt); this._holdInt = null; }
  },
  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    this.repair = false; this.repairBad = 0;
    const ch = document.getElementById('clueModalHost'); if (ch) ch.innerHTML = '';
    this.A = {
      seen: s.clues.map(() => false), openClue: null,
      fa: false, fb: false, flipBad: null,
      cause: null, wrongK: null, wrongMsg: '',
      write: '', writeDone: false,
      face: s.flip.b.face || '😐', faceLabel: '아직 이유를 모르는 상태', faceLine: s.flip.b.outer, tone: 'calm',
      ex: null,
    };
    this.fb = { kind: 'hint', text: '오른쪽 현장을 살펴보고, 왼쪽에서 알맞은 탐정 행동을 고르세요.' };
    this.render();
  },

  /* ================= full layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L09.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-main">
              <div class="q-info">
                <div class="q-chips"><span class="chip blue">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip green">${esc(s.goal)}</span>${s.relay ? '<span class="chip amber">🔗 이어서</span>' : ''}</div>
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
        <section class="sv-board" id="svBoard"></section>
      </main>
    </div>`;
    window.scrollTo(0, 0);
    this.renderLeft();
    this.renderBoard();
    this.setFb(this.fb);
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 탐정 행동을 고르세요</b><span class="sb-d">고르면 오른쪽 현장이 이어져요</span>`;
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
    const s = this.sit, ex = this.A.ex;
    const steps = EXP.steps(s);
    const now = steps.findIndex((st, i) => !ex.done[i]);
    return `<div class="s2-card">
      <div class="s2-h"><span class="s2-ar">👉</span> 오른쪽 현장에서 차례대로</div>
      <ul class="s2-list">${steps.map((st, i) => `<li class="${ex.done[i] ? 'done' : (i === now ? 'now' : '')}"><i>${ex.done[i] ? '✓' : ''}</i><span>${st.ico} ${esc(EXP.stepLabel(s, i))}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc(this.tip())}</div>
    </div>`;
  },
  tip() {
    const s = this.sit, ex = this.A.ex; if (!ex) return '';
    const c = EXP.cfg(s.id);
    if (ex.done.every(Boolean)) return '잘했어요! 모든 단계를 해냈어요. 아래에서 다음 문제로 이어가요.';
    const st = EXP.steps(s)[ex.step];
    if (st.k === 'clue') return '🔎 단서 카드를 누르면 실물 이미지로 크게 볼 수 있어요.';
    if (st.k === 'flip') return '💭 두 사람의 카드를 눌러 속마음을 뒤집어 봐요.';
    if (st.k === 'note') return '✏️ 이유 칩을 톡톡 눌러 한 줄 메모를 완성해요.';
    if (st.k === 'cause') return c.kind === 's6' ? '🔖 원인 도장을 골라 쾅 찍어요.' : '🏷 진짜 원인을 골라 탐정 결론을 내려요.';
    if (c.kind === 's1') return '👆 줄·자리에서 내 자리를 누르고, 상대에게 먼저 말을 걸어요.';
    if (c.kind === 's2') return '👆 준비물을 돌려놓을 자리를 누르거나 끌어다 놓아요.';
    if (c.kind === 's3') return '🎚️ 슬라이더를 움직여 둘 다 편안한 중간선을 찾아요.';
    if (c.kind === 's4') return '🎚️ 슬라이더를 맞추고, 다시 말할 문장을 골라요.';
    if (c.kind === 's5') return c.sub === 'hold' ? '👆 ‘열림’ 버튼을 꾹 누르고 도현이를 기다려요.' : '🎚️ 속도와 자리를 맞추고, 함께 가는 말을 건네요.';
    return '';
  },
  refreshChecklist() {
    if (this.step !== 2) return;
    const card = document.querySelector('.s2-card');
    if (card) card.outerHTML = this.step2Html();
  },

  /* ================= right column ================= */
  renderBoard() {
    const el = document.getElementById('svBoard'); if (!el) return;
    if (this.step === 1) { el.innerHTML = this.previewHtml(); return; }
    el.innerHTML = EXP.rootHtml();
    EXP.afterRender();
  },

  previewHtml() {
    const s = this.sit, A = this.A, g = this.stage;
    const pic = portraitKey(s.flip.b.who);
    return `<div class="exp pv ${A.tone === 'bad' ? 'bad' : (A.tone === 'good' ? 'good' : '')}" id="pvRoot">
      <div class="pv-bg" style="background-image:url(${g.banner})"></div>
      <div class="pv-shade"></div>
      <div class="pv-in">
        <span class="pv-venue">${esc(s.med)} · ${esc(s.title)}</span>
        <div class="pv-face ${A.tone || 'calm'}">
          <img src="img/p-${pic}.jpg" alt="${esc(s.flip.b.who)} 3D 얼굴">
          <span class="pv-em">${A.face}</span>
        </div>
        <div class="pv-who">${esc(s.flip.b.who)}</div>
        <div class="pv-bub">${esc(A.faceLine)}</div>
        <div class="pv-hint">왼쪽에서 알맞은 행동을 고르면 여기서 이어서 해요</div>
      </div>
    </div>`;
  },

  setFace(emo, label, line, tone) {
    const A = this.A; if (!A) return;
    A.face = emo || '😐'; A.faceLabel = label || '지켜보는 중'; A.faceLine = line || ''; A.tone = tone || 'calm';
    if (this.step === 1) { const el = document.getElementById('svBoard'); if (el) el.innerHTML = this.previewHtml(); }
    else EXP.paintChrome();
  },

  onStep() {
    const s = this.sit, ex = this.A.ex; if (!ex) return;
    this.refreshChecklist();
    Snd.tap();
    this.setFb({ kind: 'hint', text: EXP.stepHint(s, ex), sub: this.tip() });
  },

  expStep(i) {
    const ex = this.A.ex; if (!ex || i < 0 || i > ex.max || i === ex.step) return;
    Snd.click(); ex.step = i;
    EXP.paintBody();
    this.refreshChecklist();
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1 || this.repair) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      this.A.ex = EXP.init(s);
      this.A.face = s.flip.b.face || '😐'; this.A.faceLabel = '아직 오해가 쌓인 상태'; this.A.faceLine = s.flip.b.outer; this.A.tone = 'calm';
      this.renderLeft(); this.renderBoard();
      this.setFb({ kind: 'ok', text: '정답이에요! 오른쪽에서 이어서 해 보세요.', sub: s.ok });
      const bd = document.getElementById('svBoard');
      if (bd && window.innerWidth <= 860) this.later(() => { try { bd.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 80);
    } else {
      this.wrongCount++; this.repair = true; this.repairBad = 0;
      Snd.err(); Snd.broken();
      const b = s.bad || { face: '😞', label: '서운함', line: '…그렇게 말하니까 더 속상해.' };
      this.A.face = b.face; this.A.faceLabel = b.label; this.A.faceLine = b.line; this.A.tone = 'bad';
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.renderLeft(); this.renderBoard();
      this.showRepair(o);
    }
  },
  showRepair(o) {
    const s = this.sit, rp = s.repair || {};
    const note = this.repairBad > 0 ? `<div class="rp-note" style="color:#B45309;font-size:12px;font-weight:800;margin-top:4px">아직 상대가 더 속상해요. 진심이 담긴 수습 문장을 다시 골라요.</div>` : '';
    this.setFbHtml(`<div class="fb err repair" id="fbBar">
      <span class="fb-ico">💔</span>
      <div class="repair-box">
        <div class="fb-txt">방금 그 말 때문에 상대방이 더 속상해했어요! 지금 수습해 볼까요?<small>${esc(o.fb || s.retry || '')}</small>${note}</div>
        <div class="repair-acts">
          <button class="repair-btn" onclick="SIT.repairPick(true)">🙏 ${esc(rp.good || '미안해, 내가 너무 성급하게 말했어. 다시 이야기해 줄래?')}</button>
          <button class="repair-btn" onclick="SIT.repairPick(false)">✕ ${esc(rp.bad || '별거 아니잖아. 왜 그렇게까지 화를 내?')}</button>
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
      A.face = '😌'; A.faceLabel = '마음이 조금 풀림'; A.faceLine = '“고마워… 그렇게 말해 주니까 마음이 좀 놓여.”'; A.tone = 'good';
      this.renderLeft(); this.renderBoard();
      this.setFb({ kind: 'hint', text: '좋아요, 분위기가 조금 풀렸어요! 이제 알맞은 탐정 행동을 다시 골라요.', sub: s.retry || '' });
      Snd.ping();
    } else {
      this.repairBad++; this.wrongCount++;
      Snd.broken();
      A.face = '😒'; A.faceLabel = '더 싸늘함'; A.faceLine = '“수습하려는 말이 오히려 더 차갑게 들려…”'; A.tone = 'bad';
      this.renderBoard();
      this.showRepair(s.opts.find(o => !o.ok) || { fb: s.retry });
    }
  },

  /* ================= step 2: clues & flips ================= */
  openClue(i) {
    const ex = this.A.ex; if (this.step !== 2 || !ex || ex.step !== 0) return;
    const c = this.sit.clues[i]; if (!c) return;
    Snd.pop();
    this.A.openClue = i;
    let host = document.getElementById('clueModalHost');
    if (!host) { host = document.createElement('div'); host.id = 'clueModalHost'; document.body.appendChild(host); }
    host.innerHTML = ITEMVIEW.modal(Object.assign({}, c, { art: 'sit-' + this.sit.id + '-' + i }), 'SIT.closeClue()');
  },
  closeClue() {
    Snd.click();
    const host = document.getElementById('clueModalHost'); if (host) host.innerHTML = '';
    const i = this.A.openClue; this.A.openClue = null;
    const A = this.A, ex = A.ex; if (!ex || i == null) return;
    if (!A.seen[i]) {
      A.seen[i] = true;
      Snd.ping();
      this.setFace('🤔', '단서를 확인함', '“아하, 이런 상황이었구나.”', 'calm');
      const n = A.seen.filter(Boolean).length;
      this.setFb({ kind: 'hint', text: '🔍 단서를 확인했어요: ' + this.sit.clues[i].name, sub: n < this.sit.clues.length ? '다른 단서도 눌러서 크게 봐요.' : '단서를 모두 확인했어요!' });
      EXP.paintBody();
      if (A.seen.every(Boolean)) EXP.completeStep(0, 750);
    }
  },
  flip(k) {
    if (this.step !== 2) return;
    const A = this.A, ex = A.ex; if (!ex || ex.step !== 1) return;
    if (k === 'a' ? A.fa : A.fb) return;
    if (k === 'a') A.fa = true; else A.fb = true;
    A.flipBad = null;
    Snd.ping();
    const card = document.getElementById('flip' + k.toUpperCase());
    if (card) card.classList.add('on');
    if (A.fa && A.fb) this.setFace('😮', '속마음을 알게 됨', '“아… 그런 마음이 있었구나.”', 'calm');
    else this.setFace('🤔', '한쪽 마음을 확인함', '“다른 쪽 마음도 살펴보자.”', 'calm');
    this.setFb({ kind: 'hint', text: (k === 'a' ? 'A' : 'B') + '의 속마음을 확인했어요.', sub: (A.fa && A.fb) ? '양쪽 마음을 모두 확인했어요!' : '다른 카드도 눌러 뒤집어 봐요.' });
    if (A.fa && A.fb) EXP.completeStep(1, 800);
  },

  /* ================= step 2: direct experience handlers ================= */
  actSpot(id) {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act;
    const bad = s.bad || {};
    if (c.kind === 's1') {
      if (EXP.s1SpotOk(c, a.spot)) return;
      let sp = (c.spots && c.spots[id]) || null;
      if (!sp && c.cups) { const cu = c.cups.find(x => x.id === id); if (cu) sp = cu; }
      if (!sp && c.table) { const cell = c.table.find(x => x.id === id); if (cell) sp = { ok: false, fb: cell.fb }; }
      if (!sp) return;
      if (sp.ok) {
        a.spot = id; a.wrongSpot = null; a.wrongMsg = '';
        Snd.ok();
        this.setFace('🙂', '자리를 옮김', '“이제 먼저 말을 걸어 보자.”', 'calm');
        this.setFb({ kind: 'ok', text: '✓ ' + c.okNote, sub: '이제 상대에게 먼저 말을 걸어 봐요.' });
        EXP.paintBody();
      } else {
        a.wrongSpot = id; a.wrongMsg = sp.fb || '다시 살펴봐요.';
        this.wrongCount++; Snd.err(); Snd.broken();
        this.setFace(bad.face || '😟', bad.label || '서운함', bad.line || '', 'bad');
        this.setFb({ kind: 'err', text: '조금만 다시 생각해 봐요.', sub: a.wrongMsg });
        EXP.paintBody();
      }
      return;
    }
    if (c.kind === 's5') {
      const sp = c.spots.find(x => x.id === id); if (!sp) return;
      if (a.sent) return;
      if (sp.ok) {
        if (a.spot === id) return;
        a.spot = id; a.wrongSpot = null; a.wrongMsg = '';
        Snd.ok();
        this.setFace('🙂', '곁에 섬', '“이제 함께 가는 말을 건네자.”', 'calm');
        this.setFb({ kind: 'ok', text: '✓ ' + c.okNote, sub: (c.sub === 'speedSpot' && !(a.v <= c.speed.hi)) ? '이제 속도를 도현이에게 맞춰요.' : '이제 함께 가는 말을 건네요.' });
        EXP.paintBody();
      } else {
        a.wrongSpot = id; a.wrongMsg = sp.fb || '다시 살펴봐요.';
        this.wrongCount++; Snd.err(); Snd.broken();
        this.setFace(bad.face || '😟', bad.label || '서운함', bad.line || '', 'bad');
        this.setFb({ kind: 'err', text: '그 자리가 아닌 것 같아요.', sub: a.wrongMsg });
        EXP.paintBody();
      }
    }
  },

  pickItem() {
    const ex = this.A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(this.sit.id), a = ex.act; if (c.kind !== 's2' || a.zone) return;
    Snd.tap(); a.hold = !a.hold;
    EXP.paintBody();
  },
  dragItem(e) {
    try { e.dataTransfer.setData('text/plain', 'item'); e.dataTransfer.effectAllowed = 'move'; } catch (err) { /* ignore */ }
    const ex = this.A.ex; if (ex) ex.act.hold = true;
    const it = document.getElementById('s2Item'); if (it) it.classList.add('hold');
  },
  dragEnd() { /* noop */ },
  dropItem(e, id) { e.preventDefault(); this.dropZone(id); },
  dropZone(id) {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act; if (c.kind !== 's2' || a.zone) return;
    const z = c.zones.find(x => x.id === id); if (!z) return;
    const bad = s.bad || {};
    if (z.ok) {
      a.zone = id; a.wrongZone = null; a.wrongMsg = ''; a.hold = false;
      Snd.ok();
      this.setFace('🙂', '제자리에 놓음', '“이제 말을 걸어 보자.”', 'calm');
      this.setFb({ kind: 'ok', text: '✓ ' + c.okNote, sub: '이제 상대에게 짧게 사과·안내의 말을 건네요.' });
      EXP.paintBody();
    } else {
      a.wrongZone = id; a.wrongMsg = z.fb || '다시 살펴봐요.';
      this.wrongCount++; Snd.err(); Snd.broken();
      this.setFace(bad.face || '😟', bad.label || '서운함', bad.line || '', 'bad');
      this.setFb({ kind: 'err', text: '그 자리가 아닌 것 같아요.', sub: a.wrongMsg });
      EXP.paintBody();
    }
  },

  actSay(i) {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act; if (a.sent) return;
    const cfg = c.ask || c.say; if (!cfg) return;
    if (c.kind === 's4' && !(a.v >= c.slider.lo && a.v <= c.slider.hi)) { this.setFb({ kind: 'err', text: '먼저 슬라이더를 알맞게 맞춰요.' }); return; }
    if (c.kind === 's5' && c.sub === 'speedSpot' && !(a.v <= c.speed.hi && a.spot && (c.spots.find(x => x.id === a.spot) || {}).ok)) return;
    const o = cfg.opts[i]; if (!o) return;
    const bad = s.bad || {};
    if (o.ok) {
      a.sent = true; a.wrongOpt = null; a.wrongMsgSay = '';
      Snd.ping();
      this.setFace(cfg.face || '😊', cfg.label || '마음이 풀림', cfg.line || ('“' + cfg.reply + '”'), 'good');
      this.setFb({ kind: 'ok', text: '✓ ' + cfg.reply });
      EXP.paintBody();
      EXP.completeStep(2, 1200);
    } else {
      a.wrongOpt = i; a.wrongMsgSay = o.fb || '다시 생각해 봐요.';
      this.wrongCount++; Snd.err(); Snd.broken();
      this.setFace(bad.face || '😟', bad.label || '서운함', bad.line || '', 'bad');
      this.setFb({ kind: 'err', text: '그 말은 상대를 더 서운하게 해요.', sub: a.wrongMsgSay });
      EXP.paintBody();
    }
  },

  slice(v) {
    const ex = this.A.ex; if (!ex || ex.step !== 2) return;
    ex.act.v = +v;
    EXP.paintS3(+v);
  },
  sliceApply() {
    const s = this.sit, ex = this.A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act;
    if (c.kind !== 's3' || a.applied) return;
    if (!EXP.s3Calc(c, a.v).inZone) return;
    a.applied = true;
    Snd.ok(); Snd.ping();
    this.setFace('😊', '편안해짐', c.okLine || '“이 정도면 둘 다 괜찮아!”', 'good');
    this.setFb({ kind: 'ok', text: '✓ ' + c.okText });
    EXP.paintBody();
    EXP.completeStep(2, 1200);
  },

  s4Slide(v) {
    const ex = this.A.ex; if (!ex || ex.step !== 2) return;
    ex.act.v = +v;
    EXP.paintS4(+v);
  },
  s5Speed(v) {
    const ex = this.A.ex; if (!ex || ex.step !== 2) return;
    ex.act.v = +v;
    EXP.paintS5Speed(+v);
  },

  holdStart(e) {
    try { if (e && e.preventDefault) e.preventDefault(); } catch (err) { /* ignore */ }
    const s = this.sit, ex = this.A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act;
    if (c.kind !== 's5' || c.sub !== 'hold' || a.holdDone || a.sent) return;
    if (this._holdInt) { clearInterval(this._holdInt); this._holdInt = null; }
    a.doorClosed = false;
    Snd.tap();
    this._holdInt = setInterval(() => {
      const cur = this.A && this.A.ex === ex ? ex.act : null;
      if (!cur) { clearInterval(this._holdInt); this._holdInt = null; return; }
      cur.holdPct = Math.min(100, cur.holdPct + 5);
      const fill = document.getElementById('holdFill'); if (fill) fill.style.width = cur.holdPct + '%';
      if (cur.holdPct >= 100) {
        clearInterval(this._holdInt); this._holdInt = null;
        cur.holdDone = true;
        Snd.ok(); Snd.ping();
        this.setFace('😊', '안심', '“문을 잡아 줘서 안심이야.”', 'good');
        this.setFb({ kind: 'ok', text: '✓ ' + c.okNote, sub: '이제 함께 가는 말을 건네요.' });
        EXP.paintBody();
      }
    }, 40);
  },
  holdEnd() {
    const ex = this.A.ex; if (!ex) return;
    const a = ex.act; if (!a || a.holdDone) return;
    if (this._holdInt) { clearInterval(this._holdInt); this._holdInt = null; }
    if (a.holdPct > 0 && a.holdPct < 100) {
      a.holdPct = 0;
      const fill = document.getElementById('holdFill'); if (fill) fill.style.width = '0%';
    }
  },
  doorClose() {
    const s = this.sit, ex = this.A.ex; if (!ex || ex.step !== 2) return;
    const c = EXP.cfg(s.id), a = ex.act;
    if (c.kind !== 's5' || c.sub !== 'hold' || a.holdDone || a.sent) return;
    if (this._holdInt) { clearInterval(this._holdInt); this._holdInt = null; }
    a.holdPct = 0; a.doorClosed = true;
    this.wrongCount++; Snd.err(); Snd.broken();
    const bad = s.bad || {};
    this.setFace(bad.face || '😱', bad.label || '깜짝 놀람', bad.line || '문이 닫힐 뻔해서 놀랐어요!', 'bad');
    this.setFb({ kind: 'err', text: '닫힘 버튼을 누르면 도현이 앞에서 문이 닫혀요!', sub: '이번엔 ‘열림’ 버튼을 꾹 눌러 문을 잡아 줘요.' });
    EXP.paintBody();
  },

  noteChip(i) {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || A.writeDone || !s.write) return;
    const c = s.write.chips[i]; if (!c) return;
    Snd.tap(); Snd.tap();
    const cur = (A.write || '').trim();
    if (!cur) A.write = c; else if (cur.indexOf(c) < 0) A.write = cur + ' ' + c;
    const ta = document.getElementById('writeTa'); if (ta) ta.value = A.write;
    const btn = document.getElementById('writeBtn'); if (btn) btn.disabled = A.write.trim().length < 4;
    const ch = document.getElementById('snchip' + i); if (ch) ch.classList.add('on');
    const err = document.getElementById('snErr'); if (err) err.textContent = '';
  },
  writeInput(v) {
    this.A.write = v;
    const btn = document.getElementById('writeBtn'); if (btn) btn.disabled = v.trim().length < 4;
    const err = document.getElementById('snErr'); if (err) err.textContent = '';
  },
  writeSubmit() {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || !s.write || A.writeDone) return;
    const t = (A.write || '').trim();
    const err = document.getElementById('snErr');
    if (t.length < 6) {
      if (err) err.textContent = '한 줄로 조금 더 길게 정리해 봐요. 이유 칩을 눌러 이어 붙여도 좋아요.';
      Snd.err(); return;
    }
    const hit = (s.write.mustAny || []).some(w => t.indexOf(w) >= 0);
    if (!hit) {
      if (err) err.textContent = '진짜 이유가 잘 드러나지 않아요. ‘배려·약속·말투·확인·마음’ 같은 핵심 낱말을 넣어 다시 써 봐요.';
      Snd.err(); return;
    }
    A.writeDone = true;
    Snd.ok(); Snd.ping();
    this.setFace('🥳', '속마음을 정리함', '“진짜 이유를 한 줄로 정리했어요!”', 'good');
    this.setFb({ kind: 'ok', text: '✏️ 탐정 메모를 완성했어요!', sub: '이제 원인 도장을 찍어요.' });
    EXP.paintBody();
    EXP.completeStep(2, 1100);
  },

  pickCause(k) {
    const s = this.sit, A = this.A, ex = A.ex; if (!ex || A.cause) return;
    const steps = EXP.steps(s);
    if (ex.step !== steps.length - 1) return;
    if (k === s.cause.ok) {
      A.cause = k; A.wrongK = null; A.wrongMsg = '';
      Snd.ok();
      if (EXP.cfg(s.id).kind === 's6') { Snd.tone(150, 0.22, 'square', 0.16, 0.05); Snd.tone(90, 0.3, 'sine', 0.14, 0.05); }
      this.setFace('🥳', '진짜 이유를 찾음', '“아, 이제야 진짜 이유가 이해돼!”', 'good');
      this.setFb({ kind: 'ok', text: '🎯 진짜 원인을 찾았어요!', sub: s.cause.why });
      EXP.paintBody();
      EXP.completeStep(steps.length - 1, 1400);
    } else {
      A.wrongK = k; A.wrongMsg = (s.cause.wrong && s.cause.wrong[k]) || '그 원인이 아닌 것 같아요. 다시 살펴보세요.';
      this.wrongCount++; Snd.err(); Snd.broken();
      const b = s.bad || {};
      this.setFace(b.face || '😒', b.label || '싸늘함', b.line || '', 'bad');
      this.setFb({ kind: 'err', text: '그 원인이 아닌 것 같아요. 다시 살펴봐요.', sub: A.wrongMsg });
      EXP.paintBody();
    }
  },

  /* ================= finish ================= */
  checkComplete() {
    if (this.finished) return;
    const A = this.A, ex = A && A.ex; if (!ex) return;
    if (ex.done.every(Boolean)) this.complete();
  },
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    const wasDone = !!L09.done[s.id];
    L09.markDone(s.id);
    Snd.fanfare();
    this.renderLeft();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L09.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L09.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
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
      L09.go('stage', g.no);
    }
  },
};
