/* 🔴 2026-12-16 — [대표님 「또 기록을 ★해당 동우회기록으로 올릴 수 있어야하고」]

   ⛔ 고치기 전 상태 — 기록 보기의 경기 카드에는 [이름 고치기] 와 [삭제] 뿐이었다.
     동우회를 ★안 고르고 친 판은 그 자리에서 올릴 길이 없었다.

   이 검사가 보는 것 —
     1) 판에서 ★친 분들 이름을 제대로 모으는가 (namesOfMatch)
     2) 명단에 없는 분을 ★올리기 전에 알려 주는 글귀 (missWord)
     3) 올리면 ★꼬리표(clubIds)가 붙고, 명단에 ★그때 수지까지 들어가고,
        선수마다 ★회원 번호(mid)가 붙는가 (takeSeries)
     4) 창을 띄워 ★진짜로 눌러 보기 — 이미 올라간 곳은 ★못 고르게,
        고른 것이 없으면 ★안 올라가게
     5) ★서버에 두 번 올라가지 않게 — cup 은 그대로 두고 clubIds 만 바꾼다

   쓰는 법 :  node tests/clubput-test.js                                      */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['ClubPut', 'namesOfMatch', 'missWord', 'takeSeries', 'clubById', 'memsOf', 'clubsOfGame', 'inClub', 'cupOf']);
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
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
};

/* ════ 밑자료 — 12/16 직방 3명 경기(동우회 없음) · 12/11 교대(디딤돌에 올라감) ════ */
const mem = (id, name, h3) => ({ id, name, h3, h4: 0, phone: '', role: 'member', status: 'joined', linked: false });
const base = () => ({
  me: 'u1',
  games: [
    { id: 'g_free', date: '2026-12-16', mode: '3', sport: 'billiard', place: '직방',
      players: [
        { name: '이정열', handicap: 18, score: 18, inn: 27, high: 4 },
        { name: '권현기', handicap: 10, score: 6, inn: 26, high: 1 },
        { name: '류승현', handicap: 12, score: 7, inn: 26, high: 2 },
      ] },
    { id: 'g_in', date: '2026-12-11', mode: '3', sport: 'billiard', place: '교대',
      clubIds: ['c_did'], cup: ['c_did'],
      players: [
        { name: '한정수', handicap: 12, score: 20, inn: 102, high: 3 },
        { name: '류승현', handicap: 12, score: 36, inn: 102, high: 5 },
      ] },
  ],
  clubs: [
    { id: 'c_did', name: '디딤돌', srv: true, members: [mem('m1', '이정열', 18), mem('m2', '권현기', 10), mem('m3', '류승현', 12)] },
    { id: 'c_yuk', name: '육방회', srv: true, members: [mem('m4', '이정열', 18), mem('m5', '류승현', 12)] },
    { id: 'c_yh', name: '연희 테스트', srv: true, members: [mem('m6', '오연희', 20)] },
  ],
});
const mFree = { ids: ['g_free'], date: '2026-12-16', key: 'k1' };
const mIn = { ids: ['g_in'], date: '2026-12-11', key: 'k2' };

