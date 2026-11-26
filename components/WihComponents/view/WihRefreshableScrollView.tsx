import {PropsWithChildren, useCallback, useState} from "react";
import WihView from "@/components/WihComponents/view/WihView";
import {RefreshControl, ScrollView, ScrollViewProps} from "react-native";
import {useWihTheme} from "@/components/appContexts/WihThemeProvider";

export interface WihRefreshableViewProps extends ScrollViewProps {
    onRefresh: () => void;
}

export function WihRefreshableScrollView({children, onRefresh, ...rest}: PropsWithChildren<WihRefreshableViewProps>) {
    const [refreshing, setRefreshing] = useState(false);
    const theme = useWihTheme();

    const onScrollRefresh = useCallback(() => {
        setRefreshing(true);
        onRefresh();
        setRefreshing(false);
    }, [onRefresh]);

    return (
        <WihView style={{flex: 1}}>
            <ScrollView
                style={{flex: 1}}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onScrollRefresh}
                        tintColor={theme.primary}
                        colors={[theme.primary]}
                    />
                }
                {...rest}
            >
                {children}
            </ScrollView>
        </WihView>
    );
}
