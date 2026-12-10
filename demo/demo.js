(function microplanDemo() {
  "use strict";

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const teams = [
    { id: "DEMO-A", site: "Sample site A", cells: [[8,10],[10,10],[9,10],[11,10],[8,10],["Verified"],null] },
    { id: "DEMO-B", site: "Sample site B", cells: [[5,5],["In review"],[5,5],[3,5],[6,5],null,null] },
    { id: "DEMO-C", site: "Sample site C", cells: [[10,10],[12,10],[7,10],["Verified"],[10,10],null,null] },
    { id: "DEMO-D", site: "Sample site D", cells: [["Verified"],[8,8],[8,8],[6,8],["In review"],[5,5],null] },
    { id: "DEMO-E", site: "Sample site E", cells: [[5,5],[4,5],[5,5],[5,5],[4,5],null,null] }
  ];
  const state = {
    view: "overview",
    filter: "all",
    selected: [0, 2],
    resolvedTeam: "",
    importCommitted: false,
    online: true,
    syncAttempts: 0,
    nextCommand: 3,
    queue: [
      { id: "OP-001", operation: "Session outcome", team: "DEMO-B", status: "Pending" },
      { id: "OP-002", operation: "Supervisor note", team: "DEMO-D", status: "Conflict" }
    ]
  };

  const panel = document.querySelector("#panel");
  const announcer = document.querySelector("#announcement");
  const nav = [...document.querySelectorAll("[data-view]")];
  const notify = (message) => { announcer.textContent = message; };

  function explain(cell) {
    if (!cell) return { type: "empty", label: "—", description: "No session scheduled" };
    if (typeof cell[0] === "string") {
      return { type: "sweep", label: "Sweep", description: `Sweep · ${cell[0]}` };
    }
    const label = `${cell[0]}/${cell[1]}`;
    const met = cell[0] >= cell[1];
    return { type: met ? "met" : "below", label, description: `${label} ${met ? "· Target reached" : "· Below target"}` };
  }

  function header(title, subtitle, action = "") {
    return `<div class="hero"><div><p class="period">Campaign week · 8–14 Sep 2025</p><h1>${title}</h1><p class="subtext">${subtitle}</p></div>${action}</div>`;
  }

  function dateLabel(day) {
    return `${days[day]} ${8 + day} Sep`;
  }

  function matches(cell) {
    return state.filter === "all" || explain(cell).type === state.filter;
  }

  function details() {
    if (!state.selected) return '<section class="card detail"><p class="subtext">No sessions match this filter.</p></section>';
    const [index, day] = state.selected;
    const team = teams[index];
    const item = explain(team.cells[day]);
    return `<section class="card detail" aria-label="Selected session">
      <div><p class="period">${dateLabel(day)} · ${team.id}</p><h3>${team.site}</h3><p class="subtext">Selected session</p></div>
      <span class="badge ${item.type}">${item.description}</span>
    </section>`;
  }

  function overview() {
    const planned = teams.flatMap((t) => t.cells).filter(Boolean);
    const below = planned.filter((cell) => explain(cell).type === "below").length;
    const sweep = planned.filter((cell) => explain(cell).type === "sweep").length;
    const headings = days.map((day, i) => `<th scope="col"><span>${day}</span>${8 + i} Sep</th>`).join("");
    const rows = teams.map((team, ti) => {
      const cells = team.cells.map((cell, di) => {
        if (!cell || !matches(cell)) return '<td class="empty"><span aria-label="No visible session">—</span></td>';
        const item = explain(cell);
        const selected = state.selected?.[0] === ti && state.selected?.[1] === di;
        return `<td><button type="button" class="cell ${item.type}" data-team="${ti}" data-day="${di}" aria-label="${team.id}, ${dateLabel(di)}, ${item.description}" aria-pressed="${selected}">${item.label}</button></td>`;
      }).join("");
      return `<tr><th scope="row">${team.id}</th>${cells}</tr>`;
    }).join("");
    const choices = [["all","All sessions"],["below","Below target"],["met","Target reached"],["sweep","Sweeps"]];
    const options = choices.map(([value, label]) => `<option value="${value}" ${state.filter === value ? "selected" : ""}>${label}</option>`).join("");

    return `${header("Campaign overview", "Select a team and day to see the session outcome.", '<button class="action" id="export" type="button">Export CSV ↓</button>')}
      <section class="metrics" aria-label="Totals for the entire week">
        <div class="metric"><span>Planned sessions</span><strong>${planned.length}</strong></div>
        <div class="metric alert"><span>Below target</span><strong>${below}</strong></div>
        <div class="metric"><span>Area sweeps</span><strong>${sweep}</strong></div>
      </section>
      <section class="card" aria-labelledby="matrix-title">
        <div class="card-head"><div><h2 id="matrix-title">Team by day</h2><p class="subtext">Recorded outcomes / target</p></div><label class="field">Show <select id="session-filter">${options}</select></label></div>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Weekly matrix"><table class="matrix"><thead><tr><th scope="col">Team</th>${headings}</tr></thead><tbody>${rows}</tbody></table></div>
        <div class="card-foot" aria-label="Status legend"><span class="badge met">Target reached</span><span class="badge below">Below target</span><span class="badge sweep">Sweep</span><span class="badge neutral">— No visible session</span></div>
      </section>${details()}`;
  }

  function importPreview() {
    const resolution = state.resolvedTeam
      ? `Assigned to ${state.resolvedTeam} · 10 Sep`
      : "Select a team with a scheduled session";
    const choose = [["","Choose a team"],["DEMO-B","DEMO-B"],["DEMO-D","DEMO-D"]]
      .map(([id, label]) => `<option value="${id}" ${state.resolvedTeam === id ? "selected" : ""}>${label}</option>`).join("");
    return `${header("Import preview", "Review a synthetic batch of session outcomes before updating the campaign.")}
      <section class="card">
        <div class="card-head"><div><h2>Sample batch</h2><p class="subtext">3 rows · 2 possible updates · 1 duplicate</p></div></div>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Rows from the sample batch">
          <table class="plain-table"><thead><tr><th scope="col">Row</th><th scope="col">Outcome</th><th scope="col">Resolution</th><th scope="col">Status</th></tr></thead>
            <tbody>
              <tr><td>001</td><td>+2 outcomes</td><td>DEMO-A · 8 Sep</td><td><span class="badge met">${state.importCommitted ? "Applied" : "Ready"}</span></td></tr>
              <tr><td>002</td><td>Repeated entry</td><td>Already present in this batch</td><td><span class="badge neutral">Skipped</span></td></tr>
              <tr><td>003</td><td>+1 outcome</td><td>${resolution}</td><td><span class="badge ${state.resolvedTeam ? "met" : "below"}">${state.importCommitted ? "Applied" : state.resolvedTeam ? "Ready" : "Needs review"}</span></td></tr>
            </tbody>
          </table>
        </div>
        <div class="card-foot">
          <label class="field">Team for row 003 <select id="import-team" ${state.importCommitted ? "disabled" : ""}>${choose}</select></label>
          <button id="confirm" type="button" class="action primary" ${!state.resolvedTeam || state.importCommitted ? "disabled" : ""}>Confirm batch</button>
          ${state.importCommitted ? '<p class="feedback">Two updates applied to the campaign.</p>' : ""}
        </div>
      </section>`;
  }

  function syncQueue() {
    const pending = state.queue.filter((entry) => entry.status === "Pending").length;
    const sent = state.queue.filter((entry) => entry.status === "Confirmed").length;
    const blocked = state.queue.length - pending - sent;
    const rows = state.queue.map(({ id, operation, team, status }) => {
      const type = status === "Confirmed" ? "met" : status === "Conflict" ? "below" : "neutral";
      return `<tr><td>${id}</td><td>${operation}</td><td>${team}</td><td><span class="badge ${type}">${status}</span></td></tr>`;
    }).join("");
    return `${header("Sync queue", "Simulate an interrupted connection and see how queued work moves to confirmation.", `<button id="connection" type="button" class="action" aria-pressed="${state.online}">Connection · ${state.online ? "On" : "Off"}</button>`)}
      <section class="metrics" aria-label="Queue totals">
        <div class="metric"><span>Pending</span><strong>${pending}</strong></div>
        <div class="metric"><span>Confirmed</span><strong>${sent}</strong></div>
        <div class="metric alert"><span>Needs review</span><strong>${blocked}</strong></div>
      </section>
      <section class="card">
        <div class="card-head"><div><h2>Field operations</h2><p class="subtext">${state.online ? "Connection available in the simulator." : "Offline simulation. Work remains in the queue."}</p></div></div>
        <div class="table-scroll" tabindex="0" role="region" aria-label="Queued field operations"><table class="plain-table queue-table">
          <thead><tr><th scope="col">Reference</th><th scope="col">Operation</th><th scope="col">Team</th><th scope="col">Status</th></tr></thead><tbody>${rows}</tbody>
        </table></div>
        <div class="card-foot">
          <button id="queue-work" type="button" class="action">Queue sample operation</button>
          <button id="sync" type="button" class="action primary" ${!state.online || !pending ? "disabled" : ""}>Sync pending</button>
          ${state.syncAttempts ? '<p class="feedback">Confirmed operations retain their references.</p>' : ""}
        </div>
      </section>
      <section class="card detail" aria-label="Version conflict"><div><p class="period">OP-002 · DEMO-D</p><h3>Version conflict</h3><p class="subtext">A supervisor updated this record while the device was offline. The simulator keeps the local note available for review.</p></div></section>`;
  }

  const renderers = { overview, import: importPreview, sync: syncQueue };

  function render(focus = "") {
    panel.innerHTML = renderers[state.view]();
    if (focus) panel.querySelector(focus)?.focus();
  }

  function pickVisible() {
    for (let ti = 0; ti < teams.length; ti++) {
      const day = teams[ti].cells.findIndex((cell) => cell && matches(cell));
      if (day !== -1) return [ti, day];
    }
    return null;
  }

  function exportCsv() {
    const lines = ["date,team,site,type,recorded,target,sweep_state"];
    teams.forEach((team) => {
      team.cells.forEach((cell, day) => {
        if (!cell || !matches(cell)) return;
        const prefix = `2025-09-${String(day + 8).padStart(2,"0")},${team.id},${team.site}`;
        lines.push(typeof cell[0] === "string" ? `${prefix},Sweep,,,${cell[0]}` : `${prefix},Target-based,${cell[0]},${cell[1]},`);
      });
    });
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "microplan-synthetic-sessions.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exported ${lines.length - 1} synthetic sessions.`);
  }

  nav.forEach((button) => button.addEventListener("click", () => {
    state.view = button.dataset.view;
    nav.forEach((item) => item.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "page");
    render();
    notify(button.textContent);
  }));

  panel.addEventListener("change", (event) => {
    const field = event.target;
    if (field.id === "session-filter") {
      state.filter = field.value;
      state.selected = pickVisible();
      render("#session-filter");
    } else if (field.id === "import-team") {
      state.resolvedTeam = field.value;
      render("#import-team");
    }
  });

  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.matches("[data-team]")) {
      state.selected = [Number(button.dataset.team), Number(button.dataset.day)];
      render(`[data-team="${button.dataset.team}"][data-day="${button.dataset.day}"]`);
      notify(panel.querySelector(".detail .badge").textContent);
      return;
    }

    switch (button.id) {
      case "export":
        exportCsv();
        break;
      case "confirm": {
        if (!state.resolvedTeam || state.importCommitted) return;
        teams[0].cells[0][0] += 2;
        teams.find((team) => team.id === state.resolvedTeam).cells[2][0] += 1;
        state.importCommitted = true;
        if (state.selected && !matches(teams[state.selected[0]].cells[state.selected[1]])) {
          state.selected = pickVisible();
        }
        render();
        notify("Two updates applied.");
        break;
      }
      case "connection":
        state.online = !state.online;
        render("#connection");
        break;
      case "queue-work":
        state.queue.push({ id: `OP-${String(state.nextCommand++).padStart(3,"0")}`, operation: "Attach session evidence", team: "DEMO-A", status: "Pending" });
        render("#queue-work");
        notify("Sample operation queued.");
        break;
      case "sync": {
        if (!state.online) return;
        const pending = state.queue.filter((entry) => entry.status === "Pending");
        pending.forEach((entry) => { entry.status = "Confirmed"; });
        state.syncAttempts++;
        render("#queue-work");
        notify(`${pending.length} operations confirmed.`);
        break;
      }
    }
  });

  render();
})();
