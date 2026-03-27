import { differenceInDays, addDays, format, parseISO, startOfDay } from 'date-fns';

export function calculateLifeRemaining(lastLogDate: Date | string, frequencyInDays: number): number {
  const lastDate = startOfDay(new Date(lastLogDate));
  const today = startOfDay(new Date());

  const daysPassed = Math.max(0, differenceInDays(today, lastDate));
  const remainingPercent = Math.max(0, 100 - (daysPassed / frequencyInDays) * 100);

  return Number(remainingPercent.toFixed(1));
}

export function getColorForPercentage(percentage: number): string {
  if (percentage > 50) return '#22c55e'; // Vibrant Green (Good)
  if (percentage > 10) return '#f59e0b'; // Amber (Warning)
  return '#ef4444'; // Soft Red (Overdue/Critical)
}

export function getGradientColors(percentage: number): [string, string] {
  if (percentage > 50) return ['#22c55e', '#14b8a6']; // Emerald to Teal
  if (percentage > 10) return ['#f59e0b', '#f97316']; // Amber to Orange
  return ['#ef4444', '#f43f5e']; // Red to Rose (danger pulse)
}

export function calculateDaysRemaining(lastLogDate: Date | string, frequencyInDays: number): number {
  const lastDate = startOfDay(new Date(lastLogDate));
  const today = startOfDay(new Date());
  const daysPassed = differenceInDays(today, lastDate);
  return Math.max(0, frequencyInDays - daysPassed);
}

export function calculateAverageInterval(history: { date: string }[]): number {
  if (history.length < 2) return 0;

  const sortedDates = history
    .map(h => startOfDay(new Date(h.date)))
    .sort((a, b) => b.getTime() - a.getTime());

  let totalDays = 0;
  for (let i = 0; i < sortedDates.length - 1; i++) {
    totalDays += differenceInDays(sortedDates[i], sortedDates[i + 1]);
  }

  return Number((totalDays / (sortedDates.length - 1)).toFixed(1));
}

export function calculatePredictiveDate(
  lastLogDate: Date | string,
  frequencyInDays: number,
  history: { date: string }[]
): { predictedDate: Date; isCustomPrediction: boolean; message: string } {
  const avgInterval = calculateAverageInterval(history);
  const lastDate = new Date(lastLogDate);

  // If we have enough history (at least 3 logs), use AI prediction
  if (history.length >= 3 && avgInterval > 0) {
    const predictedDate = addDays(lastDate, avgInterval);
    return {
      predictedDate,
      isCustomPrediction: true,
      message: `Usually done every ${avgInterval} days. Next predicted: ${format(predictedDate, 'MMM d')}.`,
    };
  }

  // Otherwise use the default frequency
  const predictedDate = addDays(lastDate, frequencyInDays);
  return {
    predictedDate,
    isCustomPrediction: false,
    message: `Target: Every ${frequencyInDays} days`,
  };
}

export function getUrgencyLevel(percentage: number): 'critical' | 'warning' | 'healthy' {
  if (percentage <= 10) return 'critical';
  if (percentage <= 25) return 'warning';
  return 'healthy';
}

export function formatDaysRemaining(days: number): string {
  if (days <= 0) return 'Overdue';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function getGlowStyle(percentage: number): string {
  if (percentage < 10) return 'shadow-glow-red';
  if (percentage <= 25) return 'shadow-glow-orange';
  return '';
}
