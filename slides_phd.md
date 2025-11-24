# Global Design Specification

## 1. Visual Identity & Theme
**Theme Name**: "Deep Glass Vibrant"
**Goal**: Modern, high-contrast dark theme with glassmorphism and vibrant accents.

### Color Palette
- **Backgrounds**:
  - `Primary`: `#121212` (Rich Black)
  - `Gradient`: Radial glows of Teal (top-left) and Orange (bottom-right).
  - `Card`: `rgba(30, 30, 30, 0.6)` (Semi-transparent Dark Grey)
- **Text**:
  - `Primary`: `#E0E0E0` (Off-white)
  - `Secondary`: `#A0A0A0` (Grey)
- **Accents (Functional)**:
  - `Core/Good`: `#4FD1C5` (Teal)
  - `Highlight/Attention`: `#F6AD55` (Orange)
  - `Noise/Bad`: `#FC8181` (Red)
  - `Success`: `#68D391` (Green)

### Typography
- **Headings**: `Outfit` (Bold, Tight tracking).
- **Body**: `Outfit` (Clean, legible).
- **Code**: `Fira Code` (Monospace).
- **Math**: `KaTeX` default.

## 2. Layout Principles
- **Responsiveness**:
  - The presentation must scale to fit any screen size (Projector, Laptop, Monitor).
  - Use Reveal.js `width` and `height` configuration to ensure correct aspect ratio scaling.
  - **Critical**: Content must never overflow. Use `r-fit-text` for large titles if necessary.
- **Grid System**: Use a 12-column grid.
- **Glass Cards**: Group content into "Cards" with:
  - Background: `rgba(30, 30, 30, 0.6)`
  - Blur: `backdrop-filter: blur(12px)`
  - Border: `1px solid rgba(255, 255, 255, 0.1)`
  - Radius: `16px`
  - Shadow: `0 8px 32px 0 rgba(0, 0, 0, 0.3)`

## 3. Component Styling
- **Images**:
  - **Rule**: Images are the heroes. They should occupy maximum available space.
  - **Layout**: When an image is present, it should take at least 50-60% of the slide width/height. Adjust if there are multiple images, but images should be predominant.
  - **Styling**:
    - Inside Cards: No border, rounded corners matching card if full-width.
    - Standalone: Glass border effect.
    - `object-fit: contain` to ensure the whole image is visible without cropping.
- **Equations**:
  - Display Mode: Centered, large font size (1.1em).
  - Highlighted Terms: Use `\textcolor{#4FD1C5}{...}` for Core concepts.
- **Code Blocks**:
  - Background: `rgba(0, 0, 0, 0.6)`
  - Border: `1px solid rgba(255, 255, 255, 0.1)`
  - Radius: `8px`

## 4. Transitions & Motion
- **Slide Transition**: `Slide` (Horizontal only).
- **Navigation**: Linear (No vertical slides).

## 5. Project Architecture
To ensure the project is maintainable and easy to manage, split the content into separate files:

- `index.html`: Main entry point, loads dependencies and configuration.
- `css/theme.css`: The custom "Deep Glass Vibrant" styles.
- `slides/`: Directory containing separate HTML or Markdown files for each section:
  - `01_intro.html`
  - `02_part1_cad.html`
  - `03_part1_miro.html`
  - `04_part1_imagenet.html`
  - `05_part2_geolocation.html`
  - `06_conclusion.html`
- `assets/`: Directory for all images and media.

**Implementation Note**: Use Reveal.js's external markdown feature or simply include these partials into the main index at build/runtime.

---

### Presentation Content

#### Slide 1: Cover
**Title**: Nicolas Dufour - PhD Defense
**Layout**: Centered Title Slide
**Content**:
- **Text**:
  - Title: Efficient Generative Models through conditioning
  - Author: Nicolas Dufour
  - Date: 26/11/2025
**Implementation Notes**:
- Use a large, bold font for the title.
- Subtle animated background if possible.

#### Slide 2: Table of Contents
**Title**: Overview
**Layout**: List
**Content**:
- **Text**:
  - 1. Introduction
  - 2. Part I: Making the most out of text to image data
    - Coherence Aware Diffusion (CAD)
    - Multi-Reward Conditioning (MIRO)
    - Text-to-Image on ImageNet
  - 3. Part II: Solving Computer Vision Tasks through Generative Models
    - Geolocation (Plonk)
  - 4. Conclusion
**Implementation Notes**:
- Highlight the current section as we move through the presentation.

#### Slide 3.1: The Generative Revolution
**Title**: From Blurry to Photorealism
**Layout**: Image Compare (Old vs New)
**Content**:
- **Text**:
  - **Evolution**: Generative models have evolved from low-res VAEs to hyper-realistic Diffusion.
  - **The Missing Piece**: We have *Quality*, but we lack **Control**.
  - **Goal**: Moving from "Generating Data" to "Designing Content".
