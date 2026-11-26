import {Stack} from "expo-router";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export default function EventLayout() {
    const theme = useWihTheme();

    const commonScreenOptions = {
        presentation: "modal" as const,
        title: "",
        headerStyle: {backgroundColor: theme.surface},
        headerTintColor: theme.text,
        headerTitleStyle: {
            fontWeight: "700" as const,
        },
        contentStyle: {
            backgroundColor: theme.background
        }
    };

    return (
        <Stack screenOptions={commonScreenOptions}>
            <Stack.Screen name="view/[id]/index" />
            <Stack.Screen name="view/[id]/[date]" />
            <Stack.Screen name="edit/[id]/index" />
            <Stack.Screen name="edit/[id]/[date]" />
        </Stack>
    );
}
