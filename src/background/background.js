/* SAVE WINDOW SIZE FROM PREVIOUS VERSION AS A PRESET 1 */
chrome.storage.local.get(null, (res) => {
    if ("above" in res && "left" in res && "right" in res && "below" in res) {
        chrome.storage.sync.set({
            preset1: {
                top: res.above,
                left: res.left,
                right: res.right,
                bottom: res.below,
            },
        });
        chrome.storage.local.clear();
    }
});

/* TOOLBAR BUTTON LISTENER */
chrome.browserAction.onClicked.addListener(function () {
    console.log("click");
    chrome.storage.sync.get("preset1", (res) => {
        var size = res.preset1;
        console.log(size);
        resizeWindow(size);
    });
});

/* KEYBOARD SHORTCUTS LISTENER */
chrome.commands.onCommand.addListener(function (command) {
    console.log("command");
    if (command.startsWith("preset")) {
        console.log(command);
        chrome.storage.sync.get(command, (res) => {
            var size = res[command];
            console.log(size);
            if (size === undefined) {
                return console.log(
                    "Simple Window Resizer: " + chrome.i18n.getMessage("undefinedSize"),
                );
            }
            resizeWindow(size);
        });
    }
});

function resizeWindow(size) {
    if (size === undefined) {
        console.log("window.resizer: no window size specified");
    }
    var width = screen.width - size.left - size.right;
    var height = screen.height - size.top - size.bottom;

    if (width >= 300 && height >= 300) {
        chrome.windows.update(chrome.windows.WINDOW_ID_CURRENT, {
            left: size.left,
            top: size.top,
            width: width,
            height: height,
        });
    } else {
        console.log("window.resizer: invalid window size or position");
    }
}
