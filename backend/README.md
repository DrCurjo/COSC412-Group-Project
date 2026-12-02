# Towson Reviews Backend

Java 17, Spring Boot 4.2.0, Spring MVC, Spring Data JPA, Maven and MySQL Connector/J. The backend provides JSON REST endpoints for retrieving professors and feedback and saving anonymous reviews. It also serves the HTML/CSS/JavaScript files from the `frontend` directory. The MySQL schema is created separately by running `database/towson_reviews.sql`.

The summary GET endpoint reads the latest saved summary from MySQL. The POST endpoint requests a new summary from FastAPI and saves it in MySQL. See the [integration setup guide](../INTEGRATION_SETUP.md) for configuration and verification.
