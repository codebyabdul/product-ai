from typing import Any, Optional
from app.core.config import settings
from app.core.logging import logger


class RedisClientWrapper:
    """Redis client wrapper with in-memory caching fallback."""

    def __init__(self):
        self._client: Optional[Any] = None
        self._memory_cache: dict[str, Any] = {}
        self._is_connected = False
        self._initialize()

    def _initialize(self):
        if not settings.REDIS_URL:
            logger.info("Redis URL is empty. Operating in in-memory cache mode.")
            return

        try:
            import redis
            self._client = redis.Redis.from_url(settings.REDIS_URL, decode_responses=True)
            self._client.ping()
            self._is_connected = True
            logger.info("Connected to Redis server.")
        except Exception as e:
            logger.info(f"Redis unavailable ({e}). Using in-memory cache.")
            self._client = None
            self._is_connected = False

    def get(self, key: str) -> Optional[str]:
        if self._is_connected and self._client:
            try:
                return self._client.get(key)
            except Exception:
                pass
        return self._memory_cache.get(key)

    def set(self, key: str, value: str, ex: Optional[int] = None) -> bool:
        if self._is_connected and self._client:
            try:
                return bool(self._client.set(key, value, ex=ex))
            except Exception:
                pass
        self._memory_cache[key] = value
        return True

    def delete(self, key: str) -> bool:
        if self._is_connected and self._client:
            try:
                return bool(self._client.delete(key))
            except Exception:
                pass
        return bool(self._memory_cache.pop(key, None))


redis_client = RedisClientWrapper()
