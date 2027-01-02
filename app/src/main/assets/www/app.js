/* Project Mise · tu cocina en orden. Pantallas de la app (HTML + JS, sin dependencias). */
(() => {
  "use strict";
  const A = window.PaseNativo || {};
  if (window.PaseNativo) document.documentElement.classList.add("app"); // Android ya deja libres los bordes del teléfono
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const CLAVE = "pase.v1";

  // ---------------- fechas y turnos ----------------
  const CORTE = 6; // el día de cocina cambia a las 6:00
  const pad = (n) => String(n).padStart(2, "0");
  const diaDe = (ts) => { const d = new Date(ts - CORTE * 3600e3); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const turnoDe = (ts) => { const h = new Date(ts).getHours(); return h >= CORTE && h < 16 ? "AM" : "PM"; };
  const hora = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fechaLarga = (dia) => { const [y, m, d] = dia.split("-").map(Number); const f = new Date(y, m - 1, d); return `${DIAS[f.getDay()]} ${d} de ${MESES[m - 1]}`; };
  const may = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fechaCorta = (dia) => { const [, m, d] = dia.split("-"); return `${d}/${m}`; };
  const hace = (ts) => { const m = Math.round((Date.now() - ts) / 60e3); if (m < 1) return "recién"; if (m < 60) return `hace ${m} min`; const h = Math.round(m / 60); return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} días`; };

  // ---------------- datos ----------------
  const PARTIDAS_BASE = [
    { id: "fria", n: "Plaza fría", c: "#A6DDBE" },
    { id: "cocina", n: "Cocina", c: "#F4C3A5" },
    { id: "pizza", n: "Pizzería", c: "#C8BFEF" },
  ];
  const GENERAL = { id: "general", n: "General", c: "#CFA75E" };
  const COLORES = ["#9FD3E6", "#F5A9B8", "#B8E0A0", "#E6B98F", "#A9B8F5", "#F2DDAA", "#D9B3E6", "#8FD9C8"];
  /** Las partidas de la cocina: las que armó el administrador (o las de base) y General al final. Se arma en el mismo arreglo para que todos lo vean. */
  const PARTIDAS = [];
  function armarPartidas() { PARTIDAS.length = 0; PARTIDAS.push(...((D && D.partidas) || PARTIDAS_BASE), GENERAL); }
  const partida = (id) => PARTIDAS.find((p) => p.id === id) || GENERAL;
  /** Crea una partida nueva y devuelve su id. */
  function nuevaPartida(n) {
    if (!D.partidas) D.partidas = PARTIDAS_BASE.map((x) => ({ ...x }));
    const ya = D.partidas.find((x) => x.n.toLowerCase() === n.toLowerCase()); if (ya) return ya.id;
    const x = { id: uid(), n, c: COLORES[D.partidas.length % COLORES.length] }; D.partidas.push(x); armarPartidas(); return x.id;
  }
  const MOMENTOS = [{ id: "apertura", n: "Apertura" }, { id: "servicio", n: "Durante el turno" }, { id: "cierre", n: "Cierre" }];

  function ejemplo() {
    const ahora = Date.now(), hoy = diaDe(ahora), t = turnoDe(ahora);
    const equipo = [
      { id: "jota", n: "Jota", turno: "ambos", admin: true },
      { id: "e1", n: "Ana", turno: "AM" }, { id: "e2", n: "Bruno", turno: "AM" }, { id: "e3", n: "Caro", turno: "AM" }, { id: "e4", n: "Dani", turno: "AM" },
      { id: "e5", n: "Eli", turno: "PM" }, { id: "e6", n: "Facu", turno: "PM" }, { id: "e7", n: "Gabi", turno: "PM" }, { id: "e8", n: "Hugo", turno: "PM" }, { id: "e9", n: "Iván", turno: "PM" },
    ];
    const p = (n, part, min, actual, u = "porc.") => ({ id: uid(), n, partida: part, min, actual, u, cuenta: { quien: "Eli", ts: ahora - 9 * 3600e3 } });
    const productos = [
      p("Bondiola braseada", "cocina", 12, 5), p("Bolognesa", "cocina", 20, 8), p("Hamburguesa", "cocina", 30, 34, "u"),
      p("Ojo de bife", "cocina", 10, 11), p("Milanesa", "cocina", 25, 27), p("Lomo", "cocina", 10, 9),
      p("Pollo al spiedo", "fria", 12, 14, "u"), p("Mise de ensaladas", "fria", 15, 16), p("Lengua a la vinagreta", "fria", 8, 3),
      p("Bollos de pizza", "pizza", 20, 22, "u"), p("Empanadas de carne", "pizza", 48, 60, "u"), p("Fileto", "pizza", 6, 2, "lt"),
    ];
    const f = (n, turno, momento, part = "general", extra = {}) => ({ id: uid(), n, turno, momento, partida: part, ...extra });
    const fijas = [
      f("Leer el pase del turno anterior", "ambos", "apertura", "general", { leer: true }),
      f("Prender hornos, planchas y freidoras", "AM", "apertura", "cocina"),
      f("Revisar temperaturas de cámaras", "AM", "apertura"),
      f("Recibir la mercadería y controlarla", "AM", "servicio"),
      f("Producción del día según el conteo", "AM", "servicio", "cocina"),
      f("Masa de pizza para la noche", "AM", "servicio", "pizza"),
      f("Revisar la mise en place de cada partida", "PM", "apertura"),
      f("Reponer la línea a mitad de servicio", "PM", "servicio"),
      f("Conteo de cierre", "ambos", "cierre", "general", { conteo: true }),
      f("Limpiar planchas y freidoras", "PM", "cierre", "cocina"),
      f("Film y rotular todo lo abierto", "ambos", "cierre"),
      f("Dejar el pase de turno", "ambos", "cierre", "general", { pase: true }),
      f("Apagar gas y equipos", "PM", "cierre"),
    ];
    const dias = {};
    const d = (dias[hoy] = { hechas: {}, extras: [], leido: null });
    const mias = fijas.filter((x) => x.turno === "ambos" || x.turno === t);
    const quienes = t === "AM" ? ["Ana", "Bruno", "Caro"] : ["Eli", "Facu", "Gabi"];
    mias.slice(0, 3).forEach((x, i) => { d.hechas[x.id] = { quien: quienes[i % 3], ts: ahora - (50 - i * 12) * 60e3, turno: t }; });
    d.extras.push({ id: uid(), n: "Pelar y cortar papas para la noche", turno: t, partida: "cocina", de: "Jota", ts: ahora - 3 * 3600e3 });
    const otro = t === "AM" ? "PM" : "AM";
    const pases = [{
      id: uid(), dia: t === "AM" ? diaDe(ahora - 24 * 3600e3) : hoy, turno: otro, quien: otro === "PM" ? "Eli" : "Ana", ts: ahora - 7 * 3600e3,
      nota: "Quedó poca bolognesa, hay que hacer una olla temprano. La freidora 2 tarda en calentar: avisé a mantenimiento. Llegó la mercadería del jueves completa.",
      hechas: 9, total: 11, pendientes: ["Limpiar campana"], faltantes: ["Lengua a la vinagreta"], bajos: ["Bolognesa: 8 de 20"],
    }];
    const faltantes = [{ id: uid(), n: "Lengua a la vinagreta", prod: productos[8].id, nivel: "poco", quien: quienes[1], ts: ahora - 40 * 60e3 }];
    return { v: 1, ejemplo: true, nombre: "Jota", quien: t === "AM" ? "Ana" : "Eli", equipo, productos, fijas, dias, pases, faltantes, conteos: [], guia: 0 };
  }

  let D;
  function cargar() {
    try { D = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { D = null; }
    if ((!D || D.v !== 1) && A.load) { try { D = JSON.parse(A.load() || "null"); } catch (e) { D = null; } }
    if (!D || D.v !== 1) { D = nueva(""); D.bienvenida = true; }
    else if (D.ejemplo && !D.ejemploElegido) { D = nueva(""); D.bienvenida = true; } // las versiones anteriores traían datos de ejemplo: se arranca en cero
  }
  /** Una cocina vacía, con el encargado como administrador. */
  function nueva(nombre, extra = {}) {
    return { v: 1, ejemplo: false, nombre, quien: nombre, equipo: [{ id: "jota", n: nombre, turno: "ambos", admin: true, rol: "admin" }],
      productos: [], fijas: [], dias: {}, pases: [], faltantes: [], conteos: [], guia: 0, ...extra };
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch (e) {} if (A.save) A.save(JSON.stringify(D)); }
  const dia = (k) => (D.dias[k] = D.dias[k] || { hechas: {}, extras: [], leido: null });

  // ---------------- estado de pantalla ----------------
  const st = { tab: "turno", turno: turnoDe(Date.now()), filtro: "todas", borrador: {}, hoja: null };
  const hoyK = () => diaDe(Date.now());

  function tareasDelTurno(k = hoyK(), t = st.turno) {
    const d = dia(k);
    const out = [];
    D.productos.filter((p) => p.actual < p.min).forEach((p) => {
      const falta = p.min - p.actual;
      out.push({ id: "auto:" + p.id, n: `Producir ${falta} ${p.u} de ${p.n}`, sub: `Quedan ${p.actual}, el mínimo es ${p.min}`, partida: p.partida, momento: "auto", auto: true });
    });
    D.faltantes.filter((f) => !f.resuelto && !(f.prod && D.productos.some((p) => p.id === f.prod && p.actual < p.min))).forEach((f) => {
      out.push({ id: "falta:" + f.id, n: `Reponer ${f.n}`, sub: f.nivel === "agotado" ? "Se acabó en servicio" : "Queda poco en servicio", partida: (D.productos.find((p) => p.id === f.prod) || {}).partida || "general", momento: "auto", auto: true });
    });
    if (M) Object.entries(M.MODS).forEach(([k, m]) => { if (m.auto) m.auto().forEach((x) => out.push({ ...x, momento: "auto", auto: true, modulo: k })); });
    D.fijas.filter((x) => x.turno === "ambos" || x.turno === t).forEach((x) => out.push({ ...x }));
    d.extras.filter((x) => x.turno === t).forEach((x) => out.push({ ...x, extra: true, momento: x.origen ? "delpase" : "agregadas",
      sub: x.origen === "pendiente" ? `Quedó del turno ${x.deTurno}${x.motivo ? " · " + x.motivo : ""}` : x.origen === "pase" ? `La dejó ${x.de} en el pase` : `La agregó ${x.de}` }));
    out.forEach((x) => { const h = d.hechas[x.id]; if (h && (!h.turno || h.turno === t)) x.hecha = h; });
    return out;
  }

  function pasePrevio() {
    const ahora = Date.now();
    return D.pases.filter((p) => !(p.dia === hoyK() && p.turno === st.turno)).sort((a, b) => b.ts - a.ts).find((p) => ahora - p.ts < 30 * 3600e3);
  }

  // ---------------- Chispa ----------------
  const CHISPA = (tam = 40, vive = false) => tam <= 50
    ? `<img src="img/chispa-cara.webp" alt="" width="${tam}" height="${tam}" style="object-fit:contain">`
    : `<img src="img/chispa.webp" alt="" class="${vive ? "chispa-vive" : ""}" style="width:${tam}px;height:auto">`;

  const GUIA = {
    inicio: [
      { t: "¡Hola! Soy Chispa", p: "Te ayudo a que la cocina no dependa de la memoria de nadie. En un minuto te muestro cómo funciona Project Mise." },
      { t: "Primero, quién eres", p: "Arriba eliges tu nombre y tu turno. Cada tarea que marques queda con tu nombre y la hora, así se sabe quién hizo qué.", b: "Elegir mi nombre", act: "quien" },
      { t: "Tu turno, en una lista", p: "En Turno ves las tareas de apertura, servicio y cierre. Las doradas las creo yo: salen del conteo cuando algo queda bajo el mínimo." },
      { t: "Cuenta y yo me encargo", p: "En Conteo pones cuántas porciones quedan. Si la bolognesa baja del mínimo, aparece sola la tarea de producirla." },
      { t: "¿Se acabó algo? Botón rojo", p: "En pleno servicio, toca Falta y avisa en dos toques. Todos lo ven arriba de su turno hasta que alguien lo repone." },
      { t: "El pase se arma solo", p: "Al cerrar, la pestaña Pase junta lo hecho, lo pendiente y los faltantes. Le sumas una nota y lo mandas por WhatsApp." },
    ],
    turno: [
      { t: "Marca y listo", p: "Toca una tarea para marcarla hecha con tu nombre y la hora. Si te equivocaste, tócala otra vez." },
      { t: "Las tareas doradas", p: "Esas las creo yo con el conteo y con los faltantes. Cuando el conteo vuelve a estar bien, desaparecen solas." },
      { t: "Mensaje del turno anterior", p: "Arriba ves la nota que dejó el otro turno. Toca Leído para que quede claro que alguien la vio." },
    ],
    conteo: [
      { t: "Cuenta porciones, no cajas", p: "Pon cuántas porciones quedan de cada producción. Con − y + vas rápido, o toca el número y escríbelo." },
      { t: "Mínimos a tu medida", p: "Toca el nombre de un producto para cambiar su mínimo, su unidad o su partida." },
      { t: "Guarda al final", p: "El conteo se guarda con tu nombre y la hora. Lo que quede bajo el mínimo pasa a Turno como tarea." },
    ],
    pase: [
      { t: "Sin olvidarse de nada", p: "Esta hoja se arma sola con todo el turno. Tú solo escribes lo que el otro turno tiene que saber." },
      { t: "Mándalo por WhatsApp", p: "Con Enviar se abre WhatsApp con el pase listo. Al guardarlo, lo ve el turno que entra apenas abre la app." },
    ],
    mas: [
      { t: "Ocho módulos más", p: "Pedidos, vencimientos, temperaturas, aceite, mermas, procesos, limpieza y recetas. Lo importante de cada uno aparece solo en Turno." },
      { t: "Tu cocina, tus reglas", p: "Abajo das los rangos: el administrador cambia todo, los encargados cargan y dejan el pase, y el equipo marca y avisa." },
    ],
  };

  function consejosVivos() {
    const out = [];
    const act = D.faltantes.filter((f) => !f.resuelto);
    if (act.length) out.push({ t: act.length === 1 ? "Hay un faltante abierto" : `Hay ${act.length} faltantes abiertos`, p: `${act.map((f) => f.n).join(", ")}. Cuando lo repongan, toca Repuesto para sacarlo de la lista.` });
    const prev = pasePrevio();
    if (prev && !dia(hoyK()).leido) out.push({ t: "Falta leer el pase", p: `${prev.quien} dejó una nota del turno ${prev.turno}. Léela antes de arrancar, así nadie repite ni se olvida de nada.` });
    const h = new Date().getHours();
    const cierre = (st.turno === "AM" && h >= 14 && h < 16) || (st.turno === "PM" && (h >= 22 || h < CORTE));
    if (cierre && !D.pases.some((p) => p.dia === hoyK() && p.turno === st.turno)) out.push({ t: "Se viene el cierre", p: "Antes de irte, deja el pase de turno. Ya está casi armado en la pestaña Pase.", b: "Ir al pase", act: "pase" });
    if (M) {
      const v = M.MODS.vencimientos.auto().length; if (v) out.push({ t: v === 1 ? "Algo vence hoy" : `${v} cosas vencen hoy o ya vencieron`, p: "Úsalas primero o tíralas y anota la merma. Están en Vencimientos.", b: "Ver vencimientos", act: "mod:vencimientos" });
      const tf = M.MODS.temperaturas.faltan().length; if (tf) out.push({ t: "Faltan temperaturas", p: `Quedan ${tf} ${tf === 1 ? "equipo" : "equipos"} sin anotar en este turno. Es un minuto y deja todo registrado.`, b: "Anotar ahora", act: "mod:temperaturas" });
      const hf = M.MODS.horarios.hoyFalta(); if (hf) out.push({ t: `El turno ${hf.t} queda corto hoy`, p: `Según los horarios hay ${hf.hay} de las ${hf.min} personas que necesitas. Revisa la semana en Horarios.`, b: "Ver horarios", act: "mod:horarios" });
      const ac = M.MODS.aceite.vencidas().length; if (ac) out.push({ t: "Toca cambiar aceite", p: `${M.MODS.aceite.vencidas().map((f) => f.n).join(", ")}. El aceite gastado arruina la fritura y la freidora.`, b: "Ir a Aceite", act: "mod:aceite" });
    }
    const bajos = D.productos.filter((p) => p.actual < p.min).length;
    if (bajos >= 3) out.push({ t: `${bajos} productos bajo el mínimo`, p: "Ya los puse como tareas de producción en Turno. Si alguno no se puede hacer hoy, déjalo dicho en el pase." });
    return out;
  }

  function guia(clave) {
    const pasos = clave === "inicio" ? GUIA.inicio : [...consejosVivos(), ...(clave === "mod" && M ? M.AYUDA[st.mod] || [] : GUIA[clave] || GUIA.turno)];
    let i = 0;
    let g = $("#guia");
    if (!g) { g = document.createElement("div"); g.id = "guia"; g.className = "guia"; g.setAttribute("role", "dialog"); $("#app").appendChild(g); }
    const pintar = () => {
      const x = pasos[i], ult = i === pasos.length - 1;
      g.innerHTML = `<button class="cerrar-g" aria-label="Cerrar">${ICO.x}</button>
        <div class="guia-fila"><div class="guia-cara">${CHISPA(64, true)}</div><div class="guia-tx"><b>${esc(x.t)}</b><p>${esc(x.p)}</p></div></div>
        <div class="guia-pie"><span class="puntos">${pasos.length > 1 ? pasos.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("") : ""}</span>
        <span style="display:flex;gap:8px">${x.b ? `<button class="btn claro" data-g="act">${esc(x.b)}</button>` : ""}<button class="btn osc" data-g="sig">${ult ? "Entendido" : "Siguiente"}</button></span></div>`;
      $(".cerrar-g", g).onclick = cerrar;
      $('[data-g="sig"]', g).onclick = () => { if (ult) cerrar(); else { i++; pintar(); } };
      const ab = $('[data-g="act"]', g); if (ab) ab.onclick = () => { cerrar(); accion(x.act, ab); };
    };
    const cerrar = () => { g.classList.remove("on"); if (clave === "inicio" && !D.guia) { D.guia = 1; guardar(); } st.cerrarGuia = null; };
    st.cerrarGuia = cerrar;
    pintar();
    requestAnimationFrame(() => g.classList.add("on"));
  }
  const cerrarGuia = () => st.cerrarGuia && st.cerrarGuia();

  // ---------------- partes comunes ----------------
  const ICO = {
    check: `<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    user: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.6 3.8-5.4 7-5.4s5.8 1.8 7 5.4"/></svg>`,
    flecha: `<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>`,
    buscar: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>`,
    wa: `<svg viewBox="0 0 24 24"><path d="M4.5 19.5l1.2-3.6A7.8 7.8 0 1 1 8.4 18.6z"/><path d="M9 9.5c.3 2.4 2.1 4.3 4.6 4.8l1-1.1 1.6.8-.4 1.4c-3.6.2-7-3.1-6.8-6.8L10.4 8l.8 1.6z"/></svg>`,
    x: `<svg class="x-ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
    lapiz: `<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>`,
    copiar: `<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>`,
  };

  function cabeza(titulo, sub, clave) {
    const alerta = consejosVivos().length ? " alerta" : "";
    return `<header class="cabeza"><small>${esc(may(sub))}</small><h1>${titulo}</h1>
      <button class="chispa-btn${alerta}" data-act="guia" data-k="${clave}" aria-label="Preguntarle a Chispa">${CHISPA(40)}</button></header>`;
  }
  function barraQuien() {
    return `<div class="quien"><button class="chip" data-act="quien">${ICO.user}${esc(D.quien)}</button>
      <div class="turnos" role="group" aria-label="Turno">${["AM", "PM"].map((t) => `<button data-act="turno" data-t="${t}" class="${st.turno === t ? "on" : ""}">${t}</button>`).join("")}</div></div>`;
  }

  // ---------------- pantalla: Turno ----------------
  function vistaTurno() {
    const k = hoyK(), d = dia(k);
    const ts = tareasDelTurno();
    const hechas = ts.filter((x) => x.hecha).length;
    const pct = ts.length ? hechas / ts.length : 0;
    const R = 31, C = 2 * Math.PI * R;
    const act = D.faltantes.filter((f) => !f.resuelto).sort((a, b) => b.ts - a.ts);
    const prev = pasePrevio();
    let h = cabeza(`Hola, <em>${esc(D.quien)}</em>`, `${fechaLarga(k)} · turno ${st.turno}`, "turno") + barraQuien();
    if (D.ejemplo) h += `<p class="aviso-demo">Son datos de ejemplo para que veas cómo funciona. Los borras en Más.</p>`;

    if (act.length) {
      h += `<div class="faltantes"><b><i></i>${act.length === 1 ? "Falta en servicio" : `${act.length} faltan en servicio`}</b>${act.map((f) => `
        <div class="falta"><span class="nivel ${f.nivel}">${f.nivel === "agotado" ? "Se acabó" : "Poco"}</span>
        <div class="tx"><b>${esc(f.n)}</b><small>Avisó ${esc(f.quien)} · ${hace(f.ts)}</small></div>
        <button class="mini-btn" data-act="repuesto" data-id="${f.id}">Repuesto</button></div>`).join("")}</div>`;
    }
    if (prev) {
      const leido = d.leido;
      h += `<div class="pase-doc recibido">${ticketPase(prev)}
        <div class="corte"></div>${leido ? `<div class="l" style="color:#7B6E61">Lo leyó ${esc(leido.quien)} a las ${hora(leido.ts)}</div>` : `<button class="btn" style="width:100%;height:42px;background:#1B1716;color:#F2DDAA;font-family:inherit" data-act="leido">Leído</button>`}</div>`;
    }
    h += `<div class="tarjeta"><div class="avance"><div class="anillo"><svg viewBox="0 0 74 74"><circle class="fondo" cx="37" cy="37" r="${R}"/><circle class="lleno" cx="37" cy="37" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg><b>${Math.round(pct * 100)}%</b></div>
      <div><h3>${hechas === ts.length && ts.length ? "Turno al día" : `Van ${hechas} de ${ts.length} tareas`}</h3>
      <div class="mini-stats"><span><b>${ts.filter((x) => x.auto && !x.hecha).length}</b> para producir</span><span><b>${act.length}</b> ${act.length === 1 ? "faltante" : "faltantes"}</span></div></div></div></div>`;

    const grupos = [
      { id: "delpase", n: "Del pase anterior", items: ts.filter((x) => x.momento === "delpase") },
      { id: "auto", n: "Para producir y reponer", items: ts.filter((x) => x.momento === "auto") },
      ...MOMENTOS.map((m) => ({ id: m.id, n: m.n, items: ts.filter((x) => x.momento === m.id) })),
      { id: "agregadas", n: "Agregadas hoy", items: ts.filter((x) => x.momento === "agregadas") },
    ];
    grupos.forEach((g) => {
      if (!g.items.length) return;
      h += `<div class="sec"><h2>${g.n}</h2><span>${g.items.filter((x) => x.hecha).length}/${g.items.length}</span></div><div class="lista">${g.items.map(filaTarea).join("")}</div>`;
    });
    if (!ts.length) h += `<p class="vacio" style="margin-top:16px">Todavía no hay tareas. Carga las de cada turno en Más, Tareas fijas, y tus productos con sus mínimos en Conteo.</p>`;
    h += `<button class="mas-tarea" data-act="nueva-tarea">+ Agregar una tarea a este turno</button>`;
    return h;
  }
  function filaTarea(x) {
    const p = partida(x.partida);
    const sub = x.hecha ? `${esc(x.hecha.quien)} · ${hora(x.hecha.ts)}` : esc(x.sub || "");
    const act = x.modulo ? `data-act="abrir-mod" data-k="${x.modulo}"` : `data-act="marcar" data-id="${esc(x.id)}"`;
    return `<button class="tarea${x.hecha ? " hecha" : ""}${x.auto ? " auto" : ""}" ${act}>
      <span class="caja">${ICO.check}</span><span class="tx"><b>${esc(x.n)}</b>${sub ? `<small>${sub}</small>` : ""}</span>
      ${x.partida && x.partida !== "general" ? `<span class="etq" style="--c:${p.c}">${esc(p.n)}</span>` : ""}
      ${!x.auto && !x.modulo && (x.extra ? puede("encargado") : puede("admin")) ? `<span class="lapiz" role="button" aria-label="Editar la tarea" data-act="editar-tarea" data-id="${esc(x.id)}">${ICO.lapiz}</span>` : ""}</button>`;
  }

  /** Corregir el texto, la partida o el momento de una tarea; también quitarla. */
  function hojaEditarTarea(id, volver) {
    const d = dia(hoyK());
    const extra = d.extras.find((x) => x.id === id), fija = D.fijas.find((x) => x.id === id), t = extra || fija;
    if (!t) return;
    if (fija && !puede("admin")) { toast("Las tareas fijas las cambia el administrador"); return; }
    let part = t.partida || "general", turno = t.turno, momento = t.momento;
    abrirHoja(`<h2>Editar tarea</h2><p class="bajada">${fija ? "Es una tarea fija: el cambio vale para todos los días." : "Es una tarea de hoy."}</p>
      <input class="campo" id="et" value="${esc(t.n)}" autocomplete="off">
      <label class="lbl">Partida</label><div class="opciones">${PARTIDAS.map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-pp="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
      ${fija ? `<label class="lbl">Turno</label><div class="opciones">${["AM", "PM", "ambos"].map((x) => `<button class="chip${x === turno ? " on" : ""}" data-ft="${x}">${x === "ambos" ? "Los dos turnos" : "Turno " + x}</button>`).join("")}</div>
      <label class="lbl">Cuándo</label><div class="opciones">${MOMENTOS.map((m) => `<button class="chip${m.id === momento ? " on" : ""}" data-fm="${m.id}">${m.n}</button>`).join("")}</div>` : ""}
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>
      <button class="borrar" data-x="del">Quitar esta tarea</button>`, (s) => {
      const elegir = (attr, set) => $$(`[${attr}]`, s).forEach((b) => b.onclick = () => { set(b.getAttribute(attr)); $$(`[${attr}]`, s).forEach((y) => y.classList.toggle("on", y === b)); });
      elegir("data-pp", (v) => { part = v; }); elegir("data-ft", (v) => { turno = v; }); elegir("data-fm", (v) => { momento = v; });
      const salir = () => { cerrarHoja(); refrescar(); if (volver) setTimeout(volver, 350); };
      $('[data-x="no"]', s).onclick = salir;
      $('[data-x="si"]', s).onclick = () => {
        const n = $("#et", s).value.trim(); if (!n) { toast("La tarea no puede quedar vacía"); return; }
        Object.assign(t, { n, partida: part }, fija ? { turno, momento } : {});
        guardar(); salir(); toast("Tarea corregida");
      };
      $('[data-x="del"]', s).onclick = () => {
        if (extra) { const i = d.extras.indexOf(extra); d.extras.splice(i, 1); delete d.hechas[id]; guardar(); salir(); toast("Tarea quitada", () => { d.extras.splice(i, 0, extra); guardar(); refrescar(); }); }
        else { const i = D.fijas.indexOf(fija); D.fijas.splice(i, 1); guardar(); salir(); toast("Tarea fija quitada", () => { D.fijas.splice(i, 0, fija); guardar(); refrescar(); }); }
      };
      setTimeout(() => { const i = $("#et", s); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300);
    });
  }

  // ---------------- pantalla: Conteo ----------------
  function vistaConteo() {
    const lista = D.productos.filter((p) => st.filtro === "todas" || p.partida === st.filtro);
    const cambios = Object.keys(st.borrador).length;
    let h = cabeza("Conteo", `${fechaLarga(hoyK())} · turno ${st.turno}`, "conteo") + barraQuien();
    h += `<div class="fila-chips">${[{ id: "todas", n: "Todas", c: "#F8F4EC" }, ...PARTIDAS.filter((p) => p.id !== "general")].map((p) =>
      `<button class="chip${st.filtro === p.id ? " on" : ""}" data-act="filtro" data-id="${p.id}" style="--c:${p.c}"><span class="pt"></span>${esc(p.n)}</button>`).join("")}${puede("admin") ? `<button class="chip" data-act="partidas">+ Partidas</button>` : ""}</div>`;
    const bajos = D.productos.filter((p) => p.actual < p.min).length;
    h += `<div class="sec"><h2>Producciones propias</h2><span>${bajos} bajo mínimo</span></div>`;
    if (!lista.length) h += `<p class="vacio">No hay productos en esta partida. Agrégalos abajo.</p>`;
    else h += `<div class="lista">${lista.map((p) => {
      const v = st.borrador[p.id] != null ? st.borrador[p.id] : p.actual;
      const cls = v <= 0 ? " cero" : v < p.min ? " bajo" : "";
      const w = Math.max(4, Math.min(100, (v / Math.max(1, p.min * 1.5)) * 100));
      return `<div class="prod${cls}"><button class="nom" data-act="editar-prod" data-id="${p.id}"><b>${esc(p.n)}</b>
        <small>Mínimo ${p.min} ${esc(p.u)} · ${p.cuenta ? `contó ${esc(p.cuenta.quien)} ${hace(p.cuenta.ts)}` : "sin contar"}</small><div class="barra"><i style="width:${w}%"></i></div></button>
        <div class="paso"><button data-act="menos" data-id="${p.id}" aria-label="Uno menos">−</button>
        <input inputmode="numeric" data-in="${p.id}" value="${v}" class="${st.borrador[p.id] != null ? "cambio" : ""}" aria-label="Cantidad de ${esc(p.n)}">
        <button data-act="mas" data-id="${p.id}" aria-label="Uno más">+</button></div></div>`;
    }).join("")}</div>`;
    h += `<button class="mas-tarea" data-act="nuevo-prod">+ Agregar un producto</button>`;
    h += `<button class="mas-tarea" data-act="ajuste" data-k="planilla">Planilla semanal para imprimir</button>`;
    if (cambios) h += `<div class="guardar-conteo"><button class="btn oro ancho" data-act="guardar-conteo">Guardar conteo · ${cambios} ${cambios === 1 ? "cambio" : "cambios"}</button></div>`;
    return h;
  }

  // ---------------- pantalla: Pase ----------------
  /** Turno que recibe el pase: de AM pasa a PM del mismo día; de PM, a AM del día siguiente. */
  function sigTurno() {
    if (st.turno === "AM") return { k: hoyK(), t: "PM" };
    const [y, m, d] = hoyK().split("-").map(Number), f = new Date(y, m - 1, d + 1);
    return { k: `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`, t: "AM" };
  }
  function borradorPase() { const d = dia(hoyK()); d.pb = d.pb || {}; return (d.pb[st.turno] = d.pb[st.turno] || { motivos: {}, dejar: [] }); }

  /** La comanda del pase, igual en Pase, en Turno y en los pases anteriores. */
  function ticketPase(p, vivo) {
    const pend = p.pend || (p.pendientes || []).map((n) => ({ n }));
    const falt = p.falt || (p.faltantes || []).map((n) => ({ n, e: "se acabó" }));
    const hl = p.hechasL;
    let h = `<h4>PASE DE TURNO ${p.turno}</h4><div class="sub">${fechaLarga(p.dia)} · ${vivo ? "lo deja" : "lo dejó"} ${esc(p.quien)}${vivo ? "" : " · " + hora(p.ts)}</div>
      <div class="corte"></div><div class="t">HECHO ${hl ? hl.length : p.hechas}/${p.total}</div>`;
    if (hl) h += hl.map((t) => `<div class="l verde">✓ ${esc(t.n)} <span style="color:#7B6E61">· ${esc(t.quien)}</span></div>`).join("") || `<div class="l">Nada marcado todavía.</div>`;
    if (pend.length) h += `<div class="corte"></div><div class="t">PENDIENTE</div>${vivo ? `<div class="nota-t">Pasan solas al turno ${sigTurno().t}. Toca una para dejar el motivo.</div>` : ""}` +
      pend.map((t) => vivo
        ? `<button class="l pend" data-act="motivo" data-id="${esc(t.id)}">○ ${esc(t.n)}${t.motivo ? `<span class="mot">↳ ${esc(t.motivo)}</span>` : `<span class="mas-mot">+ motivo</span>`}</button>`
        : `<div class="l">○ ${esc(t.n)}${t.motivo ? `<span class="mot">↳ ${esc(t.motivo)}</span>` : ""}</div>`).join("");
    const dej = p.dejadas || [];
    if (dej.length || vivo) h += `<div class="corte"></div><div class="t">PARA EL TURNO QUE ENTRA</div>` + dej.map((t) => vivo
      ? `<div class="l fila-dej">+ ${esc(t.n)}<button data-act="quitar-dejar" data-id="${esc(t.id)}" aria-label="Quitar">${ICO.x}</button></div>`
      : `<div class="l">+ ${esc(t.n || t)}</div>`).join("") + (vivo ? `<button class="l agregar-comanda" data-act="dejar">+ Agregar a la comanda</button>` : "");
    if (falt.length) h += `<div class="corte"></div><div class="t rojo">FALTANTES</div>${falt.map((f) => `<div class="l rojo">● ${esc(f.n)} · ${esc(f.e)}</div>`).join("")}`;
    if ((p.avisos || []).length) h += `<div class="corte"></div><div class="t">AVISOS</div>${p.avisos.map((n) => `<div class="l">! ${esc(n)}</div>`).join("")}`;
    if ((p.bajos || []).length) h += `<div class="corte"></div><div class="t">BAJO EL MÍNIMO</div>${p.bajos.map((b) => `<div class="l">${esc(b)}</div>`).join("")}`;
    if (!vivo && p.nota) h += `<div class="corte"></div><div class="t">NOTA</div><div class="l" style="white-space:pre-wrap">${esc(p.nota)}</div>`;
    return h;
  }

  /** Todo lo del pase en vivo, con la forma en que se guarda. */
  function registroPase(nota) {
    const x = datosPase(), pb = borradorPase();
    return { dia: hoyK(), turno: st.turno, quien: D.quien, ts: Date.now(), nota: (nota || "").trim(), total: x.total, hechas: x.hechas.length,
      hechasL: x.hechas.map((t) => ({ n: t.n, quien: t.hecha.quien })), pend: x.pendientes.map((t) => ({ id: t.id, n: t.n, motivo: pb.motivos[t.id] || "" })),
      dejadas: pb.dejar.map((t) => ({ id: t.id, n: t.n })), falt: x.faltantes.map((f) => ({ n: f.n, e: f.resuelto ? "repuesto" : f.nivel === "agotado" ? "se acabó" : "queda poco" })),
      avisos: tareasDelTurno().filter((t) => t.modulo).map((t) => t.n), bajos: x.bajos.map((p) => `${p.n}: ${p.actual} de ${p.min} ${p.u}`) };
  }

  function datosPase() {
    const ts = tareasDelTurno();
    return {
      hechas: ts.filter((x) => x.hecha),
      pendientes: ts.filter((x) => !x.hecha && !x.auto && !x.pase),
      faltantes: D.faltantes.filter((f) => !f.resuelto || (diaDe(f.resuelto.ts) === hoyK() && turnoDe(f.resuelto.ts) === st.turno)),
      bajos: D.productos.filter((p) => p.actual < p.min),
      total: ts.length,
    };
  }
  function textoPase(nota) {
    const x = datosPase(), k = hoyK();
    const l = [`*PASE DE TURNO ${st.turno} · ${fechaLarga(k)}*`, `Lo deja: ${D.quien} · ${hora(Date.now())}`, ""];
    l.push(`✅ *Hecho (${x.hechas.length} de ${x.total})*`);
    x.hechas.forEach((t) => l.push(`• ${t.n} (${t.hecha.quien})`));
    const pb = borradorPase();
    if (x.pendientes.length) { l.push("", "⏳ *Quedó pendiente*"); x.pendientes.forEach((t) => l.push(`• ${t.n}${pb.motivos[t.id] ? ` (${pb.motivos[t.id]})` : ""}`)); }
    if (pb.dejar.length) { l.push("", "➕ *Para el turno que entra*"); pb.dejar.forEach((t) => l.push(`• ${t.n}`)); }
    if (x.faltantes.length) { l.push("", "🔴 *Faltantes del servicio*"); x.faltantes.forEach((f) => l.push(`• ${f.n}: ${f.resuelto ? "repuesto" : f.nivel === "agotado" ? "se acabó" : "queda poco"}`)); }
    if (x.bajos.length) { l.push("", "📦 *Bajo el mínimo*"); x.bajos.forEach((p) => l.push(`• ${p.n}: ${p.actual} de ${p.min} ${p.u}`)); }
    const avisos = tareasDelTurno().filter((t) => t.modulo);
    if (avisos.length) { l.push("", "⚠️ *Avisos*"); avisos.forEach((t) => l.push(`• ${t.n}: ${t.sub}`)); }
    if (nota && nota.trim()) l.push("", "📝 *Nota*", nota.trim());
    return l.join("\n");
  }
  function vistaPase() {
    const x = datosPase(), k = hoyK();
    const ya = D.pases.find((p) => p.dia === k && p.turno === st.turno);
    let h = cabeza("Pase de turno", `${fechaLarga(k)} · turno ${st.turno}`, "pase") + barraQuien();
    h += `<div class="pase-doc">${ticketPase(registroPase(), true)}</div>`;
    h += `<div class="sec" style="margin-top:32px"><h2>Nota del pase</h2><span>opcional</span></div>
      <div class="pad"><textarea class="campo" id="nota" placeholder="Algo más que contar. Ej.: la freidora 2 tarda en calentar, llegó el pedido del jueves.">${esc(st.nota != null ? st.nota : ya ? ya.nota : "")}</textarea></div>
      <div class="dos-btn"><button class="btn" data-act="copiar">${ICO.copiar}Copiar</button><button class="btn" data-act="whatsapp">${ICO.wa}WhatsApp</button></div>
      <div class="pad" style="margin-top:8px"><button class="btn oro ancho" data-act="guardar-pase">${ya ? "Actualizar el pase" : "Guardar y dejar el pase"}</button></div>`;
    const hist = D.pases.slice().sort((a, b) => b.ts - a.ts).slice(0, 10);
    if (hist.length) h += `<div class="sec"><h2>Pases anteriores</h2></div><div class="lista historial">${hist.map((p) => `
      <button class="tarea" data-act="ver-pase" data-id="${p.id}"><span class="tx"><b>Turno ${p.turno} · ${fechaCorta(p.dia)}</b><small>${esc(p.quien)} · ${hora(p.ts)} · ${p.hechas} de ${p.total} hechas</small></span>${ICO.flecha.replace("<svg", '<svg style="width:18px;height:18px;fill:none;stroke:#877B71;stroke-width:2"')}</button>`).join("")}</div>`;
    return h;
  }

  // ---------------- pantalla: Más ----------------
  function vistaMas() {
    let h = cabeza("Más", "Project Mise · tu cocina en orden", "mas");
    h += `<div class="pad" style="margin-top:16px"><img src="img/logo.webp" alt="Project Mise" style="width:100%;max-width:240px;display:block;margin:0 auto;border-radius:22px"></div>`;
    h += `<div class="sec"><h2>Módulos</h2><span>${Object.values(M.MODS).filter((m) => !m.oculto).length}</span></div><div class="modulos">${Object.entries(M.MODS).filter(([, m]) => !m.oculto).map(([k, m]) => `
      <button class="modulo" style="--c:${m.c}" data-act="abrir-mod" data-k="${k}"><span class="ico"><svg viewBox="0 0 24 24">${m.i}</svg></span><b>${m.n}</b><small>${esc(m.resumen())}</small></button>`).join("")}</div>`;
    h += `<div class="sec"><h2>Tu cocina</h2></div><div class="lista">
      ${filaAjuste("equipo", "Equipo y rangos", `${D.equipo.length} personas · administrador, encargados y equipo`)}
      ${puede("admin") ? filaAjuste("pin", "PIN del administrador", D.pin ? "Activo: se pide al elegir tu nombre" : "Sin PIN todavía") : ""}
      ${puede("admin") ? filaAjuste("reporte", "Reporte del mes", "Faltantes, mermas, tareas cumplidas y quién cargó qué") : ""}
      ${filaAjuste("avisos", "Avisos en el teléfono", D.avisos.filter((a) => a.on).length ? `${D.avisos.filter((a) => a.on).length} avisos activos` : "Apagados")}
      ${filaAjuste("planilla", "Planilla semanal para imprimir", "El conteo en papel, de lunes a domingo, por partida")}
      ${filaAjuste("productos", "Productos y mínimos", `${D.productos.length} producciones propias`)}
      ${filaAjuste("fijas", "Tareas fijas", `${D.fijas.length} tareas de apertura, servicio y cierre`)}
      ${filaAjuste("nombre", "Tu nombre en la app", `Hola, ${D.nombre}`)}
      ${filaAjuste("tour", "Ver la guía de Chispa", "El recorrido del principio")}
      ${A.checkUpdate ? (st.apkNueva ? filaAjuste("instalar", `Instalar la versión ${st.apkNueva}`, "Se instala encima, sin perder tus datos") : filaAjuste("actualizar", "Buscar actualizaciones", "La app se actualiza sola desde GitHub")) : ""}
      ${D.ejemplo ? filaAjuste("vaciar", "Empezar con mi cocina", "Borra los datos de ejemplo y deja tus listas vacías") : filaAjuste("respaldo", "Respaldo", "Copia todos tus datos como texto") + (puede("admin") ? filaAjuste("vaciar", "Borrar todo y empezar de cero", "Deja la app vacía, como recién instalada") : "")}
    </div><p class="marca">Project Mise ${A.version ? esc(A.version()) : "0.1"} · Creada y desarrollada por Joao Ferreira</p>`;
    return h;
  }
  function vistaMod() {
    const m = M.MODS[st.mod];
    return `<header class="cabeza"><small><button data-act="volver" style="color:#BFB5AA;font-weight:800">‹ Más</button></small><h1>${esc(m.n)}</h1>
      <button class="chispa-btn" data-act="guia" data-k="mod" aria-label="Preguntarle a Chispa">${CHISPA(40)}</button></header>` + barraQuien() + m.render();
  }
  const filaAjuste = (k, n, d) => `<button class="ajuste" data-act="ajuste" data-k="${k}"><span class="tx"><b>${n}</b><small>${esc(d)}</small></span>${ICO.flecha}</button>`;

  // ---------------- render ----------------
  function render() {
    armarPartidas();
    const s = $("#screen");
    s.innerHTML = { turno: vistaTurno, conteo: vistaConteo, pase: vistaPase, mas: vistaMas, mod: vistaMod }[st.tab]();
    $$(".tab").forEach((t) => t.classList.toggle("on", t.dataset.tab === (st.tab === "mod" ? "mas" : st.tab)));
    if (st.tab === "mod" && M.MODS[st.mod].enlazar) M.MODS[st.mod].enlazar(s);
    const act = D.faltantes.filter((f) => !f.resuelto).length;
    const tt = $('.tab[data-tab="turno"]');
    let b = $(".burbuja", tt); if (b) b.remove();
    const pend = tareasDelTurno().filter((x) => !x.hecha).length;
    if (pend) tt.insertAdjacentHTML("beforeend", `<span class="burbuja">${pend}</span>`);
    $("#fab").style.boxShadow = act ? "0 0 0 4px rgba(210,58,48,.25), 0 10px 26px rgba(210,58,48,.5)" : "";
    $$("[data-in]").forEach((inp) => {
      inp.onfocus = () => inp.select();
      inp.oninput = () => { const p = D.productos.find((x) => x.id === inp.dataset.in); const v = Math.max(0, parseInt(inp.value.replace(/\D/g, ""), 10) || 0); setBorrador(p, v, false); };
      inp.onblur = () => render();
    });
    const nota = $("#nota"); if (nota) nota.oninput = () => { st.nota = nota.value; };
  }
  function ir(tab) { cerrarGuia(); st.tab = tab; st.nota = null; render(); $("#screen").scrollTop = 0; }
  function refrescar() { const s = $("#screen"), y = s.scrollTop; render(); s.scrollTop = y; }

  function setBorrador(p, v, pintar = true) {
    if (v === p.actual) delete st.borrador[p.id]; else st.borrador[p.id] = v;
    if (pintar) refrescar();
    else {
      const btn = $(".guardar-conteo"); const n = Object.keys(st.borrador).length;
      if (!btn && n) refrescar(); else if (btn && !n) btn.remove(); else if (btn) $("button", btn).textContent = `Guardar conteo · ${n} ${n === 1 ? "cambio" : "cambios"}`;
    }
  }

  // ---------------- toasts y hojas ----------------
  let tt;
  function toast(msg, deshacer) {
    const t = $("#toast");
    t.innerHTML = esc(msg) + (deshacer ? `<button>Deshacer</button>` : "");
    if (deshacer) $("button", t).onclick = () => { deshacer(); t.classList.remove("on"); };
    t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), deshacer ? 4500 : 2600);
  }
  function abrirHoja(html, alAbrir) {
    cerrarGuia();
    $("#sheet").innerHTML = `<div class="asa"></div>` + html;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); st.hoja = true;
    if (alAbrir) alAbrir($("#sheet"));
  }
  function cerrarHoja() {
    if (st.fija) return; $("#scrim").classList.remove("on"); $("#sheet").classList.remove("on"); st.hoja = null; }
  const vib = (ms) => { try { if (A.vibrate) A.vibrate(Array.isArray(ms) ? 40 : ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  // ---------------- acciones ----------------
  function marcar(id) {
    const d = dia(hoyK());
    const ts = tareasDelTurno(); const x = ts.find((t) => t.id === id); if (!x) return;
    if (x.hecha) { delete d.hechas[id]; guardar(); refrescar(); return; }
    d.hechas[id] = { quien: D.quien, ts: Date.now(), turno: st.turno };
    if (x.leer && !d.leido && pasePrevio()) d.leido = { quien: D.quien, ts: Date.now() };
    guardar(); vib(12); refrescar();
    const quedan = tareasDelTurno().filter((t) => !t.hecha).length;
    if (!quedan) toast("¡Turno al día! Chispa está orgullosa.");
    if (x.conteo) setTimeout(() => toast("Recuerda cargarlo en Conteo"), 900);
    if (x.pase) setTimeout(() => ir("pase"), 350);
  }

  function hojaQuien() {
    const lista = D.equipo.slice().sort((a, b) => (a.turno === st.turno ? -1 : 0) - (b.turno === st.turno ? -1 : 0));
    abrirHoja(`<h2>¿Quién está usando la app?</h2><p class="bajada">Lo que marques queda con este nombre y la hora.</p>
      <div class="opciones">${lista.map((e) => `<button class="chip${e.n === D.quien ? " on" : ""}" data-q="${esc(e.n)}">${esc(e.n)}<small style="opacity:.6;font-family:Mono;font-size:11px">${e.turno === "ambos" ? "" : e.turno}</small></button>`).join("")}</div>`, (s) => {
      $$("[data-q]", s).forEach((b) => b.onclick = () => {
        const e = D.equipo.find((x) => x.n === b.dataset.q);
        const entrar = () => { D.quien = e.n; if (e.turno !== "ambos") st.turno = e.turno; guardar(); cerrarHoja(); render(); toast(`Hola, ${D.quien}`); };
        if (e.rol === "admin" && D.pin && D.quien !== e.n) pedirPin(entrar); else entrar();
      });
    });
  }

  function hojaFaltante() {
    let elegido = null, nivel = "agotado";
    const pintarLista = (q) => {
      const n = q.trim().toLowerCase();
      const ps = D.productos.filter((p) => !n || p.n.toLowerCase().includes(n));
      return ps.map((p) => `<button data-p="${p.id}" class="${elegido && elegido.id === p.id ? "on" : ""}">${esc(p.n)}<small>${esc(partida(p.partida).n)}</small></button>`).join("")
        + (n && !ps.some((p) => p.n.toLowerCase() === n) ? `<button data-otro="1" class="${elegido && elegido.otro ? "on" : ""}">Avisar "${esc(q.trim())}"<small>Otro</small></button>` : "");
    };
    abrirHoja(`<h2>¿Qué falta?</h2><p class="bajada">Lo ven todos arriba de su turno hasta que alguien lo repone.</p>
      <div class="segm" style="margin-bottom:16px"><button data-v="poco">Queda poco</button><button data-v="agotado" class="on">Se acabó</button></div>
      <div class="buscar">${ICO.buscar}<input class="campo" id="bq" placeholder="Buscar o escribir el producto" autocomplete="off"></div>
      <div class="elegir" id="el">${pintarLista("")}</div>
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn rojo" data-x="si">Avisar</button></div>`, (s) => {
      const bq = $("#bq", s), el = $("#el", s);
      const enlazar = () => {
        $$("[data-p]", el).forEach((b) => b.onclick = () => { elegido = D.productos.find((p) => p.id === b.dataset.p); el.innerHTML = pintarLista(bq.value); enlazar(); });
        const o = $("[data-otro]", el); if (o) o.onclick = () => { elegido = { otro: true, n: bq.value.trim() }; el.innerHTML = pintarLista(bq.value); enlazar(); };
      };
      enlazar();
      bq.oninput = () => { if (elegido && elegido.otro) elegido = null; el.innerHTML = pintarLista(bq.value); enlazar(); };
      $$(".segm button", s).forEach((b) => b.onclick = () => { nivel = b.dataset.v; $$(".segm button", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        if (!elegido && bq.value.trim()) elegido = { otro: true, n: bq.value.trim() };
        if (!elegido) { toast("Elige o escribe qué falta"); return; }
        const ya = D.faltantes.find((f) => !f.resuelto && (elegido.id ? f.prod === elegido.id : f.n.toLowerCase() === elegido.n.toLowerCase()));
        if (ya) { ya.nivel = nivel; ya.ts = Date.now(); ya.quien = D.quien; }
        else D.faltantes.push({ id: uid(), n: elegido.n, prod: elegido.id || null, nivel, quien: D.quien, ts: Date.now() });
        if (elegido.id && nivel === "agotado") { const p = D.productos.find((x) => x.id === elegido.id); p.actual = 0; p.cuenta = { quien: D.quien, ts: Date.now() }; }
        guardar(); vib([20, 40, 20]); cerrarHoja(); if (st.tab !== "turno") ir("turno"); else refrescar();
        toast(`Avisado: ${elegido.n}`);
      };
    });
  }

  function hojaPartidas() {
    const pintar = () => PARTIDAS.filter((x) => x.id !== "general").map((x) => { const n = D.productos.filter((p) => p.partida === x.id).length; return `<div class="ajuste"><span class="pt" style="--c:${x.c};width:10px;height:10px;border-radius:50%;background:${x.c};flex:none"></span><span class="tx"><b>${esc(x.n)}</b><small>${n} ${n === 1 ? "producto" : "productos"}</small></span><button class="mini-btn" style="background:#241F26;color:#F8F4EC" data-ren="${x.id}">Cambiar</button><button class="mini-btn" style="background:transparent;color:#FF8F84" data-del="${x.id}">Quitar</button></div>`; }).join("") || `<div class="ajuste"><span class="tx"><small>No hay partidas</small></span></div>`;
    abrirHoja(`<h2>Partidas</h2><p class="bajada">Agrupan los productos en Conteo, las tareas y la planilla. Crea las que tenga tu cocina.</p>
      <div class="lista" style="margin:0" id="pl">${pintar()}</div>
      <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:16px"><input class="campo" id="pnn" placeholder="Ej.: Parrilla, Pastelería" autocomplete="off"><button class="btn oro" data-x="add">Crear</button></div>
      <div class="botones"><button class="btn oro ancho2" data-x="ok">Listo</button></div>`, (s) => {
      const asegurar = () => { if (!D.partidas) D.partidas = PARTIDAS_BASE.map((x) => ({ ...x })); };
      const enlazar = () => {
        $$("[data-del]", s).forEach((b) => b.onclick = () => {
          asegurar(); const id = b.dataset.del, x = D.partidas.find((y) => y.id === id), movidos = D.productos.filter((p) => p.partida === id);
          D.partidas = D.partidas.filter((y) => y.id !== id); movidos.forEach((p) => { p.partida = "general"; });
          if (st.filtro === id) st.filtro = "todas"; armarPartidas(); guardar(); $("#pl", s).innerHTML = pintar(); enlazar();
          toast(movidos.length ? `Quitada. ${movidos.length} ${movidos.length === 1 ? "producto pasó" : "productos pasaron"} a General.` : "Partida quitada");
        });
        $$("[data-ren]", s).forEach((b) => b.onclick = () => {
          asegurar(); const x = D.partidas.find((y) => y.id === b.dataset.ren);
          const fila = b.closest(".ajuste"); fila.innerHTML = `<input class="campo" value="${esc(x.n)}" style="flex:1"><button class="mini-btn">Guardar</button>`;
          const inp = $("input", fila); inp.focus();
          $("button", fila).onclick = () => { const v = inp.value.trim(); if (v) x.n = v; armarPartidas(); guardar(); $("#pl", s).innerHTML = pintar(); enlazar(); };
        });
      };
      enlazar();
      $('[data-x="add"]', s).onclick = () => { const v = $("#pnn", s).value.trim(); if (!v) { toast("Escribe el nombre"); return; } nuevaPartida(v); guardar(); $("#pnn", s).value = ""; $("#pl", s).innerHTML = pintar(); enlazar(); toast("Partida creada"); };
      $('[data-x="ok"]', s).onclick = () => { cerrarHoja(); refrescar(); };
    });
  }

  function hojaTarea() {
    let part = "general";
    abrirHoja(`<h2>Nueva tarea · turno ${st.turno}</h2><p class="bajada">Queda solo para hoy. Las de todos los días van en Más, Tareas fijas.</p>
      <input class="campo" id="tn" placeholder="Ej.: Desgrasar la campana" autocomplete="off">
      <label class="lbl">Partida</label><div class="opciones">${PARTIDAS.map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-pp="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Agregar</button></div>`, (s) => {
      $$("[data-pp]", s).forEach((b) => b.onclick = () => { part = b.dataset.pp; $$("[data-pp]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        const n = $("#tn", s).value.trim(); if (!n) { toast("Escribe la tarea"); return; }
        dia(hoyK()).extras.push({ id: uid(), n, turno: st.turno, partida: part, de: D.quien, ts: Date.now() });
        guardar(); cerrarHoja(); refrescar(); toast("Tarea agregada");
      };
      setTimeout(() => $("#tn", s).focus(), 300);
    });
  }

  function hojaProducto(p) {
    const nuevo = !p;
    p = p || { n: "", partida: st.filtro !== "todas" ? st.filtro : "cocina", min: 10, actual: 0, u: "porc." };
    let part = p.partida, u = p.u;
    const UNI = ["porc.", "u", "kg", "lt", "bandejas"];
    abrirHoja(`<h2>${nuevo ? "Nuevo producto" : esc(p.n)}</h2><p class="bajada">El mínimo es lo que tiene que haber para arrancar el servicio tranquilo.</p>
      <label class="lbl">Nombre</label><input class="campo" id="pn" value="${esc(p.n)}" placeholder="Ej.: Bolognesa" autocomplete="off">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Mínimo</label><input class="campo" id="pm" inputmode="numeric" value="${p.min}"></div>
      <div><label class="lbl">Hay ahora</label><input class="campo" id="pa" inputmode="numeric" value="${p.actual}"></div></div>
      <label class="lbl">Unidad</label><div class="opciones">${UNI.map((x) => `<button class="chip${x === u ? " on" : ""}" data-u="${x}">${x}</button>`).join("")}</div>
      <label class="lbl">Partida</label><div class="opciones">${PARTIDAS.filter((x) => x.id !== "general").map((x) => `<button class="chip${x.id === part ? " on" : ""}" data-pp="${x.id}" style="--c:${x.c}"><span class="pt"></span>${esc(x.n)}</button>`).join("")}<button class="chip" data-np="1">+ Nueva</button></div>
      <input class="campo" id="pnp" placeholder="Nombre de la partida nueva, ej.: Parrilla" autocomplete="off" style="display:none;margin-top:8px">
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>
      ${nuevo ? "" : `<button class="borrar" data-x="borrar">Quitar este producto</button>`}`, (s) => {
      $("[data-np]", s).onclick = (ev) => { const i = $("#pnp", s); i.style.display = ""; i.focus(); $$("[data-pp]", s).forEach((x) => x.classList.remove("on")); ev.currentTarget.classList.add("on"); part = null; };
      $$("[data-u]", s).forEach((b) => b.onclick = () => { u = b.dataset.u; $$("[data-u]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $$("[data-pp]", s).forEach((b) => b.onclick = () => { part = b.dataset.pp; $$("[data-pp]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        const n = $("#pn", s).value.trim(); if (!n) { toast("Ponle un nombre"); return; }
        const np = $("#pnp", s).value.trim();
        if (np) part = nuevaPartida(np); else if (!part) { toast("Escribe el nombre de la partida nueva"); return; }
        const min = Math.max(0, parseInt($("#pm", s).value, 10) || 0), actual = Math.max(0, parseInt($("#pa", s).value, 10) || 0);
        if (nuevo) D.productos.push({ id: uid(), n, partida: part, min, actual, u, cuenta: { quien: D.quien, ts: Date.now() } });
        else { const cambio = actual !== p.actual; Object.assign(p, { n, partida: part, min, actual, u }); if (cambio) p.cuenta = { quien: D.quien, ts: Date.now() }; delete st.borrador[p.id]; }
        guardar(); cerrarHoja(); refrescar(); toast(nuevo ? "Producto agregado" : "Guardado");
      };
      const br = $('[data-x="borrar"]', s);
      if (br) br.onclick = () => {
        const i = D.productos.indexOf(p); D.productos.splice(i, 1); guardar(); cerrarHoja(); refrescar();
        toast(`Quitaste ${p.n}`, () => { D.productos.splice(i, 0, p); guardar(); refrescar(); });
      };
    });
  }

  function guardarConteo() {
    const ahora = Date.now(); let bajan = 0;
    Object.entries(st.borrador).forEach(([id, v]) => {
      const p = D.productos.find((x) => x.id === id); if (!p) return;
      D.conteos.push({ ts: ahora, quien: D.quien, turno: st.turno, prod: id, antes: p.actual, ahora: v });
      p.actual = v; p.cuenta = { quien: D.quien, ts: ahora };
      if (v < p.min) bajan++;
      if (v >= p.min) D.faltantes.forEach((f) => { if (!f.resuelto && f.prod === id) f.resuelto = { quien: D.quien, ts: ahora }; });
    });
    if (D.conteos.length > 3000) D.conteos = D.conteos.slice(-3000);
    st.borrador = {};
    const fija = D.fijas.find((x) => x.conteo && (x.turno === "ambos" || x.turno === st.turno));
    if (fija && !dia(hoyK()).hechas[fija.id]) dia(hoyK()).hechas[fija.id] = { quien: D.quien, ts: ahora, turno: st.turno };
    guardar(); refrescar(); vib(15);
    toast(bajan ? `Conteo guardado. ${bajan} ${bajan === 1 ? "producto quedó" : "productos quedaron"} como tarea de producción.` : "Conteo guardado. Todo sobre el mínimo.");
  }

  function guardarPase() {
    const nota = ($("#nota") || {}).value || "";
    const x = datosPase(), k = hoyK(), r = registroPase(nota), sig = sigTurno(), ds = dia(sig.k);
    const ya = D.pases.find((p) => p.dia === k && p.turno === st.turno);
    // si se actualiza el pase, se sacan las tareas que dejó la vez anterior y que nadie marcó
    if (ya && ya.llevadas) ds.extras = ds.extras.filter((e) => !ya.llevadas.includes(e.id) || ds.hechas[e.id]);
    const lleva = [];
    r.pend.forEach((t) => {
      const orig = x.pendientes.find((y) => y.id === t.id) || {};
      const fija = D.fijas.find((f) => f.id === t.id);
      if (fija && (fija.turno === "ambos" || fija.turno === sig.t)) return; // ya le aparece sola
      lleva.push({ id: uid(), n: t.n, turno: sig.t, partida: orig.partida || "general", de: D.quien, ts: Date.now(), origen: "pendiente", deTurno: st.turno, motivo: t.motivo });
    });
    borradorPase().dejar.forEach((t) => lleva.push({ id: uid(), n: t.n, turno: sig.t, partida: t.partida || "general", de: D.quien, ts: Date.now(), origen: "pase", deTurno: st.turno }));
    ds.extras.push(...lleva);
    const datos = { ...r, pendientes: r.pend.map((t) => t.n), faltantes: x.faltantes.filter((f) => !f.resuelto).map((f) => f.n), texto: textoPase(nota), llevadas: lleva.map((e) => e.id), sig: sig.k };
    if (ya) Object.assign(ya, datos); else D.pases.push({ id: uid(), ...datos });
    if (D.pases.length > 400) D.pases = D.pases.slice(-400);
    const fija = D.fijas.find((t) => t.pase && (t.turno === "ambos" || t.turno === st.turno));
    if (fija) dia(k).hechas[fija.id] = { quien: D.quien, ts: Date.now(), turno: st.turno };
    st.nota = null; guardar(); refrescar(); toast(lleva.length ? `Pase guardado. ${lleva.length} ${lleva.length === 1 ? "tarea pasó" : "tareas pasaron"} al turno ${sig.t}.` : "Pase guardado. El turno que entra lo ve al abrir la app.");
  }

  const MOTIVOS = ["Faltó mercadería", "No dio el tiempo", "Faltó personal", "Entró congelado", "Se rompió un equipo"];
  function hojaMotivo(id) {
    const pb = borradorPase(), t = datosPase().pendientes.find((y) => y.id === id); if (!t) return;
    abrirHoja(`<h2>¿Por qué no se hizo?</h2><p class="bajada">${esc(t.n)}. El motivo sale en la comanda y en la tarea del turno que entra.</p>
      <div class="opciones">${MOTIVOS.map((m) => `<button class="chip" data-m="${m}">${m}</button>`).join("")}</div>
      <input class="campo" id="mt" style="margin-top:16px" value="${esc(pb.motivos[id] || "")}" placeholder="Ej.: no hay suficiente carne picada" autocomplete="off">
      <div class="botones"><button class="btn" data-x="no">${pb.motivos[id] ? "Quitar el motivo" : "Cancelar"}</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
      $$("[data-m]", s).forEach((b) => b.onclick = () => { const i = $("#mt", s); i.value = b.dataset.m + (i.value && !MOTIVOS.includes(i.value) ? ": " + i.value : ""); i.focus(); });
      $('[data-x="no"]', s).onclick = () => { delete pb.motivos[id]; guardar(); cerrarHoja(); refrescar(); };
      $('[data-x="si"]', s).onclick = () => { const v = $("#mt", s).value.trim(); if (v) pb.motivos[id] = v; else delete pb.motivos[id]; guardar(); cerrarHoja(); refrescar(); };
    });
  }
  function hojaDejar() {
    let part = "general"; const sig = sigTurno();
    abrirHoja(`<h2>Agregar a la comanda</h2><p class="bajada">Le aparece al turno ${sig.t} como tarea para marcar.</p>
      <input class="campo" id="dn" placeholder="Ej.: Hacer salsa blanca, se terminó" autocomplete="off">
      <label class="lbl">Partida</label><div class="opciones">${PARTIDAS.map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-pp="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Agregar</button></div>`, (s) => {
      $$("[data-pp]", s).forEach((b) => b.onclick = () => { part = b.dataset.pp; $$("[data-pp]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        const n = $("#dn", s).value.trim(); if (!n) { toast("Escribe la tarea"); return; }
        borradorPase().dejar.push({ id: uid(), n, partida: part }); guardar(); cerrarHoja(); refrescar(); toast("Sumada a la comanda");
      };
      setTimeout(() => $("#dn", s).focus(), 300);
    });
  }

  function compartir(texto) {
    if (A.share) { A.share(texto); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(texto), "_blank");
  }
  function copiar(texto) {
    const ok = () => toast("Copiado");
    if (A.copy) { A.copy(texto); ok(); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, () => toast("No pude copiar"));
    else toast("No pude copiar");
  }

  function hojaEquipo() {
    const pintar = () => D.equipo.map((e) => `<div class="ajuste" style="flex-wrap:wrap"><span class="tx"><b>${esc(e.n)}</b><small>${esc((RANGOS.find((r) => r.id === e.rol) || RANGOS[2]).n)} · ${e.turno === "ambos" ? "los dos turnos" : "turno " + e.turno}</small></span>
      <div class="turnos">${["AM", "PM", "ambos"].map((t) => `<button data-e="${e.id}" data-t="${t}" class="${e.turno === t ? "on" : ""}">${t === "ambos" ? "Los 2" : t}</button>`).join("")}</div>
      ${e.admin ? "" : `<div class="opciones" style="width:100%;margin-top:8px">${RANGOS.map((r) => `<button class="chip${e.rol === r.id ? " on" : ""}" style="height:32px" data-r="${e.id}" data-rol="${r.id}">${r.id === "admin" ? "Admin" : r.id === "encargado" ? "Encargado" : "Equipo"}</button>`).join("")}<button class="mini-btn" style="background:transparent;color:#FF8F84;margin-left:auto" data-del="${e.id}">Quitar</button></div>`}</div>`).join("");
    abrirHoja(`<h2>Equipo y rangos</h2><p class="bajada">El administrador cambia todo. Los encargados cargan conteos, agregan tareas y dejan el pase. El equipo marca y avisa.</p>
      <div class="lista" style="margin:0" id="eq">${pintar()}</div>
      <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:16px"><input class="campo" id="en" placeholder="Nombre" autocomplete="off"><button class="btn oro" data-x="add">Sumar</button></div>
      <button class="btn ancho" style="margin-top:16px" data-x="ok">Listo</button>`, (s) => {
      const enlazar = () => {
        $$("[data-e]", s).forEach((b) => b.onclick = () => { D.equipo.find((e) => e.id === b.dataset.e).turno = b.dataset.t; guardar(); $("#eq", s).innerHTML = pintar(); enlazar(); });
        $$("[data-del]", s).forEach((b) => b.onclick = () => { D.equipo = D.equipo.filter((e) => e.id !== b.dataset.del); guardar(); $("#eq", s).innerHTML = pintar(); enlazar(); });
        $$("[data-r]", s).forEach((b) => b.onclick = () => { D.equipo.find((e) => e.id === b.dataset.r).rol = b.dataset.rol; guardar(); $("#eq", s).innerHTML = pintar(); enlazar(); });
      };
      enlazar();
      $('[data-x="add"]', s).onclick = () => { const n = $("#en", s).value.trim(); if (!n) return; D.equipo.push({ id: uid(), n, turno: st.turno, rol: "equipo" }); $("#en", s).value = ""; guardar(); $("#eq", s).innerHTML = pintar(); enlazar(); };
      $('[data-x="ok"]', s).onclick = () => { cerrarHoja(); refrescar(); };
    });
  }

  function hojaFijas() {
    let turno = "AM", momento = "apertura";
    const pintar = () => MOMENTOS.map((m) => {
      const xs = D.fijas.filter((x) => x.momento === m.id);
      return `<label class="lbl">${m.n}</label><div class="lista" style="margin:0">${xs.map((x) => `<div class="ajuste"><span class="tx"><b>${esc(x.n)}</b><small>${x.turno === "ambos" ? "Los dos turnos" : "Turno " + x.turno} · ${partida(x.partida).n}</small></span><button class="mini-btn" style="background:#241F26;color:#F8F4EC" data-ed="${x.id}">Editar</button><button class="mini-btn" style="background:transparent;color:#FF8F84" data-del="${x.id}">Quitar</button></div>`).join("") || `<div class="ajuste"><span class="tx"><small>Sin tareas</small></span></div>`}</div>`;
    }).join("");
    abrirHoja(`<h2>Tareas fijas</h2><p class="bajada">Aparecen todos los días en su turno. Así nada depende de que alguien se acuerde.</p>
      <div id="fx">${pintar()}</div>
      <label class="lbl">Nueva tarea fija</label><input class="campo" id="fn" placeholder="Ej.: Revisar fechas de la cámara" autocomplete="off">
      <div class="opciones" style="margin-top:8px">${["AM", "PM", "ambos"].map((t) => `<button class="chip${t === turno ? " on" : ""}" data-ft="${t}">${t === "ambos" ? "Los dos turnos" : "Turno " + t}</button>`).join("")}</div>
      <div class="opciones" style="margin-top:8px">${MOMENTOS.map((m) => `<button class="chip${m.id === momento ? " on" : ""}" data-fm="${m.id}">${m.n}</button>`).join("")}</div>
      <div class="botones"><button class="btn" data-x="ok">Listo</button><button class="btn oro" data-x="add">Agregar</button></div>`, (s) => {
      const enlazar = () => {
        $$("[data-del]", s).forEach((b) => b.onclick = () => { D.fijas = D.fijas.filter((x) => x.id !== b.dataset.del); guardar(); $("#fx", s).innerHTML = pintar(); enlazar(); });
        $$("[data-ed]", s).forEach((b) => b.onclick = () => hojaEditarTarea(b.dataset.ed, hojaFijas));
      };
      enlazar();
      $$("[data-ft]", s).forEach((b) => b.onclick = () => { turno = b.dataset.ft; $$("[data-ft]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $$("[data-fm]", s).forEach((b) => b.onclick = () => { momento = b.dataset.fm; $$("[data-fm]", s).forEach((x) => x.classList.toggle("on", x === b)); });
      $('[data-x="add"]', s).onclick = () => { const n = $("#fn", s).value.trim(); if (!n) { toast("Escribe la tarea"); return; } D.fijas.push({ id: uid(), n, turno, momento, partida: "general" }); $("#fn", s).value = ""; guardar(); $("#fx", s).innerHTML = pintar(); enlazar(); toast("Tarea fija agregada"); };
      $('[data-x="ok"]', s).onclick = () => { cerrarHoja(); refrescar(); };
    });
  }

  function hojaNombre() {
    abrirHoja(`<h2>Tu nombre en la app</h2><p class="bajada">Es el nombre del encargado. Cada persona del equipo elige el suyo arriba al marcar.</p>
      <input class="campo" id="nn" value="${esc(D.nombre)}" autocomplete="off">
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        const n = $("#nn", s).value.trim(); if (!n) return;
        const yo = D.equipo.find((e) => e.admin); if (yo) { if (D.quien === yo.n) D.quien = n; yo.n = n; }
        D.nombre = n; guardar(); cerrarHoja(); refrescar(); toast(`Hola, ${n}`);
      };
    });
  }

  function confirmar(titulo, texto, boton, si) {
    abrirHoja(`<h2>${esc(titulo)}</h2><p class="bajada">${esc(texto)}</p><div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn rojo" data-x="si">${esc(boton)}</button></div>`, (s) => {
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => { cerrarHoja(); si(); };
    });
  }

  function vaciar() {
    const nombre = D.nombre || "Jota";
    D = nueva(nombre, { pin: D.pin, guia: 1 });
    M.asegurar(D); avisosPorDefecto(); guardar(); if (A.setAvisos) A.setAvisos(JSON.stringify(D.avisos)); render(); toast("Listo, todo en cero. Empieza cargando tus productos en Conteo.");
  }

  function bienvenida() {
    st.fija = true;
    abrirHoja(`<div style="display:flex;justify-content:center;margin:8px 0 8px">${CHISPA(140, true)}</div>
      <h2 style="text-align:center">¡Hola! Soy Chispa</h2><p class="bajada" style="text-align:center">Vamos a dejar Project Mise lista para tu cocina. ¿Cómo te llamas?</p>
      <input class="campo" id="bn" placeholder="Tu nombre" autocomplete="off" style="text-align:center;font-size:18px">
      <p class="bajada" style="margin-top:8px;text-align:center">Vas a ser el administrador: tú cargas los productos, las tareas y el equipo.</p>
      <button class="btn oro ancho" style="margin-top:8px" data-x="si">Empezar con mi cocina</button>
      <button class="borrar" style="color:#BFB5AA" data-x="ej">Prefiero ver un ejemplo primero</button>`, (s) => {
      const nombre = () => $("#bn", s).value.trim();
      $('[data-x="si"]', s).onclick = () => {
        const n = nombre(); if (!n) { toast("Escribe tu nombre"); return; }
        D = nueva(n); M.asegurar(D); avisosPorDefecto(); guardar(); if (A.setAvisos) A.setAvisos(JSON.stringify(D.avisos));
        st.fija = false; cerrarHoja(); render(); setTimeout(() => guia("inicio"), 400);
      };
      $('[data-x="ej"]', s).onclick = () => {
        D = ejemplo(); const n = nombre(); if (n) { D.nombre = n; const yo = D.equipo.find((e) => e.admin); yo.n = n; }
        D.ejemploElegido = true; M.asegurar(D); avisosPorDefecto(); guardar();
        st.fija = false; cerrarHoja(); render(); setTimeout(() => guia("inicio"), 400);
      };
    });
  }

  function accion(act, el) {
    const id = el && el.dataset.id;
    if (act.startsWith("m:")) { M.MODS[st.mod].accion(act.slice(2), el); return; }
    if (act.startsWith("mod:")) { abrirMod(act.slice(4)); return; }
    switch (act) {
      case "abrir-mod": abrirMod(el.dataset.k); break;
      case "volver": ir("mas"); break;
      case "guia": guia(el.dataset.k); break;
      case "quien": hojaQuien(); break;
      case "pase": ir("pase"); break;
      case "turno": st.turno = el.dataset.t; refrescar(); break;
      case "marcar": marcar(id); break;
      case "editar-tarea": hojaEditarTarea(id); break;
      case "repuesto": {
        const f = D.faltantes.find((x) => x.id === id); f.resuelto = { quien: D.quien, ts: Date.now() };
        guardar(); refrescar(); toast(`${f.n}: repuesto`, () => { delete f.resuelto; guardar(); refrescar(); });
        break;
      }
      case "leido": dia(hoyK()).leido = { quien: D.quien, ts: Date.now() }; { const f = D.fijas.find((x) => x.leer); if (f) dia(hoyK()).hechas[f.id] = { quien: D.quien, ts: Date.now(), turno: st.turno }; } guardar(); refrescar(); break;
      case "nueva-tarea": if (puede("encargado")) hojaTarea(); else toast("Las tareas las agregan el administrador y los encargados"); break;
      case "filtro": st.filtro = id; refrescar(); break;
      case "partidas": if (soloAdmin()) hojaPartidas(); break;
      case "menos": case "mas": {
        const p = D.productos.find((x) => x.id === id); const v = st.borrador[id] != null ? st.borrador[id] : p.actual;
        setBorrador(p, Math.max(0, v + (act === "mas" ? 1 : -1))); vib(6); break;
      }
      case "editar-prod": if (soloAdmin()) hojaProducto(D.productos.find((x) => x.id === id)); break;
      case "nuevo-prod": if (soloAdmin()) hojaProducto(null); break;
      case "guardar-conteo": guardarConteo(); break;
      case "copiar": copiar(textoPase(($("#nota") || {}).value)); break;
      case "whatsapp": compartir(textoPase(($("#nota") || {}).value)); break;
      case "guardar-pase": guardarPase(); break;
      case "motivo": hojaMotivo(id); break;
      case "dejar": hojaDejar(); break;
      case "quitar-dejar": { const pb = borradorPase(); pb.dejar = pb.dejar.filter((t) => t.id !== id); guardar(); refrescar(); break; }
      case "ver-pase": {
        const p = D.pases.find((x) => x.id === id);
        const tx = p.texto || [`PASE DE TURNO ${p.turno} · ${fechaLarga(p.dia)}`, `Lo dejó: ${p.quien} · ${hora(p.ts)}`, `Hecho: ${p.hechas} de ${p.total}`,
          p.pendientes.length ? `Pendiente: ${p.pendientes.join(", ")}` : "", p.faltantes.length ? `Faltantes: ${p.faltantes.join(", ")}` : "", p.bajos.length ? `Bajo el mínimo: ${p.bajos.join(", ")}` : "", p.nota ? `Nota: ${p.nota}` : ""].filter(Boolean).join("\n");
        abrirHoja(`<h2>Turno ${p.turno} · ${fechaCorta(p.dia)}</h2><p class="bajada">Lo dejó ${esc(p.quien)} a las ${hora(p.ts)}</p>
          ${p.hechasL ? `<div class="pase-doc" style="margin:0 0 16px">${ticketPase(p)}</div>` : `<div class="pase-doc" style="margin:0 0 16px;white-space:pre-wrap">${esc(tx.replace(/\*/g, ""))}</div>`}
          <div class="botones"><button class="btn" data-x="c">${ICO.copiar}Copiar</button><button class="btn oro" data-x="w">${ICO.wa}WhatsApp</button></div>`, (s) => {
          $('[data-x="c"]', s).onclick = () => copiar(tx); $('[data-x="w"]', s).onclick = () => compartir(tx);
        });
        break;
      }
      case "ajuste": {
        const k = el.dataset.k;
        if (["equipo", "fijas", "nombre", "vaciar", "pin", "productos"].includes(k) && !soloAdmin()) break;
        if (k === "equipo") hojaEquipo();
        else if (k === "pin") hojaPin();
        else if (k === "reporte") abrirMod("reporte");
        else if (k === "avisos") hojaAvisos();
        else if (k === "planilla") hojaPlanilla();
        else if (k === "productos") ir("conteo");
        else if (k === "fijas") hojaFijas();
        else if (k === "nombre") hojaNombre();
        else if (k === "tour") guia("inicio");
        else if (k === "vaciar") confirmar(D.ejemplo ? "¿Empezar con tu cocina?" : "¿Borrar todo?", D.ejemplo ? "Se borran todos los datos de ejemplo y la app queda vacía para cargar los tuyos." : "Se borran productos, tareas, equipo, pases y registros de este teléfono. No se puede deshacer.", D.ejemplo ? "Borrar el ejemplo" : "Borrar todo", vaciar);
        else if (k === "respaldo") copiar(JSON.stringify(D));
        else if (k === "actualizar") { st.buscando = true; toast("Buscando una versión nueva…"); A.checkUpdate(); }
        else if (k === "instalar") A.installUpdate();
        break;
      }
    }
  }

  // ---------------- rangos ----------------
  const RANGOS = [{ id: "admin", n: "Administrador", d: "Cambia todo: productos, mínimos, recetas, equipo" }, { id: "encargado", n: "Encargado de turno", d: "Carga conteos, agrega tareas y deja el pase" }, { id: "equipo", n: "Equipo", d: "Marca tareas, avisa faltantes y anota" }];
  const yo = () => D.equipo.find((e) => e.n === D.quien) || { rol: "equipo" };
  function puede(nivel) { const r = yo().rol || "equipo"; return nivel === "admin" ? r === "admin" : nivel === "encargado" ? r === "admin" || r === "encargado" : true; }
  function soloAdmin() { if (puede("admin")) return true; toast("Esto lo cambia el administrador"); return false; }
  function hojaPin() {
    abrirHoja(`<h2>PIN del administrador</h2><p class="bajada">Se pide cuando alguien elige un nombre con rango de administrador. Cuando la app esté en línea, cada uno entra con su propia cuenta.</p>
      <input class="campo" id="pi" inputmode="numeric" maxlength="6" placeholder="4 a 6 números" autocomplete="off" style="font-family:Mono;font-size:22px;letter-spacing:.3em;text-align:center">
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${D.pin ? `<button class="borrar" data-x="del">Quitar el PIN</button>` : ""}`, (s) => {
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => { const v = $("#pi", s).value.replace(/\D/g, ""); if (v.length < 4) { toast("Usa entre 4 y 6 números"); return; } D.pin = v; guardar(); cerrarHoja(); refrescar(); toast("PIN guardado"); };
      const d = $('[data-x="del"]', s); if (d) d.onclick = () => { delete D.pin; guardar(); cerrarHoja(); refrescar(); };
    });
  }
  function pedirPin(si) {
    abrirHoja(`<h2>PIN del administrador</h2><p class="bajada">Escríbelo para entrar como administrador.</p>
      <input class="campo" id="pi" inputmode="numeric" maxlength="6" autocomplete="off" style="font-family:Mono;font-size:22px;letter-spacing:.3em;text-align:center">
      <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Entrar</button></div>`, (s) => {
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => { if ($("#pi", s).value === D.pin) { cerrarHoja(); si(); } else { toast("Ese PIN no es"); vib(40); } };
      setTimeout(() => $("#pi", s).focus(), 300);
    });
  }
  function abrirMod(k) { if (!M.MODS[k]) return; cerrarGuia(); cerrarHoja(); st.tab = "mod"; st.mod = k; render(); $("#screen").scrollTop = 0; }

  function irA(t) { cerrarGuia(); cerrarHoja(); st.turno = turnoDe(Date.now()); if (t.startsWith("mod:")) abrirMod(t.slice(4)); else ir(t); }

  // ---------------- avisos en el teléfono ----------------
  function avisosPorDefecto() {
    if (D.avisos) return;
    D.avisos = [
      { id: uid(), hora: "11:00", tipo: "temp", t: "Temperaturas del turno mañana", b: "Anota cámaras, heladeras y freezer.", on: false },
      { id: uid(), hora: "15:30", tipo: "pase", t: "Deja el pase antes de irte", b: "El turno noche lo lee apenas entra.", on: false },
      { id: uid(), hora: "20:00", tipo: "temp", t: "Temperaturas del turno noche", b: "Anota cámaras, heladeras y freezer.", on: false },
      { id: uid(), hora: "23:30", tipo: "conteo", t: "Conteo de cierre", b: "Cuenta las porciones de cada producción antes de cerrar.", on: false },
      { id: uid(), hora: "23:50", tipo: "pase", t: "Deja el pase de turno", b: "Lo hecho, lo pendiente y los faltantes, para la mañana.", on: false },
    ];
  }
  const TIPOS = [{ id: "temp", n: "Temperaturas" }, { id: "conteo", n: "Conteo" }, { id: "pase", n: "Pase de turno" }, { id: "libre", n: "Otro" }];
  function hojaAvisos() {
    st.avisosAbierto = true;
    const nativo = !!A.setAvisos, permiso = A.canNotify ? A.canNotify() : true;
    const lista = () => D.avisos.slice().sort((a, b) => a.hora.localeCompare(b.hora)).map((a) => `<div class="ajuste"><input type="time" class="campo" style="width:118px;padding:8px 8px;font-family:Mono" data-h="${a.id}" value="${esc(a.hora)}">
      <span class="tx"><b>${esc(a.t)}</b><small>${esc((TIPOS.find((x) => x.id === a.tipo) || TIPOS[3]).n)}${a.tipo === "libre" ? "" : " · no avisa si ya está hecho"}</small></span>
      <button class="chip${a.on ? " on" : ""}" style="height:34px" data-on="${a.id}">${a.on ? "Activo" : "Apagado"}</button></div>`).join("");
    abrirHoja(`<h2>Avisos en el teléfono</h2><p class="bajada">Project Mise te avisa a la hora que elijas. Si las temperaturas, el conteo o el pase ya están hechos, no molesta.</p>
      ${nativo ? (permiso ? "" : `<button class="btn oro ancho" style="margin-bottom:16px" data-x="permiso">Permitir que la app me avise</button>`) : `<p class="aviso-demo" style="margin:0 0 16px">Los avisos llegan en la app instalada en el teléfono. Aquí solo los configuras.</p>`}
      <div class="lista" style="margin:0" id="al">${lista()}</div>
      <label class="lbl">Nuevo aviso</label><input class="campo" id="an" placeholder="Ej.: Revisar la mise en place">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><input type="time" class="campo" id="ah" value="18:00" style="font-family:Mono"><button class="btn" data-x="add">Agregar</button></div>
      <div class="botones">${nativo ? `<button class="btn" data-x="probar">Probar un aviso</button>` : ""}<button class="btn oro${nativo ? "" : " ancho2"}" data-x="ok">Listo</button></div>`, (s) => {
      const guardarAv = () => { guardar(); if (A.setAvisos) A.setAvisos(JSON.stringify(D.avisos)); };
      const enlazar = () => {
        $$("[data-on]", s).forEach((b) => b.onclick = () => { const a = D.avisos.find((x) => x.id === b.dataset.on); a.on = !a.on; guardarAv(); $("#al", s).innerHTML = lista(); enlazar(); });
        $$("[data-h]", s).forEach((i) => i.onchange = () => { const a = D.avisos.find((x) => x.id === i.dataset.h); if (/^\d\d:\d\d$/.test(i.value)) { a.hora = i.value; guardarAv(); } });
      };
      enlazar();
      $('[data-x="add"]', s).onclick = () => { const n = $("#an", s).value.trim(), h = $("#ah", s).value; if (!n || !/^\d\d:\d\d$/.test(h)) { toast("Pon el texto y la hora"); return; } D.avisos.push({ id: uid(), hora: h, tipo: "libre", t: n, b: "Toca para abrir Project Mise.", on: true }); guardarAv(); $("#an", s).value = ""; $("#al", s).innerHTML = lista(); enlazar(); };
      const pe = $('[data-x="permiso"]', s); if (pe) pe.onclick = () => A.askNotify();
      const pr = $('[data-x="probar"]', s); if (pr) pr.onclick = () => { if (A.canNotify && !A.canNotify()) { A.askNotify(); return; } A.probarAviso(JSON.stringify({ t: "Así se ve un aviso de Project Mise", b: "Tócalo y se abre la app." })); };
      $('[data-x="ok"]', s).onclick = () => { st.avisosAbierto = false; cerrarHoja(); refrescar(); };
    });
  }

  // ---------------- planilla semanal ----------------
  function lunesDe(off) { const d = new Date(Date.now() - CORTE * 3600e3); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; }
  function planillaHTML(off, partes) {
    const lun = lunesDe(off), dias = [...Array(7)].map((_, i) => { const d = new Date(lun); d.setDate(lun.getDate() + i); return d; });
    const DC = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const rango = `${pad(dias[0].getDate())}/${pad(dias[0].getMonth() + 1)} al ${pad(dias[6].getDate())}/${pad(dias[6].getMonth() + 1)}/${dias[6].getFullYear()}`;
    const hojas = PARTIDAS.filter((p) => p.id !== "general" && partes.includes(p.id)).map((p) => {
      const prods = D.productos.filter((x) => x.partida === p.id);
      if (!prods.length) return "";
      return `<section><header><div><h1>Conteo semanal · ${esc(p.n)}</h1><p>Semana del ${rango} · ${esc(D.nombre)}</p></div><div class="marca">PROJECT MISE</div></header>
        <table><thead><tr><th rowspan="2" class="prod">Producto</th><th rowspan="2" class="min">Mín.</th>${dias.map((d) => `<th colspan="4" class="dia">${DC[d.getDay()]} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}</th>`).join("")}</tr>
        <tr>${dias.map(() => `<th>Abre</th><th>±</th><th>Cierra</th><th>✓/✗</th>`).join("")}</tr></thead>
        <tbody>${prods.map((x) => `<tr><td class="prod">${esc(x.n)}</td><td class="min">${x.min} ${esc(x.u)}</td>${dias.map(() => `<td></td><td class="pm"></td><td></td><td class="ok"></td>`).join("")}</tr>`).join("")}
        ${[1, 2].map(() => `<tr><td class="prod">&nbsp;</td><td></td>${dias.map(() => `<td></td><td class="pm"></td><td></td><td class="ok"></td>`).join("")}</tr>`).join("")}
        <tr class="firma"><td class="prod">Contó (cierre)</td><td></td>${dias.map(() => `<td colspan="4"></td>`).join("")}</tr>
        <tr class="firma"><td class="prod">Revisó (mañana)</td><td></td>${dias.map(() => `<td colspan="4"></td>`).join("")}</tr></tbody></table>
        <p class="pie">Abre: porciones al abrir. ±: lo que entra (+) o sale (−) entre la mañana y la tarde. Cierra: lo que queda al cerrar. ✓ hay suficiente · ✗ hay que hacer.</p></section>`;
    }).join("");
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Planilla semanal</title><style>
      @page{size:A4 landscape;margin:9mm}*{box-sizing:border-box}body{margin:0;font-family:Helvetica,Arial,sans-serif;color:#111}
      section{page-break-after:always}section:last-child{page-break-after:auto}
      header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #111;padding-bottom:6px;margin-bottom:8px}
      h1{margin:0;font-size:18px}header p{margin:2px 0 0;font-size:11px;color:#555}.marca{font-weight:900;letter-spacing:.2em;font-size:13px;color:#A8261E}
      table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9px}th,td{border:1px solid #777;height:22px;padding:1px 2px;text-align:center}
      th{background:#eee;font-size:8px}th.dia{background:#111;color:#fff;font-size:9.5px}.prod{width:118px;text-align:left;font-size:10px;font-weight:700}.min{width:38px;font-size:8.5px}
      td.pm{background:#f4f4f4}td.ok{border-right:2px solid #111}tr.firma td{height:20px;font-size:9px}.pie{font-size:9px;color:#444;margin:6px 0 0}
    </style></head><body>${hojas || "<p>No hay productos cargados en estas partidas.</p>"}</body></html>`;
  }
  function hojaPlanilla() {
    let off = 0; const partes = ["fria", "cocina", "pizza"];
    const pintar = (s) => {
      const lun = lunesDe(off);
      $("#pv", s).innerHTML = `<b>Semana del ${pad(lun.getDate())}/${pad(lun.getMonth() + 1)}</b><br>${partes.map((id) => { const n = D.productos.filter((x) => x.partida === id).length; return `${esc(partida(id).n)}: ${n} ${n === 1 ? "producto" : "productos"}`; }).join(" · ") || "Elige al menos una partida"}`;
    };
    abrirHoja(`<h2>Planilla semanal</h2><p class="bajada">Una hoja por partida, de lunes a domingo: abre, entradas y salidas, cierra y ✓ hay o ✗ hacer. Con los productos y mínimos que tienes cargados.</p>
      <div class="opciones"><button class="chip on" data-w="0">Esta semana</button><button class="chip" data-w="1">La próxima</button></div>
      <label class="lbl">Partidas</label><div class="opciones">${PARTIDAS.filter((p) => p.id !== "general").map((p) => `<button class="chip on" data-pp="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
      <div class="pase-doc" id="pv" style="margin:16px 0 16px"></div>
      <div class="botones"><button class="btn" data-x="no">Cerrar</button><button class="btn oro" data-x="si">${A.imprimir ? "Imprimir o PDF" : "Imprimir"}</button></div>`, (s) => {
      pintar(s);
      $$("[data-w]", s).forEach((b) => b.onclick = () => { off = +b.dataset.w; $$("[data-w]", s).forEach((x) => x.classList.toggle("on", x === b)); pintar(s); });
      $$("[data-pp]", s).forEach((b) => b.onclick = () => { const i = partes.indexOf(b.dataset.pp); if (i >= 0) partes.splice(i, 1); else partes.push(b.dataset.pp); b.classList.toggle("on", i < 0); pintar(s); });
      $('[data-x="no"]', s).onclick = cerrarHoja;
      $('[data-x="si"]', s).onclick = () => {
        if (!partes.length) { toast("Elige al menos una partida"); return; }
        const html = planillaHTML(off, partes);
        if (A.imprimir) { A.imprimir(html, "Planilla semanal"); return; }
        try { const w = window.open("", "_blank"); if (!w) throw 0; w.document.write(html); w.document.close(); w.focus(); w.print(); }
        catch (e) { toast("Para imprimir o guardar en PDF, usa la app instalada en el teléfono"); }
      };
    });
  }

  // ---------------- módulos ----------------
  let M = null;
  const P = {
    D: () => D, guardar: () => guardar(), refrescar: () => refrescar(), hoja: (h, cb) => abrirHoja(h, cb), cerrar: () => cerrarHoja(), toast: (a, b) => toast(a, b),
    esc, uid, hora, pad, hace, diaDe, hoyK: () => hoyK(), turno: () => st.turno, quien: () => D.quien, puede: (n) => puede(n),
    partidas: PARTIDAS, partida, compartir: (t) => compartir(t), copiar: (t) => copiar(t), ICO, vib: (m) => vib(m),
    imprimir: A.imprimir ? (h, n) => A.imprimir(h, n) : null,
    compartirImagen: A.compartirImagen ? (u) => A.compartirImagen(u) : null,
  };

  // ---------------- arranque ----------------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]"); if (t) { ir(t.dataset.tab); return; }
    const a = e.target.closest("#screen [data-act]"); if (a) { accion(a.dataset.act, a); }
  });
  $("#fab").onclick = hojaFaltante;
  // nada fuera del contenido se puede desplazar: si el teléfono corre la página, se vuelve a su lugar
  const app = document.getElementById("app");
  const clavar = () => { if (app.scrollTop) app.scrollTop = 0; if (window.scrollY || document.scrollingElement.scrollTop) window.scrollTo(0, 0); };
  app.addEventListener("scroll", clavar); window.addEventListener("scroll", clavar);
  window.addEventListener("resize", () => { clavar(); setTimeout(clavar, 300); });
  // con el teclado abierto, la barra de abajo se esconde para que no suba con él
  document.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=checkbox]):not([type=file]), textarea")) document.body.classList.add("teclado"); });
  document.addEventListener("focusout", () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches("input, textarea")) document.body.classList.remove("teclado"); }, 120));
  $("#scrim").onclick = cerrarHoja;
  window.__back = () => {
    const g = $("#guia"); if (g && g.classList.contains("on")) { cerrarGuia(); return true; }
    if (st.hoja) { cerrarHoja(); return true; }
    if (st.tab === "mod") { ir("mas"); return true; }
    if (st.tab !== "turno") { ir("turno"); return true; }
    return false;
  };
  window.__onUpdate = (txt) => {
    let r = {}; try { r = JSON.parse(txt); } catch (e) {}
    const manual = st.buscando; st.buscando = false;
    if (r.estado === "apk") { st.apkNueva = r.version || "nueva"; if (!st.hoja) refrescar(); toast(`Hay una versión nueva de Project Mise: ${st.apkNueva}`); }
    else if (manual) toast(r.estado === "error" ? "No pude revisar GitHub ahora. Prueba más tarde." : r.estado === "pantallas" ? "La app se actualizó" : "La app está al día");
  };
  window.__onResume = () => {
    const t = A.irA ? A.irA() : "";
    if (t) { irA(t); return; }
    if (!st.hoja) { st.turno = turnoDe(Date.now()); refrescar(); }
  };
  window.__onPermiso = (ok) => { if (st.avisosAbierto) hojaAvisos(); toast(ok ? "Listo, ya te puedo avisar" : "Sin permiso no puedo mandar avisos"); };
  window.addEventListener("storage", (e) => { if (e.key === CLAVE) { cargar(); M.asegurar(D); refrescar(); } });

  cargar();
  M = window.PASE_MODULOS(P);
  M.asegurar(D);
  avisosPorDefecto();
  if (A.setAvisos) A.setAvisos(JSON.stringify(D.avisos));
  { const t = A.irA ? A.irA() : ""; if (t) setTimeout(() => irA(t), 50); }
  if (A.pendingApk) { const v = A.pendingApk(); if (v) st.apkNueva = v; }
  render();
  if (D.bienvenida) setTimeout(bienvenida, 300);
  else if (!D.guia) setTimeout(() => guia("inicio"), 500);
  if (A.webReady) A.webReady();
})();
