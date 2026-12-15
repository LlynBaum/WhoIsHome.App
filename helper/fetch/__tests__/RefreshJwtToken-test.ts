import {WihFetchBuilder} from "@/helper/fetch/WihFetchBuilder";
import {setCurrentTokens} from "@/helper/sessionHelper";
import {ApiConfig} from "@/hooks/useApiConfig";

jest.mock("@sentry/react-native", () => ({
    captureMessage: jest.fn(),
    captureException: jest.fn(),
}));

const mockConfig: ApiConfig = {
    baseUri: "https://example.test",
    apikey: "test-api-key",
};

function jsonResponse(status: number, body: unknown): Response {
    return {
        ok: status >= 200 && status < 300,
        status,
        statusText: status === 200 ? "OK" : "Unauthorized",
        headers: new Headers({"Content-Type": "application/json"}),
        json: async () => body,
        text: async () => JSON.stringify(body),
    } as unknown as Response;
}

describe("JWT refresh synchronization and stale token handling", () => {
    const originalFetch = global.fetch;

    beforeEach(() => {
        setCurrentTokens({jwtToken: "expired-jwt-1", refreshToken: "rt-1"});
    });

    afterEach(() => {
        global.fetch = originalFetch;
        setCurrentTokens(null);
        jest.restoreAllMocks();
    });

    it("deduplicates concurrent 401 refreshes and retries both requests with the new JWT", async () => {
        let refreshCalls = 0;

        global.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            const headers = init?.headers as Headers;

            if (url.endsWith("/api/v1/auth/refresh")) {
                refreshCalls++;
                await new Promise(resolve => setTimeout(resolve, 20));
                expect(headers.get("RefreshToken")).toBe("rt-1");
                return jsonResponse(200, {jwtToken: "fresh-jwt-2", refreshToken: "rt-2"});
            }

            if (headers.get("Authorization") === "Bearer expired-jwt-1") {
                return jsonResponse(401, {errors: ["Expired"]});
            }

            expect(headers.get("Authorization")).toBe("Bearer fresh-jwt-2");
            return jsonResponse(200, {ok: true});
        }) as unknown as typeof fetch;

        const onNewTokens = jest.fn();
        const staleSession = {jwtToken: "expired-jwt-1", refreshToken: "rt-1"};

        const [resA, resB] = await Promise.all([
            new WihFetchBuilder(mockConfig, staleSession)
                .setEndpoint("user")
                .addNewTokenListener(onNewTokens)
                .fetch<{ok: boolean}>(),
            new WihFetchBuilder(mockConfig, staleSession)
                .setEndpoint("push-up-settings")
                .setMethod("POST")
                .setBody({token: "ExpoPushToken[abc]", enable: true})
                .addNewTokenListener(onNewTokens)
                .fetch<{ok: boolean}>(),
        ]);

        expect(refreshCalls).toBe(1);
        expect(resA.isValid()).toBe(true);
        expect(resB.isValid()).toBe(true);
        expect(onNewTokens).toHaveBeenCalledTimes(1);
        expect(onNewTokens).toHaveBeenCalledWith({jwtToken: "fresh-jwt-2", refreshToken: "rt-2"});
    });

    it("reuses already-rotated tokens when a lagging request hits 401 or starts with a stale closure", async () => {
        let refreshCalls = 0;

        global.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            const headers = init?.headers as Headers;

            if (url.endsWith("/api/v1/auth/refresh")) {
                refreshCalls++;
                if (headers.get("RefreshToken") !== "rt-1" || refreshCalls > 1) {
                    return jsonResponse(401, {errors: ["Refresh token already rotated"]});
                }
                return jsonResponse(200, {jwtToken: "fresh-jwt-2", refreshToken: "rt-2"});
            }

            if (headers.get("Authorization") === "Bearer expired-jwt-1") {
                return jsonResponse(401, {errors: ["Expired"]});
            }

            expect(headers.get("Authorization")).toBe("Bearer fresh-jwt-2");
            return jsonResponse(200, {ok: true});
        }) as unknown as typeof fetch;

        const staleSession = {jwtToken: "expired-jwt-1", refreshToken: "rt-1"};

        // First request triggers refresh and rotates rt-1 -> rt-2
        const firstRes = await new WihFetchBuilder(mockConfig, staleSession)
            .setEndpoint("user")
            .fetch<{ok: boolean}>();
        expect(firstRes.isValid()).toBe(true);
        expect(refreshCalls).toBe(1);

        // Second request constructed later from a stale React closure uses fresh-jwt-2 directly
        const secondRes = await new WihFetchBuilder(mockConfig, staleSession)
            .setEndpoint("push-up-settings")
            .setMethod("POST")
            .fetch<{ok: boolean}>();
        expect(secondRes.isValid()).toBe(true);
        expect(secondRes.refreshFailed).toBe(false);
        expect(refreshCalls).toBe(1);
    });

    it("does not mark refreshFailed on transient network errors, only on server auth rejection", async () => {
        global.fetch = jest.fn(async (input: RequestInfo | URL) => {
            const url = String(input);
            if (url.endsWith("/api/v1/auth/refresh")) {
                throw new Error("Network request failed");
            }
            return jsonResponse(401, {errors: ["Expired"]});
        }) as unknown as typeof fetch;

        const offlineRes = await new WihFetchBuilder(mockConfig, {
            jwtToken: "expired-jwt-1",
            refreshToken: "rt-1",
        })
            .setEndpoint("user")
            .fetch();

        expect(offlineRes.isValid()).toBe(false);
        expect(offlineRes.refreshFailed).toBe(false);

        global.fetch = jest.fn(async () => jsonResponse(401, {errors: ["Expired"]})) as unknown as typeof fetch;

        const authFailRes = await new WihFetchBuilder(mockConfig, {
            jwtToken: "expired-jwt-1",
            refreshToken: "rt-1",
        })
            .setEndpoint("user")
            .fetch();

        expect(authFailRes.isValid()).toBe(false);
        expect(authFailRes.refreshFailed).toBe(true);
    });
});
