import './style.css';
import * as Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { IntroScene } from './scenes/IntroScene';
import { FlickScene } from './scenes/FlickScene';
import { ReactionScene } from './scenes/ReactionScene';
import { TrackingScene } from './scenes/TrackingScene';
import { MemoryScene } from './scenes/MemoryScene';
import { DecisionScene } from './scenes/DecisionScene';
import { ResultsScene } from './scenes/ResultsScene';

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
    scene: [
        BootScene,
        MenuScene,
        IntroScene,
        FlickScene,
        ReactionScene,
        TrackingScene,
        MemoryScene,
        DecisionScene,
        ResultsScene,
    ],
});