- **Asset**:
  - **Type**: Image Pair
  - **Paths**: [`assets/intro/vae_blur.jpg`, `assets/intro/flux_realism.jpg`]
  - **Caption**: 2014 (VAE) vs 2025 (Diffusion).
**Implementation Notes**:
- Stark contrast between the two images.

#### Slide 3.2: The Problem
**Title**: The Control Gap
**Layout**: Three Columns (Icons)
**Content**:
- **Text**:
  - **1. Alignment**: Models often fail to align with human preferences or abstract concepts.
  - **2. Efficiency**: Training requires massive, curated datasets (Billion-scale).
  - **3. Reliability**: Deterministic outputs hide uncertainty, making them brittle for decision making.
**Implementation Notes**:
- Use "Gap" iconography.

#### Slide 3.3: Motivation
**Title**: Why does this matter?
**Layout**: Grid of Applications
**Content**:
- **Text**:
  - **Creative Tools**: Precise editing requires perfect adherence (e.g., "Keep the identity, change the light").
  - **Science & Medicine**: Rare diseases or scientific phenomena lack "Big Data".
  - **Safety**: Autonomous systems need to know *what they don't know* (Uncertainty).
- **Asset**:
  - **Type**: Image Group
  - **Paths**: [`assets/intro/creative_tool.jpg`, `assets/intro/medical_scan.jpg`, `assets/intro/autonomous_car.jpg`]
**Implementation Notes**:
- Icons or representative images for each domain.

#### Slide 3.4: Thesis Statement
**Title**: Thesis Statement
**Layout**: Centered Quote
**Content**:
- **Text**:
  - "The next frontier for generative AI lies in developing models that are not only **Powerful**, but also **Efficient**, **Aligned**, and **Reliable**."
  - **Focus**: Data Efficiency, Multi-Reward Alignment, and Probabilistic Reasoning.
**Implementation Notes**:
- Large, elegant typography. Highlight keywords.

#### Slide 3.5: Contributions Overview
**Title**: Contributions
**Layout**: List / Timeline
**Content**:
- **Text**:
  - **1. Data Efficiency & Quality**:
    - Coherence Aware Diffusion (CAD)
    - Text-to-Image on ImageNet
  - **2. Multi-Objective Alignment**:
    - Multi-Reward Optimization (MIRO)
  - **3. Probabilistic Vision**:
    - Generative Geolocation (Plonk)
**Implementation Notes**:
- Map these to the upcoming sections.

---

#### Slide 3.6: Background Header
**Title**: Background: Generative Models
**Layout**: Section Title
**Content**:
- **Text**:
  - Understanding the foundations.
**Implementation Notes**:
- Transition style.

#### Slide 3.7: The Generative Landscape
**Title**: Families of Generative Models
**Layout**: Quadrant / Chart
**Content**:
- **Text**:
  - **GANs**: High quality, hard to train (Adversarial).
  - **VAEs**: Easy to train, blurry results (Lower bound).
  - **Autoregressive**: Discrete, slow sampling.
  - **Diffusion / Flows**: The sweet spot. Iterative refinement, stable training.
- **Asset**:
  - **Type**: Image
  - **Path**: `assets/intro/gen_landscape.png`
**Implementation Notes**:
- Highlight Diffusion/Flows as the current state-of-the-art.

#### Slide 3.8: The Goal
**Title**: Learning the Data Distribution
**Layout**: Conceptual Diagram
**Content**:
- **Text**:
  - **Objective**: Learn to sample from $p_{data}(x)$.
  - **Challenge**: $p_{data}$ is complex and high-dimensional.
  - **Idea**: Don't model $p(x)$ directly. Model the **Vector Field** that points to it.
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/related_work.js`
  - **Function**: `initVectorFieldAnimation(canvasId)`
  - **Description**: Particles moving along a vector field towards a target distribution (e.g., a Swiss Roll or two moons).
**Implementation Notes**:
- Visual intuition of a vector field pushing points towards data manifold.

#### Slide 3.9: Diffusion: The Forward Process
**Title**: Destroying Information
**Layout**: Left-to-Right Flow
**Content**:
- **Text**:
  - **Forward Process**: Slowly add noise until data becomes pure Gaussian noise.
  - **Equation**: $q(x_t | x_{t-1}) = \mathcal{N}(x_t; \sqrt{1-\beta_t}x_{t-1}, \beta_t I)$
  - This process is fixed and requires no learning.
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/related_work.js`
  - **Function**: `initForwardDiffusionAnimation(canvasId)`
  - **Description**: A recognizable 2D distribution (e.g., a smiley face of points) diffusing into random noise over time.
**Implementation Notes**:
- Arrow pointing right.

