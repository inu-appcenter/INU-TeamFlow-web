'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '@/components/landing/FaqSection';

// 시간표 배경에서 색칠할 칸 (1칸 = 화면 폭의 1/5 x 72px)
const CELLS = [
  { x: 0, y: 1, color: '#DDF5DD' },
  { x: 4, y: 1, color: '#F6E1F5' },
  { x: 0, y: 8, color: '#FFF0C8' },
  { x: 4, y: 8, color: '#DCE6FA' },
];

export default function MobileFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="relative overflow-hidden pt-48 pb-48">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(#E6ECF5_1px,transparent_1px),linear-gradient(90deg,#E6ECF5_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,transparent,black_160px,black_calc(100%-160px),transparent)]"
        style={{ backgroundSize: '100% 72px, 20cqw 100%' }}
      >
        {CELLS.map((cell) => (
          <span
            key={`${cell.x}-${cell.y}`}
            className="absolute h-[62px] rounded-xl"
            style={{
              left: `calc(${cell.x * 20}cqw + 5px)`,
              top: cell.y * 72 + 5,
              width: 'calc(20cqw - 10px)',
              backgroundColor: cell.color,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-[480px] px-6">
        <h2 className="mb-6 text-[26px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
          자주 묻는 질문
        </h2>

        <ul>
          {FAQS.map((faq, i) => {
            const open = openIndex === i;

            return (
              <li key={faq.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpenIndex(open ? null : i)}
                  className="flex w-full items-center justify-between gap-3 py-4 text-left text-[17px] font-semibold tracking-[-0.02em] text-[#2C2C2C]"
                >
                  {faq.q}
                  <ChevronDown
                    size={20}
                    className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="mb-2 rounded-2xl bg-white px-5 py-4 text-[15px] leading-[1.6] break-keep text-[#5B6470]">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
