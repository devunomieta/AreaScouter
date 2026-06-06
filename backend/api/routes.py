from fastapi import APIRouter, Depends, Query, HTTPException, status
from typing import List, Optional
from pydantic import BaseModel
from core.security import get_current_user, supabase
from services.osm_service import OSMService
from services.enrichment_service import EnrichmentService
from upstash_redis import Redis
from core.config import settings
import json

router = APIRouter(prefix="/api/v1")
osm_service = OSMService()
enrichment_service = EnrichmentService()

redis_client = None
if settings.UPSTASH_REDIS_REST_URL != "mock" and settings.UPSTASH_REDIS_REST_TOKEN != "mock":
    try:
        redis_client = Redis(url=settings.UPSTASH_REDIS_REST_URL, token=settings.UPSTASH_REDIS_REST_TOKEN)
    except Exception:
        pass

# Pydantic Schemas
class LeadCreate(BaseModel):
    name: str
    type: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    website: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[dict] = None
    status: Optional[str] = "new"

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    website: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[dict] = None
    status: Optional[str] = None

@router.get("/scan")
def scan_area(
    location: str = Query(..., description="City or address to scan"),
    radius: int = Query(5000, description="Radius in meters"),
):
    cache_key = f"scan:{location.lower().strip()}:{radius}"
    
    if redis_client:
        try:
            cached_data = redis_client.get(cache_key)
            if cached_data:
                if isinstance(cached_data, str):
                    return json.loads(cached_data)
                return cached_data
        except Exception:
            pass
            
    try:
        lat, lon = osm_service.geocode(location)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    try:
         businesses = osm_service.scan_area(lat, lon, radius)
    except Exception as e:
         raise HTTPException(status_code=500, detail="Failed to fetch business data")
    
    result = {
        "location": location,
        "coordinates": {"lat": lat, "lon": lon},
        "total_results": len(businesses),
        "businesses": businesses
    }
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 86400, json.dumps(result))
        except Exception:
            pass
        
    return result

@router.post("/enrich")
def enrich_business_data(
    business: dict,
):
    enriched = enrichment_service.enrich_business(business)
    return enriched

# Leads CRUD Operations
@router.get("/leads")
def get_leads(current_user = Depends(get_current_user)):
    try:
        response = supabase.table("leads").select("*").eq("user_id", current_user.id).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/leads")
def create_lead(lead: LeadCreate, current_user = Depends(get_current_user)):
    try:
        lead_data = lead.model_dump()
        lead_data["user_id"] = current_user.id
        response = supabase.table("leads").insert(lead_data).execute()
        if not response.data:
            raise HTTPException(status_code=400, detail="Failed to create lead")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/leads/{lead_id}")
def update_lead(lead_id: str, lead: LeadUpdate, current_user = Depends(get_current_user)):
    try:
        # Check if lead exists and belongs to current_user
        existing = supabase.table("leads").select("*").eq("id", lead_id).eq("user_id", current_user.id).execute()
        if not existing.data:
            raise HTTPException(status_code=404, detail="Lead not found")
        
        update_data = {k: v for k, v in lead.model_dump().items() if v is not None}
        response = supabase.table("leads").update(update_data).eq("id", lead_id).eq("user_id", current_user.id).execute()
        return response.data[0]
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/leads/{lead_id}")
def delete_lead(lead_id: str, current_user = Depends(get_current_user)):
    try:
        # Check if lead exists and belongs to current_user
        existing = supabase.table("leads").select("*").eq("id", lead_id).eq("user_id", current_user.id).execute()
        if not existing.data:
            raise HTTPException(status_code=404, detail="Lead not found")
            
        supabase.table("leads").delete().eq("id", lead_id).eq("user_id", current_user.id).execute()
        return {"message": "Lead deleted successfully"}
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))

# Audits Generation and Retrieval
@router.post("/leads/{lead_id}/audit")
def generate_audit(lead_id: str, current_user = Depends(get_current_user)):
    try:
        # Check if lead exists and belongs to current_user
        existing = supabase.table("leads").select("*").eq("id", lead_id).eq("user_id", current_user.id).execute()
        if not existing.data:
            raise HTTPException(status_code=404, detail="Lead not found")
        
        lead_data = existing.data[0]
        website = lead_data.get("website")
        if not website:
            raise HTTPException(status_code=400, detail="Lead website is required for generating an audit")
            
        # Run enrichment service
        enriched = enrichment_service.enrich_business(lead_data)
        
        # Extract audit info
        seo = enriched.get("seo", {})
        pagespeed = enriched.get("pagespeed", {})
        domain_info = enriched.get("domain_info", {})
        social_links = enriched.get("social_links", [])
        
        audit_data = {
            "lead_id": lead_id,
            "seo_score": seo.get("seo_health_score") or seo.get("seo_score") or 70,
            "pagespeed_score": pagespeed.get("performance_score") or 70,
            "accessibility_score": pagespeed.get("accessibility_score") or 70,
            "domain_creation_date": domain_info.get("creation_date"),
            "domain_expiry_date": domain_info.get("expires_date"),
            "registrar": domain_info.get("registrar"),
            "social_links": social_links,
            "issues": seo.get("issues") or []
        }
        
        # Insert audit report into DB
        response = supabase.table("audits").insert(audit_data).execute()
        if not response.data:
            raise HTTPException(status_code=400, detail="Failed to save audit report")
            
        return response.data[0]
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/leads/{lead_id}/audit")
def get_audits(lead_id: str, current_user = Depends(get_current_user)):
    try:
        # Check if lead exists and belongs to current_user
        existing = supabase.table("leads").select("*").eq("id", lead_id).eq("user_id", current_user.id).execute()
        if not existing.data:
            raise HTTPException(status_code=404, detail="Lead not found")
            
        response = supabase.table("audits").select("*").eq("lead_id", lead_id).execute()
        return response.data
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))

