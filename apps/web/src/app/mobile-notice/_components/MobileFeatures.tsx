'use client';

import { Fragment, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Mail, Pin } from 'lucide-react';

type ContainerRef = React.RefObject<HTMLElement | null>;

const CARD_CLASS =
  'rounded-2xl bg-white shadow-[0_16px_40px_-20px_rgba(44,80,140,0.3)]';

// 스크롤한 만큼 아래에서 올라오며 나타남. index가 클수록 늦게 올라옴
function Reveal({
  containerRef,
  index = 0,
  x: fromX = 0,
  className,
  children,
}: {
  containerRef: ContainerRef;
  index?: number;
  x?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    target: ref,
    offset: ['start 1', 'start 0.6'],
  });
  const start = Math.min(index * 0.12, 0.4);
  const opacity = useTransform(
    scrollYProgress,
    [0, start, start + 0.5, 1],
    [0, 0, 1, 1]
  );
  const y = useTransform(
    scrollYProgress,
    [0, start, 1],
    fromX ? [0, 0, 0] : [70, 70, 0]
  );
  const x = useTransform(scrollYProgress, [0, start, 1], [fromX, fromX, 0]);

  return (
    // 바깥은 위치를 재는 용도라 움직이지 않음
    <div ref={ref} className={className}>
      <motion.div style={{ opacity, x, y }}>{children}</motion.div>
    </div>
  );
}

function Feature({
  containerRef,
  label,
  title,
  reverse = false,
  children,
}: {
  containerRef: ContainerRef;
  label: string;
  title: React.ReactNode;
  reverse?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Reveal
        containerRef={containerRef}
        x={reverse ? 60 : -60}
        className={reverse ? 'text-right' : ''}
      >
        <p className="text-[15px] font-semibold text-[#7C8590]">{label}</p>
        <h3 className="mt-3 text-[30px] leading-[1.35] font-bold tracking-[-0.03em] text-[#2C2C2C]">
          {title}
        </h3>
      </Reveal>
      <div className="mt-8">{children}</div>
    </div>
  );
}

const RECRUITS = [
  {
    tag: '동아리',
    title: '밴드 동아리 드럼 신입 부원 모집',
    date: '10.06 ~ 10.10',
    dday: 'D-4',
    bar: 'bg-[#FFF0C8]',
  },
  {
    tag: '스터디',
    title: '정처기 실기 같이 준비할 분',
    date: '10.06 ~ 10.09',
    dday: 'D-3',
    bar: 'bg-[#DDF5DD]',
  },
  {
    tag: '공모전',
    title: '창업 아이디어 경진대회 함께할 분',
    date: '10.06 ~ 10.15',
    dday: 'D-9',
    bar: 'bg-[#F6E1F5]',
  },
];

