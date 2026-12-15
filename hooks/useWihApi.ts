import {useCallback, useRef} from "react";
import {useApiConfig} from "@/hooks/useApiConfig";
import {useSession} from "@/components/appContexts/AuthContext";
import {Tokens} from "@/constants/WihTypes/Auth";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {WihFetchBuilder} from "@/helper/fetch/WihFetchBuilder";
import {WihLogger} from "@/helper/WihLogger";
import {WihContentTypes} from "@/helper/fetch/WihContentTypes";
import {getCurrentTokens, isTokenStoreInitialized} from "@/helper/sessionHelper";

export interface WihFetchProps {
    endpoint: string;
    method: "GET" | "POST" | "DELETE" | "PATCH";
    version?: number;
    contentType?: WihContentTypes;
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

const useWihApi = <TBody = unknown, TResponse = unknown, TQuery extends QueryParams = QueryParams>(
    props: WihFetchProps
): (body?: TBody, queryParams?: TQuery) => Promise<WihResponse<TResponse> | string> => {

    const config = useApiConfig();
    const { session, onNewSession, invalidateSession } = useSession();

    const sessionRef = useRef(session);
    sessionRef.current = session;

    const invalidateSessionRef = useRef(invalidateSession);
    invalidateSessionRef.current = invalidateSession;

    const onNewTokens = useCallback((tokens: Tokens | undefined | null) => {
        if (tokens) {
            onNewSession(tokens);
        }
    }, [onNewSession]);

    return useCallback(async (body?: TBody, queryParams?: TQuery): Promise<WihResponse<TResponse> | string> => {
        const activeSession = isTokenStoreInitialized() ? getCurrentTokens() : sessionRef.current;

        if (!activeSession?.jwtToken || !activeSession?.refreshToken) {
            const error = `Skip Request ${props.endpoint} due to missing session!`;
            WihLogger.warn("useWihApi", error);
            return error;
        }

        if (!config?.apikey || !config.baseUri) {
            const error = `Skip Request ${props.endpoint} due to missing API Key or baseUri!`;
            WihLogger.warn("useWihApi", error);
            return error;
        }

        // Create the final endpoint string with query params
        const fullEndpoint = buildEndpointWithQuery(props.endpoint, queryParams);

        const response = await new WihFetchBuilder(config, activeSession)
            .setEndpoint(fullEndpoint)
            .setMethod(props.method)
            .setVersion(props.version)
            .setContentType(props.contentType)
            .setBody(body)
            .addNewTokenListener(onNewTokens)
            .fetch<TResponse>();

        if (response.refreshFailed) {
            invalidateSessionRef.current();
        }

        return response;
    }, [config, props.endpoint, props.method, props.version, props.contentType, onNewTokens]);
};

function buildEndpointWithQuery(endpoint: string, params?: QueryParams): string {
    if (!params || Object.keys(params).length === 0) {
        return endpoint;
    }

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
        }
    });

    const queryString = searchParams.toString();
    return queryString ? `${endpoint}?${queryString}` : endpoint;
}

export default useWihApi;
