/**
 * Pulse au clic : chaque élément avec la classe `pulse` reçoit `data-pulse`
 * le temps de l'animation. Un seul écouteur pour toute l'application.
 */
export function activerPulse() {
  document.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('.pulse')
    if (!el) return
    el.removeAttribute('data-pulse')
    void el.offsetWidth // relance l'animation si on clique vite
    el.setAttribute('data-pulse', '')
    el.addEventListener('animationend', () => el.removeAttribute('data-pulse'), { once: true })
  })
}
