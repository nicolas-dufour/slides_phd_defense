window.MIRO = window.MIRO || {};

window.MIRO.initTrainingProgression = function () {
    const steps = [25000, 50000, 75000, 100000, 200000, 400000];

    function setupProgression(containerId, modelId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Clear container to avoid duplicates if run multiple times
        container.innerHTML = '';

        // Create grid container
        const grid = document.createElement('div');
        grid.style.display = 'grid';
        // 1 column for label, N columns for steps
        grid.style.gridTemplateColumns = `auto repeat(${steps.length}, 1fr)`;
        grid.style.gridTemplateRows = '1fr 1fr'; // Baseline, MIRO
        grid.style.gap = '5px'; // Reduced gap
        grid.style.alignItems = 'center';
        grid.style.width = '100%';
        grid.style.maxWidth = '100%'; // Allow full width usage
        grid.style.margin = '0 auto';

        // --- Row 1: Baseline ---

        // Label
        const labelBaseline = document.createElement('div');
        labelBaseline.textContent = 'Baseline';
        labelBaseline.style.fontWeight = 'bold';
        labelBaseline.style.fontSize = '1.2em';
        labelBaseline.style.textAlign = 'right';
        labelBaseline.style.paddingRight = '10px';
        labelBaseline.style.color = '#ccc'; // Light gray for baseline
        grid.appendChild(labelBaseline);

        // Images
        steps.forEach((step, index) => {
            const cell = document.createElement('div');
            cell.id = `${containerId}-baseline-${index}`;
            cell.style.opacity = '0';
            cell.style.transition = 'opacity 0.5s ease-in-out';
            cell.style.display = 'flex';
            cell.style.flexDirection = 'column';
            cell.style.alignItems = 'center';

            const img = document.createElement('img');
            // Path: assets/miro/training_progression/{id}/baseline/img_{id}_{step}.jpg
            // Note: id needs to be padded to 6 digits for the filename
            const paddedId = modelId.padStart(6, '0');
            img.src = `assets/miro/training_progression/${modelId}/baseline/img_${paddedId}_${step}.jpg`;
            img.style.width = '100%';
            img.style.height = 'auto';
            img.style.borderRadius = '6px';
            img.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';

            const caption = document.createElement('div');
            caption.textContent = `${step / 1000}k`;
            caption.style.fontSize = '0.7em';
            caption.style.marginTop = '5px';
            caption.style.color = '#888';

            cell.appendChild(img);
            cell.appendChild(caption);
            grid.appendChild(cell);
        });

        // --- Row 2: MIRO ---

        // Label
        const labelMiro = document.createElement('div');
        labelMiro.textContent = 'MIRO';
        labelMiro.style.fontWeight = 'bold';
        labelMiro.style.fontSize = '1.2em';
        labelMiro.style.textAlign = 'right';
        labelMiro.style.paddingRight = '10px';
        labelMiro.style.color = 'var(--accent, #ff9a5c)'; // Use theme accent color
        grid.appendChild(labelMiro);

        // Images
        steps.forEach((step, index) => {
            const cell = document.createElement('div');
            cell.id = `${containerId}-miro-${index}`;
            cell.style.opacity = '0';
            cell.style.transition = 'opacity 0.5s ease-in-out';
            cell.style.display = 'flex';
            cell.style.flexDirection = 'column';
            cell.style.alignItems = 'center';

            const img = document.createElement('img');
            const paddedId = modelId.padStart(6, '0');
            img.src = `assets/miro/training_progression/${modelId}/miro/img_${paddedId}_${step}.jpg`;
            img.style.width = '100%';
            img.style.height = 'auto';
            img.style.borderRadius = '6px';
            img.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
            img.style.border = '2px solid var(--accent, #ff9a5c)'; // Highlight MIRO images

            const caption = document.createElement('div');
            caption.textContent = `${step / 1000}k`;
            caption.style.fontSize = '0.7em';
            caption.style.marginTop = '5px';
            caption.style.color = 'var(--accent, #ff9a5c)';

            cell.appendChild(img);
            cell.appendChild(caption);
            grid.appendChild(cell);
        });

        container.appendChild(grid);

        // Attach animation method to container for external control
        container.playAnimation = function () {
            // Reset opacity
            for (let i = 0; i < steps.length; i++) {
                const b = document.getElementById(`${containerId}-baseline-${i}`);
                const m = document.getElementById(`${containerId}-miro-${i}`);
                if (b) b.style.opacity = '0';
                if (m) m.style.opacity = '0';
            }

            // Animate sequentially
            steps.forEach((step, index) => {
                setTimeout(() => {
                    const b = document.getElementById(`${containerId}-baseline-${index}`);
                    const m = document.getElementById(`${containerId}-miro-${index}`);
                    if (b) b.style.opacity = '1';
                    if (m) m.style.opacity = '1';
                }, index * 300 + 100); // 300ms stagger
            });
        };
    }

    // Initialize for both slides
    setupProgression('progression-panda', '0436');
    setupProgression('progression-tiger', '0799');
};
