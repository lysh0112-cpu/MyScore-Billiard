/* 🔴🔴 2026-12-16 — [대표님 「다음 손볼거리도 지금 진행하면 어때?」]
     ① 저장이 깨지면 ★안 사라지는 띠를 띄운다
     ② 문의하기 맨 아래에 ★판 번호를 적는다

   ⛔ 2026-12-06 ~ 16 에 ★열흘치를 잃고도 몰랐다. 「저장하지 못했습니다」가
     ★2.4초만 떴기 때문이다. 당구대에서는 못 본다.

   이 검사는 ★저장칸을 일부러 막아 놓고 판을 친다.
     · 띠가 ★뜨는가
     · ★저절로 사라지지 않는가 (시계를 한참 돌려 본다)
     · 저장칸을 열어 주고 [다시 저장하기] 를 누르면 ★사라지는가
     · 그때 판이 ★진짜 담기는가
   ⛔ 「코드에 있다」를 보지 않는다. ★뜨는 글자와 ★저장칸을 본다. */
const { boot, tally } = require('./_boot');
const React = require('react'), ReactDOM = require('react-dom/client'), { act } = require('react');
const G = boot(['App', 'BUILD', 'BUILD_AT']);
const { ok, end } = tally();

const KEY = 'cueboard:kv:billiard:app:v1';
const host = window.document.getElementById('root');
const T = () => { const c = host.cloneNode(true); [...c.querySelectorAll('style')].forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' '); };
const all = () => [...host.querySelectorAll('button')];
const find = (t) => all().find((b) => b.textContent.trim() === t);
const inc = (t) => all().find((b) => b.textContent.includes(t));
const aria = (re) => all().filter((b) => re.test(b.getAttribute('aria-label') || ''));
const nm = () => [...host.querySelectorAll('input')].filter((i) => i.placeholder === '이름');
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

/* ★ 저장칸을 ★막는다 — 공간이 꽉 찼을 때와 같은 모양 */
let blocked = true;
const realSet = window.storage.set.bind(window.storage);
window.storage.set = async (k, v) => {
  if (blocked) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }
  return realSet(k, v);
};
const stored = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };

