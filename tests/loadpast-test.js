/* 🔴 2026-12-22 — [대표님 「★신기록말고도 보관되어있는 ★기존 기록들을
     불러올 수 있도록 해줘」]

   ★ 먼저 쟀다 — 길은 ★이미 있었다. [＋ 기록 보기에서 골라 넣기] 를 누르면
     예전 복식 판까지 다 나온다. 막힌 데가 없었다.
   ⛔ 그런데 기록이 없을 때 화면이 이렇게 말했다 —
       「새 게임을 시작할 때 맨 위에서 이 동우회를 골라야 ★여기에 쌓입니다」
     ⇒ 「★새로 쳐야만 쌓인다」로 읽힌다. 바로 위에 단추가 있는데도.

   이 검사가 보는 것 —
     1) 비어 있는 동우회의 ★단식·복식 양쪽 화면에 [📥 지난 기록 불러오기] 가 뜨는가
     2) 불러올 것이 ★몇 판인지 · ★그중 복식 몇 판인지 적는가
     3) 불러올 것이 ★하나도 없으면 단추를 ★안 띄우는가
     4) 누르면 ★고르는 창이 열리는가
     5) 고르는 창의 ★[전체][단식][복식] 거르개가 제대로 거르는가
     6) ★[모두 고르기] 가 ★보이는 것에만 걸리는가 (복식만 보는데 단식이
        딸려 들어가면 안 된다)
     7) 골라 넣으면 ★복식 화면에 진짜로 나타나는가

   쓰는 법 :  node tests/loadpast-test.js                                    */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['Clubs', 'LoadPast', 'PickGamesSheet', 'seriesBrief', 'clubsOf']);
const { ok, end } = tally();

const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inc = (t) => all().find((b) => b.textContent.includes(t));
const click = async (el, what) => {
  if (!el) throw new Error('못 찾음 — ' + what);
  await act(async () => { el.click(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
};

const mem = (id, name, h3) => ({ id, name, h3, h4: 0, phone: '', role: 'member', status: 'active', linked: false });
const P = (name, score, inn, high, handi, side, won) =>
  ({ memberId: null, name, mid: '', seatKey: 'k' + name + score, score, handicap: handi, inn, high, guest: false, ...(side ? { side, won } : {}) });
const Tm = (members, score, inn, high, handi, win) =>
  ({ name: members.join(' · '), score, handicap: handi, inn, high, c: 0, members, win });
/* ★ 일부러 ★동우회에 안 넣은 채로 둔다 — 「보관되어있는 기존 기록」이다 */
const single = (id, date, a, b) => ({
  id, sport: 'billiard', mode: '3', date, place: '직방', team: false, seriesId: id,
  innings: a[2], done: 1, reached: ['s0'], order: ['s0', 's1'], drew: false, winnerSide: a[0],
  players: [P(a[0], a[1], a[2], a[3], a[4]), P(b[0], b[1], b[2], b[3], b[4])],
});
const dbl = (id, date, m1, s1, m2, s2, inn) => ({
  id, sport: 'billiard', mode: '3', date, place: '직방', team: true, seriesId: id,
  innings: inn, done: 1, reached: ['T0'], order: ['T0', 'T1'], drew: false, winnerSide: m1.join(' · '),
  players: [
    P(m1[0], s1, inn, 3, 12, m1.join(' · '), true), P(m1[1], s1, inn, 3, 12, m1.join(' · '), true),
    P(m2[0], s2, inn, 2, 12, m2.join(' · '), false), P(m2[1], s2, inn, 2, 12, m2.join(' · '), false),
  ],
  teams: [Tm(m1, s1, inn, 3, 12, true), Tm(m2, s2, inn, 2, 12, false)],
});
const base = () => ({
  me: 'u1', nick: '류승현',
  games: [
    single('s1', '2026-12-02', ['류승현', 12, 40, 3, 12], ['김경석', 9, 40, 2, 12]),
    single('s2', '2026-12-09', ['김경석', 12, 50, 3, 12], ['김선권', 10, 50, 2, 11]),
    dbl('d1', '2026-12-05', ['이성욱', '류승현'], 24, ['김선권', '김경석'], 19, 35),
    dbl('d2', '2026-12-06', ['이성욱', '류승현'], 24, ['김선권', '김경석'], 21, 41),
    dbl('d3', '2026-12-19', ['류승현', '김경석'], 24, ['이성욱', '김선권'], 17, 38),
  ],
  clubs: [{ id: 'c_did', name: '디딤돌', srv: true, owner: true,
    members: [mem('m1', '류승현', 12), mem('m2', '김경석', 12), mem('m3', '이성욱', 15), mem('m4', '김선권', 11)] }],
});

const openClub = async (d) => {
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.Clubs, { data: d, save: () => {}, say: () => {}, openSheet: () => {} })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 140)); });
  await click(inc('디딤돌'), '디딤돌 카드');
};

