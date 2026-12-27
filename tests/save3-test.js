/* 🔴🔴 2026-12-16 — [대표님 「어느 순간부터 기록보기의 게임기록이 사라지고
     ★저장이 안되네」]

   재서 알아낸 것 —
     · 기록 37건(19경기)은 ★그대로 있다. 기록 보기도 멀쩡하다.
     · 빠진 것은 ★오늘 친 판 하나뿐이다. 그 판은 ★3명 경기였다.
       「3명 · 3게임 중 1게임 진행 · 1등 이정열」
     · 결과표는 ★나왔다 — 그러니 판은 만들어졌는데 ★안 담겼다.

   ⇒ 이 검사는 ★3명으로 끝까지 쳐서 [끝내기] 를 누르고,
     ★저장칸(localStorage)에 그 판이 ★진짜 들어갔는지 본다.
   ⛔ 화면에 「저장했습니다」가 떠도 저장칸을 봐야 안다. */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['App']);
const { ok, end } = tally();

const KEY = 'cueboard:kv:billiard:app:v1';
const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inc = (t) => all().find((b) => b.textContent.includes(t));
const aria = (re) => all().filter((b) => re.test(b.getAttribute('aria-label') || ''));
/* ⚠ 설정 화면 맨 앞의 「이름을 넣으세요」는 선수 칸이 아니다 */
const nm = () => [...host.querySelectorAll('input')].filter((i) => i.placeholder === '이름');
const pads = () => aria(/누르면 \d+점|누르면 마무리|공격권 넘기기/);
const said = [];
Object.defineProperty(window, 'speechSynthesis', { configurable: true,
  value: { speak(u) { said.push(String(u && u.text || '')); }, cancel() {}, resume() {}, getVoices() { return []; } } });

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
const stored = () => {
  try { return JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
};

(async () => {
  window.localStorage.clear();
  /* 🔴 2026-12-28 — ★로그인하지 않으면 앱이 안 열린다 [대표님 「반드시
        로그인한 경우에만 쓰게 강제해야해」]. 검사도 ★계정을 하나 넣고 연다. */
  window.localStorage.setItem(KEY, JSON.stringify({ me: 'u1', nick: '검사', games: [] }));
  await act(async () => { root.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 180)); });

  /* ════ 0. 3명 · 3게임 ════ */
  console.log('=== 0. 차림 — 3쿠션 · ★3명 · 3게임 ===');
  /* ⚠ 「단판 | 2 | 3 | 5」 는 ★게임 수다. 사람을 늘리려면 ★[＋ 선수 추가] 를 누른다 */
  await click(find('3'), '게임 수 3');
  await click(inc('선수 추가'), '＋ 선수 추가');
  await act(async () => { await new Promise((r) => setTimeout(r, 80)); });
  console.log('  이름 칸', nm().length, '개');
  const names = ['이정열', '권현기', '류승현'];
  for (let i = 0; i < Math.min(3, nm().length); i++) await setV(nm()[i], names[i]);
  await click(find('점수판으로 이동') || inc('점수판'), '점수판');
  await act(async () => { await new Promise((r) => setTimeout(r, 220)); });
  console.log('  번호판', pads().length, '개');
  ok('★3명으로 점수판이 열린다', pads().length === 3);

  /* ════ 1. 1번 선수가 목표를 다 친다 ════ */
  console.log('=== 1. 이정열이 목표를 다 친다 ===');
  const goal = (() => { const m = T().match(/목표\s*(\d+)/); return m ? Number(m[1]) : 15; })();
  console.log('  목표', goal, '점');
  for (let i = 0; i < goal; i++) await click(pads()[0], '이정열 +1');
  await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
  console.log('  말 :', said.slice(-2).join(' / '));

  /* ════ 2. 끝낸다 ════ */
  console.log('=== 2. 끝낸다 ===');
  const end1 = inc('종료') || aria(/종료/)[0];
  if (end1) await click(end1, '종료');
  await act(async () => { await new Promise((r) => setTimeout(r, 90)); });
  console.log('  단추 :', all().map((b) => b.textContent.trim()).filter(Boolean).join(' · ').slice(0, 220));
  const fin = inc('치고 끝내기') || inc('경기 끝내기') || inc('기록하고 끝내기') || inc('끝내기');
  ok('★끝내기 단추가 있다', !!fin);
  if (fin) await click(fin, '끝내기');
  await act(async () => { await new Promise((r) => setTimeout(r, 320)); });

  /* ════ 3. 🔴🔴 ★저장칸에 진짜 들어갔는가 ════ */
  console.log('=== 3. 저장칸을 들여다본다 ===');
  const d = stored();
  console.log('  저장칸 :', d ? `games ${(d.games || []).length}판` : '★비어 있다');
  if (d && d.games && d.games[0]) {
    const g = d.games[0];
    console.log(`  맨 위 판 : ${g.date} · ${(g.players || []).map((p) => `${p.name} ${p.score}`).join(' · ')} · 3명=${(g.players || []).length === 3}`);
  }
  console.log('  화면 :', T().slice(0, 150));
  ok('🔴🔴 ★저장칸에 판이 들어갔다', !!d && Array.isArray(d.games) && d.games.length >= 1);
  ok('🔴 ★3명이 다 담겼다', !!d && !!d.games && !!d.games[0] && (d.games[0].players || []).length === 3);
  ok('⛔ ★「저장하지 못했습니다」 가 ★안 떴다', !T().includes('저장하지 못했습니다'));

  /* ════ 4. 🔴 앱을 ★다시 켜도 남아 있는가 ════ */
  console.log('=== 4. 앱을 다시 켠다 ===');
  await act(async () => { root.unmount(); });
  const root2 = ReactDOM.createRoot(host);
  await act(async () => { root2.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 260)); });
  const tab = inc('기록 보기');
  if (tab) await click(tab, '기록 보기');
  await act(async () => { await new Promise((r) => setTimeout(r, 260)); });
  const t2 = T();
  const cnt = (t2.match(/·\s*(\d+)경기/) || [])[1];
  console.log('  기록 보기 :', cnt ? cnt + '경기' : '(숫자 못 찾음)');
  console.log('  ', t2.slice(t2.indexOf('기록 보기'), t2.indexOf('기록 보기') + 220));
  ok('🔴🔴 ★다시 켜도 기록 보기에 남아 있다', cnt === '1');
  ok('★이정열 이름이 보인다', t2.includes('이정열'));

  end();
})().catch((e) => { console.log('터졌다 —', e.message, e.stack ? e.stack.split('\n').slice(1, 3).join(' | ') : ''); process.exit(1); });
