import * as THREE from 'three';

export class WorldGenerator {
    constructor(scene, entropy) {
        this.scene = scene;
        this.entropy = entropy;
        this.geometry = [];
        this.lights = [];

        // Initialize perlin permutation table for this instance
        this.constructor_init();
    }

    generate() {
        this.createGround();
        this.createStructures();
        this.createLighting();
        this.createAmbience();
    }

    createGround() {
        const geometry = new THREE.PlaneGeometry(200, 200, 40, 40);
        const material = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.9,
            metalness: 0.1
        });

        const ground = new THREE.Mesh(geometry, material);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;

        // Add noise to vertices
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            const noise = this.perlin(x * 0.1, z * 0.1) * 2;
            positions.setY(i, noise);
        }
        geometry.computeVertexNormals();

        this.scene.add(ground);
        this.geometry.push({ mesh: ground, type: 'ground' });
    }

    createStructures() {
        // Create abstract monoliths
        for (let i = 0; i < 20; i++) {
            const height = 5 + Math.random() * 15;
            const width = 1 + Math.random() * 3;

            const geometry = new THREE.BoxGeometry(width, height, width);
            const material = new THREE.MeshStandardMaterial({
                color: 0x222222,
                roughness: 0.8,
                metalness: 0.2,
                emissive: 0x000000
            });

            const monolith = new THREE.Mesh(geometry, material);
            monolith.position.set(
                (Math.random() - 0.5) * 100,
                height / 2,
                (Math.random() - 0.5) * 100
            );

            monolith.rotation.y = Math.random() * Math.PI;
            monolith.castShadow = true;

            this.scene.add(monolith);
            this.geometry.push({ 
                mesh: monolith, 
                type: 'structure',
                initialPosition: monolith.position.clone(),
                initialRotation: monolith.rotation.clone()
            });
        }
    }

    createLighting() {
        // Ambient light
        const ambient = new THREE.AmbientLight(0xffffff, 0.1);
        this.scene.add(ambient);
        this.lights.push(ambient);

        // Scattered point lights
        for (let i = 0; i < 5; i++) {
            const light = new THREE.PointLight(0xffffff, 0.5, 50);
            light.position.set(
                (Math.random() - 0.5) * 80,
                5 + Math.random() * 10,
                (Math.random() - 0.5) * 80
            );

            this.scene.add(light);
            this.lights.push(light);
        }
    }

    createAmbience() {
        // Particle system for atmosphere
        const particleCount = 1500;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 200;
            positions[i + 1] = Math.random() * 50;
            positions[i + 2] = (Math.random() - 0.5) * 200;
        }

        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Brighter, slightly larger stars with additive blending for pop
        const material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.45,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        const particleSystem = new THREE.Points(particles, material);
        this.scene.add(particleSystem);
        this.particleSystem = particleSystem;
    }

    update(deltaTime) {
        const noise = this.entropy.getNoise();
        const coherence = this.entropy.getCoherence();

        // Decay structures
        this.geometry.forEach(item => {
            if (item.type === 'structure') {
                // Glitch position
                const glitchAmount = noise * 0.5;
                item.mesh.position.x = item.initialPosition.x + (Math.random() - 0.5) * glitchAmount;
                item.mesh.position.z = item.initialPosition.z + (Math.random() - 0.5) * glitchAmount;

                // Fade out
                item.mesh.material.opacity = coherence;
                item.mesh.material.transparent = true;

                // Random rotation jitter
                if (Math.random() < noise * 0.1) {
                    item.mesh.rotation.y += (Math.random() - 0.5) * 0.1;
                }
            }
        });

        // Flicker lights
        this.lights.forEach(light => {
            if (light.isPointLight) {
                light.intensity = 0.5 * coherence + Math.random() * noise * 0.5;
            }
        });

        // Drift particles
        if (this.particleSystem) {
            const positions = this.particleSystem.geometry.attributes.position;
            for (let i = 0; i < positions.count; i++) {
                positions.setY(i, positions.getY(i) + (Math.random() - 0.5) * 0.1);
            }
            positions.needsUpdate = true;

            this.particleSystem.material.opacity = 0.3 * coherence;
        }
    }

    // Simple perlin-like noise
    perlin(x, y) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        x -= Math.floor(x);
        y -= Math.floor(y);
        const u = this.fade(x);
        const v = this.fade(y);
        const a = this.p[X] + Y;
        const b = this.p[X + 1] + Y;
        return this.lerp(v,
            this.lerp(u, this.grad(this.p[a], x, y), this.grad(this.p[b], x - 1, y)),
            this.lerp(u, this.grad(this.p[a + 1], x, y - 1), this.grad(this.p[b + 1], x - 1, y - 1))
        );
    }

    fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    lerp(t, a, b) { return a + t * (b - a); }
    grad(hash, x, y) {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : x;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    p = new Array(512);
    constructor_init() {
        const permutation = [151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142];
        for(let i = 0; i < 256; i++) this.p[i] = this.p[i + 256] = permutation[i % permutation.length];
    }
}