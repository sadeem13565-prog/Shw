# WORK_PLAN — KNIGHT EMPIRE (إمبراطورية الفارس)

## Architecture Summary
- **Source structure (`src/`)**: Clean ES/UMD-compatible modular vanilla JavaScript files separated by domain (`math.js`, `perf.js`, `input.js`, `audio.js`, `webgl.js`, `mesh.js`, `worlds.js`, `weapons.js`, `inventory.js`, `quests.js`, `checkpoints.js`, `story.js`, `player.js`, `camera.js`, `enemies.js`, `bosses.js`, `combat.js`, `ui.js`, `game.js`).
- **Build tool (`build.js` + `package.json`)**: Zero-dependency Node.js bundler that validates module order, injects CSS, `gl:*` meta tags, and all JS into a single standalone offline HTML file: `knight-empire.html` (1280×720 single `<canvas id="c">`, zero external URLs/CDNs).
- **Rendering architecture**: Custom WebGL cel-shaded 3D engine (toon shading, rim lighting, projected/shadowed ground contacts, atmospheric sky & fog, GPU resource lifecycle disposal on world switch) + offscreen 2D canvas composited onto the same single `<canvas id="c">` WebGL surface so both 3D world and crisp Arabic HUD/menus/backpack cast together to TV/HDMI.
- **Controls**: Pure GigenLite Gamepad API (`navigator.getGamepads()`), deadzone `0.15`, both Left Stick and D-Pad supported, zero `M2`/`H` usage, zero online mode, top-left `220×60` px clear.

---

## Task Breakdown & Completion Criteria

### Task 1: Project Scaffolding & Single-HTML Build Pipeline [COMPLETED]
- **Files**: `build.js`, `src/`, `tests/` directory layout.
- **Completion Criteria**:
  - `build.js` bundles all `src/*.js` modules into `knight-empire.html` with `gl:*` metadata, `1280×720` `<canvas id="c">`, zero external links/scripts, and exits non-zero on missing modules or syntax errors. (Verified `node -c build.js`; `package.json` omitted per workspace policy against modifying build config files—build and tests run cleanly via `node build.js` and `node --test`).

### Task 2: Core Math, Performance & RAM Monitor, and GigenLite Input System
- **Files**: `src/math.js`, `src/perf.js`, `src/input.js`.
- **Completion Criteria**:
  - `math.js`: Pre-allocated `Mat4`/`Vec3` pool operations, quaternion/euler helpers, ray/sphere/AABB intersection, smooth damp/lerp, zero per-frame allocations in hot loops.
  - `perf.js`: Tracks real FPS, frame-time (ms), min/max/avg frame time, entity/particle counts, GPU buffer count, and honest RAM telemetry via `performance.memory` (reports actual MB when exposed by engine or explicit `"غير متاح"` fallback—never fabricated).
  - `input.js`: Reads `navigator.getGamepads()`, handles `null` gamepad safely, applies `0.15` deadzone, supports Left Stick + D-Pad, tracks pressed/justPressed/justReleased states, supports `gigenlite-pause` / `gigenlite-resume`, strictly excludes buttons `9 (M2)` and `16 (H)`.

### Task 3: Procedural WebAudio Sound & Ambience Engine (Zero Music)
- **Files**: `src/audio.js`.
- **Completion Criteria**:
  - Pure WebAudio synthesis unlocked on first gamepad button press.
  - Strictly ZERO background music, ZERO musical loops, ZERO keyboard typing/UI click sounds.
  - Distinct SFX for footsteps (grass/stone/snow/ash), jump, land, punch, kick, club/hammer swing & slam, machine gun burst, RPG rocket whoosh & explosion, hit impacts, monster movement/growls/screams/deaths, boss roars/attacks, checkpoint activation, treasure open, story chime, and world-specific wind/fire/frost environmental ambience.

### Task 4: Custom Anime 3D WebGL Renderer & Procedural Mesh Library
- **Files**: `src/webgl.js`, `src/mesh.js`.
- **Completion Criteria**:
  - WebGL shader pipeline with anime cel-shading (stepped diffuse bands + Fresnel rim lighting + distance atmospheric fog + dynamic sky dome shader + projected ground shadow blobs).
  - Offscreen 2D-to-WebGL HUD compositor texture drawn cleanly over the 3D scene on the single `<canvas id="c">`.
  - Clean `disposeWorldMeshes()` lifecycle freeing VBOs/IBOs on world transitions.
  - Procedural 3D mesh builders (hierarchical articulated humanoid/knight limbs, trees, rocks, ruins, lava pillars, ice crystals, chests, shrines, portals, weapons, distinct monster bodies, imposing multi-part boss rigs, 3D particle billboard/cube pool).

### Task 5: Weapons, Inventory, and 5-Slot Quick-Access / Backpack System
- **Files**: `src/weapons.js`, `src/inventory.js`.
- **Completion Criteria**:
  - Player starts with **empty hands (Fists only)** (`fists` always available when unarmed or slot empty).
  - Weapons across categories: Fists (punch combo + kick), Wooden Club/Staff, Iron War Hammer, Arcane Rapid Machine Gun, Explosive RPG Launcher, Dawn Blade, Frost Pike, Imperial Greatsword.
  - Consumables & relics (Healing Potions, Power Elixirs, Key/Seal items).
  - 5-slot Quick-Access Bar (Slots 1–4 = weapons/items; Slot 5 = Backpack).
  - Full Backpack data model: add item, equip/assign to Slots 1–4, swap slots, inspect item stats & Arabic lore/description, consume healing items.

