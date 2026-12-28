'use client';

import { motion, type MotionValue } from 'motion/react';

const VIEW_BOX = '0 550 1440 390';
const LAYER_CLASS =
  'pointer-events-none absolute inset-x-0 bottom-0 block h-auto w-full';

type CloudsProps = {
  // 패럴랙스용: 뒤·앞 구름의 세로 이동값 (안 넘기면 고정)
  backY?: MotionValue<string>;
  frontY?: MotionValue<string>;
};

// 히어로·마무리 섹션 아래에 까는 구름 (부모에 relative overflow-hidden 필요)
export default function Clouds({ backY, frontY }: CloudsProps) {
  return (
    <>
      <motion.svg
        viewBox={VIEW_BOX}
        style={{ y: backY }}
        className={LAYER_CLASS}
        aria-hidden
      >
        <path
          fill="#EDF3FE"
          d="M-60 940 L-60 690 A117 117 0 0 1 150 640 A67 67 0 0 1 270 672 A160 160 0 0 1 560 735 A71 71 0 0 1 690 752 A114 114 0 0 1 900 728 A63 63 0 0 1 1010 690 A155 155 0 0 1 1290 625 A117 117 0 0 1 1500 680 L1500 940 Z"
        />
      </motion.svg>
      <motion.svg
        viewBox={VIEW_BOX}
        style={{ y: frontY }}
        className={LAYER_CLASS}
        aria-hidden
      >
        <path
          fill="#DFE9FD"
          d="M-90 940 L-90 790 A99 99 0 0 1 90 752 A130 130 0 0 1 330 775 A67 67 0 0 1 450 808 A157 157 0 0 1 740 830 A76 76 0 0 1 880 815 A136 136 0 0 1 1130 780 A62 62 0 0 1 1240 745 A152 152 0 0 1 1520 765 L1520 940 Z"
        />
      </motion.svg>
    </>
  );
}
