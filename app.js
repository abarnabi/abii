/* ==========================================================================
   CARE CONNECT - INTERACTIVE SCRIPT (SPA & DASHBOARD LOGIC)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- State Variables ---
    let currentTheme = localStorage.getItem('theme') || 'light';
    let sirenInterval = null;
    let alarmOsc1 = null;
    let alarmOsc2 = null;
    let audioCtx = null;
    let countdownInterval = null;
    let countdownVal = 5;

    // --- DOM Elements ---
    const htmlEl = document.documentElement;
    const themeToggleBtn = document.getElementById('themeToggle');
    const mainHeader = document.getElementById('mainHeader');
    const navbar = document.getElementById('navbar');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navLinks = document.querySelectorAll('.nav-link');
    const logoLink = document.getElementById('logoLink');
    const pageViews = document.querySelectorAll('.page-view');
    
    // Testimonials
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const testimonialDots = document.querySelectorAll('.slider-dots .dot');
    let activeTestimonialIndex = 0;
    let testimonialTimer = null;

    // FAQs
    const faqQuestions = document.querySelectorAll('.faq-question');

    // Stats Counters
    const statsNumbers = document.querySelectorAll('.stat-number, .counter-number');

    // Service Booking Modal
    const serviceModal = document.getElementById('serviceModal');
    const modalCloseBtn = document.getElementById('modalClose');
    const modalServiceTitle = document.getElementById('modalServiceTitle');
    const serviceRequestForm = document.getElementById('serviceRequestForm');
    const serviceActionBtns = document.querySelectorAll('.service-action-btn');

    // Emergency Page Form & Geolocation
    const emergencyRequestForm = document.getElementById('emergencyRequestForm');
    const detectLocationBtn = document.getElementById('detectLocationBtn');
    const liveLocationInput = document.getElementById('liveLocation');
    const consoleLog = document.getElementById('consoleLog');
    const sosHugeBtn = document.getElementById('sosHugeBtn');

    // SOS Siren Fullscreen Overlay
    const sosOverlay = document.getElementById('sosOverlay');
    const cancelSosAlertBtn = document.getElementById('cancelSosAlert');
    const countdownNumber = document.getElementById('countdownNumber');
    const countdownProgress = document.getElementById('countdownProgress');
    const briefPatient = document.getElementById('briefPatient');
    const briefCategory = document.getElementById('briefCategory');
    const briefCoords = document.getElementById('briefCoords');

    // Toast Notification Container
    const toastContainer = document.getElementById('toastContainer');


    // ==========================================================================
    // 1. SPA ROUTING SYSTEM
    // ==========================================================================
    
    const routes = {
        '#home': 'homeView',
        '#about': 'aboutView',
        '#services': 'servicesView',
        '#emergency': 'emergencyView'
    };

    function handleRoute() {
        const hash = window.location.hash || '#home';
        const targetViewId = routes[hash] || 'homeView';
        
        // Hide all views & remove active class
        pageViews.forEach(view => {
            view.classList.remove('active');
        });

        // Show target view
        const targetView = document.getElementById(targetViewId);
        if (targetView) {
            targetView.classList.add('active');
        }

        // Update active nav links
        navLinks.forEach(link => {
            const linkView = link.getAttribute('data-view');
            const targetViewName = targetViewId.replace('View', '');
            if (linkView === targetViewName) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Close mobile menu if active
        mobileMenuToggle.classList.remove('active');
        navbar.classList.remove('active');

        // Scroll to top of viewport
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Trigger animations based on view
        if (targetViewId === 'homeView' || targetViewId === 'aboutView') {
            setTimeout(triggerCounters, 200);
        }

        // Add special log to console when hitting emergency view
        if (targetViewId === 'emergencyView') {
            writeConsoleLog("EMERGENCY SENSOR FEED SECURED.", "text-yellow");
            writeConsoleLog("AWAITING PATIENT DIAGNOSTIC ONBOARDING...", "console-line");
        }
    }

    window.addEventListener('hashchange', handleRoute);
    
    // Logo routing helper
    logoLink.addEventListener('click', (e) => {
        if (window.location.hash === '#home') {
            e.preventDefault();
            handleRoute();
        }
    });


    // ==========================================================================
    // 2. MOBILE HEADER & NAVIGATION MENU
    // ==========================================================================

    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navbar.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && !mobileMenuToggle.contains(e.target) && navbar.classList.contains('active')) {
            mobileMenuToggle.classList.remove('active');
            navbar.classList.remove('active');
        }
    });

    // Header scroll background morphing
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.style.padding = '8px 0';
            mainHeader.style.boxShadow = '0 10px 30px rgba(0,0,0,0.05)';
        } else {
            mainHeader.style.padding = '16px 0';
            mainHeader.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.02)';
        }
    });


    // ==========================================================================
    // 3. THEME MANAGER (LIGHT / DARK THEME)
    // ==========================================================================

    function setTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        currentTheme = theme;
    }

    // Init theme
    if (currentTheme === 'dark') {
        setTheme('dark');
    } else {
        setTheme('light');
    }

    themeToggleBtn.addEventListener('click', () => {
        if (currentTheme === 'light') {
            setTheme('dark');
            showToast("Dark Mode Activated", "Reduced strain UI loaded successfully.", "info");
        } else {
            setTheme('light');
            showToast("Light Mode Activated", "High-visibility UI loaded successfully.", "info");
        }
    });


    // ==========================================================================
    // 4. ANIMATED STATISTICS COUNTERS
    // ==========================================================================

    function triggerCounters() {
        statsNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const currentVal = parseInt(stat.innerText.replace(/,/g, ''), 10) || 0;
            
            // If already counted up, do not recount
            if (currentVal >= target) return;

            let start = 0;
            const duration = 1500; // ms
            const frameRate = 1000 / 60; // 60 FPS
            const totalFrames = Math.round(duration / frameRate);
            let frame = 0;

            const animate = () => {
                frame++;
                const progress = frame / totalFrames;
                
                // Ease out quad formula
                const easeValue = progress * (2 - progress);
                const currentNumber = Math.round(easeValue * target);
                
                // Format with commas if large
                stat.innerText = currentNumber.toLocaleString();

                if (frame < totalFrames) {
                    requestAnimationFrame(animate);
                } else {
                    stat.innerText = target.toLocaleString();
                }
            };

            animate();
        });
    }

    // Also trigger on intersection observer for scroll-triggered elements
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                triggerCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    const statsGrid = document.querySelector('.stats-grid');
    const countersBanner = document.querySelector('.counters-banner');
    if (statsGrid) statsObserver.observe(statsGrid);
    if (countersBanner) statsObserver.observe(countersBanner);


    // ==========================================================================
    // 5. TESTIMONIAL CAROUSEL
    // ==========================================================================

    function showTestimonial(index) {
        testimonialCards.forEach(card => card.classList.remove('active'));
        testimonialDots.forEach(dot => dot.classList.remove('active'));
        
        testimonialCards[index].classList.add('active');
        testimonialDots[index].classList.add('active');
        activeTestimonialIndex = index;
    }

    function nextTestimonial() {
        let index = activeTestimonialIndex + 1;
        if (index >= testimonialCards.length) index = 0;
        showTestimonial(index);
    }

    function startTestimonialAutoPlay() {
        stopTestimonialAutoPlay();
        testimonialTimer = setInterval(nextTestimonial, 6000);
    }

    function stopTestimonialAutoPlay() {
        if (testimonialTimer) clearInterval(testimonialTimer);
    }

    testimonialDots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            showTestimonial(idx);
            startTestimonialAutoPlay(); // Reset timer on interaction
        });
    });

    // Start auto-play
    startTestimonialAutoPlay();


    // ==========================================================================
    // 6. FAQ ACCORDION
    // ==========================================================================

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentNode;
            const isActive = item.classList.contains('active');

            // Close all FAQs in accordion
            document.querySelectorAll('.faq-item').forEach(faq => {
                faq.classList.remove('active');
            });

            // If not active before, toggle active on this
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });


    // ==========================================================================
    // 7. SERVICE REQUEST MODAL SYSTEM
    // ==========================================================================

    function openModal(serviceName) {
        modalServiceTitle.innerText = `Request: ${serviceName}`;
        serviceModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
    }

    function closeModal() {
        serviceModal.classList.remove('active');
        document.body.style.overflow = ''; // Unlock scrolling
        serviceRequestForm.reset();
    }

    serviceActionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceName = btn.getAttribute('data-service');
            openModal(serviceName);
        });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    
    // Close modal when clicking on overlay background
    serviceModal.addEventListener('click', (e) => {
        if (e.target === serviceModal) closeModal();
    });

    // Handle Form Submit for Services
    serviceRequestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const service = modalServiceTitle.innerText.replace('Request: ', '');
        const clientName = document.getElementById('reqName').value;
        
        closeModal();
        showToast(
            "Service Confirmed", 
            `Your request for ${service} was logged successfully. Medics are reviewing.`, 
            "success"
        );
    });


    // ==========================================================================
    // 8. EMERGENCY GEOLOCATION SIMULATOR & CONSOLE LOGGER
    // ==========================================================================

    function writeConsoleLog(text, className = "console-line") {
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        const logLine = document.createElement('div');
        logLine.className = className;
        logLine.innerHTML = `<span class="time">[${timeStr}]</span> ${text}`;
        consoleLog.appendChild(logLine);
        consoleLog.scrollTop = consoleLog.scrollHeight; // Auto scroll to bottom
    }

    // Geolocation API fetch
    detectLocationBtn.addEventListener('click', () => {
        writeConsoleLog("PINGING GPS SAT SENSOR MATRIX...", "console-line");
        liveLocationInput.value = "Acquiring coordinates...";
        detectLocationBtn.disabled = true;

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                // Success
                (position) => {
                    const lat = position.coords.latitude.toFixed(6);
                    const lng = position.coords.longitude.toFixed(6);
                    const accuracy = position.coords.accuracy.toFixed(1);
                    
                    liveLocationInput.value = `${lat}° N, ${lng}° W`;
                    writeConsoleLog(`SECURE GPS RESOLVED. COORDS: ${lat}, ${lng}`, "text-green");
                    writeConsoleLog(`GPS RESOLUTION ACCURACY: ${accuracy} meters`, "text-green");
                    detectLocationBtn.disabled = false;
                    showToast("GPS Coordinate Verified", "Incident coordinates attached to dashboard.", "success");
                },
                // Error
                (error) => {
                    writeConsoleLog("GPS PERMISSION CONTEXT DENIED BY BROWSER.", "text-red");
                    writeConsoleLog("INITIATING AGENTIC IP GEOLOCATION FALLBACK...", "text-yellow");
                    
                    // Simulate IP triangulation delay
                    setTimeout(() => {
                        // Mock San Francisco coordinates for tech startup feel
                        const mockLat = (37.7749 + (Math.random() - 0.5) * 0.05).toFixed(6);
                        const mockLng = (-122.4194 + (Math.random() - 0.5) * 0.05).toFixed(6);
                        
                        liveLocationInput.value = `${mockLat}° N, ${mockLng}° W (Approximate)`;
                        writeConsoleLog(`FALLBACK COORDINATES ACQUIRED: ${mockLat}, ${mockLng}`, "text-yellow");
                        writeConsoleLog("INCIDENT SECTOR ZONE: CA-REGION-9", "console-line");
                        detectLocationBtn.disabled = false;
                        showToast("Location Triangulated", "Approximate coordinates generated successfully.", "info");
                    }, 1200);
                },
                { timeout: 10000, enableHighAccuracy: true }
            );
        } else {
            writeConsoleLog("GEOLOCATION DEVICE NOT SUPPORTED.", "text-red");
            liveLocationInput.value = "37.7749° N, 122.4194° W (Default)";
            detectLocationBtn.disabled = false;
        }
    });


    // ==========================================================================
    // 9. SOS EMERGENCIES - SIRENS AND COUNTDOWN (WEB AUDIO API)
    // ==========================================================================

    // Initialize Web Audio context for synthesized siren alarm sound
    function initSirenAudio() {
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.error("Web Audio API not supported in this browser context.", e);
        }
    }

    function startSirenSound() {
        if (!audioCtx) initSirenAudio();
        if (!audioCtx) return;

        // Resume audio context if suspended (browser security rules)
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        // Two-tone siren system
        alarmOsc1 = audioCtx.createOscillator();
        alarmOsc2 = audioCtx.createOscillator();
        
        const gainNode1 = audioCtx.createGain();
        const gainNode2 = audioCtx.createGain();
        
        alarmOsc1.type = 'sawtooth';
        alarmOsc2.type = 'sine';

        alarmOsc1.connect(gainNode1);
        alarmOsc2.connect(gainNode2);
        
        gainNode1.connect(audioCtx.destination);
        gainNode2.connect(audioCtx.destination);

        // Soft volume levels so user isn't blasted
        gainNode1.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode2.gain.setValueAtTime(0.06, audioCtx.currentTime);

        alarmOsc1.start();
        alarmOsc2.start();

        let toggle = true;
        sirenInterval = setInterval(() => {
            if (audioCtx && audioCtx.state === 'running') {
                if (toggle) {
                    // High-tone
                    alarmOsc1.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
                    alarmOsc2.frequency.setValueAtTime(960, audioCtx.currentTime);
                } else {
                    // Low-tone
                    alarmOsc1.frequency.setValueAtTime(660, audioCtx.currentTime); // E5 note
                    alarmOsc2.frequency.setValueAtTime(700, audioCtx.currentTime);
                }
                toggle = !toggle;
            }
        }, 400); // Toggle every 400ms
    }

    function stopSirenSound() {
        if (sirenInterval) {
            clearInterval(sirenInterval);
            sirenInterval = null;
        }
        
        try {
            if (alarmOsc1) {
                alarmOsc1.stop();
                alarmOsc1.disconnect();
                alarmOsc1 = null;
            }
            if (alarmOsc2) {
                alarmOsc2.stop();
                alarmOsc2.disconnect();
                alarmOsc2 = null;
            }
        } catch (e) {
            // Oscillator might not have started or already stopped
        }
    }

    // Trigger full screen SOS warning portal
    function triggerSOSPortal(patientName, category, coords) {
        // Set brief details
        briefPatient.innerText = patientName || "Unknown Patient (SOS Trigger)";
        briefCategory.innerText = category || "Urgent Rescue Request";
        briefCoords.innerText = coords || "Unknown Location";

        // Display Fullscreen Overlay
        sosOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Start siren alarm sound
        startSirenSound();

        // Start countdown timer
        countdownVal = 5;
        countdownNumber.innerText = countdownVal;
        
        // Circular dash progress math (Circumference: 339.292)
        const circumference = 339.292;
        countdownProgress.style.strokeDashoffset = 0;

        countdownInterval = setInterval(() => {
            countdownVal--;
            countdownNumber.innerText = countdownVal;
            
            // Adjust circular ring progress
            const offset = circumference - (countdownVal / 5) * circumference;
            countdownProgress.style.strokeDashoffset = offset;

            if (countdownVal <= 0) {
                clearInterval(countdownInterval);
                executeSOSSuccess();
            }
        }, 1000);
    }

    function executeSOSSuccess() {
        stopSirenSound();
        sosOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        writeConsoleLog(`ALERT SIGNAL BROADCAST COMPLETION AT 100%`, "text-green");
        writeConsoleLog(`AMBULANCE DISPATCHED FOR PATIENT: ${briefPatient.innerText}`, "text-green");
        
        showToast(
            "SOS Emergency Active", 
            "Distress beacons broadcasted. Medics en route. Keep your phone line clear.", 
            "error"
        );
    }

    function abortSOSAlert() {
        clearInterval(countdownInterval);
        stopSirenSound();
        sosOverlay.classList.remove('active');
        document.body.style.overflow = '';

        writeConsoleLog("SOS TELEMETRY BEACON DEACTIVATED BY OPERATOR.", "text-red");
        writeConsoleLog("SYSTEM GATEWAY RESET. STANDBY MODE.", "console-line");

        showToast("SOS Alert Cancelled", "Emergency responders hold request processed.", "info");
    }

    // Quick Trigger via Large SOS button (does auto-validation/fill-in if form empty)
    sosHugeBtn.addEventListener('click', () => {
        let name = document.getElementById('patientName').value.trim();
        let phone = document.getElementById('patientPhone').value.trim();
        let typeVal = document.getElementById('emergencyType').value;
        let location = liveLocationInput.value.trim();

        // Get label text of selected category
        let categoryText = "General Trauma / Crisis";
        const categorySelect = document.getElementById('emergencyType');
        if (typeVal) {
            categoryText = categorySelect.options[categorySelect.selectedIndex].text;
        }

        // If form fields are empty, fill in defaults so SOS dispatch triggers anyway!
        if (!name) {
            name = "Unknown Patient (SOS Fast-Tap)";
            document.getElementById('patientName').value = name;
        }
        if (!phone) {
            phone = "Anonymous Callout";
            document.getElementById('patientPhone').value = "Emergency SOS Line";
        }
        if (!typeVal) {
            document.getElementById('emergencyType').value = "other";
            categoryText = "Other Life-Threatening Crisis";
        }
        if (!location || location === "Waiting for GPS verification...") {
            location = "37.7749° N, 122.4194° W (Triangulating...)";
            liveLocationInput.value = location;
        }

        document.getElementById('consentCheckbox').checked = true;
        
        writeConsoleLog("SOS BUTTON QUICK DISPATCH CAPTURED.", "text-red");
        triggerSOSPortal(name, categoryText, location);
    });

    // Form Submission trigger
    emergencyRequestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('patientName').value;
        const categorySelect = document.getElementById('emergencyType');
        const categoryText = categorySelect.options[categorySelect.selectedIndex].text;
        const location = liveLocationInput.value;

        writeConsoleLog("DISPATCH REQUEST SUBMITTED VIA FORM FEED.", "text-red");
        triggerSOSPortal(name, categoryText, location);
    });

    // Cancel SOS Alert dispatcher
    cancelSosAlertBtn.addEventListener('click', abortSOSAlert);


    // ==========================================================================
    // 10. TOAST NOTIFICATION MODULE
    // ==========================================================================

    function showToast(title, message, type = "success") {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let iconClass = "fa-circle-check";
        if (type === "error") iconClass = "fa-circle-exclamation";
        if (type === "info") iconClass = "fa-circle-info";

        toast.innerHTML = `
            <div class="toast-icon"><i class="fa-solid ${iconClass}"></i></div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="Dismiss notification">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;

        toastContainer.appendChild(toast);

        // Click handler to close toast manually
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px) scale(0.9)';
            setTimeout(() => toast.remove(), 300);
        });

        // Auto remove toast
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(10px) scale(0.9)';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }


    // ==========================================================================
    // INITIALIZATION & INITIAL ROUTE RESOLVING
    // ==========================================================================
    
    // Process initial route hash
    handleRoute();

    // Show initial welcome notification
    setTimeout(() => {
        showToast(
            "Care Connect Activated", 
            "Secure medical server link verified. 24/7 rescue dashboard operational.", 
            "info"
        );
    }, 1500);

});
