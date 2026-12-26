"use strict";

const messages = {
    en: {
        skip: "Skip to content", navigation: "Dashboard sections", overview: "Overview",
        analytics: "Analytics", records: "Records", workspace: "Workspace / Dashboard",
        theme: "Dark theme", title: "GIS Dashboard",
        description: "Explore geographic records, track their status and export filtered results.",
        import: "Import Excel or GeoJSON", filters: "Filters", from: "From", to: "To", status: "Status",
        all: "All statuses", complete: "Complete", pending: "Pending", other: "Unspecified",
        reset: "Reset filters", summary: "Summary", plot: "Location overview",
        plotHelp: "Longitude and latitude · point records only · no basemap",
        breakdown: "Status breakdown", search: "Search records", export: "Export CSV",
        name: "Name", date: "Date", coordinates: "Coordinates", prev: "Previous", next: "Next",
        empty: "Import a district Excel workbook or GeoJSON FeatureCollection to get started.",
        noMatch: "No records match these filters.", noPoints: "No matching point coordinates.",
        invalid: "Could not read this file. Select a valid GeoJSON FeatureCollection (up to 10 MB and 10,000 features).",
        imported: "Imported", loading: "Reading file…", unnamed: "Unnamed record",
        invalidExcel: "Could not import the Excel file. Use a district .xlsx workbook with State Name, District LGD Code and District Name (In English), up to 10 MB and 10,000 districts.",
        district: "District", state: "State / UT", allStates: "All states and UTs", lgd: "LGD code", localName: "Local name",
        pesa: "PESA status", coverage: "PESA coverage", fully: "Fully covered", partially: "Partially covered",
        uncovered: "Not covered", districts: "Districts", states: "States / UTs",
        stateBreakdown: "Districts by state / UT", stateHelp: "Counts reflect the current filters.",
        plotted: "Points plotted", invalidRange: "The end date must not precede the start date."
    },
    mr: {
        skip: "मुख्य मजकुराकडे जा", navigation: "डॅशबोर्डचे विभाग", overview: "आढावा",
        analytics: "विश्लेषण", records: "नोंदी", workspace: "कार्यस्थळ / डॅशबोर्ड",
        theme: "गडद थीम", title: "जीआयएस डॅशबोर्ड",
        description: "भौगोलिक नोंदी पहा, त्यांची स्थिती तपासा आणि निवडक निकाल निर्यात करा.",
        import: "Excel किंवा GeoJSON आयात करा", filters: "गाळण्या", from: "पासून", to: "पर्यंत", status: "स्थिती",
        all: "सर्व स्थिती", complete: "पूर्ण", pending: "प्रलंबित", other: "निर्दिष्ट नाही",
        reset: "गाळण्या रीसेट करा", summary: "सारांश", plot: "स्थानांचा आढावा",
        plotHelp: "रेखांश आणि अक्षांश · फक्त बिंदू नोंदी · आधार नकाशा नाही",
        breakdown: "स्थितीनुसार नोंदी", search: "नोंदी शोधा", export: "CSV निर्यात करा",
        name: "नाव", date: "दिनांक", coordinates: "निर्देशांक", prev: "मागील", next: "पुढील",
        empty: "सुरू करण्यासाठी जिल्ह्यांची Excel फाइल किंवा GeoJSON FeatureCollection आयात करा.",
        noMatch: "गाळण्यांशी जुळणाऱ्या नोंदी नाहीत.", noPoints: "जुळणारे बिंदू निर्देशांक नाहीत.",
        invalid: "फाइल वाचता आली नाही. वैध GeoJSON FeatureCollection निवडा (कमाल १० MB आणि १०,००० नोंदी).",
        imported: "आयात केले", loading: "फाइल वाचत आहे…", unnamed: "नाव नसलेली नोंद",
        invalidExcel: "Excel आयात करता आली नाही. State Name, District LGD Code आणि District Name (In English) असलेली .xlsx फाइल निवडा (कमाल १० MB आणि १०,००० जिल्हे).",
        district: "जिल्हा", state: "राज्य / केंद्रशासित प्रदेश", allStates: "सर्व राज्ये व केंद्रशासित प्रदेश",
        lgd: "एलजीडी कोड", localName: "स्थानिक नाव", pesa: "पेसा स्थिती", coverage: "पेसा व्याप्ती",
        fully: "पूर्ण समावेश", partially: "अंशतः समावेश", uncovered: "समावेश नाही",
        districts: "जिल्हे", states: "राज्ये / केंद्रशासित प्रदेश",
        stateBreakdown: "राज्य / प्रदेशनिहाय जिल्हे", stateHelp: "दर्शवलेली संख्या सध्याच्या गाळण्यांनुसार आहे.",
        plotted: "दर्शवलेले बिंदू", invalidRange: "अंतिम दिनांक प्रारंभ दिनांकाच्या आधी नसावा."
    }
};

