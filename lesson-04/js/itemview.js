/* ============================================================
   ITEMVIEW — 단서 아이템 확대 뷰 (장보기 메모·전단지·가격표·영수증·쿠폰·배달앱·체크리스트)
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    /* ---------- 실전 1 · 편의점 5,000원 간식 미션 ---------- */
    '장보기 메모': {
      kind: 'memo', tone: 'yellow', pin: '📝', title: '오늘의 간식 메모 (5,000원 안)',
      lines: ['· 감자칩 1봉지', '· 음료 3개 (친구 2명 + 나)', '· 예산 5,000원 안에서 사기', '※ 새우칩은 품절! 다른 과자로'],
      foot: '동아리 모임 · 오후 4:20',
    },
    '감자칩 가격표': {
      kind: 'pricetag', title: '과자 진열대 가격표',
      items: [
        { icon: '🥔', name: '감자칩', price: 1700 },
        { icon: '🍿', name: '콘칩', price: 1700, tag: '품절' },
        { icon: '🌽', name: '콘스낵', price: 1600, note: '콘칩과 같은 가격대' },
        { icon: '🍬', name: '젤리 1+1', price: 2200, note: '메모에 없음' },
      ],
    },
    '편의점 영수증': {
      kind: 'receipt', store: '행복편의점', date: '2026-12-30 16:36', lines: [
        { n: '콘스낵', p: 1600 }, { n: '탄산음료 3개', p: 1500 },
      ], total: 3100, paid: 5000, change: 1900,
    },

    /* ---------- 실전 2 · 동아리 모둠 요리 장보기 ---------- */
    '마트 전단지': {
      kind: 'flyer', store: '우리동네 마트', date: '12월 30일 · 오늘만',
      items: [
        { icon: '🥔', name: '감자 (1kg)', price: 1900, unit: '100g당 190원', note: '오늘 특가' },
        { icon: '🧅', name: '양파 (3개)', price: 1290, unit: '100g당 143원' },
        { icon: '🍛', name: '카레가루', price: 1980, unit: '1박스' },
        { icon: '🥚', name: '계란 (30구)', price: 4980, unit: '1판' },
      ],
      foot: '※ 전단지 가격은 오늘만 적용돼요',
    },
    '감자 가격표': {
      kind: 'pricetag', title: '감자 매대 가격표',
      items: [
        { icon: '🥔', name: '감자 A (1kg)', price: 2500, note: '100g당 250원' },
        { icon: '🥔', name: '감자 B (1kg)', price: 1900, note: '100g당 190원 · 전단지 특가' },
        { icon: '🥔', name: '감자 C (1kg)', price: 2100, note: '100g당 210원' },
      ],
    },
    '우유 소비기한': {
      kind: 'pricetag', title: '냉장 우유 · 소비기한 확인(오늘 12월 30일)', today: '12월 30일',
      items: [
        { icon: '🥛', name: '우유 A', price: 2300, tag: '소비기한 2026.12.28', bad: true },
        { icon: '🥛', name: '우유 B', price: 2490, tag: '소비기한 2026.12.31' },
        { icon: '🥛', name: '우유 C', price: 2790, tag: '소비기한 2027.01.04' },
      ],
    },
    '마트 영수증': {
      kind: 'receipt', store: '우리동네 마트', date: '2026-12-30 10:42', lines: [
        { n: '감자 1kg', p: 1900 }, { n: '양파 3개', p: 1290 }, { n: '카레가루', p: 1980 },
        { n: '우유 B', p: 2490 }, { n: '계란 30구', p: 4980 }, { n: '두부', p: 1290 },
      ], total: 13930, paid: 15000, change: 1070,
    },

    /* ---------- 실전 3 · 학교 준비물·학용품 알뜰 구매 ---------- */
    '집 물건 체크리스트': {
      kind: 'checklist', title: '집에 있는 물건 체크리스트',
      rows: [
        { name: '지우개', have: true }, { name: 'A4 파일', have: true }, { name: '포스트잇', have: true },
        { name: '공책', have: true }, { name: '색연필', have: false }, { name: '필통', have: false },
      ],
      foot: '✓ 있는 것: 지우개·A4 파일·포스트잇·공책 → 중복으로 사지 않아요!',
    },
    '색연필 가격표': {
      kind: 'pricetag', title: '색연필 · 필통 가격표',
      items: [
        { icon: '✏️', name: '색연필 12색', price: 2500, note: '학교 준비물 12색' },
        { icon: '✏️', name: '색연필 24색', price: 3500, note: '24색' },
        { icon: '🎒', name: '필통', price: 1800 },
        { icon: '🧽', name: '사각지우개', price: 800, tag: '집에 있음' },
      ],
    },
    '세트 구성표': {
      kind: 'doc', org: '알뜰문구', tag: '세트 구성',
      title: '문구 세트 구성 안내',
      rows: [
        ['세트 가격', '6,900원'],
        ['들어 있는 것', '필통 + 색연필 12색 + 공책 + 지우개'],
        ['낱개로 사면', '필통 1,800원 + 색연필 2,500원 = 4,300원'],
      ],
      note: '공책과 지우개는 집에 이미 있어요. 낱개가 더 싸고 낭비도 없어요.',
      foot: '알뜰문구 · 1층 세트 코너',
    },
    '문구점 영수증': {
      kind: 'receipt', store: '알뜰문구', date: '2026-12-30 14:05', lines: [
        { n: '색연필 12색', p: 2500 }, { n: '필통', p: 1800 },
      ], total: 4300, paid: 10000, change: 5700,
    },

    /* ---------- 실전 4 · 1+1 · 행사 코너의 함정 ---------- */
    '행사 POP': {
      kind: 'flyer', store: '행복편의점 · 행사 코너', date: '12월 30일까지',
      items: [
        { icon: '🍟', name: '감자칩 1+1', price: 2900, unit: '2봉지 · 1봉지당 1,450원', note: '단품 1,500원' },
        { icon: '🍫', name: '초코파이 2+1', price: 4200, unit: '3개 · 1개당 1,400원', note: '단품 1,600원' },
        { icon: '🍗', name: '치킨스낵 2+1', price: 3900, unit: '3개 · 필요 없으면 사지 않아요' },
        { icon: '🥤', name: '콜라 1+1', price: 1500, unit: '2개 · 1개당 750원', note: '단품 900원' },
      ],
      foot: '※ 1+1·2+1은 필요한 수량만큼일 때만 이득이에요',
    },
    '음료 가격표': {
      kind: 'pricetag', title: '음료 냉장고 가격표',
      items: [
        { icon: '🥤', name: '콜라 단품', price: 900, note: '1개' },
        { icon: '🥤', name: '콜라 1+1', price: 1500, note: '2개 · 1개당 750원' },
        { icon: '🧃', name: '과즙음료 1+1', price: 1800, note: '2개 · 1개당 900원' },
      ],
    },
    '행사 영수증': {
      kind: 'receipt', store: '행복편의점', date: '2026-12-30 17:08', lines: [
        { n: '감자칩', p: 1500 }, { n: '초코파이', p: 1600 },
        { n: '콜라', p: 900, q: 2, bad: true }, { n: '콜라', p: 900, bad: true },
      ], total: 4900, paid: 4900, change: 0,
      note: '콜라 1+1(1,500원)이 적용되지 않고 900원씩 두 번 찍혔어요!',
    },

    /* ---------- 실전 5 · 비 오는 날 편의점 생필품 ---------- */
    '배달앱 화면': {
      kind: 'delivery', shop: '행복편의점 배달', minOrder: 15000, fee: 3000, time: '40~50분',
      items: [
        { icon: '🍚', name: '전복죽', price: 3500 }, { icon: '🥤', name: '이온음료', price: 1500 },
        { icon: '🧻', name: '미용티슈', price: 1000 }, { icon: '☂️', name: '비닐우산', price: 4000 },
      ],
      pickup: '같은 상품을 직접 가서 사면 배달비 0원 · 최소주문 없음',
      foot: '배달앱은 최소주문 15,000원 + 배달비 3,000원이에요',
    },
    '모바일 쿠폰': {
      kind: 'coupon', brand: '행복편의점 앱', title: '10,000원 이상 구매 시 1,000원 할인',
      cond: '오늘 12월 30일까지 · 계산할 때 바코드를 보여 주세요',
      amount: 1000, code: '4801-2290-7731', expiry: '2026.12.30 23:59',
    },
    '생활용품 가격표': {
      kind: 'pricetag', title: '생활용품 · 우산 가격표',
      items: [
        { icon: '☂️', name: '비닐우산', price: 4000, note: '오늘 하루 충분' },
        { icon: '☂️', name: '자동 장우산', price: 7000 },
        { icon: '☂️', name: '튼튼한 장우산', price: 9000 },
        { icon: '🧻', name: '미용티슈 100매', price: 1000 },
      ],
    },
    '비 오는 날 영수증': {
      kind: 'receipt', store: '행복편의점', date: '2026-12-30 19:22', lines: [
        { n: '전복죽 2개', p: 4000 }, { n: '이온음료 2개', p: 3000 }, { n: '생수', p: 900 },
        { n: '미용티슈', p: 1000 }, { n: '비닐우산', p: 4000 },
      ], total: 11900, discount: 1000, paid: 10900, change: 0,
      note: '모바일 쿠폰 1,000원 할인 적용 확인 ✓',
    },
  },

  resolve(item) {
    if (!item) return null;
    if (item.view) return item.view;
    const m = this.MAP[item.name];
    if (m) return m;
    return { kind: 'memo', tone: 'plain', title: item.name || '단서', lines: [item.sub || ''], foot: '' };
  },

  modal(item, closeJs, tip) {
    const v = this.resolve(item);
    const c = closeJs || 'SIM.closeModal()';
    return `<div class="iz-veil" onclick="if(event.target===this)${c}">
      <div class="iz-shell" role="dialog" aria-label="${esc(item.name || '')}">
        <div class="iz-stage">${this.html(v)}</div>
        ${tip ? `<div class="iz-tip">💡 ${esc(tip)}</div>` : ''}
        <div class="iz-bar">
          <span class="iz-cap">${esc(item.icon || '🔎')} ${esc(item.name || '')}</span>
          <button class="iz-close" onclick="${c}">닫기</button>
        </div>
      </div>
    </div>`;
  },

  html(v) {
    switch (v.kind) {
      case 'memo': return this.memo(v);
      case 'doc': return this.doc(v);
      case 'pricetag': return this.pricetag(v);
      case 'flyer': return this.flyer(v);
      case 'receipt': return this.receipt(v);
      case 'coupon': return this.coupon(v);
      case 'delivery': return this.delivery(v);
      case 'checklist': return this.checklist(v);
      default: return `<div class="iz-paper iz-doc"><h4>${esc(v.title || '')}</h4><p class="iz-doc-note">${esc(v.sub || '')}</p></div>`;
    }
  },

  memo(v) {
    return `<div class="iz-paper iz-memo tone-${esc(v.tone || 'yellow')}">
      <span class="iz-tape"></span>
      <div class="iz-memo-pin">${v.pin || '📌'}</div>
      <div class="iz-memo-h">${esc(v.title || '')}</div>
      <div class="iz-memo-lines">${(v.lines || []).map(l => `<p>${esc(l)}</p>`).join('')}</div>
      ${v.foot ? `<div class="iz-memo-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  doc(v) {
    return `<div class="iz-paper iz-doc">
      <div class="iz-doc-top"><span class="iz-doc-org">${esc(v.org || '')}</span><span class="iz-doc-tag">${esc(v.tag || '안내')}</span></div>
      <h4>${esc(v.title || '')}</h4>
      <div class="iz-doc-rule"></div>
      <div class="iz-doc-rows">${(v.rows || []).map(r => `<div class="iz-doc-row"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>
      ${v.note ? `<p class="iz-doc-note">${esc(v.note)}</p>` : ''}
      <div class="iz-doc-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
  pricetag(v) {
    return `<div class="iz-paper iz-price">
      <div class="iz-price-h"><span>🏷️</span><b>${esc(v.title || '가격표')}</b>${v.today ? `<em>오늘 ${esc(v.today)}</em>` : ''}</div>
      <div class="iz-price-rows">${(v.items || []).map(it => `<div class="iz-price-row ${it.bad ? 'bad' : ''}">
          <span class="ip-ic">${it.icon || '🛒'}</span>
          <div class="ip-mid"><b>${esc(it.name)}</b>${it.note ? `<small>${esc(it.note)}</small>` : ''}</div>
          <div class="ip-r">${it.tag ? `<em class="${it.bad ? 'off' : 'tag'}">${esc(it.tag)}</em>` : ''}<strong>${won(it.price)}</strong></div>
        </div>`).join('')}</div>
    </div>`;
  },
  flyer(v) {
    return `<div class="iz-paper iz-flyer">
      <div class="iz-flyer-h"><b>${esc(v.store || '')}</b><span>${esc(v.date || '')}</span></div>
      <div class="iz-flyer-grid">${(v.items || []).map(it => `<div class="iz-flyer-card">
          <span class="if-ic">${it.icon || '🛒'}</span>
          <b>${esc(it.name)}</b>
          <div class="if-price">${it.orig ? `<s>${won(it.orig)}</s>` : ''}<strong>${won(it.price)}</strong></div>
          ${it.unit ? `<small>${esc(it.unit)}</small>` : ''}
          ${it.note ? `<em>${esc(it.note)}</em>` : ''}
        </div>`).join('')}</div>
      ${v.foot ? `<div class="iz-flyer-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  receipt(v) {
    const total = v.total != null ? v.total : (v.lines || []).reduce((s, l) => s + l.p * (l.q || 1), 0);
    return `<div class="iz-receipt">
      <div class="iz-rc-h">${esc(v.store || '영수증')}</div>
      <div class="iz-rc-sub">${esc(v.date || '')}</div>
      <div class="iz-rc-rule"></div>
      <div class="iz-rc-lines">${(v.lines || []).map(l => `<div class="iz-rc-line ${l.bad ? 'bad' : ''}"><span>${esc(l.n)}${l.q ? ` ×${l.q}` : ''}</span><b>${won(l.p * (l.q || 1))}</b></div>`).join('')}</div>
      <div class="iz-rc-rule"></div>
      ${v.discount ? `<div class="iz-rc-line disc"><span>모바일 쿠폰 할인</span><b>−${won(v.discount)}</b></div>` : ''}
      <div class="iz-rc-total"><span>합계</span><b>${won(total - (v.discount || 0))}</b></div>
      ${v.paid != null ? `<div class="iz-rc-line"><span>받은 금액</span><b>${won(v.paid)}</b></div>` : ''}
      ${v.change != null ? `<div class="iz-rc-line"><span>거스름돈</span><b>${won(v.change)}</b></div>` : ''}
      ${v.note ? `<div class="iz-rc-note">${esc(v.note)}</div>` : ''}
    </div>`;
  },
  coupon(v) {
    return `<div class="iz-coupon">
      <div class="iz-cp-top"><span>${esc(v.brand || '모바일 쿠폰')}</span><span>COUPON</span></div>
      <div class="iz-cp-main"><b>${won(v.amount)}</b><strong>${esc(v.title || '할인 쿠폰')}</strong><small>${esc(v.cond || '')}</small></div>
      <div class="iz-cp-code"><span class="bars"></span><b>${esc(v.code || '')}</b></div>
      <div class="iz-cp-foot">사용 기한 · ${esc(v.expiry || '')}</div>
    </div>`;
  },
  delivery(v) {
    return `<div class="iz-deliv">
      <div class="iz-dl-top"><span class="iz-dl-logo">🛵</span><div><b>${esc(v.shop || '배달앱')}</b><small>최소주문 ${won(v.minOrder)} · 배달비 ${won(v.fee)} · ${esc(v.time || '')}</small></div></div>
      <div class="iz-dl-items">${(v.items || []).map(it => `<div class="iz-dl-row"><span>${it.icon} ${esc(it.name)}</span><b>${won(it.price)}</b></div>`).join('')}</div>
      <div class="iz-dl-sum"><span>배달로 주문하면</span><b>배달비 ${won(v.fee)} + 최소주문 ${won(v.minOrder)}</b></div>
      <div class="iz-dl-pick"><b>🚶 직접 가서 사면</b><span>${esc(v.pickup || '')}</span></div>
      ${v.foot ? `<div class="iz-dl-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  checklist(v) {
    return `<div class="iz-paper iz-check">
      <div class="iz-ck-h"><span>📋</span><b>${esc(v.title || '')}</b></div>
      <div class="iz-ck-rows">${(v.rows || []).map(r => `<div class="iz-ck-row ${r.have ? 'have' : 'need'}"><span class="ck-box">${r.have ? '✓' : ''}</span><span>${esc(r.name)}</span><em>${r.have ? '집에 있음' : '없음 · 사야 해요'}</em></div>`).join('')}</div>
      ${v.foot ? `<div class="iz-ck-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
};
