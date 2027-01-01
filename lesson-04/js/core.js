/* ============================================================
   4차시 · 예산 안에서 장보기 미션! — core (state, sound, home, stage, result card)
   ============================================================ */
'use strict';
const D = window.L04_DATA;
const L04 = {
  view: 'home', stage: 1, si: 0,
  done: {}, sim: {},
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
function hueBg(h, s = 72, l = 90) { return `hsl(${h} ${s}% ${l}%)`; }
function hueFg(h, s = 52, l = 36) { return `hsl(${h} ${s}% ${l}%)`; }
function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }

/* ---------------- progress ---------------- */
L04.simIds = function () { return (window.L04_SIMS || []).map(s => s.id); };
L04.stageOf = function (id) { return D.stages.find(g => g.ids.indexOf(id) >= 0) || D.stages[0]; };
L04.loadProgress = function () {
  D.sits.forEach(s => { L04.done[s.id] = lsGet('l04:done:' + s.id) === '1'; });
  L04.simIds().forEach(id => {
    const raw = lsGet('l04:sim:' + id);
    let v = null;
    if (raw) { try { v = JSON.parse(raw); } catch (e) { v = null; } }
    L04.sim[id] = v && typeof v === 'object' ? v : null;
  });
};
L04.markDone = function (id) {
  L04.done[id] = true;
  lsSet('l04:done:' + id, '1');
  if (!lsGet('l04:doneAt:' + id)) lsSet('l04:doneAt:' + id, new Date().toISOString());
};
L04.doneCount = function (ids) { return ids.filter(i => L04.done[i]).length; };

/* ---------------- sound (Web Audio API) ---------------- */
const Snd = {
  ctx: null,
  on: lsGet('l04:mute') !== '1',
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  tone(freq, dur, type, vol, delay, slideTo) {
    if (!this.on) return;
    this.unlock();
    const c = this.ctx; if (!c) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.14, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) { /* ignore */ }
  },
  tap() { this.tone(660, 0.05, 'triangle', 0.07); },
  click() { this.tone(420, 0.045, 'sine', 0.08); },
  ping() { this.tone(1318, 0.12, 'sine', 0.14); this.tone(1760, 0.16, 'sine', 0.12, 0.11); this.tone(2093, 0.2, 'sine', 0.09, 0.22); },
  ok() { this.tone(784, 0.12, 'sine', 0.12); this.tone(1046, 0.18, 'sine', 0.11, 0.1); },
  err() { this.tone(220, 0.16, 'sawtooth', 0.09); this.tone(170, 0.22, 'sawtooth', 0.08, 0.12); },
  beep() { this.tone(2100, 0.07, 'square', 0.08); this.tone(2600, 0.06, 'sine', 0.06, 0.05); },
  coin() { this.tone(1320, 0.06, 'triangle', 0.1); this.tone(1760, 0.1, 'triangle', 0.08, 0.05); },
  pop() { this.tone(520, 0.07, 'triangle', 0.09, 0, 900); },
  fanfare() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.11)); this.tone(1568, 0.5, 'sine', 0.1, 0.55); },
  toggle() {
    this.on = !this.on;
    lsSet('l04:mute', this.on ? '0' : '1');
    if (this.on) { this.unlock(); this.click(); }
    document.querySelectorAll('[data-mute]').forEach(b => { b.textContent = this.on ? '🔊' : '🔇'; b.setAttribute('aria-label', this.on ? '소리 끄기' : '소리 켜기'); });
  },
};
function muteBtn(cls) { return `<button class="icon-btn ${cls || ''}" data-mute onclick="Snd.toggle()" aria-label="${Snd.on ? '소리 끄기' : '소리 켜기'}">${Snd.on ? '🔊' : '🔇'}</button>`; }

/* ---------------- router ---------------- */
L04.go = function (view, arg) {
  Snd.click();
  if (typeof RC !== 'undefined' && RC._open) RC.close();
  if (typeof SIT !== 'undefined' && SIT.clearTimers) SIT.clearTimers();
  L04.view = view;
  if (view === 'stage') { L04.stage = +arg; }
  if (view === 'sit') { L04.si = +arg.si; }
  L04.render();
};
L04.home = function () { Snd.click(); if (typeof RC !== 'undefined' && RC._open) RC.close(); if (typeof SIM !== 'undefined' && SIM.stop) SIM.stop(); L04.view = 'home'; L04.render(); };
L04.back = function () { Snd.click(); L04.go('home'); };
L04.backSim = function () { Snd.click(); if (typeof RC !== 'undefined' && RC._open) RC.close(); if (SIM && SIM.stop) SIM.stop(); L04.view = 'home'; L04.render(); };

