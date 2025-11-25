(function () {
    let isInitialized = false;
    let gansPath, gansLabel, vaesPath, vaesLabel, arPath, arLabel, diffusionPath, diffusionLabel;

    function initGenerativeLandscape() {
        const container = document.getElementById('generative-landscape');
        if (!container) return;

        // Check if visible to get dimensions
        const width = container.clientWidth || 600;
        const height = container.clientHeight || 400;

        // If we already have an SVG and dimensions haven't changed drastically, maybe just update?
        // But simple re-draw is safer for resize/init issues.
        container.innerHTML = '';

        const margin = { top: 50, right: 50, bottom: 50, left: 50 };

        const svg = d3.select(container)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('overflow', 'visible');

        // Coordinates
        const topNode = { x: width / 2, y: margin.top + 40, label: ["High", "Quality", "Samples"] };
        const leftNode = { x: margin.left + 60, y: height - margin.bottom - 40, label: ["Fast", "Sampling"] };
        const rightNode = { x: width - margin.right - 60, y: height - margin.bottom - 40, label: ["Mode", "Coverage", "(Diversity)"] };

        // Helper to draw wrapped text
        function drawText(group, textLines, x, y, align = "middle") {
            textLines.forEach((line, i) => {
                group.append('text')
                    .attr('x', x)
                    .attr('y', y + (i - (textLines.length - 1) / 2) * 20)
                    .text(line)
                    .attr('text-anchor', align)
                    .attr('fill', 'var(--text-primary)')
                    .style('font-size', '16px')
                    .style('font-weight', 'bold');
            });
        }

        // Draw Nodes (Circles)
        const nodes = [topNode, leftNode, rightNode];
        const nodeRadius = 60;

        nodes.forEach(node => {
            const g = svg.append('g');
            g.append('circle')
                .attr('cx', node.x)
                .attr('cy', node.y)
                .attr('r', nodeRadius)
                .attr('fill', 'var(--bg-primary)')
                .attr('stroke', 'var(--text-primary)')
                .attr('stroke-width', 2);

            drawText(g, node.label, node.x, node.y);
        });

        // Edges groups
        const edgesGroup = svg.append('g').lower(); // Draw behind nodes

        // GANs (Left -> Top)
        gansPath = edgesGroup.append('line')
            .attr('x1', leftNode.x)
            .attr('y1', leftNode.y)
            .attr('x2', topNode.x)
            .attr('y2', topNode.y)
            .attr('stroke', 'var(--accent-highlight)') // Orange
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '10,10')
            .attr('opacity', 0);

        gansLabel = edgesGroup.append('text')
            .attr('x', (leftNode.x + topNode.x) / 2 + 40)
            .attr('y', (leftNode.y + topNode.y) / 2)
            .text('GANs')
            .attr('fill', 'var(--accent-highlight)')
            .attr('font-weight', 'bold')
            .attr('opacity', 0);

        // VAEs (Left -> Right)
        vaesPath = edgesGroup.append('line')
            .attr('x1', leftNode.x)
            .attr('y1', leftNode.y)
            .attr('x2', rightNode.x)
            .attr('y2', rightNode.y)
            .attr('stroke', 'var(--accent-core)') // Teal
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '10,10')
            .attr('opacity', 0);

        vaesLabel = edgesGroup.append('text')
            .attr('x', (leftNode.x + rightNode.x) / 2)
            .attr('y', (leftNode.y + rightNode.y) / 2 - 20)
            .text('VAEs')
            .attr('text-anchor', 'middle')
            .attr('fill', 'var(--accent-core)')
            .attr('font-weight', 'bold')
            .attr('opacity', 0);

        // AR (Top -> Right)
        arPath = edgesGroup.append('line')
            .attr('x1', topNode.x)
            .attr('y1', topNode.y)
            .attr('x2', rightNode.x)
            .attr('y2', rightNode.y)
            .attr('stroke', '#9b59b6') // Purple
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '10,10')
            .attr('opacity', 0);

        arLabel = edgesGroup.append('text')
            .attr('x', (topNode.x + rightNode.x) / 2 - 90)
            .attr('y', (topNode.y + rightNode.y) / 2)
            .text('AR')
            .attr('fill', '#9b59b6')
            .attr('font-weight', 'bold')
            .attr('opacity', 0);

        // Diffusion Envelope
        const pad = 80;
        const envelopePoints = [
            [topNode.x, topNode.y - pad],
            [leftNode.x - pad, leftNode.y + pad / 2],
            [rightNode.x + pad, rightNode.y + pad / 2]
        ];

        const lineGenerator = d3.line()
            .curve(d3.curveCardinalClosed.tension(0.3));

        const envelopePathData = lineGenerator(envelopePoints);

        const diffusionGroup = svg.append('g').lower().lower();

        diffusionPath = diffusionGroup.append('path')
            .attr('d', envelopePathData)
            .attr('fill', 'none')
            .attr('stroke', '#3498db') // Blue
            .attr('stroke-width', 5)
            .attr('opacity', 0);

        diffusionLabel = diffusionGroup.append('text')
            .attr('x', topNode.x)
            .attr('y', topNode.y - pad - 20)
            .text('Diffusion')
            .attr('text-anchor', 'middle')
            .attr('fill', '#3498db')
            .attr('font-weight', 'bold')
            .attr('font-size', '24px')
            .attr('opacity', 0);

        // Update state immediately after drawing
        updateState();
    }

    function updateState() {
        const container = document.getElementById('generative-landscape');
        if (!container || !gansPath) return; // Return if not drawn yet

        // Indices
        let fragment = -1;
        if (window.Reveal && typeof Reveal.getIndices === 'function') {
            const indices = Reveal.getIndices();
            fragment = (indices && indices.f !== undefined) ? indices.f : -1;
        }

        const t = d3.transition().duration(500);

        // GANs (Fragment 0)
        const showGANs = fragment >= 0;
        gansPath.transition(t).attr('opacity', showGANs ? 1 : 0);
        gansLabel.transition(t).attr('opacity', showGANs ? 1 : 0);

        // VAEs (Fragment 1)
        const showVAEs = fragment >= 1;
        vaesPath.transition(t).attr('opacity', showVAEs ? 1 : 0);
        vaesLabel.transition(t).attr('opacity', showVAEs ? 1 : 0);

        // AR (Fragment 2)
        const showAR = fragment >= 2;
        arPath.transition(t).attr('opacity', showAR ? 1 : 0);
        arLabel.transition(t).attr('opacity', showAR ? 1 : 0);

        // Diffusion (Fragment 3)
        const showDiffusion = fragment >= 3;
        diffusionPath.transition(t).attr('opacity', showDiffusion ? 1 : 0);
        diffusionLabel.transition(t).attr('opacity', showDiffusion ? 1 : 0);
    }

    // Initialize
    if (!isInitialized) {
        // DOMContentLoaded might have already passed if script is injected dynamically
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initGenerativeLandscape);
        } else {
            initGenerativeLandscape();
        }

        // Reveal Events
        if (window.Reveal && typeof Reveal.on === 'function') {
            Reveal.on('ready', initGenerativeLandscape);
            Reveal.on('slidechanged', (event) => {
                const container = document.getElementById('generative-landscape');
                if (event.currentSlide && event.currentSlide.contains(container)) {
                    initGenerativeLandscape(); // Redraw to ensure correct size
                }
            });
            Reveal.on('fragmentshown', updateState);
            Reveal.on('fragmenthidden', updateState);
            Reveal.on('resize', initGenerativeLandscape);
        } else if (window.Reveal) {
            // Fallback if Reveal exists but not initialized fully yet (though usually methods are there)
            // If initialize happens later, we might miss the 'ready' event if we don't poll or wait.
            // But usually Reveal object has 'on' even before init in v4. 
            // If not, we might need to wait for 'ready' event on document or rely on index.html init.
            document.addEventListener('ready', function (event) {
                if (event.target.classList && event.target.classList.contains('reveal')) {
                    initGenerativeLandscape();
                }
            });
        }

        isInitialized = true;
    }
})();
