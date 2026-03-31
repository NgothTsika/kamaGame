"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, BookOpen, ArrowLeft } from "lucide-react";
import {
  EnhancedQuizDialog,
  type QuizFormData,
  type QuizType,
} from "@/components/quiz/enhanced-quiz-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { getAdminToken } from "@/lib/admin-auth";
import {
  createAdminQuiz,
  deleteAdminQuiz,
  getAdminTopics,
  updateAdminQuiz,
  getAdminLessons,
} from "@/lib/kama-api";
import type {
  AdminTopic,
  QuizAdmin,
  AdminLessonSummary,
} from "@/lib/kama-types";

export default function QuizzesPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<AdminTopic[]>([]);
  const [lessons, setLessons] = useState<AdminLessonSummary[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [quizType, setQuizType] = useState<"lesson" | "topic">("lesson");

  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<string>("");
  const [editingQuiz, setEditingQuiz] = useState<QuizAdmin | null>(null);

  const load = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    try {
      const [t, l] = await Promise.all([
        getAdminTopics(token),
        getAdminLessons(token),
      ]);
      setTopics(t);
      setLessons(l);
      if (t.length > 0 && !selectedTopic) {
        setSelectedTopic(t[0].id);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [selectedTopic]);

  useEffect(() => {
    void load();
  }, [load]);

  const lessonsByTopic = selectedTopic
    ? lessons.filter((l) => l.topic?.id === selectedTopic)
    : [];

  function openNewQuiz(lessonOrTopicId: string) {
    setSelectedLesson(lessonOrTopicId);
    setEditingQuiz(null);
    setQuizOpen(true);
  }

  function openEditQuiz(quiz: QuizAdmin) {
    setSelectedLesson(quiz.lessonId);
    setEditingQuiz(quiz);
    setQuizOpen(true);
  }

  async function saveQuiz(data: QuizFormData) {
    const token = getAdminToken();
    if (!token || !selectedLesson) return;

    try {
      const payload = {
        question: data.question.trim(),
        options: data.options,
        correctOption: data.correctOption,
        explanation: data.explanation.trim() || null,
        order: data.order,
        heartLimit: data.heartLimit,
        type: data.type,
        optionImages: data.optionImages || null,
        difficulty: data.difficulty || null,
        timeLimitSeconds: data.timeLimitSeconds || null,
      };

      if (editingQuiz) {
        await updateAdminQuiz(token, editingQuiz.id, payload);
        toast.success("Quiz updated");
      } else {
        await createAdminQuiz(token, selectedLesson, payload);
        toast.success("Quiz added");
      }
      setQuizOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Quiz save failed");
    }
  }

  async function deleteQuiz(quiz: QuizAdmin) {
    if (!confirm("Delete this quiz question?")) return;
    const token = getAdminToken();
    if (!token) return;
    try {
      await deleteAdminQuiz(token, quiz.id);
      toast.success("Quiz deleted");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading quizzes…</p>;
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => router.back()}
            title="Go back to content hub"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Quiz Management
            </h2>
            <p className="text-sm text-muted-foreground">
              Create and manage quizzes by type
            </p>
          </div>
        </div>
      </div>

      {/* Quiz Type Selector */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Quiz Type</Label>
          <NativeSelect
            value={quizType}
            onChange={(e) => setQuizType(e.target.value as "lesson" | "topic")}
          >
            <NativeSelectOption value="lesson">
              Lesson Quizzes (End of Lesson)
            </NativeSelectOption>
            <NativeSelectOption value="topic">
              Topic Quizzes (Quiz Mode - 1v1/Solo)
            </NativeSelectOption>
          </NativeSelect>
        </div>
        {quizType === "lesson" && (
          <div>
            <Label>Filter by Topic</Label>
            <NativeSelect
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
            >
              <NativeSelectOption value="">All topics</NativeSelectOption>
              {topics.map((t) => (
                <NativeSelectOption key={t.id} value={t.id}>
                  {t.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        )}
      </div>

      {/* LESSON QUIZZES SECTION */}
      {quizType === "lesson" ? (
        selectedTopic ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              {topics.find((t) => t.id === selectedTopic)?.name}
            </h3>

            {lessonsByTopic.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No lessons in this topic
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {lessonsByTopic.map((lesson) => (
                  <Card key={lesson.id} className="flex flex-col">
                    <CardHeader className="flex-1">
                      <div className="flex items-start gap-2">
                        <BookOpen className="size-4 mt-1 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base line-clamp-2">
                            {lesson.title}
                          </CardTitle>
                          <CardDescription className="text-xs mt-1">
                            {lesson._count.quizzes} quizzes
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {lesson._count.quizzes > 0 ? (
                        <p className="text-xs text-muted-foreground">
                          {lesson._count.quizzes} quiz question(s)
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No quizzes yet
                        </p>
                      )}
                      <Button
                        onClick={() => openNewQuiz(lesson.id)}
                        className="w-full"
                        size="sm"
                      >
                        <Plus className="size-3" />
                        Add Quiz
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Select a topic to view lessons
          </p>
        )
      ) : (
        /* TOPIC QUIZZES SECTION */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Topic Quiz Banks</h3>
            <p className="text-xs text-muted-foreground">
              Quizzes available for solo/1v1 play
            </p>
          </div>

          {topics.length === 0 ? (
            <p className="text-sm text-muted-foreground">No topics available</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topics.map((topic) => (
                <Card key={topic.id} className="flex flex-col">
                  <CardHeader className="flex-1">
                    <CardTitle className="text-base">{topic.name}</CardTitle>
                    <CardDescription className="text-xs mt-1">
                      Topic quiz bank
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-muted-foreground">
                      Create quizzes for this topic that players can play in
                      quiz mode
                    </p>
                    <Button
                      onClick={() => {
                        setSelectedTopic(topic.id);
                        openNewQuiz(topic.id);
                      }}
                      className="w-full"
                      size="sm"
                    >
                      <Plus className="size-3" />
                      Add Topic Quiz
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Enhanced Quiz Dialog */}
      <EnhancedQuizDialog
        open={quizOpen}
        onOpenChange={setQuizOpen}
        onSave={saveQuiz}
        initialData={
          editingQuiz
            ? {
                question: editingQuiz.question,
                type: (editingQuiz.type as QuizType) || "multiple_choice",
                options: editingQuiz.options,
                optionImages: editingQuiz.optionImages || undefined,
                correctOption: editingQuiz.correctOption,
                explanation: editingQuiz.explanation || "",
                order: editingQuiz.order,
                heartLimit: editingQuiz.heartLimit,
                difficulty: editingQuiz.difficulty as
                  | "easy"
                  | "medium"
                  | "hard"
                  | null as "easy" | "medium" | "hard" | undefined,
                timeLimitSeconds: editingQuiz.timeLimitSeconds || undefined,
              }
            : undefined
        }
        title={editingQuiz ? "Edit Quiz" : "Create New Quiz"}
        lessonId={selectedLesson}
      />
    </div>
  );
}
