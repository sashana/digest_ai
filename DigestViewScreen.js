import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking, // For actual deep-linking to YouTube
} from 'react-native';

/**
 * @typedef {object} Digest
 * @property {string} video_id - The unique YouTube video ID.
 * @property {string} title - The title of the video.
 * @property {string} overall_summary - The concise, abstractive summary.
 * @property {string[]} key_insights - A list of 3-5 high-level takeaways.
 * @property {string[]} timestamped_highlights - A list of example highlights.
 * @property {boolean} is_read - Whether the user has viewed this digest. (Not used directly in this view, but part of the object)
 */

/**
 * Simulates opening a YouTube link at a specific timestamp.
 * In a real app, this would use Linking.openURL.
 * @param {string} videoId
 * @param {string} timestamp - Format like "HH:MM:SS"
 */
const openYouTubeLink = (videoId, timestamp) => {
  const [hours, minutes, seconds] = timestamp.split(':').map(Number);
  const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;
  const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}&t=${totalSeconds}s`;

  console.log(`Simulating opening YouTube link: ${youtubeUrl}`);
  // In a real application, you would use:
  // Linking.openURL(youtubeUrl).catch(err => console.error("Couldn't load page", err));
};

/**
 * A functional component to display a single Digest object in detail.
 * @param {{ digest: Digest }} props
 */
const DigestViewScreen = ({ digest }) => {
  if (!digest) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>No digest data provided.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.title}>{digest.title}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overall Summary</Text>
          <Text style={styles.overallSummary}>{digest.overall_summary}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Insights</Text>
          {digest.key_insights.map((insight, index) => (
            <View key={index} style={styles.bulletItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.bulletText}>{insight}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Timestamped Highlights</Text>
          {digest.timestamped_highlights.map((highlight, index) => {
            // Extract timestamp for deep-linking
            const match = highlight.match(/^\[(\d{2}):(\d{2}):(\d{2})\]\s*-\s*(.*)/);
            let displayHighlight = highlight;
            let timestampForLink = null;
            if (match) {
              const [, hh, mm, ss, text] = match;
              timestampForLink = `${hh}:${mm}:${ss}`;
              displayHighlight = text.trim(); // Only display the text part
            }

            return (
              <TouchableOpacity
                key={index}
                style={styles.highlightItem}
                onPress={() => {
                  if (timestampForLink) {
                    openYouTubeLink(digest.video_id, timestampForLink);
                  } else {
                    console.warn("Timestamp not found in highlight:", highlight);
                  }
                }}>
                <Text style={styles.highlightTimestamp}>
                  {timestampForLink ? `[${timestampForLink}]` : ''}
                </Text>
                <Text style={styles.highlightText}>{displayHighlight}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9', // Light background for reading
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollViewContent: {
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 20,
    lineHeight: 32,
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  overallSummary: {
    fontSize: 16,
    color: '#4a4a4a',
    lineHeight: 24,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#007bff', // Accent color for bullets
    marginRight: 8,
    lineHeight: 24,
  },
  bulletText: {
    flex: 1,
    fontSize: 16,
    color: '#4a4a4a',
    lineHeight: 24,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: '#f0f8ff', // Light blue background for pressable items
    borderRadius: 6,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007bff', // Accent color for highlights
  },
  highlightTimestamp: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007bff',
    marginRight: 8,
  },
  highlightText: {
    flex: 1,
    fontSize: 15,
    color: '#333333',
    lineHeight: 22,
  },
});

export default DigestViewScreen;
