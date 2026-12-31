/* ============================================================
   ITEMVIEW — 🎒 가방 · 무대 단서 아이템 실물 확대 모달
   실제 인쇄물·공식 서식급 이미지(img/prop-*.png)를 크게 띄운다.
   · 처방전 접수 안내 · 처방전 · 약봉투(민준) · 복약지도서 · 약국 영수증 ·
     두 약 성분표 · DUR 중복 확인 · 복용 기록지 · 공공심야약국(E-Gen) ·
     편의점 안전상비의약품 · 폐의약품 수거함 · 정제/액상/파스
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    'rx-notice': { img: 'img/prop-rx-notice.png', title: '처방전 접수 안내', sub: '유효기간 3일 · 처방전 조제는 신분증 예외' },
    'rx': { img: 'img/rx-prescription.png', title: '처방전 · 민준', sub: '2026.12.30. 발급 · 유효기간 3일' },
    'env-minjun': { img: 'img/env-minjun.png', title: '약봉투 · 민준 님', sub: '1일 2회 · 한 번에 1포 · 3일분 · 아침·저녁 식후' },
    'guide': { img: 'img/prop-guide.png', title: '복약지도서', sub: '민준 님 · 아침·저녁 식후 30분 · 1회 1포 · 3일분' },
    'receipt': { img: 'img/prop-receipt.png', title: '약국 영수증', sub: '카드 결제 3,000원 · 승인 완료' },
    'ingr': { img: 'img/prop-ingr.png', title: '두 약 성분표', sub: '아세트아미노펜이 두 약에 모두 들어 있어요' },
    'dur': { img: 'img/prop-dur.png', title: 'DUR · 중복 성분 확인', sub: '아세트아미노펜 중복 — 약사님께 확인' },
    'record': { img: 'img/prop-record.png', title: '복용 기록지', sub: '오늘 아침 칸이 비어 있어요' },
    'night': { img: 'img/prop-night.png', title: '응급의료포털 E-Gen · 공공심야약국', sub: '밤 11시에 문을 연 약국 찾기' },
    'cvs': { img: 'img/prop-cvs.png', title: '편의점 안전상비의약품', sub: '타이레놀·판콜 등 10종' },
    'bin': { img: 'img/prop-bin.png', title: '폐의약품 수거함 안내', sub: '약국 폐의약품 수거함에' },
    'otc-tab': { img: 'img/otc-tablets.jpg', title: '정제(먹는 알약)', sub: '물과 함께 삼키는 약' },
    'otc-liq': { img: 'img/otc-liquid.jpg', title: '액상약(먹는 물약)', sub: '눈금 도구로 양을 재서 먹는 약' },
    'otc-patch': { img: 'img/otc-patch.jpg', title: '파스(붙이는 약)', sub: '아픈 곳에 붙이는 약' },
    'rash': { img: 'img/f05-b.jpg', title: '팔에 생긴 붉은 반점', sub: '약을 먹고 30분쯤 뒤부터 가려워요' },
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
