import * as React from "react"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import { cn } from "@/lib/utils"

export type CarouselApi = UseEmblaCarouselType[1]
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0]
type CarouselPlugin = Parameters<typeof useEmblaCarousel>[1]

interface CarouselProps extends React.ComponentProps<"div"> {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  setApi?: (api: CarouselApi) => void
}

const CarouselContext = React.createContext<{ carouselRef: ReturnType<typeof useEmblaCarousel>[0] } | null>(null)

export function Carousel({ opts, plugins, setApi, className, children, ...props }: CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(opts, plugins)
  React.useEffect(() => { if (api && setApi) setApi(api) }, [api, setApi])
  return (
    <CarouselContext.Provider value={{ carouselRef }}>
      <div className={cn("relative", className)} role="region" {...props}>{children}</div>
    </CarouselContext.Provider>
  )
}

export function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) throw new Error("CarouselContent must be used inside Carousel")
  return (
    <div ref={ctx.carouselRef} style={{ overflow: "hidden" }}>
      <div className={className} {...props} />
    </div>
  )
}

export function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" aria-roledescription="slide" className={className} {...props} />
}
