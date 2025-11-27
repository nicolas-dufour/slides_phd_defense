// Expose initialization function
window.initPart2Bg = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Part 2 background container #${containerId} not found`);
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
        particleCount: 15000,
        radius: 15,
        colors: {
            land: new THREE.Color(0x4fd1c5), // Teal (Land)
            ocean: new THREE.Color(0x0a192f), // Dark Blue (Ocean)
            highlight: new THREE.Color(0xffd700), // Gold (Cities)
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

    // --- Particles (Earth) ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CONFIG.particleCount * 3);
    const randoms = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);
    const isCity = new Float32Array(CONFIG.particleCount); // 1.0 if city, 0.0 otherwise

    const colorLand = CONFIG.colors.land;
    const colorHighlight = CONFIG.colors.highlight;

    // Create a sphere of particles
    // To make it look like "Earth", we could use a texture map to filter points, 
    // but for a generative/abstract look, let's just use noise to create "continents".

    for (let i = 0; i < CONFIG.particleCount; i++) {
        // Spherical coordinates
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * 2 * Math.PI;

        // Add some noise to radius to create terrain/atmosphere depth
        const r = CONFIG.radius;

        // Convert to Cartesian
        let x = r * Math.sin(phi) * Math.cos(theta);
        let y = r * Math.sin(phi) * Math.sin(theta);
        let z = r * Math.cos(phi);

        // "Continent" Noise (Simple sine combination)
        // If noise is low, it's ocean (sparse particles). If high, it's land (dense).
        // Actually, let's just color them differently or discard ocean for a hollow look.

        const noise = Math.sin(x * 0.2) * Math.sin(y * 0.2) * Math.sin(z * 0.2) +
            Math.sin(x * 0.5 + 2) * Math.cos(y * 0.5) * 0.5;

        let land = noise > 0.1;

        // Shift to Right Side
        // We will rotate the OBJECT, but its center should be at X = 25
        // Actually, better to move the mesh position.

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        // Randoms
        randoms[i * 3] = Math.random();
        randoms[i * 3 + 1] = Math.random();
        randoms[i * 3 + 2] = Math.random();

        // Colors & City Logic
        if (land) {
            // Land color with some gold highlights for "cities"
            if (Math.random() > 0.97) {
                // City
                colors[i * 3] = colorHighlight.r;
                colors[i * 3 + 1] = colorHighlight.g;
                colors[i * 3 + 2] = colorHighlight.b;
                isCity[i] = 1.0;
            } else {
                // Land
                colors[i * 3] = colorLand.r;
                colors[i * 3 + 1] = colorLand.g;
                colors[i * 3 + 2] = colorLand.b;
                isCity[i] = 0.0;
            }
        } else {
            // Ocean: Darker, sparser (we'll filter alpha in shader or just make them dark)
            colors[i * 3] = colorLand.r * 0.1;
            colors[i * 3 + 1] = colorLand.g * 0.1;
            colors[i * 3 + 2] = colorLand.b * 0.2;
            isCity[i] = 0.0;
        }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aIsCity', new THREE.BufferAttribute(isCity, 1));

    // Custom Shader Material
    const material = new THREE.ShaderMaterial({
        vertexShader: `
            uniform float uTime;
            attribute vec3 aRandom;
            attribute float aIsCity;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                vColor = color;
                
                vec3 pos = position;
                
                // Rotate the sphere
                float angle = uTime * 0.1;
                float s = sin(angle);
                float c = cos(angle);
                
                // Rotate around Y axis
                float x = pos.x * c - pos.z * s;
                float z = pos.x * s + pos.z * c;
                pos.x = x;
                pos.z = z;

                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;

                // Size attenuation
                float size = (2.0 + aRandom.x);
                
                // Pulse logic for cities
                if (aIsCity > 0.5) {
                    // Random pulse based on time and random offset
                    float pulse = sin(uTime * 3.0 + aRandom.y * 20.0);
                    pulse = smoothstep(0.0, 1.0, pulse); // Only positive pulses
                    size += pulse * 4.0; // Grow significantly
                    vAlpha = 0.8 + pulse * 0.2;
                } else {
                    vAlpha = 0.6; // Base alpha for land/ocean
                }

                gl_PointSize = size * (300.0 / -mvPosition.z);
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
            uTime: { value: 0 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    const earth = new THREE.Points(geometry, material);
    // Position the Earth on the RIGHT side
    earth.position.x = 25;
    scene.add(earth);


    // --- Animation Loop ---
    const clock = new THREE.Clock();
    let animationId;

    function animate() {
        animationId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        material.uniforms.uTime.value = t;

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
