from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str
    secret_key: str
    groq_api_key: str = ""
    moderation_model: str = "openai/gpt-oss-20b"
    moderation_fail_open: bool = False
    cookie_secure: bool = False  # set COOKIE_SECURE=true once served over HTTPS


settings = Settings()
