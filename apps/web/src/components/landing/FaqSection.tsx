'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { TEXT_HOVER } from './textHover';

export const FAQS = [
  {
    q: '인천대 학생만 쓸 수 있나요?',
    a: '네, 인천대학교 학생을 위한 서비스예요. 모집글을 쓰거나 팀을 만들 때는 학교 인증이 필요해요.',
  },
  {
    q: '학교 인증은 왜 해야 하나요?',
    a: '같은 학교 학생끼리 안심하고 팀을 꾸릴 수 있도록 확인하고 있어요. 포털 비밀번호는 인증할 때만 쓰고 저장하지 않아요.',
  },
  {
    q: '휴대폰에서도 쓸 수 있나요?',
    a: '아이폰은 App Store에서 모이미 앱을 받아 주세요. 안드로이드는 아직 앱이 없어서 PC나 태블릿 웹으로 이용할 수 있어요.',
  },
  {
    q: '수업 팀플이 아니어도 되나요?',
    a: '그럼요. 공모전, 스터디, 프로젝트, 동아리 팀원도 구할 수 있어요.',
  },
  {
    q: '불편한 사용자를 만나면 어떻게 하나요?',
    a: '게시글이나 사용자를 신고해 주세요. 운영팀이 확인하고 경고나 이용 정지 같은 조치를 해요.',
  },
];

// 시간표 배경에서 색칠할 칸 (1칸 = 120 x 90)
const CELLS = [
  { x: 0, y: 2, h: 2, color: '#DCE6FA' },
  { x: 1, y: 1, h: 1, color: '#DDF5DD' },
  { x: 1, y: 6, h: 1, color: '#FFF0C8' },
  { x: 11, y: 1, h: 1, color: '#F6E1F5' },
  { x: 10, y: 6, h: 2, color: '#DCE6FA' },
];

function TimetableBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(#E6ECF5_1px,transparent_1px),linear-gradient(90deg,#E6ECF5_1px,transparent_1px)] bg-[size:120px_90px] bg-[position:calc(50%-60px)_0]"
    >
      <div className="absolute top-0 left-1/2 w-[1440px] -translate-x-1/2">
        {CELLS.map((cell) => (
          <span
            key={`${cell.x}-${cell.y}`}
            className="absolute w-[108px] rounded-xl"
            style={{
              left: cell.x * 120 + 6,
              top: cell.y * 90 + 6,
              height: cell.h * 90 - 12,
              backgroundColor: cell.color,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function FaqSection({ id }: { id?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id={id} className="relative min-h-[900px] overflow-hidden py-40">
      <TimetableBackground />

      <div className="relative mx-auto w-[800px]">
        <h2 className="mb-10 text-[32px] font-bold tracking-[-0.02em] text-[#2C2C2C]">
          자주 묻는 질문
        </h2>

        <ul>
          {FAQS.map((faq, i) => {
            const open = openIndex === i;

            return (
              <li key={faq.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpenIndex(open ? null : i)}
                  className="group flex w-full cursor-pointer items-center justify-between py-5 text-left text-[22px] font-semibold tracking-[-0.02em] text-[#2C2C2C]"
                >
                  {/* 열려 있으면 물든 상태 유지 */}
                  <span className={open ? undefined : TEXT_HOVER}>{faq.q}</span>
                  <ChevronDown
                    size={24}
                    className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="mb-3 rounded-2xl bg-white px-6 py-5 text-[17px] leading-[1.6] break-keep text-[#5B6470]">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
