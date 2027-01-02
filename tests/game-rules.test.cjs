const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const gameSource = fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');
const indexSource = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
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

test('slightly faster spawn pacing stays bounded at the revised floor', () => {
  assert.ok(Rules.spawnInterval(4) < Rules.spawnInterval(1));
  assert.equal(Rules.spawnInterval(1), 1.1);
  assert.equal(Rules.spawnInterval(30), 0.45);
  assert.equal(Rules.spawnInterval(30, 1), 0.45);
});

test('enemy definitions contain positive health and movement values', () => {
  for (const type of ['skitter', 'hunter', 'artillery', 'sentinel', 'splitter', 'lancer']) {
    const enemy = Rules.enemyStats(type, 3, false);
    assert.ok(enemy.hp > 0, `${type} hp`);
    assert.ok(enemy.speed > 0, `${type} speed`);
    assert.ok(enemy.radius > 0, `${type} radius`);
  }
});

test('hero and elite ranks appear slightly more often while retaining active caps', () => {
  assert.equal(Rules.enemyRankForSpawn(4, 7, 0, 0), 'hero');
  assert.equal(Rules.enemyRankForSpawn(4, 7, 0, 1), 'normal');
  assert.equal(Rules.enemyRankForSpawn(2, 4, 0, 0), 'elite');
  assert.equal(Rules.enemyRankForSpawn(2, 4, 3, 0), 'normal');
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
  assert.equal(Rules.upgrade('magnet').magnet, 1.05);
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

test('runtime title and stage HUD describe Ascension Update 3.3.11', () => {
  assert.match(gameSource, /ASCENSION UPDATE 3.3.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3.3.11/);
  assert.doesNotMatch(gameSource, /AEGIS PROTOCOL UPDATE 1\.3\.2/);
  assert.doesNotMatch(indexSource, /AEGIS PROTOCOL UPDATE 1\.3\.2/);
  assert.match(gameSource, /RIFT HERALD/);
  assert.match(gameSource, /25%/);
  assert.match(gameSource, /ION STORM/);
  assert.match(gameSource, /GRAVITY WAKE/);
});

test('swept Rift Bloom collision catches a ring crossing between simulation ticks', () => {
  assert.equal(Rules.sweptRingHit(150, 0, 150, 0, 0, 0, 100, 160, 10), true);
  assert.equal(Rules.sweptRingHit(80, 0, 145, 0, 0, 0, 100, 105, 6), true);
  assert.equal(Rules.sweptRingHit(250, 0, 250, 0, 0, 0, 100, 160, 10), false);
  assert.equal(Rules.sweptRingHit(75, 0, 75, 0, 0, 0, 100, 160, 10), false);
});

test('Rift Bloom safe corridor angle wraps cleanly across the -PI/PI boundary', () => {
  assert.equal(Rules.isAngleInArc(Math.PI - 0.08, -Math.PI + 0.08, 0.2), true);
  assert.equal(Rules.isAngleInArc(0, Math.PI, 0.2), false);
  assert.equal(Rules.isAngleInArc(0.24, 0, 0.2), false);
});

test('Rift Siphon has bounded positive combat stats and remains weaker than a boss', () => {
  const siphon = Rules.enemyStats('siphon', 4, false);
  const elite = Rules.enemyStats('siphon', 4, true);
  assert.ok(siphon.hp > 0 && siphon.hp < 500);
  assert.ok(siphon.speed > 0 && siphon.speed < 100);
  assert.ok(siphon.radius >= 12 && siphon.radius <= 22);
  assert.ok(siphon.damage >= 10);
  assert.ok(siphon.score >= 150);
  assert.ok(elite.hp > siphon.hp);
});

test('Rift Siphon and Rift Bloom runtime hooks expose their counterplay telegraphs', () => {
  assert.match(gameSource, /siphonState:\s*type === 'siphon'/);
  assert.match(gameSource, /SIPHON LOCK/);
  assert.match(gameSource, /RIFT BLOOM/);
  assert.match(gameSource, /FOLLOW THE OPEN ARC/);
  assert.match(gameSource, /hitTargets/);
});

test('window focus loss clears held keyboard, mouse, touch fire and movement input', () => {
  assert.match(gameSource, /input\.keys\.clear\(\)/);
  assert.match(gameSource, /addEventListener\('blur'/);
  assert.match(gameSource, /input\.mouse\.down = false/);
  assert.match(gameSource, /input\.touchFire = false/);
  assert.match(gameSource, /input\.touchMove\.active = false/);
});

test('mouse and pen hold-fire starts on the primary contact and releases outside the canvas', () => {
  assert.match(gameSource, /canvas\.addEventListener\('pointerdown', event => \{\s*if \(game\.phase !== 'playing'\) return;\s*if \(\(event\.pointerType === 'mouse' \|\| event\.pointerType === 'pen'\) && event\.button === 0\) \{\s*canvas\.focus\(\);\s*input\.mouse\.down = true;/);
  assert.match(gameSource, /window\.addEventListener\('pointerup', event => \{ if \(event\.pointerType === 'mouse' \|\| event\.pointerType === 'pen'\) input\.mouse\.down = false; \}\);/);
  assert.match(gameSource, /else if \(input\.mouse\.down\) \{\s*p\.angle = Math\.atan2/);
});

test('touch hold-fire captures its pointer and clears on release or cancellation', () => {
  assert.ok(gameSource.includes("const fire = $('touchFire');"));
  assert.ok(gameSource.includes('fire.setPointerCapture(event.pointerId)'));
  assert.match(gameSource, /input\.touchFire = true/);
  assert.match(gameSource, /fire\.addEventListener\('pointerup', stopFire\); fire\.addEventListener\('pointercancel', stopFire\); fire\.addEventListener\('lostpointercapture', stopFire\);/);
  assert.match(gameSource, /if \(input\.touchFire \|\| input\.keys\.has\('KeyF'\) \|\| input\.gamepad\.fire\)[\s\S]*?shoot\(\);/);
});

test('keyboard and touch Pulse controls share the full-charge and stun gate', () => {
  assert.match(gameSource, /key === 'KeyQ'\) activatePulse\(\)/);
  assert.ok(gameSource.includes("$('touchPulse').addEventListener('click'"));
  assert.match(gameSource, /if \(game\.phase !== 'playing' \|\| !p \|\| p\.pulse < p\.pulseMax \|\| p\.stunTimer > 0\) return;/);
  assert.match(gameSource, /p\.pulse = 0;/);
});


test('transient ring effects are capped to prevent unbounded visual-state growth', () => {
  assert.match(gameSource, /game\.rings\.length > 120/);
});


test('Rift Siphon is limited to Sector 4 and capped at two active units', () => {
  assert.ok(gameSource.includes('Rules.planetarySpecialSpawnTypes(game.planetId, types, wave, game.spawnedThisWave, activeTypes)'));
  assert.match(Rules.planetarySpecialSpawnTypes.toString(), /resolvedStage >= 6 && resolvedSpawnIndex % 9 === 6/);
  assert.match(Rules.planetarySpecialSpawnTypes.toString(), /Number\(active\.siphon \|\| 0\) < 2/);
});

test('a defeated Rift Siphon guarantees a Pulse Cell and collecting it restores pulse', () => {
  assert.match(gameSource, /enemy\.type === 'siphon'\) spawnPickup\(enemy\.x, enemy\.y, 'pulse', 22\)/);
  assert.match(gameSource, /pickup\.type === 'pulse'/);
  assert.match(gameSource, /p\.pulse \+= restored/);
});

test('Rift Bloom life and radius scale with the active viewport', () => {
  assert.match(gameSource, /maxRadius: Math\.hypot\(W, H\) \* 0\.72/);
  assert.match(gameSource, /life: Math\.hypot\(W, H\) \* 0\.72 \/ 245 \+ 1\.4/);
});


test('swept ring contact time returns the first frame fraction for an expanding front', () => {
  const contact = Rules.sweptRingContactTime(150, 0, 150, 0, 0, 0, 100, 160, 10);
  assert.ok(contact !== null);
  assert.ok(Math.abs(contact - (40 / 60)) < 1e-6);
});

test('swept ring contact time handles an object leaving the inner hole', () => {
  const contact = Rules.sweptRingContactTime(80, 0, 145, 0, 0, 0, 100, 105, 6);
  assert.ok(contact !== null);
  assert.ok(contact > 0.15 && contact < 0.35);
});

test('swept ring contact time returns null for misses and invalid input', () => {
  assert.equal(Rules.sweptRingContactTime(250, 0, 250, 0, 0, 0, 100, 160, 10), null);
  assert.equal(Rules.sweptRingContactTime(NaN, 0, 10, 0, 0, 0, 0, 10, 2), null);
});

test('Aegis Orbit is a bounded defensive upgrade', () => {
  const upgrade = Rules.upgrade('aegisOrbit');
  assert.equal(upgrade.guardOrbs, 1);
  assert.equal(upgrade.label, 'Aegis Orbit');
  assert.ok(Rules.upgradeTypes.includes('aegisOrbit'));
});

test('Aegis Orbit runtime creates interceptors, recharge windows and visual telegraphs', () => {
  assert.match(gameSource, /guardOrbs:\s*0/);
  assert.match(gameSource, /guardTimers/);
  assert.match(gameSource, /Aegis Orbit/);
  assert.match(gameSource, /guardTimers/);
  assert.match(gameSource, /AEGIS ORBIT/);
});

test('Rift Bloom evaluates the rotating safe arc at the swept contact time', () => {
  assert.match(gameSource, /Rules\.sweptRingContactTime/);
  assert.match(gameSource, /gapAngleAt/);
  assert.match(gameSource, /previousGapAngle/);
});


test('swept ring contact time cannot tunnel through a thin annulus at high speed', () => {
  const contact = Rules.sweptRingContactTime(-1000, 0, 1000, 0, 0, 0, 100, 100, 1);
  assert.ok(contact !== null);
  assert.ok(Math.abs(contact - 0.4495) < 1e-6);
});

test('safe Rift Bloom passage resolves the target once even if the opening rotates later', () => {
  const targets = [];
  assert.equal(Rules.resolveRingContact(targets, 'pilot', 0.02, 0, 0.2), false);
  assert.equal(Rules.resolveRingContact(targets, 'pilot', Math.PI, 0, 0.2), null);
  assert.deepEqual(targets, ['pilot']);
  assert.equal(Rules.resolveRingContact(targets, 'warden', Math.PI, 0, 0.2), true);
});

test('Rift Bloom resolves player, normal enemies, Herald and Warden through one contact registry', () => {
  assert.match(gameSource, /hitTargets:\s*\[\]/);
  assert.match(gameSource, /Rules\.resolveRingContact\(\s*weather\.hitTargets, 'player'/);
  assert.match(gameSource, /Rules\.resolveRingContact\(\s*weather\.hitTargets, enemy\.id/);
  assert.match(gameSource, /entry\.id, angle, gapAngleAt\(contact\)/);
  assert.match(gameSource, /boss\.previousX = boss\.x/);
  assert.match(gameSource, /herald\.previousX = herald\.x|herald\.previousX=herald\.x/);
});

test('Aegis Orbit intercepts relative moving-circle paths and respects cooldowns', () => {
  const guards = [
    { x0: 50, y0: -20, x1: 50, y1: 20, cooldown: 0.7 },
    { x0: 70, y0: -20, x1: 70, y1: 20, cooldown: 0 }
  ];
  assert.equal(Rules.findReadyGuardIntercept(0, 0, 100, 0, guards, 8), 1);
  assert.equal(Rules.findReadyGuardIntercept(0, 0, 100, 0, guards.map(g => ({ ...g, cooldown: 1 })), 8), -1);
  assert.equal(Rules.findReadyGuardIntercept(0, 80, 100, 80, guards, 8), -1);
});

test('Aegis Orbit limits satellites and applies one 1.05-second cooldown per intercepted shot', () => {
  assert.match(gameSource, /Math\.min\(2, pilot\.guardOrbs\)/);
  assert.match(gameSource, /pilot\.guardTimers\[guardIndex\] = 1\.05/);
  assert.match(gameSource, /Rules\.findReadyGuardIntercept/);
});


test('player arena bounds include the full visible canvas while preserving ship radius', () => {
  assert.deepEqual(Rules.arenaBounds(1280, 720, 15), {
    minX: 15, maxX: 1265, minY: 15, maxY: 705
  });
  assert.match(gameSource, /return Rules\.arenaBounds\(W, H, game\.player\?\.radius \|\| 15\)/);
});

test('Rift Lancer dash distance is four times the former travel distance and stops at arena edges', () => {
  assert.ok(Math.abs(620 * 0.28 * 4 - 694.4) < 1e-9);
  assert.equal(Rules.rayDistanceToBounds(300, 200, 1, 0, 1280, 720, 14, 694.4), 694.4);
  assert.equal(Rules.rayDistanceToBounds(1200, 200, 1, 0, 1280, 720, 14, 694.4), 66);
  assert.match(gameSource, /LANCER_DASH_MULTIPLIER = 4/);
  assert.match(gameSource, /enemy\.dashTimer = enemy\.dashDistance \/ LANCER_DASH_SPEED/);
});

test('Rift Lancer emits four low-damage cross projectiles once at dash completion', () => {
  assert.deepEqual(Rules.crossDirections(), [
    { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }
  ]);
  assert.match(gameSource, /LANCER_BURST_DAMAGE = 6/);
  assert.match(gameSource, /LANCER_BURST_RADIUS = 2\.8/);
  assert.match(gameSource, /fireLancerCrossBurst\(enemy\)/);
  assert.match(gameSource, /shape: 'cross'/);
});

test('orbital Rift Siphon beam reaches beyond every edge of the active screen', () => {
  assert.equal(Rules.fullScreenBeamRange(1280, 720, 1280, 64) > Math.hypot(1280, 720), true);
  assert.equal(Rules.fullScreenBeamRange(390, 844, 1280, 64), 1280);
  assert.match(gameSource, /playerNearBeam\(p, enemy, enemy\.siphonAngle, orbitalBeamLength\(\), 24\)/);
  assert.match(gameSource, /Rules\.fullScreenBeamRange\(W, H, 1280, 64\)/);
});

test('new XP and reward drops are clamped to the visible arena', () => {
  assert.match(gameSource, /const safeX = clamp\(x, radius \+ 2, W - radius - 2\)/);
  assert.match(gameSource, /const safeY = clamp\(y, radius \+ 2, H - radius - 2\)/);
  assert.match(gameSource, /const minPickupX = pickup\.radius \+ 2/);
  assert.match(gameSource, /const minPickupY = pickup\.radius \+ 2/);
});


test('adaptive canvas resolution preserves normal detail and caps oversized backing buffers', () => {
  assert.equal(Rules.renderPixelRatio(1920, 1080, 2, 1.75, 8294400), 1.75);
  assert.equal(Rules.renderPixelRatio(1280, 720, 1.5, 1.75, 8294400), 1.5);
  assert.equal(Rules.renderPixelRatio(3840, 2160, 2, 1.75, 8294400), 1);
  assert.ok(Rules.renderPixelRatio(2560, 1440, 2, 1.75, 8294400) <= 1.5);
  assert.equal(Rules.renderPixelRatio(0, 1080, 2, 1.75, 8294400), 1);
  assert.match(gameSource, /Rules\.renderPixelRatio\(W, H, window\.devicePixelRatio \|\| 1, 1\.75, 8294400\)/);
});

test('particle budget is a strict hard cap', () => {
  assert.match(gameSource, /if \(game\.particles\.length >= 450\) return/);
});

test('active enemy roster counts live archetypes and rank classes in one safe pass', () => {
  const roster = Rules.activeEnemyRoster([
    { type: 'skitter', elite: true },
    { type: 'skitter', dead: true, elite: true },
    { type: 'phaseWraith', hero: true },
    { type: 'relay' },
    null,
    { dead: false, elite: true }
  ]);

  assert.deepEqual({ ...roster.byType }, { skitter: 1, phaseWraith: 1, relay: 1 });
  assert.equal(roster.elite, 2);
  assert.equal(roster.hero, 1);
  assert.equal(Object.getPrototypeOf(roster.byType), null);
  assert.deepEqual({ ...Rules.activeEnemyRoster(null).byType }, {});
});

test('enemy spawn selection reuses the one-pass roster snapshot', () => {
  const start = gameSource.indexOf('function spawnEnemy()');
  const end = gameSource.indexOf('function spawnHerald()', start);
  const spawnSource = gameSource.slice(start, end);

  assert.ok(start >= 0 && end > start);
  assert.match(spawnSource, /Rules\.activeEnemyRoster\(game\.enemies\)/);
  assert.doesNotMatch(spawnSource, /game\.enemies\.filter\(/);
  assert.match(spawnSource, /activeRoster\.elite, activeRoster\.hero/);
});

test('joystick clears held movement when pointer capture is lost', () => {
  assert.match(gameSource, /const onJoyEnd = \(event\) => \{\s*if \(input\.touchMove\.pointerId !== event\.pointerId\) return;\s*input\.touchMove\.active = false; input\.touchMove\.pointerId = null; input\.touchMove\.x = 0; input\.touchMove\.y = 0;/);
  assert.match(gameSource, /zone\.addEventListener\('lostpointercapture', onJoyEnd\)/);
});

test('small-screen touch controls stay within responsive viewport layouts', () => {
  assert.match(indexSource, /height:100dvh/);
  assert.match(indexSource, /@media\(max-width:380px\)/);
  assert.match(indexSource, /@media\(max-height:560px\) and \(max-width:760px\)/);
  assert.doesNotMatch(indexSource, /maximum-scale=1/);
  assert.match(gameSource, /rect\.width - knob\.offsetWidth/);
  assert.match(gameSource, /window\.visualViewport/);
});

test('touch controls and canvas expose accessible descriptions', () => {
  assert.match(indexSource, /id="gameCanvas" tabindex="0" role="img" aria-label=/);
  assert.match(indexSource, /id="touchControls" role="group" aria-label=/);
  assert.match(indexSource, /id="joyZone" tabindex="0" role="group" aria-label=/);
  assert.match(indexSource, /aria-label="Phase dash"/);
  assert.match(indexSource, /aria-label="Relic pulse"/);
  assert.match(indexSource, /aria-label="Fire weapon and auto-aim at the nearest target"/);
});

test('release page keeps runtime scripts local and updates both cache keys', () => {
  const scriptSources = [...indexSource.matchAll(/<script[^>]+src=["']([^"']+)/gi)].map(match => match[1]);
  assert.deepEqual(scriptSources, [
    'game-rules.js?v=nova-elite-resonance-20270102a',
    'game.js?v=nova-elite-resonance-20270102a'
  ]);
  assert.ok(scriptSources.every(source => !/^https?:/i.test(source)));
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


test('Magnet strength adds eight percentage points per stack and caps at five', () => {
  assert.equal(Rules.magnetPullStrength(0), 0);
  assert.equal(Rules.magnetPullStrength(1), 0.08);
  assert.equal(Rules.magnetPullStrength(3), 0.24);
  assert.equal(Rules.magnetPullStrength(5), 0.4);
  assert.equal(Rules.magnetPullStrength(9), 0.4);
  assert.equal(Rules.magnetPullSpeed(Rules.magnetPullStrength(1)), 24);
  assert.equal(Rules.magnetPullSpeed(Rules.magnetPullStrength(5)), 120);
});

test('Magnet upgrade adds exactly 5 percent strength and retains a five-stack limit', () => {
  const magnet = Rules.upgrade('magnet');
  assert.equal(magnet.magnet, 1.05);
  assert.equal(magnet.magnetStrength, 0.08);
  assert.equal(magnet.maxStacks, 5);
  assert.match(gameSource, /magnetStrength:\s*0/);
  assert.match(gameSource, /p\.magnetStrength = Rules\.magnetPullStrength\(p\.upgrades\.magnet\)/);
});

test('global Magnet field draws every salvage pickup across the arena at a gentle bounded speed', () => {
  assert.match(gameSource, /const globalPullSpeed = Rules\.magnetPullSpeed\(p\.magnetStrength\)/);
  assert.match(gameSource, /pickup\.x \+= dx \/ d \* globalPullSpeed \* dt/);
  assert.match(gameSource, /pickup\.y \+= dy \/ d \* globalPullSpeed \* dt/);
  assert.match(gameSource, /pickup\.life = Math\.max\(pickup\.life, Math\.min\(180, d \/ globalPullSpeed \+ 0\.5\)\)/);
  assert.doesNotMatch(gameSource, /pickup\.type === 'xp' && p\.magnetStrength > 0/);
});

test('Elite enemies gain speed, health and damage without a hero shield', () => {
  const normal = Rules.enemyStats('hunter', 3, 'normal');
  const elite = Rules.enemyStats('hunter', 3, 'elite');
  assert.equal(elite.elite, true);
  assert.equal(elite.hero, false);
  assert.ok(elite.hp > normal.hp);
  assert.ok(elite.speed > normal.speed);
  assert.ok(elite.damage > normal.damage);
  assert.equal(elite.heroShieldMax, 0);
});

test('Hero enemies have a distinct rank and a rechargeable personal shield', () => {
  const normal = Rules.enemyStats('sentinel', 4, 'normal');
  const hero = Rules.enemyStats('sentinel', 4, 'hero');
  assert.equal(hero.hero, true);
  assert.equal(hero.elite, false);
  assert.ok(hero.hp > normal.hp);
  assert.ok(hero.damage > normal.damage);
  assert.ok(hero.heroShieldMax > 0);
  assert.match(gameSource, /heroShieldDelay/);
  assert.match(gameSource, /heroShieldRegen/);
});

test('rare enemy rank selection respects wave gates and active-rank limits', () => {
  assert.equal(Rules.enemyRankForSpawn(1, 8, 0, 0), 'normal');
  assert.equal(Rules.enemyRankForSpawn(3, 4, 0, 0), 'elite');
  assert.equal(Rules.enemyRankForSpawn(4, 7, 0, 0), 'hero');
  assert.equal(Rules.enemyRankForSpawn(4, 7, 0, 1), 'normal');
  assert.equal(Rules.enemyRankForSpawn(4, 4, 3, 0), 'normal');
});

test('Hero shield absorbs incoming damage before health and then regenerates after delay', () => {
  assert.deepEqual(Rules.absorbHeroShield(20, 13), {
    shield: 7, absorbed: 13, healthDamage: 0
  });
  assert.deepEqual(Rules.absorbHeroShield(5, 13), {
    shield: 0, absorbed: 5, healthDamage: 8
  });
  assert.equal(Rules.regenerateHeroShield(5, 20, 1, 1, 8), 5);
  assert.equal(Rules.regenerateHeroShield(5, 20, 1, 0, 8), 13);
  assert.equal(Rules.regenerateHeroShield(19, 20, 1, 0, 8), 20);
});

test('enemy pressure increases modestly while retaining hard entity caps', () => {
  assert.equal(Rules.spawnInterval(1), 1.1);
  assert.ok(Rules.spawnInterval(4) < Rules.spawnInterval(1));
  assert.match(gameSource, /MAX_ACTIVE_ENEMIES\s*=\s*24/);
  assert.match(gameSource, /MAX_ENEMIES\s*=\s*30/);
  assert.match(gameSource, /activeCount\s*<\s*MAX_ACTIVE_ENEMIES/);
});

test('elite and hero ranks have distinct visual treatment', () => {
  assert.match(gameSource, /enemy\.hero \? '#d7a1ff'/);
  assert.match(gameSource, /enemy\.elite \? '#ffb06b'/);
  assert.match(gameSource, /HERO/);
  assert.match(gameSource, /ELITE/);
});

test('glow rendering uses a bounded reusable sprite cache without dropping scene detail', () => {
  assert.match(gameSource, /glowSpriteCache/);
  assert.match(gameSource, /GLOW_SPRITE_SIZE\s*=\s*256/);
  assert.match(gameSource, /GLOW_CACHE_LIMIT\s*=\s*48/);
  assert.match(gameSource, /ctx\.drawImage\(sprite, x - radius, y - radius, radius \* 2, radius \* 2\)/);
  assert.match(gameSource, /if \(glowSpriteCache\.size >= GLOW_CACHE_LIMIT\)/);
  assert.match(gameSource, /for \(const star of stars\)/);
});

test('transient arrays are compacted in place and expired fire particles return to a bounded pool', () => {
  assert.ok(gameSource.includes('function compactLifetimeArray(items)'));
  assert.ok(gameSource.includes('let particleWrite = 0;'));
  assert.ok(gameSource.includes('game.particles[particleWrite++] = particle;'));
  assert.ok(gameSource.includes('game.particles.length = particleWrite;'));
  assert.ok(gameSource.includes('game.fireParticlePool.push(particle)'));
  assert.ok(gameSource.includes('compactLifetimeArray(game.pickups)'));
  assert.ok(gameSource.includes('compactLifetimeArray(game.rings)'));
  assert.ok(gameSource.includes('compactLifetimeArray(game.floaters)'));
});

test('global Magnet percentage strength maps to a gentle bounded pull speed', () => {
  assert.equal(Rules.magnetPullSpeed(0), 0);
  assert.equal(Rules.magnetPullSpeed(0.08), 24);
  assert.equal(Rules.magnetPullSpeed(0.24), 72);
  assert.equal(Rules.magnetPullSpeed(0.4), 120);
  assert.equal(Rules.magnetPullSpeed(0.5), 120);
  assert.equal(Rules.magnetPullSpeed(-0.1), 0);
  assert.equal(Rules.magnetPullSpeed(0.4, -10), 0);
});




test('campaign progression reaches 25 stages with ratio-based stats and restrained sector speed steps', () => {
  assert.deepEqual(Rules.campaignProgression(1), { hp: 1, damage: 1, speed: 1, xp: 1 });
  assert.equal(Rules.campaignProgression(2).hp, 1.035);
  assert.equal(Rules.campaignProgression(2).damage, 1.02);
  assert.equal(Rules.campaignProgression(2).speed, 1);
  assert.equal(Rules.campaignProgression(5).speed, 1.015);
  assert.equal(Rules.campaignProgression(24).speed, 1.06);
  assert.equal(Rules.campaignProgression(25).speed, 1.075);
  assert.equal(Rules.campaignProgression(25).hp, 1.84);
  assert.equal(Rules.campaignProgression(25).damage, 1.48);
  assert.equal(Rules.campaignProgression(25).xp, 1.288);
  assert.equal(Rules.campaignProgression(0).hp, 1);
});

test('25-stage campaign schedules five mid-bosses and five major bosses', () => {
  assert.equal(Rules.bossEncounterForStage(3), 'midboss');
  assert.equal(Rules.bossEncounterForStage(5), 'major');
  assert.equal(Rules.bossEncounterForStage(8), 'midboss');
  assert.equal(Rules.bossEncounterForStage(23), 'midboss');
  assert.equal(Rules.bossEncounterForStage(25), 'major');
  assert.equal(Rules.bossEncounterForStage(4), null);
  assert.equal(Rules.bossEncounterForStage(26), null);
  assert.equal(Rules.bossEncounterCount(), 10);
  assert.match(gameSource, /MAX_CAMPAIGN_STAGES\s*=\s*25/);
  assert.match(gameSource, /BOSS_REWARD_PICKS\s*=\s*2/);
});

test('stage spawn pacing increases encounter pressure without unbounded spawning', () => {
  assert.equal(Rules.spawnInterval(1), 1.1);
  assert.ok(Rules.spawnInterval(25) < Rules.spawnInterval(10));
  assert.ok(Rules.spawnInterval(25) >= 0.45);
  assert.equal(Rules.stageDuration(1), 38);
  assert.ok(Rules.stageDuration(25) < Rules.stageDuration(1));
  assert.match(gameSource, /MAX_ACTIVE_ENEMIES\s*=\s*24/);
  assert.match(gameSource, /MAX_ENEMIES\s*=\s*30/);
});

test('new enemy archetypes have valid scaled stats and distinct runtime AI branches', () => {
  for (const type of ['sniper', 'flanker', 'ricochet']) {
    const early = Rules.enemyStats(type, 1, 'normal');
    const late = Rules.enemyStats(type, 25, 'normal');
    assert.ok(early.hp > 0 && early.speed > 0 && early.damage > 0);
    assert.ok(late.hp > early.hp);
    assert.ok(late.damage > early.damage);
    assert.ok(late.speed > early.speed);
  }
  assert.match(gameSource, /enemy\.type === 'sniper'/);
  assert.match(gameSource, /enemy\.type === 'flanker'/);
  assert.match(gameSource, /enemy\.type === 'ricochet'/);
  assert.match(gameSource, /predictedX|leadX/);
});

test('dash stun chance is bounded at ten percent and lasts one second in runtime', () => {
  assert.equal(Rules.shouldStunDash(0), true);
  assert.equal(Rules.shouldStunDash(0.099), true);
  assert.equal(Rules.shouldStunDash(0.1), false);
  assert.equal(Rules.shouldStunDash(1), false);
  assert.match(gameSource, /stunTimer\s*=\s*1/);
  assert.match(gameSource, /Rules\.shouldStunDash\(Math\.random\(\)\)/);
});

test('critical weapon upgrade follows the four requested ranks and stacks with second-shot damage', () => {
  assert.equal(Rules.criticalShotDamage(34, 3, 0, 0), 34);
  assert.equal(Rules.criticalShotDamage(34, 3, 1, 0.89), 51);
  assert.equal(Rules.criticalShotDamage(34, 3, 1, 0.91), 34);
  assert.equal(Rules.criticalShotDamage(34, 3, 2, 0.94), 51);
  assert.equal(Rules.criticalShotDamage(34, 3, 3, 0.999), 51);
  assert.equal(Rules.criticalShotDamage(34, 2, 4, 0.999), 40.8);
  assert.equal(Rules.criticalShotDamage(34, 6, 4, 0.999), 61.2);
  assert.match(gameSource, /key: 'critical'/);
  assert.match(gameSource, /Rules\.criticalShotDamage/);
});

test('longshot upgrade increases the extended base firing range', () => {
  assert.equal(Rules.upgrade('longshot').range, 0.12);
  assert.equal(Rules.upgrade('longshot').maxStacks, 5);
  assert.match(gameSource, /const rangeLife = Rules\.standardProjectileLife/);
  assert.match(gameSource, /key: 'longshot'/);
});


test('Prismatic Pyre has a 40 / 30 / 20 / 15 second cooldown progression and then caps at 15 seconds', () => {
  assert.equal(Rules.pyreMaxStacks(), 8);
  assert.equal(Rules.pyreCooldown(0), 40);
  assert.equal(Rules.pyreCooldown(1), 40);
  assert.equal(Rules.pyreCooldown(2), 30);
  assert.equal(Rules.pyreCooldown(3), 20);
  assert.equal(Rules.pyreCooldown(4), 15);
  assert.equal(Rules.pyreCooldown(5), 15);
  assert.equal(Rules.pyreCooldown(8), 15);
  assert.equal(Rules.pyreCooldown(99), 15);
  assert.equal(Rules.pyreVolleyDirections().length, 6);
  assert.ok(gameSource.includes("key: 'pyre'"));
  assert.ok(gameSource.includes("function launchPyreVolley"));
  assert.ok(gameSource.includes("homing: true"));
  assert.ok(gameSource.includes("pickup.type === 'ember'"));
});

test('Prismatic Pyre adds 8% damage per rank only after reaching the 15 second cooldown cap', () => {
  assert.equal(Rules.pyreDamageMultiplier(0), 1);
  assert.equal(Rules.pyreDamageMultiplier(1), 1);
  assert.equal(Rules.pyreDamageMultiplier(2), 1);
  assert.equal(Rules.pyreDamageMultiplier(3), 1);
  assert.equal(Rules.pyreDamageMultiplier(4), 1);
  assert.equal(Rules.pyreDamageMultiplier(5), 1.08);
  assert.equal(Rules.pyreDamageMultiplier(6), 1.16);
  assert.equal(Rules.pyreDamageMultiplier(7), 1.24);
  assert.equal(Rules.pyreDamageMultiplier(8), 1.32);
  assert.equal(Rules.pyreDamageMultiplier(99), 1.32);
  assert.ok(gameSource.includes('damage: p.bulletDamage * Rules.pyreDamageMultiplier(p.upgrades.pyre || 0)'));
});

test('Pyre upgrade descriptions show the current cooldown or exact damage bonus and next step', () => {
  assert.match(Rules.pyreUpgradeDescription(0), /40s/);
  assert.match(Rules.pyreUpgradeDescription(1), /40s.*30s/);
  assert.match(Rules.pyreUpgradeDescription(2), /30s.*20s/);
  assert.match(Rules.pyreUpgradeDescription(3), /20s.*15s/);
  assert.match(Rules.pyreUpgradeDescription(4), /15s.*\+8% damage/);
  assert.match(Rules.pyreUpgradeDescription(7), /\+24% damage.*\+32% damage/);
  assert.match(Rules.pyreUpgradeDescription(8), /MAX RANK.*\+32% damage/);
});

test('collecting a power-up triggers Pyre without resetting its separate periodic cooldown', () => {
  const launch = gameSource.slice(
    gameSource.indexOf('function launchPyreVolley('),
    gameSource.indexOf('function updatePlayer(')
  );
  const pickups = gameSource.slice(
    gameSource.indexOf('function updatePickups('),
    gameSource.indexOf('function updateEffects(')
  );
  assert.doesNotMatch(launch, /pyreTimer\s*=/);
  assert.ok(pickups.includes('Rules.isPyreTriggerPickup(pickup.type)'));
  assert.ok(gameSource.includes('if (launchPyreVolley()) p.pyreTimer = Rules.pyreCooldown'));
});

test('the first Pyre pick starts a full 40 second timer and later ranks shorten only the remaining wait', () => {
  assert.ok(gameSource.includes('previousPyreRank === 0'));
  assert.ok(gameSource.includes('p.pyreTimer = Rules.pyreCooldown(p.upgrades.pyre)'));
  assert.ok(gameSource.includes('const nextCooldown = Rules.pyreCooldown(p.upgrades.pyre)'));
  assert.ok(gameSource.includes('if (previousPyreRank === 0) p.pyreTimer = nextCooldown'));
  assert.ok(gameSource.includes('else p.pyreTimer = Math.min(p.pyreTimer, nextCooldown)'));
  assert.ok(gameSource.includes('count < Rules.pyreMaxStacks()'));
});

test('Pyre rendering uses cached high-resolution firebolt and ember sprites instead of per-frame gradients and shadows', () => {
  const fireboltDraw = gameSource.slice(
    gameSource.indexOf('function drawPrismaticFirebolt('),
    gameSource.indexOf('function drawBullets(')
  );
  const effectsDraw = gameSource.slice(
    gameSource.indexOf('function drawEffects('),
    gameSource.indexOf('function draw(frameDt)')
  );
  assert.ok(gameSource.includes('fireboltSpriteCache'));
  assert.ok(gameSource.includes('fireParticleSpriteCache'));
  assert.ok(gameSource.includes('function getPrismaticFireboltSprite('));
  assert.ok(gameSource.includes('function getFireParticleSprite('));
  assert.doesNotMatch(fireboltDraw, /createLinearGradient|shadowBlur/);
  assert.ok(effectsDraw.includes('getFireParticleSprite'));
  assert.ok(gameSource.includes('FIRE_SPRITE_WIDTH = 128'));
  assert.ok(gameSource.includes('FIRE_SPRITE_HEIGHT = 64'));
});

test('fire particles are recycled through a bounded pool rather than continuously allocating objects', () => {
  const effectsDraw = gameSource.slice(
    gameSource.indexOf('function drawEffects('),
    gameSource.indexOf('function draw(frameDt)')
  );
  assert.ok(gameSource.includes('fireParticlePool: []'));
  assert.ok(gameSource.includes('fireParticlePool.pop()'));
  assert.ok(gameSource.includes('fireParticlePool.push(particle)'));
  assert.ok(gameSource.includes('MAX_FIRE_PARTICLE_POOL'));
  const fireBranchStart = effectsDraw.indexOf('if (particle.fire)');
  const fireBranchEnd = effectsDraw.indexOf('} else {', fireBranchStart);
  const fireParticleDraw = effectsDraw.slice(fireBranchStart, fireBranchEnd);
  assert.doesNotMatch(fireParticleDraw, /createLinearGradient|createRadialGradient|shadowBlur/);
  assert.ok(gameSource.includes('Rules.pyreUpgradeDescription(game.player.upgrades.pyre || 0)'));
});

test('boss victories grant two separate non-level upgrade picks before continuing the campaign', () => {
  assert.match(gameSource, /function completeBossReward/);
  assert.match(gameSource, /game\.bossRewardRemaining/);
  assert.match(gameSource, /openUpgrade\('boss'(?:,\\s*true)?\)/);
  assert.match(gameSource, /game\.bossRewardRemaining = Math\.max\(0, game\.bossRewardRemaining - 1\)/);
  assert.match(gameSource, /target === 'final' \\|\\| game\\.wave >= getCampaignStageCount\\(\\)/);
  assert.match(gameSource, /endRun\(true\)/);
});

test('five distinct mid-bosses and five distinct major bosses are selected by sector index', () => {
  assert.match(gameSource, /MID_BOSS_ROSTER/);
  assert.match(gameSource, /MAJOR_BOSS_ROSTER/);
  assert.match(gameSource, /FRACTURE COLOSSUS/);
  assert.match(gameSource, /RIFT LANCER PRIME/);
  assert.match(gameSource, /GRAVITY SOVEREIGN/);
  assert.match(gameSource, /VOID CARTOGRAPHER/);
});

test('Splitter Colossus divides into two bouncing fragments with a damaging trail', () => {
  assert.match(gameSource, /splitTriggered/);
  assert.match(gameSource, /herald\.fragments/);
  assert.match(gameSource, /function updateHeraldFragments/);
  assert.match(gameSource, /segmentCircleHit/);
  assert.match(gameSource, /addHazardParticle\(fragment\.x/);
});


test('3.3.11 release labels the campaign and 24 planet-specific enemies in both entry screens', () => {
  assert.match(gameSource, /24 PLANET-SPECIFIC ENEMIES/);
  assert.match(indexSource, /24 PLANET-SPECIFIC ENEMIES/);
  assert.doesNotMatch(gameSource, /20 NEW PLANETARY ENEMIES/);
  assert.match(gameSource, /ASCENSION UPDATE 3.3.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3.3.11/);
  assert.match(indexSource, /01 \/ 25/);
  assert.match(indexSource, /25 RIFT STAGES/);
});

test('fracture fragments are rendered, targetable and supported by dash and pulse damage', () => {
  assert.match(gameSource, /function drawHerald\(\)/);
  assert.match(gameSource, /if\s*\(herald\.splitTriggered\)/);
  assert.match(gameSource, /function updateHeraldFragments\(dt\)/);
  assert.match(gameSource, /damageHeraldFragment\(fragment, (?:p\.)?dashDamage\)/);
  assert.match(gameSource, /damageHeraldFragment\(fragment, 120\)/);
  assert.match(gameSource, /fragment\.id/);
});

test('major bosses have distinct gravity, hydra, prediction and charge attack branches', () => {
  assert.match(gameSource, /boss\.kind === 'gravity'/);
  assert.match(gameSource, /boss\.kind === 'hydra'/);
  assert.match(gameSource, /boss\.kind === 'cartographer'/);
  assert.match(gameSource, /boss\.kind === 'starbreaker'/);
  assert.match(gameSource, /STARBREAKER IMPACT \/\/ EXIT THE MARKED LANE/);
});

test('new tactical enemy archetypes have dedicated visuals and a predictive tell', () => {
  assert.match(gameSource, /enemy\.type === 'sniper'/);
  assert.match(gameSource, /enemy\.type === 'flanker'/);
  assert.match(gameSource, /enemy\.type === 'ricochet'/);
  assert.match(gameSource, /PREDICTIVE LOCK/);
});

test('hazard particle helper does not mutate the last normal particle when the cap rejects an insert', () => {
  assert.match(gameSource, /const before = game\.particles\.length/);
  assert.match(gameSource, /if \(game\.particles\.length === before\) return/);
});


test('major boss starts only after its fifth assault stage is cleared, never on stage entry', () => {
  const beginNext = gameSource.slice(gameSource.indexOf('function beginNextStage()'), gameSource.indexOf('function updateWaves(dt)'));
  const waveLoop = gameSource.slice(gameSource.indexOf('function updateWaves(dt)'), gameSource.indexOf('function updateEnemies(dt)'));
  assert.doesNotMatch(beginNext, /game\.wave % 5 === 0/);
  assert.match(waveLoop, /encounter === 'major'\)\s*\{\s*spawnBoss\(\)/);
  assert.match(waveLoop, /game\.waveMode === 'clearing'/);
});


test('one-second dash stun also interrupts an already active player dash', () => {
  assert.match(gameSource, /if \(p\.dashTimer > 0 && p\.stunTimer <= 0\)/);
});


test('boss and level upgrade selections are single-flight and reject stale or repeated input', () => {
  const options = [{ key: 'overclock' }, { key: 'hull' }];
  assert.equal(Rules.canChooseUpgrade('upgrade', false, 'overclock', options), true);
  assert.equal(Rules.canChooseUpgrade('upgrade', true, 'overclock', options), false);
  assert.equal(Rules.canChooseUpgrade('playing', false, 'overclock', options), false);
  assert.equal(Rules.canChooseUpgrade('upgrade', false, 'missing', options), false);
  assert.equal(Rules.canChooseUpgrade('upgrade', false, '', options), false);
  assert.match(gameSource, /upgradeSelectionLocked/);
  assert.ok(gameSource.includes('Rules.canChooseUpgrade'));
  assert.ok(gameSource.includes('!event.repeat'));
});

test('empty normal upgrade pools close the overlay instead of leaving the run visually frozen', () => {
  const openUpgrade = gameSource.slice(
    gameSource.indexOf('function openUpgrade('),
    gameSource.indexOf('function shuffle(')
  );
  assert.ok(openUpgrade.includes('if (!game.upgradeOptions.length)'));
  assert.ok(openUpgrade.includes('hideOverlay()'));
  assert.ok(openUpgrade.includes('game.upgradeSelectionLocked = false'));
});

test('Prismatic Pyre triggers on collected repair, overdrive and shield pickups only', () => {
  assert.equal(Rules.isPyreTriggerPickup('repair'), true);
  assert.equal(Rules.isPyreTriggerPickup('overdrive'), true);
  assert.equal(Rules.isPyreTriggerPickup('shield'), true);
  assert.equal(Rules.isPyreTriggerPickup('xp'), false);
  assert.equal(Rules.isPyreTriggerPickup('pulse'), false);
  assert.equal(Rules.isPyreTriggerPickup('ember'), false);
  assert.ok(gameSource.includes('Rules.isPyreTriggerPickup(pickup.type)'));
  assert.ok(gameSource.includes('p.upgrades.pyre > 0'));
});

test('standard plasma projectiles stay alive longer and Longshot scales their extended range', () => {
  assert.equal(Rules.standardProjectileLife(0), 2.45);
  assert.equal(Rules.standardProjectileLife(1), 2.744);
  assert.equal(Rules.standardProjectileLife(5), 3.92);
  assert.equal(Rules.standardProjectileLife(99), 3.92);
  assert.ok(gameSource.includes('Rules.standardProjectileLife'));
});

test('Prismatic Pyre bolts have longer life and gentler homing than the old implementation', () => {
  assert.deepEqual(Rules.pyreProjectileProfile(), {
    life: 3.4,
    homingTurnRate: 2.6,
    trailInterval: 0.045
  });
  assert.ok(gameSource.includes('Rules.pyreProjectileProfile'));
  assert.ok(gameSource.includes('firebolt: true'));
});

test('Prismatic Pyre renders as a flame bolt with a layered animated fire trail', () => {
  assert.ok(gameSource.includes('function addFireParticle('));
  assert.ok(gameSource.includes('function drawPrismaticFirebolt('));
  assert.ok(gameSource.includes('particle.fire'));
  assert.ok(gameSource.includes('firebolt: true'));
});


test('the current simulation tick stops immediately when a system opens or closes a modal', () => {
  const update = gameSource.slice(
    gameSource.indexOf('function update(dt) {'),
    gameSource.indexOf('function updateHUD(force) {')
  );
  const systems = [
    'updatePlayer(dt);',
    'updateWaves(dt);',
    'updateEnemies(dt);',
    'updateHerald(dt);',
    'updateBoss(dt);',
    'updateBullets(dt);',
    'updateWeather(dt);',
    'updateMeteors(dt);',
    'updatePickups(dt);',
    'updateEffects(dt);'
  ];
  let cursor = 0;
  for (let i = 0; i < systems.length; i++) {
    const call = update.indexOf(systems[i], cursor);
    assert.notEqual(call, -1, `missing update system: ${systems[i]}`);
    const nextCall = i + 1 < systems.length ? update.indexOf(systems[i + 1], call + systems[i].length) : update.length;
    const phaseGuard = update.indexOf("if (game.phase !== 'playing') return;", call + systems[i].length);
    assert.ok(phaseGuard > call && phaseGuard < nextCall, `missing phase guard after ${systems[i]}`);
    cursor = nextCall;
  }
});

test('the animation loop surfaces runtime faults and keeps its callback scheduled', () => {
  const frame = gameSource.slice(
    gameSource.indexOf('function frame(now) {'),
    gameSource.indexOf('function canvasPoint(event) {')
  );
  assert.ok(frame.includes('try {'), 'frame should guard update and draw');
  assert.ok(frame.includes('catch (error)'), 'frame should report runtime errors');
  assert.match(frame, /finally\s*\{\s*requestAnimationFrame\(frame\);\s*\}/,
    'the next frame must be scheduled even after a runtime error');
  assert.ok(gameSource.includes('function showRuntimeFault(error)'), 'runtime faults need a visible diagnostic');
  assert.ok(gameSource.includes("window.addEventListener('error'"), 'event-handler errors must also be captured');
  assert.ok(gameSource.includes("const details = $('runtimeFaultDetails');") && gameSource.includes('details.textContent ='), 'error details must be inserted as text, not HTML');
});

test('final Herald projectile hit keeps its color after the defeat handler clears the live Herald reference', () => {
  const updateBullets = gameSource.slice(
    gameSource.indexOf('function updateBullets(dt) {'),
    gameSource.indexOf('function startWeatherEvent()')
  );
  const collisionStart = updateBullets.indexOf('} else if (!game.herald.splitTriggered');
  assert.notEqual(collisionStart, -1, 'missing direct Herald projectile collision branch');
  const collisionEnd = updateBullets.indexOf('\n        }', collisionStart);
  const collision = updateBullets.slice(collisionStart, collisionEnd === -1 ? updateBullets.length : collisionEnd);
  const colorCapture = collision.indexOf("const heraldColor = game.herald.color || '#c7b2ff';");
  const damageCall = collision.indexOf('damageHerald(bullet.damage);');
  const particleCall = collision.indexOf('addParticle(bullet.x, bullet.y, heraldColor,');
  assert.ok(colorCapture >= 0 && colorCapture < damageCall, 'capture the color before damage can clear game.herald');
  assert.ok(damageCall >= 0 && particleCall > damageCall, 'use the captured color after the defeat handler');
  assert.equal(collision.includes('addParticle(bullet.x, bullet.y, game.herald.color'), false,
    'never dereference the cleared global Herald after damage');
});


test('Thermal Infusion scales burn damage across five bounded ranks', () => {
  assert.deepEqual(Rules.fireDamageProfile(0), { rank: 0, damagePerTick: 0, duration: 2.5, tickInterval: 0.6 });
  assert.equal(Rules.fireDamageProfile(1).damagePerTick, 7);
  assert.equal(Rules.fireDamageProfile(5).damagePerTick, 15);
  assert.equal(Rules.fireDamageProfile(99).rank, 5);
  assert.equal(Rules.upgrade('fireDamage').label, 'Thermal Infusion');
});

test('bosses move across both axes and all major bosses take swept body-contact damage', () => {
  assert.match(gameSource, /const targetY = Math\.max\(108, H \* 0\.23/);
  assert.match(gameSource, /boss\.moveOffset/);
  assert.match(gameSource, /Rules\.segmentCircleHit\([\s\S]*p\.radius \+ boss\.radius \+ 2\s*\)/);
  assert.match(gameSource, /Rules\.contactDamage\(boss\.contactDamage \|\| 30\)/);
});

test('every Herald archetype uses timed swept body contact, including the Lancer', () => {
  assert.match(gameSource, /herald\.contactTimer=Math\.max\(0,/);
  assert.match(gameSource, /Rules\.segmentCircleHit\(p\.previousX-herald\.previousX/);
  assert.match(gameSource, /Rules\.contactDamage\(herald\.contactDamage\|\|24\)/);
  assert.doesNotMatch(gameSource, /herald\.kind!=='lancer'\)hitPlayer\(14/);
});

test('Thermal Infusion is offered as a card and ignites Pulse and dash targets', () => {
  assert.match(gameSource, /key: 'fireDamage'.*name: 'THERMAL INFUSION'/);
  assert.match(gameSource, /function igniteTarget\(target\)/);
  assert.match(gameSource, /function updateBurningTargets\(dt\)/);
  assert.match(gameSource, /damageEnemy\(enemy, 100, true\);\s*if \(!enemy\.dead\) igniteTarget\(enemy\)/);
  assert.match(gameSource, /p\.upgrades\.fireDamage > 0 && !enemy\.dead\) igniteTarget\(enemy\)/);
  assert.match(gameSource, /updateBurningTargets\(dt\)/);
});


test('four planetary campaigns preserve the original 25-stage world and add 18, 15 and 20 stage worlds', () => {
  assert.match(gameSource, /id:'nova-prime',[\s\S]*?stages:25/);
  assert.match(gameSource, /id:'pyraxis',[\s\S]*?stages:18/);
  assert.match(gameSource, /id:'glaciera',[\s\S]*?stages:15/);
  assert.match(gameSource, /id:'verdant-9',[\s\S]*?stages:20/);
  assert.match(gameSource, /function showPlanetSelect\(\)/);
  assert.match(gameSource, /data-planet-play=/);
  assert.match(gameSource, /planetCarouselStart \+ 2/);
});

test('all four planets have separate staged rosters and distinct enemy identities', () => {
  const rosters = Object.fromEntries(['nova-prime','pyraxis','glaciera','verdant-9'].map(id => [id, Rules.planetEnemyTypes(id, 25)]));
  assert.ok(rosters.pyraxis.includes('slagBurrower'));
  assert.ok(rosters.glaciera.includes('frostHowler'));
  assert.ok(rosters['verdant-9'].includes('vinePouncer'));
  assert.ok(rosters['nova-prime'].includes('riftReaver') && rosters['nova-prime'].includes('voidHarrier'));
  for (const [planetA, rosterA] of Object.entries(rosters)) {
    for (const [planetB, rosterB] of Object.entries(rosters)) {
      if (planetA === planetB) continue;
      assert.equal(rosterA.some(type => rosterB.includes(type)), false, `${planetA} shares an enemy with ${planetB}`);
    }
  }
  assert.ok(rosters.pyraxis.length >= 10 && rosters.glaciera.length >= 9 && rosters['verdant-9'].length >= 9);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 1).includes('slagBurrower'), true);
  assert.equal(Rules.planetEnemyTypes('glaciera', 3).includes('crystalMason'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 4).includes('crystalMason'), true);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 1).includes('vinePouncer'), true);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 4).includes('pollenHexer'), true);
  assert.equal(Rules.planetEnemyTypes('nova-prime', 2).includes('riftReaver'), false);
  assert.equal(Rules.planetEnemyTypes('nova-prime', 3).includes('riftReaver'), true);
});

test('each planet reaches at least nine native enemy species by its mid-campaign checkpoint', () => {
  const checkpoints = {
    'nova-prime': { stage: 15, campaign: 25 },
    pyraxis: { stage: 10, campaign: 18 },
    glaciera: { stage: 9, campaign: 15 },
    'verdant-9': { stage: 12, campaign: 20 }
  };
  for (const [planetId, checkpoint] of Object.entries(checkpoints)) {
    const fullRoster = Rules.planetEnemyTypes(planetId, checkpoint.campaign)
      .filter(type => type !== 'sporeling');
    assert.ok(fullRoster.length >= 10, planetId + ' must have at least ten native combat species');

    const unlocked = Rules.planetEnemyTypes(planetId, checkpoint.stage)
      .filter(type => type !== 'sporeling');
    assert.ok(unlocked.length >= 9,
      planetId + ' has only ' + unlocked.length + ' native enemies by stage ' + checkpoint.stage);

    const offered = new Set();
    for (let spawnIndex = 0; spawnIndex < 16; spawnIndex++) {
      const plan = Rules.planetEncounterPlan(planetId, checkpoint.stage, spawnIndex, unlocked);
      assert.ok(plan && plan.types.length > 0, planetId + ' has an empty encounter plan');
      for (const type of plan.types) offered.add(type);
    }
    assert.ok(offered.size >= 9,
      planetId + ' encounter director exposes only ' + offered.size + ' species by its checkpoint');
  }
});

test('planet-exclusive enemies expose the expected tactical mechanics', () => {
  for (const type of ['cindermaw', 'embercoil', 'magmaMortar', 'fissureSower', 'aegisWarden', 'phaseWraith']) {
    const stats = Rules.enemyStats(type, 5, 'normal', 1.42);
    assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0, type);
  }
  assert.ok(Rules.enemyStats('aegisWarden', 5).shieldHp > 0);
  assert.equal(Rules.enemyStats('phaseWraith', 5).shieldHp, 0);
  assert.match(gameSource, /enemy\.type === 'cindermaw'/);
  assert.match(gameSource, /function ignitePlayer\(/);
  assert.match(gameSource, /addEnemyHazardSegment\(/);
  assert.match(gameSource, /function findIncomingPlayerShot\(/);
  assert.match(gameSource, /phaseShiftUsed/);
  assert.match(gameSource, /frostPulseTell/);
  assert.match(gameSource, /enemy\.phaseInvuln > 0/);
  assert.match(gameSource, /enemy\.shieldRegenDelay/);
  for (const type of ['riftConductor', 'nullAnchor', 'ashwing', 'basaltBulwark', 'cryoSapper', 'auroraLancer', 'rootweaver', 'bloomBroodmother', 'sporeling']) {
    const stats = Rules.enemyStats(type, 15, 'normal', 1.2);
    assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0, type);
  }
});

test('shorter planets always culminate in a major boss, while intermediate boss cadence remains', () => {
  assert.equal(Rules.bossEncounterForStage(15, 15), 'major');
  assert.equal(Rules.bossEncounterForStage(18, 18), 'major');
  assert.equal(Rules.bossEncounterForStage(20, 20), 'major');
  assert.equal(Rules.bossEncounterForStage(18, 20), 'midboss');
  assert.equal(Rules.bossEncounterForStage(13, 18), 'midboss');
  assert.equal(Rules.bossEncounterForStage(21, 20), null);
});

test('planet difficulty raises hostile health, damage and movement pressure without changing baseline values', () => {
  const normal = Rules.enemyStats('hunter', 10, 'normal', 1);
  const harder = Rules.enemyStats('hunter', 10, 'normal', 1.4);
  assert.ok(harder.hp > normal.hp);
  assert.ok(harder.damage > normal.damage);
  assert.ok(harder.speed > normal.speed);
  assert.equal(Rules.spawnInterval(1, 1), 1.1);
  assert.ok(Rules.spawnInterval(1, 1.12) < Rules.spawnInterval(1, 1));
});


test('planet hostile catalogue exposes curated metadata and preserves each planet unlock stage', () => {
  const catalog = Rules.planetEnemyCatalog();
  assert.deepEqual(catalog.map(planet => planet.id), ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9']);
  for (const planet of catalog) {
    assert.ok(planet.name);
    assert.ok(Array.isArray(planet.enemies));
    for (const enemy of planet.enemies) {
      assert.ok(enemy.id);
      assert.ok(enemy.name);
      assert.ok(enemy.role);
      assert.ok(enemy.description);
      assert.ok(Number.isInteger(enemy.unlockStage) && enemy.unlockStage >= 1);
    }
  }
});

test('hostile catalogue includes splitter fragments only on planets with splitters', () => {
  const catalog = Rules.planetEnemyCatalog();
  const nova = catalog.find(planet => planet.id === 'nova-prime');
  const pyraxis = catalog.find(planet => planet.id === 'pyraxis');
  const glaciera = catalog.find(planet => planet.id === 'glaciera');
  const verdant = catalog.find(planet => planet.id === 'verdant-9');
  assert.equal(nova.enemies.find(enemy => enemy.id === 'mini').name, 'Splitter Fragment');
  assert.equal(nova.enemies.find(enemy => enemy.id === 'mini').unlockStage, 4);
  assert.equal(verdant.enemies.some(enemy => enemy.id === 'mini'), false);
  assert.equal(pyraxis.enemies.some(enemy => enemy.id === 'mini'), false);
  assert.equal(glaciera.enemies.some(enemy => enemy.id === 'mini'), false);
});

test('planetary combat catalogues do not reuse the same main enemy species', () => {
  const catalog = Rules.planetEnemyCatalog();
  const mainByPlanet = catalog.map(planet => planet.enemies.filter(enemy => enemy.id !== 'mini' && enemy.id !== 'sporeling').map(enemy => enemy.id));
  for (let left = 0; left < mainByPlanet.length; left++) {
    for (let right = left + 1; right < mainByPlanet.length; right++) {
      assert.equal(mainByPlanet[left].some(type => mainByPlanet[right].includes(type)), false);
    }
  }
  const verdant = catalog.find(planet => planet.id === 'verdant-9').enemies;
  assert.ok(verdant.some(enemy => enemy.id === 'vinePouncer'));
  assert.ok(verdant.some(enemy => enemy.id === 'mycelialOracle'));
  assert.ok(!verdant.some(enemy => ['skitter','hunter','flanker'].includes(enemy.id)));
});test('Hostile Codex completion counts shared species once across planetary sections', () => {
  assert.match(gameSource, /const uniqueHostileIds = new Set\(catalog\.flatMap\(planet => planet\.enemies\.map\(enemy => enemy\.id\)\)\)/);
  assert.match(gameSource, /const total = uniqueHostileIds\.size/);
  assert.match(gameSource, /hostileCodexState\.discovered\.filter\(id => uniqueHostileIds\.has\(id\)\)\.length/);
});

test('Hostile Codex exposes elemental affinity, bounded danger tiers and counterplay after discovery', () => {
  const catalog = Rules.planetEnemyCatalog();
  const entries = catalog.flatMap(planet => planet.enemies);
  const allowedElements = new Set(['KINETIC', 'RIFT', 'THERMAL', 'CRYO', 'BIO', 'GRAVITY']);
  for (const enemy of entries) {
    assert.ok(allowedElements.has(enemy.element), enemy.id + ' element');
    assert.ok(Number.isInteger(enemy.threat) && enemy.threat >= 1 && enemy.threat <= 3, enemy.id + ' threat');
    assert.ok(typeof enemy.counterplay === 'string' && enemy.counterplay.length >= 24, enemy.id + ' counterplay');
  }
  const byId = Object.fromEntries(entries.map(enemy => [enemy.id, enemy]));
  assert.equal(byId.riftConductor.element, 'RIFT');
  assert.equal(byId.nullAnchor.element, 'GRAVITY');
  assert.equal(byId.ashwing.element, 'THERMAL');
  assert.equal(byId.basaltBulwark.element, 'THERMAL');
  assert.equal(byId.cryoSapper.element, 'CRYO');
  assert.equal(byId.auroraLancer.element, 'CRYO');
  assert.equal(byId.rootweaver.element, 'BIO');
  assert.equal(byId.bloomBroodmother.element, 'BIO');
  assert.equal(byId.sporeling.element, 'BIO');
  assert.match(gameSource, /const tacticalIntel = discovered \?/);
  assert.match(gameSource, /codexEntryElement/);
  assert.match(gameSource, /codexEntryThreat/);
  assert.match(gameSource, /codexEntryCounter/);
  assert.match(gameSource, /enemy\.counterplay/);
});

test('hostile Codex persistence is versioned and safely falls back when storage is unavailable', () => {
  assert.match(gameSource, /function loadHostileCodex\(\)/);
  assert.match(gameSource, /novaRelicCodex/);
  assert.match(gameSource, /function saveHostileCodex\(\)/);
  assert.match(gameSource, /catch\s*\(_\)/);
  assert.match(gameSource, /version:\s*1/);
});

test('hostile discovery is recorded on visible appearance and defeat', () => {
  assert.match(gameSource, /markHostileDiscovered\(enemy\.type\)/);
  assert.match(gameSource, /markHostileDiscovered\(enemy\.type,\s*true\)/);
  assert.match(gameSource, /discovered/);
  assert.match(gameSource, /defeated/);
});

test('Hostile Codex is reachable from title and planet atlas and can return to its origin', () => {
  assert.match(gameSource, /function showHostileCodex\(/);
  assert.match(gameSource, /id="hostileCodexButton"/);
  assert.match(gameSource, /id="planetCodexButton"/);
  assert.match(gameSource, /function closeHostileCodex\(/);
  assert.match(gameSource, /data-hostile-codex/);
});

test('regular enemy species names are removed while elite and hero rank labels remain', () => {
  assert.doesNotMatch(gameSource, /ctx\.fillText\(uniqueName/);
  assert.match(gameSource, /const rankLabel = enemy\.hero \? 'HERO' : \(enemy\.elite \? 'ELITE' : ''\)/);
  assert.match(gameSource, /ctx\.fillText\(rankLabel/);
});


// Glaciera ecosystem expansion — Stage 2 (tests first).
test('Chill stacks refresh for two seconds, reset after expiry, and cap at four', () => {
  assert.deepEqual(Rules.applyChillStacks(0, 0), { stacks: 1, duration: 2 });
  assert.deepEqual(Rules.applyChillStacks(2, 0.8), { stacks: 3, duration: 2 });
  assert.deepEqual(Rules.applyChillStacks(4, 0.4), { stacks: 4, duration: 2 });
  assert.deepEqual(Rules.applyChillStacks(4, 0), { stacks: 1, duration: 2 });
});

test('Chill slows movement by twenty percent and fire cadence by five percent per active stack', () => {
  assert.equal(Rules.chillMovementMultiplier(true), 0.8);
  assert.equal(Rules.chillMovementMultiplier(false), 1);
  assert.equal(Rules.chillFireRateMultiplier(1, true), 0.95);
  assert.equal(Rules.chillFireRateMultiplier(4, true), 0.8);
  assert.equal(Rules.chillFireRateMultiplier(4, false), 1);
});

test('Aegis Warden maintains close pressure instead of retreating at 178 pixels', () => {
  const midRange = Rules.aegisWardenMovement(178, 1);
  const closeRange = Rules.aegisWardenMovement(100, -1);
  assert.equal(midRange.approach, 0.76);
  assert.equal(midRange.lateral, 0);
  assert.equal(midRange.retreat, 0);
  assert.equal(closeRange.approach, 0);
  assert.equal(closeRange.lateral, -0.24);
  assert.equal(closeRange.retreat, 0);
});

test('Phase Wraith seeker damage scales by stage and rank while remaining capped', () => {
  const opening = Rules.phaseWraithProjectileProfile(1, 'normal');
  const finalStage = Rules.phaseWraithProjectileProfile(15, 'normal');
  const elite = Rules.phaseWraithProjectileProfile(15, 'elite');
  const hero = Rules.phaseWraithProjectileProfile(15, 'hero');
  const lateHero = Rules.phaseWraithProjectileProfile(25, 'hero');
  assert.equal(opening.damage, 5);
  assert.equal(finalStage.damage, 19);
  assert.equal(elite.damage, 28.5);
  assert.equal(hero.damage, 32.3);
  assert.equal(lateHero.damage, 35);
  assert.equal(opening.speed, 260);
  assert.equal(opening.turnRate, 1.15);
  assert.equal(opening.chillStacks, 1);
  assert.equal(opening.chillDuration, 2);
});

test('seeker steering preserves projectile speed and clamps its turn per second', () => {
  const steered = Rules.steerProjectile(260, 0, 0, 1, 1.15, 0.1);
  assert.ok(Math.abs(Math.hypot(steered.vx, steered.vy) - 260) < 1e-9);
  assert.ok(Math.abs(Math.atan2(steered.vy, steered.vx)) <= 0.115 + 1e-9);
  const unchanged = Rules.steerProjectile(260, 0, 0, 1, 1.15, 0);
  assert.ok(Math.abs(unchanged.vx - 260) < 1e-9);
  assert.ok(Math.abs(unchanged.vy) < 1e-9);
});

test('Shardcaster unlocks on Glaciera stage five and has a bounded three-icicle volley', () => {
  assert.equal(Rules.planetEnemyTypes('glaciera', 4).includes('shardcaster'), false);
  assert.deepEqual(Rules.planetEnemyTypes('glaciera', 5), ['aegisWarden', 'frostHowler', 'phaseWraith', 'crystalMason', 'shardcaster']);
  const stats = Rules.enemyStats('shardcaster', 5, 'normal', 1.42);
  assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0);
  const volley = Rules.shardcasterProjectileProfile(20);
  assert.equal(volley.damage, 7.2);
  assert.equal(volley.speed, 250);
  assert.equal(volley.radius, 4.5);
  assert.equal(volley.life, 3.2);
  assert.deepEqual(volley.offsets, [-0.22, 0, 0.22]);
  assert.equal(volley.chillStacks, 1);
  assert.equal(volley.chillDuration, 2);
});

test('Glaciera Chill, Wraith seeker, and Shardcaster systems are wired into gameplay and readable visuals', () => {
  assert.match(gameSource, /function applyPlayerChill\(/);
  assert.match(gameSource, /Rules\.aegisWardenMovement\(dist, enemy\.orbitDirection\)/);
  assert.match(gameSource, /phaseShotTell/);
  assert.match(gameSource, /bullet\.seeker/);
  assert.match(gameSource, /bullet\.chillStacks/);
  assert.match(gameSource, /enemy\.type === 'shardcaster'/);
  assert.match(gameSource, /shardcasterTell/);
  assert.match(gameSource, /phaseShotTell/);
  assert.match(gameSource, /shape === 'ice'/);
  assert.match(gameSource, /chillStacks/);
});


test('Stage 24 deployment uses fresh cache keys for the gameplay scripts', () => {
  assert.ok(indexSource.includes('game-rules.js?v=nova-elite-resonance-20270102a'));
  assert.ok(indexSource.includes('game.js?v=nova-elite-resonance-20270102a'));
});


// Pyraxis volcanic ecosystem expansion — Stage 3.
test('Pyraxis enemy unlocks introduce siege and area-denial roles without changing early stages', () => {
  assert.deepEqual(Rules.planetEnemyTypes('pyraxis', 2), ['cindermaw', 'slagBurrower']);
  assert.deepEqual(Rules.planetEnemyTypes('pyraxis', 3), ['cindermaw', 'slagBurrower', 'magmaMortar']);
  assert.deepEqual(Rules.planetEnemyTypes('pyraxis', 4), ['cindermaw', 'slagBurrower', 'magmaMortar', 'embercoil', 'emberBomber']);
  assert.deepEqual(Rules.planetEnemyTypes('pyraxis', 6), ['cindermaw', 'slagBurrower', 'magmaMortar', 'embercoil', 'emberBomber']);
  assert.deepEqual(Rules.planetEnemyTypes('pyraxis', 7), ['cindermaw', 'slagBurrower', 'magmaMortar', 'embercoil', 'emberBomber', 'fissureSower', 'obsidianReaver']);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 7).includes('ashwing'), false);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 8).includes('ashwing'), true);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 9).includes('ventCaller'), false);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 10).includes('ventCaller'), true);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 12).includes('basaltBulwark'), false);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 13).includes('basaltBulwark'), true);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 18).length, 12);
});

test('Magma Mortar and Fissure Sower expose bounded combat profiles and Codex entries', () => {
  for (const type of ['magmaMortar', 'fissureSower']) {
    const stats = Rules.enemyStats(type, 7, 'normal', 1.26);
    assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0, type);
  }
  assert.deepEqual(Rules.magmaMortarProjectileProfile(20), { damage: 9.6, speed: 190, radius: 6, life: 4, warning: 0.82 });
  const catalog = Rules.planetEnemyCatalog().find(planet => planet.id === 'pyraxis').enemies;
  assert.equal(catalog.find(enemy => enemy.id === 'magmaMortar').role, 'Siege artillery');
  assert.equal(catalog.find(enemy => enemy.id === 'fissureSower').role, 'Area denial');
  assert.equal(catalog.find(enemy => enemy.id === 'magmaMortar').unlockStage, 3);
  assert.equal(catalog.find(enemy => enemy.id === 'fissureSower').unlockStage, 7);
});

test('Volcanic fissures have readable warning, short active time, recovery and capped damage', () => {
  assert.deepEqual(Rules.volcanicFissureProfile(1), { warning: 0.9, duration: 2.45, cooldown: 0.38, radius: 54, damage: 8 });
  assert.equal(Rules.volcanicFissureProfile(5).damage, 9);
  assert.equal(Rules.volcanicFissureProfile(18).damage, 12);
  assert.equal(Rules.volcanicFissureProfile(100).damage, 18);
});

test('Pyraxis runtime uses bounded spawns, a capped fissure pool and one-hit activation', () => {
  assert.match(gameSource, /const MAX_VOLCANIC_HAZARDS = 8/);
  assert.match(gameSource, /magmaMortar: 1/);
  assert.match(gameSource, /fissureSower: 2/);
  assert.match(gameSource, /game\.volcanicHazards\.length >= MAX_VOLCANIC_HAZARDS/);
  assert.match(gameSource, /hazard\.state === 'warning'/);
  assert.match(gameSource, /hazard\.state === 'active'/);
  assert.match(gameSource, /hazard\.state === 'cooldown'/);
  assert.match(gameSource, /!hazard\.hitPlayer/);
  assert.match(gameSource, /function drawEffects\(\)[\s\S]*?game\.volcanicHazards/);
  assert.match(gameSource, /GROUND FRACTURE \/\/ MOVE/);
  assert.match(gameSource, /MOLTEN SHELL \/\/ BREAK LINE/);
});


// Verdant-9 biological ecosystem expansion — Stage 4.
test('Verdant-9 unlocks a fully exclusive biological roster from the opening stage', () => {
  assert.deepEqual(Rules.planetEnemyTypes('verdant-9', 2), ['vinePouncer']);
  assert.deepEqual(Rules.planetEnemyTypes('verdant-9', 3), ['vinePouncer', 'thornback']);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 6).includes('sporeWeaver'), false);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 7).includes('sporeWeaver'), true);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 20).length, 11);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 20).some(type => ['skitter','hunter','splitter','flanker','siphon','ricochet','sentinel','sniper'].includes(type)), false);
});test('Verdant-9 enemies have distinct bounded combat profiles and Codex metadata', () => {
  for (const type of ['thornback', 'sporeWeaver']) {
    const stats = Rules.enemyStats(type, 7, 'normal', 1.2);
    assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0, type);
  }
  assert.deepEqual(Rules.thornbackBurstProfile(20), {
    damage: 6.8, speed: 190, radius: 4.6, life: 3.2, warning: 0.72, count: 6
  });
  assert.deepEqual(Rules.sporeWeaverProjectileProfile(20), {
    damage: 6, speed: 225, radius: 5, life: 3.6, warning: 0.62, rootDuration: 0.9, offsets: [-0.2, 0, 0.2]
  });
  assert.equal(Rules.rootMovementMultiplier(true), 0.82);
  assert.equal(Rules.rootMovementMultiplier(false), 1);
  const catalog = Rules.planetEnemyCatalog().find(planet => planet.id === 'verdant-9').enemies;
  assert.equal(catalog.find(enemy => enemy.id === 'thornback').role, 'Thorn artillery');
  assert.equal(catalog.find(enemy => enemy.id === 'sporeWeaver').role, 'Rooting skirmisher');
  assert.equal(catalog.find(enemy => enemy.id === 'thornback').unlockStage, 3);
  assert.equal(catalog.find(enemy => enemy.id === 'sporeWeaver').unlockStage, 7);
  assert.equal(catalog.find(enemy => enemy.id === 'rootweaver').unlockStage, 7);
  assert.equal(catalog.find(enemy => enemy.id === 'mycelialOracle').unlockStage, 9);
  assert.equal(catalog.find(enemy => enemy.id === 'bloomBroodmother').unlockStage, 11);
  assert.equal(catalog.find(enemy => enemy.id === 'thornTitan').unlockStage, 12);
  assert.equal(catalog.find(enemy => enemy.id === 'sporeling').unlockStage, 14);
});

