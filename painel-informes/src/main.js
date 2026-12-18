const { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage, screen, session, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const atualizacao = require('./atualizacao');
const https = require('https');

// Sem aceleracao de hardware: no Windows ela desenha um retangulo
// cinzento em volta de janela transparente arredondada.
app.disableHardwareAcceleration();

let win = null;
let tray = null;
let quitting = false;
let escondidoPeloUsuario = false;

function createWindow() {
  // Nasce no cantinho inferior direito; arrasta pela moldura e pelo topo
  // para qualquer lugar da tela, sempre por cima.
  const area = screen.getPrimaryDisplay().workArea;
  // Tamanho proporcional de telefone: largura e altura crescem e
  // diminuem juntas, sempre na mesma proporcao do aparelho.
  const proporcao = 800 / 378;
  let largura = 378;
  try {
    const salvo = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'tamanho.json'), 'utf8'));
    if (salvo && Number(salvo.largura) >= 280 && Number(salvo.largura) <= 560) largura = Number(salvo.largura);
  } catch (e) { /* primeira vez: tamanho padrao */ }
  let altura = Math.round(largura * proporcao);
  if (altura > area.height - 16) { altura = area.height - 16; largura = Math.round(altura / proporcao); }
  // Reabre no mesmo lugar em que estava, tambem depois de atualizar:
  // a posicao fica guardada nos dados do aplicativo, fora da pasta do
  // programa, entao a troca de versao nao apaga onde ele estava.
  let posX = area.x + area.width - largura - 18;
  let posY = area.y + area.height - altura - 12;
  try {
    const pos = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'posicao.json'), 'utf8'));
    if (Number.isFinite(pos.x) && Number.isFinite(pos.y)) { posX = pos.x; posY = pos.y; }
  } catch (e) { /* primeira vez: cantinho inferior direito */ }
  posX = Math.max(area.x, Math.min(posX, area.x + area.width - largura));
  posY = Math.max(area.y, Math.min(posY, area.y + area.height - altura));
  win = new BrowserWindow({
    width: largura,
    height: altura,
    x: posX,
    y: posY,
    frame: false,
    transparent: true,
    hasShadow: false,
    thickFrame: false,
    roundedCorners: true,
    // Sem redimensionamento nativo do Windows (ele desenha moldura
    // cinzenta em janela transparente). Quem muda o tamanho e o
    // arrasto no cantinho do telefone e os botoes dos tres
    // pontinhos, sempre proporcional, sem retangulo externo.
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    // Sem icone na barra de tarefas: ele mora so na bandeja lateral,
    // ao lado do relogio, que e o lugar dele.
    skipTaskbar: true,
    show: false,
    // Sem sombra nem moldura grossa do Windows: era isso que desenhava
    // o quadrado cinzento em volta do telefone arredondado.
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
      sandbox: true
    }
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.loadFile(path.join(__dirname, 'index.html'));
  let jaMostrou = false;
  const mostrarNaTela = () => {
    if (jaMostrou || !win || win.isDestroyed()) return;
    jaMostrou = true;
    win.show();
    win.setAlwaysOnTop(true, 'screen-saver');
    win.focus();
  };
  win.once('ready-to-show', mostrarNaTela);
  // Se o sinal de pronto demorar, mostra mesmo assim: o celularzinho
  // fica na tela, inclusive logo depois de atualizar.
  setTimeout(mostrarNaTela, 1200);
  // So some se o Lucas clicar para sumir (minimizar, fechar ou
  // bandeja). Se o Windows minimizar por conta, ele volta na hora.
  win.on('minimize', () => {
    if (!escondidoPeloUsuario && win && !win.isDestroyed()) {
      win.restore();
      win.show();
      win.setAlwaysOnTop(true, 'screen-saver');
    }
  });

  // Guarda onde o celularzinho esta a cada movimento, para reabrir no
  // mesmo lugar, inclusive depois de atualizar. Ele nao some da tela.
  let guardarPosicaoTimer = null;
  const guardarPosicao = () => {
    if (!win || win.isDestroyed()) return;
    clearTimeout(guardarPosicaoTimer);
    guardarPosicaoTimer = setTimeout(() => {
      try {
        const b = win.getBounds();
        fs.mkdirSync(app.getPath('userData'), { recursive: true });
        fs.writeFileSync(path.join(app.getPath('userData'), 'posicao.json'), JSON.stringify({ x: b.x, y: b.y }));
      } catch (e) { /* sem guardar, reabre no cantinho */ }
    }, 300);
  };
  win.on('move', guardarPosicao);
  win.on('moved', guardarPosicao);
  win.on('resize', guardarPosicao);

  win.on('close', (event) => {
    if (!quitting) {
      event.preventDefault();
      escondidoPeloUsuario = true;
      win.hide();
    }
  });

  // Links externos abrem no navegador padrao, nunca dentro do painel.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Camera e microfone so quando um aplicativo dentro do painel pede.
  session.defaultSession.setPermissionRequestHandler((_wc, permissao, retorno) => {
    retorno(permissao === 'media');
  });
}

