// GOBBLE RUN — hazards and pickups.
// One job: everything the turkey must dodge or collect — fences, hay bales,
// mud, crates, pitchforks, ovens, carving knives, pots — plus corn, feathers
// and pie. Spawning is seeded; collisions are pure functions of state.

import { WORLD, RUN, COLORS } from './config.js';
import { chance, pickFrom, range } from './random.js';

export const HAZARD = {
  FENCE: 'fence',
  HAY: 'hay',
  MUD: 'mud',
  CRATE: 'crate',
  PITCHFORK: 'pitchfork',
  LANTERN: 'lantern',
  OVEN: 'oven',
  KNIFE: 'knife',
  POT: 'pot',
};

export const PICKUP = {
  CORN: 'corn',
  FEATHER: 'feather',
  PIE: 'pie',
};

const STAGE_HAZARDS = [
  [HAZARD.FENCE, HAZARD.HAY, HAZARD.MUD],
  [HAZARD.CRATE, HAZARD.PITCHFORK, HAZARD.LANTERN, HAZARD.HAY],
  [HAZARD.OVEN, HAZARD.KNIFE, HAZARD.POT, HAZARD.CRATE],
];

// Jumpable: the turkey can clear it by jumping. Tall ones need a lane change.
export function isJumpable(kind) {
  return kind === HAZARD.FENCE || kind === HAZARD.MUD || kind === HAZARD.PITCHFORK;
}

export function hazardWidth(kind) {
  if (kind === HAZARD.OVEN) return 110;
  if (kind === HAZARD.HAY || kind === HAZARD.CRATE) return 70;
  if (kind === HAZARD.KNIFE) return 34;
  return 54;
}

export function createHazards() {
  return {
    items: [],
    pickups: [],
    nextSpawnAt: 600,
    spawnEvery: RUN.spawnEveryStart,
  };
}

export function spawnHazard(hazards, rng, stageIndex, distanceMeters) {
  const kinds = STAGE_HAZARDS[stageIndex];
  const kind = pickFrom(rng, kinds);
  // Fairness: never wall off all three lanes in the spawn band. If the two
  // lanes other than a candidate are already occupied near the right edge,
  // reuse an occupied lane so one lane always stays open.
  const bandLanes = new Set(
    hazards.items.filter((i) => i.x > 1000).map((i) => i.lane),
  );
  let lane = Math.floor(rng() * WORLD.laneCount);
  if (bandLanes.size >= 2 && !bandLanes.has(lane)) {
    lane = [...bandLanes][Math.floor(rng() * bandLanes.size)];
  }
  const item = {
    kind,
    lane,
    x: WORLD.width + 80,
    passed: false,
    w: hazardWidth(kind),
    // Knives fall: they start above their lane and drop.
    fallY: kind === HAZARD.KNIFE ? -40 : 0,
    fallSpeed: kind === HAZARD.KNIFE ? range(rng, 420, 560) : 0,
    swingT: range(rng, 0, Math.PI * 2),
    hit: false,
  };
  hazards.items.push(item);
  // A pickup sometimes rides a free lane.
  if (chance(rng, 0.45)) {
    const freeLanes = [0, 1, 2].filter((l) => l !== lane);
    const pickupKind = chance(rng, 0.08)
      ? PICKUP.PIE
      : chance(rng, 0.18)
        ? PICKUP.FEATHER
        : PICKUP.CORN;
    hazards.pickups.push({
      kind: pickupKind,
      lane: pickFrom(rng, freeLanes),
      x: WORLD.width + 80 + range(rng, 0, 120),
      taken: false,
    });
  }
  const t = Math.min(1, distanceMeters / WORLD.finishMeters);
  hazards.spawnEvery = RUN.spawnEveryStart + (RUN.spawnEveryEnd - RUN.spawnEveryStart) * t;
}

export function stepHazards(hazards, rng, stageIndex, distanceMeters, speed, dt) {
  hazards.nextSpawnAt -= speed * dt;
  if (hazards.nextSpawnAt <= 0) {
    spawnHazard(hazards, rng, stageIndex, distanceMeters);
    hazards.nextSpawnAt = hazards.spawnEvery * speed;
  }
  for (const item of hazards.items) {
    item.x -= speed * dt;
    if (item.kind === HAZARD.KNIFE) {
      item.fallY += item.fallSpeed * dt;
      const ground = WORLD.lanes[item.lane];
      if (item.fallY > ground - 30) item.fallY = ground - 30;
    }
    if (item.kind === HAZARD.LANTERN) item.swingT += dt * 2.4;
  }
  for (const p of hazards.pickups) p.x -= speed * dt;
  hazards.items = hazards.items.filter((i) => i.x > -160);
  hazards.pickups = hazards.pickups.filter((p) => p.x > -80);
}

export function nearHay(hazards, turkeyX) {
  return hazards.items.some(
    (i) => i.kind === HAZARD.HAY && Math.abs(i.x - turkeyX) < 90,
  );
}

