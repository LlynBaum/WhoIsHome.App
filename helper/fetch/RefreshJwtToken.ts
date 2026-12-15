import {Tokens} from "@/constants/WihTypes/Auth";
import {ApiConfig} from "@/hooks/useApiConfig";
import {Endpoints} from "@/constants/endpoints";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {getCurrentTokens, isInvalidSession, setCurrentTokens} from "@/helper/sessionHelper";

export type RefreshJwtTokenResult =
    | { ok: true; tokens: Tokens }
    | { ok: false; isAuthFailure: boolean; message: string };

let refreshJwtTokenQueue: Promise<RefreshJwtTokenResult> | null = null;
let pendingTokenListener: ((newTokens: Tokens | null) => void) | undefined;

export async function refreshJwtToken(
    attemptedRefreshToken: string,
    config: ApiConfig,
    onNewTokens?: (newTokens: Tokens | null) => void
): Promise<RefreshJwtTokenResult> {
    const latestTokens = getCurrentTokens();
    if (
        latestTokens &&
        !isInvalidSession(latestTokens) &&
        latestTokens.refreshToken !== attemptedRefreshToken
    ) {
        return { ok: true, tokens: latestTokens };
    }

    if (onNewTokens && !pendingTokenListener) {
        pendingTokenListener = onNewTokens;
    }

    if (!refreshJwtTokenQueue) {
        const tokenToRefresh = latestTokens?.refreshToken ?? attemptedRefreshToken;
        refreshJwtTokenQueue = (async () => {
            try {
                const result = await refresh(tokenToRefresh, config);
                if (result.ok) {
                    pendingTokenListener?.(result.tokens);
                }
                return result;
            } finally {
                pendingTokenListener = undefined;
                refreshJwtTokenQueue = null;
            }
        })();
    }

    return refreshJwtTokenQueue;
}

async function refresh(
    refreshToken: string,
    config: ApiConfig
): Promise<RefreshJwtTokenResult> {
    const headers = new Headers();
    headers.append("RefreshToken", refreshToken);
    if (config.apikey) {
        headers.append("X-API-KEY", config.apikey);
    }
    headers.append("Content-Type", "application/json");

    const uri = buildUrl(config);

    try {
        const response = await fetch(uri, {
            method: "POST",
            headers: headers,
            mode: "cors"
        });

        const wihResponse = await WihResponse.fromResponse<Tokens>(uri, response);

        if (!wihResponse.isValid()) {
            const isAuthFailure = response.status === 400 || response.status === 401 || response.status === 403;
            return {
                ok: false,
                isAuthFailure,
                message: wihResponse.getErrorMessage()
            };
        }

        if (!wihResponse.data || isInvalidSession(wihResponse.data)) {
            return {
                ok: false,
                isAuthFailure: true,
                message: "No Token present in the response"
            };
        }

        setCurrentTokens(wihResponse.data);
        return {
            ok: true,
            tokens: wihResponse.data
        };
    } catch (error: any) {
        return {
            ok: false,
            isAuthFailure: false,
            message: error?.message ?? "Network error while refreshing token"
        };
    }
}

function buildUrl(config: ApiConfig): string {
    return `${config.baseUri}/api/v1/${Endpoints.auth.refresh}`;
}
