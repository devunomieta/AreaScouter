import requests
from bs4 import BeautifulSoup
import re
from urllib.parse import urlparse
from core.config import settings
import base64

class EnrichmentService:
    def __init__(self):
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }

    def scrape_website_info(self, url: str) -> dict:
        if not url.startswith("http"):
            url = f"https://{url}"
            
        result = {"description": None, "social_links": []}
        try:
            resp = requests.get(url, headers=self.headers, timeout=5)
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, 'html.parser')
                
                meta_desc = soup.find('meta', attrs={'name': 'description'})
                if meta_desc and 'content' in meta_desc.attrs:
                    result['description'] = meta_desc['content']
                
                social_domains = ['facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com', 'youtube.com']
                links = soup.find_all('a', href=True)
                found_socials = set()
                for link in links:
                    href = link['href']
                    for domain in social_domains:
                        if domain in href:
                            found_socials.add(href)
                result['social_links'] = list(found_socials)
        except Exception as e:
            pass
            
        return result

    def get_whois_info(self, domain: str) -> dict:
        if "mock" in settings.WHOISXML_API_KEY or settings.WHOISXML_API_KEY == "YOUR_WHOISXML_API_KEY":
            return {
                "status": "mock",
                "registrar": "Mock Registrar, Inc.",
                "creation_date": "2015-01-01T00:00:00Z",
                "expires_date": "2027-01-01T00:00:00Z",
            }
        try:
            params = {
                "apiKey": settings.WHOISXML_API_KEY,
                "domainName": domain,
                "outputFormat": "JSON"
            }
            resp = requests.get("https://www.whoisxmlapi.com/whoisserver/WhoisService", params=params, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                record = data.get("WhoisRecord", {})
                return {
                    "status": "success",
                    "registrar": record.get("registrarName") or "Unknown",
                    "creation_date": record.get("createdDate") or record.get("registryData", {}).get("createdDate"),
                    "expires_date": record.get("expiresDate") or record.get("registryData", {}).get("expiresDate")
                }
        except Exception:
            pass
        return {
            "status": "error",
            "registrar": "Unknown",
            "creation_date": None,
            "expires_date": None
        }

    def get_pagespeed_info(self, url: str) -> dict:
        if "mock" in settings.PAGESPEED_API_KEY or settings.PAGESPEED_API_KEY == "YOUR_PAGESPEED_API_KEY":
            return {
                "status": "mock",
                "performance_score": 85,
                "accessibility_score": 90,
                "seo_score": 88
            }
        try:
            target_url = url if url.startswith("http") else f"https://{url}"
            params = {
                "url": target_url,
                "key": settings.PAGESPEED_API_KEY,
                "category": ["performance", "accessibility", "seo"]
            }
            resp = requests.get("https://www.googleapis.com/pagespeedonline/v5/runPagespeed", params=params, timeout=10)
            if resp.status_code == 200:
                data = resp.json()
                categories = data.get("lighthouseResult", {}).get("categories", {})
                perf = categories.get("performance", {}).get("score", 0.8)
                acc = categories.get("accessibility", {}).get("score", 0.8)
                seo = categories.get("seo", {}).get("score", 0.8)
                return {
                    "status": "success",
                    "performance_score": int(perf * 100),
                    "accessibility_score": int(acc * 100),
                    "seo_score": int(seo * 100)
                }
        except Exception:
            pass
        return {
            "status": "error",
            "performance_score": 50,
            "accessibility_score": 50,
            "seo_score": 50
        }

    def analyze_seo_via_crawl(self, url: str) -> dict:
        if not url.startswith("http"):
            url = f"https://{url}"
        try:
            resp = requests.get(url, headers=self.headers, timeout=5)
            if resp.status_code == 200:
                soup = BeautifulSoup(resp.text, 'html.parser')
                
                title = soup.find('title')
                meta_desc = soup.find('meta', attrs={'name': 'description'})
                h1s = soup.find_all('h1')
                h2s = soup.find_all('h2')
                images = soup.find_all('img')
                images_with_alt = [img for img in images if img.get('alt')]
                
                score = 50
                issues = []
                
                if title and title.text.strip():
                    score += 15
                    if len(title.text.strip()) > 60:
                        issues.append("Title tag is too long (over 60 characters).")
                else:
                    issues.append("Missing Title tag.")
                    
                if meta_desc and meta_desc.get('content'):
                    score += 15
                    desc_len = len(meta_desc.get('content').strip())
                    if desc_len < 50 or desc_len > 160:
                        issues.append("Meta description length should be between 50 and 160 characters.")
                else:
                    issues.append("Missing Meta description.")
                    
                if len(h1s) == 1:
                    score += 10
                elif len(h1s) > 1:
                    issues.append("Multiple H1 tags found. Only one H1 tag should exist per page.")
                else:
                    issues.append("Missing H1 tag.")
                    
                if len(h2s) > 0:
                    score += 5
                else:
                    issues.append("No H2 tags found for structuring content.")
                    
                if len(images) > 0:
                    alt_ratio = len(images_with_alt) / len(images)
                    score += int(alt_ratio * 5)
                    if alt_ratio < 1.0:
                        issues.append(f"Some images ({len(images) - len(images_with_alt)} out of {len(images)}) are missing 'alt' attributes.")
                
                return {
                    "status": "crawl_success",
                    "domain_authority": 30 + (score // 5),
                    "page_authority": 25 + (score // 5),
                    "seo_health_score": min(score, 100),
                    "issues": issues
                }
        except Exception:
            pass
        return {
            "status": "crawl_failed",
            "domain_authority": 10,
            "page_authority": 10,
            "seo_health_score": 40,
            "issues": ["Could not reach website to perform SEO audit."]
        }

    def get_seo_info(self, url: str) -> dict:
        if "mock" in settings.MOZ_ACCESS_ID or settings.MOZ_ACCESS_ID == "YOUR_MOZ_ACCESS_ID":
            return self.analyze_seo_via_crawl(url)
        try:
            target_url = url if url.startswith("http") else f"https://{url}"
            domain = urlparse(target_url).netloc
            api_url = "https://lsapi.seomoz.com/v2/url_metrics"
            auth_str = base64.b64encode(f"{settings.MOZ_ACCESS_ID}:{settings.MOZ_SECRET_KEY}".encode()).decode()
            headers = {
                "Authorization": f"Basic {auth_str}",
                "Content-Type": "application/json"
            }
            payload = {"targets": [domain]}
            resp = requests.post(api_url, json=payload, headers=headers, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                results = data.get("results", [{}])
                metrics = results[0] if results else {}
                crawl_data = self.analyze_seo_via_crawl(url)
                return {
                    "status": "success",
                    "domain_authority": int(metrics.get("domain_authority", 35)),
                    "page_authority": int(metrics.get("page_authority", 30)),
                    "seo_health_score": crawl_data.get("seo_health_score", 75),
                    "issues": crawl_data.get("issues", [])
                }
        except Exception:
            pass
        return self.analyze_seo_via_crawl(url)
        
    def enrich_business(self, business: dict) -> dict:
        website = business.get("website")
        if not website:
             return business
             
        domain = urlparse(website if website.startswith("http") else f"https://{website}").netloc
        
        scraped = self.scrape_website_info(website)
        business["about"] = scraped.get("description")
        business["social_links"] = scraped.get("social_links")
        
        business["domain_info"] = self.get_whois_info(domain)
        business["pagespeed"] = self.get_pagespeed_info(website)
        
        seo_data = self.get_seo_info(website)
        business["seo"] = seo_data
        
        return business

