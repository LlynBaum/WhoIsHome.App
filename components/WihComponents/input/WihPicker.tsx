import {Pressable, StyleSheet, View} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useTranslation} from "react-i18next";
import WihView from "@/components/WihComponents/view/WihView";
import React from "react";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useWihValidationField, Validator} from "@/hooks/useWihValidation";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export type WihOption<T> = {
    value?: T;
    displayTextLabel: string;
}

export interface WihPickerProps<T> {
    value?: T;
    name: string;
    options: Array<WihOption<T>>;
    onChange: (value: T | undefined) => void;
    validate?: (value?: T) => boolean;
    validationErrorMessage?: string;
    validator?: Validator;
}

export function WihPicker<T>({
    value,
    name,
    options,
    onChange,
    validate,
    validationErrorMessage,
    validator,
}: WihPickerProps<T>) {
    const theme = useWihTheme();
    const {t} = useTranslation();

    useWihValidationField({ validator, name, value, validate });

    const onValueChange = (item: T | undefined) => {
        const invalid = validate ? !validate(item) : false;
        validator?.handleValidationChange(name, invalid);
        onChange(item);
    };

    const hasError = !!(validator?.hasValidationError(name) && validationErrorMessage);

    return (
        <WihView transparent style={styles.wrapper}>
            <View style={styles.optionsContainer}>
                {options.map((option, index) => {
                    const isSelected = value === option.value;
                    return (
                        <Pressable
                            key={index}
                            onPress={() => onValueChange(option.value)}
                            style={({pressed}) => [
                                styles.chip,
                                {
                                    backgroundColor: isSelected ? theme.primary : theme.inputBackground,
                                    borderColor: isSelected ? theme.primary : (hasError ? theme.error : theme.border),
                                    opacity: pressed ? 0.85 : 1,
                                }
                            ]}
                        >
                            <WihText
                                style={[
                                    styles.chipText,
                                    {
                                        color: isSelected ? theme.textInverse : theme.text,
                                        fontWeight: isSelected ? "700" : "500",
                                    }
                                ]}
                            >
                                {t(option.displayTextLabel)}
                            </WihText>
                        </Pressable>
                    );
                })}
            </View>
            {hasError && (
                <View style={styles.errorRow}>
                    <WihMaterialIcon name="error-outline" size={15} color={theme.error} />
                    <WihText style={[styles.errorText, {color: theme.error}]}>
                        {t(validationErrorMessage!)}
                    </WihText>
                </View>
            )}
        </WihView>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: "100%",
    },
    optionsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chip: {
        flexGrow: 1,
        minHeight: 42,
        paddingVertical: 9,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    chipText: {
        fontSize: 14,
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
