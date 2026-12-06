/* 🔴🔴 2026-12-06 — [대표님 「오늘 경기후 조회를 해보니... ★여전히 수정이
     안되어있네... 이상하지?」 · 12-05 「좀 이상한 점 찾아봐」]

   ⛔ 편을 가리는 열쇠가 ★사람이 아니라 ★자리 번호(T0 · T1) 였다.
     판 사이에 ★자리를 바꾸면 지난 판 점수가 ★그 자리에 새로 앉은 편에게 갔다.
     판별 점수를 핸디 줄에 맞추는 코드도 ★이름 글자로 짝을 찾아,
     편 안의 ★사람 순서만 달라져도 못 찾고 뒤로 밀렸다.

   2026-12-06 직방 — 진짜는 ★이성욱 · 류승현 2 : 1 승인데
     ★「김선권 · 김경석 2 : 1 승」 으로 ★이긴 편이 뒤바뀌어 나갔다.
     합계도 70 : 73 이 ★72 : 71 로 섞였다.

   이 검사는 ★그날 숫자를 그대로 넣고 ★결과표 글자를 읽는다.
   ⛔ 「코드에 있다」를 보지 않는다. ★나가는 글을 본다. */
const { boot, tally } = require('./_boot');
const G = boot(['matchOf', 'buildText', 'unitsOf']);
const { ok, end } = tally();

/* ── 한 판을 만든다. mem 은 ★그 판에 앉은 차례대로 ── */
const T = (key, mem, sc, inn, hi, handi) => ({
  key, name: mem.join(' · '), score: sc, handicap: handi, inn, high: hi, c: 0,
  members: mem.map((n) => ({ name: n })),
});
const build = (rows, opt) => {
  const o = { bestOf: 5, date: '2026-12-06', place: '직방', mode: '3', ...(opt || {}) };
  const log = rows.map((e, i) => ({
    no: i + 1, seconds: e.secs || 3600, winnerKey: e.win || '', drew: !e.win,
    startAt: Date.parse(o.date + 'T15:40:00') + i * 5400000,
    endAt: Date.parse(o.date + 'T15:40:00') + i * 5400000 + (e.secs || 3600) * 1000,
    order: e.win ? [e.win, e.win === 'T0' ? 'T1' : 'T0'] : [],
    reached: e.win ? [e.win] : [], done: e.win ? 1 : 0,
    teams: [e.t0, e.t1],
  }));
  const units = log[log.length - 1].teams.map((t) => ({ key: t.key, name: t.name, handi: t.handicap }));
  const by = (k, f) => log.reduce((a, e) => a + f(e.teams.find((t) => t.key === k)), 0);
  /* ★ 저장 코드와 ★똑같이 «자리 열쇠» 로 모은다 — 그래야 옛 기록을 흉내 낸다 */
  const summary = o.bestOf > 1 ? {
    bestOf: o.bestOf, games: log.length, byRank: false,
    score: units.map((u) => ({
      name: u.name, w: log.filter((e) => e.winnerKey === u.key).length, pt: 0,
      total: by(u.key, (t) => t.score), inn: by(u.key, (t) => t.inn),
      high: Math.max(...log.map((e) => e.teams.find((t) => t.key === u.key).high)),
      handi: u.handi,
    })),
    rounds: log.map((e) => ({
      no: e.no, line: e.teams.map((x) => `${x.name} ${x.score}`).join(' : '),
      names: (() => {
        const ord = e.order || [];
        const ix = (k) => (ord.indexOf(k) < 0 ? 99 : ord.indexOf(k));
        return e.teams.map((x) => ({ name: x.name, score: x.score, pt: 0, key: x.key }))
          .sort((a, b) => ix(a.key) - ix(b.key))
          .map(({ name, score, pt }) => ({ name, score, pt }));
      })(),
      win: e.teams.find((x) => x.key === e.winnerKey)?.name || '',
      drew: !e.winnerKey, carried: false,
    })),
  } : null;
  const games = log.map((e) => ({
    id: 'g' + e.no, sport: 'billiard', mode: o.mode, date: o.date, place: o.place,
    seconds: e.seconds, startAt: e.startAt, endAt: e.endAt,
    innings: Math.max(...e.teams.map((t) => t.inn)), team: true,
    players: e.teams.flatMap((t) => t.members.map((m) => ({
      name: m.name, seatKey: t.key, score: t.score, handicap: t.handicap,
      inn: t.inn, high: t.high, side: t.name,
      won: e.winnerKey ? t.key === e.winnerKey : null,
    }))),
    teams: e.teams.map((t) => ({
      name: t.name, score: t.score, handicap: t.handicap, inn: t.inn, high: t.high, c: t.c,
      members: t.members.map((m) => m.name), win: e.winnerKey ? t.key === e.winnerKey : false,
    })),
    winnerSide: e.winnerKey ? e.teams.find((t) => t.key === e.winnerKey).name : '',
    drew: !e.winnerKey, seriesId: 's1', gameNo: e.no, bestOf: o.bestOf,
    series: summary, by: '류승현',
  }));
  games[0].__list = games;
  return games;
};
const sheet = (games) => G.buildText(games[0], '');
const lineOf = (txt, re) => (txt.split('\n').find((l) => re.test(l)) || '').trim();

