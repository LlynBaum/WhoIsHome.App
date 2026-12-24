import {useSession} from "@/components/appContexts/AuthContext";
import {WihAvatar} from "@/components/WihComponents/icon/WihAvatar";
import {WihButton, WihIconButton} from "@/components/WihComponents/input/WihButton";
import {WihSectionTitle, WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import WihView from "@/components/WihComponents/view/WihView";
import {StyleSheet, View} from 'react-native';
import {UserOverview, UserOverviewDto} from "@/constants/WihTypes/OverviewTypes";
import WihEventList from "@/components/WihComponents/layout/event/WihEventList";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {WihRefreshableScrollView} from "@/components/WihComponents/view/WihRefreshableScrollView";
import {useWihUser} from "@/components/appContexts/WihUserContext";
import {WihApiFocus, WihApiFocusComponentParams} from "@/components/framework/wihApi/WihApiFocus";
import {Endpoints} from "@/constants/endpoints";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import {Href, useRouter} from "expo-router";

const Profile = ({response, refresh}: WihApiFocusComponentParams<UserOverviewDto>) => {
    const {t} = useTranslation();
    const {signOut} = useSession();
    const {user} = useWihUser();
    const theme = useWihTheme();
    const insets = useSafeAreaInsets();
    const router = useRouter();

    const userOverview = new UserOverview(response);
    const userName = user?.userName ?? "";
    const userEmail = user?.email ?? "";

    return (
        <WihView style={{flex: 1}}>
            <WihRefreshableScrollView
                onRefresh={refresh}
                contentContainerStyle={[
                    styles.container,
                    {paddingTop: Math.max(insets.top + 12, 24)}
                ]}
            >
                <View style={styles.headerRow}>
                    <WihTitle style={styles.pageTitle}>{t(Labels.tabs.profile)}</WihTitle>
                    <WihIconButton
                        name="settings"
                        size={22}
                        onPress={() => router.push("/(app)/settings" as Href)}
                    />
                </View>

                <WihView
                    style={[
                        styles.profileCard,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                            shadowColor: theme.shadow,
                        }
                    ]}
                >
                    <View style={styles.userInfo}>
                        <WihAvatar name={userName} size={58} />
                        <View style={styles.userTextCol}>
                            <WihText style={styles.userName} numberOfLines={1}>{userName}</WihText>
                            {userEmail ? (
                                <WihText style={[styles.userEmail, {color: theme.textSecondary}]} numberOfLines={1}>
                                    {userEmail}
                                </WihText>
                            ) : null}
                        </View>
                    </View>
                    <WihButton
                        variant="outline"
                        icon="logout"
                        onPress={signOut}
                    >
                        {t(Labels.actions.logout)}
                    </WihButton>
                </WihView>

                <WihView transparent style={styles.eventLists}>
                    <View style={styles.sectionHeader}>
                        <WihSectionTitle>{t(Labels.titles.myEvents)}</WihSectionTitle>
                        <View style={[styles.countBadge, {backgroundColor: theme.primarySoft}]}>
                            <WihText style={[styles.countText, {color: theme.primary}]}>
                                {userOverview.Events.length}
                            </WihText>
                        </View>
                    </View>
                    <WihEventList events={userOverview.Events}/>
                </WihView>
            </WihRefreshableScrollView>
        </WihView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 20,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    pageTitle: {
        fontSize: 28,
    },
    profileCard: {
        padding: 20,
        borderRadius: 18,
        borderWidth: 1,
        gap: 18,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 2,
    },
    userInfo: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    userTextCol: {
        flex: 1,
        gap: 2,
    },
    userName: {
        fontSize: 20,
        fontWeight: "700",
    },
    userEmail: {
        fontSize: 14,
    },
    eventLists: {
        flex: 1,
        gap: 12,
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    countBadge: {
        paddingHorizontal: 10,
        paddingVertical: 2,
        borderRadius: 999,
    },
    countText: {
        fontSize: 13,
        fontWeight: "700",
    },
});

export default function () {
    return <WihApiFocus endpoint={Endpoints.quarries.userOverview.url} method="GET" Component={Profile} />;
}
