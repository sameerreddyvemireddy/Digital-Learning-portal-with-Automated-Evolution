LearnSphere — Intelligent Learning Management System
LearnSphere is a high-performance, Single Page Application (SPA) designed to provide a structured and personalized digital learning experience. Developed as a Project-Based Learning (PBL) initiative, it demonstrates the seamless integration of modern Web Development technologies with advanced Data Structures and Algorithms to solve real-world educational challenges.
🚀 Key Features
For Students
Intelligent Dashboard: Track course enrollment, completion percentage, and quiz performance at a glance.
Advanced Navigation: Navigate lessons using a Doubly Linked List structure for smooth forward and backward traversal.
Smart Search: Find courses instantly using a Trie-based autocomplete search engine.
Personalized Recommendations: Receive course suggestions based on weakest quiz scores using a Min-Heap.
Automated Quizzes: Take timed assessments with instant result evaluation and grade generation.
Digital Certificates: Earn and view certificates upon 100% course completion.
For Instructors
Analytics Dashboard: Monitor total student enrollment and average platform ratings.
Course Management: Create and manage course content and descriptions dynamically.
Quiz Builder: Add and update assessment questions for specific courses.
Student Monitoring: View student rankings via a Merge Sort powered leaderboard.
🛠 Tech Stack
Frontend: HTML5 (Semantic), CSS3 (Flexbox & Grid), JavaScript (ES6+)
Logic Engine: Custom DSA Implementations (No external libraries used)
Data Persistence: Browser Storage (localStorage & sessionStorage)
Design: Syne & DM Sans Typography, Responsive UI
📋 Course Outcome (CO) Implementation
CO No.	Course Outcome	Implementation in LearnSphere
CO1	Internet Fundamentals & HTML/CSS	Implementation of Semantic HTML5, CSS Flexbox/Grid for responsive layouts, and standard client-server logic.
CO2	Forms & Advanced CSS	Developed robust login/registration forms with JS validation and advanced CSS animations for UI interactivity.
CO3	JavaScript Essentials	Core logic built using ES6 classes, arrow functions, and complex Object/Array manipulation.
CO4	DOM & Event Handling	Real-time UI updates, dynamic course rendering, and event-driven navigation without page reloads.
CO5	Advanced Dev & Evaluation	Automated quiz grading, progress tracking algorithms, and deployment-ready modular code structure.
🧠 DSA Logic Engine (Internal Implementation)
LearnSphere stands out by using fundamental computer science structures to power its features:
Trie: Used for the global search bar to provide 
O
(
L
)
O(L)
 prefix-based autocomplete results.
BST (Binary Search Tree): Organizes the course catalog by difficulty level for efficient filtering.
Min-Heap: Powers the Recommendation Engine by prioritizing courses with the lowest quiz scores for review.
Doubly Linked List: Manages lesson sequences, allowing 
O
(
1
)
O(1)
 pointer-based navigation between "Next" and "Previous" content.
Merge Sort: Used to calculate the global leaderboard, ensuring 
O
(
N
log
⁡
N
)
O(NlogN)
 sorting efficiency for student rankings.
Queue: Manages the FIFO (First-In-First-Out) delivery of quiz questions.
Stack: Tracks "Resume Learning" history for quick access to the last visited lesson.
Hashing: Implemented via a Map structure for 
O
(
1
)
O(1)
