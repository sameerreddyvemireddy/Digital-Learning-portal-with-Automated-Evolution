// ============================================================
// LearnSphere — DSA Logic Engine
// ============================================================

// 1. TRIE — Course Search Autocomplete
class TrieNode {
  constructor() { this.children = {}; this.isEnd = false; this.courseRef = null; }
}
class Trie {
  constructor() { this.root = new TrieNode(); }
  insert(word, courseRef) {
    let node = this.root;
    for (const ch of word.toLowerCase()) {
      if (!node.children[ch]) node.children[ch] = new TrieNode();
      node = node.children[ch];
    }
    node.isEnd = true; node.courseRef = courseRef;
  }
  search(prefix) {
    let node = this.root;
    for (const ch of prefix.toLowerCase()) {
      if (!node.children[ch]) return [];
      node = node.children[ch];
    }
    const results = []; this._dfs(node, prefix, results); return results;
  }
  _dfs(node, prefix, results) {
    if (node.isEnd) results.push({ word: prefix, course: node.courseRef });
    for (const ch in node.children) this._dfs(node.children[ch], prefix + ch, results);
  }
}

// 2. BST — Course Catalog sorted by difficulty
class BSTNode { constructor(course) { this.course = course; this.left = null; this.right = null; } }
class CourseBST {
  constructor() { this.root = null; }
  insert(course) { this.root = this._insert(this.root, course); }
  _insert(node, course) {
    if (!node) return new BSTNode(course);
    if (course.difficulty < node.course.difficulty) node.left = this._insert(node.left, course);
    else node.right = this._insert(node.right, course);
    return node;
  }
  inOrder() { const r = []; this._inOrder(this.root, r); return r; }
  _inOrder(node, r) { if (!node) return; this._inOrder(node.left, r); r.push(node.course); this._inOrder(node.right, r); }
  searchByDifficulty(level) { const r = []; this._searchRange(this.root, level, level, r); return r; }
  _searchRange(node, min, max, r) {
    if (!node) return;
    if (node.course.difficulty >= min) this._searchRange(node.left, min, max, r);
    if (node.course.difficulty >= min && node.course.difficulty <= max) r.push(node.course);
    if (node.course.difficulty <= max) this._searchRange(node.right, min, max, r);
  }
}

// 3. MIN-HEAP — Recommendation Engine
class MinHeap {
  constructor() { this.heap = []; }
  push(item) { this.heap.push(item); this._up(this.heap.length - 1); }
  pop() {
    if (!this.heap.length) return null;
    const top = this.heap[0]; const last = this.heap.pop();
    if (this.heap.length) { this.heap[0] = last; this._down(0); }
    return top;
  }
  peek() { return this.heap[0] || null; }
  size() { return this.heap.length; }
  _up(i) {
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.heap[p].score <= this.heap[i].score) break;
      [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]]; i = p;
    }
  }
  _down(i) {
    const n = this.heap.length;
    while (true) {
      let s = i; const l = 2*i+1, r = 2*i+2;
      if (l < n && this.heap[l].score < this.heap[s].score) s = l;
      if (r < n && this.heap[r].score < this.heap[s].score) s = r;
      if (s === i) break;
      [this.heap[s], this.heap[i]] = [this.heap[i], this.heap[s]]; i = s;
    }
  }
  getRecommendations(k = 3) {
    const copy = new MinHeap(); copy.heap = [...this.heap];
    const r = [];
    for (let i = 0; i < k && copy.size() > 0; i++) r.push(copy.pop());
    return r;
  }
}

// 4. GRAPH — Learning Path (DAG)
class LearningGraph {
  constructor() { this.adj = new Map(); }
  addNode(id) { if (!this.adj.has(id)) this.adj.set(id, []); }
  addEdge(from, to) { this.addNode(from); this.addNode(to); this.adj.get(from).push(to); }
  getNext(id) { return this.adj.get(id) || []; }
  topoSort() {
    const visited = new Set(), result = [];
    const dfs = n => { visited.add(n); for (const nb of (this.adj.get(n)||[])) if (!visited.has(nb)) dfs(nb); result.unshift(n); };
    for (const n of this.adj.keys()) if (!visited.has(n)) dfs(n);
    return result;
  }
}

