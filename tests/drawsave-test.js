/* 🔴🔴 2026-12-06 — [대표님 「무승부로 기록할지... 점수많은 팀이 이긴 것으로
     할지 선택하게 하면 어떨까?」] — ★끝까지 쳐서 ★기록에 남는 것을 본다.

   drawpick-test 는 ★창만 보았다. 이 검사는 ★점수판에서 진짜로 치고,
     [종료] → [○○ 승으로 기록하고 끝내기] 를 눌러
     ★결과표에 승패가 어떻게 적히는지 ★글자로 잰다.
   ⛔ 창이 맞아도 저장이 틀릴 수 있다. 저장까지 봐야 한다. */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['App']);
const { ok, end } = tally();

const KEY = 'cueboard:kv:billiard:app:v1';
const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => host.textContent.replace(/\s+/g, ' ');
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inc = (t) => all().find((b) => b.textContent.includes(t));
const aria = (re) => all().filter((b) => re.test(b.getAttribute('aria-label') || ''));
/* ⚠ 맨 앞에도 ★「이름을 넣으세요」 칸이 하나 더 있다 (선수 칸이 아니다).
      includes('이름') 으로 잡으면 ★그것부터 채워 선수 칸이 빈 채로 남는다 —
      그러면 [점수판으로 이동] 이 ★말없이 안 먹는다 (눌러 보고 알았다) */
const nm = () => [...host.querySelectorAll('input')].filter((i) => i.placeholder === '이름');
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

(async () => {
  window.localStorage.clear();
  /* 🔴 2026-12-28 — ★로그인하지 않으면 앱이 안 열린다 [대표님 「반드시
        로그인한 경우에만 쓰게 강제해야해」]. 검사도 ★계정을 하나 넣고 연다. */
  window.localStorage.setItem(KEY, JSON.stringify({ me: 'u1', nick: '검사', games: [] }));
  await act(async () => { root.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 160)); });

  /* ════ 0. 3쿠션 개인전 둘 · 3판 2선승 ════ */
  console.log('=== 0. 차림 — 3쿠션 · 둘이 단판 ===');
  await setV(nm()[0], '김선권'); await setV(nm()[1], '이성욱');
  /* ⚠ 「단판 | 2 | 3 | 5」 는 ★인원 수다. 3 을 누르면 ★빈 선수 칸이 하나 생겨
        점수판으로 못 넘어간다 (눌러 보고 알았다). ★단판 그대로 둔다 */
  await click(find('점수판으로 이동') || inc('점수판'), '점수판');
  await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
  const pads = () => aria(/누르면 \d+점|누르면 마무리|공격권 넘기기/);
  console.log('  번호판', pads().length, '개');

  /* ════ 1. 아무도 목표에 못 닿게 조금만 친다 ════
        김선권 3점 · 이성욱 5점 — 이성욱이 앞선다 */
  console.log('=== 1. 김선권 3점 · 이성욱 5점 (아무도 목표 못 닿음) ===');
  for (let i = 0; i < 3; i++) await click(pads()[0], '김선권 +1');
  await click(inc('다음'), '다음 선수');
  for (let i = 0; i < 5; i++) await click(pads()[1], '이성욱 +1');

  /* ════ 2. 🔴 [종료] → 고르개가 뜨고 ★이성욱이 미리 골라져 있다 ════ */
  console.log('=== 2. [종료] 를 눌렀다 ===');
  await click(inc('종료'), '종료');
  const labels = all().map((b) => b.textContent.trim());
  console.log('  단추 :', labels.filter(Boolean).join(' · ').slice(0, 170));
  ok('🔴 ★고르개가 뜬다', T().includes('이 판을 어떻게 남길까요'));
  ok('🔴 ★앞선 이성욱이 미리 골라져 있다',
    labels.some((x) => x === '이성욱 승으로 기록하고 끝내기'));
  ok('★[무승부] 알약도 있다', labels.some((x) => x === '무승부'));

  /* ════ 3. 🔴 ★「이성욱 승으로 기록하고 끝내기」 를 누른다 ════ */
  console.log('=== 3. 이성욱 승으로 끝낸다 ===');
  await click(inc('승으로 기록하고 끝내기'), '이성욱 승으로 끝내기');
  await act(async () => { await new Promise((r) => setTimeout(r, 220)); });

  /* ════ 4. 🔴 ★결과표에 이성욱 승으로 적힌다 ════ */
  console.log('=== 4. 결과표 ===');
  const sh = inc('결과표');
  if (sh) await click(sh, '결과표');
  await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
  const ta = [...window.document.querySelectorAll('textarea')].map((x) => x.value).filter(Boolean);
  /* ⚠ 글 상자를 못 잡으면 ★화면 글자 전체가 잡힌다 (CSS 까지). 결과표만 떼어낸다 */
  const raw = ta.join('\n') || T();
  const i0 = raw.indexOf('🎱');
  const i1 = raw.indexOf('맨 아래에 덧붙일 말');
  const body = i0 >= 0 ? raw.slice(i0, i1 > i0 ? i1 : undefined) : raw;
  console.log('──── 결과표 ────');
  console.log(body.replace(/ (?=🏁|핸디|\d게임|─|최종|━|전체|김선권|이성욱|에버)/g, '\n').trim());
  console.log('────────────────');
  ok('🔴🔴 ★1게임이 ★이성욱 승으로 적힌다', /1게임\s+3 : 5\s+이성욱 승/.test(body));
  ok('⛔ ★「무승부」 라고 ★안 적힌다', !/1게임[^\n]*무승부/.test(body));
  ok('🔴 ★최종에도 이성욱이 올라간다', /최종\s+이성욱\s+1 : 0 승|최종\s+이성욱 승/.test(body));
  ok('★점수는 그대로 3점 · 5점', /김선권\s+3점/.test(body) && /이성욱\s+5점/.test(body));

  end();
})().catch((e) => { console.log('터졌다 —', e.message, e.stack ? e.stack.split('\n').slice(1, 3).join(' | ') : ''); process.exit(1); });
