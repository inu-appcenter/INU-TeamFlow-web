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
import MoimiLogo, {
  LogoImi,
  LogoM,
  LogoO,
} from '@/components/landing/MoimiLogo';
import ShootingStars from '@/components/landing/ShootingStars';

// 390px 화면 기준 크기를 실제 화면 폭에 맞게 늘리고 줄임 (--u는 아래 section에서 지정)
const u = (n: number) => `calc(var(--u) * ${n})`;

// progress: 히어로 스크롤 진행도 (0: 일반 로고, 1: 캡슐이 다 열림)
function LogoCapsule({ progress }: { progress: MotionValue<number> }) {
  // 0.05 ~ 0.6 구간에서 from → to
  const useOpen = (from: number, to: number) =>
    useTransform(progress, (p) => {
      const t = Math.min(Math.max((p - 0.05) / 0.55, 0), 1);
      return u(from + (to - from) * t);
    });
  const width = useOpen(62.5, 190);
  const height = useOpen(54.6, 316);
  const y = useOpen(8, 0);

  // 처음엔 85% 크기, 캡슐이 열리면서 살짝 작아짐
  const scale = useTransform(
    progress,
    [0, 0.05, 0.6, 1],
    [0.85, 0.85, 0.78, 0.78]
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
        {/* 캡슐 안 장면 */}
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

        {/* 닫혀 있을 때 보이는 o */}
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

  // 패럴랙스: 가까운 것일수록 빨리 내려감 (문구 > 앞 구름 > 뒤 구름)
  const textY = useTransform(progress, [0, 0.45], ['0cqh', '60cqh']);
  const frontCloudY = useTransform(progress, [0, 0.7], ['0cqh', '60cqh']);
  const backCloudY = useTransform(progress, [0, 1], ['0cqh', '60cqh']);
  // 로고는 화면 정가운데로 내려옴
  const logoTop = useTransform(
    progress,
    [0, 0.05, 0.6, 1],
    ['36%', '36%', '50%', '50%']
  );
  const hintOpacity = useTransform(progress, [0, 0.03, 0.15, 1], [1, 1, 0, 0]);

  return (
    <section
      ref={ref}
      className="relative h-[220cqh]"
      style={{ '--u': 'calc(min(100cqw, 480px) / 390)' } as React.CSSProperties}
    >
      <div className="sticky top-0 h-[100cqh] overflow-hidden">
        {/* 구름은 웹과 같은 그림을 화면보다 넓게 깔아서 크게 보이게 함 */}
        <div className="absolute inset-y-0 left-1/2 w-[1100px] -translate-x-1/2">
          <Clouds backY={backCloudY} frontY={frontCloudY} />
        </div>

        <header className="absolute inset-x-0 top-0 flex h-16 items-center px-6">
          <MoimiLogo className="h-[20px] w-auto" />
        </header>

        <motion.div
          style={{ top: logoTop }}
          className="absolute inset-x-0 flex -translate-y-1/2 justify-center"
        >
          <LogoCapsule progress={progress} />
        </motion.div>

        <motion.div
          style={{ y: textY }}
          className="absolute inset-x-0 bottom-[14cqh] mx-auto max-w-[480px] px-6"
        >
          <h1 className="text-[30px] leading-[1.4] font-bold tracking-[-0.03em] text-[#2C2C2C]">
            팀플의 시작부터 끝까지
            <br />
            이제 <span className="text-[#4B94F5]">모이미</span> 하나로
          </h1>
          <p className="mt-4 text-[16px] leading-[1.6] font-semibold tracking-[-0.02em] text-[#5B6470]">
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
