import {createContext, type PropsWithChildren, useContext} from "react";
import {Colors, ColorsType} from "@/constants/Colors";
import {useColorScheme} from "react-native";

const WihThemeContext = createContext<ColorsType>(Colors.light);

type WihThemeProviderProps = PropsWithChildren<{
    colorScheme?: "light" | "dark";
}>;

export function WihThemeProvider({children, colorScheme}: WihThemeProviderProps) {
    const systemColorScheme = useColorScheme();
    const resolvedScheme = colorScheme ?? (systemColorScheme === "dark" ? "dark" : "light");

    const colors = Colors[resolvedScheme];

    return (
        <WihThemeContext.Provider value={colors}>
            {children}
        </WihThemeContext.Provider>
    );
}

export function useWihTheme() {
    return useContext(WihThemeContext);
}