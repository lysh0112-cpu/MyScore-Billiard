/* 🔴 2026-12-27 — [대표님 「왜 동우회 기록보기 화면에서 ★로그인이 안되있다고
     나오지.. ★홈에는 로그인이 되어있는데.. 확인해봐」 + 화면 사진]

   ★ 두 화면이 ★서로 다른 것을 보고 있다 —
       홈      : 토큰이 ★저장돼 있나 (data.session.token 이 있나)
       동우회  : 서버에 ★진짜로 물어본 결과 (data.tokBad)
     그래서 토큰이 죽어도 홈은 「로그인됨」이라고 한다.

   ⛔ 그리고 토큰이 죽는 자리가 하나 있다 — ★refresh 토큰은 한 번만 쓴다.
     Supabase 는 refresh 로 새 토큰을 내주면서 ★쓴 것을 바로 죽인다.
     sbToken 은 겹쳐 부르는 것을 REFRESHING 하나로 막는데,
     ★먼저 끝난 쪽이 그것을 비워 버린다. 그 ★찰나에 들어온 두 번째가
     ★이미 죽은 refresh 로 또 물어 → 실패 → tokBad = true.
     ⇒ 폰이 자다 깨면 여러 곳이 ★한꺼번에 깨어나므로 실제로 일어난다.

   이 검사가 보는 것 —
     1) 살아 있는 토큰은 ★서버에 묻지 않는다
     2) 죽은 토큰은 ★한 번만 바꿔친다 (겹쳐 불러도)
     3) ★바꿔친 뒤에 ★옛 세션으로 또 불러도 성공해야 한다  ← 여기가 깨져 있었다
     4) refresh 까지 죽었으면 ★솔직히 실패한다

   쓰는 법 :  node tests/token-test.js                                       */
const { boot, tally } = require('./_boot');
const G = boot(['sbToken', 'sessOf', 'sessAlive', 'sbForget', 'Clubs']);
const G2 = G;
const { ok, end } = tally();

/* ════ 가짜 서버 — Supabase 처럼 ★refresh 를 한 번만 받아 준다 ════ */
let live = new Set();
let calls = 0;
let seq = 0;
let fam = 'R';   /* ★ 갈래마다 다른 refresh 로 시작한다 — 앞 갈래가 바꿔친
                      기억을 빌려 쓰면 ★검사가 저를 속인다 (실제로 그랬다) */
const mkFetch = () => async (url, opt) => {
  calls++;
  const body = JSON.parse((opt && opt.body) || '{}');
  if (!String(url).includes('grant_type=refresh_token')) {
    return { ok: true, status: 200, json: async () => ({}) };
  }
  const rt = body.refresh_token;
  if (!live.has(rt)) {
    /* ★ 이미 쓴 refresh — Supabase 가 이렇게 답한다 */
    return { ok: false, status: 400, json: async () => ({ error_description: 'Invalid Refresh Token: Already Used' }) };
  }
  live.delete(rt);                 /* ★ 한 번 쓰면 죽는다 */
  seq++;
  const nrt = fam + (seq + 1);
  live.add(nrt);
  return { ok: true, status: 200, json: async () => ({ access_token: fam + 'A' + (seq + 1), refresh_token: nrt, expires_in: 3600 }) };
};
const reset = (f) => {
  fam = f; seq = 0; calls = 0;
  live = new Set([f + '1']);
  G.sbForget();                    /* ★ 앱이 로그아웃할 때 하는 것과 같다 */
  global.fetch = mkFetch(); window.fetch = global.fetch;
};
const dead = () => ({ token: fam + 'A1', refresh: fam + '1', at: Date.now() - 60 * 60 * 1000, exp: Date.now() - 60 * 1000 });
const alive = () => ({ token: fam + 'A1', refresh: fam + '1', at: Date.now(), exp: Date.now() + 60 * 60 * 1000 });

