'use strict';

/* ---------- Ícones desenhados em SVG, no padrão da tela inicial do Lucas ---------- */
const ICONES = {
  bolsa: `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg-bolsa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b3317"/><stop offset="1" stop-color="#11150a"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#lg-bolsa)"/>
    <polyline points="14,72 34,52 47,62 66,34 86,22" fill="none" stroke="#c9a86a"
      stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M68 20h19v19" fill="none" stroke="#34c759" stroke-width="7"
      stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="34" cy="52" r="5" fill="#f3e7c8"/><circle cx="66" cy="34" r="5" fill="#f3e7c8"/></svg>`,
  telefone: `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg-tel" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5be584"/><stop offset="1" stop-color="#12b76a"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#lg-tel)"/>
    <path fill="#fff" d="M31 22c2 0 4 1.3 4.6 3.2l3 9.4c.5 1.6-.1 3.3-1.4 4.3l-4.6 3.6c4.6 8 11.9 15.3 19.9 19.9l3.6-4.6c1-1.3 2.7-1.9 4.3-1.4l9.4 3c1.9.6 3.2 2.6 3.2 4.6v6.5c0 2.4-2 4.4-4.4 4.3C44.6 74 26 55.4 24.8 31.4 24.7 29 26.7 27 29.1 27H31Z" transform="translate(2 2) scale(.94)"/></svg>`,
  instagram: `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg-ig" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/>
    <stop offset=".62" stop-color="#d62976"/><stop offset=".85" stop-color="#962fbf"/>
    <stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#lg-ig)"/>
    <rect x="24" y="24" width="52" height="52" rx="15" fill="none" stroke="#fff" stroke-width="6"/>
    <circle cx="50" cy="50" r="13" fill="none" stroke="#fff" stroke-width="6"/>
    <circle cx="67" cy="33" r="4.5" fill="#fff"/></svg>`,
  whatsapp: `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg-wa" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2be07a"/><stop offset="1" stop-color="#12a150"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#lg-wa)"/>
    <path fill="#fff" d="M50 16a32 32 0 0 0-27.4 48.6L18 82l17.9-4.4A32 32 0 1 0 50 16Zm0 58.2c-4.8 0-9.5-1.3-13.6-3.7l-1-.6-10.1 2.5 2.7-9.8-.6-1A26.2 26.2 0 1 1 50 74.2Z"/>
    <path fill="#fff" d="M39.5 34.5c-.8 0-2 .3-2.9 1.4-2.4 3-2.6 7.4.7 13.2 3.8 6.7 9.6 11.6 16.6 13.9 3.6 1.2 6.4.6 8.4-1.3.9-.9 1.4-2.6 1-3.6-.3-.8-5.6-3.2-6.7-3.4-.8-.1-1.5.2-2.2 1.1l-1.5 1.9c-.4.5-1 .6-1.6.3-4.2-2.2-7.6-5.6-9.8-9.8-.3-.6-.2-1.2.3-1.6l1.9-1.5c.9-.7 1.2-1.4 1.1-2.2-.2-1.1-2.6-6.4-3.4-6.7-.5-.2-1.2-1.7-1.9-1.7Z" transform="translate(1 -1)"/></svg>`,
  informes: `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg-inf" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a6b32"/><stop offset="1" stop-color="#20250f"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#lg-inf)"/>
    <path fill="#e7cf9e" d="M50 20a17 17 0 0 0-17 17v11c0 2-1 4-2.4 5.6L26 59c-1.5 1.8-.2 4.5 2.2 4.5h43.6c2.4 0 3.7-2.7 2.2-4.5l-4.6-5.4C68 52 67 50 67 48V37A17 17 0 0 0 50 20ZM42 71a8 8 0 0 0 16 0Z"/></svg>`
};

/* ---------- Aplicativos, na ordem da tela inicial do Lucas ---------- */
const APPS = [
  { id: 'bolsa', nome: 'Bolsa', sub: 'Bolsa de valores em tempo real', tipo: 'bolsa' },
  { id: 'telefone', nome: 'Telefone', sub: 'Sem contatos', tipo: 'telefone' },
  { id: 'instagram', nome: 'Instagram', sub: 'Rede social', tipo: 'web', mobile: true, url: 'https://www.instagram.com/',
    dica: 'Faça o login do Instagram aqui dentro, como num celular.' },
  { id: 'whatsapp', nome: 'WhatsApp', sub: 'Mensagens', tipo: 'web', url: 'https://web.whatsapp.com/', telaCheia: true },
  { id: 'informes', nome: 'Informes', sub: 'Central de Notificações', tipo: 'informes' }
];
const porId = Object.fromEntries(APPS.map(a => [a.id, a]));

/* ---------- Navegação entre telas ---------- */
const telas = document.querySelectorAll('.tela');
function mostrar(id) {
  telas.forEach(t => t.classList.toggle('ativa', t.id === 'tela-' + id));
  document.body.classList.toggle('interna-aberta', id !== 'inicio');
}
document.querySelectorAll('[data-voltar]').forEach(b => b.addEventListener('click', () => mostrar('inicio')));
document.getElementById('home-indicator').addEventListener('click', () => mostrar('inicio'));

/* ---------- Tamanho proporcional, 100% responsivo ----------
   O desenho do telefone e fixo (378x800) e escala por inteiro com a
   janela: aumentar ou diminuir cresce tudo junto, igual no aparelho,
   WhatsApp, bolsa e todas as telas, sem barra lateral. */
