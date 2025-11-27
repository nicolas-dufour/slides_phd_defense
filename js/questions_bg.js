// Expose initialization function
window.initQuestionsBg = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Questions background container #${containerId} not found`);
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
        particleCount: 10000,
        colors: {
            core: new THREE.Color(0x9f7aea), // Purple
            outer: new THREE.Color(0x4299e1), // Blue
            star: new THREE.Color(0xffffff), // White
        }
    };

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Particles (Question Mark) ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CONFIG.particleCount * 3);
    const randoms = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);

    const colorCore = CONFIG.colors.core;
    const colorOuter = CONFIG.colors.outer;
    const colorStar = CONFIG.colors.star;

    // Parametric Equation for Question Mark
    // Curve: Top arc + Straight line + Dot

    for (let i = 0; i < CONFIG.particleCount; i++) {
        let x, y, z;
        let r = Math.random();

        // 70% Curve, 20% Line, 10% Dot
        if (r < 0.7) {
            // Top Arc (Spiral-ish)
            // t goes from -PI/2 to PI (approx)
            const t = Math.random() * Math.PI * 1.5 - Math.PI * 0.2;
            const radius = 10 + Math.random() * 4;
            x = radius * Math.cos(t);
            y = radius * Math.sin(t) + 10;
            z = (Math.random() - 0.5) * 5;
        } else if (r < 0.9) {
            // Vertical Line
            x = (Math.random() - 0.5) * 4;
            y = -5 + Math.random() * 15;
            z = (Math.random() - 0.5) * 5;
        } else {
            // Dot
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const rad = Math.random() * 3;
            x = rad * Math.sin(phi) * Math.cos(theta);
            y = rad * Math.sin(phi) * Math.sin(theta) - 15;
            z = rad * Math.cos(phi);
        }

        // Add some "Nebula" noise spread
        x += (Math.random() - 0.5) * 2;
        y += (Math.random() - 0.5) * 2;
        z += (Math.random() - 0.5) * 10;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        randoms[i * 3] = Math.random();
        randoms[i * 3 + 1] = Math.random();
        randoms[i * 3 + 2] = Math.random();

        // Colors
        // Mix based on position or random
        const mixRatio = Math.random();
        if (mixRatio > 0.95) {
            colors[i * 3] = colorStar.r;
            colors[i * 3 + 1] = colorStar.g;
            colors[i * 3 + 2] = colorStar.b;
        } else {
            const c = new THREE.Color().lerpColors(colorCore, colorOuter, Math.random());
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Shader Material
    const material = new THREE.ShaderMaterial({
        vertexShader: `
            uniform float uTime;
            attribute vec3 aRandom;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                vColor = color;
                
                vec3 pos = position;
                
                // Slow rotation
                float angle = uTime * 0.05;
                float s = sin(angle);
                float c = cos(angle);
                
                // Rotate around Y
                float x = pos.x * c - pos.z * s;
                float z = pos.x * s + pos.z * c;
                pos.x = x;
                pos.z = z;
                
                // Gentle float
                pos.y += sin(uTime * 0.5 + aRandom.x * 10.0) * 0.5;

                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;

                // Size attenuation
                gl_PointSize = (2.0 + aRandom.y * 3.0) * (300.0 / -mvPosition.z);
                
                // Twinkle
                vAlpha = 0.6 + 0.4 * sin(uTime * 2.0 + aRandom.z * 20.0);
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

    const qMark = new THREE.Points(geometry, material);
    scene.add(qMark);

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
