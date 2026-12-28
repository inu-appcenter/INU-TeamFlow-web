'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ChevronRight } from 'lucide-react';
import FadeIn from './FadeIn';

// at: 스크롤 진행도(0~1)가 이 값을 넘으면 나타남
export const PAINS = [
  { at: 0, lead: '팀원은', text: '에타에 글 올리고 하루 종일 기다리고' },
  { at: 0.2, lead: '일정은', text: '“다들 언제 돼요?”만 세 번째' },
  { at: 0.46, lead: '공지는', text: '어제 올렸는데 벌써 안 보이고' },
  { at: 0.76, lead: '단톡방은', text: '다 읽었는데 답이 없고' },
];

// 한 문장이 첫 글자부터 끝 글자까지 다 칠해지는 데 걸리는 스크롤 구간
export const FILL = 0.14;

const COLORS = { a: '#DDF5DD', b: '#F6E1F5', c: '#FFF0C8' } as const;

type Message = { at: number } & (
  | { type: 'notice' }
  | { type: 'me'; text: string; unread?: boolean }
  | { type: 'other'; from: keyof typeof COLORS; text: string }
  // 멘트 없는 말풍선
  | { type: 'blank'; from: keyof typeof COLORS; width: number }
);

export const MESSAGES: Message[] = [
  { at: 0.21, type: 'me', text: '다들 언제 돼요?' },
  { at: 0.25, type: 'other', from: 'a', text: '저 화목이요' },
  { at: 0.28, type: 'other', from: 'b', text: '저는 화목 안 돼요' },
  { at: 0.31, type: 'me', text: '그럼 언제 돼요?' },
  { at: 0.35, type: 'other', from: 'c', text: '전 주말만 돼요' },
  { at: 0.39, type: 'me', text: '그래서 다들 언제 돼요…?' },

  { at: 0.46, type: 'notice' },
  { at: 0.5, type: 'blank', from: 'b', width: 120 },
  { at: 0.512, type: 'blank', from: 'b', width: 185 },
  { at: 0.524, type: 'blank', from: 'b', width: 96 },
  { at: 0.536, type: 'blank', from: 'c', width: 120 },
  { at: 0.548, type: 'blank', from: 'a', width: 210 },
  { at: 0.56, type: 'blank', from: 'a', width: 140 },
  { at: 0.572, type: 'blank', from: 'b', width: 90 },
  { at: 0.584, type: 'blank', from: 'c', width: 170 },
  { at: 0.596, type: 'blank', from: 'c', width: 230 },
  { at: 0.608, type: 'blank', from: 'c', width: 110 },
  { at: 0.62, type: 'blank', from: 'a', width: 150 },
  { at: 0.632, type: 'blank', from: 'b', width: 200 },
  { at: 0.644, type: 'blank', from: 'b', width: 130 },
  { at: 0.656, type: 'blank', from: 'a', width: 100 },
  { at: 0.668, type: 'blank', from: 'a', width: 180 },
  { at: 0.68, type: 'blank', from: 'a', width: 80 },
  { at: 0.692, type: 'blank', from: 'c', width: 160 },

  { at: 0.76, type: 'me', text: '저기… 공지 다들 보셨어요?', unread: true },
  { at: 0.8, type: 'me', text: '계획서 금요일까지예요!', unread: true },
];

// 카톡처럼 안 읽은 사람 수가 3 → 0으로 줄어듦
export function unreadCount(p: number) {
  if (p < 0.85) return 3;
  if (p < 0.9) return 2;
  if (p < 0.95) return 1;
  return 0;
}

// 스크롤을 확 내려도 3 → 2 → 1 → 0을 건너뛰지 않고 하나씩 따라감
export function useSteppedUnread(target: number) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (value === target) return;
    const timer = setTimeout(
      () => setValue(value + (value < target ? 1 : -1)),
      value < target ? 0 : 350
    );
    return () => clearTimeout(timer);
  }, [value, target]);

  return value;
}

// 글자 하나: 자기 차례(start~end)가 되면 회색 → 검정
export function PainChar({
  progress,
  start,
  end,
  char,
}: {
  progress: MotionValue<number>;
  start: number;
  end: number;
  char: string;
}) {
  const color = useTransform(progress, [start, end], ['#B0B8C1', '#3c3c3c']);

  return <motion.span style={{ color }}>{char}</motion.span>;
}

