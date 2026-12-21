from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = "sqlite:///./fnf.db"
    runtime: Literal["inline", "temporal"] = "inline"
    temporal_address: str = "localhost:7233"
    redis_url: str = ""
    secure_cookie: bool = False
    ai_model: str = ""
    ai_url: str = "http://localhost:4000/v1"
    ai_key: SecretStr = SecretStr("")


settings = Settings()
