// The things that live in the playfield: the lantern you steer, the embers you
// harvest, the wraiths that hunt you, the rare flare star, plus sparks and the
// floating score popups. No drawing here — render.js draws everything.

import { VIEW, PLAYER, EMBER, WRAITH, FLARE, BRAVE } from './config.js';

export function createPlayer() {
  return {
    x: VIEW.width / 2,
    y: (VIEW.height + VIEW.playTop) / 2,
    vx: 0,
    vy: 0,
    radius: PLAYER.radius,
    faceX: 0,
    faceY: -1,
    invulnerableUntil: 0,
    flareUntil: 0,
    trail: [],
  };
}

export function steerPlayer(player, input, dt, now) {
  const keys = input.steerVector();
  let ax = 0;
  let ay = 0;
  if (keys) {
    ax = keys.x * PLAYER.accel;
    ay = keys.y * PLAYER.accel;
  } else if (input.mouse.down && input.mouse.inside) {
    // Mouse steering: accelerate toward the pointer, easing off when close.
    const dx = input.mouse.x - player.x;
    const dy = input.mouse.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 12) {
      const pull = Math.min(1, dist / 160);
      ax = (dx / dist) * PLAYER.accel * pull;
      ay = (dy / dist) * PLAYER.accel * pull;
    }
  }
  player.vx += ax * dt;
  player.vy += ay * dt;
  // Friction, applied as an exponential decay so stops feel snappy.
  const damp = Math.exp(-PLAYER.friction * dt);
  player.vx *= damp;
  player.vy *= damp;
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > PLAYER.maxSpeed) {
    player.vx = (player.vx / speed) * PLAYER.maxSpeed;
    player.vy = (player.vy / speed) * PLAYER.maxSpeed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(VIEW.playLeft + player.radius, Math.min(VIEW.playRight - player.radius, player.x));
  player.y = Math.max(VIEW.playTop + player.radius, Math.min(VIEW.playBottom - player.radius, player.y));
  if (speed > 40) {
    player.faceX = player.vx / speed;
    player.faceY = player.vy / speed;
  }
  player.trail.unshift({ x: player.x, y: player.y, t: now });
  if (player.trail.length > PLAYER.trailLength) player.trail.pop();
}

export function spawnEmber(rng, avoid) {
  for (let tries = 0; tries < 24; tries++) {
    const x = rng.range(VIEW.playLeft + 40, VIEW.playRight - 40);
    const y = rng.range(VIEW.playTop + 40, VIEW.playBottom - 40);
    if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < 120) continue;
    return {
      x, y,
      radius: EMBER.radius,
      phase: rng.range(0, Math.PI * 2),
      driftAngle: rng.angle(),
      bornAt: performance.now(),
    };
  }
  return {
    x: rng.range(VIEW.playLeft + 60, VIEW.playRight - 60),
    y: rng.range(VIEW.playTop + 60, VIEW.playBottom - 60),
    radius: EMBER.radius,
    phase: 0,
    driftAngle: 0,
    bornAt: performance.now(),
  };
}

export function driftEmber(ember, dt, now) {
  ember.x += Math.cos(ember.driftAngle) * EMBER.driftSpeed * dt;
  ember.y += Math.sin(ember.driftAngle) * EMBER.driftSpeed * dt;
  if (ember.x < VIEW.playLeft + ember.radius || ember.x > VIEW.playRight - ember.radius) {
    ember.driftAngle = Math.PI - ember.driftAngle;
  }
  if (ember.y < VIEW.playTop + ember.radius || ember.y > VIEW.playBottom - ember.radius) {
    ember.driftAngle = -ember.driftAngle;
  }
  ember.x = Math.max(VIEW.playLeft + ember.radius, Math.min(VIEW.playRight - ember.radius, ember.x));
  ember.y = Math.max(VIEW.playTop + ember.radius, Math.min(VIEW.playBottom - ember.radius, ember.y));
  void now;
}

