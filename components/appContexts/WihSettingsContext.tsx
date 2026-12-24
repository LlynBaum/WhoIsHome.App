import React, {createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useRef, useState} from "react";
import {useColorScheme} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, {resolveSystemLanguage, SupportedLanguage} from "@/helper/i18n";
import {useSession} from "@/components/appContexts/AuthContext";
import {usePushTokenSync} from "@/hooks/usePushTokenSync";
import {registerForPushNotificationsAsync} from "@/helper/WihPushNotification";
import {WihLogger} from "@/helper/WihLogger";

export type ThemeMode = "system" | "light" | "dark";
export type LanguagePreference = "system" | SupportedLanguage;

export type PushToggleResult =
    | { ok: true }
    | { ok: false; reason: "permission_or_device" | "sync_failed" };

const THEME_STORAGE_KEY = "wih_settings_theme_mode";
const LANGUAGE_STORAGE_KEY = "wih_settings_language";

function isThemeMode(value: string | null): value is ThemeMode {
    return value === "system" || value === "light" || value === "dark";
}

function isLanguagePreference(value: string | null): value is LanguagePreference {
    return value === "system" || value === "en" || value === "de";
}

function resolveLanguagePreference(pref: LanguagePreference): SupportedLanguage {
    return pref === "system" ? resolveSystemLanguage() : pref;
}

type WihSettingsContextType = {
    themeMode: ThemeMode;
    resolvedColorScheme: "light" | "dark";
    setThemeMode: (mode: ThemeMode) => Promise<void>;
    language: LanguagePreference;
    resolvedLanguage: SupportedLanguage;
    setLanguage: (language: LanguagePreference) => Promise<boolean>;
    pushEnabled: boolean;
    isPushLoading: boolean;
    isPushSyncing: boolean;
    setPushEnabled: (enabled: boolean) => Promise<PushToggleResult>;
    isSettingsLoaded: boolean;
};

const WihSettingsContext = createContext<WihSettingsContextType>({
    themeMode: "system",
    resolvedColorScheme: "light",
    setThemeMode: async () => {},
    language: "system",
    resolvedLanguage: "en",
    setLanguage: async () => true,
    pushEnabled: false,
    isPushLoading: false,
    isPushSyncing: false,
    setPushEnabled: async () => ({ok: false, reason: "sync_failed"}),
    isSettingsLoaded: false,
});

export function useWihSettings() {
    return useContext(WihSettingsContext);
}

