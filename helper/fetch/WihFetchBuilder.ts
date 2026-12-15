import {Tokens} from "@/constants/WihTypes/Auth";
import {ApiConfig} from "@/hooks/useApiConfig";
import {refreshJwtToken} from "@/helper/fetch/RefreshJwtToken";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {WihLogger} from "@/helper/WihLogger";
import {WihContentTypes} from "@/helper/fetch/WihContentTypes";
import {getCurrentTokens, isInvalidSession} from "@/helper/sessionHelper";

export type WihApiMethods = "GET" | "POST" | "DELETE" | "PATCH";
export type OnNewTokenCallback = (tokens: (Tokens | undefined | null)) => void;

// TODO: fix error handling with messages in ui
export class WihFetchBuilder {
    private readonly config: ApiConfig;
    private tokens?: Tokens;
    private onNewTokens?: OnNewTokenCallback;

    private endpoint: string = "";
    private apiVersion: number = 1;
    private method: WihApiMethods = "GET";
    private contentType: WihContentTypes = WihContentTypes.JSON;

    private headers = new Headers();
    private body?: any;

    constructor(config: ApiConfig, tokens?: Tokens) {
        this.config = config;
        this.tokens = tokens;
    }

    setEndpoint(endpoint: string) {
        this.endpoint = endpoint;
        return this;
    }

    setMethod(method?: WihApiMethods) {
        if(!method) return this;
        this.method = method;
        return this;
    }

    setContentType(contentType: WihContentTypes | undefined) {
        if(!contentType) return this;
        this.contentType = contentType;
        return this;
    }

    setBody(body?: any) {
        this.body = body;
        return this;
    }

    setVersion(version?: number) {
        if(!version) return this;
        this.apiVersion = version;
        return this;
    }

    addNewTokenListener(onNewTokens?: (tokens: (Tokens | undefined | null)) => void) {
        this.onNewTokens = onNewTokens;
        return this;
    }

    addCustomHeader(key: string, value: string){
        this.headers.append(key, value);
        return this;
    }

    private buildHeaders() {
        this.headers.set("Content-Type", this.contentType);

        if(this.config.apikey){
            this.headers.set("X-API-KEY", this.config.apikey);
        } else {
            WihLogger.warn(WihFetchBuilder.name, `Attempting a request without a API Key! ${this.config.apikey}`);
        }

        if (this.tokens) {
            const latestTokens = getCurrentTokens();
            if (latestTokens && !isInvalidSession(latestTokens)) {
                this.tokens = latestTokens;
            }
            this.headers.set("Authorization", `Bearer ${this.tokens.jwtToken}`);
        }
    }

    private buildUrl(): string {
        return `${this.config.baseUri}/api/v${this.apiVersion}/${this.endpoint}`;
    }

    async fetch<T>(): Promise<WihResponse<T>> {
        this.buildHeaders();
        const uri = this.buildUrl();

        if (this.method === "GET" && this.body) {
            WihLogger.warn(WihFetchBuilder.name, `Attempting a GET request with a body for ${this.endpoint}`);
        }

        WihLogger.debug(WihFetchBuilder.name, `Request ${this.method} ${uri} | ContentType: ${this.contentType}`);

        try {
            const response = await fetch(uri, {
                method: this.method,
                headers: this.headers,
                mode: "cors",
                body: this.body ? JSON.stringify(this.body) : undefined
            });

            const apiResponse = await WihResponse.fromResponse<T>(uri, response);

            if(apiResponse.status === 401 && this.tokens?.refreshToken){
                return this.refresh<T>(uri);
            }

            return apiResponse;
        } catch (error: any) {
            WihLogger.error(WihFetchBuilder.name, error);
            return WihResponse.error<T>(uri, error);
        }
    }

    private async refresh<T>(origin: string): Promise<WihResponse<T>> {
        const result = await refreshJwtToken(this.tokens?.refreshToken!, this.config, this.onNewTokens);
        if (!result.ok) {
            WihLogger.info(WihFetchBuilder.name, `Refresh failed! | Message: ${result.message}`);
            if (result.isAuthFailure) {
                return WihResponse.fail<T>(origin, `Refresh token expired, re-authentication required. | Message ${result.message}`, 401, true);
            }
            return WihResponse.fail<T>(origin, `Temporary failure refreshing token. | Message ${result.message}`, -1, false);
        }

        this.tokens = result.tokens;
        this.headers.set("Authorization", `Bearer ${this.tokens.jwtToken}`);
        return this.retry<T>(origin);
    }

    private async retry<T>(origin: string): Promise<WihResponse<T>> {
        const uri = this.buildUrl();

        try {
            const response = await fetch(uri, {
                method: this.method,
                headers: this.headers,
                mode: "cors",
                body: this.body ? JSON.stringify(this.body) : undefined
            });

            return await WihResponse.fromResponse<T>(origin, response);
        } catch (error: any) {
            WihLogger.error(WihFetchBuilder.name, error);
            return WihResponse.error<T>(origin, error);
        }
    }
}