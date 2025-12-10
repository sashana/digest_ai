from fastapi import FastAPI
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

class User(BaseModel):
    """
    Represents a user in the system, primarily identified by their Google ID.
    """
    google_id: str
    refresh_token: str # Encrypted
    access_token: Optional[str] = None
    is_active_follower: bool = True

@app.get("/")
def read_root():
    return {"message": "User Management Service"}

@app.get("/user/{google_id}", response_model=User)
def get_user(google_id: str):
    """
    Returns a dummy User object for the given google_id.
    This is a placeholder for actual user retrieval logic.
    """
    # In a real application, you would fetch the user from a database
    # For now, we return a dummy user.
    return User(
        google_id=google_id,
        refresh_token="encrypted_refresh_token_for_" + google_id,
        access_token="dummy_access_token_for_" + google_id,
        is_active_follower=True
    )
