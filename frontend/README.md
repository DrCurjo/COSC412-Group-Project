# Towson Reviews Front End

This folder contains the front-end prototype for the COSC 412 Group 5 project.

## Technologies
- HTML5
- CSS3
- JavaScript
- Bootstrap 5.3

Bootstrap was selected because it provides responsive layout utilities and reusable UI components while allowing the team to build a consistent interface quickly.

## Pages
- `index.html` — Home page and professor search
- `search.html` — Search results
- `professor.html` — Professor profile, average rating, reviews, and summary
- `review.html` — Anonymous review submission form

## Run the Front End
No package installation is required.

1. Open the `frontend` folder.
2. Open `index.html` in a web browser.
3. Use the search bar to find a sample professor.
4. Open a professor profile.
5. Submit a review from the review page.

For best results, the folder can also be served with a simple local web server, for example with VS Code Live Server.

## Current Prototype Behavior
The front end currently uses mock professor data in `js/app.js`.
Submitted reviews are stored in the browser using `localStorage`.

When the Java back end is ready, the mock-data operations can be replaced with API requests to the back-end endpoints.
