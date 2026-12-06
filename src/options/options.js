// Chrome has no browser namespace, but its chrome namespace returns promises in Manifest V3.
globalThis.browser ??= chrome;

const minimumSize = 300;
const presets = ["preset1", "preset2", "preset3", "preset4", "preset5"];
const fieldNames = {
    edges: ["top", "left", "right", "bottom"],
    size: ["top", "left", "width", "height"],
};

const modeSelect = document.getElementById("mode");
const list = document.getElementById("presets");
const labels = document.getElementById("labels");
const rowTemplate = document.getElementById("preset").content.firstElementChild;

// Presets store window coordinates for windows.update. The page shows them in real pixels
// of the screen that shows this page, counted from its top left corner.
function getScreen() {
    return {
        left: screen.left ?? screen.availLeft,
        top: screen.top ?? screen.availTop,
        width: screen.width,
        height: screen.height,
        scale: devicePixelRatio,
    };
}

function toValues(geometry, mode) {
    const { scale, ...area } = getScreen();
    const top = Math.round((geometry.top - area.top) * scale);
    const left = Math.round((geometry.left - area.left) * scale);
    const width = Math.round(geometry.width * scale);
    const height = Math.round(geometry.height * scale);
    if (mode === "size") {
        return { top, left, width, height };
    }
    return {
        top,
        left,
        right: Math.round(area.width * scale) - left - width,
        bottom: Math.round(area.height * scale) - top - height,
    };
}

function toGeometry(values, mode) {
    const { scale, ...area } = getScreen();
    const width = values.width ?? Math.round(area.width * scale) - values.left - values.right;
    const height = values.height ?? Math.round(area.height * scale) - values.top - values.bottom;
    return {
        top: area.top + Math.round(values.top / scale),
        left: area.left + Math.round(values.left / scale),
        width: Math.round(width / scale),
        height: Math.round(height / scale),
    };
}

// Version 2.0 stored distances from the screen edges in window coordinates.
function fromStorage(preset) {
    if ("width" in preset) {
        return preset;
    }
    return {
        top: preset.top,
        left: preset.left,
        width: screen.width - preset.left - preset.right,
        height: screen.height - preset.top - preset.bottom,
    };
}

function getRows() {
    return [...list.querySelectorAll("li[data-preset]")];
}

function showLabels(mode) {
    labels.querySelectorAll("span + span").forEach((label, index) => {
        label.textContent = fieldNames[mode][index];
    });
}

function showValues(row, values) {
    row.querySelectorAll("input").forEach((input, index) => {
        input.value = values?.[fieldNames[modeSelect.value][index]] ?? "";
    });
}

// Returns null for an empty row and undefined for an incomplete one.
function readValues(row, mode) {
    const values = [...row.querySelectorAll("input")].map((input) => input.value);
    if (values.every((value) => value === "")) {
        return null;
    }
    if (values.includes("")) {
        return undefined;
    }
    return Object.fromEntries(fieldNames[mode].map((name, index) => [name, Number(values[index])]));
}

function getError(geometry) {
    if (geometry === undefined) {
        return "Fill in all four values.";
    }
    if (geometry.width < minimumSize || geometry.height < minimumSize) {
        const size = Math.round(minimumSize * devicePixelRatio);
        return `The window must be at least ${size} × ${size} px.`;
    }
    return "";
}

async function savePreset(row) {
    const values = readValues(row, modeSelect.value);
    const geometry = values && toGeometry(values, modeSelect.value);
    const error = values === null ? "" : getError(geometry);
    row.querySelector(".error").textContent = error;
    if (values === null) {
        await browser.storage.sync.remove(row.dataset.preset);
    } else if (!error) {
        await browser.storage.sync.set({ [row.dataset.preset]: geometry });
    }
}

// Shows the same windows in the other mode.
async function changeMode() {
    const mode = modeSelect.value;
    const previousMode = mode === "size" ? "edges" : "size";
    showLabels(mode);
    for (const row of getRows()) {
        const values = readValues(row, previousMode);
        if (values) {
            showValues(row, toValues(toGeometry(values, previousMode), mode));
        }
    }
    await browser.storage.sync.set({ mode });
}

function showWindow(row, geometry) {
    showValues(row, toValues(geometry, modeSelect.value));
    savePreset(row);
}

async function useCurrentWindow(row) {
    const { top, left, width, height } = await browser.windows.getCurrent();
    showWindow(row, { top, left, width, height });
}

function fillWorkArea(row) {
    showWindow(row, {
        top: screen.availTop,
        left: screen.availLeft,
        width: screen.availWidth,
        height: screen.availHeight,
    });
}

async function restoreOptions() {
    const saved = await browser.storage.sync.get([...presets, "mode"]);
    const commands = await browser.commands.getAll();
    modeSelect.value = saved.mode ?? "edges";
    showLabels(modeSelect.value);
    for (const [index, preset] of presets.entries()) {
        const row = rowTemplate.cloneNode(true);
        row.dataset.preset = preset;
        row.querySelector("strong").textContent = `Preset ${index + 1}`;
        row.querySelector("kbd").textContent =
            commands.find((command) => command.name === preset)?.shortcut ?? "";
        if (saved[preset]) {
            const geometry = fromStorage(saved[preset]);
            showValues(row, toValues(geometry, modeSelect.value));
            if (geometry !== saved[preset]) {
                await browser.storage.sync.set({ [preset]: geometry });
            }
        }
        list.appendChild(row);
    }
}

function handleClick(event) {
    const row = event.target.closest("li");
    if (event.target.closest(".current")) {
        useCurrentWindow(row);
    } else if (event.target.closest(".fill")) {
        fillWorkArea(row);
    }
}

document.addEventListener("DOMContentLoaded", restoreOptions);
modeSelect.addEventListener("change", changeMode);
list.addEventListener("click", handleClick);
list.addEventListener("change", (event) => savePreset(event.target.closest("li")));
