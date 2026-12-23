import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smooth, weighted scrolling (Lenis) kept in step with GSAP's ScrollTrigger. */
export function useSmoothScroll() {
  useEffect(() => {
    if (reducedMotion()) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // In-page links (#detect …) glide instead of jumping.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link) return
      const id = link.getAttribute('href')
      if (!id || id === '#') return
      const target = id === '#top' ? 0 : document.querySelector<HTMLElement>(id)
      if (target === null) return
      event.preventDefault()
      lenis.scrollTo(target, { offset: 0 })
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}

/** Text and cards rise in as they enter; headlines slide up line by line from behind a mask. */
export function useReveal() {
  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-split]').forEach((heading) => {
        gsap.from(heading.querySelectorAll('.line > span'), {
          yPercent: 110,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: heading, start: 'top 85%', toggleActions: 'play none none reverse' },
        })
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          autoAlpha: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })
      // The nav turns solid once the hero is behind us.
      ScrollTrigger.create({
        start: 120,
        onUpdate: (self) => document.querySelector('.nav')?.classList.toggle('is-solid', self.scroll() > 120),
      })
    })
    return () => ctx.revert()
  }, [])
}