const frameEl = document.getElementById('frame');
let escalaAtual = 1;
function ajustarEscala() {
  const escala = Math.min(window.innerWidth / 378, window.innerHeight / 800);
  escalaAtual = escala;
  frameEl.style.transform = 'scale(' + escala + ')';
  // A escala da moldura NAO alcanca a pagina embutida (webview): ela
  // continuava no tamanho antigo quando o celularzinho crescia, e o
  // WhatsApp ficava com cara de web, sem acompanhar o ajuste. Por
  // isso cada pagina embutida e redimensionada na mao, na mesma
  // proporcao, mantendo a largura de celular (360) por dentro.
  try { webviews.forEach((wv) => aplicarTamanhoWebview(wv)); } catch (e) {}
}
function aplicarTamanhoWebview(wv) {
  const s = escalaAtual || 1;
  wv.style.width = (s * 100) + '%';
  wv.style.height = (s * 100) + '%';
  wv.style.transform = 'scale(' + (1 / s) + ')';
  try { if (wv.setZoomFactor) wv.setZoomFactor(s); } catch (e) {}
}
window.addEventListener('resize', ajustarEscala);
ajustarEscala();

/* Arrastar o cantinho inferior direito aumenta e diminui de forma
   igualitaria. Os botoes nos tres pontinhos fazem o mesmo em passos. */
(function () {
  const alca = document.getElementById('alca-tamanho');
  let arrastando = null;
  let pendente = null;
  function pedir(largura) {
    if (!window.painel || !window.painel.redimensionar) return;
    pendente = largura;
    requestAnimationFrame(() => {
      if (pendente != null) { window.painel.redimensionar(pendente); pendente = null; }
    });
  }
  if (alca) {
    alca.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      arrastando = { x: e.screenX, y: e.screenY, largura: window.innerWidth };
      try { alca.setPointerCapture(e.pointerId); } catch (err) {}
    });
    alca.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      const dx = e.screenX - arrastando.x;
      const dy = (e.screenY - arrastando.y) * (378 / 800);
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      pedir(arrastando.largura + delta);
    });
    const soltar = () => { arrastando = null; };
    alca.addEventListener('pointerup', soltar);
    alca.addEventListener('pointercancel', soltar);
  }
  const menor = document.getElementById('btn-tamanho-menor');
  const maior = document.getElementById('btn-tamanho-maior');
  if (menor) menor.addEventListener('click', () => pedir(window.innerWidth * 0.88));
  if (maior) maior.addEventListener('click', () => pedir(window.innerWidth * 1.14));
})();


/* ---------- Grade e dock: ícones que se movem, posição lembrada ---------- */
const selos = {}; // id -> elemento do selo
/* Uma fileira só na grade, descida para a primeira base de aplicativos
   logo acima do Buscar, e dock de três: Telefone na esquerda, Instagram
   no centro e WhatsApp na direita. */
const ORDEM_PADRAO = {
  grade: [],
  dock: ['telefone', 'instagram', 'whatsapp']
};
function carregarOrdem() {
  try {
    let salvo = JSON.parse(localStorage.getItem('ordem-icones-v8') || 'null');
    if (!salvo) {
      // Migra a posição lembrada da v6: grade de 8 e dock de 4 viram
      // grade de 4 e dock de 3, sem perder aplicativo nenhum.
      const antigo = JSON.parse(localStorage.getItem('ordem-icones-v7') || 'null');
      if (antigo) {
        const daGrade = (antigo.grade || []).filter(Boolean);
        const doDock = (antigo.dock || []).filter(Boolean);
        salvo = {
          grade: daGrade.slice(0, 4),
          dock: doDock.slice(0, 3).concat(daGrade.slice(4), doDock.slice(3)).slice(0, 3)
        };
        // quem sobrou da grade antiga entra em lugar livre da nova
        const sobras = daGrade.slice(4).concat(doDock.slice(3))
          .filter(id => !salvo.grade.includes(id) && !salvo.dock.includes(id));
        sobras.forEach(id => {
          if (salvo.grade.length < 4) salvo.grade.push(id);
          else if (salvo.dock.length < 3) salvo.dock.push(id);
        });
      }
    }
    if (!salvo) return JSON.parse(JSON.stringify(ORDEM_PADRAO));
    const validos = new Set(APPS.map(a => a.id).filter(id => id !== 'informes' && id !== 'bolsa'));
    const vistos = new Set();
    const limpar = (lista, tamanho) => {
      const saida = [];
      for (let i = 0; i < tamanho; i++) {
        const id = Array.isArray(lista) ? lista[i] : null;
        if (id && validos.has(id) && !vistos.has(id)) { saida.push(id); vistos.add(id); }
        else saida.push(null);
      }
      return saida;
    };
    const ordem = { grade: [], dock: limpar((salvo.dock || []).concat(salvo.grade || []), 3) };
    // aplicativo novo ou que faltou entra no primeiro lugar livre
    validos.forEach(id => {
      if (vistos.has(id)) return;
      const lugar = ordem.grade.indexOf(null) >= 0 ? ordem.grade : ordem.dock;
      const i = lugar.indexOf(null);
      if (i >= 0) lugar[i] = id;
    });
    return ordem;
  } catch (e) { return JSON.parse(JSON.stringify(ORDEM_PADRAO)); }
}
let ordem = carregarOrdem();
const contagens = {};
function salvarOrdem() { localStorage.setItem('ordem-icones-v8', JSON.stringify(ordem)); }

const grade = document.getElementById('grade');
const dock = document.getElementById('dock');
let suprimirCliqueAte = 0;

function criarApp(app) {
  const b = document.createElement('button');
  b.className = 'app';
  b.dataset.app = app.id;
  b.innerHTML = `<span class="icone-wrap"><span class="icone">${ICONES[app.id]}</span>` +
    `<span class="selo" hidden></span></span><span class="app-nome">${app.nome}</span>`;
  selos[app.id] = b.querySelector('.selo');
  b.addEventListener('click', () => {
    if (Date.now() < suprimirCliqueAte) return;
    if (document.body.classList.contains('editando')) return;
    abrirApp(app);
  });
  prepararArrasto(b, app);
  return b;
}