L04.render = function () {
  window.scrollTo(0, 0);
  if (L04.view === 'home') renderHome();
  else if (L04.view === 'stage') renderStage();
  else if (L04.view === 'sit') SIT.render();
  else if (L04.view === 'sim') SIM.enter(L04.simId);
};

/* ---------------- HOME ---------------- */
function renderHome() {
  L04.loadProgress();
  const total = D.sits.length, dtotal = L04.doneCount(D.sits.map(s => s.id));
  const simIds = L04.simIds();
  const simDone = simIds.filter(id => L04.sim[id]);
  const stCards = D.stages.map(g => {
    const dc = L04.doneCount(g.ids), n = g.ids.length;
    return `<button class="st-card" onclick="L04.go('stage',${g.no})">
      <div class="st-thumb" style="background-image:url(${g.banner})">
        <span class="st-badge">스테이지 ${g.no}</span>
        ${dc === n && n ? '<span class="st-clear">완료 ✓</span>' : ''}
      </div>
      <div class="st-body">
        <h3>${esc(g.name)}</h3>
        <p>${esc(g.sub)}</p>
        <div class="ch-foot"><div class="pbar"><i style="width:${Math.round(dc / n * 100)}%"></i></div><b>${dc}/${n}</b></div>
      </div>
    </button>`;
  }).join('');
  const sims = (window.L04_SIMS || []).map(s => {
    const r = L04.sim[s.id];
    return `<button class="sim-card" onclick="L04.startSim('${s.id}')">
      <div class="sim-thumb" style="background-image:url(${s.thumb})">
        <span class="sim-badge ${r ? 'done' : ''}">${r ? '클리어 ✓' : s.badge}</span>
      </div>
      <div class="sim-body">
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
        ${r ? `<div class="sim-stars">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)} <span style="font-size:12px;color:#7B8794;letter-spacing:0;font-weight:700">${esc(r.title)}</span></div>` : `<span class="chip amber" style="align-self:flex-start">도전해 보세요</span>`}
      </div>
    </button>`;
  }).join('');

  document.getElementById('app').innerHTML = `
  <div class="home">
    <div class="hero">
      <div class="hero-img"></div>
      <button class="icon-btn mute-btn" data-mute onclick="Snd.toggle()" aria-label="소리 켜기/끄기">${Snd.on ? '🔊' : '🔇'}</button>
      <div class="hero-in">
        <div class="hero-kicker">경기온라인학교 · 내일을 여는 독립생활 준비, 실천편</div>
        <h1>4차시 · 예산 안에서 장보기 미션!</h1>
        <p>장보기 메모를 보고, 가격표를 비교하고, 예산 안에서 계산하고 결제하는 연습을 해요.</p>
        <div class="hero-stats">
          <div class="stat"><b>${dtotal}</b>/${total} 상황 연습</div>
          <div class="stat"><b>${simDone.length}</b>/${simIds.length} 실전 시뮬레이션</div>
          <div class="stat">🛒 바구니 · 계산기 · 셀프 계산대</div>
        </div>
        <div class="hero-actions">
          <button class="rc-home-btn" onclick="RC.open()">📊 내 결과 카드</button>
          <a class="hub-home-btn" href="../index.html" aria-label="전체 차시 목록으로">← 전체 차시</a>
        </div>
      </div>
    </div>

    <section class="sec">
      <div class="sec-h"><h2>① 상황 연습</h2><span>스테이지 ${D.stages.length}개 · 전체 ${total}문제</span></div>
      <div class="st-cards">${stCards}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><h2>② 실전 시뮬레이션</h2><span>실전 활동 ${simIds.length}편 · 입구부터 출구까지 1인칭 장보기</span></div>
      <div class="sim-cards">${sims}</div>
    </section>
  </div>`;
  document.documentElement.setAttribute('data-wide', '');
}

