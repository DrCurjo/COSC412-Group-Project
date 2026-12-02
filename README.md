# COSC412-Group-Project

Repository For the COSC412 Group Projct of Group 5

Project Ideas - Rate my Professor for Towson

Project Title - Towson Reviews

Team Members - Alixandra Downey, Louie Glenn Hankins, Curtis Crowley, Daniel Leon, Jake Shaheen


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

   3. Copy "ai/.env.example" to "ai/.env" and add your own Gemini API key from Google AI Studio (I won't run without it)

### Running the tests

```
python ai/test_summarizer.py
```

These make actual API calls (around 6 per run). The free tier only allows 15 requests per minute, so don't run it too much.

### What it returns

- `None` if there are fewer than 3 usable reviews (no API call is made).
- Otherwise an object with `summary`, `pros`, `cons`, and `rating` (1.0 to 5.0 in half-star steps).
- At most the first 100 reviews are used.

### Known limitations

- No retry or error handling yet, so API errors (429 rate limit, 503 overload) raise an exception.
- Not yet connected to the Java backend.