function desenharIcones() {
  [['grade', grade], ['dock', dock]].forEach(([nome, caixa]) => {
    caixa.innerHTML = '';
    ordem[nome].forEach((id, i) => {
      const lugar = document.createElement('div');
      lugar.className = 'lugar';
      lugar.dataset.area = nome;
      lugar.dataset.indice = i;
      if (id && porId[id]) lugar.appendChild(criarApp(porId[id]));
      caixa.appendChild(lugar);
    });
  });
  // selos voltam depois de redesenhar
  Object.entries(contagens).forEach(([id, n]) => atualizarSelo(id, n));
}
desenharIcones();

/* Segurar o ícone: ele treme igual no iPhone e arrasta para onde quiser.
   Soltar troca de lugar com o ícone de destino, ou ocupa o lugar livre,
   na grade ou no dock. A posição fica lembrada neste computador. */
function prepararArrasto(botao, app) {
  botao.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const inicioX = e.clientX, inicioY = e.clientY;
    let arrastando = false, clone = null, destino = null;
    const relogio = setTimeout(comecar, 320);

    function comecar() {
      arrastando = true;
      document.body.classList.add('editando');
      const r = botao.getBoundingClientRect();
      clone = botao.cloneNode(true);
      clone.className = 'app arrastando-clone';
      clone.style.width = (r.width / escalaAtual) + 'px';
      clone.style.transformOrigin = 'top left';
      clone.style.left = r.left + 'px';
      clone.style.top = r.top + 'px';
      document.body.appendChild(clone);
      botao.classList.add('origem-arrasto');
      mover(e);
    }
    function mover(ev) {
      if (!arrastando) {
        if (Math.hypot(ev.clientX - inicioX, ev.clientY - inicioY) > 9) limpar();
        return;
      }
      clone.style.transform =
        `translate(${ev.clientX - inicioX}px, ${ev.clientY - inicioY}px) scale(${escalaAtual * 1.12})`;
      clone.style.display = 'none';
      const sob = document.elementFromPoint(ev.clientX, ev.clientY);
      clone.style.display = '';
      const lugar = sob && sob.closest ? sob.closest('.lugar') : null;
      if (destino && destino !== lugar) destino.classList.remove('destino');
      destino = lugar;
      if (destino) destino.classList.add('destino');
    }
    function soltar() {
      clearTimeout(relogio);
      document.removeEventListener('pointermove', mover);
      document.removeEventListener('pointerup', soltar);
      document.removeEventListener('pointercancel', soltar);
      if (!arrastando) return;
      suprimirCliqueAte = Date.now() + 350;
      if (clone) clone.remove();
      botao.classList.remove('origem-arrasto');
      if (destino) {
        destino.classList.remove('destino');
        const areaDestino = destino.dataset.area;
        const indiceDestino = Number(destino.dataset.indice);
        let areaOrigem = null, indiceOrigem = -1;
        ['grade', 'dock'].forEach(area => {
          const i = ordem[area].indexOf(app.id);
          if (i >= 0) { areaOrigem = area; indiceOrigem = i; }
        });
        if (areaOrigem && (areaOrigem !== areaDestino || indiceOrigem !== indiceDestino)) {
          const ocupante = ordem[areaDestino][indiceDestino];
          ordem[areaDestino][indiceDestino] = app.id;
          ordem[areaOrigem][indiceOrigem] = ocupante || null;
          salvarOrdem();
          desenharIcones();
        }
      }
    }
    function limpar() {
      clearTimeout(relogio);
      document.removeEventListener('pointermove', mover);
      document.removeEventListener('pointerup', soltar);
      document.removeEventListener('pointercancel', soltar);
    }
    document.addEventListener('pointermove', mover);
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', soltar);
  });
}
/* Tocar fora dos ícones sai do modo de mover */
document.getElementById('tela-inicio').addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.app')) document.body.classList.remove('editando');
});

function atualizarSelo(id, numero) {
  const el = selos[id];
  if (!el) return;
  if (numero > 0) { el.textContent = numero > 99 ? '99+' : numero; el.hidden = false; }
  else el.hidden = true;
}

/* ---------- Aplicativos web embutidos, sessão só neste computador ---------- */
const webContainer = document.getElementById('web-container');
const webviews = new Map();
let webAtual = null;

/* Toda aba abre como aplicativo mobile, no tamanho do telefone:
   Instagram recebe a identidade de um iPhone e
   entregam a versão mobile; o WhatsApp Web continua o oficial, mas
   em tela única responsiva, parecendo o WhatsApp mesmo. Barra de
   rolagem lateral e de baixo some em todas. */
/* Identidade de navegador comum, sem a marca de aplicativo embutido:
   era ela que fazia o Google recusar o login ("navegador nao seguro")
   e o WhatsApp Web nao abrir espelhado aqui dentro. O Instagram se apresenta como Chrome de celular e entregam a versao
   mobile; o WhatsApp Web exige Chrome de computador. */
const UA_CELULAR = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_COMPUTADOR = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CSS_SEM_BARRAS =
  'html,body{overflow-x:hidden!important;max-width:100vw!important}' +
  '::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}' +
  '*{scrollbar-width:none!important;-ms-overflow-style:none!important}';
/* WhatsApp como no celular: tela unica, sem cara de web. A pagina
   oficial continua a mesma (conexao por QR code quando desconectado),
   mas a apresentacao e a do aparelho: lista ocupando a tela toda,
   conversa deslizando por cima ocupando a tela toda com botao de
   voltar, sem trilho lateral de icones, sem painel de boas-vindas,
   sem faixas de baixar aplicativo e sem texto de aparelhos
   conectados. Login limpo: so o QR code centralizado. */
