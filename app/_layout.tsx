import {useFonts} from 'expo-font';
import {Stack} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, {useEffect} from 'react';
import 'react-native-reanimated';
import i18n from "@/helper/i18n"
import {SessionProvider} from '@/components/appContexts/AuthContext';
import {I18nextProvider} from "react-i18next";
import {useWihTheme, WihThemeProvider} from "@/components/appContexts/WihThemeProvider";
import {useWihSettings, WihSettingsProvider} from "@/components/appContexts/WihSettingsContext";
import {WihLoading} from "@/components/WihComponents/feedback/WihLoading";
import {StatusBar} from "expo-status-bar";
import * as Sentry from '@sentry/react-native';
import {WihLogger} from "@/helper/WihLogger";
import {WihUserProvider} from "@/components/appContexts/WihUserContext";
import {GestureHandlerRootView} from "react-native-gesture-handler";

// Prevent the splash screen from auto-hiding before asset loading is complete.
try {
    SplashScreen.preventAutoHideAsync();
} catch (error: any) {
    WihLogger.error("RootLayout", error);
}

Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    enabled: !__DEV__,
    debug: __DEV__
});

const ThemedAppShell = () => {
    const {resolvedColorScheme} = useWihSettings();

    return (
        <WihThemeProvider colorScheme={resolvedColorScheme}>
            <WihUserProvider>
                <RootNavigator />
            </WihUserProvider>
        </WihThemeProvider>
    );
};

const RootNavigator = () => {
    const theme = useWihTheme();
    const {resolvedColorScheme} = useWihSettings();

    const screenOptions = {
        contentStyle: {
            backgroundColor: theme.background
        }
    };

    return (
        <>
            <StatusBar
                style={resolvedColorScheme === 'dark' ? 'light' : 'dark'}
                backgroundColor={theme.background}
            />
            <Stack screenOptions={screenOptions}>
                <Stack.Screen name="(app)" options={{headerShown: false}}/>
                <Stack.Screen name="auth" options={{headerShown: false}}/>
                <Stack.Screen name="+not-found"/>
            </Stack>
        </>
    );
};

const RootLayout = () => {
    const [loaded] = useFonts({
        Roboto: require('../assets/fonts/Roboto-Black.ttf'),
    });

    useEffect(() => {
        const hideSplashScreen = async () => {
            try {
                if (loaded) {
                    await SplashScreen.hideAsync();
                }
            } catch (error: any) {
                WihLogger.warn(RootLayout.name, error);
            }
        };

        hideSplashScreen();
    }, [loaded]);

    if (!loaded) {
        return <WihLoading/>;
    }

    // TODO: use <Stack.Protected /> component. See https://docs.expo.dev/router/advanced/authentication/
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <I18nextProvider i18n={i18n}>
                <SessionProvider>
                    <WihSettingsProvider>
                        <ThemedAppShell />
                    </WihSettingsProvider>
                </SessionProvider>
            </I18nextProvider>
        </GestureHandlerRootView>
    );
}

export default RootLayout;