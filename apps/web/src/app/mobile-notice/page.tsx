'use client';

import { useRef } from 'react';
import { MotionConfig } from 'motion/react';
import MobileHero from './_components/MobileHero';
import MobileProblem from './_components/MobileProblem';
import MobileFeatures from './_components/MobileFeatures';
import MobileFaq from './_components/MobileFaq';
import MobileClosing from './_components/MobileClosing';

export default function MobileNoticePage() {
  const containerRef = useRef<HTMLElement>(null);

  return (
    <MotionConfig reducedMotion="user">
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
