/* ============================================================
   SIT — 상황 연습
   1단계: 알맞은 말·행동 고르기(토스형 4지선다 + 오선택 수습 롤플레이)
   2단계: 고른 그대로 상대 앞에서 직접 해 보기 — 스테이지별 6가지 체험
     S1 feel     마음 거울에 기분 비추고 → 그대로 말하기
     S2 opinion  내 선택 톡 고르기 → 이유 붙이기 → 말투 맞춰 [전송]
     S3 refuse   부탁 카드를 거절 카드로 밀어내기 → 대안 제안
     S4 gauge    단호함 게이지를 적정선에 → 멈춰 달라고 말하기
     S5 distance 거리 슬라이더를 한 팔 거리로 → 말하기
        camera   셔터를 손으로 가리고 → 찍고 싶지 않다고 말하기
     S6 aac      태블릿 AAC 격자판에서 카드 눌러 큰 카드로 보여주기
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "S101": { src: "img/sit-S101.jpg", alt: "체육대회 계주 후 트랙에서 숨을 고르는 휠체어 학생" },
  "S102": { src: "img/sit-S102.jpg", alt: "교실에서 지쳐 앉아 있는데 친구가 축구를 권하는 장면" },
  "S103": { src: "img/sit-S103.jpg", alt: "급식실에서 친구가 반찬을 권하자 손사래 치는 장면" },
  "S104": { src: "img/sit-S104.jpg", alt: "거절한 뒤 교실에서 혼자 마음 쓰는 장면" },
  "S201": { src: "img/sit-S201.jpg", alt: "급식실에서 짜장면 대신 김치볶음밥을 권하는 장면" },
  "S202": { src: "img/sit-S202.jpg", alt: "동아리에서 만화 영화를 두고 액션 영화를 권하는 친구와 이야기하는 장면" },
  "S203": { src: "img/sit-S203.jpg", alt: "미술실에서 풍경화 대신 기차를 그리고 싶다고 말하는 장면" },
  "S301": { src: "img/sit-S301.jpg", alt: "방과 후 청소를 대신 해 달라는 친구 부탁에 지친 표정" },
  "S302": { src: "img/sit-S302.jpg", alt: "실습실에서 혼자 다 해 달라는 부탁에 난처한 표정" },
  "S303": { src: "img/sit-S303.jpg", alt: "동아리에서 스크립트를 대신 써 달라는 부탁에 망설이는 장면" },
  "S401": { src: "img/sit-S401.jpg", alt: "쉬는 시간마다 놀리는 친구 앞에서 불편한 표정" },
  "S402": { src: "img/sit-S402.jpg", alt: "복도에서 가방을 빼앗겨 쫓아가는 장면" },
  "S403": { src: "img/sit-S403.jpg", alt: "계속 놀리는 친구에게 단호히 말하고 선생님이 지켜보는 장면" },
  "S404": { src: "img/sit-S404.jpg", alt: "두 번 말해도 놀려서 손에 힘을 주고 참는 장면" },
  "S501": { src: "img/sit-S501.jpg", alt: "얼굴을 너무 가까이 들이대는 친구에게 손을 들고 물러나는 장면" },
  "S502": { src: "img/sit-S502.jpg", alt: "현장체험 단체 사진에서 손을 들어 사진을 거절하는 장면" },
  "S503": { src: "img/sit-S503.jpg", alt: "머리를 만지는 장난에 양손을 들고 싫다고 표현하는 장면" },
  "S601": { src: "img/sit-S601.jpg", alt: "물병을 빌리려는 친구에게 싫어요 카드를 보여 주는 장면" },
  "S602": { src: "img/sit-S602.jpg", alt: "버스에서 어깨에 기대어 졸고 있는 옆자리 어른에게 손바닥 신호를 보내는 장면" },
  "S603": { src: "img/sit-S603.jpg", alt: "복도에서 휠체어를 밀려는 친구에게 손바닥과 도와주세요 카드로 멈춰 달라는 장면" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

/* thinkcard 마음 온도계 (0~4) — 숫자와 이름을 함께 보여 줌 */
const TK_MOOD = [
  { e: '😌', t: '아주 편안해요' },
  { e: '🙂', t: '괜찮아요' },
  { e: '😐', t: '조금 불편해요' },
  { e: '😟', t: '많이 불편해요' },
  { e: '😣', t: '매우 힘들어요' },
];
const TK_TICKS = ['편안해요', '괜찮아요', '조금 불편', '많이 불편', '매우 힘들어요'];


