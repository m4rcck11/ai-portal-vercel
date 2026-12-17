/* Conta o acesso à página inicial e mostra o total no rodapé (#visitas).
   Se o contador falhar, o texto simplesmente não aparece. */
fetch('/api/visitas', { method: 'POST' })
  .then(function (r) { return r.ok ? r.json() : null; })
  .then(function (d) {
    var el = document.getElementById('visitas');
    if (!el || !d || !d.total) return;
    el.textContent = d.total.toLocaleString('pt-BR') + ' visualizações desde junho de 2026';
    el.hidden = false;
  })
  .catch(function () {});
