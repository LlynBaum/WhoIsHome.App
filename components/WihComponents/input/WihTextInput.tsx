import React, {ComponentProps, FC, useState} from 'react';
import {Pressable, StyleSheet, TextInput, TextInputProps, View, ViewStyle} from 'react-native';
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {WihText} from "@/components/WihComponents/display/WihText";
import WihView from "@/components/WihComponents/view/WihView";
import {useTranslation} from "react-i18next";
import {useWihValidationField, Validator} from "@/hooks/useWihValidation";
import {MaterialIcons} from "@expo/vector-icons";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export type WihTextInputProps = TextInputProps & {
    style?: ViewStyle | ViewStyle[];
    containerStyle?: ViewStyle | ViewStyle[];
    name?: string;
    label?: string;
    leftIcon?: ComponentProps<typeof MaterialIcons>["name"];
    rightIcon?: ComponentProps<typeof MaterialIcons>["name"];
    onRightIconPress?: () => void;
    validate?: (text?: string) => boolean;
    validationErrorMessage?: string;
    validator?: Validator;
};

export const WihTextInput: FC<WihTextInputProps> = ({
    value,
    placeholder,
    onChangeText,
    name,
    label,
    leftIcon,
    rightIcon,
    onRightIconPress,
    validate,
    validationErrorMessage,
    validator,
    style,
    containerStyle,
    ...rest
}) => {
    const theme = useWihTheme();
    const {t} = useTranslation();
    const [isFocused, setIsFocused] = useState(false);

    useWihValidationField({ validator, name, value, validate });

    const onEndEditing = () => {
        const invalid = validate ? !validate(value) : false;
        if (name) {
            validator?.handleValidationChange?.(name, invalid);
        }
    };

    const hasError = !!(name && validator?.hasValidationError(name));
    const borderColor = hasError
        ? theme.error
        : isFocused
            ? theme.primary
            : theme.border;

    return (
        <WihView transparent style={[styles.wrapper, containerStyle]}>
            {label && (
                <WihText style={[styles.label, {color: theme.textSecondary}]}>
                    {label}
                </WihText>
            )}
            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor: theme.inputBackground,
                        borderColor,
                    },
                    isFocused && {
                        borderWidth: 1.5,
                    },
                    style,
                ]}
            >
                {leftIcon && (
                    <WihMaterialIcon
                        name={leftIcon}
                        size={20}
                        color={isFocused ? theme.primary : theme.icon}
                        style={styles.leftIcon}
                    />
                )}
                <TextInput
                    inputMode="text"
                    value={value}
                    placeholder={placeholder}
                    placeholderTextColor={theme.placeholder}
                    onChangeText={onChangeText}
                    onEndEditing={onEndEditing}
                    style={[
                        styles.input,
                        {
                            color: theme.text,
                        },
                    ]}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    {...rest}
                />
                {rightIcon && (
                    <Pressable onPress={onRightIconPress} hitSlop={10} style={styles.rightIcon}>
                        <WihMaterialIcon
                            name={rightIcon}
                            size={20}
                            color={theme.icon}
                        />
                    </Pressable>
                )}
            </View>
            {hasError && validationErrorMessage && (
                <View style={styles.errorRow}>
                    <WihMaterialIcon name="error-outline" size={15} color={theme.error} />
                    <WihText style={[styles.errorText, {color: theme.error}]}>
                        {t(validationErrorMessage)}
                    </WihText>
                </View>
            )}
        </WihView>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        width: "100%",
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 6,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        minHeight: 48,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderRadius: 12,
    },
    leftIcon: {
        marginRight: 10,
    },
    rightIcon: {
        marginLeft: 10,
        padding: 2,
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 11,
    },
    errorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        marginTop: 6,
    },
    errorText: {
        fontSize: 13,
        lineHeight: 18,
    },
});
