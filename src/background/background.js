const minimumSize = 300;

async function applyPreset(preset) {
    const { [preset]: size } = await browser.storage.sync.get(preset);
    if (!size) {
        console.error(`Simple Window Resizer: ${preset} is not set`);
        return;
    }

    const width = screen.width - size.left - size.right;
    const height = screen.height - size.top - size.bottom;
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

browser.browserAction.onClicked.addListener(() => applyPreset("preset1"));
browser.commands.onCommand.addListener(applyPreset);
