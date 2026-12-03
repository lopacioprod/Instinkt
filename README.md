# Freestyle · Generador

Generador de palabras, conceptos, objetos, terminaciones, emociones y preguntas para freestyle.
Pensado para ir rápido: se elige el modo, se pulsa **Generar** (o Espacio / Enter) y sale la siguiente entrada sin recargar nada.

## Estructura

```
programa/
  index.html
  imagenes/
    perfil.jpg       # foto del botón de perfil
  css/
    styles.css       # mismo styles.css que la otra app (sin cambios)
    generador.css    # estilos propios del generador
  js/
    config.js        # rutas y lista de modos
    ejemplos.js      # listas de emergencia si falta un .txt
    listas.js        # lectura de .txt y selección sin repetir
    interfaz.js      # menús, tema, perfil y ajuste automático del texto
    editor.js        # modo editor (ventana para reescribir las listas)
    app.js           # arranque y atajos de teclado
txt/
  palabra.txt  concepto.txt  objeto.txt
  terminacion.txt  emocion.txt  pregunta.txt
  palabras-cultas.txt   # modo culto: palabra | significado
```

## Móvil

- El texto se ajusta solo para caber en pantalla: una palabra nunca se parte en dos filas (se hace más pequeña hasta caber en una línea). Las frases largas, como las preguntas, solo se parten entre palabras.
- La zona de la palabra tiene tamaño fijo, así que el botón **Generar** no se mueve entre palabra y palabra y queda abajo, al alcance del pulgar.
- Se readapta al girar el móvil.
- El tema claro/oscuro usa la misma clave (`freestyle.tema`) que BattleTrack, así que si ambas viven en el mismo dominio de GitHub Pages comparten la preferencia.

## Perfil

El botón con tu usuario y foto está a la derecha del de ajustes y abre YouTube, Instagram y TikTok. Los enlaces están en `programa/index.html`, dentro de `#menu-perfil`.

## Modo culto

En el modo **Palabra** aparece el interruptor **Modo culto** encima del botón (o pulsa **C**). Con él activado, el botón pasa a "Generar palabra culta" y sale la palabra arriba con su significado debajo. Se acuerda de si lo dejaste activado.

Se alimenta de `txt/palabras-cultas.txt`, con una palabra por línea y el significado separado por `|`:

```
efímero | Que dura muy poco tiempo.
inefable | Que no se puede expresar con palabras.
```

Si cambias el nombre del archivo, edita `FS.EXTRA` en `programa/js/config.js`.

## Modo editor

En **Ajustes → Modo editor** se abre una ventana para reescribir cualquiera de las siete listas:

1. Elige la lista (las que ya has editado llevan una ✎).
2. Escribe las entradas y pulsa **Guardar cambios**.
3. La app usa tu lista al instante. No hay que recargar nada.

**Formato:** en Palabra, Concepto, Objeto, Terminación y Emoción se separan con coma y espacio: `palabra, palabra, palabra`. En **Pregunta** y **Palabra culta** va una entrada por línea, porque llevan comas dentro (la culta, con el formato `palabra | significado`). Los repetidos se eliminan solos y la lista no puede quedar vacía.

**Dónde se guarda:** la web no tiene servidor, así que tus listas se guardan en el navegador (`localStorage`), en ese dispositivo. Mandan sobre los `.txt` del repositorio. Para llevártelas a otro dispositivo o dejarlas fijas en el repo, usa **Descargar .txt** y sustituye el archivo de `txt/`. **Restaurar original** borra tu lista y vuelve al `.txt` del repo.

"Cargar archivos .txt" de Ajustes hace lo mismo que editar: sustituye la lista por el archivo.

## Formato de los .txt

- Una entrada por línea.
- Las líneas vacías y las que empiezan por `#` se ignoran.
- Los duplicados se eliminan solos.
- No se repite ninguna entrada hasta que han salido todas.

## Atajos

| Tecla | Acción |
|---|---|
| Espacio / Enter | Generar |
| 1 a 6 | Cambiar de modo |
| C | Activar / desactivar modo culto (en Palabra) |

## Ejecutarlo en local

Los navegadores bloquean la lectura de archivos al abrir el HTML con doble clic. Desde la raíz del repositorio:

```
python -m http.server 8000
```

y abre `http://localhost:8000/programa/`.

Si no quieres usar servidor, abre `programa/index.html`, entra en Ajustes (rueda de arriba a la izquierda) → **Cargar archivos .txt** y selecciona los que quieras a la vez. Se guardan en el navegador como listas propias.

## GitHub Pages

En *Settings → Pages* elige la rama y la carpeta raíz (`/`). La app quedará en `https://tu-usuario.github.io/tu-repo/programa/` y leerá `../txt/` sin cambiar nada.

## Añadir un modo

1. Añade una entrada en `programa/js/config.js`.
2. Crea su `.txt` en `txt/`.
3. (Opcional) Añade unos ejemplos en `programa/js/ejemplos.js`.
