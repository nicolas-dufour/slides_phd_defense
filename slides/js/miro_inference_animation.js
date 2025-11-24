window.initMiroInferenceAnimation = function () {
    if (window.miroInferenceP5) return;

    // ============================================================================
    // CONFIGURATION
    // ============================================================================
    const CONFIG = {
        visual: {
            mobileBreakpoint: 700,
            pixelDensity: 1,
            borderRadius: { small: 6, medium: 8, large: 10, xlarge: 12 },
            padding: { small: 6, medium: 8, large: 12, xlarge: 20 },
            strokeWeight: { thin: 1, normal: 1.5, thick: 2, xthick: 2.5, xxthick: 3 }
        },
        images: {
            input: 'assets/miro/previous_aesthetics.jpg',
            highAesthetics: 'assets/miro/high_aesthetics.jpg',
            lowAesthetics: 'assets/miro/low_aesthetic.jpg',
            final: 'assets/miro/next_aesthetics.jpg'
        },
        text: {
            caption: '"a scenic volcano"',
            modelName: 'MIRO',
            guidedOutput: 'Guided Output',
            finalTitle: '✓ Guided Denoising Step',
            phaseLabels: {
                computeHigh: 'Computing the velocity for high scores',
                computeLow: 'Computing the velocity for low scores',
                computeGuidance: 'Computing the higher reward guidance direction',
                updateVelocity: 'Updating the next step velocity'
            }
        },
        formulas: {
            highRewardOut: 'v(x, s+)',
            lowRewardOut: 'v(x, s-)',
            guidanceVec: 'v(s+) - v(s-)',
            guidanceFormula: 'v_new = v(s+) + w * (v(s+) - v(s-))',
            sPlus: 's+',
            sMinus: 's-'
        },
        timeline: [
            ['stage_0_s_plus_input', 300],
            ['stage_0_s_minus_input', 300],
            ['stage_0_img_caption_input', 300],
            ['stage_1_s_plus_to_model', 1500],
            ['stage_2_processing_s_plus', 1500],
            ['stage_3_high_output', 1000],
            ['stage_4_s_minus_to_model', 1500],
            ['stage_5_processing_s_minus', 1500],
            ['stage_6_low_output', 1000],
            ['stage_7_pause', 1000],
            ['stage_8_visualize_subtraction', 2500],
            ['stage_9_apply_guidance', 3000],
            ['stage_10_final', 1500],
            ['stage_11_pause', 5000]
        ],
        animation: {
            numRewards: 7,
            noiseParams: { stdDev: 80, maxWeight: 0.4 },
            easing: { inOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
        },
        layout: {
            mobile: {
                imgScale: 0.35, captionScale: 0.7, sVectorScale: 0.45, modelScale: 0.6, startY: 40,
                spacing: { imgToCaption: 15, captionToVector: 15, vectorToModel: 50, modelToOutput: 50, betweenOutputs: 70 },
                canvas: { heightMultiplier: 3.0, minHeight: 500 },
                guidance: { scale: 0.7, margin: 10, startY: 60, labelSpace: 50, elementSpacing8: 50, spacing9Top: 70, spacing9Bottom: 80 },
                finalPosition: { centerOffset: -60 }
            },
            desktop: {
                canvasWidth: 1200, canvasHeightRatio: 0.4, minHeight: 450,
                modelSize: { w: 180, h: 140 }, imgSize: 100, inputX: 0.15, startY: 0.2,
                captionSpacing: 12, sVectorSize: { w: 110, h: 50 }, sVectorSpacing: 15,
                outputOffset: { x: 30, y: 35 }, guidance: { scale: 0.8, margin: 20 }
            }
        },
        sizes: {
            text: {
                modelName: 22, phaseLabel: 16, phaseLabelMobile: 13, label: 11, captionLabel: 9, captionText: 11,
                icon: 12, guidanceLabel: 10, operatorSign: 32, plusSign: 24, omega: 15, finalTitle: 14, math: 14
            },
            effects: {
                glowRadius: 20, glowBlur: 25, arrowGlowBlur: 15, shadowBlur: 20, processingMaxRadius: 25, processingStartRadius: 10
            },
            operators: { minusCircle: 40, plusCircle: 35, omegaPill: { w: 36, h: 20 } }
        }
    };

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================
    const lerp = (a, b, t) => a + (b - a) * t;

    function getPalette() {
        const s = getComputedStyle(document.documentElement);
        return {
            fg: s.getPropertyValue('--text-primary').trim() || '#E0E0E0',
            card: s.getPropertyValue('--card-bg').trim() || 'rgba(30, 30, 30, 0.6)',
            accent: s.getPropertyValue('--accent-core').trim() || '#4FD1C5',
            highlight: s.getPropertyValue('--accent-highlight').trim() || '#F6AD55',
            muted: s.getPropertyValue('--text-secondary').trim() || '#A0A0A0',
            green: s.getPropertyValue('--accent-success').trim() || '#68D391',
            red: s.getPropertyValue('--accent-noise').trim() || '#FC8181'
        };
    }

    function getRewardColors() {
        const pal = getPalette();
        return [pal.green, pal.accent, pal.red, '#6496ff', '#ff96c8', '#4fd2c8', '#c769e6'];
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

        getInputLayout() {
            if (this.isMobile) {
                const imgW = this.W * this.config.imgScale;
                const imgH = imgW;
                const inputX = this.W / 2;
                const imgY = this.config.startY;
                const captionW = this.W * this.config.captionScale;
                const captionH = 40;
                const captionY = imgY + imgH + this.config.spacing.imgToCaption;
                return { inputX, imgY, imgW, imgH, captionW, captionH, captionY };
            } else {
                const imgW = this.config.imgSize;
                const imgH = imgW;
                const inputX = this.W * this.config.inputX;
                const imgY = this.H * this.config.startY;
                const captionW = imgW;
                const captionH = 40;
                const captionY = imgY + imgH + this.config.captionSpacing;
                return { inputX, imgY, imgW, imgH, captionW, captionH, captionY };
            }
        }

        getSVectorLayout(inputLayout) {
            if (this.isMobile) {
                const sW = this.W * this.config.sVectorScale;
                const sH = 50;
                const sY = inputLayout.captionY + inputLayout.captionH + this.config.spacing.captionToVector;
                const sPlusX = inputLayout.inputX - sW / 2;
                const sPlusY = sY;
                const sMinusX = sPlusX;
                const sMinusY = sY;
                return { sW, sH, sY, sPlusX, sPlusY, sMinusX, sMinusY };
            } else {
                const sW = this.config.sVectorSize.w;
                const sH = this.config.sVectorSize.h;
                const sY = inputLayout.captionY + inputLayout.captionH + this.config.sVectorSpacing;
                const sPlusX = inputLayout.inputX - sW / 2;
                const sPlusY = sY;
                const sMinusX = sPlusX;
                const sMinusY = sY;
                return { sW, sH, sY, sPlusX, sPlusY, sMinusX, sMinusY };
            }
        }

        getModelLayout(sVectorLayout) {
            if (this.isMobile) {
                const modelW = this.W * this.config.modelScale;
                const modelH = 100;
                const modelX = this.W / 2 - modelW / 2;
                const modelY = sVectorLayout.sY + sVectorLayout.sH + this.config.spacing.vectorToModel;
                return { modelX, modelY, modelW, modelH };
            } else {
                const modelW = this.config.modelSize.w;
                const modelH = this.config.modelSize.h;
                const modelX = this.W / 2 - modelW / 2;
                const modelY = this.H / 2 - modelH / 2;
                return { modelX, modelY, modelW, modelH };
            }
        }

        getOutputLayout(inputLayout, modelLayout) {
            if (this.isMobile) {
                const outHighX = this.W / 2 - inputLayout.imgW / 2;
                const outHighY = modelLayout.modelY + modelLayout.modelH + this.config.spacing.modelToOutput;
                const outLowX = outHighX;
                const outLowY = outHighY + inputLayout.imgH + this.config.spacing.betweenOutputs;
                return { outHighX, outHighY, outLowX, outLowY };
            } else {
                const outHighX = modelLayout.modelX + modelLayout.modelW + this.config.outputOffset.x;
                const outHighY = this.H / 2 - inputLayout.imgH - this.config.outputOffset.y;
                const outLowX = outHighX;
                const outLowY = this.H / 2 + this.config.outputOffset.y;
                return { outHighX, outHighY, outLowX, outLowY };
            }
        }

        getGuidanceLayout(inputLayout, outputLayout) {
            const guidanceW = inputLayout.imgW * this.config.guidance.scale;
            const guidanceH = inputLayout.imgH * this.config.guidance.scale;
            const margin = this.config.guidance.margin;

            if (this.isMobile) {
                const centerX = this.W / 2 - inputLayout.imgW / 2;
                const startY = this.config.guidance.startY;
                const labelSpace = this.config.guidance.labelSpace;
                const elementSpacing8 = this.config.guidance.elementSpacing8;
                const spacing9Top = this.config.guidance.spacing9Top;
                const spacing9Bottom = this.config.guidance.spacing9Bottom;

                const stage7LeftX = centerX;
                const stage7Y = outputLayout.outHighY;
                const stage7RightX = centerX;
                const stage7LowY = outputLayout.outLowY;

                const stage8LeftX = centerX;
                const stage8Y = startY;
                const stage8RightX = centerX;
                const stage8LowY = stage8Y + inputLayout.imgH + labelSpace + elementSpacing8;
                const stage8GuidanceX = centerX + inputLayout.imgW / 2 - guidanceW / 2;
                const stage8GuidanceY = stage8LowY + inputLayout.imgH + labelSpace + elementSpacing8 + 30;

                const stage9VPlusX = centerX;
                const stage9VPlusY = startY;
                const stage9GuidanceX = centerX + inputLayout.imgW / 2 - guidanceW / 2;
                const stage9GuidanceY = stage9VPlusY + inputLayout.imgH + labelSpace + spacing9Top;
                const stage9FinalX = centerX;
                const stage9FinalY = stage9GuidanceY + guidanceH + spacing9Bottom;

                const stage10FinalX = centerX;
                const stage10FinalY = this.H / 2 - inputLayout.imgH + this.config.finalPosition.centerOffset;

                return {
                    guidanceW, guidanceH,
                    stage7: { leftX: stage7LeftX, y: stage7Y, rightX: stage7RightX, lowY: stage7LowY },
                    stage8: { leftX: stage8LeftX, y: stage8Y, rightX: stage8RightX, lowY: stage8LowY, guidanceX: stage8GuidanceX, guidanceY: stage8GuidanceY },
                    stage9: { vPlusX: stage9VPlusX, vPlusY: stage9VPlusY, guidanceX: stage9GuidanceX, guidanceY: stage9GuidanceY, finalX: stage9FinalX, finalY: stage9FinalY },
                    stage10: { finalX: stage10FinalX, finalY: stage10FinalY }
                };
            } else {
                const centerY = this.H / 2;
                const stage7Spacing = this.W * 0.45;
                const stage7LeftX = this.W / 2 - stage7Spacing / 2 - inputLayout.imgW / 2;
                const stage7RightX = this.W / 2 + stage7Spacing / 2 - inputLayout.imgW / 2;
                const stage7Y = centerY - inputLayout.imgH / 2;

                const stage8Spacing = this.W * 0.22;
                const stage8LeftX = margin;
                const stage8RightX = stage8LeftX + inputLayout.imgW + stage8Spacing;
                const stage8Y = stage7Y;
                const stage8ArrowX = stage8RightX + inputLayout.imgW + stage8Spacing * 0.8;
                const stage8GuidanceX = stage8ArrowX + stage8Spacing * 1.2;
                const stage8GuidanceY = stage7Y + (inputLayout.imgH - guidanceH) / 2;

                const stage9Spacing = (this.W - margin * 2 - inputLayout.imgW * 2) / 4;
                const stage9VPlusX = margin;
                const stage9VPlusY = stage7Y;
                const stage9GuidanceX = stage9VPlusX + inputLayout.imgW + stage9Spacing;
                const stage9GuidanceY = stage7Y + (inputLayout.imgH - guidanceH) / 2;
                const stage9ArrowX = stage9GuidanceX + guidanceW + stage9Spacing * 0.8;
                const stage9ArrowY = stage7Y + inputLayout.imgH / 2;
                const stage9FinalX = this.W - margin - inputLayout.imgW;
                const stage9FinalY = stage7Y;

                const stage10FinalX = this.W / 2 - inputLayout.imgW / 2;
                const stage10FinalY = stage7Y;

                return {
                    guidanceW, guidanceH,
                    stage7: { leftX: stage7LeftX, y: stage7Y, rightX: stage7RightX, lowY: stage7Y },
                    stage8: { leftX: stage8LeftX, y: stage8Y, rightX: stage8RightX, lowY: stage8Y, arrowX: stage8ArrowX, guidanceX: stage8GuidanceX, guidanceY: stage8GuidanceY },
                    stage9: { vPlusX: stage9VPlusX, vPlusY: stage9VPlusY, guidanceX: stage9GuidanceX, guidanceY: stage9GuidanceY, arrowX: stage9ArrowX, arrowY: stage9ArrowY, finalX: stage9FinalX, finalY: stage9FinalY },
                    stage10: { finalX: stage10FinalX, finalY: stage10FinalY }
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

        updatePalette() { this.pal = getPalette(); }

        drawMathLabel(text, x, y, alpha = 1) {
            const p = this.p;
            if (alpha <= 0.01) return;
            p.push();
            p.drawingContext.globalAlpha = alpha;
            p.fill(this.pal.fg);
            p.noStroke();
            p.textSize(CONFIG.sizes.text.math);
            p.textAlign(p.CENTER, p.CENTER);
            p.textStyle(p.BOLD);
            p.textFont('Outfit');
            p.text(text, x, y);
            p.pop();
        }

        drawCaptionBox(x, y, w, h, captionText, alpha = 1) {
            const p = this.p;
            p.push();
            if (alpha < 1) p.drawingContext.globalAlpha = alpha;
            const padding = CONFIG.visual.padding.medium;

            // Glass Background
            p.fill(this.pal.card); p.noStroke();
            if (p.drawingContext) {
                p.drawingContext.shadowColor = 'rgba(0, 0, 0, 0.3)';
                p.drawingContext.shadowBlur = 15;
                p.drawingContext.shadowOffsetY = 5;
            }
            p.rect(x - padding, y, w + padding * 2, h, CONFIG.visual.borderRadius.small);

            // Reset shadow
            if (p.drawingContext) {
                p.drawingContext.shadowColor = 'transparent';
                p.drawingContext.shadowBlur = 0;
                p.drawingContext.shadowOffsetY = 0;
            }

            p.noFill(); p.stroke('rgba(255,255,255,0.1)'); p.strokeWeight(1);
            p.rect(x - padding, y, w + padding * 2, h, CONFIG.visual.borderRadius.small);

            p.fill(p.color(this.pal.muted)); p.noStroke(); p.textSize(CONFIG.sizes.text.icon);
            p.textAlign(p.LEFT, p.CENTER); p.textStyle(p.BOLD); p.textFont('Outfit'); p.text('❝', x - padding + 6, y + h / 2);
            p.fill(p.color(this.pal.muted)); p.textSize(CONFIG.sizes.text.captionLabel); p.textStyle(p.NORMAL);
            p.textFont('Outfit'); p.text('caption', x - padding + 20, y + h / 2 - 7);
            p.fill(p.color(this.pal.fg)); p.textSize(CONFIG.sizes.text.captionText); p.textStyle(p.ITALIC);
            p.textFont('Outfit'); p.text(captionText, x - padding + 20, y + h / 2 + 7);
            p.pop();
        }

        drawBox(x, y, w, h, label, isMiro = false, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;
            p.noStroke();

            // Glassmorphism Shadow
            if (p.drawingContext) {
                p.drawingContext.shadowColor = 'rgba(0, 0, 0, 0.3)';
                p.drawingContext.shadowBlur = 20;
                p.drawingContext.shadowOffsetY = 8;
            }

            // Glass Background
            p.fill(this.pal.card);
            p.rect(x, y, w, h, CONFIG.visual.borderRadius.large);

            // Reset shadow
            if (p.drawingContext) {
                p.drawingContext.shadowColor = 'transparent';
                p.drawingContext.shadowBlur = 0;
                p.drawingContext.shadowOffsetY = 0;
            }

            // Glass Border
            p.noFill();
            if (isMiro) {
                p.stroke(p.color(this.pal.highlight)); // Orange for MIRO
                p.strokeWeight(2);
            } else {
                p.stroke('rgba(255, 255, 255, 0.1)');
                p.strokeWeight(1);
            }
            p.rect(x, y, w, h, CONFIG.visual.borderRadius.large);

            // Inner Highlight
            p.stroke('rgba(255, 255, 255, 0.05)');
            p.strokeWeight(1);
            p.line(x + 2, y + h - 2, x + 2, y + 2);
            p.line(x + 2, y + 2, x + w - 2, y + 2);

            if (label) {
                p.noStroke();
                if (isMiro) {
                    p.fill(p.color(this.pal.highlight));
                    p.textStyle(p.BOLD);
                } else {
                    p.fill(p.color(this.pal.fg));
                    p.textStyle(p.NORMAL);
                }
                p.textSize(12);
                p.textFont('Outfit');
                p.textAlign(p.CENTER, p.TOP);
                p.text(label, x + w / 2, y + 8);
            }
            p.pop();
        }

        drawVector(x, y, w, h, n, values, colors, label, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;
            this.drawBox(x, y, w, h, label, false, alpha);
            const pad = CONFIG.visual.padding.small;
            const barWidth = (w - pad * (n + 1)) / n;
            const by = y + pad + 20;
            const barAreaH = h - (pad * 2 + 20);
            for (let i = 0; i < n; i++) {
                const v = values[i] || 0;
                const barH = barAreaH * v;
                p.push();
                p.noStroke();
                // Glow
                if (v > 0.1 && p.drawingContext) {
                    p.drawingContext.shadowColor = colors[i % colors.length];
                    p.drawingContext.shadowBlur = 10;
                }
                p.fill(colors[i % colors.length]);
                // Rounded top corners
                p.rect(x + pad + i * (barWidth + pad), by + (barAreaH - barH), barWidth, barH, 4, 4, 0, 0);
                p.pop();
            }
            p.pop();
        }

        drawImageWithNoise(img, x, y, w, h, noiseAmount, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;
            if (!img || img.width === 0 || noiseAmount <= 0) {
                if (img && img.width > 0) p.image(img, x, y, w, h);
                p.pop(); return;
            }
            // Simplified noise for performance
            p.image(img, x, y, w, h);
            p.noStroke();
            const noiseCount = Math.floor(w * h * 0.05 * noiseAmount);
            for (let i = 0; i < noiseCount; i++) {
                p.fill(p.random(255), p.random(100));
                p.rect(x + p.random(w), y + p.random(h), 2, 2);
            }
            p.pop();
        }

        drawGlowEffect(x, y, w, h, color, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha;
            p.noStroke(); p.fill(color);
            if (p.drawingContext.shadowBlur) {
                p.drawingContext.shadowColor = color;
                p.drawingContext.shadowBlur = CONFIG.sizes.effects.shadowBlur;
            }
            p.rect(x, y, w, h, CONFIG.visual.borderRadius.medium);
            p.pop();
        }

        drawOperatorSign(x, y, sign, signType, alpha = 1) {
            const p = this.p;
            const circleSize = signType === 'minus' ? CONFIG.sizes.operators.minusCircle : CONFIG.sizes.operators.plusCircle;
            const bgColor = signType === 'minus' ? this.pal.muted : this.pal.green;
            const textSize = signType === 'minus' ? CONFIG.sizes.text.operatorSign : CONFIG.sizes.text.plusSign;
            p.push(); p.drawingContext.globalAlpha = alpha * 0.4; p.noStroke(); p.fill(bgColor);
            p.circle(x, y, circleSize); p.pop();
            p.push(); p.drawingContext.globalAlpha = alpha; p.fill(this.pal.fg); p.textSize(textSize);
            p.textAlign(p.CENTER, p.CENTER); p.textStyle(p.BOLD); p.textFont('Outfit');
            p.text(sign, x, y + (signType === 'minus' ? -2 : 0)); p.pop();
        }

        drawOmega(x, y, alpha = 1) {
            const p = this.p;
            p.push(); p.drawingContext.globalAlpha = alpha * 0.35; p.noStroke(); p.fill(this.pal.accent);
            p.rect(x - CONFIG.sizes.operators.omegaPill.w / 2, y - CONFIG.sizes.operators.omegaPill.h / 2, CONFIG.sizes.operators.omegaPill.w, CONFIG.sizes.operators.omegaPill.h, CONFIG.visual.borderRadius.large);
            p.pop();
            p.push(); p.drawingContext.globalAlpha = alpha; p.textSize(CONFIG.sizes.text.omega);
            p.textStyle(p.ITALIC); p.fill(this.pal.fg); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit'); p.text("ω", x, y); p.pop();
        }

        drawGuidanceVector(x, y, w, h, alpha = 1) {
            const p = this.p;
            p.push();
            p.drawingContext.globalAlpha = alpha * 0.3;
            if (p.drawingContext.shadowBlur) {
                p.drawingContext.shadowColor = this.pal.accent;
                p.drawingContext.shadowBlur = CONFIG.sizes.effects.glowBlur;
            }
            p.noStroke(); p.fill(this.pal.accent);
            p.rect(x - 30, y - 45, w + 60, h + 50, CONFIG.visual.borderRadius.large);
            p.drawingContext.globalAlpha = alpha; p.drawingContext.shadowBlur = 0;
            const gradient = p.drawingContext.createLinearGradient(x, y, x, y + h);
            gradient.addColorStop(0, this.pal.green); gradient.addColorStop(0.5, this.pal.accent); gradient.addColorStop(1, '#6496ff');
            p.drawingContext.fillStyle = gradient; p.rect(x, y, w, h, CONFIG.visual.borderRadius.medium);
            p.drawingContext.globalAlpha = alpha; p.noFill(); p.stroke(this.pal.fg); p.strokeWeight(CONFIG.visual.strokeWeight.normal);
            p.rect(x, y, w, h, CONFIG.visual.borderRadius.medium);
            p.drawingContext.globalAlpha = alpha * 0.7; p.fill(this.pal.accent); p.textSize(CONFIG.sizes.text.guidanceLabel);
            p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit'); p.text("Δv", x + w / 2, y + h / 2);
            p.pop();
        }

        drawProcessingEffect(x, y, prog, alpha = 1) {
            const p = this.p;
            p.push(); p.translate(x, y); p.noFill(); p.stroke(this.pal.accent); p.strokeWeight(CONFIG.visual.strokeWeight.normal);
            const maxRadius = CONFIG.sizes.effects.processingMaxRadius;
            const startRadius = CONFIG.sizes.effects.processingStartRadius;
            if (prog < 0.5) {
                const r = lerp(startRadius, maxRadius, prog * 2);
                p.drawingContext.globalAlpha = lerp(1, 0, prog * 2); p.ellipse(0, 0, r * 2);
            } else {
                const r = lerp(startRadius, maxRadius, (prog - 0.5) * 2);
                p.drawingContext.globalAlpha = lerp(1, 0, (prog - 0.5) * 2); p.ellipse(0, 0, r * 2);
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
            this.stageStarts = [];
            let acc = 0;
            for (const [name, dur] of this.timeline) {
                this.stageStarts.push({ name, start: acc, duration: dur, end: acc + dur });
                acc += dur;
            }
        }

        getStageAndProgress(elapsed) {
            const t = Math.max(0, Math.min(elapsed, this.totalMs - 1));
            for (const stage of this.stageStarts) {
                if (t >= stage.start && t < stage.end) {
                    return { name: stage.name, prog: (t - stage.start) / stage.duration };
                }
            }
            return { name: 'stage_11_pause', prog: 1 };
        }

        getStageEndTime(stageName) {
            const stage = this.stageStarts.find(s => s.name === stageName);
            return stage ? stage.end : 0;
        }
    }

    // ============================================================================
    // STAGE HANDLERS
    // ============================================================================
    class InputDisplayStage {
        render(p, layout, renderer, prog, images) {
            const input = layout.getInputLayout();
            const sVector = layout.getSVectorLayout(input);
            const rewardColors = getRewardColors();
            renderer.drawImageWithNoise(images.input, input.inputX - input.imgW / 2, input.imgY, input.imgW, input.imgH, 0.9, 1);
            renderer.drawCaptionBox(input.inputX - input.captionW / 2, input.captionY, input.captionW, input.captionH, CONFIG.text.caption, 1);
            renderer.drawVector(sVector.sPlusX, sVector.sPlusY, sVector.sW, sVector.sH, CONFIG.animation.numRewards, [1, 1, 1, 1, 1, 1, 1], rewardColors, '', 1);
            renderer.drawMathLabel(CONFIG.formulas.sPlus, sVector.sPlusX + sVector.sW / 2, sVector.sPlusY - 15, 1);
        }
    }

    class SPlusProcessingStage {
        render(p, layout, renderer, prog, images, stageName) {
            const input = layout.getInputLayout();
            const sVector = layout.getSVectorLayout(input);
            const model = layout.getModelLayout(sVector);
            const output = layout.getOutputLayout(input, model);
            const rewardColors = getRewardColors();

            if (stageName === 'stage_1_s_plus_to_model') {
                const commonTargetX = model.modelX + model.modelW / 2;
                const commonTargetY = model.modelY + model.modelH / 2;
                const sPlusCurrentX = lerp(sVector.sPlusX, commonTargetX - sVector.sW / 2, prog);
                const sPlusCurrentY = lerp(sVector.sPlusY, commonTargetY - sVector.sH / 2, prog);
                const imgCurrentX = lerp(input.inputX - input.imgW / 2, commonTargetX - input.imgW / 2, prog);
                const imgCurrentY = lerp(input.imgY, commonTargetY - input.imgH / 2, prog);
                const captionCurrentX = lerp(input.inputX - input.captionW / 2, commonTargetX - input.captionW / 2, prog);
                const captionCurrentY = lerp(input.captionY, commonTargetY - input.captionH / 2, prog);

                renderer.drawVector(sPlusCurrentX, sPlusCurrentY, sVector.sW, sVector.sH, CONFIG.animation.numRewards, [1, 1, 1, 1, 1, 1, 1], rewardColors, '', 1);
                renderer.drawMathLabel(CONFIG.formulas.sPlus, sPlusCurrentX + sVector.sW / 2, sPlusCurrentY - 15, 1 - prog);
                renderer.drawImageWithNoise(images.input, imgCurrentX, imgCurrentY, input.imgW, input.imgH, 0.9, 1);
                renderer.drawCaptionBox(captionCurrentX, captionCurrentY, input.captionW, input.captionH, CONFIG.text.caption, 1 - prog);
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();

            } else if (stageName === 'stage_2_processing_s_plus') {
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();
                renderer.drawProcessingEffect(model.modelX + model.modelW / 2, model.modelY + model.modelH / 2, prog);

            } else if (stageName === 'stage_3_high_output') {
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();
                const currentX = lerp(model.modelX + model.modelW / 2, output.outHighX, prog);
                const currentY = lerp(model.modelY + model.modelH / 2, output.outHighY, prog);
                renderer.drawMathLabel(CONFIG.formulas.highRewardOut, currentX + input.imgW / 2, currentY - 20, prog);
                renderer.drawImageWithNoise(images.highAesthetics, currentX, currentY, input.imgW, input.imgH, 0, prog);
                renderer.drawVector(sVector.sMinusX, sVector.sMinusY, sVector.sW, sVector.sH, CONFIG.animation.numRewards, [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], rewardColors, '', prog);
                renderer.drawMathLabel(CONFIG.formulas.sMinus, sVector.sMinusX + sVector.sW / 2, sVector.sMinusY - 15, prog);
                renderer.drawImageWithNoise(images.input, input.inputX - input.imgW / 2, input.imgY, input.imgW, input.imgH, 0.9, prog);
                renderer.drawCaptionBox(input.inputX - input.captionW / 2, input.captionY, input.captionW, input.captionH, CONFIG.text.caption, prog);
            }
        }
    }

    class SMinusProcessingStage {
        render(p, layout, renderer, prog, images, stageName) {
            const input = layout.getInputLayout();
            const sVector = layout.getSVectorLayout(input);
            const model = layout.getModelLayout(sVector);
            const output = layout.getOutputLayout(input, model);
            const rewardColors = getRewardColors();
            renderer.drawMathLabel(CONFIG.formulas.highRewardOut, output.outHighX + input.imgW / 2, output.outHighY - 20, 1);
            renderer.drawImageWithNoise(images.highAesthetics, output.outHighX, output.outHighY, input.imgW, input.imgH, 0, 1);

            if (stageName === 'stage_4_s_minus_to_model') {
                const commonTargetX = model.modelX + model.modelW / 2;
                const commonTargetY = model.modelY + model.modelH / 2;
                const sMinusCurrentX = lerp(sVector.sMinusX, commonTargetX - sVector.sW / 2, prog);
                const sMinusCurrentY = lerp(sVector.sMinusY, commonTargetY - sVector.sH / 2, prog);
                const imgCurrentX = lerp(input.inputX - input.imgW / 2, commonTargetX - input.imgW / 2, prog);
                const imgCurrentY = lerp(input.imgY, commonTargetY - input.imgH / 2, prog);
                const captionCurrentX = lerp(input.inputX - input.captionW / 2, commonTargetX - input.captionW / 2, prog);
                const captionCurrentY = lerp(input.captionY, commonTargetY - input.captionH / 2, prog);
                renderer.drawVector(sMinusCurrentX, sMinusCurrentY, sVector.sW, sVector.sH, CONFIG.animation.numRewards, [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], rewardColors, '', 1);
                renderer.drawMathLabel(CONFIG.formulas.sMinus, sMinusCurrentX + sVector.sW / 2, sMinusCurrentY - 15, 1 - prog);
                renderer.drawImageWithNoise(images.input, imgCurrentX, imgCurrentY, input.imgW, input.imgH, 0.9, 1);
                renderer.drawCaptionBox(captionCurrentX, captionCurrentY, input.captionW, input.captionH, CONFIG.text.caption, 1 - prog);
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();

            } else if (stageName === 'stage_5_processing_s_minus') {
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();
                renderer.drawProcessingEffect(model.modelX + model.modelW / 2, model.modelY + model.modelH / 2, prog);

            } else if (stageName === 'stage_6_low_output') {
                renderer.drawBox(model.modelX, model.modelY, model.modelW, model.modelH, "", true, 1);
                p.push(); p.fill(renderer.pal.highlight); p.textSize(CONFIG.sizes.text.modelName); p.textStyle(p.BOLD); p.textAlign(p.CENTER, p.CENTER); p.textFont('Outfit');
                p.text(CONFIG.text.modelName, model.modelX + model.modelW / 2, model.modelY + model.modelH / 2); p.pop();
                const currentX = lerp(model.modelX + model.modelW / 2, output.outLowX, prog);
                const currentY = lerp(model.modelY + model.modelH / 2, output.outLowY, prog);
                renderer.drawMathLabel(CONFIG.formulas.lowRewardOut, currentX + input.imgW / 2, currentY - 20, prog);
                renderer.drawImageWithNoise(images.lowAesthetics, currentX, currentY, input.imgW, input.imgH, 0, prog);
            }
        }
    }

    class SubtractionStage {
        render(p, layout, renderer, prog, images, stageName) {
            const input = layout.getInputLayout();
            const output = layout.getOutputLayout(input, layout.getModelLayout(layout.getSVectorLayout(input)));
            const guidance = layout.getGuidanceLayout(input, output);
            let vPlusX, vPlusY, vMinusX, vMinusY, minusSignAlpha = 0, guidanceAlpha = 0, guidanceArrowAlpha = 0;

            if (stageName === 'stage_7_pause') {
                const moveProg = Math.min(1, prog / 0.5);
                vPlusX = lerp(output.outHighX, guidance.stage7.leftX, moveProg);
                vPlusY = lerp(output.outHighY, guidance.stage7.y, moveProg);
                vMinusX = lerp(output.outLowX, guidance.stage7.rightX, moveProg);
                vMinusY = lerp(output.outLowY, guidance.stage7.lowY, moveProg);
            } else if (stageName === 'stage_8_visualize_subtraction') {
                const moveProg = Math.min(1, prog / 0.3);
                vPlusX = lerp(guidance.stage7.leftX, guidance.stage8.leftX, moveProg);
                vPlusY = lerp(guidance.stage7.y, guidance.stage8.y, moveProg);
                vMinusX = lerp(guidance.stage7.rightX, guidance.stage8.rightX, moveProg);
                vMinusY = lerp(guidance.stage7.lowY, guidance.stage8.lowY, moveProg);
                minusSignAlpha = Math.min(1, prog / 0.3);
                guidanceArrowAlpha = Math.max(0, Math.min(1, (prog - 0.3) / 0.4));
                guidanceAlpha = Math.max(0, Math.min(1, (prog - 0.5) / 0.5));
            }

            renderer.drawMathLabel(CONFIG.formulas.highRewardOut, vPlusX + input.imgW / 2, vPlusY - 20, 1);
            renderer.drawGlowEffect(vPlusX - 5, vPlusY - 45, input.imgW + 10, input.imgH + 50, renderer.pal.green, 0.3);
            renderer.drawImageWithNoise(images.highAesthetics, vPlusX, vPlusY, input.imgW, input.imgH, 0, 1);
            renderer.drawMathLabel(CONFIG.formulas.lowRewardOut, vMinusX + input.imgW / 2, vMinusY - 20, 1);
            renderer.drawGlowEffect(vMinusX - 5, vMinusY - 45, input.imgW + 10, input.imgH + 50, renderer.pal.red, 0.3);
            renderer.drawImageWithNoise(images.lowAesthetics, vMinusX, vMinusY, input.imgW, input.imgH, 0, 1);

            if (minusSignAlpha > 0.01) {
                let minusX = (vPlusX + input.imgW + vMinusX) / 2;
                let minusY = vPlusY + input.imgH / 2;
                if (layout.isMobile) { minusX = vPlusX + input.imgW / 2; minusY = (vPlusY + input.imgH / 2 + vMinusY) / 2 + 1; }
                renderer.drawOperatorSign(minusX, minusY, "-", "minus", minusSignAlpha);
            }
            if (guidanceAlpha > 0.01) {
                renderer.drawGuidanceVector(guidance.stage8.guidanceX, guidance.stage8.guidanceY, guidance.guidanceW, guidance.guidanceH, guidanceAlpha);
                renderer.drawMathLabel(CONFIG.formulas.guidanceVec, guidance.stage8.guidanceX + guidance.guidanceW / 2, guidance.stage8.guidanceY - 20, guidanceAlpha);
            }
        }
    }

    class GuidanceApplicationStage {
        render(p, layout, renderer, prog, images, stageName) {
            const input = layout.getInputLayout();
            const output = layout.getOutputLayout(input, layout.getModelLayout(layout.getSVectorLayout(input)));
            const guidance = layout.getGuidanceLayout(input, output);
            let vPlusX, vPlusY, vPlusAlpha = 0, guidanceX, guidanceY, guidanceAlpha = 0;
            let plusSignAlpha = 0, applyArrowAlpha = 0;
            let finalOutputX, finalOutputY, finalOutputAlpha = 0, finalOutputNoise = 0;

            if (stageName === 'stage_9_apply_guidance') {
                const moveProg = Math.min(1, prog / 0.25);
                vPlusX = lerp(guidance.stage8.leftX, guidance.stage9.vPlusX, moveProg);
                vPlusY = lerp(guidance.stage8.y, guidance.stage9.vPlusY, moveProg);
                vPlusAlpha = 1;
                guidanceX = lerp(guidance.stage8.guidanceX, guidance.stage9.guidanceX, moveProg);
                guidanceY = lerp(guidance.stage8.guidanceY, guidance.stage9.guidanceY, moveProg);
                guidanceAlpha = 1;
                plusSignAlpha = Math.max(0, Math.min(1, (prog - 0.15) / 0.3));
                applyArrowAlpha = Math.max(0, Math.min(1, (prog - 0.4) / 0.3));
                const finalProg = Math.max(0, Math.min(1, (prog - 0.5) / 0.5));
                finalOutputX = guidance.stage9.finalX;
                finalOutputY = guidance.stage9.finalY;
                finalOutputAlpha = finalProg;
                finalOutputNoise = lerp(0.2, 0, finalProg);
            } else if (stageName === 'stage_10_final' || stageName === 'stage_11_pause') {
                vPlusX = guidance.stage9.vPlusX; vPlusY = guidance.stage9.vPlusY;
                vPlusAlpha = (stageName === 'stage_10_final') ? Math.max(0, 1 - prog / 0.3) : 0;
                guidanceX = guidance.stage9.guidanceX; guidanceY = guidance.stage9.guidanceY;
                guidanceAlpha = (stageName === 'stage_10_final') ? Math.max(0, 1 - prog / 0.3) : 0;
                plusSignAlpha = (stageName === 'stage_10_final') ? Math.max(0, 1 - prog / 0.3) : 0;
                finalOutputX = (stageName === 'stage_10_final') ? lerp(guidance.stage9.finalX, guidance.stage10.finalX, prog) : guidance.stage10.finalX;
                finalOutputY = (stageName === 'stage_10_final') ? lerp(guidance.stage9.finalY, guidance.stage10.finalY, prog) : guidance.stage10.finalY;
                finalOutputAlpha = 1; finalOutputNoise = 0;
            }

            if (vPlusAlpha > 0.01) {
                renderer.drawMathLabel(CONFIG.formulas.highRewardOut, vPlusX + input.imgW / 2, vPlusY - 20, vPlusAlpha);
                renderer.drawGlowEffect(vPlusX - 5, vPlusY - 45, input.imgW + 10, input.imgH + 50, renderer.pal.green, vPlusAlpha * 0.3);
                renderer.drawImageWithNoise(images.highAesthetics, vPlusX, vPlusY, input.imgW, input.imgH, 0, vPlusAlpha);
            }
            if (plusSignAlpha > 0.01) {
                let centerX = vPlusX + input.imgW + (guidance.stage9.guidanceX - (vPlusX + input.imgW)) * 0.3;
                let centerY = vPlusY + input.imgH / 2;
                if (layout.isMobile) { centerX = vPlusX + input.imgW / 2; centerY = (vPlusY + input.imgH / 2 + guidanceY) / 2; }
                renderer.drawOperatorSign(centerX - 30, centerY, "+", "plus", plusSignAlpha);
                renderer.drawOmega(centerX + 30, centerY, plusSignAlpha);
            }
            if (guidanceAlpha > 0.01) {
                renderer.drawGuidanceVector(guidanceX, guidanceY, guidance.guidanceW, guidance.guidanceH, guidanceAlpha);
                if (stageName === 'stage_9_apply_guidance') renderer.drawMathLabel(CONFIG.formulas.guidanceVec, guidanceX + guidance.guidanceW / 2, guidanceY - 20, guidanceAlpha);
            }
            if (finalOutputAlpha > 0.01) {
                renderer.drawImageWithNoise(images.final, finalOutputX, finalOutputY, input.imgW, input.imgH, finalOutputNoise, finalOutputAlpha);
                if (stageName === 'stage_10_final' || stageName === 'stage_11_pause') {
                    p.push(); p.fill(renderer.pal.fg); p.textSize(CONFIG.sizes.text.finalTitle); p.textAlign(p.CENTER, p.CENTER); p.textStyle(p.BOLD); p.textFont('Outfit');
                    p.text(CONFIG.text.finalTitle, finalOutputX + input.imgW / 2, finalOutputY - 24); p.pop();
                }
            }
        }
    }

    // ============================================================================
    // MAIN P5 SKETCH
    // ============================================================================
    const sketch = (p) => {
        let images = {};
        let renderer, stageManager;
        let stageHandlers = {};

        // Animation Control
        let currentSimulatedTime = 0;
        let targetSimulatedTime = 0;
        let currentCheckpointIndex = 0;
        let isPlaying = false;

        const checkpoints = [
            'stage_0_s_plus_input',
            'stage_3_high_output',
            'stage_6_low_output',
            'stage_8_visualize_subtraction',
            'stage_11_pause'
        ];

        p.preload = () => {
            images.input = p.loadImage(CONFIG.images.input);
            images.highAesthetics = p.loadImage(CONFIG.images.highAesthetics);
            images.lowAesthetics = p.loadImage(CONFIG.images.lowAesthetics);
            images.final = p.loadImage(CONFIG.images.final);
        };

        p.setup = () => {
            const parent = p.select('#miroInferenceAnimation');
            const parentW = parent.elt.clientWidth || 960;
            const isMobile = parentW < CONFIG.visual.mobileBreakpoint;
            let w = parentW;
            let h = isMobile ? 650 : 450;
            p.createCanvas(w, h).parent(parent);
            p.pixelDensity(CONFIG.visual.pixelDensity);

            renderer = new Renderer(p);
            stageManager = new StageManager();
            stageHandlers = {
                'stage_0_s_plus_input': new InputDisplayStage(),
                'stage_0_s_minus_input': new InputDisplayStage(),
                'stage_0_img_caption_input': new InputDisplayStage(),
                'stage_1_s_plus_to_model': new SPlusProcessingStage(),
                'stage_2_processing_s_plus': new SPlusProcessingStage(),
                'stage_3_high_output': new SPlusProcessingStage(),
                'stage_4_s_minus_to_model': new SMinusProcessingStage(),
                'stage_5_processing_s_minus': new SMinusProcessingStage(),
                'stage_6_low_output': new SMinusProcessingStage(),
                'stage_7_pause': new SubtractionStage(),
                'stage_8_visualize_subtraction': new SubtractionStage(),
                'stage_9_apply_guidance': new GuidanceApplicationStage(),
                'stage_10_final': new GuidanceApplicationStage(),
                'stage_11_pause': new GuidanceApplicationStage()
            };

            targetSimulatedTime = stageManager.getStageEndTime('stage_0_s_plus_input');
            currentSimulatedTime = 0;
            isPlaying = true;

            window.miroInferenceAnim = {
                advance: () => {
                    if (currentCheckpointIndex < checkpoints.length - 1) {
                        currentCheckpointIndex++;
                        const stageName = checkpoints[currentCheckpointIndex];
                        targetSimulatedTime = stageManager.getStageEndTime(stageName);
                        isPlaying = true;
                    }
                },
                retreat: () => {
                    if (currentCheckpointIndex > 0) {
                        currentCheckpointIndex--;
                        const stageName = checkpoints[currentCheckpointIndex];
                        targetSimulatedTime = stageManager.getStageEndTime(stageName);
                        isPlaying = true;
                    }
                },
                reset: () => {
                    currentCheckpointIndex = 0;
                    targetSimulatedTime = stageManager.getStageEndTime('stage_0_s_plus_input');
                    currentSimulatedTime = 0;
                    isPlaying = true;
                }
            };
        };

        p.draw = () => {
            p.clear();
            if (isPlaying) {
                const speed = 2.5;
                if (currentSimulatedTime < targetSimulatedTime) {
                    currentSimulatedTime += p.deltaTime * speed;
                    if (currentSimulatedTime >= targetSimulatedTime) {
                        currentSimulatedTime = targetSimulatedTime;
                        isPlaying = false;
                    }
                } else if (currentSimulatedTime > targetSimulatedTime) {
                    currentSimulatedTime -= p.deltaTime * speed;
                    if (currentSimulatedTime <= targetSimulatedTime) {
                        currentSimulatedTime = targetSimulatedTime;
                        isPlaying = false;
                    }
                } else {
                    isPlaying = false;
                }
            }

            const { name: stageName, prog: rawProg } = stageManager.getStageAndProgress(currentSimulatedTime);
            const prog = CONFIG.animation.easing.inOut(rawProg);
            const isMobile = p.width < CONFIG.visual.mobileBreakpoint;

            renderer.updatePalette();
            const layout = new LayoutCalculator(p.width, p.height, isMobile);

            const handler = stageHandlers[stageName];
            if (handler) handler.render(p, layout, renderer, prog, images, stageName);

            // Phase label
            p.push(); p.textAlign(p.CENTER, p.TOP); p.textStyle(p.BOLD);
            p.fill(renderer.pal.fg); p.textSize(isMobile ? 13 : 16);
            let label = "";
            if (stageName.includes('s_plus') || stageName.includes('high_output')) label = CONFIG.text.phaseLabels.computeHigh;
            else if (stageName.includes('s_minus') || stageName.includes('low_output')) label = CONFIG.text.phaseLabels.computeLow;
            else if (stageName.includes('subtraction') || stageName.includes('pause')) label = CONFIG.text.phaseLabels.computeGuidance;
            else if (stageName.includes('apply') || stageName.includes('final')) label = CONFIG.text.phaseLabels.updateVelocity;
            if (label) p.text(label, p.width / 2, 10);
            p.pop();
        };
    };

    window.miroInferenceP5 = new p5(sketch);
};
