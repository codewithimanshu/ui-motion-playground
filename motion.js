(() => {
  // Unit mass, released from rest. Sample the exact solution every 1/60 second.
  function frames(stiffness, damping) {
    const k = Math.min(10000, Math.max(1, Number(stiffness) || 280));
    const a = Math.min(500, Math.max(0, Number(damping) || 0)) / 2;
    const w = Math.sqrt(Math.abs(k - a * a));
    const scales = [0.84];
    for (let i = 1; i <= 600; i++) {
      const t = i / 60;
      let displacement;
      if (w < 1e-6) {
        displacement = (1 + a * t) * Math.exp(-a * t);
      } else if (k > a * a) {
        displacement =
          Math.exp(-a * t) * (Math.cos(w * t) + (a / w) * Math.sin(w * t));
      } else {
        displacement =
          ((a + w) * Math.exp((w - a) * t) - (a - w) * Math.exp(-(a + w) * t)) /
          (2 * w);
      }
      // Ease any remaining movement to rest for very lightly damped presets.
      if (i > 540) displacement *= (1 + Math.cos(Math.PI * (t - 9))) / 2;
      const scale = 1 - 0.16 * displacement;
      if (
        Math.abs(scale - 1) < 0.0001 &&
        Math.abs(scales.at(-1) - scale) < 0.00002
      )
        break;
      scales.push(+scale.toFixed(6));
    }
    scales.push(1);
    return scales;
  }

  function exportHTML(stiffness, damping) {
    return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Checkout spring · UI Motion Playground</title>
<style>
  body { margin:0; min-height:100svh; display:grid; place-items:center; background:#faf7ef; color:#13362e; text-align:center; font:16px system-ui }
  button { padding:1em 2em; min-width:13em; border:0; border-radius:3em; color:white; background:#13362e; font:600 1.125em system-ui; cursor:pointer }
  button:focus-visible { outline:3px solid #e06628; outline-offset:5px }
</style>
<main>
  <button type="button">Checkout →</button>
  <p role="status">Demo only · No payment</p>
</main>
<script>
  const scales = ${JSON.stringify(frames(stiffness, damping))};
  const button = document.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  reduced.onchange = () => animation?.cancel();
  button.onclick = () => {
    animation?.cancel();
    document.querySelector('p').textContent = '✓ Demo complete · Click again to replay';
    if (!reduced.matches) {
      animation = button.animate(
        scales.map(s => ({ transform: 'scale(' + s + ')' })),
        (scales.length - 1) * 1000 / 60
      );
    }
  };
</script>
</html>`;
  }

  window.Motion = { frames, exportHTML };
})();