// Login dentro do celularzinho: Google, Instagram e WhatsApp as vezes
// abrem a entrada numa janelinha separada. Antes ela era negada e o
// login nao acontecia. Agora abre aqui dentro, na mesma sessao do
// aplicativo, entao o login fica guardado neste computador.
const DOMINIOS_LOGIN = /(^|\.)(google\.com|google\.com\.br|gstatic\.com|instagram\.com|whatsapp\.com|whatsapp\.net|facebook\.com)$/;
app.on('web-contents-created', (_evento, contents) => {
  if (contents.getType() !== 'webview') return;
  contents.session.setPermissionRequestHandler((_wc, permissao, retorno) => {
    retorno(['media', 'notifications', 'clipboard-read'].includes(permissao));
  });
  contents.setWindowOpenHandler(({ url }) => {
    let host = '';
    try { host = new URL(url).hostname; } catch (e) { /* endereco invalido */ }
    if (/^https:/.test(url) && DOMINIOS_LOGIN.test(host)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 400,
          height: 720,
          parent: win,
          alwaysOnTop: true,
          autoHideMenuBar: true,
          title: 'Entrar',
          webPreferences: { session: contents.session, sandbox: true }
        }
      };
    }
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
});

function createTray() {
  // Icone de verdade na bandeja lateral, ao lado do relogio.
  const icon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAACEUlEQVR4nO1bO25CMRAcotwkVdo0SNwDBSklXe6QKnego4yUiHsgpaGl4ixJ9aQXy8Y8e2bX0fNUfMe7s+PliecFOuaNhYr4+/P1h8253Ozo8dIJFYmHYApxxyICbJJnr0NRMhXQ89sHgx4A8PX+En291g33NV9OgZl4yJkSohTVDhhXX5F4CmMhalxQ1QOs9nwONXHQtkCq+ufTpZr78ekhuh5jOxQ7IKf6+XShJH8rV6kLKD+DYfVZiYcIeRk9h3odAOiSV/HTBfhvoAqgrr5ine4A7wC80QXwDsAbXQDvALzRBfAOwBtdAO8AclhvV1J+yV9ibIxFOOyPVO6mHRBWn5080LgAFmhWAIvqAw0LYIUmBbCqPtCoAJZoTgDL6gMOAowTVF/k3AJTAYaE19vVn8fh+wPU1Qca2QKeTjATIJekR/WBRhzgCRMBYtU/7I/JKltVHzAQIGd9y2RjcNkCYdLD82uuUEEqQMr6MXg5oTdBFfGU6ntCJoDHfi6BfAuMG1yLMOkBrSYP9CbIFSB2nE0B5jrdAWxCtQvY/BIHqERQ8MpujQ3Bqo7KsiC/N2jVGEtB2QLsM/yW6xY7YLnZLWqOqceCrzn7WzozQGuCU6qR+iyDYyqqBChRPRd4SWI1EyOSoamcla8lOfW7tUNTblNjU3uAamqMOjhpOUPEGp6kXgkqRlvV68x+dnj2+AUaA82jjeuz+gAAAABJRU5ErkJggg==');
  tray = new Tray(icon);
  tray.setToolTip('Painel de Informes');
  const menu = Menu.buildFromTemplate([
    { label: 'Mostrar painel', click: () => { escondidoPeloUsuario = false; win.show(); win.focus(); } },
    { label: 'Esconder painel', click: () => { escondidoPeloUsuario = true; win.hide(); } },
    { type: 'separator' },
    {
      label: 'Abrir com o Windows',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked })
    },
    { type: 'separator' },
    { label: 'Sair', click: () => { quitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => {
    if (win.isVisible()) { escondidoPeloUsuario = true; win.hide(); }
    else { escondidoPeloUsuario = false; win.show(); win.focus(); }
  });
}

// Uma copia so: abrir de novo traz o celularzinho que ja esta na
// tela para a frente, em vez de criar outro escondido.
const copiaUnica = app.requestSingleInstanceLock();
if (!copiaUnica) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win && !win.isDestroyed()) {
      escondidoPeloUsuario = false;
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  atualizacao.iniciar(app, win, ipcMain);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { /* fica na bandeja */ });

ipcMain.on('painel:minimizar', () => { escondidoPeloUsuario = true; if (win) win.hide(); });
ipcMain.on('painel:fechar', () => { quitting = true; app.quit(); });
ipcMain.on('painel:sempre-por-cima', (_e, valor) => {
  if (win) win.setAlwaysOnTop(Boolean(valor), 'screen-saver');
});
ipcMain.handle('painel:abrir-com-windows', (_e, valor) => {
  app.setLoginItemSettings({ openAtLogin: Boolean(valor) });
  return app.getLoginItemSettings().openAtLogin;
});

