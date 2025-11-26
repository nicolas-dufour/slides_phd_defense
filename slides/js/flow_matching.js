
(function () {
    if (typeof p5 === 'undefined') {
        console.warn('p5.js not found. Flow matching animation will not run.');
        return;
    }

    const sketchFactory = (containerId, mode) => (p) => {
        // mode: 'sde' or 'ode'
        let trajectories = [];
        const NUM_PARTICLES = 50;
        const T_STEPS = 100;
        let isPlaying = true;
        let animationFrame = 0;

        // Data Distribution parameters (Mixture of Gaussians at t=0)
        // We simulate reverse process: t=1 (Noise) -> t=0 (Data)
        const mus = [-100, 100]; // Scaled for screen
        const sigmas = [30, 30];
        const weights = [0.5, 0.5];

        p.setup = () => {
            const container = document.getElementById(containerId);
            if (!container) return;
            
            let canvas = p.createCanvas(container.clientWidth, container.clientHeight);
            canvas.parent(containerId);
            p.frameRate(30);

            resetTrajectories();

            if (window.Reveal) {
                Reveal.on('slidechanged', (event) => {
                    const containerEl = document.getElementById(containerId);
                    if (containerEl && event.currentSlide.contains(containerEl)) {
                        resetTrajectories();
                        animationFrame = 0;
                        isPlaying = true;
                        p.loop();
                    } else {
                        p.noLoop();
                    }
                });
            }
        };

        p.windowResized = () => {
            const container = document.getElementById(containerId);
            if (container) {
                p.resizeCanvas(container.clientWidth, container.clientHeight);
                resetTrajectories();
            }
        };

        function resetTrajectories() {
            trajectories = [];
            animationFrame = 0;
            
            // Initialize particles at t=1 (Noise)
            // Standard Normal N(0, 1) scaled
            // Screen Y range: roughly -150 to 150 centered
            for (let i = 0; i < NUM_PARTICLES; i++) {
                let y = p.randomGaussian(0, 60); // Start variance
                trajectories.push([{t: 1.0, y: y}]);
            }
        }

        function getVPParams(t) {
            // Simple linear noise schedule beta(t)
            // alpha_bar(t) approx e^(-0.5 * t^2) ?
            // Let's use a simple schedule for visualization
            // sigma(t) = t, alpha(t) = 1 (Rectified Flow / ODE)? 
            // No, prompt asks for Score/SDE transition.
            
            // VP Schedule
            // log_alpha_bar = -0.25 * t^2 - 0.5 * t (example)
            // Let's stick to something simple:
            // Data at t=0. Noise at t=1.
            // alpha_bar goes from 1 to near 0.
            
            // Using a cosine schedule or linear beta
            // Let's approximate:
            // mean_coeff(t) to Data.
            
            // Let's use the analytical GMM score for the true distribution
            // p_t(x) = sum w_i N(x; mu_i * sqrt(alpha_bar), 1 - alpha_bar + sigma_i^2 * alpha_bar)
            // Wait, variance of x_t is 1.
            
            // Let's simplify physics for visualization.
            // x_t = (1-t) * x_data + t * x_noise (Flow Matching / Rectified Flow)
            // This gives straight lines for ODE.
            // But we want "SDE vs ODE from Gaussian to Mixture".
            // Let's use the geometric mixing (VP SDE).
            
            // t goes 1 -> 0
            // at t, signal_scale = cos(0.5 * PI * (1-t)) ? No.
            // Let's use linear interpolation of standard deviations for simplicity of code,
            // but make it look like diffusion.
            
            // Let's implement the Score Function for:
            // p_t(x) = w1 * N(x; mu1, var(t)) + w2 * N(x; mu2, var(t))
            // We assume mu moves from 0 to mu_data linearly?
            // No, in VP SDE, the means decay to 0 as t->1.
            
            // Let's just use the Flow Matching formulation (Optimal Transport).
            // It's cleaner and fits the "Score to Flow" narrative (Flow Matching is the ODE limit with straight paths).
            // AND the prompt asks for "Score based modeling to flow matching".
            // Showing the "Probability Flow ODE" of a VP SDE is curved.
            // Showing "Flow Matching" is straight.
            
            // I will stick to VP-SDE physics because the user specifically asked for "ODE vs SDE for a 1D diffusion process".
            // Physics:
            // beta_min = 0.1, beta_max = 20
            // beta(t) = beta_min + t(beta_max - beta_min)
            // This is complicated to integrate in JS 60fps.
            
            // Alternative:
            // Define p_t(x) explicitly as a GMM that interpolates between N(0, I) and Data.
            // t in [0, 1]. t=1 is Noise, t=0 is Data.
            // mu_i(t) = mu_i_data * (1-t)
            // sigma^2(t) = sigma_data^2 * (1-t)^2 + 1 * t^2  (Variance interpolation)
            
            // Score = grad_x log p_t(x).
            
            return {}; 
        }

        // Compute Score of GMM at x, t
        // t goes 1 (Noise) -> 0 (Data)
        function getScore(x, t) {
            // Interpolation schedule (Variance Preserving-ish)
            // We want t=1: N(0, scale^2)
            // t=0: GMM(mus, sigmas)
            
            // Let's use a simplified schedule:
            // mean_t = mean_0 * (1-t)
            // var_t = var_0 * (1-t)^2 + noise_scale^2 * t^2
            // This is basically Optimal Transport conditional flow.
            // But we need the Score of the marginal.
            
            let num = 0;
            let den = 0;
            
            // For visualization scale
            const noise_std = 60; 
            
            for(let k=0; k<mus.length; k++) {
                // Mean interpolation: moves from mu_k to 0? 
                // No, Reverse process: Noise(0) to Data(mu_k).
                // t: 1->0.
                // At t=1 (Start of reverse), we want Noise. 
                // At t=0 (End of reverse), we want Data.
                
                // Let's say x_t = (1-t)*x_0 + t*epsilon. (Standard FM)
                // Wait, if t=1 is noise, t=0 is data.
                // x_t = t * epsilon + (1-t) * x_data.
                // This is straight line.
                // Trajectory: straight.
                
                // If we want SDE wiggle, we need to add noise in the update.
                // The drift is v(x,t).
                // For FM, v(x,t) = E[x_1 - x_0 | x_t].
                
                // Let's stick to VP SDE physics for the "Curved" look if we want.
                // But "Flow Matching" implies straight lines usually.
                // Prompt: "how you go from the SDE to the ODE ... visualize the ODE vs the SDE".
                // Usually this comparison shows that SDE is wiggly and Probability Flow ODE is smooth (and curved for VP, straight for Rectified).
                
                // I will use the VP-SDE formulation because it contrasts SDE/ODE best.
                
                // alpha_bar_t = cos^2(t * PI/2).  t: 0 (Data) -> 1 (Noise).
                // Reverse: t goes 1 -> 0.
                
                let time_fwd = t; // 1 down to 0
                let alpha_bar = Math.cos(time_fwd * Math.PI / 2) ** 2;
                let sqrt_alpha = Math.sqrt(alpha_bar);
                let sqrt_one_minus_alpha = Math.sqrt(1 - alpha_bar);
                
                let mu_k = mus[k];
                // Marginal mean and var for component k
                let mu_t = mu_k * sqrt_alpha;
                let var_t = (sigmas[k]**2) * alpha_bar + (noise_std**2) * (1 - alpha_bar);
                
                // Gaussian PDF value (unnormalized is fine for ratio)
                let diff = x - mu_t;
                let exponent = -0.5 * diff * diff / var_t;
                let pdf = Math.exp(exponent) / Math.sqrt(var_t); // weight * pdf
                
                // Weighted sum
                let w = weights[k];
                let wk_pk = w * pdf;
                
                // Score of component k: -(x - mu_t) / var_t
                let score_k = -diff / var_t;
                
                num += wk_pk * score_k;
                den += wk_pk;
            }
            
            if (den < 1e-10) return 0;
            return num / den;
        }

        p.draw = () => {
            p.background(20, 20, 30); // Clear background
            
            // Draw grid / Time axis
            p.stroke(255, 255, 255, 20);
            p.line(0, p.height/2, p.width, p.height/2);
            
            // Labels
            p.noStroke();
            p.fill(255, 255, 255, 100);
            p.textAlign(p.CENTER);
            p.text("Time t", p.width/2, p.height - 10);
            p.text("Noise", 30, p.height/2 - 10);
            p.text("Data", p.width - 30, p.height/2 - 10);

            // Simulation Step
            if (isPlaying && trajectories[0].length < T_STEPS) {
                let current_step = trajectories[0].length;
                let t_prev = 1.0 - (current_step - 1) / T_STEPS;
                let t_curr = 1.0 - current_step / T_STEPS;
                let dt = t_curr - t_prev; // Negative
                
                // Physics parameters
                // Using Variance Preserving (VP) SDE scalings adapted for pixel units
                // x is in pixels. score is in 1/pixels.
                // We scale the diffusion coefficient beta by SIGMA_DATA^2 to match units.
                
                const SIGMA_DATA = 60; // Used for noise scaling
                
                // Beta schedule
                let beta = 0.1 + 10 * t_prev; 
                
                // Effective diffusion coefficient for pixel space
                // g^2 = beta * SIGMA_DATA^2
                let g_squared = beta * (SIGMA_DATA * SIGMA_DATA);
                
                for (let traj of trajectories) {
                    let last = traj[traj.length - 1];
                    let x = last.y;
                    let t = last.t;
                    
                    let score = getScore(x, t);
                    
                    // Drift terms
                    // f(x,t) = -0.5 * beta * x
                    let drift_mean = -0.5 * beta * x;
                    
                    // Score term: - g^2 * score (or -0.5 * g^2 * score for ODE)
                    let drift_score = - g_squared * score; 
                    
                    if (mode === 'ode') {
                        drift_score = - 0.5 * g_squared * score; 
                    }
                    
                    // Total drift contribution
                    // dt is negative, so we reverse the sign logic implicitly
                    // e.g. if drift is positive (away from 0), and dt is negative, dx is negative?
                    // Wait.
                    // Forward SDE: dx = f dt + ...
                    // Reverse SDE: dx = [f - g^2 score] d_tau
                    // d_tau = -dt.
                    // So dx = - [f - g^2 score] dt = [-f + g^2 score] dt? No.
                    // Let's stick to: dx = Total_Drift * dt.
                    // Total_Drift for Reverse process (in forward time t going 1->0)
                    // should be the "Reverse Drift" with sign flip?
                    // Reverse Drift (in tau): f_rev = f - g^2 s.
                    // dx/dtau = f_rev.
                    // dx/dt = dx/dtau * dtau/dt = f_rev * (-1).
                    // So dx = - (f - g^2 s) * dt.
                    //      = (-f + g^2 s) * dt.
                    // f = -0.5 beta x.
                    // -f = 0.5 beta x. (Expansion).
                    // + g^2 s. (Towards modes).
                    
                    // My previous code: drift_x = -0.5 beta x.
                    // dx = (drift_x + drift_score) * dt.
                    // This means dx = (-0.5 beta x - g^2 s) * dt.
                    // Since dt < 0:
                    // dx = (0.5 beta x + g^2 s) * |dt|.
                    // This matches (-f + g^2 s). Correct.
                    
                    let dx = (drift_mean + drift_score) * dt;
                    
                    if (mode === 'sde') {
                        // Add noise
                        // g(t) = sqrt(beta) * SIGMA_DATA (for units)
                        // dw = random * sqrt(|dt|)
                        // term = g * dw
                        let g = Math.sqrt(beta) * SIGMA_DATA;
                        let noise = p.randomGaussian(0, 1) * Math.sqrt(Math.abs(dt)) * g;
                        dx += noise;
                    }
                    
                    traj.push({
                        t: t_curr,
                        y: x + dx
                    });
                }
            } else {
                // Reset loop
                animationFrame++;
                if (animationFrame > 100) { // Pause at end
                    resetTrajectories();
                }
            }

            // Draw Trajectories
            p.noFill();
            p.strokeWeight(1.5);
            
            for (let traj of trajectories) {
                if (mode === 'sde') {
                    p.stroke(246, 173, 85, 100); // Orange for SDE
                } else {
                    p.stroke(79, 209, 197, 100); // Teal for ODE
                }
                
                p.beginShape();
                for (let pt of traj) {
                    // Map t (1 -> 0) to X (0 -> width)
                    // t=1 is x=0 (Noise)
                    // t=0 is x=width (Data)
                    let px = p.map(pt.t, 1, 0, 50, p.width - 50);
                    let py = p.height/2 + pt.y;
                    p.vertex(px, py);
                }
                p.endShape();
            }
            
            // Draw Target Distribution (Data) at right side
            drawDistribution(p.width - 50, 0);
            
            // Draw Source Distribution (Noise) at left side
            drawDistribution(50, 1);
        };
        
        function drawDistribution(x_pos, t_val) {
            // Draw the PDF vertically
            p.stroke(255, 255, 255, 50);
            p.strokeWeight(1);
            p.noFill();
            
            p.beginShape();
            for (let y = -200; y <= 200; y+=5) {
                // Approximate PDF density for visualization
                // Use getScore's implicit PDF logic or just draw ideal
                let pdf = 0;
                if (Math.abs(t_val - 1) < 0.1) { // Noise
                     pdf = Math.exp(-0.5 * (y/60)**2);
                } else { // Data
                     // GMM
                     let v1 = Math.exp(-0.5 * ((y - mus[0])/sigmas[0])**2);
                     let v2 = Math.exp(-0.5 * ((y - mus[1])/sigmas[1])**2);
                     pdf = v1 + v2;
                }
                
                let amp = 30 * pdf;
                p.vertex(x_pos + amp, p.height/2 + y);
            }
            p.endShape();
        }
    };

    window.initSdeAnimation = function () {
        if (document.getElementById('sde-canvas'))
            new p5(sketchFactory('sde-canvas', 'sde'));
    }

    window.initOdeAnimation = function () {
        if (document.getElementById('ode-canvas'))
            new p5(sketchFactory('ode-canvas', 'ode'));
    }

})();

