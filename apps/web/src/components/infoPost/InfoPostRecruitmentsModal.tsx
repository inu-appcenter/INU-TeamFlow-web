'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useInfoPostRecruitments } from '@moimi/core/hooks/useRecruitmentQuery';
import { categoryFilterOptions } from '@moimi/core/constants/category';
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll';
import { formatDate } from '@/utils/date/formatDate';
import { getDday } from '@/utils/date/getDday';
import ContentCard from '@/components/common/ContentCard';

const PAGE_SIZE = 6;
const PAGE_WINDOW_SIZE = 5;

interface InfoPostRecruitmentsModalProps {
  infoPostId: number;
  onClose: () => void;
}

export default function InfoPostRecruitmentsModal({
  infoPostId,
  onClose,
}: InfoPostRecruitmentsModalProps) {
  const [category, setCategory] = useState('ALL');
  const [page, setPage] = useState(1);
  useLockBodyScroll(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const { data, isLoading, isError } = useInfoPostRecruitments(infoPostId);

  const allRecruitments = data?.content ?? [];
  const filtered =
    category === 'ALL'
      ? allRecruitments
      : allRecruitments.filter((r) => r.category === category);

  // 페이지는 화면에서 나눔
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const blockStart =
    Math.floor((currentPage - 1) / PAGE_WINDOW_SIZE) * PAGE_WINDOW_SIZE + 1;
  const blockEnd = Math.min(blockStart + PAGE_WINDOW_SIZE - 1, totalPages);
  const pageNumbers = Array.from(
    { length: Math.max(blockEnd - blockStart + 1, 0) },
    (_, i) => blockStart + i
  );

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-pop flex h-[85vh] w-full max-w-[1000px] flex-col overflow-hidden rounded-3xl bg-white"
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b-[0.5px] border-[#D6DDE5]/40 px-6 py-5">
          <h2 className="text-xl font-bold text-[#2C2C2C]">연결된 모집글</h2>
        </div>

        {/* 카테고리 탭 */}
        <div className="relative flex border-b-[0.5px] border-[#D6DDE5]/40">
          {categoryFilterOptions.map((option) => {
            const isActive = category === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleCategoryChange(option.value)}
                className={`relative flex-1 cursor-pointer py-3 text-center text-[16px] font-bold whitespace-nowrap transition sm:text-[20px] ${
                  isActive
                    ? 'text-[#5E92F0]'
                    : 'text-[#CBD2DA] hover:text-[#5E92F0]'
                }`}
              >
                {option.label}
                {isActive && (
                  <motion.div
                    layoutId="infoPostRecruitmentCategoryIndicator"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#5E92F0]"
                    transition={{ type: 'spring', stiffness: 600, damping: 50 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 리스트 (카드가 흰색이라 회색 바탕) */}
        <div
          className="thin-scrollbar flex-1 overflow-y-auto bg-[#F0F2F5] px-6 pt-4 pb-4"
          style={{ scrollbarGutter: 'stable' }}
        >
          {isLoading && (
            <div className="flex h-[240px] items-center justify-center text-sm text-[#989898]">
              불러오는 중입니다
            </div>
          )}

          {!isLoading && isError && (
            <div className="flex h-[240px] items-center justify-center text-sm text-[#989898]">
              모집글을 불러오지 못했습니다
            </div>
          )}

          {!isLoading && !isError && filtered.length === 0 && (
            <div className="flex h-[240px] items-center justify-center text-sm text-[#989898]">
              {category === 'ALL'
                ? '연결된 모집글이 없습니다'
                : '이 카테고리의 모집글이 없습니다'}
            </div>
          )}

          {!isLoading && pageItems.length > 0 && (
            <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
              {pageItems.map((recruitment) => {
                const endDate = new Date(recruitment.endAt);
                endDate.setHours(0, 0, 0, 0);
                const isClosed = endDate < today || !recruitment.isOpened;

                return (
                  <ContentCard
                    key={recruitment.recruitmentId}
                    cardType="recruitment"
                    category={recruitment.category}
                    title={recruitment.title}
                    hideContent
                    multilineTitle
                    cardStatus={isClosed ? 'CLOSED' : 'OPEN'}
                    path={`/recruitment/${recruitment.recruitmentId}`}
                    startAt={formatDate(recruitment.createdAt)}
                    endAt={formatDate(recruitment.endAt)}
                    dDay={getDday(recruitment.endAt)}
                  />
                );
              })}
            </div>
          )}

          {/* 페이지네이션 (2페이지 이상일 때만) */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4">
              <button
                type="button"
                onClick={() =>
                  setPage(Math.max(1, blockStart - PAGE_WINDOW_SIZE))
                }
                disabled={blockStart === 1}
                className="flex items-center justify-center text-[#2c2c2c]/40 transition-all duration-150 active:scale-90 disabled:opacity-40"
              >
                <ChevronLeft size={22} strokeWidth={2.5} />
              </button>

              {pageNumbers.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`flex items-center justify-center px-1 text-[16px] font-semibold transition-all duration-150 active:scale-90 ${
                    currentPage === n
                      ? 'text-[#5E92F0]'
                      : 'cursor-pointer text-[#2c2c2c]/50'
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setPage(Math.min(totalPages, blockStart + PAGE_WINDOW_SIZE))
                }
                disabled={blockEnd === totalPages}
                className="flex items-center justify-center text-[#2c2c2c]/40 transition-all duration-150 active:scale-90 disabled:opacity-40"
              >
                <ChevronRight size={22} strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
