import Lenis from "lenis"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Smooth desktop wheel scroll (touch & reduced-motion stay native).
if (!reduced && window.matchMedia("(pointer: fine)").matches) {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
  lenis.on("scroll", ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

// Gentle ScrollTrigger reveals for story & intro headings.
if (!reduced) {
  const initReveals = () => {
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      })
    })
  }
  if (document.readyState !== "loading") initReveals()
  else document.addEventListener("DOMContentLoaded", initReveals, { once: true })
}

// Load interactive React sections near the viewport.
import("./main")
