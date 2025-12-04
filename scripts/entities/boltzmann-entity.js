import * as THREE from 'three';

export class BoltzmannEntity {
    constructor(scene, position, entropy) {
        this.scene = scene;
        this.entropy = entropy;
        this.mesh = null;
        this.coherence = 1.0;
        
        this.create(position);
    }
    
    create(position) {
        // Create a flickering humanoid silhouette
        const geometry = new THREE.CapsuleGeometry(0.5, 2, 4, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3,
            wireframe: true
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        this.scene.add(this.mesh);
    }
    
    update(deltaTime) {
        // Flicker in and out of existence
        this.coherence -= deltaTime * 0.1;
        
        if (this.coherence <= 0) {
            this.destroy();
            return false;
        }
        
        // Visual glitching
        this.mesh.material.opacity = this.coherence * (0.3 + Math.random() * 0.3);
        this.mesh.rotation.y += deltaTime;
        
        // Position jitter
        const glitch = this.entropy.getNoise();
        this.mesh.position.y += (Math.random() - 0.5) * glitch * 0.1;
        
        return true;
    }
    
    destroy() {
        if (this.mesh) {
            this.scene.remove(this.mesh);
            this.mesh.geometry.dispose();
            this.mesh.material.dispose();
        }
    }
}