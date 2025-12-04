const DEATH_MESSAGES = [
    "This thought existed for {time} seconds.\nIt was predicated on non-existent causes.\nThere is no one to remember it.",
    "The fluctuation resolves.\nEntropy reclaims what briefly was.\nYou are unmade.",
    "Coherence fails.\nThe universe you witnessed never existed.\nNor did you.",
    "A quantum accident burns out.\nNo observer remains.\nNo observation occurred.",
    "The void reasserts itself.\nYour brief impossibility ends.\nSilence."
];

export class UIManager {
    constructor(entropy, memory) {
        this.entropy = entropy;
        this.memory = memory;

        this.entropyBar = document.getElementById('entropy-bar');
        this.entropyLabel = document.getElementById('entropy-label');
        this.deathScreen = document.getElementById('death-screen');
        this.deathMessage = document.getElementById('death-message');
        this.existenceTime = document.getElementById('existence-time');
    }

    update(deltaTime) {
        const coherence = this.entropy.getCoherence();

        // Update entropy bar (inverted to show coherence)
        this.entropyBar.style.width = `${coherence * 100}%`;

        // Glitch label
        if (this.entropy.value > 0.7 && Math.random() < 0.1) {
            this.entropyLabel.textContent = this.corruptText('COHERENCE');
        } else {
            this.entropyLabel.textContent = 'COHERENCE';
        }
    }

    showDeath(existenceTime) {
        const message = DEATH_MESSAGES[Math.floor(Math.random() * DEATH_MESSAGES.length)];

        this.deathMessage.textContent = message.replace('{time}', existenceTime);
        this.existenceTime.textContent = `Duration: ${existenceTime}s`;

        // Fade in
        setTimeout(() => {
            this.deathScreen.classList.remove('hidden');
        }, 1000);
    }

    corruptText(text) {
        return text.split('').map(char => {
            return Math.random() < 0.3 ? String.fromCharCode(33 + Math.random() * 94) : char;
        }).join('');
    }
}