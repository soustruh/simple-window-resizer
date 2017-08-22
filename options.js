function saveOptions(e) {
    above = Number(document.querySelector("#above").value)
    left = Number(document.querySelector("#left").value)
    right = Number(document.querySelector("#right").value)
    below = Number(document.querySelector("#below").value)

    width = screen.width - left - right
    height = screen.height - above - below

    if (above >= 0 && left >= 0 && right >= 0 && below >= 0 && width >= 640 && height >= 480) {
        chrome.storage.local.set({
            above: above,
            left: left,
            right: right,
            below: below
        })
        document.querySelector("#invalid").style.display = "none";
        document.querySelector("#saved").style.display = "block";
    } else {
        document.querySelector("#invalid").style.display = "block";
        document.querySelector("#saved").style.display = "none";
    }
}

function restoreOptions() {
    chrome.storage.local.get(null, (res) => {
        above = (typeof res.above === "undefined" ? 0 : res.above)
        left = (typeof res.left === "undefined" ? 0 : res.left)
        right = (typeof res.right === "undefined" ? 400 : res.right)
        below = (typeof res.below === "undefined" ? 40 : res.below)
        document.querySelector("#above").value = above
        document.querySelector("#left").value = left
        document.querySelector("#right").value = right
        document.querySelector("#below").value = below
    });
}

document.addEventListener("DOMContentLoaded", restoreOptions)
fields = document.querySelectorAll("input")
for (var i = 0; i < fields.length; i++) {
    fields[i].addEventListener("click", saveOptions)
    fields[i].addEventListener("keyup", saveOptions)
}