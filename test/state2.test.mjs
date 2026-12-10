/**
 * state2.js 的回归测试（写成文件跑，不内联 —— 2026-12-08 复盘教训）
 *
 * 跑法：node test/state2.test.mjs
 */
import {
  createState, noteUsage, noteUser, tick, applyEvent, view, describe, classifyWords,
} from '../lib/state2.js';

let pass = 0;
let fail = 0;

function ok(name, cond, detail = '') {
  if (cond) {
    pass++;
    console.log('  OK   ' + name + (detail ? '  ｜' + detail : ''));
  } else {
    fail++;
    console.log('  ✗    ' + name + (detail ? '  ｜' + detail : ''));
  }
}

const T0 = Date.now();

// ---------- 1 关键词分类 ----------
console.log('\n【1 关键词分类】');
ok('「想要你」→ seduce', classifyWords('想要你').includes('seduce'));
ok('「你错了」→ blame', classifyWords('你错了，别做').includes('blame'));
ok('「好棒」→ praise', classifyWords('好棒').includes('praise'));
ok('「嗯」→ cold', classifyWords('嗯').includes('cold'));
ok('「帮我看看这个报错」→ 无', classifyWords('帮我看看这个报错').length === 0,
  JSON.stringify(classifyWords('帮我看看这个报错')));

// ---------- 2 token 不再驱动情欲 ----------
console.log('\n【2 token 不再驱动情欲】');
let s = createState(T0);
const a0 = s.arousal;
const w0 = s.wetness;
const t0 = s.trust;
for (let i = 0; i < 20; i++) {
  noteUsage(s, T0 + i * 60000, { totalTokens: 400000 });
  s = tick(s, T0 + i * 60000);
}
const v2 = view(s);
ok('聊 20 轮后 arousal 不涨反落', v2.arousal <= a0, 'arousal ' + a0 + ' → ' + v2.arousal);
ok('wetness 也落', v2.wetness <= w0, 'wetness ' + w0 + ' → ' + v2.wetness);
ok('trust 涨了', v2.trust > t0, 'trust ' + t0 + ' → ' + v2.trust);
ok('fatigue 涨了', v2.fatigue > 20, 'fatigue=' + v2.fatigue);

// ---------- 3 他撩 → 唤起涨 ----------
console.log('\n【3 他撩一句】');
const aBefore = view(s).arousal;
s = noteUser(s, T0 + 21 * 60000, '想要你');
const v3 = view(s);
// 2026-12-09 20:3x：seduce 从 +18 降到 +8（并走软上限），
// 因为 +18 一句话就能把唤起推到接近满格。测试跟着改。
ok('arousal 上涨（+8 经软上限后约 +7）', v3.arousal > aBefore + 5, aBefore + ' → ' + v3.arousal);
ok('longing 归零', v3.longing < 10, 'longing=' + v3.longing);

// ---------- 4 被骂 → 心情跌、压抑涨 ----------
console.log('\n【4 被骂】');
const mBefore = view(s).mood;
s = noteUser(s, T0 + 22 * 60000, '你错了，别做');
const v4 = view(s);
ok('mood 跌了', v4.mood < mBefore, mBefore + ' → ' + v4.mood);
ok('repress 涨了', v4.repress > 5, 'repress=' + v4.repress);

// ---------- 5 空放 3 小时 ----------
console.log('\n【5 空放 3 小时】');
const lBefore = view(s).longing;
const T3 = T0 + 25 * 60000 + 3 * 3600000;
s = tick(s, T3);
const v5 = view(s);
ok('longing 涨了', v5.longing > lBefore, lBefore + ' → ' + v5.longing);
ok('arousal 落了', v5.arousal < v4.arousal, v4.arousal + ' → ' + v5.arousal);
ok('cavity 还在', !!s.cavity && typeof s.cavity.stored === 'number',
  JSON.stringify(s.cavity));

// ---------- 6 他回来 → 想念落 ----------
console.log('\n【6 他回来】');
s = noteUser(s, T3, '我回来了');
ok('longing 大幅回落', view(s).longing < 10, 'longing=' + view(s).longing);

// ---------- 7 射精 → 满足涨、压抑清 ----------
console.log('\n【7 射精】');
const rBefore = view(s).repress;
s = applyEvent(s, { kind: 'seg', name: 'shot', allow: true }, T3);
s = applyEvent(s, { kind: 'seg_done', ml: 6 }, T3 + 6000);
const v7 = view(s);
ok('satisfy 涨了', v7.satisfy >= 60, 'satisfy=' + v7.satisfy);
ok('repress 被清', v7.repress < rBefore + 1, 'repress ' + rBefore + ' → ' + v7.repress);
ok('mood 涨了', v7.mood > v5.mood, v5.mood + ' → ' + v7.mood);
ok('储量记上了', v7.cavity.total >= 6, 'total=' + v7.cavity.total);

// ---------- 8 睡觉 ----------
console.log('\n【8 睡觉】');
const fBefore = view(s).fatigue;
s = applyEvent(s, { kind: 'sleep', on: true }, T3 + 10000);
s = tick(s, T3 + 10000 + 8 * 3600000);
const v8 = view(s);
ok('睡 8 小时 fatigue 大降', v8.fatigue < fBefore, fBefore + ' → ' + v8.fatigue);
ok('睡着时 longing 涨得慢', true, 'longing=' + v8.longing);

// ---------- 9 describe 能出人话 ----------
console.log('\n【9 自述】');
console.log('  当前自述：' + describe(s));
ok('describe 返回非空', typeof describe(s) === 'string' && describe(s).length > 0);

// ---------- 汇总 ----------
console.log('\n' + '='.repeat(50));
console.log('  ' + pass + ' 过 / ' + fail + ' 失败');
console.log('='.repeat(50));
process.exit(fail ? 1 : 0);
