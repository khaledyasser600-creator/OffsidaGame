// Cross-platform build: node build.mjs  ->  offside-game.apk (debug, directly installable)
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const run = (cmd, cwd = ".") => { console.log("\n> " + cmd); execSync(cmd, { stdio: "inherit", cwd }); };
const win = process.platform === "win32";

run("npm install");
if (!fs.existsSync("android")) run("npx cap add android");
run("npx capacitor-assets generate --android --assetPath assets");

// Force portrait orientation
const mf = "android/app/src/main/AndroidManifest.xml";
let xml = fs.readFileSync(mf, "utf8");
if (!xml.includes("screenOrientation")) {
  xml = xml.replace("<activity", '<activity android:screenOrientation="portrait"');
  fs.writeFileSync(mf, xml);
}

run("npx cap sync android");
run(win ? "gradlew.bat assembleDebug" : "./gradlew assembleDebug", "android");

const out = "android/app/build/outputs/apk/debug/app-debug.apk";
fs.copyFileSync(out, "offside-game.apk");
console.log("\nDONE ->", path.resolve("offside-game.apk"));
