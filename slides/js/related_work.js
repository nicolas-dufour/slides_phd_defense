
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
                    history: [] // For trails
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
                const radialMag = -diff * 0.05;

                // Rotation (Solenoidal component)
                const rotMag = 2.0;

                const vx = (Math.cos(angle) * radialMag) - (Math.sin(angle) * rotMag);
                const vy = (Math.sin(angle) * radialMag) + (Math.cos(angle) * rotMag);
                return { vx, vy };
            };

            // 1. Draw Vector Field Grid (Background)
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            const gridSize = 40;
            for (let x = gridSize / 2; x < width; x += gridSize) {
                for (let y = gridSize / 2; y < height; y += gridSize) {
                    const v = getVector(x, y);
                    const mag = Math.sqrt(v.vx * v.vx + v.vy * v.vy);
                    if (mag > 0.1) {
                        const scale = Math.min(mag, 5) / mag * 15; // Normalize length for display
                        const endX = x + v.vx / mag * scale;
                        const endY = y + v.vy / mag * scale;

                        ctx.beginPath();
                        ctx.moveTo(x, y);
                        ctx.lineTo(endX, endY);
                        ctx.stroke();

                        // Small arrow head
                        const headLen = 3;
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
            ctx.fillStyle = ANIMATION_CONFIG.colors.primary;
            ctx.strokeStyle = 'rgba(79, 209, 197, 0.5)'; // Teal with opacity

            particles.forEach(p => {
                const v = getVector(p.x, p.y);

                // Update
                p.x += v.vx * 0.15;
                p.y += v.vy * 0.15;

                // Langevin Noise
                p.x += (Math.random() - 0.5) * 0.5;
                p.y += (Math.random() - 0.5) * 0.5;

                // Update History for Trails
                p.history.push({ x: p.x, y: p.y });
                if (p.history.length > 15) p.history.shift();

                // Draw Trail
                if (p.history.length > 1) {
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
                if (Math.random() < 0.002) {
                    p.x = Math.random() * width;
                    p.y = Math.random() * height;
                    p.history = [];
                }
            });
        }
    );
};

// 2. Forward Diffusion Animation
window.initForwardDiffusionAnimation = function (canvasId) {
    let time = 0;
    createAnimation(canvasId,
        (w, h) => {
            const p = [];
            const cx = w / 2;
            const cy = h / 2;
            for (let i = 0; i < ANIMATION_CONFIG.particleCount; i++) {
                let x, y;
                const r = Math.random();
                if (r < 0.6) {
                    const angle = Math.random() * Math.PI * 2;
                    x = Math.cos(angle) * 50;
                    y = Math.sin(angle) * 50;
                } else if (r < 0.8) {
                    x = (Math.random() < 0.5 ? -20 : 20) + (Math.random() - 0.5) * 10;
                    y = -15 + (Math.random() - 0.5) * 10;
                } else {
                    const angle = Math.random() * Math.PI;
                    x = Math.cos(angle) * 30;
                    y = Math.sin(angle) * 30 + 10;
                }
                p.push({ originX: cx + x, originY: cy + y, x: cx + x, y: cy + y });
            }
            return p;
        },
        (ctx, width, height, particles) => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = ANIMATION_CONFIG.colors.secondary;
            const cx = width / 2;
            const cy = height / 2;
            const noiseLevel = (Math.sin(time * 0.02) + 1) / 2;

            particles.forEach((p, i) => {
                const noiseX = (Math.sin(i * 12.9898 + time * 0.1) * width * 0.4) + cx;
                const noiseY = (Math.cos(i * 78.233 + time * 0.1) * height * 0.4) + cy;
                p.x = p.originX * (1 - noiseLevel) + noiseX * noiseLevel;
                p.y = p.originY * (1 - noiseLevel) + noiseY * noiseLevel;
                ctx.beginPath();
                ctx.arc(p.x, p.y, ANIMATION_CONFIG.particleSize, 0, Math.PI * 2);
                ctx.fill();
            });
            time++;
        }
    );
};

// 3. Reverse Diffusion Animation
window.initReverseDiffusionAnimation = function (canvasId) {
    let time = 0;
    createAnimation(canvasId,
        (w, h) => {
            const p = [];
            const cx = w / 2;
            const cy = h / 2;
            for (let i = 0; i < ANIMATION_CONFIG.particleCount; i++) {
                let x, y;
                const r = Math.random();
                if (r < 0.6) {
                    const angle = Math.random() * Math.PI * 2;
                    x = Math.cos(angle) * 50;
                    y = Math.sin(angle) * 50;
                } else if (r < 0.8) {
                    x = (Math.random() < 0.5 ? -20 : 20) + (Math.random() - 0.5) * 10;
                    y = -15 + (Math.random() - 0.5) * 10;
                } else {
                    const angle = Math.random() * Math.PI;
                    x = Math.cos(angle) * 30;
                    y = Math.sin(angle) * 30 + 10;
                }
                p.push({ targetX: cx + x, targetY: cy + y, x: Math.random() * w, y: Math.random() * h });
            }
            return p;
        },
        (ctx, width, height, particles) => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = ANIMATION_CONFIG.colors.primary;
            const cx = width / 2;
            const cy = height / 2;
            const loopTime = (time * 0.01) % 1.5;
            let progress = loopTime;
            if (progress > 1) progress = 1;

            particles.forEach((p, i) => {
                const noiseX = (Math.sin(i * 12.9898) * width * 0.4) + cx;
                const noiseY = (Math.cos(i * 78.233) * height * 0.4) + cy;
                p.x = noiseX * (1 - progress) + p.targetX * progress;
                p.y = noiseY * (1 - progress) + p.targetY * progress;
                ctx.beginPath();
                ctx.arc(p.x, p.y, ANIMATION_CONFIG.particleSize, 0, Math.PI * 2);
                ctx.fill();
            });
            time++;
        }
    );
};

