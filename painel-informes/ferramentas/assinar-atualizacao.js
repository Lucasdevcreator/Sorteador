// Uso do Mestre ao publicar versao nova no GitHub do Lucas:
//   PAINEL_CHAVE_PRIVADA=/caminho/assinatura-privada.pem \
//   node ferramentas/assinar-atualizacao.js 9.1.0 <url-do-zip-no-github> <pacote.zip> "notas"
// Imprime o atualizacao.json assinado, pronto para publicar no canal.
const fs = require('fs');
const crypto = require('crypto');
const [versao, arquivo, zip, notas] = process.argv.slice(2);
if (!versao || !arquivo || !zip || !process.env.PAINEL_CHAVE_PRIVADA) {
  console.error('uso: PAINEL_CHAVE_PRIVADA=... node assinar-atualizacao.js <versao> <url> <zip> "notas"');
  process.exit(1);
}
const sha256 = crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
const manifesto = { versao, arquivo, sha256, notas: notas || '' };
const texto = ['painel-informes', versao, arquivo, sha256, manifesto.notas].join('\n');
manifesto.assinatura = crypto.sign(null, Buffer.from(texto, 'utf8'),
  crypto.createPrivateKey(fs.readFileSync(process.env.PAINEL_CHAVE_PRIVADA, 'utf8'))).toString('base64');
console.log(JSON.stringify(manifesto, null, 2));
