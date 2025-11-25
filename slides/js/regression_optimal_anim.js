(function () {
    'use strict';

    // Coordinates
    // Canada (Approx Western Canada/Rockies for pine)
    const COORD_CANADA = [-115, 52]; 
    // Norway
    const COORD_NORWAY = [10, 62];
    
    // Approximate mean (midpoint)
    // Simple average for visualization purposes
    const COORD_MEAN = [
        (COORD_CANADA[0] + COORD_NORWAY[0]) / 2,
        (COORD_CANADA[1] + COORD_NORWAY[1]) / 2
    ];

    const IMG_CANADA = 'assets/geoloc/canada_pine.jpg';
    const IMG_NORWAY = 'assets/geoloc/norway_pine.jpg';

    // We need to persist these variables to replay the animation
    let isInitialized = false;
    let replayAnimation = null;

    function initRegressionOptimalAnim() {
        const container = document.getElementById('regression_optimal_anim');
        if (!container) return;

        // If already initialized, just replay
        if (isInitialized && replayAnimation) {
            replayAnimation();
            return;
        }
        
        // Check if SVG exists (safety check) but we rely on isInitialized flag
        if (container.querySelector('svg')) {
             isInitialized = true;
             // Ideally we should capture the existing setup, but if we lost reference, we might need to clear.
             // For simplicity, if isInitialized was lost (e.g. page reload), we proceed.
             // But if it's just a slide change, we might still be here.
             // Let's assume if we are here and SVG exists, we might need to re-bind or just clear.
             // The cleanest way is to clear and re-render if we don't have the closure.
             // But here we want to cache the setup.
        } else {
             // SVG doesn't exist, proceed with setup
        }

        const width = container.offsetWidth || 960;
        const height = container.offsetHeight || 500;

        // If SVG exists but we don't have replayAnimation, likely we need to re-select
        // But D3 selection on existing element works fine.
        let svg = d3.select(container).select('svg');
        if (svg.empty()) {
             svg = d3.select(container)
                .append('svg')
                .attr('width', width)
                .attr('height', height)
                .attr('viewBox', `0 0 ${width} ${height}`)
                .style('overflow', 'visible');
        }
        
        // Re-select or append groups
        let gMap = svg.select('.map-layer');
        if (gMap.empty()) gMap = svg.append('g').attr('class', 'map-layer');
        
        let gMarkers = svg.select('.markers-layer');
        if (gMarkers.empty()) gMarkers = svg.append('g').attr('class', 'markers-layer');
        
        let gLines = svg.select('.lines-layer');
        if (gLines.empty()) gLines = svg.append('g').attr('class', 'lines-layer');

        // Projection setup
        const projection = d3.geoEquirectangular()
            .scale(650) 
            .center([-30, 55]) // Center on North Atlantic
            .translate([width / 2, height / 2]);

        const path = d3.geoPath().projection(projection);

        // Define animation function within closure
        replayAnimation = function() {
            // Clear animated elements
            gMarkers.selectAll('*').remove();
            gLines.selectAll('*').remove();

            // 1. Add Images (Canada and Norway)
            const imgSize = 80;
            const imgBorder = 4;

            const points = [
                { coord: COORD_CANADA, img: IMG_CANADA, label: "Canada" },
                { coord: COORD_NORWAY, img: IMG_NORWAY, label: "Norway" }
            ];

            points.forEach((p, i) => {
                const [x, y] = projection(p.coord);
                
                const g = gMarkers.append('g')
                    .attr('transform', `translate(${x}, ${y})`)
                    .style('opacity', 0); // Start hidden

                // Border
                g.append('rect')
                    .attr('x', -imgSize/2 - imgBorder)
                    .attr('y', -imgSize/2 - imgBorder)
                    .attr('width', imgSize + imgBorder*2)
                    .attr('height', imgSize + imgBorder*2)
                    .attr('fill', 'white');

                // Image
                g.append('image')
                    .attr('xlink:href', p.img)
                    .attr('x', -imgSize/2)
                    .attr('y', -imgSize/2)
                    .attr('width', imgSize)
                    .attr('height', imgSize)
                    .attr('preserveAspectRatio', 'xMidYMid slice');
                
                // Label
                g.append('text')
                    .attr('y', imgSize/2 + 20)
                    .attr('text-anchor', 'middle')
                    .text(p.label)
                    .attr('fill', 'white')
                    .style('font-size', '16px');

                // Animate in
                g.transition()
                    .duration(1000)
                    .delay(500 + i * 500)
                    .style('opacity', 1);
            });

            // 2. Draw Geodesic Lines to Mean
            const lineCanada = {
                type: "LineString",
                coordinates: [COORD_CANADA, COORD_MEAN]
            };
            const lineNorway = {
                type: "LineString",
                coordinates: [COORD_NORWAY, COORD_MEAN]
            };

            // Helper to animate line
            function animateLine(geoJson, delay) {
                const pathData = path(geoJson);
                if (!pathData) return;

                const p = gLines.append('path')
                    .attr('d', pathData)
                    .attr('fill', 'none')
                    .attr('stroke', '#4ade80')
                    .attr('stroke-width', 3)
                    .attr('stroke-dasharray', function() { return this.getTotalLength(); })
                    .attr('stroke-dashoffset', function() { return this.getTotalLength(); });

                p.transition()
                    .duration(2000)
                    .delay(delay)
                    .ease(d3.easeLinear)
                    .attr('stroke-dashoffset', 0);
            }

            // Animate lines after images appear
            animateLine(lineCanada, 2000);
            animateLine(lineNorway, 2000);

            // 3. Show Red Cross at Mean
            const [mx, my] = projection(COORD_MEAN);
            
            const crossG = gLines.append('g')
                .attr('transform', `translate(${mx}, ${my})`)
                .style('opacity', 0);

            const crossSize = 20;
            crossG.append('line')
                .attr('x1', -crossSize).attr('y1', -crossSize)
                .attr('x2', crossSize).attr('y2', crossSize)
                .attr('stroke', '#ff5252') // Red
                .attr('stroke-width', 5);
            
            crossG.append('line')
                .attr('x1', crossSize).attr('y1', -crossSize)
                .attr('x2', -crossSize).attr('y2', crossSize)
                .attr('stroke', '#ff5252')
                .attr('stroke-width', 5);

            crossG.append('text')
                .attr('y', crossSize + 25)
                .attr('text-anchor', 'middle')
                .text("Regression Optimal (Mean)")
                .attr('fill', '#ff5252')
                .style('font-weight', 'bold');

            crossG.transition()
                .duration(500)
                .delay(4000) // After lines finish
                .style('opacity', 1);
        };

        // Only load map data if map layer is empty (first run)
        if (gMap.selectAll('path').empty()) {
            d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then(world => {
                if (!world) return; 
                
                const countries = topojson.feature(world, world.objects.countries);

                // Draw Countries
                gMap.selectAll('path')
                    .data(countries.features)
                    .enter().append('path')
                    .attr('d', path)
                    .attr('fill', '#333') // Dark map
                    .attr('stroke', '#555')
                    .attr('stroke-width', 0.5);
                
                isInitialized = true;
                replayAnimation();
            }).catch(err => {
                console.error("Failed to load map data", err);
                // Fallback text
                gMap.append("text")
                    .attr("x", width/2)
                    .attr("y", height/2)
                    .text("Map data unavailable")
                    .attr("fill", "white")
                    .attr("text-anchor", "middle");
                
                isInitialized = true;
                replayAnimation();
            });
        } else {
            // Map already loaded, just replay
            isInitialized = true;
            replayAnimation();
        }
    }

    // Load TopoJSON library dynamically if not present
    if (typeof topojson === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/topojson@3';
        script.onload = initRegressionOptimalAnim;
        document.head.appendChild(script);
    } else {
        initRegressionOptimalAnim();
    }

    // Register with Reveal
    if (window.Reveal) {
        Reveal.on('slidechanged', event => {
            if (event.currentSlide.querySelector('#regression_optimal_anim')) {
                initRegressionOptimalAnim();
            }
        });
        Reveal.on('ready', () => {
            if (document.querySelector('#regression_optimal_anim')) {
                initRegressionOptimalAnim();
            }
        });
    }
})();
