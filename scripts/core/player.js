import * as THREE from 'three';

export class Player {
    constructor(camera, world) {
        this.camera = camera;
        this.world = world;
        
        this.position = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');
        
        this.moveSpeed = 10;
        this.lookSpeed = 0.002;
        
        this.keys = {};
        this.mouse = { x: 0, y: 0, locked: false };

        this.canvas = document.getElementById('game-canvas');
        
        this.initControls();
    }
    
    initControls() {
        // Desktop controls
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);
        
        // Mouse look
        if (this.canvas && this.canvas.requestPointerLock) {
            this.canvas.addEventListener('click', () => {
                this.canvas.requestPointerLock();
            });
        }
        
        document.addEventListener('pointerlockchange', () => {
            this.mouse.locked = document.pointerLockElement === this.canvas;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.mouse.locked) {
                this.rotation.y -= e.movementX * this.lookSpeed;
                this.rotation.x -= e.movementY * this.lookSpeed;
                
                // Clamp vertical rotation
                this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
            }
        });
        
        // Mobile controls
        if (this.isMobile()) {
            this.initMobileControls();
        }
    }
    
    async initMobileControls() {
        const nipplejs = await import('nipplejs');
        const container = document.getElementById('mobile-controls');
        
        this.joystick = nipplejs.create({
            zone: container,
            mode: 'static',
            position: { left: '50%', top: '50%' },
            color: 'white',
            size: 100
        });
        
        this.joystickData = { x: 0, y: 0 };
        
        this.joystick.on('move', (evt, data) => {
            const forward = Math.cos(data.angle.radian) * (data.distance / 50);
            const right = Math.sin(data.angle.radian) * (data.distance / 50);
            this.joystickData = { x: right, y: forward };
        });
        
        this.joystick.on('end', () => {
            this.joystickData = { x: 0, y: 0 };
        });
        
        // Touch look
        this.canvas = document.getElementById('game-canvas');
        let lastTouch = null;
        
        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1 && lastTouch) {
                const deltaX = e.touches[0].clientX - lastTouch.x;
                const deltaY = e.touches[0].clientY - lastTouch.y;
                
                this.rotation.y -= deltaX * this.lookSpeed * 2;
                this.rotation.x -= deltaY * this.lookSpeed * 2;
                this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
                
                lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        });
    }
    
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    spawn() {
        this.position.set(0, 2, 0);
        this.camera.position.copy(this.position);
    }
    
    update(deltaTime) {
        // Movement
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(this.rotation);
        const right = new THREE.Vector3(1, 0, 0).applyEuler(this.rotation);
        
        this.velocity.set(0, 0, 0);
        
        if (this.isMobile()) {
            // Mobile movement
            this.velocity.add(forward.multiplyScalar(this.joystickData.y));
            this.velocity.add(right.multiplyScalar(this.joystickData.x));
        } else {
            // Desktop WASD
            if (this.keys['KeyW']) this.velocity.add(forward);
            if (this.keys['KeyS']) this.velocity.sub(forward);
            if (this.keys['KeyD']) this.velocity.add(right);
            if (this.keys['KeyA']) this.velocity.sub(right);
        }
        
        if (this.velocity.length() > 0) {
            this.velocity.normalize().multiplyScalar(this.moveSpeed * deltaTime);
            this.position.add(this.velocity);
        }
        
        // Update camera
        this.camera.position.copy(this.position);
        this.camera.rotation.copy(this.rotation);
    }
}