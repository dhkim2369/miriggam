import { useEffect, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import { LEAGUE_CHEER_CHIPS, RECOMMENDED_FRIENDS } from '../data/mockData';
import { FriendCandidate, FriendNewsItem, LeagueParticipant } from '../types';
import { GuardianCat } from './GuardianCat';

interface LeagueScreenProps {
  participants: LeagueParticipant[];
  friendNews: FriendNewsItem[];
  onPickMission: () => void;
  onSendCheer: (message: string) => void;
  onAddFriend: (friend: FriendCandidate) => void;
}

const INVITE_CODE = 'MIRI-1202';

export function LeagueScreen({
  participants,
  friendNews,
  onPickMission,
  onSendCheer,
  onAddFriend,
}: LeagueScreenProps) {
  const [sentChip, setSentChip] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const sorted = [...participants].sort((a, b) => b.score - a.score);
  const myIndex = sorted.findIndex((p) => p.isMe);
  const me = sorted[myIndex] ?? sorted[0];
  const nextAbove = myIndex > 0 ? sorted[myIndex - 1] : null;
  const gapToNext = nextAbove ? nextAbove.score - me.score : 0;

  const addedFriendIds = new Set(
    participants.filter((p) => !p.isMe).map((p) => p.id)
  );
  const hasFriends = addedFriendIds.size > 0;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFriends = RECOMMENDED_FRIENDS.filter((friend) =>
    friend.name.toLowerCase().includes(normalizedQuery)
  );

  useEffect(() => {
    if (!addedFeedback) return;
    const timer = window.setTimeout(() => setAddedFeedback(null), 3000);
    return () => window.clearTimeout(timer);
  }, [addedFeedback]);

  useEffect(() => {
    if (!copiedInvite) return;
    const timer = window.setTimeout(() => setCopiedInvite(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copiedInvite]);

  const handleChipClick = (chip: string) => {
    if (!hasFriends) return;
    setSentChip(chip);
    onSendCheer(chip);
  };

  const handleAddFriendClick = (friend: FriendCandidate) => {
    if (addedFriendIds.has(friend.id)) return;
    onAddFriend(friend);
    setAddedFeedback('친구를 추가했어요');
  };

  const handleCopyInviteCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(INVITE_CODE);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = INVITE_CODE;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedInvite(true);
    } catch {
      setCopiedInvite(true);
    }
  };

  const closeSheet = () => {
    setIsSheetOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="pb-6">
      {/* Top Bar */}
      <header className="px-6 pt-5 pb-3 flex items-center justify-between gap-2">
        <h1 className="text-[18px] font-bold tracking-tight text-[#1E2024] whitespace-nowrap shrink-0">
          이번 주 리그
        </h1>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[12.5px] text-[#6B6D72] tabular-nums whitespace-nowrap">
            12월 2일 - 12월 8일
          </span>
          <button
            type="button"
            onClick={() => setIsSheetOpen(true)}
            className="px-2.5 py-1 rounded-full bg-[#FFFDF9] border border-[#E6DEC9] hover:border-[#3B6291] text-[12.5px] font-medium text-[#3B6291] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            + 친구
          </button>
        </div>
      </header>

      {/* Subtle inline confirmation after closing sheet */}
      {addedFeedback && !isSheetOpen && (
        <div className="mx-6 mb-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#DCE5DA] text-[12.5px] font-medium text-[#4B7F61]">
          {addedFeedback}
        </div>
      )}

      {/* Hero League Status */}
      <section className="px-6 pt-2 pb-6">
        <p className="text-[13px] font-medium text-[#3B6291] tabular-nums">
          {nextAbove
            ? `현재 ${me.score}점 · 다음 순위까지 ${gapToNext}점`
            : `현재 ${me.score}점 · 이번 주 1위 유지 중`}
        </p>

        <div className="mt-1.5 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-[25px] font-bold leading-[1.28] tracking-tight text-[#1E2024]">
              {nextAbove
                ? `${nextAbove.name}님과\n${gapToNext}점 차이예요`
                : '이번 주 리그\n1위를 달리고 있어요'}
            </h2>
            <p className="mt-2 text-[13.5px] leading-[1.5] text-[#6B6D72]">
              {nextAbove
                ? '15분 미션 하나만 끝내도 다음 순위에 가까워져요.'
                : '오늘도 15분 미션으로 1위 자리를 지켜보세요.'}
            </p>
          </div>
          <GuardianCat size={82} level={me.level} />
        </div>

        <button
          type="button"
          onClick={onPickMission}
          className="mt-5 w-full h-[52px] rounded-full bg-[#A9C9F0] hover:bg-[#97BCEB] active:scale-[0.99] transition-all text-[15px] font-semibold text-[#1E2024] cursor-pointer"
        >
          지금 미션 고르기
        </button>
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Weekly Standings */}
      <section className="px-6 py-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[16px] font-bold text-[#1E2024]">주간 순위</h3>
          <span className="text-[12px] text-[#6B6D72]">
            선처리 점수 · 난이도 반영
          </span>
        </div>

        <ul className="space-y-1">
          {sorted.map((player, index) => (
            <li
              key={player.id}
              className={`flex items-center justify-between px-3 py-3 rounded-lg transition-colors ${
                player.isMe ? 'bg-[#EBF2FA]' : ''
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <span
                  className={`w-3 text-[13px] font-semibold tabular-nums ${
                    player.isMe ? 'text-[#3B6291]' : 'text-[#6B6D72]'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold text-[#1E2024]">
                    {player.name}
                  </p>
                  <p className="text-[12px] text-[#6B6D72] tabular-nums mt-0.5">
                    Lv.{player.level} · 평균 {player.avgEarlyDays.toFixed(1)}일 먼저 완료
                  </p>
                </div>
              </div>
              <span
                className={`text-[15px] font-bold tabular-nums shrink-0 ${
                  player.isMe ? 'text-[#3B6291]' : 'text-[#1E2024]'
                }`}
              >
                {player.score}점
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-6 border-t border-[#E8E1D3]" />

      {/* Friend Activity & Quick Nudges */}
      <section className="px-6 pt-5 pb-2">
        <h3 className="text-[16px] font-bold text-[#1E2024] mb-3">친구 소식</h3>

        <ul className="space-y-2">
          {friendNews.slice(0, 4).map((item) => (
            <li key={item.id} className="text-[13px] text-[#6B6D72]">
              {item.text}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-2">
          {LEAGUE_CHEER_CHIPS.map((chip) => {
            const isSelected = sentChip === chip;
            return (
              <button
                key={chip}
                type="button"
                disabled={!hasFriends}
                onClick={() => handleChipClick(chip)}
                className={`px-3.5 py-2 rounded-full border text-[12.5px] font-medium transition-colors ${
                  !hasFriends
                    ? 'bg-[#F5EFE3] border-[#E6DEC9] text-[#9A9B9F] cursor-not-allowed'
                    : isSelected
                      ? 'bg-[#EBF2FA] border-[#3B6291] text-[#3B6291] cursor-pointer'
                      : 'bg-[#FFFDF9] border-[#E6DEC9] text-[#1E2024] hover:border-[#3B6291] cursor-pointer'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </section>

      {/* Add Friend Bottom Sheet */}
      {isSheetOpen && (
        <div
          onClick={closeSheet}
          role="dialog"
          aria-modal="true"
          aria-label="친구 추가"
          className="absolute inset-0 z-50 bg-[#1E2024]/30 flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-[#FAF6EE] rounded-t-[24px] border-t border-[#E8E1D3] px-6 pt-3 pb-7 max-h-[82%] flex flex-col shadow-[0_-12px_32px_rgba(30,32,36,0.12)]"
          >
            <div
              className="w-10 h-1 rounded-full bg-[#D8D0C0] mx-auto mb-3.5 shrink-0"
              aria-hidden="true"
            />

            {/* Sheet Header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
              <h2 className="text-[17px] font-bold text-[#1E2024]">친구 추가</h2>
              <button
                type="button"
                onClick={closeSheet}
                aria-label="닫기"
                className="w-8 h-8 -mr-1.5 flex items-center justify-center rounded-full text-[#6B6D72] hover:bg-[#EFE8D8] hover:text-[#1E2024] transition-colors cursor-pointer"
              >
                <X size={19} strokeWidth={1.9} />
              </button>
            </div>

            {/* Nickname Search */}
            <div className="relative mb-3 shrink-0">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86878B] pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="닉네임으로 친구 검색"
                className="w-full h-[44px] pl-9 pr-3.5 rounded-lg bg-[#FFFDF9] border border-[#E6DEC9] text-[13.5px] text-[#1E2024] placeholder:text-[#98999E] focus:outline-none focus:border-[#3B6291]"
              />
            </div>

            {/* Success Feedback */}
            {addedFeedback && (
              <p className="mb-2.5 text-[12.5px] font-medium text-[#4B7F61] shrink-0">
                {addedFeedback}
              </p>
            )}

            {/* Recommended Friends List */}
            <div className="overflow-y-auto no-scrollbar flex-1 min-h-0">
              <p className="text-[12.5px] font-semibold text-[#6B6D72] mb-1.5">
                추천 친구
              </p>

              {filteredFriends.length > 0 ? (
                <ul className="divide-y divide-[#EDE6D8]">
                  {filteredFriends.map((friend) => {
                    const isAdded = addedFriendIds.has(friend.id);
                    return (
                      <li
                        key={friend.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-semibold text-[#1E2024]">
                            {friend.name}
                          </p>
                          <p className="text-[12px] text-[#6B6D72] tabular-nums mt-0.5">
                            Lv.{friend.level} · {friend.score}점
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() => handleAddFriendClick(friend)}
                          className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            isAdded
                              ? 'bg-[#EDE6D8] text-[#6B6D72] cursor-default'
                              : 'bg-[#A9C9F0] hover:bg-[#97BCEB] text-[#1E2024] cursor-pointer'
                          }`}
                        >
                          {isAdded ? '추가됨' : '추가'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="py-6 text-center text-[13px] leading-[1.5] text-[#6B6D72]">
                  아직 찾은 친구가 없어요.
                  <br />
                  아래 초대 코드를 보내 같이 시작해 보세요!
                </p>
              )}
            </div>

            {/* Invite Code Copy */}
            <div className="mt-4 pt-4 border-t border-[#E8E1D3] flex items-center justify-between gap-3 shrink-0">
              <div>
                <p className="text-[11.5px] text-[#6B6D72]">내 초대 코드</p>
                <p className="text-[14px] font-semibold text-[#1E2024] tabular-nums mt-0.5">
                  {INVITE_CODE}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyInviteCode()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#E6DEC9] hover:border-[#3B6291] text-[12.5px] font-medium text-[#1E2024] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {copiedInvite ? (
                  <>
                    <Check size={14} className="text-[#4B7F61]" />
                    <span className="text-[#4B7F61]">복사 완료</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} className="text-[#3B6291]" />
                    <span>초대 코드 복사</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
