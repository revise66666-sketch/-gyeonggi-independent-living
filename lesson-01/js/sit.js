/* ============================================================
   SIT — 상황 연습
   1단계: 알맞은 대처 고르기 (질문·토스형 보기 4개)
   2단계: 고른 그대로 오른쪽에서 "직접 해 보기" — 체험 6종
     hazard    위험 요소 찾아 누르기 → 안전 표시(안전 콘·마른 길 마커) 놓기
     look      돋보기로 신호·차량·표지판 확인 → 안전한 길로 이동
     compose   위치·상태·요청 칩 조립 → 말풍선 전송 (교내 내선 다이얼)
     distance  거리 슬라이더 벌리기 → 거절 말풍선 → 사람 있는 곳 이동
     care      먼저 묻기 칩 → 통로 정리(드래그·탭) → 넓은 길 고르기
     judge     안전·주의·위험 3단 스위치 → 이유 칩 → 확인 도장 쾅
   데이터: js/expdata.js (window.L01_EXP[S01~S18])
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 */
const SIT_SCENE = {
  "S01": { src: "img/x-s01.jpg", alt: "교실 통로 바닥에 놓인 가방과 의자" },
  "S02": { src: "img/x-s02.jpg", alt: "비 오는 날 젖어 번쩍이는 급식실 입구" },
  "S03": { src: "img/x-s03.jpg", alt: "축제 준비 복도, 바닥을 가로지른 전선과 공구 상자" },
  "S04": { src: "img/x-s04.jpg", alt: "하굣길 횡단보도, 초록불과 다가오는 차" },
  "S05": { src: "img/x-s05.jpg", alt: "골목 주차장, 차 사이와 전동킥보드" },
  "S06": { src: "img/x-s06.jpg", alt: "학교 옆 공사 구간의 안전선과 우회 표지판" },
  "S07": { src: "img/st3.jpg", alt: "체육관에서 넘어져 발목을 잡은 친구와 선생님" },
  "S08": { src: "img/sit-S08.jpg", alt: "복지관 안내 데스크 앞에서 서류를 들고 헤매는 서하" },
  "S09": { src: "img/sit-S09.jpg", alt: "3층 복도 과학실 문틈으로 새어 나오는 연기와 도윤" },
  "S10": { src: "img/f05-d.jpg", alt: "하굣길 학교 앞, 손짓하며 다가오는 낯선 사람" },
  "S11": { src: "img/sit-S11.jpg", alt: "차에서 태워 주겠다며 손짓하는 선배와 물러서는 민준" },
  "S12": { src: "img/sit-S12.jpg", alt: "전시관에서 휴대전화를 들이미는 낯선 사람과 손을 드는 서하" },
  "S13": { src: "img/sit-S13.jpg", alt: "가방 때문에 막힌 교실 통로와 휠체어를 탄 도윤" },
  "S14": { src: "img/sit-S14.jpg", alt: "청소 카트와 박스가 놓인 좁은 복도와 도윤" },
  "S15": { src: "img/sit-S15.jpg", alt: "비 오는 날 미끄러운 경사로와 승강기 앞의 도윤" },
  "S16": { src: "img/st6.jpg", alt: "교실 뒤 문어발 콘센트와 부푼 보조배터리" },
  "S17": { src: "img/sit-S17.jpg", alt: "저녁 무인 매장, 문 쪽을 지켜보는 낯선 사람과 CCTV" },
  "S18": { src: "img/sit-S18.jpg", alt: "가로등 꺼진 밤 골목, 뒤따라오는 그림자" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const SIT = {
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
    this.E = (window.L01_EXP || {})[s.id] || null;
    this.A = this.initA();
    this.bind();
    this.render();
  },

  initA() {
    const E = this.E || {};
    const base = { done: false, anim: null };
    switch (E.type) {
      case 'hazard': return Object.assign(base, { found: [], toolSel: null, placed: false, badSpot: null, badTool: null });
      case 'look': return Object.assign(base, { seen: [], lens: null, pathIdx: null, badPath: null, moved: false });
      case 'compose': return Object.assign(base, { picks: [], sent: false, dialDone: false, dialIdx: null, bad: null, badDial: null });
      case 'distance': return Object.assign(base, { dist: 0, msgIdx: null, placeIdx: null, bad: null, badPlace: null });
      case 'care': return Object.assign(base, { askIdx: null, moved: {}, pathIdx: null, bad: null, badAsk: null, badPath: null });
      case 'judge': return Object.assign(base, { level: null, levelOk: false, picked: [], stamped: false, badLevel: null, bad: null });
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
        <button class="back" onclick="L01.go('stage',${g.no})">‹ 스테이지</button>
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
                  <div class="q-face"><img class="q-face-img" src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span class="q-face-em">${s.pic === 'fteacher' || s.pic === 'mteacher' ? '🙂' : '🙂'}</span></div>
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
        </section>
        <section class="sv-dock">
          <div class="sv-board" id="svBoard"></div>
          <div class="sv-note" id="svNote">🛡️ 정답을 고르면 여기서 직접 해 볼 수 있어요</div>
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
  counts() {
    const E = this.E, A = this.A; if (!E || !A) return {};
    if (E.type === 'hazard') {
      const need = E.spots.filter(x => x.ok).length;
      const got = E.spots.filter(x => x.ok && A.found.indexOf(x.id) >= 0).length;
      return { need, got };
    }
    if (E.type === 'look') return { need: E.spots.length, got: A.seen.length };
    if (E.type === 'compose') return { need: E.groups.length, got: A.picks.length };
    if (E.type === 'care') {
      const need = E.items.filter(x => x.move).length;
      const got = E.items.filter(x => x.move && A.moved[x.id]).length;
      return { need, got };
    }
    if (E.type === 'judge') {
      const need = E.reasons.filter(x => x.ok).length;
      const got = E.reasons.filter((x, i) => x.ok && A.picked.indexOf(i) >= 0).length;
      return { need, got };
    }
    return {};
  },
  checklist() {
    const E = this.E, A = this.A; if (!E || !A) return [];
    switch (E.type) {
      case 'hazard': {
        const c = this.counts();
        return [
          { t: `위험 요소 ${c.need}개 찾기 (${c.got}/${c.need})`, done: c.got === c.need },
          { t: `${E.place.label}`, done: A.placed },
          { t: `[다 확인했어요] 누르기`, done: !!A.done },
        ];
      }
      case 'look':
        return [
          { t: `돋보기로 확인하기 (${A.seen.length}/${E.spots.length})`, done: A.seen.length === E.spots.length },
          { t: '안전한 길 고르기', done: A.pathIdx != null },
          { t: `[${E.go || '안전하게 이동'}] 누르기`, done: !!A.done },
        ];
      case 'compose': {
        const arr = [
          { t: `위치·상태·요청 말 만들기 (${A.picks.length}/${E.groups.length})`, done: A.picks.length === E.groups.length },
          { t: `[${E.send}] 누르기`, done: A.sent },
        ];
        if (E.dial) arr.push({ t: '교내 전화 연결하기', done: A.dialDone });
        return arr;
      }
      case 'distance':
        return [
          { t: '안전 거리까지 벌리기', done: A.dist === E.slider.target },
          { t: '거절 말 보내기', done: A.msgIdx != null },
          { t: '사람 있는 곳으로 이동하기', done: A.placeIdx != null },
        ];
      case 'care': {
        const c = this.counts();
        return [
          { t: '먼저 물어보기', done: A.askIdx != null },
          { t: `통로 정리하기 (${c.got}/${c.need})`, done: c.got === c.need },
          { t: '넓은 길 고르기', done: A.pathIdx != null },
        ];
      }
      case 'judge': {
        const c = this.counts();
        return [
          { t: '안전·주의·위험 스위치 맞추기', done: A.levelOk },
          { t: `이유 칩 모두 고르기 (${c.got}/${c.need})`, done: c.got === c.need },
          { t: `[${E.stamp} 도장 찍기] 누르기`, done: !!A.done },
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
      if (note) note.textContent = '🛡️ 정답을 고르면 여기서 직접 해 볼 수 있어요';
      return;
    }
    el.innerHTML = this.xpHtml();
    if (note) note.textContent = (this.E && this.E.note) || '직접 눌러서 해 보세요';
    if (this.A && this.A.anim) requestAnimationFrame(() => { if (this.A) this.A.anim = null; });
    if (this.E && this.E.type === 'look') { const draw = () => { try { this.drawLookLines(); } catch (e) { /* */ } }; draw(); requestAnimationFrame(draw); this.later(draw, 140); }
  },
  refresh() { this.renderLeft(); this.renderDock(); },
  lockHtml() {
    const E = this.E || {};
    return `<div class="bd-lock">
      <div class="bd-lock-ico">${E.icon || '🛡️'}</div>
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
    if (E.type === 'hazard') body = this.xpHtmlHazard();
    else if (E.type === 'look') body = this.xpHtmlLook();
    else if (E.type === 'compose') body = this.xpHtmlCompose();
    else if (E.type === 'distance') body = this.xpHtmlDistance();
    else if (E.type === 'care') body = this.xpHtmlCare();
    else if (E.type === 'judge') body = this.xpHtmlJudge();
    const A = this.A;
    return `<div class="xp xt-${E.type} ${A.done ? 'is-done' : ''} ${A.anim ? 'anim-' + A.anim : ''}" data-xtype="${E.type}">
      ${body}
      ${A.done ? `<div class="bd-done">🎉 ${esc(E.doneMsg || '완료!')}</div>` : ''}
    </div>`;
  },
  ico3(o) { return (o && o.img) ? `<img class="ic3d" src="${o.img}" alt="">` : ((o && o.icon) || ''); },
  head(icon, title, sub) {
    return `<div class="bd-head"><span class="bd-ico">${icon}</span><div class="bd-ht"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div>`;
  },

  /* ================= hazard ================= */
  xpHtmlHazard() {
    const E = this.E, A = this.A, c = this.counts();
    const allFound = c.got === c.need;
    const spotHtml = E.spots.map(sp => {
      const found = A.found.indexOf(sp.id) >= 0;
      const miss = A.badSpot === sp.id;
      return `<button class="hz-spot ${found ? 'found' : ''} ${miss ? 'miss' : ''}" style="left:${sp.x}%;top:${sp.y}%" onclick="SIT.xpSpot('${sp.id}')" aria-label="${esc(sp.label)}">
        <span class="hz-pin">${found ? '✓' : (miss ? '✕' : '?')}</span><span class="hz-lab">${esc(sp.label)}</span></button>`;
    }).join('');
    return `${this.head(E.icon, E.title, E.sub)}
      <div class="xp-scene hz-scene" style="background-image:url(${E.scene})">
        ${spotHtml}
        ${(allFound && !A.placed) ? `<button class="hz-zone" style="left:${E.place.x}%;top:${E.place.y}%" onclick="SIT.xpPlaceZone()"><span>${A.toolSel != null ? this.ico3(E.tools[A.toolSel]) : '＋'}</span><b>${esc(E.place.label)}</b></button>` : ''}
        ${A.placed ? `<div class="hz-placed" style="left:${E.place.x}%;top:${E.place.y}%"><span>${A.toolSel != null ? this.ico3(E.tools[A.toolSel]) : '🚧'}</span><b>${esc(E.place.result)}</b></div>` : ''}
      </div>
      <div class="xp-block">
        <div class="bd-sub">⚠️ 위험 요소 찾기 <small>${c.got}/${c.need} · 화면의 이름표를 눌러요</small></div>
        ${allFound && !A.placed ? `<div class="xp-chips">${E.tools.map((t, i) => `<button class="xp-chip hz-tool ${A.toolSel === i ? 'on' : ''} ${A.badTool === i ? 'shake' : ''}" onclick="SIT.xpTool(${i})">${t.img ? `<img class="ic3d" src="${t.img}" alt="">` : t.icon} ${esc(t.label)}</button>`).join('')}</div>
        <div class="hz-tip">${A.toolSel != null ? '이제 화면의 ‘' + esc(E.place.label) + '’ 자리를 눌러요.' : '알맞은 표시 도구를 고른 뒤 화면의 자리를 눌러요.'}</div>` : ''}
      </div>
      ${!A.done ? `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${!A.placed ? 'disabled' : ''}>다 확인했어요</button></div>` : ''}`;
  },
  xpSpot(id) {
    const E = this.E, A = this.A; if (!A || A.done || A.placed) return;
    const sp = E.spots.find(x => x.id === id); if (!sp) return;
    const at = A.found.indexOf(id);
    if (at >= 0) return;
    if (sp.ok) {
      A.found.push(id); A.badSpot = null; A.anim = 'pop'; Snd.ok();
      this.refresh();
      const c = this.counts();
      if (c.got === c.need) this.good('위험 요소를 모두 찾았어요! 이제 안전 표시를 놓아요.');
      else this.good('위험 요소 ‘' + sp.label + '’을(를) 찾았어요! (' + c.got + '/' + c.need + ')');
    } else {
      A.badSpot = id; Snd.err(); this.refresh(); this.bad(sp.why || '그건 위험 요소가 아니에요.');
    }
  },
  xpTool(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.placed) return;
    if (A.toolSel != null) return;
    const t = E.tools[i]; if (!t) return;
    if (!t.ok) { A.badTool = i; Snd.err(); this.refresh(); this.bad(t.why || '다른 도구를 골라요.'); return; }
    A.toolSel = i; A.badTool = null; A.anim = 'pop'; Snd.tap();
    this.refresh(); this.good('‘' + t.label + '’을(를) 골랐어요. 화면에서 놓을 자리를 눌러요.');
  },
  xpPlaceZone() {
    const E = this.E, A = this.A; if (!A || A.done || A.placed) return;
    if (A.toolSel == null) { Snd.err(); this.bad('먼저 아래에서 알맞은 표시 도구를 골라요.'); return; }
    A.placed = true; A.anim = 'pop'; Snd.heart(); this.later(() => Snd.ping(), 150);
    this.refresh(); this.good(E.place.result);
  },

  /* ================= look ================= */
  xpHtmlLook() {
    const E = this.E, A = this.A;
    const allSeen = A.seen.length === E.spots.length;
    const sp = A.lens ? E.spots.find(x => x.id === A.lens) : null;
    /* 아픈 곳처럼 작은 점은 사진 속 정확한 자리에만 두고(얼굴·사물을 가리지 않게),
       이름표는 사진 아래쪽 기둥에 알약으로 빼서 얇은 화살표 선으로 이어 준다. */
    const anchors = E.spots.map(s => {
      const seen = A.seen.indexOf(s.id) >= 0;
      return `<button class="lk-anchor ${seen ? 'seen' : ''}" style="left:${s.x}%;top:${s.y}%" data-key="${s.id}" onclick="SIT.xpLens('${s.id}')" aria-label="${esc(s.label)}"><span class="lk-dot"></span></button>`;
    }).join('');
    const pills = E.spots.slice().sort((a, b) => a.x - b.x).map(s => {
      const seen = A.seen.indexOf(s.id) >= 0;
      return `<button class="lk-pill ${seen ? 'seen' : ''}" data-key="${s.id}" onclick="SIT.xpLens('${s.id}')" aria-label="${esc(s.label)}"><span class="lk-pill-ic" aria-hidden="true">🔍</span><span>${seen ? '✓ ' : ''}${esc(s.label)}</span></button>`;
    }).join('');
    let html = this.head(E.icon, E.title, E.sub);
    html += `<div class="xp-scene lk-scene" style="background-image:url(${E.scene})">
      <svg class="lk-lines" id="lkLines" aria-hidden="true"></svg>
      ${anchors}
      <div class="lk-pills" id="lkPills">${pills}</div>
      ${sp ? `<div class="lk-over" role="dialog" aria-label="${esc(sp.label)} 확대">
        <div class="lk-zoom" style="background-image:url(${E.scene});background-position:${sp.x}% ${sp.y}%"></div>
        <div class="lk-cap"><b>🔍 ${esc(sp.label)}</b><p>${esc(sp.text)}</p>
          <button class="lk-close" onclick="SIT.xpLensClose()">닫기</button></div>
      </div>` : ''}
      ${A.moved ? `<div class="lk-moved"><span>🚶</span><b>안전하게 이동했어요 → ${esc(E.goal || '도착')}</b></div>` : ''}
    </div>`;
    html += `<div class="xp-block">
      <div class="bd-sub">🔍 돋보기로 확인하기 <small>${A.seen.length}/${E.spots.length} · 반짝이는 곳을 눌러요</small></div>
      ${!allSeen ? `<div class="lk-tip">멈춰서 반짝이는 곳을 모두 눌러 크게 확인해요.</div>` : ''}
    </div>`;
    if (allSeen && !A.done) {
      html += `<div class="xp-block">
        <div class="bd-sub">🚶 안전한 길 고르기 <small>이제 어떻게 이동할까요?</small></div>
        <div class="lk-paths">${E.paths.map((p, i) => `<button class="xp-chip lk-path ${A.pathIdx === i ? 'on' : ''} ${A.badPath === i ? 'shake' : ''}" onclick="SIT.xpPath(${i})">${A.pathIdx === i ? '✓ ' : ''}${esc(p.t)}</button>`).join('')}</div>
      </div>`;
      html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpGo()" ${A.pathIdx == null ? 'disabled' : ''}>${esc(E.go || '안전하게 이동')} →</button></div>`;
    }
    return html;
  },
  /* 돋보기(확인) 장면: 알약(사진 아래 기둥) → 작은 점(정확한 자리) 얇은 화살표 선 */
  drawLookLines() {
    const scene = document.querySelector('.lk-scene'); if (!scene) return;
    const svg = scene.querySelector('.lk-lines'); if (!svg) return;
    const E = this.E, A = this.A; if (!E || !A || E.type !== 'look' || this.step !== 2) return;
    const W = scene.clientWidth, H = scene.clientHeight; if (!W || !H) return;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const sr = scene.getBoundingClientRect();
    let out = '';
    E.spots.forEach(s => {
      const pill = scene.querySelector('.lk-pill[data-key="' + s.id + '"]');
      const dot = scene.querySelector('.lk-anchor[data-key="' + s.id + '"] .lk-dot');
      if (!pill || !dot) return;
      const seen = A.seen.indexOf(s.id) >= 0;
      const dr = dot.getBoundingClientRect(), pr = pill.getBoundingClientRect();
      const px = dr.left - sr.left + dr.width / 2, py = dr.top - sr.top + dr.height / 2;
      const bx = pr.left - sr.left + pr.width / 2, by = pr.top - sr.top;
      const dx = px - bx, dy = py - by, len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const rDot = dr.width / 2;
      const tipX = px - ux * (rDot + 2), tipY = py - uy * (rDot + 2);
      const head = 7, baseX = tipX - ux * head, baseY = tipY - uy * head, hw = 3.6;
      const col = seen ? '#065F55' : '#0F766E';
      out += '<line x1="' + bx.toFixed(1) + '" y1="' + (by - 1).toFixed(1) + '" x2="' + (baseX + ux * 1.5).toFixed(1) + '" y2="' + (baseY + uy * 1.5).toFixed(1) + '" stroke="' + col + '" stroke-width="' + (seen ? 2.2 : 1.7) + '" stroke-linecap="round" opacity="' + (seen ? .95 : .8) + '"/>';
      out += '<polygon points="' + tipX.toFixed(1) + ',' + tipY.toFixed(1) + ' ' + (baseX + nx * hw).toFixed(1) + ',' + (baseY + ny * hw).toFixed(1) + ' ' + (baseX - nx * hw).toFixed(1) + ',' + (baseY - ny * hw).toFixed(1) + '" fill="' + col + '" opacity="' + (seen ? .95 : .85) + '"/>';
    });
    svg.innerHTML = out;
  },
  xpLens(id) {
    const E = this.E, A = this.A; if (!A || A.done || A.moved) return;
    const s = E.spots.find(x => x.id === id); if (!s) return;
    A.lens = id;
    if (A.seen.indexOf(id) < 0) { A.seen.push(id); Snd.tap(); } else Snd.click();
    this.refresh();
    if (A.seen.length === E.spots.length) this.good('모두 확인했어요! 창을 닫고 안전한 길을 골라요.');
    else this.good('돋보기로 ‘' + s.label + '’을(를) 확인했어요. (' + A.seen.length + '/' + E.spots.length + ')');
  },
  xpLensClose() {
    const A = this.A; if (!A) return;
    A.lens = null; Snd.click(); this.refresh();
  },
  xpPath(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.pathIdx != null) return;
    const p = E.paths[i]; if (!p) return;
    if (!p.ok) { A.badPath = i; Snd.err(); this.refresh(); this.bad(p.why || '다시 살펴보고 골라요.'); return; }
    A.pathIdx = i; A.badPath = null; A.moved = true; A.anim = 'pop'; Snd.ok();
    this.refresh(); this.good('안전한 길을 골랐어요! [' + (E.go || '안전하게 이동') + ']을 눌러요.');
  },

  /* ================= compose ================= */
  xpHtmlCompose() {
    const E = this.E, A = this.A, s = this.sit;
    const chosen = A.picks.map((pi, gi) => E.groups[gi].chips[pi]).filter(Boolean);
    const composed = chosen.map(c => c.t).join(' ');
    const cur = A.picks.length;
    let bubbles = '';
    if (A.sent) {
      bubbles = `<div class="xp-cb me soft">${esc(composed)}</div>`;
      if (!E.dial || A.dialDone) bubbles += `<div class="xp-cb them reply">${esc(E.reply)}</div>`;
    }
    const draft = A.sent
      ? `<span class="xp-muted ok">${E.dial && !A.dialDone ? '전화로 연결해요' : '전달했어요 ✓'}</span>`
      : (chosen.length ? chosen.map(c => `<span class="xp-dchip">${esc(c.t)}</span>`).join('') : `<span class="xp-muted">아래에서 ‘${esc(E.groups[0].label)}’ 칩부터 골라요</span>`);

    let html = this.head(E.icon, E.title, E.sub);
    html += `<div class="xp-chat">
      <div class="xp-chat-top"><img src="${faceSrc(s.pic)}" alt=""><b>${esc(E.who || '상대')}</b><small>${esc(s.med)}</small></div>
      <div class="xp-chat-body">${bubbles || '<div class="xp-cb them">' + esc(E.lockLine || '어떻게 말할지 골라 주세요.') + '</div>'}</div>
      <div class="xp-draft">${draft}</div>
    </div>`;

    if (!A.sent) {
      const g = E.groups[cur];
      if (g) {
        html += `<div class="xp-block">
          <div class="bd-sub">🧩 ${cur + 1}번째 · ${esc(g.label)}</div>
          <div class="xp-chips">${g.chips.map((c, i) => `<button class="xp-chip cm-chip ${A.bad === cur + ':' + i ? 'shake' : ''}" onclick="SIT.xpChip(${i})">${esc(c.t)}</button>`).join('')}</div>
        </div>`;
      }
      html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpSend()" ${cur < E.groups.length ? 'disabled' : ''}>${esc(E.send || '말하기')} →</button></div>`;
    } else if (E.dial && !A.dialDone) {
      html += `<div class="xp-block cm-dial">
        <div class="bd-sub">☎️ ${esc(E.dial.label)}</div>
        <div class="xp-chips">${E.dial.options.map((o, i) => `<button class="xp-chip cm-key ${A.badDial === i ? 'shake' : ''}" onclick="SIT.xpDial(${i})">${esc(o.t)}</button>`).join('')}</div>
      </div>`;
    }
    return html;
  },
  xpChip(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.sent) return;
    const cur = A.picks.length, g = E.groups[cur]; if (!g) return;
    const c = g.chips[i]; if (!c) return;
    if (!c.ok) { A.bad = cur + ':' + i; Snd.err(); this.refresh(); this.bad(c.why || '다시 골라요.'); return; }
    A.picks.push(i); A.bad = null; A.anim = 'pop'; Snd.tap();
    this.refresh();
    const nx = E.groups[cur + 1];
    if (nx) this.good('좋아요! 이제 ‘' + nx.label + '’ 칩을 골라요.');
    else this.good('말이 완성됐어요! [' + (E.send || '말하기') + ']을 눌러요.');
  },
  xpSend() {
    const E = this.E, A = this.A; if (!A || A.done || A.sent) return;
    if (A.picks.length < E.groups.length) { Snd.err(); this.bad('아직 고르지 않은 칩이 있어요.'); return; }
    A.sent = true; A.anim = 'pop'; Snd.ping();
    this.refresh();
    if (E.dial) { this.good('이제 어디로 연결할지 골라요.'); return; }
    this.good('말했어요!');
    this.later(() => { if (this.A === A && L01.view === 'sit') this.complete(E.doneMsg); }, 1100);
  },
  xpDial(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.dialDone) return;
    const o = E.dial.options[i]; if (!o) return;
    if (!o.ok) { A.badDial = i; Snd.err(); this.refresh(); this.bad(o.why || '다른 곳을 골라요.'); return; }
    A.dialIdx = i; A.dialDone = true; A.badDial = null; A.anim = 'pop'; Snd.heart();
    this.refresh(); this.good('연결됐어요!');
    this.later(() => { if (this.A === A && L01.view === 'sit') this.complete(E.doneMsg); }, 1300);
  },

  /* ================= distance ================= */
  dsPersonLeft(d) { return 26 + d * 21; },
  xpHtmlDistance() {
    const E = this.E, A = this.A;
    const T = E.slider.target;
    const safe = A.dist === T;
    const pL = this.dsPersonLeft(A.dist);
    let html = this.head(E.icon, E.title, E.sub);
    const arrived = A.placeIdx != null;
    html += `<div class="xp-scene ds-scene${arrived ? ' arrived' : ''}" id="dsScene"${(arrived && E.bg) ? ` style="background-image:url(${E.bg})"` : ''}>
      <div class="ds-road"></div>
      <div class="ds-me" style="left:10%"><img class="ds-fig" src="img/3d/person-me.webp" alt="나"><b>나</b></div>
      <div class="ds-gap" id="dsGap" style="left:17%;width:${8 + A.dist * 21}%"><i></i><small id="dsGapT">${safe ? '안전 거리!' : esc(E.slider.stops[A.dist])}</small></div>
      <div class="ds-person ${safe ? 'safe' : 'close'}" id="dsPerson" style="left:${pL}%"><img class="ds-fig" src="${E.person.img || 'img/3d/person-stranger.webp'}" alt="${esc(E.person.name)}"><b>${esc(E.person.name)}</b></div>
      ${arrived ? `<div class="ds-arrive-tag">📍 ${esc(E.place)}</div>` : ''}
    </div>`;
    html += `<div class="xp-slider">
      <div class="bd-sub">↔️ ${esc(E.slider.label)} <small>${safe ? '안전 거리예요!' : '오른쪽으로 밀어 거리를 벌려요'}</small></div>
      <input type="range" id="xpRange" class="xp-range" min="0" max="${T}" step="1" value="${A.dist}" oninput="SIT.xpDist(this.value)" onchange="SIT.xpDistEnd()" aria-label="${esc(E.slider.label)}" ${A.msgIdx != null ? 'disabled' : ''}>
      <div class="xp-ticks" id="dsTicks">${E.slider.stops.map((t, i) => `<span class="${i === A.dist ? 'on' : ''}">${esc(t)}</span>`).join('')}</div>
    </div>`;
    if (safe) {
      if (A.msgIdx == null) {
        html += `<div class="xp-block">
          <div class="bd-sub">💬 거절 말 고르기 <small>짧고 분명하게</small></div>
          <div class="xp-chips">${E.msgs.map((m, i) => `<button class="xp-chip ds-msg ${A.bad === i ? 'shake' : ''}" onclick="SIT.xpMsg(${i})">${esc(m.t)}</button>`).join('')}</div>
        </div>`;
      } else {
        html += `<div class="xp-cb me soft ds-said"><span>나</span> ${esc(E.msgs[A.msgIdx].t)}</div>`;
        if (A.placeIdx == null) {
          html += `<div class="xp-block">
            <div class="bd-sub">🏃 어디로 이동할까요? <small>사람이 있는 밝은 곳</small></div>
            <div class="xp-chips">${E.places.map((pl, i) => `<button class="xp-chip ds-place ${A.badPlace === i ? 'shake' : ''}" onclick="SIT.xpPlace(${i})">${pl.icon} ${esc(pl.t)}</button>`).join('')}</div>
          </div>`;
        } else {
          html += `<div class="xp-friend happy ds-arrive"><div class="xp-fbody"><b>📍 ${esc(E.place)}</b><p class="xp-reply">${esc(E.placeDone || '도착했어요!')}</p></div></div>`;
        }
      }
    }
    return html;
  },
  paintDistance() {
    const E = this.E, A = this.A, T = E.slider.target;
    const safe = A.dist === T;
    const p = document.getElementById('dsPerson'), g = document.getElementById('dsGap'), gt = document.getElementById('dsGapT');
    if (p) { p.style.left = this.dsPersonLeft(A.dist) + '%'; p.className = 'ds-person ' + (safe ? 'safe' : 'close'); }
    if (g) g.style.width = (8 + A.dist * 21) + '%';
    if (gt) gt.textContent = safe ? '안전 거리!' : E.slider.stops[A.dist];
    document.querySelectorAll('#dsTicks span').forEach((t, i) => t.classList.toggle('on', i === A.dist));
  },
  xpDist(v) {
    const E = this.E, A = this.A; if (!E || !A || A.done || E.type !== 'distance' || A.msgIdx != null) return;
    const nv = Math.max(0, Math.min(E.slider.target, Math.round(+v)));
    if (nv === A.dist) return;
    A.dist = nv; A.bad = null; Snd.tap();
    this.paintDistance();
  },
  xpDistEnd() {
    const E = this.E, A = this.A; if (!A || A.done || A.msgIdx != null) return;
    this.refresh();
    if (A.dist === E.slider.target) this.good('두 팔 길이 이상 벌렸어요! 이제 거절 말을 골라요.');
    else this.good('조금 더! 오른쪽 끝까지 밀어요.');
  },
  xpMsg(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.msgIdx != null) return;
    const m = E.msgs[i]; if (!m) return;
    if (!m.ok) { A.bad = i; Snd.err(); this.refresh(); this.bad(m.why || '다시 골라요.'); return; }
    A.msgIdx = i; A.bad = null; A.anim = 'pop'; Snd.heart();
    this.refresh(); this.good('분명하게 거절했어요! (' + (E.reply || '') + ') 이제 사람 있는 곳으로 가요.');
  },
  xpPlace(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.placeIdx != null) return;
    const pl = E.places[i]; if (!pl) return;
    if (!pl.ok) { A.badPlace = i; Snd.err(); this.refresh(); this.bad(pl.why || '사람이 있는 곳을 골라요.'); return; }
    A.placeIdx = i; A.badPlace = null; A.anim = 'pop'; Snd.ping();
    this.refresh(); this.good(E.placeDone || '도착했어요!');
    this.later(() => { if (this.A === A && L01.view === 'sit') this.complete(E.doneMsg); }, 1100);
  },

  /* ================= care ================= */
  xpHtmlCare() {
    const E = this.E, A = this.A, c = this.counts();
    let html = this.head(E.icon, E.title, E.sub);
    if (A.askIdx == null) {
      html += `<div class="xp-block">
        <div class="bd-sub">🙋 ${esc(E.askLabel)} <small>도윤에게 먼저 물어요</small></div>
        <div class="xp-chips">${E.askChips.map((ch, i) => `<button class="xp-chip care-ask ${A.badAsk === i ? 'shake' : ''}" onclick="SIT.xpAsk(${i})">${esc(ch.t)}</button>`).join('')}</div>
      </div>`;
      return html;
    }
    html += `<div class="xp-friend happy">
      <div class="xp-fface"><img src="${faceSrc('wheel')}" alt="도윤 3D 얼굴"><span>😊</span></div>
      <div class="xp-fbody"><b>도윤</b><p class="xp-reply">${esc(E.askReply || '고마워! 같이 가자.')}</p></div>
    </div>`;
    const leftItems = E.items.map((it, i) => ({ it, i })).filter(x => !A.moved[x.it.id]);
    const zoneItems = E.items.filter(it => A.moved[it.id]);
    html += `<div class="xp-block">
      <div class="bd-sub">🎒 ${esc(E.fixLabel || '통로 정리')} <small>${c.got}/${c.need} · 끌어다 놓거나 눌러서 옮겨요</small></div>
      <div class="care-board">
        <div class="care-items">
          ${leftItems.map(({ it, i }) => `<button class="care-item ${A.bad === i ? 'shake' : ''}" data-i="${i}" data-label="${esc(it.icon + ' ' + it.t)}" onclick="SIT.xpItem(${i})"><em>${it.icon}</em><span>${esc(it.t)}</span></button>`).join('') || '<span class="xp-muted ok">통로가 비었어요!</span>'}
        </div>
        <div class="care-zone" data-z="zone" id="careZone">
          <small>${esc(E.fixZone || '정리함')}</small>
          <div class="care-in">${zoneItems.map(it => `<span class="xp-dchip">${it.icon} ${esc(it.t)}</span>`).join('') || '<span class="xp-muted">여기로 옮겨요</span>'}</div>
        </div>
      </div>
    </div>`;
    if (c.got === c.need) {
      html += `<div class="xp-block">
        <div class="bd-sub">🚶 ${esc(E.pathLabel || '함께 갈 길')} <small>둘 다 지나갈 수 있는 길</small></div>
        <div class="xp-chips">${E.paths.map((p, i) => `<button class="xp-chip care-path ${A.pathIdx === i ? 'on' : ''} ${A.badPath === i ? 'shake' : ''}" onclick="SIT.xpPathCare(${i})">${A.pathIdx === i ? '✓ ' : ''}${esc(p.t)}</button>`).join('')}</div>
      </div>`;
    }
    return html;
  },
  xpAsk(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.askIdx != null) return;
    const ch = E.askChips[i]; if (!ch) return;
    if (!ch.ok) { A.badAsk = i; Snd.err(); this.refresh(); this.bad(ch.why || '먼저 도윤의 의사를 물어요.'); return; }
    A.askIdx = i; A.badAsk = null; A.anim = 'pop'; Snd.heart();
    this.refresh(); this.good('도윤에게 먼저 물었어요. 이제 통로를 정리해요.');
  },
  xpItem(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.askIdx == null || A.pathIdx != null) return;
    const it = E.items[i]; if (!it || A.moved[it.id]) return;
    if (!it.move) { A.bad = i; Snd.err(); this.refresh(); this.bad('‘' + it.t + '’ — ' + (it.why || '통로를 막지 않아요.')); return; }
    A.moved[it.id] = true; A.bad = null; A.anim = 'pop'; Snd.tap(); this.later(() => Snd.pop(), 20);
    this.refresh();
    const c = this.counts();
    if (c.got === c.need) this.good('통로가 넓어졌어요! 이제 함께 갈 길을 골라요.');
    else this.good('‘' + it.t + '’을(를) 정리했어요. (' + c.got + '/' + c.need + ')');
  },
  xpPathCare(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.pathIdx != null) return;
    const p = E.paths[i]; if (!p) return;
    if (!p.ok) { A.badPath = i; Snd.err(); this.refresh(); this.bad(p.why || '다시 살펴보고 골라요.'); return; }
    A.pathIdx = i; A.badPath = null; A.anim = 'pop'; Snd.ok();
    this.refresh(); this.good('좋아요! 함께 이 길로 가요.');
    this.later(() => { if (this.A === A && L01.view === 'sit') this.complete(E.doneMsg); }, 1000);
  },

  /* ================= judge ================= */
  xpHtmlJudge() {
    const E = this.E, A = this.A, c = this.counts();
    const lv = E.levels;
    let html = this.head(E.icon, E.title, E.sub);
    html += `<div class="xp-block jd-sit">
      <div class="xp-q">${esc(E.situation || '')}</div>
      ${A.stamped ? `<div class="xp-stamp jd-stamp" aria-hidden="true"><b>${esc(E.stamp || '확인')}</b><small>${esc(E.stampSub || '')}</small></div>` : ''}
    </div>`;
    html += `<div class="jd-switch ${A.levelOk ? 'ok' : ''}">
      <div class="jd-track">
        ${lv.map((l, i) => `<button class="jd-lv lv${i} ${A.level === i ? 'on' : ''} ${A.badLevel === i ? 'shake' : ''}" onclick="SIT.xpLevel(${i})">${esc(l)}</button>`).join('')}
      </div>
      <div class="jd-desc">${A.level == null ? '지금 상황은 어느 쪽인가요? 스위치를 움직여요' : (A.levelOk ? esc(lv[A.level]) + ' — ' + esc((E.levelDesc || [])[A.level] || '') : esc(lv[A.level]))}</div>
    </div>`;
    if (A.levelOk) {
      html += `<div class="xp-block">
        <div class="bd-sub">🧩 왜 그렇게 판단했나요? <small>${c.got}/${c.need} · 모두 골라요</small></div>
        <div class="xp-chips">${E.reasons.map((r, i) => {
          const on = A.picked.indexOf(i) >= 0;
          return `<button class="xp-chip jd-reason ${on ? 'on' : ''} ${A.bad === i ? 'shake' : ''}" onclick="SIT.xpReason(${i})">${on ? '✓ ' : ''}${esc(r.t)}</button>`;
        }).join('')}</div>
      </div>`;
      html += `<div class="bd-foot"><button class="bd-go xp-stampbtn" id="xpGo" onclick="SIT.xpStamp()" ${c.got < c.need ? 'disabled' : ''}>🔴 ${esc(E.stamp || '확인')} 도장 찍기</button></div>`;
    }
    return html;
  },
  xpLevel(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.levelOk) return;
    if (i === E.targetLevel) {
      A.level = i; A.levelOk = true; A.badLevel = null; A.anim = 'pop'; Snd.ok();
      this.refresh(); this.good('맞아요! ‘' + E.levels[i] + '’ — 이제 이유를 골라요.');
    } else {
      A.badLevel = i; Snd.err(); this.refresh();
      this.bad((E.levelWhy || [])[i] || '다시 생각해 보고 골라요.');
    }
  },
  xpReason(i) {
    const E = this.E, A = this.A; if (!A || A.done || A.stamped) return;
    const r = E.reasons[i]; if (!r) return;
    const at = A.picked.indexOf(i);
    if (at >= 0) { A.picked.splice(at, 1); A.bad = null; Snd.tap(); this.refresh(); return; }
    if (!r.ok) { A.bad = i; Snd.err(); this.refresh(); this.bad(r.why || '이유가 아니에요.'); return; }
    A.picked.push(i); A.bad = null; A.anim = 'pop'; Snd.tap();
    this.refresh();
    const c = this.counts();
    if (c.got === c.need) this.good('이유를 모두 골랐어요! 이제 [확인 도장]을 찍어요.');
    else this.good('좋아요! 이유를 더 골라요. (' + c.got + '/' + c.need + ')');
  },
  xpStamp() {
    const E = this.E, A = this.A; if (!A || A.done || A.stamped) return;
    const c = this.counts();
    if (!A.levelOk || c.got < c.need) { Snd.err(); this.bad('스위치와 이유를 먼저 맞춰요.'); return; }
    A.stamped = true; A.anim = 'stamp'; Snd.tone(120, 0.2, 'square', 0.16, 0, 55); Snd.ping();
    this.refresh();
    this.later(() => { if (this.A === A && L01.view === 'sit') this.complete(E.doneMsg); }, 900);
  },

  /* ================= shared: go ================= */
  xpGo() {
    const E = this.E, A = this.A; if (!E || !A || A.done) return;
    if (E.type === 'hazard') {
      if (!A.placed) { Snd.err(); this.bad('안전 표시를 먼저 놓아요.'); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
    if (E.type === 'look') {
      if (A.pathIdx == null) { Snd.err(); this.bad('안전한 길을 먼저 골라요.'); return; }
      Snd.ok(); this.complete(E.doneMsg); return;
    }
  },

  /* ================= drag (care items → zone) ================= */
  bind() {
    if (this._bound) return; this._bound = true;
    window.addEventListener('resize', () => { if (this.E && this.E.type === 'look' && this.step === 2) { try { this.drawLookLines(); } catch (e) { /* */ } } });
    document.addEventListener('pointerdown', e => {
      if (this.step !== 2 || this.finished || !this.E || this.E.type !== 'care') return;
      if (!this.A || this.A.askIdx == null || this.A.pathIdx != null) return;
      const card = e.target.closest && e.target.closest('.care-item[data-i]');
      if (!card) return;
      if (e.button != null && e.button !== 0) return;
      this._drag = { i: +card.dataset.i, x: e.clientX, y: e.clientY, moved: false, el: card, ghost: null, label: card.dataset.label || card.textContent.trim() };
      this._mv = ev => this.dragMove(ev);
      this._up = ev => this.dragEnd(ev);
      window.addEventListener('pointermove', this._mv);
      window.addEventListener('pointerup', this._up);
      window.addEventListener('pointercancel', this._up);
    }, true);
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
    const zone = under && under.closest && under.closest('.care-zone');
    document.querySelectorAll('.care-zone.over').forEach(x => x.classList.remove('over'));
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
    document.querySelectorAll('.care-zone.over').forEach(x => x.classList.remove('over'));
    if (!d.moved) return; // 탭 → onclick(xpItem)이 받아요
    const A = this.A; if (!A || A.done || A.askIdx == null || A.pathIdx != null) return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zone = under && under.closest && under.closest('.care-zone');
    if (!zone) return;
    this.xpItem(d.i);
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
    const wasDone = !!L01.done[s.id];
    L01.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: text || s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L01.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L01.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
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
      L01.go('stage', g.no);
    }
  },
};