(async () => {
  const d0 = base();

  /* ════ 1. 비어 있는 동우회 — 단식 쪽 ════ */
  console.log('=== 1. 기록이 없는 동우회 (단식 화면) ===');
  await openClub(d0);
  const t = T();
  console.log('  빈 화면 →', (t.match(/이 기간에 친 기록이 없습니다[\s\S]{0,90}/) || ['(못 찾음)'])[0]);
  ok('단추가 떠 있다', !!inc('지난 기록 불러오기'));
  ok('불러올 판 수를 적는다', t.includes('동우회 없는 기록 5판'));
  ok('그중 복식이 몇 판인지 적는다', t.includes('그중 복식 3판'));
  ok('「새로 쳐야 쌓인다」고만 하지 않는다', !t.includes('골라야 여기에 쌓입니다'));
  ok('새로 치는 길도 함께 알려 준다', t.includes('새로 치실 때는'));

  /* ════ 2. 복식 화면에도 ════ */
  console.log('=== 2. 복식 화면 ===');
  await click(find('복식 0판'), '[복식 0판]');
  const t2 = T();
  ok('복식이 없다고 말한다', t2.includes('복식 기록이 없습니다'));
  ok('복식 화면에도 단추가 있다', !!inc('지난 기록 불러오기'));
  ok('여기서도 판 수를 적는다', t2.includes('동우회 없는 기록 5판') && t2.includes('그중 복식 3판'));

  /* ════ 3. 누르면 고르는 창 ════ */
  console.log('=== 3. 눌러서 창 열기 ===');
  await click(inc('지난 기록 불러오기'), '📥 지난 기록 불러오기');
  const t3 = T();
  ok('고르는 창이 열린다', t3.includes('기록 보기에서 골라 넣기'));
  ok('거르개가 있다', !!find('전체 5') && !!find('단식 2') && !!find('복식 3'));
  ok('처음에는 전부 보인다', (t3.match(/1게임/g) || []).length === 5);
  ok('아직 바뀌는 것이 없다', t3.includes('바뀌는 것이 없습니다') || !!inc('바뀌는 것 없음'));

  /* ════ 4. 거르개 ════ */
  console.log('=== 4. 거르개 ===');
  await click(find('복식 3'), '[복식 3]');
  const t4 = T();
  console.log('  복식만 →', (t4.match(/(복식 · 1게임)/g) || []).length, '줄');
  ok('복식 세 줄만 남는다', (t4.match(/1게임/g) || []).length === 3);
  ok('단식 줄이 사라진다', !t4.includes('2명 · 1게임'));
  ok('[모두 고르기] 글이 바뀐다', !!inc('복식 3판 모두 고르기'));

  await click(find('단식 2'), '[단식 2]');
  const t4b = T();
  ok('단식 두 줄만 남는다', (t4b.match(/1게임/g) || []).length === 2);
  ok('복식 줄이 사라진다', !t4b.includes('복식 · 1게임'));

  /* ════ 5. [모두 고르기] 는 보이는 것에만 ════ */
  console.log('=== 5. 모두 고르기 — 보이는 것에만 걸리는가 ===');
  await click(find('복식 3'), '[복식 3] 로 되돌림');
  await click(inc('복식 3판 모두 고르기'), '복식 3판 모두 고르기');
  const t5 = T();
  console.log('  고른 뒤 →', (t5.match(/\d+경기 넣기|바뀌는 것 없음/) || ['(못 찾음)'])[0]);
  ok('복식 3판만 골라진다', !!inc('3경기 넣기'));
  ok('단식까지 딸려 들어가지 않는다', !inc('5경기 넣기'));
  ok('이제 [모두 풀기] 로 바뀐다', !!inc('모두 풀기'));

  /* 전체로 돌려도 복식 셋만 켜져 있어야 한다 */
  await click(find('전체 5'), '[전체 5]');
  ok('전체로 돌려도 복식 셋만 켜져 있다', !!inc('3경기 넣기'));
  ok('전체에서는 [모두 고르기] 가 다시 나온다', !!inc('5판 모두 고르기'));

  /* ════ 6. 진짜로 넣으면 복식 화면에 나타나는가 ════ */
  console.log('=== 6. 넣고 나서 ===');
  let saved = null;
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.Clubs, { data: d0, save: (n) => { saved = n; }, say: () => {}, openSheet: () => {} }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 140)); });
  await click(inc('디딤돌'), '디딤돌 카드');
  await click(inc('지난 기록 불러오기'), '📥 지난 기록 불러오기');
  await click(find('복식 3'), '[복식 3]');
  await click(inc('복식 3판 모두 고르기'), '복식 3판 모두 고르기');
  await click(inc('3경기 넣기'), '3경기 넣기');
  const dn = ((saved || {}).games || []).filter((g) => g.team && (g.clubIds || []).indexOf('c_did') >= 0);
  const sn = ((saved || {}).games || []).filter((g) => !g.team && (g.clubIds || []).indexOf('c_did') >= 0);
  console.log('  넣은 뒤 → 복식', dn.length, '판 · 단식', sn.length, '판');
  ok('복식 3판이 동우회에 들어간다', dn.length === 3);
  ok('단식은 한 판도 안 들어간다', sn.length === 0);

  /* 그 자료로 다시 열면 복식 화면에 보인다 */
  await openClub(saved);
  const t6 = T();
  ok('단추가 [복식 3판] 으로 바뀐다', !!find('복식 3판'));
  ok('단식은 그대로 0판', !!find('단식 0판'));
  await click(find('복식 3판'), '[복식 3판]');
  const t6b = T();
  ok('복식 기록이 쭉 나온다', t6b.includes('짝 전적') && t6b.includes('24 : 17'));
  ok('빈 화면 단추는 사라진다', !inc('지난 기록 불러오기'));

  /* ════ 7. 불러올 것이 없으면 단추를 안 띄운다 ════ */
  console.log('=== 7. 불러올 것이 없을 때 ===');
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.LoadPast, { n: 0, nt: 0, onPick: () => {} })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
  ok('하나도 없으면 단추가 없다', !inc('지난 기록 불러오기'));
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.LoadPast, { n: 4, nt: 0, onPick: () => {} })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
  const t7 = T();
  ok('복식이 없으면 복식 이야기를 안 한다', t7.includes('동우회 없는 기록 4판') && !t7.includes('그중 복식'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