#### Slide 3.10: Diffusion: The Reverse Process
**Title**: Creating Information
**Layout**: Right-to-Left Flow
**Content**:
- **Text**:
  - **Reverse Process**: Learn to remove the noise step-by-step.
  - **Training**: Predict the noise $\epsilon$ added at each step.
  - **Equation**: $\mathcal{L} = ||\epsilon - \epsilon_\theta(x_t, t)||^2$
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/related_work.js`
  - **Function**: `initReverseDiffusionAnimation(canvasId)`
  - **Description**: Random noise coalescing back into the original distribution (reverse of previous slide).
**Implementation Notes**:
- Arrow pointing left.

#### Slide 3.11: Flow Matching
**Title**: Unifying Perspective: Flow Matching
**Layout**: Diagram
**Content**:
- **Text**:
  - **Diffusion** is a specific path (SDE).
  - **Flow Matching** generalizes this to *any* path (ODE).
  - **Stochastic Interpolants**: We learn a velocity field $v_t(x)$ that transports the probability mass from Noise to Data.
  - Allows for straighter, faster paths.
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/related_work.js`
  - **Function**: `initFlowMatchingAnimation(canvasId)`
  - **Description**: Comparison of curved diffusion paths vs straight flow matching paths connecting noise to data.
**Implementation Notes**:
- Visual comparison of trajectories.

---

#### Slide 4: Section Header
**Title**: Part I: Making the most out of text to image data
**Layout**: Section Title (Centered)
**Content**:
- **Text**:
  - Focus: Handling noisy datasets and improving coherence.
**Implementation Notes**:
- Distinct background color or style to signal a new section.

#### Slide 4.1.1: The Noise Problem
**Title**: Datasets are Noisy by Nature
**Layout**: Two Columns (Text Left, Images Right)
**Content**:
- **Text**:
  - Diffusion models are powerful and easy to condition.
  - **However**: Aligned datasets are rare.
  - Real-world data (e.g., web-scraped) contains significant **annotation noise**.
  - *Result*: "Noise in annotations makes training harder."
- **Asset**:
  - Type: Image
  - Path: `assets/cad/vancouver_trash.jpg`
  - Caption: "Vancouver could delay plastic straw..." (Irrelevant caption)
- **Asset**:
  - Type: Image
  - Path: `assets/cad/pinterest_backyard.jpg`
  - Caption: "17 best Backyard images..." (Low quality caption)
**Implementation Notes**:
- Reveal text points first.
- Fade in images one by one to visually demonstrate "bad data".

#### Slide 4.1.2: Current Solutions (Filtering)
**Title**: The Standard Approach: Filtering
**Layout**: Standard Bullets
**Content**:
- **Text**:
  - Common practice: Filter data based on a **Coherence Score**.
  - Measures how well the label matches the data.
  - **Text-to-Image**: Uses CLIPScore.
  - **Class Conditional**: We derive a synthetic score by resampling with label noise (using label entropy).
**Implementation Notes**:
- Use a diagrammatic representation of "Filtering" if possible (e.g., a funnel).

#### Slide 4.1.3: The Downside of Filtering
**Title**: Filtering Discards Useful Data
**Layout**: Full Content / Image Focused
**Content**:
- **Text**:
  - Filtering removes "bad" data, but also reduces dataset size and diversity.
- **Asset**:
  - Type: Image
  - Path: `assets/cad/cad_filtering.jpg`
  - Caption: Visualization of data loss due to filtering.
**Implementation Notes**:
- Emphasize the "Loss" visually.

#### Slide 4.1.4: Coherence Aware Diffusion (CAD)
**Title**: Coherence Aware Diffusion (CAD)
**Layout**: Text Top, Equation Bottom
**Content**:
- **Text**:
  - **Idea**: Don't discard data. **Condition** on its quality.
  - Train the model with the coherence score as an input.
  - **Test Time**: Prompt the model with *maximum coherence*.
- **Asset**:
  - Type: Equation
  - Content: $$L_\text{simple} = \mathbb{E}_{(X,y,c) \sim p_\text{data}, t \sim \mathcal{U}[0,1]}[\left\lVert \epsilon - \epsilon_{\theta}(X_t, y, c, t)\right\rVert]$$
**Implementation Notes**:
- Highlight the $c$ (coherence) term in the equation.

#### Slide 4.1.5: Unconditional Model for Free
**Title**: A Spectrum of Coherence
**Layout**: Two Columns (Images)
**Content**:
- **Text**:
  - CAD learns a spectrum of quality.
  - Low coherence $\approx$ Unconditional generation.
- **Asset**:
  - Type: Image
  - Path: `assets/cad/varying_coherence_class_cond_images.jpg`
  - Caption: Generated images at varying coherence levels.
