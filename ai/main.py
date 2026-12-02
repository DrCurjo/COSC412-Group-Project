#Allows the other modules of this project to use the AI module as a web application.
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google.genai import errors

from AISummary import summarize_professor, ProfessorReviewSummary

app = FastAPI()

#what the Java Backend sends to the AI module
class SummaryRequest(BaseModel):
    name: str
    reviews: list[str]

#plain def (not async) because summarize_professor blocks while it waits on Gemini
@app.post("/summarize", response_model = ProfessorReviewSummary | None)
def summarize(request: SummaryRequest):
    try:
        return summarize_professor(request.name, request.reviews)
    except errors.APIError as e:
        print("Gemini error:", e)  #shows the full error in the FastAPI terminal for debugging

        #429 = we hit the rate limit, 5xx = Gemini is overloaded. Both are temporary, so tell the backend to try again later
        if e.code == 429 or e.code >= 500:
            raise HTTPException(
                status_code = 503,
                detail = "AI is busy, try again later",
                headers = {"Retry-After": "30"}
            )

        #anything else (bad key, wrong model name) won't fix itself, so don't tell the backend to retry
        raise HTTPException(status_code = 500, detail = f"AI configuration error ({e.code})")

    except Exception as e:
        print("Unexpected error:", e)
        raise HTTPException(status_code = 500, detail = "Unexpected AI error")