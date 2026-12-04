/* ==========================================================================
   MATHEUS ALVES // EDITORIAL ENGINE JAVASCRIPT
   Preloader, Magnetic Physics, CRT Channel Switcher, Web Audio Synthesizer
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // -------------------------------------------------------------
    // 1. ORIGINAL 1:1 ARCHITECTURE INTROLOADING TIMELINE
    // -------------------------------------------------------------
    const preloader = document.getElementById('sitePreloader');
    const words = [
        document.getElementById('word0'), // WELCOME
        document.getElementById('word1'), // TO
        document.getElementById('word2'), // THE PORTFOLIO
        document.getElementById('word3'), // OF
        document.getElementById('word4'), // MATHEUS
        document.getElementById('word5')  // ALVES
    ];
    const sentence = document.getElementById('introSentence');
    const subBox = document.getElementById('introSubBox');

    const showWord = (idx) => {
        words.forEach((w, i) => {
            if (w) {
                if (i === idx) {
                    w.classList.add('active');
                } else {
                    w.classList.remove('active');
                }
            }
        });
    };

    const hideAllWords = () => {
        words.forEach(w => w && w.classList.remove('active'));
    };

    const dismissPreloader = () => {
        if (!preloader || preloader.dataset.dismissed === 'true') return;
        preloader.dataset.dismissed = 'true';

        const wordsBox = document.getElementById('introloadingWordsBox');
        const lines = document.querySelectorAll('.initloading-line');

        // 1. Fade out words box
        if (wordsBox) {
            wordsBox.style.opacity = '0';
        }

        // 2. Staggered scaleY(0) curtain lines exit (matching Daniel Spatzek GSAP hide timeline)
        setTimeout(() => {
            lines.forEach((line, idx) => {
                setTimeout(() => {
                    line.style.transform = 'scaleY(0)';
                }, idx * 14);
            });
        }, 200);

        // 3. Remove container display
        setTimeout(() => {
            if (preloader) {
                preloader.style.display = 'none';
            }
        }, 200 + (lines.length * 14) + 450);
    };

    // Reduced motion, a repeat visit in the same tab session or no preloader at all:
    // skip the 4.7s intro so the content is reachable right away.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let introSeen = false;
    try { introSeen = sessionStorage.getItem('mac:intro') === '1'; sessionStorage.setItem('mac:intro', '1'); } catch (e) {}

    if (preloader && (prefersReducedMotion || introSeen)) {
        preloader.dataset.dismissed = 'true';
        preloader.style.display = 'none';
    } else if (preloader) {
        // Click or Escape skips the intro
        preloader.addEventListener('click', dismissPreloader);
        window.addEventListener('keydown', (e) => { if (e.key === 'Escape') dismissPreloader(); });
    }

    // Sequential timing calibrated for exact pacing & impact (Total ~4.5s)
    setTimeout(() => showWord(0), 120);
    setTimeout(() => showWord(1), 650);
    setTimeout(() => showWord(2), 1150);
    setTimeout(() => showWord(3), 1750);
    setTimeout(() => showWord(4), 2250);
    setTimeout(() => showWord(5), 2750);
    setTimeout(() => {
        hideAllWords();
        if (sentence) sentence.classList.add('active');
        if (subBox) subBox.classList.add('active');
    }, 3350);
    setTimeout(dismissPreloader, 4700);
    // Fallback safety dismissal
    setTimeout(dismissPreloader, 6500);


    // -------------------------------------------------------------
    // 2. LIVE UTC-3 MILLISECOND CLOCK & MOBILE DRAWER
    // -------------------------------------------------------------
    const clockEl = document.getElementById('liveClock');
    const drawerClockEl = document.getElementById('drawerClock');
    const updateClock = () => {
        const now = new Date();
        const options = {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        };
        const timeStr = now.toLocaleTimeString('pt-BR', options);
        const ms = String(now.getMilliseconds()).padStart(3, '0').slice(0, 2);
        const formatted = `${timeStr}.${ms} UTC-3`;
        if (clockEl) clockEl.textContent = formatted;
        if (drawerClockEl) drawerClockEl.textContent = formatted;
    };
    setInterval(updateClock, 50);
    updateClock();

    // Mobile Menu Drawer Handler
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const mobileNavDrawer = document.getElementById('mobileNavDrawer');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    // Closed drawer is only transparent: inert keeps its links out of the tab order
    if (mobileNavDrawer) mobileNavDrawer.inert = true;

    if (mobileMenuBtn && mobileNavDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNavDrawer.classList.add('open');
            mobileNavDrawer.inert = false;
            mobileMenuBtn.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
            if (drawerCloseBtn) drawerCloseBtn.focus();
        });
    }

    const closeDrawer = () => {
        if (mobileNavDrawer && mobileNavDrawer.classList.contains('open')) {
            mobileNavDrawer.classList.remove('open');
            mobileNavDrawer.inert = true;
            document.body.style.overflow = '';
            if (mobileMenuBtn) {
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
                mobileMenuBtn.focus();
            }
        }
    };

    if (drawerCloseBtn) {
        drawerCloseBtn.addEventListener('click', closeDrawer);
    }
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

    drawerLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });


    // -------------------------------------------------------------
    // 3. SYNTHESIZER SOUND FX ENGINE (Web Audio API)
    // -------------------------------------------------------------
    class SoundEngine {
        constructor() {
            this.ctx = null;
            this.isMuted = true;
            this.btn = document.getElementById('audioToggle');
            this.stateText = document.getElementById('audioStateText');
            this.init();
        }

        init() {
            if (this.btn) {
                this.btn.addEventListener('click', () => this.toggle());
            }
        }

        initContext() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    this.ctx = new AudioCtx();
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        }

        toggle() {
            this.initContext();
            this.isMuted = !this.isMuted;
            document.body.dataset.audio = this.isMuted ? 'off' : 'on';
            if (this.stateText) {
                this.stateText.textContent = this.isMuted ? 'OFF' : 'ON';
            }
            if (!this.isMuted) {
                this.playClick(600, 0.05);
            }
        }

        playClick(freq = 440, duration = 0.04) {
            if (this.isMuted || !this.ctx) return;
            try {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + duration);

                gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {}
        }

        playCrtSwitch() {
            if (this.isMuted || !this.ctx) return;
            try {
                // Low thump + high static pulse
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(80, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);

                gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.08);
            } catch (e) {}
        }

        // Stamp click: quick rising chirp (was called but never defined -> TypeError)
        playGlitchChirp() {
            [520, 780, 1040].forEach((f, i) => setTimeout(() => this.playClick(f, 0.035), i * 45));
        }
    }

    const sound = new SoundEngine();


    // -------------------------------------------------------------
    // 4. CUSTOM MAGNETIC CURSOR WITH LERP PHYSICS
    // -------------------------------------------------------------
    const cursor = document.getElementById('customCursor');
    const dot = cursor ? cursor.querySelector('.cursor-dot') : null;
    const circle = cursor ? cursor.querySelector('.cursor-circle') : null;
    const label = document.getElementById('cursorLabel');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let circleX = mouseX;
    let circleY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (dot) {
            dot.style.left = `${mouseX}px`;
            dot.style.top = `${mouseY}px`;
        }
        if (label) {
            label.style.left = `${mouseX}px`;
            label.style.top = `${mouseY}px`;
        }
    });

    const renderCursor = () => {
        // LERP interpolation
        circleX += (mouseX - circleX) * 0.18;
        circleY += (mouseY - circleY) * 0.18;
        if (circle) {
            circle.style.left = `${circleX}px`;
            circle.style.top = `${circleY}px`;
        }
        requestAnimationFrame(renderCursor);
    };
    renderCursor();

    const hoverables = document.querySelectorAll('a, button, .work-item, .lateral-item, .cmd-card, .spec-card, .cd-jewel-case, .kinetic-stamp, .slanted-badge');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hovering');
            sound.playClick(320, 0.03);
            if (label) {
                const i18n = window.PortfolioI18n;
                if (el.classList.contains('work-item') || el.classList.contains('lateral-item')) label.textContent = i18n ? i18n.t('cursor.switchCh') : 'SWITCH CH';
                else if (el.classList.contains('lateral-scroll-hint') || el.id === 'scrollDiveBtn') label.textContent = i18n ? i18n.t('cursor.dive') : 'DIVE';
                else if (el.classList.contains('cd-jewel-case')) label.textContent = i18n ? i18n.t('cursor.play') : 'PLAY';
                else if (el.classList.contains('contact-card--copy')) label.textContent = i18n ? i18n.t('cursor.copy') : 'COPY';
                else if (el.classList.contains('kinetic-stamp') || el.closest('.kinetic-stamp')) label.textContent = 'MAC // 2026';
                else if (el.dataset.cursor) label.textContent = el.dataset.cursor;
                else label.textContent = i18n ? i18n.t('cursor.view') : 'VIEW';
            }
        });
        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hovering');
        });
    });

    window.addEventListener('portfolio:languageChanged', () => {
        sound.playClick(680, 0.04);
    });

    const kineticStampEl = document.getElementById('kineticStamp');
    if (kineticStampEl) {
        const spinStamp = () => {
            sound.playGlitchChirp();
            kineticStampEl.style.animationDuration = '3s';
            setTimeout(() => {
                kineticStampEl.style.animationDuration = '20s';
            }, 3000);
        };
        kineticStampEl.addEventListener('click', spinStamp);
        kineticStampEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spinStamp(); }
        });
    }


    // -------------------------------------------------------------
    // 5. CRT TV CHANNEL SWITCHING ENGINE (SELECTED WORKS)
    // -------------------------------------------------------------
    const lateralItems = document.querySelectorAll('.lateral-item');
    const portalSlides = document.querySelectorAll('.tv-channel-slide');
    const tvScreenPortal = document.getElementById('tvScreenPortal');
    let userHasManuallyTuned = false;

    if (lateralItems.length > 0) {
        const tuneChannel = (item) => {
            userHasManuallyTuned = true;
            lateralItems.forEach(w => { w.classList.remove('active'); w.removeAttribute('aria-current'); });
            item.classList.add('active');
            item.setAttribute('aria-current', 'true');

            const chId = item.dataset.channel;

            if (tvScreenPortal) {
                tvScreenPortal.classList.add('glitching');
                sound.playCrtSwitch();

                setTimeout(() => {
                    tvScreenPortal.classList.remove('glitching');
                }, 140);
            }

            portalSlides.forEach(slide => {
                if (slide.dataset.channel === chId) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });
        };

        // click covers touch too; the old touchstart fired twice per tap and
        // tuned channels while the user was only swiping the list on mobile
        lateralItems.forEach(item => {
            item.addEventListener('click', () => tuneChannel(item));
            item.addEventListener('keydown', (e) => {
                if (e.target === item && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    tuneChannel(item);
                }
            });
        });

        // Keys 1-6 work as the TV remote while the works section is on screen
        const worksSection = document.getElementById('works');
        window.addEventListener('keydown', (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey || !worksSection) return;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
            const item = document.querySelector(`.lateral-item[data-channel="0${e.key}"]`);
            if (!item) return;
            const r = worksSection.getBoundingClientRect();
            if (r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5) tuneChannel(item);
        });
    }


    // -------------------------------------------------------------
    // 6. CD JEWEL CASES HORIZONTAL SCROLL & DRAG
    // -------------------------------------------------------------
    const cdTrack = document.getElementById('cdGalleryTrack');
    const cdWrapper = document.querySelector('.cd-gallery-wrapper');
    if (cdWrapper) {
        cdWrapper.addEventListener('wheel', (e) => {
            // Vertical wheel scrolls the gallery sideways only while it still has room;
            // at either end the page scrolls again instead of getting stuck.
            if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            const max = cdWrapper.scrollWidth - cdWrapper.clientWidth;
            const atEnd = e.deltaY > 0 ? cdWrapper.scrollLeft >= max - 1 : cdWrapper.scrollLeft <= 0;
            if (atEnd) return;
            e.preventDefault();
            e.stopPropagation(); // keep Lenis (window listener) from also scrolling the page
            cdWrapper.scrollLeft += e.deltaY;
        }, { passive: false });
    }


    // -------------------------------------------------------------
    // 7. COPY EMAIL TO CLIPBOARD WITH TOAST FEEDBACK
    // -------------------------------------------------------------
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyBtnText = document.getElementById('copyBtnText');
    const toast = document.getElementById('toast');

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const email = copyBtn.dataset.email || 'workingaccount.matheus@gmail.com';
            navigator.clipboard.writeText(email).then(() => {
                sound.playClick(880, 0.06);
                copyBtn.classList.add('copied');
                
                const i18n = window.PortfolioI18n;
                const copiedLabel = i18n ? i18n.t('outro.copiedBadge') : '[COPIADO!]';
                const normalLabel = i18n ? i18n.t('outro.copyBadge') : '[COPIAR]';

                if (copyBtnText) {
                    copyBtnText.textContent = copiedLabel;
                }

                if (toast) {
                    toast.classList.add('show');
                    setTimeout(() => {
                        toast.classList.remove('show');
                    }, 2800);
                }

                setTimeout(() => {
                    copyBtn.classList.remove('copied');
                    if (copyBtnText) {
                        copyBtnText.textContent = normalLabel;
                    }
                }, 2000);
            });
        });
    }


    // -------------------------------------------------------------
    // 8. ELEGANT NAVBAR HIDE ON SCROLL & REVEAL AT TOP
    // -------------------------------------------------------------
    const hud = document.getElementById('editorialHud') || document.querySelector('.editorial-hud');
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (hud) {
            if (y > 120) {
                hud.classList.add('hud--hidden');
            } else {
                hud.classList.remove('hud--hidden');
            }
        }
    }, { passive: true });


    // -------------------------------------------------------------
    // 8.5. SMOOTH SCROLL ENGINE (LENIS INTEGRATION WITH GSAP)
    // -------------------------------------------------------------
    let lenis = null;
    let worksZoomTl = null;
    const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.4,
            infinite: false
        });

        lenis.on('scroll', () => {
            if (window.ScrollTrigger) {
                ScrollTrigger.update();
            }
        });

        if (window.gsap) {
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        }

        // Smooth anchor scrolling with cinematic cubic curve
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        if (targetId === '#metrics' && worksZoomTl && worksZoomTl.scrollTrigger) {
                            lenis.scrollTo(worksZoomTl.scrollTrigger.end, {
                                offset: 0,
                                duration: 2.2,
                                easing: easeInOutCubic
                            });
                        } else {
                            lenis.scrollTo(targetEl, {
                                offset: 0,
                                duration: 1.6,
                                easing: easeInOutCubic
                            });
                        }
                    }
                }
            });
        });
    }

    // -------------------------------------------------------------
    // 8.6. AUTOMATIC SCROLL DIVE TRIGGER (WORKS TO METRICS)
    // -------------------------------------------------------------
    const scrollDiveBtn = document.getElementById('scrollDiveBtn') || document.querySelector('.lateral-scroll-hint');
    if (scrollDiveBtn) {
        scrollDiveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sound.playClick(520, 0.05);

            const metricsEl = document.getElementById('metrics');
            const targetPos = (worksZoomTl && worksZoomTl.scrollTrigger)
                ? worksZoomTl.scrollTrigger.end
                : (metricsEl || '#metrics');

            if (lenis) {
                lenis.scrollTo(targetPos, {
                    offset: 0,
                    duration: 2.4,
                    easing: easeInOutCubic
                });
            } else if (metricsEl) {
                metricsEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }


    // -------------------------------------------------------------
    // 9. GSAP SCROLLTRIGGER ENGINE: IMMEDIATE HERO PARALLAX & STREET TV ZOOM
    // -------------------------------------------------------------
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);

        // A. HERO PARALLAX TIMELINE (SMOOTH, ZERO JUMP/SOLAVANCO)
        const heroStage = document.getElementById('hero');
        const heroPainting = document.getElementById('heroBgPainting');
        const heroColLeft = document.getElementById('heroColLeft');
        const heroColRight = document.getElementById('heroColRight');
        const heroTitle = document.getElementById('heroTitle');
        const heroTopManifesto = document.getElementById('heroTopManifesto');
        const heroMetaRow = document.getElementById('heroMetaRow');
        const heroTicker = document.querySelector('.hero-ticker-wrap');

        if (heroStage && heroPainting) {
            const heroTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroStage,
                    start: 'top top',
                    end: () => '+=' + (window.innerHeight * 1.0),
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 0
                }
            });

            // 1. Classical Masterpiece background moves with gentle, majestic parallax
            heroTl.to(heroPainting, {
                y: '-16%',
                ease: 'none',
                duration: 1
            }, 0);

            // 2. Left column (commandments) moves downwards
            if (heroColLeft) {
                heroTl.to(heroColLeft, {
                    y: '45vh',
                    opacity: 0,
                    ease: 'power1.in',
                    duration: 0.8
                }, 0);
            }

            // 3. Right column (kinetic stream) moves upwards
            if (heroColRight) {
                heroTl.to(heroColRight, {
                    y: '-45vh',
                    opacity: 0,
                    ease: 'power1.in',
                    duration: 0.8
                }, 0);
            }

            // 4. Top manifesto summary floats upwards and fades out early
            if (heroTopManifesto) {
                heroTl.to(heroTopManifesto, {
                    y: '-25vh',
                    opacity: 0,
                    ease: 'none',
                    duration: 0.35
                }, 0);
            }

            // 5. Center monumental title expands and diverges
            if (heroTitle) {
                heroTl.to(heroTitle, {
                    scale: 1.12,
                    letterSpacing: '+=3px',
                    opacity: 0,
                    ease: 'power1.in',
                    duration: 0.75
                }, 0);
            }

            // 6. Meta cards row descends gently
            if (heroMetaRow) {
                heroTl.to(heroMetaRow, {
                    y: '18vh',
                    opacity: 0,
                    ease: 'none',
                    duration: 0.7
                }, 0);
            }

            // 7. Fade kinetic typography & ticker
            if (heroTicker) {
                heroTl.to(heroTicker, {
                    opacity: 0,
                    ease: 'power1.out',
                    duration: 0.4
                }, 0);
            }
        }


        // B. STREET & VINTAGE TV: MULTI-STAGE PINNED CENTER + LATERAL SHOWCASE + ZOOM TIMELINE
        const worksTrack = document.getElementById('works');
        const streetViewport = document.getElementById('streetViewport');
        const streetStage = document.getElementById('streetStage');
        const tvGlass = document.getElementById('tvGlassOverlay');
        const lateralShowcase = document.getElementById('lateralShowcase');
        const portalChNext = document.getElementById('portalChNext');

        if (worksTrack && streetStage && streetViewport) {
            // Initial positioning: TV sits rock-solid centered at y: 0 (no jarring jump)
            gsap.set(streetStage, { y: 0, scale: 1 });
            if (lateralShowcase) {
                gsap.set(lateralShowcase, { opacity: 0, x: -20 });
            }

            let nextChannelTriggered = false;

            const zoomTl = gsap.timeline({
                scrollTrigger: {
                    trigger: worksTrack,
                    pin: streetViewport,
                    start: 'top top',
                    end: () => '+=' + (window.innerHeight * 2.5),
                    scrub: 0.25,
                    anticipatePin: 0,
                    onUpdate: (self) => {
                        const prog = self.progress;

                        // When user scrolls past the pinned zone (prog >= 0.40), switch TV channel to NEXT
                        if (prog >= 0.40) {
                            if (!nextChannelTriggered) {
                                nextChannelTriggered = true;
                                sound.playCrtSwitch();
                                if (tvScreenPortal) {
                                    tvScreenPortal.classList.add('glitching');
                                    setTimeout(() => tvScreenPortal.classList.remove('glitching'), 140);
                                }
                            }
                            portalSlides.forEach(slide => {
                                if (slide.dataset.channel === 'NEXT') {
                                    slide.classList.add('active');
                                } else {
                                    slide.classList.remove('active');
                                }
                            });
                        } else {
                            if (nextChannelTriggered) {
                                nextChannelTriggered = false;
                                // Restore currently active lateral item channel
                                const activeItem = document.querySelector('.lateral-item.active') || lateralItems[0];
                                const activeCh = activeItem ? activeItem.dataset.channel : '01';
                                portalSlides.forEach(slide => {
                                    if (slide.dataset.channel === activeCh) {
                                        slide.classList.add('active');
                                    } else {
                                        slide.classList.remove('active');
                                    }
                                });
                            }
                        }
                    }
                }
            });

            // Phase 1 (0.00 -> 0.10): Lateral showcase smoothly glides in while TV remains steadily centered
            if (lateralShowcase) {
                zoomTl.to(lateralShowcase, {
                    opacity: 1,
                    x: 0,
                    ease: 'power1.out',
                    duration: 0.10
                }, 0);
            }

            // Phase 2 (0.14 -> 0.38): THE PINNED / FROZEN TV PHASE (50% shorter than before)
            // The TV is 100% frozen dead-center (y: 0, scale: 1).
            // Lateral showcase is fully interactive for reading and hovering channels.

            // Phase 3 (0.38 -> 0.44): Lateral showcase smoothly fades out as plunge begins
            if (lateralShowcase) {
                zoomTl.to(lateralShowcase, {
                    opacity: 0,
                    x: -40,
                    ease: 'power2.in',
                    duration: 0.06
                }, 0.38);
            }

            // Phase 4 (0.42 -> 1.00): Camera zooms deep into the centered TV tube!
            zoomTl.to(streetStage, {
                scale: 7.2,
                ease: 'power2.inOut',
                duration: 0.58
            }, 0.42);

            // Curved glass reflection fades away as we plunge inside the CRT phosphors
            if (tvGlass) {
                zoomTl.to(tvGlass, {
                    opacity: 0,
                    ease: 'none',
                    duration: 0.15
                }, 0.55);
            }

            // Gently fade out background artwork during deep zoom plunge
            const heroArtBackdrop = document.getElementById('heroArtBackdrop');
            if (heroArtBackdrop) {
                zoomTl.to(heroArtBackdrop, {
                    opacity: 0,
                    ease: 'power1.in',
                    duration: 0.30
                }, 0.50);
            }

            worksZoomTl = zoomTl;
        }

    }

    // Channels remain fixed on CH-01 during scroll, switching only on explicit click or zoom plunge


    // -------------------------------------------------------------
    // 9. INTERACTIVE HERO TITLE KEYBOARD TRIGGER ENGINE
    // -------------------------------------------------------------
    const noteMap = {
        'M': 261.63, // C4
        'A': 293.66, // D4
        'T': 329.63, // E4
        'H': 349.23, // F4
        'E': 392.00, // G4
        'U': 440.00, // A4
        'S': 493.88, // B4
        'L': 523.25, // C5
        'V': 587.33  // D5
    };

    window.addEventListener('keydown', (e) => {
        // Suppress when typing in form inputs or using system shortcuts
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;

        const rawKey = e.key;
        if (!rawKey || rawKey.length !== 1) return;
        const key = rawKey.toUpperCase();

        const matchingChars = Array.from(document.querySelectorAll(`.hero-monumental-title .char-block[data-char="${key}"]`));
        if (matchingChars.length === 0) return;

        const baseFreq = noteMap[key] || 440;

        // Animate each occurrence sequentially with a smooth staggered ripple
        matchingChars.forEach((el, index) => {
            setTimeout(() => {
                el.classList.remove('active-key');
                void el.offsetWidth; // Force DOM reflow to retrigger CSS transition
                el.classList.add('active-key');

                // Play synth tone with slight harmonic shift per match
                const freq = baseFreq * (1 + (index * 0.15));
                sound.playClick(freq, 0.05);

                // Return to normal resting state
                setTimeout(() => {
                    el.classList.remove('active-key');
                }, 450);
            }, index * 90);
        });
    });

});
