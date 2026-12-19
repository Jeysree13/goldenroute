import type { AppSettings, Report, User } from '../types';

const KEYS = {
  settings: 'goldenroute_settings_v2',
  reports: 'goldenroute_reports_v1',
  users: 'goldenroute_users_v1',
  currentUser: 'goldenroute_current_user_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in prototype mode (e.g. large scene photos).
  }
}

export function loadSettings(fallback: AppSettings): AppSettings {
  return { ...fallback, ...readJson<Partial<AppSettings>>(KEYS.settings, {}) };
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.settings, settings);
}

export function loadReports(seedReports: Report[]): Report[] {
  return readJson<Report[]>(KEYS.reports, seedReports);
}

export function saveReports(reports: Report[]): void {
  writeJson(KEYS.reports, reports);
}

export function loadUsers(seedUsers: User[]): User[] {
  return readJson<User[]>(KEYS.users, seedUsers);
}

export function saveUsers(users: User[]): void {
  writeJson(KEYS.users, users);
}

export function loadCurrentUser(): User | null {
  return readJson<User | null>(KEYS.currentUser, null);
}

export function saveCurrentUser(user: User | null): void {
  writeJson(KEYS.currentUser, user);
}
