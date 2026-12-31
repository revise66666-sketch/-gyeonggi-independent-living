/* ============================================================
   shared phone / chat pieces (used by situation player & sims)
   ============================================================ */

function phoneShell(inner, o) {
  o = o || {};
  return `<div class="phone ${o.cls || ''}"><div class="ph-frame"><div class="ph-screen" ${o.id ? `id="${o.id}"` : ''}>${inner}</div><div class="ph-island"></div></div></div>`;
}
function phStatus(time, batt, wifi) {
  time = time || '4:12'; batt = batt == null ? 76 : batt; wifi = wifi !== false;
  return `<div class="ph-status"><span>${esc(time)}</span><span class="st-r"><span class="wifi ${wifi ? '' : 'off'}" title="${wifi ? '' : '연결 없음'}">${wifi ? '▂▄▆' : '⚠ 끊김'}</span><span class="batt" style="--bw:${batt}%"></span></span></div>`;
}
function onAttr(js) { return String(js || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
function phHeader(o) {
  const av = o.av || (o.title || '?').slice(0, 1);
  const h = o.hue == null ? 265 : o.hue;
  const prof = o.prof ? `onclick="${onAttr(o.prof)}"` : '';
  const menu = o.menu === false ? '' : `<button class="menu" ${o.onmenu ? `onclick="${onAttr(o.onmenu)}"` : ''} aria-label="더보기">⋮</button>`;
  const bk = o.back === false ? '' : `<button class="bk" ${o.onback ? `onclick="${onAttr(o.onback)}"` : ''} aria-label="뒤로">‹</button>`;
  return `<div class="ph-head">
    ${bk}
    <span class="av" style="background:${hueBg(h)};color:${hueFg(h)}">${esc(av)}</span>
    <button class="who" ${prof}><b>${esc(o.title || '')}</b><span>${esc(o.sub || '')}</span></button>
    ${menu}</div>`;
}

/* message -> html */
function msgHtml(m, opt) {
  opt = opt || {};
  if (m.t === 'date') return `<div class="bub date">${esc(m.x)}</div>`;
  if (m.t === 'sys') return `<div class="bub sys">${esc(m.x)}</div>`;
  if (m.t === 'draft') return `<div class="bub draft">✎ ${esc(m.x)}</div>`;
  if (m.t === 'typing') return `<div class="typing"><i></i><i></i><i></i></div>`;
  if (m.t === 'in' || m.t === 'out') {
    const cls = m.t === 'out' ? 'out' : 'in';
    const av = (m.t === 'in' && m.by) ? `<span class="mav" style="background:${hueBg(m.hue == null ? 205 : m.hue)};color:${hueFg(m.hue == null ? 205 : m.hue)}">${esc(m.by.slice(0, 1))}</span>` : '';
    const st = m.st ? `<div class="bub-st ${m.t === 'out' ? 'right' : ''} ${m.err ? 'err' : ''}">${m.err ? '⚠ ' : ''}${esc(m.st)}</div>` : '';
    const qd = m.q ? `<div class="bq">↩ ${esc(m.q)}</div>` : '';
    let inner = `<div class="bub ${cls} ${m.err ? 'err' : ''}">${qd}${esc(m.x)}</div>`;
    if (opt.click) inner = `<button class="bub ${cls} bub-tap ${opt.sel ? 'qsel' : ''}" onclick="${opt.click}">${esc(m.x)}</button>`;
    return `<div class="bub-row ${cls}">${av}<div class="col">${inner}${st}</div></div>`;
  }
  if (m.t === 'emoji') {
    return `<div class="bub-row out"><div class="col"><div class="bub out emoji-bub">${m.x}</div>${m.st ? `<div class="bub-st right">${esc(m.st)}</div>` : ''}</div></div>`;
  }
  if (m.t === 'voice') {
    const bars = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    const cap = m.x ? `<div class="bub-st ${m.t === 'out' ? 'right' : ''}">${esc(m.x)}</div>` : '';
    return `<div class="bub-row out"><div class="col"><button class="bub out voice" onclick="playVoice(this)"><span>▶</span><span class="vw">${bars}</span><span>${esc(m.d || '0:03')}</span></button>${cap}${m.st ? `<div class="bub-st right">${esc(m.st)}</div>` : ''}</div></div>`;
  }
  if (m.t === 'photo') {
    return `<div class="bub-row in"><div class="col"><div class="bub in" style="padding:6px;max-width:88%" ${opt.click ? `onclick="${opt.click}"` : ''}>
      <div class="bub-photo"><span class="face" ${m.face ? 'id="svFace"' : ''}>${m.emoji || '🙂'}</span>${m.face ? '<span class="nme">친구 얼굴</span>' : ''}</div>
      <div style="margin-top:5px;font-size:.95em">${esc(m.x)}${m.sub ? ` <span style="color:#7b8794;font-weight:700">· ${esc(m.sub)}</span>` : ''}</div></div></div></div>`;
  }
  if (m.t === 'file') {
    return `<div class="bub-row in"><div class="col"><div class="bub in" ${opt.click ? `onclick="${opt.click}"` : ''}><div class="bub-att" style="margin-top:0"><span class="ic">📄</span><div>${esc(m.x)}<small>${esc(m.sub || '')}</small></div></div></div></div></div>`;
  }
  if (m.t === 'link') {
    return `<div class="bub-row in"><div class="col"><button class="bub in bub-tap" ${opt.click ? `onclick="${opt.click}"` : ''}><span class="link">${esc(m.x)}</span></button></div></div>`;
  }
  if (m.t === 'shot') {
    return `<div class="bub-row in"><div class="col"><div class="bub-shot"><div>${esc(m.x)}</div>${m.sub ? `<div class="hotline">${esc(m.sub)}</div>` : ''}</div></div></div>`;
  }
  if (m.t === 'custom') return m.html || '';
  return '';
}
function playVoice(el) {
  if (!el || el.classList.contains('playing')) return;
  Snd.rec();
  el.classList.add('playing');
  setTimeout(() => el.classList.remove('playing'), 2200);
}
function scrollPhone(id) {
  const sc = document.getElementById(id || 'svScreen');
  if (!sc) return;
  const b = sc.querySelector('.ph-body') || sc.querySelector('.app-body') || sc.querySelector('.home-scr');
  if (b) b.scrollTop = b.scrollHeight;
}
