// Logical dimensions, survival tuning and four recipes; no screen-sized rules.
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const DAY = 75;
export const NIGHT = 45;
export const FONT = 'Georgia, "Times New Roman", serif';
export const PLAYER_SPEED = 155;
export const FIRE_RADIUS = 152;
export const RECIPES = { fire: { wood: 5, stone: 3 }, shelter: { wood: 8, fibre: 2 }, trap: { wood: 3, stone: 2 }, pyre: { wood: 10, stone: 5 } };
export const BUILD_NAMES = { fire: 'Campfire', shelter: 'Shelter', trap: 'Spike trap', pyre: 'Signal pyre' };
export const BUILD_RADIUS = { fire: 30, shelter: 48, trap: 25, pyre: 39 };
export const RESOURCE = {
  wood: { hits: 4, yield: 5, radius: 18, regrow: 145 },
  stone: { hits: 3, yield: 3, radius: 24, regrow: 170 },
  berry: { hits: 1, yield: 3, radius: 21, regrow: 65 },
  fibre: { hits: 2, yield: 3, radius: 16, regrow: 85 }
};
