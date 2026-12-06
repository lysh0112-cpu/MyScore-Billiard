/* 검사 공통 차림 — ★배포본(index.html) 안의 코드를 그대로 돌린다.
   ⚠ 2026-12-06 — 소스(billiard-hub.jsx)가 작업 통에서 사라진 일이 있었다.
     이제 ★저장소의 index.html 을 진짜로 삼는다. 주석까지 그대로 들어 있다.
   쓰는 법 :  node tests/<이름>-test.js      (저장소 맨 위에서)
   준비     :  npm install jsdom react@18 react-dom@18                       */
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const React = require('react'), ReactDOM = require('react-dom/client');

function boot(want) {
  global.React = React; global.ReactDOM = ReactDOM;
  const dom = new JSDOM('<!doctype html><div id="root"></div>',
    { pretendToBeVisual: true, url: 'https://cue.myjae.kr/' });
  const w = dom.window; global.window = w; global.document = w.document;
  /* ⚠ Node 22 의 navigator·location·history 는 그냥 대입이 안 된다 */
  Object.defineProperty(global, 'location', { configurable: true, writable: true, value: w.location });
  Object.defineProperty(global, 'history', { configurable: true, writable: true, value: w.history });
  Object.defineProperty(global, 'navigator', { value: w.navigator, configurable: true });
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.requestAnimationFrame = (f) => setTimeout(f, 0);
  w.confirm = () => true; global.confirm = () => true;
  Object.defineProperty(w, 'speechSynthesis', { configurable: true,
    value: { speak() {}, cancel() {}, resume() {}, getVoices() { return []; } } });
  global.SpeechSynthesisUtterance = function (t) { this.text = t; };
  global.fetch = w.fetch = async () => ({ ok: true, status: 200,
    async json() { return []; }, async text() { return '[]'; }, headers: { get: () => 'application/json' } });

  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  /* ★ 글자 표식으로 자른다 — 줄 번호로 자르면 CSS 한 줄만 늘어도 엉뚱한 데를 자른다 */
  const a = html.indexOf('<script>', html.indexOf('react-dom.production.min.js')) + '<script>'.length;
  const b = html.indexOf('class ErrBoundary');
  if (a < 10 || b < 0) throw new Error('index.html 에서 코드를 못 찾았다');
  const code = html.slice(a, b);
  return new Function('React', 'ReactDOM', code + `;return {${want.join(', ')}};`)(React, ReactDOM);
}

function tally() {
  let pass = 0, fail = 0;
  return {
    ok(name, cond) { if (cond) pass++; else { fail++; console.log('  실패 —', name); } },
    end() { console.log(`\n통과 ${pass} · 실패 ${fail}`); process.exit(fail ? 1 : 0); },
  };
}
module.exports = { boot, tally };
