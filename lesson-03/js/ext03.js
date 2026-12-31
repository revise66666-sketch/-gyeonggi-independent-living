/* ============================================================
   3차시 · 신규 체험형 (우울·무기력·수업 방해 예방 + 사회성)
   · S15B thinkcard  : 사실 카드/생각 카드 → 유형 → 반박 질문 → 새 생각 → 마음 온도 4→3
                       → 1분이면 되는 작은 행동 1개(BA: 행동 활성화) 고르기
   · S16B smallstart : 어려운 문제를 작게 쪼개기 → 가장 작은 첫 단계 → “첫 문제만 같이 볼까요?” 도움 요청 카드
   ============================================================ */
'use strict';

const EXT03 = {
  init(E) {
    if (E.type === 'thinkcard') {
      return {
        done: false, msg: '', msgTone: '', sel: null,
        card: { bType: null, bWrong: null, dPick: null, ePick: null, eWrong: null, eDone: false },
        baPick: null,
      };
    }
    if (E.type === 'smallstart') {
      return { done: false, msg: '', msgTone: '', sel: null, split: false, first: null, firstWrong: null, ask: null, askWrong: null };
    }
    return null;
  },

  checklist(E, A) {
    if (E.type === 'thinkcard') {
      return [
        { t: '생각 카드의 유형 고르기', done: !!A.card.bType },
        { t: '반박 질문 고르기', done: A.card.dPick != null },
        { t: '새 생각 고르기', done: !!A.card.eDone },
        { t: '1분이면 되는 작은 행동 1개 고르기', done: A.card.eDone && A.baPick != null },
      ];
    }
    if (E.type === 'smallstart') {
      return [
        { t: '어려운 문제를 작은 단계로 쪼개기', done: !!A.split },
        { t: '가장 작은 첫 단계 고르기', done: A.first != null },
        { t: '도움 요청 카드 건네기', done: A.ask != null },
      ];
    }
    return [];
  },

  /* ---------------- 마음 온도 ---------------- */
  moodHtml(m, after) {
    const lv = after ? m.after : m.before;
    const cells = [0, 1, 2, 3, 4].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('');
    return `<div class="xt-mood">
      <span class="xtm-l">🌡️ ${esc(m.label)}</span>
      <span class="xtm-d">${cells}</span>
      <b class="xtm-v">${after ? `${m.before} → ${m.after}` : `${m.before}`}</b>
    </div>`;
  },

  /* ================= thinkcard ================= */
  htmlThink(E, A) {
    const cd = A.card, b = E.b;
    const okType = E.types.find(t => t.ok) || {};
    let html = `<div class="tc-row">
      <div class="tc-card fact"><span class="tc-lbl">${E.a.em} ${esc(E.a.lbl)}</span><b>${esc(E.a.t)}</b></div>
      <div class="tc-arrow" aria-hidden="true">→</div>
      <div class="tc-card think ${cd.bType ? 'flipped' : ''}">
        <span class="tc-lbl">${E.b.em} ${esc(E.b.lbl)}</span>
        <b>${esc(b.t)}</b>
        ${cd.bType ? `<em class="tc-foot">${okType.em} ${esc(okType.t)} — ${esc(E.typeDone)}</em>` : ''}
      </div>
    </div>`;

    if (!cd.bType) {
      html += `<div class="tc-block">
        <div class="tc-sub">❓ 이 생각은 어떤 유형일까요? <small>하나를 고르면 카드가 뒤집혀요</small></div>
        <div class="tc-types">${E.types.map((t, i) => `<button class="tc-typebtn ${cd.bWrong === i ? 'shake bad' : ''}" onclick="XP.act('tctype',${i})">
          <em>${t.em}</em><b>${esc(t.t)}</b><small>${esc(t.sub)}</small></button>`).join('')}</div>
      </div>`;
    }

    if (cd.bType) {
      html += `<div class="tc-block">
        <div class="tc-sub">🙋 ${esc(E.dLbl)} <small>어느 질문을 골라도 좋아요</small></div>
        <div class="tc-qlist">${E.d.map((q, i) => `<button class="tc-qbtn ${cd.dPick === i ? 'on' : ''}" onclick="XP.act('tcd',${i})">${cd.dPick === i ? '✓ ' : ''}${esc(q.t)}</button>`).join('')}</div>
        ${cd.dPick != null ? `<div class="xt-note ok">✓ ${esc(E.dDone)}</div>` : ''}
      </div>`;
    }

    if (cd.bType && cd.dPick != null) {
      html += `<div class="tc-block">
        <div class="tc-sub">✨ ${esc(E.eLbl)}</div>
        <div class="tc-elist">${E.e.map((e, i) => `<button class="tc-ebtn ${cd.ePick === i ? 'on' : ''} ${cd.eWrong === i ? 'shake bad' : ''}" onclick="XP.act('tce',${i})">${esc(e.t)}</button>`).join('')}</div>
        ${cd.eWrong != null ? `<div class="xt-note bad">${esc(E.e[cd.eWrong].why || '')}</div>` : ''}
        ${cd.eDone ? this.moodHtml(E.mood, true) : ''}
      </div>`;
    }

    if (cd.eDone) {
      html += `<div class="tc-block ba">
        <div class="tc-sub">🪜 1분 행동 고르기 <small>하나만 골라도 충분해요</small></div>
        <div class="xt-lead">${esc(E.baLead)}</div>
        <div class="ba-list">${E.ba.map((x, i) => {
          const on = A.baPick === i;
          return `<button class="ba-item ${on ? 'on' : ''}" id="baItem${i}" onclick="XP.act('tcba',${i})" ${A.done ? 'disabled' : ''}>
            <em>${x.em}</em><span><b>${esc(x.t)}</b>${on ? `<small>✓ ${esc(x.reply)}</small>` : ''}</span></button>`;
        }).join('')}</div>
        ${A.baPick != null ? `<div class="xt-note ok">✓ 골라서 해 본 그 1분 행동 하나면 충분해요. 해 보고 나서 마음이 조금이라도 움직였다면 잘한 거예요.</div>
          <div class="ba-note">💙 ${esc(E.baNote)}</div>` : ''}
      </div>`;
    }
    return html;
  },

  /* ================= smallstart ================= */
  htmlSmall(E, A) {
    let html = '';
    if (!A.split) {
      html += `<div class="sst-big">
        <span class="sst-big-em">📚</span>
        <b>${esc(E.bigLabel)}</b>
        <small>${esc(E.bigSub)}</small>
        <button class="sst-split" id="sstSplit" onclick="XP.act('stsplit')">${esc(E.splitBtn)}</button>
      </div>`;
      return html;
    }
    html += `<div class="sst-steps">${E.steps.map((st, i) => `<div class="sst-step ${A.first === 0 && i === 0 ? 'on' : ''}">
        <em>${st.em}</em><b>${esc(st.t)}</b></div>${i < E.steps.length - 1 ? '<span class="sst-link">↓</span>' : ''}`).join('')}</div>`;

    html += `<div class="tc-block">
      <div class="tc-sub">🔎 ${esc(E.firstLead)}</div>
      <div class="tc-elist">${E.firstChoices.map((c, i) => `<button class="tc-ebtn ${A.first === i ? 'on' : ''} ${A.firstWrong === i ? 'shake bad' : ''}" onclick="XP.act('stfirst',${i})" ${A.first != null ? 'disabled' : ''}>${esc(c.t)}</button>`).join('')}</div>
      ${A.firstWrong != null && A.first == null ? `<div class="xt-note bad">${esc(E.firstChoices[A.firstWrong].why || '')}</div>` : ''}
      ${A.first != null ? `<div class="xt-note ok">✓ 첫 단계: ${esc(E.firstChoices[A.first].t)} — 1분이면 할 수 있어요!</div>` : ''}
    </div>`;

    if (A.first != null) {
      html += `<div class="tc-block">
        <div class="tc-sub">🃏 ${esc(E.askLead)}</div>
        <div class="tc-elist">${E.asks.map((c, i) => `<button class="tc-ebtn ${A.ask === i ? 'on' : ''} ${A.askWrong === i ? 'shake bad' : ''}" onclick="XP.act('stask',${i})" ${A.ask != null ? 'disabled' : ''}>${esc(c.t)}</button>`).join('')}</div>
        ${A.askWrong != null && A.ask == null ? `<div class="xt-note bad">${esc(E.asks[A.askWrong].why || '')}</div>` : ''}
      </div>`;
    }

    if (A.ask != null) {
      const s = SIT.sit || {};
      html += `<div class="sst-reply">
        <span class="sst-av"><img src="${faceSrc(s.pic || 'fteacher')}" alt="선생님 3D 얼굴"><span>😊</span></span>
        <div class="sst-bub"><b>${esc(s.name || '선생님')}</b><p>${esc(E.reply)}</p></div>
      </div>`;
    }
    return html;
  },

  /* ================= actions ================= */
  act(a, b) {
    const E = SIT.E, A = SIT.A; if (!E || !A) return false;
    if (E.type !== 'thinkcard' && E.type !== 'smallstart') return false;
    const bad = (m) => { Snd.err(); A.msg = m; A.msgTone = 'bad'; SIT.shakeBoard(); SIT.refresh(); };

    if (E.type === 'thinkcard') {
      const cd = A.card;
      if (a === 'tctype') {
        const t = E.types[b]; if (!t || cd.bType) return true;
        if (!t.ok) { cd.bWrong = b; bad(t.why || '다른 유형이에요.'); return true; }
        cd.bType = t.id; cd.bWrong = null; A.msg = ''; A.msgTone = ''; Snd.flip(); Snd.ping(); SIT.refresh(); return true;
      }
      if (a === 'tcd') {
        if (cd.dPick != null) return true;
        cd.dPick = b; A.msg = ''; A.msgTone = ''; Snd.ok(); SIT.refresh(); return true;
      }
      if (a === 'tce') {
        const e = E.e[b]; if (!e || cd.eDone) return true;
        if (!e.ok) { cd.eWrong = b; bad(e.why || '조금 더 생각해 봐요.'); return true; }
        cd.eWrong = null; cd.ePick = b; cd.eDone = true; A.msg = ''; A.msgTone = ''; Snd.ok(); Snd.ping(); SIT.refresh(); return true;
      }
      if (a === 'tcba') {
        if (A.done || A.baPick != null) return true;
        A.baPick = b; A.msg = '1분 행동 하나를 골랐어요. 작게 시작해요!'; A.msgTone = 'good'; Snd.ok(); Snd.send();
        SIT.refresh();
        SIT.later(() => { if (SIT.A === A) { A.done = true; SIT.finishXp(); } }, 700);
        return true;
      }
      return true;
    }

    if (E.type === 'smallstart') {
      if (a === 'stsplit') {
        if (A.split) return true;
        A.split = true; A.msg = ''; A.msgTone = ''; Snd.flip(); Snd.pop(); SIT.refresh(); return true;
      }
      if (a === 'stfirst') {
        const c = E.firstChoices[b]; if (!c || A.first != null) return true;
        if (!c.ok) { A.firstWrong = b; bad(c.why || '가장 작은 첫 단계부터 골라요.'); return true; }
        A.first = b; A.firstWrong = null; A.msg = ''; A.msgTone = ''; Snd.ok(); SIT.refresh(); return true;
      }
      if (a === 'stask') {
        const c = E.asks[b]; if (!c || A.ask != null) return true;
        if (!c.ok) { A.askWrong = b; bad(c.why || '어렵다는 마음을 담아 부탁해요.'); return true; }
        A.ask = b; A.askWrong = null; A.msg = '선생님께 도움 요청 카드를 건넸어요!'; A.msgTone = 'good'; Snd.send(); Snd.ping(); SIT.refresh();
        SIT.later(() => { if (SIT.A === A) { A.done = true; SIT.finishXp(); } }, 900);
        return true;
      }
      return true;
    }
    return false;
  },
};
