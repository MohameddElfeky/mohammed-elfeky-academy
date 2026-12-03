"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
} from "lucide-react";
import { useAcademyTheme } from "./ThemeProvider";
import { playEncouragingSound, playPositiveSound } from "@/lib/audio";
import type { ActivityRecord } from "@/lib/types";

interface Props {
  lessonId: number;
  activities: ActivityRecord[];
  isLoggedIn: boolean;
}

const ACTIVITY_LABELS: Record<string, string> = {
  mcq: "اختيار من متعدد",
  true_false: "صح أو خطأ",
  fill_blank: "أكمل الفراغ",
  drag_drop: "اسحب وأفلت",
  order_words: "رتب الكلمات والجمل",
  match_columns: "صِل بين العمودين",
  highlight_correct: "حدد الإجابة الصحيحة",
  analytical: "التفكير والتحليل والاستنتاج",
};

export function InteractiveActivityPlayer({
  lessonId,
  activities,
  isLoggedIn,
}: Props) {
  const { soundMuted, soundVolume, setSoundMuted, setSoundVolume } =
    useAcademyTheme();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSimple, setSelectedSimple] = useState<string>("");
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [dragMap, setDragMap] = useState<Record<string, string>>({});
  const [activeDragItem, setActiveDragItem] = useState<string | null>(null);
  const [matchMap, setMatchMap] = useState<Record<string, string>>({});
  const [activeMatchLeft, setActiveMatchLeft] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    status: "correct" | "try_again";
    message: string;
    detail?: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);

  const activity = activities[currentIndex];

  const parsedOptions = useMemo(() => {
    if (!activity) return null;
    try {
      return JSON.parse(activity.options_json);
    } catch {
      return [];
    }
  }, [activity]);

  const parsedCorrect = useMemo(() => {
    if (!activity) return null;
    try {
      return JSON.parse(activity.correct_answer_json);
    } catch {
      return "";
    }
  }, [activity]);

  if (!activities.length) {
    return (
      <div className="surface-card rounded-3xl p-8 text-center text-sm text-slate-500">
        لا توجد أنشطة تفاعلية مضافة لهذا الدرس بعد. يمكن إضافتها من لوحة التحكم.
      </div>
    );
  }

  function resetCurrentInputs() {
    setSelectedSimple("");
    setOrderedWords([]);
    setDragMap({});
    setActiveDragItem(null);
    setMatchMap({});
    setActiveMatchLeft(null);
    setFeedback(null);
  }

  function goToActivity(idx: number) {
    setCurrentIndex(idx);
    resetCurrentInputs();
  }

  async function handleCheck() {
    if (!activity) return;
    let isCorrect = false;

    if (
      ["mcq", "true_false", "fill_blank", "highlight_correct", "analytical"].includes(
        activity.type
      )
    ) {
      isCorrect =
        selectedSimple.trim().toLowerCase() ===
        String(parsedCorrect).trim().toLowerCase();
    } else if (activity.type === "order_words") {
      const target = Array.isArray(parsedCorrect) ? parsedCorrect : [];
      isCorrect =
        orderedWords.length === target.length &&
        orderedWords.every((w, i) => w === target[i]);
    } else if (activity.type === "drag_drop" || activity.type === "match_columns") {
      const expected = parsedCorrect as Record<string, string>;
      const keys = Object.keys(expected || {});
      isCorrect =
        keys.length > 0 && keys.every((k) => dragOrMatchLookup(k) === expected[k]);
    }

    function dragOrMatchLookup(key: string) {
      return activity.type === "drag_drop" ? dragMap[key] : matchMap[key];
    }

    if (isCorrect) {
      playPositiveSound(soundVolume, soundMuted);
      setFeedback({
        status: "correct",
        message: "أحسنت يا بطل! إجابة صحيحة ومتميزة 🌟",
        detail:
          activity.explanation ||
          "إتقان رائع للقاعدة، استمر في التقدم نحو القمة!",
      });

      if (!solvedIds.includes(activity.id)) {
        const nextSolved = [...solvedIds, activity.id];
        const nextPoints = totalPoints + activity.points;
        setSolvedIds(nextSolved);
        setTotalPoints(nextPoints);

        if (isLoggedIn) {
          fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lesson_id: lessonId,
              completed: nextSolved.length === activities.length,
              activity_score: Math.round(
                (nextSolved.length / activities.length) * 100
              ),
              points_earned: activity.points,
            }),
          }).catch(() => {});
        }
      }
    } else {
      playEncouragingSound(soundVolume, soundMuted);
      setFeedback({
        status: "try_again",
        message: "محاولة رائعة! أنت قريب جدًا، جرب مرة أخرى 💪",
        detail: activity.hint || "تأمل السؤال مرة أخرى واستعن بالتلميح.",
      });
    }
  }

  return (
    <div className="surface-card rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header + Sound Settings Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0D9488] mb-1">
            <Sparkles className="w-4 h-4" />
            <span>
              النشاط {currentIndex + 1} من {activities.length} •{" "}
              {ACTIVITY_LABELS[activity.type] || activity.type}
            </span>
          </div>
          <h3 className="text-lg font-extrabold text-[#0A192F] dark:text-white">
            الأنشطة التفاعلية والتعزيز الفوري
          </h3>
        </div>

        {/* Sound Volume & Mute Controller */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl surface-muted border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setSoundMuted(!soundMuted)}
            className="text-slate-700 dark:text-slate-200 hover:text-[#0D9488]"
            title={soundMuted ? "تشغيل المؤثرات الصوتية" : "إيقاف المؤثرات الصوتية"}
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#0D9488]" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={soundMuted ? 0 : soundVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSoundVolume(v);
              if (v > 0 && soundMuted) setSoundMuted(false);
            }}
            aria-label="مستوى الصوت"
            className="w-20 accent-[#14B8A6]"
          />
          <span className="text-xs font-bold text-[#B8911E] dark:text-[#F3D778] flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" />
            {totalPoints} نقطة
          </span>
        </div>
      </div>

      {/* Activity Stepper Pills */}
      <div className="flex flex-wrap gap-2">
        {activities.map((act, idx) => {
          const isSolved = solvedIds.includes(act.id);
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => goToActivity(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                isCurrent
                  ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
                  : isSolved
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300"
                  : "border-slate-200 dark:border-slate-700 hover:border-[#14B8A6]"
              }`}
            >
              {isSolved ? "✓ " : ""}نشاط {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Question Prompt */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
        <p className="text-base sm:text-lg font-extrabold text-[#0A192F] dark:text-white leading-relaxed">
          {activity.question}
        </p>
      </div>

      {/* Activity Renderer by Type */}
      {["mcq", "true_false", "analytical", "highlight_correct"].includes(
        activity.type
      ) && (
        <div
          className={`grid gap-3 ${
            activity.type === "highlight_correct"
              ? "grid-cols-2 sm:grid-cols-4"
              : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {(Array.isArray(parsedOptions) ? parsedOptions : []).map(
            (opt: string, i: number) => {
              const selected = selectedSimple === opt;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSelectedSimple(opt);
                    setFeedback(null);
                  }}
                  className={`p-4 rounded-2xl border-2 text-right font-bold text-sm sm:text-base transition ${
                    selected
                      ? "border-[#14B8A6] bg-[#14B8A6]/10 text-[#0A192F] dark:text-white shadow-sm"
                      : "border-slate-200 dark:border-slate-700 hover:border-[#D4AF37]"
                  }`}
                >
                  {opt}
                </button>
              );
            }
          )}
        </div>
      )}

      {activity.type === "fill_blank" && (
        <div className="space-y-3">
          <input
            type="text"
            value={selectedSimple}
            onChange={(e) => {
              setSelectedSimple(e.target.value);
              setFeedback(null);
            }}
            placeholder="اكتب الكلمة المناسبة هنا أو اخترها من الأسفل..."
            className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-transparent text-base font-bold focus:outline-none focus:border-[#14B8A6]"
          />
          {Array.isArray(parsedOptions) && parsedOptions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsedOptions.map((opt: string, i: number) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSelectedSimple(opt);
                    setFeedback(null);
                  }}
                  className={`px-4 py-2 rounded-xl border text-sm font-bold transition ${
                    selectedSimple === opt
                      ? "bg-[#0A192F] text-[#F3D778] border-[#0A192F]"
                      : "border-slate-200 dark:border-slate-700 hover:border-[#14B8A6]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activity.type === "order_words" && (
        <div className="space-y-4">
          <div className="min-h-16 p-4 rounded-2xl border-2 border-dashed border-[#14B8A6]/50 bg-[#14B8A6]/5 flex flex-wrap gap-2 items-center">
            {orderedWords.length === 0 ? (
              <span className="text-xs text-slate-500">
                اضغط على الكلمات بالترتيب الصحيح لتكوين الجملة هنا...
              </span>
            ) : (
              orderedWords.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => {
                    setOrderedWords((prev) => prev.filter((_, i) => i !== idx));
                    setFeedback(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0A192F] text-[#F3D778] font-bold text-sm shadow-sm hover:opacity-85"
                >
                  {word} ×
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {(Array.isArray(parsedOptions) ? parsedOptions : []).map(
              (word: string, i: number) => {
                const used = orderedWords.includes(word);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={used}
                    onClick={() => {
                      setOrderedWords((prev) => [...prev, word]);
                      setFeedback(null);
                    }}
                    className={`px-4 py-2 rounded-xl border text-sm font-bold transition ${
                      used
                        ? "opacity-40 cursor-not-allowed border-slate-200"
                        : "border-slate-300 dark:border-slate-700 hover:border-[#D4AF37]"
                    }`}
                  >
                    {word}
                  </button>
                );
              }
            )}
          </div>
        </div>
      )}

      {activity.type === "drag_drop" && parsedOptions && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            اسحب كل عنصر إلى الخانة المناسبة (أو اضغط على العنصر ثم اضغط على التصنيف):
          </p>
          <div className="flex flex-wrap gap-2">
            {(parsedOptions.items || []).map((item: string) => (
              <button
                key={item}
                type="button"
                draggable
                onDragStart={() => setActiveDragItem(item)}
                onClick={() => setActiveDragItem(item)}
                className={`px-4 py-2 rounded-xl border-2 font-bold text-sm cursor-grab transition ${
                  activeDragItem === item
                    ? "border-[#D4AF37] bg-[#D4AF37]/20"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {item} {dragMap[item] ? `← (${dragMap[item]})` : ""}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(parsedOptions.targets || []).map((target: string) => {
              const assigned = Object.entries(dragMap)
                .filter(([, t]) => t === target)
                .map(([item]) => item);
              return (
                <div
                  key={target}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (activeDragItem) {
                      setDragMap((prev) => ({
                        ...prev,
                        [activeDragItem]: target,
                      }));
                      setActiveDragItem(null);
                      setFeedback(null);
                    }
                  }}
                  onClick={() => {
                    if (activeDragItem) {
                      setDragMap((prev) => ({
                        ...prev,
                        [activeDragItem]: target,
                      }));
                      setActiveDragItem(null);
                      setFeedback(null);
                    }
                  }}
                  className="p-4 rounded-2xl border-2 border-dashed border-[#14B8A6]/60 bg-[#14B8A6]/5 min-h-24 cursor-pointer"
                >
                  <div className="text-sm font-extrabold text-[#0D9488] mb-2">
                    {target}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {assigned.map((a) => (
                      <span
                        key={a}
                        className="px-3 py-1 rounded-lg bg-[#0A192F] text-[#F3D778] text-xs font-bold"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activity.type === "match_columns" && parsedOptions && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            اختر عنصرًا من العمود الأيمن ثم اضغط على ما يناسبه في العمود الأيسر:
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              {(parsedOptions.left || []).map((leftItem: string) => (
                <button
                  key={leftItem}
                  type="button"
                  onClick={() => setActiveMatchLeft(leftItem)}
                  className={`w-full p-3 rounded-xl border-2 text-right font-bold text-sm transition ${
                    activeMatchLeft === leftItem
                      ? "border-[#D4AF37] bg-[#D4AF37]/15"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {leftItem}{" "}
                  {matchMap[leftItem] && (
                    <span className="text-xs text-[#0D9488]">
                      ← {matchMap[leftItem]}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {(parsedOptions.right || []).map((rightItem: string) => (
                <button
                  key={rightItem}
                  type="button"
                  onClick={() => {
                    if (activeMatchLeft) {
                      setMatchMap((prev) => ({
                        ...prev,
                        [activeMatchLeft]: rightItem,
                      }));
                      setActiveMatchLeft(null);
                      setFeedback(null);
                    }
                  }}
                  className="w-full p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-[#14B8A6] text-right font-bold text-sm transition"
                >
                  {rightItem}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCheck}
            className="px-6 py-3 rounded-2xl bg-gradient-to-l from-[#14B8A6] to-[#0D9488] text-white font-extrabold text-sm shadow-md hover:brightness-105 transition"
          >
            تحقق من الإجابة
          </button>
          <button
            type="button"
            onClick={resetCurrentInputs}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>

        {currentIndex < activities.length - 1 && (
          <button
            type="button"
            onClick={() => goToActivity(currentIndex + 1)}
            className="px-5 py-3 rounded-2xl bg-[#0A192F] text-[#F3D778] font-bold text-sm"
          >
            النشاط التالي ←
          </button>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`animate-pop-celebrate rounded-2xl p-5 border-2 ${
            feedback.status === "correct"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200"
              : "bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-900 dark:text-amber-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.status === "correct" ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <HelpCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="font-extrabold text-base">{feedback.message}</div>
              {feedback.detail && (
                <p className="text-sm leading-relaxed opacity-90">
                  {feedback.status === "try_again" ? "تلميح مساعد: " : "التفسير: "}
                  {feedback.detail}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