- **Asset**:
  - Type: Image
  - Path: `assets/cad/varying_coherence_class_cond_emb.jpg`
  - Caption: Embedding space visualization.
**Implementation Notes**:
- Allow zooming in on the images.

#### Slide 4.1.6: Classifier Free Guidance (CFG) Recap
**Title**: Background: Classifier Free-Guidance
**Layout**: Equation Focused
**Content**:
- **Text**:
  - Standard technique to boost adherence to the prompt.
- **Asset**:
  - Type: Equation
  - Content: $$\hat{\epsilon}_{\theta}(x_t, y) = \epsilon_{\theta}(x_t, y) +\omega(\epsilon_{\theta}(x_t, y) - \epsilon_{\theta}(x_t, \emptyset))$$
**Implementation Notes**:
- Briefly explain the terms (conditional - unconditional).

#### Slide 4.1.7: Coherence Aware CFG
**Title**: Coherence Aware CFG (CA-CFG)
**Layout**: Equation + Illustration
**Content**:
- **Text**:
  - We can guide towards *high coherence* specifically.
- **Asset**:
  - Type: Equation
  - Content: $$\hat{\epsilon}_{\theta}(x_t, y) = \epsilon_{\theta}(x_t, y, 1) +\omega(\epsilon_{\theta}(x_t, y, 1) - \epsilon_{\theta}(x_t, y, 0))$$
- **Asset**:
  - Type: Image
  - Path: `assets/cad/ca_cfg.jpg`
  - Caption: Visualizing the guidance direction.
**Implementation Notes**:
- Use color coding to match the equation terms with the diagram.

#### Slide 4.1.8: Architecture
**Title**: Text-to-Image Architecture: TextRIN
**Layout**: Image Focused
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/cad/textrin.jpg`
  - Caption: The TextRIN architecture.
**Implementation Notes**:
- Point out where the Coherence Score is injected.

#### Slide 4.1.9: Varying Coherence (Text)
**Title**: Controlling Quality via Coherence
**Layout**: Split Top/Bottom
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/cad/varying_coherence_text.jpg`
- **Text**:
  - *Top Prompt*: "a raccoon wearing an astronaut suit..." (High complexity)
  - *Bottom Prompt*: "An armchair in the shape of an avocado"
  - **Observation**: Increasing coherence improves detail and prompt fidelity.
**Implementation Notes**:
- Show low coherence first, then transition to high coherence.

#### Slide 4.1.10: Quantitative Results
**Title**: CAD Outperforms Filtering
**Layout**: Two Columns (Charts)
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/cad/clip_vs_fid.jpg`
  - Caption: CLIPScore vs FID (Pareto frontier).
- **Asset**:
  - Type: Image
  - Path: `assets/cad/user_study.jpg`
  - Caption: User study results preference.
**Implementation Notes**:
- Highlight the gap between the CAD curve and the Filtering curve.

#### Slide 4.1.11: Model Efficiency
**Title**: Efficient & Compact
**Layout**: Key Stats (Big Numbers)
**Content**:
- **Text**:
  - **Model Size**: 332M params (256px & 512px).
  - **Training**: ~700k steps (~3000 A100 hours).
  - **Data**: Only 20M images (CC12M + LA6+).
**Implementation Notes**:
- Emphasize "Only 20M images" vs typical billions.

#### Slide 4.1.12: Comparison
**Title**: Punching Above its Weight
**Layout**: Radar Plot
**Content**:
- **Text**:
  - Outperforms much larger/expensive models on text understanding.
- **Asset**:
  - Type: Image
  - Path: [Placeholder for Radar Plot]
**Implementation Notes**:
- Animate the radar plot growing to show performance.

#### Slide 4.1.13: Qualitative Samples
**Title**: Qualitative Results
**Layout**: Masonry / Gallery
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/cad/cad_quali_1.jpg`
  - Caption: "Portrait photo of a asia old warrior..."
- **Asset**:
  - Type: Image
  - Path: `assets/cad/cad_quali_2.jpg`
  - Caption: "Pirate ship trapped in a cosmic maelstrom..."
- **Asset**:
  - Type: Image
  - Path: `assets/cad/cad_quali_3.jpg`
  - Caption: "Oil painting of rain..."
**Implementation Notes**:
- Full screen lightbox effect on click/hover.

