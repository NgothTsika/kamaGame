export type AdminReportStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "DISMISSED";

export type AdminSubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";

export type UserRole = "USER" | "MODERATOR" | "ADMIN";

export type AdminUser = {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  xp: number;
  streak: number;
  createdAt: string;
};

export type MeUser = {
  id: string;
  email: string | null;
  username: string;
  avatar: string | null;
  role: UserRole;
  language: string;
  xp: number;
  streak: number;
  offlineEnabled: boolean;
  createdAt: string;
};

export type ModerationReport = {
  id: string;
  status: AdminReportStatus;
  reason: string;
  description: string | null;
  createdAt: string;
  reporter: {
    id: string;
    username: string;
    email: string | null;
  };
  lesson: {
    id: string;
    title: string;
  } | null;
  submission: {
    id: string;
    title: string;
    status: AdminSubmissionStatus;
  } | null;
};

export type ModerationSubmission = {
  id: string;
  status: AdminSubmissionStatus;
  title: string;
  description: string;
  content: string | null;
  imageUrl: string | null;
  sources: string | null;
  createdAt: string;
  user: {
    id: string;
    username: string;
    email: string | null;
  };
  category: {
    id: string;
    name: string;
  };
  reports: Array<{
    id: string;
    status: AdminReportStatus;
  }>;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  xpRequired: number | null;
  streakRequired: number | null;
  createdAt: string;
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  icon: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminTopic = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminLessonSummary = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  published: boolean;
  order: number;
  xpReward: number;
  isPremium: boolean;
  category: { id: string; name: string; slug: string } | null;
  topic: { id: string; name: string; slug: string } | null;
  _count: { chapters: number; quizzes: number };
};

export type Chapter = {
  id: string;
  lessonId: string;
  title: string;
  coverImage: string | null;
  content: string;
  mediaType: string | null;
  mediaUrl: string | null;
  feedbackQuestion: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type QuizTranslationAdmin = {
  id: string;
  quizId: string;
  language: string;
  question: string;
  options: string[];
  explanation: string | null;
  createdAt: string;
};

export type QuizAdmin = {
  id: string;
  lessonId: string;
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
  type?: "true_false" | "multiple_choice" | "image_choice";
  optionImages?: string[] | null;
  createdAt: string;
  updatedAt: string;
  translations?: QuizTranslationAdmin[];
};

export type CharacterTranslationAdmin = {
  id: string;
  characterId: string;
  language: string;
  name: string;
  description: string;
  story: string | null;
  createdAt: string;
};

export type LessonTranslationAdmin = {
  id: string;
  lessonId: string;
  language: string;
  title: string;
  description: string | null;
  content: string;
  hook: string | null;
  deepDiveContent: string | null;
  createdAt: string;
};

export type AdminLessonDetail = {
  id: string;
  slug: string;
  title: string;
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
  category: { id: string; name: string; slug: string } | null;
  topic: { id: string; name: string; slug: string } | null;
  chapters: Chapter[];
  quizzes: QuizAdmin[];
  translations: LessonTranslationAdmin[];
  createdAt: string;
  updatedAt: string;
};

export type EntityType = "person" | "place" | "event" | "tradition" | "concept";

export type PersonType =
  | "inventor"
  | "doctor"
  | "singer"
  | "artist"
  | "scientist"
  | "philosopher"
  | "athlete"
  | "activist"
  | "leader"
  | string; // Allow custom types

export type PlaceType =
  | "city"
  | "country"
  | "region"
  | "monument"
  | "institution"
  | string; // Allow custom types

export type EventType =
  | "war"
  | "revolution"
  | "discovery"
  | "cultural_event"
  | "natural_disaster"
  | string; // Allow custom types

export type TraditionType =
  | "holiday"
  | "ritual"
  | "art_form"
  | "belief_system"
  | "festival"
  | string; // Allow custom types

export type ConceptType =
  | "movement"
  | "philosophy"
  | "technology"
  | "culture"
  | string; // Allow custom types

export type AdminCharacter = {
  id: string;
  name: string;
  slug: string;
  description: string;
  story: string | null;
  imageUrl: string | null;
  inventionImage: string | null;
  xpThreshold: number | null;
  rarityLevel: string | null;
  categories: Array<{ category: { id: string; name: string; slug: string } }>;
  unlockLessonId: string | null;
  unlockLesson: { id: string; title: string; slug: string } | null;
  createdAt: string;
  updatedAt: string;
  translations?: CharacterTranslationAdmin[];

  // Hierarchical type system
  entityType?: EntityType | null;
  personType?: PersonType | null;
  placeType?: PlaceType | null;
  eventType?: EventType | null;
  traditionType?: TraditionType | null;
  conceptType?: ConceptType | null;

  // Flexible metadata
  metadata?: Record<string, any> | null;

  // Common fields
  birthYear?: number | null;
  endYear?: number | null;
  country?: string | null;
  achievements?: any[] | null;
};

export type AdminCharacterDetail = AdminCharacter & {
  translations: CharacterTranslationAdmin[];
};
