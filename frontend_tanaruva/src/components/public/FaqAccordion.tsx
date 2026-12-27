"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import {
  DrawRuleLine,
  PUBLIC_EASE,
  PUBLIC_EASE_OUT,
} from "@/components/motion/PublicMotion";
import { FAQ_BERANDA } from "@/lib/public-data";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = React.useState<number>(0);

  return (
    <div className="flex flex-col rounded-[24px] bg-surface p-6 shadow-card sm:p-8">
      {FAQ_BERANDA.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.tanya} className="flex flex-col">
            {idx > 0 ? <DrawRuleLine index={idx} /> : null}
            <div
              className={
                idx === 0
                  ? "pb-4"
                  : idx === FAQ_BERANDA.length - 1
                    ? "pt-4"
                    : "py-4"
              }
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex min-h-11 w-full items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="text-base font-bold leading-snug text-ink">
                  {item.tanya}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.42, ease: PUBLIC_EASE }}
                  className={[
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300",
                    isOpen
                      ? "bg-ink text-surface"
                      : "bg-surface-soft text-ink",
                  ].join(" ")}
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              </button>

              <div
                className={[
                  "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.7,0,0.2,1)]",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                ].join(" ")}
              >
                <div className="min-h-0 overflow-hidden">
                  <motion.p
                    initial={false}
                    animate={{
                      opacity: isOpen ? 1 : 0,
                      y: isOpen ? 0 : -8,
                    }}
                    transition={{ duration: 0.36, ease: PUBLIC_EASE_OUT }}
                    className="pt-2 pb-1 text-sm leading-relaxed text-ink-muted"
                  >
                    {item.jawab}
                  </motion.p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