const CSS_WHATSAPP =
  'html,body,#app{width:100%!important;min-width:0!important;height:100%!important;overflow:hidden!important}' +
  '#app>div{width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important}' +
  '.painel-oculto{display:none!important}' +
  '#wa-panes{display:flex!important;flex-direction:row!important;width:100%!important;height:100%!important;' +
  'overflow:hidden!important;transition:transform .25s ease!important}' +
  '#side{flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;height:100%!important}' +
  '#main{flex:0 0 100%!important;width:100%!important;max-width:100%!important;min-width:0!important;height:100%!important}' +
  '#main{display:none!important}' +
  'body.wa-conversa #side{display:none!important}' +
  'body.wa-conversa #main{display:flex!important;flex-direction:column!important;animation:painel-entra .22s ease!important}' +
  '@keyframes painel-entra{from{transform:translateX(42px);opacity:.35}to{transform:none;opacity:1}}' +
  'body.wa-conversa #main header{padding-left:52px!important}' +
  '[data-testid="banner"]{display:none!important}' +
  '#main header{position:sticky!important;top:0!important;z-index:5!important}' +
  '#main footer{position:sticky!important;bottom:0!important;z-index:5!important}' +
  '#painel-voltar{position:fixed;left:8px;top:12px;z-index:9999;width:38px;height:38px;border:0;' +
  'border-radius:50%;background:#00a884;color:#fff;font-size:26px;line-height:1;cursor:pointer;' +
  'display:none;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.3)}' +
  'body.wa-conversa #painel-voltar{display:flex!important}' +
  'body.wa-qr{background:#fff!important}' +
  'body.wa-qr #app{display:flex!important;align-items:center!important;justify-content:center!important;background:#fff!important}' +
  '.painel-qr-caixa{margin:auto!important;text-align:center!important;background:#fff!important;height:100%!important;' +
  'display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;' +
  'box-shadow:none!important;border:0!important;max-width:100vw!important}' +
  'body.wa-qr canvas{width:min(72vw,300px)!important;height:auto!important;max-width:72vw!important}' +
  '#painel-qr-titulo{position:fixed;left:0;right:0;top:9%;z-index:9999;text-align:center;' +
  'font:700 30px -apple-system,"Segoe UI",system-ui,sans-serif;color:#00a884;display:none}' +
  'body.wa-qr #painel-qr-titulo{display:block!important}';
const JS_WHATSAPP = `(function(){
  if(window.__painelWaMobile) { if(window.__painelWaAjustar) window.__painelWaAjustar(); return; }
  window.__painelWaMobile=true;
  var manualLista=false, ajustando=false;
  function garantirEstilo(){
    if(document.getElementById('painel-wa-estilo')) return;
    var st=document.createElement('style'); st.id='painel-wa-estilo';
    st.textContent=${JSON.stringify(CSS_WHATSAPP)};
    (document.head||document.documentElement).appendChild(st);
  }
  function garantirBotoes(){
    if(!document.body) return;
    if(!document.getElementById('painel-voltar')){
      var b=document.createElement('button'); b.id='painel-voltar'; b.type='button';
      b.textContent='\\u2039'; b.title='Voltar para as conversas';
      b.addEventListener('click',function(){
        manualLista=true;
        document.body.classList.remove('wa-conversa');
        try{
          var ev=new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,bubbles:true});
          (document.activeElement||document.body).dispatchEvent(ev);
          document.dispatchEvent(ev);
        }catch(e){}
        setTimeout(ajustar,350);
      });
      document.body.appendChild(b);
    }
    if(!document.getElementById('painel-qr-titulo')){
      var t=document.createElement('div'); t.id='painel-qr-titulo'; t.textContent='WhatsApp';
      document.body.appendChild(t);
    }
  }
  function ocultarIrmaos(no,manter){
    if(!no||!no.parentElement) return;
    Array.prototype.forEach.call(no.parentElement.children,function(filho){
      if(filho!==no&&(!manter||manter.indexOf(filho)<0)&&
         filho.id!=='painel-voltar'&&filho.id!=='painel-qr-titulo'&&
         !filho.classList.contains('painel-oculto')){
        filho.classList.add('painel-oculto');
      }
    });
  }
  function ajustar(){
    if(ajustando||!document.body) return; ajustando=true;
    try{
      garantirEstilo(); garantirBotoes();
      var side=document.querySelector('#side');
      var main=document.querySelector('#main');
      var qr=document.querySelector('canvas');
      if(side&&side.parentElement){
        document.body.classList.remove('wa-qr');
        side.parentElement.id='wa-panes';
        /* some o trilho lateral de icones da versao web */
        ocultarIrmaos(side,[main]);
        var conversa=!!(main&&main.querySelector('footer'));
        if(conversa&&!manualLista) document.body.classList.add('wa-conversa');
        if(!conversa){ manualLista=false; document.body.classList.remove('wa-conversa'); }
      }else if(qr){
        document.body.classList.add('wa-qr');
        document.body.classList.remove('wa-conversa');
        /* Login limpo mobile: so a cadeia do QR code fica na tela,
           centralizada, sem instrucoes nem aviso embaixo. O botao
           oficial de recarregar o codigo fica, dentro da caixa. */
        var no=qr.parentElement;
        while(no&&no.id!=='app'&&no!==document.body){
          no.classList.add('painel-qr-caixa');
          ocultarIrmaos(no,null);
          no=no.parentElement;
        }
      }
    }catch(e){}
    ajustando=false;
  }
  window.__painelWaAjustar=ajustar;
  document.addEventListener('click',function(e){
    var side=document.querySelector('#side');
    if(side&&e.target&&side.contains(e.target)){
      manualLista=false;
      setTimeout(ajustar,300); setTimeout(ajustar,800);
    }
  },true);
  var pendente=false;
  new MutationObserver(function(){
    if(pendente) return; pendente=true;
    requestAnimationFrame(function(){ pendente=false; ajustar(); });
  }).observe(document.documentElement,{childList:true,subtree:true});
  setInterval(ajustar,1500);
  ajustar();
})();`;

