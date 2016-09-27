chrome.browserAction.onClicked.addListener(function() {
    chrome.storage.local.get(null, (res) => {
        right = (typeof res.right === "undefined" ? 400 : res.right)
        if (right >= 0 && right < (screen.availWidth - 320)) {
            chrome.windows.update(
                chrome.windows.WINDOW_ID_CURRENT,
                {
                    left: 0,
                    top: 0,
                    width: screen.availWidth - right,
                    height: screen.availHeight
                }
            )
        } else {
            console.log("window.resizer: invalid right margin of", right)
        }
    });
});