# Towson Reviews integration setup

## 1. Set up MySQL

Install Java JDK 17 or later, Python 3.10 or later, and MySQL Server 8.0.16 or later. The repository includes the Maven Wrapper. A Gemini API key is required to generate summaries.

Run [database/towson_reviews.sql](database/towson_reviews.sql) in MySQL Workbench against a clean local database. It creates the schema, views, and sample data. If you have an older Hibernate-created database, back it up before switching schemas. The application account needs SELECT on the schema and INSERT on the review and professor_summary tables.

## 2. Start the AI service

From the repository root in PowerShell:

```powershell
python -m venv ai/venv
.\ai\venv\Scripts\python.exe -m pip install -r ai/requirements.txt
Copy-Item ai/.env.example ai/.env
```

Open the ignored ai/.env file locally and replace the placeholder with your Gemini API key. You can also set GEMINI_API_KEY in the service environment. Keep the key out of Git and the frontend.

```powershell
.\ai\venv\Scripts\python.exe -m uvicorn main:app --app-dir ai --host 127.0.0.1 --port 8000
```

On macOS/Linux, use python3 to create the environment and ai/venv/bin/python to run the commands.

## 3. Start Spring Boot

In a second PowerShell terminal from the repository root:

```powershell
$env:DB_USERNAME = "your_mysql_user"
$env:DB_PASSWORD = Read-Host "MySQL password" -MaskInput
cd backend
.\mvnw.cmd spring-boot:run
```

Set DB_URL if your JDBC URL differs from jdbc:mysql://localhost:3306/towson_reviews. Set AI_SERVICE_URL if FastAPI runs somewhere other than http://127.0.0.1:8000. On macOS/Linux, export the same variables and run ./mvnw spring-boot:run from backend.

Open **http://localhost:8080/**. Spring Boot serves the pages and the /api routes on the same origin. Search, review submission, and saved summaries are available through MySQL even when FastAPI is stopped.

## 4. Try the integrated flow

1. Search for Jordan Smith and open his professor page. The seed data includes four reviews with a 4.5 average and a saved summary.
2. Click **Refresh summary**. Spring Boot sends up to 100 of the newest usable reviews and the professor name to FastAPI, which sends them to Gemini. The generated summary is inserted as a new row. Reload the page to see the latest saved summary.
3. Submit a review and reload the profile to confirm the review and updated average persist. Click **Refresh summary** to include the new review.
4. Open Quinn's profile and click **Generate summary**. The page explains the three-review minimum. With FastAPI stopped, Jordan's refresh should report that the service is unavailable and keep displaying the saved summary.

### Summary API

| Method | URL | Result |
|---|---|---|
| GET | /api/professors/{id}/summary | 200 with latest saved summary, or 404 |
| POST | /api/professors/{id}/summary | 200 with the saved summary, 204 with fewer than three usable reviews, or 404 for an unknown professor |
| POST | /api/professors/{id}/summary | 503 if AI is unreachable, timed out, or busy, or 502 for another upstream failure |

### Tests

- From the repository root, run `node frontend/tests/mock-api-test.mjs`.
- With MySQL seeded and the database environment variables set, run `.\mvnw.cmd test` from backend (use `./mvnw test` on macOS/Linux).
- To exercise Gemini directly, run the virtual environment's Python with `ai/test_summarizer.py`. That script makes live API requests and uses your key and quota.
