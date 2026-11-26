import {View, type ViewProps, ViewStyle} from 'react-native';
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export type ThemedViewProps = ViewProps & {
    center?: "full" | "horizontal" | "vertical";
    flex?: "row" | "column";
    gap?: number;
    transparent?: boolean;
    surface?: boolean;
    lightColor?: string;
    darkColor?: string;
};

const WihView = ({style, center, gap, flex, transparent = false, surface = false, lightColor, darkColor, ...otherProps}: ThemedViewProps) => {
    const theme = useWihTheme();

    const cStyle = center ? centerStyle[center] : {};
    const fStyle = flex ? flexStyle[flex] : {};
    const gStyle = gap !== undefined ? {gap} : {};
    const bgColor = transparent
        ? "transparent"
        : surface
            ? theme.surface
            : theme.background;

    return <View style={[{backgroundColor: bgColor}, cStyle, fStyle, gStyle, style]} {...otherProps} />;
}

type CenterStyle = {
    full: ViewStyle;
    horizontal: ViewStyle;
    vertical: ViewStyle;
}

type FlexStyle = {
    row: ViewStyle;
    column: ViewStyle;
}

const flexStyle: FlexStyle = {
    row: {
        display: "flex",
        flexDirection: "row"
    },
    column: {
        display: "flex",
        flexDirection: "column"
    }
}

const centerStyle: CenterStyle = {
    full: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    horizontal: {
        flex: 1,
        alignItems: "center"
    },
    vertical: {
        flex: 1,
        justifyContent: "center"
    }
}

export default WihView;
