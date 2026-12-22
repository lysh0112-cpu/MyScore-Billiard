/* 🔴 2026-12-22 — [대표님 「동우회로 들어가서 단식과는 별도로 ★복식버튼을 누르면
     기록들이 쭉 나오게 해줄래. ★복식기록 넣기는 있는데 어떻게 작동되는지 모르겠어.
     단식기록과 복식기록 ★조회버튼을 따로 만들어줘바」
     「팀구성은 계속 바뀌거든.. ★짝전적은 필요할듯.」]

   ⛔ 전에 있던 [복식도 넣기] 가 왜 못 쓰는 단추였나 —
     ① 맨 아래 회색 경고문 끝의 ★11px 알약이라 보이지 않았다
     ② 하는 일이 복식을 ★보여 주는 것이 아니라 ★단식 표에 섞는 것이었다
        ⇒ 복식 점수는 ★편이 낸 것이라 한 사람 에버로 나누면 ★부풀려진다

   이 검사가 보는 것 —
     1) 단식 4판 · 복식 3판인 동우회에서 ★단추에 판 수가 제대로 적히는가
     2) [단식] 에는 ★복식이 안 섞이는가 (에버가 부풀지 않는가)
     3) [복식] 을 누르면 ★사람별 · ★짝 전적 · ★경기 기록이 쭉 나오는가
     4) 승-패 셈이 맞는가 · ★무승부도 세는가
     5) 복식에는 ★에버를 안 적는가
     6) [복식도 넣기] 알약이 ★사라졌는가
     7) 기간을 좁히면 복식도 ★함께 걸러지는가 · 없으면 빈 화면을 말하는가

   쓰는 법 :  node tests/clubdbl-test.js                                     */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['ClubDouble', 'dblGames', 'dblTally', 'pairKey', 'teamWon', 'Clubs']);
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
  await act(async () => { await new Promise((r) => setTimeout(r, 45)); });
};

/* ════ 밑자료 — 단식 4판 · 복식 3판, 모두 디딤돌 ════ */
const mem = (id, name, h3) => ({ id, name, h3, h4: 0, phone: '', role: 'member', status: 'active', linked: false });
const P = (name, score, inn, high, handi, side, won) =>
  ({ memberId: null, name, mid: '', seatKey: 'k' + name, score, handicap: handi, inn, high, guest: false, ...(side ? { side, won } : {}) });
const Tm = (members, score, inn, high, handi, win) =>
  ({ name: members.join(' · '), score, handicap: handi, inn, high, c: 0, members, win });
const single = (id, date, a, b) => ({
  id, sport: 'billiard', mode: '3', date, place: '직방', team: false,
  clubIds: ['c_did'], cup: ['c_did'], innings: a[2], done: 1, reached: ['s0'],
  order: ['s0', 's1'], drew: false, winnerSide: a[0],
  players: [P(a[0], a[1], a[2], a[3], a[4]), P(b[0], b[1], b[2], b[3], b[4])],
});
const dbl = (id, date, m1, s1, m2, s2, inn, drew) => ({
  id, sport: 'billiard', mode: '3', date, place: '직방', team: true,
  clubIds: ['c_did'], cup: ['c_did'], innings: inn, done: drew ? 0 : 1,
  reached: drew ? [] : ['T0'], order: ['T0', 'T1'], drew: !!drew,
  winnerSide: drew ? '' : m1.join(' · '),
  players: [
    P(m1[0], s1, inn, 3, 12, m1.join(' · '), !drew), P(m1[1], s1, inn, 3, 12, m1.join(' · '), !drew),
    P(m2[0], s2, inn, 2, 12, m2.join(' · '), false), P(m2[1], s2, inn, 2, 12, m2.join(' · '), false),
  ],
  teams: [Tm(m1, s1, inn, 3, 12, !drew), Tm(m2, s2, inn, 2, 12, false)],
});
const base = () => ({
  me: 'u1', nick: '류승현',
  games: [
    single('s1', '2026-12-02', ['류승현', 12, 40, 3, 12], ['김경석', 9, 40, 2, 12]),
    single('s2', '2026-12-05', ['이성욱', 15, 44, 4, 15], ['류승현', 11, 44, 3, 12]),
    single('s3', '2026-12-09', ['김경석', 12, 50, 3, 12], ['김선권', 10, 50, 2, 11]),
    single('s4', '2026-12-14', ['류승현', 12, 38, 4, 12], ['이성욱', 13, 38, 3, 15]),
    dbl('d1', '2026-12-05', ['이성욱', '류승현'], 24, ['김선권', '김경석'], 19, 35),
    dbl('d2', '2026-12-06', ['이성욱', '류승현'], 24, ['김선권', '김경석'], 21, 41),
    dbl('d3', '2026-12-19', ['류승현', '김경석'], 24, ['이성욱', '김선권'], 17, 38),
  ],
  clubs: [{ id: 'c_did', name: '디딤돌', srv: true, owner: true,
    members: [mem('m1', '류승현', 12), mem('m2', '김경석', 12), mem('m3', '이성욱', 15), mem('m4', '김선권', 11)] }],
});
const BOUND = ['2026-09-22', '2026-12-22'];

