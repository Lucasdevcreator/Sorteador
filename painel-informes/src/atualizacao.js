// Conexao direta com o Mestre: atualizacao sem baixar zip nem digitar comando.
//
// Como funciona, sem acesso escondido a maquina do Lucas:
// 1. O Painel consulta, SO DE SAIDA, o canal oficial no GitHub do Lucas
//    (arquivo atualizacao.json). Nenhuma porta e aberta no computador dele.
// 2. Se houver versao nova, o aviso aparece dentro do celularzinho.
// 3. Nada baixa e nada executa antes de ele aprovar com um toque.
// 4. Aprovado, baixa o pacote, confere a assinatura (Ed25519, chave publica
//    abaixo) e o sha256. Assinatura errada: nao aplica, ponto.
// 5. Guarda copia da versao atual, aplica, reabre sozinho e, se a versao
//    nova nao subir, volta para a anterior sozinho (aplicar-atualizacao.js).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execFile, spawn } = require('child_process');
const vm = require('vm');

const CANAL = 'https://raw.githubusercontent.com/Lucasdevcreator/Sorteador/main/atualizacao.json';
const CHAVE_PUBLICA = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAWZuv9FcU04OErk3HKHDdLLgs5h+eRNt9JQVn6tIlN5k=
-----END PUBLIC KEY-----`;

let appRef = null;
let winRef = null;
let disponivel = null; // manifesto da versao nova, depois de conferir a assinatura

function versaoAtual() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).version || '0.0.0';
  } catch (e) { return '0.0.0'; }
}

function maisNova(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  }
  return false;
}

// Texto exato que a assinatura cobre. Quem publica assina isto com a
// chave privada que fica com o Mestre; o Painel so confere.
function textoAssinado(m) {
  return ['painel-informes', m.versao, m.arquivo, m.sha256, m.notas || ''].join('\n');
}

function assinaturaConfere(m) {
  try {
    if (!m || !m.versao || !m.arquivo || !m.sha256 || !m.assinatura) return false;
    if (!/^https:\/\/(github\.com|raw\.githubusercontent\.com)\/Lucasdevcreator\/Sorteador\//.test(m.arquivo)) return false;
    return crypto.verify(null, Buffer.from(textoAssinado(m), 'utf8'),
      crypto.createPublicKey(CHAVE_PUBLICA), Buffer.from(m.assinatura, 'base64'));
  } catch (e) { return false; }
}

function baixar(url, destino, redirecionamentos) {
  return new Promise((resolve, reject) => {
    if (!/^https:/.test(url)) return reject(new Error('endereco nao seguro'));
    https.get(url, { headers: { 'User-Agent': 'Painel-de-Informes', 'Cache-Control': 'no-cache', Pragma: 'no-cache' } }, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        if ((redirecionamentos || 0) > 5) return reject(new Error('redirecionamentos demais'));
        return resolve(baixar(new URL(res.headers.location, url).href, destino, (redirecionamentos || 0) + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('canal respondeu ' + res.statusCode)); }
      if (destino) {
        const arquivo = fs.createWriteStream(destino);
        res.pipe(arquivo);
        arquivo.on('finish', () => arquivo.close(() => resolve(destino)));
        arquivo.on('error', reject);
      } else {
        let dados = '';
        res.setEncoding('utf8');
        res.on('data', (p) => { dados += p; if (dados.length > 200000) res.destroy(); });
        res.on('end', () => resolve(dados));
      }
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function verificar() {
  const texto = await baixar(CANAL + '?t=' + Date.now(), null); // sem cache: o GitHub guarda o manifesto por 5 minutos
  const manifesto = JSON.parse(texto);
  if (!assinaturaConfere(manifesto)) throw new Error('assinatura da atualizacao nao confere');
  if (!maisNova(manifesto.versao, versaoAtual())) {
    disponivel = null;
    return { temNova: false, versaoAtual: versaoAtual() };
  }
  disponivel = manifesto;
  return { temNova: true, versaoAtual: versaoAtual(), versao: manifesto.versao, notas: manifesto.notas || '' };
}

function avisarSeTiverNova() {
  verificar().then((r) => {
    if (r.temNova && winRef && !winRef.isDestroyed()) {
      winRef.webContents.send('painel:atualizacao-disponivel', r);
    }
  }).catch(() => { /* canal ainda nao ligado ou sem internet: silencio */ });
}

function rodar(comando, args) {
  return new Promise((resolve, reject) => {
    execFile(comando, args, { windowsHide: true }, (erro, stdout, stderr) => {
      if (erro) reject(new Error(String(stderr || erro.message).slice(0, 400)));
      else resolve(stdout);
    });
  });
}

async function descompactar(zip, destino) {
  fs.mkdirSync(destino, { recursive: true });
  // Confere a lista antes: nada de caminho saindo da pasta de destino.
  try {
    const lista = await rodar('tar.exe', ['-tf', zip]);
    for (const linha of lista.split(/\r?\n/)) {
      const nome = linha.trim();
      if (!nome) continue;
      if (path.isAbsolute(nome) || nome.split(/[\\/]/).includes('..')) {
        throw new Error('pacote com caminho invalido');
      }
    }
    await rodar('tar.exe', ['-xf', zip, '-C', destino]);
  } catch (e) {
    if (String(e.message).includes('caminho invalido')) throw e;
    await rodar('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
      "Expand-Archive -Force '" + zip.replace(/'/g, "''") + "' '" + destino.replace(/'/g, "''") + "'"]);
  }
}

// Acha a raiz do pacote: pode vir com uma pasta por fora ou direto.
function raizDoPacote(pasta) {
  if (fs.existsSync(path.join(pasta, 'src', 'main.js'))) return pasta;
  for (const nome of fs.readdirSync(pasta)) {
    const dentro = path.join(pasta, nome);
    if (fs.statSync(dentro).isDirectory() && fs.existsSync(path.join(dentro, 'src', 'main.js'))) return dentro;
  }
  return null;
}

function conferirSintaxe(raiz) {
  for (const arquivo of ['src/main.js', 'src/preload.js', 'src/renderer.js', 'src/atualizacao.js']) {
    const caminho = path.join(raiz, arquivo);
    if (fs.existsSync(caminho)) new vm.Script(fs.readFileSync(caminho, 'utf8'), { filename: arquivo });
  }
  const pacote = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
  if (!maisNova(pacote.version, versaoAtual())) throw new Error('pacote nao e mais novo que o atual');
}

// So roda depois do toque de aprovacao do Lucas na tela.
async function aplicar() {
  if (!disponivel) {
    const r = await verificar();
    if (!r.temNova) throw new Error('nenhuma atualizacao disponivel');
  }
  if (appRef.isPackaged) throw new Error('versao instalada por instalador nao se atualiza por aqui');
  const manifesto = disponivel;
  const base = path.join(appRef.getPath('userData'), 'atualizacoes');
  const staging = path.join(base, 'nova-' + manifesto.versao);
  fs.rmSync(staging, { recursive: true, force: true });
  fs.mkdirSync(staging, { recursive: true });
  const zip = path.join(staging, 'pacote.zip');
  await baixar(manifesto.arquivo, zip);
  const sha = crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
  // Pacote publicado como texto base64 no repositorio: decodifica apos conferir.
  const ehBase64 = String(manifesto.arquivo).endsWith('.b64');
  if (sha !== String(manifesto.sha256).toLowerCase()) {
    throw new Error('arquivo baixado nao confere com a assinatura; nao apliquei nada');
  }
  let zipFinal = zip;
  if (ehBase64) {
    zipFinal = path.join(staging, 'pacote-real.zip');
    fs.writeFileSync(zipFinal, Buffer.from(fs.readFileSync(zip, 'utf8').replace(/\s+/g, ''), 'base64'));
  }
  const extraido = path.join(staging, 'extraido');
  await descompactar(zipFinal, extraido);
  const raiz = raizDoPacote(extraido);
  if (!raiz) throw new Error('pacote sem o programa dentro; nao apliquei nada');
  conferirSintaxe(raiz);

  // O aplicador roda de uma copia fora da pasta do programa, espera este
  // processo fechar, guarda copia da versao atual, troca, reabre e volta
  // para a anterior se a nova nao der sinal de vida.
  const aplicador = path.join(base, 'aplicar-atualizacao.js');
  fs.copyFileSync(path.join(__dirname, 'aplicar-atualizacao.js'), aplicador);
  // Guarda posicao e tamanho agora, de forma sincrona, para reabrir
  // exatamente no mesmo lugar depois de atualizar.
  try {
    if (winRef && !winRef.isDestroyed()) {
      const b = winRef.getBounds();
      fs.mkdirSync(appRef.getPath('userData'), { recursive: true });
      fs.writeFileSync(path.join(appRef.getPath('userData'), 'posicao.json'),
        JSON.stringify({ x: b.x, y: b.y }));
      fs.writeFileSync(path.join(appRef.getPath('userData'), 'tamanho.json'),
        JSON.stringify({ largura: b.width }));
    }
  } catch (e) { /* posicao antiga ja guardada vale */ }
  const config = {
    pidAntigo: process.pid,
    pastaPrograma: path.join(__dirname, '..'),
    pastaNova: raiz,
    pastaDados: appRef.getPath('userData'),
    executavel: process.execPath,
    versaoNova: manifesto.versao,
    versaoAtual: versaoAtual()
  };
  const configArquivo = path.join(base, 'aplicar.json');
  fs.writeFileSync(configArquivo, JSON.stringify(config));
  const filho = spawn(process.execPath, [aplicador, configArquivo], {
    detached: true,
    stdio: 'ignore',
    env: Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: '1' })
  });
  filho.unref();
  setTimeout(() => { appRef.exit(0); }, 150);
  return { aplicando: true, versao: manifesto.versao };
}

function iniciar(app, win, ipcMain) {
  appRef = app;
  winRef = win;
  // Sinal de vida: se uma atualizacao acabou de ser aplicada, esta
  // abertura prova que a versao nova subiu.
  try {
    fs.writeFileSync(path.join(app.getPath('userData'), 'atualizacoes', 'subiu.txt'),
      versaoAtual() + ' ' + new Date().toISOString());
  } catch (e) { /* pasta ainda nao existe na primeira vez */ }

  ipcMain.handle('painel:verificar-atualizacao', async () => {
    try { return await verificar(); }
    catch (e) { return { temNova: false, versaoAtual: versaoAtual(), erro: String(e.message || e) }; }
  });
  ipcMain.handle('painel:aplicar-atualizacao', async () => {
    try { return await aplicar(); }
    catch (e) { return { aplicando: false, erro: String(e.message || e) }; }
  });

  setTimeout(avisarSeTiverNova, 8000);
  setInterval(avisarSeTiverNova, 6 * 60 * 60 * 1000);
}

module.exports = { iniciar, versaoAtual };
