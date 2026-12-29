'use strict';
(() => {
  const ticker = document.querySelector('.review-ticker');
  const duplicate = ticker.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  ticker.append(duplicate);

  // When motion is off, let the complete message wrap instead of clipping it.
  const syncTicker = () => {
    const paused = document.body.classList.contains('motion-paused');
    ticker.classList.toggle('is-moving', !paused);
    duplicate.hidden = paused;
  };
  window.addEventListener('motionchange', syncTicker);
  syncTicker();

  // Match the homepage statement: each letter lights up in a brand color on hover.
  // Screen readers get the intact sentence instead of individual letters.
  const highlights = ['coral', 'lilac', 'grass', 'lagoon', 'cobalt', 'sun'];
  document.querySelectorAll('.review-reflection p').forEach(paragraph => {
    const text = paragraph.textContent.trim();
    const readable = document.createElement('span');
    readable.className = 'sr-only';
    readable.textContent = text;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    text.split(/\s+/).forEach((word, index) => {
      if (index) visual.append(' ');
      const wordElement = document.createElement('span');
      wordElement.className = 'word';
      for (const character of word) {
        const letter = document.createElement('span');
        letter.className = 'statement-letter';
        letter.textContent = character;
        const color = highlights[Math.floor(Math.random() * highlights.length)];
        letter.style.setProperty('--letter-highlight', `var(--text-${color})`);
        wordElement.append(letter);
      }
      visual.append(wordElement);
    });
    paragraph.replaceChildren(readable, visual);
  });

  const portfolio = document.querySelector('.review-portfolio');
  const controls = portfolio.querySelector('.review-controls');
  const months = [...portfolio.querySelectorAll('.review-month')];
  const filters = [...controls.querySelectorAll('[data-category]')];
  const calendar = controls.querySelector('.review-calendar');
  const pager = controls.querySelector('.review-pager');
  const status = controls.querySelector('[role="status"]');
  const names = months.map(month => month.querySelector('h3 span').textContent);
  const next = portfolio.querySelector('.review-advance');
  let current = 0;
  let available = [];

  const monthButtons = names.map((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const label = document.createElement('span');
    label.textContent = name;
    button.append(label);
    button.addEventListener('click', () => showMonth(index));
    calendar.append(button);
    return button;
  });

  // Filter the calendar, keeping each month's stories and photos together.
  function selectArea(filter) {
    const topic = filter.dataset.category;
    const marker = filter.querySelector('.review-icon')?.cloneNode();
    if (marker) {
      marker.removeAttribute('aria-hidden');
      marker.setAttribute('role', 'img');
      marker.setAttribute('aria-label', 'Matches ' + filter.textContent);
    }
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    portfolio.querySelectorAll('.review-caption .review-icon').forEach(icon => icon.remove());
    available = [];
    months.forEach((month, index) => {
      const matches = month.querySelectorAll(`.review-story[data-topic="${topic}"]`);
      const enabled = topic === 'all' || matches.length > 0;
      monthButtons[index].disabled = !enabled;
      monthButtons[index].classList.toggle('is-match', matches.length > 0);
      if (enabled) available.push(index);
      if (marker) matches.forEach(story => {
        story.querySelector('.review-caption .review-label').prepend(marker.cloneNode());
      });
    });
    showMonth(available.includes(current) ? current : available[0]);
  }

  function adjacentMonth(index, step) {
    const position = available.indexOf(index);
    return available[(position + step + available.length) % available.length];
  }

  function showMonth(index) {
    current = index;
    months.forEach((month, i) => {
      month.hidden = i !== current;
      monthButtons[i].setAttribute('aria-pressed', String(i === current));
    });
    status.textContent = names[current];
    const position = available.indexOf(current) + 1;
    pager.querySelector('span').textContent = String(position).padStart(2, '0') + ' / ' + available.length;
    next.querySelector('span').textContent = names[adjacentMonth(current, 1)];
    pager.hidden = next.hidden = available.length < 2;
  }

  filters.forEach(button => {
    const topic = button.dataset.category;
    button.disabled = topic !== 'all' && !portfolio.querySelector(`.review-story[data-topic="${topic}"]`);
    button.addEventListener('click', () => selectArea(button));
  });
  pager.firstElementChild.addEventListener('click', () => showMonth(adjacentMonth(current, -1)));
  pager.lastElementChild.addEventListener('click', () => showMonth(adjacentMonth(current, 1)));
  calendar.addEventListener('keydown', event => {
    const index = monthButtons.indexOf(event.target);
    const destinations = {
      ArrowLeft: adjacentMonth(index, -1),
      ArrowRight: adjacentMonth(index, 1),
      Home: available[0],
      End: available[available.length - 1]
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    showMonth(destinations[event.key]);
    monthButtons[current].focus();
  });
  next.addEventListener('click', () => {
    showMonth(adjacentMonth(current, 1));
    monthButtons[current].focus({ preventScroll: true });
    calendar.scrollIntoView({ block: 'start' });
  });
  portfolio.classList.add('single-month');
  selectArea(controls.querySelector('[data-category="all"]'));
  controls.hidden = false;

  // Keep the original image links usable on browsers without modal dialogs.
  const viewer = document.querySelector('.review-viewer');
  if (!viewer.showModal) return;
  const photo = new Image();
  viewer.querySelector('form').after(photo);
  const counter = viewer.querySelector('[role="status"]');
  let gallery, position;
  function showImage(index) {
    position = (index + gallery.length) % gallery.length;
    const link = gallery[position];
    photo.alt = link.querySelector('img').alt;
    photo.src = link.href;
    counter.textContent = (position + 1) + ' / ' + gallery.length;
    counter.parentElement.hidden = gallery.length === 1;
  }

  portfolio.addEventListener('click', event => {
    const link = event.target.closest('.review-image');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    gallery = [...link.closest('.review-month').querySelectorAll('.review-image')]
      .filter(item => !item.closest('[hidden]'));
    showImage(gallery.indexOf(link));
    viewer.showModal();
  });
  viewer.querySelector('[data-previous]').addEventListener('click', () => showImage(position - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => showImage(position + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showImage(position - 1);
    if (event.key === 'ArrowRight') showImage(position + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
