import * as Phaser from 'phaser';
import { session } from '../core/session';
import { finishChallenge } from '../core/flow';
/** Hard time cap for the whole challenge. */
const TOTAL_MS = 40000;
const START_LENGTH = 3;
const FLASH_MS = 450;
const GAP_MS = 200;
/** Longest sequence that gives a score of 100. */
const FULL_SCORE_LENGTH = 8;

const GRID = 3;
const TILE = 150;
const TILE_GAP = 20;

const COLOR_IDLE = 0x24394d;
const COLOR_LIT = 0xff4655;
const COLOR_GOOD = 0x1fd17a;
const COLOR_BAD = 0xffb703;

type Phase = 'showing' | 'input' | 'feedback';

export class MemoryScene extends Phaser.Scene {
    private tiles: Phaser.GameObjects.Rectangle[] = [];
    private sequence: number[] = [];
    private inputIndex = 0;
    private longest = 0;
    private elapsedMs = 0;
    private finished = false;
    private phase: Phase = 'feedback';
    private infoText!: Phaser.GameObjects.Text;
    private lengthText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;

    constructor() {
        super('MemoryScene');
    }

    create(): void {
        const { width } = this.scale;
        this.tiles = [];
        this.sequence = [];
        this.inputIndex = 0;
        this.longest = 0;
        this.finished = false;
        this.elapsedMs = 0;

        this.lengthText = this.add.text(24, 20, '', { fontSize: '36px', color: '#ffffff' });
        this.timerText = this.add
            .text(width - 24, 20, '40', { fontSize: '36px', color: '#ff4655' })
            .setOrigin(1, 0);
        this.infoText = this.add
            .text(width / 2, 95, '', { fontSize: '34px', color: '#cfd8dc' })
            .setOrigin(0.5);

        const gridSize = GRID * TILE + (GRID - 1) * TILE_GAP;
        const left = (width - gridSize) / 2 + TILE / 2;
        const top = 150 + TILE / 2;
        for (let i = 0; i < GRID * GRID; i++) {
            const col = i % GRID;
            const row = Math.floor(i / GRID);
            const tile = this.add
                .rectangle(
                    left + col * (TILE + TILE_GAP),
                    top + row * (TILE + TILE_GAP),
                    TILE,
                    TILE,
                    COLOR_IDLE,
                )
                .setInteractive({ useHandCursor: true });
            tile.on('pointerdown', () => this.onTileClick(i));
            this.tiles.push(tile);
        }

        // Start with a sequence one shorter, because startLevel adds a tile.
        for (let i = 0; i < START_LENGTH - 1; i++) {
            this.sequence.push(Phaser.Math.Between(0, GRID * GRID - 1));
        }
        this.startLevel();
    }

    update(_time: number, delta: number): void {
        if (this.finished) return;
        this.elapsedMs += delta;
        const left = TOTAL_MS - this.elapsedMs;
        if (left <= 0) {
            this.endRound();
            return;
        }
        this.timerText.setText(String(Math.ceil(left / 1000)));
    }

    private startLevel(): void {
        if (this.finished) return;
        this.sequence.push(Phaser.Math.Between(0, GRID * GRID - 1));
        this.inputIndex = 0;
        this.phase = 'showing';
        this.lengthText.setText(`Sequence: ${this.sequence.length}`);
        this.infoText.setText('Watch carefully...');

        const step = FLASH_MS + GAP_MS;
        this.sequence.forEach((tileIndex, n) => {
            this.time.delayedCall(500 + n * step, () => this.flash(tileIndex, COLOR_LIT, FLASH_MS));
        });
        this.time.delayedCall(500 + this.sequence.length * step, () => {
            if (this.finished) return;
            this.phase = 'input';
            this.infoText.setText('Your turn - repeat the sequence');
        });
    }

    private flash(index: number, color: number, ms: number): void {
        if (this.finished) return;
        const tile = this.tiles[index];
        tile.setFillStyle(color);
        this.time.delayedCall(ms, () => {
            if (!this.finished) tile.setFillStyle(COLOR_IDLE);
        });
    }

    private onTileClick(index: number): void {
        if (this.finished || this.phase !== 'input') return;

        if (index === this.sequence[this.inputIndex]) {
            this.flash(index, COLOR_GOOD, 200);
            this.inputIndex += 1;
            if (this.inputIndex === this.sequence.length) {
                this.longest = this.sequence.length;
                this.phase = 'feedback';
                this.infoText.setText('Correct!');
                this.time.delayedCall(700, () => this.startLevel());
            }
        } else {
            this.flash(index, COLOR_BAD, 400);
            this.phase = 'feedback';
            this.infoText.setText('Wrong tile!');
            this.time.delayedCall(800, () => this.endRound());
        }
    }

    private endRound(): void {
        if (this.finished) return;
        this.finished = true;

        const raw = ((this.longest - (START_LENGTH - 1)) / (FULL_SCORE_LENGTH - (START_LENGTH - 1))) * 100;
        const score = this.longest === 0 ? 0 : Math.max(0, Math.min(100, Math.round(raw)));

        session.add({
            id: 'memory',
            score,
            summary: `Longest sequence ${this.longest}`,
            details: { longestSequence: this.longest },
        });

        finishChallenge(this, 'memory'); }
}