// 5. STACK — Resume Learning
class LearningStack {
  constructor() { this.items = []; }
  push(l) { this.items.push(l); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  isEmpty() { return !this.items.length; }
}

// 6. QUEUE — Quiz Delivery (FIFO)
class QuizQueue {
  constructor() { this.items = []; this.front = 0; }
  enqueue(q) { this.items.push(q); }
  dequeue() { return this.front < this.items.length ? this.items[this.front++] : null; }
  peek() { return this.items[this.front]; }
  isEmpty() { return this.front >= this.items.length; }
  remaining() { return this.items.length - this.front; }
  total() { return this.items.length; }
  reset() { this.front = 0; }
}

// 7. MERGE SORT — Leaderboard
function mergeSort(arr, key = 'score') {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  return merge(mergeSort(arr.slice(0, mid), key), mergeSort(arr.slice(mid), key), key);
}
function merge(l, r, key) {
  const res = []; let i = 0, j = 0;
  while (i < l.length && j < r.length) res.push(l[i][key] >= r[j][key] ? l[i++] : r[j++]);
  return res.concat(l.slice(i)).concat(r.slice(j));
}

// 8. BINARY SEARCH
function binarySearch(arr, target, key = 'id') {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid][key] === target) return mid;
    arr[mid][key] < target ? lo = mid + 1 : hi = mid - 1;
  }
  return -1;
}

// 9. SLIDING WINDOW — Streak
function calculateStreak(dates) {
  if (!dates || !dates.length) return 0;
  const sorted = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = (new Date(sorted[i-1]) - new Date(sorted[i])) / 86400000;
    if (diff === 1) streak++; else break;
  }
  return streak;
}
function getWeeklyActivity(dates) {
  const today = new Date(), week = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    week.push({ date: ds, active: (dates||[]).includes(ds), day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()] });
  }
  return week;
}

// 10. HASH MAP — Quiz Answer O(1)
class QuizAnswerMap {
  constructor() { this.map = new Map(); }
  set(qId, ans) { this.map.set(qId, ans); }
  get(qId) { return this.map.get(qId); }
  has(qId) { return this.map.has(qId); }
  evaluate(questions) {
    let correct = 0;
    const details = questions.map(q => {
      const ua = this.map.get(q.id);
      const ok = ua === q.correct;
      if (ok) correct++;
      return { ...q, userAnswer: ua, isCorrect: ok };
    });
    return { correct, total: questions.length, score: Math.round((correct / questions.length) * 100), details };
  }
  clear() { this.map.clear(); }
}

// ── CO2: DOUBLY LINKED LIST FOR LESSONS ──
class LessonNode {
  constructor(lesson) {
    this.data = lesson;
    this.next = null;
    this.prev = null;
  }
}

class LessonLinkedList {
  constructor() { this.head = null; this.tail = null; }

  // Convert Array to Doubly Linked List (CO2 Requirement)
  fromArray(lessons) {
    lessons.forEach(l => {
      let newNode = new LessonNode(l);
      if (!this.head) { this.head = newNode; this.tail = newNode; }
      else {
        this.tail.next = newNode;
        newNode.prev = this.tail;
        this.tail = newNode;
      }
    });
    return this;
  }

  // Find a specific node by Lesson ID (Traversal logic)
  find(lessonId) {
    let curr = this.head;
    while (curr) {
      if (curr.data.id === lessonId) return curr;
      curr = curr.next;
    }
    return null;
  }
}

