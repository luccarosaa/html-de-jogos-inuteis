const $ = seletor => document.querySelector(seletor);
const jogo = document.body.dataset.jogo;
const caixa = $('dialog');
const entrada = $('dialog input');
const retorno = $('#retorno');
let proximo;
function perguntar(titulo, texto, acao, continuar, tipo = '') {
  $('#mensagem').textContent = titulo;
  $('#detalhe').textContent = texto;
  $('#seguir').textContent = acao;
  $('#sair').hidden = !continuar;
  entrada.hidden = !tipo;
  entrada.inputMode = tipo || 'text';
  entrada.value = '';
  $('[role=alert]').textContent = '';
  proximo = continuar;
  if (!caixa.open) caixa.showModal();
  (tipo ? entrada : $('#seguir')).focus();
}
function fechar() {
  proximo = null;
  entrada.value = '';
  caixa.close();
}
$('#sair').onclick = fechar;
caixa.oncancel = fechar;
$('dialog form').onsubmit = e => {
  e.preventDefault();
  const valor = entrada.value.trim();
  if (!entrada.hidden && !valor) {
    $('[role=alert]').textContent = 'Escreva uma resposta para continuar.';
    entrada.focus();
    return;
  }
  if (proximo) proximo(valor); else fechar();
};
function final(texto, titulo = 'Resultado') {
  retorno.textContent = texto;
  perguntar(titulo, texto, 'Entendi');
}
if (jogo === 'segredo') {
  $('#abrir').onclick = () => {
    retorno.textContent = '';
    $('#presente').hidden = true;
    perguntar('Não há nada aqui!', 'Feche a página.', 'Vou ficar', () =>
      perguntar('É sério.', 'Fecha a página ou você vai se meter em problema.', 'Continuar mesmo assim', () =>
        perguntar('Ainda tá insistindo?', 'Meu Deus, ninguém te quer aqui!', 'Eu quero ver', () => {
          fechar();
          $('#presente').hidden = false;
          $('#presente').scrollIntoView();
        })));
  };
  const pacote = $('#caixa-premio');
  let suspense;
  function cancelarSuspense() {
    clearTimeout(suspense);
    pacote.hidden = true;
    caixa.classList.remove('premio');
  }
  caixa.addEventListener('cancel', cancelarSuspense);
  caixa.addEventListener('close', () => { if (!caixa.open) cancelarSuspense(); });
  $('#aceitar').onclick = () => {
    retorno.textContent = '';
    perguntar('Tem certeza?', 'Depois não tem mais volta.', 'Abrir', () => {
      pacote.hidden = false;
      perguntar('Rufem os tambores…', 'Depois de rolar tudo isso, você ganhou…', 'Pular suspense', revelar);
      $('#sair').hidden = true;
      suspense = setTimeout(revelar, 3200);
    });
  };
  function revelar() {
    if (!caixa.open) return;
    clearTimeout(suspense);
    pacote.hidden = true;
    caixa.classList.add('premio');
    perguntar('Nada!', 'Absolutamente nada. Nem um brigadeiro.\n\nEu avisei lá em cima que não tinha nada aqui.', 'Eu devia ter voltado');
    caixa.addEventListener('close', () => { retorno.textContent = 'Prêmio recebido: absolutamente nada.'; }, {once:true});
  }
}
if (jogo === 'respondendo') {
  $('#abrir').onclick = () => {
    retorno.textContent = '';
    const r = [];
    function passo() {
      const perguntas = ['Qual é seu nome?', 'E o sobrenome?', `Em que dia você faz aniversário, ${r[0]}?`, 'Qual é o nome do mês?', 'Em que ano você nasceu?', 'Doce ou salgado?', `Qual é o seu ${r[5]} favorito? Só pra te deixar com vontade, kkkk.`];
      const i = r.length;
      perguntar(perguntas[i], '', 'Continuar', valor => {
        if ((i === 2 && !/^(0?[1-9]|[12]\d|3[01])$/.test(valor)) || (i === 4 && !/^\d{4}$/.test(valor)) || (i === 5 && !/^(doce|salgado)$/i.test(valor))) {
          $('[role=alert]').textContent = i === 2 ? 'Use um dia de 1 a 31.' : i === 4 ? 'Use quatro dígitos.' : 'Responda “doce” ou “salgado”.';
          entrada.select(); return;
        }
        r.push(valor);
        if (i === 1) perguntar(`Olá, ${r[0]} ${r[1]}!`, 'É um prazer te conhecer!', 'Continuar', passo);
        else if (i === 4) perguntar('Anotei aqui!', `${r[2]} de ${r[3]} de ${r[4]}. Vou te dar parabéns! Quer dizer… vou esquecer assim que você sair.`, 'Continuar', passo);
        else if (i === 6) final(`Quem sabe um dia eu te dou ${valor} pra comer. Obrigado por jogar, ${r[0]}. Espero que tenha sido entediante!`);
        else passo();
      }, i === 2 || i === 4 ? 'numeric' : 'text');
    }
    passo();
  };
}
if (jogo === 'jogo-do-erro') {
  const tabuleiro = $('#erros');
  function iniciar() {
    let tentativas = 0;
    const certo = Math.floor(Math.random() * 72);
    tabuleiro.replaceChildren();
    $('#status').textContent = 'Tentativas: 0';
    for (let i = 0; i < 72; i++) {
      const botao = document.createElement('button');
      botao.textContent = 'Erro';
      botao.setAttribute('aria-label', `Erro ${i+1}`);
      botao.onclick = () => {
        tentativas++;
        if (i === certo) {
          $('#status').textContent = `Acertou em ${tentativas} tentativa(s)!`;
          for (const item of tabuleiro.children) item.disabled = true;
          $('#repetir').hidden = false;
          perguntar('Botão certo!', $('#status').textContent, 'Entendi');
          caixa.addEventListener('close', () => $('#repetir').focus(), {once:true});
        } else {
          botao.disabled = true;
          $('#status').textContent = `Botão errado! Continue procurando. Tentativas: ${tentativas}`;
          const alvo = tabuleiro.querySelector('button:not(:disabled)');
          if (alvo) alvo.focus({preventScroll:true});
        }
      };
      tabuleiro.append(botao);
    }
  }
  iniciar();
  $('#repetir').onclick = e => {e.target.hidden = true; iniciar();tabuleiro.firstChild.focus();};
}
if (jogo === 'calculadora-de-soma') {
  $('#soma').oninput = () => retorno.textContent = '';
  $('#soma').onsubmit = e => {
    e.preventDefault();
    const valores = [...e.target.querySelectorAll('input')].map(i => i.value.trim().replace(',', '.'));
    if (!valores.every(v => /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v))) {
      retorno.textContent = 'Preencha os dois números. Vale ponto ou vírgula.'; return;
    }
    const [a,b] = valores.map(Number);
    const casas = Math.max(...valores.map(v => (v.split('.')[1] || '').length));
    const f = n => n.toLocaleString('pt-BR',{maximumFractionDigits:casas, useGrouping:false});
    if (![a,b,a+b].every(n=>Math.abs(n)*10**casas < Number.MAX_SAFE_INTEGER)) {
      retorno.textContent = 'Tente números menores.'; return;
    }
    final(`${f(a)} + ${b<0?'('+f(b)+')':f(b)} = ${f(a+b)}\n`+(a===b?'Os dois números são iguais.':`Maior: ${f(Math.max(a,b))} · Menor: ${f(Math.min(a,b))}`));
  };
}
if (jogo === 'modificador-de-texto') {
  const previa = $('#previa');
  $('#texto').onsubmit = e => {
    e.preventDefault();
    const dados = [...e.target.querySelectorAll('input,textarea')].map(i=>i.value.trim());
    if (!dados.every(Boolean)) {retorno.textContent = 'Preencha os três campos.'; return;}
    [...previa.children].forEach((item,i)=>item.textContent = dados[i]);
    previa.hidden = false;
    previa.scrollIntoView({block:'nearest'});
  };
  $('#texto').oninput = $('#texto').onreset = () => {previa.hidden = true; retorno.textContent = '';};
}
if (jogo === 'botao-fujao') {
  const area = $('#campo'), alvo = $('#foge');
  const sortear = () => 3 + Math.floor(Math.random() * 10);
  let fugas = 0, limite = sortear();
  function fugir() {
    if (fugas >= limite || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    alvo.style.left = alvo.getBoundingClientRect().left - area.getBoundingClientRect().left < (area.clientWidth-alvo.offsetWidth)/2 ? '94%' : '6%';
    alvo.style.top = (15+Math.random()*70)+'%';
    alvo.style.transform = `translate(-${alvo.style.left},-50%)`;
    $('#status').textContent = ++fugas === limite ? 'Cansei. Pode clicar.' : `Fugas: ${fugas}`;
  }
  alvo.onpointerenter = e => {if (e.pointerType === 'mouse') fugir();};
  alvo.onclick = e => {
    if (e.detail && e.pointerType !== 'mouse' && fugas < limite && !matchMedia('(prefers-reduced-motion: reduce)').matches) return fugir();
    final(`Você conseguiu clicar num botão. Que dia histórico! Fugas: ${fugas}.`);
    fugas = 0; limite = sortear(); alvo.removeAttribute('style'); $('#status').textContent = 'Fugas: 0';
  };
}
if (jogo === 'carregando') {
  const barra = $('progress'), botao = $('#iniciar'), falha = $('#falha');
  let timer = null, restante = 400, prazo;
  function mostrar(valor) {
    barra.value = valor;
    $('#porcentagem').textContent = valor + '%';
    $('#status').textContent = valor === 99 ? 'Só falta 1%…' : valor > 75 ? 'Quase lá!' : valor ? 'Carregando sua paciência…' : 'Aguardando sua paciência.';
  }
  function agendar(ms) {
    prazo = performance.now() + ms;
    timer = setTimeout(avancar, ms);
  }
  function avancar() {
    if (!falha.hidden) {
      falha.hidden = true;
      mostrar(0);
    } else if (barra.value === 99) {
      const erro = Math.random() < 0.5;
      $('#falha h2').textContent = erro ? 'Deu errado…' : 'Ih, esqueci!';
      $('#falha p').textContent = erro ? 'O último 1% travou. Vou ter que recarregar tudo de novo.' : 'Esqueci o que eu estava carregando. Vou voltar pro começo.';
      falha.hidden = false;
      $('#status').textContent = 'Recomeçando em instantes…';
    } else {
      mostrar(Math.min(99, barra.value + 4));
    }
    agendar(barra.value === 99 ? 5000 : 400);
  }
  botao.onclick = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
      restante = Math.max(0, prazo - performance.now());
      botao.textContent = 'Continuar';
    } else {
      botao.textContent = 'Pausar';
      agendar(restante);
    }
  };
  $('#reset').onclick = () => {
    clearTimeout(timer);
    timer = null;
    restante = 400;
    falha.hidden = true;
    mostrar(0);
    botao.textContent = 'Carregar';
  };
}