#### Slide 4.1.14: The Wall of Quality
**Title**: Generated Samples
**Layout**: Full Screen Image
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/cad/quali_wall_cad.jpg`
**Implementation Notes**:
- Slow pan across the image if it's high resolution.

---

#### Slide 4.2: Transition to MIRO
**Title**: Beyond Single Metric Coherence
**Layout**: Centered Text / Question
**Content**:
- **Text**:
  - CAD improves text alignment significantly.
  - **But**: CLIP is just one metric (Text Coherence).
  - **Question**: What about other criteria? Aesthetics? Human Preference?
  - **Goal**: Can we align diffusion models with *human preferences* using multiple rewards?
**Implementation Notes**:
- Transition slide. Darker background or change in accent color.

---

#### Slide 4.2.1: The Alignment Problem
**Title**: T2I Models: Powerful but Misaligned
**Layout**: Split Text/Image
**Content**:
- **Text**:
  - Models trained on uncurated web data.
  - **Issue**: Diverse but often low-quality or "non-aesthetic".
  - **Current Fix**: Post-hoc alignment (Fine-tuning / RLHF).
  - **Drawback**: The "Pretrain $\to$ Align" pipeline is cumbersome.
**Implementation Notes**:
- Use icons to represent the 3 stages (Pretrain, Align, RLHF).

#### Slide 4.2.2: Flaws of Standard Alignment
**Title**: Why Standard Alignment Fails
**Layout**: Three Columns (Icons + Text)
**Content**:
- **Text**:
  - 1. **Wasteful**: Discards "low-quality" data. Model doesn't learn *why* it's bad.
  - 2. **Brittle**: Optimizing one reward (Aesthetics) often hurts others (Diversity/Fidelity). "Reward Hacking".
  - 3. **Complex**: Adds multiple optimization stages.
**Implementation Notes**:
- Reveal each flaw sequentially.

#### Slide 4.2.3: The MIRO Approach
**Title**: Don't Filter. Condition. (Again)
**Layout**: Text + Equation
**Content**:
- **Text**:
  - **Key Question**: Can we teach the model to trade off multiple rewards *from the beginning*?
  - **MIRO**: Multi-Objective Reward Conditioning.
- **Asset**:
  - Type: Equation
  - Content: $$p(x|c) \rightarrow p(x|c, r_1, \dots, r_N)$$
**Implementation Notes**:
- Emphasize the similarity to CAD, but with vector $r$.

#### Slide 4.2.4: MIRO Training
**Title**: MIRO Training Mechanism
**Layout**: Schematic / Animation
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_animation.js`
  - **Function**: `initMiroAnimation()`
  - **Description**: Interactive animation showing how rewards are fed into the model during training.
**Implementation Notes**:
- Uses `p5.js`.
- Controlled by fragments to step through the animation.

#### Slide 4.2.5: Efficiency
**Title**: Faster Training Convergence
**Layout**: Chart
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_training_curves.js`
  - **Function**: `plotTraining()`
  - **Description**: Animated training curves showing Aesthetic, ImageReward, Pick, and HPSv2 scores.
**Implementation Notes**:
- Highlight the "Time to Convergence" delta.
- Animations trigger on slide load.

#### Slide 4.2.6: Training Progress
**Title**: Learning to Align
**Layout**: Image Sequence
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_training_progression.js`
  - **Function**: `initTrainingProgression()`
  - **Description**: Animated progression of Panda and Tiger images improving over training steps.
**Implementation Notes**:
- Shows images appearing one by one or morphing.

#### Slide 4.2.7: Balanced Performance
**Title**: Pareto Optimality
**Layout**: Spider Plot
**Content**:
- **Text**:
  - MIRO achieves better balance across metrics.
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_radar.js`
  - **Function**: `plotRadars()`
  - **Description**: Interactive radar plots showing 8 metrics (ImageReward, HPSv2, Aesthetic, etc.).
**Implementation Notes**:
- Grid view of all metrics.
- Focus views on specific metrics (Aesthetic) and comparisons (HPSv2 vs ImageReward).

#### Slide 4.2.8: Synthetic Captions
**Title**: Leveraging Synt**Layout**: Image + Text
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_radar.js`
  - **Function**: `plotRadarSynthetic()`
  - **Description**: Radar plots comparing performance with and without synthetic captions.
**Implementation Notes**:
- Explain briefly how synthetic captions help.

#### Slide 4.2.9: Qualitative Comparison
**Title**: MIRO vs The Rest
**Layout**: Side-by-Side Comparison
**Content**:
- **Asset**:
  - Type: Image
  - Path: [Placeholder]
**Implementation Notes**:
- Clear labels for "Baseline" vs "MIRO".

