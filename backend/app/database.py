from supabase import create_client, Client
from app.config import settings

supabase: Client = create_client(
    settings.supabase_url,
    settings.supabase_service_role_key
)


async def init_db():
    """Initialize database connection"""
    try:
        # Test connection
        response = supabase.table("users").select("id").limit(1).execute()
        print("Database connection successful")
    except Exception as e:
        print(f"Database connection failed: {e}")
        raise e
