import {useLocalSearchParams, useRouter} from "expo-router";
import {WihApiFocus, WihApiFocusComponentParams} from "@/components/framework/wihApi/WihApiFocus";
import {Endpoints} from "@/constants/endpoints";
import {dateStringToDate, formatDate, formatTime, timeStringToDate} from "@/helper/datetimehelper";
import React, {useCallback} from "react";
import {StyleSheet, View} from "react-native";
import {
    EventInstance,
    EventInstanceDto,
    EventInstanceModel,
} from "@/constants/WihTypes/Event/EventInstance";
import {useTranslation} from "react-i18next";
import {useWihValidation} from "@/hooks/useWihValidation";
import {PresenceType} from "@/constants/WihTypes/PresenceType";
import Labels from "@/constants/locales/Labels";
import useWihResponseHandler from "@/components/pages/EventEdit/useWihResponseHandler";
import useWihApi from "@/hooks/useWihApi";
import Toast from "react-native-root-toast";
import EventEditLayout from "@/components/pages/EventEdit/EventEditLayout";
import WihIconRow from "@/components/WihComponents/icon/WihIconRow";
import {WihText} from "@/components/WihComponents/display/WihText";
import {WihTextButton} from "@/components/WihComponents/input/WihButton";
import {WihDateInput} from "@/components/WihComponents/input/datetime/WihDateInput";
import {WihTimeInput} from "@/components/WihComponents/input/datetime/WihTimeInput";
import {WihPicker} from "@/components/WihComponents/input/WihPicker";
import {presenceTypeOptions} from "@/constants/ConstantOptions";
import {PathDocument} from "@/constants/WihTypes/DtoPatch";
import {usePatchReducer} from "@/hooks/usePatchReducer";
import {WihContentTypes} from "@/helper/fetch/WihContentTypes";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";
import WihDivider from "@/components/WihComponents/layout/WihDivider";
import {WihMaterialIcon} from "@/components/WihComponents/icon/WihIcon";

export default function () {
    const { id, date } = useLocalSearchParams<{ id: string, date: string }>();
    const d = dateStringToDate(date)!;
    return <WihApiFocus Component={EventInstanceEdit} endpoint={Endpoints.eventGroup.instance.withDate(id, d)} method="GET" />;
}

