/* ============================================================
   SIMULATION CORE — 1인칭 장면 이동 · 단서 확대 · 3D 포트레이트 대화 · 보드 조작
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const SIM_FACES = { boy: 'img/p-boy.jpg', girl: 'img/p-girl.jpg', wheel: 'img/p-wheel.jpg', fteacher: 'img/p-fteacher.jpg', mteacher: 'img/p-mteacher.jpg' };
function simFace(pic) { return `<img class="face-img" src="${SIM_FACES[pic] || SIM_FACES.boy}" alt="">`; }
function simEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

const SIM = {
  id: null, ctrl: null, s: null, _dlgBtns: [], _flashT: null, _timers: [],

  later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },
  clearTimers() { this._timers.forEach(t => clearTimeout(t)); this._timers = []; },

  enter(id) {
    this.clearTimers();
    this.id = id;
    this.ctrl = window.L03_SIM_CTRL[id];
    this.s = {};
    this._dlgBtns = [];
    const tk = document.getElementById('simTalk'); if (tk) tk.innerHTML = '';
    this.buildIntro();
  },
  stop() { this.clearTimers(); this.ctrl = null; },

  /* ---------- 표지(인트로) ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${simEsc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L03.backSim()">‹ 목록</button>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </div>
      <div class="si-card">
        <div class="si-hero" style="background-image:url(${c.world})">
          <div class="si-hero-sh"></div>
          <div class="si-hero-tx">
            <span class="si-badge">⚡ ${simEsc(c.badge)} · 실전 활동</span>
            <h2>${simEsc(c.title)}</h2>
            <div class="si-loc"><span>📍 ${simEsc(c.loc)}</span><span>🕒 ${simEsc(c.time)}</span></div>
          </div>
        </div>
        <div class="si-body">
          <div class="si-sec"><h4>어떤 상황인가요?</h4><p>${simEsc(it.situation || '')}</p></div>
          <div class="si-sec"><h4>해결할 미션</h4><ul class="si-missions">${missions}</ul></div>
        </div>
        <div class="si-foot"><button class="si-start" id="simStartBtn" onclick="SIM.start()">시뮬레이션 시작하기 →</button></div>
      </div>
    </div>`;
    window.scrollTo(0, 0);
    window.onresize = null;
  },

  start() {
    Snd.click();
    this.s = {};
    this._dlgBtns = [];
    this.ctrl.init(this.s);
    this.buildShell();
    this.layout();
    this.upd();
    this.scene('start', true);
    if (this.ctrl.enter) this.later(() => { if (this.ctrl && document.getElementById('simRoot')) try { this.ctrl.enter(); } catch (e) { /* ignore */ } }, 60);
  },
  restart() {
    Snd.click();
    this.clearTimers();
    this.s = {};
    this._dlgBtns = [];
    this.ctrl.init(this.s);
    this.buildShell();
    this.layout();
    this.upd();
    this.scene('start', true);
    if (this.ctrl.enter) this.later(() => { if (this.ctrl && document.getElementById('simRoot')) try { this.ctrl.enter(); } catch (e) { /* ignore */ } }, 60);
  },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="sim-top">
        <button class="sbtn" onclick="L03.backSim()">‹ 목록</button>
        <span class="sbtn tag">${simEsc(c.badge)} · ${simEsc(c.short)}</span>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
        <button class="sbtn icon" onclick="SIM.restart()" aria-label="처음부터" title="처음부터">↻</button>
      </div>
      <div class="sim-main">
        <section class="sim-stage" id="simStage">
          <div class="world" id="world" style="background-image:url(${c.world})">
            <div class="world-time" id="worldTime"></div>
            <div id="hots"></div>
            <div class="scene-cut" id="sceneCut"></div>
          </div>
          <div class="hud-mission" id="hudMission" onclick="this.classList.toggle('open')"></div>
          <div class="dlg" id="simDlg" style="display:none"></div>
          <div class="flash" id="simFlash"></div>
        </section>
        <aside class="sim-side" id="simSide">
          <div class="side-top">
            <div class="vit-box" id="hudVits"></div>
            <div class="clue-box"><div class="clue-t">🎒 모은 단서 <span>눌러서 크게 보기</span></div><div class="clue-list" id="hudClues"></div></div>
          </div>
          <div class="board-panel" id="simBoard"></div>
        </aside>
      </div>
      <div id="simTalk"></div>
      <div id="simModal"></div>
    </div>`;
    document.documentElement.setAttribute('data-wide', '');
    window.onresize = () => this.layout();
  },
  layout() {
    const stage = document.getElementById('simStage'), world = document.getElementById('world');
    if (!stage || !world) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    const pad = window.innerWidth <= 900 ? 0 : 12;
    const ar = 16 / 9;
    let ww = w - pad * 2, wh = ww / ar;
    if (wh > h - pad * 2) { wh = h - pad * 2; ww = wh * ar; }
    world.style.width = ww + 'px'; world.style.height = wh + 'px';
    world.style.left = Math.round((w - ww) / 2) + 'px'; world.style.top = Math.round((h - wh) / 2) + 'px';
  },

  upd() { this.updHud(); this.updHot(); this.updBoard(); },
  board() { this.updBoard(); this.updHud(); this.updHot(); },

  updHud() {
    if (!this.ctrl) return;
    const h = this.ctrl.hud(this.s);
    const m = document.getElementById('hudMission');
    if (m) {
      let first = -1;
      m.innerHTML = `<div class="hm-top">⚡ ${simEsc(this.ctrl.badge)} · 실전 활동 <span class="hm-more">목표 ${h.goals.filter(g => g.done).length}/${h.goals.length} ▾</span></div>
        <h3>${simEsc(this.ctrl.title)}</h3>
        <div class="hm-loc"><span>📍 ${simEsc(this.ctrl.loc)}</span><span>🕒 ${simEsc(h.time || this.ctrl.time)}</span></div>
        <ul class="hud-goals">${h.goals.map((g, i) => {
          if (!g.done && first < 0) first = i;
          return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${simEsc(g.t)}</span></li>`;
        }).join('')}</ul>`;
    }
    const v = document.getElementById('hudVits');
    if (v) {
      const bar = (cls, label, val) => `<div class="vit-row ${val < 40 ? 'low' : ''}"><span class="vl">${label}</span><span class="vbar ${cls}"><i style="width:${Math.max(0, Math.min(100, val))}%"></i></span><span class="vn">${Math.round(val)}</span></div>`;
      v.innerHTML = bar('sd', '🧭 자기결정', h.sd) + bar('plan', '🗓 계획', h.plan);
    }
    const cl = document.getElementById('hudClues');
    if (cl) {
      const bag = h.bag || [];
      cl.innerHTML = bag.length
        ? bag.map((b, i) => `<button class="clue-chip ${b.pop ? 'pop' : ''}" onclick="SIM.clue(${i})">${b.icon || '📄'} ${simEsc(b.name)}</button>`).join('')
        : '<span class="clue-empty">아직 모은 단서가 없어요</span>';
      bag.forEach(b => { delete b.pop; });
    }
    const w = document.getElementById('world');
    if (w) { w.classList.remove('tint-ok', 'tint-warn', 'tint-happy'); w.classList.add('tint-' + (h.tint || 'ok')); }
    const wt = document.getElementById('worldTime');
    if (wt && wt.dataset.keep !== '1') wt.textContent = h.time || this.ctrl.time || '';
  },

  updHot() {
    if (!this.ctrl) return;
    const el = document.getElementById('hots'); if (!el) return;
    const hs = (this.ctrl.hots ? this.ctrl.hots(this.s) : []) || [];
    el.innerHTML = hs.map(h => `<button class="hot ${h.x > 66 ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''} ${h.locked ? 'locked' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.hot('${h.id}')"><span class="ring">${h.done ? '✓' : (h.locked ? '🔒' : (h.urgent ? '!' : '🔍'))}</span><span class="lab">${simEsc(h.label)}</span></button>`).join('');
  },
  hot(id) { if (this.ctrl && this.ctrl.onHot) this.ctrl.onHot(id); },

  updBoard() {
    if (!this.ctrl) return;
    const el = document.getElementById('simBoard'); if (!el) return;
    const html = this.ctrl.board ? this.ctrl.board(this.s) : '';
    el.innerHTML = html || '';
    el.scrollTop = 0;
  },

  /* ---------- dialog ---------- */
  dlg(o) {
    this._dlgBtns = o.buttons || [];
    const d = document.getElementById('simDlg'); if (!d) return;
    d.style.display = 'flex';
    d.className = 'dlg ' + (o.cls || '');
    const face = o.pic ? `<img class="face-img" src="${SIM_FACES[o.pic] || SIM_FACES.boy}" alt="">` : (o.face || '💬');
    d.innerHTML = `<div class="face">${face}</div>
      <div class="dt"><div class="who">${simEsc(o.who || '')}</div><div class="tx">${o.text || ''}</div>
      <div class="db">${this._dlgBtns.map((b, i) => `<button class="${b.pri ? 'pri' : ''}" onclick="SIM.dlgTap(${i})">${simEsc(b.t)}</button>`).join('')}</div></div>`;
    if (o.sound !== false) Snd.pop();
  },
  dlgTap(i) {
    const b = this._dlgBtns[i];
    Snd.click(); this.closeDlg();
    if (b && b.fn) b.fn();
  },
  closeDlg() { const d = document.getElementById('simDlg'); if (d) { d.style.display = 'none'; d.innerHTML = ''; } this._dlgBtns = []; },

  /* ---------- scene ---------- */
  scene(key, silent) {
    const c = this.ctrl; if (!c) return;
    const sc = (c.scenes || {})[key] || {};
    this.s.scene = key;
    const w = document.getElementById('world'); if (!w) return;
    w.style.backgroundImage = `url(${sc.img || c.world})`;
    if (!silent && sc.label) this.sceneCut(sc.label);
    this.updHot();
  },
  sceneCut(label) {
    const el = document.getElementById('sceneCut'); if (!el) return;
    el.innerHTML = `<span class="sc-tx">📍 ${simEsc(label)}</span>`;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(this._sceneT);
    this._sceneT = setTimeout(() => { el.classList.remove('show'); }, 1700);
  },

  flash(text, kind) {
    const f = document.getElementById('simFlash'); if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 2400);
  },

  /* ---------- clue / item modal ---------- */
  clue(i) {
    const h = this.ctrl.hud(this.s);
    const it = (h.bag || [])[i]; if (!it) return;
    Snd.click();
    this.item(it, it.tip || '');
  },
  item(it, tip, onClose) {
    this._itemClose = onClose || null;
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal(it, 'SIM.closeModal()', tip || '');
  },
  closeModal() {
    Snd.click();
    document.getElementById('simModal').innerHTML = '';
    const f = this._itemClose; this._itemClose = null;
    if (f) { try { f(); } catch (e) { /* ignore */ } }
  },

  /* ---------- talk ---------- */
  talk(def) { TALK.start(def); },

  /* ---------- result ---------- */
  result(o) {
    Snd.fanfare();
    let h = null;
    try { h = this.ctrl.hud(this.s); } catch (e) { h = null; }
    const rec = {
      stars: o.stars, title: o.title,
      sd: h && h.sd != null ? Math.round(h.sd) : null,
      plan: h && h.plan != null ? Math.round(h.plan) : null,
      at: new Date().toISOString(),
    };
    const prev = L03.sim[this.id];
    const keep = prev && prev.stars > o.stars;
    const saved = keep ? prev : rec;
    L03.sim[this.id] = saved;
    lsSet('l03:sim:' + this.id, JSON.stringify(saved));
    document.getElementById('simModal').innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="stars">${'★'.repeat(o.stars)}${'☆'.repeat(3 - o.stars)}</div>
      <h2>${simEsc(o.heading || '실전 활동 완료!')}</h2>
      <div class="rtitle">칭호 · ${simEsc(o.title)}</div>
      <ul class="sum">${(o.sum || []).map(x => `<li>${simEsc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L03.backSim()">목록으로</button></div>
    </div></div>`;
  },
};

/* ============================================================
   TALK — 3D 포트레이트 멀티턴 대화
   ============================================================ */
const TALK = {
  def: null, step: 0, hist: [], done: false,
  start(def) {
    this.def = def; this.step = 0; this.hist = []; this.done = false;
    this.render(); Snd.pop();
  },
  render() {
    const d = this.def; if (!d) return;
    const host = document.getElementById('simTalk'); if (!host) return;
    const st = d.steps[this.step];
    let foot;
    if (this.done) {
      foot = `<div class="talk-end">${d.endNote ? `<div class="talk-endnote">${d.endNote}</div>` : ''}<button class="talk-done" id="talkDone" onclick="TALK.close()">대화 마치기 · 닫기</button></div>`;
    } else {
      foot = `<div class="talk-choices">${st.choices.map((c, i) => `<button class="talk-c" onclick="TALK.pick(${i})">${simEsc(c.t)}</button>`).join('')}</div>`;
    }
    host.innerHTML = `<div class="talk-veil">
      <div class="talk-box" role="dialog" aria-label="${simEsc(d.who)}">
        <div class="talk-top">
          <span class="talk-av">${d.face || '🙂'}</span>
          <div class="talk-who"><b>${simEsc(d.who)}</b><small>${simEsc(d.role || '')}</small></div>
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
      this.hist.push(`<div class="talk-me bad">🗣 ${simEsc(c.t)}</div><div class="talk-say warn">${c.fb || ''}</div>`);
      this.render();
      if (d.onBad) { try { d.onBad(); } catch (e) { /* ignore */ } }
      return;
    }
    Snd.ok();
    this.hist.push(`<div class="talk-me">🗣 ${simEsc(c.t)}</div><div class="talk-say ok">${c.after || ''}</div>`);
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
    if (d && d.onDone) { try { d.onDone(); } catch (e) { /* ignore */ } }
  },
};

/* ============================================================
   ITEMVIEW — 실물 단서 확대 모달
   ============================================================ */
const ITEMVIEW = {
  modal(it, closeFn, tip) {
    const inner = it.img
      ? `<div class="item-img"><img src="${it.img}" alt="${simEsc(it.name)}"></div>`
      : `<div class="item-emo">${it.icon || '🔎'}</div>`;
    return `<div class="modal item-modal" onclick="if(event.target===this)${closeFn}"><div class="item-card">
      <div class="item-top">
        <span class="item-ico">${it.icon || '📄'}</span>
        <div class="item-tt"><b>${simEsc(it.name)}</b>${tip ? `<small>${simEsc(tip)}</small>` : ''}</div>
        <button class="icon-btn" onclick="${closeFn}" aria-label="닫기">✕</button>
      </div>
      ${inner}
      ${it.sub ? `<p class="item-sub">${simEsc(it.sub)}</p>` : ''}
    </div></div>`;
  },
};
