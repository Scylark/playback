// The site works without this file. It adds a pause button to the demo loop, a copy button to the script tag,
// and lets the popcorn mascot moonwalk and pop some popcorn.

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

const stage = document.querySelector('[data-stage]');
if (stage) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const figure = stage.parentElement;
  const body = stage.querySelector('.dancer');
  const legs = [...stage.querySelectorAll('.m-leg')];
  let flying = 0;

  const pop = (count) => {
    const x = stage.offsetLeft + stage.offsetWidth * 0.5;
    const y = stage.offsetTop + stage.offsetHeight * 0.2;
    for (let i = 0; i < count && flying < 40; i++) {
      const kernel = new Image();
      kernel.src = '/img/kernel.svg';
      kernel.alt = '';
      kernel.className = 'kernel';
      kernel.style.left = `${x - 15}px`;
      kernel.style.top = `${y - 14}px`;
      figure.append(kernel);
      flying++;
      const dx = (Math.random() - 0.5) * stage.offsetWidth * 2.6;
      const up = stage.offsetHeight * (0.35 + Math.random() * 0.45);
      const down = stage.offsetHeight * (0.7 + Math.random() * 0.7);
      const spin = (Math.random() - 0.5) * 900;
      const size = 0.7 + Math.random() * 0.5;
      const frames = calm.matches
        ? [
            { opacity: 0, transform: `translate(${dx * 0.3}px, ${-up * 0.6}px) scale(${size})` },
            { opacity: 1, offset: 0.3 },
            { opacity: 0, transform: `translate(${dx * 0.3}px, ${-up * 0.6}px) scale(${size})` },
          ]
        : [
            { transform: 'translate(0, 0) rotate(0deg) scale(0.3)', easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
            { transform: `translate(${dx * 0.55}px, ${-up}px) rotate(${spin * 0.45}deg) scale(${size})`, offset: 0.42, easing: 'cubic-bezier(0.55, 0, 0.85, 0.35)' },
            { transform: `translate(${dx}px, ${down}px) rotate(${spin}deg) scale(${size})`, opacity: 0 },
          ];
      const flight = kernel.animate(frames, { duration: 1000 + Math.random() * 500, delay: i * 45, fill: 'both' });
      flight.onfinish = () => {
        kernel.remove();
        flying--;
      };
    }
  };

  const hop = () => {
    if (calm.matches) return;
    body.animate(
      [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(2%) scale(1.06, 0.92)', offset: 0.15 },
        { transform: 'translateY(-16%) scale(0.96, 1.05)', offset: 0.5 },
        { transform: 'translateY(0) scale(1.04, 0.96)', offset: 0.85 },
        { transform: 'translateY(0) scale(1, 1)' },
      ],
      { duration: 520, easing: 'ease-out' },
    );
  };

  // The stylesheet's moonwalk steps, kept so he can do a step in place when the pointer comes near.
  const steps = legs.flatMap((leg) =>
    leg.getAnimations().map((a) => ({ leg, keyframes: a.effect.getKeyframes(), timing: a.effect.getTiming() })),
  );
  const shuffle = () => {
    if (calm.matches || !steps.length || legs.some((leg) => leg.getAnimations().length)) return;
    for (const { leg, keyframes, timing } of steps) leg.animate(keyframes, { duration: timing.duration, delay: timing.delay, easing: 'linear' });
  };

  stage.setAttribute('role', 'button');
  stage.setAttribute('aria-label', 'Pop some popcorn');
  stage.tabIndex = 0;
  stage.addEventListener('click', () => {
    hop();
    pop(10);
  });
  stage.addEventListener('pointerenter', shuffle);
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      stage.click();
    }
  });
  // On a phone he's below the fold at first, so hold his entrance until he's on screen.
  if ('IntersectionObserver' in window) {
    const entrance = stage.getAnimations({ subtree: true });
    if (entrance.length && stage.getBoundingClientRect().top > window.innerHeight * 0.75) {
      entrance.forEach((a) => a.pause());
      const watch = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          entrance.forEach((a) => a.play());
          watch.disconnect();
        },
        { threshold: 0.4 },
      );
      watch.observe(figure);
    }
  }
  // When he has moonwalked on, he hops and pops a few to say hello.
  stage.addEventListener('animationend', (event) => {
    if (event.animationName !== 'moonwalk') return;
    hop();
    pop(6);
  });
}
