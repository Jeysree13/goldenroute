import type { Report, SeverityLevel } from '../types';

/**
 * Classifies report severity deterministically from triage answers.
 * Used for consistent icon + label + border styling across Responder and Hospital screens.
 */
export function getReportSeverity(report: Pick<Report, 'conscious' | 'heavyBleeding' | 'breathing' | 'victimCount'>): SeverityLevel {
  if (report.breathing === 'no' || report.conscious === 'no') {
    return 'critical';
  }
  if (
    report.heavyBleeding === 'yes' ||
    report.breathing === 'unknown' ||
    report.conscious === 'unknown' ||
    report.victimCount > 1
  ) {
    return 'urgent';
  }
  return 'standard';
}

export function formatRelativeMinutes(isoDate: string): number {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  return Math.max(0, Math.round(diffMs / 60000));
}

export function generateReportId(): string {
  const num = Math.floor(1100 + Math.random() * 8800);
  return `rep-${num}`;
}