export function WihSettingsProvider({children}: PropsWithChildren) {
    const systemColorScheme = useColorScheme();
    const {isSessionLoading, isSignedIn} = useSession();
    const {getPushSettings, syncPushSettings} = usePushTokenSync();

    const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
    const [language, setLanguageState] = useState<LanguagePreference>("system");
    const [pushEnabled, setPushEnabledState] = useState<boolean>(false);
    const [isSettingsLoaded, setIsSettingsLoaded] = useState<boolean>(false);
    const [isPushLoading, setIsPushLoading] = useState<boolean>(false);
    const [isPushSyncing, setIsPushSyncing] = useState<boolean>(false);

    const resolvedColorScheme: "light" | "dark" =
        themeMode === "system" ? (systemColorScheme === "dark" ? "dark" : "light") : themeMode;
    const resolvedLanguage: SupportedLanguage = resolveLanguagePreference(language);

    const pushTokenRef = useRef<string | null>(null);
    const pushEnabledRef = useRef<boolean>(pushEnabled);
    pushEnabledRef.current = pushEnabled;
    const resolvedLanguageRef = useRef<SupportedLanguage>(resolvedLanguage);
    resolvedLanguageRef.current = resolvedLanguage;
    const isSignedInRef = useRef<boolean>(isSignedIn);
    isSignedInRef.current = isSignedIn;

    // Load persisted device settings (theme & language)
    useEffect(() => {
        let mounted = true;

        const loadLocalSettings = async () => {
            try {
                const entries = await AsyncStorage.multiGet([THEME_STORAGE_KEY, LANGUAGE_STORAGE_KEY]);
                const savedTheme = entries[0]?.[1] ?? null;
                const savedLanguage = entries[1]?.[1] ?? null;

                if (!mounted) return;

                if (isThemeMode(savedTheme)) {
                    setThemeModeState(savedTheme);
                }

                const nextLanguage: LanguagePreference = isLanguagePreference(savedLanguage) ? savedLanguage : "system";
                setLanguageState(nextLanguage);
                const resolved = resolveLanguagePreference(nextLanguage);
                resolvedLanguageRef.current = resolved;
                if (i18n.language !== resolved) {
                    await i18n.changeLanguage(resolved);
                }
            } catch (error: any) {
                WihLogger.error(WihSettingsProvider.name, error);
            } finally {
                if (mounted) {
                    setIsSettingsLoaded(true);
                }
            }
        };

        loadLocalSettings();
        return () => {
            mounted = false;
        };
    }, []);

    // Load server-synced push notification state and sync token/language when signed in
    useEffect(() => {
        if (isSessionLoading || !isSettingsLoaded) {
            return;
        }

        if (!isSignedIn) {
            pushTokenRef.current = null;
            setIsPushLoading(false);
            return;
        }

        let cancelled = false;

        const hydrateAndSyncPush = async () => {
            setIsPushLoading(true);
            try {
                const serverSettings = await getPushSettings();
                if (cancelled) return;

                const explicitlyDisabled = serverSettings?.isConfigured === true && !serverSettings.enabled;
                if (explicitlyDisabled) {
                    setPushEnabledState(false);
                    pushEnabledRef.current = false;
                    return;
                }

                // Default to enabling push notifications unless permission wasn't granted
                const token = await registerForPushNotificationsAsync();
                if (cancelled) return;

                if (!token) {
                    setPushEnabledState(false);
                    pushEnabledRef.current = false;
                    return;
                }

                pushTokenRef.current = token;
                const synced = await syncPushSettings({
                    token,
                    languageCode: resolvedLanguageRef.current,
                    enable: true,
                });
                if (cancelled) return;

                setPushEnabledState(synced);
                pushEnabledRef.current = synced;
            } finally {
                if (!cancelled) {
                    setIsPushLoading(false);
                }
            }
        };

        hydrateAndSyncPush();

        return () => {
            cancelled = true;
        };
    }, [isSessionLoading, isSignedIn, isSettingsLoaded, getPushSettings, syncPushSettings]);

    const setThemeMode = useCallback(async (mode: ThemeMode) => {
        setThemeModeState(mode);
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
        } catch (error: any) {
            WihLogger.error(WihSettingsProvider.name, error);
        }
    }, []);

    const setLanguage = useCallback(async (nextLanguage: LanguagePreference): Promise<boolean> => {
        setLanguageState(nextLanguage);
        const resolved = resolveLanguagePreference(nextLanguage);
        resolvedLanguageRef.current = resolved;

        try {
            await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
            if (i18n.language !== resolved) {
                await i18n.changeLanguage(resolved);
            }
        } catch (error: any) {
            WihLogger.error(WihSettingsProvider.name, error);
        }

        if (!isSignedInRef.current) {
            return true;
        }

        setIsPushSyncing(true);
        try {
            if (pushEnabledRef.current) {
                const token = pushTokenRef.current ?? (await registerForPushNotificationsAsync()) ?? null;
                if (!token) {
                    return true;
                }
                pushTokenRef.current = token;
                return await syncPushSettings({
                    token,
                    languageCode: resolved,
                    enable: true,
                });
            }

            return await syncPushSettings({
                token: null,
                languageCode: resolved,
                enable: false,
            });
        } finally {
            setIsPushSyncing(false);
        }
    }, [syncPushSettings]);

    const setPushEnabled = useCallback(async (enabled: boolean): Promise<PushToggleResult> => {
        if (!isSignedInRef.current) {
            return {ok: false, reason: "sync_failed"};
        }

        setIsPushSyncing(true);
        try {
            if (enabled) {
                const token = pushTokenRef.current ?? (await registerForPushNotificationsAsync()) ?? null;
                if (!token) {
                    return {ok: false, reason: "permission_or_device"};
                }
                pushTokenRef.current = token;
                const ok = await syncPushSettings({
                    token,
                    languageCode: resolvedLanguageRef.current,
                    enable: true,
                });
                if (!ok) {
                    return {ok: false, reason: "sync_failed"};
                }
                setPushEnabledState(true);
                pushEnabledRef.current = true;
                return {ok: true};
            }

            const ok = await syncPushSettings({
                token: null,
                languageCode: resolvedLanguageRef.current,
                enable: false,
            });
            if (!ok) {
                return {ok: false, reason: "sync_failed"};
            }
            setPushEnabledState(false);
            pushEnabledRef.current = false;
            return {ok: true};
        } finally {
            setIsPushSyncing(false);
        }
    }, [syncPushSettings]);

    const value = useMemo<WihSettingsContextType>(() => ({
        themeMode,
        resolvedColorScheme,
        setThemeMode,
        language,
        resolvedLanguage,
        setLanguage,
        pushEnabled,
        isPushLoading,
        isPushSyncing,
        setPushEnabled,
        isSettingsLoaded,
    }), [
        themeMode,
        resolvedColorScheme,
        setThemeMode,
        language,
        resolvedLanguage,
        setLanguage,
        pushEnabled,
        isPushLoading,
        isPushSyncing,
        setPushEnabled,
        isSettingsLoaded,
    ]);

    return (
        <WihSettingsContext.Provider value={value}>
            {children}
        </WihSettingsContext.Provider>
    );
}
