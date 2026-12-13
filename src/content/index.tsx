import { MotionConfig } from 'framer-motion';
import { createRoot } from 'react-dom/client';
import css from '../ui/styles.css?inline';
import { startDetector, type Notice } from './detector';
import { Hud } from './Hud';

let listener: (n: Notice) => void = () => {};
const subscribe = (fn: (n: Notice) => void) => {
  listener = fn;
};

// Shadow DOM keeps LeetCode's CSS out of the HUD and the HUD's CSS out of
// LeetCode. Attached to <html> so React re-renders of the page leave it alone.
const host = document.createElement('div');
host.id = 'leetquest-root';
const shadow = host.attachShadow({ mode: 'open' });
const style = document.createElement('style');
style.textContent = `:host { all: initial; }\n${css}`;
const mount = document.createElement('div');
shadow.append(style, mount);
document.documentElement.append(host);

createRoot(mount).render(
  <MotionConfig reducedMotion="user">
    <Hud subscribe={subscribe} />
  </MotionConfig>,
);
startDetector((n) => listener(n));
