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
        #TODO: decide what the backend should see for a 429 vs a 503
        raise HTTPException(status_code = 502, detail = f"Gemini error {e.code}")