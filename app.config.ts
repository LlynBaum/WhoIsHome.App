import type { ExpoConfig } from '@expo/config';

const semverToCode = (v: string) => {
    const [maj, min, patch] = v.split('.').map(n => parseInt(n || '0', 10));
    const computed = (maj || 0) * 10000 + (min || 0) * 100 + (patch || 0);
    return computed > 0 ? computed : 1;
};

export default ({ config }: { config: ExpoConfig }) => {
    const raw = process.env.APP_VERSION || process.env.GITHUB_REF_NAME || '1.0.0';
    const version = raw.replace(/^v/i, '');
    const code = process.env.ANDROID_VERSION_CODE
        ? parseInt(process.env.ANDROID_VERSION_CODE, 10)
        : semverToCode(version);

    const googleFile = process.env.GOOGLE_SERVICES_JSON || "./google-services.json";

    return {
        ...config,
        version: version,
        android: {
            ...config.android,
            versionCode: code,
            googleServicesFile: googleFile
        },
        ios:     { ...config.ios, buildNumber: version },
    };
};
