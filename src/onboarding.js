export function createOnboarding(onEnter) {
  const welcome = document.querySelector('#welcome');
  const pages = [...welcome.querySelectorAll('[data-story-page]')];
  const next = document.querySelector('#story-next'), previous = document.querySelector('#story-back');
  let page = 0;
  function render() {
    pages.forEach((node, i) => { node.hidden = i !== page; });
    previous.hidden = page === 0;
    next.querySelector('span').textContent = page === pages.length - 1 ? 'Enter the room' : 'Next';
    next.setAttribute('aria-label', page === pages.length - 1 ? 'Enter Mom’s childhood room' : 'Next story page');
    welcome.setAttribute('aria-labelledby', pages[page].querySelector('h1, h2').id);
    document.querySelector('#story-page-count').textContent = `${page + 1} / ${pages.length}`;
    welcome.querySelectorAll('.story-dots i').forEach((dot, i) => dot.classList.toggle('active', i === page));
    pages[page].scrollTop = 0;
  }
  next.addEventListener('click', () => { if (page < pages.length - 1) { page++; render(); next.focus(); } else onEnter(); });
  previous.addEventListener('click', () => { page--; render(); next.focus(); });
  render();
  return { get page() { return page; }, focusNext() { next.focus(); } };
}
