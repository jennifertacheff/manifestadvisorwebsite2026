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

  // One word, with every letter given its own color to reveal on hover.
  const colorWord = word => {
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
    return wordElement;
  };

  // Walk the original markup so line breaks survive and text that is already
  // hidden from view is not repeated on screen.
  const colorNodes = (source, target) => {
    source.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        for (const part of node.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (!/\S/.test(part)) {
            if (target.lastChild) target.append(' ');
          } else target.append(colorWord(part));
        }
      } else if (node.nodeName === 'BR') target.append(node.cloneNode());
      else if (!node.classList?.contains('sr-only')) {
        // Keep the element itself, so emphasis and brand-colored spans survive the
        // split, and color the words inside it.
        const wrapper = node.cloneNode(false);
        colorNodes(node, wrapper);
        target.append(wrapper);
      }
    });
  };

  document.querySelectorAll('.review-lead h1, .review-intro p, .review-portfolio > h2, .review-reflection p').forEach(statement => {
    const readable = document.createElement('span');
    readable.className = 'sr-only';
    readable.textContent = statement.textContent.replace(/\s+/g, ' ').trim();
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    colorNodes(statement, visual);
    statement.replaceChildren(readable, visual);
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
  // The page opens on the month marked in the markup, which is also the one the
  // stylesheet shows before this script runs.
  const opening = months.findIndex(month => month.hasAttribute('data-initial'));
  let current = opening < 0 ? 0 : opening;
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
      const matches = month.querySelectorAll(`.review-story[data-topic~="${topic}"]`);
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

  // The live home page renders at desktop width and is then shrunk to the card, so
  // its hero keeps the desktop layout instead of reflowing to a sliver. A hidden
  // month measures zero, so the screenshot underneath stands in until it is shown.
  const liveCards = [...document.querySelectorAll('.review-live')];
  const fitLive = () => liveCards.forEach(card => {
    if (card.clientWidth) card.style.setProperty('--shrink', card.clientWidth / 1440);
  });
  window.addEventListener('resize', fitLive);

  function showMonth(index) {
    current = index;
    months.forEach((month, i) => {
      month.hidden = i !== current;
      monthButtons[i].setAttribute('aria-pressed', String(i === current));
    });
    status.textContent = names[current];
    fitLive();
    const position = available.indexOf(current) + 1;
    pager.querySelector('span').textContent = String(position).padStart(2, '0') + ' / ' + available.length;
    next.querySelector('span').textContent = names[adjacentMonth(current, 1)];
    pager.hidden = next.hidden = available.length < 2;
  }

  filters.forEach(button => {
    const topic = button.dataset.category;
    button.disabled = topic !== 'all' && !portfolio.querySelector(`.review-story[data-topic~="${topic}"]`);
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

  // The video still loads its player only on demand, and drops it again on close
  // so playback stops. Without dialog support the link opens the player page.
  const player = document.querySelector('.review-player');
  const frame = player.querySelector('.review-frame');
  const shapeFrame = (width, height) => {
    frame.style.setProperty('--w', width);
    frame.style.setProperty('--h', height);
  };
  function openVideo(link) {
    let media;
    if (/\.(mp4|webm|mov)(\?|$)/i.test(link.getAttribute('href'))) {
      // A clip we host plays in the dialog itself, sized to its own shape. The
      // click that opened the dialog is the gesture that lets it start aloud.
      const thumbnail = link.querySelector('img');
      media = document.createElement('video');
      media.src = link.getAttribute('href');
      media.controls = media.playsInline = true;
      if (thumbnail) {
        media.poster = thumbnail.currentSrc || thumbnail.src;
        shapeFrame(thumbnail.naturalWidth || 16, thumbnail.naturalHeight || 9);
      }
      media.addEventListener('loadedmetadata', () => shapeFrame(media.videoWidth, media.videoHeight));
    } else {
      media = document.createElement('iframe');
      media.src = link.href;
      media.allow = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;';
      media.allowFullscreen = true;
    }
    media.title = link.getAttribute('aria-label') || 'Video';
    frame.replaceChildren(media);
    player.showModal();
    media.play?.().catch(() => {});
  }
  // Removing the embed is what stops playback, so every dismissal does it at once
  // rather than waiting on the close event. The guarded listener is the backstop,
  // and skips a late event that would otherwise wipe a freshly reopened video.
  const stopVideo = () => {
    frame.replaceChildren();
    frame.style.removeProperty('--w');
    frame.style.removeProperty('--h');
  };
  function dismissVideo() {
    stopVideo();
    if (player.open) player.close();
  }
  player.addEventListener('cancel', stopVideo);
  player.addEventListener('close', () => {
    if (!player.open) stopVideo();
  });
  player.querySelector('.review-close').addEventListener('click', dismissVideo);
  player.addEventListener('click', event => {
    if (event.target === player) dismissVideo();
  });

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
    if (link.classList.contains('review-live')) return;
    if (link.classList.contains('review-video')) {
      if (!player.showModal) return;
      event.preventDefault();
      openVideo(link);
      return;
    }
    event.preventDefault();
    gallery = [...link.closest('.review-month').querySelectorAll('.review-image:not(.review-video)')]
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
