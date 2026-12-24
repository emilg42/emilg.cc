/**
 * Videos in a text (components/Prose.astro) play while at least half of them is in
 * view and the page is in front, unless the reader prefers less motion or has
 * stopped one. A video in the hidden language or theme is never in view.
 */

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const videos = new Set();
const inView = new WeakSet();
const stopped = new WeakSet();

// the page is in the back or being left: what pauses then is not the reader's doing
let away = document.hidden;

// Safari keeps showing one picture, while the clock and the bar run on, when a video
// starts before it has made the jump to its first picture (the #t in its address,
// lib/markdown.js). So a video that isn't there yet starts without the jump
const skipJump = (video) => {
  const address = video.getAttribute('src') ?? '';
  const there = video.readyState >= 2 && !video.seeking;
  if (there || video.played.length || !address.includes('#')) return false;
  video.src = address.split('#')[0];
  return true;
};

// play, for the page and for a button of ours
export const start = (video) => {
  const address = video.getAttribute('src');
  skipJump(video);
  video.play().catch((error) => {
    // not allowed to start on its own: back to the address that shows the first picture
    if (error.name === 'NotAllowedError' && video.getAttribute('src') !== address) video.src = address;
  });
};

const update = (video) => {
  if (!inView.has(video) || away) video.pause();
  else if (video.paused && !calm.matches && !stopped.has(video)) start(video);
};

const watcher = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target: video, isIntersecting }) => {
      if (isIntersecting) inView.add(video);
      else inView.delete(video);
      update(video);
    }),
  { threshold: 0.5 },
);

export const watch = (video) => {
  // a pause in view, with the page in front, is the reader's; so is a play
  video.addEventListener('pause', () => video.paused && inView.has(video) && !away && stopped.add(video));
  video.addEventListener('play', () => {
    stopped.delete(video);
    // started with the browser's own button
    if (skipJump(video)) video.play().catch(() => {});
  });
  videos.add(video);
  watcher.observe(video);
};

// to the back and to the front again, or left and come back to through the history
const turn = (gone) => {
  away = gone;
  videos.forEach(update);
};
document.addEventListener('visibilitychange', () => turn(document.hidden));
addEventListener('pagehide', () => turn(true));
addEventListener('pageshow', () => turn(document.hidden));
