import * as THREE from 'three';

export class ShaderManager {
    constructor(renderer, scene, camera, entropy) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        this.entropy = entropy;
        
        this.initPostProcessing();
    }
    
    initPostProcessing() {
        // Create render target
        this.renderTarget = new THREE.WebGLRenderTarget(
            window.innerWidth,
            window.innerHeight
        );
        
        // Screen quad for post-processing
        const geometry = new THREE.PlaneGeometry(2, 2);
        const material = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: this.renderTarget.texture },
                uEntropy: { value: 0.0 },
                uTime: { value: 0.0 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float uEntropy;
                uniform float uTime;
                varying vec2 vUv;
                
                float random(vec2 st) {
                    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
                }
                
                void main() {
                    vec2 uv = vUv;
                    
                    // Chromatic aberration
                    float aberration = uEntropy * 0.01;
                    vec2 offset1 = vec2(aberration, 0.0);
                    vec2 offset2 = vec2(-aberration, 0.0);
                    
                    float r = texture2D(tDiffuse, uv + offset1).r;
                    float g = texture2D(tDiffuse, uv).g;
                    float b = texture2D(tDiffuse, uv + offset2).b;
                    
                    vec3 color = vec3(r, g, b);
                    
                    // Static noise
                    float noise = random(uv + uTime) * uEntropy * 0.2;
                    color += noise;
                    
                    // Scanlines
                    float scanline = sin(uv.y * 800.0) * 0.02 * uEntropy;
                    color -= scanline;
                    
                    // Vignette
                    float vignette = length(uv - 0.5);
                    color *= 1.0 - vignette * 0.5 * uEntropy;
                    
                    // Desaturation
                    float gray = dot(color, vec3(0.299, 0.587, 0.114));
                    color = mix(color, vec3(gray), uEntropy * 0.3);
                    
                    gl_FragColor = vec4(color, 1.0);
                }
            `
        });
        
        this.postMesh = new THREE.Mesh(geometry, material);
        this.postScene = new THREE.Scene();
        this.postScene.add(this.postMesh);
        this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        
        this.time = 0;
    }
    
    render() {
        this.time += 0.016;
        
        // Render scene to texture
        this.renderer.setRenderTarget(this.renderTarget);
        this.renderer.render(this.scene, this.camera);
        
        // Apply post-processing
        this.postMesh.material.uniforms.uEntropy.value = this.entropy.getNoise();
        this.postMesh.material.uniforms.uTime.value = this.time;
        
        this.renderer.setRenderTarget(null);
        this.renderer.render(this.postScene, this.postCamera);
    }
}