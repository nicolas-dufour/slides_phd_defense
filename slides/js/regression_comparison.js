(function () {
    'use strict';

    // Data with specific domains for each group
    const DATA = [
        {
            group: "geoscore",
            domain: [1500, 3500],
            tickValues: [1500, 2500, 3500],
            format: d => d,
            values: [
                { name: "Reg.", value: 2052 },
                { name: "Region class.", value: 2683 },
                { name: "QT class.", value: 2890 },
                { name: "Hybrid", value: 3036 }
            ]
        },
        {
            group: "country",
            domain: [0, 100],
            tickValues: [0, 50, 100],
            format: d => d + "%",
            values: [
                { name: "Reg.", value: 35.7 },
                { name: "Region class.", value: 57.0 },
                { name: "QT class.", value: 57.4 },
                { name: "Hybrid", value: 60.8 }
            ]
        },
        {
            group: "region",
            domain: [0, 50],
            tickValues: [0, 25, 50],
            format: d => d + "%",
            values: [
                { name: "Reg.", value: 7.0 },
                { name: "Region class.", value: 30.2 },
                { name: "QT class.", value: 29.9 },
                { name: "Hybrid", value: 36.3 }
            ]
        },
        {
            group: "city",
            domain: [0, 10],
            tickValues: [0, 5, 10],
            format: d => d + "%",
            values: [
                { name: "Reg.", value: 0.3 },
                { name: "Region class.", value: 0 },
                { name: "QT class.", value: 2.9 },
                { name: "Hybrid", value: 5.7 }
            ]
        }
    ];

    const COLORS = {
        "Reg.": "#2196f3",      // Blue
        "Region class.": "#ff5252", // Red/Pink
        "QT class.": "#69f0ae", // Green
        "Hybrid": "#ffab40"     // Orange
    };

    function plotRegressionComparison() {
        const container = document.getElementById('regression_comparison_chart');
        if (!container) return;

        // Clear previous content
        container.innerHTML = '';

        const width = container.offsetWidth;
        const height = container.offsetHeight || 500;
        // Increased bottom margin for legend
        const margin = { top: 40, right: 20, bottom: 100, left: 60 };
        
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        const svg = d3.select(container)
            .append('svg')
            .attr('width', width)
            .attr('height', height)
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('overflow', 'visible');

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // X Scales
        const groups = DATA.map(d => d.group);
        const subgroups = ["Reg.", "Region class.", "QT class.", "Hybrid"];

        const x0 = d3.scaleBand()
            .domain(groups)
            .range([0, chartWidth])
            .padding(0.2);

        const x1 = d3.scaleBand()
            .domain(subgroups)
            .range([0, x0.bandwidth()])
            .padding(0.05);

        // Draw X Axis labels (Group names)
        g.append("g")
            .attr("transform", `translate(0,${chartHeight})`)
            .call(d3.axisBottom(x0).tickSize(0))
            .selectAll("text")
            .attr("transform", "translate(0,10)")
            .style("font-size", "24px")
            .style("font-weight", "bold")
            .style("fill", "currentColor");
            
        g.select(".domain").remove(); // Remove bottom line

        // Process each group
        DATA.forEach((groupData) => {
            const groupX = x0(groupData.group);
            const bandwidth = x0.bandwidth();

            // Y Scale for this group
            const y = d3.scaleLinear()
                .domain(groupData.domain)
                .range([chartHeight, 0]);

            // Create a group for this set of bars and axis
            const groupG = g.append("g")
                .attr("transform", `translate(${groupX}, 0)`);

            // Axis for this group
            // We put the axis on the left of the group area
            groupG.append("g")
                .call(d3.axisLeft(y)
                    .tickValues(groupData.tickValues)
                    .tickFormat(groupData.format)
                    .tickSize(-bandwidth) // Grid lines across the group width
                )
                .call(g => g.select(".domain").remove()) // Remove vertical axis line
                .call(g => g.selectAll(".tick line")
                    .attr("stroke-opacity", 0.2)
                    .attr("stroke", "currentColor"))
                .call(g => g.selectAll(".tick text")
                    .attr("x", -5)
                    .style("font-size", "18px")
                    .style("fill", "currentColor"));

            // Draw bars
            groupG.selectAll("rect")
                .data(groupData.values)
                .join("rect")
                .attr("x", d => x1(d.name))
                .attr("y", chartHeight) // Start from bottom
                .attr("width", x1.bandwidth())
                .attr("height", 0)
                .attr("fill", d => COLORS[d.name])
                .transition()
                .duration(1000)
                .delay((d, i) => i * 100)
                .attr("y", d => y(d.value))
                .attr("height", d => Math.max(0, chartHeight - y(d.value))); // Ensure non-negative height
        });

        // Legend at the bottom
        const legendGroup = svg.append("g")
            .attr("transform", `translate(${width/2}, ${height - 40})`); // Bottom centered

        const keys = Object.keys(COLORS);
        const legendSpacing = 200; // Wider spacing for bigger text
        
        // Calculate total width to center
        const totalLegendWidth = keys.length * legendSpacing;
        
        // Adjust starting x to center
        let currentX = -totalLegendWidth / 2;

        keys.forEach((key) => {
            const gItem = legendGroup.append("g")
                .attr("transform", `translate(${currentX}, 0)`);
            
            gItem.append("rect")
                .attr("x", 0)
                .attr("y", -15)
                .attr("width", 20)
                .attr("height", 20)
                .attr("fill", COLORS[key]);
            
            gItem.append("text")
                .attr("x", 30)
                .attr("y", 0)
                .text(key)
                .attr("fill", "currentColor")
                .style("font-size", "24px") // Bigger legend text
                .style("font-weight", "bold")
                .attr("alignment-baseline", "middle");
            
            currentX += legendSpacing;
        });
    }

    // Register with Reveal
    if (window.Reveal) {
        if (Reveal.isReady()) {
            plotRegressionComparison();
        }
        Reveal.on('ready', plotRegressionComparison);
        Reveal.on('slidechanged', event => {
            if (event.currentSlide.querySelector('#regression_comparison_chart')) {
                plotRegressionComparison();
            }
        });
        window.addEventListener('resize', plotRegressionComparison);
    } else {
        document.addEventListener('DOMContentLoaded', plotRegressionComparison);
    }
})();