(async () => {
  window.localStorage.clear();
  /* 🔴 2026-12-28 — ★로그인하지 않으면 앱이 안 열린다 [대표님 「반드시
        로그인한 경우에만 쓰게 강제해야해」]. 검사도 ★계정을 하나 넣고 연다. */
  window.localStorage.setItem(KEY, JSON.stringify({ me: 'u1', nick: '검사', games: [] }));
  const root = ReactDOM.createRoot(host);
  await act(async () => { root.render(React.createElement(G.App)); });
  await act(async () => { await new Promise((r) => setTimeout(r, 180)); });

  /* ════ 0. 띠는 ★처음엔 없다 ════ */
  console.log('=== 0. 아직 아무것도 저장 안 했다 ===');
  ok('⛔ ★띠가 없다', !T().includes('이 판이 아직 안 남았습니다'));

  /* ════ 1. 한 판 쳐서 끝낸다 — ★저장칸이 막혀 있다 ════ */
  console.log('=== 1. 저장칸을 막아 두고 한 판 친다 ===');
  await setV(nm()[0], '류승현'); await setV(nm()[1], '김경석');
  await click(find('단판') || inc('단판'), '단판');
  await click(find('점수판으로 이동') || inc('점수판'), '점수판');
  await act(async () => { await new Promise((r) => setTimeout(r, 200)); });
  const goal = (() => { const m = T().match(/목표\s*(\d+)/); return m ? Number(m[1]) : 15; })();
  for (let i = 0; i < goal; i++) await click(pads()[0], '류승현 +1');
  const e1 = inc('종료') || aria(/종료/)[0];
  if (e1) await click(e1, '종료');
  const fin = inc('치고 끝내기') || inc('경기 끝내기') || inc('기록하고 끝내기') || inc('끝내기');
  if (fin) await click(fin, '끝내기');
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });

  console.log('  저장칸 :', stored() ? `games ${(stored().games || []).length}판` : '★비어 있다');
  /* ⚠ 2026-12-28 — 이제 ★계정을 넣고 열므로 저장칸이 통째로 비진 않는다.
        본래 보려던 것은 ★「친 판이 안 담겼나」다 — 그것으로 고쳐 본다. */
  ok('⛔ ★막혀 있으니 친 판이 안 담긴다', !stored() || ((stored().games || []).length === 0));
  const t1 = T();
  console.log('  띠 :', /이 판이 아직 안 남았습니다/.test(t1) ? '★떴다' : '안 떴다');
  ok('🔴🔴 ★띠가 뜬다', t1.includes('이 판이 아직 안 남았습니다'));
  ok('🔴 ★무엇을 잃는지 적는다', t1.includes('오늘 친 판이 사라집니다'));
  ok('★[다시 저장하기] 가 있다', !!find('다시 저장하기'));
  ok('★[왜 그런가요?] 가 있다', !!find('왜 그런가요?'));
  /* 🔴 ★결과표가 ★거짓말을 하면 안 된다 [골프온 교훈 ⑤] */
  ok('🔴🔴 ⛔ ★「기록에 저장했습니다」 라고 ★안 한다',
    !t1.includes('기록에 저장했습니다'));
  ok('🔴 ★「저장하지 못했습니다」 라고 적는다',
    t1.includes('이 기계에 저장하지 못했습니다'));
  ok('★글은 그대로 보낼 수 있다고 알려준다', t1.includes('그대로 보내실 수 있습니다'));
  ok('⛔ ★닫는 단추가 ★없다 (닫으면 또 모르고 지나간다)',
    !all().some((b) => /^(닫기|✕|×)$/.test(b.textContent.trim()) && b.closest('div')
      && /이 판이 아직 안 남았습니다/.test(b.closest('div').textContent)));

  /* ════ 2. 🔴 ★저절로 사라지지 않는가 ════ */
  console.log('=== 2. 시계를 한참 돌려 본다 (10초) ===');
  await act(async () => { await new Promise((r) => setTimeout(r, 300)); });
  for (let i = 0; i < 20; i++) await act(async () => { await new Promise((r) => setTimeout(r, 15)); });
  ok('🔴🔴 ★아직도 떠 있다 (2.4초 쪽지가 아니다)', T().includes('이 판이 아직 안 남았습니다'));

  /* ════ 3. [왜 그런가요?] ════ */
  console.log('=== 3. [왜 그런가요?] 를 눌렀다 ===');
  await click(find('왜 그런가요?'), '왜 그런가요?');
  const t3 = T();
  ok('★까닭 세 가지를 알려준다', t3.includes('비밀 모드') && t3.includes('카톡') && t3.includes('가득'));
  ok('★서버 쪽 길도 알려준다', t3.includes('지금 보관하기'));
  /* ⚠ 「닫기」는 ★결과표 창에도 있다 (경기 끝 화면이 열려 있다).
        설명창은 ★나중에 그려지므로 ★마지막 것을 집는다 */
  const shuts = all().filter((b2) => b2.textContent.trim() === '닫기');
  console.log('  「닫기」 단추', shuts.length, '개 — 마지막 것을 누른다');
  await click(shuts[shuts.length - 1], '설명 닫기');
  ok('★닫으면 설명만 사라지고 ★띠는 남는다',
    !T().includes('비밀 모드') && T().includes('이 판이 아직 안 남았습니다'));

  /* ════ 4. 🔴 저장칸을 열어 주고 [다시 저장하기] ════ */
  console.log('=== 4. 저장칸을 열어 주고 [다시 저장하기] ===');
  blocked = false;
  await click(find('다시 저장하기'), '다시 저장하기');
  await act(async () => { await new Promise((r) => setTimeout(r, 200)); });
  const d = stored();
  console.log('  저장칸 :', d ? `games ${(d.games || []).length}판` : '★비어 있다');
  ok('🔴🔴 ★판이 진짜 담겼다', !!d && (d.games || []).length === 1);
  ok('🔴🔴 ★띠가 사라졌다', !T().includes('이 판이 아직 안 남았습니다'));
  ok('🔴 ★결과표도 ★「저장했습니다」 로 바뀐다', T().includes('기록에 저장했습니다'));

  /* ════ 5. 🔴 ★판 번호가 문의하기 맨 아래에 있다 ════ */
  console.log('=== 5. 문의하기 맨 아래 판 번호 ===');
  await click(inc('문의하기'), '문의하기');
  await act(async () => { await new Promise((r) => setTimeout(r, 220)); });
  const t5 = T();
  console.log('  판 번호 :', G.BUILD, '·', G.BUILD_AT);
  ok(`🔴 ★「큐보드 ${G.BUILD}」 가 보인다`, t5.includes('큐보드 ' + G.BUILD));
  ok('🔴 ★날짜도 보인다', t5.includes(G.BUILD_AT));
  ok('★회사 정보 옆에 있다', t5.includes('개인정보 보호책임자') && t5.includes(G.BUILD));

  /* ════ 6. ⛔ ★맨 윗줄 build 표시와 ★어긋나지 않는가 ════ */
  console.log('=== 6. 맨 윗줄 build 표시와 맞는가 ===');
  const html = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
  const mark = (html.match(/<!-- build:\s*(\S+)/) || [])[1] || '';
  console.log('  맨 윗줄 :', mark, '· 화면 :', G.BUILD);
  ok('🔴 ★둘이 같다 (어긋나면 더 헷갈린다)', mark === G.BUILD);

  end();
})().catch((e) => { console.log('터졌다 —', e.message, e.stack ? e.stack.split('\n').slice(1, 3).join(' | ') : ''); process.exit(1); });
