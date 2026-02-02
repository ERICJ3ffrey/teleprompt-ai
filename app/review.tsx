import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { FontAwesome } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';

export default function ReviewScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ videoUri: string }>();
    const videoUri = params.videoUri;
    const videoRef = useRef<Video>(null);

    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSave = async () => {
        if (!videoUri) return;

        setIsSaving(true);
        setError(null);

        try {
            // Request permission
            const { status } = await MediaLibrary.requestPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Required',
                    'Please grant media library access to save videos.',
                    [{ text: 'OK' }]
                );
                setIsSaving(false);
                return;
            }

            // Save to library
            const asset = await MediaLibrary.createAssetAsync(videoUri);

            if (asset) {
                setSaved(true);
                Alert.alert('Success!', 'Video saved to your gallery.', [{ text: 'OK' }]);
            }
        } catch (err: any) {
            console.error('Save error:', err);
            setError(err.message || 'Failed to save video');
            Alert.alert('Error', `Failed to save video: ${err.message || 'Unknown error'}`, [{ text: 'OK' }]);
        }

        setIsSaving(false);
    };

    const handleDiscard = () => {
        Alert.alert(
            'Discard Video?',
            'Are you sure you want to discard this recording?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Discard', style: 'destructive', onPress: () => router.replace('/(tabs)') }
            ]
        );
    };

    const handleNewRecording = () => {
        router.back();
    };

    if (!videoUri) {
        return (
            <View style={styles.container}>
                <View style={styles.errorContainer}>
                    <FontAwesome name="exclamation-circle" size={64} color="#ef4444" />
                    <Text style={styles.errorTitle}>No Video Found</Text>
                    <Text style={styles.errorText}>There was no video to review.</Text>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Video Player */}
            <View style={styles.videoContainer}>
                <Video
                    ref={videoRef}
                    source={{ uri: videoUri }}
                    style={styles.video}
                    resizeMode={ResizeMode.CONTAIN}
                    useNativeControls
                    isLooping
                    shouldPlay
                />
            </View>

            {/* Status Messages */}
            {saved && (
                <View style={styles.successBanner}>
                    <FontAwesome name="check-circle" size={24} color="#22c55e" />
                    <Text style={styles.successText}>Saved to Gallery!</Text>
                </View>
            )}

            {error && (
                <View style={styles.errorBanner}>
                    <FontAwesome name="exclamation-circle" size={24} color="#ef4444" />
                    <Text style={styles.errorBannerText}>{error}</Text>
                </View>
            )}

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity onPress={handleDiscard} style={styles.discardButton}>
                    <FontAwesome name="trash" size={20} color="white" />
                    <Text style={styles.buttonText}>Discard</Text>
                </TouchableOpacity>

                {!saved && (
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={isSaving}
                        style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                    >
                        <FontAwesome name={isSaving ? 'spinner' : 'download'} size={20} color="white" />
                        <Text style={styles.buttonText}>{isSaving ? 'Saving...' : 'Save'}</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity onPress={handleNewRecording} style={styles.retakeButton}>
                    <FontAwesome name="repeat" size={20} color="white" />
                    <Text style={styles.buttonText}>Retake</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1a',
    },
    videoContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    video: {
        flex: 1,
    },
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    errorTitle: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
    },
    errorText: {
        color: '#9ca3af',
        marginTop: 8,
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    backButtonText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    successBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        gap: 8,
    },
    successText: {
        color: '#22c55e',
        fontWeight: 'bold',
        fontSize: 16,
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        gap: 8,
    },
    errorBannerText: {
        color: '#ef4444',
        fontSize: 14,
    },
    buttonContainer: {
        flexDirection: 'row',
        padding: 16,
        paddingBottom: 32,
        gap: 12,
    },
    discardButton: {
        flex: 1,
        backgroundColor: '#4b5563',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        gap: 4,
    },
    saveButton: {
        flex: 1,
        backgroundColor: '#22c55e',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        gap: 4,
    },
    saveButtonDisabled: {
        backgroundColor: '#6b7280',
    },
    retakeButton: {
        flex: 1,
        backgroundColor: '#6366f1',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        gap: 4,
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: 'bold',
        marginTop: 4,
    },
});
