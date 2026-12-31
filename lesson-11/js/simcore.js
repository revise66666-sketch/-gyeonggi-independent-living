/* ============================================================
   SIMULATION CORE — 실전 활동 HUD + real phone dock
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null, dockDown: false, _dlgBtns: [], _flashT: null, _clueAfter: null, _cut: null,

  enter(id, skipIntro) {
    this.id = id;
    this.ctrl = window.L11_SIM_CTRL[id];
    if (!skipIntro && this.ctrl.intro) { this.buildIntro(); return; }
    this.s = {};
    this.dockDown = false;
    this._clueAfter = null;
    this.ctrl.init(this.s);
    this.buildShell();
    this.setWorld(this.ctrl.worldOf ? this.ctrl.worldOf(this.s) : this.ctrl.world);
    if (window.innerWidth <= 860) {
      this.dockDown = true;
      const d = document.getElementById('dock');
      if (d) { d.classList.add('down'); const hd = d.querySelector('.dock-handle'); if (hd) hd.textContent = '📱 휴대전화 열기 ▴'; }
    } else { this.dockDown = false; }
    this.renderPhone();
    this.updHud(); this.updHot();
    this.layout();
    setTimeout(() => { if (this.ctrl && this.ctrl.onStart) this.ctrl.onStart(); }, 420);
  },
  /* ---------- 시작 전 표지(인트로) — 12차시 공통 .sim-intro 구조 ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    if (this._t) { clearInterval(this._t); this._t = null; }
    if (this._pushT) { clearTimeout(this._pushT); this._pushT = null; }
    L11.loadProgress();
    const rec = L11.sim[this.id];
    const stars = rec ? ('★'.repeat(rec.stars || 0) + '☆'.repeat(3 - (rec.stars || 0))) : '';
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${esc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L11.backSim()">‹ 목록</button>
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
            <p>${esc(it.sit || it.situation || c.note || '')}</p>
          </div>
          <div class="si-sec">
            <h4>해결할 미션</h4>
            <ul class="si-missions">${missions}</ul>
          </div>
          ${rec ? `<div class="si-rec"><span>최고 기록</span><b>${stars}</b><em>${esc(rec.title || '')}</em></div>` : ''}
        </div>
        <div class="si-foot"><button class="si-start" id="simStartBtn" onclick="SIM.start()">시뮬레이션 시작하기 →</button></div>
      </div>
    </div>`;
    window.onresize = null;
    document.documentElement.removeAttribute('data-wide');
  },
  start() { Snd.click(); this.enter(this.id, true); },
  begin() { this.start(); },
  stop() { this.ctrl = null; if (this._t) { clearInterval(this._t); this._t = null; } },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="world-wrap" id="worldWrap" style="background-image:url(${c.world})">
        <div class="world tint-ok" id="world" style="background-image:url(${c.world})"><div id="hots"></div></div>
      </div>
      <div class="sim-top">
        <button class="sbtn" onclick="L11.backSim()">‹ 목록</button>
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
      <div id="simCut"></div>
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
    this.enter(id, true);
  },

  /* ---------- phone ---------- */
  renderPhone() {
    const wrap = document.getElementById('simPhone');
    if (!wrap || !this.ctrl) return;
    wrap.innerHTML = phoneShell(this.ctrl.phoneHtml(), { id: 'simScreen' });
    const note = document.getElementById('dockNote');
    if (note && this.ctrl.note) note.textContent = this.ctrl.note;
    requestAnimationFrame(() => scrollPhone('simScreen'));
  },

  /* ---------- HUD ---------- */
  updHud() {
    const h = this.ctrl.hud(this.s);
    const m = document.getElementById('hudMission');
    if (m) {
      let first = -1;
      m.innerHTML = `<div class="hm-top">⚡ ${esc(h.top || (this.ctrl.badge + ' · 실전 활동'))}</div>
        <h3>${esc(h.title || this.ctrl.title)}</h3>
        <div class="hm-loc"><span>📍 ${esc(h.loc || this.ctrl.loc)}</span><span>🕒 ${esc(h.time || this.ctrl.time)}</span>${h.timer || ''}</div>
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
          <div class="bag-t">🎒 가방 <span>${h.bag.length}/4 · 눌러서 크게 보기</span></div>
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
    const hs = this.ctrl.hots(this.s) || [];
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
    const faceImg = /^img\//.test(o.face || '');
    d.innerHTML = `<div class="face${faceImg ? ' img' : ''}">${faceImg ? `<img src="${esc(o.face)}" alt="">` : (o.face || '🙂')}</div>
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

  flash(text, kind) {
    const f = document.getElementById('simFlash');
    if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 2300);
  },

  /* ---------- world / scene cut / custom modal (후속 마무리 · 장소 이동) ---------- */
  setWorld(url) {
    if (!url) return;
    const ww = document.getElementById('worldWrap'), w = document.getElementById('world');
    if (ww) ww.style.backgroundImage = `url(${url})`;
    if (w) w.style.backgroundImage = `url(${url})`;
    this.worldUrl = url;
  },
  /* 장면 전환 컷: 화면 가득 새 장소 이미지를 띄우고, [버튼]을 누르면 그 장면으로 바뀐다 */
  cut(o) {
    o = o || {};
    this._cut = o;
    let el = document.getElementById('simCut');
    if (!el) {
      const root = document.getElementById('simRoot'); if (!root) return;
      root.insertAdjacentHTML('beforeend', '<div id="simCut"></div>');
      el = document.getElementById('simCut');
    }
    if (Snd.whoosh) Snd.whoosh(); else Snd.click();
    el.className = 'sim-cut';
    el.style.backgroundImage = `url(${o.img})`;
    el.innerHTML = `<div class="cut-shade"></div>
      <span class="cut-tag">🎬 ${esc(o.tag || '장면 전환')}</span>
      <div class="cut-cap">
        <div class="cut-loc">📍 ${esc(o.loc || '')}</div>
        <h2>${esc(o.title || '')}</h2>
        ${o.sub ? `<p>${esc(o.sub)}</p>` : ''}
        <button class="cut-go" onclick="SIM.cutGo()">${esc(o.btn || '도착했어요 →')}</button>
      </div>`;
    void el.offsetWidth;
    el.classList.add('show');
  },
  cutGo() {
    const el = document.getElementById('simCut'); if (!el || !this._cut) return;
    Snd.click();
    const o = this._cut; this._cut = null;
    el.classList.remove('show');
    el.innerHTML = '';
    if (o.img && o.setWorld !== false) this.setWorld(o.img);
    if (o.onDone) { try { o.onDone(); } catch (e) { /* ignore */ } }
  },
  showModal(html) { const m = document.getElementById('simModal'); if (m) m.innerHTML = html; },

  /* ---------- modal (clue zoom / result) ---------- */
  /* 가방 슬롯(i) 또는 무대 단서(SimXX.onHot)에서 바로 실물 확대 모달을 연다.
     afterClose: 모달을 닫을 때 이어서 할 일(보통 () => this.upd()) */
  clue(i, afterClose) {
    const h = this.ctrl.hud(this.s);
    const it = h.bag[i]; if (!it) return;
    if (this._cut) return;
    Snd.click();
    if (this.ctrl.onClue) { try { this.ctrl.onClue(i); } catch (e) { /* ignore */ } }
    this._clueAfter = typeof afterClose === 'function' ? afterClose : null;
    document.getElementById('simModal').innerHTML = clueZoomHtml(it, 'SIM.closeModal');
  },
  clueOf(kind, afterClose) {
    const bag = (this.ctrl && this.ctrl.hud(this.s).bag) || [];
    for (let i = 0; i < bag.length; i++) { if (bag[i].kind === kind) { this.clue(i, afterClose); return true; } }
    return false;
  },
  closeModal() {
    Snd.click();
    document.getElementById('simModal').innerHTML = '';
    const fn = this._clueAfter; this._clueAfter = null;
    if (fn) { try { fn(); } catch (e) { /* ignore */ } }
  },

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
    const prev = L11.sim[this.id];
    // 최고 별점 유지: 별점이 더 높은 이전 기록이 있으면 그 기록을 남긴다.
    const keep = prev && prev.stars > o.stars;
    const saved = keep ? prev : rec;
    L11.sim[this.id] = saved;
    lsSet('l11:sim:' + this.id, JSON.stringify(saved));
    document.getElementById('simModal').innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="stars">${'★'.repeat(o.stars)}${'☆'.repeat(3 - o.stars)}</div>
      <h2>${esc(o.heading || '실전 활동 완료!')}</h2>
      <div class="rtitle">칭호 · ${esc(o.title)}</div>
      <ul class="sum">${o.sum.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L11.backSim()">목록으로</button></div>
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
    scr.insertAdjacentHTML('beforeend', this.pushHtml(o));
    Snd.ping();
    clearTimeout(this._pushT);
    this._pushT = setTimeout(() => { const p = document.querySelector('#simPush'); if (p) p.remove(); }, o.stay || 6000);
  },
  hidePush() { const p = document.querySelector('#simPush'); if (p) p.remove(); },
};
