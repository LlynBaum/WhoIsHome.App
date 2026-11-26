import {TextInputProps, TextStyle, ViewStyle} from "react-native";
import React, {useState} from "react";
import Labels from "@/constants/locales/Labels";
import {WihTextInput} from "@/components/WihComponents/input/WihTextInput";
import {useTranslation} from "react-i18next";

export interface WihUsernameInputProps {
    value?: string;
    onChangeValue: (userName: string) => void;
    style?: (ViewStyle | ViewStyle[]) & TextStyle;
    autoComplete: "new" | "current";
    label?: string;
}

export const WihUsernameInput = ({value, onChangeValue, autoComplete, style, label}: WihUsernameInputProps) => {
    const {t} = useTranslation();

    let autoCompleteType: TextInputProps["autoComplete"];
    switch (autoComplete) {
        case "new":
            autoCompleteType = "username-new";
            break;
        case "current":
        default:
            autoCompleteType = "username";
            break;
    }

    return (
        <WihTextInput
            value={value}
            onChangeText={onChangeValue}
            label={label ?? t(Labels.labels.userName)}
            placeholder={t(Labels.placeholders.userName)}
            leftIcon="person-outline"
            style={style}
            autoComplete={autoCompleteType}
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="text"
        />
    );
}

export interface WihEmailInputProps {
    value?: string;
    onChangeValue: (email: string) => void;
    style?: (ViewStyle | ViewStyle[]) & TextStyle;
    label?: string;
}

export const WihEmailInput = ({value, onChangeValue, style, label}: WihEmailInputProps) => {
    const {t} = useTranslation();

    return (
        <WihTextInput
            value={value}
            onChangeText={onChangeValue}
            label={label ?? t(Labels.labels.email)}
            placeholder={t(Labels.placeholders.email)}
            leftIcon="mail-outline"
            style={style}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="email"
        />
    );
}

export interface WihPasswordInputProps {
    value?: string;
    onChangeValue: (password: string) => void;
    style?: (ViewStyle | ViewStyle[]) & TextStyle;
    autoComplete: "new" | "current";
    label?: string;
    onSubmitEditing?: () => void;
}

export const WihPasswordInput = ({autoComplete, value, onChangeValue, style, label, ...rest}: WihPasswordInputProps) => {
    const {t} = useTranslation();
    const [showPassword, setShowPassword] = useState(false);

    let autoCompleteType: TextInputProps["autoComplete"];
    switch (autoComplete) {
        case "new":
            autoCompleteType = "new-password";
            break;
        case "current":
        default:
            autoCompleteType = "current-password";
            break;
    }

    return (
        <WihTextInput
            value={value}
            onChangeText={onChangeValue}
            label={label ?? t(Labels.labels.password)}
            placeholder={t(Labels.placeholders.password)}
            leftIcon="lock-outline"
            rightIcon={showPassword ? "visibility-off" : "visibility"}
            onRightIconPress={() => setShowPassword(prev => !prev)}
            secureTextEntry={!showPassword}
            autoComplete={autoCompleteType}
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="text"
            style={style}
            {...rest}
        />
    );
}
