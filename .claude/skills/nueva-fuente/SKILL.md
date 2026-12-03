---
name: nueva-fuente
description: Sumar una fuente de datos o un paso nuevo al robot de xGol+ (un script en ops/ que completa data.json). Usar cuando pidan "agregá X datos", "traé Y de tal sitio" o un nuevo campo en los partidos.
---
1. Antes de nada: ¿la fuente permite uso comercial? Si es scraping de un sitio sin licencia, avisar y proponer una API con licencia (el producto se vende).
2. Ver un script parecido en `MAPA.md` (sección ops/) y leer SOLO ese (son de 2-10 KB). Copiar su forma:
   - `// qué hace` y `// Uso: node X.js (en la carpeta de trabajo, junto a data.json)`.
   - Lee y escribe `data.json` a su lado (`path.join(__dirname,'data.json')`), sin dependencias, con timeout en cada fetch.
   - Si algo falla, no tocar data.json o dejarlo válido.
3. Registrarlo en `ops/run-all.js`, en `steps` (completa) y/o en la lista `--rapida` si debe correr cada hora.
4. Mostrarlo en `index.html`: buscar en `MAPA.md` la función que dibuja esa parte, leer solo esas líneas y editar.
5. Prueba en `ops/test.js` si hay cálculo. Luego `node ops/run-all.js`, `node ops/test.js`, `node ops/mapa.js`.
6. Si la fuente pide clave: secreto de GitHub Actions (`${{ secrets.NOMBRE }}` en `actualizar.yml`), nunca en el repo.