(async () => {
  const d0 = base();

  /* ════ 1. 복식만 골라내는가 ════ */
  console.log('=== 1. 복식만 골라내기 ===');
  const gs = G.dblGames(d0, 'c_did', '3', BOUND);
  console.log('  복식', gs.length, '판 →', gs.map((g) => g.date).join(' · '));
  ok('복식 3판만 집는다', gs.length === 3);
  ok('단식은 한 판도 안 들어온다', gs.every((g) => g.team));
  ok('최근이 맨 위', gs[0].date === '2026-12-19');
  ok('4구로 보면 없다', G.dblGames(d0, 'c_did', '4', BOUND).length === 0);
  ok('기간 밖은 빠진다', G.dblGames(d0, 'c_did', '3', ['2026-12-10', '2026-12-22']).length === 1);

  /* ════ 2. 짝 열쇠 — 자리가 아니라 사람 ════ */
  console.log('=== 2. 짝 열쇠 ===');
  ok('차례가 달라도 같은 짝', G.pairKey(['류승현', '이성욱']) === G.pairKey(['이성욱', '류승현']));
  ok('짝이 다르면 다른 열쇠', G.pairKey(['류승현', '이성욱']) !== G.pairKey(['류승현', '김경석']));

  /* ════ 3. 승-패 셈 ════ */
  console.log('=== 3. 사람별 · 짝별 셈 ===');
  const { people, pairs } = G.dblTally(gs);
  console.log('  사람별 →', people.map((r) => `${r.name} ${r.n}판 ${r.w}-${r.d}-${r.l}`).join(' / '));
  console.log('  짝별   →', pairs.map((r) => `${r.name} ${r.n}판 ${r.w}-${r.d}-${r.l}`).join(' / '));
  const who = (n) => people.find((r) => r.name === n) || {};
  ok('류승현 3판 3승', who('류승현').n === 3 && who('류승현').w === 3 && who('류승현').l === 0);
  ok('이성욱 3판 2승 1패', who('이성욱').n === 3 && who('이성욱').w === 2 && who('이성욱').l === 1);
  ok('김경석 3판 1승 2패', who('김경석').n === 3 && who('김경석').w === 1 && who('김경석').l === 2);
  ok('김선권 3판 0승 3패', who('김선권').n === 3 && who('김선권').w === 0 && who('김선권').l === 3);
  ok('사람은 넷뿐', people.length === 4);
  const pr = (n) => pairs.find((r) => r.name === n) || {};
  ok('이성욱·류승현 2판 2승', pr('이성욱 · 류승현').n === 2 && pr('이성욱 · 류승현').w === 2);
  ok('류승현·김경석 1판 1승', pr('류승현 · 김경석').n === 1 && pr('류승현 · 김경석').w === 1);
  ok('짝은 넷', pairs.length === 4);
  ok('판 많은 짝이 위', pairs[0].n >= pairs[pairs.length - 1].n);

  /* ════ 4. 무승부도 센다 ════ */
  console.log('=== 4. 무승부 ===');
  const dd = base();
  dd.games.push(dbl('d4', '2026-12-20', ['류승현', '이성욱'], 20, ['김선권', '김경석'], 20, 44, true));
  const t4 = G.dblTally(G.dblGames(dd, 'c_did', '3', BOUND));
  const r4 = t4.people.find((r) => r.name === '류승현');
  console.log('  무승부 넣은 뒤 류승현 →', `${r4.n}판 ${r4.w}-${r4.d}-${r4.l}`);
  ok('무승부가 한 판으로 센다', r4.n === 4);
  ok('무승부는 승도 패도 아니다', r4.w === 3 && r4.d === 1 && r4.l === 0);
  ok('teamWon 이 무승부에 null 을 준다', G.teamWon({ drew: true, teams: [] }, { win: true }) === null);

  /* ════ 5. 화면 — 사람별 · 짝 전적 · 경기 기록 ════ */
  console.log('=== 5. 복식 화면 ===');
  let opened = null;
  await act(async () => {
    root.render(React.createElement(G.ClubDouble, { gs, me: '류승현', onSheet: (g) => { opened = g; } }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t = T();
  /* 🔴 2026-12-22 — 사람별 표는 ★뺐다 [대표님 「복식게임기록은 사람별 전적은
        필요없는 것 같아」]. 짝이 거의 고정이라 ★짝 전적과 같은 값이 두 번 적혔다. */
  ok('사람별 표는 없앴다', !t.includes('사람별'));
  ok('짝 전적 표가 있다', t.includes('짝 전적'));
  ok('경기 기록이 있다', t.includes('경기 기록'));
  ok('머리글이 승-무-패', t.includes('승-무-패'));
  ok('짝 전적 셈이 보인다', /이성욱 · 류승현\s*2\s*2-0-0/.test(t));
  ok('짝 전적이 보인다', t.includes('이성욱 · 류승현'));
  ok('셈 자체는 그대로 둔다 — 다시 찾으실 수 있게', G.dblTally(gs).people.length === 4);
  ok('판별 점수가 보인다', t.includes('24 : 17') && t.includes('24 : 21') && t.includes('24 : 19'));
  ok('날짜와 요일을 적는다', t.includes('12/19 (토)'));
  ok('이닝과 당구장을 적는다', t.includes('38이닝') && t.includes('직방'));
  ok('복식에는 에버를 안 적는다', !t.includes('에버') || t.includes('에버를 적지 않습니다'));
  ok('왜 에버가 없는지 말해 준다', t.includes('에버를 적지 않습니다'));

  /* 누르면 결과표 */
  await click(inc('24 : 17'), '12/19 경기 줄');
  console.log('  누른 판 →', opened && opened.id);
  ok('경기를 누르면 그 판을 넘긴다', !!opened && opened.id === 'd3');

  /* 이긴 편이 왼쪽 */
  const row = t.slice(t.indexOf('12/19'), t.indexOf('12/19') + 60);
  console.log('  12/19 줄 →', row);
  ok('이긴 편이 왼쪽에 온다', row.indexOf('류승현 · 김경석') < row.indexOf('이성욱 · 김선권'));

  /* ════ 6. 복식이 없을 때 ════ */
  console.log('=== 6. 복식이 없을 때 ===');
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.ClubDouble, { gs: [], me: '류승현', onSheet: () => {}, pastN: 0, pastT: 0, onPick: () => {} })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t6 = T();
  ok('없다고 말해 준다', t6.includes('복식 기록이 없습니다'));
  ok('새로 치는 길을 알려 준다', t6.includes('새로 치실 때는'));
  ok('불러올 것이 없으면 단추를 안 띄운다', !t6.includes('지난 기록 불러오기'));
  ok('빈 표를 안 그린다', !t6.includes('짝 전적'));
  /* 불러올 것이 있으면 ★그 자리에 단추가 선다 (1판-109) */
  let asked = 0;
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.ClubDouble, { gs: [], me: '류승현', onSheet: () => {}, pastN: 5, pastT: 3, onPick: () => { asked++; } })); });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t6b = T();
  ok('불러올 것이 있으면 단추가 뜬다', t6b.includes('지난 기록 불러오기'));
  ok('몇 판인지 적는다', t6b.includes('동우회 없는 기록 5판') && t6b.includes('그중 복식 3판'));
  await click(inc('지난 기록 불러오기'), '📥 지난 기록 불러오기');
  ok('누르면 고르는 창을 부른다', asked === 1);

  /* ════ 7. 동우회 화면 전체 — 단추와 섞임 ════ */
  console.log('=== 7. 동우회 화면에서 눌러 보기 ===');
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.Clubs, { data: d0, save: () => {}, say: () => {}, openSheet: () => {} }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
  await click(inc('디딤돌'), '디딤돌 카드');
  const s = T();
  console.log('  단추 →', (s.match(/단식 \d+판\s*복식 \d+판/) || ['(못 찾음)'])[0]);
  ok('[단식 4판] 이라 적힌다', !!find('단식 4판'));
  ok('[복식 3판] 이라 적힌다', !!find('복식 3판'));
  ok('[복식도 넣기] 알약은 없앴다', !inc('복식도 넣기') && !inc('복식 넣는 중'));
  ok('단식에는 복식이 안 섞인다 — 4판만 센다', /3쿠션 · 4명 · 4판/.test(s));
  ok('단식 표에 에버가 있다', s.includes('에버'));

  await click(find('복식 3판'), '[복식 3판]');
  const s2 = T();
  ok('복식으로 넘어간다', s2.includes('짝 전적') && s2.includes('경기 기록'));
  ok('기간 줄도 복식이라 적는다', /3쿠션 · 복식 3판/.test(s2));
  ok('단식 순위표는 사라진다', !s2.includes('가나다'));

  await click(find('단식 4판'), '[단식 4판]');
  ok('단식으로 되돌아온다', T().includes('가나다') && !T().includes('짝 전적'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
