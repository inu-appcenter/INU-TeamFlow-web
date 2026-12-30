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

function LogoCapsule({ progress }: { progress: MotionValue<number> }) {
  const width = useTransform(progress, [0.05, 0.6], [134, 250]);
  const height = useTransform(progress, [0.05, 0.6], [117, 416]);
  const y = useTransform(progress, [0.05, 0.6], [17, 0]);

  const sceneOpacity = useTransform(progress, [0.05, 0.18], [0, 1]);
  const oOpacity = useTransform(progress, [0.1, 0.25], [1, 0]);

  const moaX = useTransform(progress, [0.5, 0.85], [170, 0]);

  return (
    <div className="flex h-[416px] items-center justify-center gap-[17px] [@media(max-height:800px)]:-my-12 [@media(max-height:800px)]:scale-[0.75]">
      <LogoM className="h-[156px] w-auto shrink-0" />

      <motion.div style={{ width, height, y }} className="relative shrink-0">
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

  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  const textY = useTransform(progress, [0, 0.45], ['0vh', '60vh']);
  const frontCloudY = useTransform(progress, [0, 0.7], ['0vh', '60vh']);
  const backCloudY = useTransform(progress, [0, 1], ['0vh', '60vh']);

  const logoY = useTransform(progress, [0.05, 0.6], [0, 90]);
  return (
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
