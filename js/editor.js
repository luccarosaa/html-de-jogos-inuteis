const form = document.querySelector('#texto');
const campos = form.querySelectorAll('input,textarea');
const pagina = document.querySelector('#previa');
const textos = pagina.querySelectorAll('h2,strong,p');
const janela = document.querySelector('dialog');
function atualizar() {
  campos.forEach((campo, i) => {
    textos[i].textContent = campo.value.trim() || campo.placeholder;
  });
}
function fundo() {
  const escolha = document.querySelector('input[name=fundo]:checked');
  pagina.dataset.fundo = escolha.value;
  pagina.querySelector('img').src = escolha.nextElementSibling.src;
}
form.oninput = atualizar;
document.querySelector('fieldset').onchange = fundo;
form.onreset = () => {
  document.querySelector('input[value=vale]').checked = true;
  fundo();
  textos.forEach((texto, i) => texto.textContent = campos[i].placeholder);
};
form.onsubmit = evento => {
  evento.preventDefault();
  janela.append(pagina);
  janela.showModal();
  janela.scrollTop = 0;
};
document.querySelector('#editar').onclick = () => janela.close();
janela.onclose = () => document.querySelector('#lugar').append(pagina);
atualizar();
fundo();
