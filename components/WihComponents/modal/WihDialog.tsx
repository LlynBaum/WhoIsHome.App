import { Modal, StyleSheet, View } from "react-native";
import WihView from "@/components/WihComponents/view/WihView";
import { WihText } from "@/components/WihComponents/display/WihText";
import { WihButton } from "@/components/WihComponents/input/WihButton";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

interface WihDialogProps {
    visible: boolean;
    title?: string;
    message?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function WihDialog({ visible, title, message, onConfirm, onCancel }: WihDialogProps) {
    const theme = useWihTheme();
    const {t} = useTranslation();

    if (!visible) return null;

    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
            <View style={[styles.overlay, {backgroundColor: theme.overlay}]}>
                <WihView
                    style={[
                        styles.dialog,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                        }
                    ]}
                >
                    <WihView style={[styles.iconBadge, {backgroundColor: theme.errorBackground}]}>
                        <WihMaterialIcon name="delete-outline" size={28} color={theme.error} />
                    </WihView>
                    {title && <WihText style={styles.title}>{title}</WihText>}
                    {message && (
                        <WihText style={[styles.message, {color: theme.textSecondary}]}>
                            {message}
                        </WihText>
                    )}
                    <WihView transparent flex="row" style={styles.actionsRow}>
                        <WihButton
                            variant="secondary"
                            onPress={onCancel}
                            style={styles.button}
                        >
                            {t(Labels.actions.cancel)}
                        </WihButton>
                        <WihButton
                            variant="danger"
                            onPress={onConfirm}
                            style={styles.button}
                        >
                            {t(Labels.actions.delete)}
                        </WihButton>
                    </WihView>
                </WihView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    dialog: {
        width: "100%",
        maxWidth: 380,
        padding: 24,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: "center",
    },
    iconBadge: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 8,
        textAlign: "center",
    },
    message: {
        fontSize: 15,
        marginBottom: 24,
        textAlign: "center",
        lineHeight: 22,
    },
    actionsRow: {
        width: "100%",
        gap: 12,
    },
    button: {
        flex: 1,
    },
});
