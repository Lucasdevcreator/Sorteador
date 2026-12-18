// Baixa a janela do programa (Electron) direto da fonte oficial.
// Uso: node baixar-electron.js <endereco> <arquivo-de-saida>
// Mostra progresso e, se falhar, o erro real completo.
const https = require('https');
const fs = require('fs');

const url = process.argv[2];
const saida = process.argv[3] || 'electron.zip';
if (!url) { console.error('ERRO: endereco de download nao informado.'); process.exit(2); }

function baixar(endereco, redirecionamentos) {
  return new Promise((resolve, reject) => {
    const req = https.get(endereco, { headers: { 'User-Agent': 'Painel-de-Informes' } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        if (redirecionamentos <= 0) return reject(new Error('Redirecionamentos demais.'));
        return resolve(baixar(new URL(res.headers.location, endereco).toString(), redirecionamentos - 1));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error('Servidor respondeu codigo ' + res.statusCode + ' para ' + endereco));
      }
      const total = parseInt(res.headers['content-length'] || '0', 10);
      let recebido = 0;
      let ultimoAviso = 0;
      const arquivo = fs.createWriteStream(saida);
      res.on('data', (parte) => {
        recebido += parte.length;
        const mb = Math.floor(recebido / 1048576);
        if (mb >= ultimoAviso + 10) {
          ultimoAviso = mb;
          console.log('  baixado: ' + mb + ' MB' + (total ? ' de ' + Math.floor(total / 1048576) + ' MB' : ''));
        }
      });
      res.pipe(arquivo);
      arquivo.on('finish', () => arquivo.close(() => {
        if (total && recebido !== total) {
          return reject(new Error('Download incompleto: recebi ' + recebido + ' bytes, o servidor prometeu ' + total + '.'));
        }
        resolve(recebido);
      }));
      arquivo.on('error', reject);
      res.on('error', reject);
    });
    req.setTimeout(60000, () => req.destroy(new Error('Sem resposta por 60 segundos (tempo esgotado).')));
    req.on('error', reject);
  });
}

baixar(url, 5)
  .then((bytes) => { console.log('  download concluido: ' + bytes + ' bytes.'); })
  .catch((erro) => {
    console.error('ERRO REAL DO DOWNLOAD: ' + erro.message);
    if (erro.code) console.error('Codigo do erro: ' + erro.code);
    try { fs.unlinkSync(saida); } catch (e) {}
    process.exit(1);
  });