function obterWebview(app) {
  if (webviews.has(app.id)) return webviews.get(app.id);
  const wv = document.createElement('webview');
  wv.setAttribute('partition', 'persist:' + app.id);
  wv.setAttribute('useragent', app.mobile ? UA_CELULAR : UA_COMPUTADOR);
  wv.setAttribute('allowpopups', '');
  wv.style.display = 'none';
  aplicarTamanhoWebview(wv);
  const prepararPagina = () => {
    aplicarTamanhoWebview(wv);
    try { wv.insertCSS(CSS_SEM_BARRAS); } catch (e) {}
    if (app.id === 'whatsapp') {
      try { wv.insertCSS(CSS_WHATSAPP); } catch (e) {}
      try { wv.executeJavaScript(JS_WHATSAPP); } catch (e) {}
    }
  };
  wv.addEventListener('dom-ready', prepararPagina);
  wv.addEventListener('did-finish-load', prepararPagina);
  wv.setAttribute('src', app.url);
  webContainer.appendChild(wv);
  webviews.set(app.id, wv);
  vigiarTitulo(app, wv);
  return wv;
}

function abrirApp(app) {
  if (app.tipo === 'informes') { mostrar('informes'); zerarInformes(); return; }
  if (app.tipo === 'bolsa') { mostrar('bolsa'); carregarBolsa(); return; }
  if (app.tipo === 'telefone') { mostrar('telefone'); return; }
  document.getElementById('web-titulo').textContent = app.nome;
  const dica = document.getElementById('web-dica');
  dica.textContent = app.dica || '';
  dica.hidden = !app.dica;
  /* WhatsApp em tela cheia de celular: sem barra do Painel por cima
     e sem aviso embaixo. Volta pelo indicador de inicio embaixo. */
  document.getElementById('tela-web').classList.toggle('web-tela-cheia', !!app.telaCheia);
  webviews.forEach(wv => { wv.style.display = 'none'; });
  webAtual = obterWebview(app);
  webAtual.style.display = 'flex';
  aplicarTamanhoWebview(webAtual);
  mostrar('web');
}
document.getElementById('web-recarregar').addEventListener('click', () => {
  if (webAtual && webAtual.reload) webAtual.reload();
});

/* Selo real: o WhatsApp põe o número de não lidas no título da página */
function vigiarTitulo(app, wv) {
  if (app.id !== 'whatsapp') return;
  wv.addEventListener('page-title-updated', (e) => {
    const m = /\((\d+)\)/.exec(e.title || '');
    const numero = m ? parseInt(m[1], 10) : 0;
    const anterior = contagens[app.id];
    contagens[app.id] = numero;
    atualizarSelo(app.id, numero);
    if (anterior !== undefined && numero > anterior) {
      const novas = numero - anterior;
      adicionarAviso('WhatsApp',
        novas === 1 ? 'Chegou uma mensagem nova.' : `Chegaram ${novas} mensagens novas.`,
        false);
    }
  });
}
/* O WhatsApp nasce na primeira abertura, ja no tamanho do
   telefone. Antes nasciam escondidos com tamanho zero e o WhatsApp
   nao montava a tela nem o QR code. Depois de abertos uma vez,
   ficam vivos escondidos e o selo e o aviso continuam chegando. */

/* ---------- Informes, som e alertas importantes ---------- */
let som = localStorage.getItem('som') !== '0';
let naoLidos = 0;
const importantes = /candidatura|emprego|proposta|entrevista|united states|estados unidos|job offer|vaga/i;
const lista = document.getElementById('lista');

const ICONE_SOM_LIGADO = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4Zm13.5 2.5a3.5 3.5 0 0 0-2-3.2v6.4a3.5 3.5 0 0 0 2-3.2Zm-2-7.6v2.1a6 6 0 0 1 0 11v2.1a8 8 0 0 0 0-15.2Z"/></svg>`;
const ICONE_SOM_DESLIGADO = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4Zm13.2.8-2.2 2.2-2.2-2.2a1 1 0 0 0-1.4 1.4l2.2 2.2-2.2 2.2a1 1 0 1 0 1.4 1.4l2.2-2.2 2.2 2.2a1 1 0 0 0 1.4-1.4l-2.2-2.2 2.2-2.2a1 1 0 0 0-1.4-1.4Z"/></svg>`;
const btnSom = document.getElementById('btn-som');
const chkSom = document.getElementById('chk-som');
function pintarSom() {
  btnSom.innerHTML = (som ? ICONE_SOM_LIGADO : ICONE_SOM_DESLIGADO) +
    '<span>Som das notificações</span><span class="menu-estado">' + (som ? 'Ligado' : 'Desligado') + '</span>';
  chkSom.checked = som;
}
function definirSom(valor) {
  som = valor;
  localStorage.setItem('som', som ? '1' : '0');
  pintarSom();
  if (som) tocar();
}
btnSom.addEventListener('click', () => definirSom(!som));
chkSom.addEventListener('change', () => definirSom(chkSom.checked));
pintarSom();

function tocar(importante) {
  try {
    const ctx = new AudioContext();
    const notas = importante ? [880, 1174, 880] : [880];
    notas.forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.22;
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.5);
    });
  } catch (e) { /* sem som neste aparelho */ }
}

