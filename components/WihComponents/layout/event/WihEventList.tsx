import WihEventCard from "@/components/WihComponents/layout/event/WihEventCard";
import {UserOverviewEvent} from "@/constants/WihTypes/OverviewTypes";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {StyleSheet} from "react-native";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export type WihEventListProps = {
    events: UserOverviewEvent[] | null | undefined;
    showEmptyState?: boolean;
}

export default function WihEventList({events, showEmptyState = true}: WihEventListProps) {
    const theme = useWihTheme();
    const {t} = useTranslation();

    if (!events || events.length <= 0) {
        if (!showEmptyState) return null;
        return (
            <WihView
                style={[
                    styles.emptyCard,
                    {
                        backgroundColor: theme.cardBackground,
                        borderColor: theme.cardBorder,
                    }
                ]}
            >
                <WihView style={[styles.emptyIconCircle, {backgroundColor: theme.primarySoft}]}>
                    <WihMaterialIcon name="event-available" size={28} color={theme.primary} />
                </WihView>
                <WihText style={[styles.emptyText, {color: theme.textSecondary}]}>
                    {t(Labels.errors.noEvents)}
                </WihText>
            </WihView>
        );
    }

    return (
        <WihView transparent>
            {events.map((event, i) => (
                <WihEventCard key={`${event.GroupId}-${event.DateString}-${i}`} event={event}/>
            ))}
        </WihView>
    );
}

const styles = StyleSheet.create({
    emptyCard: {
        borderRadius: 16,
        borderWidth: 1,
        padding: 28,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    emptyIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyText: {
        fontSize: 15,
        textAlign: "center",
    }
});
