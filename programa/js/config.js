/* Configuración general. Aquí se cambian rutas y se añaden modos. */
window.FS = window.FS || {};

/* Carpeta de los .txt, relativa a programa/index.html */
FS.RUTA_TXT = "../txt/";

/* Para añadir un modo nuevo: una entrada aquí + su .txt + sus ejemplos en ejemplos.js.
   "culto" enlaza un modo con su variante (aparece un interruptor "Modo culto").
   "separador" es cómo se escribe la lista en el Modo editor:
     "coma"  -> palabra, palabra, palabra   (por defecto)
     "linea" -> una entrada por línea (para textos que pueden llevar comas) */
FS.MODOS = [
  { id: "palabra",     nombre: "Palabra",     archivo: "palabra.txt",     tecla: "1", culto: "palabra_culta" },
  { id: "concepto",    nombre: "Concepto",    archivo: "concepto.txt",    tecla: "2" },
  { id: "objeto",      nombre: "Objeto",      archivo: "objeto.txt",      tecla: "3" },
  { id: "terminacion", nombre: "Terminación", archivo: "terminacion.txt", tecla: "4" },
  { id: "emocion",     nombre: "Emoción",     archivo: "emocion.txt",     tecla: "5" },
  { id: "pregunta",    nombre: "Pregunta",    archivo: "pregunta.txt",    tecla: "6", separador: "linea" }
];

/* Listas que no son un modo del menú, sino variantes. Formato de línea: "palabra | significado" */
FS.EXTRA = [
  { id: "palabra_culta", nombre: "Palabra culta", archivo: "palabras-cultas.txt", conSignificado: true, separador: "linea" }
];

/* Atajo de teclado para activar/desactivar el modo culto (en modo Palabra) */
FS.TECLA_CULTO = "c";
