// Tutorial Animation Controller
class TutorialController {
    constructor() {
        this.currentSection = 0;
        this.sections = document.querySelectorAll('.tutorial-section');
        this.totalSections = this.sections.length;
        this.isPlaying = false;
        this.sectionTimings = [5000, 5000, 10000, 15000, 10000, 5000]; // Duration for each section in ms
        this.animationTimeouts = [];
        this.fastMode = false;
        // keep reference to current audio-ended handler to avoid duplicates
        this._onAudioEnded = null;
        
        this.init();
    }

    init() {
        // Optional fast mode via URL hash
        if (window.location.hash.includes('fast')) {
            this.sectionTimings = [1200, 1200, 2500, 3500, 2500, 1800];
            this.fastMode = true;
            console.log('[MV-Tutorial] Fast mode enabled for quick verification');
        }
        this.setupEventListeners();
        this.setupSectionAnimations();
        this.showSection(0);
    }

    setupEventListeners() {
        // No on-screen navigation controls now. Keyboard navigation remains.

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') this.nextSection();
            if (e.key === 'ArrowLeft') this.previousSection();
        });
    }

    setupSectionAnimations() {
        // Section 3: Image Upload Animation
        this.setupImageUploadAnimation();
        
        // Section 4: Effect Selection Animation
        this.setupEffectSelectionAnimation();
        
        // Section 5: Render Animation
        this.setupRenderAnimation();
    }

    setupImageUploadAnimation() {
        const uploadZone = document.getElementById('upload-zone');
        const filePreview = document.getElementById('file-preview');
        const previewImage = document.getElementById('preview-image');
        const mouseCursor = document.getElementById('mouse-cursor');

        // Create sample image data URL
        const sampleImageData = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8xKSIvPgo8Y2lyY2xlIGN4PSIxNTAiIGN5PSIxMDAiIHI9IjQwIiBmaWxsPSJ3aGl0ZSIgZmlsbC1vcGFjaXR5PSIwLjgiLz4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQwX2xpbmVhcl8wXzEiIHgxPSIwIiB5MT0iMCIgeDI9IjMwMCIgeTI9IjIwMCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjM0I4MkY2Ii8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhCNUNGNiIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo=';

        this.imageUploadAnimation = () => {
            // Animate mouse cursor
            mouseCursor.style.opacity = '1';
            mouseCursor.style.left = '20%';
            mouseCursor.style.top = '60%';
            
            setTimeout(() => {
                // Move cursor to upload zone
                mouseCursor.style.transition = 'all 2s ease-in-out';
                mouseCursor.style.left = '50%';
                mouseCursor.style.top = '50%';
                
                setTimeout(() => {
                    // Simulate drag over effect
                    uploadZone.classList.add('dragover');
                    
                    setTimeout(() => {
                        // Show file drop effect
                        uploadZone.classList.remove('dragover');
                        previewImage.src = sampleImageData;
                        filePreview.classList.add('show');
                        uploadZone.style.display = 'none';
                        
                        // Update step indicator safely
                        const currentActive = document.querySelector('.step.active');
                        if (currentActive) {
                            currentActive.classList.remove('active');
                            currentActive.classList.add('completed');
                        }
                        const steps = document.querySelectorAll('.step');
                        if (steps && steps[1]) steps[1].classList.add('active');
                        
                        setTimeout(() => {
                            mouseCursor.style.opacity = '0';
                        }, 1000);
                    }, 1500);
                }, 1000);
            }, 1000);
        };
        // attempt to prime autoplay shortly after construction
        setTimeout(() => this.autoPrime().catch(() => {}), 50);
    }

    setupEffectSelectionAnimation() {
        const effectItems = document.querySelectorAll('.effect-item');
        const sliders = document.querySelectorAll('.slider');
        const mouseCursor2 = document.getElementById('mouse-cursor-2');
        const glitchEffect = document.querySelector('.glitch-effect');
        // Scroll container and preview anchor for responsive flow
        const effectSectionContainer = document.querySelector('#effect-selection .app-interface');
        const previewPanel = document.querySelector('#effect-selection .preview-panel');

        this.effectSelectionAnimation = () => {
            mouseCursor2.style.opacity = '1';
            mouseCursor2.style.left = '25%';
            mouseCursor2.style.top = '40%';

            // Ensure we start from the top of the scrollable area on entry
            if (effectSectionContainer) {
                effectSectionContainer.scrollTo({ top: 0, behavior: 'auto' });
            }

            setTimeout(() => {
                // Move to effect list
                mouseCursor2.style.transition = 'all 1.5s ease-in-out';
                mouseCursor2.style.left = '30%';
                mouseCursor2.style.top = '55%';

                setTimeout(() => {
                    // Highlight different effects
                    effectItems.forEach((item, index) => {
                        setTimeout(() => {
                            effectItems.forEach(i => i.classList.remove('selected'));
                            item.classList.add('selected');
                            
                            // Update preview based on effect
                            if (item.dataset.effect === 'glitch') {
                                glitchEffect.style.display = 'block';
                            }
                        }, index * 800);
                    });

                    setTimeout(() => {
                        // After showcasing effects, scroll down to preview panel smoothly (responsive-friendly)
                        if (previewPanel) {
                            try {
                                // Prefer scrolling the internal container if present
                                if (effectSectionContainer) {
                                    const { top: containerTop } = effectSectionContainer.getBoundingClientRect();
                                    const { top: previewTop } = previewPanel.getBoundingClientRect();
                                    const delta = (previewTop - containerTop) + effectSectionContainer.scrollTop - 8; // small offset
                                    effectSectionContainer.scrollTo({ top: delta, behavior: 'smooth' });
                                } else {
                                    // Fallback to scroll into view
                                    previewPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }
                            } catch (e) {
                                // noop
                            }
                        }

                        // Move to sliders
                        mouseCursor2.style.left = '35%';
                        mouseCursor2.style.top = '70%';

                        setTimeout(() => {
                            // Animate sliders
                            sliders.forEach((slider, index) => {
                                setTimeout(() => {
                                    slider.value = Math.random() * 100;
                                    slider.dispatchEvent(new Event('input'));
                                }, index * 1000);
                            });

                            setTimeout(() => {
                                mouseCursor2.style.opacity = '0';
                            }, 2000);
                        }, 1000);
                    }, 3000);
                }, 1000);
            }, 500);
        };
    }

    setupRenderAnimation() {
        const renderBtn = document.getElementById('render-btn');
        const progressArea = document.getElementById('progress-area');
        const downloadArea = document.getElementById('download-area');
        const progressFill = document.querySelector('.progress-fill');
        const progressPercent = document.getElementById('progress-percent');
        const mouseCursor3 = document.getElementById('mouse-cursor-3');

        this.renderAnimation = () => {
            mouseCursor3.style.opacity = '1';
            mouseCursor3.style.left = '50%';
            mouseCursor3.style.top = '45%';

            setTimeout(() => {
                // Click render button
                renderBtn.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    renderBtn.style.transform = 'scale(1)';
                    renderBtn.style.display = 'none';
                    progressArea.classList.add('show');

                    // Animate progress bar
                    let progress = 0;
                    const progressInterval = setInterval(() => {
                        progress += Math.random() * 15;
                        if (progress > 100) progress = 100;
                        
                        progressFill.style.width = progress + '%';
                        progressPercent.textContent = Math.floor(progress) + '%';

                        if (progress >= 100) {
                            clearInterval(progressInterval);
                            
                            setTimeout(() => {
                                progressArea.style.display = 'none';
                                downloadArea.classList.add('show');
                                
                                // Move cursor to download button
                                mouseCursor3.style.left = '50%';
                                mouseCursor3.style.top = '65%';
                                
                                setTimeout(() => {
                                    // Click download button
                                    const downloadBtn = document.getElementById('download-btn');
                                    downloadBtn.style.transform = 'scale(0.95)';
                                    
                                    setTimeout(() => {
                                        downloadBtn.style.transform = 'scale(1)';
                                        mouseCursor3.style.opacity = '0';
                                    }, 200);
                                }, 1000);
                            }, 1000);
                        }
                    }, 200);
                }, 200);
            }, 1000);
        };
    }

    showSection(index) {
        if (index < 0 || index >= this.totalSections) return;

        // Clear any existing timeouts
        this.animationTimeouts.forEach(timeout => clearTimeout(timeout));
        this.animationTimeouts = [];

        // Stop previous section audio/captions
        if (window.audioController) {
            window.audioController.stop();
        }

        // Hide all sections
        this.sections.forEach((section, i) => {
            section.classList.remove('active', 'prev');
            if (i < index) section.classList.add('prev');
        });

        // Show current section
        this.sections[index].classList.add('active');
        this.currentSection = index;
        console.log(`[MV-Tutorial] Show section: ${index + 1}/${this.totalSections}`);

        // Toggle body ending mode for global UI adjustments
        if (typeof document !== 'undefined' && document.body) {
            document.body.classList.toggle('ending-mode', index === 5);
        }

        // Ensure active section is above others
        this.sections.forEach((sec, i) => {
            sec.style.zIndex = i === index ? '2' : '1';
        });

        // If Ending section, force-run sequence immediately as an additional safeguard
        if (index === 5) {
            const msg = document.getElementById('ending-message');
            const brand = document.getElementById('brand-info');
            if (msg && brand) {
                msg.classList.remove('run-ending-message');
                brand.classList.remove('run-brand');
                void msg.offsetWidth;
                msg.classList.add('run-ending-message');
                brand.classList.add('run-brand');
                Object.assign(msg.style, { opacity: '1', transform: 'none', zIndex: '3', display: 'block', visibility: 'visible' });
                Object.assign(brand.style, { opacity: '0', zIndex: '3', display: 'flex', visibility: 'visible' });
                const brandDelay = this.fastMode ? 800 : 3200;
                setTimeout(() => {
                    brand.style.opacity = '1';
                    brand.style.transform = 'none';
                }, brandDelay);
                console.log('[MV-Tutorial] Ending sequence forced in showSection');
            } else {
                // Ultimate fallback: create an overlay to guarantee visibility
                let overlay = document.getElementById('ending-overlay');
                if (!overlay) {
                    overlay = document.createElement('div');
                    overlay.id = 'ending-overlay';
                    overlay.style.cssText = `
                        position: fixed;
                        inset: 0;
                        z-index: 9999;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: radial-gradient(80% 60% at 50% 50%, rgba(139,92,246,0.25), transparent 60%),
                                    linear-gradient(135deg, #1f1047 0%, #0b061a 100%);
                        animation: endingOverlayBg 10s linear infinite;
                        color: #fff;
                        text-align: center;
                        font-family: inherit;
                    `;
                    overlay.innerHTML = `
                        <div style="position:absolute; bottom:12%; display:flex; flex-direction:column; align-items:center; gap:8px;">
                            <div style="font-size:2rem; font-weight:800; background:linear-gradient(45deg,#fbbf24,#f59e0b); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;">🎬 MV-Lab</div>
                            <div style="font-size:1rem; color:#e9d5ff;">https://mv-lab.vercel.app/</div>
                        </div>
                        <h1 style="font-size:3rem; font-weight:800; text-shadow:0 8px 30px rgba(0,0,0,.35);">あなたの写真が、<br>動き出す。</h1>
                    `;
                    document.body.appendChild(overlay);
                }
                console.warn('[MV-Tutorial] Fallback overlay displayed');
            }
        }

        // Update progress dots (if present)
        const dots = document.querySelectorAll('.dot');
        if (dots && dots.length) {
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        }

        // Update navigation buttons (if present)
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        if (prevBtn && nextBtn) {
            prevBtn.disabled = index === 0;
            nextBtn.disabled = index === this.totalSections - 1;
        }

        // Start section audio and synced captions (sections 2-5 only)
        if (window.audioController) {
            // indices: 0:opening, 1:tool-opening, 2:image-upload, 3:effect-selection, 4:render-save, 5:ending
            if (index >= 1 && index <= 4) {
                window.audioController.playForSection(index);
            }
        }

        // Trigger section-specific animations
        this.triggerSectionAnimation(index);
    }

    triggerSectionAnimation(index) {
        switch(index) {
            case 2: // Image Upload
                this.animationTimeouts.push(setTimeout(() => {
                    this.imageUploadAnimation();
                }, 1000));
                break;
                
            case 3: // Effect Selection
                this.animationTimeouts.push(setTimeout(() => {
                    this.effectSelectionAnimation();
                }, 1000));
                break;
                
            case 4: // Render & Save
                this.animationTimeouts.push(setTimeout(() => {
                    this.renderAnimation();
                }, 1000));
                break;
            case 5: // Ending
                // Trigger ending sequence via CSS classes; don't track in animationTimeouts
                setTimeout(() => {
                    const msg = document.getElementById('ending-message');
                    const brand = document.getElementById('brand-info');
                    if (msg && brand) {
                        // Reset classes to allow re-trigger
                        msg.classList.remove('run-ending-message');
                        brand.classList.remove('run-brand');
                        // Force reflow
                        void msg.offsetWidth;
                        // Apply classes
                        msg.classList.add('run-ending-message');
                        brand.classList.add('run-brand');

                        // Fail-safe: force visibility via inline styles
                        Object.assign(msg.style, {
                            opacity: '1',
                            transform: 'none',
                            zIndex: '3',
                            display: 'block',
                            visibility: 'visible'
                        });

                        Object.assign(brand.style, {
                            opacity: '0',
                            zIndex: '3',
                            display: 'flex',
                            visibility: 'visible'
                        });

                        const brandDelay = this.fastMode ? 800 : 3200;
                        setTimeout(() => {
                            brand.style.opacity = '1';
                            brand.style.transform = 'none';
                        }, brandDelay);

                        console.log('[MV-Tutorial] Ending sequence triggered');
                    }
                }, 200);
                break;
        }
    }

    nextSection() {
        if (this.currentSection < this.totalSections - 1) {
            this.showSection(this.currentSection + 1);
        }
    }

    previousSection() {
        if (this.currentSection > 0) {
            this.showSection(this.currentSection - 1);
        }
    }

    startAutoPlay() {
        this.isPlaying = true;
        this.autoPlayNext();
    }

    autoPlayNext() {
        if (!this.isPlaying) return;
        const idx = this.currentSection;

        // If this section has narration audio (sections 2-5 => indices 1..4),
        // wait for the audio to finish before advancing. Use a safe fallback timeout.
        const audioCtrl = window.audioController;
        const hasNarration = !!(audioCtrl && idx >= 1 && idx <= 4 && (audioCtrl.sourcesPerSection?.[idx]));

        const advance = () => {
            if (!this.isPlaying) return;
            if (this.currentSection < this.totalSections - 1) {
                this.nextSection();
                this.autoPlayNext();
            } else {
                this.pauseAutoPlay();
            }
        };

        if (hasNarration) {
            const audio = audioCtrl.audio;
            const postHold = this.fastMode ? 200 : 1500; // brief natural pause after narration
            // remove any previous ended handler to avoid double-advance
            if (this._onAudioEnded) {
                try { audio.removeEventListener('ended', this._onAudioEnded); } catch(_) {}
                this._onAudioEnded = null;
            }

            let endedFired = false;
            let fallbackId = null;
            // Register a one-time ended handler
            const handler = () => {
                endedFired = true;
                this._onAudioEnded = null;
                if (fallbackId) {
                    try { clearTimeout(fallbackId); } catch(_) {}
                    fallbackId = null;
                }
                // Guard: ensure we're still on the same section and the audio that ended
                // matches the expected narration source for this section.
                try {
                    const expected = audioCtrl.sourcesPerSection?.[idx];
                    const currentSrc = audio.currentSrc || audio.src || '';
                    const sameSection = this.currentSection === idx;
                    const matchesSrc = expected ? currentSrc.includes(expected) : true;
                    if (sameSection && matchesSrc) {
                        const idAfter = setTimeout(() => advance(), postHold);
                        this.animationTimeouts.push(idAfter);
                    } else {
                        // Ignore spurious ended (e.g., priming clip or rapid navigation)
                        console.debug('[MV-Tutorial] Ignored ended: sameSection=', sameSection, 'matchesSrc=', matchesSrc);
                    }
                } catch(_) {
                    const idAfter = setTimeout(() => advance(), postHold);
                    this.animationTimeouts.push(idAfter);
                }
            };
            this._onAudioEnded = handler;
            audio.addEventListener('ended', handler, { once: true });

            // Fallback timeout in case ended doesn't fire (e.g., missing duration metadata)
            const scheduleFallback = (ms) => {
                const id = setTimeout(() => {
                    if (!endedFired) advance();
                }, ms);
                this.animationTimeouts.push(id);
                return id;
            };

            // Use duration if known; else a generous default, and reschedule when metadata arrives
            const buffer = this.fastMode ? 100 : 400;
            const defaultFallback = 45000; // generous upper bound to avoid early advance
            let dur = Number.isFinite(audio.duration) ? audio.duration : NaN;
            fallbackId = scheduleFallback((!Number.isNaN(dur) && dur > 0 ? Math.ceil(dur * 1000) + buffer : defaultFallback) + postHold);

            // If duration becomes known later, reschedule fallback more precisely
            if (Number.isNaN(dur) || dur <= 0) {
                const onMeta = () => {
                    if (endedFired) return;
                    try { clearTimeout(fallbackId); } catch(_) {}
                    const d2 = Number.isFinite(audio.duration) ? audio.duration : NaN;
                    const ms = ((!Number.isNaN(d2) && d2 > 0) ? Math.ceil(d2 * 1000) + buffer : defaultFallback) + postHold;
                    fallbackId = scheduleFallback(ms);
                };
                audio.addEventListener('loadedmetadata', onMeta, { once: true });
            }
            return;
        }

        // Default: use predefined timing
        const currentTiming = this.sectionTimings[idx];
        const id = setTimeout(() => {
            if (this.isPlaying) {
                if (this.currentSection < this.totalSections - 1) {
                    this.nextSection();
                    this.autoPlayNext();
                } else {
                    this.pauseAutoPlay();
                }
            }
        }, currentTiming);
        this.animationTimeouts.push(id);
    }

    pauseAutoPlay() {
        this.isPlaying = false;
        // Clear auto-play timeouts
        this.animationTimeouts.forEach(timeout => clearTimeout(timeout));
        this.animationTimeouts = [];
    }

    restart() {
        this.pauseAutoPlay();
        this.showSection(0);
        
        // Reset all animations
        this.resetAnimations();
    }

    resetAnimations() {
        // Reset image upload section
        const uploadZone = document.getElementById('upload-zone');
        const filePreview = document.getElementById('file-preview');
        
        uploadZone.style.display = 'block';
        uploadZone.classList.remove('dragover');
        filePreview.classList.remove('show');

        // Reset effect selection
        document.querySelectorAll('.effect-item').forEach(item => {
            item.classList.remove('selected');
        });
        document.querySelector('.effect-item[data-effect="glitch"]').classList.add('selected');

        // Reset render section
        document.getElementById('render-btn').style.display = 'flex';
        document.getElementById('progress-area').classList.remove('show');
        document.getElementById('download-area').classList.remove('show');
        document.querySelector('.progress-fill').style.width = '0%';

        // Reset step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            step.classList.remove('active', 'completed');
            if (index === 0) step.classList.add('active');
        });

        // Hide all mouse cursors
        document.querySelectorAll('.mouse-cursor').forEach(cursor => {
            cursor.style.opacity = '0';
        });
    }
}

