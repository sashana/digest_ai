from fastapi import FastAPI, HTTPException
from youtube_transcript_api import YouTubeTranscriptApi, NoTranscriptFound, TranscriptsDisabled, VideoUnavailable
from typing import List, Dict, Optional
from pydantic import BaseModel
from transformers import BartTokenizer, BartForConditionalGeneration
import re

app = FastAPI()

# --- ML Model Loading ---

ml_models = {}

@app.on_event("startup")
def load_model():
    """Load the summarization model and tokenizer on application startup."""
    model_name = "facebook/bart-large-cnn"
    print(f"Loading summarization model: {model_name}...")
    ml_models["tokenizer"] = BartTokenizer.from_pretrained(model_name)
    ml_models["model"] = BartForConditionalGeneration.from_pretrained(model_name)
    print("Summarization model loaded successfully.")

# --- Pydantic Models ---

class SummarizationRequest(BaseModel):
    transcript_text: str
    max_length: Optional[int] = 150
    min_length: Optional[int] = 50

class SummarizationResponse(BaseModel):
    summary: str

class DigestRequest(BaseModel):
    video_id: str
    title: str
    raw_summary: str
    transcript_text: str

class DigestOutput(BaseModel):
    """
    Strictly enforces the JSON structure for a structured digest.
    """
    video_id: str
    title: str
    overall_summary: str
    key_insights: List[str]
    timestamped_highlights: List[str]

# --- Functions ---

async def generate_abstractive_summary(transcript_text: str, max_length: int, min_length: int) -> str:
    """Generates an abstractive summary for a given text using a pre-trained BART model."""
    if "model" not in ml_models or "tokenizer" not in ml_models:
        raise HTTPException(status_code=503, detail="Summarization model is not loaded.")
        
    tokenizer = ml_models["tokenizer"]
    model = ml_models["model"]
    
    inputs = tokenizer([transcript_text], max_length=1024, return_tensors='pt', truncation=True)
    summary_ids = model.generate(inputs['input_ids'], num_beams=4, max_length=max_length, min_length=min_length, early_stopping=True)
    summary = tokenizer.decode(summary_ids[0], skip_special_tokens=True)
    return summary

def generate_structured_digest(video_id: str, title: str, raw_summary: str, transcript_text: str) -> DigestOutput:
    """
    Structures a raw summary and transcript into a digestible format.
    """
    # 1. Simulate 'key_insights' by taking the first 3 sentences of the summary
    sentences = re.split(r'(?<=[.!?]) +', raw_summary)
    key_insights = sentences[:3]
    
    # 2. Simulate 'timestamped_highlights'
    highlights = []
    keywords = ['video', 'AI']
    for i, keyword in enumerate(keywords):
        if len(highlights) < 3:
            # Find all occurrences of the keyword
            for match in re.finditer(keyword, transcript_text, re.IGNORECASE):
                # Get a snippet around the keyword
                start = max(0, match.start() - 30)
                end = min(len(transcript_text), match.end() + 30)
                snippet = transcript_text[start:end]
                # Add a dummy timestamp
                dummy_timestamp = f"[00:{i+1:02}:{match.start() % 60:02}]"
                highlights.append(f"{dummy_timestamp} - ...{snippet.strip()}...")
                if len(highlights) >= 3:
                    break
    
    # Fallback if no keywords found
    if not highlights:
        highlights = ["No specific highlights found for keywords."]

    # 3. Create the structured output
    return DigestOutput(
        video_id=video_id,
        title=title,
        overall_summary=raw_summary,
        key_insights=key_insights,
        timestamped_highlights=highlights,
    )

# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Summarization Service"}

@app.get("/transcript/{video_id}")
async def get_video_transcript(video_id: str):
    """
    Fetches the transcript for a given YouTube video ID using a robust method.
    Handles specific exceptions from the youtube-transcript-api.
    """
    # Mock transcript for testing summarization and digest generation.
    # No external API calls are made in this version.
    mock_transcript = """
This is a detailed discussion about the future of technology and its impact on daily life.
We delve into the advancements in **AI**, particularly how machine learning is revolutionizing various industries.
One significant area of focus is the development of intelligent **mobile app** experiences, making our smartphones even smarter and more integrated into our routines.

The conversation also touched upon the economic implications, especially for personal **investing**.
Understanding these technological shifts is crucial for making informed decisions in today's volatile markets.
Future developments in AI will certainly shape how we interact with technology and manage our finances.
It's an exciting time to be involved in both software development and intelligent system design.
"""
    return {"video_id": video_id, "transcript": mock_transcript}

@app.post("/summarize/", response_model=SummarizationResponse)
async def summarize_transcript(request: SummarizationRequest):
    """Accepts a transcript string and returns an abstractive summary."""
    summary_text = await generate_abstractive_summary(
        transcript_text=request.transcript_text,
        max_length=request.max_length,
        min_length=request.min_length
    )
    return {"summary": summary_text}

@app.post("/generate-digest/", response_model=DigestOutput)
async def create_digest(request: DigestRequest):
    """
    Accepts video metadata, a raw summary, and a transcript, and returns a structured digest.
    """
    return generate_structured_digest(
        video_id=request.video_id,
        title=request.title,
        raw_summary=request.raw_summary,
        transcript_text=request.transcript_text,
    )
