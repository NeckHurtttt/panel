---
name: revisar-panel
description: Ver cómo se ve el panel xGol+ en computadora y teléfono y revisar diseño, contraste y errores de consola. Usar cuando pidan "fijate cómo se ve", "capturas", "revisá el diseño" o antes de mostrarlo a un cliente.
---
1. `node ops/build-web.js && node ops/make-icons.js` y servir `web/` (`npx -y serve web -l 3000` en segundo plano).
2. Con el navegador (Playwright): abrir http://localhost:3000 en 1366×800 y en 390×844; una captura de cada uno (no más, gastan tokens).
3. Leer los errores de consola.
4. Revisar: tarjetas legibles, contraste del texto sobre violeta #3B1A8C, botones de ≥44 px en el teléfono, nada cortado a los costados, colores de `ops/brand.js`.
5. Si hay que tocar estilos: el CSS está entre `<style>` y `</style>` (líneas en `MAPA.md`); buscar con `grep -n "selector" index.html | cut -c1-300`.
6. Responder con una lista corta de problemas por orden de gravedad; arreglar solo lo que pidan.
