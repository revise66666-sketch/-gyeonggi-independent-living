/* ============================================================
   9차시 · 신규 체험형 (정서·행동·사회성 탑재)
   · S404 clue  : 표정·말투·상황 단서(사실) 찾기 → 단정하지 않고 물어보기
   · S405 think : 몸의 신호 알아차리기 → 4-2-6 호흡 1번 →
                  사실/추측 생각 카드(유형 → 반박 질문 → 새 생각 → 마음 온도 4→2) → 말로 확인하기
   · 호흡은 “준비됐을 때만 누르는 선택 버튼” + “선생님과 함께” + “잠깐 멈추기” 상시
   ============================================================ */
'use strict';

const EXT = {
  timers: [], _pi: null, _br: null,

  reset() {
    this.timers.forEach(t => clearTimeout(t)); this.timers = [];
    if (this._pi) { clearInterval(this._pi); this._pi = null; }
    this._br = null;
  },
  later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; },

  /* ---------------- state ---------------- */
  init(s, c) {
    if (c.kind === 'clue') return { fact: { picked: [], wrong: null, done: false }, ask: { wrong: null, sent: false } };
    if (c.kind === 'think') return {
      body: { picked: [], wrong: null, done: false },
      card: { bType: null, bWrong: null, dPick: null, ePick: null, eWrong: null, eDone: false },
      say: { wrong: null, sent: false },
    };
    return {};
  },

  body(s, ex, c, k) {
    if (c.kind === 'clue') {
      if (k === 'x-fact') return this.factHtml(s, ex, c);
      if (k === 'x-ask') return this.askHtml(s, ex, c);
    }
    if (c.kind === 'think') {
      if (k === 'x-body') return this.bodyHtml(s, ex, c);
      if (k === 'x-card') return this.cardHtml(s, ex, c);
      if (k === 'x-say') return this.sayHtml(s, ex, c);
    }
    return '';
  },

  /* ---------------- shared: 마음 온도 (0~4 다섯 칸 + 숫자) ---------------- */
  moodHtml(m, after, id) {
    const lv = after ? m.after : m.before;
    const cells = [0, 1, 2, 3, 4].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('');
    return `<div class="xt-mood" id="${id || 'xtMood'}">
      <span class="xtm-l">🌡️ ${esc(m.label)}</span>
      <span class="xtm-d">${cells}</span>
      <b class="xtm-v">${after ? `${m.before} → ${m.after}` : `${m.before}`}</b>
    </div>`;
  },

  /* ================= S404 · 표정·말투 단서 읽기 (clue) ================= */
  factHtml(s, ex, c) {
    const a = ex.act.fact;
    const need = c.facts.filter(f => f.ok).length;
    return `<div class="xt-step xt-clue">
      <div class="xt-lead">${c.leadFact}</div>
      ${this.moodHtml(c.mood, a.done, 'clMood')}
      <div class="xt-chips facts">
        ${c.facts.map((f, i) => {
          const sel = a.picked.indexOf(i) >= 0;
          return `<button class="xt-chip ${sel ? 'on' : ''} ${a.wrong === i ? 'shake bad' : ''}" id="xtFact${i}" onclick="EXT.factPick(${i})">
            <span class="xtc-em">${f.em}</span><span class="xtc-tx">${esc(f.t)}</span>${sel ? '<i class="xtc-tag">✓ 사실</i>' : '<i class="xtc-tag ghost">눈으로 본 것?</i>'}</button>`;
        }).join('')}
      </div>
      ${a.done
        ? `<div class="xt-note ok">✓ ${esc(c.factDone)}</div>`
        : `<div class="xt-count">눈으로 본 사실 <b>${a.picked.length}/${need}</b> · 추측은 누르지 않아요</div>`}
    </div>`;
  },
  factPick(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.fact) return;
    const c = EXP.cfg(s.id), a = ex.act.fact; if (a.done) return;
    const f = c.facts[i]; if (!f) return;
    const at = a.picked.indexOf(i);
    if (at >= 0) { a.picked.splice(at, 1); a.wrong = null; Snd.tap(); EXP.paintBody(); return; }
    if (!f.ok) {
      a.wrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '그건 눈으로 본 사실이 아니라 추측이에요.', sub: f.why || '' });
      EXP.paintBody(); return;
    }
    a.picked.push(i); a.wrong = null; Snd.pop();
    const need = c.facts.filter(x => x.ok).length;
    if (a.picked.length === need) {
      a.done = true; Snd.ok(); Snd.ping();
      SIT.setFace('🤔', '단서를 찾음', '“아, 다른 이유가 있을 수도 있겠다.”', 'calm');
      SIT.setFb({ kind: 'ok', text: c.factDone, sub: '이제 단정하지 않고 물어보는 말을 골라요.' });
      EXP.paintBody();
      EXP.completeStep(0, 1500);
    } else {
      SIT.setFb({ kind: 'hint', text: `눈으로 본 사실을 찾았어요. (${a.picked.length}/${need})`, sub: '표정·말투·상황을 하나씩 살펴봐요.' });
      EXP.paintBody();
    }
  },
  askHtml(s, ex, c) {
    const a = ex.act.ask, q = c.ask;
    return `<div class="xt-step xt-ask">
      <div class="xt-lead">${esc(q.lead)}</div>
      <div class="xt-opts">
        ${q.opts.map((o, i) => `<button class="xt-opt ${a.wrong === i ? 'wrong' : ''}" id="xtAsk${i}" onclick="EXT.askPick(${i})">
          <span class="xto-n">${['①', '②', '③'][i]}</span><span class="xto-t">${esc(o.t)}</span></button>`).join('')}
      </div>
      ${a.wrong != null ? `<div class="xt-note bad">${esc(q.opts[a.wrong].fb || '')}</div>` : ''}
      ${a.sent ? this.sentHtml(s, q) : ''}
    </div>`;
  },
  sentHtml(s, q) {
    const ok = q.opts.find(o => o.ok) || q.opts[0];
    return `<div class="ss-wrap"><div class="ss-me"><span class="ss-lbl">나</span><div class="ss-bub">${esc(ok.t)}</div></div>
      <div class="ss-them"><span class="ss-av"><img src="img/p-${portraitKey(s.flip.b.who)}.jpg" alt=""><span class="ss-em">${q.face || '😊'}</span></span><div class="ss-bub">${esc(q.reply)}</div></div></div>`;
  },
  askPick(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.ask) return;
    const c = EXP.cfg(s.id), a = ex.act.ask; if (a.sent) return;
    const q = c.ask, o = q.opts[i]; if (!o) return;
    if (!o.ok) {
      a.wrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '그 말은 상대를 더 멀어지게 해요.', sub: o.fb || '' });
      EXP.paintBody(); return;
    }
    a.sent = true; a.wrong = null; Snd.ping();
    SIT.setFace(q.face || '😊', q.label || '마음이 풀림', q.line || ('“' + q.reply + '”'), 'good');
    SIT.setFb({ kind: 'ok', text: '✓ ' + q.reply, sub: '단정하지 않고 물어보니 오해가 풀렸어요.' });
    EXP.paintBody();
    EXP.completeStep(1, 1500);
  },

  /* ================= S405 · 사실/추측 생각 카드 + 분노 쿨다운 (think) ================= */
  bodyHtml(s, ex, c) {
    const a = ex.act.body, b = c.body;
    const need = b.chips.filter(x => x.ok).length;
    return `<div class="xt-step xt-body">
      <div class="xt-lead">${esc(b.lead)}</div>
      <div class="xt-chips signals">
        ${b.chips.map((f, i) => {
          const sel = a.picked.indexOf(i) >= 0;
          return `<button class="xt-chip ${sel ? 'on' : ''} ${a.wrong === i ? 'shake bad' : ''}" id="xtBody${i}" onclick="EXT.bodyPick(${i})">
            <span class="xtc-em">${f.em}</span><span class="xtc-tx">${esc(f.t)}</span>${sel ? '<i class="xtc-tag">✓ 몸의 신호</i>' : ''}</button>`;
        }).join('')}
      </div>
      ${!a.done
        ? `<div class="xt-count">몸의 신호 <b>${a.picked.length}/${need}</b></div>`
        : `<div class="xt-note ok">✓ ${esc(b.done)}</div>${this.breathHtml(b.breath, !!ex.breathDone)}`}
    </div>`;
  },
  bodyPick(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.body) return;
    const c = EXP.cfg(s.id), a = ex.act.body; if (a.done) return;
    const f = c.body.chips[i]; if (!f) return;
    const at = a.picked.indexOf(i);
    if (at >= 0) { a.picked.splice(at, 1); a.wrong = null; Snd.tap(); EXP.paintBody(); return; }
    if (!f.ok) {
      a.wrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '그건 화가 올라올 때 몸의 신호가 아니에요.', sub: f.why || '' });
      EXP.paintBody(); return;
    }
    a.picked.push(i); a.wrong = null; Snd.pop();
    const need = c.body.chips.filter(x => x.ok).length;
    if (a.picked.length === need) {
      a.done = true; Snd.ok();
      SIT.setFace('😮‍💨', '숨을 고르는 중', '“잠깐, 먼저 숨을 고르자.”', 'calm');
      SIT.setFb({ kind: 'ok', text: '몸의 신호를 알아차렸어요! 이제 천천히 숨을 고르며 멈춰요.', sub: '준비됐을 때 “호흡 시작”을 눌러요.' });
      EXP.paintBody();
    } else {
      SIT.setFb({ kind: 'hint', text: `몸의 신호를 찾았어요. (${a.picked.length}/${need})`, sub: '주먹·숨·얼굴을 살펴봐요.' });
      EXP.paintBody();
    }
  },

  /* ---------- 4-2-6 호흡 (선택 버튼 · 멈춤 카드 상시) ---------- */
  breathHtml(cfg, done) {
    return `<div class="br-box ${done ? 'done' : ''}" id="brBox">
      <div class="br-stage"><div class="br-circle ${done ? 'done' : ''}" id="brCircle"><span class="br-txt" id="brTxt">${done ? '✓' : '준비'}</span></div></div>
      <div class="br-info" id="brInfo">${done ? '✓ 호흡을 마쳤어요' : `${cfg.inhale}초 들이쉬고 · ${cfg.hold}초 멈추고 · ${cfg.exhale}초 천천히 내쉬기 × ${cfg.cycles}번`}</div>
      ${done ? '' : `<div class="br-acts">
        <button class="br-go" id="brGo" onclick="EXT.breathStart()">▶ 호흡 시작</button>
        <button class="br-with" id="brWith" onclick="EXT.breathWith()">🧑‍🏫 선생님과 함께</button>
        <button class="br-stop" id="brStop" onclick="EXT.stopCard()">🛑 잠깐 멈추기</button>
      </div>`}
    </div>`;
  },
  breathCfg() {
    const c = EXP.cfg(SIT.sit.id);
    if (c.kind === 'think') return c.body.breath;
    return null;
  },
  breathStart() {
    const ex = SIT.A && SIT.A.ex; if (!ex || this._br || ex.breathDone) return;
    const cfg = this.breathCfg(); if (!cfg) return;
    Snd.click();
    this._br = { cycle: 0 };
    this.runCycles(cfg);
  },
  runCycles(cfg) {
    if (!this._br) return;
    const cur = this._br.cycle + 1, total = cfg.cycles;
    this.setPhase('inhale', cfg.inhale, cur, total, '코로 천천히 들이쉬어요');
    this.later(() => this.setPhase('hold', cfg.hold, cur, total, '잠깐 멈춰요'), cfg.inhale * 1000);
    this.later(() => this.setPhase('exhale', cfg.exhale, cur, total, '입으로 길게 내쉬어요'), (cfg.inhale + cfg.hold) * 1000);
    this.later(() => {
      if (!this._br) return;
      if (cur < total) { this._br.cycle = cur; this.runCycles(cfg); }
      else this.breathDone(true);
    }, (cfg.inhale + cfg.hold + cfg.exhale) * 1000);
  },
  setPhase(phase, sec, cur, total, label) {
    const c = document.getElementById('brCircle'), t = document.getElementById('brTxt'), i = document.getElementById('brInfo');
    if (c) { c.classList.remove('inhale', 'hold', 'exhale'); void c.offsetWidth; c.classList.add(phase); }
    if (i) i.textContent = `${label} · ${cur}/${total}번째`;
    let left = sec;
    const upd = () => { if (t) t.textContent = String(left); };
    upd();
    if (this._pi) { clearInterval(this._pi); this._pi = null; }
    this._pi = setInterval(() => { left = Math.max(0, left - 1); upd(); if (left <= 0) { clearInterval(this._pi); this._pi = null; } }, 1000);
  },
  breathWith() {
    const ex = SIT.A && SIT.A.ex; if (!ex || this._br || ex.breathDone) return;
    Snd.click();
    this.breathDone(false);
  },
  breathDone(played) {
    this.reset();
    const ex = SIT.A && SIT.A.ex; if (!ex) return;
    ex.breathDone = true;
    Snd.ok(); Snd.ping();
    SIT.setFace('😌', '숨을 고름', '“숨을 고르니 조금 차분해졌어요.”', 'calm');
    SIT.setFb({ kind: 'ok', text: '숨을 고르니 몸이 조금 가라앉았어요.', sub: '이제 사실과 추측을 나눠 봐요.' });
    EXP.paintBody();
    EXP.completeStep(0, 1100);
  },
  stopCard() {
    const i = document.getElementById('brInfo');
    if (i) i.textContent = '🛑 잠깐 멈춰도 괜찮아요. 선생님께 “잠깐 쉬고 싶어요”라고 알려요.';
    Snd.tap();
  },

  /* ---------- 생각 카드 (A 사실 → B 유형 → D 반박 질문 → E 새 생각 → 마음 온도 4→2) ---------- */
  cardHtml(s, ex, c) {
    const cd = c.card, a = ex.act.card, b = cd.b;
    const okType = cd.types.find(t => t.ok) || {};
    return `<div class="xt-step xt-card">
      <div class="xt-lead">${esc(cd.lead)}</div>
      <div class="tc-row">
        <div class="tc-card fact"><span class="tc-lbl">${cd.a.em} ${esc(cd.a.lbl)}</span><b>${esc(cd.a.t)}</b></div>
        <div class="tc-arrow" aria-hidden="true">→</div>
        <div class="tc-card think ${a.bType ? 'flipped' : ''}">
          <span class="tc-lbl">${cd.b.em} ${esc(cd.b.lbl)}</span>
          <b>${esc(b.t)}</b>
          ${a.bType ? `<em class="tc-foot">${okType.em} ${esc(okType.t)} — ${esc(cd.typeDone)}</em>` : ''}
        </div>
      </div>
      ${!a.bType ? `<div class="tc-block">
          <div class="tc-sub">❓ 이 생각은 어떤 유형일까요? <small>하나를 고르면 카드가 뒤집혀요</small></div>
          <div class="tc-types">${cd.types.map((t, i) => `<button class="tc-typebtn ${a.bWrong === i ? 'shake bad' : ''}" onclick="EXT.cardType(${i})">
            <em>${t.em}</em><b>${esc(t.t)}</b><small>${esc(t.sub)}</small></button>`).join('')}</div>
        </div>` : ''}
      ${a.bType ? `<div class="tc-block">
          <div class="tc-sub">🙋 ${esc(cd.dLbl)} <small>어느 질문을 골라도 좋아요</small></div>
          <div class="tc-qlist">${cd.d.map((q, i) => `<button class="tc-qbtn ${a.dPick === i ? 'on' : ''}" onclick="EXT.cardD(${i})">${a.dPick === i ? '✓ ' : ''}${esc(q.t)}</button>`).join('')}</div>
          ${a.dPick != null ? `<div class="xt-note ok">✓ ${esc(cd.dDone)}</div>` : ''}
        </div>` : ''}
      ${a.bType && a.dPick != null ? `<div class="tc-block">
          <div class="tc-sub">✨ ${esc(cd.eLbl)}</div>
          <div class="tc-elist">${cd.e.map((e, i) => `<button class="tc-ebtn ${a.ePick === i ? 'on' : ''} ${a.eWrong === i ? 'shake bad' : ''}" onclick="EXT.cardE(${i})">${esc(e.t)}</button>`).join('')}</div>
          ${a.eWrong != null ? `<div class="xt-note bad">${esc(cd.e[a.eWrong].why || '')}</div>` : ''}
          ${a.eDone ? `${this.moodHtml(cd.mood, true, 'tcMood')}` : ''}
        </div>` : ''}
    </div>`;
  },
  cardType(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.card) return;
    const c = EXP.cfg(s.id), cd = c.card, a = ex.act.card; if (a.bType) return;
    const t = cd.types[i]; if (!t) return;
    if (!t.ok) {
      a.bWrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '이 생각은 어떤 유형일까요? 다시 살펴봐요.', sub: t.why || '' });
      EXP.paintBody(); return;
    }
    a.bType = t.id; a.bWrong = null; Snd.pop(); Snd.ping();
    SIT.setFb({ kind: 'ok', text: cd.typeDone, sub: '이제 내 생각을 살펴보는 질문을 골라요.' });
    EXP.paintBody();
  },
  cardD(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.card) return;
    const cd = EXP.cfg(s.id).card, a = ex.act.card; if (a.dPick != null) return;
    a.dPick = i; Snd.ok();
    SIT.setFb({ kind: 'ok', text: cd.dDone, sub: '이제 새 생각을 골라요.' });
    EXP.paintBody();
  },
  cardE(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.card) return;
    const cd = EXP.cfg(s.id).card, a = ex.act.card; if (a.eDone) return;
    const e = cd.e[i]; if (!e) return;
    if (!e.ok) {
      a.eWrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '조금 더 생각해 봐요.', sub: e.why || '' });
      EXP.paintBody(); return;
    }
    a.eWrong = null; a.ePick = i; a.eDone = true; Snd.ok(); Snd.ping();
    SIT.setFace('😌', '생각을 바꿈', '“일부러인지 아닌지 물어봐야겠다.”', 'good');
    SIT.setFb({ kind: 'ok', text: '생각을 바꾸니 화 마음 온도가 4 → 2로 내려갔어요.', sub: '이제 화를 참고 말로 확인해요.' });
    EXP.paintBody();
    EXP.completeStep(1, 1600);
  },

  /* ---------- 말로 확인하기 ---------- */
  sayHtml(s, ex, c) {
    const a = ex.act.say, q = c.say;
    return `<div class="xt-step xt-ask">
      <div class="xt-lead">${esc(q.lead)}</div>
      <div class="xt-opts">
        ${q.opts.map((o, i) => `<button class="xt-opt ${a.wrong === i ? 'wrong' : ''}" id="xtSay${i}" onclick="EXT.sayPick(${i})">
          <span class="xto-n">${['①', '②', '③'][i]}</span><span class="xto-t">${esc(o.t)}</span></button>`).join('')}
      </div>
      ${a.wrong != null ? `<div class="xt-note bad">${esc(q.opts[a.wrong].fb || '')}</div>` : ''}
      ${a.sent ? this.sentHtml(s, q) : ''}
    </div>`;
  },
  sayPick(i) {
    const s = SIT.sit, ex = SIT.A && SIT.A.ex; if (!ex || !ex.act.say) return;
    const c = EXP.cfg(s.id), a = ex.act.say, q = c.say; if (a.sent) return;
    const o = q.opts[i]; if (!o) return;
    if (!o.ok) {
      a.wrong = i; Snd.err();
      SIT.setFb({ kind: 'err', text: '그 말은 상대를 더 방어하게 해요.', sub: o.fb || '' });
      EXP.paintBody(); return;
    }
    a.sent = true; a.wrong = null; Snd.ping();
    SIT.setFace(q.face || '😊', q.label || '마음이 풀림', q.line || ('“' + q.reply + '”'), 'good');
    SIT.setFb({ kind: 'ok', text: '✓ ' + q.reply, sub: '화를 참고 말로 확인하니 오해가 풀렸어요.' });
    EXP.paintBody();
    EXP.completeStep(2, 1500);
  },
};

/* SIT.open 이 시작될 때 호흡 타이머를 정리 */
(function () {
  if (typeof SIT === 'undefined' || !SIT.open) return;
  const rawOpen = SIT.open;
  SIT.open = function (idx) { try { EXT.reset(); } catch (e) { /* ignore */ } return rawOpen.apply(this, arguments); };
})();