// Returns { hit, mud } for the turkey this step.
// A turkey hidden in the hay is under cover: nothing hits it.
export function checkCollisions(hazards, turkey, turkeyX) {
  let hit = null;
  let mud = false;
  if (turkey.hidden) return { hit, mud };
  const ty = WORLD.lanes[turkey.lane] + turkey.y;
  for (const item of hazards.items) {
    if (item.hit || item.passed) continue;
    if (Math.abs(item.x - turkeyX) > item.w / 2 + 20) continue;
    if (item.lane !== turkey.lane) continue;
    if (item.kind === HAZARD.KNIFE) {
      // A falling knife only hits near the ground.
      if (item.fallY < WORLD.lanes[item.lane] - 90) continue;
    }
    if (isJumpable(item.kind) && turkey.jumping && ty < WORLD.lanes[item.lane] - 40) continue;
    if (item.kind === HAZARD.MUD) {
      mud = true;
      item.passed = true;
      continue;
    }
    item.hit = true;
    hit = item.kind;
    break;
  }
  return { hit, mud };
}

export function checkPickups(hazards, turkey, turkeyX) {
  const got = [];
  const ty = WORLD.lanes[turkey.lane] + turkey.y;
  for (const p of hazards.pickups) {
    if (p.taken) continue;
    if (p.lane !== turkey.lane) continue;
    if (Math.abs(p.x - turkeyX) > 44) continue;
    if (Math.abs(ty - WORLD.lanes[p.lane]) > 60) continue;
    p.taken = true;
    got.push(p.kind);
  }
  hazards.pickups = hazards.pickups.filter((p) => !p.taken);
  return got;
}

export function drawHazard(ctx, item) {
  const y = WORLD.lanes[item.lane];
  ctx.save();
  ctx.translate(item.x, y);
  if (item.kind === HAZARD.FENCE) {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(-27, -46, 8, 46);
    ctx.fillRect(19, -46, 8, 46);
    ctx.fillRect(-30, -44, 60, 8);
    ctx.fillRect(-30, -24, 60, 8);
  } else if (item.kind === HAZARD.HAY) {
    // A round straw bale: tall gold mound with straw arcs, so it reads as
    // a bale at small size and never as a corn coin.
    ctx.fillStyle = COLORS.hay;
    ctx.beginPath();
    ctx.ellipse(0, -26, 36, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -26, 36, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (const dy of [-36, -26, -16]) {
      ctx.beginPath();
      ctx.moveTo(-28, dy);
      ctx.quadraticCurveTo(0, dy + 8, 28, dy);
      ctx.stroke();
    }
  } else if (item.kind === HAZARD.MUD) {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -4, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === HAZARD.CRATE) {
    ctx.fillStyle = '#a4713a';
    ctx.fillRect(-26, -52, 52, 52);
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 4;
    ctx.strokeRect(-26, -52, 52, 52);
    ctx.beginPath();
    ctx.moveTo(-26, -52);
    ctx.lineTo(26, 0);
    ctx.moveTo(26, -52);
    ctx.lineTo(-26, 0);
    ctx.stroke();
  } else if (item.kind === HAZARD.PITCHFORK) {
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -58);
    ctx.stroke();
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx, -58);
      ctx.lineTo(dx, -74);
      ctx.stroke();
    }
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 10);
    ctx.stroke();
  } else if (item.kind === HAZARD.LANTERN) {
    const sway = Math.sin(item.swingT) * 14;
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(sway, -52);
    ctx.stroke();
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.arc(sway, -40, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(sway - 8, -56, 16, 6);
  } else if (item.kind === HAZARD.OVEN) {
    ctx.fillStyle = COLORS.oven;
    ctx.fillRect(-55, -92, 110, 92);
    ctx.fillStyle = '#2e2e36';
    ctx.fillRect(-44, -80, 88, 34);
    ctx.fillStyle = COLORS.ovenGlow;
    ctx.fillRect(-38, -74, 76, 22);
    ctx.fillStyle = '#dfe6ee';
    ctx.fillRect(-44, -38, 88, 6);
    ctx.fillStyle = '#ff5340';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('HOT!', -18, -58);
  } else if (item.kind === HAZARD.KNIFE) {
    ctx.save();
    ctx.translate(0, item.fallY - y);
    ctx.rotate(0.5);
    ctx.fillStyle = COLORS.knife;
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(6, -52);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.knifeHandle;
    ctx.fillRect(-8, -66, 16, 16);
    ctx.restore();
  } else if (item.kind === HAZARD.POT) {
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.ellipse(0, -16, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcf5a';
    ctx.beginPath();
    ctx.ellipse(-6, -30, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPickup(ctx, p) {
  const y = WORLD.lanes[p.lane];
  ctx.save();
  ctx.translate(p.x, y - 40);
  if (p.kind === PICKUP.CORN) {
    ctx.fillStyle = COLORS.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#7da05c';
    ctx.fillRect(-4, 18, 8, 10);
  } else if (p.kind === PICKUP.FEATHER) {
    ctx.fillStyle = COLORS.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 22, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === PICKUP.PIE) {
    ctx.fillStyle = COLORS.pie;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(16, 8);
    ctx.lineTo(0, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(-16, 8, 32, 6);
  }
  ctx.restore();
}
