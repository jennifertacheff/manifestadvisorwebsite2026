'use strict';
(() => {
  const form = document.querySelector('.contact-form');
  const status = document.getElementById('delivery-status');
  const verification = document.getElementById('verification-status');
  const send = form.querySelector('button');
  const container = document.getElementById('contact-turnstile');
  const sitekey = container.dataset.sitekey.trim();
  const fields = form.querySelectorAll('label input, label textarea');
  const showStatus = (message, sent = false) => {
    status.classList.toggle('is-sent', sent);
    status.textContent = message;
  };

  // Never accept a message unless the verified Web3Forms destination is set.
  if (!form.elements.access_key.value.trim() || !sitekey) {
    fields.forEach(field => { field.disabled = true; });
    showStatus('The form is temporarily unavailable.');
    form.prepend(status);
    status.append(' ', document.querySelector('.contact-linkedin'));
    return;
  }

  // Turnstile can verify automatically after reset. Keep delivery feedback intact.
  let submitting = false;
  let widget;
  let widgetTheme;
  const verificationError = () => {
    verification.textContent = 'Verification couldn’t load. Please reload the page or connect on LinkedIn below.';
  };
  const renderWidget = () => {
    const theme = document.documentElement.dataset.theme || 'auto';
    if (submitting || widgetTheme === theme) return;
    if (widget !== undefined) window.turnstile.remove(widget);
    widgetTheme = theme;
    try {
      widget = window.turnstile.render(container, {
        sitekey,
        theme,
        size: form.clientWidth < 300 ? 'compact' : 'normal',
        callback: () => { verification.textContent = ''; },
        'expired-callback': () => { verification.textContent = 'Verification expired. Please verify again.'; },
        'timeout-callback': () => { verification.textContent = 'Verification timed out. Please try again.'; },
        'error-callback': verificationError
      });
      send.disabled = false;
    } catch {
      send.disabled = true;
      verificationError();
    }
  };
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload = () => {
    renderWidget();
    new MutationObserver(renderWidget).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  };
  script.onerror = verificationError;
  document.head.append(script);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;

    const data = new FormData(form);
    for (const field of fields) {
      const value = field.value.trim();
      if (field.required && !value) {
        field.value = '';
        field.reportValidity();
        return;
      }
      data.set(field.name, value);
    }
    if (!data.get('cf-turnstile-response') || window.turnstile.isExpired(widget)) {
      verification.textContent = 'Please complete the verification before sending.';
      verification.focus();
      return;
    }

    verification.textContent = '';
    submitting = true;
    send.disabled = true;
    fields.forEach(field => { field.readOnly = true; });
    send.firstElementChild.textContent = 'Sending…';
    showStatus('');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(30000)
      });
      if (!response.ok || !(await response.json()).success) throw new Error('Submission failed');
      form.reset();
      showStatus('Thanks for reaching out. I’ll be in touch soon.', true);
    } catch {
      showStatus('We couldn’t confirm your message was sent. Please try again or connect on LinkedIn below.');
    } finally {
      send.firstElementChild.textContent = 'Send message';
      fields.forEach(field => { field.readOnly = false; });
      send.disabled = false;
      submitting = false;
      if (widgetTheme === (document.documentElement.dataset.theme || 'auto')) {
        window.turnstile.reset(widget);
      } else {
        renderWidget();
      }
      status.focus();
    }
  });
})();
