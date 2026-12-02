# COSC412-Group-Project

Repository For the COSC412 Group Projct of Group 5

## Project Title: Towson Reviews

## Team Members 
Alixandra Downey, Louie Glenn Hankins, Curtis Crowley, Daniel Leon, Jake Shaheen

## AI Review Summarizer

takes a professor's student reviews and returns a short summary, a list of pros, a list of cons, and an overall rating from 1.0 to 5.0 stars.
Built with Python and the Gemini API
Code for this section lives in the "ai/" folder

### Setup (Windows)
   1. from the repo root, create a virtual environment:

   ```
   python -m venv venv
   venv\Scripts\activate.bat
   ```

   If you're using PowerShell, use "venv\Scripts\Activate.ps1" instead

   2. Install the dependencies:

   ```
   pip install -r ai/requirements.txt
   ```

   3. Copy "ai/.env.example" to "ai/.env" and add your own Gemini API key from Google AI Studio (it won't run without it). Don't commit your ".env" file

### Running the tests

```
python ai/test_summarizer.py
```

These make actual API calls (around 6 per run). The free tier only allows 15 requests per minute, so don't run it too much.

### Running the AI service (FastAPI)

The AI module runs as a small web service that the Java backend calls over HTTP.

1. Make sure your virtual environment is active and the dependencies are installed.
2. Start the server from the `ai` folder:

   ```
   cd ai
   fastapi dev main.py
   ```

3. Leave that terminal open. The server runs at `http://127.0.0.1:8000`.

This runs alongside the Spring Boot backend, so both servers need to be running for summaries to work. Only the backend should call it, never the frontend, so the API key stays private.

### API

**`POST /summarize`**

Request body (JSON):

```json
{
  "name": "Dr. Smith",
  "reviews": ["Great lectures.", "Hard exams but fair.", "Always answers emails."]
}
```

Responses:

| Status | Body | Meaning |
|--------|------|---------|
| 200 | `{"summary": "...", "pros": [...], "cons": [...], "rating": 4.5}` | Success. `rating` is 1.0 to 5.0 in half-star steps. |
| 200 | `null` | Fewer than 3 usable reviews, so no summary was made (no Gemini call). |
| 503 | `{"detail": "AI is busy, try again later"}` | Gemini is rate-limited or overloaded. Retry later (see the `Retry-After` header). |
| 500 | `{"detail": "AI configuration error (401)"}` | Bad API key, wrong model name, or another error that won't fix itself. Don't retry. |
| 422 | validation details | The request body is missing fields or isn't valid JSON. |

To try it by hand, open `http://127.0.0.1:8000/docs`, click `POST /summarize`, then **Try it out**.

### What it returns

- `None` (`null` over the API) if there are fewer than 3 usable reviews. No API call is made.
- Otherwise an object with `summary`, `pros`, `cons`, and `rating` (1.0 to 5.0 in half-star steps).
- At most the first 100 reviews are used.

### Known limitations

- The service doesn't retry on its own, so the caller has to retry after a 503.
- Summaries aren't cached yet, so every request costs a Gemini call (the free tier allows 15 per minute).
- Not yet connected to the Java backend.
