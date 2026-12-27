# UI Motion Playground

[Launch the interactive playground](https://codewithimanshu.github.io/ui-motion-playground/)

How much bounce feels right on a checkout button? Tune a spring, watch its scale over time and take the working interaction with you.

![Spring editor](preview.png)

## Try it

Open `index.html` locally. No installation, API keys or build step required.

1. Switch from **Snappy** to **Bouncy**. Watch the curve cross the dashed line each time the button grows past its resting size.
2. Set stiffness to 400 and damping to 40. This is critical damping for the unit mass used here. Lower damping to 10 and replay.
3. Turn on **Reduce motion** to preview a motion-free interaction.
4. Choose **Download** and open `checkout.html` in a browser. The standalone demo follows the viewer’s system motion preference. It has no payment integration.

Copy HTML requires clipboard permission. If your browser restricts local file access, use Download instead.

## How it works

`motion.js` samples the spring from 84% scale at 60 samples per second. The editor and standalone page use the same curve. The editor adds a moving graph marker. The export uses the Web Animations API and requires no libraries.

[Himanshu Kumar](https://github.com/codewithimanshu) · [LinkedIn](https://www.linkedin.com/in/codewithimanshu) · [Instagram](https://instagram.com/codewithimanshu) · [Build Room](https://codewithimanshu.github.io/codewithimanshu/)

Manrope and IBM Plex Mono are bundled under the included SIL Open Font Licenses.

## Browser checks

Run `npm install`, `npx playwright install chromium` and `npm test`. Tests cover 1440, 390 and 320 pixel layouts and offline export playback.
