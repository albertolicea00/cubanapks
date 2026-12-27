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

// Capturas: sin JavaScript, el enlace abre la imagen.
const shots = $$('[data-shot]');
function openShot(index) {
  const view = document.createElement('dialog');
  view.className = 'shot-view';
  // Un mazo: en reposo solo se ve la de arriba; las vecinas esperan justo detrás.
  const stack = document.createElement('div');
  stack.className = 'shot-stack';
  const small = $('img', shots[index]);
  if (small.naturalWidth) stack.style.aspectRatio = `${small.naturalWidth} / ${small.naturalHeight}`;
  const cards = shots.map((link) => {
    const card = new Image();
    card.alt = $('img', link).alt;
    card.draggable = false;
    stack.append(card);
    return card;
  });
  const count = document.createElement('span');
  count.setAttribute('role', 'status');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flights = new Map();
  const layout = () => {
    cards.forEach((card, i) => {
      let place = (i - index + shots.length) % shots.length;
      if (place > shots.length / 2) place -= shots.length;
      const depth = Math.abs(place);
      if (depth < 2) card.src ||= shots[i].href; // Las demás se descargan al acercarse.
      card.ariaHidden = String(place !== 0);
      if (flights.has(card)) return;
      card.style.cssText = `transform: scale(${depth ? .94 : 1}); z-index: ${50 - depth * 10 + (place > 0)}; opacity: ${depth < 2 ? 1 : 0}`;
    });
    count.textContent = `${index + 1} de ${shots.length}`;
  };
  const go = (step) => {
    if (shots.length < 2) return;
    const top = cards[index];
    index = (index + step + shots.length) % shots.length;
    const land = (card) => { clearTimeout(flights.get(card)); flights.delete(card); };
    land(cards[index]);
    if (!still) {
      // La de arriba sale volando y luego vuelve al fondo del mazo.
      top.style.cssText = `transform: translate(${step * -520}px, 60px) rotate(${step * -28}deg); z-index: 60; opacity: 0`;
      flights.set(top, setTimeout(() => {
        land(top);
        top.style.transition = 'none';
        layout();
        top.style.transition = 'opacity .2s, transform 0s';
        top.style.opacity = 0;
        top.getBoundingClientRect();
        layout();
      }, 350));
    }
    layout();
  };
  const button = (icon, label, action) => {
    const element = document.createElement('button');
    element.className = 'btn';
    element.type = 'button';
    element.innerHTML = `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${icon}"/></svg>`;
    element.setAttribute('aria-label', label);
    element.addEventListener('click', action);
    return element;
  };
  const bar = document.createElement('div');
  bar.className = 'shot-bar';
  const close = button('close', 'Cerrar', () => view.close());
  close.removeAttribute('aria-label');
  close.append('Cerrar');
  close.classList.add('shot-close');
  close.autofocus = true;
  bar.append(close);
  if (shots.length > 1) bar.append(count, button('arrow_back', 'Captura anterior', () => go(-1)), button('arrow_forward', 'Captura siguiente', () => go(1)));
  view.append(stack, bar);
  // Con el dedo o el ratón: la carta gira al arrastrarla; si el gesto es corto, vuelve a su sitio.
  let from = null;
  stack.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || shots.length < 2) return;
    from = { x: event.clientX, y: event.clientY };
    stack.setPointerCapture(event.pointerId);
  });
  stack.addEventListener('pointermove', (event) => {
    if (!from || !event.isPrimary) return;
    const x = event.clientX - from.x;
    const y = event.clientY - from.y;
    cards[index].style.cssText = `transform: translate(${x}px, ${y * .35}px) rotate(${x * .07}deg); z-index: 60; transition: none`;
    // Debajo queda la que va a salir: la siguiente o la anterior.
    if (shots.length > 2) cards[(index + (x < 0 ? 1 : -1) + shots.length) % shots.length].style.zIndex = 45;
    if (shots.length > 2) cards[(index + (x < 0 ? -1 : 1) + shots.length) % shots.length].style.zIndex = 40;
  });
  const release = (event) => {
    if (!from || !event.isPrimary) return;
    const x = event.clientX - from.x;
    from = null;
    if (event.type === 'pointerup' && Math.abs(x) > 60) go(x < 0 ? 1 : -1);
    else layout();
  };
  stack.addEventListener('pointerup', release);
  stack.addEventListener('pointercancel', release);
  view.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') go(-1);
    if (event.key === 'ArrowRight') go(1);
  });
  view.addEventListener('close', () => view.remove());
  layout();
  document.body.append(view);
  view.showModal();
}
shots.forEach((link, index) => link.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  openShot(index);
}));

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

// Balcones: en cada visita se sortea quién vive en cada uno. En los dos del centro (.is-habla) siempre hay gente chismeando.
const floors = $$('.chismosas .piso');
if (floors.length) {
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const places = floors.map((floor) => ({ talks: floor.matches('.is-habla'), className: floor.getAttribute('class'), transform: floor.getAttribute('transform') }));
  const people = shuffle(floors.filter((floor) => $('.vecina', floor)));
  const talkers = people.splice(0, places.filter((place) => place.talks).length);
  const others = shuffle(floors.filter((floor) => !talkers.includes(floor)));
  for (const place of places) {
    const floor = (place.talks ? talkers : others).pop();
    floor.setAttribute('class', place.className);
    floor.setAttribute('transform', place.transform);
  }
}

// Tendedera: al cruzar la barra deja de atender al ratón, para que el menú se pueda tocar.
const clothesline = $('.line-box');
if (clothesline && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => clothesline.classList.toggle('is-over', entry.intersectionRatio < .99), {
    rootMargin: `-${$('.top').offsetHeight}px 0px 0px`, threshold: .99,
  }).observe(clothesline);
}
