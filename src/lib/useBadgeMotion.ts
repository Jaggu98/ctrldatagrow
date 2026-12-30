import { type RefObject, useEffect, useRef, useState } from 'react';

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
// The line glides this many pixels a second, and waits this long after somebody moves it by hand.
const GLIDE = 32;
const REST_MS = 3500;

export interface BadgeLine {
  /** Moves the line by whole cards: 1 brings in the next mentor, -1 the previous. */
  step: (cards: number) => void;
  setPaused: (paused: boolean) => void;
}

/** 0 when the element's top is at `from` of the viewport height, 1 when it reaches `to`. */
const scrollProgress = (top: number, from: number, to: number) =>
  clamp(0, 1, (from - top / window.innerHeight) / (from - to));

/**
 * Hanging badges: they drop in and settle with the scroll, then swing on a damped
 * spring that answers scroll speed and the pointer. On wide screens a cable is
 * drawn through the lanyards. The badges glide sideways along it from the first to
 * the last and back, waiting at each end and while somebody points at, focuses or drags a card. Runs only while the section is on screen, and not
 * at all for visitors who ask for reduced motion: they get a row to scroll by hand.
 */
export const useBadgeMotion = (sectionRef: RefObject<HTMLElement>) => {
  const line = useRef<BadgeLine>({ step: () => {}, setPaused: () => {} });
  // Which ends of the row are showing, so the arrow that leads nowhere can be switched off.
  const [ends, setEnds] = useState({ first: true, last: false });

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

    // Sideways travel, in pixels. `owed` is what a button or a focused card still asks for.
    let travel = 0;
    let glide = 0;
    let heading = 1;
    let owed = 0;
    let restUntil = 0;
    let paused = false;
    let hovered = false;
    let drag: { id: number; from: number; last: number; moved: boolean } | null = null;
    const centres = badges.map(() => 0);

    const cardStep = () => badges[1].offsetLeft - badges[0].offsetLeft;

    /** The furthest the row can travel: the last card then touches the right edge. */
    const reach = () => {
      const last = badges[badges.length - 1];
      return Math.max(0, last.offsetLeft + last.offsetWidth - badges[0].offsetLeft - list.offsetWidth);
    };

    let shownEnds = '';
    const reportEnds = (at: number) => {
      const first = at <= 4;
      const last = at >= reach() - 4;
      if (shownEnds === `${first}${last}`) return;
      shownEnds = `${first}${last}`;
      setEnds({ first, last });
    };

    /** Settles the row with a whole card at its left edge, `cards` further along. */
    const settle = (cards: number) => {
      const step = cardStep();
      owed = clamp(0, reach(), (Math.round((travel + owed) / step) + cards) * step) - travel;
      if (cards) heading = Math.sign(cards);
      restUntil = performance.now() + REST_MS;
    };

    /** Notes where every badge hangs, and fades an edge only while more cards wait behind it. */
    const placeBadges = (end: number) => {
      badges.forEach((badge, i) => {
        centres[i] = badge.offsetLeft - travel + badge.offsetWidth / 2;
      });
      list.style.setProperty('--fade-left', `${Math.min(36, travel).toFixed(0)}px`);
      list.style.setProperty('--fade-right', `${Math.min(36, end - travel).toFixed(0)}px`);
    };

    const drawRope = (y: number, k: number) => {
      const width = rope.offsetWidth;
      if (!width || !crest) return;
      slack += (Math.min(14, Math.abs(velocity) * 0.25) - slack) * Math.min(1, 0.05 * k);

      const left = list.offsetLeft;
      const right = left + list.offsetWidth;
      const step = cardStep();
      const knots = centres.map((x): [number, number] => [left + x, 4 + y]);
      // The cable is held at both edges of the row, so a lanyard can join or leave without a jump.
      const held = knots.filter(([x]) => x > left && x < right).sort((a, b) => a[0] - b[0]);
      held.unshift([left, 4 + y]);
      held.push([right, 4 + y]);
      const points: Array<[number, number]> = [[-60, 18]];
      held.forEach((knot, i) => {
        points.push(knot);
        const next = held[i + 1];
        if (next) points.push([(knot[0] + next[0]) / 2, knot[1] + (24 + slack) * Math.min(1, (next[0] - knot[0]) / step)]);
      });
      // Without room beside the row, the cable runs off the page and the crest stays out.
      const crestFits = width - 128 > right + 24;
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
        const nearEdge = clamp(0, 1, Math.min(x - left, right - x) / 40);
        node.style.opacity = drawn >= clamp(0, 1, x / width) * 0.85 ? nearEdge.toFixed(2) : '0';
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

      const waits = paused || hovered || drag !== null || now < restUntil || list.querySelector(':focus-visible') !== null;
      const before = travel;
      const end = reach();
      glide += ((waits ? 0 : GLIDE * heading) - glide) * (1 - Math.exp(-dt / 220));
      const paid = owed * (1 - Math.exp(-dt / 150));
      owed = Math.abs(owed) < 0.3 ? 0 : owed - paid;
      travel = clamp(0, end, travel + (glide * dt) / 1000 + paid);
      owed = clamp(-travel, end - travel, owed);
      // At either end the row waits, then sets off the other way.
      if (heading > 0 ? travel >= end - 0.5 : travel <= 0.5) {
        heading = -heading;
        glide = 0;
        restUntil = Math.max(restUntil, now + REST_MS);
      }
      placeBadges(end);
      reportEnds(travel + owed);
      const pull = clamp(-20, 20, (travel - before) / k);

      const y = (1 - drop) * DROP;
      // Narrow cards sit closer together, so they rest straighter and stay clear of each other.
      const rest = badges[0].offsetWidth < 240 ? 0.35 : 1;
      // A swinging card must not cover the ribbons on the one beside it.
      const limit = rest < 1 ? 1 : 1.8;
      badges.forEach((badge, i) => {
        const from = SWING[i % SWING.length][0];
        const to = SWING[i % SWING.length][1] * rest;
        badge.style.transform = `translate(${(-travel).toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(from + (to - from) * drop).toFixed(3)}deg)`;

        const spring = springs[i];
        spring.speed +=
          (-spring.angle * 0.011 +
            clamp(-6, 6, change) * 0.008 * REACH[i % REACH.length] +
            pull * 0.0009 * REACH[i % REACH.length] +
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
      // Time to read the first card before the line moves off.
      restUntil = performance.now() + REST_MS;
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
      list.scrollLeft = 0;
      travel = 0;
      owed = 0;
      reportEnds(0);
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

    line.current = {
      step: (cards) => {
        if (reduced.matches) {
          list.scrollBy({ left: cards * cardStep() });
          return;
        }
        settle(cards);
      },
      setPaused: (value) => {
        paused = value;
      },
    };

    const onEnter = (event: PointerEvent) => {
      hovered = event.pointerType === 'mouse';
    };
    const onLeave = () => {
      hovered = false;
    };
    const onDown = (event: PointerEvent) => {
      if (reduced.matches || event.button !== 0) return;
      drag = { id: event.pointerId, from: event.clientX, last: event.clientX, moved: false };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(event.clientX - drag.from) > 6) {
        drag.moved = true;
        owed = 0;
        list.setPointerCapture(event.pointerId);
      }
      if (drag.moved) travel -= event.clientX - drag.last;
      drag.last = event.clientX;
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) {
        settle(0);
        // Letting go over a ribbon after a drag must not open its link.
        const swallow = (click: MouseEvent) => {
          click.preventDefault();
          click.stopPropagation();
        };
        list.addEventListener('click', swallow, { capture: true, once: true });
        window.setTimeout(() => list.removeEventListener('click', swallow, true), 0);
      }
      drag = null;
    };
    // With reduced motion the browser scrolls the row, so the arrows follow that instead.
    const onScroll = () => {
      if (reduced.matches) reportEnds(list.scrollLeft);
    };
    const onDragStart = (event: DragEvent) => event.preventDefault();
    // A ribbon reached with the keyboard may be on a card that is out of view.
    const onFocus = (event: FocusEvent) => {
      const i = badges.findIndex((badge) => badge.contains(event.target as Node));
      if (i < 0 || reduced.matches || drag) return;
      const half = badges[i].offsetWidth / 2;
      const past = centres[i] + half - list.offsetWidth;
      if (centres[i] < half) owed = centres[i] - half;
      else if (past > 0) owed = past;
    };
    list.addEventListener('pointerenter', onEnter);
    list.addEventListener('pointerleave', onLeave);
    list.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    list.addEventListener('scroll', onScroll, { passive: true });
    list.addEventListener('dragstart', onDragStart);
    list.addEventListener('focusin', onFocus);

    applyPreference();
    observer.observe(section);
    reduced.addEventListener('change', applyPreference);
    return () => {
      stop();
      observer.disconnect();
      reduced.removeEventListener('change', applyPreference);
      removePointer.forEach((remove) => remove());
      list.removeEventListener('pointerenter', onEnter);
      list.removeEventListener('pointerleave', onLeave);
      list.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      list.removeEventListener('scroll', onScroll);
      list.removeEventListener('dragstart', onDragStart);
      list.removeEventListener('focusin', onFocus);
    };
  }, [sectionRef]);

  return { line, ends };
};
