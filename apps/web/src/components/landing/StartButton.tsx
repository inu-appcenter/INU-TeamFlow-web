import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function StartButton() {
  return (
    <Link
      href="/register"
      className="group inline-flex h-[55px] w-[210px] items-center justify-center rounded-full bg-[#4B94F5] text-lg font-semibold tracking-wide text-white transition-transform duration-150 active:scale-95"
    >
      모이미 시작하기
      <span className="flex w-0 translate-x-[3px] items-center justify-center overflow-hidden opacity-0 transition-all duration-200 ease-out group-hover:ml-2 group-hover:w-2.5 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:w-2.5 group-focus-visible:opacity-100">
        <ChevronRight size={20} strokeWidth={2.5} className="shrink-0" />
      </span>
    </Link>
  );
}
