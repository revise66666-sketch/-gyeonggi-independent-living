/* ============================================================
   XP-B — 스테이지 3~4 체험 (S07~S12)
   S07 신분증 스캐너 · S08 본인확인 창구(예외/스캔) · S09 신분증 없음 → 모바일 QR
   S10 문진표 작성+제출 도장 · S11 알레르기 카드 · S12 진료실 순서대로 말하기
   ============================================================ */
'use strict';

(function () {

  /* ================= 스테이지 3 · S07 신분증 스캐너 ================= */
  const ID_CARDS = [
    { id: 'jumin',  icon: '🪪', img: 'img/3d/card-id-jumin.webp', name: '주민등록증',        sub: '실물 · 주민등록번호 있음', ok: true,  okMsg: '삐- 실물 주민등록증 인식 완료!' },
    { id: 'dis',    icon: '🎫', img: 'img/3d/card-id-disability.webp', name: '장애인등록증',      sub: '실물 · 공공기관 발급',      ok: true,  okMsg: '삐- 실물 장애인등록증 인식 완료!' },
    { id: 'qr',     icon: '📱', img: 'img/3d/card-mobile-qr.webp', name: '모바일 건강보험증', sub: '앱으로 직접 보여 주는 QR', ok: true,  okMsg: '삐- 모바일 건강보험증 QR 인식 완료!' },
    { id: 'photo',  icon: '🖼️', img: 'img/3d/card-photo-capture.webp', name: '신분증 사진 캡처',  sub: '갤러리에 저장한 사진',     ok: false, fb: '인식 불가! 사진·캡처·사본은 신분증으로 인정되지 않아요.' },
    { id: 'friend', icon: '👤', img: 'img/3d/card-friend-id.webp', name: '친구 신분증',       sub: '이름을 빌린 것',            ok: false, fb: '인식 불가! 본인 것이 아니면 안 돼요. 타인 명의 진료는 부정수급이에요.' },
    { id: 'school', icon: '🎒', img: 'img/3d/card-student-id.webp', name: '학생증',            sub: '학교에서 받은 것',          ok: false, fb: '인식 불가! 학생증은 공공기관 발급 신분증이 아니라서 안 돼요.' },
  ];
  const ID_VALID = ['jumin', 'dis', 'qr'];

  XP.reg('S07', {
    icon: '🪪', title: '신분증 인식대 — 본인 확인', hint: '카드를 눌렀다가 인식대를 누르거나, 카드를 인식대에 끌어다 놓아요',
    scene: { src: 'img/step2-reception.jpg', alt: '1인칭 병원 접수 창구 — 데스크 너머 접수 직원과 카운터 위 신분증 인식기', cap: '🏥 접수 창구 — 신분증을 인식기에 대요' },
    note: '🖱️ 카드를 인식대에 끌어다 놓거나 눌러서 스캔해요', lockHint: '1단계 정답을 고르면 인식대가 열려요',
    init() { return { sel: null, scanned: {}, res: null }; },
    check(st) {
      const n = ID_VALID.filter(k => st.scanned[k]).length;
      return [{ t: `본인 확인이 되는 것만 인식대에 대고 스캔하기 (${n}/3)`, done: n === 3 }];
    },
    scan(st, id) {
      const c = ID_CARDS.find(x => x.id === id); if (!c || st.scanned[id]) return;
      st.sel = null;
      if (c.ok) {
        st.scanned[id] = true;
        st.res = { k: 'ok', t: '삐- 인식 완료: ' + c.name };
        if (window.Snd) Snd.scanOk();
        const n = ID_VALID.filter(k => st.scanned[k]).length;
        if (n === ID_VALID.length) XP.finish('본인 확인 완료! 실물 신분증과 모바일 건강보험증 QR은 되고, 사진·캡처는 안 돼요.');
        else XP.ok(c.okMsg);
      } else {
        st.res = { k: 'err', t: '삐—! 인식 불가' };
        if (window.Snd) Snd.scanErr();
        XP.err(c.fb);
      }
    },
    html(st) {
      const r = st.res;
      const selC = st.sel ? ID_CARDS.find(x => x.id === st.sel) : null;
      const status = r
        ? (r.k === 'ok' ? `<div class="scan-st ok">${esc(r.t)}</div>` : `<div class="scan-st bad">${esc(r.t)}</div>`)
        : (selC ? `<div class="scan-st wait">올려둔 카드: <b>${esc(selC.name)}</b> — 인식대를 눌러 스캔!</div>` : `<div class="scan-st idle">카드를 고른 뒤 이 인식대를 누르거나, 카드를 끌어다 놓아요</div>`);
      const cards = ID_CARDS.map(c => {
        const done = !!st.scanned[c.id];
        return `<button class="id-card c-${c.id} ${st.sel === c.id ? 'sel' : ''} ${done ? 'done' : ''}" draggable="${done ? 'false' : 'true'}" ondragstart="XP.drag(event,'${c.id}')" ondragend="XP.dragEnd()" data-hit="card:${c.id}" onclick="XP.hit('card','${c.id}')">
          <span class="id-ic has-img"><img class="id3d" src="${c.img}" alt="" draggable="false"></span><span class="id-tx"><b>${esc(c.name)}</b><small>${esc(c.sub)}</small></span>${done ? '<i>✓</i>' : ''}</button>`;
      }).join('');
      return `<div class="scan-zone ${r ? r.k : ''}" role="button" tabindex="0" data-hit="scan" onclick="XP.hit('scan')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" ondragover="XP.over(event)" ondrop="XP.drop(event,'scan')">
          <div class="scan-top"><span class="scan-led ${r ? r.k : ''}"></span><img class="scan-dev" src="img/3d/prop-id-scanner.webp" alt="신분증 인식기"><b>신분증 인식대</b><small>본인 확인</small></div>
          ${status}
        </div>
        <div class="id-tray">${cards}</div>`;
    },
    on(st, ev, a, b) {
      if (ev === 'card') {
        if (st.scanned[a]) return;
        st.sel = (st.sel === a) ? null : a;
        if (window.Snd) Snd.key();
        if (st.sel) XP.info(`${ID_CARDS.find(x => x.id === a).name}을(를) 올렸어요. 이제 인식대를 눌러요.`);
        return;
      }
      if (ev === 'scan') {
        if (!st.sel) { XP.info('먼저 스캔할 카드를 눌러요.'); return; }
        this.scan(st, st.sel);
        return;
      }
      if (ev === 'drop') { this.scan(st, a); }
    },
  });

  /* ================= 스테이지 3 · S08 본인확인 창구 (예외 / 스캔) ================= */
  const PEOPLE = [
    { id: 'under', icon: '🧒', img: 'img/3d/ic-patient-under19.webp', name: '19세 미만', zone: 'pass', okMsg: '19세 미만은 본인 확인을 생략할 수 있어요!' },
    { id: 'again', icon: '🔁', img: 'img/3d/ic-patient-again.webp', name: '같은 병원 6개월 이내 재진', zone: 'pass', okMsg: '같은 병원 6개월 이내 재진이면 생략할 수 있어요!' },
    { id: 'er',    icon: '🚑', img: 'img/3d/ic-patient-er.webp', name: '응급환자', zone: 'pass', okMsg: '응급환자는 본인 확인 예외예요!' },
    { id: 'sev',   icon: '♿', img: 'img/3d/ic-patient-severe.webp', name: '장애 정도가 심한 장애인', zone: 'pass', okMsg: '장애 정도가 심한 장애인은 예외예요!' },
    { id: 'adult', icon: '🧑', img: 'img/3d/ic-patient-adult.webp', name: '처음 방문한 성인', zone: 'scan', okMsg: '처음 방문한 성인은 신분증으로 본인 확인을 해요!' },
  ];

  XP.reg('S08', {
    icon: '🪪', title: '본인확인 창구 — 예외일까요, 스캔일까요?', hint: '환자 카드를 눌러 알맞은 곳(예외 / 스캔대)으로 보내요',
    scene: { src: 'img/step2-reception.jpg', alt: '1인칭 병원 접수 창구 — 데스크 너머 접수 직원과 카운터 위 신분증 인식기', cap: '🏥 접수 창구 — 예외면 바로 접수, 아니면 신분증 스캔' },
    note: '🖱️ 환자 카드를 알맞은 곳으로 끌어다 놓거나 눌러요', lockHint: '1단계 정답을 고르면 창구가 열려요',
    init() { return { sel: null, placed: {} }; },
    check(st) {
      const n = PEOPLE.filter(p => st.placed[p.id]).length;
      return [{ t: `환자 카드 5장 알맞은 곳으로 보내기 (${n}/5)`, done: n === 5 }];
    },
    place(st, id, zone) {
      const p = PEOPLE.find(x => x.id === id); if (!p || st.placed[id]) return;
      st.sel = null;
      if (p.zone === zone) {
        st.placed[id] = true;
        if (window.Snd) { if (zone === 'scan') Snd.scanOk(); else Snd.ding(); }
        const n = PEOPLE.filter(x => st.placed[x.id]).length;
        if (n === PEOPLE.length) XP.finish('창구에서 5명을 모두 알맞게 접수했어요! 19세 미만·6개월 이내 재진·응급환자·심한 장애인은 예외예요.');
        else XP.ok(p.okMsg);
      } else {
        XP.err(`다시 생각해 봐요. ${p.name} — 본인 확인 예외일까요, 신분증 스캔이 필요할까요?`);
      }
    },
    html(st) {
      const inZone = z => PEOPLE.filter(p => st.placed[p.id] && p.zone === z).map(p => `<span class="ex-pill"><img class="pill3d" src="${p.img}" alt="">${esc(p.name)} ✓</span>`).join('');
      const cards = PEOPLE.filter(p => !st.placed[p.id]).map(p => `<button class="ex-card ${st.sel === p.id ? 'sel' : ''}" draggable="true" ondragstart="XP.drag(event,'${p.id}')" ondragend="XP.dragEnd()" data-hit="person:${p.id}" onclick="XP.hit('person','${p.id}')"><span class="ex-ic"><img class="id3d" src="${p.img}" alt="" draggable="false"></span><b>${esc(p.name)}</b></button>`).join('');
      return `<div class="ex-zones">
          <div class="ex-zone pass" role="button" tabindex="0" data-hit="zone:pass" onclick="XP.hit('zone','pass')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" ondragover="XP.over(event)" ondrop="XP.drop(event,'pass')">
            <b><img class="ex-badge" src="img/3d/badge-pass-check.webp" alt="">예외 — 바로 접수</b><small>신분증 없이 접수해요</small><div class="ex-in">${inZone('pass') || '<em>여기에 놓아요</em>'}</div>
          </div>
          <div class="ex-zone scan ${st.sel ? 'aim' : ''}" role="button" tabindex="0" data-hit="zone:scan" onclick="XP.hit('zone','scan')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" ondragover="XP.over(event)" ondrop="XP.drop(event,'scan')">
            <b><img class="ex-badge" src="img/3d/prop-id-scanner.webp" alt="">신분증 스캔대</b><small>본인 확인이 필요해요</small><div class="ex-in">${inZone('scan') || '<em>여기에 놓아요</em>'}</div>
          </div>
        </div>
        <div class="ex-queue">
          <div class="bm-t">🪪 접수하러 온 사람들 — 카드를 눌러 알맞은 곳으로 보내요</div>
          <div class="ex-cards">${cards || '<div class="ex-empty">모두 접수했어요 ✓</div>'}</div>
        </div>`;
    },
    on(st, ev, a, b) {
      if (ev === 'person') {
        st.sel = (st.sel === a) ? null : a;
        if (window.Snd) Snd.key();
        if (st.sel) XP.info(`${PEOPLE.find(x => x.id === a).name} 카드를 들었어요. 어디로 보낼까요?`);
        return;
      }
      if (ev === 'zone') {
        if (!st.sel) { XP.info('먼저 환자 카드를 눌러요.'); return; }
        this.place(st, st.sel, a);
        return;
      }
      if (ev === 'drop') this.place(st, a, b);
    },
  });

  /* ================= 스테이지 3 · S09 신분증을 안 가져왔어요 → 모바일 QR ================= */
  const APPS = [
    { id: 'ins', icon: '🪪', name: '건강보험증', ok: true, bg: '#0284C7' },
    { id: 'cam', icon: '📷', name: '카메라' },
    { id: 'weather', icon: '🌤️', name: '날씨' },
    { id: 'music', icon: '🎵', name: '음악' },
    { id: 'bank', icon: '🏦', name: '은행' },
    { id: 'set', icon: '⚙️', name: '설정' },
  ];

  XP.reg('S09', {
    icon: '🪪', title: '신분증이 없어요 — 모바일 건강보험증 QR', hint: '휴대폰에서 건강보험증 앱을 열고 QR을 스캐너에 대요',
    note: '📱 휴대폰 화면을 직접 눌러요', lockHint: '1단계 정답을 고르면 휴대폰이 열려요',
    init() { return { phase: 'home', scanned: false }; },
    check(st) {
      return [
        { t: "휴대폰에서 '모바일 건강보험증' 앱 열기", done: st.phase === 'app' || !!st.scanned },
        { t: 'QR 화면을 스캐너에 대기하기', done: !!st.scanned },
      ];
    },
    html(st) {
      if (st.scanned) {
        return `<div class="xp-phone qr-ph">
          <div class="xp-ph-top"><span>9:41</span><span>모바일 건강보험증</span><span>▮▮▮</span></div>
          <div class="xp-ph-body qr-body">
            <div class="qr-ok"><span>✓</span><b>삐- 인식 완료!</b><small>모바일 건강보험증 QR로 본인 확인을 마쳤어요.</small></div>
            ${xpQrSvg(11)}
            <div class="s09-fb"><b>QR이 안 된다면?</b><span>전액 본인부담으로 진료받고 → 진료비 영수증을 챙겨 → 14일 이내 신분증·영수증을 가지고 다시 방문 → 공단부담금을 돌려받아요.</span></div>
          </div>
        </div>`;
      }
      if (st.phase === 'app') {
        return `<div class="xp-phone qr-ph">
          <div class="xp-ph-top"><span>9:41</span><span>모바일 건강보험증</span><span>▮▮▮</span></div>
          <div class="xp-ph-body qr-body">
            <div class="qr-who"><small>본인 확인용 QR</small><b>김민준 님</b><small>피부양자 · 2008.05.12</small></div>
            ${xpQrSvg(11)}
            <div class="qr-note">QR은 3분마다 새로 바뀌어요 · 캡처한 사진은 인정되지 않아요</div>
            <button class="xbig qr-scan" data-hit="qrscan" onclick="XP.hit('qrscan')">📷 스캐너에 QR 화면 대기</button>
          </div>
        </div>`;
      }
      const apps = APPS.map(a => `<button class="s09-app ${a.ok ? 'ok' : ''}" data-hit="app:${a.id}" onclick="XP.hit('app','${a.id}')">
          <span class="s09-ic" ${a.bg ? `style="background:${a.bg}"` : ''}>${a.icon}</span><small>${esc(a.name)}</small></button>`).join('');
      return `<div class="xp-phone qr-ph">
        <div class="xp-ph-top"><span>9:41</span><span>휴대폰</span><span>▮▮▮</span></div>
        <div class="xp-ph-body s09-home">
          <div class="s09-msg">👛 지갑을 두고 와서 <b>신분증이 없어요!</b><br>휴대폰으로 본인 확인을 해 봐요.</div>
          <div class="s09-apps">${apps}</div>
        </div>
      </div>`;
    },
    on(st, ev, a) {
      if (ev === 'app') {
        if (a === 'ins') { st.phase = 'app'; if (window.Snd) Snd.pop2(); XP.ok('모바일 건강보험증 앱을 열었어요!'); }
        else XP.err('본인 확인에 쓸 앱이 아니에요. [건강보험증] 앱을 찾아 눌러요.');
        return;
      }
      if (ev === 'qrscan') {
        if (st.phase !== 'app') return;
        st.scanned = true;
        if (window.Snd) Snd.scanOk();
        XP.finish('삐- 인식 완료! 모바일 건강보험증 QR로 본인 확인을 마쳤어요.');
      }
    },
  });

  /* ================= 스테이지 4 · S10 문진표 작성 + 제출 도장 ================= */
  const FORM = [
    { key: 'q1', label: '1. 언제부터 아팠나요?', type: 'single',
      opts: [{ id: 'a', t: '3일 전부터', ok: true }, { id: 'b', t: '태어날 때부터' }, { id: 'c', t: '잘 모르겠어요' }],
      err: '언제부터 아팠는지 적어요.', okMsg: '3일 전부터 아팠군요!' },
    { key: 'q2', label: '2. 어디가 어떻게 불편한가요? (해당하는 것 모두)', type: 'multi',
      opts: [{ id: 'throat', t: '목이 따갑고 침 삼킬 때 아파요', ok: true }, { id: 'cough', t: '기침이 나요', ok: true }, { id: 'nose', t: '콧물·코막힘' }, { id: 'food', t: '좋은 음식을 먹고 싶어요' }],
      err: '지금 아픈 증상만 골라요. 좋아하는 음식은 문진표에 적지 않아요.', okMsg: '아픈 증상을 잘 적었어요!' },
    { key: 'q3', label: '3. 먹고 있는 약이 있나요?', type: 'single',
      opts: [{ id: 'a', t: '없어요 (영양제만 먹어요)', ok: true }, { id: 'b', t: '비밀이에요' }, { id: 'c', t: '아무 약이나 먹어요' }],
      err: '먹는 약이 있는지 알려 줘야 해요.', okMsg: '먹는 약을 확인했어요!' },
    { key: 'q4', label: '4. 약 알레르기가 있나요? ★ 꼭 적어 주세요', type: 'single',
      opts: [{ id: 'a', t: '있어요 — 어릴 때 페니실린 주사 후 온몸에 발진', ok: true }, { id: 'b', t: '없어요' }, { id: 'c', t: '잘 모르겠어요' }],
      err: '약 알레르기는 꼭 적어요.', okMsg: '약 알레르기를 적었어요!' },
  ];
  function formRowDone(row, st) {
    if (row.type === 'single') return st.single[row.key] != null;
    const m = st.multi[row.key] || {};
    return row.opts.filter(o => o.ok).every(o => m[o.id]);
  }

  XP.reg('S10', {
    icon: '📝', title: '진료 문진표 작성 · 제출', hint: '문진표의 빈칸을 직접 눌러 적고 [제출하기]를 눌러요',
    note: '📝 종이 문진표를 직접 눌러 작성해요', lockHint: '1단계 정답을 고르면 문진표가 열려요',
    init() { return { single: {}, multi: {}, submitted: false }; },
    formDone(st) { return FORM.filter(r => formRowDone(r, st)).length; },
    check(st) {
      return [
        { t: `문진표 4칸 작성하기 (${this.formDone(st)}/4)`, done: this.formDone(st) === 4 },
        { t: '[제출하기] 눌러 제출하기', done: !!st.submitted },
      ];
    },
    html(st) {
      const rows = FORM.map(r => {
        const done = formRowDone(r, st);
        let opts = '';
        if (r.type === 'single') {
          const chosen = st.single[r.key];
          opts = r.opts.map(o => `<button class="fo ${chosen === o.id ? 'on' : ''} ${chosen != null ? 'lk' : ''}" data-hit="sopt:${r.key}:${o.id}" onclick="XP.hit('sopt','${r.key}','${o.id}')">${chosen === o.id ? '✓ ' : ''}${esc(o.t)}</button>`).join('');
        } else {
          const m = st.multi[r.key] || {};
          opts = r.opts.map(o => `<button class="fo multi ${m[o.id] ? 'on' : ''} ${done ? 'lk' : ''}" data-hit="mopt:${r.key}:${o.id}" onclick="XP.hit('mopt','${r.key}','${o.id}')">${m[o.id] ? '✓ ' : '☐ '}${esc(o.t)}</button>`).join('');
        }
        return `<div class="f-row ${done ? 'ok' : ''}">
          <div class="f-label">${esc(r.label)}${done ? ' <i>✓</i>' : ''}</div>
          <div class="f-opts">${opts}</div>
        </div>`;
      }).join('');
      const all = this.formDone(st) === 4;
      return `<div class="xpaper form-paper ${st.submitted ? 'stamped' : ''}">
          <div class="fp-head"><b>하늘빛이비인후과의원</b><small>환자용</small></div>
          <div class="fp-title">진료 문진표</div>
          <div class="fp-who"><span>이름 <b>김민준</b></span><span>생년월일 <b>2008.05.12.</b></span></div>
          ${rows}
          ${st.submitted ? '' : `<button class="fp-submit ${all ? 'ready' : ''}" data-hit="submit" onclick="XP.hit('submit')" ${all ? '' : 'disabled'}>제출하기</button>`}
          ${st.submitted ? '<div class="form-stamp">접수<br>완료</div>' : ''}
        </div>`;
    },
    on(st, ev, a, b) {
      if (ev === 'sopt') {
        const row = FORM.find(r => r.key === a); if (!row) return;
        if (st.single[a] != null) return;
        const o = row.opts.find(x => x.id === b);
        if (o && o.ok) {
          st.single[a] = b;
          if (window.Snd) Snd.pen();
          if (this.formDone(st) === 4) XP.ok(row.okMsg + ' 4칸을 다 적었어요. [제출하기]를 눌러요!');
          else XP.ok(row.okMsg);
        } else {
          XP.err(row.err);
        }
        return;
      }
      if (ev === 'mopt') {
        const row = FORM.find(r => r.key === a); if (!row) return;
        if (st.multi[a] == null) st.multi[a] = {};
        if (row.opts.filter(o => o.ok).every(o => st.multi[a][o.id])) return;
        const o = row.opts.find(x => x.id === b);
        if (o && o.ok) {
          if (st.multi[a][b]) return;
          st.multi[a][b] = true;
          if (window.Snd) Snd.pen();
          if (row.opts.filter(x => x.ok).every(x => st.multi[a][x.id])) XP.ok(row.okMsg);
          else XP.ok('맞아요! 해당하는 증상을 더 골라요.');
        } else {
          XP.err(row.err);
        }
        return;
      }
      if (ev === 'submit') {
        if (this.formDone(st) < 4) { XP.info('4칸을 다 적은 뒤 [제출하기]를 눌러요.'); return; }
        st.submitted = true;
        if (window.Snd) Snd.stamp();
        XP.finish('문진표를 꼼꼼하게 채워 제출했어요! 접수 도장 쾅!');
      }
    },
  });

  /* ================= 스테이지 4 · S11 약 알레르기 카드 ================= */
  const ALLERGY = [
    { key: 'drug', label: '1. 어떤 약을 먹고 나서?', opts: [{ id: 'a', t: '페니실린 주사', ok: true }, { id: 'b', t: '감기약' }, { id: 'c', t: '잘 모르겠어요' }], err: '기억나는 약 이름을 골라요.', okMsg: '페니실린 주사였군요!' },
    { key: 'sym',  label: '2. 어떤 증상이 나타났나요?', opts: [{ id: 'a', t: '온몸에 붉은 발진이 나고 가려웠어요', ok: true }, { id: 'b', t: '배가 아팠어요' }, { id: 'c', t: '아무 느낌 없었어요' }], err: '약을 먹고 난 뒤 나타난 증상을 골라요.', okMsg: '발진과 가려움이 나타났군요!' },
    { key: 'when', label: '3. 언제 나타났나요?', opts: [{ id: 'a', t: '어릴 때', ok: true }, { id: 'b', t: '어제' }, { id: 'c', t: '오늘 아침' }], err: '언제였는지 기억나는 대로 골라요.', okMsg: '어릴 때였군요!' },
  ];

  XP.reg('S11', {
    icon: '⚠️', title: '약 알레르기 카드 — 적어서 의사 선생님께', hint: '카드 3칸을 누르고, [의사 선생님께 보여 드리기]를 눌러요',
    note: '📝 알레르기 카드를 직접 눌러 적어요', lockHint: '1단계 정답을 고르면 카드가 열려요',
    init() { return { ans: {}, told: false }; },
    check(st) {
      const n = ALLERGY.filter(r => st.ans[r.key]).length;
      return [
        { t: `알레르기 카드 3칸 적기 (${n}/3)`, done: n === 3 },
        { t: '의사 선생님께 보여 드리기', done: !!st.told },
      ];
    },
    html(st) {
      const rows = ALLERGY.map(r => {
        const ans = st.ans[r.key];
        return `<div class="f-row ${ans ? 'ok' : ''}">
          <div class="f-label">${esc(r.label)}${ans ? ' <i>✓</i>' : ''}</div>
          <div class="f-opts">${r.opts.map(o => `<button class="fo ${ans === o.id ? 'on' : ''} ${ans ? 'lk' : ''}" data-hit="opt:${r.key}:${o.id}" onclick="XP.hit('opt','${r.key}','${o.id}')">${ans === o.id ? '✓ ' : ''}${esc(o.t)}</button>`).join('')}</div>
        </div>`;
      }).join('');
      const all = ALLERGY.every(r => st.ans[r.key]);
      const foot = st.told
        ? `<div class="al-doc"><img src="img/p-doctor.jpg" alt="의사 선생님"><div class="al-bub"><b>의사 선생님</b><span>어릴 때 페니실린 주사 후 발진이 있었군요. 같은 약은 피하고 다른 약으로 처방할게요.</span></div></div>`
        : `<button class="xbig al-tell ${all ? 'ready' : ''}" data-hit="tell" onclick="XP.hit('tell')" ${all ? '' : 'disabled'}>👩‍⚕️ 의사 선생님께 보여 드리기</button>`;
      return `<div class="xpaper form-paper">
          <div class="fp-head"><b>하늘빛이비인후과의원</b><small>진료실</small></div>
          <div class="fp-title">약 알레르기 카드</div>
          ${rows}
          ${foot}
        </div>`;
    },
    on(st, ev, a, b) {
      if (ev === 'opt') {
        const row = ALLERGY.find(r => r.key === a); if (!row) return;
        if (st.ans[a]) return;
        const o = row.opts.find(x => x.id === b);
        if (o && o.ok) {
          st.ans[a] = b;
          if (window.Snd) Snd.pen();
          const n = ALLERGY.filter(r => st.ans[r.key]).length;
          XP.ok(n === 3 ? row.okMsg + ' 카드를 다 적었어요. 이제 의사 선생님께 보여 드려요!' : row.okMsg);
        } else {
          XP.err(row.err);
        }
        return;
      }
      if (ev === 'tell') {
        if (ALLERGY.some(r => !st.ans[r.key])) { XP.info('카드 3칸을 다 적은 뒤 보여 드려요.'); return; }
        st.told = true;
        if (window.Snd) Snd.ding();
        XP.finish('약 이름과 증상, 언제였는지 정확히 알렸어요! 같은 약을 피할 수 있어요.');
      }
    },
  });

  /* ================= 스테이지 4 · S12 진료실에서 순서대로 말하기 ================= */
  const TALK = [
    { id: 'where',   t: '목이 아파요',                  tag: '아픈 곳' },
    { id: 'how',     t: '침을 삼킬 때 따갑고 기침이 나요', tag: '어떻게' },
    { id: 'when',    t: '3일 전부터 아팠어요',           tag: '언제부터' },
    { id: 'howmuch', t: '밤에 잘 때 더 심해요',          tag: '얼마나 심한지' },
  ];
  const TALK_ORDER = ['where', 'how', 'when', 'howmuch'];
  const TALK_SHOWN = ['how', 'howmuch', 'where', 'when'];

  XP.reg('S12', {
    icon: '🗣️', title: '진료실 — 순서대로 말하기', hint: '아픈 곳 → 어떻게 → 언제부터 → 얼마나 심한지 차례로 말해요',
    scene: { src: 'img/step2-clinic-room.jpg', alt: '1인칭 진료실 — 책상 너머 의사 선생님, 모니터·청진기·문진표', cap: '🩺 진료실 — 의사 선생님께 증상을 말해요' },
    note: '💬 말하기 카드를 직접 눌러요', lockHint: '1단계 정답을 고르면 진료실이 열려요',
    init() { return { said: [] }; },
    check(st) {
      return [{ t: `아픈 곳 → 어떻게 → 언제부터 → 얼마나 심한지 말하기 (${st.said.length}/4)`, done: st.said.length === 4 }];
    },
    html(st) {
      const n = st.said.length, done = n >= 4;
      const docTxt = done
        ? '아, 3일 전부터 목이 따갑고 기침이 나는군요. 목 안을 볼게요.'
        : (n === 0 ? '어디가 어떻게 불편하세요? 차근차근 말해 주세요.' : '네, 이어서 말해 주세요.');
      const me = st.said.map(id => {
        const c = TALK.find(x => x.id === id);
        return `<div class="tk-me"><small>${esc(c.tag)}</small><span>${esc(c.t)}</span></div>`;
      }).join('');
      const cards = TALK_SHOWN.filter(id => st.said.indexOf(id) < 0).map(id => {
        const c = TALK.find(x => x.id === id);
        return `<button class="tk-card" data-hit="say:${id}" onclick="XP.hit('say','${id}')"><small>${esc(c.tag)}</small><b>${esc(c.t)}</b></button>`;
      }).join('');
      return `<div class="tk-chat">
          <div class="tk-doc"><img src="img/p-doctor.jpg" alt="의사 선생님"><div class="tk-bub"><b>의사 선생님</b><span>${esc(docTxt)}</span></div></div>
          ${me ? `<div class="tk-mes">${me}</div>` : ''}
        </div>
        ${done ? '' : `<div class="tk-tray"><div class="bm-t">👇 지금 말할 순서에 맞는 카드를 눌러요</div><div class="tk-cards">${cards}</div></div>`}`;
    },
    on(st, ev, a) {
      if (ev !== 'say') return;
      const need = TALK_ORDER[st.said.length]; if (!need) return;
      if (a === need) {
        st.said.push(a);
        if (window.Snd) Snd.pop2();
        if (st.said.length === 4) XP.finish('아픈 곳 → 어떻게 → 언제부터 → 얼마나 심한지! 차례로 잘 말했어요.');
        else XP.ok(`'${TALK.find(x => x.id === a).tag}'을(를) 말했어요!`);
      } else {
        XP.err(`지금은 '${TALK.find(x => x.id === need).tag}'을(를) 말할 차례예요.`);
      }
    },
  });

})();
