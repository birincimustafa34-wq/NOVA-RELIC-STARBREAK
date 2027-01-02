(() => {
  'use strict';

  const Rules = window.NovaRules;
  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const shell = $('gameShell');
  const overlay = $('overlay');
  const modalContent = $('modalContent');
  const hud = $('hud');
  const touchControls = $('touchControls');
  const motionPreference = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reducedMotion = Boolean(motionPreference && motionPreference.matches);

  let W = 1280;
  let H = 720;
  let DPR = 1;
  let lastFrame = 0;
  let hudTimer = 0;
  let toastTimer = 0;
  let toastText = '';
  let worldClock = 0;
  let stars = [];
  let nebulae = [];
  let backgroundLayer = null;
  let frameAccumulator = 0;
  let runtimeFault = null;
  const FIXED_STEP = 1 / 60;
  const MAX_CATCH_UP_STEPS = 3;
  const LANCER_DASH_SPEED = 620;
  const LANCER_DASH_BASE_TIME = 0.28;
  const LANCER_DASH_MULTIPLIER = 4;
  const LANCER_DASH_MAX_DISTANCE = LANCER_DASH_SPEED * LANCER_DASH_BASE_TIME * LANCER_DASH_MULTIPLIER;
  const LANCER_BURST_DAMAGE = 6;
  const LANCER_BURST_SPEED = 185;
  const LANCER_BURST_RADIUS = 2.8;
  const MAX_ACTIVE_ENEMIES = 24;
  const MAX_ENEMIES = 30;
  const MAX_VOLCANIC_HAZARDS = 8;
  const MAX_ARENA_INTERACTIONS = 1;
  const GLOW_CACHE_LIMIT = 48;
  const GLOW_SPRITE_SIZE = 256;
  const FIRE_HUE_STEPS = 24;
  const FIRE_SPRITE_WIDTH = 128;
  const FIRE_SPRITE_HEIGHT = 64;
  const FIRE_PARTICLE_SPRITE_SIZE = 40;
  const MAX_FIRE_PARTICLE_POOL = 180;
  const MAX_CAMPAIGN_STAGES = 25;
  const BOSS_REWARD_PICKS = 2;
  const glowSpriteCache = new Map();
  const fireboltSpriteCache = new Array(FIRE_HUE_STEPS);
  const fireParticleSpriteCache = new Array(FIRE_HUE_STEPS);
  const BASALT_BULWARK_PROFILE = Object.freeze(Rules.basaltBulwarkProfile());

  function createPickupRenderStyle(color) {
    return Object.freeze({
      color,
      glowColor: hexToRgba(color, 0.55),
      fillColor: hexToRgba(color, 0.22)
    });
  }

  const PICKUP_RENDER_STYLES = Object.freeze({
    data: createPickupRenderStyle('#d9b1ff'),
    xp: createPickupRenderStyle('#8ffaff'),
    repair: createPickupRenderStyle('#94ffb5'),
    shield: createPickupRenderStyle('#9deaff'),
    pulse: createPickupRenderStyle('#aaffd7'),
    ember: createPickupRenderStyle('#ff8bdf'),
    overdrive: createPickupRenderStyle('#ffd28b'),
    fallback: createPickupRenderStyle('#ffd28b')
  });

  const PLANETS = [
    { id:'nova-prime', name:'NOVA PRIME', designation:'RELAY WORLD', stages:25, difficulty:1, spawnRate:1, threat:'STANDARD',
      description:'The original starway. A balanced campaign through the broken relay.', visualClass:'novaPrime',
      palette:{sky:['#152448','#0a132d','#050817'],nebulaHues:[205,224,258,190,232],starHue:198,glow:'#7ddcff',surface:['#4b8fc4','#1e4e80','#101d3e'],rings:false,banded:true} },
    { id:'pyraxis', name:'PYRAXIS', designation:'MAGMA WORLD', stages:18, difficulty:1.26, spawnRate:1.08, threat:'HIGH',
      description:'A scorched mineral world where fast hunters and unstable heavy units dominate.', visualClass:'pyraxis',
      palette:{sky:['#321b28','#180e20','#080713'],nebulaHues:[8,20,344,32,278],starHue:26,glow:'#ff7952',surface:['#f17a39','#9b3428','#291326'],rings:false,banded:false} },
    { id:'glaciera', name:'GLACIERA', designation:'CRYO WORLD', stages:15, difficulty:1.42, spawnRate:1.12, threat:'EXTREME',
      description:'A frozen ocean under permanent auroras. Precision units and shielded hostiles rule its arenas.', visualClass:'glaciera',
      palette:{sky:['#12354e','#091a31','#050b1b'],nebulaHues:[178,194,210,224,164],starHue:184,glow:'#8beaff',surface:['#d8f5ff','#69b6d4','#17405e'],rings:true,banded:true} },
    { id:'verdant-9', name:'VERDANT-9', designation:'BIOLUMINESCENT WORLD', stages:20, difficulty:1.34, spawnRate:1.1, threat:'SEVERE',
      description:'A living emerald planet. Flankers, splitters and swarming organisms control the surface.', visualClass:'verdant',
      palette:{sky:['#113b37','#0a201f','#050c17'],nebulaHues:[142,164,180,196,112],starHue:155,glow:'#7effc5',surface:['#8bd76d','#268d67','#103b42'],rings:true,banded:true} }
  ];
  let planetCarouselStart = 0;
  let selectedExpeditionChallengeId = 'standard';

  const MID_BOSS_ROSTER = [
    { kind: 'herald', name: 'RIFT HERALD · SHARD COMMANDER', color: '#b69aff', hp: 1120 },
    { kind: 'splitter', name: 'FRACTURE COLOSSUS', color: '#ffb16b', hp: 1320 },
    { kind: 'lancer', name: 'RIFT LANCER PRIME', color: '#8cf2ff', hp: 1480 },
    { kind: 'stalker', name: 'ECHO STALKER', color: '#df92ff', hp: 1620 },
    { kind: 'prism', name: 'PRISM REAVER', color: '#81eaff', hp: 1780 }
  ];
  const MAJOR_BOSS_ROSTER = [
    { kind: 'warden', name: 'RIFT WARDEN · ANOMALY CLASS Ω', color: '#ff83ad', hp: 1600 },
    { kind: 'gravity', name: 'GRAVITY SOVEREIGN', color: '#9b8cff', hp: 2050 },
    { kind: 'hydra', name: 'ION HYDRA', color: '#79efff', hp: 2450 },
    { kind: 'cartographer', name: 'VOID CARTOGRAPHER', color: '#c88cff', hp: 2850 },
    { kind: 'starbreaker', name: 'STARBREAKER PRIME', color: '#ffbb7a', hp: 3250 }
  ];
  let screenShake = 0;
  let audioContext = null;
  let touchMode = false;

  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false, inside: false },
    touchMove: { x: 0, y: 0, active: false, pointerId: null },
    touchFire: false,
    gamepad: { connected:false, moveX:0, moveY:0, aimX:0, aimY:0, aimActive:false, fire:false, buttonStates:[] }
  };

  const settings = {
    sound: true,
    shake: !reducedMotion,
    reduceMotion: reducedMotion
  };

  const UPGRADE_CARDS = [
    { key: 'overclock', icon: '⌁', name: 'OVERCLOCK', desc: 'Fire 12% faster. Keep the pressure on.', rarity: 'WEAPON SYSTEM' },
    { key: 'prism', icon: '◇', name: 'PRISM CORE', desc: 'Plasma bolts pierce one additional target.', rarity: 'RESONANCE' },
    { key: 'drones', icon: '⟡', name: 'SEEKER DRONES', desc: 'Deploy two orbiting drones that hunt nearby threats.', rarity: 'AUTONOMOUS' },
    { key: 'phase', icon: '⌬', name: 'PHASE WEAVE', desc: 'Reduce dash cooldown by 18%.', rarity: 'MOBILITY' },
    { key: 'hull', icon: '⬡', name: 'HULL PLATING', desc: 'Increase maximum hull by 20 and repair 20.', rarity: 'SURVIVAL' },
    { key: 'magnet', icon: '⊙', name: 'MAGNET FIELD', desc: 'Gently draw all salvage drops across the arena. Each stack adds 8% magnetic strength.', rarity: 'SALVAGE' },
    { key: 'critical', icon: '✦', name: 'CRITICAL SEQUENCE', desc: 'Every third shot can deal 1.5× damage. Ranks improve its odds; the final rank also empowers every second shot.', rarity: 'WEAPON SYSTEM' },
    { key: 'longshot', icon: '➶', name: 'LONGSHOT COILS', desc: 'Extend normal projectile travel range by 12% per stack.', rarity: 'WEAPON SYSTEM' },
    { key: 'pyre', icon: '♨', name: 'PRISMATIC PYRE', desc: 'Launch six animated firebolts. Repair, overdrive and shield pickups trigger an extra volley; stacks shorten the cooldown.', rarity: 'RELIC WEAPON' },
    { key: 'chain', icon: 'ϟ', name: 'CHAIN ARC', desc: 'Every third bolt jumps to a nearby enemy.', rarity: 'OVERLOAD' },
    { key: 'pulse', icon: '✳', name: 'PULSE CAPACITOR', desc: 'Pulse hits charge the next pulse faster.', rarity: 'RELIC TECH' },
    { key: 'aegis', icon: '⛨', name: 'AEGIS MATRIX', desc: 'Expand your shield and accelerate its recovery.', rarity: 'DEFENSE SYSTEM' },
    { key: 'phaseEcho', icon: '⌁', name: 'PHASE ECHO', desc: 'Your dash leaves a damaging phase wake.', rarity: 'MOBILITY SYSTEM' },
    { key: 'fireDamage', icon: '♨', name: 'THERMAL INFUSION', desc: 'Pulse and dash ignite targets, dealing fire damage over time. Stacks increase burn damage.', rarity: 'ELEMENTAL RELIC' },
    { key: 'aegisOrbit', icon: '◉', name: 'AEGIS ORBIT', desc: 'Aegis Orbit deploys a satellite that intercepts hostile shots. Stack once for a second guard.', rarity: 'DEFENSE SYSTEM' }
  ];

  const game = {
    phase: 'title',
    planetId: 'nova-prime',
    wave: 1,
    waveMode: 'assault',
    waveTimer: 38,
    breather: 0,
    spawnTimer: 0.65,
    spawnedThisWave: 0,
    elapsed: 0,
    score: 0,
    best: loadBest(),
    kills: 0,
    bossesDefeated: 0,
    missionClears: 0,
    missionFailures: 0,
    shards: 0,
    combo: 1,
    comboCount: 0,
    comboTimer: 0,
    survivalPointsTimer: 0,
    player: null,
    enemies: [],
    bullets: [],
    enemyBullets: [],
    pickups: [],
    particles: [],
    enemyHazards: [],
    volcanicHazards: [],
    fireParticlePool: [],
    meteors: [],
    rings: [],
    floaters: [],
    boss: null,
    herald: null,
    heraldDefeated: false,
    weather: null,
    weatherCooldown: 7,
    pendingLevels: 0,
    upgradeOptions: [],
    bossWasSpawned: false,
    bossRewardRemaining: 0,
    bossRewardTarget: null,
    mission: null,
    planetContract: null,
    arenaInteraction: null,
    challenge: null,
    upgradeContext: 'level',
    upgradeSelectionLocked: false,
    messageTimer: 0,
    runStartTime: 0
  };

  function getPlanetConfig(planetId = game.planetId) {
    return PLANETS.find(planet => planet.id === planetId) || PLANETS[0];
  }

  function getCampaignStageCount() {
    return getPlanetConfig().stages;
  }

  function loadBest() {
    try { return Math.max(0, Number(localStorage.getItem('novaRelicBest') || 0)); }
    catch (_) { return 0; }
  }

  function saveBest() {
    try { localStorage.setItem('novaRelicBest', String(game.best)); }
    catch (_) { /* Private mode or blocked storage: current run still works. */ }
  }


  const PILOT_PROGRESS_KEY = 'novaRelicProgression';
  const PILOT_PLANET_IDS = PLANETS.map(planet => planet.id);

  function loadProgressionProfile() {
    try {
      const raw = localStorage.getItem(PILOT_PROGRESS_KEY);
      return Rules.normalizeProgressionProfile(raw ? JSON.parse(raw) : null, PILOT_PLANET_IDS);
    } catch (_) {
      return Rules.emptyProgressionProfile(PILOT_PLANET_IDS);
    }
  }

  function saveProgressionProfile() {
    try { localStorage.setItem(PILOT_PROGRESS_KEY, JSON.stringify(progressionProfileState)); }
    catch (_) { /* Private mode or blocked storage keeps this session's archive in memory. */ }
  }

  let progressionProfileState = loadProgressionProfile();

  const EXPEDITION_CHALLENGE_KEY = 'novaRelicChallenges';

  function loadExpeditionChallengeRecords() {
    try {
      const raw = localStorage.getItem(EXPEDITION_CHALLENGE_KEY);
      return Rules.normalizeExpeditionChallengeRecords(raw ? JSON.parse(raw) : null, PILOT_PLANET_IDS);
    } catch (_) {
      return Rules.emptyExpeditionChallengeRecords(PILOT_PLANET_IDS);
    }
  }

  function saveExpeditionChallengeRecords() {
    try {
      localStorage.setItem(EXPEDITION_CHALLENGE_KEY, JSON.stringify(expeditionChallengeRecordsState));
    } catch (_) {
      /* Blocked or full storage keeps challenge records available for this session. */
    }
  }

  let expeditionChallengeRecordsState = loadExpeditionChallengeRecords();

  function buildReportMarkup(build) {
    const labels = build.upgrades.slice(0, 5).map(item =>
      '<span class="tag">' + item.label.toUpperCase() + ' ×' + item.rank + '</span>'
    ).join('');
    const remainder = build.upgrades.length > 5
      ? '<span class="tag">+' + (build.upgrades.length - 5) + ' MORE SYSTEMS</span>'
      : '';
    const synergyTags = (build.synergies || []).map(item =>
      '<span class="tag"><b>' + item.name + '</b> · ' + item.description + '</span>'
    ).join('');
    return [
      '<div class="resultBuild">',
      '<div class="eyebrow">BUILD PROFILE // ' + build.name + '</div>',
      '<p>' + build.strength + ' · ' + build.tradeoff + '</p>',
      '<div class="tagRow">' + (labels || '<span class="tag">NO RELICS INTEGRATED</span>') + remainder + '</div>',
      '<div class="eyebrow">ACTIVE RELIC SYNERGIES</div>',
      '<div class="tagRow">' + (synergyTags || '<span class="tag">NO SYNERGY FORGED</span>') + '</div>',
      '</div>'
    ].join('');
  }

  const HOSTILE_CODEX_KEY = 'novaRelicCodex';
  const HOSTILE_CODEX_IDS = new Set(
    Rules.planetEnemyCatalog().flatMap(planet => planet.enemies.map(enemy => enemy.id))
  );

  function emptyHostileCodex() {
    return { version: 1, discovered: [], defeated: [] };
  }

  function loadHostileCodex() {
    try {
      const raw = localStorage.getItem(HOSTILE_CODEX_KEY);
      if (!raw) return emptyHostileCodex();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.discovered) || !Array.isArray(parsed.defeated)) {
        return emptyHostileCodex();
      }
      const discovered = [...new Set(parsed.discovered.filter(id => typeof id === 'string' && HOSTILE_CODEX_IDS.has(id)))];
      const defeated = [...new Set(parsed.defeated.filter(id => typeof id === 'string' && HOSTILE_CODEX_IDS.has(id)))];
      for (const id of defeated) if (!discovered.includes(id)) discovered.push(id);
      return { version: 1, discovered, defeated };
    } catch (_) {
      return emptyHostileCodex();
    }
  }

  function saveHostileCodex() {
    try { localStorage.setItem(HOSTILE_CODEX_KEY, JSON.stringify(hostileCodexState)); }
    catch (_) { /* Blocked storage falls back to the in-memory session state. */ }
  }

  let hostileCodexState = loadHostileCodex();
  let hostileCodexReturnTo = 'title';

  function markHostileDiscovered(type, defeated = false) {
    if (!HOSTILE_CODEX_IDS.has(type)) return;
    let changed = false;
    if (!hostileCodexState.discovered.includes(type)) {
      hostileCodexState.discovered.push(type);
      changed = true;
    }
    if (defeated && !hostileCodexState.defeated.includes(type)) {
      hostileCodexState.defeated.push(type);
      changed = true;
    }
    if (changed) saveHostileCodex();
  }

  function playerBounds() {
    return Rules.arenaBounds(W, H, game.player?.radius || 15);
  }

  function resize() {
    const rect = shell.getBoundingClientRect();
    W = Math.max(320, rect.width);
    H = Math.max(320, rect.height);
    touchMode = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || W < 760;
    DPR = Rules.renderPixelRatio(W, H, window.devicePixelRatio || 1, 1.75, 8294400);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (game.player) {
      const bounds = playerBounds();
      game.player.x = clamp(game.player.x, bounds.minX, bounds.maxX);
      game.player.y = clamp(game.player.y, bounds.minY, bounds.maxY);
    }
    if (!input.mouse.inside) {
      input.mouse.x = W * 0.72;
      input.mouse.y = H * 0.48;
    }
    makeBackdrop();
    touchControls.style.display = touchMode && game.phase === 'playing' ? 'flex' : 'none';
    if (game.phase === 'playing') $('pauseMini').style.display = 'block';
  }

  function makeBackdrop() {
    const planet = getPlanetConfig();
    const palette = planet.palette;
    const amount = Math.round(clamp((W * H) / 8500, 70, 190));
    stars = Array.from({ length: amount }, (_, i) => {
      const z = 0.25 + Math.random() * 0.95;
      const hue = palette.starHue + (i % 7 === 0 ? 24 : (i % 9 === 0 ? -24 : 0));
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        z,
        r: Math.random() * 1.35 + 0.25,
        tw: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 5,
        hue,
        fillColor: `hsla(${hue},85%,${70 + z * 18}%,1)`
      };
    });
    nebulae = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 150 + Math.random() * 260,
      hue: palette.nebulaHues[i % palette.nebulaHues.length],
      alpha: 0.035 + Math.random() * 0.025,
      phase: Math.random() * 6.28
    }));
    backgroundLayer = document.createElement('canvas');
    backgroundLayer.width = Math.max(1, Math.ceil(W));
    backgroundLayer.height = Math.max(1, Math.ceil(H));
    const bg = backgroundLayer.getContext('2d');
    const gradient = bg.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75);
    gradient.addColorStop(0, palette.sky[0]);
    gradient.addColorStop(0.46, palette.sky[1]);
    gradient.addColorStop(1, palette.sky[2]);
    bg.fillStyle = gradient;
    bg.fillRect(0, 0, W, H);
    for (const n of nebulae) {
      const glow = bg.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      glow.addColorStop(0, `hsla(${n.hue},76%,58%,${n.alpha})`);
      glow.addColorStop(0.48, `hsla(${n.hue},70%,45%,${n.alpha * 0.45})`);
      glow.addColorStop(1, `hsla(${n.hue},70%,35%,0)`);
      bg.fillStyle = glow;
      bg.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
    }
    drawBackdropPlanet(bg, planet);
    bg.strokeStyle = 'rgba(150,190,230,.035)';
    bg.lineWidth = 1;
    const spacing = 66;
    for (let x = 0; x < W; x += spacing) { bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, H); bg.stroke(); }
    for (let y = 0; y < H; y += spacing) { bg.beginPath(); bg.moveTo(0, y); bg.lineTo(W, y); bg.stroke(); }
  }

  function drawBackdropPlanet(context, planet) {
    const radius = clamp(Math.min(W, H) * 0.17, 64, 126);
    const x = W * 0.82, y = H * 0.24;
    const surface = planet.palette.surface;
    context.save();
    context.globalAlpha = 0.32;
    if (planet.palette.rings) {
      context.save(); context.translate(x, y); context.rotate(-0.24);
      context.strokeStyle = planet.palette.glow; context.lineWidth = 13; context.globalAlpha = 0.12;
      context.beginPath(); context.ellipse(0, 0, radius * 1.72, radius * 0.42, 0, 0, Math.PI * 2); context.stroke();
      context.strokeStyle = '#d5efff'; context.lineWidth = 2; context.globalAlpha = 0.16;
      context.beginPath(); context.ellipse(0, 0, radius * 1.72, radius * 0.42, 0, 0, Math.PI * 2); context.stroke();
      context.restore();
    }
    context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.clip();
    const sphere = context.createRadialGradient(x - radius * 0.38, y - radius * 0.42, radius * 0.03, x, y, radius * 1.18);
    sphere.addColorStop(0, surface[0]); sphere.addColorStop(0.48, surface[1]); sphere.addColorStop(1, surface[2]);
    context.fillStyle = sphere; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    if (planet.palette.banded) {
      context.globalAlpha = 0.18; context.fillStyle = surface[0];
      for (let band = -3; band <= 3; band++) {
        context.beginPath(); context.ellipse(x, y + band * radius * 0.29, radius * 1.1, radius * 0.1, -0.18, 0, Math.PI * 2); context.fill();
      }
    } else {
      context.globalAlpha = 0.24;
      for (let crater = 0; crater < 7; crater++) {
        const cx = x + Math.sin(crater * 4.1 + 0.7) * radius * 0.64;
        const cy = y + Math.cos(crater * 3.2 + 1.4) * radius * 0.62;
        context.fillStyle = crater % 2 ? '#2c1422' : '#ffb06c';
        context.beginPath(); context.arc(cx, cy, radius * (0.035 + (crater % 3) * 0.018), 0, Math.PI * 2); context.fill();
      }
    }
    context.globalAlpha = 0.72;
    const shade = context.createLinearGradient(x - radius, y, x + radius, y);
    shade.addColorStop(0, 'rgba(2,6,18,.04)'); shade.addColorStop(0.52, 'rgba(2,6,18,.12)'); shade.addColorStop(1, 'rgba(2,6,18,.88)');
    context.fillStyle = shade; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.restore();
    context.save(); context.globalAlpha = 0.16; context.strokeStyle = planet.palette.glow; context.lineWidth = 2;
    context.beginPath(); context.arc(x, y, radius + 2, -Math.PI * 0.66, Math.PI * 0.66); context.stroke(); context.restore();
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function pointSegmentDistance(x, y, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared > 0 ? clamp(((x - x1) * dx + (y - y1) * dy) / lengthSquared, 0, 1) : 0;
    return Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t));
  }

  function addVolcanicFissure(x, y, stage = game.wave) {
    if (game.volcanicHazards.length >= MAX_VOLCANIC_HAZARDS) return false;
    const profile = Rules.volcanicFissureProfile(stage);
    const bounds = Rules.arenaBounds(W, H, profile.radius + 8);
    game.volcanicHazards.push({ x: clamp(x, bounds.minX, bounds.maxX), y: clamp(y, bounds.minY, bounds.maxY), radius: profile.radius, damage: profile.damage, state: 'warning', timer: profile.warning, activeDuration: profile.duration, cooldownDuration: profile.cooldown, hitPlayer: false });
    return true;
  }

  function addEnemyHazardSegment(x1, y1, x2, y2, damage = 6, life = 1.75) {
    if (Math.hypot(x2 - x1, y2 - y1) < 1.5) return;
    if (game.enemyHazards.length >= 110) game.enemyHazards.shift();
    game.enemyHazards.push({ x1, y1, x2, y2, radius: 8, damage, life, maxLife: life });
  }

  function compactLifetimeArray(items) {
    let write = 0;
    for (let read = 0; read < items.length; read++) {
      const item = items[read];
      if (item.life > 0) items[write++] = item;
    }
    items.length = write;
    return items;
  }
  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function rand(min, max) { return min + Math.random() * (max - min); }
  function angleTo(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }
  function wrapAngle(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }

  function sound(type = 'shot') {
    if (!settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContext) audioContext = new AudioCtx();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const now = audioContext.currentTime;
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const presets = {
        shot: [520, 260, 0.045, 'triangle', 0.045],
        hit: [180, 72, 0.14, 'sawtooth', 0.07],
        kill: [430, 760, 0.09, 'sine', 0.045],
        dash: [260, 920, 0.18, 'triangle', 0.055],
        pulse: [120, 520, 0.42, 'sine', 0.075],
        level: [420, 1040, 0.32, 'sine', 0.065],
        boss: [90, 170, 0.36, 'sawtooth', 0.06],
        storm: [180, 520, 0.42, 'triangle', 0.045],
        gravity: [150, 72, 0.48, 'sine', 0.04],
        win: [330, 990, 0.7, 'sine', 0.06]
      };
      const [from, to, duration, wave, volume] = presets[type] || presets.shot;
      osc.type = wave;
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(35, to), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(now); osc.stop(now + duration + 0.02);
    } catch (_) { /* Audio is an enhancement, never a requirement. */ }
  }

  function overlayFocusableControls() {
    return Array.from(modalContent.querySelectorAll(
      'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )).filter(element => element.getAttribute('aria-hidden') !== 'true');
  }

  function focusOverlayControls(direction = 'first') {
    overlay.setAttribute('aria-hidden', 'false');
    modalContent.setAttribute('role', 'dialog');
    modalContent.setAttribute('aria-modal', 'true');
    modalContent.setAttribute('aria-label', 'NOVA RELIC menu');
    modalContent.tabIndex = -1;
    const controls = overlayFocusableControls();
    const target = direction === 'last' ? controls[controls.length - 1] : controls[0];
    try { (target || modalContent).focus({ preventScroll: true }); }
    catch (_) { (target || modalContent).focus(); }
  }

  function focusNextOverlayControl(direction) {
    const controls = overlayFocusableControls();
    if (!controls.length) return;
    const currentIndex = controls.indexOf(document.activeElement);
    const nextIndex = currentIndex < 0
      ? (direction < 0 ? controls.length - 1 : 0)
      : (currentIndex + direction + controls.length) % controls.length;
    controls[nextIndex].focus();
  }

  function handleOverlayEscape() {
    if (game.phase === 'upgrade') return;
    const backIds = ['settingsBack', 'resumeButton', 'challengeBack', 'archiveBack', 'codexCloseButton', 'briefBack', 'planetBack'];
    for (const id of backIds) {
      const control = $(id);
      if (control && !control.disabled) { control.click(); return; }
    }
    if (game.phase === 'paused') resumeRun();
    else if (modalContent.classList.contains('planetPanel')) showTitle();
    else if (modalContent.classList.contains('codexPanel')) closeHostileCodex();
    else showTitle();
  }

  function handleOverlayKeyDown(event) {
    if (event.code === 'Escape') {
      event.preventDefault();
      handleOverlayEscape();
      return true;
    }
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.code)) {
      const active = document.activeElement;
      if (active === modalContent || active?.tagName === 'BUTTON' || active?.tagName === 'A') {
        event.preventDefault();
        if (event.code === 'Home') focusOverlayControls('first');
        else if (event.code === 'End') focusOverlayControls('last');
        else focusNextOverlayControl(event.code === 'ArrowUp' || event.code === 'ArrowLeft' ? -1 : 1);
        return true;
      }
    }
    if (event.code === 'Tab') {
      const controls = overlayFocusableControls();
      if (!controls.length) {
        event.preventDefault();
        modalContent.focus();
        return true;
      }
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !modalContent.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
        return true;
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
        return true;
      }
    }
    return false;
  }

  function setOverlay(html) {
    modalContent.innerHTML = html;
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    hud.style.display = 'none';
    $('bossHud').style.display = 'none';
    $('pauseMini').style.display = 'none';
    touchControls.style.display = 'none';
    focusOverlayControls();
  }

  function hideOverlay() {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    hud.style.display = 'block';
    $('pauseMini').style.display = 'block';
    touchControls.style.display = touchMode ? 'flex' : 'none';
    try { canvas.focus({ preventScroll: true }); } catch (_) { canvas.focus(); }
  }

  function applyMotionSettings() {
    document.body.classList.toggle('reduce-motion', settings.reduceMotion);
    if (settings.reduceMotion) { settings.shake = false; screenShake = 0; }
  }

  function closeHostileCodex() {
    if (hostileCodexReturnTo === 'atlas') showPlanetSelect();
    else showTitle();
  }


  function updateBossIntel(target, encounter, forcedAttackType) {
    const element = $('bossIntel');
    if (!element || !target) return;
    const attackType = forcedAttackType === undefined ? (target.attack?.type || null) : forcedAttackType;
    const readout = Rules.bossAttackReadout(game.planetId || 'nova-prime', encounter, target.kind, attackType, target.phase);
    if (!readout) { element.textContent = ''; return; }
    const state = forcedAttackType === 'split' ? 'active' : (target.attack?.state || 'tell');
    const prefix = attackType ? (state === 'tell' ? 'WARNING' : 'ACTIVE') : ('PHASE ' + target.phase);
    const text = attackType
      ? prefix + ' · ' + readout.attackName + ' // ' + readout.counterplay
      : prefix + ' READOUT // ' + readout.phaseCounterplay;
    if (element.textContent !== text) element.textContent = text;
  }

  function renderHostileCodexMarkup() {
    const catalog = Rules.planetEnemyCatalog();
    const uniqueHostileIds = new Set(catalog.flatMap(planet => planet.enemies.map(enemy => enemy.id)));
    const total = uniqueHostileIds.size;
    const discoveredCount = hostileCodexState.discovered.filter(id => uniqueHostileIds.has(id)).length;
    const sections = catalog.map(planet => {
      const entries = planet.enemies.map(enemy => {
        const discovered = hostileCodexState.discovered.includes(enemy.id);
        const defeated = hostileCodexState.defeated.includes(enemy.id);
        const tacticalIntel = discovered ? `
          <div class="codexEntryIntel">
            <span class="codexEntryElement" data-element="${enemy.element}">${enemy.element}</span>
            <span class="codexEntryThreat" data-threat="${enemy.threat}">DANGER 0${enemy.threat}</span>
          </div>
          <div class="codexEntryCounter"><b>COUNTERPLAY</b> ${enemy.counterplay}</div>` : '';
        return `
          <article class="codexEntry ${discovered ? 'isDiscovered' : 'isUnknown'}" data-hostile-codex="${enemy.id}">
            <div class="codexEntryMark">${discovered ? '✦' : '?'}</div>
            <div class="codexEntryCopy">
              <div class="codexEntryName">${discovered ? enemy.name : 'UNKNOWN HOSTILE'}</div>
              <div class="codexEntryRole">${discovered ? enemy.role : 'UNIDENTIFIED SIGNAL'}</div>
              <p>${discovered ? enemy.description : 'Encounter this hostile in the arena to identify its signature.'}</p>
              ${tacticalIntel}
            </div>
            <span class="codexEntryState">${defeated ? 'DEFEATED' : (discovered ? 'DISCOVERED' : 'LOCKED')}</span>
          </article>`;
      }).join('');
      const bossEntries = Rules.bossCodexIntel(planet.id).map(boss => `
        <article class="codexBossEntry">
          <div class="codexBossName">${boss.name}</div>
          <div class="codexBossSignature">${boss.encounter === 'midboss' ? 'MID-BOSS' : 'MAJOR BOSS'} · ${boss.signature}</div>
          <p>${boss.description}</p>
          ${boss.phaseCounterplay.map((hint, index) => `<div class="codexBossPhase"><b>PHASE 0${index + 1}</b> ${hint}</div>`).join('')}
        </article>`).join('');
      return `
        <section class="codexPlanet">
          <div class="codexPlanetHead"><h3>${planet.name}</h3><span>${planet.enemies.filter(enemy => hostileCodexState.discovered.includes(enemy.id)).length} / ${planet.enemies.length} IDENTIFIED</span></div>
          <div class="codexEntries">${entries}</div>
          <div class="codexBossBlock"><div class="codexBossBlockTitle">BOSS COMBAT INTELLIGENCE</div><div class="codexBossGrid">${bossEntries}</div></div>
        </section>`;
    }).join('');
    return `
      <div class="eyebrow">FIELD INTELLIGENCE // HOSTILE DATABASE</div>
      <h2 class="planetTitle">HOSTILE CODEX</h2>
      <p class="modalSub">Identify hostile species by encountering them in the arena. Defeated species receive a separate record. Shared species retain one identity across every world.</p>
      <div class="codexProgress"><span>DATABASE SYNCHRONIZED</span><b>${discoveredCount} / ${total} IDENTIFIED</b></div>
      <div class="codexPlanetGrid">${sections}</div>
      <div class="buttonRow codexFooter"><button class="secondaryBtn" id="codexCloseButton" type="button">RETURN</button></div>`;
  }

  function showHostileCodex(returnTo = 'title') {
    hostileCodexReturnTo = returnTo === 'atlas' ? 'atlas' : 'title';
    game.phase = 'title';
    modalContent.classList.remove('planetPanel', 'archivePanel');
    modalContent.classList.add('codexPanel');
    setOverlay(renderHostileCodexMarkup());
    $('codexCloseButton').addEventListener('click', closeHostileCodex);
  }


  function showPilotArchive() {
    modalContent.classList.remove('planetPanel', 'codexPanel', 'challengePanel');
    modalContent.classList.add('archivePanel');
    game.phase = 'title';
    overlay.classList.add('visible');
    hud.style.display = 'none';
    $('bossHud').style.display = 'none';
    $('pauseMini').style.display = 'none';
    touchControls.style.display = 'none';

    const totals = progressionProfileState.totals;
    const commendations = Rules.progressionCommendations(progressionProfileState, PILOT_PLANET_IDS);
    const worldCards = PLANETS.map(planet => {
      const record = progressionProfileState.planets[planet.id];
      return '<div class="controlItem"><b>' + planet.name + '</b><span>' +
        formatScore(record.bestScore) + ' BEST · ' + record.victories + '/' + record.runs +
        ' CLEARS/RUNS · STAGE ' + record.bestStage + '/' + planet.stages +
        ' · ' + record.totalKills + ' ELIMINATIONS</span></div>';
    }).join('');
    const medals = commendations.map(item =>
      '<span class="tag" title="' + item.description + '">' + item.name + ' · ' +
      (item.unlocked ? 'UNLOCKED' : item.progress + '/' + item.target) + '</span>'
    ).join('');
    const challengeRecent = expeditionChallengeRecordsState.recentRuns.length
      ? expeditionChallengeRecordsState.recentRuns.map(run => {
        const planet = getPlanetConfig(run.planetId);
        const challenge = Rules.expeditionChallengeProfile(run.challengeId);
        return '<div class="controlItem"><b>' + planet.name + ' · ' + challenge.name + '</b><span>' +
          (run.victory ? 'CAMPAIGN CLEARED' : 'RUN ENDED') + ' · STAGE ' + run.stage +
          ' · ' + formatScore(run.score) + ' CHALLENGE SCORE · BASE ' + formatScore(run.baseScore) + '</span></div>';
      }).join('')
      : '<div class="controlItem"><b>NO CHALLENGE RECORDS</b><span>Complete a non-standard expedition protocol to create the first record.</span></div>';
    const challengeBestScores = PLANETS.map(planet => {
      const scores = Rules.expeditionChallengeProfiles()
        .filter(profile => profile.id !== 'standard')
        .map(profile => {
          const best = expeditionChallengeRecordsState.bestScores[planet.id]?.[profile.id] || 0;
          return profile.name + ' · ' + formatScore(best);
        }).join(' / ');
      return '<div class="controlItem"><b>' + planet.name + '</b><span>' + scores + '</span></div>';
    }).join('');
    const recent = progressionProfileState.recentRuns.length
      ? progressionProfileState.recentRuns.map(run => {
        const planet = getPlanetConfig(run.planetId);
        const build = Rules.relicBuildProfile(run.build?.ranks || {});
        const synergyNames = build.synergies.map(item => item.name + ' — ' + item.description).join(' · ') || 'NO SYNERGY FORGED';
        return '<div class="controlItem"><b>' + planet.name + ' · ' +
          (run.victory ? 'CAMPAIGN CLEARED' : 'RUN ENDED') + '</b><span>STAGE ' +
          run.stage + ' · ' + formatScore(run.score) + ' SCORE · ' + run.kills +
          ' ELIMINATIONS · ' + build.name + ' · SYNERGIES: ' + synergyNames + '</span></div>';
      }).join('')
      : '<div class="controlItem"><b>NO RUNS RECORDED</b><span>Your first campaign result will appear here.</span></div>';

    setOverlay([
      '<div class="eyebrow">PILOT ARCHIVE // LOCAL RECORD</div>',
      '<h2 class="modalTitle">Your campaigns leave a trace.</h2>',
      '<p class="modalSub">Progress, world records and recent relic builds are saved in this browser. Commendations are milestones only; they never add combat stats or make a new run stronger.</p>',
      '<div class="resultStat"><div><span>TOTAL RUNS</span><b>' + totals.runs + '</b></div><div><span>CAMPAIGN CLEARS</span><b>' + totals.victories + '</b></div><div><span>BOSSES DEFEATED</span><b>' + totals.bossesDefeated + '</b></div></div>',
      '<h3 class="archiveHeading">WORLD RECORDS</h3><div class="controlGrid">' + worldCards + '</div>',
      '<h3 class="archiveHeading">COMMENDATIONS</h3><div class="tagRow archiveMedals">' + medals + '</div>',
      '<h3 class="archiveHeading">RECENT RUNS & BUILDS</h3><div class="controlGrid">' + recent + '</div>',
      '<h3 class="archiveHeading">CHALLENGE BEST SCORES</h3><div class="controlGrid">' + challengeBestScores + '</div>',
      '<h3 class="archiveHeading">EXPEDITION CHALLENGE RECORDS · ' + expeditionChallengeRecordsState.totals.runs + '</h3><div class="controlGrid">' + challengeRecent + '</div>',
      '<div class="buttonRow"><button class="secondaryBtn" id="archiveBack" type="button">BACK TO TITLE</button></div>',
      '<p class="archivePrivacy">LOCAL SAVE · NO ACCOUNT · NO NETWORK UPLOAD</p>'
    ].join(''));
    $('archiveBack').addEventListener('click', showTitle);
  }

  function showTitle() {
    modalContent.classList.remove('planetPanel', 'codexPanel', 'archivePanel', 'challengePanel');
    game.phase = 'title';
    overlay.classList.add('visible');
    hud.style.display = 'none';
    $('bossHud').style.display = 'none';
    $('pauseMini').style.display = 'none';
    touchControls.style.display = 'none';
    modalContent.innerHTML = `
      <div class="eyebrow">DISTRESS BEACON // PLANETARY NETWORK</div>
      <h1 class="titleLogo">NOVA<span class="slash">//</span>RELIC</h1>
      <p class="eyebrow" style="margin-top:9px;color:#b4c4e2">STARBREAK</p>
      <p class="subtitle">The relay is gone. The signal isn't. Four worlds are broadcasting distress signals. Choose a planet, survive its campaign, and silence what waits beneath its atmosphere.</p>
      <div class="tagRow"><span class="tag">4 PLAYABLE WORLDS</span><span class="tag">78 CAMPAIGN STAGES</span><span class="tag">24 PLANET-SPECIFIC ENEMIES</span><span class="tag">FOUR DISTINCT HOSTILE ROSTERS</span><span class="tag">ASCENSION UPDATE 3.3.11</span><span class="tag">OFFLINE READY</span></div>
      <div class="controlGrid">
        <div class="controlItem"><b>MOVE</b><span>W A S D / Arrow keys</span></div>
        <div class="controlItem"><b>AIM + FIRE</b><span>Mouse · hold left button. Press F to auto-aim and fire at the nearest target.</span></div>
        <div class="controlItem"><b>PHASE DASH</b><span>Space · brief invulnerability</span></div>
        <div class="controlItem"><b>RELIC PULSE</b><span>Q · charge by dealing damage</span></div>
        <div class="controlItem"><b>ARENA RELIC</b><span>E · interact when near a world device</span></div>
        <div class="controlItem"><b>GAMEPAD</b><span>Left stick move · right stick aim · RT fire · A dash · B pulse · X interact · Start pause</span></div>
      </div>
      <div class="buttonRow"><button class="primaryBtn" id="startButton" type="button">EXPLORE WORLDS ↗</button><button class="secondaryBtn" id="howButton" type="button">MISSION BRIEF</button><button class="secondaryBtn" id="settingsButton" type="button">SETTINGS</button></div>
      <div class="buttonRow codexLaunch"><button class="secondaryBtn" id="hostileCodexButton" type="button">HOSTILE CODEX</button><button class="secondaryBtn" id="pilotArchiveButton" type="button">PILOT ARCHIVE</button></div>
      <p style="font-size:9px;color:#7287b2;letter-spacing:.14em;margin:20px 0 0">PERSONAL BEST · ${formatScore(game.best)} · ${progressionProfileState.totals.runs} RUNS ARCHIVED LOCALLY</p>`;
    $('startButton').addEventListener('click', showPlanetSelect);
    $('howButton').addEventListener('click', showBrief);
    $('settingsButton').addEventListener('click', showSettings);
    $('hostileCodexButton').addEventListener('click', () => showHostileCodex('title'));
    $('pilotArchiveButton').addEventListener('click', showPilotArchive);
    overlay.setAttribute('aria-hidden', 'false');
    focusOverlayControls();
  }

  function planetCardMarkup(planet, index) {
    return `
      <article class="planetCard ${planet.visualClass}">
        <div class="planetScene">
          <div class="planetOrbit planetOrbitA"></div><div class="planetOrbit planetOrbitB"></div>
          <div class="planetBody"><span class="planetClouds"></span><span class="planetHighlight"></span></div>
          <span class="planetMoon"></span><span class="planetIndex">WORLD 0${index + 1}</span>
        </div>
        <div class="planetInfo">
          <div class="planetDesignation">${planet.designation}</div>
          <h3>${planet.name}</h3><p>${planet.description}</p>
          <div class="planetStats"><span><b>${planet.stages}</b> STAGES</span><span class="planetThreat threat-${planet.threat.toLowerCase()}">${planet.threat}</span></div>
          <button class="planetPlay" type="button" data-planet-play="${planet.id}">SELECT</button>
        </div>
      </article>`;
  }

  function renderPlanetSelect() {
    const visibleCount = W < 760 ? 2 : 3;
    const visible = PLANETS.slice(planetCarouselStart, planetCarouselStart + visibleCount);
    const from = planetCarouselStart + 1;
    const to = planetCarouselStart + visible.length;
    const lastStart = Math.max(0, PLANETS.length - 2);
    modalContent.innerHTML = `
      <div class="eyebrow">ORBITAL ATLAS // FOUR WORLDS ONLINE</div>
      <h2 class="planetTitle">Choose your destination.</h2>
      <p class="modalSub">Every planet has its own campaign length, hostile roster, atmosphere and threat rating. Select a world, then choose a challenge protocol or the unchanged standard campaign.</p>
      <div class="planetCarouselHead"><span>AVAILABLE CAMPAIGNS</span><b>${String(from).padStart(2, '0')}–${String(to).padStart(2, '0')} / 04</b></div>
      <div class="planetGrid">${visible.map((planet, offset) => planetCardMarkup(planet, planetCarouselStart + offset)).join('')}</div>
      <div class="planetNav">
        <button class="planetArrow" id="planetPrev" type="button" ${planetCarouselStart <= 0 ? 'disabled' : ''} aria-label="Previous planets">‹</button>
        <span>ORBITAL TRANSFER · 02 WORLDS PER SHIFT</span>
        <button class="planetArrow" id="planetNext" type="button" ${planetCarouselStart >= lastStart ? 'disabled' : ''} aria-label="Next planets">›</button>
      </div>
      <div class="buttonRow planetFooter"><button class="secondaryBtn" id="planetBack" type="button">BACK TO TITLE</button><button class="secondaryBtn" id="planetCodexButton" type="button">HOSTILE CODEX</button></div>`;
    $('planetPrev').addEventListener('click', () => { planetCarouselStart = Math.max(0, planetCarouselStart - 2); renderPlanetSelect(); });
    $('planetNext').addEventListener('click', () => { planetCarouselStart = Math.min(lastStart, planetCarouselStart + 2); renderPlanetSelect(); });
    $('planetBack').addEventListener('click', showTitle);
    $('planetCodexButton').addEventListener('click', () => showHostileCodex('atlas'));
    modalContent.querySelectorAll('[data-planet-play]').forEach(button => {
      button.addEventListener('click', () => showChallengeSelect(button.dataset.planetPlay));
    });
    focusOverlayControls();
  }


  function showChallengeSelect(planetId) {
    const planet = PLANETS.find(item => item.id === planetId);
    if (!planet) {
      showPlanetSelect();
      return;
    }
    game.phase = 'title';
    modalContent.classList.remove('planetPanel', 'archivePanel', 'codexPanel');
    modalContent.classList.add('challengePanel');
    setOverlay('');
    const profiles = Rules.expeditionChallengeProfiles();
    const cards = profiles.map(profile => {
      const bonus = Math.round((profile.scoreMultiplier - 1) * 100);
      const modifiers = profile.modifiers;
      const tags = [];
      if (modifiers.spawnRateMultiplier > 1) tags.push('16% FASTER SPAWNS');
      if (modifiers.playerHullMultiplier < 1) tags.push('25% LESS HULL');
      if (modifiers.playerShieldMultiplier < 1) tags.push('25% LESS SHIELD');
      if (modifiers.incomingDamageMultiplier > 1) tags.push('18% MORE INCOMING DAMAGE');
      if (!tags.length) tags.push('ORIGINAL CAMPAIGN RULES');
      return `
        <article class="challengeCard">
          <div class="challengeMeta"><span>${profile.tier}</span><b>${bonus ? '+' + bonus + '% RECORD BONUS' : 'BASELINE SCORE'}</b></div>
          <h3>${profile.name}</h3>
          <p>${profile.description}</p>
          <div class="tagRow challengeTags">${tags.map(tag => '<span class="tag">' + tag + '</span>').join('')}</div>
          <button class="challengeStart" type="button" data-challenge-start="${profile.id}">${profile.id === 'standard' ? 'START STANDARD' : 'ACTIVATE CHALLENGE'}</button>
        </article>`;
    }).join('');
    modalContent.innerHTML = `
      <div class="eyebrow">EXPEDITION PROTOCOL // ${planet.name}</div>
      <h2 class="modalTitle">Set the terms of survival.</h2>
      <p class="modalSub">Choose one protocol. Modifiers are fixed and shown before launch. Challenge bonuses are tracked separately and never alter the standard campaign record.</p>
      <div class="challengeGrid">${cards}</div>
      <div class="buttonRow challengeFooter"><button class="secondaryBtn" id="challengeBack" type="button">BACK TO WORLDS</button></div>`;
    $('challengeBack').addEventListener('click', showPlanetSelect);
    modalContent.querySelectorAll('[data-challenge-start]').forEach(button => {
      button.addEventListener('click', () => {
        selectedExpeditionChallengeId = button.dataset.challengeStart;
        startRun(planet.id, selectedExpeditionChallengeId);
      });
    });
    focusOverlayControls();
  }

  function showPlanetSelect() {
    modalContent.classList.remove('codexPanel', 'archivePanel', 'challengePanel');
    game.phase = 'title';
    planetCarouselStart = 0;
    setOverlay('');
    modalContent.classList.add('planetPanel');
    renderPlanetSelect();
  }

  function showBrief() {
    modalContent.classList.remove('planetPanel', 'challengePanel');
    game.phase = 'title';
    setOverlay(`
      <div class="eyebrow">PILOT FIELD MANUAL // 01</div>
      <h2 class="modalTitle">One pilot. Four worlds. No extraction.</h2>
      <p class="modalSub">You are viewing the field manual for ${getPlanetConfig().name}. This world contains ${getCampaignStageCount()} stages, a distinct hostile roster and a major boss at the campaign's final stage. Recover relic energy, adapt your build and survive the escalating encounters.</p>
      <div class="controlGrid">
        <div class="controlItem"><b>PLASMA</b><span>Hold mouse button to aim and fire. Press F or hold touch FIRE to auto-target; a gamepad's right stick aims and right trigger fires.</span></div>
        <div class="controlItem"><b>PHASE DASH</b><span>Space / DASH / gamepad A. A short burst of speed and temporary damage immunity.</span></div>
        <div class="controlItem"><b>RELIC PULSE</b><span>Q / PULSE / gamepad B. Charge it by dealing damage; detonates around your ship.</span></div>
        <div class="controlItem"><b>ARENA RELIC</b><span>E / INTERACT / gamepad X or the touch INTERACT button when close to the glowing device. Each world has one tactical effect per non-boss stage; it recharges after use.</span></div>
        <div class="controlItem"><b>EVOLVE</b><span>Collect cyan motes. Every level grants one of three upgrades.</span></div>
        <div class="controlItem"><b>THREATS</b><span>Amber artillery shots, meteor warning circles, and Rift Lancer lock-ons are telegraphed. Move before they land.</span></div>
        <div class="controlItem"><b>PILOT ARCHIVE</b><span>Every completed run records its world result, mission contracts and relic build locally. Commendations track milestones but provide no combat bonuses.</span></div>
        <div class="controlItem"><b>MISSION CONTRACTS</b><span>Stage 01 teaches survival. Other non-boss stages rotate elimination targets, purple data recovery, and relay defense. For defense, hold inside the marked ring while hostiles can damage the beacon. Complete a contract for bonus score; failure never blocks campaign progress. Boss stages keep their own encounters.</span></div>
        <div class="controlItem"><b>PLANET CONTRACTS</b><span>Optional side contracts appear on non-boss stages from Stage 02: scan Nova resonators, dash through Pyraxis vents, pulse Glaciera anchors, or channel inside Verdant-9 nests. Three markers per stage; complete all three for bonus score. These objectives never block stage or boss progression.</span></div>
        <div class="controlItem"><b>PLANETARY ARENA RELICS</b><span>From Stage 02, each non-boss stage has one optional world device: Nova's Rift Conduit damages nearby hostiles, Pyraxis' Caldera Vent ignites them, Glaciera's Cryo Lattice slows them, and Verdant-9's Spore Ward reduces incoming damage briefly. Approach and press E / INTERACT. Effects are temporary and recharge; boss stages remain clear.</span></div>
        <div class="controlItem"><b>ANOMALIES</b><span>Ion Storm lanes warn before lightning strikes. Gravity Wake slows hostiles and draws salvage. Rift Bloom rings expand around a rotating safe arc.</span></div>
        <div class="controlItem"><b>RIFT SIPHON</b><span>Stage 04 drain-beams are locked before firing. Dash out of the tether, punish its recovery window, and collect Pulse Cells.</span></div>
        <div class="controlItem"><b>RIFT HERALD</b><span>A shard commander intercepts you after Stage 03. Break its two attack patterns to continue.</span></div>
        <div class="controlItem"><b>WARDEN</b><span>Phase II begins below 50% health. Its final cross-lattice attack pattern starts below 25%.</span></div>
        <div class="controlItem"><b>NEW RELICS</b><span>Aegis Matrix strengthens shield recovery. Phase Echo adds damage to your dash.</span></div>
        <div class="controlItem"><b>RELIC SYNERGY PATHS</b><span>Pair Overclock ×2 with Chain Arc for ARC OVERDRIVE; Phase Weave with Phase Echo for PHASE STRIKER; Prismatic Pyre with Thermal Infusion for PRISMATIC ARTILLERY; or Aegis Matrix with Aegis Orbit for AEGIS BULWARK. Each path grants one fixed, capped bonus shown in your build report and Pilot Archive. Extra ranks do not multiply synergy bonuses.</span></div>
        <div class="controlItem"><b>EXPEDITION CHALLENGES</b><span>Choose Standard, Rift Pressure, Glass Frame or Deadly Signal before launch. Challenge modifiers are fixed and visible; their bonus scores are stored separately from normal campaign records.</span></div>
      </div>
      <div class="buttonRow"><button class="primaryBtn" id="briefStart" type="button">CHOOSE PLANET</button><button class="secondaryBtn" id="briefBack" type="button">BACK</button></div>`);
    $('briefStart').addEventListener('click', showPlanetSelect);
    $('briefBack').addEventListener('click', showTitle);
  }

  function showSettings(fromPause = false) {
    modalContent.classList.remove('planetPanel', 'challengePanel');
    const backAction = fromPause ? 'resume' : 'title';
    game.phase = fromPause ? 'paused' : 'title';
    setOverlay(`
      <div class="eyebrow">SYSTEM CONFIGURATION</div>
      <h2 class="modalTitle">Pilot settings</h2>
      <p class="modalSub">Audio, camera movement and motion reduction can be adjusted independently.</p>
      <div class="controlGrid">
        <div class="controlItem"><b>SOUND</b><span>${settings.sound ? 'Synthesized effects enabled' : 'Effects muted'}</span><button class="secondaryBtn" id="soundToggle" type="button" aria-pressed="${settings.sound}" style="margin-top:12px;width:100%">${settings.sound ? 'MUTE SOUND' : 'ENABLE SOUND'}</button></div>
        <div class="controlItem"><b>SCREEN SHAKE</b><span>${settings.reduceMotion ? 'Suppressed by reduced-motion mode' : (settings.shake ? 'Impact feedback enabled' : 'Camera remains steady')}</span><button class="secondaryBtn" id="shakeToggle" type="button" aria-pressed="${settings.shake}" ${settings.reduceMotion ? 'disabled' : ''} style="margin-top:12px;width:100%">${settings.reduceMotion ? 'DISABLED BY REDUCED MOTION' : (settings.shake ? 'DISABLE SHAKE' : 'ENABLE SHAKE')}</button></div>
        <div class="controlItem"><b>REDUCED MOTION</b><span>${settings.reduceMotion ? 'Camera shake and interface transitions are suppressed' : 'Standard motion feedback is enabled'}</span><button class="secondaryBtn" id="motionToggle" type="button" aria-pressed="${settings.reduceMotion}" style="margin-top:12px;width:100%">${settings.reduceMotion ? 'ALLOW MOTION' : 'REDUCE MOTION'}</button></div>
        <div class="controlItem"><b>INPUT SUPPORT</b><span>Keyboard, mouse, pen, touch controls and standard-mapped gamepads are supported where the browser exposes them.</span></div>
      </div>
      <div class="buttonRow"><button class="primaryBtn" id="settingsBack" type="button">${backAction === 'resume' ? 'RESUME RUN' : 'BACK TO TITLE'}</button></div>`);
    $('soundToggle').addEventListener('click', () => { settings.sound = !settings.sound; showSettings(fromPause); if (settings.sound) sound('level'); });
    $('shakeToggle').addEventListener('click', () => { settings.shake = !settings.shake; showSettings(fromPause); });
    $('motionToggle').addEventListener('click', () => { settings.reduceMotion = !settings.reduceMotion; applyMotionSettings(); showSettings(fromPause); });
    $('settingsBack').addEventListener('click', () => { if (fromPause) resumeRun(); else showTitle(); });
  }

  function formatScore(value) { return Math.max(0, Math.floor(value)).toString().padStart(6, '0'); }

  function createPlayer() {
    return {
      x: W * 0.5, y: H * 0.59, previousX: W * 0.5, previousY: H * 0.59, vx: 0, vy: 0, angle: -Math.PI / 2,
      hp: 100, maxHp: 100, shield: 60, maxShield: 60, shieldRegen: 4.5,
      speed: 270, radius: 15,
      fireInterval: 0.14, fireTimer: 0, bulletDamage: 34, pierce: 0, shotCount: 0,
      dashCooldown: 2.6, dashTimer: 0, dashWait: 0, dashVector: { x: 0, y: -1 }, invuln: 0,
      pulse: 0, pulseMax: 100, pulseBonus: 0, dashDamage: 0, dashHitTargets: [],
      guardOrbs: 0, guardTimers: [0, 0],
      xp: 0, level: 1, xpNext: Rules.xpThreshold(1),
      magnet: 1, magnetStrength: 0, drones: 0, droneTimer: 0, chain: 0,
      overdrive: 0, hullRegen: 0, stunTimer: 0, pyreTimer: 2.5,
      upgrades: Object.create(null),
      relicSynergies: Rules.relicSynergyProfile({}).modifiers,
      lastMove: { x: 0, y: -1 },
      verdantMotionBias: 0,
      verdantLastDodgeSide: 0,
      verdantDodgeRhythm: 0,
      verdantLastDashTimingBand: -1,
      verdantDashTimingScore: 0,
      hitFlash: 0,
      timeSinceHit: 0,
      chillTimer: 0,
      chillStacks: 0,
      rootTimer: 0,
      burnTimer: 0,
      burnTickTimer: 0,
      burnDamage: 0,
      fireHazardCooldown: 0
    };
  }

  function startRun(planetId = game.planetId, challengeId = selectedExpeditionChallengeId) {
    game.planetId = PLANETS.some(planet => planet.id === planetId) ? planetId : PLANETS[0].id;
    game.challenge = Rules.expeditionChallengeProfile(challengeId);
    selectedExpeditionChallengeId = game.challenge.id;
    modalContent.classList.remove('planetPanel', 'archivePanel', 'codexPanel', 'challengePanel');
    makeBackdrop();
    runtimeFault = null;
    sound('level');
    game.phase = 'playing';
    game.wave = 1;
    game.waveMode = 'assault';
    game.waveTimer = Rules.stageDuration(1);
    game.breather = 0;
    game.spawnTimer = 0.7;
    game.spawnedThisWave = 0;
    game.elapsed = 0;
    game.score = 0;
    game.kills = 0;
    game.bossesDefeated = 0;
    game.missionClears = 0;
    game.missionFailures = 0;
    game.shards = 0;
    game.combo = 1;
    game.comboCount = 0;
    game.comboTimer = 0;
    game.survivalPointsTimer = 0;
    game.player = createPlayer();
    const challengeModifiers = game.challenge.modifiers;
    game.player.maxHp = Math.max(1, Math.round(game.player.maxHp * challengeModifiers.playerHullMultiplier));
    game.player.hp = game.player.maxHp;
    game.player.maxShield = Math.max(0, Math.round(game.player.maxShield * challengeModifiers.playerShieldMultiplier));
    game.player.shield = game.player.maxShield;
    game.mission = null;
    beginStageMission();
    game.enemies = [];
    game.bullets = [];
    game.enemyBullets = [];
    game.pickups = [];
    game.particles = [];
    game.enemyHazards = [];
    game.volcanicHazards = [];
    game.meteors = [];
    game.rings = [];
    game.floaters = [];
    game.boss = null;
    game.herald = null;
    game.heraldDefeated = false;
    game.weather = null;
    game.weatherCooldown = 6;
    frameAccumulator = 0;
    game.pendingLevels = 0;
    game.bossWasSpawned = false;
    game.bossRewardRemaining = 0;
    game.bossRewardTarget = null;
    game.upgradeContext = 'level';
    game.upgradeSelectionLocked = false;
    game.runStartTime = performance.now();
    screenShake = 0;
    input.keys.clear();
    input.mouse.down = false;
    input.touchFire = false;
    input.touchMove.x = 0; input.touchMove.y = 0; input.touchMove.active = false;
    hideOverlay();
    hud.style.display = 'block';
    $('bossHud').style.display = 'none';
    $('pauseMini').style.display = 'block';
    touchMode = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || W < 760;
    touchControls.style.display = touchMode ? 'flex' : 'none';
    updateHUD(true);
    showToast(`${getPlanetConfig().name} · STAGE 01 · SIGNAL LOCKED`);
    lastFrame = performance.now();
  }

  function clearHeldInput() {
    input.keys.clear();
    input.mouse.down = false;
    input.touchFire = false;
    input.touchMove.active = false;
    input.touchMove.pointerId = null;
    input.touchMove.x = 0;
    input.touchMove.y = 0;
    input.gamepad.moveX = 0; input.gamepad.moveY = 0;
    input.gamepad.aimX = 0; input.gamepad.aimY = 0; input.gamepad.aimActive = false; input.gamepad.fire = false;
    const knob = $('joyKnob');
    if (knob) knob.style.transform = 'translate(0,0)';
  }

  function pauseRun() {
    if (game.phase !== 'playing') return;
    clearHeldInput();
    game.phase = 'paused';
    setOverlay(`
      <div class="eyebrow">RUN SUSPENDED // PILOT LINK STABLE</div>
      <h2 class="modalTitle">Hold position.</h2>
      <p class="modalSub">The rift is still moving. Your run is paused until you return to the field.</p>
      <div class="resultStat"><div><span>STAGE</span><b>${String(game.wave).padStart(2, '0')} / 25</b></div><div><span>RUN SCORE</span><b>${formatScore(game.score)}</b></div><div><span>ELIMINATIONS</span><b>${game.kills}</b></div></div>
      <div class="buttonRow"><button class="primaryBtn" id="resumeButton" type="button">RESUME RUN ↗</button><button class="secondaryBtn" id="pauseSettings" type="button">SETTINGS</button><button class="secondaryBtn" id="quitButton" type="button">ABORT RUN</button></div>`);
    $('resumeButton').addEventListener('click', resumeRun);
    $('pauseSettings').addEventListener('click', () => showSettings(true));
    $('quitButton').addEventListener('click', showTitle);
  }

  function resumeRun() {
    if (game.phase !== 'paused') return;
    game.phase = 'playing';
    hideOverlay();
    lastFrame = performance.now();
  }

  function endRun(victory) {
    if (game.phase !== 'playing') return;
    if (game.mission?.active) completeStageMission(false, victory ? 'CAMPAIGN CLOSED' : 'PILOT LOST');
    game.phase = victory ? 'victory' : 'defeat';
    input.mouse.down = false;
    input.touchFire = false;
    $('bossHud').style.display = 'none';
    if (victory) {
      game.score += 5000 + Math.max(0, Math.floor(game.player.hp)) * 8 + game.shards * 500;
      sound('win');
      game.shards = 5;
      showToast(`${getPlanetConfig().name} · CAMPAIGN CLEARED`);
      addBurst(game.player.x, game.player.y, '#8bf9ff', 80, 380);
    } else {
      sound('hit');
      addBurst(game.player.x, game.player.y, '#ff829f', 52, 300);
    }
    if (game.score > game.best) {
      game.best = game.score;
      saveBest();
    }
    const build = Rules.relicBuildProfile(game.player?.upgrades || {});
    progressionProfileState = Rules.recordProgressionRun(progressionProfileState, {
      planetId: game.planetId, victory, score: game.score, stage: game.wave, kills: game.kills,
      bossesDefeated: game.bossesDefeated, missionClears: game.missionClears,
      missionFailures: game.missionFailures, upgrades: game.player?.upgrades || {}, timestamp: Date.now()
    }, PILOT_PLANET_IDS);
    saveProgressionProfile();
    const challengeProfile = game.challenge || Rules.expeditionChallengeProfile('standard');
    const challengeScore = challengeProfile.id === 'standard'
      ? null
      : Rules.expeditionChallengeScore(challengeProfile.id, game.score);
    if (challengeScore !== null) {
      expeditionChallengeRecordsState = Rules.recordExpeditionChallengeRun(expeditionChallengeRecordsState, {
        planetId: game.planetId, challengeId: challengeProfile.id, victory,
        baseScore: game.score, stage: game.wave, timestamp: Date.now()
      }, PILOT_PLANET_IDS);
      saveExpeditionChallengeRecords();
    }
    const challengeResultMarkup = challengeScore === null ? '' : `
      <div class="resultBuild">
        <div class="eyebrow">EXPEDITION CHALLENGE // ${challengeProfile.name}</div>
        <p>Challenge record score: <b>${formatScore(challengeScore)}</b> · Base campaign score: ${formatScore(game.score)} · ${Math.round((challengeProfile.scoreMultiplier - 1) * 100)}% record bonus.</p>
      </div>`;
    const buildReport = buildReportMarkup(build);
    const contractText = game.missionClears + ' SECURED · ' + game.missionFailures + ' FAILED';
    setOverlay(`
      <div class="eyebrow">${victory ? 'ANOMALY CONTAINED // SIGNAL RESTORED' : 'PILOT LINK LOST // FRAME DISABLED'}</div>
      <h2 class="titleLogo" style="font-size:clamp(34px,6vw,54px);color:${victory ? '#8cf8ff' : '#ff9ab2'}">${victory ? 'STARBREAK' : 'RIFTBOUND'}</h2>
      <p class="subtitle">${victory ? 'The relay wakes. Five relic shards lock into the core, and the signal finally has an answer.' : 'The frame goes dark, but the salvage log survives. Recalibrate and take another route through the rift.'}</p>
      <div class="resultStat"><div><span>FINAL SCORE</span><b>${formatScore(game.score)}</b></div><div><span>BEST SCORE</span><b>${formatScore(game.best)}</b></div><div><span>ELIMINATIONS</span><b>${game.kills}</b></div></div>
      ${challengeResultMarkup}
      ${buildReport}
      <p class="buildFooter">MISSION CONTRACTS · ${contractText} · BOSSES DEFEATED · ${game.bossesDefeated}</p>
      <div class="buttonRow"><button class="primaryBtn" id="againButton" type="button">${victory ? 'RUN IT AGAIN ↗' : 'RETRY SEQUENCE ↗'}</button><button class="secondaryBtn" id="resultArchive" type="button">PILOT ARCHIVE</button><button class="secondaryBtn" id="resultTitle" type="button">MAIN MENU</button></div>`);
    $('againButton').addEventListener('click', startRun);
    $('resultArchive').addEventListener('click', showPilotArchive);
    $('resultTitle').addEventListener('click', showTitle);
  }

  function showToast(text, duration = 1.6) {
    toastText = text;
    toastTimer = duration;
    $('toast').textContent = text;
    $('toast').classList.add('show');
  }

  function openUpgrade(context = 'level', preserveSelectionLock = false) {
    if (game.phase !== 'playing') return;
    if (!preserveSelectionLock) game.upgradeSelectionLocked = false;
    game.phase = 'upgrade';
    game.upgradeContext = context;
    game.player.fireTimer = Math.max(game.player.fireTimer, 0.25);
    const pool = UPGRADE_CARDS.filter(card => {
      const count = game.player.upgrades[card.key] || 0;
      if (card.key === 'drones') return game.player.drones < 4;
      if (card.key === 'prism') return game.player.pierce < 4;
      if (card.key === 'chain') return game.player.chain < 3;
      if (card.key === 'overclock') return count < 7;
      if (card.key === 'phase') return count < 5;
      if (card.key === 'magnet') return count < 5;
      if (card.key === 'critical') return count < 4;
      if (card.key === 'longshot') return count < 5;
      if (card.key === 'pyre') return count < Rules.pyreMaxStacks();
      if (card.key === 'hull') return count < 6;
      if (card.key === 'aegis') return count < 4;
      if (card.key === 'phaseEcho') return count < 3;
      if (card.key === 'fireDamage') return count < 5;
      if (card.key === 'aegisOrbit') return game.player.guardOrbs < 2;
      return count < 5;
    });
    game.upgradeOptions = shuffle(pool).slice(0, Math.min(3, pool.length));
    if (!game.upgradeOptions.length) {
      if (context === 'boss') {
        completeBossReward();
      } else {
        game.pendingLevels = 0;
        game.upgradeContext = 'level';
        game.upgradeSelectionLocked = false;
        game.phase = 'playing';
        hideOverlay();
        updateHUD(true);
        showToast('ALL AVAILABLE RELICS INTEGRATED');
      }
      return;
    }
    const bossReward = context === 'boss';
    const activeSynergyIds = new Set(Rules.relicSynergyProfile(game.player.upgrades).active.map(item => item.id));
    const pickNumber = BOSS_REWARD_PICKS - game.bossRewardRemaining + 1;
    setOverlay(`
      <div class="eyebrow">${bossReward ? `BOSS RELIC // PICK ${pickNumber} OF ${BOSS_REWARD_PICKS}` : `RELIC SYNCHRONIZATION // LEVEL ${String(game.player.level).padStart(2, '0')}`}</div>
      <h2 class="modalTitle">${bossReward ? 'Claim your boss relic.' : 'Choose your evolution.'}</h2>
      <p class="modalSub">${bossReward ? 'A boss reward does not consume XP or increase your level. Choose one upgrade; two picks are awarded for every boss.' : 'One system can be integrated now. The simulation is paused while the relic core recalibrates.'}</p>
      <div class="upgradeGrid" id="upgradeGrid">${game.upgradeOptions.map((card, i) => {
        const description = card.key === 'pyre'
          ? Rules.pyreUpgradeDescription(game.player.upgrades.pyre || 0)
          : card.desc;
        const projectedRanks = { ...game.player.upgrades, [card.key]: (game.player.upgrades[card.key] || 0) + 1 };
        const synergyToForge = Rules.relicSynergyProfile(projectedRanks).active.find(item => !activeSynergyIds.has(item.id));
        return `
        <button class="upgradeCard" data-upgrade="${card.key}" type="button">
          <span class="upgradeIcon">${card.icon}</span>
          <span><strong>${card.name}</strong><p>${description}</p></span>
          <small>${i + 1} · ${card.rarity}${synergyToForge ? ' · FORGES ' + synergyToForge.name + ' — ' + synergyToForge.description : ''}</small>
        </button>`;
      }).join('')}</div>
      <p style="font-size:8px;color:#7288b5;letter-spacing:.17em;margin:18px 0 0">PRESS 1 / 2 / 3 OR SELECT A CARD</p>`);
    const buttons = Array.from(modalContent.querySelectorAll('[data-upgrade]'));
    buttons.forEach(button => {
      button.disabled = game.upgradeSelectionLocked;
      button.addEventListener('click', () => chooseUpgrade(button.dataset.upgrade));
    });
    if (game.upgradeSelectionLocked) {
      setTimeout(() => {
        if (game.phase !== 'upgrade' || game.upgradeContext !== context || !game.upgradeSelectionLocked) return;
        game.upgradeSelectionLocked = false;
        buttons.forEach(button => { button.disabled = false; });
      }, 260);
    }
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function chooseUpgrade(key) {
    if (!Rules.canChooseUpgrade(game.phase, game.upgradeSelectionLocked, key, game.upgradeOptions)) return;
    game.upgradeSelectionLocked = true;
    modalContent.querySelectorAll('[data-upgrade]').forEach(button => { button.disabled = true; });
    const p = game.player;
    const previousSynergyIds = new Set(Rules.relicSynergyProfile(p.upgrades).active.map(item => item.id));
    const effect = Rules.upgrade(key);
    const previousPyreRank = p.upgrades.pyre || 0;
    p.upgrades[key] = (p.upgrades[key] || 0) + 1;
    const updatedSynergyProfile = Rules.relicSynergyProfile(p.upgrades);
    p.relicSynergies = updatedSynergyProfile.modifiers;
    const newlyForgedSynergy = updatedSynergyProfile.active.find(item => !previousSynergyIds.has(item.id)) || null;
    if (key === 'overclock') p.fireInterval = Math.max(0.065, p.fireInterval * effect.fireRate);
    if (key === 'prism') p.pierce = Math.min(4, p.pierce + effect.pierce);
    if (key === 'drones') p.drones = Math.min(4, p.drones + effect.drones);
    if (key === 'phase') p.dashCooldown = Math.max(1.25, p.dashCooldown * effect.dashCooldown);
    if (key === 'hull') { p.maxHp += effect.maxHp; p.hp = Math.min(p.maxHp, p.hp + effect.heal); }
    if (key === 'magnet') {
      p.magnet *= effect.magnet;
      p.magnetStrength = Rules.magnetPullStrength(p.upgrades.magnet);
    }
    if (key === 'chain') p.chain = Math.min(3, p.chain + effect.chain);
    if (key === 'pulse') p.pulseBonus = Math.min(3, p.pulseBonus + 1);
    if (key === 'aegis') { p.maxShield += effect.shieldMax; p.shield = Math.min(p.maxShield, p.shield + effect.shieldRestore); p.shieldRegen += effect.shieldRegen; }
    if (key === 'phaseEcho') p.dashDamage = Math.min(132, p.dashDamage + effect.dashDamage);
    if (key === 'aegisOrbit') p.guardOrbs = Math.min(2, p.guardOrbs + effect.guardOrbs);
    if (key === 'pyre') {
      const nextCooldown = Rules.pyreCooldown(p.upgrades.pyre);
      if (previousPyreRank === 0) p.pyreTimer = nextCooldown;
      else p.pyreTimer = Math.min(p.pyreTimer, nextCooldown);
    }
    sound('level');
    addBurst(p.x, p.y, key === 'pyre' ? '#ff9bd4' : '#8af5ff', 22, 170);
    const integratedMessage = newlyForgedSynergy
      ? `RELIC SYNERGY FORGED // ${newlyForgedSynergy.name}: ${newlyForgedSynergy.description}`
      : key === 'pyre'
        ? `PRISMATIC PYRE ${p.upgrades.pyre}/${Rules.pyreMaxStacks()} · ${Rules.pyreUpgradeDescription(p.upgrades.pyre)}`
        : `${effect.label.toUpperCase()} INTEGRATED`;
    showToast(integratedMessage, newlyForgedSynergy || key === 'pyre' ? 2.8 : 1.6);

    if (game.upgradeContext === 'boss') {
      game.bossRewardRemaining = Math.max(0, game.bossRewardRemaining - 1);
      if (game.bossRewardRemaining > 0) {
        game.phase = 'playing';
        openUpgrade('boss', true);
        return;
      }
      completeBossReward();
      return;
    }

    if (game.pendingLevels > 0) game.pendingLevels--;
    game.upgradeContext = 'level';
    game.upgradeSelectionLocked = false;
    game.phase = 'playing';
    hideOverlay();
    updateHUD(true);
    if (game.pendingLevels > 0) {
      setTimeout(() => { if (game.phase === 'playing') openUpgrade('level'); }, 140);
    }
  }

  function completeBossReward() {
    const target = game.bossRewardTarget;
    game.bossRewardRemaining = 0;
    game.bossRewardTarget = null;
    game.upgradeContext = 'level';
    game.upgradeSelectionLocked = false;
    game.phase = 'playing';
    hideOverlay();
    updateHUD(true);
    if (target === 'final' || game.wave >= getCampaignStageCount()) {
      endRun(true);
      return;
    }
    showToast('BOSS RELICS CLAIMED · TWO SYSTEMS INTEGRATED');
    if (game.pendingLevels > 0) {
      setTimeout(() => { if (game.phase === 'playing') openUpgrade('level'); }, 140);
    }
  }

  function gainXP(amount) {
    const p = game.player;
    if (!p) return;
    p.xp += amount;
    let levels = 0;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level++;
      p.xpNext = Rules.xpThreshold(p.level);
      levels++;
    }
    if (levels) {
      game.pendingLevels += levels;
      if (game.phase === 'playing') openUpgrade();
    }
  }

  const PLANETARY_ENEMY_TELEGRAPH_DASH = [7, 6];
  const PLANETARY_ENEMY_RENDER_TYPES = new Set(Rules.planetaryEnemyTypes());
  const PLANETARY_ENEMY_RUNTIME_PROFILES = Object.freeze(Object.fromEntries(
    Rules.planetaryEnemyTypes().map(type => [type, Rules.planetaryEnemyProfile(type)])
  ));
  const PLANETARY_ENEMY_ACTIVE_CAPS = Object.freeze({
    riftReaver: 1, prismSentry: 1, echoStalker: 2, foldMarauder: 1, voidHarrier: 1,
    slagBurrower: 1, emberBomber: 2, obsidianReaver: 1, ventCaller: 1, ashMason: 1,
    frostHowler: 1, crystalMason: 1, mirrorStag: 2, snowSeer: 1, avalancheManta: 1,
    vinePouncer: 2, pollenHexer: 1, seedMortar: 1, mycelialOracle: 1, thornTitan: 1,
    riftArchivist: 1, pyroclastCourier: 1, hailScribe: 1, mycelialBloom: 1
  });

  const STANDARD_ENEMY_ACTIVE_CAPS = Object.freeze({
    embercoil: 2, phaseWraith: 3, shardcaster: 2, magmaMortar: 1,
    fissureSower: 2, thornback: 2, sporeWeaver: 2, relay: 1,
    riftConductor: 2, nullAnchor: 1, ashwing: 2, basaltBulwark: 1,
    cryoSapper: 1, auroraLancer: 1, rootweaver: 2, bloomBroodmother: 1
  });

  const ENEMY_SPAWN_ACTIVE_CAPS = Object.freeze({
    ...PLANETARY_ENEMY_ACTIVE_CAPS,
    ...STANDARD_ENEMY_ACTIVE_CAPS
  });

  function spawnEnemy() {
    if (game.enemies.length >= MAX_ENEMIES) return;
    const wave = game.wave;
    let types = Rules.planetEnemyTypes(game.planetId, wave).filter(type => type !== 'sporeling');
    if (!types.length) types = ['skitter', 'hunter'];
    if (wave === 1 && game.spawnedThisWave % 4 === 3) types = [types[0]];
    const activeRoster = Rules.activeEnemyRoster(game.enemies);
    const activeTypes = activeRoster.byType;
    types = types.filter(type => {
      const cap = ENEMY_SPAWN_ACTIVE_CAPS[type];
      return !cap || (activeTypes[type] || 0) < cap;
    });
    if (!types.length) return;
    types = Rules.planetarySpecialSpawnTypes(game.planetId, types, wave, game.spawnedThisWave, activeTypes);
    const encounterPlan = Rules.planetEncounterPlan(game.planetId, wave, game.spawnedThisWave, types, activeTypes);
    if (encounterPlan) types = encounterPlan.types;
    if (!types.length) return;
    const type = types[Math.floor(Math.random() * types.length)];
    const side = Math.floor(Math.random() * 4);
    const margin = 38;
    let x, y;
    if (side === 0) { x = rand(0, W); y = -margin; }
    else if (side === 1) { x = W + margin; y = rand(0, H); }
    else if (side === 2) { x = rand(0, W); y = H + margin; }
    else { x = -margin; y = rand(0, H); }
    const rank = Rules.enemyRankForSpawn(wave, game.spawnedThisWave, activeRoster.elite, activeRoster.hero);
    const stats = Rules.enemyStats(type, wave, rank, getPlanetConfig().difficulty);
    const ricochetAngle = angleTo({ x, y }, game.player) + rand(-0.7, 0.7);
    const renderStyle = createEnemyRenderStyle(type, stats.elite, stats.hero);
    game.enemies.push({
      id: Math.random().toString(36).slice(2), type, x, y,
      vx: type === 'ricochet' || type === 'embercoil' ? Math.cos(ricochetAngle) * stats.speed * 1.35 : 0,
      vy: type === 'ricochet' || type === 'embercoil' ? Math.sin(ricochetAngle) * stats.speed * 1.35 : 0,
      hp: stats.hp, maxHp: stats.hp, speed: stats.speed,
      radius: stats.radius, damage: stats.damage, score: stats.score, xp: stats.xp,
      rank, elite: stats.elite, hero: stats.hero,
      eliteTrait: stats.elite ? Rules.eliteTraitProfile(game.planetId, type, game.spawnedThisWave) : null,
      eliteTraitState: 'cooldown', eliteTraitCooldown: rand(2.0, 3.1), eliteTraitTell: 0, eliteTraitActive: 0,
      eliteTraitAngle: 0, eliteTraitVX: 0, eliteTraitVY: 0, eliteTraitTravelled: 0, eliteTraitTargetX: x, eliteTraitTargetY: y,
      renderColor: renderStyle.color, glowColor: renderStyle.glowColor,
      heroShield: stats.heroShieldMax, heroShieldMax: stats.heroShieldMax, heroShieldDelay: 0, heroShieldRegen: 8,
      shieldHp: stats.shieldHp || 0, shieldMax: stats.shieldHp || 0, shieldRegen: stats.shieldRegen || 0, shieldRegenDelay: 0,
      phase: Math.random() * 7, attackTimer: rand(0.7, 1.6), tell: 0,
      lancerState: type === 'lancer' ? 'stalk' : null, lancerTimer: rand(1.2, 1.9), dashTimer: 0, dashVX: 0, dashVY: 0,
      siphonState: type === 'siphon' ? 'stalk' : null, siphonTimer: rand(2.2, 3.1), siphonHitTimer: 0, siphonAngle: 0,
      frostPulseTimer: rand(2.7, 3.5), frostPulseTell: 0,
      shardcasterTell: 0, shardcasterTimer: rand(1.5, 2.4), shardcasterAngle: 0,
      mortarTell: 0, mortarTimer: rand(1.35, 1.85), mortarAngle: 0,
      fissureTell: 0, fissureTimer: rand(2.5, 3.2), fissureTargetX: x, fissureTargetY: y,
      thornTell: 0, thornTimer: rand(1.65, 2.2), thornAngle: 0,
      sporeTell: 0, sporeTimer: rand(1.8, 2.5), sporeAngle: 0,
      relayTell: 0, relayTimer: rand(1.8, 2.5), relayTargetId: null,
      relayShielded: false, relayShieldTimer: 0,
      phaseShotTimer: rand(1.7, 2.2), phaseShotTell: 0, phaseShotAngle: 0,
      phaseShiftTell: 0, phaseShiftStarted: false, phaseShiftUsed: false, phaseInvuln: 0,
      evadeTimer: 0, evadeCooldown: rand(0.35, 0.8), evadeVX: 0, evadeVY: 0,
      flash: 0, slow: 0, contactTimer: 0, dead: false, spin: Math.random() * Math.PI * 2,
      orbitDirection: Math.random() < 0.5 ? -1 : 1, orbitTimer: rand(1.8, 3.2), trailTimer: 0,
      trailX: x, trailY: y,
      sniperTell: 0, ricochetTrailTimer: 0,
      conductorTell: 0, conductorTimer: rand(2.1, 2.8), conductorAngle: 0,
      anchorTell: 0, anchorTimer: rand(3.8, 4.8), anchorX: x, anchorY: y, anchorActive: 0, anchorHitTimer: 0,
      ashwingState: type === 'ashwing' ? 'stalk' : null, ashwingTimer: rand(2.5, 3.3), ashwingTell: 0, ashwingAngle: 0, ashwingDashTimer: 0, ashwingVX: 0, ashwingVY: 0, ashwingTrailTimer: 0,
      guardTell: 0, guardTimer: rand(3.1, 4.1), guardActive: 0, guardAngle: 0,
      mineTell: 0, mineTimer: rand(3.4, 4.2), mineX: x, mineY: y,
      auroraState: type === 'auroraLancer' ? 'stalk' : null, auroraTell: 0, auroraTimer: rand(2.6, 3.4), auroraDashTimer: 0, auroraDashVX: 0, auroraDashVY: 0, auroraAngle: 0,
      rootTell: 0, rootTimer: rand(3.2, 4), rootX1: x, rootY1: y, rootX2: x, rootY2: y,
      broodTimer: rand(4.8, 5.8),
      planetaryTimer: rand(1.7, 2.8), planetaryTell: 0, planetaryState: 'stalk',
      planetaryAngle: 0, planetaryAngle2: 0, planetaryTargetX: x, planetaryTargetY: y,
      planetaryOriginX: x, planetaryOriginY: y, planetaryTimer2: 0,
      planetaryVX: 0, planetaryVY: 0, planetaryDashTimer: 0, planetaryTrailTimer: 0,
      planetaryBurrowed: false, planetaryPulseCooldown: 0,
      planetaryHitCooldown: 0, planetaryFieldCooldown: 0,
      planetaryPath: type === 'riftArchivist' ? [] : null, planetaryPathSampleTimer: 0.12,
      planetaryTarget2X: x, planetaryTarget2Y: y
    });
    game.spawnedThisWave++;
  }

  function spawnHerald() {
    const stage = game.wave;
    const index = Math.max(0, Math.min(4, Math.floor((stage - 3) / 5)));
    const useNovaSignatureMidboss = game.planetId !== 'nova-prime' || stage === getCampaignStageCount() - 2;
    const planetaryTemplate = useNovaSignatureMidboss ? Rules.planetBossProfile(game.planetId, 'midboss') : null;
    const template = planetaryTemplate || MID_BOSS_ROSTER[index];
    const hp = Math.round(template.hp * Rules.campaignProgression(stage, getPlanetConfig().difficulty).hp);
    game.herald = {
      kind: template.kind, name: template.name, color: template.color,
      planetId: planetaryTemplate ? game.planetId : null,
      x: W * 0.5, y: Math.max(120, H * 0.22), previousX: W * 0.5, previousY: Math.max(120, H * 0.22),
      hp, maxHp: hp, radius: template.radius || (40 + index * 1.2), phase: 1, attackTimer: 1.35,
      attack: null, attackCycle: 0, spin: 0, hurtFlash: 0, defeated: false,
      splitTriggered: false, fragments: [], dashTimer: 0, dashVX: 0, dashVY: 0,
      contactTimer: 0, contactDamage: 24, moveOffset: rand(0, Math.PI * 2)
    };
    game.waveMode = 'herald';
    $('bossHud').style.display = 'block';
    $('bossTitle').textContent = template.name;
    $('bossFill').style.width = '100%';
    sound('boss');
    showToast(`MID-BOSS // ${template.name}`);
    addBurst(game.herald.x, game.herald.y, template.color, 42, 245);
  }

  function spawnBoss() {
    game.bossWasSpawned = true;
    const sectorIndex = Math.max(0, Math.min(4, Math.floor(game.wave / 5) - 1));
    const useNovaSignatureFinale = game.planetId !== 'nova-prime' || game.wave === getCampaignStageCount();
    const planetaryTemplate = useNovaSignatureFinale ? Rules.planetBossProfile(game.planetId, 'major') : null;
    const template = planetaryTemplate || MAJOR_BOSS_ROSTER[sectorIndex];
    const stageScale = 1 + Math.max(0, game.wave - 1) * 0.025;
    const sectorScale = planetaryTemplate && game.planetId !== 'nova-prime' ? 1 : (1 + sectorIndex * 0.08);
    const hp = Math.round(template.hp * stageScale * sectorScale * getPlanetConfig().difficulty);
    game.boss = {
      kind: template.kind, name: template.name, color: template.color,
      planetId: planetaryTemplate ? game.planetId : null,
      x: W * 0.5, y: Math.max(135, H * 0.24), previousX: W * 0.5, previousY: Math.max(135, H * 0.24),
      vx: 0, hp, maxHp: hp, radius: template.radius || (54 + sectorIndex * 1.5), phase: 1,
      attackTimer: 1.95, attack: null, pulseTimer: 0.4, beamAngle: 0,
      beamHitTimer: 0, hurtFlash: 0, spin: 0, defeated: false,
      attackCycle: 0, contactTimer: 0, contactDamage: 30, chargeTimer: 0,
      verdantAttackCycle: 0, verdantNetworkSerial: 0,
      moveOffset: rand(0, Math.PI * 2)
    };
    game.waveMode = 'boss';
    $('bossHud').style.display = 'block';
    $('bossTitle').textContent = template.name;
    $('bossFill').style.width = '100%';
    sound('boss');
    showToast(`SECTOR BOSS // ${template.name}`);
    addBurst(game.boss.x, game.boss.y, template.color, 46, 260);
  }


  function spawnMeteor() {
    if (game.meteors.length > 2) return;
    const p = game.player;
    const x = clamp(p.x + rand(-240, 240), 54, W - 54);
    const y = clamp(p.y + rand(-190, 190), 64, H - 64);
    game.meteors.push({ x, y, timer: 1.18, radius: 88, hit: false });
  }

  function spawnPickup(x, y, type = 'xp', amount = 1, lifetime = 16) {
    const radius = type === 'xp' ? 5 : 9;
    const safeX = clamp(x, radius + 2, W - radius - 2);
    const safeY = clamp(y, radius + 2, H - radius - 2);
    const renderStyle = PICKUP_RENDER_STYLES[type] || PICKUP_RENDER_STYLES.fallback;
    game.pickups.push({ x: safeX, y: safeY, vx: rand(-28, 28), vy: rand(-28, 28), type, amount, radius, life: lifetime, spin: Math.random() * 6.28, renderStyle });
    if (game.pickups.length > 100) game.pickups.shift();
  }

  function addEnemyBullet(bullet) {
    const MAX_ENEMY_BULLETS = 150;
    if (game.enemyBullets.length >= MAX_ENEMY_BULLETS) game.enemyBullets.shift();
    bullet.glowColor = hexToRgba(bullet.color || '#ff89b7', 0.45);
    game.enemyBullets.push(bullet);
  }

  function fireShardcasterVolley(enemy) {
    const profile = Rules.shardcasterProjectileProfile(enemy.damage);
    for (const offset of profile.offsets) {
      const angle = enemy.shardcasterAngle + offset;
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: '#9ceaff', shape: 'ice', chillStacks: profile.chillStacks, chillDuration: profile.chillDuration
      });
    }
    addBurst(enemy.x, enemy.y, '#9ceaff', 6, 82);
  }

  function fireThornbackBurst(enemy) {
    const profile = Rules.thornbackBurstProfile(enemy.damage);
    for (let i = 0; i < profile.count; i++) {
      const angle = enemy.thornAngle + i * Math.PI * 2 / profile.count;
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: '#b8e978', shape: 'thorn'
      });
    }
    addBurst(enemy.x, enemy.y, '#b8e978', 7, 92);
  }

  function fireSporeWeaverVolley(enemy) {
    const profile = Rules.sporeWeaverProjectileProfile(enemy.damage);
    for (const offset of profile.offsets) {
      const angle = enemy.sporeAngle + offset;
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: '#9ae89e', shape: 'spore', rootDuration: profile.rootDuration
      });
    }
    addBurst(enemy.x, enemy.y, '#a9e89d', 5, 72);
  }

  function fireRiftConductorBurst(enemy) {
    const profile = Rules.riftConductorProfile(enemy.damage);
    for (let i = 0; i < profile.count; i++) {
      const angle = enemy.conductorAngle + i * Math.PI * 2 / profile.count;
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: '#c5a5ff', shape: 'cross'
      });
    }
    addBurst(enemy.x, enemy.y, '#c5a5ff', 10, 118);
  }

  function addCryoMine(x, y, enemyDamage) {
    const profile = Rules.cryoSapperMineProfile(enemyDamage);
    addEnemyBullet({
      x, y, vx: 0, vy: 0, damage: profile.damage, radius: 6, life: profile.life,
      color: '#9ceaff', shape: 'cryoMine', armTimer: profile.armTime,
      triggerRadius: profile.triggerRadius, chillStacks: profile.chillStacks,
      chillDuration: profile.chillDuration, armed: false
    });
    addBurst(x, y, '#9ceaff', 7, 68);
  }

  function fireAuroraLancerBurst(enemy) {
    const profile = Rules.auroraLancerProfile(enemy.damage);
    for (let i = 0; i < profile.count; i++) {
      const offset = (i - (profile.count - 1) / 2) * (profile.spread / ((profile.count - 1) / 2));
      const angle = enemy.auroraAngle + offset * 0.5;
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: '#a9edff', shape: 'ice', chillStacks: profile.chillStacks,
        chillDuration: profile.chillDuration
      });
    }
    addBurst(enemy.x, enemy.y, '#a9edff', 12, 128);
  }

  function addRootVine(x1, y1, x2, y2, profile) {
    if (Math.hypot(x2 - x1, y2 - y1) < 1.5) return false;
    if (game.enemyHazards.length >= 110) game.enemyHazards.shift();
    game.enemyHazards.push({
      x1, y1, x2, y2, radius: profile.radius, damage: profile.damage,
      life: profile.duration, maxLife: profile.duration, kind: 'root',
      rootDuration: profile.rootDuration, hitCooldown: 0, hitCooldownMax: profile.hitCooldown
    });
    return true;
  }

  function isVerdantNetworkActiveAt(x, y, margin = 24) {
    if (game.planetId !== 'verdant-9') return false;
    return Rules.verdantNetworkActiveAt(x, y, game.enemyHazards, game.enemyBullets, margin);
  }

  function severBossVerdantNetwork(networkId) {
    if (!networkId) return false;
    let severed = false;
    for (const hazard of game.enemyHazards) {
      if (hazard.bossNetworkId === networkId && hazard.life > 0) {
        hazard.life = 0;
        severed = true;
      }
    }
    for (const field of game.enemyBullets) {
      if (field.bossNetworkId === networkId && field.life > 0) {
        field.life = 0;
        severed = true;
      }
    }
    return severed;
  }

  function damageBossVerdantNetworkAnchor(anchor, amount) {
    if (!anchor || !anchor.bossNetworkId || anchor.life <= 0 || anchor.networkAnchorHp <= 0) return false;
    const hit = Rules.verdantNetworkAnchorHit(anchor.networkAnchorHp, amount);
    anchor.networkAnchorHp = hit.hp;
    if (hit.destroyed) {
      severBossVerdantNetwork(anchor.bossNetworkId);
      addBurst(anchor.x, anchor.y, '#c7ff9a', 22, 185);
      floatText(anchor.x, anchor.y - 24, 'NETWORK SEVERED', '#d8ffad', 10);
      showToast('MYCELIAL NETWORK SEVERED · ROOT AND BLOOM COLLAPSED');
      sound('shield');
    } else {
      floatText(anchor.x, anchor.y - 20, 'ANCHOR ' + Math.ceil(anchor.networkAnchorHp), '#d8ffad', 8);
    }
    return true;
  }

  function severBossVerdantNetworksWithPulse(x, y, radius) {
    if (game.planetId !== 'verdant-9' || !Number.isFinite(radius) || radius < 0) return 0;
    let severed = 0;
    for (const anchor of game.enemyBullets) {
      if (!anchor || !anchor.bossNetworkId || anchor.life <= 0 ||
          !Number.isFinite(anchor.networkAnchorHp) || anchor.networkAnchorHp <= 0) continue;
      if (!Rules.verdantNetworkPulseReachesAnchor(
        x, y, anchor.x, anchor.y, radius, anchor.networkAnchorRadius || 14
      )) continue;
      if (damageBossVerdantNetworkAnchor(anchor, anchor.networkAnchorHp)) severed++;
    }
    return severed;
  }

  function fireBossVerdantNetwork(boss, attack) {
    if (!boss || boss.planetId !== 'verdant-9' || !attack) return false;
    const serial = boss.verdantNetworkSerial = (boss.verdantNetworkSerial || 0) + 1;
    const networkId = 'verdant-boss-' + game.wave + '-' + serial;
    const centerX = clamp(attack.networkX, 92, W - 92);
    const centerY = clamp(attack.networkY, 92, H - 92);
    const halfLength = 154;
    const axisX = Math.cos(attack.networkAngle) * halfLength;
    const axisY = Math.sin(attack.networkAngle) * halfLength;
    if (!addRootVine(
      clamp(centerX - axisX, 8, W - 8), clamp(centerY - axisY, 8, H - 8),
      clamp(centerX + axisX, 8, W - 8), clamp(centerY + axisY, 8, H - 8),
      { radius: 9, damage: 7, duration: 5.2, rootDuration: 0.48, hitCooldown: 0.95 }
    )) return false;
    game.enemyHazards[game.enemyHazards.length - 1].bossNetworkId = networkId;
    addPlanetaryField(centerX, centerY, 78, 5.2, 5, '#a5eb83', 'mycelium', 0, 78);
    const anchor = game.enemyBullets[game.enemyBullets.length - 1];
    Object.assign(anchor, {
      bossNetworkId: networkId,
      networkAnchorHp: 48,
      networkAnchorMaxHp: 48,
      networkAnchorRadius: 14
    });
    spawnSporeling(boss);
    spawnSporeling(boss);
    addBurst(centerX, centerY, '#a9ed91', 16, 150);
    return true;
  }

  function fireBossVerdantCanopy(boss, attack) {
    if (!boss || boss.planetId !== 'verdant-9' || !Array.isArray(attack?.rows) || attack.rows.length !== 3) return false;
    const hazardSource = { damage: 24 };
    let created = 0;
    for (const row of attack.rows) {
      if (!row || ![row.y, row.gapX, row.gapWidth].every(Number.isFinite) || row.gapWidth <= 0) continue;
      const y = clamp(row.y, 28, H - 28);
      const halfGap = Math.max(50, Math.min(90, row.gapWidth * 0.5));
      const gapX = clamp(row.gapX, 28 + halfGap, W - 28 - halfGap);
      const segments = [
        [22, gapX - halfGap],
        [gapX + halfGap, W - 22]
      ];
      for (const [x1, x2] of segments) {
        if (!addPlanetaryHazard(x1, y, x2, y, hazardSource, 'root', 2.65, 10)) continue;
        const hazard = game.enemyHazards[game.enemyHazards.length - 1];
        if (hazard) {
          hazard.rootDuration = 0.42;
          hazard.hitCooldownMax = 1.0;
          hazard.bossCanopyRow = row.index || created + 1;
        }
        created++;
      }
    }
    return created === 6;
  }

  function spawnSporeling(parent) {
    const activeBrood = game.enemies.reduce((count, enemy) => count + (!enemy.dead && enemy.type === 'sporeling' ? 1 : 0), 0);
    if (game.enemies.length >= MAX_ENEMIES || activeBrood >= 4) return false;
    const stats = Rules.enemyStats('sporeling', game.wave, 'normal', getPlanetConfig().difficulty);
    const angle = Math.random() * Math.PI * 2;
    const x = clamp(parent.x + Math.cos(angle) * (stats.radius + 14), stats.radius + 4, W - stats.radius - 4);
    const y = clamp(parent.y + Math.sin(angle) * (stats.radius + 14), stats.radius + 4, H - stats.radius - 4);
    const renderStyle = createEnemyRenderStyle('sporeling');
    const networked = isVerdantNetworkActiveAt(x, y);
    game.enemies.push({
      id: 'sporeling-' + Math.random().toString(36).slice(2), type: 'sporeling', x, y,
      previousX: x, previousY: y, vx: 0, vy: 0,
      hp: stats.hp, maxHp: stats.hp, speed: stats.speed, radius: stats.radius,
      damage: stats.damage, score: stats.score, xp: stats.xp,
      rank: 'normal', elite: false, hero: false,
      renderColor: renderStyle.color, glowColor: renderStyle.glowColor,
      heroShield: 0, heroShieldMax: 0, heroShieldDelay: 0, heroShieldRegen: 0,
      shieldHp: 0, shieldMax: 0, shieldRegen: 0, shieldRegenDelay: 0,
      phase: Math.random() * 6.28, attackTimer: 1, tell: 0,
      phaseInvuln: 0, evadeTimer: 0, evadeCooldown: 1.2,
      flash: 0, slow: 0, contactTimer: 0, dead: false,
      spin: Math.random() * Math.PI * 2, orbitDirection: Math.random() < 0.5 ? -1 : 1,
      verdantNetworkTimer: networked ? 0.42 : 0,
      verdantNetworkScanTimer: 0.12
    });
    return true;
  }

  function fireLancerCrossBurst(enemy) {
    const life = Math.hypot(W, H) / LANCER_BURST_SPEED + 0.2;
    for (const direction of Rules.crossDirections()) {
      addEnemyBullet({
        x: enemy.x, y: enemy.y,
        vx: direction.x * LANCER_BURST_SPEED,
        vy: direction.y * LANCER_BURST_SPEED,
        damage: LANCER_BURST_DAMAGE,
        radius: LANCER_BURST_RADIUS,
        life, color: '#9cefff', shape: 'cross'
      });
    }
    addBurst(enemy.x, enemy.y, '#9cefff', 8, 105);
  }

  function orbitalBeamLength() {
    return Rules.fullScreenBeamRange(W, H, 1280, 64);
  }

  function addParticle(x, y, color, speed = 140, life = 0.42, size = 2.5) {
    if (game.particles.length >= 450) return;
    const angle = Math.random() * Math.PI * 2;
    const velocity = rand(speed * 0.2, speed);
    game.particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, color, life, maxLife: life, size: rand(size * 0.5, size * 1.4) });
  }

  function addFireParticle(x, y, hue, direction) {
    if (game.particles.length >= 450) return;
    const angle = direction + Math.PI + rand(-0.62, 0.62);
    const speed = rand(24, 76);
    const life = rand(0.2, 0.36);
    const particle = game.fireParticlePool.pop() || {};
    particle.x = x - Math.cos(direction) * rand(2, 8);
    particle.y = y - Math.sin(direction) * rand(2, 8);
    particle.vx = Math.cos(angle) * speed;
    particle.vy = Math.sin(angle) * speed;
    particle.color = '#ffffff';
    particle.life = life;
    particle.maxLife = life;
    particle.size = rand(2.2, 4.6);
    particle.fire = true;
    particle.hazard = false;
    particle.hue = (hue + rand(-28, 28) + 360) % 360;
    game.particles.push(particle);
  }

  function addHazardParticle(x, y, color, speed = 100, life = 0.55, size = 3, damage = 5) {
    const before = game.particles.length;
    addParticle(x, y, color, speed, life, size);
    if (game.particles.length === before) return;
    const particle = game.particles[game.particles.length - 1];
    particle.hazard = true;
    particle.damage = damage;
    particle.hitCooldown = 0;
  }

  function addBurst(x, y, color, count = 18, speed = 160) {
    for (let i = 0; i < count; i++) addParticle(x, y, color, speed, rand(0.25, 0.8), rand(1.4, 4));
    game.rings.push({ x, y, radius: 8, maxRadius: rand(48, 110), life: 0.42, maxLife: 0.42, color });
  }

  function floatText(x, y, text, color = '#dffcff', size = 11) {
    game.floaters.push({ x, y, text, color, size, life: 0.85, maxLife: 0.85, vy: -28 });
    if (game.floaters.length > 60) game.floaters.shift();
  }

  function damageEnemy(enemy, amount, fromPulse = false) {
    if (!enemy || enemy.dead || enemy.planetaryBurrowed) return;
    if (enemy.elite && enemy.eliteTrait?.mechanic === 'guard' && enemy.eliteTraitActive > 0 && game.player) {
      const incomingAngle = angleTo(enemy, game.player);
      if (Rules.isAngleInArc(incomingAngle, enemy.eliteTraitAngle, enemy.eliteTrait.arcHalfAngle)) {
        amount = Math.max(1, amount * enemy.eliteTrait.damageMultiplier);
      }
    }
    if (enemy.type === 'basaltBulwark' && enemy.guardActive > 0 && game.player) {
      const guardProfile = BASALT_BULWARK_PROFILE;
      const incomingAngle = angleTo(enemy, game.player);
      if (Rules.isAngleInArc(incomingAngle, enemy.guardAngle, guardProfile.arcHalfWidth)) {
        amount = Math.max(1, amount * guardProfile.damageMultiplier);
      }
    }
    if (enemy.shieldMax > 0 && enemy.shieldHp > 0) {
      const shieldHit = Rules.absorbHeroShield(enemy.shieldHp, amount);
      enemy.shieldHp = shieldHit.shield;
      enemy.shieldRegenDelay = 3.25;
      amount = shieldHit.healthDamage;
      if (enemy.shieldHp <= 0) {
        const relayShield = enemy.relayShielded === true;
        floatText(enemy.x, enemy.y - enemy.radius - 10, relayShield ? 'RELAY SHIELD BROKEN' : 'AEGIS BROKEN', relayShield ? '#c7b8ff' : '#a8efff', 9);
        if (relayShield) {
          enemy.relayShielded = false;
          enemy.relayShieldTimer = 0;
          enemy.shieldMax = 0;
          enemy.shieldRegen = 0;
          enemy.shieldRegenDelay = 0;
        }
        addBurst(enemy.x, enemy.y, relayShield ? '#a48cff' : '#83eaff', 15, 145);
      }
    }
    if (enemy.hero && enemy.heroShieldMax > 0) {
      const shieldHit = Rules.absorbHeroShield(enemy.heroShield, amount);
      enemy.heroShield = shieldHit.shield;
      enemy.heroShieldDelay = 2.25;
      amount = shieldHit.healthDamage;
    }
    enemy.flash = 0.1;
    if (amount > 0) enemy.hp -= amount;
    game.player.pulse = Math.min(game.player.pulseMax, game.player.pulse + amount * (fromPulse ? 0.04 + game.player.pulseBonus * 0.015 : 0.14));
    if (enemy.hp <= 0) killEnemy(enemy);
  }

  function killEnemy(enemy) {
    if (enemy.dead) return;
    enemy.dead = true;
    markHostileDiscovered(enemy.type, true);
    if (enemy.type === 'cindermaw' && game.player && game.phase === 'playing') {
      const blastRadius = 116;
      const blastDistance = Math.hypot(game.player.x - enemy.x, game.player.y - enemy.y);
      addBurst(enemy.x, enemy.y, '#ff713e', 32, 245);
      game.rings.push({ x: enemy.x, y: enemy.y, radius: 10, maxRadius: blastRadius, life: 0.42, maxLife: 0.42, color: '#ff7b45', heavy: true });
      if (blastDistance <= blastRadius + game.player.radius && game.player.invuln <= 0) {
        hitPlayer(Math.round(enemy.damage * 1.2), enemy.x, enemy.y);
        if (game.phase === 'playing') ignitePlayer(3, 1.8);
      }
    }
    game.kills++;
    const mission = game.mission;
    if (mission?.active && mission.type === 'elimination') {
      mission.progress = Math.min(mission.target, mission.progress + 1);
      if (mission.progress >= mission.target) secureMissionObjective();
    } else if (mission?.active && mission.type === 'salvage' && mission.cacheDrops < mission.target) {
      spawnPickup(enemy.x + rand(-5, 5), enemy.y + rand(-5, 5), 'data', 1, 50);
      mission.cacheDrops++;
    }
    game.comboCount++;
    game.comboTimer = 4;
    game.combo = Math.min(5, 1 + Math.floor((game.comboCount - 1) / 5));
    const value = enemy.score;
    const rankColor = enemy.hero ? '#d7a1ff' : (enemy.elite ? '#ffb06b' : enemyColor(enemy.type));
    game.score += value * game.combo;
    gainXP(enemy.xp);
    addBurst(enemy.x, enemy.y, rankColor, enemy.hero ? 34 : (enemy.elite ? 28 : 16), enemy.hero ? 255 : (enemy.elite ? 230 : 160));
    floatText(enemy.x, enemy.y - 12, `+${value * game.combo}`, rankColor, 10);
    sound('kill');
    spawnPickup(enemy.x + rand(-7, 7), enemy.y + rand(-7, 7), 'xp', Math.max(1, Math.round(enemy.xp / 8)));
    if (Math.random() < 0.025) spawnPickup(enemy.x, enemy.y, 'ember', 1);
    else if (Math.random() < 0.075) spawnPickup(enemy.x, enemy.y, 'repair', 25);
    else if (Math.random() < 0.045) spawnPickup(enemy.x, enemy.y, 'overdrive', 6);
    else if (Math.random() < 0.035) spawnPickup(enemy.x, enemy.y, 'shield', 28);
    if (enemy.type === 'siphon') spawnPickup(enemy.x, enemy.y, 'pulse', 22);
    if (enemy.type === 'splitter' && game.enemies.length < MAX_ENEMIES) {
      for (let i = 0; i < 2 && game.enemies.length < MAX_ENEMIES; i++) {
        const a = Math.PI * i + rand(-0.35, 0.35);
        const stats = Rules.enemyStats('mini', game.wave, false, getPlanetConfig().difficulty);
        const renderStyle = createEnemyRenderStyle('mini');
        game.enemies.push({ id: Math.random().toString(36).slice(2), type: 'mini', x: enemy.x + Math.cos(a) * 12, y: enemy.y + Math.sin(a) * 12, vx: 0, vy: 0, hp: stats.hp, maxHp: stats.hp, speed: stats.speed, radius: stats.radius, damage: stats.damage, score: stats.score, xp: stats.xp, renderColor: renderStyle.color, glowColor: renderStyle.glowColor, elite: false, hero: false, rank: 'normal', heroShield: 0, heroShieldMax: 0, heroShieldDelay: 0, heroShieldRegen: 0, phase: Math.random() * 7, attackTimer: 1, tell: 0, flash: 0, slow: 0, contactTimer: 0, dead: false, spin: Math.random() * 6 });
      }
    }
  }

  function damageBoss(amount) {
    const boss = game.boss;
    if (!boss || boss.defeated) return;
    boss.hp -= amount;
    boss.hurtFlash = 0.11;
    game.player.pulse = Math.min(100, game.player.pulse + amount * (0.13 + game.player.pulseBonus * 0.02));
    if (boss.hp <= 0) {
      boss.hp = 0;
      boss.defeated = true;
      game.score += 2500 * game.combo;
      game.kills++;
      game.bossesDefeated++;
      game.shards = Math.min(5, game.shards + 1);
      addBurst(boss.x, boss.y, boss.color || '#ff92c2', 90, 360);
      game.boss = null;
      $('bossHud').style.display = 'none';
      game.waveMode = 'breather';
      game.breather = 3.5;
      game.bossRewardRemaining = BOSS_REWARD_PICKS;
      game.bossRewardTarget = game.wave >= getCampaignStageCount() ? 'final' : 'major';
      sound('win');
      showToast('SECTOR BOSS DESTROYED · CLAIM TWO RELICS');
      openUpgrade('boss');
    }
  }

  function completeHeraldDefeat(herald) {
    if (!herald || herald.defeated) return;
    herald.defeated = true;
    game.score += 1800 * game.combo;
    game.kills++;
    game.bossesDefeated++;
    addBurst(herald.x, herald.y, herald.color || '#bca4ff', 72, 320);
    spawnPickup(herald.x, herald.y, 'shield', 35);
    spawnPickup(herald.x + 18, herald.y, 'xp', 35);
    game.herald = null;
    game.heraldDefeated = true;
    game.waveMode = 'breather';
    game.breather = 3.5;
    $('bossHud').style.display = 'none';
    sound('win');
    showToast('MID-BOSS BROKEN · CLAIM TWO RELICS');
    game.bossRewardRemaining = BOSS_REWARD_PICKS;
    game.bossRewardTarget = 'midboss';
    openUpgrade('boss');
  }

  function damageHeraldFragment(fragment, amount) {
    const herald = game.herald;
    if (!herald || !fragment || fragment.dead) return;
    fragment.hp -= amount;
    fragment.flash = 0.12;
    if (fragment.hp <= 0) {
      fragment.hp = 0;
      fragment.dead = true;
      game.kills++;
      addBurst(fragment.x, fragment.y, herald.color || '#ffb16b', 28, 220);
      if (herald.fragments.every(item => item.dead)) completeHeraldDefeat(herald);
    }
  }

  function igniteTarget(target) {
    const rank = game.player?.upgrades.fireDamage || 0;
    if (!rank || !target || target.dead || target.hp <= 0) return;
    const profile = Rules.fireDamageProfile(rank);
    const alreadyBurning = target.burnTimer > 0;
    target.burnTimer = Math.max(target.burnTimer || 0, profile.duration);
    target.burnDamage = Math.max(target.burnDamage || 0, profile.damagePerTick * (game.player?.relicSynergies?.burnDamageMultiplier || 1));
    target.burnTickInterval = profile.tickInterval;
    if (!alreadyBurning) target.burnTickTimer = profile.tickInterval * 0.5;
    addParticle(target.x, target.y, '#ff9b58', 82, 0.22, 2.8);
  }

  function updateBurningTarget(target, dt, applyDamage) {
    if (!target || target.dead || target.hp <= 0 || !(target.burnTimer > 0)) return;
    const previousBurnTime = target.burnTimer;
    const tickInterval = Math.max(0.1, target.burnTickInterval || 0.6);
    target.burnTimer = Math.max(0, previousBurnTime - dt);
    target.burnTickTimer = (target.burnTickTimer ?? tickInterval) - dt;
    while (target.burnTickTimer <= 0 && previousBurnTime > 0 && !target.dead && target.hp > 0) {
      applyDamage(target, Math.max(1, target.burnDamage || 1));
      target.burnTickTimer += tickInterval;
      if (game.phase !== 'playing') return;
    }
    if (target.burnTimer <= 0) target.burnTickTimer = 0;
  }

  function updateBurningTargets(dt) {
    for (const enemy of game.enemies) {
      updateBurningTarget(enemy, dt, (target, amount) => damageEnemy(target, amount, true));
      if (game.phase !== 'playing') return;
    }
    if (game.boss) {
      const target = game.boss;
      updateBurningTarget(target, dt, damageBoss);
      if (game.boss !== target || game.phase !== 'playing') return;
    }
    if (!game.herald) return;
    const herald = game.herald;
    if (herald.splitTriggered) {
      for (const fragment of herald.fragments) {
        updateBurningTarget(fragment, dt, damageHeraldFragment);
        if (game.herald !== herald || game.phase !== 'playing') return;
      }
    } else {
      updateBurningTarget(herald, dt, damageHerald);
      if (game.herald !== herald || game.phase !== 'playing') return;
    }
  }

  function damageHerald(amount) {
    const herald = game.herald;
    if (!herald || herald.defeated || herald.splitTriggered) return;
    herald.hp -= amount;
    herald.hurtFlash = 0.11;
    game.player.pulse = Math.min(game.player.pulseMax, game.player.pulse + amount * 0.12);
    if (herald.kind === 'splitter' && !herald.splitTriggered && herald.hp <= herald.maxHp * 0.55) {
      herald.hp = 0;
      herald.splitTriggered = true;
      const angle = angleTo(herald, game.player);
      herald.fragments = [-0.48, 0.48].map((offset, index) => {
        const a = angle + offset;
        return {
          id: `fracture-${index}-${game.wave}`,
          x: herald.x, y: herald.y, previousX: herald.x, previousY: herald.y,
          vx: Math.cos(a) * (205 + index * 20),
          vy: Math.sin(a) * (205 + index * 20),
          hp: Math.round(herald.maxHp * 0.24), maxHp: Math.round(herald.maxHp * 0.24),
          radius: 15, flash: 0, trailTimer: 0, contactTimer: 0, dead: false
        };
      });
      addBurst(herald.x, herald.y, herald.color, 48, 280);
      showToast('FRACTURE EVENT // TWO SHARDS RELEASED');
      return;
    }
    if (herald.hp <= 0) completeHeraldDefeat(herald);
  }

  function applyPlayerChill(stacks = 1, duration = 2) {
    const p = game.player;
    if (!p || game.phase !== 'playing') return;
    const chill = Rules.applyChillStacks(p.chillStacks || 0, p.chillTimer || 0, stacks, duration);
    p.chillStacks = chill.stacks;
    p.chillTimer = chill.duration;
    floatText(p.x, p.y - 28, `CHILL ×${p.chillStacks}`, '#a8efff', 9);
    addParticle(p.x, p.y, '#a8efff', 42, 0.2, 2.4);
  }

  function applyPlayerRoot(duration = 0.9) {
    const p = game.player;
    if (!p || game.phase !== 'playing') return;
    p.rootTimer = Math.max(p.rootTimer || 0, Number.isFinite(duration) ? Math.max(0, duration) : 0.9);
    floatText(p.x, p.y - 28, 'ROOTED', '#b8ef86', 9);
    addParticle(p.x, p.y, '#a9df75', 8, 0.2, 2.6);
  }

  function ignitePlayer(damage = 3, duration = 1.8) {
    const p = game.player;
    if (!p || game.phase !== 'playing') return;
    const wasBurning = p.burnTimer > 0;
    p.burnTimer = Math.max(p.burnTimer || 0, duration);
    p.burnDamage = Math.max(p.burnDamage || 0, damage);
    if (!wasBurning) {
      p.burnTickTimer = 0.18;
      floatText(p.x, p.y - 28, 'THERMAL SCORCH', '#ff9b63', 9);
    }
  }

  function applyPlayerBurnTick(amount) {
    const p = game.player;
    if (!p || game.phase !== 'playing') return;
    let remaining = Math.max(0, amount) * (game.challenge?.modifiers?.incomingDamageMultiplier || 1);
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, remaining);
      p.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) p.hp = Math.max(0, p.hp - remaining);
    p.timeSinceHit = 0;
    p.hitFlash = 0.12;
    floatText(p.x, p.y - 18, 'BURN', '#ff9b63', 8);
    if (p.hp <= 0) endRun(false);
  }

  function hitPlayer(amount, sourceX, sourceY) {
    const p = game.player;
    if (!p || p.invuln > 0 || game.phase !== 'playing') return;
    let remaining = amount * (game.challenge?.modifiers?.incomingDamageMultiplier || 1) * (p.arenaWardTimer > 0 ? (p.arenaWardMultiplier || 0.72) : 1);
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, remaining);
      p.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) p.hp -= remaining;
    p.hp = Math.max(0, p.hp);
    p.hitFlash = 0.22;
    p.invuln = 0.48;
    p.timeSinceHit = 0;
    screenShake = Math.max(screenShake, 8);
    sound('hit');
    addBurst(p.x, p.y, '#ff8ca9', 15, 145);
    if (sourceX !== undefined) {
      const v = Rules.normalizeVector(p.x - sourceX, p.y - sourceY);
      const bounds = playerBounds();
      p.x = clamp(p.x + v.x * 12, bounds.minX, bounds.maxX);
      p.y = clamp(p.y + v.y * 12, bounds.minY, bounds.maxY);
    }
    if (p.hp <= 0) endRun(false);
  }

  function activateDash() {
    const p = game.player;
    if (game.phase !== 'playing' || !p || p.dashWait > 0 || p.stunTimer > 0) return;
    let move = getMoveVector();
    if (!move.x && !move.y) move = { x: Math.cos(p.angle), y: Math.sin(p.angle) };
    p.dashVector = Rules.normalizeVector(move.x, move.y);
    const verdantAttack = game.boss?.planetId === 'verdant-9' ? game.boss.attack : null;
    if (verdantAttack?.state === 'tell') {
      const timingBand = Rules.verdantDashTimingBand(
        verdantAttack.timer,
        verdantAttack.warningDuration
      );
      if (timingBand >= 0) {
        p.verdantDashTimingScore = Rules.verdantDashTimingScore(
          p.verdantDashTimingScore,
          p.verdantLastDashTimingBand,
          timingBand,
          0
        );
        p.verdantLastDashTimingBand = timingBand;
      }
    }
    p.dashTimer = 0.22;
    p.dashHitTargets = [];
    p.dashWait = p.dashCooldown;
    p.invuln = Math.max(p.invuln, 0.25);
    sound('dash');
    addBurst(p.x, p.y, '#83f4ff', 12, 180);
    screenShake = Math.max(screenShake, 3);
  }

  function activatePulse() {
    const p = game.player;
    if (game.phase !== 'playing' || !p || p.pulse < p.pulseMax || p.stunTimer > 0) return;
    p.pulse = 0;
    const sideContract = game.planetContract;
    if (sideContract?.active && sideContract.mechanic === 'pulse') {
      for (const node of sideContract.nodes) {
        if (!node.activated && Math.hypot(node.x - p.x, node.y - p.y) <= 170 + node.radius) {
          securePlanetContractNode(sideContract, node);
        }
      }
    }
    const radius = 170;
    const severedNetworks = severBossVerdantNetworksWithPulse(p.x, p.y, radius);
    game.rings.push({ x: p.x, y: p.y, radius: 10, maxRadius: radius, life: 0.55, maxLife: 0.55, color: '#9efaff', heavy: true });
    for (const enemy of game.enemies) {
      if (enemy.dead || Math.hypot(enemy.x - p.x, enemy.y - p.y) > radius + enemy.radius) continue;
      enemy.slow = 1.5;
      damageEnemy(enemy, 100, true);
      if (!enemy.dead) igniteTarget(enemy);
    }
    if (game.boss && Math.hypot(game.boss.x - p.x, game.boss.y - p.y) < radius + game.boss.radius) {
      const target = game.boss;
      damageBoss(100);
      if (game.boss === target) igniteTarget(target);
    }
    if (game.herald && game.herald.fragments?.length) {
      for (const fragment of game.herald.fragments) {
        if (!fragment.dead && Math.hypot(fragment.x - p.x, fragment.y - p.y) < radius + fragment.radius) {
          damageHeraldFragment(fragment, 120);
          if (!fragment.dead) igniteTarget(fragment);
        }
      }
    } else if (game.herald && Math.hypot(game.herald.x - p.x, game.herald.y - p.y) < radius + game.herald.radius) {
      const target = game.herald;
      damageHerald(120);
      if (game.herald === target && !target.splitTriggered) igniteTarget(target);
    }
    for (let i = 0; i < 36; i++) addParticle(p.x, p.y, i % 2 ? '#9ffaff' : '#a88cff', 230, 0.6, 3);
    sound('pulse');
    screenShake = Math.max(screenShake, 6);
    showToast(severedNetworks > 0 ? 'RELIC PULSE // MYCELIAL NETWORK SEVERED' : 'RELIC PULSE · FIELD PURGED');
  }

  function getMoveVector() {
    let x = 0, y = 0;
    if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
    if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
    if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
    if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
    if (input.touchMove.active) { x += input.touchMove.x; y += input.touchMove.y; }
    x += input.gamepad.moveX; y += input.gamepad.moveY;
    return Rules.normalizeVector(x, y);
  }

  function nearestEnemy(x, y, includeBoss = true) {
    let best = null;
    let bestD = Infinity;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      const d = Math.hypot(enemy.x - x, enemy.y - y);
      if (d < bestD) { bestD = d; best = enemy; }
    }
    if (includeBoss && game.boss) {
      const d = Math.hypot(game.boss.x - x, game.boss.y - y);
      if (d < bestD) { bestD = d; best = game.boss; }
    }
    if (includeBoss && game.herald) {
      if (game.herald.fragments?.length) {
        for (const fragment of game.herald.fragments) if (!fragment.dead) { const d = Math.hypot(fragment.x-x,fragment.y-y); if(d<bestD){bestD=d;best=fragment;} }
      } else { const d = Math.hypot(game.herald.x-x,game.herald.y-y); if(d<bestD) best=game.herald; }
    }
    return best;
  }

  function shoot() {
    const p = game.player;
    if (!p || p.fireTimer > 0) return;
    const assistedFire = input.touchFire || input.keys.has('KeyF') || input.gamepad.fire;
    const target = assistedFire && !input.gamepad.aimActive ? nearestEnemy(p.x, p.y) : null;
    let tx = input.mouse.x, ty = input.mouse.y;
    if (input.gamepad.aimActive) {
      tx = p.x + input.gamepad.aimX * 220;
      ty = p.y + input.gamepad.aimY * 220;
    } else if (target) {
      tx = target.x; ty = target.y;
    } else if (!input.mouse.inside) {
      tx = p.x + Math.cos(p.angle) * 180;
      ty = p.y + Math.sin(p.angle) * 180;
    }
    p.angle = Math.atan2(ty - p.y, tx - p.x);
    const a = p.angle + rand(-0.012, 0.012);
    const speed = 570;
    p.shotCount++;
    const chainShot = p.chain > 0 && p.shotCount % 3 === 0;
    const damage = Rules.criticalShotDamage(p.bulletDamage, p.shotCount, p.upgrades.critical || 0, Math.random());
    const rangeLife = Rules.standardProjectileLife(p.upgrades.longshot || 0);
    game.bullets.push({ x: p.x + Math.cos(a) * 18, y: p.y + Math.sin(a) * 18, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, damage, critical: damage > p.bulletDamage, life: rangeLife, radius: 4, pierce: p.pierce, chain: chainShot, hitTargets: [], hitBoss: false, hitHerald: false });
    p.fireTimer = (p.overdrive > 0 ? p.fireInterval * 0.5 : p.fireInterval) * (p.relicSynergies?.fireIntervalMultiplier || 1);
    if (game.bullets.length > 120) game.bullets.shift();
    addParticle(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, '#83f6ff', 75, 0.12, 2.3);
    sound('shot');
  }

  function launchPyreVolley() {
    const p = game.player;
    if (!p || game.bullets.length > 114) return false;
    const targets = game.enemies.filter(enemy => !enemy.dead)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
      .slice(0, 6);
    const majorTarget = game.boss || game.herald;
    if (majorTarget) targets.push(majorTarget);
    if (!targets.length) return false;
    const directions = Rules.pyreVolleyDirections();
    const profile = Rules.pyreProjectileProfile();
    directions.forEach((direction, index) => {
      const target = targets[index % targets.length];
      const angle = angleTo(p, target) + Math.atan2(direction.y, direction.x) * 0.18;
      const speed = 350;
      game.bullets.push({
        x: p.x + Math.cos(angle) * 22, y: p.y + Math.sin(angle) * 22,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        damage: p.bulletDamage * Rules.pyreDamageMultiplier(p.upgrades.pyre || 0), life: profile.life, radius: 6, pierce: 0, chain: false,
        hitTargets: [], hitBoss: false, hitHerald: false, homing: true, firebolt: true,
        homingTurnRate: profile.homingTurnRate, trailTimer: 0, trailInterval: profile.trailInterval, hue: index * 60
      });
    });
    showToast('PRISMATIC PYRE // SIX SEEKING EMBERS');
    sound('level');
    return true;
  }

  function updatePlayer(dt) {
    const p = game.player;
    if (!p) return;
    p.chillTimer = Math.max(0, (p.chillTimer || 0) - dt);
    p.arenaWardTimer = Math.max(0, (p.arenaWardTimer || 0) - dt);
    if (p.chillTimer <= 0) p.chillStacks = 0;
    p.rootTimer = Math.max(0, (p.rootTimer || 0) - dt);
    p.fireTimer = Math.max(0, p.fireTimer - dt * Rules.chillFireRateMultiplier(p.chillStacks || 0, p.chillTimer > 0));
    p.dashWait = Math.max(0, p.dashWait - dt);
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.stunTimer = Math.max(0, (p.stunTimer || 0) - dt);
    p.burnTimer = Math.max(0, (p.burnTimer || 0) - dt);
    p.fireHazardCooldown = Math.max(0, (p.fireHazardCooldown || 0) - dt);
    p.burnTickTimer = (p.burnTickTimer || 0) - dt;
    while (p.burnTimer > 0 && p.burnTickTimer <= 0 && game.phase === 'playing') {
      applyPlayerBurnTick(p.burnDamage || 3);
      p.burnTickTimer += 0.58;
    }
    if (game.phase !== 'playing') return;
    p.overdrive = Math.max(0, p.overdrive - dt);
    for (let i=0;i<p.guardTimers.length;i++) p.guardTimers[i]=Math.max(0,p.guardTimers[i]-dt);
    p.timeSinceHit += dt;
    if (p.timeSinceHit > 7 && p.shield < p.maxShield) p.shield = Math.min(p.maxShield, p.shield + dt * (p.shieldRegen + (p.relicSynergies?.shieldRegenBonus || 0)));

    const previousX = p.x;
    const previousY = p.y;
    p.previousX = previousX;
    p.previousY = previousY;
    const move = p.stunTimer > 0 ? { x: 0, y: 0 } : getMoveVector();
    if (move.x || move.y) p.lastMove = move;
    if (p.dashTimer > 0 && p.stunTimer <= 0) {
      p.x += p.dashVector.x * 780 * dt;
      p.y += p.dashVector.y * 780 * dt;
      for (let i = 0; i < 2; i++) addParticle(p.x - p.dashVector.x * 12, p.y - p.dashVector.y * 12, '#7cecff', 55, 0.18, 2);
    } else {
      const movementScale = Math.max(0.68, Rules.chillMovementMultiplier(p.chillTimer > 0) * Rules.rootMovementMultiplier(p.rootTimer > 0));
      p.x += move.x * p.speed * movementScale * dt;
      p.y += move.y * p.speed * movementScale * dt;
    }
    const bounds = playerBounds();
    p.x = clamp(p.x, bounds.minX, bounds.maxX);
    p.y = clamp(p.y, bounds.minY, bounds.maxY);
    p.vx = (p.x - previousX) / Math.max(dt, 1e-6);
    p.vy = (p.y - previousY) / Math.max(dt, 1e-6);
    const motionTarget = clamp(p.vx / Math.max(1, p.speed), -1, 1);
    p.verdantMotionBias = clamp(
      (p.verdantMotionBias || 0) + (motionTarget - (p.verdantMotionBias || 0)) * Math.min(1, dt * 2.2),
      -1, 1
    );
    const verdantBossActive = game.boss?.planetId === 'verdant-9';
    if (verdantBossActive) {
      p.verdantDashTimingScore = Rules.verdantDashTimingScore(
        p.verdantDashTimingScore,
        p.verdantLastDashTimingBand,
        -1,
        dt
      );
    } else {
      p.verdantDashTimingScore = 0;
      p.verdantLastDashTimingBand = -1;
    }
    const dodgeSide = verdantBossActive && Math.abs(motionTarget) >= 0.36 ? Math.sign(motionTarget) : 0;
    p.verdantDodgeRhythm = Rules.verdantEvasionRhythmScore(
      p.verdantDodgeRhythm,
      verdantBossActive ? p.verdantLastDodgeSide : 0,
      dodgeSide,
      dt
    );
    if (dodgeSide !== 0) p.verdantLastDodgeSide = dodgeSide;
    else if (!verdantBossActive) p.verdantLastDodgeSide = 0;

    if (p.upgrades.pyre > 0) {
      p.pyreTimer -= dt;
      if (p.pyreTimer <= 0) {
        if (launchPyreVolley()) p.pyreTimer = Rules.pyreCooldown(p.upgrades.pyre);
        else p.pyreTimer = 0.45;
      }
    }

    const dashDamage = p.dashDamage * (p.relicSynergies?.dashDamageMultiplier || 1);
    if (p.dashTimer > 0 && (dashDamage > 0 || p.upgrades.fireDamage > 0)) {
      for (const enemy of game.enemies) {
        if (enemy.dead || !Rules.segmentCircleHit(previousX, previousY, p.x, p.y, enemy.x, enemy.y, p.radius + enemy.radius + 4)) continue;
        if (!Rules.registerHit(p.dashHitTargets, enemy.id)) continue;
        if (dashDamage > 0) damageEnemy(enemy, dashDamage);
        if (p.upgrades.fireDamage > 0 && !enemy.dead) igniteTarget(enemy);
      }
      if (game.boss && Rules.segmentCircleHit(previousX, previousY, p.x, p.y, game.boss.x, game.boss.y, p.radius + game.boss.radius) && Rules.registerHit(p.dashHitTargets, 'boss')) {
        const target = game.boss;
        if (dashDamage > 0) damageBoss(dashDamage);
        if (p.upgrades.fireDamage > 0 && game.boss === target) igniteTarget(target);
      }
      if (game.herald && game.herald.fragments?.length) {
        for (const fragment of game.herald.fragments) {
          if (fragment.dead || !Rules.segmentCircleHit(previousX, previousY, p.x, p.y, fragment.x, fragment.y, p.radius + fragment.radius) || !Rules.registerHit(p.dashHitTargets, fragment.id)) continue;
          if (dashDamage > 0) damageHeraldFragment(fragment, dashDamage);
          if (p.upgrades.fireDamage > 0 && !fragment.dead) igniteTarget(fragment);
        }
      } else if (game.herald && Rules.segmentCircleHit(previousX, previousY, p.x, p.y, game.herald.x, game.herald.y, p.radius + game.herald.radius) && Rules.registerHit(p.dashHitTargets, 'herald')) {
        const target = game.herald;
        if (dashDamage > 0) damageHerald(dashDamage);
        if (p.upgrades.fireDamage > 0 && game.herald === target && !target.splitTriggered) igniteTarget(target);
      }
    }

    if (input.touchFire || input.keys.has('KeyF') || input.gamepad.fire) {
      if (!input.gamepad.aimActive) {
        const target = nearestEnemy(p.x, p.y);
        if (target) p.angle = angleTo(p, target);
      } else {
        p.angle = Math.atan2(input.gamepad.aimY, input.gamepad.aimX);
      }
      shoot();
    } else if (input.mouse.down) {
      p.angle = Math.atan2(input.mouse.y - p.y, input.mouse.x - p.x);
      shoot();
    }

    if (p.drones > 0) {
      p.droneTimer -= dt;
      if (p.droneTimer <= 0) {
        p.droneTimer = 1.1;
        const target = nearestEnemy(p.x, p.y);
        if (target) {
          for (let i = 0; i < p.drones; i++) {
            const orbit = worldClock * 1.6 + (i / p.drones) * Math.PI * 2;
            const dx = Math.cos(orbit) * 35;
            const dy = Math.sin(orbit) * 35;
            const a = angleTo({ x: p.x + dx, y: p.y + dy }, target);
            game.bullets.push({ x: p.x + dx, y: p.y + dy, vx: Math.cos(a) * 510, vy: Math.sin(a) * 510, damage: 17, life: 1.6, radius: 3, pierce: 0, chain: false, drone: true, hitTargets: [], hitBoss: false, hitHerald: false });
          }
        }
      }
    }
  }

  function createPlanetContract(profile) {
    if (!profile) return null;
    const layouts = [
      [[0.2, 0.28], [0.8, 0.28], [0.5, 0.76]],
      [[0.22, 0.72], [0.78, 0.72], [0.5, 0.24]],
      [[0.18, 0.46], [0.82, 0.46], [0.5, 0.78]]
    ];
    const layout = layouts[game.wave % layouts.length];
    return { ...profile, active:true, resolved:false, success:false, progress:0,
      nodes:layout.map(([x,y],index)=>({x:W*x,y:H*y,radius:profile.radius,index,progress:0,activated:false})) };
  }

  function createArenaInteraction(profile) {
    if (!profile || MAX_ARENA_INTERACTIONS < 1) return null;
    const layouts = [[0.18, 0.30], [0.82, 0.30], [0.20, 0.72], [0.80, 0.72]];
    const planetOffset = { 'nova-prime': 0, pyraxis: 1, glaciera: 2, 'verdant-9': 3 }[game.planetId] || 0;
    const [x, y] = layouts[(game.wave + planetOffset) % layouts.length];
    return {
      ...profile,
      x: W * x,
      y: H * y,
      cooldownRemaining: 0,
      effectLife: 0,
      effectMaxLife: profile.effectLife,
      effectX: 0,
      effectY: 0,
      uses: 0
    };
  }

  function activateArenaInteraction() {
    const interaction = game.arenaInteraction;
    const player = game.player;
    if (!interaction || !player) return false;
    const distance = Math.hypot(player.x - interaction.x, player.y - interaction.y);
    const inRange = distance <= interaction.range + player.radius;
    const ready = Rules.arenaInteractionCanActivate(interaction, {
      phase: game.phase,
      waveMode: game.waveMode,
      inRange,
      cooldownRemaining: interaction.cooldownRemaining,
      effectLife: interaction.effectLife
    });
    if (!ready) {
      if (game.phase === 'playing' && game.waveMode === 'assault') {
        if (interaction.cooldownRemaining > 0) showToast(`ARENA RELIC RECHARGING · ${interaction.cooldownRemaining.toFixed(1)}s`);
        else if (!inRange) showToast(`APPROACH ${interaction.name} TO INTERACT`);
      }
      return false;
    }

    interaction.cooldownRemaining = interaction.cooldown;
    interaction.effectLife = interaction.effectMaxLife;
    interaction.effectX = player.x;
    interaction.effectY = player.y;
    interaction.uses++;
    addBurst(player.x, player.y, interaction.color, 18, 175);
    game.rings.push({
      x: player.x, y: player.y, radius: 12,
      maxRadius: interaction.radius, life: 0.56, maxLife: 0.56,
      color: interaction.color, heavy: true
    });

    if (interaction.mechanic === 'surge') {
      for (const enemy of game.enemies) {
        if (!enemy.dead && Math.hypot(enemy.x - player.x, enemy.y - player.y) <= interaction.radius + enemy.radius) {
          damageEnemy(enemy, interaction.damage, true);
        }
      }
      showToast('RIFT CONDUIT // HOSTILES DISRUPTED');
    } else if (interaction.mechanic === 'ember') {
      for (const enemy of game.enemies) {
        if (enemy.dead || Math.hypot(enemy.x - player.x, enemy.y - player.y) > interaction.radius + enemy.radius) continue;
        const wasBurning = enemy.burnTimer > 0;
        enemy.burnTimer = Math.max(enemy.burnTimer || 0, interaction.burnDuration);
        enemy.burnDamage = Math.max(enemy.burnDamage || 0, interaction.burnDamage);
        enemy.burnTickInterval = interaction.burnTickInterval;
        if (!wasBurning) enemy.burnTickTimer = interaction.burnTickInterval * 0.45;
        addParticle(enemy.x, enemy.y, interaction.color, 58, 0.24, 2.8);
      }
      showToast('CALDERA VENT // THERMAL BLOOM');
    } else if (interaction.mechanic === 'slow') {
      for (const enemy of game.enemies) {
        if (!enemy.dead && Math.hypot(enemy.x - player.x, enemy.y - player.y) <= interaction.radius + enemy.radius) {
          enemy.slow = Math.max(enemy.slow || 0, interaction.slowDuration);
        }
      }
      showToast('CRYO LATTICE // HOSTILES SLOWED');
    } else if (interaction.mechanic === 'ward') {
      player.arenaWardTimer = Math.max(player.arenaWardTimer || 0, interaction.effectMaxLife);
      player.arenaWardMultiplier = interaction.damageMultiplier;
      showToast('SPORE WARD // FRAME REINFORCED');
    }
    updateHUD(true);
    return true;
  }

  function updateArenaInteraction(dt) {
    const interaction = game.arenaInteraction;
    if (!interaction) return;
    interaction.cooldownRemaining = Math.max(0, interaction.cooldownRemaining - dt);
    interaction.effectLife = Math.max(0, interaction.effectLife - dt);
  }

  function drawArenaInteraction() {
    const interaction = game.arenaInteraction;
    if (!interaction || game.waveMode !== 'assault') return;
    const player = game.player;
    const near = player && Math.hypot(player.x - interaction.x, player.y - interaction.y) <= interaction.range + player.radius;
    const ready = interaction.cooldownRemaining <= 0 && interaction.effectLife <= 0;
    const pulse = 1 + Math.sin(worldClock * 3.5) * 0.05;
    glowCircle(interaction.x, interaction.y, interaction.range * 1.35, hexToRgba(interaction.color, near ? 0.32 : 0.17), 0.12);
    ctx.save();
    ctx.translate(interaction.x, interaction.y);
    ctx.rotate(worldClock * 0.28);
    ctx.strokeStyle = interaction.color;
    ctx.fillStyle = hexToRgba(interaction.color, near ? 0.26 : 0.13);
    ctx.lineWidth = near ? 2.8 : 1.8;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(0, 0, interaction.range * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    polygon(ctx, 0, 0, 21, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
    polygon(ctx, 0, 0, 10, 4, -Math.PI / 4); ctx.stroke();
    ctx.fillStyle = '#f3ffff'; ctx.shadowColor = interaction.color; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = interaction.color;
    ctx.font = '800 8px ui-monospace,monospace';
    ctx.textAlign = 'center';
    ctx.fillText(interaction.name, interaction.x, interaction.y + interaction.range + 17);
    if (near && ready) {
      ctx.fillStyle = '#f1fbff';
      ctx.fillText('E / TAP', interaction.x, interaction.y + interaction.range + 29);
    } else if (interaction.cooldownRemaining > 0) {
      ctx.fillStyle = 'rgba(220,235,255,.72)';
      ctx.fillText(`RECHARGE ${interaction.cooldownRemaining.toFixed(0)}s`, interaction.x, interaction.y + interaction.range + 29);
    }
    if (interaction.effectLife > 0) {
      const alpha = clamp(interaction.effectLife / Math.max(0.1, interaction.effectMaxLife), 0, 1);
      ctx.save();
      ctx.globalAlpha = 0.18 + alpha * 0.46;
      ctx.strokeStyle = interaction.color;
      ctx.fillStyle = hexToRgba(interaction.color, 0.09);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(interaction.effectX, interaction.effectY, interaction.radius * (1.08 - alpha * 0.08), 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (interaction.mechanic === 'ward' && player?.arenaWardTimer > 0) {
      glowCircle(player.x, player.y, player.radius * 2.5, hexToRgba(interaction.color, 0.24), 0.12);
      ctx.save(); ctx.strokeStyle = interaction.color; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.arc(player.x, player.y, player.radius * 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }

  function beginStageMission() {
    const profile = Rules.stageMissionProfile(game.wave, game.planetId, getCampaignStageCount());
    const planetaryProfile = Rules.planetContractProfile(game.wave, game.planetId, getCampaignStageCount());
    const arenaProfile = Rules.planetArenaInteractionProfile(game.wave, game.planetId, getCampaignStageCount());
    game.planetContract = createPlanetContract(planetaryProfile);
    game.arenaInteraction = createArenaInteraction(arenaProfile);
    if (!profile) { game.mission = null; return; }
    game.mission = { ...profile, progress: 0, cacheDrops: 0, active: true, resolved: false, success: false,
      beaconX: W * 0.5, beaconY: H * 0.5, beaconHealth: profile.beaconHp || 0, beaconDamageTimer: profile.damageInterval || 0 };
  }

  function securePlanetContractNode(contract, node) {
    if (!contract || !contract.active || !node || node.activated) return false;
    node.activated = true;
    node.progress = contract.duration || 0;
    contract.progress = Math.min(contract.target, contract.progress + 1);
    addBurst(node.x, node.y, contract.color, 12, 120);
    game.rings.push({x:node.x,y:node.y,radius:8,maxRadius:node.radius*2.2,life:0.38,maxLife:0.38,color:contract.color});
    if (contract.progress >= contract.target) {
      contract.active=false; contract.resolved=true; contract.success=true;
      game.score += contract.reward;
      showToast(`PLANET CONTRACT SECURED // +${contract.reward}`);
    } else showToast(`${contract.label} ${contract.progress} / ${contract.target}`);
    updateHUD(true);
    return true;
  }

  function updatePlanetContract(dt) {
    const contract=game.planetContract, player=game.player;
    if(!contract || !contract.active || !player) return;
    for(const node of contract.nodes){
      if(node.activated) continue;
      const inRange=Math.hypot(player.x-node.x,player.y-node.y)<=node.radius+player.radius;
      const dashHit=contract.mechanic==='dash' && player.dashTimer>0 &&
        Rules.segmentCircleHit(player.previousX,player.previousY,player.x,player.y,node.x,node.y,node.radius+player.radius+10);
      const channeling=inRange && Math.hypot(player.vx,player.vy)<=80;
      const result=Rules.planetContractNodeStep(contract.mechanic,{inRange,dashHit,channeling},node.progress,dt,contract.duration);
      node.progress=result.progress;
      if(result.complete) securePlanetContractNode(contract,node);
    }
  }

  function drawPlanetContract() {
    const contract=game.planetContract;
    if(!contract || !contract.active) return;
    for(const node of contract.nodes){
      if(node.activated) continue;
      const color=contract.color, pulse=1+Math.sin(worldClock*3.1+node.index)*0.045;
      glowCircle(node.x,node.y,node.radius*1.8,hexToRgba(color,0.24),0.14);
      ctx.save(); ctx.translate(node.x,node.y);
      ctx.strokeStyle=hexToRgba(color,0.72); ctx.lineWidth=1.5; ctx.setLineDash([5,6]);
      ctx.beginPath(); ctx.arc(0,0,node.radius*pulse,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=color; ctx.fillStyle=hexToRgba(color,0.17); ctx.lineWidth=2.2;
      if(contract.marker==='resonator'){
        polygon(ctx,0,0,22,4,worldClock*0.55+Math.PI/4); ctx.fill(); ctx.stroke();
        polygon(ctx,0,0,11,4,-worldClock*0.7); ctx.stroke();
      } else if(contract.marker==='vent'){
        polygon(ctx,0,2,22,3,-Math.PI/2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8,8); ctx.quadraticCurveTo(-13,-2,-6,-12);
        ctx.moveTo(5,9); ctx.quadraticCurveTo(13,-2,6,-13); ctx.stroke();
      } else if(contract.marker==='crystal'){
        polygon(ctx,0,0,24,6,Math.PI/6); ctx.fill(); ctx.stroke();
        polygon(ctx,0,0,12,3,-Math.PI/2); ctx.stroke();
      } else {
        for(let petal=0;petal<4;petal++){
          ctx.save(); ctx.rotate(petal*Math.PI/2+worldClock*0.18);
          ctx.beginPath(); ctx.ellipse(0,-12,7,15,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0,0,5,0,Math.PI*2); ctx.fill();
      }
      if(contract.duration>0 && node.progress>0){
        ctx.strokeStyle='#f4ffff'; ctx.lineWidth=3; ctx.beginPath();
        ctx.arc(0,0,node.radius+6,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,node.progress/contract.duration));
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle=color; ctx.font='800 8px ui-monospace,monospace'; ctx.textAlign='center';
      ctx.fillText(`${contract.label} ${node.index+1}`,node.x,node.y+node.radius+18);
    }
  }

  function completeStageMission(success, reason = '') {
    const mission = game.mission;
    if (!mission || mission.resolved) return false;
    mission.active = false; mission.resolved = true; mission.success = success === true;
    if (mission.success) game.missionClears++;
    else game.missionFailures++;
    for (const pickup of game.pickups) if (pickup.type === 'data') pickup.life = 0;
    if (mission.success) {
      game.score += mission.reward;
      showToast(`MISSION SECURED // +${mission.reward}`);
      if (game.player) addBurst(game.player.x, game.player.y, '#9ceeff', 12, 115);
    } else showToast(reason ? `MISSION FAILED // ${reason}` : 'MISSION FAILED // CONTRACT EXPIRED');
    updateHUD(true);
    return true;
  }

  function sealStageGate() {
    if (game.waveMode !== 'assault') return;
    const mission = game.mission;
    if (mission?.active) {
      const reason = mission.type === 'defense' && mission.beaconHealth <= 0 ? 'RELAY LOST' : 'TIME WINDOW CLOSED';
      completeStageMission(mission.type === 'survival', reason);
    }
    game.waveTimer = 0; game.waveMode = 'clearing';
    showToast('SPAWN GATE SEALED · CLEAR THE FIELD');
  }

  function secureMissionObjective() {
    if (!completeStageMission(true)) return;
    if (game.waveMode === 'assault') {
      game.waveTimer = 0; game.waveMode = 'clearing';
      showToast('OBJECTIVE SECURED // CLEAR REMAINING HOSTILES');
    }
  }

  function updateStageMission(dt) {
    const mission = game.mission;
    if (!mission || !mission.active || mission.type !== 'defense' || game.waveMode !== 'assault') return;
    const player = game.player;
    if (!player) return;
    let underAttack = false;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      if (Math.hypot(enemy.x - mission.beaconX, enemy.y - mission.beaconY) <= mission.beaconRadius + enemy.radius) {
        underAttack = true;
        break;
      }
    }
    if (underAttack) {
      mission.beaconDamageTimer = (mission.beaconDamageTimer ?? mission.damageInterval) - dt;
      if (mission.beaconDamageTimer <= 0) {
        mission.beaconHealth = Math.max(0, mission.beaconHealth - mission.beaconDamage);
        mission.beaconDamageTimer += mission.damageInterval;
      }
    } else {
      mission.beaconDamageTimer = mission.damageInterval;
    }
    if (mission.beaconHealth <= 0) {
      completeStageMission(false, 'RELAY DESTROYED');
      addBurst(mission.beaconX, mission.beaconY, '#ff8d9d', 24, 170);
      return;
    }
    const distance = Math.hypot(player.x - mission.beaconX, player.y - mission.beaconY);
    if (distance <= mission.controlRadius) mission.progress = Math.min(mission.targetSeconds, mission.progress + dt);
    else mission.progress = Math.max(0, mission.progress - dt * 0.3);
    if (mission.progress >= mission.targetSeconds) secureMissionObjective();
  }

  function drawMissionBeacon() {
    const mission = game.mission;
    if (!mission || mission.type !== 'defense' || mission.resolved || !mission.active) return;
    const pulse = 1 + Math.sin(worldClock * 3.4) * 0.035;
    const color = mission.beaconHealth > 55 ? '#86efff' : (mission.beaconHealth > 25 ? '#ffd18a' : '#ff899e');
    glowCircle(mission.beaconX, mission.beaconY, mission.beaconRadius * 2.25, hexToRgba(color, 0.3), 0.18);
    ctx.save();
    ctx.strokeStyle = hexToRgba(color, 0.42); ctx.lineWidth = 1.5; ctx.setLineDash([8, 9]);
    ctx.beginPath(); ctx.arc(mission.beaconX, mission.beaconY, mission.controlRadius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = hexToRgba(color, 0.9); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(mission.beaconX, mission.beaconY, mission.beaconRadius * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = hexToRgba(color, 0.16); ctx.beginPath(); ctx.arc(mission.beaconX, mission.beaconY, mission.beaconRadius * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.translate(mission.beaconX, mission.beaconY); ctx.rotate(worldClock * 0.38);
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; polygon(ctx, 0, 0, 22, 4, Math.PI / 4); ctx.stroke();
    ctx.fillStyle = '#efffff'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = color; ctx.font = '800 9px ui-monospace,monospace'; ctx.textAlign = 'center';
    ctx.fillText('DEFEND RELAY', mission.beaconX, mission.beaconY + mission.beaconRadius + 19);
  }



  function beginNextStage() {
    if (game.wave >= getCampaignStageCount()) {
      endRun(true);
      return;
    }
    game.wave++;
    game.spawnedThisWave = 0;
    game.spawnTimer = 0.9;
    game.waveTimer = Rules.stageDuration(game.wave);
    game.waveMode = 'assault';
    beginStageMission();
    showToast(`${getPlanetConfig().name} · STAGE ${String(game.wave).padStart(2, '0')} / ${getCampaignStageCount()} · PRESSURE RISING`);
    updateHUD(true);
  }

  function updateWaves(dt) {
    if (game.waveMode === 'assault') {
      game.waveTimer -= dt;
      game.spawnTimer -= dt;
      let activeCount = 0;
      for (const enemy of game.enemies) if (!enemy.dead) activeCount++;
      if (game.spawnTimer <= 0 && activeCount < MAX_ACTIVE_ENEMIES) {
        spawnEnemy();
        game.spawnTimer = Rules.spawnInterval(game.wave, getPlanetConfig().spawnRate * (game.challenge?.modifiers?.spawnRateMultiplier || 1)) * rand(0.76, 1.28);
      }
      if (game.waveTimer <= 0) sealStageGate();
    } else if (game.waveMode === 'clearing') {
      if (game.enemies.every(e => e.dead)) {
        const encounter = Rules.bossEncounterForStage(game.wave, getCampaignStageCount());
        if (encounter === 'midboss') {
          spawnHerald();
        } else if (encounter === 'major') {
          spawnBoss();
        } else {
          game.waveMode = 'breather';
          game.breather = 3.5;
          game.score += 250;
          showToast(`STAGE ${String(game.wave).padStart(2, '0')} CLEARED · +250`);
          addBurst(W * 0.5, H * 0.5, '#88f6ff', 22, 160);
        }
      }
    } else if (game.waveMode === 'herald') {
      if (!game.herald) {
        game.waveMode = 'breather';
        game.breather = 3.5;
        addBurst(W * 0.5, H * 0.5, '#b8a2ff', 26, 190);
      }
    } else if (game.waveMode === 'breather') {
      game.breather -= dt;
      if (game.breather <= 0) beginNextStage();
    }
  }

  function findIncomingPlayerShot(enemy) {
    for (const bullet of game.bullets) {
      if (bullet.life <= 0) continue;
      const lookAhead = Math.min(0.52, bullet.life);
      const futureX = bullet.x + bullet.vx * lookAhead;
      const futureY = bullet.y + bullet.vy * lookAhead;
      if (Rules.segmentCircleHit(bullet.x, bullet.y, futureX, futureY, enemy.x, enemy.y, enemy.radius + bullet.radius + 16)) return bullet;
    }
    return null;
  }

  function updateEliteTrait(enemy, player, dt) {
    const trait = enemy.eliteTrait;
    if (!enemy.elite || !trait || enemy.dead) return;
    if (enemy.eliteTraitState === 'cooldown') {
      enemy.eliteTraitCooldown = Math.max(0, enemy.eliteTraitCooldown - dt);
      if (enemy.eliteTraitCooldown <= 0 && Math.hypot(player.x - enemy.x, player.y - enemy.y) < 560) {
        enemy.eliteTraitState = 'tell';
        enemy.eliteTraitTell = trait.warning;
        enemy.eliteTraitAngle = angleTo(enemy, player);
        const predicted = predictPlanetaryPilot(player, 0.42);
        enemy.eliteTraitTargetX = predicted.x;
        enemy.eliteTraitTargetY = predicted.y;
        if (trait.mechanic === 'step') {
          const side = enemy.orbitDirection || 1;
          const stepAngle = enemy.eliteTraitAngle + Math.PI * 0.5 * side;
          enemy.eliteTraitVX = Math.cos(stepAngle);
          enemy.eliteTraitVY = Math.sin(stepAngle);
          enemy.eliteTraitTravelled = 0;
        }
        floatText(enemy.x, enemy.y - enemy.radius - 12, trait.name, trait.color, 8);
      }
    } else if (enemy.eliteTraitState === 'tell') {
      enemy.eliteTraitTell = Math.max(0, enemy.eliteTraitTell - dt);
      if (enemy.eliteTraitTell <= 0) {
        enemy.eliteTraitState = 'active';
        enemy.eliteTraitActive = trait.duration;
        const targetX = enemy.eliteTraitTargetX ?? player.x;
        const targetY = enemy.eliteTraitTargetY ?? player.y;
        const damage = Math.max(4, Math.round(enemy.damage * (trait.damageScale ?? 0.3)));
        if (trait.mechanic === 'rift-echo') {
          const angle = Math.atan2(targetY - enemy.y, targetX - enemy.x);
          firePlanetaryEnemyShot(
            enemy.x, enemy.y, angle, trait.projectileSpeed, damage,
            trait.color, 'echo', { radius: 5, life: 3.25 }
          );
          addBurst(targetX, targetY, trait.color, 6, 72);
        } else if (trait.mechanic === 'cinder-wake') {
          const laneAngle = enemy.eliteTraitAngle + Math.PI * 0.5;
          const halfLength = trait.laneHalfLength;
          const x1 = clamp(targetX - Math.cos(laneAngle) * halfLength, 12, W - 12);
          const y1 = clamp(targetY - Math.sin(laneAngle) * halfLength, 12, H - 12);
          const x2 = clamp(targetX + Math.cos(laneAngle) * halfLength, 12, W - 12);
          const y2 = clamp(targetY + Math.sin(laneAngle) * halfLength, 12, H - 12);
          addPlanetaryHazard(x1, y1, x2, y2, enemy, 'fire', trait.hazardDuration, trait.hazardRadius);
          addBurst(targetX, targetY, trait.color, 8, 88);
        } else if (trait.mechanic === 'cryo-fan') {
          for (const offset of [-trait.shotSpread, 0, trait.shotSpread]) {
            firePlanetaryEnemyShot(
              enemy.x, enemy.y, enemy.eliteTraitAngle + offset,
              trait.projectileSpeed, damage, trait.color, 'planetShard',
              { radius: 5, life: 3.1, chillStacks: 1, chillDuration: trait.chillDuration }
            );
          }
          addBurst(enemy.x, enemy.y, trait.color, 8, 92);
        } else if (trait.mechanic === 'spore-bloom') {
          addPlanetaryField(
            targetX, targetY, trait.fieldRadius, trait.fieldLife, damage,
            trait.color, 'pollen', trait.fieldGrowthRate, trait.fieldMaxRadius
          );
          addBurst(targetX, targetY, trait.color, 9, 84);
        }
      }
    } else if (enemy.eliteTraitState === 'active') {
      if (trait.mechanic === 'step') {
        const remaining = Math.max(0, 90 - enemy.eliteTraitTravelled);
        const distance = Math.min(remaining, trait.stepSpeed * dt);
        enemy.x = clamp(enemy.x + enemy.eliteTraitVX * distance, enemy.radius, W - enemy.radius);
        enemy.y = clamp(enemy.y + enemy.eliteTraitVY * distance, enemy.radius, H - enemy.radius);
        enemy.eliteTraitTravelled += distance;
      }
      enemy.eliteTraitActive = Math.max(0, enemy.eliteTraitActive - dt);
      if (enemy.eliteTraitActive <= 0 || (trait.mechanic === 'step' && enemy.eliteTraitTravelled >= 90)) {
        enemy.eliteTraitState = 'cooldown';
        enemy.eliteTraitCooldown = trait.cooldown;
        enemy.eliteTraitActive = 0;
      }
    }
  }

  function firePlanetaryEnemyShot(x, y, angle, speed, damage, color, shape = 'planetShard', extra = {}) {
    addEnemyBullet({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      damage, radius: extra.radius || 5, life: extra.life || 3.4,
      color, shape, ...extra
    });
  }

  function addPlanetaryRing(enemy, color, speed, maxRadius, damage, gapAngle = null, chillStacks = 0, gapHalfAngle = 0.46, gapRotation = 0.42) {
    if (game.enemyBullets.length >= 150) game.enemyBullets.shift();
    addEnemyBullet({
      x: enemy.x, y: enemy.y, vx: 0, vy: 0, damage, radius: 8, life: maxRadius / speed,
      color, shape: 'planetRing', radialSpeed: speed, ringRadius: 10, maxRadius,
      gapAngle, gapHalfAngle: gapAngle === null ? Math.PI : gapHalfAngle,
      gapRotation: gapAngle === null ? 0 : gapRotation, chillStacks, edgeWidth: 12
    });
  }

  function firePlanetBossAttack(target, profile, angle) {
    if (!target || !profile) return false;
    if (profile.shape === 'planetRing') {
      addPlanetaryRing(
        target, profile.color, profile.speed, profile.maxRadius, profile.damage,
        angle, profile.chillStacks, profile.gapHalfAngle, profile.gapRotation
      );
      return true;
    }
    for (let i = 0; i < profile.count; i++) {
      const shotAngle = angle + (i - (profile.count - 1) / 2) * profile.spread;
      addEnemyBullet({
        x: target.x, y: target.y,
        vx: Math.cos(shotAngle) * profile.speed,
        vy: Math.sin(shotAngle) * profile.speed,
        damage: profile.damage, radius: profile.radius, life: profile.life,
        color: profile.color, shape: profile.shape,
        chillStacks: profile.chillStacks, chillDuration: profile.chillDuration,
        rootDuration: profile.rootDuration
      });
    }
    return true;
  }

  function addPlanetaryField(x, y, radius, life, damage, color, effect = 'chill', growthRate = 0, maxRadius = radius) {
    if (game.enemyBullets.length >= 150) game.enemyBullets.shift();
    addEnemyBullet({
      x, y, vx: 0, vy: 0, damage, radius: 7, life,
      color, shape: 'planetField', fieldRadius: radius, fieldEffect: effect,
      fieldGrowthRate: Math.max(0, growthRate), fieldMaxRadius: Math.max(radius, maxRadius),
      tickTimer: 0, tickInterval: effect === 'pollen' ? 0.68 : (effect === 'mycelium' ? 1.0 : 0.92),
      chillStacks: effect === 'pollen' ? 2 : 1
    });
  }

  function addPlanetaryMine(x, y, enemy, settings = {}) {
    if (game.enemyBullets.length >= 150) game.enemyBullets.shift();
    addEnemyBullet({
      x: clamp(x, 36, W - 36), y: clamp(y, 36, H - 36), vx: 0, vy: 0,
      damage: settings.damage ?? Math.max(5, Math.round(enemy.damage * 0.42)),
      radius: settings.radius || 7, life: settings.life || 4.4,
      color: settings.color || enemy.renderColor, shape: 'planetMine',
      armTimer: settings.armTimer ?? 0.82, triggerRadius: settings.triggerRadius || 62,
      blastRadius: settings.blastRadius || 76, effect: settings.effect || 'burn',
      triggerMode: settings.triggerMode || 'proximity', burstCount: settings.burstCount || 0,
      burstSpeed: settings.burstSpeed || 190, burstDamage: settings.burstDamage || 4
    });
  }

  function addPlanetaryHazard(x1, y1, x2, y2, enemy, kind = 'fire', duration = 1.65, radius = 9) {
    if (Math.hypot(x2 - x1, y2 - y1) < 1.5) return false;
    if (game.enemyHazards.length >= 110) game.enemyHazards.shift();
    game.enemyHazards.push({
      x1, y1, x2, y2, radius, damage: Math.max(4, Math.round(enemy.damage * (kind === 'rift' ? 0.22 : 0.34))),
      life: duration, maxLife: duration, kind,
      rootDuration: kind === 'root' ? 0.62 : 0,
      hitCooldown: 0, hitCooldownMax: kind === 'rift' ? 0.86 : 0.72
    });
    return true;
  }

  function predictPlanetaryPilot(pilot, lead = 0.38) {
    return {
      x: clamp(pilot.x + (pilot.vx || 0) * lead, 64, W - 64),
      y: clamp(pilot.y + (pilot.vy || 0) * lead, 64, H - 64)
    };
  }

  function beginPlanetaryEnemyTell(enemy, pilot, profile, lead = 0.38) {
    enemy.planetaryTell = profile.warning;
    enemy.planetaryAngle = angleTo(enemy, pilot);
    const predicted = predictPlanetaryPilot(pilot, lead);
    enemy.planetaryTargetX = predicted.x;
    enemy.planetaryTargetY = predicted.y;
  }

  function finishPlanetaryEnemyAttack(enemy, profile) {
    enemy.planetaryTimer = profile.cooldown;
    enemy.planetaryTell = 0;
    enemy.planetaryState = 'stalk';
  }

  function planetaryEnemyDamage(enemy, profile, scale = profile.damageScale) {
    return Math.max(4, Math.round(enemy.damage * scale));
  }

  function movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, desired, approach = 0.62, retreat = 0.28, orbit = 0.16) {
    const dx = direction.x, dy = direction.y;
    const side = enemy.orbitDirection;
    const perpendicularX = -dy * side;
    const perpendicularY = dx * side;
    if (distanceToPilot > desired + 35) {
      enemy.x += dx * speed * approach * dt;
      enemy.y += dy * speed * approach * dt;
    } else if (distanceToPilot < desired - 45) {
      enemy.x -= dx * speed * retreat * dt;
      enemy.y -= dy * speed * retreat * dt;
    } else {
      enemy.x += perpendicularX * speed * orbit * dt;
      enemy.y += perpendicularY * speed * orbit * dt;
    }
  }

  function updatePlanetaryEnemy(enemy, pilot, dt, distanceToPilot, direction, speed) {
    const profile = PLANETARY_ENEMY_RUNTIME_PROFILES[enemy.type];
    if (!profile) return false;
    const dx = direction.x, dy = direction.y;
    const perpendicularX = -dy * enemy.orbitDirection;
    const perpendicularY = dx * enemy.orbitDirection;
    const inRange = distanceToPilot < profile.range;

    if (enemy.type === 'riftReaver') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 250, 0.74, 0.12, 0.18);
      if (enemy.planetaryState === 'tell') {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          enemy.planetaryOriginX = enemy.x; enemy.planetaryOriginY = enemy.y;
          const away = Rules.normalizeVector(enemy.x - pilot.x, enemy.y - pilot.y);
          enemy.x = clamp(pilot.x + away.x * 156 + perpendicularX * 86, enemy.radius + 8, W - enemy.radius - 8);
          enemy.y = clamp(pilot.y + away.y * 156 + perpendicularY * 86, enemy.radius + 8, H - enemy.radius - 8);
          enemy.phaseInvuln = 0.34; enemy.planetaryState = 'recovery'; enemy.planetaryTimer2 = 0.42;
          const attackAngle = angleTo(enemy, pilot);
          for (const offset of [-0.28, 0, 0.28]) firePlanetaryEnemyShot(enemy.x, enemy.y, attackAngle + offset, 225, planetaryEnemyDamage(enemy, profile), '#bd9dff', 'planetShard', { radius: 5 });
          addBurst(enemy.x, enemy.y, '#b99aff', 14, 138);
        }
      } else if (enemy.planetaryState === 'recovery') {
        enemy.planetaryTimer2 -= dt;
        if (enemy.planetaryTimer2 <= 0) finishPlanetaryEnemyAttack(enemy, profile);
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) {
          beginPlanetaryEnemyTell(enemy, pilot, profile); enemy.planetaryState = 'tell';
          enemy.planetaryTargetX = clamp(pilot.x + dx * 118, 70, W - 70);
          enemy.planetaryTargetY = clamp(pilot.y + dy * 118, 70, H - 70);
        }
      }
    } else if (enemy.type === 'prismSentry') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 328, 0.28, 0.08, 0.06);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const angle = enemy.planetaryAngle;
          for (const offset of [-0.34, 0, 0.34]) firePlanetaryEnemyShot(enemy.x, enemy.y, angle + offset, 238, planetaryEnemyDamage(enemy, profile), '#f7b4ff', 'prism', { radius: 5 });
          finishPlanetaryEnemyAttack(enemy, profile); addBurst(enemy.x, enemy.y, '#f5b8ff', 9, 100);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'echoStalker') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 288, 0.82, 0.3, 0.32);
      if (enemy.planetaryState === 'echo-second') {
        enemy.planetaryTimer2 -= dt;
        if (enemy.planetaryTimer2 <= 0) {
          firePlanetaryEnemyShot(enemy.x, enemy.y, angleTo(enemy, pilot), 258, planetaryEnemyDamage(enemy, profile), '#a7d8ff', 'echo', { radius: 5 });
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          firePlanetaryEnemyShot(enemy.x, enemy.y, enemy.planetaryAngle, 235, planetaryEnemyDamage(enemy, profile), '#d0b5ff', 'echo', { radius: 5 });
          enemy.planetaryState = 'echo-second'; enemy.planetaryTimer2 = 0.34;
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'foldMarauder') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 310, 0.66, 0.2, 0.18);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const gateX = enemy.planetaryTargetX, gateY = enemy.planetaryTargetY;
          const oldX = enemy.x, oldY = enemy.y;
          enemy.x = clamp(gateX - dx * 72, enemy.radius, W - enemy.radius);
          enemy.y = clamp(gateY - dy * 72, enemy.radius, H - enemy.radius);
          enemy.phaseInvuln = 0.24;
          const gateAngle = Math.atan2(gateY - oldY, gateX - oldX);
          firePlanetaryEnemyShot(oldX, oldY, gateAngle, 215, planetaryEnemyDamage(enemy, profile), '#b59aff', 'cross', { radius: 5 });
          firePlanetaryEnemyShot(enemy.x, enemy.y, angleTo(enemy, pilot), 238, planetaryEnemyDamage(enemy, profile, 0.82), '#91dcff', 'cross', { radius: 5 });
          addBurst(oldX, oldY, '#aa8fff', 8, 100); addBurst(enemy.x, enemy.y, '#95dfff', 13, 135);
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) {
          beginPlanetaryEnemyTell(enemy, pilot, profile);
          const offset = enemy.orbitDirection * 176;
          enemy.planetaryTargetX = clamp(pilot.x + perpendicularX * offset, 66, W - 66);
          enemy.planetaryTargetY = clamp(pilot.y + perpendicularY * offset, 66, H - 66);
        }
      }
    } else if (enemy.type === 'voidHarrier') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 340, 0.48, 0.12, 0.3);
      enemy.planetaryTimer -= dt;
      if (enemy.planetaryTimer <= 0 && inRange) {
        enemy.planetaryAngle = Math.atan2(pilot.y - enemy.y, pilot.x - enemy.x) + worldClock * 0.18;
        addPlanetaryRing(enemy, '#b5a0ff', 142, Math.min(470, Math.hypot(W, H) * 0.47), planetaryEnemyDamage(enemy, profile), enemy.planetaryAngle, 0);
        finishPlanetaryEnemyAttack(enemy, profile);
        addBurst(enemy.x, enemy.y, '#ad9cff', 15, 148);
      }
      enemy.planetaryAngle += dt * 0.34;
    } else if (enemy.type === 'slagBurrower') {
      if (enemy.planetaryState === 'burrow') {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        const travel = Math.min(1, dt * 2.2);
        enemy.x += (enemy.planetaryTargetX - enemy.x) * travel;
        enemy.y += (enemy.planetaryTargetY - enemy.y) * travel;
        if (enemy.planetaryTell <= 0) {
          enemy.planetaryBurrowed = false; enemy.phaseInvuln = 0.24;
          addPlanetaryRing(enemy, '#ff8a54', 180, 180, planetaryEnemyDamage(enemy, profile, 0.58), null, 0);
          addBurst(enemy.x, enemy.y, '#ff7b4a', 22, 185);
          enemy.planetaryState = 'recovery'; enemy.planetaryTimer2 = 0.5;
        }
      } else if (enemy.planetaryState === 'recovery') {
        enemy.planetaryTimer2 -= dt;
        if (enemy.planetaryTimer2 <= 0) finishPlanetaryEnemyAttack(enemy, profile);
      } else {
        movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 240, 0.58, 0.2, 0.14);
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) {
          beginPlanetaryEnemyTell(enemy, pilot, profile); enemy.planetaryState = 'burrow'; enemy.planetaryBurrowed = true;
          enemy.phaseInvuln = 1.4;
        }
      }
    } else if (enemy.type === 'emberBomber') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 360, 0.48, 0.08, 0.12);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const point = predictPlanetaryPilot(pilot, 0.62);
          const sideX = -Math.sin(enemy.planetaryAngle) * 86;
          const sideY = Math.cos(enemy.planetaryAngle) * 86;
          addPlanetaryMine(point.x + sideX, point.y + sideY, enemy, { armTimer: 0.7, life: 3.6, triggerMode: 'timer', effect: 'burn', color: '#ff9251', blastRadius: 78 });
          addPlanetaryMine(point.x - sideX, point.y - sideY, enemy, { armTimer: 1.18, life: 3.9, triggerMode: 'timer', effect: 'burn', color: '#ffc06a', blastRadius: 78 });
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'obsidianReaver') {
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const angle = angleTo(enemy, pilot);
          const targetAngle = angleTo(enemy, pilot);
          if (distanceToPilot < 158 && Rules.isAngleInArc(targetAngle, enemy.planetaryAngle, 0.88)) {
            const canBurn = pilot.invuln <= 0;
            hitPlayer(planetaryEnemyDamage(enemy, profile), enemy.x, enemy.y);
            if (canBurn && game.phase === 'playing') ignitePlayer(2.4, 1.1);
          }
          addPlanetaryRing(enemy, '#ff965e', 220, 106, planetaryEnemyDamage(enemy, profile, 0.18), null, 0);
          finishPlanetaryEnemyAttack(enemy, profile); addBurst(enemy.x, enemy.y, '#ffad72', 12, 126);
        }
      } else {
        movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 126, 0.92, 0.12, 0.1);
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && distanceToPilot < 250) {
          enemy.planetaryAngle = angleTo(enemy, pilot);
          enemy.planetaryTell = profile.warning;
        }
      }
    } else if (enemy.type === 'ventCaller') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 390, 0.32, 0.08, 0.2);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const point = predictPlanetaryPilot(pilot, 0.44);
          for (let i = 0; i < 3; i++) addPlanetaryMine(
            point.x + Math.cos(enemy.planetaryAngle + i * Math.PI * 2 / 3) * 98,
            point.y + Math.sin(enemy.planetaryAngle + i * Math.PI * 2 / 3) * 98,
            enemy, { armTimer: 0.95 + i * 0.48, life: 3.2 + i * 0.48, triggerMode: 'timer',
              effect: 'burn', color: '#ff754d', blastRadius: 58, radius: 8 }
          );
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'ashMason') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 360, 0.28, 0.08, 0.08);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const length = Math.hypot(W, H) * 0.55;
          const a = enemy.planetaryAngle + Math.PI / 2;
          addPlanetaryHazard(
            clamp(enemy.planetaryTargetX - Math.cos(a) * length, 8, W - 8),
            clamp(enemy.planetaryTargetY - Math.sin(a) * length, 8, H - 8),
            clamp(enemy.planetaryTargetX + Math.cos(a) * length, 8, W - 8),
            clamp(enemy.planetaryTargetY + Math.sin(a) * length, 8, H - 8),
            enemy, 'fire', 1.65, 11
          );
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'frostHowler') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 220, 0.72, 0.18, 0.18);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          addPlanetaryRing(enemy, '#9deaff', 152, 310, planetaryEnemyDamage(enemy, profile), null, 1);
          finishPlanetaryEnemyAttack(enemy, profile); addBurst(enemy.x, enemy.y, '#9deaff', 18, 170);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && distanceToPilot < profile.range) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'crystalMason') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 330, 0.32, 0.08, 0.12);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const radius = 82, centerX = enemy.planetaryTargetX, centerY = enemy.planetaryTargetY;
          const points = Array.from({ length: 3 }, (_, i) => ({
            x: centerX + Math.cos(enemy.planetaryAngle + i * Math.PI * 2 / 3) * radius,
            y: centerY + Math.sin(enemy.planetaryAngle + i * Math.PI * 2 / 3) * radius
          }));
          for (let i = 0; i < 3; i++) addPlanetaryHazard(points[i].x, points[i].y, points[(i + 1) % 3].x, points[(i + 1) % 3].y, enemy, 'ice', 2.25, 8);
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'mirrorStag') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 260, 0.92, 0.26, 0.3);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const oldAngle = enemy.planetaryAngle;
          enemy.x = clamp(enemy.x + perpendicularX * 108, enemy.radius, W - enemy.radius);
          enemy.y = clamp(enemy.y + perpendicularY * 108, enemy.radius, H - enemy.radius);
          const newAngle = angleTo(enemy, pilot);
          firePlanetaryEnemyShot(enemy.x, enemy.y, oldAngle, 240, planetaryEnemyDamage(enemy, profile), '#a8d9ff', 'ice', { radius: 5, chillStacks: 1, chillDuration: 1.2 });
          firePlanetaryEnemyShot(enemy.x, enemy.y, newAngle, 240, planetaryEnemyDamage(enemy, profile), '#dcf7ff', 'ice', { radius: 5, chillStacks: 1, chillDuration: 1.2 });
          enemy.phaseInvuln = 0.2; finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'snowSeer') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 430, 0.3, 0.06, 0.1);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          addPlanetaryField(enemy.planetaryTargetX, enemy.planetaryTargetY, 84, 3.6, planetaryEnemyDamage(enemy, profile, 0.12), '#9cecff', 'chill');
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'avalancheManta') {
      if (enemy.planetaryState === 'glide') {
        const oldX = enemy.x, oldY = enemy.y;
        enemy.x = clamp(enemy.x + enemy.planetaryVX * dt, enemy.radius, W - enemy.radius);
        enemy.y = clamp(enemy.y + enemy.planetaryVY * dt, enemy.radius, H - enemy.radius);
        enemy.planetaryDashTimer -= dt;
        enemy.planetaryTrailTimer -= dt;
        if (enemy.planetaryTrailTimer <= 0 && Math.hypot(enemy.x - oldX, enemy.y - oldY) > 4) {
          addPlanetaryHazard(oldX, oldY, enemy.x, enemy.y, enemy, 'ice', 1.5, 8);
          enemy.planetaryTrailTimer = 0.08;
        }
        if (enemy.planetaryDashTimer <= 0) {
          for (let i = -2; i <= 2; i++) firePlanetaryEnemyShot(enemy.x, enemy.y, enemy.planetaryAngle + i * 0.2, 215, planetaryEnemyDamage(enemy, profile, 0.5), '#a8ecff', 'ice', { radius: 4.5, chillStacks: 1, chillDuration: 1.2 });
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          enemy.planetaryState = 'glide'; enemy.planetaryDashTimer = 0.72; enemy.planetaryTrailTimer = 0;
          enemy.planetaryVX = Math.cos(enemy.planetaryAngle) * 430;
          enemy.planetaryVY = Math.sin(enemy.planetaryAngle) * 430;
        }
      } else {
        movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 300, 0.65, 0.14, 0.22);
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'vinePouncer') {
      if (enemy.planetaryState === 'leap') {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        const travel = Math.min(1, dt * 2.8);
        enemy.x += (enemy.planetaryTargetX - enemy.x) * travel;
        enemy.y += (enemy.planetaryTargetY - enemy.y) * travel;
        if (enemy.planetaryTell <= 0) {
          enemy.phaseInvuln = 0; enemy.planetaryState = 'stalk';
          const a = enemy.planetaryAngle, length = 118;
          addPlanetaryHazard(enemy.x - Math.cos(a) * length, enemy.y - Math.sin(a) * length, enemy.x + Math.cos(a) * length, enemy.y + Math.sin(a) * length, enemy, 'root', 2.1, 9);
          addPlanetaryHazard(enemy.x - Math.cos(a + Math.PI / 2) * length, enemy.y - Math.sin(a + Math.PI / 2) * length, enemy.x + Math.cos(a + Math.PI / 2) * length, enemy.y + Math.sin(a + Math.PI / 2) * length, enemy, 'root', 2.1, 9);
          enemy.planetaryTimer = profile.cooldown;
        }
      } else {
        movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 244, 0.82, 0.18, 0.16);
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && distanceToPilot < profile.range) {
          beginPlanetaryEnemyTell(enemy, pilot, profile); enemy.planetaryState = 'leap'; enemy.phaseInvuln = profile.warning + 0.1;
        }
      }
    } else if (enemy.type === 'pollenHexer') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 380, 0.35, 0.08, 0.24);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          addPlanetaryField(enemy.planetaryTargetX, enemy.planetaryTargetY, 92, 4.0, planetaryEnemyDamage(enemy, profile, 0.1), '#b8ea82', 'pollen');
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'seedMortar') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 435, 0.24, 0.05, 0.08);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const point = predictPlanetaryPilot(pilot, 0.5);
          for (let i = 0; i < 3; i++) addPlanetaryMine(
            point.x + Math.cos(enemy.planetaryAngle + i * Math.PI * 2 / 3) * 104,
            point.y + Math.sin(enemy.planetaryAngle + i * Math.PI * 2 / 3) * 104,
            enemy, { armTimer: 0.92, life: 4.6, triggerMode: 'proximity', effect: 'thorn',
              color: '#a7e88b', triggerRadius: 72, burstCount: 6, burstDamage: planetaryEnemyDamage(enemy, profile, 0.18), blastRadius: 54 }
          );
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'mycelialOracle') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 410, 0.26, 0.05, 0.14);
      enemy.planetaryTimer -= dt;
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          let healed = 0;
          for (const ally of game.enemies) {
            if (ally.dead || ally === enemy || Math.hypot(ally.x - enemy.x, ally.y - enemy.y) > 285) continue;
            const repair = Math.min(ally.maxHp * 0.16, ally.maxHp - ally.hp);
            if (repair > 0) { ally.hp += repair; ally.flash = Math.max(ally.flash, 0.08); healed++; }
            ally.mycelialSpeedTimer = Math.max(ally.mycelialSpeedTimer || 0, 1.7);
          }
          addBurst(enemy.x, enemy.y, '#a4ed91', 18 + healed * 2, 150);
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else if (enemy.planetaryTimer <= 0 && distanceToPilot < profile.range) beginPlanetaryEnemyTell(enemy, pilot, profile);
    } else if (enemy.type === 'thornTitan') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 360, 0.26, 0.05, 0.1);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const cx = enemy.planetaryTargetX, cy = enemy.planetaryTargetY;
          const directions = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
          for (const angle of directions) {
            const reach = Math.hypot(W, H) * 0.43;
            addPlanetaryHazard(
              clamp(cx, 10, W - 10), clamp(cy, 10, H - 10),
              clamp(cx + Math.cos(angle) * reach, 10, W - 10),
              clamp(cy + Math.sin(angle) * reach, 10, H - 10),
              enemy, 'root', 2.15, 12
            );
          }
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }

    } else if (enemy.type === 'riftArchivist') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 390, 0.3, 0.08, 0.18);
      enemy.planetaryPathSampleTimer = Math.max(0, (enemy.planetaryPathSampleTimer || 0) - dt);
      if (enemy.planetaryState === 'replay') {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const path = enemy.planetaryPath || [];
          const stride = Math.max(1, Math.ceil((path.length - 1) / 5));
          for (let i = 0; i < path.length - 1; i += stride) {
            const end = path[Math.min(path.length - 1, i + stride)];
            if (end) addPlanetaryHazard(path[i].x, path[i].y, end.x, end.y, enemy, 'rift', 1.45, 7);
          }
          path.length = 0;
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        if (enemy.planetaryPathSampleTimer <= 0) {
          const path = enemy.planetaryPath || (enemy.planetaryPath = []);
          path.push({ x: pilot.x, y: pilot.y });
          if (path.length > 10) path.shift();
          enemy.planetaryPathSampleTimer = 0.18;
        }
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange && (enemy.planetaryPath || []).length >= 4) {
          beginPlanetaryEnemyTell(enemy, pilot, profile);
          enemy.planetaryState = 'replay';
        }
      }
    } else if (enemy.type === 'pyroclastCourier') {
      if (enemy.planetaryState === 'zigzag-first' || enemy.planetaryState === 'zigzag-second') {
        const oldX = enemy.x, oldY = enemy.y;
        enemy.x = clamp(enemy.x + enemy.planetaryVX * dt, enemy.radius, W - enemy.radius);
        enemy.y = clamp(enemy.y + enemy.planetaryVY * dt, enemy.radius, H - enemy.radius);
        enemy.planetaryTrailTimer -= dt;
        if (enemy.planetaryTrailTimer <= 0 && Math.hypot(enemy.x - oldX, enemy.y - oldY) > 3) {
          addPlanetaryHazard(oldX, oldY, enemy.x, enemy.y, enemy, 'fire', 1.15, 8);
          enemy.planetaryTrailTimer = 0.08;
        }
        enemy.planetaryDashTimer -= dt;
        if (enemy.planetaryDashTimer <= 0) {
          if (enemy.planetaryState === 'zigzag-first') {
            const next = Rules.normalizeVector(enemy.planetaryTarget2X - enemy.x, enemy.planetaryTarget2Y - enemy.y);
            enemy.planetaryVX = next.x * 455;
            enemy.planetaryVY = next.y * 455;
            enemy.planetaryState = 'zigzag-second';
            enemy.planetaryDashTimer = 0.48;
            enemy.planetaryTrailTimer = 0;
          } else {
            finishPlanetaryEnemyAttack(enemy, profile);
          }
        }
      } else if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const first = Rules.normalizeVector(enemy.planetaryTargetX - enemy.x, enemy.planetaryTargetY - enemy.y);
          enemy.planetaryVX = first.x * 455;
          enemy.planetaryVY = first.y * 455;
          enemy.planetaryState = 'zigzag-first';
          enemy.planetaryDashTimer = 0.3;
          enemy.planetaryTrailTimer = 0;
        }
      } else {
        movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 330, 0.78, 0.1, 0.18);
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && distanceToPilot < profile.range) {
          beginPlanetaryEnemyTell(enemy, pilot, profile, 0.4);
          const predicted = predictPlanetaryPilot(pilot, 0.4);
          const sideX = perpendicularX * 132, sideY = perpendicularY * 132;
          enemy.planetaryTargetX = clamp(predicted.x + sideX, 70, W - 70);
          enemy.planetaryTargetY = clamp(predicted.y + sideY, 70, H - 70);
          enemy.planetaryTarget2X = clamp(predicted.x - sideX + dx * 54, 70, W - 70);
          enemy.planetaryTarget2Y = clamp(predicted.y - sideY + dy * 54, 70, H - 70);
        }
      }
    } else if (enemy.type === 'hailScribe') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 450, 0.22, 0.05, 0.06);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          const centerX = clamp(enemy.planetaryTargetX, 160, W - 160);
          const lanes = [-126, -42, 42, 126];
          for (let lane = 0; lane < lanes.length; lane++) {
            firePlanetaryEnemyShot(
              centerX + lanes[lane], -32 - (lane % 2) * 64, Math.PI / 2, 224,
              planetaryEnemyDamage(enemy, profile), '#a2efff', 'ice',
              { radius: 6, life: 4.5, chillStacks: 1, chillDuration: 0.9 }
            );
          }
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    } else if (enemy.type === 'mycelialBloom') {
      movePlanetaryEnemy(enemy, direction, speed, dt, distanceToPilot, 350, 0.28, 0.06, 0.1);
      if (enemy.planetaryTell > 0) {
        enemy.planetaryTell = Math.max(0, enemy.planetaryTell - dt);
        if (enemy.planetaryTell <= 0) {
          addPlanetaryField(
            enemy.planetaryTargetX, enemy.planetaryTargetY, 38, 4.8,
            planetaryEnemyDamage(enemy, profile), '#c7e88a', 'mycelium', 30, 182
          );
          finishPlanetaryEnemyAttack(enemy, profile);
        }
      } else {
        enemy.planetaryTimer -= dt;
        if (enemy.planetaryTimer <= 0 && inRange) beginPlanetaryEnemyTell(enemy, pilot, profile);
      }
    }
    return true;
  }

  function updateEnemies(dt) {
    const p = game.player;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      enemy.previousX = enemy.x;
      enemy.previousY = enemy.y;
      enemy.phase += dt;
      enemy.flash = Math.max(0, enemy.flash - dt);
      enemy.slow = Math.max(0, enemy.slow - dt);
      enemy.contactTimer = Math.max(0, (enemy.contactTimer || 0) - dt);
      enemy.phaseInvuln = Math.max(0, (enemy.phaseInvuln || 0) - dt);
      enemy.evadeTimer = Math.max(0, (enemy.evadeTimer || 0) - dt);
      enemy.evadeCooldown = Math.max(0, (enemy.evadeCooldown || 0) - dt);
      if (enemy.relayShielded) {
        enemy.relayShieldTimer = Math.max(0, (enemy.relayShieldTimer || 0) - dt);
        if (enemy.relayShieldTimer <= 0 || enemy.shieldHp <= 0) {
          enemy.relayShielded = false;
          enemy.relayShieldTimer = 0;
          enemy.shieldHp = 0;
          enemy.shieldMax = 0;
          enemy.shieldRegen = 0;
          enemy.shieldRegenDelay = 0;
        }
      }
      if (enemy.shieldMax > 0) {
        enemy.shieldRegenDelay = Math.max(0, (enemy.shieldRegenDelay || 0) - dt);
        if (enemy.shieldRegenDelay <= 0 && enemy.shieldHp < enemy.shieldMax) {
          enemy.shieldHp = Math.min(enemy.shieldMax, enemy.shieldHp + enemy.shieldRegen * dt);
        }
      }
      if (enemy.hero && enemy.heroShieldMax > 0) {
        enemy.heroShieldDelay = Math.max(0, (enemy.heroShieldDelay || 0) - dt);
        enemy.heroShield = Rules.regenerateHeroShield(
          enemy.heroShield, enemy.heroShieldMax, dt, enemy.heroShieldDelay, enemy.heroShieldRegen || 8
        );
      }
      const dx = p.x - enemy.x, dy = p.y - enemy.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const dir = { x: dx / dist, y: dy / dist };
      if (game.planetId === 'verdant-9' && enemy.type === 'sporeling') {
        enemy.verdantNetworkScanTimer = Math.max(0, (enemy.verdantNetworkScanTimer || 0) - dt);
        enemy.verdantNetworkTimer = Math.max(0, (enemy.verdantNetworkTimer || 0) - dt);
        if (enemy.verdantNetworkScanTimer <= 0) {
          enemy.verdantNetworkScanTimer = 0.24;
          if (isVerdantNetworkActiveAt(enemy.x, enemy.y)) enemy.verdantNetworkTimer = 0.42;
        }
      }
      const inGravityWake = game.weather?.type === 'gravity' && Math.hypot(enemy.x - game.weather.x, enemy.y - game.weather.y) < game.weather.radius;
      const speed = enemy.speed * (enemy.slow > 0 ? 0.48 : 1) * (inGravityWake ? 0.74 : 1) *
        ((enemy.mycelialSpeedTimer || 0) > 0 ? 1.18 : 1) * ((enemy.verdantNetworkTimer || 0) > 0 ? 1.1 : 1);
      enemy.mycelialSpeedTimer = Math.max(0, (enemy.mycelialSpeedTimer || 0) - dt);
      if (updatePlanetaryEnemy(enemy, p, dt, dist, dir, speed)) {
        // Planet-exclusive enemies use their own bounded behavior profile.
      } else if (enemy.type === 'riftConductor') {
        const desired = 286;
        if (dist > desired + 38) { enemy.x += dir.x * speed * 0.58 * dt; enemy.y += dir.y * speed * 0.58 * dt; }
        else if (dist < desired - 48) { enemy.x -= dir.x * speed * 0.32 * dt; enemy.y -= dir.y * speed * 0.32 * dt; }
        else { enemy.x += -dir.y * speed * 0.24 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.24 * enemy.orbitDirection * dt; }
        if (enemy.conductorTell > 0) {
          enemy.conductorTell = Math.max(0, enemy.conductorTell - dt);
          if (enemy.conductorTell <= 0) { fireRiftConductorBurst(enemy); enemy.conductorTimer = Rules.riftConductorProfile(enemy.damage).cooldown; }
        } else {
          enemy.conductorTimer -= dt;
          if (enemy.conductorTimer <= 0 && dist < 650) { enemy.conductorAngle = angleTo(enemy, p); enemy.conductorTell = Rules.riftConductorProfile(enemy.damage).warning; }
        }
      } else if (enemy.type === 'nullAnchor') {
        const profile = Rules.nullAnchorProfile(game.wave);
        if (enemy.anchorActive > 0) {
          enemy.anchorActive = Math.max(0, enemy.anchorActive - dt);
          const anchorDX = enemy.anchorX - p.x, anchorDY = enemy.anchorY - p.y;
          const anchorDistance = Math.max(1, Math.hypot(anchorDX, anchorDY));
          if (anchorDistance < profile.radius) {
            const pull = (1 - anchorDistance / profile.radius) * profile.pull * dt;
            p.x = clamp(p.x + anchorDX / anchorDistance * pull, p.radius, W - p.radius);
            p.y = clamp(p.y + anchorDY / anchorDistance * pull, p.radius, H - p.radius);
            enemy.anchorHitTimer = Math.max(0, enemy.anchorHitTimer - dt);
            if (anchorDistance < profile.coreRadius && enemy.anchorHitTimer <= 0 && p.invuln <= 0) {
              hitPlayer(profile.damage, enemy.anchorX, enemy.anchorY);
              enemy.anchorHitTimer = profile.tickInterval;
            }
          }
          if (enemy.anchorActive <= 0) enemy.anchorHitTimer = 0;
        } else if (enemy.anchorTell > 0) {
          enemy.anchorTell = Math.max(0, enemy.anchorTell - dt);
          if (enemy.anchorTell <= 0) {
            enemy.anchorActive = profile.duration; enemy.anchorHitTimer = 0.25;
            game.rings.push({ x: enemy.anchorX, y: enemy.anchorY, radius: 12, maxRadius: profile.radius, life: 0.45, maxLife: 0.45, color: '#b59cff', heavy: true });
            addBurst(enemy.anchorX, enemy.anchorY, '#9b80ff', 18, 155);
          }
        } else {
          enemy.anchorTimer -= dt;
          if (enemy.anchorTimer <= 0 && dist < 570) {
            const angle = angleTo(enemy, p);
            enemy.anchorX = clamp(p.x + (p.vx || 0) * 0.42 + Math.cos(angle) * 128, 82, W - 82);
            enemy.anchorY = clamp(p.y + (p.vy || 0) * 0.42 + Math.sin(angle) * 128, 82, H - 82);
            enemy.anchorTell = profile.warning; enemy.anchorTimer = profile.cooldown;
          }
        }
        if (dist > 350) { enemy.x += dir.x * speed * 0.48 * dt; enemy.y += dir.y * speed * 0.48 * dt; }
        else { enemy.x += -dir.y * speed * 0.18 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.18 * enemy.orbitDirection * dt; }
      } else if (enemy.type === 'ashwing') {
        const profile = Rules.ashwingDiveProfile(enemy.damage);
        if (enemy.ashwingState === 'tell') {
          enemy.ashwingTell = Math.max(0, enemy.ashwingTell - dt);
          if (enemy.ashwingTell <= 0) {
            enemy.ashwingState = 'dash'; enemy.ashwingDashTimer = profile.duration;
            enemy.ashwingVX = Math.cos(enemy.ashwingAngle) * profile.speed; enemy.ashwingVY = Math.sin(enemy.ashwingAngle) * profile.speed;
            sound('dash');
          }
        } else if (enemy.ashwingState === 'dash') {
          const oldX = enemy.x, oldY = enemy.y;
          enemy.x = clamp(enemy.x + enemy.ashwingVX * dt, enemy.radius, W - enemy.radius);
          enemy.y = clamp(enemy.y + enemy.ashwingVY * dt, enemy.radius, H - enemy.radius);
          enemy.ashwingTrailTimer -= dt;
          if (enemy.ashwingTrailTimer <= 0) { addEnemyHazardSegment(oldX, oldY, enemy.x, enemy.y, profile.trailDamage, profile.trailLife); enemy.ashwingTrailTimer = 0.075; }
          enemy.ashwingDashTimer = Math.max(0, enemy.ashwingDashTimer - dt);
          if (enemy.ashwingDashTimer <= 0 || enemy.x === enemy.radius || enemy.x === W - enemy.radius || enemy.y === enemy.radius || enemy.y === H - enemy.radius) {
            enemy.ashwingState = 'stalk'; enemy.ashwingTimer = profile.cooldown; addBurst(enemy.x, enemy.y, '#ff9a57', 14, 145);
          }
        } else {
          if (dist > 270) { enemy.x += dir.x * speed * 0.88 * dt; enemy.y += dir.y * speed * 0.88 * dt; }
          else { enemy.x += -dir.y * speed * 0.28 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.28 * enemy.orbitDirection * dt; }
          enemy.ashwingTimer -= dt;
          if (enemy.ashwingTimer <= 0 && dist < 620) {
            const tx = p.x + (p.vx || 0) * 0.42, ty = p.y + (p.vy || 0) * 0.42;
            enemy.ashwingAngle = Math.atan2(ty - enemy.y, tx - enemy.x); enemy.ashwingState = 'tell'; enemy.ashwingTell = profile.warning;
          }
        }
      } else if (enemy.type === 'basaltBulwark') {
        const profile = BASALT_BULWARK_PROFILE; enemy.guardActive = Math.max(0, (enemy.guardActive || 0) - dt);
        if (enemy.guardTell > 0) {
          enemy.guardTell = Math.max(0, enemy.guardTell - dt);
          if (enemy.guardTell <= 0) { enemy.guardActive = profile.duration; enemy.guardTimer = profile.cooldown; addBurst(enemy.x, enemy.y, '#ffc18a', 12, 95); }
        } else if (enemy.guardActive <= 0) {
          enemy.guardTimer -= dt;
          if (enemy.guardTimer <= 0 && dist < 560) { enemy.guardAngle = angleTo(enemy, p); enemy.guardTell = profile.warning; }
        }
        if (dist > 224) { enemy.x += dir.x * speed * 0.56 * dt; enemy.y += dir.y * speed * 0.56 * dt; }
        else if (dist < 156) { enemy.x -= dir.x * speed * 0.22 * dt; enemy.y -= dir.y * speed * 0.22 * dt; }
        else { enemy.x += -dir.y * speed * 0.1 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.1 * enemy.orbitDirection * dt; }
      } else if (enemy.type === 'cryoSapper') {
        const profile = Rules.cryoSapperMineProfile(enemy.damage);
        if (dist > 328) { enemy.x += dir.x * speed * 0.66 * dt; enemy.y += dir.y * speed * 0.66 * dt; }
        else if (dist < 205) { enemy.x -= dir.x * speed * 0.42 * dt; enemy.y -= dir.y * speed * 0.42 * dt; }
        else { enemy.x += -dir.y * speed * 0.24 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.24 * enemy.orbitDirection * dt; }
        if (enemy.mineTell > 0) {
          enemy.mineTell = Math.max(0, enemy.mineTell - dt);
          if (enemy.mineTell <= 0) { addCryoMine(enemy.mineX, enemy.mineY, enemy.damage); enemy.mineTimer = profile.cooldown; }
        } else {
          enemy.mineTimer -= dt;
          if (enemy.mineTimer <= 0 && dist < 560) {
            const angle = angleTo(enemy, p);
            enemy.mineX = clamp(p.x + (p.vx || 0) * 0.48 + Math.cos(angle + Math.PI) * 132, 68, W - 68);
            enemy.mineY = clamp(p.y + (p.vy || 0) * 0.48 + Math.sin(angle + Math.PI) * 132, 68, H - 68);
            enemy.mineTell = profile.warning;
          }
        }
      } else if (enemy.type === 'auroraLancer') {
        const profile = Rules.auroraLancerProfile(enemy.damage);
        if (enemy.auroraState === 'tell') {
          enemy.auroraTell = Math.max(0, enemy.auroraTell - dt);
          if (enemy.auroraTell <= 0) {
            enemy.auroraState = 'dash'; enemy.auroraDashTimer = profile.dashDuration;
            enemy.auroraDashVX = Math.cos(enemy.auroraAngle) * profile.dashSpeed; enemy.auroraDashVY = Math.sin(enemy.auroraAngle) * profile.dashSpeed;
            sound('dash');
          }
        } else if (enemy.auroraState === 'dash') {
          enemy.x = clamp(enemy.x + enemy.auroraDashVX * dt, enemy.radius, W - enemy.radius);
          enemy.y = clamp(enemy.y + enemy.auroraDashVY * dt, enemy.radius, H - enemy.radius);
          enemy.auroraDashTimer = Math.max(0, enemy.auroraDashTimer - dt);
          if (enemy.auroraDashTimer <= 0) { fireAuroraLancerBurst(enemy); enemy.auroraState = 'stalk'; enemy.auroraTimer = profile.cooldown; }
        } else {
          if (dist > 252) { enemy.x += dir.x * speed * 0.84 * dt; enemy.y += dir.y * speed * 0.84 * dt; }
          else if (dist < 172) { enemy.x -= dir.x * speed * 0.36 * dt; enemy.y -= dir.y * speed * 0.36 * dt; }
          else { enemy.x += -dir.y * speed * 0.32 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.32 * enemy.orbitDirection * dt; }
          enemy.auroraTimer -= dt;
          if (enemy.auroraTimer <= 0 && dist < 560) { enemy.auroraAngle = angleTo(enemy, p); enemy.auroraState = 'tell'; enemy.auroraTell = profile.warning; }
        }
      } else if (enemy.type === 'rootweaver') {
        const profile = Rules.rootweaverProfile(enemy.damage);
        if (dist > 338) { enemy.x += dir.x * speed * 0.62 * dt; enemy.y += dir.y * speed * 0.62 * dt; }
        else if (dist < 214) { enemy.x -= dir.x * speed * 0.38 * dt; enemy.y -= dir.y * speed * 0.38 * dt; }
        else { enemy.x += -dir.y * speed * 0.28 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.28 * enemy.orbitDirection * dt; }
        if (enemy.rootTell > 0) {
          enemy.rootTell = Math.max(0, enemy.rootTell - dt);
          if (enemy.rootTell <= 0) { addRootVine(enemy.rootX1, enemy.rootY1, enemy.rootX2, enemy.rootY2, profile); enemy.rootTimer = profile.cooldown; addBurst((enemy.rootX1 + enemy.rootX2) * 0.5, (enemy.rootY1 + enemy.rootY2) * 0.5, '#9be89a', 10, 84); }
        } else {
          enemy.rootTimer -= dt;
          if (enemy.rootTimer <= 0 && dist < 570) {
            const tx = clamp(p.x + (p.vx || 0) * 0.48, 70, W - 70);
            const ty = clamp(p.y + (p.vy || 0) * 0.48, 70, H - 70);
            const angle = Math.atan2(p.y - enemy.y, p.x - enemy.x) + Math.PI / 2;
            const dx = Math.cos(angle) * profile.length * 0.5, dy = Math.sin(angle) * profile.length * 0.5;
            enemy.rootX1 = clamp(tx - dx, 12, W - 12); enemy.rootY1 = clamp(ty - dy, 12, H - 12);
            enemy.rootX2 = clamp(tx + dx, 12, W - 12); enemy.rootY2 = clamp(ty + dy, 12, H - 12);
            enemy.rootTell = profile.warning;
          }
        }
      } else if (enemy.type === 'bloomBroodmother') {
        const profile = Rules.bloomBroodmotherProfile(game.wave);
        if (dist > 374) { enemy.x += dir.x * speed * 0.55 * dt; enemy.y += dir.y * speed * 0.55 * dt; }
        else { enemy.x += -dir.y * speed * 0.16 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.16 * enemy.orbitDirection * dt; }
        enemy.broodTimer -= dt;
        if (enemy.broodTimer <= 0) {
          const activeBrood = game.enemies.filter(candidate => !candidate.dead && candidate.type === 'sporeling').length;
          const available = Math.max(0, Math.min(profile.maxActive - activeBrood, MAX_ENEMIES - game.enemies.length));
          let summoned = 0;
          for (let i = 0; i < Math.min(profile.count, available); i++) if (spawnSporeling(enemy)) summoned++;
          enemy.broodTimer = profile.cooldown;
          if (summoned) { addBurst(enemy.x, enemy.y, '#9be89a', 12 + summoned * 3, 110); floatText(enemy.x, enemy.y - enemy.radius - 10, 'BROOD RELEASE', '#caffb0', 8); }
        }
      } else if (enemy.type === 'thornback') {
        if (dist > 236) { enemy.x += dir.x * speed * 0.58 * dt; enemy.y += dir.y * speed * 0.58 * dt; }
        else if (dist < 148) { enemy.x -= dir.x * speed * 0.38 * dt; enemy.y -= dir.y * speed * 0.38 * dt; }
        else { enemy.x += -dir.y * speed * 0.26 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.26 * enemy.orbitDirection * dt; }
        if (enemy.thornTell > 0) {
          enemy.thornTell = Math.max(0, enemy.thornTell - dt);
          if (enemy.thornTell <= 0) {
            fireThornbackBurst(enemy);
            enemy.thornTimer = rand(2.8, 3.35);
          }
        } else {
          enemy.thornTimer -= dt;
          if (enemy.thornTimer <= 0 && dist < 445) {
            enemy.thornAngle = angleTo(enemy, p);
            enemy.thornTell = Rules.thornbackBurstProfile(enemy.damage).warning;
          }
        }
      } else if (enemy.type === 'sporeWeaver') {
        if (dist > 330) { enemy.x += dir.x * speed * 0.64 * dt; enemy.y += dir.y * speed * 0.64 * dt; }
        else if (dist < 205) { enemy.x -= dir.x * speed * 0.4 * dt; enemy.y -= dir.y * speed * 0.4 * dt; }
        else { enemy.x += -dir.y * speed * 0.36 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.36 * enemy.orbitDirection * dt; }
        if (enemy.sporeTell > 0) {
          enemy.sporeTell = Math.max(0, enemy.sporeTell - dt);
          if (enemy.sporeTell <= 0) {
            fireSporeWeaverVolley(enemy);
            enemy.sporeTimer = rand(3.05, 3.7);
          }
        } else {
          enemy.sporeTimer -= dt;
          if (enemy.sporeTimer <= 0 && dist < 570) {
            enemy.sporeAngle = angleTo(enemy, p);
            enemy.sporeTell = Rules.sporeWeaverProjectileProfile(enemy.damage).warning;
          }
        }
      } else if (enemy.type === 'relay') {
        const profile = Rules.relayShieldProfile(game.wave);
        if (dist > 390) {
          enemy.x += dir.x * speed * 0.58 * dt;
          enemy.y += dir.y * speed * 0.58 * dt;
        } else if (dist < 255) {
          enemy.x -= dir.x * speed * 0.32 * dt;
          enemy.y -= dir.y * speed * 0.32 * dt;
        } else {
          enemy.x += -dir.y * speed * 0.16 * enemy.orbitDirection * dt;
          enemy.y += dir.x * speed * 0.16 * enemy.orbitDirection * dt;
        }

        if (enemy.relayTell > 0) {
          const target = game.enemies.find(candidate => candidate.id === enemy.relayTargetId && !candidate.dead);
          const targetDistance = target ? Math.hypot(target.x - enemy.x, target.y - enemy.y) : Infinity;
          if (!Rules.relayCanShieldTarget(target, enemy.id, targetDistance, profile.range)) {
            enemy.relayTell = 0;
            enemy.relayTargetId = null;
            enemy.relayTimer = 0.9;
          } else {
            enemy.relayTell = Math.max(0, enemy.relayTell - dt);
            if (enemy.relayTell <= 0) {
              target.shieldHp = profile.shield;
              target.shieldMax = profile.shield;
              target.shieldRegen = 0;
              target.shieldRegenDelay = profile.duration;
              target.relayShielded = true;
              target.relayShieldTimer = profile.duration;
              floatText(target.x, target.y - target.radius - 12, 'RELAY SHIELD', '#c7b8ff', 9);
              addBurst(target.x, target.y, '#a48cff', 13, 135);
              enemy.relayTargetId = null;
              enemy.relayTimer = profile.cooldown;
            }
          }
        } else {
          enemy.relayTimer -= dt;
          if (enemy.relayTimer <= 0) {
            let selected = null;
            let selectedDistance = Infinity;
            for (const candidate of game.enemies) {
              if (candidate === enemy || candidate.dead) continue;
              const candidateDistance = Math.hypot(candidate.x - enemy.x, candidate.y - enemy.y);
              if (candidateDistance < selectedDistance &&
                  Rules.relayCanShieldTarget(candidate, enemy.id, candidateDistance, profile.range)) {
                selected = candidate;
                selectedDistance = candidateDistance;
              }
            }
            if (selected) {
              enemy.relayTargetId = selected.id;
              enemy.relayTell = profile.warning;
            } else {
              enemy.relayTimer = 0.9;
            }
          }
        }
      } else if (enemy.type === 'magmaMortar') {
        const desired = 360;
        if (dist > desired + 42) { enemy.x += dir.x * speed * 0.66 * dt; enemy.y += dir.y * speed * 0.66 * dt; }
        else if (dist < desired - 58) { enemy.x -= dir.x * speed * 0.56 * dt; enemy.y -= dir.y * speed * 0.56 * dt; }
        else { enemy.x += -dir.y * speed * 0.12 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.12 * enemy.orbitDirection * dt; }
        if (enemy.mortarTell > 0) {
          enemy.mortarTell = Math.max(0, enemy.mortarTell - dt);
          if (enemy.mortarTell <= 0) {
            const profile = Rules.magmaMortarProjectileProfile(enemy.damage);
            addEnemyBullet({ x: enemy.x, y: enemy.y, vx: Math.cos(enemy.mortarAngle) * profile.speed, vy: Math.sin(enemy.mortarAngle) * profile.speed, damage: profile.damage, radius: profile.radius, life: profile.life, color: '#ff8748', shape: 'magma' });
            enemy.mortarTimer = rand(2.65, 3.2);
          }
        } else {
          enemy.mortarTimer -= dt;
          if (enemy.mortarTimer <= 0 && dist < 650) { enemy.mortarAngle = angleTo(enemy, p); enemy.mortarTell = Rules.magmaMortarProjectileProfile(enemy.damage).warning; }
        }
      } else if (enemy.type === 'fissureSower') {
        if (dist > 285) { enemy.x += dir.x * speed * 0.76 * dt; enemy.y += dir.y * speed * 0.76 * dt; }
        else if (dist < 178) { enemy.x -= dir.x * speed * 0.54 * dt; enemy.y -= dir.y * speed * 0.54 * dt; }
        else { enemy.x += -dir.y * speed * 0.34 * enemy.orbitDirection * dt; enemy.y += dir.x * speed * 0.34 * enemy.orbitDirection * dt; }
        if (enemy.fissureTell > 0) {
          enemy.fissureTell = Math.max(0, enemy.fissureTell - dt);
          if (enemy.fissureTell <= 0) { addVolcanicFissure(enemy.fissureTargetX, enemy.fissureTargetY, game.wave); enemy.fissureTimer = rand(3.35, 4.1); }
        } else {
          enemy.fissureTimer -= dt;
          if (enemy.fissureTimer <= 0 && dist < 510) {
            const bounds = Rules.arenaBounds(W, H, Rules.volcanicFissureProfile(game.wave).radius + 8);
            const lead = 0.58;
            enemy.fissureTargetX = clamp(p.x + (p.vx || 0) * lead, bounds.minX, bounds.maxX);
            enemy.fissureTargetY = clamp(p.y + (p.vy || 0) * lead, bounds.minY, bounds.maxY);
            enemy.fissureTell = Rules.volcanicFissureProfile(game.wave).warning;
          }
        }
      } else if (enemy.type === 'lancer') {
        if (enemy.lancerState === 'stalk') {
          if (dist > 230) { enemy.x += dir.x * speed * dt; enemy.y += dir.y * speed * dt; }
          else if (dist < 155) { enemy.x -= dir.x * speed * 0.62 * dt; enemy.y -= dir.y * speed * 0.62 * dt; }
          else { enemy.x += -dir.y * speed * 0.28 * dt; enemy.y += dir.x * speed * 0.28 * dt; }
          enemy.lancerTimer -= dt;
          if (enemy.lancerTimer <= 0) {
            enemy.lancerState = 'tell';
            enemy.tell = 0.82;
            enemy.lancerTimer = 0.82;
            enemy.attackAngle = angleTo(enemy, p);
            enemy.dashDistance = Rules.rayDistanceToBounds(
              enemy.x, enemy.y, Math.cos(enemy.attackAngle), Math.sin(enemy.attackAngle),
              W, H, enemy.radius, LANCER_DASH_MAX_DISTANCE
            );
          }
        } else if (enemy.lancerState === 'tell') {
          enemy.tell = Math.max(0, enemy.tell - dt);
          enemy.lancerTimer -= dt;
          if (enemy.lancerTimer <= 0) {
            enemy.lancerState = 'dash';
            enemy.dashTravelled = 0;
            enemy.dashTimer = enemy.dashDistance / LANCER_DASH_SPEED;
            enemy.lancerBurstFired = false;
            enemy.dashVX = Math.cos(enemy.attackAngle) * LANCER_DASH_SPEED;
            enemy.dashVY = Math.sin(enemy.attackAngle) * LANCER_DASH_SPEED;
          }
        } else if (enemy.lancerState === 'dash') {
          const remaining = Math.max(0, enemy.dashDistance - enemy.dashTravelled);
          const step = Math.min(LANCER_DASH_SPEED * dt, remaining);
          enemy.x += (enemy.dashVX / LANCER_DASH_SPEED) * step;
          enemy.y += (enemy.dashVY / LANCER_DASH_SPEED) * step;
          enemy.dashTravelled += step;
          enemy.dashTimer = Math.max(0, (enemy.dashDistance - enemy.dashTravelled) / LANCER_DASH_SPEED);
          if (enemy.dashTimer <= 1e-4) {
            if (!enemy.lancerBurstFired) {
              fireLancerCrossBurst(enemy);
              enemy.lancerBurstFired = true;
            }
            enemy.lancerState = 'recover';
            enemy.lancerTimer = 1.12;
          }
        } else if (enemy.lancerState === 'recover') {
          enemy.lancerTimer -= dt;
          if (enemy.lancerTimer <= 0) { enemy.lancerState = 'stalk'; enemy.lancerTimer = rand(1.2, 1.8); }
        }
      } else if (enemy.type === 'siphon') {
        if (enemy.siphonState === 'stalk') {
          if (dist > 275) { enemy.x += dir.x * speed * dt; enemy.y += dir.y * speed * dt; }
          else if (dist < 180) { enemy.x -= dir.x * speed * 0.58 * dt; enemy.y -= dir.y * speed * 0.58 * dt; }
          else { enemy.x += -dir.y * speed * 0.24 * dt; enemy.y += dir.x * speed * 0.24 * dt; }
          enemy.siphonTimer -= dt;
          if (enemy.siphonTimer <= 0) {
            enemy.siphonState = 'tell';
            enemy.tell = 0.9;
            enemy.siphonAngle = angleTo(enemy, p);
          }
        } else if (enemy.siphonState === 'tell') {
          enemy.tell = Math.max(0, enemy.tell - dt);
          if (enemy.tell <= 0) {
            enemy.siphonState = 'drain';
            enemy.siphonTimer = 0.95;
            enemy.siphonHitTimer = 0.05;
          }
        } else if (enemy.siphonState === 'drain') {
          enemy.siphonTimer -= dt;
          enemy.siphonHitTimer -= dt;
          if (enemy.siphonHitTimer <= 0) {
            if (playerNearBeam(p, enemy, enemy.siphonAngle, orbitalBeamLength(), 24)) hitPlayer(9, enemy.x, enemy.y);
            enemy.siphonHitTimer = 0.68;
          }
          if (enemy.siphonTimer <= 0) {
            enemy.siphonState = 'recover';
            enemy.siphonTimer = 1.25;
          }
        } else if (enemy.siphonState === 'recover') {
          enemy.siphonTimer -= dt;
          if (enemy.siphonTimer <= 0) {
            enemy.siphonState = 'stalk';
            enemy.siphonTimer = rand(2.1, 2.9);
          }
        }
      } else if (enemy.type === 'sniper') {
        const desired = 325;
        const predictedX = clamp(p.x + (p.vx || 0) * 0.48, p.radius, W - p.radius);
        const predictedY = clamp(p.y + (p.vy || 0) * 0.48, p.radius, H - p.radius);
        if (dist > desired + 42) { enemy.x += dir.x * speed * dt; enemy.y += dir.y * speed * dt; }
        else if (dist < desired - 55) { enemy.x -= dir.x * speed * 0.72 * dt; enemy.y -= dir.y * speed * 0.72 * dt; }
        else { enemy.x += -dir.y * speed * 0.15 * dt; enemy.y += dir.x * speed * 0.15 * dt; }
        enemy.attackTimer -= dt;
        if (enemy.attackTimer <= 0 && enemy.tell <= 0) {
          enemy.tell = 0.92;
          enemy.attackAngle = angleTo(enemy, { x: predictedX, y: predictedY });
          enemy.leadX = predictedX; enemy.leadY = predictedY;
        }
        if (enemy.tell > 0) {
          enemy.tell -= dt;
          if (enemy.tell <= 0) {
            addEnemyBullet({ x: enemy.x, y: enemy.y, vx: Math.cos(enemy.attackAngle) * 340, vy: Math.sin(enemy.attackAngle) * 340, damage: enemy.damage * 0.9, radius: 5.5, life: 3.5, color: '#ffd27b', shape: 'sniper' });
            enemy.attackTimer = rand(1.85, 2.45);
          }
        }
      } else if (enemy.type === 'flanker') {
        enemy.orbitTimer -= dt;
        if (enemy.orbitTimer <= 0) {
          enemy.orbitDirection *= -1;
          enemy.orbitTimer = rand(1.8, 3.1);
        }
        const leadX = p.x + (p.vx || 0) * 0.55;
        const leadY = p.y + (p.vy || 0) * 0.55;
        const desiredX = leadX - dir.y * 190 * enemy.orbitDirection - dir.x * 75;
        const desiredY = leadY + dir.x * 190 * enemy.orbitDirection - dir.y * 75;
        const steering = Rules.normalizeVector(desiredX - enemy.x, desiredY - enemy.y);
        enemy.x += steering.x * speed * 1.3 * dt;
        enemy.y += steering.y * speed * 1.3 * dt;
        if (enemy.attackTimer > 0) enemy.attackTimer -= dt;
        else {
          const fanAngle = angleTo(enemy, { x: leadX, y: leadY });
          for (const offset of [-0.14, 0, 0.14]) {
            const angle = fanAngle + offset;
            addEnemyBullet({ x: enemy.x, y: enemy.y, vx: Math.cos(angle) * 225, vy: Math.sin(angle) * 225, damage: enemy.damage * 0.55, radius: 4, life: 3.1, color: '#ec9dff' });
          }
          enemy.attackTimer = rand(2.4, 3.2);
        }
      } else if (enemy.type === 'aegisWarden') {
        const movement = Rules.aegisWardenMovement(dist, enemy.orbitDirection);
        enemy.x += (dir.x * speed * movement.approach - dir.y * speed * movement.lateral) * dt;
        enemy.y += (dir.y * speed * movement.approach + dir.x * speed * movement.lateral) * dt;
        enemy.frostPulseTimer -= dt;
        if (enemy.frostPulseTell > 0) {
          enemy.frostPulseTell = Math.max(0, enemy.frostPulseTell - dt);
          if (enemy.frostPulseTell <= 0) {
            const pulseRadius = 188;
            addBurst(enemy.x, enemy.y, '#8beaff', 20, 155);
            game.rings.push({ x: enemy.x, y: enemy.y, radius: 18, maxRadius: pulseRadius, life: 0.48, maxLife: 0.48, color: '#9beeff' });
            if (Math.hypot(p.x - enemy.x, p.y - enemy.y) <= pulseRadius + p.radius && p.invuln <= 0) {
              hitPlayer(9, enemy.x, enemy.y);
              if (game.phase === 'playing') {
                applyPlayerChill();
                floatText(p.x, p.y - 28, 'FROSTBOUND', '#9defff', 10);
              }
            }
          }
        } else if (enemy.frostPulseTimer <= 0 && dist < 345) {
          enemy.frostPulseTell = 0.64;
          enemy.frostPulseTimer = rand(3.5, 4.3);
        }
      } else if (enemy.type === 'phaseWraith') {
        if (!enemy.phaseShiftUsed && !enemy.phaseShiftStarted && enemy.hp <= enemy.maxHp * 0.34) {
          enemy.phaseShiftStarted = true;
          enemy.phaseShiftTell = 0.3;
        }
        if (enemy.phaseShiftTell > 0) {
          enemy.phaseShiftTell = Math.max(0, enemy.phaseShiftTell - dt);
          if (enemy.phaseShiftTell <= 0) {
            const oldX = enemy.x, oldY = enemy.y;
            const away = Rules.normalizeVector(enemy.x - p.x, enemy.y - p.y);
            let destinationX = clamp(enemy.x + away.x * 230, enemy.radius + 8, W - enemy.radius - 8);
            let destinationY = clamp(enemy.y + away.y * 230, enemy.radius + 8, H - enemy.radius - 8);
            if (Math.hypot(destinationX - p.x, destinationY - p.y) < 150) {
              const side = enemy.orbitDirection || 1;
              destinationX = clamp(enemy.x - away.y * side * 230, enemy.radius + 8, W - enemy.radius - 8);
              destinationY = clamp(enemy.y + away.x * side * 230, enemy.radius + 8, H - enemy.radius - 8);
            }
            enemy.x = destinationX;
            enemy.y = destinationY;
            enemy.phaseInvuln = 0.38;
            enemy.phaseShiftUsed = true;
            addBurst(oldX, oldY, '#88cfff', 19, 190);
            addBurst(enemy.x, enemy.y, '#a8d9ff', 23, 205);
            game.rings.push({ x: enemy.x, y: enemy.y, radius: 8, maxRadius: 64, life: 0.3, maxLife: 0.3, color: '#9fdcff' });
          }
        }
        if (enemy.phaseShotTell > 0) {
          enemy.phaseShotTell = Math.max(0, enemy.phaseShotTell - dt);
          if (enemy.phaseShotTell <= 0) {
            const profile = Rules.phaseWraithProjectileProfile(game.wave, enemy.rank);
            const angle = enemy.phaseShotAngle;
            addEnemyBullet({
              x: enemy.x, y: enemy.y,
              vx: Math.cos(angle) * profile.speed, vy: Math.sin(angle) * profile.speed,
              damage: profile.damage, radius: profile.radius, life: profile.life,
              color: '#a8dcff', shape: 'ice', seeker: true, turnRate: profile.turnRate,
              chillStacks: profile.chillStacks, chillDuration: profile.chillDuration
            });
            enemy.phaseShotTimer = rand(2.7, 3.2);
          }
        } else if (enemy.phaseShiftTell <= 0) {
          enemy.phaseShotTimer -= dt;
          if (enemy.phaseShotTimer <= 0 && dist < 560) {
            enemy.phaseShotTell = 0.34;
            enemy.phaseShotAngle = angleTo(enemy, p);
          }
        }
        if (enemy.evadeTimer <= 0 && enemy.evadeCooldown <= 0 && enemy.phaseShiftTell <= 0) {
          const threat = findIncomingPlayerShot(enemy);
          if (threat) {
            const shotDirection = Rules.normalizeVector(threat.vx, threat.vy);
            const perpendicular = { x: -shotDirection.y, y: shotDirection.x };
            const towardPilot = Rules.normalizeVector(p.x - enemy.x, p.y - enemy.y);
            const side = perpendicular.x * towardPilot.x + perpendicular.y * towardPilot.y >= 0 ? -1 : 1;
            enemy.evadeVX = perpendicular.x * side;
            enemy.evadeVY = perpendicular.y * side;
            enemy.evadeTimer = 0.27;
            enemy.evadeCooldown = rand(1.15, 1.55);
          }
        }
        if (enemy.phaseShiftTell > 0) {
          enemy.x += -dir.y * speed * 0.12 * dt;
          enemy.y += dir.x * speed * 0.12 * dt;
        } else if (enemy.evadeTimer > 0) {
          enemy.x += (enemy.evadeVX * speed * 2.25 + dir.x * speed * 0.18) * dt;
          enemy.y += (enemy.evadeVY * speed * 2.25 + dir.y * speed * 0.18) * dt;
          addParticle(enemy.x, enemy.y, '#9cdcff', 28, 0.16, 2.2);
        } else if (dist > 250) {
          enemy.x += dir.x * speed * 0.72 * dt;
          enemy.y += dir.y * speed * 0.72 * dt;
        } else if (dist < 178) {
          enemy.x -= dir.x * speed * 0.42 * dt;
          enemy.y -= dir.y * speed * 0.42 * dt;
        } else {
          enemy.x += -dir.y * speed * 0.32 * enemy.orbitDirection * dt;
          enemy.y += dir.x * speed * 0.32 * enemy.orbitDirection * dt;
        }
      } else if (enemy.type === 'shardcaster') {
        if (enemy.shardcasterTell > 0) {
          enemy.shardcasterTell = Math.max(0, enemy.shardcasterTell - dt);
          if (enemy.shardcasterTell <= 0) {
            fireShardcasterVolley(enemy);
            enemy.shardcasterTimer = rand(2.8, 3.35);
          } else {
            enemy.x += -dir.y * speed * 0.52 * enemy.orbitDirection * dt;
            enemy.y += dir.x * speed * 0.52 * enemy.orbitDirection * dt;
          }
        } else {
          enemy.shardcasterTimer -= dt;
          if (enemy.shardcasterTimer <= 0 && dist < 560) {
            enemy.shardcasterTell = 0.55;
            enemy.shardcasterAngle = angleTo(enemy, p);
          }
          if (enemy.shardcasterTell > 0) {
            enemy.x += -dir.y * speed * 0.52 * enemy.orbitDirection * dt;
            enemy.y += dir.x * speed * 0.52 * enemy.orbitDirection * dt;
          } else if (dist > 292) {
            enemy.x += dir.x * speed * 0.72 * dt;
            enemy.y += dir.y * speed * 0.72 * dt;
          } else if (dist < 190) {
            enemy.x -= dir.x * speed * 0.38 * dt;
            enemy.y -= dir.y * speed * 0.38 * dt;
          } else {
            enemy.x += -dir.y * speed * 0.34 * enemy.orbitDirection * dt;
            enemy.y += dir.x * speed * 0.34 * enemy.orbitDirection * dt;
          }
        }
      } else if (enemy.type === 'ricochet' || enemy.type === 'embercoil') {
        enemy.x += enemy.vx * dt;
        enemy.y += enemy.vy * dt;
        if (enemy.x < enemy.radius || enemy.x > W - enemy.radius) {
          enemy.x = clamp(enemy.x, enemy.radius, W - enemy.radius);
          enemy.vx *= -1;
          for (let i = 0; i < 4; i++) addParticle(enemy.x, enemy.y, '#ffb56d', 95, 0.25, 2.8);
        }
        if (enemy.y < enemy.radius || enemy.y > H - enemy.radius) {
          enemy.y = clamp(enemy.y, enemy.radius, H - enemy.radius);
          enemy.vy *= -1;
          for (let i = 0; i < 4; i++) addParticle(enemy.x, enemy.y, '#ffb56d', 95, 0.25, 2.8);
        }
        enemy.trailTimer -= dt;
        if (enemy.trailTimer <= 0) {
          if (enemy.type === 'embercoil') {
            addEnemyHazardSegment(enemy.trailX ?? enemy.previousX, enemy.trailY ?? enemy.previousY, enemy.x, enemy.y, Math.max(5, Math.round(enemy.damage * 0.34)), 1.75);
            enemy.trailX = enemy.x;
            enemy.trailY = enemy.y;
            enemy.trailTimer = 0.075;
          } else {
            addHazardParticle(enemy.x, enemy.y, '#ff9a63', 48, 0.62, 3.2, 5);
            enemy.trailTimer = 0.12;
          }
        }
      } else if (enemy.type === 'artillery') {
        const desired = 255;
        if (dist > desired + 25) { enemy.x += dir.x * speed * dt; enemy.y += dir.y * speed * dt; }
        else if (dist < desired - 50) { enemy.x -= dir.x * speed * 0.6 * dt; enemy.y -= dir.y * speed * 0.6 * dt; }
        enemy.attackTimer -= dt;
        if (enemy.attackTimer <= 0 && enemy.tell <= 0) { enemy.tell = 0.72; enemy.attackAngle = angleTo(enemy, p); }
        if (enemy.tell > 0) {
          enemy.tell -= dt;
          if (enemy.tell <= 0) {
            const a = enemy.attackAngle;
            addEnemyBullet({ x: enemy.x, y: enemy.y, vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, damage: 13, radius: 5, life: 3, color: '#ffb66f' });
            enemy.attackTimer = rand(1.55, 2.2);
          }
        }
      } else {
        let approach = 1;
        if (enemy.type === 'skitter' || enemy.type === 'mini') approach = 1.22;
        if (enemy.type === 'sentinel') approach = 0.74;
        enemy.x += dir.x * speed * approach * dt;
        enemy.y += dir.y * speed * approach * dt;
      }
      updateEliteTrait(enemy, p, dt);
      enemy.spin += dt * (enemy.type === 'skitter' ? 2.4 : (enemy.type === 'lancer' ? 1.5 : 0.6));
      const contactHit = Rules.segmentCircleHit(
        p.previousX - enemy.previousX, p.previousY - enemy.previousY,
        p.x - enemy.x, p.y - enemy.y, 0, 0, enemy.radius + p.radius + 2
      );
      if (contactHit && !enemy.planetaryBurrowed) {
        if (enemy.contactTimer <= 0) {
          const dashStun = enemy.type === 'lancer' && enemy.lancerState === 'dash' &&
            p.invuln <= 0 && Rules.shouldStunDash(Math.random());
          hitPlayer(Rules.contactDamage(enemy.damage), enemy.x, enemy.y);
          if (dashStun && game.phase === 'playing') {
            p.stunTimer = 1;
            floatText(p.x, p.y - 26, 'STUNNED', '#ffb8d4', 11);
            showToast('PHASE DISRUPTED · 1 SECOND');
          }
          enemy.contactTimer = 0.68;
        }
        enemy.x -= dir.x * 13 * dt;
        enemy.y -= dir.y * 13 * dt;
      }
    }
    let enemyWrite = 0;
    for (let enemyRead = 0; enemyRead < game.enemies.length; enemyRead++) {
      const enemy = game.enemies[enemyRead];
      if (!enemy.dead || game.phase === 'upgrade') game.enemies[enemyWrite++] = enemy;
    }
    game.enemies.length = enemyWrite;
  }

  function updateBoss(dt) {
    const boss = game.boss; if (!boss) return;
    const p = game.player;
    boss.previousX = boss.x; boss.previousY = boss.y;
    boss.spin += dt * (boss.kind === 'starbreaker' ? 0.95 : 0.45);
    boss.hurtFlash = Math.max(0, boss.hurtFlash - dt);
    boss.phase = Rules.bossPhase(boss.hp, boss.maxHp);
    boss.contactTimer = Math.max(0, (boss.contactTimer || 0) - dt);
    const movementPhase = worldClock * (boss.phase === 1 ? 0.82 : 1.08) + (boss.moveOffset || 0);
    const targetX = W * 0.5 + Math.sin(movementPhase) * Math.min(W * 0.32, 320);
    const targetY = Math.max(108, H * 0.23 + Math.sin(worldClock * 1.18 + (boss.moveOffset || 0) * 0.72) * Math.min(H * 0.12, 78));
    if (!(boss.attack?.type === 'charge' && boss.attack.state === 'active')) {
      const steering = boss.phase === 1 ? 2.35 : 2.9;
      boss.x += (targetX - boss.x) * Math.min(1, dt * steering);
      boss.y += (targetY - boss.y) * Math.min(1, dt * (steering * 0.82));
    }
    boss.attackTimer -= dt; boss.pulseTimer -= dt;
    if (boss.kind === 'gravity' && boss.phase >= 2) {
      const dx = boss.x-p.x, dy = boss.y-p.y, d = Math.max(1,Math.hypot(dx,dy));
      if (d < 370) { const pull=(1-d/370)*28*dt; p.x=clamp(p.x+dx/d*pull,p.radius,W-p.radius); p.y=clamp(p.y+dy/d*pull,p.radius,H-p.radius); if(d<125 && boss.pulseTimer<=0){hitPlayer(6,boss.x,boss.y);boss.pulseTimer=0.7;} }
    }
    if (!boss.attack && boss.attackTimer <= 0) {
      if (boss.kind === 'starbreaker') { const tx=p.x+(p.vx||0)*0.42, ty=p.y+(p.vy||0)*0.42; boss.attack={type:'charge',state:'tell',timer:1.05,angle:angleTo(boss,{x:tx,y:ty})}; boss.attackTimer=3.2; }
      else if (boss.kind === 'gravity' && boss.phase >= 2) { boss.attack={type:'gravity',state:'tell',timer:0.85}; boss.attackTimer=3.0; }
      else if (boss.kind === 'hydra') { boss.attack={type:'hydra',state:'tell',timer:0.82,bursts:0,angle:angleTo(boss,p)}; boss.attackTimer=2.6; }
      else if (boss.kind === 'cartographer') { const tx=p.x+(p.vx||0)*0.65,ty=p.y+(p.vy||0)*0.65; boss.attack={type:'cartograph',state:'tell',timer:0.96,angle:angleTo(boss,{x:tx,y:ty})}; boss.attackTimer=2.3; }
      else if (boss.planetId === 'verdant-9') {
        boss.verdantAttackCycle = (boss.verdantAttackCycle || 0) + 1;
        const attackCycle = boss.verdantAttackCycle;
        if (boss.phase >= 3 && attackCycle % 4 === 0) {
          const predicted = predictPlanetaryPilot(p, 0.82);
          const dodgeRhythm = p.verdantDodgeRhythm || 0;
          const readsEvasionRhythm = dodgeRhythm >= 1.25;
          const dashTimingScore = p.verdantDashTimingScore || 0;
          const readsDashTiming = dashTimingScore >= 1.25;
          const orientation = Rules.verdantCanopyOrientation(
            p.verdantMotionBias,
            attackCycle % 8 === 0 ? -1 : 1,
            dodgeRhythm,
            dashTimingScore
          );
          boss.attack = {
            type: 'verdantCanopy', state: 'tell', timer: 1.12, warningDuration: 1.12,
            orientation, readsEvasionRhythm, readsDashTiming,
            rows: Rules.verdantCanopyPattern(W, H, predicted.x, predicted.y, orientation)
          };
          boss.attackTimer = 7.4;
        } else if (boss.phase >= 2 && attackCycle % 3 === 0) {
          const predicted = predictPlanetaryPilot(p, 0.56);
          const approach = Rules.normalizeVector(predicted.x - boss.x, predicted.y - boss.y);
          boss.attack = {
            type: 'verdantNetwork', state: 'tell', timer: 1.16, warningDuration: 1.16,
            networkX: clamp(predicted.x + approach.x * 72, 92, W - 92),
            networkY: clamp(predicted.y + approach.y * 72, 92, H - 92),
            networkAngle: Math.atan2(approach.y, approach.x) + Math.PI / 2
          };
          boss.attackTimer = 5.8;
        } else {
          const profile = Rules.planetBossAttackProfile(boss.planetId, 'major', boss.phase);
          boss.attack = { type: 'planetary', state: 'tell', timer: profile.warning, warningDuration: profile.warning, angle: angleTo(boss, p) };
          boss.attackTimer = profile.cooldown;
        }
      }
      else if (boss.planetId) { const profile=Rules.planetBossAttackProfile(boss.planetId,'major',boss.phase); boss.attack={type:'planetary',state:'tell',timer:profile.warning,angle:angleTo(boss,p)}; boss.attackTimer=profile.cooldown; }
      else if (boss.phase===1) { boss.attack={type:'radial',state:'tell',timer:0.86}; boss.attackTimer=2.15; }
      else if (boss.phase===2) { boss.attack={type:'beam',state:'tell',timer:0.95,angle:angleTo(boss,p)}; boss.attackTimer=1.9; }
      else { boss.attack={type:'lattice',state:'tell',timer:0.9,angle:angleTo(boss,p)+Math.PI/4}; boss.attackTimer=1.55; }
    }
    if (boss.attack) {
      const a=boss.attack; a.timer-=dt;
      if (a.type === 'verdantCanopy' && a.state === 'tell' && a.timer <= 0) {
        if (fireBossVerdantCanopy(boss, a)) {
          showToast('THORN CANOPY DEPLOYED · FOLLOW THE THREE GAPS');
          sound('gravity');
        }
        boss.attack = null;
      } else if (a.type === 'verdantNetwork' && a.state === 'tell' && a.timer <= 0) {
        if (fireBossVerdantNetwork(boss, a)) {
          showToast('MYCELIAL NETWORK FORMED · SHOOT NODE OR Q PULSE');
          sound('gravity');
        }
        boss.attack = null;
      } else if(a.type==='planetary' && a.state==='tell' && a.timer<=0){const profile=Rules.planetBossAttackProfile(boss.planetId,'major',boss.phase);firePlanetBossAttack(boss,profile,a.angle);boss.attack=null;sound('boss');} else if(a.type==='charge' && a.state==='tell' && a.timer<=0){a.state='active';a.timer=0.48;boss.chargeVX=Math.cos(a.angle)*780;boss.chargeVY=Math.sin(a.angle)*780;sound('boss');}
      else if(a.type==='charge' && a.state==='active'){
        boss.x=clamp(boss.x+boss.chargeVX*dt,boss.radius,W-boss.radius);boss.y=clamp(boss.y+boss.chargeVY*dt,boss.radius,H-boss.radius);
        if(a.timer<=0||boss.x===boss.radius||boss.x===W-boss.radius||boss.y===boss.radius||boss.y===H-boss.radius){addBurst(boss.x,boss.y,boss.color,26,230);boss.attack=null;}
      } else if(a.type==='gravity' && a.state==='tell' && a.timer<=0){a.state='active';a.timer=2;boss.beamHitTimer=0;sound('gravity');}
      else if(a.type==='gravity' && a.state==='active'){
        const dx=boss.x-p.x,dy=boss.y-p.y,d=Math.max(1,Math.hypot(dx,dy)); if(d<435){const pull=Math.min(30,(1-d/435)*30)*dt;p.x=clamp(p.x+dx/d*pull,p.radius,W-p.radius);p.y=clamp(p.y+dy/d*pull,p.radius,H-p.radius);}
        boss.beamHitTimer-=dt;if(d<100&&boss.beamHitTimer<=0){hitPlayer(9,boss.x,boss.y);boss.beamHitTimer=0.8;}if(a.timer<=0)boss.attack=null;
      } else if(a.type==='hydra' && a.state==='tell' && a.timer<=0){a.state='active';a.timer=0.26;a.bursts=0;sound('boss');}
      else if(a.type==='hydra' && a.state==='active'){if(a.timer<=0&&a.bursts<3){const base=a.bursts===0?a.angle:angleTo(boss,p)+(a.bursts-1)*0.16;for(let i=-2;i<=2;i++){const angle=base+i*0.13;addEnemyBullet({x:boss.x,y:boss.y,vx:Math.cos(angle)*265,vy:Math.sin(angle)*265,damage:13,radius:5,life:3.2,color:['#8af8ff','#ba9bff','#ff9ed0'][a.bursts]});}a.bursts++;a.timer=0.34;}if(a.bursts>=3)boss.attack=null;}
      else if(a.type==='cartograph' && a.state==='tell' && a.timer<=0){for(let i=-2;i<=2;i++){const angle=a.angle+i*0.115;addEnemyBullet({x:boss.x,y:boss.y,vx:Math.cos(angle)*305,vy:Math.sin(angle)*305,damage:15,radius:5,life:3.5,color:'#cb9bff',shape:'cross'});}for(let i=-1;i<=1;i++){const angle=a.angle+Math.PI/2+i*0.28;addEnemyBullet({x:boss.x,y:boss.y,vx:Math.cos(angle)*235,vy:Math.sin(angle)*235,damage:11,radius:4,life:3.6,color:'#8be9ff'});}boss.attack=null;sound('boss');}
      else if(a.type==='radial' && a.state==='tell' && a.timer<=0){const count=boss.phase===1?13:17;for(let i=0;i<count;i++){const angle=i/count*Math.PI*2+worldClock*0.18;addEnemyBullet({x:boss.x,y:boss.y,vx:Math.cos(angle)*(boss.phase===1?190:225),vy:Math.sin(angle)*(boss.phase===1?190:225),damage:15,radius:6,life:4,color:boss.color||'#ff77ae'});}boss.attack=null;sound('boss');}
      else if((a.type==='beam'||a.type==='lattice')&&a.state==='tell'&&a.timer<=0){a.state='active';a.timer=a.type==='lattice'?1.3:1.05;boss.beamHitTimer=0;sound('boss');}
      else if((a.type==='beam'||a.type==='lattice')&&a.state==='active'){a.angle+=dt*(a.type==='lattice'?0.92:0.72);boss.beamAngle=a.angle;boss.beamHitTimer-=dt;const hit=playerNearBeam(p,boss,a.angle,820,a.type==='lattice'?30:43)||(a.type==='lattice'&&playerNearBeam(p,boss,a.angle+Math.PI/2,820,30));if(boss.beamHitTimer<=0&&hit){hitPlayer(a.type==='lattice'?16:18,boss.x,boss.y);boss.beamHitTimer=a.type==='lattice'?0.42:0.46;}if(a.timer<=0)boss.attack=null;}
    }
    if(boss.pulseTimer<=0&&boss.phase>=2&&!boss.attack&&boss.kind!=='gravity'&&!boss.planetId){boss.pulseTimer=boss.phase===3?2.05:2.65;const angle=angleTo(boss,p),spread=boss.phase===3?2:1;for(let i=-spread;i<=spread;i++){const a=angle+i*(boss.phase===3?0.16:0.19);addEnemyBullet({x:boss.x,y:boss.y,vx:Math.cos(a)*(boss.phase===3?305:275),vy:Math.sin(a)*(boss.phase===3?305:275),damage:16,radius:5,life:3.5,color:boss.color||'#c18cff'});}}
    if (boss.contactTimer <= 0 && Rules.segmentCircleHit(
      p.previousX - boss.previousX, p.previousY - boss.previousY,
      p.x - boss.x, p.y - boss.y, 0, 0, p.radius + boss.radius + 2
    )) {
      hitPlayer(Rules.contactDamage(boss.contactDamage || 30), boss.x, boss.y);
      boss.contactTimer = 0.62;
    }
    $('bossHud').style.display='block'; $('bossTitle').textContent=(boss.name||'RIFT WARDEN')+' · PHASE '+boss.phase; $('bossFill').style.width=clamp(boss.hp/boss.maxHp*100,0,100)+'%'; updateBossIntel(boss,'major');
  }

  function updateHeraldFragments(dt) {
    const herald=game.herald;if(!herald||!herald.fragments?.length)return;
    for(const fragment of herald.fragments){if(fragment.dead)continue;fragment.previousX=fragment.x;fragment.previousY=fragment.y;fragment.x+=fragment.vx*dt;fragment.y+=fragment.vy*dt;
      if(fragment.x<fragment.radius||fragment.x>W-fragment.radius){fragment.x=clamp(fragment.x,fragment.radius,W-fragment.radius);fragment.vx*=-1;addBurst(fragment.x,fragment.y,'#ffb16b',7,90);}
      if(fragment.y<fragment.radius||fragment.y>H-fragment.radius){fragment.y=clamp(fragment.y,fragment.radius,H-fragment.radius);fragment.vy*=-1;addBurst(fragment.x,fragment.y,'#ffcf82',7,90);}
      fragment.trailTimer-=dt;if(fragment.trailTimer<=0){addHazardParticle(fragment.x,fragment.y,'#ff9a63',48,0.62,3.2,5);fragment.trailTimer=0.11;}
      fragment.contactTimer=Math.max(0,fragment.contactTimer-dt);if(fragment.contactTimer<=0&&Math.hypot(game.player.x-fragment.x,game.player.y-fragment.y)<game.player.radius+fragment.radius+2){hitPlayer(7,fragment.x,fragment.y);fragment.contactTimer=0.58;}fragment.flash=Math.max(0,fragment.flash-dt);
    }
    if(herald.fragments.every(fragment=>fragment.dead))completeHeraldDefeat(herald);
  }

  function updateHerald(dt) {
    const herald=game.herald;if(!herald)return;const p=game.player;
    if(herald.splitTriggered){updateHeraldFragments(dt);if(game.herald){$('bossHud').style.display='block';$('bossTitle').textContent=herald.name+' · FRACTURE SHARDS';const remaining=herald.fragments.reduce((sum,item)=>sum+(item.dead?0:item.hp),0),maximum=herald.fragments.reduce((sum,item)=>sum+item.maxHp,0)||1;$('bossFill').style.width=clamp(remaining/maximum*100,0,100)+'%';updateBossIntel(herald,'midboss','split');}return;}
    herald.previousX=herald.x;herald.previousY=herald.y;herald.contactTimer=Math.max(0,(herald.contactTimer||0)-dt);herald.spin+=dt*(herald.kind==='stalker'?1.5:0.8);herald.hurtFlash=Math.max(0,herald.hurtFlash-dt);herald.phase=herald.hp>herald.maxHp*0.55?1:2;
    if(herald.kind==='stalker'){const radius=herald.phase===1?245:190,angle=worldClock*(herald.phase===1?1.1:1.48)+(herald.moveOffset||0),tx=p.x+Math.cos(angle)*radius,ty=p.y+Math.sin(angle)*radius*0.86;herald.x+=(tx-herald.x)*Math.min(1,dt*1.95);herald.y+=(ty-herald.y)*Math.min(1,dt*1.95);}
    else if(herald.kind==='splitter'){const tx=W*0.5+Math.sin(worldClock*1.18+(herald.moveOffset||0))*Math.min(W*0.29,290);const ty=Math.max(104,H*0.2+Math.sin(worldClock*1.42+(herald.moveOffset||0)*0.6)*Math.min(H*0.1,62));herald.x+=(tx-herald.x)*Math.min(1,dt*2.15);herald.y+=(ty-herald.y)*Math.min(1,dt*1.85);}
    else if(herald.kind==='lancer'){herald.chargeTimer=Math.max(0,(herald.chargeTimer||0)-dt);if(!herald.attack&&herald.chargeTimer<=0){const tx=p.x+(p.vx||0)*0.4,ty=p.y+(p.vy||0)*0.4;herald.attack={type:'charge',state:'tell',timer:0.78,angle:angleTo(herald,{x:tx,y:ty})};herald.chargeTimer=2.9;}if(herald.attack?.type==='charge'){const a=herald.attack;a.timer-=dt;if(a.state==='tell'&&a.timer<=0){a.state='active';a.timer=0.34;herald.dashVX=Math.cos(a.angle)*700;herald.dashVY=Math.sin(a.angle)*700;sound('boss');}else if(a.state==='active'){herald.x=clamp(herald.x+herald.dashVX*dt,herald.radius,W-herald.radius);herald.y=clamp(herald.y+herald.dashVY*dt,herald.radius,H-herald.radius);if(Math.hypot(p.x-herald.x,p.y-herald.y)<herald.radius+p.radius+4)hitPlayer(18,herald.x,herald.y);if(a.timer<=0){fireLancerCrossBurst({x:herald.x,y:herald.y});herald.attack=null;}}}else{const dx=p.x-herald.x,dy=p.y-herald.y,d=Math.max(1,Math.hypot(dx,dy));if(d>215){herald.x+=dx/d*82*dt;herald.y+=dy/d*82*dt;}const lateral=Math.sin(worldClock*1.45+(herald.moveOffset||0))*34*dt;herald.x+=-dy/d*lateral;herald.y+=dx/d*lateral;}}
    else{const tx=W*0.5+Math.sin(worldClock*(herald.phase===1?0.92:1.28)+(herald.moveOffset||0))*Math.min(W*0.3,310);const ty=Math.max(104,H*0.21+Math.sin(worldClock*1.38+(herald.moveOffset||0)*0.68)*Math.min(H*0.11,68));herald.x+=(tx-herald.x)*Math.min(1,dt*2.25);herald.y+=(ty-herald.y)*Math.min(1,dt*1.9);}
    herald.attackTimer-=dt;if(herald.kind!=='lancer'&&!herald.attack&&herald.attackTimer<=0){
      if(herald.planetId){const profile=Rules.planetBossAttackProfile(herald.planetId,'midboss',herald.phase);herald.attack={type:'planetary',state:'tell',timer:profile.warning,angle:angleTo(herald,p)};herald.attackTimer=profile.cooldown;}
      else{const shard=herald.phase===2&&herald.attackCycle%2===1;herald.attack={type:herald.kind==='prism'?'prism':(herald.kind==='stalker'?'stalker':(shard?'shards':'fan')),state:'tell',timer:herald.kind==='stalker'?0.5:(herald.kind==='prism'?0.76:(shard?0.82:0.64)),angle:angleTo(herald,p)};herald.attackCycle++;herald.attackTimer=herald.kind==='stalker'?1.35:(herald.phase===1?2.0:1.62);}
    }
    if(herald.attack&&herald.kind!=='lancer'){const a=herald.attack;a.timer-=dt;if(a.state==='tell'&&a.timer<=0){
      if(a.type==='planetary'){const profile=Rules.planetBossAttackProfile(herald.planetId,'midboss',herald.phase);firePlanetBossAttack(herald,profile,a.angle);} else if(a.type==='fan'){const count=herald.phase===1?3:5;for(let i=0;i<count;i++){const angle=a.angle+(i-(count-1)/2)*0.18,speed=herald.phase===1?220:260;addEnemyBullet({x:herald.x,y:herald.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,damage:12,radius:5,life:3.4,color:'#c5a4ff'});}}
      else if(a.type==='stalker'){for(let i=-1;i<=1;i++){const angle=a.angle+i*0.11;addEnemyBullet({x:herald.x,y:herald.y,vx:Math.cos(angle)*300,vy:Math.sin(angle)*300,damage:13,radius:4.5,life:3,color:'#df92ff'});}}
      else if(a.type==='prism'){for(let i=0;i<9;i++){const angle=i*Math.PI*2/9+worldClock*0.18;addEnemyBullet({x:herald.x,y:herald.y,vx:Math.cos(angle)*220,vy:Math.sin(angle)*220,damage:12,radius:5,life:3.3,color:'#81eaff'});}}
      else{for(let i=0;i<12;i++){const angle=i/12*Math.PI*2+worldClock*0.22;addEnemyBullet({x:herald.x,y:herald.y,vx:Math.cos(angle)*195,vy:Math.sin(angle)*195,damage:11,radius:5,life:3.8,color:'#9e8aff'});}}herald.attack=null;sound('boss');}}
    if(herald.contactTimer<=0&&Rules.segmentCircleHit(p.previousX-herald.previousX,p.previousY-herald.previousY,p.x-herald.x,p.y-herald.y,0,0,p.radius+herald.radius+2)){hitPlayer(Rules.contactDamage(herald.contactDamage||24),herald.x,herald.y);herald.contactTimer=0.62;}
    $('bossHud').style.display='block';$('bossTitle').textContent=herald.name+' · PHASE '+herald.phase;$('bossFill').style.width=clamp(herald.hp/herald.maxHp*100,0,100)+'%';updateBossIntel(herald,'midboss');
  }


  function drawBossLabel(target, label, color) {
    ctx.fillStyle = color || '#f4faff';
    ctx.font = '800 9px ui-monospace,monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, target.x, target.y + 108);
  }

  function drawBossFanTelegraph(target, angle, halfAngle, color, label, range) {
    const length = Math.max(120, range || Math.hypot(W, H));
    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.rotate(angle);
    ctx.fillStyle = hexToRgba(color, 0.1);
    ctx.strokeStyle = hexToRgba(color, 0.82);
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, length, -halfAngle, halfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawBossLabel(target, label, color);
  }

  function drawBossRadialTelegraph(target, count, offset, color, label, range) {
    const length = Math.max(120, range || Math.hypot(W, H));
    ctx.save();
    ctx.strokeStyle = hexToRgba(color, 0.78);
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 8]);
    for (let i = 0; i < count; i++) {
      const angle = offset + i / count * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(target.x, target.y);
      ctx.lineTo(target.x + Math.cos(angle) * length, target.y + Math.sin(angle) * length);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(target.x, target.y, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawBossLabel(target, label, color);
  }

  function drawBossRingTelegraph(target, gapAngle, gapHalfAngle, color, label, range) {
    const radius = Math.max(120, range || Math.hypot(W, H));
    ctx.save();
    ctx.strokeStyle = hexToRgba(color, 0.78);
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(target.x, target.y, radius, gapAngle + gapHalfAngle, gapAngle + Math.PI * 2 - gapHalfAngle);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(245,240,255,.96)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(target.x, target.y, radius, gapAngle - gapHalfAngle, gapAngle + gapHalfAngle);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(color, 0.8);
    ctx.lineWidth = 1.5;
    for (const edge of [-1, 1]) {
      const angle = gapAngle + edge * gapHalfAngle;
      ctx.beginPath();
      ctx.moveTo(target.x + Math.cos(angle) * 28, target.y + Math.sin(angle) * 28);
      ctx.lineTo(target.x + Math.cos(angle) * radius, target.y + Math.sin(angle) * radius);
      ctx.stroke();
    }
    ctx.restore();
    drawBossLabel(target, label, color);
  }

  function drawBossLaneShape(target, angle, halfWidth, range, color) {
    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.rotate(angle);
    ctx.fillStyle = hexToRgba(color, 0.1);
    ctx.strokeStyle = hexToRgba(color, 0.84);
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(0, -halfWidth);
    ctx.lineTo(range, -halfWidth);
    ctx.lineTo(range, halfWidth);
    ctx.lineTo(0, halfWidth);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBossLaneTelegraph(target, angle, halfWidth, range, color, label) {
    drawBossLaneShape(target, angle, halfWidth, range, color);
    drawBossLabel(target, label, color);
  }

  function drawBossCrossFanTelegraph(target, angle, firstHalfAngle, secondHalfAngle, range, color, label) {
    const drawFan = (direction, halfAngle) => {
      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.rotate(direction);
      ctx.fillStyle = hexToRgba(color, 0.08);
      ctx.strokeStyle = hexToRgba(color, 0.84);
      ctx.lineWidth = 2;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, range, -halfAngle, halfAngle);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };
    drawFan(angle, firstHalfAngle);
    drawFan(angle + Math.PI / 2, secondHalfAngle);
    drawBossLabel(target, label, color);
  }

  function drawBossCrossTelegraph(target, angle, firstWidth, secondWidth, range, color, label) {
    drawBossLaneShape(target, angle, firstWidth, range, color);
    drawBossLaneShape(target, angle + Math.PI / 2, secondWidth, range, color);
    drawBossLabel(target, label, color);
  }

  function drawHerald() {
    const herald=game.herald;if(!herald)return;
    if(herald.splitTriggered){
      for(const fragment of herald.fragments||[]){if(fragment.dead)continue;glowCircle(fragment.x,fragment.y,30,'rgba(255,170,108,ALPHA)',0.2);ctx.save();ctx.translate(fragment.x,fragment.y);ctx.rotate(worldClock*2.4+fragment.id.length*0.12);ctx.fillStyle=fragment.flash>0?'#fff2df':'#a85442';ctx.strokeStyle='#ffd5a0';ctx.lineWidth=2;polygon(ctx,0,0,fragment.radius,3,Math.PI/2);ctx.fill();ctx.stroke();ctx.restore();ctx.fillStyle='rgba(6,10,25,.78)';ctx.fillRect(fragment.x-17,fragment.y-fragment.radius-9,34,3);ctx.fillStyle='#ffbf7c';ctx.fillRect(fragment.x-17,fragment.y-fragment.radius-9,34*clamp(fragment.hp/fragment.maxHp,0,1),3);}
      return;
    }
    const tint=herald.color||(herald.phase===1?'#a995ff':'#e1a4ff');glowCircle(herald.x,herald.y,herald.kind==='lancer'?104:92,hexToRgba(tint,0.34),0.22);
    ctx.save();ctx.translate(herald.x,herald.y);ctx.rotate(herald.spin*(herald.kind==='stalker'?0.8:0.5));
    ctx.strokeStyle='rgba(202,177,255,.62)';ctx.lineWidth=2;ctx.setLineDash([7,8]);ctx.beginPath();ctx.arc(0,0,54+Math.sin(worldClock*3)*3,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=herald.hurtFlash>0?'#ffffff':(herald.kind==='lancer'?'#315b84':(herald.kind==='prism'?'#315d75':'#55428e'));ctx.strokeStyle=tint;ctx.lineWidth=2.6;const sides=herald.kind==='prism'?9:(herald.kind==='riftRegulator'?8:(herald.kind==='splitter'?8:(herald.kind==='calderaWarden'?5:(herald.kind==='auroraSentinel'?8:(herald.kind==='rootboundStalker'?7:6)))));polygon(ctx,0,0,38,sides,Math.PI/6);ctx.fill();ctx.stroke();ctx.fillStyle=tint;polygon(ctx,0,0,23,4,Math.PI/4);ctx.fill();
    ctx.fillStyle='#f4eaff';ctx.shadowColor=tint;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(0,0,7+Math.sin(worldClock*4)*1.2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    const orbitCount=herald.kind==='prism'?6:(herald.kind==='riftRegulator'?6:(herald.kind==='calderaWarden'?5:(herald.kind==='auroraSentinel'?4:(herald.kind==='rootboundStalker'?7:3))));for(let i=0;i<orbitCount;i++){const a=worldClock*0.8+i/orbitCount*Math.PI*2;ctx.fillStyle=tint;polygon(ctx,Math.cos(a)*54,Math.sin(a)*54,8,4,a);ctx.fill();}ctx.restore();
    if(herald.attack?.state==='tell'){
      const attack=herald.attack;
      const readout=Rules.bossAttackReadout(game.planetId||'nova-prime','midboss',herald.kind,attack.type,herald.phase);
      const label=readout?readout.attackName.toUpperCase():'BOSS ATTACK';
      const tint=herald.color||'#c7b2ff';
      if(attack.type==='planetary'){
        const profile=Rules.planetBossAttackProfile(herald.planetId,'midboss',herald.phase);
        if (profile.shape === 'planetRing') {
          drawBossRingTelegraph(herald, attack.angle, profile.gapHalfAngle, profile.color, label + ' // FOLLOW THE OPENING', profile.maxRadius);
        } else {
          drawBossFanTelegraph(herald,attack.angle,profile.spread*(profile.count-1)/2,tint,label+' // EXIT THE FAN',profile.speed*profile.life);
        }
      }else if(attack.type==='fan'){
        const count=herald.phase===1?3:5;
        drawBossFanTelegraph(herald,attack.angle,0.18*(count-1)/2,tint,label+' // LEAVE THE WEDGE',(herald.phase===1?220:260)*3.4);
      }else if(attack.type==='stalker'){
        drawBossFanTelegraph(herald,attack.angle,0.11,tint,label+' // SIDESTEP THE TRIPLET',300*3);
      }else if(attack.type==='prism'){
        drawBossRadialTelegraph(herald,9,worldClock*0.18,tint,label+' // MOVE BETWEEN RAYS',220*3.3);
      }else if(attack.type==='shards'){
        drawBossRadialTelegraph(herald,12,worldClock*0.22,tint,label+' // MOVE BETWEEN SPOKES',195*3.8);
      }else if(attack.type==='charge'){
        drawBossLaneTelegraph(herald,attack.angle,herald.radius+(game.player?.radius||15),700*0.34,tint,label+' // EXIT THE CHARGE LANE');
      }
    }
  }

  function playerNearBeam(player, boss, angle, length, width) {
    const ax = Math.cos(angle), ay = Math.sin(angle);
    const bx = player.x - boss.x, by = player.y - boss.y;
    const projection = bx * ax + by * ay;
    if (projection < 0 || projection > length) return false;
    const perpendicular = Math.abs(bx * ay - by * ax);
    return perpendicular < width + player.radius;
  }

  function updateBullets(dt) {
    for (const bullet of game.bullets) {
      if (bullet.homing) {
        let target = nearestEnemy(bullet.x, bullet.y);
        if (bullet.firebolt) {
          const bossTarget = game.boss || game.herald;
          if (bossTarget && (!target || Math.hypot(bossTarget.x - bullet.x, bossTarget.y - bullet.y) < Math.hypot(target.x - bullet.x, target.y - bullet.y))) {
            target = bossTarget;
          }
        }
        if (target) {
          const desired = angleTo(bullet, target);
          const current = Math.atan2(bullet.vy, bullet.vx);
          const delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
          const turnRate = bullet.homingTurnRate || 2.6;
          const nextAngle = current + clamp(delta, -turnRate * dt, turnRate * dt);
          const velocity = Math.hypot(bullet.vx, bullet.vy) || 350;
          bullet.vx = Math.cos(nextAngle) * velocity;
          bullet.vy = Math.sin(nextAngle) * velocity;
        }
      }
      const previousX = bullet.x;
      const previousY = bullet.y;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      if (bullet.firebolt) {
        bullet.trailTimer = (bullet.trailTimer || 0) - dt;
        if (bullet.trailTimer <= 0) {
          addFireParticle(bullet.x, bullet.y, bullet.hue || 0, Math.atan2(bullet.vy, bullet.vx));
          bullet.trailTimer = bullet.trailInterval || Rules.pyreProjectileProfile().trailInterval;
        }
      }
      bullet.hitTargets ||= [];
      for (const enemy of game.enemies) {
        if (enemy.dead || enemy.planetaryBurrowed || enemy.phaseInvuln > 0 || !Rules.segmentCircleHit(previousX, previousY, bullet.x, bullet.y, enemy.x, enemy.y, enemy.radius + bullet.radius)) continue;
        if (!Rules.registerHit(bullet.hitTargets, enemy.id)) continue;
        damageEnemy(enemy, bullet.damage);
        addParticle(bullet.x, bullet.y, bullet.drone ? '#c0a4ff' : '#a4f9ff', 70, 0.16, 2.2);
        if (bullet.chain) {
          const next = nearestEnemy(enemy.x, enemy.y, false);
          if (next && next !== enemy && Math.hypot(next.x - enemy.x, next.y - enemy.y) < 150) {
            damageEnemy(next, 29);
            game.rings.push({ x: enemy.x, y: enemy.y, radius: 0, maxRadius: Math.hypot(next.x - enemy.x, next.y - enemy.y), life: 0.18, maxLife: 0.18, color: '#c6a4ff', lineTo: { x: next.x, y: next.y } });
          }
        }
        if (bullet.pierce > 0) bullet.pierce--;
        else { bullet.life = 0; break; }
      }
      if (bullet.life > 0 && !bullet.hitBossNetworkAnchor) {
        const anchor = game.enemyBullets.find(field => field.bossNetworkId && field.networkAnchorHp > 0 && field.life > 0 &&
          Rules.segmentCircleHit(previousX, previousY, bullet.x, bullet.y, field.x, field.y, field.networkAnchorRadius + bullet.radius));
        if (anchor) {
          bullet.hitBossNetworkAnchor = true;
          damageBossVerdantNetworkAnchor(anchor, bullet.damage);
          addParticle(anchor.x, anchor.y, '#c7ff9a', 80, 0.16, 2.4);
          if (bullet.pierce > 0) bullet.pierce--;
          else bullet.life = 0;
        }
      }
      if (game.boss && bullet.life > 0 && !bullet.hitBoss && Rules.segmentCircleHit(previousX, previousY, bullet.x, bullet.y, game.boss.x, game.boss.y, game.boss.radius + bullet.radius)) {
        bullet.hitBoss = true;
        damageBoss(bullet.damage);
        addParticle(bullet.x, bullet.y, '#ffb7d9', 80, 0.18, 2.4);
        if (bullet.pierce > 0) bullet.pierce--;
        else bullet.life = 0;
      }
      if (game.herald && bullet.life > 0 && !bullet.hitHerald) {
        const fragment = game.herald.fragments?.find(part => !part.dead &&
          Rules.segmentCircleHit(previousX, previousY, bullet.x, bullet.y, part.x, part.y, part.radius + bullet.radius));
        if (fragment) {
          bullet.hitHerald = true;
          damageHeraldFragment(fragment, bullet.damage);
          addParticle(bullet.x, bullet.y, '#ffb16b', 90, 0.2, 2.8);
          if (bullet.pierce > 0) bullet.pierce--;
          else bullet.life = 0;
        } else if (!game.herald.splitTriggered &&
          Rules.segmentCircleHit(previousX, previousY, bullet.x, bullet.y, game.herald.x, game.herald.y, game.herald.radius + bullet.radius)) {
          bullet.hitHerald = true;
          const heraldColor = game.herald.color || '#c7b2ff';
          damageHerald(bullet.damage);
          addParticle(bullet.x, bullet.y, heraldColor, 80, 0.18, 2.4);
          if (bullet.pierce > 0) bullet.pierce--;
          else bullet.life = 0;
        }
      }
    }
    Rules.compactArenaProjectiles(game.bullets, W, H, 60);

    for (const bullet of game.enemyBullets) {
      const pilot = game.player;
      if (bullet.shape === 'cryoMine') {
        bullet.armTimer = Math.max(0, (bullet.armTimer || 0) - dt);
        if (bullet.armTimer <= 0) bullet.armed = true;
        bullet.life -= dt;
        if (bullet.life > 0 && bullet.armed && Math.hypot(pilot.x - bullet.x, pilot.y - bullet.y) <= bullet.triggerRadius + pilot.radius) {
          const canChill = pilot.invuln <= 0;
          hitPlayer(bullet.damage, bullet.x, bullet.y);
          if (canChill && game.phase === 'playing') applyPlayerChill(bullet.chillStacks, bullet.chillDuration);
          addBurst(bullet.x, bullet.y, '#9ceaff', 18, 155);
          bullet.life = 0;
        }
        continue;
      }
      if (bullet.shape === 'planetRing') {
        const previousRadius = bullet.ringRadius;
        bullet.ringRadius = Math.min(bullet.maxRadius, previousRadius + bullet.radialSpeed * dt);
        bullet.life -= dt;
        const touched = Rules.sweptRingHit(
          pilot.previousX, pilot.previousY, pilot.x, pilot.y,
          bullet.x, bullet.y, previousRadius, bullet.ringRadius,
          pilot.radius + bullet.edgeWidth
        );
        const contactAngle = Math.atan2(pilot.y - bullet.y, pilot.x - bullet.x);
        const gapCenter = bullet.gapAngle === null ? null : bullet.gapAngle + worldClock * bullet.gapRotation;
        const inGap = gapCenter !== null && Rules.isAngleInArc(contactAngle, gapCenter, bullet.gapHalfAngle);
        if (touched && !inGap && pilot.invuln <= 0) {
          hitPlayer(bullet.damage, bullet.x, bullet.y);
          if (bullet.chillStacks > 0 && game.phase === 'playing') applyPlayerChill(bullet.chillStacks, 1.1);
        }
        if (bullet.ringRadius >= bullet.maxRadius) bullet.life = 0;
        continue;
      }
      if (bullet.shape === 'planetField') {
        bullet.life -= dt;
        if (bullet.fieldGrowthRate > 0) {
          bullet.fieldRadius = Math.min(bullet.fieldMaxRadius || bullet.fieldRadius, bullet.fieldRadius + bullet.fieldGrowthRate * dt);
        }
        bullet.tickTimer = Math.max(0, (bullet.tickTimer || 0) - dt);
        const inside = Rules.segmentCircleHit(pilot.previousX, pilot.previousY, pilot.x, pilot.y, bullet.x, bullet.y, bullet.fieldRadius + pilot.radius);
        if (bullet.life > 0 && inside && bullet.tickTimer <= 0 && pilot.invuln <= 0) {
          hitPlayer(bullet.damage, bullet.x, bullet.y);
          if (game.phase === 'playing') {
            if (bullet.fieldEffect === 'mycelium') {
              pilot.slowTimer = Math.max(pilot.slowTimer || 0, 0.42);
            } else {
              applyPlayerChill(bullet.chillStacks || 1, bullet.fieldEffect === 'pollen' ? 1.25 : 1.0);
              if (bullet.fieldEffect === 'pollen') pilot.slowTimer = Math.max(pilot.slowTimer || 0, 0.28);
            }
          }
          bullet.tickTimer = bullet.tickInterval;
        }
        continue;
      }
      if (bullet.shape === 'planetMine') {
        const previousFuse = bullet.armTimer;
        bullet.armTimer = Math.max(0, (bullet.armTimer || 0) - dt);
        bullet.armed = bullet.armTimer <= 0;
        bullet.life -= dt;
        const distanceToMine = Math.hypot(pilot.x - bullet.x, pilot.y - bullet.y);
        const crossedMineTrigger = Rules.segmentCircleHit(pilot.previousX, pilot.previousY, pilot.x, pilot.y, bullet.x, bullet.y, bullet.triggerRadius + pilot.radius);
        const triggered = bullet.triggerMode === 'timer'
          ? previousFuse > 0 && bullet.armTimer <= 0
          : bullet.armed && crossedMineTrigger;
        if (triggered || bullet.life <= 0) {
          if (distanceToMine <= bullet.blastRadius + pilot.radius && pilot.invuln <= 0) {
            hitPlayer(bullet.damage, bullet.x, bullet.y);
            if (game.phase === 'playing') {
              if (bullet.effect === 'burn') ignitePlayer(2.6, 1.25);
              else if (bullet.effect === 'chill') applyPlayerChill(1, 1.25);
            }
          }
          addBurst(bullet.x, bullet.y, bullet.color, bullet.burstCount ? 15 : 11, 126);
          if (bullet.burstCount > 0) {
            const base = Math.atan2(pilot.y - bullet.y, pilot.x - bullet.x);
            for (let index = 0; index < bullet.burstCount; index++) {
              const angle = base + index * Math.PI * 2 / bullet.burstCount;
              firePlanetaryEnemyShot(bullet.x, bullet.y, angle, bullet.burstSpeed, bullet.burstDamage, '#b5e88d', 'thorn', { radius: 4, life: 2.8 });
            }
          }
          bullet.life = 0;
        }
        continue;
      }
      if (bullet.seeker) {
        const steering = Rules.steerProjectile(
          bullet.vx, bullet.vy, pilot.x - bullet.x, pilot.y - bullet.y, bullet.turnRate || 1.15, dt
        );
        bullet.vx = steering.vx; bullet.vy = steering.vy;
      }
      const previousX=bullet.x, previousY=bullet.y;
      bullet.x+=bullet.vx*dt; bullet.y+=bullet.vy*dt; bullet.life-=dt;
      if (bullet.life > 0 && pilot.guardOrbs > 0) {
        const guardPaths = [];
        for (let i = 0; i < Math.min(2, pilot.guardOrbs); i++) {
          const previousAngle = worldClock * 1.75 - dt * 1.75 + i * Math.PI;
          const currentAngle = worldClock * 1.75 + i * Math.PI;
          guardPaths.push({
            x0: pilot.previousX + Math.cos(previousAngle) * 42,
            y0: pilot.previousY + Math.sin(previousAngle) * 42,
            x1: pilot.x + Math.cos(currentAngle) * 42,
            y1: pilot.y + Math.sin(currentAngle) * 42,
            cooldown: pilot.guardTimers[i]
          });
        }
        const guardIndex = Rules.findReadyGuardIntercept(
          previousX, previousY, bullet.x, bullet.y, guardPaths, bullet.radius + 7
        );
        if (guardIndex >= 0) {
          const guard = guardPaths[guardIndex];
          bullet.life = 0;
          pilot.guardTimers[guardIndex] = 1.05;
          addBurst(guard.x1, guard.y1, '#a7fff0', 7, 85);
          sound('shield');
        }
      }
      if (bullet.life > 0 && Rules.segmentCircleHit(
        previousX - game.player.previousX, previousY - game.player.previousY,
        bullet.x - game.player.x, bullet.y - game.player.y,
        0, 0, bullet.radius + game.player.radius
      )) {
        const canApplyChill = pilot.invuln <= 0 && bullet.chillStacks > 0;
        const canApplyRoot = pilot.invuln <= 0 && bullet.rootDuration > 0;
        hitPlayer(bullet.damage, bullet.x, bullet.y);
        if (canApplyChill && game.phase === 'playing') applyPlayerChill(bullet.chillStacks, bullet.chillDuration);
        if (canApplyRoot && game.phase === 'playing') applyPlayerRoot(bullet.rootDuration);
        bullet.life = 0;
      }
    }
    Rules.compactArenaProjectiles(game.enemyBullets, W, H, 80);
  }

  function createWeatherPoint(radius, minimumDistance = 118) {
    const p = game.player;
    let x = clamp(p.x + rand(-230, 230), radius + 22, W - radius - 22);
    let y = clamp(p.y + rand(-180, 180), radius + 22, H - radius - 22);
    const dx = x - p.x, dy = y - p.y;
    if (Math.hypot(dx, dy) < minimumDistance) {
      const angle = Math.atan2(dy, dx) || rand(-Math.PI, Math.PI);
      x = clamp(p.x + Math.cos(angle) * minimumDistance, radius + 22, W - radius - 22);
      y = clamp(p.y + Math.sin(angle) * minimumDistance, radius + 22, H - radius - 22);
    }
    return { x, y };
  }

  function startPlanetaryWeather(profile) {
    if (profile.type === 'ashfall') {
      const impacts = [];
      for (let i = 0; i < profile.count; i++) {
        const point = createWeatherPoint(profile.radius, 124);
        impacts.push({
          ...point, state: 'warning', tell: profile.warning + i * profile.stagger,
          pool: 0, tickTimer: 0, hitTargets: []
        });
      }
      game.weather = {
        type: 'ashfall', profile, impacts,
        life: profile.warning + (profile.count - 1) * profile.stagger + profile.poolDuration + 0.3
      };
      showToast('ASHFALL FORMING · LEAVE THE MARKED ZONES');
      sound('storm');
      return true;
    }

    if (profile.type === 'frostfront' || profile.type === 'sporecloud') {
      const zones = [];
      for (let i = 0; i < profile.count; i++) {
        const point = createWeatherPoint(profile.radius, 112);
        const angle = rand(0, Math.PI * 2);
        const speed = rand(profile.driftSpeed * 0.58, profile.driftSpeed);
        zones.push({
          ...point,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          state: 'warning', tell: profile.warning + i * 0.38,
          life: profile.duration, touchCooldown: 0, contactTimer: 0,
          rootCooldown: 0
        });
      }
      game.weather = {
        type: profile.type, profile, zones,
        life: profile.warning + (profile.count - 1) * 0.38 + profile.duration + 0.3
      };
      showToast(profile.type === 'frostfront'
        ? 'CRYO FRONT APPROACHING · KEEP MOVING'
        : 'SPORE CLOUDS GATHERING · DO NOT LINGER');
      sound(profile.type === 'frostfront' ? 'storm' : 'gravity');
      return true;
    }
    return false;
  }

  function startWeatherEvent() {
    const profile = Rules.planetaryWeatherProfile(game.planetId);
    if (startPlanetaryWeather(profile)) return;
    const weatherRoll = Math.random();
    if (weatherRoll < 0.5) {
      const strikes = [];
      const count = 2 + (Math.random() < 0.35 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        let x = rand(80, W - 80);
        if (strikes.some(strike => Math.abs(strike.x - x) < 110)) x = clamp(x + (i % 2 ? 150 : -150), 80, W - 80);
        strikes.push({ x, delay: i * 0.56, tell: 1.02, active: 0, state: 'waiting' });
      }
      game.weather = { type: 'ion', life: 3.2, strikes };
      showToast('ION STORM FORMING · CLEAR THE LANES');
      sound('storm');
    } else if (weatherRoll < 0.82) {
      game.weather = { type: 'gravity', life: 5.2, x: rand(W * 0.22, W * 0.78), y: rand(H * 0.28, H * 0.68), radius: Math.min(170, Math.max(118, Math.min(W, H) * 0.22)), phase: Math.random() * 6.28 };
      showToast('GRAVITY WAKE · HOSTILES SLOWED');
      sound('gravity');
    } else {
      const x = rand(W * 0.28, W * 0.72);
      const y = rand(H * 0.26, H * 0.66);
      game.weather = {
        type: 'bloom', state: 'tell', x, y,
        radius: 38, previousRadius: 38, maxRadius: Math.hypot(W, H) * 0.72,
        expansionSpeed: 245, tell: 0.92, life: Math.hypot(W, H) * 0.72 / 245 + 1.4,
        gapAngle: Math.atan2(game.player.y - y, game.player.x - x), previousGapAngle: Math.atan2(game.player.y - y, game.player.x - x),
        gapDirection: Math.random() < 0.5 ? -1 : 1,
        gapHalfWidth: 0.78, hitTargets: []
      };
      showToast('RIFT BLOOM · FOLLOW THE OPEN ARC');
      sound('gravity');
    }
  }

  function updateAshfallWeather(weather, dt) {
    const profile = weather.profile;
    const p = game.player;
    for (const impact of weather.impacts) {
      if (impact.state === 'warning') {
        impact.tell -= dt;
        if (impact.tell <= 0) {
          impact.state = 'active';
          impact.pool = profile.poolDuration;
          impact.tickTimer = profile.poolTickInterval;
          addBurst(impact.x, impact.y, '#ff9a54', 18, 190);
          game.rings.push({
            x: impact.x, y: impact.y, radius: 8, maxRadius: profile.radius,
            life: 0.34, maxLife: 0.34, color: '#ffaf65'
          });
          if (Math.hypot(p.x - impact.x, p.y - impact.y) <= profile.radius + p.radius) {
            const canIgnite = p.invuln <= 0;
            hitPlayer(profile.impactDamage, impact.x, impact.y);
            if (canIgnite && game.phase === 'playing') ignitePlayer(profile.burnDamage, profile.burnDuration);
          }
          for (const enemy of game.enemies) {
            if (!enemy.dead && Math.hypot(enemy.x - impact.x, enemy.y - impact.y) <= profile.radius + enemy.radius) {
              damageEnemy(enemy, profile.enemyDamage);
            }
          }
        }
      } else if (impact.state === 'active') {
        impact.pool -= dt;
        impact.tickTimer -= dt;
        if (impact.tickTimer <= 0) {
          impact.tickTimer = profile.poolTickInterval;
          if (Math.hypot(p.x - impact.x, p.y - impact.y) <= profile.radius + p.radius && p.fireHazardCooldown <= 0) {
            hitPlayer(profile.poolTickDamage, impact.x, impact.y);
            p.fireHazardCooldown = 0.58;
          }
        }
        if (impact.pool <= 0) impact.state = 'done';
      }
    }
  }

  function updateDriftingWeatherZones(weather, dt) {
    const profile = weather.profile;
    const p = game.player;
    const boundX = Math.max(profile.radius + 26, W - profile.radius - 26);
    const boundY = Math.max(profile.radius + 26, H - profile.radius - 26);
    for (const zone of weather.zones) {
      if (zone.state === 'warning') {
        zone.tell -= dt;
        if (zone.tell <= 0) {
          zone.state = 'active';
          addBurst(zone.x, zone.y, weather.type === 'frostfront' ? '#a9efff' : '#a9ee89', 10, 105);
        }
        continue;
      }
      if (zone.state !== 'active') continue;
      zone.life -= dt;
      zone.x += zone.vx * dt;
      zone.y += zone.vy * dt;
      if (zone.x < profile.radius + 26 || zone.x > boundX) {
        zone.vx *= -1;
        zone.x = clamp(zone.x, profile.radius + 26, boundX);
      }
      if (zone.y < profile.radius + 26 || zone.y > boundY) {
        zone.vy *= -1;
        zone.y = clamp(zone.y, profile.radius + 26, boundY);
      }

      const inside = Math.hypot(p.x - zone.x, p.y - zone.y) <= profile.radius + p.radius;
      if (weather.type === 'frostfront') {
        zone.touchCooldown = Math.max(0, zone.touchCooldown - dt);
        if (inside && zone.touchCooldown <= 0) {
          applyPlayerChill(profile.chillStacks, profile.chillDuration);
          zone.touchCooldown = profile.touchCooldown;
        }
      } else {
        zone.rootCooldown = Math.max(0, zone.rootCooldown - dt);
        if (inside) {
          zone.contactTimer += dt;
          if (zone.contactTimer >= profile.rootDelay && zone.rootCooldown <= 0) {
            applyPlayerRoot(profile.rootDuration);
            zone.rootCooldown = profile.rootCooldown;
            zone.contactTimer = 0;
          }
        } else {
          zone.contactTimer = 0;
        }
      }
      if (zone.life <= 0) zone.state = 'done';
    }
  }

  function updateWeather(dt) {
    if (!Rules.weatherEventEnabled(game.wave, game.waveMode)) {
      game.weather = null;
      return;
    }
    if (!game.weather) {
      game.weatherCooldown -= dt;
      if (game.weatherCooldown <= 0) {
        startWeatherEvent();
      }
      return;
    }
    const weather = game.weather;
    weather.life -= dt;
    if (weather.type === 'ashfall') {
      updateAshfallWeather(weather, dt);
    } else if (weather.type === 'frostfront' || weather.type === 'sporecloud') {
      updateDriftingWeatherZones(weather, dt);
    } else if (weather.type === 'ion') {
      for (const strike of weather.strikes) {
        if (strike.state === 'waiting') {
          strike.delay -= dt;
          if (strike.delay <= 0) strike.state = 'tell';
        } else if (strike.state === 'tell') {
          strike.tell -= dt;
          if (strike.tell <= 0) {
            strike.state = 'active';
            strike.active = 0.22;
            strike.boltPoints = Array.from({ length: Math.ceil(H / 38) + 1 }, (_, index) => ({ x: rand(-15, 15), y: index * 38 }));
            addBurst(strike.x, H * 0.5, '#a9f6ff', 18, 250);
            if (Math.abs(game.player.x - strike.x) < game.player.radius + 34) hitPlayer(22, strike.x, H * 0.5);
            for (const enemy of game.enemies) {
              if (!enemy.dead && Math.abs(enemy.x - strike.x) < enemy.radius + 28) damageEnemy(enemy, 86);
            }
            if (game.herald && Math.abs(game.herald.x - strike.x) < game.herald.radius + 28) damageHerald(44);
            if (game.boss && Math.abs(game.boss.x - strike.x) < game.boss.radius + 28) damageBoss(36);
          }
        } else if (strike.state === 'active') {
          strike.active -= dt;
          if (strike.active <= 0) strike.state = 'done';
        }
      }
    } else if (weather.type === 'gravity') {
      weather.phase += dt * 0.7;
      weather.x += Math.sin(weather.phase) * dt * 9;
      weather.y += Math.cos(weather.phase * 0.8) * dt * 6;
    } else if (weather.type === 'bloom') {
      if (weather.state === 'tell') {
        weather.tell -= dt;
        if (weather.tell <= 0) {
          weather.state = 'expand';
          showToast('FOLLOW THE OPEN ARC');
          addBurst(weather.x, weather.y, '#a8ffd9', 24, 190);
        }
      } else {
        weather.previousRadius = weather.radius;
        weather.radius = Math.min(weather.maxRadius + 20, weather.radius + weather.expansionSpeed * dt);
        weather.previousGapAngle=weather.gapAngle;
        weather.gapAngle+=weather.gapDirection*dt*.52;
        const gapAngleAt=t=>weather.previousGapAngle+(weather.gapAngle-weather.previousGapAngle)*t;
        const p = game.player;
        if (!weather.hitTargets.includes('player')) {
          const contact = Rules.sweptRingContactTime(
            p.previousX, p.previousY, p.x, p.y,
            weather.x, weather.y, weather.previousRadius, weather.radius, p.radius + 12
          );
          if (contact !== null) {
            const hitX = p.previousX + (p.x - p.previousX) * contact;
            const hitY = p.previousY + (p.y - p.previousY) * contact;
            const angle = Math.atan2(hitY - weather.y, hitX - weather.x);
            const shouldDamage = Rules.resolveRingContact(
              weather.hitTargets, 'player', angle, gapAngleAt(contact), weather.gapHalfWidth
            );
            if (shouldDamage) hitPlayer(22, weather.x, weather.y);
          }
        }
        for (const enemy of game.enemies) {
          if (enemy.dead || weather.hitTargets.includes(enemy.id)) continue;
          const x0 = enemy.previousX ?? enemy.x;
          const y0 = enemy.previousY ?? enemy.y;
          const contact = Rules.sweptRingContactTime(
            x0, y0, enemy.x, enemy.y, weather.x, weather.y,
            weather.previousRadius, weather.radius, enemy.radius + 12
          );
          if (contact === null) continue;
          const hitX = x0 + (enemy.x - x0) * contact;
          const hitY = y0 + (enemy.y - y0) * contact;
          const angle = Math.atan2(hitY - weather.y, hitX - weather.x);
          const shouldDamage = Rules.resolveRingContact(
            weather.hitTargets, enemy.id, angle, gapAngleAt(contact), weather.gapHalfWidth
          );
          if (shouldDamage) damageEnemy(enemy, 64);
        }

        const largeTargets = [
          { id: 'herald', target: game.herald, damage: 24, applyDamage: damageHerald },
          { id: 'warden', target: game.boss, damage: 28, applyDamage: damageBoss }
        ];
        for (const entry of largeTargets) {
          const target = entry.target;
          if (!target || weather.hitTargets.includes(entry.id)) continue;
          const x0 = target.previousX ?? target.x;
          const y0 = target.previousY ?? target.y;
          const contact = Rules.sweptRingContactTime(
            x0, y0, target.x, target.y, weather.x, weather.y,
            weather.previousRadius, weather.radius, target.radius + 12
          );
          if (contact === null) continue;
          const hitX = x0 + (target.x - x0) * contact;
          const hitY = y0 + (target.y - y0) * contact;
          const angle = Math.atan2(hitY - weather.y, hitX - weather.x);
          const shouldDamage = Rules.resolveRingContact(
            weather.hitTargets, entry.id, angle, gapAngleAt(contact), weather.gapHalfWidth
          );
          if (shouldDamage) entry.applyDamage(entry.damage);
        }
      }
    }
    const planetaryZonesDone = (weather.type === 'ashfall' && weather.impacts.every(impact => impact.state === 'done')) ||
      ((weather.type === 'frostfront' || weather.type === 'sporecloud') && weather.zones.every(zone => zone.state === 'done'));
    if (weather.life <= 0 || planetaryZonesDone ||
        (weather.type === 'ion' && weather.strikes.every(strike => strike.state === 'done')) ||
        (weather.type === 'bloom' && weather.state === 'expand' && weather.radius > weather.maxRadius)) {
      const profile = Rules.planetaryWeatherProfile(game.planetId);
      const campaignDelay = Math.min(7, Math.max(0, game.wave - 4) * 0.28);
      game.weather = null;
      game.weatherCooldown = rand(profile.cooldownMin || 11, profile.cooldownMax || 16) + campaignDelay;
    }
  }

  function drawWeather() {
    const weather = game.weather;
    if (!weather) return;
    if (weather.type === 'ion') {
      for (const strike of weather.strikes) {
        if (strike.state === 'waiting' || strike.state === 'done') continue;
        if (strike.state === 'tell') {
          ctx.save();
          const warning = ctx.createLinearGradient(strike.x - 32, 0, strike.x + 32, 0);
          warning.addColorStop(0, 'rgba(95,228,255,0)');
          warning.addColorStop(0.5, 'rgba(111,238,255,.13)');
          warning.addColorStop(1, 'rgba(95,228,255,0)');
          ctx.fillStyle = warning;
          ctx.fillRect(strike.x - 34, 0, 68, H);
          ctx.strokeStyle = `rgba(143,245,255,${0.45 + Math.sin(worldClock * 24) * 0.2})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 9]);
          ctx.beginPath(); ctx.moveTo(strike.x, 0); ctx.lineTo(strike.x, H); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#b7faff'; ctx.font = '800 10px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('ION STRIKE', strike.x, 66);
          ctx.restore();
        } else if (strike.state === 'active') {
          ctx.save();
          ctx.fillStyle = 'rgba(164,250,255,.12)'; ctx.fillRect(strike.x - 23, 0, 46, H);
          ctx.strokeStyle = 'rgba(203,255,255,.95)'; ctx.lineWidth = 6; ctx.shadowColor = '#7cecff'; ctx.shadowBlur = 26;
          ctx.beginPath();
          for (let i = 0; i < (strike.boltPoints || []).length; i++) {
            const point = strike.boltPoints[i];
            if (i === 0) ctx.moveTo(strike.x + point.x, point.y);
            else ctx.lineTo(strike.x + point.x, point.y);
          }
          ctx.stroke(); ctx.restore();
        }
      }
    } else if (weather.type === 'gravity') {
      glowCircle(weather.x, weather.y, weather.radius * 1.9, 'rgba(169,129,255,ALPHA)', 0.19);
      ctx.save(); ctx.translate(weather.x, weather.y); ctx.rotate(worldClock * 0.42);
      ctx.strokeStyle = 'rgba(191,163,255,.42)'; ctx.lineWidth = 1.5; ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.ellipse(0, 0, weather.radius * 1.02, weather.radius * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([4, 9]); ctx.beginPath(); ctx.ellipse(0, 0, weather.radius * 0.72, weather.radius * 1.08, 0.5, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = 'rgba(203,181,255,.82)'; ctx.beginPath(); ctx.arc(0, 0, 7 + Math.sin(worldClock * 4) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (weather.type === 'bloom') {
      const radius = weather.state === 'tell' ? 54 : weather.radius;
      glowCircle(weather.x, weather.y, radius + 24, 'rgba(116,255,210,ALPHA)', 0.12);
      ctx.save(); ctx.translate(weather.x, weather.y);
      ctx.strokeStyle = weather.state === 'tell' ? 'rgba(168,255,222,.48)' : 'rgba(171,255,224,.82)';
      ctx.lineWidth = weather.state === 'tell' ? 2 : 4;
      ctx.setLineDash(weather.state === 'tell' ? [8, 9] : [14, 8]);
      ctx.beginPath(); ctx.arc(0, 0, radius, weather.gapAngle + weather.gapHalfWidth, weather.gapAngle + Math.PI * 2 - weather.gapHalfWidth); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(181,255,213,.98)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.shadowColor = '#73ffd4'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.arc(0, 0, radius, weather.gapAngle - weather.gapHalfWidth, weather.gapAngle + weather.gapHalfWidth); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = '#caffea'; ctx.font = '800 10px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText(weather.state === 'tell' ? 'RIFT BLOOM · OPENING INCOMING' : 'FOLLOW THE OPEN ARC', 0, -radius - 18);
      ctx.restore();
    } else if (weather.type === 'ashfall') {
      for (let i = 0; i < Math.min(weather.impacts.length, 3); i++) {
        const impact = weather.impacts[i];
        ctx.save();
        if (impact.state === 'warning') {
          const pulse = 0.42 + Math.sin(worldClock * 18) * 0.2;
          ctx.fillStyle = 'rgba(255,107,54,.08)';
          ctx.strokeStyle = pulse > 0.5 ? 'rgba(255,178,105,.8)' : 'rgba(255,145,82,.58)';
          ctx.lineWidth = 2.2; ctx.setLineDash([7, 6]);
          ctx.beginPath(); ctx.arc(impact.x, impact.y, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#ffd0a4'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('ASHFALL IMPACT', impact.x, impact.y - 62);
        } else if (impact.state === 'active') {
          ctx.fillStyle = 'rgba(255,92,43,.18)'; ctx.strokeStyle = 'rgba(255,176,102,.88)';
          ctx.lineWidth = 2; ctx.shadowColor = '#ff6a38'; ctx.shadowBlur = 11;
          ctx.beginPath(); ctx.arc(impact.x, impact.y, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,224,167,.62)';
          ctx.beginPath(); ctx.arc(impact.x, impact.y, 27 + Math.sin(worldClock * 8) * 3, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
    } else if (weather.type === 'frostfront') {
      for (let i = 0; i < Math.min(weather.zones.length, 2); i++) {
        const zone = weather.zones[i];
        ctx.save(); ctx.translate(zone.x, zone.y);
        if (zone.state === 'warning') {
          ctx.strokeStyle = 'rgba(177,239,255,.8)'; ctx.fillStyle = 'rgba(122,223,255,.07)';
          ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
          ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle = '#d3f8ff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('CRYO FRONT', 0, -80);
        } else if (zone.state === 'active') {
          glowCircle(0, 0, 88, 'rgba(125,225,255,ALPHA)', 0.15);
          ctx.strokeStyle = 'rgba(174,241,255,.78)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, 68, 42, worldClock * 0.3, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(220,251,255,.56)'; ctx.setLineDash([4, 8]);
          ctx.beginPath(); ctx.arc(0, 0, 50, worldClock, worldClock + Math.PI * 1.5); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
    } else if (weather.type === 'sporecloud') {
      for (let i = 0; i < Math.min(weather.zones.length, 2); i++) {
        const zone = weather.zones[i];
        ctx.save(); ctx.translate(zone.x, zone.y);
        if (zone.state === 'warning') {
          ctx.strokeStyle = 'rgba(190,255,142,.82)'; ctx.fillStyle = 'rgba(135,225,101,.08)';
          ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
          ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle = '#ddffc2'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('SPORE CLOUD', 0, -86);
        } else if (zone.state === 'active') {
          glowCircle(0, 0, 98, 'rgba(126,231,111,ALPHA)', 0.12);
          ctx.fillStyle = 'rgba(145,224,120,.12)';
          ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(196,255,155,.66)'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 8]);
          ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          for (let mote = 0; mote < 5; mote++) {
            const angle = worldClock * 0.45 + mote * Math.PI * 2 / 5;
            ctx.fillStyle = 'rgba(212,255,166,.78)';
            ctx.beginPath(); ctx.arc(Math.cos(angle) * (32 + mote * 5), Math.sin(angle) * (28 + mote * 4), 3, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }

  function updateMeteors(dt) {
    const p = game.player;
    if (game.wave >= 2 && game.wave < 5 && game.waveMode === 'assault') {
      game.messageTimer -= dt;
      if (game.messageTimer <= 0) {
        game.messageTimer = rand(7.2, 10.5) - game.wave * 0.45;
        if (Math.random() < 0.64) spawnMeteor();
      }
    }
    for (const meteor of game.meteors) {
      meteor.timer -= dt;
      if (meteor.timer <= 0 && !meteor.hit) {
        meteor.hit = true;
        addBurst(meteor.x, meteor.y, '#ffbd7a', 28, 260);
        if (Math.hypot(p.x - meteor.x, p.y - meteor.y) < meteor.radius + p.radius) hitPlayer(27, meteor.x, meteor.y);
        for (const enemy of game.enemies) {
          if (!enemy.dead && Math.hypot(enemy.x - meteor.x, enemy.y - meteor.y) < meteor.radius + enemy.radius) damageEnemy(enemy, 70);
        }
        game.rings.push({ x: meteor.x, y: meteor.y, radius: 8, maxRadius: meteor.radius, life: 0.45, maxLife: 0.45, color: '#ffbd7a' });
      }
    }
    game.meteors = game.meteors.filter(m => !m.hit || m.timer > -0.34);
  }

  function updatePickups(dt) {
    const p = game.player;
    for (const pickup of game.pickups) {
      pickup.life -= dt;
      pickup.spin += dt * 2;
      const dx = p.x - pickup.x, dy = p.y - pickup.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const magnetRadius = (pickup.type === 'xp' ? 110 : 76) * p.magnet;
      if (p.magnetStrength > 0) {
        const globalPullSpeed = Rules.magnetPullSpeed(p.magnetStrength);
        if (globalPullSpeed > 0) {
          pickup.x += dx / d * globalPullSpeed * dt;
          pickup.y += dy / d * globalPullSpeed * dt;
          pickup.life = Math.max(pickup.life, Math.min(180, d / globalPullSpeed + 0.5));
        }
      }
      if (game.weather?.type === 'gravity' && pickup.type === 'xp') {
        const wx = game.weather.x - pickup.x, wy = game.weather.y - pickup.y;
        const wd = Math.max(1, Math.hypot(wx, wy));
        if (wd < game.weather.radius) { pickup.vx += wx / wd * 110 * dt; pickup.vy += wy / wd * 110 * dt; }
      }
      if (d < magnetRadius) {
        const pull = d < 18 ? 620 : 330;
        pickup.vx += dx / d * pull * dt;
        pickup.vy += dy / d * pull * dt;
      }
      pickup.vx *= Math.pow(0.88, dt * 60);
      pickup.vy *= Math.pow(0.88, dt * 60);
      pickup.x += pickup.vx * dt;
      pickup.y += pickup.vy * dt;
      const minPickupX = pickup.radius + 2, maxPickupX = W - pickup.radius - 2;
      const minPickupY = pickup.radius + 2, maxPickupY = H - pickup.radius - 2;
      if (pickup.x < minPickupX) { pickup.x = minPickupX; pickup.vx = Math.max(0, pickup.vx); }
      else if (pickup.x > maxPickupX) { pickup.x = maxPickupX; pickup.vx = Math.min(0, pickup.vx); }
      if (pickup.y < minPickupY) { pickup.y = minPickupY; pickup.vy = Math.max(0, pickup.vy); }
      else if (pickup.y > maxPickupY) { pickup.y = maxPickupY; pickup.vy = Math.min(0, pickup.vy); }
      if (d < p.radius + pickup.radius + 4) {
        if (pickup.type === 'data') {
          const mission = game.mission;
          if (mission?.active && mission.type === 'salvage') {
            mission.progress = Math.min(mission.target, mission.progress + 1);
            game.score += 20;
            floatText(p.x, p.y - 20, 'DATA RECOVERED', '#e5b9ff', 9);
            addBurst(p.x, p.y, '#cda8ff', 9, 90);
            if (mission.progress >= mission.target) secureMissionObjective();
          }
        } else if (pickup.type === 'xp') {
          gainXP(pickup.amount);
          floatText(p.x, p.y - 20, `+${pickup.amount} RELIC`, '#8ef7ff', 9);
        } else if (pickup.type === 'repair') {
          const repaired = Math.min(pickup.amount, p.maxHp - p.hp);
          p.hp += repaired;
          floatText(p.x, p.y - 20, `+${repaired} HULL`, '#94ffbb', 10);
          addBurst(p.x, p.y, '#8bffb8', 10, 90);
        } else if (pickup.type === 'overdrive') {
          p.overdrive = Math.max(p.overdrive, pickup.amount);
          showToast('OVERCLOCK SURGE · 6 SEC');
          addBurst(p.x, p.y, '#ffd18a', 16, 140);
        } else if (pickup.type === 'shield') {
          const restored = Math.min(pickup.amount, p.maxShield - p.shield);
          p.shield += restored;
          floatText(p.x, p.y - 20, `+${restored} SHIELD`, '#9deaff', 10);
          addBurst(p.x, p.y, '#8adfff', 14, 125);
        } else if (pickup.type === 'pulse') {
          const restored = Math.min(pickup.amount, p.pulseMax - p.pulse);
          p.pulse += restored;
          floatText(p.x, p.y - 20, `+${restored}% PULSE`, '#aaffd7', 10);
          addBurst(p.x, p.y, '#8affd0', 18, 150);
        } else if (pickup.type === 'ember') {
          launchPyreVolley();
          showToast('EMBER RELIC · SIX SEEKING FIREBOLTS');
          addBurst(p.x, p.y, '#ff91d6', 18, 150);
        }
        if (p.upgrades.pyre > 0 && Rules.isPyreTriggerPickup(pickup.type)) launchPyreVolley();
        pickup.life = 0;
        sound('level');
      }
    }
    compactLifetimeArray(game.pickups);
  }

  function updateEffects(dt) {
    for (const particle of game.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      const friction = Math.pow(0.94, dt * 60);
      particle.vx *= friction; particle.vy *= friction;
      if (particle.hazard && game.player && particle.life > 0) {
        particle.hitCooldown = Math.max(0, (particle.hitCooldown || 0) - dt);
        if (particle.hitCooldown <= 0 &&
            Math.hypot(game.player.x - particle.x, game.player.y - particle.y) < game.player.radius + particle.size + 5) {
          hitPlayer(particle.damage || 5, particle.x, particle.y);
          particle.hitCooldown = 0.42;
        }
      }
    }
    const pilot = game.player;
    for (const hazard of game.volcanicHazards) {
      hazard.timer -= dt;
      if (hazard.state === 'warning' && hazard.timer <= 0) { hazard.state = 'active'; hazard.timer = hazard.activeDuration; hazard.hitPlayer = false; addBurst(hazard.x, hazard.y, '#ff713f', 10, 115); }
      else if (hazard.state === 'active') {
        if (pilot && !hazard.hitPlayer && game.phase === 'playing' && pilot.invuln <= 0 && Math.hypot(pilot.x - hazard.x, pilot.y - hazard.y) <= pilot.radius + hazard.radius) {
          hazard.hitPlayer = true; hitPlayer(hazard.damage, hazard.x, hazard.y);
          if (game.phase === 'playing') ignitePlayer(2.5, 1.2);
          addBurst(hazard.x, hazard.y, '#ff6b3d', 8, 95);
        }
        if (hazard.timer <= 0) { hazard.state = 'cooldown'; hazard.timer = hazard.cooldownDuration; }
      } else if (hazard.state === 'cooldown' && hazard.timer <= 0) hazard.state = 'expired';
    }
    let volcanicWrite = 0;
    for (let volcanicRead = 0; volcanicRead < game.volcanicHazards.length; volcanicRead++) { const hazard = game.volcanicHazards[volcanicRead]; if (hazard.state !== 'expired') game.volcanicHazards[volcanicWrite++] = hazard; }
    game.volcanicHazards.length = volcanicWrite;
    if (pilot) {
      for (const hazard of game.enemyHazards) {
        hazard.life -= dt;
        const withinSegment = hazard.life > 0 && pointSegmentDistance(pilot.x, pilot.y, hazard.x1, hazard.y1, hazard.x2, hazard.y2) <= pilot.radius + hazard.radius;
        if (hazard.kind === 'root') {
          hazard.hitCooldown = Math.max(0, (hazard.hitCooldown || 0) - dt);
          if (withinSegment && game.phase === 'playing' && hazard.hitCooldown <= 0) {
            const sourceX = (hazard.x1 + hazard.x2) * 0.5;
            const sourceY = (hazard.y1 + hazard.y2) * 0.5;
            const canRoot = pilot.invuln <= 0;
            hitPlayer(hazard.damage, sourceX, sourceY);
            if (canRoot && game.phase === 'playing') applyPlayerRoot(hazard.rootDuration);
            hazard.hitCooldown = hazard.hitCooldownMax || 1.05;
          }
        } else if (hazard.kind === 'ice') {
          hazard.hitCooldown = Math.max(0, (hazard.hitCooldown || 0) - dt);
          if (withinSegment && game.phase === 'playing' && hazard.hitCooldown <= 0) {
            const canChill = pilot.invuln <= 0;
            hitPlayer(hazard.damage, (hazard.x1 + hazard.x2) * 0.5, (hazard.y1 + hazard.y2) * 0.5);
            if (canChill && game.phase === 'playing') applyPlayerChill(1, 1.0);
            hazard.hitCooldown = hazard.hitCooldownMax || 0.72;
          }
        } else if (hazard.kind === 'rift') {
          hazard.hitCooldown = Math.max(0, (hazard.hitCooldown || 0) - dt);
          if (withinSegment && game.phase === 'playing' && hazard.hitCooldown <= 0) {
            hitPlayer(hazard.damage, (hazard.x1 + hazard.x2) * 0.5, (hazard.y1 + hazard.y2) * 0.5);
            hazard.hitCooldown = hazard.hitCooldownMax || 0.86;
          }
        } else if (withinSegment && game.phase === 'playing' && pilot.fireHazardCooldown <= 0) {
          const sourceX = (hazard.x1 + hazard.x2) * 0.5;
          const sourceY = (hazard.y1 + hazard.y2) * 0.5;
          const canIgnite = pilot.invuln <= 0;
          hitPlayer(hazard.damage, sourceX, sourceY);
          if (canIgnite && game.phase === 'playing') ignitePlayer(2.5, 1.35);
          pilot.fireHazardCooldown = 0.58;
        }
      }
    }
    let hazardWrite = 0;
    for (let hazardRead = 0; hazardRead < game.enemyHazards.length; hazardRead++) {
      const hazard = game.enemyHazards[hazardRead];
      if (hazard.life > 0) game.enemyHazards[hazardWrite++] = hazard;
    }
    game.enemyHazards.length = hazardWrite;
    let particleWrite = 0;
    for (let particleRead = 0; particleRead < game.particles.length; particleRead++) {
      const particle = game.particles[particleRead];
      if (particle.life > 0) {
        game.particles[particleWrite++] = particle;
      } else if (particle.fire && game.fireParticlePool.length < MAX_FIRE_PARTICLE_POOL) {
        particle.fire = false;
        particle.hazard = false;
        game.fireParticlePool.push(particle);
      }
    }
    game.particles.length = particleWrite;
    for (const ring of game.rings) {
      ring.life -= dt;
      const progress = 1 - Math.max(0, ring.life) / ring.maxLife;
      ring.radius = 8 + (ring.maxRadius - 8) * progress;
    }
    compactLifetimeArray(game.rings);
    if (game.rings.length > 120) game.rings.splice(0, game.rings.length - 120);
    for (const text of game.floaters) {
      text.life -= dt;
      text.y += text.vy * dt;
    }
    compactLifetimeArray(game.floaters);
    screenShake = Math.max(0, screenShake - dt * 22);
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) $('toast').classList.remove('show');
    }
  }

  function update(dt) {
    if (game.phase !== 'playing') return;
    const p = game.player;
    worldClock += dt;
    game.elapsed += dt;
    game.survivalPointsTimer += dt;
    if (game.survivalPointsTimer >= 1) {
      const points = Math.floor(game.survivalPointsTimer);
      game.score += points * 2;
      game.survivalPointsTimer -= points;
    }
    if (game.comboTimer > 0) game.comboTimer -= dt;
    else { game.combo = 1; game.comboCount = 0; }
    updatePlayer(dt);
    if (game.phase !== 'playing') return;
    updateWaves(dt);
    if (game.phase !== 'playing') return;
    updateEnemies(dt);
    if (game.phase !== 'playing') return;
    updateStageMission(dt);
    if (game.phase !== 'playing') return;
    updatePlanetContract(dt);
    if (game.phase !== 'playing') return;
    updateArenaInteraction(dt);
    updateHerald(dt);
    if (game.phase !== 'playing') return;
    updateBoss(dt);
    if (game.phase !== 'playing') return;
    updateBurningTargets(dt);
    if (game.phase !== 'playing') return;
    updateBullets(dt);
    if (game.phase !== 'playing') return;
    updateWeather(dt);
    if (game.phase !== 'playing') return;
    updateMeteors(dt);
    if (game.phase !== 'playing') return;
    updatePickups(dt);
    if (game.phase !== 'playing') return;
    updateEffects(dt);
    if (game.phase !== 'playing') return;
    hudTimer -= dt;
    if (hudTimer <= 0) { hudTimer = 0.09; updateHUD(false); }
  }

  function updateHUD(force) {
    const p = game.player;
    if (!p) return;
    $('worldHudName').textContent = getPlanetConfig().name;
    const missionHud = $('missionHud');
    const mission = game.mission;
    if (!mission) {
      missionHud.style.display = 'none';
      missionHud.textContent = '';
    } else {
      missionHud.style.display = 'block';
      if (mission.resolved) missionHud.textContent = mission.success ? 'MISSION OBJECTIVE · SECURED' : 'MISSION OBJECTIVE · FAILED';
      else if (mission.type === 'survival') missionHud.textContent = 'MISSION OBJECTIVE · SURVIVE THE RIFT';
      else if (mission.type === 'elimination') missionHud.textContent = `MISSION OBJECTIVE · ELIMINATE ${mission.progress} / ${mission.target}`;
      else if (mission.type === 'salvage') missionHud.textContent = `MISSION OBJECTIVE · RECOVER DATA ${mission.progress} / ${mission.target}`;
      else missionHud.textContent = `MISSION OBJECTIVE · HOLD ${Math.ceil(Math.max(0, mission.targetSeconds - mission.progress))}s · RELAY ${Math.ceil(mission.beaconHealth)}%`;
    }
    const arenaInteractionHud = $('arenaInteractionHud');
    const arenaInteraction = game.arenaInteraction;
    if (!arenaInteraction || game.waveMode !== 'assault') {
      arenaInteractionHud.style.display = 'none';
      arenaInteractionHud.textContent = '';
    } else {
      const inRange = Math.hypot(p.x - arenaInteraction.x, p.y - arenaInteraction.y) <= arenaInteraction.range + p.radius;
      arenaInteractionHud.style.display = 'block';
      if (arenaInteraction.effectLife > 0) arenaInteractionHud.textContent = `ARENA RELIC · ${arenaInteraction.name} · ACTIVE`;
      else if (arenaInteraction.cooldownRemaining > 0) arenaInteractionHud.textContent = `ARENA RELIC · ${arenaInteraction.name} · RECHARGING ${arenaInteraction.cooldownRemaining.toFixed(1)}s`;
      else arenaInteractionHud.textContent = inRange
        ? `ARENA RELIC · ${arenaInteraction.name} · E / TAP TO ACTIVATE`
        : `ARENA RELIC · ${arenaInteraction.name} · APPROACH DEVICE`;
    }
    const planetContractHud = $('planetContractHud');
    const contract = game.planetContract;
    if (!contract) {
      planetContractHud.style.display = 'none';
      planetContractHud.textContent = '';
    } else {
      planetContractHud.style.display = 'block';
      if (contract.success) planetContractHud.textContent = 'PLANET CONTRACT · SECURED';
      else planetContractHud.textContent = `PLANET CONTRACT · ${contract.title} · ${contract.progress} / ${contract.target} · ${contract.action}`;
    }
    $('waveText').textContent = `${String(game.wave).padStart(2, '0')} / ${getCampaignStageCount()}`;
    $('scoreText').textContent = formatScore(game.score);
    $('bestText').textContent = formatScore(game.best);
    $('comboText').textContent = `×${game.combo}`;
    $('hpText').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    $('shieldText').textContent = `${Math.ceil(p.shield)} / ${p.maxShield}`;
    $('hpFill').style.width = `${clamp(p.hp / p.maxHp * 100, 0, 100)}%`;
    $('shieldFill').style.width = `${clamp(p.shield / p.maxShield * 100, 0, 100)}%`;
    $('levelText').textContent = String(p.level).padStart(2, '0');
    $('xpText').textContent = `${Math.floor(p.xp)} / ${p.xpNext}`;
    $('xpFill').style.width = `${clamp(p.xp / p.xpNext * 100, 0, 100)}%`;
    $('shardText').textContent = `${game.shards} / 5`;
    $('dashText').textContent = p.dashWait <= 0 ? 'READY' : `${p.dashWait.toFixed(1)}s`;
    $('pulseText').textContent = `${Math.floor(p.pulse)}%`;
    $('dashChip').classList.toggle('ready', p.dashWait <= 0);
    $('pulseChip').classList.toggle('ready', p.pulse >= 100);
    if (game.waveMode === 'boss') {
      $('waveSub').textContent = game.boss ? `${game.boss.name} · PHASE ${game.boss.phase}` : 'SECTOR BOSS';
      $('waveFill').style.width = game.boss ? `${clamp(game.boss.hp / game.boss.maxHp * 100, 0, 100)}%` : '100%';
    } else if (game.waveMode === 'assault') {
      $('waveSub').textContent = `RIFT PRESSURE ${Math.max(0, Math.ceil(game.waveTimer))}s`;
      $('waveFill').style.width = `${clamp((Rules.stageDuration(game.wave) - game.waveTimer) / Rules.stageDuration(game.wave) * 100, 0, 100)}%`;
    } else if (game.waveMode === 'herald') {
      $('waveSub').textContent = game.herald ? `${game.herald.name} · PHASE ${game.herald.phase}` : 'MID-BOSS DEFEATED';
      $('waveFill').style.width = game.herald ? `${clamp(game.herald.hp / game.herald.maxHp * 100, 0, 100)}%` : '100%';
    } else if (game.waveMode === 'clearing') {
      $('waveSub').textContent = `HOSTILES REMAINING ${game.enemies.filter(e => !e.dead).length}`;
      $('waveFill').style.width = '100%';
    } else {
      $('waveSub').textContent = `NEXT RIFT IN ${Math.max(0, game.breather).toFixed(1)}s`;
      $('waveFill').style.width = '100%';
    }
    if (force) $('bossFill').style.width = game.boss ? `${game.boss.hp / game.boss.maxHp * 100}%` : '0%';
  }

  function enemyColor(type) {
    return ({
      skitter: '#ff829a', hunter: '#b88cff', artillery: '#ffbf79', sentinel: '#79d7ff',
      splitter: '#b2ee91', lancer: '#83efff', siphon: '#79f1d5', mini: '#c4f7a2',
      sniper: '#ffd27b', flanker: '#ec9dff', ricochet: '#ff9b61', relay: '#a48cff',
      cindermaw: '#ff6849', embercoil: '#ffad56', magmaMortar: '#ff945b', fissureSower: '#ff7d51', thornback: '#b8e978', sporeWeaver: '#91e8a2', aegisWarden: '#8ceaff', phaseWraith: '#b4c8ff', shardcaster: '#b5f1ff',
      riftConductor: '#c5a5ff', nullAnchor: '#a48cff', ashwing: '#ff9a57', basaltBulwark: '#d0a17a',
      cryoSapper: '#9ceaff', auroraLancer: '#a9edff', rootweaver: '#91dc83', bloomBroodmother: '#9be89a', sporeling: '#b5f3a5',
      riftReaver: '#b99aff', prismSentry: '#edb3ff', echoStalker: '#a8d6ff',
      foldMarauder: '#90bfff', voidHarrier: '#ad9bff',
      slagBurrower: '#ff7549', emberBomber: '#ff9b54', obsidianReaver: '#b85b42',
      ventCaller: '#ffbd72', ashMason: '#d97a4f',
      frostHowler: '#9eeaff', crystalMason: '#7dd3f5', mirrorStag: '#d3f7ff',
      snowSeer: '#b2e7ff', avalancheManta: '#73c8f1',
      vinePouncer: '#a3e47e', pollenHexer: '#d2e978', seedMortar: '#a2d36e',
      mycelialOracle: '#8fdb99', thornTitan: '#5ea45e',
      riftArchivist: '#d1b0ff', pyroclastCourier: '#ff7d43', hailScribe: '#a2efff', mycelialBloom: '#c7e88a',
    })[type] || '#a9c2ff';
  }

  function createEnemyRenderStyle(type, elite = false, hero = false) {
    const color = hero ? '#d7a1ff' : (elite ? '#ffb06b' : enemyColor(type));
    return { color, glowColor: hexToRgba(color, 0.24) };
  }

  function drawBackground(dt) {
    if (backgroundLayer) ctx.drawImage(backgroundLayer, 0, 0, W, H);
    else { ctx.fillStyle = '#070b1b'; ctx.fillRect(0, 0, W, H); }

    const elapsed = Math.max(0, Math.min(0.1, dt || 0));
    const baseAlpha = ctx.globalAlpha;
    for (const star of stars) {
      star.y += (7 + star.z * 16) * elapsed * 0.6;
      star.x += star.drift * elapsed * 0.4;
      if (star.y > H + 3) { star.y = -3; star.x = Math.random() * W; }
      if (star.x < -3) star.x = W + 3;
      if (star.x > W + 3) star.x = -3;
      const twinkle = 0.52 + Math.sin(worldClock * (1.1 + star.z) + star.tw) * 0.32;
      ctx.fillStyle = star.fillColor;
      ctx.globalAlpha = baseAlpha * twinkle * (0.35 + star.z * 0.5);
      ctx.beginPath(); ctx.arc(star.x, star.y, star.r * (0.75 + twinkle * 0.35), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = baseAlpha;

    ctx.save();
    ctx.translate(W * 0.5, H * 0.48);
    ctx.rotate(worldClock * 0.015);
    ctx.strokeStyle = 'rgba(117,156,235,.09)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, Math.min(W, H) * 0.36, Math.min(W, H) * 0.2, -0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([9, 18]); ctx.strokeStyle = 'rgba(118,245,255,.07)';
    ctx.beginPath(); ctx.ellipse(0, 0, Math.min(W, H) * 0.31, Math.min(W, H) * 0.17, 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]); ctx.restore();
  }

  function getGlowSprite(color, alpha) {
    const startColor = color.includes('ALPHA') ? color.replace('ALPHA', String(alpha)) : color;
    const endColor = color.includes('ALPHA') ? color.replace('ALPHA', '0') : color.replace(/,\s*[-+]?\d*\.?\d+\s*\)$/, ',0)');
    const key = `${startColor}|${endColor}`;
    const cached = glowSpriteCache.get(key);
    if (cached) {
      glowSpriteCache.delete(key);
      glowSpriteCache.set(key, cached);
      return cached;
    }
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = GLOW_SPRITE_SIZE;
    const spriteContext = sprite.getContext('2d');
    const center = GLOW_SPRITE_SIZE * 0.5;
    const gradient = spriteContext.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, startColor);
    gradient.addColorStop(1, endColor);
    spriteContext.fillStyle = gradient;
    spriteContext.fillRect(0, 0, GLOW_SPRITE_SIZE, GLOW_SPRITE_SIZE);
    if (glowSpriteCache.size >= GLOW_CACHE_LIMIT) {
      const oldestKey = glowSpriteCache.keys().next().value;
      glowSpriteCache.delete(oldestKey);
    }
    glowSpriteCache.set(key, sprite);
    return sprite;
  }

  function glowCircle(x, y, radius, color, alpha = 0.24) {
    if (!(radius > 0)) return;
    const sprite = getGlowSprite(color, alpha);
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  }

  function drawPlayer() {
    const player = game.player;
    if (!player) return;
    const flicker = player.invuln > 0 && Math.floor(worldClock * 26) % 2 === 0;
    if (flicker) return;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    const enginePulse = 0.82 + Math.sin(worldClock * 24) * 0.18;
    const dashBoost = player.dashTimer > 0 ? 1.7 : 1;
    glowCircle(-9, 0, 48, 'rgba(89,235,255,ALPHA)', 0.18);

    // Twin ion exhausts and a layered rear engine block.
    const flameLength = (10 + enginePulse * 8) * dashBoost;
    for (const side of [-1, 1]) {
      ctx.fillStyle = 'rgba(89,231,255,.22)';
      ctx.beginPath(); ctx.moveTo(-15, side * 6); ctx.lineTo(-27 - flameLength, side * 10); ctx.lineTo(-17, side * 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(126,246,255,.92)';
      ctx.beginPath(); ctx.moveTo(-14, side * 7); ctx.lineTo(-22 - flameLength, side * 9); ctx.lineTo(-15, side * 11); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#1a3263';
    ctx.strokeStyle = 'rgba(164,229,255,.78)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(-8, -12); ctx.lineTo(3, -9); ctx.lineTo(3, 9); ctx.lineTo(-8, 12); ctx.lineTo(-19, 8); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Broad angular wings, with luminous leading edges.
    const wingGradient = ctx.createLinearGradient(-12, -22, 13, 22);
    wingGradient.addColorStop(0, '#607bdb'); wingGradient.addColorStop(0.52, '#314b91'); wingGradient.addColorStop(1, '#172b5a');
    ctx.fillStyle = wingGradient;
    ctx.strokeStyle = 'rgba(169,229,255,.9)'; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(-12, -7); ctx.lineTo(-8, -24); ctx.lineTo(5, -20); ctx.lineTo(14, -10); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 7); ctx.lineTo(-8, 24); ctx.lineTo(5, 20); ctx.lineTo(14, 10); ctx.lineTo(10, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(112,232,255,.8)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-7, -17); ctx.lineTo(9, -8); ctx.moveTo(-7, 17); ctx.lineTo(9, 8); ctx.stroke();

    // Central armored fuselage and bright nose plate.
    const hullGradient = ctx.createLinearGradient(18, -12, -10, 12);
    hullGradient.addColorStop(0, '#efffff'); hullGradient.addColorStop(0.28, '#8adfff'); hullGradient.addColorStop(0.62, '#4d83d8'); hullGradient.addColorStop(1, '#203a77');
    ctx.fillStyle = hullGradient;
    ctx.strokeStyle = '#e0ffff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(11, -8); ctx.lineTo(-9, -10); ctx.lineTo(-16, -5); ctx.lineTo(-18, 0); ctx.lineTo(-16, 5); ctx.lineTo(-9, 10); ctx.lineTo(11, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#193b72';
    ctx.beginPath(); ctx.moveTo(11, -5); ctx.lineTo(18, 0); ctx.lineTo(11, 5); ctx.lineTo(1, 3); ctx.lineTo(1, -3); ctx.closePath(); ctx.fill();

    // Cockpit glass and twin sensor points.
    const glass = ctx.createLinearGradient(8, -4, -5, 4);
    glass.addColorStop(0, '#efffff'); glass.addColorStop(0.35, '#70eaff'); glass.addColorStop(1, '#2855a5');
    ctx.fillStyle = glass; ctx.strokeStyle = 'rgba(229,255,255,.9)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(2, -4.2); ctx.lineTo(-6, -3); ctx.lineTo(-8, 0); ctx.lineTo(-6, 3); ctx.lineTo(2, 4.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#efffff'; ctx.beginPath(); ctx.arc(12, -5.5, 1.4, 0, Math.PI * 2); ctx.arc(12, 5.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    if (player.chillTimer > 0) {
      glowCircle(player.x, player.y, 36, 'rgba(105,211,255,ALPHA)', 0.22);
      ctx.save();
      ctx.strokeStyle = 'rgba(185,241,255,.82)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.arc(player.x, player.y, 29, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      const chillStacks = Math.min(4, player.chillStacks || 0);
      for (let i = 0; i < chillStacks; i++) {
        const angle = -Math.PI / 2 + i / 4 * Math.PI * 2;
        ctx.fillStyle = '#d8fbff'; ctx.beginPath();
        ctx.arc(player.x + Math.cos(angle) * 35, player.y + Math.sin(angle) * 35, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (player.rootTimer > 0) {
      const pulse = 0.72 + Math.sin(worldClock * 18) * 0.1;
      glowCircle(player.x, player.y, 34, 'rgba(146,220,112,ALPHA)', 0.17);
      ctx.save(); ctx.strokeStyle = `rgba(174,235,133,${pulse})`; ctx.lineWidth = 1.6;
      for (let vine = 0; vine < 3; vine++) {
        const start = vine * Math.PI * 2 / 3 + worldClock * 0.7;
        ctx.beginPath(); ctx.arc(player.x, player.y, 25 + vine * 3, start, start + Math.PI * 0.78); ctx.stroke();
      }
      ctx.restore();
    }
    if (player.burnTimer > 0) glowCircle(player.x, player.y, 31, 'rgba(255,120,67,ALPHA)', 0.15);
    if (player.invuln > 0 || player.shield > 0) {
      ctx.save(); ctx.translate(player.x, player.y);
      ctx.strokeStyle = player.invuln > 0 ? 'rgba(164,255,255,.8)' : 'rgba(109,171,255,.27)';
      ctx.lineWidth = player.invuln > 0 ? 2.1 : 1.1;
      ctx.setLineDash([8, 8]); ctx.lineDashOffset = -worldClock * 12;
      ctx.beginPath(); ctx.arc(0, 0, 25 + Math.sin(worldClock * 4) * 1.5, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }

    if(player.guardOrbs>0){
      for(let i=0;i<player.guardOrbs;i++){
        const a=worldClock*1.75+i*Math.PI,x=player.x+Math.cos(a)*42,y=player.y+Math.sin(a)*42,ready=player.guardTimers[i]<=0;
        glowCircle(x,y,ready?19:14,ready?'rgba(122,255,226,ALPHA)':'rgba(102,149,175,ALPHA)',ready?.3:.12);
        ctx.save();ctx.translate(x,y);ctx.rotate(-a*1.6);ctx.strokeStyle=ready?'#c4fff0':'#7596ad';ctx.lineWidth=2;ctx.fillStyle=ready?'rgba(93,255,219,.34)':'rgba(100,139,165,.22)';
        polygon(ctx,0,0,8,6,Math.PI/6);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,12,-Math.PI/2,-Math.PI/2+Math.PI*2*(ready?1:1-player.guardTimers[i]/1.05));ctx.stroke();ctx.fillStyle='#effffb';ctx.beginPath();ctx.arc(0,0,2.5,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    }
    if (player.drones > 0) {
      for (let i = 0; i < player.drones; i++) {
        const angle = worldClock * 1.6 + i / player.drones * Math.PI * 2;
        const x = player.x + Math.cos(angle) * 39;
        const y = player.y + Math.sin(angle) * 39;
        glowCircle(x, y, 15, 'rgba(179,145,255,ALPHA)', 0.24);
        ctx.fillStyle = '#d7c8ff'; ctx.strokeStyle = '#9f88ff'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.stroke();
      }
    }
  }

  function drawPlanetaryEnemyBody(enemy, color) {
    const r = enemy.radius;
    ctx.lineWidth = 1.7;
    switch (enemy.type) {
      case 'riftReaver':
        ctx.fillStyle = '#44316d'; ctx.strokeStyle = '#e4d5ff';
        ctx.beginPath(); ctx.moveTo(r * 1.35, 0); ctx.quadraticCurveTo(r * 0.4, -r * 1.35, -r * 0.95, -r * 0.55);
        ctx.quadraticCurveTo(-r * 0.5, 0, -r * 0.95, r * 0.55); ctx.quadraticCurveTo(r * 0.4, r * 1.35, r * 1.35, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#c7a9ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-r * 0.25, 0, r * 0.64, -1.15, 1.15); ctx.stroke(); break;
      case 'prismSentry':
        ctx.fillStyle = '#59406e'; ctx.strokeStyle = '#f6d7ff'; polygon(ctx, 0, 0, r * 1.18, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color; polygon(ctx, r * 0.2, 0, r * 0.66, 3, Math.PI / 2); ctx.fill();
        ctx.strokeStyle = '#fff1ff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(r * 1.15, 0); ctx.stroke(); break;
      case 'echoStalker':
        ctx.globalAlpha *= 0.9;
        for (let ghost = 2; ghost >= 0; ghost--) { ctx.strokeStyle = ghost === 0 ? '#e2f7ff' : '#91cfff'; ctx.globalAlpha *= ghost === 0 ? 1 : 0.45; ctx.beginPath(); ctx.arc(-ghost * r * 0.38, 0, r * (1 - ghost * 0.12), -1.15, 1.15); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.fillStyle = color; polygon(ctx, r * 0.28, 0, r * 0.82, 3, 0); ctx.fill(); break;
      case 'foldMarauder':
        ctx.fillStyle = '#2d4c78'; ctx.strokeStyle = '#d2eaff'; polygon(ctx, 0, 0, r * 0.82, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
        for (const side of [-1, 1]) { ctx.strokeStyle = side < 0 ? '#8acbff' : '#d2a8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(side * r * 0.88, 0, r * 0.42, r * 0.84, 0, 0, Math.PI * 2); ctx.stroke(); } break;
      case 'voidHarrier':
        ctx.strokeStyle = '#e5d8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0.42, Math.PI * 2 - 0.42); ctx.stroke();
        ctx.fillStyle = '#5a477d'; ctx.strokeStyle = color; polygon(ctx, 0, 0, r * 0.55, 5, Math.PI / 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill(); break;
      case 'slagBurrower':
        ctx.fillStyle = '#793c2f'; ctx.strokeStyle = '#ffc08b';
        ctx.beginPath(); ctx.moveTo(r * 1.25, 0); ctx.lineTo(r * 0.4, -r * 0.88); ctx.lineTo(-r * 0.85, -r * 0.65);
        ctx.lineTo(-r * 1.25, 0); ctx.lineTo(-r * 0.85, r * 0.65); ctx.lineTo(r * 0.4, r * 0.88); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let plate = -1; plate <= 1; plate++) { ctx.strokeStyle = '#ff9b63'; ctx.beginPath(); ctx.moveTo(plate * r * 0.35, -r * 0.52); ctx.lineTo(plate * r * 0.35, r * 0.52); ctx.stroke(); } break;
      case 'emberBomber':
        ctx.fillStyle = '#773e2c'; ctx.strokeStyle = '#ffd1a0'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (const side of [-1, 1]) { ctx.fillStyle = '#ff9b54'; ctx.beginPath(); ctx.arc(side * r * 0.75, 0, r * 0.34, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#fff0c5'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); break;
      case 'obsidianReaver':
        ctx.fillStyle = '#582d32'; ctx.strokeStyle = '#ffc7a5'; polygon(ctx, -r * 0.15, 0, r * 0.84, 5, Math.PI / 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c16a4c'; ctx.strokeStyle = '#ffe1c5'; ctx.beginPath(); ctx.moveTo(r * 0.12, -r * 0.72); ctx.lineTo(r * 1.65, -r * 0.2); ctx.lineTo(r * 1.48, r * 0.18); ctx.lineTo(r * 0.12, r * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'ventCaller':
        ctx.fillStyle = '#75412b'; ctx.strokeStyle = '#ffcf91'; polygon(ctx, 0, 0, r * 0.9, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
        for (let vent = -1; vent <= 1; vent++) { ctx.fillStyle = '#ff864a'; ctx.beginPath(); ctx.ellipse(vent * r * 0.58, 0, r * 0.22, r * 0.48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } break;
      case 'ashMason':
        ctx.fillStyle = '#71412e'; ctx.strokeStyle = '#ffd2a1'; ctx.fillRect(-r * 0.78, -r * 0.72, r * 1.56, r * 1.44); ctx.strokeRect(-r * 0.78, -r * 0.72, r * 1.56, r * 1.44);
        ctx.strokeStyle = '#ff9b5d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 1.15, 0); ctx.lineTo(r * 1.15, 0); ctx.stroke();
        ctx.fillStyle = '#fff0c7'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill(); break;
      case 'frostHowler':
        ctx.fillStyle = '#4e84a7'; ctx.strokeStyle = '#e3fbff';
        for (let spike = 0; spike < 8; spike++) { const a = spike * Math.PI / 4; const rr = spike % 2 ? r * 0.72 : r * 1.32; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!spike) ctx.beginPath(), ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f3ffff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); break;
      case 'crystalMason':
        ctx.fillStyle = '#477b9b'; ctx.strokeStyle = '#dffaff';
        for (let shard = 0; shard < 3; shard++) { ctx.save(); ctx.rotate(shard * Math.PI * 2 / 3); ctx.beginPath(); ctx.moveTo(r * 1.35, 0); ctx.lineTo(-r * 0.5, -r * 0.25); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(-r * 0.5, r * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } break;
      case 'mirrorStag':
        ctx.fillStyle = '#5b829a'; ctx.strokeStyle = '#e3fbff'; polygon(ctx, 0, 0, r * 0.88, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#d9f8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.25); ctx.lineTo(-r * 1.1, -r * 1.2); ctx.lineTo(-r * 0.85, -r * 0.28); ctx.moveTo(-r * 0.2, r * 0.25); ctx.lineTo(-r * 1.1, r * 1.2); ctx.lineTo(-r * 0.85, r * 0.28); ctx.stroke(); break;
      case 'snowSeer':
        ctx.fillStyle = '#476f8d'; ctx.strokeStyle = '#e3faff'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.68, r * 1.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#a6eaff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.36, r * 0.56, worldClock * 0.4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -r * 0.25, 4, 0, Math.PI * 2); ctx.fill(); break;
      case 'avalancheManta':
        ctx.fillStyle = '#356f9c'; ctx.strokeStyle = '#d6faff';
        ctx.beginPath(); ctx.moveTo(r * 1.25, 0); ctx.quadraticCurveTo(0, -r * 0.3, -r * 1.45, -r * 1.25); ctx.lineTo(-r * 0.7, 0); ctx.lineTo(-r * 1.45, r * 1.25); ctx.quadraticCurveTo(0, r * 0.3, r * 1.25, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#9cecff'; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.9, 0); ctx.stroke(); break;
      case 'vinePouncer':
        ctx.fillStyle = '#457d43'; ctx.strokeStyle = '#e3ffc4';
        ctx.beginPath(); ctx.moveTo(r * 1.28, 0); ctx.lineTo(-r * 0.65, -r * 0.7); ctx.lineTo(-r * 0.15, 0); ctx.lineTo(-r * 0.65, r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (const side of [-1, 1]) { ctx.strokeStyle = '#c0f69a'; ctx.beginPath(); ctx.moveTo(-r * 0.1, side * r * 0.32); ctx.quadraticCurveTo(-r * 1.1, side * r * 0.9, -r * 1.35, side * r * 0.32); ctx.stroke(); } break;
      case 'pollenHexer':
        ctx.fillStyle = '#6e8843'; ctx.strokeStyle = '#eaffac';
        for (let petal = 0; petal < 6; petal++) { const a = petal * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.32, r * 0.58, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#f3ffd3'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill(); break;
      case 'seedMortar':
        ctx.fillStyle = '#4f783e'; ctx.strokeStyle = '#e1ffb6'; polygon(ctx, 0, 0, r, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b8e97f'; ctx.fillRect(-r * 0.2, -r * 0.9, r * 0.4, r * 1.15);
        for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side * r * 0.78, 0, r * 0.27, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } break;
      case 'mycelialOracle':
        ctx.strokeStyle = '#d8ffc7'; ctx.fillStyle = '#3d7955';
        ctx.beginPath(); ctx.moveTo(-r * 0.18, r * 0.92); ctx.lineTo(-r * 0.12, -r * 0.05); ctx.lineTo(r * 0.12, -r * 0.05); ctx.lineTo(r * 0.18, r * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8bcf8a'; ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 1.18, r * 0.58, 0, Math.PI, Math.PI * 2); ctx.lineTo(r * 1.18, -r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f3ffd4'; ctx.beginPath(); ctx.arc(0, -r * 0.12, 3.4, 0, Math.PI * 2); ctx.fill(); break;
      case 'thornTitan':
        ctx.fillStyle = '#294f38'; ctx.strokeStyle = '#d7ffa8';
        polygon(ctx, 0, 0, r * 0.82, 8, Math.PI / 8); ctx.fill(); ctx.stroke();
        for (let root = 0; root < 4; root++) {
          ctx.save(); ctx.rotate(root * Math.PI / 2);
          ctx.fillStyle = root % 2 ? '#487b43' : '#3b7040'; ctx.strokeStyle = '#d1f5a7';
          ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.2); ctx.lineTo(r * 1.22, -r * 0.12);
          ctx.lineTo(r * 1.58, 0); ctx.lineTo(r * 1.22, r * 0.12); ctx.lineTo(r * 0.3, r * 0.2);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#b7ee8c'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(r * 0.42, 0); ctx.lineTo(r * 1.34, 0); ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#dfffaa'; ctx.shadowColor = '#9cec78'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = '#efffd0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2); ctx.stroke();
        break;

      case 'riftArchivist':
        ctx.fillStyle = '#41345f'; ctx.strokeStyle = '#dfcfff';
        polygon(ctx, 0, 0, r * 0.88, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#c4a7ff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.34, r * 0.52, worldClock * 0.32, 0, Math.PI * 2); ctx.stroke();
        for (let node = 0; node < 4; node++) {
          const a = node * Math.PI / 2 + worldClock * 0.32;
          ctx.fillStyle = '#eadfff'; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.48, r * 0.16, 0, Math.PI * 2); ctx.fill();
        }
        break;
      case 'pyroclastCourier':
        ctx.fillStyle = '#7a3827'; ctx.strokeStyle = '#ffd1a0';
        ctx.beginPath(); ctx.moveTo(r * 1.55, 0); ctx.lineTo(-r * 0.58, -r * 0.7); ctx.lineTo(-r * 0.2, 0); ctx.lineTo(-r * 0.58, r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ff9b53'; ctx.lineWidth = 3;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(-r * 0.3, side * r * 0.22); ctx.lineTo(-r * 1.25, side * r * 0.82); ctx.stroke();
        }
        ctx.fillStyle = '#fff0bc'; ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
        break;
      case 'hailScribe':
        ctx.fillStyle = '#4d809c'; ctx.strokeStyle = '#e6fbff';
        ctx.beginPath(); ctx.moveTo(0, -r * 1.48); ctx.lineTo(r * 0.68, -r * 0.42); ctx.lineTo(r * 0.48, r * 0.9); ctx.lineTo(0, r * 1.35); ctx.lineTo(-r * 0.48, r * 0.9); ctx.lineTo(-r * 0.68, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#9feaff'; ctx.lineWidth = 2;
        for (let band = -1; band <= 1; band++) {
          ctx.beginPath(); ctx.moveTo(-r * 0.42, band * r * 0.42); ctx.lineTo(r * 0.42, band * r * 0.42); ctx.stroke();
        }
        break;
      case 'mycelialBloom':
        ctx.fillStyle = '#536f3d'; ctx.strokeStyle = '#e3f5b0';
        for (let cap = 0; cap < 5; cap++) {
          const a = cap * Math.PI * 2 / 5;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44, r * 0.36, r * 0.72, a, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#d4ee93'; ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5d0'; ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.14, 0, Math.PI * 2); ctx.fill();
        break;
    }
  }

  function drawPlanetaryEnemyLineTelegraph(color, x1, y1, x2, y2, alpha = null) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha ?? (0.45 + Math.sin(worldClock * 22) * 0.22);
    ctx.lineWidth = 2;
    ctx.setLineDash(PLANETARY_ENEMY_TELEGRAPH_DASH);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawPlanetaryEnemyCircleTelegraph(color, x, y, radius, alpha = null) {
    const opacity = alpha ?? (0.45 + Math.sin(worldClock * 22) * 0.22);
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.globalAlpha = opacity; ctx.lineWidth = 2;
    ctx.setLineDash(PLANETARY_ENEMY_TELEGRAPH_DASH);
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.globalAlpha = opacity * 0.08; ctx.fill();
    ctx.globalAlpha = opacity; ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawPlanetaryEnemyTelegraph(enemy) {
    if (!PLANETARY_ENEMY_RENDER_TYPES.has(enemy.type)) return;
    const color = enemy.renderColor || '#c8eeff';
    const tell = enemy.planetaryTell > 0;
    const pulse = 0.45 + Math.sin(worldClock * 22) * 0.22;
    ctx.save();
    if (tell) {
      const tx = enemy.planetaryTargetX, ty = enemy.planetaryTargetY;
      if (enemy.type === 'riftReaver' || enemy.type === 'slagBurrower' || enemy.type === 'vinePouncer') {
        drawPlanetaryEnemyCircleTelegraph(color, tx, ty, enemy.type === 'riftReaver' ? 46 : 38);
        ctx.fillStyle = color; ctx.globalAlpha = 0.95; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText(enemy.type === 'riftReaver' ? 'EXIT GATE // REPOSITION' : (enemy.type === 'slagBurrower' ? 'ERUPTION POINT' : 'LEAP LANDING'), tx, ty - 52);
      } else if (enemy.type === 'prismSentry' || enemy.type === 'echoStalker') {
        const length = enemy.type === 'prismSentry' ? 420 : 320;
        drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + Math.cos(enemy.planetaryAngle) * length, enemy.y + Math.sin(enemy.planetaryAngle) * length);
        if (enemy.type === 'prismSentry') { drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + Math.cos(enemy.planetaryAngle - 0.34) * length, enemy.y + Math.sin(enemy.planetaryAngle - 0.34) * length, 0.45); drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + Math.cos(enemy.planetaryAngle + 0.34) * length, enemy.y + Math.sin(enemy.planetaryAngle + 0.34) * length, 0.45); }
      } else if (enemy.type === 'foldMarauder') {
        drawPlanetaryEnemyCircleTelegraph(color, tx, ty, 36); drawPlanetaryEnemyCircleTelegraph(color, enemy.x, enemy.y, 30, 0.55);
        drawPlanetaryEnemyLineTelegraph(color, tx, ty, enemy.x, enemy.y, 0.55);
      } else if (enemy.type === 'obsidianReaver') {
        ctx.translate(enemy.x, enemy.y); ctx.rotate(enemy.planetaryAngle);
        ctx.fillStyle = color; ctx.globalAlpha = 0.13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 158, -0.88, 0.88); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = pulse; ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 158, -0.88, 0.88); ctx.stroke();
      } else if (enemy.type === 'ventCaller' || enemy.type === 'emberBomber' || enemy.type === 'seedMortar') {
        const count = enemy.type === 'ventCaller' || enemy.type === 'seedMortar' ? 3 : 2;
        for (let i = 0; i < count; i++) drawPlanetaryEnemyCircleTelegraph(color, tx + Math.cos(enemy.planetaryAngle + i * Math.PI * 2 / count) * (enemy.type === 'emberBomber' ? 84 : 98), ty + Math.sin(enemy.planetaryAngle + i * Math.PI * 2 / count) * (enemy.type === 'emberBomber' ? 84 : 98), 34, pulse - i * 0.08);
      } else if (enemy.type === 'ashMason') {
        const angle = enemy.planetaryAngle + Math.PI / 2, length = Math.hypot(W, H) * 0.52;
        drawPlanetaryEnemyLineTelegraph(color, tx - Math.cos(angle) * length, ty - Math.sin(angle) * length, tx + Math.cos(angle) * length, ty + Math.sin(angle) * length);
      } else if (enemy.type === 'frostHowler') {
        drawPlanetaryEnemyCircleTelegraph(color, enemy.x, enemy.y, 86 + (1 - enemy.planetaryTell / Math.max(0.01, PLANETARY_ENEMY_RUNTIME_PROFILES[enemy.type].warning)) * 50);
      } else if (enemy.type === 'crystalMason') {
        const radius = 82; const p = [];
        for (let i = 0; i < 3; i++) p.push({ x: tx + Math.cos(enemy.planetaryAngle + i * Math.PI * 2 / 3) * radius, y: ty + Math.sin(enemy.planetaryAngle + i * Math.PI * 2 / 3) * radius });
        drawPlanetaryEnemyLineTelegraph(color, p[0].x,p[0].y,p[1].x,p[1].y); drawPlanetaryEnemyLineTelegraph(color, p[1].x,p[1].y,p[2].x,p[2].y); drawPlanetaryEnemyLineTelegraph(color, p[2].x,p[2].y,p[0].x,p[0].y);
      } else if (enemy.type === 'mirrorStag' || enemy.type === 'avalancheManta') {
        drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + Math.cos(enemy.planetaryAngle) * 360, enemy.y + Math.sin(enemy.planetaryAngle) * 360);
        if (enemy.type === 'mirrorStag') drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + Math.cos(enemy.planetaryAngle + 0.48) * 280, enemy.y + Math.sin(enemy.planetaryAngle + 0.48) * 280, 0.48);
      } else if (enemy.type === 'snowSeer' || enemy.type === 'pollenHexer') {
        drawPlanetaryEnemyCircleTelegraph(color, tx, ty, enemy.type === 'snowSeer' ? 84 : 92);
      } else if (enemy.type === 'mycelialOracle') {
        drawPlanetaryEnemyCircleTelegraph(color, enemy.x, enemy.y, 285, 0.35 + pulse * 0.5);
        ctx.fillStyle = color; ctx.globalAlpha = 0.96; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText('MYCELIAL PULSE // BREAK SUPPORT LINK', enemy.x, enemy.y - 300);
      } else if (enemy.type === 'thornTitan') {
        const reach = Math.hypot(W, H) * 0.42;
        for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) drawPlanetaryEnemyLineTelegraph(color, tx, ty, tx + Math.cos(angle) * reach, ty + Math.sin(angle) * reach);
      } else if (enemy.type === 'riftArchivist') {
        const path = enemy.planetaryPath || [];
        for (let i = 1; i < path.length; i++) drawPlanetaryEnemyLineTelegraph(color, path[i - 1].x, path[i - 1].y, path[i].x, path[i].y, 0.7);
        ctx.fillStyle = color; ctx.globalAlpha = 0.96; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText('ARCHIVED ROUTE // BREAK THE TRACE', enemy.x, enemy.y - 28);
      } else if (enemy.type === 'pyroclastCourier') {
        drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.planetaryTargetX, enemy.planetaryTargetY);
        drawPlanetaryEnemyLineTelegraph(color, enemy.planetaryTargetX, enemy.planetaryTargetY, enemy.planetaryTarget2X, enemy.planetaryTarget2Y, 0.62);
        drawPlanetaryEnemyCircleTelegraph(color, enemy.planetaryTargetX, enemy.planetaryTargetY, 24, 0.75);
        drawPlanetaryEnemyCircleTelegraph(color, enemy.planetaryTarget2X, enemy.planetaryTarget2Y, 24, 0.52);
      } else if (enemy.type === 'hailScribe') {
        const centerX = clamp(tx, 160, W - 160);
        for (const offset of [-126, -42, 42, 126]) drawPlanetaryEnemyLineTelegraph(color, centerX + offset, 0, centerX + offset, H, 0.65);
      } else if (enemy.type === 'mycelialBloom') {
        for (const radius of [38, 90, 144, 182]) drawPlanetaryEnemyCircleTelegraph(color, tx, ty, radius, 0.62 - radius * 0.0015);
      }
    } else if (enemy.type === 'avalancheManta' && enemy.planetaryState === 'glide') {
      drawPlanetaryEnemyLineTelegraph(color, enemy.x, enemy.y, enemy.x + enemy.planetaryVX * 0.65, enemy.y + enemy.planetaryVY * 0.65);
    } else if (enemy.type === 'mycelialOracle') {
      ctx.strokeStyle = color; ctx.globalAlpha = 0.22 + Math.sin(worldClock * 4) * 0.08; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, 285, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnemy(enemy) {
    if (enemy.x + enemy.radius >= 0 && enemy.x - enemy.radius <= W &&
        enemy.y + enemy.radius >= 0 && enemy.y - enemy.radius <= H) {
      markHostileDiscovered(enemy.type);
    }
    if (enemy.planetaryBurrowed) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,143,82,.82)'; ctx.fillStyle = 'rgba(255,108,62,.08)';
      ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(enemy.planetaryTargetX, enemy.planetaryTargetY, 34 + Math.sin(worldClock * 18) * 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd0a6'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('SUBSURFACE MOVEMENT', enemy.planetaryTargetX, enemy.planetaryTargetY - 46); ctx.restore();
      return;
    }
    const color = enemy.renderColor;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.spin);
    glowCircle(0, 0, enemy.radius * (enemy.elite ? 2.5 : 2), enemy.glowColor, 0.18);
    if (PLANETARY_ENEMY_RENDER_TYPES.has(enemy.type)) {
      drawPlanetaryEnemyBody(enemy, color);
    } else if (enemy.type === 'riftConductor') {
      ctx.fillStyle = '#49356f'; ctx.strokeStyle = '#e5d3ff'; ctx.lineWidth = 1.8; polygon(ctx, 0, 0, enemy.radius * 1.12, 8, Math.PI / 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(214,190,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.74, 0, Math.PI * 2); ctx.stroke();
      for (let node = 0; node < 4; node++) { const a = node * Math.PI / 2 + worldClock * 0.65; ctx.fillStyle = '#f2eaff'; ctx.beginPath(); ctx.arc(Math.cos(a) * enemy.radius * 0.94, Math.sin(a) * enemy.radius * 0.94, 2.8, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#b68aff'; ctx.shadowBlur = 13; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'nullAnchor') {
      ctx.fillStyle = '#201a3f'; ctx.strokeStyle = '#d2c0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#a78aff'; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.ellipse(0, 0, enemy.radius * 1.42, enemy.radius * 0.56, worldClock * 0.44, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f3eaff'; ctx.shadowColor = '#a989ff'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'ashwing') {
      ctx.fillStyle = color; ctx.strokeStyle = '#ffe2b8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(enemy.radius * 1.55, 0); ctx.lineTo(-enemy.radius * 0.1, -enemy.radius * 0.38); ctx.lineTo(-enemy.radius * 1.45, -enemy.radius * 1.1); ctx.lineTo(-enemy.radius * 0.74, 0); ctx.lineTo(-enemy.radius * 1.45, enemy.radius * 1.1); ctx.lineTo(-enemy.radius * 0.1, enemy.radius * 0.38); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff0c5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-enemy.radius * 0.2, -enemy.radius * 0.35); ctx.lineTo(enemy.radius * 0.88, 0); ctx.lineTo(-enemy.radius * 0.2, enemy.radius * 0.35); ctx.stroke();
      ctx.fillStyle = '#fff5cf'; ctx.shadowColor = '#ff7041'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(enemy.radius * 0.28, 0, 3.7, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'basaltBulwark') {
      ctx.fillStyle = '#69483b'; ctx.strokeStyle = '#ffe0bb'; ctx.lineWidth = 2; polygon(ctx, 0, 0, enemy.radius * 1.12, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b9815e'; ctx.strokeStyle = '#fff0d2'; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(enemy.radius * 1.02, -enemy.radius * 0.92); ctx.lineTo(enemy.radius * 1.56, -enemy.radius * 0.62); ctx.lineTo(enemy.radius * 1.56, enemy.radius * 0.62); ctx.lineTo(enemy.radius * 1.02, enemy.radius * 0.92); ctx.lineTo(enemy.radius * 0.48, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffcf9e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-enemy.radius * 0.56, -enemy.radius * 0.45); ctx.lineTo(enemy.radius * 0.38, 0); ctx.lineTo(-enemy.radius * 0.56, enemy.radius * 0.45); ctx.stroke();
    } else if (enemy.type === 'cryoSapper') {
      ctx.fillStyle = '#4c7d9e'; ctx.strokeStyle = '#e4fbff'; ctx.lineWidth = 1.7; polygon(ctx, 0, 0, enemy.radius, 5, Math.PI / 2); ctx.fill(); ctx.stroke();
      for (let crystal = 0; crystal < 4; crystal++) { const a = crystal * Math.PI / 2 + worldClock * 0.28; ctx.save(); ctx.rotate(a); ctx.fillStyle = '#b6efff'; ctx.beginPath(); ctx.moveTo(enemy.radius * 0.34, 0); ctx.lineTo(enemy.radius * 1.3, -3.2); ctx.lineTo(enemy.radius * 1.3, 3.2); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#f1fdff'; ctx.shadowColor = '#83dfff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'auroraLancer') {
      ctx.fillStyle = '#5b82b7'; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(enemy.radius * 1.55, 0); ctx.lineTo(-enemy.radius * 0.38, -enemy.radius * 0.76); ctx.lineTo(-enemy.radius * 0.96, 0); ctx.lineTo(-enemy.radius * 0.38, enemy.radius * 0.76); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9feaff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-2, 0, enemy.radius * 0.78, enemy.radius * 0.38, worldClock * 0.45, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f6ffff'; ctx.shadowColor = '#9ceaff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(3, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'rootweaver') {
      ctx.fillStyle = '#316847'; ctx.strokeStyle = '#d0ffb6'; ctx.lineWidth = 1.8; polygon(ctx, 0, 0, enemy.radius * 0.86, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      for (let vine = 0; vine < 5; vine++) { const a = vine * Math.PI * 2 / 5 + worldClock * 0.2; ctx.strokeStyle = '#a8ee91'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * enemy.radius * 0.45, Math.sin(a) * enemy.radius * 0.45); ctx.quadraticCurveTo(Math.cos(a + 0.38) * enemy.radius * 1.1, Math.sin(a + 0.38) * enemy.radius * 1.1, Math.cos(a) * enemy.radius * 1.48, Math.sin(a) * enemy.radius * 1.48); ctx.stroke(); }
      ctx.fillStyle = '#e2ffbd'; ctx.shadowColor = '#8ee88a'; ctx.shadowBlur = 11; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'bloomBroodmother') {
      ctx.fillStyle = '#386d4e'; ctx.strokeStyle = '#d4ffb9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, enemy.radius * 1.18, enemy.radius * 0.84, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let sac = 0; sac < 4; sac++) { const a = sac * Math.PI / 2 + worldClock * 0.2; ctx.fillStyle = '#9ee99b'; ctx.strokeStyle = '#e2ffd4'; ctx.beginPath(); ctx.arc(Math.cos(a) * enemy.radius * 0.9, Math.sin(a) * enemy.radius * 0.72, enemy.radius * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#f0ffd6'; ctx.shadowColor = '#a5f49b'; ctx.shadowBlur = 13; ctx.beginPath(); ctx.arc(0, 0, 5.3, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'sporeling') {
      ctx.fillStyle = '#77b96d'; ctx.strokeStyle = '#e1ffd0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, enemy.radius * 1.18, enemy.radius * 0.82, Math.sin(worldClock * 4) * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#eaffd6'; ctx.beginPath(); ctx.arc(enemy.radius * 0.28, -enemy.radius * 0.1, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(-enemy.radius * 0.3, -enemy.radius * 0.6); ctx.lineTo(0, -enemy.radius * 1.2); ctx.lineTo(enemy.radius * 0.25, -enemy.radius * 0.55); ctx.fill();
      if ((enemy.verdantNetworkTimer || 0) > 0) {
        const pulse = 1 + Math.sin(worldClock * 14) * 0.08;
        ctx.strokeStyle = 'rgba(207,255,184,.92)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 1.72 * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (enemy.type === 'thornback') {
      ctx.fillStyle = '#427b3c'; ctx.strokeStyle = '#d4f5a5'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let spine = 0; spine < 12; spine++) {
        const angle = spine * Math.PI / 6;
        const radius = spine % 2 === 0 ? enemy.radius * 1.28 : enemy.radius * 0.78;
        const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
        if (spine === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9f59f'; ctx.shadowColor = '#a7e86e'; ctx.shadowBlur = 11;
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#e8ffbf'; ctx.lineWidth = 1.6;
      for (let spine = 0; spine < 6; spine++) {
        const angle = spine * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(Math.cos(angle) * enemy.radius * 0.6, Math.sin(angle) * enemy.radius * 0.6);
        ctx.lineTo(Math.cos(angle) * enemy.radius * 1.52, Math.sin(angle) * enemy.radius * 1.52); ctx.stroke();
      }
    } else if (enemy.type === 'sporeWeaver') {
      ctx.fillStyle = '#39785b'; ctx.strokeStyle = '#c8ffd0'; ctx.lineWidth = 1.5;
      for (let leaf = 0; leaf < 3; leaf++) {
        ctx.save(); ctx.rotate(leaf * Math.PI * 2 / 3);
        ctx.beginPath(); ctx.ellipse(enemy.radius * 0.36, -enemy.radius * 0.52, enemy.radius * 0.52, enemy.radius * 0.92, -0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(225,255,211,.86)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(enemy.radius * 0.05, 0); ctx.lineTo(enemy.radius * 0.78, -enemy.radius * 0.72); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = '#efffc1'; ctx.shadowColor = '#8ff0a5'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#a6ed9d';
      for (let sac = 0; sac < 3; sac++) { const angle = sac * Math.PI * 2 / 3; ctx.beginPath(); ctx.arc(Math.cos(angle) * enemy.radius * 0.78, Math.sin(angle) * enemy.radius * 0.78, 2.7, 0, Math.PI * 2); ctx.fill(); }
    } else if (enemy.type === 'relay') {
      ctx.fillStyle = '#51417f'; ctx.strokeStyle = '#e2d7ff'; ctx.lineWidth = 1.8;
      polygon(ctx, 0, 0, enemy.radius * 1.08, 8, Math.PI / 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(205,188,255,.88)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.66, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f3ecff'; ctx.shadowColor = '#a48cff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      for (let node = 0; node < 3; node++) {
        const angle = node * Math.PI * 2 / 3 + worldClock * 0.7;
        ctx.fillStyle = '#c7b8ff';
        ctx.beginPath(); ctx.arc(Math.cos(angle) * enemy.radius * 0.82, Math.sin(angle) * enemy.radius * 0.82, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (enemy.type === 'cindermaw') {
      ctx.fillStyle = color; ctx.strokeStyle = '#ffd1a2'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(enemy.radius * 1.22, 0);
      ctx.lineTo(enemy.radius * 0.55, -enemy.radius * 0.55);
      ctx.lineTo(enemy.radius * 0.38, -enemy.radius * 1.18);
      ctx.lineTo(-enemy.radius * 0.08, -enemy.radius * 0.66);
      ctx.lineTo(-enemy.radius * 0.72, -enemy.radius * 0.86);
      ctx.lineTo(-enemy.radius, 0);
      ctx.lineTo(-enemy.radius * 0.72, enemy.radius * 0.86);
      ctx.lineTo(-enemy.radius * 0.08, enemy.radius * 0.66);
      ctx.lineTo(enemy.radius * 0.38, enemy.radius * 1.18);
      ctx.lineTo(enemy.radius * 0.55, enemy.radius * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff0c4'; ctx.shadowColor = '#ff512e'; ctx.shadowBlur = 13;
      ctx.beginPath(); ctx.ellipse(enemy.radius * 0.18, 0, 5, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffb36f'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-enemy.radius * 0.25, -enemy.radius * 0.48); ctx.lineTo(-enemy.radius * 0.72, -enemy.radius * 1.12);
      ctx.moveTo(-enemy.radius * 0.25, enemy.radius * 0.48); ctx.lineTo(-enemy.radius * 0.72, enemy.radius * 1.12);
      ctx.stroke();
    } else if (enemy.type === 'embercoil') {
      ctx.strokeStyle = 'rgba(255,172,93,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-enemy.radius * 1.8, -enemy.radius * 0.42);
      ctx.quadraticCurveTo(-enemy.radius * 0.8, -enemy.radius * 1.1, 0, 0);
      ctx.quadraticCurveTo(enemy.radius * 0.6, enemy.radius * 0.85, enemy.radius * 1.25, 0);
      ctx.stroke();
      ctx.fillStyle = color; ctx.strokeStyle = '#fff0bd'; ctx.lineWidth = 1.6;
      polygon(ctx, enemy.radius * 0.25, 0, enemy.radius * 0.95, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff0c4'; ctx.shadowColor = '#ff743f'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(enemy.radius * 0.45, 0, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'magmaMortar') {
      ctx.fillStyle = '#8e3827'; ctx.strokeStyle = '#ffd0a0'; ctx.lineWidth = 2; polygon(ctx, 0, 0, enemy.radius * 1.04, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color; ctx.strokeStyle = '#ffe0b6'; ctx.lineWidth = 1.5; ctx.fillRect(-enemy.radius * 0.26, -enemy.radius * 0.2, enemy.radius * 1.38, enemy.radius * 0.4); ctx.beginPath(); ctx.arc(enemy.radius * 0.16, 0, enemy.radius * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff0c7'; ctx.shadowColor = '#ff6a36'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(-enemy.radius * 0.1, 0, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'fissureSower') {
      ctx.fillStyle = '#a84b35'; ctx.strokeStyle = '#ffd4a4'; ctx.lineWidth = 1.7; polygon(ctx, 0, 0, enemy.radius * 0.9, 7, Math.PI / 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-enemy.radius * 0.35, -enemy.radius * 0.35); ctx.lineTo(-enemy.radius * 1.25, -enemy.radius * 1.1); ctx.moveTo(-enemy.radius * 0.45, enemy.radius * 0.2); ctx.lineTo(-enemy.radius * 1.15, enemy.radius * 0.92); ctx.moveTo(enemy.radius * 0.1, -enemy.radius * 0.55); ctx.lineTo(enemy.radius * 0.62, -enemy.radius * 1.34); ctx.stroke();
      ctx.fillStyle = '#ffe0a8'; ctx.shadowColor = '#ff653d'; ctx.shadowBlur = 11; ctx.beginPath(); ctx.arc(enemy.radius * 0.22, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'aegisWarden') {
      ctx.fillStyle = color; ctx.strokeStyle = '#e4fcff'; ctx.lineWidth = 2;
      polygon(ctx, 0, 0, enemy.radius * 1.08, 8, Math.PI / 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(9,52,82,.82)'; ctx.lineWidth = 4;
      polygon(ctx, 0, 0, enemy.radius * 0.68, 6, 0); ctx.stroke();
      ctx.fillStyle = '#efffff'; ctx.shadowColor = '#73e7ff'; ctx.shadowBlur = 15;
      ctx.beginPath(); ctx.arc(0, 0, 6 + Math.sin(worldClock * 4) * 1.4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      for (let arm = 0; arm < 4; arm++) {
        const angle = arm * Math.PI / 2 + worldClock * 0.32;
        ctx.strokeStyle = 'rgba(174,246,255,.76)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * enemy.radius * 0.72, Math.sin(angle) * enemy.radius * 0.72);
        ctx.lineTo(Math.cos(angle) * enemy.radius * 1.42, Math.sin(angle) * enemy.radius * 1.42);
        ctx.stroke();
      }
    } else if (enemy.type === 'phaseWraith') {
      ctx.globalAlpha *= enemy.phaseInvuln > 0 ? 0.38 : 0.86;
      ctx.fillStyle = color; ctx.strokeStyle = '#e8f5ff'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(enemy.radius * 1.2, 0);
      ctx.lineTo(0, -enemy.radius * 0.95);
      ctx.lineTo(-enemy.radius * 0.88, 0);
      ctx.lineTo(0, enemy.radius * 0.95);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(182,219,255,.9)'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-enemy.radius * 0.35, -enemy.radius * 0.35); ctx.lineTo(-enemy.radius * 1.5, -enemy.radius * 1.15);
      ctx.moveTo(-enemy.radius * 0.35, enemy.radius * 0.35); ctx.lineTo(-enemy.radius * 1.5, enemy.radius * 1.15);
      ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#8ccfff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(enemy.radius * 0.22, 0, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'shardcaster') {
      ctx.fillStyle = color; ctx.strokeStyle = '#eaffff'; ctx.lineWidth = 1.7;
      for (let shard = 0; shard < 3; shard++) {
        ctx.save(); ctx.rotate(shard * Math.PI * 2 / 3);
        ctx.beginPath(); ctx.moveTo(enemy.radius * 1.28, 0);
        ctx.lineTo(enemy.radius * 0.08, -enemy.radius * 0.42);
        ctx.lineTo(-enemy.radius * 0.62, 0);
        ctx.lineTo(enemy.radius * 0.08, enemy.radius * 0.42);
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = '#f2ffff'; ctx.shadowColor = '#86eaff'; ctx.shadowBlur = 11;
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'sniper') {
      ctx.fillStyle=color;ctx.strokeStyle='#fff0c7';ctx.lineWidth=1.3;polygon(ctx,0,0,enemy.radius*1.25,4,Math.PI/4);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff1c4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-enemy.radius*0.6,0);ctx.lineTo(enemy.radius*1.6,0);ctx.stroke();ctx.fillStyle='#fff6db';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
    } else if (enemy.type === 'flanker') {
      ctx.fillStyle=color;ctx.strokeStyle='#ffe2ff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(enemy.radius*1.5,0);ctx.lineTo(-enemy.radius*0.7,-enemy.radius);ctx.lineTo(-enemy.radius*0.25,0);ctx.lineTo(-enemy.radius*0.7,enemy.radius);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#fff1ff';ctx.beginPath();ctx.arc(0,0,enemy.radius*0.45,0,Math.PI*2);ctx.stroke();
    } else if (enemy.type === 'ricochet') {
      ctx.fillStyle=color;ctx.strokeStyle='#ffe2c9';ctx.lineWidth=1.5;polygon(ctx,0,0,enemy.radius*1.2,5,Math.PI/5);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff2df';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-enemy.radius*0.7,-enemy.radius*0.4);ctx.lineTo(enemy.radius*0.7,enemy.radius*0.4);ctx.moveTo(-enemy.radius*0.7,enemy.radius*0.4);ctx.lineTo(enemy.radius*0.7,-enemy.radius*0.4);ctx.stroke();
    } else if (enemy.type === 'skitter' || enemy.type === 'mini') {
      ctx.fillStyle = color; ctx.strokeStyle = '#ffe0e8'; ctx.lineWidth = enemy.elite ? 2 : 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const r = enemy.radius * (i % 2 ? 0.72 : 1.08); const x = Math.cos(a) * r; const y = Math.sin(a) * r; if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2c1738'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.type === 'hunter') {
      ctx.fillStyle = color; ctx.strokeStyle = '#e1cfff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(enemy.radius, 0); ctx.lineTo(4, enemy.radius * 0.78); ctx.lineTo(-enemy.radius * 0.8, enemy.radius * 0.58); ctx.lineTo(-enemy.radius, 0); ctx.lineTo(-enemy.radius * 0.8, -enemy.radius * 0.58); ctx.lineTo(4, -enemy.radius * 0.78); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff2ff'; ctx.beginPath(); ctx.arc(3, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.type === 'artillery') {
      ctx.fillStyle = color; ctx.strokeStyle = '#fff0d9'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -enemy.radius); ctx.lineTo(enemy.radius, 0); ctx.lineTo(0, enemy.radius); ctx.lineTo(-enemy.radius, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2941'; ctx.fillRect(-3, -enemy.radius * 0.72, 6, enemy.radius * 1.44);
      ctx.fillStyle = '#fff0cc'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.type === 'sentinel') {
      ctx.fillStyle = color; ctx.strokeStyle = '#d8f6ff'; ctx.lineWidth = 1.4;
      polygon(ctx, 0, 0, enemy.radius, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(9,31,56,.72)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, enemy.radius * 0.55, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f1fdff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    } else if (enemy.type === 'lancer') {
      ctx.fillStyle = color; ctx.strokeStyle = '#e2ffff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(enemy.radius * 1.35, 0); ctx.lineTo(2, -enemy.radius * 0.82); ctx.lineTo(-enemy.radius * 0.9, -enemy.radius * 0.62); ctx.lineTo(-enemy.radius * 0.45, 0); ctx.lineTo(-enemy.radius * 0.9, enemy.radius * 0.62); ctx.lineTo(2, enemy.radius * 0.82); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(10,45,68,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(7, 0); ctx.lineTo(-4, 5); ctx.stroke();
    } else if (enemy.type === 'siphon') {
      ctx.fillStyle = '#245d61'; ctx.strokeStyle = '#b5ffe9'; ctx.lineWidth = 1.6;
      polygon(ctx, 0, 0, enemy.radius * 1.12, 7, Math.PI / 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(114,255,218,.82)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, enemy.radius * 0.76, enemy.radius * 0.34, Math.PI / 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d8fff4'; ctx.shadowColor = '#73ffd8'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(0, 0, 4.5 + Math.sin(worldClock * 5) * 1.1, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    } else if (enemy.type === 'splitter') {
      ctx.fillStyle = color; ctx.strokeStyle = '#eaffc8'; ctx.lineWidth = 1.4;
      polygon(ctx, 0, 0, enemy.radius, 5, Math.PI / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#263b31'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(35,65,47,.65)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 2.1) * enemy.radius * 0.75, Math.sin(i * 2.1) * enemy.radius * 0.75); ctx.stroke(); }
    }
    if (enemy.elite || enemy.hero) {
      const auraColor = enemy.hero ? 'rgba(215,161,255,.88)' : 'rgba(255,176,107,.92)';
      ctx.strokeStyle = auraColor;
      ctx.lineWidth = enemy.hero ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius + (enemy.hero ? 8 : 5) + Math.sin(worldClock * (enemy.hero ? 3.5 : 5)) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      if (enemy.hero && enemy.heroShieldMax > 0) {
        const shieldRatio = clamp(enemy.heroShield / enemy.heroShieldMax, 0, 1);
        ctx.strokeStyle = 'rgba(222,183,255,.9)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * shieldRatio);
        ctx.stroke();
      }
    }
    ctx.restore();
    drawPlanetaryEnemyTelegraph(enemy);
    if (enemy.elite && enemy.eliteTrait) {
      const trait = enemy.eliteTrait;
      const showTell = enemy.eliteTraitTell > 0 || enemy.eliteTraitActive > 0;
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.strokeStyle = trait.color;
      ctx.fillStyle = trait.color;
      ctx.lineWidth = 2;
      if (trait.mechanic === 'step') {
        for (let side = -1; side <= 1; side += 2) {
          ctx.beginPath();
          ctx.moveTo(side * 7, -enemy.radius - 5);
          ctx.lineTo(side * 2, -enemy.radius - 11);
          ctx.lineTo(side * 2, -enemy.radius - 2);
          ctx.stroke();
        }
        if (showTell) {
          const startX = enemy.eliteTraitVX * (enemy.radius * 0.45);
          const startY = enemy.eliteTraitVY * (enemy.radius * 0.45);
          const endX = enemy.eliteTraitVX * (enemy.radius + 25);
          const endY = enemy.eliteTraitVY * (enemy.radius + 25);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.lineTo(endX - enemy.eliteTraitVX * 7 - enemy.eliteTraitVY * 5, endY - enemy.eliteTraitVY * 7 + enemy.eliteTraitVX * 5);
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - enemy.eliteTraitVX * 7 + enemy.eliteTraitVY * 5, endY - enemy.eliteTraitVY * 7 - enemy.eliteTraitVX * 5);
          ctx.stroke();
        }
      } else if (trait.mechanic === 'guard') {
        ctx.beginPath();
        ctx.moveTo(-7, -enemy.radius - 10);
        ctx.lineTo(7, -enemy.radius - 10);
        ctx.lineTo(6, -enemy.radius - 4);
        ctx.lineTo(0, -enemy.radius);
        ctx.lineTo(-6, -enemy.radius - 4);
        ctx.closePath();
        ctx.stroke();
        if (showTell) {
          ctx.globalAlpha = enemy.eliteTraitActive > 0 ? 1 : 0.72;
          ctx.lineWidth = enemy.eliteTraitActive > 0 ? 3 : 2;
          ctx.beginPath();
          ctx.arc(0, 0, enemy.radius + 11, enemy.eliteTraitAngle - trait.arcHalfAngle, enemy.eliteTraitAngle + trait.arcHalfAngle);
          ctx.stroke();
          for (const edge of [-1, 1]) {
            const edgeAngle = enemy.eliteTraitAngle + trait.arcHalfAngle * edge;
            ctx.beginPath();
            ctx.moveTo(Math.cos(edgeAngle) * (enemy.radius + 6), Math.sin(edgeAngle) * (enemy.radius + 6));
            ctx.lineTo(Math.cos(edgeAngle) * (enemy.radius + 17), Math.sin(edgeAngle) * (enemy.radius + 17));
            ctx.stroke();
          }
        }
      } else {
        ctx.globalAlpha = showTell ? 0.95 : 0.78;
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius + 7 + Math.sin(worldClock * 18) * 2, 0, Math.PI * 2);
        ctx.stroke();
        if (showTell) {
          const targetX = (enemy.eliteTraitTargetX ?? enemy.x) - enemy.x;
          const targetY = (enemy.eliteTraitTargetY ?? enemy.y) - enemy.y;
          ctx.setLineDash([7, 6]);
          if (trait.mechanic === 'rift-echo') {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(targetX, targetY, 18 + Math.sin(worldClock * 22) * 2, 0, Math.PI * 2);
            ctx.stroke();
          } else if (trait.mechanic === 'cinder-wake') {
            const angle = enemy.eliteTraitAngle + Math.PI * 0.5;
            const half = trait.laneHalfLength;
            ctx.beginPath();
            ctx.moveTo(targetX - Math.cos(angle) * half, targetY - Math.sin(angle) * half);
            ctx.lineTo(targetX + Math.cos(angle) * half, targetY + Math.sin(angle) * half);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(targetX, targetY, 13, 0, Math.PI * 2);
            ctx.stroke();
          } else if (trait.mechanic === 'cryo-fan') {
            ctx.fillStyle = 'rgba(165,235,255,.12)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 238, enemy.eliteTraitAngle - trait.shotSpread, enemy.eliteTraitAngle + trait.shotSpread);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (trait.mechanic === 'spore-bloom') {
            ctx.fillStyle = 'rgba(183,240,161,.1)';
            ctx.beginPath();
            ctx.arc(targetX, targetY, trait.fieldMaxRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(targetX, targetY, trait.fieldRadius, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = trait.color;
          ctx.font = '800 8px ui-monospace,monospace';
          ctx.textAlign = 'center';
          ctx.fillText(trait.name + ' // EVADE', 0, -enemy.radius - 17);
        }
      }
      ctx.restore();
    }
    if (enemy.relayShielded && enemy.shieldMax > 0 && enemy.shieldHp > 0) {
      const shieldRatio = clamp(enemy.shieldHp / enemy.shieldMax, 0, 1);
      ctx.save(); ctx.strokeStyle = 'rgba(199,184,255,.94)'; ctx.lineWidth = 2.8;
      ctx.shadowColor = '#a48cff'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, enemy.radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * shieldRatio); ctx.stroke();
      ctx.restore();
    }
    if (enemy.type === 'aegisWarden' && enemy.shieldMax > 0 && enemy.shieldHp > 0) {
      const shieldRatio = clamp(enemy.shieldHp / enemy.shieldMax, 0, 1);
      ctx.save(); ctx.strokeStyle = 'rgba(148,236,255,.88)'; ctx.lineWidth = 3;
      ctx.shadowColor = '#82eaff'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, enemy.radius + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * shieldRatio); ctx.stroke();
      ctx.restore();
    }
    if (enemy.hp < enemy.maxHp || enemy.elite || enemy.hero) {
      const width = enemy.radius * 2.2;
      const rankLabel = enemy.hero ? 'HERO' : (enemy.elite ? 'ELITE' : '');
      if (rankLabel) {
        ctx.save();
        ctx.font = '800 8px ui-monospace,monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = enemy.hero ? '#e2c4ff' : '#ffd0a3';
        ctx.fillText(rankLabel, enemy.x, enemy.y - enemy.radius - 15);
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(6,10,25,.78)'; ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 10, width, 3);
      ctx.fillStyle = enemy.hero ? '#d4a4ff' : (enemy.elite ? '#ffb06b' : '#a2f7ff');
      ctx.fillRect(enemy.x - width / 2, enemy.y - enemy.radius - 10, width * clamp(enemy.hp / enemy.maxHp, 0, 1), 3);
    }
    if (enemy.type === 'aegisWarden' && enemy.frostPulseTell > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(151,236,255,' + (0.48 + Math.sin(worldClock * 32) * 0.28) + ')';
      ctx.lineWidth = 2; ctx.setLineDash([8, 7]); ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, 188, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#c9f8ff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('CRYO PULSE // MOVE OUT', enemy.x, enemy.y - 204); ctx.restore();
    }
    if (enemy.type === 'phaseWraith' && enemy.phaseShiftTell > 0) {
      glowCircle(enemy.x, enemy.y, enemy.radius * 3.1, 'rgba(128,203,255,ALPHA)', 0.32);
      ctx.save(); ctx.strokeStyle = 'rgba(190,229,255,.95)'; ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]); ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 12 + Math.sin(worldClock * 24) * 3, 0, Math.PI * 2);
      ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#d9f2ff';
      ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('PHASE SHIFT', enemy.x, enemy.y - enemy.radius - 23); ctx.restore();
    }
    if (enemy.type === 'phaseWraith' && enemy.phaseInvuln > 0) {
      glowCircle(enemy.x, enemy.y, enemy.radius * 2.8, 'rgba(122,196,255,ALPHA)', 0.24);
    }
    if (enemy.type === 'phaseWraith' && enemy.phaseShotTell > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(184,235,255,.88)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + Math.cos(enemy.phaseShotAngle) * 220, enemy.y + Math.sin(enemy.phaseShotAngle) * 220);
      ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#dcf7ff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('SEEKER LOCK', enemy.x, enemy.y - enemy.radius - 31); ctx.restore();
    }
    if (enemy.type === 'shardcaster' && enemy.shardcasterTell > 0) {
      ctx.save(); ctx.translate(enemy.x, enemy.y); ctx.rotate(enemy.shardcasterAngle);
      ctx.fillStyle = 'rgba(119,222,255,.09)'; ctx.strokeStyle = 'rgba(183,242,255,.9)'; ctx.lineWidth = 1.7; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(245, -57); ctx.lineTo(245, 57); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#dbfaff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText('ICICLE FAN // EVADE', 150, -70); ctx.restore();
    }
    if (enemy.type === 'riftConductor' && enemy.conductorTell > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(202,176,255,.78)'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 6]);
      for (let ray = 0; ray < 8; ray++) { const angle = enemy.conductorAngle + ray * Math.PI / 4; ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(angle) * 190, enemy.y + Math.sin(angle) * 190); ctx.stroke(); }
      ctx.setLineDash([]); ctx.fillStyle = '#eadcff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('RIFT LATTICE // FIND THE GAPS', enemy.x, enemy.y - enemy.radius - 15); ctx.restore();
    }
    if (enemy.type === 'nullAnchor' && (enemy.anchorTell > 0 || enemy.anchorActive > 0)) {
      const pulse = 0.46 + Math.sin(worldClock * 22) * 0.2; ctx.save(); ctx.strokeStyle = `rgba(181,154,255,${pulse})`; ctx.fillStyle = 'rgba(92,63,170,.11)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(enemy.anchorX, enemy.anchorY, 184, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#d9c7ff'; ctx.beginPath(); ctx.arc(enemy.anchorX, enemy.anchorY, 58, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#efe6ff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(enemy.anchorActive > 0 ? 'NULL FIELD // ESCAPE' : 'ANCHOR LOCK // MOVE', enemy.anchorX, enemy.anchorY - 198); ctx.restore();
    }
    if (enemy.type === 'ashwing' && enemy.ashwingState === 'tell') {
      ctx.save(); ctx.strokeStyle = 'rgba(255,168,96,.9)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(enemy.ashwingAngle) * 260, enemy.y + Math.sin(enemy.ashwingAngle) * 260); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffe0bb'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('ASHWING DIVE // CLEAR THE LINE', enemy.x, enemy.y - enemy.radius - 15); ctx.restore();
    }
    if (enemy.type === 'basaltBulwark' && (enemy.guardTell > 0 || enemy.guardActive > 0)) {
      const alpha = enemy.guardActive > 0 ? 0.9 : 0.48; ctx.save(); ctx.strokeStyle = `rgba(255,194,139,${alpha})`; ctx.lineWidth = enemy.guardActive > 0 ? 4 : 2; ctx.setLineDash(enemy.guardActive > 0 ? [] : [6, 5]); ctx.beginPath(); ctx.arc(enemy.x, enemy.y, enemy.radius + 15, enemy.guardAngle - BASALT_BULWARK_PROFILE.arcHalfWidth, enemy.guardAngle + BASALT_BULWARK_PROFILE.arcHalfWidth); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffe0bb'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(enemy.guardActive > 0 ? 'FRONT GUARD // FLANK IT' : 'GUARD RAISING', enemy.x, enemy.y - enemy.radius - 17); ctx.restore();
    }
    if (enemy.type === 'cryoSapper' && enemy.mineTell > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(157,232,255,.88)'; ctx.fillStyle = 'rgba(98,205,255,.08)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(enemy.mineX, enemy.mineY, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e1faff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('FROST MINE // KEEP CLEAR', enemy.mineX, enemy.mineY - 92); ctx.restore();
    }
    if (enemy.type === 'auroraLancer' && enemy.auroraState === 'tell') {
      ctx.save(); ctx.strokeStyle = 'rgba(167,239,255,.9)'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(enemy.auroraAngle) * 240, enemy.y + Math.sin(enemy.auroraAngle) * 240); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e0fbff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('AURORA CHARGE // EVADE', enemy.x, enemy.y - enemy.radius - 15); ctx.restore();
    }
    if (enemy.type === 'rootweaver' && enemy.rootTell > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(173,245,147,.9)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(enemy.rootX1, enemy.rootY1); ctx.lineTo(enemy.rootX2, enemy.rootY2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e1ffd2'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('ROOT WALL // CROSS AFTER IT FADES', (enemy.rootX1 + enemy.rootX2) * 0.5, (enemy.rootY1 + enemy.rootY2) * 0.5 - 13); ctx.restore();
    }
    if (enemy.type === 'bloomBroodmother') {
      let count = 0;
      for (const candidate of game.enemies) {
        if (!candidate.dead && candidate.type === 'sporeling') count++;
      }
      ctx.save(); ctx.fillStyle = '#d7ffd0'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(`BROOD ${count}/4`, enemy.x, enemy.y - enemy.radius - 15); ctx.restore();
    }
    if (enemy.type === 'thornback' && enemy.thornTell > 0) {
      const pulse = 0.42 + Math.sin(worldClock * 24) * 0.22;
      ctx.save(); ctx.strokeStyle = `rgba(190,244,126,${pulse})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, 78, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      for (let spine = 0; spine < 6; spine++) {
        const angle = enemy.thornAngle + spine * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(enemy.x + Math.cos(angle) * 46, enemy.y + Math.sin(angle) * 46);
        ctx.lineTo(enemy.x + Math.cos(angle) * 92, enemy.y + Math.sin(angle) * 92); ctx.stroke();
      }
      ctx.fillStyle = '#e5ffc0'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('THORN BURST // THREAD THE GAPS', enemy.x, enemy.y - 96); ctx.restore();
    }
    if (enemy.type === 'sporeWeaver' && enemy.sporeTell > 0) {
      const pulse = 0.5 + Math.sin(worldClock * 23) * 0.2;
      ctx.save(); ctx.strokeStyle = `rgba(166,244,160,${pulse})`; ctx.fillStyle = 'rgba(125,220,126,.07)'; ctx.lineWidth = 1.8; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + Math.cos(enemy.sporeAngle - 0.2) * 230, enemy.y + Math.sin(enemy.sporeAngle - 0.2) * 230);
      ctx.lineTo(enemy.x + Math.cos(enemy.sporeAngle + 0.2) * 230, enemy.y + Math.sin(enemy.sporeAngle + 0.2) * 230); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ddffcf'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('SPORE FAN // EVADE', enemy.x, enemy.y - enemy.radius - 15); ctx.restore();
    }
    if (enemy.type === 'magmaMortar' && enemy.mortarTell > 0) {
      ctx.save(); ctx.strokeStyle = `rgba(255,142,76,${0.52 + Math.sin(worldClock * 28) * 0.28})`; ctx.lineWidth = 2.2; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(enemy.mortarAngle) * 390, enemy.y + Math.sin(enemy.mortarAngle) * 390); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffd0a4'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('MOLTEN SHELL // BREAK LINE', enemy.x, enemy.y - enemy.radius - 16); ctx.restore();
    }
    if (enemy.type === 'fissureSower' && enemy.fissureTell > 0) {
      const pulse = 0.48 + Math.sin(worldClock * 25) * 0.24; ctx.save(); ctx.strokeStyle = `rgba(255,135,76,${pulse})`; ctx.fillStyle = 'rgba(255,75,40,.08)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(enemy.fissureTargetX, enemy.fissureTargetY, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(enemy.fissureTargetX - 10, enemy.fissureTargetY); ctx.lineTo(enemy.fissureTargetX + 10, enemy.fissureTargetY); ctx.moveTo(enemy.fissureTargetX, enemy.fissureTargetY - 10); ctx.lineTo(enemy.fissureTargetX, enemy.fissureTargetY + 10); ctx.stroke(); ctx.fillStyle = '#ffd2a4'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('GROUND FRACTURE // MOVE', enemy.fissureTargetX, enemy.fissureTargetY - 66); ctx.restore();
    }
    if (enemy.type === 'relay' && enemy.relayTell > 0) {
      const target = game.enemies.find(candidate => candidate.id === enemy.relayTargetId && !candidate.dead);
      if (target) {
        ctx.save(); ctx.strokeStyle = 'rgba(202,184,255,.92)'; ctx.lineWidth = 2.2;
        ctx.shadowColor = '#a48cff'; ctx.shadowBlur = 9; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(target.x, target.y); ctx.stroke();
        ctx.setLineDash([]); ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(target.x, target.y, target.radius + 13, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#e8ddff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
        ctx.fillText('RELAY LINK // BREAK LINK', (enemy.x + target.x) * 0.5, (enemy.y + target.y) * 0.5 - 11);
        ctx.restore();
      }
    }
    if (enemy.type === 'sniper' && enemy.tell > 0) {
      ctx.save();ctx.strokeStyle='rgba(255,210,123,.78)';ctx.lineWidth=1.8;ctx.setLineDash([8,7]);ctx.beginPath();ctx.moveTo(enemy.x,enemy.y);ctx.lineTo(enemy.leadX??enemy.x,enemy.leadY??enemy.y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffe7ac';ctx.font='800 8px ui-monospace,monospace';ctx.textAlign='center';ctx.fillText('PREDICTIVE LOCK',enemy.x,enemy.y-enemy.radius-14);ctx.restore();
    }
    if (enemy.type === 'ricochet') glowCircle(enemy.x,enemy.y,32,'rgba(255,147,92,ALPHA)',0.22);
    if (enemy.type === 'artillery' && enemy.tell > 0) {
      ctx.save(); ctx.strokeStyle = `rgba(255,192,122,${0.4 + Math.sin(worldClock * 24) * 0.35})`; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(enemy.attackAngle) * 360, enemy.y + Math.sin(enemy.attackAngle) * 360); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    if (enemy.type === 'lancer' && enemy.lancerState === 'tell') {
      const dashDistance = enemy.dashDistance ?? LANCER_DASH_MAX_DISTANCE;
      ctx.save(); ctx.strokeStyle = `rgba(133,247,255,${0.55 + Math.sin(worldClock * 30) * 0.28})`; ctx.lineWidth = 2.5; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(enemy.x + Math.cos(enemy.attackAngle) * dashDistance, enemy.y + Math.sin(enemy.attackAngle) * dashDistance); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#b8fbff'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('CHARGE LOCK', enemy.x, enemy.y - enemy.radius - 13); ctx.restore();
    }
    if (enemy.type === 'lancer' && enemy.lancerState === 'dash') {
      glowCircle(enemy.x, enemy.y, 42, 'rgba(92,235,255,ALPHA)', 0.24);
      ctx.save(); ctx.strokeStyle = 'rgba(164,250,255,.72)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(enemy.x - enemy.dashVX * 0.09, enemy.y - enemy.dashVY * 0.09); ctx.lineTo(enemy.x, enemy.y); ctx.stroke(); ctx.restore();
    }
    if (enemy.type === 'siphon' && (enemy.siphonState === 'tell' || enemy.siphonState === 'drain')) {
      ctx.save();
      ctx.strokeStyle = enemy.siphonState === 'tell' ? 'rgba(131,255,220,.72)' : 'rgba(178,255,235,.96)';
      ctx.lineWidth = enemy.siphonState === 'tell' ? 2 : 5;
      ctx.shadowColor = '#65ffd4'; ctx.shadowBlur = enemy.siphonState === 'tell' ? 8 : 20;
      if (enemy.siphonState === 'tell') ctx.setLineDash([9, 8]);
      ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + Math.cos(enemy.siphonAngle) * orbitalBeamLength(), enemy.y + Math.sin(enemy.siphonAngle) * orbitalBeamLength());
      ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
      ctx.fillStyle = '#caffef'; ctx.font = '800 9px ui-monospace,monospace'; ctx.textAlign = 'center';
      ctx.fillText(enemy.siphonState === 'tell' ? 'SIPHON LOCK' : 'ENERGY DRAIN // BREAK LINE', enemy.x + Math.cos(enemy.siphonAngle) * 170, enemy.y + Math.sin(enemy.siphonAngle) * 170 - 12);
      ctx.restore();
    } else if (enemy.type === 'siphon' && enemy.siphonState === 'recover') {
      glowCircle(enemy.x, enemy.y, 34, 'rgba(125,255,220,ALPHA)', 0.12);
    }
  }

  function drawBoss() {
    const boss = game.boss;
    if (!boss) return;
    const baseColor = boss.color || '#ff83b5';
    const phaseColor = boss.phase === 1 ? baseColor : (boss.phase === 2 ? '#be8dff' : '#8cf2ff');
    glowCircle(boss.x, boss.y, 120, hexToRgba(phaseColor, 0.32), 0.23);
    ctx.save(); ctx.translate(boss.x, boss.y); ctx.rotate(boss.spin);
    ctx.strokeStyle = 'rgba(255,175,218,.6)'; ctx.lineWidth = 1.4; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(0, 0, 72 + Math.sin(worldClock * 2.4) * 3, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = boss.hurtFlash > 0 ? '#fff0fb' : (boss.phase === 1 ? '#7d315f' : (boss.phase === 2 ? '#4d3a86' : '#24556e'));
    ctx.strokeStyle = phaseColor; ctx.lineWidth = 3;
    const sides = boss.kind === 'hydra' ? 10 : (boss.kind === 'novaPrimarch' ? 10 : (boss.kind === 'cartographer' ? 6 : (boss.kind === 'pyraxis' ? 7 : (boss.kind === 'glaciera' ? 8 : (boss.kind === 'verdant' ? 9 : 8)))));
    polygon(ctx, 0, 0, 56, sides, Math.PI / 8 + Math.sin(worldClock) * 0.04); ctx.fill(); ctx.stroke();
    ctx.fillStyle = boss.phase === 1 ? '#ff9dc5' : (boss.phase === 2 ? '#d6bdff' : '#a8faff');
    polygon(ctx, 0, 0, 35, 6, -Math.PI / 6); ctx.fill();
    ctx.fillStyle = '#100e28'; ctx.beginPath(); ctx.arc(0, 0, 15 + Math.sin(worldClock * 4) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6eaff'; ctx.shadowColor = phaseColor; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    const orbitCount = boss.kind === 'hydra' ? 6 : (boss.kind === 'novaPrimarch' ? 7 : (boss.kind === 'gravity' ? 3 : (boss.kind === 'pyraxis' ? 5 : (boss.kind === 'glaciera' ? 4 : (boss.kind === 'verdant' ? 7 : 4)))));
    for (let i = 0; i < orbitCount; i++) {
      const a = i / orbitCount * Math.PI * 2 - worldClock * (boss.kind === 'starbreaker' ? 1.1 : 0.6);
      ctx.fillStyle = baseColor; ctx.beginPath(); ctx.arc(Math.cos(a) * 77, Math.sin(a) * 77, boss.kind === 'hydra' ? 7 : 5, 0, Math.PI * 2); ctx.fill();
    }
    if (boss.kind === 'pyraxis') {
      ctx.strokeStyle = '#ffe1a6'; ctx.lineWidth = 2;
      polygon(ctx, 0, -20, 23, 3, Math.PI); ctx.stroke();
    } else if (boss.kind === 'glaciera') {
      ctx.strokeStyle = '#e4fbff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.moveTo(0, -28); ctx.lineTo(0, 28); ctx.stroke();
    } else if (boss.kind === 'verdant') {
      ctx.strokeStyle = '#d9ffc0'; ctx.lineWidth = 1.6;
      for (let leaf = 0; leaf < 4; leaf++) { ctx.save(); ctx.rotate(leaf * Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -24, 5, 13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    } else if (boss.kind === 'novaPrimarch') {
      ctx.strokeStyle = '#e8dcff'; ctx.lineWidth = 1.7; ctx.globalAlpha = 0.82;
      ctx.beginPath(); ctx.ellipse(0, 0, 29, 48, Math.PI / 4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 48, 29, -Math.PI / 4, 0, Math.PI * 2); ctx.stroke();
      for (let shard = 0; shard < 4; shard++) {
        const angle = shard * Math.PI / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * 20, Math.sin(angle) * 20);
        ctx.lineTo(Math.cos(angle) * 44, Math.sin(angle) * 44);
        ctx.stroke();
      }
    }
    ctx.restore();

    const attack = boss.attack;
    if (attack?.type === 'planetary' && attack.state === 'tell') {
      const profile = Rules.planetBossAttackProfile(boss.planetId, 'major', boss.phase);
      if (profile.shape === 'planetRing') {
        drawBossRingTelegraph(boss, attack.angle, profile.gapHalfAngle, profile.color, 'RIFT WAVE // FOLLOW THE ROTATING OPENING', profile.maxRadius);
      } else {
        drawBossFanTelegraph(boss, attack.angle, profile.spread * (profile.count - 1) / 2, profile.color, profile.shape.toUpperCase() + ' FAN // EXIT THE WEDGE', profile.speed * profile.life);
      }
    }
    if (attack?.type === 'verdantCanopy' && attack.state === 'tell') {
      ctx.save();
      ctx.strokeStyle = 'rgba(181,255,151,.9)';
      ctx.fillStyle = 'rgba(153,235,121,.12)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 7]);
      for (const row of attack.rows || []) {
        if (!row || ![row.y, row.gapX, row.gapWidth].every(Number.isFinite)) continue;
        const y = row.y;
        const halfGap = row.gapWidth * 0.5;
        const gapLeft = row.gapX - halfGap;
        const gapRight = row.gapX + halfGap;
        ctx.beginPath();
        ctx.moveTo(22, y);
        ctx.lineTo(gapLeft, y);
        ctx.moveTo(gapRight, y);
        ctx.lineTo(W - 22, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillRect(gapLeft, y - 7, row.gapWidth, 14);
        ctx.strokeRect(gapLeft, y - 7, row.gapWidth, 14);
        ctx.fillStyle = '#e8ffd9';
        ctx.font = '800 7px ui-monospace,monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAP 0' + row.index, row.gapX, y - 13);
        ctx.fillStyle = 'rgba(153,235,121,.12)';
        ctx.setLineDash([10, 7]);
      }
      ctx.setLineDash([]);
      const canopyLabel = attack.readsEvasionRhythm && attack.readsDashTiming
        ? 'THORN CANOPY // DOUBLE ADAPTIVE COUNTER'
        : (attack.readsDashTiming
          ? 'THORN CANOPY // DASH TIMING COUNTER'
          : (attack.readsEvasionRhythm
            ? 'THORN CANOPY // RHYTHM COUNTER'
            : 'THORN CANOPY // THREAD THE STAGGERED GAPS'));
      drawBossLabel(boss, canopyLabel, '#b8ff9c');
      ctx.restore();
    }
    if (attack?.type === 'verdantNetwork' && attack.state === 'tell') {
      const axisX = Math.cos(attack.networkAngle) * 154;
      const axisY = Math.sin(attack.networkAngle) * 154;
      ctx.save();
      ctx.fillStyle = 'rgba(159,231,129,.08)';
      ctx.strokeStyle = 'rgba(176,255,145,.88)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.arc(attack.networkX, attack.networkY, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(attack.networkX - axisX, attack.networkY - axisY);
      ctx.lineTo(attack.networkX + axisX, attack.networkY + axisY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#dfffbd';
      ctx.beginPath();
      ctx.arc(attack.networkX, attack.networkY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 8px ui-monospace,monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MYCELIAL NETWORK // SHOOT NODE OR Q PULSE', attack.networkX, attack.networkY - 96);
      ctx.restore();
    }
    if (attack?.type === 'radial' && attack.state === 'tell') {
      const count = boss.phase === 1 ? 13 : 17;
      drawBossRadialTelegraph(boss, count, worldClock * 0.18, baseColor, 'RADIAL BURST // MOVE BETWEEN SPOKES', (boss.phase === 1 ? 190 : 225) * 4);
    }
    if (attack?.type === 'charge' && attack.state === 'tell') {
      drawBossLaneTelegraph(boss, attack.angle, boss.radius + (game.player?.radius || 15), 780 * 0.48, '#ffbb7a', 'STARBREAKER IMPACT // EXIT THE MARKED LANE');
    }
    if (attack?.type === 'gravity') {
      ctx.save();
      ctx.strokeStyle = attack.state === 'tell' ? 'rgba(190,166,255,.72)' : 'rgba(199,180,255,.92)';
      ctx.lineWidth = attack.state === 'tell' ? 2 : 4;
      ctx.setLineDash(attack.state === 'tell' ? [8, 8] : [3, 10]);
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 435, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, 100, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (attack.state === 'tell') drawBossLabel(boss, 'GRAVITY WELL // GET OUTSIDE THE PULL RING', '#dfd2ff');
    }
    if (attack?.type === 'hydra' && attack.state === 'tell') {
      drawBossFanTelegraph(boss, attack.angle, 0.26, '#8af8ff', 'TRIPLE ION FAN // CHANGE DIRECTION BETWEEN BURSTS', 265 * 3.2);
    }
    if (attack?.type === 'cartograph' && attack.state === 'tell') {
      drawBossCrossFanTelegraph(boss, attack.angle, 0.23, 0.28, 305 * 3.5, '#cb9bff', 'PREDICTIVE CROSSFIRE // LEAVE BOTH FANS');
    }
    if (attack?.type === 'lattice') {
      const a = attack.state === 'tell' ? attack.angle : boss.beamAngle;
      drawBossCrossTelegraph(boss, a, 30, 30, 820, '#d1b4ff', attack.state === 'tell' ? 'COLLAPSE LATTICE // LEAVE BOTH ARMS' : 'ACTIVE LATTICE // MOVE THROUGH THE GAPS');
    }
    if (attack?.type === 'beam') {
      const a = attack.state === 'tell' ? attack.angle : boss.beamAngle;
      drawBossLaneTelegraph(boss, a, 43, 820, '#ff90c8', attack.state === 'tell' ? 'BEAM LOCK // EXIT THE STRIP' : 'ROTATING BEAM // CROSS THE SWEEP');
    }
  }

    function getFireHueBucket(hue) {
    const normalized = ((hue % 360) + 360) % 360;
    return Math.floor(normalized / (360 / FIRE_HUE_STEPS)) % FIRE_HUE_STEPS;
  }

  function getPrismaticFireboltSprite(hue) {
    const bucket = getFireHueBucket(hue);
    if (fireboltSpriteCache[bucket]) return fireboltSpriteCache[bucket];
    const sprite = document.createElement('canvas');
    sprite.width = FIRE_SPRITE_WIDTH;
    sprite.height = FIRE_SPRITE_HEIGHT;
    const spriteContext = sprite.getContext('2d');
    const colorHue = bucket * (360 / FIRE_HUE_STEPS);

    spriteContext.globalCompositeOperation = 'lighter';
    const glow = spriteContext.createRadialGradient(84, 32, 2, 84, 32, 48);
    glow.addColorStop(0, `hsla(${colorHue},100%,68%,0.42)`);
    glow.addColorStop(0.55, `hsla(${(colorHue + 22) % 360},100%,56%,0.2)`);
    glow.addColorStop(1, `hsla(${colorHue},100%,50%,0)`);
    spriteContext.fillStyle = glow;
    spriteContext.fillRect(30, 0, 98, FIRE_SPRITE_HEIGHT);

    const flame = spriteContext.createLinearGradient(12, 32, 88, 32);
    flame.addColorStop(0, `hsla(${(colorHue + 42) % 360},100%,55%,0)`);
    flame.addColorStop(0.28, `hsla(${(colorHue + 30) % 360},100%,58%,0.62)`);
    flame.addColorStop(0.72, `hsla(${(colorHue + 12) % 360},100%,67%,0.92)`);
    flame.addColorStop(1, `hsla(${colorHue},100%,82%,1)`);
    spriteContext.fillStyle = flame;
    spriteContext.shadowColor = `hsl(${colorHue},100%,65%)`;
    spriteContext.shadowBlur = 18;
    spriteContext.beginPath();
    spriteContext.moveTo(7, 32);
    spriteContext.quadraticCurveTo(28, 12, 49, 20);
    spriteContext.quadraticCurveTo(67, 26, 83, 32);
    spriteContext.quadraticCurveTo(65, 38, 48, 45);
    spriteContext.quadraticCurveTo(25, 52, 7, 32);
    spriteContext.closePath();
    spriteContext.fill();

    spriteContext.shadowBlur = 0;
    spriteContext.strokeStyle = `hsla(${(colorHue + 72) % 360},100%,74%,0.95)`;
    spriteContext.lineWidth = 3;
    spriteContext.beginPath();
    spriteContext.moveTo(19, 27);
    spriteContext.quadraticCurveTo(35, 8, 60, 24);
    spriteContext.moveTo(17, 37);
    spriteContext.quadraticCurveTo(37, 56, 63, 40);
    spriteContext.stroke();

    spriteContext.fillStyle = `hsl(${colorHue},100%,66%)`;
    spriteContext.beginPath();
    spriteContext.arc(83, 32, 10, 0, Math.PI * 2);
    spriteContext.fill();
    spriteContext.fillStyle = '#fff8e8';
    spriteContext.beginPath();
    spriteContext.arc(86, 29.5, 4, 0, Math.PI * 2);
    spriteContext.fill();

    fireboltSpriteCache[bucket] = sprite;
    return sprite;
  }

  function getFireParticleSprite(hue) {
    const bucket = getFireHueBucket(hue);
    if (fireParticleSpriteCache[bucket]) return fireParticleSpriteCache[bucket];
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = FIRE_PARTICLE_SPRITE_SIZE;
    const spriteContext = sprite.getContext('2d');
    const colorHue = bucket * (360 / FIRE_HUE_STEPS);
    const glow = spriteContext.createRadialGradient(20, 20, 1, 20, 20, 20);
    glow.addColorStop(0, `hsla(${colorHue},100%,76%,0.92)`);
    glow.addColorStop(0.38, `hsla(${(colorHue + 24) % 360},100%,62%,0.58)`);
    glow.addColorStop(1, `hsla(${(colorHue + 40) % 360},100%,48%,0)`);
    spriteContext.fillStyle = glow;
    spriteContext.fillRect(0, 0, sprite.width, sprite.height);
    const core = spriteContext.createLinearGradient(6, 28, 34, 12);
    core.addColorStop(0, `hsla(${(colorHue + 38) % 360},100%,56%,0)`);
    core.addColorStop(0.6, `hsla(${colorHue},100%,64%,0.95)`);
    core.addColorStop(1, '#fff8e8');
    spriteContext.fillStyle = core;
    spriteContext.beginPath();
    spriteContext.moveTo(3, 28);
    spriteContext.quadraticCurveTo(9, 8, 29, 9);
    spriteContext.quadraticCurveTo(38, 18, 25, 31);
    spriteContext.quadraticCurveTo(10, 36, 3, 28);
    spriteContext.fill();
    fireParticleSpriteCache[bucket] = sprite;
    return sprite;
  }

  function drawPrismaticFirebolt(bullet) {
    const hue = (worldClock * 235 + (bullet.hue || 0)) % 360;
    const pulse = 1 + Math.sin(worldClock * 17 + (bullet.hue || 0)) * 0.12;
    const sprite = getPrismaticFireboltSprite(hue);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(bullet.x, bullet.y);
    ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
    const scale = 0.45 * pulse;
    ctx.drawImage(sprite, -83 * scale, -32 * scale, FIRE_SPRITE_WIDTH * scale, FIRE_SPRITE_HEIGHT * scale);
    ctx.restore();
  }

  function drawBullets() {
    for (const bullet of game.bullets) {
      if (bullet.firebolt) {
        drawPrismaticFirebolt(bullet);
        continue;
      }
      ctx.save();
      const shotColor = bullet.critical ? '#ffd28a' : (bullet.drone ? 'rgba(193,165,255,.88)' : 'rgba(132,247,255,.9)');
      ctx.strokeStyle = shotColor;
      ctx.lineWidth = bullet.drone ? 2.5 : 3.2; ctx.lineCap = 'round';
      ctx.shadowColor = shotColor; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(bullet.x - bullet.vx * 0.025, bullet.y - bullet.vy * 0.025); ctx.lineTo(bullet.x, bullet.y); ctx.stroke(); ctx.restore();
    }
    for (const bullet of game.enemyBullets) {
      const color = bullet.color || '#ff89b7';
      glowCircle(bullet.x, bullet.y, bullet.radius * 3.5, bullet.glowColor, 0.18);
      if (bullet.shape === 'planetRing') {
        ctx.save();
        const gap = bullet.gapAngle === null ? null : bullet.gapAngle + worldClock * bullet.gapRotation;
        ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.globalAlpha = 0.86;
        ctx.shadowColor = color; ctx.shadowBlur = 12;
        ctx.beginPath();
        if (gap === null) ctx.arc(bullet.x, bullet.y, bullet.ringRadius, 0, Math.PI * 2);
        else ctx.arc(bullet.x, bullet.y, bullet.ringRadius, gap + bullet.gapHalfAngle, gap + Math.PI * 2 - bullet.gapHalfAngle);
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(239,247,255,.8)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.ringRadius - 4, gap === null ? 0 : gap + bullet.gapHalfAngle + 0.05, gap === null ? Math.PI * 2 : gap + Math.PI * 2 - bullet.gapHalfAngle - 0.05); ctx.stroke();
        ctx.restore();
        continue;
      }
      if (bullet.shape === 'planetField') {
        ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = 0.08;
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.fieldRadius, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.7; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([6, 7]);
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.fieldRadius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        if (bullet.bossNetworkId && bullet.networkAnchorHp > 0) {
          const pulse = 1 + Math.sin(worldClock * 12) * 0.1;
          const anchorRadius = bullet.networkAnchorRadius || 14;
          ctx.globalAlpha = 1;
          ctx.shadowColor = '#c7ff9a'; ctx.shadowBlur = 15;
          ctx.fillStyle = '#9ee879'; ctx.strokeStyle = '#f0ffd2'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(bullet.x, bullet.y, anchorRadius * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#e9ffd6'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.arc(bullet.x, bullet.y, anchorRadius + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(bullet.networkAnchorHp / bullet.networkAnchorMaxHp, 0, 1)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#eaffd7'; ctx.font = '800 8px ui-monospace,monospace'; ctx.textAlign = 'center';
          ctx.fillText('SHOOT / Q PULSE', bullet.x, bullet.y - anchorRadius - 12);
        }
        ctx.restore();
        continue;
      }
      if (bullet.shape === 'planetMine') {
        ctx.save();
        const pulse = bullet.armed ? 0.62 + Math.sin(worldClock * 18) * 0.18 : 0.38 + Math.sin(worldClock * 9) * 0.12;
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = 0.12;
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.triggerRadius || bullet.blastRadius, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = pulse; ctx.lineWidth = 2; ctx.setLineDash(bullet.armed ? [4, 4] : [7, 6]);
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.triggerRadius || bullet.blastRadius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.translate(bullet.x, bullet.y); ctx.rotate(worldClock * 0.7);
        polygon(ctx, 0, 0, 9, bullet.effect === 'thorn' ? 5 : 4, Math.PI / 4);
        ctx.fillStyle = color; ctx.strokeStyle = '#fff3d5'; ctx.lineWidth = 1.4; ctx.fill(); ctx.stroke();
        ctx.restore();
        continue;
      }
      if (bullet.shape === 'cryoMine') {
        const pulse = bullet.armed ? 0.52 + Math.sin(worldClock * 19) * 0.22 : 0.34 + Math.sin(worldClock * 11) * 0.12;
        ctx.save(); ctx.strokeStyle = `rgba(157,234,255,${pulse})`; ctx.fillStyle = 'rgba(96,198,255,.13)'; ctx.lineWidth = 2; ctx.setLineDash(bullet.armed ? [4, 4] : [7, 6]);
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.triggerRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.translate(bullet.x, bullet.y); ctx.rotate(worldClock * 0.65); ctx.fillStyle = color; ctx.strokeStyle = '#f0ffff'; ctx.lineWidth = 1.4; polygon(ctx, 0, 0, 10, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#e2fbff'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke(); ctx.restore();
      } else if (bullet.shape === 'cross') {
        ctx.save();
        ctx.translate(bullet.x, bullet.y);
        ctx.rotate(Math.atan2(bullet.vy, bullet.vx) * 0.35);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        const arm = bullet.radius * 1.9;
        ctx.beginPath();
        ctx.moveTo(-arm, 0); ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm); ctx.lineTo(0, arm);
        ctx.stroke();
        ctx.restore();
      } else if (bullet.shape === 'thorn') {
        ctx.save(); ctx.translate(bullet.x, bullet.y); ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
        ctx.fillStyle = color; ctx.strokeStyle = '#efffc9'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(bullet.radius * 2.1, 0); ctx.lineTo(-bullet.radius * 1.2, -bullet.radius * 0.72); ctx.lineTo(-bullet.radius * 0.72, 0); ctx.lineTo(-bullet.radius * 1.2, bullet.radius * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      } else if (bullet.shape === 'spore') {
        ctx.save(); ctx.translate(bullet.x, bullet.y); ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
        ctx.fillStyle = color; ctx.strokeStyle = '#eaffd8'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(0, 0, bullet.radius * 1.35, bullet.radius * 0.92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-bullet.radius * 0.6, 0); ctx.lineTo(-bullet.radius * 1.8, -bullet.radius * 0.8); ctx.moveTo(-bullet.radius * 0.6, 0); ctx.lineTo(-bullet.radius * 1.8, bullet.radius * 0.8); ctx.stroke(); ctx.restore();
      } else if (bullet.shape === 'magma') {
        ctx.save(); ctx.translate(bullet.x, bullet.y); ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
        ctx.fillStyle = color; ctx.strokeStyle = '#ffe0a6'; ctx.lineWidth = 1.2;
        polygon(ctx, 0, 0, bullet.radius * 1.8, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-bullet.radius * 1.5, 0); ctx.lineTo(-bullet.radius * 2.7, 0); ctx.stroke(); ctx.restore();
      } else if (bullet.shape === 'ice') {
        ctx.save(); ctx.translate(bullet.x, bullet.y); ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
        ctx.fillStyle = color; ctx.strokeStyle = '#efffff'; ctx.lineWidth = 1.2;
        polygon(ctx, 0, 0, bullet.radius * 1.7, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-bullet.radius * 1.7, 0); ctx.lineTo(-bullet.radius * 3.2, 0); ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,235,245,.8)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
  }

  function drawPickups() {
    for (const pickup of game.pickups) {
      const blink = 0.8 + Math.sin(worldClock * 7 + pickup.spin) * 0.2;
      const style = pickup.renderStyle || PICKUP_RENDER_STYLES.fallback;
      glowCircle(pickup.x, pickup.y, 22, style.glowColor, 0.2 * blink);
      ctx.save(); ctx.translate(pickup.x, pickup.y); ctx.rotate(pickup.spin * 0.35);
      ctx.strokeStyle = style.color; ctx.lineWidth = 1.6; ctx.fillStyle = style.fillColor;
      if (pickup.type === 'xp') {
        ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(6, 0); ctx.lineTo(0, 7); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (pickup.type === 'data') {
        polygon(ctx, 0, 0, 9, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff2ff'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (pickup.type === 'repair') {
        ctx.fillRect(-2.5, -7, 5, 14); ctx.fillRect(-7, -2.5, 14, 5); ctx.strokeRect(-7, -7, 14, 14);
      } else if (pickup.type === 'shield') {
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(8, -5); ctx.lineTo(7, 3); ctx.lineTo(0, 9); ctx.lineTo(-7, 3); ctx.lineTo(-8, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (pickup.type === 'pulse') {
        polygon(ctx, 0, 0, 9, 4, Math.PI / 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#eafff4'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      } else {
        polygon(ctx, 0, 0, 8, 6, Math.PI / 6); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawMeteors() {
    for (const meteor of game.meteors) {
      if (!meteor.hit) {
        const pulse = 1 + Math.sin(worldClock * 22) * 0.045;
        ctx.save(); ctx.strokeStyle = `rgba(255,184,112,${0.44 + Math.sin(worldClock * 18) * 0.2})`; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.arc(meteor.x, meteor.y, meteor.radius * pulse, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(255,220,170,.3)'; ctx.beginPath(); ctx.moveTo(meteor.x - 10, meteor.y); ctx.lineTo(meteor.x + 10, meteor.y); ctx.moveTo(meteor.x, meteor.y - 10); ctx.lineTo(meteor.x, meteor.y + 10); ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawEffects() {
    for (const hazard of game.volcanicHazards) {
      const warning = hazard.state === 'warning'; const active = hazard.state === 'active';
      const alpha = hazard.state === 'cooldown' ? clamp(hazard.timer / hazard.cooldownDuration, 0, 1) * 0.38 : 1;
      ctx.save(); ctx.globalAlpha = alpha;
      if (warning) {
        ctx.fillStyle = 'rgba(255,75,38,.07)'; ctx.strokeStyle = `rgba(255,150,82,${0.56 + Math.sin(worldClock * 25) * 0.28})`; ctx.lineWidth = 2.2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(hazard.x - 9, hazard.y); ctx.lineTo(hazard.x + 9, hazard.y); ctx.moveTo(hazard.x, hazard.y - 9); ctx.lineTo(hazard.x, hazard.y + 9); ctx.stroke();
      } else if (active) {
        ctx.fillStyle = 'rgba(255,74,31,.2)'; ctx.strokeStyle = 'rgba(255,181,103,.95)'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ff5c32'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,225,166,.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius * (0.48 + Math.sin(worldClock * 16) * 0.035), 0, Math.PI * 2); ctx.stroke();
      } else { ctx.strokeStyle = 'rgba(255,159,98,.5)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius * 0.86, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    for (const hazard of game.enemyHazards) {
      const alpha = clamp(hazard.life / hazard.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = alpha * 0.88;
      if (hazard.kind === 'root') {
        ctx.strokeStyle = '#75c96d'; ctx.lineWidth = hazard.radius * 1.65; ctx.lineCap = 'round'; ctx.shadowColor = '#72e47e'; ctx.shadowBlur = 12; ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(222,255,188,.9)'; ctx.lineWidth = Math.max(2, hazard.radius * 0.35); ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke();
      } else if (hazard.kind === 'ice') {
        ctx.strokeStyle = '#8ce8ff'; ctx.lineWidth = hazard.radius * 1.7; ctx.lineCap = 'round'; ctx.shadowColor = '#62d9ff'; ctx.shadowBlur = 13; ctx.setLineDash([8, 5]);
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(232,252,255,.92)'; ctx.lineWidth = Math.max(2, hazard.radius * 0.32); ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke();
      } else if (hazard.kind === 'rift') {
        ctx.strokeStyle = '#bda0ff'; ctx.lineWidth = hazard.radius * 1.45; ctx.lineCap = 'round'; ctx.shadowColor = '#9876ff'; ctx.shadowBlur = 12; ctx.setLineDash([12, 7]);
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(235,222,255,.9)'; ctx.lineWidth = Math.max(2, hazard.radius * 0.32); ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke();
      } else {
        ctx.strokeStyle = '#ff874e'; ctx.lineWidth = hazard.radius * 1.5; ctx.lineCap = 'round'; ctx.shadowColor = '#ff633e'; ctx.shadowBlur = 13;
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,165,.86)'; ctx.lineWidth = Math.max(2, hazard.radius * 0.38); ctx.shadowBlur = 5;
        ctx.beginPath(); ctx.moveTo(hazard.x1, hazard.y1); ctx.lineTo(hazard.x2, hazard.y2); ctx.stroke();
      }
      ctx.restore();
    }
    for (const ring of game.rings) {
      const alpha = clamp(ring.life / ring.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = ring.color; ctx.lineWidth = ring.heavy ? 3 : 1.5;
      ctx.shadowColor = ring.color; ctx.shadowBlur = ring.heavy ? 22 : 8;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2); ctx.stroke();
      if (ring.lineTo) { ctx.beginPath(); ctx.moveTo(ring.x, ring.y); ctx.lineTo(ring.lineTo.x, ring.lineTo.y); ctx.stroke(); }
      ctx.restore();
    }
    for (const particle of game.particles) {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      if (particle.fire) {
        const hue = (particle.hue + worldClock * 185) % 360;
        const size = particle.size * (0.45 + alpha * 0.7);
        const sprite = getFireParticleSprite(hue);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(Math.atan2(particle.vy, particle.vx));
        ctx.drawImage(sprite, -size * 2.5, -size * 1.25, size * 5, size * 2.5);
        ctx.restore();
      } else {
        ctx.globalAlpha = alpha; ctx.fillStyle = particle.color;
        ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size * (0.55 + alpha * 0.45), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const text of game.floaters) {
      ctx.globalAlpha = clamp(text.life / text.maxLife, 0, 1); ctx.fillStyle = text.color; ctx.font = `800 ${text.size}px ui-monospace,monospace`; ctx.textAlign = 'center'; ctx.fillText(text.text, text.x, text.y);
    }
    ctx.globalAlpha = 1;
  }

  function draw(frameDt) {
    ctx.save();
    if (settings.shake && screenShake > 0 && !settings.reduceMotion) ctx.translate(rand(-screenShake, screenShake), rand(-screenShake, screenShake));
    drawBackground(frameDt);
    drawMissionBeacon();
    drawPlanetContract();
    drawArenaInteraction();
    drawWeather();
    drawMeteors();
    for (const enemy of game.enemies) if (!enemy.dead) drawEnemy(enemy);
    drawHerald();
    drawBoss();
    drawPickups();
    drawBullets();
    drawPlayer();
    drawEffects();
    ctx.restore();
  }

  function polygon(context, x, y, radius, sides, rotation = 0) {
    context.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rotation + i / sides * Math.PI * 2;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) context.moveTo(px, py); else context.lineTo(px, py);
    }
    context.closePath();
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const bigint = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function showRuntimeFault(error) {
    if (runtimeFault) return;
    runtimeFault = error instanceof Error ? error : new Error(String(error));
    console.error('[NOVA//RELIC] Runtime fault:', runtimeFault);
    clearHeldInput();
    game.phase = 'paused';
    setOverlay(`
      <div class="eyebrow">PILOT LINK // SAFETY HOLD</div>
      <h2 class="modalTitle">Simulation paused.</h2>
      <p class="modalSub">A runtime error interrupted the game loop. Your current run cannot safely continue. The error details below can be copied for diagnosis.</p>
      <pre id="runtimeFaultDetails" style="max-height:170px;overflow:auto;white-space:pre-wrap;text-align:left;font-size:10px;line-height:1.45;color:#ffc2d1;background:rgba(4,8,22,.72);padding:12px;border:1px solid rgba(255,145,177,.28);border-radius:10px"></pre>
      <div class="buttonRow"><button class="primaryBtn" id="runtimeRestart" type="button">RESTART RUN</button><button class="secondaryBtn" id="runtimeReload" type="button">RELOAD PAGE</button></div>`);
    const details = $('runtimeFaultDetails');
    if (details) details.textContent = String(runtimeFault.stack || runtimeFault.message || runtimeFault).slice(0, 5000);
    const restart = $('runtimeRestart');
    if (restart) restart.addEventListener('click', startRun);
    const reload = $('runtimeReload');
    if (reload) reload.addEventListener('click', () => window.location.reload());
  }

  function frame(now) {
    if (runtimeFault) {
      requestAnimationFrame(frame);
      return;
    }
    try {
      const frameDt = lastFrame ? Math.min(0.1, Math.max(0, (now - lastFrame) / 1000)) : 0;
      lastFrame = now;
      pollGamepadInput();
      if (game.phase === 'playing') {
        frameAccumulator = Math.min(frameAccumulator + frameDt, FIXED_STEP * MAX_CATCH_UP_STEPS);
        let steps = 0;
        while (frameAccumulator >= FIXED_STEP && steps < MAX_CATCH_UP_STEPS && game.phase === 'playing') {
          update(FIXED_STEP);
          frameAccumulator -= FIXED_STEP;
          steps++;
        }
      } else {
        frameAccumulator = 0;
        if (game.phase !== 'upgrade') worldClock += frameDt * 0.35;
      }
      draw(frameDt);
    } catch (error) {
      showRuntimeFault(error);
    } finally {
      requestAnimationFrame(frame);
    }
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: clamp(event.clientX - rect.left, 0, W), y: clamp(event.clientY - rect.top, 0, H) };
  }

  function handleKeyDown(event) {
    const key = event.code;
    if (overlay.classList.contains('visible')) {
      if (game.phase === 'upgrade') {
        if (!event.repeat && key === 'Digit1' && game.upgradeOptions[0]) { event.preventDefault(); chooseUpgrade(game.upgradeOptions[0].key); }
        if (!event.repeat && key === 'Digit2' && game.upgradeOptions[1]) { event.preventDefault(); chooseUpgrade(game.upgradeOptions[1].key); }
        if (!event.repeat && key === 'Digit3' && game.upgradeOptions[2]) { event.preventDefault(); chooseUpgrade(game.upgradeOptions[2].key); }
      }
      handleOverlayKeyDown(event);
      return;
    }
    if (game.phase !== 'playing') return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) event.preventDefault();
    input.keys.add(key);
    if (!event.repeat && key === 'Space') activateDash();
    if (!event.repeat && key === 'KeyQ') activatePulse();
    if (!event.repeat && key === 'KeyE') activateArenaInteraction();
    if (!event.repeat && (key === 'KeyP' || key === 'Escape')) pauseRun();
    if (!event.repeat && key === 'KeyM') { settings.sound = !settings.sound; showToast(settings.sound ? 'AUDIO ONLINE' : 'AUDIO MUTED'); }
  }

  function bindTouchControls() {
    const zone = $('joyZone');
    const knob = $('joyKnob');
    const onJoyMove = (event) => {
      if (!input.touchMove.active || event.pointerId !== input.touchMove.pointerId) return;
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      let dx = event.clientX - cx, dy = event.clientY - cy;
      const max = Math.max(16, (rect.width - knob.offsetWidth) / 2 - 3); const len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      input.touchMove.x = dx / max; input.touchMove.y = dy / max;
      knob.style.transform = `translate(${dx}px,${dy}px)`;
    };
    const onJoyEnd = (event) => {
      if (input.touchMove.pointerId !== event.pointerId) return;
      input.touchMove.active = false; input.touchMove.pointerId = null; input.touchMove.x = 0; input.touchMove.y = 0;
      knob.style.transform = 'translate(0,0)';
    };
    zone.addEventListener('pointerdown', event => {
      if (game.phase !== 'playing') return;
      event.preventDefault(); try { zone.setPointerCapture(event.pointerId); } catch (_) { /* Synthetic events and cancelled pointers may not be capturable. */ }
      input.touchMove.active = true; input.touchMove.pointerId = event.pointerId;
      onJoyMove(event);
    });
    zone.addEventListener('pointermove', onJoyMove);
    zone.addEventListener('pointerup', onJoyEnd);
    zone.addEventListener('pointercancel', onJoyEnd);
    zone.addEventListener('lostpointercapture', onJoyEnd);

    const fire = $('touchFire');
    fire.addEventListener('pointerdown', event => { if (game.phase !== 'playing') return; event.preventDefault(); try { fire.setPointerCapture(event.pointerId); } catch (_) { /* Synthetic events and cancelled pointers may not be capturable. */ } input.touchFire = true; });
    const stopFire = () => { input.touchFire = false; };
    fire.addEventListener('pointerup', stopFire); fire.addEventListener('pointercancel', stopFire); fire.addEventListener('lostpointercapture', stopFire);
    fire.addEventListener('click', event => {
      if (event.detail !== 0 || game.phase !== 'playing' || !game.player) return;
      input.touchFire = true; shoot(); input.touchFire = false;
    });
    $('touchDash').addEventListener('click', activateDash);
    $('touchPulse').addEventListener('click', activatePulse);
    $('touchInteract').addEventListener('click', activateArenaInteraction);
  }

  function readGamepadButton(pad, index) {
    const button = pad.buttons?.[index];
    return Boolean(button && (button.pressed || Number(button.value) > 0.5));
  }

  function pollGamepadInput() {
    let pad = null;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const candidate of pads || []) {
        if (candidate && candidate.connected) { pad = candidate; break; }
      }
    } catch (_) { pad = null; }

    const state = input.gamepad;
    const previousButtons = state.buttonStates;
    if (!pad) {
      state.connected = false;
      state.moveX = 0; state.moveY = 0; state.aimX = 0; state.aimY = 0;
      state.aimActive = false; state.fire = false; state.buttonStates = [];
      return;
    }
    const axis = index => {
      const value = Number(pad.axes?.[index]) || 0;
      return Math.abs(value) < 0.18 ? 0 : clamp(value, -1, 1);
    };
    const currentButtons = Array.from({ length: pad.buttons?.length || 0 }, (_, index) => readGamepadButton(pad, index));
    const pressedNow = index => Boolean(currentButtons[index] && !previousButtons[index]);
    state.connected = true;
    state.moveX = axis(0); state.moveY = axis(1);
    state.aimX = axis(2); state.aimY = axis(3);
    state.aimActive = Math.hypot(state.aimX, state.aimY) > 0.2;
    state.fire = Boolean(pad.buttons?.[7] && Number(pad.buttons[7].value) > 0.2);

    if (game.phase === 'playing') {
      if (pressedNow(0)) activateDash();
      if (pressedNow(1)) activatePulse();
      if (pressedNow(2)) activateArenaInteraction();
      if (pressedNow(9)) pauseRun();
    } else if (overlay.classList.contains('visible')) {
      if (pressedNow(12) || pressedNow(14)) focusNextOverlayControl(-1);
      if (pressedNow(13) || pressedNow(15)) focusNextOverlayControl(1);
      if (pressedNow(0)) {
        const active = document.activeElement;
        const target = modalContent.contains(active) ? active : overlayFocusableControls()[0];
        if (target && typeof target.click === 'function') target.click();
      }
      if (pressedNow(1)) handleOverlayEscape();
    }
    state.buttonStates = currentButtons;
  }

  function bindInput() {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', event => input.keys.delete(event.code));
    window.addEventListener('blur', () => { clearHeldInput(); if (game.phase === 'playing') pauseRun(); });
    canvas.addEventListener('pointermove', event => {
      const point = canvasPoint(event); input.mouse.x = point.x; input.mouse.y = point.y; input.mouse.inside = true;
    });
    canvas.addEventListener('pointerdown', event => {
      if (game.phase !== 'playing') return;
      if ((event.pointerType === 'mouse' || event.pointerType === 'pen') && event.button === 0) {
        canvas.focus();
        input.mouse.down = true;
        const point = canvasPoint(event); input.mouse.x = point.x; input.mouse.y = point.y;
      }
    });
    window.addEventListener('pointerup', event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') input.mouse.down = false; });
    window.addEventListener('pointercancel', event => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') input.mouse.down = false; });
    canvas.addEventListener('pointerleave', () => { if (!input.mouse.down) input.mouse.inside = false; });
    $('pauseButton').addEventListener('click', pauseRun);
    document.addEventListener('visibilitychange', () => { if (document.hidden && game.phase === 'playing') pauseRun(); });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize, { passive: true });
    if (motionPreference?.addEventListener) {
      motionPreference.addEventListener('change', event => {
        if (event.matches) { settings.reduceMotion = true; applyMotionSettings(); }
      });
    }
    bindTouchControls();
  }

  function init() {
    resize();
    applyMotionSettings();
    bindInput();
    window.addEventListener('error', event => {
      showRuntimeFault(event.error || event.message || 'Unknown browser runtime error');
    });
    showTitle();
    requestAnimationFrame(frame);
  }

  init();
})();