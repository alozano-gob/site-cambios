/* ====================================
   CASA LAYÚN HOTEL - SISTEMA DE MODALES
   Vanilla JS puro — sin dependencias externas
   ==================================== */

(function () {
    'use strict';

    /* ── DOM cache ── */
    const modalOverlay   = document.getElementById('modal-overlay');
    const modalContainer = modalOverlay ? modalOverlay.querySelector('.modal-container') : null;
    const modalContent   = modalOverlay ? modalOverlay.querySelector('.modal-content')   : null;
    const modalClose     = modalOverlay ? modalOverlay.querySelector('.modal-close')      : null;

    /* ── estado ── */
    let currentGalleryIndex    = 0;
    let focusedElementBefore   = null;
    let modalsData             = null;

    /* ================================================================
       1. CARGA DE DATOS
    ================================================================ */
    async function loadModalsData() {
        try {
            const r = await fetch('assets/data/modals.json');
            if (!r.ok) throw new Error('HTTP ' + r.status);
            modalsData = await r.json();
        } catch (e) {
            console.error('Error cargando modals.json:', e);
            modalsData = getFallbackData();
        }
    }

    function getFallbackData() {
        return {
            "hab-sencilla": {
                id: "hab-sencilla", type: "room",
                title: "Habitación Sencilla",
                subtitle: "Hasta 2 huéspedes",
                description: "Habitación ideal para viajeros individuales o parejas. Cama matrimonial, baño privado, WiFi y aire acondicionado.",
                priceBase: 850, maxGuests: 2,
                amenidades: ["WiFi","Aire Acondicionado","TV","Baño Privado","Amenidades de Baño"],
                policies: [
                    { icon: "⏰", text: "Check-in: A partir de las 3:00 PM" },
                    { icon: "⏰", text: "Check-out: Antes de las 12:00 PM" },
                    { icon: "⊘",  text: "Cancelacion: Gratuita hasta 48 horas antes del check-in" }
                ],
                media: [
                    { src: "assets/img/habitaciones/sencilla.jpg",  alt: "Habitación Sencilla" },
                    { src: "assets/img/habitaciones/sencilla-2.jpg", alt: "Vista 2" },
                    { src: "assets/img/habitaciones/sencilla-3.jpg", alt: "Baño" }
                ]
            },
            "hab-familiar": {
                id: "hab-familiar", type: "room",
                title: "Habitación Familiar",
                subtitle: "Hasta 4 huéspedes",
                description: "Perfecta habitación con dos camas con king/doble size. Incluye WiFi, aire acondicionado y amenidades de baño.",
                priceBase: 1200, maxGuests: 4,
                amenidades: ["WiFi","Aire Acondicionado","TV","Baño Privado","Dos Camas"],
                policies: [
                    { icon: "⏰", text: "Check-in: A partir de las 3:00 PM" },
                    { icon: "⏰", text: "Check-out: Antes de las 12:00 PM" },
                    { icon: "⊘",  text: "Cancelacion: Gratuita hasta 48 horas antes del check-in" }
                ],
                media: [
                    { src: "assets/img/habitaciones/familiar.jpg",  alt: "Habitación Familiar" },
                    { src: "assets/img/habitaciones/familiar-2.jpg", alt: "Vista 2" },
                    { src: "assets/img/habitaciones/familiar-3.jpg", alt: "Vista 3" },
                    { src: "assets/img/habitaciones/familiar-4.jpg", alt: "Vista 4" }
                ]
            },
            "hab-suite": {
                id: "hab-suite", type: "room",
                title: "Suite",
                subtitle: "Hasta 3 huéspedes",
                description: "La habitación premium de Casa Layún. Suite con sala de estar, cama king, jacuzzi y vista privilegiada al jardín.",
                priceBase: 1800, maxGuests: 3,
                amenidades: ["WiFi","Aire Acondicionado","TV","Baño Privado","Sala de Estar","Mini Bar"],
                policies: [
                    { icon: "⏰", text: "Check-in: A partir de las 3:00 PM" },
                    { icon: "⏰", text: "Check-out: Antes de las 12:00 PM" },
                    { icon: "⊘",  text: "Cancelacion: Gratuita hasta 48 horas antes del check-in" }
                ],
                media: [
                    { src: "assets/img/habitaciones/suite.jpg",   alt: "Suite" },
                    { src: "assets/img/habitaciones/suite-2.jpg", alt: "Sala" },
                    { src: "assets/img/habitaciones/suite-3.jpg", alt: "Baño" },
                    { src: "assets/img/habitaciones/suite-4.jpg", alt: "Vista 4" },
                    { src: "assets/img/habitaciones/suite-5.jpg", alt: "Vista 5" }
                ]
            },
            "ambiente": {
                id: "ambiente", type: "gallery",
                title: "Ambiente tranquilo y acogedor",
                description: "Un refugio donde el silencio y la calma son protagonistas.",
                media: [
                    { src: "assets/img/razones/ambiente-1.jpg", alt: "Ambiente 1" },
                    { src: "assets/img/razones/ambiente-2.jpg", alt: "Ambiente 2" },
                    { src: "assets/img/razones/ambiente-3.jpg", alt: "Ambiente 3" },
                    { src: "assets/img/razones/ambiente-4.jpg", alt: "Ambiente 4" }
                ]
            },
            "alberca": {
                id: "alberca", type: "gallery",
                title: "Alberca central para relajarte",
                description: "El corazón de Casa Layún.",
                media: [
                    { src: "assets/img/razones/alberca.jpg",   alt: "Alberca" },
                    { src: "assets/img/razones/alberca-2.jpg", alt: "Alberca 2" },
                    { src: "assets/img/razones/alberca-3.jpg", alt: "Alberca 3" },
                    { src: "assets/img/razones/alberca-4.jpg", alt: "Alberca 4" },
                    { src: "assets/img/razones/alberca-5.jpg", alt: "Alberca 5" }
                ]
            },
            "habitaciones-galeria": {
                id: "habitaciones-galeria", type: "gallery",
                title: "Habitaciones cómodas y funcionales",
                description: "Espacios diseñados pensando en tu descanso real.",
                media: [
                    { src: "assets/img/razones/habitacion.jpg",    alt: "Habitación" },
                    { src: "assets/img/habitaciones/sencilla.jpg",  alt: "Sencilla" },
                    { src: "assets/img/habitaciones/familiar.jpg",  alt: "Familiar" },
                    { src: "assets/img/habitaciones/suite.jpg",     alt: "Suite" }
                ]
            }
        };
    }

    /* ================================================================
       2. RENDER: MODAL GALERÍA
    ================================================================ */
    function renderGalleryModal(data) {
        const slides = data.media.map((m, i) => `
            <div class="gallery-slide ${i === 0 ? 'active' : ''}" data-index="${i}">
                <img src="${m.src}" alt="${m.alt}" loading="lazy">
            </div>`).join('');

        const controls = data.media.length > 1 ? `
            <div class="gallery-controls">
                <button class="gallery-btn gallery-prev" aria-label="Anterior">&#8249;</button>
                <button class="gallery-btn gallery-next" aria-label="Siguiente">&#8250;</button>
            </div>
            <div class="gallery-counter">
                <span class="current-slide">1</span> / <span class="total-slides">${data.media.length}</span>
            </div>` : '';

        return `
        <div class="modal-gallery">
            <h2>${data.title}</h2>
            <p>${data.description}</p>
            <div class="gallery-container">${slides}${controls}</div>
        </div>`;
    }

    /* ================================================================
       3. RENDER: MODAL HABITACIÓN (diseño tipo popup.jpg)
    ================================================================ */
    function renderRoomModal(data) {
        const priceBase = data.priceBase || 0;
        const today = new Date();
        const tmrw  = new Date(today); tmrw.setDate(tmrw.getDate() + 1);
        const fmt   = d => d.toISOString().split('T')[0];

        /* ── Galería principal + thumbnails ── */
        const mainSlides = data.media.map((m, i) => `
            <div class="rm-slide ${i === 0 ? 'active' : ''}" data-index="${i}">
                <img src="${m.src}" alt="${m.alt}" loading="${i === 0 ? 'eager' : 'lazy'}">
            </div>`).join('');

        const thumbs = data.media.map((m, i) => `
            <div class="rm-thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
                <img src="${m.src}" alt="${m.alt}">
            </div>`).join('');

        /* ── Amenidades en grid 2 columnas ── */
        const amenidades = (data.amenidades || []).map(a => `
            <div class="rm-amenidad">
                <span class="rm-check">✓</span>
                <span>${a}</span>
            </div>`).join('');

        /* ── Políticas ── */
        const policies = (data.policies || []).map(p => `
            <div class="rm-policy">
                <span class="rm-policy-icon">${p.icon}</span>
                <span>${p.text}</span>
            </div>`).join('');

        /* ── Opciones de huéspedes ── */
        const guestOpts = Array.from({length: data.maxGuests || 4}, (_, i) =>
            `<option value="${i+1}">${i+1} huésped${i > 0 ? 'es' : ''}</option>`
        ).join('');

        return `
        <div class="rm-modal">

            <!-- ═══ GALERÍA SUPERIOR (ancho completo) ═══ -->
            <div class="rm-gallery">
                <div class="rm-main-slider">
                    ${mainSlides}
                    <button class="rm-nav rm-nav-prev" aria-label="Anterior">&#8249;</button>
                    <button class="rm-nav rm-nav-next" aria-label="Siguiente">&#8250;</button>
                    <div class="rm-counter">
                        <span class="rm-cur">1</span> / <span class="rm-total">${data.media.length}</span>
                    </div>
                </div>
                <div class="rm-thumbs">${thumbs}</div>
            </div>

            <!-- ═══ CUERPO: INFO + RESERVA ═══ -->
            <div class="rm-body">

                <!-- columna izquierda: info -->
                <div class="rm-info">
                    <button class="rm-back" id="modalBackBtn">&#8249; Volver</button>
                    <h2 class="rm-title">${data.title}</h2>
                    <p class="rm-subtitle">${data.subtitle || ''}</p>
                    <p class="rm-desc">${data.description}</p>

                    <h3 class="rm-section-head">Amenidades</h3>
                    <div class="rm-amenidades-grid">${amenidades}</div>

                    <h3 class="rm-section-head">Politicas</h3>
                    <div class="rm-policies">${policies}</div>
                </div>

                <!-- columna derecha: reserva -->
                <div class="rm-reserva-col">
                    <div class="rm-reserva-card">
                        <p class="rm-desde">Desde</p>
                        <p class="rm-precio">
                            <span class="rm-currency">$</span><span id="reserva-price-num">${priceBase.toLocaleString('es-MX')}</span>
                        </p>
                        <p class="rm-moneda">MXN / noche</p>

                        <div class="rm-form">
                            <div class="rm-field">
                                <label>Llegada</label>
                                <input type="date" id="reserva-llegada" value="${fmt(today)}" min="${fmt(today)}">
                            </div>
                            <div class="rm-field">
                                <label>Salida</label>
                                <input type="date" id="reserva-salida" value="${fmt(tmrw)}" min="${fmt(tmrw)}">
                            </div>
                            <div class="rm-field">
                                <label>Huespedes</label>
                                <select id="reserva-huespedes">${guestOpts}</select>
                            </div>
                        </div>

                        <div class="rm-desglose">
                            <div class="rm-desglose-row">
                                <span id="reserva-desc">$${priceBase.toLocaleString('es-MX')} x 1 noche</span>
                                <span id="reserva-subtotal">$${priceBase.toLocaleString('es-MX')}</span>
                            </div>
                            <div class="rm-desglose-row rm-total-row">
                                <strong>Total</strong>
                                <strong id="reserva-total">$${priceBase.toLocaleString('es-MX')} MXN</strong>
                            </div>
                        </div>

                        <button class="rm-btn-reservar" id="reserva-submit"
                            data-room="${data.title}" data-price="${priceBase}">
                            Reservar Ahora
                        </button>
                        <p class="rm-nota">No se cobra hasta confirmar el pago</p>
                    </div>
                </div>

            </div><!-- /rm-body -->
        </div><!-- /rm-modal -->`;
    }


    /* ================================================================
       4. CÁLCULO DINÁMICO DEL TOTAL
    ================================================================ */
    function calcularTotal(priceBase) {
        const llegada  = document.getElementById('reserva-llegada');
        const salida   = document.getElementById('reserva-salida');
        const desc     = document.getElementById('reserva-desc');
        const subtotal = document.getElementById('reserva-subtotal');
        const total    = document.getElementById('reserva-total');
        const pNum     = document.getElementById('reserva-price-num');

        if (!llegada || !salida) return;

        const d1 = new Date(llegada.value);
        const d2 = new Date(salida.value);
        const noches = Math.max(1, Math.round((d2 - d1) / 86400000));
        const monto  = priceBase * noches;
        const fmt    = n => n.toLocaleString('es-MX');

        if (pNum)     pNum.textContent     = fmt(priceBase);
        if (desc)     desc.textContent     = `$${fmt(priceBase)} x ${noches} noche${noches > 1 ? 's' : ''}`;
        if (subtotal) subtotal.textContent = `$${fmt(monto)}`;
        if (total)    total.textContent    = `$${fmt(monto)} MXN`;
    }

    function bindReservaListeners(priceBase) {
        const llegada  = document.getElementById('reserva-llegada');
        const salida   = document.getElementById('reserva-salida');
        const submit   = document.getElementById('reserva-submit');
        const backBtn  = document.getElementById('modalBackBtn');

        /* ── Galería: slides + thumbnails ── */
        const slides = modalContent.querySelectorAll('.rm-slide');
        const thumbs = modalContent.querySelectorAll('.rm-thumb');
        const curEl  = modalContent.querySelector('.rm-cur');
        let   rmIdx  = 0;

        function goSlide(n) {
            slides[rmIdx].classList.remove('active');
            thumbs[rmIdx].classList.remove('active');
            rmIdx = (n + slides.length) % slides.length;
            slides[rmIdx].classList.add('active');
            thumbs[rmIdx].classList.add('active');
            if (curEl) curEl.textContent = rmIdx + 1;
            /* scroll thumbnail visible */
            thumbs[rmIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }

        const prevBtn = modalContent.querySelector('.rm-nav-prev');
        const nextBtn = modalContent.querySelector('.rm-nav-next');
        if (prevBtn) prevBtn.addEventListener('click', () => goSlide(rmIdx - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => goSlide(rmIdx + 1));

        thumbs.forEach((th, i) => {
            th.addEventListener('click', () => goSlide(i));
        });

        /* teclado (flechas) */
        const _keySlide = (e) => {
            if (!modalOverlay.classList.contains('active')) return;
            if (e.key === 'ArrowLeft')  goSlide(rmIdx - 1);
            if (e.key === 'ArrowRight') goSlide(rmIdx + 1);
        };
        document.addEventListener('keydown', _keySlide);
        /* limpiar listener al cerrar */
        modalOverlay.addEventListener('click', function _once(e) {
            if (e.target === modalOverlay) {
                document.removeEventListener('keydown', _keySlide);
                modalOverlay.removeEventListener('click', _once);
            }
        });

        /* ── Fechas ── */
        function onDateChange() {
            if (llegada && salida && salida.value <= llegada.value) {
                const d = new Date(llegada.value);
                d.setDate(d.getDate() + 1);
                salida.value = d.toISOString().split('T')[0];
            }
            calcularTotal(priceBase);
        }

        if (llegada) llegada.addEventListener('change', onDateChange);
        if (salida)  salida.addEventListener('change', onDateChange);

        /* ── Reservar → WhatsApp ── */
        if (submit) {
            submit.addEventListener('click', function () {
                const room    = this.dataset.room;
                const l       = llegada ? llegada.value : '';
                const s       = salida  ? salida.value  : '';
                const h       = document.getElementById('reserva-huespedes');
                const guests  = h ? h.value : '2';
                const total   = document.getElementById('reserva-total');
                const totalTx = total ? total.textContent : '';
                const msg = encodeURIComponent(
                    `Hola, me gustaría reservar la ${room}.\n` +
                    `Llegada: ${l}\nSalida: ${s}\nHuéspedes: ${guests}\nTotal estimado: ${totalTx}`
                );
                window.open(`https://wa.me/5212714178612?text=${msg}`, '_blank', 'noopener,noreferrer');
            });
        }

        if (backBtn) backBtn.addEventListener('click', closeModal);
    }

    /* ================================================================
       5. GALERÍA — navegación
    ================================================================ */
    function updateGallery(dir) {
        const slides = modalContent.querySelectorAll('.gallery-slide');
        if (slides.length <= 1) return;

        slides[currentGalleryIndex].classList.remove('active');
        currentGalleryIndex = dir === 'next'
            ? (currentGalleryIndex + 1) % slides.length
            : (currentGalleryIndex - 1 + slides.length) % slides.length;
        slides[currentGalleryIndex].classList.add('active');

        const cur = modalContent.querySelector('.current-slide');
        if (cur) cur.textContent = currentGalleryIndex + 1;
    }

    function setupGalleryListeners() {
        const prev = modalContent.querySelector('.gallery-prev');
        const next = modalContent.querySelector('.gallery-next');
        if (prev) prev.addEventListener('click', () => updateGallery('prev'));
        if (next) next.addEventListener('click', () => updateGallery('next'));
    }

    /* ================================================================
       6. ABRIR / CERRAR MODAL
    ================================================================ */
    function openModal(modalId) {
        if (!modalsData) { console.warn('Datos no cargados aún'); return; }

        /* buscar en JSON cargado (que puede tener estructura antigua o nueva) */
        let data = modalsData[modalId];
        if (!data) { console.warn(`Modal "${modalId}" no encontrado`); return; }

        /* normalizar si viene del JSON original con campo 'includes' */
        if (data.includes && !data.amenidades) {
            data = Object.assign({}, data, {
                amenidades: data.includes,
                priceBase: parsePriceBase(data.price),
                subtitle: `Hasta ${data.capacity}`,
                policies: [
                    { icon: "⏰", text: "Check-in: A partir de las 3:00 PM" },
                    { icon: "⏰", text: "Check-out: Antes de las 12:00 PM" },
                    { icon: "⊘",  text: "Cancelacion: Gratuita hasta 48 horas antes del check-in" }
                ]
            });
        }

        /* normalizar media */
        if (data.media && data.media[0] && data.media[0].kind) {
            data = Object.assign({}, data, {
                media: data.media.map(m => ({ src: m.src, alt: m.alt }))
            });
        }

        currentGalleryIndex  = 0;
        focusedElementBefore = document.activeElement;

        let html = '';
        if (data.type === 'gallery') {
            html = renderGalleryModal(data);
        } else if (data.type === 'room') {
            html = renderRoomModal(data);
        }

        modalContent.innerHTML = html;

        /* quitar padding del modal-content cuando es room modal */
        if (data.type === 'room') {
            modalContent.style.padding = '0';
            modalContainer.style.maxWidth = '1050px';
        } else {
            modalContent.style.padding = '';
            modalContainer.style.maxWidth = '';
        }

        /* activar */
        modalOverlay.classList.add('active');
        modalOverlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        setupGalleryListeners();

        if (data.type === 'room') {
            bindReservaListeners(data.priceBase || 850);
        }

        setTimeout(() => { if (modalClose) modalClose.focus(); }, 100);
    }

    function parsePriceBase(priceStr) {
        if (!priceStr) return 850;
        const match = String(priceStr).replace(/,/g,'').match(/\d+/);
        return match ? parseInt(match[0], 10) : 850;
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
        modalOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        currentGalleryIndex = 0;
        if (focusedElementBefore) focusedElementBefore.focus();
    }

    /* ================================================================
       7. EVENT LISTENERS GLOBALES
    ================================================================ */
    if (modalClose) modalClose.addEventListener('click', closeModal);

    if (modalOverlay) {
        modalOverlay.addEventListener('click', e => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    document.addEventListener('keydown', e => {
        if (!modalOverlay || !modalOverlay.classList.contains('active')) return;

        if (e.key === 'Escape') { closeModal(); return; }
        if (e.key === 'ArrowLeft')  { updateGallery('prev'); return; }
        if (e.key === 'ArrowRight') { updateGallery('next'); return; }

        /* focus trap */
        if (e.key === 'Tab' && modalContainer) {
            const focusable = modalContainer.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const first = focusable[0];
            const last  = focusable[focusable.length - 1];
            if (e.shiftKey) {
                if (document.activeElement === first) { e.preventDefault(); last.focus(); }
            } else {
                if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
            }
        }
    });

    /* ================================================================
       8. INICIALIZACIÓN
    ================================================================ */
    async function init() {
        await loadModalsData();
        window.ModalSystem = { openModal, closeModal };
        console.log('Sistema de modales v2 inicializado ✓');
    }

    document.addEventListener('sectionsLoaded', init);

})();
