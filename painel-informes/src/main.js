const { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage, screen, session, dialog } = require('electron');
const path = require('path');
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
  const largura = 378;
  const altura = Math.min(800, area.height - 16);
  win = new BrowserWindow({
    width: largura,
    height: altura,
    x: area.x + area.width - largura - 18,
    y: area.y + area.height - altura - 12,
    frame: false,
    transparent: true,
    hasShadow: false,
    thickFrame: false,
    roundedCorners: true,
    // Janela transparente redimensionavel ganha moldura cinzenta do
    // Windows em volta. Tamanho fixo de telefone: so a borda do
    // celular aparece, sem retangulo externo. Arrastar continua.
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
  win.once('ready-to-show', () => win.show());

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