#### Slide 4.2.10: Test Time Scaling
**Title**: Test Time Scaling
**Layout**: Graph
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/miro_tts.js`
  - **Function**: `plotTTS()`
  - **Description**: Interactive plots showing performance scaling at test time.
**Implementation Notes**:
- Explain what "Test Time Scaling" means in this context.

#### Slide 4.2.11: Controllability
**Title**: Controlling Output Rewards
**Layout**: Interactive Demo Style
**Content**:
- **Text**:
  - User can tune the desired rewards at inference time.
- **Asset**:
  - Type: Image
  - Path: `assets/miro/control_miro.png`
  - Caption: Varying the reward tokens changes the output style.
**Implementation Notes**:
- Show a "Knob" metaphor if possible.

#### Slide 4.2.12: Benchmarking
**Title**: State-of-the-Art Comparison
**Layout**: Bar Chart
**Content**:
- **Asset**:
  - **Type**: Custom JavaScript Animation
  - **Script**: `slides/js/sota_comparison.js`
  - **Function**: `plotSOTAComparison()`
  - **Description**: Bar charts comparing GenEval scores, ImageReward, Parameters, and Compute.
**Implementation Notes**:
- Highlight MIRO's position.

#### Slide 4.2.13: Gallery
**Title**: MIRO Gallery
**Layout**: Full Screen Image
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/miro/quali_wall_miro.png`

---

#### Slide 4.3: Transition to ImageNet
**Title**: Data Scarcity & Transparency
**Layout**: Centered Text
**Content**:
- **Text**:
  - We improved quality (CAD) and alignment (MIRO).
  - **Remaining Issue**: Data Availability.
  - Huge datasets are often private, decaying (links rot), or contain NSFW/illegal content.
  - **Question**: What if we don't have massive web-scale data?
**Implementation Notes**:
- Shift tone to "Scientific Reproducibility".

#### Slide 4.3.1: The Data Problem
**Title**: The State of T2I Datasets
**Layout**: Bullet Points with Icons
**Content**:
- **Text**:
  - **Reproducibility Crisis**: Private datasets or decaying web-scrapes.
  - **Attribution**: Hard to analyze or credit sources in massive pools.
  - **Safety**: High prevalence of NSFW or toxic content.
**Implementation Notes**:
- Use warning icons for these points.

#### Slide 4.3.2: The ImageNet Solution
**Title**: Back to Basics: ImageNet
**Layout**: Process Flow
**Content**:
- **Text**:
  - **Proposal**: Use ImageNet. Everyone has it. It's clean(er).
  - **Challenge**: It's small and class-labeled, not captioned.
  - **Keys to Success**:
    - 1. **Detailed Recaptioning** (VLM).
    - 2. **Regularization**.
    - 3. **Compositional Augmentation**: CutMix.
**Implementation Notes**:
- Show ImageNet logo -> VLM -> T2I Model flow.

#### Slide 4.3.3: Performance
**Title**: Small Data, Big Results
**Layout**: Chart
**Content**:
- **Text**:
  - Can reach performance comparable to models trained on much larger datasets.
- **Asset**:
  - Type: Image
  - Path: `assets/t2i_imagenet/imagenet_perf.jpg`
**Implementation Notes**:
- Highlight the "Data Efficiency" aspect.

#### Slide 4.3.4: Qualitative Comparison
**Title**: ImageNet T2I Samples
**Layout**: Comparison
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/t2i_imagenet/quali_comp.jpg`
**Implementation Notes**:
- Show side-by-side with standard models.

#### Slide 4.3.5: Gallery
**Title**: ImageNet T2I Gallery
**Layout**: Full Screen Image
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/t2i_imagenet/quali_wall_imagenet.jpg`

---

#### Slide 5: Section Header
**Title**: Part II: Solving Computer Vision Tasks through Generative Models
**Layout**: Section Title (Centered)
**Content**:
- **Text**:
  - A case study around **Geolocation**.
  - Leveraging the "True Likelihood" of diffusion models.
**Implementation Notes**:
- Distinct new section style.

#### Slide 5.1: Transition
**Title**: From Generation to Prediction
**Layout**: Text + Concept
**Content**:
- **Text**:
  - **Part I**: Used rewards to improve generation (CAD, MIRO).
  - **Part II**: What if the task is uncertain and we have no reward?
  - **Insight**: Diffusion models provide the **True Likelihood**.
  - This likelihood *is* the reward we can use to select the best data.
**Implementation Notes**:
- Connect back to the "Reward" theme of Part I.

#### Slide 5.1.1: The Challenge
**Title**: Geolocating Street View is Complex
**Layout**: Text + Image
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/osv_teaser.jpg`
- **Text**:
  - **Complexity**: Multiple points of interest, varied clues.
  - **Clues**: Climate, Soil, Architecture, Traffic markers, Culture/Script.
  - **Requirement**: Finding subtle cues + World Knowledge.
  - *Conclusion*: An excellent benchmark for Computer Vision.
**Implementation Notes**:
- Animate the list of clues appearing on the image.

#### Slide 5.1.2: Visual Ambiguity
**Title**: The Ambiguity Problem
**Layout**: Side-by-Side Comparison
**Content**:
- **Text**:
  - "Nothing looks more like a pine tree than a pine tree."
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/canada_pine.jpg`
  - Caption: Canada
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/norway_pine.jpg`
  - Caption: Norway
**Implementation Notes**:
- Show images first without captions, ask audience to guess, then reveal.

#### Slide 5.1.3: The Dataset
**Title**: OpenStreetView-5M
**Layout**: Key Stats + Map
**Content**:
- **Text**:
  - **Scale**: 5M train images, 200k test.
  - **Coverage**: 225 countries, 70k cities.
  - **Rigorous Split**: 1km radius + Sequence separation (No overlap).
  - **Open**: Free and Open-access (Thanks Mapillary!).
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/osv_distribution.jpg`
  - Caption: Global distribution of the dataset.
