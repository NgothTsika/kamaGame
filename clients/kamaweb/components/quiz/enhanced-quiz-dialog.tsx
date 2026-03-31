"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload } from "@/components/file-upload";
import { Trash2, Plus } from "lucide-react";

export type QuizType = "true_false" | "multiple_choice" | "image_choice";

export interface QuizFormData {
  question: string;
  type: QuizType;
  options: string[];
  optionImages?: string[];
  correctOption: number;
  explanation: string;
  order: number;
  heartLimit: number;
  difficulty?: "easy" | "medium" | "hard";
  timeLimitSeconds?: number;
}

interface EnhancedQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: QuizFormData) => Promise<void>;
  initialData?: Partial<QuizFormData>;
  title?: string;
  lessonId: string;
}

export function EnhancedQuizDialog({
  open,
  onOpenChange,
  onSave,
  initialData,
  title = "New quiz question",
  lessonId,
}: EnhancedQuizDialogProps) {
  const [saving, setSaving] = useState(false);
  const [quizType, setQuizType] = useState<QuizType>(
    (initialData?.type as QuizType) || "multiple_choice",
  );
  const [form, setForm] = useState<QuizFormData>({
    question: initialData?.question || "",
    type: quizType,
    options: initialData?.options || ["", ""],
    optionImages: initialData?.optionImages || [],
    correctOption: initialData?.correctOption || 0,
    explanation: initialData?.explanation || "",
    order: initialData?.order || 0,
    heartLimit: initialData?.heartLimit || 4,
    difficulty: initialData?.difficulty || "medium",
    timeLimitSeconds: initialData?.timeLimitSeconds,
  });

  const handleTypeChange = (newType: QuizType) => {
    setQuizType(newType);
    setForm((f) => ({
      ...f,
      type: newType,
      options:
        newType === "true_false" ? ["True", "False"] : f.options || ["", ""],
      optionImages: newType === "image_choice" ? f.optionImages || [] : [],
    }));
  };

  const addOption = () => {
    setForm((f) => ({
      ...f,
      options: [...f.options, ""],
    }));
  };

  const removeOption = (index: number) => {
    setForm((f) => ({
      ...f,
      options: f.options.filter((_, i) => i !== index),
      correctOption:
        f.correctOption === index
          ? 0
          : f.correctOption > index
            ? f.correctOption - 1
            : f.correctOption,
    }));
  };

  const updateOption = (index: number, value: string) => {
    setForm((f) => ({
      ...f,
      options: f.options.map((opt, i) => (i === index ? value : opt)),
    }));
  };

  const updateOptionImage = (index: number, url: string) => {
    setForm((f) => ({
      ...f,
      optionImages: (f.optionImages || []).map((img, i) =>
        i === index ? url : img,
      ),
    }));
  };

  const handleSave = async () => {
    if (!form.question.trim()) {
      alert("Question is required");
      return;
    }

    if (form.options.length < 2) {
      alert("At least 2 options are required");
      return;
    }

    if (quizType !== "true_false" && form.options.some((opt) => !opt.trim())) {
      alert("All options must be filled");
      return;
    }

    if (form.correctOption >= form.options.length) {
      alert("Correct option index is out of range");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        type: quizType,
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save quiz:", error);
      alert(
        error instanceof Error ? error.message : "Failed to save quiz question",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Create a new quiz question with flexible answer formats
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={quizType}
          onValueChange={(v) => handleTypeChange(v as QuizType)}
          className="flex-1 overflow-hidden flex flex-col"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="true_false">True/False</TabsTrigger>
            <TabsTrigger value="multiple_choice">Multiple Choice</TabsTrigger>
            <TabsTrigger value="image_choice">Image Choice</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto">
            <TabsContent value="true_false" className="grid gap-4 p-4">
              <div className="grid gap-2">
                <Label>Question</Label>
                <Textarea
                  value={form.question}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, question: e.target.value }))
                  }
                  placeholder="Ask a true/false question..."
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-2">
                <Label>Correct Answer</Label>
                <NativeSelect
                  value={String(form.correctOption)}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      correctOption: Number(e.target.value),
                    }))
                  }
                >
                  <NativeSelectOption value="0">True</NativeSelectOption>
                  <NativeSelectOption value="1">False</NativeSelectOption>
                </NativeSelect>
              </div>

              <QuestionsCommonFields form={form} setForm={setForm} />
            </TabsContent>

            <TabsContent value="multiple_choice" className="grid gap-4 p-4">
              <div className="grid gap-2">
                <Label>Question</Label>
                <Textarea
                  value={form.question}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, question: e.target.value }))
                  }
                  placeholder="Ask your question..."
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <Label>Answer Options</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={addOption}
                    disabled={form.options.length >= 6}
                  >
                    <Plus className="size-4 mr-1" />
                    Add option
                  </Button>
                </div>

                <div className="grid gap-3">
                  {form.options.map((option, idx) => (
                    <div key={idx} className="flex gap-2 items-end">
                      <div className="flex-1 grid gap-1">
                        <Label className="text-xs">Option {idx + 1}</Label>
                        <Input
                          value={option}
                          onChange={(e) => updateOption(idx, e.target.value)}
                          placeholder={`Option ${idx + 1}`}
                        />
                      </div>
                      <Button
                        size="sm"
                        variant={
                          form.correctOption === idx ? "default" : "outline"
                        }
                        onClick={() =>
                          setForm((f) => ({
                            ...f,
                            correctOption: idx,
                          }))
                        }
                        title={
                          form.correctOption === idx
                            ? "This is the correct answer"
                            : "Mark as correct"
                        }
                      >
                        {form.correctOption === idx ? "✓" : "○"}
                      </Button>
                      {form.options.length > 2 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeOption(idx)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <QuestionsCommonFields form={form} setForm={setForm} />
            </TabsContent>

            <TabsContent value="image_choice" className="grid gap-4 p-4">
              <div className="grid gap-2">
                <Label>Question</Label>
                <Textarea
                  value={form.question}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, question: e.target.value }))
                  }
                  placeholder="Ask your question..."
                  className="min-h-20"
                />
              </div>

              <div className="grid gap-4">
                <div className="flex items-center justify-between">
                  <Label>Image Options (max 4)</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setForm((f) => ({
                        ...f,
                        optionImages: [...(f.optionImages || []), ""],
                      }));
                    }}
                    disabled={(form.optionImages?.length || 0) >= 4}
                  >
                    <Plus className="size-4 mr-1" />
                    Add image
                  </Button>
                </div>

                <div className="grid gap-4">
                  {(form.optionImages || []).map((image, idx) => (
                    <div key={idx} className="border rounded-lg p-4 grid gap-2">
                      <div className="flex items-center justify-between">
                        <Label>Option {idx + 1} Image</Label>
                        <Button
                          size="sm"
                          variant={
                            form.correctOption === idx ? "default" : "outline"
                          }
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              correctOption: idx,
                            }))
                          }
                          title={
                            form.correctOption === idx
                              ? "This is the correct answer"
                              : "Mark as correct"
                          }
                        >
                          {form.correctOption === idx ? "✓ Correct" : "Mark"}
                        </Button>
                      </div>

                      <FileUpload
                        bucket="quiz-media"
                        folder={lessonId}
                        accepts="image"
                        currentValue={image}
                        onUploadComplete={(url) => updateOptionImage(idx, url)}
                      />

                      {image && (
                        <div className="relative w-full h-32 bg-muted rounded border">
                          <img
                            src={image}
                            alt={`Option ${idx + 1}`}
                            className="w-full h-full object-cover rounded"
                          />
                        </div>
                      )}

                      {(form.optionImages?.length || 0) > 2 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setForm((f) => ({
                              ...f,
                              optionImages: (f.optionImages || []).filter(
                                (_, i) => i !== idx,
                              ),
                            }));
                          }}
                        >
                          <Trash2 className="size-4 mr-1" />
                          Remove image
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <QuestionsCommonFields form={form} setForm={setForm} />
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save question"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QuestionsCommonFields({
  form,
  setForm,
}: {
  form: QuizFormData;
  setForm: (
    update: QuizFormData | ((prev: QuizFormData) => QuizFormData),
  ) => void;
}) {
  return (
    <div className="grid gap-4 border-t pt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label>Difficulty</Label>
          <NativeSelect
            value={form.difficulty}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                difficulty: e.target.value as "easy" | "medium" | "hard",
              }))
            }
          >
            <NativeSelectOption value="easy">Easy</NativeSelectOption>
            <NativeSelectOption value="medium">Medium</NativeSelectOption>
            <NativeSelectOption value="hard">Hard</NativeSelectOption>
          </NativeSelect>
        </div>

        <div className="grid gap-2">
          <Label>Heart Limit</Label>
          <Input
            type="number"
            min="1"
            max="10"
            value={form.heartLimit}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                heartLimit: Number(e.target.value) || 4,
              }))
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label>Time Limit (seconds, optional)</Label>
          <Input
            type="number"
            min="0"
            value={form.timeLimitSeconds || ""}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                timeLimitSeconds: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              }))
            }
            placeholder="No limit"
          />
        </div>

        <div className="grid gap-2">
          <Label>Order</Label>
          <Input
            type="number"
            min="0"
            value={form.order}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                order: Number(e.target.value) || 0,
              }))
            }
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Explanation</Label>
        <Textarea
          value={form.explanation}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              explanation: e.target.value,
            }))
          }
          placeholder="Why is this the correct answer?"
          className="min-h-20"
        />
      </div>
    </div>
  );
}
