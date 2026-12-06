// Chrome has no browser namespace, but its chrome namespace returns promises in Manifest V3.
globalThis.browser ??= chrome;

const minimumSize = 300;

// The Chrome service worker has no DOM, so it reads the primary display from system.display.
async function getScreenSize() {
    if (globalThis.screen) {
        return { width: screen.width, height: screen.height };
    }
    const displays = await browser.system.display.getInfo();
    return displays.find((display) => display.isPrimary).bounds;
}

async function applyPreset(preset) {
    const { [preset]: size } = await browser.storage.sync.get(preset);
    if (!size) {
        console.error(`Simple Window Resizer: ${preset} is not set`);
        return;
    }

    const screenSize = await getScreenSize();
    const width = screenSize.width - size.left - size.right;
    const height = screenSize.height - size.top - size.bottom;
    if (width < minimumSize || height < minimumSize) {
        console.error(`Simple Window Resizer: ${preset} makes the window too small`);
        return;
    }

    await browser.windows.update(browser.windows.WINDOW_ID_CURRENT, {
        left: size.left,
        top: size.top,
        width,
        height,
    });
}

browser.action.onClicked.addListener(() => applyPreset("preset1"));
browser.commands.onCommand.addListener(applyPreset);
