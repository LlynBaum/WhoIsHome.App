import { useCallback } from 'react';
import { WihLogger } from "@/helper/WihLogger";
import useWihApi from "@/hooks/useWihApi";
import {Endpoints} from "@/constants/endpoints";
import {resolveSystemLanguage} from "@/helper/i18n";

export type PushUpSettingsPayload = {
    token: string | null;
    languageCode?: string | null;
    enable?: boolean;
};

export type PushUpSettingsResponse = {
    enabled: boolean;
    languageCode: string | null;
    isConfigured?: boolean;
};

export function usePushTokenSync() {
    const pushTokenPostApi = useWihApi<PushUpSettingsPayload, never>({
        endpoint: Endpoints.pushUp,
        method: "POST",
    });

    const pushTokenGetApi = useWihApi<never, PushUpSettingsResponse>({
        endpoint: Endpoints.pushUp,
        method: "GET",
    });

    const getPushSettings = useCallback(async (): Promise<PushUpSettingsResponse | null> => {
        try {
            const response = await pushTokenGetApi();
            if (typeof response === 'string') {
                WihLogger.warn("PushToken", "Failed to load settings: " + response);
                return null;
            }

            if (response.isValid() && response.data) {
                return response.data;
            }

            WihLogger.debug("PushToken", "Could not fetch settings from server: " + response.getErrorMessage());
            return null;
        } catch (err: any) {
            WihLogger.error(usePushTokenSync.name, err);
            return null;
        }
    }, [pushTokenGetApi]);

    const syncPushSettings = useCallback(async (payload: PushUpSettingsPayload): Promise<boolean> => {
        try {
            const response = await pushTokenPostApi(payload);

            if (typeof response === 'string') {
                WihLogger.error("PushToken", "Sync failed: " + response);
                return false;
            }

            if (response.isValid()) {
                WihLogger.log("PushToken", "Settings successfully synced.");
                return true;
            }

            WihLogger.error("PushToken", "Sync failed: " + response.getErrorMessage());
            return false;
        } catch (err: any) {
            WihLogger.error(usePushTokenSync.name, err);
            return false;
        }
    }, [pushTokenPostApi]);

    const syncPushToken = useCallback(async (pushToken: string, languageCode?: string | null): Promise<boolean> => {
        return syncPushSettings({
            token: pushToken,
            languageCode: languageCode ?? resolveSystemLanguage(),
            enable: true,
        });
    }, [syncPushSettings]);

    const disablePushUp = useCallback(async (languageCode?: string | null): Promise<boolean> => {
        const ok = await syncPushSettings({
            token: null,
            languageCode: languageCode ?? undefined,
            enable: false,
        });
        if (ok) {
            WihLogger.debug("PushToken", "Disabled and cleared.");
        }
        return ok;
    }, [syncPushSettings]);

    return { getPushSettings, syncPushSettings, syncPushToken, disablePushUp };
}
