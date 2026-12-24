/** Render and validate every editable Mermaid fence in the documentation. */
import { createHash } from 'node:crypto';
import { existsSync, promises as fs } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(toolsDir);
const resultDir = path.join(root, 'assets', 'mermaid');
const mermaidModuleDir = process.env.FNF_MERMAID_MODULES || path.join(toolsDir, 'node_modules');
const dist = path.join(mermaidModuleDir, 'mermaid', 'dist');
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  const frontendRequire = createRequire(path.join(root, '..', 'frontend', 'package.json'));
  ({ chromium } = frontendRequire('@playwright/test'));
}

async function markdownFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory() && !['assets', 'tools', 'node_modules', '__pycache__'].includes(entry.name)) {
      files.push(...await markdownFiles(file));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(file);
    }
  }
  return files.sort();
}

function fingerprint(source) {
  return createHash('sha256').update(source.replace(/\r\n/g, '\n').trim()).digest('hex').slice(0, 20);
}

const pageHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
body { margin:0; padding: 12px; background:white; font-family:Arial,sans-serif; }
#output { display:inline-block; padding:8px; background:white; }
#output svg { display:block; max-width:none !important; max-height:none !important; }
</style></head><body><div id="output"></div><script type="module">
import mermaid from '/dist/mermaid.esm.min.mjs';
mermaid.initialize({startOnLoad:false, securityLevel:'strict', theme:'base', fontFamily:'Arial, sans-serif',
  themeVariables:{primaryColor:'#eff7f5',primaryTextColor:'#233746',primaryBorderColor:'#8fbdb5',
    secondaryColor:'#e8eef5',tertiaryColor:'#f4f7f8',lineColor:'#44666d',edgeLabelBackground:'#fff',
    fontSize:'16px'}, flowchart:{htmlLabels:false, useMaxWidth:false,curve:'linear',nodeSpacing:32,rankSpacing:30,padding:10,wrappingWidth:190}});
window.renderDiagram = async (source, id) => {
  await mermaid.parse(source);
  const {svg}=await mermaid.render(id,source);
  const output=document.getElementById('output'); output.innerHTML=svg;
  const element=output.querySelector('svg');
  const view=element.viewBox.baseVal;
  if(view.width>0 && view.height>0){element.setAttribute('width',String(Math.ceil(view.width)));element.setAttribute('height',String(Math.ceil(view.height)));}
  await document.fonts.ready;
};
window.mermaidReady=true;
</script></body></html>`;

if (!existsSync(path.join(dist, 'mermaid.esm.min.mjs'))) {
  throw new Error('Mermaid dependency missing. Run npm install --prefix module-flow/tools.');
}

const diagrams = new Map();
for (const file of await markdownFiles(root)) {
  const markdown = (await fs.readFile(file, 'utf8')).replace(/\r\n/g, '\n');
  for (const match of markdown.matchAll(/^(?:```|~~~)mermaid[ \t]*\n([\s\S]*?)\n(?:```|~~~)[ \t]*$/gm)) {
    const source = match[1].trim();
    const key = fingerprint(source);
    diagrams.set(key, { key, source, file: path.relative(root, file) });
  }
}
if (!diagrams.size) throw new Error('No Mermaid diagrams found.');
await fs.mkdir(resultDir, { recursive: true });

const server = createServer(async (request, response) => {
  try {
    if (request.url === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(pageHtml);
      return;
    }
    if (!request.url?.startsWith('/dist/')) {
      response.writeHead(404).end();
      return;
    }
    const absolute = path.resolve(dist, decodeURIComponent(request.url.slice(6).split('?')[0]));
    if (!absolute.startsWith(path.resolve(dist) + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    const body = await fs.readFile(absolute);
    response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
    response.end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });

const installedChrome = [
  process.env.FNF_CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(candidate => candidate && existsSync(candidate));
const browser = await chromium.launch({ headless: true, ...(installedChrome ? { executablePath: installedChrome } : {}) });
const queue = [...diagrams.values()].filter(diagram =>
  !process.argv.includes('--only-missing') || !existsSync(path.join(resultDir, `${diagram.key}.png`)));
if (!queue.length) {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  console.log(`All ${diagrams.size} Mermaid diagrams already rendered.`);
  process.exit(0);
}
let next = 0;
let completed = 0;
const failures = [];
try {
  const worker = async () => {
    const page = await browser.newPage({ viewport: { width: 1700, height: 1600 }, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => window.mermaidReady === true);
    while (next < queue.length) {
      const diagram = queue[next++];
      try {
        await page.evaluate(({ source, key }) => window.renderDiagram(source, `diagram-${key}`), diagram);
        const destination = path.join(resultDir, `${diagram.key}.png`);
        if (!existsSync(destination) || process.argv.includes('--force')) {
          await page.locator('#output').screenshot({ path: destination });
        }
        completed++;
        if (completed % 25 === 0) console.log(`Rendered/validated ${completed}/${queue.length} diagrams`);
      } catch (error) {
        failures.push({ file: diagram.file, key: diagram.key, message: String(error) });
      }
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
if (failures.length) {
  for (const failure of failures) console.error(JSON.stringify(failure));
  throw new Error(`Failed ${failures.length} of ${queue.length} Mermaid diagrams.`);
}
console.log(`All ${completed} distinct Mermaid diagrams validated and rendered to ${resultDir}`);
