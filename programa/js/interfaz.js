/* Todo lo que toca el DOM. */
(function (FS) {
  const $ = id => document.getElementById(id);
  const UI = {};

  /* ---------- Tema claro / oscuro (misma clave que BattleTrack) ---------- */
  UI.iniciarTema = function () {
    const boton = $("tema-toggle");
    const aplicar = tema => {
      document.documentElement.dataset.tema = tema;
      boton.setAttribute("aria-checked", String(tema === "oscuro"));
      try { localStorage.setItem("freestyle.tema", tema); } catch (e) {}
    };
    aplicar(document.documentElement.dataset.tema || "oscuro");
    boton.addEventListener("click", () =>
      aplicar(document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro"));
  };

  /* ---------- Menús de clic: ajustes y perfil ---------- */
  const MENUS = [["ajustes-boton", "menu-ajustes"], ["perfil-boton", "menu-perfil"]];

  function abrirMenu(idBoton, idMenu, abierto) {
    $(idMenu).hidden = !abierto;
    $(idBoton).setAttribute("aria-expanded", String(abierto));
  }

  function cerrarMenus() {
    MENUS.forEach(([b, m]) => abrirMenu(b, m, false));
  }

  UI.cerrarMenus = cerrarMenus;

  UI.iniciarMenus = function (alElegirArchivos) {
    MENUS.forEach(([b, m]) => {
      $(b).addEventListener("click", () => {
        const abrir = $(m).hidden;
        cerrarMenus();
        abrirMenu(b, m, abrir);
      });
    });
    document.addEventListener("click", e => {
      if (!e.target.closest(".ajustes, .perfil")) cerrarMenus();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarMenus(); });

    $("archivos").addEventListener("change", async e => {
      await alElegirArchivos(Array.from(e.target.files));
      e.target.value = "";
      cerrarMenus();
    });
  };

  /* ---------- Selector de modos (hover / toque) ---------- */
  UI.construirModos = function (alElegir) {
    const lista = $("lista-modos"), cont = $("modos");
    lista.innerHTML = "";
    FS.MODOS.forEach(m => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "menu-item";
      b.dataset.id = m.id;
      b.innerHTML = `<span>${m.nombre}</span><span class="menu-flecha">${m.tecla}</span>`;
      b.addEventListener("click", () => {
        alElegir(m);
        cont.classList.add("replegado");
        b.blur();
      });
      li.appendChild(b);
      lista.appendChild(li);
    });
    cont.addEventListener("mouseleave", () => cont.classList.remove("replegado"));
    $("modos-boton").addEventListener("click", () => cont.classList.remove("replegado"));
  };

  /* modo: el del menú. vista: lo que se muestra (el mismo modo o su variante culta). */
  UI.marcarModo = function (modo, vista) {
    $("modo-actual").textContent = modo.nombre;
    $("generar").textContent = "Generar " + vista.nombre.toLowerCase();
    document.title = "Freestyle · " + vista.nombre;
    document.querySelectorAll("#lista-modos .menu-item").forEach(b =>
      b.setAttribute("aria-current", String(b.dataset.id === modo.id)));
    UI.mostrar(vista.nombre, false, "");
  };

  /* ---------- Interruptor "Modo culto" ---------- */
  UI.iniciarCulto = function (alCambiar) {
    const b = $("culto");
    b.addEventListener("click", () => {
      alCambiar(b.getAttribute("aria-checked") !== "true");
      b.blur(); // para que Espacio/Enter sigan generando
    });
  };

  /* visible: el modo actual tiene variante culta; activo: está encendida */
  UI.estadoCulto = function (visible, activo) {
    const b = $("culto");
    b.hidden = !visible;
    b.setAttribute("aria-checked", String(visible && activo));
    const conSignificado = visible && activo;
    $("zona-significado").hidden = !conSignificado;
    $("pantalla-caja").classList.toggle("con-significado", conSignificado);
  };

  /* ---------- Pantalla principal ---------- */

  /* Calcula el tamaño de letra más grande con el que el texto cabe en su zona.
     - Título: una palabra suelta nunca se parte (se encoge hasta caber en una línea).
       Una frase se deja en una línea si queda legible; si no, se parte SOLO entre palabras.
     - Significado: siempre puede ocupar varias líneas (siempreParte). */
  const LINEA_LEGIBLE = 30;

  function ajustarTexto(el, zona, opc) {
    const ancho = zona.clientWidth, alto = zona.clientHeight;
    if (!ancho || !alto || !el.textContent) return;

    const maxPx = Math.max(opc.min, Math.min(opc.max, alto * 0.9));
    const cabe = (px, enUnaLinea) => {
      el.style.whiteSpace = enUnaLinea ? "nowrap" : "normal";
      el.style.fontSize = px + "px";
      return el.scrollWidth <= ancho && el.offsetHeight <= alto;
    };
    const mejorTamano = enUnaLinea => {
      if (cabe(maxPx, enUnaLinea)) return maxPx;
      let lo = opc.min, hi = maxPx;
      for (let i = 0; i < 12; i++) {
        const medio = (lo + hi) / 2;
        if (cabe(medio, enUnaLinea)) lo = medio; else hi = medio;
      }
      return lo;
    };

    let usarLinea, px;
    if (opc.siempreParte) {
      usarLinea = false;
      px = mejorTamano(false);
    } else {
      const esFrase = /\s/.test(el.textContent.trim());
      const enLinea = mejorTamano(true);
      usarLinea = true; px = enLinea;
      if (esFrase && enLinea < LINEA_LEGIBLE * 1.35) {
        const partido = mejorTamano(false);
        if (partido > enLinea * 1.35) { usarLinea = false; px = partido; }
      }
    }
    el.style.whiteSpace = usarLinea ? "nowrap" : "normal";
    el.style.fontSize = Math.floor(px) + "px";
  }

  UI.ajustar = function () {
    ajustarTexto($("pantalla"), $("zona-palabra"), { max: 200, min: 18 });
    if (!$("zona-significado").hidden) {
      ajustarTexto($("significado"), $("zona-significado"), { max: 30, min: 13, siempreParte: true });
    }
  };

  UI.mostrar = function (texto, esResultado, significado) {
    const p = $("pantalla");
    p.textContent = texto;
    $("significado").textContent = significado || "";
    UI.ajustar();
    p.classList.remove("listo");
    if (esResultado) {
      void p.offsetWidth; // reinicia la animación
      p.classList.add("listo");
    }
  };

  /* Reajusta si cambia el tamaño de pantalla, se gira el móvil o terminan de cargar las fuentes */
  UI.vigilarTamano = function () {
    const caja = $("pantalla-caja");
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(UI.ajustar);
      ro.observe(caja);
      ro.observe($("zona-palabra"));
    }
    else window.addEventListener("resize", UI.ajustar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(UI.ajustar);
  };

  UI.estado = function (texto) { $("estado").textContent = texto; };

  UI.alGenerar = function (fn) { $("generar").addEventListener("click", fn); };

  window.FS.UI = UI;
})(window.FS);
