/* ============================================================
   SITUATION PLAYER (2차시 · 위험 대처)
   1단계: 왼쪽에서 알맞은 대처 고르기 → 즉시 오른쪽 '조작 보드'에서 직접 해 보기
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 */
const SIT_SCENE = {
  "S01": { src: "img/f01_bell.jpg", alt: "교실에서 비상벨을 누르며 “불이야!”를 외치는 장면" },
  "S02": { src: "img/f01_corridor.jpg", alt: "연기가 깔린 복도에서 손으로 입을 막고 대피하는 장면" },
  "S03": { src: "img/f01_stairs.jpg", alt: "엘리베이터를 지나 계단으로 내려가는 장면" },
  "S04": { src: "img/f02_desk.jpg", alt: "수업 중 지진, 책상 아래로 몸을 피하는 장면" },
  "S05": { src: "img/f02_hold.jpg", alt: "책상 아래에서 다리를 잡고 버티는 장면" },
  "S06": { src: "img/f02_field.jpg", alt: "흔들림이 멈춘 뒤 운동장으로 대피한 장면" },
  "S07": { src: "img/sit-S07.jpg", alt: "교실 책상에서 안전 카드 빈칸을 확인하는 아이" },
  "S08": { src: "img/st3.jpg", alt: "가방과 비상용 키트 물품이 펼쳐진 책상" },
  "S09": { src: "img/sit-S09.jpg", alt: "정전된 엘리베이터에서 비상 호출 버튼을 누르는 아이" },
  "S10": { src: "img/f03_bus.jpg", alt: "학교에 들어오는 통학버스를 기다리는 장면" },
  "S11": { src: "img/sit-S11.jpg", alt: "통학버스 바로 앞(사각지대)에 서 있는 아이" },
  "S12": { src: "img/f05_alley.jpg", alt: "골목 출입구에서 좌우를 살피는 장면" },
  "S13": { src: "img/f03_notice.jpg", alt: "하교 안내 종이를 읽는 장면" },
  "S14": { src: "img/sit-S14.jpg", alt: "메모지를 선생님께 보여 드리며 확인하는 아이" },
  "S15": { src: "img/sit-S15.jpg", alt: "빈 교실 책상에 앉아 때를 기다리는 아이" },
  "S16": { src: "img/f03_hall.jpg", alt: "시끄러운 강당에서 귀를 막은 장면" },
  "S17": { src: "img/f03_quiet.jpg", alt: "약속한 조용한 상담실에서 쉬는 장면" },
  "S18": { src: "img/sit-S18.jpg", alt: "상담실 소파에서 한결 편안해진 아이와 선생님" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const BOARDS = {
  1: { bg: 'img/st1.jpg', icon: '🔥', name: '화재 대처 보드', note: '🛟 오른쪽 보드를 직접 눌러 대처해 봐요' },
  2: { bg: 'img/st2.jpg', icon: '⚠️', name: '지진 대처 보드', note: '🛟 오른쪽 보드를 직접 눌러 대처해 봐요' },
  3: { bg: 'img/st3.jpg', icon: '🪪', name: '비상 카드·키트 보드', note: '🛟 오른쪽 보드에서 카드와 키트를 확인해요' },
  4: { bg: 'img/st4.jpg', icon: '🚌', name: '교통안전 보드', note: '🛟 오른쪽 보드를 직접 조작해 봐요' },
  5: { bg: 'img/st5.jpg', icon: '🏫', name: '하교 변경 보드', note: '🛟 오른쪽 보드에서 하교 변경을 확인해요' },
  6: { bg: 'img/st6.jpg', icon: '🎧', name: '쉼터 보드', note: '🛟 오른쪽 보드에서 내 상태를 살펴요' },
};

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  A: null, timers: [], stage: null,

  clearTimers() {
    this.timers.forEach(t => clearTimeout(t)); this.timers = [];
    if (this.A && this.A.holdInt) { clearInterval(this.A.holdInt); this.A.holdInt = null; }
    if (this.A && this.A._slT) { clearTimeout(this.A._slT); this.A._slT = null; }
  },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    const a = s.act || {};
    this.A = {
      stage: a.stage || this.stage.no,
      steps: (a.steps || []).map(st => Object.assign({ done: false }, st)),
      gaugeCfg: a.gauge || null,
      gauge: a.gauge ? a.gauge.start : null,
      speed: a.speedGauge ? 45 : null,
      sel: null, slider: {}, hold: {}, holdInt: null,
      delay: null, _slT: null, _suppressClick: false,
    };
    this.A.steps.forEach(st => { if (st.kind === 'slider') this.A.slider[st.id] = (st.start == null ? 15 : st.start); });
    this.render();
  },

  stepById(id) { return (this.A.steps || []).find(x => x.id === id) || null; },
  activeStep() { return (this.A.steps || []).find(x => !x.done) || null; },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    const bd = BOARDS[this.A.stage] || BOARDS[1];
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L02.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.name)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-main">
              <div class="q-info">
                <div class="q-chips"><span class="chip blue">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span>${s.relay ? '<span class="chip green">🔗 이어서</span>' : ''}</div>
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
          <div class="sv-boardwrap" id="svBoard"></div>
          <div class="sv-note" id="svNote">${esc(bd.note)}</div>
        </section>
      </main>
    </div>`;
    this.renderLeft();
    this.renderBoard();
    this.setFb({ kind: 'hint', text: '왼쪽 카드에서 알맞은 대처를 고르면, 오른쪽 보드에서 직접 해 볼 수 있어요.' });
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">고르자마자 직접 해 봐요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>이제 오른쪽 보드에서 직접 해보세요!</b>`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = this.A.steps.map(x => ({ t: x.label, done: x.done }));
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-h"><span class="s2-ar">👉</span> 이제 오른쪽 보드에서 직접 해보세요!</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc(this.sit.step2Tip || '오른쪽 보드에서 차례대로 해내면 이 문제를 끝낼 수 있어요.')}</div>
    </div>`;
  },

  /* ================= right column: 조작 보드 ================= */
  renderBoard() {
    const el = document.getElementById('svBoard');
    if (!el) return;
    const prev = el.querySelector('.sbd-scene');
    const prevBg = prev ? prev.style.backgroundImage : '';
    el.innerHTML = this.boardHtml();
    const fr = el.querySelector('.sbd-frame');
    if (fr && prevBg) {
      fr.style.backgroundImage = prevBg;
      fr.style.backgroundSize = 'cover';
      fr.style.backgroundPosition = 'center';
      const sc = fr.querySelector('.sbd-scene');
      if (sc) sc.classList.add('bg-fade');
    }
  },
  sceneBg() {
    const A = this.A, bd = BOARDS[A.stage] || BOARDS[1];
    const map = this.sit.act && this.sit.act.bgByStep;
    if (!map) return bd.bg;
    const cur = this.activeStep();
    if (cur && map[cur.id]) return map[cur.id];
    for (let i = A.steps.length - 1; i >= 0; i--) {
      if (A.steps[i].done && map[A.steps[i].id]) return map[A.steps[i].id];
    }
    return bd.bg;
  },
  boardHtml() {
    const A = this.A, bd = BOARDS[A.stage] || BOARDS[1];
    const spots = A.steps.filter(x => x.x != null).map(x => this.spotHtml(x)).join('');
    const lock = this.step === 1 ? `<div class="sbd-lock"><span>🔒 왼쪽에서 알맞은 대처를 고르면 여기서 직접 해볼 수 있어요</span></div>` : '';
    return `<div class="sboard" data-stage="${A.stage}">
      <div class="sbd-frame" id="sbdFrame">
        <div class="sbd-scene" id="sbdScene" data-bg="${esc(this.sceneBg())}" style="background-image:url(${this.sceneBg()})"></div>
        <div class="sbd-top"><span class="sbd-tag">${bd.icon} ${esc(bd.name)}</span>${this.gaugeHtml()}</div>
        ${spots}
        ${lock}
      </div>
      <div class="sbd-tray" id="sbdTray">${this.step === 2 ? this.trayHtml() : ''}</div>
    </div>`;
  },
  gaugeHtml() {
    const A = this.A;
    if (A.speed != null) {
      return `<div class="sbd-gauge speed" id="speedGauge"><span>🚌 버스 속도</span><div class="gbar"><i id="speedBar" style="width:${Math.round(A.speed / 45 * 100)}%"></i></div><b id="speedVal">${A.speed} km/h</b></div>`;
    }
    if (A.gauge != null) {
      const cfg = A.gaugeCfg || { label: '불편 게이지', unit: '%' };
      return `<div class="sbd-gauge ${A.gauge <= 30 ? 'low' : ''}" id="disGauge"><span>📊 ${esc(cfg.label)}</span><div class="gbar"><i style="width:${Math.max(0, Math.min(100, A.gauge))}%"></i></div><b>${A.gauge}${cfg.unit || '%'}</b></div>`;
    }
    return '';
  },
  spotHtml(x) {
    const act = this.activeStep();
    const cls = ['sbd-spot'];
    if (x.done) cls.push('done');
    if (x.xmark) cls.push('xmark');
    if (act && act.id === x.id) cls.push('active');
    if (this.A.delay === x.id) cls.push('pending');
    if (this.A.sel === x.id) cls.push('drop-ok');
    const wrap = ['sbd-spotwrap'];
    if (x.x < 18) wrap.push('edge-l');
    else if (x.x > 82) wrap.push('edge-r');
    const ic = x.done ? '✓' : (x.xmark ? '✕' : (x.img ? `<img class="spot-img" src="${x.img}" alt="${esc(x.label)}">` : (x.icon || '•')));
    if (x.img) cls.push('has-img');
    return `<div class="${wrap.join(' ')}" style="left:${x.x}%;top:${x.y}%">
      <button class="${cls.join(' ')}" id="spot-${x.id}" data-spot="${x.id}" onclick="SIT.spot('${x.id}')" aria-label="${esc(x.label)}">${ic}</button>
      <span class="lab">${esc(x.label)}</span></div>`;
  },
  trayHtml() {
    const A = this.A, a = this.sit.act || {};
    const out = [];
    const fields = A.steps.filter(x => x.kind === 'field');
    if (fields.length) {
      out.push(`<div class="sbd-card">
        <div class="sbd-card-t"><span>${esc(a.cardTitle || '확인 카드')}</span><b>${fields.filter(f => f.done).length}/${fields.length} 확인</b></div>
        ${fields.map(f => `<button class="sbd-field ${f.done ? 'done' : ''}" id="sbd-${f.id}" onclick="SIT.act('${f.id}')">
          <span class="fi">${f.icon || '📋'}</span><span>${esc(f.label)}</span><span class="fv">${f.done ? esc(f.value || '확인 ✓') : '눌러서 확인'}</span></button>`).join('')}
      </div>`);
    }
    const puts = A.steps.filter(x => x.kind === 'put');
    if (puts.length) {
      const dec = (a.decoys || []).filter(d => d.kind !== 'btn');
      const dn = puts.filter(p => p.done).length;
      out.push(`<div class="sbd-items">${puts.map(p => `<button class="sbd-item ${p.done ? 'done' : ''}" id="sbd-${p.id}" onclick="SIT.act('${p.id}')"><span class="ic">${p.icon}</span>${esc(p.label)}</button>`).join('')}${dec.map(d => `<button class="sbd-item decoy" id="sbd-${d.id}" onclick="SIT.decoy('${d.id}')"><span class="ic">${d.icon}</span>${esc(d.label)}</button>`).join('')}</div>`);
      out.push(`<div class="sbd-bagbar"><span>🎒 가방</span><div class="bprog"><i style="width:${Math.round(dn / puts.length * 100)}%"></i></div><b>${dn}/${puts.length}</b></div>`);
    }
    A.steps.forEach(st => {
      if (st.kind === 'field' || st.kind === 'put') return;
      const k = st.kind || 'tap';
      if (k === 'drag') {
        const sel = this.A.sel === st.id;
        out.push(`<button class="sbd-btn ${sel ? 'sel' : ''} ${st.done ? 'done' : ''}" id="sbd-${st.id}" onclick="SIT.grab('${st.id}')" onpointerdown="SIT.dragStart(event,'${st.id}')">
          <span class="ic">${st.grabIcon || '✊'}</span>${esc(st.grab || '잡기')} → 끌어다 대기</button>`);
      } else if (k === 'slider') {
        const v = A.slider[st.id] == null ? (st.start || 0) : A.slider[st.id];
        out.push(`<div class="sbd-slider">
          <div class="sbd-sl-h"><span>${st.icon || '🧎'} ${esc(st.label)} <small style="font-weight:800;color:var(--muted)">(${st.min || 70}% 이상)</small></span><b id="slVal">${v}%</b></div>
          <input class="sl-range" id="slRange" type="range" min="0" max="100" value="${v}" oninput="SIT.slide(this.value)" aria-label="${esc(st.label)}" ${st.done ? 'disabled' : ''}>
          <div class="sbd-sl-c"><span>서 있기</span><span>몸을 낮추기</span></div>
        </div>`);
      } else if (k === 'hold') {
        const pct = st.done ? 100 : (A.hold[st.id] || 0);
        if (st.done) out.push(`<button class="sbd-hold done" id="sbd-${st.id}" disabled><span class="fill" style="width:100%"></span><span class="txt">✓ ${esc(st.doneMsg || st.label)}</span></button>`);
        else out.push(`<button class="sbd-hold" id="sbd-${st.id}" onpointerdown="SIT.holdDown(event,'${st.id}')" onpointerup="SIT.holdUp(event)" onpointerleave="SIT.holdUp(event)" onpointercancel="SIT.holdUp(event)" oncontextmenu="return false">
          <span class="fill" id="holdFill" style="width:${pct}%"></span><span class="txt">👆 ${esc(st.holdText || st.label)}${st.sec ? ' (' + st.sec + '초)' : ''}</span></button>`);
      } else if (k === 'choose') {
        out.push(`<div class="sbd-choose" id="sbd-${st.id}">
          <div class="sbd-choose-t">${esc(st.label || '어떻게 할까요?')}</div>
          <div class="sbd-choose-btns">${(st.options || []).map((o, i) => `<button class="sbd-btn ${st.done && o.ok ? 'done' : ''}" onclick="SIT.chooseOpt('${st.id}',${i})" ${st.done ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>
        </div>`);
      } else if (k === 'say') {
        out.push(`<div class="sbd-say" id="sbd-${st.id}">
          <span class="sbd-say-t">🗣 ${esc(st.label || '뭐라고 말할까요?')}</span>
          ${(st.options || []).map((o, i) => `<button class="sbd-say-o ${st.done && o.ok ? 'done' : ''}" onclick="SIT.chooseOpt('${st.id}',${i})" ${st.done ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}
        </div>`);
      } else if (k === 'zone') {
        out.push(`<div class="sbd-zone" id="sbd-${st.id}">
          <div class="sbd-zone-t">🚌 버스 위에서 본 그림 · 안전한 곳을 누르세요</div>
          <button onclick="SIT.zone('front')" ${st.done ? 'disabled' : ''}>⬆️ 버스 앞 사각지대</button>
          <button onclick="SIT.zone('back')" ${st.done ? 'disabled' : ''}>⬇️ 버스 뒤 사각지대</button>
          <button onclick="SIT.zone('side')" ${st.done ? 'disabled' : ''}>↔️ 옆문에 바짝 붙기</button>
          <button class="safe ${st.done ? 'ok-done' : ''}" onclick="SIT.zone('safe')" ${st.done ? 'disabled' : ''}>🟢 기사님이 보이는 안전 구역</button>
        </div>`);
      } else {
        out.push(`<button class="sbd-btn ${st.done ? 'done' : ''}" id="sbd-${st.id}" onclick="SIT.act('${st.id}')" ${st.done ? 'disabled' : ''}><span class="ic${st.img ? ' has3d' : ''}">${st.done ? '✓' : (st.img ? `<img class="tray3d" src="${st.img}" alt="">` : (st.icon || '👆'))}</span>${esc(st.label)}</button>`);
      }
    });
    (a.decoys || []).forEach(d => {
      if (d.kind !== 'btn') return;
      out.push(`<button class="sbd-btn decoy" id="sbd-${d.id}" onclick="SIT.decoy('${d.id}')"><span class="ic">${d.icon || '❓'}</span>${esc(d.label)}</button>`);
    });
    return out.join('');
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      this.renderLeft(); this.renderBoard();
      this.setFb({ kind: 'ok', text: '정답이에요! 이제 오른쪽 보드에서 직접 해보세요!', sub: s.ok });
      if (window.innerWidth <= 860) {
        const b = document.getElementById('svBoard');
        if (b) this.later(() => { try { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* */ } }, 80);
      }
    } else {
      this.wrongCount++; Snd.err();
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.setFb({ kind: 'err', text: o.fb || s.retry, sub: '다시 골라 보세요!' });
      this.shakeBoard();
    }
  },

  /* ================= step 2: board interactions ================= */
  act(id) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.stepById(id); if (!st || st.done) return;
    const cur = this.activeStep(); if (!cur) return;
    if (cur.id !== id) { this.orderFb(cur); return; }
    this.completeStep(st);
  },
  orderFb(cur) {
    Snd.err();
    this.setFb({ kind: 'err', text: '순서대로 해요: 먼저 “' + cur.label + '”' });
    this.shakeBoard();
  },
  spot(id) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.stepById(id); if (!st || st.done) return;
    const cur = this.activeStep(); if (!cur) return;
    if (this.A.delay) { this.setFb({ kind: 'hint', text: '잠깐 기다리는 중이에요…' }); return; }
    if (cur.id !== id) { this.orderFb(cur); return; }
    if (st.kind === 'drag' && this.A.sel !== id) {
      Snd.err();
      this.setFb({ kind: 'err', text: '먼저 아래 도구에서 “' + (st.grab || '손') + '”을 집어요.', sub: '집은 뒤 보드의 표시 위로 끌어다 대요.' });
      return;
    }
    if (st.delay && !st._cleared) {
      Snd.click(); this.A.delay = id;
      this.setFb({ kind: 'hint', text: st.pending || '잠깐 기다려요…' });
      this.renderBoard();
      const A = this.A;
      this.later(() => {
        if (this.A !== A) return;
        A.delay = null; st._cleared = true;
        this.completeStep(st);
      }, st.delay);
      return;
    }
    this.completeStep(st);
  },
  grab(id) {
    if (this.A._suppressClick) return;
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.stepById(id); if (!st || st.done) return;
    const cur = this.activeStep(); if (!cur || cur.id !== id) { this.orderFb(cur || st); return; }
    Snd.tap();
    this.A.sel = (this.A.sel === id) ? null : id;
    this.renderBoard();
    if (this.A.sel) this.setFb({ kind: 'hint', text: '“' + (st.grab || '손') + '”을 집었어요. 보드의 “' + st.label + '” 표시로 끌어다 대 보세요.' });
  },
  dragStart(e, id) {
    const st = this.stepById(id); if (this.step !== 2 || !st || st.done) return;
    const cur = this.activeStep(); if (!cur || cur.id !== id) return;
    const x0 = e.clientX, y0 = e.clientY;
    const up = (ev) => {
      window.removeEventListener('pointerup', up);
      if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 12) return;
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const sp = el && el.closest ? el.closest('[data-spot]') : null;
      if (sp && sp.getAttribute('data-spot') === id) {
        this.A._suppressClick = true;
        setTimeout(() => { if (this.A) this.A._suppressClick = false; }, 80);
        this.A.sel = id;
        this.spot(id);
      }
    };
    window.addEventListener('pointerup', up);
  },
  slide(v) {
    const st = this.activeStep();
    if (!st || st.kind !== 'slider' || st.done) return;
    const A = this.A; A.slider[st.id] = +v;
    const min = st.min || 70;
    const ok = +v >= min;
    const val = document.getElementById('slVal'); if (val) val.textContent = v + '%';
    const rg = document.getElementById('slRange'); if (rg) rg.value = v;
    if (ok && !st._okSnd) { st._okSnd = true; Snd.ok(); }
    if (ok && !A._slT) {
      A._slT = setTimeout(() => {
        if (this.A !== A) return;
        A._slT = null;
        const cur = this.activeStep();
        if (cur && cur.id === st.id && (A.slider[st.id] || 0) >= min) this.completeStep(st);
      }, 420);
    }
  },
  holdDown(e, id) {
    if (e && e.preventDefault) e.preventDefault();
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.stepById(id); if (!st || st.done) return;
    const cur = this.activeStep(); if (!cur || cur.id !== id) { this.orderFb(cur || st); return; }
    const A = this.A; if (A.holdInt) return;
    const sec = st.sec || 3;
    A.hold[id] = A.hold[id] || 0;
    Snd.tap();
    A.holdInt = setInterval(() => {
      if (this.A !== A) { clearInterval(A.holdInt); A.holdInt = null; return; }
      A.hold[id] = Math.min(100, (A.hold[id] || 0) + 100 / (sec * 1000 / 30));
      if (st.gauge && A.speed != null) {
        A.speed = Math.round(45 * (1 - A.hold[id] / 100));
        const sv = document.getElementById('speedVal'); if (sv) sv.textContent = A.speed + ' km/h';
        const sb = document.getElementById('speedBar'); if (sb) sb.style.width = Math.round(A.speed / 45 * 100) + '%';
      }
      const f = document.getElementById('holdFill'); if (f) f.style.width = A.hold[id] + '%';
      if (A.hold[id] >= 100) {
        clearInterval(A.holdInt); A.holdInt = null;
        if (st.gauge) A.speed = 0;
        this.completeStep(st);
      }
    }, 30);
  },
  holdUp() {
    const A = this.A; if (!A || !A.holdInt) return;
    clearInterval(A.holdInt); A.holdInt = null;
    const st = this.activeStep();
    if (st && st.kind === 'hold' && !st.done) {
      A.hold[st.id] = 0;
      if (st.gauge) A.speed = 45;
      this.renderBoard();
      this.setFb({ kind: 'hint', text: '누르고 있는 동안에만 버텨요. 손을 떼면 처음부터예요.' });
    }
  },
  chooseOpt(id, i) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.stepById(id); if (!st || st.done) return;
    const cur = this.activeStep(); if (!cur) return;
    if (cur.id !== id) { this.orderFb(cur); return; }
    const o = (st.options || [])[i]; if (!o) return;
    if (!o.ok) {
      Snd.err();
      this.setFb({ kind: 'err', text: o.wrong || '다시 골라 보세요.' });
      this.shakeBoard();
      return;
    }
    this.completeStep(st);
  },
  zone(which) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const st = this.activeStep();
    if (!st || st.kind !== 'zone') return;
    if (which !== 'safe') {
      Snd.err();
      const msg = which === 'front' ? '버스 바로 앞은 사각지대예요. 기사님이 나를 볼 수 없어요.'
        : which === 'back' ? '버스 뒤도 사각지대예요. 운전자가 볼 수 없어요.'
        : '옆문에 바짝 붙으면 문이 열릴 때 부딪칠 수 있어요.';
      this.setFb({ kind: 'err', text: msg });
      this.shakeBoard();
      return;
    }
    this.completeStep(st);
  },
  decoy(id) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const a = this.sit.act || {};
    const d = (a.decoys || []).find(x => x.id === id);
    if (!d) return;
    Snd.err();
    this.setFb({ kind: 'err', text: d.wrong || '이건 알맞은 대처가 아니에요.' });
    this.shakeBoard();
  },
  completeStep(st) {
    const A = this.A;
    if (!A || st.done) return;
    st.done = true; st._cleared = true;
    if (A.sel === st.id) A.sel = null;
    if (st.gauge != null) A.gauge = st.gauge;
    Snd.ok();
    this.renderBoard(); this.renderLeft();
    if (A.steps.every(x => x.done)) { this.complete(); return; }
    this.setFb({ kind: 'ok', text: st.doneMsg || (st.label + ' 완료!'), sub: '다음 동작을 이어서 해 보세요.' });
  },

  /* ================= finish ================= */
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    if (this.A && this.A.holdInt) { clearInterval(this.A.holdInt); this.A.holdInt = null; }
    const cur = document.getElementById('sbdFrame'); if (cur) cur.classList.remove('shake');
    const wasDone = !!L02.done[s.id];
    L02.markDone(s.id);
    Snd.fanfare();
    this.renderBoard(); this.renderLeft();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L02.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L02.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },

  setFb(fb) {
    const slot = document.getElementById('fbSlot');
    if (!slot) return;
    const cmp = (fb.kind === 'err' && this.sit && this.sit.compare) ? this.sit.compare : null;
    slot.classList.toggle('tall', !!cmp);
    slot.innerHTML = `<div class="fb ${fb.kind}${cmp ? ' has-cmp' : ''}" id="fbBar">
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt">${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
      ${fb.next ? `<button class="btn" id="nextBtn" ${this.finished ? '' : 'disabled'} onclick="SIT.next()">${this.nextLabel()}</button>` : ''}
      ${cmp ? `<div class="evac-cmp" id="evacCmp" role="img" aria-label="${esc(cmp.title || '❌와 ✅ 비교')}">
        <figure class="bad"><img src="${cmp.wrong}" alt="잘못된 대피 자세"><figcaption>❌ 자세를 펴고 수건 없이</figcaption></figure>
        <figure class="good"><img src="${cmp.right}" alt="올바른 대피 자세"><figcaption>✅ 낮은 자세 · 젖은 수건으로 코·입 막기</figcaption></figure>
      </div>` : ''}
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
      this.open(nidx);
    } else {
      L02.go('stage', g.no);
    }
  },
  shakeBoard() {
    const f = document.getElementById('sbdFrame');
    if (f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
  },
};
