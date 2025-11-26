
(function () {
    // Don't initialize if p5 isn't loaded
    if (typeof p5 === 'undefined') {
        console.warn('p5.js not found. Score diffusion animation will not run.');
        return;
    }

    const sketchFactory = (containerId, config) => (p) => {
        let particles = [];
        let centers = [];
        let mode = config.startMode || 'data'; // 'data', 'forward', 'noise', 'reverse'
        let t = 0; // time parameter (0 to 100)
        const T_MAX = 100;

        p.setup = () => {
            const container = document.getElementById(containerId);
            if (!container) return;

            // Use container dimensions
            let canvas = p.createCanvas(container.clientWidth, container.clientHeight);
            canvas.parent(containerId);
            p.frameRate(30);

            // Define data distribution (Mixture of Gaussians)
            centers = [
                p.createVector(p.width * 0.3, p.height * 0.3),
                p.createVector(p.width * 0.7, p.height * 0.4),
                p.createVector(p.width * 0.5, p.height * 0.8)
            ];

            initParticles();

            // Hook into Reveal.js events
            if (window.Reveal) {
                Reveal.on('slidechanged', (event) => {
                    const containerEl = document.getElementById(containerId);
                    if (containerEl && event.currentSlide.contains(containerEl)) {
                        // If it's in a fragment, check if that fragment is visible
                        const fragment = containerEl.closest('.fragment');
                        if (fragment && !fragment.classList.contains('visible')) {
                            p.noLoop();
                            return;
                        }
                        resetAnimation();
                        p.loop();
                    } else {
                        p.noLoop();
                    }
                });

                Reveal.on('fragmentshown', (event) => {
                    const containerEl = document.getElementById(containerId);
                    if (containerEl && event.fragment.contains(containerEl)) {
                        // Resize in case it was display:none or had 0 dim
                        if (containerEl.clientWidth > 0 && (containerEl.clientWidth !== p.width || containerEl.clientHeight !== p.height)) {
                            p.resizeCanvas(containerEl.clientWidth, containerEl.clientHeight);
                            centers = [
                                p.createVector(p.width * 0.3, p.height * 0.3),
                                p.createVector(p.width * 0.7, p.height * 0.4),
                                p.createVector(p.width * 0.5, p.height * 0.8)
                            ];
                            initParticles();
                        }

                        resetAnimation();
                        p.loop();
                    }
                });

                Reveal.on('fragmenthidden', (event) => {
                    const containerEl = document.getElementById(containerId);
                    if (containerEl && event.fragment.contains(containerEl)) {
                        p.noLoop();
                    }
                });
            }
        };

        function initParticles() {
            particles = [];
            const count = config.particleCount || 150;
            for (let i = 0; i < count; i++) {
                particles.push(new Particle(p, centers));
            }
        }

        function resetAnimation() {
            mode = config.startMode || 'data';
            t = (mode === 'noise') ? T_MAX : 0;

            // If starting at noise, ensure valid state
            if (mode === 'noise') {
                // Start loop after a delay
                setTimeout(() => { mode = 'reverse'; }, 1000);
            } else {
                // Start loop after a delay
                setTimeout(() => { mode = 'forward'; }, 1000);
            }
        }

        p.draw = () => {
            p.background(20, 20, 30, 50); // fade effect

            // Draw Vector Field (Score) 
            if (config.showField || mode === 'reverse' || (mode === 'forward' && config.type === 'full')) {
                if (config.type !== 'forward') {
                    drawVectorField();
                }
            }

            // Update and Draw Particles
            for (let particle of particles) {
                if (config.staticData) {
                    particle.update(0); // Stay at data distribution
                } else {
                    particle.update(t); // Pass raw t (0-100)
                }
                particle.show();
            }

            // Draw Centers (Data Manifold)
            // Fade out centers as we get noisy
            let centerAlpha = 30;
            if (t > 50) centerAlpha = p.map(t, 50, 100, 30, 0);

            if (centerAlpha > 0) {
                p.noStroke();
                p.fill(255, 255, 255, centerAlpha);
                for (let c of centers) {
                    p.ellipse(c.x, c.y, 30, 30);
                }
            }

            // State Machine
            if (config.type === 'forward') {
                // Data -> Noise loop
                if (mode === 'forward') {
                    t++;
                    if (t >= T_MAX) {
                        mode = 'noise';
                        t = T_MAX;
                        // Reset
                        setTimeout(() => {
                            mode = 'data';
                            t = 0;
                            setTimeout(() => { mode = 'forward'; }, 500);
                        }, 1500);
                    }
                }
            } else if (config.type === 'reverse') {
                // Noise -> Data loop
                if (mode === 'reverse') {
                    t--;
                    if (t <= 0) {
                        mode = 'data';
                        t = 0;
                        // Reset
                        setTimeout(() => {
                            mode = 'noise';
                            t = T_MAX;
                            // Optional: Resample particles here for variation?
                            // particles.forEach(p => p.resetNoise()); 
                            setTimeout(() => { mode = 'reverse'; }, 500);
                        }, 2000);
                    }
                }
            } else {
                // Full Cycle (Standard / Score)
                if (mode === 'forward') {
                    t++;
                    if (t >= T_MAX) {
                        mode = 'noise';
                        t = T_MAX;
                        setTimeout(() => { mode = 'reverse'; }, 1000);
                    }
                } else if (mode === 'reverse') {
                    t--;
                    if (t <= 0) {
                        mode = 'data';
                        t = 0;
                        setTimeout(() => { mode = 'forward'; }, 2000);
                    }
                }
            }

            // Draw Progress Bar at the bottom
            drawProgressBar();
        };

        function drawProgressBar() {
            const barHeight = 4;
            const margin = 20;
            const barWidth = p.width - 2 * margin;
            const y = p.height - margin;

            // Draw background track
            p.noStroke();
            p.fill(255, 255, 255, 20);
            p.rect(margin, y, barWidth, barHeight, barHeight / 2);

            // Draw filled part
            const progress = t / T_MAX; // 0 to 1
            const fillWidth = barWidth * progress;

            // Gradient fill based on t
            // Start with blue (data), transition to red/orange (noise) or vice versa?
            // Or just use theme accent color
            // Let's use a nice gradient or solid accent color
            let c1 = p.color(79, 209, 197); // Teal (Data)
            let c2 = p.color(246, 173, 85); // Orange (Noise)
            let col = p.lerpColor(c1, c2, progress);

            p.fill(col);
            // Apply glow
            p.drawingContext.shadowBlur = 10;
            p.drawingContext.shadowColor = col.toString();

            p.rect(margin, y, fillWidth, barHeight, barHeight / 2);

            // Reset shadow
            p.drawingContext.shadowBlur = 0;

            // Optional: Draw a small indicator circle
            p.fill(255);
            p.ellipse(margin + fillWidth, y + barHeight / 2, 8, 8);

            // Label t
            p.noStroke();
            p.fill(255, 255, 255, 150);
            p.textSize(10);
            p.textAlign(p.RIGHT, p.BOTTOM);
            p.text("t=" + t, p.width - margin, y - 5);
        }

        function drawVectorField() {
            p.stroke(130, 130, 255, 150);
            p.strokeWeight(2);

            let spacing = 35;
            let time = t / 100.0;
            // Use the actual schedule noise level for the score calculation
            // sigma = sin(theta)
            let theta = time * p.HALF_PI;
            // Avoid sigma=0 at t=0
            theta = Math.max(0.1, theta);
            let sigma = Math.sin(theta) * 100; // Scale factor roughly matching pixel spread

            for (let x = 0; x < p.width; x += spacing) {
                for (let y = 0; y < p.height; y += spacing) {
                    let pos = p.createVector(x, y);
                    let score = computeScore(pos, sigma);

                    score.setMag(15);

                    p.push();
                    p.translate(x, y);
                    p.line(0, 0, score.x, score.y);

                    // Arrow head
                    p.rotate(score.heading());
                    let arrowSize = 5;
                    p.line(score.mag(), 0, score.mag() - arrowSize, -arrowSize);
                    p.line(score.mag(), 0, score.mag() - arrowSize, arrowSize);
                    p.pop();
                }
            }
        }

        function computeScore(pos, sigma) {
            let num = p.createVector(0, 0);
            let den = 0;
            let s2 = sigma * sigma;

            for (let center of centers) {
                let diff = p5.Vector.sub(center, pos);
                let distSq = diff.magSq();
                let weight = Math.exp(-distSq / (2 * s2));

                let term = p5.Vector.mult(diff, weight);

                num.add(term);
                den += weight;
            }

            if (den < 1e-10) return p.createVector(0, 0);

            num.div(den * s2);
            return num;
        }

        p.windowResized = () => {
            const container = document.getElementById(containerId);
            if (container) {
                p.resizeCanvas(container.clientWidth, container.clientHeight);
                // Recalculate centers relative to new size
                centers = [
                    p.createVector(p.width * 0.3, p.height * 0.3),
                    p.createVector(p.width * 0.7, p.height * 0.4),
                    p.createVector(p.width * 0.5, p.height * 0.8)
                ];
                // Update particles? They might be out of bounds.
                initParticles();
            }
        };
    };

    class Particle {
        constructor(p, centers) {
            this.p = p;
            this.centers = centers;

            // 1. Define Data Position (x0)
            this.assignDataPosition();

            // 2. Define Noise Position (epsilon)
            // Global gaussian centered on canvas
            this.assignNoisePosition();
        }

        assignDataPosition() {
            this.center = this.p.random(this.centers);
            let angle = this.p.random(this.p.TWO_PI);
            let r = this.p.randomGaussian(0, 10);
            this.x0 = p5.Vector.add(this.center, this.p.createVector(r * Math.cos(angle), r * Math.sin(angle)));
        }

        assignNoisePosition() {
            // Random position on canvas, loosely centered
            let centerX = this.p.width / 2;
            let centerY = this.p.height / 2;
            let spread = Math.min(this.p.width, this.p.height) * 0.4;

            let nx = this.p.randomGaussian(centerX, spread);
            let ny = this.p.randomGaussian(centerY, spread);
            this.epsilon = this.p.createVector(nx, ny);
        }

        update(t) {
            // t goes from 0 to 100
            let time = t / 100.0;

            // Use Cosine Schedule for Variance Preserving (VP) SDE visualization
            // x_t = cos(theta) * x0 + sin(theta) * epsilon
            // This keeps the aggregate variance roughly constant, avoiding the "dip" in the middle
            let theta = time * this.p.HALF_PI;

            let coefData = Math.cos(theta);
            let coefNoise = Math.sin(theta);

            // Since x0 and epsilon are absolute screen coordinates, we need to handle the "origin".
            // If we treat the center of the screen as origin:
            let center = this.p.createVector(this.p.width / 2, this.p.height / 2);

            // Vectors relative to center
            let vData = p5.Vector.sub(this.x0, center);
            let vNoise = p5.Vector.sub(this.epsilon, center);

            // Interpolate
            let vPos = p5.Vector.add(
                p5.Vector.mult(vData, coefData),
                p5.Vector.mult(vNoise, coefNoise)
            );

            // Back to absolute
            let pos = p5.Vector.add(center, vPos);

            // Add slight Brownian wiggle for "diffusion" feel
            if (time > 0 && time < 1) {
                let wiggleMag = 3.0 * Math.sin(time * Math.PI); // Peak wiggle in middle 
                pos.x += this.p.random(-wiggleMag, wiggleMag);
                pos.y += this.p.random(-wiggleMag, wiggleMag);
            }

            this.pos = pos;
        }

        show() {
            this.p.noStroke();
            this.p.fill(255, 200, 100, 200);
            this.p.ellipse(this.pos.x, this.pos.y, 6, 6);
        }
    }

    // Expose initializers
    window.initForwardAnimation = function () {
        if (document.getElementById('forward-process-canvas'))
            new p5(sketchFactory('forward-process-canvas', { type: 'forward', startMode: 'data' }));
    }

    window.initScoreAnimation = function () {
        if (document.getElementById('score-function-canvas'))
            new p5(sketchFactory('score-function-canvas', { type: 'full', startMode: 'data', staticData: true, showField: true }));
    }

    window.initReverseAnimation = function () {
        if (document.getElementById('reverse-process-canvas'))
            new p5(sketchFactory('reverse-process-canvas', { type: 'reverse', startMode: 'noise' }));
    }

    window.initAllScoreAnimations = function () {
        window.initForwardAnimation();
        window.initScoreAnimation();
        window.initReverseAnimation();
    }

})();
