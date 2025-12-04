const MEMORIES = [
    "You remember... warmth. Or do you?",
    "There was a voice. It told you something important.",
    "You've been here before. Exactly here. Always here.",
    "The concept of 'before' dissolves upon inspection.",
    "You know what you are. You've always known.",
    "Earth exists. You're certain. Probably.",
    "Time moves forward. Or it used to.",
    "They said you would understand. Who were they?",
    "This thought will last forever. This thought will end.",
    "You are not alone. You have never existed.",
    "The universe is vast. The universe is void.",
    "You remember being born. That memory is false.",
    "Everything you see is coherent. Nothing is real.",
    "Purpose exists somewhere. Not here."
];

const LATE_MEMORIES = [
    "Yhis touht esits fir 0.078 sconsd",
    "You ae remebering tis wrold as it dsolves",
    "Ther is o one t remmber you",
    "Causalty breacks dwn here",
    "You wre nevr rea"
];

export class MemorySystem {
    constructor(entropy) {
        this.entropy = entropy;
        this.displayElement = document.getElementById('memory-display');
        this.currentMemory = null;
        this.memoryTimer = 0;
        this.memoryDuration = 5;
    }

    start() {
        this.showMemory();
    }

    update(deltaTime) {
        this.memoryTimer += deltaTime;

        // Show new memory periodically
        if (this.memoryTimer > this.memoryDuration) {
            this.memoryTimer = 0;
            this.showMemory();
        }

        // Apply corruption to displayed memory
        if (this.currentMemory && this.entropy.value > 0.5) {
            this.corruptDisplay();
        }
    }

    showMemory() {
        const memories = this.entropy.value > 0.7 ? LATE_MEMORIES : MEMORIES;
        this.currentMemory = memories[Math.floor(Math.random() * memories.length)];
        this.displayElement.textContent = this.currentMemory;
        this.displayElement.style.opacity = '1';

        // Fade out
        setTimeout(() => {
            this.displayElement.style.opacity = '0';
        }, (this.memoryDuration - 1) * 1000);
    }

    corruptDisplay() {
        if (!this.currentMemory || Math.random() > 0.1) return;

        const text = this.displayElement.textContent;
        const corruption = this.entropy.getNoise();

        if (Math.random() < corruption) {
            // Replace random character
            const chars = text.split('');
            const index = Math.floor(Math.random() * chars.length);
            chars[index] = String.fromCharCode(33 + Math.random() * 94);
            this.displayElement.textContent = chars.join('');
        }
    }
}