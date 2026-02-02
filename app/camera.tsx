import React, { useRef, useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { FontAwesome } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SPEED_STORAGE_KEY = '@teleprompt_speed';

export default function CameraScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ script: string }>();
    const script = params.script ? decodeURIComponent(params.script) : 'No script provided';

    const cameraRef = useRef<CameraView>(null);
    const scrollViewRef = useRef<ScrollView>(null);
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [micPermission, requestMicPermission] = useMicrophonePermissions();
    const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

    const [isRecording, setIsRecording] = useState(false);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [speed, setSpeed] = useState(50);
    const [scrollY, setScrollY] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    // Load saved speed on mount
    useEffect(() => {
        (async () => {
            await requestCameraPermission();
            await requestMicPermission();
            await requestMediaPermission();

            // Load saved speed
            try {
                const savedSpeed = await AsyncStorage.getItem(SPEED_STORAGE_KEY);
                if (savedSpeed !== null) {
                    setSpeed(parseInt(savedSpeed, 10));
                }
            } catch (e) {
                console.log('Failed to load speed setting');
            }
        })();
    }, []);

    // Reset scroll to top when screen gains focus
    useFocusEffect(
        useCallback(() => {
            setScrollY(0);
            scrollViewRef.current?.scrollTo({ y: 0, animated: false });
            setIsPaused(false);
            setIsScrolling(false);
        }, [])
    );

    // Save speed when changed
    const handleSpeedChange = async (newSpeed: number) => {
        setSpeed(newSpeed);
        try {
            await AsyncStorage.setItem(SPEED_STORAGE_KEY, newSpeed.toString());
        } catch (e) {
            console.log('Failed to save speed setting');
        }
    };

    // Auto-scroll effect
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isScrolling && !isPaused) {
            interval = setInterval(() => {
                setScrollY(prev => prev + speed / 10);
            }, 50);
        }
        return () => clearInterval(interval);
    }, [isScrolling, isPaused, speed]);

    useEffect(() => {
        scrollViewRef.current?.scrollTo({ y: scrollY, animated: false });
    }, [scrollY]);

    // Manual scroll controls
    const scrollUp = () => {
        setScrollY(prev => Math.max(0, prev - 100));
    };

    const scrollDown = () => {
        setScrollY(prev => prev + 100);
    };

    const resetScroll = () => {
        setScrollY(0);
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    const togglePause = () => {
        setIsPaused(prev => !prev);
    };

    const handleStartCountdown = () => {
        // Reset scroll to top before starting
        setScrollY(0);
        scrollViewRef.current?.scrollTo({ y: 0, animated: false });
        setIsPaused(false);

        setCountdown(3);
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev === 1) {
                    clearInterval(interval);
                    handleStartRecording();
                    return null;
                }
                return (prev ?? 0) - 1;
            });
        }, 1000);
    };

    const handleStartRecording = async () => {
        if (!cameraRef.current) return;

        setIsRecording(true);
        setIsScrolling(true);
        setIsPaused(false);

        try {
            const video = await cameraRef.current.recordAsync();
            if (video?.uri) {
                router.push({
                    pathname: '/review',
                    params: { videoUri: video.uri }
                });
            }
        } catch (error) {
            console.error('Recording error:', error);
        }

        setIsRecording(false);
        setIsScrolling(false);
    };

    const handleStopRecording = async () => {
        if (!cameraRef.current) return;
        cameraRef.current.stopRecording();
        setIsScrolling(false);
        setIsRecording(false);
    };

    // Permission check
    if (!cameraPermission?.granted || !micPermission?.granted) {
        return (
            <View style={styles.permissionContainer}>
                <FontAwesome name="camera" size={64} color="#6366f1" />
                <Text style={styles.permissionTitle}>Camera & Microphone Access Required</Text>
                <Text style={styles.permissionText}>
                    TelePrompt AI needs camera and microphone access to record your videos.
                </Text>
                <TouchableOpacity
                    onPress={async () => {
                        await requestCameraPermission();
                        await requestMicPermission();
                    }}
                    style={styles.permissionButton}
                >
                    <Text style={styles.permissionButtonText}>Grant Permissions</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
                    <Text style={styles.backLinkText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Camera */}
            <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing="front"
                mode="video"
            />

            {/* Teleprompter Overlay */}
            <View style={styles.overlay}>
                <ScrollView
                    ref={scrollViewRef}
                    style={styles.scriptScroll}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={false}
                >
                    <View style={{ height: 60 }} />
                    <Text style={styles.scriptText}>{script}</Text>
                    <View style={{ height: SCREEN_HEIGHT }} />
                </ScrollView>
            </View>

            {/* Countdown Overlay */}
            {countdown !== null && (
                <View style={styles.countdownOverlay}>
                    <Text style={styles.countdownText}>{countdown}</Text>
                </View>
            )}

            {/* Top Controls */}
            <View style={styles.topControls}>
                <TouchableOpacity onPress={() => router.back()} style={styles.topButton}>
                    <FontAwesome name="arrow-left" size={20} color="white" />
                </TouchableOpacity>

                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>
                        {isRecording ? (isPaused ? '⏸️ PAUSED' : '🔴 REC') : 'Ready'}
                    </Text>
                </View>
            </View>

            {/* Scroll Controls (Right Side) */}
            <View style={styles.scrollControls}>
                <TouchableOpacity onPress={scrollUp} style={styles.scrollButton}>
                    <FontAwesome name="chevron-up" size={20} color="white" />
                </TouchableOpacity>

                <TouchableOpacity onPress={resetScroll} style={styles.scrollButton}>
                    <FontAwesome name="refresh" size={18} color="white" />
                </TouchableOpacity>

                <TouchableOpacity onPress={scrollDown} style={styles.scrollButton}>
                    <FontAwesome name="chevron-down" size={20} color="white" />
                </TouchableOpacity>
            </View>

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
                {/* Speed Slider */}
                <View style={styles.sliderContainer}>
                    <Text style={styles.sliderLabel}>Speed: {Math.round(speed)}</Text>
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={10}
                        maximumValue={150}
                        value={speed}
                        onSlidingComplete={handleSpeedChange}
                        onValueChange={setSpeed}
                        minimumTrackTintColor="#6366f1"
                        maximumTrackTintColor="#6b7280"
                        thumbTintColor="#6366f1"
                    />
                </View>

                {/* Record Controls */}
                <View style={styles.recordControls}>
                    {isRecording ? (
                        <View style={styles.recordingButtons}>
                            {/* Pause Button */}
                            <TouchableOpacity onPress={togglePause} style={styles.pauseButton}>
                                <FontAwesome
                                    name={isPaused ? "play" : "pause"}
                                    size={24}
                                    color="white"
                                />
                            </TouchableOpacity>

                            {/* Stop Button */}
                            <TouchableOpacity onPress={handleStopRecording} style={styles.stopButton}>
                                <View style={styles.stopIcon} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={handleStartCountdown} style={styles.recordButton}>
                            <View style={styles.recordIcon} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    permissionContainer: {
        flex: 1,
        backgroundColor: '#0f0f1a',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    permissionTitle: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 24,
        textAlign: 'center',
    },
    permissionText: {
        color: '#9ca3af',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    permissionButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 12,
    },
    permissionButtonText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    backLink: {
        marginTop: 16,
    },
    backLinkText: {
        color: '#6366f1',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    scriptScroll: {
        flex: 1,
        paddingHorizontal: 24,
    },
    scriptText: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '500',
        lineHeight: 42,
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 4,
    },
    countdownOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.7)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    countdownText: {
        color: '#ffffff',
        fontSize: 120,
        fontWeight: 'bold',
    },
    topControls: {
        position: 'absolute',
        top: 48,
        left: 16,
        right: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    topButton: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 12,
        borderRadius: 24,
    },
    statusBadge: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
    },
    statusText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    scrollControls: {
        position: 'absolute',
        right: 16,
        top: '35%',
        gap: 12,
    },
    scrollButton: {
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 14,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bottomControls: {
        position: 'absolute',
        bottom: 32,
        left: 16,
        right: 16,
    },
    sliderContainer: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sliderLabel: {
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 8,
    },
    recordControls: {
        alignItems: 'center',
    },
    recordingButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24,
    },
    pauseButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#f59e0b',
        alignItems: 'center',
        justifyContent: 'center',
    },
    recordButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#ef4444',
        borderWidth: 4,
        borderColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    recordIcon: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#dc2626',
    },
    stopButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#dc2626',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopIcon: {
        width: 32,
        height: 32,
        backgroundColor: '#ffffff',
        borderRadius: 4,
    },
});
