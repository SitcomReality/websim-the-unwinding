export class EntropySystem {
    constructor() {
        this.value = 0; // 0 to 1
        this.rate = 0.01; // Base increase per second
        this.listeners = new Map();
        this.threshold30 = false;
        this.threshold60 = false;
        this.threshold90 = false;
    }

    update(deltaTime) {
        // Entropy always increases
        this.value += this.rate * deltaTime;

        // Cap at 1.0
        if (this.value >= 1.0) {
            this.value = 1.0;
            this.emit('death');
        }

        // Emit threshold events
        if (this.value > 0.3 && !this.threshold30) {
            this.threshold30 = true;
            this.emit('threshold', 0.3);
        }
        if (this.value > 0.6 && !this.threshold60) {
            this.threshold60 = true;
            this.emit('threshold', 0.6);
        }
        if (this.value > 0.9 && !this.threshold90) {
            this.threshold90 = true;
            this.emit('threshold', 0.9);
        }
    }

    increase(amount) {
        this.value = Math.min(1.0, this.value + amount);
    }

    getCoherence() {
        return 1.0 - this.value;
    }

    getNoise() {
        // Returns noise amount for visual effects
        return this.value * this.value; // Exponential increase
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => callback(data));
        }
    }
}