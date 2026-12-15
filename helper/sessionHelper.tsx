import {Tokens} from "@/constants/WihTypes/Auth";

let currentTokens: Tokens | null = null;
let tokenStoreInitialized = false;

export function isInvalidSession(session: Tokens | null) : boolean {
    return !session || !session.jwtToken || !session.refreshToken;
}

export function isTokenStoreInitialized(): boolean {
    return tokenStoreInitialized;
}

export function getCurrentTokens(): Tokens | null {
    return currentTokens;
}

export function setCurrentTokens(tokens: Tokens | null): void {
    tokenStoreInitialized = true;
    currentTokens = isInvalidSession(tokens) ? null : {
        jwtToken: tokens!.jwtToken,
        refreshToken: tokens!.refreshToken,
    };
}