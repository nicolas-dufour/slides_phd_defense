
window.CAD = window.CAD || {};

window.CAD.initCFGAnimation = function() {
    if (window.cfgP5Instance) {
        return; // Already initialized
    }

    let cfgSketch = function(p) {
        let unconditionalCenter;
        let conditionalCenter;
        let unconditionalRadius = 150;
        let conditionalRadius = 40;
        let omega = 5.0; // Guidance scale
        let currentParticle;
        let path = [];
        let stepCount = 0;
        let maxSteps = 200;
        let stepSize = 1.5;
        
        p.setup = function() {
            let container = document.getElementById('cfg-animation-container');
            if (!container) return;
            
            let w = container.offsetWidth || 800;
            let h = container.offsetHeight || 300;
            p.createCanvas(w, h);
            p.frameRate(60);
            
            initCenters();
            resetParticle();
        };

        function initCenters() {
            unconditionalCenter = p.createVector(p.width / 2, p.height / 2);
            // Conditional center is offset but inside
            conditionalCenter = p.createVector(p.width / 2 + 60, p.height / 2 - 40);
        }

        function resetParticle() {
            // Start random position around the canvas, outside manifolds
            let angle = p.random(p.TWO_PI);
            let dist = p.random(160, 200);
            currentParticle = p.createVector(
                p.width/2 + p.cos(angle) * dist, 
                p.height/2 + p.sin(angle) * dist
            );
            path = [currentParticle.copy()];
            stepCount = 0;
        }

        p.draw = function() {
            // Verify container still exists (e.g. if slide changed drastically, though Reveal usually keeps DOM)
            if (!document.getElementById('cfg-animation-container')) return;
            
            p.clear(); 
            
            // Draw Manifolds with Gradients
            let ctx = p.drawingContext;
            
            // Unconditional Manifold (Gradient Blob)
            let uncondGrad = ctx.createRadialGradient(
                unconditionalCenter.x, unconditionalCenter.y, 0,
                unconditionalCenter.x, unconditionalCenter.y, unconditionalRadius
            );
            uncondGrad.addColorStop(0, 'rgba(100, 100, 100, 0.4)');
            uncondGrad.addColorStop(1, 'rgba(100, 100, 100, 0)');
            ctx.fillStyle = uncondGrad;
            p.noStroke();
            p.ellipse(unconditionalCenter.x, unconditionalCenter.y, unconditionalRadius * 2);
            
            // Conditional Manifold (Gradient Blob)
            let condGrad = ctx.createRadialGradient(
                conditionalCenter.x, conditionalCenter.y, 0,
                conditionalCenter.x, conditionalCenter.y, conditionalRadius
            );
            condGrad.addColorStop(0, 'rgba(79, 209, 197, 0.6)');
            condGrad.addColorStop(1, 'rgba(79, 209, 197, 0)');
            ctx.fillStyle = condGrad;
            p.ellipse(conditionalCenter.x, conditionalCenter.y, conditionalRadius * 2);
            
            // Labels
            p.textSize(12);
            p.textAlign(p.CENTER);
            p.fill(180); // Slightly brighter text
            p.text("Unconditional Manifold", unconditionalCenter.x, unconditionalCenter.y + unconditionalRadius - 20);
            p.fill(79, 209, 197);
            p.text("Conditional Region", conditionalCenter.x, conditionalCenter.y - conditionalRadius - 10);

            if (!currentParticle) return;

            // Update Logic (Same as before)
            if (stepCount < maxSteps) {
                // Check if reached target
                if (p.dist(currentParticle.x, currentParticle.y, conditionalCenter.x, conditionalCenter.y) < 5) {
                    stepCount = maxSteps + 1; // Finish early
                } else {
                     // Calculate Vectors
                    // Vector towards Unconditional Center (Generic Denoising)
                    let toUncond = p5.Vector.sub(unconditionalCenter, currentParticle);
                    
                    // Vector towards Conditional Center (Specific Denoising)
                    let toCond = p5.Vector.sub(conditionalCenter, currentParticle);
                    
                    // Normalize base vectors (assume unit steps for direction)
                    toUncond.normalize();
                    toCond.normalize();
                    
                    // The CFG update:
                    let v_cond = p5.Vector.sub(conditionalCenter, currentParticle).normalize().mult(stepSize);
                    let v_uncond = p5.Vector.sub(unconditionalCenter, currentParticle).normalize().mult(stepSize);

                    // Difference: (v_cond - v_uncond)
                    let diff = p5.Vector.sub(v_cond, v_uncond);
                    
                    // Guidance term
                    let guidance = p5.Vector.mult(diff, omega);
                    
                    // Final step
                    let step = p5.Vector.add(v_cond, guidance);
                    
                    currentParticle.add(step);
                    path.push(currentParticle.copy());
                    stepCount++;
                }
            } else {
                 // Wait a bit then reset
                 if (stepCount > maxSteps + 60) {
                     resetParticle();
                 } else {
                     stepCount++;
                 }
            }

            // Draw Path with Fade
            p.noFill();
            p.strokeWeight(2);
            // Gradient path if possible, or just white
            p.stroke(255, 255, 255, 100);
            p.beginShape();
            path.forEach(v => p.vertex(v.x, v.y));
            p.endShape();

            // Draw Particle with Glow
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'white';
            p.fill(255);
            p.noStroke();
            p.circle(currentParticle.x, currentParticle.y, 8); // Slightly larger
            ctx.shadowBlur = 0; // Reset shadow

            // Draw Vectors (Visualization) at the head
            if (stepCount < maxSteps) {
                let head = currentParticle;
                let v_cond = p5.Vector.sub(conditionalCenter, head).normalize().mult(40);
                let v_uncond = p5.Vector.sub(unconditionalCenter, head).normalize().mult(40);
                
                // Draw Unconditional Direction (Gray)
                drawArrow(p, head, v_uncond, p.color(150, 150, 150, 100));
                
                // Draw Conditional Direction (Teal)
                drawArrow(p, head, v_cond, p.color(79, 209, 197, 100));

                // Calculate and Draw Guided Direction (Red/Highlight)
                // guided = v_cond + omega * (v_cond - v_uncond)
                // Note: v_cond and v_uncond are just visual vectors here (length 40), 
                // so we can use the same math to show visual resultant
                let diff = p5.Vector.sub(v_cond, v_uncond);
                let guided = p5.Vector.add(v_cond, p5.Vector.mult(diff, omega));
                
                // Scale down guided vector if it's too huge for visualization
                // but keep direction
                if (guided.mag() > 60) {
                    guided.setMag(60);
                }
                
                drawArrow(p, head, guided, p.color(255, 100, 100, 255));
            }
            
            // Legend/Info
            p.noStroke();
            p.textAlign(p.LEFT);
            p.textSize(14);
            p.fill(255);
            p.text(`Guidance Scale ω = ${omega}`, 10, 20);
            
            // Legend for Arrows
            p.textSize(12);
            
            // Unconditional
            p.fill(150, 150, 150);
            p.text("Unconditional Score", 10, 45);
            p.stroke(150, 150, 150, 150);
            p.strokeWeight(2);
            p.line(130, 40, 150, 40); // Small line sample
            p.noStroke();

            // Conditional
            p.fill(79, 209, 197);
            p.text("Conditional Score", 10, 65);
            p.stroke(79, 209, 197, 150);
            p.strokeWeight(2);
            p.line(130, 60, 150, 60);
            p.noStroke();

            // Guided
            p.fill(255, 100, 100);
            p.text("Guided Score", 10, 85);
            p.stroke(255, 100, 100, 200);
            p.strokeWeight(2);
            p.line(130, 80, 150, 80);
            p.noStroke();
        };

        function drawArrow(p, base, vec, color) {
            p.push();
            p.stroke(color);
            p.strokeWeight(3); // Thicker arrows
            p.fill(color);
            p.translate(base.x, base.y);
            p.line(0, 0, vec.x, vec.y);
            p.rotate(vec.heading());
            let arrowSize = 6; // Larger arrow head
            p.translate(vec.mag() - arrowSize, 0);
            p.triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
            p.pop();
        }

        p.windowResized = function() {
            let container = document.getElementById('cfg-animation-container');
            if (container) {
                p.resizeCanvas(container.offsetWidth, container.offsetHeight || 300);
                initCenters();
            }
        };
    };

    window.cfgP5Instance = new p5(cfgSketch, 'cfg-animation-container');
};

