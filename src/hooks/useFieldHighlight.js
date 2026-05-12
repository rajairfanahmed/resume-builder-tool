/**
 * useFieldHighlight — scroll to and briefly highlight a target element by id.
 *
 * Used by the ATS Score "Fix" button when the suggestion can't be auto-fixed
 * (e.g. "this bullet needs a metric") — we just route the user to the exact
 * field and flash a yellow ring around it.
 */

const HIGHLIGHT_MS = 1400;
const FOCUSABLE = ['input', 'textarea', 'select'];

export function highlightField(elementId) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(elementId);
  if (!el) return;

  try {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch {
    el.scrollIntoView();
  }

  el.setAttribute('data-highlight', 'true');

  const tag = el.tagName ? el.tagName.toLowerCase() : '';
  const target = FOCUSABLE.includes(tag)
    ? el
    : el.querySelector(FOCUSABLE.join(','));
  if (target && typeof target.focus === 'function') {
    setTimeout(() => target.focus({ preventScroll: true }), 300);
  }

  setTimeout(() => {
    el.removeAttribute('data-highlight');
  }, HIGHLIGHT_MS);
}

export function useFieldHighlight() {
  return { highlightField };
}
