// Expose initialization function
window.initPart1Bg = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Part 1 background container #${containerId} not found`);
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
        colors: {
            text: new THREE.Color(0x4fd1c5), // Teal (Text)
            image: new THREE.Color(0xffd700), // Gold (Image)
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
    const targetPositions = new Float32Array(CONFIG.particleCount * 3);
    const randoms = new Float32Array(CONFIG.particleCount * 3);
    const colors = new Float32Array(CONFIG.particleCount * 3);

    const colorText = CONFIG.colors.text;
    const colorImage = CONFIG.colors.image;

    // Define Layout
    // Shift everything to the RIGHT side (X > 0)
    // Text Lines: X approx 10 to 25
    // Image Frame: X approx 35 to 55

    for (let i = 0; i < CONFIG.particleCount; i++) {
        // --- 1. Initial State: "Text" Lines ---
        // Create lines of text-like structures
        const lineIndex = Math.floor(Math.random() * 10); // 10 lines
        const lineY = 15 - lineIndex * 3; // Vertical spacing
        const lineX = 10 + Math.random() * 15; // Horizontal spread (Shifted Right)

        // Add some "word" gaps
        let x = lineX;
        if (Math.random() > 0.8) x += 2; // Gap

        positions[i * 3] = x;
        positions[i * 3 + 1] = lineY + (Math.random() - 0.5) * 0.5; // Slight jitter in Y
        positions[i * 3 + 2] = (Math.random() - 0.5) * 2; // Slight depth

        // --- 2. Target State: "Image" Frame ---
        // Create a rectangular image area further right
        // x: 35 to 55, y: -10 to 15
        const imgX = 35 + Math.random() * 20;
        const imgY = -10 + Math.random() * 25;
        const imgZ = (Math.random() - 0.5) * 5;

        targetPositions[i * 3] = imgX;
        targetPositions[i * 3 + 1] = imgY;
        targetPositions[i * 3 + 2] = imgZ;

        // Randoms
        randoms[i * 3] = Math.random();
        randoms[i * 3 + 1] = Math.random();
        randoms[i * 3 + 2] = Math.random();

        // Colors: Start as Text color
        colors[i * 3] = colorText.r;
        colors[i * 3 + 1] = colorText.g;
        colors[i * 3 + 2] = colorText.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('targetPosition', new THREE.BufferAttribute(targetPositions, 3));
    geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Shader Material
    const material = new THREE.ShaderMaterial({
        vertexShader: `
            uniform float uTime;
            uniform vec3 uColorText;
            uniform vec3 uColorImage;
            
            attribute vec3 targetPosition;
            attribute vec3 aRandom;
            varying vec3 vColor;
            varying float vAlpha;

            void main() {
                // Animation Cycle: Text -> Flow -> Image -> Reset
                // Each particle has its own cycle offset by aRandom.x
                
                float cycleDuration = 4.0;
                float t = mod(uTime + aRandom.x * 2.0, cycleDuration);
                
                float progress = 0.0;
                vec3 currentPos = position;
                vec3 currentColor = uColorText;
                
                if (t < 1.0) {
                    // State 1: Text (Hold)
                    progress = 0.0;
                    currentColor = uColorText;
                } else if (t < 2.5) {
                    // State 2: Transition Text -> Image
                    progress = smoothstep(1.0, 2.5, t);
                    
                    // Add flow curve
                    // x moves linearly
                    // y arcs up/down
                    
                    vec3 p1 = position;
                    vec3 p2 = targetPosition;
                    
                    // Simple linear mix for base
                    currentPos = mix(p1, p2, progress);
                    
                    // Add arc
                    float arcHeight = 10.0 * sin(progress * 3.14159);
                    currentPos.y += arcHeight * (aRandom.y - 0.5);
                    
                    // Mix color
                    currentColor = mix(uColorText, uColorImage, progress);
                    
                } else if (t < 3.5) {
                    // State 3: Image (Hold)
                    progress = 1.0;
                    currentPos = targetPosition;
                    currentColor = uColorImage;
                } else {
                    // State 4: Reset (Fade out/Teleport)
                    // We'll handle alpha fade in fragment/vAlpha
                    progress = 0.0;
                    currentPos = position; // Snap back
                    currentColor = uColorText;
                }

                // Add some noise movement
                currentPos.x += sin(uTime * 2.0 + aRandom.y * 10.0) * 0.2;
                currentPos.y += cos(uTime * 1.5 + aRandom.z * 10.0) * 0.2;

                vec4 mvPosition = modelViewMatrix * vec4(currentPos, 1.0);
                gl_Position = projectionMatrix * mvPosition;

                // Size attenuation
                gl_PointSize = (2.0 + aRandom.z) * (300.0 / -mvPosition.z);
                
                // Alpha Logic
                vAlpha = 1.0;
                if (t >= 3.5) {
                    // Fade out during reset
                    vAlpha = 1.0 - smoothstep(3.5, 4.0, t);
                } else if (t < 0.5) {
                    // Fade in at start
                    vAlpha = smoothstep(0.0, 0.5, t);
                }
                
                vColor = currentColor;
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
            uColorText: { value: CONFIG.colors.text },
            uColorImage: { value: CONFIG.colors.image }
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
        material.uniforms.uTime.value = clock.getElapsedTime();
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
