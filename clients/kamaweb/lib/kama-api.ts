import type {
  Achievement,
  AdminCategory,
  AdminCharacter,
  AdminCharacterDetail,
  AdminLessonDetail,
  AdminLessonSummary,
  AdminUser,
  CharacterTranslationAdmin,
  LessonTranslationAdmin,
  QuizTranslationAdmin,
  AdminReportStatus,
  AdminSubmissionStatus,
  AdminTopic,
  Chapter,
  MeUser,
  ModerationReport,
  ModerationSubmission,
  QuizAdmin,
} from "@/lib/kama-types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://kamapro-one.vercel.app/api/v1";

type ApiOptions = {
  token?: string;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
};

class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errorBody = (await response.json()) as {
        error?: string;
        message?: string;
      };
      message = errorBody.error ?? errorBody.message ?? message;
    } catch {
      // ignore non-json response body
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export { ApiError, API_BASE_URL };

export async function getMe(token: string): Promise<MeUser> {
  const data = await apiRequest<{ user: MeUser }>("/users/me", { token });
  return data.user;
}

export async function getAdminReports(
  token: string,
  status?: AdminReportStatus,
): Promise<{ reports: ModerationReport[]; total: number }> {
  const query = status ? `?status=${status}` : "";
  return apiRequest<{ reports: ModerationReport[]; total: number }>(
    `/moderation/admin/reports${query}`,
    { token },
  );
}

export async function reviewAdminReport(
  token: string,
  reportId: string,
  status: Exclude<AdminReportStatus, "OPEN">,
): Promise<ModerationReport> {
  const data = await apiRequest<{ report: ModerationReport }>(
    `/moderation/admin/reports/${reportId}/review`,
    {
      token,
      method: "PATCH",
      body: { status },
    },
  );
  return data.report;
}

export async function getAdminSubmissions(
  token: string,
  status?: AdminSubmissionStatus,
): Promise<{ submissions: ModerationSubmission[]; total: number }> {
  const query = status ? `?status=${status}` : "";
  return apiRequest<{ submissions: ModerationSubmission[]; total: number }>(
    `/moderation/admin/submissions${query}`,
    { token },
  );
}

export async function approveSubmission(token: string, submissionId: string) {
  return apiRequest<{ submission: ModerationSubmission }>(
    `/moderation/admin/submissions/${submissionId}/approve`,
    {
      token,
      method: "PATCH",
    },
  );
}

export async function rejectSubmission(
  token: string,
  submissionId: string,
  reason: string,
) {
  return apiRequest<{ submission: ModerationSubmission }>(
    `/moderation/admin/submissions/${submissionId}/reject`,
    {
      token,
      method: "PATCH",
      body: { reason },
    },
  );
}

export async function getAchievementsCatalog(
  token: string,
): Promise<Achievement[]> {
  const data = await apiRequest<{ achievements: Achievement[] }>(
    "/achievements/catalog",
    {
      token,
    },
  );
  return data.achievements;
}

export async function createAchievement(
  token: string,
  payload: {
    name: string;
    description: string;
    icon?: string;
    xpRequired?: number;
    streakRequired?: number;
  },
): Promise<Achievement> {
  const data = await apiRequest<{ achievement: Achievement }>(
    "/achievements/catalog",
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.achievement;
}

// ---------- Content admin (ADMIN / MODERATOR) ----------

export async function getAdminCategories(
  token: string,
): Promise<AdminCategory[]> {
  const data = await apiRequest<{ categories: AdminCategory[] }>(
    "/content/admin/categories",
    {
      token,
    },
  );
  return data.categories;
}

export async function createAdminCategory(
  token: string,
  payload: {
    name: string;
    slug?: string;
    description?: string | null;
    coverImage?: string | null;
    icon?: string | null;
    order?: number;
  },
): Promise<AdminCategory> {
  const data = await apiRequest<{ category: AdminCategory }>(
    "/content/admin/categories",
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.category;
}

export async function updateAdminCategory(
  token: string,
  categoryId: string,
  payload: Partial<{
    name: string;
    slug: string;
    description: string | null;
    coverImage: string | null;
    icon: string | null;
    order: number;
  }>,
): Promise<AdminCategory> {
  const data = await apiRequest<{ category: AdminCategory }>(
    `/content/admin/categories/${categoryId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.category;
}

export async function deleteAdminCategory(token: string, categoryId: string) {
  await apiRequest<void>(`/content/admin/categories/${categoryId}`, {
    token,
    method: "DELETE",
  });
}

export async function getAdminTopics(token: string): Promise<AdminTopic[]> {
  const data = await apiRequest<{ topics: AdminTopic[] }>(
    "/content/admin/topics",
    { token },
  );
  return data.topics;
}

export async function createAdminTopic(
  token: string,
  payload: {
    name: string;
    slug?: string;
    description?: string | null;
    parentId?: string | null;
  },
): Promise<AdminTopic> {
  const data = await apiRequest<{ topic: AdminTopic }>(
    "/content/admin/topics",
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.topic;
}

export async function updateAdminTopic(
  token: string,
  topicId: string,
  payload: Partial<{
    name: string;
    slug: string;
    description: string | null;
    parentId: string | null;
  }>,
): Promise<AdminTopic> {
  const data = await apiRequest<{ topic: AdminTopic }>(
    `/content/admin/topics/${topicId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.topic;
}

export async function deleteAdminTopic(token: string, topicId: string) {
  await apiRequest<void>(`/content/admin/topics/${topicId}`, {
    token,
    method: "DELETE",
  });
}

export async function getAdminLessons(
  token: string,
  published?: "all" | "true" | "false",
): Promise<AdminLessonSummary[]> {
  const q = published && published !== "all" ? `?published=${published}` : "";
  const data = await apiRequest<{ lessons: AdminLessonSummary[] }>(
    `/content/admin/lessons${q}`,
    { token },
  );
  return data.lessons;
}

export async function getAdminLesson(
  token: string,
  lessonId: string,
): Promise<AdminLessonDetail> {
  const data = await apiRequest<{ lesson: AdminLessonDetail }>(
    `/content/admin/lessons/${lessonId}`,
    { token },
  );
  return data.lesson;
}

export async function createAdminLesson(
  token: string,
  payload: {
    title: string;
    slug?: string;
    description?: string | null;
    content?: string;
    hook?: string | null;
    coverImage?: string | null;
    xpReward?: number;
    isPremium?: boolean;
    published?: boolean;
    order?: number;
    categoryId?: string | null;
    topicId?: string | null;
    deepDiveContent?: string | null;
  },
): Promise<AdminLessonDetail> {
  const data = await apiRequest<{ lesson: AdminLessonDetail }>(
    "/content/admin/lessons",
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.lesson;
}

export async function updateAdminLesson(
  token: string,
  lessonId: string,
  payload: Partial<{
    title: string;
    slug: string;
    description: string | null;
    content: string;
    hook: string | null;
    coverImage: string | null;
    xpReward: number;
    isPremium: boolean;
    published: boolean;
    order: number;
    categoryId: string | null;
    topicId: string | null;
    deepDiveContent: string | null;
  }>,
): Promise<AdminLessonDetail> {
  const data = await apiRequest<{ lesson: AdminLessonDetail }>(
    `/content/admin/lessons/${lessonId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.lesson;
}

export async function deleteAdminLesson(token: string, lessonId: string) {
  await apiRequest<void>(`/content/admin/lessons/${lessonId}`, {
    token,
    method: "DELETE",
  });
}

export async function createAdminChapter(
  token: string,
  lessonId: string,
  payload: {
    title: string;
    content: string;
    coverImage?: string | null;
    mediaType?: string | null;
    mediaUrl?: string | null;
    feedbackQuestion?: string | null;
    order?: number;
  },
): Promise<Chapter> {
  const data = await apiRequest<{ chapter: Chapter }>(
    `/content/admin/lessons/${lessonId}/chapters`,
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.chapter;
}

export async function updateAdminChapter(
  token: string,
  chapterId: string,
  payload: Partial<{
    title: string;
    content: string;
    coverImage: string | null;
    mediaType: string | null;
    mediaUrl: string | null;
    feedbackQuestion: string | null;
    order: number;
  }>,
): Promise<Chapter> {
  const data = await apiRequest<{ chapter: Chapter }>(
    `/content/admin/chapters/${chapterId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.chapter;
}

export async function deleteAdminChapter(token: string, chapterId: string) {
  await apiRequest<void>(`/content/admin/chapters/${chapterId}`, {
    token,
    method: "DELETE",
  });
}

export async function createAdminQuiz(
  token: string,
  lessonId: string,
  payload: {
    question: string;
    options: string[];
    correctOption: number;
    explanation?: string | null;
    order?: number;
    heartLimit?: number;
    timeLimitSeconds?: number | null;
    difficulty?: string | null;
    isActive?: boolean;
    tags?: string[];
    topicId?: string | null;
  },
): Promise<QuizAdmin> {
  const data = await apiRequest<{ quiz: QuizAdmin }>(
    `/content/admin/lessons/${lessonId}/quizzes`,
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.quiz;
}

export async function updateAdminQuiz(
  token: string,
  quizId: string,
  payload: Partial<{
    question: string;
    options: string[];
    correctOption: number;
    explanation: string | null;
    order: number;
    heartLimit: number;
    timeLimitSeconds: number | null;
    difficulty: string | null;
    isActive: boolean;
    tags: string[];
    topicId: string | null;
  }>,
): Promise<QuizAdmin> {
  const data = await apiRequest<{ quiz: QuizAdmin }>(
    `/content/admin/quizzes/${quizId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.quiz;
}

export async function deleteAdminQuiz(token: string, quizId: string) {
  await apiRequest<void>(`/content/admin/quizzes/${quizId}`, {
    token,
    method: "DELETE",
  });
}

export async function getQuizTranslations(
  token: string,
  quizId: string,
): Promise<QuizTranslationAdmin[]> {
  const data = await apiRequest<{ translations: QuizTranslationAdmin[] }>(
    `/content/admin/quizzes/${quizId}/translations`,
    { token },
  );
  return data.translations;
}

export async function createQuizTranslation(
  token: string,
  quizId: string,
  payload: {
    language: string;
    question: string;
    options: string[];
    explanation?: string | null;
  },
): Promise<QuizTranslationAdmin> {
  const data = await apiRequest<{ translation: QuizTranslationAdmin }>(
    `/content/admin/quizzes/${quizId}/translations`,
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.translation;
}

export async function updateQuizTranslation(
  token: string,
  translationId: string,
  payload: Partial<{
    language: string;
    question: string;
    options: string[];
    explanation: string | null;
  }>,
): Promise<QuizTranslationAdmin> {
  const data = await apiRequest<{ translation: QuizTranslationAdmin }>(
    `/content/admin/quiz-translations/${translationId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.translation;
}

export async function deleteQuizTranslation(
  token: string,
  translationId: string,
) {
  await apiRequest<void>(`/content/admin/quiz-translations/${translationId}`, {
    token,
    method: "DELETE",
  });
}

export async function getLessonTranslations(
  token: string,
  lessonId: string,
): Promise<LessonTranslationAdmin[]> {
  const data = await apiRequest<{ translations: LessonTranslationAdmin[] }>(
    `/content/admin/lessons/${lessonId}/translations`,
    { token },
  );
  return data.translations;
}

export async function createLessonTranslation(
  token: string,
  lessonId: string,
  payload: {
    language: string;
    title: string;
    description?: string | null;
    content: string;
    hook?: string | null;
    deepDiveContent?: string | null;
  },
): Promise<LessonTranslationAdmin> {
  const data = await apiRequest<{ translation: LessonTranslationAdmin }>(
    `/content/admin/lessons/${lessonId}/translations`,
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.translation;
}

export async function updateLessonTranslation(
  token: string,
  translationId: string,
  payload: Partial<{
    language: string;
    title: string;
    description: string | null;
    content: string;
    hook: string | null;
    deepDiveContent: string | null;
  }>,
): Promise<LessonTranslationAdmin> {
  const data = await apiRequest<{ translation: LessonTranslationAdmin }>(
    `/content/admin/translations/${translationId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.translation;
}

export async function deleteLessonTranslation(
  token: string,
  translationId: string,
) {
  await apiRequest<void>(`/content/admin/translations/${translationId}`, {
    token,
    method: "DELETE",
  });
}

export async function getAdminCharacters(
  token: string,
): Promise<AdminCharacter[]> {
  const data = await apiRequest<{ characters: AdminCharacter[] }>(
    "/content/admin/characters",
    {
      token,
    },
  );
  return data.characters;
}

export async function createAdminCharacter(
  token: string,
  payload: {
    name: string;
    slug?: string;
    description: string;
    story?: string | null;
    imageUrl?: string | null;
    inventionImage?: string | null;
    xpThreshold?: number | null;
    rarityLevel?: string | null;
    categoryId?: string | null;
    unlockLessonId?: string | null;
    characterType?: string;
    birthYear?: number | null;
    deathYear?: number | null;
    country?: string | null;
    achievements?: string[];
    metadata?: Record<string, any>;
  },
): Promise<AdminCharacter> {
  const data = await apiRequest<{ character: AdminCharacter }>(
    "/content/admin/characters",
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.character;
}

export async function updateAdminCharacter(
  token: string,
  characterId: string,
  payload: Partial<{
    name: string;
    slug: string;
    description: string;
    story: string | null;
    imageUrl: string | null;
    inventionImage: string | null;
    xpThreshold: number | null;
    rarityLevel: string | null;
    categoryId: string | null;
    unlockLessonId: string | null;
    entityType: string;
    personType: string | null;
    placeType: string | null;
    eventType: string | null;
    traditionType: string | null;
    conceptType: string | null;
    birthYear: number | null;
    endYear: number | null;
    country: string | null;
    achievements: string[];
    metadata: Record<string, any>;
  }>,
): Promise<AdminCharacter> {
  const data = await apiRequest<{ character: AdminCharacter }>(
    `/content/admin/characters/${characterId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.character;
}

export async function deleteAdminCharacter(token: string, characterId: string) {
  await apiRequest<void>(`/content/admin/characters/${characterId}`, {
    token,
    method: "DELETE",
  });
}

export async function getAdminCharacter(
  token: string,
  characterId: string,
): Promise<AdminCharacterDetail> {
  const data = await apiRequest<{ character: AdminCharacterDetail }>(
    `/content/admin/characters/${characterId}`,
    {
      token,
    },
  );
  return data.character;
}

export async function createCharacterTranslation(
  token: string,
  characterId: string,
  payload: {
    language: string;
    name: string;
    description: string;
    story?: string | null;
  },
): Promise<CharacterTranslationAdmin> {
  const data = await apiRequest<{ translation: CharacterTranslationAdmin }>(
    `/content/admin/characters/${characterId}/translations`,
    {
      token,
      method: "POST",
      body: payload,
    },
  );
  return data.translation;
}

export async function updateCharacterTranslation(
  token: string,
  translationId: string,
  payload: {
    language: string;
    name: string;
    description: string;
    story?: string | null;
  },
): Promise<CharacterTranslationAdmin> {
  const data = await apiRequest<{ translation: CharacterTranslationAdmin }>(
    `/content/admin/character-translations/${translationId}`,
    {
      token,
      method: "PATCH",
      body: payload,
    },
  );
  return data.translation;
}

export async function deleteCharacterTranslation(
  token: string,
  translationId: string,
): Promise<void> {
  await apiRequest<void>(
    `/content/admin/character-translations/${translationId}`,
    {
      token,
      method: "DELETE",
    },
  );
}

// ==================== Users (Admin) ====================

export async function getAdminUsers(token: string): Promise<AdminUser[]> {
  const data = await apiRequest<{ users: AdminUser[] }>("/users/admin", {
    token,
  });
  return data.users;
}

export async function updateAdminUser(
  token: string,
  userId: string,
  payload: { role?: string; xp?: number },
): Promise<AdminUser> {
  const data = await apiRequest<{ user: AdminUser }>(`/users/admin/${userId}`, {
    token,
    method: "PATCH",
    body: payload,
  });
  return data.user;
}

export async function deleteAdminUser(token: string, userId: string) {
  await apiRequest<void>(`/users/admin/${userId}`, {
    token,
    method: "DELETE",
  });
}
