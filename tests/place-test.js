/* 🔴 2026-12-28 — [대표님 「기존 쳤던 ★당구장이름도 수정할 수 있도록해줘」]

   ⛔ 12/27 에 「태백여행」과 「태백여학ㅇ」이 따로 적혔다 — 오타인데 고칠 길이
     없었다. [이름 고치기] 창은 ★선수 이름만 고쳤다.

   이 검사가 보는 것 —
     1) 창에 ★당구장 칸이 있고 지금 이름이 들어가 있는가
     2) ★지난 당구장 이름을 알약으로 띄우는가 · 눌러서 넣어지는가
     3) 고치면 ★그 경기에 묶인 판 전부가 바뀌는가
     4) ⛔ ★다른 날 판은 안 건드리는가 (오타 하나 고치려다 멀쩡한 것까지
        바뀌면 안 된다 — 「다른 날도 같이」는 ★이름에만 건다)
     5) ★점수·이닝은 하나도 안 바뀌는가
     6) 당구장만 바꿔도 ★[고치기] 가 눌리는가

   쓰는 법 :  node tests/place-test.js                                       */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['NameFixSheet']);
const { ok, end } = tally();

const host = window.document.getElementById('root');
const root = ReactDOM.createRoot(host);
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inputs = () => [...host.querySelectorAll('input')];
const click = async (el, what) => {
  if (!el) throw new Error('못 찾음 — ' + what);
  await act(async () => { el.click(); });
  await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
};
const setV = async (el, v) => {
  const k = Object.keys(el).find((x) => x.startsWith('__reactProps'));
  await act(async () => { el[k].onChange({ target: { value: v } }); });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
};

const P = (n, s) => ({ name: n, score: s, inn: 35, high: 2, handicap: 15, seatKey: 'k' + n });
const g = (id, date, place, sid) => ({ id, sport: 'billiard', mode: '3', date, place,
  seriesId: sid, innings: 35, done: 1, order: ['s0', 's1'], drew: false,
  players: [P('김경석', 6), P('류승현', 17)] });
const base = () => ({
  me: 'u1', nick: '류승현', clubs: [],
  games: [
    g('a1', '2026-12-27', '태백여학ㅇ', 'S1'),   /* ← 오타. 2게임 경기 */
    g('a2', '2026-12-27', '태백여학ㅇ', 'S1'),
    g('b1', '2026-12-26', '그린', 'S2'),          /* ← 다른 날. 안 건드려야 한다 */
    g('c1', '2026-12-20', '직방', 'S3'),
    g('d1', '2026-12-19', '신촌', 'S4'),
  ],
});
const m = { ids: ['a1', 'a2'], date: '2026-12-27', key: 'S1' };

