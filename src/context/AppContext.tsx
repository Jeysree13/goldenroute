import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import hospitalsJson from '../data/hospitals.json';
import reportsJson from '../data/reports.json';
import usersJson from '../data/users.json';
import { translate } from '../i18n';
import type {
  Answer,
  AppSettings,
  Hospital,
  Language,
  Report,
  ReportStatus,
  RoutingResult,
  ScreenId,
  TextSize,
  ThemePreference,
  User,
  UserRole,
} from '../types';
import { deriveInjuryCues, routeToHospital } from '../utils/routing';
import { generateReportId } from '../utils/severity';
import {
  loadCurrentUser,
  loadReports,
  loadSettings,
  loadUsers,
  saveCurrentUser,
  saveReports,
  saveSettings,
  saveUsers,
} from '../utils/storage';

export const DEFAULT_CRASH_LOCATION = {
  lat: 12.426,
  lng: 78.215,
  landmark: 'Near NH-44 Milestone 142, Kaveripattinam bypass',
};

export interface DraftReport {
  victimCount: number;
  conscious: Answer;
  heavyBleeding: Answer;
  breathing: Answer;
  lat: number;
  lng: number;
  landmark: string;
  photoUrl?: string;
}

const DEFAULT_DRAFT: DraftReport = {
  victimCount: 1,
  conscious: 'unknown',
  heavyBleeding: 'unknown',
  breathing: 'unknown',
  lat: DEFAULT_CRASH_LOCATION.lat,
  lng: DEFAULT_CRASH_LOCATION.lng,
  landmark: DEFAULT_CRASH_LOCATION.landmark,
};

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  hasChosenLanguage: false,
  theme: 'light',
  textSize: 'normal',
  simulateOffline: false,
};

interface AppContextValue {
  settings: AppSettings;
  isOnline: boolean;
  screen: ScreenId;
  navigate: (next: ScreenId) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  setLanguage: (lang: Language, markChosen?: boolean) => void;
  setTheme: (theme: ThemePreference) => void;
  setTextSize: (size: TextSize) => void;
  setSimulateOffline: (val: boolean) => void;

  // Data
  hospitals: Hospital[];
  reports: Report[];
  activeReportId: string | null;
  setActiveReportId: (id: string | null) => void;
  activeReport: Report | null;
  getHospitalById: (id: string) => Hospital | undefined;

  // Draft emergency flow
  draft: DraftReport;
  updateDraft: (patch: Partial<DraftReport>) => void;
  resetDraft: () => void;
  draftRouting: RoutingResult;
  submitDraftReport: (sentVia: 'app' | 'sms' | 'queued') => Report;
  updateReportStatus: (reportId: string, status: ReportStatus) => void;

