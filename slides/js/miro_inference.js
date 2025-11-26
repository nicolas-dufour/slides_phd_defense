
(function() {
    const slideId = 'inference-miro';
    let hasAnimated = false;

    function measureWidth(element) {
        return element.scrollWidth || element.offsetWidth || 0;
    }

    function initMiroInference() {
        // Select all morph targets
        const targets = document.querySelectorAll('.miro-inference-morph');
        const caption = document.getElementById('miro-inference-caption');
        
        targets.forEach(target => {
            const initial = target.querySelector('.initial');
            const final = target.querySelector('.final');
            
            initial.style.opacity = '1';
            initial.style.transform = 'translate(-50%, -50%) scale(1)';
            final.style.opacity = '0';
            final.style.transform = 'translate(-50%, -50%) scale(0.5)';
            
            const w = measureWidth(initial);
            // Set width based on initial content (approx 20-30px for single digit)
            target.style.width = (w > 10 ? w + 10 : 30) + 'px'; 
        });
        
        if(caption) {
            caption.innerHTML = 'Standard Guidance: Condition on <span style="color: #4FD1C5">1</span> and <span style="color: #F59E0B">0</span>.';
            caption.style.opacity = '1';
        }
        
        hasAnimated = false;
    }

    function triggerInferenceAnimation() {
        if (hasAnimated) return;
        
        const targets = document.querySelectorAll('.miro-inference-morph');
        const caption = document.getElementById('miro-inference-caption');
        
        targets.forEach(target => {
            const initial = target.querySelector('.initial');
            const final = target.querySelector('.final');
            
            // Animate Width
            const w = measureWidth(final);
            // Increase padding for the sequence
            target.style.width = (w > 10 ? w + 20 : 200) + 'px'; 
            
            // Cross fade
            initial.style.opacity = '0';
            initial.style.transform = 'translate(-50%, -50%) scale(0.5)';
            
            final.style.opacity = '1';
            final.style.transform = 'translate(-50%, -50%) scale(1)';
        });
        
        if(caption) {
            caption.style.opacity = '0';
            setTimeout(() => {
                caption.innerHTML = '<strong>MIRO Inference:</strong> Guide with <span style="color: #4FD1C5">s<sup>+</sup></span> and <span style="color: #F59E0B">s<sup>-</sup></span> vectors.';
                caption.style.opacity = '1';
            }, 500);
        }
        
        hasAnimated = true;
    }

    if (window.Reveal) {
        Reveal.on('fragmentshown', event => {
            if (event.fragment.id === 'trigger-miro-inference-morph') {
                triggerInferenceAnimation();
            }
        });
        
        Reveal.on('fragmenthidden', event => {
            if (event.fragment.id === 'trigger-miro-inference-morph') {
                initMiroInference();
            }
        });

        Reveal.on('slidechanged', event => {
            if (event.currentSlide.id === slideId) {
                // Delay for MathJax
                setTimeout(initMiroInference, 100);
            }
        });
        
        Reveal.on('ready', event => {
            if (event.currentSlide.id === slideId) {
                setTimeout(initMiroInference, 100);
            }
        });
    }
})();

