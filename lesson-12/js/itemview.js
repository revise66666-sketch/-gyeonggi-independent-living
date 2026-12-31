/* ============================================================
   ITEMVIEW — 가방·단서 아이템 확대 뷰
   메모지 · 공지 문서 · 표지판 · 사진 · 카드 · 이름표 · 시간표 · 문자 캡처 · 파일
   ============================================================ */
'use strict';

window.ITEMVIEW = {
  MAP: {
    /* ---------- 실전 1 · 실습 보고 사진 보내기 ---------- */
    '실습 마무리 안내': {
      kind: 'memo', tone: 'yellow', pin: '📌', title: '실습 마무리 안내',
      lines: [
        '1. 작업 정리가 끝나면',
        '2. 도구함 위치를 실습 담당 선생님께',
        '   문자로 1:1 보고해요.',
        '3. 다른 학생 이름표는 보이지 않게!',
      ],
      foot: '오늘 오후 4:12 · 실습실',
    },
    '앞치마 이름표': {
      kind: 'tag', label: '실습생', name: '정하늘', icon: '🏷️',
      note: '앞치마에 달린 다른 학생의 이름표예요. 이 이름이 사진에 그대로 찍히면 안 돼요. 자르거나 모자이크로 가려요.',
    },
    '작업 도구함 사진': {
      kind: 'photo', src: 'img/g-name.jpg', cap: '이름표를 가린 작업 도구함 사진',
      mosaic: { x: 82.4, y: 43.2, w: 9.2, h: 14.4 }, callout: '이름표 가림 ✓',
    },
    '도구함 선반': {
      kind: 'photo', src: 'img/g-name.jpg', cap: '1·2·3번 도구함 선반 · 2번 칸의 파란 도구함',
      mark: { x: 3.4, y: 36.5, w: 32.6, h: 47, label: '2번 칸 · 파란 도구함' }, callout: '2번 칸에 파란 도구함',
    },

    /* ---------- 실전 2 · 도서관 안내 두 건 ---------- */
    '도서관 회원증': {
      kind: 'card', tone: 'lib', org: '○○도서관', cardType: 'LIBRARY CARD · 회원증',
      av: '📚', name: '도서관 회원증', sub: '본인 확인용', number: 'No. 2026-0412',
      foot: '도서관 공식 앱에서 본인 확인을 할 때 써요.',
    },
    '예약 도서 선반': {
      kind: 'sign', tone: 'green', icon: '📚', main: '예약 도서', sub: '1층 · 예약하신 책은 이 선반에서 받아요',
      foot: '도서관에서 직접 본 표지판',
    },
    '사서 선생님 확인': {
      kind: 'memo', tone: 'blue', pin: '👩‍🏫', title: '사서 선생님 확인',
      lines: [
        '도서관은 010-•••• 번호로',
        '이용 중단 문자를 보낸 적이 없어요.',
        '공식 번호: 031-8000-1234',
        '의심 번호는 차단·신고해요.',
      ],
      foot: '도서관 공식 문의 · 사서 선생님',
    },
    '2층 변경 공지': {
      kind: 'doc', org: '○○도서관', tag: '공지',
      title: '예약 도서 수령 창구 변경 안내',
      rows: [
        ['변경 전', '1층 예약 도서 선반'],
        ['변경 후', '2층 안내데스크 (오늘부터)'],
        ['기한', '이번 주 금요일까지 그대로'],
      ],
      note: '예약하신 책은 오늘부터 2층 안내데스크에서 받아 주세요.',
      foot: '○○도서관 · 031-8000-1234',
    },

    /* ---------- 실전 3 · 마감 전에 제출물 전달하기 ---------- */
    '방송반 제출 공지': {
      kind: 'doc', org: '방송반', tag: '제출 공지',
      title: '방송반 포스터 제출 안내',
      rows: [
        ['받는 사람', '지도 교사에게 1:1로'],
        ['마감', '오늘 오후 5시까지'],
        ['대체 제출함', '전송이 안 되면 학교 대체 제출함 이용'],
      ],
      note: '문자로 전송이 안 되면 학교 대체 제출함에 올려요.',
      foot: '방송반 · 오늘 오후 4:40',
    },

    /* ---------- 실전 4 · 실습에 늦을 때 연락하기 ---------- */
    '실습 일정 안내': {
      kind: 'tt', title: '실습 일정 안내', day: '수요일 · 2층 실습실',
      rows: [
        ['09:00', '실습 시작', '2층 실습실'],
        ['12:00', '점심 시간', '구내식당'],
        ['13:00', '오후 실습', '2층 실습실'],
        ['15:00', '실습 끝', '—'],
      ],
      note: '늦으면 실습 담당 선생님께 1:1로 미리 연락해요.',
    },
    '버스 지연 안내': {
      kind: 'sign', tone: 'bus', icon: '🚌', main: '약 15분 지연', sub: '앞 차량 고장 · 도착 예정 9시 20분',
      foot: '버스 안내 방송 · 출근 버스',
    },
    '버스 정체 안내': {
      kind: 'sign', tone: 'bus', icon: '🚌', main: '5분 더 지연', sub: '앞 차량 정체 · 도착 예정 9시 25분',
      foot: '버스 안내 방송 · 출근 버스',
    },

    /* ---------- 실전 5 · 지인 사칭 문자 대처하기 ---------- */
    '엄마 연락처 카드': {
      kind: 'card', tone: 'mom', org: '연락처', cardType: 'SAVED CONTACT · 저장된 연락처',
      av: '엄', name: '엄마', sub: '가족', number: '010-2841-•427', number2: '집 031-511-••••',
      foot: '문자를 보낸 번호와 꼭 대조해요.',
    },
    '가족사진 액자': {
      kind: 'photo', src: 'img/sc-f05-photo.jpg', cap: '거실에 놓인 가족사진 액자 · 엄마와 함께 찍은 사진',
      callout: '가족사진 액자',
    },
    '사칭 문자 캡처': {
      kind: 'shot', title: '사칭 문자 캡처',
      threads: [
        { num: '010-5572-•831', msgs: [
          '엄마야. 폰 액정이 깨져서 수리 맡겼어. 지금 임시 번호로 연락하는 거야.',
          '급하게 결제할 게 있어서 그래. 방금 온 인증번호 좀 보내줘.',
        ], link: '[인증번호 확인 링크]' },
        { num: '010-7749-•205', msgs: [
          '[Web발신] 본인명의 결제 48만 원이 승인되었습니다. 가맹점: ○○페이',
          '본인이 결제하지 않았다면 아래 링크에서 취소하세요.',
        ], link: '[결제 취소 확인 링크]' },
      ],
      foot: '✓ 두 번호 모두 차단·스팸 신고 완료',
    },
  },

  resolve(item) {
    if (!item) return null;
    if (item.view) return item.view;
    const m = this.MAP[item.name];
    if (m) return m;
    const n = String(item.name || '');
    if (/\.pdf$/i.test(n)) return this.pdfView(item);
    if (/\.(mp3|m4a|wav)$/i.test(n)) return this.audioView(item);
    return { kind: 'memo', tone: 'plain', title: item.name || '단서', lines: [item.sub || ''], foot: '' };
  },

  /* ---------- 상황 연습 가방의 파일 아이템 ---------- */
  pdfView(item) {
    const name = String(item.name || ''), base = name.replace(/\.pdf$/i, ''), sub = item.sub || '';
    const draft = /초안/.test(sub) || /초안/.test(base);
    const last = /지난주/.test(base), apply = /신청서/.test(base), fix = /수정/.test(base);
    let title = base.replace(/_/g, ' '), lines;
    if (apply) { title = '참가 신청서 양식'; lines = ['이름: ____________', '연락처: ____________', '참가 프로그램: ____________', '→ 작성해서 참가 신청에 내요.']; }
    else if (last) { title = '지난주 안내지'; lines = ['지난주 프로그램 일정 안내', '→ 지난주 자료예요. 이번 주 자료가 아니에요.']; }
    else if (fix) { title = '이번 주 안내지 (수정)'; lines = ['이번 주 프로그램 안내', '수량: 2장 (정정)', '→ 파일이 잘 열리는 수정본이에요.']; }
    else if (draft) { title = '이번 주 안내지 (초안)'; lines = ['이번 주 프로그램 안내', '→ 아직 초안이에요. 최종본이 아니에요.']; }
    else { title = '이번 주 안내지 (최종)'; lines = ['이번 주 프로그램 안내', '→ 어제 수정한 최종본이에요.']; }
    return { kind: 'file', icon: '📄', filename: name, title, sub, lines, badge: draft ? '초안' : fix ? '수정본' : '최종본' };
  },
  audioView(item) {
    const sub = item.sub || '';
    const draft = /초안/.test(sub) || /초안/.test(item.name || '');
    return { kind: 'audio', icon: '🎙️', filename: item.name, sub, draft, badge: draft ? '초안' : '최종본' };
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
      case 'photo': return this.photo(v);
      case 'card': return this.card(v);
      case 'tag': return this.tag(v);
      case 'tt': return this.tt(v);
      case 'shot': return this.shot(v);
      case 'file': return this.file(v);
      case 'audio': return this.audio(v);
      default: return `<div class="iz-paper iz-doc"><h4>${esc(v.title || '')}</h4><p class="iz-doc-note">${esc(v.sub || '')}</p></div>`;
    }
  },

  /* ---------- kind renderers ---------- */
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
  photo(v) {
    const m = v.mosaic, k = v.mark;
    return `<div class="iz-photo">
      <div class="iz-photo-img" style="background-image:url(${v.src})">
        ${m ? `<span class="iz-photo-mosaic" style="left:${m.x}%;top:${m.y}%;width:${m.w}%;height:${m.h}%"></span>` : ''}
        ${k ? `<span class="iz-photo-mark" style="left:${k.x}%;top:${k.y}%;width:${k.w}%;height:${k.h}%"><b>${esc(k.label || '')}</b></span>` : ''}
        ${v.callout ? `<span class="iz-photo-call">${esc(v.callout)}</span>` : ''}
      </div>
      <div class="iz-photo-cap">${esc(v.cap || '')}</div>
    </div>`;
  },
  card(v) {
    return `<div class="iz-idcard tone-${esc(v.tone || 'lib')}">
      <div class="iz-id-top"><span>${esc(v.org || '')}</span><span>${esc(v.cardType || 'CARD')}</span></div>
      <div class="iz-id-mid">
        <div class="iz-id-av">${esc(v.av || '?')}</div>
        <div><b>${esc(v.name || '')}</b><small>${esc(v.sub || '')}</small></div>
      </div>
      <div class="iz-id-num">${esc(v.number || '')}</div>
      ${v.number2 ? `<div class="iz-id-num2">${esc(v.number2)}</div>` : ''}
      <div class="iz-id-bar"></div>
      <div class="iz-id-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
  tag(v) {
    return `<div class="iz-tag-wrap">
      <div class="iz-tag">
        <span class="iz-tag-str"></span>
        <div class="iz-tag-board">
          <small>${esc(v.label || '')}</small>
          <b>${esc(v.name || '')}</b>
        </div>
      </div>
      <p class="iz-tag-note">${esc(v.note || '')}</p>
    </div>`;
  },
  tt(v) {
    return `<div class="iz-paper iz-tt">
      <div class="iz-tt-h"><b>${esc(v.title || '')}</b><span>${esc(v.day || '')}</span></div>
      <div class="iz-tt-grid">
        ${(v.rows || []).map(r => `<div class="iz-tt-row"><span class="t">${esc(r[0])}</span><span class="b">${esc(r[1])}</span><span class="p">${esc(r[2])}</span></div>`).join('')}
      </div>
      ${v.note ? `<p class="iz-tt-note">${esc(v.note)}</p>` : ''}
    </div>`;
  },
  shot(v) {
    return `<div class="iz-shot">
      <div class="iz-shot-head"><span class="dots"><i></i><i></i><i></i></span><b>${esc(v.title || '문자 캡처')}</b><span class="r">📸</span></div>
      <div class="iz-shot-body">
        ${(v.threads || []).map((t, i) => `<div class="iz-shot-th">
          <div class="iz-shot-num">${esc(t.num)}</div>
          ${t.msgs.map(x => `<div class="iz-sms in">${esc(x)}</div>`).join('')}
          ${t.link ? `<div class="iz-sms link">🔗 ${esc(t.link)}</div>` : ''}
        </div>${i < v.threads.length - 1 ? '<div class="iz-shot-sep"></div>' : ''}`).join('')}
      </div>
      <div class="iz-shot-foot">${esc(v.foot || '')}</div>
    </div>`;
  },
  file(v) {
    return `<div class="iz-paper iz-file">
      <div class="iz-file-top"><span class="ic">${v.icon || '📄'}</span><span class="nm">${esc(v.filename || '')}</span><em class="bz">${esc(v.badge || '')}</em></div>
      <h4>${esc(v.title || '')}</h4>
      <div class="iz-doc-rule"></div>
      <div class="iz-file-lines">${(v.lines || []).map(l => `<p>${esc(l)}</p>`).join('')}</div>
      <div class="iz-doc-foot">${esc(v.sub || '')}</div>
    </div>`;
  },
  audio(v) {
    const bars = Array.from({ length: 42 }, (_, i) => `<i style="height:${28 + ((i * 37) % 62)}%"></i>`).join('');
    return `<div class="iz-audio ${v.draft ? 'draft' : ''}">
      <div class="iz-audio-top"><span class="ic">${v.icon || '🎙️'}</span><div><b>${esc(v.filename || '')}</b><small>${esc(v.sub || '')}</small></div><em class="bz">${esc(v.badge || '')}</em></div>
      <div class="iz-audio-wave"><span class="pl">▶</span><span class="bars">${bars}</span></div>
      <div class="iz-audio-foot">${v.draft ? '아직 초안이에요. 최종 파일을 보내요.' : '최종 녹음 파일이에요.'}</div>
    </div>`;
  },
};
