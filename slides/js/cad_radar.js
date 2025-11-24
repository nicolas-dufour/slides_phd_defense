(function () {
    'use strict';

    // Data
    const CAD_DATA = {
        axes: ['Single Object', 'Two Objects', 'Counting', 'Colors', 'Position', 'Color Attribution'],
        cad: [0.98, 0.59, 0.43, 0.77, 0.17, 0.24],
        others: {
            'SD v1.5': [0.97, 0.38, 0.35, 0.76, 0.04, 0.06],
            'Pixart alpha': [0.98, 0.50, 0.44, 0.80, 0.08, 0.07],
            'SD v2.1': [0.98, 0.51, 0.44, 0.85, 0.07, 0.17],
            'DALL-E 2': [0.94, 0.66, 0.49, 0.77, 0.10, 0.19],
            'SDXL': [0.98, 0.74, 0.39, 0.85, 0.15, 0.23]
        },
        // Custom ranges to better visualize differences
        ranges: {
            'Single Object': [0.90, 1.0],
            'Two Objects': [0.30, 0.80],
            'Counting': [0.30, 0.60],
            'Colors': [0.70, 0.90],
            'Position': [0.0, 0.25],
            'Color Attribution': [0.0, 0.30]
        }
    };

    const COLORS = {
        CAD: '#8dd3c7', // Teal from previous charts
        'SD v1.5': '#bebada',
        'Pixart alpha': '#fb8072',
        'SD v2.1': '#80b1d3',
        'DALL-E 2': '#fdb462',
        'SDXL': '#b3de69'
    };

    function plotCadRadars() {
        // Layout: 3 on top, 2 on bottom
        const models = ['SD v1.5', 'Pixart alpha', 'SD v2.1', 'DALL-E 2', 'SDXL'];
        
        models.forEach(model => {
            // Container ID convention: cad_radar_<sanitized_name>
            const id = `cad_radar_${model.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
            plotSingleCadRadar(id, model);
        });
    }

    function plotSingleCadRadar(containerId, compareModel) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Clear container
        container.innerHTML = '';

        // Theme colors
        const rootStyles = getComputedStyle(document.documentElement);
        const fgColor = rootStyles.getPropertyValue('--fg').trim() || '#e6e6e6';
        const isLightMode = fgColor === '#1a1a1a';
        const textColor = isLightMode ? '#1f2937' : fgColor;

        // Dimensions
        const width = container.offsetWidth;
        const height = container.offsetHeight || 250;
        const centerX = width / 2;
        // Move center up slightly to make room for bottom title
        const centerY = height / 2 - 15; 
        const radius = Math.min(width, height) / 2 - 35; // Margins for labels

        const svg = d3.select(container)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .style('overflow', 'visible');

        const g = svg.append('g')
            .attr('transform', `translate(${centerX},${centerY})`);

        // Normalization function
        function normalize(val, axisIndex) {
            const axisName = CAD_DATA.axes[axisIndex];
            const [min, max] = CAD_DATA.ranges[axisName] || [0, 1];
            return Math.max(0, Math.min(1, (val - min) / (max - min)));
        }

        // Grid
        const levels = 5;
        for (let i = 1; i <= levels; i++) {
            g.append('circle')
                .attr('r', radius * i / levels)
                .attr('fill', 'none')
                .attr('stroke', isLightMode ? '#333' : '#666')
                .attr('stroke-opacity', 0.2);
        }

        // Axes
        const numAxes = CAD_DATA.axes.length;
        const angleSlice = Math.PI * 2 / numAxes;

        CAD_DATA.axes.forEach((axis, i) => {
            const angle = angleSlice * i - Math.PI / 2;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            g.append('line')
                .attr('x1', 0).attr('y1', 0)
                .attr('x2', x).attr('y2', y)
                .attr('stroke', isLightMode ? '#333' : '#666')
                .attr('stroke-opacity', 0.3);

            // Labels
            const labelRadius = radius + 15;
            const labelX = Math.cos(angle) * labelRadius;
            const labelY = Math.sin(angle) * labelRadius;
            
            // Shorten labels if needed
            let labelText = axis;
            if (axis === 'Single Object') labelText = 'Single';
            if (axis === 'Two Objects') labelText = 'Two';
            if (axis === 'Color Attribution') labelText = 'ColorAttr';

            // Rotation logic
            let rotation = (angle * 180 / Math.PI);
            
            // Special case: Force 'Single Object' (top) and 'Color Attribution' (bottom-left-ish) to be straight?
            // Actually, 'Single Object' is usually at index 0 (-90 deg -> top).
            // 'Color Attribution' is index 5 (last one).
            
            // Let's just prevent rotation for top/bottom labels or specific ones requested
            // Requested: "single and color attribute should be rotated to be straight"
            // Single Object is index 0. Color Attribution is index 5.
            // Actually, let's check angles:
            // 6 axes. 0=-90(top), 1=-30, 2=30, 3=90(bottom), 4=150, 5=210 (or -150)
            
            let isStraight = false;
            if (axis === 'Single Object' || axis === 'Color Attribution' || axis === 'Colors') { 
                // Colors is at bottom (index 3), let's keep it straight too if it looks better
                rotation = 0;
                isStraight = true;
            } else {
                // Standard rotation for others
                if (rotation > 90) rotation -= 180;
                else if (rotation < -90) rotation += 180;
            }
            
            // Adjust position for straight text to avoid overlapping grid/axis
            let adjustedLabelX = labelX;
            let adjustedLabelY = labelY;
            
            if (axis === 'Single Object') adjustedLabelY -= 5; // Move up
            if (axis === 'Color Attribution') {
                 // This is at approx 300 degrees (or -60). Wait.
                 // 6 axes: 0, 60, 120, 180, 240, 300 degrees from top? 
                 // angleSlice = 60 deg = PI/3
                 // i=0: -90 (Top) -> Single Object
                 // i=1: -30 (Top Right) -> Two Objects
                 // i=2: 30 (Bottom Right) -> Counting
                 // i=3: 90 (Bottom) -> Colors
                 // i=4: 150 (Bottom Left) -> Position
                 // i=5: 210 aka -150 (Top Left) -> Color Attribution
                 
                 // If Color Attribution is top-left, moving it 'straight' might overlap line.
                 adjustedLabelX -= 5;
                 adjustedLabelY -= 5;
            }

            g.append('text')
                .attr('x', adjustedLabelX)
                .attr('y', adjustedLabelY)
                .attr('text-anchor', 'middle')
                .attr('dominant-baseline', 'middle')
                .attr('fill', textColor)
                .attr('font-size', '16px') // Increased font size
                .attr('font-weight', '600') // Bolder
                .attr('transform', `rotate(${rotation}, ${adjustedLabelX}, ${adjustedLabelY})`)
                .text(labelText);
        });

        // Radar Data
        function radarPath(values) {
            return values.map((val, i) => {
                const normVal = normalize(val, i);
                const angle = angleSlice * i - Math.PI / 2;
                const r = radius * normVal; 
                const x = Math.cos(angle) * r;
                const y = Math.sin(angle) * r;
                return [x, y];
            });
        }

        const cadValues = CAD_DATA.cad;
        const otherValues = CAD_DATA.others[compareModel];
        
        const cadPath = radarPath(cadValues);
        const otherPath = radarPath(otherValues);

        // Draw Comparison Polygon (Background)
        const otherColor = COLORS[compareModel];
        const otherPolygon = g.append('polygon')
            .attr('points', otherPath.map(p => p.join(',')).join(' '))
            .attr('fill', otherColor)
            .attr('fill-opacity', 0.2)
            .attr('stroke', otherColor)
            .attr('stroke-width', 2)
            .attr('transform', 'scale(0)');

        // Draw CAD Polygon (Foreground)
        const cadColor = COLORS['CAD'];
        const cadPolygon = g.append('polygon')
            .attr('points', cadPath.map(p => p.join(',')).join(' '))
            .attr('fill', cadColor)
            .attr('fill-opacity', 0.2)
            .attr('stroke', cadColor)
            .attr('stroke-width', 2)
            .attr('transform', 'scale(0)');

        // Title (Bottom)
        // "CAD vs {method}"
        const titleY = height / 2 + radius + 30; // Position below radar
        
        const titleText = g.append('text')
            .attr('x', 0)
            .attr('y', radius + 40) // Relative to center
            .attr('text-anchor', 'middle')
            .attr('font-size', '16px')
            .attr('font-weight', '600');

        titleText.append('tspan')
            .attr('fill', cadColor)
            .text('CAD');
            
        titleText.append('tspan')
            .attr('fill', textColor)
            .text(' vs ');
            
        titleText.append('tspan')
            .attr('fill', otherColor)
            .text(compareModel);

        // Tooltip
        const tooltip = d3.select('body').select('.cad-radar-tooltip');
        let tooltipDiv = tooltip.empty() ? d3.select('body').append('div').attr('class', 'cad-radar-tooltip') : tooltip;
        
        tooltipDiv
            .style('position', 'fixed')
            .style('background', isLightMode ? 'rgba(255, 255, 255, 0.95)' : 'rgba(0, 0, 0, 0.9)')
            .style('border', '1px solid ' + (isLightMode ? '#ccc' : '#444'))
            .style('border-radius', '6px')
            .style('padding', '8px')
            .style('pointer-events', 'none')
            .style('opacity', 0)
            .style('font-size', '12px')
            .style('color', textColor)
            .style('z-index', '10000');

        // Draw Points
        [
            { points: otherPath, values: otherValues, color: otherColor, name: compareModel },
            { points: cadPath, values: cadValues, color: cadColor, name: 'CAD' }
        ].forEach(set => {
            set.points.forEach((p, i) => {
                const axisName = CAD_DATA.axes[i];
                const val = set.values[i];
                
                g.append('circle')
                    .attr('cx', p[0]).attr('cy', p[1])
                    .attr('r', 0) // Start 0
                    .attr('class', 'radar-point')
                    .attr('fill', set.color)
                    .style('cursor', 'pointer')
                    .on('mouseover', (event) => {
                        d3.select(event.currentTarget).attr('r', 5);
                        tooltipDiv.style('opacity', 1)
                            .style('left', (event.clientX + 10) + 'px')
                            .style('top', (event.clientY - 10) + 'px')
                            .html(`
                                <strong>${axisName}</strong><br>
                                <span style="color:${set.color}">${set.name}: ${val.toFixed(2)}</span>
                            `);
                    })
                    .on('mouseout', (event) => {
                        d3.select(event.currentTarget).attr('r', 3);
                        tooltipDiv.style('opacity', 0);
                    })
                    .transition()
                    .delay(1500 + i * 50) // Animation delay
                    .duration(500)
                    .attr('r', 3);
            });
        });

        // Animation
        container._animateRadar = function() {
            otherPolygon.interrupt().attr('transform', 'scale(0)')
                .transition().duration(1200).ease(d3.easeElasticOut).attr('transform', 'scale(1)');
            
            cadPolygon.interrupt().attr('transform', 'scale(0)')
                .transition().delay(200).duration(1200).ease(d3.easeElasticOut).attr('transform', 'scale(1)');
            
            g.selectAll('.radar-point').attr('r', 0)
                .transition().delay((d, i) => 1000 + i * 50).duration(500).attr('r', 3);
        };
        
        // Initial animation
        setTimeout(() => {
             if(container._animateRadar) container._animateRadar();
        }, 100);
    }

    // Expose
    window.CAD = window.CAD || {};
    window.CAD.plotRadars = plotCadRadars;

})();
