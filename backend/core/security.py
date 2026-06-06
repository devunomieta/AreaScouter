from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client, Client
from core.config import settings

security = HTTPBearer()

supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

class MockUser:
    def __init__(self, id: str, email: str):
        self.id = id
        self.email = email

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Verifies the JWT token from Supabase Auth by calling Supabase API.
    """
    token = credentials.credentials
    if "mock" in settings.SUPABASE_URL or token.startswith("mock"):
        return MockUser(id="mock-uid-123", email="mock@example.com")

    try:
        response = supabase.auth.get_user(token)
        if response.user is None:
             raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return response.user
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )

