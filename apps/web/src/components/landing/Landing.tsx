'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
  easeOut,
} from 'motion/react';
import Clouds from './Clouds';
import { TEXT_HOVER } from './textHover';
import FadeIn from './FadeIn';
import FaqSection from './FaqSection';
import Features from './Features';
import Hero from './Hero';
import MoimiLogo from './MoimiLogo';
import ProblemSection from './ProblemSection';
import StartButton from './StartButton';

// ⚠️ App Store 주소를 넣으면 마무리 섹션에 다운로드 버튼이 나타남
const APP_STORE_URL = '';
const CONTACT_EMAIL = 'moimi.official@gmail.com';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

function Header() {
  const itemClass = `cursor-pointer text-[15px] font-semibold ${TEXT_HOVER}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-20 max-w-[1248px] items-center justify-between px-6">
        <button
          type="button"
          aria-label="맨 위로"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="cursor-pointer"
        >
          <MoimiLogo className="h-[27px] w-auto" />
        </button>
        <nav className="flex items-center gap-12 pr-5">
          <button
            type="button"
            onClick={() => scrollToId('features')}
            className={itemClass}
          >
            기능
          </button>
          <button
            type="button"
            onClick={() => scrollToId('faq')}
            className={itemClass}
          >
            FAQ
          </button>
          <Link href="/login" className={itemClass}>
            로그인
          </Link>
        </nav>
      </div>
    </header>
  );
}

function ContactButton() {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 복사가 막힌 환경이면 메일 앱으로 연결
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`cursor-pointer ${TEXT_HOVER}`}
    >
      {copied ? '이메일 주소를 복사했어요' : '문의하기'}
    </button>
  );
}

function Closing() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  // 히어로와 반대로, 뒤 구름 → 앞 구름 → 푸터 순서로 올라옴
  const backCloudY = useTransform(progress, [0, 0.75], ['18vh', '0vh'], {
    ease: easeOut,
  });
  const frontCloudY = useTransform(progress, [0, 0.85], ['45vh', '0vh'], {
    ease: easeOut,
  });
  // 푸터는 앞 구름과 같은 거리·같은 속도로, 한 박자만 늦게 따라 올라옴
  const footerY = useTransform(progress, [0.08, 0.93], ['45vh', '0vh'], {
    ease: easeOut,
  });
  const footerOpacity = useTransform(progress, [0.45, 0.95], [0, 1]);
  const textY = useTransform(progress, [0, 0.9, 1], ['8vh', '0vh', '0vh']);

  return (
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        <Clouds backY={backCloudY} frontY={frontCloudY} />

        <motion.div
          style={{ y: textY }}
          className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-40 pb-30 text-center"
        >
          <FadeIn>
            <p className="text-2xl font-semibold text-[#7C8590]">
              함께라서 더 쉬워지는
            </p>
            <h2 className="mt-8 text-[48px] leading-[1.35] font-bold tracking-[-0.03em] text-[#2C2C2C]">
              지금 바로 <span className="text-[#4B94F5]">모이미</span>에서 팀을
              모아보세요
            </h2>
            <div className="mt-24 flex justify-center gap-3">
              <StartButton />
              {APP_STORE_URL && (
                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-[60px] items-center justify-center rounded-full bg-white px-9 text-lg font-bold text-[#2C2C2C] transition duration-150 hover:text-[#4B94F5] active:scale-95"
                >
                  App Store에서 받기
                </a>
              )}
            </div>
          </FadeIn>
        </motion.div>

        <motion.footer
          style={{ y: footerY }}
          className="relative z-10 mx-auto flex w-full max-w-[1248px] items-center justify-between px-6 pb-10 text-sm text-[#5B6470]"
        >
          <p>
            © {new Date().getFullYear()} INU App Center. All rights reserved.
          </p>
          <nav className="flex gap-7">
            <ContactButton />
            <Link href="/policy/communityGuidelines" className={TEXT_HOVER}>
              커뮤니티 이용규칙
            </Link>
            <Link href="/policy/terms" className={TEXT_HOVER}>
              이용약관
            </Link>
            <Link
              href="/policy/privacyPolicy"
              className={`font-bold ${TEXT_HOVER}`}
            >
              개인정보처리방침
            </Link>
          </nav>
        </motion.footer>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    // 기기에서 '모션 줄이기'를 켠 사람에게는 이동 애니메이션을 끔
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen min-w-[1280px] overflow-x-clip bg-[#F8FAFD] text-[#2C2C2C]">
        <Header />
        <Hero />
        <ProblemSection id="problem" />
        <Features id="features" />
        <FaqSection id="faq" />
        <Closing />
      </div>
    </MotionConfig>
  );
}
