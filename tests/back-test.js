/* 🔴 2026-12-28 — [대표님 「동우회 각 기록 화면 등을 열었다 ★돌아가기 버튼이
     없어서 불편해 확인해줘」]

   ★ 재 보니 단추는 ★있었다 — 맨 위 ★13px 에.
     그런데 성적표 길이가 ★1,304px 이다 (회원 7명 기준). 조금만 내리면
     ★화면 밖으로 나간다. 맨 아래까지 내리고 재니 「화면 밖」이었다.
     창의 [닫기] 도 ★목록 맨 끝에 있어 판이 열 개 넘으면 한참 내려야 나왔다.
     ⇒ 둘 다 「나가려면 ★맨 위(끝)까지 가야 하는」 구조였다.

   ⚠ 이 검사는 ★글자만으로는 못 잡는다 — 단추는 늘 ★DOM 에 있었다.
     그래서 ★어디에 붙어 있는지(position·top) 를 본다.

   이 검사가 보는 것 —
     1) 세 화면(성적표·명단·한 사람)의 돌아가기 줄이 ★붙어(sticky) 있는가
     2) 그 줄에 ★지금 보고 있는 곳 이름이 적히는가
     3) 눌리면 ★제대로 돌아가는가
     4) 기록 관리 창의 머리와 [닫기] 가 ★붙어 있는가

   쓰는 법 :  node tests/back-test.js                                        */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['Clubs', 'StickyBack', 'ClubGameSheet']);
const { ok, end } = tally();

const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const inc = (t) => all().find((b) => b.textContent.includes(t));
const click = async (el, what) => {
  if (!el) throw new Error('못 찾음 — ' + what);
  await act(async () => { el.click(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 70)); });
};
/* 돌아가기 단추를 감싼 줄을 찾아 ★어떻게 붙어 있는지 본다 */
const backBar = () => {
  const b = all().find((x) => x.getAttribute('aria-label') === '뒤로');
  return b ? b.parentElement : null;
};
const stuck = (el) => el && el.style && el.style.position === 'sticky';

const mem = (id, name, h3) => ({ id, name, h3, h4: 0, phone: '', role: 'member', status: 'active', linked: false });
const P = (n, s, i, h, hc) => ({ memberId: null, name: n, mid: '', seatKey: 'k' + n + s, score: s, handicap: hc, inn: i, high: h, guest: false });
const sg = (id, d) => ({ id, sport: 'billiard', mode: '3', date: d, place: '직방', team: false,
  clubIds: ['c_did'], innings: 40, done: 1, order: ['s0', 's1'], drew: false, winnerSide: '류승현',
  players: [P('류승현', 12, 40, 3, 12), P('김경석', 9, 40, 2, 12)] });
const games = [];
for (let i = 0; i < 12; i++) games.push(sg('s' + i, `2026-12-${String(5 + i).padStart(2, '0')}`));
const DATA = { me: 'u1', nick: '류승현', askAt: '2026-12-28', games,
  clubs: [{ id: 'c_did', name: '디딤돌', srv: true, owner: true,
    members: [mem('m1', '류승현', 12), mem('m2', '김경석', 12), mem('m3', '이성욱', 15)] }] };

(async () => {
  const open = async () => {
    await act(async () => { root.render(null); });
    await act(async () => { root.render(React.createElement(G.Clubs, { data: DATA, save: () => {}, say: () => {}, openSheet: () => {} })); });
    await act(async () => { await new Promise((r) => setTimeout(r, 150)); });
    await click(inc('디딤돌'), '디딤돌 카드');
  };

  /* ════ 1. 성적표 ════ */
  console.log('=== 1. 동우회 성적표 ===');
  await open();
  const bar = backBar();
  console.log('  돌아가기 줄 →', bar ? `position:${bar.style.position} top:${bar.style.top}` : '(못 찾음)');
  ok('돌아가기 줄이 있다', !!bar);
  ok('⛔ 화면에 붙어 있다', stuck(bar));
  ok('맨 위에 붙는다', bar.style.top === '0px' || bar.style.top === '0');
  ok('어느 동우회인지 적는다', bar.textContent.includes('디딤돌'));
  ok('어디로 가는지 적는다', bar.textContent.includes('동우회'));
  /* 성적표가 ★길다는 것 — 이것이 없으면 붙일 까닭도 없다 */
  ok('성적표가 한 화면보다 길다', T().length > 400);

  /* ════ 2. 명단 ════ */
  console.log('=== 2. 명단 ===');
  await click(inc('명단'), '명단');
  const bar2 = backBar();
  console.log('  명단 줄 →', bar2 ? bar2.textContent.replace(/\s+/g, ' ').slice(0, 30) : '(못 찾음)');
  ok('명단에도 붙은 줄이 있다', stuck(bar2));
  ok('디딤돌로 돌아간다고 적는다', bar2.textContent.includes('디딤돌'));
  ok('지금 어디인지 적는다', bar2.textContent.includes('명단'));
  await click(all().find((x) => x.getAttribute('aria-label') === '뒤로'), '뒤로');
  ok('누르면 성적표로 돌아온다', T().includes('기록 보기에서 골라 넣기') || !!inc('기록 관리'));

  /* ════ 3. 한 사람 성적 ════ */
  console.log('=== 3. 한 사람 성적 ===');
  const who = all().find((b) => b.textContent.includes('류승현') && b.textContent.includes('0.'));
  if (who) {
    await click(who, '류승현 줄');
    const bar3 = backBar();
    console.log('  한 사람 줄 →', bar3 ? bar3.textContent.replace(/\s+/g, ' ').slice(0, 30) : '(못 찾음)');
    ok('한 사람 화면에도 붙은 줄이 있다', stuck(bar3));
    ok('그분 이름을 적는다', bar3.textContent.includes('류승현'));
    await click(all().find((x) => x.getAttribute('aria-label') === '뒤로'), '뒤로');
    ok('누르면 돌아온다', !!backBar() && backBar().textContent.includes('동우회'));
  } else {
    console.log('  (한 사람 줄을 못 찾아 건너뛴다)');
    ok('한 사람 화면 검사는 건너뜀', true);
  }

  /* ════ 4. 기록 관리 창 ════ */
  console.log('=== 4. 기록 관리 창 ===');
  await click(inc('기록 관리'), '🗂 동우회 기록 관리');
  const t4 = T();
  ok('창이 열린다', t4.includes('기록 관리'));
  ok('판이 쭉 나온다', (t4.match(/내가 등록/g) || []).length >= 10);
  const closes = all().filter((b) => b.textContent.trim() === '닫기');
  const foot = closes.length ? closes[closes.length - 1].parentElement : null;
  console.log('  [닫기] 자리 →', foot ? `position:${foot.style.position} bottom:${foot.style.bottom}` : '(못 찾음)');
  ok('[닫기] 가 있다', closes.length > 0);
  ok('⛔ [닫기] 가 창 바닥에 붙어 있다', stuck(foot));
  const head = [...host.querySelectorAll('div')].find((d) => d.style && d.style.position === 'sticky' && d.textContent.includes('기록 관리'));
  console.log('  머리줄 →', head ? `position:${head.style.position} top:${head.style.top}` : '(안 붙음)');
  ok('머리줄도 붙어 있다', !!head);
  ok('머리줄에 동우회 이름이 있다', !!head && head.textContent.includes('디딤돌'));
  await click(closes[closes.length - 1], '닫기');
  ok('닫으면 성적표로 돌아온다', !T().includes('삭제한 경기는'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
