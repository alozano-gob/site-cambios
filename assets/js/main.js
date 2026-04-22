/* ====================================
   CASA LAYÚN HOTEL - MAIN JAVASCRIPT
   Todos los handlers se inicializan
   DESPUÉS de que sectionsLoaded dispare,
   porque las secciones se cargan dinámicamente.
   ==================================== */

(function () {
    'use strict';

    const CONFIG = {
        whatsappNumber:  '5212714178612',
        whatsappMessage: 'Hola, me gustaría hacer una reservación en Casa Layún Hotel',
        googleMapsUrl:   'https://maps.app.goo.gl/58ckTx7kh2cKGEGb9'
    };

    /* ================================================================
       INIT — esperar a que loader.js inyecte las secciones
    ================================================================ */
    document.addEventListener('sectionsLoaded', function () {

        initMobileMenu();
        initSmoothScroll();
        initHeaderScroll();
        initWhatsApp();
        initHeroSearch();
        initHabitacionesClick();
        initRazonesClick();
        initFadeInAnimations();
        initI18n();
        initCardSliders();

        console.log('Casa Layún — sistema inicializado ✓');
    });

    /* ================================================================
       1. MENÚ MÓVIL
    ================================================================ */
    function initMobileMenu() {
        const menuToggle    = document.getElementById('menuToggle');
        const mobileMenu    = document.getElementById('mobileMenu');
        const mobileClose   = document.getElementById('mobileMenuClose');
        const mobileLinks   = document.querySelectorAll('.mobile-nav-link');

        if (!menuToggle || !mobileMenu) return;

        function openMenu() {
            mobileMenu.classList.add('active');
            mobileMenu.setAttribute('aria-hidden', 'false');
            menuToggle.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
            if (mobileClose) mobileClose.focus();
        }

        function closeMenu() {
            mobileMenu.classList.remove('active');
            mobileMenu.setAttribute('aria-hidden', 'true');
            menuToggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
            menuToggle.focus();
        }

        menuToggle.addEventListener('click', openMenu);
        if (mobileClose) mobileClose.addEventListener('click', closeMenu);

        mobileMenu.addEventListener('click', function (e) {
            if (e.target === mobileMenu) closeMenu();
        });

        mobileLinks.forEach(function (link) {
            link.addEventListener('click', function (e) {
                closeMenu();
                const targetId = this.getAttribute('href');
                if (targetId && targetId.startsWith('#')) {
                    e.preventDefault();
                    const el = document.querySelector(targetId);
                    if (el) setTimeout(function () {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 300);
                }
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) closeMenu();
        });
    }

    /* ================================================================
       2. NAVEGACIÓN SUAVE
    ================================================================ */
    function initSmoothScroll() {
        document.querySelectorAll('.nav-desktop a, .btn-primary').forEach(function (link) {
            link.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId.startsWith('#')) {
                    e.preventDefault();
                    const el = document.querySelector(targetId);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    /* ================================================================
       3. HEADER SCROLL
    ================================================================ */
    function initHeaderScroll() {
        const header = document.getElementById('header');
        if (!header) return;

        window.addEventListener('scroll', function () {
            header.style.boxShadow = window.pageYOffset > 50
                ? '0 4px 12px rgba(0,0,0,0.12)'
                : '0 2px 8px rgba(0,0,0,0.08)';
        });
    }

    /* ================================================================
       4. WHATSAPP BUTTON
    ================================================================ */
    function initWhatsApp() {
        const btn = document.getElementById('btnWhatsApp');
        if (!btn) return;
        btn.addEventListener('click', function () {
            const msg = encodeURIComponent(CONFIG.whatsappMessage);
            window.open('https://wa.me/' + CONFIG.whatsappNumber + '?text=' + msg, '_blank', 'noopener,noreferrer');
        });
    }

    /* ================================================================
       5. HERO SEARCH BAR
    ================================================================ */
    function initHeroSearch() {
        const llegada   = document.getElementById('hero-llegada');
        const salida    = document.getElementById('hero-salida');
        const huespedes = document.getElementById('hero-huespedes');
        const buscar    = document.getElementById('hero-buscar');

        if (!llegada || !salida) return;

        const today = new Date();
        const tmrw  = new Date(today); tmrw.setDate(tmrw.getDate() + 1);
        const fmt   = function (d) { return d.toISOString().split('T')[0]; };

        llegada.value = fmt(today);
        llegada.min   = fmt(today);
        salida.value  = fmt(tmrw);
        salida.min    = fmt(tmrw);

        llegada.addEventListener('change', function () {
            const d = new Date(this.value);
            d.setDate(d.getDate() + 1);
            salida.min = fmt(d);
            if (salida.value <= this.value) salida.value = fmt(d);
        });

        if (buscar) {
            buscar.addEventListener('click', function () {
                window._heroSearch = {
                    llegada:   llegada.value,
                    salida:    salida.value,
                    huespedes: huespedes ? huespedes.value : '2'
                };
                const section = document.getElementById('habitaciones');
                if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
    }

    /* ================================================================
       6. HABITACIONES — "Ver Detalle"
       Delegado en document para funcionar con DOM dinámico
    ================================================================ */
    function initHabitacionesClick() {
        document.addEventListener('click', function (e) {
            /* Botón Ver Detalle */
            const btn = e.target.closest('.btn-ver-detalle');
            if (btn) {
                const modalId = btn.getAttribute('data-modal');
                if (modalId && window.ModalSystem) {
                    window.ModalSystem.openModal(modalId);
                }
                return;
            }

            /* Click en la card (pero no en el botón) */
            const card = e.target.closest('.habitacion-card');
            if (card) {
                const modalId = card.getAttribute('data-modal');
                if (modalId && window.ModalSystem) {
                    window.ModalSystem.openModal(modalId);
                }
            }
        });
    }

    /* ================================================================
       7. RAZONES — click abre modal o mapa
       Delegado en document para funcionar con DOM dinámico
    ================================================================ */
    function initRazonesClick() {
        document.addEventListener('click', function (e) {
            /* ignorar clicks en controles del slider de tarjeta */
            if (e.target.closest('.cs-btn') || e.target.closest('.cs-dot')) return;
            /* ignorar clicks en controles del modal */
            if (e.target.closest('.modal-overlay')) return;

            const card = e.target.closest('.razon-card[data-modal]');
            if (!card) return;

            const modalId = card.getAttribute('data-modal');
            if (modalId && window.ModalSystem) {
                window.ModalSystem.openModal(modalId);
            }
        });
    }

    /* ================================================================
       8. ANIMACIONES FADE-IN AL SCROLL
    ================================================================ */
    function initFadeInAnimations() {
        const els = document.querySelectorAll('.nosotros-text, .nosotros-image, .razon-card, .habitacion-card');
        if (!('IntersectionObserver' in window)) return;

        const obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.style.opacity    = '0';
                    entry.target.style.transform  = 'translateY(20px)';
                    entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    setTimeout(function () {
                        entry.target.style.opacity   = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }, 100);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        els.forEach(function (el) { obs.observe(el); });
    }

    /* ================================================================
       9. INTERNACIONALIZACIÓN (i18n)
    ================================================================ */
    var translations = {
        es: {
            'nav.rooms':         'HABITACIONES',
            'nav.services':      'SERVICIOS Y AMENIDADES',
            'nav.hours':         'HORARIOS',
            'nav.location':      'UBICACIÓN',
            'nav.faq':           'PREGUNTAS FRECUENTES',
            'nav.myreservation': 'MI RESERVA',
            'nav.reservations':  'RESERVACIONES',
            'hero.title':        'Queremos abrazar tu sueño y brindarte<br>el descanso reparador que necesitas<br>para continuar tus aventuras.',
            'hero.cta':          'CONOCE NUESTRAS HABITACIONES',
            'search.arrival':    'LLEGADA',
            'search.departure':  'SALIDA',
            'search.guests':     'HUÉSPEDES',
            'search.button':     'BUSCAR'
        },
        en: {
            'nav.rooms':         'ROOMS',
            'nav.services':      'SERVICES & AMENITIES',
            'nav.hours':         'HOURS',
            'nav.location':      'LOCATION',
            'nav.faq':           'FAQ',
            'nav.myreservation': 'MY RESERVATION',
            'nav.reservations':  'RESERVATIONS',
            'hero.title':        'We want to embrace your dreams and give you<br>the restorative rest you need<br>to continue your adventures.',
            'hero.cta':          'DISCOVER OUR ROOMS',
            'search.arrival':    'CHECK-IN',
            'search.departure':  'CHECK-OUT',
            'search.guests':     'GUESTS',
            'search.button':     'SEARCH'
        }
    };

    function initI18n() {
        var lang = localStorage.getItem('cl_lang') || 'es';
        applyLang(lang);

        document.addEventListener('click', function (e) {
            var btn = e.target.closest('.lang-btn');
            if (!btn) return;
            var l = btn.dataset.lang;
            if (l && translations[l]) applyLang(l);
        });
    }

    function applyLang(lang) {
        localStorage.setItem('cl_lang', lang);
        document.documentElement.lang = lang;
        var t = translations[lang] || translations['es'];

        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            if (t[key] !== undefined) el.innerHTML = t[key];
        });

        document.querySelectorAll('.lang-btn').forEach(function (btn) {
            var active = btn.dataset.lang === lang;
            btn.classList.toggle('lang-active', active);
            btn.style.fontWeight = active ? '700' : '400';
            btn.style.color      = active ? '#8B7355' : '';
        });
    }

    window.i18n = { applyLang: applyLang };

    /* ================================================================
       10. CARD SLIDERS — Razones
    ================================================================ */
    function initCardSliders() {
        var AUTO = 3500;
        var timers = {};

        document.querySelectorAll('.card-slider').forEach(function (sliderEl) {
            var key    = sliderEl.dataset.slider;
            var slides = sliderEl.querySelectorAll('.card-slide');
            var dots   = sliderEl.querySelectorAll('.cs-dot');
            var prev   = sliderEl.querySelector('.cs-prev');
            var next   = sliderEl.querySelector('.cs-next');
            var idx    = 0;

            if (slides.length <= 1) return;

            function goTo(n) {
                slides[idx].classList.remove('active');
                if (dots[idx]) dots[idx].classList.remove('active');
                idx = (n + slides.length) % slides.length;
                slides[idx].classList.add('active');
                if (dots[idx]) dots[idx].classList.add('active');
            }

            function startAuto() {
                if (timers[key]) clearInterval(timers[key]);
                timers[key] = setInterval(function () { goTo(idx + 1); }, AUTO);
            }

            function stopAuto() { clearInterval(timers[key]); }

            if (prev) prev.addEventListener('click', function (e) {
                e.stopPropagation();
                goTo(idx - 1);
                stopAuto(); setTimeout(startAuto, AUTO * 2);
            });

            if (next) next.addEventListener('click', function (e) {
                e.stopPropagation();
                goTo(idx + 1);
                stopAuto(); setTimeout(startAuto, AUTO * 2);
            });

            dots.forEach(function (dot, i) {
                dot.addEventListener('click', function (e) {
                    e.stopPropagation();
                    goTo(i);
                    stopAuto(); setTimeout(startAuto, AUTO * 2);
                });
            });

            var card = sliderEl.closest('.razon-card-slider');
            if (card) {
                card.addEventListener('mouseenter', stopAuto);
                card.addEventListener('mouseleave', startAuto);
            }

            /* swipe touch */
            var tx = 0;
            sliderEl.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
            sliderEl.addEventListener('touchend',   function (e) {
                var dx = e.changedTouches[0].clientX - tx;
                if (Math.abs(dx) > 40) goTo(dx < 0 ? idx + 1 : idx - 1);
            });

            startAuto();
        });
    }

    /* Prevenir href="#" */
    document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href="#"]');
        if (link) e.preventDefault();
    });

    window.CasaLayunConfig = CONFIG;

})();
