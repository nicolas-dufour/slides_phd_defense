// Co-Authors 3D Animation
// Using Three.js for performance and visual quality

window.initCoAuthorsAnimation = function (containerId) {
    const container = document.getElementById(containerId);
    if (!container || container.dataset.initialized) return;
    container.dataset.initialized = "true";

    // --- Configuration ---
    const CONFIG = {
        baseSize: 50, // Base radius for 1 paper
        sizeMultiplier: 12, // Extra radius per paper
        repulsionStrength: 1.5, // Force to push apart (reduced)
        damping: 1.0, // No velocity decay
        maxSpeed: 0.8, // Limit maximum speed
        textSafeArea: 300, // Height reserved for text at the top
        mouseRepulsion: 500, // Mouse interaction radius
        bgDark: 0x121212,
        colors: [0x4FD1C5, 0xF6AD55, 0xFC8181, 0x68D391, 0x63B3ED] // Theme colors
    };

    // --- Data ---
    const coAuthors = [
        { name: "Vicky Kalogeiton", img: "vicky_kalogeiton.png", count: 7 },
        { name: "David Picard", img: "david_picard.png", count: 7 },
        { name: "Lucas Degeorge", img: "lucas_degeorge.png", count: 3 },
        { name: "Arijit Ghosh", img: "arijit_ghosh.png", count: 3 },
        { name: "Loic Landrieu", img: "loic_landrieu.png", count: 5 },
        { name: "Xi Wang", img: "xi_wang.png", count: 3 },
        { name: "Robin Courant", img: "robin_courant.png", count: 3 },
        { name: "Victor Besnier", img: "victor_besnier.png", count: 2 },
        { name: "Guillaume Astruc", img: "guillaume_astruc.png", count: 3 },
        { name: "Ioannis Siglidis", img: "yannis_siglidis.png", count: 2 },
        { name: "Marc Christie", img: "marc_christie.png", count: 1 },
        { name: "Maika Edberg", img: "maika_edberg.png", count: 1 },
        { name: "Luc Boudier", img: "luc_boudier.png", count: 1 },
        { name: "Loris Manganelli", img: "loris_manganelli.png", count: 1 },
        { name: "Eleftherios Tsonis", img: "eleftherios_tsonis.png", count: 2 },
        { name: "Nefeli Andreou", img: "nefeli_andreou.png", count: 1 },
        { name: "Marie-Paule Cani", img: "marie_paul_cani.png", count: 1 },
        { name: "Victoria Fernandez", img: "victoria_fernandez.png", count: 1 },
        { name: "Charles Raude", img: "charles_raude.png", count: 1 },
        { name: "Elliot Vincent", img: "elliot_vincent.png", count: 1 },
        { name: "Lintao Xu", img: "lintao_xu.png", count: 1 },
        { name: "Hongyu Zhou", img: "hongyu_zhou.png", count: 1 },
        { name: "Romain Loiseau", img: "romain_loiseau.png", count: 1 },
        { name: "Stephanie Fu", img: "stephanie_fu.png", count: 1 },
        { name: "Van Nguyen Nguyen", img: "van_nguyen_nguyen.png", count: 1 },
        { name: "Davide Allegro", img: "davide_allegro.png", count: 1 },
        { name: "Tom Ravaud", img: "tom_ravaud.png", count: 1 },
        { name: "Yohann Perron", img: "yohann_perron.png", count: 1 },
        { name: "Corentin Sautier", img: "corentin_sautier.png", count: 1 },
        { name: "Sonat Baltaci", img: "sonat_baltaci.png", count: 1 },
        { name: "Fei Meng", img: "fei_meng.png", count: 1 },
        { name: "Syrine Kalleli", img: "syrine_kalleli.png", count: 1 },
        { name: "Marta Lopez", img: "martha_lopez.png", count: 1 },
        { name: "Thibaut Loiseau", img: "thibaut_loiseau.png", count: 1 },
        { name: "Segolene Albouy", img: "segolene_albouy.png", count: 1 },
        { name: "Raphael Baena", img: "raphael_baena.png", count: 1 }
    ];

    // --- Setup Three.js ---
    console.log("CoAuthors: Initializing...");

    let width = container.clientWidth;
    let height = container.clientHeight;

    // Fallback for Reveal.js initialization timing issues
    if (width === 0 || height === 0) {
        console.warn("CoAuthors: Container has 0 dimensions, using default 1920x1080");
        width = 1920;
        height = 1080;
    }
    console.log(`CoAuthors: Dimensions ${width}x${height}`);

    const scene = new THREE.Scene();

    // Orthographic camera for 2D UI feel
    const camera = new THREE.OrthographicCamera(
        width / -2, width / 2, height / 2, height / -2, 1, 1000
    );
    camera.position.z = 100; // Increased Z to ensure visibility

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // --- Create Bubbles ---
    const bubbles = [];
    const textureLoader = new THREE.TextureLoader();
    const geometry = new THREE.CircleGeometry(1, 64); // Unit circle

    coAuthors.forEach((author, index) => {
        const radius = CONFIG.baseSize + (author.count * CONFIG.sizeMultiplier);

        // Material (defined first so it can be referenced in onError)
        const material = new THREE.MeshBasicMaterial({
            color: 0xffffff, // White tint for texture
            transparent: true
        });

        // Load Texture
        const texture = textureLoader.load(
            `assets/co_authors/${author.img}`,
            (loadedTexture) => {
                // Image aspect ratio adjustment (object-fit: cover)
                const image = loadedTexture.image;
                const aspect = image.width / image.height;

                loadedTexture.wrapS = THREE.ClampToEdgeWrapping;
                loadedTexture.wrapT = THREE.ClampToEdgeWrapping;
                loadedTexture.center.set(0.5, 0.5);

                if (aspect > 1) {
                    // Wider than tall: crop width
                    loadedTexture.repeat.set(1 / aspect, 1);
                    loadedTexture.offset.set((1 - (1 / aspect)) / 2, 0);
                } else {
                    // Taller than wide: crop height
                    loadedTexture.repeat.set(1, aspect);
                    loadedTexture.offset.set(0, (1 - aspect) / 2);
                }

                // Fix: The above offset logic assumes center (0.5, 0.5) is handled by offset, 
                // but Three.js texture offset is from bottom-left (0,0).
                // Actually, using center.set(0.5, 0.5) with repeat usually handles scaling from center,
                // but let's stick to the manual offset calculation which is robust.
                // Reset center to default if using manual offset
                loadedTexture.center.set(0, 0);

                material.map = loadedTexture;
                material.needsUpdate = true;
            }, // onLoad
            undefined, // onProgress
            (err) => {
                console.warn(`Failed to load texture for ${author.name}:`, err);
                material.color.setHex(CONFIG.colors[index % CONFIG.colors.length]);
                material.map = null;
                material.needsUpdate = true;
            }
        );
        // texture.minFilter = THREE.LinearFilter; // Set in onLoad or let default (LinearMipmapLinear)

        // Mesh
        const mesh = new THREE.Mesh(geometry, material);
        mesh.scale.set(radius, radius, 1);

        // Random Position (avoiding edges initially and text area)
        mesh.position.x = (Math.random() - 0.5) * (width - 200);
        mesh.position.y = (Math.random() - 0.5) * (height - 200 - CONFIG.textSafeArea) - (CONFIG.textSafeArea / 2);

        // Border Ring
        const borderGeo = new THREE.RingGeometry(1, 1.05, 64);
        const borderColor = CONFIG.colors[index % CONFIG.colors.length];
        const borderMat = new THREE.MeshBasicMaterial({ color: borderColor, side: THREE.DoubleSide });
        const border = new THREE.Mesh(borderGeo, borderMat);
        mesh.add(border); // Add border as child

        scene.add(mesh);

        // Physics Object
        bubbles.push({
            mesh: mesh,
            radius: radius,
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.2,
                (Math.random() - 0.5) * 0.2,
                0
            ),
            mass: radius // Mass proportional to size
        });
    });

    // --- Background Network Effect ---
    const particleCount = 150;
    const particles = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = [];

    for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * width * 1.5;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * height * 1.5;
        particlePositions[i * 3 + 2] = -50; // Behind bubbles

        particleVelocities.push({
            x: (Math.random() - 0.5) * 0.5,
            y: (Math.random() - 0.5) * 0.5
        });
    }

    particles.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMaterial = new THREE.PointsMaterial({
        color: CONFIG.colors[0], // Teal
        size: 3,
        transparent: true,
        opacity: 0.4
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);

    // Lines geometry
    const lineMaterial = new THREE.LineBasicMaterial({
        color: CONFIG.colors[1], // Orange
        transparent: true,
        opacity: 0.15
    });
    const linesGeometry = new THREE.BufferGeometry();
    const linesMesh = new THREE.LineSegments(linesGeometry, lineMaterial);
    scene.add(linesMesh);

    // --- Animation Loop ---
    const mouse = new THREE.Vector2(9999, 9999);

    function animate() {
        requestAnimationFrame(animate);

        // --- Update Background Particles ---
        const positions = particleSystem.geometry.attributes.position.array;
        const linePositions = [];

        for (let i = 0; i < particleCount; i++) {
            // Update position
            positions[i * 3] += particleVelocities[i].x;
            positions[i * 3 + 1] += particleVelocities[i].y;

            // Bounce off boundaries (wider than screen)
            if (positions[i * 3] < -width || positions[i * 3] > width) particleVelocities[i].x *= -1;
            if (positions[i * 3 + 1] < -height || positions[i * 3 + 1] > height) particleVelocities[i].y *= -1;

            // Connect nearby particles
            for (let j = i + 1; j < particleCount; j++) {
                const dx = positions[i * 3] - positions[j * 3];
                const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                const distSq = dx * dx + dy * dy;

                if (distSq < 200 * 200) { // Connection distance
                    linePositions.push(
                        positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
                        positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
                    );
                }
            }
        }

        particleSystem.geometry.attributes.position.needsUpdate = true;
        linesMesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));


        // Physics Update (Bubbles)
        for (let i = 0; i < bubbles.length; i++) {
            const b1 = bubbles[i];

            // Apply damping (none if 1.0) and clamp speed
            b1.velocity.multiplyScalar(CONFIG.damping);
            b1.velocity.clampLength(0, CONFIG.maxSpeed);

            // 1. Movement
            b1.mesh.position.add(b1.velocity);

            // 2. Wall Bouncing
            const halfW = width / 2;
            const halfH = height / 2;
            const margin = b1.radius;
            const topLimit = halfH - margin - CONFIG.textSafeArea;

            if (b1.mesh.position.x > halfW - margin) {
                b1.mesh.position.x = halfW - margin;
                b1.velocity.x *= -1;
            } else if (b1.mesh.position.x < -halfW + margin) {
                b1.mesh.position.x = -halfW + margin;
                b1.velocity.x *= -1;
            }

            if (b1.mesh.position.y > topLimit) {
                b1.mesh.position.y = topLimit;
                b1.velocity.y *= -1;
            } else if (b1.mesh.position.y < -halfH + margin) {
                b1.mesh.position.y = -halfH + margin;
                b1.velocity.y *= -1;
            }

            // 3. Bubble-Bubble Collision (Repulsion)
            for (let j = i + 1; j < bubbles.length; j++) {
                const b2 = bubbles[j];
                const dx = b2.mesh.position.x - b1.mesh.position.x;
                const dy = b2.mesh.position.y - b1.mesh.position.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const minDist = b1.radius + b2.radius;

                if (dist < minDist) {
                    // Collision detected
                    const angle = Math.atan2(dy, dx);
                    const tx = b1.mesh.position.x + Math.cos(angle) * minDist;
                    const ty = b1.mesh.position.y + Math.sin(angle) * minDist;

                    const ax = (tx - b2.mesh.position.x) * 0.05; // Spring force
                    const ay = (ty - b2.mesh.position.y) * 0.05;

                    b1.velocity.x -= ax;
                    b1.velocity.y -= ay;
                    b2.velocity.x += ax;
                    b2.velocity.y += ay;
                }
            }
        }

        renderer.render(scene, camera);
    }

    animate();

    // --- Resize Handler ---
    window.addEventListener('resize', () => {
        const newW = container.clientWidth;
        const newH = container.clientHeight;
        camera.left = newW / -2;
        camera.right = newW / 2;
        camera.top = newH / 2;
        camera.bottom = newH / -2;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH);
    });
};
