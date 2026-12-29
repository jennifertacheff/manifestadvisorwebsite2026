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

  // A month shows its complete spread. A category spans the entire year.
  function display(filter) {
    const topic = filter?.dataset.category;
    const byMonth = !filter;
    let count = 0;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    months.forEach((month, index) => {
      const selected = byMonth && index === current;
      monthButtons[index].setAttribute('aria-pressed', String(selected));
      const stories = month.querySelectorAll('.review-story');
      stories.forEach(story => {
        story.hidden = !(selected || topic === 'all' || story.dataset.topic === topic);
        if (!story.hidden) count++;
      });
      month.hidden = !month.querySelector('.review-story:not([hidden])');
      const aside = month.querySelector('.review-aside');
      if (aside) aside.hidden = !selected && topic !== 'all';
    });
    portfolio.classList.toggle('single-month', byMonth);
    pager.hidden = !byMonth;
    next.hidden = !byMonth;
    status.textContent = byMonth ? names[current] : filter.textContent + ' · ' + count + ' stories';
    pager.querySelector('span').textContent = String(current + 1).padStart(2, '0') + ' / ' + months.length;
    next.querySelector('span').textContent = names[(current + 1) % months.length];
  }

  function showMonth(index) {
    current = (index + months.length) % months.length;
    display();
  }

  filters.forEach(button => button.addEventListener('click', () => display(button)));
  pager.firstElementChild.addEventListener('click', () => showMonth(current - 1));
  pager.lastElementChild.addEventListener('click', () => showMonth(current + 1));
  calendar.addEventListener('keydown', event => {
    const index = monthButtons.indexOf(event.target);
    const destinations = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: months.length - 1 };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    showMonth(destinations[event.key]);
    monthButtons[current].focus();
  });
  next.addEventListener('click', () => {
    showMonth(current + 1);
    monthButtons[current].focus({ preventScroll: true });
    calendar.scrollIntoView({ block: 'start' });
  });
  showMonth(0);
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
