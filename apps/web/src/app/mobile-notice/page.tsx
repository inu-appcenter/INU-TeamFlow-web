'use client';

import { useRef } from 'react';
import { MotionConfig } from 'motion/react';
import MobileHero from './_components/MobileHero';
import MobileProblem from './_components/MobileProblem';
import MobileFeatures from './_components/MobileFeatures';
import MobileFaq from './_components/MobileFaq';
import MobileClosing from './_components/MobileClosing';

export default function MobileNoticePage() {
  // body에 min-width(700px)가 걸려 있어서 fixed 컨테이너 안에서 스크롤함
  const containerRef = useRef<HTMLElement>(null);

  return (
    // 기기에서 '모션 줄이기'를 켠 사람에게는 이동 애니메이션을 끔
    <MotionConfig reducedMotion="user">
      {/* containerType: size → 안쪽에서 cqw/cqh(실제로 보이는 화면 기준 %)를 쓸 수 있음 */}
      <main
        ref={containerRef}
        className="fixed inset-0 overflow-x-hidden overflow-y-auto bg-[#F8FAFD] text-[#2C2C2C]"
        style={{ containerType: 'size' }}
      >
        <MobileHero containerRef={containerRef} />
        <MobileProblem containerRef={containerRef} />
        <MobileFeatures containerRef={containerRef} />
        <MobileFaq />
        <MobileClosing containerRef={containerRef} />
      </main>
    </MotionConfig>
  );
}