**Implementation Notes**:
- Highlight "Open-access" as a key contribution.

#### Slide 5.1.4: Regression vs Classification
**Title**: Why not Regression?
**Layout**: Chart/Graph
**Content**:
- **Text**:
  - Geolocation seems like a native regression task (predict Lat/Lon).
  - **Reality**: Regression underperforms classification-based methods.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/regression_vs_classification.png`
**Implementation Notes**:
- Show the performance gap clearly.

#### Slide 5.1.5: The Uncertainty Issue
**Title**: The Problem with Regression
**Layout**: Conceptual Diagram
**Content**:
- **Text**:
  - **Issue**: Single ground-truth but high uncertainty.
  - **Penalty**: Regression penalizes a "plausible but wrong" guess heavily.
  - **Solution**: Learn the **Distribution** instead of a single point.
  - *Generative Models* are perfect for this.
**Implementation Notes**:
- Use a diagram showing a multi-modal distribution vs a single point prediction.

#### Slide 5.1.6: Plonk Overview
**Title**: Plonk: Generative Geolocalization
**Layout**: Map + Thumbnails
**Content**:
- **Text**:
  - **Solution**: Predict conditional distributions, not "hard" locations.
  - **Method**: Sample multiple locations to visualize the probability map.
  - **Benefit**: More interpretable and robust.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/plonk_map.jpg`
  - Caption: Visualizing the predicted distribution.
- **Asset**:
  - Type: Image Group
  - Paths: [`assets/geoloc/inat_thumbnail.jpg`, `assets/geoloc/yfcc_thumbnail.jpg`, `assets/geoloc/osv_thumbnail.jpg`]
**Implementation Notes**:
- Show the map with the thumbnails overlaid or below.

#### Slide 5.1.7: Methodology
**Title**: Geolocation as a Generative Process
**Layout**: Pipeline Diagram
**Content**:
- **Text**:
  - **Technique**: Diffusion / Flow Matching.
  - **Task**: Learn to "correct" noisy coordinates given an image.
  - **The Trick**: **Riemannian Flow Matching** to respect Earth's spherical geometry.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/plonk_pipeline.jpg`
  - Caption: The Plonk training pipeline.
**Implementation Notes**:
- Highlight the "Riemannian" part (Sphere vs Plane).

#### Slide 5.1.8: Sampling Demo
**Title**: Sampling in Action
**Layout**: Full Screen Video
**Content**:
- **Asset**:
  - Type: Video
  - Path: `assets/geoloc/nairobi_market.mp4`
  - Caption: Sampling locations for a Nairobi market scene.
**Implementation Notes**:
- Auto-play video.

#### Slide 5.1.9: Localizability
**Title**: Diffusion Native Reward: Likelihood
**Layout**: Equation + Concept
**Content**:
- **Text**:
  - **True Likelihood**: Accessible via the diffusion model.
  - **Metric**: **Localizability** (Negative Entropy).
  - **Intuition**: High certainty $\to$ High Localizability $\to$ Easy to locate.
- **Asset**:
  - Type: Equation
  - Content: $$\text{Localizability}(c) = \int_{S^2} p(y \mid c) \log_2 p(y \mid c) dy$$
**Implementation Notes**:
- Explain terms: $y$ (location), $c$ (image).

#### Slide 5.1.10: Quantitative Results
**Title**: State-of-the-Art Performance
**Layout**: Two Columns (Results + Correlation)
**Content**:
- **Text**:
  - **SOTA** on:
    - OSV-5M (Street View)
    - iNaturalist21 (Nature/Animals)
    - YFCC100M (Flickr/General)
  - **Beyond Coordinates**: We get full conditional distributions.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/plonk_quant_results.png`
  - Caption: Benchmark results.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/localizability.jpg`
  - Caption: Localizability correlates with intuition.
**Implementation Notes**:
- Highlight the SOTA metrics.

#### Slide 5.1.11: Qualitative Samples
**Title**: Fun Samples: Localizing Pictures
**Layout**: Split Image/Map
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/profile_picture.jpg`
  - Caption: Input Image
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/map_pp.jpg`
  - Caption: Predicted Location
**Implementation Notes**:
- Show the image first, then the map.

