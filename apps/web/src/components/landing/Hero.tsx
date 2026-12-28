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
import Clouds from './Clouds';
import { LogoImi, LogoM, LogoO } from './MoimiLogo';
import ScrollHint from './ScrollHint';
import ShootingStars from './ShootingStars';
import StartButton from './StartButton';

// progress: 히어로 스크롤 진행도 (0: 일반 로고, 1: 캡슐이 다 열림)
function LogoCapsule({ progress }: { progress: MotionValue<number> }) {
  // 로고 o 크기 → 캡슐 크기 (피그마 기준)
  const width = useTransform(progress, [0.05, 0.6], [134, 250]);
  const height = useTransform(progress, [0.05, 0.6], [117, 416]);
  const y = useTransform(progress, [0.05, 0.6], [17, 0]);

  // 로고 o가 사라지면서 캡슐 안 장면이 나타남
  const sceneOpacity = useTransform(progress, [0.05, 0.18], [0, 1]);
  const oOpacity = useTransform(progress, [0.1, 0.25], [1, 0]);

  // 모아가 오른쪽에서 빼꼼 들어와서 살짝 잘린 채로 멈춤
  const moaX = useTransform(progress, [0.5, 0.85], [170, 0]);

  return (
    <div className="flex h-[416px] items-center justify-center gap-[17px] [@media(max-height:800px)]:-my-12 [@media(max-height:800px)]:scale-[0.75]">
      <LogoM className="h-[156px] w-auto shrink-0" />

      <motion.div style={{ width, height, y }} className="relative shrink-0">
        {/* 캡슐 안 장면 */}
        <motion.div
          style={{ opacity: sceneOpacity }}
          className="absolute inset-0 overflow-hidden rounded-[107px] bg-[#EAEFFA]"
        >
          <ShootingStars />
          <div className="absolute -bottom-[138px] left-1/2 h-[210px] w-[560px] -translate-x-1/2 rounded-[50%] bg-[#DEE6F8]" />
          <motion.div
            style={{ x: moaX }}
            className="absolute bottom-[65px] left-[88px]"
          >
            <Image
              src="/images/landing/moa.webp"
              alt=""
              width={900}
              height={900}
              priority
              sizes="200px"
              className="h-[188px] w-auto max-w-none"
            />
          </motion.div>
        </motion.div>

        {/* 닫혀 있을 때 보이는 o */}
        <motion.div
          style={{ opacity: oOpacity }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <LogoO className="h-[117px] w-[134px]" />
        </motion.div>
      </motion.div>

      <LogoImi className="h-[156px] w-auto shrink-0" />
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  // 마우스 휠로 스크롤해도 뚝뚝 끊기지 않게
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  // 구름·문구는 아래로 내려가서 사라지고, 로고는 화면 정가운데로 내려옴
  // 패럴랙스: 가까운 것일수록 빨리 내려감 (문구 > 앞 구름 > 뒤 구름)
  const textY = useTransform(progress, [0, 0.45], ['0vh', '60vh']);
  const frontCloudY = useTransform(progress, [0, 0.7], ['0vh', '60vh']);
  const backCloudY = useTransform(progress, [0, 1], ['0vh', '60vh']);
  // 로고는 화면 정가운데로 내려옴
  const logoY = useTransform(progress, [0.05, 0.6], [0, 90]);
  return (
    // 220vh 중 100vh는 화면, 나머지 120vh만큼 스크롤하는 동안 화면을 고정하고 캡슐을 엶
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-20">
        <Clouds backY={backCloudY} frontY={frontCloudY} />

        <motion.div
          style={{ y: logoY }}
          className="relative z-10 flex flex-1 items-center justify-center"
        >
          <LogoCapsule progress={progress} />
        </motion.div>

        <motion.div
          style={{ y: textY }}
          className="relative z-10 mx-auto flex w-full max-w-[1248px] items-end justify-between px-6 pb-52"
        >
          <h1 className="text-[44px] leading-[1.45] font-bold tracking-[-0.03em] text-[#2C2C2C]">
            팀플의 시작부터 끝까지
            <br />
            이제 <span className="text-[#4B94F5]">모이미</span> 하나로
          </h1>

          <div className="flex flex-col items-end gap-6 text-right">
            <p className="text-[24px] leading-[1.6] font-semibold tracking-[-0.02em] text-[#5B6470]">
              팀원 구하기부터
              <br />
              회의 시간 맞추기, 공지 남기기까지
            </p>
          </div>
        </motion.div>

        <ScrollHint targetId="problem" />
      </div>
    </section>
  );
}
