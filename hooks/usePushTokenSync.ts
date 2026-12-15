import { useCallback } from 'react';
import { WihLogger } from "@/helper/WihLogger";
import useWihApi from "@/hooks/useWihApi";
import {Endpoints} from "@/constants/endpoints";
import {getLocales} from "expo-localization";

export function usePushTokenSync() {
    const pushTokenApi = useWihApi<{ token: string | null, languageCode?: string | null, enable?: boolean }, never>({
        endpoint: Endpoints.pushUp,
        method: "POST",
    });

    const syncPushToken = useCallback(async (pushToken: string) => {
        try {
            const languageCode = getLocales()[0]?.languageCode;

            const response = await pushTokenApi({
                token: pushToken,
                languageCode: languageCode,
                enable: true,
            });

            if (typeof response === 'string') {
                WihLogger.error("PushToken", "Sync failed: " + response);
                return;
            }

            if (response.isValid()) {
                WihLogger.log("PushToken", "Token successfully synced.");
            } else {
                WihLogger.error("PushToken", "Sync failed: " + response.getErrorMessage());
            }
        } catch (err: any) {
            WihLogger.error(usePushTokenSync.name, err);
        }
    }, [pushTokenApi]);

    const disablePushUp = useCallback(async () => {
        const response = await pushTokenApi({ token: null, enable: false });
        if (typeof response !== 'string' && response.isValid()) {
            WihLogger.debug("PushToken", "Disabled and cleared.");
        }
    }, [pushTokenApi]);

    return { syncPushToken, disablePushUp };
}
