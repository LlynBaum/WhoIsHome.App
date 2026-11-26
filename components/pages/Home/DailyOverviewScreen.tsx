import React from 'react';
import {FlatList, RefreshControl, StyleSheet} from 'react-native';
import { WihApiFocus } from '@/components/framework/wihApi/WihApiFocus';
import {DailyOverview, DailyOverviewDto} from "@/constants/WihTypes/DailyOverview";
import {Endpoints} from "@/constants/endpoints";
import {DailyOverviewCard} from "@/components/pages/Home/DailyOverviewCard";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";

export default function DailyOverviewScreen() {
    const theme = useWihTheme();
    const {t} = useTranslation();

    return (
        <WihApiFocus<DailyOverviewDto[]>
            endpoint={Endpoints.quarries.dailyOverview}
            method="GET"
            Component={({ response, refresh }) => {
                const overviews = response.map(r => new DailyOverview(r));

                return (
                    <FlatList
                        data={overviews}
                        keyExtractor={(d, idx) => d.User.id?.toString() ?? idx.toString()}
                        renderItem={({ item }) => (
                            <DailyOverviewCard overview={item} />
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
