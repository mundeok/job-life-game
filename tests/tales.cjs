// 직업별 특별 엔딩 분기 검사: node tests/tales.cjs
// 51개 직업 × 엔딩 5개 = 255갈래를 모두 지나가 보고, 엔딩 이름·도감 기록·두 번째 선택이 직업마다 맞는지 본다.
const fs = require('fs'), vm = require('vm');
process.chdir(__dirname + '/..');
const src = f => fs.readFileSync(f, 'utf8');
vm.runInNewContext(`let S, B = {}, UI = {};
const PHASES = { wkPlan: () => 'plan', lifeLast: () => 'last' }, ACTIONS = {};
const esc = x => String(x), wjob = id => ({ name: id, icon: '*' }), wkAge = () => 30, wkYrs = () => 1, toast = () => {}, saveBook = () => {};
let endingCard = () => '', endingBook = () => '';
function wkApply() {} function moment() {} const window = {};
let render = () => {}, save = () => {};
` + src('js/epilogue.js') + src('js/tale-next.js') + src('js/tale-play.js') + src('tests/branches.txt'), { console });
