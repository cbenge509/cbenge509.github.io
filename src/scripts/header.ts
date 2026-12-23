/**
 * Slides the header away on the way down and back on the way up.
 * It always shows near the top, and gets a hairline once the page has moved.
 */
const header = document.querySelector<HTMLElement>('[data-component="header"]');

if (header) {
  let last = window.scrollY;
  const update = () => {
    const y = window.scrollY;
    header.toggleAttribute('data-up', y > 50);
    if (y < 50 || y < last - 5) header.removeAttribute('data-away');
    else if (y > last + 5) header.setAttribute('data-away', '');
    if (Math.abs(y - last) > 5 || y < 50) last = y;
  };
  window.addEventListener('scroll', update, {passive: true});
  update();
}
