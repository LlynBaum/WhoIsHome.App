import {IonIcon} from '@/components/WihComponents/icon/WihIcon';
import {useRouter, Tabs} from "expo-router";
import React, {useEffect} from "react";
import {useSession} from "@/components/appContexts/AuthContext";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihLoadingView} from "@/components/WihComponents/feedback/WihLoading";

const TabIconProps = {
    size: 24,
};

const AuthLayout = () => {
    const {t} = useTranslation();
    const {session, isSessionLoading} = useSession();
    const theme = useWihTheme();
    const router = useRouter();

    useEffect(() => {
        if (session && session.jwtToken && session.refreshToken) {
            router.replace("/(app)/(tabs)");
        }
    }, [session]);

    if (isSessionLoading) {
        return <WihLoadingView />;
    }

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: theme.tint,
                tabBarInactiveTintColor: theme.icon,
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.surface,
                    borderTopColor: theme.borderSubtle,
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 6,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                }
            }}
        >
            <Tabs.Screen
                name="login"
                options={{
                    title: t(Labels.tabs.login),
                    tabBarIcon: ({color, focused}) => (
                        <IonIcon name={focused ? 'log-in' : 'log-in-outline'} color={color} {...TabIconProps} />
                    )
                }}
            />
            <Tabs.Screen
                name="register"
                options={{
                    title: t(Labels.tabs.register),
                    tabBarIcon: ({color, focused}) => (
                        <IonIcon name={focused ? 'person-add' : 'person-add-outline'} color={color} {...TabIconProps} />
                    )
                }}
            />
        </Tabs>
    );
}

export default AuthLayout;
