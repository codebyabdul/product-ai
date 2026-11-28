from typing import Any, Optional
from app.core.config import settings
from app.core.logging import logger


class SupabaseClientWrapper:
    """Supabase client wrapper with graceful fallback when unconfigured."""

    def __init__(self):
        self._client: Optional[Any] = None
        self._is_connected = False
        self._initialize()

    def _initialize(self):
        if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
            logger.info("Supabase is not configured. Falling back to in-memory store.")
            return

        try:
            from supabase import Client, create_client
            self._client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
            self._is_connected = True
            logger.info("Connected to Supabase successfully.")
        except Exception as e:
            logger.warning(f"Failed to initialize Supabase client: {e}. Using in-memory fallback.")
            self._client = None
            self._is_connected = False

    @property
    def is_connected(self) -> bool:
        return self._is_connected

    @property
    def client(self) -> Optional[Any]:
        return self._client


supabase_client = SupabaseClientWrapper()
