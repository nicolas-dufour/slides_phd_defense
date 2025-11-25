(function () {
    let isInitialized = false;
    let simulation;
    let nodes = [];

    function initConclusionSummary() {
        const container = document.getElementById('conclusion-summary-viz');
        if (!container) return;

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 500;

        // Clear previous
        container.innerHTML = '';
        if (simulation) simulation.stop();

        const svg = d3.select(container)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('overflow', 'visible');

        // Definitions for gradients/effects
        const defs = svg.append('defs');
        
        // Glow effect
        const glowFilter = defs.append("filter")
            .attr("id", "glow");
        glowFilter.append("feGaussianBlur")
            .attr("stdDeviation", "2.5")
            .attr("result", "coloredBlur");
        const feMerge = glowFilter.append("feMerge");
        feMerge.append("feMergeNode").attr("in", "coloredBlur");
        feMerge.append("feMergeNode").attr("in", "SourceGraphic");

        // Blur effect for fuzziness
        const blurFilter = defs.append("filter")
            .attr("id", "fuzz");
        blurFilter.append("feGaussianBlur")
            .attr("stdDeviation", "4")
            .attr("result", "blur");

        // Create nodes
        const numNodes = 100;
        nodes = d3.range(numNodes).map(i => ({
            id: i,
            x: width / 2 + (Math.random() - 0.5) * 300,
            y: height / 2 + (Math.random() - 0.5) * 300,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            r: 4 + Math.random() * 4,
            color: 'var(--text-primary)'
        }));

        const circles = svg.append('g')
            .selectAll('circle')
            .data(nodes)
            .join('circle')
            .attr('r', d => d.r)
            .attr('fill', d => d.color)
            .attr('opacity', 0.6);

        // Labels Group
        const labelsGroup = svg.append('g').attr('class', 'labels');

        // Simulation
        simulation = d3.forceSimulation(nodes)
            .force('charge', d3.forceManyBody().strength(-2))
            .force('collide', d3.forceCollide().radius(d => d.r + 2))
            // Friction to prevent explosion but allow movement
            .velocityDecay(0.4) 
            .on('tick', () => {
                circles
                    .attr('cx', d => d.x)
                    .attr('cy', d => d.y);
            });

        // Store references for updateState
        container._updateState = () => updateState(svg, width, height, circles, labelsGroup);
        container._updateState();
    }

    function updateState(svg, width, height, circles, labelsGroup) {
        if (!simulation) return;

        let fragment = -1;
        if (window.Reveal && typeof Reveal.getIndices === 'function') {
            const indices = Reveal.getIndices();
            fragment = (indices && indices.f !== undefined) ? indices.f : -1;
        }

        // Transition settings
        const t = d3.transition().duration(1000).ease(d3.easeCubicInOut);
        
        // Clear labels first
        labelsGroup.selectAll('text').remove();

        // Reset filters
        circles.style('filter', null);

        if (fragment < 0 || fragment === 0) {
            // State 0 & 1: Uncertainty
            // High entropy, fuzzy, random movement
            
            simulation.stop(); // Reconfigure forces
            
            // Strong random forces (heat)
            simulation
                .force('x', d3.forceX(width / 2).strength(0.01)) // Very weak centering
                .force('y', d3.forceY(height / 2).strength(0.01))
                .force('charge', d3.forceManyBody().strength(-10)) // Repel slightly
                .alphaTarget(0.3) // Keep moving constantly
                .restart();
            
            circles.transition(t)
                .attr('fill', 'var(--accent-highlight)') // Orange
                .attr('opacity', 0.6)
                .style('filter', 'url(#fuzz)'); // Apply fuzziness

            if (fragment === 0) {
                labelsGroup.append('text')
                    .attr('x', width / 2)
                    .attr('y', height / 2 + 180)
                    .attr('text-anchor', 'middle')
                    .attr('fill', 'var(--accent-highlight)')
                    .style('font-size', '24px')
                    .style('font-weight', 'bold')
                    .text('Uncertainty')
                    .attr('opacity', 0)
                    .transition(t)
                    .attr('opacity', 1);
            }

        } else if (fragment === 1) {
            // State 2: Conditioning -> Controllability
            // "Control the blobs"
            // Form 3 distinct, tight clusters
            
            simulation.stop();
            simulation.alphaTarget(0); // Let it settle
            
            const clusters = [
                { x: width * 0.25, y: height / 2, color: '#FF6B6B' }, // Red
                { x: width * 0.5,  y: height / 2, color: '#4ECDC4' }, // Teal
                { x: width * 0.75, y: height / 2, color: '#FFE66D' }  // Yellow
            ];

            // Assign nodes to clusters
            nodes.forEach(n => {
                n.cluster = Math.floor(Math.random() * 3);
            });

            simulation
                .force('x', d3.forceX(d => clusters[d.cluster].x).strength(0.2))
                .force('y', d3.forceY(d => clusters[d.cluster].y).strength(0.2))
                .force('charge', d3.forceManyBody().strength(-5)) // Pack tighter
                .alpha(1)
                .restart();

            circles.transition(t)
                .attr('fill', d => clusters[d.cluster].color)
                .attr('opacity', 0.9)
                .style('filter', null); // Remove fuzz

             labelsGroup.append('text')
                .attr('x', width / 2)
                .attr('y', height / 2 + 180)
                .attr('text-anchor', 'middle')
                .attr('fill', 'var(--accent-core)')
                .text('Controllability')
                .style('font-size', '24px')
                .style('font-weight', 'bold')
                .attr('opacity', 0)
                .transition(t)
                .attr('opacity', 1);

        } else if (fragment >= 2) {
            // State 3: Result (Smart Data Usage)
            // Crystal / Structured Grid
            
            const centerX = width / 2;
            const centerY = height / 2;
            const scale = 25;
            
            const side = Math.ceil(Math.sqrt(nodes.length));
            
            simulation.stop(); // Stop physics completely

            circles.transition(t)
                .attr('cx', (d, i) => {
                    const col = i % side;
                    return centerX + (col - side / 2) * scale;
                })
                .attr('cy', (d, i) => {
                    const row = Math.floor(i / side);
                    return centerY + (row - side / 2) * scale;
                })
                .attr('fill', '#2ecc71') // Green
                .attr('opacity', 1)
                .style('filter', 'url(#glow)');

            labelsGroup.append('text')
                .attr('x', width / 2)
                .attr('y', height / 2 + 180)
                .attr('text-anchor', 'middle')
                .attr('fill', '#2ecc71')
                .style('font-size', '28px')
                .style('font-weight', 'bold')
                .text('Smart Data Usage')
                .attr('opacity', 0)
                .transition(t)
                .attr('opacity', 1);
        }
    }

    // Initialization logic
    if (!isInitialized) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initConclusionSummary);
        } else {
            initConclusionSummary();
        }

        if (window.Reveal && typeof Reveal.on === 'function') {
            Reveal.on('ready', initConclusionSummary);
            Reveal.on('slidechanged', (event) => {
                const container = document.getElementById('conclusion-summary-viz');
                if (event.currentSlide && event.currentSlide.contains(container)) {
                    initConclusionSummary();
                }
            });
            Reveal.on('fragmentshown', () => {
                const container = document.getElementById('conclusion-summary-viz');
                if (container && container._updateState) container._updateState();
            });
            Reveal.on('fragmenthidden', () => {
                const container = document.getElementById('conclusion-summary-viz');
                if (container && container._updateState) container._updateState();
            });
            Reveal.on('resize', initConclusionSummary);
        }
        isInitialized = true;
    }
})();
