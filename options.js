const defaultSize = {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
};

const recommendedWindows10 = {
    top: -1,
    left: -6,
    right: 320,
    bottom: 34,
};

function cLog(s, o) {
    console.log(s + ": " + JSON.stringify(o));
}

function savePreset(el) {
    var id = el.target.id;
    var presetName = id.replace("save", "preset");
    var size = getDisplayedSize();
    width = screen.width - size.left - size.right;
    height = screen.height - size.top - size.bottom;

    if (width >= 300 && height >= 300) {
        chrome.storage.sync.set({
            [presetName]: size,
        });
    } else {
        alert(chrome.i18n.getMessage("errorSavingPreset"));
    }
}

function loadPreset(el) {
    var id = el.target ? el.target.id : el.id;
    var presetName = id.replace("load", "preset");
    chrome.storage.sync.get(null, (res) => {
        var size = res[presetName];
        if (size === undefined) {
            size = defaultSize;
        }
        displaySize(size);
    });
}

function currentSize() {
    chrome.windows.getCurrent((windowInfo) => {
        console.log(windowInfo);
        var top = windowInfo.top;
        var left = windowInfo.left;
        var size = {
            top: top,
            left: left,
            right: screen.width - windowInfo.width - left,
            bottom: screen.height - windowInfo.height - top,
        };
        displaySize(size);
    });
}

function displaySize(size) {
    cLog("display", size);
    document.querySelector("#above").value = size.top;
    document.querySelector("#right").value = size.right;
    document.querySelector("#below").value = size.bottom;
    document.querySelector("#left").value = size.left;
}

function getDisplayedSize() {
    var size = {
        top: Number(document.querySelector("#above").value),
        left: Number(document.querySelector("#left").value),
        right: Number(document.querySelector("#right").value),
        bottom: Number(document.querySelector("#below").value),
    };
    cLog("displayed", size);
    return size;
}

document.getElementById("current").addEventListener("click", () => {
    currentSize();
});

document.getElementById("recommendedW10").addEventListener("click", () => {
    var size = recommendedWindows10;
    displaySize(size);
});

for (var i = 1; i < 6; i++) {
    document.getElementById("load" + i).addEventListener("click", loadPreset);
    document.getElementById("save" + i).addEventListener("click", savePreset);
}

document.addEventListener("DOMContentLoaded", () => {
    loadPreset(document.getElementById("load1"));
});
