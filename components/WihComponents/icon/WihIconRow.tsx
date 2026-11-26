import React, {ComponentProps, PropsWithChildren} from "react";
import {MaterialIcons} from "@expo/vector-icons";
import WihView from "@/components/WihComponents/view/WihView";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {StyleSheet, ViewStyle} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

interface WihIconRowProps {
    name: ComponentProps<typeof MaterialIcons>["name"];
    flexDirection?: "row" | "column";
    style?: ViewStyle;
}

const WihIconRow = ({children, name, flexDirection = "column", style}: PropsWithChildren<WihIconRowProps>) => {
    const theme = useWihTheme();

    return (
        <WihView transparent style={[styles.container, style]}>
            <WihView style={[styles.iconBadge, {backgroundColor: theme.primarySoft}]}>
                <WihMaterialIcon name={name} size={20} color={theme.primary} />
            </WihView>
            <WihView
                transparent
                style={[
                    styles.dataContainer,
                    {
                        flexDirection,
                        alignItems: flexDirection === "row" ? "center" : "stretch",
                    }
                ]}
            >
                {children}
            </WihView>
        </WihView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 14,
        marginBottom: 16
    },
    iconBadge: {
        width: 38,
        height: 38,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 2,
    },
    dataContainer: {
        flex: 1,
        gap: 10,
    }
});

export default WihIconRow;