const byId = id => document.getElementById(id);
const locale = () => language === "mr" ? "mr-IN" : "en-IN";
const label = key => messages[language][key];
const format = value => new Intl.NumberFormat(locale()).format(value);
const statuses = ["complete", "pending", "other"];
const coverageStatuses = ["fully", "partially", "uncovered", "other"];
const coverageKeys = new Map([["fully covered", "fully"], ["partially covered", "partially"], ["not covered", "uncovered"]]);
const pageSize = 10;
const svgNamespace = "http://www.w3.org/2000/svg";
let language = "en";
let records = null;
let districtMode = false;
let filtered = [];
let page = 0;
let sortKey = "name";
let direction = 1;
let feedback = "";

function readRecords(collection) {
    if (collection?.type !== "FeatureCollection" || !Array.isArray(collection.features)
        || collection.features.length > 10000) {
        throw new Error("Invalid FeatureCollection");
    }
    return collection.features.map(feature => {
        if (feature?.type !== "Feature") throw new Error("Invalid Feature");
        const properties = feature.properties ?? {};
        const status = typeof properties.status === "string" ? properties.status.trim().toLowerCase() : "";
        const date = typeof properties.date === "string" ? properties.date : "";
        const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + "T00:00:00Z") : null;
        const position = feature.geometry?.type === "Point" ? feature.geometry.coordinates : null;
        const point = Array.isArray(position) && Number.isFinite(position[0]) && Number.isFinite(position[1])
            && Math.abs(position[0]) <= 180 && Math.abs(position[1]) <= 90 ? position.slice(0, 2) : null;
        return {
            name: typeof properties.name === "string" ? properties.name.trim() : "",
            status: statuses.includes(status) ? status : "other",
            date: parsedDate && Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date ? date : "",
            point
        };
    });
}

function showFeedback() {
    byId("feedback").textContent = feedback === "imported"
        ? label(feedback) + ": " + format(records.length)
        : feedback ? label(feedback) : "";
}

function renderPlot() {
    const panel = byId("plot");
    panel.replaceChildren();
    panel.classList.toggle("state-list", districtMode);
    if (districtMode) {
        panel.removeAttribute("role");
        panel.removeAttribute("aria-label");
        const totals = new Map();
        for (const { state } of filtered) totals.set(state, (totals.get(state) ?? 0) + 1);
        const ranked = [...totals].sort(([first, a], [second, b]) => b - a || first.localeCompare(second, locale()));
        for (const [state, count] of ranked) {
            const item = document.createElement("div");
            const number = document.createElement("strong");
            number.textContent = format(count);
            item.append(state, number);
            panel.append(item);
        }
        if (!ranked.length) panel.textContent = label("noMatch");
        return;
    }
    panel.setAttribute("role", "img");
    const points = filtered.filter(record => record.point);
    if (!points.length) {
        panel.textContent = label(records ? "noPoints" : "empty");
        panel.setAttribute("aria-label", panel.textContent);
        return;
    }
    panel.setAttribute("aria-label", label("plotted") + ": " + format(points.length));
    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "-4 -4 368 188");
    svg.setAttribute("aria-hidden", "true");
    const dots = document.createElementNS(svgNamespace, "path");
    const commands = points.map(({ point: [longitude, latitude] }) =>
        "M" + (longitude + 180).toFixed(3) + " " + (90 - latitude).toFixed(3) + "h.01");
    dots.setAttribute("d", commands.join(""));
    dots.setAttribute("fill", "none");
    dots.setAttribute("stroke", "currentColor");
    dots.setAttribute("stroke-width", "4");
    dots.setAttribute("stroke-linecap", "round");
    svg.append(dots);
    panel.append(svg);
}

function renderSummary() {
    byId("total").textContent = records ? format(filtered.length) : "—";
    const bars = byId("bars");
    bars.replaceChildren();
    if (districtMode) {
        byId("complete").textContent = format(new Set(filtered.map(record => record.state)).size);
        byId("pending").textContent = format(filtered.filter(record => record.status === "fully").length);
    }
    for (const status of districtMode ? coverageStatuses : statuses) {
        const count = filtered.filter(record => record.status === status).length;
        if (!districtMode && status !== "other") byId(status).textContent = records ? format(count) : "—";
        const metric = document.createElement("div");
        metric.className = "metric";
        const heading = document.createElement("span");
        heading.textContent = label(status);
        const value = document.createElement("strong");
        value.textContent = records ? format(count) : "—";
        metric.append(heading, value);
        if (records) {
            const bar = document.createElement("progress");
            bar.max = filtered.length || 1;
            bar.value = count;
            bar.setAttribute("aria-label", label(status) + ": " + format(count) + " / " + format(filtered.length));
            metric.append(bar);
        }
        bars.append(metric);
    }
}

