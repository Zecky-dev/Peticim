// docs/*.md dosyalarını uygulamaya gömülecek TS dosyasına çevirir.
// Kullanım: npm run sync:legal  (metinleri docs/ altında düzenledikten sonra çalıştırın)
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, 'docs', f), 'utf-8');

const out =
  '// Bu dosya scripts/syncLegal.js ile docs/*.md dosyalarından üretilir. Elle düzenlemeyin.\n' +
  `export const termsMarkdown = ${JSON.stringify(read('kullanim-kosullari.md'))};\n\n` +
  `export const privacyMarkdown = ${JSON.stringify(read('gizlilik-politikasi.md'))};\n`;

fs.writeFileSync(path.join(root, 'src/screens/Auth/components/LegalModal/legalDocuments.ts'), out);
console.log('src/screens/Auth/components/LegalModal/legalDocuments.ts güncellendi.');
