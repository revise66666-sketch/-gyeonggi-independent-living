/* ============================================================
   EXP — 9차시 상황 연습 2단계 '현장 체험' 엔진
   · 1단계에서 정답을 고르면 오른쪽이 잠금 보드가 아니라
     그 상황의 직접 체험(자리·정리·중간선·다시 말·함께 가기·탐정 메모)으로 이어짐
   · 단서(돋보기 확대) → 속마음 뒤집기 → 직접 체험 → 진짜 원인(도장)
   ============================================================ */
'use strict';

const EXP = {
  cfg(id) { return (window.L09_EXP || {})[id] || {}; },

  steps(s) {
    const c = this.cfg(s.id);
    if (c.steps) return c.steps; /* 신규 체험형: 단서 읽기(clue)·생각 카드(think) */
    if (c.kind === 's6') return [
      { k: 'clue', ico: '🔎', short: '단서' },
      { k: 'flip', ico: '💭', short: '속마음' },
      { k: 'note', ico: '✏️', short: '메모' },
      { k: 'cause', ico: '🏷', short: '도장' }
    ];
    return [
      { k: 'clue', ico: '🔎', short: '단서' },
      { k: 'flip', ico: '💭', short: '속마음' },
      { k: 'act', ico: '🎬', short: c.short || '체험' },
      { k: 'cause', ico: '🏷', short: '원인' }
    ];
  },

  stepLabel(s, i) {
    const c = this.cfg(s.id);
    const st = this.steps(s)[i];
    if (st.k.indexOf('x-') === 0) return (c.steplbl && c.steplbl[st.k]) || st.short;
    if (st.k === 'clue') return '현장 단서 ' + s.clues.length + '개 돋보기로 확인';
    if (st.k === 'flip') return '양쪽 속마음 카드 뒤집어 보기';
    if (st.k === 'act') return c.actName || '현장에서 직접 해 보기';
    if (st.k === 'note') return '이유 칩으로 한 줄 탐정 메모 완성';
    if (st.k === 'cause') return c.kind === 's6' ? '원인 도장 골라 쾅 찍기' : '진짜 원인 찾기';
    return '';
  },

  stepHint(s, ex) {
    const c = this.cfg(s.id);
    const st = this.steps(s)[ex.step];
    if (st.k.indexOf('x-') === 0) return (c.stephint && c.stephint[st.k]) || st.short;
    if (st.k === 'clue') return '🔎 현장 단서를 눌러 돋보기로 크게 확인해요.';
    if (st.k === 'flip') return '💭 두 사람의 속마음 카드를 눌러 뒤집어 봐요.';
    if (st.k === 'note') return '✏️ 이유 칩을 톡톡 눌러 한 줄 메모를 완성해요.';
    if (st.k === 'cause') return c.kind === 's6' ? '🔖 원인 도장을 골라 수첩에 쾅 찍어요.' : '🏷 이 갈등의 진짜 원인을 골라요.';
    return '▶ ' + (c.actName || '현장에서 직접 해 보세요') + ' — 오른쪽에서 직접!';
  },

  init(s) {
    const steps = this.steps(s);
    return { step: 0, max: 0, done: steps.map(() => false), act: this.initAct(s) };
  },

  initAct(s) {
    const c = this.cfg(s.id);
    if (c.steps) return EXT.init(s, c);
    switch (c.kind) {
      case 's1': return { spot: null, wrongSpot: null, wrongMsg: '', sent: false, wrongOpt: null, wrongMsgSay: '' };
      case 's2': return { hold: false, zone: null, wrongZone: null, wrongMsg: '', sent: false, wrongOpt: null, wrongMsgSay: '' };
      case 's3': return { v: c.slider.init, applied: false };
      case 's4': return { v: c.slider.init, sent: false, wrongOpt: null, wrongMsgSay: '' };
      case 's5': return {
        v: c.speed ? c.speed.init : 0, spot: null, wrongSpot: null, wrongMsg: '',
        sent: false, wrongOpt: null, wrongMsgSay: '', holdPct: 0, holdDone: false, doorClosed: false
      };
      default: return {};
    }
  },

  /* ================= root ================= */
  rootHtml() {
    const s = SIT.sit, A = SIT.A, ex = A.ex;
    return `<div class="exp enter" id="expRoot">
      <div class="exp-head">
        <div class="eh-t"><span class="eh-mag"><img class="mag3d" src="img/3d/prop-magnifier.webp" alt="" draggable="false"></span> 현장 체험</div>
        <div class="exp-rail" id="expRail">${this.railHtml(s, ex)}</div>
      </div>
      <div class="exp-react" id="expReact">${this.reactHtml(s)}</div>
      <div class="exp-body" id="expBody">${this.bodyHtml(s, ex)}</div>
    </div>`;
  },

  railHtml(s, ex) {
    const steps = this.steps(s);
    return steps.map((st, i) => {
      const can = i <= ex.max;
      return `<button class="er ${i === ex.step ? 'now' : ''} ${ex.done[i] ? 'done' : ''}" ${can ? `onclick="SIT.expStep(${i})"` : 'disabled'} ${i === ex.step ? 'aria-current="step"' : ''} aria-label="${i + 1}단계 ${esc(st.short)}"><span class="er-n">${ex.done[i] ? '✓' : i + 1}</span><span class="er-t">${esc(st.short)}</span></button>`;
    }).join('<span class="er-arrow" aria-hidden="true">›</span>');
  },

  reactHtml(s) {
    const A = SIT.A;
    return BOARD.react({ who: s.flip.b.who + '의 지금 표정', pic: portraitKey(s.flip.b.who), face: A.face, label: A.faceLabel, line: A.faceLine, tone: A.tone });
  },

  paintChrome() {
    const s = SIT.sit, ex = SIT.A.ex; if (!ex) return;
    const rail = document.getElementById('expRail'); if (rail) rail.innerHTML = this.railHtml(s, ex);
    const r = document.getElementById('expReact'); if (r) r.innerHTML = this.reactHtml(s);
  },

  paintBody() {
    const s = SIT.sit, ex = SIT.A.ex; if (!ex) return;
    const b = document.getElementById('expBody'); if (!b) return;
    b.innerHTML = this.bodyHtml(s, ex);
    b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap');
    this.paintChrome();
    this.afterRender();
  },

  afterRender() {
    const s = SIT.sit, c = this.cfg(s.id), ex = SIT.A.ex;
    const st = this.steps(s)[ex.step];
    if (st.k === 'act' && c.kind === 's3') this.paintS3(ex.act.v, true);
    if (st.k === 'act' && c.kind === 's4') this.paintS4(ex.act.v, true);
    if (st.k === 'act' && c.kind === 's5' && c.sub === 'speedSpot') this.paintS5Speed(ex.act.v, true);
  },

  completeStep(i, delay) {
    const s = SIT.sit, ex = SIT.A.ex; if (!ex) return;
    const steps = this.steps(s);
    if (ex.done[i]) return;
    ex.done[i] = true;
    SIT.refreshChecklist();
    this.paintChrome();
    const d = (delay == null) ? 650 : delay;
    if (i >= steps.length - 1) {
      SIT.later(() => { if (SIT.A && SIT.A.ex === ex) SIT.checkComplete(); }, d);
      return;
    }
    if (ex.step !== i) return;
    SIT.later(() => {
      if (!SIT.A || SIT.A.ex !== ex || ex.step !== i) return;
      ex.step = i + 1; if (ex.max < i + 1) ex.max = i + 1;
      this.paintBody();
      SIT.onStep();
    }, d);
  },

  bodyHtml(s, ex) {
    const st = this.steps(s)[ex.step];
    const c = this.cfg(s.id);
    if (st.k.indexOf('x-') === 0) return EXT.body(s, ex, c, st.k);
    if (st.k === 'clue') return this.clueHtml(s, ex);
    if (st.k === 'flip') return this.flipHtml(s, ex);
    if (st.k === 'act') return this.actHtml(s, ex, c);
    if (st.k === 'note') return this.noteHtml(s, ex, c);
    if (st.k === 'cause') return this.causeHtml(s, ex, c);
    return '';
  },

  /* ================= step 1 · 현장 단서 (돋보기 확대) ================= */
  clueHtml(s, ex) {
    const A = SIT.A;
    const n = A.seen.filter(Boolean).length;
    return `<div class="cl-step">
      <div class="st-lead">🔎 현장에 붙어 있는 <b>단서</b>를 눌러 돋보기로 크게 확인해요.</div>
      <div class="cl-grid">
        ${s.clues.map((c, i) => {
          const art = (window.L09_ART && window.L09_ART['sit-' + s.id + '-' + i]) || null;
          const seen = A.seen[i];
          const bg = art ? `background-image:url(img/${art.sheet});background-position:${art.col * 100}% ${art.row * 100}%` : '';
          return `<button class="cl-card ${seen ? 'seen' : ''}" id="clue-${i}" onclick="SIT.openClue(${i})" aria-label="${esc(c.name)} 크게 확인하기">
            <span class="cl-art" style="${bg}">${art ? '' : '<span class="cl-fallback"><img class="mag3d" src="img/3d/prop-magnifier.webp" alt="" draggable="false"></span>'}</span>
            <span class="cl-meta"><span class="cl-name">${c.icon || '🔎'} ${esc(c.name)}</span><span class="cl-sub">${seen ? '✓ 확인했어요' : '👆 눌러서 돋보기로 크게 보기'}</span></span>
            <span class="cl-mag">${seen ? '✓' : '<img class="mag3d" src="img/3d/prop-magnifier.webp" alt="돋보기" draggable="false">'}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="cl-foot">${n === s.clues.length ? '단서를 모두 확인했어요!' : `단서 ${n}/${s.clues.length} · 두 개를 모두 확인하면 속마음 카드로 이어져요`}</div>
    </div>`;
  },

  /* ================= step 2 · 속마음 카드 뒤집기 ================= */
  flipHtml(s, ex) {
    const A = SIT.A;
    const both = A.fa && A.fb;
    return `<div class="fl-step">
      <div class="st-lead">💭 두 사람의 겉모습 뒤에 숨은 <b>속마음</b>을 카드를 눌러 뒤집어 봐요.</div>
      ${BOARD.flips(s.flip, { a: A.fa, b: A.fb }, 'SIT', A.flipBad)}
      <div class="fl-foot">${both ? '양쪽 마음을 모두 확인했어요!' : '두 카드를 모두 뒤집으면 다음으로 이어져요'}</div>
    </div>`;
  },

  /* ================= step 3 · 직접 체험 ================= */
  actHtml(s, ex, c) {
    if (c.kind === 's1') return this.s1Html(s, ex, c);
    if (c.kind === 's2') return this.s2Html(s, ex, c);
    if (c.kind === 's3') return this.s3Html(s, ex, c);
    if (c.kind === 's4') return this.s4Html(s, ex, c);
    if (c.kind === 's5') return this.s5Html(s, ex, c);
    return '';
  },

  sayBox(cfg, a) {
    return `<div class="say-box" id="sayBox">
      <div class="say-h"><span class="say-av"><img src="img/p-${portraitKey(cfg.who)}.jpg" alt=""></span><span><b>${esc(cfg.who)}</b>에게 · ${esc(cfg.prompt)}</span></div>
      <div class="say-opts">${cfg.opts.map((o, i) => `<button class="say-opt ${a.wrongOpt === i ? 'wrong' : ''}" id="say${i}" onclick="SIT.actSay(${i})"><span class="so-t">${esc(o.t)}</span></button>`).join('')}</div>
      ${a.wrongOpt != null && a.wrongMsgSay ? `<div class="act-err">${esc(a.wrongMsgSay)}</div>` : ''}
    </div>`;
  },

  saySent(cfg) {
    const ok = cfg.opts.find(o => o.ok) || cfg.opts[0];
    return `<div class="say-sent" id="saySent">
      <div class="ss-me"><span class="ss-lbl">나</span><div class="ss-bub">${esc(ok.t)}</div></div>
      <div class="ss-them"><span class="ss-av"><img src="img/p-${portraitKey(cfg.who)}.jpg" alt=""><span class="ss-em">😊</span></span><div class="ss-bub">${esc(cfg.reply)}</div></div>
    </div>`;
  },

  /* ---------- S1 · 줄/자리 위 내 위치 + 먼저 말 걸기 ---------- */
  s1SpotOk(c, id) {
    if (!id) return false;
    if (c.spots && c.spots[id]) return !!c.spots[id].ok;
    if (c.cups) { const cu = c.cups.find(x => x.id === id); return !!(cu && cu.ok); }
    return false;
  },

  s1Html(s, ex, c) {
    const a = ex.act;
    const chosenOk = this.s1SpotOk(c, a.spot);
    let scene = '';
    if (c.scene === 'queue') scene = this.s1Queue(c, a);
    else if (c.scene === 'table') scene = this.s1Table(c, a);
    else if (c.scene === 'pickup') scene = this.s1Pickup(c, a);
    let dock;
    if (chosenOk) dock = a.sent ? this.saySent(c.ask) : this.sayBox(c.ask, a);
    else dock = `<div class="act-dock"><div class="act-prompt">👆 ${esc(c.prompt)}</div>${a.wrongMsg ? `<div class="act-err">${esc(a.wrongMsg)}</div>` : ''}</div>`;
    return `<div class="act act-s1 scene-${c.scene}">
      <div class="act-scene">${scene}</div>
      ${chosenOk && !a.sent ? `<div class="act-okmini">✓ ${esc(c.okNote)}</div>` : ''}
      ${dock}
    </div>`;
  },

  s1Queue(c, a) {
    const nodes = c.line.map(n => {
      if (n.who) {
        return `<div class="q-person">
          <span class="qp-av"><img src="img/p-${portraitKey(n.who)}.jpg" alt=""><span class="qp-em">${n.emo || '😐'}</span></span>
          <span class="qp-tx"><b>${esc(n.who)}</b><small>${esc(n.note || '')}</small></span>
        </div>`;
      }
      const sp = c.spots[n.spot]; if (!sp) return '';
      const mine = a.spot === n.spot, wrong = a.wrongSpot === n.spot;
      return `<button class="q-spot ${mine ? 'mine' : ''} ${wrong ? 'wrong' : ''}" id="s1spot-${n.spot}" onclick="SIT.actSpot('${n.spot}')">
        <span class="qs-av">${mine ? '<img src="img/p-boy.jpg" alt=""><span class="qs-me">🙋</span>' : '<span class="qs-empty">＋</span>'}</span>
        <span class="qs-tx"><b>${mine ? '나 · 지훈' : esc(sp.name)}</b><small>${esc(sp.sub)}</small></span>
      </button>`;
    }).join('');
    return `<div class="queue-lane"><span class="ql-front">↑ 줄 입구(앞)</span>${nodes}</div>`;
  },

  s1Table(c, a) {
    const cells = c.table.map(cell => {
      if (cell.type === 'person') {
        return `<div class="tb-seat person">
          <span class="tb-av"><img src="img/p-${portraitKey(cell.who)}.jpg" alt=""><span class="tb-em">${cell.emo}</span></span>
          <span class="tb-tx"><b>${esc(cell.name)}</b><small>${esc(cell.note)}</small></span></div>`;
      }
      if (cell.type === 'seat') {
        const wrong = a.wrongSpot === cell.id;
        return `<button class="tb-seat fixed ${wrong ? 'wrong' : ''}" id="s1spot-${cell.id}" onclick="SIT.actSpot('${cell.id}')">
          <span class="tb-av"><img src="img/p-${portraitKey(cell.who)}.jpg" alt=""><span class="tb-em">${cell.emo}</span></span>
          <span class="tb-tx"><b>${esc(cell.name)}</b><small>${esc(cell.note)}</small></span></button>`;
      }
      const sp = c.spots[cell.id] || {};
      const mine = a.spot === cell.id, wrong = a.wrongSpot === cell.id;
      return `<button class="tb-seat spot ${mine ? 'mine' : ''} ${wrong ? 'wrong' : ''}" id="s1spot-${cell.id}" onclick="SIT.actSpot('${cell.id}')">
        <span class="tb-av">${mine ? '<img src="img/p-boy.jpg" alt=""><span class="tb-em">🙋</span>' : '<span class="tb-empty">＋</span>'}</span>
        <span class="tb-tx"><b>${mine ? '나 · 지훈' : esc(sp.name || '')}</b><small>${esc(sp.sub || '')}</small></span></button>`;
    }).join('');
    return `<div class="cafe-table"><div class="ct-top">☕ 카페 테이블 · 자리</div><div class="ct-grid">${cells}</div></div>`;
  },

  s1Pickup(c, a) {
    const cups = c.cups.map(cu => {
      const mine = a.spot === cu.id, wrong = a.wrongSpot === cu.id;
      return `<button class="cup ${mine ? 'mine' : ''} ${wrong ? 'wrong' : ''}" id="s1spot-${cu.id}" onclick="SIT.actSpot('${cu.id}')">
        <span class="cup-straw"></span>
        <span class="cup-cup"><b>${esc(cu.no)}</b><small>${esc(cu.opt)}</small></span>
        <span class="cup-pick">${mine ? '🙋 내 잔!' : '👆 집기'}</span>
      </button>`;
    }).join('');
    return `<div class="pickup"><div class="pk-rc">🧾 ${esc(c.myrc)}</div><div class="pk-cups">${cups}</div></div>`;
  },

  /* ---------- S2 · 공용 물건 정리/반납 (끌어다 놓기·누르기) + 사과 말풍선 ---------- */
  s2Html(s, ex, c) {
    const a = ex.act;
    const placed = a.zone;
    const zones = c.zones.map(z => {
      const isPlaced = placed === z.id, wrong = a.wrongZone === z.id;
      return `<button class="s2-zone ${isPlaced ? 'placed' : ''} ${wrong ? 'wrong' : ''}" id="zone-${z.id}"
        ondragover="event.preventDefault()" ondrop="SIT.dropItem(event,'${z.id}')" onclick="SIT.dropZone('${z.id}')" ${placed ? 'disabled' : ''}>
        <span class="sz-ic">${isPlaced ? c.item.icon : z.icon}</span>
        <span class="sz-tx"><b>${esc(z.name)}</b><small>${esc(z.sub)}</small></span>
        <span class="sz-ok">${isPlaced ? '✓' : ''}</span>
      </button>`;
    }).join('');
    const item = placed ? '' : `<button class="s2-item ${a.hold ? 'hold' : ''}" id="s2Item" draggable="true"
        ondragstart="SIT.dragItem(event)" ondragend="SIT.dragEnd(event)" onclick="SIT.pickItem()">
        <span class="si-ic">${c.item.icon}</span><span class="si-tx"><b>${esc(c.item.name)}</b><small>${esc(c.item.sub)}</small></span><span class="si-grab">✋</span>
      </button>`;
    let dock;
    if (placed) dock = a.sent ? this.saySent(c.say) : this.sayBox(c.say, a);
    else dock = `<div class="act-dock">
        <div class="act-prompt">👉 ${esc(c.prompt)}</div>
        <div class="act-tip">${a.hold ? '이제 돌려놓을 곳을 눌러요! (그 자리로 끌어다 놓아도 돼요)' : '물건을 끌어다 놓거나, 물건 → 자리 순서로 눌러요'}</div>
        ${a.wrongMsg ? `<div class="act-err">${esc(a.wrongMsg)}</div>` : ''}
      </div>`;
    return `<div class="act act-s2">
      <div class="act-scene s2-scene">
        ${placed ? `<div class="s2-placed"><span class="sp-ic">${c.item.icon}</span><b>${esc(c.item.name)}</b><span class="sp-to">→ ${esc((c.zones.find(z => z.id === placed) || {}).name || '')} ✓</span></div>` : item}
        <div class="s2-zones">${zones}</div>
      </div>
      ${placed && !a.sent ? `<div class="act-okmini">✓ ${esc(c.okNote)}</div>` : ''}
      ${dock}
    </div>`;
  },

  /* ---------- S3 · 감각·환경 중간선 슬라이더 ---------- */
  s3Calc(c, v) {
    const cl = n => Math.max(0, Math.min(100, Math.round(n)));
    const gA = cl(c.gA.k * v + c.gA.b), gB = cl(c.gB.k * v + c.gB.b);
    const sl = c.slider, inZone = v >= sl.lo && v <= sl.hi;
    const emA = gA > 50 ? c.me.emo : '😊';
    const emB = gB > 50 ? c.them.emo : '😊';
    let msg = c.msgSweet;
    if (!inZone) msg = gA >= gB ? c.msgMe : c.msgThem;
    const db = c.db ? Math.round(c.db.base + c.db.k * v) : null;
    return { gA, gB, inZone, emA, emB, msg, db };
  },

  s3Html(s, ex, c) {
    const a = ex.act, v = a.v, st = this.s3Calc(c, v);
    let sv = '';
    if (c.sceneKind === 'window') {
      sv = `<div class="w-room">
        <div class="w-out">❄️ 바깥 공기</div>
        <div class="w-window"><div class="w-pane pl"></div><div class="w-pane pr"></div><div class="w-cur"></div></div>
        <div class="w-desk">🪑 창가 자리</div>
      </div>`;
    } else if (c.sceneKind === 'speaker') {
      sv = `<div class="spk-wrap">
        <div class="spk-box"><span class="spk-ico">🔊</span></div>
        <div class="spk-bars">${Array.from({ length: 12 }, () => '<i></i>').join('')}</div>
        <div class="spk-db"><b id="s3db">${st.db} dB</b><small>기준 60dB 이하</small></div>
      </div>`;
    } else {
      sv = `<div class="vt-room">
        <div class="vt-window"><div class="vt-pane l"></div><div class="vt-pane r"></div></div>
        <div class="vt-haze" id="s3haze">🌫️</div>
        <div class="vt-fan">💨</div>
        <div class="vt-lbl">교실</div>
      </div>`;
    }
    return `<div class="act act-s3 ${a.applied ? 'applied' : ''}">
      <div class="s3-people">
        <div class="s3p"><span class="s3p-av"><img src="img/p-${c.me.pic}.jpg" alt=""><span class="s3p-em" id="s3emA">${st.emA}</span></span><b>${esc(c.me.who)}</b></div>
        <div class="s3p"><span class="s3p-av"><img src="img/p-${c.them.pic}.jpg" alt=""><span class="s3p-em" id="s3emB">${st.emB}</span></span><b>${esc(c.them.who)}</b></div>
      </div>
      <div class="act-scene s3-scene sk-${c.sceneKind}" id="s3Scene" style="--v:${v}">${sv}</div>
      <div class="s3-gauges">
        <div class="g-row"><span class="g-n">${esc(c.gA.name)}</span><div class="g-bar"><i id="gA" style="width:${st.gA}%"></i></div><b id="gAv">${st.gA}</b></div>
        <div class="g-row"><span class="g-n">${esc(c.gB.name)}</span><div class="g-bar b"><i id="gB" style="width:${st.gB}%"></i></div><b id="gBv">${st.gB}</b></div>
      </div>
      ${a.applied ? `<div class="cz-why ok"><b>✓ ${esc(c.okText)}</b></div>` : `
      <div class="s3-ctl">
        <div class="s3-val"><b>🎚️ ${esc(c.slider.label)}</b><span id="s3Val">${v}%</span></div>
        <input class="s3-range" id="s3Range" type="range" min="0" max="100" step="1" value="${v}" oninput="SIT.slice(this.value)" aria-label="${esc(c.slider.label)}">
        <div class="s3-ends"><span>${esc(c.slider.min)}</span><span>${esc(c.slider.max)}</span></div>
        <div class="s3-msg ${st.inZone ? 'ok' : ''}" id="s3Msg">${st.inZone ? '✓ ' : ''}${esc(st.msg)}</div>
        <button class="btn s3-apply" id="s3Apply" onclick="SIT.sliceApply()" ${st.inZone ? '' : 'disabled'}>이대로 맞추기</button>
      </div>`}
    </div>`;
  },

  paintS3(v) {
    const s = SIT.sit, c = this.cfg(s.id), a = SIT.A.ex.act;
    const st = this.s3Calc(c, v);
    const sc = document.getElementById('s3Scene'); if (sc) sc.style.setProperty('--v', v);
    const setW = (id, w) => { const el = document.getElementById(id); if (el) { el.style.width = w + '%'; el.classList.toggle('hot', w > 50); } };
    setW('gA', st.gA); setW('gB', st.gB);
    const va = document.getElementById('gAv'); if (va) va.textContent = st.gA;
    const vb = document.getElementById('gBv'); if (vb) vb.textContent = st.gB;
    const emA = document.getElementById('s3emA'); if (emA) emA.textContent = st.emA;
    const emB = document.getElementById('s3emB'); if (emB) emB.textContent = st.emB;
    const val = document.getElementById('s3Val'); if (val) val.textContent = v + '%';
    const msg = document.getElementById('s3Msg'); if (msg) { msg.textContent = (st.inZone ? '✓ ' : '') + st.msg; msg.classList.toggle('ok', st.inZone); }
    const ap = document.getElementById('s3Apply'); if (ap) ap.disabled = !st.inZone;
    const db = document.getElementById('s3db'); if (db) db.textContent = st.db + ' dB';
    const hz = document.getElementById('s3haze'); if (hz) hz.style.opacity = String(Math.max(0, (100 - v) / 100));
  },

  /* ---------- S4 · 말투/거리 슬라이더 + 다시 말하기 ---------- */
  s4Tone(c, v) {
    for (const t of c.tones) if (v <= t.max) return t;
    return c.tones[c.tones.length - 1];
  },

  s4Html(s, ex, c) {
    const a = ex.act, v = a.v;
    const sl = c.slider, inZone = v >= sl.lo && v <= sl.hi;
    const tone = this.s4Tone(c, v);
    let vis = '';
    if (c.slideType === 'tone') {
      vis = `<div class="vis-bubble"><span class="vb-who">나 · 지훈</span><b id="s4Bubble">${esc(tone.text)}</b><span class="vb-em" id="s4BEm">${tone.emo}</span></div>
        <div class="vis-tonebar"><span>퉁명</span><div class="vt-line"><i style="width:${v}%"></i></div><span>부드럽게</span></div>`;
    } else if (c.slideType === 'aside') {
      vis = `<div class="corridor">
        <span class="cor-wall">벽</span>
        <div class="cor-run"><span class="cr-av"><img src="img/p-${c.people.them.pic}.jpg" alt=""><span class="cr-em">💦</span></span><small>재현 · 물통 들고 뛰는 중</small></div>
        <div class="cor-me"><span class="cm-av"><img src="img/p-${c.people.me.pic}.jpg" alt=""></span><small>나</small></div>
        <span class="cor-mid">복도 한가운데</span>
      </div>`;
    } else {
      vis = `<div class="stepback">
        <div class="sb-me"><span class="cm-av"><img src="img/p-${c.people.me.pic}.jpg" alt=""></span><small>나</small></div>
        <div class="sb-gap"><span class="sg-bub" id="s4Bub2">${esc(tone.text)}</span></div>
        <div class="sb-them"><span class="cm-av"><img src="img/p-${c.people.them.pic}.jpg" alt=""><span class="cm-em" id="s4TEm">${tone.emo}</span></span><small>소민</small></div>
      </div>`;
    }
    const sayArea = a.sent ? this.saySent(c.say) : `<div class="s4-say ${inZone ? 'on' : ''}" id="s4Say">${this.sayBox(c.say, a)}</div>`;
    return `<div class="act act-s4 st-${c.slideType}">
      <div class="s4-vis ${c.slideType}" id="s4Vis" style="--v:${v}">${vis}</div>
      <div class="s4-ctl">
        <div class="s4-val"><b>🎚️ ${esc(sl.label)}</b><span id="s4Val">${v}%</span></div>
        <input class="s4-range" id="s4Range" type="range" min="0" max="100" step="1" value="${v}" oninput="SIT.s4Slide(this.value)" aria-label="${esc(sl.label)}" ${a.sent ? 'disabled' : ''}>
        <div class="s4-ends"><span>${esc(sl.min)}</span><span>${esc(sl.max)}</span></div>
        <div class="s4-msg ${inZone ? 'ok' : ''}" id="s4Msg">${inZone ? '✓ ' : ''}${esc(tone.note)}</div>
      </div>
      ${sayArea}
    </div>`;
  },

  paintS4(v) {
    const s = SIT.sit, c = this.cfg(s.id), a = SIT.A.ex.act;
    const sl = c.slider, inZone = v >= sl.lo && v <= sl.hi;
    const tone = this.s4Tone(c, v);
    const vis = document.getElementById('s4Vis'); if (vis) vis.style.setProperty('--v', v);
    const val = document.getElementById('s4Val'); if (val) val.textContent = v + '%';
    const msg = document.getElementById('s4Msg'); if (msg) { msg.textContent = (inZone ? '✓ ' : '') + tone.note; msg.classList.toggle('ok', inZone); }
    const bb = document.getElementById('s4Bubble'); if (bb) bb.textContent = tone.text;
    const be = document.getElementById('s4BEm'); if (be) be.textContent = tone.emo;
    const b2 = document.getElementById('s4Bub2'); if (b2) b2.textContent = tone.text;
    const te = document.getElementById('s4TEm'); if (te) te.textContent = tone.emo;
    const say = document.getElementById('s4Say');
    if (say) { say.classList.toggle('on', inZone); say.querySelectorAll('.say-opt').forEach(b => { b.disabled = !inZone; }); }
  },

  /* ---------- S5 · 속도·이동 배려 (속도+자리 / 자리 / 문 잡기) ---------- */
  s5Html(s, ex, c) {
    if (c.sub === 'speedSpot') return this.s5SpeedHtml(s, ex, c);
    if (c.sub === 'spot') return this.s5SpotHtml(s, ex, c);
    if (c.sub === 'hold') return this.s5HoldHtml(s, ex, c);
    return '';
  },

  s5SpeedHtml(s, ex, c) {
    const a = ex.act, v = a.v;
    const speedOk = v <= c.speed.hi;
    const spotOk = !!(a.spot && (c.spots.find(x => x.id === a.spot) || {}).ok);
    const ready = speedOk && spotOk;
    const pos = a.spot;
    const slots = `<div class="s5-cor-wrap">
      <div class="s5-slot ahead ${pos === 'ahead' ? 'has' : ''}">${pos === 'ahead' ? '<span class="s5-av"><img src="img/p-boy.jpg" alt=""><span class="s5-em">🙋</span></span>' : '<span class="slot-lbl">앞</span>'}</div>
      <div class="s5-slot beside ${pos === 'beside' ? 'has' : ''}">${pos === 'beside' ? '<span class="s5-av"><img src="img/p-boy.jpg" alt=""><span class="s5-em">🙋</span></span>' : ''}<span class="s5-av doh"><img src="img/p-wheel.jpg" alt=""><span class="s5-em">🙂</span></span><span class="slot-lbl">도현</span></div>
      <div class="s5-slot behind ${pos === 'behind' ? 'has' : ''}">${pos === 'behind' ? '<span class="s5-av"><img src="img/p-boy.jpg" alt=""><span class="s5-em">🙋</span></span>' : '<span class="slot-lbl">뒤</span>'}</div>
    </div>`;
    const spots = c.spots.map(sp => {
      const mine = a.spot === sp.id, wrong = a.wrongSpot === sp.id;
      return `<button class="s5-spot ${mine ? 'mine' : ''} ${wrong ? 'wrong' : ''}" id="s5spot-${sp.id}" onclick="SIT.actSpot('${sp.id}')" ${a.sent ? 'disabled' : ''}>
        <span class="s5s-ic">${mine ? '🙋' : '👣'}</span><b>${esc(sp.name)}</b><small>${esc(sp.sub)}</small></button>`;
    }).join('');
    const sayArea = a.sent ? this.saySent(c.say) : `<div class="s5-say ${ready ? 'on' : ''}" id="s5Say">${this.sayBox(c.say, a)}</div>`;
    return `<div class="act act-s5 sub-speed">
      <div class="act-scene s5-corridor" id="s5Scene" style="--v:${v}">${slots}<div class="s5-floor"></div></div>
      <div class="s5-speed">
        <div class="s5-val"><b>🎚️ ${esc(c.speed.label)}</b><span id="s5Val">${v}%</span></div>
        <input class="s5-range" id="s5Range" type="range" min="0" max="100" step="1" value="${v}" oninput="SIT.s5Speed(this.value)" aria-label="${esc(c.speed.label)}" ${a.sent ? 'disabled' : ''}>
        <div class="s5-ends"><span>${esc(c.speed.min)}</span><span>${esc(c.speed.max)}</span></div>
        <div class="s5-msg ${speedOk ? 'ok' : ''}" id="s5Msg">${speedOk ? '✓ 도현이 속도에 맞춰 걷고 있어요!' : '아직 너무 빨라요. 도현이 속도에 맞춰 줄여요.'}</div>
      </div>
      <div class="s5-spots">${spots}</div>
      ${a.wrongMsg ? `<div class="act-err">${esc(a.wrongMsg)}</div>` : ''}
      ${ready && !a.sent ? `<div class="act-okmini">✓ ${esc(c.okNote)}</div>` : ''}
      ${sayArea}
    </div>`;
  },

  paintS5Speed(v) {
    const s = SIT.sit, c = this.cfg(s.id), a = SIT.A.ex.act;
    const speedOk = v <= c.speed.hi;
    const spotOk = !!(a.spot && (c.spots.find(x => x.id === a.spot) || {}).ok);
    const ready = speedOk && spotOk;
    const sc = document.getElementById('s5Scene'); if (sc) sc.style.setProperty('--v', v);
    const val = document.getElementById('s5Val'); if (val) val.textContent = v + '%';
    const msg = document.getElementById('s5Msg');
    if (msg) { msg.textContent = speedOk ? '✓ 도현이 속도에 맞춰 걷고 있어요!' : '아직 너무 빨라요. 도현이 속도에 맞춰 줄여요.'; msg.classList.toggle('ok', speedOk); }
    const say = document.getElementById('s5Say');
    if (say) { say.classList.toggle('on', ready); say.querySelectorAll('.say-opt').forEach(b => { b.disabled = !ready; }); }
    const ok = document.getElementById('s5OkMini');
    if (ok) ok.style.display = ready ? '' : 'none';
  },

  s5SpotHtml(s, ex, c) {
    const a = ex.act;
    const okSpot = !!(a.spot && (c.spots.find(x => x.id === a.spot) || {}).ok);
    const spots = c.spots.map(sp => {
      const mine = a.spot === sp.id, wrong = a.wrongSpot === sp.id;
      return `<button class="s5-spot ${mine ? 'mine' : ''} ${wrong ? 'wrong' : ''}" id="s5spot-${sp.id}" onclick="SIT.actSpot('${sp.id}')">
        <span class="s5s-ic">${sp.ico || (mine ? '🙋' : '🚏')}</span><b>${esc(sp.name)}</b><small>${esc(sp.sub)}</small></button>`;
    }).join('');
    const bus = `<div class="bus">
      <div class="bus-body"><span class="bus-no">🚌 저상버스</span><div class="bus-door">${okSpot ? '경사판 ▼' : '문'}</div><div class="bus-win"></div><div class="bus-win"></div></div>
      <div class="bus-stop">
        <span class="s5-av doh"><img src="img/p-wheel.jpg" alt=""><span class="s5-em">${okSpot ? '😊' : '😟'}</span></span>
        <span class="s5-av me ${okSpot ? 'beside' : 'far'}"><img src="img/p-boy.jpg" alt=""><span class="s5-em">${okSpot ? '🙋' : '🏃'}</span></span>
      </div>
    </div>`;
    let tail = '';
    if (okSpot) tail = a.sent ? this.saySent(c.say) : `<div class="act-okmini">✓ ${esc(c.okNote)}</div>` + this.sayBox(c.say, a);
    return `<div class="act act-s5 sub-spot">
      <div class="act-scene s5-bus">${bus}</div>
      <div class="s5-spots">${spots}</div>
      ${a.wrongMsg ? `<div class="act-err">${esc(a.wrongMsg)}</div>` : ''}
      ${tail}
    </div>`;
  },

  s5HoldHtml(s, ex, c) {
    const a = ex.act, done = a.holdDone;
    const lift = `<div class="lift ${done ? 'open' : ''} ${a.doorClosed ? 'shut' : ''}">
        <div class="lift-door l"></div><div class="lift-door r"></div>
        <div class="lift-dohyun ${done ? 'in' : ''}"><span class="s5-av doh"><img src="img/p-wheel.jpg" alt=""><span class="s5-em">${done ? '😊' : '😟'}</span></span>${done ? '' : '<small>도현</small>'}</div>
      </div>`;
    const panel = `<div class="lift-panel">
        <button class="lift-btn open" id="holdBtn" onpointerdown="SIT.holdStart(event)" onpointerup="SIT.holdEnd(event)" onpointerleave="SIT.holdEnd(event)" onpointercancel="SIT.holdEnd(event)" oncontextmenu="return false" ${done ? 'disabled' : ''}>
          <span class="lb-fill" id="holdFill" style="width:${a.holdPct}%"></span><span class="lb-tx">◀▶ 열림 · 꾹 누르기</span>
        </button>
        <button class="lift-btn close" id="closeBtn" onclick="SIT.doorClose()" ${done ? 'disabled' : ''}>▶◀ 닫힘</button>
      </div>`;
    let dock;
    if (done) dock = a.sent ? this.saySent(c.say) : `<div class="act-okmini">✓ ${esc(c.okNote)}</div>` + this.sayBox(c.say, a);
    else dock = `<div class="act-dock">
        <div class="act-prompt">🛗 도현이가 타는 동안 <b>‘열림’ 버튼을 꾹</b> 누르고 있어요!</div>
        ${a.doorClosed ? `<div class="act-err">닫힘 버튼을 눌러 문이 닫혀 버렸어요! 다시 ‘열림’을 꾹 눌러요.</div>` : `<div class="act-tip">버튼을 손가락으로 꾹 누르고 있으면 문이 열린 채로 있어요.</div>`}
      </div>`;
    return `<div class="act act-s5 sub-hold">
      <div class="act-scene s5-elev">${lift}${panel}</div>
      ${dock}
    </div>`;
  },

  /* ---------- S6 · 한 줄 탐정 메모 (이유 칩 톡톡 + 도장) ---------- */
  noteHtml(s, ex, c) {
    const A = SIT.A, w = s.write || {};
    if (A.writeDone) {
      return `<div class="s6-wrap done">
        <div class="s6-notebook">
          <div class="sn-top">🕵️ 탐정 수첩 · 한 줄 메모</div>
          <div class="sn-done"><span class="sn-qmark">✒️</span>${esc(A.write)}</div>
          <div class="sn-ok">✓ ${esc(w.ok || '메모를 완성했어요!')}</div>
        </div>
        <div class="sn-next">이제 원인 도장을 골라 쾅 찍어요!</div>
      </div>`;
    }
    return `<div class="s6-wrap">
      <div class="s6-notebook">
        <div class="sn-top">🕵️ 탐정 수첩 · 진짜 이유 한 줄</div>
        <div class="sn-q">${esc(w.q || '진짜 이유를 한 줄로 정리해 보세요.')}</div>
        <div class="sn-chips" id="snChips">${(w.chips || []).map((ch, i) => `<button class="sn-chip" id="snchip${i}" onclick="SIT.noteChip(${i})">＋ ${esc(ch)}</button>`).join('')}</div>
        <div class="sn-line">
          <span class="sn-pen">✒️</span>
          <textarea id="writeTa" rows="2" placeholder="이유 칩을 톡톡 눌러 붙이거나 직접 써요" oninput="SIT.writeInput(this.value)">${esc(A.write || '')}</textarea>
        </div>
        <div class="sn-err" id="snErr"></div>
      </div>
      <button class="btn sn-done-btn" id="writeBtn" onclick="SIT.writeSubmit()" ${(A.write || '').trim().length < 4 ? 'disabled' : ''}>탐정 메모 완성 ✓</button>
    </div>`;
  },

  /* ---------- step 4 · 진짜 원인 / 원인 도장 ---------- */
  causeHtml(s, ex, c) {
    if (c.kind === 's6') return this.stampHtml(s, ex, c);
    const A = SIT.A;
    return `<div class="cz-wrap">
      <div class="st-lead">🏷 탐정의 결론 · 이 갈등의 <b>진짜 원인</b>은 무엇일까요?</div>
      <div class="cz-grid">
        ${CAUSES.map(k => `<button class="cz-chip ${A.cause === k.k ? 'right' : ''} ${A.wrongK === k.k ? 'wrong' : ''}" id="cz-${k.k}" onclick="SIT.pickCause('${k.k}')" ${A.cause ? 'disabled' : ''}>
          <span class="cz-ic">${k.icon}</span><span class="cz-tx"><b>${esc(k.label)}</b></span>${A.cause === k.k ? '<span class="cz-ok">✓</span>' : ''}</button>`).join('')}
      </div>
      ${A.cause ? `<div class="cz-why"><b>${causeOf(A.cause).icon} ${esc(causeOf(A.cause).label)}</b>${esc(s.cause.why)}</div>` : (A.wrongMsg ? `<div class="act-err">${esc(A.wrongMsg)}</div>` : `<div class="act-tip">원인을 고르면 탐정의 결론이 완성돼요.</div>`)}
    </div>`;
  },

  stampHtml(s, ex, c) {
    const A = SIT.A, ck = A.cause ? causeOf(A.cause) : null;
    return `<div class="st-wrap ${A.cause ? 'stamped' : ''}">
      <div class="st-memo">
        <span class="sm-t">🕵️ 탐정 수첩</span>
        <p>${esc(A.write)}</p>
        ${ck ? `<div class="st-hit" id="stHit"><span class="sh-in"><span class="sh-ic">${ck.icon}</span><b>${esc(ck.label)}</b></span></div>` : ''}
      </div>
      <div class="st-lead">🔖 원인 도장을 골라 수첩에 <b>쾅</b> 찍어요!</div>
      <div class="st-grid">
        ${CAUSES.map(k => `<button class="st-btn ${A.cause === k.k ? 'right' : ''} ${A.wrongK === k.k ? 'wrong' : ''}" id="stamp-${k.k}" onclick="SIT.pickCause('${k.k}')" ${A.cause ? 'disabled' : ''}>
          <span class="sb-in"><span class="sb-ic">${k.icon}</span><b>${esc(k.label)}</b></span></button>`).join('')}
      </div>
      ${A.cause ? `<div class="cz-why"><b>${ck.icon} ${esc(ck.label)}</b>${esc(s.cause.why)}</div>` : (A.wrongMsg ? `<div class="act-err">${esc(A.wrongMsg)}</div>` : '')}
    </div>`;
  }
};
