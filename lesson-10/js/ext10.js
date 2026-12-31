/* ============================================================
   10차시 · 신규 체험형 (분노·폭력·파괴·포기 예방 + 사회성)
   · S04B cool     : 몸 신호 → 쿨다운(3분 자리 피하기 / 4-6 호흡 3번) → 다시 돌아와 나-전달법
   · S07B reagree  : 거친 말 지우기 → 사과·복구 칩 → 다음 차례·규칙 재합의
   · 호흡은 “준비됐을 때만 누르는 선택 버튼” + “선생님과 함께” + “잠깐 멈추기”
   ============================================================ */
'use strict';

const EXT10 = {
  timers: [], _pi: null, _br: null,

  reset() {
    this.timers.forEach(t => clearTimeout(t)); this.timers = [];
    if (this._pi) { clearInterval(this._pi); this._pi = null; }
    this._br = null;
  },
  later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; },

  /* ---------------- state ---------------- */
  initCool(E) {
    return {
      done: false, anim: 'in', sel: null,
      signals: (E.signals || []).map(() => false), sigWrong: null,
      cool: null,                 /* 'away' | 'breath' */
      brDone: false,
      cooldownDone: false,
      picked: [], badIdx: null, sent: false,
    };
  },
  initReagree(E) {
    return {
      done: false, anim: 'in', sel: null,
      erased: false,
      picked: [], badIdx: null, sent: false,
      promise: null, promised: false, badPromise: null,
    };
  },

  /* ================= checklist (left) ================= */
  checklistCool(E, A) {
    const need = E.signals.filter(s => s.ok).length;
    const got = E.signals.filter((s, i) => s.ok && A.signals[i]).length;
    const nChips = E.msg.chips.filter(c => c.ok).length;
    const gotChips = A.picked.filter(i => E.msg.chips[i] && E.msg.chips[i].ok).length;
    return [
      { t: `몸의 신호 ${need}개 알아차리기 (${got}/${need})`, done: got === need },
      { t: '쿨다운 방법 고르고 숨 고르기', done: !!A.cooldownDone },
      { t: `나-전달법 말 칩 ${nChips}개 담기 (${gotChips}/${nChips})`, done: gotChips === nChips },
      { t: `[${E.msg.send || '전송'}] 누르기`, done: !!A.sent },
    ];
  },
  checklistReagree(E, A) {
    const need = E.chips.filter(c => c.ok).length;
    const got = A.picked.filter(i => E.chips[i] && E.chips[i].ok).length;
    return [
      { t: '거친 말풍선 지우기', done: A.erased },
      { t: `사과·복구 말 칩 ${need}개 담기 (${got}/${need})`, done: got === need },
      { t: `[${E.send || '전송'}] 누르기`, done: A.sent },
      { t: '다음 차례·규칙 다시 약속하기', done: !!A.promise },
    ];
  },

  /* ================= shared: 마음 온도 ================= */
  moodHtml(m, after) {
    const lv = after ? m.after : m.before;
    const cells = [0, 1, 2, 3, 4].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('');
    return `<div class="xt-mood">
      <span class="xtm-l">🌡️ ${esc(m.label)}</span>
      <span class="xtm-d">${cells}</span>
      <b class="xtm-v">${after ? `${m.before} → ${m.after}` : `${m.before}`}</b>
    </div>`;
  },

  /* ================= S04B · 쿨다운 (cool) ================= */
  htmlCool(E, A, s) {
    const sigN = E.signals.filter(x => x.ok).length;
    const sigOn = E.signals.filter((x, i) => x.ok && A.signals[i]).length;
    const sigDone = sigOn === sigN;
    const need = E.msg.chips.filter(c => c.ok).length;
    const picked = A.picked.map(i => E.msg.chips[i]).filter(Boolean);
    const chipsDone = picked.length === need;
    const faceNow = A.sent ? '😊' : (A.cooldownDone ? '😌' : (sigDone ? '😮‍💨' : '😤'));
    const line = A.sent ? E.msg.reply : (A.cooldownDone ? '…숨을 고르니 마음이 조금 가라앉았어요.' : (sigDone ? '먼저 숨을 고르자…' : '내 말은 왜 안 들어! (얼굴이 뜨거워요)'));

    let html = `<div class="bd-head"><span class="bd-ico">${E.icon}</span><div class="bd-ht"><b>${esc(E.title)}</b><small>${esc(E.sub)}</small></div></div>`;
    html += `<div class="xt-lead">${esc(E.signalLead)}</div>`;
    html += `<div class="xt-chips signals four">${E.signals.map((f, i) => {
      const on = A.signals[i];
      return `<button class="xt-chip ${on ? 'on' : ''} ${A.sigWrong === i ? 'shake bad' : ''}" id="coolSig${i}" onclick="SIT.xpCoolSignal(${i})" ${sigDone || A.done || A.cool ? 'disabled' : ''}>
        <span class="xtc-em">${f.em}</span><span class="xtc-tx">${esc(f.t)}</span>${on ? '<i class="xtc-tag">✓</i>' : ''}</button>`;
    }).join('')}</div>`;

    if (sigDone) {
      html += `<div class="xt-note ok">✓ 몸이 먼저 “잠깐 멈춰!” 하고 신호를 보내요. 소리 지르기 전에 여기서 멈춰요.</div>`;
      if (!A.cool) {
        html += `<div class="xt-lead cool">${esc(E.cooldownLead)}</div>
          <div class="cool-choices">${E.coolChoices.map((c, i) => `<button class="cool-choice" id="coolChoice${i}" onclick="SIT.xpCoolPick(${i})">
            <em>${c.em}</em><span><b>${esc(c.t)}</b><small>${esc(c.sub || '')}</small></span></button>`).join('')}</div>`;
      } else if (A.cool === 'away') {
        html += `<div class="xt-note ok">✓ ${esc(E.awayNote)}</div>${this.moodHtml(E.mood, true)}`;
        if (!A.cooldownDone) html += `<div class="bd-foot"><button class="bd-go" id="xpCoolBack" onclick="SIT.xpCoolBack()">🚶 돌아왔어요, 이제 말할게요</button></div>`;
      } else if (A.cool === 'breath') {
        html += this.breathHtml(E.breath, A.brDone);
        if (A.brDone) html += this.moodHtml(E.mood, true);
      }
    }

    if (A.cooldownDone) {
      const draft = A.sent ? `<span class="xp-muted ok">보냈어요 ✓</span>`
        : picked.length ? picked.map(b => `<span class="xp-dchip">${esc(b.t)}</span>`).join('')
        : `<span class="xp-muted">아래에서 말 칩을 눌러 담아요</span>`;
      html += `<div class="xt-lead">${esc(E.msg.lead)}</div>`;
      html += `<div class="cool-draft"><span class="cool-draft-l">나</span><div class="cool-draft-b">${draft}</div></div>`;
      if (!A.sent) html += `<div class="xp-block">
          <div class="bd-sub">🧩 ${esc(E.msg.chipsLabel || '말 칩')} <small>${picked.length}/${need} · ${esc(E.msg.order || '상황 → 내 마음 → 부탁')}</small></div>
          <div class="xp-chips">${E.msg.chips.map((c, i) => {
            const on = A.picked.indexOf(i) >= 0;
            return `<button class="xp-chip ${on ? 'on' : ''} ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpCoolChip(${i})">${on ? '✓ ' : ''}${esc(c.t)}</button>`;
          }).join('')}</div>
        </div>`;
      if (!A.sent && !A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpCoolSend()" ${!chipsDone ? 'disabled' : ''}>${esc(E.msg.send || '전송')} →</button></div>`;
    }

    html += `<div class="xp-friend ${A.sent ? 'happy' : ''}">
      <div class="xp-fface"><img src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span>${faceNow}</span></div>
      <div class="xp-fbody"><b>${esc(s.name || '친구')}</b><p>${esc(line)}</p></div>
    </div>`;
    return html;
  },

  /* ---------- 4-2-6 호흡 ---------- */
  breathHtml(cfg, done) {
    return `<div class="br-box ${done ? 'done' : ''}" id="brBox">
      <div class="br-stage"><div class="br-circle ${done ? 'done' : ''}" id="brCircle"><span class="br-txt" id="brTxt">${done ? '✓' : '준비'}</span></div></div>
      <div class="br-info" id="brInfo">${done ? '✓ 호흡을 마쳤어요' : `${cfg.inhale}초 들이쉬고 · ${cfg.hold}초 멈추고 · ${cfg.exhale}초 천천히 내쉬기 × ${cfg.cycles}번`}</div>
      ${done ? '' : `<div class="br-acts">
        <button class="br-go" id="brGo" onclick="SIT.xpBreathStart()">▶ 호흡 시작</button>
        <button class="br-with" id="brWith" onclick="SIT.xpBreathWith()">🧑‍🏫 선생님과 함께</button>
        <button class="br-stop" id="brStop" onclick="SIT.xpStopCard()">🛑 잠깐 멈추기</button>
      </div>`}
    </div>`;
  },
  breathCfg() {
    const E = SIT.E; if (!E) return null;
    if (E.type === 'cool') return E.breath;
    return null;
  },
  breathStart() {
    const E = SIT.E, A = SIT.A; if (!E || !A || this._br || A.brDone) return;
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
    const A = SIT.A; if (!A || this._br || A.brDone) return;
    Snd.click();
    this.breathDone(false);
  },
  breathDone() {
    this.reset();
    const A = SIT.A; if (!A) return;
    A.brDone = true; A.cooldownDone = true;
    Snd.ok(); Snd.ping();
    SIT.refresh();
    SIT.good('호흡을 마쳤어요! 몸이 가라앉았어요. 이제 나-전달법으로 말해요.');
  },
  stopCard() {
    const i = document.getElementById('brInfo');
    if (i) i.textContent = '🛑 잠깐 멈춰도 괜찮아요. 선생님께 “잠깐 쉬고 싶어요”라고 알려요.';
    Snd.tap();
  },

  /* ---------- cool handlers ---------- */
  coolSignal(i) {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.cool) return;
    const f = E.signals[i]; if (!f) return;
    if (A.signals[i]) { A.signals[i] = false; A.sigWrong = null; Snd.tap(); SIT.refresh(); return; }
    if (!f.ok) { A.sigWrong = i; Snd.err(); SIT.bad('그건 화가 올라올 때 몸의 신호가 아니에요.', f.why || ''); return; }
    A.signals[i] = true; A.sigWrong = null; A.anim = 'pop'; Snd.pop();
    const need = E.signals.filter(x => x.ok).length;
    const got = E.signals.filter((x, k) => x.ok && A.signals[k]).length;
    SIT.refresh();
    if (got === need) SIT.good('몸의 신호를 알아차렸어요! 이제 어떻게 잠깐 멈출지 골라요.');
    else SIT.good(`몸의 신호를 찾았어요. (${got}/${need})`);
  },
  coolPick(i) {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.cool) return;
    const c = E.coolChoices[i]; if (!c) return;
    A.cool = c.id; A.sigWrong = null; A.anim = 'pop'; Snd.click();
    SIT.refresh();
    if (c.id === 'away') SIT.good('좋아요! 선생님께 말하고 3분 다녀와요. 물 한 잔 마시며 숨을 골라요.');
    else SIT.good('좋아요! 준비됐을 때 “호흡 시작”을 눌러요.');
  },
  coolBack() {
    const A = SIT.A; if (!A || A.done || A.cooldownDone) return;
    A.cooldownDone = true; A.anim = 'pop'; Snd.ok(); Snd.ping();
    SIT.refresh();
    SIT.good('돌아왔어요! 이제 속상했던 마음을 나-전달법으로 말해요.');
  },
  coolChip(i) {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.sent || !A.cooldownDone) return;
    const c = E.msg.chips[i]; if (!c) return;
    const at = A.picked.indexOf(i);
    if (at >= 0) { A.picked.splice(at, 1); A.badIdx = null; Snd.tap(); SIT.refresh(); return; }
    if (!c.ok) { A.badIdx = i; Snd.err(); SIT.bad(c.why || '나-전달법이 아니에요.'); return; }
    A.picked.push(i); A.picked.sort((a, b) => a - b); A.badIdx = null; A.anim = 'pop'; Snd.tap();
    SIT.refresh();
    const need = E.msg.chips.filter(x => x.ok).length;
    if (A.picked.filter(k => E.msg.chips[k].ok).length === need) SIT.good('다 담았어요! 이제 [' + (E.msg.send || '전송') + ']을 눌러요.');
    else SIT.good('좋아요! “상황 → 내 마음 → 부탁” 순서로 칩을 더 담아요.');
  },
  coolSend() {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.sent) return;
    const need = E.msg.chips.filter(c => c.ok).length;
    if (A.picked.filter(k => E.msg.chips[k].ok).length !== need) { Snd.err(); SIT.bad('아직 말 칩을 다 담지 않았어요.'); return; }
    A.sent = true; A.anim = 'pop'; Snd.ping();
    SIT.refresh();
    SIT.good('전송했어요! 친구가 내 마음을 들었어요.');
    const Aref = A;
    this.later(() => { if (SIT.A === Aref && L10.view === 'sit') SIT.complete(E.msg.doneMsg); }, 760);
  },

  /* ================= S07B · 복구·재합의 (reagree) ================= */
  htmlReagree(E, A, s) {
    const need = E.chips.filter(c => c.ok).length;
    const picked = A.picked.map(i => E.chips[i]).filter(Boolean);
    const composed = picked.map(b => b.t).join(' ');
    const faceNow = A.promised ? '😊' : (A.sent ? '🙂' : (A.erased ? '😮' : '😟'));
    const line = A.promised ? E.thenReply2 : (A.sent ? E.thenReply : (A.erased ? E.faceErased : E.faceBefore));

    const rough = A.erased
      ? `<div class="xp-cb me rough gone">지운 말</div>`
      : `<button class="xp-cb me rough ${A.badIdx === 'rough' ? 'shake' : ''}" id="reRough" onclick="SIT.xpReErase()"><span>${esc(E.rough.t)}</span><i>눌러서 지우기 ✕</i></button>`;
    const sentHtml = A.sent ? `<div class="xp-cb me soft">${esc(composed)}</div><div class="xp-cb them reply">${esc(E.thenReply)}</div>` : '';
    let draft;
    if (A.sent) draft = `<span class="xp-muted ok">보냈어요 ✓</span>`;
    else if (!A.erased) draft = `<span class="xp-muted">먼저 빨간 말풍선을 눌러 지워요</span>`;
    else if (!picked.length) draft = `<span class="xp-muted">아래에서 사과·복구 말 칩을 눌러 담아요</span>`;
    else draft = picked.map(b => `<span class="xp-dchip">${esc(b.t)}</span>`).join('');

    let html = `<div class="bd-head"><span class="bd-ico">${E.icon}</span><div class="bd-ht"><b>${esc(E.title)}</b><small>${esc(E.sub)}</small></div></div>`;
    html += `<div class="xp-chat">
      <div class="xp-chat-top"><img src="${faceSrc(s.pic)}" alt=""><b>${esc(E.room || '모둠 게임')}</b><small>${esc(E.roomSub || '')}</small></div>
      <div class="xp-chat-body">${rough}${sentHtml}</div>
      <div class="xp-draft">${draft}</div>
    </div>`;
    html += `<div class="xp-friend ${A.sent ? 'happy' : ''} ${A.promised ? 'happy' : ''}">
      <div class="xp-fface"><img src="${faceSrc(s.pic)}" alt="${esc(s.name || '친구')} 3D 얼굴"><span>${faceNow}</span></div>
      <div class="xp-fbody"><b>${esc(s.name || '친구')}</b><p>${esc(line)}</p></div>
    </div>`;

    if (A.erased && !A.sent) {
      html += `<div class="xp-block">
        <div class="bd-sub">🧩 ${esc(E.chipsLabel)} <small>${picked.length}/${need} · ${esc(E.order || '')}</small></div>
        <div class="xp-chips">${E.chips.map((c, i) => {
          const on = A.picked.indexOf(i) >= 0;
          return `<button class="xp-chip ${on ? 'on' : ''} ${A.badIdx === i ? 'shake' : ''}" onclick="SIT.xpReChip(${i})">${on ? '✓ ' : ''}${esc(c.t)}</button>`;
        }).join('')}</div>
      </div>`;
    }
    const ready = A.erased && picked.length === need && picked.every(b => b.ok);
    if (!A.sent && !A.done) html += `<div class="bd-foot"><button class="bd-go" id="xpGo" onclick="SIT.xpReSend()" ${!ready ? 'disabled' : ''}>${esc(E.send || '전송')} →</button></div>`;

    if (A.sent && !A.done) {
      if (!A.promise) {
        html += `<div class="xp-block">
          <div class="bd-sub">🤝 ${esc(E.promiseLabel)}</div>
          <div class="xp-chips">${E.promises.map((p, i) => `<button class="xp-chip ${A.badPromise === i ? 'shake' : ''}" onclick="SIT.xpRePromise(${i})">${esc(p.t)}</button>`).join('')}</div>
        </div>`;
      } else {
        html += `<div class="xp-zcard on xp-methodok">🤝 정한 약속 · ${esc(E.promises[A.promise].t)}</div>`;
      }
    }

    if (A.done) html += `<div class="bd-done">🎉 ${esc(E.doneMsg || '완료!')}</div>`;
    return html;
  },
  reErase() {
    const A = SIT.A; if (!A || A.done || A.erased) return;
    A.erased = true; A.anim = 'pop'; A.badIdx = null;
    Snd.drop ? Snd.drop() : Snd.tap();
    SIT.refresh();
    SIT.good('판을 엎겠다는 말을 지웠어요. 이제 “미안” 한마디로 바꿔요.');
  },
  reChip(i) {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.sent || !A.erased) return;
    const c = E.chips[i]; if (!c) return;
    const at = A.picked.indexOf(i);
    if (at >= 0) { A.picked.splice(at, 1); A.badIdx = null; Snd.tap(); SIT.refresh(); return; }
    if (!c.ok) { A.badIdx = i; Snd.err(); SIT.bad(c.why || '복구하는 말이 아니에요.'); return; }
    A.picked.push(i); A.picked.sort((a, b) => a - b); A.badIdx = null; A.anim = 'pop'; Snd.tap();
    SIT.refresh();
    const need = E.chips.filter(x => x.ok).length;
    if (A.picked.filter(k => E.chips[k].ok).length === need) SIT.good('다 담았어요! 이제 [' + (E.send || '전송') + ']을 눌러요.');
    else SIT.good('좋아요! “미안 + 내 마음 + 같이 하자”를 더 담아요.');
  },
  reSend() {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.sent) return;
    const need = E.chips.filter(c => c.ok).length;
    if (!A.erased || A.picked.filter(k => E.chips[k].ok).length !== need) { Snd.err(); SIT.bad('아직 사과·복구 말을 다 담지 않았어요.'); return; }
    A.sent = true; A.anim = 'pop'; Snd.ping();
    SIT.refresh();
    SIT.good('전송했어요! 이제 다음 차례를 다시 약속해요.');
  },
  rePromise(i) {
    const E = SIT.E, A = SIT.A; if (!E || !A || A.done || A.promise != null) return;
    const p = E.promises[i]; if (!p) return;
    if (!p.ok) { A.badPromise = i; Snd.err(); SIT.bad(p.why || '다시 함께 놀 약속이 아니에요.'); return; }
    A.promise = i; A.badPromise = null; A.anim = 'pop'; Snd.ok(); Snd.ping();
    SIT.refresh();
    SIT.good('좋아요! 다음 차례를 다시 약속했어요. 이제 함께 계속 놀아요.');
    const Aref = A;
    this.later(() => { Aref.promised = true; if (SIT.A === Aref && L10.view === 'sit') SIT.complete(E.doneMsg); }, 700);
  },
};

