import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GameEngine } from './GameEngine';
import { Enemy } from './Enemy';
import { Tower } from './Tower';
import { Vector2 } from './Vector';
import { MODS, applyCooldownMod } from './Mods';

const fakeCtx = (): CanvasRenderingContext2D =>
    new Proxy({}, { get: () => () => ({ addColorStop: () => {} }) }) as unknown as CanvasRenderingContext2D;
const fakeCanvas = () => ({ width: 0, height: 0, style: {}, getContext: fakeCtx }) as unknown as HTMLCanvasElement;

describe('GameEngine mods and rendering', () => {
    beforeEach(() => {
        vi.stubGlobal('window', { devicePixelRatio: 1, addEventListener: () => {}, removeEventListener: () => {} });
        vi.stubGlobal('document', { createElement: fakeCanvas });
        vi.stubGlobal('requestAnimationFrame', () => 0);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('applies ATTACK_SPEED to existing and newly placed towers alike', () => {
        const engine = new GameEngine(fakeCanvas(), [{ x: 0, y: 0 }, { x: 1, y: 1 }], 400, 300, () => {});
        engine.state.money = 10000;
        engine.placeTower(new Vector2(350, 50), 'BASIC');
        const baseCooldown = engine.towers[0].maxCooldown;
        const attackSpeed = MODS.find((m) => m.id === 'ATTACK_SPEED')!;

        engine.selectMod(attackSpeed);

        expect(engine.towers[0].maxCooldown).toBe(applyCooldownMod(baseCooldown, 1));
        engine.placeTower(new Vector2(50, 250), 'BASIC');
        expect(engine.towers[1].maxCooldown).toBe(applyCooldownMod(baseCooldown, 1));
        engine.destroy();
    });

    it('does not spawn particles from the render pass (e.g. laser beams while paused)', () => {
        const engine = new GameEngine(fakeCanvas(), [{ x: 0, y: 0 }, { x: 1, y: 1 }], 400, 300, () => {});
        const laser = new Tower(new Vector2(50, 50), 'LASER');
        const enemy = new Enemy('NORMAL', new Vector2(100, 50));
        enemy.setPath([new Vector2(100, 50), new Vector2(200, 50)]);
        engine.enemies.push(enemy);
        laser.targetId = enemy.id;
        engine.towers.push(laser);

        const before = engine.particles.length;
        (engine as unknown as { renderSystem: { draw: () => void } }).renderSystem.draw();

        expect(engine.particles.length).toBe(before);
        engine.destroy();
    });
});