// Audio controller for voiceover playback and caption sync
class AudioController {
    constructor(options = {}) {
        this.audio = new Audio();
        this.audio.preload = 'auto';
        this.audio.muted = true; // start muted to satisfy autoplay policies
        this.fastMode = !!options.fastMode;
        this.currentSection = null;
        this.timeouts = [];
        this.unlocked = false;
        this.hintEl = null;
        this.pendingSrc = null;
        // Basic error logging for missing/failed audio
        this.audio.addEventListener('error', (e) => {
            const src = this.audio.currentSrc || this.audio.src;
            console.warn('[AudioController] Audio error. src=', src, e);
        });
        // Map TutorialController index to cue times (ms) per caption line
        this.cues = {
            1: [0, 2100],              // Section 2 (tool-opening): 2 lines
            2: [0, 1800],              // Section 3 (image-upload): 2 lines
            3: [0, 2300, 4300],        // Section 4 (effect-selection): 3 lines
            4: [0, 2300],              // Section 5 (render-save): 2 lines
        };
        // Per-line audio sources for each section
        this.sourcesPerLine = {
            // indices: 1=section2, 2=section3, 3=section4, 4=section5
            1: [
                'audio/section2_line1.m4a',
                'audio/section2_line2.m4a',
            ],
            2: [
                'audio/section3_line1.m4a',
                'audio/section3_line2.m4a',
            ],
            3: [
                'audio/section4_line1.m4a',
                'audio/section4_line2.m4a',
                'audio/section4_line3.m4a',
            ],
            4: [
                'audio/section5_line1.m4a',
                'audio/section5_line2.m4a',
            ],
        };
        // Continuous audio sources per section (preferred). If present, we will use these
        // to play a single uninterrupted narration per section.
        // indices: 1=section2, 2=section3, 3=section4, 4=section5
        this.sourcesPerSection = {
            1: 'audio/section2.m4a',
            2: 'audio/section3.m4a',
            3: 'audio/section4.m4a',
            4: 'audio/section5.m4a',
        };
        // Try to prime autoplay shortly after construction
        setTimeout(() => { this.autoPrime().catch(() => {}); }, 60);
    }

