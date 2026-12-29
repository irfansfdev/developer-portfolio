import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import styles from "./CustomCursor.module.css";

const trailRates = [0.2, 0.16, 0.12];
const hotSelector = "a, button, input, textarea, [data-cursor-hover], .rack, .stat, .portrait, .monitor, .msk .it";
const actionSelector = '[data-cursor-action="case-study"]';
const nativePointerSelector = 'a, button:not(:disabled), [role="button"]';

export default function CustomCursor() {
  const [hidden, setHidden] = useState(true);
  const [action, setAction] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<SVGSVGElement>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return undefined;

    document.documentElement.dataset.customCursor = "true";
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    const trailPositions = trailRates.map(() => ({ x: mouseX, y: mouseY }));
    let trailsInitialized = false;
    let animationFrame = 0;

    const updateTargetState = (target: EventTarget | null) => {
      const element = target instanceof Element ? target : null;
      const isHot = Boolean(element?.closest(hotSelector));
      const isAction = Boolean(element?.closest(actionSelector));
      setAction(isAction);
      if (layerRef.current) {
        layerRef.current.dataset.pointer = String(
          Boolean(element?.closest(nativePointerSelector)) && !isAction,
        );
      }
      dotRef.current?.classList.toggle(styles.hot, isHot);
      trailRefs.current[0]?.classList.toggle(styles.hot, isHot);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        setHidden(true);
        setAction(false);
        if (layerRef.current) layerRef.current.dataset.pointer = "false";
        return;
      }

      mouseX = event.clientX;
      mouseY = event.clientY;
      updateTargetState(event.target);

      dotX = mouseX;
      dotY = mouseY;
      if (!trailsInitialized) {
        trailPositions.forEach((position) => {
          position.x = mouseX;
          position.y = mouseY;
        });
        trailsInitialized = true;
      }
      const position = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      if (dotRef.current) {
        const scale = dotRef.current.classList.contains(styles.hot) ? 0.45 : 1;
        dotRef.current.style.transform = `${position} scale(${scale})`;
      }
      if (actionRef.current) actionRef.current.style.transform = position;
      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-7px, -6px)`;
      }
      setHidden(false);
    };
    const onPointerOver = (event: PointerEvent) => updateTargetState(event.target);
    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget !== null) return;
      setHidden(true);
      setAction(false);
      if (layerRef.current) layerRef.current.dataset.pointer = "false";
      trailsInitialized = false;
    };
    const onPointerLeave = () => {
      setHidden(true);
      setAction(false);
      if (layerRef.current) layerRef.current.dataset.pointer = "false";
      trailsInitialized = false;
    };
    const onPointerCapabilitiesChange = () => {
      if (!finePointer.matches) onPointerLeave();
    };

    const animate = () => {
      dotX += (mouseX - dotX) * 0.35;
      dotY += (mouseY - dotY) * 0.35;
      if (dotRef.current) {
        const scale = dotRef.current.classList.contains(styles.hot) ? 0.45 : 1;
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      if (actionRef.current) {
        actionRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      }

      trailPositions.forEach((position, index) => {
        position.x += (mouseX - position.x) * trailRates[index];
        position.y += (mouseY - position.y) * trailRates[index];
        const trail = trailRefs.current[index];
        if (trail) {
          trail.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%)`;
        }
      });

      animationFrame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("pointerover", onPointerOver);
    finePointer.addEventListener("change", onPointerCapabilitiesChange);
    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("pointerover", onPointerOver);
      finePointer.removeEventListener("change", onPointerCapabilitiesChange);
      window.cancelAnimationFrame(animationFrame);
      delete document.documentElement.dataset.customCursor;
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={styles.cursorLayer}
      data-visible={!hidden}
      data-action={action}
      data-pointer="false"
    >
      <div ref={dotRef} className={styles.cursorDot} />
      {trailRates.map((_, index) => (
        <div
          key={index}
          ref={(element) => {
            trailRefs.current[index] = element;
          }}
          className={styles.cursorTrail}
        />
      ))}
      <svg
        ref={pointerRef}
        className={styles.cursorPointer}
        viewBox="0 0 28 28"
        aria-hidden="true"
      >
        <path d="M8 16V7.5a2 2 0 0 1 4 0V15v-2a2 2 0 0 1 4 0v2-1a2 2 0 0 1 4 0v2-1a2 2 0 0 1 4 0v4a6 6 0 0 1-6 6h-3a7 7 0 0 1-5.7-3l-3.2-4.5a2 2 0 0 1 3.2-2.4L11 17" />
      </svg>
      <div ref={actionRef} className={styles.cursorAction}>
        <span>OPEN</span>
        <ArrowUpRight aria-hidden="true" size={14} />
      </div>
    </div>
  );
}
