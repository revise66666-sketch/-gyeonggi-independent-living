/* ============================================================
   XP-D — 신규 체험: 불안 사다리(ladder · S03B) · 4-2-6 호흡(breath · S10B)
   · S03B 주사 불안 사다리: 1→5 카드 배치 → 단계별 불안 온도(0~4) → 한 칸씩 도전
     마지막 5단계 전 “천천히 해 주세요” 말하기 + 🛑 멈춤·도와주세요 카드 상시
   · S10B: [NCAEP ABI·VS] 먼저-그다음 보드(대기 10분 → 진료실) + 예고 타이머(10분→5분→1분→차례!)
     위에 얹고, 아래에 기존 4-2-6 호흡 타이머(준비됐을 때만 누르는 선택 버튼 · 3회 · 멈춤 카드 상시)
   ============================================================ */
'use strict';

(function () {

  /* ---------- 공용: 멈춤 패널 / 음성 ---------- */
  function stopHtml(st) {
    const stop = `<div class="xp-sticky"><button class="xp-stopbtn" onclick="XP.hit('stop')" aria-label="멈춤·도와주세요">🛑 멈춤·도와주세요</button></div>`;
    const panel = st.stopped ? `<div class="xp-stop-panel" role="alertdialog" aria-label="멈춤">
        <b>🛑 오늘은 여기까지 해도 괜찮아요</b>
        <p>선생님과 함께 잠시 쉬어요. 언제든 멈출 수 있어요.</p>
        <div class="xp-stop-acts">
          <button class="xbig" onclick="XP.hit('stopContinue')">계속 해 볼게요</button>
          <button class="xbig warn" onclick="XP.hit('stopFinish')">여기서 마무리하기</button>
        </div>
      </div>` : '';
    return stop + panel;
  }
  function speak(text) {
    try {
      if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
        const u = new SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'ko-KR'; u.rate = 0.9; u.pitch = 1.02;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignore */ }
  }

  /* ============================================================
     S03B · 주사 불안 사다리 (ladder)
     ============================================================ */
  const LAD_CARDS = [
    { id: 'c1', e: '🎞️', t: '주사 맞는 영상 30초 보기' },
    { id: 'c2', e: '🚪', t: '주사실 문 앞에서 1분 서 있기' },
    { id: 'c3', e: '💬', t: '간호사 선생님께 “주사 아파요?” 여쭤보기' },
    { id: 'c4', e: '🧴', t: '소독 솜 냄새 맡아 보기' },
    { id: 'c5', e: '💉', t: '실제로 주사 맞기' },
  ];
  const LAD_LAST = 'c5'; /* 가장 무서운 것 — 5칸(마지막)에 와야 함 */
  const TMP_LABEL = ['편안해요', '괜찮아요', '조금 긴장', '두근거려요', '매우 무서워요'];
  const TMP_FACE = ['😌', '🙂', '😐', '😟', '😨'];
  const SLOT_HINT = ['1 · 가장 쉬운 것', '2 · 조금 쉬움', '3 · 중간', '4 · 조금 어려움', '5 · 가장 어려운 것'];

  function ladCard(id) { return LAD_CARDS.find(c => c.id === id); }

  window.LAD_SET_TEMP = function (v) {
    const H = XP.H; if (!H || !H.st || H.st.__done) return;
    const st = H.st; if (!st.placed) return;
    v = Math.max(0, Math.min(4, +v || 0));
    st.temp = v;
    const blocked = v >= 4;
    const f = document.getElementById('ladFace'); if (f) f.textContent = TMP_FACE[v];
    const lb = document.getElementById('ladTempLab'); if (lb) lb.textContent = '지금 불안 온도 ' + v + ' · ' + TMP_LABEL[v];
    const sub = document.getElementById('ladTempSub'); if (sub) sub.textContent = blocked ? '온도가 4예요. 여기서 멈추고 선생님과 함께해요.' : '온도가 0~3이면 이 단계에 도전해 봐요.';
    document.querySelectorAll('.lad-ticks span').forEach(t => t.classList.toggle('on', +t.getAttribute('data-n') === v));
    const box = document.getElementById('ladNow'); if (box) box.classList.toggle('blocked', blocked);
    const b = document.getElementById('ladGo'); if (b) b.disabled = blocked || st.lockGo === true;
  };

  XP.reg('S03B', {
    icon: '🪜',
    title: '주사 불안 사다리 1→5',
    hint(st) {
      if (st.__done) return '사다리 연습을 마쳤어요';
      if (!st.placed) return '무서운 정도가 작은 것부터 1→5 사다리에 카드를 놓아요';
      const n = (st.cleared || []).filter(Boolean).length;
      if (n >= 5) return '사다리를 끝까지 올랐어요!';
      return '지금 불안 온도를 말하고, 준비되면 ‘이 단계 도전!’을 눌러요';
    },
    note: '🪜 카드를 눌러 1(쉬움)~5(가장 어려움) 칸에 놓고, 한 칸씩 도전해요. 언제든 멈춤 카드를 눌러도 돼요.',
    lockHint: '1단계 정답을 고르면 열려요',
    lockSub: '무서운 정도가 작은 것부터 1→5로 놓아요',
    init() {
      return {
        slots: [null, null, null, null, null],
        bank: ['c3', 'c5', 'c1', 'c4', 'c2'],
        placed: false, wrongSlot: null,
        step: 0, temp: 2, lockGo: false,
        cleared: [false, false, false, false, false],
        said: false, stopped: false,
      };
    },
    html(st) {
      const head = stopHtml(st);
      if (!st.placed) {
        const rows = [4, 3, 2, 1, 0].map(i => {
          const c = st.slots[i] ? ladCard(st.slots[i]) : null;
          return `<button class="lad-slot ${c ? 'on' : ''} ${st.wrongSlot === i ? 'wrong' : ''}" onclick="XP.hit('uns', ${i})">
            <span class="lad-n">${i + 1}</span>
            <span class="lad-txt">${c ? `<em>${c.e}</em> ${esc(c.t)}` : esc(SLOT_HINT[i])}</span>
            ${c ? '<i class="lad-x">빼기</i>' : ''}
          </button>`;
        }).join('');
        const bank = st.bank.map(id => {
          const c = ladCard(id);
          return `<button class="lad-card" onclick="XP.hit('place', '${id}')"><em>${c.e}</em><span>${esc(c.t)}</span><i>놓기</i></button>`;
        }).join('');
        const empty = st.bank.length === 0;
        return `${head}
          <div class="lad-cap">무서운 정도가 <b>작은 것부터</b> 1→5 사다리 위에 카드를 놓아요. 카드를 누르면 <b>1칸부터</b> 차례로 올라가요.</div>
          <div class="lad-ladder">${rows}</div>
          ${empty ? '' : `<div class="lad-bank-t">상황 카드 ${st.bank.length}개 남음 — 눌러서 사다리에 놓아요</div><div class="lad-bank">${bank}</div>`}
          <button class="xbig" id="ladConfirm" onclick="XP.hit('confirm')" ${empty ? '' : 'disabled'}>${empty ? '✔ 사다리 확인하기' : '카드를 모두 놓으면 확인할 수 있어요'}</button>`;
      }

      const clearedN = st.cleared.filter(Boolean).length;
      const allDone = clearedN >= 5;
      const rows = LAD_CARDS.map((c, i) => {
        const cur = i === st.step && !st.cleared[i] && !allDone;
        return `<div class="lad-row ${st.cleared[i] ? 'done' : ''} ${cur ? 'now' : ''}">
          <span class="lad-n">${i + 1}</span><em>${c.e}</em><span class="lad-rt">${esc(c.t)}</span>${st.cleared[i] ? '<i class="lad-ck">✓</i>' : (cur ? '<i class="lad-cur">지금</i>' : '')}
        </div>`;
      }).reverse().join('');
      if (allDone) {
        return `${head}<div class="lad-cap">🎉 사다리를 끝까지 올랐어요!</div><div class="lad-ladder done">${rows}</div>`;
      }
      const cur = LAD_CARDS[st.step];
      const blocked = st.temp >= 4;
      const needSay = st.step === 4 && !st.said;
      const lockGo = blocked || needSay;
      st.lockGo = lockGo;
      return `${head}
        <div class="lad-ladder">${rows}</div>
        <div class="lad-nowbox ${blocked ? 'blocked' : ''}" id="ladNow">
          <div class="lad-nowtop"><span class="lad-stepno">${st.step + 1}단계 도전</span><b>${cur.e} ${esc(cur.t)}</b></div>
          <div class="lad-temp">
            <div class="lad-tface" id="ladFace">${TMP_FACE[st.temp]}</div>
            <div class="lad-tmeta"><b id="ladTempLab">지금 불안 온도 ${st.temp} · ${TMP_LABEL[st.temp]}</b><small id="ladTempSub">${blocked ? '온도가 4예요. 여기서 멈추고 선생님과 함께해요.' : '온도가 0~3이면 이 단계에 도전해 봐요.'}</small></div>
          </div>
          <input type="range" class="lad-range" id="ladTemp" min="0" max="4" step="1" value="${st.temp}" oninput="LAD_SET_TEMP(this.value)" aria-label="불안 온도">
          <div class="lad-ticks">${TMP_LABEL.map((l, i) => `<span class="${i === st.temp ? 'on' : ''}" data-n="${i}">${i}</span>`).join('')}</div>
          <div class="lad-tlabels">${TMP_LABEL.map(l => `<span>${esc(l)}</span>`).join('')}</div>
        </div>
        ${needSay ? `<div class="lad-say"><div class="lad-saytx">💉 실제로 주사 맞기 전에 간호사 선생님께 이렇게 말해요.<b>“천천히 해 주세요”</b></div>
          <button class="xbig" onclick="XP.hit('saySlow')">🗣️ “천천히 해 주세요” 말하기</button></div>` : ''}
        <button class="xbig" id="ladGo" onclick="XP.hit('go')" ${lockGo ? 'disabled' : ''}>${st.step === 4 ? '💉 이 단계 도전!' : '▶ 이 단계 도전!'}</button>
        <div class="lad-note">온도가 4가 되면 멈춰요. ‘멈춤·도와주세요’를 눌러도 벌점은 없어요.</div>`;
    },
    on(st, ev, a) {
      if (st.__done) return;
      if (ev === 'stop') { st.stopped = true; return; }
      if (ev === 'stopContinue') { st.stopped = false; return; }
      if (ev === 'stopFinish') { st.stopped = false; XP.finish('오늘은 여기까지 해도 괜찮아요. 선생님과 함께 쉬었어요.'); return; }
      if (st.stopped) return;
      if (ev === 'place') {
        if (st.placed) return;
        const id = String(a), idx = st.bank.indexOf(id); if (idx < 0) return;
        const slot = st.slots.indexOf(null); if (slot < 0) return;
        st.bank.splice(idx, 1); st.slots[slot] = id; st.wrongSlot = null;
        if (window.Snd) Snd.pop();
        return;
      }
      if (ev === 'uns') {
        if (st.placed) return;
        const i = +a;
        if (st.slots[i]) { st.bank.push(st.slots[i]); st.slots[i] = null; st.wrongSlot = null; if (window.Snd) Snd.tap(); }
        return;
      }
      if (ev === 'confirm') {
        if (st.placed) return;
        if (st.bank.length || st.slots.indexOf(null) >= 0) { XP.info('상황 카드 5개를 모두 사다리 위에 놓아요.'); return; }
        if (st.slots[4] !== LAD_LAST) {
          st.wrongSlot = 4;
          XP.err('가장 무서운 ‘실제로 주사 맞기’는 마지막 5칸에 와야 해요.');
          return;
        }
        st.wrongSlot = null; st.placed = true; st.step = 0; st.temp = 2; st.lockGo = false;
        XP.ok('사다리를 놓았어요! 이제 1칸부터 불안 온도를 말하고 도전해요.');
        return;
      }
      if (ev === 'saySlow') {
        if (st.said || st.step !== 4) return;
        st.said = true;
        speak('천천히 해 주세요');
        XP.ok('간호사 선생님께 “천천히 해 주세요”라고 말했어요.');
        return;
      }
      if (ev === 'go') {
        if (!st.placed || st.step >= 5) return;
        if (st.temp >= 4) { XP.info('온도가 4예요. 여기서 멈추고 선생님과 함께해요. 멈춤 카드를 눌러도 돼요.'); return; }
        if (st.step === 4 && !st.said) { XP.info('먼저 간호사 선생님께 “천천히 해 주세요”라고 말해요.'); return; }
        st.cleared[st.step] = true;
        if (window.Snd) Snd.ok();
        const next = st.cleared.findIndex(x => !x);
        if (next < 0) {
          XP.finish('사다리 1→5단계를 한 칸씩 모두 해냈어요! 실제로 주사 맞을 때도 “천천히 해 주세요”라고 말해도 돼요.');
          return;
        }
        st.step = next;
        if (st.temp > 3) st.temp = 3;
        XP.ok('한 칸 올라갔어요! 이제 ' + (next + 1) + '단계 불안 온도를 말해 봐요.');
      }
    },
    check(st) {
      const n = (st.cleared || []).filter(Boolean).length;
      return [
        { t: st.wrongSlot === 4 ? '가장 무서운 것은 마지막 5칸에 놓아요' : '무서운 정도대로 1→5 사다리 놓기', done: !!st.placed },
        { t: `단계마다 불안 온도 확인하고 한 칸씩 도전 (${n}/5)`, done: n >= 5 },
        { t: '간호사 선생님께 “천천히 해 주세요” 말하기', done: !!st.said },
      ];
    },
  });

  /* ============================================================
     S10B · 대기 예고 타이머 + 먼저-그다음 보드 (NCAEP ABI·VS) → 4-2-6 호흡 (breath)
     · 먼저-그다음 보드: ‘먼저: 대기 10분 기다리기’ → ‘그다음: 진료실 들어가기’ (2칸 원칙)
     · 예고 타이머: 10:00 → 5:00 → 1:00(색·문구 변화) → 0:00 “차례가 왔어요!” · 소리 없음
     · 빠른 체험용 [▶ 빠르게 보기] · [다음 단계 →] 버튼 포함 (한 번에 건너뛰어도 돼요)
     ============================================================ */
  const BR_SAFE = '지금 나는 안전한 대기실에 있어. 차례가 오면 이름을 불러 줘.';
  const BR_IN = 4, BR_HOLD = 2, BR_OUT = 6, BR_CYCLES = 3;

  const WT_FIRST = { e: '🪑', t: '대기 10분 기다리기' };
  const WT_THEN = { e: '🚪', t: '진료실 들어가기' };
  const WT_STEPS = [
    { clock: '10:00', short: '10분', msg: '10분 남았어요. 아직 여유가 있어요.' },
    { clock: '5:00', short: '5분', msg: '5분 남았어요. 절반쯤 왔어요.' },
    { clock: '1:00', short: '1분', msg: '1분 남았어요! 곧 이름을 불러 줄 거예요.', warn: true },
    { clock: '0:00', short: '차례', msg: '차례가 왔어요! 이제 진료실에 들어가요.', end: true },
  ];
  const WT_LAST = WT_STEPS.length - 1;

  function wtTick(st) {
    if (!(XP.H && XP.H.st === st) || st.__done || !st.wAuto) return;
    if (st.wIdx >= WT_LAST) { st.wAuto = false; return; }
    st.wIdx++;
    if (st.wIdx >= WT_LAST) { st.wIdx = WT_LAST; st.wDone = true; st.wAuto = false; if (window.Snd) Snd.ping(); }
    XP.refresh();
    if (st.wAuto) XP.later(() => wtTick(st), 900);
  }

  function wtBoardHtml(st) {
    const idx = st.wIdx || 0, step = WT_STEPS[idx];
    const first = !!st.ftFirst, done = !!st.wDone, then = !!st.ftThen;
    const dots = WT_STEPS.map((s, i) => `${i ? '<i class="wt-ar2" aria-hidden="true">→</i>' : ''}<span class="wt-dot ${i < idx ? 'past' : (i === idx ? 'now' : '')} ${s.warn ? 'warn' : ''} ${s.end ? 'end' : ''}">${esc(s.short)}</span>`).join('');
    const acts = done
      ? `<div class="wt-endnote">✅ 타이머 끝! 차례가 왔어요. 위의 <b>그다음 · 진료실 들어가기</b>를 눌러요.</div><button class="wt-btn reset wide" onclick="XP.hit('wtReset')">↺ 처음부터 다시 보기</button>`
      : `<div class="wt-acts">
          <button class="wt-btn play ${first ? '' : 'dim'}" id="wtPlayBtn" onclick="XP.hit('wtPlay')">▶ 빠르게 보기</button>
          <button class="wt-btn next ${first ? '' : 'dim'}" id="wtNextBtn" onclick="XP.hit('wtNext')">다음 단계 →</button>
          ${first && idx > 0 ? `<button class="wt-btn reset" onclick="XP.hit('wtReset')" aria-label="처음부터">↺</button>` : ''}
        </div>`;
    return `<div class="wt-card ${then ? 'all-done' : ''}" id="wtCard">
        <div class="wt-cap"><span class="wt-tag">먼저 → 그다음</span><span>기다린 다음에 진료실에 들어가요</span></div>
        <div class="wt-ft">
          <button class="wt-fc first ${first ? 'on done' : 'next'}" id="wtFirstCard" onclick="XP.hit('ftFirst')" ${first ? 'disabled' : ''}>
            <small>먼저</small><span class="wt-ic">${WT_FIRST.e}</span><b>${esc(WT_FIRST.t)}</b><i>${first ? '✓ 시작했어요' : '눌러서 시작'}</i>
          </button>
          <span class="wt-ar" aria-hidden="true">→</span>
          <button class="wt-fc then ${then ? 'on done' : (done ? 'next' : 'wait')}" id="wtThenCard" onclick="XP.hit('ftThen')" ${(!done || then) ? 'disabled' : ''}>
            <small>그다음</small><span class="wt-ic">${WT_THEN.e}</span><b>${esc(WT_THEN.t)}</b><i>${then ? '✓ 들어갔어요' : (done ? '지금 눌러요!' : '타이머 끝나면')}</i>
          </button>
        </div>
        <div class="wt-timer ${first ? '' : 'idle'} ${step.warn ? 'warn' : ''} ${step.end ? 'end' : ''}">
          <div class="wt-clock" id="wtClock"><b>${step.clock}</b><span>${first ? (step.end ? '끝! 다음은 진료실이에요' : '남은 기다리기 시간') : '기다리기 전'}</span></div>
          <div class="wt-msg" id="wtMsg">${esc(first ? step.msg : '‘먼저’를 누르면 기다리기 타이머가 시작돼요.')}</div>
          <div class="wt-dots">${dots}</div>
          ${acts}
        </div>
      </div>`;
  }

  function brNext(st) {
    const alive = () => XP.H && XP.H.st === st && !st.__done && !st.stopped;
    if (st.phase === 'inhale') {
      XP.later(() => { if (alive() && st.phase === 'inhale') { st.phase = 'hold'; XP.refresh(); brNext(st); } }, BR_IN * 1000);
    } else if (st.phase === 'hold') {
      XP.later(() => { if (alive() && st.phase === 'hold') { st.phase = 'exhale'; XP.refresh(); brNext(st); } }, BR_HOLD * 1000);
    } else if (st.phase === 'exhale') {
      XP.later(() => {
        if (!alive() || st.phase !== 'exhale') return;
        st.cycle = (st.cycle || 0) + 1;
        if (st.cycle >= BR_CYCLES) { st.phase = 'done'; st.running = false; if (window.Snd) Snd.ping(); XP.refresh(); return; }
        st.phase = 'inhale'; XP.refresh(); brNext(st);
      }, BR_OUT * 1000);
    }
  }

  XP.reg('S10B', {
    icon: '⏳',
    title: '대기 예고 타이머 → 4-2-6 호흡',
    hint(st) {
      if (st.__done) return '호흡과 안전 문장을 마쳤어요';
      if (!st.ftFirst) return '먼저-그다음 보드에서 ‘먼저 · 대기 10분 기다리기’를 눌러요';
      if (!st.wDone) return '예고 타이머 — [다음 단계 →]나 [▶ 빠르게 보기]로 10분 → 5분 → 1분 → 차례를 봐요';
      if (!st.ftThen) return '차례가 왔어요! ‘그다음 · 진료실 들어가기’를 눌러요';
      if (!st.started) return '이제 호흡이에요. 준비됐을 때만 ‘호흡 시작’을 눌러도 괜찮아요';
      if (st.phase === 'done') return '이제 “지금 나는 안전한 대기실에 있어” 문장을 말해 봐요';
      return '4초 들이쉬고 · 2초 멈추고 · 6초 천천히 내쉬어요 (3번)';
    },
    note: '⏳ 먼저: 대기 10분 기다리기 → 그다음: 진료실 들어가기. 예고 타이머(10분 → 5분 → 1분 → 차례!)를 본 뒤 4-2-6 호흡도 해요. 불편하면 언제든 멈춤을 눌러요.',
    lockHint: '1단계 정답을 고르면 열려요',
    lockSub: '먼저-그다음 보드 + 예고 타이머 → 4-2-6 호흡 ×3',
    init() {
      return {
        started: false, running: false, cycle: 0, phase: 'idle', said: false, stopped: false,
        ftFirst: false, ftThen: false, wIdx: 0, wDone: false, wAuto: false, toBreath: false,
      };
    },
    html(st) {
      const head = stopHtml(st);
      let body = '';
      if (!st.started && st.phase === 'idle') {
        body = `<div class="br-start">
            <div class="br-idleface">🪑</div>
            <b>대기실 의자에 앉아 있어요</b>
            <p>호흡은 <b>준비됐을 때만</b> 누르는 선택 버튼이에요. 지금 누르지 않아도 괜찮아요.</p>
            <button class="xbig" id="brStartBtn" onclick="XP.hit('start')">🌬️ 준비됐어요, 호흡 시작</button>
          </div>`;
      } else if (st.phase === 'paused') {
        body = `<div class="br-stage"><div class="br-cyc">잠시 멈췄어요</div><div class="br-paused">🛑</div><div class="br-phase">호흡을 잠깐 멈췄어요. 괜찮아요.</div></div>`;
      } else if (st.phase === 'done') {
        body = `<div class="br-done">
            <div class="br-donehead">✓ 4-2-6 호흡 3번 완료!</div>
            <div class="br-safecard"><span>💬</span><p>“${esc(BR_SAFE)}”</p></div>
            <button class="xbig" id="brSayBtn" onclick="XP.hit('say')">${st.said ? '✓ 말했어요!' : '🗣️ 이 문장 말해 보기'}</button>
          </div>`;
      } else {
        const ph = st.phase;
        const txt = ph === 'inhale' ? '코로 숨을 들이쉬어요' : ph === 'hold' ? '잠시 멈춰요' : '입으로 천천히 내쉬어요';
        const sec = ph === 'inhale' ? BR_IN : ph === 'hold' ? BR_HOLD : BR_OUT;
        const cls = ph === 'inhale' ? 'ph-in' : ph === 'hold' ? 'ph-hold' : 'ph-out';
        const face = ph === 'inhale' ? '😮‍💨' : ph === 'hold' ? '😐' : '😌';
        body = `<div class="br-stage">
            <div class="br-cyc">호흡 ${Math.min(BR_CYCLES, (st.cycle || 0) + 1)} / ${BR_CYCLES}</div>
            <div class="br-ringwrap"><div class="br-ring ${cls}"></div><div class="br-face">${face}</div></div>
            <div class="br-phase ${cls}">${txt} <b>${sec}초</b></div>
            <div class="br-dots">${[0, 1, 2].map(i => `<i class="${i < (st.cycle || 0) ? 'done' : (i === (st.cycle || 0) ? 'now' : '')}"></i>`).join('')}</div>
          </div>`;
      }
      const wait = wtBoardHtml(st);
      const sep = st.ftThen
        ? `<button class="xbig wt-tobr ${st.toBreath ? 'on' : ''}" id="wtToBreath" onclick="XP.hit('toBreath')">🌬️ 이제 호흡으로 몸을 가라앉혀요</button><div class="wt-sep"><span>🌬️ 4-2-6 호흡은 준비됐을 때만 눌러도 돼요</span></div>`
        : `<div class="wt-sep"><span>🌬️ 아래 4-2-6 호흡은 언제든 할 수 있어요</span></div>`;
      return `${head}${wait}${sep}<div class="br-zone ${st.toBreath ? 'on' : ''}" id="brZone">${body}<div class="br-note">4초 들이쉬고 · 2초 멈추고 · 6초 천천히 내쉬어요. 생각이 꼬리를 물면 ‘호흡 → 지금 사실 확인’ 순서로 해요.</div></div>`;
    },
    on(st, ev, a) {
      if (st.__done) return;
      if (ev === 'stop') {
        st.stopped = true;
        if (st.running && st.phase !== 'done' && st.phase !== 'idle') { XP.clearTimers(); st.phase = 'paused'; }
        return;
      }
      if (ev === 'stopContinue') {
        st.stopped = false;
        if (st.phase === 'paused') { st.phase = 'inhale'; brNext(st); }
        return;
      }
      if (ev === 'stopFinish') {
        st.stopped = false; XP.clearTimers();
        XP.finish('오늘은 여기까지 해도 괜찮아요. 선생님과 함께 쉬었어요.');
        return;
      }
      if (st.stopped) return;
      /* ---- NCAEP ABI·VS: 먼저-그다음 보드 + 예고 타이머 ---- */
      if (ev === 'ftFirst') {
        if (st.ftFirst) return;
        st.ftFirst = true;
        if (window.Snd) Snd.pop();
        XP.info('먼저: 대기 10분 기다리기 — 시작! 예고 타이머를 함께 봐요.');
        return;
      }
      if (ev === 'ftThen') {
        if (st.ftThen) return;
        if (!st.wDone) { XP.info('아직 차례가 아니에요. 타이머가 끝나면 진료실에 들어가요.'); return; }
        st.ftThen = true;
        XP.ok('차례가 왔어요! 진료실에 들어가요.');
        return;
      }
      if (ev === 'wtPlay') {
        if (!st.ftFirst) { XP.info('먼저 ‘대기 10분 기다리기’를 눌러요.'); return; }
        if (st.wDone || st.wAuto) return;
        st.wAuto = true;
        if (window.Snd) Snd.tap();
        XP.later(() => wtTick(st), 450);
        return;
      }
      if (ev === 'wtNext') {
        if (!st.ftFirst) { XP.info('먼저 ‘대기 10분 기다리기’를 눌러요.'); return; }
        if (st.wDone) return;
        st.wAuto = false;
        st.wIdx = Math.min(WT_LAST, (st.wIdx || 0) + 1);
        if (st.wIdx >= WT_LAST) { st.wIdx = WT_LAST; st.wDone = true; if (window.Snd) Snd.ping(); XP.ok('타이머 끝! 차례가 왔어요. 이제 진료실에 들어가요.'); }
        else XP.info(WT_STEPS[st.wIdx].msg);
        return;
      }
      if (ev === 'wtReset') {
        st.wAuto = false; st.wIdx = 0; st.wDone = false; st.ftThen = false; st.toBreath = false;
        if (window.Snd) Snd.tap();
        return;
      }
      if (ev === 'toBreath') {
        st.toBreath = true;
        setTimeout(() => { const el = document.getElementById('brZone'); if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* ignore */ } } }, 90);
        XP.info('호흡으로 가요. 준비됐을 때만 눌러도 돼요.');
        return;
      }
      if (ev === 'start') {
        if (st.running || st.started) return;
        st.started = true; st.running = true; st.cycle = 0; st.phase = 'inhale';
        if (window.Snd) Snd.ok();
        brNext(st);
        return;
      }
      if (ev === 'say') {
        if (st.phase !== 'done' || st.said) return;
        st.said = true;
        speak(BR_SAFE);
        XP.finish('4-2-6 호흡 3번과 안전 문장을 마쳤어요! 생각이 꼬리를 물면 호흡 → 지금 사실 확인 순서로 해요.');
      }
    },
    check(st) {
      return [
        { t: '먼저-그다음: 기다리기 → 진료실 들어가기', done: !!st.ftFirst && !!st.ftThen },
        { t: '대기 예고 타이머 보기 (10분 → 5분 → 1분 → 차례!)', done: !!st.wDone },
        { t: '준비됐을 때 ‘호흡 시작’ 누르기', done: !!st.started },
        { t: `4-2-6 호흡 3번 하기 (${Math.min(BR_CYCLES, st.cycle || 0)}/3)`, done: st.phase === 'done' },
        { t: '“지금 나는 안전한 대기실에 있어” 문장 말하기', done: !!st.said },
      ];
    },
  });

})();
