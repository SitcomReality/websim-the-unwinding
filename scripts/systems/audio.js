export class AudioSystem {
    constructor(entropy) {
        this.entropy = entropy;
        this.audioContext = null;
        this.ambientOscillator = null;
        this.ambientGain = null;
        this.whiteNoise = null;
        this.noiseGain = null;
    }

    start() {
        // Initialize audio context on first user interaction
        document.addEventListener('click', () => this.initAudio(), { once: true });
        document.addEventListener('touchstart', () => this.initAudio(), { once: true });
    }

    initAudio() {
        if (this.audioContext) return;

        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Ambient drone
        this.ambientOscillator = this.audioContext.createOscillator();
        this.ambientGain = this.audioContext.createGain();

        this.ambientOscillator.type = 'sine';
        this.ambientOscillator.frequency.setValueAtTime(60, this.audioContext.currentTime);
        this.ambientGain.gain.setValueAtTime(0.05, this.audioContext.currentTime);

        this.ambientOscillator.connect(this.ambientGain);
        this.ambientGain.connect(this.audioContext.destination);
        this.ambientOscillator.start();

        // White noise
        this.createWhiteNoise();
    }

    createWhiteNoise() {
        const bufferSize = 2 * this.audioContext.sampleRate;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.whiteNoise = this.audioContext.createBufferSource();
        this.whiteNoise.buffer = noiseBuffer;
        this.whiteNoise.loop = true;

        this.noiseGain = this.audioContext.createGain();
        this.noiseGain.gain.setValueAtTime(0, this.audioContext.currentTime);

        this.whiteNoise.connect(this.noiseGain);
        this.noiseGain.connect(this.audioContext.destination);
        this.whiteNoise.start();
    }

    update(deltaTime) {
        if (!this.audioContext) return;

        const coherence = this.entropy.getCoherence();
        const noise = this.entropy.getNoise();

        // Drone pitch decreases with entropy
        const targetFreq = 60 - (noise * 30);
        this.ambientOscillator.frequency.linearRampToValueAtTime(
            targetFreq,
            this.audioContext.currentTime + 0.5
        );

        // Noise increases with entropy
        this.noiseGain.gain.linearRampToValueAtTime(
            noise * 0.1,
            this.audioContext.currentTime + 0.5
        );
    }

    playDeathAmbience() {
        if (!this.audioContext) return;

        // Fade out drone, fade in noise
        this.ambientGain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 3);
        this.noiseGain.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + 3);
    }
}