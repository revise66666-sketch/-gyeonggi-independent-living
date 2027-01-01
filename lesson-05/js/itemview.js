/* ============================================================
   ITEMVIEW — 실물 서식·안내문 확대 모달 (공식 서식급 PNG 그대로 크게 보기)
   · SIT: ITEMVIEW.open(id)  → body 하단 #propRoot
   · SIM: ITEMVIEW.modal({id,...}, 'SIM.closeModal()') → #simModal
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    'p-floor':   { src: 'img/prop-floor-guide.png',   name: '병원 층별 안내도', cap: '1층 접수·수납·무인 수납기, 2층 진료실·X-ray 촬영실' },
    'p-reserve': { src: 'img/prop-reserve-app.png',   name: '앱 예약 확정 화면', cap: '병원·진료과·일시·예약번호를 확인해요' },
    'p-memo':    { src: 'img/prop-call-memo.png',     name: '전화 예약 메모', cap: '병원·날짜·시간·증상·준비물을 적어 둬요' },
    'p-id':      { src: 'img/prop-id-card.png',       name: '신분증 (장애인등록증)', cap: '사진과 주민등록번호가 있는 실물 신분증' },
    'p-qr':      { src: 'img/prop-health-qr.png',     name: '모바일 건강보험증 QR', cap: '앱을 열어 QR 화면을 직접 보여 줘요 (캡처 사진은 안 돼요)' },
    'p-ticket':  { src: 'img/prop-ticket.png',        name: '번호표 · 접수증', cap: '대기번호 023 · 예상 대기 약 15분' },
    'p-receipt': { src: 'img/prop-receipt.png',       name: '진료비 계산서·영수증', cap: '수납금액 11,300원 · 실비보험 청구에 써요' },
    'p-detail':  { src: 'img/prop-detail.png',        name: '진료비 세부내역서', cap: '항목별 진료비 · 실비보험 청구에 필요해요' },
    'p-form':    { src: 'img/prop-questionnaire.png', name: '진료 문진표', cap: '언제부터 · 증상 · 먹는 약 · 약 알레르기' },
    'p-rx':      { src: 'img/prop-prescription.png',  name: '처방전', cap: '유효기간 발급일로부터 3일 · 약국에 내요' },
    'p-cost':    { src: 'img/prop-cost-notice.png',   name: '급여·비급여 진료 안내', cap: '비급여는 설명을 듣고 동의한 뒤에만 받아요' },
    'p-check':   { src: 'img/prop-checkup-notice.png', name: '건강검진·예방접종 안내문', cap: '전날 밤 9시 이후 금식 · 신분증·문진표' },
    'p-egen':    { src: 'img/prop-egen.png',          name: '응급의료포털 E-Gen', cap: '야간·공휴일 진료 병원·약국 찾기' },
    'p-sms':     { src: 'img/prop-sms.png',           name: '예약 확정 문자', cap: '날짜·시간·진료과·준비물·예약번호' },
    'p-kiosk':   { src: 'img/prop-kiosk.png',         name: '무인 접수기 화면', cap: '예약 확인 → 생년월일 → 접수 완료·번호표' }
  },
  ALIAS: {
    'f01-sms': 'p-sms', 'f01-floor': 'p-floor', 'f01-ticket': 'p-ticket', 'f01-rx': 'p-rx',
    'f02-kiosk': 'p-kiosk', 'f02-guide': 'p-floor', 'f02-rx': 'p-rx',
    'f03-memo': 'p-memo', 'f03-cost': 'p-cost', 'f03-receipt': 'p-receipt',
    'f04-sms': 'p-sms', 'f04-form': 'p-form', 'f04-rx': 'p-rx', 'f04-detail': 'p-detail',
    'f05-check': 'p-check', 'f05-sms': 'p-sms', 'f05-form': 'p-form'
  },

  resolve(item) {
    if (!item) return null;
    const raw = typeof item === 'string' ? item : item.id;
    const id = this.ALIAS[raw] || raw;
    const m = this.MAP[id];
    if (m) return m;
    return { src: '', name: (item && item.name) || '안내문', cap: '' };
  },

  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },

  modal(item, closeJs) {
    const v = this.resolve(item);
    const c = closeJs || 'ITEMVIEW.close()';
    const name = (item && item.name) || v.name;
    return `<div class="iz-veil" onclick="if(event.target===this)${c}">
      <div class="iz-shell" role="dialog" aria-modal="true" aria-label="${this.esc(name)}">
        <div class="iz-stage"><img class="iz-img" src="${v.src}" alt="${this.esc(name)} 실물 이미지"></div>
        <div class="iz-bar">
          <span class="iz-cap">${(item && item.icon) || '🔎'} ${this.esc(name)}<small>${this.esc(v.cap || '')}</small></span>
          <button class="iz-close" onclick="${c}">닫기</button>
        </div>
      </div>
    </div>`;
  },

  open(id) {
    let r = document.getElementById('propRoot');
    if (!r) { r = document.createElement('div'); r.id = 'propRoot'; document.body.appendChild(r); }
    r.innerHTML = this.modal({ id: id }, 'ITEMVIEW.close()');
    if (window.Snd) Snd.click();
    document.body.style.overflow = 'hidden';
  },
  close() {
    const r = document.getElementById('propRoot');
    if (r) r.innerHTML = '';
    document.body.style.overflow = '';
    if (window.Snd) Snd.click();
  }
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const r = document.getElementById('propRoot');
    if (r && r.innerHTML) ITEMVIEW.close();
  }
});
