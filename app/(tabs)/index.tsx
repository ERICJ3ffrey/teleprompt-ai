import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';

const SAMPLE_SCRIPT = `Welcome to TelePrompt AI!

This is a sample script to test the teleprompter.

You can write or paste your own script here, 
or use AI to generate one.

When you're ready, tap "Start Recording" 
to begin your video.

The script will scroll automatically 
while you read into the camera.

Good luck with your video!`;

export default function ScriptScreen() {
  const router = useRouter();
  const [script, setScript] = useState(SAMPLE_SCRIPT);
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateAI = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setScript(`[AI Generated Script for: "${topic}"]\n\nHey everyone! Today I want to talk about ${topic}.\n\nThis is really exciting because...\n\n[Your content here]\n\nThanks for watching! Don't forget to like and subscribe.`);
      setIsGenerating(false);
    }, 1500);
  };

  const handleStartRecording = () => {
    router.push({
      pathname: '/camera',
      params: { script: encodeURIComponent(script) }
    });
  };

  const wordCount = script.split(/\s+/).filter(Boolean).length;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* AI Generation Section */}
        <View style={styles.aiSection}>
          <Text style={styles.sectionTitle}>🤖 AI Script Writer</Text>
          <View style={styles.aiInputRow}>
            <TextInput
              value={topic}
              onChangeText={setTopic}
              placeholder="Enter topic (e.g., Real Estate Tips)"
              placeholderTextColor="#9ca3af"
              style={styles.topicInput}
            />
            <TouchableOpacity
              onPress={handleGenerateAI}
              disabled={isGenerating}
              style={[styles.aiButton, isGenerating && styles.aiButtonDisabled]}
            >
              <FontAwesome name={isGenerating ? 'spinner' : 'magic'} size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Script Input Area */}
        <View style={styles.scriptSection}>
          <Text style={styles.sectionTitle}>📝 Your Script</Text>
          <TextInput
            value={script}
            onChangeText={setScript}
            multiline
            numberOfLines={12}
            placeholder="Write or paste your script here..."
            placeholderTextColor="#9ca3af"
            textAlignVertical="top"
            style={styles.scriptInput}
          />
        </View>

        {/* Word Count */}
        <Text style={styles.wordCount}>
          {wordCount} words • ~{Math.ceil(wordCount / 150)} min read
        </Text>
      </ScrollView>

      {/* Start Recording Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={handleStartRecording} style={styles.recordButton}>
          <FontAwesome name="video-camera" size={24} color="white" />
          <Text style={styles.recordButtonText}>Start Recording</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  aiSection: {
    marginBottom: 24,
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  aiInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topicInput: {
    flex: 1,
    backgroundColor: '#16213e',
    color: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 16,
  },
  aiButton: {
    backgroundColor: '#6366f1',
    padding: 14,
    borderRadius: 12,
  },
  aiButtonDisabled: {
    backgroundColor: '#4b5563',
  },
  scriptSection: {
    marginBottom: 16,
  },
  scriptInput: {
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    minHeight: 300,
    fontSize: 16,
    lineHeight: 24,
  },
  wordCount: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  buttonContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  recordButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  recordButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
