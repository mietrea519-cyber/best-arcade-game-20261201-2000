// EMBERLIGHT bootstrap: size the canvas, start the game, and stage the four
// screenshot scenes the maker captures with ?shot=title|cover|action|over.
// The staged scenes are the game's own live states, set up through the same
// startRun the player drives — no separate rendering path.

import { createGame } from './game.js';
import { VIEW } from './config.js';

const canvas = document.getElementById('stage');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = createGame(canvas);
window.__emberlight = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

// Deterministic scene staging for the entry's screenshots.
if (shot === 'cover' || shot === 'action' || shot === 'over' || shot === 'title') {
  const state = game.state;
  if (shot === 'title') {
    state.best = Math.max(state.best, 1840);
  } else {
    game.startRun();
    state.waveBannerUntil = 0;
    if (shot === 'cover') {
      state.wave = 4;
      state.waveQuota = 15;
      state.harvestedThisWave = 9;
      state.score = 2340;
      state.combo = 5;
      state.comboTimerMs = 2100;
      state.bestCombo = 5;
      state.lives = 3;
      state.embersHarvested = 33;
      state.player.x = 640;
      state.player.y = 400;
      state.player.vx = 0;
      state.player.vy = 0;
      state.embers = [
        { x: 760, y: 330, radius: 13, phase: 0.4, driftAngle: 0.5, bornAt: performance.now() },
        { x: 520, y: 300, radius: 13, phase: 1.8, driftAngle: 2.1, bornAt: performance.now() },
        { x: 880, y: 470, radius: 13, phase: 2.6, driftAngle: 4.0, bornAt: performance.now() },
        { x: 430, y: 520, radius: 13, phase: 0.9, driftAngle: 1.2, bornAt: performance.now() },
        { x: 1020, y: 250, radius: 13, phase: 3.4, driftAngle: 5.1, bornAt: performance.now() },
        { x: 300, y: 200, radius: 13, phase: 5.0, driftAngle: 0.2, bornAt: performance.now() },
      ];
      state.wraiths = [
        { x: 1020, y: 180, vx: 0, vy: 0, radius: 19, speed: 148, wobble: 0.7, spikes: 8 },
        { x: 280, y: 180, vx: 0, vy: 0, radius: 19, speed: 148, wobble: 2.2, spikes: 9 },
        { x: 820, y: 120, vx: 0, vy: 0, radius: 19, speed: 148, wobble: 4.1, spikes: 7 },
        { x: 1080, y: 600, vx: 0, vy: 0, radius: 19, speed: 148, wobble: 1.1, spikes: 8 },
        { x: 240, y: 640, vx: 0, vy: 0, radius: 19, speed: 148, wobble: 5.3, spikes: 9 },
      ];
      state.flare = { x: 1130, y: 150, radius: 16, phase: 0.5, bornAt: performance.now() };
    } else if (shot === 'action') {
      state.wave = 6;
      state.waveQuota = 19;
      state.harvestedThisWave = 14;
      state.score = 5120;
      state.combo = 7;
      state.comboTimerMs = 1800;
      state.bestCombo = 7;
      state.lives = 2;
      state.embersHarvested = 61;
      state.player.x = 560;
      state.player.y = 380;
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.flareUntil = performance.now() + 3200;
      state.flareLeftMs = 3200;
      state.embers = [
        { x: 700, y: 300, radius: 13, phase: 1.1, driftAngle: 0.9, bornAt: performance.now() },
        { x: 420, y: 470, radius: 13, phase: 2.0, driftAngle: 3.3, bornAt: performance.now() },
        { x: 960, y: 520, radius: 13, phase: 0.2, driftAngle: 1.7, bornAt: performance.now() },
        { x: 1080, y: 300, radius: 13, phase: 4.4, driftAngle: 2.8, bornAt: performance.now() },
      ];
      state.wraiths = [
        { x: 820, y: 420, vx: 0, vy: 0, radius: 19, speed: 174, wobble: 0.3, spikes: 8 },
        { x: 340, y: 300, vx: 0, vy: 0, radius: 19, speed: 174, wobble: 2.9, spikes: 9 },
        { x: 900, y: 180, vx: 0, vy: 0, radius: 19, speed: 174, wobble: 5.0, spikes: 7 },
        { x: 200, y: 560, vx: 0, vy: 0, radius: 19, speed: 174, wobble: 1.6, spikes: 8 },
      ];
    } else if (shot === 'over') {
      state.score = 2460;
      state.best = 1840;
      state.wave = 5;
      state.waveQuota = 17;
      state.harvestedThisWave = 6;
      state.embersHarvested = 41;
      state.bestCombo = 6;
      state.lives = 0;
      state.mode = 'over';
    }
  }
}
