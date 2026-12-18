import { describe, it, expect } from 'vitest';
import { Tower } from './Tower';
import { Vector2 } from './Vector';

describe('Tower.update', () => {
  it('ticks the FARM cooldown once per frame so the income interval matches config', () => {
    const farm = new Tower(new Vector2(0, 0), 'FARM');
    farm.cooldownTimer = 100;

    farm.update([]);

    expect(farm.cooldownTimer).toBe(99);
  });
});
