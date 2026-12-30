import type { VocabCard } from '../types/vocab';

/**
 * Leitner SRS intervals in days:
 * Level 1 = 1 day, Level 2 = 3 days, Level 3 = 7 days, Level 4 = 14 days, Level 5 = 30 days.
 */
export const SRS_INTERVAL_DAYS: Record<number, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export function isCardDue(card: VocabCard, now = new Date()): boolean {
  const dueTime = new Date(card.nextReviewAt).getTime();
  if (Number.isNaN(dueTime)) return true;
  return dueTime <= now.getTime();
}

export function gradeCardSRS(
  card: VocabCard,
  remembered: boolean,
  now = new Date()
): Pick<VocabCard, 'srsLevel' | 'nextReviewAt'> {
  if (!remembered) {
    // Chưa nhớ: về Level 1, ôn lại ngay
    return {
      srsLevel: 1,
      nextReviewAt: now.toISOString(),
    };
  }

  // Đã nhớ: tăng Level +1 (tối đa 5) và giãn ngày ôn theo mốc Leitner (Lv1=1d, Lv2=3d, Lv3=7d, Lv4=14d, Lv5=30d)
  const currentLevel = Math.min(5, Math.max(1, card.srsLevel || 1));
  const daysToAdd = SRS_INTERVAL_DAYS[currentLevel] ?? 1;
  const nextLevel = Math.min(5, currentLevel + 1);
  const nextDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

  return {
    srsLevel: nextLevel,
    nextReviewAt: nextDate.toISOString(),
  };
}

export function formatRelativeDue(isoDate: string, now = new Date()): string {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return 'Đến hạn ôn';

  const diffMs = target - now.getTime();
  if (diffMs <= 0) return 'Cần ôn ngay';

  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (diffHours < 24) return `Còn ${diffHours} giờ`;

  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return `Sau ${diffDays} ngày`;
}
