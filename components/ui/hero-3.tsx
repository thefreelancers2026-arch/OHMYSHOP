"use client"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useInView } from "framer-motion"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import "@/ui/bulk-orders.css"

interface AnimatedMarqueeHeroProps {
  title: ReactNode
  description: string
  ctaText: string
  images: string[]
  className?: string
}

export function AnimatedMarqueeHero({ title, description, ctaText, images, className }: AnimatedMarqueeHeroProps) {
  const section = useRef<HTMLElement>(null)
  const inView = useInView(section, { amount: 0.15 })
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    update()
    document.addEventListener("visibilitychange", update)
    return () => document.removeEventListener("visibilitychange", update)
  }, [])

  return (
    <section ref={section} className={cn("bulk-marquee", className)} aria-labelledby="bulk-title">
      <div className="bulk-copy">
        <h2 id="bulk-title">{title}</h2>
        <p>{description}</p>
        <motion.button
          type="button"
          data-bulk-enquiry
          aria-haspopup="dialog"
          aria-controls="bulk-enquiry-dialog"
          className="bulk-cta"
          whileHover={reduced ? {} : { y: -2 }}
          whileTap={reduced ? {} : { scale: 0.98 }}
        >
          {ctaText}
          <Sparkles size={16} strokeWidth={1.7} aria-hidden="true" />
        </motion.button>
      </div>
      <div className="bulk-image-window" aria-hidden="true">
        <div
          className="bulk-image-track"
          style={{ animationPlayState: reduced || !inView || !visible ? "paused" : "running" }}
        >
          {[0, 1].map(copy => (
            <div className="bulk-image-group" key={copy}>
              {images.map((src, index) => (
                <div className="bulk-image" key={src + copy + index} style={{ rotate: (index % 2 === 0 ? -3 : 3) + "deg" }}>
                  <img src={src} alt="" width={400} height={400} loading="lazy" draggable={false} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
