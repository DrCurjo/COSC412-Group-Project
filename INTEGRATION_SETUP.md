# Towson Reviews — integration setup

This overlay is based on main commit `cb527aa7aada8f290bdf9598165a82b9c8a2b9bf` and the schema/sample data from `database-jake` commit `5d80c4f30d4412182f1c1f0506c0500e5da14609`. It is not a full repository and does not replace the AI module or existing HTML/CSS. The Java and SQL code has been reviewed, but a real Java/MySQL end-to-end run is still required. Use an integration branch, not main, until tested.

## 1. Apply the files (Windows / GitHub Desktop)
1. Fetch origin in GitHub Desktop. Switch to main and Pull origin. Confirm the team has not added conflicting integration work since the base commit above.
2. Create a new branch from main, e.g. `integration-daniel`.
3. Extract this ZIP. Copy the contents of the ZIP (the `backend`, `frontend`, `database` folders and this guide) into the local repository root, merging folders and replacing matching files. Do not delete existing files or folders. Review the GitHub Desktop diff.
4. Keep the root README and `ai/` folder from main. The `backend/README.md` and `frontend/README.md` now point to this guide. After testing, link this guide from the root README and commit/publish the integration branch for team review.

## 2. Requirements and database setup
- Java JDK 17 or compatible newer JDK. Check `java -version`.
- MySQL Server 8.0.16 or newer, running locally on port 3306. MySQL Workbench is optional but convenient.
- Internet access for Maven's first dependency download and the Bootstrap CDN.
- Maven Wrapper is already included in the repository. No separate frontend server is needed.

Open MySQL Workbench, connect with a user who can create schemas/tables, open `database/towson_reviews.sql`, and execute the whole script. This creates the schema, four views and the original sample data (9 professors, 20 reviews, 4 placeholder summaries). If you have an existing database with a different schema from Hibernate's old `ddl-auto=update` setting, back it up and use a clean database before running the script. Do not delete teammates' real data. The app user needs SELECT on the schema and INSERT on the review table. The database must be running when the backend starts.

## 3. Start the whole web application (PowerShell)
In the repository root, open PowerShell. Set the following variables for your own local MySQL account. Replace the examples; do not commit passwords or share them in chat.

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = Read-Host "MySQL password"
cd backend
.\mvnw.cmd spring-boot:run
```

If necessary, set `$env:DB_URL` to your own JDBC URL, default `jdbc:mysql://localhost:3306/towson_reviews`. On macOS/Linux use `export DB_USERNAME=...`, `read -s DB_PASSWORD; export DB_PASSWORD`, then `cd backend && ./mvnw spring-boot:run`.

Open **http://localhost:8080/** in your browser. This single Java process serves the frontend HTML/CSS/JS and the JSON API. It connects to the separately running MySQL service. Do not open index.html directly or use Live Server for this version. Re-run Maven after editing files so resources are copied.

## 4. API routes
All routes use JSON and the same origin as the website.

| Method | URL | Purpose |
|---|---|---|
| GET | /api/professors | List professors |
| GET | /api/professors/featured | First three professors for home |
| GET | /api/professors/search?q=Jordan | Search by name/department |
| GET | /api/professors/1 | Professor by ID |
| GET | /api/professors/1/reviews | Reviews, newest first |
| GET | /api/professors/1/reviews/average | Average student rating |
| GET | /api/professors/1/summary | Latest stored summary, or 404 if none |
| POST | /api/professors/1/reviews | Save a new review (201 on success) |

Example POST body: `{"rating":5,"reviewText":"Explains difficult material clearly and gives helpful examples."}`. The backend checks the professor ID, the 0–5 rating, and 10–800 character text before writing to MySQL. Invalid requests return 400; unknown professor IDs return 404.

## 5. Run the integrated demo and verify persistence
1. Open `http://localhost:8080/api/professors`. You should see the nine sample professors as JSON. Open `/api/professors/search?q=Jordan` and expect Jordan Smith.
2. Go to the home page, search for Jordan and open his profile. Before any changes, Jordan has four seeded reviews and average 4.5. His latest saved summary is loaded from MySQL, not from hardcoded JavaScript.
3. Submit a review with rating 5 and a valid comment. Expect a return to the profile, five reviews, and an average of 4.6 if no prior new reviews were added. Open the profile in another browser window and confirm the new review appears.
4. In MySQL Workbench run `SELECT review_id, rating, review_text, created_at FROM towson_reviews.review WHERE professor_id=1 ORDER BY review_id DESC;`. Confirm your submitted review is stored. Refresh after restarting the backend to demonstrate persistence.
5. Search for `Quinn` (no seeded reviews). Expect “Not rated” and no summary; test invalid review input as well.
6. Run `./mvnw test` (Windows `.\mvnw.cmd test`) once the database and environment variables are configured. Do not claim full integration works until these tests and the browser demo actually pass.

## 6. Important remaining work
The Gemini summarizer remains in `ai/`. It is not invoked by Java. The UI displays the existing `professor_summary` records, which are sample summaries, and shows a clear fallback when no record exists. Connecting the Python module, automatically regenerating summaries after new reviews, and handling API keys/rate limits are separate integration tasks. The professor records and reviews remain sample data. This is a local class project, not a hardened public deployment.

Security: the previous main snapshot contained plaintext DB credentials. Replace them with the environment variables in this patch and rotate the credentials if they were real. Removing them from the current file does not erase the old Git history.

## Local checks performed on this overlay
- `node --check frontend/js/app.js`: JavaScript syntax check passed.
- From the repository root, `node frontend/tests/mock-api-test.mjs`: frontend home, search, profile, review POST, and profile reload passed with a simulated API. This is not a database integration test.
- Maven XML parsed successfully. Maven dependencies and a running MySQL service were not available in the authoring environment, so compilation and end-to-end testing must be completed locally.
