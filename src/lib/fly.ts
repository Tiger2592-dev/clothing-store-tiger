/** Animates a small copy of a product image flying into the fitting room. */
export function flyToFittingRoom(from: HTMLElement | null, src: string) {
  if (typeof window === "undefined" || !from) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-fly-target]"));
  const target = targets.find((t) => {
    const r = t.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(t).visibility !== "hidden";
  });
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(a.width, 160);
  const startX = a.left + a.width / 2 - size / 2;
  const startY = a.top + a.height / 2 - size / 2;
  const endX = b.left + b.width / 2 - size / 2;
  const endY = b.top + b.height * 0.42 - size / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  const endScale = Math.max(0.25, Math.min(0.6, (b.width * 0.5) / size));

  const ghost = document.createElement("img");
  ghost.src = src;
  ghost.alt = "";
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size * 1.25}px`,
    objectFit: "cover",
    borderRadius: "16px",
    zIndex: "200",
    pointerEvents: "none",
    boxShadow: "0 20px 40px rgba(0,0,0,.5), 0 0 0 2px var(--c-accent)",
  } as CSSStyleDeclaration);
  document.body.appendChild(ghost);

  const lift = Math.min(160, Math.abs(dx) * 0.35 + 60);
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) scale(${(1 + endScale) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${endScale}) rotate(0deg)`, opacity: 0.15 },
    ],
    { duration: 780, easing: "cubic-bezier(.45,.05,.35,1)" }
  );
  anim.onfinish = () => {
    ghost.remove();
    target.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }],
      { duration: 320, easing: "ease-out" }
    );
  };
}
