// Rendert rapporttekst met dezelfde PDF-opmaak als een echt rapport (lib/rapportPdf.ts)
const fs = require('fs'), path = require('path'), os = require('os')
const ts = require('typescript')
const [bron, uit] = process.argv.slice(2)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rapport-'))
for (const naam of ['rapportTekst', 'rapportPdf']) {
  const code = fs.readFileSync(path.join(__dirname, '..', 'lib', naam + '.ts'), 'utf8')
  fs.writeFileSync(path.join(tmp, naam + '.js'), ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)
}
const { rapportDocument } = require(path.join(tmp, 'rapportPdf.js'))
const pdfMake = require('pdfmake/build/pdfmake')
pdfMake.addVirtualFileSystem(require('pdfmake/build/vfs_fonts'))
const doc = rapportDocument(fs.readFileSync(bron, 'utf8'), { vereniging: 'VVE De Zonnehoek', boekjaar: '2026', voorbeeld: true })
pdfMake.createPdf(doc).getBuffer().then(b => { fs.writeFileSync(uit, b); fs.rmSync(tmp, { recursive: true, force: true }) })