#### Slide 5.1.12: Ketchup World Tour
**Title**: Ketchup Across the World
**Layout**: Grid / Gallery
**Content**:
- **Asset**:
  - Type: Image Pair
  - Paths: [`assets/geoloc/ketchup_1.jpg`, `assets/geoloc/map_ketchup_1.jpg`]
- **Asset**:
  - Type: Image Pair
  - Paths: [`assets/geoloc/ketchup_2.jpg`, `assets/geoloc/map_ketchup_2.jpg`]
- **Asset**:
  - Type: Image Pair
  - Paths: [`assets/geoloc/ketchup_3.jpg`, `assets/geoloc/map_ketchup_3.jpg`]
**Implementation Notes**:
- A fun slide showing the model recognizing the dog "Ketchup" in different locations.

#### Slide 5.1.13: Invading Species
**Title**: Localizing Invading Species
**Layout**: Split
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/gecko_david.jpg`
  - Caption: "Found in Paris by David"
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/gecko_david_map.png`
  - Caption: Model correctly identifies the species' native region (not Paris).
**Implementation Notes**:
- Highlight the "Out of Context" nature of the image.

#### Slide 5.1.14: Out of Domain Generalization
**Title**: Generalization Power
**Layout**: Split
**Content**:
- **Text**:
  - Model trained on **Dashcams** (OSV-5M).
  - Tested on **Nature** (Condor).
  - **Result**: Still predicts correct distribution!
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/condor.jpg`
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/map_condor_osv.jpg`
**Implementation Notes**:
- Emphasize the domain shift (Street -> Sky/Nature).

#### Slide 5.1.15: Dashcam to Paris Map
**Title**: Zero-Shot Generalization
**Layout**: Split
**Content**:
- **Text**:
  - Input: A stylized map of Paris.
  - Model: Trained on street view photos.
  - **Result**: Correctly localizes the map.
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/paris_map.jpg`
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/paris_map_loc.jpg`
**Implementation Notes**:
- Show the robustness of the visual features.

#### Slide 5.1.16: Geoguessr
**Title**: Can you cheat in Geoguessr?
**Layout**: Three Columns
**Content**:
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/geoguessr_img.jpg`
  - Caption: Game View
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/geoguessr_gt.jpg`
  - Caption: Ground Truth
- **Asset**:
  - Type: Image
  - Path: `assets/geoloc/geoguessr_plonk.jpg`
  - Caption: Plonk Prediction
**Implementation Notes**:
- A lighthearted ending to the section.

---

#### Slide 6.1: Summary
**Title**: Conclusion
**Layout**: Two Columns (Summary + Icon)
**Content**:
- **Text**:
  - **Generative Models**: A powerful tool for handling **uncertainty** (as seen in Geolocation).
  - **Conditioning**: The key to unlocking **Efficiency** and **Controllability** (as seen in CAD/MIRO).
  - **Result**: We don't always need more data; we need *better* usage of data.
- **Asset**:
  - Type: Icon/Image
  - Path: `assets/placeholder_icon.png`
**Implementation Notes**:
- Recap the journey from Part I to Part II.

#### Slide 6.2: The Philosophy of Efficiency
**Title**: Scaling Smart, Not Just Big
**Layout**: Centered Quote / Statement
**Content**:
- **Text**:
  - Efficiency arises from **well-conditioned models** and **smart decisions**.
  - "Scaling is hard to beat..."
  - **"...but let's take the time to scale well."**
**Implementation Notes**:
- Make the last quote impactful. Large typography.

#### Slide 6.3: Future Directions
**Title**: Future Directions
**Layout**: Three Columns (Cards)
**Content**:
- **Card 1**:
  - **Title**: Reasoning Benchmarks
  - **Text**: Using Visual Location as a testbed for complex reasoning.
- **Card 2**:
  - **Title**: Probabilistic CV
  - **Text**: Extending the generative framework to other Computer Vision tasks (Detection, Segmentation).
- **Card 3**:
  - **Title**: Optimal Curation
  - **Text**: Moving beyond random sampling to mathematically optimal dataset curation.
**Implementation Notes**:
- Use icons for each card.

#### Slide 6.4: Opening the Horizon
**Title**: Beyond Images
**Layout**: Question / Open Ended
**Content**:
- **Text**:
  - Can we accelerate other modalities with reward conditioning?
  - **Protein Modeling**? (Folding, Drug Discovery)
  - **LLMs**? (Reasoning, Truthfulness)
  - **Video Models**? (Consistency, Physics)
**Implementation Notes**:
- Leave these as open questions to stimulate Q&A.

#### Slide 6.5: Thank You
**Title**: Thank You
**Layout**: Centered Title
**Content**:
- **Text**:
  - Questions?
  - [Contact Info / Socials]
**Implementation Notes**:
- Simple, clean closing slide.