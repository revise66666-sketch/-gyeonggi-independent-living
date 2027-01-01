/* ============================================================
   SITUATION PLAYER — 왼쪽: 질문·보기 / 오른쪽: 실제 장보기 조작 화면
   1단계: 알맞은 행동 고르기 → 2단계: 오른쪽에서 바로 직접 해 보기!
   ============================================================ */
'use strict';

/* 문제 ID → 질문 카드 오른쪽 3D 상황 장면 (없으면 장면 상자 숨김) */
const SIT_SCENE = {
  "B01": { src: "img/st1.jpg", alt: "장보기 메모를 들고 과자 매대 앞에서 고민하는 민준" },
  "B02": { src: "img/sit-B02.jpg", alt: "계산대 앞 1+1 젤리를 보고도 참는 민준" },
  "B03": { src: "img/sit-B03.jpg", alt: "카레 재료 앞에서 장바구니에 꼭 필요한 것만 담는 민준" },
  "B04": { src: "img/st2.jpg", alt: "우유 냉장고 앞에서 돋보기로 소비기한을 확인하는 서하" },
  "B05": { src: "img/sit-B05.jpg", alt: "과자 두 봉지를 들고 돋보기로 100g당 가격을 비교하는 민준" },
  "B06": { src: "img/sit-B06.jpg", alt: "생수 세 종류 앞에서 돋보기로 가격을 비교하는 민준" },
  "B07": { src: "img/sit-B07.jpg", alt: "우유 1+1 행사 앞에서 계산기로 1개당 가격을 따지는 민준" },
  "B08": { src: "img/sit-B08.jpg", alt: "과자 2+1 행사 앞에서 계산기로 1개당 가격을 비교하는 민준" },
  "B09": { src: "img/sit-B09.jpg", alt: "세제 단품과 1+1 묶음 앞에서 계산기로 비교하는 민준" },
  "B10": { src: "img/sit-B10.jpg", alt: "예산을 넘은 바구니와 빨간 게이지 화면을 보며 고민하는 민준" },
  "B11": { src: "img/sit-B11.jpg", alt: "비싼 세제를 더 싼 세제로 바꿀지 고민하는 민준" },
  "B12": { src: "img/sit-B12.jpg", alt: "꼭 필요한 물건은 남기고 과자부터 바구니에서 빼는 민준" },
  "B13": { src: "img/st5.jpg", alt: "셀프 계산대에서 바코드를 스캔하는 민준" },
  "B14": { src: "img/sit-B14.jpg", alt: "셀프 계산대 카드 리더기에 카드를 태그하고 승인 확인 중인 민준" },
  "B15": { src: "img/sit-B15.jpg", alt: "직원에게 지폐를 내고 거스름돈 동전을 세는 민준" },
  "B16": { src: "img/sit-B16.jpg", alt: "영수증을 산 물건과 하나씩 대조하는 민준" },
  "B17": { src: "img/sit-B17.jpg", alt: "영수증 거스름돈이 이상해 직원에게 말하는 민준" },
  "B18": { src: "img/sit-B18.jpg", alt: "콘칩이 빈 매대를 보며 직원에게 묻는 민준" },
};
function sitSceneHtml(s) {
  const sc = SIT_SCENE[s.id];
  if (!sc) return '';
  return `<img class="q-scene-img" src="${sc.src}" alt="${esc(sc.alt)}" decoding="async">`;
}

function shopHead(icon, title, extra) { return `<div class="shop-head"><span class="ic">${icon}</span><b>${esc(title)}</b>${extra || ''}</div>`; }

