chrome.browserAction.onClicked.addListener(function() {
    chrome.storage.local.get(null, (res) => {
        above = (typeof res.above === "undefined" ? 0 : res.above)
        left = (typeof res.left === "undefined" ? 0 : res.left)
        right = (typeof res.right === "undefined" ? 400 : res.right)
        below = (typeof res.below === "undefined" ? 40 : res.below)

        width = screen.width - left - right
        height = screen.height - above - below

        if (width >= 300 && height >= 300) {
            chrome.windows.update(
                chrome.windows.WINDOW_ID_CURRENT,
                {
                    left: left,
                    top: above,
                    width: width,
                    height: height
                }
            )
        } else {
            console.log("window.resizer: invalid window size or position")
        }
    })
})