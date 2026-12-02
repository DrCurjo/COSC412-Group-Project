# Towson Reviews Backend

Java 17, Spring Boot 4.2.0, Spring MVC, Spring Data JPA, Maven and MySQL Connector/J. The backend provides JSON REST endpoints for retrieving professors and feedback and saving anonymous reviews. It also serves the HTML/CSS/JavaScript files from the `frontend` directory. The MySQL schema is created separately by running `database/towson_reviews.sql`.

See `INTEGRATION_SETUP.md` for setup, API routes and verification. The summary GET endpoint retrieves an existing saved summary from MySQL; live Gemini generation remains separate. No credentials belong in source control.
