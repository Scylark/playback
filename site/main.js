// The site works without this file. It adds a pause button to the demo loop and a copy button to the script tag.

const video = document.getElementById('demo-video');
const toggle = document.querySelector('[data-video-toggle]');
if (video && toggle) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const label = () => {
    toggle.textContent = video.paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', video.paused ? 'Play the demo video' : 'Pause the demo video');
  };
  if (still.matches) video.pause();
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  toggle.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
  toggle.hidden = false;
  label();
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const source = document.getElementById(button.dataset.copy);
  if (!source || !navigator.clipboard) continue;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Selected';
      getSelection().selectAllChildren(source);
    }
    setTimeout(() => (button.textContent = 'Copy'), 2000);
  });
}
