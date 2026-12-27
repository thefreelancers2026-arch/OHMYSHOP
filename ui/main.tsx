import Footer from "@/components/ui/beam-wordmark-footer"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import "./styles.css"
import { products as localProducts, type Product } from "./products"

declare global {
  interface Window {
    OHMYSHOP_CONFIG?: {
      brandName?: string
      whatsappNumber?: string
      businessEmail?: string
      supabaseUrl?: string
      supabasePublishableKey?: string
      catalogSource?: string
      catalogEndpoint?: string
      requestsEndpoint?: string
      reviewsEndpoint?: string
      feedbackEndpoint?: string
    }
    OHMYSHOP_CATALOG?: {
      products: Product[]
      ready: Promise<void>
    }
  }
}

function mountSections() {
  const jobs = new Map<Element, () => Promise<void>>()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      const job = jobs.get(entry.target)
      jobs.delete(entry.target)
      const footerFallback = entry.target.id === "footer-root"
        ? [...entry.target.childNodes].map(n => n.cloneNode(true))
        : null
      entry.target.setAttribute("aria-busy", "true")
      job?.().then(() => {
        entry.target.setAttribute("aria-busy", "false")
      }).catch(() => {
        entry.target.setAttribute("aria-busy", "false")
        if (footerFallback) { entry.target.replaceChildren(...footerFallback); return }
        const message = document.createElement("div")
        message.className = "section-load-error"
        message.textContent = "This section couldn't load."
        const retry = document.createElement("button")
        retry.type = "button"
        retry.textContent = "Reload"
        retry.onclick = () => location.reload()
        message.append(retry)
        entry.target.replaceChildren(message)
      })
    }
  }, { rootMargin: "550px" })

  const near = (id: string, job: (el: HTMLElement) => Promise<void>) => {
    const el = document.getElementById(id)
    if (el) { jobs.set(el, () => job(el)); observer.observe(el) }
  }

  const getCatalogue = async () => {
    if (!window.OHMYSHOP_CATALOG) {
      await new Promise<void>(resolve => {
        const timer = setTimeout(resolve, 6000)
        window.addEventListener("ohmyshop:catalog-initialized", () => { clearTimeout(timer); resolve() }, { once: true })
      })
    }
    await window.OHMYSHOP_CATALOG?.ready
    return window.OHMYSHOP_CATALOG?.products ?? localProducts
  }

  near("product-showcase-root", async el => {
    const [{ ProductShowcase }, products] = await Promise.all([
      import("@/components/ui/product-showcase"),
      getCatalogue()
    ])
    flushSync(() => createRoot(el).render(<ProductShowcase products={products} />))
  })

  near("bulk-order-root", async el => {
    const [{ AnimatedMarqueeHero }, products] = await Promise.all([
      import("@/components/ui/hero-3"),
      getCatalogue()
    ])
    const thumbs = products.filter(p => p.status === "published").map(p => p.thumbnail || p.image)
    flushSync(() =>
      createRoot(el).render(
        <AnimatedMarqueeHero
          title={<>Wrapped with care.<br />Curated for your moment.</>}
          description="Bridal trousseaus, bridesmaid boxes, festive return gifts, or a personal stack — tell us your occasion and we’ll put together an edit just for you."
          ctaText="Start a curation"
          images={thumbs}
        />
      )
    )
  })

  near("testimonials-root", async el => {
    const [{ LiveReviews }, { FeedbackForm }] = await Promise.all([
      import("@/components/ui/live-reviews"),
      import("@/components/ui/feedback-form")
    ])
    flushSync(() =>
      createRoot(el).render(
        <>
          <LiveReviews endpoint={window.OHMYSHOP_CONFIG?.reviewsEndpoint} />
          <FeedbackForm endpoint={window.OHMYSHOP_CONFIG?.feedbackEndpoint} />
        </>
      )
    )
  })

  near("footer-root", async el => {
    flushSync(() => createRoot(el).render(<Footer />))
  })
}

if (document.readyState !== "loading") mountSections()
else document.addEventListener("DOMContentLoaded", mountSections, { once: true })
