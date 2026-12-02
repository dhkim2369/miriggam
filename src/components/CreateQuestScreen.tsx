import { useState } from 'react';
import { ArrowLeft, Calendar } from 'lucide-react';
import { DEADLINE_OPTIONS, buildSubStepsForTask } from '../data/mockData';
import { CreateQuestInput } from '../services/questService';
import { BurdenLevel, DurationOption, SubStepDraft } from '../types';
import { GuardianCat } from './GuardianCat';

interface CreateQuestScreenProps {
  isSubmitting: boolean;
  errorMessage: string | null;
  onBack: () => void;
  onDismissError: () => void;
  onCreateQuest: (input: CreateQuestInput) => Promise<void>;
}

const BURDEN_OPTIONS: BurdenLevel[] = ['하', '중', '상'];
const DURATION_OPTIONS: DurationOption[] = ['15분', '30분', '1시간 이상'];

export function CreateQuestScreen({
  isSubmitting,
  errorMessage,
  onBack,
  onDismissError,
  onCreateQuest,
}: CreateQuestScreenProps) {
  const [title, setTitle] = useState('');
  const [deadlineIdx, setDeadlineIdx] = useState(0);
  const [showDeadlineMenu, setShowDeadlineMenu] = useState(false);
  const [burden, setBurden] = useState<BurdenLevel>('중');
  const [durationOption, setDurationOption] =
    useState<DurationOption>('1시간 이상');
  const [splitEnabled, setSplitEnabled] = useState(true);

  const selectedDeadline = DEADLINE_OPTIONS[deadlineIdx];
  const subSteps: SubStepDraft[] = buildSubStepsForTask(title);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const baseTitle = title.trim() || '기말 발표 준비';

    await onCreateQuest({
      title: baseTitle,
      deadline: selectedDeadline.isoDate,
      difficulty: burden,
      estimatedMinutes: baseDurationMinutes,
      earlyScore: previewPoints,
      bossDamage: previewBossDamage,
      splitEnabled,
      subSteps,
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
        <GuardianCat size={38} />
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
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 기말 발표 준비"
            className="w-full h-[46px] px-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] text-[14px] text-[#1E2024] placeholder:text-[#98999E] focus:outline-none focus:border-[#3B6291]"
          />
        </div>

        <div className="relative">
          <span className="block text-[13px] font-semibold text-[#1E2024] mb-1.5">
            언제까지인가요?
          </span>
          <button
            type="button"
            onClick={() => setShowDeadlineMenu((prev) => !prev)}
            className="w-full h-[46px] px-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] flex items-center gap-2.5 text-[14px] text-[#1E2024] cursor-pointer hover:border-[#CBBFA8] transition-colors"
          >
            <Calendar size={17} className="text-[#3B6291] shrink-0" />
            <span>{selectedDeadline.label}</span>
          </button>

          {showDeadlineMenu && (
            <div className="mt-1.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] divide-y divide-[#EDE6D8] overflow-hidden">
              {DEADLINE_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    setDeadlineIdx(idx);
                    setShowDeadlineMenu(false);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center justify-between cursor-pointer ${
                    idx === deadlineIdx
                      ? 'bg-[#EBF2FA] text-[#3B6291] font-semibold'
                      : 'text-[#1E2024] hover:bg-[#FAF6EE]'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="text-[12px] text-[#6B6D72] tabular-nums">
                    {opt.daysUntilDue}일 뒤
                  </span>
                </button>
              ))}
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

      {/* Sub-steps preview */}
      {splitEnabled && (
        <ul className="px-6 mt-3 divide-y divide-[#EDE6D8]">
          {subSteps.map((step, idx) => (
            <li
              key={step.id}
              className="py-3 flex items-center justify-between gap-2 text-[13.5px]"
            >
              <span className="text-[#1E2024] truncate">
                {idx + 1}. {step.title}
              </span>
              <span className="text-[#6B6D72] tabular-nums shrink-0">
                {step.durationMinutes}분
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Reward Preview */}
      <p className="px-6 mt-4 text-[12.5px] text-[#6B6D72] tabular-nums">
        마감 2일 전까지 끝내면 최대 +{previewPoints}점 · 보스 HP 100 중{' '}
        {previewBossDamage} 감소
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
