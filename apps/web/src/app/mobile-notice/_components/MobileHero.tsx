'use client';

import { useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowDown } from 'lucide-react';
import Clouds from '@/components/landing/Clouds';
import { LogoImi, LogoM, LogoO } from '@/components/landing/MoimiLogo';
import ShootingStars from '@/components/landing/ShootingStars';

const u = (n: number) => `calc(var(--u) * ${n})`;

const START_SCALE = 0.95;

function LogoCapsule({ progress }: { progress: MotionValue<number> }) {
  const useOpen = (from: number, to: number) =>
    useTransform(progress, (p) => {
      const t = Math.min(Math.max((p - 0.05) / 0.55, 0), 1);
      return u(from + (to - from) * t);
    });
  const width = useOpen(62.5, 190);
  const height = useOpen(54.6, 316);
  const y = useOpen(8, 0);

  const scale = useTransform(
    progress,
    [0, 0.05, 0.6, 1],
    [START_SCALE, START_SCALE, 0.78, 0.78]
  );

  const sceneOpacity = useTransform(progress, [0, 0.05, 0.18, 1], [0, 0, 1, 1]);
  const oOpacity = useTransform(progress, [0, 0.1, 0.25, 1], [1, 1, 0, 0]);
  const moaX = useTransform(progress, [0, 0.5, 0.85, 1], [140, 140, 0, 0]);

  return (
    <motion.div
      style={{ scale, gap: u(6.7) }}
      className="flex items-center justify-center"
    >
      <div className="shrink-0" style={{ width: u(93) }}>
        <LogoM className="block h-auto w-full" />
      </div>

      <motion.div style={{ width, height, y }} className="relative shrink-0">
        <motion.div
          style={{ opacity: sceneOpacity, borderRadius: u(81) }}
          className="absolute inset-0 overflow-hidden bg-[#EAEFFA]"
        >
          <ShootingStars />
          <div
            className="absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-[#DEE6F8]"
            style={{ bottom: u(-105), width: u(425), height: u(160) }}
          />
          <motion.div
            className="absolute"
            style={{ x: moaX, left: u(64), bottom: u(49), width: u(146) }}
          >
            <Image
              src="/images/landing/moa.webp"
              alt=""
              width={890}
              height={900}
              priority
              sizes="180px"
              className="h-auto w-full"
            />
          </motion.div>
        </motion.div>

        <motion.div
          style={{ opacity: oOpacity }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="shrink-0" style={{ width: u(62.5) }}>
            <LogoO className="block h-auto w-full" />
          </div>
        </motion.div>
      </motion.div>

      <div className="shrink-0" style={{ width: u(173) }}>
        <LogoImi className="block h-auto w-full" />
      </div>
    </motion.div>
  );
}

export default function MobileHero({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    target: ref,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  const textY = useTransform(progress, [0, 0.45], ['0cqh', '60cqh']);
  const frontCloudY = useTransform(progress, [0, 0.7], ['0cqh', '60cqh']);
  const backCloudY = useTransform(progress, [0, 1], ['0cqh', '60cqh']);

  const logoTop = useTransform(
    progress,
    [0, 0.05, 0.6, 1],
    ['32%', '32%', '50%', '50%']
  );
  const hintOpacity = useTransform(progress, [0, 0.03, 0.15, 1], [1, 1, 0, 0]);

  return (
    <section
      ref={ref}
      className="relative h-[220cqh]"
      style={{ '--u': 'calc(min(100cqw, 480px) / 390)' } as React.CSSProperties}
    >
      <div className="sticky top-0 h-[100cqh] overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 w-[1100px] -translate-x-1/2">
          <Clouds backY={backCloudY} frontY={frontCloudY} />
        </div>

        <motion.div
          style={{ top: logoTop }}
          className="absolute inset-x-0 flex -translate-y-1/2 justify-center"
        >
          <LogoCapsule progress={progress} />
        </motion.div>

        <motion.div
          style={{ y: textY }}
          className="absolute inset-x-0 bottom-[14cqh] mx-auto max-w-[480px] px-6 text-center"
        >
          <h1 className="mt-4 text-[30px] leading-[1.4] font-bold tracking-[-0.03em] text-[#2C2C2C]">
            팀플의 시작부터 끝까지
            <br />
            이제 <span className="text-[#4B94F5]">모이미</span> 하나로
          </h1>
          <p className="mt-6 text-[16px] leading-[1.6] font-semibold tracking-[-0.02em] text-[#5B6470]">
            팀원 구하기부터
            <br />
            회의 시간 맞추기, 공지 남기기까지
          </p>
        </motion.div>

        <motion.p
          style={{ opacity: hintOpacity }}
          className="absolute inset-x-0 bottom-[4cqh] flex items-center justify-center gap-2 text-[12px] font-medium text-[#8A93A3]"
        >
          스크롤해서 확인하세요
          <ArrowDown size={14} className="animate-bounce" aria-hidden />
        </motion.p>
      </div>
    </section>
  );
}
