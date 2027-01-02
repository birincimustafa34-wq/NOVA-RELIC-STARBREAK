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
    relay:     { hp: 94, speed: 46, radius: 18, damage: 10, score: 215, xp: 40, color: 'relay' },
    mini:      { hp: 18, speed: 155, radius: 8, damage: 6, score: 35, xp: 6, color: 'lime' },
    sniper:    { hp: 58, speed: 44, radius: 14, damage: 16, score: 140, xp: 28, color: 'gold' },
    flanker:   { hp: 62, speed: 96, radius: 14, damage: 13, score: 150, xp: 30, color: 'magenta' },
    ricochet:  { hp: 48, speed: 128, radius: 12, damage: 11, score: 145, xp: 26, color: 'orange' },
    cindermaw: { hp: 82, speed: 104, radius: 18, damage: 17, score: 170, xp: 34, color: 'ember' },
    embercoil: { hp: 66, speed: 148, radius: 13, damage: 13, score: 185, xp: 36, color: 'ember' },
    magmaMortar: { hp: 96, speed: 38, radius: 19, damage: 15, score: 225, xp: 43, color: 'magma' },
    fissureSower: { hp: 88, speed: 62, radius: 17, damage: 12, score: 235, xp: 45, color: 'magma' },
    thornback: { hp: 106, speed: 48, radius: 20, damage: 16, score: 220, xp: 42, color: 'verdant' },
    sporeWeaver: { hp: 76, speed: 70, radius: 15, damage: 12, score: 235, xp: 44, color: 'spore' },
    aegisWarden: { hp: 126, speed: 43, radius: 22, damage: 18, score: 210, xp: 39, color: 'glacier', shieldHp: 82, shieldRegen: 22 },
    phaseWraith: { hp: 72, speed: 112, radius: 14, damage: 16, score: 205, xp: 38, color: 'phase' },
    shardcaster: { hp: 76, speed: 68, radius: 15, damage: 14, score: 215, xp: 41, color: 'glacierShard' },
    riftConductor: { hp: 82, speed: 62, radius: 16, damage: 12, score: 225, xp: 43, color: 'conduit' },
    nullAnchor: { hp: 104, speed: 36, radius: 20, damage: 8, score: 245, xp: 48, color: 'null' },
    ashwing: { hp: 74, speed: 116, radius: 14, damage: 15, score: 225, xp: 44, color: 'ashwing' },
    basaltBulwark: { hp: 148, speed: 30, radius: 23, damage: 19, score: 245, xp: 49, color: 'basalt' },
    cryoSapper: { hp: 88, speed: 58, radius: 16, damage: 12, score: 230, xp: 45, color: 'cryoMine' },
    auroraLancer: { hp: 92, speed: 82, radius: 16, damage: 17, score: 250, xp: 50, color: 'aurora' },
    rootweaver: { hp: 96, speed: 52, radius: 18, damage: 11, score: 240, xp: 47, color: 'root' },
    bloomBroodmother: { hp: 132, speed: 36, radius: 22, damage: 10, score: 275, xp: 55, color: 'brood' },
    riftReaver: { hp: 88, speed: 112, radius: 15, damage: 14, score: 220, xp: 43, color: 'riftReaver' },
    prismSentry: { hp: 104, speed: 36, radius: 16, damage: 13, score: 245, xp: 48, color: 'prismSentry' },
    echoStalker: { hp: 72, speed: 102, radius: 14, damage: 12, score: 230, xp: 45, color: 'echoStalker' },
    foldMarauder: { hp: 94, speed: 88, radius: 16, damage: 18, score: 250, xp: 49, color: 'foldMarauder' },
    voidHarrier: { hp: 84, speed: 72, radius: 16, damage: 13, score: 255, xp: 50, color: 'voidHarrier' },
    slagBurrower: { hp: 112, speed: 72, radius: 18, damage: 17, score: 235, xp: 45, color: 'slagBurrower' },
    emberBomber: { hp: 78, speed: 50, radius: 16, damage: 12, score: 240, xp: 47, color: 'emberBomber' },
    obsidianReaver: { hp: 120, speed: 64, radius: 20, damage: 22, score: 255, xp: 50, color: 'obsidianReaver' },
    ventCaller: { hp: 96, speed: 42, radius: 18, damage: 14, score: 265, xp: 53, color: 'ventCaller' },
    ashMason: { hp: 108, speed: 52, radius: 19, damage: 13, score: 260, xp: 52, color: 'ashMason' },
    frostHowler: { hp: 98, speed: 58, radius: 18, damage: 14, score: 245, xp: 49, color: 'frostHowler' },
    crystalMason: { hp: 110, speed: 44, radius: 20, damage: 15, score: 255, xp: 51, color: 'crystalMason' },
    mirrorStag: { hp: 86, speed: 92, radius: 16, damage: 16, score: 250, xp: 50, color: 'mirrorStag' },
    snowSeer: { hp: 80, speed: 48, radius: 17, damage: 12, score: 265, xp: 54, color: 'snowSeer' },
    avalancheManta: { hp: 118, speed: 88, radius: 18, damage: 16, score: 280, xp: 56, color: 'avalancheManta' },
    vinePouncer: { hp: 82, speed: 98, radius: 16, damage: 16, score: 235, xp: 46, color: 'vinePouncer' },
    pollenHexer: { hp: 88, speed: 54, radius: 17, damage: 12, score: 250, xp: 50, color: 'pollenHexer' },
    seedMortar: { hp: 104, speed: 40, radius: 19, damage: 14, score: 255, xp: 52, color: 'seedMortar' },
    mycelialOracle: { hp: 112, speed: 46, radius: 20, damage: 9, score: 270, xp: 55, color: 'mycelialOracle' },
    thornTitan: { hp: 148, speed: 32, radius: 23, damage: 18, score: 285, xp: 58, color: 'thornTitan' },
    sporeling: { hp: 24, speed: 136, radius: 9, damage: 7, score: 30, xp: 7, color: 'sporeling' },
    riftArchivist: { hp: 92, speed: 46, radius: 17, damage: 12, score: 265, xp: 52, color: 'riftArchivist' },
    pyroclastCourier: { hp: 104, speed: 98, radius: 18, damage: 17, score: 275, xp: 54, color: 'pyroclastCourier' },
    hailScribe: { hp: 90, speed: 48, radius: 17, damage: 13, score: 270, xp: 54, color: 'hailScribe' },
    mycelialBloom: { hp: 116, speed: 34, radius: 20, damage: 12, score: 285, xp: 58, color: 'mycelialBloom' }
  };

  const UPGRADES = {
    overclock: { fireRate: 0.88, label: 'Overclock' },
    prism: { pierce: 1, label: 'Prism Core' },
    drones: { drones: 2, label: 'Seeker Drones' },
    phase: { dashCooldown: 0.82, label: 'Phase Weave' },
    hull: { maxHp: 20, heal: 20, label: 'Hull Plating' },
    magnet: { magnet: 1.05, magnetStrength: 0.08, maxStacks: 5, label: 'Magnet Field' },
    critical: { label: 'Critical Sequence', maxStacks: 4 },
    longshot: { range: 0.12, maxStacks: 5, label: 'Longshot Coils' },
    pyre: { label: 'Prismatic Pyre', maxStacks: 3 },
    chain: { chain: 1, label: 'Chain Arc' },
    pulse: { pulseCharge: 20, label: 'Pulse Capacitor' },
    fireDamage: { label: 'Thermal Infusion', maxStacks: 5 },
    aegis: { shieldMax: 25, shieldRestore: 25, shieldRegen: 1.5, label: 'Aegis Matrix' },
    phaseEcho: { dashDamage: 44, label: 'Phase Echo' },
    aegisOrbit: { guardOrbs: 1, label: 'Aegis Orbit' }
  };

  function normalizeVector(x, y) {
    const length = Math.hypot(x, y);
    if (!length) return { x: 0, y: 0 };
    return { x: x / length, y: y / length };
  }

  function arenaBounds(width, height, radius = 0) {
    if (![width, height, radius].every(Number.isFinite) || width <= 0 || height <= 0 || radius < 0) {
      throw new RangeError('Arena dimensions and radius must be finite and non-negative');
    }
    const inset = Math.min(radius, Math.min(width, height) / 2);
    return { minX: inset, maxX: width - inset, minY: inset, maxY: height - inset };
  }

  function rayDistanceToBounds(x, y, directionX, directionY, width, height, radius, maxDistance) {
    const values = [x, y, directionX, directionY, width, height, radius, maxDistance];
    if (!values.every(Number.isFinite) || width <= 0 || height <= 0 || radius < 0 || maxDistance < 0) return 0;
    const direction = normalizeVector(directionX, directionY);
    if (!direction.x && !direction.y) return 0;
    let distance = maxDistance;
    if (direction.x > 1e-9) distance = Math.min(distance, (width - radius - x) / direction.x);
    else if (direction.x < -1e-9) distance = Math.min(distance, (radius - x) / direction.x);
    if (direction.y > 1e-9) distance = Math.min(distance, (height - radius - y) / direction.y);
    else if (direction.y < -1e-9) distance = Math.min(distance, (radius - y) / direction.y);
    return Math.max(0, distance);
  }

  function fullScreenBeamRange(width, height, minimum = 1280, margin = 64) {
    if (![width, height, minimum, margin].every(Number.isFinite) || width <= 0 || height <= 0 || minimum < 0 || margin < 0) return 0;
    return Math.max(minimum, Math.hypot(width, height) + margin);
  }

  function crossDirections() {
    return [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
  }

  function renderPixelRatio(width, height, deviceDpr = 1, maxDpr = 1.75, maxPixels = 8294400) {
    if (![width, height, deviceDpr, maxDpr, maxPixels].every(Number.isFinite) ||
        width <= 0 || height <= 0 || deviceDpr <= 0 || maxDpr <= 0 || maxPixels <= 0) return 1;
    const pixelBudgetDpr = Math.sqrt(maxPixels / (width * height));
    return Math.min(deviceDpr, maxDpr, pixelBudgetDpr);
  }

  function activeEnemyRoster(enemies) {
    const byType = Object.create(null);
    let elite = 0;
    let hero = 0;
    if (!Array.isArray(enemies)) return { byType, elite, hero };
    for (const enemy of enemies) {
      if (!enemy || enemy.dead) continue;
      if (typeof enemy.type === 'string' && enemy.type) {
        byType[enemy.type] = (byType[enemy.type] || 0) + 1;
      }
      if (enemy.elite) elite++;
      if (enemy.hero) hero++;
    }
    return { byType, elite, hero };
  }

  function compactArenaProjectiles(items, width, height, margin) {
    let write = 0;
    for (let read = 0; read < items.length; read++) {
      const projectile = items[read];
      if (projectile.life > 0 &&
          projectile.x > -margin && projectile.x < width + margin &&
          projectile.y > -margin && projectile.y < height + margin) {
        items[write++] = projectile;
      }
    }
    items.length = write;
    return items;
  }

  function xpThreshold(level) {
    return 80 + Math.max(0, level - 1) * 35;
  }

  function campaignProgression(stage, difficultyScale = 1) {
    const resolvedStage = Number.isFinite(stage) ? Math.min(25, Math.max(1, Math.floor(stage))) : 1;
    const difficulty = Number.isFinite(difficultyScale) ? Math.max(1, Math.min(1.8, difficultyScale)) : 1;
    return {
      hp: Number(((1 + (resolvedStage - 1) * 0.035) * difficulty).toFixed(3)),
      damage: Number(((1 + (resolvedStage - 1) * 0.02) * (1 + (difficulty - 1) * 0.55)).toFixed(3)),
      speed: Number(((1 + Math.floor(resolvedStage / 5) * 0.015) * (1 + (difficulty - 1) * 0.18)).toFixed(3)),
      xp: Number(((1 + (resolvedStage - 1) * 0.012) * (1 + (difficulty - 1) * 0.12)).toFixed(3))
    };
  }

  function bossEncounterForStage(stage, campaignLength = 25) {
    if (!Number.isInteger(stage) || !Number.isInteger(campaignLength) || campaignLength < 1 || stage < 1 || stage > campaignLength || campaignLength > 25) return null;
    if (stage === campaignLength) return 'major';
    if (stage % 5 === 3) return 'midboss';
    if (stage % 5 === 0) return 'major';
    return null;
  }

  function bossEncounterCount() {
    return 10;
  }

  const MISSION_ROTATION_OFFSETS = { 'nova-prime': 0, pyraxis: 1, glaciera: 2, 'verdant-9': 1 };

  function stageMissionProfile(stage, planetId = 'nova-prime', campaignLength = 25) {
    if (!Number.isInteger(stage) || !Number.isInteger(campaignLength) || campaignLength < 1 ||
        campaignLength > 25 || stage < 1 || stage > campaignLength) return null;
    if (bossEncounterForStage(stage, campaignLength)) return null;
    const reward = Math.min(260, 140 + stage * 8);
    if (stage === 1) return { type: 'survival', title: 'SURVIVE THE RIFT', target: 0, reward };
    const offset = MISSION_ROTATION_OFFSETS[planetId];
    if (!Number.isInteger(offset)) return null;
    const type = ['elimination', 'salvage', 'defense'][(stage - 2 + offset) % 3];
    if (type === 'elimination') return { type, title: 'HOSTILE ELIMINATION', target: Math.min(14, 7 + Math.floor((stage - 2) / 4)), reward };
    if (type === 'salvage') return { type, title: 'DATA RECOVERY', target: Math.min(5, 3 + Math.floor((stage - 2) / 6)), reward };
    return { type, title: 'RELAY DEFENSE', targetSeconds: Math.min(18, 12 + Math.floor((stage - 2) / 5) * 2), beaconHp: 100, beaconRadius: 64, controlRadius: 190, beaconDamage: 3.5, damageInterval: 1.05, reward };
  }

  const PLANET_CONTRACTS = {
    'nova-prime': { id:'rift-resonators', title:'ALIGN RIFT RESONATORS', action:'SCAN', instruction:'Hold near each resonator until its signal locks.', mechanic:'scan', marker:'resonator', label:'RESONATOR', color:'#c5a5ff', duration:0.65 },
    pyraxis: { id:'magma-vents', title:'SEAL MAGMA VENTS', action:'PHASE DASH', instruction:'Phase-dash through each marked magma vent.', mechanic:'dash', marker:'vent', label:'MAGMA VENT', color:'#ff936b', duration:0 },
    glaciera: { id:'cryo-anchors', title:'SHATTER CRYO ANCHORS', action:'RELIC PULSE', instruction:'Detonate a charged relic pulse near each cryo anchor.', mechanic:'pulse', marker:'crystal', label:'CRYO ANCHOR', color:'#9ceaff', duration:0 },
    'verdant-9': { id:'spore-nests', title:'PURGE SPORE NESTS', action:'CHANNEL', instruction:'Stop inside each nest ring and hold position to cleanse it.', mechanic:'channel', marker:'nest', label:'SPORE NEST', color:'#a5e98e', duration:1.25 }
  };

  function planetContractProfile(stage, planetId = 'nova-prime', campaignLength = 25) {
    if (!Number.isInteger(stage) || !Number.isInteger(campaignLength) || campaignLength < 1 ||
        campaignLength > 25 || stage < 2 || stage > campaignLength || bossEncounterForStage(stage, campaignLength)) return null;
    const profile = PLANET_CONTRACTS[planetId];
    if (!profile) return null;
    return { ...profile, target: 3, radius: 48, reward: Math.min(120, 74 + stage * 2) };
  }

  const PLANET_ARENA_INTERACTIONS = {
    'nova-prime': {
      id: 'rift-conduit', name: 'RIFT CONDUIT', mechanic: 'surge',
      description: 'Discharge a wide rift pulse to break up nearby hostile groups.',
      color: '#c5a5ff', range: 66, radius: 178, cooldown: 22,
      effectLife: 0.72, damage: 52
    },
    pyraxis: {
      id: 'caldera-vent', name: 'CALDERA VENT', mechanic: 'ember',
      description: 'Ignite nearby hostiles with a short-lived thermal bloom.',
      color: '#ff936b', range: 66, radius: 176, cooldown: 24,
      effectLife: 0.82, burnDuration: 2.4, burnDamage: 3.6, burnTickInterval: 0.6
    },
    glaciera: {
      id: 'cryo-lattice', name: 'CRYO LATTICE', mechanic: 'slow',
      description: 'Disrupt nearby hostiles with a temporary cryogenic field.',
      color: '#9ceaff', range: 66, radius: 205, cooldown: 25,
      effectLife: 3.4, slowDuration: 3.4
    },
    'verdant-9': {
      id: 'spore-ward', name: 'SPORE WARD', mechanic: 'ward',
      description: 'Harden the pilot frame against incoming damage for a short window.',
      color: '#a5e98e', range: 66, radius: 76, cooldown: 26,
      effectLife: 4.1, damageMultiplier: 0.72
    }
  };

  function planetArenaInteractionProfile(stage, planetId = 'nova-prime', campaignLength = 25) {
    if (!Number.isInteger(stage) || !Number.isInteger(campaignLength) ||
        campaignLength < 1 || campaignLength > 25 || stage < 2 || stage > campaignLength ||
        bossEncounterForStage(stage, campaignLength)) return null;
    const profile = PLANET_ARENA_INTERACTIONS[planetId];
    if (!profile) return null;
    return { ...profile, stage };
  }

  function arenaInteractionCanActivate(profile, state = {}) {
    if (!profile || !state || typeof state !== 'object') return false;
    return state.phase === 'playing' &&
      state.waveMode === 'assault' &&
      state.inRange === true &&
      Number.isFinite(state.cooldownRemaining) && state.cooldownRemaining <= 0 &&
      Number.isFinite(state.effectLife) && state.effectLife <= 0;
  }

  function planetContractNodeStep(mechanic, input = {}, progress = 0, delta = 0, duration = 1) {
    const safeInput = input && typeof input === 'object' ? input : {};
    const safeProgress = Number.isFinite(progress) ? Math.max(0, progress) : 0;
    const safeDelta = Number.isFinite(delta) ? Math.max(0, delta) : 0;
    const safeDuration = Number.isFinite(duration) ? Math.max(0.1, Math.min(4, duration)) : 1;
    if (mechanic === 'dash') return { progress: 0, complete: safeInput.dashHit === true };
    if (mechanic === 'pulse') return { progress: 0, complete: safeInput.pulseHit === true };
    if (mechanic !== 'scan' && mechanic !== 'channel') return { progress: 0, complete: false };
    const engaged = safeInput.inRange === true && (mechanic !== 'channel' || safeInput.channeling === true);
    const next = engaged ? Math.min(safeDuration, safeProgress + safeDelta) : Math.max(0, safeProgress - safeDelta * (mechanic === 'channel' ? 1.25 : 1.5));
    const resolved = Number(next.toFixed(3));
    return { progress: resolved, complete: resolved >= safeDuration };
  }


  function stageDuration(stage) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return Math.max(26, Number((38 - (resolvedStage - 1) * 0.45).toFixed(2)));
  }

  function magnetPullStrength(stacks) {
    if (!Number.isFinite(stacks)) return 0;
    return Number((Math.min(5, Math.max(0, Math.floor(stacks))) * 0.08).toFixed(2));
  }

  function magnetPullSpeed(strength, baseSpeed = 300) {
    if (![strength, baseSpeed].every(Number.isFinite) || baseSpeed < 0) return 0;
    const boundedStrength = Math.min(0.4, Math.max(0, strength));
    return baseSpeed * boundedStrength;
  }

  function spawnInterval(stage, spawnRate = 1) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    const rate = Number.isFinite(spawnRate) ? Math.max(1, Math.min(1.4, spawnRate)) : 1;
    const baseInterval = Math.max(0.45, 1.1 - (resolvedStage - 1) * 0.026);
    return Math.max(0.34, Number((baseInterval / rate).toFixed(3)));
  }

  function shouldStunDash(roll, chance = 0.1) {
    return Number.isFinite(roll) && Number.isFinite(chance) && roll >= 0 && roll < Math.min(1, Math.max(0, chance));
  }

  function criticalShotDamage(baseDamage, shotNumber, stacks, roll = 0) {
    if (![baseDamage, shotNumber, stacks, roll].every(Number.isFinite) || baseDamage < 0) return 0;
    const rank = Math.min(4, Math.max(0, Math.floor(stacks)));
    if (rank === 0) return baseDamage;
    const chance = [0, 0.9, 0.95, 1, 1][rank];
    const heavyShot = shotNumber > 0 && Math.floor(shotNumber) % 3 === 0 && roll < chance;
    const everySecond = rank >= 4 && shotNumber > 0 && Math.floor(shotNumber) % 2 === 0;
    return Number((baseDamage * (heavyShot ? 1.5 : 1) * (everySecond ? 1.2 : 1)).toFixed(2));
  }

  const PYRE_MAX_STACKS = 8;

  function pyreRank(stacks) {
    return Math.min(PYRE_MAX_STACKS, Math.max(0, Math.floor(Number.isFinite(stacks) ? stacks : 0)));
  }

  function pyreMaxStacks() {
    return PYRE_MAX_STACKS;
  }

  function pyreCooldown(stacks) {
    const rank = pyreRank(stacks);
    if (rank <= 1) return 40;
    if (rank === 2) return 30;
    if (rank === 3) return 20;
    return 15;
  }

  function pyreDamageMultiplier(stacks) {
    const bonusRanks = Math.max(0, Math.min(4, pyreRank(stacks) - 4));
    return Number((1 + bonusRanks * 0.08).toFixed(2));
  }

  function pyreUpgradeDescription(stacks) {
    const rank = pyreRank(stacks);
    if (rank === 0) return 'First salvo after 40s. Next rank: 30s cooldown.';
    if (rank < 4) return `Current cooldown: ${pyreCooldown(rank)}s. Next rank: ${pyreCooldown(rank + 1)}s cooldown.`;
    const currentBonus = Math.round((pyreDamageMultiplier(rank) - 1) * 100);
    if (rank >= PYRE_MAX_STACKS) return `MAX RANK · 15s cooldown · +${currentBonus}% damage.`;
    const nextBonus = Math.round((pyreDamageMultiplier(rank + 1) - 1) * 100);
    return `Current cooldown: 15s · Current damage bonus: +${currentBonus}% damage · Next rank: +${nextBonus}% damage.`;
  }

  function pyreVolleyDirections() {
    return Array.from({ length: 6 }, (_, index) => ({
      x: Math.cos(index * Math.PI / 3),
      y: Math.sin(index * Math.PI / 3)
    }));
  }

  function canChooseUpgrade(phase, selectionLocked, key, options) {
    return phase === 'upgrade' &&
      selectionLocked !== true &&
      typeof key === 'string' &&
      key.length > 0 &&
      Array.isArray(options) &&
      options.some(option => option && option.key === key);
  }

  function isPyreTriggerPickup(type) {
    return type === 'repair' || type === 'overdrive' || type === 'shield';
  }

  function standardProjectileLife(longshotStacks = 0) {
    const stacks = Math.min(5, Math.max(0, Math.floor(Number.isFinite(longshotStacks) ? longshotStacks : 0)));
    return Number((2.45 * (1 + stacks * 0.12)).toFixed(3));
  }

  function pyreProjectileProfile() {
    return { life: 3.4, homingTurnRate: 2.6, trailInterval: 0.045 };
  }

  function enemyRankForSpawn(wave, spawnIndex, activeEliteCount = 0, activeHeroCount = 0) {
    if (![wave, spawnIndex, activeEliteCount, activeHeroCount].every(Number.isFinite)) return 'normal';
    if (wave >= 4 && spawnIndex >= 0 && Math.floor(spawnIndex) % 9 === 7 && activeHeroCount < 1) return 'hero';
    if (wave >= 2 && spawnIndex > 0 && Math.floor(spawnIndex) % 6 === 4 && activeEliteCount < 3) return 'elite';
    return 'normal';
  }

  const ELITE_TRAIT_WORLD_COLORS = {
    'nova-prime': '#8feeff',
    pyraxis: '#ffbd83',
    glaciera: '#a9eaff',
    'verdant-9': '#b8f0a1'
  };
  const ELITE_TRAIT_PHASE_EXCLUSIONS = new Set([
    'lancer', 'ashwing', 'phaseWraith', 'shardcaster', 'auroraLancer', 'ricochet', 'embercoil'
  ]);
  const ELITE_TRAIT_GUARD_EXCLUSIONS = new Set(['basaltBulwark', 'aegisWarden']);
  const ELITE_TRAIT_UNSUPPORTED_TYPES = new Set([
    'mini', 'sporeling', 'siphon', 'relay', 'riftConductor', 'nullAnchor'
  ]);
  const ELITE_TRAIT_PROFILES = {
    step: {
      id: 'phase-step',
      name: 'PHASE STEP',
      mechanic: 'step',
      warning: 0.58,
      duration: 0.22,
      cooldown: 5.1,
      stepSpeed: 380,
      counterplay: 'Read the paired chevrons and lead your aim through the marked lateral step.'
    },
    guard: {
      id: 'arc-guard',
      name: 'ARC GUARD',
      mechanic: 'guard',
      warning: 0.54,
      duration: 0.84,
      cooldown: 5.4,
      arcHalfAngle: Math.PI * 0.31,
      damageMultiplier: 0.42,
      counterplay: 'The bright frontal arc absorbs most fire; circle behind it or wait for the brace to fall.'
    }
  };

  const ELITE_TRAIT_PLANETARY_PROFILES = Object.freeze({
    'nova-prime': Object.freeze({
      id: 'rift-echo', name: 'RIFT ECHO', mechanic: 'rift-echo',
      warning: 0.78, duration: 0.2, cooldown: 6.2,
      projectileSpeed: 248, damageScale: 0.34,
      counterplay: 'Shift laterally after the lock; the echo shot replays the marked lane.'
    }),
    pyraxis: Object.freeze({
      id: 'cinder-wake', name: 'CINDER WAKE', mechanic: 'cinder-wake',
      warning: 0.82, duration: 0.2, cooldown: 6.5,
      damageScale: 0.24, laneHalfLength: 92, hazardDuration: 1.7, hazardRadius: 10,
      counterplay: 'Leave the glowing cross-lane before it hardens into a burning seam.'
    }),
    glaciera: Object.freeze({
      id: 'cryo-fan', name: 'CRYO FAN', mechanic: 'cryo-fan',
      warning: 0.78, duration: 0.2, cooldown: 6.3,
      projectileSpeed: 228, shotSpread: 0.24, damageScale: 0.28, chillDuration: 1.25,
      counterplay: 'Break outside the three marked shard lanes; a hit briefly chills movement.'
    }),
    'verdant-9': Object.freeze({
      id: 'spore-bloom', name: 'SPORE BLOOM', mechanic: 'spore-bloom',
      warning: 0.88, duration: 0.2, cooldown: 6.7,
      damageScale: 0.12, fieldRadius: 34, fieldLife: 3.4, fieldGrowthRate: 24, fieldMaxRadius: 112,
      counterplay: 'Exit the marked bloom before it expands; the mature pollen field slows and chills.'
    })
  });

  function eliteTraitProfile(planetId, type, spawnIndex = 0) {
    const color = ELITE_TRAIT_WORLD_COLORS[planetId];
    if (!color || !ENEMIES[type] || !Number.isInteger(spawnIndex) || spawnIndex < 0 ||
        ELITE_TRAIT_UNSUPPORTED_TYPES.has(type)) return null;
    const typeSignature = Array.from(type).reduce((sum, character) => sum + character.charCodeAt(0), 0);
    const planetOffset = { 'nova-prime': 0, pyraxis: 1, glaciera: 2, 'verdant-9': 3 }[planetId];
    const selector = typeSignature + spawnIndex + planetOffset;
    if (ELITE_TRAIT_PHASE_EXCLUSIONS.has(type)) {
      return { ...ELITE_TRAIT_PROFILES.guard, planetId, color };
    }
    if (ELITE_TRAIT_GUARD_EXCLUSIONS.has(type)) {
      return { ...ELITE_TRAIT_PROFILES.step, planetId, color };
    }
    if (selector % 3 === 0) {
      return { ...ELITE_TRAIT_PLANETARY_PROFILES[planetId], planetId, color };
    }
    const mechanic = selector % 2 === 0 ? 'step' : 'guard';
    return { ...ELITE_TRAIT_PROFILES[mechanic], planetId, color };
  }

  const PLANET_ENEMY_TABLES = {
    'nova-prime': [
      ['skitter',1],['hunter',1],['artillery',2],['sentinel',3],['lancer',3],['riftReaver',3],
      ['splitter',4],['prismSentry',5],['siphon',6],['sniper',7],['echoStalker',8],['relay',9],
      ['flanker',11],['riftConductor',12],['foldMarauder',13],['ricochet',16],['voidHarrier',18],['nullAnchor',19],['riftArchivist',20]
    ],
    pyraxis: [
      ['cindermaw',1],['slagBurrower',1],['magmaMortar',3],['embercoil',4],['emberBomber',4],
      ['fissureSower',7],['obsidianReaver',7],['ashwing',8],['ventCaller',10],['basaltBulwark',13],
      ['pyroclastCourier',15],['ashMason',16]
    ],
    glaciera: [
      ['aegisWarden',1],['frostHowler',1],['phaseWraith',3],['crystalMason',4],['shardcaster',5],
      ['mirrorStag',7],['cryoSapper',8],['auroraLancer',9],['snowSeer',9],['hailScribe',13],['avalancheManta',14]
    ],
    'verdant-9': [
      ['vinePouncer',1],['thornback',3],['pollenHexer',4],['sporeWeaver',7],['rootweaver',7],['seedMortar',8],
      ['mycelialOracle',9],['bloomBroodmother',11],['thornTitan',12],['sporeling',14],['mycelialBloom',17]
    ]
  };


  const HOSTILE_CATALOG = {
    skitter: { name: 'Rift Skitter', role: 'Pursuit unit', description: 'A fast close-range attacker that pressures the pilot with relentless movement.' },
    hunter: { name: 'Rift Hunter', role: 'Pursuit unit', description: 'A durable tracker that closes distance and maintains steady pressure.' },
    artillery: { name: 'Rift Artillery', role: 'Ranged unit', description: 'A slow firing platform that threatens the arena from a distance.' },
    sentinel: { name: 'Bastion Sentinel', role: 'Heavy unit', description: 'A heavily armoured hostile built to hold space and punish careless approaches.' },
    splitter: { name: 'Rift Splitter', role: 'Spawner unit', description: 'A resilient organism that breaks apart into smaller fragments when defeated.' },
    lancer: { name: 'Rift Lancer', role: 'Charge unit', description: 'A high-impact attacker that commits to a long, telegraphed dash.' },
    siphon: { name: 'Rift Siphon', role: 'Drain unit', description: 'A specialist that locks on with a draining beam and rewards a successful escape.' },
    sniper: { name: 'Rift Sniper', role: 'Precision unit', description: 'A long-range marksman that forces the pilot to keep moving.' },
    relay: { name: 'Rift Relay', role: 'Shield support', description: 'A slow tactical support unit that locks onto one nearby hostile and grants it a short-lived shield. Break the visible link or destroy the Relay before the transfer completes.' },
    flanker: { name: 'Rift Flanker', role: 'Flanking unit', description: 'A mobile attacker that approaches from changing angles.' },
    ricochet: { name: 'Ricochet', role: 'Bouncing unit', description: 'A swift hostile whose movement and attacks create unpredictable angles.' },
    cindermaw: { name: 'Cindermaw', role: 'Volatile pursuer', description: 'A volcanic hunter that leaves a dangerous blast when it falls.' },
    embercoil: { name: 'Embercoil', role: 'Hazard skirmisher', description: 'A fast magma-born skirmisher that sends ricocheting fire threats across the arena.' },
    magmaMortar: { name: 'Magma Mortar', role: 'Siege artillery', description: 'A durable volcanic gun platform that holds range and fires a slow, telegraphed molten shell.' },
    fissureSower: { name: 'Fissure Sower', role: 'Area denial', description: 'A mobile Pyraxis hostile that marks a future position before opening a short-lived magma fissure.' },
    thornback: { name: 'Thornback', role: 'Thorn artillery', description: 'A broad-backed Verdant-9 guardian that releases a radial ring of sharp seeds after a visible charge-up.' },
    sporeWeaver: { name: 'Spore Weaver', role: 'Rooting skirmisher', description: 'A mobile spore archer that fires a narrow seed fan; a direct hit briefly roots the pilot.' },
    aegisWarden: { name: 'Aegis Warden', role: 'Shielded heavy', description: 'A glacier guardian protected by a regenerating shield and a cryogenic pulse.' },
    phaseWraith: { name: 'Phase Wraith', role: 'Evasive seeker', description: 'A phase-shifting hunter that evades incoming fire, repositions, and launches a lightly guided cryo seeker.' },
    shardcaster: { name: 'Shardcaster', role: 'Cryo skirmisher', description: 'A mobile crystal artillery unit that sidesteps before releasing a readable three-icicle fan.' },
    riftConductor: { name: 'Rift Conductor', role: 'Radial lane artillery', description: 'A Nova Prime signal-form that orbits at range, then releases a rotating eight-ray pulse. The gaps between rays are the safe lanes.' },
    nullAnchor: { name: 'Null Anchor', role: 'Gravity field controller', description: 'A heavy anomaly engine that marks a point near the pilot and creates a short-lived gravity well. Leave the marked field before it tightens.' },
    ashwing: { name: 'Ashwing', role: 'Dive skirmisher', description: 'A fast Pyraxis predator that marks a flight path, dives through it, and leaves a burning trail behind.' },
    basaltBulwark: { name: 'Basalt Bulwark', role: 'Directional guard', description: 'A plated volcanic carrier that periodically braces behind a forward shield. Flank it while its guard is raised.' },
    cryoSapper: { name: 'Cryo Sapper', role: 'Proximity mine layer', description: 'A Glaciera trapper that leaves armed frost mines near predicted routes. The expanding warning ring gives time to move clear.' },
    auroraLancer: { name: 'Aurora Lancer', role: 'Cryo dash attacker', description: 'A high-mobility ice hunter that commits to a marked dash and releases a chilling shard fan at the end of its charge.' },
    rootweaver: { name: 'Rootweaver', role: 'Vine lane controller', description: 'A Verdant-9 plant-engine that grows a temporary root wall across the pilot’s route. Where the living wall crosses a Mycelial Bloom, it anchors a network lane that accelerates nearby Sporelings.' },
    bloomBroodmother: { name: 'Bloom Broodmother', role: 'Brood support', description: 'A slow biological carrier that periodically releases a bounded pair of fast Sporelings. Its brood accelerates through the linked lanes formed where living roots cross Mycelial Bloom fields.' },
    sporeling: { name: 'Sporeling', role: 'Brood minion', description: 'A small summoned Verdant organism with little armour. It briefly accelerates while moving through a Mycelial Network formed by an active root wall and bloom field.' },
    riftReaver: { name: 'Rift Reaver', role: 'Portal assassin', description: 'A Nova Prime hunter that marks a side aperture, vanishes from its current lane, then reappears beside the pilot. The origin flare and destination ring show where the strike can emerge.' },
    prismSentry: { name: 'Prism Sentry', role: 'Refractive artillery', description: 'A stationary signal turret that focuses a bright centre ray before splitting its shot into two angled refractions. Break line of sight during the tell, then move through the gaps.' },
    echoStalker: { name: 'Echo Stalker', role: 'Temporal marksman', description: 'A quick rift predator that records the pilot’s position and sends a delayed echo shot through that old lane, then corrects with a second shot at the new position.' },
    foldMarauder: { name: 'Fold Marauder', role: 'Gate skirmisher', description: 'A spatial raider that opens paired gates and folds through the arena to a marked exit. Its arrival releases a short crossfire from both gate mouths.' },
    voidHarrier: { name: 'Void Harrier', role: 'Gap-ring controller', description: 'A hovering anomaly that launches an expanding ring with one rotating safe gap. Read the moving aperture and pass through it rather than trying to outrun the wave.' },
    slagBurrower: { name: 'Slag Burrower', role: 'Subsurface ambusher', description: 'A Pyraxis tunneller that dives beneath the arena, tracks the pilot while untargetable, then erupts at a marked offset. Leave the orange emergence circle before it surfaces.' },
    emberBomber: { name: 'Ember Bomber', role: 'Cluster mine layer', description: 'A volcanic bomber that drops two timed cinder charges around the pilot’s predicted route. Their fuses are visible; leave both blast circles before ignition.' },
    obsidianReaver: { name: 'Obsidian Reaver', role: 'Cleave duelist', description: 'A close-range blade beast that winds up a broad frontal cleave. Step behind its shoulder or create distance before the arc releases.' },
    ventCaller: { name: 'Vent Caller', role: 'Sequential eruption controller', description: 'A Pyraxis seer marks three offset vents that erupt in sequence rather than together. Keep moving across the safe intervals between each burst.' },
    ashMason: { name: 'Ash Mason', role: 'Thermal wall builder', description: 'A siege architect that raises a temporary burning wall across the pilot’s projected route. The line is harmless during its warning phase; cross before it hardens or wait for it to cool.' },
    frostHowler: { name: 'Frost Howler', role: 'Expanding cryo-wave', description: 'A Glaciera beast that releases a full-radius freezing wave. The expanding edge can be dashed through, but standing still lets it catch the frame.' },
    crystalMason: { name: 'Crystal Mason', role: 'Ice barricade builder', description: 'A crystal engineer that joins three ice segments into a short-lived triangular barricade. The lines chill on contact and break the safest route around the hostile.' },
    mirrorStag: { name: 'Mirror Stag', role: 'Refraction duelist', description: 'A fast glacier hunter that stores incoming pressure, then side-slips and releases a mirrored pair of shards along its old and new angles.' },
    snowSeer: { name: 'Snow Seer', role: 'Frostfield controller', description: 'A long-range oracle that seeds a drifting cold field at the pilot’s predicted position. The cloud slows and chills on contact but fades quickly.' },
    avalancheManta: { name: 'Avalanche Manta', role: 'Glide-line attacker', description: 'A broad ice glider sweeps across a long diagonal lane, leaving a narrow freezing wake and a final crescent of shards. Move perpendicular to its marked route.' },
    vinePouncer: { name: 'Vine Pouncer', role: 'Root-jump ambusher', description: 'A Verdant hunter crouches, leaps to the pilot’s predicted position, then roots two crossing lanes beneath its landing point. Its living roots can link with a Mycelial Bloom to form a Mycelial Network that accelerates Sporelings.' },
    pollenHexer: { name: 'Pollen Hexer', role: 'Spore-cloud controller', description: 'A mobile hexer releases a lingering pollen bloom around a marked point. The cloud applies repeated disorientation chill, so break away rather than fighting inside it.' },
    seedMortar: { name: 'Seed Mortar', role: 'Pod artillery', description: 'A rooted seed launcher plants three pods around the pilot. Each pod arms slowly and bursts into a short thorn spray when approached.' },
    mycelialOracle: { name: 'Mycelial Oracle', role: 'Regenerative support', description: 'A support organism pulses through its mycelial network, repairing nearby hostiles and briefly accelerating their movement. Focus it before a damaged pack can recover.' },
    thornTitan: { name: 'Thorn Titan', role: 'Crosswall guardian', description: 'A massive Verdant guardian grows four thorn walls that converge on the pilot’s predicted position, leaving deliberate gaps between the roots. Read the cross and escape through a quadrant.' },
    mini: { name: 'Splitter Fragment', role: 'Swarm fragment', description: 'A small, fast fragment released when a Rift Splitter is destroyed.' },
    riftArchivist: { name: 'Rift Archivist', role: 'Route-control anomaly', description: 'A Nova Prime anomaly records the pilot’s recent route, then replays the trace as short-lived rift seams. Keep changing direction while it records; once the path is marked, leave the violet seams before they collapse.' },
    pyroclastCourier: { name: 'Pyroclast Courier', role: 'Zigzag assault predator', description: 'A Pyraxis runner commits to two consecutive magma dashes at offset angles, leaving a brief burning trail behind each leg. Break its first line, then dash across the second instead of retreating along the same route.' },
    hailScribe: { name: 'Hail Scribe', role: 'Lane-denial artillery', description: 'A Glaciera crystal marks four falling hail lanes before sending a staggered curtain of ice bolts through the arena. Read the gaps early and shift laterally before the next lane arrives.' },
    mycelialBloom: { name: 'Mycelial Bloom', role: 'Expanding field controller', description: 'A Verdant-9 colony seeds a small bloom that expands into a wide slowing field. When it intersects a living root wall, the overlap becomes a Mycelial Network that accelerates nearby Sporelings.' }
  };

  const HOSTILE_TACTICS = Object.freeze({
    skitter: { element: 'KINETIC', threat: 1, counterplay: 'Keep moving laterally and use a short burst when it commits to a straight approach.' },
    hunter: { element: 'KINETIC', threat: 1, counterplay: 'Preserve distance; turn sharply around its approach rather than retreating in a straight line.' },
    artillery: { element: 'KINETIC', threat: 2, counterplay: 'Strafe while its shot is travelling, then close the gap during its firing recovery.' },
    sentinel: { element: 'KINETIC', threat: 2, counterplay: 'Avoid its frontal pressure and circle around it before committing heavy damage.' },
    splitter: { element: 'RIFT', threat: 2, counterplay: 'Make room before the final hit, then clear the fragments instead of letting them surround you.' },
    lancer: { element: 'KINETIC', threat: 2, counterplay: 'Leave the marked charge lane before impact; attack during its recovery.' },
    siphon: { element: 'RIFT', threat: 2, counterplay: 'Dash out of the locked tether and punish the exposed recovery window.' },
    sniper: { element: 'KINETIC', threat: 2, counterplay: 'Keep changing direction during its aim tell; do not stand still to trade shots.' },
    relay: { element: 'RIFT', threat: 3, counterplay: 'Break its visible shield link or destroy the Relay before the transfer completes.' },
    flanker: { element: 'KINETIC', threat: 2, counterplay: 'Avoid corners and pivot toward it when it changes approach angle.' },
    ricochet: { element: 'KINETIC', threat: 2, counterplay: 'Track its bounce direction and move across its path rather than following behind it.' },
    cindermaw: { element: 'THERMAL', threat: 2, counterplay: 'Create space before the finishing hit and leave the blast radius when it falls.' },
    embercoil: { element: 'THERMAL', threat: 2, counterplay: 'Watch the returning fire line and move through the gaps between its ricochets.' },
    magmaMortar: { element: 'THERMAL', threat: 3, counterplay: 'Exit the marked impact circle early, then attack while the mortar resets.' },
    fissureSower: { element: 'THERMAL', threat: 2, counterplay: 'Move away from the marked ground before the fissure opens; do not cross the hot trail.' },
    thornback: { element: 'BIO', threat: 2, counterplay: 'Move outside the charged seed ring and close in after the volley passes.' },
    sporeWeaver: { element: 'BIO', threat: 2, counterplay: 'Sidestep the narrow seed fan and keep moving to avoid the rooting shots.' },
    aegisWarden: { element: 'CRYO', threat: 3, counterplay: 'Keep pressure on its shield between pulses and avoid staying inside its cryogenic range.' },
    phaseWraith: { element: 'RIFT', threat: 2, counterplay: 'Save a burst for its visible recovery after phasing and keep moving against the seeker.' },
    shardcaster: { element: 'CRYO', threat: 2, counterplay: 'Sidestep the three-icicle fan instead of retreating along its centre line.' },
    riftConductor: { element: 'RIFT', threat: 2, counterplay: 'Read the eight-ray lattice and move through the wide gaps before the pulse fires.' },
    nullAnchor: { element: 'GRAVITY', threat: 3, counterplay: 'Leave the outer warning ring before activation and never remain inside the central core.' },
    ashwing: { element: 'THERMAL', threat: 2, counterplay: 'Clear its marked dive line, then avoid the short burning trail it leaves behind.' },
    basaltBulwark: { element: 'THERMAL', threat: 3, counterplay: 'Do not waste shots on its guarded front; circle behind it or wait for the guard to drop.' },
    cryoSapper: { element: 'CRYO', threat: 2, counterplay: 'Leave the mine warning circle and avoid the armed frost field until it expires.' },
    auroraLancer: { element: 'CRYO', threat: 2, counterplay: 'Evade its marked dash line, then move away from the shard fan at the end of the charge.' },
    rootweaver: { element: 'BIO', threat: 3, counterplay: 'Respect the projected root wall. When it crosses a Mycelial Bloom, leave the linked lane or destroy its brood support before Sporelings gain speed.' },
    bloomBroodmother: { element: 'BIO', threat: 3, counterplay: 'Prioritize the Broodmother before its minions fill the arena. Sporelings move faster only inside linked root-and-bloom lanes, so break away from those overlaps.' },
    sporeling: { element: 'BIO', threat: 1, counterplay: 'Its speed boost is local and temporary: lure it away from the visible root-and-bloom overlap, then remove it while it is fragile.' },
    riftReaver: { element: 'RIFT', threat: 3, counterplay: 'Move out of the marked exit ring; punish the reappearance recovery before it can open another gate.' },
    prismSentry: { element: 'RIFT', threat: 2, counterplay: 'Break its firing lane during the focus tell, then cross between the refracted bolts.' },
    echoStalker: { element: 'RIFT', threat: 2, counterplay: 'The first shot targets the recorded lane; change direction before the delayed correction shot.' },
    foldMarauder: { element: 'RIFT', threat: 3, counterplay: 'Track both gate markers. Leave the exit flare and do not stand in line with either gate when the crossfire opens.' },
    voidHarrier: { element: 'GRAVITY', threat: 3, counterplay: 'Follow the rotating gap in the expanding ring and cross the wave through its open sector.' },
    slagBurrower: { element: 'THERMAL', threat: 3, counterplay: 'The surface ripple follows its route; move away from the marked emergence point before it erupts.' },
    emberBomber: { element: 'THERMAL', threat: 2, counterplay: 'Watch both fuse rings and leave their blast radius before either cinder charge arms.' },
    obsidianReaver: { element: 'THERMAL', threat: 3, counterplay: 'Do not retreat straight through the cleave arc; dash behind the Reaver or break its short range.' },
    ventCaller: { element: 'THERMAL', threat: 3, counterplay: 'The three vents erupt one after another. Move between the warning circles instead of crossing the next marked vent.' },
    ashMason: { element: 'THERMAL', threat: 2, counterplay: 'Cross the projected wall before it hardens or wait for its short burn window to expire.' },
    frostHowler: { element: 'CRYO', threat: 2, counterplay: 'Time a dash through the expanding wave edge; do not let it catch you while stationary.' },
    crystalMason: { element: 'CRYO', threat: 2, counterplay: 'Break away from the triangle before it closes and cross only after its glowing segments fade.' },
    mirrorStag: { element: 'CRYO', threat: 2, counterplay: 'Its mirror shards pass along two different angles. Move laterally after the first flash rather than following the first shot.' },
    snowSeer: { element: 'CRYO', threat: 2, counterplay: 'Leave the drifting frost bloom; repeated contact stacks chill and reduces escape speed.' },
    avalancheManta: { element: 'CRYO', threat: 3, counterplay: 'Evade perpendicular to the marked glide lane, then clear the thin freezing wake and final shard crescent.' },
    vinePouncer: { element: 'BIO', threat: 2, counterplay: 'Leave the projected landing bloom and both root lines. If either intersects a Mycelial Bloom, break away from the linked lane before Sporelings gain speed.' },
    pollenHexer: { element: 'BIO', threat: 2, counterplay: 'Do not duel inside the pollen bloom; break its radius to stop repeated chill applications.' },
    seedMortar: { element: 'BIO', threat: 2, counterplay: 'Destroy or leave the three armed pods before their thorn bursts trigger.' },
    mycelialOracle: { element: 'BIO', threat: 3, counterplay: 'Prioritize the Oracle before its pulse repairs and accelerates nearby hostiles.' },
    thornTitan: { element: 'BIO', threat: 3, counterplay: 'Read the four marked roots and escape through one of the broad open quadrants before the cross closes.' },
    mini: { element: 'RIFT', threat: 1, counterplay: 'Sweep through the fragments after the Splitter breaks and avoid letting them cluster.' },
    riftArchivist: { element: 'RIFT', threat: 3, counterplay: 'Keep changing direction while it records. When the route is projected, cross away from the marked seams instead of following your previous path.' },
    pyroclastCourier: { element: 'THERMAL', threat: 3, counterplay: 'Evade the first marked dash sideways, then break the second leg at a right angle and avoid the short burning trail.' },
    hailScribe: { element: 'CRYO', threat: 2, counterplay: 'Stand in the visible gaps between the four lanes and move laterally before the staggered bolts reach your row.' },
    mycelialBloom: { element: 'BIO', threat: 3, counterplay: 'Leave the seed circle before it expands. The network exists only where the field overlaps an active root line; break that link or wait for either structure to fade.' }
  });

  const PLANET_NAMES = {
    'nova-prime': 'NOVA PRIME',
    pyraxis: 'PYRAXIS',
    glaciera: 'GLACIERA',
    'verdant-9': 'VERDANT-9'
  };

  function planetEnemyCatalog() {
    return Object.entries(PLANET_ENEMY_TABLES).map(([planetId, roster]) => ({
      id: planetId,
      name: PLANET_NAMES[planetId] || planetId.toUpperCase(),
      enemies: roster.map(([type, unlockStage]) => ({
        id: type,
        name: HOSTILE_CATALOG[type].name,
        role: HOSTILE_CATALOG[type].role,
        description: HOSTILE_CATALOG[type].description,
        ...HOSTILE_TACTICS[type],
        unlockStage
      })).concat(
        roster.some(([type]) => type === 'splitter')
          ? [{
              id: 'mini',
              name: HOSTILE_CATALOG.mini.name,
              role: HOSTILE_CATALOG.mini.role,
              description: HOSTILE_CATALOG.mini.description,
              ...HOSTILE_TACTICS.mini,
              unlockStage: roster.find(([type]) => type === 'splitter')[1]
            }]
          : []
      )
    }));
  }


  const ENCOUNTER_ROLE_BY_TYPE = Object.freeze({
    skitter: 'pressure', hunter: 'pressure', cindermaw: 'pressure',
    flanker: 'skirmish', embercoil: 'skirmish', phaseWraith: 'skirmish',
    lancer: 'striker', ashwing: 'striker', auroraLancer: 'striker', ricochet: 'striker',
    artillery: 'artillery', sniper: 'artillery', magmaMortar: 'artillery',
    shardcaster: 'artillery', riftConductor: 'artillery', thornback: 'artillery',
    sporeWeaver: 'artillery',
    riftReaver: 'striker', prismSentry: 'artillery', echoStalker: 'skirmish',
    foldMarauder: 'pressure', voidHarrier: 'control',
    slagBurrower: 'pressure', emberBomber: 'artillery', obsidianReaver: 'striker',
    ventCaller: 'control', ashMason: 'support',
    frostHowler: 'control', crystalMason: 'control', mirrorStag: 'skirmish',
    snowSeer: 'support', avalancheManta: 'striker',
    vinePouncer: 'striker', pollenHexer: 'control', seedMortar: 'artillery',
    mycelialOracle: 'support', thornTitan: 'tank',
    sentinel: 'tank', aegisWarden: 'tank', basaltBulwark: 'tank',
    splitter: 'swarm',
    siphon: 'control', nullAnchor: 'control', fissureSower: 'control',
    cryoSapper: 'control', rootweaver: 'control',
    relay: 'support', bloomBroodmother: 'swarm',
    riftArchivist: 'control', pyroclastCourier: 'striker',
    hailScribe: 'artillery', mycelialBloom: 'control'
  });

  const PLANET_ENCOUNTER_DIRECTORS = Object.freeze({
    'nova-prime': {
      cycle: ['pressure', 'artillery', 'pressure', 'tank', 'striker', 'control', 'support', 'skirmish'],
      conflicts: {
        siphon: ['nullAnchor'],
        nullAnchor: ['siphon', 'riftArchivist', 'voidHarrier'],
        prismSentry: ['riftConductor'],
        riftConductor: ['prismSentry', 'riftArchivist'],
        riftArchivist: ['nullAnchor', 'voidHarrier', 'riftConductor'],
        voidHarrier: ['nullAnchor', 'riftArchivist']
      }
    },
    pyraxis: {
      cycle: ['pressure', 'artillery', 'skirmish', 'control', 'striker', 'tank', 'support', 'pressure'],
      conflicts: {
        fissureSower: ['ashwing', 'ventCaller', 'pyroclastCourier'],
        ashwing: ['fissureSower', 'pyroclastCourier'],
        ventCaller: ['fissureSower', 'pyroclastCourier'],
        ashMason: ['pyroclastCourier'],
        pyroclastCourier: ['ashwing', 'fissureSower', 'ventCaller', 'ashMason']
      }
    },
    glaciera: {
      cycle: ['tank', 'skirmish', 'artillery', 'support', 'control', 'striker'],
      conflicts: {
        cryoSapper: ['auroraLancer', 'crystalMason', 'hailScribe'],
        auroraLancer: ['cryoSapper'],
        crystalMason: ['cryoSapper', 'hailScribe'],
        frostHowler: ['hailScribe'],
        hailScribe: ['cryoSapper', 'crystalMason', 'frostHowler', 'avalancheManta'],
        avalancheManta: ['hailScribe']
      }
    },
    'verdant-9': {
      cycle: ['striker', 'swarm', 'artillery', 'control', 'support', 'tank', 'striker', 'artillery'],
      conflicts: {
        rootweaver: ['sporeWeaver', 'thornTitan', 'pollenHexer', 'mycelialBloom'],
        sporeWeaver: ['rootweaver'],
        thornTitan: ['rootweaver', 'pollenHexer', 'mycelialBloom'],
        pollenHexer: ['rootweaver', 'thornTitan', 'mycelialBloom'],
        mycelialBloom: ['pollenHexer', 'rootweaver', 'thornTitan', 'seedMortar'],
        seedMortar: ['mycelialBloom']
      }
    }
  });

  function planetarySpecialSpawnTypes(planetId, availableTypes, stage, spawnIndex, activeTypes = {}) {
    if (!Array.isArray(availableTypes)) return [];

    const profile = PLANET_ENCOUNTER_DIRECTORS[planetId];
    const active = activeTypes && typeof activeTypes === 'object' ? activeTypes : {};
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    const resolvedSpawnIndex = Number.isFinite(spawnIndex) ? Math.max(0, Math.floor(spawnIndex)) : 0;
    const siphonConflicts = profile && profile.conflicts && Array.isArray(profile.conflicts.siphon)
      ? profile.conflicts.siphon
      : [];
    const siphonConflictActive = siphonConflicts.some(type => Number(active[type]) > 0);

    // Keep the Siphon priority only when the active roster permits it. If it is
    // blocked, continue to the Splitter priority or the normal encounter director.
    if (profile && availableTypes.includes('siphon') &&
        resolvedStage >= 6 && resolvedSpawnIndex % 9 === 6 &&
        Number(active.siphon || 0) < 2 && !siphonConflictActive) {
      return ['siphon'];
    }
    if (availableTypes.includes('splitter') &&
        resolvedStage >= 4 && resolvedSpawnIndex % 5 === 4) {
      return ['splitter'];
    }
    return availableTypes.slice();
  }

  function planetEncounterPlan(planetId, stage, spawnIndex, availableTypes, activeTypes = {}) {
    const profile = PLANET_ENCOUNTER_DIRECTORS[planetId];
    if (!profile || !Array.isArray(availableTypes)) return null;

    const unlockedTypes = [];
    for (const type of availableTypes) {
      if (typeof type === 'string' && type && !unlockedTypes.includes(type)) unlockedTypes.push(type);
    }
    if (!unlockedTypes.length) return { role: null, types: [], usedFallback: false };

    const active = activeTypes && typeof activeTypes === 'object' ? activeTypes : {};
    const safeTypes = unlockedTypes.filter(type => {
      const conflicts = profile.conflicts[type];
      return !Array.isArray(conflicts) || !conflicts.some(conflict => Number(active[conflict]) > 0);
    });

    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    const resolvedSpawnIndex = Number.isFinite(spawnIndex) ? Math.max(0, Math.floor(spawnIndex)) : 0;
    const startIndex = (resolvedSpawnIndex + resolvedStage - 1) % profile.cycle.length;
    const scheduledRole = profile.cycle[startIndex];
    if (!safeTypes.length) return { role: scheduledRole, types: [], usedFallback: false };

    // Skip roles whose archetypes have not unlocked yet. This keeps early-world
    // encounters purposeful instead of silently mixing every available species.
    for (let offset = 0; offset < profile.cycle.length; offset++) {
      const role = profile.cycle[(startIndex + offset) % profile.cycle.length];
      const roleTypes = safeTypes.filter(type => ENCOUNTER_ROLE_BY_TYPE[type] === role);
      if (roleTypes.length) return { role, types: roleTypes, usedFallback: false };
    }

    // Preserve forward compatibility for future enemy IDs without role metadata.
    return { role: scheduledRole, types: safeTypes, usedFallback: true };
  }

  const PLANETARY_ENEMY_PROFILES = Object.freeze({
    riftReaver: { planetId:'nova-prime', mechanic:'portal-flank', warning:0.72, cooldown:4.8, range:560, damageScale:0.48 },
    prismSentry: { planetId:'nova-prime', mechanic:'refraction-volley', warning:0.7, cooldown:3.25, range:620, damageScale:0.29 },
    echoStalker: { planetId:'nova-prime', mechanic:'temporal-double-shot', warning:0.78, cooldown:3.9, range:590, damageScale:0.28 },
    foldMarauder: { planetId:'nova-prime', mechanic:'paired-gate-crossfire', warning:0.82, cooldown:5.1, range:610, damageScale:0.34 },
    voidHarrier: { planetId:'nova-prime', mechanic:'rotating-gap-wave', warning:0.88, cooldown:5.4, range:560, damageScale:0.32 },
    slagBurrower: { planetId:'pyraxis', mechanic:'subsurface-eruption', warning:0.82, cooldown:5.2, range:520, damageScale:0.58 },
    emberBomber: { planetId:'pyraxis', mechanic:'twin-cinder-charges', warning:0.92, cooldown:5.4, range:560, damageScale:0.42 },
    obsidianReaver: { planetId:'pyraxis', mechanic:'frontal-cleave', warning:0.68, cooldown:3.7, range:232, damageScale:0.72 },
    ventCaller: { planetId:'pyraxis', mechanic:'staggered-vent-chain', warning:0.94, cooldown:6.0, range:600, damageScale:0.34 },
    ashMason: { planetId:'pyraxis', mechanic:'thermal-wall', warning:1.02, cooldown:6.2, range:610, damageScale:0.38 },
    frostHowler: { planetId:'glaciera', mechanic:'expanding-cryo-wave', warning:0.8, cooldown:5.0, range:360, damageScale:0.38 },
    crystalMason: { planetId:'glaciera', mechanic:'triangular-ice-barricade', warning:0.9, cooldown:5.5, range:400, damageScale:0.3 },
    mirrorStag: { planetId:'glaciera', mechanic:'mirrored-shard-feint', warning:0.72, cooldown:4.1, range:560, damageScale:0.32 },
    snowSeer: { planetId:'glaciera', mechanic:'drifting-frostfield', warning:0.92, cooldown:5.8, range:620, damageScale:0.25 },
    avalancheManta: { planetId:'glaciera', mechanic:'diagonal-glide-wake', warning:0.86, cooldown:5.2, range:660, damageScale:0.34 },
    vinePouncer: { planetId:'verdant-9', mechanic:'cross-root-pounce', warning:0.78, cooldown:4.7, range:540, damageScale:0.48 },
    pollenHexer: { planetId:'verdant-9', mechanic:'lingering-pollen-bloom', warning:0.9, cooldown:5.5, range:590, damageScale:0.24 },
    seedMortar: { planetId:'verdant-9', mechanic:'three-pod-burst', warning:1.0, cooldown:5.9, range:640, damageScale:0.3 },
    mycelialOracle: { planetId:'verdant-9', mechanic:'mycelial-repair-pulse', warning:0.84, cooldown:6.4, range:420, damageScale:0 },
    thornTitan: { planetId:'verdant-9', mechanic:'four-lane-root-cross', warning:1.04, cooldown:6.2, range:620, damageScale:0.38 },
    riftArchivist: { planetId:'nova-prime', mechanic:'recorded-path-replay', warning:1.02, cooldown:6.3, range:610, damageScale:0.22 },
    pyroclastCourier: { planetId:'pyraxis', mechanic:'zigzag-magma-charge', warning:0.82, cooldown:5.7, range:430, damageScale:0.42 },
    hailScribe: { planetId:'glaciera', mechanic:'staggered-hail-curtain', warning:0.94, cooldown:5.8, range:650, damageScale:0.32 },
    mycelialBloom: { planetId:'verdant-9', mechanic:'expanding-mycelium-bloom', warning:1.0, cooldown:6.1, range:560, damageScale:0.12 }
  });

  function planetaryEnemyProfile(type) {
    const profile = PLANETARY_ENEMY_PROFILES[type];
    return profile ? { ...profile } : null;
  }

  function planetaryEnemyTypes() {
    return Object.keys(PLANETARY_ENEMY_PROFILES);
  }

  function planetEnemyTypes(planetId, stage) {
    const table = PLANET_ENEMY_TABLES[planetId] || PLANET_ENEMY_TABLES['nova-prime'];
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return table.filter(([type, unlockStage]) => resolvedStage >= unlockStage).map(([type]) => type);
  }

  function relayShieldProfile(stage) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return {
      warning: 0.82,
      duration: 2.75,
      cooldown: 5.1,
      range: 300,
      shield: Math.min(26, 18 + Math.floor((resolvedStage - 1) / 5) * 2)
    };
  }

  function relayCanShieldTarget(target, relayId, distance, range) {
    if (!target || target.dead || target.id === relayId || target.type === 'relay') return false;
    if (!Number.isFinite(distance) || distance < 0 || !Number.isFinite(range) || range < 0 || distance > range) return false;
    if ((target.shieldMax || 0) > 0 || target.hero === true || target.relayShielded === true) return false;
    return true;
  }


  const PLANETARY_WEATHER = {
    'nova-prime': { type: 'anomaly', cooldownMin: 11, cooldownMax: 16 },
    pyraxis: {
      type: 'ashfall', count: 3, warning: 0.96, stagger: 0.42, radius: 52,
      impactDamage: 16, enemyDamage: 54, burnDamage: 2, burnDuration: 1.25,
      poolDuration: 2.2, poolTickDamage: 5, poolTickInterval: 0.65,
      cooldownMin: 12, cooldownMax: 16
    },
    glaciera: {
      type: 'frostfront', count: 2, warning: 0.9, radius: 68, duration: 3.7,
      driftSpeed: 22, chillStacks: 1, chillDuration: 1.85, touchCooldown: 1.6,
      cooldownMin: 13, cooldownMax: 17
    },
    'verdant-9': {
      type: 'sporecloud', count: 2, warning: 0.92, radius: 74, duration: 4.4,
      driftSpeed: 18, rootDelay: 0.48, rootDuration: 0.65, rootCooldown: 1.55,
      cooldownMin: 13, cooldownMax: 18
    }
  };

  function planetaryWeatherProfile(planetId) {
    const profile = PLANETARY_WEATHER[planetId] || PLANETARY_WEATHER['nova-prime'];
    return { ...profile };
  }


  const PLANETARY_BOSSES = {
    'nova-prime': {
      midboss: { kind: 'riftRegulator', name: 'RIFT REGULATOR', color: '#bca2ff', hp: 1500, radius: 45 },
      major: { kind: 'novaPrimarch', name: 'NOVA PRIMARCH · FRACTURE CORE', color: '#c5a5ff', hp: 2550, radius: 59 }
    },
    pyraxis: {
      midboss: { kind: 'calderaWarden', name: 'CALDERA WARDEN', color: '#ff8755', hp: 1420, radius: 44 },
      major: { kind: 'pyraxis', name: 'CALDERA EMPEROR', color: '#ff7146', hp: 2500, radius: 58 }
    },
    glaciera: {
      midboss: { kind: 'auroraSentinel', name: 'AURORA SENTINEL PRIME', color: '#91eaff', hp: 1540, radius: 44 },
      major: { kind: 'glaciera', name: 'PERMAFROST REGENT', color: '#71e6ff', hp: 2600, radius: 58 }
    },
    'verdant-9': {
      midboss: { kind: 'rootboundStalker', name: 'ROOTBOUND STALKER', color: '#a9e97e', hp: 1680, radius: 46 },
      major: { kind: 'verdant', name: 'VERDANT COLOSSUS', color: '#7fe28f', hp: 2700, radius: 60 }
    }
  };

  const PLANET_BOSS_ATTACKS = {
    'nova-prime': {
      midboss: {
        count: [1, 1], damage: [8, 9], speed: [210, 225], radius: [8, 8],
        life: [3.0, 2.95], warning: [1.08, 1.0], cooldown: [3.25, 2.95],
        spread: [0, 0], color: '#c5a5ff', shape: 'planetRing',
        maxRadius: [620, 660], gapHalfAngle: [0.62, 0.56], gapRotation: [0.24, 0.3]
      },
      major: {
        count: [1, 1, 1], damage: [11, 13, 15], speed: [225, 245, 265], radius: [8, 8.5, 9],
        life: [3.1, 3.0, 2.95], warning: [1.08, 1.0, 0.92], cooldown: [3.2, 2.9, 2.62],
        spread: [0, 0, 0], color: '#c5a5ff', shape: 'planetRing',
        maxRadius: [680, 740, 800], gapHalfAngle: [0.56, 0.48, 0.4], gapRotation: [0.3, 0.42, 0.56]
      }
    },
    pyraxis: {
      midboss: {
        count: [3, 5], damage: [8.5, 10], speed: [188, 206], radius: [4.5, 4.8],
        life: [3.4, 3.6], warning: [0.88, 0.86], cooldown: [2.8, 2.55],
        spread: [0.24, 0.2], color: '#ff8754', shape: 'magma'
      },
      major: {
        count: [3, 5, 7], damage: [12, 14, 16], speed: [205, 225, 245], radius: [5, 5.5, 6],
        life: [3.6, 3.8, 4], warning: [0.98, 0.94, 0.9], cooldown: [3, 2.75, 2.5],
        spread: [0.22, 0.19, 0.17], color: '#ff8754', shape: 'magma'
      }
    },
    glaciera: {
      midboss: {
        count: [3, 4], damage: [7.5, 9], speed: [205, 220], radius: [4.5, 4.8],
        life: [3.4, 3.6], warning: [0.94, 0.9], cooldown: [2.9, 2.65],
        spread: [0.22, 0.19], color: '#9ceaff', shape: 'ice', chillDuration: [1.55, 1.7]
      },
      major: {
        count: [3, 4, 5], damage: [10, 12, 14], speed: [220, 240, 260], radius: [4.8, 5.3, 5.8],
        life: [3.4, 3.7, 4], warning: [1.02, 0.98, 0.94], cooldown: [3.05, 2.8, 2.55],
        spread: [0.22, 0.19, 0.17], color: '#9ceaff', shape: 'ice', chillDuration: [1.7, 1.9, 2.1]
      }
    },
    'verdant-9': {
      midboss: {
        count: [3, 4], damage: [7, 8.5], speed: [190, 205], radius: [4.5, 4.8],
        life: [3.4, 3.6], warning: [0.92, 0.88], cooldown: [2.85, 2.6],
        spread: [0.23, 0.2], color: '#a9e97e', shape: 'spore', rootDuration: [0.55, 0.65]
      },
      major: {
        count: [3, 4, 5], damage: [9, 11, 13], speed: [205, 225, 245], radius: [4.7, 5.2, 5.7],
        life: [3.5, 3.8, 4], warning: [0.96, 0.93, 0.9], cooldown: [3, 2.75, 2.5],
        spread: [0.23, 0.2, 0.18], color: '#a9e97e', shape: 'spore', rootDuration: [0.62, 0.72, 0.82]
      }
    }
  };


  const BOSS_COMBAT_INTEL = {
    'nova-prime': {
      midboss: [
        { kind: 'herald', name: 'RIFT HERALD · SHARD COMMANDER', signature: 'SHARD FAN / RADIAL BURST', description: 'A two-phase ranged commander that alternates a forward shard fan with a twelve-spoke burst.', phaseCounterplay: ['Leave the narrow shard fan by crossing one of its dashed edges before launch.', 'Move through a wide gap between the twelve radial spokes; never follow a spoke.', 'Keep moving as the burst pattern turns; use a different gap if the next spoke approaches.'], attacks: {
          fan: { name: 'SHARD FAN', counterplay: 'Cross a dashed edge of the fan before the shards launch.' },
          shards: { name: 'TWELVE-SPOKE BURST', counterplay: 'Move between the twelve marked spokes; the gaps are the safe lanes.' }
        } },
        { kind: 'splitter', name: 'FRACTURE COLOSSUS', signature: 'SHARD FAN / FRACTURE SPLIT', description: 'Uses the Herald shard patterns, then breaks into two independent bouncing fragments at its split threshold.', phaseCounterplay: ['Exit the shard fan early and keep a clear route around the Colossus.', 'When it fractures, separate the two fragments and destroy each without crossing their bounce paths.', 'Track the fragments independently after the split; do not stand where their bounce routes converge.'], attacks: {
          fan: { name: 'SHARD FAN', counterplay: 'Cross a dashed edge of the fan before the shards launch.' },
          shards: { name: 'TWELVE-SPOKE BURST', counterplay: 'Move between the twelve marked spokes; the gaps are the safe lanes.' },
          split: { name: 'FRACTURE SPLIT', counterplay: 'Create space as the two fragments separate; track each fragment independently and avoid their direct paths.' }
        } },
        { kind: 'lancer', name: 'RIFT LANCER PRIME', signature: 'CHARGE LANE / CROSS BURST', description: 'Locks onto a predicted pilot position, dashes through a short marked corridor, then releases a cross-shaped burst.', phaseCounterplay: ['Leave the narrow charge corridor before the dash begins.', 'After the dash, move out of the cross-burst spokes before returning to attack.', 'Keep an escape route open after the cross burst; the follow-up leaves the boss exposed only briefly.'], attacks: {
          charge: { name: 'CHARGE LOCK', counterplay: 'Step outside the short marked lane; the dash covers the corridor, not the whole arena.' }
        } },
        { kind: 'stalker', name: 'ECHO STALKER', signature: 'TRACKING TRIPLETS', description: 'Orbits the pilot and releases a three-shot tracking fan that is narrower than its movement arc.', phaseCounterplay: ['Keep changing direction while it tracks; leave the narrow three-shot fan.', 'Do not chase its orbit. Cross the fan edge and keep moving after each volley.', 'Maintain lateral movement after the sidestep; the Stalker tracks your latest position for its next volley.'], attacks: {
          stalker: { name: 'TRACKING TRIPLET', counterplay: 'Sidestep beyond the narrow three-shot fan; keep changing direction as it tracks.' }
        } },
        { kind: 'prism', name: 'PRISM REAVER', signature: 'NINE-RAY PRISM BURST', description: 'Releases nine evenly spaced projectiles from its core, creating a radial pattern with repeating gaps.', phaseCounterplay: ['Watch the nine radial spokes and move through the widest visible gap.', 'Keep moving between adjacent gaps as the spinning pattern advances.', 'Follow the pattern rotation and change gaps before the next ray reaches your lane.'], attacks: {
          prism: { name: 'NINE-RAY PRISM BURST', counterplay: 'Move through a gap between the nine rays, then keep clear as the pattern rotates.' }
        } },
        { kind: 'riftRegulator', name: 'RIFT REGULATOR', signature: 'ROTATING APERTURE / RIFT WAVE', description: 'A relay-world sentinel projects a widening rift ring with one broad moving aperture.', phaseCounterplay: ['Keep the bright opening aligned with your escape lane as the first ring expands.', 'The aperture rotates faster in the second phase; follow its movement instead of crossing the closed arc.', 'After the wave passes, reset your position before the Regulator launches its next ring.'], attacks: {
          planetary: { name: 'ROTATING RIFT WAVE', counterplay: 'Stay inside the moving open sector. The rest of the expanding ring is dangerous.' }
        } }
      ],
      major: [
        { kind: 'warden', name: 'RIFT WARDEN · ANOMALY CLASS Ω', signature: 'RADIAL BURST / BEAM / LATTICE', description: 'The Warden changes its attack geometry with each phase: radial spokes, a rotating beam, then a two-axis lattice.', phaseCounterplay: ['Cross between the thirteen radial spokes; the gaps between rays are the safe lanes.', 'Watch the rotating beam and cross its narrow strip rather than running along it.', 'Leave both arms of the rotating lattice and move through the open quadrants.'], attacks: {
          radial: { name: 'THIRTEEN-SPOKE BURST', counterplay: 'Move between the thirteen marked rays; do not travel along a spoke.' },
          beam: { name: 'ROTATING BEAM', counterplay: 'Leave the narrow beam strip and cross behind its rotating sweep.' },
          lattice: { name: 'COLLAPSE LATTICE', counterplay: 'Exit both crossing strips; use the open quadrants between the rotating arms.' }
        } },
        { kind: 'gravity', name: 'GRAVITY SOVEREIGN', signature: 'RADIAL BURST / GRAVITY WELL', description: 'Uses a radial opening attack, then creates a gravity well that pulls pilots inside a 435-unit radius and damages at close range.', phaseCounterplay: ['Move between the radial spokes as the opening burst expands.', 'Stay outside the full gravity-pull boundary; the inner core is the damaging zone.', 'If caught inside the ring, dash outward immediately and keep clear until the pull ends.'], attacks: {
          radial: { name: 'RADIAL BURST', counterplay: 'Move between the marked spokes as the projectile ring expands.' },
          gravity: { name: 'GRAVITY WELL', counterplay: 'Get beyond the outer pull boundary; do not try to fight while trapped inside the ring.' }
        } },
        { kind: 'hydra', name: 'ION HYDRA', signature: 'THREE-WAVE FAN', description: 'Fires three successive five-shot fans, recalculating its aim between bursts.', phaseCounterplay: ['Leave the first five-shot fan, then change direction between the next two bursts.', 'Do not remain in the original safe lane; each burst re-aims toward the pilot.', 'Use a fresh lateral dodge for the third volley instead of returning to the previous gap.'], attacks: {
          hydra: { name: 'TRIPLE ION FAN', counterplay: 'Dodge across the first fan, then change direction between all three re-aimed bursts.' }
        } },
        { kind: 'cartographer', name: 'VOID CARTOGRAPHER', signature: 'PREDICTIVE CROSSFIRE', description: 'Predicts the pilot position and fires a narrow five-shot fan crossed by a slower three-shot side fan.', phaseCounterplay: ['Leave both perpendicular firing fans; the open quadrants beyond their edges are safe.', 'Change direction after the tell because the pattern is aimed at a predicted position.', 'Stay outside both fan edges after the crossfire; the boss aims ahead of your last movement.'], attacks: {
          cartograph: { name: 'PREDICTIVE CROSSFIRE', counterplay: 'Exit both perpendicular fan corridors and change direction after the warning locks.' }
        } },
        { kind: 'starbreaker', name: 'STARBREAKER PRIME', signature: 'IMPACT LANE / PHASE VOLLEYS', description: 'Locks onto predicted movement with a high-speed charge; later phases add aimed volleys between charges.', phaseCounterplay: ['Step outside the short impact lane before the charge begins.', 'Leave the impact lane, then change direction to avoid the aimed phase volley.', 'After the charge tell, exit its corridor and keep moving through the follow-up volleys.'], attacks: {
          charge: { name: 'STARBREAKER IMPACT', counterplay: 'Leave the marked impact corridor before the dash; the danger is the lane ahead, not the area around the boss.' }
        } },
        { kind: 'novaPrimarch', name: 'NOVA PRIMARCH · FRACTURE CORE', signature: 'PHASE-SHIFTING RIFT RING', description: 'The relay world’s final anomaly releases a fast expanding ring whose single safe aperture narrows and rotates more quickly with each phase.', phaseCounterplay: ['Read the marked aperture and move into its radial lane before the wave reaches you.', 'The opening is narrower and rotates faster. Track it continuously rather than retreating from the ring.', 'The final wave accelerates and leaves a small safe sector; commit to the opening early and keep following its rotation.'], attacks: {
          planetary: { name: 'FRACTURE RIFT WAVE', counterplay: 'Follow the narrow rotating aperture through the expanding ring; the outer arc cannot be outrun.' }
        } }
      ]
    },
    pyraxis: {
      midboss: [
        { kind: 'calderaWarden', name: 'CALDERA WARDEN', signature: 'EMBER FAN', description: 'A volcanic guardian that fires a phase-scaled fan of molten shots.', phaseCounterplay: ['Leave the marked ember fan before launch.', 'The fan widens and adds shots; cross its outer edge early and do not follow its centerline.', 'Keep beyond the full wedge until the last molten shot passes.'], attacks: {
          planetary: { name: 'EMBER FAN', counterplay: 'Exit the marked molten wedge before the volley launches; do not run along its centerline.' }
        } }
      ],
      major: [
        { kind: 'pyraxis', name: 'CALDERA EMPEROR', signature: 'IMPERIAL EMBER FAN', description: 'A large volcanic sovereign whose fan grows wider and denser as its phase escalates.', phaseCounterplay: ['Leave the marked ember fan before launch.', 'Cross the outer edge before the larger volley reaches you.', 'Keep outside the full wedge until the final molten shot passes.'], attacks: {
          planetary: { name: 'IMPERIAL EMBER FAN', counterplay: 'Cross outside the marked wedge before launch; the dashed sector is the projectile path.' }
        } }
      ]
    },
    glaciera: {
      midboss: [
        { kind: 'auroraSentinel', name: 'AURORA SENTINEL PRIME', signature: 'RIME FAN', description: 'An ice sentinel that fires a phase-scaled shard fan; hits can apply chill.', phaseCounterplay: ['Leave the marked rime fan before the shards launch.', 'The wider fan carries more chill shots; cross its dashed edge early.', 'Stay clear of the complete wedge until the last shard passes.'], attacks: {
          planetary: { name: 'RIME FAN', counterplay: 'Exit the marked shard wedge before launch; avoid trading hits because each projectile can chill.' }
        } }
      ],
      major: [
        { kind: 'glaciera', name: 'PERMAFROST REGENT', signature: 'PERMAFROST SHARD FAN', description: 'A cryogenic ruler that increases the width and density of its chill-inflicting projectile fan across phases.', phaseCounterplay: ['Leave the marked rime fan before the shards launch.', 'Cross the wider wedge early; one hit can slow movement and compromise the next dodge.', 'Remain outside the full wedge until the final chill shard passes.'], attacks: {
          planetary: { name: 'PERMAFROST SHARD FAN', counterplay: 'Exit the marked fan before launch; avoid one chill hit turning the next dodge into a trap.' }
        } }
      ]
    },
    'verdant-9': {
      midboss: [
        { kind: 'rootboundStalker', name: 'ROOTBOUND STALKER', signature: 'SPORE FAN', description: 'A living guardian that fires a phase-scaled spore fan; hits can briefly root the pilot.', phaseCounterplay: ['Leave the marked spore fan before the volley.', 'The denser fan can root you; cross its dashed outer edge before the shots arrive.', 'Stay outside the whole wedge until the last spore passes.'], attacks: {
          planetary: { name: 'SPORE FAN', counterplay: 'Exit the marked spore wedge early; do not risk a root effect inside the firing lane.' }
        } }
      ],
      major: [
        { kind: 'verdant', name: 'VERDANT COLOSSUS', signature: 'COLOSSAL SPORE FAN / MYCELIAL NETWORK / THORN CANOPY', description: 'A colossal plant-engine that expands its spore fan and rooting payload as its phase rises. In later phases it grows a root-and-bloom network, then sends Sporelings through the linked corridor. In its final phase it reads recent horizontal drift and a short-lived score of repeated side-to-side evasions before laying three staggered root curtains. Repeated reversals can make it flip the first safe opening. Destroy the glowing seed anchor or disrupt it with a charged Relic Pulse to collapse the network.', phaseCounterplay: ['Leave the marked spore fan before the volley.', 'When the root lane crosses a Mycelial Bloom, shoot the bright seed anchor at the centre or unleash a charged Relic Pulse within its 170-unit reach.', 'In Phase III, steady strafing places the first opening opposite your drift. Repeated left-right reversals can trigger RHYTHM COUNTER; repeatedly dashing at the same early, middle or late point of attack warnings can trigger DASH TIMING COUNTER. Either adaptation flips the first opening. Vary both habits and follow the three visible gaps during the warning. Contact with a root briefly damages and roots the pilot.'], attacks: {
          planetary: { name: 'COLOSSAL SPORE FAN', counterplay: 'Exit the marked spore wedge before launch; avoid getting rooted inside the projectile corridor.' },
          verdantNetwork: { name: 'MYCELIAL NETWORK', counterplay: 'Shoot the glowing seed anchor at the centre or use a fully charged Relic Pulse within 170 units. Either method collapses the linked root and bloom.' },
          verdantCanopy: { name: 'THORN CANOPY', counterplay: 'The first opening normally counters your recent drift. Repeated left-right evasions can trigger RHYTHM COUNTER; repeating the same early, middle or late dash timing across attack warnings can trigger DASH TIMING COUNTER. Either adaptation flips the first gap. Vary your movement and dash timing, then read all three fixed openings during the 1.12-second warning. Root contact briefly damages and roots the pilot.' }
        } }
      ]
    }
  };

  function bossCodexIntel(planetId) {
    const planet = BOSS_COMBAT_INTEL[planetId];
    if (!planet) return [];
    return ['midboss', 'major'].flatMap(encounter => (planet[encounter] || []).map(entry => ({
      ...entry,
      encounter,
      phaseCounterplay: [...entry.phaseCounterplay],
      attacks: Object.fromEntries(Object.entries(entry.attacks).map(([key, value]) => [key, { ...value }]))
    })));
  }

  function bossAttackReadout(planetId, encounter, bossKind, attackType, phase = 1) {
    if (encounter !== 'midboss' && encounter !== 'major') return null;
    const entry = (BOSS_COMBAT_INTEL[planetId]?.[encounter] || []).find(item => item.kind === bossKind);
    if (!entry) return null;
    const phaseIndex = Math.min(entry.phaseCounterplay.length - 1, Math.max(0, Number.isFinite(phase) ? Math.floor(phase) - 1 : 0));
    const phaseCounterplay = entry.phaseCounterplay[phaseIndex];
    const attack = attackType ? entry.attacks[attackType] : null;
    return {
      name: entry.name,
      signature: entry.signature,
      attackName: attack ? attack.name : entry.signature,
      counterplay: attack ? attack.counterplay : phaseCounterplay,
      phaseCounterplay,
      hasAttack: !!attack
    };
  }

  function planetBossProfile(planetId, encounter = 'major') {
    if (encounter !== 'midboss' && encounter !== 'major') return null;
    const profile = PLANETARY_BOSSES[planetId]?.[encounter];
    return profile ? { ...profile } : null;
  }

  function planetBossAttackProfile(planetId, encounter = 'major', phase = 1) {
    if (encounter !== 'midboss' && encounter !== 'major') return null;
    const profile = PLANET_BOSS_ATTACKS[planetId]?.[encounter];
    if (!profile) return null;
    const maximumPhase = encounter === 'major' ? 3 : 2;
    const index = Math.min(maximumPhase - 1, Math.max(0, Number.isFinite(phase) ? Math.floor(phase) - 1 : 0));
    const at = (values, fallback = 0) => Array.isArray(values) ? values[Math.min(index, values.length - 1)] : fallback;
    return {
      count: at(profile.count),
      damage: at(profile.damage),
      speed: at(profile.speed),
      radius: at(profile.radius),
      life: at(profile.life),
      warning: at(profile.warning),
      cooldown: at(profile.cooldown),
      spread: at(profile.spread),
      color: profile.color,
      shape: profile.shape,
      chillStacks: planetId === 'glaciera' ? 1 : 0,
      chillDuration: at(profile.chillDuration),
      rootDuration: at(profile.rootDuration),
      maxRadius: at(profile.maxRadius),
      gapHalfAngle: at(profile.gapHalfAngle, 0.46),
      gapRotation: at(profile.gapRotation, 0.42)
    };
  }

  function weatherEventEnabled(stage, waveMode) {
    return Number.isFinite(stage) && stage >= 2 && waveMode === 'assault';
  }

  const MAX_CHILL_STACKS = 4;

  function applyChillStacks(currentStacks, currentTimer, incomingStacks = 1, duration = 2) {
    const activeStacks = Number.isFinite(currentTimer) && currentTimer > 0
      ? Math.min(MAX_CHILL_STACKS, Math.max(0, Math.floor(Number.isFinite(currentStacks) ? currentStacks : 0)))
      : 0;
    const addedStacks = Number.isFinite(incomingStacks) ? Math.max(1, Math.floor(incomingStacks)) : 1;
    const resolvedDuration = Number.isFinite(duration) ? Math.max(0, duration) : 2;
    return {
      stacks: Math.min(MAX_CHILL_STACKS, activeStacks + addedStacks),
      duration: resolvedDuration
    };
  }

  function chillMovementMultiplier(active) {
    return active === true ? 0.8 : 1;
  }

  function rootMovementMultiplier(active) {
    return active === true ? 0.82 : 1;
  }

  function chillFireRateMultiplier(stacks, active = true) {
    if (active !== true) return 1;
    const rank = Math.min(MAX_CHILL_STACKS, Math.max(0, Math.floor(Number.isFinite(stacks) ? stacks : 0)));
    return Number((1 - rank * 0.05).toFixed(2));
  }

  function aegisWardenMovement(distance, orbitDirection = 1) {
    const direction = Number.isFinite(orbitDirection) && orbitDirection < 0 ? -1 : 1;
    if (Number.isFinite(distance) && distance <= 108) {
      return { approach: 0, lateral: 0.24 * direction, retreat: 0 };
    }
    return { approach: 0.76, lateral: 0, retreat: 0 };
  }

  function phaseWraithProjectileProfile(stage, rank = 'normal') {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    const rankMultiplier = rank === 'hero' ? 1.7 : (rank === 'elite' ? 1.5 : 1);
    const damage = Math.min(35, Number(((5 + resolvedStage - 1) * rankMultiplier).toFixed(1)));
    return {
      damage,
      speed: 260,
      turnRate: 1.15,
      radius: 5,
      life: 3.2,
      chillStacks: 1,
      chillDuration: 2
    };
  }

  function steerProjectile(vx, vy, targetDx, targetDy, turnRate, dt) {
    if (![vx, vy, targetDx, targetDy, turnRate, dt].every(Number.isFinite)) {
      return { vx: Number.isFinite(vx) ? vx : 0, vy: Number.isFinite(vy) ? vy : 0 };
    }
    const speed = Math.hypot(vx, vy);
    if (speed <= 1e-9 || dt <= 0 || turnRate <= 0 || (targetDx === 0 && targetDy === 0)) return { vx, vy };
    const current = Math.atan2(vy, vx);
    const desired = Math.atan2(targetDy, targetDx);
    const delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
    const maxTurn = Math.max(0, turnRate * dt);
    const next = current + Math.max(-maxTurn, Math.min(maxTurn, delta));
    return { vx: Math.cos(next) * speed, vy: Math.sin(next) * speed };
  }

  function shardcasterProjectileProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 14;
    return {
      damage: Number((resolvedDamage * 0.36).toFixed(1)),
      speed: 250,
      radius: 4.5,
      life: 3.2,
      offsets: [-0.22, 0, 0.22],
      chillStacks: 1,
      chillDuration: 2
    };
  }

  function magmaMortarProjectileProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 15;
    return { damage: Number(Math.min(42, resolvedDamage * 0.48).toFixed(1)), speed: 190, radius: 6, life: 4, warning: 0.82 };
  }

  function volcanicFissureProfile(stage) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return { warning: 0.9, duration: 2.45, cooldown: 0.38, radius: 54, damage: Math.min(18, 8 + Math.floor((resolvedStage - 1) / 4)) };
  }

  function thornbackBurstProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 16;
    return { damage: Number(Math.min(10, resolvedDamage * 0.34).toFixed(1)), speed: 190, radius: 4.6, life: 3.2, warning: 0.72, count: 6 };
  }

  function sporeWeaverProjectileProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 12;
    return { damage: Number(Math.min(9, resolvedDamage * 0.3).toFixed(1)), speed: 225, radius: 5, life: 3.6, warning: 0.62, rootDuration: 0.9, offsets: [-0.2, 0, 0.2] };
  }

  function riftConductorProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 12;
    return { warning: 0.82, cooldown: 3.4, count: 8, speed: 188, damage: Number(Math.min(9, resolvedDamage * 0.3).toFixed(1)), radius: 4.6, life: 3.8 };
  }

  function nullAnchorProfile(stage) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return { warning: 0.96, duration: 2.15, cooldown: 5.3, radius: 184, coreRadius: 58, pull: 48, damage: Math.min(10, 6 + Math.floor((resolvedStage - 1) / 6)), tickInterval: 0.82 };
  }

  function ashwingDiveProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 15;
    return { warning: 0.74, duration: 0.42, speed: 565, cooldown: 3.6, trailDamage: Number(Math.min(8, resolvedDamage * 0.32).toFixed(1)), trailLife: 0.9 };
  }

  function basaltBulwarkProfile() {
    return { warning: 0.68, duration: 1.85, cooldown: 4.6, arcHalfWidth: 0.88, damageMultiplier: 0.3, turnRate: 1.1 };
  }

  function cryoSapperMineProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 12;
    return { warning: 0.92, armTime: 0.86, life: 4.6, cooldown: 4.8, triggerRadius: 78, damage: Number(Math.min(11, resolvedDamage * 0.42).toFixed(1)), chillStacks: 1, chillDuration: 1.5 };
  }

  function auroraLancerProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 17;
    return { warning: 0.78, dashDuration: 0.36, dashSpeed: 505, cooldown: 3.7, count: 5, spread: 0.58, speed: 235, damage: Number(Math.min(8, resolvedDamage * 0.3).toFixed(1)), radius: 4.5, life: 3.4, chillStacks: 1, chillDuration: 1.45 };
  }

  function rootweaverProfile(enemyDamage) {
    const resolvedDamage = Number.isFinite(enemyDamage) ? Math.max(0, enemyDamage) : 11;
    return { warning: 0.96, cooldown: 4.7, duration: 2.35, length: 246, radius: 11, damage: Number(Math.min(7, resolvedDamage * 0.34).toFixed(1)), rootDuration: 0.92, hitCooldown: 1.05 };
  }

  function bloomBroodmotherProfile(stage) {
    const resolvedStage = Number.isFinite(stage) ? Math.max(1, Math.floor(stage)) : 1;
    return { cooldown: Math.max(4.8, 5.8 - Math.floor((resolvedStage - 1) / 8) * 0.35), count: resolvedStage >= 17 ? 3 : 2, maxActive: 4, spawnRadius: 34 };
  }

  function enemyStats(type, wave, rank = 'normal', difficultyScale = 1) {
    const base = ENEMIES[type];
    if (!base) throw new Error(`Unknown enemy type: ${type}`);
    const resolvedRank = rank === true ? 'elite' : (rank === false ? 'normal' : rank);
    if (!['normal', 'elite', 'hero'].includes(resolvedRank)) throw new Error(`Unknown enemy rank: ${resolvedRank}`);
    const progression = campaignProgression(wave, difficultyScale);
    const rankScale = resolvedRank === 'elite'
      ? { hp: 1.85, speed: 1.14, radius: 1.18, damage: 1.5, score: 350, xp: 1.7 }
      : resolvedRank === 'hero'
        ? { hp: 2.2, speed: 1.12, radius: 1.24, damage: 1.7, score: 520, xp: 2.15 }
        : { hp: 1, speed: 1, radius: 1, damage: 1, score: base.score, xp: 1 };
    const hp = Math.round(base.hp * progression.hp * rankScale.hp);
    return {
      ...base,
      hp,
      speed: base.speed * progression.speed * rankScale.speed,
      radius: base.radius * rankScale.radius,
      damage: Math.round(base.damage * progression.damage * rankScale.damage),
      score: rankScale.score,
      xp: Math.round(base.xp * progression.xp * rankScale.xp),
      elite: resolvedRank === 'elite',
      hero: resolvedRank === 'hero',
      heroShieldMax: resolvedRank === 'hero' ? Math.round(hp * 0.3) : 0,
      shieldHp: Math.round((base.shieldHp || 0) * progression.hp * rankScale.hp),
      shieldRegen: base.shieldRegen || 0
    };
  }

  function fireDamageProfile(stacks) {
    const rank = Math.min(5, Math.max(0, Math.floor(Number.isFinite(stacks) ? stacks : 0)));
    return {
      rank,
      damagePerTick: rank > 0 ? 5 + rank * 2 : 0,
      duration: 2.5,
      tickInterval: 0.6
    };
  }

  function absorbHeroShield(shield, damage) {
    const currentShield = Number.isFinite(shield) ? Math.max(0, shield) : 0;
    const incoming = Number.isFinite(damage) ? Math.max(0, damage) : 0;
    const absorbed = Math.min(currentShield, incoming);
    return {
      shield: currentShield - absorbed,
      absorbed,
      healthDamage: incoming - absorbed
    };
  }

  function regenerateHeroShield(shield, maxShield, dt, delay, regenPerSecond) {
    if (![shield, maxShield, dt, delay, regenPerSecond].every(Number.isFinite)) return Math.max(0, shield || 0);
    const current = Math.max(0, shield);
    const maximum = Math.max(0, maxShield);
    if (dt <= 0 || delay > 0 || regenPerSecond <= 0) return Math.min(current, maximum);
    return Math.min(maximum, current + dt * regenPerSecond);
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

  function verdantNetworkActiveAt(x, y, rootHazards, fields, margin = 24) {
    if (![x, y, margin].every(Number.isFinite) || margin < 0 ||
        !Array.isArray(rootHazards) || !Array.isArray(fields)) return false;

    for (const root of rootHazards) {
      if (!root || root.kind !== 'root' || !Number.isFinite(root.life) || root.life <= 0 ||
          ![root.x1, root.y1, root.x2, root.y2].every(Number.isFinite)) continue;
      const rootRadius = Number.isFinite(root.radius) ? Math.max(0, root.radius) : 0;

      for (const field of fields) {
        if (!field || field.shape !== 'planetField' || field.fieldEffect !== 'mycelium' ||
            !Number.isFinite(field.life) || field.life <= 0 ||
            ![field.x, field.y, field.fieldRadius].every(Number.isFinite) || field.fieldRadius < 0) continue;

        const fieldRadius = field.fieldRadius;
        const connected = segmentCircleHit(
          root.x1, root.y1, root.x2, root.y2,
          field.x, field.y, fieldRadius + rootRadius
        );
        if (!connected) continue;

        const insideBloom = Math.hypot(x - field.x, y - field.y) <= fieldRadius + margin;
        const besideRoot = segmentCircleHit(
          root.x1, root.y1, root.x2, root.y2, x, y, rootRadius + margin
        );
        if (insideBloom && besideRoot) return true;
      }
    }
    return false;
  }

  function verdantNetworkAnchorHit(currentHp, incomingDamage) {
    const hp = Number.isFinite(currentHp) ? Math.max(0, currentHp) : 0;
    const damage = Number.isFinite(incomingDamage) ? Math.max(0, incomingDamage) : 0;
    const nextHp = Math.max(0, hp - damage);
    return { hp: nextHp, damage: hp - nextHp, destroyed: hp > 0 && nextHp === 0 };
  }

  function verdantNetworkPulseReachesAnchor(pilotX, pilotY, anchorX, anchorY, pulseRadius, anchorRadius) {
    const values = [pilotX, pilotY, anchorX, anchorY, pulseRadius, anchorRadius];
    if (!values.every(Number.isFinite) || pulseRadius < 0 || anchorRadius < 0) return false;
    return Math.hypot(anchorX - pilotX, anchorY - pilotY) <= pulseRadius + anchorRadius;
  }

  function verdantEvasionRhythmScore(currentScore, previousDirection, currentDirection, deltaTime) {
    const score = Number.isFinite(currentScore) ? Math.max(0, Math.min(3, currentScore)) : 0;
    const previous = Number.isFinite(previousDirection) ? Math.sign(previousDirection) : 0;
    const current = Number.isFinite(currentDirection) ? Math.sign(currentDirection) : 0;
    const elapsed = Number.isFinite(deltaTime) ? Math.max(0, deltaTime) : 0;
    const decayed = Math.max(0, score - elapsed * 0.38);
    if (previous !== 0 && current !== 0 && previous !== current) return Math.min(3, decayed + 1);
    return decayed;
  }

  function verdantDashTimingBand(remainingWarning, warningDuration) {
    if (!Number.isFinite(remainingWarning) || !Number.isFinite(warningDuration) ||
        remainingWarning < 0 || warningDuration <= 0) return -1;
    const progress = Math.max(0, Math.min(1, 1 - remainingWarning / warningDuration));
    if (progress < 1 / 3) return 0;
    if (progress < 2 / 3) return 1;
    return 2;
  }

  function verdantDashTimingScore(currentScore, previousBand, currentBand, deltaTime) {
    const score = Number.isFinite(currentScore) ? Math.max(0, Math.min(3, currentScore)) : 0;
    const previous = Number.isInteger(previousBand) && previousBand >= 0 && previousBand <= 2 ? previousBand : -1;
    const current = Number.isInteger(currentBand) && currentBand >= 0 && currentBand <= 2 ? currentBand : -1;
    const elapsed = Number.isFinite(deltaTime) ? Math.max(0, deltaTime) : 0;
    const decayed = Math.max(0, score - elapsed * 0.035);
    if (current !== -1 && previous === current) return Math.min(3, decayed + 1);
    return decayed;
  }

  function verdantCanopyOrientation(horizontalDrift, fallbackOrientation = 1, reversalScore = 0, dashTimingScore = 0) {
    const fallback = Number.isFinite(fallbackOrientation) && fallbackOrientation < 0 ? -1 : 1;
    const driftDirection = Number.isFinite(horizontalDrift) && horizontalDrift > 0.2
      ? 1
      : (Number.isFinite(horizontalDrift) && horizontalDrift < -0.2 ? -1 : fallback);
    const rhythm = Number.isFinite(reversalScore) ? Math.max(0, Math.min(3, reversalScore)) : 0;
    const dashTiming = Number.isFinite(dashTimingScore) ? Math.max(0, Math.min(3, dashTimingScore)) : 0;
    return rhythm >= 1.25 || dashTiming >= 1.25 ? -driftDirection : driftDirection;
  }

  function verdantCanopyPattern(width, height, targetX, targetY, orientation = 1) {
    const values = [width, height, targetX, targetY];
    if (!values.every(Number.isFinite) || width < 260 || height < 280) return [];

    const margin = 28;
    const rowSpacing = Math.min(92, Math.max(78, height * 0.14));
    const gapWidth = Math.min(156, Math.max(132, width * 0.145));
    const halfGap = gapWidth * 0.5;
    const minGapX = margin + halfGap;
    const maxGapX = width - margin - halfGap;
    if (maxGapX < minGapX) return [];

    const baseX = Math.max(minGapX, Math.min(maxGapX, targetX));
    const centerY = Math.max(margin + rowSpacing, Math.min(height - margin - rowSpacing, targetY));
    const shift = Math.min(132, Math.max(90, width * 0.135));
    const direction = Number.isFinite(orientation) && orientation < 0 ? -1 : 1;
    const offsets = [-direction * shift, direction * shift, -direction * shift];

    return offsets.map((offset, index) => ({
      index: index + 1,
      y: centerY + (index - 1) * rowSpacing,
      gapX: Math.max(minGapX, Math.min(maxGapX, baseX + offset)),
      gapWidth
    }));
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
    const values = [x1, y1, x2, y2, cx, cy, previousRadius, currentRadius, halfThickness];
    if (!values.every(Number.isFinite) || previousRadius < 0 || currentRadius < 0 || halfThickness < 0) return null;

    const dx = x1 - cx;
    const dy = y1 - cy;
    const vx = x2 - x1;
    const vy = y2 - y1;
    const radiusDelta = currentRadius - previousRadius;
    const candidates = [0, 1];

    const addBoundaryRoots = (offset) => {
      const startRadius = previousRadius + offset;
      const a = vx * vx + vy * vy - radiusDelta * radiusDelta;
      const b = 2 * (dx * vx + dy * vy - startRadius * radiusDelta);
      const c = dx * dx + dy * dy - startRadius * startRadius;
      const epsilon = 1e-10;
      if (Math.abs(a) < epsilon) {
        if (Math.abs(b) >= epsilon) {
          const root = -c / b;
          if (root >= -epsilon && root <= 1 + epsilon) candidates.push(Math.max(0, Math.min(1, root)));
        }
        return;
      }
      const discriminant = b * b - 4 * a * c;
      if (discriminant < -epsilon) return;
      const sqrtD = Math.sqrt(Math.max(0, discriminant));
      const q = -0.5 * (b + (b < 0 ? -sqrtD : sqrtD));
      const roots = Math.abs(q) < epsilon ? [-b / (2 * a)] : [q / a, c / q];
      for (const root of roots) {
        if (root >= -epsilon && root <= 1 + epsilon) candidates.push(Math.max(0, Math.min(1, root)));
      }
    };

    addBoundaryRoots(halfThickness);
    addBoundaryRoots(-halfThickness);
    candidates.sort((a, b) => a - b);
    const unique = candidates.filter((time, index) => index === 0 || time - candidates[index - 1] > 1e-9);
    const insideBand = (time) => {
      const pointX = dx + vx * time;
      const pointY = dy + vy * time;
      const distance = Math.hypot(pointX, pointY);
      const radius = previousRadius + radiusDelta * time;
      return distance >= Math.max(0, radius - halfThickness) - 1e-7 &&
        distance <= radius + halfThickness + 1e-7;
    };

    for (let i = 0; i < unique.length; i++) {
      const time = unique[i];
      if (insideBand(time)) return time;
      if (i + 1 < unique.length) {
        const next = unique[i + 1];
        if (next - time > 1e-9 && insideBand((time + next) * 0.5)) return time;
      }
    }
    return null;
  }

  function isAngleInArc(angle, centerAngle, halfWidth) {
    if (![angle, centerAngle, halfWidth].every(Number.isFinite)) return false;
    const delta = Math.atan2(Math.sin(angle - centerAngle), Math.cos(angle - centerAngle));
    return Math.abs(delta) <= Math.min(Math.PI, Math.max(0, halfWidth));
  }

  function findReadyGuardIntercept(bulletX0, bulletY0, bulletX1, bulletY1, guards, hitRadius) {
    if (![bulletX0, bulletY0, bulletX1, bulletY1, hitRadius].every(Number.isFinite) || hitRadius < 0 || !Array.isArray(guards)) return -1;
    for (let index = 0; index < guards.length; index++) {
      const guard = guards[index];
      if (!guard || !Number.isFinite(guard.cooldown) || guard.cooldown > 0) continue;
      if (![guard.x0, guard.y0, guard.x1, guard.y1].every(Number.isFinite)) continue;
      if (segmentCircleHit(
        bulletX0 - guard.x0, bulletY0 - guard.y0,
        bulletX1 - guard.x1, bulletY1 - guard.y1,
        0, 0, hitRadius
      )) return index;
    }
    return -1;
  }

  function resolveRingContact(hitTargets, targetId, angle, gapAngle, halfWidth) {
    if (!Array.isArray(hitTargets)) throw new TypeError('hitTargets must be an array');
    if (!registerHit(hitTargets, targetId)) return null;
    return !isAngleInArc(angle, gapAngle, halfWidth);
  }

  function contactDamage(rawDamage) {
    return Math.max(5, Math.round(rawDamage * 0.6));
  }

  function killScore(type, elite) {
    if (type === 'boss') return 2500;
    return elite ? 350 : 100;
  }


  const PROGRESSION_VERSION = 1;
  const DEFAULT_PROGRESSION_PLANETS = ['nova-prime', 'pyraxis', 'glaciera', 'verdant-9'];
  const RELIC_CATEGORY_KEYS = {
    weapon: ['overclock', 'prism', 'drones', 'critical', 'longshot', 'pyre', 'chain', 'pulse', 'fireDamage'],
    defense: ['hull', 'aegis', 'aegisOrbit'],
    mobility: ['phase', 'phaseEcho'],
    utility: ['magnet']
  };
  const RELIC_RANK_CAPS = {
    overclock: 7, prism: 4, drones: 2, phase: 5, hull: 6, magnet: 5,
    critical: 4, longshot: 5, pyre: 8, chain: 3, pulse: 3, aegis: 4,
    phaseEcho: 3, fireDamage: 5, aegisOrbit: 2
  };

  function progressionPlanetIds(planetIds = DEFAULT_PROGRESSION_PLANETS) {
    if (!Array.isArray(planetIds)) return [...DEFAULT_PROGRESSION_PLANETS];
    return [...new Set(planetIds.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id)))];
  }

  function progressionCount(value, maximum = 1000000000) {
    const number = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
    if (!Number.isFinite(number)) return 0;
    return Math.min(maximum, Math.max(0, Math.floor(number)));
  }


  const EXPEDITION_CHALLENGE_VERSION = 1;
  const EXPEDITION_CHALLENGE_DEFINITIONS = Object.freeze([
    Object.freeze({
      id: 'standard', name: 'STANDARD EXPEDITION', tier: 'BASELINE',
      description: 'Original campaign rules. No hostile or pilot modifiers.',
      scoreMultiplier: 1,
      modifiers: Object.freeze({
        spawnRateMultiplier: 1, playerHullMultiplier: 1,
        playerShieldMultiplier: 1, incomingDamageMultiplier: 1
      })
    }),
    Object.freeze({
      id: 'rift-pressure', name: 'RIFT PRESSURE', tier: 'HIGH TEMPO',
      description: 'Hostile arrival cadence is 16% faster. Enemy and projectile caps remain unchanged.',
      scoreMultiplier: 1.2,
      modifiers: Object.freeze({
        spawnRateMultiplier: 1.16, playerHullMultiplier: 1,
        playerShieldMultiplier: 1, incomingDamageMultiplier: 1
      })
    }),
    Object.freeze({
      id: 'glass-frame', name: 'GLASS FRAME', tier: 'LOW TOLERANCE',
      description: 'Pilot hull and phase-shield capacity are both reduced by 25%.',
      scoreMultiplier: 1.3,
      modifiers: Object.freeze({
        spawnRateMultiplier: 1, playerHullMultiplier: 0.75,
        playerShieldMultiplier: 0.75, incomingDamageMultiplier: 1
      })
    }),
    Object.freeze({
      id: 'deadly-signal', name: 'DEADLY SIGNAL', tier: 'HIGH DAMAGE',
      description: 'All direct and burn damage received by the pilot is increased by 18%.',
      scoreMultiplier: 1.25,
      modifiers: Object.freeze({
        spawnRateMultiplier: 1, playerHullMultiplier: 1,
        playerShieldMultiplier: 1, incomingDamageMultiplier: 1.18
      })
    })
  ]);
  const EXPEDITION_CHALLENGE_IDS = EXPEDITION_CHALLENGE_DEFINITIONS
    .filter(profile => profile.id !== 'standard')
    .map(profile => profile.id);

  function expeditionChallengeProfiles() {
    return EXPEDITION_CHALLENGE_DEFINITIONS.map(profile => ({
      ...profile,
      modifiers: { ...profile.modifiers }
    }));
  }

  function expeditionChallengeProfile(challengeId = 'standard') {
    const profile = EXPEDITION_CHALLENGE_DEFINITIONS.find(item => item.id === challengeId) ||
      EXPEDITION_CHALLENGE_DEFINITIONS[0];
    return { ...profile, modifiers: { ...profile.modifiers } };
  }

  function expeditionChallengeScore(challengeId, baseScore) {
    const profile = expeditionChallengeProfile(challengeId);
    return progressionCount(Math.round(progressionCount(baseScore) * profile.scoreMultiplier));
  }

  function emptyExpeditionChallengeRecords(planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    return {
      version: EXPEDITION_CHALLENGE_VERSION,
      totals: { runs: 0, victories: 0 },
      bestScores: Object.fromEntries(ids.map(planetId => [
        planetId,
        Object.fromEntries(EXPEDITION_CHALLENGE_IDS.map(id => [id, 0]))
      ])),
      recentRuns: []
    };
  }

  function normalizeExpeditionChallengeRecords(raw, planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    const empty = emptyExpeditionChallengeRecords(ids);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) ||
        raw.version !== EXPEDITION_CHALLENGE_VERSION) return empty;

    const totals = raw.totals && typeof raw.totals === 'object' && !Array.isArray(raw.totals)
      ? raw.totals : {};
    const storedBest = raw.bestScores && typeof raw.bestScores === 'object' && !Array.isArray(raw.bestScores)
      ? raw.bestScores : {};
    const bestScores = Object.fromEntries(ids.map(planetId => {
      const world = storedBest[planetId] && typeof storedBest[planetId] === 'object' &&
        !Array.isArray(storedBest[planetId]) ? storedBest[planetId] : {};
      return [planetId, Object.fromEntries(EXPEDITION_CHALLENGE_IDS.map(id => [
        id, progressionCount(world[id])
      ]))];
    }));

    const recentRuns = [];
    if (Array.isArray(raw.recentRuns)) {
      for (const entry of raw.recentRuns) {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
            !ids.includes(entry.planetId) || !EXPEDITION_CHALLENGE_IDS.includes(entry.challengeId)) continue;
        const baseScore = progressionCount(entry.baseScore);
        recentRuns.push({
          planetId: entry.planetId,
          challengeId: entry.challengeId,
          victory: entry.victory === true,
          baseScore,
          score: expeditionChallengeScore(entry.challengeId, baseScore),
          stage: progressionCount(entry.stage, 25),
          timestamp: progressionCount(entry.timestamp, 9007199254740991)
        });
        if (recentRuns.length === 8) break;
      }
    }

    return {
      version: EXPEDITION_CHALLENGE_VERSION,
      totals: {
        runs: progressionCount(totals.runs),
        victories: progressionCount(totals.victories)
      },
      bestScores,
      recentRuns
    };
  }

  function recordExpeditionChallengeRun(profile, run, planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    const next = normalizeExpeditionChallengeRecords(profile, ids);
    if (!run || typeof run !== 'object' || Array.isArray(run) ||
        !ids.includes(run.planetId) || !EXPEDITION_CHALLENGE_IDS.includes(run.challengeId)) return next;

    const baseScore = progressionCount(run.baseScore);
    const score = expeditionChallengeScore(run.challengeId, baseScore);
    const victory = run.victory === true;
    const stage = progressionCount(run.stage, 25);
    const timestamp = progressionCount(run.timestamp, 9007199254740991);
    next.totals.runs = progressionCount(next.totals.runs + 1);
    if (victory) next.totals.victories = progressionCount(next.totals.victories + 1);
    next.bestScores[run.planetId][run.challengeId] = Math.max(
      next.bestScores[run.planetId][run.challengeId], score
    );
    next.recentRuns.unshift({
      planetId: run.planetId, challengeId: run.challengeId, victory,
      baseScore, score, stage, timestamp
    });
    next.recentRuns = next.recentRuns.slice(0, 8);
    return next;
  }

  function emptyProgressionProfile(planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    return {
      version: PROGRESSION_VERSION,
      totals: {
        runs: 0, victories: 0, defeats: 0, bestScore: 0, highestStage: 0,
        totalKills: 0, bossesDefeated: 0, missionClears: 0, missionFailures: 0
      },
      planets: Object.fromEntries(ids.map(id => [id, {
        runs: 0, victories: 0, bestScore: 0, bestStage: 0, totalKills: 0
      }])),
      recentRuns: []
    };
  }

  function normalizeRelicRanks(upgrades) {
    if (!upgrades || typeof upgrades !== 'object' || Array.isArray(upgrades)) return {};
    const ranks = {};
    for (const key of Object.keys(UPGRADES)) {
      const rank = progressionCount(upgrades[key], RELIC_RANK_CAPS[key] || 0);
      if (rank > 0) ranks[key] = rank;
    }
    return ranks;
  }


  const RELIC_SYNERGY_DEFS = Object.freeze([
    Object.freeze({
      id: 'arc-overdrive', name: 'ARC OVERDRIVE',
      requires: Object.freeze({ overclock: 2, chain: 1 }),
      description: 'Chain-Arc cadence stabilizes the firing loop: 6% shorter primary-shot interval.',
      modifiers: Object.freeze({ fireIntervalMultiplier: 0.94 })
    }),
    Object.freeze({
      id: 'phase-striker', name: 'PHASE STRIKER',
      requires: Object.freeze({ phase: 1, phaseEcho: 1 }),
      description: 'Phase Echo rides the dash vector: 12% more dash-wake damage.',
      modifiers: Object.freeze({ dashDamageMultiplier: 1.12 })
    }),
    Object.freeze({
      id: 'prismatic-pyre', name: 'PRISMATIC ARTILLERY',
      requires: Object.freeze({ pyre: 1, fireDamage: 1 }),
      description: 'Thermal embers sustain a hotter burn: 12% more burn damage per tick.',
      modifiers: Object.freeze({ burnDamageMultiplier: 1.12 })
    }),
    Object.freeze({
      id: 'aegis-bulwark', name: 'AEGIS BULWARK',
      requires: Object.freeze({ aegis: 1, aegisOrbit: 1 }),
      description: 'The orbital guard feeds the matrix: +0.4 shield regeneration per second after the normal recovery delay.',
      modifiers: Object.freeze({ shieldRegenBonus: 0.4 })
    })
  ]);

  function relicSynergyProfile(upgrades) {
    const ranks = normalizeRelicRanks(upgrades);
    const active = RELIC_SYNERGY_DEFS.filter(definition =>
      Object.entries(definition.requires).every(([key, rank]) => (ranks[key] || 0) >= rank)
    ).map(definition => ({
      id: definition.id,
      name: definition.name,
      description: definition.description,
      requires: { ...definition.requires }
    }));
    const modifiers = {
      fireIntervalMultiplier: 1,
      dashDamageMultiplier: 1,
      burnDamageMultiplier: 1,
      shieldRegenBonus: 0
    };
    for (const definition of RELIC_SYNERGY_DEFS) {
      if (!active.some(item => item.id === definition.id)) continue;
      for (const [key, value] of Object.entries(definition.modifiers)) modifiers[key] = value;
    }
    return { active, modifiers };
  }

  function relicBuildProfile(upgrades) {
    const ranks = normalizeRelicRanks(upgrades);
    const synergyProfile = relicSynergyProfile(ranks);
    const synergies = synergyProfile.active;
    const categoryCounts = { weapon: 0, defense: 0, mobility: 0, utility: 0 };
    const categoryFor = {};
    for (const [category, keys] of Object.entries(RELIC_CATEGORY_KEYS)) {
      for (const key of keys) {
        categoryFor[key] = category;
        categoryCounts[category] += ranks[key] || 0;
      }
    }
    const totalRanks = Object.values(categoryCounts).reduce((sum, count) => sum + count, 0);
    const ordered = Object.entries(UPGRADES)
      .filter(([key]) => (ranks[key] || 0) > 0)
      .map(([key, value]) => ({ key, label: value.label || key, rank: ranks[key], category: categoryFor[key] || 'utility' }))
      .sort((a, b) => b.rank - a.rank || a.label.localeCompare(b.label));
    if (!totalRanks) {
      return {
        name: 'UNFORGED FRAME', focus: 'none', categoryCounts, strength: 'No active relic focus',
        tradeoff: 'No relics integrated yet', upgrades: [], synergies
      };
    }
    const priority = ['weapon', 'defense', 'mobility', 'utility'];
    const focus = [...priority].sort((a, b) => categoryCounts[b] - categoryCounts[a] || priority.indexOf(a) - priority.indexOf(b))[0];
    const weapon = categoryCounts.weapon;
    let name;
    if (synergies.some(item => item.id === 'prismatic-pyre')) name = 'PRISMATIC ARTILLERY';
    else if (synergies.some(item => item.id === 'arc-overdrive')) name = 'ARC OVERDRIVE';
    else if (synergies.some(item => item.id === 'aegis-bulwark')) name = 'AEGIS BULWARK';
    else if (synergies.some(item => item.id === 'phase-striker')) name = 'PHASE STRIKER';
    else if (weapon >= 3 && ranks.overclock > 0 && (ranks.chain > 0 || ranks.drones > 0)) name = 'WEAPON SPECIALIST';
    else name = ({
      weapon: 'WEAPON SPECIALIST',
      defense: 'DEFENSE WARDEN',
      mobility: 'PHASE RUNNER',
      utility: 'SALVAGE ENGINE'
    })[focus];
    const strength = ({
      weapon: 'Weapon pressure and target control',
      defense: 'Layered hull and shield protection',
      mobility: 'Dash uptime and phase pressure',
      utility: 'Salvage collection and resource flow'
    })[focus];
    const leastInvested = [...priority]
      .filter(category => category !== focus)
      .sort((a, b) => categoryCounts[a] - categoryCounts[b] || priority.indexOf(a) - priority.indexOf(b))[0];
    const tradeoff = 'Less investment in ' + leastInvested;
    return { name, focus, categoryCounts, strength, tradeoff, upgrades: ordered, synergies };
  }

  function normalizeProgressionProfile(raw, planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    const empty = emptyProgressionProfile(ids);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.version !== PROGRESSION_VERSION) return empty;
    const totals = raw.totals && typeof raw.totals === 'object' && !Array.isArray(raw.totals) ? raw.totals : {};
    const planets = raw.planets && typeof raw.planets === 'object' && !Array.isArray(raw.planets) ? raw.planets : {};
    const safeTotals = {
      runs: progressionCount(totals.runs),
      victories: progressionCount(totals.victories),
      defeats: progressionCount(totals.defeats),
      bestScore: progressionCount(totals.bestScore),
      highestStage: progressionCount(totals.highestStage, 25),
      totalKills: progressionCount(totals.totalKills),
      bossesDefeated: progressionCount(totals.bossesDefeated),
      missionClears: progressionCount(totals.missionClears),
      missionFailures: progressionCount(totals.missionFailures)
    };
    const safePlanets = Object.fromEntries(ids.map(id => {
      const value = planets[id] && typeof planets[id] === 'object' && !Array.isArray(planets[id]) ? planets[id] : {};
      return [id, {
        runs: progressionCount(value.runs),
        victories: progressionCount(value.victories),
        bestScore: progressionCount(value.bestScore),
        bestStage: progressionCount(value.bestStage, 25),
        totalKills: progressionCount(value.totalKills)
      }];
    }));
    const recentRuns = [];
    if (Array.isArray(raw.recentRuns)) {
      for (const entry of raw.recentRuns) {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry) || !ids.includes(entry.planetId)) continue;
        const upgrades = normalizeRelicRanks(entry.build?.ranks || entry.upgrades || {});
        const build = relicBuildProfile(upgrades);
        recentRuns.push({
          planetId: entry.planetId,
          victory: entry.victory === true,
          score: progressionCount(entry.score),
          stage: progressionCount(entry.stage, 25),
          kills: progressionCount(entry.kills),
          bossesDefeated: progressionCount(entry.bossesDefeated),
          missionClears: progressionCount(entry.missionClears),
          missionFailures: progressionCount(entry.missionFailures),
          build: { name: build.name, focus: build.focus, ranks: upgrades },
          timestamp: progressionCount(entry.timestamp, 9007199254740991)
        });
        if (recentRuns.length === 5) break;
      }
    }
    return { version: PROGRESSION_VERSION, totals: safeTotals, planets: safePlanets, recentRuns };
  }

  function recordProgressionRun(profile, run, planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    const next = normalizeProgressionProfile(profile, ids);
    if (!ids.length || !run || typeof run !== 'object' || Array.isArray(run)) return next;
    const planetId = ids.includes(run.planetId) ? run.planetId : ids[0];
    const victory = run.victory === true;
    const score = progressionCount(run.score);
    const stage = progressionCount(run.stage, 25);
    const kills = progressionCount(run.kills);
    const bossesDefeated = progressionCount(run.bossesDefeated);
    const missionClears = progressionCount(run.missionClears);
    const missionFailures = progressionCount(run.missionFailures);
    const totals = next.totals;
    totals.runs++;
    if (victory) totals.victories++;
    else totals.defeats++;
    totals.bestScore = Math.max(totals.bestScore, score);
    totals.highestStage = Math.max(totals.highestStage, stage);
    totals.totalKills += kills;
    totals.bossesDefeated += bossesDefeated;
    totals.missionClears += missionClears;
    totals.missionFailures += missionFailures;
    const world = next.planets[planetId];
    world.runs++;
    if (victory) world.victories++;
    world.bestScore = Math.max(world.bestScore, score);
    world.bestStage = Math.max(world.bestStage, stage);
    world.totalKills += kills;
    const upgrades = normalizeRelicRanks(run.upgrades || {});
    const build = relicBuildProfile(upgrades);
    next.recentRuns.unshift({
      planetId, victory, score, stage, kills, bossesDefeated, missionClears, missionFailures,
      build: { name: build.name, focus: build.focus, ranks: upgrades },
      timestamp: progressionCount(run.timestamp, 9007199254740991)
    });
    next.recentRuns = next.recentRuns.slice(0, 5);
    return next;
  }

  function progressionCommendations(profile, planetIds = DEFAULT_PROGRESSION_PLANETS) {
    const ids = progressionPlanetIds(planetIds);
    const data = normalizeProgressionProfile(profile, ids);
    const clearedWorlds = ids.filter(id => data.planets[id]?.victories > 0).length;
    const milestones = [
      { id: 'first-clear', name: 'FIRST LIGHT', description: 'Clear any planetary campaign', progress: data.totals.victories, target: 1 },
      { id: 'world-tour', name: 'WORLDWALKER', description: 'Clear every planetary campaign', progress: clearedWorlds, target: ids.length || 1 },
      { id: 'boss-breaker', name: 'RIFT BREAKER', description: 'Defeat ten boss encounters', progress: data.totals.bossesDefeated, target: 10 },
      { id: 'mission-specialist', name: 'CONTRACT ACE', description: 'Secure ten mission contracts', progress: data.totals.missionClears, target: 10 },
      { id: 'veteran-pilot', name: 'VETERAN PILOT', description: 'Complete twenty-five runs', progress: data.totals.runs, target: 25 }
    ];
    return milestones.map(item => ({
      ...item,
      progress: Math.min(item.target, item.progress),
      unlocked: item.progress >= item.target
    }));
  }

  function upgrade(key) {
    const value = UPGRADES[key];
    if (!value) throw new Error(`Unknown upgrade: ${key}`);
    return { ...value };
  }

  const api = {
    normalizeVector,
    campaignProgression,
    planetEnemyTypes,
    planetaryEnemyProfile,
    planetaryEnemyTypes,
    planetEncounterPlan,
    planetarySpecialSpawnTypes,
    planetEnemyCatalog,
    relayShieldProfile,
    relayCanShieldTarget,
    planetaryWeatherProfile,
    planetBossProfile,
    planetBossAttackProfile,
    bossCodexIntel,
    bossAttackReadout,
    weatherEventEnabled,
    applyChillStacks,
    chillMovementMultiplier,
    rootMovementMultiplier,
    chillFireRateMultiplier,
    aegisWardenMovement,
    phaseWraithProjectileProfile,
    steerProjectile,
    shardcasterProjectileProfile,
    magmaMortarProjectileProfile,
    volcanicFissureProfile,
    thornbackBurstProfile,
    sporeWeaverProjectileProfile,
    riftConductorProfile,
    nullAnchorProfile,
    ashwingDiveProfile,
    basaltBulwarkProfile,
    cryoSapperMineProfile,
    auroraLancerProfile,
    rootweaverProfile,
    bloomBroodmotherProfile,
    bossEncounterForStage,
    bossEncounterCount,
    stageMissionProfile,
    planetContractProfile,
    planetContractNodeStep,
    planetArenaInteractionProfile,
    arenaInteractionCanActivate,
    stageDuration,
    magnetPullStrength,
    magnetPullSpeed,
    shouldStunDash,
    criticalShotDamage,
    pyreCooldown,
    pyreMaxStacks,
    pyreDamageMultiplier,
    pyreUpgradeDescription,
    pyreVolleyDirections,
    canChooseUpgrade,
    isPyreTriggerPickup,
    standardProjectileLife,
    pyreProjectileProfile,
    enemyRankForSpawn,
    eliteTraitProfile,
    fireDamageProfile,
    absorbHeroShield,
    regenerateHeroShield,
    arenaBounds,
    rayDistanceToBounds,
    fullScreenBeamRange,
    crossDirections,
    renderPixelRatio,
    activeEnemyRoster,
    compactArenaProjectiles,
    xpThreshold,
    spawnInterval,
    enemyStats,
    bossPhase,
    contactDamage,
    segmentCircleHit,
    verdantNetworkActiveAt,
    verdantNetworkAnchorHit,
    verdantNetworkPulseReachesAnchor,
    verdantCanopyPattern,
    verdantEvasionRhythmScore,
    verdantDashTimingBand,
    verdantDashTimingScore,
    verdantCanopyOrientation,
    sweptRingHit,
    sweptRingContactTime,
    findReadyGuardIntercept,
    resolveRingContact,
    isAngleInArc,
    registerHit,
    killScore,
    upgrade,
    emptyProgressionProfile,
    normalizeProgressionProfile,
    recordProgressionRun,
    progressionCommendations,
    expeditionChallengeProfiles,
    expeditionChallengeProfile,
    expeditionChallengeScore,
    emptyExpeditionChallengeRecords,
    normalizeExpeditionChallengeRecords,
    recordExpeditionChallengeRun,
    relicBuildProfile,
    relicSynergyProfile,
    enemyTypes: Object.keys(ENEMIES),
    upgradeTypes: Object.keys(UPGRADES)
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NovaRules = api;
})(typeof window !== 'undefined' ? window : globalThis);