/* SIT hook: 새 타입의 초기 상태·할 일 목록·본문 */
(function () {
  if (typeof SIT === 'undefined') return;
  const rawInitA = SIT.initA;
  SIT.initA = function () {
    const E = this.E || {};
    if (E.type === 'cool') return EXT10.initCool(E);
    if (E.type === 'reagree') return EXT10.initReagree(E);
    return rawInitA.apply(this, arguments);
  };
  const rawChecklist = SIT.checklist;
  SIT.checklist = function () {
    const E = this.E, A = this.A; if (!E || !A) return [];
    if (E.type === 'cool') return EXT10.checklistCool(E, A);
    if (E.type === 'reagree') return EXT10.checklistReagree(E, A);
    return rawChecklist.apply(this, arguments);
  };
  SIT.xpHtmlCool = function () { return EXT10.htmlCool(this.E, this.A, this.sit); };
  SIT.xpHtmlReagree = function () { return EXT10.htmlReagree(this.E, this.A, this.sit); };
  SIT.xpCoolSignal = function (i) { return EXT10.coolSignal(i); };
  SIT.xpCoolPick = function (i) { return EXT10.coolPick(i); };
  SIT.xpCoolBack = function () { return EXT10.coolBack(); };
  SIT.xpCoolChip = function (i) { return EXT10.coolChip(i); };
  SIT.xpCoolSend = function () { return EXT10.coolSend(); };
  SIT.xpBreathStart = function () { return EXT10.breathStart(); };
  SIT.xpBreathWith = function () { return EXT10.breathWith(); };
  SIT.xpStopCard = function () { return EXT10.stopCard(); };
  SIT.xpReErase = function () { return EXT10.reErase(); };
  SIT.xpReChip = function (i) { return EXT10.reChip(i); };
  SIT.xpReSend = function () { return EXT10.reSend(); };
  SIT.xpRePromise = function (i) { return EXT10.rePromise(i); };

  /* open 될 때 호흡 타이머 정리 */
  const rawOpen = SIT.open;
  SIT.open = function () { try { EXT10.reset(); } catch (e) { /* ignore */ } return rawOpen.apply(this, arguments); };
})();
