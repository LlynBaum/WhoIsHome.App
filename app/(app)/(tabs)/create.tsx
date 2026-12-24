import {WihSectionTitle, WihText, WihTitle} from "@/components/WihComponents/display/WihText";
import WihView from "@/components/WihComponents/view/WihView";
import {WihButton} from "@/components/WihComponents/input/WihButton";
import {useRouter} from "expo-router";
import {useTranslation} from "react-i18next";
import Labels from "@/constants/locales/Labels";
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from "react-native";
import {WihTextInput} from "@/components/WihComponents/input/WihTextInput";
import React, {useState} from "react";
import WihIconRow from "@/components/WihComponents/icon/WihIconRow";
import {WihDateInput} from "@/components/WihComponents/input/datetime/WihDateInput";
import {WihCheckboxGroup} from "@/components/WihComponents/input/WihCheckboxGroup";
import {WihTimeInput} from "@/components/WihComponents/input/datetime/WihTimeInput";
import {WihPicker} from "@/components/WihComponents/input/WihPicker";
import {PresenceType} from "@/constants/WihTypes/PresenceType";
import useWihApi from "@/hooks/useWihApi";
import {EventGroupDto} from "@/constants/WihTypes/Event/EventGroup";
import {Endpoints} from "@/constants/endpoints";
import {presenceTypeOptions, weekDaysOptions} from "@/constants/ConstantOptions";
import useWihResponseHandler from "@/components/pages/EventEdit/useWihResponseHandler";
import {formatDate, formatTime} from "@/helper/datetimehelper";
import Toast from "react-native-root-toast";
import {useWihValidation} from "@/hooks/useWihValidation";
import {WihRadioButton} from "@/components/WihComponents/input/WihRadioButton";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import {useSafeAreaInsets} from "react-native-safe-area-context";

interface NewEventGroup {
    title?: string;
    startDate?: Date;
    endDate?: Date | null;
    startTime?: Date;
    endTime?: Date | null;
    weekDays?: number[];
    presenceType?: PresenceType;
    dinnerTime?: Date | null;
}

