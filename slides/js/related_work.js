
// Related Work Animations for PhD Defense Slides

const ANIMATION_CONFIG = {
    particleCount: 300,
    particleSize: 3,
    colors: {
        primary: '#4FD1C5', // Teal
        secondary: '#F6AD55', // Orange
        background: 'rgba(30, 30, 30, 0.0)', // Transparent
        text: '#E0E0E0'
    }
};

// Generic Animation Manager
function createAnimation(canvasId, initParticlesFn, drawFn) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    let ctx;
    let width, height;
    let particles = [];
    let animationFrameId;
    let isRunning = false;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        width = rect.width;
        height = rect.height;
        return true;
    }

    function loop() {
        if (!isRunning) return;
        drawFn(ctx, width, height, particles);
        animationFrameId = requestAnimationFrame(loop);
    }

    function start() {
        if (isRunning) return;
        if (!resize()) return; // Can't start if no size

        particles = initParticlesFn(width, height);
        isRunning = true;
        loop();
    }

    function stop() {
        isRunning = false;
        cancelAnimationFrame(animationFrameId);
    }

    // Use IntersectionObserver to start/stop based on visibility
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                start();
            } else {
                stop();
            }
        });
    });
    observer.observe(canvas);

    // Handle window resize
    window.addEventListener('resize', () => {
        if (isRunning) {
            resize();
            particles = initParticlesFn(width, height); // Re-init particles on resize
        }
    });
}

// 1. Vector Field Animation
window.initVectorFieldAnimation = function (canvasId) {
    createAnimation(canvasId,
        (w, h) => { // Init
            const p = [];
            for (let i = 0; i < ANIMATION_CONFIG.particleCount; i++) {
                p.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    history: [], // For trails
                    age: Math.random() * 100
                });
            }
            return p;
        },
        (ctx, width, height, particles) => { // Draw
            ctx.clearRect(0, 0, width, height);
            const centerX = width / 2;
            const centerY = height / 2;
            const radius = Math.min(width, height) * 0.25;

            // Define Vector Field Function
            const getVector = (x, y) => {
                const dx = x - centerX;
                const dy = y - centerY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx);

                // Force towards circle (Data Manifold)
                const diff = dist - radius;

                // Stronger pull when far, gentler when close
                const pullStrength = 0.08;
                const radialMag = -diff * pullStrength;

                // Rotation (Solenoidal component) - faster near manifold
                const rotMag = 1.5;

                const vx = (Math.cos(angle) * radialMag) - (Math.sin(angle) * rotMag);
                const vy = (Math.sin(angle) * radialMag) + (Math.cos(angle) * rotMag);
                return { vx, vy, dist, diff };
            };

            // 1. Draw Vector Field Grid (Background)
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.lineWidth = 1;
            const gridSize = 30;
            for (let x = gridSize / 2; x < width; x += gridSize) {
                for (let y = gridSize / 2; y < height; y += gridSize) {
                    const v = getVector(x, y);
                    const mag = Math.sqrt(v.vx * v.vx + v.vy * v.vy);
                    // Only draw vectors that aren't too small
                    if (mag > 0.5) {
                        const drawMag = Math.min(mag, 4); // Cap length
                        const scale = 8 / drawMag; // Visual scale

                        const endX = x + v.vx * scale * 0.3;
                        const endY = y + v.vy * scale * 0.3;

                        ctx.beginPath();
                        ctx.moveTo(x, y);
                        ctx.lineTo(endX, endY);
                        ctx.stroke();

                        // Small arrow head
                        const headLen = 2;
                        const angle = Math.atan2(endY - y, endX - x);
                        ctx.beginPath();
                        ctx.moveTo(endX, endY);
                        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
                        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
                        ctx.stroke();
                    }
                }
            }

            // 2. Update and Draw Particles
            particles.forEach(p => {
                const v = getVector(p.x, p.y);

                // Update
                p.x += v.vx * 0.2;
                p.y += v.vy * 0.2;
                p.age++;

                // Langevin Noise (decreases as we get closer to manifold/data)
                // Noise is high 'off-manifold' (start) and low 'on-manifold' (end)
                const distToManifold = Math.abs(v.diff);
                const noiseScale = Math.min(1.0, distToManifold / 50.0);

                p.x += (Math.random() - 0.5) * 1.0 * noiseScale;
                p.y += (Math.random() - 0.5) * 1.0 * noiseScale;

                // Color interpolation
                // Far: White/Grey (Noise)
                // Close: Teal (Data)
                const closeness = Math.max(0, 1 - (distToManifold / 100)); // 0 to 1
                // Simple lerp from white to teal (#4FD1C5)
                // White: 255, 255, 255
                // Teal: 79, 209, 197
                const r = Math.floor(255 + (79 - 255) * closeness);
                const g = Math.floor(255 + (209 - 255) * closeness);
                const b = Math.floor(255 + (197 - 255) * closeness);

                const alpha = Math.min(1, p.history.length / 5); // Fade in

                ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.6})`;
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;

                // Update History for Trails
                p.history.push({ x: p.x, y: p.y });
                if (p.history.length > 12) p.history.shift();

                // Draw Trail
                if (p.history.length > 1) {
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(p.history[0].x, p.history[0].y);
                    for (let i = 1; i < p.history.length; i++) {
                        ctx.lineTo(p.history[i].x, p.history[i].y);
                    }
                    ctx.stroke();
                }

                // Draw Head
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                ctx.fill();

                // Reset if stuck or randomly to keep flow alive
                // Reset to edges (noise) more often
                if (Math.random() < 0.005 || p.age > 400) {
                    // Spawn at random edge or center
                    if (Math.random() < 0.5) {
                        // Random position
                        p.x = Math.random() * width;
                        p.y = Math.random() * height;
                    } else {
                        // Spawn away from center to show convergence
                        const theta = Math.random() * Math.PI * 2;
                        const r = Math.min(width, height) * 0.5; // Edge
                        p.x = centerX + Math.cos(theta) * r;
                        p.y = centerY + Math.sin(theta) * r;
                    }
                    p.history = [];
                    p.age = 0;
                }
            });
        }
    );
};
