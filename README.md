# xGol+ · Proyecciones de fútbol

Panel de análisis estadístico y proyecciones deportivas: variable de mayor probabilidad de cada partido, marcadores en vivo, investigación previa, estadísticas esperadas y aprendizajes que mejoran con cada cierre. No es un servicio de apuestas.

## Cómo se actualiza

GitHub Actions corre `.github/workflows/actualizar.yml`:

- **Cada 3 horas**, la actualización completa (`node ops/run-all.js`): tablas de FotMob, resultados y partidos nuevos de ESPN, enlaces a FotMob, congelado de pronósticos, árbitros, alineaciones, forma, estadísticas en vivo, clima y estadísticas por equipo.
- **Cada hora**, la rápida (`node ops/run-all.js --rapida`): marcadores, congelado, alineaciones y en vivo.

Después guarda `data.json` en el repositorio, corre las pruebas (`node ops/test.js`), arma la carpeta `web/` (`node ops/build-web.js`) y la publica en GitHub Pages.

Para correrla a mano: pestaña **Actions** → **Actualizar panel** → **Run workflow**.

## Archivos

- `index.html`: el panel.
- `data.json`: los datos (los actualiza el robot).
- `ops/`: scripts de actualización, pruebas, armado de la web y archivos fijos (`ops/static`: página de presentación e imágenes).