// 4. Flow Matching Animation (Space-Time View)
window.initFlowMatchingAnimation = function (canvasId) {
    createAnimation(canvasId,
        (w, h) => {
            const p = [];
            const count = 80; // Number of paths

            for (let i = 0; i < count; i++) {
                // 1D Gaussian at t=0 (Left side of screen)
                // Centered vertically
                const yStart = h * 0.5 + (Math.random() + Math.random() + Math.random() - 1.5) * h * 0.1;

                // 2-Mode Gaussian Mixture at t=1 (Right side of screen)
                // Mode 1: 30% height, Mode 2: 70% height
                const mode = Math.random() < 0.5 ? 0.3 : 0.7;
                const yEnd = h * mode + (Math.random() + Math.random() + Math.random() - 1.5) * h * 0.1;

                // Pre-calculate Brownian Bridge noise for Diffusion path
                const steps = 100;
                const noisePath = new Float32Array(steps);
                let val = 0;
                for (let j = 1; j < steps; j++) {
                    val += (Math.random() - 0.5) * 20; // Random walk
                    noisePath[j] = val;
                }
                // Bridge adjustment: B(t) = W(t) - (t/T)*W(T)
                const lastVal = noisePath[steps - 1];
                for (let j = 0; j < steps; j++) {
                    const t = j / (steps - 1);
                    noisePath[j] = noisePath[j] - t * lastVal;
                }

                p.push({
                    yStart,
                    yEnd,
                    noisePath,
                    progress: Math.random(), // Staggered start
                    speed: 0.003 + Math.random() * 0.002
                });
            }
            return p;
        },
        (ctx, width, height, particles) => {
            ctx.clearRect(0, 0, width, height);

            // Draw Labels
            ctx.font = "16px Outfit";
            ctx.textAlign = "center";
            ctx.fillStyle = ANIMATION_CONFIG.colors.text;
            ctx.fillText("t=0 (Gaussian)", 60, 30);
            ctx.fillText("t=1 (Mixture)", width - 60, 30);

            // Draw Paths (Trails)
            ctx.lineWidth = 1;

            particles.forEach(p => {
                // 1. Flow Matching (Straight) - Teal
                // Draw full path faintly
                ctx.strokeStyle = 'rgba(79, 209, 197, 0.15)'; // Teal low opacity
                ctx.beginPath();
                ctx.moveTo(0, p.yStart);
                ctx.lineTo(width, p.yEnd);
                ctx.stroke();

                // 2. Diffusion (Noisy) - Orange
                // Draw full path faintly
                ctx.strokeStyle = 'rgba(246, 173, 85, 0.15)'; // Orange low opacity
                ctx.beginPath();
                for (let j = 0; j < p.noisePath.length; j++) {
                    const t = j / (p.noisePath.length - 1);
                    const x = t * width;
                    const yLinear = (1 - t) * p.yStart + t * p.yEnd;
                    const y = yLinear + p.noisePath[j];
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            });

            // Draw Moving Particles
            particles.forEach(p => {
                p.progress += p.speed;
                if (p.progress > 1) p.progress = 0;

                const x = p.progress * width;

                // Flow Particle
                const yFlow = (1 - p.progress) * p.yStart + p.progress * p.yEnd;
                ctx.fillStyle = ANIMATION_CONFIG.colors.primary;
                ctx.beginPath();
                ctx.arc(x, yFlow, 4, 0, Math.PI * 2);
                ctx.fill();

                // Diffusion Particle
                // Interpolate noise path
                const idx = Math.floor(p.progress * (p.noisePath.length - 1));
                const noise = p.noisePath[idx];
                const yDiff = yFlow + noise;

                ctx.fillStyle = ANIMATION_CONFIG.colors.secondary;
                ctx.beginPath();
                ctx.arc(x, yDiff, 4, 0, Math.PI * 2);
                ctx.fill();
            });

            // Legend
            ctx.textAlign = "left";
            ctx.fillStyle = ANIMATION_CONFIG.colors.primary;
            ctx.fillText("● Flow (ODE)", width / 2 - 100, height - 20);
            ctx.fillStyle = ANIMATION_CONFIG.colors.secondary;
            ctx.fillText("● Diffusion (SDE)", width / 2 + 20, height - 20);
        }
    );
};
