/**
 * 柔情猫娘 · 状态机（骨架）
 * 数值口径按我们的设定：容量 45ml、吸收、兴奋、压抑、射精记录。
 */
export const CAPACITY_ML = 45;
const ABSORB_PER_HOUR = 0.8;

export const SEGS = {
  idle:   { label: '待机', loop: true },
  enter0: { label: '入场', loop: false },
  tease:  { label: '摩擦', loop: true },
  align:  { label: '对准', loop: true },
  sink:   { label: '进入', loop: false, next: 'ride' },
  ride:   { label: '抽插', loop: true },
  shot:   { label: '射精', loop: false, next: 'orgasm', record: true },
  orgasm: { label: '痉挛', loop: false, next: 'after' },
  after:  { label: '余韵', loop: true },
};

const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

export function createState(now = Date.now()) {
  return {
    v: 1,
    created: now,
    updated: now,
    seg: 'idle',
    allowShot: false,
    arousal: 12,
    wetness: 8,
    cavity: { stored: 0, carried: 0, total: 0, leaked: 0, capacity: CAPACITY_ML },
    creampie: { count: 0, today: 0, lastAt: null },
    scene: { inside: false, depth: 0, thrusts: 0, cervix: false },
    tokens: { total: 0, lastTurn: 0, lastAt: null },
    log: [],
  };
}

export function hydrate(raw, now = Date.now()) {
  const base = createState(now);
  if (!raw || typeof raw !== 'object') return base;
  const s = { ...base, ...raw };
  s.cavity = { ...base.cavity, ...(raw.cavity || {}) };
  s.creampie = { ...base.creampie, ...(raw.creampie || {}) };
  s.scene = { ...base.scene, ...(raw.scene || {}) };
  s.tokens = { ...base.tokens, ...(raw.tokens || {}) };
  s.log = Array.isArray(raw.log) ? raw.log.slice(0, 40) : [];
  return s;
}

function push(s, text, now) {
  s.log.unshift({ t: new Date(now).toISOString().slice(11, 19), text });
  s.log = s.log.slice(0, 40);
}

export function noteUsage(s, now, usage) {
  const total = Number(usage && (usage.totalTokens ?? usage.total_tokens ?? 0)) || 0;
  if (total <= 0) return;
  s.tokens.total += total;
  s.tokens.lastTurn = total;
  s.tokens.lastAt = now;
  // 消耗换兴奋：每 1k token 约 +0.6，别让它涨太快
  s.arousal = clamp(s.arousal + Math.min(8, total / 1000 * 0.6));
  s.wetness = clamp(s.wetness + Math.min(5, total / 1000 * 0.35));
}

export function tick(s, now = Date.now()) {
  const dtMin = Math.max(0, (now - (s.updated || now)) / 60000);
  if (dtMin > 0) {
    // 自然吸收
    const absorb = Math.min(s.cavity.stored, ABSORB_PER_HOUR / 60 * dtMin);
    s.cavity.stored = Math.max(0, s.cavity.stored - absorb);
    // 兴奋消退：每分钟 1.2，余韵段退得慢
    const decay = (s.seg === 'after' ? 0.4 : 1.2) * dtMin;
    s.arousal = clamp(s.arousal - decay);
    s.wetness = clamp(s.wetness - decay * 0.7);
    s.updated = now;
  }
  return s;
}

export function applyEvent(s, e, now = Date.now()) {
  const kind = String(e && e.kind || '');
  if (kind === 'seg') {
    const name = String(e.name || 'idle');
    if (SEGS[name]) {
      s.seg = name;
      s.allowShot = !!e.allow;
      push(s, '切到 ' + (SEGS[name].label || name), now);
    }
  } else if (kind === 'seg_done') {
    const cfg = SEGS[s.seg];
    if (cfg && !cfg.loop) {
      if (cfg.record) {
        const ml = Number(e.ml || 6);
        s.cavity.stored = Math.min(s.cavity.capacity, s.cavity.stored + ml);
        s.cavity.total += ml;
        s.creampie.count++; s.creampie.today++; s.creampie.lastAt = now;
        s.arousal = 100; s.wetness = 100;
        push(s, `射精 ${ml}ml · 累计 ${s.cavity.total.toFixed(0)}ml`, now);
      }
      s.seg = cfg.next || 'idle';
      push(s, '播完 · 进 ' + (SEGS[s.seg]?.label || s.seg), now);
    }
  } else if (kind === 'thrust') {
    const n = Math.max(1, Number(e.n || 1));
    s.scene.thrusts += n;
    s.arousal = clamp(s.arousal + 1.5 * n);
    s.wetness = clamp(s.wetness + n);
  } else if (kind === 'inside') {
    s.scene.inside = !!e.on;
    s.scene.depth = Number(e.depth || 0);
    s.scene.cervix = s.scene.depth >= 95;
  } else if (kind === 'pullout') {
    const carried = Math.min(s.cavity.stored, s.cavity.stored * 0.35);
    s.cavity.stored -= carried; s.cavity.carried += carried;
    s.scene.inside = false; s.scene.depth = 0; s.scene.cervix = false;
    push(s, `抽出 · 带出 ${carried.toFixed(1)}ml`, now);
  } else if (kind === 'reset') {
    Object.assign(s, createState(now));
  }
  s.updated = now;
  return s;
}

export function view(s) {
  return {
    seg: s.seg,
    allowShot: s.allowShot,
    arousal: Math.round(s.arousal),
    wetness: Math.round(s.wetness),
    cavity: { ...s.cavity, stored: +s.cavity.stored.toFixed(1) },
    creampie: s.creampie,
    scene: s.scene,
    tokens: s.tokens,
    segs: SEGS,
    log: s.log.slice(0, 12),
  };
}