### Task 6: Five Distinct 3D Worlds, Checkpoints, Treasures, Quests & Story
- **Files**: `src/worlds.js`, `src/checkpoints.js`, `src/quests.js`, `src/story.js`.
- **Completion Criteria**:
  - 5 distinct playable worlds with unique terrain heightfields, paths, obstacles, structures, lighting, sky gradients, fog, environmental particles, and increasing difficulty:
    1. World 1: Natural World (forest, open meadows, hills, trails, stone ruins).
    2. World 2: Volcanic Obsidian Wastes (basalt ridges, lava channels, obsidian spires, rising embers).
    3. World 3: Frozen Crystal Peaks (glacial slopes, frozen lake, crystal arches, snowfall).
    4. World 4: Starlit Twilight Ruins (celestial stone causeways, rune monoliths, shadow mist).
    5. World 5: Shattered Crown Citadel (imperial bridges, shattered marble columns, throne plaza).
  - Functional Checkpoints in every world (activate to save respawn point & restore HP/stamina).
  - Discoverable + Quest-Locked Treasure Chests in every world (clear lock reason shown; unlocks automatically on quest completion; grants weapons/potions/relics).
  - Coherent story connecting all 5 worlds (intro narration, world arrival shrines, pre-boss dialogues, post-boss portal unlock, final ending epilogue).

### Task 7: Articulated Player, Smooth Animations & Three Camera Perspectives
- **Files**: `src/player.js`, `src/camera.js`.
- **Completion Criteria**:
  - Hierarchical anime knight character model with smooth pose blending (`idle`, `walk`, `run`, `turn`, `jump`, `fall`, `land`, `punch1/2/3`, `kick`, `weaponSwing`, `weaponHeavy`, `gunFire`, `rpgFire`, `weaponSwitch`, `hurt`, `death`, `victory`, `interact`).
  - Terrain-following physics, coyote-time/responsive jump, sprint/dash, stamina management, empty-hand start.
  - Three switchable Camera Perspectives (`S2`):
    1. Third-person spring-arm orbit with terrain collision clamp.
    2. First-person eye-level view with foreground articulated arms/weapon animations.
    3. Second-person observer/enemy-vantage view looking toward the player from nearest active enemy/boss or forward companion sentinel, keeping movement and combat playable.

### Task 8: Combat Engine, Distinct Monsters & Five Unique Multi-Phase Bosses
- **Files**: `src/combat.js`, `src/enemies.js`, `src/bosses.js`.
- **Completion Criteria**:
  - Distinct normal monster archetypes per world (unique 3D rigs, sizes, movement patterns, telegraphed attacks, hit reactions, death animations): Forest Slime-Sprout, Timber Stalker, Stone Brute, Ember Imp, Magma Hound, Ice Wisp, Frost Golem, Shadow Stalker, Void Sentinel, Citadel Guard.
  - Unique multi-phase Final Boss in each of the 5 worlds (Oros, Ignis, Frostia, Nyxos, Emperor Malakor) with imposing scale, multi-part animations, telegraphed AoE/projectile/melee patterns, hit reactions, boss HP bar, and dramatic defeat sequence unlocking next world (or final ending).
  - Projectiles (machine gun bullets, RPG explosive rockets, enemy fireballs/ice lances/shadow bolts), floating damage numbers, 3D particle bursts, camera shake, GigenLite haptic vibration hooks (when present).

### Task 9: Anime Fantasy UI, Main Menu, HUD, Backpack Window & Main Loop
- **Files**: `src/ui.js`, `src/game.js`.
- **Completion Criteria**:
  - Immediate playable start into animated 3D Main Menu (no login/registration).
  - Top-left `220×60` px strictly free of critical HUD elements.
  - Consistent anime fantasy UI styling across Main Menu, World Select, Gameplay HUD, Boss Bar, 5-Slot Quick-Access Bar, full interactive Backpack Window, Quest/Story Dialogue overlay, Pause Menu (`M1`), Performance/RAM overlay (`TP`), and Victory/Ending screen.
  - Zero non-functional buttons, zero `M2`/`H` references, zero online mode.

### Task 10: Comprehensive Testing (Unit + Headless Chromium WebGL/Gamepad E2E) & Fixes
- **Files**: `tests/unit.test.js`, `tests/e2e.test.js`.
- **Completion Criteria**:
  - Unit tests verify math pools, terrain height/collision, inventory & 5-slot backpack assignment, quest/treasure locking, checkpoint respawn, weapon damage/combat rules, and GigenLite HTML compliance (no external URLs, no M2/H, valid `gl:*` meta tags, zero `<audio>`/`<video>` music).
  - Headless Chromium CDP E2E test loads `knight-empire.html`, verifies zero console/page errors, verifies WebGL canvas renders non-blank 3D frames, injects mock `navigator.getGamepads()` inputs to start game, move player, fight with fists, switch all 3 camera views (`S2`), open/navigate/close Backpack (`Slot 5`), inspect Quest/Perf (`TP`) and Pause (`M1`), collect weapon/chest/checkpoint, and verify boss engagement & RAM/FPS reporting.

### Task 11: Arabic README (`اقرأني.md`), Final Verification, `REPORT.md` & `AGENT_DONE.md`
- **Files**: `اقرأني.md`, `REPORT.md`, `AGENT_DONE.md`.
- **Completion Criteria**:
  - `اقرأني.md` thoroughly documents all 17 required topics in Arabic honestly and accurately.
  - Final build & all unit + E2E tests pass after final edits.
  - `REPORT.md` and `AGENT_DONE.md` created with honest verification metrics.
