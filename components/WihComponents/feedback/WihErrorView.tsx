import WihView from "@/components/WihComponents/view/WihView";
import {WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import Labels from "@/constants/locales/Labels";
import {useTranslation} from "react-i18next";
import {WihRefreshableScrollView} from "@/components/WihComponents/view/WihRefreshableScrollView";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {WihLogger} from "@/helper/WihLogger";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {StyleSheet} from "react-native";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {WihButton} from "@/components/WihComponents/input/WihButton";

export function WihErrorView({error, refresh} : {error: WihResponse<any> | Error | string | null, refresh: () => void}){
    const {t} = useTranslation();
    const theme = useWihTheme();

    const errorMessage = error instanceof WihResponse
        ? error!.getErrorMessage()
        : error instanceof Error
            ? error.message
            : error ?? "Unknown Error";

    WihLogger.error(WihErrorView.name, errorMessage);

    return (
        <WihView style={styles.root}>
            <WihRefreshableScrollView
                contentContainerStyle={styles.scrollContent}
                onRefresh={refresh}
            >
                <WihView
                    style={[
                        styles.card,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                        }
                    ]}
                >
                    <WihView style={[styles.iconCircle, {backgroundColor: theme.errorBackground}]}>
                        <WihMaterialIcon name="error-outline" size={32} color={theme.error} />
                    </WihView>
                    <WihTitle style={styles.title}>{t(Labels.errors.generic)}</WihTitle>
                    <WihText style={[styles.message, {color: theme.textSecondary}]}>
                        {`${errorMessage}`}
                    </WihText>
                    <WihButton icon="refresh" onPress={refresh} style={styles.retryButton}>
                        {t(Labels.actions.retry)}
                    </WihButton>
                </WihView>
            </WihRefreshableScrollView>
        </WihView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        width: "100%",
        maxWidth: 380,
        padding: 24,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: "center",
        gap: 12,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 4,
    },
    title: {
        fontSize: 18,
        textAlign: "center",
    },
    message: {
        fontSize: 14,
        textAlign: "center",
    },
    retryButton: {
        marginTop: 8,
        minWidth: 150,
    }
});
