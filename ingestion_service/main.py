from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from typing import List, Set
import google.oauth2.credentials
import googleapiclient.discovery
import googleapiclient.errors
from datetime import datetime, timedelta, timezone
import requests
from apscheduler.schedulers.background import BackgroundScheduler

app = FastAPI()

# --- Globals & Simulated Data ---

# In a real app, this would be stored persistently (e.g., in a database or Redis)
LAST_POLL_TIME = datetime.now(timezone.utc) - timedelta(hours=1)

# OAuth2 scheme to extract the bearer token
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# --- Simulated Helper Functions ---

def get_active_creator_ids() -> List[str]:
    """
    Simulates fetching a list of unique creator IDs from the User Management Service.
    In a real application, this would be an HTTP request to that service.
    """
    print("Fetching active creator IDs from User Management Service...")
    # try:
    #     response = requests.get("http://user-management-service/active-creators")
    #     response.raise_for_status()
    #     return response.json()["creator_ids"]
    # except requests.RequestException as e:
    #     print(f"Could not fetch creator IDs: {e}")
    #     return []
    
    # Returning a dummy list for simulation purposes
    return [f"creator_id_{i}" for i in range(120)]

def publish_to_queue(video_id: str, creator_id: str):
    """
    Simulates publishing a new video to a message queue (e.g., RabbitMQ, Kafka).
    """
    print(f"PUBLISHING TO QUEUE: New video '{video_id}' from creator '{creator_id}'")

# --- YouTube API Polling Logic ---

def batch_poll_new_videos():
    """
    Scheduled function to poll for new videos from active creators in batches.
    """
    global LAST_POLL_TIME
    print(f"Starting new video poll for uploads since: {LAST_POLL_TIME.isoformat()}")
    
    creator_ids: List[str] = get_active_creator_ids()
    if not creator_ids:
        print("No active creators to poll.")
        return

    # Group creator IDs into batches of 50 (YouTube API limit for some calls)
    batch_size = 50
    id_batches = [creator_ids[i:i + batch_size] for i in range(0, len(creator_ids), batch_size)]
    
    current_run_time = datetime.now(timezone.utc)

    for batch in id_batches:
        print(f"Processing batch of {len(batch)} creators...")
        # In a real implementation, you would use the YouTube Data API here.
        # This simulates calling the 'activities:list' endpoint for each creator.
        for creator_id in batch:
            print(f"  - Checking for new uploads from {creator_id} since {LAST_POLL_TIME.isoformat()}")
            # --- Simulated YouTube API Call ---
            # try:
            #     youtube = googleapiclient.discovery.build(...)
            #     request = youtube.activities().list(
            #         part="snippet,contentDetails",
            #         channelId=creator_id,
            #         publishedAfter=LAST_POLL_TIME.isoformat()
            #     )
            #     response = request.execute()
            #     for item in response.get("items", []):
            #         if item['snippet']['type'] == 'upload':
            #             video_id = item['contentDetails']['upload']['videoId']
            #             publish_to_queue(video_id, creator_id)
            # except Exception as e:
            #     print(f"    - Error polling for {creator_id}: {e}")
            # ------------------------------------
            
            # For this simulation, we'll just create a dummy new video
            dummy_video_id = f"video_{creator_id}_{current_run_time.timestamp()}"
            publish_to_queue(dummy_video_id, creator_id)

    # Update LAST_POLL_TIME after a successful run
    LAST_POLL_TIME = current_run_time
    print(f"Polling finished. Next poll will be for uploads after: {LAST_POLL_TIME.isoformat()}")


# --- Scheduler Setup ---

scheduler = BackgroundScheduler()
# Schedule the job to run every 15 minutes
scheduler.add_job(batch_poll_new_videos, 'interval', minutes=15)
scheduler.start()

@app.on_event("shutdown")
def shutdown_event():
    scheduler.shutdown()
    
# --- Existing Endpoints ---

async def get_subscribed_channel_ids(token: str) -> List[str]:
    """
    Fetches all YouTube channel IDs the user is subscribed to.
    """
    try:
        credentials = google.oauth2.credentials.Credentials(token)
        youtube = googleapiclient.discovery.build("youtube", "v3", credentials=credentials)
        
        channel_ids: Set[str] = set()
        next_page_token = None
        
        while True:
            request = youtube.subscriptions().list(part="snippet", mine=True, maxResults=50, pageToken=next_page_token)
            response = request.execute()
            
            for item in response.get("items", []):
                channel_id = item.get("snippet", {}).get("resourceId", {}).get("channelId")
                if channel_id:
                    channel_ids.add(channel_id)
            
            next_page_token = response.get("nextPageToken")
            if not next_page_token:
                break
                
    except google.auth.exceptions.RefreshError as e:
        raise HTTPException(status_code=401, detail=f"Invalid or expired credentials: {e}")
    except googleapiclient.errors.HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=f"YouTube API error: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {e}")

    return list(channel_ids)

@app.get("/")
def read_root():
    return {"message": "Ingestion Service"}

@app.post("/subscriptions/", response_model=List[str])
async def get_subscriptions(token: str = Depends(oauth2_scheme)):
    """
    Endpoint to trigger the fetching of YouTube subscriptions.
    """
    return await get_subscribed_channel_ids(token)

@app.post("/trigger-poll/", status_code=202)
def trigger_poll():
    """Manually trigger the video polling job."""
    scheduler.add_job(batch_poll_new_videos, 'date')
    return {"message": "Polling job triggered."}