/* 3D 얼굴·신호 배지 (realism batch 2) — 쌩 이모지 대체 */
const EMO3D = { '🙂':'face-smile','😊':'face-happy','😄':'face-laugh','😌':'face-calm','😟':'face-worried','😢':'face-sad','😠':'face-angry','😶':'face-blank','😐':'face-blank','😴':'face-sleepy','🥲':'face-teary-smile','😩':'face-exhausted','😖':'face-grimace','😣':'face-pained','😜':'face-playful','😅':'face-awkward' };
const SIG3D = { '💓':'sig-heart-pounding','✊':'sig-fist-clenched','🔥':'sig-face-hot','🍜':'prop-noodle-bowl','🥱':'face-sleepy' };
function pic3(e, cls) { const n = SIG3D[e] || EMO3D[e]; return n ? `<img class="ic3 ${cls || ''}" src="img/3d/${n}.webp" alt="" draggable="false">` : esc(e || ''); }

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  stage: null, repair: false, repairBad: 0, fb: null, _timers: [], _wrongToken: 0,
  _drag: null,

  clearTimers() { this._timers.forEach(t => clearTimeout(t)); this._timers = []; this._drag = null; },
  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },

  /* ================= open ================= */
  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    this.repair = false; this.repairBad = 0; this._wrongToken = 0;
    this.E = (window.L08_EXP || {})[s.id] || null;
    const E = this.E || {};
    const st = E.start || {};
    const who = E.listener ? E.listener.who : (s.who || '친구');
    const avatar = E.listener ? E.listener.avatar : s.avatar;
    this.A = {
      tone: 'calm',
      face: st.face || '🙂', faceLabel: st.label || '이야기를 듣는 중', faceLine: st.line || '“자, 어떻게 하면 좋을까?”',
      calmFace: st.face || '🙂', calmLabel: st.label || '이야기를 듣는 중', calmLine: st.line || '“자, 어떻게 하면 좋을까?”',
      who: who, avatar: avatar,
      // feel
      picked: [], spoke: false,
      // opinion
      choice: null, reason: null, toneVal: 1, sent: false,
      // refuse
      refusal: null, alt: null, pushed: false, pushAnim: false,
      // gauge
      gauge: 2, said: false,
      // distance / camera
      dist: 0, covered: false,
      // aac
      aac: [], shown: null,
      // thinkcard (REBT 생각 카드 뒤집기)
      tk: { sig: [], bType: null, dPick: null, e: [], eDone: false, mood: 4, moodSet: false, cool: null },
      wrongId: null,
    };
    this.fb = { kind: 'hint', text: '오른쪽은 1단계 정답을 맞히면 열려요. 먼저 왼쪽에서 알맞은 말과 행동을 골라요.' };
    this.render();
  },

  setCalm(face, label, line) { const A = this.A; A.calmFace = face; A.calmLabel = label; A.calmLine = line; },
  resetTone() {
    const A = this.A;
    if (A.tone === 'bad') { A.tone = 'calm'; A.face = A.calmFace; A.faceLabel = A.calmLabel; A.faceLine = A.calmLine; }
    A.wrongId = null;
  },

  /* ================= full layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L08.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-main">
              <div class="q-info">
                <div class="q-chips"><span class="chip blue">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip green">${esc(s.goal)}</span>${s.relay ? '<span class="chip amber">🔗 이어서</span>' : ''}
                  <span class="q-who"><span class="q-av" style="background-image:url(${esc(s.avatar)})"></span>${esc(s.who || '친구')}</span></div>
                <div class="q-text">${esc(s.q)}</div>
              </div>
              <figure class="q-scene">${sitSceneHtml(s)}</figure>
            </div>
          </div>
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
          ${s.tip ? `<details class="teacher-tip"><summary>👩‍🏫 교사용 지도 팁</summary><p>${esc(s.tip)}${s.tipSrc ? `<small>${esc(s.tipSrc)}</small>` : ''}</p></details>` : ''}
        </section>
        <section class="sv-board" id="svBoard"></section>
      </main>
    </div>`;
    window.scrollTo(0, 0);
    this.renderLeft();
    this.renderExp();
    this.setFb(this.fb);
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 말과 행동을 고르세요</b><span class="sb-d">정답을 맞히면 오른쪽에서 직접 해요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>이제 직접 해 보세요!</b>`;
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
    const items = this.checklist();
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-cap">할 일</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc(this.tip())}</div>
    </div>`;
  },
  refreshChecklist() {
    if (this.step !== 2) return;
    const card = document.querySelector('.s2-card');
    if (card) card.outerHTML = this.step2Html();
  },
  checklist() {
    const E = this.E, A = this.A;
    if (!E) return [];
    switch (E.type) {
      case 'feel': {
        const n = E.ok.filter(id => A.picked.indexOf(id) >= 0).length;
        return [
          { t: `마음 거울에 기분 비추기 (${n}/${E.ok.length})`, done: n >= E.ok.length },
          { t: E.speakBtn, done: A.spoke },
        ];
      }
      case 'opinion':
        return [
          { t: '내가 고를 것 톡 누르기', done: !!A.choice },
          { t: '이유 붙이기', done: A.reason != null },
          { t: '알맞은 말투로 전송하기', done: A.sent },
        ];
      case 'refuse':
        return [
          { t: '부탁 카드를 거절 카드로 밀어내기', done: A.pushed },
          { t: '대안 제안하기', done: A.alt != null },
        ];
      case 'gauge': {
        const tg = E.target || [3, 3];
        return [
          { t: '단호함 게이지를 적정선에 맞추기', done: A.gauge >= tg[0] && A.gauge <= tg[1] },
          { t: E.btn, done: A.said },
        ];
      }
      case 'distance':
        return [
          { t: '거리 슬라이더를 한 팔 거리로 옮기기', done: A.dist >= (E.min || 70) },
          { t: E.btn, done: A.said },
        ];
      case 'camera':
        return [
          { t: '손으로 셔터 가리기', done: A.covered },
          { t: '“찍고 싶지 않아요” 말하기', done: A.said },
        ];
      case 'aac': {
        const need = E.need || [], got = need.filter(id => A.aac.indexOf(id) >= 0).length;
        return [{ t: `태블릿에서 알맞은 카드 누르기 (${got}/${need.length})`, done: got >= need.length }];
      }
      case 'thinkcard': {
        const tk = A.tk, out = [];
        if (E.signals) {
          const need = E.signals.chips.filter(c => c.ok), got = need.filter(c => tk.sig.indexOf(c.id) >= 0).length;
          out.push({ t: `몸의 신호 알아차리기 (${got}/${need.length})`, done: got >= need.length });
        }
        out.push({ t: 'B · 자동생각 유형 고르기', done: !!tk.bType });
        out.push({ t: 'D · 반박 질문 고르기', done: tk.dPick != null });
        out.push({ t: 'E · 새 생각 문장 완성하기', done: tk.eDone });
        out.push({ t: '마음 온도 정하기 (4 → 2)', done: tk.moodSet });
        if (E.cooldown) out.push({ t: '‘잠깐 나갈게요’ 쿨다운 카드 고르기', done: !!tk.cool });
        return out;
      }
      default: return [];
    }
  },
  tip() {
    const E = this.E, A = this.A;
    if (!E) return '';
    if (this.expDone()) return '잘했어요! 이제 다음 문제로 넘어가요.';
    switch (E.type) {
      case 'feel': {
        const n = E.ok.filter(id => A.picked.indexOf(id) >= 0).length;
        if (n < E.ok.length) return '마음 거울을 보며 지금 내 기분에 이름을 붙여요.';
        return '이제 오른쪽 버튼을 눌러 상대에게 그대로 말해요.';
      }
      case 'opinion':
        if (!A.choice) return '오른쪽에서 내가 고를 것을 톡 눌러요.';
        if (A.reason == null) return '고른 것에 이유를 붙여요.';
        return '말투 세기를 맞추고 [전송]을 눌러요.';
      case 'refuse':
        if (!A.pushed) return '거절 카드를 부탁 카드 쪽으로 끌어다 놓거나, 카드를 눌러요.';
        return '이제 대안을 제안해요.';
      case 'gauge': {
        const tg = E.target || [3, 3];
        if (!(A.gauge >= tg[0] && A.gauge <= tg[1])) return '단호함 게이지를 적정선(▲)에 맞춰요.';
        return '좋아요! 이제 아래 버튼을 눌러 말해요.';
      }
      case 'distance':
        if (A.dist < (E.min || 70)) return '슬라이더를 움직여 한 팔 거리로 만들어요.';
        return '좋아요! 이제 아래 버튼을 눌러 말해요.';
      case 'camera':
        if (!A.covered) return '손으로 셔터를 가려요.';
        return '좋아요! 이제 선생님께 말해요.';
      case 'aac': {
        const need = E.need || [], got = need.filter(id => A.aac.indexOf(id) >= 0).length;
        return got ? '좋아요! 이 상황에 맞는 카드를 하나 더 눌러요.' : '태블릿에서 알맞은 카드를 눌러 큰 카드로 보여 줘요.';
      }
      case 'thinkcard': {
        const tk = A.tk;
        if (E.signals && !E.signals.chips.filter(c => c.ok).every(c => tk.sig.indexOf(c.id) >= 0)) return '몸에서 올라오는 신호 3개를 골라요.';
        if (!tk.bType) return '머릿속 생각은 어떤 유형인지 칩 하나를 골라요.';
        if (tk.dPick == null) return '스스로에게 물어볼 반박 질문을 하나 골라요.';
        if (!tk.eDone) return '새 생각 칩을 차례로 3개 눌러 문장을 완성해요.';
        if (!tk.moodSet) return '생각을 바꾸면 마음 온도가 어떻게 변할까요? 온도를 옮겨요.';
        if (E.cooldown && !tk.cool) return '터지기 직전, 무엇을 할지 골라요.';
        return '';
      }
      default: return '';
    }
  },

  /* ================= right column: 체험 무대 ================= */
  renderExp() {
    const el = document.getElementById('svBoard');
    if (el) el.innerHTML = this.expHtml();
  },
  expTag() {
    const E = this.E;
    if (!E) return '';
    const t = { feel: '마음 거울', opinion: '골라 말하기', refuse: '부탁 카드 밀어내기', gauge: '단호함 게이지', distance: '거리 슬라이더', camera: '카메라 셔터', aac: '태블릿 AAC', thinkcard: '생각 카드 뒤집기' };
    return t[E.type] || '직접 해 보기';
  },
  expHtml() {
    const E = this.E, A = this.A;
    if (!E) return '';
    const locked = this.step !== 2;
    const fn = this['exp_' + E.type];
    const body = fn ? fn.call(this) : '';
    return `<div class="exp t-${E.type} ${A.tone === 'bad' ? 'bad' : A.tone === 'good' ? 'good' : ''} ${locked ? 'locked' : ''}" id="expCard">
      <div class="exp-head">
        <span class="exp-title">✋ 직접 해 보기</span>
        <span class="exp-tag">${esc(this.expTag())}</span>
      </div>
      ${body}
      <div class="exp-lock"><div class="exl-card"><b>🔒 1단계를 맞히면 여기서 직접 해 볼 수 있어요</b><span>왼쪽에서 알맞은 말과 행동을 골라요.</span></div></div>
    </div>`;
  },

  /* ---------- 공용: 상대 얼굴 + 말풍선 + 내가 한 말 ---------- */
  chatHtml() {
    const A = this.A;
    const t = A.tone;
    return `<div class="ex-chat">
      <div class="ex-row in ${t === 'bad' ? 'bad' : t === 'good' ? 'good' : ''}">
        <div class="ex-av" style="background-image:url('${esc(A.avatar)}')"><span class="ex-face">${A.face}</span></div>
        <div class="ex-msg">
          <div class="em-top"><b>${esc(A.who)}</b><span class="em-lbl">${esc(A.faceLabel)}</span></div>
          <p>${esc(A.faceLine)}</p>
        </div>
      </div>
      ${this.mySays()}
    </div>`;
  },
  mySays() {
    const E = this.E, A = this.A;
    const out = (txt, tone) => `<div class="ex-row out ${tone || ''}"><div class="ex-msg"><div class="em-top"><b>나</b></div><p>${esc(txt)}</p></div></div>`;
    switch (E.type) {
      case 'feel': return A.spoke ? out(E.say) : '';
      case 'opinion': return A.sent ? out(E.say) : '';
      case 'refuse':
        if (A.alt != null) return out(E.alts[A.alt].t, 'alt');
        if (A.pushed && !A.pushAnim) return out(E.cards[A.refusal].t);
        return '';
      case 'gauge': return A.said ? out(E.say) : '';
      case 'distance': return A.said ? out(E.say) : '';
      case 'camera': return A.said ? out(E.say) : '';
      case 'aac': return A.said ? out(E.say) : '';
      default: return '';
    }
  },

  /* ================= S1 · feel ================= */
  exp_feel() {
    const E = this.E, A = this.A;
    const chosen = E.ok.filter(id => A.picked.indexOf(id) >= 0);
    const n = chosen.length, total = E.ok.length, all = n >= total;
    let mFace = '', mText = '아직 마음이 흐려요';
    if (n === 1) { const m = E.moods.find(x => x.id === chosen[0]); mFace = m.e; mText = '나는 지금 ' + m.t; }
    else if (n >= 2) { mFace = E.fullFace; mText = E.fullText; }
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-mirror ${all ? 'full' : ''}">
          <span class="mir-lbl"><img class="mir3d" src="img/3d/prop-mirror.webp" alt=""> 마음 거울</span>
          <span class="mir-face">${(A.spoke || mFace) ? pic3(A.spoke ? E.after.face : mFace, 'mir-face3d') : '<img class="ic3 mir-wait" src="img/3d/prop-mirror.webp" alt="" draggable="false">'}</span>
          <span class="mir-txt">${esc(A.spoke ? E.say : mText)}</span>
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.mirrorQ)} <em class="${all ? 'ok' : ''}">${n}/${total}</em></div>
      <div class="mood-grid">${E.moods.map(m => {
        const on = A.picked.indexOf(m.id) >= 0;
        return `<button class="mood-btn ${on ? 'on' : ''} ${A.wrongId === m.id ? 'wrong' : ''}" onclick="SIT.mood('${m.id}')" aria-pressed="${on}">
          <span class="mb-e">${pic3(m.e)}</span><b>${esc(m.t)}</b><i>${on ? '✓' : ''}</i></button>`;
      }).join('')}</div>
      <button class="ex-primary ${(!all || A.spoke) ? (A.spoke ? 'done' : 'off') : ''}" onclick="SIT.feelSpeak()">${A.spoke ? '✓ 말했어요!' : '🗣️ ' + esc(E.speakBtn)}</button>
    </div>`;
  },
  mood(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.spoke || A.picked.indexOf(id) >= 0) return;
    const m = E.moods.find(x => x.id === id);
    if (!m) return;
    if (E.ok.indexOf(id) < 0) {
      A.wrongId = id;
      this.expWrong(m.fb || '지금 내 마음에 맞는 기분을 골라요.', id);
      return;
    }
    this.resetTone();
    A.picked.push(id);
    Snd.pop();
    const all = E.ok.every(k => A.picked.indexOf(k) >= 0);
    if (all) Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb(all ? { kind: 'hint', text: '마음 거울에 지금 내 기분이 비쳤어요! 이제 그대로 말해요.' } : { kind: 'hint', text: '좋아요! 기분을 하나 더 찾아봐요.' });
  },
  feelSpeak() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.spoke) return;
    const all = E.ok.every(k => A.picked.indexOf(k) >= 0);
    if (!all) { Snd.tap(); this.setFb({ kind: 'hint', text: '마음 거울에 기분을 먼저 비춰요.' }); return; }
    this.resetTone();
    A.spoke = true;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '말했어요! “' + E.say + '”', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S2 · opinion ================= */
  exp_opinion() {
    const E = this.E, A = this.A;
    const choice = E.choices.find(c => c.id === A.choice);
    const reason = A.reason != null ? E.reasons[A.reason] : null;
    const tg = E.target || [1, 2];
    const L = window.L08_DIAL[A.toneVal];
    const toneOk = A.toneVal >= tg[0] && A.toneVal <= tg[1];
    const showReason = !!(choice && choice.ok);
    const showSend = !!(reason && reason.ok);
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-sayprev ${A.sent ? 'sent' : ''}">
          <span class="sp-lbl">💬 내 말 조립</span>
          <span class="sp-chip main ${choice ? 'on' : ''}">${choice ? choice.e + ' ' + esc(choice.t) : '무엇을 고를까요?'}</span>
          <span class="sp-chip why ${reason ? 'on' : ''}">${reason ? esc(reason.t) : '이유를 붙여요'}</span>
          <span class="sp-tone" id="spTone">${A.sent ? '전송 완료 ✓' : L.emoji + ' ' + esc(L.label)}</span>
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.choiceQ)} <em class="${choice ? 'ok' : ''}">${choice ? '골랐어요 ✓' : '톡 누르기'}</em></div>
      <div class="pick-row">${E.choices.map(c => `<button class="pick-card ${A.choice === c.id ? 'on' : ''} ${A.wrongId === c.id ? 'wrong' : ''}" onclick="SIT.opPick('${c.id}')">
        <span class="pc-e">${pic3(c.e)}</span><b>${esc(c.t)}</b><small>${esc(c.sub)}</small></button>`).join('')}</div>
      ${showReason ? `
      <div class="ex-q"><span>2</span>${esc(E.reasonQ)} <em class="${reason ? 'ok' : ''}">${reason ? '붙였어요 ✓' : '하나 고르기'}</em></div>
      <div class="reason-list">${E.reasons.map((r, i) => `<button class="reason-btn ${A.reason === i ? 'on' : ''} ${A.wrongId === 'r' + i ? 'wrong' : ''}" onclick="SIT.opReason(${i})">${esc(r.t)}</button>`).join('')}</div>` : ''}
      ${showSend ? `
      <div class="ex-q"><span>3</span>${esc(E.toneQ)} <em id="toneState" class="${toneOk ? 'ok' : ''}">${toneOk ? '알맞은 말투 ✓' : '세기 맞추기'}</em></div>
      <div class="tone-box">
        <div class="tone-top"><span class="tone-face" id="toneFace">${L.emoji}</span><span><b id="toneLabel">${esc(L.label)}</b><small id="toneSub">${esc(L.sub)}</small></span></div>
        <input type="range" class="dial-range" id="exTone" min="0" max="4" step="1" value="${A.toneVal}" oninput="SIT.opTone(this.value)" aria-label="말투 세기">
        <div class="dial-ticks" id="toneTicks">${['참아요', '부드럽게', '싫어요', '단호하게', '화내요'].map((t, i) => `<span class="${i === A.toneVal ? 'on' : ''}" data-n="${i}">${t}</span>`).join('')}</div>
      </div>
      <button class="ex-primary ${A.sent ? 'done' : ''}" onclick="SIT.opSend()">${A.sent ? '✓ 전송했어요!' : '📨 ' + esc(E.sendLabel || '전송')}</button>` : ''}
    </div>`;
  },
  opPick(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.sent || A.choice) return;
    const c = E.choices.find(x => x.id === id);
    if (!c) return;
    if (!c.ok) { A.wrongId = id; this.expWrong(c.fb || '내가 고르고 싶은 것을 골라요.', id); return; }
    this.resetTone();
    A.choice = id;
    Snd.pop();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '좋아요! 이제 이유를 붙여요.' });
  },
  opReason(i) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.sent || A.reason != null) return;
    const r = E.reasons[i]; if (!r) return;
    if (!r.ok) { A.wrongId = 'r' + i; this.expWrong(r.fb || '이유로 알맞지 않아요.', 'r' + i); return; }
    this.resetTone();
    A.reason = i;
    Snd.pop();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '이유를 붙였어요! 이제 말투 세기를 맞추고 [전송]을 눌러요.' });
  },
  opTone(v) {
    if (this.step !== 2 || this.A.sent) return;
    const E = this.E, A = this.A;
    v = Math.max(0, Math.min(4, +v || 0));
    A.toneVal = v;
    const L = window.L08_DIAL[v], tg = E.target || [1, 2];
    const f = document.getElementById('toneFace'); if (f) f.textContent = L.emoji;
    const lb = document.getElementById('toneLabel'); if (lb) lb.textContent = L.label;
    const sb = document.getElementById('toneSub'); if (sb) sb.textContent = L.sub;
    const sp = document.getElementById('spTone'); if (sp) sp.textContent = L.emoji + ' ' + L.label;
    const st = document.getElementById('toneState');
    if (st) {
      const ok = v >= tg[0] && v <= tg[1];
      st.textContent = ok ? '알맞은 말투 ✓' : '세기 맞추기';
      st.className = ok ? 'ok' : '';
    }
    document.querySelectorAll('#toneTicks span').forEach(t => t.classList.toggle('on', +t.getAttribute('data-n') === v));
  },
  opSend() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.sent) return;
    if (!A.choice || A.reason == null) { Snd.tap(); this.setFb({ kind: 'hint', text: '내가 고를 것과 이유를 먼저 골라요.' }); return; }
    const tg = E.target || [1, 2];
    if (A.toneVal < tg[0]) { this.expWrong(E.weak || '너무 약해요! 조용히 참으면 내 생각이 전해지지 않아요. 한 단계 더 분명하게 옮겨요.'); return; }
    if (A.toneVal > tg[1]) { this.expWrong(E.strong || '너무 세요! 화를 내면 친구가 다칠 수 있어요. 한 단계 낮춰요.'); return; }
    this.resetTone();
    A.sent = true;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '전송했어요! “' + E.say + '”', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S3 · refuse ================= */
  exp_refuse() {
    const E = this.E, A = this.A;
    const ref = A.refusal != null ? E.cards[A.refusal] : null;
    let scene = '';
    if (A.pushed) {
      if (A.pushAnim && ref) {
        scene = `<div class="ex-reqcard pushed"><span class="rc-tag">📩 부탁 카드 · ${esc(A.who)}</span><p class="rc-txt">“${esc(E.request)}”</p></div>`;
      } else if (ref) {
        scene = `<div class="ex-refcard"><span>🙅 내가 보낸 거절 카드</span><b>${esc(ref.t)}</b></div>`;
      }
    } else {
      scene = `<div class="ex-reqcard" id="exReq"><span class="rc-tag">📩 부탁 카드 · ${esc(A.who)}</span><p class="rc-txt">“${esc(E.request)}”</p><small class="rc-hint">거절 카드를 이쪽으로 밀거나 눌러요</small></div>`;
    }
    return `
    <div class="exp-stage">
      <div class="ex-scene">${scene}</div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      ${!A.pushed ? `
        <div class="ex-q"><span>1</span>${esc(E.refuseQ || '부탁 카드를 거절 카드로 밀어내요')} <em>누르기 / 끌기</em></div>
        <div class="card-bank" id="cardBank">${E.cards.map((c, i) => `<button class="ref-card ${A.wrongId === i ? 'wrong' : ''}" data-i="${i}" onpointerdown="SIT.refDown(event,${i})" onclick="SIT.refClick(${i})">${esc(c.t)}<i>밀기</i></button>`).join('')}</div>
      ` : A.alt == null ? `
        <div class="ex-q"><span>2</span>${esc(E.altQ || '대안을 제안해요')}</div>
        <div class="card-bank">${E.alts.map((a, i) => `<button class="ref-card alt ${A.wrongId === 'a' + i ? 'wrong' : ''}" onclick="SIT.altPick(${i})">${esc(a.t)}</button>`).join('')}</div>
      ` : `
        <div class="ex-donebox">✓ 거절 카드를 보냈어요. 대안까지 제안했어요!</div>
      `}
    </div>`;
  },
  refDown(e, i) {
    if (this.step !== 2 || this.finished || this.A.pushed) return;
    if (e.button != null && e.button !== 0) return;
    const el = e.currentTarget;
    this._drag = { i: i, x: e.clientX, y: e.clientY, moved: false, el: el };
    el.classList.add('holding');
  },
  refMove(e) {
    const d = this._drag; if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.moved = true;
    if (!d.moved) return;
    this._drag.lx = e.clientX; this._drag.ly = e.clientY;
    if (d.el) { d.el.classList.add('dragging'); d.el.style.transform = 'translate(' + (e.clientX - d.x) + 'px,' + (e.clientY - d.y) + 'px)'; }
    const req = document.getElementById('exReq');
    if (req) {
      const r = req.getBoundingClientRect();
      const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      req.classList.toggle('over', over && d.i != null);
    }
  },
  refUp(e) {
    const d = this._drag; if (!d) return;
    this._drag = null;
    if (d.el) { d.el.classList.remove('dragging', 'holding'); d.el.style.transform = ''; }
    const req = document.getElementById('exReq');
    if (req) req.classList.remove('over');
    if (!d.moved) return;
    this._suppressClick = true;
    this.later(() => { this._suppressClick = false; }, 60);
    let over = false;
    if (req && e) {
      const r = req.getBoundingClientRect();
      over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }
    if (over) this.refPick(d.i);
  },
  refClick(i) {
    if (this._suppressClick) { this._suppressClick = false; return; }
    this.refPick(i);
  },
  refPick(i) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.pushed) return;
    const c = E.cards[i]; if (!c) return;
    if (!c.ok) { A.wrongId = i; this.expWrong(c.fb || '이 카드는 거절로 알맞지 않아요.'); return; }
    this.resetTone();
    A.refusal = i; A.pushed = true; A.pushAnim = true;
    const pd = E.pushDone || { face: '😮', label: '잠시 멈칫', line: '“아… 응.”' };
    A.tone = 'calm';
    A.face = pd.face; A.faceLabel = pd.label; A.faceLine = pd.line;
    this.setCalm(pd.face, pd.label, pd.line);
    Snd.pop(); Snd.ok();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '부탁 카드를 밀어냈어요! 이제 대안을 제안해요.' });
    const A2 = A;
    this.later(() => { if (this.A === A2 && A2.pushed) { A2.pushAnim = false; this.renderExp(); } }, 600);
  },
  altPick(i) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.alt != null || !A.pushed) return;
    const a = E.alts[i]; if (!a) return;
    if (!a.ok) { A.wrongId = 'a' + i; this.expWrong(a.fb || '대안으로 알맞지 않아요.'); return; }
    this.resetTone();
    A.alt = i;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '거절하고 대안까지 제안했어요!', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S4 · gauge ================= */
  exp_gauge() {
    const E = this.E, A = this.A;
    const tg = E.target || [3, 3];
    const inTgt = A.gauge >= tg[0] && A.gauge <= tg[1];
    const L = window.L08_DIAL[A.gauge];
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-pranks ${A.said ? 'gone' : ''}">
          ${E.pranks.map((p, i) => `<span class="prank p${i}" style="--i:${i}"><em>${p.e}</em>${esc(p.t)}</span>`).join('')}
          ${A.said ? '<span class="prank-clear">✨ 장난이 사라졌어요</span>' : ''}
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.gaugeQ || '단호함 게이지를 딱 적정선에 맞춰요')} <em id="gState" class="${inTgt ? 'ok' : ''}">${inTgt ? '적정선 ✓' : '적정선에 맞춰요'}</em></div>
      <div class="gauge-box ${inTgt ? 'ok' : ''}" id="gaugeBox">
        <div class="g-top">
          <div class="g-face" id="gFace">${L.emoji}</div>
          <div class="g-meta"><b id="gLabel">${esc(L.label)}</b><small id="gSub">${esc(L.sub)}</small></div>
        </div>
        <input type="range" class="g-range" id="gRange" min="0" max="4" step="1" value="${A.gauge}" oninput="SIT.gaugeInput(this.value)" aria-label="단호함 게이지" ${A.said ? 'disabled' : ''}>
        <div class="dial-ticks" id="gTicks">${['참아요', '부드럽게', '분명하게', '단호하게', '화내요'].map((t, i) => `<span class="${i === A.gauge ? 'on' : ''} ${i >= tg[0] && i <= tg[1] ? 'tgt' : ''}" data-n="${i}">${t}</span>`).join('')}</div>
      </div>
      <button class="ex-primary ${A.said ? 'done' : ''}" onclick="SIT.gaugeSay()">${A.said ? '✓ 말했어요!' : '🗣️ ' + esc(E.btn)}</button>
    </div>`;
  },
  gaugeInput(v) {
    if (this.step !== 2 || this.A.said) return;
    const E = this.E, A = this.A;
    v = Math.max(0, Math.min(4, +v || 0));
    const tg = E.target || [3, 3];
    const wasOk = A.gauge >= tg[0] && A.gauge <= tg[1];
    A.gauge = v;
    const L = window.L08_DIAL[v];
    const inTgt = v >= tg[0] && v <= tg[1];
    if (inTgt && !wasOk) this.setFb({ kind: 'hint', text: '적정선에 맞췄어요! 이제 아래 버튼을 눌러 말해요.' });
    const f = document.getElementById('gFace'); if (f) f.textContent = L.emoji;
    const lb = document.getElementById('gLabel'); if (lb) lb.textContent = L.label;
    const sb = document.getElementById('gSub'); if (sb) sb.textContent = L.sub;
    const bg = document.getElementById('gaugeBox'); if (bg) bg.classList.toggle('ok', inTgt);
    const st = document.getElementById('gState');
    if (st) { st.textContent = inTgt ? '적정선 ✓' : '적정선에 맞춰요'; st.className = inTgt ? 'ok' : ''; }
    document.querySelectorAll('#gTicks span').forEach(t => t.classList.toggle('on', +t.getAttribute('data-n') === v));
    this.refreshChecklist();
  },
  gaugeSay() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.said) return;
    const tg = E.target || [3, 3];
    if (A.gauge < tg[0]) { this.expWrong(E.weak || '너무 약해요! 참거나 웃어넘기면 친구는 장난인 줄 알아요. 한 단계 더 단호하게 옮겨요.'); return; }
    if (A.gauge > tg[1]) { this.expWrong(E.strong || '너무 세요! 화를 내면 다툼이 커져요. 한 단계 낮춰요.'); return; }
    this.resetTone();
    A.said = true;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '“' + E.say + '”', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S5a · distance ================= */
  exp_distance() {
    const E = this.E, A = this.A;
    const min = E.min || 70;
    const ok = A.dist >= min;
    const person = E.mode !== 'hand';
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-field ${person ? 'person photo' : 'hand'} ${ok ? 'ok' : ''}">
          <div class="ex-me"><img class="ic3 ex-me3d" src="img/3d/person-me.webp" alt="나" draggable="false"><small>나</small></div>
          ${person
            ? `<div class="ex-friend" id="exFriend" style="background-image:url('${esc(this.sit.avatar)}')"><span>${A.face}</span></div>`
            : `<div class="ex-hand" id="exHand"><img class="hand3d" src="img/3d/prop-hand-stop.webp" alt="손바닥 멈춤 신호" draggable="false"></div>`}
          <span class="ex-dstate" id="dState">${ok ? esc(E.okTxt || '한 팔 거리 ✓') : esc(E.nearTxt || '너무 가까워요!')}</span>
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.distQ)} <em id="dState2" class="${ok ? 'ok' : ''}">${ok ? '한 팔 거리 ✓' : '너무 가까워요!'}</em></div>
      <div class="dist-box">
        <input type="range" class="dial-range" id="distRange" min="0" max="100" step="1" value="${A.dist}" oninput="SIT.distInput(this.value)" aria-label="거리 슬라이더" ${A.said ? 'disabled' : ''}>
        <div class="dist-ticks"><span>너무 가까움</span><span class="ok">한 팔 거리 ✓</span></div>
      </div>
      <button class="ex-primary ${A.said ? 'done' : ''}" onclick="SIT.distSay()">${A.said ? '✓ 말했어요!' : '🗣️ ' + esc(E.btn)}</button>
    </div>`;
  },
  distInput(v) {
    if (this.step !== 2 || this.A.said) return;
    const E = this.E, A = this.A;
    v = Math.max(0, Math.min(100, +v || 0));
    const min = E.min || 70;
    const wasOk = A.dist >= min;
    A.dist = v;
    const ok = v >= min;
    if (ok && !wasOk) this.setFb({ kind: 'hint', text: '한 팔 거리예요! 이제 아래 버튼을 눌러 말해요.' });
    const f = document.getElementById('exFriend');
    if (f) f.style.transform = 'translateX(' + (v * 1.05).toFixed(1) + 'px) scale(' + (1.28 - v * 0.0036).toFixed(3) + ')';
    const h = document.getElementById('exHand');
    if (h) h.style.transform = 'translateX(' + (v * 1.15).toFixed(1) + 'px) rotate(' + (-v * 0.12).toFixed(1) + 'deg)';
    const fld = document.querySelector('.ex-field'); if (fld) fld.classList.toggle('ok', ok);
    const ds = document.getElementById('dState'); if (ds) ds.textContent = ok ? (E.okTxt || '한 팔 거리 ✓') : (E.nearTxt || '너무 가까워요!');
    const ds2 = document.getElementById('dState2'); if (ds2) { ds2.textContent = ok ? '한 팔 거리 ✓' : '너무 가까워요!'; ds2.className = ok ? 'ok' : ''; }
    this.refreshChecklist();
  },
  distSay() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.said) return;
    if (A.dist < (E.min || 70)) { this.expWrong(E.far || '아직 너무 가까워요! 슬라이더를 한 팔 거리로 옮겨요.'); return; }
    this.resetTone();
    A.said = true;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '“' + E.say + '”', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S5b · camera ================= */
  exp_camera() {
    const E = this.E, A = this.A;
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-view">
          <div class="vf ${A.covered ? 'covered' : ''} ${A.said ? 'stopped' : ''}">
            <span class="vf-rec">${A.said ? '■ 촬영 취소' : (A.covered ? '<img class="mini3d" src="img/3d/prop-hand-stop.webp" alt=""> 가림!' : '● REC')}</span>
            <span class="vf-people"><img class="vf-people3d" src="img/3d/prop-people-group.webp" alt="단체 사진 속 친구들" draggable="false"></span>
            ${A.covered ? '<span class="vf-hand"><img class="vf-hand3d" src="img/3d/prop-hand-stop.webp" alt="손으로 셔터 가림" draggable="false"></span>' : ''}
            <span class="vf-cap">${A.said ? '사진을 찍지 않았어요' : (A.covered ? '셔터를 손으로 가렸어요' : '단체 사진 찍는 중…')}</span>
            <span class="vf-shutter"><img class="vf-shutter3d" src="img/3d/${A.covered ? 'prop-hand-stop' : 'prop-camera'}.webp" alt="${A.covered ? '손' : '카메라'}" draggable="false"></span>
          </div>
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.coverQ || '셔터를 손으로 가려요')} <em class="${A.covered ? 'ok' : ''}">${A.covered ? '가렸어요 ✓' : '아직 촬영 중'}</em></div>
      <button class="cam-btn ${A.covered ? 'on' : ''}" onclick="SIT.camCover()">${A.covered ? '✓ 손으로 가렸어요' : '<img class="mini3d" src="img/3d/prop-hand-stop.webp" alt=""> ' + esc(E.coverBtn || '손으로 셔터 가리기')}</button>
      <div class="ex-q"><span>2</span>${esc(E.sayQ || '선생님께 말해요')} <em class="${A.said ? 'ok' : ''}">${A.said ? '말했어요 ✓' : '말하기'}</em></div>
      <button class="ex-primary ${A.said ? 'done' : (!A.covered ? 'off' : '')}" onclick="SIT.camRefuse()">${A.said ? '✓ 말했어요!' : '🙅 ' + esc(E.refBtn)}</button>
    </div>`;
  },
  camCover() {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    if (A.covered || A.said) return;
    this.resetTone();
    A.covered = true;
    Snd.pop(); Snd.tap();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '셔터를 손으로 가렸어요! 이제 선생님께 찍고 싶지 않다고 말해요.' });
  },
  camRefuse() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.said) return;
    if (!A.covered) { Snd.tap(); this.setFb({ kind: 'hint', text: E.needCoverFirst || '먼저 손으로 셔터를 가려서 촬영을 멈춰요.' }); return; }
    this.resetTone();
    A.said = true;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: '“' + E.say + '”', sub: E.after.line });
    this.checkComplete();
  },

  /* ================= S6 · aac ================= */
  exp_aac() {
    const E = this.E, A = this.A;
    const need = E.need || [];
    const got = need.filter(id => A.aac.indexOf(id) >= 0).length;
    const card = A.shown ? (window.L08_AAC || []).find(c => c.id === A.shown) : null;
    return `
    <div class="exp-stage">
      <div class="ex-scene">
        <div class="ex-bigcard ${card ? 'on' : ''} ${A.said ? 'done' : ''}">
          ${card ? `<span class="bc-ico">${card.icon}</span><b>${esc(card.name)}</b><small>${esc(card.sub)}</small>` : '<span class="bc-empty">태블릿 카드를 누르면<br>여기에 크게 보여요</span>'}
        </div>
      </div>
      ${this.chatHtml()}
    </div>
    <div class="exp-ctrl">
      <div class="ex-q"><span>1</span>${esc(E.tabQ || '태블릿에서 알맞은 카드를 눌러요')} <em class="${got >= need.length ? 'ok' : ''}">${got}/${need.length}</em></div>
      <div class="tablet">
        <div class="tb-bar"><span>💬 내 마음을 알려요</span><i>${got}/${need.length}</i></div>
        <div class="aac-grid">${(window.L08_AAC || []).map(c => {
          const on = A.aac.indexOf(c.id) >= 0;
          return `<button class="aac-card ${on ? 'on' : ''} ${A.wrongId === c.id ? 'wrong' : ''}" onclick="SIT.aacTap('${c.id}')" aria-pressed="${on}">
            <span class="aac-ico">${c.icon}</span><b>${esc(c.name)}</b><span class="aac-tick">${on ? '✓' : ''}</span></button>`;
        }).join('')}</div>
      </div>
    </div>`;
  },
  aacTap(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A;
    if (A.said) return;
    const need = E.need || [];
    if (need.indexOf(id) < 0) {
      const s = this.sit, msg = (s.aac && s.aac.wrong && s.aac.wrong[id]) || '이 상황에 맞지 않는 카드예요. 다시 살펴봐요.';
      A.wrongId = id;
      this.expWrong(msg, id);
      return;
    }
    const already = A.aac.indexOf(id) >= 0;
    this.resetTone();
    if (!already) A.aac.push(id);
    A.shown = id;
    Snd.ping(); Snd.pop();
    speakCard(id);
    const all = need.every(k => A.aac.indexOf(k) >= 0);
    if (all) {
      A.said = true;
      this.applyAfter();
      Snd.ok(); Snd.love();
      this.renderExp(); this.refreshChecklist();
      this.setFb({ kind: 'ok', text: '큰 카드로 내 마음을 보여 줬어요!', sub: E.after.line });
      this.checkComplete();
      return;
    }
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '카드를 보여 줬어요! 이 상황에 맞는 카드를 하나 더 눌러요.' });
  },

  /* ================= 신규 · thinkcard (REBT 생각 카드 뒤집기) ================= */
  exp_thinkcard() {
    const E = this.E, A = this.A, tk = A.tk;
    const sigChips = E.signals ? E.signals.chips : null;
    const sigNeed = sigChips ? sigChips.filter(c => c.ok) : [];
    const sigGot = sigNeed.filter(c => tk.sig.indexOf(c.id) >= 0).length;
    const sigDone = !sigChips || sigGot >= sigNeed.length;
    const bT = tk.bType ? E.b.types.find(t => t.id === tk.bType) : null;
    const dPick = tk.dPick != null ? E.d[tk.dPick] : null;
    const eDone = tk.eDone;
    const eChips = E.e.bank.filter(c => tk.e.indexOf(c.id) < 0);
    const m = TK_MOOD[tk.mood];
    const wId = A.wrongId || '';

    const steps = [];
    if (sigChips) steps.push({ k: 'sig', t: '① 몸의 신호', done: sigDone });
    steps.push({ k: 'b', t: '② 생각 유형', done: !!tk.bType });
    steps.push({ k: 'd', t: '③ 반박 질문', done: tk.dPick != null });
    steps.push({ k: 'e', t: '④ 새 생각', done: eDone });
    steps.push({ k: 'mood', t: '⑤ 마음 온도', done: tk.moodSet });
    if (E.cooldown) steps.push({ k: 'cool', t: '⑥ 쿨다운 카드', done: !!tk.cool });
    const act = steps.find(s => !s.done);
    const actK = act ? act.k : '';

    let ctrl = '';
    if (actK === 'sig') {
      ctrl = `
      <div class="ex-q"><span>1</span>${esc(E.signals.q)} <em class="${sigDone ? 'ok' : ''}">${sigGot}/${sigNeed.length}</em></div>
      <div class="mood-grid tk-siggrid">${sigChips.map(c => {
        const on = tk.sig.indexOf(c.id) >= 0;
        return `<button class="mood-btn ${on ? 'on' : ''} ${wId === 'sig:' + c.id ? 'wrong' : ''}" onclick="SIT.tkSig('${c.id}')" aria-pressed="${on}">
          <span class="mb-e">${pic3(c.e)}</span><b>${esc(c.t)}</b><i>${on ? '✓' : ''}</i></button>`;
      }).join('')}</div>`;
    } else if (actK === 'b') {
      ctrl = `
      <div class="ex-q"><span>2</span>이 생각은 어떤 유형일까요? <em class="${bT ? 'ok' : ''}">${bT ? bT.e + ' ' + esc(bT.t) : '4개 중 하나'}</em></div>
      <div class="tk-types">${E.b.types.map(t => `<button class="tk-type ${tk.bType === t.id ? 'on' : ''} ${wId === 'b:' + t.id ? 'wrong' : ''}" onclick="SIT.tkB('${t.id}')">
        <span class="tt-e">${pic3(t.e)}</span><b>${esc(t.t)}</b><small>${esc(t.sub)}</small></button>`).join('')}</div>`;
    } else if (actK === 'd') {
      ctrl = `
      <div class="ex-q"><span>3</span>${esc(E.dQ || '스스로에게 물어볼 반박 질문을 하나 골라요')} <em>3개 중 하나</em></div>
      <div class="tk-ds">${E.d.map((d, i) => `<button class="tk-d" onclick="SIT.tkD(${i})">❓ ${esc(d.t)}</button>`).join('')}</div>`;
    } else if (actK === 'e') {
      ctrl = `
      <div class="ex-q"><span>4</span>${esc(E.eQ || '새 생각 칩을 차례로 눌러 문장을 완성해요')} <em class="${eDone ? 'ok' : ''}">${tk.e.length}/3</em></div>
      <div class="tk-tray">${[0, 1, 2].map(i => {
        const id = tk.e[i];
        const c = id ? E.e.bank.find(x => x.id === id) : null;
        return `<span class="tk-slot ${c ? 'on' : ''}">${c ? esc(c.t) : (i + 1) + '칸'}</span>`;
      }).join('<i class="tk-plus">+</i>')}</div>
      <div class="tk-ebank">${eChips.map(c => `<button class="tk-chip ${wId === 'e:' + c.id ? 'wrong' : ''}" onclick="SIT.tkE('${c.id}')">${esc(c.t)}</button>`).join('')}</div>`;
    } else if (actK === 'mood') {
      ctrl = `
      <div class="ex-q"><span>5</span>생각을 바꾸니 마음 온도는? <em id="tkMoodState" class="${tk.moodSet ? 'ok' : ''}">${tk.moodSet ? '4 → ' + tk.mood : '생각 전 4'}</em></div>
      <div class="tk-mood ${tk.moodSet ? 'ok' : ''}">
        <div class="tk-mface" id="tkMoodFace">${pic3(m.e)}</div>
        <div class="tk-mmeta"><b id="tkMoodLab">지금 마음 온도 ${tk.mood}</b><small id="tkMoodSub">${esc(m.t)}</small></div>
        <div class="tk-mprev">생각 전 <b>4</b> → 지금 <b id="tkMoodNow">${tk.mood}</b></div>
      </div>
      <input type="range" class="dial-range" id="tkMood" min="0" max="4" step="1" value="${tk.mood}" oninput="SIT.tkMood(this.value)" aria-label="마음 온도" ${tk.moodSet ? 'disabled' : ''}>
      <div class="dial-ticks">${TK_MOOD.map((x, i) => `<span class="${i === tk.mood ? 'on' : ''}" data-n="${i}">${esc(TK_TICKS[i])}</span>`).join('')}</div>
      <button class="ex-primary ${tk.moodSet ? 'done' : ''}" onclick="SIT.tkMoodSet()">${tk.moodSet ? '✓ 온도 정했어요' : '🌡️ 이 온도로 정하기'}</button>`;
    } else if (actK === 'cool') {
      ctrl = `
      <div class="ex-q"><span>6</span>${esc(E.cooldown.q)} <em>4개 중 하나</em></div>
      <div class="tk-cools">${E.cooldown.opts.map(o => `<button class="tk-coolopt ${wId === 'cool:' + o.id ? 'wrong' : ''}" onclick="SIT.tkCool('${o.id}')"><span>${pic3(o.e)}</span><b>${esc(o.t)}</b></button>`).join('')}</div>`;
    } else {
      ctrl = `<div class="ex-donebox">✓ 생각 카드를 뒤집었어요. 새 생각으로 마음이 조금 가라앉았어요!</div>`;
    }

    let stage = '';
    if (sigChips && !sigDone) {
      stage = `<div class="tk-sigvis">
        <div class="tk-bodyfig"><img class="tk-body3d" src="img/3d/prop-body-signal.webp" alt="몸이 보내는 신호를 보여 주는 학생" draggable="false"><span class="tk-aura"><img class="aura3d" src="img/3d/sig-heart-pounding.webp" alt="" draggable="false"><img class="aura3d" src="img/3d/sig-fist-clenched.webp" alt="" draggable="false"><img class="aura3d" src="img/3d/sig-face-hot.webp" alt="" draggable="false"></span></div>
        <div class="tk-sigmsg"><b>몸이 먼저 보내는 신호</b><span>화가 터지기 직전, 내 몸에서 어떤 신호가 올라오나요?</span></div>
      </div>`;
    } else {
      stage = `
      <div class="tk-card tk-a">
        <span class="tk-tag">${esc(E.a.tag)}</span>
        <p class="tk-txt">${esc(E.a.text)}</p>
      </div>
      <div class="tk-flow" aria-hidden="true">➡</div>
      <div class="tk-card tk-b ${eDone ? 'flipped' : ''}">
        <div class="tk-inner">
          <div class="tk-face tk-front">
            <span class="tk-tag">${esc(E.b.tag)}</span>
            <p class="tk-txt">${esc(E.b.text)}</p>
            <span class="tk-typechip ${bT ? 'on' : ''}">${bT ? bT.e + ' ' + esc(bT.t) : '유형을 골라요'}</span>
          </div>
          <div class="tk-face tk-back">
            <span class="tk-tag">E · 새 생각</span>
            <p class="tk-txt">${esc(E.e.sentence)}</p>
            <span class="tk-typechip on">🌡️ 마음 온도 ${tk.moodSet ? ('4 → ' + tk.mood) : (tk.mood + ' · 생각 전 4')}</span>
          </div>
        </div>
      </div>
      ${dPick ? `<div class="tk-dnote">💬 ${esc(dPick.re)}</div>` : ''}
      ${tk.cool && E.cooldown ? `<div class="tk-coolcard"><span>${E.cooldown.card.e}</span><b>${esc(E.cooldown.card.t)}</b><small>${esc(E.cooldown.card.sub)}</small></div>` : ''}`;
    }

    return `
    <div class="exp-stage tk-stage">
      <div class="tk-wrap">${stage}</div>
    </div>
    <div class="exp-ctrl tk-ctrl">
      <div class="tk-prog">${steps.map(s => `<span class="tk-step ${s.done ? 'done' : ''} ${act && act.k === s.k ? 'now' : ''}">${s.done ? '✓ ' : ''}${esc(s.t)}</span>`).join('')}</div>
      ${ctrl}
    </div>`;
  },
  tkSig(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (!E.signals || tk.sig.indexOf(id) >= 0) return;
    const c = E.signals.chips.find(x => x.id === id); if (!c) return;
    if (!c.ok) { A.wrongId = 'sig:' + id; this.expWrong(c.fb || '몸의 신호를 다시 찾아봐요.', 'sig:' + id); return; }
    this.resetTone();
    tk.sig.push(id);
    Snd.pop();
    const need = E.signals.chips.filter(x => x.ok);
    const all = need.every(x => tk.sig.indexOf(x.id) >= 0);
    if (all) Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb(all ? { kind: 'hint', text: E.signals.okMsg } : { kind: 'hint', text: '좋아요! 몸의 신호를 하나 더 찾아봐요.' });
  },
  tkB(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (tk.bType) return;
    const t = E.b.types.find(x => x.id === id); if (!t) return;
    if (!t.ok) { A.wrongId = 'b:' + id; this.expWrong(t.fb || '다시 살펴봐요.', 'b:' + id); return; }
    this.resetTone();
    tk.bType = id;
    Snd.pop(); Snd.ok();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: E.bOkMsg, sub: '이제 스스로에게 반박 질문을 던져 봐요.' });
  },
  tkD(i) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (tk.dPick != null) return;
    const d = E.d[i]; if (!d) return;
    this.resetTone();
    tk.dPick = i;
    Snd.pop(); Snd.ok();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: E.dOkMsg, sub: d.re });
  },
  tkE(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (tk.eDone || tk.e.indexOf(id) >= 0) return;
    const c = E.e.bank.find(x => x.id === id); if (!c) return;
    if (!c.ok) { A.wrongId = 'e:' + id; this.expWrong(c.fb || '새 생각에 맞지 않아요.', 'e:' + id); return; }
    if (id !== E.e.okIds[tk.e.length]) {
      A.wrongId = 'e:' + id;
      this.expWrong('문장 차례를 다시 봐요. 지금은 ' + (tk.e.length + 1) + '번째 칸에 알맞은 말을 골라요.', 'e:' + id);
      return;
    }
    this.resetTone();
    tk.e.push(id);
    Snd.pop();
    if (tk.e.length >= E.e.okIds.length) {
      tk.eDone = true;
      Snd.ok(); Snd.love();
      this.renderExp(); this.refreshChecklist();
      this.setFb({ kind: 'ok', text: '생각 카드를 뒤집었어요! “' + E.e.sentence + '”', sub: '같은 일도 어떤 생각을 하느냐에 따라 마음이 달라질 수 있어요.' });
      return;
    }
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'hint', text: '좋아요! 다음 칸에 이어 붙여요.' });
  },
  tkMood(v) {
    if (this.step !== 2 || this.A.tk.moodSet) return;
    const tk = this.A.tk;
    v = Math.max(0, Math.min(4, +v || 0));
    tk.mood = v;
    const m = TK_MOOD[v];
    const f = document.getElementById('tkMoodFace'); if (f) f.innerHTML = pic3(m.e);
    const lb = document.getElementById('tkMoodLab'); if (lb) lb.textContent = '지금 마음 온도 ' + v;
    const sb = document.getElementById('tkMoodSub'); if (sb) sb.textContent = m.t;
    const nw = document.getElementById('tkMoodNow'); if (nw) nw.textContent = v;
    document.querySelectorAll('.tk-ctrl .dial-ticks span').forEach(t => t.classList.toggle('on', +t.getAttribute('data-n') === v));
    this.refreshChecklist();
  },
  tkMoodSet() {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (tk.moodSet) return;
    if (tk.mood > E.mood.max) {
      Snd.tap();
      this.setFb({ kind: 'hint', text: '아직 마음이 ' + tk.mood + '이에요. 새 생각을 떠올리며 온도를 천천히 옮겨 봐요. 2 이하가 되면 정할 수 있어요.' });
      return;
    }
    tk.moodSet = true;
    Snd.ok(); Snd.love();
    if (!E.cooldown) this.applyAfter();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: E.mood.msg, sub: (E.after && E.after.line) || '' });
    if (!E.cooldown) this.checkComplete();
  },
  tkCool(id) {
    if (this.step !== 2 || this.finished) return;
    const E = this.E, A = this.A, tk = A.tk;
    if (tk.cool) return;
    const o = E.cooldown.opts.find(x => x.id === id); if (!o) return;
    if (!o.ok) { A.wrongId = 'cool:' + id; this.expWrong(o.fb || '다시 살펴봐요.', 'cool:' + id); return; }
    this.resetTone();
    tk.cool = id;
    this.applyAfter();
    Snd.ok(); Snd.love();
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'ok', text: E.cooldown.okMsg, sub: (E.after && E.after.line) || '' });
    this.checkComplete();
  },

  /* ================= 반응/완료 ================= */
  applyAfter() {
    const E = this.E, A = this.A, af = E.after || {};
    A.tone = 'good';
    A.face = af.face || '😊';
    A.faceLabel = af.label || '고개를 끄덕임';
    A.faceLine = af.line || '“그래, 잘했어!”';
    if (af.avatar) A.avatar = af.avatar;
    if (af.who) A.who = af.who;
  },
  expWrong(msg, id) {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    this.wrongCount++;
    Snd.err(); Snd.broken();
    A.tone = 'bad'; A.face = '😟'; A.faceLabel = '불편한 반응'; A.faceLine = msg;
    if (id != null) A.wrongId = id;
    this.renderExp(); this.refreshChecklist();
    this.setFb({ kind: 'err', text: '아쉬워요! 다시 해 볼까요?', sub: msg });
    const token = ++this._wrongToken;
    const A2 = A;
    this.later(() => {
      if (this._wrongToken !== token || this.A !== A2 || A2.tone !== 'bad' || this.finished) return;
      if (this.expDone()) return;
      A2.tone = 'calm';
      A2.face = A2.calmFace; A2.faceLabel = A2.calmLabel; A2.faceLine = A2.calmLine;
      A2.wrongId = null;
      this.renderExp();
    }, 2400);
  },
  expDone() {
    const E = this.E, A = this.A;
    if (!E) return false;
    switch (E.type) {
      case 'feel': return A.spoke;
      case 'opinion': return A.sent;
      case 'refuse': return A.alt != null;
      case 'gauge': return A.said;
      case 'distance': return A.said;
      case 'camera': return A.said;
      case 'aac': return A.said;
      case 'thinkcard': return !!(A.tk.moodSet && (!E.cooldown || A.tk.cool));
      default: return false;
    }
  },
  checkComplete() {
    if (this.finished) return;
    if (this.expDone()) this.complete();
  },
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    const wasDone = !!L08.done[s.id];
    L08.markDone(s.id);
    Snd.fanfare();
    this.renderLeft();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L08.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L08.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1 || this.repair) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      const E = this.E || {};
      const st = E.start || {};
      this.step = 2; Snd.ok();
      this.A.tone = 'calm';
      this.A.face = st.face || '🙂'; this.A.faceLabel = st.label || '이야기를 듣는 중'; this.A.faceLine = st.line || '“자, 이제 직접 해 볼까?”';
      this.setCalm(this.A.face, this.A.faceLabel, this.A.faceLine);
      this.renderLeft(); this.renderExp();
      this.setFb({ kind: 'ok', text: '정답이에요! 이제 오른쪽에서 직접 해 보세요.', sub: s.ok });
      const bd = document.getElementById('svBoard');
      if (bd && window.innerWidth <= 860) this.later(() => { try { bd.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignore */ } }, 80);
    } else {
      this.wrongCount++; this.repair = true; this.repairBad = 0;
      Snd.err(); Snd.broken();
      const b = s.bad || { face: '😞', label: '서운함', line: '…그렇게 말하니까 더 속상해.' };
      this.A.face = b.face; this.A.faceLabel = b.label; this.A.faceLine = b.line; this.A.tone = 'bad';
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.renderLeft(); this.renderExp();
      this.showRepair(o);
    }
  },
  showRepair(o) {
    const s = this.sit, rp = s.repair || {};
    const note = this.repairBad > 0 ? `<div class="rp-note" style="color:#B45309;font-size:12px;font-weight:800;margin-top:4px">아직 상대가 더 속상해해요. 진심이 담긴 수습 문장을 다시 골라요.</div>` : '';
    this.setFbHtml(`<div class="fb err repair" id="fbBar">
      <span class="fb-ico">💔</span>
      <div class="repair-box">
        <div class="fb-txt">방금 그 말과 행동 때문에 상대방이 더 속상해했어요! 지금 수습해 볼까요?<small>${esc(o.fb || s.retry || '')}</small>${note}</div>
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
      const E = this.E || {}, st = E.start || {};
      A.face = '😌'; A.faceLabel = '마음이 조금 풀림'; A.faceLine = '“고마워… 그렇게 말해 주니까 마음이 좀 놓여.”'; A.tone = 'good';
      this.renderLeft(); this.renderExp();
      this.setFb({ kind: 'hint', text: '좋아요, 분위기가 조금 풀렸어요! 이제 알맞은 말과 행동을 다시 골라요.', sub: s.retry || '' });
      Snd.ping();
    } else {
      this.repairBad++; this.wrongCount++;
      Snd.broken();
      A.face = '😒'; A.faceLabel = '더 싸늘함'; A.faceLine = '“수습하려는 말이 오히려 더 차갑게 들려…”'; A.tone = 'bad';
      this.renderExp();
      this.showRepair(s.opts.find(o => !o.ok) || { fb: s.retry });
    }
  },

  /* ================= feedback ================= */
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
      L08.go('stage', g.no);
    }
  },
};

/* ---------- AAC 카드 소리 (음성 합성 + 효과음) ---------- */
function speakCard(id) {
  const txt = (window.L08_AAC_SPEAK || {})[id] || '';
  if (!txt) return;
  try {
    if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'ko-KR'; u.rate = 0.92; u.pitch = 1.05;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }
  } catch (e) { /* ignore */ }
}

/* ---------- 거절 카드 드래그(포인터) ---------- */
window.addEventListener('pointermove', e => { if (SIT._drag) SIT.refMove(e); }, { passive: true });
window.addEventListener('pointerup', e => { if (SIT._drag) SIT.refUp(e); }, { passive: true });
window.addEventListener('pointercancel', e => { if (SIT._drag) SIT.refUp(null); }, { passive: true });
