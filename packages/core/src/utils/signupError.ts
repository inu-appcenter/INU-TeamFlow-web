import { isAxiosError } from "axios";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 회원가입 실패 응답을 짧은 안내 문구로 바꿈 (닉네임 중복은 따로 처리) */
export const getSignupErrorMessage = (error: unknown) => {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    // 409: 아이디·이메일 중복 → 서버가 어떤 값이 겹쳤는지 알려줌
    if (status === 409) {
      return typeof serverMessage === "string" && serverMessage
        ? serverMessage
        : "이미 사용 중인 아이디 또는 이메일이에요";
    }
    if (status === 400) return "입력 정보를 다시 확인해주세요";
  }
  return "회원가입에 실패했어요. 다시 시도해주세요";
};

/** 409 아이디 중복 (아이디·이메일·닉네임이 같은 코드라 message로 구분) */
export const isDuplicateUsernameError = (error: unknown) =>
  isAxiosError(error) &&
  error.response?.status === 409 &&
  String(error.response.data?.message ?? "").includes("아이디");
