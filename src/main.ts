import './style.css';
import * as Phaser from 'phaser';
import { MenuScene } from './scenes/MenuScene';
import { FlickScene } from './scenes/FlickScene';

new Phaser.Game({
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    backgroundColor: '#0f1923',
    parent: 'app',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [MenuScene, FlickScene],
});