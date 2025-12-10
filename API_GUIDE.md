# Digest AI - Mobile Front-End API Guide

This guide defines the technical contract for the core Digest Feed API, which provides a personalized feed of video digests to the mobile client.

---

## Core Endpoint: Get Digest Feed

### `GET /digest/feed/{user_id}`

Fetches a list of video digests for a specific user.

### Authentication

The mobile client **must** include the user's session token in the `Authorization` header for every request.

- **Header:** `Authorization`
- **Value:** `Bearer <USER_SESSION_TOKEN>`

---

### Response Payload Structure

The API will return a JSON object containing a single key, `feed`, which holds a list of `Digest` objects.

Each `Digest` object in the list will have the following structure:

```json
{
  "video_id": "string",
  "title": "string",
  "published_date": "string (ISO 8601 format)",
  "overall_summary": "string",
  "key_insights": [
    "string",
    "string",
    "string"
  ],
  "timestamped_highlights": [
    "string (formatted with a timestamp)",
    "string (formatted with a timestamp)"
  ],
  "read_status": "boolean"
}
```

#### Field Definitions:
- `video_id` (string): The unique YouTube video ID.
- `title` (string): The title of the video.
- `published_date` (string): The date the video was published, in ISO 8601 format (e.g., `"2024-12-25T14:30:00Z"`).
- `overall_summary` (string): The concise, abstractive summary of the video content.
- `key_insights` (list[string]): A list of 3-5 high-level, bullet-point style takeaways from the video.
- `timestamped_highlights` (list[string]): A list of 3-5 specific, impactful moments from the video, prefixed with a timestamp (e.g., `"[01:45] - AI's impact on this sector is discussed here."`).
- `read_status` (boolean): `true` if the user has previously viewed this digest, `false` otherwise.

---

### UI Implementation Requirements

The front-end should adhere to the following rules when rendering the feed:

1.  **Sorting:** The `feed` list should be displayed sorted by `published_date` in **descending order** (newest digests first).

2.  **Highlighting Unread Items:** Any digest item where `read_status` is `false` must be visually highlighted to distinguish it from previously read items. This could be a colored border, a background color change, or a prominent "New" badge.

---

### Example JSON Response

```json
{
  "feed": [
    {
      "video_id": "dQw4w9WgXcQ",
      "title": "The Future of AI in 2025",
      "published_date": "2024-12-24T18:00:00Z",
      "overall_summary": "This video provides a deep dive into the advancements in artificial intelligence over the last year and projects future trends.",
      "key_insights": [
        "AI model efficiency has increased by 50%.",
        "New regulations are expected in the next quarter.",
        "The impact on creative industries is the primary focus."
      ],
      "timestamped_highlights": [
        "[02:15] - A key breakthrough in processing speed is demonstrated.",
        "[05:40] - The panel discusses the ethical implications of recent AI developments.",
        "[08:05] - A new framework for AI safety is proposed."
      ],
      "read_status": false
    },
    {
      "video_id": "abcdef12345",
      "title": "A Guide to Python Best Practices",
      "published_date": "2024-12-23T12:00:00Z",
      "overall_summary": "An experienced developer shares key advice for writing clean, efficient, and maintainable Python code.",
      "key_insights": [
        "Use list comprehensions for concise and readable code.",
        "Properly manage dependencies with virtual environments.",
        "Write meaningful comments and docstrings."
      ],
      "timestamped_highlights": [
        "[01:20] - The importance of the 'Zen of Python' is explained.",
        "[04:55] - A demonstration of context managers for resource handling."
      ],
      "read_status": true
    }
  ]
}
```
