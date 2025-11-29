#!/usr/bin/env python3

"""
Entry point for the AI agents - called by Node.js backend
"""

import json
from datetime import datetime, timezone

from nms_ai_agents.crew import NmsAiAgents

def run_news_research_crew():
    """Run news research crew and return JSON matching Firestore structure
       Returns: JSON with medical_news and patient_news arrays 
    """

    try:
        # Initialize NmsAiAgents
        nms = NmsAiAgents()

        # Run the news_research_crew
        crew_result = nms.news_research_crew().kickoff()

        # Get current timestamp
        current_time = datetime.now(timezone.utc)

        # Try to extract raw output
        if hasattr(crew_result, 'raw'):
            raw_output = crew_result.raw
        elif hasattr(crew_result, 'result'):
            raw_output = crew_result.result
        else:
            raw_output = str(crew_result)
        
        # Try to parse as JSON (formatter outputs JSON)
        try: 
            parsed_result = json.loads(raw_output)
        except json.JSONDecodeError:
            print('Output is not JSON, creating empty structure')
            parsed_result = {
                'medical_news': [],
                'patient_news': []
            }

        # Format medical news articles
        medical_articles = []
        for article in parsed_result.get('medical_news', []):
            medical_articles.append({
                "id": article.get("id", f"med_news_{int(current_time.timestamp())}"),
                "title": article.get("title", ""),
                "summary": article.get("summary", ""),
                "fullText": article.get("fullText", article.get("full_text", "")),
                "source": {
                    "name": article.get("source", {}).get("name", ""),
                    "url": article.get("source", {}).get("url", ""),
                    "favicon": article.get("source", {}).get("favicon", "")
                },
                "publishedDate": article.get("publishedDate", article.get("published_date", current_time.isoformat())),
                "categories": article.get("categories", []),
                "keyTakeaways": article.get("keyTakeaways", article.get("key_takeaways", [])),
                "clinicalImplications": article.get(
                    "clinicalImplications",
                    article.get("clinical_implications", "")
                ),
                "studyDesign": article.get("studyDesign", article.get("study_design", "")),
                "relevance": article.get("relevance", ""),
                "evidenceLevel": {
                    "type": article.get("evidenceLevel", article.get("evidence_level", {})).get("type", "Clinical Study"),
                    "badge": article.get("evidenceLevel", article.get("evidence_level", {})).get("badge", "Research"),
                    "color": article.get("evidenceLevel", article.get("evidence_level", {})).get("color", "blue"),
                    "priority": article.get("evidenceLevel", article.get("evidence_level", {})).get("priority", 1),
                },
                "imageUrl": article.get("imageUrl", article.get("image_url", "")),
                "readingTime": article.get("readingTime", article.get("reading_time", 5)),
                "isActive": True,
                "aiGeneratedAt": current_time.isoformat(),
                "createdAt": current_time.isoformat(),
            })

        # Format patient news articles
        patient_articles = []
        for article in parsed_result.get("patient_news", []):
            patient_articles.append({
                "id": article.get("id", f"pat_news_{int(current_time.timestamp())}"),
                "title": article.get("title", ""),
                "summary": article.get("summary", ""),
                "source": {
                    "name": article.get("source", {}).get("name", ""),
                    "url": article.get("source", {}).get("url", ""),
                    "favicon": article.get("source", {}).get("favicon", "")
                },
                "publishedDate": article.get(
                    "publishedDate",
                    article.get("published_date", current_time.isoformat())
                ),
                "categories": article.get("categories", []),
                "keyTakeaways": article.get("keyTakeaways", article.get("key_takeaways", [])),
                "imageUrl": article.get("imageUrl", article.get("image_url", "")),
                "readingTime": article.get("readingTime", article.get("reading_time", 3)),
                "isActive": True,
                "aiGeneratedAt": current_time.isoformat(),
                "createdAt": current_time.isoformat(),
            })

        # Final combined result
        return {
            "medical_news": medical_articles,
            "patient_news": patient_articles
        }   

    except Exception as e:
        print(f"Error running news research crew: {e}")
        return {
            "medical_news": [],
            "patient_news": []
        }

if __name__ == "__main__":
    result = run_news_research_crew()
    print(json.dumps(result, indent=2))









