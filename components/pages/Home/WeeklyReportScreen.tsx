import React from 'react';
import {FlatList, RefreshControl, StyleSheet} from 'react-native';
import {WihApiFocus} from "@/components/framework/wihApi/WihApiFocus";
import {WeeklyReport, WeeklyReportsResponse} from "@/constants/WihTypes/WeeklyReport";
import {Endpoints} from "@/constants/endpoints";
import WeeklyReportCard from "@/components/pages/Home/WeeklyReportCard";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";

export default function WeeklyReportScreen() {
    const theme = useWihTheme();
    const {t} = useTranslation();

    return (
        <WihApiFocus<WeeklyReportsResponse>
            endpoint={Endpoints.quarries.weeklyReport}
            method="GET"
            Component={({response, refresh}) => {
                const reports = response.map(r => new WeeklyReport(r));

                return (
                    <FlatList
                        data={reports}
                        keyExtractor={(r, idx) => r.User.id?.toString() ?? idx.toString()}
                        renderItem={({item}) => (
                            <WeeklyReportCard report={item}/>
                        )}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <WihView style={[styles.emptyCard, {backgroundColor: theme.cardBackground, borderColor: theme.cardBorder}]}>
                                <WihText style={{color: theme.textSecondary}}>{t(Labels.message.noUsersFound)}</WihText>
                            </WihView>
                        }
                        refreshControl={
                            <RefreshControl
                                refreshing={false}
                                onRefresh={refresh}
                                tintColor={theme.primary}
                                colors={[theme.primary]}
                            />
                        }
                    />
                );
            }}
        />
    );
}

const styles = StyleSheet.create({
    listContent: {
        paddingTop: 16,
        paddingBottom: 32,
    },
    emptyCard: {
        padding: 24,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: "center",
    }
});
