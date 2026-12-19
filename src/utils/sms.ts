import type { Report } from '../types';

const EMERGENCY_SMS_NUMBER = '112';

/**
 * Builds a short, structured plain-text SMS body for weak/no-data rural networks.
 * Kept under ~160-320 characters so it sends reliably over 2G SMS.
 */
export function buildSmsBody(report: Report, hospitalName: string): string {
  const cues = report.injuryCues.length > 0 ? report.injuryCues.join(', ') : 'none reported';
  const coords = `${report.location.lat.toFixed(5)},${report.location.lng.toFixed(5)}`;
  return [
    `GOLDENROUTE CRASH REPORT ${report.id}`,
    `Victims: ${report.victimCount}`,
    `Awake: ${report.conscious} | Bleeding: ${report.heavyBleeding} | Breathing: ${report.breathing}`,
    `Cues: ${cues}`,
    `Loc: ${coords}`,
    `Landmark: ${report.location.landmark || 'Not provided'}`,
    `Target Hosp: ${hospitalName}`,
  ].join('\n');
}

export function buildSmsUri(report: Report, hospitalName: string): string {
  const body = encodeURIComponent(buildSmsBody(report, hospitalName));
  return `sms:${EMERGENCY_SMS_NUMBER}?body=${body}`;
}
