const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile menu */
const menuButton = $('.menu-button');
const nav = $('#site-nav');
const setMenu = open => {
  menuButton.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
};
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
});
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

/* Dark mode: follows the device until the visitor chooses */
const themeButton = $('.theme-button');
const page = document.documentElement;
const setTheme = theme => { page.dataset.theme = theme; themeButton.setAttribute('aria-pressed', theme === 'dark'); };
const savedTheme = () => { try { return localStorage.getItem('attari-theme'); } catch { return null; } };
setTheme(page.dataset.theme);
themeButton.addEventListener('click', () => {
  const theme = page.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem('attari-theme', theme); } catch { /* storage blocked: the choice lasts for this page */ }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light'); });

/* Hero joint: the stem follows the pointer, or the scroll position on touch screens */
const joint = $('.joint');
if (joint && !calm) {
  const turn = deg => { joint.classList.add('live'); joint.style.setProperty('--turn', deg.toFixed(1) + 'deg'); };
  if (matchMedia('(hover: hover)').matches) {
    $('.hero').addEventListener('pointermove', e => turn(24 - (e.clientX / innerWidth) * 48));
    $('.hero').addEventListener('pointerleave', () => turn(0));
  } else {
    addEventListener('scroll', () => { if (scrollY < innerHeight) turn(-scrollY / innerHeight * 40); }, { passive: true });
  }
}

/* Reveal sections that start below the fold */
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); seen.observe(el); }
  });
}

/* Home page tabs */
$$('[data-tabs]').forEach(box => {
  const list = $('.tablist', box), buttons = $$('button', list), panels = $$('.panel', box);
  const line = list.appendChild(Object.assign(document.createElement('span'), { className: 'tab-line' }));
  let current = 0;
  const moveLine = () => {
    const b = buttons[current];
    line.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`;
  };
  const select = (i, byUser) => {
    current = i;
    buttons.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; p.classList.toggle('enter', byUser && k === i); });
    moveLine();
    if (byUser) buttons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  list.setAttribute('role', 'tablist');
  buttons.forEach((b, i) => {
    b.setAttribute('role', 'tab');
    b.addEventListener('click', () => select(i, true));
  });
  panels.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', buttons[i].id); });
  list.addEventListener('keydown', e => {
    const n = buttons.length;
    const to = { ArrowRight: (current + 1) % n, ArrowLeft: (current + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to, true);
    buttons[to].focus();
  });
  select(0, false);
  addEventListener('resize', moveLine);
  document.fonts?.ready.then(moveLine);
});

/* Enquiry list, kept in this browser only */
const KEY = 'attari-enquiry';
let basket = [];
const load = () => { try { basket = JSON.parse(localStorage.getItem(KEY)) || []; } catch { basket = []; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch { /* storage blocked: the list lasts for this page */ } };
const showBasket = () => {
  $$('[data-count]').forEach(c => {
    c.hidden = !basket.length;
    c.innerHTML = basket.length ? `${basket.length}<span class="visually-hidden"> products added</span>` : '';
  });
  $$('.add').forEach(b => {
    const on = basket.some(i => i.id === b.dataset.id);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'Added to enquiry' : 'Add to enquiry';
  });
  const box = $('.basket');
  if (!box) return;
  box.hidden = !basket.length;
  $('.basket-empty').hidden = !!basket.length;
  $('ul', box).replaceChildren(...basket.map(item => {
    const li = document.createElement('li');
    const name = Object.assign(document.createElement('span'), { textContent: `${item.id} ${item.name}` });
    const label = Object.assign(document.createElement('label'), { textContent: 'Quantity' });
    const qty = Object.assign(document.createElement('input'), { type: 'number', min: 1, value: item.qty });
    qty.addEventListener('change', () => { item.qty = Math.max(1, Math.floor(+qty.value) || 1); qty.value = item.qty; save(); });
    label.append(qty);
    const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Remove' });
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    remove.addEventListener('click', () => { basket = basket.filter(i => i !== item); save(); showBasket(); });
    li.append(name, label, remove);
    return li;
  }));
};
load();
showBasket();
addEventListener('storage', e => { if (e.key === KEY) { load(); showBasket(); } });
addEventListener('pageshow', e => { if (e.persisted) { load(); showBasket(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('.add');
  if (!b) return;
  const { id, name } = b.dataset;
  basket = basket.some(i => i.id === id) ? basket.filter(i => i.id !== id) : [...basket, { id, name, qty: 1 }];
  save();
  showBasket();
});

/* Product search */
const search = $('.search');
if (search) {
  const input = $('input', search), box = $('#results'), list = $('.results'), count = $('.result-count');
  let index;
  const run = async () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    box.hidden = !words.length;
    $('#all-groups').hidden = !!words.length;
    if (!words.length) return;
    try {
      index ??= fetch(search.dataset.search).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      const all = await index;
      const flat = s => s.toLowerCase().replace(/kirschner wire/g, 'kirschner wire k-wire');
      const hits = all.filter(([id, name, , group]) => words.every(w => /^\d+\.\d+$/.test(w) && id === w || flat(`${name} ${group}`).includes(w)));
      const exact = input.value.trim();
      hits.sort((a, b) => (b[0] === exact) - (a[0] === exact));
      count.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'product' : 'products'} found` : 'No products found. Try a shorter word, or ask us on the contact page.';
      list.replaceChildren(...hits.map(([id, name, slug, group]) => {
        const li = document.createElement('li'), a = document.createElement('a'), file = id.replace('.', '-');
        a.href = `${search.dataset.base}${slug}/#item-${file}`;
        const im = Object.assign(document.createElement('img'), { alt: '', loading: 'lazy', src: `${search.dataset.base}../assets/products/${file}.webp` });
        const num = Object.assign(document.createElement('span'), { className: 'num', textContent: id });
        const text = document.createElement('span');
        text.append(Object.assign(document.createElement('strong'), { textContent: name }), Object.assign(document.createElement('small'), { textContent: group }));
        a.append(im, num, text);
        li.append(a);
        return li;
      }));
    } catch {
      index = undefined;
      list.replaceChildren();
      count.textContent = 'Search could not load. Check your connection and try again.';
    }
  };
  input.addEventListener('input', run);
  search.addEventListener('submit', e => { e.preventDefault(); run(); });
  if (input.value) run();
}

