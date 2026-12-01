-- Towson Reviews (COSC 412 Group 5) - MySQL database
-- Run this whole file once in MySQL Workbench (needs MySQL 8.0.16 or newer).


-- Make the database. utf8mb4_unicode_ci means searching "smith" also finds "Smith".
CREATE DATABASE IF NOT EXISTS towson_reviews
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE towson_reviews;


-- professor table: one row per professor.
-- The unique line stops the same professor from being added twice.
CREATE TABLE IF NOT EXISTS professor (
    professor_id INT NOT NULL AUTO_INCREMENT,
    first_name   VARCHAR(100) NOT NULL,
    last_name    VARCHAR(100) NOT NULL,
    department   VARCHAR(150) NOT NULL,
    PRIMARY KEY (professor_id),
    UNIQUE KEY uq_professor (first_name, last_name, department)
) ENGINE = InnoDB;


-- review table: one row per student review (no accounts, so it's anonymous).
-- The CHECK lines make the database reject ratings not in 0-5 and reviews not 10-800 characters.
-- If a professor gets deleted, their reviews get deleted too.
CREATE TABLE IF NOT EXISTS review (
    review_id    INT NOT NULL AUTO_INCREMENT,
    professor_id INT NOT NULL,
    rating       DECIMAL(2,1) NOT NULL,
    review_text  TEXT NOT NULL,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (review_id),
    FOREIGN KEY (professor_id) REFERENCES professor (professor_id) ON DELETE CASCADE,
    CHECK (rating BETWEEN 0 AND 5),
    CHECK (CHAR_LENGTH(TRIM(review_text)) BETWEEN 10 AND 800),
    KEY idx_review_prof (professor_id, created_at)
) ENGINE = InnoDB;


-- professor_summary table: the AI summaries.
-- A new row gets added every time a summary is made, and the website shows the newest one.
CREATE TABLE IF NOT EXISTS professor_summary (
    summary_id   INT NOT NULL AUTO_INCREMENT,
    professor_id INT NOT NULL,
    summary_text TEXT NOT NULL,
    updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (summary_id),
    FOREIGN KEY (professor_id) REFERENCES professor (professor_id) ON DELETE CASCADE,
    KEY idx_summary_prof (professor_id, updated_at)
) ENGINE = InnoDB;


-- View: review count and average rating for every professor.
-- Average is NULL (not 0) if the professor has no reviews yet.
CREATE OR REPLACE VIEW v_professor_rating_stats AS
SELECT p.professor_id, p.first_name, p.last_name, p.department,
       COUNT(r.review_id) AS review_count,
       ROUND(AVG(r.rating), 2) AS average_rating
FROM professor p
LEFT JOIN review r ON r.professor_id = p.professor_id
GROUP BY p.professor_id, p.first_name, p.last_name, p.department;


-- View: only the newest summary for each professor.
CREATE OR REPLACE VIEW v_latest_professor_summary AS
SELECT s.professor_id, s.summary_id, s.summary_text, s.updated_at
FROM professor_summary s
WHERE s.summary_id = (
    SELECT s2.summary_id FROM professor_summary s2
    WHERE s2.professor_id = s.professor_id
    ORDER BY s2.updated_at DESC, s2.summary_id DESC
    LIMIT 1
);


-- View: everything for a professor's page in one row (name, rating, summary).
-- summary_text is NULL if there is no summary yet.
CREATE OR REPLACE VIEW v_professor_profile AS
SELECT st.professor_id, st.first_name, st.last_name, st.department,
       st.review_count, st.average_rating,
       ls.summary_text, ls.updated_at AS summary_updated_at
FROM v_professor_rating_stats st
LEFT JOIN v_latest_professor_summary ls ON ls.professor_id = st.professor_id;


-- View: the list of professors the AI should make a summary for.
-- Needs at least 3 reviews (change the 3 if you want), and either no summary yet
-- or a review newer than the last summary.
CREATE OR REPLACE VIEW v_professors_needing_summary AS
SELECT p.professor_id, p.first_name, p.last_name,
       COUNT(r.review_id) AS review_count,
       MAX(r.created_at) AS latest_review_at,
       ls.updated_at AS latest_summary_at
FROM professor p
JOIN review r ON r.professor_id = p.professor_id
LEFT JOIN v_latest_professor_summary ls ON ls.professor_id = p.professor_id
GROUP BY p.professor_id, p.first_name, p.last_name, ls.updated_at
HAVING COUNT(r.review_id) >= 3
   AND (ls.updated_at IS NULL OR MAX(r.created_at) > ls.updated_at);


-- ---------------- SAMPLE DATA ----------------
-- Professors 1-4 are the same ones in the frontend's fake data.
INSERT IGNORE INTO professor (professor_id, first_name, last_name, department) VALUES
    (1, 'Jordan', 'Smith',    'Computer and Information Sciences'),
    (2, 'Taylor', 'Nguyen',   'Mathematics'),
    (3, 'Morgan', 'Davis',    'Business Analytics'),
    (4, 'Casey',  'Williams', 'Psychology'),
    (5, 'Riley',  'Johnson',  'Biology'),
    (6, 'Avery',  'Brown',    'English'),
    (7, 'Quinn',  'Martinez', 'Physics'),
    (8, 'Jamie',  'Lee',      'Computer and Information Sciences'),
    (9, 'Sam',    'Patel',    'Mathematics');


INSERT IGNORE INTO review (review_id, professor_id, rating, review_text, created_at) VALUES
    ( 1, 1, 5.0, 'Explains concepts clearly and is helpful during office hours.',                    '2026-11-12 14:05:00'),
    ( 2, 1, 4.0, 'Fair class. The projects take time, but expectations are clear.',                  '2026-10-22 09:40:00'),
    ( 3, 1, 4.5, 'Organized lectures and the weekly assignments kept me on track all semester.',     '2026-10-03 17:15:00'),
    ( 4, 1, 4.5, 'Approachable and replies to emails quickly. Exams matched the practice problems.', '2026-09-18 11:30:00'),
    ( 5, 2, 4.5, 'Good explanations and lots of useful examples before exams.',                      '2026-11-10 13:20:00'),
    ( 6, 2, 4.0, 'Moves quickly but answers questions well.',                                        '2026-09-25 10:10:00'),
    ( 7, 2, 4.0, 'Grading is clear and fair. Practicing problems outside of class is a must.',       '2026-10-08 16:45:00'),
    ( 8, 2, 4.5, 'Homework feedback was detailed and helped me improve before the midterm.',         '2026-11-24 12:00:00'),
    ( 9, 3, 4.0, 'Projects feel useful and connected to real business problems.',                    '2026-10-14 15:00:00'),
    (10, 3, 3.5, 'Interesting material, but project weeks can get busy.',                            '2026-09-29 18:25:00'),
    (11, 3, 4.0, 'Good use of real datasets. Deadlines for the group project were tight though.',    '2026-11-05 10:50:00'),
    (12, 4, 5.0, 'One of my favorite classes. Very engaging lectures.',                              '2026-11-18 19:10:00'),
    (13, 5, 3.0, 'Lectures were hard to follow, but the lab sections were well organized.',          '2026-10-20 08:55:00'),
    (14, 5, 3.5, 'Tough grader, though the study guides before exams were helpful.',                 '2026-11-02 14:35:00'),
    (15, 6, 4.5, 'Great feedback on essays and encourages class discussion.',                        '2026-10-11 12:15:00'),
    (16, 6, 4.0, 'The reading load is heavy but the discussions make it worth it.',                  '2026-10-30 20:00:00'),
    (17, 6, 5.0, 'Clear rubric for every paper, and always willing to meet to go over revisions.',   '2026-11-16 09:05:00'),
    (18, 8, 3.5, 'Material is interesting, but the pace of the course felt rushed at times.',        '2026-10-09 13:40:00'),
    (19, 8, 4.0, 'Helpful examples in class and quick replies on the discussion board.',             '2026-11-08 16:20:00'),
    (20, 9, 4.5, 'Patient with questions and breaks down hard proofs step by step.',                 '2026-11-11 11:00:00');


-- Placeholder summaries
INSERT IGNORE INTO professor_summary (summary_id, professor_id, summary_text, updated_at) VALUES
    (1, 1, 'Older summary: students say this professor is approachable.', '2026-10-10 08:00:00'),
    (2, 1, 'Students commonly describe this professor as organized, approachable, and clear when explaining difficult material. Reviews also mention that assignments require steady effort and keeping up with weekly work.', '2026-11-15 08:00:00'),
    (3, 2, 'Feedback often mentions detailed examples, clear grading expectations, and a fast class pace. Students recommend attending class regularly and practicing problems outside of lecture.', '2026-11-12 08:00:00'),
    (4, 6, 'Reviews highlight useful essay feedback, clear rubrics, and lively class discussion. Students note that the reading load is heavy.', '2026-11-20 08:00:00');
