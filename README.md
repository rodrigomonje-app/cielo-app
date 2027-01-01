# Cielo

App web para saber qué hay en el cielo: apuntas el teléfono, o arrastras el cielo con el dedo, y muestra estrellas, constelaciones, planetas, Luna, Sol, lluvias de estrellas y eclipses. También puede mostrarlo sobre la cámara. Funciona sin señal y nada sale de tu equipo: la imagen de la cámara no se graba ni se envía.

**Límites:** trae las 728 estrellas del catálogo de Trail Sense, las más notorias, no todas las que se ven en un cielo muy oscuro. La Vía Láctea es una ilustración. No muestra satélites. La precisión de «Apuntar» depende de la brújula del teléfono. «Apuntar» y el uso sin señal necesitan que la app se abra desde una dirección https.

Se instala desde el menú del navegador y se actualiza sola: `publicar-senderos.ps1` pone la versión en `sw.js` y cada teléfono baja la nueva al abrir la app.

Pruebas: abrir `pruebas.html` desde un servidor local (`servidor\probar-local.ps1`, luego http://localhost:8765/Cielo/pruebas.html).

## Créditos

- Estrellas, constelaciones y datos de lluvias de meteoros: [sol](https://github.com/kylecorry31/sol), la librería de [Trail Sense](https://github.com/kylecorry31/Trail-Sense), © Kyle Corry, licencia MIT (abajo). Se extrajeron del APK compilado desde su código. Los cálculos y la interfaz se escribieron de nuevo.
- Posiciones: J. Meeus, *Astronomical Algorithms* (Sol y Luna) y elementos orbitales aproximados de JPL (planetas).

### Licencia MIT de Trail Sense y sol

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
