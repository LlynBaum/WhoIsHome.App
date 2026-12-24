import React from "react";
import {ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, View} from "react-native";
import {useTranslation} from "react-i18next";
import Toast from "react-native-root-toast";
import WihView from "@/components/WihComponents/view/WihView";
import WihCard from "@/components/WihComponents/layout/WihCard";
import {WihSectionTitle, WihText} from "@/components/WihComponents/display/WihText";
import {MaterialIconNameType, WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {LanguagePreference, ThemeMode, useWihSettings} from "@/components/appContexts/WihSettingsContext";
import Labels from "@/constants/locales/Labels";

type OptionItem<T> = {
    value: T;
    label: string;
    icon?: MaterialIconNameType;
};

export default function SettingsScreen() {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const {
        themeMode,
        setThemeMode,
        language,
        setLanguage,
        pushEnabled,
        isPushLoading,
        isPushSyncing,
        setPushEnabled,
    } = useWihSettings();

    const themeOptions: OptionItem<ThemeMode>[] = [
        {value: "system", label: t(Labels.settings.themeSystem), icon: "settings-brightness"},
        {value: "light", label: t(Labels.settings.themeLight), icon: "light-mode"},
        {value: "dark", label: t(Labels.settings.themeDark), icon: "dark-mode"},
    ];

    const languageOptions: OptionItem<LanguagePreference>[] = [
        {value: "system", label: t(Labels.settings.languageSystem)},
        {value: "en", label: t(Labels.settings.languageEn)},
        {value: "de", label: t(Labels.settings.languageDe)},
    ];

    const handleTogglePush = async (nextValue: boolean) => {
        const result = await setPushEnabled(nextValue);
        if (!result.ok) {
            const message = result.reason === "permission_or_device"
                ? t(Labels.settings.pushEnablePermissionError)
                : t(Labels.settings.pushSyncError);
            Toast.show(message, {duration: Toast.durations.LONG});
        }
    };

    const handleSelectLanguage = async (nextLang: LanguagePreference) => {
        if (nextLang === language) return;
        const synced = await setLanguage(nextLang);
        if (!synced) {
            Toast.show(t(Labels.settings.languageSyncError), {duration: Toast.durations.LONG});
        }
    };

    return (
        <WihView style={styles.root}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <WihCard style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.iconBadge, {backgroundColor: theme.primarySoft}]}>
                            <WihMaterialIcon name="notifications" size={20} color={theme.primary} />
                        </View>
                        <View style={styles.headerText}>
                            <WihSectionTitle>{t(Labels.settings.notifications)}</WihSectionTitle>
                        </View>
                    </View>

                    <View style={styles.switchRow}>
                        <View style={styles.switchTextCol}>
                            <WihText style={styles.rowTitle}>
                                {t(Labels.settings.pushNotifications)}
                            </WihText>
                            <WihText style={[styles.description, {color: theme.textSecondary}]}>
                                {t(Labels.settings.pushNotificationsDescription)}
                            </WihText>
                        </View>

                        <View style={styles.switchControl}>
                            {(isPushLoading || isPushSyncing) ? (
                                <ActivityIndicator size="small" color={theme.primary} />
                            ) : (
                                <Switch
                                    value={pushEnabled}
                                    onValueChange={handleTogglePush}
                                    trackColor={{false: theme.disabled, true: theme.primary}}
                                    thumbColor={theme.surface}
                                />
                            )}
                        </View>
                    </View>
                </WihCard>

                <WihCard style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.iconBadge, {backgroundColor: theme.primarySoft}]}>
                            <WihMaterialIcon name="language" size={20} color={theme.primary} />
                        </View>
                        <View style={styles.headerText}>
                            <WihSectionTitle>{t(Labels.settings.language)}</WihSectionTitle>
                            <WihText style={[styles.description, {color: theme.textSecondary}]}>
                                {t(Labels.settings.languageDescription)}
                            </WihText>
                        </View>
                    </View>

                    <View style={styles.optionsRow}>
                        {languageOptions.map(option => {
                            const selected = language === option.value;
                            return (
                                <Pressable
                                    key={option.value}
                                    onPress={() => handleSelectLanguage(option.value)}
                                    disabled={isPushSyncing}
                                    style={({pressed}) => [
                                        styles.chip,
                                        {
                                            backgroundColor: selected ? theme.primary : theme.surfaceSecondary,
                                            borderColor: selected ? theme.primary : theme.border,
                                            opacity: pressed ? 0.85 : 1,
                                        },
                                    ]}
                                >
                                    <WihText
                                        style={[
                                            styles.chipLabel,
                                            {
                                                color: selected ? theme.textInverse : theme.text,
                                                fontWeight: selected ? "700" : "500",
                                            },
                                        ]}
                                    >
                                        {option.label}
                                    </WihText>
                                </Pressable>
                            );
                        })}
                    </View>
                </WihCard>

                <WihCard style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.iconBadge, {backgroundColor: theme.primarySoft}]}>
                            <WihMaterialIcon name="palette" size={20} color={theme.primary} />
                        </View>
                        <View style={styles.headerText}>
                            <WihSectionTitle>{t(Labels.settings.appearance)}</WihSectionTitle>
                            <WihText style={[styles.description, {color: theme.textSecondary}]}>
                                {t(Labels.settings.appearanceDescription)}
                            </WihText>
                        </View>
                    </View>

                    <View style={styles.optionsRow}>
                        {themeOptions.map(option => {
                            const selected = themeMode === option.value;
                            return (
                                <Pressable
                                    key={option.value}
                                    onPress={() => setThemeMode(option.value)}
                                    style={({pressed}) => [
                                        styles.chip,
                                        {
                                            backgroundColor: selected ? theme.primary : theme.surfaceSecondary,
                                            borderColor: selected ? theme.primary : theme.border,
                                            opacity: pressed ? 0.85 : 1,
                                        },
                                    ]}
                                >
                                    {option.icon ? (
                                        <WihMaterialIcon
                                            name={option.icon}
                                            size={16}
                                            color={selected ? theme.textInverse : theme.text}
                                        />
                                    ) : null}
                                    <WihText
                                        style={[
                                            styles.chipLabel,
                                            {
                                                color: selected ? theme.textInverse : theme.text,
                                                fontWeight: selected ? "700" : "500",
                                            },
                                        ]}
                                    >
                                        {option.label}
                                    </WihText>
                                </Pressable>
                            );
                        })}
                    </View>
                </WihCard>
            </ScrollView>
        </WihView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 16,
    },
    card: {
        gap: 16,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    iconBadge: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    headerText: {
        flex: 1,
        gap: 2,
    },
    switchRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 14,
    },
    switchTextCol: {
        flex: 1,
        gap: 4,
    },
    rowTitle: {
        fontSize: 16,
        fontWeight: "600",
    },
    description: {
        fontSize: 13,
        lineHeight: 18,
    },
    switchControl: {
        minWidth: 52,
        alignItems: "flex-end",
        justifyContent: "center",
    },
    optionsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chip: {
        flexGrow: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minHeight: 42,
        paddingVertical: 9,
        paddingHorizontal: 12,
        borderRadius: 10,
        borderWidth: 1.5,
    },
    chipLabel: {
        fontSize: 14,
    },
});
