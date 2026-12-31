/* ============================================================
   SIMULATION CORE — 실전 활동 (상황에 맞는 자연스러운 흐름)
   ① 표지·입장 → ② 단서 실물 확대 → ③ 인물별 멀티턴 대화(3D 얼굴)
   → ④ 돌발·배경 전환 → ⑤ 오선택 시 표정 급변·-15💔·수습 분기
   → ⑥ 1차시 클릭+드래그 안전 확인 보드 → ⑦ 모두가 웃는 마무리
   → ⑧ 별점·칭호 결과 모달
   ============================================================ */
'use strict';

const SIM = {
  id: null, ctrl: null, s: null, dockDown: false,
  _flashT: null, _tok: 0, _t: [], _lastCut: '', _lastExpr: {},

  enter(id) {
    this.clearTimers();
    this.id = id;
    this.ctrl = window.L01_SIM_CTRL[id];
    this.s = null;
    this.dockDown = false;
    this._lastCut = ''; this._lastExpr = {};
    BOARD.clear();
    this.buildIntro();
  },
  clearTimers() { this._tok++; this._t.forEach(t => clearTimeout(t)); this._t = []; if (this._flashT) { clearTimeout(this._flashT); this._flashT = null; } },
  after(fn, ms) { const tok = ++this._tok; this._t.push(setTimeout(() => { if (this._tok === tok) fn(); }, ms)); },
  stop() { this.clearTimers(); BOARD.clear(); this.ctrl = null; },

  /* ---------- 표지(인트로) ---------- */
  buildIntro() {
    const c = this.ctrl, it = c.intro || {};
    const missions = (it.missions || []).map((m, i) => `<li><span class="si-n">${i + 1}</span><span>${esc(m)}</span></li>`).join('');
    document.getElementById('app').innerHTML = `
    <div class="sim-intro" id="simIntro">
      <div class="si-bg" style="background-image:url(${c.world})"></div>
      <div class="si-top">
        <button class="sbtn" onclick="L01.backSim()">‹ 목록</button>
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
    document.documentElement.removeAttribute('data-wide');
    window.onresize = null;
  },

  start() {
    Snd.click();
    this.clearTimers();
    this.s = {};
    this.dockDown = false;
    this._lastCut = ''; this._lastExpr = {};
    this.ctrl.init(this.s);
    this.buildShell();
    this.refresh();
    if (window.innerWidth <= 860) { this.dockDown = true; this.applyDock(); }
  },
  restart() { Snd.click(); this.enter(this.id); },

  buildShell() {
    const c = this.ctrl;
    document.getElementById('app').innerHTML = `
    <div class="sim" id="simRoot">
      <div class="sim-top">
        <button class="sbtn" onclick="L01.backSim()">‹ 목록</button>
        <span class="sbtn tag" style="pointer-events:none">${esc(c.badge)} · ${esc(c.short)}</span>
        <span style="flex:1"></span>
        <button class="sbtn icon" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
        <button class="sbtn icon" onclick="SIM.restart()" aria-label="처음부터" title="처음부터">↻</button>
      </div>
      <div class="sim-left">
        <div class="hud-row" id="hudRow">
          <div class="hud-mission" id="hudMission"></div>
          <div class="hud-vit" id="hudVit"></div>
          <div class="hud-bag" id="hudBag"></div>
        </div>
        <div class="world-wrap">
          <div class="world tint-ok" id="world">
            <div class="hots" id="hots"></div>
            <div class="cut-tag" id="cutTag"></div>
            <div class="faces" id="simFaces"></div>
          </div>
        </div>
        <div class="dlg-wrap" id="dlgWrap"></div>
      </div>
      <div class="dock" id="dock">
        <button class="dock-handle" id="dockHandle" onclick="SIM.toggleDock()">🛡️ 보드 열기 ▴</button>
        <div class="dock-title" id="dockTitle">🛡️ 안전 확인 보드</div>
        <div class="dock-body" id="dockBody"></div>
        <div class="dock-note" id="dockNote"></div>
      </div>
      <div class="flash" id="simFlash"></div>
      <div class="floats" id="floats"></div>
      <div id="simModal"></div>
    </div>`;
    document.documentElement.removeAttribute('data-wide');
    window.onresize = () => { this.applyDock(); this.layoutWorld(); };
  },

  /* 16:9 무대 크기를 영역에 맞춰 계산 (핫스팟 % 위치가 그림과 정확히 맞도록) */
  layoutWorld() {
    if (window.innerWidth <= 860) { const w0 = document.getElementById('world'); if (w0) { w0.style.width = ''; w0.style.height = ''; } return; }
    const wrap = document.querySelector('.world-wrap'), w = document.getElementById('world');
    if (!wrap || !w) return;
    const cw = wrap.clientWidth, ch = wrap.clientHeight;
    if (!cw || !ch) return;
    const ar = 16 / 9; let ww = cw, wh = cw / ar;
    if (wh > ch) { wh = ch; ww = ch * ar; }
    w.style.width = Math.round(ww) + 'px'; w.style.height = Math.round(wh) + 'px';
  },

  toggleDock() { this.dockDown = !this.dockDown; this.applyDock(); Snd.tap(); },
  applyDock() {
    const d = document.getElementById('dock'), h = document.getElementById('dockHandle');
    if (!d) return;
    const mobile = window.innerWidth <= 860;
    if (!mobile) { d.classList.remove('down'); return; }
    d.classList.toggle('down', this.dockDown);
    if (h) h.textContent = this.dockDown ? '🛡️ 보드 열기 ▴' : '🛡️ 보드 접기 ▾';
  },
  openDock() { if (window.innerWidth <= 860 && this.dockDown) { this.dockDown = false; this.applyDock(); } },

  /* ---------- refresh all ---------- */
  refresh() {
    const c = this.ctrl, s = this.s;
    if (!c || !s || !document.getElementById('simRoot')) return;
    this.updWorld();
    this.updHots();
    this.updFaces();
    this.updHud();
    this.updDlg();
    this.updDock();
    this.layoutWorld();
  },

  updWorld() {
    const c = this.ctrl, s = this.s;
    const w = document.getElementById('world');
    if (!w) return;
    const cut = s.cut || 'a';
    const src = (c.cuts && c.cuts[cut]) || c.world;
    if (cut !== this._lastCut) {
      const first = !this._lastCut;
      this._lastCut = cut;
      w.style.backgroundImage = `url(${src})`;
      if (!first) { w.classList.remove('swapping'); void w.offsetWidth; w.classList.add('swapping'); }
    }
    w.classList.remove('tint-ok', 'tint-warn', 'tint-happy');
    w.classList.add('tint-' + (s.tint || 'ok'));
    const ct = document.getElementById('cutTag');
    if (ct) ct.textContent = (c.cutNames && c.cutNames[cut]) || '';
  },

  updHots() {
    const el = document.getElementById('hots'); if (!el) return;
    const hs = (this.ctrl.hots && this.s.cut !== 'e' && this.s.cut !== 'f' && this.s.cut !== 'g') ? this.ctrl.hots(this.s) : [];
    el.innerHTML = hs.map(h => `<button class="hot ${(h.rev || h.x > 60) ? 'rev' : ''} ${h.done ? 'done' : ''} ${h.urgent ? 'urgent' : ''}" style="left:${h.x}%;top:${h.y}%" onclick="SIM.hot('${h.id}')">
        <span class="ring">${h.done ? '✓' : ''}</span><span class="lab">${h.icon ? h.icon + ' ' : ''}${esc(h.label)}</span></button>`).join('');
  },

  updFaces() {
    const el = document.getElementById('simFaces'); if (!el) return;
    if (this.s.turnMode === 'entry' || this.s.turnMode === 'board') { el.innerHTML = ''; return; }
    const fs = this.ctrl.faces ? this.ctrl.faces(this.s) : [];
    el.innerHTML = fs.map(f => {
      const prev = this._lastExpr[f.id];
      const changed = prev && prev !== f.expr;
      this._lastExpr[f.id] = f.expr;
      return `<button class="face-chip ${f.active ? 'active' : ''} ${changed ? 'flip' : ''}" onclick="SIM.face('${f.id}')" aria-label="${esc(f.name)} 3D 얼굴">
        <span class="f-av">${f.pic ? `<img class="f-img" src="${faceSrc(f.pic)}" alt="">` : `<i class="f-emj">${f.em || '🧍'}</i>`}<span class="f-em ${f.tone || ''}">${f.expr}</span></span>
        <span class="f-tx"><b>${esc(f.name)}</b></span>
      </button>`;
    }).join('');
  },

  updHud() {
    const c = this.ctrl, s = this.s;
    const m = document.getElementById('hudMission');
    const goals = c.goals ? c.goals(s) : [];
    let first = -1;
    if (m) m.innerHTML = `<div class="hm-top">⚡ ${esc(c.badge)} · 실전 활동 · ${goals.filter(g => g.done).length}/${goals.length}단계</div>
      <h3>${esc(c.title)}</h3>
      <div class="hm-loc"><span>📍 ${esc(c.loc)}</span><span>🕒 ${esc(c.time)}</span></div>
      <ul class="hud-goals">${goals.map((g, i) => {
        if (!g.done && first < 0) first = i;
        return `<li class="${g.done ? 'done' : (i === first ? 'now' : '')}"><i>${g.done ? '✓' : ''}</i><span>${esc(g.t)}</span></li>`;
      }).join('')}</ul>`;
    const v = document.getElementById('hudVit');
    if (v) {
      const bar = (cls, label, val) => `<div class="vit-row ${val < 40 ? 'low' : ''}"><span class="vl">${label}</span><span class="vbar ${cls}"><i style="width:${Math.max(0, Math.min(100, val))}%"></i></span><span class="vn">${Math.round(val)}</span></div>`;
      v.innerHTML = bar('mood', '❤️ 기분', s.mood) + bar('agree', '🛡️ 안전', s.agree);
    }
    const b = document.getElementById('hudBag');
    if (b) {
      const bag = s.bag || [];
      let slots = '';
      for (let i = 0; i < 4; i++) {
        const it = bag[i];
        slots += it ? `<button class="bag-slot has ${it.pop ? 'pop' : ''}" onclick="SIM.bag(${i})" aria-label="${esc(it.name)}">${it.icon}</button>` : `<span class="bag-slot">·</span>`;
      }
      b.innerHTML = `<div class="bag-t">🎒 단서 가방 <span>${bag.length}/4 · 눌러서 크게 보기</span></div><div class="bag-grid">${slots}</div>`;
      bag.forEach(it => { delete it.pop; });
    }
  },

  updDlg() {
    const wrap = document.getElementById('dlgWrap'); if (!wrap) return;
    const c = this.ctrl, s = this.s;
    const o = c.dlg ? c.dlg(s) : null;
    if (!o) { wrap.innerHTML = ''; return; }
    const faceHtml = o.pic
      ? `<div class="face has-pic ${o.tone || ''}"><img class="face-img" src="${faceSrc(o.pic)}" alt="${esc(o.who || '')} 3D 얼굴"><span class="face-em">${o.expr || '🙂'}</span></div>`
      : `<div class="face ${o.tone || ''}">${o.face || o.av || '🎬'}</div>`;
    const opts = (o.opts || []).map((op, i) => `<button class="dlg-opt" onclick="SIM.pick(${i})">${esc(op.t)}</button>`).join('');
    wrap.innerHTML = `<div class="dlg ${o.kind || 'talk'} ${o.mine ? 'has-mine' : ''}" id="simDlg">
        ${faceHtml}
        <div class="dt">
          <div class="who">${esc(o.who || '')}${o.tag ? ` <em>${esc(o.tag)}</em>` : ''}</div>
          ${o.mine ? `<div class="mine-line"><b>나:</b> ${esc(o.mine)}</div>` : ''}
          <div class="tx">${o.text || ''}</div>
          ${o.tip ? `<div class="tip ${o.tipKind || ''}">${esc(o.tip)}</div>` : ''}
          ${opts ? `<div class="db">${opts}</div>` : ''}
        </div>
      </div>`;
  },

  updDock() {
    const c = this.ctrl, s = this.s;
    const d = c.dock ? c.dock(s) : null;
    const t = document.getElementById('dockTitle'), b = document.getElementById('dockBody'), n = document.getElementById('dockNote');
    if (!t || !b) return;
    if (!d) { t.textContent = '🛡️ 안전 확인 보드'; b.innerHTML = ''; if (n) n.textContent = ''; return; }
    t.textContent = d.title || '🛡️ 안전 확인 보드';
    b.innerHTML = d.body || '';
    if (n) n.textContent = d.note || '';
  },

  /* ---------- clue / bag / modal ---------- */
  hot(id) { Snd.click(); this.giveItem(id); },
  bag(i) {
    const s = this.s, it = (s.bag || [])[i]; if (!it) return;
    Snd.click();
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal({ id: it.id, icon: it.icon, name: it.name }, 'SIM.closeModal()');
  },
  giveItem(id) {
    const c = this.ctrl, s = this.s;
    const def = c.items && c.items[id]; if (!def) return;
    if (!s.bag.some(b => b.id === id)) { s.bag.push({ id: id, icon: def.icon, name: def.name, pop: true }); Snd.pop(); }
    this.refresh();
    document.getElementById('simModal').innerHTML = ITEMVIEW.modal({ id: id, icon: def.icon, name: def.name }, 'SIM.closeModal()');
    if (c.onClue) c.onClue(id);
  },
  closeModal() { Snd.click(); const m = document.getElementById('simModal'); if (m) m.innerHTML = ''; this.refresh(); },

  /* ---------- feedback popups ---------- */
  change(key, d) {
    const s = this.s; if (!s) return;
    const v = Math.max(0, Math.min(100, (s[key] || 0) + d));
    s[key] = v;
  },
  float(text, kind) {
    const el = document.getElementById('floats'); if (!el) return;
    const f = document.createElement('div');
    f.className = 'floatpop ' + (kind || 'up');
    f.textContent = text;
    f.style.left = (36 + Math.random() * 26) + '%';
    f.style.top = (30 + Math.random() * 10) + '%';
    el.appendChild(f);
    setTimeout(() => { try { f.remove(); } catch (e) { /* */ } }, 1500);
  },
  flash(text, kind) {
    const f = document.getElementById('simFlash'); if (!f) return;
    f.className = 'flash show ' + (kind || '');
    f.textContent = text;
    if (this._flashT) clearTimeout(this._flashT);
    this._flashT = setTimeout(() => { f.className = 'flash ' + (kind || ''); }, 2800);
  },
  shake() {
    const d = document.getElementById('simDlg'), w = document.getElementById('world');
    [d, w].forEach(el => { if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } });
  },

  /* ---------- faces ---------- */
  face(id) {
    const c = this.ctrl, s = this.s;
    if (!s) return;
    if (c.onFace) { c.onFace(id); return; }
    Snd.tap();
  },

  /* ---------- stage flow ---------- */
  goExplore() {
    const s = this.s; if (!s) return;
    s.turnMode = 'explore'; s.talk = null;
    this.setCut('b');
    Snd.ping();
    this.flash('👀 단서를 눌러 실물로 크게 확인해요!', 'good');
    this.refresh();
  },
  startTalk() {
    const s = this.s, c = this.ctrl; if (!s) return;
    s.turnMode = 'talk'; s.talk = null;
    this.setCut('c');
    Snd.click();
    this.turn('t1');
  },

  /* ---------- roleplay turn engine ---------- */
  picOf(whoId) {
    const c = this.ctrl, a = (c.actors || []).find(x => x.id === whoId);
    return a ? a.pic : null;
  },
  turn(id) {
    const c = this.ctrl, s = this.s, t = c.turns[id];
    if (!t) { this.enterBoard(); return; }
    s.turnId = id; s.turnMode = 'talk';
    if (t.expr) s.exprs[t.who] = t.expr;
    s.exprs[t.who] = s.exprs[t.who] || '🙂';
    if (s.cut === 'e' || s.cut === 'b') this.setCut('c');
    const a0 = (c.actors || []).find(x => x.id === t.whoId);
    s.talk = { pic: this.picOf(t.whoId), face: a0 && a0.em ? a0.em : '', whoId: t.whoId, who: t.who, expr: s.exprs[t.who], text: t.text, tip: t.tip || '', opts: t.opts, kind: 'talk' };
    this.refresh();
  },
  pick(i) {
    const c = this.ctrl, s = this.s;
    if (!c || !s) return;
    if (c.onPick && c.onPick(i)) return; // custom state handled by controller
    if (s.turnMode === 'entry') { this.goExplore(); return; }
    if (s.turnMode === 'explore') { this.startTalk(); return; }
    this.answer(i);
  },
  answer(i) {
    const c = this.ctrl, s = this.s, t = c.turns[s.turnId];
    if (!t) return;
    if (s.turnMode === 'talk') {
      const o = t.opts[i]; if (!o) return;
      if (o.k === 'good') {
        Snd.heart(); this.change('mood', 10); this.float('+10 ❤️', 'up'); this.change('agree', 5);
        s.exprs[t.who] = o.expr || '😊';
        s.tint = 'happy';
        s.talk = { pic: this.picOf(t.whoId), whoId: t.whoId, who: t.who, expr: s.exprs[t.who], text: o.reply || '좋아!', tip: o.tip || '', opts: null, mine: o.t, kind: 'talk' };
        this.refresh();
        this.after(() => this.nextTurn(t, o), 1400);
      } else {
        Snd.drop(); this.after(() => Snd.err(), 120);
        this.change('mood', -15); this.float('-15 💔', 'down');
        const rx = o.react || {};
        const w = rx.who || t.who, wid = rx.whoId || t.whoId;
        s.exprs[w] = rx.expr || '😤';
        s.tint = 'warn';
        s.mistakes.push(rx.msg || o.t);
        s.repaired = false;
        if (c.cutBad) { s.cutBefore = (s.cut === 'e' ? (s.cutBefore || 'c') : s.cut); this.setCut(c.cutBad); }
        s.turnMode = 'repair';
        s.fixOpts = (o.fix && o.fix.opts) || [];
        const a1 = (c.actors || []).find(x => x.id === wid);
        s.talk = { pic: this.picOf(wid), face: a1 && a1.em ? a1.em : '', whoId: wid, who: w, expr: s.exprs[w], text: rx.text || '…', tip: '앗! ' + (rx.msg || '분위기가 얼어붙었어요!') + ' 수습 대화로 풀어 봐요.', tipKind: 'bad', opts: s.fixOpts, mine: o.t, kind: 'repair', tone: 'bad' };
        this.flash('앗! ' + (rx.msg || '분위기가 얼어붙었어요!') + ' — 수습 대화로 풀어요.', 'bad');
        this.shake();
        this.refresh();
      }
      return;
    }
    if (s.turnMode === 'repair') {
      const o = (s.fixOpts || [])[i]; if (!o) return;
      if (o.k === 'good') {
        if (!s.repaired) { Snd.heart(); this.change('mood', 5); this.float('+5 ❤️', 'up'); s.repaired = true; s.repairedOnce = true; }
        s.exprs[t.who] = o.expr || '🙂';
        s.tint = 'ok';
        if (c.cutBad) this.setCut(s.cutBefore || 'c');
        s.turnMode = 'talk';
        const a2 = (c.actors || []).find(x => x.id === t.whoId);
        s.talk = { pic: this.picOf(t.whoId), face: a2 && a2.em ? a2.em : '', whoId: t.whoId, who: t.who, expr: s.exprs[t.who], text: o.reply || '…', tip: '', opts: null, mine: o.t, kind: 'talk' };
        this.refresh();
        this.after(() => this.nextTurn(t, o), 1400);
      } else {
        Snd.err(); this.change('mood', -5); this.float('-5 💔', 'down');
        s.repaired = false;
        s.talk = Object.assign({}, s.talk, { tip: o.tip || '또 어긋났어요. 수습할 말을 다시 골라요.', tipKind: 'bad' });
        this.flash(o.tip || '또 어긋났어요!', 'bad');
        this.shake();
        this.refresh();
      }
    }
  },
  nextTurn(t, o) {
    const c = this.ctrl, s = this.s;
    const goodNext = (t.opts && t.opts.find(x => x.k === 'good') || {}).next;
    const next = o.next || t.next || goodNext;
    if (next === '@board') { this.enterBoard(); return; }
    if (next === '@end' || !next) { if (c.onAllTurns) c.onAllTurns(); return; }
    if (c.onBeforeTurn && c.onBeforeTurn(next)) return;
    this.turn(next);
  },

  /* ---------- board phase ---------- */
  enterBoard() {
    const c = this.ctrl, s = this.s;
    s.turnMode = 'board';
    s.talk = null;
    if (c.cutBoard) this.setCut(c.cutBoard);
    if (!s.bst) s.bst = BOARD.initState(c.board);
    BOARD.mount(c.board, s.bst, {
      msg: (kind, text, shake) => {
        this.flash(text, kind === 'err' ? 'bad' : kind === 'ok' ? 'good' : '');
        if (shake) this.shake();
      },
      refresh: () => { this.updDock(); },
      done: (msg) => {
        s.turnMode = 'done';
        this.change('agree', 20); this.float('+20 🛡️', 'up'); Snd.fanfare();
        if (window.innerWidth <= 860) { this.dockDown = true; this.applyDock(); }
        this.updDock(); this.updHud();
        if (c.onBoardDone) c.onBoardDone(msg);
      },
    });
    this.flash('🤝 이제 보드에서 직접 조작해요 — 누르거나 끌어다 놓아요!', 'good');
    this.openDock();
    this.refresh();
  },

  /* ---------- result ---------- */
  result(o) {
    Snd.fanfare();
    const s = this.s;
    const rec = {
      stars: o.stars, title: o.title,
      mood: s && s.mood != null ? Math.round(s.mood) : null,
      agree: s && s.agree != null ? Math.round(s.agree) : null,
      at: new Date().toISOString(),
    };
    const prev = L01.sim[this.id];
    const keep = prev && prev.stars > o.stars;
    const saved = keep ? prev : Object.assign({}, prev || {}, rec);
    L01.sim[this.id] = saved;
    lsSet('l01:sim:' + this.id, JSON.stringify(saved));
    document.getElementById('simModal').innerHTML = `<div class="modal"><div class="modal-card result">
      <div class="res-badge">🏆 실전 활동 완료</div>
      <div class="stars">${'★'.repeat(o.stars)}${'☆'.repeat(3 - o.stars)}</div>
      <h2>${esc(o.heading || '실전 활동 완료!')}</h2>
      <div class="rtitle">🏆 ${esc(o.title)}</div>
      <ul class="sum">${o.sum.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="row" style="margin-bottom:8px"><button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button></div>
      <div class="row"><button class="btn ghost" onclick="SIM.restart()">다시 하기</button><button class="btn ghost" onclick="L01.backSim()">목록으로</button></div>
    </div></div>`;
    document.getElementById('simModal').style.pointerEvents = 'auto';
  },

  /* ---------- helpers for controllers ---------- */
  setCut(k) { const s = this.s; if (!s) return; s.cut = k; this.updWorld(); },
  say(o) { const s = this.s; s.talk = o; this.updDlg(); },
  setExpr(who, expr) { if (this.s) this.s.exprs[who] = expr; },
  starsFor(mistakes) { const n = mistakes || 0; return n === 0 ? 3 : n === 1 ? 2 : 1; },

  /* ---------- shared dialogue for entry / explore / board ---------- */
  defaultDlg(c, s) {
    if (s.talk) return s.talk;
    if (s.turnMode === 'entry') {
      return { face: '🎬', who: '상황 안내', tag: (c.cutNames && c.cutNames.a) || '입장',
        text: c.entryText || '지금 이곳에 도착했어요. 먼저 주변을 둘러봐요.',
        tip: '아래 버튼을 누르면 안으로 들어가요', opts: [{ t: '👀 주변 둘러보기 →', k: 'go' }] };
    }
    if (s.turnMode === 'explore') {
      const left = c.cluesLeft ? c.cluesLeft(s) : 0;
      return { face: '🔎', who: '단서 찾기', tag: (c.cutNames && c.cutNames.b) || '단서 확인',
        text: c.exploreText || '무대 위 단서를 눌러 실물로 크게 확인해요.',
        tip: left > 0 ? `아직 못 본 단서가 ${left}개 있어요 — 반짝이는 곳을 눌러 보세요` : '단서를 다 봤어요! 이제 친구들과 이야기해요',
        opts: left > 0 ? null : [{ t: '💬 친구들과 이야기하기 →', k: 'go' }] };
    }
    if (s.turnMode === 'board') {
      return { face: '🤝', who: '안전 확인 보드', tag: (c.cutNames && c.cutNames.f) || '안전 확인 보드',
        text: c.boardText || '보드에서 직접 조작해 안전을 확인해요.',
        tip: '카드를 끌어다 놓거나 눌러서 놓아요', opts: null };
    }
    return null;
  },
};

/* turn builders: G = 좋은 선택, B = 나쁜 선택(+수습 대화) */
window.G = function (t, reply, next, expr) { return { t: t, k: 'good', reply: reply, next: next, expr: expr || '😊' }; };
window.B = function (t, react, fix) {
  return { t: t, k: 'bad', react: react, fix: { opts: [
    { t: fix[0], k: 'good', reply: fix[1], expr: '🙂' },
    { t: fix[2], k: 'bad', tip: fix[3] || '또 어긋났어요. 수습할 말을 다시 골라요.' },
    { t: fix[4], k: 'bad', tip: fix[5] || '또 어긋났어요. 수습할 말을 다시 골라요.' },
  ] } };
};
window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
