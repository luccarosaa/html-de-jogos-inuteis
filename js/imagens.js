// Não interfere com a seleção de texto, os campos ou a navegação por clique.
for (const imagem of document.images) {
  imagem.draggable = false;
}
for (const evento of ['contextmenu', 'dragstart']) {
  document.addEventListener(evento, e => {
    if (e.target.closest('img, .scene, .opcoes label')) e.preventDefault();
  });
}
