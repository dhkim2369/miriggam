import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pencil,
  Plus,
} from 'lucide-react';
import { buildSubStepsForTask } from '../data/mockData';
import { CreateQuestInput } from '../services/questService';
import { BurdenLevel, DurationOption, SubStepDraft } from '../types';
import { GuardianCat } from './GuardianCat';

interface CreateQuestScreenProps {
  guardianLevel?: number;
  isSubmitting: boolean;
  errorMessage: string | null;
  onBack: () => void;
  onDismissError: () => void;
  onCreateQuest: (input: CreateQuestInput) => Promise<void>;
}

const STEP_DURATION_PRESETS = [10, 15, 20, 30, 45, 60];

const BURDEN_OPTIONS: BurdenLevel[] = ['하', '중', '상'];
const DURATION_OPTIONS: DurationOption[] = ['15분', '30분', '1시간 이상'];
const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatKoreanDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = WEEKDAYS_KO[date.getDay()];
  return `${month}월 ${day}일 ${weekday}요일`;
}

function getNextFriday(from: Date): Date {
  const day = from.getDay();
  const diff = (5 - day + 7) % 7 || 7;
  return addDays(from, diff);
}

export function CreateQuestScreen({
  guardianLevel = 2,
  isSubmitting,
  errorMessage,
  onBack,
  onDismissError,
  onCreateQuest,
}: CreateQuestScreenProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const defaultDeadline = useMemo(() => addDays(today, 3), [today]);

  const [title, setTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>(defaultDeadline);
  const [calendarMonth, setCalendarMonth] = useState<Date>(
    () => new Date(defaultDeadline.getFullYear(), defaultDeadline.getMonth(), 1)
  );
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false);
  const [burden, setBurden] = useState<BurdenLevel>('중');
  const [durationOption, setDurationOption] =
    useState<DurationOption>('1시간 이상');
  const [splitEnabled, setSplitEnabled] = useState(true);
  const [subSteps, setSubSteps] = useState<SubStepDraft[]>(() =>
    buildSubStepsForTask('')
  );
  const [hasCustomizedSteps, setHasCustomizedSteps] = useState(false);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [draftStepTitle, setDraftStepTitle] = useState('');
  const [draftStepMinutes, setDraftStepMinutes] = useState(15);

  const selectedIso = toIsoDate(selectedDate);
  const daysUntilDue = Math.max(
    0,
    Math.round((selectedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  );

  const quickPresets = useMemo(
    () => [
      { label: '내일', date: addDays(today, 1) },
      { label: '3일 뒤', date: addDays(today, 3) },
      { label: '이번 주 금', date: getNextFriday(today) },
      { label: '일주일 뒤', date: addDays(today, 7) },
    ],
    [today]
  );

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [calendarMonth]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!hasCustomizedSteps) {
      setSubSteps(buildSubStepsForTask(nextTitle));
    }
  };

  const startEditingStep = (step: SubStepDraft) => {
    if (editingStepId && editingStepId !== step.id) {
      commitEditingStep();
    }
    setEditingStepId(step.id);
    setDraftStepTitle(step.title);
    setDraftStepMinutes(step.durationMinutes);
  };

  const commitEditingStep = (): SubStepDraft[] => {
    if (!editingStepId) return subSteps;
    const trimmed = draftStepTitle.trim();
    const safeMinutes = Math.min(120, Math.max(5, draftStepMinutes));
    const next = subSteps.map((step) =>
      step.id === editingStepId
        ? {
            ...step,
            title: trimmed || step.title,
            durationMinutes: safeMinutes,
          }
        : step
    );
    setSubSteps(next);
    setHasCustomizedSteps(true);
    setEditingStepId(null);
    return next;
  };

  const cancelEditingStep = () => {
    setEditingStepId(null);
  };

  const handleDeleteStep = (stepId: string) => {
    if (subSteps.length <= 1) return;
    setSubSteps((prev) => prev.filter((step) => step.id !== stepId));
    setHasCustomizedSteps(true);
    if (editingStepId === stepId) {
      setEditingStepId(null);
    }
  };

  const handleAddStep = () => {
    if (subSteps.length >= 6) return;
    const baseSteps = editingStepId ? commitEditingStep() : subSteps;
    const newStep: SubStepDraft = {
      id: `step-${Date.now()}`,
      title: '새 세부 단계',
      durationMinutes: 15,
    };
    setSubSteps([...baseSteps, newStep]);
    setHasCustomizedSteps(true);
    setEditingStepId(newStep.id);
    setDraftStepTitle(newStep.title);
    setDraftStepMinutes(newStep.durationMinutes);
  };

  const handleResetSubSteps = () => {
    setSubSteps(buildSubStepsForTask(title));
    setHasCustomizedSteps(false);
    setEditingStepId(null);
  };

  const burdenMultiplier = burden === '하' ? 0.8 : burden === '상' ? 1.3 : 1;
  const baseDurationMinutes =
    durationOption === '15분' ? 15 : durationOption === '30분' ? 30 : 60;

  const previewPoints = splitEnabled
    ? Math.round(120 * burdenMultiplier)
    : Math.round(
        (baseDurationMinutes === 15
          ? 30
          : baseDurationMinutes === 30
            ? 45
            : 65) * burdenMultiplier
      );

  const previewBossDamage = splitEnabled
    ? Math.round(45 * burdenMultiplier)
    : Math.round(
        (baseDurationMinutes === 15
          ? 10
          : baseDurationMinutes === 30
            ? 15
            : 25) * burdenMultiplier
      );

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setShowDeadlinePicker(false);
  };

  const canGoPrevMonth =
    calendarMonth.getFullYear() > today.getFullYear() ||
    (calendarMonth.getFullYear() === today.getFullYear() &&
      calendarMonth.getMonth() > today.getMonth());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const baseTitle = title.trim() || '기말 발표 준비';
    const finalizedSteps = editingStepId ? commitEditingStep() : subSteps;

    await onCreateQuest({
      title: baseTitle,
      deadline: selectedIso,
      difficulty: burden,
      estimatedMinutes: baseDurationMinutes,
      earlyScore: previewPoints,
      bossDamage: previewBossDamage,
      splitEnabled,
      subSteps: finalizedSteps,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="pb-6">
      {/* Top Bar */}
      <header className="px-5 pt-4 pb-1 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-9 h-9 -ml-1.5 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} strokeWidth={1.9} />
        </button>
        <GuardianCat size={38} level={guardianLevel} />
      </header>

      {/* Title */}
      <div className="px-6 pt-2 pb-5">
        <h1 className="text-[26px] font-bold tracking-tight text-[#1E2024]">
          새 퀘스트 만들기
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6B6D72]">
          큰 과제도 오늘 할 만큼만 쪼개볼까요?
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mx-6 mb-4 px-4 py-3 rounded-xl bg-[#FFFDF9] border border-[#E2B8B5] text-[12.5px] text-[#8A3B36] flex items-center justify-between gap-2"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="text-[#6B6D72] shrink-0 cursor-pointer"
          >
            닫기
          </button>
        </div>
      )}

      {/* Form Fields */}
      <div className="px-6 space-y-4">
        <div>
          <label
            htmlFor="quest-title-input"
            className="block text-[13px] font-semibold text-[#1E2024] mb-1.5"
          >
            무엇을 해야 하나요?
          </label>
          <input
            id="quest-title-input"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="예: 기말 발표 준비"
            className="w-full h-[46px] px-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] text-[14px] text-[#1E2024] placeholder:text-[#98999E] focus:outline-none focus:border-[#3B6291]"
          />
        </div>

        <div>
          <span className="block text-[13px] font-semibold text-[#1E2024] mb-1.5">
            언제까지인가요?
          </span>
          <button
            type="button"
            onClick={() => setShowDeadlinePicker((prev) => !prev)}
            className="w-full h-[46px] px-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] flex items-center justify-between gap-2.5 text-[14px] text-[#1E2024] cursor-pointer hover:border-[#CBBFA8] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Calendar size={17} className="text-[#3B6291] shrink-0" />
              <span>{formatKoreanDate(selectedDate)}</span>
            </span>
            <span className="text-[12px] font-medium text-[#3B6291] tabular-nums">
              {daysUntilDue === 0 ? '오늘 마감' : `D-${daysUntilDue}`}
            </span>
          </button>

          {showDeadlinePicker && (
            <div className="mt-2 rounded-xl bg-[#FFFDF9] border border-[#E6DEC9] p-3.5 space-y-3">
              {/* Quick presets */}
              <div className="flex flex-wrap gap-1.5">
                {quickPresets.map((preset) => {
                  const isActive = toIsoDate(preset.date) === selectedIso;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleSelectDate(preset.date)}
                      className={`px-3 py-1.5 rounded-full text-[12px] border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#A9C9F0] border-[#A9C9F0] font-semibold text-[#1E2024]'
                          : 'bg-[#FAF6EE] border-[#E6DEC9] text-[#4E5055] hover:border-[#3B6291]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Month Header */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={!canGoPrevMonth}
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  aria-label="이전 달"
                  className="w-8 h-8 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#FAF6EE] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-[13.5px] font-semibold text-[#1E2024] tabular-nums">
                  {calendarMonth.getFullYear()}년 {calendarMonth.getMonth() + 1}월
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  aria-label="다음 달"
                  className="w-8 h-8 flex items-center justify-center rounded-full text-[#1E2024] hover:bg-[#FAF6EE] cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Weekday Header */}
              <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#86878B]">
                {WEEKDAYS_KO.map((day) => (
                  <span key={day} className="py-1">
                    {day}
                  </span>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <span key={`empty-${idx}`} className="h-8" />;
                  }
                  const cellIso = toIsoDate(cell);
                  const isPast = cell.getTime() < today.getTime();
                  const isToday = cellIso === toIsoDate(today);
                  const isSelected = cellIso === selectedIso;

                  return (
                    <button
                      key={cellIso}
                      type="button"
                      disabled={isPast}
                      onClick={() => handleSelectDate(cell)}
                      className={`mx-auto w-8 h-8 rounded-full text-[12.5px] tabular-nums flex items-center justify-center transition-colors ${
                        isPast
                          ? 'text-[#C6BEB0] cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#A9C9F0] font-bold text-[#1E2024] cursor-pointer'
                            : isToday
                              ? 'border border-[#3B6291] font-semibold text-[#3B6291] hover:bg-[#EBF2FA] cursor-pointer'
                              : 'text-[#1E2024] hover:bg-[#FAF6EE] cursor-pointer'
                      }`}
                    >
                      {cell.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div>
          <span className="block text-[13px] font-semibold text-[#1E2024] mb-1.5">
            부담 정도
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {BURDEN_OPTIONS.map((level) => {
              const active = burden === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setBurden(level)}
                  className={`h-[42px] rounded-full border text-[13.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#A9C9F0] border-[#A9C9F0] font-semibold text-[#1E2024]'
                      : 'bg-[#FFFDF9] border-[#E6DEC9] font-medium text-[#4E5055] hover:border-[#CBBFA8]'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-[13px] font-semibold text-[#1E2024] mb-1.5">
            예상 시간
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {DURATION_OPTIONS.map((opt) => {
              const active = durationOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDurationOption(opt)}
                  className={`h-[42px] rounded-full border text-[13.5px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#A9C9F0] border-[#A9C9F0] font-semibold text-[#1E2024]'
                      : 'bg-[#FFFDF9] border-[#E6DEC9] font-medium text-[#4E5055] hover:border-[#CBBFA8]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-6 my-5 border-t border-[#E8E1D3]" />

      {/* Split into small steps toggle */}
      <div className="px-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold text-[#1E2024]">
            작은 단계로 나누기
          </h2>
          <p className="mt-0.5 text-[12px] text-[#6B6D72]">
            완벽하게 하려 하지 말고, 먼저 가볍게 시작해요.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={splitEnabled}
          aria-label="작은 단계로 나누기"
          onClick={() => setSplitEnabled((prev) => !prev)}
          className={`w-[48px] h-[28px] rounded-full p-[3px] transition-colors shrink-0 cursor-pointer ${
            splitEnabled ? 'bg-[#A9C9F0]' : 'bg-[#D6CFC0]'
          }`}
        >
          <span
            className={`block w-[22px] h-[22px] rounded-full bg-white shadow-xs transition-transform ${
              splitEnabled ? 'translate-x-[20px]' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Sub-steps preview & inline editing */}
      {splitEnabled && (
        <div className="px-6 mt-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-[11.5px] text-[#86878B]">
              단계를 두 번 누르거나 연필을 눌러 수정해요
            </p>
            {hasCustomizedSteps && (
              <button
                type="button"
                onClick={handleResetSubSteps}
                className="text-[11.5px] font-medium text-[#3B6291] hover:underline shrink-0 cursor-pointer"
              >
                추천으로 되돌리기
              </button>
            )}
          </div>

          <ul className="divide-y divide-[#EDE6D8]">
            {subSteps.map((step, idx) => {
              const isEditing = editingStepId === step.id;
              if (isEditing) {
                return (
                  <li key={step.id} className="py-2.5">
                    <div className="rounded-xl bg-[#FFFDF9] border border-[#3B6291] p-3 space-y-2.5">
                      <div>
                        <label
                          htmlFor={`step-title-${step.id}`}
                          className="block text-[11.5px] font-medium text-[#6B6D72] mb-1"
                        >
                          {idx + 1}단계 이름
                        </label>
                        <input
                          id={`step-title-${step.id}`}
                          type="text"
                          autoFocus
                          value={draftStepTitle}
                          onChange={(e) => setDraftStepTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              commitEditingStep();
                            } else if (e.key === 'Escape') {
                              e.preventDefault();
                              cancelEditingStep();
                            }
                          }}
                          placeholder="단계 이름을 입력해 주세요"
                          className="w-full h-[40px] px-3 rounded-lg bg-[#FAF6EE] border border-[#E6DEC9] text-[13.5px] text-[#1E2024] focus:outline-none focus:border-[#3B6291]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11.5px] font-medium text-[#6B6D72]">
                            예상 시간
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setDraftStepMinutes((m) => Math.max(5, m - 5))
                              }
                              aria-label="5분 줄이기"
                              className="w-6 h-6 rounded-full bg-[#FAF6EE] border border-[#E6DEC9] flex items-center justify-center text-[#4E5055] hover:border-[#3B6291] cursor-pointer"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-[12.5px] font-semibold text-[#1E2024] tabular-nums min-w-[38px] text-center">
                              {draftStepMinutes}분
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftStepMinutes((m) => Math.min(120, m + 5))
                              }
                              aria-label="5분 늘리기"
                              className="w-6 h-6 rounded-full bg-[#FAF6EE] border border-[#E6DEC9] flex items-center justify-center text-[#4E5055] hover:border-[#3B6291] cursor-pointer"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {STEP_DURATION_PRESETS.map((mins) => {
                            const active = draftStepMinutes === mins;
                            return (
                              <button
                                key={mins}
                                type="button"
                                onClick={() => setDraftStepMinutes(mins)}
                                className={`px-2.5 py-1 rounded-full text-[11.5px] border tabular-nums transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#A9C9F0] border-[#A9C9F0] font-semibold text-[#1E2024]'
                                    : 'bg-[#FAF6EE] border-[#E6DEC9] text-[#4E5055] hover:border-[#3B6291]'
                                }`}
                              >
                                {mins}분
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-2">
                        {subSteps.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteStep(step.id)}
                            className="text-[12px] font-medium text-[#8A3B36] hover:underline cursor-pointer"
                          >
                            단계 삭제
                          </button>
                        ) : (
                          <span />
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={cancelEditingStep}
                            className="px-3 py-1.5 rounded-full text-[12px] text-[#6B6D72] hover:bg-[#FAF6EE] cursor-pointer"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={commitEditingStep}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] text-[12px] font-semibold text-[#1E2024] cursor-pointer"
                          >
                            <Check size={13} strokeWidth={2.4} />
                            <span>확인</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={step.id}
                  onDoubleClick={() => startEditingStep(step)}
                  className="py-3 flex items-center justify-between gap-2 text-[13.5px] select-none"
                >
                  <span className="text-[#1E2024] truncate">
                    {idx + 1}. {step.title}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[#6B6D72] tabular-nums">
                      {step.durationMinutes}분
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditingStep(step)}
                      aria-label={`${idx + 1}단계 수정`}
                      className="w-7 h-7 -mr-1 rounded-full flex items-center justify-center text-[#86878B] hover:text-[#3B6291] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
                    >
                      <Pencil size={13.5} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {subSteps.length < 6 && (
            <button
              type="button"
              onClick={handleAddStep}
              className="mt-1.5 inline-flex items-center gap-1 py-1.5 text-[12.5px] font-medium text-[#3B6291] hover:underline cursor-pointer"
            >
              <Plus size={14} />
              <span>단계 추가</span>
            </button>
          )}
        </div>
      )}

      {/* Reward Preview */}
      <p className="px-6 mt-4 text-[12.5px] text-[#6B6D72] tabular-nums">
        {splitEnabled
          ? daysUntilDue === 0
            ? `오늘 안에 끝내면 최대 +${previewPoints}점 · 퀘스트 보스 HP 100을 ${subSteps.length}단계로 깎아 토벌`
            : `마감(${daysUntilDue}일 뒤)보다 미리 끝내면 최대 +${previewPoints}점 · 퀘스트 보스 HP 100을 ${subSteps.length}단계로 깎아 토벌`
          : daysUntilDue === 0
            ? `오늘 안에 끝내면 최대 +${previewPoints}점 · 과제 보스 HP ${previewBossDamage} 감소`
            : `마감(${daysUntilDue}일 뒤)보다 미리 끝내면 최대 +${previewPoints}점 · 과제 보스 HP ${previewBossDamage} 감소`}
      </p>

      {/* Bottom Submit CTA */}
      <div className="px-6 pt-5 pb-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] disabled:opacity-60 active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
        >
          {isSubmitting
            ? '저장하고 있어요...'
            : splitEnabled
              ? '미션으로 쪼개기'
              : '미션 추가하기'}
        </button>
        <p className="mt-3 text-center text-[12px] text-[#6B6D72]">
          나중에 언제든 수정할 수 있어요.
        </p>
      </div>
    </form>
  );
}
