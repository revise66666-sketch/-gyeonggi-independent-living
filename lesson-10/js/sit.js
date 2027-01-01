/* ============================================================
   SIT — 상황 연습
   1단계: 알맞은 대처 고르기 (질문·토스형 보기 4개)
   2단계: 고른 그대로 오른쪽에서 "직접 해 보기" — 체험 6종
     vote     투표함에 표 넣기 → 이유 묻기 → 한마디 건네기 → 함께할 방법 더하기
     talk     거친 말풍선 지우기 → 부드러운 말 칩 담기 → [전송] → 상대 표정 풀림
     balance  에어컨 온도·밥양·스피커 음량 슬라이더 맞추기 + 절충안 카드 담기 → 둘 다 😊
     route    순서표(가로) / 미니 지도(세로) 카드 놓기
     seat     버스 자리도 위 점선 자리로 카드 놓기
     check    약속 메모 체크 → [확인 도장] 쾅!
   데이터: js/expdata.js (window.L10_EXP[S01~S18])
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "S01": { src: "img/sit-S01.jpg", alt: "체육관에서 피구를 하고 싶은 다수와 공이 무서운 두 친구" },
  "S02": { src: "img/sit-S02.jpg", alt: "칠판의 투표 눈금 앞에서 손 든 도윤과 선생님" },
  "S03": { src: "img/sit-S03.jpg", alt: "가위바위보를 하자는 친구들과 망설이는 지우" },
  "S04": { src: "img/sit-S04.jpg", alt: "복도에서 급히 지나가며 툭 말한 지훈과 표정이 굳은 친구" },
  "S04B": { src: "img/sit-S04B.jpg", alt: "모둠에서 의견이 무시당해 화가 난 지훈" },
  "S05": { src: "img/sit-S05.jpg", alt: "저녁 방에서 단톡방 메시지를 보는 지훈" },
  "S06": { src: "img/sit-S06.jpg", alt: "말없이 색연필을 가져가는 친구와 따지는 지훈" },
  "S07": { src: "img/sit-S07.jpg", alt: "도서관 에어컨 앞에서 추워하는 친구와 더워하는 친구" },
  "S07B": { src: "img/sit-S07B.jpg", alt: "보드게임에서 져 화가 확 난 지훈과 놀란 친구들" },
  "S08": { src: "img/sit-S08.jpg", alt: "급식실에서 많이·조금 받는 친구들 사이의 지훈" },
  "S09": { src: "img/sit-S09.jpg", alt: "동아리실 스피커를 크게 튼 민서와 귀를 막은 지아" },
  "S10": { src: "img/sit-S10.jpg", alt: "노래방에서 마이크를 잡은 서연과 차례를 기다리는 지훈" },
  "S11": { src: "img/sit-S11.jpg", alt: "농구공 하나를 여섯 명이 둘러싼 체육 시간" },
  "S12": { src: "img/sit-S12.jpg", alt: "컴퓨터실에서 태블릿 두 대를 네 명이 나눠 쓰는 모습" },
  "S13": { src: "img/sit-S13.jpg", alt: "물청소 중인 복도와 휠체어 친구, 돌아갈 길을 찾는 모습" },
  "S14": { src: "img/sit-S14.jpg", alt: "수학여행 버스에서 멀미하는 친구와 창가를 원하는 친구" },
  "S15": { src: "img/sit-S15.jpg", alt: "공사 중인 정문 앞에서 다른 길을 찾는 지훈과 친구들" },
  "S16": { src: "img/sit-S16.jpg", alt: "발표 자료를 정리하고 체크리스트로 확인하는 지훈" },
  "S17": { src: "img/sit-S17.jpg", alt: "일정이 바뀐 약속을 알리려 폰과 달력을 보는 지훈" },
  "S18": { src: "img/sit-S18.jpg", alt: "완성한 발표 자료 앞에서 마지막 확인하는 지훈과 모둠" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

/* [현실감 업] 학교 미니 배치도(step2-school-map.png 1400×950) — manifest.overlay.locations 좌표 %
   · 지도 속 장소 박스의 윗면 중앙에 짧은 이름표를 얹는다(겹침 없게) */
const SMAP_SITS = { S13: 1, S15: 1 };
const SMAP_LABELS = [
  { cx: 25.71, top: 46.6, t: '교실' },
  { cx: 33.75, top: 41.2, t: '계단' },
  { cx: 38.21, top: 58.2, t: '젖은 복도' },
  { cx: 49.64, top: 38.9, t: '함수실' },
  { cx: 50.4, top: 52.4, t: '경사로' },
  { cx: 54.29, top: 19.6, t: '2층 연결 통로' },
  { cx: 79.29, top: 25.2, t: '체육관' },
  { cx: 83.57, top: 56.6, t: '옆문·경사로' },
  { cx: 35.36, top: 74.8, t: '정문 (공사 중)' },
];
function schoolMapHtml() {
  return `<div class="smap-wrap"><div class="smap" role="img" aria-label="학교 미니 배치도 — 교실, 계단, 젖은 복도, 함수실, 경사로, 2층 연결 통로, 체육관, 옆문·경사로, 공사 중인 정문">
    <img class="smap-img" src="img/step2-school-map.png" alt="학교 캠퍼스 미니 배치도" draggable="false">
    ${SMAP_LABELS.map(l => `<span class="smap-lb" style="left:${l.cx}%;top:${l.top}%">${l.t}</span>`).join('')}
  </div></div>`;
}

