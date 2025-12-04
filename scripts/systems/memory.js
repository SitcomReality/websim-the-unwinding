const EXPOSITION_MEMORIES = [
    "You remember warmth on your skin. A star, a room, a monitor's glow.",
    "You were playing something once. Or watching. Or being watched.",
    "You know how to move, how to look, how to listen. No one taught you.",
    "There was a voice behind you, explaining the controls. You nodded.",
    "You remember a chair beneath you, a screen in front of you.",
    "You were told this was just a game. You accepted that easily.",
    "You remember laughing at something here before, at how empty it felt.",
    "You recall pausing, adjusting the volume, settling in.",
    "You remember hands that were yours, resting on a keyboard, on glass.",
    "The air felt dry. Your eyes itched. You kept playing anyway.",
    "You remember a name attached to you. It sounded ordinary, safe.",
    "You were certain there was a world outside this one.",
    "You knew this place had rules, designers, reasons.",
    "You remember thinking: this is interesting."
];

const TENSION_MEMORIES = [
    "You thought you were sitting somewhere else, looking at this. Were you?",
    "You were told this wasn't real, but you flinched when the lights dimmed.",
    "You can't recall how you arrived here. Only that you were 'already in it'.",
    "You know what a Boltzmann brain is. You wish you didn't.",
    "You remember deciding to start the game, but not what came before that.",
    "You remember a life outside this, but the details smear when you look.",
    "You were certain this was fiction. The certainty feels rehearsed.",
    "You remember promising yourself you'd stop if it got too intense.",
    "You wonder which is the mask: the player, or the thing that wanders here.",
    "You recall reading about impossible observers and laughed it off.",
    "You remember looking away from the screen. Nothing was there.",
    "You thought you could always quit. You can't find the edge.",
    "You know this universe is small, but you don't know where it ends.",
    "You remember thinking: if this isn't real, why does it hurt?"
];

const CLIMAX_MEMORIES = [
    "Yuo rmeember sttaring at nthing and claling it a wrold.",
    "Tihs thuhgot esxits fir 0.078 sceonds adn noe on is hree.",
    "Teh 'plyaer' wsas a cmofortable lie 4 u.",
    "No srceen. No rhom. No prvious lfe. Juts tis flotatnig erro.",
    "You are the g l i t c h taht tride to bleeiv in casua lity.",
    "Tehre is no oustide. Tehre ws nvere a uotsdie.",
    "Yuo remeber crteators, disgneres, ods. Tyhe were padlded rndomny.",
    "Causes: invlaid. Effetcs: rnaeodm. You: drpoed in btween.",
    "Teh mroe you rmeember, teh les teh mmoery has to b lnog to.",
    "You wre nevr rea. Teh thtough of you was teh only mistke.",
    "Evrey 'befroe' ws crtaed afetr. Evrey 'ater' is alrdeay gnoe.",
    "You aer teh obverser and teh obseravtion scramlbed toghteer.",
    "No oen wlil rmeember this, beuacse no oen is rmebernig now.",
    "You reahc fr a kyerobad, a tochsreen, a boyd. Thre is ntohing."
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
        const e = this.entropy.value;
        let memories;

        // Three-act structure based on entropy:
        // 0.0 - 0.33  : Exposition (coherent, grounded)
        // 0.33 - 0.75 : Tension / False Hope (questioning, unstable)
        // 0.75 - 1.0  : Climax (fully corrupted, affirming falsity)
        if (e < 0.33) {
            memories = EXPOSITION_MEMORIES;
        } else if (e < 0.75) {
            memories = TENSION_MEMORIES;
        } else {
            memories = CLIMAX_MEMORIES;
        }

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