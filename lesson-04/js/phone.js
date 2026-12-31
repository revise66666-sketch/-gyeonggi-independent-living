/* ============================================================
   공용 휴대전화 껍데기 + 계산기 앱 (실전 시뮬레이션 도크)
   ============================================================ */
'use strict';

function phoneShell(inner, o) {
  o = o || {};
  return `<div class="phone ${o.cls || ''}"><div class="ph-frame"><div class="ph-screen" ${o.id ? `id="${o.id}"` : ''}>${inner}</div><div class="ph-island"></div></div></div>`;
}
function phStatus(time, batt, wifi) {
  time = time || '4:12'; batt = batt == null ? 76 : batt; wifi = wifi !== false;
  return `<div class="ph-status"><span>${esc(time)}</span><span class="st-r"><span class="wifi ${wifi ? '' : 'off'}">${wifi ? '▂▄▆' : '⚠ 끊김'}</span><span class="batt" style="--bw:${batt}%"></span></span></div>`;
}
function onAttr(js) { return String(js || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }

/* ---------------- 계산기 앱 ---------------- */
const CALC = {
  entry: '', lhs: null, op: null, result: null, hist: [],
  reset() { this.entry = ''; this.lhs = null; this.op = null; this.result = null; this.hist = []; },
  disp() {
    if (this.result != null) return (Math.round(this.result * 100) / 100).toLocaleString('ko-KR');
    if (this.entry !== '') return Number(this.entry).toLocaleString('ko-KR');
    if (this.lhs != null) return Number(this.lhs).toLocaleString('ko-KR');
    return '0';
  },
  html() {
    const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', 'C', '=', '+'];
    return `${phStatus('4:20', 72, true)}
      <div class="ph-head calc-head"><span class="av" style="background:hsl(25 90% 92%);color:#C2410C">🧮</span><div class="who"><b>계산기</b><span>단위가격 · 거스름돈 확인</span></div></div>
      <div class="calcapp">
        <div class="ca-hist">${this.hist.slice(-2).map(h => `<div>${esc(h)}</div>`).join('')}</div>
        <div class="ca-disp"><small>${this.op ? '계산 중 ' + this.disp() + ' ' + this.op : ''}</small><b id="caDisp">${this.disp()}</b></div>
        <div class="ca-keys">${keys.map(k => `<button class="ca-k ${k === '=' ? 'eq' : ('÷×−+'.indexOf(k) >= 0 ? 'op' : (k === 'C' ? 'cl' : ''))}" onclick="CALC.tap('${k}')">${k}</button>`).join('')}</div>
        <div class="ca-tip">💡 상품 가격 → ÷ → 개수 → =</div>
      </div>`;
  },
  tap(k) {
    Snd.tap();
    if (k === 'C') { this.entry = ''; this.lhs = null; this.op = null; this.result = null; }
    else if (k === '÷' || k === '×' || k === '−' || k === '+') {
      if (this.entry !== '' || this.result != null) { this.lhs = this.result != null ? this.result : Number(this.entry); this.entry = ''; }
      this.op = k; this.result = null;
    } else if (k === '=') {
      if (this.lhs != null && this.op && (this.entry !== '' || this.result != null)) {
        const r = this.result != null ? this.result : Number(this.entry);
        let v = this.lhs;
        if (this.op === '÷') v = r === 0 ? 0 : this.lhs / r;
        else if (this.op === '×') v = this.lhs * r;
        else if (this.op === '−') v = this.lhs - r;
        else if (this.op === '+') v = this.lhs + r;
        this.hist.push(`${Number(this.lhs).toLocaleString('ko-KR')} ${this.op} ${Number(r).toLocaleString('ko-KR')} = ${(Math.round(v * 100) / 100).toLocaleString('ko-KR')}`);
        this.result = v; this.entry = ''; this.op = null; this.lhs = null;
      }
    } else {
      if (this.result != null) { this.entry = ''; this.result = null; this.lhs = null; this.op = null; }
      if (this.entry.length < 8) this.entry = (this.entry === '0' ? '' : this.entry) + k;
    }
    SIM.renderPhone();
  },
};
