const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const gameSource = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const Rules = require('../game-rules.js');

test('normalizes a movement vector without changing its direction', () => {
  const v = Rules.normalizeVector(3, 4);
  assert.ok(Math.abs(v.x - 0.6) < 1e-9);
  assert.ok(Math.abs(v.y - 0.8) < 1e-9);
});

test('zero movement remains zero instead of producing NaN', () => {
  assert.deepEqual(Rules.normalizeVector(0, 0), { x: 0, y: 0 });
});

test('XP thresholds rise by 35 starting at 80', () => {
  assert.equal(Rules.xpThreshold(1), 80);
  assert.equal(Rules.xpThreshold(2), 115);
  assert.equal(Rules.xpThreshold(5), 220);
});

test('later waves shorten the spawn interval but never exceed the floor', () => {
  assert.ok(Rules.spawnInterval(4) < Rules.spawnInterval(1));
  assert.equal(Rules.spawnInterval(30), 0.34);
});

test('enemy definitions contain positive health and movement values', () => {
  for (const type of ['skitter', 'hunter', 'artillery', 'sentinel', 'splitter', 'lancer']) {
    const enemy = Rules.enemyStats(type, 3, false);
    assert.ok(enemy.hp > 0, `${type} hp`);
    assert.ok(enemy.speed > 0, `${type} speed`);
    assert.ok(enemy.radius > 0, `${type} radius`);
  }
});

test('elite scaling increases both health and score reward', () => {
  const normal = Rules.enemyStats('hunter', 3, false);
  const elite = Rules.enemyStats('hunter', 3, true);
  assert.ok(elite.hp > normal.hp);
  assert.ok(elite.score > normal.score);
});

test('boss phase changes at half health', () => {
  assert.equal(Rules.bossPhase(1600, 1600), 1);
  assert.equal(Rules.bossPhase(801, 1600), 1);
  assert.equal(Rules.bossPhase(800, 1600), 2);
  assert.equal(Rules.bossPhase(0, 1600), 3);
});

test('kill score is different for elite and boss enemies', () => {
  assert.equal(Rules.killScore('hunter', false), 100);
  assert.equal(Rules.killScore('hunter', true), 350);
  assert.equal(Rules.killScore('boss', false), 2500);
});

test('upgrade values are returned for each supported upgrade', () => {
  assert.equal(Rules.upgrade('overclock').fireRate, 0.88);
  assert.equal(Rules.upgrade('prism').pierce, 1);
  assert.equal(Rules.upgrade('hull').maxHp, 20);
  assert.equal(Rules.upgrade('magnet').magnet, 1.35);
  assert.equal(Rules.upgrade('phase').dashCooldown, 0.82);
  assert.equal(Rules.upgrade('pulse').pulseCharge, 20);
  assert.equal(Rules.upgrade('chain').chain, 1);
  assert.equal(Rules.upgrade('drones').drones, 2);
  assert.equal(Rules.upgrade('aegis').shieldMax, 25);
  assert.equal(Rules.upgrade('aegis').shieldRegen, 1.5);
  assert.equal(Rules.upgrade('phaseEcho').dashDamage, 44);
});

test('unknown upgrade keys fail explicitly', () => {
  assert.throws(() => Rules.upgrade('not-real'), /Unknown upgrade/);
});

test('contact damage remains a readable single-hit value, not a frame-scaled fraction', () => {
  assert.equal(Rules.contactDamage(8), 5);
  assert.equal(Rules.contactDamage(17), 10);
});

test('boss phase enters the final phase at or below 25 percent health', () => {
  assert.equal(Rules.bossPhase(1600, 1600), 1);
  assert.equal(Rules.bossPhase(801, 1600), 1);
  assert.equal(Rules.bossPhase(800, 1600), 2);
  assert.equal(Rules.bossPhase(401, 1600), 2);
  assert.equal(Rules.bossPhase(400, 1600), 3);
  assert.equal(Rules.bossPhase(0, 1600), 3);
});

test('swept projectile collision catches a target crossed between frames', () => {
  assert.equal(Rules.segmentCircleHit(0, 0, 100, 0, 50, 4, 8), true);
  assert.equal(Rules.segmentCircleHit(0, 0, 100, 0, 50, 8, 8), true);
  assert.equal(Rules.segmentCircleHit(0, 0, 100, 0, 50, 9, 8), false);
});

test('swept projectile collision handles zero-length segments', () => {
  assert.equal(Rules.segmentCircleHit(10, 10, 10, 10, 12, 10, 2), true);
  assert.equal(Rules.segmentCircleHit(10, 10, 10, 10, 13, 10, 2), false);
});

test('a projectile registers a target once but can register other targets', () => {
  const hitTargets = [];
  assert.equal(Rules.registerHit(hitTargets, 'enemy-a'), true);
  assert.equal(Rules.registerHit(hitTargets, 'enemy-a'), false);
  assert.equal(Rules.registerHit(hitTargets, 'enemy-b'), true);
  assert.deepEqual(hitTargets, ['enemy-a', 'enemy-b']);
});

test('Rift Lancer has bounded positive combat stats and distinct damage', () => {
  const lancer = Rules.enemyStats('lancer', 3, false);
  assert.ok(lancer.hp >= 1);
  assert.ok(lancer.speed > 0);
  assert.ok(lancer.radius > 0);
  assert.ok(lancer.damage >= 10);
  assert.ok(lancer.score > 100);
});

test('runtime title and mission brief describe Expedition Update 1.1 content', () => {
  assert.match(gameSource, /EXPEDITION UPDATE 1\.1/);
  assert.match(gameSource, /RIFT HERALD/);
  assert.match(gameSource, /25%/);
  assert.match(gameSource, /ION STORM/);
  assert.match(gameSource, /GRAVITY WAKE/);
});