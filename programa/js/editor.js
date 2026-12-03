/* Modo editor: ventana para reescribir las listas. Se guardan en el navegador (localStorage). */
(function (FS) {
  const $ = id => document.getElementById(id);
  const Editor = {};

  let idActual = null;      // lista que se está editando
  let sep = "coma";         // "coma" | "linea" para la lista actual
  let sucio = false;        // hay cambios sin guardar
  let alCambiar = () => {}; // aviso a la app cuando se guarda o restaura
  let previoFoco = null;
  let temporizador = null;

  const lista = id => FS.Listas.todas().find(m => m.id === id);
  const ORIGEN = { txt: "original (.txt)", personalizado: "personalizada", ejemplo: "de ejemplo" };

  /* Si alguna entrada lleva comas, esa lista se edita una por línea para no romperla */
  function separadorPara(id, items) {
    return lista(id).separador === "linea" || items.some(i => i.includes(",")) ? "linea" : "coma";
  }

  function textoAyuda(id) {
    if (sep === "coma") return "Separa cada entrada con coma y espacio: palabra, palabra, palabra";
    if (lista(id).conSignificado) return "Una por línea, con el formato: palabra | significado";
    return "Una entrada por línea (esta lista puede llevar comas dentro de cada entrada).";
  }

  function limpiarMensajes() {
    $("editor-estado").textContent = "";
    $("editor-error").textContent = "";
  }

  function pintarOpciones() {
    const sel = $("editor-lista");
    sel.innerHTML = "";
    FS.Listas.todas().forEach(m => {
      const o = document.createElement("option");
      o.value = m.id;
      o.textContent = m.nombre + (FS.Listas.info(m.id).origen === "personalizado" ? "  ✎" : "");
      sel.appendChild(o);
    });
    sel.value = idActual;
  }

  function contar() {
    const texto = $("editor-texto").value;
    const brutos = (sep === "linea" ? texto.split(/\r?\n/) : texto.split(/,|\r?\n/))
      .map(t => t.trim()).filter(Boolean).length;
    const items = FS.Listas.textoAItems(texto, sep);
    let info = `${items.length} entradas`;
    const rep = brutos - items.length;
    if (rep > 0) info += rep === 1 ? " · 1 repetida se ignorará" : ` · ${rep} repetidas se ignorarán`;
    if (lista(idActual).conSignificado) {
      const sinSig = items.filter(i => !i.includes("|")).length;
      if (sinSig) info += ` · ${sinSig} sin significado`;
    }
    info += ` · lista ${ORIGEN[FS.Listas.info(idActual).origen]}`;
    $("editor-info").textContent = info;
    $("editor-restaurar").disabled = FS.Listas.info(idActual).origen !== "personalizado";
  }

  function mostrarLista(id) {
    idActual = id;
    const items = FS.Listas.items(id);
    sep = separadorPara(id, items);
    $("editor-texto").value = FS.Listas.itemsATexto(items, sep);
    $("editor-ayuda").textContent = textoAyuda(id);
    $("editor-lista").value = id;
    sucio = false;
    limpiarMensajes();
    contar();
  }

  function leerItems() {
    return FS.Listas.textoAItems($("editor-texto").value, sep);
  }

  /* ---------- Acciones ---------- */
  function guardar() {
    limpiarMensajes();
    const items = leerItems();
    if (!items.length) { $("editor-error").textContent = "La lista no puede quedar vacía."; return; }
    const ok = FS.Listas.guardarPersonalizada(idActual, items);
    $("editor-texto").value = FS.Listas.itemsATexto(items, sep); // la deja ordenada y sin repetidos
    sucio = false;
    pintarOpciones();
    contar();
    if (ok) $("editor-estado").textContent = `Guardado ✓ ${items.length} entradas`;
    else $("editor-error").textContent = "Este navegador no permite guardar (¿modo privado?). Los cambios valen hasta cerrar la página.";
    alCambiar();
  }

  function descargar() {
    limpiarMensajes();
    const items = leerItems();
    if (!items.length) { $("editor-error").textContent = "No hay nada que descargar."; return; }
    const blob = new Blob([items.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = lista(idActual).archivo;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function reiniciarBotonRestaurar() {
    const b = $("editor-restaurar");
    clearTimeout(temporizador);
    delete b.dataset.confirmar;
    b.textContent = "Restaurar original";
  }

  async function restaurar() {
    const b = $("editor-restaurar");
    if (!b.dataset.confirmar) {
      b.dataset.confirmar = "1";
      b.textContent = "Pulsa otra vez para restaurar";
      temporizador = setTimeout(reiniciarBotonRestaurar, 4000);
      return;
    }
    reiniciarBotonRestaurar();
    await FS.Listas.restaurar(idActual);
    const origen = FS.Listas.info(idActual).origen;
    mostrarLista(idActual);
    pintarOpciones();
    if (origen === "txt") $("editor-estado").textContent = "Restaurada la lista original (.txt).";
    else $("editor-error").textContent = "No se pudo leer el .txt original: se usan los ejemplos.";
    alCambiar();
  }

  /* ---------- Abrir / cerrar ---------- */
  const confirmarDescarte = () =>
    !sucio || window.confirm("Tienes cambios sin guardar. ¿Descartarlos?");

  Editor.abierto = () => !$("editor").hidden;

  Editor.abrir = function (id) {
    previoFoco = document.activeElement;
    idActual = id || FS.MODOS[0].id;
    pintarOpciones();
    mostrarLista(idActual);
    $("editor").hidden = false;
    document.body.style.overflow = "hidden";
    $("editor-lista").focus();
  };

  Editor.cerrar = function () {
    if (!confirmarDescarte()) return;
    reiniciarBotonRestaurar();
    $("editor").hidden = true;
    document.body.style.overflow = "";
    if (previoFoco && previoFoco.focus) previoFoco.focus();
  };

  Editor.iniciar = function (opciones) {
    alCambiar = opciones.alCambiar || alCambiar;

    $("editor-lista").addEventListener("change", e => {
      if (!confirmarDescarte()) { e.target.value = idActual; return; }
      mostrarLista(e.target.value);
    });
    $("editor-texto").addEventListener("input", () => {
      sucio = true;
      $("editor-estado").textContent = "";
      contar();
    });
    $("editor-guardar").addEventListener("click", guardar);
    $("editor-descargar").addEventListener("click", descargar);
    $("editor-restaurar").addEventListener("click", restaurar);
    $("editor-cerrar").addEventListener("click", Editor.cerrar);

    document.addEventListener("keydown", e => {
      if (!Editor.abierto()) return;
      if (e.key === "Escape") { Editor.cerrar(); return; }
      if (e.key === "Tab") { // mantiene el foco dentro de la ventana
        const f = Array.from($("editor").querySelectorAll("select, textarea, button:not(:disabled)"));
        const primero = f[0], ultimo = f[f.length - 1];
        if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      }
    });
  };

  FS.Editor = Editor;
})(window.FS);
