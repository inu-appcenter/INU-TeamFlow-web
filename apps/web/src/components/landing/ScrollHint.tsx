'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';

export default function ScrollHint({ targetId }: { targetId: string }) {
  const { scrollY } = useScroll();
  // 스크롤을 시작하면 바로 사라짐
  const opacity = useTransform(scrollY, [0, 40, 200], [1, 1, 0]);

  const handleClick = () => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.div
      style={{ opacity }}
      className="absolute bottom-12 left-1/2 z-10 -translate-x-1/2"
    >
      <motion.button
        type="button"
        onClick={handleClick}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.6 }}
        className="flex cursor-pointer items-center gap-3 text-[12px] font-medium whitespace-nowrap text-[#AEB5C3] transition-colors duration-300"
      >
        스크롤해서 확인하세요
        <span className="relative inline-flex h-4 w-4 overflow-hidden">
          <motion.span
            animate={{ y: [-16, 0, 0, 16], opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 2,
              times: [0, 0.35, 0.65, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="inline-flex"
          >
            <ArrowDown size={16} strokeWidth={2} />
          </motion.span>
        </span>
      </motion.button>
    </motion.div>
  );
}
