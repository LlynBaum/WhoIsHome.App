import React, {useState} from "react";
import DateTimePicker, {DateTimePickerEvent} from "@react-native-community/datetimepicker";
import {Pressable, StyleSheet, View} from "react-native";
import {WihText} from "@/components/WihComponents/display/WihText";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import WihView from "@/components/WihComponents/view/WihView";
import {Validator, useWihValidationField} from "@/hooks/useWihValidation";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export interface WihDateInputProps {
    value?: Date | null;
    name: string;
    label?: string;
    optional?: boolean;
    clearable?: boolean;
    onChange: (date: Date | undefined) => void;
    disabled?: boolean;
    validate?: (value?: Date | null) => boolean;
    validationErrorMessage?: string;
    validator?: Validator;
}

export const WihDateInput = ({
    value,
    name,
    label,
    optional = false,
    clearable = false,
    onChange,
    validate,
    validationErrorMessage,
    validator,
    disabled = false
}: WihDateInputProps) => {
    const theme = useWihTheme();
    const {t} = useTranslation();
    const [show, setShow] = useState<boolean>(false);

    useWihValidationField({ validator, name, value, validate });

    const onEndEditing = (newValue?: Date | null) => {
        const invalid = validate ? !validate(newValue) : false;
        validator?.handleValidationChange(name, invalid);
    };

    const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (event.type === "dismissed") {
            setShow(false);
            return;
        }

        setShow(false);
        onChange(selectedDate);
        onEndEditing(selectedDate);
    };

    const handleClear = () => {
        onChange(undefined);
        onEndEditing(undefined);
    };

    const hasValue = !!value;
    const formattedDate = hasValue
        ? value!.toLocaleDateString()
        : t(optional ? Labels.labels.optional : Labels.placeholders.selectDate);
    const date = value ? value : new Date();
    const hasError = !!(validator?.hasValidationError(name) && validationErrorMessage);

    return (
        <>
            <WihView transparent style={styles.wrapper}>
                {label && (
                    <WihText numberOfLines={1} style={[styles.label, {color: theme.textSecondary}]}>
                        {label}
                    </WihText>
                )}
                <Pressable
                    onPress={() => setShow(true)}
                    disabled={disabled}
                    style={({pressed}) => [
                        styles.container,
                        {
                            backgroundColor: disabled ? theme.backgroundDisabled : theme.inputBackground,
                            borderColor: hasError ? theme.error : (hasValue ? theme.primary : theme.border),
                            opacity: pressed && !disabled ? 0.85 : 1,
                        },
                    ]}
                >
                    <View style={styles.leftContent}>
                        <WihMaterialIcon
                            name="calendar-today"
                            size={18}
                            color={disabled ? theme.textDisabled : theme.primary}
                        />
                        <WihText
                            numberOfLines={1}
                            style={[
                                styles.valueText,
                                {
                                    color: disabled
                                        ? theme.textDisabled
                                        : hasValue
                                            ? theme.text
                                            : theme.placeholder,
                                    fontWeight: hasValue ? "600" : "400",
                                }
                            ]}
                        >
                            {formattedDate}
                        </WihText>
                    </View>
                    {clearable && hasValue && !disabled && (
                        <Pressable onPress={handleClear} hitSlop={10}>
                            <WihMaterialIcon name="close" size={18} color={theme.icon} />
                        </Pressable>
                    )}
                </Pressable>
                {hasError && (
                    <View style={styles.errorRow}>
                        <WihMaterialIcon name="error-outline" size={15} color={theme.error} />
                        <WihText style={[styles.errorText, {color: theme.error}]}>
                            {t(validationErrorMessage!)}
                        </WihText>
                    </View>
                )}
            </WihView>

            {show && (
                <DateTimePicker
                    value={date}
                    mode="date"
                    is24Hour={true}
                    onChange={onDateChange}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 6,
    },
    container: {
        minHeight: 46,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
    },
    leftContent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    valueText: {
        flexShrink: 1,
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
