import gsap from "gsap";

/** Once per tab session, matching origin/main SiteChrome. */
export const INTRO_STORAGE_KEY = "portfolio-intro";

const LOADER_TYPE_DESKTOP = "Portfolio Demo Reel";
const LOADER_TYPE_MOBILE = "PortfolioDemoReel";

type IntroOptions = {
  loader: HTMLElement;
  page: HTMLElement;
  onDone?: () => void;
};

function loaderTypeText() {
  return window.matchMedia("(max-width: 719px)").matches
    ? LOADER_TYPE_MOBILE
    : LOADER_TYPE_DESKTOP;
}

function typeText(
  timeline: gsap.core.Timeline,
  element: HTMLElement | null,
  text: string,
  { start = 0, duration = 2.1 } = {},
) {
  if (!element || !text) return;

  const progress = { value: 0 };
  timeline.to(
    progress,
    {
      value: 1,
      duration,
      ease: "none",
      onUpdate: () => {
        const count = Math.round(progress.value * text.length);
        element.textContent = text.slice(0, count);
      },
    },
    start,
  );
}

function bindLoaderGrid(loader: HTMLElement) {
  const grid = loader.querySelector<HTMLElement>(".loader__grid");
  if (!grid) return () => {};

  const canInteract =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  if (!canInteract) return () => {};

  let raf = 0;
  let x = 0.5;
  let y = 0.5;

  const flush = () => {
    raf = 0;
    grid.style.setProperty("--loader-x", `${(x * 100).toFixed(2)}%`);
    grid.style.setProperty("--loader-y", `${(y * 100).toFixed(2)}%`);
  };

  const onMove = (event: PointerEvent) => {
    const rect = loader.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    if (!raf) raf = requestAnimationFrame(flush);
  };

  loader.classList.add("loader--grid-live");
  loader.addEventListener("pointermove", onMove, { passive: true });

  return () => {
    loader.classList.remove("loader--grid-live");
    loader.removeEventListener("pointermove", onMove);
    if (raf) cancelAnimationFrame(raf);
  };
}

export function hideIntro(loader: HTMLElement) {
  loader.setAttribute("aria-busy", "false");
  loader.setAttribute("aria-hidden", "true");
  gsap.set(loader, { autoAlpha: 0, display: "none" });
  document.documentElement.classList.remove("intro-start");
  document.documentElement.classList.add("intro-done");
}

/**
 * Progress bar, typed caption, orange curtain, then the panel slides away.
 * Returns a cancel function. Reduced motion finishes immediately so the
 * overlay cannot sit on top of the page.
 */
export function runIntro({ loader, page, onDone }: IntroOptions) {
  const bar = loader.querySelector<HTMLElement>(".loader__bar");
  const countEl = loader.querySelector<HTMLElement>("[data-loader-count]");
  const typeEl = loader.querySelector<HTMLElement>("[data-loader-type]");
  const curtain = loader.querySelector<HTMLElement>(".loader__curtain");
  const reveals = loader.querySelectorAll<HTMLElement>(".loader__reveal");
  const lines = loader.querySelectorAll<HTMLElement>(".reveal-line__inner");
  const unbindGrid = bindLoaderGrid(loader);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const counter = { value: 0 };
  let done = false;
  let alive = true;

  const finish = () => {
    if (!alive || done) return;
    done = true;
    unbindGrid();
    hideIntro(loader);
    if (typeEl) typeEl.textContent = loaderTypeText();
    gsap.set(page, { autoAlpha: 1, clearProps: "transform" });
    page.removeAttribute("inert");
    onDone?.();
  };

  if (reduce || !bar || !curtain) {
    finish();
    return () => {
      alive = false;
    };
  }

  page.setAttribute("inert", "");
  gsap.set(loader, { yPercent: 0, autoAlpha: 1, display: "block" });
  gsap.set(curtain, { scaleY: 0 });
  gsap.set(reveals, { opacity: 0, y: 12 });
  gsap.set(lines, { yPercent: 110 });
  gsap.set(bar, { scaleX: 0 });
  if (typeEl) typeEl.textContent = "";
  if (countEl) countEl.textContent = "00";

  const tl = gsap.timeline({
    defaults: { ease: "power3.out", overwrite: "auto" },
    onComplete: finish,
  });

  tl.to(reveals, { opacity: 1, y: 0, duration: 0.55, stagger: 0.06 }, 0).to(
    lines,
    { yPercent: 0, duration: 0.85, stagger: 0.08, ease: "power4.out" },
    0.08,
  );

  typeText(tl, typeEl, loaderTypeText(), { start: 0.2, duration: 0.95 });

  tl.to(bar, { scaleX: 1, duration: 1.15, ease: "power2.inOut" }, 0.25)
    .to(
      counter,
      {
        value: 100,
        duration: 1.15,
        ease: "power2.inOut",
        onUpdate: () => {
          if (countEl) {
            countEl.textContent = String(Math.round(counter.value)).padStart(2, "0");
          }
        },
      },
      0.25,
    )
    .to({}, { duration: 0.12 })
    .to(curtain, { scaleY: 1, duration: 0.55, ease: "power4.in" }, ">")
    .to(loader, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, "<0.08")
    .set(loader, { display: "none" });

  return () => {
    alive = false;
    tl.kill();
    unbindGrid();
    page.removeAttribute("inert");
  };
}
