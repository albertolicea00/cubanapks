const $ = (selector, from = document) => from.querySelector(selector);
const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
const memory = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* sin almacenamiento */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* sin almacenamiento */ } },
};

// Buscador
const search = $('#buscador');
if (search) {
  const cards = $$('[data-card]');
  const chips = $$('[data-chip]');
  const fold = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  // Los filtros van en la dirección para poder compartirla: /?categoria=juegos&q=domino
  const start = new URLSearchParams(location.search);
  let category = chips.map((chip) => chip.dataset.chip).find((name) => fold(name) === fold(start.get('categoria') || '')) || '';
  search.value = start.get('q') || '';
  const share = () => {
    const url = new URL(location.href);
    for (const [key, value] of [['categoria', fold(category)], ['q', search.value.trim()]]) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    try { if (url.href !== location.href) history.replaceState(history.state, '', url); } catch { /* El navegador limita los cambios muy seguidos. */ }
  };
  const apply = () => {
    share();
    const words = fold(search.value).split(/\s+/).filter(Boolean);
    search.closest('.hero').classList.toggle('is-searching', words.length > 0 || category !== ''); // Sube los resultados.
    let count = 0;
    for (const card of cards) {
      card.hidden = !((!category || card.dataset.cat === category) && words.every((w) => card.dataset.text.includes(w)));
      if (!card.hidden) count += 1;
    }
    $('[data-count]').textContent = count === 1 ? '1 app' : `${count} apps`;
    $('[data-empty]').hidden = count > 0;
    $('[data-more]').hidden = count === 0; // Ese aviso ya lleva su enlace a Ideas.
    $('[data-query]').textContent = search.value.trim() ? ` para «${search.value.trim()}»` : '';
    for (const chip of chips) chip.setAttribute('aria-pressed', chip.dataset.chip === category);
  };
  search.addEventListener('input', apply);
  // Tocar la categoría elegida la quita.
  for (const chip of chips) chip.addEventListener('click', () => { category = category === chip.dataset.chip ? '' : chip.dataset.chip; apply(); });
  // Vuelve a la portada inicial: arriba del todo, sin filtros y lista para escribir.
  const reset = () => {
    search.value = '';
    category = '';
    if (location.hash === '#buscador') history.replaceState(history.state, '', location.pathname + location.search);
    apply();
    window.scrollTo(0, 0);
    search.focus({ preventScroll: true });
  };
  $('[data-clear]').addEventListener('click', reset);
  $('.top a[href="/#buscador"]').addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return; // Abrir en otra pestaña.
    event.preventDefault();
    reset();
  });
  if (location.hash === '#buscador') reset(); else apply();
}

// Formularios de correo
const TEXT = {
  email: 'Escribe un correo completo, por ejemplo ana@nauta.cu.',
  network: 'No pudimos conectar. Revisa tu conexión e inténtalo otra vez.',
  server: 'No pudimos apuntarte ahora mismo. Inténtalo más tarde.',
};
for (const form of $$('[data-signup]')) {
  const { app, name } = form.dataset;
  const key = `aviso:${app || 'boletin'}`;
  const button = $('button[type=submit]', form);
  const label = button.textContent;
  const message = $('.msg', form);
  const input = form.elements.email;

  const finish = (title, text, focus) => {
    $('.fields', form).hidden = true;
    const done = $('.done', form);
    $('.title', done).textContent = title;
    $('p', done).textContent = text;
    done.hidden = false;
    if (focus) done.focus();
  };
  const fail = (text, invalid) => {
    message.textContent = text;
    message.className = 'msg is-error';
    input.toggleAttribute('aria-invalid', false);
    if (invalid) { input.setAttribute('aria-invalid', 'true'); input.focus(); }
    button.textContent = invalid ? label : 'Reintentar';
  };

  if (memory.get(key)) finish('Ya estás en la lista', 'Te apuntaste desde este navegador.');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail(TEXT.email, true); return; }
    input.removeAttribute('aria-invalid');
    message.className = 'msg';
    message.textContent = 'Enviando…';
    button.disabled = true;
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, app, newsletter: Boolean(form.elements.newsletter?.checked), website: form.elements.website.value }),
        signal: AbortSignal.timeout?.(20000),
      });
      const { code } = await response.json().catch(() => ({}));
      if (response.ok) {
        memory.set(key, '1');
        finish('Ya estás en la lista', `Guardamos ${email} en ${app ? `la lista de espera de ${name}` : 'el boletín'}.`, true);
      } else if (code === 'email') fail(TEXT.email, true);
      else fail(TEXT.server);
    } catch { fail(TEXT.network); } finally { button.disabled = false; }
  });
}

// Ideas: la web no recibe nada, solo abre Telegram o el correo con el texto escrito.
const idea = $('[data-idea]');
if (idea) {
  const input = idea.elements.idea;
  const message = $('.msg', idea);
  idea.addEventListener('submit', (event) => event.preventDefault());
  input.addEventListener('input', () => { input.removeAttribute('aria-invalid'); message.textContent = ''; message.className = 'msg'; });
  for (const link of $$('[data-send]', idea)) {
    const base = link.getAttribute('href');
    link.addEventListener('click', (event) => {
      const text = input.value.trim();
      if (!text) {
        event.preventDefault();
        input.setAttribute('aria-invalid', 'true');
        message.textContent = 'Escribe tu idea antes de enviarla.';
        message.className = 'msg is-error';
        input.focus();
        return;
      }
      const body = encodeURIComponent(text);
      link.href = link.dataset.send === 'mail' ? `${base}?subject=${encodeURIComponent('Idea para CubanApks')}&body=${body}` : `${base}?text=${encodeURIComponent('Idea para CubanApks: ')}${body}`;
    });
  }
}

// Analítica: Clarity solo se carga si la persona acepta.
// Y solo en el dominio público: ni localhost ni las vistas previas cuentan como visitas.
const project = location.hostname === document.body.dataset.host && document.body.dataset.clarity;
function loadClarity() {
  window.clarity = window.clarity || function queue(...args) { (window.clarity.q = window.clarity.q || []).push(args); };
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${project}`;
  document.head.append(script);
}
if (project) {
  const banner = $('.consent');
  const choice = memory.get('analitica');
  const room = () => document.documentElement.style.setProperty('--aviso', `${banner.offsetHeight}px`);
  if (choice === 'granted') loadClarity();
  else if (choice !== 'denied') { banner.hidden = false; room(); addEventListener('resize', room); }
  for (const option of $$('[data-consent]')) {
    option.addEventListener('click', () => {
      memory.set('analitica', option.dataset.consent);
      banner.hidden = true;
      room();
      if (option.dataset.consent === 'granted') loadClarity();
    });
  }
}
$('[data-consent-reset]')?.addEventListener('click', (event) => {
  memory.remove('analitica');
  for (const name of ['_clck', '_clsk']) {
    for (const domain of ['', `;domain=${location.hostname}`, `;domain=.${location.hostname}`]) document.cookie = `${name}=;path=/;max-age=0${domain}`;
  }
  event.target.replaceWith('listo, te lo preguntaremos otra vez en la página principal');
});
