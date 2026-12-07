import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const version = process.env.RELEASE_TAG ?? "0.0.0";
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const distDir = "dist";
const firefoxDir = `${distDir}/firefox`;
const chromeDir = `${distDir}/chrome`;
const packagedDirs = ["src", "icons", "_locales"];
const manifestTemplate = "manifest.template.json";
const chromeIcons = {
    16: "icons/icon-16.png",
    32: "icons/icon-32.png",
    48: "icons/icon-48.png",
    128: "icons/icon-128.png",
};

// Chrome runs the background script as a service worker, does not know the Firefox keys,
// needs PNG icons and allows suggested keys for at most four commands.
function toChromeManifest(firefoxManifest) {
    const { browser_specific_settings, ...manifest } = structuredClone(firefoxManifest);
    manifest.background = { service_worker: firefoxManifest.background.scripts[0] };
    manifest.icons = chromeIcons;
    manifest.action.default_icon = chromeIcons;
    manifest.permissions.push("system.display");
    delete manifest.commands.preset5.suggested_key;
    return manifest;
}

function writePackage(targetDir, manifest) {
    for (const dir of packagedDirs) {
        cpSync(dir, `${targetDir}/${dir}`, { recursive: true });
    }
    writeFileSync(`${targetDir}/manifest.json`, JSON.stringify(manifest, null, 4));
}

if (!versionPattern.test(version)) {
    throw new Error(`Version ${version} must use N.N.N without a suffix`);
}

const firefoxManifest = JSON.parse(readFileSync(manifestTemplate, "utf8"));
firefoxManifest.version = version;

rmSync(distDir, { recursive: true, force: true });
writePackage(firefoxDir, firefoxManifest);
writePackage(chromeDir, toChromeManifest(firefoxManifest));
