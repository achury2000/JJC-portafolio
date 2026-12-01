# JJC Technologies · Portafolio 2027 (presentación 3D interactiva)

Abre `index.html` con doble clic (Chrome/Edge) o en VS Code con Live Server. No requiere instalación ni internet.

## Controles
- ← → / Espacio / clic en la barra inferior: cambiar de diapositiva (con vuelo de cámara)
- Barra superior: secciones y las 8 líneas (puntos de colores)
- 1–9: elegir servicio en las diapositivas de línea
- N notas · O vista general · F pantalla completa · P modo automático (9 s)
- Móvil: deslizar; también funciona con `#numero` en la URL

## Estructura
- `js/data.js` – 8 líneas y 32 servicios (extraídos del PPTX). Edita aquí textos y servicios.
- `js/deck.js` – contenido de diapositivas, `CONTACTO` (rellena tus datos de contacto) y `POSES` (cámara por diapositiva).
- `js/world.js` – mundo 3D (three.js r149 local).
- `css/style.css` – estilos y colores; `assets/fonts` – tipografías locales.

## Notas
- El PPTX no trae datos de contacto ni logo en imagen: la marca es texto; completa `CONTACTO` en deck.js.
- Se usan Inter/Bricolage en lugar de Aptos.
- "Encuentra tu línea" es una guía orientativa propia, no parte del PPTX.