function renderRows() {
    const rows = byId("rows");
    rows.replaceChildren();
    const start = page * pageSize;
    for (const record of filtered.slice(start, start + pageSize)) {
        const row = rows.insertRow();
        row.insertCell().textContent = record.name || label("unnamed");
        if (districtMode) {
            row.insertCell().textContent = record.state;
            row.insertCell().textContent = record.lgd;
            row.insertCell().textContent = record.localName || "—";
        }
        const tag = document.createElement("span");
        tag.className = ["complete", "fully"].includes(record.status) ? "tag success"
            : ["pending", "partially"].includes(record.status) ? "tag warning" : "tag";
        tag.textContent = districtMode && record.status === "other" && record.pesa ? record.pesa : label(record.status);
        row.insertCell().append(tag);
        if (!districtMode) {
            row.insertCell().textContent = record.date || "—";
            row.insertCell().textContent = record.point?.join(", ") || "—";
        }
    }
    if (!filtered.length) {
        const cell = rows.insertRow().insertCell();
        cell.colSpan = districtMode ? 5 : 4;
        cell.className = "empty";
        cell.textContent = label(records ? "noMatch" : "empty");
    }
    byId("count").textContent = records
        ? (filtered.length ? format(start + 1) + "–" + format(Math.min(start + pageSize, filtered.length)) + " / " : "") + format(filtered.length)
        : "";
    byId("prev").disabled = page === 0;
    byId("next").disabled = start + pageSize >= filtered.length;
    byId("export").disabled = !filtered.length;
}

function refresh() {
    const from = districtMode ? "" : byId("from").value;
    const to = districtMode ? "" : byId("to").value;
    const state = districtMode ? byId("state").value : "";
    const status = byId("status").value;
    const query = byId("search").value.trim().toLocaleLowerCase(locale());
    const invalidRange = from && to && from > to;
    byId("to").setCustomValidity(invalidRange ? label("invalidRange") : "");
    if (invalidRange) byId("to").reportValidity();
    const collator = new Intl.Collator(locale(), { sensitivity: "base", numeric: true });
    filtered = (records ?? []).filter(record => !invalidRange && (!status || status === record.status)
        && (!state || state === record.state)
        && (!from || record.date >= from) && (!to || (record.date && record.date <= to))
        && (!query || [record.name || label("unnamed"), record.localName, record.state, record.lgd]
            .some(value => value?.toLocaleLowerCase(locale()).includes(query))));
    filtered.sort((first, second) => {
        const value = record => sortKey === "status" ? label(record.status) : record[sortKey];
        return direction * collator.compare(value(first), value(second));
    });
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / pageSize) - 1));
    renderSummary();
    renderPlot();
    renderRows();
}

function configureMode() {
    for (const id of ["from", "to"]) byId(id).closest("label").hidden = districtMode;
    byId("state-filter").hidden = !districtMode;
    for (const key of ["state", "lgd", "localName", "date"]) {
        document.querySelector('[data-sort="' + key + '"]').closest("th").hidden =
            key === "date" ? districtMode : !districtMode;
    }
    byId("coordinates-heading").hidden = districtMode;
    const textKeys = {
        "status-label": districtMode ? "pesa" : "status",
        "complete-label": districtMode ? "states" : "complete",
        "pending-label": districtMode ? "fully" : "pending",
        "plot-title": districtMode ? "stateBreakdown" : "plot",
        "plot-help": districtMode ? "stateHelp" : "plotHelp",
        "breakdown-title": districtMode ? "coverage" : "breakdown"
    };
    for (const [id, key] of Object.entries(textKeys)) {
        byId(id).dataset.text = key;
        byId(id).textContent = label(key);
    }
    for (const [column, key] of [["name", districtMode ? "district" : "name"], ["status", textKeys["status-label"]]]) {
        const button = document.querySelector('[data-sort="' + column + '"]');
        button.dataset.text = key;
        button.textContent = label(key);
    }
    byId("status").replaceChildren(...["all", ...(districtMode ? coverageStatuses : statuses)].map(
        key => new Option(label(key), key === "all" ? "" : key)
    ));
    for (const option of byId("status").options) option.dataset.text = option.value || "all";
    const allStates = new Option(label("allStates"), "");
    allStates.dataset.text = "allStates";
    const states = districtMode ? [...new Set(records.map(record => record.state))].sort((a, b) => a.localeCompare(b)) : [];
    byId("state").replaceChildren(allStates, ...states.map(state => new Option(state, state)));
    document.querySelector("[aria-sort]")?.removeAttribute("aria-sort");
    document.querySelector('[data-sort="name"]').closest("th").setAttribute("aria-sort", "ascending");
    sortKey = "name";
    direction = 1;
}

