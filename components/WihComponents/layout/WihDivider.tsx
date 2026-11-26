import WihView from "@/components/WihComponents/view/WihView";
import {StyleSheet, ViewStyle} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

const WihDivider = ({style}: {style?: ViewStyle}) => {
    const theme = useWihTheme();
    return <WihView style={[styles.divider, {backgroundColor: theme.divider}, style]} />;
}

const styles = StyleSheet.create({
    divider: {
        height: 1,
        width: "100%",
        marginVertical: 14,
    }
});

export default WihDivider;
