/* ============================================================
   SITUATION PLAYER (11차시) — 상황을 보고 알맞은 대처를 고르면
   그대로 오른쪽 전화에서 직접 해 보는 체험형
   · 1단계: 알맞은 대처 고르기 (오른쪽 전화는 잠시 기다려요)
   · 2단계: 고른 대로 오른쪽 전화를 직접 조작해요.
     - 수신: 초록 버튼을 밀거나 눌러 받기 / 키패드 DTMF 발신 / 빨간 버튼으로 종료 / 번호 차단·신고
     - 통화 중: 말할 문장 선택(.cs-tray) · 메모지 빈칸 채우기 · 가방 특징 카드 고르기
     - 왼쪽에는 지금 필요한 것만 자연스럽게 보여요 (메모지 · 가방 카드 · 연락처/영수증 · 통화 내용)
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "T01": { src: "img/sit-T01.jpg", alt: "거실에서 울리는 전화를 받으려는 지훈" },
  "T02": { src: "img/sit-T02.jpg", alt: "통화하며 메모지에 받아 적는 지훈" },
  "T03": { src: "img/sit-T03.jpg", alt: "메모한 내용을 되짚어 확인하는 지훈" },
  "T04": { src: "img/sit-T04.jpg", alt: "전화를 받고 놀라는 지훈 (일정이 바뀌었다는 소식)" },
  "T05": { src: "img/sit-T05.jpg", alt: "통화하며 기존 메모를 고쳐 적는 지훈" },
  "T06": { src: "img/sit-T06.jpg", alt: "바뀐 일정을 손가락으로 짚어 확인하는 지훈" },
  "T07": { src: "img/w-f02n.jpg", alt: "버스 안에서 휴대전화를 보는 지훈" },
  "T08": { src: "img/sit-T08.jpg", alt: "버스 안에서 급히 전화로 늦는 사정을 말하는 지훈" },
  "T09": { src: "img/sit-T09.jpg", alt: "버스 안에서 전화를 마치며 고개 숙여 인사하는 지훈" },
  "T10": { src: "img/sit-T10.jpg", alt: "카페 앞에서 영수증과 폰을 들고 망설이는 지훈" },
  "T11": { src: "img/w-f03bag.jpg", alt: "카페 테이블 위 검은 가방과 노란 키링" },
  "T12": { src: "img/sit-T12.jpg", alt: "저녁 거리에서 통화하며 시계를 보는 지훈" },
  "T13": { src: "img/sit-T13.jpg", alt: "낯선 번호의 전화를 의심스럽게 보는 지훈" },
  "T14": { src: "img/sit-T14.jpg", alt: "전화로 단호히 거절하며 손바닥을 내미는 지훈" },
  "T15": { src: "img/sit-T15.jpg", alt: "통화를 끊고 휴대전화를 누르는 지훈" },
  "T16": { src: "img/w-f05.jpg", alt: "길가에 넘어진 친구 옆에서 휴대전화를 든 지훈" },
  "T17": { src: "img/w-f05w.jpg", alt: "다친 친구 곁에 앉아 119와 통화하는 지훈" },
  "T18": { src: "img/sit-T18.jpg", alt: "다친 친구 어깨에 손을 얹고 통화하며 기다리는 지훈" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const SIT_ICONS = {
  phoneIn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 3.4c.9-.8 2.3-.7 3.1.3l1.4 1.8c.8.9.6 2.2-.3 3l-.9.8a12.4 12.4 0 0 0 4.7 4.7l.8-.9c.8-.9 2.1-1 3-.3l1.8 1.4c1 .8 1.1 2.2.3 3.1l-1 1.1c-1.3 1.4-3.4 1.8-5.3.9-3.5-1.6-7-5.1-8.6-8.6-.9-1.9-.5-4 .9-5.3l1.1-1z"/><path d="M16.5 3.2a5.2 5.2 0 0 1 4.3 4.3M16.8 6.2a2.2 2.2 0 0 1 1.6 1.6"/></svg>',
  phoneOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 3.4c.9-.8 2.3-.7 3.1.3l1.4 1.8c.8.9.6 2.2-.3 3l-.9.8a12.4 12.4 0 0 0 4.7 4.7l.8-.9c.8-.9 2.1-1 3-.3l1.8 1.4c1 .8 1.1 2.2.3 3.1l-1 1.1c-1.3 1.4-3.4 1.8-5.3.9-3.5-1.6-7-5.1-8.6-8.6-.9-1.9-.5-4 .9-5.3l1.1-1z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11.2a6.5 6.5 0 0 0 13 0"/><path d="M12 17.7V21M8.5 21h7"/></svg>',
  memo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="3" width="15" height="18" rx="3"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5"/></svg>',
  keypad: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7"/><circle cx="17" cy="6" r="1.7"/><circle cx="7" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="17" cy="12" r="1.7"/><circle cx="7" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7"/><circle cx="17" cy="18" r="1.7"/></svg>',
  end: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 14.2c4.8-4.6 12.8-4.6 17.6 0l-2.3 2.2c-.6.6-1.5.7-2.2.2l-1.6-1.1a2 2 0 0 0-2.2 0l-1.4 1.1c-.6.5-1.5.4-2.1-.2l-2.3-2.2z"/></svg>',
  block: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 19.6 5.8v5.6c0 4.5-3.1 8.2-7.6 9.5-4.5-1.3-7.6-5-7.6-9.5V5.8L12 2.8z"/><path d="M6.9 6.5 17.1 17"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 8.4V7a4.5 4.5 0 0 1 9 0v1.4"/><rect x="4.2" y="8.4" width="15.6" height="12.4" rx="3.6"/><path d="M9.4 13.6h5.2"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>'
};

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0,
  timers: [], _ringInt: null, _tickInt: null, _waitInt: null,
  says: [], C: null, stage: null, view: null,

  clearTimers() {
    this.timers.forEach(t => clearTimeout(t)); this.timers = [];
    if (this._ringInt) { clearInterval(this._ringInt); this._ringInt = null; }
    if (this._tickInt) { clearInterval(this._tickInt); this._tickInt = null; }
    if (this._waitInt) { clearInterval(this._waitInt); this._waitInt = null; }
  },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    if (window.PV11) PV11.reset();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0;
    const a = s.act || {};
    this.says = a.say ? (Array.isArray(a.say) ? a.say : [a.say]) : [];
    const C = {
      view: a.accept ? 'incoming' : (a.dial ? 'dial' : 'incall'),
      accepted: false, connected: !a.accept && !a.dial, connecting: false,
      sec: 0, speaker: false, mute: false,
      dialDigits: '', cap: '', capWho: '', mine: false,
      capOn: true, capReplay: false,
      sayIdx: 0, said: this.says.map(() => false),
      log: [],
      paper: a.paper ? a.paper.fields.map(f => ({
        k: f.k, label: f.label, a: f.a, v: f.val || '', fixed: !!f.fixed, ok: !!f.fixed, opts: f.opts || []
      })) : null,
      paperDone: false, pField: -1, pMsg: '',
      bag: a.bag ? a.bag.groups.map(g => ({
        k: g.k, opts: g.opts.map(o => ({ t: o.t, ok: !!o.ok, fb: o.fb || '' })), pick: -1, done: false
      })) : null,
      bagDone: false, bagSpoke: false, bagMsg: '',
      waiting: false, waitDone: false, waitLeft: 0,
      ended: false, blocked: false, reported: false,
      cui: 'ended', cconfirm: '',
      err: ''
    };
    if (C.connected && s.phone && s.phone.caption) C.log.push({ who: 'them', text: s.phone.caption });
    this.C = C;
    this.render();
  },

  /* ================= 소지품(단서) 크게 보기 ================= */
  clueItems() {
    const ph = (this.sit && this.sit.phone) || {};
    const out = [];
    if (ph.view === 'contacts' && ph.rows) out.push({ icon: '📒', kind: 'contact', name: '연락처', title: '연락처', rows: ph.rows, img: 'img/c-f02-contact.jpg' });
    if (ph.view === 'receipt' && ph.receipt) {
      const rc = ph.receipt, lines = rc.lines || [];
      out.push({ icon: '🧾', kind: 'receipt', name: '영수증', shop: rc.shop, lines: lines.slice(0, 2), label: lines[2] || '매장 번호', num: rc.num, img: 'img/c-f03-receipt.jpg' });
    }
    if (ph.view === 'clue' && ph.clue) out.push({ icon: '📋', kind: 'situation', name: ph.clue.title || '지금 상황', title: ph.clue.title || '지금 상황', rows: ph.clue.rows || [], img: 'img/w-f05.jpg', caption: '차가 다니는 길가예요. 친구를 안전한 인도로 옮긴 뒤 119에 전화해요.' });
    (this.sit.clues || []).forEach(c => { if (out.findIndex(x => x.clueId && x.clueId === c.clueId) < 0) out.push(c); });
    return out;
  },
  clue(i) {
    const it = this.clueItems()[i]; if (!it) return;
    Snd.click();
    const m = document.getElementById('sitModal');
    if (m) m.innerHTML = clueZoomHtml(it, 'SIT.closeClue');
  },
  closeClue() {
    Snd.click();
    const m = document.getElementById('sitModal');
    if (m) m.innerHTML = '';
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv" id="svRoot">
      <header class="sv-top">
        <button class="back" onclick="L11.go('stage',${g.no})">‹ 스테이지</button>
        <div class="sv-prog"><div class="pbar"><i style="width:${Math.round((gp + 1) / g.ids.length * 100)}%"></i></div><span>스테이지 ${g.no} · ${gp + 1}/${g.ids.length}</span></div>
        <div class="sv-ch">${esc(g.story)} · 전체 ${total}문제 중 ${this.idx + 1}번</div>
        <button class="icon-btn" data-mute onclick="Snd.toggle()" aria-label="소리">${Snd.on ? '🔊' : '🔇'}</button>
      </header>
      <main class="sv-main">
        <section class="sv-left">
          <div class="q-card">
            <div class="q-main">
              <div class="q-info">
                <div class="q-chips"><span class="chip blue">Q · ${esc(s.id)}</span><span class="chip gray">${esc(s.med)}</span><span class="chip amber">${esc(s.goal)}</span></div>
                <div class="q-text">${esc(s.q)}</div>
              </div>
              <figure class="q-scene">${sitSceneHtml(s)}</figure>
            </div>
          </div>
          <div class="relay-tag">📞 이어지는 통화 · <b>${esc(g.story)}</b><span class="relay-steps">${g.ids.map((id, i) => `<i class="${i < gp ? 'done' : (i === gp ? 'on' : '')}"></i>`).join('')}</span><span style="margin-left:auto">${gp + 1}/${g.ids.length}</span></div>
          ${this.clueItems().length ? `<div class="sv-bag" id="svBag"><span class="sv-bag-t">🎒 소지품<small>눌러서 크게 보기</small></span>${this.clueItems().map((it, i) => `<button class="sv-bag-it" onclick="SIT.clue(${i})">${it.icon} ${esc(it.name)}</button>`).join('')}${(s.act && s.ebp) ? '<button class="sv-bag-it pv-open" id="pvOpenBtn" onclick="PV11.open(SIT.sit)">🎬 화면 미리보기 · 대본</button>' : ''}</div>` : ((s.act && s.ebp) ? `<div class="sv-bag" id="svBag"><button class="sv-bag-it pv-open" id="pvOpenBtn" onclick="PV11.open(SIT.sit)">🎬 화면 미리보기 · 대본</button></div>` : '')}
          <div class="step-bar" id="stepBar"></div>
          <div class="sv-opts" id="svOpts"></div>
          <div class="fb-slot" id="fbSlot"></div>
          ${s.tip ? `<details class="teacher-tip"><summary>👩‍🏫 교사용 지도 팁</summary><p>${esc(s.tip)}${s.tipSrc ? `<small>${esc(s.tipSrc)}</small>` : ''}</p></details>` : ''}
        </section>
        <section class="sv-dock">
          <div class="sv-phone" id="svPhone"></div>
          <div class="sv-note" id="svNote">📱 오른쪽 휴대전화를 직접 눌러 조작해요</div>
        </section>
      </main>
      <div id="sitModal"></div>
    </div>`;
    this.layout();
    window.onresize = () => this.layout();
    this.renderLeft();
    this.renderPhone();
    this.setFb({ kind: 'hint', text: '오른쪽 전화 화면을 보고, 왼쪽 카드에서 알맞은 대처를 골라요.' });
    if (this.step === 1) {
      if (this.sit.phone.view === 'incoming') this.startRing();
    }
  },
  layout() {
    if (window.innerWidth <= 860) { document.documentElement.style.removeProperty('--svdock'); return; }
    const avail = window.innerHeight - 54 - 14 - 30;
    document.documentElement.style.setProperty('--svdock', Math.round(avail * 9 / 19.2) + 'px');
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    const root = document.getElementById('svRoot');
    if (this.step === 1) {
      if (root) root.classList.remove('is-act');
      bar.style.display = '';
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>상황을 보고 알맞은 대처를 고르세요</b><span class="sb-d">오른쪽 전화는 잠시 기다려요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      if (root) root.classList.add('is-act');
      bar.style.display = 'none';
      opts.innerHTML = this.step2Html();
      requestAnimationFrame(() => { const l = document.getElementById('trList'); if (l) l.scrollTop = l.scrollHeight; });
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    let vis = '';
    if (o.vis && o.vis.k === 'ic') vis = `<span class="vis"><span class="icb">${SIT_ICONS[o.vis.ic] || ''}</span></span>`;
    return `<button class="opt${o.vis ? ' has-vis' : ''}" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span>${vis}</button>`;
  },

  /* 2단계 왼쪽 — 지금 필요한 것만 자연스럽게 */
  step2Html() {
    const s = this.sit, a = s.act || {}, C = this.C;
    const next = this.nextStep();
    let html = '';
    if (a.ctxClues && a.ctxClues.length) html += this.ctxCluesHtml(a.ctxClues);
    if (next === 'memo') html += this.paperHtml();
    else if (next === 'bag') html += this.bagHtml();
    else if (C.view === 'incoming' || C.view === 'connecting') html += this.callerCardHtml();
    else if (C.view === 'dial') html += this.dialRefHtml();
    else html += this.transcriptHtml();
    return html;
  },
  ctxCluesHtml(ids) {
    const items = this.clueItems();
    const cards = ids.map(id => {
      const i = items.findIndex(it => it.clueId === id); if (i < 0) return '';
      const it = items[i];
      return `<button class="ctx-card" onclick="SIT.clue(${i})">${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}">` : ''}<span>${esc(it.icon || '📌')} ${esc(it.name)}</span></button>`;
    }).join('');
    return cards ? `<div class="ctx-row">${cards}</div>` : '';
  },
  callerCardHtml() {
    const c = this.caller();
    const bad = !!c.bad;
    return `<div class="kv-card ${bad ? 'bad' : ''}">
      <div class="kv-av">${esc(c.av || '?')}</div>
      <b>${esc(c.name || '모르는 번호')}</b>
      <span class="kv-num">${esc(c.num || '')}</span>
      ${c.sub ? `<span class="kv-sub">${esc(c.sub)}</span>` : ''}
      <span class="kv-bell">📳 전화가 울려요</span>
    </div>`;
  },
  dialRefHtml() {
    const s = this.sit, a = s.act || {}, items = this.clueItems();
    const it = items[0];
    if (!it) return this.transcriptHtml();
    const zbtn = `<button class="ref-z" onclick="SIT.clue(0)">🔍 크게 보기</button>`;
    if (it.kind === 'contact') {
      const want = String(a.dial || '');
      const rows = (it.rows || []).map(r => {
        const num = String(r.sub || '').replace(/[^0-9]/g, '');
        const on = !!num && num === want;
        return `<div class="ref-row ${on ? 'on' : ''}"><span class="rr-av">${esc(r.ic || String(r.name || '?').slice(0, 1))}</span><span class="rr-t"><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span>${on ? '<em>이 번호로!</em>' : ''}</div>`;
      }).join('');
      return `<div class="ref-card"><div class="ref-h"><span>📒 연락처</span>${zbtn}</div><div class="ref-rows">${rows}</div></div>`;
    }
    if (it.kind === 'receipt') {
      return `<div class="ref-card"><div class="ref-h"><span>🧾 영수증</span>${zbtn}</div>
        <div class="ref-rcp"><b>${esc(it.shop || '')}</b>${(it.lines || []).map(l => `<span>${esc(l)}</span>`).join('')}<div class="ref-num"><small>${esc(it.label || '매장 번호')}</small><b>${esc(it.num || '')}</b></div></div></div>`;
    }
    const rows = (it.rows || []).map(r => `<div class="ref-row on"><span class="rr-av">${esc(r.ic || '•')}</span><span class="rr-t"><b>${esc(r.name)}</b><small>${esc(r.sub || '')}</small></span></div>`).join('');
    return `<div class="ref-card"><div class="ref-h"><span>📋 ${esc(it.title || '지금 상황')}</span>${zbtn}</div><div class="ref-rows">${rows}</div>${it.caption ? `<div class="ref-tip">${esc(it.caption)}</div>` : ''}</div>`;
  },
  transcriptHtml() {
    const C = this.C, c = this.caller();
    if (!C.log.length) return `<div class="tr-card"><div class="tr-h">📞 통화 내용</div><div class="tr-empty">아직 나눈 말이 없어요.</div></div>`;
    const rows = C.log.map(m => m.who === 'me'
      ? `<div class="tr-row me"><span class="tr-who">나</span><div class="tr-bub">${esc(m.text)}</div></div>`
      : `<div class="tr-row them"><span class="tr-who">${esc(c.name || '상대')}</span><div class="tr-bub">${esc(m.text)}</div></div>`).join('');
    return `<div class="tr-card"><div class="tr-h">📞 통화 내용</div><div class="tr-list" id="trList">${rows}</div></div>`;
  },

  /* ---------- 메모지 (빈칸 채우기 · 고치기) ---------- */
  paperHtml() {
    const s = this.sit, a = s.act || {}, C = this.C, mm = a.paper || {};
    const rows = (C.paper || []).map((f, i) => {
      const open = C.pField === i;
      const cls = ['mp-field', f.v ? 'filled' : 'empty', f.ok ? 'ok' : '', open ? 'open' : '', f.fixed ? 'fixed' : ''].join(' ');
      const chips = (open && !f.ok && !f.fixed) ? `<div class="mp-chips">${(f.opts || []).map((o, j) => `<button class="mp-chip" onclick="SIT.paperPick(${i},${j})">${esc(o)}</button>`).join('')}</div>` : '';
      return `<button class="${cls}" onclick="SIT.paperTap(${i})">
          <span class="mp-k">${esc(f.label)}</span>
          <span class="mp-v">${f.v ? esc(f.v) : '눌러서 적기'}</span>
          ${f.ok && !f.fixed ? '<span class="mp-ok">✓</span>' : ''}
        </button>${chips}`;
    }).join('');
    return `<div class="mp-card ${C.paperDone ? 'done' : ''} ${mm.edit ? 'edit' : ''}">
      <div class="mp-top">
        <span class="mp-ico">📝</span><b>${esc(mm.title || '통화 중 메모')}</b>
        <small>${esc(mm.hint || '')}</small>
      </div>
      <div class="mp-paper">${rows}</div>
      <div class="mp-foot">
        <button class="mp-listen ${C.capReplay ? 'on' : ''}" onclick="SIT.replayCaption()">${C.capReplay ? '🔊 듣는 중…' : '🔁 다시 듣기'}</button>
        <span class="mp-stamp ${C.paperDone ? 'on' : ''}">${mm.edit ? '고쳤어요' : '적었어요'} ✓</span>
      </div>
    </div>`;
  },
  paperTap(i) {
    const C = this.C, a = this.sit.act || {}, mm = a.paper || {};
    if (!C.paper || C.paperDone) return;
    const f = C.paper[i]; if (!f) return;
    if (f.fixed || f.ok) {
      Snd.tap();
      C.pMsg = mm.edit
        ? (f.fixed ? `${f.label}은 그대로예요.` : `${f.label}은 이미 맞게 고쳤어요.`)
        : `${f.label}은 이미 잘 적었어요.`;
      this.setFb({ kind: 'hint', text: C.pMsg });
      return;
    }
    Snd.click();
    C.pField = (C.pField === i) ? -1 : i; C.pMsg = '';
    if (C.pField >= 0) this.setFb({ kind: 'hint', text: `${f.label} 칸에 들어갈 말을 아래에서 골라요.` });
    this.renderLeft();
  },
  paperPick(i, j) {
    const C = this.C, a = this.sit.act || {}, mm = a.paper || {};
    const f = C.paper && C.paper[i]; if (!f) return;
    const raw = (mm.fields[i] && mm.fields[i].opts) || [];
    const o = raw[j]; if (o == null) return;
    if (o === f.a) {
      f.v = o; f.ok = true; C.pField = -1; C.pMsg = '';
      Snd.ok(); Snd.tone(160, 0.1, 'square', 0.09);
      const done = C.paper.every(x => x.ok);
      if (done) { this.paperFinish(); }
      else {
        this.renderLeft();
        this.setFb({ kind: 'ok', text: `${f.label}: ‘${o}’ 잘 적었어요!` });
      }
    } else {
      Snd.err();
      const old = mm.fields[i].val || '';
      C.pMsg = mm.edit
        ? (old && o === old ? `‘${o}’은 바뀌기 전 내용이에요. 바뀐 내용으로 고쳐요.` : `‘${o}’이 아니에요. 다시 들어 보고 고쳐요.`)
        : `‘${o}’이 아니에요. 🔁 다시 듣기를 눌러 확인해요.`;
      const card = document.querySelector('.mp-card');
      if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
      this.setFb({ kind: 'err', text: C.pMsg });
      this.renderLeft();
    }
  },
  paperFinish() {
    const a = this.sit.act || {}, C = this.C, mm = a.paper || {};
    C.paperDone = true; C.pField = -1; C.pMsg = '';
    const vals = {}; (C.paper || []).forEach(f => { vals[f.k] = f.v; });
    const lines = (mm.save || []).map(t => String(t).replace(/\{(\w+)\}/g, (m, k) => vals[k] || ''));
    if (lines.length) L11.setMemo(lines.join('\n'));
    Snd.ok(); Snd.tone(150, 0.12, 'square', 0.1); Snd.tone(110, 0.18, 'square', 0.08, 0.09);
    this.renderLeft(); this.renderPhone();
    this.setFb({ kind: 'ok', text: mm.edit ? '바뀐 내용으로 메모를 다 고쳤어요!' : '메모지를 다 채웠어요!', sub: lines.length ? lines.join(' · ').slice(0, 64) : '' });
    this.later(() => {
      if (this.C !== C) return;
      this.updPhone();
      if (this.nextStep() !== 'say') this.checkDone();
    }, 1500);
  },
  replayCaption() {
    const C = this.C, s = this.sit;
    if (!C || !s.phone || !s.phone.caption) return;
    if (C.capReplay) return;
    C.capReplay = true; C.capOn = true; Snd.ping();
    this.renderPhone(); this.renderLeft();
    this.later(() => {
      if (this.C !== C) return;
      C.capReplay = false; this.renderPhone(); this.renderLeft();
      if (this.nextStep() === 'memo') this.scheduleMemHide();
    }, 3600);
  },
  scheduleMemHide() {
    const C = this.C;
    C.capOn = true; C.capReplay = false;
    this.later(() => {
      if (this.C !== C || this.step !== 2 || C.paperDone) return;
      if (this.nextStep() !== 'memo' || C.capReplay) return;
      C.capOn = false; this.renderPhone();
    }, 5000);
  },
  focusPaper() {
    const C = this.C; if (this.nextStep() !== 'memo' || C.paperDone) return;
    Snd.tap();
    const el = document.querySelector('.mp-card');
    if (el) {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
      try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* */ }
      this.later(() => { try { el.classList.remove('pulse'); } catch (e) { /* */ } }, 1100);
    }
  },

  /* ---------- 가방 특징 카드 ---------- */
  bagHtml() {
    const s = this.sit, a = s.act || {}, C = this.C, bg = a.bag || {};
    const rows = (C.bag || []).map((g, gi) => `<div class="bg-row">
        <span class="bg-k">${esc(g.k)}</span>
        <div class="bg-opts">${g.opts.map((o, oi) => `<button class="bg-o ${g.pick === oi ? 'on' : ''}" onclick="SIT.bagPick(${gi},${oi})">${esc(o.t)}</button>`).join('')}</div>
      </div>`).join('');
    const all = (C.bag || []).every(g => g.done);
    const picked = (C.bag || []).filter(g => g.pick >= 0).map(g => g.opts[g.pick].t);
    const phrase = all ? `‘${esc(bg.say || '')}’` : (picked.length ? picked.map(t => `<em>${esc(t)}</em>`).join(' ') : '카드를 고르면 여기에 말이 만들어져요');
    return `<div class="bg-card">
      <div class="bg-top"><span>👜</span><b>${esc(bg.title || '가방 특징 카드')}</b><small>${esc(bg.hint || '')}</small></div>
      <div class="bg-rows">${rows}</div>
      <div class="bg-phrase ${all ? 'on' : ''}">${phrase}</div>
      <button class="bg-say ${all ? 'go' : ''}" ${all ? '' : 'disabled'} onclick="SIT.bagSay()">🎙️ 이렇게 말하기</button>
    </div>`;
  },
  bagPick(gi, oi) {
    const C = this.C, a = this.sit.act || {}, g = C.bag && C.bag[gi];
    if (!g || g.done || C.bagDone) return;
    const o = g.opts[oi]; if (!o) return;
    if (o.ok) {
      g.pick = oi; g.done = true; C.bagMsg = '';
      Snd.ok();
      const all = C.bag.every(x => x.done);
      this.renderLeft();
      if (all) { Snd.ping(); this.setFb({ kind: 'ok', text: '가방 특징 카드를 다 골랐어요! 이제 ‘이렇게 말하기’를 눌러요.' }); }
      else this.setFb({ kind: 'ok', text: `${g.k}: ‘${o.t}’ 맞아요!` });
    } else {
      Snd.err();
      C.bagMsg = o.fb || '다시 확인해요.';
      const card = document.querySelector('.bg-card');
      if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
      this.setFb({ kind: 'err', text: C.bagMsg });
      this.renderLeft();
    }
  },
  bagSay() {
    const C = this.C, a = this.sit.act || {}, bg = a.bag || {};
    if (!C.bag || !C.bag.every(x => x.done) || C.bagSpoke) return;
    C.bagSpoke = true; C.bagDone = true;
    C.mine = true; C.cap = bg.say; C.capWho = '나';
    C.log.push({ who: 'me', text: bg.say });
    Snd.ok(); this.updPhone();
    this.setFb({ kind: 'ok', text: '잘 말했어요! 상대가 대답해요…' });
    this.later(() => {
      if (this.C !== C) return;
      C.mine = false; C.cap = bg.reply || '네, 알겠어요.'; C.capWho = this.caller().name;
      C.log.push({ who: 'them', text: C.cap });
      Snd.ping(); this.updPhone();
      this.later(() => { this.afterReply(); }, 600);
    }, 900);
  },

  /* ================= right column: real phone ================= */
  renderPhone() {
    const el = document.getElementById('svPhone');
    if (!el) return;
    el.innerHTML = phoneShell(this.phoneHtml(), { id: 'svScreen', scrCls: this.isDark() ? 'dark' : '' });
    const note = document.getElementById('svNote');
    if (note) note.textContent = this.step === 2 ? this.cue() : '📱 오른쪽 휴대전화를 직접 눌러 조작해요';
    requestAnimationFrame(() => scrollPhone('svScreen'));
  },
  phoneHtml() { return this.step === 1 ? this.step1PhoneHtml() : this.step2PhoneHtml(); },
  cue() {
    const s = this.sit, a = s.act || {}, C = this.C, next = this.nextStep();
    if (C.view === 'ended') return a.report ? '🚫 번호를 차단하고 신고해요' : '📵 통화가 끝났어요';
    if (C.view === 'incoming') return '📳 받기 버튼을 밀거나 눌러요';
    if (C.view === 'connecting') return '⏳ 연결 중…';
    if (C.view === 'dial') return '⌨️ 키패드로 번호를 눌러요';
    if (C.waiting) return '⏳ 끊지 말고 기다려요';
    if (next === 'memo') return '📝 메모지 빈칸을 채워요';
    if (next === 'bag') return '👜 가방 특징 카드를 골라요';
    if (next === 'say') return '🎙️ 말할 문장을 골라요';
    if (next === 'end') return '📵 빨간 버튼을 눌러 끊어요';
    return '📱 휴대전화를 직접 눌러요';
  },
  isDark() {
    if (this.step === 1) return this.sit.phone.view === 'incoming' || this.sit.phone.view === 'incall';
    const v = this.C.view;
    return v === 'incoming' || v === 'incall' || v === 'connecting' || v === 'ended' || v === 'dial';
  },
  caller() {
    const ph = this.sit.phone, a = this.sit.act || {};
    /* 발신 전화(연락처·영수증·메모 화면에서 시작)는 상대 정보가 act.caller 에 있다 → 통화 중 '상대'로 보이지 않게 이어받는다 */
    return ph.caller || a.caller || { name: '상대', num: '', sub: '', av: '?', hue: 205 };
  },
  step1PhoneHtml() {
    const ph = this.sit.phone, c = this.caller();
    const t = ph.time || '2:12', b = ph.batt;
    this.view = ph.view;
    if (ph.view === 'incoming') return callIncomingHtml(c, { time: t, batt: b, onAccept: 'SIT.locked()', onDecline: 'SIT.locked()' });
    if (ph.view === 'incall') return callActiveHtml(c, {
      time: t, batt: b, timer: fmtTimer(ph.sec || 0), caption: ph.caption,
      captionWho: c.name, memoPrev: ph.memoPreview ? L11.getMemo() : '',
      extra: `<div class="wait-bar" style="width:100%;margin-top:4%">🔒 왼쪽에서 알맞은 대처를 고르면 여기서 직접 해볼 수 있어요</div>`
    });
    if (ph.view === 'contacts') return clueScreenHtml({ type: 'contacts', data: { rows: ph.rows }, time: t, batt: b });
    if (ph.view === 'receipt') return clueScreenHtml({ type: 'receipt', data: ph.receipt, time: t, batt: b });
    return clueScreenHtml({ type: 'clue', data: ph.clue, time: t, batt: b });
  },
  waitHtml() {
    const a = this.sit.act || {}, C = this.C, w = a.wait || {};
    return `<div class="cs-119">
      <b>📞 ${esc(w.title || '끊지 말고 기다려요')}</b>
      <span>${esc(w.sub || '구급대가 곧 도착해요')} · <em id="waitLeft">${C.waitLeft}초</em></span>
      <div class="dots"><i></i><i></i><i></i></div>
    </div>`;
  },
  step2PhoneHtml() {
    const s = this.sit, a = s.act || {}, C = this.C, c = this.caller();
    const ph = s.phone, t = ph.time || '2:12', b = ph.batt;
    const next = this.nextStep();
    if (C.view === 'incoming') return callIncomingHtml(c, { time: t, batt: b, onAccept: 'SIT.acceptCall()', onDecline: 'SIT.declineCall()', slide: true });
    if (C.view === 'dial') return callDialerHtml({
      time: t, batt: b, digits: C.dialDigits, onKey: 'SIT.dialKey', onDel: 'SIT.dialDel()', onCall: 'SIT.dialCall()',
      contact: ph.contactName || '', hint: '번호를 누르고 초록색 발신 버튼을 눌러요'
    });
    if (C.view === 'connecting') return callConnectingHtml(c, { time: t, batt: b, onCancel: 'SIT.cancelDial()' });
    if (C.view === 'ended') {
      const cf = C.cconfirm === 'spam'
        ? { title: '스팸으로 신고하고 차단할까요?', text: '이 번호를 스팸으로 신고하고 차단하면 전화와 문자를 받지 않아요.', label: '차단하기' }
        : (C.cconfirm === 'block' ? { title: '이 번호를 차단할까요?', text: '차단하면 이 번호로부터 전화와 문자를 받지 않아요.', label: '차단하기' } : null);
      return callEndedHtml(c, {
        time: t, batt: b, dur: fmtDur(C.sec), blocked: C.blocked, reported: C.reported,
        ui: C.cui, confirm: cf, stamp: '오늘 오후 ' + (ph.time || t),
        onInfo: (a.block || a.report) ? 'SIT.openCallDetail()' : '',
        onBack: 'SIT.backCallLog()',
        onBlock: (a.block && !C.blocked) ? "SIT.askCallAction('block')" : '',
        onSpam: (a.block && a.report && !(C.blocked && C.reported)) ? "SIT.askCallAction('spam')" : '',
        onCancelConfirm: 'SIT.cancelCallConfirm()',
        onConfirm: 'SIT.confirmCallAction()'
      });
    }
    /* incall */
    let cap = C.cap || (C.connected ? (ph.caption || '') : '');
    let capQuiet = '';
    if (C.capReplay) { cap = ph.caption || cap; }
    else if (next === 'memo' && !C.capOn && !C.mine) { cap = ''; capQuiet = '🔁 말이 지나갔어요 · 메모지에서 다시 듣기'; }
    let tray = '';
    if (next === 'say' && this.says.length) {
      const sy = this.says[C.sayIdx] || { opts: [] };
      tray = sayTrayHtml({ title: sy.label || '무슨 말을 할까요?', sub: sy.hint || '', opts: sy.opts, onPick: 'SIT.sayPick' });
    }
    return callActiveHtml(c, {
      time: t, batt: b, timer: fmtTimer(C.sec),
      caption: cap, captionWho: C.capReplay ? c.name : (C.mine ? '나' : c.name), mine: C.capReplay ? false : C.mine,
      capQuiet: capQuiet,
      speaker: C.speaker, mute: C.mute,
      onSpeaker: 'SIT.toggleSpeaker()', onMute: 'SIT.toggleMute()',
      onMemo: (a.paper && !C.paperDone) ? 'SIT.focusPaper()' : '',
      onEnd: a.end ? 'SIT.endCall()' : '',
      memoDone: C.paperDone,
      next: next, endRing: next === 'end',
      memoPrev: ph.memoPreview ? L11.getMemo() : '',
      extra: C.waiting ? this.waitHtml() : '',
      tray: tray, sheet: ''
    });
  },

  /* ================= timers & sound loop ================= */
  startTimer() {
    if (this._tickInt) return;
    this._tickInt = setInterval(() => {
      if (!this.C || this.C.view !== 'incall') return;
      this.C.sec++;
      const el = document.getElementById('callTimer');
      if (el) el.textContent = fmtTimer(this.C.sec);
    }, 1000);
  },
  startRing() {
    if (this._ringInt) return;
    const ping = () => { if (this.C && this.C.view === 'incoming') Snd.ring(); };
    this.later(ping, 350);
    this._ringInt = setInterval(ping, 2400);
  },

  /* ================= step 1: pick ================= */
  locked() {
    Snd.err();
    this.setFb({ kind: 'err', text: '왼쪽에서 알맞은 대처를 먼저 골라요.' });
  },
  pick(i) {
    if (this.step !== 1) return;
    const s = this.sit, o = s.opts[i], C = this.C;
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      if (C.view === 'incall') { C.cap = s.phone.caption || ''; C.capWho = this.caller().name; C.mine = false; }
      if (el) el.classList.add('correct');
      this.renderLeft(); this.renderPhone();
      const phEl = document.querySelector('#svPhone .phone'); if (phEl) phEl.classList.add('wake');
      this.setFb({ kind: 'ok', text: '정답이에요!', sub: s.goal });
      const next = this.nextStep();
      if (next === 'memo') this.scheduleMemHide();
      if (C.view === 'incoming') this.startRing();
      if (C.connected) this.startTimer();
      /* NCAEP povvideo+script: 키패드 입력 전, 1인칭 미리보기와 통화 대본을 먼저 연다 */
      if (s.act && s.ebp && window.PV11) {
        this.later(() => { if (SIT.sit === s && SIT.step === 2 && !SIT.finished) PV11.open(s, { auto: true }); }, 420);
      }
      if (window.innerWidth <= 860 && next !== 'memo' && next !== 'bag') {
        const ph = document.getElementById('svPhone');
        if (ph) this.later(() => { try { ph.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* */ } }, 90);
      }
    } else {
      this.wrongCount++; Snd.err();
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.setFb({ kind: 'err', text: o.fb || s.retry, sub: '다시 골라 보세요!' });
      this.shakePhone();
    }
  },

  /* ================= step 2: call actions ================= */
  allSaid() { return this.C.said.every(Boolean); },
  nextStep() {
    const a = this.sit.act || {}, C = this.C;
    if (a.paper && !C.paperDone && a.memoFirst) return 'memo';
    if (a.bag && !C.bagDone) return 'bag';
    if (!this.allSaid()) return 'say';
    if (a.paper && !C.paperDone) return 'memo';
    if (a.wait && !C.waitDone) return 'wait';
    return a.end ? 'end' : '';
  },
  shakePhone() { const p = document.querySelector('#svPhone .phone'); if (p) { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); } },
  updPhone() { this.renderPhone(); this.renderLeft(); },

  acceptCall() {
    const C = this.C; if (this.step !== 2 || C.view !== 'incoming') return;
    if (this._ringInt) { clearInterval(this._ringInt); this._ringInt = null; }
    Snd.connect();
    C.accepted = true; C.connected = true; C.view = 'incall';
    C.cap = this.sit.phone.caption || ''; C.capWho = this.caller().name; C.mine = false;
    if (C.cap) C.log.push({ who: 'them', text: C.cap });
    this.startTimer();
    this.updPhone();
    this.later(() => { Snd.ping(); }, 500);
    this.later(() => { this.checkDone(); }, 900);
  },
  declineCall() {
    if (this.step !== 2 || this.C.view !== 'incoming') return;
    Snd.err(); this.C.err = '1';
    this.setFb({ kind: 'err', text: this.sit.retry || '저장된 분의 전화예요. 받아요.', sub: '다시 골라 보세요!' });
    this.shakePhone();
  },
  dialKey(k) {
    if (this.C.view !== 'dial') return;
    Snd.dtmf(k);
    if (this.C.dialDigits.length >= 13) return;
    this.C.dialDigits += k;
    this.renderPhone();
  },
  dialDel() {
    if (this.C.view !== 'dial') return;
    Snd.tap(); this.C.dialDigits = this.C.dialDigits.slice(0, -1); this.renderPhone();
  },
  cancelDial() {
    if (this.C.view !== 'connecting') return;
    Snd.hangup(); this.C.view = 'dial'; this.C.connecting = false;
    this.setFb({ kind: 'hint', text: '발신을 취소했어요. 번호를 다시 확인해요.' });
    this.updPhone();
  },
  dialCall() {
    const s = this.sit, a = s.act || {}, C = this.C;
    if (C.view !== 'dial') return;
    if (!C.dialDigits) { Snd.err(); this.setFb({ kind: 'err', text: '키패드로 번호를 먼저 눌러요.' }); this.shakePhone(); return; }
    if (a.dial && C.dialDigits !== a.dial) {
      Snd.err();
      const msg = (a.wrongNums && a.wrongNums[C.dialDigits]) || '번호가 달라요. 왼쪽 화면의 번호를 다시 확인해요.';
      C.dialDigits = '';
      this.setFb({ kind: 'err', text: msg, sub: '다시 눌러 보세요!' });
      this.renderPhone(); this.shakePhone();
      return;
    }
    Snd.ringback();
    C.view = 'connecting'; C.connecting = true;
    this.renderPhone();
    this.setFb({ kind: 'hint', text: '연결 중이에요… 뚜— 뚜—' });
    this.later(() => {
      if (!this.C || this.C.view !== 'connecting') return;
      C.view = 'incall'; C.connecting = false; C.connected = true;
      C.cap = s.phone.caption || ''; C.capWho = this.caller().name; C.mine = false;
      if (C.cap) C.log.push({ who: 'them', text: C.cap });
      Snd.connect(); this.startTimer(); this.updPhone();
      this.later(() => { Snd.ping(); }, 450);
      this.later(() => { this.checkDone(); }, 950);
    }, 1300);
  },
  toggleSpeaker() { if (this.C.view !== 'incall') return; Snd.click(); this.C.speaker = !this.C.speaker; this.renderPhone(); },
  toggleMute() { if (this.C.view !== 'incall') return; Snd.click(); this.C.mute = !this.C.mute; this.renderPhone(); },

  sayPick(i) {
    const C = this.C, sy = this.says[C.sayIdx]; if (!sy || C.view !== 'incall') return;
    const op = sy.opts[i]; if (!op) return;
    if (!op.ok) {
      Snd.err(); this.shakePhone();
      this.setFb({ kind: 'err', text: op.fb || '다시 골라 보세요.', sub: '🎙️ 다시 말해요!' });
      return;
    }
    Snd.ok();
    C.said[C.sayIdx] = true; C.sayIdx++;
    C.mine = true; C.cap = op.t; C.capWho = '나';
    C.log.push({ who: 'me', text: op.t });
    this.updPhone();
    this.setFb({ kind: 'ok', text: '잘 말했어요! 상대가 대답해요…' });
    this.later(() => {
      if (!this.C || this.C.view !== 'incall') return;
      C.mine = false; C.cap = sy.reply || '네, 알겠어요.'; C.capWho = this.caller().name;
      C.log.push({ who: 'them', text: C.cap });
      Snd.ping(); this.updPhone();
      this.later(() => { this.afterReply(); }, 550);
    }, 900);
  },
  afterReply() {
    const a = this.sit.act || {}, C = this.C;
    if (a.wait && this.allSaid() && (!a.paper || C.paperDone) && (!a.bag || C.bagDone) && !C.waitDone && !C.waiting) { this.startWait(); return; }
    this.checkDone();
  },
  startWait() {
    const a = this.sit.act || {}, C = this.C, w = a.wait || {};
    C.waiting = true; C.waitLeft = w.sec || 3;
    Snd.siren();
    this.updPhone();
    this.setFb({ kind: 'hint', text: w.sub ? `${w.sub} — 전화를 끊지 말고 기다려요.` : '전화를 끊지 말고 기다려요.' });
    if (this._waitInt) clearInterval(this._waitInt);
    this._waitInt = setInterval(() => {
      if (!this.C || !this.C.waiting) { clearInterval(this._waitInt); this._waitInt = null; return; }
      this.C.waitLeft--;
      const el = document.getElementById('waitLeft'); if (el) el.textContent = Math.max(0, this.C.waitLeft) + '초';
      if (this.C.waitLeft <= 0) {
        clearInterval(this._waitInt); this._waitInt = null;
        this.C.waiting = false; this.C.waitDone = true;
        Snd.ping();
        this.later(() => { if (this.C !== C) return; this.updPhone(); this.complete(); }, 500);
      }
    }, 1000);
  },

  endCall() {
    const s = this.sit, a = s.act || {}, C = this.C;
    if (C.view !== 'incall') return;
    if (!this.allSaid() || (a.paper && !C.paperDone) || (a.bag && !C.bagDone) || C.waiting) {
      Snd.err();
      this.setFb({ kind: 'err', text: '아직 할 말이 남았어요. 화면 아래 말할 문장을 골라요.' });
      this.shakePhone(); return;
    }
    Snd.hangup();
    if (this._tickInt) { clearInterval(this._tickInt); this._tickInt = null; }
    C.ended = true; C.view = 'ended';
    this.updPhone();
    if (a.block) {
      this.setFb({ kind: 'hint', text: a.report ? '통화를 끊었어요. 최근 기록에서 번호 옆 ⓘ를 눌러 차단·스팸 신고해요.' : '통화를 끊었어요. 최근 기록에서 번호 옆 ⓘ를 눌러 차단해요.' });
    } else {
      this.later(() => { this.complete(); }, 500);
    }
  },
  /* 통화 종료 후: 최근 기록 → ⓘ 통화 상세 → 차단/스팸 신고 → 확인 팝업 */
  openCallDetail() {
    const C = this.C; if (!C || C.view !== 'ended') return;
    Snd.click(); C.cui = 'detail'; C.cconfirm = ''; this.renderPhone();
  },
  backCallLog() {
    const C = this.C; if (!C || C.view !== 'ended') return;
    Snd.click(); C.cui = 'ended'; C.cconfirm = ''; this.renderPhone();
  },
  askCallAction(kind) {
    const C = this.C; if (!C || C.view !== 'ended') return;
    Snd.click(); C.cconfirm = kind; this.renderPhone();
  },
  cancelCallConfirm() {
    const C = this.C; if (!C) return;
    Snd.tap(); C.cconfirm = ''; this.renderPhone();
  },
  confirmCallAction() {
    const C = this.C, a = this.sit.act || {};
    if (!C || C.view !== 'ended' || !C.cconfirm) return;
    const kind = C.cconfirm; C.cconfirm = '';
    if (kind === 'spam') { C.blocked = true; C.reported = true; }
    else C.blocked = true;
    Snd.ok(); this.renderPhone();
    this.setFb({ kind: 'hint', text: (C.blocked && C.reported) ? '스팸으로 신고하고 차단했어요.' : (C.blocked ? '번호를 차단했어요. 이제 스팸으로 신고해요.' : '스팸으로 신고했어요.') });
    this.later(() => { this.afterEndAction(); }, 450);
  },
  afterEndAction() {
    const C = this.C, a = this.sit.act || {};
    if (!C.blocked) return;
    if (a.report && !C.reported) return;
    if (this.finished) return;
    this.complete();
  },

  checkDone() {
    if (this.finished) return;
    const a = this.sit.act || {}, C = this.C;
    if (a.end || a.wait) return;
    if (this.allSaid() && (!a.paper || C.paperDone) && (!a.bag || C.bagDone)) this.complete();
  },

  /* ================= finish ================= */
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    if (this._ringInt) { clearInterval(this._ringInt); this._ringInt = null; }
    if (this._tickInt) { clearInterval(this._tickInt); this._tickInt = null; }
    this.renderLeft();
    const wasDone = !!L11.done[s.id];
    L11.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L11.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L11.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
    }
  },

  setFb(fb) {
    const slot = document.getElementById('fbSlot');
    if (!slot) return;
    slot.innerHTML = `<div class="fb ${fb.kind}" id="fbBar">
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt">${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
      ${fb.next ? `<button class="btn" id="nextBtn" ${this.finished ? '' : 'disabled'} onclick="SIT.next()">${this.nextLabel()}</button>` : ''}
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
      L11.go('stage', g.no);
    }
  }
};