export function spawnWraith(rng, wave, player) {
  // Wraiths slip in from a random edge, never on top of the player.
  const side = rng.int(0, 3);
  let x;
  let y;
  if (side === 0) { x = rng.range(VIEW.playLeft, VIEW.playRight); y = VIEW.playTop + WRAITH.spawnMargin; }
  else if (side === 1) { x = rng.range(VIEW.playLeft, VIEW.playRight); y = VIEW.playBottom - WRAITH.spawnMargin; }
  else if (side === 2) { x = VIEW.playLeft + WRAITH.spawnMargin; y = rng.range(VIEW.playTop, VIEW.playBottom); }
  else { x = VIEW.playRight - WRAITH.spawnMargin; y = rng.range(VIEW.playTop, VIEW.playBottom); }
  if (Math.hypot(x - player.x, y - player.y) < 260) {
    x = VIEW.playLeft + WRAITH.spawnMargin;
    y = VIEW.playTop + WRAITH.spawnMargin;
  }
  return {
    x, y,
    vx: 0,
    vy: 0,
    radius: WRAITH.radius,
    speed: Math.min(WRAITH.baseSpeed + wave * WRAITH.speedPerWave, WRAITH.maxSpeed),
    wobble: rng.range(0, Math.PI * 2),
    spikes: rng.int(7, 10),
  };
}

export function huntWraith(wraith, player, dt, now, flareOn) {
  // Steer toward the player (or away, while the flare burns), with a wobble
  // so the pack never moves in a single readable line.
  let dx = player.x - wraith.x;
  let dy = player.y - wraith.y;
  if (flareOn) { dx = -dx; dy = -dy; }
  const dist = Math.hypot(dx, dy) || 1;
  const wob = Math.sin(now / 1000 * WRAITH.wobbleHz * Math.PI * 2 + wraith.wobble) * 0.55;
  const px = -dy / dist;
  const py = dx / dist;
  const tx = (dx / dist + px * wob) * wraith.speed;
  const ty = (dy / dist + py * wob) * wraith.speed;
  const k = 1 - Math.exp(-WRAITH.turnRate * dt);
  wraith.vx += (tx - wraith.vx) * k;
  wraith.vy += (ty - wraith.vy) * k;
  wraith.x += wraith.vx * dt;
  wraith.y += wraith.vy * dt;
  wraith.x = Math.max(VIEW.playLeft + wraith.radius, Math.min(VIEW.playRight - wraith.radius, wraith.x));
  wraith.y = Math.max(VIEW.playTop + wraith.radius, Math.min(VIEW.playBottom - wraith.radius, wraith.y));
}

export function spawnFlare(rng) {
  return {
    x: rng.range(VIEW.playLeft + 70, VIEW.playRight - 70),
    y: rng.range(VIEW.playTop + 70, VIEW.playBottom - 70),
    radius: FLARE.radius,
    phase: rng.range(0, Math.PI * 2),
    bornAt: performance.now(),
  };
}

export function nearestWraithDistance(x, y, wraiths) {
  let best = Infinity;
  for (const w of wraiths) best = Math.min(best, Math.hypot(w.x - x, w.y - y));
  return best;
}

export function isBraveGrab(ember, wraiths) {
  return nearestWraithDistance(ember.x, ember.y, wraiths) <= BRAVE.dangerRadius;
}

// ---- sparks and floating text ----

export function createParticles() {
  return [];
}

export function burst(particles, x, y, color, count, speed = 180) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.3 + Math.random() * 0.9);
    particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.45 + Math.random() * 0.4,
      age: 0,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-2.4 * dt);
    p.vy *= Math.exp(-2.4 * dt);
  }
}

export function createPopups() {
  return [];
}

export function addPopup(popups, x, y, text, color, big = false) {
  popups.push({ x, y, text, color, age: 0, life: big ? 1.15 : 0.85, big });
}

export function updatePopups(popups, dt) {
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    p.age += dt;
    p.y -= 42 * dt;
    if (p.age >= p.life) popups.splice(i, 1);
  }
}
