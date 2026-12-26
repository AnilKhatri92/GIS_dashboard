const namespace = "http://www.w3.org/2000/svg";
const cache = new Map();
const formatter = new Intl.NumberFormat("en-IN");
const countColors = [
    [10, "small", "1–9"], [25, "medium", "10–24"],
    [40, "large", "25–39"], [Infinity, "largest", "40+"]
];
const coverageColors = {
    fully: "Fully covered", partially: "Partially covered", uncovered: "Not covered", other: "Unspecified"
};

function mapLegend(stateView) {
    const legend = document.createElement("div");
    legend.className = "map-legend";
    const heading = document.createElement("strong");
    heading.textContent = stateView ? "PESA coverage" : "District counts";
    const items = document.createElement("ul");
    const colors = stateView ? Object.entries(coverageColors) : countColors.map(([, tone, text]) => [tone, text]);
    for (const [tone, text] of [...colors, ["neutral", "No matching records"]]) {
        const item = document.createElement("li");
        const swatch = document.createElement("span");
        swatch.className = "map-swatch tone-" + tone;
        swatch.setAttribute("aria-hidden", "true");
        item.append(swatch, text);
        items.append(item);
    }
    legend.append(heading, items);
    return legend;
}

export function lgdCode(value) {
    return /^\d+$/.test(value ?? "") ? String(Number(value)) : "";
}

function boundaries(layer) {
    if (!cache.has(layer)) {
        const url = new URL("maps/" + layer + ".json", import.meta.url);
        cache.set(layer, fetch(url).then(response => {
            if (!response.ok) throw new Error("Boundary file unavailable");
            return response.json();
        }).catch(error => {
            cache.delete(layer);
            throw error;
        }));
    }
    return cache.get(layer);
}

function svgElement(name, attributes) {
    const element = document.createElementNS(namespace, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
}

export function showDistrictDetails(container, record) {
    const heading = document.createElement("h3");
    heading.textContent = record.name;
    const details = document.createElement("dl");
    for (const [name, value] of [
        ["State / UT", record.state], ["District LGD code", record.lgd],
        ["Local name", record.localName], ["PESA status", record.pesa]
    ]) {
        if (!value) continue;
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = name;
        description.textContent = value;
        details.append(term, description);
    }
    container.replaceChildren(heading, details);
}

export async function drawDistrictMap(container, { stateCode, entries, onSelect, mapLabel }) {
    container.textContent = "Loading boundaries…";
    try {
        const shapes = await boundaries(stateCode ? "districts-" + stateCode : "states");
        if (!container.isConnected) return;
        const svg = svgElement("svg", { viewBox: shapes.viewBox, "aria-hidden": "true" });
        for (const shape of shapes.features) {
            const entry = entries.get(shape.code);
            const tone = entry
                ? (stateCode ? entry.status : countColors.find(([limit]) => entry.count < limit)[1])
                : "neutral";
            const path = svgElement("path", {
                d: shape.path,
                class: "map-area tone-" + tone + (entry ? " mapped" : "")
            });
            const title = svgElement("title", {});
            title.textContent = entry
                ? entry.name + ": " + (stateCode
                    ? entry.pesa || coverageColors.other
                    : formatter.format(entry.count) + " districts")
                : shape.name + ": no matching records";
            path.append(title);
            if (entry) path.addEventListener("click", () => {
                svg.querySelector(".selected")?.classList.remove("selected");
                path.classList.add("selected");
                onSelect(entry);
            });
            svg.append(path);
        }
        for (const shape of shapes.features) {
            const entry = entries.get(shape.code);
            if (!shape.label || !entry?.count) continue;
            const [x, y] = shape.label;
            const count = svgElement("text", { x, y, class: "map-count", "text-anchor": "middle" });
            count.textContent = formatter.format(entry.count);
            svg.append(count);
        }
        container.replaceChildren(svg, mapLegend(Boolean(stateCode)));
        container.setAttribute("aria-label", mapLabel);
        const mapped = new Set(shapes.features.map(shape => shape.code));
        return [...entries.keys()].filter(code => !mapped.has(code)).length;
    } catch {
        if (container.isConnected) container.textContent = "Boundaries are unavailable. Use the list to explore these records.";
    }
}
