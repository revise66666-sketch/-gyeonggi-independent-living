/* ============================================================
   실전 6 (F06) · 비 오는 날 안전한 하교·대중교통
   1인칭 동선: 골목 출입구 → 횡단보도 → 버스 정류장 → 지하철역
   ============================================================ */
'use strict';

const F06 = {
  id: 'F06', badge: '⭐ 실전 적용 6', isGeneralization: true, short: '비 그친 뒤 하교',
  title: '비 그친 뒤 안전한 하교·대중교통',
  loc: '학교 후문 골목 · 횡단보도 · 마을버스 · 지하철', time: '오후 8:10', world: 'img/w-f05.jpg',
  intro: {
    situation: '비가 막 그친 밤 8시, 늦은 하굣길이에요. 젖은 골목 출입구에서 배달 오토바이가 빠르게 지나고, 횡단보도·마을버스 정류장·지하철역을 지나요. 어둡고 미끄러우니 더 천천히, 좌우를 확인하며 이동해요.',
    missions: ['골목 출입구에서 멈춰 차가 지나갈 때까지 기다리기', '횡단보도 보행자 신호·좌우 확인하고 건너기', '버스가 완전히 멈춘 뒤 안전 손잡이를 잡고 타기', '지하철 안전선 밖에서 기다렸다가 열차가 완전히 멈춘 뒤 타기'],
  },
  scenes: {
    base: { z: 1, label: '학교 후문 골목 입구',
      hotIds: ['alley', 'route'],
      hotPos: { alley: [52, 52], route: [10, 70] } },
    alley: { img: 'img/f05_alley.jpg', label: '골목 출입구 · 차가 나와요',
      hotIds: ['wait', 'rush', 'cross'],
      hotPos: { wait: [25, 60], rush: [56, 54], cross: [86, 62] } },
    cross: { img: 'img/f05_crosswalk.jpg', label: '횡단보도',
      hotIds: ['light', 'look', 'car', 'go'],
      hotPos: { light: [7, 32], look: [72, 60], car: [55, 42], go: [38, 62] } },
    bus: { img: 'img/st4.jpg', label: '버스 정류장',
      hotIds: ['wait', 'busgo', 'strap'],
      hotPos: { wait: [72, 68], busgo: [30, 55], strap: [30, 55] } },
    subway: { img: 'img/f05_subway.jpg', label: '지하철역 승강장',
      hotIds: ['line', 'train'],
      hotPos: { line: [50, 82], train: [25, 45] } },
    cut_look: { img: 'img/f05_look.jpg', label: '좌우 확인 · 우회전 차 멈춤 확인' },
    cut_bus: { img: 'img/f05_bus.jpg', label: '버스 정류장 · 안전 손잡이 잡고 타기' },
  },

  init(s) {
    s.safety = 70; s.manner = 70;
    s.bag = [{ icon: '📄', name: '교통안전 안내', sub: '골목 출입구 좌우 살피기 · 횡단보도 신호 확인 · 버스 완전 정차 · 지하철 안전선 밖 대기' }];
    s.routeSeen = false; s.waited = false; s.rushed = false; s.crossed = false; s.light = false; s.looked = false;
    s.busStopped = false; s.busTried = false; s.bus = false; s.line = false; s.train = false;
    s.mistakes = []; s.route = [];
    this._fin = false;
  },
  hud(s) {
    return {
      time: this.time, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.mistakes.length > 0 && !s.train ? 'warn' : (s.train ? 'happy' : 'ok'),
      goals: [
        { t: '골목 출입구에서 차가 지나갈 때까지 기다리기', done: s.waited },
        { t: '횡단보도 신호·좌우 확인 후 건너기', done: s.crossed },
        { t: '버스 완전 정차 후 안전 손잡이 잡고 타기', done: s.bus },
        { t: '지하철 안전선 밖 대기 · 열차 완전 정차 후 탑승', done: s.train },
      ],
    };
  },
  hots(s) {
    return [
      { id: 'alley', x: 52, y: 52, label: '골목 출입구', urgent: s.scene === 'base' && !s.waited },
      { id: 'route', x: 10, y: 70, label: '버스 노선표', done: s.routeSeen },
      { id: 'wait', x: 25, y: 60, label: '멈춰서 기다리기', done: s.waited, urgent: s.scene === 'alley' && !s.waited },
      { id: 'rush', x: 56, y: 54, label: '차 앞으로 뛰어가기', done: false },
      { id: 'cross', x: 86, y: 62, label: '횡단보도로', urgent: s.scene === 'alley' && s.waited, isNew: s.scene === 'alley' && s.waited },
      { id: 'light', x: 7, y: 32, label: '보행자 신호', done: s.light, urgent: s.scene === 'cross' && !s.light },
      { id: 'look', x: 72, y: 60, label: '좌우 살피기', done: s.looked, urgent: s.scene === 'cross' && s.light && !s.looked },
      { id: 'car', x: 55, y: 42, label: '우회전 차', done: false },
      { id: 'go', x: 38, y: 62, label: '건너기', urgent: s.scene === 'cross' && s.light && s.looked && !s.crossed, isNew: s.scene === 'cross' && s.light && s.looked },
      { id: 'busgo', x: 30, y: 55, label: '버스 타러 가기', done: s.bus, urgent: false },
      { id: 'strap', x: 30, y: 55, label: '안전 손잡이 잡고 타기', urgent: s.scene === 'bus' && s.busStopped && !s.bus, isNew: s.scene === 'bus' && s.busStopped },
      { id: 'line', x: 50, y: 82, label: '노란 안전선', done: s.line, urgent: s.scene === 'subway' && !s.line },
      { id: 'train', x: 25, y: 45, label: '다가오는 열차', done: s.train, urgent: s.scene === 'subway' && s.line && !s.train },
    ];
  },
  upd() { SIM.updHud(); SIM.updHot(); },
  allDone(s) { return s.waited && s.crossed && s.bus && s.train; },
  tryFinish() {
    const s = SIM.s;
    if (this.allDone(s) && !this._fin) { this._fin = true; setTimeout(() => { if (SIM.s === s && SIM.ctrl === F06) this.finish(); }, 700); }
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'route') {
      if (!s.routeSeen) {
        s.routeSeen = true; Snd.ok();
        if (!s.bag.some(b => b.name === '버스 노선표')) s.bag.push({ icon: '🚌', name: '버스 노선표', sub: '학교 정문 → 골목 입구 → 큰길 횡단보도 → 중앙 도서관 → 지하철역 3번 출구', pop: true });
        this.upd();
      }
      SIM.zoom('버스 노선표', '우천 시 5분 지연 · 정류소 도착 시각을 확인해요');
    } else if (id === 'alley') {
      SIM.scene('alley'); this.upd(); SIM.flash('골목 출입구에서 배달 오토바이가 빠르게 나와요. 멈춰서 기다려요.', '');
    } else if (id === 'wait' && s.scene === 'alley') {
      if (s.waited) { SIM.flash('차가 지나갔어요. 횡단보도로 가요.', 'good'); return; }
      SIM.dlg({ face: '🚗', who: '골목에서 나오는 차', text: '차가 골목에서 나오고 있어요. 운전자가 나를 보지 못할 수 있어요.', buttons: [
        { t: '차에서 떨어진 안전한 곳에 멈춰 기다린다', pri: true, fn: () => {
          s.waited = true; s.safety = Math.min(100, s.safety + 8); s.route.push('골목 출입구에서 차 기다리기'); this.upd();
          SIM.flash('차가 지나갔어요. 이제 횡단보도로 가요.', 'good'); this.tryFinish();
        } },
        { t: '차 앞으로 빨리 지나간다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('골목 차 앞으로 뛰어 지나감'); this.upd(); SIM.flash('앗! 차 앞으로 지나가면 운전자가 나를 보지 못해요!', 'bad'); } },
      ] });
    } else if (id === 'rush') {
      SIM.dlg({ face: '🚗', who: '골목에서 나오는 차', text: '차 앞으로 지나가면 위험해요. 비 오는 날은 더 미끄럽고 시야도 좁아요.', buttons: [
        { t: '차 앞으로 뛰어간다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('골목 차 앞으로 뛰어 지나감'); this.upd(); SIM.flash('앗! 차 앞으로 지나가면 안 돼요. 멈춰서 기다려요.', 'bad'); } },
        { t: '멈춰서 기다린다', pri: true, fn: () => { this.onHot('wait'); } },
      ] });
    } else if (id === 'cross' && s.scene === 'alley') {
      if (!s.waited) { SIM.flash('먼저 차가 지나갈 때까지 기다려요.', ''); return; }
      SIM.scene('cross'); this.upd(); SIM.flash('횡단보도에 도착했어요. 신호와 좌우를 확인해요.', 'good');
    } else if (id === 'light') {
      if (s.light) { SIM.flash('보행자 신호는 초록불이에요.', 'good'); return; }
      SIM.dlg({ face: '🚦', who: '보행자 신호', text: '보행자 신호등을 확인해요.', buttons: [
        { t: '초록불이 켜진 것을 확인한다', pri: true, fn: () => { s.light = true; s.safety = Math.min(100, s.safety + 4); this.upd(); SIM.flash('보행자 신호 초록불 ✓ 이제 좌우를 살펴요.', 'good'); } },
        { t: '빨간불일 때 건넌다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('보행자 신호가 빨간불일 때 건너려 함'); this.upd(); SIM.flash('빨간불에는 건너면 안 돼요! 초록불이 될 때까지 기다려요.', 'bad'); } },
      ] });
    } else if (id === 'look') {
      SIM.dlg({ face: '👀', who: '횡단보도 앞', text: '왼쪽 → 오른쪽을 살펴요. 우회전하는 차와 배달 오토바이가 보여요.', buttons: [
        { t: '우회전 차가 멈춘 것(차와 눈 마주침)을 확인한다', pri: true, fn: () => { s.looked = true; s.safety = Math.min(100, s.safety + 6); s.route.push('횡단보도 앞 좌우 확인'); this.upd(); SIM.flash('좌우 확인 완료 ✓ 우회전 차가 멈췄어요.', 'good'); SIM.cut('cut_look', 2200); } },
        { t: '차가 알아서 멈출 거예요', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('차가 멈출 것이라 생각하고 확인 없이 건넘'); this.upd(); SIM.flash('운전자가 나를 못 볼 수 있어요. 차와 눈이 마주친 것을 확인해요.', 'bad'); } },
      ] });
    } else if (id === 'car') {
      SIM.dlg({ face: '🚙', who: '우회전 차', text: '우회전 차가 다가오고 있어요.', buttons: [
        { t: '차 앞으로 먼저 건넌다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('우회전 차 앞으로 먼저 건넘'); this.upd(); SIM.flash('차 앞으로 건너면 안 돼요! 차가 멈춘 것을 확인하고 건너요.', 'bad'); } },
        { t: '차가 멈출 때까지 기다린다', pri: true, fn: () => { this.upd(); SIM.flash('차가 멈췄어요. 이제 좌우를 다시 확인해요.', 'good'); } },
      ] });
    } else if (id === 'go') {
      if (!s.light || !s.looked) { SIM.dlg({ face: '💡', who: '횡단보도', text: '먼저 <b>보행자 신호</b>와 <b>좌우</b>를 확인해요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      s.crossed = true; s.manner = Math.min(100, s.manner + 4); SIM.scene('bus'); this.upd(); SIM.flash('안전하게 건넜어요. 버스 정류장에 도착했어요.', 'good'); SIM.cut('cut_bus', 2400); this.tryFinish();
    } else if (id === 'wait' && s.scene === 'bus') {
      if (s.busStopped) { SIM.flash('버스가 완전히 멈췄어요. 안전 손잡이를 잡고 타요.', 'good'); return; }
      SIM.dlg({ face: '🚌', who: '마을버스 기사님', text: '버스가 정류장으로 들어와요. 아직 움직이고 있어요. 완전히 멈추면 타세요.', buttons: [
        { t: '차량 통로 밖에서 완전히 멈출 때까지 기다린다', pri: true, fn: () => { s.busStopped = true; s.safety = Math.min(100, s.safety + 6); s.route.push('버스 완전 정차까지 기다림'); this.upd(); SIM.flash('버스가 완전히 멈췄어요! 이제 안전 손잡이를 잡고 타요.', 'good'); } },
        { t: '문 쪽으로 먼저 뛰어간다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('움직이는 버스 문 쪽으로 뛰어감'); this.upd(); SIM.flash('움직이는 버스 가까이 가지 않아요! 완전히 멈출 때까지 기다려요.', 'bad'); } },
      ] });
    } else if (id === 'busgo') {
      if (s.bus) { SIM.flash('이미 버스를 탔어요.', 'good'); return; }
      if (!s.busStopped) { SIM.dlg({ face: '🚌', who: '버스 정류장', text: '아직 버스가 움직여요! 완전히 멈출 때까지 기다려요.', buttons: [{ t: '기다린다', pri: true, fn: () => { this.onHot('wait'); } }] }); return; }
      this.onHot('strap');
    } else if (id === 'strap') {
      if (!s.busStopped) { SIM.flash('먼저 버스가 완전히 멈출 때까지 기다려요.', ''); return; }
      SIM.dlg({ face: '🚪', who: '마을버스 기사님', text: '문이 열렸어요. 손잡이를 잡고 천천히 타세요.', buttons: [
        { t: '안전 손잡이를 두 손으로 잡고 천천히 탄다', pri: true, fn: () => { s.bus = true; s.manner = Math.min(100, s.manner + 6); s.route.push('완전 정차 후 안전 손잡이 잡고 탑승'); SIM.scene('subway'); this.upd(); SIM.flash('버스를 타고 지하철역에 도착했어요.', 'good'); this.tryFinish(); } },
        { t: '손잡이를 잡지 않고 뛰어 오른다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('손잡이 없이 버스에 뛰어오름'); this.upd(); SIM.flash('급정거 때 넘어질 수 있어요! 안전 손잡이를 꼭 잡아요.', 'bad'); } },
      ] });
    } else if (id === 'line') {
      if (s.line) { SIM.flash('이미 안전선 밖으로 물러났어요.', 'good'); return; }
      SIM.dlg({ face: '🚇', who: '지하철 승강장', text: '노란 안전선 바로 앞에 서 있어요. 열차가 들어오고 있어요.', buttons: [
        { t: '안전선 밖으로 한 걸음 물러나 기다린다', pri: true, fn: () => { s.line = true; s.safety = Math.min(100, s.safety + 8); s.route.push('지하철 안전선 밖에서 대기'); this.upd(); SIM.flash('안전선 밖에서 기다려요. 열차가 완전히 멈추면 타요.', 'good'); this.tryFinish(); } },
        { t: '안전선 앞에 그대로 선다', fn: () => { s.safety = Math.max(0, s.safety - 10); s.mistakes.push('지하철 안전선 안쪽에 서 있음'); this.upd(); SIM.flash('열차가 들어올 때 안전선 안쪽은 위험해요! 한 걸음 물러나요.', 'bad'); } },
      ] });
    } else if (id === 'train') {
      if (!s.line) { SIM.dlg({ face: '💡', who: '승강장', text: '먼저 <b>안전선 밖</b>으로 물러나요.', buttons: [{ t: '알겠어요', pri: true }] }); return; }
      SIM.dlg({ face: '🚆', who: '지하철 열차', text: '열차가 들어와요. 아직 움직이고 있어요.', buttons: [
        { t: '열차가 완전히 멈추고 문이 열린 뒤 탄다', pri: true, fn: () => { s.train = true; s.manner = Math.min(100, s.manner + 8); s.route.push('열차 완전 정차 후 탑승'); this.upd(); SIM.flash('열차가 완전히 멈췄어요. 차례대로 타요. 오늘도 안전하게 도착!', 'good'); this.tryFinish(); } },
        { t: '움직이는 열차에 먼저 오른다', fn: () => { s.safety = Math.max(0, s.safety - 12); s.mistakes.push('움직이는 열차에 먼저 오르려 함'); this.upd(); SIM.flash('위험해요! 열차가 완전히 멈춘 뒤에 타요.', 'bad'); } },
      ] });
    }
  },

  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '비 오는 날에도 안전한 하굣길 달인' : n === 1 ? '고쳐서 해낸 하굣길 달인' : '끝까지 해낸 하굣길 도전자';
    const sum = [
      '골목 출입구에서 멈춰 차가 지나갈 때까지 기다렸어요',
      '횡단보도에서 보행자 신호와 좌우(우회전 차·오토바이)를 확인하고 건넜어요',
      '버스가 완전히 멈춘 뒤 안전 손잡이를 잡고 탔어요',
      '지하철 안전선 밖에서 기다렸다가 열차가 완전히 멈춘 뒤 탔어요',
      '버스 노선표로 정류소와 도착 시각을 확인했어요',
      n === 0 ? '실수 없이 한 번에 안전하게 하교했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '안전하게 도착!', sum });
  },
};
window.L02_SIM_CTRL = window.L02_SIM_CTRL || {};
window.L02_SIM_CTRL.F06 = F06;
