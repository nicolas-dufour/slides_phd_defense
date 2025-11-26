
(function() {
    const slideId = 'training-miro';
    let hasAnimated = false;

    function measureWidth(element) {
        // Use scrollWidth to get the content width including overflow
        // fallback to offsetWidth.
        // Ensure we return a reasonable number if 0.
        return element.scrollWidth || element.offsetWidth || 0;
    }

    function initMiroMorph() {
        const morphZone = document.getElementById('miro-morph-target');
        if (!morphZone) return;
        
        const initial = morphZone.querySelector('.initial');
        const final = morphZone.querySelector('.final');
        const caption = document.getElementById('miro-caption');
        
        // Reset state
        initial.style.opacity = '1';
        initial.style.transform = 'translate(-50%, -50%) scale(1)';
        final.style.opacity = '0';
        final.style.transform = 'translate(-50%, -50%) scale(0.5)';
        
        // Width adjustment - dynamic measurement
        const w = measureWidth(initial);
        // Default to 60px if measurement fails (wait for MathJax?)
        morphZone.style.width = (w > 10 ? w + 10 : 60) + 'px'; 
        
        caption.innerHTML = 'Condition on a single coherence score <span style="color: #4FD1C5">c</span>.';
        caption.style.opacity = '1';
        
        hasAnimated = false;
    }

    function triggerAnimation() {
        if (hasAnimated) return;
        
        const morphZone = document.getElementById('miro-morph-target');
        if (!morphZone) return;

        const initial = morphZone.querySelector('.initial');
        const final = morphZone.querySelector('.final');
        const caption = document.getElementById('miro-caption');
        
        // Animate Width - dynamic measurement
        const w = measureWidth(final);
        // Increase fallback to 320px to be safe for "r1, ..., rN"
        morphZone.style.width = (w > 10 ? w + 20 : 320) + 'px';
        
        // Cross fade and scale
        initial.style.opacity = '0';
        initial.style.transform = 'translate(-50%, -50%) scale(0.5)'; // Shrink out
        
        final.style.opacity = '1';
        final.style.transform = 'translate(-50%, -50%) scale(1)'; // Grow in
        
        // Update Caption
        caption.style.opacity = '0';
        setTimeout(() => {
            caption.innerHTML = '<strong>MIRO:</strong> Condition on multiple rewards <span style="color: #F59E0B">r<sub>1</sub>, ..., r<sub>N</sub></span>.';
            caption.style.opacity = '1';
        }, 500);
        
        hasAnimated = true;
    }

    if (window.Reveal) {
        Reveal.on('fragmentshown', event => {
            if (event.fragment.id === 'trigger-miro-morph') {
                triggerAnimation();
            }
        });
        
        Reveal.on('fragmenthidden', event => {
            if (event.fragment.id === 'trigger-miro-morph') {
                initMiroMorph();
            }
        });

        Reveal.on('slidechanged', event => {
            if (event.currentSlide.id === slideId) {
                // Small delay to allow MathJax to potentially finish if not ready
                setTimeout(initMiroMorph, 100);
            }
        });
        
        Reveal.on('ready', event => {
            if (event.currentSlide.id === slideId) {
                setTimeout(initMiroMorph, 100);
            }
        });
    }
})();
