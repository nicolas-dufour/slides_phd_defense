(function () {
    'use strict';

    const EFFICIENCY_DATA = [
        { model: 'CAD', params: 332, dataset: 20, color: '#8dd3c7' },
        { model: 'Pixart alpha', params: 660, dataset: 20, color: '#fb8072' },
        { model: 'SD v1.5', params: 860, dataset: 5000, color: '#bebada' },
        { model: 'SD v2.1', params: 860, dataset: 5000, color: '#80b1d3' },
        { model: 'SDXL', params: 3500, dataset: 5000, color: '#b3de69' }
        // DALL-E 2 omitted as data was '?'
    ];

    function plotEfficiency() {
        const container = document.getElementById('cad_efficiency_chart');
        if (!container) return;

        container.innerHTML = '';

        const width = container.offsetWidth;
        const height = container.offsetHeight || 500;
        const margin = { top: 40, right: 20, bottom: 20, left: 120 };

        // Split width into two charts
        const chartWidth = (width - margin.left * 2 - margin.right * 2) / 2;
        const chartHeight = height - margin.top - margin.bottom;

        const svg = d3.select(container)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .style('overflow', 'visible');

        // --- Chart 1: Parameters ---
        const gParams = svg.append('g')
            .attr('transform', `translate(${margin.left}, ${margin.top})`);

        // Title
        gParams.append('text')
            .attr('x', chartWidth / 2)
            .attr('y', -15)
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('font-size', '20px')
            .attr('font-weight', 'bold')
            .text('Model Size (Parameters)');

        const yScale = d3.scaleBand()
            .domain(EFFICIENCY_DATA.map(d => d.model))
            .range([0, chartHeight])
            .padding(0.3);

        const xScaleParams = d3.scaleLinear()
            .domain([0, d3.max(EFFICIENCY_DATA, d => d.params)])
            .range([0, chartWidth]);

        // Bars
        gParams.selectAll('.bar')
            .data(EFFICIENCY_DATA)
            .enter().append('rect')
            .attr('y', d => yScale(d.model))
            .attr('height', yScale.bandwidth())
            .attr('x', 0)
            .attr('width', 0) // Animate from 0
            .attr('fill', d => d.color)
            .attr('rx', 4)
            .transition().duration(1000).delay((d, i) => i * 100)
            .attr('width', d => xScaleParams(d.params));

        // Labels (Values)
        gParams.selectAll('.label')
            .data(EFFICIENCY_DATA)
            .enter().append('text')
            .attr('y', d => yScale(d.model) + yScale.bandwidth() / 2)
            .attr('x', d => xScaleParams(d.params) + 5)
            .attr('dy', '0.35em')
            .attr('fill', 'currentColor')
            .attr('font-size', '14px')
            .style('opacity', 0)
            .text(d => d.params >= 1000 ? (d.params / 1000).toFixed(1) + 'B' : d.params + 'M')
            .transition().duration(1000).delay((d, i) => i * 100 + 500)
            .style('opacity', 1);

        // Y Axis Labels
        const yAxisParams = d3.axisLeft(yScale).tickSize(0);
        gParams.append('g')
            .call(yAxisParams)
            .selectAll('text')
            .attr('font-size', '14px')
            .attr('fill', 'currentColor')
            .attr('font-weight', 'bold');

        gParams.select('.domain').remove(); // Remove axis line

        // --- Chart 2: Dataset Size ---
        const gData = svg.append('g')
            .attr('transform', `translate(${margin.left + chartWidth + margin.left / 2 + margin.right}, ${margin.top})`);

        // Title
        gData.append('text')
            .attr('x', chartWidth / 2)
            .attr('y', -15)
            .attr('text-anchor', 'middle')
            .attr('fill', 'currentColor')
            .attr('font-size', '20px')
            .attr('font-weight', 'bold')
            .text('Dataset Size (Images)');

        const xScaleData = d3.scaleLinear()
            .domain([0, d3.max(EFFICIENCY_DATA, d => d.dataset)])
            .range([0, chartWidth]);

        // Bars
        gData.selectAll('.bar')
            .data(EFFICIENCY_DATA)
            .enter().append('rect')
            .attr('y', d => yScale(d.model))
            .attr('height', yScale.bandwidth())
            .attr('x', 0)
            .attr('width', 0)
            .attr('fill', d => d.color)
            .attr('rx', 4)
            .transition().duration(1000).delay((d, i) => i * 100)
            .attr('width', d => xScaleData(d.dataset));

        // Labels (Values)
        gData.selectAll('.label')
            .data(EFFICIENCY_DATA)
            .enter().append('text')
            .attr('y', d => yScale(d.model) + yScale.bandwidth() / 2)
            .attr('x', d => xScaleData(d.dataset) + 5)
            .attr('dy', '0.35em')
            .attr('fill', 'currentColor')
            .attr('font-size', '14px')
            .style('opacity', 0)
            .text(d => d.dataset >= 1000 ? (d.dataset / 1000).toFixed(0) + 'B' : d.dataset + 'M')
            .transition().duration(1000).delay((d, i) => i * 100 + 500)
            .style('opacity', 1);

        // Y Axis (Hidden for second chart to save space, lines align)
        /*
        const yAxisData = d3.axisLeft(yScale).tickSize(0).tickFormat("");
        gData.append('g').call(yAxisData).select('.domain').remove();
        */
        // Maybe add gridlines?
    }

    // Expose
    window.CAD = window.CAD || {};
    window.CAD.plotEfficiency = plotEfficiency;

})();

