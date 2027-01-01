/* ============================================================
   PV11 — 11차시 · NCAEP 채택: povvideo(1인칭 키패드 미리보기) + script(통화 대본 빈칸 → 🔊)
   · T07(첫 발신 전화 문항) 2단계, 키패드 입력 전에 자동으로 열린다.
   · ① 1인칭 미리보기 3장 슬라이드: 화면 열기 → 번호 누르기 → 통화 연결 (자동 넘김 + 이전/다음/다시 보기)
   · ② 통화 대본 빈칸 3칸: [안녕]하세요, [이름]입니다. [용건] 여쭤보려고요. → 🔊 읽어 주기
       (speechSynthesis 미지원·실패 시 안전 폴백 문구)
   ============================================================ */
'use strict';

window.PV11 = {
  S: null, _timers: [],

  _clear() { this._timers.forEach(t => clearTimeout(t)); this._timers = []; },
  _later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },

  reset() {
    this._clear();
    this.S = null;
    const m = document.getElementById('sitModal');
    if (m) m.innerHTML = '';
  },

  open(sit, opt) {
    if (!sit || !sit.act || !sit.ebp) return;
    opt = opt || {};
    if (window.speechSynthesis && window.speechSynthesis.cancel) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    const prev = this.S && this.S.id === sit.id ? this.S : null;
    this._clear();
    this.S = {
      id: sit.id, sit: sit, ebp: sit.ebp,
      slide: opt.slide != null ? opt.slide : 0,
      auto: opt.auto !== false,
      filled: prev ? prev.filled.slice() : this.ebpTurns(sit).map(() => -1),
      wrong: null, fb: '', sayMsg: '', spoke: false,
    };
    this.render();
    if (window.Snd) Snd.click();
    if (this.S.auto && this.S.slide < this.slides(sit).length - 1) this._schedule();
  },

  close() {
    this._clear();
    if (window.speechSynthesis && window.speechSynthesis.cancel) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    if (window.Snd) Snd.click();
    const m = document.getElementById('sitModal');
    if (m) m.innerHTML = '';
  },

  slides(sit) { return (sit.ebp.pov && sit.ebp.pov.slides) || []; },
  ebpTurns(sit) { return (sit.ebp.script && sit.ebp.script.turns) || []; },

  _schedule() {
    const S = this.S; if (!S) return;
    this._later(() => {
      if (this.S !== S) return;
      const n = this.slides(S.sit).length;
      if (!S.auto || S.slide >= n - 1) return;
      S.slide++;
      this.render();
      if (S.slide < n - 1) this._schedule();
    }, 2600);
  },

  next() {
    const S = this.S; if (!S) return;
    const n = this.slides(S.sit).length;
    S.auto = false; this._clear();
    S.slide = Math.min(n - 1, S.slide + 1);
    if (window.Snd) Snd.tap();
    this.render();
  },
  prev() {
    const S = this.S; if (!S) return;
    S.auto = false; this._clear();
    S.slide = Math.max(0, S.slide - 1);
    if (window.Snd) Snd.tap();
    this.render();
  },
  replay() {
    const S = this.S; if (!S) return;
    this._clear();
    S.slide = 0; S.auto = true;
    if (window.Snd) Snd.click();
    this.render();
    this._schedule();
  },
  goSlide(i) {
    const S = this.S; if (!S) return;
    S.auto = false; this._clear();
    S.slide = Math.max(0, Math.min(this.slides(S.sit).length - 1, i));
    if (window.Snd) Snd.tap();
    this.render();
  },

  /* ---------- 대본 빈칸 ---------- */
  pick(turn, ci) {
    const S = this.S; if (!S) return;
    const turns = this.ebpTurns(S.sit);
    const tr = turns[turn]; if (!tr) return;
    const chips = tr.chips || [];
    const chip = chips[ci]; if (!chip) return;
    if (S.filled[turn] >= 0) return;
    if (!chip.ok) {
      S.wrong = turn + ':' + ci;
      S.fb = chip.fb || '다시 생각해 봐요.';
      if (window.Snd) Snd.err();
      this.render();
      this._later(() => { if (this.S !== S) return; S.wrong = null; this.render(); }, 1300);
      return;
    }
    S.filled[turn] = ci;
    S.wrong = null;
    S.fb = '';
    S.sayMsg = '';
    if (window.Snd) Snd.ok();
    if (this.allFilled()) {
      S.fb = ''; S.sayMsg = '';
      if (window.Snd) Snd.ping();
      this.render();
      const b = document.getElementById('pvSayBtn');
      if (b) { try { b.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }
      return;
    }
    this.render();
  },
  allFilled() {
    const S = this.S; if (!S) return false;
    return S.filled.every(v => v >= 0);
  },
  scriptText() {
    const S = this.S; if (!S) return '';
    const turns = this.ebpTurns(S.sit);
    return turns.map((tr, i) => {
      const chip = tr.chips[S.filled[i] >= 0 ? S.filled[i] : -1];
      const word = chip ? chip.t : tr.blank;
      return tr.pre + word + tr.post;
    }).join('');
  },

  /* ---------- 🔊 읽어 주기 (speechSynthesis 미지원 시 안전 폴백) ---------- */
  say() {
    const S = this.S; if (!S) return;
    if (!this.allFilled()) {
      S.sayMsg = '빈칸을 다 채우면 소리로 읽어 줄 수 있어요.';
      if (window.Snd) Snd.tap();
      this.render();
      return;
    }
    const text = this.scriptText();
    let spoke = false;
    try {
      if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance !== 'undefined' && typeof window.speechSynthesis.speak === 'function') {
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR'; u.rate = 0.9; u.pitch = 1.0;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        spoke = true;
      }
    } catch (e) { spoke = false; }
    S.spoke = spoke;
    S.sayMsg = spoke
      ? '🔊 이렇게 말해요 — “' + text + '” · 선생님과 함께 따라 말해 봐요.'
      : '이 기기에서는 소리를 읽어 줄 수 없어요. 대신 선생님과 함께 소리 내어 읽어 봐요.';
    if (window.Snd) Snd.ok();
    this.render();
  },

  /* ---------- 그리기 ---------- */
  render() {
    const S = this.S; if (!S) return;
    const m = document.getElementById('sitModal'); if (!m) return;
    const sit = S.sit, eb = S.ebp;
    const slides = this.slides(sit), n = slides.length;
    const cur = slides[S.slide] || { tag: '', cap: '' };
    const dots = slides.map((s, i) => `<button class="pv-dot ${i === S.slide ? 'on' : ''} ${i < S.slide ? 'past' : ''}" onclick="PV11.goSlide(${i})" aria-label="${i + 1}번 장 ${esc(s.tag || '')}">${i + 1}</button>`).join('<i class="pv-dot-ar" aria-hidden="true">›</i>');
    const inner = this.slidePhone(S, S.slide);
    m.innerHTML = `<div class="clue-zoom pv-zoom" id="pvZoom" role="dialog" aria-modal="true" aria-label="전화 화면 미리보기와 통화 대본" onclick="if(event.target===this)PV11.close()">
      <div class="clue-zoom-in pv-in">
        <div class="clue-zoom-bar">
          <span class="cz-tag">📱 전화 걸기 전 · 1인칭 미리보기</span>
          <button class="cz-x" onclick="PV11.close()" aria-label="닫기">✕</button>
        </div>
        <div class="pv-scroll">
          <div class="pv-top">
            <div class="pv-phone-wrap">${phoneShell(inner, { id: 'pvScreen', cls: 'pv-phone', scrCls: 'dark' })}</div>
            <div class="pv-info">
              <div class="pv-steps">${dots}</div>
              <div class="pv-tag">${S.slide + 1}/${n} · ${esc(cur.tag || '')}</div>
              <div class="pv-cap">${esc(cur.cap || '')}</div>
              <div class="pv-ctrl">
                <button class="pv-nav" id="pvPrev" onclick="PV11.prev()" ${S.slide === 0 ? 'disabled' : ''}>‹ 이전</button>
                <button class="pv-nav next" id="pvNext" onclick="PV11.next()" ${S.slide >= n - 1 ? 'disabled' : ''}>다음 장 →</button>
                <button class="pv-nav replay" id="pvReplay" onclick="PV11.replay()">↺ 다시 보기</button>
              </div>
              <div class="pv-tip">전화 화면을 먼저 봐요. <b>이 순서대로</b> 말하면 돼요.</div>
            </div>
          </div>
          ${this.scriptHtml(S)}
        </div>
        <button class="clue-zoom-close" id="pvClose" onclick="PV11.close()">닫고 전화 걸기 →</button>
      </div>
    </div>`;
  },

  slidePhone(S, i) {
    const sit = S.sit, ph = sit.phone || {};
    const c = ph.caller || { name: '실습 담당 선생님', num: '031-712-5620', av: '선', sub: '연락처에 저장된 번호' };
    const time = ph.time || '8:51', batt = ph.batt == null ? 70 : ph.batt;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    if (i === 0) {
      return `${phStatus(time, batt)}<div class="callscr dialer pv-dialer">
        <div class="cs-top" style="padding-top:3%"><b class="cs-name">전화 걸기</b></div>
        <div class="cs-dialnum empty">번호를 눌러요</div>
        <div class="cs-pad">${keys.map(k => `<span class="cs-key pv-key">${k}</span>`).join('')}</div>
        <div class="cs-dialrow"><span class="cs-ddel" style="visibility:hidden">⌫</span><span class="cs-dcall pv-dcall">📞</span><span class="cs-ddel">⌫</span></div>
        <div class="cs-dialhint">키패드로 번호를 눌러요</div>
      </div>`;
    }
    if (i === 1) {
      const num = String(sit.act.dial || '0317125620');
      const hit = {}; num.split('').forEach(d => { hit[d] = true; });
      return `${phStatus(time, batt)}<div class="callscr dialer pv-dialer">
        <div class="cs-top" style="padding-top:3%"><b class="cs-name">전화 걸기</b><span class="cs-num">${esc(c.name || '')}</span></div>
        <div class="cs-dialnum">${esc(fmtPhone(num))}</div>
        <div class="cs-pad">${keys.map((k, ki) => `<span class="cs-key pv-key ${hit[k] ? 'hit' : ''}" style="animation-delay:${(ki * 0.09).toFixed(2)}s">${k}</span>`).join('')}</div>
        <div class="cs-dialrow"><span class="cs-ddel" style="visibility:hidden">⌫</span><span class="cs-dcall ring pv-dcall">📞</span><span class="cs-ddel">⌫</span></div>
        <div class="cs-dialhint">번호를 다 누르면 초록색 발신 버튼을 눌러요</div>
      </div>`;
    }
    return callActiveHtml(c, {
      time: time, batt: batt, timer: '00:03', state: '통화 중',
      caption: ph.caption || '여보세요?', captionWho: c.name,
      onSpeaker: 'PV11.noop', onMute: 'PV11.noop', onMemo: 'PV11.noop', onEnd: 'PV11.noop',
    });
  },

  scriptHtml(S) {
    const eb = S.ebp.script || {}, turns = eb.turns || [];
    const lines = turns.map((tr, ti) => {
      const ci = S.filled[ti];
      const chip = ci >= 0 ? (tr.chips || [])[ci] : null;
      const blank = chip
        ? `<b class="sc-word">${esc(chip.t)}</b>`
        : `<span class="sc-blank">빈칸 ${ti + 1}</span>`;
      const chips = chip ? '' : `<div class="sc-chips">${(tr.chips || []).map((c, i) => `<button class="sc-chip ${S.wrong === ti + ':' + i ? 'wrong' : ''}" data-turn="${ti}" data-chip="${i}" onclick="PV11.pick(${ti},${i})">${esc(c.t)}</button>`).join('')}</div>`;
      return `<div class="sc-turn ${chip ? 'on' : ''}">
          <div class="sc-line">${esc(tr.pre || '')}${blank}${esc(tr.post || '')}</div>
          ${chips}
        </div>`;
    }).join('');
    const all = this.allFilled();
    const text = all ? this.scriptText() : '';
    const sayBlock = all
      ? `<div class="sc-full">“${esc(text)}”</div>
         <button class="sc-say" id="pvSayBtn" onclick="PV11.say()">${S.spoke ? '🔊 다시 읽어 주기' : '🔊 이렇게 말해요 (읽어 주기)'}</button>
         ${S.sayMsg ? `<div class="sc-msg" id="pvSayMsg">${esc(S.sayMsg)}</div>` : ''}`
      : '';
    return `<div class="pv-script ${all ? 'done' : ''}" id="pvScript">
        <div class="sc-cap"><span>📝</span><b>${esc(eb.title || '통화 대본 — 빈칸을 채워요')}</b><small>${all ? '3/3 ✓' : ''}</small></div>
        <div class="sc-lines">${lines}</div>
        ${S.fb ? `<div class="sc-msg err" id="pvSayMsg">${esc(S.fb)}</div>` : ''}
        ${sayBlock}
      </div>`;
  },

  noop() { /* 미리보기 화면의 버튼은 장식용 — 아무 일도 하지 않는다 */ },
};
