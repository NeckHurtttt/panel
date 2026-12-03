---
name: efectividad
description: Calcular y explicar cuánto acierta xGol+ (ganador, ambos marcan, más de 2,5) por liga, a partir de los pronósticos congelados. Usar cuando pregunten "cuánto acierta", "efectividad", "qué liga va mejor" o para textos de venta.
---
1. `git pull --rebase -q` y luego `node ops/efectividad.js` (con `--min N` para esconder ligas con pocos partidos). No leer data.json.
2. Contestar con la tabla y una frase. Con menos de ~300 partidos, decir que la cifra todavía se mueve.
3. Para textos de venta: nunca "ganá plata" ni "aciertos garantizados"; usar "en N partidos congelados acertó X %", con fecha.
4. Si piden otra métrica (p. ej. por mes o marcador exacto), agregarla en `ops/efectividad.js`, no calcularla a mano.