function EventInstanceEdit({response} : WihApiFocusComponentParams<EventInstanceModel>) {
    const {t} = useTranslation();
    const theme = useWihTheme();
    const router = useRouter();

    const {state, dispatch} = usePatchReducer<EventInstanceDto>();
    const event = new EventInstance(response);

    const validator = useWihValidation(EventInstanceEdit.name);
    const handleResponse = useWihResponseHandler(Labels.toast.success.updateEvent, Labels.toast.error.updateEvent);
    const callWihApi = useWihApi<PathDocument, EventInstanceModel>({
        endpoint: Endpoints.eventGroup.instance.withDate(response.eventGroupId, event.date),
        method: "PATCH",
        contentType: WihContentTypes.JSONPatch
    });

    const onCancel = useCallback(() => {
        router.back();
    }, [response.id]);

    const onUpdate = () => {
        validator.showErrors();
        if (validator.hasAnyValidationError()) {
            Toast.show(t(Labels.toast.error.fixValidationError), {
                duration: Toast.durations.SHORT,
            });
            return;
        }

        callWihApi(state.updates).then(r => {
            if (handleResponse(r)) {
                router.back();
            }
        });
    };

    const onPresenceTypeChange = (presenceType: PresenceType | undefined) => {
        dispatch({presenceType: presenceType});
        if (presenceType !== PresenceType.Late) {
            dispatch({dinnerTime: null});
        }
    };

    const validatePresenceType = (date?: Date | null) => {
        const presenceType = state.data.presenceType ? state.data.presenceType : event.presenceType;
        return presenceType === PresenceType.Late ? !!date : !date;
    };

    const isPresencePickerDisabled = () => {
        const presenceType = state.data.presenceType ? state.data.presenceType : event.presenceType;
        return presenceType !== PresenceType.Late;
    };

    const effectiveStartTime = timeStringToDate(state.data.startTime) ?? event.startTime;

    return (
        <EventEditLayout title={event.title} userId={event.userId} onCancel={onCancel} onUpdate={onUpdate}>
            <View style={[styles.infoBanner, {backgroundColor: theme.infoBackground, borderColor: theme.info}]}>
                <WihMaterialIcon name="info-outline" size={20} color={theme.info} />
                <View style={styles.infoBannerContent}>
                    <WihText style={[styles.infoText, {color: theme.text}]}>
                        {t(Labels.message.editInstance)}
                    </WihText>
                    <WihTextButton onPress={() => router.replace(`/(app)/event/edit/${event.eventGroupId}`)}>
                        {t(Labels.actions.editGroup)} →
                    </WihTextButton>
                </View>
            </View>

            <WihIconRow name="date-range" flexDirection="column">
                <WihDateInput
                    value={dateStringToDate(state.data.date) ?? event.date}
                    name="date"
                    label={t(Labels.labels.date)}
                    onChange={d => dispatch({date: d && formatDate(d)})}
                    validate={d => !!d}
                    validationErrorMessage={Labels.errors.validation.date}
                    validator={validator}
                />
            </WihIconRow>

            <WihDivider />

            <WihIconRow name="schedule" flexDirection="column">
                <View style={styles.rowInputs}>
                    <WihTimeInput
                        value={effectiveStartTime}
                        name="startTime"
                        label={t(Labels.labels.startTime)}
                        onChange={st => dispatch({startTime: st && formatTime(st)})}
                        validate={time => !!time}
                        validationErrorMessage={Labels.errors.validation.startTime}
                        validator={validator}
                    />
                    <WihTimeInput
                        value={state.data.endTime === undefined ? event.endTime : timeStringToDate(state.data.endTime)}
                        name="endTime"
                        label={t(Labels.labels.endTime)}
                        optional
                        clearable
                        onChange={et => dispatch({endTime: et && formatTime(et)})}
                        validate={time => !time || !effectiveStartTime || time > effectiveStartTime}
                        validationErrorMessage={Labels.errors.validation.endTime}
                        validator={validator}
                    />
                </View>
            </WihIconRow>

            <WihDivider />

            <WihIconRow name="home" flexDirection="column">
                <WihText style={[styles.fieldLabel, {color: theme.textSecondary}]}>
                    {t(Labels.labels.presenceType)}
                </WihText>
                <WihPicker
                    name="presenceType"
                    value={state.data.presenceType ?? event.presenceType}
                    options={presenceTypeOptions}
                    onChange={onPresenceTypeChange}
                    validate={t => t !== undefined}
                    validator={validator}
                />
            </WihIconRow>

            <WihIconRow name="restaurant" flexDirection="column" style={{marginBottom: 0}}>
                <WihTimeInput
                    value={state.data.dinnerTime === undefined ? event.dinnerTime : timeStringToDate(state.data.dinnerTime)}
                    name="dinnerTime"
                    label={t(Labels.labels.dinnerTime)}
                    disabled={isPresencePickerDisabled()}
                    onChange={d => dispatch({dinnerTime: d && formatTime(d)})}
                    validationErrorMessage={
                        (state.data.presenceType ?? event.presenceType) === PresenceType.Late
                            ? Labels.errors.validation.presenceType.late
                            : Labels.errors.validation.presenceType.other
                    }
                    validate={validatePresenceType}
                    validator={validator}
                />
            </WihIconRow>
        </EventEditLayout>
    );
}

const styles = StyleSheet.create({
    infoBanner: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
    },
    infoBannerContent: {
        flex: 1,
        gap: 4,
    },
    infoText: {
        fontSize: 14,
        lineHeight: 20,
    },
    rowInputs: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: "600",
    }
});
