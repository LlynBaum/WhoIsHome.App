import { View, StyleSheet, ViewProps } from "react-native";
import {FC, ReactNode} from "react";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

interface WihBoxProps extends ViewProps {
    children: ReactNode;
}

export const WihCard: FC<WihBoxProps> = ({ children, style, ...otherProps }) => {
    const theme = useWihTheme();

    return (
        <View
            style={[
                styles.box,
                {
                    backgroundColor: theme.cardBackground,
                    borderColor: theme.cardBorder,
                    shadowColor: theme.shadow,
                },
                style
            ]}
            {...otherProps}
        >
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    box: {
        width: "100%",
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 8,
        elevation: 2,
    },
});

export default WihCard;
