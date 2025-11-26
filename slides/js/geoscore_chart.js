
(function () {
    const runChart = () => {
        const containerId = "geoscore-chart";
        const container = document.getElementById(containerId);

        if (!container) {
            // Retry after a short delay if container not found yet (though it should be)
            setTimeout(runChart, 100);
            return;
        }

        // Prevent double rendering if script runs twice
        if (container.querySelector("svg")) return;

        // Data from the paper (OSV-5M Geoscore / 5000)
        // Sorted by value for better visualization
        const data = [
            { name: "vMFMix", value: 1746, type: "baseline" },
            { name: "SC 0-shot", value: 2273, type: "baseline" },
            { name: "vMF", value: 2776, type: "baseline" },
            { name: "Regression", value: 3028, type: "baseline" },
            { name: "ISNs", value: 3331, type: "baseline" },
            { name: "Hybrid", value: 3361, type: "baseline" },
            { name: "SC Retrieval", value: 3597, type: "baseline" },
            { name: "FM R³ (Ours)", value: 3688, type: "ours" },
            { name: "Diff R³ (Ours)", value: 3762, type: "ours" },
            { name: "RFM S2 (Ours)", value: 3767, type: "ours" }
        ];

        // Dimensions
        const margin = { top: 20, right: 50, bottom: 40, left: 180 };

        // Use fixed reference dimensions (optimized for 1920x1080 slides)
        const refWidth = 1600; // ~80% of 1920
        const refHeight = 500;

        const width = refWidth - margin.left - margin.right;
        const height = refHeight - margin.top - margin.bottom;

        // SVG
        const svg = d3.select("#" + containerId)
            .append("svg")
            .attr("viewBox", `0 0 ${refWidth} ${refHeight}`)
            .attr("preserveAspectRatio", "xMidYMid meet")
            .style("width", "100%")
            .style("height", "100%")
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Scales
        const x = d3.scaleLinear()
            .domain([0, 4000]) // Max value is 3767
            .range([0, width]);

        const y = d3.scaleBand()
            .domain(data.map(d => d.name))
            .range([height, 0])
            .padding(0.2);

        // Axes
        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x).ticks(5))
            .selectAll("text")
            .attr("font-size", "16px")
            .attr("fill", "#cbd5e1"); // Light text

        svg.append("g")
            .call(d3.axisLeft(y))
            .selectAll("text")
            .attr("font-size", "18px")
            .attr("fill", "#cbd5e1") // Light text
            .style("font-weight", d => d.includes("(Ours)") ? "bold" : "normal");

        // Axis lines
        svg.selectAll(".domain, .tick line").attr("stroke", "#cbd5e1");

        // Bars
        svg.selectAll(".bar")
            .data(data)
            .enter()
            .append("rect")
            .attr("class", "bar")
            .attr("y", d => y(d.name))
            .attr("height", y.bandwidth())
            .attr("x", 0)
            .attr("width", 0) // Start at 0 for animation
            .attr("fill", d => d.type === "ours" ? "var(--accent-core)" : "#64748b") // accent-core for ours, slate-500 for others
            .transition()
            .duration(1000)
            .delay((d, i) => i * 50)
            .attr("width", d => x(d.value));

        // Labels
        svg.selectAll(".label")
            .data(data)
            .enter()
            .append("text")
            .attr("class", "label")
            .attr("y", d => y(d.name) + y.bandwidth() / 2 + 5)
            .attr("x", d => x(d.value) + 10)
            .text(d => d.value)
            .attr("font-size", "16px")
            .attr("fill", "white")
            .attr("opacity", 0)
            .transition()
            .duration(1000)
            .delay((d, i) => i * 50 + 500)
            .attr("opacity", 1);
    };

    runChart();
})();

