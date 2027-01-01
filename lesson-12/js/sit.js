/* ============================================================
   SITUATION PLAYER v2 — 왼쪽: 질문·토스형 보기 / 오른쪽: 실제 폰
   1단계: 알맞은 대처 고르기 → 2단계: 오른쪽 폰에서 직접 해보기
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "A01": { src: "img/sit-A01.jpg", alt: "공방 작업대에서 폰을 보며 고민하는 지훈" },
  "A01B": { src: "img/sit-A01B.jpg", alt: "공방에서 문자에 인용 답장하는 지훈" },
  "S09": { src: "img/sit-S09.jpg", alt: "공방 문 앞에서 도착 알림 문자를 보내려는 지훈" },
  "A02": { src: "img/sit-A02.jpg", alt: "학교 복도에서 영상제 게시물 앞에 선 지훈" },
  "S07": { src: "img/sit-S07.jpg", alt: "촬영 장비실에서 대여 안내판과 폰을 보는 지훈" },
  "S07B": { src: "img/sit-S07B.jpg", alt: "저녁 책상에서 바뀐 약속 문자를 보는 지훈" },
  "B03": { src: "img/sit-B03.jpg", alt: "날짜 없는 안내문 앞에서 머리를 긁적이는 지훈" },
  "S02": { src: "img/sit-S02.jpg", alt: "도서관에서 책을 두고 날짜 투표 화면을 보는 지훈" },
  "B02": { src: "img/sit-B02.jpg", alt: "책상 위 자료들 사이에서 보낼 파일을 고르는 지훈" },
  "B02B": { src: "img/sit-B02B.jpg", alt: "파일이 안 열린다며 경고 화면을 보는 지훈" },
  "S03": { src: "img/sc-f03-laptop.jpg", alt: "노트북의 녹음 파일을 확인하는 지훈 (방송실)" },
  "B04": { src: "img/sit-B04.jpg", alt: "책 세 권 중 두 권을 들고 정정 답장을 쓰는 지훈" },
  "B07": { src: "img/sit-B07.jpg", alt: "폰 키보드의 마이크 버튼을 누르며 말하는 지훈" },
  "B01": { src: "img/sit-B01.jpg", alt: "공방에서 재료를 세며 답장하는 지훈" },
  "E01": { src: "img/sit-E01.jpg", alt: "폰 속 웃는 이모티콘을 보며 환하게 웃는 지훈" },
  "C08": { src: "img/sit-C08.jpg", alt: "밤 11시 방에서 폰을 들고 망설이는 지훈" },
  "C08B": { src: "img/sit-C08B.jpg", alt: "아침 교실에서 공손히 인사 답장을 보내는 지훈" },
  "C05": { src: "img/sit-C05.jpg", alt: "같은 광고 문자가 반복된 폰을 지친 표정으로 보는 지훈" },
  "S05": { src: "img/sit-S05.jpg", alt: "모르는 사람의 초대 메시지를 의심스레 보는 지훈" },
  "S08": { src: "img/sit-S08.jpg", alt: "처음 받은 번호의 문자를 조심스레 보는 지훈" },
  "C02": { src: "img/sit-C02.jpg", alt: "게임 패드 옆에서 인증번호 요구를 보는 지훈" },
  "C02B": { src: "img/sit-C02B.jpg", alt: "링크와 숫자 요구에 단호한 표정으로 폰을 보는 지훈" },
  "C07": { src: "img/sit-C07.jpg", alt: "현관 앞 택배 상자 옆에서 배송 문자를 의심하는 지훈" },
  "C01": { src: "img/sit-C01.jpg", alt: "노트북 화면 속 체육관 친구 사진을 걱정스레 보는 지훈" },
  "S06": { src: "img/sit-S06.jpg", alt: "단체방의 놀리는 글에 상처받은 지훈" },
  "S06B": { src: "img/sit-S06B.jpg", alt: "선생님 곁에서 안심하고 폰을 든 지훈" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

const SIT_ICONS = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.5 11.2a6.5 6.5 0 0 0 13 0"/><path d="M12 17.7V21M8.5 21h7"/></svg>',
  kbmic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="5.6" width="14.6" height="11" rx="2.6"/><circle cx="5.9" cy="9" r=".95" fill="currentColor" stroke="none"/><circle cx="9.2" cy="9" r=".95" fill="currentColor" stroke="none"/><circle cx="12.5" cy="9" r=".95" fill="currentColor" stroke="none"/><path d="M5.8 12.6h6.2"/><rect x="17.6" y="4.4" width="4" height="6.6" rx="2"/><path d="M16.7 11.2a3.4 3.4 0 0 0 6.8 0M20.1 14.6v2.4M18.3 17h3.6"/></svg>',
  emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="8.8" cy="10" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.2" cy="10" r="1.15" fill="currentColor" stroke="none"/><path d="M8.3 14.3a4.6 4.6 0 0 0 7.4 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.8v8.4M7.8 12h8.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.4" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.6" r="1.9"/></svg>',
  block: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 19.6 5.8v5.6c0 4.5-3.1 8.2-7.6 9.5-4.5-1.3-7.6-5-7.6-9.5V5.8L12 2.8z"/><path d="M6.9 6.5 17.1 17"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 8.4V7a4.5 4.5 0 0 1 9 0v1.4"/><rect x="4.2" y="8.4" width="15.6" height="12.4" rx="3.6"/><path d="M9.4 13.6h5.2"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="3.2"/><circle cx="8.6" cy="9.8" r="1.8"/><path d="M4 17.2l4.6-4.1 3.6 3 3.2-2.6 4.8 3.6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.4 3.6c.9-.9 2.4-.9 3.3 0l1.5 1.9c.8.9.7 2.2-.2 3.1l-.9.9a12.6 12.6 0 0 0 4.9 4.9l.9-.9c.9-.9 2.2-1 3.1-.2l1.9 1.5c.9.9.9 2.4 0 3.3l-1 1c-1.4 1.4-3.5 1.8-5.4.9-3.5-1.7-7.1-5.3-8.8-8.8-.9-1.9-.5-4 .9-5.4l-.2-2.2z"/></svg>'
};

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, wrongCount: 0, typing: false,
  msgs: [], msgs2: [], A: null, timers: [], view: null, stage: null,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; if (this.A && this.A.recTimer) { clearInterval(this.A.recTimer); this.A.recTimer = null; } if (this.A && this.A.listenTimer) { clearTimeout(this.A.listenTimer); this.A.listenTimer = null; } if (this.A && this.A._lpT) { clearTimeout(this.A._lpT); this.A._lpT = null; } this._vhDetach(); },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false; this.wrongCount = 0; this.typing = false;
    this.timeOverride = null; this.picked = null; this.previewIdx = null;
    const vh = document.getElementById('sitVeilHost'); if (vh) vh.innerHTML = '';
    this.view = (s.phone.view || 'chat');
    this.msgs = (s.phone.msgs || []).map(m => Object.assign({}, m));
    this.msgs2 = (s.act && s.act.thenMsgs ? s.act.thenMsgs : []).map(m => Object.assign({}, m));
    const a = s.act || { type: 'compose' };
    this.A = {
      type: a.type,
      phase: a.type === 'vote' ? 'vote' : a.type === 'inv' ? 'inv' : (a.type === 'menu2') ? 'menu' : 'main',
      sw: (a.sw || []).map(() => false),
      typed: '', quoteIdx: null, attach: null, sel: null, rowErr: '',
      emojiOpen: false, menuOpen: false, trayOpen: false,
      slider: 0, busy: false, err: '', miss: '',
      recOn: false, recSec: 0, recTimer: null, recTap: false, recWillCancel: false, recStartY: 0, recStartT: 0,
      listening: false, listenTimer: null,
      sent: false, spoke: false, recStarted: false,
      cTray: false, cMenu: false, cMenuPick: false, cVote: false, cEmojiOpen: false, cSlider: false,
      blockMenuOpen: false, blockConfirm: false, blockDone: false,
      schedOpen: false, plusOpen: false, schedTime: '', schedTimePart: '', schedDate: '',
      _lpT: null, _lpBlockUntil: 0
    };
    this.render();
  },

  curMsgs() { return this.view === 'thread2' ? this.msgs2 : this.msgs; },

  /* ================= full layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L12.go('stage',${g.no})">‹ 스테이지</button>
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
          <div class="sv-phone" id="svPhone"></div>
          <div class="sv-note" id="svNote">📱 오른쪽 휴대전화를 직접 눌러 조작해요</div>
        </section>
      </main>
    </div>`;
    this.layout();
    window.onresize = () => this.layout();
    this.renderLeft();
    this.renderPhone();
    this.setFb({ kind: 'hint', text: '오른쪽 폰의 문자를 보고, 왼쪽 카드에서 알맞은 대처를 골라요.' });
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
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 대처를 고르세요</b><span class="sb-d">오른쪽 폰은 잠시 기다려요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>이제 오른쪽 폰에서 직접 해보세요!</b>`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    let vis = '';
    if (o.vis && o.vis.k === 'emoji') vis = `<span class="vis"><span class="em">${o.vis.e}</span><span class="ebub">${esc(o.vis.b || '')}</span></span>`;
    else if (o.vis && o.vis.k === 'ic') vis = `<span class="vis"><span class="icb">${SIT_ICONS[o.vis.ic] || ''}</span></span>`;
    return `<button class="opt${o.vis ? ' has-vis' : ''}" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span>${vis}</button>`;
  },
  step2Html() {
    const items = this.checklist();
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-h"><span class="s2-ar">👉</span> 이제 오른쪽 폰에서 직접 해보세요!</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc(this.sit.step2Tip || '오른쪽 폰에서 차례대로 해내면 이 문제를 끝낼 수 있어요.')}</div>
    </div>`;
  },
  checklist() {
    const a = this.sit.act || {}, A = this.A;
    switch (A.type) {
      case 'picker': return [{ t: '알맞은 연락처를 눌러 고르기', done: A.sent }];
      case 'voice': return [{ t: '🎤 마이크를 누르고 있는 동안 말하기', done: A.recStarted }, { t: '손을 떼서 보내기', done: A.sent }];
      case 'dictate': return [{ t: '키보드의 🎤 마이크 누르기', done: A.spoke }, { t: '바뀐 글 확인하고 보내기', done: A.sent }];
      case 'inv': return [{ t: '＋ 눌러 🎒 가방 열기', done: A.cTray }, { t: '알맞은 파일 고르기', done: !!A.attach }, { t: '보내기', done: A.sent }];
      case 'vote': {
        const arr = [{ t: '투표에서 참여할 날 고르기', done: A.cVote }];
        if (a.quote) arr.push({ t: '답장할 질문 톡 눌러 고르기', done: A.quoteIdx != null });
        arr.push({ t: '답장 보내기', done: A.sent });
        return arr;
      }
      case 'menu': return [{ t: '⋮ 눌러 대화방 메뉴 열기', done: A.cMenu }, { t: '알맞은 메뉴 고르기', done: A.cMenuPick }];
      case 'menu2': return [{ t: '⋮ 눌러 대화방 메뉴 열기', done: A.cMenu }, { t: '대화 캡처하기 고르기', done: A.cMenuPick }, { t: '선생님께 캡처와 함께 보내기', done: A.sent }];
      case 'slider': return [{ t: `슬라이더로 친구 얼굴 가리기 (${a.min || 70}% 이상)`, done: A.cSlider }, { t: '이대로 올리기', done: A.sent }];
      case 'block': return [{ t: '⋮ 눌러 대화방 메뉴 열기', done: A.cMenu }, { t: '차단 및 스팸 신고 고르기', done: A.cMenuPick }, { t: '확인 창에서 차단하기 누르기', done: A.blockDone }];
      case 'emoji': return [{ t: '이모티콘 버튼 누르기', done: A.cEmojiOpen }, { t: '알맞은 이모티콘 고르기', done: A.sent }];
      default: {
        const arr = [];
        if (a.type === 'switch') arr.push({ t: `확인 스위치 ${(a.sw || []).length}개 모두 켜기`, done: A.sw.every(Boolean) });
        if (a.quote) arr.push({ t: '답장할 질문 톡 눌러 고르기', done: A.quoteIdx != null });
        arr.push({ t: '보낼 문장 쓰기', done: A.typed.trim().length > 0 });
        if (a.sched) {
          arr.push({ t: '보내기 길게 누르기(또는 ＋ → 예약 발송)로 시간 고르기', done: !!A.schedTime });
          arr.push({ t: '보내기 눌러 예약 발송', done: A.sent });
        } else {
          arr.push({ t: '보내기', done: A.sent });
        }
        return arr;
      }
    }
  },

  /* ================= right column: real phone ================= */
  renderPhone() {
    const el = document.getElementById('svPhone');
    if (!el) return;
    el.innerHTML = phoneShell(this.phoneHtml(), { id: 'svScreen' });
    requestAnimationFrame(() => scrollPhone('svScreen'));
  },
  phoneHtml() {
    const s = this.sit, ph = s.phone, A = this.A;
    const st = phStatus(this.timeOverride || ph.time || '4:12', ph.batt, ph.wifi);
    const t2 = this.view === 'thread2';
    const hd = t2 ? s.act.then : ((ph.view === 'picker' && this.picked) ? { title: this.picked.name, sub: this.picked.sub + ' · ' + (s.med || '문자'), av: this.picked.av, hue: this.picked.hue } : ph);
    const showMenu = A.type === 'menu' || A.type === 'menu2' || A.type === 'block';
    const head = phHeader({
      title: hd.title, sub: hd.sub, av: hd.av, hue: hd.hue,
      menu: showMenu, onmenu: showMenu ? (A.type === 'block' ? 'SIT.blockMenuTap()' : 'SIT.menuTap()') : '', prof: '', back: false
    });
    let body = '';
    if (t2) {
      body = `<div class="ph-body">${this.msgs2.map(m => msgHtml(m)).join('')}${this.A.attach && this.A.sent ? '' : ''}</div>`;
    } else if (ph.view === 'picker' && !this.picked) {
      body = `<div class="ph-body">
        <div class="pk-field">받는 사람 <span style="color:#191f28">${esc(ph.search || '')}</span></div>
        ${(ph.rows || []).map((r, i) => `<button class="pk-row ${A.sel === i ? (r.ok ? 'sel' : 'bad') : ''}" onclick="SIT.pickRow(${i})">
          <span class="av" style="background:${hueBg(r.hue)};color:${hueFg(r.hue)}">${esc(r.av || r.name.slice(0, 1))}</span>
          <span><b>${esc(r.name)}</b><small>${esc(r.sub)}</small></span>
          ${A.sel === i ? `<span class="ck">${r.ok ? '✓' : '!'}</span>` : ''}
        </button>`).join('')}
        ${A.rowErr ? `<div class="act-err" style="margin:6px 2px">${esc(A.rowErr)}</div>` : ''}
      </div>`;
    } else if (ph.view === 'invite') {
      body = `<div class="ph-body">
        ${this.msgs.map(m => msgHtml(m)).join('')}
        ${A.sent ? `<div class="card ok"><b>✓ 초대를 거절하고 나왔어요</b>모르는 사람의 초대는 거절하고 담당 선생님께 확인해요.</div>`
          : `<div class="card hi" style="margin:2px 0"><b>${esc(ph.title)}</b>초대한 사람: ${esc(ph.inviter || '모르는 사람')}<div style="margin-top:4px;color:#7b8794">초대를 수락하지 말고 ⋮ 메뉴에서 정리해요.</div></div>`}
      </div>`;
    } else {
      const msgs = this.msgs.map((m, i) => {
        const opt = {};
        if (this.step === 2 && m.t === 'in' && this.canQuote()) opt.click = `SIT.msgTap(${i})`;
        if (m.t === 'in' && A.quoteIdx === i) opt.sel = true;
        if (m.t === 'link') opt.click = 'SIT.linkTap()';
        return msgHtml(m, opt);
      }).join('');
      const extra = (A.type === 'slider') ? this.faceHtml() : '';
      body = `<div class="ph-body">${msgs}${extra}${this.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>`;
    }
    const foot = (this.step === 1)
      ? `<div class="ph-foot"><div class="wait-bar">🔒 왼쪽에서 알맞은 대처를 고르면 여기서 직접 해볼 수 있어요</div></div>`
      : `<div class="ph-foot">${this.actFoot()}</div>`;
    let sheets = '';
    if (A.menuOpen) sheets += this.menuSheetHtml();
    if (A.blockMenuOpen) sheets += this.blockMenuSheetHtml();
    if (A.blockConfirm) sheets += this.blockConfirmHtml();
    if (A.trayOpen) sheets += this.bagSheetHtml();
    if (A.emojiOpen) sheets += this.emojiSheetHtml();
    if (A.plusOpen) sheets += this.plusSheetHtml();
    if (A.schedOpen) sheets += this.schedSheetHtml();
    return st + head + body + foot + sheets;
  },
  faceHtml() {
    const A = this.A, a = this.sit.act;
    const blur = (A.slider / 100 * 30).toFixed(1);
    const ok = A.slider >= (a.min || 70);
    return `<div class="pface"><img src="${esc(a.img)}" alt="체육관 사진">
      <span class="pface-hide" style="backdrop-filter:blur(${blur}px);-webkit-backdrop-filter:blur(${blur}px);background:rgba(255,255,255,${(A.slider / 100 * 0.12).toFixed(2)})"></span>
      ${ok ? '<span class="pface-ok">가려짐 ✓</span>' : '<span class="pface-tag">친구 얼굴</span>'}
    </div>`;
  },

  /* ================= phone footer (step 2 actions) ================= */
  actFoot() {
    const s = this.sit, a = s.act || {}, A = this.A;
    switch (A.type) {
      case 'picker': return A.sent ? `<div class="act-ok" style="text-align:center">✓ 알맞은 연락처를 골라 문자를 보냈어요.</div>` : (A.busy ? `<div class="act-hint" style="text-align:center">문자를 보내는 중…</div>` : `<div class="act-hint" style="text-align:center">위 연락처에서 알맞은 분을 눌러요</div>${A.rowErr ? `<div class="act-err">${esc(A.rowErr)}</div>` : ''}`);
      case 'voice': return A.recOn ? this.recHtml() : this.voiceHtml();
      case 'dictate': return this.dictateFoot();
      case 'inv': return (A.phase === 'inv') ? this.invFoot() : this.composeHtml();
      case 'vote': return (A.phase === 'vote') ? this.voteHtml() : this.composeHtml();
      case 'menu': return this.menuFoot();
      case 'menu2': return (A.phase === 'menu') ? this.menuFoot() : this.composeHtml({ chips: a.thenChips || [] });
      case 'slider': return this.sliderFoot();
      case 'block': return this.blockFoot();
      case 'emoji': return this.emojiFoot();
      case 'switch':
        if (a.sched && A.sent) return `<div class="act-hint">${esc(a.hint)}</div><div class="act-ok" style="text-align:center">${esc(a.sched.done)}</div>`;
        return this.switchHtml() + this.composeHtml();
      default: return this.composeHtml();
    }
  },
  switchHtml() {
    const a = this.sit.act, A = this.A;
    return `<div class="sw-list">${(a.sw || []).map((t, i) => `<button class="sw-row ${A.sw[i] ? 'on' : ''}" onclick="SIT.toggleSw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>`;
  },
  composeHtml(o) {
    o = o || {};
    const s = this.sit, a = s.act, A = this.A;
    const chips = o.chips || a.chips || [];
    const needSw = A.type === 'switch' && !A.sw.every(Boolean);
    const needQuote = !!a.quote && A.quoteIdx == null;
    const dis = a.sched ? (A.busy || A.sent) : (needSw || needQuote || !A.typed.trim() || A.busy || A.sent);
    const q = A.quoteIdx != null ? this.curMsgs()[A.quoteIdx] : null;
    return `<div class="cmp-box">
      ${q ? `<div class="quote-line">↩ ${esc(String(q.x).slice(0, 34))}</div>` : (a.quote ? `<div class="quote-line" style="opacity:.6">↩ 답장할 질문을 위에서 톡 눌러 주세요</div>` : '')}
      ${A.attach ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">${A.attach.icon || '📎'}</span><div>${esc(A.attach.name)}<small>${esc(A.attach.sub || '')}</small></div></div>` : ''}
      ${a.hint ? `<div class="act-hint">${esc(a.hint)}</div>` : ''}
      ${chips.length ? `<div class="chips-row">${chips.map((c, i) => `<button class="qchip" onclick="SIT.chip(${i})">＋ ${esc(c)}</button>`).join('')}</div>` : ''}
      <div class="cmp">
        ${a.sched ? `<button class="plus" onclick="SIT.plusTap()" aria-label="＋ 메뉴">＋</button>` : `<span class="plus">＋</span>`}
        <textarea class="ta" id="ta" rows="1" placeholder="${esc(a.placeholder || '여기에 직접 써 보세요')}" oninput="SIT.type(this.value)">${esc(A.typed)}</textarea>
        <button class="send ${a.sched ? 'send-sched' : ''}" id="sendBtn" onclick="SIT.send()" ${dis ? 'disabled' : ''} ${a.sched ? 'onpointerdown="SIT.sendDown(event)" onpointerup="SIT.sendUp(event)" onpointerleave="SIT.sendUp(event)" onpointercancel="SIT.sendUp(event)" oncontextmenu="return false"' : ''} aria-label="보내기">➤</button>
      </div>
      ${a.sched ? (A.schedTime
        ? `<div class="act-ok sched-set" id="schedBadge">🕘 예약 · ${esc(A.schedTime)}에 보내요</div>`
        : `<div class="act-hint" style="margin:5px 0 0;color:#7b8794">보내기 버튼을 길게 누르거나 ＋ 메뉴에서 ‘예약 발송’을 골라요</div>`) : ''}
      ${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}
      ${needSw ? `<div class="act-err" style="color:#7b8794">위의 확인 스위치를 모두 켜야 보낼 수 있어요</div>` : ''}
      ${needQuote && !needSw ? `<div class="act-err" style="color:#7b8794">답장할 질문을 위에서 톡 눌러 주세요</div>` : ''}
    </div>`;
  },
  voiceHtml() {
    const a = this.sit.act, A = this.A;
    return `<div style="text-align:center">
      <div class="act-hint" style="text-align:left">${esc(a.hint)}</div>
      <button class="mic-big" id="micBtn" onpointerdown="SIT.recDown(event)" onpointerup="SIT.recUp(event)" onpointermove="SIT.recMove(event)" onpointercancel="SIT.recUp(event)" oncontextmenu="return false" onclick="SIT.recTap(event)" aria-label="음성 메시지 녹음" ${A.busy || A.sent ? 'disabled' : ''}>🎤</button>
      <div class="act-hint" style="margin:4px 0 0;color:#7b8794;text-align:center">누르고 있으면 녹음돼요 · 떼면 보내요 · 위로 밀면 취소<br>짧게 한 번 탭 = 연습용 2초 녹음 → 자동 전송</div>
    </div>`;
  },
  recHtml() {
    const A = this.A;
    const bars = Array.from({ length: 14 }, () => '<i></i>').join('');
    const msg = A.recTap ? '연습용 녹음 중… 2초 뒤 자동으로 보내요' : (A.recWillCancel ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소');
    return `<div class="rec-row"><span class="rec-wave">${bars}</span><span class="rec-time" id="recTime">0:00</span></div>
      <div class="rec-tip ${A.recWillCancel ? 'cancel' : ''}" id="recTip">${msg}</div>
      ${A.recTap ? `<div style="text-align:center;margin-top:4px"><button class="rec-mini" id="recCancelBtn" onclick="SIT.recCancel()">취소</button></div>` : `<div class="act-hint" style="margin:4px 0 0;color:#7b8794;text-align:center">녹음 중… ${A.recWillCancel ? '손을 떼면 취소돼요' : '손을 떼면 보내요'}</div>`}`;
  },
  dictateFoot() {
    const a = this.sit.act, A = this.A;
    const dis = !A.typed.trim() || A.busy || A.sent || A.listening;
    return `<div class="cmp-box">
      ${a.hint ? `<div class="act-hint">${esc(a.hint)}</div>` : ''}
      <div class="cmp">
        <span class="plus">＋</span>
        <textarea class="ta" id="ta" rows="1" placeholder="${A.listening ? '듣는 중… 말씀하세요' : '말한 내용이 여기에 글로 나타나요'}" oninput="SIT.type(this.value)" ${A.listening ? 'disabled' : ''}>${esc(A.typed)}</textarea>
        <button class="send" id="sendBtn" onclick="SIT.send()" ${dis ? 'disabled' : ''} aria-label="보내기">➤</button>
      </div>
      ${A.listening ? `<div class="kb-listen" id="kbListen"><i></i><i></i><i></i><span>듣는 중… 말씀하세요</span></div>` : ''}
      ${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}
      <div class="kb-bar">
        <button class="kb-key" onclick="SIT.kbOther('emoji')" aria-label="이모티콘 키">😊</button>
        <button class="kb-key kb-mic ${A.spoke ? 'used' : ''} ${A.listening ? 'listening' : ''}" id="kbMic" onclick="SIT.kbMic()" aria-label="키보드 음성 입력">${A.listening ? '…' : '🎤'}</button>
        <button class="kb-key" onclick="SIT.kbOther('plus')" aria-label="첨부 키">＋</button>
        <span class="kb-sp">⌫</span>
      </div>
    </div>`;
  },
  invFoot() {
    const a = this.sit.act;
    return `<div class="act-hint">${esc(a.hint)}</div>
      <div class="cmp"><button class="plus" onclick="SIT.tray(true)" aria-label="가방 열기">＋</button><span class="inp">＋ 를 눌러 🎒 가방에서 꺼내요</span></div>
      ${this.A.err ? `<div class="act-err">${esc(this.A.err)}</div>` : ''}`;
  },
  bagSheetHtml() {
    const a = this.sit.act;
    return `<div class="sheet" onclick="if(event.target===this)SIT.tray(false)"><div class="sheet-in">
      <div class="sheet-t">🎒 가방에서 꺼낼 것 · 🔍를 누르면 내용을 크게 볼 수 있어요</div>
      ${a.items.map((it, i) => `<div class="inv-row">
        <button class="sheet-b inv-pick" onclick="SIT.invPick(${i})">${it.icon} <span>${esc(it.name)} <small style="color:#7b8794;font-weight:700">· ${esc(it.sub || '')}</small></span></button>
        <button class="inv-eye" onclick="SIT.preview(${i})" aria-label="${esc(it.name)} 미리보기">🔍</button></div>`).join('')}
      <button class="sheet-cancel" onclick="SIT.tray(false)">닫기</button>
    </div></div>`;
  },
  preview(i) {
    const a = this.sit.act, it = a && a.items && a.items[i]; if (!it || !window.ITEMVIEW) return;
    Snd.click(); this.previewIdx = i;
    let host = document.getElementById('sitVeilHost');
    if (!host) { host = document.createElement('div'); host.id = 'sitVeilHost'; document.body.appendChild(host); }
    host.innerHTML = ITEMVIEW.modal({ name: it.name, sub: it.sub, icon: it.icon }, 'SIT.closePreview()');
  },
  closePreview() {
    Snd.click(); this.previewIdx = null;
    const host = document.getElementById('sitVeilHost'); if (host) host.innerHTML = '';
  },
  voteHtml() {
    const a = this.sit.act, A = this.A, v = a.vote;
    return `<div class="poll"><div class="poll-t">📊 ${esc(v.title)}</div>
      ${v.options.map((o, i) => `<button class="poll-o ${A.sel === i ? 'sel' : ''}" onclick="SIT.votePick(${i})"><span class="rd"></span>${esc(o)}</button>`).join('')}
      </div>${A.err ? `<div class="act-err">${esc(A.err)}</div>` : `<div class="act-hint">${esc(a.hint)}</div>`}`;
  },
  menuFoot() {
    const a = this.sit.act, A = this.A;
    return `<div class="act-hint" style="text-align:left">${esc(a.hint)}</div>
      <button class="mini-btn pri" style="width:100%;min-height:38px" onclick="SIT.menuTap()">⋮ ${esc(a.menuTitle || '대화방 메뉴')} 열기</button>
      ${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}`;
  },
  menuSheetHtml() {
    const a = this.sit.act;
    return `<div class="sheet" onclick="if(event.target===this)SIT.closeMenu()"><div class="sheet-in">
      <div class="sheet-t">${esc(a.menuTitle || '대화방 메뉴')}</div>
      ${a.items.map((it, i) => `<button class="sheet-b ${it.ok ? 'ok' : ''}" onclick="SIT.menuPick(${i})">${it.ok ? '✅' : '•'} ${esc(it.label)}</button>`).join('')}
      <button class="sheet-cancel" onclick="SIT.closeMenu()">닫기</button>
    </div></div>`;
  },
  sliderFoot() {
    const a = this.sit.act, A = this.A;
    if (A.sent) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 전송 완료</span></div>`;
    const ok = A.slider >= (a.min || 70);
    return `<div class="sl-panel">
      <div style="display:flex;justify-content:space-between;font-size:clamp(8px,1.05vh,10.5px);font-weight:800"><span>🙈 친구 얼굴 가리기</span><span id="slPct">${A.slider}% 가림</span></div>
      <input class="sl-range" id="slRange" type="range" min="0" max="100" value="${A.slider}" oninput="SIT.slide(this.value)" aria-label="가리기 정도">
      <div class="sl-cap"><span>보이게</span><span id="slMsg">${ok ? '✓ ' + esc(a.done) : '오른쪽으로 더 밀어요'}</span><span>가리기</span></div>
      <button class="mini-btn pri" id="slApply" style="width:100%;min-height:32px;margin-top:4px" onclick="SIT.sliderApply()" ${ok ? '' : 'disabled'}>이대로 올리기</button>
    </div>${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}`;
  },
  blockFoot() {
    const a = this.sit.act, A = this.A;
    if (A.blockDone) return `<div class="act-hint">${esc(a.hint)}</div><div class="act-ok" style="text-align:center">✓ ${esc(a.blockDone)}</div>`;
    return `<div class="act-hint" style="text-align:left">${esc(a.hint)}</div>
      <button class="mini-btn pri block-open" style="width:100%;min-height:36px" onclick="SIT.blockMenuTap()">⋮ 대화방 메뉴 열기</button>
      ${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}`;
  },
  blockMenuSheetHtml() {
    const s = this.sit, ph = s.phone;
    return `<div class="sheet" onclick="if(event.target===this)SIT.closeBlockMenu()"><div class="sheet-in">
      <div class="sheet-t">대화방 메뉴 · ${esc(ph.title || '')}</div>
      <button class="sheet-b danger" onclick="SIT.blockPick(0)">🚫 차단 및 스팸 신고</button>
      <button class="sheet-b" onclick="SIT.blockPick(1)">ℹ️ 대화 정보 보기</button>
      <button class="sheet-b" onclick="SIT.blockPick(2)">🔔 알림 끄기</button>
      <button class="sheet-cancel" onclick="SIT.closeBlockMenu()">닫기</button>
    </div></div>`;
  },
  blockConfirmHtml() {
    const ph = this.sit.phone;
    return `<div class="cf-sheet"><div class="cf-card">
      <b>이 번호를 차단하고 스팸으로 신고할까요?</b>
      <p>${esc(ph.title || '이 번호')}에서 오는 문자를 더 이상 받지 않고, 스팸으로도 신고해요.</p>
      <div class="cf-row">
        <button onclick="SIT.blockCancel()">취소</button>
        <button class="pri danger" id="blockOk" onclick="SIT.blockOk()">차단하기</button>
      </div>
    </div></div>`;
  },
  blockMenuTap() {
    const A = this.A;
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (A.type !== 'block') return;
    if (A.blockDone) { this.setFb({ kind: 'hint', text: '이미 차단하고 스팸으로 신고한 번호예요.' }); return; }
    if (A.busy) return;
    Snd.click(); A.cMenu = true; A.blockMenuOpen = !A.blockMenuOpen; A.err = '';
    this.renderPhone(); this.renderLeft();
  },
  closeBlockMenu() { Snd.click(); this.A.blockMenuOpen = false; this.renderPhone(); },
  blockPick(i) {
    const A = this.A;
    if (A.blockDone || A.busy) return;
    if (i === 0) {
      Snd.tap(); A.blockMenuOpen = false; A.blockConfirm = true; A.cMenuPick = true; A.err = '';
      this.renderPhone(); this.renderLeft();
      return;
    }
    Snd.err(); A.blockMenuOpen = false;
    A.err = i === 1 ? '대화 정보예요. 차단은 ⋮ 메뉴의 [차단 및 스팸 신고]를 눌러요.' : '알림만 끄면 문자가 계속 와요. [차단 및 스팸 신고]를 골라요.';
    this.renderPhone(); this.shakePhone();
  },
  blockCancel() { Snd.click(); this.A.blockConfirm = false; this.renderPhone(); },
  blockOk() {
    const s = this.sit, a = s.act, A = this.A;
    if (A.blockDone || A.busy) return;
    A.blockConfirm = false; A.blockDone = true; A.busy = true; A.sent = true; A.err = ''; Snd.ok();
    this.renderPhone(); this.renderLeft();
    this.later(() => {
      if (a.after) this.msgs.push({ t: 'sys', x: a.after });
      A.busy = false;
      this.renderPhone(); this.renderLeft();
      this.later(() => { this.complete(); }, 450);
    }, 450);
  },
  emojiFoot() {
    const a = this.sit.act, A = this.A;
    if (A.sent) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 전송 완료</span></div>`;
    return `<div class="act-hint">${esc(a.hint)}</div>
      <div class="cmp"><span class="plus">＋</span><span class="inp">메시지를 입력하세요</span>
        <button class="ebtn ${A.emojiOpen ? 'on' : ''}" id="emojiBtn" onclick="SIT.emojiToggle()" aria-label="이모티콘">😊</button></div>
      ${A.err ? `<div class="act-err">${esc(A.err)}</div>` : ''}`;
  },
  emojiSheetHtml() {
    const a = this.sit.act;
    return `<div class="sheet" onclick="if(event.target===this)SIT.emojiToggle()"><div class="sheet-in">
      <div class="sheet-t">이모티콘을 골라요</div>
      <div class="emoji-grid">${a.options.map((o, i) => `<button class="em-o" onclick="SIT.emojiPick(${i})" aria-label="이모티콘 ${o.e}">${o.e}</button>`).join('')}</div>
      <button class="sheet-cancel" onclick="SIT.emojiToggle()">닫기</button>
    </div></div>`;
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (o.ok) {
      this.step = 2; Snd.ok();
      this.renderLeft(); this.renderPhone();
      this.setFb({ kind: 'ok', text: '정답이에요! 이제 오른쪽 폰에서 직접 해보세요!', sub: s.ok });
      const ph = document.getElementById('svPhone');
      if (ph && window.innerWidth <= 860) this.later(() => { try { ph.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* */ } }, 60);
    } else {
      this.wrongCount++; Snd.err();
      if (el) { el.classList.add('wrong'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      this.setFb({ kind: 'err', text: o.fb || s.retry, sub: '다시 골라 보세요!' });
      this.shakePhone();
    }
  },

  /* ================= step 2: phone interactions ================= */
  canQuote() { const a = this.sit.act || {}; return this.step === 2 && !!a.quote && !this.A.sent && (this.A.phase === 'main' || this.A.phase === 'compose'); },
  msgTap(i) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (!this.canQuote() || this.A.busy) return;
    const m = this.curMsgs()[i]; if (!m || m.t !== 'in') return;
    Snd.click();
    this.A.quoteIdx = (this.A.quoteIdx === i) ? null : i;
    this.A.err = '';
    this.renderPhone(); this.renderLeft(); this.refreshSend();
  },
  pickRow(i) {
    const s = this.sit, ph = s.phone, A = this.A;
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (A.type !== 'picker' || A.sent) return;
    const r = ph.rows[i];
    if (!r.ok) { A.sel = i; A.rowErr = '‘' + r.sub + '’은(는) 역할이 달라요. ‘공방 담당’이라고 적힌 연락처를 찾아봐요.'; Snd.err(); this.renderPhone(); this.shakePhone(); this.renderLeft(); return; }
    A.sel = i; A.rowErr = ''; Snd.ok(); A.busy = true;
    this.picked = r; this.view = 'chat';
    this.msgs.push({ t: 'sys', x: '받는 사람: ' + r.name + ' · ' + r.sub });
    if (s.act.sent) this.msgs.push({ t: 'out', x: s.act.sent, st: '전송됨' });
    this.renderPhone(); this.renderLeft();
    this.later(() => {
      A.sent = true; A.busy = false;
      if (s.act.reply) this.msgs.push({ t: 'in', x: s.act.reply, by: r.av });
      this.renderPhone(); this.renderLeft(); Snd.ping(); this.complete();
    }, 700);
  },
  linkTap() {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (this.A.type !== 'block') return;
    Snd.err();
    const le = (this.sit.act && this.sit.act.linkErr) || '문자 속 링크는 누르지 않아요! 공식 앱이나 담당 선생님께 확인해요.';
    this.setFb({ kind: 'err', text: le });
    this.shakePhone();
  },
  toggleSw(i) {
    if (this.step !== 2 || this.A.busy || this.A.sent) return;
    Snd.click(); this.A.sw[i] = !this.A.sw[i]; this.A.err = ''; this.renderPhone(); this.renderLeft(); this.refreshSend();
  },
  type(v) { this.A.typed = v; this.refreshSend(); this.renderLeft(); },
  refreshSend() {
    const a = this.sit.act, A = this.A, b = document.getElementById('sendBtn'); if (!b) return;
    const needSw = A.type === 'switch' && !A.sw.every(Boolean);
    const needQuote = !!a.quote && A.quoteIdx == null;
    const dis = a.sched ? (A.busy || A.sent) : (needSw || needQuote || !A.typed.trim() || A.busy || A.sent);
    b.disabled = dis;
  },
  /* checkFreeText 정밀 채점기로 판정 — 통과하면 true, 아니면 빠진 내용 힌트를 보여 주고 false */
  ftPass(t) {
    const A = this.A;
    const rule = window.L12_FT && window.L12_FT[this.sit.id];
    if (!rule || !window.FreeTextCheck) return true;
    const r = window.FreeTextCheck.checkFreeText(t, rule);
    if (r.ok) { A.miss = ''; return true; }
    A.err = r.message;
    A.miss = (r.missing || []).map(m => m.hint || m.label).join(' / ');
    this.setFb({ kind: 'err', text: r.status === 'partial' ? '거의 다 왔어요! 빠진 내용을 채워 다시 보내요.' : r.message, sub: A.miss ? '빠진 내용: ' + A.miss : '' });
    this.errShake();
    return false;
  },
  chip(i) {
    const a = this.sit.act, A = this.A;
    if (A.busy || A.sent) return;
    const chips = A.type === 'menu2' ? (a.thenChips || []) : (a.chips || []);
    const c = chips[i]; if (c == null) return;
    Snd.tap();
    const cur = A.typed.trim();
    if (!cur || c.indexOf(cur) >= 0) A.typed = c;
    else if (cur.indexOf(c) < 0) A.typed = cur + ' ' + c;
    A.err = '';
    const ta = document.getElementById('ta'); if (ta) ta.value = A.typed;
    this.refreshSend(); this.renderLeft();
  },
  send() {
    const s = this.sit, a = s.act, A = this.A;
    if (A.busy || A.sent) return;
    if (A._lpBlockUntil && Date.now() < A._lpBlockUntil) return;   // 길게 누르기 직후의 클릭은 무시해요
    const t = A.typed.trim();
    if (!t) { A.err = '보낼 내용을 적어 주세요.'; this.errShake(); return; }
    if (A.type === 'switch' && !A.sw.every(Boolean)) { A.err = '확인 스위치를 모두 켜야 보낼 수 있어요.'; this.errShake(); return; }
    if (a.quote && (A.quoteIdx == null || String(this.curMsgs()[A.quoteIdx].x).indexOf(a.quote) < 0)) { A.err = '답장할 질문을 위에서 톡 눌러 골라 주세요.'; this.errShake(); return; }
    if (!this.ftPass(t)) return;
    if (a.sched) {
      if (A.schedTime) { this.schedSend(); return; }
      // 밤늦게 바로 보내면 실례 → 보내기 길게 누르기/＋ 메뉴로 예약 발송 안내
      A.err = a.sched.wrong; Snd.err();
      this.setFb({ kind: 'err', text: a.sched.wrong, sub: '보내기 버튼을 길게 누르거나 ＋ 메뉴에서 [예약 발송]으로 내일 아침 시간을 골라요.' });
      this.renderPhone(); this.shakePhone();
      return;
    }
    A.err = ''; A.busy = true; A.sent = true;
    this.doSend(t);
  },
  /* ---------- 🕘 예약 발송: 보내기 버튼 길게 누르기 / ＋ 메뉴 → [예약 발송] ---------- */
  sendDown(e) {
    const a = this.sit.act, A = this.A;
    if (!a || !a.sched) return;
    if (this.step !== 2 || A.busy || A.sent) return;
    if (A._lpT) clearTimeout(A._lpT);
    A._lpT = setTimeout(() => {
      A._lpT = null;
      if (SIT.A !== A || A.sent || A.busy) return;
      A._lpBlockUntil = Date.now() + 900;
      A.plusOpen = false; A.schedOpen = true; Snd.click();
      this.renderPhone();
      this.setFb({ kind: 'hint', text: '보내기 버튼을 길게 눌렀어요! 예약해서 보낼 시간을 골라요.' });
    }, 550);
  },
  sendUp() { const A = this.A; if (A && A._lpT) { clearTimeout(A._lpT); A._lpT = null; } },
  plusTap() {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const a = this.sit.act || {}, A = this.A;
    if (!a.sched || A.sent || A.busy) return;
    Snd.click(); A.plusOpen = !A.plusOpen; if (A.plusOpen) A.schedOpen = false;
    this.renderPhone();
  },
  plusClose() { Snd.click(); this.A.plusOpen = false; this.renderPhone(); },
  plusSheetHtml() {
    return `<div class="sheet" onclick="if(event.target===this)SIT.plusClose()"><div class="sheet-in">
      <div class="sheet-t">＋ 메뉴</div>
      <button class="sheet-b ok" onclick="SIT.plusPick('sched')">🕘 예약 발송</button>
      <button class="sheet-b" onclick="SIT.plusPick('photo')">🖼️ 사진</button>
      <button class="sheet-b" onclick="SIT.plusPick('file')">📎 파일</button>
      <button class="sheet-cancel" onclick="SIT.plusClose()">닫기</button>
    </div></div>`;
  },
  plusPick(k) {
    const A = this.A;
    if (k === 'sched') {
      A.plusOpen = false; A.schedOpen = true; A.err = ''; Snd.click(); this.renderPhone();
      this.setFb({ kind: 'hint', text: '예약해서 보낼 시간을 골라요.' });
      return;
    }
    Snd.err(); A.plusOpen = false; A.err = '지금은 예약 문자를 글로 보내요. ＋ 메뉴에서 [예약 발송]을 골라요.';
    this.renderPhone(); this.shakePhone();
  },
  schedOpen() {
    const A = this.A;
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (A.sent || A.busy) return;
    Snd.click(); A.schedOpen = !A.schedOpen; this.renderPhone();
  },
  schedClose() { Snd.click(); this.A.schedOpen = false; this.renderPhone(); },
  schedSheetHtml() {
    const a = this.sit.act, sc = a.sched || {};
    return `<div class="sheet" onclick="if(event.target===this)SIT.schedClose()"><div class="sheet-in">
      <div class="sheet-t">🕘 예약 발송 · 언제 보낼까요?</div>
      ${(sc.times || []).map((o, i) => `<button class="sheet-b" onclick="SIT.schedPick(${i})">🕘 ${esc(o.label)}</button>`).join('')}
      <button class="sheet-cancel" onclick="SIT.schedClose()">닫기</button>
    </div></div>`;
  },
  schedPick(i) {
    const s = this.sit, a = s.act, A = this.A, o = (a.sched && a.sched.times || [])[i];
    if (!o || A.sent || A.busy) return;
    if (!o.ok) {
      A.err = o.err || '이 시간은 어울리지 않아요. 내일 아침으로 골라요.'; A.schedOpen = false; Snd.err();
      this.setFb({ kind: 'err', text: A.err, sub: '상대가 깨어 있는 내일 오전 시간으로 골라요.' });
      this.renderPhone(); this.shakePhone(); return;
    }
    Snd.ok(); A.err = ''; A.schedOpen = false;
    A.schedTime = o.label; A.schedTimePart = o.time || '9:00'; A.schedDate = o.date || ('다음 날 ' + o.label);
    this.renderPhone(); this.renderLeft(); this.refreshSend();
    this.setFb({ kind: 'ok', text: '🕘 ' + o.label + '으로 예약할 시간을 골랐어요. 이제 보내기(➤)를 눌러 예약해요.' });
  },
  schedSend() {
    const s = this.sit, a = s.act, A = this.A;
    if (A.busy || A.sent) return;
    if (A._lpBlockUntil && Date.now() < A._lpBlockUntil) return;
    const t = A.typed.trim();
    if (!t) { A.err = '보낼 내용을 적어 주세요.'; this.errShake(); return; }
    if (A.type === 'switch' && !A.sw.every(Boolean)) { A.err = '확인 스위치를 모두 켜야 예약할 수 있어요.'; this.errShake(); return; }
    if (a.quote && (A.quoteIdx == null || String(this.curMsgs()[A.quoteIdx].x).indexOf(a.quote) < 0)) { A.err = '답장할 질문을 위에서 톡 눌러 골라 주세요.'; this.errShake(); return; }
    if (!this.ftPass(t)) return;
    if (!A.schedTime) { A.schedOpen = true; this.renderPhone(); this.setFb({ kind: 'hint', text: '보내기 버튼을 길게 누르거나 ＋ 메뉴에서 [예약 발송]을 골라 시간을 정해요.' }); return; }
    A.err = ''; A.busy = true; A.sent = true;
    const stTxt = '예약 발송 · ' + A.schedTime;
    this.msgs.push({ t: 'out', x: t, st: stTxt });
    this.msgs.push({ t: 'sys', x: '🕘 ' + A.schedTime + '에 보내도록 예약했어요.' });
    Snd.send(); this.renderPhone(); this.renderLeft();
    // 다음 날 아침 — 예약한 시각에 문자가 전송돼요
    this.later(() => {
      this.msgs.push({ t: 'date', x: A.schedDate });
      const mine = this.msgs.filter(m => m.t === 'out' && m.st === stTxt).pop();
      if (mine) mine.st = '전송됨';
      this.timeOverride = A.schedTimePart;
      this.typing = true; this.renderPhone(); Snd.ping();
      this.later(() => {
        this.typing = false; A.busy = false;
        if (a.reply) this.msgs.push({ t: 'in', x: a.reply });
        this.renderPhone(); Snd.ping(); this.complete();
      }, 1300);
    }, 1300);
  },
  errShake() {
    Snd.err(); this.A.busy = false;
    this.renderPhone(); this.shakePhone(); this.refreshSend();
  },
  shakePhone() { const p = document.querySelector('#svPhone .phone'); if (p) { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); } },
  doSend(text) {
    const s = this.sit, a = s.act, A = this.A;
    const q = A.quoteIdx != null ? String(this.curMsgs()[A.quoteIdx].x).slice(0, 24) : '';
    this.curMsgs().push({ t: 'out', x: text, st: '전송됨', q: q || undefined });
    if (A.attach) this.curMsgs().push({ t: 'sys', x: (A.attach.icon || '📎') + ' ' + A.attach.name + ' 전송됨' });
    Snd.send(); A.phase = 'sent';
    this.renderPhone(); this.renderLeft();
    this.later(() => { this.typing = true; this.renderPhone(); Snd.ping(); }, 600);
    this.later(() => {
      this.typing = false; A.busy = false;
      if (a.reply) this.curMsgs().push({ t: 'in', x: a.reply });
      this.renderPhone(); Snd.ping(); this.complete();
    }, 1600);
  },
  votePick(i) {
    const a = this.sit.act, v = a.vote, A = this.A;
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    if (A.busy || A.cVote) return;
    if (i !== v.ok) { A.err = v.err; Snd.err(); this.renderPhone(); return; }
    Snd.ok(); A.sel = i; A.err = ''; A.cVote = true; A.phase = 'main';
    this.renderPhone(); this.renderLeft();
    this.setFb({ kind: 'ok', text: '투표 완료! 이제 ‘읽을 쪽’ 질문을 톡 눌러 답장을 달아요.' });
  },
  /* ---------- 음성 메시지: 누르고 있는 동안 녹음 · 떼면 전송 · 위로 밀면 취소 · 짧게 한 번 탭 = 연습용 2초 ---------- */
  _recTick() {
    const A = this.A;
    A.recTimer = setInterval(() => {
      A.recSec += 0.25;
      const el = document.getElementById('recTime');
      if (el) el.textContent = '0:' + String(Math.min(59, Math.floor(A.recSec))).padStart(2, '0');
    }, 250);
  },
  recDown(e) {
    const A = this.A;
    if (this.step !== 2 || !A || A.busy || A.sent || A.recOn) return;
    if (e && e.preventDefault) e.preventDefault();
    A.recOn = true; A.recStarted = true; A.recTap = false; A.recWillCancel = false;
    A.recStartY = e && e.clientY != null ? e.clientY : 0; A.recStartT = Date.now(); A.recSec = 0;
    Snd.rec();
    this.renderPhone(); this.renderLeft();
    this._recTick();
    this._vhMove = (ev) => {
      if (SIT.A !== A || !A.recOn || A.recTap) return;
      const dy = (A.recStartY || 0) - (ev.clientY || 0);
      const will = dy >= 40;
      if (will !== A.recWillCancel) {
        A.recWillCancel = will;
        const t = document.getElementById('recTip');
        if (t) { t.textContent = will ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소'; t.classList.toggle('cancel', will); }
      }
    };
    this._vhUp = () => { SIT._recRelease(); };
    window.addEventListener('pointermove', this._vhMove);
    window.addEventListener('pointerup', this._vhUp);
    window.addEventListener('pointercancel', this._vhUp);
  },
  recMove() { /* pointermove 는 window 리스너(_vhMove)가 처리해요 */ },
  recUp() { /* pointerup 은 window 리스너(_vhUp)가 처리해요 */ },
  _vhDetach() {
    if (this._vhMove) { window.removeEventListener('pointermove', this._vhMove); this._vhMove = null; }
    if (this._vhUp) { window.removeEventListener('pointerup', this._vhUp); window.removeEventListener('pointercancel', this._vhUp); this._vhUp = null; }
  },
  _recRelease() {
    const A = this.A; this._vhDetach();
    if (!A || !A.recOn || A.recTap) return;
    if (A.recWillCancel) { this.recCancel(); return; }
    if (Date.now() - (A.recStartT || 0) < 250) { this.recTapStart(); return; }   // 짧게 톡 = 연습용 2초 녹음
    this.recSend();
  },
  recTap(e) {
    const A = this.A;
    if (this.step !== 2 || !A || A.busy || A.sent) return;
    if (e && e.detail && e.detail > 0) return;   // 포인터 조작은 recDown → _recRelease 가 처리해요
    if (!A.recOn) {
      A.recOn = true; A.recStarted = true; A.recSec = 0; A.recTap = true; A.recWillCancel = false;
      Snd.rec(); this._recTick();
    }
    this.recTapStart();
  },
  recTapStart() {
    const A = this.A; if (!A || !A.recOn) return;
    A.recTap = true;
    Snd.click(); this.renderPhone(); this.renderLeft();
    this.later(() => { if (this.A !== A || !A.recOn || !A.recTap) return; this.recSend(); }, 2000);
  },
  recStopTimer() { if (this.A.recTimer) { clearInterval(this.A.recTimer); this.A.recTimer = null; } },
  recCancel() { this.recStopTimer(); this._vhDetach(); const A = this.A; A.recOn = false; A.recTap = false; A.recWillCancel = false; A.recSec = 0; this.renderPhone(); this.renderLeft(); },
  recSend() {
    const s = this.sit, a = s.act, A = this.A;
    if (A.sent) return;
    this.recStopTimer(); this._vhDetach();
    const secs = Math.max(1, Math.ceil(A.recSec || 1));
    A.recOn = false; A.recTap = false; A.recWillCancel = false; A.busy = true; A.sent = true;
    this.msgs.push({ t: 'voice', x: a.transcript, d: '0:' + String(secs).padStart(2, '0'), st: '전송됨' });
    Snd.send(); this.renderPhone(); this.renderLeft();
    this.later(() => { this.typing = true; this.renderPhone(); Snd.ping(); }, 500);
    this.later(() => { this.typing = false; A.busy = false; if (a.reply) this.msgs.push({ t: 'in', x: a.reply }); this.renderPhone(); Snd.ping(); this.complete(); }, 1400);
  },
  kbMic() {
    const A = this.A;
    if (this.step !== 2 || A.busy || A.sent || A.listening) return;
    const a = this.sit.act;
    Snd.rec(); A.listening = true; A.err = '';
    this.renderPhone(); this.renderLeft();
    this.setFb({ kind: 'hint', text: '🎤 듣는 중… 말씀하세요.' });
    A.listenTimer = setTimeout(() => {
      if (SIT.A !== A) return;
      A.listening = false; A.spoke = true; A.typed = a.transcript; A.err = '';
      this.renderPhone(); this.renderLeft(); this.refreshSend();
      this.setFb({ kind: 'ok', text: '말한 내용이 글로 바뀌었어요! 확인하고 보내요.' });
    }, 1400);
  },
  kbOther(k) {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    Snd.err();
    this.A.err = k === 'emoji' ? '이모티콘 키는 그림 문자를 고르는 곳이에요. 키보드의 🎤 마이크를 눌러요.' : '＋ 는 사진·파일을 붙이는 곳이에요. 키보드의 🎤 마이크를 눌러요.';
    this.renderPhone(); this.shakePhone();
  },
  tray(on) {
    if (this.step !== 2 || this.A.phase !== 'inv' || this.A.busy) { if (this.step !== 2) this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    Snd.tap(); this.A.trayOpen = on; if (on) this.A.cTray = true; this.renderPhone(); this.renderLeft();
  },
  invPick(i) {
    const s = this.sit, a = s.act, A = this.A, it = a.items[i];
    if (A.phase !== 'inv' || A.busy) return;
    if (!it.ok) { A.err = it.err || '이건 아니에요.'; A.trayOpen = false; Snd.err(); this.renderPhone(); this.shakePhone(); return; }
    Snd.ok(); A.err = ''; A.attach = { icon: it.icon, name: it.name, sub: it.sub }; A.trayOpen = false; A.phase = 'main';
    this.renderPhone(); this.renderLeft();
    this.setFb({ kind: 'ok', text: '가방에서 파일을 꺼내 첨부했어요. 이제 보내요.' });
  },
  menuTap() {
    const a = this.sit.act || {}, A = this.A;
    if (this.step !== 2 || (A.type !== 'menu' && A.type !== 'menu2') || (A.type === 'menu2' && A.phase !== 'menu') || A.sent || A.cMenuPick) {
      this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return;
    }
    Snd.click(); A.cMenu = true; A.menuOpen = !A.menuOpen; this.renderPhone(); this.renderLeft();
  },
  closeMenu() { Snd.click(); this.A.menuOpen = false; this.renderPhone(); },
  menuPick(i) {
    const s = this.sit, a = s.act, A = this.A, it = a.items[i];
    if (A.busy || A.cMenuPick) return;
    if (A.type === 'menu' && A.sent) return;
    if (A.type === 'menu2' && A.phase !== 'menu') return;
    if (!it.ok) { A.err = it.err || '이 메뉴가 아니에요.'; Snd.err(); this.renderPhone(); this.shakePhone(); return; }
    A.menuOpen = false; A.busy = true; A.err = ''; A.cMenuPick = true; Snd.ok();
    this.renderPhone(); this.renderLeft();
    if (A.type === 'menu') {
      this.later(() => {
        A.busy = false; A.sent = true; if (a.after) this.msgs.push({ t: 'sys', x: a.after });
        this.renderPhone(); this.renderLeft(); this.complete();
      }, 600);
    } else {
      this.later(() => {
        A.busy = false; if (a.after) this.msgs.push({ t: 'sys', x: a.after });
        this.view = 'thread2'; A.phase = 'main';
        A.attach = { icon: '🖼️', name: '대화_캡처.png', sub: '캡처한 대화 화면' };
        this.renderPhone(); this.renderLeft();
        this.setFb({ kind: 'ok', text: '대화를 캡처했어요! 이제 선생님께 보내요.' });
      }, 500);
    }
  },
  slide(v) {
    const a = this.sit.act, A = this.A;
    A.slider = Math.max(0, Math.min(100, +v));
    const ok = A.slider >= (a.min || 70);
    A.cSlider = ok;
    const hide = document.querySelector('#svScreen .pface-hide');
    if (hide) {
      const b = (A.slider / 100 * 30).toFixed(1);
      hide.style.backdropFilter = `blur(${b}px)`; hide.style.webkitBackdropFilter = `blur(${b}px)`;
      hide.style.background = `rgba(255,255,255,${(A.slider / 100 * 0.12).toFixed(2)})`;
    }
    const pct = document.getElementById('slPct'); if (pct) pct.textContent = A.slider + '% 가림';
    const msg = document.getElementById('slMsg'); if (msg) msg.textContent = ok ? '✓ ' + a.done : '오른쪽으로 더 밀어요';
    const btn = document.getElementById('slApply'); if (btn) btn.disabled = !ok;
    if (ok && !A._okSnd) { A._okSnd = true; Snd.ok(); }
    this.renderLeft();
  },
  sliderApply() {
    const s = this.sit, a = s.act, A = this.A;
    if (A.sent || A.slider < (a.min || 70)) return;
    Snd.ok(); A.sent = true; A.busy = true;
    this.msgs.push({ t: 'out', x: a.draft, st: '전송됨' });
    this.msgs.push({ t: 'sys', x: '🖼 친구 얼굴을 가린 체육관 사진을 보냈어요' });
    Snd.send(); this.renderPhone(); this.renderLeft();
    this.later(() => { this.typing = true; this.renderPhone(); Snd.ping(); }, 500);
    this.later(() => { this.typing = false; A.busy = false; if (a.reply) this.msgs.push({ t: 'in', x: a.reply }); this.renderPhone(); Snd.ping(); this.complete(); }, 1400);
  },
  emojiToggle() {
    if (this.step !== 2) { this.setFb({ kind: 'err', text: '먼저 왼쪽에서 알맞은 대처를 골라요.' }); return; }
    const A = this.A; if (A.sent || A.busy) return;
    Snd.click(); A.emojiOpen = !A.emojiOpen; if (A.emojiOpen) A.cEmojiOpen = true;
    this.renderPhone(); this.renderLeft();
  },
  emojiPick(i) {
    const s = this.sit, a = s.act, A = this.A, o = a.options[i];
    if (A.sent || A.busy) return;
    if (!o.ok) { A.err = o.err || '이 이모티콘은 어울리지 않아요.'; Snd.err(); this.renderPhone(); this.shakePhone(); return; }
    Snd.ok(); A.err = ''; A.emojiOpen = false; A.sent = true; A.busy = true;
    this.msgs.push({ t: 'emoji', x: o.e });
    if (o.b) this.msgs.push({ t: 'out', x: o.b, st: '전송됨' });
    Snd.send(); this.renderPhone(); this.renderLeft();
    this.later(() => { this.typing = true; this.renderPhone(); Snd.ping(); }, 500);
    this.later(() => { this.typing = false; A.busy = false; if (a.reply) this.msgs.push({ t: 'in', x: a.reply }); this.renderPhone(); Snd.ping(); this.complete(); }, 1400);
  },

  /* ================= finish ================= */
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true; this.A.busy = false; this.typing = false;
    this.msgs = this.msgs.filter(m => m.t !== 'typing');
    this.renderPhone(); this.renderLeft();
    const wasDone = !!L12.done[s.id];
    L12.markDone(s.id);
    Snd.fanfare();
    this.setFb({ kind: 'ok', text: s.ok, sub: '잘했어요! ' + s.goal + ' 완료', next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L12.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L12.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 850);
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
      L12.go('stage', g.no);
    }
  },
};
