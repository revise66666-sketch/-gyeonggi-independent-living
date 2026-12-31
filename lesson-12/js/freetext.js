/* ============================================================
   checkFreeText.js — 자유 입력(타이핑·칩 조립·음성 전사) 정오답 채점 유틸
   · 순수 JavaScript, 외부 API/LLM 없음 → 정적 웹/미니앱에서 100% 동작
   · 입력: (inputText, rule)  /  rule 은 rules.json 의 item.rule
   · 반환: { ok, status, score, hits, missing, violations, message }
       status: 'pass' | 'partial' | 'fail' | 'empty'
   접근성: 음성 전사(STT) 결과나 말풍선 칩 조립 결과(assembleChips)를
           같은 checkFreeText 로 채점한다. (경로만 다르고 기준은 하나)
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FreeTextCheck = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* 한글 수사 → 숫자 (단위가 바로 뒤에 올 때만) */
  var KO_NUM = {
    '열두': '12', '열한': '11', '열': '10', '아홉': '9', '여덟': '8',
    '일곱': '7', '여섯': '6', '다섯': '5', '네': '4', '세': '3', '두': '2', '한': '1'
  };
  /* 숫자로 바꿔도 되는 단위만 (번·일·년·월 제외: ‘세일’, ‘한 번’ 같은 오변환 방지) */
  var NUM_UNIT = '(시|분|장|권|명|쪽|층|개)';
  var JAMO = /[\u3131-\u318E]/;

  function normalizeText(raw) {
    var s = String(raw == null ? '' : raw).normalize('NFC');
    s = s.toLowerCase();
    /* 전각 영숫자 → 반각 */
    s = s.replace(/[\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    });
    /* 시:분 → 시분  (9:20 → 9시20분, 9시 20분과 같은 형태로) */
    s = s.replace(/(\d{1,2})\s*:\s*(\d{2})/g, '$1시$2분');
    /* 1만원·5천원 → 숫자 */
    s = s.replace(/(\d+(?:\.\d+)?)\s*만\s*원/g, function (m, n) { return Math.round(parseFloat(n) * 10000) + '원'; });
    s = s.replace(/(\d+(?:\.\d+)?)\s*천\s*원/g, function (m, n) { return Math.round(parseFloat(n) * 1000) + '원'; });
    /* 한글 수사 + 단위 → 숫자 (네 시 → 4시, 두 장 → 2장, 열 시 → 10시) */
    s = s.replace(new RegExp('(열두|열한|다섯|여섯|일곱|여덟|아홉|열|한|두|세|네)\\s*' + NUM_UNIT, 'g'),
      function (m, w, u) { return KO_NUM[w] + u; });
    /* 구두점·기호 → 공백 (한글·영문·숫자·자모·공백만 남김) */
    s = s.replace(/[^\uAC00-\uD7A3\u3131-\u318Ea-z0-9\s]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  /* 매칭용: 자모 제거 + 3회 이상 반복 음절 축약(네에에에→네) + 모든 공백 제거 */
  function matchForm(norm) {
    var t = norm.replace(/[\u3131-\u318E]/g, '');
    t = t.replace(/([\uAC00-\uD7A3])\1{2,}/g, '$1');
    return t.replace(/\s+/g, '');
  }
  function fz(token) { return matchForm(normalizeText(token)); }

  /* 개인정보 패턴 (기본 켜짐, rule.privacy === false 로 끔) */
  var PRIVACY = [
    { id: 'phone', label: '전화번호', re: /01[016789]\s?\d{3,4}\s?\d{4}/, msg: '전화번호 같은 개인정보는 채팅·입력에 쓰지 않아요.' },
    { id: 'rrd', label: '주민등록번호', re: /\d{6}\s?\d{7}/, msg: '주민등록번호는 입력하지 않아요.' },
    { id: 'longnum', label: '계좌·긴 숫자', re: /\d{8,}/, msg: '계좌번호·비밀번호·인증번호 같은 숫자는 쓰지 않아요.' }
  ];

  function isObj(x) { return x && typeof x === 'object'; }

  function tokenMatch(tok, norm, flat) {
    /* 토큰에 자모가 있으면(예: ㅈㅅ) 공백 유지 norm 에서 찾는다 */
    if (JAMO.test(tok)) return norm.indexOf(normalizeText(tok)) >= 0;
    if (tok.charAt(0) === '/' && tok.lastIndexOf('/') > 0) {
      try {
        var body = tok.slice(1, tok.lastIndexOf('/'));
        var flags = tok.slice(tok.lastIndexOf('/') + 1) || 'i';
        return new RegExp(body, flags).test(flat);
      } catch (e) { return false; }
    }
    var f = fz(tok);
    return !!f && flat.indexOf(f) >= 0;
  }

  function forbiddenHit(fb, norm, flat) {
    var hit = false;
    if (fb.re) {
      try { hit = new RegExp(fb.re, 'i').test(norm) || new RegExp(fb.re, 'i').test(flat); } catch (e) { hit = false; }
    } else if (fb.mode === 'whole') {
      var list = (fb.any || []).map(fz).filter(Boolean);
      if (list.length) {
        /* 전체가 그 토큰(들)만으로 이루어진 경우: "네", "네네" */
        var rest = flat, changed = true;
        while (changed && rest.length) {
          changed = false;
          for (var i = 0; i < list.length; i++) {
            if (rest.indexOf(list[i]) === 0) { rest = rest.slice(list[i].length); changed = true; break; }
          }
        }
        hit = rest.length === 0;
      }
    } else if (fb.mode === 'token') {
      var toks = norm.split(' ');
      hit = (fb.any || []).some(function (w) { return toks.indexOf(normalizeText(w)) >= 0; });
    } else {
      hit = (fb.any || []).some(function (w) { return tokenMatch(w, norm, flat); });
    }
    if (hit && fb.unless && fb.unless.length) {
      if (fb.unless.some(function (u) { return tokenMatch(u, norm, flat); })) hit = false;
    }
    return hit;
  }

  function checkFreeText(input, rule) {
    rule = rule || {};
    var raw = String(input == null ? '' : input);
    var norm = normalizeText(raw);
    var flat = matchForm(norm);
    var minLen = rule.minLen == null ? 2 : rule.minLen;
    var maxLen = rule.maxLen == null ? 200 : rule.maxLen;
    var out = {
      ok: false, status: 'fail', score: 0,
      hits: [], missing: [], violations: [], message: '', flat: flat
    };
    var groups = rule.groups || [];
    var required = groups.filter(function (g) { return !g.optional; });

    /* 0) 빈 입력·길이 */
    if (!flat.length) {
      out.status = 'empty';
      out.missing = required.map(pickMissing);
      out.message = rule.emptyMsg || '내용을 입력해 주세요.';
      return out;
    }
    var tooShort = flat.length < minLen;
    if (flat.length > maxLen) {
      out.status = 'fail';
      out.message = rule.tooLongMsg || ('조금 짧게 줄여 써 보세요. (' + maxLen + '자 이하)');
      return out;
    }

    /* 1) 금지 표현 */
    (rule.forbidden || []).forEach(function (fb) {
      if (forbiddenHit(fb, norm, flat)) {
        out.violations.push({ id: fb.id || 'forbidden', label: fb.label || '하면 안 되는 말', msg: fb.msg || '다시 고쳐 써요.' });
      }
    });
    /* 1-b) 개인정보 패턴 (기본 켜짐) */
    if (rule.privacy !== false) {
      var digits = flat;
      PRIVACY.forEach(function (p) {
        if (p.re.test(digits)) out.violations.push({ id: 'privacy-' + p.id, label: p.label, msg: p.msg });
      });
    }

    /* 2) 의미 그룹 (AND) */
    groups.forEach(function (g) {
      var ok = (g.any || []).some(function (w) { return tokenMatch(w, norm, flat); });
      var item = { id: g.id, label: g.label, hint: g.hint || '', hit: ok, optional: !!g.optional };
      out.hits.push(item);
    });
    var hitReq = out.hits.filter(function (h) { return h.hit && !h.optional; }).length;
    out.missing = out.hits.filter(function (h) { return !h.hit && !h.optional; })
      .map(function (h) { return { id: h.id, label: h.label, hint: h.hint }; });

    /* 3) 판정 */
    if (out.violations.length) {
      out.status = 'fail';
      out.ok = false;
      out.score = Math.min(30, Math.round(100 * hitReq / Math.max(1, required.length)));
      out.message = out.violations[0].msg + ' ' + (out.missing.length ? '빠진 내용: ' + hintsText(out.missing) : '');
      return out;
    }
    if (out.missing.length === 0) {
      out.status = 'pass'; out.ok = true; out.score = 100;
      out.message = rule.passMsg || '정확해요! 꼭 들어가야 할 내용이 모두 들어갔어요.';
      return out;
    }
    if (hitReq > 0) {
      out.status = 'partial'; out.ok = false;
      out.score = Math.min(90, Math.round(100 * hitReq / Math.max(1, required.length)));
      out.message = (rule.partialPrefix || '거의 다 왔어요! ') + '아직 빠진 내용: ' + hintsText(out.missing) + ' 다시 써 보세요.';
      return out;
    }
    out.status = 'fail'; out.ok = false; out.score = 0;
    out.message = tooShort
      ? (rule.tooShortMsg || ('조금 더 자세히 써 보세요. (' + minLen + '자 이상)'))
      : ((rule.failMsg || '다시 확인해요. ') + hintsText(out.missing));
    return out;
  }

  function pickMissing(g) { return { id: g.id, label: g.label, hint: g.hint || '' }; }
  function hintsText(missing) {
    return missing.map(function (m) { return m.hint || m.label; }).join(' / ');
  }

  /* 접근성: 말풍선 칩 조립 → 같은 채점기로 */
  function assembleChips(chips, pickedIdx) {
    return (pickedIdx || chips.map(function (_, i) { return i; }))
      .map(function (i) { return String(chips[i] == null ? '' : chips[i]); }).join(' ');
  }
  function checkChips(rule, chips, pickedIdx) {
    return checkFreeText(assembleChips(chips, pickedIdx), rule);
  }

  return {
    checkFreeText: checkFreeText,
    normalizeText: normalizeText,
    matchForm: matchForm,
    assembleChips: assembleChips,
    checkChips: checkChips
  };
});
