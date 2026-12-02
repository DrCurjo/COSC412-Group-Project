## Backend Development

The backend for Towson Reviews (Group 5) was developed using **Java 17 and Spring Boot 4.2.0**. It provides REST API endpoints for managing professor information, retrieving reviews, submitting reviews, and accessing professor ratings and summaries.

### Implemented Features
- Professor retrieval and search by first name, last name, or department.
- Retrieval of featured professors.
- Retrieval of individual professor profiles.
- Review submission with rating and text validation.
- Retrieval of professor reviews.
- Calculation of average professor ratings.
- Retrieval of the latest saved AI-generated professor summary.

### Technologies
- Java 17
- Spring Boot
- Spring Data JPA
- Maven
- MySQL Driver

### Backend Structure
- `model` – Professor, Review, and ProfessorSummary entities.
- `repository` – Database repository interfaces.
- `service` – Business logic and data operations.
- `controller` – REST API endpoints.

### Remaining Work
- Configure the database connection and verify entity mappings against the database schema.
- Test API endpoints.
- Complete frontend and backend integration.
- Implement Claude AI summary generation (handled separately).
