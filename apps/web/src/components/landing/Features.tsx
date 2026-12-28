'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'motion/react';

const IMAGE_DIR = '/images/landing/showcase';

type Shot = { src: string; alt: string; width: number; height: number };

function BrowserFrame({ shot }: { shot: Shot }) {
  return (
    <div className="overflow-hidden rounded-2xl border-[0.5px] border-[#D6DDE5]/60 bg-white shadow-[0_24px_60px_-24px_rgba(44,44,44,0.28)]">
      <div className="flex items-center gap-2 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <div className="ml-3 flex-1 rounded-full bg-[#F0F2F5] px-4 py-1 text-xs text-[#7C8590]">
          moimi.inuappcenter.kr
        </div>
      </div>
      <Image
        src={`${IMAGE_DIR}/${shot.src}`}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        sizes="720px"
        className="block h-auto w-full"
      />
    </div>
  );
}

// 스크롤 리빌: 화면 아래에서 들어와 가운데쯤 올 때까지 스크롤한 만큼 나타남
function FeatureRow({
  label,
  title,
  reverse = false,
  children,
}: {
  label: string;
  title: React.ReactNode;
  reverse?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.95', 'center 0.55'],
  });

  // 화면 → 라벨 → 제목 순서로 나타남
  const imageOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0, 1, 1]);
  const imageY = useTransform(scrollYProgress, [0, 0.8, 1], [140, 0, 0]);
  const imageScale = useTransform(scrollYProgress, [0, 0.8, 1], [0.88, 1, 1]);

  // 글자는 자기가 있는 쪽 바깥에서 들어옴
  const from = reverse ? 80 : -80;
  const labelOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    [0, 0, 1, 1]
  );
  const labelX = useTransform(
    scrollYProgress,
    [0, 0.35, 0.65, 1],
    [from, from, 0, 0]
  );
  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 0.9, 1],
    [0, 0, 1, 1]
  );
  const titleX = useTransform(
    scrollYProgress,
    [0, 0.5, 0.9, 1],
    [from, from, 0, 0]
  );

  return (
    <div
      ref={ref}
      className={`flex items-center justify-between gap-16 ${reverse ? 'flex-row-reverse text-right' : ''}`}
    >
      <div className="shrink-0">
        <motion.p
          style={{ opacity: labelOpacity, x: labelX }}
          className="text-xl font-semibold text-[#7C8590]"
        >
          {label}
        </motion.p>
        <motion.h3
          style={{ opacity: titleOpacity, x: titleX }}
          className="mt-5 text-[40px] leading-[1.35] font-bold tracking-[-0.03em] text-[#2C2C2C]"
        >
          {title}
        </motion.h3>
      </div>
      <motion.div
        style={{ opacity: imageOpacity, y: imageY, scale: imageScale }}
        className="w-[720px] shrink-0 text-left"
      >
        {children}
      </motion.div>
    </div>
  );
}

// 투표로 정한 시간이 캘린더로 이어지는 느낌으로 겹침
function VoteAndCalendar() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.6', 'center 0.5'],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [0, 1, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [80, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [100, 0]);

  return (
    <div ref={ref} className="relative pb-[200px]">
      <div className="w-[540px]">
        <BrowserFrame
          shot={{
            src: 'vote.png',
            alt: '팀원들이 가능한 시간을 표시한 투표 화면',
            width: 1050,
            height: 880,
          }}
        />
      </div>
      <motion.div
        style={{ opacity, x, y }}
        className="absolute right-0 bottom-0 w-[500px]"
      >
        <BrowserFrame
          shot={{
            src: 'schedule.png',
            alt: '팀 일정이 표시된 캘린더 화면',
            width: 1000,
            height: 705,
          }}
        />
      </motion.div>
    </div>
  );
}

export default function Features({ id }: { id?: string }) {
  return (
    <section
      id={id}
      className="mx-auto flex max-w-[1248px] scroll-mt-10 flex-col gap-52 px-6 py-32"
    >
      <FeatureRow
        label="모집 게시판"
        title={
          <>
            같이 할 사람,
            <br />
            여기서 바로
          </>
        }
      >
        <BrowserFrame
          shot={{
            src: 'recruit.png',
            alt: '공모전, 스터디, 동아리 팀원을 모집하는 게시판 화면',
            width: 1100,
            height: 690,
          }}
        />
      </FeatureRow>

      <FeatureRow
        reverse
        label="투표 · 캘린더"
        title={
          <>
            “언제 돼요?”는
            <br />한 번이면 끝
          </>
        }
      >
        <VoteAndCalendar />
      </FeatureRow>

      <FeatureRow
        label="팀 공지"
        title={
          <>
            공지는
            <br />
            묻히지 않게
            <br />
            따로 바로
          </>
        }
      >
        <BrowserFrame
          shot={{
            src: 'notice.png',
            alt: '읽지 않은 공지 수가 표시된 팀 공지 화면',
            width: 985,
            height: 750,
          }}
        />
      </FeatureRow>

      <FeatureRow
        reverse
        label="채팅"
        title={
          <>
            실시간 채팅도
            <br />한 번에
          </>
        }
      >
        <BrowserFrame
          shot={{
            src: 'chat.png',
            alt: '팀원들과 대화하는 채팅 화면',
            width: 983,
            height: 769,
          }}
        />
      </FeatureRow>
    </section>
  );
}