const Create = () => {
    const {t} = useTranslation();
    const router = useRouter();
    const theme = useWihTheme();
    const insets = useSafeAreaInsets();

    const validator = useWihValidation("createEvent");
    const [isRepeating, setIsRepeating] = useState<boolean>(false);
    const [newEvent, setNewEvent] = useState<NewEventGroup>({});
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const updateToast = useWihResponseHandler(Labels.toast.success.eventCreated, Labels.toast.error.eventCreated);
    const callApi = useWihApi<EventGroupDto, { id: number }>({
        endpoint: Endpoints.eventGroup.url,
        method: "POST"
    });

    const createEvent = () => {
        validator.showErrors();
        if (validator.hasAnyValidationError()) {
            Toast.show(t(Labels.toast.error.fixValidationError), {
                duration: Toast.durations.SHORT,
            });
            return;
        }

        const createdEvent: EventGroupDto = {
            title: newEvent.title,
            startDate: newEvent.startDate && formatDate(newEvent.startDate),
            endDate: newEvent.endDate && formatDate(newEvent.endDate),
            startTime: newEvent.startTime && formatTime(newEvent.startTime),
            endTime: newEvent.endTime && formatTime(newEvent.endTime),
            weekDays: newEvent.weekDays,
            presenceType: newEvent.presenceType,
            dinnerTime: newEvent.dinnerTime && formatTime(newEvent.dinnerTime)
        };

        setIsSubmitting(true);
        callApi(createdEvent)
            .then(r => {
                updateToast(r);
                if (typeof r !== "string" && r.isValid()) {
                    setNewEvent({});
                    router.push(`/(app)/event/view/${r.data?.id}`);
                }
            })
            .finally(() => setIsSubmitting(false));
    };

    const updateEvent = (update: Partial<NewEventGroup>) => {
        setNewEvent(prev => ({...prev, ...update}));
    };

    const switchEventType = (repeating: boolean | undefined) => {
        const nextRepeating = repeating ?? false;
        setIsRepeating(nextRepeating);
        if (!nextRepeating) {
            const weekday = newEvent.startDate?.getDay();
            updateEvent({
                weekDays: weekday === undefined ? [] : [weekday],
                endDate: newEvent.startDate
            });
        }
    };

    const onStartDateChange = (date: Date | undefined) => {
        updateEvent({startDate: date});
        if (!isRepeating) {
            updateEvent({endDate: date});
        }

        if (newEvent.weekDays === undefined || !isRepeating) {
            const weekday = date?.getDay();
            if (weekday === undefined) return;
            updateEvent({weekDays: [weekday]});
        }
    };

    const onPresenceTypeChange = (presenceType: PresenceType | undefined) => {
        updateEvent({presenceType: presenceType});
        if (presenceType !== PresenceType.Late) {
            updateEvent({dinnerTime: null});
        }
    };

    const validateEndDate = (date: Date | null | undefined) => {
        if (!date || !newEvent.startDate) return true;
        return date >= newEvent.startDate;
    };

    return (
        <WihView style={styles.root}>
            <KeyboardAvoidingView
                style={{flex: 1}}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    style={{flex: 1}}
                    contentContainerStyle={[
                        styles.mainContainer,
                        {paddingTop: Math.max(insets.top + 12, 24)}
                    ]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <WihView transparent style={styles.header}>
                        <WihTitle style={styles.pageTitle}>{t(Labels.titles.eventCreator)}</WihTitle>
                        <WihText style={{color: theme.textSecondary}}>
                            {t(Labels.descriptions.eventCreator)}
                        </WihText>
                    </WihView>

                    {/* Section 1: Event Basics */}
                    <WihView
                        style={[
                            styles.card,
                            {
                                backgroundColor: theme.cardBackground,
                                borderColor: theme.cardBorder,
                            }
                        ]}
                    >
                        <WihSectionTitle>{t(Labels.sections.general)}</WihSectionTitle>

                        <WihTextInput
                            value={newEvent.title}
                            name="title"
                            label={t(Labels.titles.createFlow.titleStep)}
                            placeholder={t(Labels.placeholders.title)}
                            leftIcon="edit"
                            onChangeText={t => updateEvent({title: t})}
                            validate={t => t !== undefined && t.trim().length > 0 && t.length <= 50}
                            validationErrorMessage={Labels.errors.validation.title}
                            validator={validator}
                        />

                        <WihView transparent style={styles.fieldGroup}>
                            <WihText style={[styles.fieldLabel, {color: theme.textSecondary}]}>
                                {t(Labels.labels.eventType)}
                            </WihText>
                            <WihRadioButton
                                value={isRepeating}
                                name="isRepeating"
                                direction="row"
                                allowDeselect={false}
                                options={[
                                    {value: false, displayTextLabel: Labels.labels.single},
                                    {value: true, displayTextLabel: Labels.labels.repeating}
                                ]}
                                onChange={switchEventType}
                                validate={r => r !== undefined}
                                validator={validator}
                            />
                        </WihView>
                    </WihView>

                    {/* Section 2: Date & Time */}
                    <WihView
                        style={[
                            styles.card,
                            {
                                backgroundColor: theme.cardBackground,
                                borderColor: theme.cardBorder,
                            }
                        ]}
                    >
                        <WihSectionTitle>{t(Labels.sections.schedule)}</WihSectionTitle>

                        <WihIconRow name="date-range" flexDirection="column">
                            <View style={styles.rowInputs}>
                                <WihDateInput
                                    value={newEvent.startDate}
                                    name="startDate"
                                    label={t(Labels.labels.startDate)}
                                    onChange={onStartDateChange}
                                    validate={date => !!date}
                                    validationErrorMessage={Labels.errors.validation.startDate}
                                    validator={validator}
                                />
                                {isRepeating && (
                                    <WihDateInput
                                        value={newEvent.endDate}
                                        name="endDate"
                                        label={t(Labels.labels.endDate)}
                                        optional
                                        clearable
                                        onChange={d => updateEvent({endDate: d})}
                                        validate={validateEndDate}
                                        validationErrorMessage={Labels.errors.validation.endDate}
                                        validator={validator}
                                    />
                                )}
                            </View>
                        </WihIconRow>

                        {isRepeating && (
                            <WihView transparent style={styles.weekdaysBlock}>
                                <WihText style={[styles.fieldLabel, {color: theme.textSecondary}]}>
                                    {t(Labels.labels.weekdays)}
                                </WihText>
                                <WihCheckboxGroup
                                    name="weekDays"
                                    options={weekDaysOptions}
                                    values={newEvent.weekDays}
                                    onChange={w => updateEvent({weekDays: w})}
                                    direction="row"
                                    validate={values => values.length > 0}
                                    validationErrorMessage={Labels.errors.validation.weekdays}
                                    validator={validator}
                                />
                            </WihView>
                        )}

                        <WihIconRow name="schedule" flexDirection="column" style={{marginBottom: 0}}>
                            <View style={styles.rowInputs}>
                                <WihTimeInput
                                    value={newEvent.startTime}
                                    name="startTime"
                                    label={t(Labels.labels.startTime)}
                                    onChange={st => updateEvent({startTime: st})}
                                    validate={time => !!time}
                                    validationErrorMessage={Labels.errors.validation.startTime}
                                    validator={validator}
                                />
                                <WihTimeInput
                                    value={newEvent.endTime}
                                    name="endTime"
                                    label={t(Labels.labels.endTime)}
                                    optional
                                    clearable
                                    onChange={et => updateEvent({endTime: et})}
                                    validate={time => !time || !newEvent.startTime || time > newEvent.startTime}
                                    validationErrorMessage={Labels.errors.validation.endTime}
                                    validator={validator}
                                />
                            </View>
                        </WihIconRow>
                    </WihView>

                    {/* Section 3: Dinner Presence */}
                    <WihView
                        style={[
                            styles.card,
                            {
                                backgroundColor: theme.cardBackground,
                                borderColor: theme.cardBorder,
                            }
                        ]}
                    >
                        <WihSectionTitle>{t(Labels.sections.dinnerPresence)}</WihSectionTitle>

                        <WihIconRow name="home" flexDirection="column">
                            <WihText style={[styles.fieldLabel, {color: theme.textSecondary}]}>
                                {t(Labels.labels.presenceType)}
                            </WihText>
                            <WihPicker
                                value={newEvent.presenceType}
                                name="presenceType"
                                options={presenceTypeOptions}
                                onChange={onPresenceTypeChange}
                                validate={t => t !== undefined}
                                validationErrorMessage={Labels.errors.validation.dinnerTime}
                                validator={validator}
                            />
                        </WihIconRow>

                        <WihIconRow name="restaurant" flexDirection="column" style={{marginBottom: 0}}>
                            <WihTimeInput
                                value={newEvent.dinnerTime}
                                name="dinnerTime"
                                label={t(Labels.labels.dinnerTime)}
                                disabled={newEvent.presenceType !== PresenceType.Late}
                                onChange={d => updateEvent({dinnerTime: d})}
                                validationErrorMessage={
                                    newEvent.presenceType === PresenceType.Late
                                        ? Labels.errors.validation.presenceType.late
                                        : Labels.errors.validation.presenceType.other
                                }
                                validate={date => newEvent.presenceType === PresenceType.Late ? !!date : !date}
                                validator={validator}
                            />
                            {newEvent.presenceType !== PresenceType.Late && (
                                <WihText style={[styles.hintText, {color: theme.textSecondary}]}>
                                    {t(Labels.message.dinnerTimeHint)}
                                </WihText>
                            )}
                        </WihIconRow>
                    </WihView>

                    <WihButton
                        fullWidth
                        loading={isSubmitting}
                        icon="add-circle-outline"
                        style={styles.submitButton}
                        onPress={createEvent}
                    >
                        {t(Labels.actions.create)}
                    </WihButton>
                </ScrollView>
            </KeyboardAvoidingView>
        </WihView>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    mainContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        gap: 16,
    },
    header: {
        gap: 4,
        marginBottom: 4,
    },
    pageTitle: {
        fontSize: 28,
    },
    card: {
        padding: 18,
        borderRadius: 16,
        borderWidth: 1,
        gap: 16,
    },
    fieldGroup: {
        gap: 6,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
    },
    rowInputs: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    weekdaysBlock: {
        gap: 8,
        marginBottom: 6,
    },
    hintText: {
        fontSize: 12,
        lineHeight: 16,
    },
    submitButton: {
        marginTop: 4,
    }
});

export default Create;
