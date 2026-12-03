/* Arranque y lógica principal. */
(function (FS) {
  let modoActual = FS.MODOS[0];
  let culto = false; // "Modo culto" encendido

  try { culto = localStorage.getItem("fs_culto") === "1"; } catch (e) {}

  /* Lo que se está usando ahora: el modo, o su variante culta si está activada */
  function vista() {
    if (modoActual.culto && culto) return FS.EXTRA.find(e => e.id === modoActual.culto);
    return modoActual;
  }

  function actualizarEstado() {
    const v = vista();
    const { total, origen } = FS.Listas.info(v.id);
    if (origen === "txt") FS.UI.estado(`${total} entradas · ${v.archivo}`);
    else if (origen === "personalizado") FS.UI.estado(`${total} entradas · ${v.archivo} (lista propia ✎)`);
    else FS.UI.estado(`No se encontró ${v.archivo}: usando ejemplos`);
  }

  function elegirModo(modo) {
    modoActual = modo;
    FS.UI.estadoCulto(!!modo.culto, culto);
    FS.UI.marcarModo(modo, vista());
    actualizarEstado();
  }

  function cambiarCulto(activo) {
    culto = activo;
    try { localStorage.setItem("fs_culto", activo ? "1" : "0"); } catch (e) {}
    elegirModo(modoActual);
  }

  function generar() {
    const v = vista();
    const linea = FS.Listas.siguiente(v.id);
    if (v.conSignificado) {
      const { palabra, significado } = FS.Listas.separar(linea);
      FS.UI.mostrar(palabra, true, significado);
    } else {
      FS.UI.mostrar(linea, true, "");
    }
  }

  async function cargarArchivos(archivos) {
    const hechos = await FS.Listas.cargarManual(archivos);
    actualizarEstado();
    if (hechos.length) FS.UI.estado(`Cargado: ${hechos.join(", ")}`);
  }

  async function iniciar() {
    FS.UI.iniciarTema();
    FS.UI.iniciarMenus(cargarArchivos);
    FS.UI.vigilarTamano();
    FS.UI.iniciarCulto(cambiarCulto);
    FS.Editor.iniciar({ alCambiar: actualizarEstado });
    document.getElementById("abrir-editor").addEventListener("click", () => {
      FS.UI.cerrarMenus();
      FS.Editor.abrir(vista().id);
    });
    await FS.Listas.cargarTodas();
    FS.UI.construirModos(elegirModo);
    FS.UI.alGenerar(generar);
    elegirModo(FS.MODOS[0]);

    /* Atajos: Espacio / Enter generan, 1-6 cambian de modo, C alterna el modo culto */
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || FS.Editor.abierto()) return;
      if (e.target.closest("input, select, textarea")) return;
      if (e.code === "Space" || e.code === "Enter") {
        // sobre un botón o enlace, Espacio/Enter ya hacen su acción nativa
        if (e.target.closest("button, a, label")) return;
        e.preventDefault(); generar(); return;
      }
      if (e.key.toLowerCase() === FS.TECLA_CULTO && modoActual.culto) { cambiarCulto(!culto); return; }
      const modo = FS.MODOS.find(m => m.tecla === e.key);
      if (modo) elegirModo(modo);
    });
  }

  iniciar();
})(window.FS);