(async () => {
  /* ════ 1. 살아 있으면 서버에 안 묻는다 ════ */
  console.log('=== 1. 살아 있는 토큰 ===');
  reset('P');
  const t1 = await G.sbToken(alive(), () => {});
  console.log('  토큰', t1, '· 서버에 물은 횟수', calls);
  ok('그대로 쓴다', t1 === 'PA1');
  ok('서버를 안 부른다', calls === 0);

  /* ════ 2. 죽었으면 바꿔친다 ════ */
  console.log('=== 2. 죽은 토큰 — 한 번 바꿔치기 ===');
  reset('Q');
  let got = null;
  const t2 = await G.sbToken(dead(), (s) => { got = s; });
  console.log('  새 토큰', t2, '· 서버에 물은 횟수', calls);
  ok('새 토큰을 받는다', t2 === 'QA2');
  ok('새 세션을 알려 준다', !!got && got.refresh === 'Q2');
  ok('서버를 한 번만 부른다', calls === 1);

  /* ════ 3. 겹쳐 불러도 한 번만 ════ */
  console.log('=== 3. 세 곳이 한꺼번에 부를 때 ===');
  reset('S');
  const s = dead();
  const [a, b, c] = await Promise.all([G.sbToken(s, () => {}), G.sbToken(s, () => {}), G.sbToken(s, () => {})]);
  console.log('  받은 토큰', a, b, c, '· 서버에 물은 횟수', calls);
  ok('셋 다 토큰을 받는다', !!a && !!b && !!c);
  ok('셋 다 같은 토큰', a === b && b === c);
  ok('서버를 한 번만 부른다', calls === 1);

  /* ════ 4. ★여기가 깨져 있던 자리 ════
     바꿔친 ★뒤에, 옛 세션을 들고 있던 다른 곳이 또 부른다.
     폰이 자다 깨면 syncNow 와 cgSync 가 ★조금씩 어긋나 깨어난다. */
  console.log('=== 4. 바꿔친 뒤, 옛 세션으로 또 부를 때 ===');
  reset('T');
  const old = dead();
  const first = await G.sbToken(old, () => {});
  console.log('  ① 먼저', first, '· 물은 횟수', calls);
  const second = await G.sbToken(old, () => {}); /* ★ 같은 옛 세션 그대로 */
  console.log('  ② 나중', second, '· 물은 횟수', calls);
  ok('먼저 부른 쪽은 받는다', first === 'TA2');
  ok('⛔ 나중에 부른 쪽도 받아야 한다', !!second);
  ok('죽은 refresh 로 ★또 묻지 않는다', calls === 1);

  /* ════ 5. 진짜로 못 쓰는 세션은 솔직히 실패 ════ */
  console.log('=== 5. refresh 까지 죽었을 때 ===');
  reset('U');
  live.clear();
  const bad = await G.sbToken(dead(), () => {});
  console.log('  받은 것', bad);
  ok('null 을 준다', bad === null);
  ok('refresh 가 아예 없으면 묻지도 않는다', (await G.sbToken({ token: 'UA1', exp: 0 }, () => {})) === null);
  ok('토큰이 없으면 null', (await G.sbToken(null, () => {})) === null);

  /* ════ 6. 로그아웃하면 기억을 비운다 ════
     ⚠ 안 비우면 ★다음에 로그인한 분이 앞사람 토큰을 받을 수 있다. */
  console.log('=== 6. 로그아웃하면 기억을 비운다 ===');
  reset('V');
  const v = dead();
  const got6 = await G.sbToken(v, () => {});
  ok('한 번은 바꿔친다', got6 === 'VA2');
  const again = await G.sbToken(v, () => {});
  ok('비우기 전에는 기억해 둔 것을 준다', again === 'VA2' && calls === 1);
  G.sbForget();
  const after = await G.sbToken(v, () => {});
  console.log('  비운 뒤 →', after, '· 물은 횟수', calls);
  ok('비우면 기억을 안 쓴다', calls === 2);
  ok('죽은 refresh 라 솔직히 실패한다', after === null);

  /* ════ 7. 빨간 줄과 [다시 확인] ════ */
  console.log('=== 7. 동우회 화면의 빨간 줄 ===');
  const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
  const host = window.document.getElementById('root');
  const root = ReactDOM.createRoot(host);
  const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
  const btn = (t) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(t));
  const click = async (el, what) => {
    if (!el) throw new Error('못 찾음 — ' + what);
    await act(async () => { el.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
  };
  /* ⚠ 「복식은 … [복식] 으로 따로 보십시오」 줄은 ★복식이 있을 때만 뜬다
        (teamN > 0). 그래서 복식 한 판을 넣어 둔다. */
  const mkData = (bad, sess) => ({
    me: 'u1', nick: '류승현', tokBad: bad, session: sess,
    games: [{ id: 'd1', sport: 'billiard', mode: '3', date: '2026-12-19', team: true,
      clubIds: ['c_did'], innings: 30, players: [],
      teams: [{ name: '가 · 나', members: ['가', '나'], score: 20, win: true },
              { name: '다 · 라', members: ['다', '라'], score: 15, win: false }] }],
    clubs: [{ id: 'c_did', name: '디딤돌', srv: true, owner: true, members: [] }],
  });
  const show = async (d, onSave) => {
    await act(async () => { root.render(null); });
    await act(async () => { root.render(React.createElement(G2.Clubs, { data: d, save: onSave || (() => {}), say: (m) => { said = m; }, openSheet: () => {} })); });
    await act(async () => { await new Promise((r) => setTimeout(r, 120)); });
  };
  let said = '';

  reset('W');
  await show(mkData(true, dead()));
  const t7 = T();
  ok('빨간 줄이 떠 있다', t7.includes('로그인이 만료돼 기록을 주고받지 못합니다'));
  ok('[다시 확인] 이 있다', !!btn('다시 확인'));
  ok('낡은 안내가 사라졌다', !t7.includes('[복식도 넣기]'));
  ok('복식은 어디서 보는지 알려 준다', t7.includes('[복식] 으로 따로 보십시오'));

  /* 살아 있으면 띠가 내려간다 */
  let saved = null;
  reset('X');
  await show(mkData(true, dead()), (n) => { saved = n; });
  said = '';
  await click(btn('다시 확인'), '다시 확인');
  console.log('  살아 있을 때 →', said, '· tokBad', saved && saved.tokBad);
  ok('빨간 줄을 내린다', !!saved && saved.tokBad === false);
  ok('잘 통한다고 말해 준다', said.includes('잘 통합니다'));
  ok('새 세션도 함께 적어 둔다', !!saved && saved.session && saved.session.refresh === 'X2');

  /* 진짜로 만료면 그대로 둔다 */
  saved = null;
  reset('Y');
  live.clear();
  await show(mkData(true, dead()), (n) => { saved = n; });
  said = '';
  await click(btn('다시 확인'), '다시 확인');
  console.log('  진짜 만료일 때 →', said, '· tokBad', saved && saved.tokBad);
  ok('빨간 줄을 안 내린다', !!saved && saved.tokBad === true);
  ok('다시 로그인하시라고 말한다', said.includes('다시 로그인'));

  /* 로그인이 멀쩡하면 띠가 아예 없다 */
  reset('Z');
  await show(mkData(false, alive()));
  ok('멀쩡하면 띠가 없다', !T().includes('로그인이 만료돼'));

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
