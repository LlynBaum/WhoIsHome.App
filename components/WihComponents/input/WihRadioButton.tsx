import {Pressable, StyleSheet, View} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihView from "@/components/WihComponents/view/WihView";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useTranslation} from "react-i18next";
import React from "react";
import {useWihValidationField, Validator} from "@/hooks/useWihValidation";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export type WihOption<T> = {
    value?: T;
    displayTextLabel: string;
}

export interface WihSingleChoiceProps<T> {
    value?: T;
    name: string;
    options: Array<WihOption<T>>;
    direction?: "row" | "column";
    onChange: (value: T | undefined) => void;
    allowDeselect?: boolean;
    validate?: (value?: T) => boolean;
    validationErrorMessage?: string;
    validator?: Validator;
}

export function WihRadioButton<T>({
    value,
    name,
    options,
    direction = "row",
    onChange,
    validate,
    validationErrorMessage,
    validator,
    allowDeselect = false,
}: WihSingleChoiceProps<T>) {
    const theme = useWihTheme();
    const {t} = useTranslation();

    useWihValidationField({ validator, name, value, validate });

    const handlePress = (optionValue: T | undefined) => {
        const nextValue = (value === optionValue && allowDeselect) ? undefined : optionValue;
        const invalid = validate ? !validate(nextValue) : false;
        validator?.handleValidationChange(name, invalid);
        onChange(nextValue);
    };

    const hasError = !!(validator?.hasValidationError(name) && validationErrorMessage);

    return (
        <WihView transparent>
            <WihView
                transparent
                style={[
                    styles.container,
                    {
                        flexDirection: direction,
                        backgroundColor: theme.surfaceSecondary,
                        borderColor: theme.borderSubtle,
                    }
                ]}
            >
                {options.map((option, index) => {
                    const isSelected = value === option.value;
                    return (
                        <Pressable
                            key={index}
                            onPress={() => handlePress(option.value)}
                            style={({pressed}) => [
                                styles.option,
                                direction === "row" && {flex: 1},
                                isSelected && {
                                    backgroundColor: theme.primary,
                                },
                                pressed && !isSelected && {
                                    opacity: 0.75,
                                }
                            ]}
                        >
                            <WihText
                                style={[
                                    styles.optionText,
                                    {
                                        color: isSelected ? theme.textInverse : theme.textSecondary,
                                        fontWeight: isSelected ? "700" : "500",
                                    }
                                ]}
                            >
                                {t(option.displayTextLabel)}
                            </WihText>
                        </Pressable>
                    );
                })}
            </WihView>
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
    container: {
        padding: 4,
        borderRadius: 12,
        borderWidth: 1,
        gap: 6,
    },
    option: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center",
    },
    optionText: {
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
