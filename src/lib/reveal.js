// Scroll entrances for every [data-reveal] element on the page (styles in styles/index.css).
// One observer for the whole app; a MutationObserver picks up elements as pages and lists render,
// so components only add the attribute. Elements entering together are staggered.

const STAGGER_MS = 80
const MAX_DELAY_MS = 480

export function startReveal() {
  if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // No animation: show everything as it is added.
    const showAll = (root) => root.querySelectorAll?.('[data-reveal]').forEach((el) => el.setAttribute('data-shown', ''))
    showAll(document)
    new MutationObserver(() => showAll(document)).observe(document.body, { childList: true, subtree: true })
    return
  }

  const io = new IntersectionObserver(
    (entries) => {
      const entering = entries.filter((e) => e.isIntersecting)
      // Top to bottom, then start to end, so grids cascade in reading order.
      entering.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      entering.forEach((entry, i) => {
        const el = entry.target
        if (!el.style.getPropertyValue('--reveal-delay')) el.style.setProperty('--reveal-delay', `${Math.min(i * STAGGER_MS, MAX_DELAY_MS)}ms`)
        el.setAttribute('data-shown', '')
        io.unobserve(el)
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  )

  const watch = (root) => {
    if (root.nodeType !== 1) return
    if (root.matches('[data-reveal]:not([data-shown])')) io.observe(root)
    root.querySelectorAll('[data-reveal]:not([data-shown])').forEach((el) => io.observe(el))
  }

  watch(document.body)
  new MutationObserver((mutations) => {
    for (const m of mutations) m.addedNodes.forEach(watch)
  }).observe(document.body, { childList: true, subtree: true })
}
