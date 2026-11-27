// Gobble Dash — shared tuning numbers and palette.
// Every distance in the game is measured in metres; the world scrolls in
// pixels at PX_PER_M pixels per metre. One file holds the numbers so the
// physics, the farmer AI and the screenshot staging all agree.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const PX_PER_M = 16;

export const GATE_M = 1800;
export const STAGE_ENDS = [600, 1200, GATE_M];
export const STAGE_NAMES = ['1 · THE FARMYARD', '2 · THE BARNYARD', '3 · THE KITCHEN'];
export const STAGE_TITLES = ['THE FARMYARD', 'THE BARNYARD', 'THE KITCHEN'];

// The turkey always runs forward; the player steers with jumps, sprint and
// hiding. Scroll speed in pixels per second, and metres per second follow
// from PX_PER_M, so the run to the woods gate takes about a minute and a half.
export const RUN_SPEED = 320;
export const SPRINT_SPEED = 440;
export const JUMP_VELOCITY = 950;
export const GRAVITY = 2100;
export const MAX_AIR_JUMPS = 1;

export const STAMINA_MAX = 100;
export const STAMINA_DRAIN = 26;
export const STAMINA_REGEN = 15;
export const HIDE_HOLD_SECONDS = 1.0;
export const HIDE_BONUS = 50;
export const STAGE_BONUS = 100;
export const CORN_POINTS = 25;
export const PUMPKIN_POINTS = 60;

export const LIVES_START = 3;
export const FARMER_START_GAP = 8;
export const FARMER_LUNGE_GAP = 3.2;
export const FARMER_GRAB_GAP = 0.7;
export const FARMER_CLOSE_RATE = 0.55;
export const FARMER_SPRINT_PUSH = 2.6;
export const FARMER_SEARCH_PUSH = 4.0;

export const PALETTE = {
  skyTop: '#ff9a3d',
  skyMid: '#ffc46b',
  skyLow: '#ffe3a1',
  kitchenWall: '#f7e8c9',
  kitchenFloor: '#b5773a',
  ground: '#8a5a2b',
  groundTop: '#a9743c',
  grass: '#7fae4e',
  darkPanel: 'rgba(43, 24, 8, 0.88)',
  darkChip: 'rgba(43, 24, 8, 0.82)',
  gold: '#ffc93c',
  goldDark: '#e8a100',
  cream: '#fff3d6',
  white: '#ffffff',
  red: '#d93a2b',
  green: '#58b368',
  brown: '#5b3a1e',
};

// Autumn sky for the farmyard and barnyard, warm cream for the kitchen, and
// a dark pine green for the woods the turkey escapes into.
export function stageSky(stage) {
  if (stage === 2) return { top: '#f7e8c9', mid: '#f2d9a4', low: '#e8c07a' };
  if (stage === 1) return { top: '#f97b2e', mid: '#ffa94d', low: '#ffd98a' };
  return { top: PALETTE.skyTop, mid: PALETTE.skyMid, low: PALETTE.skyLow };
}
