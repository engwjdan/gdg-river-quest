# GDG River Quest – DevFest 2026

3D river-crossing educational adventure for GDG on Campus – Al-Aqsa University.

## Features (Steps 1–5 Complete)
- **3D World & Character**: Articulated 3D adventurer with 5 selectable/unlockable skins, animated flowing river, detailed islands & bridges, and the futuristic Al-Aqsa University campus with a waving Palestinian flag and official GDG/DevFest branding.
- **3 Distinct Stages & 90 Arabic Tech Questions**: Stage 1 (20 beginner), Stage 2 (30 intermediate with moving platforms/obstacles), Stage 3 (40 advanced with bonus island & final bridge to Al-Aqsa University).
- **Sub-stepped Physics**: Reliable landing, jump buffering, coyote time, moving platform carry, and Edit mode platform dragging.
- **Rewards & Arabic RTL Screens**: Coins, stars, treasure chests, 6 achievements/badges, Welcome, Registration, Character Selection, Instructions, Profile, Achievements, Pause, Game-Over, and Cinematic Victory Celebration (`"من غزة نعبر التحديات... وبالعلم نصنع المستقبل"`).
- **Global Leaderboard & DevFest Projector Mode** (`src/competition.js`): Real Top 10 leaderboard via `lib.addPlayerScoreToLeaderboard` / `lib.getTopNEntriesFromLeaderboard` (`persistent_storage_config` in `game_config.json`), duplicate submission guard, cloud vs local sync indicators, competition status (`waiting` / `active` / `paused` / `finished`), and a separate full-screen Projector Mode with live countdown timer.
- **Professional Audio System** (`src/audio.js`): 5 generated music tracks (Welcome, Stages 1–3, Victory) + 10 generated SFX (jump, land, coin, star, chest, correct, wrong, unlock, splash, stage clear), autoplay-safe unlock, independent Music/SFX toggles, volume sliders, and Mute All.

## Platform Notes
- Runs on Astrocade's built-in global leaderboard and per-user cloud save (`lib.saveUserGameState` / `lib.getUserGameState`) with `localStorage` fallback for offline resilience. Separate Firebase servers, organizer login portals, and live room-code multiplayer are outside the sandboxed game runtime.

## Tests
Run `node tests/physics.test.mjs && node tests/game.test.mjs`.
