import { type RefObject, useEffect } from 'react';

const clamp = (min: number, max: number, value: number) => Math.min(max, Math.max(min, value));

// How each badge arrives (degrees) and where it settles, so no two hang alike.
const SWING: Array<[number, number]> = [
  [-7, -1.5],
  [5, 1.2],
  [-4, -0.8],
  [6, 1.6],
];
const REACH = [1, 0.8, 1.1, 0.9];
const DROP = 70;

/** 0 when the element's top is at `from` of the viewport height, 1 when it reaches `to`. */
const scrollProgress = (top: number, from: number, to: number) =>
  clamp(0, 1, (from - top / window.innerHeight) / (from - to));

/**
 * Hanging badges: they drop in and settle with the scroll, then swing on a damped
 * spring that answers scroll speed and the pointer. On wide screens a cable is
 * drawn through the lanyards. Runs only while the section is on screen, and not
 * at all for visitors who ask for reduced motion.
 */
export const useBadgeMotion = (sectionRef: RefObject<HTMLElement>) => {
  useEffect(() => {
    const section = sectionRef.current;
    const list = section?.querySelector<HTMLElement>('.badges');
    const rope = section?.querySelector<HTMLElement>('[data-rope]');
    if (!section || !list || !rope) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const badges = Array.from(list.querySelectorAll<HTMLElement>('.badge'));
    const bodies = badges.map((badge) => badge.querySelector<HTMLElement>('.badge__body')!);
    const lines = Array.from(rope.querySelectorAll<SVGPathElement>('.rope__line'));
    const nodes = Array.from(rope.querySelectorAll<SVGGElement>('.rope__node'));
    const crest = rope.querySelector<SVGGElement>('.rope__crest');

    let folded = Array.from(list.querySelectorAll<HTMLElement>('.ribbons'));
    const springs = badges.map(() => ({ angle: 0, speed: 0, shown: 0 }));
    let drop = 0;
    let drawn = 0;
    let velocity = 0;
    let slack = 0;
    let lastScroll = window.scrollY;
    let lastTime = 0;
    let lastPath = '';
    let frame = 0;

    const drawRope = (y: number, k: number) => {
      const width = rope.offsetWidth;
      if (!width || !crest) return;
      slack += (Math.min(14, Math.abs(velocity) * 0.25) - slack) * Math.min(1, 0.05 * k);

      const knots = badges.map((badge): [number, number] => [badge.offsetLeft + badge.offsetWidth / 2, 4 + y]);
      const points: Array<[number, number]> = [[-60, 18]];
      knots.forEach((knot, i) => {
        points.push(knot);
        const next = knots[i + 1];
        if (next) points.push([(knot[0] + next[0]) / 2, (knot[1] + next[1]) / 2 + 24 + slack]);
      });
      // Without room beside the last strap, the cable runs off the page and the crest stays out.
      const crestFits = width - 128 > knots[knots.length - 1][0] + 24;
      crest.style.display = crestFits ? '' : 'none';
      points.push(crestFits ? [width - 128, 16] : [width + 60, 18]);

      const path =
        `M${points[0].join(' ')}` +
        points
          .slice(1)
          .map(([x, py], i) => {
            const [px, ppy] = points[i];
            const h = (x - px) * 0.45;
            return `C${[px + h, ppy, x - h, py, x, py].map((n) => n.toFixed(1)).join(' ')}`;
          })
          .join('');
      const key = path + drawn.toFixed(4);
      if (key === lastPath) return;
      lastPath = key;

      lines.forEach((line) => {
        line.setAttribute('d', path);
        line.style.strokeDashoffset = String(1 - drawn);
      });
      nodes.forEach((node, i) => {
        const [x, ny] = knots[i];
        node.setAttribute('transform', `translate(${x.toFixed(1)} ${ny.toFixed(1)})`);
        node.style.opacity = drawn >= clamp(0, 1, x / width) * 0.85 ? '1' : '0';
      });
      const length = lines[0].getTotalLength();
      const end = lines[0].getPointAtLength(length * drawn);
      const before = lines[0].getPointAtLength(Math.max(0, length * drawn - 8));
      // The crest appears as the cable arrives, so it never crosses the introduction.
      crest.style.opacity = String(clamp(0, 1, (drawn - 0.94) / 0.06));
      const tilt = (Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI;
      crest.setAttribute(
        'transform',
        `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${(tilt * 0.28).toFixed(1)})`,
      );
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(now - lastTime, 100) : 16.7;
      lastTime = now;
      const k = Math.min(2.5, dt / 16.7);

      const raw = clamp(-60, 60, (window.scrollY - lastScroll) / k);
      lastScroll = window.scrollY;
      const previous = velocity;
      velocity += (raw - velocity) * Math.min(1, dt / 110);
      if (Math.abs(velocity) < 0.01) velocity = 0;
      const change = velocity - previous;

      // Ease towards the scroll position, so the badges trail the page slightly.
      const follow = 1 - Math.exp(-dt / 260);
      drop += (scrollProgress(list.getBoundingClientRect().top, 0.95, 0.35) - drop) * follow;
      drawn += (scrollProgress(rope.getBoundingClientRect().top, 1.04, 0.42) - drawn) * follow;
      if (drawn > 0.9995) drawn = 1;

      const y = (1 - drop) * DROP;
      // Narrow cards sit closer together, so they rest straighter and stay clear of each other.
      const rest = badges[0].offsetWidth < 240 ? 0.35 : 1;
      // A swinging card must not cover the ribbons on the one beside it.
      const limit = rest < 1 ? 1 : 1.8;
      badges.forEach((badge, i) => {
        const from = SWING[i % SWING.length][0];
        const to = SWING[i % SWING.length][1] * rest;
        badge.style.transform = `translateY(${y.toFixed(2)}px) rotate(${(from + (to - from) * drop).toFixed(3)}deg)`;

        const spring = springs[i];
        spring.speed +=
          (-spring.angle * 0.011 +
            clamp(-6, 6, change) * 0.008 * REACH[i % REACH.length] +
            Math.sin(now * 0.0011 + i * 1.7) * 0.0035) *
          k;
        spring.speed *= Math.pow(0.965, k);
        spring.angle += spring.speed * k;
        if (Math.abs(spring.angle) > limit) {
          spring.angle = Math.sign(spring.angle) * limit;
          spring.speed *= -0.25;
        }
        if (Math.abs(spring.angle - spring.shown) > 0.015) {
          spring.shown = spring.angle;
          bodies[i].style.setProperty('--a', spring.angle.toFixed(2));
        }
      });
      drawRope(y, k);

      // Award ribbons slide out once the bottom of their card is in view.
      if (folded.length) {
        folded = folded.filter((ribbons) => {
          if (ribbons.getBoundingClientRect().top > window.innerHeight * 0.88) return true;
          ribbons.classList.add('ribbons--out');
          return false;
        });
      }
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    };
    const start = () => {
      if (frame) return;
      lastScroll = window.scrollY;
      frame = requestAnimationFrame(tick);
    };

    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduced.matches) start();
      else stop();
    });

    const applyPreference = () => {
      section.classList.toggle('mentors--motion', !reduced.matches);
      if (reduced.matches) {
        stop();
        badges.forEach((badge) => badge.style.removeProperty('transform'));
        bodies.forEach((body) => body.style.removeProperty('--a'));
      } else if (visible) start();
    };

    const removePointer = badges.map((badge, i) => {
      const push = (event: PointerEvent) => {
        if (event.pointerType === 'mouse') springs[i].speed -= clamp(-14, 14, event.movementX) * 0.016;
      };
      badge.addEventListener('pointermove', push, { passive: true });
      return () => badge.removeEventListener('pointermove', push);
    });

    applyPreference();
    observer.observe(section);
    reduced.addEventListener('change', applyPreference);
    return () => {
      stop();
      observer.disconnect();
      reduced.removeEventListener('change', applyPreference);
      removePointer.forEach((remove) => remove());
    };
  }, [sectionRef]);
};
