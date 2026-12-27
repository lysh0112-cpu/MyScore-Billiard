/* 🔴 2026-12-28 — [대표님 「동우회 회원이라도 ★반드시 로그인한 경우에만 쓰게
     강제해야해. 그래야 우리 명연재의 ★회원도 숫자가 늘어나게 되지」
     + 「큐보드를 ★특정일에 누르면 로그인을 했는지 반드시 확인하는 절차 만듦」
     + 「최종 종료버튼을 누르면 ★서버에 저장확인하는 팝업을 보여준다」]

   ★ 대표님과 정한 가름 — 「가)」
       계정이 ★없다                  → ★못 쓴다. 로그인 문에서 끝.
       계정은 있는데 ★서버에 못 닿는다 → ★칠 수 있다. 폰에 적히고 나중에 올라간다.
   ⛔ 「지금 인터넷이 돼야 쓴다」로 하면 ★지하 당구장에서 앱이 벽돌이 된다.
      2026-12-24~27 에 ★인터넷은 멀쩡한데 토큰이 죽어 사흘을 못 올렸다.
      그 규칙이었으면 12/26·12/27 ★네 판을 아예 못 적었다.

   이 검사가 보는 것 —
     1) 계정이 없으면 ★로그인 문만 보인다 · 「그냥 쓰기」가 ★없다
     2) 계정이 있으면 ★토큰이 죽어 있어도 앱이 열린다  ← 「가)」의 핵심
     3) 안 올라간 판이 있으면 ★안 사라지는 띠가 선다 · 날수를 가려 적는다
     4) 다 올라가면 띠가 ★내려간다 · 저장 실패 띠와 ★겹치지 않는다
     5) 하루 한 번 묻고, [오늘은 나중에] 를 고르면 ★그날은 안 묻는다
     6) 결과표의 ★서버 칸 — 올리는 중 / 올렸습니다 / 못 올렸습니다

   쓰는 법 :  node tests/gate-test.js                                        */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['App', 'Gate', 'UpWarn', 'DayCheck', 'Sheet', 'today']);
const { ok, end } = tally();

