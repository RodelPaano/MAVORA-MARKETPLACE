import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useColorScheme } from "react-native";

import {
  MavoraDarkTheme,
  MavoraLightTheme,
  setActiveMavoraTheme,
  type MavoraThemePalette,
} from "@/constants/theme";

export type ThemeMode = "light" | "dark" | "system" | "schedule";

export type ThemeSchedule = {
  /** 24-hour time (HH:MM) when Light mode starts. */
  lightStart: string;
  /** 24-hour time (HH:MM) when Dark mode starts. */
  darkStart: string;
};

type MavoraThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: MavoraThemePalette;
  schedule: ThemeSchedule;
  setMode(mode: ThemeMode): void;
  setSchedule(schedule: ThemeSchedule): void;
};

const STORAGE_KEY = "mavora.theme.mode";
const SCHEDULE_STORAGE_KEY = "mavora.theme.schedule";

export const DEFAULT_THEME_SCHEDULE: ThemeSchedule = {
  lightStart: "06:00",
  darkStart: "18:00",
};

const defaultContext: MavoraThemeContextValue = {
  mode: "system",
  isDark: false,
  colors: MavoraLightTheme,
  schedule: DEFAULT_THEME_SCHEDULE,
  setMode: () => undefined,
  setSchedule: () => undefined,
};

const MavoraThemeContext = createContext<MavoraThemeContextValue>(defaultContext);

function isThemeMode(value: string | null): value is ThemeMode {
  return (
    value === "light" ||
    value === "dark" ||
    value === "system" ||
    value === "schedule"
  );
}

/** Normalize "H:MM" or "HH:MM" into a valid 24-hour HH:MM string. */
export function normalizeThemeTime(value: string): string | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function parseStoredSchedule(raw: string | null): ThemeSchedule | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ThemeSchedule> | null;
    const lightStart =
      typeof parsed?.lightStart === "string"
        ? normalizeThemeTime(parsed.lightStart)
        : null;
    const darkStart =
      typeof parsed?.darkStart === "string"
        ? normalizeThemeTime(parsed.darkStart)
        : null;
    if (!lightStart || !darkStart || lightStart === darkStart) return null;
    return { lightStart, darkStart };
  } catch {
    return null;
  }
}

function toMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function isDarkAtTime(schedule: ThemeSchedule, date: Date): boolean {
  const darkMinutes = toMinutes(schedule.darkStart);
  const lightMinutes = toMinutes(schedule.lightStart);
  if (darkMinutes === lightMinutes) return false;
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  // If the dark window crosses midnight, it covers >= darkStart or < lightStart.
  if (darkMinutes > lightMinutes) {
    return nowMinutes >= darkMinutes || nowMinutes < lightMinutes;
  }
  return nowMinutes >= darkMinutes && nowMinutes < lightMinutes;
}

export function MavoraThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [schedule, setScheduleState] = useState<ThemeSchedule>(DEFAULT_THEME_SCHEDULE);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem(SCHEDULE_STORAGE_KEY),
    ])
      .then(([savedMode, savedSchedule]) => {
        if (!active) return;
        if (isThemeMode(savedMode)) setModeState(savedMode);
        const parsedSchedule = parseStoredSchedule(savedSchedule);
        if (parsedSchedule) setScheduleState(parsedSchedule);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "schedule") return;
    void Promise.resolve().then(() => setNow(new Date()));
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    if (next === "schedule") setNow(new Date());
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const setSchedule = useCallback((next: ThemeSchedule) => {
    const lightStart = normalizeThemeTime(next.lightStart);
    const darkStart = normalizeThemeTime(next.darkStart);
    if (!lightStart || !darkStart) return;
    const cleanSchedule = { lightStart, darkStart };
    setScheduleState(cleanSchedule);
    setNow(new Date());
    void AsyncStorage.setItem(
      SCHEDULE_STORAGE_KEY,
      JSON.stringify(cleanSchedule),
    ).catch(() => undefined);
  }, []);

  const isDark =
    mode === "dark" ||
    (mode === "system" && systemScheme === "dark") ||
    (mode === "schedule" && isDarkAtTime(schedule, now));
  setActiveMavoraTheme(isDark);
  const colors = isDark ? MavoraDarkTheme : MavoraLightTheme;

  const value = useMemo(
    () => ({ mode, isDark, colors, schedule, setMode, setSchedule }),
    [mode, isDark, colors, schedule, setMode, setSchedule],
  );

  return (
    <MavoraThemeContext.Provider value={value}>{children}</MavoraThemeContext.Provider>
  );
}

/** Theme mode (light, dark, system, scheduled) plus the active color palette. */
export function useMavoraTheme() {
  return useContext(MavoraThemeContext);
}