// Aumentar e diminuir o celularzinho de forma igualitaria: largura e
// altura sempre na proporcao do telefone, dentro da area da tela, e o
// tamanho fica lembrado para a proxima abertura.
function redimensionarProporcional(larguraDesejada) {
  if (!win || win.isDestroyed()) return null;
  const proporcao = 800 / 378;
  const area = screen.getDisplayMatching(win.getBounds()).workArea;
  const larguraMax = Math.min(560, area.width - 16, Math.floor((area.height - 16) / proporcao));
  const largura = Math.max(280, Math.min(larguraMax, Math.round(Number(larguraDesejada) || 378)));
  const altura = Math.round(largura * proporcao);
  const atual = win.getBounds();
  let x = atual.x;
  let y = atual.y;
  if (x + largura > area.x + area.width) x = area.x + area.width - largura;
  if (y + altura > area.y + area.height) y = area.y + area.height - altura;
  if (x < area.x) x = area.x;
  if (y < area.y) y = area.y;
  win.setBounds({ x, y, width: largura, height: altura });
  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    fs.writeFileSync(path.join(app.getPath('userData'), 'tamanho.json'), JSON.stringify({ largura }));
  } catch (e) { /* sem lembrar, o tamanho vale nesta abertura */ }
  return { largura, altura };
}
ipcMain.handle('painel:redimensionar', (_e, largura) => redimensionarProporcional(largura));
ipcMain.handle('painel:tamanho-atual', () => (win && !win.isDestroyed() ? win.getBounds().width : 378));

// Bolsa de valores: cotacoes reais puxadas da fonte publica do Yahoo
// Finance, sem chave e sem conta. Se a fonte falhar, devolve vazio e a
// tela mostra indisponivel, sem inventar numero nenhum. A bolsa pode
// ter atraso proprio da fonte; o horario da cotacao vai junto.
const BOLSA_ATIVOS = [
  { simbolo: '^BVSP', codigo: 'IBOV', nome: 'Ibovespa', moeda: 'pts' },
  { simbolo: 'USDBRL=X', codigo: 'DOLAR', nome: 'Dolar', moeda: 'BRL' },
  { simbolo: 'PETR4.SA', codigo: 'PETR4', nome: 'Petrobras', moeda: 'BRL' },
  { simbolo: 'VALE3.SA', codigo: 'VALE3', nome: 'Vale', moeda: 'BRL' },
  { simbolo: 'ITUB4.SA', codigo: 'ITUB4', nome: 'Itau', moeda: 'BRL' },
  { simbolo: 'BBDC4.SA', codigo: 'BBDC4', nome: 'Bradesco', moeda: 'BRL' },
  { simbolo: 'ABEV3.SA', codigo: 'ABEV3', nome: 'Ambev', moeda: 'BRL' },
  { simbolo: 'WEGE3.SA', codigo: 'WEGE3', nome: 'WEG', moeda: 'BRL' },
  { simbolo: 'MGLU3.SA', codigo: 'MGLU3', nome: 'Magazine Luiza', moeda: 'BRL' },
  { simbolo: '^GSPC', codigo: 'S&P 500', nome: 'S&P 500 (EUA)', moeda: 'pts' },
  { simbolo: '^IXIC', codigo: 'NASDAQ', nome: 'Nasdaq (EUA)', moeda: 'pts' },
  { simbolo: 'BTC-USD', codigo: 'BTC', nome: 'Bitcoin', moeda: 'USD' }
];
function buscarCotacao(ativo) {
  return new Promise((resolve) => {
    const url = 'https://query1.finance.yahoo.com/v8/finance/chart/' +
      encodeURIComponent(ativo.simbolo) + '?range=1d&interval=5m&includePrePost=false';
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 Painel-de-Informes' } }, (res) => {
      let dados = '';
      res.setEncoding('utf8');
      res.on('data', (p) => { dados += p; if (dados.length > 500000) req.destroy(); });
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) return resolve(null);
          const resultado = JSON.parse(dados).chart.result[0];
          const meta = resultado.meta || {};
          const preco = Number(meta.regularMarketPrice);
          const anterior = Number(meta.chartPreviousClose || meta.previousClose);
          if (!Number.isFinite(preco)) return resolve(null);
          const fechamentos = (((resultado.indicators || {}).quote || [])[0] || {}).close || [];
          const serie = fechamentos.filter((v) => Number.isFinite(v)).slice(-48);
          resolve({
            codigo: ativo.codigo,
            nome: ativo.nome,
            moeda: ativo.moeda,
            preco,
            variacao: Number.isFinite(anterior) && anterior !== 0
              ? ((preco - anterior) / anterior) * 100 : null,
            horario: meta.regularMarketTime ? meta.regularMarketTime * 1000 : null,
            serie
          });
        } catch (e) { resolve(null); }
      });
    });
    req.setTimeout(9000, () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  });
}
ipcMain.handle('painel:bolsa', async () => {
  const cotacoes = await Promise.all(BOLSA_ATIVOS.map(buscarCotacao));
  return { em: Date.now(), cotacoes: cotacoes.filter(Boolean) };
});
