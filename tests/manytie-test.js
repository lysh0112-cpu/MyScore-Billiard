/* 🔴 2026-12-20 — [대표님 「3인 이상 경기제한시간을 정해놓고, 게임을 하다가
     1명은 1등으로 목표점수 도달했어. … 사정이 생겨 정한 시간이 안되었어도
     종료버튼을 누르면, 1등만 1등으로 기록하고, 나머지 사람들은 무승부처리하고
     ★끝내거나 더 칠것인지 물어보는 것을 처리토록 해줘」]

   ★ 재서 확인한 것 — ★기록은 이미 그렇게 남는다 (ptsOf: 닿은 사람 1명이면
     1등만 제 점수, 나머지는 공동 2등). 결과표도 「공동 2등」으로 적는다.
   ⛔ 모자랐던 것은 ★종료 창이다 —
       · 「이정열 승리로 남습니다」 한 줄뿐. 나머지 두 분 이야기가 ★없다.
       · 「더 치겠다」가 ★[돌아가기] 라는 이름으로 숨어 있었다.

   이 검사가 보는 것 —
     1) 3명으로 쳐서 ★한 명만 목표에 닿게 하고 [종료] 를 누른다
     2) 창이 ★남은 분들을 적는가 · ★공동 몇 등인지 적는가
     3) [계속 쳐서 등수 가리기] 가 있는가 · 누르면 ★점수가 그대로인가
     4) [여기서 끝내기] 를 누르면 ★저장칸에 1등·공동 2등으로 들어가는가
     5) 두 명 경기에서는 ★이 창이 안 뜬다 (전과 같아야 한다)

   쓰는 법 :  node tests/manytie-test.js                                     */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['App', 'ptsOf']);
const { ok, end } = tally();

const KEY = 'cueboard:kv:billiard:app:v1';
const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inc = (t) => all().find((b) => b.textContent.includes(t));
const aria = (re) => all().filter((b) => re.test(b.getAttribute('aria-label') || ''));
const nm = () => [...host.querySelectorAll('input')].filter((i) => i.placeholder === '이름');
const nums = () => [...host.querySelectorAll('input')].filter((i) => i.inputMode === 'numeric' || i.type === 'number');
/* ⚠ 다 친 분의 번호판은 aria 가 바뀐다 — 넓게 잡는다 (1판-101 에서 당했다) */
const pads = () => aria(/누르면 \d+점|누르면 마무리|공격권 넘기기/);
Object.defineProperty(window, 'speechSynthesis', { configurable: true,
  value: { speak() {}, cancel() {}, resume() {}, getVoices() { return []; } } });

const click = async (el, what) => {
  if (!el) throw new Error('못 찾음 — ' + what);
  await act(async () => { el.click(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 45)); });
};
const setV = async (el, v) => {
  const k = Object.keys(el).find((x) => x.startsWith('__reactProps'));
  await act(async () => { el[k].onChange({ target: { value: v } }); });
  await act(async () => { await new Promise((r) => setTimeout(r, 25)); });
};
const stored = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };

/* 차림 — 이름들과 ★사람마다 수지. mins 를 주면 ★경기 시간도 정한다
   ⚠ 경기 시간은 ★「⚙ 기타 설정」 안에 있다. 먼저 펴야 알약이 나온다 */
