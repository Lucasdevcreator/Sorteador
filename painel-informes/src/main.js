const { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage, screen, session, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const atualizacao = require('./atualizacao');

// Sem aceleracao de hardware: no Windows ela desenha um retangulo
// cinzento em volta de janela transparente arredondada.
app.disableHardwareAcceleration();

let win = null;
let tray = null;
let quitting = false;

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
    skipTaskbar: false,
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
  win.once('ready-to-show', () => { win.show(); win.focus(); });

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
      win.hide();
    }
  });

  // Links externos abrem no navegador padrao, nunca dentro do painel.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Camera do proprio computador, so quando o Lucas toca no botao Camera.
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
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('Painel de Informes');
  const menu = Menu.buildFromTemplate([
    { label: 'Mostrar painel', click: () => { win.show(); win.focus(); } },
    { label: 'Esconder painel', click: () => win.hide() },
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
  tray.on('click', () => (win.isVisible() ? win.hide() : (win.show(), win.focus())));
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  atualizacao.iniciar(app, win, ipcMain);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { /* fica na bandeja */ });

ipcMain.on('painel:minimizar', () => win && win.hide());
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

// Fotos: o Lucas permite o acesso na janela do proprio Windows e escolhe
// as fotos deste computador. Nada sai da maquina dele.
ipcMain.handle('painel:escolher-fotos', async () => {
  const resultado = await dialog.showOpenDialog(win, {
    title: 'Permitir acesso as fotos do computador',
    buttonLabel: 'Permitir e escolher',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Fotos', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] }]
  });
  return resultado.canceled ? [] : resultado.filePaths;
});
