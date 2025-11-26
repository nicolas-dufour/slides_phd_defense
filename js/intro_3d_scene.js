// import * as THREE from './three.min.js'; // Using global THREE from script tag

// Wait for DOM to be ready
// Expose initialization function
window.initIntroAnimation = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Intro animation container #${containerId} not found`);
        return;
    }

    // Check if THREE is loaded
    if (typeof THREE === 'undefined') {
        console.error('Three.js is not loaded');
        return;
    }


    // --- Configuration ---
    const CONFIG = {
        particleCount: 15000,
        particleSize: 2.0,
        flowSpeed: 0.2,
        noiseScale: 0.5,
        colors: {
            core: new THREE.Color(0x4fd1c5), // Teal/Cyan (matching --accent-core)
            highlight: new THREE.Color(0xffd700), // Gold (matching --accent-highlight)
            bg: new THREE.Color(0x0a192f) // Dark Blue (matching --bg-color approx)
        }
    };

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    // scene.background = CONFIG.colors.bg; // Let CSS handle background for transparency if needed

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Particles ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CONFIG.particleCount * 3);
    const randoms = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);

    const color1 = CONFIG.colors.core;
    const color2 = CONFIG.colors.highlight;

    for (let i = 0; i < CONFIG.particleCount; i++) {
        // Initial positions in a sphere/cloud
        // Initial positions in a wider ellipsoid to fill 16:9 screen
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);

        // Radius variation
        const r = 45 * Math.cbrt(Math.random()) + 5; // Min radius to avoid too dense center

        // Stretch X axis for 16:9 aspect ratio
        positions[i * 3] = r * 2.0 * Math.sin(phi) * Math.cos(theta); // Wider X
        positions[i * 3 + 1] = r * 1.2 * Math.sin(phi) * Math.sin(theta); // Slightly taller Y
        positions[i * 3 + 2] = r * Math.cos(phi) - 10; // Push back slightly

        // Random values for shader animation
        randoms[i * 3] = Math.random();
        randoms[i * 3 + 1] = Math.random();
        randoms[i * 3 + 2] = Math.random();

        // Mix colors
        const mixRatio = Math.random();
        colors[i * 3] = color1.r * (1 - mixRatio) + color2.r * mixRatio;
        colors[i * 3 + 1] = color1.g * (1 - mixRatio) + color2.g * mixRatio;
        colors[i * 3 + 2] = color1.b * (1 - mixRatio) + color2.b * mixRatio;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Shader Material
    const material = new THREE.ShaderMaterial({
        vertexShader: `
            uniform float uTime;
            uniform float uScale;
            attribute vec3 aRandom;
            varying vec3 vColor;
            varying float vAlpha;

            // Simplex Noise (simplified for performance or replaced with simple trig)
            // Using simple trig functions for flow effect to avoid heavy noise calc in vertex shader if possible
            // But for "Diffusion" look, curl noise is best. Let's use a simple pseudo-noise.

            float noise(vec3 p) {
                return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
            }

            void main() {
                vColor = color;
                
                // Flow animation
                vec3 pos = position;
                
                // Time-based movement
                float t = uTime * 0.2 + aRandom.x * 10.0;
                
                // "Diffusion" drift
                pos.x += sin(t * 0.5 + pos.y * 0.1) * 2.0;
                pos.y += cos(t * 0.3 + pos.x * 0.1) * 2.0;
                pos.z += sin(t * 0.4 + pos.z * 0.1) * 2.0;

                // Gentle rotation
                float angle = uTime * 0.05;
                float s = sin(angle);
                float c = cos(angle);
                mat2 rot = mat2(c, -s, s, c);
                pos.xy = rot * pos.xy;

                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;

                // Size attenuation
                gl_PointSize = uScale * (300.0 / -mvPosition.z);
                
                // Fade edges
                vAlpha = 0.8 + 0.2 * sin(uTime + aRandom.y * 10.0);
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                // Circular particle
                vec2 center = gl_PointCoord - 0.5;
                float dist = length(center);
                if (dist > 0.5) discard;

                // Soft glow
                float strength = 1.0 - (dist * 2.0);
                strength = pow(strength, 1.5);

                gl_FragColor = vec4(vColor, vAlpha * strength);
            }
        `,
        uniforms: {
            uTime: { value: 0 },
            uScale: { value: CONFIG.particleSize }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    let animationId;

    function animate() {
        animationId = requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();
        material.uniforms.uTime.value = elapsedTime;

        // Slow camera drift
        camera.position.x = Math.sin(elapsedTime * 0.1) * 5;
        camera.position.y = Math.cos(elapsedTime * 0.1) * 5;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
    }

    animate();

    // --- Resize Handler ---
    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Return cleanup function if needed later
    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        container.removeChild(renderer.domElement);
    };
};
