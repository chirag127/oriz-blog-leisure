// Draws every Mermaid diagram when it scrolls near the viewport. The static HTML already holds the source text.
const figures = [...document.querySelectorAll<HTMLElement>('[data-mermaid]')];

async function draw(fig: HTMLElement, index: number): Promise<void> {
  const chart = fig.dataset.mermaid ?? '';
  const target = fig.querySelector<HTMLElement>('.mermaid-svg');
  const source = fig.querySelector<HTMLElement>('.mermaid-src');
  if (!target || !chart) return;
  try {
    const { default: mermaid } = await import('mermaid');
    const dark = document.documentElement.classList.contains('dark');
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: dark ? 'dark' : 'default',
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
    });
    const result = await mermaid.render(`mmd-${index}-${dark ? 'd' : 'l'}`, chart);
    const svg = new DOMParser().parseFromString(result.svg, 'image/svg+xml').documentElement;
    if (svg.tagName.toLowerCase() !== 'svg') return;
    target.replaceChildren(document.importNode(svg, true));
    target.hidden = false;
    source?.setAttribute('hidden', '');
  } catch {
    // Keep the readable source text when drawing fails.
  }
}

if (figures.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        void draw(entry.target as HTMLElement, figures.indexOf(entry.target as HTMLElement));
      }
    },
    { rootMargin: '300px 0px' },
  );
  for (const fig of figures) observer.observe(fig);
}
