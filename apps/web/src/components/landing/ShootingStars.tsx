'use client';

import { motion, useReducedMotion } from 'motion/react';

// top/left: 시작 위치, length: 꼬리 길이(px), delay·rest: 시작 시점·쉬는 시간(초)
const STARS = [
  { top: '4%', left: '34%', length: 180, delay: 0.4, rest: 5.2 },
  { top: '-4%', left: '62%', length: 240, delay: 2.1, rest: 6.4 },
  { top: '14%', left: '88%', length: 200, delay: 3.4, rest: 5.6 },
  { top: '26%', left: '22%', length: 140, delay: 4.8, rest: 7 },
  { top: '6%', left: '102%', length: 220, delay: 6, rest: 6 },
];

export default function ShootingStars() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {STARS.map((star) => (
        // 바깥에서 기울이고, 안에서 기울어진 방향으로 직선 이동 (오른쪽 위 → 왼쪽 아래)
        <div
          key={star.left}
          className="absolute rotate-[-35deg]"
          style={{ top: star.top, left: star.left }}
        >
          <motion.div
            initial={{ x: 0, opacity: 0 }}
            animate={{ x: -520, opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.5,
              delay: star.delay,
              repeat: Infinity,
              repeatDelay: star.rest,
              ease: 'easeOut',
              opacity: {
                duration: 1.5,
                times: [0, 0.15, 0.55, 1],
                delay: star.delay,
                repeat: Infinity,
                repeatDelay: star.rest,
              },
            }}
            className="relative h-[3px] rounded-full bg-linear-to-r from-[#7FAEF7] to-transparent"
            style={{ width: star.length }}
          >
            {/* 별 머리 */}
            <span className="absolute top-1/2 -left-1 h-2 w-2 -translate-y-1/2 rounded-full bg-[#7FAEF7]" />
          </motion.div>
        </div>
      ))}
    </div>
  );
}
