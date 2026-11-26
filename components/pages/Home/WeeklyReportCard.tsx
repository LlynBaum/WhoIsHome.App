import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {WeeklyReport} from "@/constants/WihTypes/WeeklyReport";
import WihView from "@/components/WihComponents/view/WihView";
import {WihAvatar} from "@/components/WihComponents/icon/WihAvatar";
import { WihText } from '@/components/WihComponents/display/WihText';
import {timeDisplayString} from "@/helper/datetimehelper";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {useRouter} from "expo-router";
import {MaterialIcons} from "@expo/vector-icons";

interface Props {
    report: WeeklyReport;
}

export default function WeeklyReportCard({ report }: Props) {
    const theme = useWihTheme();
    const { t } = useTranslation();
    const router = useRouter();
    const todayString = new Date().toDateString();

    return (
        <Pressable
            onPress={() => router.push(`/(app)/user/${report.User.id}`)}
            style={({pressed}) => [
                styles.card,
                {
                    borderColor: theme.cardBorder,
                    backgroundColor: pressed ? theme.surfaceSecondary : theme.cardBackground,
                    shadowColor: theme.shadow,
                }
            ]}
        >
            <WihView transparent style={styles.header}>
                <View style={styles.userRow}>
                    <WihAvatar name={report.User.username} size={38} />
                    <WihText style={styles.name} numberOfLines={1}>{report.User.username}</WihText>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={theme.icon} />
            </WihView>

            <View style={[styles.divider, {backgroundColor: theme.borderSubtle}]} />

            <WihView transparent style={styles.daysRow}>
                {report.DailyOverviews.map(day => {
                    const isToday = day.Date.toDateString() === todayString;
                    const dotColor = day.IsAtHome
                        ? day.DinnerTime
                            ? theme.dinner
                            : theme.atHome
                        : theme.away;
                    const pillBg = day.IsAtHome
                        ? day.DinnerTime
                            ? theme.dinnerBackground
                            : theme.atHomeBackground
                        : theme.awayBackground;

                    return (
                        <WihView
                            transparent
                            style={[
                                styles.dayCell,
                                isToday && {
                                    backgroundColor: theme.primarySoft,
                                    borderColor: theme.primary,
                                    borderWidth: 1,
                                }
                            ]}
                            key={day.Date.toISOString()}
                        >
                            <WihText
                                style={[
                                    styles.dayLabel,
                                    {
                                        color: isToday ? theme.primary : theme.textSecondary,
                                        fontWeight: isToday ? "700" : "600",
                                    }
                                ]}
                            >
                                {t(Labels.weekdays.shortByNumber[day.Date.getDay()])}
                            </WihText>
                            <WihText style={[styles.dateNum, {color: theme.text}]}>
                                {day.Date.getDate()}
                            </WihText>
                            <View style={[styles.statusCircle, {backgroundColor: pillBg}]}>
                                <View style={[styles.dot, {backgroundColor: dotColor}]} />
                            </View>
                            <WihText
                                style={[
                                    styles.time,
                                    {
                                        color: day.DinnerTime ? theme.dinner : theme.textSecondary,
                                    }
                                ]}
                                numberOfLines={1}
                            >
                                {day.DinnerTime ? timeDisplayString(day.DinnerTime) : (day.IsAtHome ? "✓" : "–")}
                            </WihText>
                        </WihView>
                    );
                })}
            </WihView>
        </Pressable>
    );
}

const DOT_SIZE = 10;
const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    name: {
        fontSize: 17,
        fontWeight: '700',
        flex: 1,
    },
    divider: {
        height: 1,
        marginVertical: 12,
    },
    daysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 4,
    },
    dayCell: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 2,
        borderRadius: 10,
        gap: 3,
    },
    dayLabel: {
        fontSize: 11,
        lineHeight: 14,
    },
    dateNum: {
        fontSize: 12,
        fontWeight: "700",
        lineHeight: 16,
    },
    statusCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 2,
    },
    dot: {
        width: DOT_SIZE,
        height: DOT_SIZE,
        borderRadius: DOT_SIZE / 2,
    },
    time: {
        fontSize: 10,
        fontWeight: "600",
        lineHeight: 13,
    },
});
