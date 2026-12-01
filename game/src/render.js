// Every pixel the game draws: the night-field background, the lantern, the
// embers, the wraiths, the flare star, sparks, popups, the HUD (score across
// the top, wave on the left, lives in the top-right corner) and the title,
// wave-banner, pause and game-over screens. All art is canvas shapes.

import { VIEW, COLORS, EMBER, WRAITH, FLARE, BRAVE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stars, now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0d1330');
  g.addColorStop(0.55, COLORS.ink);
  g.addColorStop(1, '#120a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Faint dotted field grid, so motion reads at a glance.
  ctx.strokeStyle = 'rgba(120, 140, 255, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 80; x < VIEW.width; x += 80) { ctx.moveTo(x, VIEW.playTop); ctx.lineTo(x, VIEW.playBottom); }
  for (let y = VIEW.playTop + 56; y < VIEW.playBottom; y += 56) { ctx.moveTo(VIEW.playLeft, y); ctx.lineTo(VIEW.playRight, y); }
  ctx.stroke();

  // Twinkling stars.
  for (const s of stars) {
    const tw = 0.35 + 0.3 * Math.sin(now / 700 + s.phase);
    ctx.fillStyle = `rgba(190, 205, 255, ${tw.toFixed(3)})`;
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }

  // Soft vignette so the eye stays on the playfield.
  const v = ctx.createRadialGradient(640, 390, 260, 640, 390, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawEmber(ctx, ember, now) {
  const pulse = 1 + 0.14 * Math.sin(now / 1000 * EMBER.pulseHz * Math.PI * 2 + ember.phase);
  const r = ember.radius * pulse;
  const glow = ctx.createRadialGradient(ember.x, ember.y, 1, ember.x, ember.y, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 194, 61, 0.55)');
  glow.addColorStop(1, 'rgba(255, 194, 61, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.emberHot;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ember;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(ember.x - r * 0.22, ember.y - r * 0.22, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFlare(ctx, flare, now) {
  const pulse = 1 + 0.2 * Math.sin(now / 240 + flare.phase);
  const r = flare.radius * pulse;
  const glow = ctx.createRadialGradient(flare.x, flare.y, 1, flare.x, flare.y, r * 3.6);
  glow.addColorStop(0, 'rgba(125, 249, 255, 0.7)');
  glow.addColorStop(1, 'rgba(125, 249, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(flare.x, flare.y, r * 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.flare;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + now / 900;
    const rr = i % 2 === 0 ? r * 1.5 : r * 0.55;
    const x = flare.x + Math.cos(a) * rr;
    const y = flare.y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(flare.x, flare.y, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWraith(ctx, wraith, now, fleeing) {
  const r = wraith.radius;
  const bob = Math.sin(now / 300 + wraith.wobble) * 2;
  const cx = wraith.x;
  const cy = wraith.y + bob;
  const glowColor = fleeing ? 'rgba(125, 249, 255, 0.35)' : 'rgba(122, 79, 208, 0.5)';
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.6);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, 'rgba(122, 79, 208, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Spiky dark body.
  ctx.fillStyle = fleeing ? '#2a6f7a' : WRAITH.wraithDark;
  ctx.beginPath();
  for (let i = 0; i < wraith.spikes * 2; i++) {
    const a = (i / (wraith.spikes * 2)) * Math.PI * 2 + now / 1400;
    const rr = i % 2 === 0 ? r * 1.35 : r * 0.82;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = fleeing ? '#3f8f9e' : COLORS.wraith;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  // Two eyes that track the lantern.
  const lookX = Math.sign(wraith.vx || 1) * 2;
  const lookY = Math.sin(now / 500 + wraith.wobble) * 1.5;
  for (const side of [-1, 1]) {
    const ex = cx + side * r * 0.28 + lookX;
    const ey = cy - r * 0.12 + lookY;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fleeing ? '#0b1026' : COLORS.wraithEye;
    ctx.beginPath();
    ctx.arc(ex + lookX * 0.4, ey, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPlayer(ctx, player, now) {
  const invulnerable = now < player.invulnerableUntil;
  if (invulnerable && Math.floor(now / 90) % 2 === 0) return; // blink while safe
  const flareOn = now < player.flareUntil;

  // Lantern trail.
  for (let i = player.trail.length - 1; i >= 0; i--) {
    const t = player.trail[i];
    const fade = 1 - i / player.trail.length;
    ctx.fillStyle = flareOn
      ? `rgba(125, 249, 255, ${(fade * 0.28).toFixed(3)})`
      : `rgba(255, 194, 61, ${(fade * 0.3).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, player.radius * 0.55 * fade + 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const glowColor = flareOn ? '125, 249, 255' : '255, 194, 61';
  const glow = ctx.createRadialGradient(player.x, player.y, 4, player.x, player.y, 86);
  glow.addColorStop(0, `rgba(${glowColor}, 0.55)`);
  glow.addColorStop(1, `rgba(${glowColor}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 86, 0, Math.PI * 2);
  ctx.fill();

  // Little lantern: a warm glass bulb with a cap and a handle.
  const r = player.radius;
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(player.x, player.y - r * 0.95, r * 0.42, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(player.x - r * 0.42, player.y - r * 0.95, r * 0.84, r * 0.18);

  ctx.fillStyle = flareOn ? '#bffbff' : COLORS.lantern;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y, r * 0.78, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.lanternCore;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y, r * 0.5, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flame flicker inside the glass.
  const flick = 1 + 0.12 * Math.sin(now / 90) + 0.06 * Math.sin(now / 47);
  ctx.fillStyle = flareOn ? '#e8feff' : '#ffdf6b';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + r * 0.08, r * 0.22 * flick, r * 0.34 * flick, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(player.x - r * 0.62, player.y + r * 0.82, r * 1.24, r * 0.2);

  // Eyes looking where it flies.
  const ex = player.faceX * 3;
  const ey = player.faceY * 3;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#241a05';
    ctx.beginPath();
    ctx.arc(player.x + side * r * 0.26 + ex, player.y - r * 0.1 + ey, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, a);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * a + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawPopups(ctx, popups) {
  for (const p of popups) {
    const a = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(0, Math.min(1, a * 1.6));
    ctx.font = p.big ? '700 30px "Trebuchet MS", Verdana, sans-serif' : '700 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(5, 8, 24, 0.85)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

function drawLanternIcon(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = lit ? COLORS.ember : 'rgba(120, 125, 160, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : 'rgba(200, 200, 220, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#8a6d2f' : 'rgba(120, 125, 160, 0.5)';
  ctx.fillRect(-7, 9, 14, 3);
  ctx.restore();
}

// ---- HUD: score across the top, wave left, lives top-right ----

export function drawHud(ctx, state) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = 'rgba(255, 194, 61, 0.25)';
  ctx.fillRect(0, VIEW.hudHeight, VIEW.width, 2);

  ctx.textBaseline = 'middle';
  // Wave, top-left.
  ctx.textAlign = 'left';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('WAVE', 24, 18);
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(String(state.wave), 24, 42);
  // Ember quota progress under the wave.
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.ember;
  ctx.fillText(`EMBERS ${state.harvestedThisWave}/${state.waveQuota}`, 92, 46);

  // Score, dead centre at the top.
  ctx.textAlign = 'center';
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('SCORE', VIEW.width / 2, 15);
  ctx.font = '800 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 40);
  // Combo meter under the score.
  if (state.combo > 1) {
    const w = 150;
    const frac = state.comboTimerMs / 2600;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    roundRect(ctx, VIEW.width / 2 - w / 2, 58, w, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = COLORS.ember;
    roundRect(ctx, VIEW.width / 2 - w / 2, 58, w * Math.max(0, frac), 5, 2.5);
    ctx.fill();
    ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = COLORS.ember;
    ctx.fillText(`COMBO x${state.combo}`, VIEW.width / 2 + w / 2 + 12, 60);
  } else if (state.comboTimerMs > 0) {
    ctx.font = '700 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('chain embers to build a combo', VIEW.width / 2, 60);
  }

  // Lives in the top-right corner, as little lanterns; best score beside them.
  ctx.textAlign = 'right';
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('BEST', VIEW.width - 24, 16);
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(String(Math.max(state.best, state.score)).padStart(6, '0'), VIEW.width - 24, 38);
  for (let i = 0; i < 5; i++) {
    drawLanternIcon(ctx, VIEW.width - 34 - i * 26, 56, 0.85, i < state.lives);
  }
  ctx.textAlign = 'left';
  ctx.font = '700 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('LIVES', VIEW.width - 34 - 4 * 26 - 52, 56);

  // Flare timer bar when the flare burns.
  if (state.flareLeftMs > 0) {
    const w = 220;
    ctx.fillStyle = 'rgba(125, 249, 255, 0.25)';
    roundRect(ctx, VIEW.width / 2 - w / 2, VIEW.hudHeight + 8, w, 6, 3);
    ctx.fill();
    ctx.fillStyle = COLORS.flare;
    roundRect(ctx, VIEW.width / 2 - w / 2, VIEW.hudHeight + 8, w * (state.flareLeftMs / FLARE.durationMs), 6, 3);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '800 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = COLORS.flare;
    ctx.fillText('FLARE — TOUCH A WRAITH!', VIEW.width / 2, VIEW.hudHeight + 28);
  }
}

// ---- screens ----

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8, 11, 32, 0.88)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 194, 61, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTitle(ctx, state, now) {
  ctx.fillStyle = 'rgba(6, 8, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cx = VIEW.width / 2;
  panel(ctx, cx - 380, 118, 760, 470);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const bob = Math.sin(now / 600) * 4;
  ctx.font = '800 84px "Trebuchet MS", Verdana, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255, 138, 42, 0.9)';
  ctx.strokeText('EMBERLIGHT', cx, 208 + bob);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('EMBERLIGHT', cx, 208 + bob);

  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.ember;
  ctx.fillText('Harvest the glow. Dodge the dark.', cx, 268 + bob);

  ctx.font = '400 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText('Steer with WASD / arrows — or hold the mouse.', cx, 330);
  ctx.fillText('Gather embers to clear each wave.', cx, 360);
  ctx.fillText('Grab an ember beside a wraith for a BRAVE bonus.', cx, 390);
  ctx.fillText('Catch a flare star and the wraiths fear YOU.', cx, 420);

  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('3 lanterns. One rule: never let the dark touch your light.', cx, 466);

  const pulse = 0.65 + 0.35 * Math.sin(now / 350);
  ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = `rgba(255, 233, 168, ${pulse.toFixed(3)})`;
  ctx.fillText('CLICK OR PRESS ENTER TO PLAY', cx, 528);

  if (state.best > 0) {
    ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`BEST SCORE  ${String(state.best).padStart(6, '0')}`, cx, 566);
  }
  ctx.font = '400 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(154, 163, 209, 0.8)';
  ctx.fillText('M mute   ·   P pause   ·   R instant restart', cx, 668);
}

export function drawWaveBanner(ctx, state) {
  const cx = VIEW.width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 54px "Trebuchet MS", Verdana, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(5, 8, 24, 0.9)';
  ctx.strokeText(`WAVE ${state.wave}`, cx, 300);
  ctx.fillStyle = COLORS.ember;
  ctx.fillText(`WAVE ${state.wave}`, cx, 300);
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(state.wave === 1 ? 'harvest the embers' : `${state.waveQuota} embers — the dark grows faster`, cx, 348);
}

export function drawDeathToast(ctx, state) {
  if (!state.deathReason) return;
  const cx = VIEW.width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(5, 8, 24, 0.9)';
  ctx.strokeText(state.deathReason, cx, 180);
  ctx.fillStyle = COLORS.danger;
  ctx.fillText(state.deathReason, cx, 180);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(6, 8, 24, 0.7)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 56px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText('PAUSED', VIEW.width / 2, 330);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press P or click to keep playing', VIEW.width / 2, 388);
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const cx = VIEW.width / 2;
  panel(ctx, cx - 360, 128, 720, 452);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.danger;
  ctx.fillText('THE LIGHT FADES', cx, 178);
  ctx.font = '800 72px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText('GAME OVER', cx, 238);

  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('FINAL SCORE', cx, 306);
  ctx.font = '800 58px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.ember;
  ctx.fillText(String(state.score).padStart(6, '0'), cx, 352);

  ctx.font = '400 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`Wave ${state.wave}  ·  ${state.embersHarvested} embers harvested  ·  best combo x${state.bestCombo}`, cx, 414);
  if (state.score >= state.best && state.score > 0) {
    ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = COLORS.good;
    ctx.fillText('★ NEW BEST SCORE ★', cx, 452);
  }

  const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 350);
  ctx.font = '800 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = `rgba(255, 233, 168, ${pulse.toFixed(3)})`;
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', cx, 516);

  ctx.font = '400 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('the dark always comes back — so does your lantern', cx, 556);
}

export { BRAVE };
