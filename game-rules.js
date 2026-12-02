(function (root) {
  'use strict';

  const ENEMIES = {
    skitter:   { hp: 28, speed: 142, radius: 11, damage: 8, score: 100, xp: 13, color: 'coral' },
    hunter:    { hp: 52, speed: 88, radius: 16, damage: 12, score: 100, xp: 20, color: 'violet' },
    artillery: { hp: 45, speed: 55, radius: 15, damage: 10, score: 100, xp: 22, color: 'amber' },
    sentinel:  { hp: 110, speed: 38, radius: 22, damage: 17, score: 100, xp: 31, color: 'ice' },
    splitter:  { hp: 64, speed: 68, radius: 18, damage: 11, score: 100, xp: 25, color: 'lime' },
    lancer:    { hp: 78, speed: 76, radius: 14, damage: 18, score: 160, xp: 30, color: 'cyan' },
    siphon:    { hp: 68, speed: 58, radius: 17, damage: 14, score: 180, xp: 34, color: 'mint' },
    mini:      { hp: 18, speed: 155, radius: 8, damage: 6, score: 35, xp: 6, color: 'lime' }
  };

  const UPGRADES = {
    overclock: { fireRate: 0.88, label: 'Overclock' },
    prism: { pierce: 1, label: 'Prism Core' },
    drones: { drones: 2, label: 'Seeker Drones' },
    phase: { dashCooldown: 0.82, label: 'Phase Weave' },
    hull: { maxHp: 20, heal: 20, label: 'Hull Plating' },
    magnet: { magnet: 1.35, label: 'Magnet Field' },
    chain: { chain: 1, label: 'Chain Arc' },
    pulse: { pulseCharge: 20, label: 'Pulse Capacitor' },
    aegis: { shieldMax: 25, shieldRestore: 25, shieldRegen: 1.5, label: 'Aegis Matrix' },
    phaseEcho: { dashDamage: 44, label: 'Phase Echo' },
    aegisOrbit: { guardOrbs: 1, label: 'Aegis Orbit' }
  };

  function normalizeVector(x, y) {
    const length = Math.hypot(x, y);
    if (!length) return { x: 0, y: 0 };
    return { x: x / length, y: y / length };
  }

  function xpThreshold(level) {
    return 80 + Math.max(0, level - 1) * 35;
  }

  function spawnInterval(wave) {
    return Math.max(0.34, 1.22 - Math.max(0, wave - 1) * 0.13);
  }

  function enemyStats(type, wave, elite) {
    const base = ENEMIES[type];
    if (!base) throw new Error(`Unknown enemy type: ${type}`);
    const waveScale = 1 + Math.max(0, wave - 1) * 0.095;
    const eliteScale = elite ? 1.85 : 1;
    return {
      ...base,
      hp: Math.round(base.hp * waveScale * eliteScale),
      speed: base.speed * (1 + Math.max(0, wave - 1) * 0.025),
      radius: base.radius * (elite ? 1.18 : 1),
      damage: Math.round(base.damage * (elite ? 1.5 : 1)),
      score: elite ? 350 : base.score,
      xp: Math.round(base.xp * (elite ? 1.7 : 1)),
      elite: !!elite
    };
  }

  function bossPhase(hp, maxHp) {
    if (!(maxHp > 0)) return 3;
    if (hp > maxHp * 0.5) return 1;
    if (hp > maxHp * 0.25) return 2;
    return 3;
  }

  function segmentCircleHit(x1, y1, x2, y2, cx, cy, radius) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared > 0
      ? Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lengthSquared))
      : 0;
    const closestX = x1 + dx * t;
    const closestY = y1 + dy * t;
    const offsetX = cx - closestX;
    const offsetY = cy - closestY;
    return offsetX * offsetX + offsetY * offsetY <= radius * radius;
  }

  function registerHit(hitTargets, targetId) {
    if (!Array.isArray(hitTargets)) throw new TypeError('hitTargets must be an array');
    if (hitTargets.includes(targetId)) return false;
    hitTargets.push(targetId);
    return true;
  }

  function sweptRingHit(x1, y1, x2, y2, cx, cy, previousRadius, currentRadius, halfThickness) {
    const values = [x1, y1, x2, y2, cx, cy, previousRadius, currentRadius, halfThickness];
    if (!values.every(Number.isFinite)) return false;
    const thickness = Math.max(0, halfThickness);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const radiusDelta = currentRadius - previousRadius;
    const signedDistance = (t) => Math.hypot(x1 + dx * t - cx, y1 + dy * t - cy) - (previousRadius + radiusDelta * t);

    // Distance from a linearly moving point to a linearly expanding circle is convex.
    // A short ternary search finds the minimum signed gap; the maximum lies at an endpoint.
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i++) {
      const left = (2 * low + high) / 3;
      const right = (low + 2 * high) / 3;
      if (signedDistance(left) <= signedDistance(right)) high = right;
      else low = left;
    }
    const minimum = Math.min(signedDistance(0), signedDistance(1), signedDistance((low + high) * 0.5));
    const maximum = Math.max(signedDistance(0), signedDistance(1));
    return minimum <= thickness && maximum >= -thickness;
  }

  function sweptRingContactTime(x1, y1, x2, y2, cx, cy, previousRadius, currentRadius, halfThickness) {
    const values = [x1,y1,x2,y2,cx,cy,previousRadius,currentRadius,halfThickness];
    if (!values.every(Number.isFinite)) return null;
    const thickness = Math.max(0, halfThickness), dx=x2-x1, dy=y2-y1, dr=currentRadius-previousRadius;
    const gap=t=>Math.hypot(x1+dx*t-cx,y1+dy*t-cy)-(previousRadius+dr*t);
    const inside=t=>Math.abs(gap(t))<=thickness+1e-7;
    if(inside(0)) return 0;
    let prev=0;
    for(let i=1;i<=32;i++){
      const t=i/32;
      if(inside(t)){
        let lo=prev,hi=t; const start=gap(lo),boundary=start>thickness?thickness:-thickness;
        for(let j=0;j<24;j++){const mid=(lo+hi)*.5,val=gap(mid);if(start>thickness?val>boundary:val<boundary)lo=mid;else hi=mid;}
        return (lo+hi)*.5;
      }
      prev=t;
    }
    return null;
  }

  function isAngleInArc(angle, centerAngle, halfWidth) {
    if (![angle, centerAngle, halfWidth].every(Number.isFinite)) return false;
    const delta = Math.atan2(Math.sin(angle - centerAngle), Math.cos(angle - centerAngle));
    return Math.abs(delta) <= Math.min(Math.PI, Math.max(0, halfWidth));
  }

  function contactDamage(rawDamage) {
    return Math.max(5, Math.round(rawDamage * 0.6));
  }

  function killScore(type, elite) {
    if (type === 'boss') return 2500;
    return elite ? 350 : 100;
  }

  function upgrade(key) {
    const value = UPGRADES[key];
    if (!value) throw new Error(`Unknown upgrade: ${key}`);
    return { ...value };
  }

  const api = {
    normalizeVector,
    xpThreshold,
    spawnInterval,
    enemyStats,
    bossPhase,
    contactDamage,
    segmentCircleHit,
    sweptRingHit,
    sweptRingContactTime,
    isAngleInArc,
    registerHit,
    killScore,
    upgrade,
    enemyTypes: Object.keys(ENEMIES),
    upgradeTypes: Object.keys(UPGRADES)
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NovaRules = api;
})(typeof window !== 'undefined' ? window : globalThis);