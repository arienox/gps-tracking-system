import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ActivityIndicator,
    Linking,
    Platform,
} from 'react-native';
import { usePermissionContext } from '../context/PermissionContext';
import { colors } from '../../../theme/colors';

export default function PermissionExplainerScreen() {
    const {
        foregroundGranted,
        backgroundGranted,
        loading,
        requestForeground,
        requestBackground,
        recheckPermissions,
    } = usePermissionContext();

    const [step, setStep] = useState<'explain' | 'foreground' | 'background' | 'denied'>('explain');

    const handleContinue = async () => {
        setStep('foreground');
        const fgStatus = await requestForeground();

        if (fgStatus === 'granted') {
            setStep('background');
            const bgStatus = await requestBackground();
            // After background request completes, the context updates automatically
            // and AppNavigator will re-render to show MainTabs
        } else {
            setStep('denied');
        }
    };

    const handleRetry = async () => {
        await recheckPermissions();
        if (!foregroundGranted) {
            setStep('denied');
        }
    };

    const handleOpenSettings = () => {
        if (Platform.OS === 'ios') {
            Linking.openURL('app-settings:');
        } else {
            Linking.openSettings();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Animated gradient blob effect */}
                <View style={styles.glowOrb} />

                {/* Icon */}
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>📍</Text>
                </View>

                {/* Title */}
                <Text style={styles.title}>
                    {step === 'denied' ? 'Permission Required' : 'Location Access'}
                </Text>

                {/* Step: Explain */}
                {step === 'explain' && (
                    <>
                        <Text style={styles.description}>
                            This app needs your location to provide these features:
                        </Text>
                        <View style={styles.featureList}>
                            <FeatureItem
                                emoji="🗺️"
                                title="Live GPS Tracking"
                                desc="Track your field position in real time"
                            />
                            <FeatureItem
                                emoji="✅"
                                title="Geofence Attendance"
                                desc="Mark attendance inside approved zones"
                            />
                            <FeatureItem
                                emoji="🔋"
                                title="Background Tracking"
                                desc="Continue tracking while app is minimized"
                            />
                        </View>
                        <View style={styles.privacyBadge}>
                            <Text style={styles.privacyText}>
                                🔒 Your location is only shared with your organization
                            </Text>
                        </View>
                    </>
                )}

                {/* Step: Foreground request in progress */}
                {step === 'foreground' && (
                    <View style={styles.statusContainer}>
                        <ActivityIndicator size="large" color={colors.primary} />
                        <Text style={styles.statusText}>
                            Requesting location permission…
                        </Text>
                        <Text style={styles.statusSubtext}>
                            Please tap "Allow While Using App"
                        </Text>
                    </View>
                )}

                {/* Step: Background request */}
                {step === 'background' && (
                    <View style={styles.statusContainer}>
                        {loading ? (
                            <>
                                <ActivityIndicator size="large" color={colors.primary} />
                                <Text style={styles.statusText}>
                                    Requesting background access…
                                </Text>
                                <Text style={styles.statusSubtext}>
                                    Select "Always Allow" for full tracking
                                </Text>
                            </>
                        ) : (
                            <>
                                <View style={styles.successCircle}>
                                    <Text style={styles.successIcon}>✓</Text>
                                </View>
                                <Text style={styles.statusText}>Location Access Granted!</Text>
                                <Text style={styles.statusSubtext}>
                                    {backgroundGranted
                                        ? 'Full access enabled – background tracking is active'
                                        : 'Foreground only – background tracking unavailable'}
                                </Text>
                                {!backgroundGranted && (
                                    <View style={styles.warningBadge}>
                                        <Text style={styles.warningText}>
                                            ⚠️ Without background access, tracking pauses when the app is minimized
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </View>
                )}

                {/* Step: Denied */}
                {step === 'denied' && (
                    <View style={styles.deniedContainer}>
                        <View style={styles.deniedCircle}>
                            <Text style={styles.deniedCircleIcon}>✕</Text>
                        </View>
                        <Text style={styles.deniedTitle}>Location Access Denied</Text>
                        <Text style={styles.deniedText}>
                            GPS tracking and geofence attendance require location access.
                            Please enable it in your device settings.
                        </Text>
                        <TouchableOpacity
                            style={styles.settingsButton}
                            onPress={handleOpenSettings}
                        >
                            <Text style={styles.settingsButtonText}>Open Settings</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.retryButton}
                            onPress={handleRetry}
                        >
                            <Text style={styles.retryButtonText}>Re-check Permissions</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Bottom CTA */}
            {step === 'explain' && (
                <View style={styles.bottomCTA}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={handleContinue}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.continueButtonText}>Continue</Text>
                    </TouchableOpacity>
                    <Text style={styles.footerNote}>
                        You can change permissions anytime in Settings
                    </Text>
                </View>
            )}

            {step === 'background' && !loading && (
                <View style={styles.bottomCTA}>
                    <TouchableOpacity
                        style={styles.continueButton}
                        onPress={recheckPermissions}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.continueButtonText}>Get Started</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
}

function FeatureItem({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
    return (
        <View style={featureStyles.item}>
            <View style={featureStyles.emojiContainer}>
                <Text style={featureStyles.emoji}>{emoji}</Text>
            </View>
            <View style={featureStyles.textContainer}>
                <Text style={featureStyles.title}>{title}</Text>
                <Text style={featureStyles.desc}>{desc}</Text>
            </View>
        </View>
    );
}

const featureStyles = StyleSheet.create({
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 16,
        gap: 14,
        borderWidth: 1,
        borderColor: colors.border,
    },
    emojiContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 22,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 2,
    },
    desc: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 18,
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 60,
    },
    glowOrb: {
        position: 'absolute',
        top: -80,
        alignSelf: 'center',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: colors.primary + '15',
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: colors.primary + '20',
        borderWidth: 1,
        borderColor: colors.primary + '40',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        alignSelf: 'center',
    },
    icon: {
        fontSize: 36,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: colors.textPrimary,
        textAlign: 'center',
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    description: {
        fontSize: 15,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 28,
        lineHeight: 22,
    },
    featureList: {
        gap: 12,
    },
    privacyBadge: {
        marginTop: 24,
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.border,
    },
    privacyText: {
        fontSize: 12,
        color: colors.textMuted,
        textAlign: 'center',
        lineHeight: 16,
    },
    statusContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
        gap: 16,
    },
    statusText: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textPrimary,
        textAlign: 'center',
    },
    statusSubtext: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 16,
    },
    successCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.success + '20',
        borderWidth: 2,
        borderColor: colors.success,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    successIcon: {
        fontSize: 28,
        color: colors.success,
        fontWeight: '700',
    },
    warningBadge: {
        marginTop: 12,
        backgroundColor: colors.warning + '15',
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: colors.warning + '30',
    },
    warningText: {
        fontSize: 12,
        color: colors.warning,
        textAlign: 'center',
        lineHeight: 16,
    },
    deniedContainer: {
        alignItems: 'center',
        paddingVertical: 40,
        gap: 14,
    },
    deniedCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.danger + '20',
        borderWidth: 2,
        borderColor: colors.danger,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    deniedCircleIcon: {
        fontSize: 28,
        color: colors.danger,
        fontWeight: '700',
    },
    deniedTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.danger,
    },
    deniedText: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 16,
    },
    settingsButton: {
        marginTop: 8,
        backgroundColor: colors.surface,
        borderRadius: 14,
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: colors.primary + '50',
    },
    settingsButtonText: {
        color: colors.primary,
        fontWeight: '600',
        fontSize: 15,
    },
    retryButton: {
        paddingHorizontal: 24,
        paddingVertical: 10,
    },
    retryButtonText: {
        color: colors.textMuted,
        fontWeight: '500',
        fontSize: 14,
        textDecorationLine: 'underline',
    },
    bottomCTA: {
        paddingHorizontal: 24,
        paddingBottom: 28,
        gap: 12,
    },
    continueButton: {
        backgroundColor: colors.primary,
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    continueButtonText: {
        color: colors.white,
        fontSize: 17,
        fontWeight: '600',
    },
    footerNote: {
        fontSize: 12,
        color: colors.textMuted,
        textAlign: 'center',
    },
});
