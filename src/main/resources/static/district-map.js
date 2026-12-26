const namespace = "http://www.w3.org/2000/svg";
const cache = new Map();
const formatter = new Intl.NumberFormat("en-IN");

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
            const path = svgElement("path", { d: shape.path, class: entry ? "map-area mapped" : "map-area" });
            const title = svgElement("title", {});
            title.textContent = entry
                ? entry.name + (entry.count == null ? "" : ": " + formatter.format(entry.count) + " districts")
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
        container.replaceChildren(svg);
        container.setAttribute("aria-label", mapLabel);
        const mapped = new Set(shapes.features.map(shape => shape.code));
        return [...entries.keys()].filter(code => !mapped.has(code)).length;
    } catch {
        if (container.isConnected) container.textContent = "Boundaries are unavailable. Use the list to explore these records.";
    }
}
