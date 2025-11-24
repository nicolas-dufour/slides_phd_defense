(function () {
    'use strict';

    // Data from TikZ
    // Colors are approximated from TikZ names
    const colors = {
        red: '#ef4444',       // Ours
        LimeGreen: '#84cc16', // Pixart-alpha
        Peach: '#fdba74',     // CAD
        teal: '#14b8a6',      // SDXL
        violet: '#8b5cf6',    // SD2.1 / SD1.5
        Lavender: '#c4b5fd'   // Janus (commented out in TikZ but good to have)
    };

    const dataGeneval = [
        { label: 'Ours', x: 1200000, y: 0.55, color: colors.red, radius: 15, isOurs: true },
        { label: 'Pixart-α', x: 25500000, y: 0.48, color: colors.LimeGreen, radius: 25 },
        { label: 'CAD', x: 20000000, y: 0.50, color: colors.Peach, radius: 15 },
        { label: 'SDXL', x: 5850000000, y: 0.55, color: colors.teal, radius: 50 }, // Scaled up for visibility
        { label: 'SD2.1', x: 5850000000, y: 0.5, color: colors.violet, radius: 30 }
    ];

    const dataDPG = [
        { label: 'Ours', x: 1200000, y: 0.79, color: colors.red, radius: 15, isOurs: true },
        { label: 'Pixart-α', x: 25500000, y: 0.71, color: colors.LimeGreen, radius: 25 },
        // CAD commented out in TikZ
        { label: 'SDXL', x: 5850000000, y: 0.75, color: colors.teal, radius: 50 },
        { label: 'SD 1.5', x: 5850000000, y: 0.63, color: colors.violet, radius: 30 }
    ];

    function plotImageNetBubbles() {
        createBubblePlot('bubble_plot_geneval', dataGeneval, 'Geneval Overall scores', [0.4, 0.65]);
        createBubblePlot('bubble_plot_dpg', dataDPG, 'DPG Benchmark Overall scores', [0.55, 0.85]);
    }

    function createBubblePlot(containerId, data, yLabel, yDomain) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        // Dimensions
        const margin = { top: 20, right: 30, bottom: 50, left: 60 };
        const width = container.offsetWidth;
        const height = 400;
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        // Get theme
        const rootStyles = getComputedStyle(document.documentElement);
        const fgColor = rootStyles.getPropertyValue('--fg').trim() || '#333';
        const isLightMode = fgColor === '#1a1a1a'; // Heuristic based on sota_comparison.js
        const axisColor = isLightMode ? '#4b5563' : '#e6e6e6';
        const gridColor = isLightMode ? '#e5e7eb' : '#404040';

        const svg = d3.select(container)
            .append('svg')
            .attr('width', '100%')
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`)
            .attr('preserveAspectRatio', 'xMidYMid meet');

        // Background
        svg.append('rect')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('fill', isLightMode ? '#f9fafb' : '#1e1e1e') // gray!5 equiv
            .attr('rx', 8);

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Scales
        // X is log scale from ~10^6 to ~10^10
        const xDomain = [1000000, 15000000000]; // 10^6 to slightly over 10^10
        const xScale = d3.scaleLog()
            .domain(xDomain)
            .range([0, innerWidth]);

        const yScale = d3.scaleLinear()
            .domain(yDomain)
            .range([innerHeight, 0]);

        // Grid
        // X grid
        g.append('g')
            .attr('class', 'grid x-grid')
            .attr('transform', `translate(0,${innerHeight})`)
            .call(d3.axisBottom(xScale)
                .tickSize(-innerHeight)
                .tickFormat('')
                .ticks(5))
            .call(g => g.select('.domain').remove())
            .call(g => g.selectAll('line').attr('stroke', gridColor).attr('stroke-dasharray', '4,4'));

        // Y grid
        g.append('g')
            .attr('class', 'grid y-grid')
            .call(d3.axisLeft(yScale)
                .tickSize(-innerWidth)
                .tickFormat('')
                .ticks(5))
            .call(g => g.select('.domain').remove())
            .call(g => g.selectAll('line').attr('stroke', gridColor).attr('stroke-dasharray', '4,4'));

        // Axes
        // X Axis
        g.append('g')
            .attr('transform', `translate(0,${innerHeight})`)
            .call(d3.axisBottom(xScale).ticks(5, ".0s")) // Format like 10^6, 10^7 etc if possible, or SI
            .call(g => g.select('.domain').attr('stroke', axisColor))
            .call(g => g.selectAll('text').attr('fill', axisColor).style('font-size', '12px'));

        // X Label
        g.append('text')
            .attr('x', innerWidth / 2)
            .attr('y', innerHeight + 40)
            .attr('fill', axisColor)
            .style('text-anchor', 'middle')
            .style('font-size', '14px')
            .text('Train Dataset Size (log. scale)');

        // Y Axis
        g.append('g')
            .call(d3.axisLeft(yScale).ticks(5))
            .call(g => g.select('.domain').attr('stroke', axisColor))
            .call(g => g.selectAll('text').attr('fill', axisColor).style('font-size', '12px'));

        // Y Label
        g.append('text')
            .attr('transform', 'rotate(-90)')
            .attr('x', -innerHeight / 2)
            .attr('y', -45)
            .attr('fill', axisColor)
            .style('text-anchor', 'middle')
            .style('font-size', '14px')
            .text(yLabel);

        // Data Bubbles
        const bubbles = g.selectAll('.bubble-group')
            .data(data)
            .enter()
            .append('g')
            .attr('class', 'bubble-group')
            .attr('data-is-ours', d => d.isOurs ? 'true' : 'false')
            .attr('transform', d => `translate(${xScale(d.x)},${yScale(d.y)})`)
            .style('opacity', d => d.isOurs ? 0 : 1); // Initially hide 'Ours'

        // Main semi-transparent bubble
        bubbles.append('circle')
            .attr('r', 0) // Start at 0 for animation
            .attr('fill', d => d.color)
            .attr('fill-opacity', 0.4)
            .attr('stroke', d => d.color)
            .attr('stroke-width', 1)
            .transition()
            .duration(1000)
            .ease(d3.easeBackOut)
            .attr('r', d => d.radius);

        // Center dot
        bubbles.append('circle')
            .attr('r', 2)
            .attr('fill', d => d.color)
            .attr('fill-opacity', 1);

        // Labels
        bubbles.append('text')
            .attr('dx', d => d.radius + 5)
            .attr('dy', 4)
            .text(d => d.label)
            .attr('fill', d => d.color)
            .style('font-size', '14px')
            .style('font-weight', 'bold')
            .style('opacity', 0)
            .transition()
            .delay(500)
            .duration(500)
            .style('opacity', 1);
    }

    function toggleOurs(visible) {
        const opacity = visible ? 1 : 0;
        d3.selectAll('.bubble-group[data-is-ours="true"]')
            .transition()
            .duration(1000)
            .style('opacity', opacity);
    }

    // Expose
    window.MIRO = window.MIRO || {};
    window.MIRO.plotImageNetBubbles = plotImageNetBubbles;

    // Auto-render logic
    function init() {
        if (!window.Reveal) return;

        // Helper to render if visible
        function tryRender() {
             const container = document.getElementById('bubble_plot_geneval');
             if (container && container.offsetWidth > 0) {
                 plotImageNetBubbles();
                 
                 // Check if fragment is already visible
                 const fragment = document.getElementById('show-ours-fragment');
                 if (fragment && fragment.classList.contains('visible')) {
                     toggleOurs(true);
                 }
             }
        }

        // On slide change
        window.Reveal.on('slidechanged', function(event) {
            if (event.currentSlide.querySelector('#bubble_plot_geneval')) {
                 tryRender();
            }
        });

        // On fragment shown
        window.Reveal.on('fragmentshown', function(event) {
            if (event.fragment.id === 'show-ours-fragment') {
                toggleOurs(true);
            }
        });

        // On fragment hidden
        window.Reveal.on('fragmenthidden', function(event) {
            if (event.fragment.id === 'show-ours-fragment') {
                toggleOurs(false);
            }
        });

        // On initial ready
        window.Reveal.on('ready', function(event) {
            if (event.currentSlide.querySelector('#bubble_plot_geneval')) {
                 tryRender();
            }
        });
        
        // Fallback: try now
        tryRender();
    }

    // Run init
    init();

})();
