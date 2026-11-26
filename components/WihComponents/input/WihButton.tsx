import {ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle} from "react-native";
import {ComponentProps, FC, ReactNode} from "react";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {MaterialIconProps, WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";
import {MaterialIcons} from "@expo/vector-icons";

export type WihButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";

interface WihButtonProps {
    children: ReactNode;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    variant?: WihButtonVariant;
    icon?: ComponentProps<typeof MaterialIcons>["name"];
    fullWidth?: boolean;
    style?: StyleProp<ViewStyle>;
    textStyle?: TextStyle;
}

interface WihIconButtonProps extends MaterialIconProps {
    onPress: () => void;
    disabled?: boolean;
    buttonStyle?: StyleProp<ViewStyle>;
}

export const WihButton: FC<WihButtonProps> = ({
    children,
    onPress,
    disabled = false,
    loading = false,
    variant = "primary",
    icon,
    fullWidth = false,
    style,
    textStyle
}) => {
    const theme = useWihTheme();
    const isDisabled = disabled || loading;

    const getBackgroundColor = (pressed: boolean) => {
        if (isDisabled) {
            return variant === "outline" || variant === "ghost" ? "transparent" : theme.disabled;
        }
        switch (variant) {
            case "secondary":
                return pressed ? theme.border : theme.surfaceSecondary;
            case "danger":
                return pressed ? "#B82B2D" : theme.buttonCareful;
            case "outline":
            case "ghost":
                return pressed ? theme.primarySoft : "transparent";
            case "primary":
            default:
                return pressed ? theme.buttonBackgroundPressed : theme.primary;
        }
    };

    const getTextColor = () => {
        if (isDisabled) {
            return theme.disabledText;
        }
        switch (variant) {
            case "secondary":
                return theme.text;
            case "outline":
            case "ghost":
                return theme.primary;
            case "danger":
            case "primary":
            default:
                return theme.buttonText;
        }
    };

    const borderColor = variant === "outline"
        ? (isDisabled ? theme.disabled : theme.primary)
        : "transparent";

    const textColor = getTextColor();

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            style={({ pressed }) => [
                styles.button,
                fullWidth && styles.fullWidth,
                {
                    backgroundColor: getBackgroundColor(pressed),
                    borderColor,
                    borderWidth: variant === "outline" ? 1.5 : 0,
                    opacity: pressed && !isDisabled ? 0.92 : 1,
                },
                style
            ]}
        >
            <View style={styles.contentRow}>
                {loading ? (
                    <ActivityIndicator size="small" color={textColor} />
                ) : icon ? (
                    <WihMaterialIcon name={icon} size={19} color={textColor} />
                ) : null}
                <Text style={[styles.text, { color: textColor }, textStyle]}>
                    {children}
                </Text>
            </View>
        </Pressable>
    );
};

export const WihTextButton: FC<WihButtonProps> = ({children, onPress, disabled = false, textStyle, style}) => {
    const theme = useWihTheme();

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({pressed}) => [
                styles.textButton,
                pressed && !disabled && {opacity: 0.7},
                style
            ]}
        >
            <Text style={[styles.textButtonLabel, { color: disabled ? theme.disabledText : theme.primary }, textStyle]}>
                {children}
            </Text>
        </Pressable>
    );
};

export const WihIconButton: FC<WihIconButtonProps> = ({name, onPress, disabled = false, style, buttonStyle, ...rest}) => {
    const theme = useWihTheme();
    const color = disabled ? theme.disabledText : theme.primary;

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            hitSlop={8}
            style={({pressed}) => [
                styles.iconButton,
                {
                    backgroundColor: pressed && !disabled ? theme.primarySoft : theme.surfaceSecondary,
                    opacity: disabled ? 0.5 : 1,
                },
                buttonStyle
            ]}
        >
            <WihMaterialIcon name={name} style={[{color}, style]} {...rest} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 48,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullWidth: {
        width: "100%",
    },
    contentRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    textButton: {
        paddingVertical: 4,
    },
    textButtonLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    iconButton: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    }
});
