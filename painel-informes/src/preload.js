const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('painel', {
  minimizar: () => ipcRenderer.send('painel:minimizar'),
  fechar: () => ipcRenderer.send('painel:fechar'),
  semprePorCima: (valor) => ipcRenderer.send('painel:sempre-por-cima', valor),
  abrirComWindows: (valor) => ipcRenderer.invoke('painel:abrir-com-windows', valor),
  redimensionar: (largura) => ipcRenderer.invoke('painel:redimensionar', largura),
  tamanhoAtual: () => ipcRenderer.invoke('painel:tamanho-atual'),
  escolherFotos: () => ipcRenderer.invoke('painel:escolher-fotos'),
  verificarAtualizacao: () => ipcRenderer.invoke('painel:verificar-atualizacao'),
  aplicarAtualizacao: () => ipcRenderer.invoke('painel:aplicar-atualizacao'),
  aoTerAtualizacao: (retorno) => ipcRenderer.on('painel:atualizacao-disponivel', (_e, dados) => retorno(dados))
});
