'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  BouncingDots,
  ChatMessage,
  FILL,
  isFirstOfGroup,
  MESSAGES,
  PainChar,
  PAINS,
  unreadCount,
  useSteppedUnread,
} from '@/components/landing/ProblemSection';

const CHAT_TOP = 176;
const RADIUS = 150;

function PainLine({
  progress,
  index,
}: {
  progress: MotionValue<number>;
  index: number;
}) {
  const { at, lead, text } = PAINS[index];
  const nextAt = PAINS[index + 1]?.at;

  const visibility = (p: number) => {
    const fadeIn = at === 0 ? 1 : (p - at) / 0.03;
    const fadeOut = nextAt === undefined ? 1 : (nextAt - p) / 0.03;
    return Math.min(Math.max(Math.min(fadeIn, fadeOut), 0), 1);
  };
  const opacity = useTransform(progress, visibility);
  const y = useTransform(progress, (p) => {
    const hidden = 1 - visibility(p);
    return p < at + FILL ? hidden * 16 : hidden * -16;
  });

  const chars = [...text];
  const step = FILL / chars.length;

  return (
    <motion.li
      style={{ opacity, y }}
      className="absolute inset-x-0 top-0 text-[clamp(19px,6.1cqw,27px)] leading-[1.4] font-bold tracking-[-0.03em] text-[#2C2C2C]"
    >
      {lead}
      <br />

      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {chars.map((char, i) => (
          <PainChar
            key={i}
            progress={progress}
            start={at + step * i}
            end={at + step * (i + 1)}
            char={char}
          />
        ))}
      </span>
    </motion.li>
  );
}

function ChatPanel({
  progress,
  ending,
}: {
  progress: MotionValue<number>;
  ending: MotionValue<number>;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [bottoms, setBottoms] = useState<number[]>([]);
  const [count, setCount] = useState(0);
  const [targetUnread, setTargetUnread] = useState(3);
  const unread = useSteppedUnread(targetUnread);

  useLayoutEffect(() => {
    const items = [...(listRef.current?.children ?? [])] as HTMLElement[];
    setBottoms(items.map((el) => el.offsetTop + el.offsetHeight));
  }, []);

  useMotionValueEvent(progress, 'change', (p) => {
    setCount(MESSAGES.filter((m) => p >= m.at - 0.008).length);
    setTargetUnread(unreadCount(p));
  });

  const y = useTransform(progress, (p) => {
    if (bottoms.length === 0) return 0;
    const points = [MESSAGES[0].at - 0.04, ...MESSAGES.map((m) => m.at)];
    const offsets = [0, ...bottoms];
    const next = points.findIndex((point) => p < point);
    if (next === 0) return 0;
    if (next === -1) return -offsets[offsets.length - 1];
    const ratio = (p - points[next - 1]) / (points[next] - points[next - 1]);
    return -(offsets[next - 1] + (offsets[next] - offsets[next - 1]) * ratio);
  });

  const waitingOpacity = useTransform(
    progress,
    [0, 0.14, 0.18, 1],
    [1, 1, 0, 0]
  );

  const clipPath = useTransform(ending, (e) => {
    const t = Math.min(e / 0.55, 1);
    const toCircle = `${50 * t}% - ${RADIUS * t}px`;
    const topRadius = 28 + (RADIUS - 28) * t;
    return `inset(calc(${toCircle} + ${CHAT_TOP * (1 - t)}px) calc(${toCircle} + ${16 * (1 - t)}px) calc(${toCircle}) round ${topRadius}px ${topRadius}px ${RADIUS * t}px ${RADIUS * t}px)`;
  });
  const backgroundColor = useTransform(
    ending,
    [0, 0.15, 0.55, 1],
    ['#B3CFE2', '#B3CFE2', '#DCE4F8', '#DCE4F8']
  );
  const chatOpacity = useTransform(ending, [0, 0.35, 1], [1, 0, 0]);
  const filter = useTransform(ending, (e) => {
    const t = Math.min(Math.max((e - 0.3) / 0.35, 0), 1);
    return t === 0 ? 'none' : `blur(${28 * t}px)`;
  });

  return (
    <motion.div aria-hidden style={{ filter }} className="absolute inset-0">
      <motion.div
        style={{ clipPath, backgroundColor }}
        className="relative h-full overflow-hidden"
      >
        <motion.div
          style={{
            opacity: waitingOpacity,
            top: `calc(50% + ${CHAT_TOP / 2}px)`,
          }}
          className="absolute inset-x-0 -translate-y-1/2 text-center"
        >
          <BouncingDots />
          <p className="mt-5 text-[17px] font-semibold text-[#4A6478]">
            팀원 구해야 하는데
          </p>
        </motion.div>

        <motion.div
          ref={listRef}
          style={{ y, opacity: chatOpacity }}
          className="absolute inset-x-0 top-[calc(100%-28px)] flex flex-col px-8"
        >
          {MESSAGES.map((message, i) => (
            <motion.div
              key={message.at}
              initial={false}
              animate={
                i < count
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.7 }
              }
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={`${isFirstOfGroup(i) ? 'pt-5' : 'pt-2'} ${
                'from' in message ? 'origin-bottom-left' : 'origin-bottom-right'
              }`}
            >
              <ChatMessage
                message={message}
                unread={i < count ? unread : 3}
                isFirst={isFirstOfGroup(i)}
              />
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function MobileProblem({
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

  const progress = useTransform(scrollYProgress, (p) => Math.min(p / 0.7, 1));
  const ending = useTransform(scrollYProgress, (p) =>
    Math.max((p - 0.7) / 0.3, 0)
  );

  const textOpacity = useTransform(ending, [0, 0.3, 1], [1, 0, 0]);
  const textY = useTransform(ending, [0, 0.3, 1], [0, -60, -60]);

  const titleOpacity = useTransform(ending, [0, 0.5, 0.7, 1], [0, 0, 1, 1]);
  const titleY = useTransform(ending, [0, 0.5, 0.7, 1], [30, 30, 0, 0]);
  const underline = useTransform(ending, [0, 0.66, 0.82, 1], [0, 0, 1, 1]);

  return (
    <section ref={ref} className="relative h-[700cqh]">
      <div className="sticky top-0 mx-auto h-[100cqh] max-w-[480px] overflow-hidden">
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="absolute inset-x-0 top-0 px-6 pt-14"
        >
          <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#7C8590]">
            팀플, 시작도 전에 지친 적 있죠?
          </h2>
          <ul className="relative mt-3">
            {PAINS.map((pain, i) => (
              <PainLine key={pain.lead} progress={progress} index={i} />
            ))}
          </ul>
        </motion.div>

        <ChatPanel progress={progress} ending={ending} />

        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <h2 className="relative text-[34px] leading-[1.3] font-bold tracking-[-0.03em] text-[#2C2C2C]">
            <span className="absolute inset-x-0 bottom-full mb-8 text-center text-[18px] font-semibold text-[#7C8590]">
              흩어진 팀플
            </span>
            이제{' '}
            <span className="relative inline-block text-[#4B94F5]">
              모이미
              <motion.span
                aria-hidden
                style={{ scaleX: underline }}
                className="absolute inset-x-0 -bottom-0.5 h-[3px] origin-left rounded-full bg-[#4B94F5]"
              />
            </span>{' '}
            하나로
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