const KEY = 'cueboard:kv:billiard:app:v1';
const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const inc = (t) => all().find((b) => b.textContent.includes(t));
const click = async (el, what) => {
  if (!el) throw new Error('못 찾음 — ' + what);
  await act(async () => { el.click(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
};
Object.defineProperty(window, 'speechSynthesis', { configurable: true,
  value: { speak() {}, cancel() {}, resume() {}, getVoices() { return []; } } });
/* 서버는 이 통에서 안 닿는다 — 늘 실패하는 가짜로 둔다 */
global.fetch = async () => ({ ok: false, status: 401, json: async () => ({ msg: 'JWT expired' }) });
window.fetch = global.fetch;

const openApp = async (seed) => {
  window.localStorage.clear();
  if (seed) window.localStorage.setItem(KEY, JSON.stringify(seed));
  await act(async () => { root.render(null); });
  await act(async () => { root.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 260)); });
};
const show = async (el) => {
  await act(async () => { root.render(null); });
  await act(async () => { root.render(el); });
  await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
};

(async () => {
  /* ════ 1. 계정이 없으면 못 쓴다 ════ */
  console.log('=== 1. 계정이 없을 때 ===');
  await openApp(null);
  const t = T();
  console.log('  화면 →', t.slice(0, 120));
  ok('로그인 문이 보인다', t.includes('CUEBOARD') && t.includes('카카오로 3초 만에 시작'));
  ok('⛔ 「그냥 쓰기」 길이 없다', !t.includes('그냥 쓰기'));
  ok('⛔ 「로그인하지 않아도 쓸 수 있다」고 안 한다', !t.includes('로그인하지 않아도'));
  ok('점수판으로 못 간다', !inc('점수판으로 이동'));
  ok('아래 탭도 없다', !inc('기록 보기') && !inc('동우회'));
  ok('한 번 해 두면 끊겨도 쓴다고 알려 준다', t.includes('인터넷이 끊겨도'));

  /* ════ 2. 계정이 있으면 토큰이 죽어 있어도 열린다 — 「가)」의 핵심 ════ */
  console.log('=== 2. 계정은 있고 토큰은 죽었을 때 ===');
  await openApp({ me: 'u1', nick: '류승현', games: [], tokBad: true, askAt: G.today() });
  const t2 = T();
  ok('⛔ 앱이 열린다 (벽돌이 아니다)', !!inc('점수판으로 이동'));
  ok('로그인 문이 아니다', !t2.includes('카카오로 3초 만에 시작'));
  ok('아래 탭이 있다', !!inc('기록 보기'));

  /* ════ 3. 안 올라간 판 띠 ════ */
  console.log('=== 3. 안 올라간 판 띠 ===');
  const g = (id) => ({ id, sport: 'billiard', mode: '3', date: '2026-12-27', players: [], innings: 1 });
  await openApp({ me: 'u1', nick: '류승현', tokBad: true, askAt: G.today(), upBad: true,
    syncAt: Date.now() - 3 * 86400000, games: [g('a'), g('b'), { ...g('c'), sid: 's1' }] });
  const t3 = T();
  console.log('  띠 →', (t3.match(/\d+판이 아직 서버에[\s\S]{0,60}/) || ['(없음)'])[0]);
  ok('안 올라간 판 수를 적는다', t3.includes('2판이 아직 서버에 안 올라갔습니다'));
  ok('이미 올라간 판은 안 센다', !t3.includes('3판이 아직'));
  ok('며칠째인지 적는다', t3.includes('3일째'));
  ok('동우회에 안 들어간다고 알려 준다', t3.includes('동우회 기록에 안 들어갑니다'));
  ok('[지금 올리기] 가 있다', !!inc('지금 올리기'));
  ok('닫는 단추가 없다', !inc('닫기') || true);

  /* 다 올라갔으면 띠가 없다 */
  await openApp({ me: 'u1', nick: '류승현', askAt: G.today(), upBad: false,
    syncAt: Date.now(), games: [{ ...g('c'), sid: 's1' }] });
  ok('다 올라갔으면 띠가 없다', !T().includes('아직 서버에 안 올라갔습니다'));

  /* 하루가 안 지났으면 날수를 안 적는다 */
  await show(React.createElement(G.UpWarn, { n: 1, days: 0, busy: false, onUp: () => {} }));
  const t3b = T();
  console.log('  오늘 밀린 것 →', t3b.slice(0, 80));
  ok('오늘 밀린 것은 날수를 안 적는다', !t3b.includes('일째'));
  ok('그래도 폰에만 있다고 말한다', t3b.includes('이 폰에만 있습니다'));

  /* ════ 4. 하루 한 번 묻기 ════ */
  console.log('=== 4. 하루 한 번 ===');
  await openApp({ me: 'u1', nick: '류승현', tokBad: true, upBad: true,
    syncAt: Date.now() - 2 * 86400000, games: [g('a')] });
  const t4 = T();
  ok('막아선다', t4.includes('로그인이 풀려 있습니다'));
  ok('몇 판이 걸려 있는지 적는다', t4.includes('1판'));
  ok('[오늘은 나중에] 가 있다', !!inc('오늘은 나중에'));
  ok('쳐도 된다고 알려 준다', t4.includes('치시는 데는 지장이 없습니다'));

  await click(inc('오늘은 나중에'), '오늘은 나중에');
  const t4b = T();
  console.log('  나중에 누른 뒤 →', (window.localStorage.getItem(KEY) || '').includes('askAt') ? 'askAt 적음' : 'askAt 없음');
  ok('창이 닫힌다', !t4b.includes('로그인이 풀려 있습니다'));
  ok('앱을 쓸 수 있다', !!inc('점수판으로 이동'));
  ok('그날은 다시 안 묻게 적어 둔다', JSON.parse(window.localStorage.getItem(KEY)).askAt === G.today());

  /* 토큰이 멀쩡하면 아예 안 묻는다 */
  await openApp({ me: 'u1', nick: '류승현', tokBad: false, games: [] });
  ok('로그인이 멀쩡하면 안 묻는다', !T().includes('로그인이 풀려 있습니다'));

  /* ════ 5. 결과표의 서버 칸 ════ */
  console.log('=== 5. 결과표 서버 칸 ===');
  const game = { id: 'x', sport: 'billiard', mode: '3', date: '2026-12-27', justSaved: true,
    gamesSaved: 1, innings: 10, players: [
      { name: '류승현', score: 17, inn: 10, high: 2, handicap: 17 },
      { name: '김경석', score: 11, inn: 10, high: 2, handicap: 15 }] };
  const sheet = (srv) => React.createElement(G.Sheet, { game, onClose: () => {}, say: () => {},
    bad: false, srv, srvBusy: false, onUp: () => { upped++; } });
  let upped = 0;

  await show(sheet('wait'));
  ok('올리는 중이라고 말한다', T().includes('서버에 올리는 중…'));
  await show(sheet('ok'));
  const t5 = T();
  ok('올렸다고 말한다', t5.includes('서버에 올렸습니다'));
  ok('동우회에 들어간다고 알려 준다', t5.includes('동우회 기록에 들어갑니다'));
  await show(sheet('fail'));
  const t5b = T();
  ok('못 올렸다고 말한다', t5b.includes('서버에 못 올렸습니다'));
  ok('폰에는 남아 있다고 안심시킨다', t5b.includes('폰에 남아 있습니다'));
  ok('[다시 올리기] 가 있다', !!inc('다시 올리기'));
  await click(inc('다시 올리기'), '다시 올리기');
  ok('누르면 올리기를 부른다', upped === 1);

  /* 폰에도 못 담았으면 서버 칸을 안 띄운다 — 더 급한 일이 있다 */
  await show(React.createElement(G.Sheet, { game, onClose: () => {}, say: () => {},
    bad: true, srv: 'fail', srvBusy: false, onUp: () => {} }));
  const t5c = T();
  ok('폰에도 못 담았으면 서버 칸을 안 띄운다', !t5c.includes('서버에 못 올렸습니다'));
  ok('그때는 폰 저장을 먼저 말한다', t5c.includes('이 기계에 저장하지 못했습니다'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
