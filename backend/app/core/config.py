from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: str
    secret_key: str
    groq_api_key: str = ""
    moderation_model: str = "llama-3.3-70b-versatile"
    moderation_fail_open: bool = False


settings = Settings()
