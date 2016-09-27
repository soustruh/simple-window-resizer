function saveOptions(e) {
    right = Number(document.querySelector("#right").value)
    if (right >= 0 && right < (screen.availWidth - 320)) {
        chrome.storage.local.set({
            right: right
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
        right = (typeof res.right === "undefined" ? 400 : res.right)
        document.querySelector("#right").value = right
    });
}

document.addEventListener("DOMContentLoaded", restoreOptions);
console.log(document.querySelectorAll("input"))
fields = document.querySelectorAll("input")
for (var i = 0; i < fields.length; i++) {
    fields[i].addEventListener("click", saveOptions)
    fields[i].addEventListener("keyup", saveOptions)
}