/* ---------------- STAGE INTRO ---------------- */
function renderStage() {
  L04.loadProgress();
  const g = D.stages.find(x => x.no === L04.stage) || D.stages[0];
  const dc = L04.doneCount(g.ids);
  const items = g.ids.map((id, i) => {
    const s = D.sits.find(x => x.id === id);
    const done = L04.done[id];
    const idx = D.sits.indexOf(s);
    return `<button class="li ${done ? 'done' : ''}" onclick="L04.openSit(${idx})">
      <span class="li-no">${String(i + 1).padStart(2, '0')}</span>
      <span class="li-txt"><b>${esc(s.title)}${s.relay ? ' <span class="li-relay" title="앞 문제와 이어져요">🔗</span>' : ''}</b><span>${esc(s.goal)} · ${esc(s.med)}</span></span>
      <span class="li-st">${done ? '✓' : '›'}</span>
    </button>`;
  }).join('');
  const un = g.ids.find(id => !L04.done[id]);
  const nextIdx = D.sits.findIndex(x => x.id === (un || g.ids[0]));
  const allDone = dc === g.ids.length;
  document.getElementById('app').innerHTML = `
  <div class="ch-view st-view">
    <div class="top-row">
      <button class="icon-btn" onclick="L04.home()" aria-label="홈으로">‹</button>
      <h2>스테이지 ${g.no} / ${D.stages.length}</h2>
      ${muteBtn('')}
    </div>
    <div class="st-hero" style="background-image:url(${g.banner})">
      <div class="st-hero-in">
        <span class="chip blue">상황 연습 · 스테이지 ${g.no}</span>
        <h1>${esc(g.name)}</h1>
        <p>${esc(g.sub)}</p>
      </div>
    </div>
    <div class="st-intro">
      <div class="st-desc">
        <h3>이런 상황이에요</h3>
        <p>${esc(g.desc)}</p>
        <ul class="st-points">${(g.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      </div>
      <div class="st-prog"><div class="ch-foot"><div class="pbar"><i style="width:${Math.round(dc / g.ids.length * 100)}%"></i></div><b>${dc}/${g.ids.length} 완료</b></div></div>
      <button class="btn st-enter" onclick="L04.openSit(${nextIdx})">${allDone ? '다시 입장하기' : (dc > 0 ? '이어서 입장하기' : '입장하기')} →</button>
      <div class="st-list-h">이 스테이지의 ${g.ids.length}문제 <span>입장하면 이어서 진행돼요</span></div>
      <div class="list">${items}</div>
    </div>
  </div>`;
  document.documentElement.setAttribute('data-wide', '');
}

L04.openSit = function (idx) {
  Snd.click();
  if (typeof RC !== 'undefined' && RC._open) RC.close();
  L04.view = 'sit'; L04.si = idx;
  SIT.open(idx);
};
L04.startSim = function (id) {
  Snd.click();
  if (typeof RC !== 'undefined' && RC._open) RC.close();
  L04.view = 'sim'; L04.simId = id;
  L04.render();
};

window.addEventListener('DOMContentLoaded', () => { L04.loadProgress(); L04.render(); });
document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });

/* ============================================================
   RESULT CARD — 1080×1350 PNG 저장 + #rcLine 한 줄 점수 복사
   ============================================================ */