  // Auth / Role-based accounts (mock OTP: 123456)
  users: User[];
  currentUser: User | null;
  findUserByMobile: (mobile: string) => User | undefined;
  loginWithMobile: (mobile: string) => User | null;
  registerUser: (input: {
    name: string;
    mobile: string;
    language: Language;
    role: UserRole;
    organizationName?: string;
  }) => User;
  approveCurrentUserDemo: () => void;
  logout: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const hospitals = hospitalsJson as Hospital[];
  const seedReports = reportsJson as Report[];
  const seedUsers = usersJson as User[];

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings(DEFAULT_SETTINGS));
  const [reports, setReports] = useState<Report[]>(() => loadReports(seedReports));
  const [users, setUsers] = useState<User[]>(() => loadUsers(seedUsers));
  const [currentUser, setCurrentUser] = useState<User | null>(() => loadCurrentUser());
  const [draft, setDraft] = useState<DraftReport>(DEFAULT_DRAFT);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [screen, setScreen] = useState<ScreenId>(() => {
    const initialSettings = loadSettings(DEFAULT_SETTINGS);
    const initialUser = loadCurrentUser();
    if (!initialSettings.hasChosenLanguage) return 'language_select';
    if (initialUser?.role === 'responder') return 'responder_home';
    if (initialUser?.role === 'hospital') return 'hospital_home';
    return 'home';
  });

  // Track real browser connectivity
  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isOnline = browserOnline && !settings.simulateOffline;

  // Apply light/dark theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const useDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', useDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Apply text size and language attributes to <html>
  useEffect(() => {
    document.documentElement.dataset.textSize = settings.textSize;
    document.documentElement.lang = settings.language;
  }, [settings.textSize, settings.language]);

  // Persist changes to localStorage
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveReports(reports), [reports]);
  useEffect(() => saveUsers(users), [users]);
  useEffect(() => saveCurrentUser(currentUser), [currentUser]);

  const navigate = useCallback((next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      translate(settings.language, key, params),
    [settings.language]
  );

  const setLanguage = useCallback((lang: Language, markChosen = false) => {
    setSettings((prev) => ({
      ...prev,
      language: lang,
      hasChosenLanguage: markChosen ? true : prev.hasChosenLanguage,
    }));
  }, []);

  const setTheme = useCallback((theme: ThemePreference) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const setTextSize = useCallback((textSize: TextSize) => {
    setSettings((prev) => ({ ...prev, textSize }));
  }, []);

  const setSimulateOffline = useCallback((simulateOffline: boolean) => {
    setSettings((prev) => ({ ...prev, simulateOffline }));
  }, []);

  const updateDraft = useCallback((patch: Partial<DraftReport>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(DEFAULT_DRAFT);
  }, []);

  const draftRouting = useMemo(() => {
    const injuryCues = deriveInjuryCues({
      conscious: draft.conscious,
      heavyBleeding: draft.heavyBleeding,
      breathing: draft.breathing,
      victimCount: draft.victimCount,
    });
    return routeToHospital(
      { lat: draft.lat, lng: draft.lng },
      hospitals,
      injuryCues,
      {
        conscious: draft.conscious,
        heavyBleeding: draft.heavyBleeding,
        breathing: draft.breathing,
      }
    );
  }, [draft, hospitals]);

  const submitDraftReport = useCallback(
    (sentVia: 'app' | 'sms' | 'queued'): Report => {
      const injuryCues = deriveInjuryCues({
        conscious: draft.conscious,
        heavyBleeding: draft.heavyBleeding,
        breathing: draft.breathing,
        victimCount: draft.victimCount,
      });
      const newReport: Report = {
        id: generateReportId(),
        createdAt: new Date().toISOString(),
        language: settings.language,
        location: {
          lat: draft.lat,
          lng: draft.lng,
          landmark: draft.landmark.trim() || DEFAULT_CRASH_LOCATION.landmark,
        },
        victimCount: draft.victimCount,
        conscious: draft.conscious,
        heavyBleeding: draft.heavyBleeding,
        breathing: draft.breathing,
        injuryCues,
        photoUrl: draft.photoUrl,
        reporter: currentUser
          ? { userId: currentUser.id, mobile: currentUser.mobile }
          : {},
        recommendedHospitalId: draftRouting.recommendedHospital.hospital.id,
        status: 'sent',
        sentVia,
      };
      setReports((prev) => [newReport, ...prev]);
      setActiveReportId(newReport.id);
      return newReport;
    },
    [currentUser, draft, draftRouting.recommendedHospital.hospital.id, settings.language]
  );

  const updateReportStatus = useCallback((reportId: string, status: ReportStatus) => {
    setReports((prev) =>
      prev.map((report) => (report.id === reportId ? { ...report, status } : report))
    );
  }, []);

  const getHospitalById = useCallback(
    (id: string) => hospitals.find((h) => h.id === id),
    [hospitals]
  );

  const activeReport = useMemo(
    () => reports.find((r) => r.id === activeReportId) ?? null,
    [reports, activeReportId]
  );

  const findUserByMobile = useCallback(
    (mobile: string) => users.find((u) => u.mobile === mobile.trim()),
    [users]
  );

  const loginWithMobile = useCallback(
    (mobile: string) => {
      const found = users.find((u) => u.mobile === mobile.trim()) ?? null;
      if (found) {
        setCurrentUser(found);
        setSettings((prev) => ({
          ...prev,
          language: found.language,
          hasChosenLanguage: true,
        }));
      }
      return found;
    },
    [users]
  );

  const registerUser = useCallback(
    (input: {
      name: string;
      mobile: string;
      language: Language;
      role: UserRole;
      organizationName?: string;
    }): User => {
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: input.name.trim(),
        mobile: input.mobile.trim(),
        language: input.language,
        role: input.role,
        organizationName: input.organizationName?.trim() || undefined,
        // Bystanders are verified immediately; responder and hospital roles require verification.
        verified: input.role === 'bystander',
      };
      setUsers((prev) => [...prev.filter((u) => u.mobile !== newUser.mobile), newUser]);
      setCurrentUser(newUser);
      setSettings((prev) => ({
        ...prev,
        language: newUser.language,
        hasChosenLanguage: true,
      }));
      return newUser;
    },
    []
  );

  const approveCurrentUserDemo = useCallback(() => {
    if (!currentUser) return;
    const updated: User = { ...currentUser, verified: true };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  }, [currentUser]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    navigate('home');
  }, [navigate]);

  const resetDemoData = useCallback(() => {
    setReports(seedReports);
    setUsers(seedUsers);
    setActiveReportId(null);
    setDraft(DEFAULT_DRAFT);
  }, [seedReports, seedUsers]);

  const value: AppContextValue = {
    settings,
    isOnline,
    screen,
    navigate,
    t,
    setLanguage,
    setTheme,
    setTextSize,
    setSimulateOffline,
    hospitals,
    reports,
    activeReportId,
    setActiveReportId,
    activeReport,
    getHospitalById,
    draft,
    updateDraft,
    resetDraft,
    draftRouting,
    submitDraftReport,
    updateReportStatus,
    users,
    currentUser,
    findUserByMobile,
    loginWithMobile,
    registerUser,
    approveCurrentUserDemo,
    logout,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
