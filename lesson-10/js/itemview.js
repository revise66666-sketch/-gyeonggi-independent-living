/* ============================================================
   ITEMVIEW — 🎒 가방 · 무대 단서 아이템 실물 확대 모달
   실제 인쇄물·공식 서식급 이미지(img/doc-*.jpg)를 크게 띄운다.
   · 운영표 · 그림 안내판 · 인쇄 메모 · 공원 안내 지도 · 정비 안내판 ·
     회의실 자리 배치도 · 인원 변경 메모 · 배달 메뉴판 · 영수증 ·
     품절 알림 · 모둠 작업 분담표 · 마감 변경 메모
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    'f01-plan': { img: 'img/doc-f01-plan.jpg', title: '축제 안내대 운영 안내', sub: '축제 준비위원회 · 운영표' },
    'f01-guide': { img: 'img/doc-f01-guide.jpg', title: '그림 안내판 예시', sub: '지나가며 3초 만에 보는 안내' },
    'f01-print': { img: 'img/doc-f01-memo.jpg', title: '인쇄 수량 제한 메모', sub: '인쇄실 · 오늘 12:38' },
    'f02-map': { img: 'img/doc-f02-map.jpg', title: '공원 안내 지도', sub: '공원 관리사무소 · 입구 안내도' },
    'f02-sign': { img: 'img/doc-f02-sign.jpg', title: '쉼터 정비 안내판', sub: '오늘 12:00 ~ 17:00' },
    'f03-plan': { img: 'img/doc-f03-plan.jpg', title: '회의실 자리 배치도 · 8명', sub: '의자 7개 + 휠체어 자리 1곳' },
    'f03-memo': { img: 'img/doc-f03-memo.jpg', title: '인원 변경 메모', sub: '8명 → 10명' },
    'f04-menu': { img: 'img/doc-f04-menu.jpg', title: '동아리 점심 배달 메뉴판', sub: '최소 주문 15,000원 · 배달비 2,000원' },
    'f04-receipt': { img: 'img/doc-f04-receipt.jpg', title: '지난 주문 영수증', sub: '2026-12-23 · 동아리 점심' },
    'f04-soldout': { img: 'img/doc-f04-soldout.jpg', title: '품절 알림', sub: '배달 앱 알림 · 방금' },
    'f05-task': { img: 'img/doc-f05-task.jpg', title: '모둠 작업 분담표', sub: '오후 3:00까지 상자 20개' },
    'f05-check': { img: 'img/doc-f05-check.jpg', title: '마감 시간 변경 메모', sub: '3:00 → 2:50' },
  },

  resolve(item) {
    if (!item) return null;
    const m = this.MAP[item.id];
    if (m) return m;
    return { img: '', title: item.name || '단서', sub: '' };
  },

  modal(item, closeJs) {
    const v = this.resolve(item);
    const c = closeJs || 'SIM.closeModal()';
    return `<div class="iz-veil" onclick="if(event.target===this)${c}">
      <div class="iz-shell doc" role="dialog" aria-label="${this.esc(item.name || '')}">
        <div class="iz-stage doc-stage" id="izStage">
          <img class="iz-docimg" id="izDocImg" src="${v.img}" alt="${this.esc(v.title)}" onclick="ITEMVIEW.zoom()">
        </div>
        <div class="iz-bar">
          <span class="iz-cap">${item.icon || '🔎'} ${this.esc(item.name || '')}<small>${this.esc(v.sub || '')} · 눌러서 크게 보기</small></span>
          <button class="iz-zoom" onclick="ITEMVIEW.zoom()">🔍 크게</button>
          <button class="iz-close" onclick="${c}">닫기</button>
        </div>
      </div>
    </div>`;
  },
  zoom() {
    const st = document.getElementById('izStage'), im = document.getElementById('izDocImg');
    if (!st || !im) return;
    const on = st.classList.toggle('zoom');
    if (on) { try { st.scrollTop = 0; st.scrollLeft = 0; } catch (e) { /* */ } }
    Snd.tap();
  },
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
};
