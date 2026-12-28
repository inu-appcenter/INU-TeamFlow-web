'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  easeOut,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Check, Copy } from 'lucide-react';
import Clouds from '@/components/landing/Clouds';
import FadeIn from '@/components/landing/FadeIn';

const SITE_URL = 'https://moimi.inuappcenter.kr';
const CONTACT_EMAIL = 'moimi.official@gmail.com';
// ⚠️ App Store 주소를 넣으면 다운로드 버튼이 나타남
const APP_STORE_URL = 'https://apps.apple.com/kr/app/id6835008668';

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch {
      return false;
    }
  };

  return { copied, copy };
}

export default function MobileClosing({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
}) {
  const url = useCopy(SITE_URL);
  const email = useCopy(CONTACT_EMAIL);

  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    target: ref,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  // 히어로와 반대로, 뒤 구름 → 앞 구름 → 푸터 순서로 올라옴
  const backCloudY = useTransform(progress, [0, 0.75], ['18cqh', '0cqh'], {
    ease: easeOut,
  });
  const frontCloudY = useTransform(progress, [0, 0.85], ['45cqh', '0cqh'], {
    ease: easeOut,
  });
  const footerY = useTransform(progress, [0.08, 0.93], ['45cqh', '0cqh'], {
    ease: easeOut,
  });
  const textY = useTransform(progress, [0, 0.9], ['6cqh', '0cqh']);

  return (
    <section ref={ref} className="relative h-[190cqh]">
      <div className="sticky top-0 h-[100cqh] overflow-hidden">
        <div className="absolute inset-y-0 left-1/2 w-[1100px] -translate-x-1/2">
          <Clouds backY={backCloudY} frontY={frontCloudY} />
        </div>

        <motion.div
          style={{ y: textY }}
          className="absolute inset-x-0 top-[13cqh] mx-auto max-w-[480px] px-6 text-center"
        >
          <FadeIn>
            <p className="text-[16px] font-semibold text-[#7C8590]">
              함께라서 더 쉬워지는
            </p>
            <h2 className="mt-3 text-[32px] leading-[1.35] font-bold tracking-[-0.03em] text-[#2C2C2C]">
              지금 바로 <span className="text-[#4B94F5]">모이미</span>에서
              <br />
              팀을 모아보세요
            </h2>
            <p className="mt-6 text-[14px] leading-[1.6] text-[#5B6470]">
              아이폰은 App Store 앱으로,
              <br />
              안드로이드는 PC나 태블릿 웹으로 이용할 수 있어요
            </p>
            <p className="mt-2 text-[12px] leading-[1.6] text-[#B0B8C1]">
              안드로이드 앱은 준비중이에요!
            </p>

            <div className="mt-6 flex flex-col gap-3">
              {APP_STORE_URL && (
                <a href={APP_STORE_URL} className="mx-auto mt-8 block w-fit">
                  <img
                    src="/images/landing/app-store-badge.svg"
                    alt="App Store에서 다운로드"
                    className="h-14 w-auto"
                  />
                </a>
              )}
              <button
                type="button"
                onClick={url.copy}
                className="mx-auto block px-3 py-2 text-[13px] font-medium text-[#B0B8C1]"
              >
                {url.copied ? '주소를 복사했어요' : 'PC 접속 주소 복사하기'}
              </button>
            </div>
          </FadeIn>
        </motion.div>

        <motion.footer
          style={{ y: footerY }}
          className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] px-6 pb-[max(28px,env(safe-area-inset-bottom))] text-[13px] text-[#5B6470]"
        >
          <nav>
            <button
              type="button"
              onClick={async () => {
                // 복사가 막힌 환경이면 메일 앱으로 연결
                if (!(await email.copy())) {
                  window.location.href = `mailto:${CONTACT_EMAIL}`;
                }
              }}
              className="block py-1.5"
            >
              {email.copied ? '이메일 주소를 복사했어요' : '문의하기'}
            </button>
            <div className="flex gap-x-5 whitespace-nowrap">
              <Link href="/policy/privacyPolicy" className="py-1.5 font-bold">
                개인정보처리방침
              </Link>
              <Link href="/policy/communityGuidelines" className="py-1.5">
                커뮤니티 이용규칙
              </Link>
              <Link href="/policy/terms" className="py-1.5">
                이용약관
              </Link>
            </div>
          </nav>
          <p className="mt-2 text-[12px]">
            © {new Date().getFullYear()} INU App Center. All rights reserved.
          </p>
        </motion.footer>
      </div>
    </section>
  );
}
