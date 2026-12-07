# Simple Window Resizer

Move and resize the browser window to one of five presets with the toolbar button or a keyboard shortcut. Set the presets as distances from the screen edges or as positions and sizes. Type the values, or take them from the current window or the screen work area. The add-on is available on [AMO](https://addons.mozilla.org/firefox/addon/simple-window-resizer/) for Firefox 153 and later on desktop, and on the [Chrome Web Store](https://chromewebstore.google.com/detail/mfiakfjaghmfobbjfbefhhdcbknekfic) for Chrome.

**The add-on collects no data at all, not even telemetry.**

Firefox keeps the whole window inside the screen work area, including the invisible window border on Windows. A preset with negative distances or a window larger than the work area therefore moves the window by a few pixels in Firefox.

1. Clone 🐑
1. Install 🔧

    ```
    npm ci             # Node.js 26 or newer: Prettier, web-ext, and the git hook that refuses unformatted commits
    ```

1. Edit & Format ✏️

    ```
    npm run format     # before a commit, the hook and CI check the same
    ```

    The toolbar button and the keyboard shortcuts live in `src/background/background.js`, the settings page in `src/options/`.

1. Build & Try 📦

    ```
    npm run build      # manifest.template.json + src/ + icons/ + _locales/ → dist/firefox and dist/chrome (both Manifest V3), with version 0.0.0
    npm run pack       # builds dist/ and packs dist/chrome into dist/chrome.zip for the Chrome Web Store
    ```

    To try it in Firefox, open `about:debugging`, click **Load Temporary Add-on…** and select `dist/firefox/manifest.json`. In Chrome, open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select `dist/chrome`.

1. Check 🔎

    ```
    npm run check      # source formatting (Prettier)
    npm run lint       # builds dist/ and checks the Firefox package against the AMO rules (web-ext)
    ```

    CI runs both on every push and pull request.

1. Release 🚀

    Create a draft in GitHub Releases with a plain `N.N.N` tag, for example `2.1.0`, and write the release notes in its description. **Publish release** builds the add-on with the tag as its version. It sends the Firefox package with the notes to AMO and the Chrome package to the Chrome Web Store, where Mozilla and Google review them. Drafts, prereleases, and later edits of the description go nowhere. The Chrome Web Store has no release notes.

    The workflow needs:

    - the repository secrets `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` from [AMO API credentials](https://addons.mozilla.org/developers/addon/api/key/)
    - the repository variables `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT` for a Google Cloud service account that GitHub Actions can use through [Workload Identity Federation](https://github.com/google-github-actions/auth#workload-identity-federation-through-a-service-account), and that is added under **Account** in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)

    Store listing texts, screenshots, and the privacy tab change only in the dashboards.