function adicionarAviso(titulo, texto, importante) {
  const ehImportante = importante || importantes.test(titulo + ' ' + texto);
  const vazio = document.getElementById('vazio');
  if (vazio) vazio.remove();
  const div = document.createElement('div');
  div.className = 'aviso' + (ehImportante ? ' importante' : '');
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  div.innerHTML = `<span class="aviso-titulo"></span> <span class="aviso-texto"></span>` +
    `<small>${ehImportante ? '★ Importante · ' : ''}${hora}</small>`;
  div.querySelector('.aviso-titulo').textContent = titulo;
  div.querySelector('.aviso-texto').textContent = texto;
  lista.prepend(div);
  if (!document.getElementById('tela-informes').classList.contains('ativa')) {
    naoLidos++;
    const badge = document.getElementById('informes-badge');
    badge.textContent = naoLidos > 99 ? '99+' : naoLidos;
    badge.hidden = false;
  }
  if (som) tocar(ehImportante);
}
function zerarInformes() {
  naoLidos = 0;
  document.getElementById('informes-badge').hidden = true;
}
document.getElementById('btn-informes').addEventListener('click', () => { mostrar('informes'); zerarInformes(); });

/* ---------- Controles da janela ---------- */
let porCima = true;
const btnTopo = document.getElementById('btn-topo');
const chkTopo = document.getElementById('chk-topo');
function definirPorCima(valor) {
  porCima = valor;
  if (window.painel) window.painel.semprePorCima(porCima);
  btnTopo.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 3h6v2l-1 5 3 3v2H7v-2l3-3-1-5V3Zm3 13.5V21a1 1 0 0 0 2 0v-4.5h-2Z" transform="rotate(24 12 12)"/></svg>' +
    '<span>Sempre por cima</span><span class="menu-estado">' + (porCima ? 'Fixado' : 'Solto') + '</span>';
  chkTopo.checked = porCima;
}
btnTopo.addEventListener('click', () => definirPorCima(!porCima));
chkTopo.addEventListener('change', () => definirPorCima(chkTopo.checked));
definirPorCima(true);
document.getElementById('btn-min').addEventListener('click', () => window.painel && window.painel.minimizar());
document.getElementById('btn-fechar').addEventListener('click', () => window.painel && window.painel.fechar());
document.getElementById('chk-windows').addEventListener('change', (e) => {
  if (window.painel) window.painel.abrirComWindows(e.target.checked);
});

/* ---------- Telefone: sem contatos e sem funcionalidade, como pedido ---------- */

/* ---------- Buscar ---------- */
const busca = document.getElementById('busca');
const buscaInput = document.getElementById('busca-input');
const buscaLista = document.getElementById('busca-lista');
function pintarBusca(filtro) {
  const termo = (filtro || '').toLowerCase();
  buscaLista.innerHTML = '';
  APPS.filter(a => a.nome.toLowerCase().includes(termo) || a.sub.toLowerCase().includes(termo))
    .forEach(app => {
      const b = document.createElement('button');
      b.className = 'busca-item';
      b.innerHTML = `<span class="icone">${ICONES[app.id]}</span><span>${app.nome}<small>${app.sub}</small></span>`;
      b.addEventListener('click', () => { busca.hidden = true; abrirApp(app); });
      buscaLista.appendChild(b);
    });
}
document.getElementById('btn-buscar').addEventListener('click', () => {
  busca.hidden = false;
  buscaInput.value = '';
  pintarBusca('');
  buscaInput.focus();
});
document.getElementById('busca-fechar').addEventListener('click', () => { busca.hidden = true; });
buscaInput.addEventListener('input', () => pintarBusca(buscaInput.value));
busca.addEventListener('click', (e) => { if (e.target === busca) busca.hidden = true; });

