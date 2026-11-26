import {useLocalSearchParams, useRouter} from "expo-router";
import {WihApiFocus} from "@/components/framework/wihApi/WihApiFocus";
import {Endpoints} from "@/constants/endpoints";
import {dateStringToDate, timeDisplayString} from "@/helper/datetimehelper";
import React, {useCallback} from "react";
import {StyleSheet, View} from "react-native";
import {EventInstance, EventInstanceModel} from "@/constants/WihTypes/Event/EventInstance";
import {useTranslation} from "react-i18next";
import useWihApi from "@/hooks/useWihApi";
import EventViewLayout from "@/components/pages/EventView/EventViewLayout";
import WihIconRow from "@/components/WihComponents/icon/WihIconRow";
import {WihText} from "@/components/WihComponents/display/WihText";
import Labels from "@/constants/locales/Labels";
import {WihTextButton} from "@/components/WihComponents/input/WihButton";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihDivider from "@/components/WihComponents/layout/WihDivider";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export default function () {
    const { id, date } = useLocalSearchParams<{ id: string, date: string }>();
    const d = dateStringToDate(date)!;
    return <WihApiFocus Component={EventInstanceView} endpoint={Endpoints.eventGroup.instance.withDate(id, d)} method="GET" />;
}

function EventInstanceView({response, refresh}: {response: EventInstanceModel, refresh: () => void}) {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const router = useRouter();

    const deleteEvent = useWihApi({
        endpoint: Endpoints.eventGroup.withId(`${response.id}`),
        method: "DELETE"
    });

    const onEdit = useCallback(() => {
        router.push(`/(app)/event/edit/${response.eventGroupId}/${response.date}`);
    }, [response.eventGroupId, response.date]);

    const event = new EventInstance(response);

    return (
        <EventViewLayout title={event.title} userId={event.userId} onEdit={onEdit} onDelete={deleteEvent} onRefresh={refresh}>
            <View style={[styles.infoBanner, {backgroundColor: theme.infoBackground, borderColor: theme.info}]}>
                <WihMaterialIcon name="info-outline" size={20} color={theme.info} />
                <View style={styles.infoBannerContent}>
                    <WihText style={[styles.infoText, {color: theme.text}]}>
                        {t(Labels.message.viewInstance)}
                    </WihText>
                    <WihTextButton onPress={() => router.push(`/(app)/event/view/${event.eventGroupId}`)}>
                        {t(Labels.actions.viewGroup)} →
                    </WihTextButton>
                </View>
            </View>

            <WihIconRow name="date-range" flexDirection="column">
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.date)}</WihText>
                    <WihText style={styles.valueText}>{event.date.toLocaleDateString()}</WihText>
                </View>
            </WihIconRow>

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

            <WihIconRow name="home" flexDirection="column" style={{marginBottom: 0}}>
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.presenceType)}</WihText>
                    <WihText style={styles.valueText}>{t(`PresenceType.${event.presenceType}`, {defaultValue: event.presenceType})}</WihText>
                </View>
                <View style={styles.detailRow}>
                    <WihText style={[styles.labels, {color: theme.textSecondary}]}>{t(Labels.labels.dinnerTime)}</WihText>
                    <WihText style={styles.valueText}>{event.dinnerTime ? timeDisplayString(event.dinnerTime) : "–"}</WihText>
                </View>
            </WihIconRow>
        </EventViewLayout>
    );
}

const styles = StyleSheet.create({
    infoBanner: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 18,
    },
    infoBannerContent: {
        flex: 1,
        gap: 4,
    },
    infoText: {
        fontSize: 14,
        lineHeight: 20,
    },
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
    }
});
