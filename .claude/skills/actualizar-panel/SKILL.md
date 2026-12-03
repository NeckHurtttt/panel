---
name: actualizar-panel
description: Actualizar los datos del panel xGol+ y armar la web para probarla. Usar cuando pidan "actualizá los datos", "corré el robot", "probá que ande" o después de cambiar index.html u ops/.
---
1. `git pull --rebase -q` (el bot sube data.json cada hora).
2. Datos: `node ops/run-all.js --rapida` (o sin `--rapida` si piden todo). Mostrar solo las líneas con `FALLÓ`.
3. `node ops/test.js` → si falla, arreglar antes de seguir.
4. `node ops/build-web.js && node ops/make-icons.js` → la web queda en `web/`.
5. Para verla: `npx -y serve web -l 3000` en segundo plano; usar /revisar-panel si piden capturas.
6. No commitear `data.json` a mano: lo hace el robot. Responder en 2-3 líneas: qué falló y qué quedó.