/* ---------- Relógio e bateria reais ---------- */
function relogio() {
  document.getElementById('status-time').textContent =
    new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
relogio();
setInterval(relogio, 10000);
if (navigator.getBattery) {
  navigator.getBattery().then(bat => {
    const pintar = () => {
      const nivel = document.getElementById('battery-level');
      nivel.style.width = Math.round(bat.level * 100) + '%';
      nivel.style.background = bat.level <= 0.2 && !bat.charging ? '#ff3b30' : '#34c759';
    };
    pintar();
    bat.addEventListener('levelchange', pintar);
    bat.addEventListener('chargingchange', pintar);
  }).catch(() => {});
}

/* ---------- Tempo real de Betim, sem inventar número ---------- */
const CONDICOES = {
  0: ['Limpo', 'sol'], 1: ['Quase limpo', 'sol'], 2: ['Parcialmente nublado', 'nuvem-sol'],
  3: ['Nublado', 'nuvem'], 45: ['Neblina', 'nuvem'], 48: ['Neblina', 'nuvem'],
  51: ['Chuvisco', 'chuva'], 53: ['Chuvisco', 'chuva'], 55: ['Chuvisco forte', 'chuva'],
  61: ['Chuva fraca', 'chuva'], 63: ['Chuva', 'chuva'], 65: ['Chuva forte', 'chuva'],
  66: ['Chuva gelada', 'chuva'], 67: ['Chuva gelada', 'chuva'],
  71: ['Neve fraca', 'nuvem'], 73: ['Neve', 'nuvem'], 75: ['Neve forte', 'nuvem'], 77: ['Neve', 'nuvem'],
  80: ['Pancadas de chuva', 'chuva'], 81: ['Pancadas de chuva', 'chuva'], 82: ['Pancadas fortes', 'chuva'],
  85: ['Pancadas de neve', 'nuvem'], 86: ['Pancadas de neve', 'nuvem'],
  95: ['Tempestade', 'tempestade'], 96: ['Tempestade com granizo', 'tempestade'],
  99: ['Tempestade com granizo', 'tempestade']
};
const ICONES_TEMPO = {
  sol: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><g stroke="#fff" stroke-width="2" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => {
    const a = i * 45 * Math.PI / 180;
    return `<line x1="${12 + 6.5 * Math.cos(a)}" y1="${12 + 6.5 * Math.sin(a)}" x2="${12 + 9 * Math.cos(a)}" y2="${12 + 9 * Math.sin(a)}"/>`;
  }).join('')}</g></svg>`,
  nuvem: `<svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18.3 10 4 4 0 0 1 17.5 18Z"/></svg>`,
  'nuvem-sol': `<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.2"/><path d="M9 20a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 19.2 13 3.6 3.6 0 0 1 18.5 20Z"/></svg>`,
  chuva: `<svg viewBox="0 0 24 24"><path d="M7 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18.3 7 4 4 0 0 1 17.5 15Z"/><g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><line x1="8" y1="17.5" x2="7" y2="20.5"/><line x1="12.5" y1="17.5" x2="11.5" y2="20.5"/><line x1="17" y1="17.5" x2="16" y2="20.5"/></g></svg>`,
  tempestade: `<svg viewBox="0 0 24 24"><path d="M7 14a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18.3 6 4 4 0 0 1 17.5 14Z"/><path d="M12.6 13 9.5 19h2.4l-1.3 4 4.6-6.4h-2.6l1.6-3.6Z"/></svg>`
};
async function carregarTempo() {
  const temp = document.getElementById('weather-temp');
  const cond = document.getElementById('weather-cond');
  const icone = document.getElementById('weather-icon');
  const horas = document.getElementById('weather-hours');
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=-19.9678&longitude=-44.1983' +
      '&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code' +
      '&timezone=America%2FSao_Paulo&forecast_days=2';
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('tempo');
    const dados = await resp.json();
    const atual = dados.current;
    const [texto, tipo] = CONDICOES[atual.weather_code] || ['Tempo agora', 'nuvem'];
    temp.textContent = Math.round(atual.temperature_2m) + '°';
    cond.textContent = texto;
    icone.innerHTML = ICONES_TEMPO[tipo];
    const agora = new Date(atual.time);
    let inicio = dados.hourly.time.findIndex(t => new Date(t) >= agora);
    if (inicio < 0) inicio = 0;
    horas.innerHTML = '';
    for (let i = inicio; i < Math.min(inicio + 6, dados.hourly.time.length); i++) {
      const h = new Date(dados.hourly.time[i]);
      const [, tipoHora] = CONDICOES[dados.hourly.weather_code[i]] || ['', 'nuvem'];
      const div = document.createElement('div');
      div.className = 'weather-hour';
      div.innerHTML = `<div class="h">${String(h.getHours()).padStart(2, '0')}</div>` +
        `${ICONES_TEMPO[tipoHora]}<div class="t">${Math.round(dados.hourly.temperature_2m[i])}°</div>`;
      horas.appendChild(div);
    }
  } catch (e) {
    temp.textContent = '—';
    cond.textContent = 'Tempo indisponível agora';
    icone.innerHTML = ICONES_TEMPO.nuvem;
    horas.innerHTML = '';
  }
}
carregarTempo();
setInterval(carregarTempo, 30 * 60 * 1000);

/* ---------- Três pontinhos: fechar, minimizar, som, sempre por cima e notificações ---------- */
const btnMenu = document.getElementById('btn-menu');
const menuOpcoes = document.getElementById('menu-opcoes');
function fecharMenu() {
  menuOpcoes.hidden = true;
  btnMenu.setAttribute('aria-expanded', 'false');
}
btnMenu.addEventListener('click', (e) => {
  e.stopPropagation();
  const abrir = menuOpcoes.hidden;
  menuOpcoes.hidden = !abrir;
  btnMenu.setAttribute('aria-expanded', String(abrir));
});
menuOpcoes.addEventListener('click', () => fecharMenu());
document.addEventListener('pointerdown', (e) => {
  if (!menuOpcoes.hidden && !e.target.closest('.menu-area')) fecharMenu();
});

/* ---------- Bolsa de valores em tempo real ----------
   Cotacoes reais puxadas da fonte publica, atualizando sozinhas.
   Se a fonte falhar, mostra indisponivel ou a ultima cotacao com o
   horario dela. Numero inventado, nunca. */
