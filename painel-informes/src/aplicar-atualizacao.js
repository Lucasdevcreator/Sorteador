// Aplicador da atualizacao: roda sozinho, fora da pasta do programa,
// depois que o Lucas aprovou com um toque e o pacote ja foi conferido
// (assinatura e sha256) pelo Painel. Guarda copia da versao atual,
// troca, reabre e volta para a anterior se a nova nao subir.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const config = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const logArquivo = path.join(config.pastaDados, 'atualizacoes', 'ultima-atualizacao.log');
function log(texto) {
  try { fs.appendFileSync(logArquivo, new Date().toISOString() + ' ' + texto + '\n'); } catch (e) {}
}
function esperar(ms) { return new Promise((r) => setTimeout(r, ms)); }
function copiar(origem, destino) {
  fs.mkdirSync(destino, { recursive: true });
  for (const nome of fs.readdirSync(origem)) {
    if (nome === 'node_modules') continue;
    const de = path.join(origem, nome);
    const para = path.join(destino, nome);
    if (fs.statSync(de).isDirectory()) copiar(de, para);
    else fs.copyFileSync(de, para);
  }
}
function abrirPrograma() {
  const filho = spawn(config.executavel, [config.pastaPrograma], {
    detached: true, stdio: 'ignore', cwd: config.pastaPrograma
  });
  filho.unref();
}

(async () => {
  // Espera o Painel antigo fechar de verdade, mas so o necessario:
  // ele nao some da tela, troca de versao e reabre no mesmo lugar.
  if (config.pidAntigo) {
    for (let i = 0; i < 100; i++) {
      let vivo = true;
      try { process.kill(config.pidAntigo, 0); } catch (e) { vivo = false; }
      if (!vivo) break;
      await esperar(100);
    }
  } else {
    await esperar(1200);
  }
  await esperar(250);
  const backup = path.join(config.pastaDados, 'atualizacoes', 'backup-' + config.versaoAtual);
  const sinal = path.join(config.pastaDados, 'atualizacoes', 'subiu.txt');
  try {
    log('aplicando ' + config.versaoAtual + ' -> ' + config.versaoNova);
    fs.rmSync(backup, { recursive: true, force: true });
    copiar(path.join(config.pastaPrograma, 'src'), path.join(backup, 'src'));
    fs.copyFileSync(path.join(config.pastaPrograma, 'package.json'), path.join(backup, 'package.json'));
    log('copia da versao atual guardada em ' + backup);

    copiar(path.join(config.pastaNova, 'src'), path.join(config.pastaPrograma, 'src'));
    fs.copyFileSync(path.join(config.pastaNova, 'package.json'), path.join(config.pastaPrograma, 'package.json'));
    for (const extra of ['ABRIR.bat', 'INSTALAR.md', 'baixar-electron.js']) {
      const de = path.join(config.pastaNova, extra);
      if (fs.existsSync(de)) fs.copyFileSync(de, path.join(config.pastaPrograma, extra));
    }
    log('versao nova no lugar; reabrindo');
    const antes = fs.existsSync(sinal) ? fs.statSync(sinal).mtimeMs : 0;
    abrirPrograma();
    // Espera o sinal de vida da versao nova por ate 60 segundos.
    for (let i = 0; i < 60; i++) {
      await esperar(1000);
      if (fs.existsSync(sinal) && fs.statSync(sinal).mtimeMs > antes &&
          fs.readFileSync(sinal, 'utf8').startsWith(config.versaoNova)) {
        log('versao ' + config.versaoNova + ' subiu; atualizacao concluida');
        return;
      }
    }
    throw new Error('versao nova nao deu sinal de vida');
  } catch (erro) {
    log('falhou: ' + erro.message + '; voltando para ' + config.versaoAtual);
    try {
      copiar(path.join(backup, 'src'), path.join(config.pastaPrograma, 'src'));
      fs.copyFileSync(path.join(backup, 'package.json'), path.join(config.pastaPrograma, 'package.json'));
      log('versao anterior restaurada; reabrindo');
    } catch (e) { log('nao consegui restaurar: ' + e.message); }
    abrirPrograma();
  }
})();
