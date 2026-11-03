/* TiendaDeportivaSV — interacciones mínimas, sin librerías. */
(function () {
  'use strict';

  var WA = 'https://wa.me/573146430972?text=';
  var PASO = 24;          // productos que se muestran de golpe en el catálogo
  var IMG = 'assets/catalogo/';

  /* ------------------------------------------------------------------
     RESEÑAS REALES
     Vacío a propósito: no se publican testimonios inventados.
     Cuando tengas reseñas verificadas de clientes, agrégalas así:

       { nombre: 'Juan P.', ciudad: 'Villavicencio', texto: 'Excelente...' }

     Se renderizan solas y el bloque de invitación se oculta.
  ------------------------------------------------------------------ */
  var REVIEWS = [];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (t) {
    return String(t).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  };
  var sinTildes = function (t) {
    return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  };

  /* ---------- Loader: rápido (0.5s mín. – 1.1s máx.) ---------- */
  (function loader() {
    var el = document.getElementById('loader');
    if (!el) return;
    var start = Date.now();
    var done = false;
    var hide = function () {
      if (done) return;
      done = true;
      el.classList.add('is-done');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 350);
    };
    var finish = function () { setTimeout(hide, Math.max(0, 500 - (Date.now() - start))); };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    setTimeout(hide, 1100); // tope duro
  })();

  document.addEventListener('DOMContentLoaded', function () {

    var CAT = window.SV_CATALOGO || { equipos: [], productos: [] };
    var PORID = {};
    CAT.equipos.forEach(function (e) { PORID[e.id] = e; });

    /* ---------- Año del pie ---------- */
    $$('.yr').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    /* ---------- Cifras reales del catálogo ---------- */
    $$('[data-cuenta]').forEach(function (el) {
      var q = el.dataset.cuenta;
      el.textContent = q === 'retro' ? CAT.productos.filter(function (p) { return p.cat === 'retro'; }).length
        : q === 'shorts' ? CAT.productos.filter(function (p) { return p.cat === 'shorts'; }).length
        : CAT.productos.length;
    });

    /* ---------- Barra: sombra al hacer scroll ---------- */
    var topbar = document.getElementById('topbar');
    if (topbar) {
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          topbar.classList.toggle('is-stuck', window.scrollY > 8);
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* ---------- Menú móvil ---------- */
    var burger = document.getElementById('burger');
    var nav = document.getElementById('nav');
    var scrim = document.getElementById('scrim');

    if (burger && nav && scrim) {
      var setMenu = function (open) {
        nav.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        scrim.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
      };
      burger.addEventListener('click', function () {
        setMenu(burger.getAttribute('aria-expanded') !== 'true');
      });
      scrim.addEventListener('click', function () { setMenu(false); });
      $$('#nav a').forEach(function (a) {
        a.addEventListener('click', function () { setMenu(false); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
      });
      var mq = window.matchMedia('(min-width:1120px)');
      var onMq = function () { if (mq.matches) setMenu(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);
    }

    /* ================= PRODUCTOS ================= */

    // "Japón 1998 · Arquero" — la variante va en el título para que dos
    // modelos de la misma temporada no se vean iguales en el listado.
    function nombre(p) {
      var e = PORID[p.eq];
      var base = [e ? e.n : '', p.t].filter(Boolean).join(' ');
      return p.v && p.v !== 'Retro' ? base + ' · ' + p.v : base;
    }
    function detalle(p) {
      var e = PORID[p.eq];
      var tipo = p.cat === 'shorts' ? 'Pantaloneta'
        : (e && e.tipo === 'seleccion') ? 'Selección' : 'Club';
      return tipo + ' · ' + (p.cat === 'shorts' ? 'Versión jugador' : 'Retro');
    }
    function alt(p, cara) {
      var e = PORID[p.eq];
      var prenda = p.cat === 'shorts' ? 'Pantaloneta de fútbol' : 'Camiseta de fútbol';
      return prenda + ' de ' + (e ? e.n : '') + (p.t ? ' temporada ' + p.t : '') +
             (p.v ? ' ' + p.v : '') + (cara === 2 ? ', vista por detrás' : '');
    }
    // Las tarjetas llevan a la ficha del producto, no directo a WhatsApp.
    // FICHA vale '' en la raíz y '../' dentro de p/.
    var FICHA = location.pathname.indexOf('/p/') !== -1 ? '' : 'p/';
    function enlace(p) { return FICHA + p.id + '.html'; }
    function foto(p, cara, clase, sizes) {
      var b = (FICHA ? '' : '../') + IMG + p.img + '-' + cara;
      return '<picture>' +
        '<source type="image/avif" srcset="' + b + '-340.avif 340w, ' + b + '-600.avif 600w" sizes="' + sizes + '">' +
        '<source type="image/webp" srcset="' + b + '-340.webp 340w, ' + b + '-600.webp 600w" sizes="' + sizes + '">' +
        '<img class="' + clase + '" src="' + b + '-340.webp" width="600" height="800" loading="lazy" decoding="async" alt="' + esc(alt(p, cara)) + '">' +
        '</picture>';
    }

    // Tarjeta grande (catálogo)
    function tarjetaProducto(p) {
      var url = enlace(p);
      var sizes = '(min-width:1000px) 290px, (min-width:640px) 30vw, 45vw';
      return '<article class="pcard reveal">' +
        '<a class="pcard-media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
          foto(p, 1, 'im-a', sizes) +
          (p.f > 1 ? foto(p, 2, 'im-b', sizes) : '') +
        '</a>' +
        '<div class="pcard-bd">' +
          '<h3 class="pcard-tt"><a href="' + url + '">' + esc(nombre(p)) + '</a></h3>' +
          '<p class="pcard-meta">' + esc(detalle(p)) + '</p>' +
          '<p class="pcard-price">Consultar precio</p>' +
          '<a class="btn btn-dark btn-sm btn-block" href="' + url + '">VER PRODUCTO</a>' +
        '</div></article>';
    }

    // Tarjeta pequeña (dentro del panel de un equipo)
    function tarjetaModelo(p) {
      var url = enlace(p);
      var sizes = '(min-width:900px) 200px, 44vw';
      return '<article class="mcard">' +
        '<a class="mcard-media" href="' + url + '" tabindex="-1" aria-hidden="true">' +
          foto(p, 1, 'im-a', sizes) +
        '</a>' +
        '<div class="mcard-bd">' +
          '<h4><a href="' + url + '">' + esc([p.t, p.v && p.v !== 'Retro' ? p.v : ''].filter(Boolean).join(' · ') || 'Retro') + '</a></h4>' +
          '<p class="mcard-meta">' + esc(detalle(p)) + '</p>' +
          '<p class="mcard-estado ask">Consultar disponibilidad</p>' +
          '<a class="btn btn-dark btn-sm btn-block" href="' + url + '">VER</a>' +
        '</div></article>';
    }

    /* ================= GRILLAS DE EQUIPOS ================= */

    function modelosDe(e, cat) {
      return CAT.productos.filter(function (p) { return p.eq === e.id && (!cat || p.cat === cat); });
    }

    // Escudo real si el equipo lo tiene (ESCUDOS, generado por build-escudos.js);
    // si no, el llamador cae al monograma de colores de siempre. Los escudos
    // son marcas oficiales de terceros: se usan aquí por decisión explícita
    // del cliente sobre el sistema de colores + iniciales que tenía el sitio.
    var ESCUDOS = window.SV_ESCUDOS || [];
    var RUTA_ESCUDOS = (FICHA ? '' : '../') + 'assets/escudos/';
    function tieneEscudo(id) { return ESCUDOS.indexOf(id) !== -1; }
    function escudoImg(id, nombre, tam) {
      var b = RUTA_ESCUDOS + id;
      return '<picture>' +
        '<source type="image/avif" srcset="' + b + '-160.avif 160w, ' + b + '-320.avif 320w" sizes="' + tam + 'px">' +
        '<source type="image/webp" srcset="' + b + '-160.webp 160w, ' + b + '-320.webp 320w" sizes="' + tam + 'px">' +
        '<img src="' + b + '-160.webp" width="160" height="160" loading="lazy" decoding="async" alt="Escudo de ' + esc(nombre) + '">' +
        '</picture>';
    }

    function tarjetaEquipo(e, i) {
      var marca = tieneEscudo(e.id)
        ? '<span class="tcard-escudo">' + escudoImg(e.id, e.n, 68) + '</span>'
        : '<span class="tcard-mark" aria-hidden="true">' + esc(e.s) + '</span>';
      return '<button type="button" class="tcard reveal" data-eq="' + i + '" data-id="' + e.id + '"' +
             ' aria-expanded="false">' + marca + '<b>' + esc(e.n) + '</b></button>';
    }

    function panelEquipo(e, cat) {
      var modelos = modelosDe(e, cat);
      var pedirGenerico = WA + encodeURIComponent(
        'Hola, quiero una camiseta de ' + e.n + '. ¿Qué temporadas pueden conseguir?'
      );

      var publicados = modelos.length
        ? '<p class="panel-sub">' + modelos.length + (modelos.length === 1 ? ' modelo publicado' : ' modelos publicados') +
          ' de ' + esc(e.n) + '. ¿Buscas otra temporada? Pídela abajo.</p>' +
          '<div class="mgrid">' + modelos.map(tarjetaModelo).join('') + '</div>'
        : '<p class="panel-sub">Todavía no tenemos fotos publicadas de ' + esc(e.n) + '. ' +
          'Dinos qué temporada buscas y te confirmamos si la conseguimos.</p>';

      return '<div class="tpanel" role="region" aria-label="Camisetas de ' + esc(e.n) + '">' +
        '<div class="tpanel-in">' +
          '<div class="tpanel-hd">' +
            '<span class="tpanel-mark">' +
              (tieneEscudo(e.id) ? escudoImg(e.id, e.n, 56) : '<span aria-hidden="true">' + esc(e.s) + '</span>') +
            '</span>' +
            '<div class="tpanel-tt">' +
              '<p class="kicker">' + (e.tipo === 'seleccion' ? 'SELECCIÓN' : 'CLUB') + '</p>' +
              '<h3>' + esc(e.n) + '</h3>' +
            '</div>' +
            '<button type="button" class="tpanel-close" aria-label="Cerrar ' + esc(e.n) + '">Cerrar</button>' +
          '</div>' +
          publicados +
          '<form class="panel-form" data-equipo="' + esc(e.n) + '">' +
            '<label for="temp-' + esc(e.id) + '">¿Buscas otra temporada?</label>' +
            '<div class="panel-form-row">' +
              '<input id="temp-' + esc(e.id) + '" type="text" name="temporada" placeholder="Ej: 1998/99, visitante, manga larga" autocomplete="off">' +
              '<button class="btn btn-wa" type="submit">PEDIR POR WHATSAPP</button>' +
            '</div>' +
          '</form>' +
          '<div class="panel-pie">' +
            (modelos.length > 4
              ? '<a class="link-more" href="catalogo.html?eq=' + e.id + (cat ? '&cat=' + cat : '') + '">Ver los ' + modelos.length + ' de ' + esc(e.n) + ' →</a>'
              : '') +
            '<a class="panel-alt" href="' + pedirGenerico + '" target="_blank" rel="noopener">O escríbenos sin especificar temporada →</a>' +
          '</div>' +
        '</div></div>';
    }

    function columnas(grid) {
      var t = getComputedStyle(grid).gridTemplateColumns;
      return t ? t.split(' ').filter(Boolean).length : 1;
    }

    function montarGrilla(box, lista, cat) {
      box.innerHTML = lista.map(tarjetaEquipo).join('');
      var tarjetas = $$('.tcard', box);
      var abierto = null;
      var cols0 = columnas(box);

      function cerrar() {
        if (!abierto) return;
        var p = abierto.panel;
        abierto.boton.setAttribute('aria-expanded', 'false');
        abierto.boton.classList.remove('is-open');
        p.classList.remove('is-open');
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 260);
        abierto = null;
      }

      function abrir(boton, i) {
        var yaEstaba = abierto && abierto.boton === boton;
        cerrar();
        if (yaEstaba) return;

        var panel = document.createElement('div');
        panel.className = 'tpanel-slot';
        panel.innerHTML = panelEquipo(lista[i], cat);

        // Inserta el panel al final de la fila donde está la tarjeta,
        // para que se despliegue debajo sin partir la cuadrícula.
        var cols = columnas(box);
        var finFila = Math.min(Math.floor(i / cols) * cols + cols - 1, tarjetas.length - 1);
        box.insertBefore(panel, tarjetas[finFila].nextSibling);

        boton.setAttribute('aria-expanded', 'true');
        boton.classList.add('is-open');
        abierto = { panel: panel, boton: boton };

        // Fuerza el reflow para que la transición arranque desde 0fr.
        // (No usamos requestAnimationFrame: no se dispara en pestañas ocultas.)
        void panel.offsetHeight;
        panel.classList.add('is-open');

        $('.tpanel-close', panel).addEventListener('click', function () {
          cerrar();
          boton.focus();
        });

        var form = $('.panel-form', panel);
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var temporada = $('input', form).value.trim();
          var msg = 'Hola, quiero una camiseta de ' + form.dataset.equipo + '.'
                  + (temporada ? ' Busco esta temporada o versión: ' + temporada + '.'
                               : ' ¿Qué temporadas pueden conseguir?');
          window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
        });
      }

      tarjetas.forEach(function (t, i) {
        t.addEventListener('click', function () { abrir(t, i); });
      });

      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && abierto) {
          var b = abierto.boton;
          cerrar();
          b.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (abierto && columnas(box) !== cols0) cerrar();
      }, { passive: true });
    }

    $$('[data-equipos]').forEach(function (box) {
      var tipo = box.dataset.equipos;
      var cat = box.dataset.cat || null;
      var lista = CAT.equipos.filter(function (e) {
        // Con categoría (páginas de Retro/Shorts) se oculta el equipo que no
        // tiene nada publicado en ella; sin categoría se muestran todos.
        return (tipo === 'todos' || e.tipo === tipo) && (!cat || modelosDe(e, cat).length > 0);
      });
      // «populares»: primero los equipos con más modelos (la portada).
      if (box.dataset.orden === 'populares') {
        lista = lista.slice().sort(function (a, b) {
          return modelosDe(b, cat).length - modelosDe(a, cat).length || a.n.localeCompare(b.n, 'es');
        });
      }
      montarGrilla(box, lista, cat);
    });

    /* Tarjetas de categoría (portada): 4 escudos al azar entre los 10 equipos
       con más modelos de esa categoría; cambian en cada carga y no se repite
       ninguno entre tarjetas (la categoría más grande elige primero). */
    var escudosUsados = {};
    var totalDe = function (box) {
      return CAT.productos.filter(function (p) { return p.cat === box.dataset.escudos; }).length;
    };
    $$('[data-escudos]').sort(function (a, b) { return totalDe(b) - totalDe(a); }).forEach(function (box) {
      var cat = box.dataset.escudos;
      var elegidos = CAT.equipos
        .filter(function (e) { return tieneEscudo(e.id) && !escudosUsados[e.id] && modelosDe(e, cat).length > 0; })
        .sort(function (a, b) { return modelosDe(b, cat).length - modelosDe(a, cat).length; })
        .slice(0, 10)
        .sort(function () { return 0.5 - Math.random(); })
        .slice(0, 4);
      elegidos.forEach(function (e) { escudosUsados[e.id] = true; });
      box.innerHTML = elegidos.map(function (e) { return escudoImg(e.id, e.n, 64); }).join('');
    });

    /* Al volver desde una ficha (<categoría>.html?equipo=<id>) se abre ese equipo. */
    var equipoUrl = new URLSearchParams(location.search).get('equipo');
    if (equipoUrl) {
      var tarjetaUrl = $$('.tcard').filter(function (t) { return t.dataset.id === equipoUrl; })[0];
      if (tarjetaUrl) {
        tarjetaUrl.click();
        setTimeout(function () { tarjetaUrl.scrollIntoView({ block: 'start' }); }, 80);
      }
    }

    /* ================= CATÁLOGO ================= */
    var rejilla = document.getElementById('catalogo-grid');
    if (rejilla) {
      var buscador = document.getElementById('filtro-texto');
      var selEquipo = document.getElementById('filtro-equipo');
      var btnMas = document.getElementById('ver-mas');
      var cuenta = document.getElementById('cuenta-resultados');
      var vacio = document.getElementById('sin-resultados');
      var chips = $$('.chip');
      var filtro = 'all';
      var visibles = PASO;
      var resultado = [];

      // El selector de equipos se llena desde el catálogo
      if (selEquipo) {
        var grupos = [['seleccion', 'Selecciones'], ['club', 'Clubes']];
        selEquipo.innerHTML = '<option value="">Todos los equipos</option>' +
          grupos.map(function (g) {
            var ops = CAT.equipos.filter(function (e) { return e.tipo === g[0]; })
              .map(function (e) {
                return '<option value="' + e.id + '">' + esc(e.n) + ' (' + modelosDe(e).length + ')</option>';
              }).join('');
            return '<optgroup label="' + g[1] + '">' + ops + '</optgroup>';
          }).join('');
      }

      function calcular() {
        var q = sinTildes(buscador ? buscador.value.trim() : '');
        var eqId = selEquipo ? selEquipo.value : '';
        resultado = CAT.productos.filter(function (p) {
          if (filtro !== 'all' && p.cat !== filtro) return false;
          if (eqId && p.eq !== eqId) return false;
          if (q) {
            var e = PORID[p.eq];
            var texto = sinTildes(p.n + ' ' + (e ? e.n + ' ' + e.tipo : '') + ' ' + p.cat + ' ' + p.v);
            if (texto.indexOf(q) === -1) return false;
          }
          return true;
        });
      }

      function pintar() {
        var trozo = resultado.slice(0, visibles);
        rejilla.innerHTML = trozo.map(tarjetaProducto).join('');
        $$('.reveal', rejilla).forEach(function (el) { el.classList.add('is-in'); });

        if (cuenta) {
          cuenta.textContent = resultado.length +
            (resultado.length === 1 ? ' modelo' : ' modelos') +
            (resultado.length > trozo.length ? ' · mostrando ' + trozo.length : '');
        }
        if (btnMas) {
          btnMas.hidden = resultado.length <= visibles;
          btnMas.textContent = 'VER MÁS (' + Math.min(PASO, resultado.length - visibles) + ')';
        }
        if (vacio) {
          vacio.hidden = resultado.length > 0;
          var q = buscador ? buscador.value.trim() : '';
          var eco = document.getElementById('eco-busqueda');
          if (eco) eco.textContent = q || 'esa combinación';
          var waVacio = document.getElementById('wa-sin-resultados');
          if (waVacio) {
            waVacio.href = WA + encodeURIComponent(
              q ? 'Hola, busco esta referencia: ' + q + '. ¿La pueden conseguir?'
                : 'Hola, busco una referencia. ¿Me ayudan?'
            );
          }
        }
      }

      function refrescar(reiniciar) {
        if (reiniciar !== false) visibles = PASO;
        calcular();
        pintar();
      }

      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          filtro = chip.dataset.filter;
          chips.forEach(function (c) { c.classList.toggle('is-on', c === chip); });
          refrescar();
        });
      });

      if (selEquipo) selEquipo.addEventListener('change', function () { refrescar(); });

      if (buscador) {
        var t;
        buscador.addEventListener('input', function () {
          clearTimeout(t);
          t = setTimeout(function () { refrescar(); }, 160);
        });
      }

      if (btnMas) {
        btnMas.addEventListener('click', function () {
          visibles += PASO;
          pintar();
        });
      }

      // Búsqueda, equipo o categoría que llegan por la URL: catalogo.html?q=…&eq=…&cat=…
      var params = new URLSearchParams(location.search);
      if (params.get('q') && buscador) buscador.value = params.get('q');
      if (params.get('eq') && selEquipo) selEquipo.value = params.get('eq');
      var catUrl = params.get('cat');
      if (catUrl && chips.some(function (c) { return c.dataset.filter === catUrl; })) {
        filtro = catUrl;
        chips.forEach(function (c) { c.classList.toggle('is-on', c.dataset.filter === catUrl); });
      }
      refrescar();
    }

    /* ================= FICHA DE PRODUCTO ================= */
    var visor = $('.pdp-visor');
    if (visor) {
      // Galería: la miniatura cambia la foto grande
      var fotos = $$('.pdp-foto', visor);
      $$('.pdp-mini').forEach(function (mini) {
        mini.addEventListener('click', function () {
          var cara = mini.dataset.cara;
          $$('.pdp-mini').forEach(function (m) {
            var on = m === mini;
            m.classList.toggle('is-on', on);
            m.setAttribute('aria-selected', String(on));
          });
          fotos.forEach(function (f) { f.classList.toggle('is-on', f.dataset.cara === cara); });
        });
      });

      // Compra: la talla es obligatoria; nombre y dorsal son opcionales y se
      // confirman antes de habilitar el botón. Sin JS el enlace ya funciona.
      var pedir = document.getElementById('pdp-pedir');
      if (pedir) {
        var base = pedir.dataset.msg;
        var ayuda = document.getElementById('pdp-ayuda');
        var persOn = document.getElementById('pers-on');
        var persCampos = document.getElementById('pers-campos');
        var persNom = document.getElementById('pers-nombre');
        var persNum = document.getElementById('pers-num');
        var persOk = document.getElementById('pers-ok');
        var talla = '';

        var actualizar = function () {
          var pers = !!(persOn && persOn.checked);
          var nom = pers ? persNom.value.trim().replace(/\s+/g, ' ').toUpperCase() : '';
          var num = pers ? persNum.value : '';
          var falta = !talla ? 'Selecciona una talla para continuar.'
            : pers && !nom && !num ? 'Escribe el nombre o el dorsal.'
            : pers && !persOk.checked ? 'Confirma la ortografía para continuar.'
            : '';
          if (ayuda) ayuda.textContent = falta;
          if (falta) {
            pedir.removeAttribute('href');
            pedir.setAttribute('aria-disabled', 'true');
            return;
          }
          var partes = [];
          if (nom) partes.push('nombre ' + nom);
          if (num) partes.push('dorsal ' + num);
          pedir.href = WA + encodeURIComponent(
            base + ' Talla ' + talla + '.' +
            (partes.length ? ' Personalización: ' + partes.join(', ') + '.' : '') +
            ' ¿Está disponible?'
          );
          pedir.removeAttribute('aria-disabled');
        };

        $$('.talla').forEach(function (b) {
          b.addEventListener('click', function () {
            var mismo = b.classList.contains('is-on');
            $$('.talla').forEach(function (o) { o.classList.remove('is-on'); });
            talla = mismo ? '' : b.dataset.talla;
            if (!mismo) b.classList.add('is-on');
            actualizar();
          });
        });

        if (persOn) {
          persOn.addEventListener('change', function () {
            persCampos.hidden = !persOn.checked;
            actualizar();
          });
          // Si cambia el texto hay que volver a confirmarlo.
          persNom.addEventListener('input', function () {
            persNom.value = persNom.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]/g, '');
            persOk.checked = false;
            actualizar();
          });
          persNum.addEventListener('input', function () {
            persNum.value = persNum.value.replace(/\D/g, '').slice(0, 2);
            persOk.checked = false;
            actualizar();
          });
          persOk.addEventListener('change', actualizar);
        }
        actualizar();
      }
    }

    /* ---------- Rastrear pedido -> WhatsApp ---------- */
    var formRastreo = document.getElementById('form-rastreo');
    if (formRastreo) {
      formRastreo.addEventListener('submit', function (e) {
        e.preventDefault();
        var pedido = $('#pedido', formRastreo).value.trim();
        var nom = $('#nombre', formRastreo).value.trim();
        var msg = 'Hola, quiero saber el estado de mi pedido.'
                + (pedido ? ' Número o referencia: ' + pedido + '.' : '')
                + (nom ? ' Está a nombre de ' + nom + '.' : '');
        window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
      });
    }

    /* ---------- Reseñas ---------- */
    var box = document.getElementById('reviews');
    var vacioRev = document.getElementById('reviews-empty');
    if (box && REVIEWS.length) {
      box.innerHTML = REVIEWS.map(function (r) {
        return '<blockquote class="rev reveal"><p>' + esc(r.texto) + '</p>' +
               '<footer>' + esc(r.nombre) + (r.ciudad ? ' · ' + esc(r.ciudad) : '') + '</footer></blockquote>';
      }).join('');
      box.hidden = false;
      if (vacioRev) vacioRev.remove();
    }

    /* ---------- Reveal al entrar en pantalla ---------- */
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      els.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      els.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Un solo video reproduciéndose a la vez ---------- */
    var vids = $$('.clip video');
    vids.forEach(function (v) {
      v.addEventListener('play', function () {
        vids.forEach(function (o) { if (o !== v) o.pause(); });
      });
    });
  });
})();
