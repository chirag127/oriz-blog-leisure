'use client';

import { useEffect, useId, useRef, useState } from 'react';

/**
 * Mermaid diagram. The static HTML shows the diagram source; mermaid.js (a separate lazy chunk) draws the
 * SVG when the diagram comes into view, and redraws when the theme changes.
 */
export function Mermaid({ chart }: { readonly chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains('dark'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: dark ? 'dark' : 'default',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        });
        const result = await mermaid.render(`mmd-${id}-${dark ? 'd' : 'l'}`, chart);
        if (cancelled || !svgRef.current) return;
        const parsed = new DOMParser().parseFromString(result.svg, 'image/svg+xml');
        const svgEl = parsed.documentElement;
        if (svgEl.tagName.toLowerCase() === 'svg') {
          svgRef.current.replaceChildren(document.importNode(svgEl, true));
          setRendered(true);
        }
      })
      .catch(() => {
        if (!cancelled) setRendered(false);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, dark, chart, id]);

  return (
    <figure className="not-prose my-6 overflow-x-auto rounded-xl border bg-card p-4" aria-label="Diagram">
      <div ref={ref}>
        <div
          ref={svgRef}
          hidden={!rendered}
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
        />
        {!rendered && <pre className="whitespace-pre-wrap text-xs text-muted-foreground">{chart}</pre>}
      </div>
    </figure>
  );
}
