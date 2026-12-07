/* Inicio v8 «Lanzamiento» (2026-12-06) — MOVIMIENTO. Los datos en vivo están en inicio.js (evento «estado-lab»).
   Sin librerías nuevas (la v7 usaba GSAP; aquí basta CSS + requestAnimationFrame). Pedido del usuario: nada atado a la rueda.
   · Diapositivas: cuando una cruza la línea media de la pantalla recibe .activa (y .vista para siempre): su contenido .entra se arma.
     El menú marca la sección (aria-current) según el grupo de la diapositiva.
   · Héroe: redes de nodos (red-nodos.js) con el estado real; electrocardiograma que late; reloj de Lima.
   · Producto: pestañas de las 5 capas; la red cambia de escena con cada una y avanzan solas cada 7 s mientras la diapositiva está a la
     vista (se detienen al tocarlas o al pasar el puntero).
   · Prueba de fuego: demostración automática al llegar (latido → corte → cronómetro hasta 9,63 → fases), con botón «Repetir».
   Con «reducir movimiento» no se anima nada: se ven los estados finales del HTML. */
(() => {
  "use strict";
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const coma = (v, d = 2) => v.toFixed(d).replace(".", ",");
  document.documentElement.classList.add("js-listo");

  /* ------------------------------------------------------------------ electrocardiograma */
  function ecg(ancho, base, alto, latidos, plano) {
    const L = ancho / latidos, d = [`M0 ${base}`];
    for (let i = 0; i < latidos; i++) {
      const x0 = i * L, mitad = (x0 + L * 0.5) / ancho;
      if (plano && mitad > plano[0] && mitad < plano[1]) { d.push(`L${x0 + L} ${base}`); continue; }
      const p = (f, y) => d.push(`L${(x0 + L * f).toFixed(1)} ${(base - y * alto).toFixed(1)}`);
      p(0.30, 0); p(0.36, 0.08); p(0.42, 0); p(0.46, 0); p(0.48, -0.12); p(0.51, 1); p(0.54, -0.32); p(0.57, 0); p(0.66, 0); p(0.74, 0.18); p(0.82, 0); p(1, 0);
    }
    return d.join(" ");
  }
  const dHeroe = ecg(600, 62, 50, 4);
  $$("#ecg-heroe .ecg-traza, #ecg-heroe .ecg-viajero").forEach((p) => p.setAttribute("d", dHeroe));
  const trazaPrueba = $("#ecg-prueba .ecg-traza");
  trazaPrueba?.setAttribute("d", ecg(2400, 120, 92, 14, [0.36, 0.70]));

  // un «viajero» brillante recorre el latido del héroe (dasharray animado; solo mientras el héroe está activo)
  const viajero = $("#ecg-heroe .ecg-viajero");
  let largoV = 0;
  if (viajero && !reducido) { try { largoV = viajero.getTotalLength(); } catch (e) {} }

  /* ------------------------------------------------------------------ redes de nodos */
  const redes = {
    heroe: window.RedNodos?.montar($("#red-heroe"), { intro: !reducido, fondo: false, ip: false, zoom: innerWidth < 600 ? 1.05 : 1.15, giro: 0.05, parallax: true, subir: 2 }),
    capas: window.RedNodos?.montar($("#red-historia"), { ip: false, zoom: 1.1, subir: 4 }),
    mini: window.RedNodos?.montar($("#red-mini"), { ip: false, etiquetas: false, zoom: 1.08, giro: 0.12 }),
  };

  /* ------------------------------------------------------------------ estado en vivo (lo publica inicio.js) */
  const cpuSerie = [];
  const SIM = { maquinas: Object.fromEntries(["almacen", "nodo1", "nodo2", "cliente", "web-dmz"].map((n) => [n, { on: true, nivel: "ok" }])), vip: true };
  const vActivo = $(".v-activo"), nodoActivo = $("#nodo-activo"), nodoActivoEt = $("#nodo-activo-et");
  document.addEventListener("estado-lab", (e) => {
    const d = e.detail;
    redes.heroe?.estado(d.sim ? SIM : { maquinas: d.maquinas, vip: d.vip });
    redes.capas?.estado({ maquinas: d.maquinas, vip: d.vip }); redes.mini?.estado({ maquinas: d.maquinas, vip: d.vip });
    const sim = $("#sim-heroe"); if (sim) sim.hidden = !d.sim;
    $(".v-red")?.classList.toggle("sim", !!d.sim);
    const caido = !d.sim && (d.vip === false || d.encendidas === 0);
    $(".heroe-ecg")?.classList.toggle("caido", caido);
    $(".heroe-ecg")?.classList.toggle("sim", !!d.sim);
    const rot = $(".ecg-rotulo");
    if (rot) rot.textContent = d.sim ? "simulación · sin laboratorio" : caido ? "sin latido · el portal no responde" : "Corosync · en vivo";
    if (vActivo) {
      const publica = document.documentElement.dataset.edicion === "publica";
      const [est, val, et] = d.sim ? ["sim", "nodo1", publica ? "simulado: el clúster corre en la laptop del equipo" : "simulado: el laboratorio no está encendido"]
        : d.activo ? ["ok", d.activo, "atiende el portal ahora"]
        : d.maquinas.nodo1?.on === false && d.maquinas.nodo2?.on === false ? ["mal", "ninguno", "los dos nodos están apagados"]
        : d.maquinas.nodo1?.on == null ? ["", "—", "leyendo el clúster…"] : ["buscando", "buscando…", "el clúster está moviendo el servicio"];
      vActivo.dataset.est = est;
      if (nodoActivo.textContent !== val) nodoActivo.textContent = val;
      nodoActivoEt.textContent = et;
      $$("#par-nodos li").forEach((li) => {
        const n = li.dataset.n, on = d.maquinas[n]?.on;
        const [e2, txt, punto] = d.sim ? ["sim", n === "nodo1" ? "atiende" : "en espera", "alerta"]
          : on === false ? ["apagado", "apagado", "mal"] : d.activo === n ? ["atiende", "atiende", "ok late"]
          : on ? ["espera", "en espera", "ok"] : ["", "—", ""];
        li.dataset.est = e2; li.lastElementChild.textContent = txt; li.querySelector(".punto").className = "punto " + punto;
      });
    }
    if (d.cpuMedia != null) {
      cpuSerie.push(d.cpuMedia); if (cpuSerie.length > 40) cpuSerie.shift();
      const max = Math.max(20, ...cpuSerie), pts = cpuSerie.map((v, i) => `${(i / 39 * 200).toFixed(1)} ${(44 - v / max * 38).toFixed(1)}`);
      $("#spark-cpu")?.setAttribute("d", "M" + pts.join(" L"));
      const et = $("#spark-et"); if (et) et.textContent = `CPU media en vivo: ${Math.round(d.cpuMedia)} %`;
    }
  });

  /* ------------------------------------------------------------------ reloj de Lima */
  const hora = $("#hora-lima");
  const fmtHora = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tic = () => { if (hora && !document.hidden) hora.textContent = fmtHora.format(new Date()); };
  tic(); setInterval(tic, 1000);

  /* ------------------------------------------------------------------ diapositivas: activa, vista y menú */
  const diapos = $$(".diapo"), enlaces = $$("#menu a[data-grupo]"), barra = $("#barra");
  const entradas = new Map();
  let activa = null;
  function activar(d) {
    if (d === activa) return;
    activa?.classList.remove("activa");
    activa = d; d.classList.add("activa", "vista");
    enlaces.forEach((a) => a.setAttribute("aria-current", String(a.dataset.grupo === d.dataset.grupo)));
    entradas.get(d.id)?.();
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activar(e.target); }), { rootMargin: "-45% 0px -45% 0px" });
    diapos.forEach((d) => io.observe(d));
  } else diapos.forEach((d) => d.classList.add("activa", "vista"));
  // en la hoja del celular: elegir una sección cierra el menú (pulso.js lo abre/cierra con el botón y con Escape)
  $("#menu")?.addEventListener("click", (e) => {
    if (!e.target.closest("a") || !barra?.classList.contains("abierta")) return;
    barra.classList.remove("abierta"); $(".barra-boton")?.setAttribute("aria-expanded", "false");
  });

  // viajero del latido: solo con el héroe a la vista
  if (largoV) {
    viajero.style.strokeDasharray = `46 ${largoV}`; viajero.style.opacity = "1";
    let t0 = performance.now();
    const paso = (t) => { if (activa?.id === "inicio" && !document.hidden) viajero.style.strokeDashoffset = String(-(((t - t0) / 2600) % 1) * (largoV + 46) + 46); requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }

  /* ------------------------------------------------------------------ producto: pestañas de las 5 capas */
  const capas = $(".capas"), tabs = $$("#capas-tabs [role=tab]"), hud = $("#hud-eje"), leyenda = $("#leyenda-zonas");
  if (capas && tabs.length) {
    capas.classList.add("js-capas");
    const DUR = 7000;
    capas.style.setProperty("--dur-capa", DUR / 1000 + "s");
    let idx = 0, tAuto = null, detenido = reducido;
    function elegir(i, foco) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => {
        const sel = k === idx; t.setAttribute("aria-selected", String(sel)); t.tabIndex = sel ? 0 : -1;
        $("#" + t.getAttribute("aria-controls"))?.classList.toggle("activo", sel);
        // reinicia la barrita de avance
        const b = t.querySelector(".capa-barra"); if (b && sel) { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }
      });
      const t = tabs[idx], panel = $("#" + t.getAttribute("aria-controls"));
      redes.capas?.escena(t.dataset.modo);
      if (hud) hud.lastElementChild.textContent = panel?.dataset.et || "";
      if (leyenda) leyenda.hidden = t.dataset.modo !== "vlan";
      if (foco) t.focus();
      programar();
    }
    function programar() {
      clearTimeout(tAuto);
      if (detenido || activa?.id !== "producto") return;
      tAuto = setTimeout(() => elegir(idx + 1), DUR);
    }
    const detener = () => { detenido = true; clearTimeout(tAuto); capas.classList.add("pausa"); };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => { detener(); elegir(k); });
      t.addEventListener("keydown", (e) => {
        const m = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (m) { e.preventDefault(); detener(); elegir(idx + m, true); }
        if (e.key === "Home") { e.preventDefault(); detener(); elegir(0, true); }
        if (e.key === "End") { e.preventDefault(); detener(); elegir(tabs.length - 1, true); }
      });
    });
    capas.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearTimeout(tAuto); capas.classList.add("pausa"); } });
    capas.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !detenido) { capas.classList.remove("pausa"); elegir(idx); } });
    if (reducido) capas.classList.add("pausa");
    entradas.set("producto", () => elegir(idx));
    elegir(0);
  }

  /* ------------------------------------------------------------------ prueba de fuego: demostración automática */
  const prueba = $("#prueba"), num = $("#crono-num"), etq = $("#crono-et"), fase = $("#prueba-fase"), fases = $$("#fases li"), repetir = $("#repetir-prueba");
  let corriendo = false, tDemo = [];
  function demo() {
    if (!prueba || reducido || corriendo) return;
    corriendo = true; tDemo.forEach(clearTimeout); tDemo = [];
    if (repetir) repetir.hidden = true;
    const en = (ms, f) => tDemo.push(setTimeout(f, ms));
    prueba.classList.remove("verde", "rojo");
    fases.forEach((li) => { li.classList.remove("hecha"); li.classList.add("pendiente"); });
    num.textContent = "0,00"; etq.textContent = "el nodo activo atiende a los pacientes";
    fase.textContent = "El nodo activo atiende a los pacientes.";
    if (trazaPrueba) { trazaPrueba.style.transition = "none"; const L = trazaPrueba.getTotalLength(); trazaPrueba.style.strokeDasharray = L; trazaPrueba.style.strokeDashoffset = L; void trazaPrueba.offsetWidth; trazaPrueba.style.transition = "stroke-dashoffset 5.6s linear"; trazaPrueba.style.strokeDashoffset = "0"; }
    en(1500, () => {                                   // el corte: el latido se aplana
      prueba.classList.add("rojo"); fase.textContent = "Le cortamos la corriente. El latido se detiene.";
      etq.textContent = "sin servicio…";
      const t0 = performance.now(), dur = 3600, fin = 9.63;
      const marcas = [6 / fin, 7.5 / fin, 8.2 / fin, 1];   // cuándo se cumple cada fase (proporción del total)
      const paso = (t) => {
        if (!corriendo) return;
        const k = Math.min(1, (t - t0) / dur);
        num.textContent = coma(fin * k);
        fases.forEach((li, i) => { const ok = k >= marcas[i]; li.classList.toggle("hecha", ok); li.classList.toggle("pendiente", !ok); });
        if (k < 1) requestAnimationFrame(paso);
        else {
          prueba.classList.remove("rojo"); prueba.classList.add("verde");
          fase.textContent = "El otro nodo ya está atendiendo.";
          etq.textContent = "sin servicio, de media en 5 cortes reales";
          corriendo = false; if (repetir) repetir.hidden = false;
        }
      };
      requestAnimationFrame(paso);
    });
  }
  repetir?.addEventListener("click", () => { corriendo = false; demo(); });
  if (prueba && !reducido) entradas.set("prueba", () => { if (!prueba.dataset.hecha) { prueba.dataset.hecha = "1"; demo(); } });
  // la diapositiva inicial se activa al final, cuando ya están registradas todas las entradas
  activar(diapos.find((d) => location.hash && "#" + d.id === location.hash) || diapos[0]);
})();