/* Contact form: hands the finished message to WhatsApp or the email app */
const form = $('#enquiry');
if (form) {
  const check = (field, ok) => {
    field.setAttribute('aria-invalid', !ok);
    $(`#${field.id}-error`).hidden = ok;
    return ok;
  };
  const message = form.elements.namedItem('message');
  const valid = {
    name: () => check(form.elements.namedItem('name'), !!form.elements.namedItem('name').value.trim()),
    message: () => check(message, !!message.value.trim() || basket.length > 0),
  };
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') valid[e.target.id]?.(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const okName = valid.name(), okMessage = valid.message();
    if (!okName || !okMessage) { $('[aria-invalid="true"]', form).focus(); return; }
    const get = k => form.elements.namedItem(k).value.trim();
    const text = [
      'Hello Attari Traders,',
      basket.length && `Please send me a quotation for:\n${basket.map(i => `- ${i.id} ${i.name}, quantity ${i.qty}`).join('\n')}`,
      get('message'),
      [`Name: ${get('name')}`, get('org') && `Hospital or company: ${get('org')}`, get('country') && `Country: ${get('country')}`].filter(Boolean).join('\n'),
    ].filter(Boolean).join('\n\n');
    const { whatsapp, email } = document.body.dataset;
    const body = encodeURIComponent(text);
    if (e.submitter?.value === 'email') {
      location.href = `mailto:${email}?subject=${encodeURIComponent('Product enquiry from ' + get('name'))}&body=${body.replace(/%0A/g, '%0D%0A')}`;
      $('.sent').textContent = `Your email app should now be open with your enquiry. If nothing opened, write to us at ${email}.`;
    } else {
      open(`https://wa.me/${whatsapp}?text=${body}`, '_blank', 'noopener');
      $('.sent').textContent = 'WhatsApp should now be open with your enquiry. Press send there to finish.';
    }
  });
}
