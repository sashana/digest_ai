import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';

/**
 * @typedef {object} Digest
 * @property {string} video_id - The unique YouTube video ID.
 * @property {string} title - The title of the video.
 * @property {string} overall_summary - The concise, abstractive summary.
 * @property {string[]} key_insights - A list of 3-5 high-level takeaways.
 * @property {string[]} timestamped_highlights - A list of example highlights.
 * @property {boolean} is_read - Whether the user has viewed this digest.
 */

// --- Mock Data ---
const MOCK_DIGEST_DATA = [
  {
    video_id: 'abc1',
    title: 'The Future of AI in 2025',
    overall_summary: 'This video provides a deep dive into the advancements in artificial intelligence over the last year and projects future trends.',
    key_insights: [
      'AI model efficiency has increased by 50%.',
      'New regulations are expected in the next quarter.',
      'The impact on creative industries is the primary focus.',
    ],
    timestamped_highlights: ['[02:15] - Key breakthrough in processing speed.'],
    is_read: false,
  },
  {
    video_id: 'def2',
    title: 'A Guide to Python Best Practices',
    overall_summary: 'An experienced developer shares key advice for writing clean, efficient, and maintainable Python code.',
    key_insights: [
      'Use list comprehensions for concise and readable code.',
      'Properly manage dependencies with virtual environments.',
      'Write meaningful comments and docstrings.',
    ],
    timestamped_highlights: ['[01:20] - The importance of the "Zen of Python".'],
    is_read: true,
  },
  {
    video_id: 'ghi3',
    title: 'Advanced React Native Patterns',
    overall_summary: 'Exploring advanced state management and performance optimization patterns in React Native applications.',
    key_insights: [
      'Memoization and useCallback are crucial for performance.',
      'Consider Zustand or Jotai for lightweight state management.',
    ],
    timestamped_highlights: ['[07:30] - Live coding a custom hook.'],
    is_read: true,
  },
];

// --- Sub-components ---

/**
 * A card component to display a single digest item.
 * @param {{ item: Digest }} props
 */
const DigestCard = ({ item }) => (
  <View style={styles.card}>
    <Text style={[styles.title, !item.is_read && styles.unreadTitle]}>
      {item.title}
    </Text>
    <Text style={styles.insight}>
      {item.key_insights.length > 0 ? `• ${item.key_insights[0]}` : 'No insights available.'}
    </Text>
  </View>
);

// --- Main Component ---

const DigestFeedScreen = () => {
  const [digests, setDigests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Simulate fetching data from the API
  useEffect(() => {
    const fetchDigests = () => {
      setTimeout(() => {
        setDigests(MOCK_DIGEST_DATA);
        setLoading(false);
      }, 1500); // Simulate network delay
    };

    fetchDigests();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={digests}
        renderItem={({ item }) => <DigestCard item={item} />}
        keyExtractor={(item) => item.video_id}
        contentContainerStyle={styles.listContainer}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
};

// --- Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f7', // A very light gray background
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: '#4a4a4a', // A softer black for read items
    marginBottom: 8,
  },
  unreadTitle: {
    fontWeight: '700', // Bolder for unread items
    color: '#1a1a1a', // Pure black for emphasis
  },
  insight: {
    fontSize: 15,
    color: '#6e6e6e',
    lineHeight: 22,
  },
  separator: {
    height: 12,
  },
});

export default DigestFeedScreen;
