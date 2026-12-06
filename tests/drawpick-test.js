/* 🔴🔴 2026-12-06 — [대표님 「★무승부로 기록할지... ★점수많은 팀이 이긴
     것으로 할지 ★선택하게 하면 어떨까?」]

   ⛔ 전에는 아무도 목표에 못 닿으면 ★무승부 말고는 길이 없었다.
     2026-12-05 그린 2게임 — 11 : 19 로 앞서 있는데도 ★무승부로만 남았다.
     선승 계산에서도 빠져, 다섯 판을 쳐도 승패가 안 쌓였다.

   ⇒ 끝내기 창 ★맨 위에 고르개를 둔다 (대표님 ㉯).
     ★점수가 앞선 편을 미리 골라 둔다 — 그대로 누르시면 된다.
     고르면 ★아래 두 단추의 글자가 함께 바뀐다.
     점수가 같거나 3인 이상이면 ★고르개를 아예 안 띄운다.

   ⛔ 이 검사는 ★EndAsk 를 직접 띄워 ★단추를 눌러 본다.
     「코드에 있다」를 보지 않는다. ★뜨는 글자와 ★넘어가는 값을 본다. */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['EndAsk']);
const { ok, end } = tally();

const base = {
  names: '김선권 · 김경석 11  ·  이성욱 · 류승현 19',
  ranked: '', drew: true, notStarted: false, overTime: true, noLimit: false,
  limitMin: 40, elapsedMin: 41, gameNo: 2, nextNo: 3, nextWord: '3게임',
  willEndSeries: false, seriesLine: '', unitWord: '게임', single: false,
  canGrow: false, growWord: '', growStep: 0,
  onGrow() {}, onBack() {}, onHome() {}, onKeepPlaying() {}, onWipe() {},
  canPickWin: true, leadName: '이성욱 · 류승현', leadKey: 'T1',
};
const open = async (props) => {
  const host = window.document.createElement('div');
  window.document.body.appendChild(host);
  const root = ReactDOM.createRoot(host);
  const got = [];
  await act(async () => {
    root.render(React.createElement(G.EndAsk, {
      ...base,
      onNextGame: (w) => got.push(['next', w]),
      onFinishHere: (w) => got.push(['done', w]),
      ...props,
    }));
  });
  await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
  const btns = () => [...host.querySelectorAll('button')];
  const labels = () => btns().map((x) => x.textContent.trim());
  const press = async (re) => {
    const b = btns().find((x) => re.test(x.textContent));
    if (!b) throw new Error('못 찾음 — ' + re);
    await act(async () => { b.click(); });
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  };
  const text = () => {
    const c = host.cloneNode(true);
    [...c.querySelectorAll('style')].forEach((x) => x.remove());
    return c.textContent.replace(/\s+/g, ' ');
  };
  const done = () => { act(() => { root.unmount(); }); host.remove(); };
  return { labels, press, text, got, done };
};

