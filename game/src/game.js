// The game itself: states (title / playing / paused / over), the frame loop,
// scoring and combos, waves, collisions and the reason every death shows.
// Rendering lives in render.js; entities live in entities.js.

import { VIEW, EMBER, WRAITH, BRAVE, FLARE, LIVES, waveQuota, wraithCount } from './config.js';
import { makeRng } from './rng.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import {
  createPlayer, steerPlayer, spawnEmber, driftEmber, spawnWraith, huntWraith,
  spawnFlare, isBraveGrab, createParticles, burst, updateParticles,
  createPopups, addPopup, updatePopups,
} from './entities.js';
import {
  drawBackground, drawEmber, drawFlare, drawWraith, drawPlayer,
  drawParticles, drawPopups, drawHud, drawTitle, drawWaveBanner,
  drawDeathToast, drawPaused, drawGameOver,
} from './render.js';

const BEST_KEY = 'emberlight-best';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const sounds = createSoundBank();
  const rng = makeRng();
  const particles = createParticles();
  const popups = createPopups();

  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rng.range(0, VIEW.width),
      y: rng.range(VIEW.playTop, VIEW.height),
      size: rng.range(1, 2.6),
      phase: rng.range(0, Math.PI * 2),
    });
  }

  const state = {
    mode: 'title', // title | playing | paused | over
    score: 0,
    best: Number(window.localStorage?.getItem(BEST_KEY) || 0) || 0,
    lives: LIVES.start,
    wave: 1,
    waveQuota: waveQuota(1),
    harvestedThisWave: 0,
    embersHarvested: 0,
    combo: 0,
    comboTimerMs: 0,
    bestCombo: 0,
    flareLeftMs: 0,
    deathReason: '',
    deathAt: 0,
    waveBannerUntil: 0,
    shakeUntil: 0,
    shakePower: 0,
    player: createPlayer(),
    embers: [],
    wraiths: [],
    flare: null,
    flareSpawnAt: 0,
    lastFrame: 0,
  };

  function saveBest() {
    if (state.score > state.best) {
      state.best = state.score;
      try { window.localStorage?.setItem(BEST_KEY, String(state.best)); } catch { /* private mode */ }
    }
  }

  function seedField() {
    state.embers = [];
    for (let i = 0; i < 6; i++) state.embers.push(spawnEmber(rng, state.player));
    state.wraiths = [];
    for (let i = 0; i < wraithCount(state.wave); i++) state.wraiths.push(spawnWraith(rng, state.wave, state.player));
    state.flare = null;
    state.flareSpawnAt = performance.now() + FLARE.spawnEveryMs;
  }

  function startRun() {
    state.score = 0;
    state.lives = LIVES.start;
    state.wave = 1;
    state.waveQuota = waveQuota(1);
    state.harvestedThisWave = 0;
    state.embersHarvested = 0;
    state.combo = 0;
    state.comboTimerMs = 0;
    state.bestCombo = 0;
    state.flareLeftMs = 0;
    state.deathReason = '';
    state.player = createPlayer();
    particles.length = 0;
    popups.length = 0;
    seedField();
    state.mode = 'playing';
    state.waveBannerUntil = performance.now() + 1600;
  }

  function nextWave() {
    state.wave += 1;
    state.waveQuota = waveQuota(state.wave);
    state.harvestedThisWave = 0;
    state.combo = 0;
    state.comboTimerMs = 0;
    sounds.waveClear();
    addPopup(popups, VIEW.width / 2, 420, `WAVE ${state.wave} CLEARED — BONUS +${100 * state.wave}`, '#7dff9e', true);
    state.score += 100 * state.wave;
    if (state.wave % LIVES.bonusEveryWave === 0 && state.lives < LIVES.max) {
      state.lives += 1;
      addPopup(popups, VIEW.width / 2, 460, '+1 LANTERN', '#ffe9a8', true);
    }
    seedField();
    state.waveBannerUntil = performance.now() + 1600;
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.combo = 0;
    state.comboTimerMs = 0;
    state.deathReason = reason;
    state.deathAt = performance.now();
    state.shakeUntil = performance.now() + 320;
    state.shakePower = 10;
    burst(particles, state.player.x, state.player.y, '#ff4d6d', 34, 260);
    sounds.hit();
    if (state.lives <= 0) {
      state.mode = 'over';
      saveBest();
      sounds.gameOver();
      return;
    }
    state.player.invulnerableUntil = performance.now() + 1800;
    // Scatter the pack so the respawn is survivable and fair.
    state.wraiths = state.wraiths.filter((w) => Math.hypot(w.x - state.player.x, w.y - state.player.y) > 320);
    while (state.wraiths.length < wraithCount(state.wave)) {
      state.wraiths.push(spawnWraith(rng, state.wave, state.player));
    }
  }

  function harvestEmber(ember, index) {
    const now = performance.now();
    const brave = isBraveGrab(ember, state.wraiths);
    state.combo = state.comboTimerMs > 0 ? Math.min(state.combo + 1, EMBER.maxCombo) : 1;
    state.comboTimerMs = EMBER.comboWindowMs;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    let gained = EMBER.baseScore * state.combo;
    if (brave) gained += BRAVE.bonusPerWave * state.wave;
    state.score += gained;
    state.embersHarvested += 1;
    state.harvestedThisWave += 1;
    burst(particles, ember.x, ember.y, '#ffc23d', brave ? 26 : 14, brave ? 260 : 170);
    addPopup(
      popups, ember.x, ember.y - 18,
      brave ? `BRAVE +${gained}` : `+${gained}`,
      brave ? '#ff8a2a' : '#ffe9a8',
      brave,
    );
    if (brave) sounds.brave(); else sounds.pickup(state.combo);
    state.embers.splice(index, 1);
    state.embers.push(spawnEmber(rng, state.player));
    if (state.harvestedThisWave >= state.waveQuota) nextWave();
  }

  function updatePlaying(dt, now) {
    const player = state.player;
    steerPlayer(player, input, dt, now);

    if (state.comboTimerMs > 0) {
      state.comboTimerMs -= dt * 1000;
      if (state.comboTimerMs <= 0) { state.comboTimerMs = 0; state.combo = 0; }
    }
    if (state.flareLeftMs > 0) state.flareLeftMs -= dt * 1000;

    for (const ember of state.embers) driftEmber(ember, dt, now);
    const flareOn = now < player.flareUntil;
    for (const w of state.wraiths) huntWraith(w, player, dt, now, flareOn);

    if (!state.flare && now >= state.flareSpawnAt) {
      state.flare = spawnFlare(rng);
    }
    if (state.flare) {
      const d = Math.hypot(player.x - state.flare.x, player.y - state.flare.y);
      if (d < player.radius + state.flare.radius + 4) {
        player.flareUntil = now + FLARE.durationMs;
        state.flareLeftMs = FLARE.durationMs;
        burst(particles, state.flare.x, state.flare.y, '#7df9ff', 30, 280);
        addPopup(popups, player.x, player.y - 30, 'FLARE!', '#7df9ff', true);
        sounds.flare();
        state.flare = null;
        state.flareSpawnAt = now + FLARE.spawnEveryMs;
      }
    }

    // Ember pickups.
    for (let i = state.embers.length - 1; i >= 0; i--) {
      const e = state.embers[i];
      if (Math.hypot(player.x - e.x, player.y - e.y) < player.radius + e.radius - 4) {
        harvestEmber(e, i);
        if (state.mode !== 'playing') return;
      }
    }

    // Wraith contact: the one way to die, and the reason is always named.
    if (now >= player.invulnerableUntil) {
      for (let i = state.wraiths.length - 1; i >= 0; i--) {
        const w = state.wraiths[i];
        if (Math.hypot(player.x - w.x, player.y - w.y) < player.radius + w.radius - 8) {
          if (flareOn) {
            burst(particles, w.x, w.y, '#7df9ff', 30, 300);
            addPopup(popups, w.x, w.y - 20, `+${FLARE.wraithScore}`, '#7df9ff', true);
            state.score += FLARE.wraithScore;
            sounds.wraithPop();
            state.wraiths.splice(i, 1);
            state.wraiths.push(spawnWraith(rng, state.wave, player));
          } else {
            loseLife('The dark caught your light!');
            return;
          }
        }
      }
    }

    updateParticles(particles, dt);
    updatePopups(popups, dt);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - state.lastFrame) / 1000 || 0.016);
    state.lastFrame = now;

    if (input.wasPressed('mute')) sounds.toggleMute();
    if (input.wasPressed('restart') && state.mode !== 'title') {
      sounds.click();
      startRun();
    }

    if (state.mode === 'title') {
      if (input.wasPressed('confirm') || input.mouse.clicked) {
        sounds.unlock();
        sounds.click();
        startRun();
      }
      // The title screen stays alive behind the panel: embers drift, wraiths prowl.
      for (const e of state.embers) driftEmber(e, dt, now);
      for (const w of state.wraiths) huntWraith(w, state.player, dt, now, false);
      updateParticles(particles, dt);
      updatePopups(popups, dt);
    } else if (state.mode === 'playing') {
      if (input.wasPressed('pause')) {
        state.mode = 'paused';
        sounds.click();
      } else {
        updatePlaying(dt, now);
      }
    } else if (state.mode === 'paused') {
      if (input.wasPressed('pause') || input.mouse.clicked) {
        state.mode = 'playing';
        sounds.click();
      }
    } else if (state.mode === 'over') {
      if (input.wasPressed('confirm') || input.mouse.clicked) {
        sounds.click();
        startRun();
      }
      updateParticles(particles, dt);
      updatePopups(popups, dt);
    }

    // ---- draw ----
    ctx.save();
    if (now < state.shakeUntil) {
      const s = state.shakePower * (state.shakeUntil - now) / 320;
      ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
    }
    drawBackground(ctx, stars, now);
    const flareOn = now < state.player.flareUntil;
    for (const e of state.embers) drawEmber(ctx, e, now);
    if (state.flare) drawFlare(ctx, state.flare, now);
    for (const w of state.wraiths) drawWraith(ctx, w, now, flareOn);
    if (state.mode !== 'title') drawPlayer(ctx, state.player, now);
    drawParticles(ctx, particles);
    drawPopups(ctx, popups);
    drawHud(ctx, {
      score: state.score,
      best: state.best,
      lives: state.lives,
      wave: state.wave,
      waveQuota: state.waveQuota,
      harvestedThisWave: state.harvestedThisWave,
      combo: state.combo,
      comboTimerMs: state.comboTimerMs,
      flareLeftMs: state.mode === 'playing' ? Math.max(0, state.flareLeftMs) : 0,
    });
    if (state.mode === 'title') drawTitle(ctx, state, now);
    else if (state.mode === 'playing' && now < state.waveBannerUntil) drawWaveBanner(ctx, state);
    else if (state.mode === 'playing' && now - state.deathAt < 1600 && state.deathReason) drawDeathToast(ctx, state);
    else if (state.mode === 'paused') drawPaused(ctx);
    else if (state.mode === 'over') drawGameOver(ctx, state);
    ctx.restore();

    input.endFrame();
    requestAnimationFrame(frame);
  }

  // Title screen ambience: a few embers and wraiths already on the field.
  state.embers = [spawnEmber(rng, state.player), spawnEmber(rng, state.player), spawnEmber(rng, state.player)];
  state.wraiths = [spawnWraith(rng, 1, state.player), spawnWraith(rng, 1, state.player)];
  requestAnimationFrame((now) => { state.lastFrame = now; requestAnimationFrame(frame); });

  // A small handle for automated play-testing (and nothing else): read-only
  // state plus the same start/restart the keys drive.
  return {
    state,
    startRun,
    sounds,
    input,
  };
}
