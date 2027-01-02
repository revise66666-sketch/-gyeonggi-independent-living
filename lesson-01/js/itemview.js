/* ============================================================
   ITEMVIEW — 🎒 가방 · 무대 단서 아이템 실물 확대 모달
   실제 인쇄물·공식 서식급 이미지(img/doc-*.jpg)를 크게 띄운다.
   · 도서관 이용 안내 · 오후 강우 안내 · 축제 부스 운영 시간표 ·
     준비 구역 출입 금지 안내판 · 체육관 이용 안내도 · 우천 입구 안내 ·
     복지관 층별 안내도 · 2층 복도 공사 안내 · 안전 귀가 경로 지도 · 편의점 안내
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    'f01-guide': { img: 'img/doc-f01-guide.jpg', title: '도서관 이용 안내', sub: '진솔고등학교 도서관 · 게시물' },
    'f01-weather': { img: 'img/doc-f01-weather.jpg', title: '오후 강우 · 미끄럼 주의 안내', sub: '교내 방송 · 12월 30일 12:34' },
    'f02-schedule': { img: 'img/doc-f02-schedule.jpg', title: '축제 부스 운영 시간표', sub: '축제 준비위원회 · 이용 가능/준비 중' },
    'f02-notice': { img: 'img/doc-f02-notice.jpg', title: '준비 구역 출입 금지 · 전선 주의', sub: '축제 안전관리팀 · 입간판' },
    'f03-guide': { img: 'img/doc-f03-guide.jpg', title: '체육관 이용 안내도', sub: '체육교육부 · 입구 A/B' },
    'f03-wet': { img: 'img/doc-f03-wet.jpg', title: '우천 시 체육관 입구 안전 안내', sub: '안전생활부 · 입구 A' },
    'f04-map': { img: 'img/doc-f04-map.jpg', title: '주민센터 층별 안내도', sub: '새솔동 주민센터 · 1층 안내 데스크' },
    'f04-notice': { img: 'img/doc-f04-notice.jpg', title: '2층 복도 공사 안내', sub: '새솔동 주민센터 시설관리팀 · 오늘 09:00~16:00' },
    'f05-map': { img: 'img/doc-f05-map.jpg', title: '안전 귀가 경로 지도', sub: '생활지도부 · 학교 정문 게시판' },
    'f05-store': { img: 'img/doc-f05-store.jpg', title: '편의점 · 안전 지킴이 안내', sub: '진솔고등학교 앞 편의점' },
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
