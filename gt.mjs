// AKA : generateTree.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// __dirname eşleniği (ESM ortamında)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Çalışma dizini (proje kökü)
const projectRoot = process.cwd();

// Eğer parametre verilmişse onu hedef klasör olarak al, yoksa kökü kullan
const targetArg = process.argv[2];
const targetDir = targetArg ? path.resolve(projectRoot, targetArg) : projectRoot;

// Hedef klasörün var olup olmadığını kontrol et
if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
  console.error(`❌ Geçersiz klasör: ${targetArg || targetDir}`);
  process.exit(1);
}

const projectFixName = path.basename(projectRoot); // absolute project name (içinde bulunduğumuz klasör)
// Çıktı dosyası adı: hedef klasörün adı
let projectFileName = path.basename(targetDir);
console.log();
console.log(`📁 project Fix Name: ${projectFixName}`);
if (projectFixName !== projectFileName)  projectFileName = targetArg.replace("/", "_");
console.log(`📁 project FileName: ${projectFileName}`);
// console.log(`📁 project Root: ${projectRoot}`);
// console.log(`📁 Hedef klasör: ${targetDir}`);

const outputFile = `~${projectFileName}.txt`;

// Hariç tutulacak klasör ve dosyalar
const excludeDirs = new Set([
  "constants",
  "ortak",
  "dummyworks",
  "hooks",
  "utils",
  "components",
  "assets",
  "node_modules", 
  ".git", 
  ".expo", 
  ".vscode", 
  ".netlify", 
  "dist",
  "app_-backups",
  "app-backup"
]);
const excludeFiles = new Set([
  "gt.mjs",
  "gt2.mjs",
  "gt3.mjs",
  "gt4.mjs",
  ".gitignore",
  ".gitattributes",
  ".DS_Store",
  "Thumbs.db",
  "upgrade.txt",
  "README.md"
]);

// Klasör ağacını üretir
function generateTree(dir, prefix = "") {
  const items = fs.readdirSync(dir, { withFileTypes: true })
    .filter(item => {
      if (item.isDirectory()) return !excludeDirs.has(item.name);
      return !excludeFiles.has(item.name);
    })
    .filter(item => { return !item.name.startsWith("~") })
    .sort((a, b) => {
      // Dizinler üstte, dosyalar altta
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  const lines = items.map((item, index) => {
    const fullPath = path.join(dir, item.name);
    const isLast = index === items.length - 1;
    const connector = isLast ? "└─ " : "├─ ";
    let line = `${prefix}${connector}${item.name}`;

    if (item.isDirectory()) {
      const newPrefix = prefix + (isLast ? "   " : "│  ");
      line += "\n" + generateTree(fullPath, newPrefix);
    }

    return line;
  });

  return lines.join("\n");
}

// Ağaç çıktısını oluştur
const treeOutput = `${projectFileName}\n${generateTree(targetDir)}`;

// Dosyaya yaz
fs.writeFileSync(outputFile, treeOutput, "utf8");

console.log(`✅ "${outputFile}" oluşturuldu (${targetArg ? targetArg : "proje kökü"}) dizininden).`);