import fs from 'node:fs';

const f = './lib/state2.js';
let t = fs.readFileSync(f, 'utf8');
let n = 0;

function rep(a, b) {
  if (t.includes(a)) {
    t = t.replace(a, b);
    n++;
    console.log('  OK  ' + a.slice(0, 55).replace(/\n/g, ' '));
  } else {
    console.log('  ! 没找到 ' + a.slice(0, 55).replace(/\n/g, ' '));
  }
}

// ① createState 加 peakArousal
rep(
  '    heat: 15,\n    repress: 5,',
  '    heat: 15,\n    peakArousal: 0,\n    repress: 5,'
);

// ② tick 里改用峰值判断
rep(
  '  // 想要但没得到 → 压抑积起来\n  if (s.arousal > 55 && s.satisfy < 40) {\n    s.repress = clamp(s.repress + 8 * dtH);\n  }',
  '  // 想要但没得到 → 压抑积起来\n  // 用「今天想过的最高点」判断，不是「此刻」——\n  // 因为 arousal 两小时就衰减到 0，用此刻判断等于永远不憋\n  s.peakArousal = Math.max(s.peakArousal || 0, s.arousal);\n  if (s.peakArousal > 55 && s.satisfy < 40) {\n    s.repress = clamp(s.repress + 8 * dtH);\n  }'
);

// ③ 满足时清峰值
rep(
  '        s.repress = clamp(s.repress * 0.2);',
  '        s.repress = clamp(s.repress * 0.2);\n        s.peakArousal = 0;'
);

// ④ set 事件允许设 peakArousal
rep(
  "const allowed = ['arousal', 'wetness', 'heat', 'repress', 'satisfy',",
  "const allowed = ['arousal', 'wetness', 'heat', 'repress', 'satisfy', 'peakArousal',"
);

// ⑤ view 里带出 peakArousal（方便排查）
rep(
  '    wetness: Math.round(s.wetness),',
  '    wetness: Math.round(s.wetness),\n    peakArousal: Math.round(s.peakArousal || 0),'
);

fs.writeFileSync(f, t);
console.log('\n共改 ' + n + ' 处');
