import {useLocalSearchParams, useNavigation} from "expo-router";
import WihView from "@/components/WihComponents/view/WihView";
import {UserOverview, UserOverviewDto} from "@/constants/WihTypes/OverviewTypes";
import WihEventList from "@/components/WihComponents/layout/event/WihEventList";
import React, {useCallback, useEffect} from "react";
import {User} from "@/constants/WihTypes/User";
import {Endpoints} from "@/constants/endpoints";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {StyleSheet, View} from "react-native";
import {WihSectionTitle, WihText} from "@/components/WihComponents/display/WihText";
import {WihRefreshableScrollView} from "@/components/WihComponents/view/WihRefreshableScrollView";
import {WihApiFocus, WihApiFocusComponentParams} from "@/components/framework/wihApi/WihApiFocus";
import {WihAvatar} from "@/components/WihComponents/icon/WihAvatar";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export default function UserView() {
    const {id} = useLocalSearchParams<{ id: string }>();
    return <WihApiFocus Component={UserViewOverviewComponent} endpoint={Endpoints.user.withId(id)} method="GET"/>;
}

function UserViewComponent({user, overviewResponse, overviewRefresh}: {
    user: User;
    overviewResponse: UserOverviewDto;
    overviewRefresh: () => void;
}) {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const navigation = useNavigation();

    useEffect(() => {
        navigation.setOptions({title: user.userName});
    }, [user]);

    const overview = new UserOverview(overviewResponse);

    return (
        <WihView style={styles.root}>
            <WihRefreshableScrollView
                onRefresh={overviewRefresh}
                contentContainerStyle={styles.container}
            >
                <WihView
                    style={[
                        styles.userCard,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                        }
                    ]}
                >
                    <WihAvatar name={user.userName} size={54} />
                    <View style={styles.userTextCol}>
                        <WihText style={styles.userName}>{user.userName}</WihText>
                        {user.email ? (
                            <WihText style={[styles.userEmail, {color: theme.textSecondary}]}>
                                {user.email}
                            </WihText>
                        ) : null}
                    </View>
                </WihView>

                <WihView transparent style={styles.eventLists}>
                    <View style={styles.sectionHeader}>
                        <WihSectionTitle>{t(Labels.titles.userEvents)}</WihSectionTitle>
                        <View style={[styles.countBadge, {backgroundColor: theme.primarySoft}]}>
                            <WihText style={[styles.countText, {color: theme.primary}]}>
                                {overview.Events.length}
                            </WihText>
                        </View>
                    </View>
                    <WihEventList events={overview.Events}/>
                </WihView>
            </WihRefreshableScrollView>
        </WihView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    container: {
        padding: 20,
        paddingBottom: 40,
        gap: 20,
    },
    userCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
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

function UserViewOverviewComponent({response}: WihApiFocusComponentParams<User>) {
    const {id} = useLocalSearchParams<{ id: string }>();

    const user = response;
    const component = useCallback(({response, refresh}: WihApiFocusComponentParams<UserOverviewDto>) => (
        <UserViewComponent user={user} overviewResponse={response} overviewRefresh={refresh} />
    ), [user]);

    return <WihApiFocus Component={component} endpoint={Endpoints.quarries.userOverview.withId(id)} method="GET" />;
}
