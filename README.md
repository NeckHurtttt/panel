<div align="center">

# ⚽ xGol+ · Proyecciones de fútbol

**Panel de análisis estadístico: el resultado más probable de cada partido, marcadores en vivo y aprendizajes que mejoran con cada cierre.**

[![Ver el panel](https://img.shields.io/badge/▶_Ver_el_panel-rodrigocamach0.github.io%2Fpanel-3B1A8C?style=for-the-badge)](https://rodrigocamach0.github.io/panel/)
[![Actualizar panel](https://img.shields.io/github/actions/workflow/status/RodrigoCamach0/panel/actualizar.yml?style=for-the-badge&label=datos)](https://github.com/RodrigoCamach0/panel/actions/workflows/actualizar.yml)
![Node 22](https://img.shields.io/badge/Node-22-339933?style=for-the-badge&logo=node.js&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-ffd21f?style=for-the-badge)

<img src="ops/static/img/panel-escritorio.jpg" alt="xGol+ en escritorio" width="68%">&nbsp;
<img src="ops/static/img/panel-telefono.jpg" alt="xGol+ en el teléfono" width="24%">

</div>

> [!NOTE]
> xGol+ es una herramienta de análisis. **No es un servicio de apuestas** ni da garantías sobre ningún resultado.

## ✨ Qué hace

| | |
|---|---|
| 🎯 **Pronóstico por partido** | La variable de mayor probabilidad, con su explicación al tocar la tarjeta. |
| 🔒 **Pronóstico congelado** | Se fija antes del inicio, así la efectividad se mide de forma honesta. |
| 🔴 **En vivo** | Marcador y estadísticas del partido mientras se juega. |
| 🔎 **Investigación previa** | Tablas, forma reciente, árbitro, alineaciones, clima y estadísticas por equipo. |
| 📈 **Aprendizajes** | Cada cierre se califica y alimenta la efectividad por liga. |
| ⭐ **Mis ligas y zona horaria** | Cada uno ve sus ligas y sus horarios. |
| 📱 **App instalable** | PWA con caché: funciona con conexión lenta o cortada. |

## 🔄 Cómo se actualiza

Un robot en GitHub Actions ([`actualizar.yml`](.github/workflows/actualizar.yml)) mantiene los datos al día sin servidor propio:

| Cuándo (UTC) | Qué corre | Qué trae |
|---|---|---|
| Cada 3 horas | `node ops/run-all.js` | Tablas (FotMob), resultados y partidos nuevos (ESPN), enlaces, congelado, árbitros, alineaciones, forma, en vivo, clima y estadísticas |
| Cada hora, a los :30 | `node ops/run-all.js --rapida` | Marcadores, congelado, alineaciones y en vivo |

```mermaid
flowchart LR
  A[FotMob · ESPN · clima] --> B[ops/run-all.js]
  B --> C[(data.json)]
  C --> D[ops/test.js]
  D --> E[ops/build-web.js]
  E --> F[GitHub Pages]
```

Si un paso falla, se publica igual lo que quedó bien: `data.json` solo se reemplaza si sigue siendo JSON válido.

**Correrlo a mano:** pestaña **Actions** → **Actualizar panel** → **Run workflow**.

## 💻 Correrlo en tu computadora

Solo hace falta **Node 22** (sin dependencias que instalar).

```bash
git clone https://github.com/RodrigoCamach0/panel.git
cd panel
node ops/run-all.js        # actualiza data.json (o --rapida)
node ops/test.js           # prueba los cálculos
node ops/build-web.js      # arma la web en web/
node ops/make-icons.js     # íconos de la app en web/
npx serve web              # ábrelo en http://localhost:3000
```

La carpeta `web/` sirve tal cual en GitHub Pages, Netlify o Cloudflare Pages.

## 🗂️ Estructura

```
index.html           el panel (una sola página)
data.json            los datos (los escribe el robot)
ops/
├─ run-all.js        orquesta la actualización
├─ standings.js …    un script por fuente: tablas, ESPN, árbitros, alineaciones,
│                    forma, en vivo, clima, estadísticas
├─ test.js           pruebas de los cálculos
├─ build-web.js      separa HTML/CSS/JS, agrega PWA y service worker
├─ make-icons.js     íconos de la marca (brand.js)
├─ supabase*.sql     tablas de cuentas, aprendizajes compartidos y mensajes
└─ static/           presentación, privacidad, términos, efectividad e imágenes
```

## 🗄️ Supabase (opcional)

Las cuentas, los aprendizajes compartidos y el formulario «Escribinos» usan Supabase. Para montarlo en tu propio proyecto, pega cada `ops/supabase*.sql` en **SQL Editor → New query → Run** (se pueden correr más de una vez) y cambia `SB.url` y `SB.key` en `index.html`.

## 🤖 Trabajar con Claude Code

El repo trae lo necesario para seguirlo con Claude gastando pocos tokens:

- [`CLAUDE.md`](CLAUDE.md): reglas del proyecto y pendientes para la venta.
- [`MAPA.md`](MAPA.md): en qué línea está cada función de `index.html` (regenerar con `node ops/mapa.js`).
- `.claude/settings.json`: no deja leer `data.json` ni `web/` enteros.
- Skills: `/actualizar-panel`, `/nueva-fuente`, `/revisar-panel` y `/efectividad` (`node ops/efectividad.js`).

## 📬 Contacto

¿Una idea o un error? Usa el formulario **Escribinos** del panel o abre un [issue](https://github.com/RodrigoCamach0/panel/issues).
