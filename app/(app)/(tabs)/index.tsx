import {WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import WihView from "@/components/WihComponents/view/WihView";
import Labels from "@/constants/locales/Labels";
import {useTranslation} from "react-i18next";
import {Dimensions, StyleSheet, View} from "react-native";
import DailyOverviewScreen from "@/components/pages/Home/DailyOverviewScreen";
import {useMemo, useState} from "react";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {SceneMap, TabBar, TabView} from "react-native-tab-view";
import WeeklyReportScreen from "@/components/pages/Home/WeeklyReportScreen";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export default function Index() {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const insets = useSafeAreaInsets();

    const layout = Dimensions.get('window');
    const [index, setIndex] = useState(0);
    const routes = useMemo(() => [
        { key: 'daily', title: t(Labels.tabs.daily) },
        { key: 'weekly', title: t(Labels.tabs.weekly) },
    ], [t]);

    const renderScene = SceneMap({
        daily: DailyOverviewScreen,
        weekly: WeeklyReportScreen,
    });

    return (
        <WihView style={[styles.container, {paddingTop: Math.max(insets.top + 12, 24)}]}>
            <WihView transparent style={styles.headerRow}>
                <View style={styles.headerTextCol}>
                    <WihTitle style={styles.title}>{t(Labels.titles.welcome)}</WihTitle>
                    <WihText style={[styles.subtitle, {color: theme.textSecondary}]}>
                        {t(Labels.descriptions.homeSubtitle)}
                    </WihText>
                </View>
                <WihView style={[styles.headerBadge, {backgroundColor: theme.primarySoft}]}>
                    <WihMaterialIcon name="restaurant" size={22} color={theme.primary} />
                </WihView>
            </WihView>

            <TabView
                navigationState={{ index, routes }}
                renderScene={renderScene}
                onIndexChange={setIndex}
                initialLayout={{ width: layout.width }}
                renderTabBar={props => (
                    <TabBar
                        {...props}
                        indicatorStyle={[
                            styles.tabIndicator,
                            { backgroundColor: theme.primary }
                        ]}
                        style={[
                            styles.tabBar,
                            {
                                backgroundColor: theme.surface,
                                borderColor: theme.cardBorder,
                                shadowColor: theme.shadow,
                            }
                        ]}
                        activeColor={theme.primary}
                        inactiveColor={theme.textSecondary}
                        tabStyle={styles.tabStyle}
                    />
                )}
            />
        </WihView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    headerTextCol: {
        flex: 1,
        gap: 2,
    },
    title: {
        fontSize: 28,
    },
    subtitle: {
        fontSize: 14,
    },
    headerBadge: {
        width: 46,
        height: 46,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    tabBar: {
        borderRadius: 14,
        borderWidth: 1,
        elevation: 1,
        shadowOpacity: 0.05,
        shadowRadius: 4,
        shadowOffset: {width: 0, height: 2},
        overflow: "hidden",
    },
    tabIndicator: {
        height: 3,
        borderRadius: 3,
    },
    tabStyle: {
        paddingVertical: 10,
    },
});
