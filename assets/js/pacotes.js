(() => {
  const form = document.getElementById('calc');
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const en = document.documentElement.lang.startsWith('en');
  const t = en
    ? { hi: 'Hi, Valenço Dev! I would like a quote.', pk: 'Package', extra: 'Extra pages/screens', form: 'Form', rush: 'Rush', est: 'Estimate', idea: 'Idea', yes: 'yes', no: 'no' }
    : { hi: 'Olá, Valenço Dev! Quero um orçamento.', pk: 'Pacote', extra: 'Páginas/telas extras', form: 'Formulário', rush: 'Urgente', est: 'Estimativa', idea: 'Ideia', yes: 'sim', no: 'não' };

  function update() {
    const tipo = $('calc-tipo');
    const extras = Math.min(20, Math.max(0, Math.floor(Number($('calc-extras').value) || 0)));
    let total = Number(tipo.value) + extras * 80 + ($('calc-form').checked ? 100 : 0);
    if ($('calc-pressa').checked) total *= 1.3;
    const valor = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    $('calc-valor').textContent = `${t.est}: ${valor}`;
    const idea = $('calc-ideia').value.trim();
    const lines = [t.hi, `${t.pk}: ${tipo.selectedOptions[0].text}`, `${t.extra}: ${extras}`,
      `${t.form}: ${$('calc-form').checked ? t.yes : t.no}`, `${t.rush}: ${$('calc-pressa').checked ? t.yes : t.no}`,
      `${t.est}: ${valor}`];
    if (idea) lines.push(`${t.idea}: ${idea}`);
    $('calc-zap').href = `https://wa.me/5583991754664?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => event.preventDefault());
  document.querySelectorAll('[data-pacote]').forEach((button) => button.addEventListener('click', () => {
    $('calc-tipo').selectedIndex = Number(button.dataset.pacote);
    update();
    form.scrollIntoView({ block: 'center' });
  }));
  update();
})();
