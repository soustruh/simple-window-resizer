chrome.browserAction.onClicked.addListener(function() {
    chrome.windows.update(
        chrome.windows.WINDOW_ID_CURRENT,
        {
            left: 0,
            top: 0,
            width: screen.availWidth - 400,
            height: screen.availHeight
        }    
    )
});