import {WihText} from "../display/WihText";
import WihView from "../view/WihView";
import {StyleSheet, ViewStyle} from 'react-native';
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export interface AvatarProps {
    name: string;
    size?: number;
    style?: ViewStyle;
}

export const WihAvatar = ({name, size, style}: AvatarProps) => {
    const theme = useWihTheme();

    const avatarSize = size ?? 44;
    const trimmed = name?.trim() ?? "";
    const letter = trimmed.length > 0 ? trimmed[0].toUpperCase() : "?";

    return (
        <WihView
            style={[
                {
                    height: avatarSize,
                    width: avatarSize,
                    borderRadius: avatarSize / 2,
                    backgroundColor: theme.primary,
                    borderWidth: 2,
                    borderColor: theme.primarySoft,
                },
                styles.avatar,
                style
            ]}
        >
            <WihText
                style={[
                    styles.letter,
                    {
                        fontSize: Math.round(avatarSize * 0.44),
                        lineHeight: Math.round(avatarSize * 0.52),
                        color: theme.textInverse,
                        fontFamily: "Roboto"
                    }
                ]}
            >
                {letter}
            </WihText>
        </WihView>
    );
}

const styles = StyleSheet.create({
    avatar: {
        justifyContent: "center",
        alignItems: "center"
    },
    letter: {
        fontWeight: 'bold',
    }
});
