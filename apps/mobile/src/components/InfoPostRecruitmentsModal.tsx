import { useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  type LayoutChangeEvent,
} from "react-native";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useInfoPostRecruitments } from "@moimi/core/hooks/useRecruitmentQuery";
import { categoryFilterOptions } from "@moimi/core/constants/category";
import {
  statusTextColorMap,
  statusBorderColorMap,
  categoryMap,
  categoryColorMap,
} from "@moimi/core/constants/contentCard";
import type { InfoPostRecruitmentResponse } from "@moimi/core/types/recruitment";
import { darkenColor } from "@/utils/color/darkenColor";
import { getDday } from "@/utils/date/getDday";
import { formatDate } from "@/utils/date/formatDate";

type InfoPostRecruitmentsModalProps = {
  visible: boolean;
  infoPostId: number;
  onClose: () => void;
};

export default function InfoPostRecruitmentsModal({
  visible,
  infoPostId,
  onClose,
}: InfoPostRecruitmentsModalProps) {
  const [category, setCategory] = useState("ALL");

  const { data, isLoading, isError } = useInfoPostRecruitments(
    infoPostId,
    visible
  );

  const allRecruitments = data?.content ?? [];
  const filtered =
    category === "ALL"
      ? allRecruitments
      : allRecruitments.filter((r) => r.category === category);

  // 닫을 때 탭을 처음(전체)으로 되돌림
  const handleClose = () => {
    setCategory("ALL");
    onClose();
  };

  // RN Modal은 화면 이동 위에도 떠 있어서, 먼저 닫고 이동
  const handlePressRecruitment = (recruitmentId: number) => {
    handleClose();
    router.push(`/recruitment/${recruitmentId}`);
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-end">
        <Pressable onPress={handleClose} className="flex-1" />

        <View
          style={{ height: "88%" }}
          className="overflow-hidden rounded-t-3xl bg-white"
        >
          <View className="flex-row items-center justify-between border-b-[0.5px] border-[#D6DDE5]/40 px-6 pt-2 pb-3">
            <Text className="text-[18px] font-bold text-[#2C2C2C]">
              연결된 모집글
            </Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <X size={18} strokeWidth={2} color="#b0b0b0" />
            </Pressable>
          </View>

          <CategoryTabs selected={category} onChange={setCategory} />

          {/* 카드가 흰색이라 회색 바탕 */}
          <ScrollView
            className="flex-1 bg-[#F0F2F5]"
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          >
            {isLoading && (
              <View className="h-[240px] items-center justify-center">
                <Text className="text-[13px] text-[#989898]">
                  불러오는 중입니다
                </Text>
              </View>
            )}

            {!isLoading && isError && (
              <View className="h-[240px] items-center justify-center">
                <Text className="text-[13px] text-[#989898]">
                  모집글을 불러오지 못했습니다
                </Text>
              </View>
            )}

            {!isLoading && !isError && filtered.length === 0 && (
              <View className="h-[240px] items-center justify-center">
                <Text className="text-[13px] text-[#989898]">
                  {category === "ALL"
                    ? "연결된 모집글이 없습니다"
                    : "이 카테고리의 모집글이 없습니다"}
                </Text>
              </View>
            )}

            {!isLoading &&
              filtered.map((recruitment) => (
                <RecruitmentCard
                  key={recruitment.recruitmentId}
                  recruitment={recruitment}
                  onPress={() =>
                    handlePressRecruitment(recruitment.recruitmentId)
                  }
                />
              ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- 카드 (모집글 목록 카드에서 정보글 줄만 뺌) ---------- */

const cardStatusMap = { OPEN: "모집중", CLOSED: "모집마감" } as const;

function RecruitmentCard({
  recruitment,
  onPress,
}: {
  recruitment: InfoPostRecruitmentResponse;
  onPress: () => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = recruitment.endAt ? new Date(recruitment.endAt) : null;
  endDate?.setHours(0, 0, 0, 0);
  const isClosed =
    (endDate !== null && endDate < today) || !recruitment.isOpened;
  const status = isClosed ? "CLOSED" : "OPEN";
  const color = categoryColorMap[recruitment.category] ?? categoryColorMap.ETC;

  return (
    <Pressable
      onPress={onPress}
      style={{ borderLeftWidth: 12, borderLeftColor: color }}
      className="mb-3 rounded-2xl bg-white p-5 active:bg-[#FAFAFA]"
    >
      <View className="flex-row items-start gap-2">
        <Text
          style={{ backgroundColor: color, color: darkenColor(color, 140) }}
          className="mt-0.5 shrink-0 overflow-hidden rounded-full px-2.5 py-1 text-xs font-semibold"
        >
          {categoryMap[recruitment.category] ?? "기타"}
        </Text>
        <Text
          className="flex-1 text-[17px] font-bold text-[#2C2C2C]"
          numberOfLines={2}
        >
          {recruitment.title}
        </Text>
      </View>

      <View className="mt-5 flex-row items-center justify-between">
        {/* 서버가 날짜를 주기 전에는 기간 줄을 숨김 */}
        {recruitment.createdAt && recruitment.endAt ? (
          <View className="flex-1 flex-row items-center gap-2">
            <Text className="text-[12px] text-[#989898]" numberOfLines={1}>
              기간 {formatDate(recruitment.createdAt)} ~{" "}
              {formatDate(recruitment.endAt)}
            </Text>
            <Text className="text-[12px] font-medium text-[#5E92F0]">
              {getDday(recruitment.endAt)}
            </Text>
          </View>
        ) : (
          <View className="flex-1" />
        )}

        <View
          style={{ backgroundColor: statusBorderColorMap[status] }}
          className="rounded-full px-3 py-1.5"
        >
          <Text
            style={{ color: statusTextColorMap[status] }}
            className="text-[12px] font-medium"
          >
            {cardStatusMap[status]}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

/* ---------- 카테고리 탭 (모집글 목록 화면과 같은 패턴) ---------- */

function CategoryTabs({
  selected,
  onChange,
}: {
  selected: string;
  onChange: (v: string) => void;
}) {
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const tabLayouts = useRef<Record<string, { x: number; width: number }>>({});

  const springConfig = { damping: 34, stiffness: 450, mass: 1 };

  const handleTabLayout = (value: string) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayouts.current[value] = { x, width };
    if (value === selected) {
      indicatorX.value = x;
      indicatorWidth.value = width;
    }
  };

  const handleSelect = (value: string) => {
    onChange(value);
    const layout = tabLayouts.current[value];
    if (layout) {
      indicatorX.value = withSpring(layout.x, springConfig);
      indicatorWidth.value = withSpring(layout.width, springConfig);
    }
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    left: indicatorX.value,
    width: indicatorWidth.value,
  }));

  return (
    <View className="relative">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="border-b-[0.5px] border-[#D6DDE5]/40"
        contentContainerStyle={{ paddingHorizontal: 8 }}
      >
        {categoryFilterOptions.map((option) => {
          const isActive = selected === option.value;
          return (
            <Pressable
              key={option.value}
              onLayout={handleTabLayout(option.value)}
              onPress={() => handleSelect(option.value)}
              className="items-center justify-center px-4 py-4"
            >
              <Text
                className={`text-[15px] font-bold ${
                  isActive ? "text-[#5E92F0]" : "text-[#CBD2DA]"
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
        <Animated.View
          className="absolute bottom-0 h-0.5 bg-[#5E92F0]"
          style={indicatorStyle}
        />
      </ScrollView>
      <LinearGradient
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,1)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        pointerEvents="none"
        style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 32 }}
      />
    </View>
  );
}
