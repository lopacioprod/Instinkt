/* Datos: carga de listas, edición propia y selección aleatoria sin repetir.

   Prioridad de cada lista:
     1. "personalizado": la que el usuario guardó (Modo editor o Cargar .txt). Vive en el navegador.
     2. "txt":           el archivo de la carpeta txt/.
     3. "ejemplo":       las listas de emergencia de ejemplos.js. */
(function (FS) {
  const todas = () => FS.MODOS.concat(FS.EXTRA || []);
  const datos = {}; // id -> { items, origen, bolsa, ultimo }
  const CLAVE = id => "fs_custom_" + id;

  /* Quita repetidos sin distinguir mayúsculas (se queda con la primera) */
  function unicos(lista) {
    const vistos = new Set();
    return lista.filter(x => {
      const k = x.toLowerCase();
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }

  /* Formato de los archivos .txt: una entrada por línea; se ignoran vacías y las que empiezan por # */
  function parsear(texto) {
    return unicos(texto.replace(/^\uFEFF/, "").split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l && !l.startsWith("#")));
  }

  /* Formato del editor: "coma" -> a, b, c   |   "linea" -> una por línea */
  function textoAItems(texto, sep) {
    const trozos = sep === "linea" ? texto.split(/\r?\n/) : texto.split(/,|\r?\n/);
    return unicos(trozos.map(t => t.trim().replace(/\s+/g, " ")).filter(Boolean));
  }

  function itemsATexto(items, sep) {
    return items.join(sep === "linea" ? "\n" : ", ");
  }

  function barajar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function poner(id, items, origen) {
    datos[id] = { items, origen, bolsa: [], ultimo: null };
  }

  function leerPersonalizada(id) {
    try {
      const g = localStorage.getItem(CLAVE(id));
      const lista = g ? JSON.parse(g) : null;
      return Array.isArray(lista) && lista.length ? lista : null;
    } catch (e) { return null; }
  }

  async function cargarModo(modo) {
    const propia = leerPersonalizada(modo.id);
    if (propia) { poner(modo.id, propia, "personalizado"); return; }

    try {
      const r = await fetch(FS.RUTA_TXT + modo.archivo, { cache: "no-store" });
      if (!r.ok) throw new Error("no encontrado");
      const items = parsear(await r.text());
      if (!items.length) throw new Error("vacío");
      poner(modo.id, items, "txt");
    } catch (e) {
      poner(modo.id, FS.EJEMPLOS[modo.id], "ejemplo");
    }
  }

  /* Guarda una lista propia en el navegador. Devuelve false si el navegador no deja guardar. */
  function guardarPersonalizada(id, items) {
    let ok = true;
    try { localStorage.setItem(CLAVE(id), JSON.stringify(items)); } catch (e) { ok = false; }
    poner(id, items, "personalizado");
    return ok;
  }

  FS.Listas = {
    todas,
    textoAItems,
    itemsATexto,
    guardarPersonalizada,

    cargarTodas() {
      return Promise.all(todas().map(cargarModo));
    },

    /* Cargar .txt a mano: pasan a ser la lista propia (sirve también si se abre sin servidor) */
    async cargarManual(archivos) {
      const actualizados = [];
      for (const archivo of archivos) {
        const modo = todas().find(m => m.archivo === archivo.name.toLowerCase());
        if (!modo) continue;
        const items = parsear(await archivo.text());
        if (!items.length) continue;
        guardarPersonalizada(modo.id, items);
        actualizados.push(modo.nombre);
      }
      return actualizados;
    },

    /* Borra la lista propia y vuelve al .txt original */
    async restaurar(id) {
      try { localStorage.removeItem(CLAVE(id)); } catch (e) {}
      await cargarModo(todas().find(m => m.id === id));
    },

    /* Siguiente entrada: no repite ninguna hasta haber salido todas */
    siguiente(id) {
      const d = datos[id];
      if (!d.bolsa.length) {
        d.bolsa = barajar(d.items);
        // evita que la última de la ronda anterior abra la siguiente
        if (d.bolsa.length > 1 && d.bolsa[d.bolsa.length - 1] === d.ultimo) d.bolsa.reverse();
      }
      d.ultimo = d.bolsa.pop();
      return d.ultimo;
    },

    /* "palabra | significado" -> { palabra, significado } (el significado puede faltar) */
    separar(linea) {
      const i = linea.indexOf("|");
      if (i < 0) return { palabra: linea.trim(), significado: "" };
      return { palabra: linea.slice(0, i).trim(), significado: linea.slice(i + 1).trim() };
    },

    items(id) { return datos[id].items.slice(); },

    info(id) {
      const d = datos[id];
      return { total: d.items.length, origen: d.origen };
    }
  };
})(window.FS);
