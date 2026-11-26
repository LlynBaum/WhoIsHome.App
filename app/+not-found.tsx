import {Stack, useRouter} from 'expo-router';
import {StyleSheet} from 'react-native';
import WihView from '@/components/WihComponents/view/WihView';
import {WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import {WihButton} from "@/components/WihComponents/input/WihButton";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";

export default function NotFoundScreen() {
    const theme = useWihTheme();
    const router = useRouter();
    const {t} = useTranslation();

    return (
        <>
            <Stack.Screen options={{title: t(Labels.titles.notFound)}}/>
            <WihView center="full" style={styles.container}>
                <WihView style={[styles.iconCircle, {backgroundColor: theme.primarySoft}]}>
                    <WihMaterialIcon name="explore-off" size={40} color={theme.primary} />
                </WihView>
                <WihTitle style={styles.title}>{t(Labels.titles.notFound)}</WihTitle>
                <WihText style={[styles.description, {color: theme.textSecondary}]}>
                    {t(Labels.message.notFoundDescription)}
                </WihText>
                <WihButton
                    icon="home"
                    onPress={() => router.replace("/(app)/(tabs)")}
                    style={styles.button}
                >
                    {t(Labels.actions.goHome)}
                </WihButton>
            </WihView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 24,
        gap: 12,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    title: {
        textAlign: 'center',
    },
    description: {
        textAlign: 'center',
        marginBottom: 12,
    },
    button: {
        minWidth: 180,
    },
});