test('Verdant-9 runtime caps specialist spawns and gives root effects readable counterplay', () => {
  assert.match(gameSource, /thornback: 2/);
  assert.match(gameSource, /sporeWeaver: 2/);
  assert.match(gameSource, /function fireThornbackBurst/);
  assert.match(gameSource, /function fireSporeWeaverVolley/);
  assert.match(gameSource, /bullet\.rootDuration/);
  assert.match(gameSource, /applyPlayerRoot\(/);
  assert.match(gameSource, /p\.rootTimer/);
  assert.match(gameSource, /THORN BURST \/\/ THREAD THE GAPS/);
  assert.match(gameSource, /SPORE FAN \/\/ EVADE/);
  assert.match(gameSource, /shape: 'thorn'/);
  assert.match(gameSource, /shape: 'spore'/);
  assert.match(gameSource, /rootweaver: 2/);
  assert.match(gameSource, /bloomBroodmother: 1/);
  assert.match(gameSource, /function spawnSporeling\(/);
  assert.match(gameSource, /BROOD RELEASE/);
  assert.match(gameSource, /ROOT WALL \/\/ CROSS AFTER IT FADES/);
});

// Nova Prime tactical roster expansion — Stage 5.
test('Rift Relay unlocks on Nova Prime stage nine and remains exclusive to that world', () => {
  assert.equal(Rules.planetEnemyTypes('nova-prime', 8).includes('relay'), false);
  assert.equal(Rules.planetEnemyTypes('nova-prime', 9).includes('relay'), true);
  assert.equal(Rules.planetEnemyTypes('pyraxis', 18).includes('relay'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 15).includes('relay'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 7).includes('cryoSapper'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 8).includes('cryoSapper'), true);
  assert.equal(Rules.planetEnemyTypes('glaciera', 8).includes('auroraLancer'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 9).includes('auroraLancer'), true);
  assert.equal(Rules.planetEnemyTypes('glaciera', 8).includes('snowSeer'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 9).includes('snowSeer'), true);
  assert.equal(Rules.planetEnemyTypes('verdant-9', 20).includes('relay'), false);

  const entry = Rules.planetEnemyCatalog().find(planet => planet.id === 'nova-prime')
    .enemies.find(enemy => enemy.id === 'relay');
  assert.equal(entry.role, 'Shield support');
  assert.equal(entry.unlockStage, 9);
});

test('Rift Relay shield profile keeps its warning, duration, reach and shield bounded', () => {
  assert.deepEqual(Rules.relayShieldProfile(1), {
    warning: 0.82, duration: 2.75, cooldown: 5.1, range: 300, shield: 18
  });
  assert.deepEqual(Rules.relayShieldProfile(9), {
    warning: 0.82, duration: 2.75, cooldown: 5.1, range: 300, shield: 20
  });
  assert.deepEqual(Rules.relayShieldProfile(25), {
    warning: 0.82, duration: 2.75, cooldown: 5.1, range: 300, shield: 26
  });
  assert.equal(Rules.relayShieldProfile(NaN).shield, 18);
});

test('Rift Relay only links to a live, unshielded ally inside its range', () => {
  const ally = { id: 'ally-1', type: 'hunter', dead: false, shieldMax: 0, hero: false };
  assert.equal(Rules.relayCanShieldTarget(ally, 'relay-1', 300, 300), true);
  assert.equal(Rules.relayCanShieldTarget(ally, 'relay-1', 300.01, 300), false);
  assert.equal(Rules.relayCanShieldTarget({ ...ally, dead: true }, 'relay-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget(ally, 'ally-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget({ ...ally, type: 'relay' }, 'relay-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget({ ...ally, shieldMax: 12 }, 'relay-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget({ ...ally, hero: true }, 'relay-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget({ ...ally, relayShielded: true }, 'relay-1', 120, 300), false);
  assert.equal(Rules.relayCanShieldTarget(ally, 'relay-1', NaN, 300), false);
});



test('Rift Relay has bounded support stats at the Nova Prime unlock stage', () => {
  const relay = Rules.enemyStats('relay', 9, 'normal', 1);
  assert.ok(relay.hp >= 94 && relay.hp < 300);
  assert.ok(relay.speed > 0 && relay.speed < 80);
  assert.ok(relay.radius >= 18 && relay.radius <= 22);
  assert.ok(relay.damage >= 10 && relay.damage < 30);
});

test('Rift Relay runtime caps its presence and gives the ally a readable temporary shield link', () => {
  assert.match(gameSource, /relay: 1/);
  assert.match(gameSource, /Rules\.relayCanShieldTarget\(target, enemy\.id, targetDistance, profile\.range\)/);
  assert.match(gameSource, /target\.shieldHp = profile\.shield/);
  assert.match(gameSource, /enemy\.relayShieldTimer = Math\.max/);
  assert.match(gameSource, /RELAY LINK \/\/ BREAK LINK/);
  assert.match(gameSource, /RELAY SHIELD BROKEN/);
});

// Planetary entity expansion.
test('planetary entity expansion adds distinct capped profiles and readable counterplay', () => {
  const conductor = Rules.riftConductorProfile(20);
  assert.equal(conductor.count, 8);
  assert.equal(conductor.warning, 0.82);
  assert.ok(conductor.damage > 0 && conductor.damage <= 9);
  const anchor = Rules.nullAnchorProfile(25);
  assert.equal(anchor.radius, 184);
  assert.equal(anchor.duration, 2.15);
  assert.ok(anchor.damage <= 10 && anchor.tickInterval >= 0.8);
  const dive = Rules.ashwingDiveProfile(30);
  assert.equal(dive.speed, 565);
  assert.equal(dive.duration, 0.42);
  assert.ok(dive.trailDamage <= 8);
  assert.equal(Rules.basaltBulwarkProfile().damageMultiplier, 0.3);
  const mine = Rules.cryoSapperMineProfile(30);
  assert.equal(mine.armTime, 0.86);
  assert.equal(mine.triggerRadius, 78);
  assert.ok(mine.damage <= 11 && mine.chillStacks === 1);
  const aurora = Rules.auroraLancerProfile(30);
  assert.equal(aurora.count, 5);
  assert.equal(aurora.dashSpeed, 505);
  assert.ok(aurora.damage <= 8 && aurora.chillDuration > 0);
  const root = Rules.rootweaverProfile(30);
  assert.equal(root.duration, 2.35);
  assert.equal(root.rootDuration, 0.92);
  const brood = Rules.bloomBroodmotherProfile(20);
  assert.equal(brood.count, 3);
  assert.equal(brood.maxActive, 4);
  for (const marker of ['RIFT LATTICE // FIND THE GAPS', 'NULL FIELD // ESCAPE', 'ASHWING DIVE', 'FRONT GUARD // FLANK IT', 'FROST MINE // KEEP CLEAR', 'AURORA CHARGE // EVADE', 'ROOT WALL // CROSS AFTER IT FADES', 'BROOD RELEASE']) {
    assert.ok(gameSource.includes(marker), marker);
  }
  assert.match(gameSource, /shape: 'cryoMine'/);
  assert.match(gameSource, /hazard\.kind === 'root'/);
  assert.match(gameSource, /Rules\.isAngleInArc\(incomingAngle/);
});

// Planetary hazard and weather expansion — Stage 6.
test('planetary weather profiles preserve Nova Prime anomalies and add distinct world events', () => {
  assert.equal(Rules.planetaryWeatherProfile('nova-prime').type, 'anomaly');
  assert.equal(Rules.planetaryWeatherProfile('pyraxis').type, 'ashfall');
  assert.equal(Rules.planetaryWeatherProfile('glaciera').type, 'frostfront');
  assert.equal(Rules.planetaryWeatherProfile('verdant-9').type, 'sporecloud');
  assert.equal(Rules.planetaryWeatherProfile('unknown-world').type, 'anomaly');
});

test('environmental weather is restricted to active assault stages after the introduction stage', () => {
  assert.equal(Rules.weatherEventEnabled(1, 'assault'), false);
  assert.equal(Rules.weatherEventEnabled(2, 'assault'), true);
  assert.equal(Rules.weatherEventEnabled(25, 'assault'), true);
  assert.equal(Rules.weatherEventEnabled(8, 'clearing'), false);
  assert.equal(Rules.weatherEventEnabled(8, 'breather'), false);
  assert.equal(Rules.weatherEventEnabled(NaN, 'assault'), false);
});

test('Pyraxis ashfall uses a small number of warned, bounded and lingering impact sites', () => {
  const profile = Rules.planetaryWeatherProfile('pyraxis');
  assert.equal(profile.count, 3);
  assert.equal(profile.warning, 0.96);
  assert.equal(profile.radius, 52);
  assert.equal(profile.impactDamage, 16);
  assert.equal(profile.burnDamage, 2);
  assert.equal(profile.burnDuration, 1.25);
  assert.equal(profile.poolDuration, 2.2);
  assert.equal(profile.poolTickDamage, 5);
  assert.equal(profile.cooldownMin, 12);
  assert.equal(profile.cooldownMax, 16);
});

test('Glaciera and Verdant-9 environmental zones apply different bounded status effects', () => {
  const frost = Rules.planetaryWeatherProfile('glaciera');
  assert.equal(frost.count, 2);
  assert.equal(frost.radius, 68);
  assert.equal(frost.chillStacks, 1);
  assert.ok(frost.chillDuration >= 1.5 && frost.chillDuration <= 2.2);
  assert.ok(frost.driftSpeed > 0 && frost.driftSpeed <= 30);

  const spores = Rules.planetaryWeatherProfile('verdant-9');
  assert.equal(spores.count, 2);
  assert.equal(spores.radius, 74);
  assert.equal(spores.rootDuration, 0.65);
  assert.ok(spores.rootDelay >= 0.4 && spores.rootDelay <= 0.6);
  assert.ok(spores.driftSpeed > 0 && spores.driftSpeed <= 25);
});

test('Stage 6 weather events keep impact, frost and spore hazards capped and visibly telegraphed', () => {
  assert.match(gameSource, /weather\.type === 'ashfall'/);
  assert.match(gameSource, /weather\.type === 'frostfront'/);
  assert.match(gameSource, /weather\.type === 'sporecloud'/);
  assert.match(gameSource, /ASHFALL IMPACT/);
  assert.match(gameSource, /CRYO FRONT/);
  assert.match(gameSource, /SPORE CLOUD/);
  assert.match(gameSource, /weather\.impacts\.length/);
  assert.match(gameSource, /weather\.zones\.length/);
});



// Planetary bosses and mid-boss encounters — Stage 7.
test('all four planets receive distinct mid-boss and finale profiles', () => {
  assert.equal(Rules.planetBossProfile('unknown-world', 'major'), null);

  for (const planetId of ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9']) {
    const mid = Rules.planetBossProfile(planetId, 'midboss');
    const major = Rules.planetBossProfile(planetId, 'major');
    assert.ok(mid && major, planetId);
    assert.notEqual(mid.kind, major.kind, planetId);
    assert.ok(mid.name && major.name, planetId);
    assert.ok(mid.hp > 0 && mid.hp < 2400, planetId);
    assert.ok(major.hp >= 2400 && major.hp <= 3000, planetId);
    assert.ok(mid.radius >= 40 && mid.radius <= 48, planetId);
    assert.ok(major.radius >= 54 && major.radius <= 62, planetId);
  }

  const nova = Rules.planetBossProfile('nova-prime', 'major');
  nova.hp = 1;
  assert.ok(Rules.planetBossProfile('nova-prime', 'major').hp > 1);
  const novaIntel = Rules.bossCodexIntel('nova-prime');
  assert.ok(novaIntel.some(entry => entry.kind === 'riftRegulator'));
  assert.ok(novaIntel.some(entry => entry.kind === 'novaPrimarch'));
  assert.ok(Rules.bossAttackReadout('nova-prime', 'major', 'novaPrimarch', 'planetary', 3).counterplay.includes('rotating aperture'));
});

test('planet boss attacks are capped and preserve each world\'s distinct counterplay', () => {
  const magma = Rules.planetBossAttackProfile('pyraxis', 'major', 3);
  assert.equal(magma.shape, 'magma');
  assert.equal(magma.count, 7);
  assert.ok(magma.warning >= 0.75 && magma.warning <= 1.1);
  assert.ok(magma.damage > 0 && magma.damage <= 18);
  assert.ok(magma.speed > 150 && magma.speed <= 270);

  const ice = Rules.planetBossAttackProfile('glaciera', 'major', 3);
  assert.equal(ice.shape, 'ice');
  assert.equal(ice.count, 5);
  assert.equal(ice.chillStacks, 1);
  assert.ok(ice.chillDuration >= 1.4 && ice.chillDuration <= 2.2);

  const spores = Rules.planetBossAttackProfile('verdant-9', 'major', 3);
  assert.equal(spores.shape, 'spore');
  assert.equal(spores.count, 5);
  assert.ok(spores.rootDuration >= 0.5 && spores.rootDuration <= 0.9);

  const riftMid = Rules.planetBossAttackProfile('nova-prime', 'midboss', 2);
  assert.equal(riftMid.shape, 'planetRing');
  assert.ok(riftMid.maxRadius >= 620 && riftMid.maxRadius <= 700);
  assert.ok(riftMid.gapHalfAngle >= 0.5 && riftMid.gapHalfAngle <= 0.7);
  const riftPhases = [1, 2, 3].map(phase => Rules.planetBossAttackProfile('nova-prime', 'major', phase));
  assert.ok(riftPhases.every(profile => profile.shape === 'planetRing' && profile.count === 1));
  assert.ok(riftPhases[0].gapHalfAngle > riftPhases[1].gapHalfAngle);
  assert.ok(riftPhases[1].gapHalfAngle > riftPhases[2].gapHalfAngle);
  assert.ok(riftPhases[0].gapRotation < riftPhases[1].gapRotation);
  assert.ok(riftPhases[1].gapRotation < riftPhases[2].gapRotation);
  assert.ok(riftPhases[2].maxRadius <= 800 && riftPhases[2].damage <= 15);

  for (const planetId of ['pyraxis', 'glaciera', 'verdant-9']) {
    const mid = Rules.planetBossAttackProfile(planetId, 'midboss', 2);
    assert.ok(mid.count >= 3 && mid.count <= 5, planetId);
    assert.ok(mid.damage > 0 && mid.damage <= 12, planetId);
    assert.ok(mid.warning >= 0.75 && mid.warning <= 1.1, planetId);
  }
});

test('Nova Prime preserves its shared boss rotations until the final signature encounters', () => {
  assert.equal(Rules.bossEncounterForStage(3, 25), 'midboss');
  assert.equal(Rules.bossEncounterForStage(18, 25), 'midboss');
  assert.equal(Rules.bossEncounterForStage(23, 25), 'midboss');
  assert.equal(Rules.bossEncounterForStage(25, 25), 'major');
  assert.ok(gameSource.includes("const useNovaSignatureMidboss = game.planetId !== 'nova-prime' || stage === getCampaignStageCount() - 2;"));
  assert.ok(gameSource.includes("const useNovaSignatureFinale = game.planetId !== 'nova-prime' || game.wave === getCampaignStageCount();"));
  assert.ok(gameSource.includes("const sectorScale = planetaryTemplate && game.planetId !== 'nova-prime' ? 1 : (1 + sectorIndex * 0.08);"));
});

test('planetary mid-bosses and finale bosses use bounded, visible attack profiles in gameplay', () => {
  assert.match(gameSource, /Rules\.planetBossProfile\(game\.planetId,\s*'midboss'\)/);
  assert.match(gameSource, /Rules\.planetBossProfile\(game\.planetId,\s*'major'\)/);
  assert.match(gameSource, /Rules\.planetBossAttackProfile\(herald\.planetId,\s*'midboss'/);
  assert.match(gameSource, /Rules\.planetBossAttackProfile\(boss\.planetId,\s*'major'/);
  assert.match(gameSource, /a\.type\s*===\s*'planetary'/);
  assert.match(gameSource, /function firePlanetBossAttack\(/);
  assert.match(gameSource, /profile\.shape === 'planetRing'/);
  assert.match(gameSource, /function drawBossRingTelegraph\(/);
  assert.match(gameSource, /drawBossRingTelegraph\(/);
  assert.match(gameSource, /FAN \/\/ EXIT THE WEDGE/);
  assert.match(gameSource, /bullet\.shape === 'magma'/);
  assert.match(gameSource, /PYRAXIS|GLACIERA|VERDANT-9/);
});


// Mission varieties and campaign objectives — Stage 8.
test('stage mission profiles rotate bounded objectives across planets and leave boss stages untouched', () => {
  const opening = Rules.stageMissionProfile(1, 'nova-prime', 25);
  assert.equal(opening.type, 'survival');
  assert.ok(opening.reward >= 100 && opening.reward <= 300);

  for (const planetId of ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9']) {
    assert.equal(Rules.stageMissionProfile(3, planetId, 20), null);
    assert.equal(Rules.stageMissionProfile(5, planetId, 20), null);
    for (let stage = 2; stage <= 12; stage++) {
      const profile = Rules.stageMissionProfile(stage, planetId, 20);
      if (Rules.bossEncounterForStage(stage, 20)) {
        assert.equal(profile, null, planetId + ':' + stage);
        continue;
      }
      assert.ok(profile, planetId + ':' + stage);
      assert.ok(['elimination', 'salvage', 'defense'].includes(profile.type), planetId + ':' + stage);
      assert.ok(profile.title && profile.reward > 0, planetId + ':' + stage);
      if (profile.type === 'elimination') assert.ok(profile.target >= 6 && profile.target <= 14);
      if (profile.type === 'salvage') assert.ok(profile.target >= 3 && profile.target <= 5);
      if (profile.type === 'defense') {
        assert.ok(profile.targetSeconds >= 10 && profile.targetSeconds <= 18);
        assert.equal(profile.beaconHp, 100);
        assert.ok(profile.controlRadius > profile.beaconRadius);
        assert.ok(profile.beaconDamage > 0 && profile.beaconDamage <= 5);
      }
    }
  }
});

test('mission profiles return independent copies and reject invalid campaign coordinates', () => {
  assert.equal(Rules.stageMissionProfile(0, 'nova-prime', 25), null);
  assert.equal(Rules.stageMissionProfile(3, 'unknown-world', 25), null);
  assert.equal(Rules.stageMissionProfile(26, 'nova-prime', 25), null);
  const first = Rules.stageMissionProfile(2, 'nova-prime', 25);
  const second = Rules.stageMissionProfile(2, 'nova-prime', 25);
  assert.notEqual(first, second);
  first.reward = -100;
  assert.ok(second.reward > 0);
});

test('mission gameplay starts and resolves elimination, salvage and relay defense objectives', () => {
  assert.match(gameSource, /function beginStageMission\(/);
  assert.match(gameSource, /Rules\.stageMissionProfile\(game\.wave,\s*game\.planetId/);
  assert.match(gameSource, /function updateStageMission\(dt\)/);
  assert.match(gameSource, /mission\.type === 'elimination'/);
  assert.match(gameSource, /mission\.type === 'salvage'/);
  assert.match(gameSource, /mission\.type === 'defense'/);
  assert.match(gameSource, /function completeStageMission\(/);
  assert.match(gameSource, /pickup\.type === 'data'/);
  assert.match(gameSource, /function drawMissionBeacon\(/);
  assert.match(gameSource, /MISSION OBJECTIVE/);
  assert.match(indexSource, /id="missionHud"/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


test('Stage 8 mission helpers are top-level and the next-stage function remains intact', () => {
  const helperIndex = gameSource.indexOf('function beginStageMission()');
  const stageIndex = gameSource.indexOf('function beginNextStage()');
  assert.ok(helperIndex >= 0 && stageIndex > helperIndex);
  assert.match(gameSource, /function beginNextStage\(\) \{\s*if \(game\.wave >= getCampaignStageCount\(\)\)/);
  assert.match(gameSource, /function startRun\([\s\S]*?beginStageMission\(\)/);
});

test('relay defense damage is globally tick-limited and salvage caches survive the stage window', () => {
  assert.match(gameSource, /let underAttack = false/);
  assert.match(gameSource, /mission\.beaconDamageTimer/);
  assert.doesNotMatch(gameSource, /enemy\.missionAttackTimer/);
  assert.match(gameSource, /'data', 1, 50\)/);
  assert.match(gameSource, /pickup\.type === 'data'\) pickup\.life = 0/);
});


test('field manual explains the new mission contracts and their non-blocking failure rule', () => {
  assert.match(gameSource, /MISSION CONTRACTS/);
  assert.match(gameSource, /failure never blocks campaign progress/i);
  assert.match(gameSource, /Boss stages keep their own encounters/);
});


test('Stage 13 offers four planet-specific side contracts without replacing the core mission rotation', () => {
  const planetIds = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const profiles = planetIds.map(id => Rules.planetContractProfile(2, id, 25));
  assert.deepEqual(profiles.map(profile => profile.id), ['rift-resonators', 'magma-vents', 'cryo-anchors', 'spore-nests']);
  assert.deepEqual(profiles.map(profile => profile.mechanic), ['scan', 'dash', 'pulse', 'channel']);
  assert.deepEqual(profiles.map(profile => profile.marker), ['resonator', 'vent', 'crystal', 'nest']);
  for (const profile of profiles) {
    assert.equal(profile.target, 3);
    assert.ok(profile.reward > 0 && profile.reward <= 120);
    assert.ok(profile.radius >= 40 && profile.radius <= 60);
    assert.ok(profile.title && profile.instruction);
  }
  assert.equal(Rules.stageMissionProfile(2, 'nova-prime', 25).type, 'elimination');
  assert.equal(Rules.stageMissionProfile(2, 'pyraxis', 25).type, 'salvage');
  assert.equal(Rules.planetContractProfile(1, 'nova-prime', 25), null);
  assert.equal(Rules.planetContractProfile(3, 'nova-prime', 25), null);
  assert.equal(Rules.planetContractProfile(5, 'glaciera', 25), null);
  assert.equal(Rules.planetContractProfile(20, 'pyraxis', 20), null);
  assert.equal(Rules.planetContractProfile(26, 'verdant-9', 25), null);
  assert.equal(Rules.planetContractProfile(2, 'unknown-world', 25), null);
});

test('planet contract node actions enforce scan, dash, pulse and stationary channel rules', () => {
  const step = Rules.planetContractNodeStep;
  assert.deepEqual(step('scan', { inRange: true }, 0.2, 0.3, 0.65), { progress: 0.5, complete: false });
  assert.deepEqual(step('scan', { inRange: false }, 0.5, 0.2, 0.65), { progress: 0.2, complete: false });
  assert.deepEqual(step('scan', { inRange: true }, 0.5, 0.2, 0.65), { progress: 0.65, complete: true });
  assert.deepEqual(step('dash', { dashHit: false }, 0, 0.016, 1), { progress: 0, complete: false });
  assert.deepEqual(step('dash', { dashHit: true }, 0, 0.016, 1), { progress: 0, complete: true });
  assert.deepEqual(step('pulse', { pulseHit: true }, 0, 0.016, 1), { progress: 0, complete: true });
  assert.deepEqual(step('channel', { inRange: true, channeling: false }, 0.6, 0.2, 1.25), { progress: 0.35, complete: false });
  assert.deepEqual(step('channel', { inRange: true, channeling: true }, 0.6, 0.7, 1.25), { progress: 1.25, complete: true });
  assert.deepEqual(step('unknown', {}, 0.3, 1, 1), { progress: 0, complete: false });
});

test('planet contracts are optional side objectives with distinct HUD, world markers and pulse/dash hooks', () => {
  assert.match(gameSource, /function createPlanetContract\(/);
  assert.match(gameSource, /function securePlanetContractNode\(/);
  assert.match(gameSource, /function updatePlanetContract\(dt\)/);
  assert.match(gameSource, /function drawPlanetContract\(\)/);
  assert.match(gameSource, /Rules\.planetContractProfile\(game\.wave, game\.planetId/);
  assert.match(gameSource, /Rules\.planetContractNodeStep\(/);
  assert.match(gameSource, /sideContract\.mechanic === 'pulse'/);
  assert.match(gameSource, /contract\.mechanic\s*===\s*'dash'/);
  assert.match(gameSource, /planetContractHud/);
  assert.match(gameSource, /PLANET CONTRACT SECURED/);
  assert.match(gameSource, /game\.waveMode === 'clearing'/);
  assert.match(indexSource, /id="planetContractHud"/);
  assert.match(gameSource, /never block stage or boss progression/i);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


// Relic builds, replayability and persistent progression — Stage 9.
const STAGE9_PLANETS = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];

test('relic build profiles identify focused synergies without changing upgrade ranks', () => {
  const profile = Rules.relicBuildProfile({
    overclock: 2,
    chain: 1,
    critical: 1,
    hull: 0,
    unknownRelic: 99
  });
  assert.equal(profile.name, 'ARC OVERDRIVE');
  assert.equal(profile.focus, 'weapon');
  assert.deepEqual(profile.upgrades.map(item => item.key), ['overclock', 'chain', 'critical']);
  assert.match(profile.strength, /weapon/i);
  assert.match(profile.tradeoff, /defense/i);
  assert.equal(profile.upgrades[0].rank, 2);
});

test('an empty relic loadout is reported honestly as an unforged frame', () => {
  const profile = Rules.relicBuildProfile({});
  assert.equal(profile.name, 'UNFORGED FRAME');
  assert.equal(profile.focus, 'none');
  assert.deepEqual(profile.upgrades, []);
  assert.match(profile.tradeoff, /no relics/i);
});

test('progression profile validation rejects future schemas and clamps malformed counters', () => {
  const empty = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  assert.deepEqual(Rules.normalizeProgressionProfile({ version: 99 }, STAGE9_PLANETS), empty);

  const normalized = Rules.normalizeProgressionProfile({
    version: 1,
    totals: { runs: -5, victories: 4.8, defeats: 'bad', bestScore: 999999999999, highestStage: 400 },
    planets: {
      'nova-prime': { runs: 3, victories: 2, bestScore: 900, bestStage: 12 },
      'unknown-world': { runs: 800, victories: 800 }
    },
    recentRuns: [{ planetId: 'unknown-world', score: 999 }]
  }, STAGE9_PLANETS);
  assert.equal(normalized.totals.runs, 0);
  assert.equal(normalized.totals.victories, 4);
  assert.equal(normalized.totals.defeats, 0);
  assert.equal(normalized.totals.bestScore, 1000000000);
  assert.equal(normalized.totals.highestStage, 25);
  assert.equal(normalized.planets['nova-prime'].runs, 3);
  assert.equal(normalized.planets['unknown-world'], undefined);
  assert.deepEqual(normalized.recentRuns, []);
});

test('completed runs update lifetime and per-planet records with a saved relic build', () => {
  const initial = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  const updated = Rules.recordProgressionRun(initial, {
    planetId: 'pyraxis',
    victory: true,
    score: 12500,
    stage: 18,
    kills: 44,
    bossesDefeated: 3,
    missionClears: 5,
    missionFailures: 1,
    upgrades: { overclock: 2, chain: 1 },
    timestamp: 123456
  }, STAGE9_PLANETS);

  assert.equal(updated.totals.runs, 1);
  assert.equal(updated.totals.victories, 1);
  assert.equal(updated.totals.defeats, 0);
  assert.equal(updated.totals.bestScore, 12500);
  assert.equal(updated.totals.highestStage, 18);
  assert.equal(updated.totals.totalKills, 44);
  assert.equal(updated.totals.bossesDefeated, 3);
  assert.equal(updated.totals.missionClears, 5);
  assert.equal(updated.totals.missionFailures, 1);
  assert.equal(updated.planets.pyraxis.runs, 1);
  assert.equal(updated.planets.pyraxis.victories, 1);
  assert.equal(updated.planets.pyraxis.bestScore, 12500);
  assert.equal(updated.recentRuns[0].build.name, 'ARC OVERDRIVE');
  assert.equal(updated.recentRuns[0].timestamp, 123456);
});

test('failed runs count toward experience but never erase existing best records', () => {
  let profile = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  profile = Rules.recordProgressionRun(profile, {
    planetId: 'glaciera', victory: true, score: 8000, stage: 15, kills: 70,
    bossesDefeated: 5, missionClears: 8, missionFailures: 0, upgrades: {}
  }, STAGE9_PLANETS);
  profile = Rules.recordProgressionRun(profile, {
    planetId: 'glaciera', victory: false, score: 2200, stage: 7, kills: 19,
    bossesDefeated: 1, missionClears: 2, missionFailures: 3, upgrades: { hull: 1 }
  }, STAGE9_PLANETS);

  assert.equal(profile.totals.runs, 2);
  assert.equal(profile.totals.victories, 1);
  assert.equal(profile.totals.defeats, 1);
  assert.equal(profile.totals.bestScore, 8000);
  assert.equal(profile.planets.glaciera.bestStage, 15);
  assert.equal(profile.planets.glaciera.totalKills, 89);
  assert.equal(profile.planets.glaciera.bestScore, 8000);
});

test('recent run and build history remains bounded to five entries', () => {
  let profile = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  for (let i = 1; i <= 8; i++) {
    profile = Rules.recordProgressionRun(profile, {
      planetId: 'nova-prime', victory: false, score: i * 100, stage: i,
      kills: i, bossesDefeated: 0, missionClears: 0, missionFailures: 0,
      upgrades: { overclock: i }, timestamp: i
    }, STAGE9_PLANETS);
  }
  assert.equal(profile.totals.runs, 8);
  assert.equal(profile.recentRuns.length, 5);
  assert.equal(profile.recentRuns[0].score, 800);
  assert.equal(profile.recentRuns[4].score, 400);
});

test('commendations unlock from recorded milestones without granting combat stats', () => {
  let profile = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  profile = Rules.recordProgressionRun(profile, {
    planetId: 'nova-prime', victory: true, score: 9000, stage: 25, kills: 120,
    bossesDefeated: 10, missionClears: 10, missionFailures: 0, upgrades: {}
  }, STAGE9_PLANETS);
  const commendations = Rules.progressionCommendations(profile, STAGE9_PLANETS);
  assert.equal(commendations.find(item => item.id === 'first-clear').unlocked, true);
  assert.equal(commendations.find(item => item.id === 'boss-breaker').unlocked, true);
  assert.equal(commendations.find(item => item.id === 'mission-specialist').unlocked, true);
  assert.equal(commendations.find(item => item.id === 'world-tour').unlocked, false);
  assert.equal(profile.totals.runs, 1);
  assert.equal(Rules.upgrade('overclock').fireRate, 0.88);
});

test('Stage 9 stores progression locally and exposes the archive and build report', () => {
  assert.match(gameSource, /novaRelicProgression/);
  assert.match(gameSource, /function loadProgressionProfile\(/);
  assert.match(gameSource, /function saveProgressionProfile\(/);
  assert.match(gameSource, /Rules\.recordProgressionRun\(/);
  assert.match(gameSource, /Rules\.relicBuildProfile\(/);
  assert.match(gameSource, /function showPilotArchive\(/);
  assert.match(gameSource, /id="pilotArchiveButton"/);
  assert.match(gameSource, /BUILD PROFILE/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


test('defense, mobility and salvage builds receive stable descriptive identities', () => {
  const before = Rules.upgrade('overclock');
  const defense = Rules.relicBuildProfile({ hull: 2, aegis: 1, aegisOrbit: 1 });
  const mobility = Rules.relicBuildProfile({ phase: 1, phaseEcho: 1 });
  const salvage = Rules.relicBuildProfile({ magnet: 3 });

  assert.equal(defense.name, 'AEGIS BULWARK');
  assert.equal(defense.focus, 'defense');
  assert.equal(mobility.name, 'PHASE STRIKER');
  assert.equal(mobility.focus, 'mobility');
  assert.equal(salvage.name, 'SALVAGE ENGINE');
  assert.equal(salvage.focus, 'utility');
  assert.deepEqual(Rules.upgrade('overclock'), before);
});

test('recording a run never mutates a previously saved profile', () => {
  const saved = Rules.emptyProgressionProfile(STAGE9_PLANETS);
  const before = JSON.stringify(saved);
  const next = Rules.recordProgressionRun(saved, {
    planetId: 'verdant-9',
    victory: false,
    score: 3400,
    stage: 9,
    kills: 24,
    bossesDefeated: 2,
    missionClears: 3,
    missionFailures: 1,
    upgrades: { overclock: 2, chain: 1 },
    timestamp: 987654
  }, STAGE9_PLANETS);

  assert.equal(JSON.stringify(saved), before);
  assert.equal(next.totals.runs, 1);
  assert.equal(next.planets['verdant-9'].runs, 1);
  assert.equal(next.recentRuns[0].build.name, 'ARC OVERDRIVE');
});

test('Pilot Archive uses the Stage 9 cache key and reports boss and contract counters', () => {
  assert.match(gameSource, /game\.bossesDefeated\+\+/);
  assert.match(gameSource, /game\.missionClears\+\+/);
  assert.match(gameSource, /game\.missionFailures\+\+/);
  assert.match(gameSource, /localStorage\.setItem\(PILOT_PROGRESS_KEY/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(indexSource, /archivePanel/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});

test('mouse and pen hold-fire clears when the browser cancels the pointer', () => {
  assert.match(gameSource, /window\.addEventListener\('pointercancel', event => \{ if \(event\.pointerType === 'mouse' \|\| event\.pointerType === 'pen'\) input\.mouse\.down = false; \}\);/);
});

test('arena projectile compaction removes expired and out-of-bounds shots in place', () => {
  const leftEdge = { id: 'left-edge', life: 1, x: -59, y: 40 };
  const lowerRight = { id: 'lower-right', life: 0.5, x: 159, y: 139 };
  const projectiles = [
    leftEdge,
    { id: 'expired', life: 0, x: 50, y: 40 },
    { id: 'left-boundary', life: 1, x: -60, y: 40 },
    { id: 'right-boundary', life: 1, x: 160, y: 40 },
    { id: 'top-boundary', life: 1, x: 50, y: -60 },
    { id: 'bottom-boundary', life: 1, x: 50, y: 140 },
    lowerRight
  ];

  const compacted = Rules.compactArenaProjectiles(projectiles, 100, 80, 60);

  assert.strictEqual(compacted, projectiles);
  assert.deepEqual(compacted, [leftEdge, lowerRight]);
});

test('projectile update uses in-place compaction for both projectile lists', () => {
  assert.match(gameSource, /Rules\.compactArenaProjectiles\(game\.bullets, W, H, 60\);/);
  assert.match(gameSource, /Rules\.compactArenaProjectiles\(game\.enemyBullets, W, H, 80\);/);
  assert.doesNotMatch(gameSource, /game\.bullets\s*=\s*game\.bullets\.filter/);
  assert.doesNotMatch(gameSource, /game\.enemyBullets\s*=\s*game\.enemyBullets\.filter/);
});

test('hostile projectile glow colors are precomputed and reused during rendering', () => {
  const addStart = gameSource.indexOf('function addEnemyBullet(bullet) {');
  const addEnd = gameSource.indexOf('\n  function fireShardcasterVolley', addStart);
  assert.ok(addStart >= 0 && addEnd > addStart, 'addEnemyBullet should remain a top-level helper');
  const addBody = gameSource.slice(addStart, addEnd);
  assert.ok(addBody.includes("bullet.glowColor = hexToRgba(bullet.color || '#ff89b7', 0.45);"));

  const drawStart = gameSource.indexOf('function drawBullets() {');
  const drawEnd = gameSource.indexOf('\n  function drawPickups()', drawStart);
  assert.ok(drawStart >= 0 && drawEnd > drawStart, 'drawBullets should remain a top-level renderer');
  const drawBody = gameSource.slice(drawStart, drawEnd);
  assert.ok(drawBody.includes('glowCircle(bullet.x, bullet.y, bullet.radius * 3.5, bullet.glowColor, 0.18);'));
  assert.equal(drawBody.includes('hexToRgba(color, 0.45)'), false);
});


test('pickup render colors are prepared once and reused during drawing', () => {
  const styleMap = gameSource.match(/const PICKUP_RENDER_STYLES = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
  assert.ok(styleMap, 'pickup render styles should be centralized in a fixed lookup');

  for (const [type, color] of Object.entries({
    data: '#d9b1ff',
    xp: '#8ffaff',
    repair: '#94ffb5',
    shield: '#9deaff',
    pulse: '#aaffd7',
    ember: '#ff8bdf',
    overdrive: '#ffd28b',
    fallback: '#ffd28b'
  })) {
    assert.ok(styleMap[1].includes(type + ": createPickupRenderStyle('" + color + "')"), type + ' render color');
  }

  assert.match(gameSource, /function createPickupRenderStyle\(color\) \{[\s\S]*?glowColor: hexToRgba\(color, 0\.55\),[\s\S]*?fillColor: hexToRgba\(color, 0\.22\)/);

  const spawnStart = gameSource.indexOf('function spawnPickup(');
  const spawnEnd = gameSource.indexOf('\n  function addEnemyBullet', spawnStart);
  assert.ok(spawnStart >= 0 && spawnEnd > spawnStart, 'spawnPickup should remain a top-level helper');
  assert.ok(gameSource.slice(spawnStart, spawnEnd).includes('const renderStyle = PICKUP_RENDER_STYLES[type] || PICKUP_RENDER_STYLES.fallback;'));

  const drawStart = gameSource.indexOf('function drawPickups() {');
  const drawEnd = gameSource.indexOf('\n  function drawMeteors()', drawStart);
  assert.ok(drawStart >= 0 && drawEnd > drawStart, 'drawPickups should remain a top-level renderer');
  const drawBody = gameSource.slice(drawStart, drawEnd);
  assert.match(drawBody, /glowCircle\(pickup\.x, pickup\.y, 22, style\.glowColor, 0\.2 \* blink\);/);
  assert.match(drawBody, /ctx\.fillStyle = style\.fillColor;/);
  assert.doesNotMatch(drawBody, /hexToRgba|const color = pickup\.type/);
});






test('enemy render styles are cached at spawn and reused during drawing', () => {
  assert.match(gameSource, /function createEnemyRenderStyle\(type, elite = false, hero = false\) \{[\s\S]*?const color = hero \? '#d7a1ff' : \(elite \? '#ffb06b' : enemyColor\(type\)\);[\s\S]*?return \{ color, glowColor: hexToRgba\(color, 0\.24\) \};/);

  const spawnStart = gameSource.indexOf('function spawnEnemy() {');
  const spawnEnd = gameSource.indexOf('\n  function spawnHerald()', spawnStart);
  assert.ok(spawnStart >= 0 && spawnEnd > spawnStart, 'spawnEnemy should remain a top-level helper');
  const spawnBody = gameSource.slice(spawnStart, spawnEnd);
  assert.ok(spawnBody.includes('const renderStyle = createEnemyRenderStyle(type, stats.elite, stats.hero);'));
  assert.ok(spawnBody.includes('renderColor: renderStyle.color, glowColor: renderStyle.glowColor,'));

  const killStart = gameSource.indexOf('function killEnemy(enemy) {');
  const killEnd = gameSource.indexOf('\n  function damageBoss(', killStart);
  assert.ok(killStart >= 0 && killEnd > killStart, 'killEnemy should remain a top-level helper');
  const killBody = gameSource.slice(killStart, killEnd);
  assert.ok(killBody.includes("const renderStyle = createEnemyRenderStyle('mini');"));
  assert.ok(killBody.includes('renderColor: renderStyle.color, glowColor: renderStyle.glowColor, elite: false, hero: false'));

  const drawStart = gameSource.indexOf('function drawEnemy(enemy) {');
  const drawEnd = gameSource.indexOf('\n  function drawBoss()', drawStart);
  assert.ok(drawStart >= 0 && drawEnd > drawStart, 'drawEnemy should remain a top-level renderer');
  const drawBody = gameSource.slice(drawStart, drawEnd);
  assert.ok(drawBody.includes('const color = enemy.renderColor;'));
  assert.ok(drawBody.includes('enemy.glowColor'));
  assert.doesNotMatch(drawBody, /enemyColor\(|hexToRgba\(/);
});

test('starfield base colors are cached at creation while frame alpha preserves inherited opacity', () => {
  const backdropStart = gameSource.indexOf('function makeBackdrop() {');
  const backgroundStart = gameSource.indexOf('function drawBackground(dt) {');
  const backgroundEnd = gameSource.indexOf('function getGlowSprite', backgroundStart);
  assert.ok(backdropStart >= 0 && backgroundStart > backdropStart && backgroundEnd > backgroundStart);

  const backdropBody = gameSource.slice(backdropStart, backgroundStart);
  assert.ok(backdropBody.includes('const z = 0.25 + Math.random() * 0.95;'));
  assert.ok(backdropBody.includes('const hue = palette.starHue + (i % 7 === 0 ? 24 : (i % 9 === 0 ? -24 : 0));'));
  assert.ok(backdropBody.includes('fillColor: `hsla(${hue},85%,${70 + z * 18}%,1)`'));

  const backgroundBody = gameSource.slice(backgroundStart, backgroundEnd);
  assert.ok(backgroundBody.includes('const baseAlpha = ctx.globalAlpha;'));
  assert.ok(backgroundBody.includes('ctx.fillStyle = star.fillColor;'));
  assert.ok(backgroundBody.includes('ctx.globalAlpha = baseAlpha * twinkle * (0.35 + star.z * 0.5);'));
  assert.ok(backgroundBody.includes('ctx.globalAlpha = baseAlpha;'));
  assert.equal(backgroundBody.includes('hsla(${star.hue}'), false);
});

// Planetary Encounter Director — Stage 12.
test('Stage 12 gives each planet a distinct deterministic encounter role cadence', () => {
  const plans = [
    Rules.planetEncounterPlan('nova-prime', 15, 0, Rules.planetEnemyTypes('nova-prime', 15)),
    Rules.planetEncounterPlan('pyraxis', 15, 0, Rules.planetEnemyTypes('pyraxis', 15)),
    Rules.planetEncounterPlan('glaciera', 15, 0, Rules.planetEnemyTypes('glaciera', 15)),
    Rules.planetEncounterPlan('verdant-9', 15, 0, Rules.planetEnemyTypes('verdant-9', 15))
  ];
  assert.deepEqual(plans.map(plan => plan.role), ['support', 'pressure', 'artillery', 'striker']);
  assert.deepEqual(plans[0].types, ['relay']);
  assert.deepEqual(plans[1].types, ['cindermaw', 'slagBurrower']);
  assert.deepEqual(plans[2].types, ['shardcaster', 'hailScribe']);
  assert.deepEqual(plans[3].types, ['vinePouncer']);
  assert.ok(plans.every(plan => plan.usedFallback === false));
});

test('Stage 12 encounter selection is repeatable and never bypasses stage unlocks', () => {
  const unlocked = Rules.planetEnemyTypes('glaciera', 8);
  const first = Rules.planetEncounterPlan('glaciera', 8, 4, unlocked);
  const second = Rules.planetEncounterPlan('glaciera', 8, 4, unlocked);
  assert.deepEqual(first, second);
  assert.ok(first.types.every(type => unlocked.includes(type)));
  assert.equal(first.types.includes('auroraLancer'), false);
});

test('Stage 12 avoids paired control effects across the four planetary ecosystems', () => {
  const nova = Rules.planetEncounterPlan(
    'nova-prime', 25, 5, Rules.planetEnemyTypes('nova-prime', 25), { siphon: 1 }
  );
  assert.equal(nova.role, 'control');
  assert.equal(nova.types.includes('nullAnchor'), false);

  const pyraxis = Rules.planetEncounterPlan(
    'pyraxis', 15, 5, Rules.planetEnemyTypes('pyraxis', 15), { ashwing: 1 }
  );
  assert.equal(pyraxis.role, 'control');
  assert.equal(pyraxis.types.includes('fissureSower'), false);

  const glaciera = Rules.planetEncounterPlan(
    'glaciera', 15, 2, Rules.planetEnemyTypes('glaciera', 15), { cryoSapper: 1 }
  );
  assert.equal(glaciera.role, 'control');
  assert.equal(glaciera.types.includes('auroraLancer'), false);

  const verdant = Rules.planetEncounterPlan(
    'verdant-9', 15, 5, Rules.planetEnemyTypes('verdant-9', 15), { rootweaver: 1 }
  );
  assert.equal(verdant.role, 'control');
  assert.equal(verdant.types.includes('sporeWeaver'), false);
});

test('Stage 24 falls back from a blocked Siphon slot instead of repeating an empty spawn attempt', () => {
  const availableTypes = ['siphon', 'artillery'];
  const prioritized = Rules.planetarySpecialSpawnTypes('nova-prime', availableTypes, 20, 6, { nullAnchor: 1 });
  assert.deepEqual(prioritized, availableTypes);
  assert.notEqual(prioritized, availableTypes);

  const plan = Rules.planetEncounterPlan('nova-prime', 20, 6, prioritized, { nullAnchor: 1 });
  assert.equal(plan.role, 'artillery');
  assert.deepEqual(plan.types, ['artillery']);
  assert.ok(gameSource.includes('Rules.planetarySpecialSpawnTypes(game.planetId, types, wave, game.spawnedThisWave, activeTypes)'));
});

test('Stage 24 preserves Siphon priority and lets Splitter use a shared special-spawn tick when Siphon is blocked', () => {
  const availableTypes = ['siphon', 'splitter', 'hunter'];
  assert.deepEqual(
    Rules.planetarySpecialSpawnTypes('nova-prime', availableTypes, 20, 24, {}),
    ['siphon']
  );
  assert.deepEqual(
    Rules.planetarySpecialSpawnTypes('nova-prime', availableTypes, 20, 24, { nullAnchor: 1 }),
    ['splitter']
  );
  assert.deepEqual(
    Rules.planetarySpecialSpawnTypes('nova-prime', availableTypes, 20, 24, { siphon: 2 }),
    ['splitter']
  );
  const ordinary = Rules.planetarySpecialSpawnTypes('nova-prime', availableTypes, 20, 3, {});
  assert.deepEqual(ordinary, availableTypes);
  assert.notEqual(ordinary, availableTypes);
  assert.deepEqual(availableTypes, ['siphon', 'splitter', 'hunter']);
});

test('Stage 23 blocks mutually incompatible planetary area-denial pairings', () => {
  const conflictPairs = [
    ['nova-prime', 25, 'riftArchivist', 'nullAnchor'],
    ['nova-prime', 25, 'riftArchivist', 'voidHarrier'],
    ['nova-prime', 25, 'riftArchivist', 'riftConductor'],
    ['nova-prime', 25, 'nullAnchor', 'voidHarrier'],
    ['pyraxis', 18, 'pyroclastCourier', 'ashwing'],
    ['pyraxis', 18, 'pyroclastCourier', 'fissureSower'],
    ['pyraxis', 18, 'pyroclastCourier', 'ventCaller'],
    ['pyraxis', 18, 'pyroclastCourier', 'ashMason'],
    ['glaciera', 15, 'hailScribe', 'cryoSapper'],
    ['glaciera', 15, 'hailScribe', 'crystalMason'],
    ['glaciera', 15, 'hailScribe', 'frostHowler'],
    ['glaciera', 15, 'hailScribe', 'avalancheManta'],
    ['verdant-9', 20, 'mycelialBloom', 'pollenHexer'],
    ['verdant-9', 20, 'mycelialBloom', 'rootweaver'],
    ['verdant-9', 20, 'mycelialBloom', 'thornTitan'],
    ['verdant-9', 20, 'mycelialBloom', 'seedMortar'],
    ['verdant-9', 20, 'pollenHexer', 'rootweaver']
  ];

  for (const [planetId, campaignLength, first, second] of conflictPairs) {
    const firstPlan = Rules.planetEncounterPlan(planetId, campaignLength, 0, [first]);
    const secondPlan = Rules.planetEncounterPlan(planetId, campaignLength, 0, [second]);
    assert.deepEqual(firstPlan.types, [first], planetId + ' must recognize ' + first);
    assert.deepEqual(secondPlan.types, [second], planetId + ' must recognize ' + second);

    const firstBlocked = Rules.planetEncounterPlan(planetId, campaignLength, 0, [first], { [second]: 1 });
    const secondBlocked = Rules.planetEncounterPlan(planetId, campaignLength, 0, [second], { [first]: 1 });
    assert.deepEqual(firstBlocked.types, [], planetId + ' should block ' + first + ' beside ' + second);
    assert.deepEqual(secondBlocked.types, [], planetId + ' should block ' + second + ' beside ' + first);
  }
});

test('Stage 12 keeps a fallback for future enemy IDs and leaves unknown planets untouched', () => {
  const futureRoster = ['futureChaser'];
  const plan = Rules.planetEncounterPlan('nova-prime', 1, 1, futureRoster);
  assert.equal(plan.role, 'artillery');
  assert.deepEqual(plan.types, futureRoster);
  assert.equal(plan.usedFallback, true);
  assert.equal(Rules.planetEncounterPlan('unmapped-world', 1, 0, futureRoster), null);
  assert.match(gameSource, /Rules\.planetEncounterPlan\(game\.planetId, wave, game\.spawnedThisWave, types, activeTypes\)/);
});

test('planet encounter planning skips roles until their native species unlock', () => {
  const opening = [
    Rules.planetEncounterPlan('nova-prime', 1, 0, Rules.planetEnemyTypes('nova-prime', 1)),
    Rules.planetEncounterPlan('pyraxis', 1, 0, Rules.planetEnemyTypes('pyraxis', 1)),
    Rules.planetEncounterPlan('glaciera', 1, 0, Rules.planetEnemyTypes('glaciera', 1)),
    Rules.planetEncounterPlan('verdant-9', 1, 0, Rules.planetEnemyTypes('verdant-9', 1))
  ];
  assert.deepEqual(opening.map(plan => plan.role), ['pressure', 'pressure', 'tank', 'striker']);
  assert.deepEqual(opening.map(plan => plan.types), [
    ['skitter', 'hunter'],
    ['cindermaw', 'slagBurrower'],
    ['aegisWarden'],
    ['vinePouncer']
  ]);
  assert.ok(opening.every(plan => plan.usedFallback === false));

  const verdantBrood = Rules.planetEncounterPlan(
    'verdant-9', 11, 7, Rules.planetEnemyTypes('verdant-9', 11)
  );
  assert.equal(verdantBrood.role, 'swarm');
  assert.deepEqual(verdantBrood.types, ['bloomBroodmother']);
});

test('every playable planet-stage encounter resolves to an unlocked, role-matched roster', () => {
  const campaigns = {
    'nova-prime': 25,
    pyraxis: 18,
    glaciera: 15,
    'verdant-9': 20
  };
  for (const [planetId, stageLimit] of Object.entries(campaigns)) {
    for (let stage = 1; stage <= stageLimit; stage++) {
      const unlocked = Rules.planetEnemyTypes(planetId, stage).filter(type => type !== 'sporeling');
      for (let spawnIndex = 0; spawnIndex < 16; spawnIndex++) {
        const plan = Rules.planetEncounterPlan(planetId, stage, spawnIndex, unlocked);
        assert.ok(plan && plan.types.length > 0, planetId + ' stage ' + stage + ' spawn ' + spawnIndex);
        assert.equal(plan.usedFallback, false, planetId + ' stage ' + stage + ' spawn ' + spawnIndex);
        assert.ok(plan.types.every(type => unlocked.includes(type)), planetId + ' stage ' + stage);
      }
    }
  }
});



// Stage 14 — Boss combat readability and per-world tactical intelligence.
test('boss Codex provides named phase counterplay for every boss on all four worlds', () => {
  const nova = Rules.bossCodexIntel('nova-prime');
  assert.equal(nova.length, 12);
  assert.equal(nova.filter(entry => entry.encounter === 'midboss').length, 6);
  assert.equal(nova.filter(entry => entry.encounter === 'major').length, 6);
  for (const planetId of ['pyraxis', 'glaciera', 'verdant-9']) {
    const entries = Rules.bossCodexIntel(planetId);
    assert.equal(entries.length, 2, planetId);
    assert.equal(entries.filter(entry => entry.encounter === 'midboss').length, 1, planetId);
    assert.equal(entries.filter(entry => entry.encounter === 'major').length, 1, planetId);
  }
  for (const entry of [...nova, ...Rules.bossCodexIntel('pyraxis'), ...Rules.bossCodexIntel('glaciera'), ...Rules.bossCodexIntel('verdant-9')]) {
    assert.ok(entry.name.length > 5, entry.kind);
    assert.ok(entry.signature.length > 5, entry.kind);
    assert.ok(entry.description.length > 30, entry.kind);
    assert.equal(entry.phaseCounterplay.length, 3, entry.kind);
    assert.ok(entry.phaseCounterplay.every(text => text.length > 24), entry.kind);
  }
});

test('boss attack readouts name real attack branches and give matching safe-lane counterplay', () => {
  const expected = [
    ['nova-prime', 'midboss', 'herald', 'fan', 'SHARD FAN'],
    ['nova-prime', 'midboss', 'herald', 'shards', 'TWELVE-SPOKE BURST'],
    ['nova-prime', 'midboss', 'splitter', 'split', 'FRACTURE SPLIT'],
    ['nova-prime', 'midboss', 'lancer', 'charge', 'CHARGE LOCK'],
    ['nova-prime', 'midboss', 'stalker', 'stalker', 'TRACKING TRIPLET'],
    ['nova-prime', 'midboss', 'prism', 'prism', 'NINE-RAY PRISM BURST'],
    ['nova-prime', 'major', 'warden', 'radial', 'THIRTEEN-SPOKE BURST'],
    ['nova-prime', 'major', 'warden', 'beam', 'ROTATING BEAM'],
    ['nova-prime', 'major', 'warden', 'lattice', 'COLLAPSE LATTICE'],
    ['nova-prime', 'major', 'gravity', 'gravity', 'GRAVITY WELL'],
    ['nova-prime', 'major', 'hydra', 'hydra', 'TRIPLE ION FAN'],
    ['nova-prime', 'major', 'cartographer', 'cartograph', 'PREDICTIVE CROSSFIRE'],
    ['nova-prime', 'major', 'starbreaker', 'charge', 'STARBREAKER IMPACT'],
    ['pyraxis', 'major', 'pyraxis', 'planetary', 'IMPERIAL EMBER FAN'],
    ['glaciera', 'midboss', 'auroraSentinel', 'planetary', 'RIME FAN'],
    ['verdant-9', 'major', 'verdant', 'planetary', 'COLOSSAL SPORE FAN'],
    ['verdant-9', 'major', 'verdant', 'verdantNetwork', 'MYCELIAL NETWORK']
  ];
  for (const [planet, encounter, kind, attack, name] of expected) {
    const readout = Rules.bossAttackReadout(planet, encounter, kind, attack, 2);
    assert.ok(readout, name);
    assert.equal(readout.attackName, name, name);
    assert.ok(readout.counterplay.length > 25, name);
    assert.ok(readout.phaseCounterplay.length > 25, name);
  }
  assert.equal(Rules.bossAttackReadout('unknown-world', 'major', 'warden', 'radial'), null);
  assert.equal(Rules.bossAttackReadout('nova-prime', 'boss', 'warden', 'radial'), null);
});

test('boss tactical profiles are cloned and do not mutate shared intelligence data', () => {
  const first = Rules.bossCodexIntel('pyraxis');
  first[0].phaseCounterplay[0] = 'MUTATED';
  first[0].attacks.planetary.name = 'MUTATED';
  const second = Rules.bossCodexIntel('pyraxis');
  assert.notEqual(second[0].phaseCounterplay[0], 'MUTATED');
  assert.notEqual(second[0].attacks.planetary.name, 'MUTATED');
});

test('Stage 14 HUD and Codex surface attack-specific counterplay without changing boss stats', () => {
  assert.match(gameSource, /function updateBossIntel\(/);
  assert.match(gameSource, /updateBossIntel\(boss,'major'\)/);
  assert.match(gameSource, /updateBossIntel\(herald,'midboss'\)/);
  assert.match(gameSource, /Rules\.bossCodexIntel\(planet\.id\)/);
  assert.match(gameSource, /Rules\.bossAttackReadout\(/);
  assert.match(indexSource, /id="bossIntel"/);
  assert.match(indexSource, /codexBossEntry/);
  assert.match(gameSource, /function drawBossFanTelegraph\(/);
  assert.match(gameSource, /function drawBossRadialTelegraph\(/);
  assert.match(gameSource, /function drawBossLaneTelegraph\(/);
  assert.match(gameSource, /function drawBossCrossTelegraph\(/);
  assert.match(gameSource, /TRIPLE ION FAN \/\/ CHANGE DIRECTION BETWEEN BURSTS/);
  assert.match(gameSource, /PREDICTIVE CROSSFIRE \/\/ LEAVE BOTH FANS/);
  assert.match(gameSource, /GRAVITY WELL \/\/ GET OUTSIDE THE PULL RING/);
  assert.match(gameSource, /COLLAPSE LATTICE \/\/ LEAVE BOTH ARMS/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);

  const unchanged = [
    ['pyraxis', 'midboss', 1420],
    ['pyraxis', 'major', 2500],
    ['glaciera', 'midboss', 1540],
    ['glaciera', 'major', 2600],
    ['verdant-9', 'midboss', 1680],
    ['verdant-9', 'major', 2700]
  ];
  for (const [planet, encounter, hp] of unchanged) {
    assert.equal(Rules.planetBossProfile(planet, encounter).hp, hp, planet + ' ' + encounter);
  }
});


// Stage 15 — Mechanically distinct elite traits.
test('Stage 15 assigns deterministic general or planet-native elite traits', () => {
  const examples = [
    ['nova-prime', 'hunter'],
    ['pyraxis', 'cindermaw'],
    ['glaciera', 'cryoSapper'],
    ['verdant-9', 'thornback']
  ];
  const nativeMechanics = {
    'nova-prime': 'rift-echo',
    pyraxis: 'cinder-wake',
    glaciera: 'cryo-fan',
    'verdant-9': 'spore-bloom'
  };
  for (const [planetId, type] of examples) {
    const profile = Rules.eliteTraitProfile(planetId, type, 4);
    assert.ok(profile, planetId + ' ' + type);
    assert.equal(profile.planetId, planetId);
    assert.ok(['step', 'guard', nativeMechanics[planetId]].includes(profile.mechanic));
    assert.ok(profile.warning >= 0.45 && profile.warning <= 0.9);
    assert.ok(profile.duration > 0 && profile.cooldown >= 4.5);
    assert.ok(profile.color.startsWith('#'));
    assert.ok(profile.counterplay.length > 35);
    assert.deepEqual(Rules.eliteTraitProfile(planetId, type, 4), profile);
  }

  const mechanics = new Set();
  for (const planetId of ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9']) {
    for (const type of Rules.planetEnemyTypes(planetId, 25)) {
      for (let spawnIndex = 0; spawnIndex < 12; spawnIndex++) {
        const profile = Rules.eliteTraitProfile(planetId, type, spawnIndex);
        if (profile) mechanics.add(profile.mechanic);
      }
    }
  }
  for (const mechanic of ['step', 'guard', 'rift-echo', 'cinder-wake', 'cryo-fan', 'spore-bloom']) {
    assert.ok(mechanics.has(mechanic), 'missing elite mechanic: ' + mechanic);
  }
});

test('Stage 15 excludes minions, unknown records and invalid spawn ordinals from elite traits', () => {
  assert.equal(Rules.eliteTraitProfile('nova-prime', 'mini', 0), null);
  assert.equal(Rules.eliteTraitProfile('verdant-9', 'sporeling', 0), null);
  assert.equal(Rules.eliteTraitProfile('unknown-world', 'hunter', 0), null);
  assert.equal(Rules.eliteTraitProfile('nova-prime', 'unknown-hostile', 0), null);
  assert.equal(Rules.eliteTraitProfile('nova-prime', 'hunter', -1), null);
  assert.equal(Rules.eliteTraitProfile('nova-prime', 'hunter', 1.5), null);
  assert.equal(Rules.eliteTraitProfile('nova-prime', 'hunter', NaN), null);

  const mutable = Rules.eliteTraitProfile('pyraxis', 'cindermaw', 2);
  mutable.counterplay = 'MUTATED';
  assert.notEqual(Rules.eliteTraitProfile('pyraxis', 'cindermaw', 2).counterplay, 'MUTATED');
});

test('Stage 15 leaves elite base health and damage scaling unchanged', () => {
  const stats = Rules.enemyStats('hunter', 3, 'elite');
  assert.equal(stats.hp, Math.round(52 * Rules.campaignProgression(3).hp * 1.85));
  assert.equal(stats.damage, Math.round(12 * Rules.campaignProgression(3).damage * 1.5));
  assert.equal(stats.elite, true);
  assert.equal(stats.hero, false);
});

test('Stage 15 attaches one trait to elites and runs its tell, response and visible mark', () => {
  const spawn = gameSource.slice(gameSource.indexOf('function spawnEnemy()'), gameSource.indexOf('function spawnHerald()'));
  const update = gameSource.slice(gameSource.indexOf('function updateEliteTrait('), gameSource.indexOf('function updateEnemies(dt)'));
  const enemyLoop = gameSource.slice(gameSource.indexOf('function updateEnemies(dt)'), gameSource.indexOf('function updateHerald(dt)'));
  const damage = gameSource.slice(gameSource.indexOf('function damageEnemy('), gameSource.indexOf('function killEnemy('));
  const draw = gameSource.slice(gameSource.indexOf('function drawEnemy(enemy)'), gameSource.indexOf('function drawBoss()'));

  assert.match(spawn, /eliteTrait:\s*stats\.elite\s*\?\s*Rules\.eliteTraitProfile\(game\.planetId,\s*type,\s*game\.spawnedThisWave\)\s*:\s*null/);
  assert.match(update, /enemy\.eliteTraitState\s*===\s*'tell'/);
  assert.match(update, /enemy\.eliteTraitState\s*===\s*'active'/);
  assert.match(update, /trait\.mechanic\s*===\s*'step'/);
  assert.match(enemyLoop, /updateEliteTrait\(enemy,\s*p,\s*dt\)/);
  assert.match(damage, /enemy\.eliteTrait\?\.mechanic\s*===\s*'guard'/);
  assert.match(damage, /Rules\.isAngleInArc\(incomingAngle,\s*enemy\.eliteTraitAngle/);
  assert.match(draw, /enemy\.eliteTrait/);
  assert.match(draw, /trait\.mechanic\s*===\s*'step'/);
  assert.match(draw, /enemy\.eliteTraitActive/);
  assert.match(gameSource, /eliteTraitTravelled/);
  for (const mechanic of ['rift-echo', 'cinder-wake', 'cryo-fan', 'spore-bloom']) {
    assert.match(update, new RegExp("trait\\.mechanic\\s*===\\s*'" + mechanic + "'"));
    assert.match(draw, new RegExp("trait\\.mechanic\\s*===\\s*'" + mechanic + "'"));
  }
  assert.match(update, /addPlanetaryHazard\(x1, y1, x2, y2, enemy, 'fire'/);
  assert.match(update, /chillStacks: 1, chillDuration: trait\.chillDuration/);
  assert.match(update, /addPlanetaryField\([\s\S]*?'pollen'/);
});



  
// Stage 17 — one optional tactical arena device per eligible world/stage.
test('Stage 17 defines four distinct bounded planetary arena interactions', () => {
  const planetIds = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const profiles = planetIds.map(id => Rules.planetArenaInteractionProfile(2, id, 25));
  assert.deepEqual(profiles.map(profile => profile.id), [
    'rift-conduit', 'caldera-vent', 'cryo-lattice', 'spore-ward'
  ]);
  assert.deepEqual(profiles.map(profile => profile.mechanic), ['surge', 'ember', 'slow', 'ward']);
  for (const profile of profiles) {
    assert.ok(profile.name && profile.description.length > 30);
    assert.ok(profile.color.startsWith('#'));
    assert.ok(profile.range >= 50 && profile.range <= 80);
    assert.ok(profile.radius >= 70 && profile.radius <= 220);
    assert.ok(profile.cooldown >= 20 && profile.cooldown <= 30);
    assert.ok(profile.effectLife > 0 && profile.effectLife <= 5);
    assert.ok(Number.isInteger(profile.stage) && profile.stage === 2);
  }
  assert.equal(new Set(profiles.map(profile => profile.mechanic)).size, 4);
});

test('Stage 17 excludes tutorial, boss, invalid and unknown-world stages', () => {
  assert.equal(Rules.planetArenaInteractionProfile(1, 'nova-prime', 25), null);
  assert.equal(Rules.planetArenaInteractionProfile(3, 'nova-prime', 25), null);
  assert.equal(Rules.planetArenaInteractionProfile(5, 'pyraxis', 25), null);
  assert.equal(Rules.planetArenaInteractionProfile(20, 'glaciera', 20), null);
  assert.equal(Rules.planetArenaInteractionProfile(26, 'verdant-9', 25), null);
  assert.equal(Rules.planetArenaInteractionProfile(2, 'unknown-world', 25), null);
  for (const planetId of ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9']) {
    for (let stage = 2; stage <= 25; stage++) {
      const profile = Rules.planetArenaInteractionProfile(stage, planetId, 25);
      assert.equal(Boolean(profile), !Rules.bossEncounterForStage(stage, 25), planetId + ':' + stage);
    }
  }
});

test('Stage 17 arena profiles are deterministic, immutable and recharged through a strict activation gate', () => {
  const first = Rules.planetArenaInteractionProfile(4, 'pyraxis', 25);
  const second = Rules.planetArenaInteractionProfile(4, 'pyraxis', 25);
  assert.deepEqual(first, second);
  first.name = 'MUTATED';
  assert.equal(Rules.planetArenaInteractionProfile(4, 'pyraxis', 25).name, 'CALDERA VENT');
  const profile = Rules.planetArenaInteractionProfile(4, 'nova-prime', 25);
  const ready = { phase: 'playing', waveMode: 'assault', inRange: true, cooldownRemaining: 0, effectLife: 0 };
  assert.equal(Rules.arenaInteractionCanActivate(profile, ready), true);
  assert.equal(Rules.arenaInteractionCanActivate(profile, { ...ready, inRange: false }), false);
  assert.equal(Rules.arenaInteractionCanActivate(profile, { ...ready, phase: 'paused' }), false);
  assert.equal(Rules.arenaInteractionCanActivate(profile, { ...ready, waveMode: 'clearing' }), false);
  assert.equal(Rules.arenaInteractionCanActivate(profile, { ...ready, cooldownRemaining: 0.01 }), false);
  assert.equal(Rules.arenaInteractionCanActivate(profile, { ...ready, effectLife: 0.01 }), false);
  assert.equal(Rules.arenaInteractionCanActivate(null, ready), false);
});

test('Stage 17 runtime keeps one world device, bounds its effect lifetime and exposes keyboard/touch counterplay', () => {
  assert.match(gameSource, /const MAX_ARENA_INTERACTIONS = 1/);
  assert.match(gameSource, /arenaInteraction: null/);
  assert.match(gameSource, /function createArenaInteraction\(profile\)/);
  assert.match(gameSource, /Rules\.planetArenaInteractionProfile\(game\.wave, game\.planetId/);
  assert.match(gameSource, /function activateArenaInteraction\(\)/);
  assert.match(gameSource, /Rules\.arenaInteractionCanActivate\(/);
  assert.match(gameSource, /function updateArenaInteraction\(dt\)/);
  assert.match(gameSource, /function drawArenaInteraction\(\)/);
  assert.match(gameSource, /interaction\.cooldownRemaining = Math\.max\(0, interaction\.cooldownRemaining - dt\)/);
  assert.match(gameSource, /interaction\.effectLife = Math\.max\(0, interaction\.effectLife - dt\)/);
  assert.match(gameSource, /key === 'KeyE'\) activateArenaInteraction\(\)/);
  assert.match(gameSource, /\$\('touchInteract'\)\.addEventListener/);
  assert.match(gameSource, /arenaInteractionHud/);
  assert.match(gameSource, /E \/ TAP TO ACTIVATE/);
  assert.match(gameSource, /player\.arenaWardTimer/);
  assert.match(indexSource, /id="arenaInteractionHud"/);
  assert.match(indexSource, /id="touchInteract"/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
});

  
// Stage 16 — Explicit, bounded relic synergy paths.
test('Stage 16 exposes four transparent relic synergies with fixed bounded modifiers', () => {
  const paths = [
    {
      id: 'arc-overdrive',
      ranks: { overclock: 2, chain: 1 },
      name: 'ARC OVERDRIVE',
      modifier: 'fireIntervalMultiplier',
      value: 0.94
    },
    {
      id: 'phase-striker',
      ranks: { phase: 1, phaseEcho: 1 },
      name: 'PHASE STRIKER',
      modifier: 'dashDamageMultiplier',
      value: 1.12
    },
    {
      id: 'prismatic-pyre',
      ranks: { pyre: 1, fireDamage: 1 },
      name: 'PRISMATIC ARTILLERY',
      modifier: 'burnDamageMultiplier',
      value: 1.12
    },
    {
      id: 'aegis-bulwark',
      ranks: { aegis: 1, aegisOrbit: 1 },
      name: 'AEGIS BULWARK',
      modifier: 'shieldRegenBonus',
      value: 0.4
    }
  ];

  const empty = Rules.relicSynergyProfile({});
  assert.deepEqual(empty.active, []);
  assert.deepEqual(empty.modifiers, {
    fireIntervalMultiplier: 1,
    dashDamageMultiplier: 1,
    burnDamageMultiplier: 1,
    shieldRegenBonus: 0
  });

  for (const path of paths) {
    const profile = Rules.relicSynergyProfile(path.ranks);
    assert.equal(profile.active.length, 1);
    assert.equal(profile.active[0].id, path.id);
    assert.equal(profile.active[0].name, path.name);
    assert.ok(profile.active[0].description.length > 30);
    assert.deepEqual(profile.active[0].requires, path.ranks);
    assert.equal(profile.modifiers[path.modifier], path.value);
    assert.deepEqual(Rules.relicBuildProfile(path.ranks).synergies.map(item => item.id), [path.id]);
  }
});

test('Stage 16 synergy thresholds, rank caps and profile immutability are safe', () => {
  const belowThreshold = Rules.relicSynergyProfile({ overclock: 1, chain: 1 });
  assert.equal(belowThreshold.active.length, 0);

  const ranks = { overclock: 7, chain: 3, phase: 5, phaseEcho: 3, pyre: 8, fireDamage: 5, aegis: 4, aegisOrbit: 2 };
  const before = JSON.stringify(ranks);
  const profile = Rules.relicSynergyProfile(ranks);
  assert.deepEqual(ranks, JSON.parse(before));
  assert.deepEqual(profile.active.map(item => item.id), [
    'arc-overdrive', 'phase-striker', 'prismatic-pyre', 'aegis-bulwark'
  ]);
  assert.equal(profile.modifiers.fireIntervalMultiplier, 0.94);
  assert.equal(profile.modifiers.dashDamageMultiplier, 1.12);
  assert.equal(profile.modifiers.burnDamageMultiplier, 1.12);
  assert.equal(profile.modifiers.shieldRegenBonus, 0.4);

  profile.active[0].name = 'MUTATED';
  profile.active[0].requires.overclock = 0;
  const fresh = Rules.relicSynergyProfile(ranks);
  assert.equal(fresh.active[0].name, 'ARC OVERDRIVE');
  assert.equal(fresh.active[0].requires.overclock, 2);
  assert.equal(Rules.relicSynergyProfile({ overclock: 700, chain: 300 }).modifiers.fireIntervalMultiplier, 0.94);
});

test('Stage 16 build reports and the Pilot Archive derive named synergies from saved upgrade ranks', () => {
  const build = Rules.relicBuildProfile({
    overclock: 2, chain: 1, phase: 1, phaseEcho: 1,
    pyre: 1, fireDamage: 1, aegis: 1, aegisOrbit: 1
  });
  assert.deepEqual(build.synergies.map(item => item.name), [
    'ARC OVERDRIVE', 'PHASE STRIKER', 'PRISMATIC ARTILLERY', 'AEGIS BULWARK'
  ]);
  assert.equal(build.name, 'PRISMATIC ARTILLERY');
  assert.match(gameSource, /ACTIVE RELIC SYNERGIES/);
  assert.match(gameSource, /SYNERGIES: /);
  assert.match(gameSource, /Rules\.relicBuildProfile\(run\.build\?\.ranks/);
  assert.ok(gameSource.includes("'<span class=\"tag\"><b>' + item.name + '</b> · ' + item.description"));
  assert.match(gameSource, /item\.name \+ ' — ' \+ item\.description/);
  assert.match(gameSource, /NO SYNERGY FORGED/);
});

test('Stage 16 applies synergy modifiers only to their named mechanics and previews unlocks', () => {
  assert.match(gameSource, /fireIntervalMultiplier/);
  assert.match(gameSource, /dashDamageMultiplier/);
  assert.match(gameSource, /burnDamageMultiplier/);
  assert.match(gameSource, /shieldRegenBonus/);
  assert.match(gameSource, /const synergyToForge = Rules\.relicSynergyProfile\(projectedRanks\)/);
  assert.match(gameSource, /synergyToForge\.description/);
  assert.match(gameSource, /newlyForgedSynergy\.description/);
  assert.match(gameSource, /RELIC SYNERGY FORGED/);
  assert.match(gameSource, /extra ranks do not multiply/i);
  assert.match(gameSource, /p\.relicSynergies = updatedSynergyProfile\.modifiers/);
});


// Stage 18 — deterministic optional expedition challenge protocols.
test('Stage 18 exposes one unchanged baseline and three distinct bounded challenge profiles', () => {
  const profiles = Rules.expeditionChallengeProfiles();
  assert.deepEqual(profiles.map(profile => profile.id), [
    'standard', 'rift-pressure', 'glass-frame', 'deadly-signal'
  ]);
  const standard = Rules.expeditionChallengeProfile('standard');
  assert.deepEqual(standard.modifiers, {
    spawnRateMultiplier: 1,
    playerHullMultiplier: 1,
    playerShieldMultiplier: 1,
    incomingDamageMultiplier: 1
  });
  assert.equal(standard.scoreMultiplier, 1);
  assert.equal(Rules.expeditionChallengeProfile('unknown-protocol').id, 'standard');

  const pressure = Rules.expeditionChallengeProfile('rift-pressure');
  const glass = Rules.expeditionChallengeProfile('glass-frame');
  const signal = Rules.expeditionChallengeProfile('deadly-signal');
  assert.equal(pressure.modifiers.spawnRateMultiplier, 1.16);
  assert.equal(pressure.scoreMultiplier, 1.2);
  assert.equal(glass.modifiers.playerHullMultiplier, 0.75);
  assert.equal(glass.modifiers.playerShieldMultiplier, 0.75);
  assert.equal(glass.scoreMultiplier, 1.3);
  assert.equal(signal.modifiers.incomingDamageMultiplier, 1.18);
  assert.equal(signal.scoreMultiplier, 1.25);
  assert.equal(new Set(profiles.slice(1).map(profile => profile.id)).size, 3);
});

test('Stage 18 challenge profiles are copied, stable and reward scores without changing baseline scoring', () => {
  const first = Rules.expeditionChallengeProfile('rift-pressure');
  const second = Rules.expeditionChallengeProfile('rift-pressure');
  first.modifiers.spawnRateMultiplier = 99;
  assert.equal(second.modifiers.spawnRateMultiplier, 1.16);
  assert.equal(Rules.expeditionChallengeProfile('rift-pressure').modifiers.spawnRateMultiplier, 1.16);
  assert.equal(Rules.expeditionChallengeScore('standard', 12345), 12345);
  assert.equal(Rules.expeditionChallengeScore('rift-pressure', 10000), 12000);
  assert.equal(Rules.expeditionChallengeScore('glass-frame', 10000), 13000);
  assert.equal(Rules.expeditionChallengeScore('deadly-signal', 10000), 12500);
  assert.equal(Rules.expeditionChallengeScore('rift-pressure', -500), 0);
  assert.equal(Rules.expeditionChallengeScore('rift-pressure', Number.POSITIVE_INFINITY), 0);
});

test('Stage 18 challenge records normalize corrupt and unsupported data and remain bounded', () => {
  const planetIds = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const empty = Rules.emptyExpeditionChallengeRecords(planetIds);
  assert.equal(empty.version, 1);
  assert.equal(empty.totals.runs, 0);
  assert.equal(empty.bestScores['nova-prime']['rift-pressure'], 0);
  assert.deepEqual(Rules.normalizeExpeditionChallengeRecords(null, planetIds), empty);
  assert.deepEqual(Rules.normalizeExpeditionChallengeRecords({ version: 999 }, planetIds), empty);

  const malformed = Rules.normalizeExpeditionChallengeRecords({
    version: 1,
    totals: { runs: -3, victories: 'not-a-number' },
    bestScores: {
      'nova-prime': { 'rift-pressure': 700, 'unknown-protocol': 900 },
      'unknown-world': { 'glass-frame': 999 }
    },
    recentRuns: [
      { planetId: 'unknown-world', challengeId: 'rift-pressure', baseScore: 100 },
      { planetId: 'nova-prime', challengeId: 'standard', baseScore: 100 },
      { planetId: 'nova-prime', challengeId: 'glass-frame', baseScore: '2500', score: 999999, stage: 40, victory: true }
    ]
  }, planetIds);
  assert.equal(malformed.totals.runs, 0);
  assert.equal(malformed.totals.victories, 0);
  assert.equal(malformed.bestScores['nova-prime']['rift-pressure'], 700);
  assert.equal(malformed.bestScores['nova-prime']['glass-frame'], 0);
  assert.equal(malformed.recentRuns.length, 1);
  assert.equal(malformed.recentRuns[0].score, 3250);
  assert.equal(malformed.recentRuns[0].stage, 25);
  assert.equal(malformed.bestScores['unknown-world'], undefined);
});

test('Stage 18 records only non-standard runs with per-world best scores and eight recent entries', () => {
  const planetIds = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const empty = Rules.emptyExpeditionChallengeRecords(planetIds);
  const baseline = Rules.recordExpeditionChallengeRun(empty, {
    planetId: 'nova-prime', challengeId: 'standard', baseScore: 9000, victory: true, stage: 25
  }, planetIds);
  assert.deepEqual(baseline, empty);

  let profile = Rules.recordExpeditionChallengeRun(empty, {
    planetId: 'nova-prime', challengeId: 'rift-pressure', baseScore: 10000, victory: true, stage: 25, timestamp: 1
  }, planetIds);
  assert.equal(profile.totals.runs, 1);
  assert.equal(profile.totals.victories, 1);
  assert.equal(profile.bestScores['nova-prime']['rift-pressure'], 12000);
  assert.equal(profile.recentRuns[0].baseScore, 10000);
  assert.equal(profile.recentRuns[0].score, 12000);
  assert.equal(profile.bestScores.pyraxis['rift-pressure'], 0);

  for (let index = 0; index < 10; index++) {
    profile = Rules.recordExpeditionChallengeRun(profile, {
      planetId: 'pyraxis', challengeId: 'glass-frame', baseScore: 1000 + index,
      victory: index % 2 === 0, stage: index + 1, timestamp: index + 2
    }, planetIds);
  }
  assert.equal(profile.totals.runs, 11);
  assert.equal(profile.totals.victories, 6);
  assert.equal(profile.recentRuns.length, 8);
  assert.equal(profile.recentRuns[0].timestamp, 11);
  assert.equal(profile.bestScores.pyraxis['glass-frame'], 1312);
  assert.deepEqual(empty, Rules.emptyExpeditionChallengeRecords(planetIds));
});

test('Stage 18 runtime applies only the selected challenge and stores its results separately', () => {
  const start = gameSource.slice(gameSource.indexOf('function startRun('), gameSource.indexOf('function clearHeldInput()'));
  const menu = gameSource.slice(gameSource.indexOf('function showChallengeSelect('), gameSource.indexOf('function showPlanetSelect()'));
  const directDamage = gameSource.slice(gameSource.indexOf('function hitPlayer('), gameSource.indexOf('function activateDash()'));
  const burnDamage = gameSource.slice(gameSource.indexOf('function applyPlayerBurnTick('), gameSource.indexOf('function hitPlayer('));
  const spawnLoop = gameSource.slice(gameSource.indexOf('function updateWaves('), gameSource.indexOf('function findIncomingPlayerShot('));

  assert.match(menu, /Rules\.expeditionChallengeProfiles\(\)/);
  assert.match(menu, /data-challenge-start/);
  assert.match(menu, /START STANDARD/);
  assert.match(start, /Rules\.expeditionChallengeProfile\(challengeId\)/);
  assert.match(start, /playerHullMultiplier/);
  assert.match(start, /playerShieldMultiplier/);
  assert.match(spawnLoop, /spawnRateMultiplier/);
  assert.match(directDamage, /incomingDamageMultiplier/);
  assert.match(burnDamage, /incomingDamageMultiplier/);
  assert.match(gameSource, /const EXPEDITION_CHALLENGE_KEY = 'novaRelicChallenges'/);
  assert.match(gameSource, /function loadExpeditionChallengeRecords\(\)/);
  assert.match(gameSource, /function saveExpeditionChallengeRecords\(\)/);
  assert.match(gameSource, /Rules\.recordExpeditionChallengeRun\(/);
  assert.match(gameSource, /Rules\.expeditionChallengeScore\(/);
  assert.match(gameSource, /EXPEDITION CHALLENGE RECORDS/);
  assert.match(gameSource, /CHALLENGE BEST SCORES/);
  assert.match(indexSource, /\.challengeGrid/);
  assert.match(indexSource, /\.challengePanel/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


// Stage 19 — input and accessibility pass.
test('Stage 19 routes keyboard controls only to active gameplay and navigates modal menus', () => {
  const keyHandler = gameSource.slice(gameSource.indexOf('function handleKeyDown('), gameSource.indexOf('function readGamepadButton('));
  const overlayNavigation = gameSource.slice(gameSource.indexOf('function overlayFocusableControls('), gameSource.indexOf('function setOverlay('));
  assert.match(keyHandler, /overlay\.classList\.contains\('visible'\)/);
  assert.match(keyHandler, /handleOverlayKeyDown\(event\)/);
  assert.match(keyHandler, /input\.keys\.add\(key\)/);
  assert.match(keyHandler, /Digit1/);
  assert.match(overlayNavigation, /ArrowDown/);
  assert.match(overlayNavigation, /focusNextOverlayControl/);
  assert.match(overlayNavigation, /event\.code === 'Escape'/);
  assert.match(overlayNavigation, /event\.code === 'Tab'/);
  assert.match(overlayNavigation, /aria-modal/);
  assert.match(gameSource, /function focusOverlayControls/);
  assert.match(gameSource, /function handleOverlayEscape/);
  assert.match(gameSource, /canvas\.focus/);
});

test('Stage 19 supports standard gamepad movement, aiming, firing and contextual buttons', () => {
  const gamepad = gameSource.slice(gameSource.indexOf('function readGamepadButton('), gameSource.indexOf('function bindInput('));
  const move = gameSource.slice(gameSource.indexOf('function getMoveVector('), gameSource.indexOf('function nearestEnemy('));
  const aim = gameSource.slice(gameSource.indexOf('function shoot('), gameSource.indexOf('function launchPyreVolley('));
  const player = gameSource.slice(gameSource.indexOf('function updatePlayer('), gameSource.indexOf('function createPlanetContract('));
  assert.match(gamepad, /navigator\.getGamepads/);
  assert.match(gamepad, /state\.moveX = axis\(0\)/);
  assert.match(gamepad, /state\.aimX = axis\(2\)/);
  assert.match(gamepad, /state\.fire = Boolean\(pad\.buttons\?\.\[7\]/);
  assert.match(gamepad, /pressedNow\(0\).*activateDash/);
  assert.match(gamepad, /pressedNow\(1\).*activatePulse/);
  assert.match(gamepad, /pressedNow\(2\).*activateArenaInteraction/);
  assert.match(gamepad, /pressedNow\(9\).*pauseRun/);
  assert.match(move, /input\.gamepad\.moveX/);
  assert.match(move, /input\.gamepad\.moveY/);
  assert.match(aim, /input\.gamepad\.aimActive/);
  assert.match(player, /input\.keys\.has\('KeyF'\)/);
  assert.match(player, /input\.gamepad\.fire/);
});

test('Stage 19 makes touch actions keyboard activatable and mouse/pen input focusable', () => {
  const touch = gameSource.slice(gameSource.indexOf('function bindTouchControls('), gameSource.indexOf('function readGamepadButton('));
  const pointer = gameSource.slice(gameSource.indexOf('function bindInput('), gameSource.indexOf('function init('));
  assert.match(touch, /touchDash.*addEventListener\('click'/);
  assert.match(touch, /touchPulse.*addEventListener\('click'/);
  assert.match(touch, /touchInteract.*addEventListener\('click'/);
  assert.match(touch, /fire\.addEventListener\('click'/);
  assert.match(pointer, /canvas\.focus\(\)/);
  assert.match(pointer, /pointercancel/);
  assert.match(pointer, /motionPreference\?\.addEventListener/);
  assert.match(indexSource, /aria-keyshortcuts="Space"/);
  assert.match(indexSource, /aria-keyshortcuts="Q"/);
  assert.match(indexSource, /aria-keyshortcuts="E"/);
  assert.match(indexSource, /aria-keyshortcuts="F"/);
});

test('Stage 19 exposes reduced-motion controls, accessible labels and minimum button targets', () => {
  const settings = gameSource.slice(gameSource.indexOf('function showSettings('), gameSource.indexOf('function formatScore('));
  assert.match(settings, /REDUCED MOTION/);
  assert.match(settings, /aria-pressed=/);
  assert.match(gameSource, /function applyMotionSettings/);
  assert.match(gameSource, /!settings\.reduceMotion/);
  assert.match(indexSource, /button\{font:inherit;color:inherit;cursor:pointer;min-height:44px\}/);
  assert.match(indexSource, /body\.reduce-motion/);
  assert.match(indexSource, /@media\(forced-colors:active\)/);
  assert.match(indexSource, /id="gameControlHelp"/);
  assert.match(indexSource, /aria-describedby="gameControlHelp"/);
  assert.match(indexSource, /tabindex="0" role="img"/);
  assert.match(indexSource, /aria-hidden="false"/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


// Stage 20 — planet-exclusive enemy overhaul.
test('Stage 20 includes twenty-four planet-exclusive enemies, six per world, without shared roster identities', () => {
  const added = Rules.planetaryEnemyTypes();
  assert.equal(added.length, 24);
  const expected = {
    'nova-prime': ['riftReaver','prismSentry','echoStalker','foldMarauder','voidHarrier','riftArchivist'],
    pyraxis: ['slagBurrower','emberBomber','obsidianReaver','ventCaller','ashMason','pyroclastCourier'],
    glaciera: ['frostHowler','crystalMason','mirrorStag','snowSeer','avalancheManta','hailScribe'],
    'verdant-9': ['vinePouncer','pollenHexer','seedMortar','mycelialOracle','thornTitan','mycelialBloom']
  };
  for (const [planetId, types] of Object.entries(expected)) {
    assert.equal(types.length, 6);
    for (const type of types) {
      assert.ok(added.includes(type), type);
      assert.ok(Rules.planetEnemyTypes(planetId, 25).includes(type), `${type} is not in ${planetId}`);
      assert.ok(Rules.planetaryEnemyProfile(type), `${type} missing mechanic profile`);
      const stats = Rules.enemyStats(type, 18, 'normal', 1.25);
      assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0, type);
      const codex = Rules.planetEnemyCatalog().find(world => world.id === planetId).enemies.find(entry => entry.id === type);
      assert.ok(codex && codex.name && codex.description && codex.counterplay.length >= 24, type);
      assert.match(gameSource, new RegExp(`enemy\\.type === ['"]${type}['"]`));
      assert.match(gameSource, new RegExp(`case ['"]${type}['"]`));
    }
  }
  const profile = Rules.planetaryEnemyProfile('riftReaver');
  profile.mechanic = 'tampered';
  assert.equal(Rules.planetaryEnemyProfile('riftReaver').mechanic, 'portal-flank');
  assert.equal(Rules.planetaryEnemyProfile('unknownEnemy'), null);
});

test('Stage 20 keeps all twenty-four exclusive attack identities distinct and Thorn Titan is a true four-lane root fortress', () => {
  const types = Rules.planetaryEnemyTypes();
  const profiles = types.map(type => Rules.planetaryEnemyProfile(type));
  assert.equal(types.length, 24);
  assert.equal(new Set(profiles.map(profile => profile.mechanic)).size, 24);
  for (const profile of profiles) {
    assert.ok(profile && profile.planetId && profile.mechanic);
  }
  assert.match(gameSource, /const directions = \[0, Math\.PI \/ 2, Math\.PI, Math\.PI \* 1\.5\];/);
  assert.match(gameSource, /case 'thornTitan':[\s\S]*?polygon\(ctx, 0, 0, r \* 0\.82, 8, Math\.PI \/ 8\);[\s\S]*?for \(let root = 0; root < 4; root\+\+\)/);
});

test('Stage 20 makes every exclusive enemy reachable before its planet campaign ends', () => {
  const campaignStageLimits = {
    'nova-prime': 25,
    pyraxis: 18,
    glaciera: 15,
    'verdant-9': 20
  };
  const exclusiveTypes = {
    'nova-prime': ['riftReaver','prismSentry','echoStalker','foldMarauder','voidHarrier','riftArchivist'],
    pyraxis: ['slagBurrower','emberBomber','obsidianReaver','ventCaller','ashMason','pyroclastCourier'],
    glaciera: ['frostHowler','crystalMason','mirrorStag','snowSeer','avalancheManta','hailScribe'],
    'verdant-9': ['vinePouncer','pollenHexer','seedMortar','mycelialOracle','thornTitan','mycelialBloom']
  };
  for (const [planetId, types] of Object.entries(exclusiveTypes)) {
    const finalStage = campaignStageLimits[planetId];
    const fullRoster = Rules.planetEnemyTypes(planetId, 25);
    const campaignRoster = Rules.planetEnemyTypes(planetId, finalStage);
    for (const type of fullRoster) {
      assert.ok(campaignRoster.includes(type), `${type} is unreachable in the ${planetId} campaign`);
    }
    for (const type of types) {
      assert.ok(
        Rules.planetEnemyTypes(planetId, finalStage).includes(type),
        `${type} must unlock within ${planetId}'s ${finalStage}-stage campaign`
      );
      assert.equal(Rules.planetaryEnemyProfile(type).planetId, planetId);
    }
  }
  assert.equal(Rules.bossEncounterForStage(14, 15), null);
  assert.equal(Rules.planetEnemyTypes('glaciera', 13).includes('avalancheManta'), false);
  assert.equal(Rules.planetEnemyTypes('glaciera', 14).includes('avalancheManta'), true);
});

test('Stage 20 planetary enemy attacks use bounded projectiles and hazards with readable telegraphs', () => {
  assert.match(gameSource, /const PLANETARY_ENEMY_ACTIVE_CAPS/);
  assert.match(gameSource, /function firePlanetaryEnemyShot/);
  assert.match(gameSource, /function addPlanetaryRing/);
  assert.match(gameSource, /function addPlanetaryField/);
  assert.match(gameSource, /function addPlanetaryMine/);
  assert.match(gameSource, /function addPlanetaryHazard/);
  assert.match(gameSource, /function updatePlanetaryEnemy/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
  assert.match(gameSource, /function drawPlanetaryEnemyBody/);
  assert.match(gameSource, /function drawPlanetaryEnemyTelegraph/);
  assert.match(gameSource, /bullet\.shape === 'planetRing'/);
  assert.match(gameSource, /bullet\.shape === 'planetField'/);
  assert.match(gameSource, /bullet\.shape === 'planetMine'/);
  assert.match(gameSource, /hazard\.kind === 'ice'/);
  assert.match(gameSource, /enemy\.planetaryBurrowed/);
  assert.match(gameSource, /mycelialSpeedTimer/);
});


test('Stage 20 avoids per-frame helper allocations and preserves true range-based movement', () => {
  const movement = gameSource.slice(gameSource.indexOf('function movePlanetaryEnemy('), gameSource.indexOf('function updatePlanetaryEnemy('));
  const ai = gameSource.slice(gameSource.indexOf('function updatePlanetaryEnemy('), gameSource.indexOf('function updateEnemies('));
  const telegraph = gameSource.slice(gameSource.indexOf('function drawPlanetaryEnemyTelegraph('), gameSource.indexOf('function drawEnemy(enemy)'));
  assert.match(movement, /distanceToPilot > desired \+ 35/);
  assert.match(movement, /distanceToPilot < desired - 45/);
  assert.doesNotMatch(movement, /\bdistance\b/);
  assert.doesNotMatch(ai, /const (?:predict|warn|finish|damage|moveToward)\s*=/);
  assert.doesNotMatch(ai, /Rules\.planetaryEnemyProfile\(/);
  assert.match(gameSource, /PLANETARY_ENEMY_RUNTIME_PROFILES/);
  assert.match(gameSource, /function drawPlanetaryEnemyLineTelegraph/);
  assert.match(gameSource, /function drawPlanetaryEnemyCircleTelegraph/);
  assert.doesNotMatch(telegraph, /const (?:line|circle)\s*=/);
  assert.match(gameSource, /planetaryTrailTimer = 0\.08/);
});

test('Stage 20 planetary fields and proximity mines use swept pilot movement checks', () => {
  assert.match(gameSource, /Rules\.segmentCircleHit\(pilot\.previousX, pilot\.previousY, pilot\.x, pilot\.y, bullet\.x, bullet\.y, bullet\.fieldRadius \+ pilot\.radius\)/);
  assert.match(gameSource, /const crossedMineTrigger = Rules\.segmentCircleHit\(pilot\.previousX, pilot\.previousY, pilot\.x, pilot\.y, bullet\.x, bullet\.y, bullet\.triggerRadius \+ pilot\.radius\)/);
  assert.match(gameSource, /MYCELIAL PULSE \/\/ BREAK SUPPORT LINK/);
});


// Stage 22 — 3.2.0 Planetary Species Expansion.
test('3.2.0 adds four new species with unique mechanics, native roles and campaign-safe unlocks', () => {
  const additions = {
    'nova-prime': { type: 'riftArchivist', unlock: 20, role: 'control' },
    pyraxis: { type: 'pyroclastCourier', unlock: 15, role: 'striker' },
    glaciera: { type: 'hailScribe', unlock: 13, role: 'artillery' },
    'verdant-9': { type: 'mycelialBloom', unlock: 17, role: 'control' }
  };
  const types = Rules.planetaryEnemyTypes();
  const profiles = types.map(type => Rules.planetaryEnemyProfile(type));
  assert.equal(types.length, 24);
  assert.equal(new Set(profiles.map(profile => profile.mechanic)).size, 24);
  for (const [planetId, item] of Object.entries(additions)) {
    const profile = Rules.planetaryEnemyProfile(item.type);
    assert.equal(profile.planetId, planetId);
    assert.ok(Rules.planetEnemyTypes(planetId, item.unlock).includes(item.type));
    assert.equal(Rules.planetEnemyTypes(planetId, item.unlock - 1).includes(item.type), false);
    const codex = Rules.planetEnemyCatalog().find(world => world.id === planetId).enemies.find(enemy => enemy.id === item.type);
    assert.ok(codex && codex.name && codex.description && codex.counterplay.length >= 30);
    const stats = Rules.enemyStats(item.type, item.unlock, 'normal', 1.25);
    assert.ok(stats.hp > 0 && stats.speed > 0 && stats.damage > 0 && stats.radius > 0);
    const plan = Rules.planetEncounterPlan(planetId, item.unlock, 0, [item.type]);
    assert.equal(plan.role, item.role);
    assert.deepEqual(plan.types, [item.type]);
  }
});

test('3.2.0 gives the four new species distinct runtime attacks, readable telegraphs and silhouettes', () => {
  const update = gameSource.slice(gameSource.indexOf('function updatePlanetaryEnemy('), gameSource.indexOf('function updateEnemies('));
  const body = gameSource.slice(gameSource.indexOf('function drawPlanetaryEnemyBody('), gameSource.indexOf('function drawPlanetaryEnemyLineTelegraph('));
  const telegraph = gameSource.slice(gameSource.indexOf('function drawPlanetaryEnemyTelegraph('), gameSource.indexOf('function drawEnemy(enemy)'));
  for (const type of ['riftArchivist', 'pyroclastCourier', 'hailScribe', 'mycelialBloom']) {
    assert.ok(update.includes("enemy.type === '" + type + "'"), type + ' needs a dedicated attack loop');
    assert.ok(body.includes("case '" + type + "'"), type + ' needs a dedicated body silhouette');
    assert.ok(telegraph.includes("enemy.type === '" + type + "'"), type + ' needs a dedicated warning');
  }
  assert.match(update, /if \(path\.length > 10\)/);
  assert.match(update, /enemy\.planetaryState = 'zigzag-first'/);
  assert.match(update, /enemy\.planetaryState = 'zigzag-second'/);
  assert.match(update, /firePlanetaryEnemyShot\([\s\S]*Math\.PI \/ 2/);
  assert.match(telegraph, /ARCHIVED ROUTE \/\/ BREAK THE TRACE/);
  assert.match(telegraph, /for \(const angle of \[0, Math\.PI \/ 2, Math\.PI, Math\.PI \* 1\.5\]\)/);
  assert.match(telegraph, /for \(const offset of \[-126, -42, 42, 126\]\)/);
});

test('3.2.0 bounds new rift hazards and expanding mycelium fields within existing projectile and hazard budgets', () => {
  assert.match(gameSource, /kind === 'rift' \? 0\.22 : 0\.34/);
  assert.match(gameSource, /hazard\.kind === 'rift'/);
  assert.match(gameSource, /hazard\.hitCooldownMax \|\| 0\.86/);
  assert.match(gameSource, /fieldGrowthRate: Math\.max\(0, growthRate\)/);
  assert.match(gameSource, /fieldRadius = Math\.min\(bullet\.fieldMaxRadius \|\| bullet\.fieldRadius/);
  assert.match(gameSource, /bullet\.fieldEffect === 'mycelium'/);
  assert.match(gameSource, /pilot\.slowTimer = Math\.max\(pilot\.slowTimer \|\| 0, 0\.42\)/);
  assert.match(gameSource, /addPlanetaryField\([\s\S]*'mycelium', 30, 182/);
  assert.match(gameSource, /const MAX_ENEMIES = 30/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
});

// Stage 21 — complete planetary identity and late-campaign director coverage.
test('Stage 21 keeps every full planetary roster species-exclusive', () => {
  const planets = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const seen = new Map();
  for (const planetId of planets) {
    const roster = Rules.planetEnemyTypes(planetId, 25);
    assert.ok(roster.length >= 10, planetId + ' should have a varied roster');
    for (const type of roster) {
      assert.equal(seen.has(type), false, type + ' must belong to exactly one planet');
      seen.set(type, planetId);
    }
  }
  assert.equal(seen.size, new Set(seen.keys()).size);
});

test('Stage 21 gives each world a full-campaign encounter cycle made only of native roles', () => {
  const campaigns = {
    'nova-prime': { stages: 25, roles: ['pressure','artillery','tank','striker','control','support','skirmish'] },
    pyraxis: { stages: 18, roles: ['pressure','artillery','skirmish','control','striker','tank','support'] },
    glaciera: { stages: 15, roles: ['tank','skirmish','artillery','support','control','striker'] },
    'verdant-9': { stages: 20, roles: ['striker','swarm','artillery','control','support','tank'] }
  };
  for (const [planetId, config] of Object.entries(campaigns)) {
    const unlocked = Rules.planetEnemyTypes(planetId, config.stages).filter(type => type !== 'sporeling' && type !== 'splitter');
    const observed = new Set();
    const observedTypes = new Set();
    for (let spawnIndex = 0; spawnIndex < 32; spawnIndex++) {
      const plan = Rules.planetEncounterPlan(planetId, config.stages, spawnIndex, unlocked);
      assert.ok(plan && plan.types.length > 0, planetId + ' should always have an encounter choice');
      assert.equal(plan.usedFallback, false, planetId + ' must not fall back to a mixed roster');
      assert.ok(config.roles.includes(plan.role), planetId + ' selected an unthemed role: ' + plan.role);
      assert.ok(plan.types.every(type => unlocked.includes(type)), planetId + ' selected a locked species');
      observed.add(plan.role);
      for (const type of plan.types) observedTypes.add(type);
    }
    assert.deepEqual([...observed].sort(), [...config.roles].sort(), planetId + ' should use every native combat role');
    assert.deepEqual([...observedTypes].sort(), [...unlocked].sort(), planetId + ' should offer every native species through its full-campaign role cycle');
  }
  const novaRoster = Rules.planetEnemyTypes('nova-prime', 25);
  assert.deepEqual(Rules.planetarySpecialSpawnTypes('nova-prime', novaRoster, 25, 4), ['splitter']);
});

test('Stage 21 preserves enemy, projectile and hazard budgets for low-power hardware', () => {
  assert.match(gameSource, /const MAX_ACTIVE_ENEMIES = 24;/);
  assert.match(gameSource, /const MAX_ENEMIES = 30;/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
  const caps = gameSource.match(/const PLANETARY_ENEMY_ACTIVE_CAPS = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
  assert.ok(caps, 'planet-exclusive enemy caps must remain explicit');
  const capEntries = [...caps[1].matchAll(/([A-Za-z][A-Za-z0-9]*): (\d+)/g)];
  assert.equal(capEntries.length, 24, 'all twenty-four planetary enemies need an active cap');
  assert.ok(capEntries.every(([, , value]) => Number(value) >= 1 && Number(value) <= 2));
});



test('3.3.1 links active root walls and Mycelial Bloom fields into a bounded Verdant Network corridor', () => {
  const roots = [{ kind: 'root', x1: 0, y1: 50, x2: 200, y2: 50, radius: 8, life: 1 }];
  const blooms = [{ shape: 'planetField', fieldEffect: 'mycelium', x: 100, y: 50, fieldRadius: 42, life: 1 }];
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, roots, blooms), true);
  assert.equal(Rules.verdantNetworkActiveAt(100, 92, roots, blooms), false);
  assert.equal(Rules.verdantNetworkActiveAt(12, 50, roots, blooms), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [{ ...roots[0], y1: 180, y2: 180 }], blooms), false);
});

test('3.3.1 Verdant Networks ignore expired, unrelated and malformed root or field records', () => {
  const root = { kind: 'root', x1: 0, y1: 50, x2: 200, y2: 50, radius: 8, life: 1 };
  const bloom = { shape: 'planetField', fieldEffect: 'mycelium', x: 100, y: 50, fieldRadius: 42, life: 1 };
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [{ ...root, life: 0 }], [bloom]), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [root], [{ ...bloom, life: 0 }]), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [root], [{ ...bloom, fieldEffect: 'pollen' }]), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [root], [{ ...bloom, shape: 'planetMine' }]), false);
  assert.equal(Rules.verdantNetworkActiveAt(NaN, 54, [root], [bloom]), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, null, [bloom]), false);
  assert.equal(Rules.verdantNetworkActiveAt(100, 54, [root], [bloom], -1), false);
});

test('3.3.1 applies the Verdant Network speed window only to Sporelings and visualizes the link buff', () => {
  assert.match(gameSource, /function isVerdantNetworkActiveAt\(x, y, margin = 24\)/);
  assert.match(gameSource, /Rules\.verdantNetworkActiveAt\(x, y, game\.enemyHazards, game\.enemyBullets, margin\)/);
  assert.match(gameSource, /enemy\.verdantNetworkScanTimer = 0\.24/);
  assert.match(gameSource, /enemy\.verdantNetworkTimer = 0\.42/);
  assert.match(gameSource, /\(\(enemy\.verdantNetworkTimer \|\| 0\) > 0 \? 1\.1 : 1\)/);
  assert.match(gameSource, /if \(game\.planetId === 'verdant-9' && enemy\.type === 'sporeling'\)/);
  assert.match(gameSource, /\(enemy\.verdantNetworkTimer \|\| 0\) > 0/);
  assert.match(gameSource, /ctx\.arc\(0, 0, enemy\.radius \* 1\.72 \* pulse/);
  const verdantEntries = Rules.planetEnemyCatalog().find(planet => planet.id === 'verdant-9').enemies;
  const verdantById = Object.fromEntries(verdantEntries.map(enemy => [enemy.id, enemy]));
  assert.match(verdantById.vinePouncer.description, /Mycelial Network/);
  assert.match(verdantById.vinePouncer.counterplay, /Mycelial Bloom/);
  assert.match(gameSource, /const MAX_ACTIVE_ENEMIES = 24;/);
  assert.match(gameSource, /const MAX_ENEMIES = 30/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
});


test('3.3.2 Verdant Colossus deploys a destructible Mycelial Network anchor and capped Sporeling support', () => {
  assert.deepEqual(Rules.verdantNetworkAnchorHit(48, 14), { hp: 34, damage: 14, destroyed: false });
  assert.deepEqual(Rules.verdantNetworkAnchorHit(8, 14), { hp: 0, damage: 8, destroyed: true });
  assert.deepEqual(Rules.verdantNetworkAnchorHit(0, 14), { hp: 0, damage: 0, destroyed: false });
  assert.deepEqual(Rules.verdantNetworkAnchorHit(48, -9), { hp: 48, damage: 0, destroyed: false });
  assert.deepEqual(Rules.verdantNetworkAnchorHit(NaN, 14), { hp: 0, damage: 0, destroyed: false });

  assert.match(gameSource, /attackCycle % 3 === 0/);
  assert.match(gameSource, /boss\.phase >= 2 && attackCycle % 3 === 0/);
  assert.match(gameSource, /type: 'verdantNetwork', state: 'tell', timer: 1\.16/);
  assert.match(gameSource, /function fireBossVerdantNetwork\(boss, attack\)/);
  assert.match(gameSource, /networkAnchorHp: 48/);
  assert.match(gameSource, /networkAnchorMaxHp: 48/);
  assert.match(gameSource, /spawnSporeling\(boss\);\s*spawnSporeling\(boss\)/);
  assert.match(gameSource, /function severBossVerdantNetwork\(networkId\)/);
  assert.match(gameSource, /hazard\.bossNetworkId === networkId/);
  assert.match(gameSource, /field\.bossNetworkId === networkId/);
  assert.match(gameSource, /function damageBossVerdantNetworkAnchor\(anchor, amount\)/);
  assert.match(gameSource, /damageBossVerdantNetworkAnchor\(anchor, bullet\.damage\)/);
  assert.match(gameSource, /activeBrood >= 4/);
  assert.match(gameSource, /MYCELIAL NETWORK SEVERED/);
  assert.match(gameSource, /SHOOT NODE OR Q PULSE/);
  assert.match(gameSource, /SHOOT \/ Q PULSE/);
  assert.match(gameSource, /const MAX_ACTIVE_ENEMIES = 24;/);
  assert.match(gameSource, /const MAX_ENEMIES = 30/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);

  const verdantMajor = Rules.bossCodexIntel('verdant-9').find(entry => entry.encounter === 'major');
  assert.match(verdantMajor.description, /Destroy the glowing seed anchor/);
  assert.match(verdantMajor.attacks.verdantNetwork.counterplay, /collapses the linked root and bloom/);
  assert.match(verdantMajor.attacks.verdantNetwork.counterplay, /fully charged Relic Pulse within 170 units/);
  assert.equal(verdantMajor.phaseCounterplay.length, 3);
});

test('3.3.3 Relic Pulse can sever a Verdant boss network anchor only inside its live Pulse radius', () => {
  const reaches = Rules.verdantNetworkPulseReachesAnchor;
  assert.equal(typeof reaches, 'function');
  assert.equal(reaches(100, 100, 284, 100, 170, 14), true);
  assert.equal(reaches(100, 100, 284.01, 100, 170, 14), false);
  assert.equal(reaches(100, 100, 285, 100, 170, 14), false);
  assert.equal(reaches(100, 100, 100, 285, 170, 14), false);
  assert.equal(reaches(100, 100, 285, 100, 171, 14), true);
  assert.equal(reaches(NaN, 100, 100, 100, 170, 14), false);
  assert.equal(reaches(100, 100, Infinity, 100, 170, 14), false);
  assert.equal(reaches(100, 100, 100, 100, -1, 14), false);
  assert.equal(reaches(100, 100, 100, 100, 170, -1), false);
});

test('3.3.3 wires charged Pulse counterplay through the existing sever and anchor-destruction path', () => {
  const pulse = gameSource.slice(gameSource.indexOf('function activatePulse('), gameSource.indexOf('function getMoveVector('));
  const sever = gameSource.slice(gameSource.indexOf('function severBossVerdantNetworksWithPulse('), gameSource.indexOf('function fireBossVerdantNetwork('));
  assert.match(pulse, /p\.pulse < p\.pulseMax/);
  assert.match(pulse, /const radius = 170/);
  assert.match(pulse, /severBossVerdantNetworksWithPulse\(p\.x, p\.y, radius\)/);
  assert.match(sever, /game\.planetId !== 'verdant-9'/);
  assert.match(sever, /Rules\.verdantNetworkPulseReachesAnchor\(/);
  assert.match(sever, /damageBossVerdantNetworkAnchor\(anchor, anchor\.networkAnchorHp\)/);
  assert.match(gameSource, /function severBossVerdantNetwork\(networkId\)/);
  assert.match(gameSource, /hazard\.bossNetworkId === networkId/);
  assert.match(gameSource, /field\.bossNetworkId === networkId/);
  assert.match(gameSource, /MYCELIAL NETWORK SEVERED/);
  assert.match(gameSource, /SHOOT NODE OR Q PULSE/);
  assert.match(gameSource, /SHOOT \/ Q PULSE/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(gameSource, /const MAX_ACTIVE_ENEMIES = 24;/);
  assert.match(gameSource, /const MAX_ENEMIES = 30/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
});

test('3.3.4 Verdant Thorn Canopy creates three bounded root curtains with alternating safe gaps', () => {
  const rows = Rules.verdantCanopyPattern(960, 640, 480, 320, 1);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows.map(row => row.index), [1, 2, 3]);
  assert.ok(rows[0].y < rows[1].y && rows[1].y < rows[2].y);
  assert.ok(rows[0].gapX < rows[1].gapX);
  assert.equal(rows[0].gapX, rows[2].gapX);
  for (const row of rows) {
    assert.ok(row.y >= 28 && row.y <= 612);
    assert.ok(row.gapWidth >= 132 && row.gapWidth <= 156);
    assert.ok(row.gapX - row.gapWidth / 2 >= 28);
    assert.ok(row.gapX + row.gapWidth / 2 <= 932);
  }
});

test('3.3.4 Thorn Canopy reverses its gap route and clamps extreme pilot predictions', () => {
  const forward = Rules.verdantCanopyPattern(960, 640, 480, 320, 1);
  const reverse = Rules.verdantCanopyPattern(960, 640, 480, 320, -1);
  assert.ok(forward[0].gapX < forward[1].gapX);
  assert.ok(reverse[0].gapX > reverse[1].gapX);
  assert.equal(reverse[0].gapX, reverse[2].gapX);

  const edge = Rules.verdantCanopyPattern(960, 640, -10000, 10000, 1);
  assert.equal(edge.length, 3);
  assert.ok(edge.every(row => row.gapX >= 94 && row.gapX <= 866));
  assert.ok(edge.every(row => row.y >= 28 && row.y <= 612));
  assert.deepEqual(Rules.verdantCanopyPattern(200, 640, 100, 300), []);
  assert.deepEqual(Rules.verdantCanopyPattern(960, 220, 100, 120), []);
  assert.deepEqual(Rules.verdantCanopyPattern(NaN, 640, 100, 120), []);
});

test('3.3.5 Verdant canopy reads smoothed horizontal drift while keeping neutral fallback deterministic', () => {
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1), 1);
  assert.equal(Rules.verdantCanopyOrientation(-0.82, 1), -1);
  assert.equal(Rules.verdantCanopyOrientation(0.12, -1), -1);
  assert.equal(Rules.verdantCanopyOrientation(-0.12, 1), 1);
  assert.equal(Rules.verdantCanopyOrientation(NaN, -1), -1);
  assert.equal(Rules.verdantCanopyOrientation(0.9, 0), 1);

  assert.match(gameSource, /p\.verdantMotionBias = clamp\(/);
  assert.match(gameSource, /p\.vx \/ Math\.max\(1, p\.speed\)/);
  const choice = gameSource.slice(
    gameSource.indexOf("else if (boss.planetId === 'verdant-9')"),
    gameSource.indexOf("else if (boss.planetId) { const profile")
  );
  assert.match(choice, /Rules\.verdantCanopyOrientation\(\s*p\.verdantMotionBias/);
  assert.match(choice, /rows: Rules\.verdantCanopyPattern\(W, H, predicted\.x, predicted\.y, orientation\)/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
});

test('3.3.4 gates Thorn Canopy to Verdant Colossus phase III and documents its counterplay', () => {
  const choice = gameSource.slice(
    gameSource.indexOf("else if (boss.planetId === 'verdant-9')"),
    gameSource.indexOf("else if (boss.planetId) { const profile")
  );
  const canopy = gameSource.slice(
    gameSource.indexOf('function fireBossVerdantCanopy('),
    gameSource.indexOf('function spawnSporeling(')
  );
  const draw = gameSource.slice(
    gameSource.indexOf("if (attack?.type === 'verdantCanopy'"),
    gameSource.indexOf("if (attack?.type === 'verdantNetwork'")
  );
  assert.match(choice, /boss\.phase >= 3 && attackCycle % 4 === 0/);
  assert.match(choice, /Rules\.verdantCanopyPattern\(W, H, predicted\.x, predicted\.y/);
  assert.match(choice, /boss\.phase >= 2 && attackCycle % 3 === 0/);
  assert.match(canopy, /boss\.planetId !== 'verdant-9'/);
  assert.match(canopy, /addPlanetaryHazard\(x1, y, x2, y, hazardSource, 'root', 2\.65, 10\)/);
  assert.match(canopy, /hazard\.rootDuration = 0\.42/);
  assert.match(draw, /THORN CANOPY \/\/ THREAD THE STAGGERED GAPS/);

  const verdantBoss = Rules.bossCodexIntel('verdant-9').find(entry => entry.encounter === 'major');
  assert.match(verdantBoss.signature, /THORN CANOPY/);
  assert.match(verdantBoss.phaseCounterplay[2], /three visible gaps/);
  const readout = Rules.bossAttackReadout('verdant-9', 'major', 'verdant', 'verdantCanopy', 3);
  assert.equal(readout.attackName, 'THORN CANOPY');
  assert.match(readout.counterplay, /RHYTHM COUNTER/);

  assert.match(gameSource, /const MAX_ACTIVE_ENEMIES = 24;/);
  assert.match(gameSource, /const MAX_ENEMIES = 30/);
  assert.match(gameSource, /game\.enemyBullets\.length >= 150/);
  assert.match(gameSource, /game\.enemyHazards\.length >= 110/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /ASCENSION UPDATE 3\.3\.11/);
});


test('3.3.6 Verdant evasion rhythm counts deliberate reversals and ignores the first direction', () => {
  assert.equal(Rules.verdantEvasionRhythmScore(0, 0, 1, 0.1), 0);
  const firstReversal = Rules.verdantEvasionRhythmScore(0, 1, -1, 0.1);
  assert.ok(Math.abs(firstReversal - 1) < 1e-9);
  const secondReversal = Rules.verdantEvasionRhythmScore(firstReversal, -1, 1, 0.1);
  assert.ok(secondReversal > 1.9 && secondReversal < 2);
  assert.equal(Rules.verdantEvasionRhythmScore(2.9, -1, 1, 0.1), 3);
});

test('3.3.6 Verdant evasion rhythm decays while stationary and recovers from invalid state', () => {
  assert.ok(Math.abs(Rules.verdantEvasionRhythmScore(2, 1, 1, 2) - 1.24) < 1e-9);
  assert.equal(Rules.verdantEvasionRhythmScore(1, -1, 0, 5), 0);
  assert.equal(Rules.verdantEvasionRhythmScore(NaN, 0, -1, 0.1), 0);
  assert.equal(Rules.verdantEvasionRhythmScore(-2, 1, 1, NaN), 0);
});

test('3.3.6 Thorn Canopy flips the first gap only after repeated evasive reversals', () => {
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1, 0), 1);
  assert.equal(Rules.verdantCanopyOrientation(-0.82, 1, 1), -1);
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1, 1.25), -1);
  assert.equal(Rules.verdantCanopyOrientation(-0.82, 1, 1.25), 1);
  assert.equal(Rules.verdantCanopyOrientation(0.12, -1, 1.25), 1);
  assert.equal(Rules.verdantCanopyOrientation(NaN, -1, 1.25), 1);
  assert.equal(Rules.verdantCanopyOrientation(0.9, 0, 0), 1);
});

test('3.3.6 Verdant Colossus locks and visibly labels its evasion-rhythm counter', () => {
  assert.ok(gameSource.includes("p.verdantDodgeRhythm = Rules.verdantEvasionRhythmScore("));
  assert.ok(gameSource.includes("Math.abs(motionTarget) >= 0.36"));
  const choice = gameSource.slice(
    gameSource.indexOf("else if (boss.planetId === 'verdant-9')"),
    gameSource.indexOf("else if (boss.planetId) { const profile")
  );
  assert.ok(choice.includes("p.verdantDodgeRhythm"));
  assert.ok(choice.includes("readsEvasionRhythm"));
  assert.ok(choice.includes("timer: 1.12"));
  const draw = gameSource.slice(
    gameSource.indexOf("if (attack?.type === 'verdantCanopy'"),
    gameSource.indexOf("if (attack?.type === 'verdantNetwork'")
  );
  assert.ok(draw.includes("attack.readsEvasionRhythm"));
  assert.ok(draw.includes("THORN CANOPY // RHYTHM COUNTER"));
  const verdantBoss = Rules.bossCodexIntel('verdant-9').find(entry => entry.encounter === 'major');
  assert.match(verdantBoss.phaseCounterplay[2], /reversals/);
  assert.ok(Rules.bossAttackReadout('verdant-9', 'major', 'verdant', 'verdantCanopy', 3).counterplay.includes("RHYTHM COUNTER"));
  assert.ok(gameSource.includes("ASCENSION UPDATE 3.3.11"));
  assert.ok(indexSource.includes("ASCENSION UPDATE 3.3.11"));
  assert.ok(indexSource.includes("nova-elite-resonance-20270102a"));
  assert.ok(gameSource.includes("const MAX_ACTIVE_ENEMIES = 24;"));
  assert.ok(gameSource.includes("const MAX_ENEMIES = 30"));
  assert.ok(gameSource.includes("game.enemyBullets.length >= 150"));
  assert.ok(gameSource.includes("game.enemyHazards.length >= 110"));
});


test('3.3.7 Verdant dash timing classifies normalized warning phases safely', () => {
  assert.equal(Rules.verdantDashTimingBand(1.12, 1.12), 0);
  assert.equal(Rules.verdantDashTimingBand(0.74, 1.12), 1);
  assert.equal(Rules.verdantDashTimingBand(0.30, 1.12), 2);
  assert.equal(Rules.verdantDashTimingBand(-0.1, 1.12), -1);
  assert.equal(Rules.verdantDashTimingBand(0.2, 0), -1);
  assert.equal(Rules.verdantDashTimingBand(NaN, 1.12), -1);
});

test('3.3.7 Verdant dash timing learns repeated warning-phase choices and decays', () => {
  assert.equal(Rules.verdantDashTimingScore(0, -1, 1, 0), 0);
  assert.equal(Rules.verdantDashTimingScore(0, 1, 1, 0), 1);
  assert.ok(Math.abs(Rules.verdantDashTimingScore(1, 1, -1, 5) - 0.825) < 1e-9);
  assert.equal(Rules.verdantDashTimingScore(2.9, 2, 2, 0), 3);
  assert.equal(Rules.verdantDashTimingScore(NaN, 4, 4, NaN), 0);
});

test('3.3.7 Thorn Canopy counters repeated dash timing only after the threshold', () => {
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1, 0, 0), 1);
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1, 0, 1.24), 1);
  assert.equal(Rules.verdantCanopyOrientation(0.82, -1, 0, 1.25), -1);
  assert.equal(Rules.verdantCanopyOrientation(-0.82, 1, 0, 1.25), 1);
});

test('3.3.7 Verdant Colossus records dash timing only during visible warnings', () => {
  const dash = gameSource.slice(
    gameSource.indexOf("function activateDash()"),
    gameSource.indexOf("function activatePulse()")
  );
  const choice = gameSource.slice(
    gameSource.indexOf("else if (boss.planetId === 'verdant-9')"),
    gameSource.indexOf("else if (boss.planetId) { const profile")
  );
  const draw = gameSource.slice(
    gameSource.indexOf("if (attack?.type === 'verdantCanopy'"),
    gameSource.indexOf("if (attack?.type === 'verdantNetwork'")
  );
  assert.match(dash, /verdantAttack\?\.state === 'tell'/);
  assert.match(dash, /Rules\.verdantDashTimingBand/);
  assert.match(choice, /p\.verdantDashTimingScore/);
  assert.match(choice, /readsDashTiming/);
  assert.match(choice, /warningDuration: 1\.12/);
  assert.match(draw, /THORN CANOPY \/\/ DASH TIMING COUNTER/);
  assert.match(draw, /THORN CANOPY \/\/ DOUBLE ADAPTIVE COUNTER/);
  assert.match(gameSource, /ASCENSION UPDATE 3\.3\.11/);
  assert.match(indexSource, /nova-elite-resonance-20270102a/);
});

test('3.3.8 Broodmother brood readout counts live Sporelings without filtered-array allocation', () => {
  const drawStart = gameSource.indexOf('function drawEnemy(enemy)');
  const labelIndex = gameSource.indexOf('BROOD ${count}/4', drawStart);
  const broodStart = gameSource.lastIndexOf("if (enemy.type === 'bloomBroodmother')", labelIndex);
  const thornStart = gameSource.indexOf("if (enemy.type === 'thornback'", labelIndex);
  assert.ok(drawStart >= 0 && labelIndex > drawStart && broodStart > drawStart && thornStart > labelIndex);
  const broodReadout = gameSource.slice(broodStart, thornStart);
  assert.match(broodReadout, /let count = 0/);
  assert.match(broodReadout, /for \(const candidate of game\.enemies\)/);
  assert.match(broodReadout, /!candidate\.dead && candidate\.type === 'sporeling'/);
  assert.doesNotMatch(broodReadout, /\.filter\s*\(/);
  assert.match(broodReadout, /BROOD \$\{count\}\/4/);
});

test('3.3.9 Basalt Bulwark profile is created once and shared by damage, AI and rendering', () => {
  assert.match(gameSource, /const BASALT_BULWARK_PROFILE = Object\.freeze\(Rules\.basaltBulwarkProfile\(\)\);/);
  assert.equal((gameSource.match(/Rules\.basaltBulwarkProfile\(\)/g) || []).length, 1);
  assert.match(gameSource, /const guardProfile = BASALT_BULWARK_PROFILE;/);
  assert.match(gameSource, /const profile = BASALT_BULWARK_PROFILE; enemy\.guardActive/);
  assert.match(gameSource, /enemy\.guardAngle - BASALT_BULWARK_PROFILE\.arcHalfWidth/);
  assert.match(gameSource, /enemy\.guardAngle \+ BASALT_BULWARK_PROFILE\.arcHalfWidth/);
});

test('3.3.10 applies all shared and planetary spawn caps in one candidate filter pass', () => {
  const sharedCaps = gameSource.match(/const STANDARD_ENEMY_ACTIVE_CAPS = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
  const combinedCaps = /const ENEMY_SPAWN_ACTIVE_CAPS = Object\.freeze\(\{\s*\.\.\.PLANETARY_ENEMY_ACTIVE_CAPS,\s*\.\.\.STANDARD_ENEMY_ACTIVE_CAPS\s*\}\);/;
  const planetaryCaps = gameSource.match(/const PLANETARY_ENEMY_ACTIVE_CAPS = Object\.freeze\(\{([\s\S]*?)\n  \}\);/);
  assert.ok(sharedCaps, 'shared archetype caps must remain explicit');
  assert.ok(planetaryCaps, 'planet-exclusive caps must remain explicit');
  assert.match(gameSource, combinedCaps);
  const sharedEntries = [...sharedCaps[1].matchAll(/([A-Za-z][A-Za-z0-9]*): (\d+)/g)];
  const planetaryEntries = [...planetaryCaps[1].matchAll(/([A-Za-z][A-Za-z0-9]*): (\d+)/g)];
  assert.equal(sharedEntries.length, 16);
  assert.equal(planetaryEntries.length, 24);
  const planetaryKeys = new Set(planetaryEntries.map(([, type]) => type));
  assert.ok(sharedEntries.every(([, type]) => !planetaryKeys.has(type)), 'cap tables must not shadow one another');
  assert.deepEqual(Object.fromEntries(sharedEntries.map(([, type, cap]) => [type, Number(cap)])), {
    embercoil: 2, phaseWraith: 3, shardcaster: 2, magmaMortar: 1,
    fissureSower: 2, thornback: 2, sporeWeaver: 2, relay: 1,
    riftConductor: 2, nullAnchor: 1, ashwing: 2, basaltBulwark: 1,
    cryoSapper: 1, auroraLancer: 1, rootweaver: 2, bloomBroodmother: 1
  });
  const spawn = gameSource.slice(gameSource.indexOf('function spawnEnemy()'), gameSource.indexOf('function spawnHerald()'));
  assert.equal((spawn.match(/types = types\.filter\(/g) || []).length, 1);
  assert.doesNotMatch(spawn, /types\.includes\(/);
  assert.match(spawn, /const cap = ENEMY_SPAWN_ACTIVE_CAPS\[type\]/);
  assert.match(spawn, /return !cap \|\| \(activeTypes\[type\] \|\| 0\) < cap/);
});
