// Expose initialization function
window.initGenerativeBg = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Generative background container #${containerId} not found`);
        return;
    }

    // Check if THREE is loaded
    if (typeof THREE === 'undefined') {
        console.error('Three.js is not loaded');
        return;
    }

    // Prevent duplicate initialization
    if (container.children.length > 0) {
        return;
    }

    // --- Configuration ---
    const CONFIG = {
        particleCount: 20000,
        particleSize: 1.5,
        colors: {
            core: new THREE.Color(0x4fd1c5), // Teal
            highlight: new THREE.Color(0xffd700), // Gold
        }
    };

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 40;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Particles ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CONFIG.particleCount * 3);
    const targetPositions = new Float32Array(CONFIG.particleCount * 3); // For Torus Knot
    const randoms = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);

    const color1 = CONFIG.colors.core;
    const color2 = CONFIG.colors.highlight;

    // Torus Knot Parameters
    const p = 3, q = 7; // Knot winding numbers
    const tubeRadius = 4;
    const knotRadius = 12;

    for (let i = 0; i < CONFIG.particleCount; i++) {
        // 1. Initial State: Random Noise (Cloud)
        const r = 60 * Math.cbrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);

        // 2. Target State: Torus Knot
        // Parametric equation for Torus Knot
        const t = Math.random() * 2 * Math.PI;
        // Tube offset (random point inside the tube)
        const tubeAngle = Math.random() * 2 * Math.PI;
        const tubeR = Math.random() * tubeRadius;

        // Center line of the knot
        const rKnot = knotRadius + Math.cos(q * t / p) * 0; // Simplified
        // Actually let's use the standard parametric form
        // x = (R + cos(q*t))*cos(p*t)
        // y = (R + cos(q*t))*sin(p*t)
        // z = sin(q*t)
        // But we want a thick tube.

        // Let's use THREE.TorusKnotGeometry logic simplified or just map to a curve
        // Standard Torus Knot:
        // x = r * cos(p * t)
        // y = r * sin(p * t)
        // z = ... 
        // Let's use a simpler approach: distribute along the curve with some noise
        const u = Math.random() * 2 * Math.PI;
        const v = Math.random() * 2 * Math.PI; // Tube circumference

        // Torus Knot (p, q)
        // r = 10
        // x = (r + cos(q*u)) * cos(p*u)
        // y = (r + cos(q*u)) * sin(p*u)
        // z = sin(q*u)
        // We need to add thickness.

        // Let's calculate the curve point
        const cu = (i / CONFIG.particleCount) * 2 * Math.PI * 10; // Wrap multiple times
        const r0 = 15;
        const r1 = 4;

        // Position on the curve
        const tx = (r0 + r1 * Math.cos(q * cu)) * Math.cos(p * cu);
        const ty = (r0 + r1 * Math.cos(q * cu)) * Math.sin(p * cu);
        const tz = r1 * Math.sin(q * cu);

        // Add volume (scatter around the curve point)
        const scatter = (Math.random() - 0.5) * 3;

        targetPositions[i * 3] = tx + (Math.random() - 0.5) * 2;
        targetPositions[i * 3 + 1] = ty + (Math.random() - 0.5) * 2;
        targetPositions[i * 3 + 2] = tz + (Math.random() - 0.5) * 2;

        // Randoms for shader
        randoms[i * 3] = Math.random();
        randoms[i * 3 + 1] = Math.random();
        randoms[i * 3 + 2] = Math.random();

        // Colors
        const mixRatio = Math.random();
        colors[i * 3] = color1.r * (1 - mixRatio) + color2.r * mixRatio;
        colors[i * 3 + 1] = color1.g * (1 - mixRatio) + color2.g * mixRatio;
        colors[i * 3 + 2] = color1.b * (1 - mixRatio) + color2.b * mixRatio;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('targetPosition', new THREE.BufferAttribute(targetPositions, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Shader Material
    const material = new THREE.ShaderMaterial({
        vertexShader: `
            uniform float uTime;
            uniform float uScale;
            uniform float uProgress; // 0 = Noise, 1 = Shape
            
            attribute vec3 targetPosition;
            attribute vec3 aRandom;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                vColor = color;
                
                // Interpolate between initial (position) and target (targetPosition)
                // Use a noise-based offset for the transition to make it look like "diffusion"
                
                float noise = sin(uTime + aRandom.x * 10.0);
                
                // Smooth transition based on uProgress
                // Add some per-particle delay based on aRandom.x
                float localProgress = smoothstep(0.0, 1.0, (uProgress * 1.5) - (aRandom.x * 0.5));
                
                vec3 currentPos = mix(position, targetPosition, localProgress);
                
                // Add some "life" / movement
                currentPos.x += sin(uTime * 0.5 + aRandom.y * 10.0) * 0.5;
                currentPos.y += cos(uTime * 0.3 + aRandom.z * 10.0) * 0.5;
                currentPos.z += sin(uTime * 0.4 + aRandom.x * 10.0) * 0.5;

                // Rotate the whole shape slowly
                float angle = uTime * 0.1;
                float s = sin(angle);
                float c = cos(angle);
                
                // Rotate around Y
                float x = currentPos.x * c - currentPos.z * s;
                float z = currentPos.x * s + currentPos.z * c;
                currentPos.x = x;
                currentPos.z = z;
                
                // Rotate around X slightly
                float angle2 = uTime * 0.05;
                float s2 = sin(angle2);
                float c2 = cos(angle2);
                float y = currentPos.y * c2 - currentPos.z * s2;
                z = currentPos.y * s2 + currentPos.z * c2;
                currentPos.y = y;
                currentPos.z = z;

                vec4 mvPosition = modelViewMatrix * vec4(currentPos, 1.0);
                gl_Position = projectionMatrix * mvPosition;

                // Size attenuation
                gl_PointSize = uScale * (300.0 / -mvPosition.z);
                
                // Fade edges
                vAlpha = 0.6 + 0.4 * sin(uTime * 2.0 + aRandom.y * 10.0);
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                vec2 center = gl_PointCoord - 0.5;
                float dist = length(center);
                if (dist > 0.5) discard;

                float strength = 1.0 - (dist * 2.0);
                strength = pow(strength, 2.0);

                gl_FragColor = vec4(vColor, vAlpha * strength);
            }
        `,
        uniforms: {
            uTime: { value: 0 },
            uScale: { value: CONFIG.particleSize },
            uProgress: { value: 0 } // Start at noise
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

        // Oscillate progress to show the generative process (Noise -> Shape -> Noise)
        // Or just keep it at Shape? The user asked for "generative process".
        // Let's make it loop slowly: Noise -> Shape (hold) -> Noise

        const cycle = (elapsedTime * 0.15) % 2.5; // 2.5s cycle (normalized time units)
        // 0-1: Form shape
        // 1-2: Hold shape
        // 2-2.5: Dissolve

        let progress = 0;
        if (cycle < 1) {
            progress = cycle; // 0 to 1
            progress = 1 - Math.pow(1 - progress, 3); // Ease out
        } else if (cycle < 2) {
            progress = 1; // Hold
        } else {
            progress = 1 - (cycle - 2) * 2; // 1 to 0 (fast dissolve)
        }

        material.uniforms.uProgress.value = progress;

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

    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        container.removeChild(renderer.domElement);
    };
};
