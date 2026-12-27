const $ = (id) => document.getElementById(id);
const presets = [
  [140, 19],
  [420, 28],
  [300, 10],
];
const settings = () => [+$('stiffness').value, +$('damping').value];
const buttons = [...$('presets').children];
let raf;
$('reduce').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
function run() {
  cancelAnimationFrame(raf);
  const [k, d] = settings();
  $('k').value = k;
  $('d').value = d;
  buttons.forEach((b, i) =>
    b.setAttribute(
      'aria-pressed',
      String(k === presets[i][0] && d === presets[i][1]),
    ),
  );
  const reduced = $('reduce').checked;
  const frames = reduced ? [1, 1] : Motion.frames(k, d);
  const duration = reduced ? 0 : ((frames.length - 1) * 1000) / 60;
  $('time').textContent = Math.round(duration) + ' ms';
  $('curve').setAttribute(
    'points',
    frames
      .map((v, i) =>
        [6 + (528 * i) / (frames.length - 1), 52 + (1 - v) * 360].join(','),
      )
      .join(' '),
  );
  const start = performance.now();
  function draw(now) {
    const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
    const v = frames[Math.round(t * (frames.length - 1))];
    $('dot').setAttribute('cx', 6 + t * 528);
    $('dot').setAttribute('cy', 52 + (1 - v) * 360);
    $('play').style.transform = 'scale(' + v + ')';
    if (t < 1) raf = requestAnimationFrame(draw);
  }
  draw(start);
  $('status').textContent = reduced ? 'Motion off · preview only' : '';
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      [$('stiffness').value, $('damping').value] = presets[i];
      run();
    }),
);
document.querySelectorAll('input').forEach((el) => (el.oninput = run));
$('play').onclick = run;
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(Motion.exportHTML(...settings()));
    $('status').textContent = 'Copied standalone HTML.';
  } catch {
    $('status').textContent = 'Clipboard unavailable. Use Download.';
  }
};
$('download').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([Motion.exportHTML(...settings())], { type: 'text/html' }),
  );
  link.download = 'checkout.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
buttons[1].click();
