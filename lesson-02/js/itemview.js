/* ============================================================
   ITEMVIEW — 단서 아이템 확대 뷰 (공식 서식급 실물 단서)
   재난 행동요령 포스터 · 안전 카드 · 하교 확인증 · 비상구 대피도 · 버스 노선표 · 재난문자 · 안내문
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    /* ---------- 실전 1 · 교실 화재 경보 ---------- */
    '화재 행동요령 포스터': {
      kind: 'poster', org: '교육부 · 국립특수교육원', tag: '재난 안전가이드',
      title: '화재, 이렇게 대처해요', sub: '지적·자폐성 장애 유형별 재난 안전가이드',
      steps: [
        ['1', '🔔', '비상벨을 누르고 “불이야!”라고 큰 소리로 알려요.'],
        ['2', '🖐', '문 손잡이는 손등으로 살짝 대어 온도를 확인해요. 뜨거우면 문을 열지 않아요.'],
        ['3', '🧻', '젖은 수건으로 코와 입을 막고, 몸을 낮춰 연기 아래로 이동해요.'],
        ['4', '🛗', '엘리베이터는 절대 타지 않고 계단으로 대피해요.'],
        ['5', '🏃', '운동장에 집결해요. 한 번 대피한 뒤에는 다시 들어가지 않아요.'],
      ],
      warn: '대피한 뒤에는 물건을 가지러 절대 다시 들어가지 않아요.',
      foot: ['학교 안전교육 · 2차시', '게시 위치: 교실 게시판'],
    },

    /* ---------- 실전 2 · 지진 ---------- */
    '지진 재난문자': {
      kind: 'sms', from: '안전디딤돌 · 긴급재난문자',
      body: '[긴급재난] 수도권 지역 규모 5.2 지진 발생. 책상 아래로 대피하고 흔들림이 멈추면 계단을 이용해 운동장으로 대피하세요.',
      note: '흔들리는 동안에는 계단과 엘리베이터를 이용하지 않아요. 흔들림이 멈춘 뒤에 이동해요.',
      foot: '오전 10:20 수신 · 안전디딤돌 앱',
    },
    '지진 행동요령 포스터': {
      kind: 'poster', org: '교육부 · 국립특수교육원', tag: '재난 안전가이드',
      title: '지진, 이렇게 대처해요', sub: '지적·자폐성 장애 유형별 재난 안전가이드',
      steps: [
        ['1', '🎒', '가방·방석·점퍼로 머리를 먼저 보호해요.'],
        ['2', '🧎', '책상 아래로 들어가 책상다리를 두 손으로 꽉 잡고 버텨요.'],
        ['3', '🪜', '흔들림이 멈추면 창문을 피해 계단으로 이동해요.'],
        ['4', '🏃', '운동장에 집결해 선생님의 인원 확인을 받아요.'],
        ['5', '🪪', '안전 카드와 비상용 키트를 확인해요.'],
      ],
      warn: '흔들리는 동안에는 뛰지 말고, 엘리베이터는 절대 타지 않아요.',
      foot: ['학교 안전교육 · 2차시', '게시 위치: 교실 게시판'],
    },
    '안전 카드': {
      kind: 'safecard', org: '경기온라인학교', no: '안전 카드 No.02-03',
      title: '나의 안전 카드', sub: '어디서나 함께 가지고 다니는 내 정보 카드',
      rows: [
        ['이름', '서준'],
        ['보호자 연락처', '010-0000-••••'],
        ['복용 약', '천식 흡입기'],
        ['대피 장소', '운동장 · 체험관 정문'],
        ['도움 요청', '담임 선생님께 말하기'],
      ],
      foot: ['앞면', '이름·연락처·약 정보가 비어 있으면 안 돼요'],
    },

    /* ---------- 실전 3 · 하교 계획이 바뀐 날 ---------- */
    '하교 확인증': {
      kind: 'doc', org: '경기온라인학교', tag: '오늘의 하교',
      title: '하교 방법 확인증', 
      rows: [
        ['날짜', '오늘 (수요일)'],
        ['학생', '서준'],
        ['하교 방법', '보호자 인계 (통학버스 아님)'],
        ['시간·장소', '17:00 · 정문'],
        ['확인', '담임 선생님 확인 후 인계'],
      ],
      note: '하교 방법이 바뀐 날에는 교사와 보호자 인계를 꼭 확인해요.',
      foot: '교실 게시판 · 학교 앱 공지와 같은 내용',
    },
    '하교 변경 안내': {
      kind: 'doc', org: '경기온라인학교', tag: '변경 메모',
      title: '오늘 하교 변경 메모',
      rows: [
        ['원래 하교', '통학버스 2호차 16:50'],
        ['변경 하교', '보호자 인계 · 17:00 정문'],
        ['기다릴 곳', '교실 (선생님과 함께 이동)'],
      ],
      note: '바뀐 내용은 담임 선생님께 직접 말해 확인해요.',
      foot: '학교 앱 · 알림 메모',
    },

    /* ---------- 실전 4 · 체험관 대피 ---------- */
    '비상구 대피도': {
      kind: 'evacmap', title: '비상구 대피도', sub: '○○체험관 1층 전시실',
      cells: [
        { t: '전시실 A', c: 'room' },
        { t: '전시실 B · 현재 위치', c: 'here' },
        { t: '영상실', c: 'room' },
        { t: '중앙 복도', c: 'corridor' },
        { t: '중앙 복도', c: 'corridor' },
        { t: '중앙 복도', c: 'corridor' },
        { t: '출구 A · 막힘 ✕', c: 'blocked' },
        { t: '안내데스크', c: 'room' },
        { t: '출구 B · 비상구 ✓', c: 'exit' },
      ],
      legend: [['here', '현재 위치'], ['blocked', '통행 불가'], ['exit', '안전한 비상구']],
      note: '가까운 출구 A가 막혀 있어요. 안내 직원에게 알리고 출구 B로 대피해요.',
      foot: '전시실 입구 벽면 게시',
    },
    '대피 안내 방송': {
      kind: 'sign', tone: 'green', icon: '📢',
      main: '잠시 후 대피 안내',
      sub: '“지금부터 대피합니다. 가까운 출구가 막혀 있으니 안내 직원을 따라 비상구 B로 이동하세요.”',
      foot: '체험관 안내 방송 · 오후 2:10',
    },

    /* ---------- 실전 5 · 비 오는 날 하교 ---------- */
    '버스 노선표': {
      kind: 'busroute', line: '마을버스 52 · 통학버스 2호차',
      title: '버스 정류소 노선표', 
      stops: [
        ['학교 정문', '17:40', ''],
        ['골목 입구', '17:44', ''],
        ['큰길 횡단보도', '17:48', 'now'],
        ['중앙 도서관', '17:52', ''],
        ['지하철역 3번 출구', '17:58', ''],
      ],
      note: '버스는 완전히 멈춘 뒤에 타고, 문 앞 안전선 밖에서 기다려요.',
      foot: '정류소 안내판 · 우천 시 5분 지연',
    },
    '교통안전 안내': {
      kind: 'doc', org: '경기온라인학교', tag: '하굣길 안내',
      title: '비 오는 날 하교 안전 안내',
      rows: [
        ['골목 출입구', '멈춰서 좌우 살피기 (차·오토바이·킥보드)'],
        ['횡단보도', '보행자 신호 확인 · 차와 눈 마주치기'],
        ['버스', '완전히 멈춘 뒤 탑승 · 안전 손잡이 잡기'],
        ['지하철', '안전선 밖 대기 · 열차 완전 정차 후 탑승'],
      ],
      note: '비 오는 날에는 우산이 시야를 가려요. 우산을 살짝 들고 좌우를 확인해요.',
      foot: '학생 안전부 · 우천 하굣길',
    },
  },

  resolve(item) {
    if (!item) return null;
    if (item.view) return item.view;
    const m = this.MAP[item.name];
    if (m) return m;
    return { kind: 'memo', tone: 'blue', title: item.name || '단서', lines: [item.sub || ''], foot: '' };
  },

  /* ---------- modal wrapper ---------- */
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
      case 'sign': return this.sign(v);
      case 'poster': return this.poster(v);
      case 'safecard': return this.safecard(v);
      case 'evacmap': return this.evacmap(v);
      case 'busroute': return this.busroute(v);
      case 'sms': return this.sms(v);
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
  sign(v) {
    return `<div class="iz-sign-wrap">
      <div class="iz-sign tone-${esc(v.tone || 'green')}">
        <span class="iz-sign-ico">${v.icon || '🪧'}</span>
        <b>${esc(v.main || '')}</b>
        <small>${esc(v.sub || '')}</small>
      </div>
      <div class="iz-sign-post"></div>
      ${v.foot ? `<div class="iz-sign-foot">${esc(v.foot)}</div>` : ''}
    </div>`;
  },
  poster(v) {
    return `<div class="iz-poster">
      <div class="iz-po-top"><span>${esc(v.org || '')}</span><span class="em">${esc(v.tag || '재난 안전가이드')}</span></div>
      <h3>${esc(v.title || '')}</h3>
      <div class="sub">${esc(v.sub || '')}</div>
      <ol class="iz-po-steps">${(v.steps || []).map(s => `<li><b>${esc(s[0])}</b><span class="ic">${s[1]}</span><span>${esc(s[2])}</span></li>`).join('')}</ol>
      ${v.warn ? `<div class="iz-po-warn">${esc(v.warn)}</div>` : ''}
      <div class="iz-po-foot"><span>${esc(v.foot ? v.foot[0] : '')}</span><span>${esc(v.foot ? v.foot[1] : '')}</span></div>
    </div>`;
  },
  safecard(v) {
    return `<div class="iz-safecard">
      <div class="iz-sc-top"><span>${esc(v.org || '')}</span><span class="n">${esc(v.no || '')}</span></div>
      <h3>${esc(v.title || '')}</h3>
      <div class="sub">${esc(v.sub || '')}</div>
      <div class="iz-sc-rows">${(v.rows || []).map(r => `<div class="iz-sc-row"><small>${esc(r[0])}</small><span>${esc(r[1])}</span></div>`).join('')}</div>
      <div class="iz-sc-foot"><span>${esc(v.foot ? v.foot[0] : '')}</span><span>${esc(v.foot ? v.foot[1] : '')}</span></div>
    </div>`;
  },
  evacmap(v) {
    return `<div class="iz-evacmap">
      <div class="em-top"><span>○○체험관 안전 안내</span><span>${esc(v.sub || '')}</span></div>
      <h3>${esc(v.title || '비상구 대피도')}</h3>
      <div class="iz-em-plan">${(v.cells || []).map(c => `<div class="iz-em-room ${esc(c.c)}">${esc(c.t)}</div>`).join('')}</div>
      <div class="iz-em-legend">${(v.legend || []).map(l => `<span><i style="background:${l[0] === 'here' ? '#E6F1F4' : l[0] === 'blocked' ? '#ffd3d8' : '#E3F8F4'};border:1.5px solid ${l[0] === 'here' ? '#347E91' : l[0] === 'blocked' ? '#d23643' : '#00876F'}"></i>${esc(l[1])}</span>`).join('')}</div>
      ${v.note ? `<div class="iz-em-note">${esc(v.note)}</div>` : ''}
      <div class="iz-em-note" style="background:transparent;padding:4px 0 0;color:#6b7a82">${esc(v.foot || '')}</div>
    </div>`;
  },
  busroute(v) {
    return `<div class="iz-busroute">
      <div class="br-top"><span>${esc(v.title || '')}</span><span class="n">${esc(v.line || '')}</span></div>
      <h3>정류소별 도착 시각</h3>
      <ul class="iz-br-list">${(v.stops || []).map(s => `<li class="${s[2] === 'now' ? 'now' : ''}">${esc(s[0])}<small>${esc(s[1])}</small></li>`).join('')}</ul>
      ${v.note ? `<div class="iz-br-note">${esc(v.note)}</div>` : ''}
      <div class="iz-br-note" style="background:transparent;padding:4px 0 0;color:#6b7a82">${esc(v.foot || '')}</div>
    </div>`;
  },
  sms(v) {
    return `<div class="iz-sms">
      <div class="sm-top"><span class="dot"></span>긴급재난문자</div>
      <div class="sm-body">
        <div class="sm-from">${esc(v.from || '')}</div>
        <div class="sm-msg">${esc(v.body || '')}</div>
        ${v.note ? `<div class="sm-note">${esc(v.note)}</div>` : ''}
      </div>
      <div class="sm-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
};
