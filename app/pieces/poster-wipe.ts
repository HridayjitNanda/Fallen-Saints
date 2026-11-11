// The two discs turn at the same rate behind the brush. The arriving print
// starts one turn-step behind so it lands upright at the next rail stop.
const degreesPerPiece = 65;

export function createPosterWipe(root: HTMLElement, ids: string[], previous: string | null) {
  const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-poster]"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let introFrame = 0;

  function show(from: string, to: string, progress: number) {
    const printing = from !== to && progress > 0 && progress < 1 && !reduced.matches;
    // Keep the outgoing poster underneath the brush reveal. Switching the
    // base at 50% exposes transparent parts of the still-masked incoming layer,
    // which reads as a screen flash on mobile.
    const base = printing ? from : progress < 0.5 ? from : to;
    for (const layer of layers) {
      const incoming = printing && layer.dataset.poster === to;
      const visible = incoming || layer.dataset.poster === base;
      layer.style.visibility = visible ? "visible" : "hidden";
      layer.classList.toggle("is-printing", incoming);
      layer.classList.toggle("is-turning", printing && visible);
      if (printing && visible) {
        const angle = (incoming ? progress - 1 : progress) * degreesPerPiece;
        layer.style.setProperty("--disc-angle", angle.toFixed(2) + "deg");
      }
      if (incoming) {
        layer.style.setProperty("--stroke", (progress * 100).toFixed(2) + "%");
      }
    }
  }

  if (previous && previous !== ids[0] && !reduced.matches) {
    const start = performance.now();
    show(previous, ids[0], 0);
    const print = (now: number) => {
      const t = Math.min(1, (now - start) / 640);
      show(previous, ids[0], t * t * (3 - 2 * t));
      introFrame = t < 1 ? requestAnimationFrame(print) : 0;
    };
    introFrame = requestAnimationFrame(print);
  }

  return {
    seek(position: number) {
      if (introFrame && position === 0) return;
      cancelAnimationFrame(introFrame);
      introFrame = 0;
      const slot = Math.floor(position);
      const index = ((slot % ids.length) + ids.length) % ids.length;
      show(ids[index], ids[(index + 1) % ids.length], position - slot);
    },
    dispose() { cancelAnimationFrame(introFrame); },
  };
}
