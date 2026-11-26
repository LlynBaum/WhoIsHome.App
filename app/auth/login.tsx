import {LoginInfos, useSession} from "@/components/appContexts/AuthContext";
import {WihEmailInput, WihPasswordInput} from "@/components/WihComponents/input/WihAuthInput";
import {WihButton, WihTextButton} from "@/components/WihComponents/input/WihButton";
import {WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import WihView from "@/components/WihComponents/view/WihView";
import React, {useState} from "react";
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from "react-native";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {useRouter} from "expo-router";

const Login = () => {
    const { t } = useTranslation();
    const theme = useWihTheme();
    const router = useRouter();
    const [email, onChangeEmail] = useState<string>("");
    const [password, onChangePassword] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const {signIn} = useSession();

    async function onLogIn({email, password}: LoginInfos) {
        setError(null);
        if (!email?.trim()) {
            setError(t(Labels.errors.missingEmail));
            return;
        }
        if (!password) {
            setError(t(Labels.errors.missingPassword));
            return;
        }

        setIsSubmitting(true);
        try {
            const success = await signIn({email: email.trim(), password});
            if (!success) {
                setError(t(Labels.errors.invalidCredentials));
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
                                <WihMaterialIcon name="home" size={36} color={theme.primary} />
                            </WihView>
                            <WihTitle style={styles.title}>{t(Labels.titles.login)}</WihTitle>
                            <WihText style={[styles.subtitle, {color: theme.textSecondary}]}>
                                {t(Labels.descriptions.loginSubtitle)}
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
                                autoComplete="current"
                                onSubmitEditing={() => onLogIn({email, password})}
                            />

                            <WihButton
                                fullWidth
                                loading={isSubmitting}
                                icon="login"
                                style={styles.submitButton}
                                onPress={() => onLogIn({email, password})}
                            >
                                {t(Labels.actions.login)}
                            </WihButton>
                        </WihView>

                        <WihView transparent style={styles.footerRow}>
                            <WihText style={{color: theme.textSecondary}}>
                                {t(Labels.message.noAccountYet)}
                            </WihText>
                            <WihTextButton onPress={() => router.push("/auth/register")}>
                                {t(Labels.actions.register)}
                            </WihTextButton>
                        </WihView>
                    </WihView>
                </ScrollView>
            </KeyboardAvoidingView>
        </WihView>
    );
};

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

export default Login;
