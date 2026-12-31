/* ============================================================
   SIMULATION CORE — 실전 장보기 HUD · 1인칭 월드 · 계산기 독 · PAY(계산대)
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null, dockDown: false, _dlgBtns: [], _flashT: null,

  enter(id) {
    this.id = id;
    this.ctrl = window.L04_SIM_CTRL[id];
    this.s = {};
    this.dockDown = false;
    this._focusBack = null;
    const tk = document.getElementById('simTalk'); if (tk) tk.innerHTML = '';
    CALC.reset();
    this.buildIntro();
  },
  stop() { this.ctrl = null; },

  /* ---------- 표지(인트로) ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${esc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L04.backSim()">‹ 목록</button>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </div>
      <div class="si-card">
        <div class="si-hero" style="background-image:url(${c.scenes.shelf ? c.scenes.shelf.img : c.world})">
          <div class="si-hero-sh"></div>
          <div class="si-hero-tx">
            <span class="si-badge">⚡ ${esc(c.badge)} · 실전 활동</span>
            <h2>${esc(c.title)}</h2>
            <div class="si-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span><span>💰 예산 ${won(c.budget)}</span></div>
          </div>
        </div>
        <div class="si-body">
          <div class="si-sec">
            <h4>어떤 상황인가요?</h4>
            <p>${esc(it.situation || '')}</p>
          </div>
          <div class="si-sec">
            <h4>해결할 미션</h4>
            <ul class="si-missions">${missions}</ul>
          </div>
        </div>
        <div class="si-foot"><button class="si-start" id="simStartBtn" onclick="SIM.start()">장보기 시작하기 →</button></div>
      </div>
    </div>`;
    window.onresize = null;
    document.documentElement.removeAttribute('data-wide');
  },
  start() {
    Snd.click();
    this.s = {};
    CALC.reset();
    this.dockDown = false;
    this._focusBack = null;
    this.ctrl.init(this.s);
    this.buildShell();
    if (window.innerWidth <= 860) this.setDock(true);
    else this.setDock(false);
    this.renderPhone();
    this.updHud(); this.updHot();
    this.layout();
    this.scene('base', true);
    setTimeout(() => { if (this.ctrl && this.ctrl.onStart && document.getElementById('simRoot')) this.ctrl.onStart(); }, 420);
  },
  setDock(down) {
    this.dockDown = down;
    const d = document.getElementById('dock');
    if (d) d.classList.toggle('down', down);
    const hd = d && d.querySelector('.dock-handle');
    if (hd) hd.textContent = down ? '🧮 계산기 열기 ▴' : '🧮 계산기 접기 ▾';
  },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="world-wrap" id="worldWrap" style="background-image:url(${c.world})">
        <div class="world tint-ok" id="world" style="background-image:url(${c.world})"><div class="world-time" id="worldTime"></div><div id="hots"></div><div class="scene-cut" id="sceneCut"></div></div>
      </div>
      <div class="sim-top">
        <button class="sbtn" onclick="L04.backSim()">‹ 목록</button>
        <span class="sbtn" style="pointer-events:none;background:rgba(15,18,26,.8)">${esc(c.badge)} · ${esc(c.short)}</span>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
        <button class="sbtn icon" onclick="SIM.restart()" aria-label="처음부터" title="처음부터">↻</button>
      </div>
      <div class="hud-mission" id="hudMission"></div>
      <div class="hud-right" id="hudRight"></div>
      <div class="dlg" id="simDlg" style="display:none"></div>
      <div class="flash" id="simFlash"></div>
      <div class="dock" id="dock">
        <button class="dock-handle" onclick="SIM.toggleDock()">🧮 계산기 접기 ▾</button>
        <div id="simPhone"></div>
        <div class="dock-note" id="dockNote">🧮 계산기로 단위가격·거스름돈을 확인해요</div>
      </div>
      <div id="simModal"></div>
      <div id="payHost"></div>
    </div>`;
    document.documentElement.removeAttribute('data-wide');
    window.onresize = () => this.layout();
  },
  layout() {
    const w = window.innerWidth, h = window.innerHeight;
    const desktop = w > 860;
    let dockw = 0;
    if (desktop) {
      const ph = h - 104;
      const pw = Math.round(ph * 9 / 19.2);
      dockw = pw + 44;
      document.documentElement.style.setProperty('--dockw', dockw + 'px');
    } else {
      document.documentElement.style.setProperty('--dockw', '0px');
    }
    const world = document.getElementById('world');
    if (world) {
      const sx = 0, sy = desktop ? 0 : 150;
      const sw = w - dockw, sh = desktop ? h : h * 0.52;
      const ar = 16 / 9;
      let ww, wh;
      if (sw / sh > ar) { wh = sh; ww = sh * ar; } else { ww = sw; wh = sw / ar; }
      world.style.width = ww + 'px'; world.style.height = wh + 'px';
      world.style.left = Math.round(sx + (sw - ww) / 2) + 'px';
      world.style.top = Math.round(sy + (sh - wh) / 2) + 'px';
    }
  },
  toggleDock() { this.setDock(!this.dockDown); Snd.tap(); },
  restart() { Snd.click(); const id = this.id; this.enter(id); },

  /* ---------- phone (계산기) ---------- */
  renderPhone() {
    const wrap = document.getElementById('simPhone');
    if (!wrap || !this.ctrl) return;
    wrap.innerHTML = phoneShell(CALC.html(), { id: 'simScreen' });
  },

  /* ---------- HUD ---------- */
  updHud() {
    const h = this.ctrl.hud(this.s);
    const m = document.getElementById('hudMission');
    if (m) {
      let first = -1;
      m.innerHTML = `<div class="hm-top">⚡ ${esc(this.ctrl.badge)} · 실전 활동</div>
        <h3>${esc(this.ctrl.title)}</h3>
        <div class="hm-loc"><span>📍 ${esc(this.ctrl.loc)}</span><span>🕒 ${esc(h.time || this.ctrl.time)}</span></div>
        <ul class="hud-goals">${h.goals.map((g, i) => {
          if (!g.done && first < 0) first = i;
          return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${esc(g.t)}</span></li>`;
        }).join('')}</ul>`;
    }
    const r = document.getElementById('hudRight');
    if (r) {
      const vit = (cls, label, v) => `<div class="vit-row ${v < 40 ? 'low' : ''}"><span class="vl">${label}</span><span class="vbar ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span><span class="vn">${Math.round(v)}</span></div>`;
      let budgetHtml = '';
      if (h.budget) {
        const b = h.budget, over = b.spent > b.limit, pct = Math.min(100, Math.round(b.spent / b.limit * 100));
        budgetHtml = `<div class="hud-box budget-box">
          <div class="hb-top"><span>💰 예산 ${won(b.limit)}</span><b class="${over ? 'over' : ''}">${over ? '초과 −' + won(b.spent - b.limit) : '남은 돈 ' + won(b.limit - b.spent)}</b></div>
          <div class="hb-bar ${over ? 'over' : ''}"><i style="width:${pct}%"></i></div>
          <div class="hb-sub">담은 금액 <b>${won(b.spent)}</b></div>
        </div>`;
      }
      const slots = [];
      for (let i = 0; i < 6; i++) {
        const it = h.bag[i];
        slots.push(it ? `<button class="bag-slot has ${it.pop ? 'pop' : ''}" onclick="SIM.clue(${i})" aria-label="${esc(it.name)}">${it.icon}${it.pop ? '<em>NEW</em>' : ''}</button>` : `<span class="bag-slot">·</span>`);
      }
      r.innerHTML = `
        ${budgetHtml}
        <div class="hud-box vit">
          ${vit('safety', '💚 절약도', h.thrift)}${vit('manner', '💛 예절도', h.manner)}
        </div>
        <div class="hud-box">
          <div class="bag-t">🎒 단서 <span>${h.bag.length}/6 · 눌러서 크게 보기</span></div>
          <div class="bag-grid g3">${slots.join('')}</div>
        </div>`;
      h.bag.forEach(b => { delete b.pop; });
    }
    const w = document.getElementById('world');
    if (w) { w.classList.remove('tint-ok', 'tint-warn', 'tint-happy'); w.classList.add('tint-' + (h.tint || 'ok')); }
  },

  /* ---------- hotspots ---------- */
  updHot() {
    const el = document.getElementById('hots');
    if (!el) return;
    const sc = ((this.ctrl.scenes || {})[this.s.scene]) || {};
    let hs = this.ctrl.hots(this.s) || [];
    if (sc.hotIds) hs = hs.filter(h => sc.hotIds.indexOf(h.id) >= 0);
    hs = hs.map(h => { const p = sc.hotPos && sc.hotPos[h.id]; return p ? Object.assign({}, h, { x: p[0], y: p[1] }) : h; });
    el.innerHTML = hs.map(h => `<button class="hot ${h.x > 64 ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''} ${h.isNew ? 'new' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.ctrl.onHot('${h.id}')"><span class="ring">${h.done ? '✓' : ''}</span><span class="lab">${esc(h.label)}</span></button>`).join('');
  },

  /* ---------- dialog ---------- */
  dlg(o) {
    this._dlgBtns = o.buttons || [];
    if (window.innerWidth <= 860) this.setDock(true);
    const d = document.getElementById('simDlg');
    if (!d) return;
    d.style.display = 'flex';
    d.className = 'dlg ' + (o.cls || '');
    const face = o.img ? `<div class="face img"><img src="${o.img}" alt=""></div>` : `<div class="face">${o.face || '🙂'}</div>`;
    d.innerHTML = `${face}
      <div class="dt"><div class="who">${esc(o.who || '')}</div><div class="tx">${o.text || ''}</div>
      ${o.tip ? `<div class="ok-tip">${esc(o.tip)}</div>` : ''}
      <div class="db">${this._dlgBtns.map((b, i) => `<button class="${b.pri ? 'pri' : ''}" onclick="SIM.dlgTap(${i})">${esc(b.t)}</button>`).join('')}</div></div>`;
    if (o.sound !== false) Snd.pop();
  },
  dlgTap(i) {
    const b = this._dlgBtns[i];
    Snd.click();
    this.closeDlg();
    if (b && b.fn) b.fn();
  },
  closeDlg() { const d = document.getElementById('simDlg'); if (d) d.style.display = 'none'; this._dlgBtns = []; },

  /* ---------- scene transition ---------- */
  scene(key, silent) {
    const c = this.ctrl; if (!c || !c.scenes) return;
    const sc = c.scenes[key]; if (!sc) return;
    const s = this.s;
    if (s.scene === key && !silent) return;
    s.scene = key;
    const w = document.getElementById('world'), hots = document.getElementById('hots');
    if (!w) return;
    if (sc.img) {
      w.style.backgroundImage = `url(${sc.img})`;
      w.style.backgroundSize = '100% 100%';
      w.style.backgroundPosition = '50% 50%';
      w.style.setProperty('--sz', 1);
      if (hots) { hots.style.transform = 'none'; hots.style.transformOrigin = '50% 50%'; }
    } else {
      w.style.backgroundImage = `url(${c.world})`;
      w.style.backgroundSize = '100% 100%';
      w.style.backgroundPosition = '50% 50%';
    }
    const wt = document.getElementById('worldTime');
    if (wt) wt.className = 'world-time ' + (sc.time || '');
    this.updHot();
    if (!silent && sc.label) this.sceneCut(sc.label);
  },
  focus(key) {
    const c = this.ctrl; if (!c || !c.scenes || !c.scenes[key]) return;
    if (!this._focusBack) this._focusBack = this.s.scene || 'base';
    this.scene(key, true);
  },
  unfocus() {
    if (!this._focusBack) return;
    const b = this._focusBack; this._focusBack = null;
    this.scene(b, true);
  },
  sceneCut(label) {
    const el = document.getElementById('sceneCut'); if (!el) return;
    el.innerHTML = `<span class="sc-tx">📍 ${esc(label)}</span>`;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(this._sceneT);
    this._sceneT = setTimeout(() => { el.classList.remove('show'); }, 1750);
  },
  /* ---------- 추가 장면 컷(인서트 컷): 무대 위에 단독 컷을 잠깐 보여 주고 원래 장면으로 돌아온다 ---------- */
  cut(key, ms) {
    const c = this.ctrl; if (!c || !c.scenes) return false;
    const sc = c.scenes[key]; if (!sc || !sc.img) return false;
    const w = document.getElementById('world'); if (!w) return false;
    let el = document.getElementById('cutaway');
    if (!el) { el = document.createElement('div'); el.id = 'cutaway'; el.className = 'cutaway'; w.appendChild(el); }
    el.innerHTML = `<img class="cut-img" src="${sc.img}" alt="${esc(sc.label || '')}">` +
      (sc.label ? `<div class="cut-cap"><span>📍 ${esc(sc.label)}</span></div>` : '');
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(this._cutT); clearTimeout(this._cutOutT);
    this._cutT = setTimeout(() => {
      el.classList.remove('show');
      this._cutOutT = setTimeout(() => { const e2 = document.getElementById('cutaway'); if (e2) e2.remove(); }, 450);
    }, ms || 2200);
    return true;
  },

  flash(text, kind) {
    const f = document.getElementById('simFlash');
    if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 2300);
  },

  /* ---------- modal (clue / result / talk) ---------- */
  clue(i) {
    const h = this.ctrl.hud(this.s);
    const it = h.bag[i]; if (!it) return;
    Snd.click();
    document.getElementById('simModal').innerHTML = (window.ITEMVIEW) ? ITEMVIEW.modal(it, 'SIM.closeModal()') : '';
    if (this.ctrl.onClue) { try { this.ctrl.onClue(i); } catch (e) { /* ignore */ } }
  },
  showItem(it, tip) {
    if (!window.ITEMVIEW || !it) return;
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal(it, 'SIM.closeModal()', tip || '');
  },
  zoom(key, tip, item) {
    if (!window.ITEMVIEW) return;
    const view = typeof key === 'string' ? ITEMVIEW.MAP[key] : key;
    if (!view) return;
    const it = item || { icon: view.icon || '🔎', name: view.itemName || view.title || (typeof key === 'string' ? key : '단서'), view: view };
    if (!it.view) it.view = view;
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal(it, 'SIM.closeModal()', tip || '');
  },
  closeModal() {
    Snd.click();
    document.getElementById('simModal').innerHTML = '';
    this.unfocus();
    if (PAY && PAY.active) PAY.close();
  },

  result(o) {
    Snd.fanfare();
    let sc = null;
    try { sc = this.ctrl && this.ctrl.hud ? this.ctrl.hud(this.s) : null; } catch (e) { sc = null; }
    const rec = {
      stars: o.stars, title: o.title,
      thrift: sc && sc.thrift != null ? Math.round(sc.thrift) : null,
      manner: sc && sc.manner != null ? Math.round(sc.manner) : null,
      at: new Date().toISOString(),
    };
    const prev = L04.sim[this.id];
    const keep = prev && prev.stars > o.stars;
    const saved = keep ? prev : rec;
    L04.sim[this.id] = saved;
    lsSet('l04:sim:' + this.id, JSON.stringify(saved));
    document.getElementById('simModal').innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="stars">${'★'.repeat(o.stars)}${'☆'.repeat(3 - o.stars)}</div>
      <h2>${esc(o.heading || '실전 활동 완료!')}</h2>
      <div class="rtitle">칭호 · ${esc(o.title)}</div>
      <div class="badge-row">${(o.badges || []).map(b => `<span class="obadge">${esc(b)}</span>`).join('')}</div>
      <ul class="sum">${o.sum.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L04.backSim()">목록으로</button></div>
    </div></div>`;
  },

  /* ---------- small shared builders ---------- */
};

/* ============================================================
   TALK — 3D 포트레이트 멀티턴 대화 (상대 말 ↔ 나의 대답 선택)
   ============================================================ */
const TALK = {
  def: null, step: 0, hist: [], done: false,

  start(def) {
    this.def = def; this.step = 0; this.hist = []; this.done = false;
    this.render(); Snd.pop();
  },
  render() {
    const d = this.def; if (!d) return;
    let host = document.getElementById('simTalk');
    if (!host) { host = document.createElement('div'); host.id = 'simTalk'; document.body.appendChild(host); }
    const st = d.steps[this.step];
    let foot;
    if (this.done) {
      foot = `<div class="talk-end">${d.endNote ? `<div class="talk-endnote">${d.endNote}</div>` : ''}<button class="talk-done" id="talkDone" onclick="TALK.close()">대화 마치기 · 닫기</button></div>`;
    } else {
      foot = `<div class="talk-choices">${st.choices.map((c, i) => `<button class="talk-c" onclick="TALK.pick(${i})">${esc(c.t)}</button>`).join('')}</div>`;
    }
    const avHtml = d.img ? `<span class="talk-av img"><img src="${d.img}" alt=""></span>` : `<span class="talk-av">${d.av || '🙂'}</span>`;
    host.innerHTML = `<div class="talk-veil">
      <div class="talk-box" role="dialog" aria-label="${esc(d.who)}">
        <div class="talk-top">
          ${avHtml}
          <div class="talk-who"><b>${esc(d.who)}</b><small>${esc(d.role || '')}</small></div>
          <span class="talk-prog" id="talkProg">대화 ${this.done ? d.steps.length : Math.min(this.step + 1, d.steps.length)} / ${d.steps.length}</span>
        </div>
        <div class="talk-log" id="talkLog">
          ${this.hist.join('')}
          ${this.done ? `<div class="talk-say final">${d.closing || ''}</div>` : `<div class="talk-say">${st.say}</div>`}
        </div>
        ${foot}
      </div>
    </div>`;
    const lg = document.getElementById('talkLog'); if (lg) lg.scrollTop = lg.scrollHeight;
  },
  pick(i) {
    const d = this.def; if (!d || this.done) return;
    const st = d.steps[this.step], c = st && st.choices[i]; if (!c) return;
    if (c.bad) {
      Snd.err();
      this.hist.push(`<div class="talk-me bad">🗣 ${esc(c.t)}</div><div class="talk-say warn">${c.fb || ''}</div>`);
      this.render();
      return;
    }
    Snd.ok();
    this.hist.push(`<div class="talk-me">🗣 ${esc(c.t)}</div><div class="talk-say ok">${c.after || ''}</div>`);
    if (c.act) { try { c.act(); } catch (e) { /* ignore */ } }
    this.step += 1;
    if (this.step >= d.steps.length) this.done = true;
    this.render();
  },
  close() {
    const d = this.def;
    Snd.click();
    const host = document.getElementById('simTalk'); if (host) host.innerHTML = '';
    this.def = null; this.done = false;
    SIM.unfocus();
    if (d && d.onDone) { try { d.onDone(); } catch (e) { /* ignore */ } }
  },
};

/* ============================================================
   PAY — 계산대(셀프 계산대·카운터) 공용 결제 모달
   scan → (coupon) → pay → receipt(→ issue) → (bag) → done
   ============================================================ */
const PAY = {
  active: false, cfg: null, st: null,

  open(cfg) {
    this.active = true; this.cfg = cfg;
    this.st = { step: 'scan', scanned: {}, coupon: false, payDone: false, issueFound: false, receipt: false, bag: null, selLine: null, busy: false };
    this.render();
  },
  close() { this.active = false; this.cfg = null; document.getElementById('payHost').innerHTML = ''; },
  next(target) {
    Snd.click();
    if (target === 'coupon') this.st.step = this.cfg.coupon ? 'coupon' : 'pay';
    else if (target === 'pay') this.st.step = 'pay';
    this.render();
  },
  total() { return this.cfg.items.reduce((s, it) => s + it.price * (it.qty || 1), 0); },
  afterCoupon() { const t = this.total(); const c = this.cfg.coupon; return (this.st.coupon && c && t >= c.min) ? t - c.off : t; },

  render() {
    if (!this.active) return;
    const c = this.cfg, st = this.st;
    let body = '';
    if (st.step === 'scan') body = this.htmlScan();
    else if (st.step === 'coupon') body = this.htmlCoupon();
    else if (st.step === 'pay') body = this.htmlPay();
    else if (st.step === 'receipt') body = this.htmlReceipt();
    else if (st.step === 'bag') body = this.htmlBag();
    else if (st.step === 'done') body = this.htmlDone();
    document.getElementById('payHost').innerHTML = `<div class="pay-veil">
      <div class="pay-box" role="dialog" aria-label="${esc(c.title || '계산대')}">
        <div class="pay-top"><span class="pay-logo">🛒</span><b>${esc(c.title || '계산대')}</b><span class="pay-step">${({ scan: '① 바코드 스캔', coupon: '② 쿠폰', pay: '③ 결제', receipt: '④ 영수증', done: '⑤ 완료' })[st.step]}</span></div>
        <div class="pay-body">${body}</div>
      </div>
    </div>`;
  },

  htmlScan() {
    const st = this.st, items = this.cfg.items;
    const left = items.map((it, i) => st.scanned[i] ? null : it).filter(Boolean);
    const scanned = items.filter((it, i) => st.scanned[i]);
    const total = scanned.reduce((s, it) => s + it.price * (it.qty || 1), 0);
    const all = scanned.length === items.length;
    return `<div class="pay-scan">
        <div class="ps-items">${left.map(it => {
          const idx = items.indexOf(it);
          return `<button class="ps-item" onclick="PAY.scan(${idx})"><span>${it.icon || '📦'}</span><b>${esc(it.name)}</b><em class="barcode"></em></button>`;
        }).join('') || '<div class="ps-empty">모두 스캔했어요!</div>'}</div>
        <div class="ps-beam ${st.beep ? 'beep' : ''}">📷 <span>${st.beep ? '삑!' : '스캐너'}</span></div>
      </div>
      <div class="pay-lines">
        ${scanned.map(it => `<div class="pay-line"><span>${it.icon || '📦'} ${esc(it.name)}${it.qty ? ' ×' + it.qty : ''}</span><b>${won(it.price * (it.qty || 1))}</b></div>`).join('') || '<div class="pay-none">물건을 눌러 바코드를 스캔해요</div>'}
        <div class="pay-total"><span>합계</span><b>${won(total)}</b></div>
      </div>
      <button class="pay-btn" ${all ? '' : 'disabled'} onclick="PAY.next('coupon')">${this.cfg.coupon ? '다음 · 쿠폰 확인 →' : '결제하기 →'}</button>`;
  },
  scan(i) {
    const st = this.st;
    if (st.step !== 'scan' || st.scanned[i]) return;
    st.scanned[i] = true; st.beep = i; Snd.beep();
    this.render();
    setTimeout(() => { if (this.st) { this.st.beep = null; const b = document.querySelector('.ps-beam'); if (b) b.classList.remove('beep'); } }, 520);
  },

  htmlCoupon() {
    const c = this.cfg, st = this.st, t = this.total();
    const ok = t >= c.coupon.min;
    return `<div class="pay-coupon">
        <div class="pc-card"><span class="pc-brand">모바일 쿠폰</span><b>${esc(c.coupon.label)}</b><small>${won(c.coupon.min)} 이상 구매 시 ${won(c.coupon.off)} 할인</small>
          <div class="pc-code">|||| |||| |||| ||||</div></div>
        <div class="pay-total"><span>결제 금액</span><b>${won(st.coupon ? t - c.coupon.off : t)}</b></div>
        ${st.coupon ? `<div class="pc-ok">✓ 쿠폰을 적용했어요! ${won(c.coupon.off)} 할인</div><button class="pay-btn" onclick="PAY.next('pay')">결제하기 →</button>`
          : (ok ? `<button class="pay-btn" onclick="PAY.applyCoupon()">🧾 모바일 쿠폰 보여주고 적용하기</button><button class="pay-skip" onclick="PAY.next('pay')">쿠폰 없이 결제하기</button>`
            : `<div class="pc-no">이 쿠폰은 ${won(c.coupon.min)} 이상 구매해야 쓸 수 있어요.</div><button class="pay-btn" onclick="PAY.next('pay')">결제하기 →</button>`)}
      </div>`;
  },
  applyCoupon() { this.st.coupon = true; Snd.ping(); this.render(); },
  skipCouponWarn() { Snd.err(); SIM.flash('쿠폰을 적용하면 더 싸게 살 수 있어요!', 'warn'); },

  htmlPay() {
    const c = this.cfg, st = this.st, amt = this.afterCoupon();
    if (st.busy) return `<div class="pay-wait"><span class="spin"></span> 결제 승인 중…</div>`;
    if (c.pay === 'cash') {
      const given = c.cashGiven || amt, change = Math.max(0, given - amt);
      return `<div class="pay-cash">
        <div class="pay-total"><span>결제 금액</span><b>${won(amt)}</b></div>
        <div class="pay-line"><span>💵 낸 돈</span><b>${won(given)}</b></div>
        <div class="pay-line"><span>거스름돈</span><b>${won(change)}</b></div>
        <button class="pay-btn" onclick="PAY.doPay()">💵 현금 ${won(given)} 내기</button>
      </div>`;
    }
    return `<div class="pay-card">
      <div class="pay-total"><span>결제 금액</span><b>${won(amt)}</b></div>
      <div class="pc-reader"><span class="pc-r-slot"></span><small>카드 리더기</small></div>
      <button class="pay-btn" onclick="PAY.doPay()">💳 카드 태그하기</button>
    </div>`;
  },
  doPay() {
    const st = this.st;
    if (st.busy) return;
    st.busy = true; Snd.coin(); this.render();
    setTimeout(() => {
      if (!this.active) return;
      this.st.busy = false; Snd.ok();
      this.st.step = 'receipt'; this.render();
    }, 900);
  },

  htmlReceipt() {
    const c = this.cfg, st = this.st, amt = this.afterCoupon();
    const r = c.receipt || {};
    const lines = r.lines || c.items.map(it => ({ n: it.name + (it.qty ? ` ×${it.qty}` : ''), p: it.price * (it.qty || 1) }));
    if (st.issueFound) {
      return `<div class="pay-receipt fixed">
        <div class="pr-h">${esc(r.store || c.title || '영수증')}</div>
        <div class="pr-lines">${(r.fixedLines || lines).map(l => `<div class="pr-line"><span>${esc(l.n)}</span><b>${won(l.p * (l.q || 1))}</b></div>`).join('')}</div>
        <div class="pay-total"><span>정정 후 합계</span><b>${won(r.fixedTotal != null ? r.fixedTotal : amt)}</b></div>
        <div class="pc-ok">✓ 직원이 잘못 찍힌 부분을 확인하고 바로잡았어요!</div>
        <button class="pay-btn" onclick="PAY.finishReceipt()">수정된 영수증 받기 →</button>
      </div>`;
    }
    if (r.issue) {
      // 잘못 찍힌 항목 찾기
      return `<div class="pay-receipt issue">
        <div class="pr-h">${esc(r.store || '영수증')}</div>
        <div class="pr-lines">${lines.map((l, i) => `<button class="pr-line ${l.bad ? 'clickable' : ''} ${st.selLine === i ? 'sel' : ''}" onclick="PAY.selReceipt(${i})"><span>${esc(l.n)}</span><b>${won(l.p * (l.q || 1))}</b></button>`).join('')}</div>
        <div class="pay-total"><span>합계</span><b>${won(r.issue.total || amt)}</b></div>
        ${st.selLine != null ? `<div class="pr-focus"><b>${esc(lines[st.selLine].n)} · ${won(lines[st.selLine].p * (lines[st.selLine].q || 1))}</b><small>${esc(r.issue.hint || '행사 가격이 맞나요?')}</small><button class="pay-btn warn" onclick="PAY.claimIssue()">직원에게 말하기 🗣</button></div>`
          : '<div class="pay-none">영수증 항목을 눌러 이상한 부분을 찾아요</div>'}
      </div>`;
    }
    return `<div class="pay-receipt">
        <div class="pr-h">${esc(r.store || c.title || '영수증')}</div>
        <div class="pr-lines">${lines.map(l => `<div class="pr-line"><span>${esc(l.n)}</span><b>${won(l.p * (l.q || 1))}</b></div>`).join('')}</div>
        ${c.coupon && st.coupon ? `<div class="pr-line disc"><span>모바일 쿠폰 할인</span><b>−${won(c.coupon.off)}</b></div>` : ''}
        <div class="pay-total"><span>합계</span><b>${won(amt)}</b></div>
        ${c.pay === 'cash' ? `<div class="pr-line"><span>받은 금액</span><b>${won(c.cashGiven || amt)}</b></div><div class="pr-line"><span>거스름돈</span><b>${won(Math.max(0, (c.cashGiven || amt) - amt))}</b></div>` : ''}
        <button class="pay-btn" onclick="PAY.finishReceipt()">영수증 확인 완료 ✓</button>
      </div>`;
  },
  selReceipt(i) { this.st.selLine = i; Snd.tap(); this.render(); },
  claimIssue() {
    const r = this.cfg.receipt, st = this.st;
    const lines = r.lines || [];
    const l = lines[st.selLine];
    if (l && l.bad) { st.issueFound = true; Snd.ok(); this.render(); if (this.cfg.onIssue) this.cfg.onIssue(); }
    else { Snd.err(); SIM.flash('이 항목은 가격이 맞아요. 1+1이 적용되지 않은 항목을 찾아요.', 'warn'); }
  },
  finishReceipt() {
    const c = this.cfg, st = this.st;
    if (c.bag) { st.step = 'bag'; this.render(); return; }
    this.finish();
  },
  htmlBag() {
    return `<div class="pay-bag">
      <div class="pb-q">🛍️ 봉투가 필요할까요?</div>
      <button class="pb-opt" onclick="PAY.bag(100)"><b>비닐봉투 받기</b><small>+100원</small></button>
      <button class="pb-opt free" onclick="PAY.bag(0)"><b>가방에 넣기</b><small>0원 · 봉투값 아껴요</small></button>
    </div>`;
  },
  htmlDone() {
    const c = this.cfg, st = this.st;
    const amt = this.afterCoupon() + (st.bag || 0);
    return `<div class="pay-done">
      <div class="pd-ic">✓</div>
      <b>결제 완료!</b>
      <div class="pay-total"><span>최종 결제 금액</span><b>${won(amt)}</b></div>
      ${st.bag === 0 ? '<div class="pc-ok">봉투값 0원 · 가방에 넣었어요</div>' : ''}
      <button class="pay-btn" onclick="PAY.exit()">영수증 챙기고 나가기 →</button>
    </div>`;
  },
  bag(price) {
    Snd.click();
    if (price > 0) { this.st.bag = 100; Snd.err(); SIM.flash('가방이 있으면 봉투값 100원을 아낄 수 있어요! 다시 골라요.', 'warn'); this.render(); return; }
    this.st.bag = 0; Snd.ok(); this.finish();
  },
  finish() { this.st.step = 'done'; this.render(); },
  exit() {
    const cb = this.cfg.onDone;
    this.close();
    if (cb) cb({ coupon: this.st.coupon });
  },
};