    setFastMode(enabled) {
        this.fastMode = !!enabled;
        if (this.audio) this.audio.volume = this.fastMode ? 0 : 1;
    }

    stop() {
        // Stop audio and clear caption timeouts
        try { this.audio.pause(); } catch(e) {}
        try { this.audio.currentTime = 0; } catch(e) {}
        this.timeouts.forEach(id => clearTimeout(id));
        this.timeouts = [];

        // Hide any shown caption lines for current section
        if (this.currentSection != null) {
            const sectionEl = document.querySelectorAll('.tutorial-section')[this.currentSection];
            const cap = sectionEl?.querySelector('.narration-text');
            if (cap) {
                cap.querySelectorAll('.caption-line').forEach(span => span.classList.remove('show'));
            }
        }
    }

    playForSection(sectionIndex) {
        this.stop();
        this.currentSection = sectionIndex;

        // Use per-line audio sources; we'll set src per cue
        this.audio.volume = this.fastMode ? 0 : 1;

        // Try to ensure autoplay is primed (muted play then unmute)
        // Note: when using a section-wide file, we skip priming to avoid racing a tiny priming clip
        // that could emit an 'ended' event prematurely.
        // We'll only prime when falling back to per-line clips.

        // Prepare caption lines from existing narration-text (split by <br>)
        const sectionEl = document.querySelectorAll('.tutorial-section')[sectionIndex];
        const cap = sectionEl?.querySelector('.narration-text');
        if (cap) {
            const hasSpans = cap.querySelector('.caption-line');
            if (!hasSpans) {
                const parts = cap.innerHTML
                    .split(/<br\s*\/?\s*>/i)
                    .map(s => s.replace(/\n/g, '').trim())
                    .filter(Boolean);
                cap.innerHTML = parts.map((line) => `<span class="caption-line">${line}</span>`).join('');
            } else {
                // Ensure previous run styles are reset
                cap.querySelectorAll('.caption-line').forEach(span => span.classList.remove('show'));
            }
        }

        const cueTimes = (this.cues[sectionIndex] || [0]);
        const spans = cap ? Array.from(cap.querySelectorAll('.caption-line')) : [];
        const factor = this.fastMode ? 0.35 : 1;

        // Prefer continuous section audio if available
        const sectionSrc = this.sourcesPerSection[sectionIndex];
        if (sectionSrc) {
            try { this.audio.pause(); } catch(e) {}
            this.audio.src = sectionSrc;
            this.audio.currentTime = 0;
            const playPromise = this.audio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(err => {
                    console.warn('[AudioController] section play blocked/error. Will wait for unlock...', err?.message || err);
                    this.pendingSrc = sectionSrc;
                    this.waitForUnlockThenPlay();
                    this.showUnlockHint();
                });
            }

            // Reveal captions at cue times relative to section start
            spans.forEach((span, i) => {
                const t = Math.floor((cueTimes[i] ?? (i * 2000)) * factor);
                const id = setTimeout(() => {
                    span.classList.add('show');
                }, t);
                this.timeouts.push(id);
            });
        } else {
            // Only when we don't have a section-wide file, attempt to prime autoplay
            this.autoPrime().catch(() => {});
            // Fallback: legacy per-line audio files
            const sources = this.sourcesPerLine[sectionIndex] || [];
            spans.forEach((span, i) => {
                const t = Math.floor((cueTimes[i] ?? (i * 2000)) * factor);
                const src = sources[i];
                const id = setTimeout(() => {
                    span.classList.add('show');
                    if (src) this._playSrc(src);
                }, t);
                this.timeouts.push(id);
            });
        }
    }

    _playSrc(src) {
        try { this.audio.pause(); } catch(e) {}
        this.audio.src = src;
        this.audio.currentTime = 0;
        const p = this.audio.play();
        if (p && typeof p.catch === 'function') {
            p.catch(err => {
                console.warn('[AudioController] play blocked/error. Trying unlock...', err?.message || err);
                // remember and retry after unlock
                this.pendingSrc = src;
                this.waitForUnlockThenPlay();
                this.showUnlockHint();
            });
        }
    }

    // Install global gesture handlers once
    installUnlockHandlers() {
        const tryUnlock = () => this.unlock().then(() => this.hideUnlockHint()).catch(() => {});
        // Broaden the set of gestures that can unlock audio across browsers
        const events = ['click','touchstart','touchend','pointerdown','pointerup','mousedown','mouseup','keydown','wheel','scroll','mousemove'];
        events.forEach(evt => {
            window.addEventListener(evt, tryUnlock, { once: true, passive: true });
            document.addEventListener(evt, tryUnlock, { once: true, passive: true });
        });
    }

    async unlock() {
        if (this.unlocked) return true;
        // Many browsers allow muted autoplay; use that to unlock
        this.audio.muted = true;
        this.audio.src = this.audio.src || 'about:blank';
        try {
            await this.audio.play();
        } catch (_) {}
        try { this.audio.pause(); } catch (_) {}
        this.audio.muted = false;
        this.unlocked = true;
        console.log('[AudioController] Audio unlocked by user gesture');
        return true;
    }

    waitForUnlockThenPlay() {
        const handler = async () => {
            await this.unlock();
            const src = this.pendingSrc;
            this.pendingSrc = null;
            if (src) {
                try { this.audio.pause(); } catch(e) {}
                this.audio.src = src;
                this.audio.currentTime = 0;
                try { await this.audio.play(); } catch(e) { console.warn('[AudioController] retry play failed', e); }
            }
            this.hideUnlockHint();
            // Clean up listeners
            events.forEach(evt => {
                window.removeEventListener(evt, handler, { capture: false });
                document.removeEventListener(evt, handler, { capture: false });
            });
        };
        const events = ['click','touchstart','touchend','pointerdown','pointerup','mousedown','mouseup','keydown','wheel','scroll','mousemove'];
        events.forEach(evt => {
            window.addEventListener(evt, handler, { once: true, passive: true });
            document.addEventListener(evt, handler, { once: true, passive: true });
        });
    }

    // Attempt to satisfy autoplay policy by playing muted briefly, then unmuting.
    async autoPrime() {
        if (this.unlocked) return true;
        // Choose any available short source
        const candidates = []
            // Prefer continuous section files
            .concat([
                this.sourcesPerSection[1],
                this.sourcesPerSection[2],
                this.sourcesPerSection[3],
                this.sourcesPerSection[4],
            ].filter(Boolean))
            // Then per-line fallbacks
            .concat(this.sourcesPerLine[1] || [])
            .concat(this.sourcesPerLine[2] || [])
            .concat(this.sourcesPerLine[3] || [])
            .concat(this.sourcesPerLine[4] || []);
        const anySrc = candidates[0];
        if (!anySrc) return false;
        try {
            try { this.audio.pause(); } catch(e) {}
            this.audio.muted = true;
            this.audio.src = anySrc;
            this.audio.currentTime = 0;
            await this.audio.play();
            // Short muted playback, then pause and unmute.
            setTimeout(() => {
                try { this.audio.pause(); } catch(e) {}
                this.audio.muted = false;
                this.unlocked = true;
                console.log('[AudioController] Autoplay primed (muted pre-play)');
            }, 120);
            return true;
        } catch (e) {
            // Will fall back to showing unlock hint when needed
            return false;
        }
    }

    showUnlockHint() {
        if (this.unlocked || this.hintEl) return;
        // Delay hint; many users will interact quickly (scroll, key, click)
        const timeoutId = setTimeout(() => {
            if (this.unlocked || this.hintEl) return;
            const el = document.createElement('div');
            el.textContent = '🔊 操作で音声ON';
            el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#111a;backdrop-filter:blur(6px);color:#fff;padding:10px 14px;border-radius:999px;font-size:14px;z-index:10000;box-shadow:0 6px 20px rgba(0,0,0,.25);';
            el.addEventListener('click', async (e) => {
                e.stopPropagation();
                await this.unlock();
                this.hideUnlockHint();
            });
            document.body.appendChild(el);
            this.hintEl = el;
        }, 900);
        // If we unlock before the delay, clear the pending hint
        const cancelIfUnlocked = () => {
            if (this.unlocked) clearTimeout(timeoutId);
        };
        ['click','touchstart','touchend','pointerdown','keydown','wheel','scroll','mousemove'].forEach(evt => {
            window.addEventListener(evt, cancelIfUnlocked, { once: true, passive: true });
            document.addEventListener(evt, cancelIfUnlocked, { once: true, passive: true });
        });
    }

    hideUnlockHint() {
        if (this.hintEl && this.hintEl.parentNode) {
            this.hintEl.parentNode.removeChild(this.hintEl);
            this.hintEl = null;
        }
    }
}
// Additional Interactive Features
class InteractiveFeatures {
    constructor() {
        this.init();
    }