byId("import").addEventListener("click", () => byId("geojson").click());
byId("geojson").addEventListener("change", async event => {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    const importButton = byId("import");
    const excel = /\.xlsx$/i.test(file.name);
    importButton.disabled = true;
    feedback = "loading";
    showFeedback();
    try {
        if (file.size > 10 * 1024 * 1024) throw new Error("File too large");
        if (excel) {
            const form = new FormData();
            form.append("file", file);
            const endpoint = document.querySelector('meta[name="district-import-url"]').content;
            const response = await fetch(endpoint, { method: "POST", body: form });
            if (!response.ok) throw new Error("Invalid district workbook");
            records = (await response.json()).map(record => ({
                ...record,
                status: coverageKeys.get(record.pesa.toLowerCase()) ?? "other"
            }));
        } else {
            records = readRecords(JSON.parse((await file.text()).replace(/^\uFEFF/, "")));
        }
        districtMode = excel;
        configureMode();
        feedback = "imported";
        byId("filters").reset();
    } catch {
        feedback = excel ? "invalidExcel" : "invalid";
    } finally {
        input.value = "";
        importButton.disabled = false;
        showFeedback();
    }
});

byId("filters").addEventListener("submit", event => event.preventDefault());
byId("filters").addEventListener("input", () => { page = 0; refresh(); });
byId("search").addEventListener("input", () => { page = 0; refresh(); });
byId("filters").addEventListener("reset", () => requestAnimationFrame(() => { page = 0; refresh(); }));
byId("prev").addEventListener("click", () => { page -= 1; renderRows(); });
byId("next").addEventListener("click", () => { page += 1; renderRows(); });
for (const button of document.querySelectorAll("[data-sort]")) {
    button.addEventListener("click", () => {
        direction = sortKey === button.dataset.sort ? -direction : 1;
        sortKey = button.dataset.sort;
        document.querySelector("[aria-sort]")?.removeAttribute("aria-sort");
        button.closest("th").setAttribute("aria-sort", direction === 1 ? "ascending" : "descending");
        page = 0;
        refresh();
    });
}

byId("export").addEventListener("click", () => {
    const quote = value => {
        const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
        return '"' + safe.replaceAll('"', '""') + '"';
    };
    const csv = [districtMode ? "district,state,district_lgd_code,local_name,pesa_status" : "name,status,date,longitude,latitude"];
    for (const record of filtered) {
        if (districtMode) {
            csv.push([record.name, record.state, record.lgd, record.localName, record.pesa].map(quote).join(","));
            continue;
        }
        const coordinates = record.point ?? ["", ""];
        csv.push([quote(record.name), record.status, record.date, ...coordinates].join(","));
    }
    const url = URL.createObjectURL(new Blob(["\ufeff", csv.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "gis-records.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

byId("menu").addEventListener("click", event => {
    const hidden = document.body.classList.toggle("nav-hidden");
    byId("sidebar").hidden = hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!hidden));
});
function setTheme(dark) {
    document.body.dataset.theme = dark ? "dark" : "light";
    byId("theme").setAttribute("aria-pressed", String(dark));
}
setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches);
byId("theme").addEventListener("click", () => setTheme(document.body.dataset.theme !== "dark"));
function updateNavigation() {
    const destination = location.hash || "#overview";
    for (const link of byId("sidebar").querySelectorAll("nav a")) {
        if (link.hash === destination) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
}
window.addEventListener("hashchange", updateNavigation);
updateNavigation();
byId("language").addEventListener("click", event => {
    language = language === "en" ? "mr" : "en";
    document.documentElement.lang = language;
    document.title = label("title");
    event.currentTarget.textContent = language === "en" ? "मराठी" : "English";
    event.currentTarget.lang = language === "en" ? "mr" : "en";
    for (const element of document.querySelectorAll("[data-text]")) element.textContent = label(element.dataset.text);
    for (const element of document.querySelectorAll("[data-label]")) element.setAttribute("aria-label", label(element.dataset.label));
    byId("search").placeholder = label("search");
    showFeedback();
    refresh();
});

refresh();
