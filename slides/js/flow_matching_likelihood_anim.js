
const flowLikelihoodSketch = (p) => {
    let trajectories = [];
    let numTrajectories = 120;
    let particles = [];
    let isAnimating = true;
    let animTime = 0;
    
    // Colors from theme
    const c_bg = p.color('#121212');
    const c_text = p.color('#E0E0E0');
    const c_text_sec = p.color('#A0A0A0');
    const c_accent_core = p.color('#4FD1C5'); // Teal
    const c_accent_highlight = p.color('#F6AD55'); // Orange
    const c_accent_noise = p.color('#FC8181'); // Red
    const c_accent_success = p.color('#68D391'); // Green
    
    // Distribution parameters
    const sourceMean = 0;
    const sourceStd = 1;
    
    const targetMean1 = -2.5;
    const targetStd1 = 0.6;
    const targetMean2 = 2.5;
    const targetStd2 = 0.6;
    const w1 = 0.5;
    
    // Canvas settings
    const margin = 50;
    
    p.setup = () => {
        // Create canvas that fits the container
        const container = document.getElementById('flow-likelihood-vis');
        const w = container ? container.offsetWidth : 800;
        const h = 550;
        p.createCanvas(w, h).parent('flow-likelihood-vis');
        p.textFont('Outfit, sans-serif');
        
        generateTrajectories();
        resetParticles();
    };

    p.draw = () => {
        p.clear(); // Transparent background
        
        // Draw static trajectories
        drawTrajectories();
        
        // Animate particles
        updateAndDrawParticles();
        
        // Draw distributions
        drawDistributions();
        
        // Draw info
        drawInfo();
        
        if (isAnimating) {
            animTime += 0.004; // Slightly slower for elegance
            if (animTime > 1.4) { // Pause at end
                animTime = -0.3; // Pause at start
                resetParticles();
            }
        }
    };
    
    function generateTrajectories() {
        trajectories = [];
        // Sample uniformly in probability space [0, 1]
        for (let i = 0; i <= numTrajectories; i++) {
            let u = i / numTrajectories;
            u = 0.001 + u * 0.998; // Avoid edges
            
            const x0 = inverseErf(2*u - 1) * sourceStd * Math.sqrt(2) + sourceMean;
            const x1 = inverseMixCDF(u);
            
            trajectories.push({
                u: u,
                x0: x0,
                x1: x1
            });
        }
    }
    
    function resetParticles() {
        const u1 = 0.25; // High likelihood (Contracting/Stable relative to void)
        const u2 = 0.5;  // Low likelihood (Expanding)
        
        particles = [
            createParticle(u1, 'High Likelihood', c_accent_success),
            createParticle(u2, 'Low Likelihood', c_accent_noise)
        ];
    }
    
    function createParticle(u, label, col) {
        const x0 = inverseErf(2*u - 1) * sourceStd * Math.sqrt(2) + sourceMean;
        const x1 = inverseMixCDF(u);
        
        const eps = 0.001;
        const u_plus = Math.min(0.999, u + eps);
        const x0_plus = inverseErf(2*u_plus - 1) * sourceStd * Math.sqrt(2) + sourceMean;
        const x1_plus = inverseMixCDF(u_plus);
        
        const dx0 = x0_plus - x0;
        const dx1 = x1_plus - x1;
        const expansion = dx1 / dx0; 
        const divergence = Math.log(expansion);
        
        const p0 = pdfNormal(x0, sourceMean, sourceStd);
        const p1 = pdfMix(x1);
        
        return {
            u, x0, x1, label, col,
            divergence,
            logP0: Math.log(p0),
            logP1: Math.log(p1),
            expansion
        };
    }
    
    function updateAndDrawParticles() {
        let t = Math.max(0, Math.min(1, animTime));
        
        particles.forEach(part => {
            const x = part.x0 * (1-t) + part.x1 * t;
            
            const px = p.map(x, -6, 6, margin, p.width - margin);
            const py = p.map(t, 0, 1, p.height - margin - 80, margin + 80);
            
            // Glow effect
            p.noStroke();
            p.fill(p.red(part.col), p.green(part.col), p.blue(part.col), 50);
            p.circle(px, py, 20);
            
            p.fill(part.col);
            p.circle(px, py, 8);
            
            // Draw trail
            p.stroke(part.col);
            p.strokeWeight(2);
            p.line(
                p.map(part.x0, -6, 6, margin, p.width - margin),
                p.map(0, 0, 1, p.height - margin - 80, margin + 80),
                px, py
            );
        });
    }
    
    function drawTrajectories() {
        p.strokeWeight(1);
        trajectories.forEach((traj, i) => {
            const alpha = 30;
            
            const px0 = p.map(traj.x0, -6, 6, margin, p.width - margin);
            const py0 = p.map(0, 0, 1, p.height - margin - 80, margin + 80);
            const px1 = p.map(traj.x1, -6, 6, margin, p.width - margin);
            const py1 = p.map(1, 0, 1, p.height - margin - 80, margin + 80);
            
            p.stroke(255, 255, 255, alpha);
            p.line(px0, py0, px1, py1);
        });
    }
    
    function drawDistributions() {
        // Source (Bottom)
        p.fill(p.red(c_accent_core), p.green(c_accent_core), p.blue(c_accent_core), 40); // Semi-transparent Teal
        p.stroke(c_accent_core);
        p.strokeWeight(2);
        p.beginShape();
        for (let i = 0; i <= p.width; i+=5) {
            const x = p.map(i, margin, p.width - margin, -6, 6);
            // Clip range
            if (x < -6 || x > 6) continue;
            
            const val = pdfNormal(x, sourceMean, sourceStd);
            const y = p.map(0, 0, 1, p.height - margin - 80, margin + 80) + val * 60; // Scale up
            p.vertex(i, y);
        }
        p.vertex(p.width - margin, p.map(0, 0, 1, p.height - margin - 80, margin + 80));
        p.vertex(margin, p.map(0, 0, 1, p.height - margin - 80, margin + 80));
        p.endShape(p.CLOSE);
        
        // Target (Top)
        p.fill(p.red(c_accent_highlight), p.green(c_accent_highlight), p.blue(c_accent_highlight), 40); // Semi-transparent Orange
        p.stroke(c_accent_highlight);
        p.strokeWeight(2);
        p.beginShape();
        for (let i = 0; i <= p.width; i+=5) {
            const x = p.map(i, margin, p.width - margin, -6, 6);
            if (x < -6 || x > 6) continue;
            
            const val = pdfMix(x);
            const y = p.map(1, 0, 1, p.height - margin - 80, margin + 80) - val * 60;
            p.vertex(i, y);
        }
        p.vertex(p.width - margin, p.map(1, 0, 1, p.height - margin - 80, margin + 80));
        p.vertex(margin, p.map(1, 0, 1, p.height - margin - 80, margin + 80));
        p.endShape(p.CLOSE);
        
        // Labels
        p.noStroke();
        p.textSize(14);
        p.textStyle(p.BOLD);
        
        p.fill(c_accent_core);
        p.textAlign(p.CENTER);
        p.text("Source P0", p.width/2, p.height - margin - 15);
        
        p.fill(c_accent_highlight);
        p.text("Target P1", p.width/2, margin + 30);
    }
    
    function drawInfo() {
        let t = Math.max(0, Math.min(1, animTime));
        
        const p1 = particles[0]; // Green
        const p2 = particles[1]; // Red
        
        drawParticleStats(p1, 60, t, true); // Left align
        drawParticleStats(p2, p.width - 60, t, false); // Right align
        
        // Time Labels
        p.fill(c_text_sec);
        p.textSize(12);
        p.textStyle(p.NORMAL);
        p.textAlign(p.RIGHT);
        p.text("t=0", margin - 10, p.height - margin - 75);
        p.text("t=1", margin - 10, margin + 85);
        
        p.stroke(255, 255, 255, 30);
        p.strokeWeight(1);
        p.line(margin, p.height - margin - 80, p.width - margin, p.height - margin - 80);
        p.line(margin, margin + 80, p.width - margin, margin + 80);
    }
    
    function drawParticleStats(part, xOffset, t, isLeft) {
        p.push();
        p.translate(xOffset, p.height/2);
        
        p.textAlign(isLeft ? p.LEFT : p.RIGHT);
        p.textSize(16);
        p.textStyle(p.BOLD);
        p.fill(part.col);
        
        let currentDiv = part.divergence * t; 
        let costVal = part.divergence * t; 
        
        let yStart = -60;
        let lh = 25;
        
        p.text(part.label, 0, yStart);
        
        p.textStyle(p.NORMAL);
        p.fill(c_text);
        p.textSize(14);
        p.text(`log p(x₀): ${part.logP0.toFixed(2)}`, 0, yStart + lh);

        // Visual Bar for Cost
        let barWidth = 100;
        let barHeight = 8;
        let costRatio = Math.abs(costVal) / 2.0; 
        costRatio = Math.min(1, costRatio);
        
        // Draw Cost Text Label
        p.fill(c_text);
        let labelWidth = p.textWidth("Cost:");
        let padding = 10;
        
        p.text(`Cost:`, 0, yStart + lh*2);
        
        // Calculate Bar Position
        let barX;
        if (isLeft) {
             // [Label] [Bar] [Value]
             // Label starts at 0.
             barX = labelWidth + padding;
        } else {
             // [Value] [Bar] [Label]
             // Label ends at 0 (Right align).
             // Bar should be to the left of label.
             barX = -labelWidth - padding - barWidth;
        }
        
        let barY = yStart + lh*2 - barHeight + 2;
        
        p.noStroke();
        p.fill(50);
        p.rect(barX, barY, barWidth, barHeight, 4); // Background
        
        // Foreground Bar
        // For right align, we might want to fill from right to left? 
        // Standard rect draws from top-left (x,y).
        // If we want it to look attached to the label, for left side it grows right.
        // For right side, it should visually grow left? Or just fill left-to-right inside the box is fine.
        
        p.fill(costVal > 0 ? c_accent_noise : c_accent_success);
        p.rect(barX, barY, barWidth * costRatio, barHeight, 4);
        
        // Draw Cost Value
        // Left side: to the right of bar
        // Right side: to the left of bar
        let valueX = isLeft ? barX + barWidth + padding : barX - padding;
        
        p.text(`${costVal > 0 ? '+' : ''}${costVal.toFixed(2)}`, valueX, yStart + lh*2);


        // Final Result
        let currentLogP = part.logP0 - costVal;
        p.fill(part.col);
        p.textStyle(p.BOLD);
        p.textSize(16);
        p.text(`log p(xₜ): ${currentLogP.toFixed(2)}`, 0, yStart + lh*3.5);
        
        p.pop();
    }

    // Math Helpers
    function pdfNormal(x, mu, sig) {
        return Math.exp(-0.5 * Math.pow((x - mu) / sig, 2)) / (sig * Math.sqrt(2 * Math.PI));
    }
    
    function pdfMix(x) {
        return w1 * pdfNormal(x, targetMean1, targetStd1) + (1-w1) * pdfNormal(x, targetMean2, targetStd2);
    }
    
    function cdfNormal(x, mu, sig) {
        return 0.5 * (1 + erf((x - mu) / (sig * Math.sqrt(2))));
    }
    
    function erf(z) {
        const t = 1.0 / (1.0 + 0.5 * Math.abs(z));
        const ans = 1 - t * Math.exp(-z*z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
        return z >= 0 ? ans : -ans;
    }
    
    function inverseErf(x) {
        const a = 0.147; 
        const sign = x < 0 ? -1 : 1;
        const y = Math.abs(x);
        const t1 = 2/(Math.PI*a) + Math.log(1-y**2)/2;
        const t2 = Math.log(1-y**2)/a;
        return sign * Math.sqrt( Math.sqrt(t1**2 - t2) - t1 );
    }
    
    function inverseMixCDF(u) {
        let low = -10;
        let high = 10;
        for(let i=0; i<20; i++) {
            let mid = (low + high) / 2;
            let val = w1 * cdfNormal(mid, targetMean1, targetStd1) + (1-w1) * cdfNormal(mid, targetMean2, targetStd2);
            if (val < u) low = mid;
            else high = mid;
        }
        return (low + high) / 2;
    }
};

new p5(flowLikelihoodSketch);
