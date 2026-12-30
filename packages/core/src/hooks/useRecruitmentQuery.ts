import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getRecruitments,
  getMyRecruitments,
  getRecruitmentDetail,
  createRecruitment,
  updateRecruitment,
  deleteRecruitment,
  applyRecruitment,
  getRecruitmentApplications,
  getMyApplications,
  getApplicationDetail,
  updateApplicationStatus,
  cancelApplication,
  getInfoPostRecruitments,
} from "@moimi/core/api/recruitment";
import type {
  RecruitmentCreateRequest,
  RecruitmentUpdateRequest,
  ApplicationCreateRequest,
  ApplicationStatusUpdateRequest,
} from "@moimi/core/types/recruitment";
import { mypagePostKeys } from "./useMypagePostQuery";

export const recruitmentKeys = {
  all: () => ["recruitments"] as const,
  detail: (id: number) => ["recruitments", id] as const,
  applications: (id: number) => ["recruitments", id, "applications"] as const,
  myRecruitments: () => ["recruitments", "me"] as const,
  myApplications: () => ["applications", "me"] as const,
  applicationDetail: (id: number) => ["applications", id] as const,
};

export const useRecruitments = (
  page = 0,
  size = 10,
  keyword?: string,
  category?: string
) =>
  useQuery({
    queryKey: [...recruitmentKeys.all(), page, size, keyword, category],
    queryFn: () => getRecruitments(page, size, keyword, category),
    placeholderData: keepPreviousData,
  });

export const useMyRecruitments = (page = 0, size = 10) =>
  useQuery({
    queryKey: [...recruitmentKeys.myRecruitments(), page, size],
    queryFn: () => getMyRecruitments(page, size),
  });

export const useRecruitmentDetail = (recruitmentId: number) =>
  useQuery({
    queryKey: recruitmentKeys.detail(recruitmentId),
    queryFn: () => getRecruitmentDetail(recruitmentId),
  });

export const useRecruitmentApplications = (
  recruitmentId: number,
  page = 0,
  size = 10
) =>
  useQuery({
    queryKey: [...recruitmentKeys.applications(recruitmentId), page, size],
    queryFn: () => getRecruitmentApplications(recruitmentId, page, size),
  });

export const useMyApplications = (page = 0, size = 10) =>
  useQuery({
    queryKey: [...recruitmentKeys.myApplications(), page, size],
    queryFn: () => getMyApplications(page, size),
  });

export const useApplicationDetail = (applicationId: number) =>
  useQuery({
    queryKey: recruitmentKeys.applicationDetail(applicationId),
    queryFn: () => getApplicationDetail(applicationId),
  });

export const useCreateRecruitment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecruitmentCreateRequest) => createRecruitment(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

export const useUpdateRecruitment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      recruitmentId,
      body,
    }: {
      recruitmentId: number;
      body: RecruitmentUpdateRequest;
    }) => updateRecruitment(recruitmentId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

export const useDeleteRecruitment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (recruitmentId: number) => deleteRecruitment(recruitmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

export const useApplyRecruitment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      recruitmentId,
      body,
    }: {
      recruitmentId: number;
      body: ApplicationCreateRequest;
    }) => applyRecruitment(recruitmentId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      applicationId,
      body,
    }: {
      applicationId: number;
      body: ApplicationStatusUpdateRequest;
    }) => updateApplicationStatus(applicationId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

export const useCancelApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (applicationId: number) => cancelApplication(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["recruitments"] });
      queryClient.invalidateQueries({ queryKey: mypagePostKeys.all() });
    },
  });
};

// 정보글 하나에 붙는 모집글은 많지 않아서 한 번에 받고, 탭·페이지는 화면에서 나눔
const INFO_POST_RECRUITMENTS_FETCH_SIZE = 100;

export const useInfoPostRecruitments = (infoPostId: number, enabled = true) =>
  useQuery({
    queryKey: [...recruitmentKeys.all(), "infoPost", infoPostId],
    queryFn: () =>
      getInfoPostRecruitments(infoPostId, 0, INFO_POST_RECRUITMENTS_FETCH_SIZE),
    enabled: enabled && !!infoPostId,
  });
