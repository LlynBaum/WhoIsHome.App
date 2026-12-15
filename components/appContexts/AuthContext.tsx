import React, {createContext, type PropsWithChildren, useCallback, useContext, useEffect, useRef} from 'react';
import {useStorageState} from '@/hooks/useStorageState';
import {Tokens} from "@/constants/WihTypes/Auth";
import {Endpoints} from "@/constants/endpoints";
import {ApiConfig, useApiConfig} from "@/hooks/useApiConfig";
import {useRouter} from "expo-router";
import {WihFetchBuilder} from "@/helper/fetch/WihFetchBuilder";
import {WihLogger} from "@/helper/WihLogger";
import {getCurrentTokens, isInvalidSession, setCurrentTokens} from "@/helper/sessionHelper";

export type LoginInfos = {
    email: string | undefined;
    password: string | undefined;
}

const AuthContext = createContext<{
    signIn: ({email, password}: LoginInfos) => Promise<boolean>;
    signOut: () => void;
    invalidateSession: () => void;
    onNewSession: (tokens: Tokens) => void;
    session: Tokens | null;
    isSessionLoading: boolean;
    isSignedIn: boolean;
}>({
    signIn: async () => false,
    signOut: () => null,
    invalidateSession: () => null,
    onNewSession: _ => null,
    session: null,
    isSessionLoading: true,
    isSignedIn: false,
});

// This hook can be used to access the user info.
export function useSession() {
    const value = useContext(AuthContext);
    if (process.env.NODE_ENV !== 'production') {
        if (!value) {
            throw new Error('useSession must be wrapped in a <SessionProvider />');
        }
    }

    return value;
}

export function SessionProvider({children}: PropsWithChildren) {
    const router = useRouter();
    const config = useApiConfig();
    const [[isLoadingSession, session], setSession] = useStorageState('session');
    const [[isLoadingRefreshToken, refreshToken], setRefreshToken] = useStorageState('refreshToken');
    const hasHydratedRef = useRef(false);
    const isSigningOutRef = useRef(false);

    const isLoading = isLoadingSession || isLoadingRefreshToken;

    if (!isLoading && !hasHydratedRef.current) {
        hasHydratedRef.current = true;
        setCurrentTokens(
            session && refreshToken ? {jwtToken: session, refreshToken} : null
        );
    }

    useEffect(() => {
        if (!isLoading && (!session || !refreshToken)) {
            router.replace("/auth/login");
            return;
        }
    }, [isLoading, session, refreshToken, router]);

    const onNewSession = useCallback((tokens: Tokens) => {
        if (isInvalidSession(tokens)) {
            return;
        }
        WihLogger.info(SessionProvider.name, `New Session received! Updating local storage...`);
        setCurrentTokens(tokens);
        setSession(tokens.jwtToken);
        setRefreshToken(tokens.refreshToken);
    }, [setSession, setRefreshToken]);

    const invalidateSession = useCallback(() => {
        if (!getCurrentTokens() && !session && !refreshToken) {
            return;
        }
        setCurrentTokens(null);
        setSession(null);
        setRefreshToken(null);
        router.replace("/auth/login");
    }, [router, session, refreshToken, setSession, setRefreshToken]);

    const signIn = useCallback(async ({email, password}: LoginInfos) => {
        if (!email || !password)
            return false;

        const response = await sendLoginRequest(config!, email, password);
        if (!response.isValid() || !response.data || isInvalidSession(response.data)) {
            return false;
        }

        setCurrentTokens(response.data);
        setSession(response.data.jwtToken);
        setRefreshToken(response.data.refreshToken);
        return true;
    }, [config, setSession, setRefreshToken]);

    const signOut = useCallback(async () => {
        if (isSigningOutRef.current) {
            return;
        }
        isSigningOutRef.current = true;

        try {
            const activeTokens = getCurrentTokens() ?? (session && refreshToken ? {jwtToken: session, refreshToken} : null);
            if (activeTokens && config?.apikey && config.baseUri) {
                await sendDisablePushUpRequest(config, activeTokens, tokens => {
                    if (tokens) {
                        onNewSession(tokens);
                    }
                });
                const latestTokens = getCurrentTokens() ?? activeTokens;
                await sendLogoutRequest(config, latestTokens);
            }
        } catch (error: any) {
            WihLogger.warn(SessionProvider.name, `Error during remote sign out: ${error?.message ?? error}`);
        } finally {
            setCurrentTokens(null);
            setSession(null);
            setRefreshToken(null);
            isSigningOutRef.current = false;
            router.replace("/auth/login");
        }
    }, [config, onNewSession, refreshToken, router, session, setRefreshToken, setSession]);

    return (
        <AuthContext.Provider
            value={{
                signIn,
                signOut,
                invalidateSession,
                onNewSession,
                session: session && refreshToken ? {jwtToken: session, refreshToken: refreshToken} : null,
                isSessionLoading: isLoading,
                isSignedIn: session != null && refreshToken != null
            }}>
            {children}
        </AuthContext.Provider>
    );
}

async function sendLoginRequest(config: ApiConfig, email: string, password: string){
    return await new WihFetchBuilder(config)
        .setEndpoint(Endpoints.auth.login)
        .setMethod("POST")
        .setBody({email, password})
        .fetch<Tokens>();
}

async function sendDisablePushUpRequest(
    config: ApiConfig,
    tokens: Tokens,
    onNewTokens?: (tokens: Tokens | undefined | null) => void
) {
    return await new WihFetchBuilder(config, tokens)
        .setEndpoint(Endpoints.pushUp)
        .setMethod("POST")
        .setBody({token: null, enable: false})
        .addNewTokenListener(onNewTokens)
        .fetch<{}>();
}

async function sendLogoutRequest(config: ApiConfig, tokens: Tokens){
    return await new WihFetchBuilder(config, tokens)
        .setEndpoint(Endpoints.auth.logout)
        .setMethod("POST")
        .fetch<{}>();
}