// ─────────────────────────────────────────────
// LEARNSPHERE COURSE DATA
// YouTube IDs verified from well-known channels
// ─────────────────────────────────────────────
const LS_DATA = {
  courses: [
    {
      id: 1, title: "Java Programming", category: "Technical", difficulty: 2,
      instructor: "Programming with Mosh", rating: 4.8, students: 12400, duration: "2h 30m",
      thumbnail: "☕", color: "#f89820",
      description: "Master Java from fundamentals to advanced OOP concepts. Learn variables, control flow, OOP, and collections with hands-on projects.",
      lessons: [
        { id: "j1", title: "Java Tutorial for Beginners (Full Course)", duration: "2h 30m", videoId: "eIrMbAQSU34" },
        { id: "j2", title: "Java OOP Concepts", duration: "1h 45m", videoId: "6T_HgnjoYwM" },
        { id: "j3", title: "Java Collections Framework", duration: "1h 10m", videoId: "GdAon80-0KA" },
        { id: "j4", title: "Java Exception Handling", duration: "45m", videoId: "1XAfapkBQjk" },
        { id: "j5", title: "Java Multithreading", duration: "1h 20m", videoId: "r_MbozD32eo" }
      ],
      tags: ["java","oop","programming","backend"]
    },
    {
      id: 2, title: "Python for Beginners", category: "Technical", difficulty: 1,
      instructor: "freeCodeCamp", rating: 4.9, students: 21000, duration: "4h 20m",
      thumbnail: "🐍", color: "#3776ab",
      description: "Complete Python bootcamp — learn Python from scratch including data structures, functions, OOP, and file handling.",
      lessons: [
        { id: "p1", title: "Python Full Course for Beginners", duration: "4h 20m", videoId: "_uQrJ0TkZlc" },
        { id: "p2", title: "Python Functions & Modules", duration: "1h 10m", videoId: "9Os0o3wzS_I" },
        { id: "p3", title: "Python Lists, Tuples & Dictionaries", duration: "55m", videoId: "W8KRzm-HUcc" },
        { id: "p4", title: "Python File Handling", duration: "40m", videoId: "DmHSwTiD5Tk" },
        { id: "p5", title: "Python OOP Full Course", duration: "2h 10m", videoId: "JeznW_7DlB0" }
      ],
      tags: ["python","scripting","beginner","programming"]
    },
    {
      id: 3, title: "Data Structures & Algorithms", category: "Technical", difficulty: 3,
      instructor: "Abdul Bari", rating: 4.7, students: 8900, duration: "18h 45m",
      thumbnail: "🌳", color: "#00c896",
      description: "Deep dive into arrays, linked lists, trees, graphs, sorting algorithms and dynamic programming for coding interviews.",
      lessons: [
        { id: "d1", title: "DSA Full Course - Arrays & Sorting", duration: "3h", videoId: "RBSGKlAvoiM" },
        { id: "d2", title: "Linked Lists Complete Guide", duration: "2h", videoId: "njTh_OwMljA" },
        { id: "d3", title: "Stacks and Queues", duration: "1h 30m", videoId: "wjI1WNcIntg" },
        { id: "d4", title: "Binary Trees & BST", duration: "2h 30m", videoId: "fAAZixBzIAI" },
        { id: "d5", title: "Graph Algorithms BFS & DFS", duration: "2h", videoId: "tWVWeAqZ0WU" }
      ],
      tags: ["dsa","algorithms","competitive","interviews"]
    },
    {
      id: 4, title: "Aptitude & Reasoning", category: "Aptitude", difficulty: 1,
      instructor: "CareerRide", rating: 4.6, students: 32000, duration: "8h 20m",
      thumbnail: "🧠", color: "#9b59b6",
      description: "Quantitative aptitude and logical reasoning mastery for placement and competitive exams. Covers all key topics with shortcuts.",
      lessons: [
        { id: "a1", title: "Quantitative Aptitude - Number System", duration: "1h", videoId: "KQ1xZJtGNfA" },
        { id: "a2", title: "Percentage, Profit & Loss", duration: "1h 15m", videoId: "TsLnNnqQiJE" },
        { id: "a3", title: "Time Work & Distance Speed", duration: "1h 20m", videoId: "vFWydm-Nono" },
        { id: "a4", title: "Logical Reasoning Tricks", duration: "1h 30m", videoId: "4yAqCFiH_IA" },
        { id: "a5", title: "Data Interpretation Basics", duration: "1h", videoId: "Ey7pGXvUPbI" }
      ],
      tags: ["aptitude","reasoning","placement","quant"]
    },
    {
      id: 5, title: "Mathematics Essentials", category: "Academic", difficulty: 2,
      instructor: "3Blue1Brown", rating: 4.5, students: 15600, duration: "14h 10m",
      thumbnail: "📐", color: "#e74c3c",
      description: "Complete mathematics covering algebra, calculus, probability and statistics with visual explanations.",
      lessons: [
        { id: "m1", title: "Essence of Algebra", duration: "1h 10m", videoId: "NybHckSEQBI" },
        { id: "m2", title: "Probability Explained", duration: "55m", videoId: "uzkc-qNVoOk" },
        { id: "m3", title: "Statistics Full Course", duration: "2h", videoId: "xxpc-HPKN28" },
        { id: "m4", title: "Essence of Calculus", duration: "3h", videoId: "WUvTyaaNkzM" },
        { id: "m5", title: "Linear Algebra - Matrices & Vectors", duration: "3h", videoId: "fNk_zzaMoSs" }
      ],
      tags: ["math","algebra","calculus","statistics"]
    },
    {
      id: 6, title: "Interview Preparation", category: "Placement", difficulty: 2,
      instructor: "Tech With Tim", rating: 4.9, students: 41000, duration: "9h 50m",
      thumbnail: "💼", color: "#f39c12",
      description: "Crack technical and HR interviews — coding challenges, system design basics, behavioral questions and resume tips.",
      lessons: [
        { id: "i1", title: "How to Prepare for Coding Interviews", duration: "45m", videoId: "lDTKnzrX6qU" },
        { id: "i2", title: "Top 10 Algorithms for Interviews", duration: "1h 30m", videoId: "BgLTDT03QtU" },
        { id: "i3", title: "System Design Interview Crash Course", duration: "1h", videoId: "FSR1s2b-l_I" },
        { id: "i4", title: "HR Interview Questions & Answers", duration: "55m", videoId: "KiKG5d7Ccpc" },
        { id: "i5", title: "Resume Building for Developers", duration: "40m", videoId: "y8YH0Qbu5h4" }
      ],
      tags: ["interview","placement","career","hr"]
    }
  ],

  quizzes: {
    1: [
      { id:"q1_1", question:"Which keyword defines a class in Java?", options:["define","class","struct","object"], correct:"class" },
      { id:"q1_2", question:"Default value of int in Java?", options:["null","undefined","0","-1"], correct:"0" },
      { id:"q1_3", question:"Which is NOT a Java primitive type?", options:["int","boolean","String","double"], correct:"String" },
      { id:"q1_4", question:"JVM stands for?", options:["Java Virtual Machine","Java Variable Memory","Just Virtual Mode","Java Visual Manager"], correct:"Java Virtual Machine" },
      { id:"q1_5", question:"Entry point of a Java program?", options:["start()","run()","main()","init()"], correct:"main()" },
      { id:"q1_6", question:"What is inheritance in Java?", options:["Copying code","One class acquiring properties of another","Hiding data","Overloading methods"], correct:"One class acquiring properties of another" },
      { id:"q1_7", question:"Which interface does ArrayList implement?", options:["Set","Map","List","Queue"], correct:"List" },
      { id:"q1_8", question:"Polymorphism means?", options:["One form","Many forms","No form","Static form"], correct:"Many forms" },
      { id:"q1_9", question:"Which keyword prevents method overriding?", options:["static","final","private","abstract"], correct:"final" },
      { id:"q1_10", question:"What is a constructor?", options:["Method to destroy objects","Special method to initialize objects","A loop","An interface"], correct:"Special method to initialize objects" }
    ],
    2: [
      { id:"q2_1", question:"How to define a function in Python?", options:["function myFunc():","def myFunc():","func myFunc():","define myFunc():"], correct:"def myFunc():" },
      { id:"q2_2", question:"What data type is [1,2,3] in Python?", options:["tuple","set","list","array"], correct:"list" },
      { id:"q2_3", question:"Loop keyword in Python?", options:["loop","repeat","for","iterate"], correct:"for" },
      { id:"q2_4", question:"Output of type(3.14)?", options:["int","float","double","number"], correct:"float" },
      { id:"q2_5", question:"How to write a comment in Python?", options:["// comment","/* comment */","# comment","-- comment"], correct:"# comment" },
      { id:"q2_6", question:"What does len() do?", options:["Converts to length","Returns number of elements","Adds elements","Deletes elements"], correct:"Returns number of elements" },
      { id:"q2_7", question:"Which is a Python tuple?", options:["[1,2,3]","{1,2,3}","(1,2,3)","<1,2,3>"], correct:"(1,2,3)" },
      { id:"q2_8", question:"What is None in Python?", options:["0","False","Null value","Empty string"], correct:"Null value" },
      { id:"q2_9", question:"Method to add to end of list?", options:["add()","push()","append()","insert()"], correct:"append()" },
      { id:"q2_10", question:"A lambda function is?", options:["A long function","A named class","An anonymous function","A module"], correct:"An anonymous function" }
    ],
    3: [
      { id:"q3_1", question:"Time complexity of binary search?", options:["O(n)","O(n²)","O(log n)","O(1)"], correct:"O(log n)" },
      { id:"q3_2", question:"Which data structure uses LIFO?", options:["Queue","Stack","Tree","Graph"], correct:"Stack" },
      { id:"q3_3", question:"Worst case of bubble sort?", options:["O(n)","O(log n)","O(n log n)","O(n²)"], correct:"O(n²)" },
      { id:"q3_4", question:"In a BST, smallest element is at?", options:["Root","Rightmost leaf","Leftmost leaf","Any node"], correct:"Leftmost leaf" },
      { id:"q3_5", question:"Which traversal visits root first?", options:["Inorder","Postorder","Preorder","Levelorder"], correct:"Preorder" },
      { id:"q3_6", question:"Queue uses?", options:["LIFO","FIFO","Random","Priority"], correct:"FIFO" },
      { id:"q3_7", question:"Time complexity of merge sort?", options:["O(n²)","O(n)","O(n log n)","O(log n)"], correct:"O(n log n)" },
      { id:"q3_8", question:"Which is NOT a graph traversal?", options:["BFS","DFS","Inorder","Topological sort"], correct:"Inorder" },
      { id:"q3_9", question:"Hash collision means?", options:["Hash table is full","Two keys map to same index","Hash function error","Sorted hash"], correct:"Two keys map to same index" },
      { id:"q3_10", question:"Dynamic programming solves by?", options:["Recursion only","Greedy approach","Breaking into overlapping subproblems","Brute force"], correct:"Breaking into overlapping subproblems" }
    ],
    4: [
      { id:"q4_1", question:"25% of 200 is?", options:["25","50","75","100"], correct:"50" },
      { id:"q4_2", question:"A does work in 5 days, B in 10. Together they finish in?", options:["3 days","3.33 days","4 days","7.5 days"], correct:"3.33 days" },
      { id:"q4_3", question:"LCM of 12 and 18?", options:["6","36","72","216"], correct:"36" },
      { id:"q4_4", question:"Train 150m long passes pole in 15s. Speed km/h?", options:["36","54","72","90"], correct:"36" },
      { id:"q4_5", question:"SI for Rs 1000 at 10% for 2 years?", options:["Rs 100","Rs 200","Rs 210","Rs 150"], correct:"Rs 200" },
      { id:"q4_6", question:"Next: 2, 6, 12, 20, ?", options:["28","30","36","42"], correct:"30" },
      { id:"q4_7", question:"If 6x = 36, x = ?", options:["4","5","6","7"], correct:"6" },
      { id:"q4_8", question:"Average of 3, 7, 9, 13, 18?", options:["9","10","11","12"], correct:"10" },
      { id:"q4_9", question:"Profit% if CP=80, SP=100?", options:["20%","25%","30%","15%"], correct:"25%" },
      { id:"q4_10", question:"Largest fraction?", options:["2/3","3/4","4/5","5/6"], correct:"5/6" }
    ],
    5: [
      { id:"q5_1", question:"Derivative of x²?", options:["x","2x","2","x²"], correct:"2x" },
      { id:"q5_2", question:"Solve: 2x + 5 = 15", options:["x=4","x=5","x=6","x=10"], correct:"x=5" },
      { id:"q5_3", question:"Probability of heads in coin flip?", options:["1/4","1/3","1/2","3/4"], correct:"1/2" },
      { id:"q5_4", question:"Mean of 4, 8, 6, 10, 12?", options:["7","8","9","10"], correct:"8" },
      { id:"q5_5", question:"Area of circle with radius 7?", options:["154","144","49π","22π"], correct:"49π" },
      { id:"q5_6", question:"log₁₀(1000) = ?", options:["2","3","4","10"], correct:"3" },
      { id:"q5_7", question:"If matrix A is 2×3, B must be ? for A×B", options:["2×2","3×2","2×3","3×3"], correct:"3×2" },
      { id:"q5_8", question:"Variance of [2,4,4,4,5,5,7,9]?", options:["2","4","6","8"], correct:"4" },
      { id:"q5_9", question:"∫x dx = ?", options:["x","x²","x²/2 + C","2x"], correct:"x²/2 + C" },
      { id:"q5_10", question:"HCF of 36 and 48?", options:["6","12","18","24"], correct:"12" }
    ],
    6: [
      { id:"q6_1", question:"Time complexity of array index access?", options:["O(n)","O(log n)","O(1)","O(n²)"], correct:"O(1)" },
      { id:"q6_2", question:"REST stands for?", options:["Random Execute Standard","Representational State Transfer","Remote Server Test","None"], correct:"Representational State Transfer" },
      { id:"q6_3", question:"SOLID refers to?", options:["Sorting technique","5 OOP design principles","Security model","Algorithm"], correct:"5 OOP design principles" },
      { id:"q6_4", question:"SQL stands for?", options:["Structured Query Language","Simple Query List","Sequential Queue Logic","None"], correct:"Structured Query Language" },
      { id:"q6_5", question:"Which HTTP method creates data?", options:["GET","PUT","POST","DELETE"], correct:"POST" },
      { id:"q6_6", question:"Deadlock means?", options:["Infinite loop","Two threads blocking each other","Memory overflow","CPU crash"], correct:"Two threads blocking each other" },
      { id:"q6_7", question:"Agile development is?", options:["Waterfall model","Iterative development approach","Testing method","Database design"], correct:"Iterative development approach" },
      { id:"q6_8", question:"Foreign key purpose?", options:["Primary identifier","Links two tables","Index column","Unique constraint"], correct:"Links two tables" },
      { id:"q6_9", question:"Encapsulation means?", options:["Inheritance","Hiding data and methods in a class","Method overriding","Abstraction"], correct:"Hiding data and methods in a class" },
      { id:"q6_10", question:"README file purpose?", options:["Configuration","Project documentation","Source code","Database schema"], correct:"Project documentation" }
    ]
  },

  leaderboard: [
    { name:"Rahul Sharma", score:95, badge:"🥇" },
    { name:"Priya Nair", score:92, badge:"🥈" },
    { name:"Amit Kumar", score:89, badge:"🥉" },
    { name:"Sneha Patel", score:85, badge:"⭐" },
    { name:"Rohan Singh", score:82, badge:"⭐" },
    { name:"Divya Menon", score:78, badge:"⭐" },
    { name:"Karan Mehta", score:76, badge:"⭐" },
    { name:"Ananya Rao", score:74, badge:"⭐" }
  ]
};