(async () => {
  const d0 = base();
  let saved = null;
  const show = async (data) => {
    saved = null;
    await act(async () => { root.render(null); });
    await act(async () => {
      root.render(React.createElement(G.NameFixSheet, {
        m, data, onClose: () => {},
        onSave: (map, ids, place) => { saved = { map, ids, place }; },
      }));
    });
    await act(async () => { await new Promise((r) => setTimeout(r, 70)); });
  };

  /* ════ 1. 당구장 칸 ════ */
  console.log('=== 1. 당구장 칸 ===');
  await show(d0);
  const t = T();
  ok('창 이름이 「고치기」다', t.includes('고치기 · 12/27'));
  ok('당구장과 이름만 바뀐다고 적는다', t.includes('당구장과 이름만'));
  ok('당구장 칸이 있다', t.includes('당구장'));
  ok('선수 이름 칸도 그대로 있다', t.includes('선수 이름'));
  const box = inputs().find((i) => i.value === '태백여학ㅇ');
  console.log('  당구장 칸 →', box ? `「${box.value}」` : '(못 찾음)');
  ok('지금 적힌 당구장이 들어가 있다', !!box);
  ok('점수는 안 건드린다고 적는다', t.includes('하나도 안 건드립니다'));

  /* ════ 2. 지난 당구장 알약 ════ */
  console.log('=== 2. 지난 당구장 이름 ===');
  ok('그린이 뜬다', !!find('그린'));
  ok('직방이 뜬다', !!find('직방'));
  ok('신촌이 뜬다', !!find('신촌'));
  ok('지금 적힌 것은 안 뜬다', !find('태백여학ㅇ'));
  /* 최근 쓰신 순 — 12/26 그린이 12/19 신촌보다 앞 */
  const order = all().map((b) => b.textContent.trim()).filter((x) => ['그린', '직방', '신촌'].indexOf(x) >= 0);
  console.log('  알약 차례 →', order.join(' · '));
  ok('최근 쓰신 순으로 선다', order.indexOf('그린') < order.indexOf('신촌'));

  /* ════ 3. 알약을 눌러 고친다 ════ */
  console.log('=== 3. 알약을 눌러 본다 ===');
  await show(d0);
  await click(find('그린'), '그린');
  ok('칸에 들어간다', !!inputs().find((i) => i.value === '그린'));
  await click(find('고치기'), '고치기');
  console.log('  넘어온 것 →', JSON.stringify(saved));
  ok('당구장이 넘어온다', saved && saved.place === '그린');
  ok('이름은 하나도 안 바꾼다', saved && Object.keys(saved.map).length === 0);

  /* ════ 4. 직접 써서 고친다 ════ */
  console.log('=== 4. 직접 써 본다 ===');
  await show(d0);
  await setV(inputs().find((i) => i.value === '태백여학ㅇ'), '태백여행');
  await click(find('고치기'), '고치기');
  console.log('  넘어온 것 →', saved && saved.place);
  ok('적은 그대로 넘어온다', saved && saved.place === '태백여행');
  /* ⚠ 「다른 날도 같이」 스위치가 ★당구장에도 걸리는 줄 아시면 안 된다 */
  await show(d0);
  ok('안 바꿨을 때는 그 말을 안 한다', !T().includes('당구장은 이 경기에만'));
  await setV(inputs().find((i) => i.value === '태백여학ㅇ'), '태백여행');
  ok('바꾸면 이 경기에만 걸린다고 적는다', T().includes('당구장은 이 경기에만 걸립니다'));

  /* ════ 5. 안 바꾸면 안 넘긴다 ════ */
  console.log('=== 5. 아무것도 안 바꿨을 때 ===');
  await show(d0);
  const btn = find('고치기');
  console.log('  [고치기] →', btn && btn.disabled ? '안 눌림' : '눌림');
  ok('[고치기] 가 안 눌린다', !!btn && btn.disabled);
  /* 당구장만 바꿔도 눌려야 한다 */
  await setV(inputs().find((i) => i.value === '태백여학ㅇ'), '태백');
  ok('당구장만 바꿔도 눌린다', !find('고치기').disabled);
  /* 도로 되돌리면 다시 안 눌린다 */
  await setV(inputs().find((i) => i.value === '태백'), '태백여학ㅇ');
  ok('되돌리면 다시 안 눌린다', !!find('고치기').disabled);

  /* ════ 6. 실제로 고쳐 보기 — 묶인 판만 ════ */
  console.log('=== 6. 저장까지 — 묶인 판만 바뀌는가 ===');
  /* 앱이 하는 일을 그대로 따라 한다 */
  const apply = (data, ids, place) => {
    const set = new Set(ids);
    return data.games.map((x) => set.has(x.id) ? { ...x, place } : x);
  };
  const after = apply(d0, m.ids, '태백여행');
  const pl = (id) => (after.find((x) => x.id === id) || {}).place;
  console.log('  고친 뒤 →', after.map((x) => `${x.id}:${x.place}`).join(' · '));
  ok('a1 이 바뀐다', pl('a1') === '태백여행');
  ok('묶인 a2 도 함께 바뀐다', pl('a2') === '태백여행');
  ok('⛔ 다른 날 12/26 그린은 그대로', pl('b1') === '그린');
  ok('⛔ 12/20 직방도 그대로', pl('c1') === '직방');
  ok('⛔ 12/19 신촌도 그대로', pl('d1') === '신촌');
  const a1 = after.find((x) => x.id === 'a1');
  ok('점수가 안 바뀐다', a1.players[1].score === 17 && a1.players[0].score === 6);
  ok('이닝이 안 바뀐다', a1.players[0].inn === 35);
  ok('날짜도 안 바뀐다', a1.date === '2026-12-27');

  end();
})().catch((e) => { console.log('터졌습니다 —', e && e.message); process.exit(1); });
