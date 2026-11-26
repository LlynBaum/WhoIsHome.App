import {DailyOverview} from "@/constants/WihTypes/DailyOverview";
import {Pressable, StyleSheet, View} from "react-native";
import {useRouter} from "expo-router";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {MaterialIcons} from "@expo/vector-icons";
import React from "react";
import Labels from "@/constants/locales/Labels";
import {useTranslation} from "react-i18next";
import {timeDisplayString} from "@/helper/datetimehelper";
import {WihAvatar} from "@/components/WihComponents/icon/WihAvatar";

export interface DailyOverviewProps {
    overview: DailyOverview;
}

export const DailyOverviewCard = ({overview}: DailyOverviewProps) => {
    const theme = useWihTheme();
    const router = useRouter();
    const {t} = useTranslation();

    const onOverviewPress = () => {
        router.push(`/(app)/user/${overview.User.id}`);
    };

    const getStatusConfig = () => {
        if (overview.IsAtHome) {
            if (overview.DinnerTime) {
                return {
                    icon: "schedule" as const,
                    color: theme.dinner,
                    bgColor: theme.dinnerBackground,
                    label: `${t(Labels.presenceType.late)} • ${timeDisplayString(overview.DinnerTime)}`,
                };
            }
            return {
                icon: "check-circle" as const,
                color: theme.atHome,
                bgColor: theme.atHomeBackground,
                label: `${t(Labels.presenceType.atHome)} • ${t(Labels.dailyOverviewCard.unknownTime)}`,
            };
        }
        return {
            icon: "cancel" as const,
            color: theme.away,
            bgColor: theme.awayBackground,
            label: t(Labels.presenceType.notPresent),
        };
    };

    const status = getStatusConfig();

    return (
        <Pressable
            style={({pressed}) => [
                styles.card,
                {
                    backgroundColor: pressed ? theme.surfaceSecondary : theme.cardBackground,
                    borderColor: theme.cardBorder,
                    shadowColor: theme.shadow,
                },
            ]}
            onPress={onOverviewPress}
        >
            <WihView transparent style={styles.content}>
                <WihAvatar name={overview.User.username} size={46} />
                <WihView transparent style={styles.textContainer}>
                    <WihText style={styles.title} numberOfLines={1}>
                        {overview.User.username}
                    </WihText>
                    <View style={[styles.statusBadge, {backgroundColor: status.bgColor}]}>
                        <MaterialIcons name={status.icon} size={15} color={status.color} />
                        <WihText style={[styles.statusText, {color: status.color}]}>
                            {status.label}
                        </WihText>
                    </View>
                </WihView>
                <MaterialIcons name="chevron-right" size={24} color={theme.icon} />
            </WihView>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 2,
        marginBottom: 12,
    },
    content: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    textContainer: {
        flex: 1,
        alignItems: "flex-start",
        gap: 6,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    statusText: {
        fontSize: 13,
        fontWeight: "600",
        lineHeight: 18,
    },
});
