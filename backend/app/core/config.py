from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str
    groq_api_key: str = ""
    moderation_model: str = "openai/gpt-oss-20b"
    moderation_fail_open: bool = False

    # Image moderation via Groq Vision (free tier: qwen/qwen3.8-27b)
    # Modes: "auto" (screen if key set; reject unsafe; on API error hold for admin review),
    #        "strict" (fail closed on API error too), "off" (admin review only).
    image_moderation_model: str = "qwen/qwen3.8-27b"
    image_moderation_mode: str = "auto"

    # Optional soft-launch member cap (0 = unlimited).
    signup_limit: int = 0

    clerk_issuer: str = ""  # your Clerk Frontend API URL
    clerk_secret_key: str = ""
    clerk_webhook_secret: str = ""
    # Comma separated list of the addresses the website is opened from.
    allowed_origins: str = "http://localhost:5173,http://localhost:8000"
    production: bool = False
    csp_allow_unsafe_inline: bool = False

    r2_account_id: str = ""
    r2_endpoint_url: str = ""
    r2_region: str = "auto"
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket: str = ""
    r2_public_url: str = ""

    @field_validator("database_url")
    @classmethod
    def use_psycopg(cls, v: str) -> str:
        for prefix in ("postgresql://", "postgres://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix) :]
        return v

    @property
    def origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.allowed_origins.split(",") if o]


settings = Settings()
