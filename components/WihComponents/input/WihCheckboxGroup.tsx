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

export interface WihCheckboxGroupProps<T> {
    values?: T[];
    name: string;
    options: Array<WihOption<T>>;
    direction?: "row" | "column";
    onChange: (values: T[]) => void;
    validate?: (value: T[]) => boolean;
    validationErrorMessage?: string;
    validator?: Validator;
}

export function WihCheckboxGroup<T>({
    values = [],
    name,
    options,
    direction = "column",
    onChange,
    validate,
    validationErrorMessage,
    validator,
}: WihCheckboxGroupProps<T>) {
    const theme = useWihTheme();
    const {t} = useTranslation();

    useWihValidationField({ validator, name, value: values, validate });

    const handlePress = (optionValue: T | undefined) => {
        if (optionValue === undefined) return;

        const isSelected = values.some(v => v === optionValue);
        const newValues = isSelected
            ? values.filter(v => v !== optionValue)
            : [...values, optionValue];

        const invalid = validate ? !validate(newValues) : false;
        validator?.handleValidationChange(name, invalid);

        onChange(newValues);
    };

    const isSelected = (optionValue: T | undefined) => {
        if (optionValue === undefined) return false;
        return values.some(v => v === optionValue);
    };

    const hasError = !!(validator?.hasValidationError(name) && validationErrorMessage);

    return (
        <WihView transparent>
            <WihView transparent style={[styles.container, {flexDirection: direction}]}>
                {options.map((option, index) => {
                    const selected = isSelected(option.value);
                    return (
                        <Pressable
                            key={index}
                            onPress={() => handlePress(option.value)}
                            style={({pressed}) => [
                                styles.option,
                                {
                                    borderColor: selected ? theme.primary : theme.border,
                                    backgroundColor: selected ? theme.primary : theme.inputBackground,
                                    opacity: pressed ? 0.85 : 1,
                                },
                            ]}
                        >
                            <WihText
                                style={[
                                    styles.optionLabel,
                                    {
                                        color: selected ? theme.textInverse : theme.text,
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

const CIRCLE_SIZE = 38;

const styles = StyleSheet.create({
    container: {
        gap: 8,
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    option: {
        width: CIRCLE_SIZE,
        height: CIRCLE_SIZE,
        borderRadius: CIRCLE_SIZE / 2,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
    },
    optionLabel: {
        fontSize: 13,
        fontWeight: "600",
    },
    errorRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        marginTop: 8,
    },
    errorText: {
        fontSize: 13,
        lineHeight: 18,
    },
});
