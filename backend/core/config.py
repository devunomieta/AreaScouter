import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPABASE_URL: str = "mock"
    SUPABASE_KEY: str = "mock"
    
    UPSTASH_REDIS_REST_URL: str = "mock"
    UPSTASH_REDIS_REST_TOKEN: str = "mock"
    
    WHOISXML_API_KEY: str = "mock_whois_key"
    PAGESPEED_API_KEY: str = "mock_pagespeed_key"
    MOZ_ACCESS_ID: str = "mock_moz_id"
    MOZ_SECRET_KEY: str = "mock_moz_secret"
    GMB_API_KEY: str = "mock_gmb_key"
    PAYSTACK_SECRET_KEY: str = "mock_paystack_secret"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
