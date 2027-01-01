/* ============================================================
   XP-A — 스테이지 1~2 체험 (S01~S06)
   S01~S03 몸 그림 짚고 2층 안내판에서 진료과 누르기
   S04 앱 예약 화면 · S05 전화 다이얼→말하기→메모 · S06 예약 문자 체크
   ============================================================ */
'use strict';

(function () {

  /* ================= 스테이지 1 · 몸 그림 + 2층 안내판 ================= */
  const DEPTS = [
    { id: 'ent',    name: '이비인후과',  room: '진료실 1', sees: '목·코·귀를 봐요' },
    { id: 'int',    name: '내과',        room: '진료실 2', sees: '배·소화를 봐요' },
    { id: 'eye',    name: '안과',        room: '진료실 3', sees: '눈을 봐요' },
    { id: 'dent',   name: '치과',        room: '진료실 4', sees: '이·잇몸을 봐요' },
    { id: 'ortho',  name: '정형외과',    room: '진료실 5', sees: '뼈·관절을 봐요' },
    { id: 'skin',   name: '피부과',      room: '진료실 6', sees: '피부를 봐요' },
    { id: 'family', name: '가정의학과',  room: '진료실 7', sees: '어디가 아플지 모를 때 먼저 상담해요' },
  ];
  /* 아픈 부위 3D 인형(body-picker-3d.png 768×1152) 기준 핀 좌표 % — manifest.lesson05BodyDoll.pins
     · xPct/yPct = 그림 안에서 아픈 부위의 정확한 위치(작은 점)
     · 라벨 알약은 몸 바깥 왼쪽/오른쪽 기둥에 두고, 얇은 화살표 선으로 이어 준다 (얼굴·몸을 가리지 않게)
     · pillY = 왼쪽/오른쪽 기둥에서 알약 중심의 세로 위치(%)
     · FIG_W/FIG_X = .bm-fig 의 폭(%)과 왼쪽 시작(%) — CSS(.bm-fig)와 같아야 한다 */
  const FIG_W = 44, FIG_X = 28, PILL_W = 26;
  const SPOTS = [
    { key: 'eye',   label: '눈',   sub: '왼쪽 눈',   side: 'l', xPct: 44.3, yPct: 18.3, pillY: 12 },
    { key: 'neck',  label: '목',   sub: '칼라 위',   side: 'l', xPct: 49.9, yPct: 25.2, pillY: 31 },
    { key: 'skin',  label: '피부', sub: '손목·손등', side: 'l', xPct: 33.6, yPct: 58.0, pillY: 58 },
    { key: 'tooth', label: '이',   sub: '입',        side: 'r', xPct: 49.0, yPct: 22.3, pillY: 22.3 },
    { key: 'belly', label: '배',   sub: '배 가운데', side: 'r', xPct: 50.0, yPct: 46.5, pillY: 46.5 },
    { key: 'ankle', label: '발목', sub: '왼쪽 발목', side: 'r', xPct: 42.8, yPct: 88.4, pillY: 86 },
  ];
  const DOLL_SRC = 'img/body-picker-3d.png';

  /* 2층 배치도(step2-2f-floormap.png 1400×950) 위 진료과 방 좌표 % — manifest.overlay.departments */
  const FM = {
    ent:    { x: 19.29, y: 10.32, w: 15.43, h: 30.53 },
    int:    { x: 35.29, y: 10.32, w: 14.29, h: 30.53 },
    eye:    { x: 50.00, y: 10.32, w: 14.00, h: 30.53 },
    dent:   { x: 64.57, y: 10.32, w: 15.14, h: 30.53 },
    ortho:  { x: 18.71, y: 55.16, w: 16.29, h: 33.89 },
    skin:   { x: 35.57, y: 55.16, w: 14.29, h: 33.89 },
    family: { x: 50.43, y: 55.16, w: 14.00, h: 33.89 },
  };
  /* 시설(진료과가 아닌 곳) — 흐린 태그로만 표시하고 누를 수는 없다 */
  const FM_FAC = [
    { x: 5.57,  y: 10.32, w: 13.00, h: 30.53, t: '엘리베이터' },
    { x: 80.14, y: 10.32, w: 14.86, h: 30.53, t: '계단' },
    { x: 4.86,  y: 55.16, w: 13.21, h: 33.89, t: '화장실' },
    { x: 65.14, y: 55.16, w: 14.29, h: 33.89, t: 'X-ray<small>촬영실</small>' },
    { x: 80.29, y: 55.16, w: 14.71, h: 33.89, t: '대기실<small>번호 표시판</small>' },
  ];

  /* 인형 그림 위에 얇은 화살표 선을 그린다 — 알약(바깥) → 아픈 부위의 작은 점 */
  function drawBmLines() {
    const pick = document.getElementById('bmPick'); if (!pick) return;
    const svg = document.getElementById('bmLines'); if (!svg) return;
    const fig = pick.querySelector('.bm-fig'); if (!fig) return;
    const W = pick.clientWidth, H = pick.clientHeight;
    if (!W || !H || !fig.clientWidth) return;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const pr = pick.getBoundingClientRect(), fr = fig.getBoundingClientRect();
    let out = '';
    SPOTS.forEach(sp => {
      const lbl = pick.querySelector('.bm-pill[data-key="' + sp.key + '"]');
      const anc = pick.querySelector('.bm-anchor[data-key="' + sp.key + '"]');
      if (!lbl || !anc) return;
      const on = lbl.classList.contains('on');
      const px = fr.left - pr.left + fr.width * sp.xPct / 100;
      const py = fr.top - pr.top + fr.height * sp.yPct / 100;
      const br = lbl.getBoundingClientRect();
      const bx = (sp.side === 'l' ? br.right : br.left) - pr.left;
      const by = br.top - pr.top + br.height / 2;
      const dx = px - bx, dy = py - by, len = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const tipX = px - ux * 5.2, tipY = py - uy * 5.2;   // 작은 점(반지름 2.8px) 바로 앞까지
      const head = 7.5, baseX = tipX - ux * head, baseY = tipY - uy * head, hw = 4;
      const col = on ? '#0369A1' : '#0284C7';
      out += '<line x1="' + bx.toFixed(1) + '" y1="' + by.toFixed(1) + '" x2="' + (baseX + ux * 1.5).toFixed(1) + '" y2="' + (baseY + uy * 1.5).toFixed(1) + '" stroke="' + col + '" stroke-width="' + (on ? 2.4 : 1.7) + '" stroke-linecap="round" opacity="' + (on ? 1 : .8) + '"/>';
      out += '<polygon points="' + tipX.toFixed(1) + ',' + tipY.toFixed(1) + ' ' + (baseX + nx * hw).toFixed(1) + ',' + (baseY + ny * hw).toFixed(1) + ' ' + (baseX - nx * hw).toFixed(1) + ',' + (baseY - ny * hw).toFixed(1) + '" fill="' + col + '" opacity="' + (on ? 1 : .85) + '"/>';
    });
    svg.innerHTML = out;
  }
  let bmRO = null;
  function bindBmLines() {
    const pick = document.getElementById('bmPick'); if (!pick) return;
    if (window.ResizeObserver) {
      if (!bmRO) bmRO = new ResizeObserver(() => { try { drawBmLines(); } catch (e) { /* */ } });
      bmRO.disconnect(); bmRO.observe(pick);
    }
    const fig = pick.querySelector('.bm-fig');
    if (fig) { if (fig.complete) drawBmLines(); else fig.addEventListener('load', drawBmLines); }
    drawBmLines();
    requestAnimationFrame(drawBmLines);
  }
  XP.afterRender = function () { try { bindBmLines(); } catch (e) { /* */ } };
  window.addEventListener('resize', () => { if (document.getElementById('bmPick')) drawBmLines(); });
  window.addEventListener('load', () => { if (document.getElementById('bmPick')) drawBmLines(); });

  function mkBody(id, cfg) {
    XP.reg(id, {
      icon: '🩺', title: cfg.title, hint: cfg.hint, note: '🖱️ 몸 그림과 안내판을 직접 눌러요',
      lockHint: '1단계 정답을 고르면 열려요', lockSub: cfg.hint,
      init() { return { spots: {}, unsure: false, dept: {} }; },
      phase(st) {
        const need = cfg.spots.length + (cfg.unsure ? 1 : 0);
        const got = cfg.spots.filter(k => st.spots[k]).length + (cfg.unsure && st.unsure ? 1 : 0);
        return got >= need ? 2 : 1;
      },
      need1(cfg) { return cfg.spots.length + (cfg.unsure ? 1 : 0); },
      check(st) {
        const p = this.phase(st);
        const got1 = cfg.spots.filter(k => st.spots[k]).length + (cfg.unsure && st.unsure ? 1 : 0);
        const need1 = cfg.spots.length + (cfg.unsure ? 1 : 0);
        const got2 = cfg.depts.filter(k => st.dept[k]).length;
        return [
          { t: cfg.spotTask + ` (${got1}/${need1})`, done: p === 2 },
          { t: `2층 안내판에서 진료과 누르기 (${got2}/${cfg.depts.length})`, done: got2 === cfg.depts.length },
        ];
      },
      /* 단계 A(몸 그림) → 단계 B(2층 배치도)를 한 화면에 쌓지 않고 한 번에 하나만 보여 준다.
         st.__back=true 이면 부위를 다시 고르는 중(이미 고른 부위 ✓ 유지, 고르면 다시 B로). */
      html(st) {
        const p2 = this.phase(st) === 2;
        if (p2 && !st.__back) return this.stepBHtml(st);
        const hs = SPOTS.map(sp => {
          const on = !!st.spots[sp.key];
          const ax = (FIG_X + FIG_W * sp.xPct / 100).toFixed(2);
          return `<button class="bm-anchor ${on ? 'on' : ''}" style="left:${ax}%;top:${sp.yPct}%" data-key="${sp.key}" data-hit="spot:${sp.key}" onclick="XP.hit('spot','${sp.key}')" aria-label="${sp.label}"><span class="bm-anchor-dot"></span></button>`;
        }).join('');
        const pills = SPOTS.map(sp => {
          const on = !!st.spots[sp.key];
          return `<button class="bm-pill ${sp.side} ${on ? 'on' : ''}" style="top:${sp.pillY}%" data-key="${sp.key}" data-hit="spot:${sp.key}" onclick="XP.hit('spot','${sp.key}')" aria-label="${sp.label}"><b>${on ? '✓ ' : ''}${sp.label}</b><small>${sp.sub}</small></button>`;
        }).join('');
        return `<div class="bm-stage bm-step-in">
          ${st.__back ? `<div class="bm-backbar"><span>↩️ 아픈 곳을 다시 고르는 중 — 이미 고른 부위를 누르면 2층 배치도로 돌아가요</span><button class="bm-backto" data-hit="tob" onclick="XP.hit('tob')">2층 배치도로 →</button></div>` : ''}
          <div class="bm-sec on">
            <div class="bm-t">🤕 ${esc(cfg.who)}가 아픈 곳을 몸 그림에서 눌러요</div>
            <div class="bm-pick" id="bmPick">
              <svg class="bm-lines" id="bmLines" aria-hidden="true"></svg>
              <img class="bm-fig" src="${DOLL_SRC}" alt="아픈 부위를 고르는 전신 학생 3D 그림" draggable="false">
              ${hs}
              ${pills}
            </div>
            ${cfg.unsure ? `<button class="xbig bm-unsure ${st.unsure ? 'on' : ''}" data-hit="unsure" onclick="XP.hit('unsure')">${st.unsure ? '✓' : '🤔'} 어디가 아픈지 잘 모르겠어요</button>` : ''}
          </div>
        </div>`;
      },
      /* 단계 B — 2층 배치도(진료과 7곳 + 시설 태그) 전체 높이 화면 */
      stepBHtml(st) {
        const rooms = DEPTS.map(d => {
          const on = !!st.dept[d.id], f = FM[d.id];
          return `<button class="fm-dept ${on ? 'on' : ''}" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%" data-hit="dept:${d.id}" onclick="XP.hit('dept','${d.id}')" aria-label="${esc(d.room)} ${esc(d.name)}">
            <small>${esc(d.room)}</small><b>${esc(d.name)}</b>${on ? '<i>✓</i>' : ''}</button>`;
        }).join('');
        const facs = FM_FAC.map(f => `<span class="fm-fac" style="left:${f.x}%;top:${f.y}%;width:${f.w}%;height:${f.h}%">${f.t}</span>`).join('');
        return `<div class="bm-stage bm-step-in">
          <div class="bm-sec fl-sec on">
            <div class="bm-t bm-bhead"><span>🏥 2층 배치도 — 어느 진료과에 갈까요?</span><button class="bm-back" data-hit="back" onclick="XP.hit('back')">← 아픈 곳 다시 고르기</button></div>
            <div class="fl-corridor"><img src="img/step2-2f-corridor.jpg" alt="엘리베이터 문이 열린 2층 복도" decoding="async"><span>🛗 엘리베이터에서 내려 2층 복도로 나왔어요</span></div>
            <div class="fm-map" role="group" aria-label="하늘빛의원 2층 배치도">
              <img class="fm-img" src="img/step2-2f-floormap.png" alt="하늘빛의원 2층 배치도 — 진료실 1~7, 대기실, X-ray 촬영실, 엘리베이터, 계단, 화장실, 가운데 복도" draggable="false">
              <span class="fm-corr" style="left:6.43%;top:41.89%;width:87.14%;height:12.42%">2층 복도</span>
              ${facs}
              ${rooms}
            </div>
          </div>
        </div>`;
      },
      on(st, ev, a) {
        if (ev === 'back') {
          if (this.phase(st) !== 2) return;
          st.__back = true;
          if (window.Snd) Snd.whoosh();
          XP.info('아픈 곳을 다시 고를 수 있어요. 부위를 누르면 2층 배치도로 돌아가요.');
          return;
        }
        if (ev === 'tob') {
          if (st.__back) { delete st.__back; if (window.Snd) Snd.key(); XP.info('2층 배치도로 돌아왔어요.'); }
          return;
        }
        if (ev === 'spot') {
          if (this.phase(st) === 2 && !st.__back) return;
          if (cfg.spots.indexOf(a) >= 0) {
            if (st.spots[a]) { delete st.__back; return; }
            st.spots[a] = true; delete st.__back;
            if (window.Snd) Snd.ding();
            if (this.phase(st) === 2) XP.ok(cfg.spotAllMsg);
            else XP.ok(cfg.spotOk[a] || '맞아요!');
          } else {
            XP.err(cfg.spotWrong);
          }
          return;
        }
        if (ev === 'unsure') {
          if (!cfg.unsure) return;
          if (st.unsure) { delete st.__back; return; }
          st.unsure = true; delete st.__back;
          if (window.Snd) Snd.ding();
          if (this.phase(st) === 2) XP.ok(cfg.spotAllMsg);
          else XP.ok('어디가 아픈지 잘 모르겠다고 했어요.');
          return;
        }
        if (ev === 'dept') {
          if (this.phase(st) !== 2) { XP.info('먼저 몸 그림에서 아픈 곳을 눌러요.'); return; }
          const d = DEPTS.find(x => x.id === a); if (!d) return;
          if (cfg.depts.indexOf(a) >= 0) {
            if (st.dept[a]) return;
            st.dept[a] = true;
            if (window.Snd) Snd.ding();
            if (cfg.depts.every(k => st.dept[k])) XP.finish(cfg.doneMsg);
            else XP.ok(cfg.deptOk[a] || `${d.name} 맞아요!`);
          } else {
            XP.err(`${d.name}에서는 ${d.sees}. 다시 찾아봐요!`);
          }
        }
      },
    });
  }

  mkBody('S01', {
    title: '아픈 곳 짚고 진료과 찾기', hint: '몸 그림 → 2층 안내판 순서로 눌러요',
    who: '지우', spots: ['neck'], unsure: false, depts: ['ent'],
    spotTask: '몸 그림에서 아픈 곳 누르기',
    spotWrong: '지우는 "목이 아파"라고 했어요. 아픈 곳을 다시 눌러 봐요.',
    spotOk: { neck: '목이 따갑고 침 삼킬 때 아프다고 했어요! 이제 진료과를 찾아요.' },
    spotAllMsg: '아픈 곳을 찾았어요! 이제 2층 안내판에서 목을 보는 진료과를 눌러요.',
    deptOk: { ent: '이비인후과 맞아요! 목·코·귀 증상을 봐요.' },
    doneMsg: '목이 아프면 이비인후과! 몸 아픈 곳을 짚고 진료과를 찾았어요.',
  });

  mkBody('S02', {
    title: '두 군데 아픈 곳 · 진료과 두 곳 찾기', hint: '눈과 발목 — 아픈 곳 2곳, 진료과 2곳을 눌러요',
    who: '민수', spots: ['eye', 'ankle'], unsure: false, depts: ['eye', 'ortho'],
    spotTask: '몸 그림에서 아픈 곳 2곳 누르기',
    spotWrong: '민수는 "눈이 가렵고 발목도 부었어"라고 했어요. 아픈 곳을 다시 눌러 봐요.',
    spotOk: { eye: '눈이 충혈되고 가렵다고 했어요! 한 곳 더 찾아봐요.', ankle: '발목을 접질려 부었다고 했어요! 한 곳 더 찾아봐요.' },
    spotAllMsg: '눈과 발목 두 곳을 찾았어요! 이제 2층 안내판에서 두 진료과를 눌러요.',
    deptOk: { eye: '안과 맞아요! 눈을 봐요.', ortho: '정형외과 맞아요! 뼈·관절을 봐요.' },
    doneMsg: '눈은 안과, 접질린 발목은 정형외과! 두 진료과를 찾았어요.',
  });

  mkBody('S03', {
    title: '아픈 곳이 여러 개일 때 진료과 찾기', hint: '피부를 누르고, 모르겠으면 🤔 버튼도 눌러요',
    who: '서연', spots: ['skin'], unsure: true, depts: ['skin', 'family'],
    spotTask: '몸 그림(피부) + 🤔 모르겠어요 누르기',
    spotWrong: '서연은 "피부에 두드러기가 나고, 어디가 아픈지도 모르겠어"라고 했어요.',
    spotOk: { skin: '피부에 붉은 두드러기가 났어요! 이제 🤔 버튼도 눌러 봐요.' },
    spotAllMsg: '피부 두드러기 + 어디가 아픈지 모르겠음! 이제 진료과 2곳을 눌러요.',
    deptOk: { skin: '피부과 맞아요! 피부 증상을 봐요.', family: '가정의학과 맞아요! 어느 과인지 모르면 먼저 상담해요.' },
    doneMsg: '피부는 피부과, 어디가 아플지 모르면 가정의학과! 두 곳을 찾았어요.',
  });

  /* ================= 스테이지 2 · S04 앱 예약 화면 ================= */
  const AP = {
    dept: {
      q: '① 어느 진료과를 예약할까요?',
      opts: [{ id: 'ent', t: '이비인후과', s: '목·코·귀' }, { id: 'int', t: '내과', s: '배·소화' }, { id: 'dent', t: '치과', s: '이·잇몸' }, { id: 'ortho', t: '정형외과', s: '뼈·관절' }],
      ok: 'ent', err: '목이 아프고 열이 나요. 목·코·귀를 보는 진료과를 골라요.', okMsg: '이비인후과를 골랐어요!',
      label: '진료과',
    },
    date: {
      q: '② 언제 가고 싶나요?',
      opts: [{ id: '29', t: '12.29 (화)' }, { id: '30', t: '12.30 (수)' }, { id: '31', t: '12.31 (목)' }, { id: '2', t: '1.2 (토)' }],
      ok: '30', err: '오늘은 12월 30일(수)이에요. 가장 빠른 날짜를 골라요.', okMsg: '12월 30일(수)을 골랐어요!',
      label: '날짜',
    },
    time: {
      q: '③ 몇 시가 좋나요?',
      opts: [{ id: 'am', t: '오전 9:40' }, { id: 'pm', t: '오후 2:10' }, { id: 'pm2', t: '오후 4:30' }],
      ok: 'pm', err: '병원에서 안내한 가장 빠른 시간은 오후 2:10이에요.', okMsg: '오후 2:10을 골랐어요!',
      label: '시간',
    },
    sym: {
      q: '④ 어디가 어떻게 아픈가요?',
      opts: [{ id: 'neck', t: '목이 아프고 열이 나요' }, { id: 'belly', t: '배가 아파요' }, { id: 'tooth', t: '이가 시려요' }],
      ok: 'neck', err: '오늘 아픈 증상을 골라요. 목이 아프고 열이 나요.', okMsg: '증상을 적었어요! 이제 [예약 완료]를 눌러요.',
      label: '증상',
    },
  };
  const AP_ORDER = ['dept', 'date', 'time', 'sym'];

  XP.reg('S04', {
    icon: '📱', title: '앱 진료 예약 화면', hint: '진료과 → 날짜 → 시간 → 증상 → [예약 완료]',
    note: '📱 예약 앱 화면을 직접 눌러요', lockHint: '1단계 정답을 고르면 예약 앱이 열려요',
    init() { return { dept: null, date: null, time: null, sym: null, submitted: false }; },
    stepNo(st) { let n = 0; for (const k of AP_ORDER) { if (st[k]) n++; else break; } return n; },
    /* 지금 보여 줄 화면 번호: 0~3 = 4단계 폼, 4 = 예약 완료 확인 화면. st.__view 로 이전 단계를 되짚는다 */
    curStep(st) {
      const done = AP_ORDER.filter(k => st[k]).length;
      if (typeof st.__view === 'number') return Math.max(0, Math.min(done >= 4 ? 3 : done, st.__view));
      return done;
    },
    check(st) {
      const n = AP_ORDER.filter(k => st[k]).length;
      return [
        { t: `진료과 → 날짜 → 시간 → 증상 고르기 (${n}/4)`, done: n === 4 },
        { t: '[예약 완료] 눌러 확정 화면 확인하기', done: !!st.submitted },
      ];
    },
    html(st) {
      if (st.submitted) {
        return `<div class="xp-phone ap-phone">
          <div class="xp-ph-top"><span>9:41</span><span>진료 예약</span><span>▮▮▮</span></div>
          <div class="xp-ph-body">
            <div class="ap-confirm ap-step-in">
              <div class="ap-ck">✓</div>
              <b>예약이 확정되었어요</b>
              <small>예약 시간 10분 전까지 병원에 도착해 주세요</small>
              <div class="ap-rows">
                <div><span>병원</span><b>하늘빛이비인후과의원</b></div>
                <div><span>진료과</span><b>이비인후과</b></div>
                <div><span>선생님</span><b>김하늘 원장</b></div>
                <div><span>예약 일시</span><b>12월 30일(수) 오후 2:10</b></div>
                <div><span>예약 번호</span><b>A-1027</b></div>
              </div>
              <div class="ap-save">예약 번호 A-1027을 저장해 두세요!</div>
            </div>
          </div>
        </div>`;
      }
      const done = AP_ORDER.filter(k => st[k]).length;
      const step = this.curStep(st);
      const wrap = inner => `<div class="xp-phone ap-phone">
        <div class="xp-ph-top"><span>9:41</span><span>진료 예약</span><span>▮▮▮</span></div>
        <div class="xp-ph-body">${inner}</div>
      </div>`;
      if (step >= 4) {
        const rows = AP_ORDER.map(k => `<div><span>${AP[k].label}</span><b>${esc((AP[k].opts.find(o => o.id === st[k]) || {}).t || '')}</b></div>`).join('');
        return wrap(`<div class="ap-one ap-step-in ap-confirm-one">
          <div class="ap-hosp"><span>🏥</span><div><b>하늘빛이비인후과의원</b><small>예약 내용을 확인하고 [예약 완료]를 눌러요</small></div></div>
          <div class="ap-q"><b>⑤ 예약 내용이 맞나요?</b></div>
          <div class="ap-rows ap-rows-check">${rows}</div>
          <button class="ap-submit" data-hit="submit" onclick="XP.hit('submit')">예약 완료</button>
          <button class="ap-back" data-hit="prev" onclick="XP.hit('prev')">← 이전 단계</button>
        </div>`);
      }
      const k = AP_ORDER[step], g = AP[k];
      const chosenId = st[k], reviewed = !!chosenId;
      const opts = g.opts.map(o => {
        const on = reviewed && o.id === chosenId;
        return `<button class="ap-opt ${on ? 'on' : ''}" ${reviewed && !on ? 'disabled' : ''} data-hit="${k}:${o.id}" onclick="XP.hit('${k}','${o.id}')"><b>${esc(o.t)}</b>${o.s ? `<small>${esc(o.s)}</small>` : ''}${on ? '<i>✓</i>' : ''}</button>`;
      }).join('');
      const prog = `<div class="ap-prog"><span class="ap-prog-n">${step + 1}/4</span><span class="ap-dots">${AP_ORDER.map((x, i) => `<i class="${i < step ? 'on' : i === step ? 'now' : ''}"></i>`).join('')}</span><span class="ap-prog-l">${g.label}</span></div>`;
      const foot = reviewed
        ? `<button class="ap-next" data-hit="next" onclick="XP.hit('next')">다음 →</button>`
        : (step > 0 ? `<button class="ap-back" data-hit="prev" onclick="XP.hit('prev')">← 이전 단계</button>` : '');
      return wrap(`<div class="ap-one ap-step-in">
        <div class="ap-hosp"><span>🏥</span><div><b>하늘빛이비인후과의원</b><small>진료과 · 날짜 · 시간을 차례로 골라요</small></div></div>
        ${prog}
        <div class="ap-sec ${reviewed ? 'ok' : ''}">
          <div class="ap-q"><b>${g.q}</b></div>
          <div class="ap-opts ${k === 'sym' ? 'one' : ''}">${opts}</div>
        </div>
        ${foot}
      </div>`);
    },
    on(st, ev, a) {
      if (ev === 'prev') {
        if (st.submitted) return;
        st.__view = Math.max(0, this.curStep(st) - 1);
        if (window.Snd) Snd.key();
        XP.info('이전 단계로 돌아왔어요. 고른 내용은 그대로 남아 있어요.');
        return;
      }
      if (ev === 'next') {
        if (typeof st.__view !== 'number') return;
        const done = AP_ORDER.filter(k => st[k]).length;
        st.__view = st.__view + 1;
        if (st.__view >= (done >= 4 ? 4 : done)) delete st.__view;
        if (window.Snd) Snd.tap();
        if (done >= 4 && typeof st.__view !== 'number') XP.info('예약 내용을 확인하고 [예약 완료]를 눌러요.');
        return;
      }
      if (ev === 'lock') { XP.info(`${AP[a].label}를 먼저 골라요.`); return; }
      if (ev === 'submit') {
        if (!st.sym) { XP.info('증상까지 고른 뒤 [예약 완료]를 눌러요.'); return; }
        st.submitted = true;
        if (window.Snd) Snd.ding();
        XP.finish('앱으로 예약을 마쳤어요! 확정 화면의 날짜·시간·병원·진료과를 꼭 저장해요.');
        return;
      }
      const g = AP[ev]; if (!g) return;
      const idx = AP_ORDER.indexOf(ev);
      if (idx > 0 && !st[AP_ORDER[idx - 1]]) { XP.info(`${AP[AP_ORDER[idx - 1]].label}를 먼저 골라요.`); return; }
      if (st[ev]) return;
      if (a === g.ok) {
        st[ev] = a;
        if (typeof st.__view === 'number') delete st.__view;
        if (window.Snd) Snd.ding();
        XP.ok(g.okMsg);
      } else {
        XP.err(g.err);
      }
    },
  });

  /* ================= 스테이지 2 · S05 전화 예약 ================= */
  const PHONE_NO = '0200000000';
  const fmtNo = d => { if (d.length <= 2) return d; if (d.length <= 5) return d.slice(0, 2) + '-' + d.slice(2); return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5); };
  const CALL_QS = [
    { q: '네, 하늘빛이비인후과입니다. 성함이 어떻게 되세요?', opts: ['김민준입니다', '아무 이름이나요'], wrong: '내 이름을 말해요.' },
    { q: '생년월일을 말씀해 주세요.', opts: ['2008년 5월 12일이에요', '주민등록번호 전체요'], wrong: '생년월일만 말하면 돼요. 주민번호 뒷자리는 말하지 않아도 돼요.' },
    { q: '어디가 불편하셔서 오셨어요?', opts: ['목이 아프고 열이 나요', '그냥 왔어요'], wrong: '어디가 어떻게 아픈지 말해요.' },
    { q: '언제가 편하세요?', opts: ['오늘 오후 3시요', '아무 때나 괜찮아요'], wrong: '원하는 날짜와 시간을 말해요.' },
  ];
  const MEMO = {
    time: { label: '시간', opts: ['오후 3시', '오전 9시', '오후 7시'], ok: '오후 3시' },
    sym:  { label: '증상', opts: ['목이 아프고 열이 나요', '배가 아파요', '그냥 왔어요'], ok: '목이 아프고 열이 나요' },
    prep: { label: '준비물', opts: ['신분증', '물병', '없어도 돼요'], ok: '신분증' },
    no:   { label: '예약번호', opts: ['12-30-15', 'A-1027', '모르겠어요'], ok: '12-30-15' },
  };
  const MEMO_ORDER = ['time', 'sym', 'prep', 'no'];

  XP.reg('S05', {
    icon: '📞', title: '전화 예약 — 다이얼 → 말하기 → 메모', hint: '번호 누르기 → 직원 질문에 답하기 → 메모지에 적기',
    note: '📞 전화기와 메모지를 직접 눌러요', lockHint: '1단계 정답을 고르면 전화기가 열려요',
    init() { return { phase: 'dial', dial: '', q: 0, log: [], memo: {}, blank: null }; },
    check(st) {
      const m = MEMO_ORDER.filter(k => st.memo[k]).length;
      return [
        { t: '☎ 02-000-0000 누르고 통화하기', done: st.phase !== 'dial' },
        { t: `접수 직원 질문에 알맞게 말하기 (${Math.min(st.q, 4)}/4)`, done: st.q >= 4 },
        { t: `전화 예약 메모 4칸 적기 (${m}/4)`, done: m === 4 },
      ];
    },
    html(st) {
      if (st.phase === 'dial') {
        const shown = st.dial ? fmtNo(st.dial) : '<span class="ph">번호를 눌러요</span>';
        return `<div class="xp-phone call-ph">
          <div class="cl-note">☎ 하늘빛이비인후과 <b>02-000-0000</b></div>
          <div class="cl-num">${shown}</div>
          ${XPU.padHtml('pad')}
          <div class="cl-actions">
            <button class="cl-bk" data-hit="back" onclick="XP.hit('back')" aria-label="지우기">⌫</button>
            <button class="cl-call" data-hit="call" onclick="XP.hit('call')">📞 통화</button>
          </div>
        </div>`;
      }
      if (st.phase === 'connecting') {
        return `<div class="xp-phone call-ph dark">
          <div class="cl-conn"><div class="cl-ring">📞</div><b>연결 중…</b><small>하늘빛이비인후과 · 02-000-0000</small></div>
        </div>`;
      }
      if (st.phase === 'talk') {
        const q = st.q;
        const logHtml = st.log.map(m => `<div class="cl-bub ${m.who}">${esc(m.t)}</div>`).join('');
        const cur = q < 4
          ? `<div class="cl-bub clerk">${esc(CALL_QS[q].q)}</div>`
          : `<div class="cl-bub clerk">네, 오늘(12월 30일) 오후 3시, 이비인후과 김하늘 원장으로 예약해 드렸어요. 예약번호는 12-30-15입니다.</div>`;
        const foot = q < 4
          ? `<div class="cl-opts">${CALL_QS[q].opts.map((t, i) => `<button class="cl-opt" data-hit="ans:${i}" onclick="XP.hit('ans','${i}')">${esc(t)}</button>`).join('')}</div>`
          : `<button class="xbig cl-tomemo" data-hit="toMemo" onclick="XP.hit('toMemo')">📝 전화 예약 메모 적기 →</button>`;
        return `<div class="xp-phone call-ph">
          <div class="cl-top"><img src="img/p-desk.jpg" alt="접수 직원"><div><b>하늘빛이비인후과</b><small>통화 중 · 접수 직원</small></div></div>
          <div class="cl-log">${logHtml}${cur}</div>
          ${foot}
        </div>`;
      }
      /* memo */
      const row = (k, label, val) => {
        const filled = !!st.memo[k];
        return `<button class="memo-row ${filled ? 'filled' : 'blank'} ${st.blank === k ? 'open' : ''}" data-hit="blank:${k}" onclick="XP.hit('blank','${k}')">
          <span>${label}</span>${filled ? `<b class="hand">${esc(st.memo[k])}</b>` : `<em>눌러서 적기 ✏️</em>`}</button>`;
      };
      let chooser = '';
      if (st.blank) {
        const m = MEMO[st.blank];
        chooser = `<div class="memo-chips">
          <b>✏️ ${m.label} — 알맞은 것을 눌러 적어요</b>
          <div>${m.opts.map(o => `<button class="xchip" data-hit="ink:${o}" onclick="XP.hit('ink','${esc(o)}')">${esc(o)}</button>`).join('')}</div>
        </div>`;
      }
      const orderIdx = MEMO_ORDER.indexOf(st.blank);
      return `<div class="memo-paper">
        <div class="memo-h">전화 예약 메모</div>
        <div class="memo-sub">☎ 02-000-0000 · 하늘빛이비인후과의원</div>
        <div class="memo-row"><span>병원</span><b>하늘빛이비인후과의원</b></div>
        <div class="memo-row"><span>날짜</span><b>12월 30일 (수)</b></div>
        <div class="memo-row"><span>과·의사</span><b>이비인후과 김하늘 원장</b></div>
        ${row('time', '시간')}
        ${row('sym', '증상')}
        ${row('prep', '준비물')}
        ${row('no', '예약번호')}
      </div>
      ${chooser || `<div class="memo-tip">${orderIdx < 0 ? '빈칸을 눌러 접수 직원이 알려 준 내용을 적어요' : '위에서 알맞은 것을 눌러요'}</div>`}`;
    },
    on(st, ev, a) {
      if (ev === 'pad') {
        if (st.phase !== 'dial') return;
        if (st.dial.length >= 10) { XP.info('번호는 10자리예요. ⌫로 지울 수 있어요.'); return; }
        st.dial += a;
        if (window.Snd) Snd.dtmf(a);
        return;
      }
      if (ev === 'back') { if (st.dial) { st.dial = st.dial.slice(0, -1); if (window.Snd) Snd.key(); } return; }
      if (ev === 'call') {
        if (st.dial !== PHONE_NO) { XP.err('번호가 달라요. 하늘빛이비인후과는 02-000-0000이에요.'); return; }
        st.phase = 'connecting';
        if (window.Snd) Snd.ring();
        XP.ok('통화를 거는 중…');
        XP.later(() => {
          if (st.phase !== 'connecting') return;
          st.phase = 'talk';
          XP.refresh();
          XP.info('연결됐어요! 접수 직원의 질문에 알맞게 대답해요.');
        }, 1300);
        return;
      }
      if (ev === 'ans') {
        if (st.phase !== 'talk' || st.q >= 4) return;
        const qs = CALL_QS[st.q];
        const i = +a;
        if (i === 0) {
          st.log.push({ who: 'me', t: qs.opts[0] });
          st.q++;
          if (window.Snd) Snd.ding();
          if (st.q >= 4) XP.ok('전화 예약이 끝났어요! 이제 메모지에 적어요.');
          else XP.ok('좋아요!');
        } else {
          XP.err(qs.wrong);
        }
        return;
      }
      if (ev === 'toMemo') {
        if (st.q < 4) return;
        st.phase = 'memo';
        if (window.Snd) Snd.whoosh();
        XP.info('메모지의 빈칸을 눌러 직접 적어요.');
        return;
      }
      if (ev === 'blank') {
        if (st.memo[a]) { st.blank = a; return; }
        st.blank = (st.blank === a) ? null : a;
        if (window.Snd) Snd.key();
        return;
      }
      if (ev === 'ink') {
        const k = st.blank; if (!k) return;
        const m = MEMO[k];
        if (a === m.ok) {
          st.memo[k] = a; st.blank = null;
          if (window.Snd) Snd.pen();
          const n = MEMO_ORDER.filter(x => st.memo[x]).length;
          if (n === MEMO_ORDER.length) XP.finish('전화 예약 메모까지 완성! 병원 갈 때 이 메모를 보여 주세요.');
          else XP.ok(`${m.label}을(를) 메모에 적었어요!`);
        } else {
          XP.err(`다시 생각해 봐요. ${m.label}은 접수 직원이 알려 준 내용이에요.`);
        }
      }
    },
  });

  /* ================= 스테이지 2 · S06 예약 확정 문자 체크 ================= */
  const SMS = [
    { k: 'dt',   t: '12월 30일(수) 오후 2:10', ok: true,  msg: '날짜와 시간을 확인했어요! 10분 전까지 도착해요.' },
    { k: 'dept', t: '이비인후과 김하늘 원장',   ok: true,  msg: '병원·진료과·선생님을 확인했어요!' },
    { k: 'no',   t: 'A-1027',                   ok: true,  msg: '예약번호 A-1027을 확인했어요!' },
    { k: 'id',   t: '신분증(모바일 건강보험증 QR 가능)', ok: true, msg: '준비물 — 신분증을 챙겨야 해요!' },
    { k: 'ten',  t: '10분 전까지 접수',         ok: true,  msg: '10분 전까지 접수! 꼭 지켜요.' },
  ];
  XP.reg('S06', {
    icon: '📩', title: '예약 확정 문자 확인하기', hint: '문자에서 꼭 확인할 것 5개를 직접 눌러 체크해요',
    note: '📩 문자 메시지를 직접 눌러 확인해요', lockHint: '1단계 정답을 고르면 문자가 열려요',
    init() { return { checked: {}, n: 0 }; },
    check(st) { return [{ t: `예약 문자에서 확인할 것 5개 누르기 (${st.n}/5)`, done: st.n >= 5 }]; },
    choose(st, k) {
      if (st.checked[k]) return;
      st.checked[k] = true; st.n++;
      if (window.Snd) Snd.ding();
      if (st.n >= SMS.length) XP.finish('예약 확정 문자에서 확인할 것을 모두 찾았어요! 못 가면 미리 취소·변경해요.');
      else XP.ok(SMS.find(x => x.k === k).msg);
    },
    html(st) {
      const b = k => {
        const on = !!st.checked[k];
        return `<button class="sms-hit ${on ? 'on' : ''}" data-hit="sms:${k}" onclick="XP.hit('sms','${k}')"><i>${on ? '✓' : ''}</i>${esc((SMS.find(x => x.k === k) || {}).t || '')}</button>`;
      };
      return `<div class="xp-phone sms-ph">
        <div class="sms-head"><span class="sms-av">🏥</span><div><b>하늘빛이비인후과의원</b><small>문자 메시지 · <button class="sms-clock" data-hit="xclock" onclick="XP.hit('xclock')">오전 9:12</button></small></div></div>
        <div class="sms-bub">
          <p><b class="sms-t">[예약 확정]</b> 김민준님,</p>
          <p>${b('dt')}</p>
          <p>${b('dept')} 예약이 확정되었습니다.</p>
          <p>예약번호 ${b('no')}</p>
          <p>· 내원 시 ${b('id')}을 꼭 지참해 주세요.</p>
          <p>· ${b('ten')}해 주세요.</p>
          <p class="sms-dim">· 변경·취소: 02-000-0000</p>
        </div>
        <div class="sms-foot"><button data-hit="xfoot" onclick="XP.hit('xfoot')">학습용 예시 문자 · 실제 예약 문자가 아닙니다</button></div>
      </div>`;
    },
    on(st, ev, a) {
      if (ev === 'sms') { this.choose(st, a); return; }
      if (ev === 'xclock' || ev === 'xfoot') {
        XP.err('그건 확인할 내용이 아니에요. 날짜·시간·진료과·예약번호·준비물·도착 시간을 확인해요.');
      }
    },
  });

})();
