/* Inicio v8 (2026-12-06) — se carga en <head> (la CSP no admite scripts en línea). Marca la página antes de pintarla:
   · html.anim-pre → lo que entra al llegar a cada diapositiva no se ve un instante antes de su entrada.
   · data-tema="claro" si el visitante eligió el tema claro (misma preferencia que el centro de control).
   La v8 ya no tiene intro (antes html.intro-pre). Si el JavaScript de movimiento no llegara, el CSS muestra todo a los 3 s. */
(function () {
  try {
    var r = document.documentElement;
    try { if (localStorage.getItem("tema-centro") === "claro") r.dataset.tema = "claro"; } catch (e) {}
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    r.classList.add("anim-pre");
  } catch (e) {}
})();
