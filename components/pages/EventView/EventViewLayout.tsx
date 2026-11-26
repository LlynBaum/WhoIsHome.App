import {useNavigation, useRouter} from "expo-router";
import {PropsWithChildren, useCallback, useEffect, useState} from "react";
import WihView from "@/components/WihComponents/view/WihView";
import {WihButton} from "@/components/WihComponents/input/WihButton";
import {usePermission} from "@/hooks/usePermission";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {StyleSheet} from "react-native";
import WihDialog from "@/components/WihComponents/modal/WihDialog";
import {WihResponse} from "@/helper/fetch/WihResponse";
import {WihRefreshableScrollView} from "@/components/WihComponents/view/WihRefreshableScrollView";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihTitle} from "@/components/WihComponents/display/WihText";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

interface EventViewLayoutProps {
    title: string;
    userId: number;
    onRefresh: () => void;
    onEdit: () => void;
    onDelete: () => Promise<WihResponse<any> | string>;
}

export default function EventViewLayout({title, userId, onEdit, onDelete, onRefresh, children}: PropsWithChildren<EventViewLayoutProps>) {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const router = useRouter();
    const navigation = useNavigation();

    const permissionCheck = usePermission();
    const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);

    useEffect(() => {
        navigation.setOptions({title: title ?? t(Labels.headers.unknown)});
    }, [title]);

    const deleteEvent = useCallback(() => {
        onDelete().then(r => {
            if (typeof r !== "string" && r.isValid()) {
                router.back();
            }
        });
    }, [router, onDelete]);

    const showOwnerActions = () => {
        const isOwner = permissionCheck(userId);
        if (isOwner) {
            return (
                <WihView transparent flex="row" style={styles.actionsRow}>
                    <WihButton
                        variant="danger"
                        icon="delete-outline"
                        style={styles.actionButton}
                        onPress={() => setShowDeleteDialog(true)}
                    >
                        {t(Labels.actions.delete)}
                    </WihButton>
                    <WihButton
                        variant="primary"
                        icon="edit"
                        style={styles.actionButton}
                        onPress={onEdit}
                    >
                        {t(Labels.actions.edit)}
                    </WihButton>
                </WihView>
            );
        }
        return null;
    };

    return (
        <WihRefreshableScrollView onRefresh={onRefresh}>
            <WihView style={styles.container}>
                <WihView
                    style={[
                        styles.headerCard,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                        }
                    ]}
                >
                    <WihView style={[styles.headerIcon, {backgroundColor: theme.primarySoft}]}>
                        <WihMaterialIcon name="event-note" size={26} color={theme.primary} />
                    </WihView>
                    <WihTitle style={styles.headerTitle}>{title}</WihTitle>
                </WihView>

                <WihView
                    style={[
                        styles.detailsCard,
                        {
                            backgroundColor: theme.cardBackground,
                            borderColor: theme.cardBorder,
                        }
                    ]}
                >
                    {children}
                </WihView>

                {showOwnerActions()}

                <WihDialog
                    visible={showDeleteDialog}
                    title={t(Labels.dialog.deleteTitle)}
                    message={t(Labels.dialog.deleteMessage)}
                    onConfirm={() => {
                        setShowDeleteDialog(false);
                        deleteEvent();
                    }}
                    onCancel={() => setShowDeleteDialog(false)}
                />
            </WihView>
        </WihRefreshableScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 16,
        padding: 20,
        paddingBottom: 40,
    },
    headerCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        flex: 1,
        fontSize: 22,
    },
    detailsCard: {
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
    },
    actionsRow: {
        gap: 12,
        marginTop: 4,
    },
    actionButton: {
        flex: 1,
    }
});
