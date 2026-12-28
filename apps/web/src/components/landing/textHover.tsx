// 호버하면 회색 글자가 왼쪽부터 #2C2C2C로 물듦 (경계는 그라데이션)
// 배경을 글자 너비의 2.5배로 깔고, 오른쪽 끝(회색) → 왼쪽 끝(검정)으로 옮김
export const TEXT_HOVER =
  'bg-[linear-gradient(90deg,#2C2C2C_40%,#6B7684_60%)] bg-[length:250%_100%] bg-[position:100%_0] bg-clip-text text-transparent transition-[background-position] duration-500 ease-out group-hover:bg-[position:0%_0] hover:bg-[position:0%_0] focus-visible:bg-[position:0%_0]';
