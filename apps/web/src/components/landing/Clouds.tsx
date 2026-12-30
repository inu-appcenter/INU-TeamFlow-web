'use client';

import { motion, type MotionValue } from 'motion/react';

const BACK = {
  color: '#EDF3FE',
  start: -60,
  width: 1560,
  seconds: 160,
  d: 'M-60 940 L-60 690 A117 117 0 0 1 150 640 A67 67 0 0 1 270 672 A160 160 0 0 1 560 735 A71 71 0 0 1 690 752 A114 114 0 0 1 900 728 A63 63 0 0 1 1010 690 A155 155 0 0 1 1290 625 A117 117 0 0 1 1500 690 L1500 940 Z',
};
const FRONT = {
  color: '#DFE9FD',
  start: -90,
  width: 1610,
  seconds: 100,
  d: 'M-90 940 L-90 790 A99 99 0 0 1 90 752 A130 130 0 0 1 330 775 A67 67 0 0 1 450 808 A157 157 0 0 1 740 830 A76 76 0 0 1 880 815 A136 136 0 0 1 1130 780 A62 62 0 0 1 1240 745 A152 152 0 0 1 1520 790 L1520 940 Z',
};

function CloudLayer({
  cloud,
  y,
}: {
  cloud: typeof BACK;
  y?: MotionValue<string>;
}) {
  return (
    <motion.div
      aria-hidden
      style={{ y }}
      className="pointer-events-none absolute inset-x-0 bottom-0"
    >
      <motion.svg
        viewBox={`${cloud.start} 550 ${cloud.width * 2} 390`}
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: cloud.seconds,
          ease: 'linear',
          repeat: Infinity,
        }}
        className="block h-auto max-w-none"

        style={{ width: `${((cloud.width * 2) / 1440) * 100}%` }}
      >
        <path d={cloud.d} fill={cloud.color} />
        <path
          d={cloud.d}
          fill={cloud.color}
          transform={`translate(${cloud.width} 0)`}
        />
      </motion.svg>
    </motion.div>
  );
}

type CloudsProps = {
  backY?: MotionValue<string>;
  frontY?: MotionValue<string>;
};

export default function Clouds({ backY, frontY }: CloudsProps) {
  return (
    <>
      <CloudLayer cloud={BACK} y={backY} />
      <CloudLayer cloud={FRONT} y={frontY} />
    </>
  );
}
