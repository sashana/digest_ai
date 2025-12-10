import React, { useState, useEffect } from 'react';

// --- Mock DigestOutput Structure (for reference) ---
// const DigestOutput = {
//   video_id: "string",
//   title: "string",
//   overall_summary: "string",
//   key_insights: ["string"],
//   timestamped_highlights: ["string"],
// };

// --- Mock Data for Digests ---
const mockDigests = [
  {
    video_id: 'vid1',
    title: 'AI in Healthcare: A Revolution',
    overall_summary: 'This digest explores how artificial intelligence is transforming diagnostics, drug discovery, and personalized medicine.',
    key_insights: ['AI for early disease detection', 'Accelerated drug development', 'Ethical considerations in AI healthcare'],
    timestamped_highlights: ['[00:10] - Introduction to AI in healthcare', '[05:30] - Deep learning in diagnostics'],
  },
  {
    video_id: 'vid2',
    title: 'Mobile App Development Trends 2024',
    overall_summary: 'A look into the latest trends shaping mobile application development, focusing on cross-platform frameworks and user experience.',
    key_insights: ['Rise of Flutter and React Native', 'Focus on privacy and security', 'Integration of AI/ML in apps'],
    timestamped_highlights: ['[01:00] - Overview of cross-platform tools', '[07:00] - Importance of UX/UI in mobile apps'],
  },
  {
    video_id: 'vid3',
    title: 'Investing in the Green Energy Sector',
    overall_summary: 'An expert analysis of investment opportunities and risks within the rapidly growing renewable energy market.',
    key_insights: ['Solar and wind energy growth', 'Government policies and subsidies', 'Long-term investment strategies'],
    timestamped_highlights: ['[00:45] - Introduction to green energy investing', '[10:15] - Case study: successful solar farm investment'],
  },
];

// --- DigestWebPOC Component ---
const DigestWebPOC = () => {
  const [digests, setDigests] = useState([]);
  const [lastTriggeredVideoId, setLastTriggeredVideoId] = useState(null);

  useEffect(() => {
    // Simulate fetching digests on component mount
    setDigests(mockDigests);
  }, []);

  const handleTriggerDigestCycle = async () => {
    console.log('Attempting to trigger new digest cycle...');
    try {
      // Simulate POST request
      const response = await fetch('/api/trigger-poll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // body: JSON.stringify({ /* potentially send some data */ }),
      });

      if (response.ok) {
        const result = await response.json(); // Assuming API returns some data
        console.log('Digest cycle triggered:', result);
        // For POC, we'll just show a dummy video ID from the mock data
        setLastTriggeredVideoId(mockDigests[0].video_id); 
        alert(`Digest cycle triggered! Last digest processed: ${mockDigests[0].video_id}`);
      } else {
        console.error('Failed to trigger digest cycle:', response.statusText);
        alert('Failed to trigger digest cycle. Check console for details.');
      }
    } catch (error) {
      console.error('Error triggering digest cycle:', error);
      alert('Error triggering digest cycle. Check console for details.');
    }
  };

  const handleViewFullSummary = (keyInsights) => {
    alert('Key Insights:\n' + keyInsights.map(item => `• ${item}`).join('\n'));
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Digest AI Web POC</h1>

      <button
        onClick={handleTriggerDigestCycle}
        style={styles.triggerButton}
      >
        Trigger New Digest Cycle
      </button>
      {lastTriggeredVideoId && (
        <p style={styles.lastTriggeredText}>
          Last triggered digest cycle (mock): {lastTriggeredVideoId}
        </p>
      )}

      <h2 style={styles.listHeader}>Daily Digests</h2>
      <div style={styles.digestList}>
        {digests.map((digest) => (
          <div key={digest.video_id} style={styles.digestCard}>
            <h3 style={styles.cardTitle}>{digest.title}</h3>
            <p style={styles.cardSummary}>{digest.overall_summary}</p>
            <button
              onClick={() => handleViewFullSummary(digest.key_insights)}
              style={styles.viewSummaryButton}
            >
              View Full Summary
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Minimalist Inline Styles ---
const styles = {
  container: {
    fontFamily: 'Arial, sans-serif',
    maxWidth: '800px',
    margin: '20px auto',
    padding: '20px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    backgroundColor: '#fff',
  },
  header: {
    fontSize: '2em',
    color: '#333',
    textAlign: 'center',
    marginBottom: '25px',
  },
  triggerButton: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '10px 15px',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1em',
    marginBottom: '15px',
    width: '100%',
  },
  triggerButton:hover: {
    backgroundColor: '#0056b3',
  },
  lastTriggeredText: {
    fontSize: '0.9em',
    color: '#555',
    textAlign: 'center',
    marginBottom: '25px',
  },
  listHeader: {
    fontSize: '1.5em',
    color: '#333',
    marginBottom: '15px',
    borderBottom: '1px solid #eee',
    paddingBottom: '10px',
  },
  digestList: {
    display: 'grid',
    gap: '20px',
  },
  digestCard: {
    border: '1px solid #eee',
    borderRadius: '8px',
    padding: '15px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    backgroundColor: '#f9f9f9',
  },
  cardTitle: {
    fontSize: '1.2em',
    color: '#333',
    marginBottom: '8px',
  },
  cardSummary: {
    fontSize: '0.95em',
    color: '#666',
    marginBottom: '12px',
    lineHeight: '1.4',
  },
  viewSummaryButton: {
    backgroundColor: '#28a745',
    color: 'white',
    padding: '8px 12px',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '0.9em',
  },
  viewSummaryButton:hover: {
    backgroundColor: '#218838',
  },
};

export default DigestWebPOC;