/* ════ 1. 🔴 2026-12-06 직방 — 자리를 두 번 바꿨다 ════
      A = 김선권 · 김경석   B = 이성욱 · 류승현
        1게임 T0=A 25 이김 · T1=B 23
        2게임 T0=B 25 이김 · T1=A 23     ← 자리 바꿈
        3게임 T0=A 22      · T1=B 25 이김 ← 또 바꿈
      사람으로 세면 A 70점 202이닝 1승 · B 73점 202이닝 2승           */
console.log('=== 1. 2026-12-06 직방 — 판마다 자리를 바꿨다 ===');
{
  const g = build([
    { win: 'T0', secs: 5460, t0: T('T0', ['김경석', '김선권'], 25, 68, 4, 25), t1: T('T1', ['이성욱', '류승현'], 23, 67, 4, 25) },
    { win: 'T0', secs: 4980, t0: T('T0', ['류승현', '이성욱'], 25, 68, 4, 25), t1: T('T1', ['김선권', '김경석'], 23, 67, 4, 25) },
    { win: 'T1', secs: 4320, t0: T('T0', ['김선권', '김경석'], 22, 67, 3, 25), t1: T('T1', ['이성욱', '류승현'], 25, 67, 4, 25) },
  ]);
  const t = sheet(g);
  console.log(t.split('\n').filter((x) => /게임|핸디|최종|점 |에버/.test(x)).join('\n'));

  ok('🔴🔴 ★최종이 「이성욱 · 류승현 2 : 1 승」', /최종\s+이성욱 · 류승현\s+2 : 1 승/.test(t));
  ok('⛔ ★「김선권 · 김경석 2 : 1 승」 이 ★아니다', !/최종\s+김선권 · 김경석/.test(t));
  ok('🔴 ★1게임을 김선권 · 김경석 이 이겼다', /1게임\s+25 : 23\s+김선권 · 김경석 승/.test(t));
  ok('🔴 ★2게임·3게임은 이성욱 · 류승현',
    /2게임\s+23 : 25\s+이성욱 · 류승현 승/.test(t) && /3게임\s+22 : 25\s+이성욱 · 류승현 승/.test(t));
  ok('🔴🔴 ★합계 김선권 · 김경석 70점 202이닝', /김선권 · 김경석\s+70점 202이닝/.test(t));
  ok('🔴🔴 ★합계 이성욱 · 류승현 73점 202이닝', /이성욱 · 류승현\s+73점 202이닝/.test(t));
  ok('🔴 ★에버 0.347 · 0.361', /에버 0\.347/.test(t) && /에버 0\.361/.test(t));
  ok('⛔ ★섞였던 72 · 71 이 ★안 나온다', !/72점/.test(t) && !/71점/.test(t));
  ok('⛔ ★섞였던 에버 0.355 · 0.353 도 ★안 나온다', !/0\.355/.test(t) && !/0\.353/.test(t));
  /* ★ 이름의 사람 순서가 ★모든 줄에서 같아야 한다 */
  ok('🔴 ★「김경석 · 김선권」 처럼 ★뒤집힌 이름이 없다', !/김경석 · 김선권/.test(t));
  ok('🔴 ★「류승현 · 이성욱」 도 없다', !/류승현 · 이성욱/.test(t));
  /* ★ 왼쪽·오른쪽이 ★핸디 줄과 같은 차례 */
  const hd = lineOf(t, /^핸디/);
  ok('★핸디 줄이 「김선권 · 김경석 … 이성욱 · 류승현」',
    hd.indexOf('김선권 · 김경석') < hd.indexOf('이성욱 · 류승현'));
}