const RC = {
  _open: false, _ver: 0, _blobUrl: null, _blobVer: -1, _toastT: null,
  root() {
    let r = document.getElementById('rcRoot');
    if (!r) { r = document.createElement('div'); r.id = 'rcRoot'; document.body.appendChild(r); }
    return r;
  },
  name() { return (lsGet('l04:name') || '').trim(); },
  fmt(iso, short) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const h = d.getHours(), ap = h < 12 ? '오전' : '오후', hh = h % 12 || 12;
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (short) return `${d.getMonth() + 1}.${d.getDate()} ${ap} ${hh}:${mm}`;
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${ap} ${hh}:${mm}`;
  },
  agg() {
    L04.loadProgress();
    const total = D.sits.length;
    const done = L04.doneCount(D.sits.map(s => s.id));
    const chapters = D.stages.map(c => ({ no: c.no, name: c.name, short: c.short || c.name, done: L04.doneCount(c.ids), total: c.ids.length }));
    const sims = L04.simIds().map(id => {
      const r = L04.sim[id] || null;
      return {
        id, stars: r ? (r.stars || 0) : 0, title: r ? (r.title || '') : '',
        thrift: r && r.thrift != null ? Math.round(r.thrift) : null,
        manner: r && r.manner != null ? Math.round(r.manner) : null,
        at: r ? (r.at || '') : '',
      };
    });
    let latest = '';
    Object.keys(L04.done).forEach(id => {
      if (!L04.done[id]) return;
      const t = lsGet('l04:doneAt:' + id);
      if (t && (!latest || t > latest)) latest = t;
    });
    sims.forEach(s => { if (s.at && (!latest || s.at > latest)) latest = s.at; });
    return {
      name: this.name(), total, done,
      pct: total ? Math.round(done / total * 100) : 0,
      chapters, sims, simDone: sims.filter(s => s.stars > 0).length, latest,
    };
  },
  stars(n) { n = Math.max(0, Math.min(3, n || 0)); return '★'.repeat(n) + '☆'.repeat(3 - n); },
  line(a) {
    a = a || this.agg();
    const nm = a.name || '이름';
    const fs = a.sims.map(s => s.stars ? `${s.id} ${this.stars(s.stars)}` : `${s.id} 미완료`);
    return `${nm} | 상황 ${a.done}/${a.total} | ${fs.join(' | ')}`;
  },
  statsHtml(a) {
    const chs = a.chapters.map(c => `<div class="rc-ch ${c.done === c.total && c.total ? 'done' : ''}"><i>스테이지 ${c.no}</i><span>${esc(c.name)}</span><b>${c.done}/${c.total}</b></div>`).join('');
    const sims = a.sims.map(s => s.stars
      ? `<div class="rc-sim done"><span class="rc-sim-id">${s.id}</span><div class="rc-sim-b"><div class="rc-sim-t"><span class="rc-stars">${this.stars(s.stars)}</span> ${esc(s.title)}</div><small>절약도 ${s.thrift == null ? '—' : s.thrift} · 예절도 ${s.manner == null ? '—' : s.manner}${s.at ? ' · ' + this.fmt(s.at, true) + ' 완료' : ' · 완료'}</small></div></div>`
      : `<div class="rc-sim"><span class="rc-sim-id">${s.id}</span><div class="rc-sim-b"><div class="rc-sim-t rc-none">미완료</div><small>실전 시뮬레이션에 아직 도전하지 않았어요</small></div></div>`).join('');
    return `<div class="rc-box">
        <h4><span>상황 연습 진행률</span><b>완료 ${a.done} / ${a.total}개 · ${a.pct}%</b></h4>
        <div class="pbar"><i style="width:${a.pct}%"></i></div>
        <div class="rc-chs">${chs}</div>
      </div>
      <div class="rc-box">
        <h4><span>실전 시뮬레이션</span><b>완료 ${a.simDone} / ${a.sims.length}</b></h4>
        <div class="rc-simlist">${sims}</div>
      </div>
      <div class="rc-at">완료 일시 · ${a.latest ? this.fmt(a.latest) : '아직 완료 기록이 없어요'}</div>`;
  },
  open() {
    Snd.click();
    if (typeof SIT !== 'undefined' && SIT.clearTimers) SIT.clearTimers();
    this._open = true;
    document.body.style.overflow = 'hidden';
    this.renderModal();
  },
  close() {
    Snd.click();
    this._open = false;
    const r = document.getElementById('rcRoot'); if (r) r.innerHTML = '';
    document.body.style.overflow = '';
  },
  renderModal() {
    const a = this.agg();
    this.root().innerHTML = `<div class="rc-veil" id="rcVeil" onclick="if(event.target===this)RC.close()">
      <div class="rc-card" role="dialog" aria-modal="true" aria-label="내 결과 카드">
        <div class="rc-top">
          <div><span class="chip blue">📊 내 결과 카드</span><h2>4차시 · 예산 안에서 장보기 미션!</h2></div>
          <button class="icon-btn rc-x" onclick="RC.close()" aria-label="닫기">✕</button>
        </div>
        <div class="rc-main">
          <div class="rc-info">
            <label class="rc-name-l" for="rcName">학생 이름 <span>카드와 파일 이름에 들어가요</span></label>
            <input id="rcName" class="rc-name" type="text" maxlength="16" placeholder="이름을 입력하세요" value="${esc(a.name)}" autocomplete="off" enterkeyhint="done" oninput="RC.setName(this.value)">
            <div class="rc-stats" id="rcStats">${this.statsHtml(a)}</div>
            <div class="rc-linebox" id="rcLineBox">
              <div class="rc-line-h"><span>한 줄 점수</span><em>글을 길게 눌러 복사할 수도 있어요</em></div>
              <textarea id="rcLine" class="rc-line" rows="2" readonly aria-label="한 줄 점수" onclick="this.select()">${esc(this.line(a))}</textarea>
            </div>
          </div>
          <div class="rc-prev">
            <canvas id="rcCanvas" width="1080" height="1350" role="img" aria-label="결과 카드 미리보기"></canvas>
          </div>
        </div>
        <div class="rc-toast" id="rcToast" role="status"></div>
        <div class="rc-foot">
          <button class="btn rc-save" id="rcSave" onclick="RC.save()">🖼️ 결과 카드 이미지 저장</button>
          <button class="btn ghost rc-copy" id="rcCopy" onclick="RC.copy()">📋 한 줄 점수 복사</button>
        </div>
      </div>
    </div>`;
    const ta = document.getElementById('rcLine');
    if (ta) ta.value = this.line(a);
    this.paint();
  },
  setName(v) {
    lsSet('l04:name', v);
    const a = this.agg();
    const st = document.getElementById('rcStats'); if (st) st.innerHTML = this.statsHtml(a);
    const ln = document.getElementById('rcLine'); if (ln) ln.value = this.line(a);
    this.paint();
  },
  paint() {
    const cv = document.getElementById('rcCanvas'); if (!cv) return;
    drawResultCard(cv, this.agg());
    const ver = ++this._ver;
    try {
      cv.toBlob(b => {
        if (!b || ver !== this._ver) return;
        if (this._blobUrl) { try { URL.revokeObjectURL(this._blobUrl); } catch (e) { /* ignore */ } }
        this._blobUrl = URL.createObjectURL(b); this._blobVer = ver;
      }, 'image/png');
    } catch (e) { this._blobVer = -1; }
  },
  toast(msg, good) {
    const el = document.getElementById('rcToast'); if (!el) return;
    el.textContent = msg;
    el.className = 'rc-toast show' + (good ? '' : ' warn');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => { el.className = 'rc-toast'; }, 3600);
  },
  save() {
    const cv = document.getElementById('rcCanvas'); if (!cv) return;
    const nm = (this.name() || '학생').replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || '학생';
    let url = null;
    if (this._blobUrl && this._blobVer === this._ver) url = this._blobUrl;
    else { try { url = cv.toDataURL('image/png'); } catch (e) { url = null; } }
    if (!url) { this.toast('이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.', false); return; }
    const a = document.createElement('a');
    a.href = url; a.download = `4차시_결과카드_${nm}.png`; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { try { a.remove(); } catch (e) { /* ignore */ } }, 2000);
    Snd.ok();
    this.toast('✓ 결과 카드 이미지를 저장했어요. 다운로드·공유 창에서 저장하세요.', true);
  },
  copy() {
    // Pickle 앱 화면(특히 아이폰)은 자동 복사 기능을 막는다. 글상자 선택 + execCommand 복사만 사용.
    const txt = this.line();
    const ta = document.getElementById('rcLine');
    const box = document.getElementById('rcLineBox');
    if (ta) { ta.value = txt; try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); } catch (e) { /* ignore */ } }
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (e) { copied = false; }
    if (copied) {
      Snd.ok();
      if (box) box.classList.remove('flash');
      this.toast('✓ 한 줄 점수를 복사했어요: ' + txt, true);
      return;
    }
    Snd.tap();
    if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
    this.toast('한 줄 점수를 선택했어요. 길게 눌러 ‘복사’를 눌러 주세요.', false);
  },
  chapterDone(no) {
    const c = D.stages.find(x => x.no === +no); if (!c) return;
    const a = this.agg();
    this._open = true;
    document.body.style.overflow = 'hidden';
    this.root().innerHTML = `<div class="rc-veil cd-veil" onclick="if(event.target===this)RC.close()">
      <div class="rc-card cd-card" role="dialog" aria-modal="true" aria-label="스테이지 ${c.no} 완료">
        <div class="cd-emoji">🎉</div>
        <span class="chip blue">스테이지 ${c.no} 완료</span>
        <h2>${esc(c.name)}</h2>
        <p>상황 연습 ${c.ids.length}문제를 모두 해냈어요!</p>
        <div class="cd-prog"><div class="pbar"><i style="width:${a.pct}%"></i></div><b>상황 연습 ${a.done} / ${a.total} · 실전 ${a.simDone}/${a.sims.length}</b></div>
        <div class="cd-btns">
          <button class="btn" onclick="RC.open()">📊 내 결과 카드 저장하기</button>
          <button class="btn ghost" onclick="RC.close()">계속하기</button>
        </div>
      </div>
    </div>`;
    Snd.ping();
  },
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && RC._open) RC.close(); });

/* ---------- canvas card (1080 × 1350, 외부 라이브러리 없음) ---------- */
const RC_FONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
const RC_TITLE_FONT = '"Jua","Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
function _rcRR(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function _rcFit(c, text, weight, size, fam, maxW, min) {
  let s = size;
  for (;;) {
    c.font = `${weight} ${s}px ${fam}`;
    if (c.measureText(text).width <= maxW || s <= (min || 14)) return s;
    s -= 2;
  }
}
function drawResultCard(cv, a) {
  const c = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  c.save();
  c.textBaseline = 'alphabetic';

  /* background — coral orange theme */
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFEBDC'); bg.addColorStop(0.5, '#FFF7F1'); bg.addColorStop(1, '#F2F4F7');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(234,88,12,.10)'; c.beginPath(); c.arc(1040, 30, 240, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(0,180,147,.08)'; c.beginPath(); c.arc(30, 1340, 200, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(245,165,36,.12)'; c.beginPath(); c.arc(1000, 1310, 150, 0, Math.PI * 2); c.fill();

  /* header pill */
  const pillTxt = '경기온라인학교 · 독립생활 실천편';
  c.font = `800 25px ${RC_FONT}`; c.textAlign = 'left';
  const pw = c.measureText(pillTxt).width + 52;
  c.fillStyle = 'rgba(255,255,255,.92)'; _rcRR(c, 64, 56, pw, 52, 26); c.fill();
  c.strokeStyle = '#FBD3B3'; c.lineWidth = 2; _rcRR(c, 64, 56, pw, 52, 26); c.stroke();
  c.fillStyle = '#C2410C'; c.fillText(pillTxt, 90, 91);

  /* title */
  c.fillStyle = '#191F28'; c.font = `800 68px ${RC_TITLE_FONT}`;
  _rcFit(c, '4차시 · 예산 안에서 장보기 미션!', 800, 68, RC_TITLE_FONT, 760, 36);
  c.fillText('4차시 · 예산 안에서 장보기 미션!', 62, 194);

  /* emblem — shopping basket */
  {
    const ex = 866, ey = 64, es = 150;
    const eg = c.createLinearGradient(ex, ey, ex + es, ey + es);
    eg.addColorStop(0, '#FB923C'); eg.addColorStop(1, '#EA580C');
    c.fillStyle = eg; _rcRR(c, ex, ey, es, es, 46); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.arc(ex + 75, ey + 62, 26, Math.PI, Math.PI * 2); c.stroke();
    c.fillStyle = '#fff'; _rcRR(c, ex + 32, ey + 60, 86, 58, 14); c.fill();
    c.fillStyle = '#EA580C';
    [52, 75, 98].forEach(dx => { _rcRR(c, ex + dx - 3, ey + 72, 6, 34, 3); c.fill(); });
    c.lineCap = 'butt';
  }

  /* name */
  c.textAlign = 'left';
  c.fillStyle = '#7B8794'; c.font = `800 24px ${RC_FONT}`;
  c.fillText('학생 이름', 66, 262);
  const nm = (a.name || '').trim();
  const shown = nm || '이름 미입력';
  _rcFit(c, shown, 800, 64, RC_FONT, nm ? 600 : 840, 34);
  c.fillStyle = nm ? '#191F28' : '#A8B1BC';
  c.fillText(shown, 64, 336);
  if (nm) {
    const nx = 64 + c.measureText(shown).width + 12;
    c.fillStyle = '#4E5968'; c.font = `800 36px ${RC_FONT}`;
    c.fillText('님의 결과 카드', nx, 336);
  }

  /* progress panel */
  const PX = 64, PY = 376, PW = 952, PH = 330;
  c.save();
  c.shadowColor = 'rgba(25,31,40,.10)'; c.shadowBlur = 28; c.shadowOffsetY = 10;
  c.fillStyle = '#fff'; _rcRR(c, PX, PY, PW, PH, 36); c.fill();
  c.restore();

  const rcx = PX + 36 + 94, rcy = PY + 162, rr = 90;
  c.lineWidth = 22; c.strokeStyle = '#F0E3D8'; c.beginPath(); c.arc(rcx, rcy, rr, 0, Math.PI * 2); c.stroke();
  if (a.pct > 0) {
    const rg = c.createLinearGradient(rcx - rr, rcy - rr, rcx + rr, rcy + rr);
    rg.addColorStop(0, '#FB923C'); rg.addColorStop(1, '#EA580C');
    c.strokeStyle = rg; c.lineCap = 'round';
    c.beginPath(); c.arc(rcx, rcy, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, a.pct / 100)); c.stroke();
    c.lineCap = 'butt';
  }
  c.textAlign = 'center';
  c.fillStyle = '#191F28'; c.font = `800 46px ${RC_FONT}`; c.fillText(a.pct + '%', rcx, rcy + 10);
  c.fillStyle = '#7B8794'; c.font = `800 22px ${RC_FONT}`; c.fillText('달성률', rcx, rcy + 44);

  const RX = 336;
  c.textAlign = 'left';
  c.fillStyle = '#7B8794'; c.font = `800 26px ${RC_FONT}`;
  c.fillText(`상황 연습 ${a.total}개`, RX, PY + 64);
  c.fillStyle = '#EA580C'; c.font = `800 76px ${RC_FONT}`;
  c.fillText(String(a.done), RX, PY + 144);
  const dw = c.measureText(String(a.done)).width;
  c.fillStyle = '#4E5968'; c.font = `800 44px ${RC_FONT}`;
  c.fillText(`/ ${a.total}`, RX + dw + 10, PY + 144);
  const fw = c.measureText(`/ ${a.total}`).width;
  c.fillStyle = '#7B8794'; c.font = `800 26px ${RC_FONT}`;
  c.fillText('개 완료', RX + dw + 10 + fw + 12, PY + 144);
  /* stage grid (6 스테이지 · 2열 × 3행) */
  {
    const GX = RX, CW = 318, CH = 46, GAPX = 12, GY = PY + 164;
    a.chapters.forEach((ch, i) => {
      const cx = GX + (i % 2) * (CW + GAPX), cy = GY + Math.floor(i / 2) * CH;
      const full = ch.done === ch.total && ch.total > 0;
      c.fillStyle = full ? '#00B493' : (ch.done > 0 ? '#EA580C' : '#C3CBD6');
      _rcRR(c, cx, cy + 1, 34, 24, 8); c.fill();
      c.fillStyle = '#fff'; c.font = `800 15px ${RC_FONT}`; c.textAlign = 'center';
      c.fillText('S' + ch.no, cx + 17, cy + 19);
      c.textAlign = 'left';
      const nm2 = ch.short || ch.name;
      const fs = _rcFit(c, nm2, 800, 20, RC_FONT, CW - 40 - 54, 13);
      c.font = `800 ${fs}px ${RC_FONT}`;
      c.fillStyle = full ? '#00876F' : '#191F28';
      c.fillText(nm2, cx + 40, cy + 20);
      c.textAlign = 'right'; c.font = `800 20px ${RC_FONT}`;
      c.fillStyle = full ? '#00876F' : '#4E5968';
      c.fillText(`${ch.done}/${ch.total}`, cx + CW, cy + 20);
      const by = cy + 29, bh = 8;
      c.fillStyle = '#F0E9E2'; _rcRR(c, cx, by, CW, bh, 4); c.fill();
      if (ch.done > 0) {
        c.fillStyle = full ? '#00B493' : '#EA580C';
        _rcRR(c, cx, by, Math.max(bh, CW * ch.done / ch.total), bh, 4); c.fill();
      }
    });
  }

  /* sim panel (5편) */
  const SY = 730, SH = 350;
  c.save();
  c.shadowColor = 'rgba(25,31,40,.10)'; c.shadowBlur = 28; c.shadowOffsetY = 10;
  c.fillStyle = '#fff'; _rcRR(c, 64, SY, 952, SH, 36); c.fill();
  c.restore();
  c.textAlign = 'left'; c.fillStyle = '#191F28'; c.font = `800 30px ${RC_FONT}`;
  c.fillText('실전 시뮬레이션', 98, SY + 54);
  {
    const ct = `완료 ${a.simDone} / ${a.sims.length}`;
    c.font = `800 24px ${RC_FONT}`;
    const cw = c.measureText(ct).width + 40, cx0 = 980 - cw, cy0 = SY + 22;
    c.fillStyle = '#FFF2E8'; _rcRR(c, cx0, cy0, cw, 42, 21); c.fill();
    c.fillStyle = '#C2410C'; c.textAlign = 'center'; c.fillText(ct, cx0 + cw / 2, cy0 + 29);
  }
  {
    const x0 = 98, w = 884, rh = 46, gap = 5, ty0 = SY + 80;
    a.sims.forEach((s, i) => {
      const y = ty0 + i * (rh + gap);
      const done = s.stars > 0;
      c.fillStyle = done ? '#FFF8F3' : '#F6F7FA';
      _rcRR(c, x0, y, w, rh, 14); c.fill();
      c.strokeStyle = done ? '#FBD3B3' : '#E6E9EF'; c.lineWidth = 2; _rcRR(c, x0, y, w, rh, 14); c.stroke();
      c.fillStyle = done ? '#EA580C' : '#C3CBD6';
      _rcRR(c, x0 + 10, y + 9, 54, 28, 9); c.fill();
      c.fillStyle = '#fff'; c.font = `800 17px ${RC_FONT}`; c.textAlign = 'center';
      c.fillText(s.id, x0 + 37, y + 29);
      c.textAlign = 'left'; c.font = `800 25px ${RC_FONT}`;
      for (let k = 0; k < 3; k++) {
        const on = k < s.stars;
        c.fillStyle = on ? '#F5A524' : '#CFD6DF';
        c.fillText(on ? '★' : '☆', x0 + 72 + k * 27, y + 32);
      }
      c.fillStyle = done ? '#191F28' : '#9AA4B0';
      const tt = done ? s.title : '아직 미완료';
      const fs2 = _rcFit(c, tt, 800, 21, RC_FONT, 400, 14);
      c.font = `800 ${fs2}px ${RC_FONT}`;
      c.fillText(tt, x0 + 164, y + 31);
      if (done) {
        let px = x0 + w - 10;
        const py = y + 10, ph = 26;
        c.font = `800 17px ${RC_FONT}`;
        const mk = (label, val, bgc, fg) => {
          if (val == null) return;
          const t = `${label} ${val}`;
          const tw = c.measureText(t).width + 20;
          px -= tw;
          c.fillStyle = bgc; _rcRR(c, px, py, tw, ph, 8); c.fill();
          c.fillStyle = fg; c.textAlign = 'left'; c.fillText(t, px + 10, py + 19);
          px -= 6;
        };
        mk('예절', s.manner, '#FFF4DE', '#8A5A00');
        mk('절약', s.thrift, '#E3F8F4', '#00876F');
      }
    });
  }

  /* footer */
  c.textAlign = 'left';
  c.fillStyle = '#7B8794'; c.font = `800 24px ${RC_FONT}`;
  c.fillText(a.latest ? '완료 일시' : '기록 시각', 66, 1136);
  c.fillStyle = '#191F28'; c.font = `800 38px ${RC_FONT}`;
  c.fillText(a.latest ? RC.fmt(a.latest) : RC.fmt(new Date().toISOString()), 64, 1190);
  c.fillStyle = '#7B8794'; c.font = `800 24px ${RC_FONT}`;
  c.fillText('예산을 지키고, 꼼꼼하게 계산하고, 영수증을 챙겨요', 66, 1298);

  /* stamp / badge */
  const allDone = a.done === a.total && a.simDone === a.sims.length;
  const stCol = allDone ? '#E0404A' : '#EA580C';
  c.save();
  c.translate(920, 1204); c.rotate(-0.16);
  c.globalAlpha = 0.92; c.strokeStyle = stCol; c.fillStyle = stCol;
  c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 92, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 76, 0, Math.PI * 2); c.stroke();
  c.textAlign = 'center';
  c.font = `800 22px ${RC_FONT}`; c.fillText('4차시', 0, -30);
  c.font = `800 34px ${RC_FONT}`; c.fillText(allDone ? '도전 완료' : ((a.done + a.simDone) > 0 ? '도전 중' : '도전 시작'), 0, 10);
  c.font = `800 16px ${RC_FONT}`; c.fillText('장보기 미션', 0, 42);
  c.restore();
  c.restore();
}
