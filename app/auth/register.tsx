import React, {useState} from "react";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import {WihEmailInput, WihPasswordInput, WihUsernameInput} from "@/components/WihComponents/input/WihAuthInput";
import {WihButton, WihTextButton} from "@/components/WihComponents/input/WihButton";
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from "react-native";
import {useSession} from "@/components/appContexts/AuthContext";
import Labels from "@/constants/locales/Labels";
import {useTranslation} from "react-i18next";
import {Endpoints} from "@/constants/endpoints";
import {ApiConfig, useApiConfig} from "@/hooks/useApiConfig";
import {WihFetchBuilder} from "@/helper/fetch/WihFetchBuilder";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {useRouter} from "expo-router";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

const Register = () => {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const router = useRouter();
    const config = useApiConfig();
    const [userName, onChangeUserName] = useState<string>("");
    const [email, onChangeEmail] = useState<string>("");
    const [password, onChangePassword] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const {signIn} = useSession();

    async function onRegister(email: string, password: string, userName: string) {
        setError(null);
        if (!userName.trim()) {
            setError(t(Labels.errors.missingUsername));
            return;
        }
        if (!email.trim()) {
            setError(t(Labels.errors.missingEmail));
            return;
        }
        if (!password) {
            setError(t(Labels.errors.missingPassword));
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await sendRegisterRequest(userName.trim(), email.trim(), password, config!);

            if (!response.isValid()) {
                setError(t(Labels.errors.generic));
            } else if (await signIn({email: email.trim(), password})) {
                router.replace("/(app)/(tabs)");
            } else {
                setError(t(Labels.errors.generic));
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <WihView style={styles.root}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <WihView transparent style={styles.contentWrapper}>
                        <WihView transparent style={styles.headerSection}>
                            <WihView style={[styles.brandBadge, {backgroundColor: theme.primarySoft}]}>
                                <WihMaterialIcon name="person-add-alt-1" size={34} color={theme.primary} />
                            </WihView>
                            <WihTitle style={styles.title}>{t(Labels.titles.register)}</WihTitle>
                            <WihText style={[styles.subtitle, {color: theme.textSecondary}]}>
                                {t(Labels.descriptions.registerSubtitle)}
                            </WihText>
                        </WihView>

                        <WihView
                            style={[
                                styles.formCard,
                                {
                                    backgroundColor: theme.cardBackground,
                                    borderColor: theme.cardBorder,
                                    shadowColor: theme.shadow,
                                }
                            ]}
                        >
                            {error ? (
                                <View style={[styles.errorBanner, {backgroundColor: theme.errorBackground, borderColor: theme.error}]}>
                                    <WihMaterialIcon name="error-outline" size={20} color={theme.error} />
                                    <WihText style={[styles.errorText, {color: theme.error}]}>
                                        {error}
                                    </WihText>
                                </View>
                            ) : null}

                            <WihUsernameInput
                                value={userName}
                                onChangeValue={(val) => {
                                    onChangeUserName(val);
                                    if (error) setError(null);
                                }}
                                autoComplete="new"
                            />

                            <WihEmailInput
                                value={email}
                                onChangeValue={(val) => {
                                    onChangeEmail(val);
                                    if (error) setError(null);
                                }}
                            />

                            <WihPasswordInput
                                value={password}
                                onChangeValue={(val) => {
                                    onChangePassword(val);
                                    if (error) setError(null);
                                }}
                                autoComplete="new"
                                onSubmitEditing={() => onRegister(email, password, userName)}
                            />

                            <WihButton
                                fullWidth
                                loading={isSubmitting}
                                icon="how-to-reg"
                                style={styles.submitButton}
                                onPress={() => onRegister(email, password, userName)}
                            >
                                {t(Labels.actions.register)}
                            </WihButton>
                        </WihView>

                        <WihView transparent style={styles.footerRow}>
                            <WihText style={{color: theme.textSecondary}}>
                                {t(Labels.message.alreadyHaveAccount)}
                            </WihText>
                            <WihTextButton onPress={() => router.push("/auth/login")}>
                                {t(Labels.actions.login)}
                            </WihTextButton>
                        </WihView>
                    </WihView>
                </ScrollView>
            </KeyboardAvoidingView>
        </WihView>
    );
};

async function sendRegisterRequest(userName: string, email: string, password: string, config: ApiConfig): Promise<WihResponse<string>> {
    return await new WihFetchBuilder(config)
        .setEndpoint(Endpoints.auth.register)
        .setMethod("POST")
        .setBody({
            userName,
            email,
            password
        })
        .fetch<string>();
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 36,
    },
    contentWrapper: {
        width: "100%",
        maxWidth: 420,
        alignSelf: "center",
        gap: 24,
    },
    headerSection: {
        alignItems: "center",
        gap: 8,
    },
    brandBadge: {
        width: 72,
        height: 72,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
    },
    title: {
        fontSize: 28,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 15,
        textAlign: "center",
        paddingHorizontal: 12,
    },
    formCard: {
        padding: 22,
        borderRadius: 20,
        borderWidth: 1,
        gap: 18,
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 1,
        shadowRadius: 12,
        elevation: 3,
    },
    errorBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
    },
    errorText: {
        flex: 1,
        fontSize: 14,
        fontWeight: "500",
    },
    submitButton: {
        marginTop: 6,
    },
    footerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
    },
});

export default Register;
