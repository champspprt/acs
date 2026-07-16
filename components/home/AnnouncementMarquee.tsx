'use client'

import { motion } from 'framer-motion'

export default function AnnouncementMarquee() {
  const items = [
    "Nationwide Delivery",
    "1-of-1 Curated Archives",
    "Sustainable Circular Movement",
    "Fast WhatsApp Checkout",
    "Authentic Vintage & Designer Garments"
  ]

  // Create the scrolling text line
  const textLine = " • " + items.join(" • ") + " "

  return (
    <div className="w-full bg-foreground text-background py-3 sm:py-3.5 overflow-hidden border-y border-border/10 select-none">
      <div className="flex whitespace-nowrap overflow-hidden">
        <motion.div
          className="flex whitespace-nowrap text-[9px] sm:text-[10px] font-black uppercase tracking-[0.22em]"
          animate={{ x: [0, "-50%"] }}
          transition={{
            ease: "linear",
            duration: 30,
            repeat: Infinity,
          }}
        >
          <span className="pr-2">{textLine}{textLine}{textLine}{textLine}</span>
          <span className="pr-2">{textLine}{textLine}{textLine}{textLine}</span>
        </motion.div>
      </div>
    </div>
  )
}
