{
  const T = window.TIENDA;
  const $ = (id) => document.getElementById(id);
  const todos = (s) => document.querySelectorAll(s);
  const pesos = (n) => "$" + n.toLocaleString("es-MX");
  const poner = (s, texto) => todos(s).forEach((e) => (e.textContent = texto));

  const partes = (iso) => {
    const [a, m, d] = iso.split("-").map(Number);
    const f = new Date(a, m - 1, d);
    return {
      dia: d,
      mes: f.toLocaleDateString("es-MX", { month: "long" }),
      semana: f.toLocaleDateString("es-MX", { weekday: "long" }),
    };
  };
  const fechaLarga = (iso) => { const p = partes(iso); return `${p.semana} ${p.dia} de ${p.mes}`; };
  const nuevoFolio = () => {
    const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    return "RR-" + [...crypto.getRandomValues(new Uint8Array(8))].map((n) => abc[n % abc.length]).join("");
  };

  const forma = $("forma");
  let cantidad = 1;
  // El folio se conserva si el envío falla, para que reintentar no duplique el pedido.
  let folio = nuevoFolio();

  // Textos que dependen de config.js
  poner("[data-precio]", pesos(T.precio));
  poner("[data-lugar]", T.lugar);
  poner("[data-horario]", T.horario);
  todos("[data-mapa]").forEach((a) => Object.assign(a, { href: T.mapa, target: "_blank", rel: "noopener" }));
  const mismoMes = new Set(T.fechas.map((f) => partes(f).mes)).size === 1;
  poner("[data-fechas]", mismoMes
    ? T.fechas.map((f) => partes(f).dia).join(" y ") + " de " + partes(T.fechas[0]).mes
    : T.fechas.map(fechaLarga).join(" y "));
  $("prueba").hidden = Boolean(T.endpoint);

  const opcion = (nombre, id, arriba, titulo, abajo) => {
    const l = document.createElement("label"), i = document.createElement("input");
    Object.assign(i, { type: "radio", name: nombre, value: id, id: `${nombre}-${id}` });
    l.append(i);
    for (const [tag, txt] of [["span", arriba], ["b", titulo], ["span", abajo]]) {
      if (!txt) continue;
      const e = document.createElement(tag);
      e.textContent = txt;
      l.append(e, " ");
    }
    return l;
  };
  $("fechas").append(...T.fechas.map((f) => { const p = partes(f); return opcion("fecha", f, p.semana, p.dia, p.mes); }));
  $("pagos").append(...T.pagos.map((p) => opcion("pago", p.id, "", p.nombre, p.nota)));

  // Galería
  const fotos = $("fotos"), minis = [...$("minis").children];
  const verFoto = (n) => fotos.scrollTo({ left: n * fotos.clientWidth,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const actual = () => Math.round(fotos.scrollLeft / fotos.clientWidth);
  minis.forEach((b, n) => b.addEventListener("click", () => verFoto(n)));
  fotos.addEventListener("scroll", () => minis.forEach((b, n) => b.setAttribute("aria-current", n === actual())), { passive: true });
  fotos.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (paso) { e.preventDefault(); verFoto(actual() + paso); }
  });

  // Borrador: si se recarga la página, no se pierde lo escrito
  const guardar = () => { try { sessionStorage.setItem("rosca", JSON.stringify({ ...leer(), cantidad, folio })); } catch {} };
  const borrar = () => { try { sessionStorage.removeItem("rosca"); } catch {} };
  const leer = () => Object.fromEntries(new FormData(forma));

  const pintar = () => {
    poner("[data-cantidad]", cantidad);
    poner("[data-total]", pesos(cantidad * T.precio));
    todos("[data-suma]").forEach((b) => (b.disabled = b.dataset.suma < 0 ? cantidad <= 1 : cantidad >= T.maximo));
    const { fecha } = leer();
    $("r-fecha").textContent = fecha ? `el ${fechaLarga(fecha)}, de ${T.horario}` : "";
  };
  todos("[data-suma]").forEach((b) => b.addEventListener("click", () => {
    cantidad = Math.min(T.maximo, Math.max(1, cantidad + Number(b.dataset.suma)));
    pintar(); guardar();
  }));

  // Acepta 10 dígitos, con o sin +52 / +521
  const telefono = (v) => v.replace(/\D/g, "").replace(/^521?(?=\d{10}$)/, "");
  const reglas = {
    nombre: (d) => d.nombre.trim().length < 3 && "Escribe tu nombre completo.",
    whatsapp: (d) => !/^\d{10}$/.test(telefono(d.whatsapp)) && "Revisa tu número: deben ser 10 dígitos.",
    fecha: (d) => !d.fecha && "Elige el día en que recoges.",
    pago: (d) => !d.pago && "Elige cómo quieres pagar.",
  };
  const revisar = (campo) => {
    const mal = reglas[campo](leer());
    $("e-" + campo).textContent = mal || "";
    $(campo)?.setAttribute("aria-invalid", Boolean(mal));
    return !mal;
  };
  forma.addEventListener("input", (e) => {
    if (reglas[e.target.name] && $("e-" + e.target.name).textContent) revisar(e.target.name);
    pintar(); guardar();
  });

  const enviar = async (pedido) => {
    if (!T.endpoint) return; // modo de prueba
    const r = await fetch(T.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
      signal: AbortSignal.timeout(20000),
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || res.ok !== true) throw Object.assign(new Error("rechazado"), { aviso: res.error });
  };

  let ultimo = null; // datos del recibo del último pedido
  const descargar = async () => {
    $("e-pdf").textContent = "";
    try {
      await window.descargarRecibo(ultimo);
    } catch {
      $("e-pdf").textContent = "No se pudo descargar el PDF. Toma una captura de esta pantalla.";
    }
  };
  $("pdf").addEventListener("click", descargar);

  const agradecer = (p) => {
    const prueba = !T.endpoint, total = pesos(p.cantidad * T.precio) + " MXN";
    $("g-titulo").textContent = prueba ? "Así se verá tu confirmación" : `¡Gracias, ${p.nombre.split(" ")[0]}!`;
    $("g-texto").textContent = prueba
      ? "Este pedido es de prueba y no se guardó en ningún lado."
      : "Tu rosca quedó apartada. Descargamos un PDF con tu pedido y la ubicación.";
    const pago = T.pagos.find((x) => x.id === p.pago);
    const datos = [
      ["Folio", p.folio], ["Nombre", p.nombre], ["WhatsApp", p.whatsapp], ["Roscas", String(p.cantidad)], ["Recoges", fechaLarga(p.fecha)], ["Horario", T.horario],
      ["Lugar", T.lugar], ["Total a pagar", total],
    ];
    $("g-datos").replaceChildren(...datos.map(([a, b]) => {
      const fila = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = a; dd.textContent = b; fila.append(dt, dd);
      return fila;
    }));
    const notaPago = `${pago.nombre}: ${pago.nota[0].toLowerCase()}${pago.nota.slice(1)}.`;
    $("g-pago").textContent = notaPago;
    ultimo = { folio: p.folio, datos, notaPago, mapa: T.mapa, prueba };
    $("tienda").hidden = true; $("gracias").hidden = false;
    scrollTo({ top: 0, behavior: "instant" });
    $("g-titulo").focus({ preventScroll: true });
  };

  let enviando = false;
  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviando) return;
    const malos = Object.keys(reglas).filter((c) => !revisar(c));
    if (malos.length) return ($(malos[0]) || forma.elements[malos[0]][0]).focus();

    const d = leer(), boton = $("enviar");
    const pedido = { folio, nombre: d.nombre.trim(), whatsapp: telefono(d.whatsapp), fecha: d.fecha, pago: d.pago, cantidad, sitio: d.sitio };
    enviando = boton.disabled = true;
    boton.textContent = "Enviando…";
    $("e-envio").textContent = "";
    try {
      await enviar(pedido);
      agradecer(pedido);
      descargar();
      forma.reset(); cantidad = 1; folio = nuevoFolio(); borrar(); pintar();
    } catch (err) {
      $("e-envio").textContent = err.aviso || "No pudimos enviar tu pedido. Revisa tu internet e inténtalo otra vez.";
    } finally {
      enviando = boton.disabled = false;
      boton.textContent = "Confirmar pedido";
    }
  });
  $("otro").addEventListener("click", () => {
    $("gracias").hidden = true; $("tienda").hidden = false;
    scrollTo({ top: 0, behavior: "instant" });
  });

  try {
    const b = JSON.parse(sessionStorage.getItem("rosca"));
    if (b) {
      for (const c of ["nombre", "whatsapp"]) forma.elements[c].value = b[c] || "";
      for (const c of ["fecha", "pago"]) { const r = b[c] && $(`${c}-${b[c]}`); if (r) r.checked = true; }
      cantidad = Math.min(T.maximo, Math.max(1, Number(b.cantidad) || 1));
      folio = b.folio || folio;
    }
  } catch {}
  pintar();
}