(async () => {
  /* ════ 1. 친 분들 이름 모으기 ════ */
  console.log('=== 1. 판에서 친 분들 이름 ===');
  const d0 = base();
  const nFree = G.namesOfMatch(d0, mFree);
  console.log('  12/16 →', nFree.join(' · '));
  ok('3명을 모은다', nFree.length === 3);
  ok('이름이 맞다', ['이정열', '권현기', '류승현'].every((n) => nFree.includes(n)));
  ok('없는 판은 빈손', G.namesOfMatch(d0, { ids: ['없는판'] }).length === 0);
  /* 같은 분이 여러 게임에 나와도 ★한 번만 */
  const dup = { ...d0, games: [...d0.games, { ...d0.games[0], id: 'g_free2' }] };
  ok('같은 분을 두 번 세지 않는다', G.namesOfMatch(dup, { ids: ['g_free', 'g_free2'] }).length === 3);

  /* ════ 2. 명단에 없는 분 글귀 ════ */
  console.log('=== 2. 올리기 전 알려 주는 글귀 ===');
  ok('다 있을 때', G.missWord([], 3) === '3명 다 명단에 있음');
  ok('다 없을 때', G.missWord(['가', '나', '다'], 3) === '3명 다 명단에 없음');
  ok('한 분만 없을 때', G.missWord(['권현기'], 3) === '권현기 님이 명단에 없음');
  ok('두 분 없을 때', G.missWord(['권현기', '류승현'], 4) === '권현기·류승현 님이 명단에 없음');
  const long = G.missWord(['가', '나', '다', '라'], 6);
  console.log('  네 분 →', long);
  ok('세 분 넘으면 줄인다', long === '가·나 외 2명이 명단에 없음');

  /* ════ 3. 올리면 꼬리표·명단·수지·회원 번호 ════ */
  console.log('=== 3. 디딤돌이 아닌 ★육방회에 올려 본다 ===');
  const n1 = G.takeSeries(d0, G.clubById(d0, 'c_yuk'), [{ ids: mFree.ids, names: nFree }], true, null);
  const g1 = n1.games.find((g) => g.id === 'g_free');
  ok('꼬리표가 붙었다', G.inClub(g1, 'c_yuk'));
  ok('다른 판은 안 건드린다', !G.inClub(n1.games.find((g) => g.id === 'g_in'), 'c_yuk'));
  const yuk = G.clubById(n1, 'c_yuk');
  console.log('  육방회 명단 →', G.memsOf(yuk).map((x) => `${x.name}(${x.h3})`).join(' · '));
  ok('없던 권현기가 명단에 들어왔다', G.memsOf(yuk).some((x) => x.name === '권현기'));
  ok('그때 쓰던 수지가 함께 들어왔다', (G.memsOf(yuk).find((x) => x.name === '권현기') || {}).h3 === 10);
  ok('이미 있던 분이 둘로 갈라지지 않는다', G.memsOf(yuk).filter((x) => x.name === '류승현').length === 1);
  const mids = (g1.players || []).map((p) => p.mid).filter(Boolean);
  console.log('  붙은 회원 번호', mids.length, '개');
  ok('선수마다 회원 번호가 붙었다', mids.length === 3);
  ok('서버 꼬리표(cup)는 아직 그대로 — 올리는 일은 동기화가 한다', G.cupOf(g1).length === 0);
  ok('이미 올라간 판의 cup 은 안 건드린다', G.cupOf(n1.games.find((g) => g.id === 'g_in')).join() === 'c_did');

  /* 두 곳에 잇따라 올려도 둘 다 남는가 */
  const n2 = G.takeSeries(n1, G.clubById(n1, 'c_yh'), [{ ids: mFree.ids, names: nFree }], true, null);
  const g2 = n2.games.find((g) => g.id === 'g_free');
  console.log('  두 곳 올린 뒤 꼬리표 →', G.clubsOfGame(g2).join(' · '));
  ok('두 동우회에 다 올라간다', G.inClub(g2, 'c_yuk') && G.inClub(g2, 'c_yh'));
  ok('연희 테스트 명단에 3명이 더해졌다', G.memsOf(G.clubById(n2, 'c_yh')).length === 4);

  /* ════ 4. 창을 띄워 진짜로 눌러 본다 ════ */
  console.log('=== 4. 동우회 고르는 창 ===');
  let got = null, closed = 0;
  await act(async () => {
    root.render(React.createElement(G.ClubPut, {
      data: d0, m: mFree, onClose: () => { closed++; }, onPut: (ids) => { got = ids; },
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t = T();
  ok('물음이 떠 있다', t.includes('어느 동우회에 올릴까요'));
  ok('친 분들을 적어 준다', t.includes('이정열') && t.includes('권현기'));
  ok('동우회 셋이 다 보인다', t.includes('디딤돌') && t.includes('육방회') && t.includes('연희 테스트'));
  ok('디딤돌은 3명 다 명단에 있다고 적는다', t.includes('3명 다 명단에 있음'));
  ok('육방회는 권현기가 없다고 적는다', t.includes('권현기 님이 명단에 없음'));
  ok('연희 테스트는 3명 다 없다고 적는다', t.includes('3명 다 명단에 없음'));
  ok('아직 명단 안내는 안 뜬다', !t.includes('함께 명단에 넣습니다'));

  /* 아무것도 안 고르고 올리기 — ★빈손으로 넘어가야 한다 (부르는 쪽이 막는다) */
  await click(find('올리기'), '올리기');
  console.log('  안 고르고 누름 →', JSON.stringify(got));
  ok('고른 것이 없으면 빈손으로 넘긴다', Array.isArray(got) && got.length === 0);

  /* 육방회를 고른다 */
  got = null;
  await click(inc('육방회'), '육방회 줄');
  const t2 = T();
  ok('고르면 명단 안내가 뜬다', t2.includes('함께 명단에 넣습니다'));
  await click(find('올리기'), '올리기');
  console.log('  육방회 고르고 누름 →', JSON.stringify(got));
  ok('고른 동우회만 넘어온다', got && got.length === 1 && got[0] === 'c_yuk');

  /* 두 곳을 고른다 */
  got = null;
  await click(inc('연희 테스트'), '연희 테스트 줄');
  await click(find('올리기'), '올리기');
  console.log('  두 곳 고르고 누름 →', JSON.stringify(got));
  ok('두 곳이 다 넘어온다', got && got.length === 2 && got.includes('c_yuk') && got.includes('c_yh'));

  /* 다시 누르면 풀린다 */
  got = null;
  await click(inc('연희 테스트'), '연희 테스트 줄 다시');
  await click(find('올리기'), '올리기');
  ok('다시 누르면 풀린다', got && got.length === 1 && got[0] === 'c_yuk');

  /* 그냥 두기 */
  await click(find('그냥 두기'), '그냥 두기');
  ok('그냥 두기는 창을 닫는다', closed === 1);

  /* ════ 5. 이미 올라간 판 ════ */
  console.log('=== 5. 이미 디딤돌에 올라간 판 ===');
  got = null;
  /* ⚠ 앱에서는 창을 닫으면 ★부품이 내려간다. 검사도 같게 — 안 그러면
        앞서 골라 둔 것이 남아 ★엉뚱한 것을 재게 된다 (실제로 그랬다) */
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.ClubPut, {
      data: d0, m: mIn, onClose: () => {}, onPut: (ids) => { got = ids; },
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t3 = T();
  ok('이미 올라가 있다고 적는다', t3.includes('이미 올라가 있음'));
  await click(inc('디딤돌'), '디딤돌 줄');
  await click(find('올리기'), '올리기');
  console.log('  이미 올라간 곳을 누르고 올리기 →', JSON.stringify(got));
  ok('이미 올라간 곳은 못 고른다', Array.isArray(got) && got.length === 0);

  /* ════ 5-나. 🔴 2026-12-28 — 내 폰에만 있는 판 ════
     [대표님 「기록보기에는 12/27 어제 김경석하고 기록은 있지만 ★동우회엔
      안올라가 있어」 — 그런데 창에는 ★「이미 올라가 있음」이 떠 있었다]
     ⛔ 꼬리표(clubIds)만 보고 적어서, ★서버에 안 간 판도 올라간 것처럼 보였다.
        대표님은 올린 줄 아셨는데 ★다른 분들 화면에는 없었다. */
  console.log('=== 5-나. 내 폰에만 있고 서버엔 안 간 판 ===');
  const dm = base();
  /* 꼬리표는 붙었는데 ★cup(서버 꼬리표)이 없다 — 올리다 막힌 꼴 */
  dm.games = dm.games.map((g) => g.id === 'g_free' ? { ...g, clubIds: ['c_did'], cup: [] } : g);
  got = null;
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.ClubPut, {
      data: dm, m: mFree, onClose: () => {}, onPut: (ids) => { got = ids; },
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const tm = T();
  console.log('  디딤돌 줄 →', (tm.match(/디딤돌[\s\S]{0,34}/) || ['(못 찾음)'])[0]);
  ok('⛔ 「이미 올라가 있음」이라고 안 한다', !tm.includes('이미 올라가 있음'));
  ok('내 폰에만 있다고 사실대로 적는다', tm.includes('이 폰에만 있음'));
  ok('아직 서버에 안 갔다고 알려 준다', tm.includes('아직 서버에 안 갔습니다'));
  await click(inc('디딤돌'), '디딤돌 줄');
  await click(find('올리기'), '올리기');
  console.log('  눌러 본 결과 →', JSON.stringify(got));
  ok('그 줄은 못 고른다 — 다시 올리는 길은 띠에 있다', Array.isArray(got) && got.length === 0);

  /* ════ 6. 동우회가 하나도 없을 때 ════ */
  console.log('=== 6. 동우회가 없을 때 ===');
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.ClubPut, {
      data: { ...d0, clubs: [] }, m: mFree, onClose: () => {}, onPut: () => {},
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
  const t4 = T();
  ok('동우회가 없다고 말한다', t4.includes('동우회가 없습니다'));
  ok('올릴 데가 없으면 [올리기] 를 안 보여 준다', !find('올리기'));
  ok('그래도 나갈 길은 있다', !!find('그냥 두기'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