function PainLine({
  progress,
  at,
  lead,
  text,
}: { progress: MotionValue<number> } & (typeof PAINS)[number]) {
  // 첫 문장(at: 0)은 처음부터 보임
  const opacity = useTransform(progress, (p) =>
    at === 0 ? 1 : Math.min(Math.max((p - at + 0.03) / 0.03, 0), 1)
  );
  const chars = [...text];
  const step = FILL / chars.length;

  return (
    <motion.li
      style={{ opacity }}
      className="text-[clamp(28px,4.7vh,48px)] leading-[1.35] font-bold tracking-[-0.03em] text-[#2C2C2C]"
    >
      {lead}
      <br />
      {/* 스크린리더는 쪼갠 글자 대신 문장을 통째로 읽음 */}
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

// 점 3개가 하나씩 차례로 튀어오름
export function BouncingDots() {
  return (
    <span className="flex justify-center gap-2">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -14, 0] }}
          transition={{
            duration: 0.5,
            delay: i * 0.18,
            repeat: Infinity,
            repeatDelay: 0.7,
            ease: 'easeInOut',
          }}
          className="h-3 w-3 rounded-full bg-[#4A6478]"
        />
      ))}
    </span>
  );
}

function UnreadCount({ count }: { count: number }) {
  return (
    <span className="relative h-8 w-8 self-center">
      <AnimatePresence>
        {count > 0 && (
          // 숫자가 바뀔 때마다 크게 튀어나왔다가 제자리로
          <motion.span
            key={count}
            initial={{ scale: 2.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="absolute inset-0 flex items-center justify-center rounded-full bg-[#35506A] text-[17px] font-extrabold text-[#FFE500]"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function ChatMessage({
  message,
  unread,
  isFirst,
}: {
  message: Message;
  unread: number;
  isFirst: boolean;
}) {
  if (message.type === 'notice') {
    return (
      <div className="ml-auto w-[300px] overflow-hidden rounded-2xl bg-white">
        <div className="px-5 pt-4 pb-3">
          <p className="text-[14px] font-bold text-[#2C2C2C]">
            공지를 올렸습니다
          </p>
          <p className="mt-2 text-[13px] leading-[1.5] text-[#5B6470]">
            이번 주 금요일까지 계획서 제출해 주세요!
            <br />
            교수님께 드려야 해서 늦으면 안 돼요
          </p>
        </div>
        <div className="flex items-center justify-between bg-[#F0F2F5] px-5 py-2 text-[12px] text-[#5B6470]">
          공지 보기
          <ChevronRight size={14} />
        </div>
      </div>
    );
  }

  if (message.type === 'me') {
    return (
      <div className="flex items-end justify-end gap-1.5">
        {message.unread && <UnreadCount count={unread} />}
        <p className="rounded-2xl rounded-br-sm bg-[#FFE500] px-4 py-2.5 text-[15px] font-medium text-[#2C2C2C]">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      {/* 같은 사람이 이어서 보내면 프로필은 첫 말풍선에만 */}
      <span
        className="h-10 w-10 shrink-0 rounded-full"
        style={{
          backgroundColor: isFirst ? COLORS[message.from] : 'transparent',
        }}
      />
      {message.type === 'blank' ? (
        <span
          className="h-[42px] rounded-2xl rounded-bl-sm bg-white"
          style={{ width: message.width }}
        />
      ) : (
        <p className="rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-[15px] font-medium text-[#2C2C2C]">
          {message.text}
        </p>
      )}
    </div>
  );
}

// 바로 앞 메시지와 보낸 사람이 다르면 true
export function isFirstOfGroup(index: number) {
  const sender = (m?: Message) => (m && 'from' in m ? m.from : 'me');
  return index === 0 || sender(MESSAGES[index - 1]) !== sender(MESSAGES[index]);
}

// progress: 문제 제기 진행도, ending: 채팅창이 원으로 바뀌는 진행도 (둘 다 0~1)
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

  // 각 메시지의 아래쪽 끝 위치를 재둠
  useLayoutEffect(() => {
    const items = [...(listRef.current?.children ?? [])] as HTMLElement[];
    setBottoms(items.map((el) => el.offsetTop + el.offsetHeight));
  }, []);

  useMotionValueEvent(progress, 'change', (p) => {
    setCount(MESSAGES.filter((m) => p >= m.at - 0.008).length);
    setTargetUnread(unreadCount(p));
  });

  // 진행도가 at일 때 그 메시지가 채팅창 맨 아래에 오도록 목록 전체를 스크롤에 맞춰 올림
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

  // 채팅창(480 x 화면 높이)을 가운데로 옮기면서 지름 480 원으로 오려내고, 번지게 함
  const panelX = useTransform(ending, [0, 0.55, 1], [0, -360, -360]);
  const clipPath = useTransform(ending, (e) => {
    const t = Math.min(e / 0.55, 1);
    const inset = `calc(${50 * t}vh - ${240 * t}px)`;
    return `inset(${inset} 0px ${inset} 0px round ${240 * t}px)`;
  });
  const backgroundColor = useTransform(
    ending,
    [0, 0.15, 0.55, 1],
    ['#B3CFE2', '#B3CFE2', '#DCE4F8', '#DCE4F8']
  );
  const chatOpacity = useTransform(ending, [0, 0.35, 1], [1, 0, 0]);
  const scale = useTransform(ending, [0, 0.35, 0.65, 1], [1, 1, 1.15, 1.15]);
  const filter = useTransform(ending, (e) => {
    const t = Math.min(Math.max((e - 0.3) / 0.35, 0), 1);
    return t === 0 ? 'none' : `blur(${40 * t}px)`;
  });

  return (
    // 번짐(filter)은 바깥, 오려내기(clipPath)는 안쪽에 둬야 원 가장자리가 부드럽게 번짐
    <motion.div
      aria-hidden
      style={{ x: panelX, scale, filter }}
      className="h-full w-[480px] shrink-0"
    >
      <motion.div
        style={{ clipPath, backgroundColor }}
        className="relative h-full overflow-hidden"
      >
        {/* 팀원을 기다리는 장면 */}
        <motion.div
          style={{ opacity: waitingOpacity }}
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center"
        >
          <BouncingDots />
          <p className="mt-6 text-[20px] font-semibold text-[#4A6478]">
            팀원 구해야 하는데
          </p>
        </motion.div>

        <motion.div
          ref={listRef}
          style={{ y, opacity: chatOpacity }}
          className="absolute inset-x-0 top-[calc(100%-40px)] flex flex-col px-5"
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

export default function ProblemSection({ id }: { id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  // 앞 70%는 문제 제기, 뒤 30%는 원으로 바뀌는 전환
  const progress = useTransform(scrollYProgress, (p) => Math.min(p / 0.7, 1));
  const ending = useTransform(scrollYProgress, (p) =>
    Math.max((p - 0.7) / 0.3, 0)
  );

  // 왼쪽 글자는 채팅보다 훨씬 천천히 올라가다가, 전환 때 위로 빠지며 사라짐
  const textY = useTransform(scrollYProgress, (p) => {
    const intro = 18 * (1 - Math.min(p / 0.53, 1));
    const outro = 14 * Math.min(Math.max((p - 0.7) / 0.1, 0), 1);
    return `${intro - outro}vh`;
  });
  const textOpacity = useTransform(ending, [0, 0.3, 1], [1, 0, 0]);

  const titleOpacity = useTransform(ending, [0, 0.5, 0.7, 1], [0, 0, 1, 1]);
  const titleY = useTransform(ending, [0, 0.5, 0.7, 1], [40, 40, 0, 0]);
  const underline = useTransform(ending, [0, 0.66, 0.82, 1], [0, 0, 1, 1]);

  return (
    <section id={id} ref={ref} className="relative h-[820vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="mx-auto flex h-full max-w-[1248px] justify-between px-6">
          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="flex flex-col justify-center pt-20"
          >
            <h2 className="mb-[4vh] text-[clamp(34px,5.8vh,60px)] leading-[1.3] font-bold tracking-[-0.03em] text-[#2C2C2C]">
              팀플, 시작도 전에
              <br />
              지친 적 있죠?
            </h2>
            <ul className="flex flex-col gap-[2vh]">
              {PAINS.map((pain) => (
                <PainLine key={pain.lead} progress={progress} {...pain} />
              ))}
            </ul>
          </motion.div>

          <ChatPanel progress={progress} ending={ending} />
        </div>

        {/* 문제 제기 → 모이미 */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <h2 className="relative text-[60px] leading-[1.3] font-bold tracking-[-0.03em] text-[#2C2C2C]">
            <span className="absolute inset-x-0 bottom-full mb-[72px] text-center text-[28px] font-semibold text-[#8A929E]">
              흩어진 팀플
            </span>
            이제{' '}
            <span className="relative inline-block text-[#4B94F5]">
              모이미
              <motion.span
                aria-hidden
                style={{ scaleX: underline }}
                className="absolute inset-x-0 bottom-0 h-[5px] origin-left rounded-full bg-[#4B94F5]"
              />
            </span>{' '}
            하나로
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
