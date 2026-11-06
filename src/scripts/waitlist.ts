/**
 * Formulaire de liste d'attente.
 * Envoie l'e-mail à la Netlify Function /api/waitlist, qui le transmet à Brevo
 * (double opt-in). La clé API Brevo ne transite jamais côté navigateur.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Messages = { email: string; consent: string; network: string; rate: string; sending: string };

export function initWaitlist(form: HTMLFormElement) {
  const messages: Messages = JSON.parse(form.dataset.messages || '{}');
  const email = form.querySelector<HTMLInputElement>('input[name="email"]')!;
  const consent = form.querySelector<HTMLInputElement>('input[name="consent"]')!;
  const website = form.querySelector<HTMLInputElement>('input[name="website"]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const success = form.parentElement!.querySelector<HTMLElement>('[data-success]')!;
  const idleLabel = submitLabel.textContent ?? '';
  const errorEl = (name: string) => form.querySelector<HTMLElement>(`[data-error-for="${name}"]`)!;

  const setError = (name: 'email' | 'consent' | 'form', message: string) => {
    const el = errorEl(name);
    el.textContent = message;
    if (message) el.setAttribute('role', 'alert');
    else el.removeAttribute('role');
    const input = name === 'email' ? email : name === 'consent' ? consent : null;
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  };

  const validEmail = () => EMAIL_RE.test(email.value.trim());

  // Corrige l'erreur dès que la saisie redevient valide.
  email.addEventListener('input', () => {
    if (email.getAttribute('aria-invalid') === 'true' && validEmail()) setError('email', '');
  });
  email.addEventListener('blur', () => {
    if (email.value.trim() && !validEmail()) setError('email', messages.email);
  });
  consent.addEventListener('change', () => {
    if (consent.checked) setError('consent', '');
  });

  const setBusy = (busy: boolean) => {
    submit.disabled = busy;
    submit.setAttribute('aria-busy', String(busy));
    submitLabel.textContent = busy ? messages.sending : idleLabel;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setError('form', '');

    const emailOk = validEmail();
    setError('email', emailOk ? '' : messages.email);
    setError('consent', consent.checked ? '' : messages.consent);
    if (!emailOk) return email.focus();
    if (!consent.checked) return consent.focus();

    setBusy(true);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.value.trim(), consent: true, website: website.value }),
      });
      if (res.ok) {
        form.hidden = true;
        success.hidden = false;
        success.focus();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) setError('form', messages.rate);
      else if (data.error === 'invalid_email') {
        setError('email', messages.email);
        email.focus();
      } else setError('form', messages.network);
    } catch {
      setError('form', messages.network);
    } finally {
      setBusy(false);
    }
  });
}
