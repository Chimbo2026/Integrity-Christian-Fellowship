(() => {
  const config = window.CHURCH_CONFIG;
  const all = (selector) => document.querySelectorAll(selector);
  const set = (selector, value) => all(selector).forEach(el => { el.textContent = value; });
  set('[data-name]', config.name);
  set('[data-sunday]', config.sunday);
  set('[data-midweek]', config.midweek);
  document.title = config.fullName + ' | Welcome';
  document.querySelector('.brand').setAttribute('aria-label', config.fullName + ' home');
  if (config.address) {
    set('[data-address]', config.address);
    const map = document.querySelector('#map-link');
    map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.address);
    map.hidden = false;
  }
  if (config.directions) set('[data-directions]', config.directions);
  const contactLinks = document.querySelector('#contact-links');
  function addLink(label, href) {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    contactLinks.append(a);
  }
  if (config.phone) addLink('Call ' + config.phone, 'tel:' + config.phone.replace(/[^+\d]/g, ''));
  if (config.email) addLink('Email ' + config.email, 'mailto:' + config.email);
  if (/^\d{8,15}$/.test(config.whatsapp)) addLink('Contact on WhatsApp', 'https://wa.me/' + config.whatsapp);
  if (/^https:\/\//i.test(config.givingUrl)) {
    const giving = document.querySelector('#giving-link');
    giving.href = config.givingUrl;
    giving.hidden = false;
    giving.previousElementSibling.textContent = 'Use the church’s verified giving page to make a contribution.';
  }
  if (Array.isArray(config.leadership) && config.leadership.length) {
    const details = document.querySelector('.beliefs details');
    details.querySelector('p').remove();
    config.leadership.forEach(person => {
      const row = document.createElement('div');
      row.className = 'leader';
      if (person.photo) {
        const img = document.createElement('img');
        img.src = person.photo;
        img.alt = person.name;
        row.append(img);
      }
      const text = document.createElement('p');
      text.textContent = person.name + ' · ' + person.role;
      row.append(text);
      details.append(row);
    });
  }
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  function closeMenu() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  }
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    closeMenu();
    if (!link.classList.contains('button')) {
      nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', a === link));
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu();
      toggle.focus();
    }
  });
  all('[data-kind]').forEach(link => link.addEventListener('click', () => {
    document.querySelector('#kind').value = link.dataset.kind;
  }));
  let prepared = '';
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const copy = document.querySelector('#copy-message');
  if (config.email) status.textContent = 'This opens your email app with a draft for you to review and send.';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    prepared = data.get('kind') + '\nFrom: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\n\n' + data.get('message');
    copy.hidden = false;
    if (config.email) {
      const subject = encodeURIComponent(data.get('kind'));
      location.href = 'mailto:' + config.email + '?subject=' + subject + '&body=' + encodeURIComponent(prepared);
      status.textContent = 'Your email app should open with the message. Review it before sending, or copy it below.';
    } else {
      status.textContent = 'The church email has not been added yet. Copy your message to keep it.';
    }
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prepared);
      status.textContent = 'Message copied.';
    } catch {
      const field = document.querySelector('#message');
      field.value = prepared;
      field.focus();
      field.select();
      status.textContent = 'Message selected. Use your device’s copy command.';
    }
  });
})();
