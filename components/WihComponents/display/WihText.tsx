import {Text, TextProps, TextStyle} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export const WihText = ({children, style, ...rest}: TextProps) => {
    const theme = useWihTheme();

    return (
        <Text
            style={[
                {
                    color: theme.text,
                    fontSize: 15,
                    lineHeight: 22,
                },
                style
            ]}
            {...rest}
        >
            {children}
        </Text>
    );
}

export const WihTitle = ({children, style, ...rest}: TextProps) => {
    const theme = useWihTheme();

    const titleStyle: TextStyle = {
        fontWeight: "700",
        fontSize: 24,
        lineHeight: 30,
        letterSpacing: -0.3,
        color: theme.text
    };

    return (
        <Text style={[titleStyle, style]} {...rest}>{children}</Text>
    );
}

export const WihSectionTitle = ({children, style, ...rest}: TextProps) => {
    const theme = useWihTheme();

    const sectionStyle: TextStyle = {
        fontWeight: "700",
        fontSize: 13,
        lineHeight: 18,
        letterSpacing: 0.6,
        textTransform: "uppercase",
        color: theme.textSecondary,
    };

    return (
        <Text style={[sectionStyle, style]} {...rest}>{children}</Text>
    );
}
