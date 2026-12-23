// Se ejecuta antes de pintar para que los textos animados no parpadeen. Respeta lo que la
// persona eligió con el botón y, si no eligió, el ajuste de animaciones de su equipo.
(function () {
  var elegido
  try {
    elegido = localStorage.getItem("movimiento")
  } catch (e) {}
  if (elegido !== "si" && elegido !== "no") {
    elegido = matchMedia("(prefers-reduced-motion: reduce)").matches ? "no" : "si"
  }
  document.documentElement.dataset.movimiento = elegido
})()
