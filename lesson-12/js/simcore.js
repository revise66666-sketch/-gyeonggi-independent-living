/* ============================================================
   SIMULATION CORE — 실전 활동 HUD + real phone dock
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null, dockDown: false, _dlgBtns: [], _flashT: null, _push: null, _pushT: null,

  enter(id) {
    this.id = id;
    this.ctrl = window.L12_SIM_CTRL[id];
    this.s = {};
    this.dockDown = false;
    this._push = null; if (this._pushT) { clearTimeout(this._pushT); this._pushT = null; }
    this._focusBack = null;
    const tk = document.getElementById('simTalk'); if (tk) tk.innerHTML = '';
    this.buildIntro();
  },
  stop() { this.ctrl = null; if (this._t) { clearInterval(this._t); this._t = null; } },

  /* ---------- 표지(인트로) ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${esc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L12.backSim()">‹ 목록</button>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </div>
      <div class="si-card">
        <div class="si-hero" style="background-image:url(${c.world})">
          <div class="si-hero-sh"></div>
          <div class="si-hero-tx">
            <span class="si-badge">⚡ ${esc(c.badge)} · 실전 활동</span>
            <h2>${esc(c.title)}</h2>
            <div class="si-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span></div>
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
        <div class="si-foot"><button class="si-start" id="simStartBtn" onclick="SIM.start()">시뮬레이션 시작하기 →</button></div>
      </div>
    </div>`;
    window.onresize = null;
    document.documentElement.removeAttribute('data-wide');
    if (this._t) { clearInterval(this._t); this._t = null; }
  },
  start() {
    Snd.click();
    this.s = {};
    this.dockDown = false;
    this._push = null; this._focusBack = null;
    this.ctrl.init(this.s);
    this.buildShell();
    if (window.innerWidth <= 860) {
      this.dockDown = true;
      const d = document.getElementById('dock');
      if (d) { d.classList.add('down'); const hd = d.querySelector('.dock-handle'); if (hd) hd.textContent = '📱 휴대전화 열기 ▴'; }
    } else { this.dockDown = false; }
    this.renderPhone();
    this.updHud(); this.updHot();
    this.layout();
    this.scene('base', true);
    setTimeout(() => { if (this.ctrl && this.ctrl.onStart && document.getElementById('simRoot')) this.ctrl.onStart(); }, 420);
  },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="world-wrap" id="worldWrap" style="background-image:url(${c.world})">
        <div class="world tint-ok" id="world" style="background-image:url(${c.world})"><div class="world-time" id="worldTime"></div><div id="hots"></div><div class="scene-cut" id="sceneCut"></div></div>
      </div>
      <div class="sim-top">
        <button class="sbtn" onclick="L12.backSim()">‹ 목록</button>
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
        <button class="dock-handle" onclick="SIM.toggleDock()">📱 휴대전화 접기 ▾</button>
        <div id="simPhone"></div>
        <div class="dock-note" id="dockNote">${esc(c.note || '📱 휴대전화를 눌러 조작해요')}</div>
      </div>
      <div id="simModal"></div>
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
  toggleDock() {
    this.dockDown = !this.dockDown;
    const d = document.getElementById('dock');
    if (d) d.classList.toggle('down', this.dockDown);
    const hd = d && d.querySelector('.dock-handle');
    if (hd) hd.textContent = this.dockDown ? '📱 휴대전화 열기 ▴' : '📱 휴대전화 접기 ▾';
    Snd.tap();
  },
  restart() {
    Snd.click();
    const id = this.id;
    this.enter(id);
  },

  /* ---------- phone ---------- */
  renderPhone() {
    const wrap = document.getElementById('simPhone');
    if (!wrap || !this.ctrl) return;
    wrap.innerHTML = phoneShell(this.ctrl.phoneHtml(), { id: 'simScreen' });
    const note = document.getElementById('dockNote');
    if (note && this.ctrl.note) note.textContent = this.ctrl.note;
    // 화면을 다시 그려도 아직 보여 줄 알림이 있으면 알림을 다시 올린다
    if (this._push && Date.now() < this._push.until) {
      const scr = document.querySelector('#simScreen');
      if (scr && !scr.querySelector('#simPush')) scr.insertAdjacentHTML('beforeend', this.pushHtml(this._push.o));
    }
    requestAnimationFrame(() => scrollPhone('simScreen'));
  },

  /* ---------- HUD ---------- */
  updHud() {
    const h = this.ctrl.hud(this.s);
    const m = document.getElementById('hudMission');
    if (m) {
      let first = -1;
      m.innerHTML = `<div class="hm-top">⚡ ${esc(this.ctrl.badge)} · 실전 활동</div>
        <h3>${esc(this.ctrl.title)}</h3>
        <div class="hm-loc"><span>📍 ${esc(this.ctrl.loc)}</span><span>🕒 ${esc(h.time || this.ctrl.time)}</span>${h.timer || ''}</div>
        <ul class="hud-goals">${h.goals.map((g, i) => {
          if (!g.done && first < 0) first = i;
          return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${esc(g.t)}</span></li>`;
        }).join('')}</ul>`;
    }
    const r = document.getElementById('hudRight');
    if (r) {
      const vit = (cls, label, v) => `<div class="vit-row ${v < 40 ? 'low' : ''}"><span class="vl">${label}</span><span class="vbar ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span><span class="vn">${Math.round(v)}</span></div>`;
      const bagSlots = [];
      for (let i = 0; i < 4; i++) {
        const it = h.bag[i];
        bagSlots.push(it ? `<button class="bag-slot has ${it.pop ? 'pop' : ''}" onclick="SIM.clue(${i})" aria-label="${esc(it.name)}">${it.icon}${it.pop ? '<em>NEW</em>' : ''}</button>` : `<span class="bag-slot">·</span>`);
      }
      r.innerHTML = `<div class="hud-box vit">
          ${vit('safety', '🛡 안전도', h.safety)}${vit('manner', '💛 예절도', h.manner)}
        </div>
        <div class="hud-box">
          <div class="bag-t">🎒 가방 <span>${h.bag.length}/4 · 눌러서 단서 보기</span></div>
          <div class="bag-grid">${bagSlots.join('')}</div>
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
    if (window.innerWidth <= 860) {  // 휴대폰에서는 대화상자가 가려지지 않게 휴대전화 서랍을 내려 둔다
      this.dockDown = true;
      const dk = document.getElementById('dock');
      if (dk) dk.classList.add('down');
      const hd = dk && dk.querySelector('.dock-handle');
      if (hd) hd.textContent = '📱 휴대전화 열기 ▴';
    }
    const d = document.getElementById('simDlg');
    if (!d) return;
    d.style.display = 'flex';
    d.className = 'dlg ' + (o.cls || '');
    d.innerHTML = `<div class="face">${o.face || '🙂'}</div>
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
    if (s.scene === key) return;
    s.scene = key;
    const w = document.getElementById('world'), hots = document.getElementById('hots');
    if (!w) return;
    if (sc.img) {
      // 단독 고화질 장면 컷을 100% 풀프레임으로 보여 준다
      w.style.backgroundImage = `url(${sc.img})`;
      w.style.backgroundSize = '100% 100%';
      w.style.backgroundPosition = '50% 50%';
      w.style.setProperty('--sz', 1);
      if (hots) { hots.style.transform = 'none'; hots.style.transformOrigin = '50% 50%'; }
    } else {
      // 기본 세계 그림을 한 구역으로 다가가 확대한다
      const z = sc.z || 1, px = sc.px == null ? 50 : sc.px, py = sc.py == null ? 50 : sc.py;
      w.style.backgroundImage = `url(${sc.bg || c.world})`;
      w.style.backgroundSize = (z * 100) + '% ' + (z * 100) + '%';
      w.style.backgroundPosition = px + '% ' + py + '%';
      w.style.setProperty('--sz', z);
      if (hots) { hots.style.transformOrigin = px + '% ' + py + '%'; hots.style.transform = z === 1 ? 'none' : 'scale(' + z + ')'; }
    }
    const wt = document.getElementById('worldTime');
    if (wt) wt.className = 'world-time ' + (sc.time || '');
    this.updHot();
    if (!silent && sc.label) this.sceneCut(sc.label);
  },
  /* 잠깐 그 장소로 다가가기 — 닫으면 원래 장소로 돌아온다 */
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

  /* ---------- modal (clue / result) ---------- */
  clue(i) {
    const h = this.ctrl.hud(this.s);
    const it = h.bag[i]; if (!it) return;
    Snd.click();
    // 단서 아이템은 실제 메모지·문서·사진·표지·시간표·문자 캡처처럼 커다란 확대 뷰로 보여 준다.
    document.getElementById('simModal').innerHTML = (window.ITEMVIEW) ? ITEMVIEW.modal(it, 'SIM.closeModal()') : '';
    if (this.ctrl.onClue) { try { this.ctrl.onClue(i); } catch (e) { /* ignore */ } }
  },
  /* 아이템 하나를 실물 확대 뷰 모달로 보여 준다 */
  showItem(it, tip) {
    if (!window.ITEMVIEW || !it) return;
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal(it, 'SIM.closeModal()', tip || '');
  },
  /* 무대(배경) 위 단서 핫스팟 → 설명창 대신 실물 확대 뷰 모달 */
  zoom(key, tip, item) {
    if (!window.ITEMVIEW) return;
    const view = typeof key === 'string' ? ITEMVIEW.MAP[key] : key;
    if (!view) return;
    const it = item || { icon: view.icon || '🔎', name: view.itemName || view.title || (typeof key === 'string' ? key : '단서'), view: view };
    if (!it.view) it.view = view;
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal(it, 'SIM.closeModal()', tip || '');
  },
  closeModal() { Snd.click(); document.getElementById('simModal').innerHTML = ''; this.unfocus(); },

  result(o) {
    Snd.fanfare();
    let sc = null;
    try { sc = this.ctrl && this.ctrl.hud ? this.ctrl.hud(this.s) : null; } catch (e) { sc = null; }
    const rec = {
      stars: o.stars, title: o.title,
      safety: sc && sc.safety != null ? Math.round(sc.safety) : null,
      manner: sc && sc.manner != null ? Math.round(sc.manner) : null,
      at: new Date().toISOString(),
    };
    const prev = L12.sim[this.id];
    // 최고 별점 유지: 별점이 더 높은 이전 기록이 있으면 그 기록을 남긴다.
    const keep = prev && prev.stars > o.stars;
    const saved = keep ? prev : rec;
    L12.sim[this.id] = saved;
    lsSet('l12:sim:' + this.id, JSON.stringify(saved));
    document.getElementById('simModal').innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="stars">${'★'.repeat(o.stars)}${'☆'.repeat(3 - o.stars)}</div>
      <h2>${esc(o.heading || '실전 활동 완료!')}</h2>
      <div class="rtitle">칭호 · ${esc(o.title)}</div>
      <ul class="sum">${o.sum.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L12.backSim()">목록으로</button></div>
    </div></div>`;
  },

  /* ---------- small shared builders ---------- */
  pushHtml(o) {
    return `<div class="push show" id="simPush" onclick="${onAttr(o.onclick || 'SIM.hidePush()')}">
      <span class="pi" style="background:${o.color || '#34c759'}">${o.icon || '💬'}</span>
      <span class="pt"><b>${esc(o.title)}</b><span>${esc(o.text)}</span></span><small>지금</small></div>`;
  },
  showPush(o) {
    const scr = document.querySelector('#simScreen');
    if (!scr) return;
    const old = scr.querySelector('#simPush'); if (old) old.remove();
    this._push = { o: o, until: Date.now() + (o.stay || 6000) };
    scr.insertAdjacentHTML('beforeend', this.pushHtml(o));
    Snd.ping();
    clearTimeout(this._pushT);
    this._pushT = setTimeout(() => { this._push = null; const p = document.querySelector('#simPush'); if (p) p.remove(); }, o.stay || 6000);
  },
  hidePush() { this._push = null; const p = document.querySelector('#simPush'); if (p) p.remove(); },
};

/* ============================================================
   TALK — 인물 클릭 시 멀티턴 대화 모드 (상대 말 ↔ 나의 대답 선택)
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
    host.innerHTML = `<div class="talk-veil">
      <div class="talk-box" role="dialog" aria-label="${esc(d.who)}">
        <div class="talk-top">
          <span class="talk-av">${d.av || '🙂'}</span>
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