const SIT = {
  sit: null, idx: 0, step: 1, finished: false, timers: [], stage: null,
  A: null,

  clearTimers() { this.timers.forEach(t => clearTimeout(t)); this.timers = []; },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  open(idx) {
    this.clearTimers();
    const s = D.sits[idx];
    this.sit = s; this.idx = idx;
    this.stage = D.stages.find(g => g.ids.indexOf(s.id) >= 0) || D.stages[0];
    this.step = 1; this.finished = false;
    this.A = this.initA(s.task);
    this.render();
  },

  initA(t) {
    switch (t.type) {
      case 'basket': return { added: {}, cnt: {}, badTried: false, badId: '', pop: null };
      case 'lens': return { focus: null, seen: {}, removed: null, chosen: null };
      case 'calc': return { entry: '', lhs: null, op: null, result: null, src: null, computed: {}, chosen: null, err: '' };
      case 'budget': return { items: t.items.map(i => Object.assign({}, i)), removed: {}, swapped: {}, openAlt: null, touched: false };
      case 'pay':
        if (t.mode === 'scan') return { scanned: {}, beep: null };
        if (t.mode === 'card') return { stage: 'idle', method: '' };
        return { stage: 'pay', wallet: t.wallet.map(w => Object.assign({ used: 0 }, w)), drawer: t.drawer.map(w => Object.assign({ used: 0 }, w)), got: [], gotSum: 0 };
      case 'receipt':
        if (t.mode === 'item') return { sel: null };
        return { sel: null, showChoices: false };
      case 'ask': return { bubble: null, bubbleOk: false, reply: '', item: null };
      default: return {};
    }
  },

  /* ================= layout ================= */
  render() {
    const s = this.sit, g = this.stage, total = D.sits.length;
    const gp = g.ids.indexOf(s.id);
    document.getElementById('app').innerHTML = `
    <div class="sv">
      <header class="sv-top">
        <button class="back" onclick="L04.go('stage',${g.no})">‹ 스테이지</button>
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
          <div class="sv-shop" id="svPhone"></div>
          <div class="sv-note" id="svNote">🛍️ 장보기 화면 미리 보기</div>
        </section>
      </main>
    </div>`;
    this.renderLeft();
    this.renderShop(false);
    this.setFb({ kind: 'hint', text: '왼쪽 질문을 읽고 알맞은 행동을 골라요. 고르면 오른쪽에서 바로 직접 해 볼 수 있어요.' });
    window.onresize = null;
  },

  /* ================= left column ================= */
  renderLeft() {
    const s = this.sit, bar = document.getElementById('stepBar'), opts = document.getElementById('svOpts');
    if (!bar || !opts) return;
    if (this.step === 1) {
      bar.className = 'step-bar s1';
      bar.innerHTML = `<span class="sb-n">1단계</span><b>알맞은 행동을 고르세요</b><span class="sb-d">고르면 오른쪽에서 직접 해 봐요</span>`;
      opts.innerHTML = s.opts.map((o, i) => this.optHtml(o, i)).join('');
    } else {
      bar.className = 'step-bar s2';
      bar.innerHTML = `<span class="sb-n">2단계</span><b>고르자마자 바로 직접 해 보기!</b><span class="sb-d">오른쪽 장보기 화면</span>`;
      opts.innerHTML = this.step2Html();
    }
  },
  optHtml(o, i) {
    const num = ['①', '②', '③', '④'][i];
    return `<button class="opt" id="opt${i}" onclick="SIT.pick(${i})" aria-label="${esc(o.t)}">
      <span class="num">${num}</span><span class="txt">${esc(o.t)}</span></button>`;
  },
  step2Html() {
    const items = this.checklist();
    const now = items.findIndex(x => !x.done);
    return `<div class="s2-card">
      <div class="s2-h"><span class="s2-ar">👉</span> 이제 오른쪽에서 직접 해보세요!</div>
      <ul class="s2-list">${items.map((it, i) => `<li class="${it.done ? 'done' : (i === now ? 'now' : '')}"><i>${it.done ? '✓' : ''}</i><span>${esc(it.t)}</span></li>`).join('')}</ul>
      <div class="s2-tip">${esc(this.sit.task.hint || '오른쪽 화면에서 차례대로 해내면 이 문제를 끝낼 수 있어요.')}</div>
    </div>`;
  },
  checklist() {
    const s = this.sit, t = s.task, A = this.A;
    switch (t.type) {
      case 'basket': {
        const req = t.items.filter(i => i.req), n = req.filter(i => A.added[i.id]).length;
        return [{ t: `메모에 있는 물건 담기 (${n}/${req.length})`, done: n === req.length }, { t: '메모에 없는 사고 싶은 것 참기', done: this.finished }];
      }
      case 'lens': {
        const seenN = Object.keys(A.seen).length;
        const act = t.mode === 'expired' ? '소비기한 지난 우유 빼기' : '가장 싼 상품 고르기';
        return [{ t: '돋보기로 물건 살펴보기', done: seenN > 0 }, { t: act, done: this.finished }];
      }
      case 'calc': {
        const c = Object.keys(A.computed).length;
        return [{ t: '계산기로 1개당 가격 계산하기', done: c > 0 }, { t: '더 싼 쪽 고르기', done: this.finished }];
      }
      case 'budget':
        return [{ t: '예산 게이지 확인하고 조정하기', done: A.touched }, { t: `예산 ${won(t.limit)} 안에 맞추기`, done: this.finished }];
      case 'pay':
        if (t.mode === 'scan') { const n = Object.keys(A.scanned).length; return [{ t: `바코드 스캔하기 (${n}/${t.items.length})`, done: n === t.items.length }, { t: '결제하기', done: this.finished }]; }
        if (t.mode === 'card') return [{ t: '카드 꽂기 또는 태그하기', done: A.stage === 'auth' || A.stage === 'approved' }, { t: '승인 완료 확인하고 카드 챙기기', done: this.finished }];
        return [{ t: '거스름돈 이상으로 현금 내기', done: A.stage !== 'pay' }, { t: '거스름돈 세어서 챙기기', done: this.finished }];
      case 'receipt':
        if (t.mode === 'item') return [{ t: '영수증 항목 눌러 대조하기', done: A.sel != null }, { t: '잘못 찍힌 항목 찾아 말하기', done: this.finished }];
        return [{ t: '거스름돈 칸 눌러 확인하기', done: A.sel != null }, { t: '맞는 거스름돈 고르기', done: this.finished }];
      case 'ask':
        return [{ t: '직원에게 알맞게 물어보기', done: A.bubbleOk }, { t: '안내받은 대체품 고르기', done: this.finished }];
      default: return [];
    }
  },

  /* ================= right column: shop screen ================= */
  renderShop(slide) {
    const el = document.getElementById('svPhone');
    if (!el) return;
    const locked = this.step === 1;
    const note = document.getElementById('svNote');
    if (note) note.textContent = locked ? '🛍️ 장보기 화면 미리 보기' : '🛍️ 오른쪽 화면을 직접 눌러 조작해요';
    el.innerHTML = `<div class="shop ${locked ? 'locked' : ''} ${slide ? 'slide-in' : ''}">${this.shopHtml(locked)}</div>${locked ? '<div class="shop-lock">💡 왼쪽에서 알맞은 행동을 고르면, 여기서 바로 직접 해 볼 수 있어요</div>' : ''}`;
  },

  shopHtml(locked) {
    const t = this.sit.task;
    switch (t.type) {
      case 'basket': return this.htmlBasket(t, locked);
      case 'lens': return this.htmlLens(t, locked);
      case 'calc': return this.htmlCalc(t, locked);
      case 'budget': return this.htmlBudget(t, locked);
      case 'pay': return t.mode === 'scan' ? this.htmlScan(t) : (t.mode === 'card' ? this.htmlCard(t) : this.htmlCash(t));
      case 'receipt': return t.mode === 'item' ? this.htmlReceiptItem(t) : this.htmlReceiptChange(t);
      case 'ask': return this.htmlAsk(t);
      default: return '';
    }
  },

  /* -------- S1 · basket -------- */
  htmlBasket(t, locked) {
    const A = this.A;
    const reqItems = t.items.filter(i => i.req);
    const addedN = reqItems.filter(i => A.added[i.id]).length;
    const total = reqItems.filter(i => A.added[i.id]).reduce((s, i) => s + i.price, 0);
    const reqN = reqItems.length;
    const memo = `<div class="memo-mini">
        <div class="mm-pin">📝</div>
        <div class="mm-t">${esc(t.memo.title)}</div>
        ${t.memo.lines.map(l => `<p>${esc(l)}</p>`).join('')}
      </div>`;
    const shelf = t.items.map(it => {
      const on = !!A.added[it.id];
      const need = it.qty || 1;
      const got = on ? need : (A.cnt && A.cnt[it.id] || 0);
      const pic = it.img ? `<img class="p-img" src="${it.img}" alt="" draggable="false">` : it.icon;
      const badge = on ? `<span class="p-ck">✓ ${need > 1 ? need + '개 담음' : '담음'}</span>`
        : (need > 1 && got > 0 ? `<span class="p-ck p-prog">${got}/${need}</span>` : (need > 1 ? `<span class="p-ck p-need">${need}번 탭</span>` : ''));
      return `<button class="prod ${on ? 'in' : ''} ${got > 0 && !on ? 'part' : ''} ${A.pop === it.id ? 'just' : ''}" ${locked ? 'disabled' : `onclick="SIT.basketTap('${it.id}')"`} aria-label="${esc(it.name)} ${won(it.price)}">
        <span class="p-ic ${it.img ? 'p-pic' : ''}">${pic}</span>
        <span class="p-nm">${esc(it.name)}</span>
        <span class="p-pr">${won(it.price)}</span>
        ${badge}
      </button>`;
    }).join('');
    const chips = addedN
      ? reqItems.filter(i => A.added[i.id]).map(i => {
          const need = i.qty || 1;
          return `<span class="bk-chip ${A.pop === i.id ? 'drop' : ''}">${i.img ? `<img class="bk-ic" src="${i.img}" alt="">` : i.icon} ${esc(i.name)}${need > 1 ? ` ×${need}` : ''}</span>`;
        }).join('')
      : (reqItems.some(i => (A.cnt && A.cnt[i.id]) > 0)
          ? reqItems.filter(i => (A.cnt && A.cnt[i.id]) > 0).map(i => `<span class="bk-chip drop">${i.img ? `<img class="bk-ic" src="${i.img}" alt="">` : i.icon} ${esc(i.name)} ${A.cnt[i.id]}/${i.qty || 1}</span>`).join('')
          : '<span class="bk-empty">바구니가 비어 있어요</span>');
    const budgetLine = t.budget ? `<div class="bk-budget ${total > t.budget ? 'over' : ''}">예산 ${won(t.budget)} · 사용 ${won(total)}</div>` : '';
    return `${shopHead('🧺', '필요한 물건만 바구니에 담기')}
      <div class="basket-wrap">
        ${memo}
        <div class="shelf-scene">
          <div class="shelf-grid">${shelf}</div>
        </div>
      </div>
      <div class="basket-bar">
        <div class="bk-row">
          <div class="bk-visual ${A.pop ? 'pop' : ''}" aria-hidden="true"><img class="bk-img" src="img/3d/prop-basket.webp" alt=""><span class="bk-badge">${addedN}</span></div>
          <div class="bk-info">
            <div class="bk-top"><span>🧺 내 바구니</span><b>${addedN}/${reqN}개 · ${won(total)}</b></div>
            <div class="bk-items">${chips}</div>
            ${budgetLine}
          </div>
        </div>
      </div>`;
  },
  basketTap(id) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, it = t.items.find(x => x.id === id);
    if (!it) return;
    if (it.req) {
      const need = it.qty || 1;
      if (A.added[id]) {
        if (need > 1) { Snd.tap(); this.setFb({ kind: 'hint', text: `${it.name}은(는) 이미 ${need}개를 다 담았어요.` }); return; }
        delete A.added[id]; delete A.cnt[id]; Snd.tap(); this.refresh(); return;
      }
      A.cnt[id] = (A.cnt[id] || 0) + 1;
      A.pop = id;
      if (A.cnt[id] >= need) A.added[id] = true;
      Snd.pop();
      this.refresh();
      const n = t.items.filter(i => i.req && A.added[i.id]).length, reqN = t.items.filter(i => i.req).length;
      if (A.cnt[id] < need) {
        this.setFb({ kind: 'ok', text: `${it.name} ${A.cnt[id]}/${need}${it.unit || '개'} 담았어요. 하나씩 더 눌러요!` });
      } else if (n === reqN) this.complete();
      else this.setFb({ kind: 'ok', text: `바구니에 담았어요! (${n}/${reqN}) 남은 물건을 찾아 담아요.` });
      this.later(() => { if (this.A === A) { A.pop = null; const el = document.querySelector('.bk-visual'); if (el) el.classList.remove('pop'); } }, 500);
    } else {
      A.badTried = true; A.badId = id; Snd.err();
      this.refresh();
      this.setFb({ kind: 'err', text: it.bad || '메모에 없는 물건이에요. 참아요!' });
      this.later(() => { const el = document.getElementById('shelfGrid'); if (el) el.classList.remove('shake'); }, 400);
    }
  },

  /* -------- S2 · lens -------- */
  /* [현실감 업] 상품 패키지 클로즈업 + 빈 라벨 패널 위 HTML 소비기한·단위가격 (manifest.overlay.labelPanel %) */
  PRODUCT_IMG: {
    B04: 'img/step2-product-milk.png', B05: 'img/step2-product-snack.png', B06: 'img/step2-product-water.png',
  },
  PRODUCT_PANEL: {
    B04: { x: 34.38, y: 57.42, w: 30.57, h: 31.64, cap: '소비기한' },
    B05: { x: 29.79, y: 53.71, w: 20.02, h: 24.41, cap: '100g당 가격' },
    B06: { x: 36.33, y: 41.5,  w: 27.64, h: 18.07, cap: '100ml당 가격' },
  },
  htmlLens(t, locked) {
    const A = this.A;
    const focused = t.products.find(p => p.id === A.focus) || null;
    const shelf = t.products.map(p => {
      const f = A.focus === p.id;
      return `<button class="prod lens-prod ${f ? 'focus' : ''}" ${locked ? 'disabled' : `onclick="SIT.lensTap('${p.id}')"`} aria-label="${esc(p.name)} ${won(p.price)}">
        <span class="p-ic">${p.icon}</span>
        <span class="p-nm">${esc(p.name)}</span>
        <span class="p-pr">${won(p.price)}${p.size ? ` · ${esc(p.size)}` : ''}</span>
        <span class="lens-tag ${A.seen[p.id] ? '' : 'blur'}">${esc(p.tag)}</span>
        ${f ? '<span class="lens-ring"></span>' : ''}
      </button>`;
    }).join('');
    let lensView = `<div class="lens-empty"><span class="lens-ico">🔍</span><p>물건을 눌러 돋보기로<br>작은 글씨를 크게 봐요</p></div>`;
    if (focused) {
      const actBtn = t.mode === 'expired'
        ? `<button class="btn red lens-act" onclick="SIT.lensAct()">기한 지난 것 빼기</button>`
        : `<button class="btn lens-act" onclick="SIT.lensAct()">이걸로 고르기</button>`;
      const img = this.PRODUCT_IMG[this.sit.id], pn = this.PRODUCT_PANEL[this.sit.id];
      const photo = img && pn
        ? `<div class="lens-photo"><div class="lens-photo-in">
            <img class="lens-img" src="${img}" alt="${esc(focused.name)} 상품 클로즈업" draggable="false">
            <span class="lens-tagchip" style="left:${pn.x}%;top:${pn.y}%;width:${pn.w}%;height:${pn.h}%">${focused.tag.indexOf(pn.cap) === 0 ? '' : `<small>${pn.cap}</small>`}<b>${esc(focused.tag)}</b></span>
          </div></div>`
        : '';
      lensView = `<div class="lens-view ${photo ? 'with-photo' : ''}">
          ${photo}
          <div class="lens-side">
            <div class="lens-info"><b>${focused.icon} ${esc(focused.name)}</b><small>${won(focused.price)}${focused.size ? ' · ' + esc(focused.size) : ''}</small></div>
            ${locked ? '' : actBtn}
          </div>
        </div>`;
    }
    return `${shopHead('🔍', '돋보기로 가격표·소비기한 확인하기')}
      ${t.mode === 'expired' ? `<div class="today-chip">📅 오늘은 ${esc(t.today)}</div>` : ''}
      <div class="lens-wrap"><div class="shelf-grid cols3">${shelf}</div>${lensView}</div>`;
  },
  lensTap(id) {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    A.focus = id;
    if (!A.seen[id]) { A.seen[id] = true; Snd.ping(); } else Snd.tap();
    this.refresh();
    this.setFb({ kind: 'hint', text: '돋보기로 크게 봤어요. 이제 무엇을 할지 정해요.' });
  },
  lensAct() {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, p = t.products.find(x => x.id === A.focus);
    if (!p) return;
    if (t.mode === 'expired') {
      if (p.bad) { A.removed = p.id; Snd.ok(); this.refresh(); this.complete(); }
      else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: `이 우유는 아직 소비기한이 남았어요 (${p.tag}). 기한이 지난 우유를 빼요.` }); }
    } else {
      if (p.ok) { A.chosen = p.id; Snd.ok(); this.refresh(); this.complete(); }
      else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: `이 상품은 ${p.tag}이에요. 더 싼 것을 찾아보세요.` }); }
    }
  },

  /* -------- S3 · calculator -------- */
  htmlCalc(t, locked) {
    const A = this.A;
    const fmtN = n => (Math.round(n * 10) / 10).toLocaleString('ko-KR');
    const opts = t.options.map(o => {
      const done = A.computed[o.id] != null;
      return `<div class="calc-opt ${A.src === o.id ? 'src' : ''} ${done ? 'seen' : ''}">
        <div class="co-top"><span class="p-ic">${o.icon}</span><div><b>${esc(o.name)}</b><small>${won(o.price)} · ${o.count}${esc(t.unit)}</small></div></div>
        ${done ? `<div class="co-result">1${esc(t.unit)}당 <b>${fmtN(A.computed[o.id])}원</b></div>` : '<div class="co-result none">1개당 가격을 계산해 봐요</div>'}
        <div class="co-btns">
          <button class="mini-btn" ${locked ? 'disabled' : `onclick="SIT.calcLoad('${o.id}')"`}>계산기에 넣기</button>
          <button class="mini-btn pri" ${locked ? 'disabled' : `onclick="SIT.calcPick('${o.id}')"`}>이걸 고르기</button>
        </div>
      </div>`;
    }).join('');
    const disp = A.result != null ? fmtN(A.result) + '원' : (A.entry === '' ? '0' : Number(A.entry).toLocaleString('ko-KR'));
    const sub = A.result != null ? '= 결과 · 1개당 가격' : (A.op ? `${(A.lhs || 0).toLocaleString('ko-KR')} ÷ ? · 개수를 누르고 =` : (A.entry ? '÷ 를 누르고 개수를 눌러요' : '상품을 넣고 ÷ 개수 ='));
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', 'C', '÷', '='].map(k =>
      `<button class="ck ${k === '=' ? 'eq' : (k === '÷' ? 'op' : (k === 'C' ? 'cl' : ''))}" ${locked ? 'disabled' : `onclick="SIT.calcKey('${k}')"`}>${k}</button>`).join('');
    return `${shopHead('🧮', '계산기로 단품 vs 행사 비교')}
      <div class="calc-need">📌 ${esc(t.need)}</div>
      <div class="calc-opts">${opts}</div>
      <div class="calc-panel">
        <div class="calc-disp"><small>${esc(sub)}</small><b id="calcDisp">${disp}</b><span class="cd-op">${A.op ? '÷' : ''}</span></div>
        <div class="calc-keys">${keys}</div>
      </div>`;
  },
  calcLoad(id) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, o = t.options.find(x => x.id === id);
    A.entry = String(o.price); A.lhs = null; A.op = null; A.result = null; A.src = id; A.count = o.count;
    Snd.tap(); this.refresh();
    this.setFb({ kind: 'hint', text: `계산기에 ${won(o.price)}을 넣었어요. ÷ 를 누르고 ${o.count}${t.unit}을 눌러 1개당 가격을 구해요.` });
  },
  calcKey(k) {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    if (k === 'C') { A.entry = ''; A.lhs = null; A.op = null; A.result = null; A.src = null; Snd.tap(); this.refresh(); return; }
    if (k === '÷') {
      if (A.entry === '') return;
      A.lhs = Number(A.entry); A.op = '÷'; A.entry = ''; A.result = null; Snd.tap(); this.refresh(); return;
    }
    if (k === '=') {
      if (A.lhs == null || A.entry === '' || Number(A.entry) === 0) { Snd.err(); this.setFb({ kind: 'err', text: '먼저 상품을 계산기에 넣고 ÷ 개수 순서로 눌러요.' }); return; }
      const r = A.lhs / Number(A.entry);
      A.result = r; A.computed[A.src] = r; A.count = Number(A.entry);
      Snd.ok(); this.refresh();
      this.setFb({ kind: 'ok', text: `1개당 ${(Math.round(r * 10) / 10).toLocaleString('ko-KR')}원! 다른 상품도 계산해 비교해요.` });
      return;
    }
    // digit
    if (A.result != null) { A.result = null; A.entry = ''; A.lhs = null; A.op = null; }
    if (A.entry.length >= 7) return;
    A.entry = (A.entry === '0' ? '' : A.entry) + k;
    Snd.tap(); this.refresh();
  },
  calcPick(id) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, o = t.options.find(x => x.id === id);
    if (A.computed[id] == null) { Snd.err(); this.setFb({ kind: 'err', text: '고르기 전에 이 상품을 계산기에 넣고 1개당 가격을 먼저 계산해요.' }); return; }
    if (o.ok) { A.chosen = id; Snd.ok(); this.refresh(); this.complete(); }
    else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: '1개당 가격이 더 비싸요. 계산 결과를 비교해 더 싼 쪽을 골라요.' }); }
  },

  /* -------- S4 · budget -------- */
  totalBudget() { return this.A.items.filter(i => !this.A.removed[i.id]).reduce((s, i) => s + i.price, 0); },
  htmlBudget(t, locked) {
    const A = this.A;
    const total = this.totalBudget(), over = total > t.limit;
    const pct = Math.min(100, Math.round(total / t.limit * 100));
    const rows = A.items.filter(i => !A.removed[i.id]).map(i => {
      const sw = A.swapped[i.id];
      return `<div class="bud-item ${sw ? 'swapped' : ''}">
        <span class="p-ic">${i.icon}</span>
        <div class="bi-mid"><b>${esc(sw ? sw.name : i.name)}${i.req ? ' <em class="req">꼭 필요</em>' : ''}</b><small>${sw ? `<s>${won(i.price)}</s> → ${won(sw.price)}` : won(i.price)}</small></div>
        <div class="bi-btns">
          ${i.alts ? `<button class="mini-btn" ${locked ? 'disabled' : `onclick="SIT.altOpen('${i.id}')"`}>바꾸기</button>` : ''}
          <button class="mini-btn ghost" ${locked ? 'disabled' : `onclick="SIT.budgetRemove('${i.id}')"`}>빼기</button>
        </div>
      </div>`;
    }).join('');
    const alt = A.openAlt ? A.items.find(i => i.id === A.openAlt) : null;
    const altSheet = alt ? `<div class="alt-sheet">
        <div class="alt-h">${esc(alt.name)} 대신 바꿀 수 있는 상품</div>
        ${alt.alts.map((a, k) => `<button class="alt-row" onclick="SIT.altPick('${alt.id}',${k})"><span>${a.icon} ${esc(a.name)}</span><b>${won(a.price)}</b></button>`).join('')}
        <button class="alt-cancel" onclick="SIT.altOpen(null)">닫기</button>
      </div>` : '';
    return `${shopHead('🛒', '예산 게이지 · 예산 안에 맞추기')}
      <div class="bg-gauge ${over ? 'over' : 'ok'}">
        <div class="bg-row"><span>예산 ${won(t.limit)}</span><b>${over ? '초과 −' + won(total - t.limit) : '남은 돈 ' + won(t.limit - total)}</b></div>
        <div class="bg-bar"><i style="width:${pct}%"></i></div>
        <div class="bg-tot">합계 <b>${won(total)}</b> / ${won(t.limit)}</div>
      </div>
      <div class="bud-list">${rows}</div>
      ${altSheet}`;
  },
  budgetRemove(id) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, it = A.items.find(x => x.id === id);
    if (!it) return;
    A.touched = true;
    if (it.req) { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: '이건 꼭 필요한 물건이에요. 빼지 말고 다른 방법을 찾아봐요.' + (it.alts ? ' ‘바꾸기’로 더 싼 대체품을 골라요.' : '') }); return; }
    A.removed[id] = true; Snd.pop(); this.refresh();
    const total = this.totalBudget();
    if (total <= t.limit) this.complete();
    else this.setFb({ kind: 'hint', text: `뺐지만 아직 ${won(total - t.limit)} 초과예요. 더 조정해요.` });
  },
  altOpen(id) {
    if (this.step !== 2 || this.finished) return;
    Snd.tap(); this.A.openAlt = id; this.A.touched = true; this.refresh();
  },
  altPick(id, k) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, it = A.items.find(x => x.id === id), alt = it.alts[k];
    A.openAlt = null;
    const base = it.price; it.price = alt.price;
    A.swapped[id] = { name: alt.name, price: alt.price, icon: alt.icon };
    const total = this.totalBudget();
    if (total <= t.limit) { Snd.ok(); this.refresh(); this.complete(); return; }
    Snd.tap(); this.refresh();
    this.setFb({ kind: 'err', text: `${alt.name} ${won(alt.price)}으로 바꿔도 ${won(total)}이라 아직 ${won(total - t.limit)} 초과예요. 더 싼 것으로 바꿔 봐요.` });
  },

  /* -------- S5 · pay -------- */
  htmlScan(t) {
    const A = this.A;
    const left = t.items.filter((it, i) => !A.scanned[i]);
    const doneList = t.items.map((it, i) => A.scanned[i] ? it : null).filter(Boolean);
    const total = doneList.reduce((s, it) => s + it.price, 0);
    const all = Object.keys(A.scanned).length === t.items.length;
    return `<div class="shop-head"><span class="ic">🧾</span><b>셀프 계산대</b><span class="shop-step">① 바코드 스캔 → ② 결제</span></div>
      <div class="scan-desk">
        <div class="scan-items">${left.map((it, k) => {
          const idx = t.items.indexOf(it);
          return `<button class="scan-item" onclick="SIT.scanTap(${idx})" aria-label="${esc(it.name)} 스캔"><span class="p-ic ${it.img ? 'p-pic' : ''}">${it.img ? `<img class="p-img" src="${it.img}" alt="">` : it.icon}</span><span class="p-nm">${esc(it.name)}</span><span class="barcode"></span></button>`;
        }).join('') || '<div class="scan-empty">모두 스캔했어요! 아래 결제하기를 눌러요.</div>'}</div>
        <div class="scan-beam ${A.beep ? 'beep' : ''}"><img class="scan-scanner" src="img/3d/prop-scanner.webp" alt="바코드 스캐너"><span>${A.beep ? '삑!' : '스캐너에 대기'}</span></div>
      </div>
      <div class="scan-list">
        ${doneList.map(it => `<div class="scan-line"><span>${it.img ? `<img class="bk-ic" src="${it.img}" alt="">` : it.icon} ${esc(it.name)}</span><b>${won(it.price)}</b></div>`).join('') || '<div class="scan-none">아직 스캔한 물건이 없어요</div>'}
        <div class="scan-total"><span>합계</span><b>${won(total)}</b></div>
        <button class="btn scan-pay" ${all ? '' : 'disabled'} onclick="SIT.scanPay()">결제하기 →</button>
      </div>`;
  },
  scanTap(i) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A;
    if (A.scanned[i]) return;
    A.scanned[i] = true; A.beep = i; Snd.beep();
    this.refresh();
    const it = t.items[i];
    this.setFb({ kind: 'ok', text: `삑! ${it.name} ${won(it.price)}이 화면에 찍혔어요.` });
    this.later(() => { if (this.A) { this.A.beep = null; const b = document.querySelector('.scan-beam'); if (b) b.classList.remove('beep'); } }, 600);
  },
  scanPay() {
    if (this.step !== 2 || this.finished) return;
    if (Object.keys(this.A.scanned).length !== this.sit.task.items.length) return;
    Snd.ok(); this.complete();
  },

  htmlCard(t) {
    const A = this.A;
    if (A.stage === 'idle') {
      return `<div class="shop-head"><span class="ic">💳</span><b>카드 결제</b></div>
        <div class="cardpay">
          <div class="cp-amt"><small>결제 금액</small><b>${won(t.total)}</b></div>
          <div class="cp-reader">
            <button class="cp-card cp-3d" onclick="SIT.cardTap()" aria-label="카드 꺼내기"><img class="cp-card-img" src="img/3d/prop-card.webp" alt="내 카드"><span class="cp-tx">내 카드</span></button>
            <div class="cp-reader-slot"><span class="cp-num">${won(t.total)}</span><small>카드 리더기</small></div>
          </div>
          <div class="cp-hint">💳 카드를 눌러 결제를 시작해요</div>
        </div>`;
    }
    if (A.stage === 'reader') {
      return `<div class="shop-head"><span class="ic">💳</span><b>카드 결제 · 방법 선택</b></div>
        <div class="cardpay">
          <div class="cp-amt"><small>결제 금액</small><b>${won(t.total)}</b></div>
          <div class="cp-methods">
            <button class="cp-method" onclick="SIT.cardUse('ic')"><span>⬇</span><b>IC 카드 꽂기</b><small>리더기 아래쪽 구멍에 카드를 끝까지 꽂아요</small></button>
            <button class="cp-method" onclick="SIT.cardUse('tag')"><span>📶</span><b>카드 태그</b><small>카드를 리더기 위에 살짝 대요</small></button>
          </div>
          <button class="cp-back" onclick="SIT.cardTap()">← 카드 다시 넣기</button>
        </div>`;
    }
    if (A.stage === 'auth') {
      return `<div class="shop-head"><span class="ic">💳</span><b>카드 결제 · 승인 중</b></div>
        <div class="cardpay"><div class="cp-amt"><small>결제 금액</small><b>${won(t.total)}</b></div>
        <div class="cp-wait"><span class="spin"></span> 카드 승인을 확인하는 중…</div></div>`;
    }
    return `<div class="shop-head"><span class="ic">✅</span><b>카드 결제 완료</b></div>
      <div class="cardpay">
        <div class="cp-ok"><div class="cp-ok-ic">✓</div><b>승인 완료</b><small>${won(t.total)} · ${A.method === 'ic' ? 'IC 카드 꽂기' : '카드 태그'}</small></div>
        <button class="btn cp-fin" onclick="SIT.cardFinish()">카드 챙기고 영수증 받기</button>
      </div>`;
  },
  cardTap() {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    if (A.stage === 'idle') { A.stage = 'reader'; Snd.tap(); }
    else if (A.stage === 'reader') { A.stage = 'idle'; Snd.tap(); }
    this.refresh();
  },
  cardUse(m) {
    if (this.step !== 2 || this.finished) return;
    const A = this.A;
    A.method = m; A.stage = 'auth'; Snd.coin(); this.refresh();
    this.setFb({ kind: 'hint', text: m === 'ic' ? '카드를 리더기 구멍에 끝까지 꽂았어요. 승인을 기다려요.' : '카드를 리더기에 살짝 댔어요. 승인을 기다려요.' });
    this.later(() => { if (this.A && this.A.stage === 'auth') { this.A.stage = 'approved'; Snd.ok(); this.refresh(); this.setFb({ kind: 'ok', text: '승인 완료! 카드를 챙기고 영수증을 받아요.' }); } }, 900);
  },
  cardFinish() {
    if (this.step !== 2 || this.finished) return;
    Snd.ok(); this.complete();
  },

  cashPaid() { return this.A.wallet.reduce((s, w) => s + w.v * w.used, 0); },
  cashChange() { return Math.max(0, this.cashPaid() - this.sit.task.total); },
  htmlCash(t) {
    const A = this.A;
    const paid = this.cashPaid(), change = this.cashChange();
    const enough = paid >= t.total;
    const wallet = A.wallet.map((w, i) => `<button class="money ${w.used >= w.n ? 'out' : ''}" ${A.stage !== 'pay' || w.used >= w.n ? 'disabled' : `onclick="SIT.cashAdd(${i})"`} aria-label="${w.label} 넣기">
        <span class="m-v">${w.label}</span><small>${w.n - w.used}개 남음</small></button>`).join('');
    if (A.stage === 'pay') {
      return `<div class="shop-head"><span class="ic">💵</span><b>현금 결제</b></div>
        <div class="cash-top">
          <div><small>결제 금액</small><b>${won(t.total)}</b></div>
          <div><small>낸 금액</small><b class="${enough ? 'ok' : 'short'}">${won(paid)}</b></div>
        </div>
        <div class="cash-wallet">${wallet}</div>
        <div class="cash-tray">
          <span class="ct-l">낸 돈</span>
          <div class="ct-chips">${A.wallet.flatMap((w, i) => Array.from({ length: w.used }, () => `<button class="ct-chip" onclick="SIT.cashRemove(${i})">${w.label}</button>`)).join('') || '<span class="bk-empty">지폐·동전을 눌러 내요</span>'}</div>
        </div>
        <button class="btn cash-pay" ${enough ? '' : 'disabled'} onclick="SIT.cashPay()">${enough ? `현금 결제하기 (거스름돈 ${won(change)})` : `더 내야 해요 (${won(t.total - paid)} 부족)`}</button>`;
    }
    // change stage
    const got = A.gotSum;
    const drawer = A.drawer.map((d, i) => `<button class="money coin ${A.gotSum + d.v > change ? 'over' : ''}" ${A.gotSum + d.v > change || d.used >= d.n ? 'disabled' : `onclick="SIT.cashTake(${i})"`} aria-label="${d.v}원 챙기기">
        <span class="m-v">${d.v.toLocaleString('ko-KR')}원</span></button>`).join('');
    return `<div class="shop-head"><span class="ic">🪙</span><b>거스름돈 챙기기</b></div>
      <div class="cash-top">
        <div><small>낸 금액</small><b>${won(paid)}</b></div>
        <div><small>거스름돈</small><b class="ok">${won(change)}</b></div>
      </div>
      <div class="cash-note">${won(paid)} − ${won(t.total)} = <b>${won(change)}</b> · 딱 맞게 골라 챙겨요</div>
      <div class="cash-drawer">${drawer}</div>
      <div class="cash-tray">
        <span class="ct-l">챙긴 돈</span>
        <div class="ct-chips">${A.got.map(g => `<span class="ct-chip static">${g.toLocaleString('ko-KR')}원</span>`).join('') || '<span class="bk-empty">거스름돈 동전을 눌러 챙겨요</span>'}</div>
        <b class="ct-sum">${won(got)} / ${won(change)}</b>
      </div>
      <button class="btn cash-pay" ${got === change ? '' : 'disabled'} onclick="SIT.cashDone()">거스름돈 챙기기 ✓</button>`;
  },
  cashAdd(i) {
    if (this.step !== 2 || this.finished || this.A.stage !== 'pay') return;
    const w = this.A.wallet[i];
    if (w.used >= w.n) return;
    w.used += 1; Snd.coin(); this.refresh();
  },
  cashRemove(i) {
    if (this.step !== 2 || this.finished || this.A.stage !== 'pay') return;
    const w = this.A.wallet[i];
    if (w.used <= 0) return;
    w.used -= 1; Snd.tap(); this.refresh();
  },
  cashPay() {
    if (this.step !== 2 || this.finished || this.A.stage !== 'pay') return;
    const paid = this.cashPaid();
    if (paid < this.sit.task.total) return;
    if (this.cashChange() === 0) { Snd.ok(); this.complete(); return; }
    this.A.stage = 'change'; Snd.ping(); this.refresh();
    this.setFb({ kind: 'ok', text: `거스름돈은 ${won(this.cashChange())}이에요. 동전을 눌러 딱 맞게 챙겨요.` });
  },
  cashTake(i) {
    if (this.step !== 2 || this.finished || this.A.stage !== 'change') return;
    const A = this.A, d = A.drawer[i], change = this.cashChange();
    if (A.gotSum + d.v > change) { Snd.err(); this.setFb({ kind: 'err', text: '거스름돈보다 많아요. 필요한 금액만큼만 챙겨요.' }); return; }
    d.used += 1; A.got.push(d.v); A.gotSum += d.v; Snd.coin(); this.refresh();
    if (A.gotSum === change) this.setFb({ kind: 'ok', text: `거스름돈 ${won(change)}을 딱 맞게 골랐어요. ‘거스름돈 챙기기’를 눌러요.` });
  },
  cashDone() {
    if (this.step !== 2 || this.finished) return;
    if (this.A.gotSum !== this.cashChange()) return;
    Snd.ok(); this.complete();
  },

  /* -------- S6 · receipt -------- */
  htmlReceiptItem(t) {
    const A = this.A;
    const total = t.lines.reduce((s, l) => s + l.p, 0);
    const lines = t.lines.map((l, i) => `<button class="rcpt-line ${A.sel === i ? 'sel' : ''}" onclick="SIT.rcptTap(${i})">
        <span>${esc(l.n)}</span><b>${won(l.p)}</b></button>`).join('');
    const sel = A.sel != null ? t.lines[A.sel] : null;
    return `<div class="shop-head"><span class="ic">🧾</span><b>영수증 대조</b></div>
      <div class="rcpt-wrap">
        <div class="rcpt-paper">
          <div class="rcpt-h">행복마트 · 영수증</div>
          <div class="rcpt-sub">2026-12-30 · 계산대 02</div>
          <div class="rcpt-lines">${lines}</div>
          <div class="rcpt-total"><span>합계</span><b>${won(total)}</b></div>
        </div>
        <div class="rcpt-side">
          <div class="rcpt-bought"><b>🛍️ 산 물건 목록</b><div class="rb-chips">${t.bought.map(b => `<span class="bk-chip">${esc(b)}</span>`).join('')}</div></div>
          ${sel ? `<div class="rcpt-focus"><b>${esc(sel.n)} · ${won(sel.p)}</b><small>산 물건 목록에 있나요?</small>
            <button class="btn red rcpt-say" onclick="SIT.rcptSay()">이 항목이 이상해요!</button></div>`
            : '<div class="rcpt-hint">영수증 항목을 눌러 산 물건 목록과 대조해요</div>'}
        </div>
      </div>`;
  },
  rcptTap(i) {
    if (this.step !== 2 || this.finished) return;
    this.A.sel = i; Snd.tap(); this.refresh();
  },
  rcptSay() {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task, A = this.A, l = t.lines[A.sel];
    if (!l) return;
    if (l.bad) { Snd.ok(); this.complete(); }
    else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: `‘${l.n}’은 산 물건 목록에 있고 가격도 맞아요. 다른 항목을 살펴봐요.` }); }
  },

  htmlReceiptChange(t) {
    const A = this.A;
    return `<div class="shop-head"><span class="ic">🧾</span><b>영수증 · 거스름돈 확인</b></div>
      <div class="rcpt-wrap">
        <div class="rcpt-paper">
          <div class="rcpt-h">행복마트 · 영수증</div>
          <div class="rcpt-sub">2026-12-30 · 계산대 01</div>
          <div class="rcpt-lines">
            <div class="rcpt-line static"><span>받은 금액</span><b>${won(t.paid)}</b></div>
            <div class="rcpt-line static"><span>결제 금액</span><b>${won(t.total)}</b></div>
            <button class="rcpt-line ${A.sel === 'change' ? 'sel' : ''}" onclick="SIT.rcptChangeTap()"><span>거스름돈</span><b>${won(t.printed)}</b></button>
          </div>
          <div class="rcpt-total"><span>영수증 확인 필요</span><b>?</b></div>
        </div>
        <div class="rcpt-side">
          ${A.sel === 'change' ? `<div class="rcpt-focus"><b>${won(t.paid)} − ${won(t.total)} = ?</b><small>거스름돈이 맞는지 계산해요</small>
              <div class="chg-choices">${t.choices.map(v => `<button class="chg-btn" onclick="SIT.changePick(${v})">${won(v)}</button>`).join('')}</div></div>`
            : '<div class="rcpt-hint">‘거스름돈’ 칸을 눌러 확인해요</div>'}
        </div>
      </div>`;
  },
  rcptChangeTap() {
    if (this.step !== 2 || this.finished) return;
    this.A.sel = 'change'; Snd.tap(); this.refresh();
  },
  changePick(v) {
    if (this.step !== 2 || this.finished) return;
    const t = this.sit.task;
    if (v === t.answer) { Snd.ok(); this.complete(); }
    else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: `${won(t.paid)} − ${won(t.total)}을 다시 계산해 봐요.` }); }
  },

  /* -------- S6 · ask -------- */
  htmlAsk(t) {
    const A = this.A;
    const bubbles = t.bubbles.map((b, i) => `<button class="ask-bub ${A.bubble === i ? 'sel' : ''}" onclick="SIT.askTap(${i})">${esc(b.t)}</button>`).join('');
    const items = t.items.map((it, i) => `<button class="prod" onclick="SIT.askItem(${i})"><span class="p-ic">${it.icon}</span><span class="p-nm">${esc(it.name)}</span><span class="p-pr">${won(it.price)}</span></button>`).join('');
    return `<div class="shop-head"><span class="ic">💬</span><b>물건이 없을 때 직원에게 묻기</b></div>
      <div class="ask-wrap">
        <div class="ask-scene">
          <div class="ask-av"><img src="${t.img}" alt="${esc(t.who)}"></div>
          <div class="ask-who">${esc(t.who)}</div>
          <div class="ask-reply ${A.bubbleOk ? 'ok' : (A.reply ? 'bad' : '')}">${A.reply ? esc(A.reply) : '…무엇을 도와드릴까요?'}</div>
        </div>
        <div class="ask-q">내가 할 말을 골라 말해요</div>
        <div class="ask-bubbles">${bubbles}</div>
        ${A.bubbleOk ? `<div class="ask-q">직원이 알려 준 대체품을 골라 담아요</div><div class="shelf-grid cols3">${items}</div>` : ''}
      </div>`;
  },
  askTap(i) {
    if (this.step !== 2 || this.finished || this.A.bubbleOk) return;
    const t = this.sit.task, A = this.A, b = t.bubbles[i];
    A.bubble = i; A.reply = b.reply;
    if (b.ok) { A.bubbleOk = true; Snd.ok(); this.refresh(); this.setFb({ kind: 'ok', text: '알맞게 물어봤어요! 직원이 안내한 대체품을 골라요.' }); }
    else { Snd.err(); this.refresh(); this.setFb({ kind: 'err', text: '다시 물어봐요. 품절인지, 비슷한 다른 과자가 있는지 함께 물어요.' }); }
  },
  askItem(i) {
    if (this.step !== 2 || this.finished || !this.A.bubbleOk) return;
    const t = this.sit.task, it = t.items[i];
    if (it.ok) { this.A.item = i; Snd.ok(); this.complete(); }
    else { Snd.err(); this.setFb({ kind: 'err', text: '직원이 알려 준 대체품(콘스낵)을 골라요.' }); }
  },

  /* ================= step 1: pick ================= */
  pick(i) {
    if (this.step !== 1) return;
    const s = this.sit, o = s.opts[i];
    const el = document.getElementById('opt' + i);
    if (!o.ok) {
      Snd.err();
      if (el) { el.classList.add('wrong', 'shake'); }
      this.setFb({ kind: 'err', text: o.fb || '다시 생각해 보세요.', sub: s.retry });
      return;
    }
    Snd.ok();
    if (el) el.classList.add('correct');
    this.later(() => {
      if (this.step !== 1) return;
      this.step = 2;
      this.renderLeft();
      this.renderShop(true);
      this.setFb({ kind: 'ok', text: '좋아요! 이제 오른쪽에서 직접 해 보세요.', sub: s.task.hint || '' });
      const d = document.getElementById('svPhone');
      if (d) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 260);
  },

  /* ================= refresh helpers ================= */
  refresh() {
    if (this.step === 2 && !this.finished) this.renderLeft();
    this.renderShop(false);
  },
  complete() {
    if (this.finished) return;
    const s = this.sit;
    this.finished = true;
    this.renderLeft();
    this.renderShop(false);
    const wasDone = !!L04.done[s.id];
    L04.markDone(s.id);
    Snd.fanfare();
    const extra = s.task.type === 'ask' && s.task.done ? s.task.done : '';
    this.setFb({ kind: 'ok', text: s.ok, sub: extra || ('잘했어요! ' + s.goal + ' 완료'), next: true });
    const g = this.stage;
    if (g && !wasDone && g.ids.every(id => L04.done[id]) && typeof RC !== 'undefined') {
      this.later(() => { if (L04.view === 'sit' && SIT.sit === s && SIT.finished) RC.chapterDone(g.no); }, 900);
    }
  },

  setFb(fb) {
    const slot = document.getElementById('fbSlot');
    if (!slot) return;
    slot.innerHTML = `<div class="fb ${fb.kind}" id="fbBar">
      <span class="fb-ico">${fb.kind === 'ok' ? '✓' : fb.kind === 'err' ? '!' : '💡'}</span>
      <span class="fb-txt">${esc(fb.text)}${fb.sub ? `<small>${esc(fb.sub)}</small>` : ''}</span>
      ${fb.next ? `<button class="btn" id="nextBtn" onclick="SIT.next()">${this.nextLabel()}</button>` : ''}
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
      L04.go('stage', g.no);
    }
  },
};
