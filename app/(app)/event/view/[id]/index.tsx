import {WihSectionTitle, WihText} from "@/components/WihComponents/display/WihText";
import {useLocalSearchParams, useRouter} from "expo-router";
import EventViewLayout from "@/components/pages/EventView/EventViewLayout";
import React, {useCallback, useState} from "react";
import {Endpoints} from "@/constants/endpoints";
import WihIconRow from "@/components/WihComponents/icon/WihIconRow";
import Labels from "@/constants/locales/Labels";
import WihView from "@/components/WihComponents/view/WihView";
import {formatDate, timeDisplayString, timeStringToDate} from "@/helper/datetimehelper";
import {Pressable, StyleSheet, View} from "react-native";
import {useTranslation} from "react-i18next";
import useWihApiFocus, {WihApiFocus} from "@/components/framework/wihApi/WihApiFocus";
import useWihApi from "@/hooks/useWihApi";
import {EventGroup, EventGroupModel} from "@/constants/WihTypes/Event/EventGroup";
import {EventInstanceModel} from "@/constants/WihTypes/Event/EventInstance";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihButton, WihIconButton} from "@/components/WihComponents/input/WihButton";
import {WihErrorView} from "@/components/WihComponents/feedback/WihErrorView";
import WihDivider from "@/components/WihComponents/layout/WihDivider";
import {MaterialIcons} from "@expo/vector-icons";

type EventInstanceQueryParams = {
    start: string;
    weeks: number;
}

export default function () {
    const { id } = useLocalSearchParams<{ id: string }>();
    return <WihApiFocus Component={EventGroupView} endpoint={Endpoints.eventGroup.withId(id)} method="GET" />;
}

function EventGroupView({response}: {response: EventGroupModel}) {
    const theme = useWihTheme();
    const {t} = useTranslation();
    const router = useRouter();

    const [showInstances, setShowInstances] = useState(false);
    const [date, setDate] = useState<Date>(new Date());
    const {data, error, isLoading, refresh} = useWihApiFocus<EventInstanceModel[], EventInstanceQueryParams>({
        endpoint: Endpoints.eventGroup.instance.withId(response.id),
        defaultQueryParams: { start: formatDate(date), weeks: 2 },
        method: "GET"
    });

    const deleteEvent = useWihApi({
        endpoint: Endpoints.eventGroup.withId(`${response.id}`),
        method: "DELETE"
    });

    const onEdit = useCallback(() => {
        router.push(`/(app)/event/edit/${response.id}`);
    }, [response.id]);

    const event = new EventGroup(response);

    const handleToggleInstances = useCallback(() => {
        setShowInstances(prev => !prev);
    }, []);

    const canGoBack = React.useMemo(() => {
        const prevDate = new Date(date);
        prevDate.setDate(prevDate.getDate() - 14);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return prevDate >= today;
    }, [date]);

    const goToNextPeriod = useCallback(() => {
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 14);
        setDate(nextDate);
        refresh({ start: formatDate(nextDate), weeks: 2 });
    }, [date]);

    const goToPreviousPeriod = useCallback(() => {
        const prevDate = new Date(date);
        prevDate.setDate(prevDate.getDate() - 14);
        const today = new Date();

        if (prevDate < today) {
            setDate(today);
        } else {
            setDate(prevDate);
        }
        refresh({ start: formatDate(prevDate), weeks: 2 });
    }, [date]);

    const resetToToday = useCallback(() => {
        const today = new Date();
        setDate(today);
        refresh({ start: formatDate(today), weeks: 2 });
    }, []);

    const isInstanceModified = (instance: EventInstanceModel): boolean => {
        const instanceDate = new Date(instance.date);
        const expectedWeekDay = event.weekDays.includes(instanceDate.getDay());

        if (!expectedWeekDay) return true;
        if (timeStringToDate(instance.startTime)?.getTime() !== event.startTime?.getTime()) return true;
        if (timeStringToDate(instance.endTime)?.getTime() !== event.endTime?.getTime()) return true;
        if (timeStringToDate(instance.dinnerTime)?.getTime() !== event.dinnerTime?.getTime()) return true;
        return instance.presenceType !== event.presenceType;
    };

    const getWeekDays = () => {
        const weekDayIndexes = [1, 2, 3, 4, 5, 6, 0];
        return weekDayIndexes.map(i => {
            const isActive = event.weekDays.some(w => w === i);
            return (
                <WihView
                    key={i}
                    style={[
                        styles.weekDayOption,
                        {
                            borderColor: isActive ? theme.primary : theme.border,
                            backgroundColor: isActive ? theme.primary : theme.surfaceSecondary,
                        },
                    ]}
                >
                    <WihText
                        style={{
                            color: isActive ? theme.textInverse : theme.textSecondary,
                            fontSize: 12,
                            fontWeight: "700",
                        }}
                    >
                        {t(Labels.weekdays.shortByNumber[i])}
                    </WihText>
                </WihView>
            );
        });
    };

    return (
        <EventViewLayout title={event.title} userId={event.userId} onEdit={onEdit} onDelete={deleteEvent} onRefresh={refresh}>
            <WihIconRow name="date-range" flexDirection="column">
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.startDate)}</WihText>
                    <WihText style={styles.valueText}>{event.startDate.toLocaleDateString()}</WihText>
                </View>
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.endDate)}</WihText>
                    <WihText style={styles.valueText}>{event.endDate?.toLocaleDateString() ?? "–"}</WihText>
                </View>
            </WihIconRow>

            <View style={styles.weekDaysRow}>
                {getWeekDays()}
            </View>

            <WihDivider />

            <WihIconRow name="schedule" flexDirection="column">
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.startTime)}</WihText>
                    <WihText style={styles.valueText}>{timeDisplayString(event.startTime)}</WihText>
                </View>
                {event.endTime && (
                    <View style={styles.detailRow}>
                        <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.endTime)}</WihText>
                        <WihText style={styles.valueText}>{timeDisplayString(event.endTime)}</WihText>
                    </View>
                )}
            </WihIconRow>

            <WihDivider />

            <WihIconRow name="home" flexDirection="column">
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.presenceType)}</WihText>
                    <WihText style={styles.valueText}>{t(`PresenceType.${event.presenceType}`, {defaultValue: event.presenceType})}</WihText>
                </View>
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.dinnerTime)}</WihText>
                    <WihText style={styles.valueText}>{event.dinnerTime ? timeDisplayString(event.dinnerTime) : "–"}</WihText>
                </View>
            </WihIconRow>

            <WihDivider />

            <WihButton
                variant="outline"
                fullWidth
                icon={showInstances ? "expand-less" : "expand-more"}
                onPress={handleToggleInstances}
            >
                {showInstances
                    ? t(Labels.actions.hideInstances)
                    : t(Labels.actions.viewInstances)}
            </WihButton>

            {showInstances && (
                <WihView transparent style={styles.instanceSection}>
                    <WihSectionTitle>{t(Labels.titles.upcomingInstances)}</WihSectionTitle>

                    {/* Period Navigation */}
                    <WihView transparent style={styles.navigationContainer}>
                        <WihIconButton
                            onPress={goToPreviousPeriod}
                            disabled={!canGoBack}
                            buttonStyle={styles.navButton}
                            size={20}
                            name="arrow-back"
                        />
                        <WihIconButton
                            onPress={resetToToday}
                            buttonStyle={styles.todayButton}
                            size={20}
                            name="today"
                        />
                        <WihIconButton
                            onPress={goToNextPeriod}
                            buttonStyle={styles.navButton}
                            size={20}
                            name="arrow-forward"
                        />
                    </WihView>

                    {/* Current Period Display */}
                    <WihText style={[styles.periodLabel, {color: theme.textSecondary}]}>
                        {date.toLocaleDateString()} – {new Date(date.getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </WihText>

                    {/* Loading State */}
                    {isLoading && (
                        <WihView transparent style={styles.instanceList}>
                            <WihText style={{color: theme.textSecondary, textAlign: "center"}}>
                                {t(Labels.message.loading)}
                            </WihText>
                        </WihView>
                    )}

                    {/* Error State */}
                    {error && !isLoading && (
                        <WihView transparent style={styles.instanceList}>
                            <WihErrorView error={error} refresh={refresh} />
                        </WihView>
                    )}

                    {/* Instances List */}
                    {!isLoading && !error && data && (
                        <WihView transparent style={styles.instanceList}>
                            {data.length === 0 ? (
                                <WihText style={{color: theme.textSecondary, textAlign: "center", paddingVertical: 12}}>
                                    {t(Labels.message.noUpcomingInstances)}
                                </WihText>
                            ) : (
                                data.map((instance) => {
                                    const instanceDate = new Date(instance.date);
                                    const isModified = isInstanceModified(instance);

                                    return (
                                        <Pressable
                                            key={instance.date}
                                            onPress={() => router.push(`/(app)/event/view/${response.id}/${instance.date}`)}
                                            style={({pressed}) => [
                                                styles.instanceButton,
                                                {
                                                    backgroundColor: pressed ? theme.surfaceSecondary : theme.surface,
                                                    borderColor: isModified ? theme.primary : theme.borderSubtle,
                                                }
                                            ]}
                                        >
                                            <View style={styles.instanceButtonContent}>
                                                <View style={{flex: 1}}>
                                                    <WihText style={styles.instanceDate}>
                                                        {instanceDate.toLocaleDateString(undefined, {weekday: 'short'})}, {instanceDate.toLocaleDateString()}
                                                    </WihText>
                                                    <WihText style={[styles.instanceTime, {color: theme.textSecondary}]}>
                                                        {timeDisplayString(timeStringToDate(instance.startTime))}
                                                        {instance.endTime && ` – ${timeDisplayString(timeStringToDate(instance.endTime))}`}
                                                    </WihText>
                                                </View>
                                                {isModified && (
                                                    <View style={[styles.modifiedBadge, {backgroundColor: theme.primarySoft}]}>
                                                        <WihText style={[styles.modifiedBadgeText, {color: theme.primary}]}>
                                                            {t(Labels.labels.modified)}
                                                        </WihText>
                                                    </View>
                                                )}
                                                <MaterialIcons name="chevron-right" size={20} color={theme.icon} />
                                            </View>
                                        </Pressable>
                                    );
                                })
                            )}
                        </WihView>
                    )}
                </WihView>
            )}
        </EventViewLayout>
    );
}

const CIRCLE_SIZE = 36;

const styles = StyleSheet.create({
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    labels: {
        fontSize: 14,
        fontWeight: "500",
    },
    valueText: {
        fontSize: 15,
        fontWeight: "700",
    },
    weekDaysRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 6,
        marginTop: 4,
    },
    weekDayOption: {
        width: CIRCLE_SIZE,
        height: CIRCLE_SIZE,
        borderRadius: CIRCLE_SIZE / 2,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
    },
    instanceSection: {
        marginTop: 18,
        gap: 12,
    },
    navigationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    navButton: {
        flex: 1,
    },
    todayButton: {
        flex: 1,
    },
    periodLabel: {
        textAlign: 'center',
        fontSize: 13,
        fontWeight: "600",
    },
    instanceList: {
        gap: 10,
    },
    instanceButton: {
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
    },
    instanceButtonContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
    },
    instanceDate: {
        fontWeight: '700',
        fontSize: 15,
    },
    instanceTime: {
        fontSize: 13,
        marginTop: 2,
    },
    modifiedBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    modifiedBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
});