const SIT = {
  ic3(o) { const x = o || {}; return x.img ? `<img class="bd-ic3d" src="${x.img}" alt="" draggable="false">` : (x.ic || ''); },
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  stage: null, E: null, A: null, timers: [], _drag: null, _bound: false,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; this._drag = null; },
  later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    this.E = (window.L10_EXP || {})[s.id] || null;
    this.A = this.initA();
    this.bind();
    this.render();
  },

  initA() {
    const E = this.E || {};
    const base = { done: false, anim: null, sel: null };
    switch (E.type) {
      case 'vote': return Object.assign(base, { placed: (E.tally || []).map(() => false), lastIn: -1, counted: false, asked: false, said: false, sayIdx: null, methodIdx: null });
      case 'talk': return Object.assign(base, { erased: false, picked: [], sent: false });
      case 'balance': return Object.assign(base, { val: (E.slider && E.slider.start != null) ? E.slider.start : 0, cardsIn: (E.cards || []).map(() => false) });
      case 'route': return Object.assign(base, { slots: (E.slots || []).map(() => null) });
      case 'seat': return Object.assign(base, { placed: {} });
      case 'check': return Object.assign(base, { checks: (E.checks || []).map(() => false), stamped: false });
    }
    return base;
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L10.go('stage',${g.no})">‹ 스테이지</button>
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
                  <div class="q-face"><img class="q-face-img" src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span class="q-face-em">${s.pic === 'fteacher' || s.pic === 'mteacher' ? '🙂' : (/지아|도윤/.test(s.name || '') ? '😟' : '🙂')}</span></div>
                  <div class="q-bubble"><b class="q-who">${esc(s.name || '친구')}</b><span class="q-say">${esc(s.say || '')}</span></div>
                </div>
                <div class="q-chips"><span class="chip em">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span>${s.relay ? '<span class="chip green">🔗 이어서</span>' : ''}</div>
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
        <section class="sv-dock">
          <div class="sv-board" id="svBoard"></div>
          <div class="sv-note" id="svNote">🤝 정답을 고르면 여기서 직접 해 볼 수 있어요</div>
        </section>
      </main>
    </div>`;
    this.renderLeft();
    this.renderDock();
    this.setFb({ kind: 'hint', text: '상황을 읽고, 알맞은 대처를 골라요.' });
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">고르면 오른쪽에서 직접 해요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>이제 직접 해 보세요!</b>${this.finished ? '<span class="sb-d">✓ 완료</span>' : ''}`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = this.checklist();
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-cap">할 일</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">💡 ${esc((this.E && this.E.hint) || '오른쪽에서 차례대로 해 보세요.')}</div>
    </div>`;
  },
  checklist() {
    const E = this.E, A = this.A; if (!E || !A) return [];
    switch (E.type) {
      case 'vote': {
        const arr = [{ t: '투표함에 표 넣기', done: A.counted }];
        if (A.counted) arr.push({ t: '소수 친구의 이유 묻기', done: A.asked });
        if (A.asked) arr.push({ t: '한마디 건네기', done: A.said });
        if (A.said) arr.push({ t: '함께할 방법 더하기', done: A.methodIdx != null });
        return arr;
      }
      case 'talk': {
        const need = E.chips.filter(c => c.ok).length;
        const got = A.picked.filter(i => E.chips[i] && E.chips[i].ok).length;
        return [
          { t: '거친 말풍선 지우기', done: A.erased },
          { t: `부드러운 말 칩 ${need}개 담기 (${got}/${need})`, done: got === need },
          { t: `[${E.send || '전송'}] 누르기`, done: A.sent },
        ];
      }
      case 'balance': {
        const good = E.cards.filter(c => c.ok).length;
        const inN = E.cards.filter((c, i) => c.ok && A.cardsIn[i]).length;
        return [
          { t: E.slider.doneLabel || '슬라이더 맞추기', done: A.val === E.slider.target },
          { t: `절충안 카드 ${good}개 담기`, done: inN === good },
          { t: `[${E.go || '이 안으로 정하기'}] 누르기`, done: !!A.done },
        ];
      }
      case 'route': {
        const n = E.slots.length, placed = A.slots.filter(Boolean).length;
        return [
          { t: `${n}칸 자리에 카드 놓기 (${placed}/${n})`, done: placed === n },
          { t: `[${E.go || '완성!'}] 누르기`, done: !!A.done },
        ];
      }
      case 'seat': {
        const n = E.slots.length, placed = Object.keys(A.placed).length;
        return [
          { t: `점선 자리 ${n}곳에 카드 놓기 (${placed}/${n})`, done: placed === n },
          { t: `[${E.go || '배치 확인!'}] 누르기`, done: !!A.done },
        ];
      }
      case 'check': {
        const total = E.checks.filter(c => c.ok).length;
        const on = E.checks.filter((c, i) => c.ok && A.checks[i]).length;
        return [
          { t: `확인 항목 ${total}개 모두 체크하기 (${on}/${total})`, done: on === total },
          { t: `[${E.go || '확인 도장 찍기'}] 누르기`, done: !!A.done },
        ];
      }
    }
    return [];
  },

  /* ================= right column: dock ================= */
  renderDock() {
    const el = document.getElementById('svBoard');
    if (!el) return;
    const note = document.getElementById('svNote');
    if (this.step === 1) {
      el.innerHTML = this.lockHtml();
      if (note) note.textContent = '🤝 정답을 고르면 여기서 직접 해 볼 수 있어요';
      return;
    }
    el.innerHTML = this.xpHtml();
    if (note) note.textContent = (this.E && this.E.note) || '직접 눌러서 해 보세요';
    if (this.A && this.A.anim) requestAnimationFrame(() => { if (this.A) this.A.anim = null; });
  },
  refresh() { this.renderLeft(); this.renderDock(); },
  lockHtml() {
    const E = this.E || {};
    return `<div class="bd-lock">
      <div class="bd-lock-ico">${E.icon || '🤝'}</div>
      <b>${esc(E.title || '직접 해 보기')}</b>
      <p>${E.lock || '왼쪽에서 알맞은 대처를 고르면<br>이 화면에서 직접 해 볼 수 있어요!'}</p>
      <span class="bd-lock-tag">🔒 1단계 정답을 고르면 열려요</span>
    </div>`;
  },
  shakeBoard() { const b = document.getElementById('svBoard'); if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } },

  xpHtml() {
    const E = this.E;
    if (!E) return '';
    let body = '';
    if (E.type === 'vote') body = this.xpHtmlVote();
    else if (E.type === 'talk') body = this.xpHtmlTalk();
    else if (E.type === 'balance') body = this.xpHtmlBalance();
    else if (E.type === 'route') body = this.xpHtmlRoute();
    else if (E.type === 'seat') body = this.xpHtmlSeat();
    else if (E.type === 'check') body = this.xpHtmlCheck();
    else if (E.type === 'cool') body = this.xpHtmlCool();
    else if (E.type === 'reagree') body = this.xpHtmlReagree();
    const A = this.A;
    return `<div class="xp xt-${E.type} ${A.done ? 'is-done' : ''} ${A.anim ? 'anim-' + A.anim : ''}" data-xtype="${E.type}">
      ${body}
      ${A.done ? `<div class="bd-done">🎉 ${esc(E.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },
  head(icon, title, sub) {
    return `<div class="bd-head"><span class="bd-ico">${icon}</span><div class="bd-ht"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`;
  },

  /* ================= vote ================= */
  xpHtmlVote() {
    const E = this.E, A = this.A, s = this.sit;
    const total = E.tally.reduce((a, b) => a + b.n, 0);
    const got = E.tally.reduce((a, b, i) => a + (A.placed[i] ? b.n : 0), 0);
    const max = Math.max.apply(null, E.tally.map(t => t.n).concat([1]));
    const rows = E.tally.map((t, j) => {
      const inb = A.placed[j];
      return `<div class="xp-vrow ${inb ? 'in' : ''} ${A.lastIn === j ? 'fresh' : ''}">
        <span class="xp-vem">${t.em}</span>
        <div class="xp-vmain">
          <div class="xp-vtline"><b>${esc(t.t)}</b><span>${inb ? t.n + '표' : '손든 사람 ' + t.n + '명'}</span></div>
          <div class="xp-vbar"><i style="width:${inb ? Math.round(t.n / max * 100) : 0}%"></i></div>
        </div>
        ${inb ? `<span class="xp-vok">✓ 넣음</span>` : `<button class="xp-vbtn" onclick="SIT.xpVoteIn(${j})">${esc(E.ballotCta || '표 넣기')}</button>`}
      </div>`;
    }).join('');

    let html = this.head(E.icon || '🗳️', E.title, E.sub);
    html += `<div class="xp-pollh"><span class="xp-box">${A.counted ? '📊' : '🗳️'}</span><div><b>${A.counted ? '개표 완료!' : '투표함'}</b><small>${got}/${total}표 넣음</small></div></div>`;
    html += `<div class="xp-vlist">${rows}</div>`;

    if (A.counted) {
      const faceNow = A.said ? '😊' : (A.asked ? '😔' : '😟');
      html += `<div class="xp-friend ${A.asked ? 'open' : ''} ${A.said ? 'happy' : ''}">
        <div class="xp-fface"><img src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span>${faceNow}</span></div>
        <div class="xp-fbody">
          <b>${esc(s.name || '친구')} <em class="xp-minor">${(E.tally[1] || {}).n || ''}표 · 소수 의견</em></b>
          <p>${A.asked ? esc(E.reason || s.say || '') : '<span class="xp-muted">“…”</span>'}</p>
          ${A.said ? `<p class="xp-reply">${esc(E.replyAfterSay || '고마워! 그렇게 하자.')}</p>` : ''}
          ${!A.asked ? `<button class="xp-ask" onclick="SIT.xpAsk()">👂 ${esc(E.ask || '이유 묻기')}</button>` : ''}
        </div>
      </div>`;
    }

    if (A.asked && !A.said) {
      html += `<div class="xp-block">
        <div class="bd-sub">💬 ${esc(E.msgLabel || '한마디 건네기')}</div>
        <div class="xp-chips">${E.msgs.map((m, i) => `<button class="xp-chip ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpSay(${i})">${esc(m.t)}</button>`).join('')}</div>
      </div>`;
    }
    if (A.said) {
      html += `<div class="xp-said"><span>나</span><b>${esc(E.msgs[A.sayIdx].t)}</b></div>`;
      if (A.methodIdx == null) {
        html += `<div class="xp-block">
          <div class="bd-sub">🤝 ${esc(E.methodLabel || '함께할 방법 더하기')}</div>
          <div class="xp-chips">${E.methods.map((m, i) => `<button class="xp-chip ${A.badIdx === 100 + i ? 'shake' : ''}" onclick="SIT.xpMethod(${i})">${esc(m.t)}</button>`).join('')}</div>
        </div>`;
      } else {
        html += `<div class="xp-zcard on xp-methodok">🤝 정한 방법 · ${esc(E.methods[A.methodIdx].t)}</div>`;
      }
    }

    const ready = A.methodIdx != null;
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${!ready ? 'disabled' : ''}>${esc(E.go || '이대로 정하기')}</button></div>`;
    return html;
  },
  xpVoteIn(j) {
    const E = this.E, A = this.A; if (!A || A.done || A.placed[j]) return;
    A.placed[j] = true; A.lastIn = j; A.badIdx = null;
    Snd.tap(); Snd.pop();
    if (A.placed.every(Boolean)) { A.counted = true; A.anim = 'pop'; this.later(() => Snd.ping(), 180); }
    this.refresh();
    this.good(A.counted ? ('개표 완료! ' + E.tally[0].n + ' 대 ' + E.tally[1].n + ' — 이제 소수 친구의 이유를 들어요.') : '표를 투표함에 넣었어요.');
  },
  xpAsk() {
    const A = this.A; if (!A || A.done || A.asked || !A.counted) return;
    A.asked = true; A.anim = 'pop'; A.badIdx = null; Snd.click();
    this.refresh();
    this.good('이유를 들었어요. 이제 이 친구에게 한마디 건네요.');
  },
  xpSay(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.said) return;
    const m = E.msgs[i]; if (!m) return;
    if (!m.ok) { A.badIdx = i; Snd.err(); this.bad(m.why || '다시 생각해 봐요.'); return; }
    A.said = true; A.sayIdx = i; A.anim = 'pop'; A.badIdx = null; Snd.heart();
    this.refresh();
    this.good('좋은 한마디예요! 이제 함께할 방법을 더해요.');
  },
  xpMethod(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.methodIdx != null) return;
    const m = E.methods[i]; if (!m) return;
    if (!m.ok) { A.badIdx = 100 + i; Snd.err(); this.bad(m.why || '다시 생각해 봐요.'); return; }
    A.methodIdx = i; A.anim = 'pop'; A.badIdx = null; Snd.ok();
    this.refresh();
    this.good('좋아요! 이제 [' + (E.go || '이대로 정하기') + ']를 눌러 확인해요.');
  },

  /* ================= talk ================= */
  xpHtmlTalk() {
    const E = this.E, A = this.A, s = this.sit;
    const need = E.chips.filter(c => c.ok).length;
    const picked = A.picked.map(i => E.chips[i]).filter(Boolean);
    const composed = picked.map(b => b.t).join(' ');
    const faceNow = A.sent ? '😊' : (A.erased ? '😮' : '😟');
    const line = A.sent ? E.thenReply : (A.erased ? E.faceErased : E.faceBefore);

    const before = (E.before || []).map(m => `<div class="xp-cb ${m.me ? 'me' : 'them'}">${m.who ? `<small>${esc(m.who)}</small>` : ''}${esc(m.t)}</div>`).join('');
    const rough = A.erased
      ? `<div class="xp-cb me rough gone">지운 말</div>`
      : `<button class="xp-cb me rough ${A.badIdx === 'rough' ? 'shake' : ''}" onclick="SIT.xpErase()"><span>${esc(E.rough.t)}</span><i>눌러서 지우기 ✕</i></button>`;
    const sentHtml = A.sent ? `<div class="xp-cb me soft">${esc(composed)}</div><div class="xp-cb them reply">${esc(E.thenReply)}</div>` : '';

    let draft;
    if (A.sent) draft = `<span class="xp-muted ok">보냈어요 ✓</span>`;
    else if (!A.erased) draft = `<span class="xp-muted">먼저 빨간 말풍선을 눌러 지워요</span>`;
    else if (!picked.length) draft = `<span class="xp-muted">아래에서 부드러운 말 칩을 눌러 담아요</span>`;
    else draft = picked.map(b => `<span class="xp-dchip">${esc(b.t)}</span>`).join('');

    let html = this.head(E.icon || '💬', E.title, E.sub);
    html += `<div class="xp-chat">
      <div class="xp-chat-top"><img src="${faceSrc(s.pic)}" alt=""><b>${esc(E.room || s.name || '대화')}</b><small>${esc(E.roomSub || '')}</small></div>
      <div class="xp-chat-body">${before}${rough}${sentHtml}</div>
      <div class="xp-draft">${draft}</div>
    </div>`;
    html += `<div class="xp-friend ${A.sent ? 'happy' : ''}">
      <div class="xp-fface"><img src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span>${faceNow}</span></div>
      <div class="xp-fbody"><b>${esc(s.name || '친구')}</b><p>${esc(line)}</p></div>
    </div>`;

    if (A.erased && !A.sent) {
      html += `<div class="xp-block">
        <div class="bd-sub">🧩 ${esc(E.chipsLabel || '부드러운 말 칩')} <small>${picked.length}/${need} · ${esc(E.order || '상황 → 내 마음 → 부탁')}</small></div>
        <div class="xp-chips">${E.chips.map((c, i) => {
          const on = A.picked.indexOf(i) >= 0;
          return `<button class="xp-chip ${on ? 'on' : ''} ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpChip(${i})">${on ? '✓ ' : ''}${esc(c.t)}</button>`;
        }).join('')}</div>
      </div>`;
    }

    const ready = A.erased && picked.length === need && picked.every(b => b.ok);
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpSend()" ${!ready ? 'disabled' : ''}>${esc(E.send || '전송')} →</button></div>`;
    return html;
  },
  xpErase() {
    const A = this.A; if (!A || A.done || A.erased) return;
    A.erased = true; A.anim = 'pop'; A.badIdx = null;
    Snd.drop();
    this.refresh();
    this.good('거친 말풍선을 지웠어요. 이제 부드러운 말로 바꿔요.');
  },
  xpChip(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.sent || !A.erased) return;
    const c = E.chips[i]; if (!c) return;
    const at = A.picked.indexOf(i);
    if (at >= 0) { A.picked.splice(at, 1); A.badIdx = null; Snd.tap(); this.refresh(); return; }
    if (!c.ok) { A.badIdx = i; Snd.err(); this.bad(c.why || '부드러운 말이 아니에요.'); return; }
    A.picked.push(i); A.picked.sort((a, b) => a - b); A.badIdx = null; A.anim = 'pop'; Snd.tap();
    this.refresh();
    const need = E.chips.filter(x => x.ok).length;
    if (A.picked.filter(k => E.chips[k].ok).length === need) this.good('다 담았어요! 이제 [' + (E.send || '전송') + ']을 눌러요.');
    else this.good('좋아요! 부드러운 말을 더 담아요.');
  },
  xpSend() {
    const E = this.E, A = this.A; if (!A || A.done || A.sent) return;
    const need = E.chips.filter(c => c.ok).length;
    if (!A.erased || A.picked.filter(k => E.chips[k].ok).length !== need) { Snd.err(); this.bad('아직 부드러운 말을 다 담지 않았어요.'); return; }
    A.sent = true; A.anim = 'pop'; Snd.ping();
    this.refresh();
    this.good('전송했어요!');
    this.later(() => { if (this.A === A && L10.view === 'sit') this.complete(E.doneMsg); }, 760);
  },

  /* ================= balance ================= */
  xpHtmlBalance() {
    const E = this.E, A = this.A;
    const S = E.slider, n = S.stops.length;
    const sliderOk = A.val === S.target;
    const good = E.cards.filter(c => c.ok).length;
    const inN = E.cards.filter((c, i) => c.ok && A.cardsIn[i]).length;
    const both = sliderOk && inN === good;
    const z = both ? { l: { f: '😊', t: '좋아요!' }, r: { f: '😊', t: '좋아요!' } } : S.zones[A.val];
    const cls = f => f === '😊' ? 'happy' : (f === '😟' ? 'sad' : 'mid');
    const v = n > 1 ? A.val / (n - 1) : 0;
    const side = (d, k) => `<div class="xp-side ${k} ${cls(z[k].f)}" id="xpSide${k.toUpperCase()}">
        <div class="xp-sface"><img src="${faceSrc(d.pic)}" alt=""><span id="xpFace${k.toUpperCase()}">${z[k].f}</span></div>
        <b>${esc(d.who)} <em>${d.em || ''}</em></b>
        <p class="xp-want">${esc(d.want || '')}</p>
        <span class="xp-line" id="xpLine${k.toUpperCase()}">${esc(z[k].t)}</span>
      </div>`;

    let scene = '';
    if (E.scene === 'window') {
      const tx = 60 * v;
      scene = `<div class="xp-scene xp-sc-win" id="xpScene" style="--open:${v.toFixed(2)}">
        <span class="xp-windlines" style="opacity:${Math.max(0, v - 0.35) * 1.4}">💨</span>
        <div class="xp-win"><i class="xp-sky"></i>
          <span class="xp-win-pane l" id="xpPaneL" style="transform:translateX(-${tx}%)"></span>
          <span class="xp-win-pane r" id="xpPaneR" style="transform:translateX(${tx}%)"></span>
        </div>
      </div>`;
    } else if (E.scene === 'volume') {
      scene = `<div class="xp-scene xp-sc-vol ${v > 0.55 ? 'hot' : ''}" id="xpScene" style="--v:${v.toFixed(2)}">
        <span class="xp-spk" id="xpSpk">${v <= 0 ? '🔇' : (v > 0.7 ? '📢' : '🔊')}</span>
        <span class="xp-waves"><i></i><i></i><i></i><i></i><i></i></span>
        <span class="xp-volnum">${esc(S.stops[A.val])}</span>
      </div>`;
    } else if (E.scene === 'ac') {
      scene = `<div class="xp-scene xp-sc-ac" id="xpScene" style="--v:${v.toFixed(2)}">
        <span class="xp-acpuff" id="xpAcPuff" style="opacity:${(0.3 + v * 0.7).toFixed(2)}">❄️</span>
        <div class="xp-thermo"><span class="xp-thermo-fill" id="xpThermo" style="height:${Math.round(18 + v * 76)}%"></span></div>
        <div class="xp-aclbl"><b id="xpAcNum">${esc(S.stops[A.val])}</b><small>에어컨 온도</small></div>
      </div>`;
    } else {
      scene = `<div class="xp-scene xp-sc-rice" id="xpScene">
        <div class="xp-tray"><span class="xp-rice" id="xpRice" style="height:${Math.round(16 + v * 76)}%"></span><em>🍚</em></div>
        <div class="xp-ricelbl"><b>${esc(S.stops[A.val])}</b><small>처음 담는 밥 양</small></div>
      </div>`;
    }

    let html = this.head(E.icon || '⚖️', E.title, E.sub);
    html += `<div class="xp-sides">${side(E.left, 'l')}<div class="xp-vs">↔</div>${side(E.right, 'r')}</div>`;
    html += scene;
    html += `<div class="xp-slider">
      <div class="bd-sub">${E.sceneIcon || '🎚️'} ${esc(S.label)}</div>
      <input type="range" id="xpRange" class="xp-range" min="0" max="${n - 1}" step="1" value="${A.val}" oninput="SIT.xpSlide(this.value)" onchange="SIT.xpSlideEnd()" aria-label="${esc(S.label)}">
      <div class="xp-ticks">${S.stops.map((t, i) => `<span class="${i === A.val ? 'on' : ''}">${esc(t)}</span>`).join('')}</div>
    </div>`;
    html += `<div class="xp-block">
      <div class="bd-sub">🧺 ${esc(E.cardsLabel || '절충안 카드 담기')} <small>${inN}/${good}</small></div>
      <div class="xp-zone">
        <span class="xp-zcard ${sliderOk ? 'on' : ''}" id="xpZoneResult">${sliderOk ? ('✓ ' + esc(S.result)) : '슬라이더를 맞추면 여기에 담겨요'}</span>
        ${E.cards.map((c, i) => (c.ok && A.cardsIn[i]) ? `<button class="xp-zcard on" onclick="SIT.xpBalanceCard(${i})">${esc(c.t)} <i>✕</i></button>` : '').join('')}
      </div>
    </div>`;
    html += `<div class="xp-block">
      <div class="xp-chips">${E.cards.map((c, i) => ((!c.ok || !A.cardsIn[i]) ? `<button class="xp-chip ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpBalanceCard(${i})">${esc(c.t)}</button>` : '')).join('')}</div>
    </div>`;
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${!both ? 'disabled' : ''}>${esc(E.go || '이 안으로 정하기')}</button></div>`;
    return html;
  },
  xpSlide(v) {
    const E = this.E, A = this.A; if (!E || !A || A.done || E.type !== 'balance') return;
    const S = E.slider, n = S.stops.length;
    const nv = Math.max(0, Math.min(n - 1, Math.round(+v)));
    if (nv === A.val) return;
    A.val = nv; A.badIdx = null;
    Snd.tap();
    this.paintBalance();
  },
  xpSlideEnd() {
    const A = this.A; if (!A || A.done) return;
    const E = this.E, S = E.slider;
    this.refresh();
    const good = E.cards.filter(c => c.ok).length;
    const inN = E.cards.filter((c, i) => c.ok && A.cardsIn[i]).length;
    if (A.val === S.target && inN === good) this.good('딱 좋아요! 이제 [' + (E.go || '정하기') + ']를 눌러요.');
    else if (A.val === S.target) this.good(S.doneLabel + ' — 한쪽만으로는 부족해요. 절충안 카드를 더 담아요.');
    else this.good('슬라이더를 움직여 양쪽 얼굴을 보며 맞춰 봐요.');
  },
  paintBalance() {
    const E = this.E, A = this.A, S = E.slider, n = S.stops.length;
    const sliderOk = A.val === S.target;
    const good = E.cards.filter(c => c.ok).length;
    const inN = E.cards.filter((c, i) => c.ok && A.cardsIn[i]).length;
    const both = sliderOk && inN === good;
    const z = both ? { l: { f: '😊', t: '좋아요!' }, r: { f: '😊', t: '좋아요!' } } : S.zones[A.val];
    const cls = f => f === '😊' ? 'happy' : (f === '😟' ? 'sad' : 'mid');
    const v = n > 1 ? A.val / (n - 1) : 0;
    const set = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    set('xpFaceL', z.l.f); set('xpLineL', z.l.t);
    set('xpFaceR', z.r.f); set('xpLineR', z.r.t);
    const sl = document.getElementById('xpSideL'), sr = document.getElementById('xpSideR');
    if (sl) sl.className = 'xp-side l ' + cls(z.l.f);
    if (sr) sr.className = 'xp-side r ' + cls(z.r.f);
    const sc = document.getElementById('xpScene');
    if (sc) {
      sc.style.setProperty('--open', v.toFixed(2));
      sc.style.setProperty('--v', v.toFixed(2));
      if (E.scene === 'volume') {
        sc.classList.toggle('hot', v > 0.55);
        const sp = document.getElementById('xpSpk'); if (sp) sp.textContent = v <= 0 ? '🔇' : (v > 0.7 ? '📢' : '🔊');
        const vn = sc.querySelector('.xp-volnum'); if (vn) vn.textContent = S.stops[A.val];
      }
      if (E.scene === 'window') {
        const tx = 60 * v;
        const pl = document.getElementById('xpPaneL'), pr = document.getElementById('xpPaneR');
        if (pl) pl.style.transform = 'translateX(-' + tx + '%)';
        if (pr) pr.style.transform = 'translateX(' + tx + '%)';
        const wl = sc.querySelector('.xp-windlines'); if (wl) wl.style.opacity = Math.max(0, v - 0.35) * 1.4;
      }
      if (E.scene === 'ac') {
        const th = document.getElementById('xpThermo'); if (th) th.style.height = Math.round(18 + v * 76) + '%';
        const an = document.getElementById('xpAcNum'); if (an) an.textContent = S.stops[A.val];
        const pf = document.getElementById('xpAcPuff'); if (pf) pf.style.opacity = (0.3 + v * 0.7).toFixed(2);
      }
      if (E.scene === 'rice') {
        const rc = document.getElementById('xpRice'); if (rc) rc.style.height = Math.round(16 + v * 76) + '%';
        const rl = sc.querySelector('.xp-ricelbl b'); if (rl) rl.textContent = S.stops[A.val];
      }
    }
    document.querySelectorAll('.xp-ticks span').forEach((t, i) => t.classList.toggle('on', i === A.val));
    const zc = document.getElementById('xpZoneResult');
    if (zc) { zc.className = 'xp-zcard ' + (sliderOk ? 'on' : ''); zc.textContent = sliderOk ? ('✓ ' + S.result) : '슬라이더를 맞추면 여기에 담겨요'; }
    const go = document.getElementById('xpGo'); if (go) go.disabled = !both || !!A.done;
  },
  xpBalanceCard(i) {
    const E = this.E, A = this.A; if (!A || A.done) return;
    const c = E.cards[i]; if (!c) return;
    if (A.cardsIn[i]) { A.cardsIn[i] = false; A.badIdx = null; Snd.tap(); this.refresh(); return; }
    if (!c.ok) { A.badIdx = i; Snd.err(); this.bad(c.why || '양쪽 모두에게 좋은 방법이 아니에요.'); return; }
    A.cardsIn[i] = true; A.badIdx = null; A.anim = 'pop'; Snd.ok();
    this.refresh();
    const good = E.cards.filter(x => x.ok).length;
    const inN = E.cards.filter((x, k) => x.ok && A.cardsIn[k]).length;
    if (A.val === E.slider.target && inN === good) this.good('둘 다 좋아요! 이제 [' + (E.go || '이 안으로 정하기') + ']를 눌러요.');
    else this.good('절충안 카드를 담았어요.');
  },

  /* ================= route ================= */
  xpHtmlRoute() {
    const E = this.E, A = this.A;
    const n = E.slots.length;
    const filledCount = A.slots.filter(Boolean).length;
    const cardOf = id => E.cards.find(c => c.id === id);

    let html = this.head(E.icon || '🗺️', E.title, E.sub);
    if (E.variant === 'path') {
      if (SMAP_SITS[this.sit.id]) html += schoolMapHtml();
      html += `<div class="xp-map">
        <div class="xp-mstart"><span class="${E.start.img ? 'has3d' : ''}">${this.ic3(E.start)}</span><b>${esc(E.start.t)}</b><small>출발</small></div>
        <div class="xp-mpath">${E.slots.map((sl, si) => {
          const cid = A.slots[si], c = cid ? cardOf(cid) : null;
          const here = (si === filledCount && filledCount < n);
          return `${si ? '<i class="xp-mlink"></i>' : ''}<div class="xp-node ${c ? 'filled' : ''}" data-z="${si}" onclick="SIT.xpSlot(${si})">
            ${here ? `<span class="xp-walker"><img src="${faceSrc(E.walker)}" alt=""></span>` : ''}
            <span class="xp-node-l">${esc(sl)}</span>
            ${c ? `<span class="xp-scard"><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${esc(c.t)}</span>` : `<span class="xp-plus">＋ 여기에 카드 놓기</span>`}
          </div>`;
        }).join('')}</div>
        <div class="xp-mgoal ${filledCount === n ? 'on' : ''}"><span class="${E.goal.img ? 'has3d' : ''}">${this.ic3(E.goal)}</span><b>${esc(E.goal.t)}</b><small style="margin-left:auto;font-size:10.5px;color:var(--muted)">${filledCount === n ? '도착!' : '도착 지점'}</small></div>
      </div>`;
    } else {
      html += `<div class="xp-q">${esc(E.q)}</div>`;
      if (SMAP_SITS[this.sit.id]) html += schoolMapHtml();
      html += `<div class="xp-track ${n > 3 ? 'many' : ''}">
        ${E.slots.map((sl, si) => {
          const cid = A.slots[si], c = cid ? cardOf(cid) : null;
          return `<div class="xp-slot ${c ? 'filled' : ''}" data-z="${si}" onclick="SIT.xpSlot(${si})">
            <span class="xp-slot-l">${esc(sl)}</span>
            ${c ? `<span class="xp-scard"><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${esc(c.t)}</span>` : `<span class="xp-plus">＋</span>`}
          </div>${si < n - 1 ? '<span class="xp-arrow">›</span>' : ''}`;
        }).join('')}
      </div>`;
    }
    html += `<div class="bd-sub">🎴 카드를 눌러 자리에 놓거나, 자리로 끌어다 놓아요 <small>${filledCount}/${n}</small></div>`;
    html += `<div class="xp-pool">${E.cards.map((c, i) => `<button class="xp-card ${A.sel === i ? 'sel' : ''}" data-i="${i}" data-label="${esc((c.ic || '') + ' ' + c.t)}" onclick="SIT.xpCardTap(${i})"><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${esc(c.t)}</button>`).join('')}</div>`;
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${filledCount < n ? 'disabled' : ''}>${esc(E.go || '완성!')}</button></div>`;
    return html;
  },

  /* ================= seat ================= */
  xpHtmlSeat() {
    const E = this.E, A = this.A;
    const cellMap = {};
    (E.fixed || []).forEach(f => { cellMap[f.r + ',' + f.c] = { kind: 'fixed', f: f }; });
    (E.slots || []).forEach(s => { cellMap[s.r + ',' + s.c] = { kind: 'slot', s: s }; });
    const usedCards = Object.keys(A.placed).map(k => A.placed[k]);
    let cells = '';
    for (let r = 0; r < E.rows; r++) {
      for (let c = 0; c < E.cols; c++) {
        const key = r + ',' + c, m = cellMap[key];
        if (m && m.kind === 'fixed') {
          cells += `<div class="xp-cell fixed"><span class="${m.f.img ? 'has3d' : ''}">${this.ic3(m.f)}</span><small>${esc(m.f.t)}</small></div>`;
        } else if (m && m.kind === 'slot') {
          const cid = A.placed[m.s.z];
          const cd = cid ? E.cards.find(x => x.id === cid) : null;
          cells += `<button class="xp-cell slot ${cd ? 'filled' : ''}" data-z="${m.s.z}" onclick="SIT.xpSlot('${m.s.z}')">
              ${cd ? `<span class="${cd.img ? 'has3d' : ''}">${this.ic3(cd)}</span><small>${esc(cd.t)}</small>` : `<span class="xp-plus">＋</span><small>점선 자리</small>`}
            </button>`;
        } else {
          const why = E.blockers && E.blockers[key];
          cells += `<button class="xp-cell empty" onclick="SIT.xpCell('${key}')"><small>${why ? '·' : '·'}</small></button>`;
        }
      }
    }
    const pool = E.cards.map((c, i) => {
      const used = usedCards.indexOf(c.id) >= 0;
      return `<button class="xp-card ${A.sel === i ? 'sel' : ''} ${used ? 'used' : ''}" data-i="${i}" data-label="${esc(c.ic + ' ' + c.t)}" onclick="SIT.xpCardTap(${i})" ${used ? 'disabled' : ''}><em class="${c.img ? 'has3d' : ''}">${this.ic3(c)}</em>${esc(c.t)}${used ? ' ✓' : ''}</button>`;
    }).join('');

    let html = this.head(E.icon || '🚌', E.title, E.sub);
    html += `<div class="xp-bus">
      <div class="xp-bus-top"><span>⬆️ 앞쪽 · 운전석</span><span style="margin-left:auto">🚪 문은 아래쪽</span></div>
      <div class="xp-grid" style="grid-template-columns:repeat(${E.cols},minmax(0,1fr))">${cells}</div>
    </div>`;
    html += `<div class="bd-sub">🎴 카드를 점선 자리로 끌거나, 카드를 누른 뒤 자리를 눌러요</div>`;
    html += `<div class="xp-pool">${pool}</div>`;
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${Object.keys(A.placed).length < E.slots.length ? 'disabled' : ''}>${esc(E.go || '배치 확인!')}</button></div>`;
    return html;
  },

  /* ================= check ================= */
  xpHtmlCheck() {
    const E = this.E, A = this.A;
    const total = E.checks.filter(c => c.ok).length;
    const on = E.checks.filter((c, i) => c.ok && A.checks[i]).length;
    const ready = on === total;
    const days = ['월', '화', '수', '목', '금', '토', '일'];
    const mk = {}, cx = {};
    ((E.week && E.week.marked) || []).forEach(m => { mk[m.d] = m.t; });
    ((E.week && E.week.crossed) || []).forEach(m => { cx[m.d] = m.t; });
    const week = days.map((d, i) => `<div class="xp-day ${mk[i] ? 'mark' : ''} ${cx[i] ? 'cross' : ''}"><b>${d}</b><i></i></div>`).join('');
    const note = Object.keys(mk).map(i => `<span>📌 ${esc(mk[i])}</span>`).join('') + Object.keys(cx).map(i => `<span class="cx">↪ ${esc(cx[i])}</span>`).join('');

    let html = this.head(E.icon || '✅', E.title, E.sub);
    html += `<div class="xp-paper ${A.anim === 'stamp' ? 'stamped' : ''}">
      <div class="xp-paper-top"><b>${esc(E.memoTitle)}</b><span>${esc(E.memoLine)}</span></div>
      <div class="xp-week">${week}</div>
      <div class="xp-weeknote">${note}</div>
      <ul class="xp-checks">${E.checks.map((c, i) => {
        const chk = A.checks[i];
        return `<li><button class="xp-check ${chk ? 'on' : ''} ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpCheck(${i})"><i>${chk ? '✓' : ''}</i><span>${esc(c.t)}</span></button></li>`;
      }).join('')}</ul>
      ${A.stamped ? `<div class="xp-stamp" aria-hidden="true"><b>${esc(E.stamp || '확인')}</b><small>${esc(E.stampSub || '')}</small></div>` : ''}
    </div>`;
    if (!A.done) html += `<div class="bd-foot"><button class="bd-go xp-stampbtn" id="xpGo" onclick="SIT.xpStamp()" ${!ready ? 'disabled' : ''}>🔴 ${esc(E.go || '확인 도장 찍기')}</button></div>`;
    return html;
  },
  xpCheck(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.stamped) return;
    const c = E.checks[i]; if (!c) return;
    if (A.checks[i]) { A.checks[i] = false; A.badIdx = null; Snd.tap(); this.refresh(); return; }
    if (!c.ok) { A.badIdx = i; Snd.err(); this.bad('‘' + c.t + '’ — ' + (c.why || '이건 확인할 항목이 아니에요.')); return; }
    A.checks[i] = true; A.badIdx = null; A.anim = 'pop'; Snd.tap();
    this.refresh();
    const total = E.checks.filter(x => x.ok).length;
    const on = E.checks.filter((x, k) => x.ok && A.checks[k]).length;
    if (on === total) this.good('모두 확인했어요! 이제 [확인 도장]을 찍어요.');
    else this.good('확인했어요. (' + on + '/' + total + ')');
  },
  xpStamp() {
    const E = this.E, A = this.A; if (!A || A.done || A.stamped) return;
    const total = E.checks.filter(c => c.ok).length;
    const on = E.checks.filter((c, i) => c.ok && A.checks[i]).length;
    if (on < total) { Snd.err(); this.bad('아직 체크하지 않은 항목이 있어요.'); return; }
    A.stamped = true; A.anim = 'stamp'; A.badIdx = null;
    try { Snd.tone(120, 0.2, 'square', 0.16, 0, 55); Snd.ping(); } catch (e) { /* */ }
    this.refresh();
    this.later(() => { if (L10.view === 'sit') this.complete(E.doneMsg); }, 820);
  },

  /* ================= shared: go ================= */
  xpGo() {
    const E = this.E, A = this.A; if (!E || !A || A.done) return;
    if (E.type === 'balance') {
      const sliderOk = A.val === E.slider.target;
      const good = E.cards.filter(c => c.ok).length;
      const inN = E.cards.filter((c, i) => c.ok && A.cardsIn[i]).length;
      if (!sliderOk) { Snd.err(); this.bad('슬라이더를 양쪽 다 괜찮은 자리에 맞춰요.'); return; }
      if (inN < good) { Snd.err(); this.bad('절충안 카드를 더 담아야 해요. ' + (E.hint || '')); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
    if (E.type === 'route') {
      const missing = A.slots.filter(s => !s).length;
      if (missing) { Snd.err(); this.bad('아직 비어 있는 칸이 ' + missing + '개 있어요. 카드를 모두 놓아요.'); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
    if (E.type === 'seat') {
      const missing = E.slots.filter(s => !A.placed[s.z]).length;
      if (missing) { Snd.err(); this.bad('점선 자리가 비어 있어요. 카드 ' + missing + '장을 더 놓아요.'); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
    if (E.type === 'vote') {
      if (A.methodIdx == null) { Snd.err(); this.bad('함께할 방법을 먼저 더해요.'); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
  },

  /* ================= route / seat placement ================= */
  xpSlot(z) {
    const E = this.E, A = this.A; if (!E || !A || A.done) return;
    if (E.type === 'route') {
      const si = +z;
      if (A.slots[si]) { A.slots[si] = null; A.sel = null; Snd.tap(); this.refresh(); return; }
      if (A.sel != null) { this.xpPlace(A.sel, si); return; }
      this.good('카드를 먼저 누르거나, 카드를 이 자리로 끌어다 놓아요.');
      return;
    }
    if (E.type === 'seat') {
      const sl = E.slots.find(s => s.z === z); if (!sl) return;
      if (A.placed[z]) { delete A.placed[z]; A.sel = null; Snd.tap(); this.refresh(); return; }
      if (A.sel == null) { this.good('카드를 먼저 누르거나, 카드를 이 점선 자리로 끌어다 놓아요.'); return; }
      this.xpPlaceSeat(A.sel, z);
    }
  },
  xpPlace(i, si) {
    const E = this.E, A = this.A, c = E.cards[i]; if (!c) return;
    if (A.slots[si]) { Snd.err(); this.bad('그 자리는 이미 카드가 있어요. 카드를 눌러 빼요.'); return; }
    const need = E.answer[si];
    if (c.id !== need) {
      Snd.err();
      const why = (E.why && E.why[c.id]) || E.hint || '';
      this.bad('‘' + c.t + '’은(는) ' + E.slots[si] + ' 자리에 맞지 않아요. ' + why);
      return;
    }
    A.slots[si] = c.id; A.sel = null; A.anim = 'pop'; Snd.ok();
    this.refresh();
    const left = A.slots.filter(s => !s).length;
    if (!left) this.good('다 놓았어요! [' + (E.go || '완성!') + ']을 눌러 확인해요.');
    else this.good('좋아요! 다음 자리에 카드를 놓아요.');
  },
  xpPlaceSeat(i, z) {
    const E = this.E, A = this.A, c = E.cards[i]; if (!c) return;
    const sl = E.slots.find(s => s.z === z); if (!sl) return;
    if (A.placed[z]) { Snd.err(); this.bad('그 자리는 이미 카드가 있어요. 먼저 빼요.'); return; }
    if (c.id !== sl.need) {
      Snd.err();
      this.bad('‘' + c.t + '’은(는) 이 자리에 맞지 않아요. 문·운전석·창가를 다시 살펴봐요.');
      return;
    }
    A.placed[z] = c.id; A.sel = null; A.anim = 'pop'; Snd.ok();
    this.refresh();
    const missing = E.slots.filter(s => !A.placed[s.z]).length;
    if (!missing) this.good('다 놓았어요! [' + (E.go || '배치 확인!') + ']을 눌러 확인해요.');
    else this.good('좋아요! 남은 카드를 다른 점선 자리에 놓아요.');
  },
  xpCell(key) {
    const E = this.E, A = this.A; if (!A || A.done) return;
    const why = (E.blockers && E.blockers[key]) || '여기는 알맞은 자리가 아니에요. 운전석·문·창가를 다시 살펴봐요.';
    Snd.err(); this.bad(why);
  },
  xpCardTap(i) {
    const E = this.E, A = this.A; if (!E || !A || A.done) return;
    const c = E.cards[i]; if (!c) return;
    if (E.type === 'route') {
      A.sel = (A.sel === i) ? null : i; Snd.tap(); this.refresh();
      if (A.sel != null) this.good('‘' + c.t + '’ 카드를 들었어요. 놓을 자리를 눌러요.');
      return;
    }
    if (E.type === 'seat') {
      if (Object.keys(A.placed).map(k => A.placed[k]).indexOf(c.id) >= 0) return;
      A.sel = (A.sel === i) ? null : i; Snd.tap(); this.refresh();
      if (A.sel != null) this.good('‘' + c.t + '’ 카드를 들었어요. 점선 자리를 눌러요.');
    }
  },

  /* ================= drag (route · seat) ================= */
  bind() {
    if (this._bound) return; this._bound = true;
    document.addEventListener('pointerdown', e => {
      if (this.step !== 2 || this.finished || !this.E) return;
      if (this.E.type !== 'route' && this.E.type !== 'seat') return;
      const card = e.target.closest && e.target.closest('.xp-card[data-i]');
      if (!card || card.disabled) return;
      if (e.button != null && e.button !== 0) return;
      this._drag = { i: +card.dataset.i, x: e.clientX, y: e.clientY, moved: false, el: card, ghost: null, label: card.dataset.label || card.textContent.trim() };
      this._mv = ev => this.dragMove(ev);
      this._up = ev => this.dragEnd(ev);
      window.addEventListener('pointermove', this._mv);
      window.addEventListener('pointerup', this._up);
      window.addEventListener('pointercancel', this._up);
    }, true);
    document.addEventListener('click', e => {
      if (this.step !== 2 || !this.A || this.A.sel == null) return;
      if (e.target.closest && (e.target.closest('.xp-slot') || e.target.closest('.xp-card') || e.target.closest('.xp-cell'))) return;
      this.A.sel = null; this.refresh();
    });
  },
  dragMove(e) {
    const d = this._drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.sqrt(dx * dx + dy * dy) < 8) return;
    if (!d.moved) {
      d.moved = true;
      const g = document.createElement('div'); g.className = 'xp-ghost'; g.textContent = d.label;
      document.body.appendChild(g); d.ghost = g;
      d.el.classList.add('dragging');
      document.body.classList.add('xp-dragging');
    }
    d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('.xp-slot[data-z], .xp-cell.slot[data-z], .xp-node[data-z]');
    document.querySelectorAll('.xp-slot.over, .xp-cell.over, .xp-node.over').forEach(x => x.classList.remove('over'));
    if (zone) zone.classList.add('over');
    if (e.cancelable) e.preventDefault();
  },
  dragEnd(e) {
    const d = this._drag; this._drag = null;
    if (this._mv) { window.removeEventListener('pointermove', this._mv); this._mv = null; }
    if (this._up) { window.removeEventListener('pointerup', this._up); window.removeEventListener('pointercancel', this._up); this._up = null; }
    if (!d) return;
    if (d.ghost) d.ghost.remove();
    if (d.el) d.el.classList.remove('dragging');
    document.body.classList.remove('xp-dragging');
    document.querySelectorAll('.xp-slot.over, .xp-cell.over, .xp-node.over').forEach(x => x.classList.remove('over'));
    if (!d.moved) return; // tap → 카드의 onclick(xpCardTap)이 받아요
    const E = this.E, A = this.A; if (!E || !A || A.done) return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('.xp-slot[data-z], .xp-cell.slot[data-z], .xp-node[data-z]');
    if (!zone) return;
    if (E.type === 'route') this.xpPlace(d.i, +zone.dataset.z);
    else if (E.type === 'seat') this.xpPlaceSeat(d.i, zone.dataset.z);
  },

  /* ================= feedback ================= */
  good(text, sub) { this.setFb({ kind: 'ok', text: text, sub: sub || '' }); },
  bad(text, sub) { this.setFb({ kind: 'err', text: text, sub: sub || '다시 살펴보고 골라요!' }); this.shakeBoard(); },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1 || this.finished) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      if (el) el.classList.add('correct');
      document.querySelectorAll('.opt').forEach((b, k) => { if (k !== i) b.classList.add('dim'); });
      this.A.anim = 'in';
      this.renderLeft();
      this.renderDock();
      this.setFb({ kind: 'ok', text: '정답이에요! 오른쪽에서 그대로 직접 해 보세요.', sub: s.ok });
      if (window.innerWidth <= 860) this.later(() => { const b = document.getElementById('svBoard'); if (b) { try { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* */ } } }, 80);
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
    this.refresh();
    const wasDone = !!L10.done[s.id];
    L10.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: text || s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L10.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L10.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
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
      L10.go('stage', g.no);
    }
  },
};
