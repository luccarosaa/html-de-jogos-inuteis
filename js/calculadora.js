const visor = document.getElementById('resultado');
const teclado = document.querySelector('.teclado');
let valorAtual = '0';
let valorAnterior = null;
let operador = null;
let substituirVisor = false;

function atualizarVisor() {
    visor.value = valorAtual.replace('.', ',');
}

function inserirNumero(numero) {
    if (valorAtual === 'Erro' || substituirVisor) {
        valorAtual = numero;
        substituirVisor = false;
    } else {
        valorAtual = valorAtual === '0' ? numero : valorAtual + numero;
    }
    atualizarVisor();
}

function inserirDecimal() {
    if (valorAtual === 'Erro' || substituirVisor) {
        valorAtual = '0.';
        substituirVisor = false;
    } else if (!valorAtual.includes('.')) {
        valorAtual += '.';
    }
    atualizarVisor();
}

function operar(a, b, simbolo) {
    if (simbolo === '+') return a + b;
    if (simbolo === '−') return a - b;
    if (simbolo === '×') return a * b;
    if (simbolo === '÷') return b === 0 ? NaN : a / b;
}

function calcular() {
    if (operador === null || substituirVisor) return;

    const resultado = operar(valorAnterior, Number(valorAtual), operador);
    valorAtual = Number.isFinite(resultado) ? String(Number(resultado.toPrecision(12))) : 'Erro';
    valorAnterior = null;
    operador = null;
    substituirVisor = true;
    atualizarVisor();
}

function escolherOperador(novoOperador) {
    if (valorAtual === 'Erro') return;
    if (operador !== null && !substituirVisor) calcular();
    valorAnterior = Number(valorAtual);
    operador = novoOperador;
    substituirVisor = true;
}

function limpar() {
    valorAtual = '0';
    valorAnterior = null;
    operador = null;
    substituirVisor = false;
    atualizarVisor();
}

function apagar() {
    if (valorAtual === 'Erro' || substituirVisor || valorAtual.length === 1) {
        valorAtual = '0';
    } else {
        valorAtual = valorAtual.slice(0, -1);
    }
    substituirVisor = false;
    atualizarVisor();
}

function calcularRaiz() {
    if (valorAtual === 'Erro') return;

    const resultado = Math.sqrt(Number(valorAtual));
    valorAtual = Number.isFinite(resultado) ? String(Number(resultado.toPrecision(12))) : 'Erro';
    substituirVisor = operador === null;
    atualizarVisor();
}

teclado.addEventListener('click', function(evento) {
    const botao = evento.target.closest('button');
    if (!botao) return;

    if (botao.dataset.numero) inserirNumero(botao.dataset.numero);
    if (botao.dataset.operador) escolherOperador(botao.dataset.operador);
    if (botao.dataset.acao === 'decimal') inserirDecimal();
    if (botao.dataset.acao === 'calcular') calcular();
    if (botao.dataset.acao === 'limpar') limpar();
    if (botao.dataset.acao === 'apagar') apagar();
    if (botao.dataset.acao === 'raiz') calcularRaiz();
});

document.addEventListener('keydown', function(evento) {
    if (evento.ctrlKey || evento.altKey || evento.metaKey || (evento.key === 'Enter' && evento.target.matches('a,button'))) return;
    const operadores = {'+': '+', '-': '−', '*': '×', '/': '÷'};

    if (/^\d$/.test(evento.key)) inserirNumero(evento.key);
    else if (evento.key === '.' || evento.key === ',') inserirDecimal();
    else if (operadores[evento.key]) escolherOperador(operadores[evento.key]);
    else if (evento.key === 'Enter' || evento.key === '=') calcular();
    else if (evento.key === 'Backspace') apagar();
    else if (evento.key.toLowerCase() === 'r') calcularRaiz();
    else if (evento.key === 'Escape' || evento.key === 'Delete') limpar();
    else return;

    evento.preventDefault();
});

console.assert(operar(8, 2, '÷') === 4 && operar(5, 3, '+') === 8, 'Falha nas operações da calculadora.');
