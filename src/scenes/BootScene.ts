import * as Phaser from 'phaser';

/** Loads the artwork once, then opens the menu. */
export class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload(): void {
        this.load.svg('enemy', 'assets/enemy.svg', { width: 96, height: 96 });
        this.load.svg('ally', 'assets/ally.svg', { width: 96, height: 96 });
    }

    create(): void {
        this.scene.start('MenuScene');
    }
}