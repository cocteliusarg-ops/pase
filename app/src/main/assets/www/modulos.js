/* Módulos de la cocina: pedidos, vencimientos, temperaturas, aceite, mermas, procesos, limpieza y recetas.
   app.js les pasa P (datos y herramientas comunes) y los muestra desde la pestaña Más. */
window.PASE_MODULOS = (P) => {
  "use strict";
  const { esc, uid, hora, pad } = P;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DIA = 864e5;
  const DIAS_C = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const DIAS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const D = () => P.D();
  const hoyDow = () => new Date(Date.now() - 6 * 3600e3).getDay();
  const fecha = (ts) => { const d = new Date(ts); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
  const inicioDia = (ts) => { const d = new Date(ts - 6 * 3600e3); d.setHours(0, 0, 0, 0); return d.getTime() + 6 * 3600e3; };
  const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
  const cant = (v) => { const e = Math.floor(v + 1e-9), f = v - e; return Math.abs(f - 0.5) < 1e-6 ? (e ? `${e}½` : "½") : String(Math.round(v * 100) / 100).replace(".", ","); };
  const chipsDias = (sel, attr) => DIAS_C.map((d, i) => `<button class="chip${sel.includes(i) ? " on" : ""}" ${attr}="${i}">${d}</button>`).join("");
  const toggleDias = (s, attr, arr) => $$(`[${attr}]`, s).forEach((b) => b.onclick = () => {
    const i = +b.getAttribute(attr); const k = arr.indexOf(i); if (k >= 0) arr.splice(k, 1); else arr.push(i); arr.sort(); b.classList.toggle("on", arr.includes(i));
  });
  const soloAdmin = () => { if (P.puede("admin")) return true; P.toast("Esto lo cambia el administrador"); return false; };
  const fila = (b, s, extra = "", act = "") => `<div class="ajuste"${act}><span class="tx"><b>${b}</b>${s ? `<small>${s}</small>` : ""}</span>${extra}</div>`;
  const vacio = (t) => `<p class="vacio">${t}</p>`;
  const sec = (t, d = "") => `<div class="sec"><h2>${t}</h2><span>${d}</span></div>`;
  const botonMas = (act, t) => `<button class="mas-tarea" data-act="m:${act}">+ ${t}</button>`;

  // ------------------------------------------------------------ datos iniciales
  function asegurar(d) {
    const ej = d.ejemplo, ahora = Date.now();
    if (!d.pedidos) {
      const cats = [{ id: "carnes", n: "Carnes" }, { id: "verdu", n: "Verdulería" }, { id: "lacteos", n: "Lácteos y fiambres" }, { id: "almacen", n: "Almacén" }, { id: "limpieza", n: "Limpieza y descartables" }];
      const a = (n, cat, u) => ({ id: uid(), n, cat, u, dias: [0, 2, 4, 5] });
      d.pedidos = { cats, borrador: {}, historial: [], arts: ej ? [
        a("Bondiola", "carnes", "kg"), a("Carne picada", "carnes", "kg"), a("Ojo de bife", "carnes", "kg"), a("Pollo entero", "carnes", "u"),
        a("Papa", "verdu", "bolsa"), a("Cebolla", "verdu", "bolsa"), a("Lechuga", "verdu", "jaula"), a("Tomate", "verdu", "caja"),
        { ...a("Rúcula", "verdu", "cajón"), medio: true }, { ...a("Limón", "verdu", "cajón"), medio: true },
        a("Muzzarella", "lacteos", "horma"), a("Crema", "lacteos", "lt"), a("Harina 000", "almacen", "bolsa 25 kg"), a("Aceite de girasol", "almacen", "bidón 5 lt"),
        a("Film", "limpieza", "rollo"), a("Desengrasante", "limpieza", "bidón"),
      ] : [] };
    }
    if (!d.venc) {
      d.venc = { items: [] };
      if (ej) {
        const v = (n, part, dh, dv) => ({ id: uid(), n, partida: part, hecho: ahora - dh * DIA, vence: inicioDia(ahora) + dv * DIA + 18 * 3600e3, quien: "Ana", estado: "activo" });
        d.venc.items.push(v("Salsa bolognesa", "cocina", 2, 0), v("Lengua a la vinagreta", "fria", 3, -1), v("Fileto", "pizza", 1, 2), v("Cebolla rehogada", "cocina", 1, 1), v("Humus", "fria", 0, 4));
      }
    }
    if (!d.temp) {
      d.temp = { equipos: [], lecturas: [] };
      if (ej) {
        d.temp.equipos = [{ id: uid(), n: "Cámara de carnes", tipo: "frio", min: 0, max: 4 }, { id: uid(), n: "Heladera de plaza fría", tipo: "frio", min: 0, max: 5 },
          { id: uid(), n: "Bajo mesada de cocina", tipo: "frio", min: 0, max: 5 }, { id: uid(), n: "Freezer", tipo: "congelado", min: -25, max: -18 }];
        d.temp.lecturas.push({ id: uid(), eq: d.temp.equipos[0].id, t: 3, quien: "Ana", ts: ahora - 5 * 3600e3, turno: "AM" }, { id: uid(), eq: d.temp.equipos[3].id, t: -19, quien: "Ana", ts: ahora - 5 * 3600e3, turno: "AM" });
      }
    }
    if (!d.aceite) {
      d.aceite = { freidoras: [], regs: [] };
      if (ej) {
        d.aceite.freidoras = [{ id: uid(), n: "Freidora 1 · papas", cada: 3 }, { id: uid(), n: "Freidora 2 · rebozados", cada: 2 }];
        d.aceite.regs.push({ id: uid(), fr: d.aceite.freidoras[0].id, tipo: "cambio", quien: "Bruno", ts: ahora - 1.2 * DIA }, { id: uid(), fr: d.aceite.freidoras[1].id, tipo: "cambio", quien: "Caro", ts: ahora - 2.6 * DIA });
      }
    }
    if (!d.mermas) {
      d.mermas = [];
      if (ej) d.mermas.push({ id: uid(), n: "Lengua a la vinagreta", cant: 4, u: "porc.", motivo: "vencido", costo: 9600, quien: "Eli", ts: ahora - DIA },
        { id: uid(), n: "Milanesa", cant: 2, u: "u", motivo: "error", costo: 7000, quien: "Facu", ts: ahora - 2 * DIA }, { id: uid(), n: "Lechuga", cant: 1, u: "jaula", motivo: "mal", costo: 0, quien: "Ana", ts: ahora - 3 * DIA });
    }
    if (!d.procesos) {
      d.procesos = [];
      if (ej) d.procesos.push(
        { id: uid(), n: "Cierre de la freidora", partida: "cocina", pasos: ["Apagar y dejar enfriar el aceite al menos 30 minutos.", "Filtrar el aceite con el cono y el papel.", "Limpiar la cuba con desengrasante y secar bien.", "Volver a cargar el aceite filtrado y tapar.", "Anotar en Aceite si se filtró o se cambió."], foto: null, quien: "Jota", ts: ahora - 5 * DIA },
        { id: uid(), n: "Bolognesa de la casa", partida: "cocina", pasos: ["Rehogar la cebolla y la zanahoria picadas hasta que estén transparentes.", "Sumar la carne picada y dorar a fuego fuerte, sin revolver de más.", "Agregar el tomate triturado y el fileto, sal y laurel.", "Cocinar a fuego bajo 1 hora, revolviendo cada 15 minutos.", "Enfriar en bandejas, porcionar de a 250 g, rotular y guardar."], foto: null, quien: "Jota", ts: ahora - 9 * DIA },
        { id: uid(), n: "Armado de la Gran Tabla", partida: "fria", pasos: ["Papel blanco sobre la tabla grande.", "Fiambres en pliegues de izquierda a derecha.", "Quesos en triángulos al centro.", "Tres cazuelas: boconcinos, aceitunas y ajo asado.", "Revisar que no falte nada antes de salir al salón."], foto: null, quien: "Jota", ts: ahora - 12 * DIA });
    }
    if (!d.limpieza) {
      d.limpieza = { tareas: [], hechas: {} };
      if (ej) {
        const t = (n, part, dias, turno) => ({ id: uid(), n, partida: part, dias, turno });
        d.limpieza.tareas = [t("Planchas y anafes", "cocina", [0, 1, 2, 3, 4, 5, 6], "PM"), t("Campana y filtros", "cocina", [1, 4], "AM"), t("Cámara de carnes por dentro", "general", [2], "AM"),
          t("Heladeras de plaza fría", "fria", [3, 6], "AM"), t("Horno de pizza", "pizza", [0, 1, 2, 3, 4, 5, 6], "PM"), t("Piso y rejillas", "general", [0, 1, 2, 3, 4, 5, 6], "ambos")];
        const nombres = ["Ana", "Bruno", "Eli", "Facu", "Gabi"];
        for (let k = 1; k <= 6; k++) {
          const f = new Date(ahora - 6 * 3600e3 - k * DIA), key = `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`, h = (d.limpieza.hechas[key] = {});
          d.limpieza.tareas.forEach((x, i) => { if (x.dias.includes(f.getDay()) && (i + k) % 5 !== 0) h[x.id + (x.turno === "AM" ? "AM" : "PM")] = { quien: nombres[(i + k) % 5], ts: f.getTime() }; });
        }
      }
    }
    if (!d.recetas) {
      d.recetas = [];
      if (ej) d.recetas.push(
        { id: uid(), n: "Bolognesa", cat: "Salsas", rinde: 20, u: "porc.", ings: [{ n: "Carne picada", cant: 3, u: "kg", precio: 9500 }, { n: "Cebolla", cant: 1, u: "kg", precio: 1200 }, { n: "Zanahoria", cant: 0.5, u: "kg", precio: 1100 }, { n: "Tomate triturado", cant: 3, u: "lt", precio: 2400 }, { n: "Aceite", cant: 0.2, u: "lt", precio: 3000 }], pasos: "Ver el proceso Bolognesa de la casa.", notas: "Porción de 250 g." },
        { id: uid(), n: "Bondiola braseada", cat: "Principales", rinde: 12, u: "porc.", ings: [{ n: "Bondiola", cant: 3, u: "kg", precio: 8200 }, { n: "Cerveza negra", cant: 1, u: "lt", precio: 3500 }, { n: "Cebolla", cant: 1, u: "kg", precio: 1200 }, { n: "Fondo oscuro", cant: 1, u: "lt", precio: 1500 }], pasos: "Sellar, desglasar con la cerveza, brasear 3 horas tapada a 160 °C, enfriar en su jugo y porcionar.", notas: "Porción de 200 g cocida." });
    }
    d.equipo.forEach((e) => { if (!e.rol) e.rol = e.admin ? "admin" : (ej && (e.n === "Ana" || e.n === "Eli") ? "encargado" : "equipo"); });
  }

  // ------------------------------------------------------------ PEDIDOS
  const pedidos = {
    n: "Pedidos", c: "#CFA75E",
    i: `<path d="M5 7h14l-1.4 10.5a2 2 0 0 1-2 1.5H8.4a2 2 0 0 1-2-1.5z"/><path d="M9 7a3 3 0 0 1 6 0"/>`,
    resumen() {
      const p = D().pedidos, hoy = hoyDow();
      const ok = p.arts.filter((a) => a.dias.includes(hoy)).length;
      return ok ? `Hoy se pueden pedir ${ok} artículos` : "Hoy no es día de pedido";
    },
    filtro: "todas",
    admin: false,
    UNI_BASE: ["kg", "u", "pieza", "caja", "cajón", "bolsa", "bidón", "lt", "paquete", "horma", "jaula", "docena"],
    /** Las unidades guardadas; si no hay, arranca con las de base más las que ya usan los artículos. */
    unidades() {
      const p = D().pedidos;
      if (!p.unidades) p.unidades = [...new Set([...this.UNI_BASE, ...p.arts.map((a) => a.u).filter(Boolean)])];
      return p.unidades;
    },
    /** Apartado aparte para el administrador: categorías y artículos, con crear, editar y borrar. */
    renderAdmin() {
      const p = D().pedidos;
      const btn = (act, id, t, rojo) => `<button class="mini-btn" style="background:${rojo ? "transparent" : "#241F26"};color:${rojo ? "#FF8F84" : "#F8F4EC"}" data-act="m:${act}" data-id="${id}">${t}</button>`;
      let h = `<div class="pad" style="margin-top:16px"><button class="btn ancho" data-act="m:admin-salir">‹ Volver al pedido</button></div>
        <div class="tarjeta"><h3>Categorías y artículos</h3><p>Crea, edita o borra categorías y artículos. Lo que cambies aquí se ve en el pedido y en el mensaje al proveedor.</p></div>`;
      h += `<div class="sec"><h2>Unidades</h2><span>${this.unidades().length}</span></div>
        <div class="pad"><div class="opciones">${this.unidades().map((u) => `<button class="chip" data-act="m:uni-borrar" data-id="${esc(u)}">${esc(u)} <span style="color:#FF8F84;display:inline-grid">${P.ICO.x}</span></button>`).join("")}</div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:8px"><input class="campo" id="uni-n" placeholder="Nueva unidad, ej.: bandeja" autocomplete="off"><button class="btn oro" data-act="m:uni-nueva">Sumar</button></div></div>`;
      h += `<div class="sec"><h2>Categorías</h2><span>${p.cats.length}</span></div>`;
      h += `<button class="mas-tarea" data-act="m:cat-nueva">+ Nueva categoría</button>`;
      p.cats.forEach((c) => {
        const xs = p.arts.filter((a) => a.cat === c.id).sort((a, b) => a.n.localeCompare(b.n));
        h += `<div class="sec"><h2>${esc(c.n)}</h2><span>${xs.length} ${xs.length === 1 ? "artículo" : "artículos"}</span></div>
          <div class="pad" style="display:flex;gap:8px;margin-bottom:8px">${btn("cat-editar", c.id, "Editar categoría")}${btn("cat-borrar", c.id, "Borrar categoría", true)}</div>`;
        h += `<div class="lista">${xs.map((a) => fila(esc(a.n), `${esc(a.u)}${a.medio ? " · admite ½" : ""} · ${a.dias.map((x) => DIAS_C[x]).join(", ") || "sin días"}`,
          `<div style="display:flex;gap:8px;flex:none">${btn("editar", a.id, "Editar")}${btn("art-borrar", a.id, "Borrar", true)}</div>`)).join("") || `<div class="ajuste"><span class="tx"><small>Sin artículos todavía</small></span></div>`}</div>`;
        h += `<button class="mas-tarea" data-act="m:art-nuevo" data-id="${c.id}">+ Artículo en ${esc(c.n)}</button>`;
      });
      return h;
    },
    hojaNombreCat(c) {
      const p = D().pedidos;
      P.hoja(`<h2>${c ? "Editar categoría" : "Nueva categoría"}</h2><p class="bajada">Ej.: Charcutería, Fiambres, Pescadería.</p>
        <input class="campo" id="cn" value="${c ? esc(c.n) : ""}" placeholder="Nombre de la categoría" autocomplete="off">
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#cn", s).value.trim(); if (!n) return P.toast("Escribe el nombre");
          if (p.cats.some((x) => x !== c && x.n.toLowerCase() === n.toLowerCase())) return P.toast("Ya hay una categoría con ese nombre");
          if (c) c.n = n; else p.cats.push({ id: uid(), n });
          P.guardar(); P.cerrar(); P.refrescar(); P.toast(c ? "Categoría editada" : "Categoría creada");
        };
        setTimeout(() => $("#cn", s).focus(), 300);
      });
    },
    hojaBorrarCat(c) {
      const p = D().pedidos, xs = p.arts.filter((a) => a.cat === c.id), otras = p.cats.filter((x) => x !== c);
      const borrar = (destino) => {
        if (destino) xs.forEach((a) => { a.cat = destino; });
        else { p.arts = p.arts.filter((a) => a.cat !== c.id); xs.forEach((a) => { p.borrador[a.id] = undefined; }); p.borrador = JSON.parse(JSON.stringify(p.borrador)); }
        p.cats = otras; if (this.filtro === c.id) this.filtro = "todas"; P.guardar(); P.cerrar(); P.refrescar(); P.toast("Categoría borrada");
      };
      if (!xs.length) { P.hoja(`<h2>Borrar ${esc(c.n)}</h2><p class="bajada">No tiene artículos.</p><div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn" data-x="si" style="background:#D23A30;color:#fff">Borrar</button></div>`, (s) => { $('[data-x="no"]', s).onclick = P.cerrar; $('[data-x="si"]', s).onclick = () => borrar(null); }); return; }
      P.hoja(`<h2>Borrar ${esc(c.n)}</h2><p class="bajada">Tiene ${xs.length} ${xs.length === 1 ? "artículo" : "artículos"}. Elige a qué categoría pasarlos, o bórralos junto con la categoría.</p>
        ${otras.length ? `<label class="lbl">Pasarlos a</label><div class="opciones">${otras.map((x) => `<button class="chip" data-dest="${x.id}">${esc(x.n)}</button>`).join("")}</div>` : ""}
        <button class="borrar" data-x="todo">Borrar la categoría y sus artículos</button>
        <div class="botones"><button class="btn ancho2" data-x="no">Cancelar</button></div>`, (s) => {
        $('[data-x="no"]', s).onclick = P.cerrar;
        $$("[data-dest]", s).forEach((b) => b.onclick = () => borrar(b.dataset.dest));
        $('[data-x="todo"]', s).onclick = () => borrar(null);
      });
    },
    render() {
      if (this.admin && P.puede("admin")) return this.renderAdmin();
      const p = D().pedidos, hoy = hoyDow();
      const dias = [...new Set(p.arts.flatMap((a) => a.dias))].sort();
      let prox = ""; for (let k = 1; k <= 7 && !prox; k++) if (dias.includes((hoy + k) % 7)) prox = DIAS_L[(hoy + k) % 7];
      const nb = Object.keys(p.borrador).length;
      let h = P.puede("admin") ? `<div class="pad" style="margin-top:16px"><button class="btn ancho" data-act="m:admin">Categorías y artículos</button></div>` : "";
      h += `<div class="tarjeta"><h3>${p.arts.some((a) => a.dias.includes(hoy)) ? `Hoy, ${DIAS_L[hoy]}, es día de pedido` : `Hoy no se pide${prox ? `. El próximo pedido es el ${prox}` : ""}`}</h3>
        <p>Carga lo que hace falta y mándalo por WhatsApp. Los artículos que no se piden hoy aparecen en gris, pero igual puedes sumarlos.</p></div>`;
      h += `<div class="fila-chips">${[{ id: "todas", n: "Todas" }, ...p.cats].map((c) => `<button class="chip${this.filtro === c.id ? " on" : ""}" data-act="m:cat" data-id="${c.id}">${esc(c.n)}</button>`).join("")}</div>`;
      const lista = p.arts.filter((a) => this.filtro === "todas" || a.cat === this.filtro).sort((a, b) => (b.dias.includes(hoy) - a.dias.includes(hoy)) || a.n.localeCompare(b.n));
      h += sec("Artículos", `${nb} en el pedido`);
      h += lista.length ? `<div class="lista">${lista.map((a) => {
        const v = p.borrador[a.id] || 0, hoyOk = a.dias.includes(hoy);
        return `<div class="prod" style="${hoyOk ? "" : "opacity:.55"}"><button class="nom" data-act="m:editar" data-id="${a.id}"><b>${esc(a.n)}</b>
          <small>${esc(a.u)}${a.medio ? " · admite ½" : ""} · se pide ${a.dias.map((x) => DIAS_C[x]).join(", ") || "sin días"}</small></button>
          <div class="paso"><button data-act="m:menos" data-id="${a.id}" aria-label="Uno menos">−</button><input inputmode="decimal" data-ped="${a.id}" value="${v ? cant(v) : ""}" placeholder="0" class="${v ? "cambio" : ""}" aria-label="Cantidad de ${esc(a.n)}"><button data-act="m:mas" data-id="${a.id}" aria-label="Uno más">+</button></div></div>`;
      }).join("")}</div>` : vacio("No hay artículos en esta categoría.");
      h += botonMas("nuevo", "Agregar un artículo");
      if (nb) h += `<div class="guardar-conteo"><button class="btn oro ancho" data-act="m:enviar">Armar el pedido · ${nb} ${nb === 1 ? "artículo" : "artículos"}</button></div>`;
      if (p.historial.length) h += sec("Pedidos anteriores") + `<div class="lista">${p.historial.slice().reverse().slice(0, 8).map((x) => fila(`${fecha(x.ts)} · ${x.items.length} artículos`,
        `${esc(x.quien)} · ${hora(x.ts)} · ${x.recibido ? `llegó${x.recibido.falto.length ? `, faltó ${esc(x.recibido.falto.join(", "))}` : " completo"}` : "esperando la entrega"}`,
        x.recibido ? "" : `<button class="mini-btn" data-act="m:llego" data-id="${x.id}">Llegó</button>`)).join("")}</div>`;
      return h;
    },
    enlazar(s) {
      $$("[data-ped]", s).forEach((inp) => {
        inp.onfocus = () => inp.select();
        inp.onchange = () => { const a = D().pedidos.arts.find((x) => x.id === inp.dataset.ped); let v = num(inp.value.replace("½", ".5").replace(/^\./, "0.")); v = a && a.medio ? Math.round(v * 2) / 2 : Math.round(v); if (v > 0) D().pedidos.borrador[inp.dataset.ped] = v; else delete D().pedidos.borrador[inp.dataset.ped]; P.guardar(); P.refrescar(); };
      });
    },
    texto() {
      const p = D().pedidos;
      const l = [`*PEDIDO · ${DIAS_L[hoyDow()]} ${fecha(Date.now() - 6 * 3600e3)}*`, `Lo arma: ${P.quien()}`];
      p.cats.forEach((c) => {
        const xs = p.arts.filter((a) => a.cat === c.id && p.borrador[a.id]);
        if (!xs.length) return;
        l.push("", `*${c.n}*`); xs.forEach((a) => l.push(`• ${a.n}: ${cant(p.borrador[a.id])} ${a.u}`));
      });
      return l.join("\n");
    },
    accion(a, el) {
      const p = D().pedidos, id = el.dataset.id;
      if (a === "cat") { this.filtro = id; P.refrescar(); }
      else if (a === "cats" || a === "admin") { if (soloAdmin()) { this.admin = true; P.refrescar(); } }
      else if (a === "admin-salir") { this.admin = false; P.refrescar(); }
      else if (a === "uni-nueva") {
        if (!soloAdmin()) return; const inp = $("#uni-n"), v = inp ? inp.value.trim() : "";
        if (!v) return P.toast("Escribe la unidad"); const us = this.unidades();
        if (us.some((u) => u.toLowerCase() === v.toLowerCase())) return P.toast("Esa unidad ya está");
        us.push(v); P.guardar(); P.refrescar(); P.toast("Unidad sumada");
      }
      else if (a === "uni-borrar") {
        if (!soloAdmin()) return; const us = this.unidades(), i = us.indexOf(id); if (i < 0) return;
        us.splice(i, 1); P.guardar(); P.refrescar(); P.toast(`Quitada: ${id}`, () => { us.splice(i, 0, id); P.guardar(); P.refrescar(); });
      }
      else if (a === "cat-nueva") { if (soloAdmin()) this.hojaNombreCat(null); }
      else if (a === "cat-editar") { if (soloAdmin()) this.hojaNombreCat(p.cats.find((c) => c.id === id)); }
      else if (a === "cat-borrar") { if (soloAdmin()) this.hojaBorrarCat(p.cats.find((c) => c.id === id)); }
      else if (a === "art-nuevo") { if (soloAdmin()) this.hojaArt(null, id); }
      else if (a === "art-borrar") {
        if (!soloAdmin()) return;
        const x = p.arts.find((y) => y.id === id), i = p.arts.indexOf(x), v = p.borrador[id];
        p.arts.splice(i, 1); p.borrador[id] = undefined; p.borrador = JSON.parse(JSON.stringify(p.borrador)); P.guardar(); P.refrescar();
        P.toast(`Borrado: ${x.n}`, () => { p.arts.splice(i, 0, x); if (v) p.borrador[id] = v; P.guardar(); P.refrescar(); });
      }
      else if (a === "mas" || a === "menos") { const art = p.arts.find((x) => x.id === id), paso = art && art.medio ? 0.5 : 1; const v = Math.max(0, (p.borrador[id] || 0) + (a === "mas" ? paso : -paso)); if (v) p.borrador[id] = v; else delete p.borrador[id]; P.guardar(); P.refrescar(); }
      else if (a === "nuevo" || a === "editar") { if (soloAdmin()) this.hojaArt(a === "editar" ? p.arts.find((x) => x.id === id) : null); }
      else if (a === "enviar") {
        const tx = this.texto();
        P.hoja(`<h2>Pedido listo</h2><p class="bajada">Revísalo, mándalo y guárdalo para controlar la entrega.</p><div class="pase-doc" style="margin:0 0 16px;white-space:pre-wrap">${esc(tx.replace(/\*/g, ""))}</div>
          <div class="botones"><button class="btn" data-x="c">${P.ICO.copiar}Copiar</button><button class="btn" data-x="w">${P.ICO.wa}WhatsApp</button><button class="btn oro ancho2" data-x="g">Guardar como enviado</button></div>`, (s) => {
          $('[data-x="c"]', s).onclick = () => P.copiar(tx); $('[data-x="w"]', s).onclick = () => P.compartir(tx);
          $('[data-x="g"]', s).onclick = () => {
            const items = p.arts.filter((x) => p.borrador[x.id]).map((x) => ({ n: x.n, cant: p.borrador[x.id], u: x.u, cat: x.cat }));
            p.historial.push({ id: uid(), ts: Date.now(), quien: P.quien(), items, texto: tx }); if (p.historial.length > 200) p.historial.shift();
            p.borrador = {}; P.guardar(); P.cerrar(); P.refrescar(); P.toast("Pedido guardado. Cuando llegue, toca Llegó.");
          };
        });
      } else if (a === "llego") {
        const x = p.historial.find((y) => y.id === id); const falto = new Set();
        P.hoja(`<h2>¿Llegó todo?</h2><p class="bajada">Toca lo que faltó o vino mal. Lo demás queda como recibido.</p>
          <div class="elegir" style="max-height:none">${x.items.map((it, i) => `<button data-i="${i}">${esc(it.n)} · ${cant(it.cant)} ${esc(it.u)}<small>llegó</small></button>`).join("")}</div>
          <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
          $$("[data-i]", s).forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (falto.has(i)) falto.delete(i); else falto.add(i); b.classList.toggle("on", falto.has(i)); $("small", b).textContent = falto.has(i) ? "faltó" : "llegó"; });
          $('[data-x="no"]', s).onclick = P.cerrar;
          $('[data-x="si"]', s).onclick = () => { x.recibido = { quien: P.quien(), ts: Date.now(), falto: [...falto].map((i) => x.items[i].n) }; P.guardar(); P.cerrar(); P.refrescar(); P.toast(falto.size ? "Anotado lo que faltó. Déjalo dicho en el pase." : "Pedido recibido completo"); };
        });
      }
    },
    nuevaCat(n) {
      const p = D().pedidos, ya = p.cats.find((c) => c.n.toLowerCase() === n.toLowerCase()); if (ya) return ya.id;
      const c = { id: uid(), n }; p.cats.push(c); return c.id;
    },
    hojaCats() {
      const p = D().pedidos;
      const pintar = () => p.cats.map((c) => { const n = p.arts.filter((a) => a.cat === c.id).length; return `<div class="ajuste"><span class="tx"><b>${esc(c.n)}</b><small>${n} ${n === 1 ? "artículo" : "artículos"}</small></span><button class="mini-btn" style="background:#241F26;color:#F8F4EC" data-ren="${c.id}">Cambiar</button><button class="mini-btn" style="background:transparent;color:#FF8F84" data-del="${c.id}">Quitar</button></div>`; }).join("");
      P.hoja(`<h2>Categorías de pedido</h2><p class="bajada">Agrupan los artículos y ordenan el mensaje que le llega al proveedor.</p>
        <div class="lista" style="margin:0" id="cl">${pintar()}</div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:16px"><input class="campo" id="cn" placeholder="Ej.: Pescadería, Bebidas" autocomplete="off"><button class="btn oro" data-x="add">Crear</button></div>
        <div class="botones"><button class="btn oro ancho2" data-x="ok">Listo</button></div>`, (s) => {
        const enlazar = () => {
          $$("[data-del]", s).forEach((b) => b.onclick = () => {
            if (p.cats.length === 1) return P.toast("Tiene que quedar al menos una categoría");
            const id = b.dataset.del, resto = p.cats.filter((c) => c.id !== id), movidos = p.arts.filter((a) => a.cat === id);
            movidos.forEach((a) => { a.cat = resto[0].id; }); p.cats = resto; if (this.filtro === id) this.filtro = "todas";
            P.guardar(); $("#cl", s).innerHTML = pintar(); enlazar();
            P.toast(movidos.length ? `Quitada. ${movidos.length} ${movidos.length === 1 ? "artículo pasó" : "artículos pasaron"} a ${resto[0].n}.` : "Categoría quitada");
          });
          $$("[data-ren]", s).forEach((b) => b.onclick = () => {
            const c = p.cats.find((y) => y.id === b.dataset.ren), fila = b.closest(".ajuste");
            fila.innerHTML = `<input class="campo" value="${esc(c.n)}" style="flex:1"><button class="mini-btn">Guardar</button>`;
            const inp = $("input", fila); inp.focus();
            $("button", fila).onclick = () => { const v = inp.value.trim(); if (v) c.n = v; P.guardar(); $("#cl", s).innerHTML = pintar(); enlazar(); };
          });
        };
        enlazar();
        $('[data-x="add"]', s).onclick = () => { const v = $("#cn", s).value.trim(); if (!v) return P.toast("Escribe el nombre"); this.nuevaCat(v); P.guardar(); $("#cn", s).value = ""; $("#cl", s).innerHTML = pintar(); enlazar(); P.toast("Categoría creada"); };
        $('[data-x="ok"]', s).onclick = () => { P.cerrar(); P.refrescar(); };
      });
    },
    hojaArt(a, catId) {
      const p = D().pedidos, nuevo = !a;
      if (!p.cats.length) p.cats.push({ id: uid(), n: "General" });
      // un artículo nuevo arranca con la categoría, la unidad y los días del último que se creó
      const ult = p.ultimo && p.cats.some((c) => c.id === p.ultimo.cat) ? p.ultimo : (p.ultimo ? { ...p.ultimo, cat: null } : null);
      a = a || { n: "", cat: catId || (ult && ult.cat) || (this.filtro !== "todas" ? this.filtro : p.cats[0].id), u: (ult && ult.u) || "kg", dias: ult && ult.dias ? ult.dias.slice() : [0, 2, 4, 5] };
      let cat = a.cat, medio = !!a.medio, uni = a.u; const dias = a.dias.slice();
      P.hoja(`<h2>${nuevo ? "Nuevo artículo" : esc(a.n)}</h2>
        <label class="lbl">Nombre</label><input class="campo" id="an" value="${esc(a.n)}" placeholder="Ej.: Carne picada">
        <label class="lbl">Unidad de pedido</label><div class="opciones">${[...new Set([...this.unidades(), ...(a.u ? [a.u] : [])])].map((u) => `<button class="chip${u === a.u ? " on" : ""}" data-uu="${esc(u)}">${esc(u)}</button>`).join("")}<button class="chip" data-nu="1">+ Otra</button></div>
        <input class="campo" id="au" placeholder="Escribe la unidad nueva, ej.: bandeja" autocomplete="off" style="display:none;margin-top:8px">
        <label class="lbl">Categoría</label><div class="opciones">${p.cats.map((c) => `<button class="chip${c.id === cat ? " on" : ""}" data-c="${c.id}">${esc(c.n)}</button>`).join("")}<button class="chip" data-nc="1">+ Nueva</button></div>
        <input class="campo" id="anc" placeholder="Nombre de la categoría nueva, ej.: Pescadería" autocomplete="off" style="display:none;margin-top:8px">
        <label class="lbl">Días en que se puede pedir</label><div class="opciones">${chipsDias(dias, "data-d")}</div>
        <label class="lbl">Medias unidades</label><div class="opciones"><button class="chip${medio ? " on" : ""}" data-medio="1">Se puede pedir media unidad (½)</button></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${nuevo ? "" : `<button class="borrar" data-x="del">Quitar este artículo</button>`}`, (s) => {
        $$("[data-c]", s).forEach((b) => b.onclick = () => { cat = b.dataset.c; $$("[data-c]", s).forEach((x) => x.classList.toggle("on", x === b)); $("[data-nc]", s).classList.remove("on"); $("#anc", s).style.display = "none"; $("#anc", s).value = ""; });
        $$("[data-uu]", s).forEach((b) => b.onclick = () => { uni = b.dataset.uu; $$("[data-uu]", s).forEach((x) => x.classList.toggle("on", x === b)); $("[data-nu]", s).classList.remove("on"); $("#au", s).style.display = "none"; $("#au", s).value = ""; });
        $("[data-nu]", s).onclick = (ev) => { const i = $("#au", s); i.style.display = ""; i.focus(); $$("[data-uu]", s).forEach((x) => x.classList.remove("on")); ev.currentTarget.classList.add("on"); uni = null; };
        $("[data-nc]", s).onclick = (ev) => { const i = $("#anc", s); i.style.display = ""; i.focus(); $$("[data-c]", s).forEach((x) => x.classList.remove("on")); ev.currentTarget.classList.add("on"); cat = null; };
        toggleDias(s, "data-d", dias);
        $("[data-medio]", s).onclick = (ev) => { medio = !medio; ev.currentTarget.classList.toggle("on", medio); };
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#an", s).value.trim(); if (!n) return P.toast("Ponle un nombre");
          const nc = $("#anc", s).value.trim();
          if (nc) cat = this.nuevaCat(nc); else if (!cat) return P.toast("Escribe el nombre de la categoría nueva");
          const otra = $("#au", s).value.trim();
          if (otra) { uni = otra; const us = this.unidades(); if (!us.some((u) => u.toLowerCase() === otra.toLowerCase())) us.push(otra); }
          if (!uni) return P.toast("Elige la unidad");
          const datos = { n, u: uni, cat, dias, medio };
          if (!medio && p.borrador[a.id] % 1) p.borrador[a.id] = Math.ceil(p.borrador[a.id]);
          if (nuevo) { p.arts.push({ id: uid(), ...datos }); p.ultimo = { cat, u: uni, dias: dias.slice() }; } else Object.assign(a, datos);
          P.guardar(); P.cerrar(); P.refrescar(); P.toast("Guardado");
        };
        const del = $('[data-x="del"]', s); if (del) del.onclick = () => { p.arts = p.arts.filter((x) => x !== a); delete p.borrador[a.id]; P.guardar(); P.cerrar(); P.refrescar(); };
      });
    },
  };

  // ------------------------------------------------------------ VENCIMIENTOS
  const VIDA = [1, 2, 3, 4, 5, 7];
  const vencimientos = {
    n: "Vencimientos", c: "#F4C3A5",
    i: `<path d="M4 12.5 11.5 5H19v7.5L11.5 20z"/><circle cx="15" cy="9" r="1.4"/>`,
    activos() { return D().venc.items.filter((x) => x.estado === "activo").sort((a, b) => a.vence - b.vence); },
    estado(x) { const hoy = inicioDia(Date.now()); return x.vence < Date.now() ? "vencido" : x.vence < hoy + DIA ? "hoy" : x.vence < hoy + 2 * DIA ? "manana" : "ok"; },
    resumen() { const xs = this.activos().filter((x) => this.estado(x) === "vencido" || this.estado(x) === "hoy"); return xs.length ? `${xs.length} vencen hoy o ya vencieron` : `${this.activos().length} etiquetas activas`; },
    auto() {
      return this.activos().filter((x) => ["vencido", "hoy"].includes(this.estado(x))).map((x) => ({ id: "venc:" + x.id, n: `Usar o tirar ${x.n}`, sub: this.estado(x) === "vencido" ? `Venció el ${fecha(x.vence)}` : "Vence hoy", partida: x.partida, modulo: "vencimientos" }));
    },
    render() {
      const xs = this.activos();
      const grupos = [["vencido", "Vencido"], ["hoy", "Vence hoy"], ["manana", "Vence mañana"], ["ok", "Más adelante"]];
      let h = `<div class="tarjeta"><h3>Primero lo que vence primero</h3><p>Cada cosa que se elabora o se abre lleva su etiqueta. Aquí ves qué usar antes y qué ya no se puede servir.</p></div>`;
      if (!xs.length) h += sec("Etiquetas") + vacio("No hay etiquetas activas. Crea una cuando elabores o abras algo.");
      grupos.forEach(([k, t]) => {
        const g = xs.filter((x) => this.estado(x) === k); if (!g.length) return;
        h += sec(t, g.length) + `<div class="lista">${g.map((x) => fila(`${k === "vencido" ? '<span style="color:#FF8F84">● </span>' : k === "hoy" ? '<span style="color:#EEE3A1">● </span>' : ""}${esc(x.n)}`,
          `${esc(P.partida(x.partida).n)} · lo hizo ${esc(x.quien)} el ${fecha(x.hecho)} · vence ${fecha(x.vence)}`,
          `<button class="mini-btn" data-act="m:usado" data-id="${x.id}">Usado</button><button class="mini-btn" style="background:transparent;color:#FF8F84;margin-left:8px" data-act="m:tirar" data-id="${x.id}">Tirar</button>`)).join("")}</div>`;
      });
      h += botonMas("nueva", "Nueva etiqueta");
      return h;
    },
    accion(a, el) {
      const v = D().venc, x = v.items.find((y) => y.id === el.dataset.id);
      if (a === "usado") { x.estado = "usado"; x.cerrado = { quien: P.quien(), ts: Date.now() }; P.guardar(); P.refrescar(); P.toast(`${x.n}: usado`, () => { x.estado = "activo"; P.guardar(); P.refrescar(); }); }
      else if (a === "tirar") mermas.hoja({ n: x.n, motivo: "vencido", alGuardar: () => { x.estado = "tirado"; x.cerrado = { quien: P.quien(), ts: Date.now() }; } });
      else if (a === "nueva") this.hoja();
    },
    hoja() {
      let dias = 3, part = "cocina";
      const sug = [...new Set([...D().productos.map((p) => p.n), ...D().recetas.map((r) => r.n)])];
      P.hoja(`<h2>Nueva etiqueta</h2><p class="bajada">Queda con tu nombre, la fecha y la hora.</p>
        <label class="lbl">Qué es</label><input class="campo" id="vn" list="vsug" placeholder="Ej.: Salsa bolognesa" autocomplete="off"><datalist id="vsug">${sug.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
        <label class="lbl">Dura</label><div class="opciones">${VIDA.map((d) => `<button class="chip${d === dias ? " on" : ""}" data-v="${d}">${d} ${d === 1 ? "día" : "días"}</button>`).join("")}</div>
        <label class="lbl">Partida</label><div class="opciones">${P.partidas.filter((p) => p.id !== "general").map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-p="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Crear etiqueta</button></div>`, (s) => {
        $$("[data-v]", s).forEach((b) => b.onclick = () => { dias = +b.dataset.v; $$("[data-v]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $$("[data-p]", s).forEach((b) => b.onclick = () => { part = b.dataset.p; $$("[data-p]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#vn", s).value.trim(); if (!n) return P.toast("Escribe qué es");
          const ahora = Date.now(), x = { id: uid(), n, partida: part, hecho: ahora, vence: inicioDia(ahora) + dias * DIA + 18 * 3600e3, quien: P.quien(), estado: "activo" };
          D().venc.items.push(x); D().venc.items = D().venc.items.filter((y) => y.estado === "activo" || ahora - y.vence < 60 * DIA);
          P.guardar(); P.refrescar();
          const tx = `${n.toUpperCase()}\nElaborado: ${fecha(ahora)} ${hora(ahora)}\nVence: ${fecha(x.vence)}\nPor: ${P.quien()}`;
          P.hoja(`<h2>Etiqueta lista</h2><p class="bajada">Cópiala en la cinta o en el rótulo del envase.</p>
            <div class="pase-doc" style="margin:0 0 16px;font-size:16px;white-space:pre-wrap;text-align:center">${esc(tx)}</div>
            <div class="botones"><button class="btn" data-x="c">${P.ICO.copiar}Copiar</button><button class="btn oro" data-x="ok">Listo</button></div>`, (s2) => {
            $('[data-x="c"]', s2).onclick = () => P.copiar(tx); $('[data-x="ok"]', s2).onclick = P.cerrar;
          });
        };
        setTimeout(() => $("#vn", s).focus(), 300);
      });
    },
  };

  // ------------------------------------------------------------ TEMPERATURAS
  const temperaturas = {
    n: "Temperaturas", c: "#A9D3EE",
    i: `<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>`,
    ultima(eq) { return D().temp.lecturas.filter((l) => l.eq === eq.id).sort((a, b) => b.ts - a.ts)[0]; },
    fuera(eq, t) { return t < eq.min || t > eq.max; },
    faltan() { const k = P.hoyK(), t = P.turno(); return D().temp.equipos.filter((e) => !D().temp.lecturas.some((l) => l.eq === e.id && P.diaDe(l.ts) === k && l.turno === t)); },
    resumen() { const f = this.faltan().length; const mal = D().temp.equipos.filter((e) => { const u = this.ultima(e); return u && this.fuera(e, u.t); }).length; return mal ? `${mal} fuera de rango` : f ? `Faltan ${f} en este turno` : "Todo anotado en este turno"; },
    auto() { const f = this.faltan(); return f.length ? [{ id: "temp:" + P.hoyK() + P.turno(), n: "Anotar temperaturas", sub: `Faltan ${f.map((e) => e.n).join(", ")}`, partida: "general", modulo: "temperaturas" }] : []; },
    render() {
      const t = D().temp;
      let h = `<div class="tarjeta"><h3>Una lectura por equipo en cada turno</h3><p>Si algo sale del rango, anota qué hiciste. Así queda el registro de que se actuó a tiempo.</p></div>`;
      h += sec("Equipos", `${t.equipos.length - this.faltan().length}/${t.equipos.length} en este turno`);
      h += t.equipos.length ? `<div class="modulos">${t.equipos.map((e) => {
        const u = this.ultima(e), mal = u && this.fuera(e, u.t);
        return `<button class="modulo" style="--c:${mal ? "#D23A30" : "#A9D3EE"};min-height:118px" data-act="m:anotar" data-id="${e.id}">
          <b style="margin:0">${esc(e.n)}</b><small>Rango ${e.min} a ${e.max} °C</small>
          <span style="margin-top:auto;font-family:Mono;font-weight:700;font-size:26px;color:${mal ? "#FF8F84" : u ? "#F8F4EC" : "#877B71"}">${u ? `${u.t}°` : "—"}</span>
          <small>${u ? `${esc(u.quien)} · ${P.hace(u.ts)}` : "Sin lecturas"}</small></button>`;
      }).join("")}</div>` : vacio("Agrega las cámaras, heladeras y freezers de la cocina.");
      h += botonMas("equipo", "Agregar un equipo");
      const ult = t.lecturas.slice().sort((a, b) => b.ts - a.ts).slice(0, 12);
      if (ult.length) h += sec("Últimas lecturas") + `<div class="lista">${ult.map((l) => {
        const e = t.equipos.find((x) => x.id === l.eq) || { n: "Equipo quitado", min: -99, max: 99 };
        return fila(`${esc(e.n)}: ${l.t} °C${this.fuera(e, l.t) ? ' <span style="color:#FF8F84">fuera de rango</span>' : ""}`, `${esc(l.quien)} · ${fecha(l.ts)} ${hora(l.ts)}${l.accion ? ` · ${esc(l.accion)}` : ""}`);
      }).join("")}</div>`;
      return h;
    },
    accion(a, el) {
      if (a === "equipo") { if (soloAdmin()) this.hojaEquipo(); return; }
      const e = D().temp.equipos.find((x) => x.id === el.dataset.id);
      const u = this.ultima(e); let v = u ? u.t : e.tipo === "congelado" ? -18 : 3;
      const ACC = ["Cerré bien la puerta", "Moví la mercadería", "Avisé a mantenimiento", "Bajé el termostato"];
      let acc = "";
      P.hoja(`<h2>${esc(e.n)}</h2><p class="bajada">Rango correcto: ${e.min} a ${e.max} °C.</p>
        <div class="paso" style="justify-content:center;gap:8px"><button data-s="-1" style="width:56px;height:56px">−</button><input id="tv" inputmode="decimal" value="${v}" style="width:110px;height:56px;font-size:26px"><button data-s="1" style="width:56px;height:56px">+</button></div>
        <div id="ta" style="display:none"><label class="lbl" style="color:#FF8F84">Está fuera de rango. ¿Qué hiciste?</label><div class="opciones">${ACC.map((x) => `<button class="chip" data-a="${esc(x)}">${esc(x)}</button>`).join("")}</div>
        <input class="campo" id="to" placeholder="Otra cosa" style="margin-top:8px"></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Anotar</button></div>
        ${P.puede("admin") ? `<button class="borrar" data-x="edit" style="color:#BFB5AA">Cambiar el nombre o el rango</button>` : ""}`, (s) => {
        const inp = $("#tv", s), ta = $("#ta", s);
        const ver = () => { v = num(inp.value); ta.style.display = this.fuera(e, v) ? "" : "none"; };
        $$("[data-s]", s).forEach((b) => b.onclick = () => { inp.value = (num(inp.value) + 0.5 * +b.dataset.s).toFixed(1).replace(".0", ""); ver(); });
        inp.oninput = ver; ver();
        $$("[data-a]", s).forEach((b) => b.onclick = () => { acc = b.dataset.a; $$("[data-a]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          ver(); const otra = $("#to", s).value.trim();
          if (this.fuera(e, v) && !acc && !otra) return P.toast("Cuenta qué hiciste antes de guardar");
          D().temp.lecturas.push({ id: uid(), eq: e.id, t: v, quien: P.quien(), ts: Date.now(), turno: P.turno(), accion: this.fuera(e, v) ? (otra || acc) : "" });
          if (D().temp.lecturas.length > 4000) D().temp.lecturas.splice(0, 500);
          P.guardar(); P.cerrar(); P.refrescar(); P.toast(this.fuera(e, v) ? "Anotado. Vuelve a medir en un rato." : `${e.n}: ${v} °C`);
        };
        const ed = $('[data-x="edit"]', s); if (ed) ed.onclick = () => this.hojaEquipo(e);
      });
    },
    hojaEquipo(e) {
      const nuevo = !e; e = e || { n: "", tipo: "frio", min: 0, max: 5 };
      P.hoja(`<h2>${nuevo ? "Nuevo equipo" : esc(e.n)}</h2>
        <label class="lbl">Nombre</label><input class="campo" id="en" value="${esc(e.n)}" placeholder="Ej.: Cámara de verduras">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Mínimo °C</label><input class="campo" id="emi" inputmode="decimal" value="${e.min}"></div><div><label class="lbl">Máximo °C</label><input class="campo" id="ema" inputmode="decimal" value="${e.max}"></div></div>
        <div class="opciones" style="margin-top:8px"><button class="chip" data-r="0,4">Cámara 0 a 4</button><button class="chip" data-r="0,5">Heladera 0 a 5</button><button class="chip" data-r="-25,-18">Freezer −25 a −18</button><button class="chip" data-r="65,90">Baño maría 65 a 90</button></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${nuevo ? "" : `<button class="borrar" data-x="del">Quitar este equipo</button>`}`, (s) => {
        $$("[data-r]", s).forEach((b) => b.onclick = () => { const [a, z] = b.dataset.r.split(","); $("#emi", s).value = a; $("#ema", s).value = z; });
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#en", s).value.trim(); if (!n) return P.toast("Ponle un nombre");
          let min = num($("#emi", s).value), max = num($("#ema", s).value); if (min > max) [min, max] = [max, min];
          const datos = { n, min, max, tipo: max <= -10 ? "congelado" : "frio" };
          if (nuevo) D().temp.equipos.push({ id: uid(), ...datos }); else Object.assign(e, datos);
          P.guardar(); P.cerrar(); P.refrescar();
        };
        const del = $('[data-x="del"]', s); if (del) del.onclick = () => { D().temp.equipos = D().temp.equipos.filter((x) => x !== e); P.guardar(); P.cerrar(); P.refrescar(); };
      });
    },
  };

  // ------------------------------------------------------------ ACEITE
  const aceite = {
    n: "Aceite", c: "#EEE3A1",
    i: `<path d="M12 4c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 10.5 9 8 12 4z"/>`,
    ultimoCambio(f) { return D().aceite.regs.filter((r) => r.fr === f.id && r.tipo === "cambio").sort((a, b) => b.ts - a.ts)[0]; },
    dias(f) { const u = this.ultimoCambio(f); return u ? (Date.now() - u.ts) / DIA : Infinity; },
    vencidas() { return D().aceite.freidoras.filter((f) => this.dias(f) >= f.cada); },
    resumen() { const v = this.vencidas(); return v.length ? `${v.length === 1 ? "Toca cambiar una freidora" : `Toca cambiar ${v.length} freidoras`}` : "Aceite al día"; },
    auto() { return this.vencidas().map((f) => ({ id: "aceite:" + f.id + ":" + (this.ultimoCambio(f) || { ts: 0 }).ts, n: `Cambiar el aceite de ${f.n}`, sub: isFinite(this.dias(f)) ? `Último cambio hace ${Math.floor(this.dias(f))} días` : "Sin cambios anotados", partida: "cocina", modulo: "aceite" })); },
    render() {
      const a = D().aceite;
      let h = `<div class="tarjeta"><h3>Aceite limpio, fritura pareja</h3><p>Anota cada cambio y cada filtrado. Te aviso en Turno cuando a una freidora le toca aceite nuevo.</p></div>` + sec("Freidoras");
      h += a.freidoras.length ? `<div class="lista">${a.freidoras.map((f) => {
        const d = this.dias(f), pct = isFinite(d) ? Math.min(100, (d / f.cada) * 100) : 100, mal = d >= f.cada;
        return `<div class="prod${mal ? " cero" : d >= f.cada - 1 ? " bajo" : ""}"><button class="nom" data-act="m:editar" data-id="${f.id}"><b>${esc(f.n)}</b>
          <small>${isFinite(d) ? `Cambio hace ${d < 1 ? "menos de un día" : Math.floor(d) + (Math.floor(d) === 1 ? " día" : " días")}` : "Sin cambios anotados"} · se cambia cada ${f.cada} días</small><div class="barra"><i style="width:${pct}%"></i></div></button>
          <div class="paso"><button class="mini-btn" style="width:auto" data-act="m:cambio" data-id="${f.id}">Cambié</button><button class="mini-btn" style="width:auto;background:#241F26;color:#F8F4EC" data-act="m:filtro" data-id="${f.id}">Filtré</button></div></div>`;
      }).join("")}</div>` : vacio("Agrega las freidoras de la cocina.");
      h += botonMas("nueva", "Agregar una freidora");
      const regs = a.regs.slice().sort((x, y) => y.ts - x.ts).slice(0, 10);
      if (regs.length) h += sec("Historial") + `<div class="lista">${regs.map((r) => fila(`${r.tipo === "cambio" ? "Cambio de aceite" : "Filtrado"} · ${esc((a.freidoras.find((f) => f.id === r.fr) || { n: "Freidora quitada" }).n)}`, `${esc(r.quien)} · ${fecha(r.ts)} ${hora(r.ts)}`)).join("")}</div>`;
      return h;
    },
    accion(a, el) {
      const A = D().aceite, f = A.freidoras.find((x) => x.id === el.dataset.id);
      if (a === "cambio" || a === "filtro") { A.regs.push({ id: uid(), fr: f.id, tipo: a === "cambio" ? "cambio" : "filtrado", quien: P.quien(), ts: Date.now() }); P.guardar(); P.refrescar(); P.toast(a === "cambio" ? `${f.n}: aceite nuevo` : `${f.n}: filtrado`); }
      else if ((a === "nueva" || a === "editar") && soloAdmin()) {
        const nuevo = a === "nueva", x = f || { n: "", cada: 3 };
        P.hoja(`<h2>${nuevo ? "Nueva freidora" : esc(x.n)}</h2><label class="lbl">Nombre</label><input class="campo" id="fn" value="${esc(x.n)}" placeholder="Ej.: Freidora 3 · pescado">
          <label class="lbl">Se cambia cada</label><div class="opciones">${[1, 2, 3, 4, 5, 7].map((d) => `<button class="chip${d === x.cada ? " on" : ""}" data-d="${d}">${d} ${d === 1 ? "día" : "días"}</button>`).join("")}</div>
          <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${nuevo ? "" : `<button class="borrar" data-x="del">Quitar esta freidora</button>`}`, (s) => {
          let cada = x.cada;
          $$("[data-d]", s).forEach((b) => b.onclick = () => { cada = +b.dataset.d; $$("[data-d]", s).forEach((y) => y.classList.toggle("on", y === b)); });
          $('[data-x="no"]', s).onclick = P.cerrar;
          $('[data-x="si"]', s).onclick = () => { const n = $("#fn", s).value.trim(); if (!n) return P.toast("Ponle un nombre"); if (nuevo) A.freidoras.push({ id: uid(), n, cada }); else Object.assign(x, { n, cada }); P.guardar(); P.cerrar(); P.refrescar(); };
          const del = $('[data-x="del"]', s); if (del) del.onclick = () => { A.freidoras = A.freidoras.filter((y) => y !== x); P.guardar(); P.cerrar(); P.refrescar(); };
        });
      }
    },
  };

  // ------------------------------------------------------------ MERMAS
  const MOTIVOS = [{ id: "vencido", n: "Vencido" }, { id: "mal", n: "Mal estado" }, { id: "error", n: "Error de producción" }, { id: "devuelto", n: "Devuelto del salón" }, { id: "caida", n: "Se cayó o se quemó" }, { id: "otro", n: "Otro" }];
  const mermas = {
    n: "Mermas", c: "#D23A30",
    i: `<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>`,
    semana() { const d = Date.now() - 7 * DIA; return D().mermas.filter((m) => m.ts >= d); },
    resumen() { const s = this.semana(); return s.length ? `${s.length} en los últimos 7 días` : "Nada tirado esta semana"; },
    render() {
      const s = this.semana(), total = s.reduce((a, m) => a + (m.costo || 0), 0);
      const por = MOTIVOS.map((m) => ({ ...m, k: s.filter((x) => x.motivo === m.id).length })).filter((m) => m.k);
      const max = Math.max(1, ...por.map((m) => m.k));
      let h = `<div class="tarjeta"><h3>${s.length ? `${s.length} ${s.length === 1 ? "registro" : "registros"} en 7 días${total ? ` · ${pesos(total)}` : ""}` : "Sin mermas en 7 días"}</h3>
        <p>Lo que se tira cuesta plata. Anotarlo muestra dónde se pierde y qué conviene producir en menor cantidad.</p>
        ${por.map((m) => `<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:13px;color:#BFB5AA"><span>${m.n}</span><b style="font-family:Mono;color:#F8F4EC">${m.k}</b></div><div class="barra"><i style="width:${(m.k / max) * 100}%;background:#D23A30"></i></div></div>`).join("")}</div>`;
      const ult = D().mermas.slice().sort((a, b) => b.ts - a.ts).slice(0, 20);
      h += sec("Últimas mermas") + (ult.length ? `<div class="lista">${ult.map((m) => fila(`${esc(m.n)} · ${m.cant} ${esc(m.u)}`, `${esc((MOTIVOS.find((x) => x.id === m.motivo) || MOTIVOS[5]).n)} · ${esc(m.quien)} · ${fecha(m.ts)}${m.costo ? ` · ${pesos(m.costo)}` : ""}`)).join("")}</div>` : vacio("Todavía no hay mermas anotadas."));
      h += botonMas("nueva", "Anotar una merma");
      return h;
    },
    accion(a) { if (a === "nueva") this.hoja({}); },
    hoja(o) {
      let motivo = o.motivo || "mal", u = "porc.";
      const sug = [...new Set([...D().productos.map((p) => p.n), ...D().recetas.map((r) => r.n), ...D().pedidos.arts.map((x) => x.n)])];
      P.hoja(`<h2>Anotar merma</h2><p class="bajada">Qué se tiró, cuánto y por qué.</p>
        <label class="lbl">Qué</label><input class="campo" id="mn" list="msug" value="${esc(o.n || "")}" placeholder="Ej.: Milanesa" autocomplete="off"><datalist id="msug">${sug.map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Cantidad</label><input class="campo" id="mc" inputmode="decimal" value="1"></div><div><label class="lbl">Costo aproximado</label><input class="campo" id="mp" inputmode="numeric" placeholder="Opcional"></div></div>
        <label class="lbl">Unidad</label><div class="opciones">${["porc.", "u", "kg", "lt"].map((x) => `<button class="chip${x === u ? " on" : ""}" data-u="${x}">${x}</button>`).join("")}</div>
        <label class="lbl">Motivo</label><div class="opciones">${MOTIVOS.map((m) => `<button class="chip${m.id === motivo ? " on" : ""}" data-m="${m.id}">${m.n}</button>`).join("")}</div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn rojo" data-x="si">Anotar</button></div>`, (s) => {
        $$("[data-u]", s).forEach((b) => b.onclick = () => { u = b.dataset.u; $$("[data-u]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $$("[data-m]", s).forEach((b) => b.onclick = () => { motivo = b.dataset.m; $$("[data-m]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#mn", s).value.trim(); if (!n) return P.toast("Escribe qué se tiró");
          D().mermas.push({ id: uid(), n, cant: num($("#mc", s).value) || 1, u, motivo, costo: num($("#mp", s).value), quien: P.quien(), ts: Date.now() });
          if (D().mermas.length > 3000) D().mermas.splice(0, 300);
          if (o.alGuardar) o.alGuardar();
          P.guardar(); P.cerrar(); P.refrescar(); P.toast("Merma anotada");
        };
      });
    },
  };

  // ------------------------------------------------------------ PROCESOS
  function achicarFoto(file, cb) {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL("image/jpeg", 0.72)); }; img.onerror = () => cb(null); img.src = r.result; };
    r.onerror = () => cb(null); r.readAsDataURL(file);
  }
  const procesos = {
    n: "Procesos", c: "#C8BFEF",
    i: `<path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h6"/>`,
    resumen() { return `${D().procesos.length} procesos escritos`; },
    render() {
      let h = `<div class="tarjeta"><h3>Que se haga igual, esté quien esté</h3><p>Cada proceso paso a paso y con foto. Si alguien nuevo entra al turno, lo lee aquí.</p></div>`;
      P.partidas.forEach((p) => {
        const xs = D().procesos.filter((x) => x.partida === p.id); if (!xs.length) return;
        h += sec(p.n, xs.length) + `<div class="lista">${xs.map((x) => `<button class="ajuste" data-act="m:ver" data-id="${x.id}"><span class="tx"><b>${esc(x.n)}</b><small>${x.pasos.length} pasos${x.foto ? " · con foto" : ""} · ${esc(x.quien)}, ${fecha(x.ts)}</small></span>${P.ICO.flecha}</button>`).join("")}</div>`;
      });
      if (!D().procesos.length) h += vacio("Todavía no hay procesos escritos.");
      h += botonMas("nuevo", "Escribir un proceso");
      return h;
    },
    accion(a, el) {
      const x = D().procesos.find((y) => y.id === el.dataset.id);
      if (a === "ver") {
        P.hoja(`<h2>${esc(x.n)}</h2><p class="bajada">${esc(P.partida(x.partida).n)} · actualizado por ${esc(x.quien)} el ${fecha(x.ts)}</p>
          ${x.foto ? `<img src="${x.foto}" alt="" style="width:100%;border-radius:16px;margin-bottom:16px">` : ""}
          <ol style="margin:0;padding-left:24px;font-size:16px;line-height:1.5">${x.pasos.map((p) => `<li style="margin-bottom:8px">${esc(p)}</li>`).join("")}</ol>
          <div class="botones"><button class="btn" data-x="c">${P.ICO.copiar}Copiar</button><button class="btn oro" data-x="ok">Listo</button></div>${P.puede("admin") ? `<button class="borrar" data-x="e" style="color:#BFB5AA">Editar el proceso</button>` : ""}`, (s) => {
          $('[data-x="c"]', s).onclick = () => P.copiar(`${x.n}\n` + x.pasos.map((p, i) => `${i + 1}. ${p}`).join("\n"));
          $('[data-x="ok"]', s).onclick = P.cerrar; const e = $('[data-x="e"]', s); if (e) e.onclick = () => this.editar(x);
        });
      } else if (a === "nuevo" && soloAdmin()) this.editar(null);
    },
    editar(x) {
      const nuevo = !x; x = x || { n: "", partida: "cocina", pasos: [], foto: null };
      let part = x.partida, foto = x.foto;
      P.hoja(`<h2>${nuevo ? "Nuevo proceso" : "Editar proceso"}</h2>
        <label class="lbl">Nombre</label><input class="campo" id="pn" value="${esc(x.n)}" placeholder="Ej.: Apertura de la plaza fría">
        <label class="lbl">Partida</label><div class="opciones">${P.partidas.map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-p="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
        <label class="lbl">Pasos, uno por línea</label><textarea class="campo" id="pp" style="min-height:160px" placeholder="Prender la plancha&#10;Limpiar con el raspín&#10;...">${esc(x.pasos.join("\n"))}</textarea>
        <label class="lbl">Foto</label><div id="pf">${foto ? `<img src="${foto}" alt="" style="width:100%;border-radius:16px">` : ""}</div>
        <label class="btn ancho" style="margin-top:8px">Elegir una foto<input type="file" accept="image/*" id="pi" style="display:none"></label>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${nuevo ? "" : `<button class="borrar" data-x="del">Quitar este proceso</button>`}`, (s) => {
        $$("[data-p]", s).forEach((b) => b.onclick = () => { part = b.dataset.p; $$("[data-p]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $("#pi", s).onchange = (ev) => { const f = ev.target.files[0]; if (!f) return; achicarFoto(f, (u) => { if (!u) return P.toast("No pude leer esa foto"); foto = u; $("#pf", s).innerHTML = `<img src="${u}" alt="" style="width:100%;border-radius:16px">`; }); };
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const n = $("#pn", s).value.trim(), pasos = $("#pp", s).value.split("\n").map((l) => l.replace(/^\s*\d+[.)-]\s*/, "").trim()).filter(Boolean);
          if (!n || !pasos.length) return P.toast("Ponle nombre y al menos un paso");
          const datos = { n, partida: part, pasos, foto, quien: P.quien(), ts: Date.now() };
          if (nuevo) D().procesos.push({ id: uid(), ...datos }); else Object.assign(x, datos);
          P.guardar(); P.cerrar(); P.refrescar(); P.toast("Proceso guardado");
        };
        const del = $('[data-x="del"]', s); if (del) del.onclick = () => { D().procesos = D().procesos.filter((y) => y !== x); P.guardar(); P.cerrar(); P.refrescar(); };
      });
    },
  };

  // ------------------------------------------------------------ LIMPIEZA
  const limpieza = {
    n: "Limpieza", c: "#A6DDBE",
    i: `<path d="M7 21l2-9h6l2 9"/><path d="M12 12V3"/>`,
    deHoy() { const dw = hoyDow(), t = P.turno(); return D().limpieza.tareas.filter((x) => x.dias.includes(dw) && (x.turno === "ambos" || x.turno === t)); },
    hechas(k = P.hoyK()) { return (D().limpieza.hechas[k] = D().limpieza.hechas[k] || {}); },
    resumen() { const xs = this.deHoy(), h = this.hechas(); const f = xs.filter((x) => !h[x.id + P.turno()]).length; return xs.length ? (f ? `Faltan ${f} de ${xs.length} en este turno` : "Limpieza del turno hecha") : "Nada para este turno"; },
    render() {
      const xs = this.deHoy(), h = this.hechas(), t = P.turno();
      let r = `<div class="tarjeta"><h3>Limpieza del turno ${t}</h3><p>Cada uno marca lo que limpió. Abajo está la semana completa para ver qué se cumplió.</p></div>`;
      r += sec("Hoy", `${xs.filter((x) => h[x.id + t]).length}/${xs.length}`);
      r += xs.length ? `<div class="lista">${xs.map((x) => { const d = h[x.id + t]; const p = P.partida(x.partida);
        return `<button class="tarea${d ? " hecha" : ""}" data-act="m:marcar" data-id="${x.id}"><span class="caja">${P.ICO.check}</span><span class="tx"><b>${esc(x.n)}</b>${d ? `<small>${esc(d.quien)} · ${hora(d.ts)}</small>` : ""}</span>${x.partida !== "general" ? `<span class="etq" style="--c:${p.c}">${esc(p.n)}</span>` : ""}</button>`; }).join("")}</div>` : vacio("No hay limpieza programada para este turno.");
      // semana
      const lunes = (() => { const d = new Date(Date.now() - 6 * 3600e3); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
      const dias = [...Array(7)].map((_, i) => { const d = new Date(lunes); d.setDate(lunes.getDate() + i); return d; });
      const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      r += sec("La semana") + `<div class="tarjeta" style="padding:16px;overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
        <tr><th></th>${dias.map((d) => `<th style="font-family:Mono;color:#877B71;font-weight:700;padding:8px 0">${DIAS_C[d.getDay()].slice(0, 2)}</th>`).join("")}</tr>
        ${D().limpieza.tareas.map((x) => `<tr><td style="padding:8px 8px 8px 0;color:#BFB5AA;max-width:130px">${esc(x.n)}</td>${dias.map((d) => {
          if (!x.dias.includes(d.getDay())) return `<td></td>`;
          const hk = D().limpieza.hechas[key(d)] || {}; const ok = Object.keys(hk).some((k) => k.startsWith(x.id));
          const pasado = key(d) < P.hoyK();
          return `<td style="text-align:center"><span style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:8px;background:${ok ? "#A6DDBE" : pasado ? "rgba(210,58,48,.35)" : "#241F26"};color:#0C0B0D;font-weight:800">${ok ? "✓" : ""}</span></td>`;
        }).join("")}</tr>`).join("")}</table></div>`;
      r += botonMas("nueva", "Agregar una limpieza");
      if (D().limpieza.tareas.length && P.puede("admin")) r += `<div class="lista" style="margin-top:16px">${D().limpieza.tareas.map((x) => fila(esc(x.n), `${x.dias.map((d) => DIAS_C[d]).join(", ")} · ${x.turno === "ambos" ? "los dos turnos" : "turno " + x.turno}`, `<button class="mini-btn" style="background:transparent;color:#FF8F84" data-act="m:quitar" data-id="${x.id}">Quitar</button>`)).join("")}</div>`;
      return r;
    },
    accion(a, el) {
      const L = D().limpieza, id = el.dataset.id;
      if (a === "marcar") { const h = this.hechas(), k = id + P.turno(); if (h[k]) delete h[k]; else h[k] = { quien: P.quien(), ts: Date.now() }; P.guardar(); P.refrescar(); }
      else if (a === "quitar" && soloAdmin()) { L.tareas = L.tareas.filter((x) => x.id !== id); P.guardar(); P.refrescar(); }
      else if (a === "nueva" && soloAdmin()) {
        let part = "general", turno = "ambos"; const dias = [];
        P.hoja(`<h2>Nueva limpieza</h2><label class="lbl">Qué se limpia</label><input class="campo" id="ln" placeholder="Ej.: Freezer por dentro">
          <label class="lbl">Qué días</label><div class="opciones">${chipsDias(dias, "data-d")}</div>
          <label class="lbl">Turno</label><div class="opciones">${["AM", "PM", "ambos"].map((t) => `<button class="chip${t === turno ? " on" : ""}" data-t="${t}">${t === "ambos" ? "Los dos" : t}</button>`).join("")}</div>
          <label class="lbl">Partida</label><div class="opciones">${P.partidas.map((p) => `<button class="chip${p.id === part ? " on" : ""}" data-p="${p.id}" style="--c:${p.c}"><span class="pt"></span>${p.n}</button>`).join("")}</div>
          <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Agregar</button></div>`, (s) => {
          toggleDias(s, "data-d", dias);
          $$("[data-t]", s).forEach((b) => b.onclick = () => { turno = b.dataset.t; $$("[data-t]", s).forEach((y) => y.classList.toggle("on", y === b)); });
          $$("[data-p]", s).forEach((b) => b.onclick = () => { part = b.dataset.p; $$("[data-p]", s).forEach((y) => y.classList.toggle("on", y === b)); });
          $('[data-x="no"]', s).onclick = P.cerrar;
          $('[data-x="si"]', s).onclick = () => { const n = $("#ln", s).value.trim(); if (!n || !dias.length) return P.toast("Pon qué se limpia y al menos un día"); L.tareas.push({ id: uid(), n, partida: part, dias, turno }); P.guardar(); P.cerrar(); P.refrescar(); };
        });
      }
    },
  };

  // ------------------------------------------------------------ RECETAS
  const costo = (r) => r.ings.reduce((a, i) => a + num(i.cant) * num(i.precio), 0);
  const recetas = {
    n: "Recetas", c: "#F6A6B2",
    i: `<path d="M5 5h10a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M9 9h5M9 13h5"/>`,
    resumen() { return `${D().recetas.length} fichas técnicas`; },
    render() {
      let h = `<div class="tarjeta"><h3>Fichas técnicas con costo</h3><p>Rendimiento, ingredientes y cuánto cuesta cada porción. Cambia las porciones y la receta se ajusta sola.</p></div>`;
      const cats = [...new Set(D().recetas.map((r) => r.cat || "Sin categoría"))];
      cats.forEach((c) => {
        const xs = D().recetas.filter((r) => (r.cat || "Sin categoría") === c);
        h += sec(esc(c), xs.length) + `<div class="lista">${xs.map((r) => `<button class="ajuste" data-act="m:ver" data-id="${r.id}"><span class="tx"><b>${esc(r.n)}</b><small>Rinde ${r.rinde} ${esc(r.u)} · ${costo(r) ? `${pesos(costo(r) / Math.max(1, r.rinde))} la porción` : "sin precios"}</small></span>${P.ICO.flecha}</button>`).join("")}</div>`;
      });
      if (!D().recetas.length) h += vacio("Todavía no hay recetas cargadas.");
      h += botonMas("nueva", "Cargar una receta");
      if (D().ejemplo) h += `<p class="aviso-demo">Los precios de ejemplo son inventados.</p>`;
      return h;
    },
    accion(a, el) {
      const r = D().recetas.find((x) => x.id === el.dataset.id);
      if (a === "ver") this.ver(r, r.rinde);
      else if (a === "nueva" && soloAdmin()) this.editar(null);
    },
    ver(r, porc) {
      const k = porc / r.rinde, c = costo(r);
      const f = (n) => (Math.round(n * 100) / 100).toLocaleString("es-AR");
      P.hoja(`<h2>${esc(r.n)}</h2><p class="bajada">Rinde ${r.rinde} ${esc(r.u)}${c ? ` · costo total ${pesos(c)} · ${pesos(c / r.rinde)} la porción` : ""}</p>
        <label class="lbl">Hacer para</label><div class="paso"><button data-s="-1">−</button><input id="rp" inputmode="numeric" value="${porc}" style="width:70px"><button data-s="1">+</button><span style="margin-left:8px;color:#BFB5AA">${esc(r.u)}</span></div>
        <div class="lista" style="margin:16px 0 0">${r.ings.map((i) => fila(esc(i.n), num(i.precio) ? pesos(num(i.cant) * k * num(i.precio)) : "", `<b style="font-family:Mono">${f(num(i.cant) * k)} ${esc(i.u)}</b>`)).join("")}</div>
        ${c && k !== 1 ? `<p class="bajada" style="margin-top:8px">Costo de esta tanda: <b style="color:#F8F4EC">${pesos(c * k)}</b></p>` : ""}
        ${r.pasos ? `<label class="lbl">Elaboración</label><p style="margin:0;white-space:pre-wrap">${esc(r.pasos)}</p>` : ""}${r.notas ? `<label class="lbl">Notas</label><p style="margin:0">${esc(r.notas)}</p>` : ""}
        <div class="botones"><button class="btn" data-x="c">${P.ICO.copiar}Copiar</button><button class="btn oro" data-x="ok">Listo</button></div>${P.puede("admin") ? `<button class="borrar" data-x="e" style="color:#BFB5AA">Editar la receta</button>` : ""}`, (s) => {
        const inp = $("#rp", s);
        $$("[data-s]", s).forEach((b) => b.onclick = () => this.ver(r, Math.max(1, (parseInt(inp.value, 10) || r.rinde) + +b.dataset.s)));
        inp.onchange = () => this.ver(r, Math.max(1, parseInt(inp.value, 10) || r.rinde));
        $('[data-x="c"]', s).onclick = () => P.copiar(`${r.n} · ${porc} ${r.u}\n` + r.ings.map((i) => `• ${i.n}: ${f(num(i.cant) * k)} ${i.u}`).join("\n") + (r.pasos ? `\n\n${r.pasos}` : ""));
        $('[data-x="ok"]', s).onclick = P.cerrar; const e = $('[data-x="e"]', s); if (e) e.onclick = () => this.editar(r);
      });
    },
    editar(r) {
      const nuevo = !r; r = r || { n: "", cat: "", rinde: 10, u: "porc.", ings: [{ n: "", cant: "", u: "kg", precio: "" }], pasos: "", notas: "" };
      const ings = r.ings.map((i) => ({ ...i }));
      const filaIng = (i, k) => `<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1.3fr auto;gap:8px;margin-bottom:8px" data-ing="${k}">
        <input class="campo" style="padding:8px" data-f="n" value="${esc(i.n)}" placeholder="Ingrediente"><input class="campo" style="padding:8px" data-f="cant" inputmode="decimal" value="${esc(i.cant)}" placeholder="Cant.">
        <input class="campo" style="padding:8px" data-f="u" value="${esc(i.u)}" placeholder="kg"><input class="campo" style="padding:8px" data-f="precio" inputmode="decimal" value="${esc(i.precio)}" placeholder="$ por u.">
        <button class="mini-btn" style="background:transparent;color:#FF8F84;padding:0 8px" data-q="${k}" aria-label="Quitar">×</button></div>`;
      P.hoja(`<h2>${nuevo ? "Nueva receta" : "Editar receta"}</h2>
        <label class="lbl">Nombre</label><input class="campo" id="rn" value="${esc(r.n)}" placeholder="Ej.: Flan casero">
        <div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:8px"><div><label class="lbl">Categoría</label><input class="campo" id="rc" value="${esc(r.cat)}" placeholder="Postres"></div><div><label class="lbl">Rinde</label><input class="campo" id="rr" inputmode="numeric" value="${r.rinde}"></div><div><label class="lbl">Unidad</label><input class="campo" id="ru" value="${esc(r.u)}"></div></div>
        <label class="lbl">Ingredientes · el precio es por unidad (por kg, por lt)</label><div id="ri">${ings.map(filaIng).join("")}</div>
        <button class="mas-tarea" style="width:100%;margin:8px 0 0" data-x="add">+ Ingrediente</button>
        <label class="lbl">Elaboración</label><textarea class="campo" id="rpa">${esc(r.pasos)}</textarea>
        <label class="lbl">Notas</label><input class="campo" id="rno" value="${esc(r.notas)}" placeholder="Porción de 200 g">
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>${nuevo ? "" : `<button class="borrar" data-x="del">Quitar esta receta</button>`}`, (s) => {
        const leer = () => $$("[data-ing]", s).forEach((row) => { const i = ings[+row.dataset.ing]; $$("[data-f]", row).forEach((inp) => { i[inp.dataset.f] = inp.value; }); });
        const pintar = () => { $("#ri", s).innerHTML = ings.map(filaIng).join(""); $$("[data-q]", s).forEach((b) => b.onclick = () => { leer(); ings.splice(+b.dataset.q, 1); pintar(); }); };
        pintar();
        $('[data-x="add"]', s).onclick = () => { leer(); ings.push({ n: "", cant: "", u: "kg", precio: "" }); pintar(); };
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          leer(); const n = $("#rn", s).value.trim(); if (!n) return P.toast("Ponle un nombre");
          const datos = { n, cat: $("#rc", s).value.trim(), rinde: Math.max(1, parseInt($("#rr", s).value, 10) || 1), u: $("#ru", s).value.trim() || "porc.",
            ings: ings.filter((i) => i.n.trim()).map((i) => ({ n: i.n.trim(), cant: num(i.cant), u: i.u.trim(), precio: num(i.precio) })), pasos: $("#rpa", s).value.trim(), notas: $("#rno", s).value.trim() };
          if (nuevo) D().recetas.push({ id: uid(), ...datos }); else Object.assign(r, datos);
          P.guardar(); P.cerrar(); P.refrescar(); P.toast("Receta guardada");
        };
        const del = $('[data-x="del"]', s); if (del) del.onclick = () => { D().recetas = D().recetas.filter((y) => y !== r); P.guardar(); P.cerrar(); P.refrescar(); };
      });
    },
  };

  // ------------------------------------------------------------ HORARIOS Y FRANCOS
  const AUS = [{ id: "vacaciones", n: "Vacaciones", c: "#A9D3EE" }, { id: "licencia", n: "Licencia", c: "#F4C3A5" }, { id: "suspension", n: "Suspensión", c: "#FF8F84" }];
  const clave = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const lunesDe = (off) => { const d = new Date(Date.now() - 6 * 3600e3); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; };
  const diasDe = (lun) => [...Array(7)].map((_, i) => { const d = new Date(lun); d.setDate(lun.getDate() + i); return d; });
  const hs = (t) => { const [h, m] = (t || "0:0").split(":").map(Number); return h + (m || 0) / 60; };
  const corto = (t) => { const [h, m] = t.split(":"); return m === "00" ? String(+h) : `${+h}:${m}`; };
  const horarios = {
    n: "Horarios", c: "#C8BFEF",
    i: `<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M12 13v3l2 1"/>`,
    off: 0,
    H() { const d = D(); if (!d.horarios) d.horarios = { semanas: {}, ausencias: [], min: { AM: 4, PM: 5 } }; return d.horarios; },
    /** Los horarios de la cocina: el de base de cada turno y los botones rápidos. Los cambia el administrador. */
    turnos() {
      const H = this.H();
      if (!H.base) H.base = { AM: ["07:00", "15:00"], PM: ["15:00", "23:00"] };
      if (!H.rapidos) H.rapidos = [["07:00", "15:00"], ["08:00", "16:00"], ["10:00", "18:00"], ["15:00", "23:00"], ["16:00", "00:00"], ["17:00", "01:00"]];
      return H;
    },
    baseDe(e) { const b = this.turnos().base; return e.turno === "PM" ? b.PM : b.AM; },
    base(e, i) {
      const [en, sa] = this.baseDe(e);
      return [...Array(7)].map((_, k) => (k === (i * 2) % 7 ? { t: "F" } : { t: "T", e: en, s: sa }));
    },
    semana(off = this.off, crear = true) {
      const H = this.H(), k = clave(lunesDe(off));
      if (!H.semanas[k] && crear) {
        const prev = H.semanas[clave(lunesDe(off - 1))];
        H.semanas[k] = {};
        D().equipo.forEach((e, i) => { H.semanas[k][e.id] = prev && prev[e.id] ? JSON.parse(JSON.stringify(prev[e.id])) : this.base(e, i); });
      }
      const w = H.semanas[k] || {};
      D().equipo.forEach((e, i) => { if (!w[e.id]) w[e.id] = this.base(e, i); });
      return w;
    },
    /** La ausencia de ese día. Con afuera = true deja fuera las que el administrador ocultó: así se ve lo que sale en la imagen, el texto y para el equipo. */
    ausencia(pid, d, afuera = false) { const k = clave(d); return this.H().ausencias.find((a) => a.persona === pid && a.desde <= k && a.hasta >= k && !(afuera && a.oculta)); },
    turnoDe(c) { return hs(c.e) < 13 ? "AM" : "PM"; },
    cobertura(off = this.off) {
      const w = this.semana(off), dias = diasDe(lunesDe(off));
      return dias.map((d, i) => { const o = { AM: 0, PM: 0 }; D().equipo.forEach((e) => { const c = w[e.id][i]; if (c.t === "T" && !this.ausencia(e.id, d, !P.puede("admin"))) o[this.turnoDe(c)]++; }); return o; });
    },
    hoyFalta() {
      if (!D().horarios || D().equipo.length < 2) return null;
      const i = (new Date(Date.now() - 6 * 3600e3).getDay() + 6) % 7, c = this.cobertura(0)[i], m = this.H().min, t = P.turno();
      return c[t] < m[t] ? { t, hay: c[t], min: m[t] } : null;
    },
    resumen() { const f = this.hoyFalta(); if (f) return `Hoy el turno ${f.t} queda con ${f.hay} de ${f.min}`; const hoy = clave(new Date(Date.now() - 6 * 3600e3)); const a = this.H().ausencias.filter((x) => x.desde <= hoy && x.hasta >= hoy).length; return a ? `${a} ${a === 1 ? "persona no está" : "personas no están"} hoy` : "Semana armada"; },
    celda(e, c, d) {
      const a = this.ausencia(e.id, d, !P.puede("admin"));
      if (a) { const t = AUS.find((x) => x.id === a.tipo); return P.puede("admin") ? { tx: t.n + (a.oculta ? " ·" : ""), c: t.c } : { tx: "No está", c: "#877B71" }; }
      return c.t === "F" ? { tx: "Franco", c: "#877B71" } : { tx: `${corto(c.e)}–${corto(c.s)}`, c: "#F8F4EC" };
    },
    render() {
      const H = this.H(), lun = lunesDe(this.off), dias = diasDe(lun), w = this.semana(), cob = this.cobertura(), adm = P.puede("admin");
      const hoyK = clave(new Date(Date.now() - 6 * 3600e3));
      let h = `<div class="fila-chips"><button class="chip" data-act="m:sem" data-d="-1">‹</button><button class="chip on">Semana del ${fecha(lun.getTime())}</button><button class="chip" data-act="m:sem" data-d="1">›</button>${this.off ? `<button class="chip" data-act="m:sem" data-d="0">Esta semana</button>` : ""}</div>`;
      if (adm) {
        const b = this.turnos().base, tx = (x) => `${corto(x[0])} a ${corto(x[1])}`;
        h += `<div class="pad" style="margin-top:16px"><button class="btn ancho" data-act="m:turnos" style="height:auto;min-height:56px;padding:8px 16px;flex-direction:column;gap:0">Horarios de tu cocina<small style="font-weight:600;color:#877B71">Mañana ${tx(b.AM)} · Noche ${tx(b.PM)} · toca para cambiarlos</small></button></div>`;
      }
      h += sec("Gente por turno", `mínimo AM ${H.min.AM} · PM ${H.min.PM}`) + `<div class="tarjeta" style="margin-top:0;padding:16px"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;text-align:center">${dias.map((d, i) => {
        const bajo = (t) => cob[i][t] < H.min[t];
        return `<div style="border-radius:12px;padding:8px 0;background:${clave(d) === hoyK ? "#241F26" : "transparent"}"><small style="display:block;color:#877B71;font-weight:700">${DIAS_C[d.getDay()]} ${d.getDate()}</small>
          <b style="display:block;font-family:Mono;color:${bajo("AM") ? "#FF8F84" : "#F8F4EC"}">${cob[i].AM}</b><b style="display:block;font-family:Mono;color:${bajo("PM") ? "#FF8F84" : "#BFB5AA"}">${cob[i].PM}</b></div>`;
      }).join("")}</div><p style="font-size:12.5px;margin-top:8px">Arriba la mañana, abajo la noche. En rojo, los días que quedan cortos.</p></div>`;
      h += sec("La semana", adm ? "toca un día para cambiarlo" : "") + `<div class="tarjeta" style="padding:8px;overflow-x:auto"><table style="border-collapse:collapse;font-size:12.5px;min-width:600px;width:100%;table-layout:fixed"><colgroup><col style="width:72px">${dias.map(() => "<col>").join("")}<col style="width:34px"></colgroup>
        <tr><th style="text-align:left;padding:8px;color:#877B71">Persona</th>${dias.map((d) => `<th style="padding:8px 0;color:#877B71;font-family:Mono">${DIAS_C[d.getDay()]}</th>`).join("")}<th style="color:#877B71">Hs</th></tr>
        ${D().equipo.map((e) => {
          let horas = 0;
          const tds = dias.map((d, i) => { const c = w[e.id][i], x = this.celda(e, c, d); if (c.t === "T" && !this.ausencia(e.id, d, !adm)) { let q = hs(c.s) - hs(c.e); if (q < 0) q += 24; horas += q; }
            return `<td style="padding:0"><button ${adm ? `data-act="m:celda" data-p="${e.id}" data-i="${i}"` : ""} style="width:100%;min-height:38px;border-radius:8px;background:${c.t === "F" || this.ausencia(e.id, d, !adm) ? "rgba(200,191,239,.12)" : "#241F26"};color:${x.c};font-weight:700;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px">${esc(x.tx)}</button></td>`; }).join("");
          return `<tr><td style="padding:8px 8px;font-weight:700;white-space:nowrap">${esc(e.n)}<small style="display:block;color:#877B71;font-weight:600">${e.turno === "ambos" ? "AM y PM" : e.turno}</small></td>${tds}<td style="text-align:center;font-family:Mono;color:#BFB5AA">${Math.round(horas)}</td></tr>`;
        }).join("")}</table></div>`;
      if (adm) {
        h += `<div class="dos-btn"><button class="btn" data-act="m:repetir">Repetir la anterior</button><button class="btn" data-act="m:minimos">Mínimos por turno</button></div>`;
        const hoy = clave(new Date()), xs = H.ausencias.filter((a) => a.hasta >= hoy).sort((a, b) => a.desde.localeCompare(b.desde));
        const nombre = (id) => (D().equipo.find((e) => e.id === id) || { n: "Alguien que ya no está" }).n;
        const f = (k) => { const [y, m, d] = k.split("-"); return `${d}/${m}`; };
        h += sec("Licencias, vacaciones y suspensiones", "solo las ves tú") + (xs.length ? `<div class="lista">${xs.map((a) => fila(`${esc(nombre(a.persona))} · <span style="color:${AUS.find((t) => t.id === a.tipo).c}">${AUS.find((t) => t.id === a.tipo).n}</span>`,
          `Del ${f(a.desde)} al ${f(a.hasta)}${a.nota ? ` · ${esc(a.nota)}` : ""} · ${a.oculta ? "no se ve en la imagen" : "se ve como que no está"}`, `<button class="mini-btn" style="background:#241F26;color:#F8F4EC" data-act="m:oculta-aus" data-id="${a.id}">${a.oculta ? "Mostrar" : "Ocultar"}</button><button class="mini-btn" style="background:transparent;color:#FF8F84" data-act="m:quitar-aus" data-id="${a.id}">Quitar</button>`)).join("")}</div>` : vacio("No hay ninguna cargada."));
        h += botonMas("ausencia", "Cargar licencia, vacaciones o suspensión");
      }
      h += `<div class="dos-btn"><button class="btn" data-act="m:imagen">Compartir imagen</button><button class="btn" data-act="m:wa">${P.ICO.wa}Como texto</button></div>`;
      return h;
    },
    /** Quiénes salen en la grilla de un turno: los que son de ese turno o trabajan en él algún día de la semana. */
    gente(t) {
      const w = this.semana();
      return !t ? D().equipo : D().equipo.filter((e) => e.turno === t || w[e.id].some((c) => c.t === "T" && this.turnoDe(c) === t));
    },
    /** Lo que dice la celda de un día: si trabaja en el otro turno, queda en blanco. */
    celdaTx(c, a, t) { return a ? "No está" : c.t === "F" ? "Franco" : t && this.turnoDe(c) !== t ? "" : `${corto(c.e)} a ${corto(c.s)}`; },
    nombreT(t) { return t === "AM" ? "turno mañana (AM)" : t === "PM" ? "turno noche (PM)" : ""; },
    texto(t) {
      const lun = lunesDe(this.off), dias = diasDe(lun), w = this.semana();
      const l = [`*HORARIOS${t ? " · " + this.nombreT(t).toUpperCase() : ""} · semana del ${fecha(lun.getTime())}*`];
      dias.forEach((d, i) => {
        const filas = this.gente(t).map((e) => { const c = w[e.id][i], a = this.ausencia(e.id, d, true), tx = this.celdaTx(c, a, t); return tx ? `• ${e.n}: ${tx.toLowerCase()}` : ""; }).filter(Boolean);
        if (filas.length) l.push("", `*${DIAS_L[d.getDay()]} ${d.getDate()}*`, ...filas);
      });
      return l.join("\n");
    },
    imagen(t) {
      const lun = lunesDe(this.off), dias = diasDe(lun), w = this.semana(), eq = this.gente(t);
      const W = 1280, fila0 = 170, alto = 74, H = fila0 + alto * (eq.length + 1) + 90;
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      g.fillStyle = "#0C0B0D"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#CFA75E"; g.font = "800 24px Archivo, sans-serif"; g.fillText("PROJECT MISE", 48, 62);
      g.fillStyle = "#F8F4EC"; g.font = "800 46px Archivo, sans-serif"; g.fillText(`Horarios${t ? " " + this.nombreT(t) : ""} · semana del ${fecha(lun.getTime())}`, 48, 118);
      const x0 = 48, cw0 = 230, cw = (W - 96 - cw0) / 7;
      g.font = "700 22px Figtree, sans-serif";
      dias.forEach((d, i) => { g.fillStyle = "#877B71"; g.textAlign = "center"; g.fillText(`${DIAS_C[d.getDay()]} ${d.getDate()}`, x0 + cw0 + cw * i + cw / 2, fila0 + 44); });
      eq.forEach((e, r) => {
        const y = fila0 + alto * (r + 1);
        g.fillStyle = r % 2 ? "#141216" : "#1C191E"; g.fillRect(x0 - 16, y, W - 64, alto);
        g.textAlign = "left"; g.fillStyle = "#F8F4EC"; g.font = "800 26px Figtree, sans-serif"; g.fillText(e.n, x0, y + 46);
        dias.forEach((d, i) => {
          const cel = w[e.id][i], a = this.ausencia(e.id, d, true), tx = this.celdaTx(cel, a, t) || "·";
          g.textAlign = "center"; g.fillStyle = a ? "#877B71" : cel.t === "F" ? "#C8BFEF" : "#F2DDAA"; g.font = `${cel.t === "F" || a ? 700 : 800} 23px Figtree, sans-serif`;
          g.fillText(tx, x0 + cw0 + cw * i + cw / 2, y + 46);
        });
      });
      g.textAlign = "left"; g.fillStyle = "#877B71"; g.font = "600 20px Figtree, sans-serif"; g.fillText(`Armó ${P.quien()} · ${fecha(Date.now())}`, 48, H - 36);
      return c.toDataURL("image/png");
    },
    accion(a, el) {
      const H = this.H();
      if (a === "sem") { this.off = el.dataset.d === "0" ? 0 : this.off + +el.dataset.d; P.refrescar(); }
      else if (a === "wa" || a === "imagen") {
        P.hoja(`<h2>${a === "wa" ? "Compartir como texto" : "Compartir imagen"}</h2><p class="bajada">Elige qué turno va. Cada uno sale con su gente y sus horarios.</p>
          <div style="display:grid;gap:8px"><button class="btn" data-q="AM">Turno mañana (AM)</button><button class="btn" data-q="PM">Turno noche (PM)</button><button class="btn oro" data-q="">Los dos juntos</button></div>`, (s) => {
          $$("[data-q]", s).forEach((b) => b.onclick = () => { P.cerrar(); const t = b.dataset.q; setTimeout(() => a === "wa" ? P.compartir(this.texto(t)) : this.mostrarImagen(t), 250); });
        });
      }
      else if (!soloAdmin()) return;
      else if (a === "repetir") {
        const prev = H.semanas[clave(lunesDe(this.off - 1))]; if (!prev) return P.toast("La semana anterior está vacía");
        H.semanas[clave(lunesDe(this.off))] = JSON.parse(JSON.stringify(prev)); P.guardar(); P.refrescar(); P.toast("Copié la semana anterior");
      } else if (a === "minimos") {
        P.hoja(`<h2>Mínimo de gente por turno</h2><p class="bajada">Si un día queda con menos, lo marco en rojo y te aviso en Turno.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Mañana</label><input class="campo" id="ma" inputmode="numeric" value="${H.min.AM}"></div><div><label class="lbl">Noche</label><input class="campo" id="mp" inputmode="numeric" value="${H.min.PM}"></div></div>
          <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
          $('[data-x="no"]', s).onclick = P.cerrar;
          $('[data-x="si"]', s).onclick = () => { H.min = { AM: Math.max(0, parseInt($("#ma", s).value, 10) || 0), PM: Math.max(0, parseInt($("#mp", s).value, 10) || 0) }; P.guardar(); P.cerrar(); P.refrescar(); };
        });
      } else if (a === "turnos") this.hojaTurnos();
      else if (a === "celda") this.hojaCelda(el.dataset.p, +el.dataset.i);
      else if (a === "ausencia") this.hojaAusencia();
      else if (a === "oculta-aus") { const x = H.ausencias.find((y) => y.id === el.dataset.id); if (x) { x.oculta = !x.oculta; P.guardar(); P.refrescar(); P.toast(x.oculta ? "Ya no se ve en la imagen ni para el equipo" : "Se ve como que no está"); } }
      else if (a === "quitar-aus") { const x = H.ausencias.find((y) => y.id === el.dataset.id); H.ausencias = H.ausencias.filter((y) => y !== x); P.guardar(); P.refrescar(); P.toast("Quitada", () => { H.ausencias.push(x); P.guardar(); P.refrescar(); }); }
    },
    mostrarImagen(t) {
      const img = this.imagen(t);
      if (P.compartirImagen) { P.compartirImagen(img); return; }
      P.hoja(`<h2>Horarios${t ? " " + this.nombreT(t) : " de la semana"}</h2><p class="bajada">Mantén apretada la imagen para guardarla. En la app instalada se comparte directo.</p><img src="${img}" alt="Horarios de la semana" style="width:100%;border-radius:16px"><div class="botones"><button class="btn oro ancho2" data-x="ok">Listo</button></div>`, (s) => { $('[data-x="ok"]', s).onclick = P.cerrar; });
    },
    hojaTurnos() {
      const H = this.turnos(); let aplicar = false;
      const rap = H.rapidos.map((r) => r.slice());
      const pintar = () => rap.map(([x, y], k) => `<button class="chip" data-qr="${k}">${corto(x)} a ${corto(y)} <span style="color:#FF8F84;display:inline-grid">${P.ICO.x}</span></button>`).join("") || `<small style="color:#877B71">No hay horarios rápidos</small>`;
      const par = (id, [x, y]) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Entra</label><input type="time" class="campo" id="${id}e" value="${x}" style="font-family:Mono"></div><div><label class="lbl">Sale</label><input type="time" class="campo" id="${id}s" value="${y}" style="font-family:Mono"></div></div>`;
      P.hoja(`<h2>Horarios de la cocina</h2><p class="bajada">El de cada turno es el que trae cada persona al armar una semana nueva. Los rápidos son los botones para tocar en cada día.</p>
        <label class="lbl" style="color:#F8F4EC">Turno mañana (AM)</label>${par("ba", H.base.AM)}
        <label class="lbl" style="color:#F8F4EC;margin-top:16px">Turno noche (PM)</label>${par("bp", H.base.PM)}
        <label class="lbl" style="margin-top:16px">Horarios rápidos</label><div class="opciones" id="qr">${pintar()}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-top:8px;align-items:end"><input type="time" class="campo" id="qe" value="08:00" style="font-family:Mono"><input type="time" class="campo" id="qs" value="17:00" style="font-family:Mono"><button class="btn oro" data-x="qadd">Sumar</button></div>
        <div class="opciones" style="margin-top:16px"><button class="chip" data-ap="1">Aplicar también a esta semana (no toca los francos)</button></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
        const enlazar = () => $$("[data-qr]", s).forEach((b) => b.onclick = () => { rap.splice(+b.dataset.qr, 1); $("#qr", s).innerHTML = pintar(); enlazar(); });
        enlazar();
        $('[data-x="qadd"]', s).onclick = () => {
          const x = $("#qe", s).value, y = $("#qs", s).value; if (!x || !y) return P.toast("Pon la entrada y la salida");
          if (!rap.some((r) => r[0] === x && r[1] === y)) rap.push([x, y]); $("#qr", s).innerHTML = pintar(); enlazar();
        };
        $("[data-ap]", s).onclick = (ev) => { aplicar = !aplicar; ev.currentTarget.classList.toggle("on", aplicar); };
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const am = [$("#bae", s).value, $("#bas", s).value], pm = [$("#bpe", s).value, $("#bps", s).value];
          if (am.some((x) => !x) || pm.some((x) => !x)) return P.toast("Completa la entrada y la salida de los dos turnos");
          H.base = { AM: am, PM: pm };
          [am, pm].forEach((b) => { if (!rap.some((r) => r[0] === b[0] && r[1] === b[1])) rap.unshift(b.slice()); });
          H.rapidos = rap;
          if (aplicar) {
            const w = this.semana();
            D().equipo.forEach((e) => { (w[e.id] || []).forEach((c, k) => { if (c.t !== "T") return; const b = e.turno === "ambos" ? (this.turnoDe(c) === "PM" ? pm : am) : e.turno === "PM" ? pm : am; w[e.id][k] = { t: "T", e: b[0], s: b[1] }; }); });
          }
          P.guardar(); P.cerrar(); P.refrescar(); P.toast(aplicar ? "Guardado y aplicado a esta semana" : "Horarios guardados");
        };
      });
    },
    hojaCelda(pid, i) {
      const w = this.semana(), e = D().equipo.find((x) => x.id === pid), d = diasDe(lunesDe(this.off))[i];
      const c = w[pid][i]; let tipo = c.t, todos = false;
      const PRE = this.turnos().rapidos, [be, bs] = this.baseDe(e);
      const a = this.ausencia(pid, d);
      P.hoja(`<h2>${esc(e.n)} · ${DIAS_L[d.getDay()]} ${d.getDate()}</h2>${a ? `<p class="bajada" style="color:#FF8F84">Ese día tiene ${AUS.find((t) => t.id === a.tipo).n.toLowerCase()} cargada.</p>` : `<p class="bajada">Elige si trabaja o tiene franco.</p>`}
        <div class="segm"><button data-t="T" class="${tipo === "T" ? "on" : ""}">Trabaja</button><button data-t="F" class="${tipo === "F" ? "on" : ""}">Franco</button></div>
        <div id="hh" style="${tipo === "F" ? "display:none" : ""}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Entra</label><input type="time" class="campo" id="he" value="${c.e || be}" style="font-family:Mono"></div><div><label class="lbl">Sale</label><input type="time" class="campo" id="hs" value="${c.s || bs}" style="font-family:Mono"></div></div>
        <div class="opciones" style="margin-top:8px">${PRE.map(([x, y]) => `<button class="chip" data-pre="${x}|${y}">${corto(x)} a ${corto(y)}</button>`).join("")}<button class="chip" data-cambiar="1">Cambiar estos horarios</button></div></div>
        <div class="opciones" style="margin-top:16px"><button class="chip" data-todos="1">Igual toda la semana (menos francos)</button></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
        $$("[data-t]", s).forEach((b) => b.onclick = () => { tipo = b.dataset.t; $$("[data-t]", s).forEach((y) => y.classList.toggle("on", y === b)); $("#hh", s).style.display = tipo === "F" ? "none" : ""; });
        $("[data-cambiar]", s).onclick = () => { P.cerrar(); setTimeout(() => this.hojaTurnos(), 350); };
        $$("[data-pre]", s).forEach((b) => b.onclick = () => { const [x, y] = b.dataset.pre.split("|"); $("#he", s).value = x; $("#hs", s).value = y; });
        $("[data-todos]", s).onclick = (ev) => { todos = !todos; ev.currentTarget.classList.toggle("on", todos); };
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          const nueva = tipo === "F" ? { t: "F" } : { t: "T", e: $("#he", s).value || be, s: $("#hs", s).value || bs };
          w[pid][i] = nueva;
          if (todos && tipo === "T") w[pid].forEach((x, k) => { if (x.t === "T") w[pid][k] = { ...nueva }; });
          P.guardar(); P.cerrar(); P.refrescar();
        };
      });
    },
    hojaAusencia() {
      const hoy = clave(new Date()); let pid = null, tipo = "vacaciones", oculta = false;
      P.hoja(`<h2>Licencia, vacaciones o suspensión</h2><p class="bajada">Solo tú ves el motivo. Para el equipo, esos días la persona figura como que no está.</p>
        <label class="lbl">Quién</label><div class="opciones">${D().equipo.map((e) => `<button class="chip" data-p="${e.id}">${esc(e.n)}</button>`).join("")}</div>
        <label class="lbl">Qué es</label><div class="opciones">${AUS.map((t) => `<button class="chip${t.id === tipo ? " on" : ""}" data-t="${t.id}">${t.n}</button>`).join("")}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="lbl">Desde</label><input type="date" class="campo" id="ad" value="${hoy}"></div><div><label class="lbl">Hasta</label><input type="date" class="campo" id="ah" value="${hoy}"></div></div>
        <label class="lbl">Nota privada</label><input class="campo" id="an" placeholder="Opcional">
        <label class="lbl">Quién lo ve</label><div class="opciones"><button class="chip" data-oc="1">Que no se vea: en la imagen, el texto y para el equipo sale su horario normal</button></div>
        <div class="botones"><button class="btn" data-x="no">Cancelar</button><button class="btn oro" data-x="si">Guardar</button></div>`, (s) => {
        const marcarOc = () => $("[data-oc]", s).classList.toggle("on", oculta);
        $("[data-oc]", s).onclick = () => { oculta = !oculta; marcarOc(); };
        $$("[data-p]", s).forEach((b) => b.onclick = () => { pid = b.dataset.p; $$("[data-p]", s).forEach((y) => y.classList.toggle("on", y === b)); });
        $$("[data-t]", s).forEach((b) => b.onclick = () => { tipo = b.dataset.t; $$("[data-t]", s).forEach((y) => y.classList.toggle("on", y === b)); oculta = tipo === "suspension"; marcarOc(); });
        $('[data-x="no"]', s).onclick = P.cerrar;
        $('[data-x="si"]', s).onclick = () => {
          let de = $("#ad", s).value, ha = $("#ah", s).value;
          if (!pid) return P.toast("Elige a quién"); if (!de || !ha) return P.toast("Pon las dos fechas"); if (ha < de) [de, ha] = [ha, de];
          this.H().ausencias.push({ id: uid(), persona: pid, tipo, desde: de, hasta: ha, nota: $("#an", s).value.trim(), oculta, quien: P.quien(), ts: Date.now() });
          P.guardar(); P.cerrar(); P.refrescar(); P.toast("Guardado");
        };
      });
    },
  };

  // ------------------------------------------------------------ REPORTE DEL MES (solo administrador)
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const reporte = {
    n: "Reporte del mes", c: "#CFA75E", oculto: true, i: "",
    off: 0,
    datos() {
      const d = D(), base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + this.off);
      const y = base.getFullYear(), m = base.getMonth(), pre = `${y}-${pad(m + 1)}`;
      const enMes = (ts) => P.diaDe(ts).startsWith(pre);
      const hoy = P.hoyK();
      const dias = Object.keys(d.dias).filter((k) => k.startsWith(pre) && k <= hoy).sort();
      const cumpl = { AM: [0, 0], PM: [0, 0] };
      dias.forEach((k) => ["AM", "PM"].forEach((t) => {
        const ids = [...d.fijas.filter((x) => x.turno === "ambos" || x.turno === t).map((x) => x.id), ...d.dias[k].extras.filter((x) => x.turno === t).map((x) => x.id)];
        const h = d.dias[k].hechas; cumpl[t][1] += ids.length; cumpl[t][0] += ids.filter((id) => h[id] && (!h[id].turno || h[id].turno === t)).length;
      }));
      const contar = (arr, f) => { const o = {}; arr.forEach((x) => { const k = f(x); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
      const falt = d.faltantes.filter((f) => enMes(f.ts));
      const mer = d.mermas.filter((x) => enMes(x.ts));
      const pases = d.pases.filter((p) => p.dia.startsWith(pre));
      const lect = d.temp.lecturas.filter((l) => enMes(l.ts));
      const fuera = lect.filter((l) => { const e = d.temp.equipos.find((q) => q.id === l.eq); return e && (l.t < e.min || l.t > e.max); });
      const ped = d.pedidos.historial.filter((x) => enMes(x.ts));
      const quien = {};
      const suma = (n, k) => { if (!n) return; quien[n] = quien[n] || { tareas: 0, conteos: 0, faltantes: 0, temps: 0, mermas: 0, pases: 0 }; quien[n][k]++; };
      dias.forEach((k) => Object.values(d.dias[k].hechas).forEach((h) => suma(h.quien, "tareas")));
      d.conteos.filter((c) => enMes(c.ts)).forEach((c) => suma(c.quien, "conteos"));
      falt.forEach((f) => suma(f.quien, "faltantes")); lect.forEach((l) => suma(l.quien, "temps")); mer.forEach((x) => suma(x.quien, "mermas")); pases.forEach((p) => suma(p.quien, "pases"));
      return { titulo: `${MESES[m]} de ${y}`, dias: dias.length, cumpl, falt, topFalt: contar(falt, (f) => f.n).slice(0, 5), mer, costo: mer.reduce((a, x) => a + (x.costo || 0), 0),
        merMot: contar(mer, (x) => (MOTIVOS.find((q) => q.id === x.motivo) || MOTIVOS[5]).n), merTop: contar(mer, (x) => x.n).slice(0, 5), pases, lect: lect.length, fuera: fuera.length,
        ped: ped.length, pedFalto: ped.filter((x) => x.recibido && x.recibido.falto.length).length, quien: Object.entries(quien).sort((a, b) => Object.values(b[1]).reduce((s, v) => s + v, 0) - Object.values(a[1]).reduce((s, v) => s + v, 0)) };
    },
    render() {
      if (!P.puede("admin")) return vacio("El reporte del mes lo ve el administrador.");
      const r = this.datos(), pct = (x) => x[1] ? Math.round((x[0] / x[1]) * 100) : 0;
      const col = (n, t) => `<div style="text-align:center"><b style="display:block;font-family:Mono;font-size:24px">${n}</b><small style="color:#877B71">${t}</small></div>`;
      let h = `<div class="fila-chips"><button class="chip" data-act="m:mes" data-d="-1">‹ Anterior</button><button class="chip on">${esc(r.titulo)}</button>${this.off < 0 ? `<button class="chip" data-act="m:mes" data-d="1">Siguiente ›</button>` : ""}</div>`;
      if (!r.dias && !r.falt.length && !r.mer.length) return h + vacio("Todavía no hay datos cargados en este mes.");
      h += `<div class="tarjeta"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${col(pct(r.cumpl.AM) + "%", "tareas AM")}${col(pct(r.cumpl.PM) + "%", "tareas PM")}${col(r.pases.length, "pases dejados")}</div></div>`;
      const barras = (arr, color) => { const mx = Math.max(1, ...arr.map((x) => x[1])); return arr.map(([n, k]) => `<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${esc(n)}</span><b style="font-family:Mono">${k}</b></div><div class="barra"><i style="width:${(k / mx) * 100}%;background:${color}"></i></div></div>`).join(""); };
      h += sec("Faltantes en servicio", r.falt.length) + (r.topFalt.length ? `<div class="tarjeta" style="margin-top:0"><p>Los que más se repiten. Conviene subirles el mínimo.</p>${barras(r.topFalt, "#D23A30")}</div>` : vacio("Sin faltantes este mes."));
      h += sec("Mermas", r.costo ? pesos(r.costo) : r.mer.length) + (r.mer.length ? `<div class="tarjeta" style="margin-top:0"><p>Por motivo</p>${barras(r.merMot, "#F4C3A5")}<p style="margin-top:16px">Lo que más se tiró</p>${barras(r.merTop, "#F4C3A5")}</div>` : vacio("Sin mermas este mes."));
      h += sec("Controles") + `<div class="lista">${fila("Temperaturas anotadas", `${r.lect} lecturas · ${r.fuera} fuera de rango`)}${fila("Pedidos", `${r.ped} enviados · ${r.pedFalto} llegaron con faltas`)}${fila("Días con actividad", `${r.dias} ${r.dias === 1 ? "día" : "días"}`)}</div>`;
      h += sec("Quién cargó qué") + (r.quien.length ? `<div class="lista">${r.quien.map(([n, q]) => fila(esc(n), [["tareas", "tarea", "tareas"], ["conteos", "conteo", "conteos"], ["faltantes", "faltante", "faltantes"], ["temps", "temperatura", "temperaturas"], ["mermas", "merma", "mermas"], ["pases", "pase", "pases"]].map(([k, u, v]) => q[k] && `${q[k]} ${q[k] === 1 ? u : v}`).filter(Boolean).join(" · "))).join("")}</div>` : vacio("Nadie cargó nada todavía."));
      h += `<div class="dos-btn"><button class="btn" data-act="m:copiar">${P.ICO.copiar}Copiar</button><button class="btn" data-act="m:wa">${P.ICO.wa}WhatsApp</button></div>`;
      if (P.imprimir) h += `<div class="pad" style="margin-top:8px"><button class="btn oro ancho" data-act="m:pdf">Guardar en PDF</button></div>`;
      return h;
    },
    texto() {
      const r = this.datos(), pct = (x) => x[1] ? Math.round((x[0] / x[1]) * 100) : 0;
      const l = [`*REPORTE DE COCINA · ${r.titulo}*`, "", `Tareas cumplidas: AM ${pct(r.cumpl.AM)}% · PM ${pct(r.cumpl.PM)}%`, `Pases de turno dejados: ${r.pases.length}`, `Faltantes en servicio: ${r.falt.length}`];
      if (r.topFalt.length) l.push(...r.topFalt.map(([n, k]) => `• ${n}: ${k}`));
      l.push(`Mermas: ${r.mer.length}${r.costo ? ` (${pesos(r.costo)})` : ""}`); if (r.merTop.length) l.push(...r.merTop.map(([n, k]) => `• ${n}: ${k}`));
      l.push(`Temperaturas: ${r.lect} lecturas, ${r.fuera} fuera de rango`, `Pedidos: ${r.ped}, ${r.pedFalto} con faltas`);
      return l.join("\n");
    },
    accion(a, el) {
      if (a === "mes") { this.off = Math.min(0, this.off + +el.dataset.d); P.refrescar(); }
      else if (a === "copiar") P.copiar(this.texto());
      else if (a === "wa") P.compartir(this.texto());
      else if (a === "pdf") P.imprimir(`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:24px;white-space:pre-wrap;font-size:14px;line-height:1.6}</style></head><body>${esc(this.texto().replace(/\*/g, ""))}</body></html>`, "Reporte " + this.datos().titulo);
    },
  };

  const MODS = { pedidos, vencimientos, temperaturas, aceite, mermas, procesos, limpieza, recetas, horarios, reporte };

  // consejos de Chispa por módulo
  const AYUDA = {
    pedidos: [{ t: "Días de pedido", p: "Cada artículo tiene sus días. Los que no se piden hoy quedan en gris, pero igual puedes sumarlos si hace falta." }, { t: "Controla la entrega", p: "Cuando llega la mercadería, toca Llegó y marca lo que faltó. Así nadie se entera tarde." }],
    vencimientos: [{ t: "Etiqueta todo", p: "Lo que se elabora o se abre lleva su etiqueta con fecha. Lo que vence hoy aparece en Turno para que nadie lo olvide." }],
    temperaturas: [{ t: "Una por turno", p: "Anota cada equipo una vez por turno. Si algo sale del rango, cuenta qué hiciste y vuelve a medir en un rato." }],
    aceite: [{ t: "Cambié o filtré", p: "Toca Cambié cuando pongas aceite nuevo y Filtré cuando lo filtres. Te aviso en Turno cuando toque cambiarlo." }],
    mermas: [{ t: "Sin culpas", p: "Anotar lo que se tira no es para retar a nadie: es para ver dónde se pierde y producir mejor." }],
    procesos: [{ t: "Paso a paso", p: "Un paso por línea y, si puedes, una foto de cómo tiene que quedar. Así se hace igual en los dos turnos." }],
    limpieza: [{ t: "La semana a la vista", p: "Los cuadros rojos son días en que no se marcó la limpieza. Los verdes, cumplida." }],
    horarios: [{ t: "La semana en un vistazo", p: "Arriba ves cuánta gente hay por turno cada día. Si un número sale en rojo, ese turno queda corto." }, { t: "Ausencias", p: "Las licencias, vacaciones y suspensiones solo las ve el administrador. El resto del equipo ve que la persona no está." }],
    reporte: [{ t: "Para decidir mejor", p: "Si un faltante se repite, súbele el mínimo. Si algo se tira seguido, produce menos. Y mira qué turno cumple menos tareas." }],
    recetas: [{ t: "Costo por porción", p: "Carga el precio por kilo o por litro de cada ingrediente y te calculo cuánto cuesta cada porción." }],
  };

  return { MODS, AYUDA, asegurar, mermas };
};
