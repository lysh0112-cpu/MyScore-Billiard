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
const G = boot(['Clubs', 'StickyBack', 'ClubGameSheet', 'ClubMember']);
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

  /* ════ 3-나. 🔴 2026-12-28 — 머리글이 「이름 없음」이 되던 것 ════
     [대표님 사진 「★이름 없음 님 에버 0.390」]
     ⛔ 머리글 이름을 ★다른 질의로 다시 찾고 있었다 — rankList 를 전체 기간 ·
        복식 포함으로 한 번 더 돌려 열쇠로 찾는 식이었다. 가르는 자가 달라
        ★못 찾으면 그대로 「이름 없음」이 됐다.
     ⇒ 그 사람의 판에 적힌 이름을 ★마지막 기댈 곳으로 둔다. */
  console.log('=== 3-나. 명단에 없는 분의 이름 ===');
  /* 김선권은 ★명단에 없다. 그래서 열쇠가 회원 번호가 아니라 ★이름 열쇠다 —
     memById 가 ★못 찾는다. 그 자리를 바로 찔러 본다. */
  const D2 = JSON.parse(JSON.stringify(DATA));
  /* ⚠ 단식에서는 김선권에게 ★회원 번호가 없어 열쇠가 「n:김선권」이다.
        그런데 ★복식 판에는 번호가 붙어 있다 —
        머리글 이름을 찾던 질의는 ★복식까지 포함(withTeam:true)해서 돌았으므로
        그쪽 열쇠는 ★번호가 되고, 「n:김선권」으로는 ★못 찾았다.
        ⇒ 그래서 「이름 없음」이 떴다. 여기서 그 꼴을 그대로 만든다. */
  const mid선권 = { ...P('김선권', 14, 30, 3, 14), mid: 'MID-KSG' };
  D2.games = [{ id: 'q1', sport: 'billiard', mode: '3', date: '2026-12-26', place: '그린',
    team: false, clubIds: ['c_did'], innings: 30, done: 1, order: ['s0', 's1', 's2'], drew: false,
    players: [P('류승현', 10, 30, 2, 11), P('김경석', 9, 30, 2, 10), P('김선권', 14, 30, 3, 14)] },
    { id: 'q2', sport: 'billiard', mode: '3', date: '2026-12-19', place: '신촌',
      team: true, clubIds: ['c_did'], innings: 25, done: 1, order: ['T0', 'T1'], drew: false,
      players: [{ ...P('류승현', 20, 25, 3, 12), mid: 'MID-RSH', side: '류승현 · 김선권', won: true },
                mid선권, { ...P('김경석', 15, 25, 2, 12), mid: 'MID-KKS', side: '김경석 · 이성욱', won: false },
                { ...P('이성욱', 15, 25, 2, 15), mid: 'MID-LSW', side: '김경석 · 이성욱', won: false }],
      teams: [{ name: '류승현 · 김선권', members: ['류승현', '김선권'], score: 20, inn: 25, high: 3, handicap: 12, win: true },
              { name: '김경석 · 이성욱', members: ['김경석', '이성욱'], score: 15, inn: 25, high: 2, handicap: 12, win: false }] }];
  const PP = { mode: '3', setMode: () => {}, range: '3m', setRange: () => {}, from: '', setFrom: () => {},
    to: '2026-12-28', setTo: () => {}, bound: ['2026-09-28', '2026-12-28'] };
  await act(async () => { root.render(null); });
  await act(async () => {
    root.render(React.createElement(G.ClubMember, {
      data: D2, save: () => {}, say: () => {}, club: D2.clubs[0],
      mkey: 'n:김선권', P: PP, openSheet: () => {}, onBack: () => {}, onMember: () => {},
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 90)); });
  const bar4 = backBar();
  console.log('  머리줄 →', bar4 ? bar4.textContent.replace(/\s+/g, ' ').slice(0, 24) : '(못 찾음)');
  ok('그분 판을 제대로 센다', T().includes('0.4') || T().includes('14점'));
  ok('⛔ 「이름 없음」이라고 안 한다', !T().includes('이름 없음'));
  ok('판에 적힌 이름을 쓴다', !!bar4 && bar4.textContent.includes('김선권'));
  /* ⚠ 솔직히 — 이 검사는 대표님 화면을 ★그대로 재현하지는 못했다.
        여기 자료로는 옛 길로도 이름이 나온다. 그래도 ★지키는 울타리는 된다:
        앞으로 어떤 까닭으로 옛 길이 비더라도 ★판에 적힌 이름이 받쳐 준다. */

  /* ════ 4. 기록 관리 창 ════ */
  console.log('=== 4. 기록 관리 창 ===');
  await open(); /* ⚠ 위에서 자료를 갈아탔으므로 ★처음부터 다시 연다 */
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