    init() {
        this.setupHoverEffects();
        this.setupClickEffects();
        this.setupParallaxEffects();
    }

    setupHoverEffects() {
        // Add hover effects to interactive elements
        document.querySelectorAll('.effect-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'translateX(10px) scale(1.02)';
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.transform = 'translateX(0) scale(1)';
            });
        });

        // Button hover effects
        document.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                btn.style.transform = 'translateY(-3px)';
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translateY(0)';
            });
        });
    }

    setupClickEffects() {
        // Add click ripple effects
        document.querySelectorAll('button, .effect-item').forEach(element => {
            element.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                const rect = element.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;
                
                element.style.position = 'relative';
                element.style.overflow = 'hidden';
                element.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });
    }

    setupParallaxEffects() {
        // Add subtle parallax effects to background elements
        document.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX / window.innerWidth;
            const mouseY = e.clientY / window.innerHeight;
            
            document.querySelectorAll('.gradient-overlay, .sparkle-effects').forEach(element => {
                const moveX = (mouseX - 0.5) * 20;
                const moveY = (mouseY - 0.5) * 20;
                element.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
        });
    }
}

// Performance Monitor
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 0;
        
        if (window.location.hash === '#debug') {
            this.showDebugInfo();
        }
    }

    showDebugInfo() {
        const debugPanel = document.createElement('div');
        debugPanel.style.cssText = `
            position: fixed;
            top: 10px;
            left: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 12px;
            z-index: 10000;
        `;
        
        document.body.appendChild(debugPanel);
        
        const updateDebug = () => {
            const now = performance.now();
            this.frameCount++;
            
            if (now - this.lastTime >= 1000) {
                this.fps = Math.round((this.frameCount * 1000) / (now - this.lastTime));
                this.frameCount = 0;
                this.lastTime = now;
            }
            
            debugPanel.innerHTML = `
                FPS: ${this.fps}<br>
                Memory: ${(performance.memory?.usedJSHeapSize / 1024 / 1024).toFixed(2) || 'N/A'} MB<br>
                Section: ${window.tutorialController?.currentSection + 1 || 0}/6
            `;
            
            requestAnimationFrame(updateDebug);
        };
        
        updateDebug();
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add CSS animations keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Initialize controllers
    window.tutorialController = new TutorialController();
    // Initialize audio controller after tutorial controller (respect fast mode)
    window.audioController = new AudioController({ fastMode: window.tutorialController.fastMode });
    window.audioController.installUnlockHandlers();
    window.interactiveFeatures = new InteractiveFeatures();
    window.performanceMonitor = new PerformanceMonitor();
    
    // Defer autoplay until user chooses from start overlay
    const overlay = document.getElementById('start-overlay');
    const startBtn = document.getElementById('start-btn');
    const startMuteBtn = document.getElementById('start-mute-btn');
    // Prevent background scroll while overlay is visible
    if (overlay && overlay.getAttribute('aria-hidden') !== 'true') {
        document.body.classList.add('overlay-open');
    }
    
    const beginPlayback = async (withSound) => {
        try {
            if (withSound) {
                await window.audioController.unlock();
                window.audioController.audio.muted = false;
                window.audioController.audio.volume = window.tutorialController.fastMode ? 0 : 1;
            } else {
                // Start muted; autoplay policies allow muted playback
                window.audioController.audio.muted = true;
                window.audioController.audio.volume = 0;
            }
        } catch (_) {}
        if (overlay) {
            overlay.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('overlay-open');
        }
        // Ensure we start from the beginning
        window.tutorialController.restart();
        window.tutorialController.startAutoPlay();
    };
    if (startBtn) startBtn.addEventListener('click', () => beginPlayback(true));
    if (startMuteBtn) startMuteBtn.addEventListener('click', () => beginPlayback(false));
    
    // Add loading screen fade out
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease-in-out';
        document.body.style.opacity = '1';
    }, 100);
    
    console.log('🎬 MV-Lab Tutorial Animation loaded. Autoplay started.');
    console.log('Tips: Arrow keys navigate sections. Add #debug to URL for performance info.');
});

// Export for potential external use
window.MV_Tutorial = {
    controller: () => window.tutorialController,
    features: () => window.interactiveFeatures,
    monitor: () => window.performanceMonitor
};