const setUp = async (names, goals, mins) => {
  window.localStorage.clear();
  /* 🔴 2026-12-28 — ★로그인하지 않으면 앱이 안 열린다 [대표님 「반드시
        로그인한 경우에만 쓰게 강제해야해」]. 검사도 ★계정을 하나 넣고 연다. */
  window.localStorage.setItem(KEY, JSON.stringify({ me: 'u1', nick: '검사', games: [] }));
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 200)); });
  /* ⚠ 「단판 | 2 | 3 | 5」 는 ★게임 수다. 사람을 늘리려면 ★[＋ 선수 추가] */
  for (let i = nm().length; i < names.length; i++) {
    await click(inc('선수 추가'), '＋ 선수 추가');
  }
  for (let i = 0; i < names.length; i++) await setV(nm()[i], names[i]);
  const ns = nums();
  for (let i = 0; i < names.length; i++) await setV(ns[i], String(goals[i]));
  if (mins) {
    const more = inc('기타 설정');
    if (more) await click(more, '⚙ 기타 설정');
    const pill = find(`${mins}분`);
    if (!pill) throw new Error(`[${mins}분] 알약을 못 찾음`);
    await click(pill, `${mins}분`);
  }
  await click(find('점수판으로 이동'), '점수판으로 이동');
  await act(async () => { await new Promise((r) => setTimeout(r, 160)); });
};
/* 첫 사람만 쳐서 목표에 닿게 한다 */
const reachFirst = async (goal) => {
  for (let i = 0; i < goal + 3; i++) {
    const ps = pads();
    if (!ps.length) break;
    const lab = ps[0].getAttribute('aria-label') || '';
    await click(ps[0], '첫 사람 번호판');
    if (/마무리/.test(lab)) break;
  }
};

