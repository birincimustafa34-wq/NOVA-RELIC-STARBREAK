# Changelog

## 1.1 — Expedition Update

### Encounters
- Added Rift Lancer with stalking, lock-on telegraph, high-speed dash, and recovery states.
- Added Rift Herald after Sector 3, with two attack patterns and a dedicated encounter HUD title.
- Added Rift Warden's third phase at 25% health, including a rotating cross-lattice attack.

### Environment and progression
- Added Ion Storm and Gravity Wake anomaly events.
- Added Aegis Matrix and Phase Echo upgrades.
- Added Shield Cell pickups.

### Reliability and performance
- Added swept segment-circle collision for fast projectiles and relative player/enemy motion.
- Prevented the same piercing projectile or Phase Echo dash from damaging one target repeatedly.
- Bounded hostile projectile counts.
- Cached static background work and advanced star motion by elapsed time.
- Added bounded fixed-step simulation and ignored repeated keydown edges for dash/pulse/pause.
- Kept player movement inside the visible playfield on desktop and mobile.

### Presentation
- Refined the player ship with layered hull panels, cockpit glazing, wings, and twin exhaust.
- Added clearer Lancer, Herald, Ion Storm, Gravity Wake, and final-boss phase telegraphs.