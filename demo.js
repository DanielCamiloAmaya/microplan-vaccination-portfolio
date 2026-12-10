(function renderMicroplanDemo() {
  "use strict";

  const scopes = ["Municipio Alfa", "Municipio Beta"];
  const days = ["2025-09-08", "2025-09-09", "2025-09-10", "2025-09-11", "2025-09-12"];
  const teams = [
    ["D-A01", scopes[0], "Puesto Alfa", "Urbana", 10],
    ["D-A02", scopes[0], "Sector Sendero", "Rural disperso", 5],
    ["D-B01", scopes[1], "Centro Beta", "Rural centro poblado", 8],
    ["D-B02", scopes[1], "Sector Ladera", "Rural disperso", 5],
  ];
  const outcomes = [
    [[4,3,1],[6,4,0],[5,3,0],[7,3,0],[7,2,1]],
    [[3,2,0],[2,2,0],[2,2,1],null,[2,3,0]],
    [[5,2,1],[4,2,0],[5,3,0],[6,2,0],[4,3,0]],
    [[2,1,0],[2,3,0],null,[2,3,0],[3,2,0]],
  ];
  const sessions = teams.flatMap(([team, municipality, site, zone, goal], ti) => days.map((date, di) => {
    const row = outcomes[ti][di];
    const [doses, declined, contraindicated] = row ?? [1, 1, 0];
    return {
      id: `${team}-${di}`, date, team, municipality, site, zone, goal: row ? goal : 0,
      kind: row ? "Nominal" : "Barrido", doses, declined, contraindicated,
      evidence: Boolean((ti + di) % 3), validated: !row && ti === 1,
      note: "",
    };
  }));
  const followups = [
    { id: "DEMO-R01", team: teams[0][0], municipality: scopes[0], site: teams[0][2], rounds: ["realizada", "pendiente", "programada"] },
    { id: "DEMO-R02", team: teams[2][0], municipality: scopes[1], site: teams[2][2], rounds: ["realizada", "realizada", "pendiente"] },
  ];
  const queue = [
    { id: "OP-001", task: "Guardar parte", team: "D-A01", status: "Pendiente" },
    { id: "OP-002", task: "Actualizar observación", team: "D-B01", status: "Conflicto" },
  ];
  const titles = {
    board: ["Tablero", "Avance por municipio, equipo y fecha de corte"],
    planning: ["Planeación", "Microplanificación por equipo, sitio y fecha"],
    records: ["Registro diario de dosis", "Resultados, balance y soportes por jornada"],
    import: ["Registro diario de vacunación", "Cargue por Excel, revisión previa y consolidado"],
    followup: ["Seguimiento a mayores de 60 años", "Rondas, evaluación y soportes por visita"],
    sync: ["Cola sin conexión", "Simulación de continuidad operativa en campo"],
  };
  const state = {
    view: "board", scope: "", team: "", cutoff: days.at(-1), search: "",
    sampleLoaded: false, reviewedSite: "", applied: false, importTab: "upload",
    online: true, nextPending: 3,
  };
  const panel = document.querySelector("#panel");
  const detail = document.querySelector("#detail");
  const announcement = document.querySelector("#announcement");
  const nav = [...document.querySelectorAll("[data-view]")];
  let chartObserver;
  let lastDialogButton = "";
  const number = new Intl.NumberFormat("es-CO");
  const inventory = (row) => row.doses + row.declined + row.contraindicated;
  const prettyDate = (date) => date.split("-").reverse().join("/");
  const shortDate = (date) => prettyDate(date).slice(0, 5);
  const searchText = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
  const announce = (message) => { announcement.textContent = message; };
  const escape = (value) => String(value).replace(/[&<>"']/g, (symbol) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[symbol]);
  const badge = (label, kind) => `<span class="badge ${kind}">${label}</span>`;

  function showByScope(row) {
    return !state.scope || row.municipality === state.scope;
  }

  function visibleSessions() {
    const search = searchText(state.search.trim());
    return sessions.filter((row) => row.date <= state.cutoff && showByScope(row)
      && (!state.team || row.team === state.team)
      && (!search || searchText(`${row.site} ${row.municipality} ${row.team}`).includes(search)));
  }

  function status(row) {
    if (row.goal) return inventory(row) >= row.goal ? badge("Meta alcanzada","ok") : badge("Bajo meta","error");
    return row.validated ? badge("Barrido validado","ok") : badge("Barrido por validar","wait");
  }

  function heading(title, text, actions = "") {
    return `<div class="heading"><div><h1>${title}</h1><p class="muted">${text}</p></div>${actions}</div>`;
  }

  function simpleFilters(options = {}) {
    const scope = scopes.map((name) => `<option ${state.scope === name ? "selected" : ""}>${name}</option>`).join("");
    const available = teams.filter((team) => !state.scope || team[1] === state.scope);
    const teamOptions = available.map(([id]) => `<option ${state.team === id ? "selected" : ""}>${id}</option>`).join("");
    const dates = days.map((day) => `<option value="${day}" ${state.cutoff === day ? "selected" : ""}>${prettyDate(day)}</option>`).join("");
    return `<div class="filters" aria-label="Filtros">
      <label class="field"><span>Municipio</span><select id="scope" aria-label="Municipio"><option value="">Todos</option>${scope}</select></label>
      ${options.team ? `<label class="field"><span>Equipo</span><select id="team" aria-label="Equipo"><option value="">Todos</option>${teamOptions}</select></label>` : ""}
      ${options.date ? `<label class="field"><span>Fecha de corte</span><select id="cutoff" aria-label="Fecha de corte">${dates}</select></label>` : ""}
      ${options.search ? `<label class="field"><span>Municipio, equipo o sitio</span><input id="search" type="search" value="${escape(state.search)}" placeholder="Buscar en la muestra"></label>` : ""}
      ${options.csv ? '<button type="button" id="export" class="action">Descargar registros CSV</button>' : ""}
    </div>`;
  }

  function metric(label, value, text) {
    return `<div class="metric"><span>${label}</span><strong>${value}</strong><p class="muted">${text}</p></div>`;
  }

  function metrics(rows) {
    const groups = rows.filter((row) => row.goal);
    const done = groups.filter((row) => inventory(row) >= row.goal).length;
    const counts = [
      ["Meta programada", rows.reduce((sum,row) => sum + row.goal, 0), "Atenciones en jornadas nominales"],
      ["Dosis aplicadas", rows.reduce((sum,row) => sum + row.doses, 0), "Vacunas registradas en la muestra"],
      ["Jornadas que cumplen", `${done}/${groups.length}`, "Cumplimiento de meta nominal"],
      ["Barridos validados", `${rows.filter((row) => row.validated).length}/${rows.length - groups.length}`, "Validación administrativa"],
    ];
    return `<section class="metric-grid" aria-label="Indicadores">${counts.map(([label,value,text]) => metric(label,typeof value === "number" ? number.format(value) : value,text)).join("")}</section>`;
  }

  function table(columns, rows, className = "", label = "Resultados") {
    return `<div class="scroll" tabindex="0" role="region" aria-label="${label}">
      <table class="${className}"><thead><tr>${columns.map((column) => `<th scope="col">${column}</th>`).join("")}</tr></thead>
      <tbody>${rows.length ? rows.map((row) => `<tr>${row.map((value) => `<td>${value}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${columns.length}" class="muted">No hay resultados con los filtros seleccionados.</td></tr>`}</tbody></table>
    </div>`;
  }

  function card(title, subtitle, content, action = "") {
    return `<section class="card"><div class="card-head"><div><h2>${title}</h2><p class="muted">${subtitle}</p></div>${action}</div>${content}</section>`;
  }

  function board() {
    const filtered = visibleSessions();
    const tableRows = scopes.filter((name) => !state.scope || state.scope === name).map((name) => {
      const scoped = filtered.filter((item) => item.municipality === name);
      return [name, scoped.length, scoped.filter((row) => row.goal && inventory(row) < row.goal).length,
        scoped.filter((row) => row.evidence).length];
    });
    return `${heading("Tablero de monitoreo", "Vacunación contra la fiebre amarilla · Campaña ficticia en dos municipios")}
      ${simpleFilters({date:true,csv:true})}${metrics(filtered)}
      <div class="board-grid">
        ${card("Tendencia diaria","Meta acumulada y atenciones registradas",
          '<div class="card-body"><div class="legend"><span>Meta nominal</span><span>Atenciones nominales</span></div><canvas id="trend" role="img" aria-label="Gráfico de tendencia acumulada. Los totales figuran en los indicadores."></canvas></div>')}
        ${card("Seguimiento por municipio","Jornadas, pendientes de meta y soportes",
          table(["Municipio","Jornadas","Bajo meta","Con soporte"],tableRows,"","Seguimiento por municipio"))}
      </div>`;
  }

  function planning() {
    const rows = visibleSessions().map((row) => [prettyDate(row.date), row.team, row.municipality, row.site, row.zone, row.kind, row.goal || "—"]);
    return `${heading("Planeación", "Fechas, sitios y metas asignadas a los equipos de la campaña de ejemplo.")}
      ${simpleFilters({date:true,team:true,search:true})}
      ${card("Microplanificación", `${rows.length} jornadas en la vista`,table(["Fecha","Equipo","Municipio","Sitio","Zona","Tipo","Meta"],rows,"matrix","Jornadas programadas"))}`;
  }

  function records() {
    const filtered = visibleSessions();
    const rows = filtered.map((row) => [
      prettyDate(row.date), row.team, row.site, row.goal || "—", row.doses, row.declined, row.contraindicated,
      status(row), row.evidence ? badge("Adjunto","ok") : badge("Pendiente","wait"),
      `<button class="action" type="button" data-session="${row.id}" aria-label="Ver jornada de ${row.team} del ${shortDate(row.date)}">Ver registro</button>`,
    ]);
    return `${heading("Registro diario de dosis", "Seguimiento a la meta por jornada, tipos de resultado y soportes de cargue.")}
      ${simpleFilters({date:true,team:true,search:true,csv:true})}${metrics(filtered)}
      ${card("Registros", `${rows.length} jornadas en la vista`,
       table(["Fecha","Equipo","Sitio","Planteadas","Aplicadas","Desist. / rechazos","Contraindicados","Estado","PAIWEB","Detalle"],rows,"records","Registro diario de dosis"))}`;
  }

  function importView() {
    const tabs = `<div class="tabs" aria-label="Vistas del registro diario de vacunación">
      <button data-import-tab="upload" type="button" aria-pressed="${state.importTab === "upload"}">Cargar Excel</button>
      <button data-import-tab="summary" type="button" aria-pressed="${state.importTab === "summary"}">Consolidar información</button>
    </div>`;
    if (state.importTab === "summary") {
      const rows = scopes.map((name) => {
        const scoped = sessions.filter((item) => item.municipality === name);
        return [name, ...["doses","declined","contraindicated"].map((key) => scoped.reduce((sum,row) => sum + row[key],0))];
      });
      return `${heading("Registro diario de vacunación", "Revise los datos de ejemplo y consulte los resultados consolidados.")}
        ${tabs}${card("Consolidado de vacunación","Totales de la campaña de demostración",
          table(["Municipio","Vacunados","Desist. / rechazos","Contraindicados"],rows,"","Consolidado"))}`;
    }
    const review = state.sampleLoaded ? importPreview() : "";
    return `${heading("Registro diario de vacunación", "Importe una muestra ficticia para revisar la asignación de filas a las jornadas.")}
      ${tabs}${card("Cargar soportes por Excel","La vista previa identifica el equipo, la fecha y el sitio antes de confirmar.",
      '<div class="card-body actions"><button class="action primary" id="load-sample" type="button">Cargar Excel de ejemplo</button><span class="muted">Previsualización simulada con datos incluidos en la demo.</span></div>')}${review}`;
  }

  function importPreview() {
    const stateBadge = state.applied ? badge("Importada","ok") : badge("Nueva válida","ok");
    const rows = [
      ["6","D-A01","08/09/2025","Vacunación",stateBadge],
      ["7","D-A01","08/09/2025","Fila duplicada",badge("Omitida","dim")],
      ["8","D-A02","10/09/2025","Desistimiento",state.applied ? stateBadge : state.reviewedSite ? badge("Nueva válida","ok") : badge("Pendiente","error")],
    ];
    const conflict = !state.reviewedSite ? `<article class="conflict"><h3>Revisa 1 fila antes de importar</h3>
      <p>Fila 8 · Falta el sitio de la jornada del equipo D-A02. Selecciona el sitio programado para continuar.</p></article>` : "";
    const options = ["","Sector Sendero"].map((item) => `<option value="${item}" ${state.reviewedSite === item ? "selected" : ""}>${item || "Seleccionar sitio"}</option>`).join("");
    return card("Importación de ejemplo", "registro_demo.xlsx · 3 filas leídas",
      `${conflict}${table(["Fila","Equipo","Fecha","Resultado","Estado"],rows,"batches","Detalle de la importación")}
      <div class="card-foot actions"><label class="field"><span>Sitio de la fila 8</span><select id="review-site" aria-label="Sitio de la fila 8" ${state.applied ? "disabled" : ""}>${options}</select></label>
      <button class="action primary" id="confirm" type="button" ${!state.reviewedSite || state.applied ? "disabled" : ""}>Confirmar importación</button>
      ${state.applied ? '<p class="feedback">2 filas importadas en la demostración.</p>' : ""}</div>`);
  }

  function followup() {
    const visible = followups.filter(showByScope);
    const labels = ["Días 5 a 7","Días 15 a 18","Día 30"];
    const list = visible.map((item) => `<article>
      <h3>${item.id} · ${item.team}</h3><p class="muted">${item.municipality} · ${item.site}</p>
      <div class="rounds">${item.rounds.map((round,i) => `<div class="round">
        <h3>Ronda ${i+1}</h3><p class="muted">${labels[i]}</p>
        ${badge(round === "realizada" ? "Realizada" : round === "pendiente" ? "Pendiente" : "Programada", round === "realizada" ? "ok" : round === "pendiente" ? "wait" : "info")}
        <p class="muted">${round === "realizada" ? "Soporte de visita de ejemplo" : "La visita aún no figura registrada"}</p>
      </div>`).join("")}</div></article>`).join("");
    return `${heading("Seguimiento a mayores de 60 años", "Consulta las rondas de dos registros ficticios identificados por códigos de muestra.")}
      ${simpleFilters()}${card("Seguimientos por equipo",`${visible.length} registros de ejemplo`,`<div class="card-body followups">${list}</div>`)}`;
  }

  function sync() {
    const waiting = queue.filter((row) => row.status === "Pendiente").length;
    const rows = queue.map((row) => [row.id, row.task, row.team,
      badge(row.status, row.status === "Confirmada" ? "ok" : row.status === "Conflicto" ? "error" : "wait")]);
    return `${heading("Cola sin conexión", "Simula el guardado de una operación de campo cuando se interrumpe la conexión.",
      `<button id="connection" type="button" class="action" aria-pressed="${state.online}">Conexión ${state.online ? "activa" : "interrumpida"}</button>`)}
      ${card("Operaciones de campo",state.online ? "Conexión disponible en el simulador." : "Simulación sin conexión. Las operaciones quedan pendientes.",
        `${table(["Referencia","Operación","Equipo","Estado"],rows,"queue","Operaciones pendientes y confirmadas")}
        <div class="card-foot actions"><button class="action" id="queue" type="button">Guardar operación de ejemplo</button>
        <button class="action primary" id="sync" type="button" ${!state.online || !waiting ? "disabled" : ""}>Sincronizar pendientes</button></div>`)}
      ${card("Conflicto de revisión","OP-002 · D-B01",'<div class="card-body muted">La demostración conserva una observación para revisión cuando existe una edición posterior. El conflicto sigue visible después de confirmar las demás operaciones.</div>')}`;
  }

  function drawTrend(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio,ratio);
    const visible = visibleSessions().filter((row) => row.goal);
    const values = days.filter((day) => day <= state.cutoff).map((date) => {
      const rows = visible.filter((row) => row.date <= date);
      return [date, rows.reduce((sum,row) => sum + row.goal,0), rows.reduce((sum,row) => sum + inventory(row),0)];
    });
    const left = 32, top = 18, right = width - 14, bottom = height - 27;
    const step = Math.max(5, Math.ceil(Math.max(0,...values.map((row) => Math.max(row[1],row[2]))) / 4 / 5) * 5);
    const x = (index) => values.length === 1 ? (left + right)/2 : left + (right - left) * index/(values.length-1);
    const y = (n) => bottom - n * (bottom - top)/(step * 4);
    ctx.font = "11px Arial";
    ctx.fillStyle = "#496480";
    for (let i=0;i<=4;i++) {
      const height = y(step*i);
      ctx.beginPath();
      ctx.strokeStyle = "#dbe7f1";
      ctx.setLineDash([4,4]);
      ctx.moveTo(left,height);
      ctx.lineTo(right,height);
      ctx.stroke();
      ctx.fillText(String(step*i),3,height+3);
    }
    ctx.setLineDash([]);
    ctx.textAlign = "center";
    values.forEach(([date],index) => ctx.fillText(shortDate(date),x(index),bottom+18));
    for (const [column,color] of [[1,"#597faa"],[2,"#087973"]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      values.forEach((value,index) => index ? ctx.lineTo(x(index),y(value[column])) : ctx.moveTo(x(index),y(value[column])));
      ctx.stroke();
      ctx.fillStyle = color;
      values.forEach((value,index) => { ctx.beginPath(); ctx.arc(x(index),y(value[column]),3.4,0,2*Math.PI); ctx.fill(); });
    }
  }

  const renderers = {board,planning,records,import:importView,followup,sync};

  function render(focus = "") {
    chartObserver?.disconnect();
    document.querySelector("#page-title").textContent = state.view === "board" ? "Microplan Vacunación 2.0" : titles[state.view][0];
    document.querySelector("#page-subtitle").textContent = titles[state.view][1];
    panel.innerHTML = renderers[state.view]();
    if (focus) panel.querySelector(focus)?.focus();
    const canvas = panel.querySelector("#trend");
    if (!canvas) return;
    drawTrend(canvas);
    chartObserver = new ResizeObserver(() => drawTrend(canvas));
    chartObserver.observe(canvas);
  }

  function exportCsv() {
    const rows = visibleSessions();
    const lines = ["fecha,municipio,equipo,sitio,tipo,meta,aplicadas,desistimientos,contraindicados", ...rows.map((row) =>
      [row.date,row.municipality,row.team,row.site,row.kind,row.goal,row.doses,row.declined,row.contraindicated].join(","))];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "microplan-jornadas-ficticias.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    announce(`Se exportaron ${rows.length} jornadas de ejemplo.`);
  }

  function openRecord(row) {
    lastDialogButton = `[data-session="${row.id}"]`;
    detail.innerHTML = `<div class="card-head"><div><h2 id="detail-title">Registro de la jornada · ${shortDate(row.date)} · ${row.team}</h2>
      <p class="muted">${row.municipality} · ${row.site} · ${row.kind}</p></div><button type="button" class="action" id="close-dialog">Cerrar</button></div>
      <div class="card-body">
        <div class="notice"><strong>Excel de ejemplo vinculado</strong><span>Resultados ficticios de la jornada.</span></div>
        <section class="metric-grid" aria-label="Resultados de la jornada">
          ${metric("Aplicadas",row.doses,"Dosis")}${metric("Desistimientos",row.declined,"Personas")}${metric("Contraindicados",row.contraindicated,"Personas")}${metric("Meta",row.goal || "—",row.kind)}
        </section>
        <div><h3>Soportes de la jornada</h3><p class="muted">${row.evidence ? "Comprobante de PAIWEB de ejemplo vinculado." : "Comprobante de PAIWEB pendiente en este ejemplo."}</p></div>
        <label class="field"><span>Observación de la jornada</span><textarea id="session-note" rows="3" maxlength="240" placeholder="Escribe una nota ficticia">${escape(row.note)}</textarea></label>
        <div class="actions"><button type="button" class="action primary" id="save-note">Guardar observación</button><p class="feedback" id="note-status" role="status"></p></div>
      </div>`;
    detail.querySelector("#close-dialog").onclick = () => detail.close();
    detail.querySelector("#save-note").onclick = () => {
      row.note = detail.querySelector("#session-note").value.trim();
      detail.querySelector("#note-status").textContent = "Observación guardada en la demo.";
    };
    detail.showModal();
  }

  function switchView(button) {
    state.view = button.dataset.view;
    if (state.view === "board") { state.team = ""; state.search = ""; }
    nav.forEach((item) => item.removeAttribute("aria-current"));
    button.setAttribute("aria-current","page");
    render();
    announce(titles[state.view][0]);
  }

  nav.forEach((button) => button.addEventListener("click", () => switchView(button)));
  detail.addEventListener("close", () => panel.querySelector(lastDialogButton)?.focus());
  panel.addEventListener("input", ({target}) => {
    if (target.id !== "search") return;
    const position = target.selectionStart;
    state.search = target.value;
    render("#search");
    panel.querySelector("#search").setSelectionRange(position,position);
  });
  panel.addEventListener("change", ({target}) => {
    switch (target.id) {
      case "scope":
        state.scope = target.value;
        state.team = "";
        break;
      case "team":
        state.team = target.value;
        break;
      case "cutoff":
        state.cutoff = target.value;
        break;
      case "review-site":
        state.reviewedSite = target.value;
        break;
      default:
        return;
    }
    render(`#${target.id}`);
  });
  panel.addEventListener("click", ({target}) => {
    const button = target.closest("button");
    if (!button) return;
    if (button.dataset.session) {
      openRecord(sessions.find((row) => row.id === button.dataset.session));
      return;
    }
    if (button.dataset.importTab) {
      state.importTab = button.dataset.importTab;
      render(`[data-import-tab="${state.importTab}"]`);
      return;
    }
    switch (button.id) {
      case "export":
        exportCsv();
        return;
      case "load-sample":
        if (state.sampleLoaded) return;
        state.sampleLoaded = true;
        render("#review-site");
        announce("Tres filas cargadas para revisión.");
        return;
      case "confirm":
        if (!state.reviewedSite || state.applied) return;
        sessions.find((row) => row.id === "D-A01-0").doses++;
        sessions.find((row) => row.id === "D-A02-2").declined++;
        state.applied = true;
        render('[data-import-tab="summary"]');
        announce("Dos filas importadas en la demo.");
        return;
      case "connection":
        state.online = !state.online;
        break;
      case "queue":
        queue.push({id:`OP-${String(state.nextPending++).padStart(3,"0")}`,task:"Vincular soporte de ejemplo",team:"D-A02",status:"Pendiente"});
        announce("Operación de ejemplo en cola.");
        break;
      case "sync":
        if (!state.online) return;
        queue.filter((row) => row.status === "Pendiente").forEach((row) => { row.status = "Confirmada"; });
        announce("Operaciones pendientes confirmadas en el simulador.");
        render("#queue");
        return;
      default:
        return;
    }
    render(`#${button.id}`);
  });

  render();
})();
