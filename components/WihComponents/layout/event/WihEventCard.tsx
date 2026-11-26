import React, {useCallback} from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useRouter} from "expo-router";
import {timeDisplayString} from "@/helper/datetimehelper";
import {UserOverviewEvent} from "@/constants/WihTypes/OverviewTypes";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";

interface EventCardProps {
    event: UserOverviewEvent;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
    const theme = useWihTheme();
    const router = useRouter();
    const {t} = useTranslation();

    const onEventPress = useCallback(() => {
        if (event.HasRepetitions) {
            router.push(`/(app)/event/view/${event.GroupId}`);
            return;
        }
        router.push(`/(app)/event/view/${event.GroupId}/${event.DateString}`);
    }, [event.GroupId, event.HasRepetitions, event.DateString]);

    const getDurationText = () => {
        if (!event.EndTime) {
            return timeDisplayString(event.StartTime);
        }
        return `${timeDisplayString(event.StartTime)} – ${timeDisplayString(event.EndTime)}`;
    };

    return (
        <Pressable
            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor: pressed ? theme.surfaceSecondary : theme.cardBackground,
                    borderColor: theme.cardBorder,
                    shadowColor: theme.shadow,
                },
            ]}
            onPress={onEventPress}
        >
            <WihView transparent style={styles.content}>
                <WihView style={[styles.iconContainer, {backgroundColor: theme.primarySoft}]}>
                    <MaterialIcons
                        name={event.HasRepetitions ? "event-repeat" : "event"}
                        size={22}
                        color={theme.primary}
                    />
                </WihView>
                <WihView transparent style={styles.textContainer}>
                    <View style={styles.titleRow}>
                        <WihText style={styles.title} numberOfLines={1}>{event.Title}</WihText>
                        <View style={[styles.badge, {backgroundColor: theme.surfaceSecondary}]}>
                            <WihText style={[styles.badgeText, {color: theme.textSecondary}]}>
                                {event.HasRepetitions ? t(Labels.labels.repeating) : t(Labels.labels.single)}
                            </WihText>
                        </View>
                    </View>
                    <View style={styles.metaRow}>
                        <View style={styles.metaItem}>
                            <MaterialIcons name="calendar-today" size={14} color={theme.textSecondary} />
                            <WihText style={[styles.metaText, {color: theme.textSecondary}]}>
                                {event.Date?.toLocaleDateString()}
                            </WihText>
                        </View>
                        <View style={styles.metaItem}>
                            <MaterialIcons name="access-time" size={14} color={theme.textSecondary} />
                            <WihText style={[styles.metaText, {color: theme.textSecondary}]}>
                                {getDurationText()}
                            </WihText>
                        </View>
                    </View>
                </WihView>
                <MaterialIcons name="chevron-right" size={22} color={theme.icon} />
            </WihView>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 6,
        elevation: 2,
        marginBottom: 12,
    },
    content: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    textContainer: {
        flex: 1,
        gap: 6,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    title: {
        fontSize: 17,
        fontWeight: "700",
        flex: 1,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "600",
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 14,
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    metaText: {
        fontSize: 13,
    },
});

export default EventCard;
