// GOBBLE RUN — tuning and world constants.
// One job: every number the game balances on lives here, so a sweep can
// retune the game without touching the model.

export const WORLD = {
  width: 1280,
  height: 720,
  groundY: 560,
  lanes: [430, 500, 570],
  laneCount: 3,
  pxPerMeter: 50,
  finishMeters: 900,
};

export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: '#f7a84b', skyTop: '#f9c46b', ground: '#8a5a2b', grass: '#7da05c' },
  { name: 'BARN', from: 300, sky: '#e07b39', skyTop: '#c96a2e', ground: '#6e4520', grass: '#6b7a45' },
  { name: 'KITCHEN', from: 600, sky: '#a03d2d', skyTop: '#7d2e22', ground: '#5a3a28', grass: '#8a6a4a' },
];

export const TURKEY = {
  x: 340,
  startGap: 12,
  maxGap: 20,
  lives: 3,
  jumpVelocity: -880,
  gravity: 2200,
  laneChangeTime: 0.14,
  invulnerableTime: 1.2,
};

export const FARMER = {
  searchEvery: 25,
  searchTime: 3,
  cornerEvery: 20,
  cornerTime: 4,
  chaseCloseRate: 1.2,
  chaseOpenRate: 0.8,
  cornerCloseRate: 2.0,
  searchSpotPenalty: 1.5,
  hideBonus: 2.0,
};

export const RUN = {
  startSpeed: 260,
  speedPer100m: 8,
  maxSpeed: 430,
  spawnEveryStart: 1.35,
  spawnEveryEnd: 0.95,
  stumbleGapLoss: 3,
  mudGapLoss: 1,
  cornScore: 100,
  cornGapBonus: 0.5,
  featherTime: 3,
};

export const COLORS = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#c96a2e',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#f2a541',
  farmerShirt: '#3d6fb4',
  farmerOveralls: '#2e4a6b',
  farmerHat: '#e8c95a',
  farmerSkin: '#e8b98a',
  hay: '#e8c95a',
  hayDark: '#c9a83d',
  oven: '#4a4a52',
  ovenGlow: '#ff7b2e',
  knife: '#dfe6ee',
  knifeHandle: '#5a2e1a',
  corn: '#ffd94a',
  feather: '#f2e6ff',
  pie: '#e07b39',
  hudBg: 'rgba(20, 12, 6, 0.62)',
  hudText: '#fff3d6',
  alert: '#ff5340',
  ok: '#7ddb6a',
};