let ultimasCotacoes = [];
let ultimoHorarioBolsa = null;
function formatarPreco(c) {
  if (c.moeda === 'pts') {
    return c.preco.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + ' pts';
  }
  return c.preco.toLocaleString('pt-BR', {
    style: 'currency', currency: c.moeda,
    minimumFractionDigits: 2, maximumFractionDigits: 2
  });
}
function formatarVariacao(c) {
  if (c.variacao == null || !Number.isFinite(c.variacao)) return { texto: '—', classe: '' };
  const sinal = c.variacao > 0 ? '+' : '';
  return {
    texto: sinal + c.variacao.toFixed(2).replace('.', ',') + '%',
    classe: c.variacao > 0 ? 'sobe' : (c.variacao < 0 ? 'desce' : '')
  };
}
function linhaDoDia(c) {
  const serie = (c.serie || []).filter(v => Number.isFinite(v));
  if (serie.length < 2) return '';
  const min = Math.min(...serie), max = Math.max(...serie);
  const faixa = (max - min) || 1;
  const pontos = serie.map((v, i) =>
    (i / (serie.length - 1) * 64).toFixed(1) + ',' + (22 - (v - min) / faixa * 20).toFixed(1)
  ).join(' ');
  const cor = c.variacao != null && c.variacao < 0 ? '#ff3b30' : '#34c759';
  return `<svg class="bolsa-linha" viewBox="0 0 64 24" aria-hidden="true">` +
    `<polyline points="${pontos}" fill="none" stroke="${cor}" stroke-width="2" ` +
    `stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function pintarBolsa() {
  const linhas = document.getElementById('bolsa-widget-linhas');
  const hora = document.getElementById('bolsa-widget-hora');
  const lista = document.getElementById('bolsa-lista');
  const grande = document.getElementById('bolsa-grande');
  const grandeSub = document.getElementById('bolsa-grande-sub');
  const rodape = document.getElementById('bolsa-rodape');
  if (!ultimasCotacoes.length) {
    linhas.innerHTML = '<span class="bolsa-widget-vazio">Cotações indisponíveis agora</span>';
    hora.textContent = '';
    grande.textContent = '—';
    grandeSub.textContent = 'Cotações indisponíveis agora. Tentando de novo…';
    lista.innerHTML = '';
    rodape.textContent = 'Sem número inventado: quando a fonte responder, aparece aqui.';
    return;
  }
  const horaTexto = ultimoHorarioBolsa
    ? new Date(ultimoHorarioBolsa).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : '';
  hora.textContent = horaTexto;
  const destaque = ultimasCotacoes.filter(c => ['IBOV', 'DOLAR', 'PETR4'].includes(c.codigo));
  linhas.innerHTML = destaque.map(c => {
    const v = formatarVariacao(c);
    return `<span class="bolsa-widget-linha"><span class="bolsa-codigo">${c.codigo}</span>` +
      `<span class="bolsa-preco">${formatarPreco(c)}</span>` +
      `<span class="bolsa-var ${v.classe}">${v.texto}</span></span>`;
  }).join('');
  const ibov = ultimasCotacoes.find(c => c.codigo === 'IBOV') || ultimasCotacoes[0];
  const vIbov = formatarVariacao(ibov);
  grande.textContent = formatarPreco(ibov);
  grandeSub.innerHTML = `Ibovespa <span class="bolsa-var ${vIbov.classe}">${vIbov.texto}</span> hoje`;
  lista.innerHTML = ultimasCotacoes.map(c => {
    const v = formatarVariacao(c);
    return `<div class="bolsa-item"><div class="bolsa-item-nome">` +
      `<strong>${c.codigo}</strong><small>${c.nome}</small></div>` +
      `${linhaDoDia(c)}<div class="bolsa-item-valores">` +
      `<span class="bolsa-preco">${formatarPreco(c)}</span>` +
      `<span class="bolsa-var ${v.classe}">${v.texto}</span></div></div>`;
  }).join('');
  rodape.textContent = 'Atualizado às ' + horaTexto +
    ' · fonte pública, a bolsa pode ter atraso próprio dela.';
}
async function carregarBolsa() {
  if (!window.painel || !window.painel.bolsa) { pintarBolsa(); return; }
  try {
    const r = await window.painel.bolsa();
    if (r && Array.isArray(r.cotacoes) && r.cotacoes.length) {
      ultimasCotacoes = r.cotacoes;
      ultimoHorarioBolsa = r.em || Date.now();
    }
  } catch (e) { /* mantem a ultima cotacao, com o horario dela */ }
  pintarBolsa();
}
document.getElementById('bolsa-widget').addEventListener('click', () => {
  mostrar('bolsa');
  carregarBolsa();
});
document.getElementById('bolsa-recarregar').addEventListener('click', carregarBolsa);
carregarBolsa();
setInterval(carregarBolsa, 40000);

/* ---------- Conexao direta com o Mestre: atualizacao com um toque ---------- */
const avisoAtualizacao = document.getElementById('atualizacao-aviso');
const tituloAtualizacao = document.getElementById('atualizacao-titulo');
const notasAtualizacao = document.getElementById('atualizacao-notas');
const btnAplicarAtualizacao = document.getElementById('atualizacao-aplicar');
function mostrarAtualizacao(dados) {
  tituloAtualizacao.textContent = 'Atualização do Mestre, versão ' + dados.versao;
  notasAtualizacao.textContent = (dados.notas || 'Versão nova preparada para você.') +
    '\nNada muda sem o seu toque. Ao atualizar, o Painel reabre sozinho.';
  btnAplicarAtualizacao.hidden = false;
  btnAplicarAtualizacao.disabled = false;
  btnAplicarAtualizacao.textContent = 'Atualizar agora';
  avisoAtualizacao.hidden = false;
}
if (window.painel && window.painel.aoTerAtualizacao) {
  window.painel.aoTerAtualizacao(mostrarAtualizacao);
}
document.getElementById('atualizacao-depois').addEventListener('click', () => {
  avisoAtualizacao.hidden = true;
});
btnAplicarAtualizacao.addEventListener('click', async () => {
  btnAplicarAtualizacao.disabled = true;
  btnAplicarAtualizacao.textContent = 'Atualizando…';
  notasAtualizacao.textContent = 'Baixando e conferindo a assinatura. Não feche o Painel.';
  try {
    const r = await window.painel.aplicarAtualizacao();
    if (!r.aplicando) throw new Error(r.erro || 'não consegui atualizar');
    notasAtualizacao.textContent = 'Pronto. O Painel vai reabrir sozinho na versão nova.';
  } catch (e) {
    notasAtualizacao.textContent = 'Não atualizei nada: ' + e.message;
    btnAplicarAtualizacao.disabled = false;
    btnAplicarAtualizacao.textContent = 'Tentar de novo';
  }
});
document.getElementById('btn-atualizar').addEventListener('click', async () => {
  tituloAtualizacao.textContent = 'Procurando atualização…';
  notasAtualizacao.textContent = 'Consultando o canal do Mestre.';
  btnAplicarAtualizacao.disabled = true;
  btnAplicarAtualizacao.hidden = true;
  avisoAtualizacao.hidden = false;
  try {
    const r = await window.painel.verificarAtualizacao();
    if (r.temNova) mostrarAtualizacao(r);
    else {
      tituloAtualizacao.textContent = 'Você já está na versão mais nova';
      notasAtualizacao.textContent = 'Versão atual: ' + r.versaoAtual +
        (r.erro ? '\nCanal ainda não respondeu: ' + r.erro : '');
    }
  } catch (e) {
    tituloAtualizacao.textContent = 'Não consegui consultar agora';
    notasAtualizacao.textContent = String(e.message || e);
  }
});
