const { cpSync, rmSync } = require("node:fs");
const { join } = require("node:path");

const rootPath = join(__dirname, "..");
const sourcePath = join(rootPath, "node_modules", "cesium", "Build", "Cesium");
const targetPath = join(rootPath, "public", "cesium");
const staticFolders = ["Workers", "Assets", "Widgets", "ThirdParty"];

rmSync(targetPath, { recursive: true, force: true });
staticFolders.forEach(copyFolder);

function copyFolder(folderName) {
  cpSync(join(sourcePath, folderName), join(targetPath, folderName), { recursive: true });
}
