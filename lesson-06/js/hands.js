/* ============================================================
   HANDS — 6차시 '직접 해 보기' 체험 엔진 (상황 연습 2단계)
   1) pill      💊 알약 삼키기 · 가루약 먹기
   2) measure   🧪 물약 0~10mL 눈금컵 (기존 명작!)
   3) eyedrop   💧 안약 — 고개 젖히기 → 눈꺼풀 → 한 방울 톡
   4) ointment  🧴 연고 — 튜브 짜기 → 면봉 → 쓱쓱
   5) patch     🩹 파스 — 보호 필름 벗기기 → 무릎에 챱
   6) env       💌 약봉투 — 이름 형광펜 · 오늘 먹을 칸 체크 · 가방에 쏙
   7) alarm     ⏰ 하루 타임라인 · 알람 시간 맞추기 · 스위치 ON
   8) bin       🗑️ 폐의약품 수거함 뚜껑 열고 쏙
   9) store     🧊 서랍·냉장고 문 열고 넣기
  10) egen      🌙 E-Gen 공공심야약국 → 지도 · 전화
  11) talk      🗣️ 약사님께 다시 여쭤보기 (말·글·AAC)
   ============================================================ */
'use strict';

window.HANDS = {
  H: null, _timers: [], _msg: null,

  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },

  later(fn, ms) {
    const t = setTimeout(() => { this._timers = this._timers.filter(x => x !== t); try { fn(); } catch (e) { /* ignore */ } }, ms);
    this._timers.push(t); return t;
  },
  clearTimers() { this._timers.forEach(t => clearTimeout(t)); this._timers = []; },

  /* ---------- phases ---------- */
  phases(act) { return (act && act.phases && act.phases.length) ? act.phases : [act]; },
  ph() { const H = this.H; if (!H) return null; return this.phases(H.act)[H.st.i]; },
  pst() { const H = this.H; if (!H) return null; return H.st.ph[H.st.i]; },

  initState(act) {
    const phs = this.phases(act);
    return { i: 0, ph: phs.map(p => this.initPhase(p)) };
  },
  initPhase(ph) {
    switch (ph.scene) {
      case 'pill': return ph.mode === 'powder' ? { tear: false, pour: false, drink: false, done: false } : { pill: false, drink: false, done: false };
      case 'measure': return { ml: 0, done: false };
      case 'eyedrop': return { tilt: false, lid: false, drop: false, done: false, cmp: false };
      case 'ointment': return { sq: false, rub: false, done: false };
      case 'patch': return { peel: false, stick: false, done: false };
      case 'env':
        if (ph.mode === 'pick') return { stage: 'list', pick: null, nameHi: false, dose: [false, false], bag: false, done: false };
        if (ph.mode === 'wrong') return { nameHi: false, told: false, nameHi2: false, bag: false, done: false };
        return { fields: {}, bag: false, done: false };
      case 'alarm': { const al = {}; (ph.alarms || []).forEach(a => { al[a.id] = { t: a.start, on: false }; }); return { al: al, done: false }; }
      case 'bin': case 'store': return { placed: {}, sel: null, open: {}, done: false };
      case 'egen': return { screen: 'home', found: false, mapSeen: false, called: false, done: false };
      case 'talk': return { step: 0, log: (ph.intro || []).map(x => ({ who: x.who, t: x.t })), animFrom: 99999, lock: false, done: false };
    }
    return { done: false };
  },

  /* ---------- mount / render ---------- */
  mount(act, st, cb) {
    this.clearTimers();
    this.H = { act: act, st: st, cb: cb || {} };
    this._msg = null;
  },
  clear() { this.clearTimers(); this.H = null; this._msg = null; },

  upd() {
    const cb = this.H && this.H.cb;
    if (cb && cb.refresh) cb.refresh();
    this.afterRender();
  },
  afterRender() {
    const el = document.getElementById('tkLog');
    if (el) el.scrollTop = el.scrollHeight;
  },
  say(kind, text, shake) {
    this._msg = { kind: kind, text: text };
    const cb = this.H && this.H.cb;
    if (cb && cb.msg) cb.msg(kind, text, shake);
    if (kind !== 'ok') this.upd();
  },

  html() {
    const H = this.H; if (!H) return '';
    const act = H.act, st = H.st, ph = this.ph(), pst = this.pst();
    const inner = this['html_' + ph.scene](ph, pst);
    const tabs = st.ph.length > 1 ? this.tabsHtml(act, st) : '';
    const m = this._msg;
    const phs = this.phases(act);
    let foot = '';
    if (pst.done) {
      if (phs.length > 1 && st.i < phs.length - 1) {
        const nx = phs[st.i + 1];
        foot = `<button class="hs-next" onclick="HANDS.nextPhase()">다음: ${this.esc(nx.short || nx.title || '계속')} →</button>`;
      } else {
        foot = `<div class="hs-done">🎉 ${this.esc(ph.doneMsg || '완료!')}</div>`;
      }
    }
    return `<div class="hs hs-${ph.scene} ${pst.done ? 'is-done' : ''}">
      ${tabs}
      ${inner}
      ${m ? `<div class="hs-msg ${m.kind}">${m.kind === 'ok' ? '✓' : m.kind === 'err' ? '!' : '💡'} ${this.esc(m.text)}</div>` : ''}
      ${foot}
    </div>`;
  },
  tabsHtml(act, st) {
    const phs = this.phases(act);
    return `<div class="hs-tabs">${phs.map((p, i) => `<span class="hs-tab ${i === st.i ? 'now' : ''} ${st.ph[i].done ? 'ok' : ''}">${st.ph[i].done ? '✓ ' : ''}${this.esc(p.tab || p.short || p.title || ('단계 ' + (i + 1)))}</span>`).join('')}</div>`;
  },
  head(ico, title, sub) {
    return `<div class="hs-head"><span class="hi">${ico}</span><div class="ht"><b>${this.esc(title)}</b>${sub ? `<small>${this.esc(sub)}</small>` : ''}</div></div>`;
  },

  /* ---------- completion ---------- */
  phaseDone(text) {
    const H = this.H; if (!H) return;
    const st = H.st, phs = this.phases(H.act), pst = st.ph[st.i];
    if (!pst || pst.done) return;
    pst.done = true; this._msg = null;
    if (st.i < phs.length - 1) {
      if (window.Snd) Snd.ok();
      this.say('ok', text || '잘했어요!');
      this.upd();
      return;
    }
    const cb = H.cb;
    if (cb && cb.done) cb.done(text || this.ph().doneMsg || '완료!');
  },
  nextPhase() {
    const H = this.H; if (!H) return;
    const phs = this.phases(H.act);
    if (H.st.i >= phs.length - 1) return;
    if (window.Snd) Snd.click();
    this._msg = null; H.st.i++;
    this.upd();
  },

  /* ---------- checklist (left column) ---------- */
  checklist(act, st) {
    const phs = this.phases(act);
    if (phs.length > 1) return phs.map((p, i) => ({ t: p.short || p.title || ('단계 ' + (i + 1)), done: !!st.ph[i].done }));
    return this.checklistFor(phs[0], st.ph[0]);
  },
  checklistFor(ph, pst) {
    switch (ph.scene) {
      case 'pill':
        return ph.mode === 'powder'
          ? [{ t: '가루약 포 뜯기', done: !!pst.tear }, { t: '입에 털어 넣기', done: !!pst.pour }, { t: '물 마시고 꿀꺽', done: !!pst.drink }]
          : [{ t: '알약을 입에 넣기', done: !!pst.pill }, { t: '물컵 기울여 꿀꺽 삼키기', done: !!pst.drink }];
      case 'measure': return [{ t: `눈금컵을 ${ph.target}mL에 맞추기`, done: Math.abs(pst.ml - ph.target) < 0.01 }, { t: `[${ph.go || '확인!'}] 누르기`, done: !!pst.done }];
      case 'eyedrop': return [{ t: '고개를 뒤로 젖히기', done: !!pst.tilt }, { t: '아래 눈꺼풀 살짝 누르기', done: !!pst.lid }, { t: '안약병 눌러 한 방울 톡', done: !!pst.drop }];
      case 'ointment': return [{ t: '튜브를 짜서 면봉에 담기', done: !!pst.sq }, { t: '상처에 쓱쓱 펴 바르기', done: !!pst.rub }];
      case 'patch': return [{ t: '보호 필름 벗기기', done: !!pst.peel }, { t: '아픈 무릎에 챱! 붙이기', done: !!pst.stick }];
      case 'env':
        if (ph.mode === 'pick') return [{ t: '내 이름 약봉투 찾기', done: pst.stage === 'zoom' }, { t: '이름 칸 형광펜 칠하기', done: !!pst.nameHi }, { t: '오늘 먹을 칸 체크하기', done: !!(pst.dose[0] && pst.dose[1]) }, { t: '가방에 쏙 넣기', done: !!pst.bag }];
        if (ph.mode === 'wrong') return [{ t: '봉투의 이름 확인하기', done: !!pst.nameHi }, { t: '약사님께 바로 말하기', done: !!pst.told }, { t: '새 봉투 이름 확인하기', done: !!pst.nameHi2 }, { t: '가방에 쏙 넣기', done: !!pst.bag }];
        return [{ t: '약봉투에서 4가지 확인하기', done: (ph.fields || []).every(f => pst.fields[f.id]) }, { t: '가방에 쏙 넣기', done: !!pst.bag }];
      case 'alarm': return (ph.alarms || []).map(a => ({ t: `${a.label} — 시간 맞추고 알람 켜기`, done: !!(pst.al[a.id] && pst.al[a.id].on) }));
      case 'bin': return (ph.items || []).map(it => ({ t: `${it.t} → ${it.go === 'bin' ? '폐의약품 수거함' : '약사님께'}`, done: !!pst.placed[it.id] }));
      case 'store': return (ph.items || []).map(it => ({ t: `${it.short || it.t} → ${it.go === 'drawer' ? '서랍' : '냉장고'}`, done: !!pst.placed[it.id] }));
      case 'egen': return [{ t: 'E-Gen에서 공공심야약국 찾기', done: !!pst.found }, { t: '지도 보기', done: !!pst.mapSeen }, { t: '전화하기', done: !!pst.called }];
      case 'talk': return (ph.steps || []).map((s, i) => ({ t: s.chk || ('질문 ' + (i + 1)), done: i < pst.step }));
    }
    return [];
  },

  lockHtml(act) {
    const ico = act.lockIco || '👆';
    const title = act.lock || act.title || '';
    return `<div class="bd-lock hs-lock">
      <div class="bd-lock-ico">${ico}</div>
      <b>${this.esc(title)}</b>
      <p>왼쪽에서 알맞은 대처를 고르면<br>여기에서 직접 해 볼 수 있어요!</p>
      <span class="bd-lock-tag">🔒 1단계 정답을 고르면 열려요</span>
    </div>`;
  },

  /* ============================================================
     SOUND helpers (Web Audio · Snd 는 core.js)
     ============================================================ */
  sndTap() { if (window.Snd) Snd.tap(); },
  sndGulp() {
    if (!window.Snd) return;
    Snd.tone(340, 0.12, 'sine', 0.16, 0, 150);
    Snd.tone(180, 0.2, 'sine', 0.15, 0.11, 100);
    Snd.tone(90, 0.14, 'triangle', 0.1, 0.2, 60);
  },
  sndRip() { if (!window.Snd) return; Snd.tone(520, 0.06, 'sawtooth', 0.05, 0, 980); Snd.tone(900, 0.05, 'triangle', 0.05, 0.07, 1500); },
  sndPour() { if (!window.Snd) return; for (let i = 0; i < 4; i++) Snd.tone(1200 - i * 120, 0.04, 'triangle', 0.05, i * 0.07, 700); },
  sndSlap() { if (!window.Snd) return; Snd.tone(190, 0.07, 'square', 0.12); Snd.tone(120, 0.13, 'triangle', 0.12, 0.03, 70); },
  sndSwish() { if (!window.Snd) return; Snd.tone(600, 0.12, 'sine', 0.06, 0, 1100); Snd.tone(900, 0.16, 'sine', 0.05, 0.1, 500); },
  sndDot() { if (!window.Snd) return; Snd.tone(1568, 0.08, 'sine', 0.12); Snd.tone(2093, 0.12, 'sine', 0.09, 0.06); },
  sndPop() { if (window.Snd) Snd.pop(); },

  /* ============================================================
     1) PILL — 알약 삼키기 · 가루약 먹기
     ============================================================ */
  html_pill(ph, pst) {
    const powder = ph.mode === 'powder';
    const mouthOpen = powder ? pst.pour : pst.pill;
    let guide;
    if (!powder) {
      guide = !pst.pill ? '① 💊 알약을 눌러 입에 넣어요'
        : !pst.drink ? '② 🥛 물컵을 눌러 기울여 물을 마셔요'
          : '꿀꺽! 알약을 잘 삼켰어요';
    } else {
      guide = !pst.tear ? '① ✂️ 가루약 포 윗부분을 떼어요'
        : !pst.pour ? '② 👄 포를 눌러 입에 털어 넣어요'
          : !pst.drink ? '③ 🥛 물컵을 눌러 기울여 마셔요'
            : '꿀꺽! 가루약을 잘 먹었어요';
    }
    const title = powder ? '가루약 — 포를 뜯어 털고 물 마시기' : '알약 — 물컵을 기울여 꿀꺽!';
    const cupReady = mouthOpen && !pst.drink;
    const face = `<div class="hp-face ${pst.drink ? 'happy' : ''}">
        <img src="img/p-boy.jpg" alt="민준">
        <span class="hp-mouth ${mouthOpen && !pst.drink ? 'open' : ''}"></span>
        ${(pst.pill || pst.pour) && !pst.drink ? `<span class="hp-inmouth">${powder ? '🧂' : '💊'}</span>` : ''}
        ${pst.drink ? `<span class="hp-em">😊</span>` : ''}
      </div>`;
    let item;
    if (!powder) {
      item = pst.pill
        ? `<div class="hp-dish empty"><span>접시</span></div>`
        : `<button class="hp-pill" onclick="HANDS.pillPut()" aria-label="알약을 입에 넣기"><i></i><span>알약</span></button>`;
    } else {
      item = pst.drink ? '' : `<button class="hp-pkt ${pst.tear ? 'torn' : ''} ${pst.pour ? 'pour' : ''}" onclick="HANDS.powTap()" aria-label="가루약 포">
          <span class="hp-pkt-top"><i>✂️ 윗부분 떼기</i></span>
          <span class="hp-pkt-body">가루약<small>1포</small></span>
          ${pst.tear && !pst.pour ? '<span class="hp-pwd"></span>' : ''}
        </button>`;
    }
    const cup = `<button class="hp-cup ${pst.drink ? 'tilt' : ''} ${cupReady ? 'ready' : ''}" onclick="HANDS.pillDrink()" aria-label="물컵">
        <svg viewBox="0 0 90 112" class="hp-cupsvg" aria-hidden="true">
          <path d="M12 10 L78 10 L70 100 Q69 106 62 106 L28 106 Q21 106 20 100 Z" fill="#fff" stroke="#0E7490" stroke-width="4"/>
          <path class="hp-water" d="M17 40 L73 40 L67 98 Q66 102 61 102 L29 102 Q24 102 23 98 Z" fill="#67E8F9"/>
          <path d="M20 40 Q33 33 45 40 T70 40" fill="none" stroke="#22D3EE" stroke-width="3" opacity=".85"/>
        </svg>
        <span class="hp-cup-l">${pst.drink ? '꿀꺽!' : '물컵'}</span>
      </button>`;
    return `${this.head(powder ? '🥄' : '💊', title, ph.sub || '')}
      <div class="hs-guide">${guide}</div>
      <div class="hs-stage hp-stage">
        ${face}
        ${item}
        ${cup}
        ${pst.drink ? '<span class="hp-gulp">꿀꺽!</span>' : ''}
      </div>`;
  },
  pillPut() {
    const pst = this.pst(); if (!pst || pst.done || pst.pill) return;
    pst.pill = true; this.sndPop();
    this.say('ok', '알약을 입에 넣었어요! 이제 물컵을 눌러 기울여 마셔요.');
    this.upd();
  },
  pillDrink() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    if (ph.mode === 'powder') return this.powDrink();
    if (!pst.pill) { if (window.Snd) Snd.err(); this.say('hint', '먼저 알약을 눌러 입에 넣어요.', true); return; }
    if (pst.drink) return;
    pst.drink = true; this.sndGulp();
    this.say('ok', '꿀꺽! 알약을 물과 함께 삼켰어요.');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '알약을 물과 함께 꿀꺽 삼켰어요!'), 1000);
  },
  powTap() {
    const pst = this.pst(); if (!pst || pst.done) return;
    if (!pst.tear) { pst.tear = true; this.sndRip(); this.say('ok', '가루약 포를 뜯었어요! 이제 포를 눌러 입에 털어 넣어요.'); this.upd(); return; }
    if (!pst.pour) { pst.pour = true; this.sndPour(); this.say('ok', '가루약을 입에 털어 넣었어요! 이제 물을 마셔요.'); this.upd(); return; }
  },
  powDrink() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.drink) return;
    if (!pst.tear || !pst.pour) { if (window.Snd) Snd.err(); this.say('hint', '먼저 가루약 포를 뜯어 입에 털어 넣어요.', true); return; }
    pst.drink = true; this.sndGulp();
    this.say('ok', '꿀꺽! 가루약을 물과 함께 먹었어요.');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '가루약을 물과 함께 먹었어요!'), 1000);
  },

  /* ============================================================
     2) MEASURE — 물약 0~10mL 눈금컵 (기존 명작)
     ============================================================ */
  html_measure(ph, pst) {
    const max = ph.max || 10, top = 56, bot = 296, span = bot - top;
    let ticks = '';
    for (let k = 0; k <= max * 2; k++) {
      const v = k / 2, y = bot - (v / max) * span, major = (k % 2 === 0);
      ticks += `<line x1="74" y1="${y}" x2="${major ? 96 : 86}" y2="${y}" stroke="#0E7490" stroke-width="${major ? 2.4 : 1.4}" opacity="${major ? .95 : .65}"/>`;
      if (major) ticks += `<text x="64" y="${y + 5}" text-anchor="end" font-size="15" font-weight="800" fill="#0b4a5c">${v}</text>`;
      ticks += `<rect data-v="${v}" class="msr-tick" x="66" y="${y - 9}" width="38" height="18" fill="transparent" onclick="HANDS.msrSet(${v})"></rect>`;
    }
    const h0 = (pst.ml / max) * span, y0 = bot - h0;
    const targetY = bot - (ph.target / max) * span;
    return `${this.head('🧪', ph.title || '물약 눈금컵', ph.sub || ph.hint || '')}
      <div class="bd-msr">
        <div class="bd-msr-read">
          <div class="msr-goal">목표 <b>${ph.target}mL</b></div>
          <div class="msr-now">지금 담긴 양 <b id="msrRead">${pst.ml}mL</b></div>
        </div>
        <div class="msr-stage">
          <svg id="msrSvg" class="msr-svg" viewBox="0 0 240 340" role="img" aria-label="0부터 10mL까지 눈금이 있는 약컵"
               onpointerdown="HANDS.msrDown(event)" onpointermove="HANDS.msrMove(event)" onpointerup="HANDS.msrUp(event)" onpointercancel="HANDS.msrUp(event)">
            <rect x="74" y="42" width="112" height="268" rx="20" fill="#EAF9FD" stroke="#0E7490" stroke-width="4"/>
            <rect id="msrFill" x="78" y="${y0}" width="104" height="${h0}" rx="14" fill="url(#msrGrad)"/>
            <defs><linearGradient id="msrGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#67E8F9"/><stop offset=".5" stop-color="#22D3EE"/><stop offset="1" stop-color="#0891B2"/>
            </linearGradient></defs>
            <line x1="74" y1="${targetY}" x2="186" y2="${targetY}" stroke="#F04452" stroke-width="2.2" stroke-dasharray="7 5"/>
            <line id="msrKnobLine" x1="186" y1="${y0}" x2="222" y2="${y0}" stroke="#0E7490" stroke-width="5" stroke-linecap="round"/>
            <circle id="msrKnob" cx="222" cy="${y0}" r="11" fill="#fff" stroke="#0E7490" stroke-width="5"/>
            ${ticks}
          </svg>
          <div class="msr-hint">컵을 누르거나 끌어서 양을 맞춰요<br><small>빨간 점선 = 목표 ${ph.target}mL</small></div>
        </div>
        <div class="msr-btns">
          <button class="msr-b" onclick="HANDS.msrStep(-0.5)">− 0.5mL</button>
          <button class="msr-b" onclick="HANDS.msrStep(0.5)">+ 0.5mL</button>
          <button class="msr-b ghost" onclick="HANDS.msrClear()">다시 비우기</button>
        </div>
      </div>
      <div class="hs-go-wrap"><button class="bd-go" onclick="HANDS.msrGo()" ${pst.done ? 'disabled' : ''}>${this.esc(ph.go || '확인!')}</button></div>`;
  },
  msrStep(d) { const pst = this.pst(); if (!pst) return; this.msrSet(pst.ml + d); },
  msrClear() { this.msrSet(0); },
  msrDown(e) {
    const H = this.H; if (!H || this.pst().done || this.ph().scene !== 'measure') return;
    this._msr = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    this.msrFromEvent(e);
    if (e.cancelable) e.preventDefault();
  },
  msrMove(e) { if (!this._msr) return; this.msrFromEvent(e); if (e.cancelable) e.preventDefault(); },
  msrUp() { if (!this._msr) return; this._msr = false; if (window.Snd) Snd.tap(); },
  msrFromEvent(e) {
    const svg = document.getElementById('msrSvg'); if (!svg) return;
    const r = svg.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height * 340;
    const v = (296 - y) / 24;
    this.msrSet(Math.max(0, Math.min(10, Math.round(v * 2) / 2)), true);
  },
  msrSet(v, silent) {
    const H = this.H; if (!H) return;
    const ph = this.ph(), pst = this.pst(); if (pst.done || ph.scene !== 'measure') return;
    v = Math.max(0, Math.min(ph.max || 10, Math.round(v * 2) / 2));
    if (v === pst.ml) return;
    pst.ml = v;
    if (!silent && window.Snd) Snd.tap();
    this.paintMeasure();
  },
  paintMeasure() {
    const ph = this.ph(), pst = this.pst(); if (!ph || ph.scene !== 'measure') return;
    const max = ph.max || 10, span = 296 - 56;
    const h = Math.max(0, (pst.ml / max) * span), y = 296 - h;
    const f = document.getElementById('msrFill'); if (f) { f.setAttribute('y', String(y)); f.setAttribute('height', String(h)); }
    const k = document.getElementById('msrKnob'); if (k) k.setAttribute('cy', String(y));
    const kl = document.getElementById('msrKnobLine'); if (kl) { kl.setAttribute('y1', String(y)); kl.setAttribute('y2', String(y)); }
    const rd = document.getElementById('msrRead'); if (rd) rd.textContent = pst.ml + 'mL';
    const svg = document.getElementById('msrSvg');
    if (svg) svg.querySelectorAll('.msr-tick').forEach(t => { t.setAttribute('fill', Math.abs(parseFloat(t.dataset.v) - pst.ml) < 0.01 ? 'rgba(8,145,178,.22)' : 'transparent'); });
  },
  msrGo() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    if (Math.abs(pst.ml - ph.target) > 0.01) {
      if (window.Snd) Snd.err();
      const diff = pst.ml < ph.target ? '더 채워요' : '조금 덜어내요';
      this.say('err', '목표는 ' + ph.target + 'mL예요. 지금 ' + pst.ml + 'mL예요 — ' + diff + '!', true);
      return;
    }
    if (window.Snd) Snd.ok();
    this.phaseDone(ph.doneMsg || '완료!');
  },

  /* ============================================================
     3) EYEDROP — 안약: 고개 젖히기 → 눈꺼풀 → 한 방울 톡
     ============================================================ */
  html_eyedrop(ph, pst) {
    const guide = !pst.tilt ? '① 얼굴을 눌러 고개를 뒤로 젖혀요'
      : !pst.lid ? '② 얼굴을 한 번 더 눌러 아래 눈꺼풀을 살짝 당겨요'
        : !pst.drop ? '③ 안약병을 눌러 한 방울 톡!'
          : '한 방울 톡! 눈에 들어갔어요';
    const pose = (pst.drop || pst.lid) ? 'pose-lookup-eye-open' : (pst.tilt ? 'pose-head-tilted-back' : 'pose-front-neutral');
    const cap = pst.drop ? '한 방울 ✓' : pst.lid ? '눈꺼풀 당김 ✓' : pst.tilt ? '고개 젖힘 ✓' : '눌러서 고개 젖히기';
    return `${this.head('💧', ph.title || '안약 — 고개 젖히고 한 방울 톡!', '안약은 눈에 한 방울만 넣어요')}
      <div class="hs-guide">${guide}</div>
      <div class="hs-stage he-stage">
        <button class="he-face he-pose${pst.tilt ? ' tilted' : ''}${pst.lid ? ' lid' : ''}${pst.drop ? ' done-eye' : ''}" onclick="HANDS.edFace()" aria-label="눌러서 고개를 뒤로 젖히기">
          <img class="he-pose-img" src="img/3d/${pose}.webp" alt="민준 3D 포즈" draggable="false">
          <span class="he-face-l">${cap}</span>
        </button>
        <button class="he-bottle he-bottle3d ${pst.drop ? 'squish' : ''}" onclick="HANDS.edDrop()" aria-label="안약병">
          <img class="he-bottle-img" src="img/3d/eyedrop-bottle.webp" alt="안약병 3D" draggable="false"><span class="he-bottle-l">안약</span>
        </button>
        ${pst.drop ? '<span class="he-drop"></span>' : ''}
      </div>
      ${pst.cmp ? `<div class="hs-cmp" id="heCmp" role="img" aria-label="안약 넣는 자세 비교">
        <figure class="bad"><img src="img/3d/compare-eyedrop-wrong.jpg" alt="잘못된 안약 넣는 자세"><figcaption>❌ 고개를 젖히지 않고 병 끝을 눈에 대고 짜요</figcaption></figure>
        <figure class="good"><img src="img/3d/compare-eyedrop-right.jpg" alt="바른 안약 넣는 자세"><figcaption>✅ 고개를 젖히고 아래 눈꺼풀을 당겨 위에서 한 방울</figcaption></figure>
      </div>` : ''}`;
  },
  edFace() {
    const pst = this.pst(); if (!pst || pst.done) return;
    if (!pst.tilt) { this.edTilt(); return; }
    if (!pst.lid) { this.edLid(); return; }
  },
  edTilt() {
    const pst = this.pst(); if (!pst || pst.done || pst.tilt) return;
    pst.tilt = true; this.sndTap();
    this.say('ok', '고개를 뒤로 젖혔어요! 이제 눈 아래를 눌러 눈꺼풀을 살짝 당겨요.');
    this.upd();
  },
  edLid() {
    const pst = this.pst(); if (!pst || pst.done || pst.lid) return;
    if (!pst.tilt) { if (window.Snd) Snd.err(); pst.cmp = true; this.say('hint', '먼저 얼굴을 눌러 고개를 뒤로 젖혀요. 고개를 젖히지 않고 넣으면 안 돼요!', true); return; }
    pst.lid = true; this.sndTap();
    this.say('ok', '아래 눈꺼풀을 살짝 당겼어요! 이제 안약병을 눌러요.');
    this.upd();
  },
  edDrop() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.drop) return;
    if (!pst.tilt) { if (window.Snd) Snd.err(); pst.cmp = true; this.say('hint', '먼저 고개를 뒤로 젖혀요. 고개를 젖히지 않고 넣으면 안 돼요!', true); return; }
    if (!pst.lid) { if (window.Snd) Snd.err(); this.say('hint', '먼저 아래 눈꺼풀을 살짝 눌러요.', true); return; }
    pst.drop = true; this.sndDot();
    this.say('ok', '한 방울 톡! 안약이 눈에 들어갔어요.');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '안약을 눈에 한 방울 넣었어요!'), 1100);
  },

  /* ============================================================
     4) OINTMENT — 연고: 튜브 짜기 → 면봉 → 쓱쓱
     ============================================================ */
  html_ointment(ph, pst) {
    const guide = !pst.sq ? '① 튜브를 눌러 면봉에 연고를 짜요'
      : !pst.rub ? '② 면봉(또는 상처)을 눌러 쓱쓱 펴 발라요'
        : '쓱쓱 — 상처에 잘 발랐어요';
    return `${this.head('🧴', ph.title || '연고 — 면봉에 짜서 상처에 쓱쓱', '연고는 아픈 피부에 얇게 발라요')}
      <div class="hs-guide">${guide}</div>
      <div class="hs-stage ho-stage">
        <button class="ho-arm ho-pic" onclick="HANDS.oiRub()" aria-label="상처 부위에 연고 바르기">
          <img class="ho-arm-img" src="img/3d/${pst.rub ? 'arm-scrape-smeared' : 'arm-scrape'}.webp" alt="팔과 상처 3D" draggable="false">
          <span class="ho-arm-l">${pst.rub ? '연고 쓱쓱 ✓' : '상처 부위'}</span>
        </button>
        <button class="ho-tube ho-pic ${pst.sq ? 'squish' : ''}" onclick="HANDS.oiSqueeze()" aria-label="연고 튜브 짜기">
          <img class="ho-tube-img" src="img/3d/${pst.sq ? 'ointment-tube-squeezed' : 'ointment-tube'}.webp" alt="연고 튜브 3D" draggable="false">
          <span class="ho-tube-l">${pst.sq ? '짜짐 ✓' : '연고'}</span>
        </button>
        <button class="ho-swab ho-pic ${pst.sq ? 'full' : ''} ${pst.sq && !pst.rub ? 'ready' : ''}" onclick="HANDS.oiRub()" aria-label="면봉으로 바르기">
          <img class="ho-swab-img" src="img/3d/${pst.sq ? 'cotton-swab-ointment' : 'cotton-swab'}.webp" alt="면봉 3D" draggable="false">
          <span class="ho-swab-l">${pst.sq ? '연고 묻음' : '면봉'}</span>
        </button>
      </div>`;
  },
  oiSqueeze() {
    const pst = this.pst(); if (!pst || pst.done || pst.sq) return;
    pst.sq = true; this.sndPop();
    this.say('ok', '면봉에 연고가 톡 짜졌어요! 이제 상처에 쓱쓱 발라요.');
    this.upd();
  },
  oiRub() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.rub) return;
    if (!pst.sq) { if (window.Snd) Snd.err(); this.say('hint', '먼저 튜브를 눌러 면봉에 연고를 짜요.', true); return; }
    pst.rub = true; this.sndSwish();
    this.say('ok', '쓱쓱 — 상처에 얇게 펴 발랐어요!');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '연고를 상처에 얇게 발랐어요!'), 1000);
  },

  /* ============================================================
     5) PATCH — 파스: 보호 필름 벗기기 → 무릎에 챱
     ============================================================ */
  html_patch(ph, pst) {
    const guide = !pst.peel ? '① 파스의 보호 필름을 눌러 벗겨요'
      : !pst.stick ? '② 아픈 무릎을 눌러 챱! 붙여요'
        : '챱! 파스를 잘 붙였어요';
    return `${this.head('🩹', ph.title || '파스 — 필름을 벗겨 무릎에 챱!', '파스는 아픈 곳에 붙이는 약이에요')}
      <div class="hs-guide">${guide}</div>
      <div class="hs-stage hpa-stage">
        <button class="hpa-knee hpa-pic ${pst.stick ? 'stuck' : ''}" onclick="HANDS.ptStick()" aria-label="아픈 무릎에 붙이기">
          <img class="hpa-knee-img" src="img/3d/${pst.stick ? 'knee-patched' : 'knee-sore'}.webp" alt="무릎 3D" draggable="false">
          <span class="hpa-knee-l">${pst.stick ? '파스 붙임 ✓' : '아픈 무릎'}</span>
        </button>
        ${!pst.stick ? `<div class="hpa-patchwrap">
          <div class="hpa-patch hpa-patch3d"><img class="hpa-patch-img" src="img/3d/${pst.peel ? 'patch-adhesive' : 'patch'}.webp" alt="파스 3D" draggable="false"></div>
          ${!pst.peel
            ? `<button class="hpa-film hpa-film3d" onclick="HANDS.ptPeel()" aria-label="보호 필름 벗기기">보호 필름<small>눌러서 벗기기</small></button>`
            : `<span class="hpa-ready">접착면! 이제 무릎에 붙여요</span>`}
        </div>` : ''}
      </div>`;
  },
  ptPeel() {
    const pst = this.pst(); if (!pst || pst.done || pst.peel) return;
    pst.peel = true; this.sndRip();
    this.say('ok', '보호 필름을 벗겼어요! 이제 아픈 무릎을 눌러 챱! 붙여요.');
    this.upd();
  },
  ptStick() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.stick) return;
    if (!pst.peel) { if (window.Snd) Snd.err(); this.say('hint', '먼저 보호 필름을 벗겨요.', true); return; }
    pst.stick = true; this.sndSlap();
    this.say('ok', '챱! 아픈 무릎에 파스를 붙였어요.');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '파스를 아픈 무릎에 붙였어요!'), 1000);
  },

  /* ============================================================
     6) ENV — 내 이름 약봉투 (pick / wrong / check)
     ============================================================ */
  html_env(ph, pst) {
    if (ph.mode === 'pick' && pst.stage === 'list') return this.envList(ph, pst);
    if (ph.mode === 'pick') return this.envPickView(ph, pst);
    if (ph.mode === 'wrong') return this.envWrongView(ph, pst);
    return this.envCheckView(ph, pst);
  },
  envHot(ph, onName, label, hotLabel) {
    const r = ph.nameRect || [2.5, 9.0, 15, 5.8];
    return `<button class="he-hot one ${onName ? 'on' : ''}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" onclick="HANDS.envName()">${onName ? '✓ ' + this.esc(label) : this.esc(hotLabel || '👆 이름 칸')}</button>`;
  },
  envList(ph, pst) {
    return `${this.head('💌', ph.title || '내 이름 약봉투 찾기', '봉투를 눌러 이름을 확인해요')}
      <div class="hs-guide">봉투 두 개 중 내 이름(민준)이 적힌 봉투를 눌러요.</div>
      <div class="he-envs">
        ${ph.bags.map(b => `<button class="he-envbtn" onclick="HANDS.envPick('${b.id}')">
            <img src="${b.img}" alt="${this.esc(b.name)} 님 약봉투">
            <span>🔍 눌러서 이름 보기</span>
          </button>`).join('')}
      </div>`;
  },
  envPickView(ph, pst) {
    const bag = ph.bags.find(b => b.id === ph.target);
    const r = ph.nameRect || [2.5, 9.0, 15, 5.8];
    const d1 = pst.dose[0], d2 = pst.dose[1];
    let guide;
    if (!pst.nameHi) guide = '① 봉투의 이름 칸을 눌러 형광펜으로 표시해요';
    else if (!(d1 && d2)) guide = '② 오늘(12.30 수) 먹을 칸을 눌러 체크해요';
    else guide = '③ 약봉투를 가방에 쏙 넣어요!';
    return `${this.head('💌', ph.title || '내 이름 약봉투 찾기', '이름 확인 → 오늘 먹을 칸 체크 → 가방에 쏙')}
      <div class="hs-guide">${guide}</div>
      <div class="he-zoom">
        <img src="${bag.img}" alt="${this.esc(bag.name)} 님 약봉투">
        ${this.envHot(ph, pst.nameHi, bag.name + ' 님', '👆 이름 칸 누르기')}
        ${pst.nameHi ? `<span class="he-hl" style="left:${r[0] - 0.4}%;top:${r[1] - 0.2}%;width:${r[2] + 1}%;height:${r[3] + 0.6}%"></span>` : ''}
      </div>
      <div class="he-dose ${pst.nameHi ? '' : 'lock'}">
        <b>오늘(12.30 수) 먹을 칸</b>
        <button class="he-dbox ${d1 ? 'on' : ''}" onclick="HANDS.envDose(0)"><i>${d1 ? '✓' : ''}</i>아침 식후 30분</button>
        <button class="he-dbox ${d2 ? 'on' : ''}" onclick="HANDS.envDose(1)"><i>${d2 ? '✓' : ''}</i>저녁 식후 30분</button>
      </div>
      ${this.envBagRow(pst, pst.nameHi && d1 && d2)}`;
  },
  envBagRow(pst, ready) {
    return `<div class="he-bagrow">
      <span class="he-sheet ${pst.bag ? 'gone' : ''}">💌 약봉투</span>
      <button class="he-bag ${ready ? 'ready' : ''} ${pst.bag ? 'on' : ''}" onclick="HANDS.envBag()">🎒 <span>${pst.bag ? '쏙! 챙겼어요' : '가방에 쏙!'}</span></button>
    </div>`;
  },
  envWrongView(ph, pst) {
    const bag = pst.told ? ph.fixed : ph.bag;
    const r = ph.nameRect || [2.5, 9.0, 15, 5.8];
    const hi = pst.told ? pst.nameHi2 : pst.nameHi;
    let guide;
    if (!pst.nameHi) guide = '① 받은 봉투의 이름 칸을 눌러 확인해요';
    else if (!pst.told) guide = '② 내 이름이 아니에요! 약사님께 바로 말해요';
    else if (!pst.nameHi2) guide = '③ 새 약봉투의 이름 칸을 눌러 확인해요';
    else guide = '④ 약봉투를 가방에 쏙 넣어요!';
    return `${this.head('💌', ph.title || '남의 이름 약봉투를 받았다면', '이름이 다르면 먹지 말고 약사님께 바로 말해요')}
      <div class="hs-guide">${guide}</div>
      <div class="he-zoom ${pst.told ? 'swap' : ''}">
        <img src="${bag.img}" alt="${this.esc(bag.name)} 님 약봉투">
        <button class="he-hot one ${hi ? (pst.told ? 'on' : 'bad') : ''}" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%" onclick="HANDS.envName()">${hi ? (pst.told ? '✓ ' + this.esc(bag.name) + ' 님' : '✗ ' + this.esc(bag.name) + ' 님') : '👆 이름 칸 누르기'}</button>
        ${hi ? `<span class="he-hl" style="left:${r[0] - 0.4}%;top:${r[1] - 0.2}%;width:${r[2] + 1}%;height:${r[3] + 0.6}%"></span>` : ''}
      </div>
      ${pst.nameHi && !pst.told ? `<button class="he-tell" onclick="HANDS.envTell()">📣 약사님께 “제 이름이 아니에요”라고 말해요</button>` : ''}
      ${pst.told ? `<div class="he-sayrow"><img src="img/p-pharm.jpg" alt="약사님"><div class="he-bubble"><b>약사님</b><span>${this.esc(ph.toldMsg || '')}</span></div></div>` : ''}
      ${pst.nameHi2 ? this.envBagRow(pst, true) : ''}`;
  },
  envCheckView(ph, pst) {
    const bag = (ph.bags && ph.bags[0]) || { img: 'img/env-minjun.png', name: '민준' };
    const fields = ph.fields || [];
    const n = fields.filter(f => pst.fields[f.id]).length;
    const guide = n < fields.length ? `약봉투에서 꼭 확인할 ${fields.length}곳을 하나씩 눌러요 (${n}/${fields.length})` : '모두 확인했어요! 약봉투를 가방에 쏙 넣어요.';
    return `${this.head('💌', ph.title || '약 받을 때 꼭 확인하는 4가지', '이름 · 하루 횟수 · 언제 · 며칠분')}
      <div class="hs-guide">${guide}</div>
      <div class="he-zoom">
        <img src="${bag.img}" alt="민준 님 약봉투">
        ${fields.map(f => {
          const on = !!pst.fields[f.id];
          return `<button class="he-hot ${on ? 'on' : ''}" style="left:${f.rect[0]}%;top:${f.rect[1]}%;width:${f.rect[2]}%;height:${f.rect[3]}%" onclick="HANDS.envField('${f.id}')">${this.esc(f.hot || f.label)}</button>`;
        }).join('')}
        ${fields.map(f => pst.fields[f.id] ? `<span class="he-hl" style="left:${f.rect[0] - 0.3}%;top:${f.rect[1] - 0.2}%;width:${f.rect[2] + 0.6}%;height:${f.rect[3] + 0.4}%"></span>` : '').join('')}
      </div>
      <div class="he-fgrid">
        ${fields.map(f => {
          const on = !!pst.fields[f.id];
          return `<button class="he-fbtn ${on ? 'on' : ''}" onclick="HANDS.envField('${f.id}')"><i>${on ? '✓' : '👆'}</i><span>${this.esc(f.label)}</span><small>${on ? this.esc(f.ok || '확인!') : '눌러서 확인'}</small></button>`;
        }).join('')}
      </div>
      ${n >= fields.length ? this.envBagRow(pst, true) : ''}`;
  },
  envPick(id) {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.stage !== 'list') return;
    const b = (ph.bags || []).find(x => x.id === id); if (!b) return;
    if (id !== ph.target) { if (window.Snd) Snd.err(); this.say('err', '‘' + b.name + '’ 님 약봉투예요. 내 이름(민준)이 적힌 봉투를 찾아요.', true); return; }
    if (window.Snd) Snd.ok();
    pst.stage = 'zoom'; pst.pick = id;
    this.say('ok', '내 이름이 적힌 봉투예요! 이름 칸을 눌러 형광펜으로 표시해요.');
    this.upd();
  },
  envName() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    if (ph.mode === 'wrong') {
      if (!pst.told) {
        if (pst.nameHi) return;
        pst.nameHi = true;
        if (window.Snd) Snd.err();
        this.say('err', '어? ‘서하’ 님이에요. 내 이름이 아니에요! 약사님께 바로 말해요.');
        this.upd(); return;
      }
      if (pst.nameHi2) return;
      pst.nameHi2 = true; this.sndTap();
      this.say('ok', '이제 ‘민준’ 님 — 내 이름이 맞아요! 가방에 쏙 넣어요.');
      this.upd(); return;
    }
    if (pst.nameHi) return;
    pst.nameHi = true; this.sndTap();
    this.say('ok', '민준 님 — 내 이름이 맞아요! 이제 오늘 먹을 칸을 체크해요.');
    this.upd();
  },
  envDose(i) {
    const pst = this.pst(); if (!pst || pst.done) return;
    if (!pst.nameHi) { if (window.Snd) Snd.err(); this.say('hint', '먼저 봉투의 이름 칸을 확인해요.', true); return; }
    if (pst.dose[i]) return;
    pst.dose[i] = true; this.sndTap();
    if (pst.dose[0] && pst.dose[1]) this.say('ok', '오늘 먹을 칸도 체크했어요! 이제 가방에 쏙 넣어요.');
    else this.say('ok', (i === 0 ? '아침' : '저녁') + ' 칸 체크! 나머지 칸도 체크해요.');
    this.upd();
  },
  envTell() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.told) return;
    pst.told = true; this.sndPop();
    this.say('ok', '약사님께 “제 이름이 아니에요”라고 말했어요! 새 약봉투를 받았어요.');
    this.upd();
  },
  envField(id) {
    const pst = this.pst(); if (!pst || pst.done || pst.fields[id]) return;
    pst.fields[id] = true; this.sndTap();
    const f = (this.ph().fields || []).find(x => x.id === id);
    const n = (this.ph().fields || []).filter(x => pst.fields[x.id]).length;
    if (n >= (this.ph().fields || []).length) this.say('ok', '4가지를 모두 확인했어요! 이제 가방에 쏙 넣어요.');
    else this.say('ok', (f ? (f.ok || f.label) : '확인!'));
    this.upd();
  },
  envBag() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done || pst.bag) return;
    if (ph.mode === 'pick' && !(pst.nameHi && pst.dose[0] && pst.dose[1])) { if (window.Snd) Snd.err(); this.say('hint', '이름 확인과 오늘 먹을 칸 체크를 먼저 해요.', true); return; }
    if (ph.mode === 'wrong' && !pst.nameHi2) { if (window.Snd) Snd.err(); this.say('hint', '새 봉투의 이름 칸을 먼저 확인해요.', true); return; }
    if (ph.mode === 'check' && !(ph.fields || []).every(f => pst.fields[f.id])) { if (window.Snd) Snd.err(); this.say('hint', '확인할 곳을 모두 눌러 확인해요.', true); return; }
    pst.bag = true; this.sndPop();
    this.say('ok', '가방에 쏙! 약봉투를 잘 챙겼어요.');
    this.upd();
    this.later(() => this.phaseDone(ph.doneMsg || '약봉투를 챙겼어요!'), 800);
  },

  /* ============================================================
     7) ALARM — 하루 타임라인 · 알람 시간 맞추기 · 스위치 ON
     ============================================================ */
  fmtT(m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  clockSvg(m) {
    const hdeg = ((m % 720) / 720) * 360;
    const mdeg = ((m % 60) / 60) * 360;
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180;
      const r1 = i % 3 === 0 ? 37 : 40.5, r2 = 45;
      ticks += `<line x1="${(50 + Math.sin(a) * r1).toFixed(1)}" y1="${(50 - Math.cos(a) * r1).toFixed(1)}" x2="${(50 + Math.sin(a) * r2).toFixed(1)}" y2="${(50 - Math.cos(a) * r2).toFixed(1)}" stroke="#0E7490" stroke-width="${i % 3 === 0 ? 2.4 : 1.4}" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 100 100" class="ha-clksvg" role="img" aria-label="${this.fmtT(m)}">
      <circle cx="50" cy="50" r="47" fill="#fff" stroke="#0E7490" stroke-width="4"/>
      ${ticks}
      <line x1="50" y1="50" x2="50" y2="30" stroke="#191F28" stroke-width="5" stroke-linecap="round" transform="rotate(${hdeg} 50 50)"/>
      <line x1="50" y1="50" x2="50" y2="20" stroke="#0891B2" stroke-width="3.6" stroke-linecap="round" transform="rotate(${mdeg} 50 50)"/>
      <circle cx="50" cy="50" r="4.5" fill="#0E7490"/>
    </svg>`;
  },
  html_alarm(ph, pst) {
    const tl = ph.timeline || [];
    const allOn = (ph.alarms || []).every(a => pst.al[a.id].on);
    const anyReady = (ph.alarms || []).some(a => pst.al[a.id].t === a.target && !pst.al[a.id].on);
    const guide = allOn ? '알람 완료! 제시간에 약 먹을 준비가 됐어요.'
      : anyReady ? '시간이 맞았어요! 알람 스위치를 눌러 켜요.'
        : (ph.hint || '− 30분 / + 30분으로 시간을 맞추고 알람 스위치를 켜요.');
    return `${this.head('⏰', ph.title || '복용 시간 알람', '하루 타임라인을 보고 알람을 맞춰요')}
      <div class="hs-guide">${guide}</div>
      <div class="ha-tl">${tl.map(x => `<span class="ha-tl-i"><i>${x.ic}</i><b>${x.t}</b><small>${this.esc(x.label)}</small></span>`).join('')}</div>
      ${(ph.alarms || []).map(a => {
        const s = pst.al[a.id];
        const ok = s.t === a.target;
        return `<div class="ha-card ${s.on ? 'on' : ''} ${ok ? 'ok' : ''}">
          <div class="ha-clk">${this.clockSvg(s.t)}</div>
          <div class="ha-mid">
            <b class="ha-lab">${this.esc(a.label)}</b>
            <span class="ha-hint">${this.esc(a.hint || '')}</span>
            <div class="ha-set">
              <button class="ha-adj" onclick="HANDS.alAdj('${a.id}',-30)" aria-label="30분 앞당기기">− 30분</button>
              <span class="ha-time ${ok ? 'ok' : ''}">${this.fmtT(s.t)}</span>
              <button class="ha-adj" onclick="HANDS.alAdj('${a.id}',30)" aria-label="30분 늦추기">+ 30분</button>
            </div>
          </div>
          <button class="ha-sw ${s.on ? 'on' : ''}" role="switch" aria-checked="${s.on ? 'true' : 'false'}" aria-label="${this.esc(a.label)} 알람 스위치" onclick="HANDS.alSw('${a.id}')"><i></i><span>${s.on ? 'ON' : 'OFF'}</span></button>
        </div>`;
      }).join('')}`;
  },
  alAdj(id, d) {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    const a = (ph.alarms || []).find(x => x.id === id), s = pst.al[id]; if (!a || !s) return;
    if (s.on) { if (window.Snd) Snd.err(); this.say('hint', '알람을 먼저 끄고 시간을 바꿔요.', true); return; }
    s.t = Math.max(360, Math.min(1410, s.t + d));
    this.sndTap(); this._msg = null; this.upd();
  },
  alSw(id) {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    const a = (ph.alarms || []).find(x => x.id === id), s = pst.al[id]; if (!a || !s) return;
    if (s.on) { s.on = false; this.sndTap(); this._msg = null; this.upd(); return; }
    if (s.t !== a.target) {
      if (window.Snd) Snd.err();
      this.say('err', this.fmtT(s.t) + '예요 — ' + (a.hint || '약봉투에 적힌 시간에 맞춰요.'), true);
      return;
    }
    s.on = true; if (window.Snd) Snd.alarm();
    this.say('ok', a.label + ' 알람을 켰어요!');
    if ((ph.alarms || []).every(x => pst.al[x.id].on)) {
      this.upd();
      this.later(() => this.phaseDone(ph.doneMsg || '알람을 맞췄어요!'), 900);
    } else this.upd();
  },

  /* ============================================================
     8) BIN — 폐의약품 수거함   9) STORE — 약 보관
     ============================================================ */
  html_bin(ph, pst) { return this.itemsView(ph, pst, 'bin'); },
  html_store(ph, pst) { return this.itemsView(ph, pst, 'store'); },
  itemsView(ph, pst, kind) {
    const sel = pst.sel ? (ph.items || []).find(i => i.id === pst.sel) : null;
    const guide = pst.done ? '잘했어요!'
      : sel ? '‘' + sel.t + '’ — 어디에 넣을까요? 알맞은 곳을 눌러요.'
        : (kind === 'bin' ? '① 버릴 약을 먼저 눌러 고르세요.' : '① 약을 먼저 눌러 고르세요.');
    const items = (ph.items || []).map(it => {
      const done = !!pst.placed[it.id];
      return `<button class="hb-item ${pst.sel === it.id ? 'sel' : ''} ${done ? 'done' : ''}" onclick="HANDS.dsel('${it.id}')" ${done ? 'disabled' : ''}>
          <em>${it.ic}</em><span>${this.esc(it.t)}</span>${done ? '<b>✓</b>' : ''}
        </button>`;
    }).join('');
    const bins = (ph.bins || []).map(b => {
      const got = (ph.items || []).filter(it => pst.placed[it.id] === b.id);
      const open = !!pst.open[b.id];
      const hood = (kind === 'bin' && b.id === 'bin') || (kind === 'store' && b.id === 'fridge');
      const lid = kind === 'store' && b.id === 'drawer';
      return `<button class="hb-bin hb-b-${kind} hb-id-${b.id} ${open ? 'open' : ''} ${got.length ? 'has' : ''}" onclick="HANDS.dbin('${b.id}')" aria-label="${this.esc(b.t)}">
          ${hood ? '<span class="hb-hood"></span>' : ''}
          ${lid ? '<span class="hb-lid-d"></span>' : ''}
          <span class="hb-ic">${b.ic}</span>
          <b class="hb-t">${this.esc(b.t)}</b>
          <span class="hb-in">${got.length ? got.map(g => `<i>${g.ic} 쏙!</i>`).join('') : (hood || lid ? (open ? '열려 있어요' : '눌러서 열기') : '여기를 눌러요')}</span>
        </button>`;
    }).join('');
    const cols = Math.min((ph.bins || []).length, kind === 'bin' ? 3 : 2);
    /* [현실감 업] 1인칭 현장 장면 — 약국 카운터 폐의약품 수거함 / 집 냉장고·서랍 */
    const scene = kind === 'bin'
      ? `<div class="hb-scene"><img src="img/step2-pharmacy-bin.jpg" alt="약국 카운터 위 초록색 폐의약품 수거함과 약사" decoding="async"><span>💊 약국 카운터 — 폐의약품 수거함</span></div>`
      : `<div class="hb-scene"><img src="img/step2-med-storage.jpg" alt="집 주방 — 문이 열린 냉장고와 열린 서랍" decoding="async"><span>🧊 집 — 약을 보관하는 곳</span></div>`;
    return `${this.head(kind === 'bin' ? '🗑️' : '🧊', ph.title || (kind === 'bin' ? '남은 약 버리기' : '약 보관하는 곳'), kind === 'bin' ? '약국 폐의약품 수거함에 넣어요' : '약봉투에 적힌 보관법대로')}
      ${scene}
      <div class="hs-guide">${this.esc(guide)}</div>
      <div class="hb-items">${items}</div>
      <div class="hb-bins" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${bins}</div>`;
  },
  dsel(id) {
    const pst = this.pst(); if (!pst || pst.done || pst.placed[id]) return;
    pst.sel = (pst.sel === id) ? null : id;
    this.sndTap(); this._msg = null; this.upd();
  },
  dbin(bid) {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    const bin = (ph.bins || []).find(b => b.id === bid); if (!bin) return;
    const hood = (ph.scene === 'bin' && bid === 'bin') || (ph.scene === 'store' && (bid === 'fridge' || bid === 'drawer'));
    if (!pst.sel) {
      if (hood) { pst.open[bid] = !pst.open[bid]; this.sndTap(); this._msg = null; this.upd(); }
      else { this.say('hint', '먼저 약을 눌러 고르세요.'); }
      return;
    }
    const it = (ph.items || []).find(i => i.id === pst.sel); if (!it || pst.placed[it.id]) return;
    if (it.go !== bid) {
      if (window.Snd) Snd.err();
      const w = (it.wrong && it.wrong[bid]) || '그곳이 아니에요. 다시 생각해 봐요.';
      this.say('err', w, true);
      return;
    }
    pst.placed[it.id] = bid; pst.sel = null; pst.open[bid] = true;
    if (window.Snd) Snd.ok();
    this.say('ok', it.okMsg || '알맞은 곳에 넣었어요!');
    if ((ph.items || []).every(x => pst.placed[x.id])) {
      this.upd();
      this.later(() => this.phaseDone(ph.doneMsg || '완료!'), 800);
    } else this.upd();
  },

  /* ============================================================
     10) EGEN — 응급의료포털 E-Gen 공공심야약국
     ============================================================ */
  html_egen(ph, pst) {
    if (pst.screen === 'home') {
      return `${this.head('🌙', ph.title || '밤 11시, 먹던 약이 떨어졌어요', '약사님께 확인받고 싶어요')}
        <div class="hs-guide">밤 11시예요. 먹던 약이 떨어졌어요. 어디로 가야 할까요? 눌러서 찾아가요.</div>
        <div class="eg-apps">
          <button class="eg-app eg-cvs" onclick="HANDS.egPick('cvs')"><i>🏪</i><b>편의점</b><small>안전상비의약품</small></button>
          <button class="eg-app eg-egen" onclick="HANDS.egPick('egen')"><i>🌙</i><b>응급의료포털 E-Gen</b><small>공공심야약국 찾기</small></button>
          <button class="eg-app eg-ems" onclick="HANDS.egPick('119')"><i>🚑</i><b>119</b><small>위급할 때</small></button>
        </div>`;
    }
    if (pst.screen === 'egen') {
      return `${this.head('🌙', '응급의료포털 E-Gen', '공공심야약국 찾기')}
        <div class="hs-guide">${pst.found ? '지금 문을 연 약국을 눌러요 — 밤 11시!' : '① “공공심야약국 찾기”를 눌러요.'}</div>
        <div class="eg-shot">
          <img src="img/prop-night.png" alt="응급의료포털 E-Gen 화면">
          ${!pst.found
            ? `<button class="eg-hot pulse" style="left:4.5%;top:17.0%;width:91%;height:11.9%" onclick="HANDS.egFind()">👆 공공심야약국 찾기</button>`
            : `<span class="eg-hot on" style="left:4.5%;top:17.0%;width:91%;height:11.9%">✓ 공공심야약국 찾기</span>
               <button class="eg-hot pulse" style="left:4.5%;top:31.2%;width:91%;height:15.3%" onclick="HANDS.egShop('yeonseup')">👆 연습약국 · 영업 중 (24:00까지)</button>
               <button class="eg-hot" style="left:4.5%;top:48.2%;width:91%;height:13.0%" onclick="HANDS.egShop('simin')">시민약국 · 23:00까지</button>
               <button class="eg-hot" style="left:4.5%;top:62.1%;width:91%;height:10.9%" onclick="HANDS.egShop('other')">다른 약국들 · 19:00에 닫음</button>`}
        </div>
        <button class="eg-back" onclick="HANDS.egGo('home')">← 처음으로</button>`;
    }
    if (pst.screen === 'detail') {
      return `${this.head('🌙', '연습약국 · 공공심야약국', '24:00까지 · 우리 동네')}
        <div class="hs-guide">약국을 찾았어요! 지도와 전화를 확인해요.</div>
        <div class="eg-card">
          <div class="eg-card-h"><b>연습약국</b><span class="eg-open">영업 중</span></div>
          <p>우리 동네 · 24:00까지 · 공공심야약국</p>
          <small>“약사님께 먹던 약을 확인받아요”</small>
          <div class="eg-acts">
            <button class="eg-act ${pst.mapSeen ? 'done' : ''}" onclick="HANDS.egMap()">🗺️ 지도 보기</button>
            <button class="eg-act ${pst.called ? 'done' : ''}" onclick="HANDS.egCall()">📞 전화하기</button>
          </div>
        </div>
        <button class="eg-back" onclick="HANDS.egGo('egen')">← 약국 목록</button>`;
    }
    if (pst.screen === 'map') {
      return `${this.head('🗺️', '연습약국 — 지도', '우리 동네')}
        <div class="eg-map">
          <svg viewBox="0 0 300 170" role="img" aria-label="연습약국 위치 지도">
            <rect width="300" height="170" fill="#E8F4F8"/>
            <rect x="0" y="70" width="300" height="16" fill="#fff"/>
            <rect x="130" y="0" width="16" height="170" fill="#fff"/>
            <rect x="20" y="20" width="50" height="34" rx="6" fill="#CFE7EE"/>
            <rect x="200" y="20" width="70" height="34" rx="6" fill="#CFE7EE"/>
            <rect x="20" y="110" width="50" height="40" rx="6" fill="#CFE7EE"/>
            <rect x="200" y="110" width="70" height="40" rx="6" fill="#CFE7EE"/>
            <circle cx="180" cy="62" r="12" fill="#F04452"/>
            <circle cx="180" cy="62" r="5" fill="#fff"/>
          </svg>
          <div class="eg-maplabel">📍 연습약국 · 우리 동네 · 도보 5분</div>
        </div>
        <button class="hs-next" onclick="HANDS.egFromMap()">위치 확인! 약국으로 돌아가기 →</button>`;
    }
    /* call */
    return `${this.head('📞', '연습약국에 전화했어요', '약사님과 통화')}
      <div class="eg-call">
        <img src="img/p-pharm.jpg" alt="약사님">
        <div class="eg-bub">
          <div class="tk-b pharm"><b>약사님</b> “네, 연습약국입니다. 무슨 일로 오셨어요?”</div>
          <div class="tk-b me">“밤 11시인데 먹던 약이 다 떨어졌어요. 지금 가도 될까요?”</div>
          <div class="tk-b pharm"><b>약사님</b> “네, 지금 문을 열었어요. 약봉투를 보여 주시면 확인해 드릴게요. 천천히 오세요.”</div>
        </div>
      </div>
      <button class="hs-next" onclick="HANDS.egFromCall()">통화 끝내기 →</button>`;
  },
  egPick(id) {
    const pst = this.pst(); if (!pst || pst.done) return;
    if (id === 'cvs') { if (window.Snd) Snd.err(); this.say('err', '편의점에는 안전상비의약품만 있어요. 먹던 약은 공공심야약국에서 약사님께 확인해요!', true); return; }
    if (id === '119') { if (window.Snd) Snd.err(); this.say('err', '숨이 차거나 위급할 때는 119예요. 지금은 공공심야약국에서 약사님께 확인해요.', true); return; }
    if (window.Snd) Snd.click();
    pst.screen = 'egen'; this._msg = null; this.upd();
  },
  egFind() {
    const pst = this.pst(); if (!pst || pst.done || pst.found) return;
    pst.found = true; this.sndTap();
    this.say('ok', '지금 문을 연 약국을 찾았어요! 약국 이름을 눌러요.');
    this.upd();
  },
  egShop(id) {
    const pst = this.pst(); if (!pst || pst.done) return;
    if (id === 'simin') { if (window.Snd) Snd.err(); this.say('err', '시민약국은 23:00까지 — 지금은 문을 닫았어요. 24:00까지 영업 중인 연습약국으로 가요.', true); return; }
    if (id === 'other') { if (window.Snd) Snd.err(); this.say('err', '보통 약국은 오늘 19:00에 문을 닫았어요. 공공심야약국을 찾아야 해요.', true); return; }
    if (window.Snd) Snd.ok();
    pst.screen = 'detail'; this._msg = null; this.upd();
  },
  egGo(scr) { const pst = this.pst(); if (!pst || pst.done) return; if (window.Snd) Snd.click(); pst.screen = scr; this._msg = null; this.upd(); },
  egMap() { const pst = this.pst(); if (!pst || pst.done) return; pst.mapSeen = true; pst.screen = 'map'; this.sndTap(); this._msg = null; this.upd(); },
  egFromMap() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    pst.screen = 'detail'; if (window.Snd) Snd.click();
    if (pst.mapSeen && pst.called) { this.upd(); this.later(() => this.phaseDone(ph.doneMsg || '완료!'), 600); return; }
    this.say('ok', '위치를 확인했어요! 이제 “📞 전화하기”를 눌러요.');
    this.upd();
  },
  egCall() { const pst = this.pst(); if (!pst || pst.done) return; pst.screen = 'call'; this.sndTap(); this._msg = null; this.upd(); },
  egFromCall() {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    pst.called = true; pst.screen = 'detail'; if (window.Snd) Snd.ok();
    if (pst.mapSeen) { this.say('ok', '전화로 약국에 연결됐어요! 지도도 확인했어요.'); this.upd(); this.later(() => this.phaseDone(ph.doneMsg || '완료!'), 600); return; }
    this.say('ok', '전화로 약국에 연결됐어요! 이제 “🗺️ 지도 보기”도 확인해요.');
    this.upd();
  },

  /* ============================================================
     11) TALK — 약사님께 다시 여쭤보기 (말·글·AAC)
     ============================================================ */
  html_talk(ph, pst) {
    const step = (ph.steps || [])[pst.step];
    const ask = step && !pst.lock ? step : null;
    const log = pst.log.map((b, i) => {
      const fresh = i >= pst.animFrom;
      const delay = fresh ? ((i - pst.animFrom) * 0.55 + 0.05).toFixed(2) + 's' : '';
      const cls = b.who === 'me' ? 'me' : 'pharm';
      return `<div class="tk-b ${cls} ${fresh ? 'anim' : ''}" ${fresh ? `style="animation-delay:${delay}"` : ''}>${b.who !== 'me' ? '<b>약사님</b> ' : ''}${this.esc(b.t)}</div>`;
    }).join('');
    return `${this.head('🗣️', ph.title || '약사님께 다시 여쭐까요?', ph.sub || '')}
      <div class="hs-guide">${pst.lock ? '약사님이 천천히 말씀하시는 중…' : this.esc(step ? step.prompt : '잘했어요!')}</div>
      <div class="tk-log" id="tkLog">
        <div class="tk-who-row"><img src="img/p-pharm.jpg" alt="약사님"><b>약사님</b></div>
        ${log}
      </div>
      ${ask ? `<div class="tk-choices">${ask.choices.map((c, i) => `<button class="tk-c ${c.ok ? '' : 'no'}" onclick="HANDS.talkPick(${i})">${this.esc(c.t)}</button>`).join('')}</div>` : ''}`;
  },
  talkPick(i) {
    const ph = this.ph(), pst = this.pst(); if (!pst || pst.done) return;
    const step = (ph.steps || [])[pst.step]; if (!step) return;
    const c = step.choices[i]; if (!c) return;
    if (!c.ok) { if (window.Snd) Snd.err(); this.say('err', c.fb || '다시 생각해 봐요.', true); return; }
    if (pst.lock) return;
    if (window.Snd) Snd.ok();
    this._msg = null;
    pst.animFrom = pst.log.length;
    pst.log.push({ who: 'me', t: c.me || c.t });
    (c.reply || []).forEach(r => pst.log.push({ who: r.who || 'pharm', t: r.t }));
    pst.step++;
    pst.lock = true;
    this.upd();
    const n = (c.reply || []).length;
    this.later(() => {
      const H = this.H; if (!H) return; const p = this.pst(); if (!p) return;
      p.lock = false; p.animFrom = 99999;
      this.upd();
      if (p.step >= (this.ph().steps || []).length) {
        this.later(() => this.phaseDone(this.ph().doneMsg || '해냈어요!'), 500);
      }
    }, 600 + n * 550 + 500);
  },
};