/* ════ 2. 🔴 2026-12-05 그린 — 자리 한 번 바꿈 + 무승부 ════ */
console.log('\n=== 2. 2026-12-05 그린 — 자리 바꿈 + 무승부 ===');
{
  const g = build([
    { win: 'T0', secs: 2820, t0: T('T0', ['김성곤', '류승현'], 26, 47, 5, 26), t1: T('T1', ['전영교', '이인승'], 16, 46, 3, 26) },
    { win: '', secs: 2460, t0: T('T0', ['전영교', '이인승'], 11, 45, 3, 26), t1: T('T1', ['류승현', '김성곤'], 19, 44, 5, 26) },
  ], { bestOf: 3, date: '2026-12-05', place: '그린' });
  const t = sheet(g);
  console.log(t.split('\n').filter((x) => /게임|핸디|최종|점 |에버/.test(x)).join('\n'));

  ok('🔴 ★최종이 「류승현 · 김성곤 1 : 0 승」', /최종\s+류승현 · 김성곤\s+1 : 0 승/.test(t));
  ok('⛔ ★「전영교 · 이인승 1 : 0 승」 이 ★아니다', !/최종\s+전영교 · 이인승/.test(t));
  ok('🔴 ★합계 전영교 · 이인승 27점 91이닝', /전영교 · 이인승\s+27점 91이닝/.test(t));
  ok('🔴 ★합계 류승현 · 김성곤 45점 91이닝', /류승현 · 김성곤\s+45점 91이닝/.test(t));
  ok('⛔ ★섞였던 37 · 35 가 ★안 나온다', !/37점/.test(t) && !/35점/.test(t));
  ok('★2게임은 그대로 무승부', /2게임\s+11 : 19\s+무승부/.test(t));
}

/* ════ 3. ⛔ 자리를 ★안 바꾼 평범한 경기는 ★그대로다 ════ */
console.log('\n=== 3. 자리를 안 바꾼 경기 — 달라지면 안 된다 ===');
{
  const g = build([
    { win: 'T0', t0: T('T0', ['김선권', '김경석'], 25, 60, 4, 25), t1: T('T1', ['이성욱', '류승현'], 20, 60, 3, 25) },
    { win: 'T1', t0: T('T0', ['김선권', '김경석'], 18, 55, 3, 25), t1: T('T1', ['이성욱', '류승현'], 25, 55, 5, 25) },
  ], { bestOf: 3 });
  const t = sheet(g);
  console.log(t.split('\n').filter((x) => /게임|최종|점 /.test(x)).join('\n'));
  ok('★합계 43점 115이닝', /김선권 · 김경석\s+43점 115이닝/.test(t));
  ok('★합계 45점 115이닝', /이성욱 · 류승현\s+45점 115이닝/.test(t));
  ok('★최종 1 : 1 무승부', /최종\s+1 : 1 무승부/.test(t));
  ok('★1게임 25 : 20', /1게임\s+25 : 20\s+김선권 · 김경석 승/.test(t));
}

/* ════ 4. ⛔ ★단판 복식도 멀쩡해야 한다 (요약이 없다) ════ */
console.log('\n=== 4. 단판 복식 ===');
{
  const g = build([
    { win: 'T1', t0: T('T0', ['김선권', '김경석'], 17, 50, 3, 25), t1: T('T1', ['이성욱', '류승현'], 25, 50, 4, 25) },
  ], { bestOf: 1 });
  const t = sheet(g);
  console.log(t.split('\n').filter((x) => /게임|최종|점 /.test(x)).join('\n'));
  ok('★단판 — 최종에 이긴 편이 나온다', /최종\s+이성욱 · 류승현 승/.test(t));
  ok('★점수 17 : 25', /1게임\s+17 : 25/.test(t));
  ok('★합계 17점 · 25점', /김선권 · 김경석\s+17점 50이닝/.test(t) && /이성욱 · 류승현\s+25점 50이닝/.test(t));
}

/* ════ 5. ⛔ ★개인전은 ★손대지 않는다 (열쇠가 이미 사람이다) ════ */
console.log('\n=== 5. 개인전 2인 — 건드리지 않는다 ===');
{
  const mk = (no, a, b, win) => ({
    id: 'p' + no, sport: 'billiard', mode: '3', date: '2026-12-06', place: '직방',
    seconds: 3600, startAt: Date.parse('2026-12-06T15:00:00') + no * 36e5,
    endAt: Date.parse('2026-12-06T16:00:00') + no * 36e5, innings: 40, team: false,
    players: [
      { name: '류승현', seatKey: 'p1', score: a, handicap: 12, inn: 40, high: 4, won: win === '류승현' },
      { name: '김경석', seatKey: 'p2', score: b, handicap: 11, inn: 40, high: 3, won: win === '김경석' },
    ],
    teams: null, drew: false, seriesId: 's9', gameNo: no, bestOf: 1, by: '류승현',
  });
  const g = [mk(1, 12, 8, '류승현')];
  g[0].__list = g;
  const t = G.buildText(g[0], '');
  console.log(t.split('\n').filter((x) => /게임|최종|점 /.test(x)).join('\n'));
  ok('★개인전 최종이 류승현 승', /최종\s+류승현 승/.test(t));
  ok('★개인전 점수 12 : 8', /1게임\s+12 : 8/.test(t));
}

end();
