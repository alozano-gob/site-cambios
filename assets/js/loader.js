/* ====================================
   CASA LAYÚN HOTEL — MODULE LOADER
   Carga cada sección HTML de forma
   dinámica y la inyecta en #app.
   Sin frameworks, Vanilla JS puro.
   ==================================== */

(function () {
    'use strict';

    /* ── Orden y rutas de las secciones ── */
    var SECTIONS = [
        'sections/header.html',
        'sections/hero.html',
        'sections/nosotros.html',
        'sections/razones.html',
        'sections/habitaciones.html',
        'sections/experiencia.html',
        'sections/footer.html'
    ];

    var app    = document.getElementById('app');
    var loader = document.getElementById('page-loader');

    /* ── Fetch de una sección ── */
    function fetchSection(path) {
        return fetch(path)
            .then(function (res) {
                if (!res.ok) throw new Error('No se pudo cargar: ' + path);
                return res.text();
            });
    }

    /* ── Ocultar loader con fade ── */
    function hideLoader() {
        if (!loader) return;
        loader.classList.add('fade-out');
        setTimeout(function () {
            loader.style.display = 'none';
        }, 400);
    }

    /* ── Cargar todas las secciones en orden ── */
    function loadAll() {
        Promise.all(SECTIONS.map(fetchSection))
            .then(function (fragments) {
                var frag = document.createDocumentFragment();

                fragments.forEach(function (html) {
                    var tmp = document.createElement('div');
                    tmp.innerHTML = html;
                    while (tmp.firstChild) frag.appendChild(tmp.firstChild);
                });

                /* Limpiar #app e inyectar todo */
                app.innerHTML = '';
                app.appendChild(frag);

                hideLoader();

                /* Notificar a main.js y modals.js que el DOM está listo */
                document.dispatchEvent(new CustomEvent('sectionsLoaded'));
            })
            .catch(function (err) {
                console.error('Error cargando secciones:', err);
                if (loader) {
                    loader.innerHTML =
                        '<p style="color:#8B7355;text-align:center;padding:2rem;font-family:Lato,sans-serif;">' +
                        '⚠️ Error al cargar el contenido.<br>Recarga la página o abre desde un servidor local.' +
                        '</p>';
                }
            });
    }

    /* ── Iniciar cuando el DOM base esté listo ── */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadAll);
    } else {
        loadAll();
    }

    /* ── API pública ── */
    window.SectionLoader = { reload: loadAll, sections: SECTIONS };

})();
