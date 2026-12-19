import { isAxiosError } from "axios";

export const NICKNAME_MAX_LENGTH = 20;
export const NICKNAME_DUPLICATE_MESSAGE = "이미 사용 중인 닉네임이에요";

/**
 * 409는 아이디·이메일·닉네임 중복이 모두 같은 코드라 message로 구분
 * 서버가 errorCode를 주게 되면 이 함수만 바꾸면 됨
 */
export const isDuplicateNicknameError = (error: unknown) =>
  isAxiosError(error) &&
  error.response?.status === 409 &&
  String(error.response.data?.message ?? "").includes("닉네임");
