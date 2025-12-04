import * as THREE from 'three';
import { EntropySystem } from './core/entropy.js';
import { WorldGenerator } from './core/world-generator.js';
import { Player } from './core/player.js';
import { MemorySystem } from './systems/memory.js';
import { AudioSystem } from './systems/audio.js';
import { ShaderManager } from './systems/shaders.js';
import { UIManager } from './ui/interface.js';

class TheUnwinding {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.startTime = Date.now();
        this.isDead = false;

        this.initScene();
        this.initSystems();
        this.showIntro();
    }

    initScene() {
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas,
            antialias: false // Intentionally low-fi
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setClearColor(0x000000);

        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.02);

        // Camera (will be controlled by Player)
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );

        window.addEventListener('resize', () => this.onResize());
    }

    initSystems() {
        // Core systems
        this.entropy = new EntropySystem();
        this.worldGenerator = new WorldGenerator(this.scene, this.entropy);
        this.player = new Player(this.camera, this.worldGenerator);
        this.memory = new MemorySystem(this.entropy);
        this.audio = new AudioSystem(this.entropy);
        this.shaders = new ShaderManager(this.renderer, this.scene, this.camera, this.entropy);
        this.ui = new UIManager(this.entropy, this.memory);

        // Events
        this.entropy.on('death', () => this.onDeath());
    }

    showIntro() {
        const introScreen = document.getElementById('intro-screen');
        const startButton = document.getElementById('intro-start');

        const startGame = () => {
            introScreen.classList.add('hidden');
            document.removeEventListener('keydown', onKeyDown);
            startButton.removeEventListener('click', onClick);
            this.startGame();
        };

        const onClick = (e) => {
            e.stopPropagation();
            startGame();
        };

        const onKeyDown = (e) => {
            if (e.code === 'Space' || e.code === 'Enter') {
                startGame();
            }
        };

        startButton.addEventListener('click', onClick);
        document.addEventListener('keydown', onKeyDown);
    }

    startGame() {
        this.worldGenerator.generate();
        this.player.spawn();
        this.memory.start();
        this.audio.start();

        this.animate();
    }

    animate() {
        if (this.isDead) return;

        requestAnimationFrame(() => this.animate());

        const deltaTime = 0.016; // ~60fps

        // Update systems
        this.entropy.update(deltaTime);
        this.player.update(deltaTime);
        this.worldGenerator.update(deltaTime);
        this.memory.update(deltaTime);
        this.audio.update(deltaTime);
        this.ui.update(deltaTime);

        // Render with post-processing
        this.shaders.render();
    }

    onDeath() {
        this.isDead = true;
        const existenceTime = ((Date.now() - this.startTime) / 1000).toFixed(2);
        this.ui.showDeath(existenceTime);
        this.audio.playDeathAmbience();

        // Restart on space
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                window.location.reload();
            }
        });
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// Start the game
new TheUnwinding();