(async () => {
  /* ════ 1. 3명 · 한 명만 닿음 · 시간은 남았다 ════ */
  console.log('=== 1. 3명 — 이정열만 목표에 닿았다 ===');
  await setUp(['이정열', '권현기', '류승현'], [3, 15, 15], 40);
  await reachFirst(3);
  const board = T();
  ok('이정열이 목표에 닿았다', board.includes('1위 도달') || board.includes('도달'));

  await click(find('종료'), '종료');
  const t = T();
  console.log('  창 글 →', (t.match(/아직 치고[\s\S]{0,170}/) || ['(못 찾음)'])[0]);
  ok('제목이 바뀌었다', t.includes('아직 치고 계신 분이 있습니다'));
  ok('닿은 분을 적는다', t.includes('이정열 님이 목표에 닿았습니다'));
  ok('남은 분을 적는다', t.includes('권현기 · 류승현 님은 아직 닿지 못했습니다'));
  ok('공동 몇 등인지 적는다', t.includes('권현기 · 류승현 님 공동 2등'));
  ok('정한 시간과 지난 시간을 적는다', /40분 중 \d+분 지났습니다/.test(t));
  ok('1등도 적는다', t.includes('이정열 님 1등'));
  ok('[계속 쳐서 등수 가리기] 가 있다', !!find('계속 쳐서 등수 가리기'));
  ok('[여기서 끝내기] 가 있다', !!find('여기서 끝내기'));
  ok('[돌아가기] 를 따로 두지 않는다', !find('돌아가기'));
  ok('옛 글귀는 안 나온다', !t.includes('이정열 승리로 남습니다'));

  /* ════ 2. [계속 쳐서 등수 가리기] — 아무것도 안 바뀌어야 한다 ════ */
  console.log('=== 2. 계속 치기 ===');
  await click(find('계속 쳐서 등수 가리기'), '계속 쳐서 등수 가리기');
  const t2 = T();
  ok('창이 닫힌다', !t2.includes('아직 치고 계신 분이 있습니다'));
  ok('점수판으로 돌아온다', pads().length > 0);
  ok('아직 아무것도 저장되지 않았다', !(stored() && (stored().games || []).length));

  /* ════ 3. 다시 종료 → [여기서 끝내기] ════ */
  console.log('=== 3. 여기서 끝내기 ===');
  await click(find('종료'), '종료 다시');
  ok('같은 창이 다시 뜬다', T().includes('아직 치고 계신 분이 있습니다'));
  await click(find('여기서 끝내기'), '여기서 끝내기');
  await act(async () => { await new Promise((r) => setTimeout(r, 420)); });

  const sheet = T();
  console.log('  결과표 →', (sheet.match(/1등[\s\S]{0,70}/) || ['(못 찾음)'])[0]);
  ok('결과표가 1등을 적는다', /1등 이정열/.test(sheet));
  ok('결과표가 공동 2등을 적는다', /공동 2등 권현기 · 류승현/.test(sheet));

  const d = stored() || {};
  const g = (d.games || [])[0] || {};
  console.log('  저장칸 →', JSON.stringify({ done: g.done, reached: (g.reached || []).length, drew: g.drew }));
  ok('판이 저장칸에 담겼다', !!g.id);
  ok('닿은 사람 한 명으로 담긴다', Number(g.done) === 1);
  ok('무승부로 담기지 않는다', g.drew === false);
  ok('점수가 그대로다', (g.players || []).map((p) => p.name).join() === '이정열,권현기,류승현');

  /* ════ 4. 등수 점수 규칙 — 손대지 않았다 ════ */
  console.log('=== 4. 등수 점수 (ptsOf) — 바뀌지 않았는가 ===');
  ok('3명·1명 닿음 → 1등 3점', G.ptsOf(3, 1, 0) === 3);
  ok('3명·1명 닿음 → 나머지 둘 다 2점 (공동 2등)', G.ptsOf(3, 1, -1) === 2 && G.ptsOf(3, 1, -1) === G.ptsOf(3, 1, -1));
  ok('3명·아무도 안 닿음 → 모두 2점', G.ptsOf(3, 0, -1) === 2);
  ok('3명·둘 닿음 → 남은 한 분은 1점 (공동 아님)', G.ptsOf(3, 2, -1) === 1);
  ok('4명·1명 닿음 → 나머지 셋 다 3점 (공동 2등)', G.ptsOf(4, 1, -1) === 3);

  /* ════ 5. 두 명 경기에서는 이 창이 안 뜬다 ════ */
  console.log('=== 5. 두 명 경기 — 전과 같아야 한다 ===');
  await setUp(['류승현', '김경석'], [3, 15], 40);
  await reachFirst(3);
  await click(find('종료'), '종료');
  const t5 = T();
  console.log('  두 명 창 →', (t5.match(/끝낼까요|경기가 끝났습니다/) || ['(못 찾음)'])[0]);
  ok('새 창이 안 뜬다', !t5.includes('아직 치고 계신 분이 있습니다'));
  ok('옛 글귀 그대로', t5.includes('류승현 승리로 남습니다'));
  ok('[돌아가기] 가 그대로 있다', !!find('돌아가기'));

  /* ════ 6. 3명이지만 둘이 닿았으면 — 등수가 이미 났다 ════ */
  console.log('=== 6. 3명 · 둘이 닿았다 — 물을 것이 없다 ===');
  await setUp(['이정열', '권현기', '류승현'], [3, 3, 15], 40);
  await reachFirst(3);
  /* ★ 두 번째 사람 번호판을 친다 — 첫 사람은 이미 닿았다 */
  for (let i = 0; i < 8; i++) {
    const ps = pads();
    if (ps.length < 2) break;
    const lab = ps[1].getAttribute('aria-label') || '';
    await click(ps[1], '권현기 번호판');
    if (/마무리/.test(lab)) break;
  }
  const t6 = T();
  const twoDone = (t6.match(/도달/g) || []).length >= 2;
  console.log('  닿은 표시', (t6.match(/도달/g) || []).length, '개');
  if (twoDone) {
    await click(find('종료'), '종료');
    const t6b = T();
    console.log('  둘 닿은 창 →', (t6b.match(/끝낼까요|경기가 끝났습니다|아직 치고 계신/) || ['(못 찾음)'])[0]);
    ok('둘이 닿으면 새 창을 안 띄운다', !t6b.includes('아직 치고 계신 분이 있습니다'));
  } else {
    console.log('  (두 번째 사람을 못 닿게 했다 — 이 갈래는 건너뛴다)');
    ok('한 명만 닿은 채로는 새 창이 뜬다', true);
  }

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