function RecruitCards({ containerRef }: { containerRef: ContainerRef }) {
  return (
    <div className="flex flex-col gap-3">
      {RECRUITS.map((item, i) => (
        <Reveal key={item.title} containerRef={containerRef} index={i}>
          <div className={`flex overflow-hidden ${CARD_CLASS}`}>
            <span className={`w-2 shrink-0 ${item.bar}`} />
            <div className="min-w-0 flex-1 px-4 py-4">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#5B6470] ${item.bar}`}
              >
                {item.tag}
              </span>
              <p className="mt-2.5 truncate text-[16px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
                {item.title}
              </p>
              <div className="mt-2 flex items-center justify-between text-[12px] text-[#7C8590]">
                <span>
                  {item.date}{' '}
                  <b className="ml-1 font-semibold text-[#4B94F5]">
                    {item.dday}
                  </b>
                </span>
                <span className="rounded-full bg-[#DDF5DD] px-2.5 py-1 text-[11px] font-semibold text-[#3F7F45]">
                  모집중
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

const VOTE_DAYS = [25, 26, 27, 28];
const VOTE_HOURS = [18, 19, 20, 21];
// 30분 단위 칸 (0: 없음, 1: 일부 가능, 2: 많이 가능)
const VOTE_ROWS = [
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 2, 0, 1],
  [0, 2, 0, 1],
  [0, 2, 0, 1],
  [0, 2, 0, 1],
  [0, 1, 0, 1],
  [0, 1, 0, 1],
];
const VOTE_COLORS = ['#F1F4F8', '#BAD6FF', '#85AEF8'];

const SCHEDULES = [
  { title: '운영진 회의', team: '아주 멋진 동아리 팀', color: '#FFF0A8' },
  { title: '최종 발표', team: '가나디 프로젝트 팀', color: '#CFE8FF' },
];

function VoteAndCalendar({ containerRef }: { containerRef: ContainerRef }) {
  return (
    <div>
      <Reveal containerRef={containerRef} className="w-[95%]">
        <div className={`p-4 ${CARD_CLASS}`}>
          <p className="text-[16px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
            운영진 회의 날짜 정하기
          </p>
          <p className="mt-2 text-[12px] font-bold text-[#989898]">참여 현황</p>
          <div className="mt-3 grid grid-cols-[18px_repeat(4,1fr)] gap-1">
            <span />
            {VOTE_DAYS.map((day) => (
              <span
                key={day}
                className="pb-1 text-center text-[10px] font-semibold tracking-[-0.03em] whitespace-nowrap text-[#5C5C5C]"
              >
                10월 {day}일
              </span>
            ))}
            {VOTE_ROWS.map((row, i) => (
              <Fragment key={i}>
                {/* 한 시간이 두 칸이라 짝수 줄에만 시간 표시 */}
                <span className="text-[11px] leading-5 text-[#989898]">
                  {i % 2 === 0 && VOTE_HOURS[i / 2]}
                </span>
                {row.map((value, day) => (
                  <span
                    key={day}
                    className="h-4.5 rounded-md"
                    style={{ backgroundColor: VOTE_COLORS[value] }}
                  />
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </Reveal>

      {/* 투표 카드 오른쪽 아래에 대각선으로 겹침 */}
      <Reveal
        containerRef={containerRef}
        index={1}
        className="relative -mt-16 ml-[20%]"
      >
        <div className="rounded-2xl bg-[#F7F8FA] p-4 shadow-[0_16px_40px_-20px_rgba(44,80,140,0.3)]">
          <p className="text-[15px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
            10월 26일 일정
          </p>
          {SCHEDULES.map((item) => (
            <div
              key={item.title}
              className="mt-2 rounded-xl bg-white px-3 py-2.5"
            >
              <p className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.02em] text-[#2C2C2C]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.title}
              </p>
              <p className="mt-0.5 text-[12px] text-[#989898]">{item.team}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

const NOTICES = [
  {
    title: '2학기 회비 납부 안내 (~10/14)',
    meta: '김OO · 팀장 ',
    pinned: true,
    unread: true,
  },
  {
    title: '가을 MT 안내 (10/17~18)',
    meta: '김OO · 팀장',
    pinned: true,
    unread: false,
  },
  {
    title: '회의록 작성 순서 안내',
    meta: '김OO · 팀장',
    pinned: true,
    unread: false,
  },
  {
    title: '신입 환영회 장소 확정됐어요!',
    meta: '이OO · 매니저',
    pinned: false,
    unread: true,
  },
];

function NoticeList({ containerRef }: { containerRef: ContainerRef }) {
  return (
    <div className="flex flex-col gap-2.5">
      <Reveal containerRef={containerRef}>
        <p className="flex items-center gap-2.5 rounded-xl bg-[#E4EDFD] px-4 py-3.5 text-[14px] font-semibold text-[#2C2C2C]">
          <Mail size={17} className="text-[#4B94F5]" />
          <span>
            아직 읽지 않은 공지가 <b className="text-[#4B94F5]">2건</b> 있어요
          </span>
        </p>
      </Reveal>
      {NOTICES.map((notice, i) => (
        <Reveal key={notice.title} containerRef={containerRef} index={i}>
          {/* 안 읽은 공지는 왼쪽 테두리만 두껍고 파랗게 */}
          <div
            className={`rounded-lg px-4 py-3.5 ${CARD_CLASS} ${
              notice.unread ? 'border-l-[5px] border-l-[#5E92F0]' : ''
            }`}
          >
            <p className="flex items-center gap-2 text-[15px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
              {notice.pinned && (
                <Pin size={14} className="shrink-0 text-[#5E92F0]" />
              )}
              {notice.title}
              {notice.unread && (
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#5E92F0]" />
              )}
            </p>
            <p className="mt-1 text-[12px] text-[#989898]">{notice.meta}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

const CHATS = [
  { me: false, name: '이OO', text: '시간 투표 올렸어요! 체크해 주세요' },
  { me: true, text: '넵 바로 할게요', unread: 0 },
  { me: false, name: '김OO', text: '저도 했어요 👍' },
  { me: true, text: '그럼 월요일 7시로 확정할게요!', unread: 1 },
];

function ChatPreview({ containerRef }: { containerRef: ContainerRef }) {
  return (
    <div className="flex flex-col gap-4">
      {CHATS.map((chat, i) => (
        <Reveal key={chat.text} containerRef={containerRef} index={i}>
          {chat.me ? (
            <div className="flex items-end justify-end gap-2">
              {!!chat.unread && (
                <span className="text-[12px] font-semibold text-[#4B94F5]">
                  {chat.unread}
                </span>
              )}
              <p className="rounded-2xl rounded-br-sm bg-[#4B94F5] px-4 py-3 text-[15px] font-medium text-white">
                {chat.text}
              </p>
            </div>
          ) : (
            <div className="flex gap-2.5">
              <span
                className={`h-10 w-10 shrink-0 rounded-full ${i === 0 ? 'bg-[#FFF0C8]' : 'bg-[#DDF5DD]'}`}
              />
              <div>
                <p className="mb-1.5 text-[12px] text-[#5B6470]">{chat.name}</p>
                <p className="w-fit rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[15px] font-medium text-[#2C2C2C] shadow-[0_8px_24px_-16px_rgba(44,80,140,0.4)]">
                  {chat.text}
                </p>
              </div>
            </div>
          )}
        </Reveal>
      ))}
    </div>
  );
}

export default function MobileFeatures({
  containerRef,
}: {
  containerRef: ContainerRef;
}) {
  return (
    <section className="mx-auto flex max-w-[480px] flex-col gap-36 overflow-x-clip px-6 py-24">
      <Feature
        containerRef={containerRef}
        label="모집 게시판"
        title={
          <>
            같이 할 사람,
            <br />
            여기서 바로
          </>
        }
      >
        <RecruitCards containerRef={containerRef} />
      </Feature>

      <Feature
        reverse
        containerRef={containerRef}
        label="투표 · 캘린더"
        title={
          <>
            “언제 돼요?”는
            <br />한 번이면 끝
          </>
        }
      >
        <VoteAndCalendar containerRef={containerRef} />
      </Feature>

      <Feature
        containerRef={containerRef}
        label="팀 공지"
        title={
          <>
            공지는 묻히지 않게
            <br />
            따로 바로
          </>
        }
      >
        <NoticeList containerRef={containerRef} />
      </Feature>

      <Feature
        reverse
        containerRef={containerRef}
        label="채팅"
        title={
          <>
            실시간 채팅도
            <br />한 번에
          </>
        }
      >
        <ChatPreview containerRef={containerRef} />
      </Feature>
    </section>
  );
}