(async () => {
  /* ════ 1. 🔴 점수가 다르다 — 앞선 편이 ★미리 골라져 있다 ════ */
  console.log('=== 1. 11 : 19 — 앞선 편이 미리 골라져 있다 ===');
  const a = await open({});
  console.log('  단추 :', a.labels().join(' · '));
  ok('🔴 ★고르개가 뜬다', a.text().includes('이 판을 어떻게 남길까요'));
  ok('★[무승부] 알약이 있다', a.labels().some((x) => x === '무승부'));
  ok('🔴 ★[이성욱 · 류승현 승] 알약이 있다', a.labels().some((x) => x === '이성욱 · 류승현 승'));
  ok('🔴🔴 ★끝내기 단추가 ★「이성욱 · 류승현 승으로 기록하고 끝내기」',
    a.labels().some((x) => x === '이성욱 · 류승현 승으로 기록하고 끝내기'));
  ok('🔴 ★다음 판 단추도 함께 바뀐다',
    a.labels().some((x) => x === '이성욱 · 류승현 승으로 두고 다음 판'));
  ok('⛔ ★「무승부로 기록하고 끝내기」 는 ★안 보인다 (고르면 나온다)',
    !a.labels().some((x) => x === '무승부로 기록하고 끝내기'));
  ok('★안내가 「무승부로 바꾸실 수 있습니다」', a.text().includes('무승부로 바꾸실 수 있습니다'));
  ok('★[더 치기] · [이번 판만 지우기] 는 그대로',
    a.labels().includes('더 치기') && a.labels().includes('이번 판만 지우기'));

  /* ★ 눌러서 ★넘어가는 값을 본다 */
  await a.press(/승으로 기록하고 끝내기/);
  console.log('  넘어간 값 :', JSON.stringify(a.got));
  ok('🔴🔴 ★끝내기에 ★이긴 편 열쇠(T1)가 넘어간다',
    a.got.length === 1 && a.got[0][0] === 'done' && a.got[0][1] === 'T1');
  a.done();

  /* ════ 2. 🔴 [무승부] 로 바꾸면 글자와 값이 ★함께 바뀐다 ════ */
  console.log('=== 2. [무승부] 로 바꿨다 ===');
  const b = await open({});
  await b.press(/^무승부$/);
  console.log('  단추 :', b.labels().join(' · '));
  ok('🔴 ★「무승부로 기록하고 끝내기」 로 바뀐다',
    b.labels().some((x) => x === '무승부로 기록하고 끝내기'));
  ok('🔴 ★「무승부로 두고 다음 판」 으로 바뀐다',
    b.labels().some((x) => x === '무승부로 두고 다음 판'));
  ok('⛔ ★승 단추는 사라진다', !b.labels().some((x) => /승으로 기록/.test(x)));
  /* ⚠ 아래 안내는 ★고른 것의 ★반대쪽을 가리켜야 한다 */
  ok('🔴 ★안내가 「이성욱 · 류승현 승으로 바꾸실 수 있습니다」',
    b.text().includes('이성욱 · 류승현 승으로 바꾸실 수 있습니다'));
  ok('⛔ ★「무승부로 바꾸실 수 있습니다」 가 ★아니다',
    !b.text().includes('무승부로 바꾸실 수 있습니다'));
  await b.press(/^무승부로 두고 다음 판$/);
  console.log('  넘어간 값 :', JSON.stringify(b.got));
  ok('🔴🔴 ★다음 판에 ★빈 값이 넘어간다 (무승부)',
    b.got.length === 1 && b.got[0][0] === 'next' && b.got[0][1] === '');
  b.done();

  /* ════ 3. ⛔ 점수가 ★같으면 고르개를 ★안 띄운다 ════ */
  console.log('=== 3. 점수가 같다 — 고르개 없음 ===');
  const c = await open({ canPickWin: false, leadName: '', leadKey: '',
    names: '김선권 · 김경석 15  ·  이성욱 · 류승현 15' });
  console.log('  단추 :', c.labels().join(' · '));
  ok('⛔ ★고르개가 ★안 뜬다', !c.text().includes('이 판을 어떻게 남길까요'));
  ok('★전과 똑같이 「무승부로 기록하고 끝내기」',
    c.labels().some((x) => x === '무승부로 기록하고 끝내기'));
  ok('★「무승부로 두고 다음 판」 도 그대로',
    c.labels().some((x) => x === '무승부로 두고 다음 판'));
  await c.press(/^무승부로 기록하고 끝내기$/);
  ok('⛔ ★빈 값이 넘어간다 (무승부)', c.got.length === 1 && c.got[0][1] === '');
  c.done();

  /* ════ 4. ⛔ 시간을 정했고 ★아직 안 지났다 — [다음 판] 은 없다 ════ */
  console.log('=== 4. 시간이 남았다 ===');
  const d = await open({ overTime: false, noLimit: false, limitMin: 40, elapsedMin: 12 });
  console.log('  단추 :', d.labels().join(' · '));
  ok('★고르개는 그대로 뜬다', d.text().includes('이 판을 어떻게 남길까요'));
  ok('🔴 ★끝내기는 ★승으로 할 수 있다',
    d.labels().some((x) => x === '이성욱 · 류승현 승으로 기록하고 끝내기'));
  ok('⛔ ★[다음 판] 은 ★안 나온다 (아직 치는 중)',
    !d.labels().some((x) => /다음 판/.test(x)));
  d.done();

  /* ════ 5. ⛔ 목표를 ★채운 판은 갈래가 다르다 — 고르개가 없다 ════ */
  console.log('=== 5. 목표를 채웠다 ===');
  const e = await open({ drew: false, ranked: '이성욱 · 류승현', willEndSeries: true });
  console.log('  단추 :', e.labels().join(' · '));
  ok('⛔ ★고르개가 ★안 뜬다', !e.text().includes('이 판을 어떻게 남길까요'));
  ok('★[경기 끝내기] 가 나온다', e.labels().some((x) => /경기 끝내기|기록하고 끝내기/.test(x)));
  e.done();

  /* ════ 6. ⛔ 한 점도 안 쳤다 — 그대로 ════ */
  console.log('=== 6. 한 점도 안 쳤다 ===');
  const f = await open({ notStarted: true });
  console.log('  단추 :', f.labels().join(' · '));
  ok('⛔ ★고르개가 ★안 뜬다', !f.text().includes('이 판을 어떻게 남길까요'));
  ok('★[돌아가기] 와 [홈으로] 만',
    f.labels().some((x) => /돌아가기/.test(x)) && f.labels().some((x) => /홈으로/.test(x)));
  f.done();

  end();
})().catch((e) => { console.log('터졌다 —', e.message, e.stack ? e.stack.split('\n')[1] : ''); process.exit(1); });
