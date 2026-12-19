// apps/web/src/components/common/ErrorToast.tsx
'use client';

import { createPortal } from 'react-dom';

export default function ErrorToast({ message }: { message: string }) {
  // 메시지는 사용자 동작 뒤에만 생기므로, 메시지가 있으면 항상 브라우저 환경
  // (서버 렌더링 때는 message가 비어 있어 여기서 끝남)
  if (!message || typeof document === 'undefined') return null;

  return createPortal(
    <div className="animate-modal-pop fixed top-20 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-[#2C2C2C] px-5 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-lg">
      {message}
    </div>,
    document.body
  );
}
