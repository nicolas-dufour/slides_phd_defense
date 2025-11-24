window.initPipelineComparisonAnimation = function () {
    if (window.pipelineComparisonP5) return;
    // ============================================================================
    // CONFIGURATION
    // ============================================================================
    const CONFIG = {
        // Visual Parameters
        visual: {
            mobileBreakpoint: 700,
            pixelDensity: 1,
            borderRadius: {
                small: 4,
                medium: 8,
                large: 12
            },
            padding: {
                small: 8,
                medium: 12,
                large: 16
            },
            strokeWeight: {
                thin: 1,
                normal: 2,
                thick: 3
            }
        },

        // Text content
        text: {
            traditional: 'Traditional pipeline',
            miro: 'MIRO (single stage)',
            stages: '3 stages',
            singleStage: '1 stage',
            pretrain: 'Pretrain',
            finetune: 'Fine-tune',
            rlhf: 'RLHF / DPO',
            miroModel: 'MIRO',
            webData: 'web-scale data',
            rewardModels: 'reward model(s)',
            rewardsVector: 'ŝ (reward vector)',
            testTimeControl: 'Alignment at test time',
            qualitativeTitle: 'MIRO Generated Images'
        },



        // Timeline (stage name, duration in ms)
        timeline: [
            ['intro', 2000],
            ['traditional_pretrain', 2000],
            ['traditional_finetune', 2000],
            ['traditional_rlhf', 2000],
            ['traditional_complete', 500],
            ['miro_appear', 1500],
            ['miro_training', 3000],
            ['miro_sliders', 3000],
            ['final_pause', 2500]
        ],

        // Animation parameters
        animation: {
            numRewards: 7,
            intersectionThreshold: 0.35,
            easing: {
                inOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
            }
        },

        // Layout parameters
        layout: {
            mobile: {
                margin: 20,
                sectionSpacing: 80,
                boxWidth: 0.7,
                boxHeight: 100,
                stageWidth: 0.55,
                stageHeight: 80,
                arrowLength: 40,
                labelOffset: 35,
                sliderWidth: 0.65,
                sliderHeight: 50
            },
            desktop: {
                margin: 30,
                rowSpacing: 100,
                boxWidth: 140,
                boxHeight: 100,
                stageWidth: 110,
                stageHeight: 80,
                arrowLength: 45,
                labelOffset: 55,
                rewardBoxSize: 45,
                sliderWidth: 120,
                sliderHeight: 55,
                topRowY: 0.28,
                bottomRowY: 0.72
            }
        },

        // Sizes
        sizes: {
            text: {
                title: 18,
                titleMobile: 15,
                stage: 13,
                stageMobile: 11,
                label: 11,
                labelMobile: 9,
                stageCount: 12,
                rewardLabel: 10
            }
        }
    };

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================
    const lerp = (a, b, t) => a + (b - a) * t;

    function getPalette() {
        const s = getComputedStyle(document.documentElement);
        return {
            bg: s.getPropertyValue('--bg').trim() || '#0b0c10',
            fg: s.getPropertyValue('--fg').trim() || '#e6e6e6',
            card: s.getPropertyValue('--card').trim() || '#15171c',
            accent: s.getPropertyValue('--accent').trim() || '#ff9a5c',
            muted: s.getPropertyValue('--muted').trim() || '#b5b5b5'
        };
    }

    function getRewardColors(p) {
        return [
            p.color(255, 150, 220), // pink
            p.color(105, 200, 105), // green
            p.color(100, 150, 255), // blue
            p.color(80, 210, 200),  // teal
            p.color(255, 105, 120), // red
            p.color(200, 105, 230), // purple
            p.color(230, 210, 80)   // yellow
        ];
    }

    // ============================================================================
    // LAYOUT CALCULATOR
    // ============================================================================
    class LayoutCalculator {
        constructor(width, height, isMobile) {
            this.W = width;
            this.H = height;
            this.isMobile = isMobile;
            this.config = isMobile ? CONFIG.layout.mobile : CONFIG.layout.desktop;
        }

        getTraditionalLayout() {
            // Calculate total height to center vertically
            const boxH = this.config.boxHeight;
            const stageH = this.config.stageHeight;
            const arrowL = this.config.arrowLength;

            if (this.isMobile) {
                const totalH = boxH + arrowL + stageH + arrowL + stageH + arrowL + stageH;
                // Center vertically in the top half (roughly) or just center in available space
                // But we need to account for MIRO below it.
                // Let's assume we want to center the whole group (Trad + Miro).

                // For now, let's keep the relative positioning but adjust startY based on canvas height
                const startY = this.config.margin + 30; // Keep as is for mobile for now, or adjust if needed
                const boxW = this.W * this.config.boxWidth;
                const centerX = this.W / 2;

                return {
                    dataX: centerX - boxW / 2,
                    dataY: startY,
                    pretrainX: centerX - this.W * this.config.stageWidth / 2,
                    pretrainY: startY + boxH + arrowL,
                    finetuneX: centerX - this.W * this.config.stageWidth / 2,
                    finetuneY: startY + boxH + arrowL + stageH + arrowL,
                    rlhfX: centerX - this.W * this.config.stageWidth / 2,
                    rlhfY: startY + boxH + arrowL + (stageH + arrowL) * 2,
                    boxW: boxW,
                    boxH: boxH,
                    stageW: this.W * this.config.stageWidth,
                    stageH: stageH,
                    labelY: startY - this.config.labelOffset
                };
            } else {
                // Desktop: Center horizontally and vertically
                const boxW = this.config.boxWidth;
                const stageW = this.config.stageWidth;

                const totalW = boxW + arrowL + stageW + arrowL + stageW + arrowL + stageW;
                const startX = (this.W - totalW) / 2;

                const rowY = this.H * this.config.topRowY;

                return {
                    dataX: startX,
                    dataY: rowY - boxH / 2,
                    pretrainX: startX + boxW + arrowL,
                    pretrainY: rowY - stageH / 2,
                    finetuneX: startX + boxW + arrowL + stageW + arrowL,
                    finetuneY: rowY - stageH / 2,
                    rlhfX: startX + boxW + arrowL + (stageW + arrowL) * 2,
                    rlhfY: rowY - stageH / 2,
                    boxW: boxW,
                    boxH: boxH,
                    stageW: stageW,
                    stageH: stageH,
                    labelY: rowY - boxH / 2 - this.config.labelOffset,
                    labelX: startX,
                    centerX: startX + totalW / 2
                };
            }
        }

        getMiroLayout() {
            const boxH = this.config.boxHeight;
            const stageH = this.config.stageHeight;
            const arrowL = this.config.arrowLength;

            if (this.isMobile) {
                const traditionalEndY = this.config.margin + 30 + boxH +
                    arrowL + (stageH + arrowL) * 2 +
                    stageH + 60;
                const startY = traditionalEndY;
                const boxW = this.W * this.config.boxWidth;
                const centerX = this.W / 2;

                return {
                    dataX: centerX - boxW / 2,
                    dataY: startY,
                    miroX: centerX - this.W * this.config.stageWidth / 2,
                    miroY: startY + boxH + arrowL,
                    sliderX: centerX - this.W * this.config.sliderWidth / 2,
                    sliderY: startY + boxH + arrowL + stageH + arrowL,
                    boxW: boxW,
                    boxH: boxH,
                    stageW: this.W * this.config.stageWidth,
                    stageH: stageH,
                    sliderW: this.W * this.config.sliderWidth,
                    sliderH: this.config.sliderHeight,
                    labelY: startY - this.config.labelOffset - 8
                };
            } else {
                const boxW = this.config.boxWidth;
                const stageW = this.config.stageWidth;
                const sliderW = this.config.sliderWidth;

                // Center horizontally
                const totalW = boxW + arrowL + stageW + arrowL + sliderW; // Note: arrows might be different here
                // Actually MIRO layout is: Data -> Arrow -> MIRO -> Arrow -> Sliders
                // Wait, looking at draw code: 
                // drawArrow(dataX + boxW, ..., miroX, ...)
                // drawArrow(miroX + stageW, ..., sliderX, ...)
                // So yes, total width is boxW + arrow + stageW + arrow + sliderW

                // Let's re-calculate totalW correctly
                const totalW_Calculated = boxW + arrowL + stageW + arrowL + sliderW;
                const startX = (this.W - totalW_Calculated) / 2;

                const rowY = this.H * this.config.bottomRowY;

                return {
                    dataX: startX,
                    dataY: rowY - boxH / 2,
                    miroX: startX + boxW + arrowL,
                    miroY: rowY - stageH / 2,
                    sliderX: startX + boxW + arrowL + stageW + arrowL,
                    sliderY: rowY - this.config.sliderHeight / 2,
                    boxW: boxW,
                    boxH: boxH,
                    stageW: stageW,
                    stageH: stageH,
                    sliderW: sliderW,
                    sliderH: this.config.sliderHeight,
                    labelY: rowY - boxH / 2 - this.config.labelOffset - 20,
                    labelX: startX,
                    centerX: startX + totalW_Calculated / 2
                };
            }
        }
    }

    // ============================================================================
    // RENDERER
    // ============================================================================
    class Renderer {
        constructor(p) {
            this.p = p;
            this.pal = getPalette();
        }

        updatePalette() {
            this.pal = getPalette();
        }

        drawBox(x, y, w, h, label, isMiro = false, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;

            // Enhanced shadow
            if (p.drawingContext.shadowBlur) {
                p.drawingContext.shadowColor = isMiro ? 'rgba(255, 154, 92, 0.25)' : 'rgba(0,0,0,0.4)';
                p.drawingContext.shadowBlur = isMiro ? 20 : 15;
                p.drawingContext.shadowOffsetY = 4;
            }

            // Background with subtle gradient effect
            p.noStroke();
            if (isMiro) {
                // Gradient background for MIRO
                const gradient = p.drawingContext.createLinearGradient(x, y, x, y + h);
                gradient.addColorStop(0, 'rgba(255, 154, 92, 0.15)');
                gradient.addColorStop(1, 'rgba(255, 154, 92, 0.05)');
                p.drawingContext.fillStyle = gradient;
                p.rect(x, y, w, h, CONFIG.visual.borderRadius.large);

                // Solid card background
                p.fill(p.color(this.pal.card));
                p.rect(x + 2, y + 2, w - 4, h - 4, CONFIG.visual.borderRadius.large);
            } else {
                p.fill(p.color(this.pal.card));
                p.rect(x, y, w, h, CONFIG.visual.borderRadius.large);
            }

            // Border
            p.drawingContext.shadowBlur = 0;
            p.drawingContext.shadowOffsetY = 0;
            p.noFill();
            if (isMiro) {
                // Double border for MIRO
                p.stroke(p.color(this.pal.accent));
                p.strokeWeight(CONFIG.visual.strokeWeight.thick);
                p.rect(x + 2, y + 2, w - 4, h - 4, CONFIG.visual.borderRadius.large);

                // Inner glow
                p.stroke(p.color(this.pal.accent) + '40');
                p.strokeWeight(1);
                p.rect(x + 4, y + 4, w - 8, h - 8, CONFIG.visual.borderRadius.large);
            } else {
                // Subtle border with highlight
                const borderGradient = p.drawingContext.createLinearGradient(x, y, x, y + h);
                borderGradient.addColorStop(0, 'rgba(255,255,255,0.12)');
                borderGradient.addColorStop(1, 'rgba(255,255,255,0.04)');
                p.drawingContext.strokeStyle = borderGradient;
                p.strokeWeight(1.5);
                p.rect(x + 0.75, y + 0.75, w - 1.5, h - 1.5, CONFIG.visual.borderRadius.large);
            }

            // Label with improved typography
            p.noStroke();
            if (isMiro) {
                p.fill(p.color(this.pal.accent));
                p.textStyle(p.BOLD);
            } else {
                p.fill(p.color(this.pal.fg));
                p.textStyle(p.NORMAL);
            }
            p.textSize(CONFIG.sizes.text.stage);
            p.textAlign(p.CENTER, p.CENTER);
            p.text(label, x + w / 2, y + h / 2);

            p.pop();
        }

        drawArrow(x1, y1, x2, y2, alpha = 1, color = null) {
            const p = this.p;
            color = color || this.pal.muted;

            p.push();
            p.drawingContext.globalAlpha = alpha;

            // Arrow line with gradient
            const gradient = p.drawingContext.createLinearGradient(x1, y1, x2, y2);
            if (color === this.pal.accent) {
                gradient.addColorStop(0, 'rgba(255, 154, 92, 0.6)');
                gradient.addColorStop(1, 'rgba(255, 154, 92, 1)');
            } else {
                gradient.addColorStop(0, 'rgba(181, 181, 181, 0.4)');
                gradient.addColorStop(1, 'rgba(181, 181, 181, 0.7)');
            }

            // Shadow for depth
            if (p.drawingContext.shadowBlur) {
                p.drawingContext.shadowColor = 'rgba(0,0,0,0.2)';
                p.drawingContext.shadowBlur = 4;
                p.drawingContext.shadowOffsetY = 2;
            }

            p.drawingContext.strokeStyle = gradient;
            p.strokeWeight(CONFIG.visual.strokeWeight.normal);
            p.drawingContext.lineCap = 'round';
            p.line(x1, y1, x2, y2);

            // Arrow head with better shape
            p.drawingContext.shadowBlur = 0;
            p.drawingContext.shadowOffsetY = 0;
            p.fill(color);
            p.noStroke();
            const angle = Math.atan2(y2 - y1, x2 - x1);
            p.translate(x2, y2);
            p.rotate(angle);

            // Larger, more prominent arrow head
            p.beginShape();
            p.vertex(0, 0);
            p.vertex(-10, -5);
            p.vertex(-8, 0);
            p.vertex(-10, 5);
            p.endShape(p.CLOSE);

            p.pop();
        }

        drawRewardVector(x, y, w, h, values, colors, alpha = 1) {
            const p = this.p;
            const n = values.length;
            const pad = 6;
            const barWidth = (w - pad * (n + 1)) / n;
            const barY = y + pad;
            const barH = h - pad * 2;

            p.push();
            p.drawingContext.globalAlpha = alpha;

            // Background container with subtle styling
            p.noStroke();
            p.fill('rgba(0,0,0,0.2)');
            p.rect(x - 4, y - 4, w + 8, h + 8, CONFIG.visual.borderRadius.medium);

            // Border
            p.noFill();
            p.stroke('rgba(255,255,255,0.1)');
            p.strokeWeight(1);
            p.rect(x - 4, y - 4, w + 8, h + 8, CONFIG.visual.borderRadius.medium);

            for (let i = 0; i < n; i++) {
                const val = values[i];
                const barHeight = barH * val;
                const bx = x + pad + i * (barWidth + pad);
                const by = barY + (barH - barHeight);

                // Gradient fill for each bar
                const barColor = colors[i % colors.length];
                const gradient = p.drawingContext.createLinearGradient(bx, by, bx, by + barHeight);

                // Extract RGB values
                const r = p.red(barColor);
                const g = p.green(barColor);
                const b = p.blue(barColor);

                gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.9)`);
                gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.6)`);

                // Shadow for depth
                if (p.drawingContext.shadowBlur) {
                    p.drawingContext.shadowColor = `rgba(${r}, ${g}, ${b}, 0.3)`;
                    p.drawingContext.shadowBlur = 6;
                    p.drawingContext.shadowOffsetY = 2;
                }

                p.noStroke();
                p.drawingContext.fillStyle = gradient;
                p.rect(bx, by, barWidth, barHeight, CONFIG.visual.borderRadius.small);

                // Highlight at top
                p.drawingContext.shadowBlur = 0;
                p.drawingContext.shadowOffsetY = 0;
                p.fill(`rgba(255, 255, 255, 0.3)`);
                p.rect(bx, by, barWidth, Math.min(3, barHeight), CONFIG.visual.borderRadius.small);

                // Subtle border
                p.noFill();
                p.stroke(`rgba(${r}, ${g}, ${b}, 0.5)`);
                p.strokeWeight(1);
                p.rect(bx, by, barWidth, barHeight, CONFIG.visual.borderRadius.small);
            }

            p.pop();
        }

        drawRewardModelBox(x, y, size, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;

            p.noStroke();
            p.fill('rgba(255,255,255,0.05)');
            p.rect(x, y, size, size, CONFIG.visual.borderRadius.medium);

            p.noFill();
            p.stroke('rgba(255,255,255,0.12)');
            p.strokeWeight(CONFIG.visual.strokeWeight.thin);
            p.rect(x + 0.5, y + 0.5, size - 1, size - 1, CONFIG.visual.borderRadius.medium);

            p.pop();
        }

        drawSliders(x, y, w, h, numSliders, values, colors, alpha = 1) {
            const p = this.p;
            const sliderH = (h - (numSliders - 1) * 4) / numSliders;

            p.push();
            p.drawingContext.globalAlpha = alpha;

            for (let i = 0; i < numSliders; i++) {
                const sy = y + i * (sliderH + 4);
                const val = values[i];
                const barColor = colors[i % colors.length];
                const r = p.red(barColor);
                const g = p.green(barColor);
                const b = p.blue(barColor);

                // Slider track with inner shadow
                p.noStroke();
                p.fill('rgba(0,0,0,0.3)');
                p.rect(x, sy, w, sliderH, CONFIG.visual.borderRadius.small);

                // Track border
                p.noFill();
                p.stroke('rgba(255,255,255,0.08)');
                p.strokeWeight(1);
                p.rect(x, sy, w, sliderH, CONFIG.visual.borderRadius.small);

                // Slider fill with gradient
                const fillW = w * val;
                if (fillW > 0) {
                    const gradient = p.drawingContext.createLinearGradient(x, sy, x + fillW, sy);
                    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.7)`);
                    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 1)`);

                    p.noStroke();
                    p.drawingContext.fillStyle = gradient;
                    p.rect(x, sy, fillW, sliderH, CONFIG.visual.borderRadius.small);

                    // Highlight on fill
                    p.fill('rgba(255, 255, 255, 0.2)');
                    p.rect(x, sy, fillW, sliderH * 0.4, CONFIG.visual.borderRadius.small);
                }

                // Slider knob with shadow and highlight
                if (fillW > 0) {
                    const knobX = x + fillW;
                    const knobY = sy + sliderH / 2;
                    const knobR = sliderH * 0.5;

                    // Shadow
                    if (p.drawingContext.shadowBlur) {
                        p.drawingContext.shadowColor = 'rgba(0,0,0,0.4)';
                        p.drawingContext.shadowBlur = 6;
                        p.drawingContext.shadowOffsetX = 2;
                        p.drawingContext.shadowOffsetY = 2;
                    }

                    // Knob background
                    p.noStroke();
                    p.fill(this.pal.fg);
                    p.circle(knobX, knobY, knobR * 2);

                    // Reset shadow
                    p.drawingContext.shadowBlur = 0;
                    p.drawingContext.shadowOffsetX = 0;
                    p.drawingContext.shadowOffsetY = 0;

                    // Inner color accent
                    p.fill(barColor);
                    p.circle(knobX, knobY, knobR * 1.2);

                    // Highlight
                    p.fill('rgba(255, 255, 255, 0.4)');
                    p.circle(knobX - knobR * 0.3, knobY - knobR * 0.3, knobR * 0.6);
                }
            }

            p.pop();
        }

        drawLabel(text, x, y, alpha = 1, isMobile = false, align = 'center') {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;

            // Text shadow for depth
            if (p.drawingContext.shadowBlur) {
                p.drawingContext.shadowColor = 'rgba(0,0,0,0.3)';
                p.drawingContext.shadowBlur = 8;
                p.drawingContext.shadowOffsetY = 2;
            }

            p.fill(p.color(this.pal.fg));
            p.textSize(isMobile ? CONFIG.sizes.text.titleMobile : CONFIG.sizes.text.title);
            p.textStyle(p.BOLD);

            if (align === 'left') {
                p.textAlign(p.LEFT, p.BOTTOM);
            } else {
                p.textAlign(p.CENTER, p.BOTTOM);
            }

            p.text(text, x, y);
            p.pop();
        }

        drawStageCount(text, x, y, alpha = 1, isMobile = false) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;

            // Set text properties first for measurement
            p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.label);
            p.textStyle(p.ITALIC);

            // Subtle background pill
            const textW = p.textWidth(text);
            const padding = 10;
            const pillW = textW + padding * 2;
            const pillH = 24;
            const pillX = x - pillW / 2;
            const pillY = y - 2;

            p.noStroke();
            p.fill('rgba(255,255,255,0.05)');
            p.rect(pillX, pillY, pillW, pillH, 12);

            // Border
            p.noFill();
            p.stroke('rgba(255,255,255,0.1)');
            p.strokeWeight(1);
            p.rect(pillX, pillY, pillW, pillH, 12);

            // Text
            p.noStroke();
            p.fill(p.color(this.pal.muted));
            p.textAlign(p.CENTER, p.TOP);
            p.text(text, x, y + 4);
            p.pop();
        }

        drawQualitativeGrid(images, prog, width, height, isMobile) {
            const p = this.p;
            const config = CONFIG.qualitativeImages;
            const imgSize = isMobile ? config.imageSizeMobile : config.imageSize;
            const gap = isMobile ? config.gapMobile : config.gap;

            const gridW = config.gridCols * imgSize + (config.gridCols - 1) * gap;
            const gridH = config.gridRows * imgSize + (config.gridRows - 1) * gap;

            // Add space for title
            const titleHeight = 50;
            const totalContentHeight = titleHeight + gridH;
            const startX = (width - gridW) / 2;
            const startY = (height - totalContentHeight) / 2 + titleHeight;

            // Draw title with fade in
            const titleAlpha = Math.min(1, prog / 0.2);
            if (titleAlpha > 0) {
                p.push();
                p.drawingContext.globalAlpha = titleAlpha;

                // Title text
                p.textSize(isMobile ? 20 : 28);
                p.textStyle(p.BOLD);
                p.fill(p.color(this.pal.accent));
                p.textAlign(p.CENTER, p.CENTER);

                // Text shadow for depth
                if (p.drawingContext.shadowBlur) {
                    p.drawingContext.shadowColor = 'rgba(255, 154, 92, 0.4)';
                    p.drawingContext.shadowBlur = 10;
                    p.drawingContext.shadowOffsetY = 2;
                }

                p.text(CONFIG.text.qualitativeTitle, width / 2, startY - titleHeight / 2);
                p.pop();
            }

            p.push();

            // Draw each image with burst animation (2-3 at a time)
            for (let i = 0; i < config.count; i++) {
                const row = Math.floor(i / config.gridCols);
                const col = i % config.gridCols;

                // Calculate burst index (which burst group this image belongs to)
                const burstIndex = Math.floor(i / config.burstSize);
                const totalBursts = Math.ceil(config.count / config.burstSize);

                // Calculate stagger delay for this burst
                const burstDelay = burstIndex * (config.burstDelay / 1000);

                // Calculate individual progress
                const localProg = Math.max(0, Math.min(1, (prog - burstDelay) / 0.4));

                if (localProg > 0 && images[i] && images[i].width > 0) {
                    const x = startX + col * (imgSize + gap);
                    const y = startY + row * (imgSize + gap);
                    const centerX = x + imgSize / 2;
                    const centerY = y + imgSize / 2;

                    // Burst animation: scale + slight rotation
                    const easedProg = CONFIG.animation.easing.inOut(localProg);
                    const scale = lerp(config.scaleStart, 1, easedProg);
                    const rotation = lerp(p.random(-config.rotationRange, config.rotationRange), 0, easedProg);
                    const alpha = easedProg;

                    p.push();
                    p.translate(centerX, centerY);
                    p.rotate(p.radians(rotation));
                    p.scale(scale);

                    // Shadow
                    if (p.drawingContext.shadowBlur && alpha > 0.5) {
                        p.drawingContext.shadowColor = 'rgba(0,0,0,0.5)';
                        p.drawingContext.shadowBlur = 15;
                        p.drawingContext.shadowOffsetY = 5;
                    }

                    p.drawingContext.globalAlpha = alpha;

                    // Background card
                    p.noStroke();
                    p.fill(this.pal.card);
                    p.rect(-imgSize / 2, -imgSize / 2, imgSize, imgSize, 6);

                    // Draw image
                    p.image(images[i], -imgSize / 2 + 2, -imgSize / 2 + 2, imgSize - 4, imgSize - 4);

                    // Highlight border
                    p.drawingContext.shadowBlur = 0;
                    p.drawingContext.shadowOffsetY = 0;
                    p.noFill();
                    const borderGradient = p.drawingContext.createLinearGradient(
                        -imgSize / 2, -imgSize / 2,
                        -imgSize / 2, imgSize / 2
                    );
                    borderGradient.addColorStop(0, 'rgba(255,255,255,0.2)');
                    borderGradient.addColorStop(1, 'rgba(255,255,255,0.05)');
                    p.drawingContext.strokeStyle = borderGradient;
                    p.strokeWeight(2);
                    p.rect(-imgSize / 2, -imgSize / 2, imgSize, imgSize, 6);

                    p.pop();
                }
            }

            p.pop();
        }
    }

    // ============================================================================
    // STAGE MANAGER
    // ============================================================================
    class StageManager {
        constructor() {
            this.timeline = CONFIG.timeline;
            this.totalMs = this.timeline.reduce((acc, [, d]) => acc + d, 0);

            // Calculate stage start/end times
            let currentMs = 0;
            this.stageStarts = this.timeline.map(([name, duration]) => {
                const stage = { name, start: currentMs, end: currentMs + duration, duration };
                currentMs += duration;
                return stage;
            });
        }

        getStageAndProgress(elapsed) {
            // Clamp elapsed to totalMs
            const t = Math.max(0, Math.min(elapsed, this.totalMs - 1));

            for (const stage of this.stageStarts) {
                if (t >= stage.start && t < stage.end) {
                    return { name: stage.name, prog: (t - stage.start) / stage.duration };
                }
            }
            return { name: 'final_pause', prog: 1 };
        }

        getStageEndTime(stageName) {
            const stage = this.stageStarts.find(s => s.name === stageName);
            return stage ? stage.end : 0;
        }
    }

    // ============================================================================
    // STAGE HANDLERS
    // ============================================================================

    class IntroStage {
        render(p, layout, renderer, prog, isMobile) {
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();

            // Traditional side label
            if (isMobile) {
                const tradCenterX = trad.dataX + trad.boxW / 2;
                renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.traditional, trad.labelX, trad.labelY, 1, isMobile, 'left');
            }

            // MIRO side label
            if (isMobile) {
                const miroCenterX = miro.dataX + miro.boxW / 2;
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, 1, isMobile, 'left');
            }
        }
    }

    class TraditionalPipelineStage {
        render(p, layout, renderer, prog, isMobile, stageName) {
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();

            // Labels
            if (isMobile) {
                const tradCenterX = trad.dataX + trad.boxW / 2;
                renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 1, isMobile, 'center');
                const miroCenterX = miro.dataX + miro.boxW / 2;
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, 0.3, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.traditional, trad.labelX, trad.labelY, 1, isMobile, 'left');
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, 0.3, isMobile, 'left');
            }

            const tradCenterX = isMobile ? trad.dataX + trad.boxW / 2 : (trad.centerX || trad.dataX + trad.boxW / 2);

            // Determine which stages to show and their states
            let showPretrain = stageName !== 'intro';
            let showFinetune = stageName === 'traditional_finetune' || stageName === 'traditional_rlhf' || stageName === 'traditional_complete';
            let showRLHF = stageName === 'traditional_rlhf' || stageName === 'traditional_complete';

            // Highlight effect: pulse glow for active stage
            const pulseIntensity = 0.15 + 0.1 * Math.sin(prog * Math.PI * 4);

            // Web data box (always visible, dimmed if not active)
            const dataAlpha = stageName === 'traditional_pretrain' ? 1 : 0.6;
            renderer.drawBox(trad.dataX, trad.dataY, trad.boxW, trad.boxH, CONFIG.text.webData, false, dataAlpha);

            // Pretrain stage
            if (showPretrain) {
                let pretrainAlpha = 1;
                let pretrainHighlight = false;

                if (stageName === 'traditional_pretrain') {
                    pretrainAlpha = Math.min(1, prog * 1.5);
                    pretrainHighlight = prog > 0.3;
                } else {
                    pretrainAlpha = 0.6; // Dimmed when not active
                }

                // Draw pretrain box with optional highlight
                if (pretrainHighlight) {
                    // Glow effect for active stage
                    p.push();
                    p.drawingContext.shadowColor = 'rgba(255, 255, 255, ' + pulseIntensity + ')';
                    p.drawingContext.shadowBlur = 20;
                    renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain, false, pretrainAlpha);
                    p.pop();
                } else {
                    renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain, false, pretrainAlpha);
                }

                // Arrow from data to pretrain (draw once)
                const arrow1Alpha = stageName === 'traditional_pretrain' ? Math.min(1, prog * 2) : 0.6;
                if (isMobile) {
                    renderer.drawArrow(trad.dataX + trad.boxW / 2, trad.dataY + trad.boxH,
                        trad.pretrainX + trad.stageW / 2, trad.pretrainY, arrow1Alpha);
                } else {
                    renderer.drawArrow(trad.dataX + trad.boxW, trad.dataY + trad.boxH / 2,
                        trad.pretrainX, trad.pretrainY + trad.stageH / 2, arrow1Alpha);
                }
            }

            // Finetune stage
            if (showFinetune) {
                let finetuneAlpha = 1;
                let finetuneHighlight = false;

                if (stageName === 'traditional_finetune') {
                    finetuneAlpha = Math.min(1, prog * 1.5);
                    finetuneHighlight = prog > 0.3;
                } else {
                    finetuneAlpha = stageName === 'traditional_rlhf' || stageName === 'traditional_complete' ? 0.6 : 1;
                }

                // Draw finetune box with optional highlight
                if (finetuneHighlight) {
                    p.push();
                    p.drawingContext.shadowColor = 'rgba(255, 255, 255, ' + pulseIntensity + ')';
                    p.drawingContext.shadowBlur = 20;
                    renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune, false, finetuneAlpha);
                    p.pop();
                } else {
                    renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune, false, finetuneAlpha);
                }

                // Arrow from pretrain to finetune (draw once)
                const arrow2Alpha = stageName === 'traditional_finetune' ? Math.min(1, prog * 2) : 0.6;
                if (isMobile) {
                    renderer.drawArrow(trad.pretrainX + trad.stageW / 2, trad.pretrainY + trad.stageH,
                        trad.finetuneX + trad.stageW / 2, trad.finetuneY, arrow2Alpha);
                } else {
                    renderer.drawArrow(trad.pretrainX + trad.stageW, trad.pretrainY + trad.stageH / 2,
                        trad.finetuneX, trad.finetuneY + trad.stageH / 2, arrow2Alpha);
                }
            }

            // RLHF stage
            if (showRLHF) {
                let rlhfAlpha = 1;
                let rlhfHighlight = false;

                if (stageName === 'traditional_rlhf') {
                    rlhfAlpha = Math.min(1, prog * 1.5);
                    rlhfHighlight = prog > 0.3;
                } else {
                    rlhfAlpha = stageName === 'traditional_complete' ? 0.6 : 1;
                }

                // Draw RLHF box with optional highlight
                if (rlhfHighlight) {
                    p.push();
                    p.drawingContext.shadowColor = 'rgba(255, 255, 255, ' + pulseIntensity + ')';
                    p.drawingContext.shadowBlur = 20;
                    renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf, false, rlhfAlpha);
                    p.pop();
                } else {
                    renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf, false, rlhfAlpha);
                }

                // Arrow from finetune to RLHF (draw once)
                const arrow3Alpha = stageName === 'traditional_rlhf' ? Math.min(1, prog * 2) : 0.6;
                if (isMobile) {
                    renderer.drawArrow(trad.finetuneX + trad.stageW / 2, trad.finetuneY + trad.stageH,
                        trad.rlhfX + trad.stageW / 2, trad.rlhfY, arrow3Alpha);
                } else {
                    renderer.drawArrow(trad.finetuneX + trad.stageW, trad.finetuneY + trad.stageH / 2,
                        trad.rlhfX, trad.rlhfY + trad.stageH / 2, arrow3Alpha);
                }

                // Reward models input arrow (pointing up to RLHF)
                if (stageName === 'traditional_rlhf' && prog > 0.3) {
                    const rewardAlpha = Math.min(1, (prog - 0.3) / 0.5);
                    const rewardY = isMobile ? trad.rlhfY + trad.stageH + 20 : trad.rlhfY + trad.stageH + 15;
                    const rlhfCenterX = trad.rlhfX + trad.stageW / 2;
                    const rlhfBottomY = trad.rlhfY + trad.stageH;

                    // Label
                    p.push();
                    p.drawingContext.globalAlpha = rewardAlpha;
                    p.fill(renderer.pal.muted);
                    p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);
                    p.textAlign(p.CENTER, p.TOP);
                    p.text(CONFIG.text.rewardModels, rlhfCenterX, rewardY);
                    p.pop();

                    // Arrow
                    renderer.drawArrow(rlhfCenterX, rewardY - 5, rlhfCenterX, rlhfBottomY, rewardAlpha, renderer.pal.accent);
                } else if (stageName === 'traditional_complete') {
                    // Persistent reward model
                    const rewardY = isMobile ? trad.rlhfY + trad.stageH + 20 : trad.rlhfY + trad.stageH + 15;
                    const rlhfCenterX = trad.rlhfX + trad.stageW / 2;
                    const rlhfBottomY = trad.rlhfY + trad.stageH;

                    // Label
                    p.push();
                    p.drawingContext.globalAlpha = 1;
                    p.fill(renderer.pal.muted);
                    p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);
                    p.textAlign(p.CENTER, p.TOP);
                    p.text(CONFIG.text.rewardModels, rlhfCenterX, rewardY);
                    p.pop();

                    // Arrow
                    renderer.drawArrow(rlhfCenterX, rewardY - 5, rlhfCenterX, rlhfBottomY, 1, renderer.pal.accent);
                }
            }

            // Stage count (show after all stages are visible)
            if (showRLHF) {
                const countY = isMobile ? trad.rlhfY + trad.stageH + 50 : trad.labelY + 25;
                const countAlpha = stageName === 'traditional_complete' ? prog :
                    (stageName === 'traditional_rlhf' ? 0.7 : 0.5);
                renderer.drawStageCount(CONFIG.text.stages, tradCenterX, countY, countAlpha, isMobile);
            }
        }
    }

    class MiroAppearStage {
        render(p, layout, renderer, prog, isMobile) {
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();
            const rewardColors = getRewardColors(p);

            // Traditional side (faded)
            const tradCenterX = isMobile ? trad.dataX + trad.boxW / 2 : trad.dataX + (trad.rlhfX + trad.stageW - trad.dataX) / 2;
            renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 0.3, isMobile);

            // Draw traditional pipeline (faded)
            renderer.drawBox(trad.dataX, trad.dataY, trad.boxW, trad.boxH, CONFIG.text.webData, false, 0.3);
            renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain, false, 0.3);
            renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune, false, 0.3);
            renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf, false, 0.3);

            // Arrows (faded)
            if (isMobile) {
                renderer.drawArrow(trad.dataX + trad.boxW / 2, trad.dataY + trad.boxH, trad.pretrainX + trad.stageW / 2, trad.pretrainY, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW / 2, trad.pretrainY + trad.stageH, trad.finetuneX + trad.stageW / 2, trad.finetuneY, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW / 2, trad.finetuneY + trad.stageH, trad.rlhfX + trad.stageW / 2, trad.rlhfY, 0.3);
            } else {
                renderer.drawArrow(trad.dataX + trad.boxW, trad.dataY + trad.boxH / 2, trad.pretrainX, trad.pretrainY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW, trad.pretrainY + trad.stageH / 2, trad.finetuneX, trad.finetuneY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW, trad.finetuneY + trad.stageH / 2, trad.rlhfX, trad.rlhfY + trad.stageH / 2, 0.3);
            }

            // Persistent reward model (faded)
            const rewardY = isMobile ? trad.rlhfY + trad.stageH + 20 : trad.rlhfY + trad.stageH + 15;
            const rlhfCenterX = trad.rlhfX + trad.stageW / 2;
            const rlhfBottomY = trad.rlhfY + trad.stageH;

            p.push();
            p.drawingContext.globalAlpha = 0.3;
            p.fill(renderer.pal.muted);
            p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);
            p.textAlign(p.CENTER, p.TOP);
            p.text(CONFIG.text.rewardModels, rlhfCenterX, rewardY);
            p.pop();

            renderer.drawArrow(rlhfCenterX, rewardY - 5, rlhfCenterX, rlhfBottomY, 0.3, renderer.pal.accent);

            // Stage count
            const countY = isMobile ? trad.rlhfY + trad.stageH + 50 : trad.labelY + 25;
            renderer.drawStageCount(CONFIG.text.stages, tradCenterX, countY, 0.3, isMobile);

            // MIRO side (appearing)
            if (isMobile) {
                const miroCenterX = miro.dataX + miro.boxW / 2;
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, prog, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, prog, isMobile, 'left');
            }

            // Web data box
            renderer.drawBox(miro.dataX, miro.dataY, miro.boxW, miro.boxH, CONFIG.text.webData, false, prog);

            // Reward vector above data
            const rewardVectorW = miro.boxW * 0.8;
            const rewardVectorH = 30;
            const rewardVectorX = miro.dataX + miro.boxW / 2 - rewardVectorW / 2;
            const rewardVectorY = miro.dataY - rewardVectorH - 10;

            if (prog > 0) {
                const values = [0.8, 0.9, 0.7, 0.85, 0.75, 0.95, 0.8];
                renderer.drawRewardVector(rewardVectorX, rewardVectorY, rewardVectorW, rewardVectorH, values, rewardColors, prog);

                // Label with background
                p.push();
                p.drawingContext.globalAlpha = prog;
                p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);

                const labelW = p.textWidth(CONFIG.text.rewardsVector);
                const labelPad = 8;
                const labelPillW = labelW + labelPad * 2;
                const labelPillH = 20;
                const labelPillX = rewardVectorX + rewardVectorW / 2 - labelPillW / 2;
                const labelPillY = rewardVectorY - 28;

                // Background pill
                p.noStroke();
                p.fill('rgba(255, 154, 92, 0.15)');
                p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 10);

                // Border
                p.noFill();
                p.stroke(renderer.pal.accent + '60');
                p.strokeWeight(1);
                p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 10);

                // Text
                p.noStroke();
                p.fill(renderer.pal.accent);
                p.textAlign(p.CENTER, p.TOP);
                p.text(CONFIG.text.rewardsVector, rewardVectorX + rewardVectorW / 2, labelPillY + 4);
                p.pop();
            }
        }
    }

    class MiroTrainingStage {
        render(p, layout, renderer, prog, isMobile) {
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();
            const rewardColors = getRewardColors(p);

            // Traditional side (faded)
            const tradCenterX = isMobile ? trad.dataX + trad.boxW / 2 : (trad.centerX || trad.dataX + trad.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 0.3, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.traditional, trad.labelX, trad.labelY, 0.3, isMobile, 'left');
            }
            renderer.drawBox(trad.dataX, trad.dataY, trad.boxW, trad.boxH, CONFIG.text.webData, false, 0.3);
            renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain, false, 0.3);
            renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune, false, 0.3);
            renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf, false, 0.3);

            if (isMobile) {
                renderer.drawArrow(trad.dataX + trad.boxW / 2, trad.dataY + trad.boxH, trad.pretrainX + trad.stageW / 2, trad.pretrainY, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW / 2, trad.pretrainY + trad.stageH, trad.finetuneX + trad.stageW / 2, trad.finetuneY, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW / 2, trad.finetuneY + trad.stageH, trad.rlhfX + trad.stageW / 2, trad.rlhfY, 0.3);
            } else {
                renderer.drawArrow(trad.dataX + trad.boxW, trad.dataY + trad.boxH / 2, trad.pretrainX, trad.pretrainY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW, trad.pretrainY + trad.stageH / 2, trad.finetuneX, trad.finetuneY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW, trad.finetuneY + trad.stageH / 2, trad.rlhfX, trad.rlhfY + trad.stageH / 2, 0.3);
            }

            // Persistent reward model (faded)
            const rewardY = isMobile ? trad.rlhfY + trad.stageH + 20 : trad.rlhfY + trad.stageH + 15;
            const rlhfCenterX = trad.rlhfX + trad.stageW / 2;
            const rlhfBottomY = trad.rlhfY + trad.stageH;

            p.push();
            p.drawingContext.globalAlpha = 0.3;
            p.fill(renderer.pal.muted);
            p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);
            p.textAlign(p.CENTER, p.TOP);
            p.text(CONFIG.text.rewardModels, rlhfCenterX, rewardY);
            p.pop();

            renderer.drawArrow(rlhfCenterX, rewardY - 5, rlhfCenterX, rlhfBottomY, 0.3, renderer.pal.accent);

            const countY = isMobile ? trad.rlhfY + trad.stageH + 50 : trad.labelY + 25;
            renderer.drawStageCount(CONFIG.text.stages, tradCenterX, countY, 0.3, isMobile);

            // MIRO side
            const miroCenterX = isMobile ? miro.dataX + miro.boxW / 2 : (miro.centerX || miro.dataX + miro.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, 1, isMobile, 'left');
            }

            // Web data box
            renderer.drawBox(miro.dataX, miro.dataY, miro.boxW, miro.boxH, CONFIG.text.webData, false, 1);

            // Reward vector
            const rewardVectorW = miro.boxW * 0.8;
            const rewardVectorH = 30;
            const rewardVectorX = miro.dataX + miro.boxW / 2 - rewardVectorW / 2;
            const rewardVectorY = miro.dataY - rewardVectorH - 10;
            const values = [0.8, 0.9, 0.7, 0.85, 0.75, 0.95, 0.8];
            renderer.drawRewardVector(rewardVectorX, rewardVectorY, rewardVectorW, rewardVectorH, values, rewardColors, 1);

            // Label with background
            p.push();
            p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);

            const labelW = p.textWidth(CONFIG.text.rewardsVector);
            const labelPad = 8;
            const labelPillW = labelW + labelPad * 2;
            const labelPillH = 20;
            const labelPillX = rewardVectorX + rewardVectorW / 2 - labelPillW / 2;
            const labelPillY = rewardVectorY - 28;

            // Background pill
            p.noStroke();
            p.fill('rgba(255, 154, 92, 0.15)');
            p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 10);

            // Border
            p.noFill();
            p.stroke(renderer.pal.accent + '60');
            p.strokeWeight(1);
            p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 10);

            // Text
            p.noStroke();
            p.fill(renderer.pal.accent);
            p.textAlign(p.CENTER, p.TOP);
            p.text(CONFIG.text.rewardsVector, rewardVectorX + rewardVectorW / 2, labelPillY + 4);
            p.pop();

            // MIRO box (appearing)
            renderer.drawBox(miro.miroX, miro.miroY, miro.stageW, miro.stageH, CONFIG.text.miroModel, true, prog);

            // Arrow from data to MIRO
            if (isMobile) {
                const startY = miro.dataY + miro.boxH;
                const endY = miro.miroY;
                const arrowY = lerp(startY, endY, Math.min(1, prog * 2));
                if (arrowY > startY) {
                    renderer.drawArrow(miro.dataX + miro.boxW / 2, startY, miro.miroX + miro.stageW / 2, arrowY, prog);
                }
            } else {
                const startX = miro.dataX + miro.boxW;
                const endX = miro.miroX;
                const arrowX = lerp(startX, endX, Math.min(1, prog * 2));
                if (arrowX > startX) {
                    renderer.drawArrow(startX, miro.dataY + miro.boxH / 2, arrowX, miro.miroY + miro.stageH / 2, prog);
                }
            }

            // Arrow from reward vector to MIRO
            if (prog > 0.3) {
                const arrowAlpha = Math.min(1, (prog - 0.3) / 0.7);
                const startX = rewardVectorX + rewardVectorW / 2;
                const startY = rewardVectorY + rewardVectorH;
                const endX = miro.dataX + miro.boxW / 2;
                const endY = miro.dataY;
                renderer.drawArrow(startX, startY, endX, endY, arrowAlpha, renderer.pal.accent);
            }

            // Stage count
            if (prog > 0.5) {
                const countAlpha = (prog - 0.5) / 0.5;
                const countY = isMobile ? miro.miroY + miro.stageH + 50 : miro.labelY + 25;
                renderer.drawStageCount(CONFIG.text.singleStage, miroCenterX, countY, countAlpha, isMobile);
            }
        }
    }

    class MiroSlidersStage {
        render(p, layout, renderer, prog, isMobile) {
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();
            const rewardColors = getRewardColors(p);

            // Traditional side (faded)
            const tradCenterX = isMobile ? trad.dataX + trad.boxW / 2 : (trad.centerX || trad.dataX + trad.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 0.3, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.traditional, trad.labelX, trad.labelY, 0.3, isMobile, 'left');
            }
            renderer.drawBox(trad.dataX, trad.dataY, trad.boxW, trad.boxH, CONFIG.text.webData, false, 0.3);
            renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain, false, 0.3);
            renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune, false, 0.3);
            renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf, false, 0.3);

            if (isMobile) {
                renderer.drawArrow(trad.dataX + trad.boxW / 2, trad.dataY + trad.boxH, trad.pretrainX + trad.stageW / 2, trad.pretrainY, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW / 2, trad.pretrainY + trad.stageH, trad.finetuneX + trad.stageW / 2, trad.finetuneY, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW / 2, trad.finetuneY + trad.stageH, trad.rlhfX + trad.stageW / 2, trad.rlhfY, 0.3);
            } else {
                renderer.drawArrow(trad.dataX + trad.boxW, trad.dataY + trad.boxH / 2, trad.pretrainX, trad.pretrainY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.pretrainX + trad.stageW, trad.pretrainY + trad.stageH / 2, trad.finetuneX, trad.finetuneY + trad.stageH / 2, 0.3);
                renderer.drawArrow(trad.finetuneX + trad.stageW, trad.finetuneY + trad.stageH / 2, trad.rlhfX, trad.rlhfY + trad.stageH / 2, 0.3);
            }

            const countY = isMobile ? trad.rlhfY + trad.stageH + 50 : trad.labelY + 25;
            renderer.drawStageCount(CONFIG.text.stages, tradCenterX, countY, 0.3, isMobile);

            // MIRO side
            const miroCenterX = isMobile ? miro.dataX + miro.boxW / 2 : (miro.centerX || miro.dataX + miro.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, 1, isMobile, 'left');
            }

            // Web data and MIRO (faded)
            renderer.drawBox(miro.dataX, miro.dataY, miro.boxW, miro.boxH, CONFIG.text.webData, false, 0.3);
            renderer.drawBox(miro.miroX, miro.miroY, miro.stageW, miro.stageH, CONFIG.text.miroModel, true, 0.3);

            // Arrows (faded)
            if (isMobile) {
                renderer.drawArrow(miro.dataX + miro.boxW / 2, miro.dataY + miro.boxH, miro.miroX + miro.stageW / 2, miro.miroY, 0.3);
            } else {
                renderer.drawArrow(miro.dataX + miro.boxW, miro.dataY + miro.boxH / 2, miro.miroX, miro.miroY + miro.stageH / 2, 0.3);
            }

            const countY2 = isMobile ? miro.miroY + miro.stageH + 50 : miro.labelY + 25;
            renderer.drawStageCount(CONFIG.text.singleStage, miroCenterX, countY2, 0.3, isMobile);

            // Sliders (appearing and animating)
            const sliderAlpha = Math.min(1, prog / 0.3);
            const animProg = Math.max(0, (prog - 0.3) / 0.7);

            // Generate animated slider values
            const sliderValues = [];
            for (let i = 0; i < 7; i++) {
                const base = 0.5 + 0.3 * Math.sin(animProg * Math.PI * 2 + i * 0.5);
                sliderValues.push(Math.max(0.2, Math.min(0.9, base)));
            }

            renderer.drawSliders(miro.sliderX, miro.sliderY, miro.sliderW, miro.sliderH, 7, sliderValues, rewardColors, sliderAlpha);

            // Arrow from MIRO to sliders
            if (sliderAlpha > 0) {
                if (isMobile) {
                    const startY = miro.miroY + miro.stageH;
                    const endY = miro.sliderY;
                    renderer.drawArrow(miro.miroX + miro.stageW / 2, startY, miro.sliderX + miro.sliderW / 2, endY, sliderAlpha);
                } else {
                    const startX = miro.miroX + miro.stageW;
                    const endX = miro.sliderX;
                    renderer.drawArrow(startX, miro.miroY + miro.stageH / 2, endX, miro.sliderY + miro.sliderH / 2, sliderAlpha);
                }
            }

            // Label with styled background
            if (sliderAlpha > 0) {
                p.push();
                p.drawingContext.globalAlpha = sliderAlpha;
                p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);

                const labelW = p.textWidth(CONFIG.text.testTimeControl);
                const labelPad = 10;
                const labelPillW = labelW + labelPad * 2;
                const labelPillH = 22;
                const labelPillX = miro.sliderX + miro.sliderW / 2 - labelPillW / 2;
                const labelPillY = miro.sliderY - 30;

                // Background pill with gradient
                const gradient = p.drawingContext.createLinearGradient(labelPillX, labelPillY, labelPillX, labelPillY + labelPillH);
                gradient.addColorStop(0, 'rgba(105, 200, 105, 0.2)');
                gradient.addColorStop(1, 'rgba(105, 200, 105, 0.1)');

                p.noStroke();
                p.drawingContext.fillStyle = gradient;
                p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 11);

                // Border
                p.noFill();
                p.stroke('rgba(105, 200, 105, 0.6)');
                p.strokeWeight(1);
                p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 11);

                // Text
                p.noStroke();
                p.fill(renderer.pal.fg);
                p.textAlign(p.CENTER, p.TOP);
                p.text(CONFIG.text.testTimeControl, miro.sliderX + miro.sliderW / 2, labelPillY + 5);
                p.pop();
            }
        }
    }



    class FinalPauseStage {
        render(p, layout, renderer, prog, isMobile, stageName) {
            // Keep everything visible
            const trad = layout.getTraditionalLayout();
            const miro = layout.getMiroLayout();
            const rewardColors = getRewardColors(p);

            // Traditional side
            const tradCenterX = isMobile ? trad.dataX + trad.boxW / 2 : (trad.centerX || trad.dataX + trad.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.traditional, tradCenterX, trad.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.traditional, trad.labelX, trad.labelY, 1, isMobile, 'left');
            }
            renderer.drawBox(trad.dataX, trad.dataY, trad.boxW, trad.boxH, CONFIG.text.webData);
            renderer.drawBox(trad.pretrainX, trad.pretrainY, trad.stageW, trad.stageH, CONFIG.text.pretrain);
            renderer.drawBox(trad.finetuneX, trad.finetuneY, trad.stageW, trad.stageH, CONFIG.text.finetune);
            renderer.drawBox(trad.rlhfX, trad.rlhfY, trad.stageW, trad.stageH, CONFIG.text.rlhf);

            if (isMobile) {
                renderer.drawArrow(trad.dataX + trad.boxW / 2, trad.dataY + trad.boxH, trad.pretrainX + trad.stageW / 2, trad.pretrainY);
                renderer.drawArrow(trad.pretrainX + trad.stageW / 2, trad.pretrainY + trad.stageH, trad.finetuneX + trad.stageW / 2, trad.finetuneY);
                renderer.drawArrow(trad.finetuneX + trad.stageW / 2, trad.finetuneY + trad.stageH, trad.rlhfX + trad.stageW / 2, trad.rlhfY);
            } else {
                renderer.drawArrow(trad.dataX + trad.boxW, trad.dataY + trad.boxH / 2, trad.pretrainX, trad.pretrainY + trad.stageH / 2);
                renderer.drawArrow(trad.pretrainX + trad.stageW, trad.pretrainY + trad.stageH / 2, trad.finetuneX, trad.finetuneY + trad.stageH / 2);
                renderer.drawArrow(trad.finetuneX + trad.stageW, trad.finetuneY + trad.stageH / 2, trad.rlhfX, trad.rlhfY + trad.stageH / 2);
            }

            const countY = isMobile ? trad.rlhfY + trad.stageH + 50 : trad.labelY + 25;
            renderer.drawStageCount(CONFIG.text.stages, tradCenterX, countY, 1, isMobile);

            // MIRO side
            const miroCenterX = isMobile ? miro.dataX + miro.boxW / 2 : (miro.centerX || miro.dataX + miro.boxW / 2);
            if (isMobile) {
                renderer.drawLabel(CONFIG.text.miro, miroCenterX, miro.labelY, 1, isMobile, 'center');
            } else {
                renderer.drawLabel(CONFIG.text.miro, miro.labelX, miro.labelY, 1, isMobile, 'left');
            }

            renderer.drawBox(miro.dataX, miro.dataY, miro.boxW, miro.boxH, CONFIG.text.webData);
            renderer.drawBox(miro.miroX, miro.miroY, miro.stageW, miro.stageH, CONFIG.text.miroModel, true);

            if (isMobile) {
                renderer.drawArrow(miro.dataX + miro.boxW / 2, miro.dataY + miro.boxH, miro.miroX + miro.stageW / 2, miro.miroY);
            } else {
                renderer.drawArrow(miro.dataX + miro.boxW, miro.dataY + miro.boxH / 2, miro.miroX, miro.miroY + miro.stageH / 2);
            }

            const countY2 = isMobile ? miro.miroY + miro.stageH + 50 : miro.labelY + 25;
            renderer.drawStageCount(CONFIG.text.singleStage, miroCenterX, countY2, 1, isMobile);

            // Sliders
            const sliderValues = [0.7, 0.5, 0.8, 0.4, 0.9, 0.6, 0.7];
            renderer.drawSliders(miro.sliderX, miro.sliderY, miro.sliderW, miro.sliderH, 7, sliderValues, rewardColors, 1);

            if (isMobile) {
                const startY = miro.miroY + miro.stageH;
                const endY = miro.sliderY;
                renderer.drawArrow(miro.miroX + miro.stageW / 2, startY, miro.sliderX + miro.sliderW / 2, endY, 1);
            } else {
                const startX = miro.miroX + miro.stageW;
                const endX = miro.sliderX;
                renderer.drawArrow(startX, miro.miroY + miro.stageH / 2, endX, miro.sliderY + miro.sliderH / 2, 1);
            }

            // Label
            p.push();
            p.textSize(isMobile ? CONFIG.sizes.text.labelMobile : CONFIG.sizes.text.rewardLabel);

            const labelW = p.textWidth(CONFIG.text.testTimeControl);
            const labelPad = 10;
            const labelPillW = labelW + labelPad * 2;
            const labelPillH = 22;
            const labelPillX = miro.sliderX + miro.sliderW / 2 - labelPillW / 2;
            const labelPillY = miro.sliderY - 30;

            const gradient = p.drawingContext.createLinearGradient(labelPillX, labelPillY, labelPillX, labelPillY + labelPillH);
            gradient.addColorStop(0, 'rgba(105, 200, 105, 0.2)');
            gradient.addColorStop(1, 'rgba(105, 200, 105, 0.1)');

            p.noStroke();
            p.drawingContext.fillStyle = gradient;
            p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 11);

            p.noFill();
            p.stroke('rgba(105, 200, 105, 0.6)');
            p.strokeWeight(1);
            p.rect(labelPillX, labelPillY, labelPillW, labelPillH, 11);

            p.noStroke();
            p.fill(renderer.pal.fg);
            p.textAlign(p.CENTER, p.TOP);
            p.text(CONFIG.text.testTimeControl, miro.sliderX + miro.sliderW / 2, labelPillY + 5);
            p.pop();
        }
    }

    // ============================================================================
    // MAIN P5 SKETCH
    // ============================================================================
    const sketch = (p) => {
        let t0 = 0, playing = false;
        let renderer, stageManager;
        let stageHandlers = {};

        // Stepping logic
        let currentSimulatedTime = 0;
        let targetSimulatedTime = 0;
        let currentCheckpointIndex = 0;

        // Define checkpoints (end of stages)
        // 1. Traditional pipeline pretrain
        // 2. Traditional pipeline finetune
        // 3. Traditional pipeline rlhf
        // 4. MIRO appears
        // 5. MIRO training
        // 6. MIRO sliders (final)
        const checkpoints = [
            'traditional_pretrain',
            'traditional_finetune',
            'traditional_rlhf',
            'miro_appear',
            'miro_training',
            'final_pause'
        ];

        p.setup = () => {
            const parent = p.select('#pipelineComparisonAnimation');
            const parentW = parent.elt.clientWidth || 960;
            const isMobile = parentW < CONFIG.visual.mobileBreakpoint;

            let w, h;
            if (isMobile) {
                w = parentW;
                h = 1000;
            } else {
                w = Math.min(1000, parentW);
                h = 500;
            }

            const canvas = p.createCanvas(w, h);
            canvas.style('display', 'block');
            canvas.style('margin', '0 auto');
            parent.elt.insertBefore(canvas.elt, parent.elt.firstChild);
            p.pixelDensity(CONFIG.visual.pixelDensity);

            // Initialize managers and handlers
            renderer = new Renderer(p);
            stageManager = new StageManager();
            stageHandlers = {
                'intro': new IntroStage(),
                'traditional_pretrain': new TraditionalPipelineStage(),
                'traditional_finetune': new TraditionalPipelineStage(),
                'traditional_rlhf': new TraditionalPipelineStage(),
                'traditional_complete': new TraditionalPipelineStage(),
                'miro_appear': new MiroAppearStage(),
                'miro_training': new MiroTrainingStage(),
                'miro_sliders': new MiroSlidersStage(),
                'final_pause': new FinalPauseStage()
            };

            // Initial target is end of intro/start of traditional
            targetSimulatedTime = stageManager.getStageEndTime('intro');
            currentSimulatedTime = 0;
            playing = true;

            // Expose control API
            window.pipelineComparisonAnim = {
                advance: () => {
                    if (currentCheckpointIndex < checkpoints.length) {
                        const nextStageName = checkpoints[currentCheckpointIndex];
                        targetSimulatedTime = stageManager.getStageEndTime(nextStageName);
                        currentCheckpointIndex++;
                        playing = true;
                        p.loop();
                    }
                },
                reset: () => {
                    currentCheckpointIndex = 0;
                    targetSimulatedTime = stageManager.getStageEndTime('intro');
                    currentSimulatedTime = 0;
                    playing = true;
                    p.loop();
                }
            };
        };

        p.windowResized = () => {
            const parent = p.select('#pipelineComparisonAnimation');
            const parentW = parent.elt.clientWidth || 960;
            const isMobile = parentW < CONFIG.visual.mobileBreakpoint;

            let w, h;
            if (isMobile) {
                w = parentW;
                h = 1000;
            } else {
                w = Math.min(1000, parentW);
                h = 500;
            }

            p.resizeCanvas(w, h);
        };

        p.draw = () => {
            p.clear();

            // Play logic
            if (playing) {
                const speed = 30; // ms per frame approx
                if (currentSimulatedTime < targetSimulatedTime) {
                    currentSimulatedTime += p.deltaTime;
                    if (currentSimulatedTime >= targetSimulatedTime) {
                        currentSimulatedTime = targetSimulatedTime;
                        // Don't stop playing if we are in a loopable state, but here we just pause at checkpoints
                        // playing = false; 
                        // Actually, let's keep playing for visual effects (like sliders oscillating) if we want
                        // But for now, let's just clamp time.
                    }
                }
            }

            const { name: stageName, prog: rawProg } = stageManager.getStageAndProgress(currentSimulatedTime);
            const prog = CONFIG.animation.easing.inOut(rawProg);
            const isMobile = p.width < CONFIG.visual.mobileBreakpoint;

            // Update palette and create layout
            renderer.updatePalette();
            const layout = new LayoutCalculator(p.width, p.height, isMobile);

            // Render current stage
            const handler = stageHandlers[stageName];
            if (handler) {
                handler.render(p, layout, renderer, prog, isMobile, stageName);
            }
        };
    };

    window.pipelineComparisonP5 = new p5(sketch, document.getElementById('pipelineComparisonAnimation'));
};