// ─── DSA ENGINE ───
const DSAEngine = {
  trie: new Trie(),
  bst: new CourseBST(),
  heap: new MinHeap(),
  graph: new LearningGraph(),
  stack: new LearningStack(),
  queue: new QuizQueue(),
  answerMap: new QuizAnswerMap(),
  lessonList: new LessonLinkedList(),

  init() {
    LS_DATA.courses.forEach(c => {
      this.trie.insert(c.title, c);
      c.tags.forEach(t => this.trie.insert(t, c));
      this.bst.insert(c);
      for (let i = 0; i < c.lessons.length - 1; i++)
        this.graph.addEdge(c.lessons[i].id, c.lessons[i+1].id);
    });
  },

  searchCourses(q) {
    if (!q || q.length < 1) return LS_DATA.courses;
    const hits = this.trie.search(q);
    const seen = new Set(), res = [];
    hits.forEach(h => { if (h.course && !seen.has(h.course.id)) { seen.add(h.course.id); res.push(h.course); } });
    if (!res.length) return LS_DATA.courses.filter(c => c.title.toLowerCase().includes(q.toLowerCase()) || c.category.toLowerCase().includes(q.toLowerCase()));
    return res;
  },

  getByDifficulty(level) {
    return level === 'all' ? this.bst.inOrder() : this.bst.searchByDifficulty(parseInt(level));
  },

  updateRecommendations(scores) {
    this.heap = new MinHeap();
    Object.entries(scores).forEach(([id, score]) => {
      const c = LS_DATA.courses.find(c => c.id === parseInt(id));
      if (c) this.heap.push({ score, course: c });
    });
  },

  getRecommendations(k = 3) { return this.heap.getRecommendations(k); },

  getSortedLeaderboard(data) { return mergeSort(data, 'score'); },

  loadQuiz(courseId) {
    this.queue = new QuizQueue();
    this.answerMap.clear();
    (LS_DATA.quizzes[courseId] || []).forEach(q => this.queue.enqueue(q));
    return this.queue;
  },

  submitAnswer(qId, ans) { this.answerMap.set(qId, ans); },
  evaluateQuiz(courseId) { return this.answerMap.evaluate(LS_DATA.quizzes[courseId] || []); },

  pushLesson(l) { this.stack.push(l); },
  getLastLesson() { return this.stack.peek(); },
  calculateStreak: calculateStreak,
  getWeeklyActivity: getWeeklyActivity
};

DSAEngine.init();
window.DSAEngine = DSAEngine;
window.LS_DATA = LS_DATA;
window.mergeSort = mergeSort;
window.binarySearch = binarySearch;