import {PropsWithChildren, useCallback, useEffect} from "react";
import {useNavigation} from "expo-router";
import {usePermission} from "@/hooks/usePermission";
import WihView from "@/components/WihComponents/view/WihView";
import {WihButton} from "@/components/WihComponents/input/WihButton";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

interface EventEditLayoutProps {
    title: string;
    userId: number;
    onCancel: () => void;
    onUpdate: () => void;
}

export default function EventEditLayout({title, userId, onCancel, onUpdate, children}: PropsWithChildren<EventEditLayoutProps>) {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const navigation = useNavigation();
    const permissionCheck = usePermission();

    const onUpdatedChecked = useCallback(() => {
        const allowed = permissionCheck(userId);
        if (allowed) {
            onUpdate();
        }
    }, [onUpdate, userId]);

    useEffect(() => {
        const effectiveTitle = title ?? t(Labels.errors.header);
        navigation.setOptions({title: `${t(Labels.headers.editing)}: ${effectiveTitle}`});
    }, [title]);

    return (
        <WihView style={{flex: 1}}>
            <KeyboardAvoidingView
                style={{flex: 1}}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    style={{flex: 1}}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <WihView
                        style={[
                            styles.card,
                            {
                                backgroundColor: theme.cardBackground,
                                borderColor: theme.cardBorder,
                            }
                        ]}
                    >
                        {children}
                    </WihView>

                    <WihView transparent flex="row" style={styles.actionsRow}>
                        <WihButton
                            variant="secondary"
                            style={styles.actionButton}
                            onPress={onCancel}
                        >
                            {t(Labels.actions.cancel)}
                        </WihButton>
                        <WihButton
                            variant="primary"
                            icon="check"
                            style={styles.actionButton}
                            onPress={onUpdatedChecked}
                        >
                            {t(Labels.actions.save)}
                        </WihButton>
                    </WihView>
                </ScrollView>
            </KeyboardAvoidingView>
        </WihView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
        gap: 20,
    },
    card: {
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
        gap: 6,
    },
    actionsRow: {
        gap: 12,
    },
    actionButton: {
        flex: 1,
    }
});
