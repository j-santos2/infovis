/* De la obsesión al aleatorio — comportamiento de la página.
   1. Inserta los gráficos registrados en js/embeds.js.
   2. Navegación por actos y barra de progreso.
   3. Modo presentación: una diapositiva por sección, se avanza con el teclado. */

(function () {
  "use strict";

  const GRAFICOS = window.GRAFICOS || {};
  const OCULTAR = window.OCULTAR || [];

  /* ---------- 1. Gráficos ---------- */

  const cargados = new Set();
  function cargarScript(src, modulo) {
    if (cargados.has(src)) return;
    cargados.add(src);
    const s = document.createElement("script");
    s.src = src;
    if (modulo) s.type = "module";
    s.async = true;
    document.body.appendChild(s);
  }

  // Ajuste de altura de los iframes de Datawrapper ("Responsive iframe").
  window.addEventListener("message", (e) => {
    const alturas = e.data && e.data["datawrapper-height"];
    if (!alturas) return;
    for (const id in alturas) {
      document.querySelectorAll(`iframe[data-dw="${id}"]`).forEach((f) => {
        f.style.height = alturas[id] + "px";
      });
    }
  });

  function textoConclusion(seccion) {
    const c = seccion.querySelector(".conclusion");
    return c ? c.textContent.trim() : "";
  }

  /* SVG escalables: RAWGraphs y Tableau exportan width/height fijos (Tableau en mm) y sin
     viewBox, así que no se adaptan al ancho. Se agrega el viewBox en píxeles y se quitan
     width/height. Devuelve la proporción ancho/alto, o 0 si no se pudo calcular. */
  const PX_POR = { px: 1, mm: 96 / 25.4, cm: 96 / 2.54, in: 96, pt: 96 / 72, pc: 16 };
  function enPx(valor) {
    const m = /^\s*([\d.]+)\s*(px|mm|cm|in|pt|pc)?\s*$/.exec(valor || "");
    return m ? parseFloat(m[1]) * PX_POR[m[2] || "px"] : 0;
  }
  function ajustarSVG(svg) {
    let vb = svg.getAttribute("viewBox");
    if (!vb) {
      const an = enPx(svg.getAttribute("width"));
      const al = enPx(svg.getAttribute("height"));
      if (!an || !al) return 0;
      vb = `0 0 ${an} ${al}`;
      svg.setAttribute("viewBox", vb);
    }
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    svg.style.width = "100%";
    svg.style.height = "auto";
    // Tableau deja un <title> "TEMP_…" que aparece como tooltip en todo el gráfico.
    const t = svg.querySelector(":scope > title");
    if (t && /^TEMP_/.test(t.textContent)) t.remove();
    const [, , w, h] = vb.split(/[\s,]+/).map(Number);
    return w && h ? w / h : 0;
  }

  /* <object data="x.svg" type="image/svg+xml">: se ajusta al cargar. Con file:// el
     navegador no deja leer su contenido; ahí se muestra al tamaño original. */
  function ajustarObjeto(obj) {
    const listo = () => {
      let svg = null;
      try { svg = obj.contentDocument && obj.contentDocument.documentElement; } catch (_) { /* file:// */ }
      if (!svg || svg.nodeName.toLowerCase() !== "svg") return;
      const proporcion = ajustarSVG(svg);
      if (proporcion) obj.style.aspectRatio = String(proporcion);
    };
    obj.addEventListener("load", listo);
    listo(); // por si ya había cargado
  }
  document.querySelectorAll('object[type="image/svg+xml"]').forEach(ajustarObjeto);

  function objetoSVG(ruta, etiqueta) {
    const obj = document.createElement("object");
    obj.type = "image/svg+xml";
    obj.data = ruta;
    obj.setAttribute("role", "img");
    obj.setAttribute("aria-label", etiqueta);
    ajustarObjeto(obj);
    return obj;
  }

  async function insertarSVG(lienzo, ruta, etiqueta, comoObjeto) {
    if (comoObjeto) { lienzo.replaceChildren(objetoSVG(ruta, etiqueta)); return; }
    try {
      const r = await fetch(ruta);
      if (!r.ok) throw new Error(r.status);
      const doc = new DOMParser().parseFromString(await r.text(), "image/svg+xml");
      const svg = doc.documentElement;
      if (svg.nodeName.toLowerCase() !== "svg") throw new Error("no es un SVG");
      ajustarSVG(svg);
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", etiqueta);
      lienzo.replaceChildren(document.importNode(svg, true));
    } catch (_) {
      // Con file:// el navegador bloquea fetch: se muestra como <object> (conserva los tooltips).
      lienzo.replaceChildren(objetoSVG(ruta, etiqueta));
    }
  }

  function montar(seccion, g) {
    const lienzo = seccion.querySelector(".lienzo");
    if (!lienzo) return false;
    const etiqueta = textoConclusion(seccion);
    if (g.alto) lienzo.style.minHeight = g.alto + "px";

    if (g.html) {
      lienzo.innerHTML = g.html;
      // Los <script> pegados no se ejecutan con innerHTML: se recrean.
      lienzo.querySelectorAll("script").forEach((viejo) => {
        const nuevo = document.createElement("script");
        [...viejo.attributes].forEach((a) => nuevo.setAttribute(a.name, a.value));
        nuevo.textContent = viejo.textContent;
        viejo.replaceWith(nuevo);
      });
      if (g.herramienta === "flourish") cargarScript("https://public.flourish.studio/resources/embed.js");
      return true;
    }

    switch (g.herramienta) {
      case "datawrapper": {
        if (!g.id) return false;
        const f = document.createElement("iframe");
        f.src = `https://datawrapper.dwcdn.net/${encodeURIComponent(g.id)}/`;
        f.title = seccion.querySelector("h2").textContent.trim();
        f.setAttribute("aria-label", etiqueta);
        f.dataset.dw = g.id;
        f.loading = "lazy";
        f.scrolling = "no";
        f.style.height = (g.alto || 420) + "px";
        lienzo.replaceChildren(f);
        return true;
      }
      case "flourish": {
        if (!g.id) return false;
        const d = document.createElement("div");
        d.className = "flourish-embed flourish-chart";
        d.dataset.src = `visualisation/${g.id}`;
        d.setAttribute("aria-label", etiqueta);
        lienzo.replaceChildren(d);
        cargarScript("https://public.flourish.studio/resources/embed.js");
        return true;
      }
      case "tableau": {
        if (!g.url) return false;
        const v = document.createElement("tableau-viz");
        v.setAttribute("src", g.url);
        v.setAttribute("toolbar", "hidden");
        v.setAttribute("hide-tabs", "");
        v.setAttribute("aria-label", etiqueta);
        if (g.alto) v.style.height = g.alto + "px";
        lienzo.replaceChildren(v);
        cargarScript("https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js", true);
        return true;
      }
      case "rawgraphs": {
        if (!g.svg) return false;
        insertarSVG(lienzo, g.svg, etiqueta, g.como === "object");
        return true;
      }
    }
    return false;
  }

  OCULTAR.forEach((id) => document.getElementById(id)?.remove());

  // Los scripts de Flourish se cargan al final, después de crear todos sus contenedores.
  for (const [id, g] of Object.entries(GRAFICOS)) {
    const seccion = document.getElementById(id);
    if (seccion && g && montar(seccion, g)) {
      seccion.dataset.estado = "listo";
      seccion.dataset.tipo = g.herramienta;
    }
  }

  /* ---------- 1b. Encajar los gráficos en la pantalla (modo presentación) ---------- */

  // Tableau y los SVG se redibujan al tamaño que se les dé; Flourish y Datawrapper deciden su
  // propio alto, así que si no entran se achican con transform (sin tocar su diseño).
  const LLENAR = new Set(["tableau", "rawgraphs"]);

  function altoExterno(el) {
    if (!el.offsetParent && getComputedStyle(el).position !== "fixed") return 0; // oculto
    const cs = getComputedStyle(el);
    return el.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
  }

  // Alto libre para el gráfico = pantalla − navegación − relleno − todo el texto del capítulo.
  function altoLibre(seccion, lienzo) {
    const figura = lienzo.closest("figure");
    let texto = 0;
    [...seccion.children].forEach((el) => { if (el !== figura) texto += altoExterno(el); });
    [...figura.children].forEach((el) => { if (el !== lienzo) texto += altoExterno(el); });
    const cs = getComputedStyle(seccion);
    const nav = document.querySelector(".nav")?.offsetHeight || 0;
    return Math.max(260, Math.floor(window.innerHeight - nav
      - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - texto - 4));
  }

  function encajarFijo(seccion, lienzo, [ancho, alto], altoMax) {
    seccion.dataset.ajuste = "fijo";
    seccion.style.setProperty("--ancho-nativo", ancho + "px");
    seccion.style.setProperty("--alto-nativo", alto + "px");
    const disponible = lienzo.clientWidth;
    // Achica si no entra; en presentación puede agrandarse un poco para aprovechar la pantalla.
    const tope = document.body.classList.contains("modo-presentacion") ? 1.5 : 1;
    const escala = Math.min(disponible / ancho, altoMax / alto, tope);
    const margen = Math.max(0, (disponible - ancho * escala) / 2);
    [...lienzo.children].forEach((h) => {
      if (/^(SCRIPT|NOSCRIPT)$/.test(h.tagName)) return;
      h.style.transformOrigin = "top left";
      h.style.transform = `translateX(${margen}px) scale(${escala})`;
    });
    const nuevo = Math.round(alto * escala) + "px";
    if (lienzo.style.height !== nuevo) lienzo.style.height = nuevo;
  }

  function encajar(seccion) {
    const lienzo = seccion.querySelector(".lienzo");
    if (!lienzo) return;
    const hijos = [...lienzo.children];
    const presentando = document.body.classList.contains("modo-presentacion");
    const llenar = presentando && seccion.dataset.estado === "listo" && LLENAR.has(seccion.dataset.tipo);

    // Embeds de tamaño fijo (p. ej. un dashboard de Tableau con tamaño fijo): se dibujan a su
    // tamaño real y se escalan enteros, como una imagen, para que entren sin recortarse.
    const g = GRAFICOS[seccion.id] || {};
    if (seccion.dataset.estado === "listo" && Array.isArray(g.tamaño)) {
      encajarFijo(seccion, lienzo, g.tamaño, presentando ? altoLibre(seccion, lienzo) : Infinity);
      return;
    }

    if (!presentando) {
      delete seccion.dataset.ajuste;
      lienzo.style.height = "";
      hijos.forEach((h) => { h.style.transform = ""; });
      return;
    }

    const libre = altoLibre(seccion, lienzo);
    seccion.dataset.ajuste = llenar ? "llenar" : "escalar";
    if (llenar) {
      if (lienzo.style.height !== libre + "px") lienzo.style.height = libre + "px";
      return;
    }
    // Escalar: medir el alto natural sin transformación y achicar si hace falta.
    hijos.forEach((h) => { h.style.transform = ""; });
    lienzo.style.height = "";
    const natural = lienzo.scrollHeight;
    if (natural > libre) {
      const escala = libre / natural;
      hijos.forEach((h) => {
        h.style.transformOrigin = "top center";
        h.style.transform = `scale(${escala})`;
      });
      lienzo.style.height = libre + "px";
    }
  }

  const capitulos = [...document.querySelectorAll(".capitulo")];
  let pendienteEncajar = 0;
  function encajarTodo() {
    cancelAnimationFrame(pendienteEncajar);
    pendienteEncajar = requestAnimationFrame(() => capitulos.forEach(encajar));
  }

  // Los embeds cambian de alto al cargar (Flourish, Datawrapper): volver a encajar.
  // ResizeObserver mide el tamaño sin transformar, así que achicar no dispara un bucle.
  const observador = new ResizeObserver(() => {
    if (document.body.classList.contains("modo-presentacion")) encajarTodo();
  });
  capitulos.forEach((sec) => {
    const lienzo = sec.querySelector(".lienzo");
    if (!lienzo) return;
    const observarHijos = () => [...lienzo.children].forEach((h) => observador.observe(h));
    observarHijos();
    new MutationObserver(() => { observarHijos(); encajarTodo(); })
      .observe(lienzo, { childList: true, subtree: true });
  });
  window.addEventListener("resize", encajarTodo);
  encajarTodo(); // los embeds de tamaño fijo se escalan también fuera del modo presentación

  /* ---------- 2. Navegación y progreso ---------- */

  const progreso = document.querySelector(".nav__progreso");
  const enlacesActo = [...document.querySelectorAll(".nav__actos a")];
  const actos = enlacesActo.map((a) => document.querySelector(a.getAttribute("href")));

  function alDesplazar() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (progreso) progreso.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    let actual = -1;
    actos.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) actual = i;
    });
    enlacesActo.forEach((a, i) => a.setAttribute("aria-current", i === actual ? "true" : "false"));
    actualizarContador();
  }
  window.addEventListener("scroll", alDesplazar, { passive: true });

  /* ---------- 3. Modo presentación ---------- */

  const boton = document.querySelector("[data-presentar]");
  const contador = document.querySelector(".contador");
  const diapositivas = () => [...document.querySelectorAll(".diapositiva")];

  function indiceActual() {
    const lista = diapositivas();
    const centro = window.innerHeight * 0.35;
    let idx = 0;
    lista.forEach((d, i) => { if (d.getBoundingClientRect().top <= centro) idx = i; });
    return idx;
  }

  function actualizarContador() {
    if (!contador || !document.body.classList.contains("modo-presentacion")) return;
    contador.textContent = `${indiceActual() + 1} / ${diapositivas().length}`;
  }

  function irA(i) {
    const lista = diapositivas();
    const d = lista[Math.max(0, Math.min(lista.length - 1, i))];
    if (d) d.scrollIntoView({ block: "start" });
  }

  function alternarPresentacion(forzar) {
    const activo = document.body.classList.toggle("modo-presentacion", forzar);
    if (boton) {
      boton.setAttribute("aria-pressed", String(activo));
      boton.textContent = activo ? "Salir de la presentación" : "Presentar";
    }
    const idx = indiceActual();
    if (activo && document.fullscreenEnabled && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!activo && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    capitulos.forEach(encajar);
    requestAnimationFrame(() => { irA(idx); actualizarContador(); });
  }
  boton?.addEventListener("click", () => alternarPresentacion());

  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const enPresentacion = document.body.classList.contains("modo-presentacion");

    if (e.key === "p" || e.key === "P") { alternarPresentacion(); e.preventDefault(); return; }
    if (!enPresentacion) return;
    if (e.key === "Escape") { alternarPresentacion(false); return; }

    const siguiente = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey;
    const anterior = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
    if (siguiente) { irA(indiceActual() + 1); e.preventDefault(); }
    else if (anterior) { irA(indiceActual() - 1); e.preventDefault(); }
    else if (e.key === "Home") { irA(0); e.preventDefault(); }
    else if (e.key === "End") { irA(diapositivas().length - 1); e.preventDefault(); }
  });

  document.addEventListener("fullscreenchange", () => {
    encajarTodo();
    setTimeout(() => { encajarTodo(); irA(indiceActual()); }, 300); // el tamaño final llega tarde
    if (!document.fullscreenElement && document.body.classList.contains("modo-presentacion")) {
      // Salir de pantalla completa con Esc también sale del modo presentación.
      alternarPresentacion(false);
    }
  });

  if (new URLSearchParams(location.search).has("presentar")) alternarPresentacion(true);
  alDesplazar();
})();
