// ============================================================
// LearnSphere — app.js  (all bugs fixed)
// ============================================================

// ── AUTH GUARD ──
(function(){
  var u = sessionStorage.getItem('ls_user');
  if(!u){ window.location.href='auth.html'; return; }
})();

// ── STATE ──
var _raw = JSON.parse(sessionStorage.getItem('ls_user') || '{}');
var State = {
  user:      _raw,
  enrolled:  _raw.enrolled   || [],
  progress:  _raw.progress   || {},
  scores:    _raw.quizScores || {},
  activity:  _raw.activityDates || [],
  curCourse: null,
  curLesson: null,
  activeLessonList: null,
  quiz: { courseId:null, answers:{}, timer:null, timeLeft:600 },
  feedback: {},
  instCourses: []
};

function saveState(){
  var updated = Object.assign({}, State.user, {
    enrolled: State.enrolled,
    progress: State.progress,
    quizScores: State.scores,
    activityDates: State.activity
  });
  sessionStorage.setItem('ls_user', JSON.stringify(updated));
  var users = JSON.parse(localStorage.getItem('ls_users') || '[]');
  var idx = users.findIndex(function(u){ return u.id === State.user.id; });
  if(idx >= 0){ users[idx] = updated; localStorage.setItem('ls_users', JSON.stringify(users)); }
}

function recordActivity(){
  var today = new Date().toISOString().split('T')[0];
  if(!State.activity.includes(today)){ State.activity.push(today); saveState(); }
}

// ── BOOT ──
document.addEventListener('DOMContentLoaded', function(){
  buildSidebar();
  buildTopbar();
  recordActivity();
  DSAEngine.updateRecommendations(State.scores);
  var startPage = State.user.role === 'instructor' ? 'inst-dashboard' : 'dashboard';
  go(startPage);
});

// ── SIDEBAR ──
function buildSidebar(){
  var isInst = State.user.role === 'instructor';
  var initials = (State.user.name||'U').split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase();
  var nav = isInst ? [
    {icon:'🏠',label:'Dashboard',page:'inst-dashboard'},
    {icon:'📚',label:'My Courses',page:'inst-courses'},
    {icon:'🧠',label:'Quizzes',page:'inst-quiz'},
    {icon:'👥',label:'Students',page:'inst-students'},
    {icon:'🏆',label:'Leaderboard',page:'leaderboard'}
  ] : [
    {icon:'🏠',label:'Dashboard',page:'dashboard'},
    {icon:'📚',label:'Browse Courses',page:'courses'},
    {icon:'🎯',label:'My Learning',page:'my-courses',badge:State.enrolled.length||''},
    {icon:'🧠',label:'Quizzes',page:'quiz-select'},
    {icon:'🏆',label:'Leaderboard',page:'leaderboard'},
    {icon:'📈',label:'Progress',page:'progress'},
    {icon:'🎓',label:'Certificates',page:'certificates'},
    {icon:'⭐',label:'Feedback',page:'feedback'}
  ];

  var html = '<div class="sb-logo"><div class="sb-logo-ico">🎓</div><div class="sb-logo-txt">LearnSphere</div></div>';
  html += '<div class="sb-user"><div class="sb-avatar">'+initials+'</div><div class="sb-info"><div class="sb-name">'+escH(State.user.name||'User')+'</div><div class="sb-role">'+(isInst?'👨‍🏫 Instructor':'🎓 Student')+'</div></div></div>';
  html += '<nav class="sb-nav">';
  nav.forEach(function(n){
    html += '<div class="nav-item" data-page="'+n.page+'" onclick="go(\''+n.page+'\')"><span class="nav-icon">'+n.icon+'</span>'+escH(n.label);
    if(n.badge) html += '<span class="nav-badge">'+n.badge+'</span>';
    html += '</div>';
  });
  html += '<div class="nav-item" data-page="profile" onclick="go(\'profile\')"><span class="nav-icon">👤</span>Profile</div>';
  html += '</nav>';
  html += '<div class="sb-footer"><div class="nav-item" onclick="logout()" style="color:#ef4444"><span class="nav-icon">🚪</span>Logout</div></div>';
  document.getElementById('sidebar').innerHTML = html;
}

// ── TOPBAR ──
function buildTopbar(){
  var html = '<div class="tb-title" id="tb-title">Dashboard</div>';
  html += '<div class="search-wrap" id="srchwrap"><span style="color:var(--muted)">🔍</span><input type="text" placeholder="Search courses..." id="srchinput" oninput="doSearch(this.value)" autocomplete="off"/><div class="search-drop" id="srchdrop"></div></div>';
  html += '<div class="tb-actions"><div class="icon-btn" onclick="go(\'profile\')">👤</div></div>';
  document.getElementById('topbar').innerHTML = html;
  document.addEventListener('click', function(e){
    if(!e.target.closest('#srchwrap')) { var d=document.getElementById('srchdrop'); if(d) d.style.display='none'; }
  });
}

function doSearch(q){
  var drop = document.getElementById('srchdrop');
  if(!q || q.length < 2){ drop.style.display='none'; return; }
  var res = DSAEngine.searchCourses(q).slice(0,5);
  if(!res.length){ drop.style.display='none'; return; }
  drop.innerHTML = res.map(function(c){
    return '<div class="srch-item" onclick="openCourse('+c.id+')"><span>'+c.thumbnail+'</span><div><div style="font-weight:500;font-size:13px">'+escH(c.title)+'</div><div style="font-size:11px;color:var(--muted)">'+c.category+'</div></div></div>';
  }).join('');
  drop.style.display='block';
}

// ── NAVIGATION ──
var PAGE_TITLES = {
  'dashboard':'🏠 Dashboard','courses':'📚 Browse Courses','my-courses':'🎯 My Learning',
  'course-detail':'📖 Course Detail','lesson-view':'▶️ Lesson Player',
  'quiz-select':'🧠 Quizzes','quiz':'📝 Take Quiz','quiz-result':'🏆 Quiz Result',
  'leaderboard':'🏆 Leaderboard','progress':'📈 Progress','certificates':'🎓 Certificates',
  'feedback':'⭐ Feedback','profile':'👤 Profile',
  'inst-dashboard':'📊 Instructor Dashboard','inst-courses':'📚 Manage Courses',
  'inst-quiz':'🧠 Manage Quizzes','inst-students':'👥 Students'
};

function go(pageId){
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n){ n.classList.remove('active'); });
  var pg = document.getElementById('page-'+pageId);
  if(pg){ pg.classList.add('active'); }
  document.querySelectorAll('[data-page="'+pageId+'"]').forEach(function(n){ n.classList.add('active'); });
  var titleEl = document.getElementById('tb-title');
  if(titleEl) titleEl.textContent = PAGE_TITLES[pageId] || '📄 Page';
  var renders = {
    'dashboard': renderDashboard,
    'courses': renderCourses,
    'my-courses': renderMyCourses,
    'quiz-select': renderQuizSelect,
    'leaderboard': renderLeaderboard,
    'progress': renderProgress,
    'certificates': renderCerts,
    'feedback': renderFeedback,
    'profile': renderProfile,
    'inst-dashboard': renderInstDashboard,
    'inst-courses': renderInstCourses,
    'inst-quiz': renderInstQuiz,
    'inst-students': renderInstStudents
  };
  if(renders[pageId]) renders[pageId]();
}

// ── HELPERS ──
function escH(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function pct(courseId){ return State.progress[courseId] || 0; }
function enrolled(courseId){ return State.enrolled.includes(courseId); }

// ── COURSE CARD ──
function courseCard(c){
  var p = pct(c.id), e = enrolled(c.id);
  var diff = ['','🟢 Beginner','🟡 Intermediate','🔴 Advanced'][c.difficulty]||'All Levels';
  return '<div class="course-card" onclick="openCourse('+c.id+')">'
    +'<div class="c-thumb" style="background:linear-gradient(135deg,'+c.color+'33,'+c.color+'55)">'
    +'<span class="c-emoji">'+c.thumbnail+'</span>'
    +'<span class="c-badge">'+diff+'</span>'
    +'</div>'
    +'<div class="c-body">'
    +'<div class="c-cat">'+c.category+'</div>'
    +'<div class="c-title">'+escH(c.title)+'</div>'
    +'<div class="c-inst">👨‍🏫 '+escH(c.instructor)+'</div>'
    +'<div class="c-meta"><span class="c-rating">⭐ '+c.rating+'</span><span>👥 '+c.students.toLocaleString()+'</span><span>⏱️ '+c.duration+'</span></div>'
    +(e ? '<div class="prog-wrap"><div class="prog-fill" style="width:'+p+'%"></div></div><div class="prog-txt">'+p+'% complete</div>' : '')
    +'<button class="enroll-btn'+(e?' enrolled':'')+'" onclick="event.stopPropagation();'+(e?'openCourse('+c.id+')':'enrollCourse('+c.id+')')+'">'+
    (e ? '▶ Continue' : '+ Enroll Free')+'</button>'
    +'</div></div>';
}

// ── DASHBOARD ──
function renderDashboard(){
  var ec = LS_DATA.courses.filter(function(c){ return enrolled(c.id); });
  var scores = Object.values(State.scores);
  var avg = scores.length ? Math.round(scores.reduce(function(a,b){return a+b;},0)/scores.length) : 0;
  var streak = DSAEngine.calculateStreak(State.activity);
  var weekly = DSAEngine.getWeeklyActivity(State.activity);
  var recs = DSAEngine.getRecommendations(3);
  var completed = ec.filter(function(c){ return pct(c.id)>=100; }).length;

  var html = '<div class="stats-grid">'
    +'<div class="stat-card teal"><div class="s-icon">📚</div><div class="s-val">'+State.enrolled.length+'</div><div class="s-lbl">Enrolled Courses</div></div>'
    +'<div class="stat-card amber"><div class="s-icon">✅</div><div class="s-val">'+completed+'</div><div class="s-lbl">Completed</div></div>'
    +'<div class="stat-card purple"><div class="s-icon">🧠</div><div class="s-val">'+avg+'%</div><div class="s-lbl">Avg Quiz Score</div></div>'
    +'<div class="stat-card blue"><div class="s-icon">🔥</div><div class="s-val">'+streak+'</div><div class="s-lbl">Day Streak</div></div>'
    +'</div>';

  html += '<div class="two-col" style="margin-bottom:24px">';
  // Continue Learning
  html += '<div><div class="sec-hdr"><div><div class="sec-title">Continue Learning</div><div class="sec-sub">Pick up where you left off</div></div><button class="see-all" onclick="go(\'my-courses\')">View all</button></div>';
  if(!ec.length){
    html += '<div class="empty-state"><div class="ei">📭</div><h3>No courses yet</h3><p>Browse courses to start!</p><br><button class="btn-primary" onclick="go(\'courses\')">Browse Courses</button></div>';
  } else {
    ec.slice(0,3).forEach(function(c){
      var p = pct(c.id);
      html += '<div class="lb-item" style="cursor:pointer;margin-bottom:10px" onclick="openCourse('+c.id+')">'
        +'<span style="font-size:26px">'+c.thumbnail+'</span>'
        +'<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:14px;margin-bottom:4px">'+escH(c.title)+'</div>'
        +'<div class="prog-wrap"><div class="prog-fill" style="width:'+p+'%"></div></div>'
        +'<div style="font-size:11px;color:var(--muted);margin-top:3px">'+p+'% complete</div></div>'
        +'<span style="color:var(--teal)">▶</span></div>';
    });
  }
  html += '</div>';

  // Weekly Activity
  html += '<div><div class="sec-hdr"><div><div class="sec-title">Weekly Activity</div><div class="sec-sub">🔥 '+streak+' day streak</div></div></div>';
  html += '<div class="card-box"><div class="week-grid">';
  weekly.forEach(function(d){
    html += '<div class="day-cell"><div class="day-bar-wrap"><div class="day-bar'+(d.active?' active':'')+'"></div></div><div class="day-lbl">'+d.day+'</div></div>';
  });
  html += '</div><div style="text-align:center;margin-top:14px;font-family:\'Syne\',sans-serif;font-size:22px;font-weight:800;color:var(--amber)">🔥 '+streak+' Day'+(streak!==1?'s':'')+'</div></div></div>';
  html += '</div>'; // end two-col

  // Recommendations
  html += '<div class="sec-hdr"><div><div class="sec-title">🎯 Recommended for You</div><div class="sec-sub">Based on performance — Min-Heap DSA</div></div></div>';
  html += '<div class="courses-grid" style="margin-bottom:24px">';
  var recCourses = recs.length ? recs.map(function(r){return r.course;}) : LS_DATA.courses.slice(0,3);
  recCourses.forEach(function(c){ html += courseCard(c); });
  html += '</div>';

  // Quiz scores
  html += '<div class="sec-hdr"><div><div class="sec-title">📊 Quiz Performance</div></div></div>';
  html += '<div class="card-box">';
  LS_DATA.courses.forEach(function(c){
    var s = State.scores[c.id];
    var color = s>=80?'var(--green)':s>=60?'var(--amber)':s?'var(--red)':'var(--border2)';
    html += '<div class="skill-wrap"><div class="skill-hdr"><span>'+c.thumbnail+' '+escH(c.title)+'</span><span style="color:'+color+'">'+(s!==undefined?s+'%':'Not taken')+'</span></div>';
    html += '<div class="skill-track"><div class="skill-fill" style="width:'+(s||0)+'%;background:'+color+'"></div></div></div>';
  });
  html += '</div>';

  document.getElementById('page-dashboard').innerHTML = html;
}

// ── COURSES ──
function renderCourses(filter){
  filter = filter || 'all';
  var list = filter==='all' ? DSAEngine.bst.inOrder() : DSAEngine.getByDifficulty(filter);
  var html = '<div class="sec-hdr"><div><div class="sec-title">All Courses</div><div class="sec-sub">Sorted by difficulty using BST</div></div></div>';
  html += '<div class="filter-bar">';
  [{v:'all',l:'All'},{v:1,l:'🟢 Beginner'},{v:2,l:'🟡 Intermediate'},{v:3,l:'🔴 Advanced'}].forEach(function(f){
    html += '<button class="chip'+(filter==f.v?' on':'')+'" onclick="renderCourses(\''+f.v+'\');document.querySelectorAll(\'.chip\').forEach(function(c){c.classList.remove(\'on\')});this.classList.add(\'on\')">'+f.l+'</button>';
  });
  html += '<button class="chip" onclick="sortByRating()">⭐ Top Rated</button>';
  html += '</div>';
  html += '<div class="courses-grid" id="cg">';
  list.forEach(function(c){ html += courseCard(c); });
  html += '</div>';
  document.getElementById('page-courses').innerHTML = html;
}

function sortByRating(){
  var sorted = mergeSort(LS_DATA.courses.slice(),'rating');
  var cg = document.getElementById('cg');
  if(cg){ cg.innerHTML = sorted.map(function(c){return courseCard(c);}).join(''); }
}

// ── MY COURSES ──
function renderMyCourses(){
  var list = LS_DATA.courses.filter(function(c){ return enrolled(c.id); });
  var html = '<div class="sec-hdr"><div><div class="sec-title">My Learning</div></div></div>';
  if(!list.length){
    html += '<div class="empty-state"><div class="ei">📭</div><h3>No enrolled courses</h3><p>Browse our catalog!</p><br><button class="btn-primary" onclick="go(\'courses\')">Browse Courses</button></div>';
  } else {
    html += '<div class="courses-grid">'+list.map(function(c){return courseCard(c);}).join('')+'</div>';
  }
  document.getElementById('page-my-courses').innerHTML = html;
}

// ── ENROLL ──
function enrollCourse(courseId){
  courseId = parseInt(courseId);
  if(!enrolled(courseId)){ State.enrolled.push(courseId); State.progress[courseId]=0; saveState(); buildSidebar(); }
  showToast('🎉 Enrolled!','ok');
  openCourse(courseId);
}

// ── COURSE DETAIL ──
function openCourse(courseId){
  courseId = parseInt(courseId);
  var c = LS_DATA.courses.find(function(x){return x.id===courseId;});
  if(!c) return;
  State.curCourse = c;
  State.activeLessonList = new LessonLinkedList().fromArray(c.lessons);
  var e = enrolled(courseId), p = pct(courseId);
  var diff = ['','Beginner','Intermediate','Advanced'][c.difficulty]||'';

  var html = '<div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">'
    +'<button class="btn-outline" onclick="go(\'courses\')">← Back</button>'
    +'<span style="color:var(--muted);font-size:14px">'+c.category+'</span></div>';

  html += '<div class="two-col">'
    +'<div>'
    +'<div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">'
    +'<span style="font-size:52px">'+c.thumbnail+'</span>'
    +'<div><div class="sec-title">'+escH(c.title)+'</div><div style="color:var(--muted);font-size:14px;margin-top:4px">by '+escH(c.instructor)+'</div></div></div>'
    +'<p style="color:var(--text2);font-size:15px;line-height:1.7;margin-bottom:18px">'+escH(c.description)+'</p>'
    +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">'
    +'<span class="chip on">⭐ '+c.rating+'</span>'
    +'<span class="chip on">👥 '+c.students.toLocaleString()+'</span>'
    +'<span class="chip on">⏱️ '+c.duration+'</span>'
    +'<span class="chip on">📋 '+c.lessons.length+' lessons</span>'
    +'</div>';

  if(e){
    html += '<div class="card-box" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><span style="font-weight:600">Progress</span><span style="color:var(--teal)">'+p+'%</span></div>'
      +'<div class="prog-wrap" style="height:8px"><div class="prog-fill" style="width:'+p+'%"></div></div></div>'
      +'<div style="display:flex;gap:10px"><button class="btn-primary" onclick="openLesson('+c.id+',\''+c.lessons[0].id+'\')">▶ Start Learning</button>'
      +'<button class="btn-outline" onclick="startQuiz('+c.id+')">📝 Take Quiz</button></div>';
  } else {
    html += '<button class="btn-primary" onclick="enrollCourse('+c.id+')">+ Enroll Free</button>';
  }

  html += '</div>'; // end left col

  // Lessons list
  html += '<div class="card-box" style="padding:0;overflow:hidden"><div style="padding:16px;border-bottom:1px solid var(--border);font-family:\'Syne\',sans-serif;font-weight:700">📋 Lessons</div>';
  c.lessons.forEach(function(l,i){
    var done = e && p >= Math.round(((i+1)/c.lessons.length)*100);
    html += '<div class="lesson-item'+(done?' done':'')+'" onclick="'+(e?'openLesson('+c.id+',\''+l.id+'\')':'')+'"><span class="l-ico">'+(done?'✅':'▶️')+'</span><span class="l-ttl">'+(i+1)+'. '+escH(l.title)+'</span><span class="l-dur">'+l.duration+'</span></div>';
  });
  html += '</div></div>'; // end two-col

  document.getElementById('page-course-detail').innerHTML = html;
  go('course-detail');
}

// ── LESSON ──
function openLesson(courseId, lessonId){
  courseId = parseInt(courseId);
  var c = LS_DATA.courses.find(function(x){return x.id===courseId;});
  var l = c && c.lessons.find(function(x){return x.id===lessonId;});
  if(!c || !l) return;
  State.curCourse = c; State.curLesson = l;
  DSAEngine.pushLesson(l);
  var idx = c.lessons.indexOf(l);
  var next = c.lessons[idx+1];
  var currentNode = State.activeLessonList.find(lessonId);
  var next = currentNode.next ? currentNode.next.data : null; // Pointer navigation
  var prev = currentNode.prev ? currentNode.prev.data : null; // Pointer navigation
  

  var html = '<div style="display:flex;align-items:center;gap:10px;margin-bottom:18px"><button class="btn-outline" onclick="openCourse('+c.id+')">← Back</button></div>';
  html += '<div class="lesson-layout">';

  // Video
  // Video
  html += '<div><div class="video-wrap"><iframe src="https://www.youtube-nocookie.com/embed/'+l.videoId+'?rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>';
  html += '<div class="card-box" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center">'
    +'<div><div class="sec-title" style="font-size:16px">'+escH(l.title)+'</div><div style="color:var(--muted);font-size:13px;margin-top:3px">'+escH(c.title)+' • '+l.duration+'</div></div>'
    +'<button class="btn-primary" onclick="markDone('+c.id+',\''+l.id+'\')">✓ Mark Complete</button></div>';

  if(next){
    html += '<div style="border-top:1px solid var(--border);margin-top:12px;padding-top:12px"><div style="font-size:12px;color:var(--muted);margin-bottom:8px">Next (Graph DSA learning path):</div>'
      +'<div class="nav-item" style="margin:0" onclick="openLesson('+c.id+',\''+next.id+'\')"><span>▶️</span>'+escH(next.title)+'<span style="margin-left:auto;color:var(--teal)">→</span></div></div>';
  } else {
    html += '<div style="border-top:1px solid var(--border);margin-top:12px;padding-top:12px;text-align:center">'
      +'<div style="color:var(--teal);font-weight:600;margin-bottom:8px">🎉 Last lesson! Take the quiz?</div>'
      +'<button class="btn-primary" onclick="startQuiz('+c.id+')">📝 Take Quiz</button></div>';
  }
  html += '</div></div>'; // end left

  // Lesson list panel
  html += '<div class="lesson-panel"><div class="lesson-panel-hdr">Course Content</div>';
  c.lessons.forEach(function(ll,i){
    var done = pct(c.id) >= Math.round(((i+1)/c.lessons.length)*100);
    html += '<div class="lesson-item'+(ll.id===lessonId?' cur':'')+(done?' done':'')+'" onclick="openLesson('+c.id+',\''+ll.id+'\')">'
      +'<span class="l-ico">'+(ll.id===lessonId?'▶':done?'✅':'○')+'</span>'
      +'<span class="l-ttl">'+escH(ll.title)+'</span>'
      +'<span class="l-dur">'+ll.duration+'</span></div>';
  });
  html += '</div></div>'; // end lesson-layout

  document.getElementById('page-lesson-view').innerHTML = html;
  go('lesson-view');
}

function markDone(courseId, lessonId){
  courseId = parseInt(courseId);
  var c = LS_DATA.courses.find(function(x){return x.id===courseId;});
  var idx = c.lessons.findIndex(function(l){return l.id===lessonId;});
  var newP = Math.min(100, Math.round(((idx+1)/c.lessons.length)*100));
  State.progress[courseId] = Math.max(pct(courseId), newP);
  recordActivity(); saveState();
  showToast('✅ Lesson complete!','ok');
  if(newP===100) setTimeout(function(){ showToast('🎓 Course complete! Certificate earned!','info'); },1200);
}

// ── QUIZ ──
function renderQuizSelect(){
  var html = '<div class="sec-hdr"><div><div class="sec-title">🧠 Quiz Center</div><div class="sec-sub">10 questions • 10 minutes • Instant results (Queue DSA)</div></div></div>';
  html += '<div class="courses-grid">';
  LS_DATA.courses.forEach(function(c){
    var s = State.scores[c.id];
    var color = s>=80?'var(--green)':s>=60?'var(--amber)':'var(--red)';
    html += '<div class="course-card" onclick="startQuiz('+c.id+')">'
      +'<div class="c-thumb" style="background:linear-gradient(135deg,'+c.color+'33,'+c.color+'55)">'
      +'<span class="c-emoji">'+c.thumbnail+'</span>'
      +(s!==undefined?'<span class="c-badge" style="color:'+color+'">Last: '+s+'%</span>':'')
      +'</div><div class="c-body">'
      +'<div class="c-cat">'+c.category+'</div>'
      +'<div class="c-title">'+escH(c.title)+'</div>'
      +'<div class="c-meta"><span>📋 10 Questions</span><span>⏱️ 10 min</span></div>'
      +'<button class="enroll-btn">'+(s!==undefined?'🔄 Retake':'▶ Start Quiz')+'</button>'
      +'</div></div>';
  });
  html += '</div>';
  document.getElementById('page-quiz-select').innerHTML = html;
}

function startQuiz(courseId){
  courseId = parseInt(courseId);
  State.quiz = { courseId:courseId, answers:{}, timer:null, timeLeft:600 };
  DSAEngine.loadQuiz(courseId);
  go('quiz');
  renderQuizPage();
  startTimer();
}

function renderQuizPage(){
  var cId = State.quiz.courseId;
  var c = LS_DATA.courses.find(function(x){return x.id===cId;});
  var questions = LS_DATA.quizzes[cId] || [];
  var q = DSAEngine.queue.peek();
  if(!q){ submitQuiz(); return; }

  var answered = Object.keys(State.quiz.answers).length;
  var opts = ['A','B','C','D'];

  var html = '<div class="quiz-wrap">'
    +'<div class="quiz-hdr"><div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:8px">'+escH(c.title)+' Quiz</div>'
    +'<div class="q-dots">'+questions.map(function(qq,i){
      var ans = State.quiz.answers[qq.id];
      var cur = qq.id === q.id;
      return '<div class="q-dot'+(ans?' ans':'')+(cur?' cur':'')+'"></div>';
    }).join('')+'</div></div>'
    +'<div style="text-align:center"><div class="q-timer" id="q-timer">10:00</div><div style="font-size:11px;color:var(--muted)">'+answered+'/'+questions.length+' answered</div></div></div>'

    +'<div class="q-card">'
    +'<div class="q-num">Question '+(answered+1)+' of '+questions.length+'</div>'
    +'<div class="q-text">'+escH(q.question)+'</div>'
    +q.options.map(function(opt,i){
      var sel = State.quiz.answers[q.id] === opt;
      return '<button class="opt-btn'+(sel?' sel':'')+'" onclick="pickAns(\''+q.id+'\',\''+escH(opt)+'\',this)">'
        +'<span class="opt-ltr">'+opts[i]+'</span>'+escH(opt)+'</button>';
    }).join('')
    +'</div>'

    +'<div class="quiz-nav">'
    +'<button class="btn-outline" onclick="submitQuiz()" style="color:var(--amber)">⚡ Submit Now</button>'
    +'<button class="btn-primary" onclick="nextQ()">Next →</button>'
    +'</div></div>';

  document.getElementById('page-quiz').innerHTML = html;
}

function pickAns(qId, ans, btn){
  State.quiz.answers[qId] = ans;
  DSAEngine.submitAnswer(qId, ans);
  document.querySelectorAll('.opt-btn').forEach(function(b){ b.classList.remove('sel'); });
  btn.classList.add('sel');
}

function nextQ(){
  DSAEngine.queue.dequeue();
  renderQuizPage();
}

function startTimer(){
  clearInterval(State.quiz.timer);
  State.quiz.timeLeft = 600;
  State.quiz.timer = setInterval(function(){
    State.quiz.timeLeft--;
    var m = Math.floor(State.quiz.timeLeft/60);
    var s = State.quiz.timeLeft%60;
    var el = document.getElementById('q-timer');
    if(el){
      el.textContent = m+':'+(s<10?'0':'')+s;
      el.classList.toggle('warn', State.quiz.timeLeft < 60);
    }
    if(State.quiz.timeLeft <= 0){ clearInterval(State.quiz.timer); submitQuiz(); }
  }, 1000);
}

function submitQuiz(){
  clearInterval(State.quiz.timer);
  var cId = State.quiz.courseId;
  var result = DSAEngine.evaluateQuiz(cId);
  State.scores[cId] = result.score;
  DSAEngine.updateRecommendations(State.scores);
  recordActivity(); saveState();
  renderQuizResult(cId, result);
}

function renderQuizResult(cId, result){
  var c = LS_DATA.courses.find(function(x){return x.id===cId;});
  var grade = result.score>=90?'A+':result.score>=80?'A':result.score>=70?'B':result.score>=60?'C':'D';
  var msg = result.score>=80?'Excellent! 🎉':result.score>=60?'Good effort! 💪':'Keep studying! 📚';
  var clr = result.score>=80?'#22c55e':result.score>=60?'#f59e0b':'#ef4444';
  var r = 50, circ = 2*Math.PI*r;

  var html = '<div class="result-card">'
    +'<div style="font-size:48px;margin-bottom:8px">'+(result.score>=80?'🏆':result.score>=60?'⭐':'📚')+'</div>'
    +'<div style="font-size:14px;color:var(--muted);margin-bottom:8px">'+escH(c.title)+' — Quiz Result</div>'
    +'<svg width="130" height="130" viewBox="0 0 120 120" style="margin:12px auto;display:block">'
    +'<circle cx="60" cy="60" r="'+r+'" fill="none" stroke="var(--border)" stroke-width="8"/>'
    +'<circle cx="60" cy="60" r="'+r+'" fill="none" stroke="'+clr+'" stroke-width="8" stroke-linecap="round"'
    +' stroke-dasharray="'+circ+'" stroke-dashoffset="'+(circ*(1-result.score/100))+'"'
    +' transform="rotate(-90 60 60)" style="transition:stroke-dashoffset 1s ease"/>'
    +'<text x="60" y="54" text-anchor="middle" font-family="Syne,sans-serif" font-size="22" font-weight="800" fill="'+clr+'">'+result.score+'%</text>'
    +'<text x="60" y="70" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="12" fill="var(--muted)">'+grade+' Grade</text>'
    +'</svg>'
    +'<div style="color:var(--muted);font-size:15px;margin-bottom:20px">'+msg+'</div>'
    +'<div style="display:flex;justify-content:center;gap:32px;margin-bottom:24px">'
    +'<div style="text-align:center"><div style="font-family:Syne,sans-serif;font-size:26px;font-weight:800;color:#22c55e">'+result.correct+'</div><div style="font-size:12px;color:var(--muted)">Correct</div></div>'
    +'<div style="text-align:center"><div style="font-family:Syne,sans-serif;font-size:26px;font-weight:800;color:#ef4444">'+(result.total-result.correct)+'</div><div style="font-size:12px;color:var(--muted)">Wrong</div></div>'
    +'<div style="text-align:center"><div style="font-family:Syne,sans-serif;font-size:26px;font-weight:800">'+result.total+'</div><div style="font-size:12px;color:var(--muted)">Total</div></div>'
    +'</div>';

  html += '<div style="max-height:280px;overflow-y:auto;margin-bottom:20px;text-align:left">';
  result.details.forEach(function(d,i){
    html += '<div style="display:flex;gap:10px;padding:10px;background:var(--card2);border-radius:9px;margin-bottom:6px">'
      +'<span>'+(d.isCorrect?'✅':'❌')+'</span>'
      +'<div><div style="font-size:13px;font-weight:500;margin-bottom:3px">Q'+(i+1)+': '+escH(d.question)+'</div>'
      +'<div style="font-size:12px;color:var(--muted)">Your answer: <span style="color:'+(d.isCorrect?'#22c55e':'#ef4444')+'">'+escH(d.userAnswer||'Not answered')+'</span></div>'
      +(!d.isCorrect?'<div style="font-size:12px;color:#22c55e">Correct: '+escH(d.correct)+'</div>':'')
      +'</div></div>';
  });
  html += '</div>';

  html += '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
    +'<button class="btn-primary" onclick="startQuiz('+cId+')">🔄 Retake</button>'
    +'<button class="btn-outline" onclick="go(\'quiz-select\')">All Quizzes</button>'
    +'<button class="btn-outline" onclick="go(\'dashboard\')">🏠 Dashboard</button>'
    +'</div></div>';

  document.getElementById('page-quiz-result').innerHTML = html;
  go('quiz-result');
}

// ── LEADERBOARD ──
function renderLeaderboard(){
  var data = LS_DATA.leaderboard.slice();
  var avg = Object.values(State.scores).length
    ? Math.round(Object.values(State.scores).reduce(function(a,b){return a+b;},0)/Object.values(State.scores).length) : 0;
  if(avg>0 && !data.find(function(d){return d.name===State.user.name;})){
    data.push({name:State.user.name+' (You)', score:avg, badge:'🎯'});
  }
  var sorted = DSAEngine.getSortedLeaderboard(data);

  var html = '<div class="sec-hdr"><div><div class="sec-title">🏆 Leaderboard</div><div class="sec-sub">Sorted with Merge Sort DSA</div></div></div>';
  html += '<div style="max-width:640px;margin:0 auto">';
  html += '<div style="display:flex;gap:14px;margin-bottom:20px">';
  sorted.slice(0,3).forEach(function(s,i){
    html += '<div class="card-box" style="flex:1;text-align:center;'+(i===0?'border-color:rgba(255,215,0,.35)':'')+'"><div style="font-size:28px;margin-bottom:6px">'+['🥇','🥈','🥉'][i]+'</div><div style="font-family:Syne,sans-serif;font-weight:800;margin-bottom:4px">'+escH(s.name)+'</div><div style="font-size:20px;font-weight:800;color:var(--teal)">'+s.score+'%</div></div>';
  });
  html += '</div>';
  sorted.forEach(function(s,i){
    var isYou = s.name.includes('You');
    html += '<div class="lb-item" style="'+(isYou?'border-color:var(--teal);':'')+'margin-bottom:8px">'
      +'<div style="font-family:Syne,sans-serif;font-size:16px;font-weight:800;color:var(--muted);width:28px;text-align:center">#'+(i+1)+'</div>'
      +'<div class="sb-avatar" style="width:36px;height:36px;font-size:13px">'+s.name.split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase()+'</div>'
      +'<div style="flex:1;font-weight:500">'+escH(s.name)+'</div>'
      +'<div style="font-family:Syne,sans-serif;font-weight:800;color:var(--teal)">'+s.score+'%</div>'
      +'<div style="font-size:18px">'+s.badge+'</div></div>';
  });
  html += '</div>';
  document.getElementById('page-leaderboard').innerHTML = html;
}

// ── PROGRESS ──
function renderProgress(){
  var weekly = DSAEngine.getWeeklyActivity(State.activity);
  var streak = DSAEngine.calculateStreak(State.activity);

  var html = '<div class="sec-hdr"><div><div class="sec-title">📈 Progress</div></div></div>';
  html += '<div class="two-col" style="margin-bottom:24px">';

  html += '<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:16px">📚 Course Progress</div>';
  LS_DATA.courses.forEach(function(c){
    var p = pct(c.id), e = enrolled(c.id);
    html += '<div class="skill-wrap" '+(e?'':'style="opacity:.4"')+'>'
      +'<div class="skill-hdr"><span>'+c.thumbnail+' '+escH(c.title)+'</span><span style="color:var(--teal)">'+(e?p+'%':'Not enrolled')+'</span></div>'
      +'<div class="skill-track"><div class="skill-fill" style="width:'+p+'%;background:linear-gradient(90deg,var(--teal),var(--purple))"></div></div></div>';
  });
  html += '</div>';

  html += '<div><div class="card-box" style="margin-bottom:16px"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">🔥 Activity Streak</div>';
  html += '<div class="week-grid">';
  weekly.forEach(function(d){
    html += '<div class="day-cell"><div class="day-bar-wrap"><div class="day-bar'+(d.active?' active':'')+'"></div></div><div class="day-lbl">'+d.day+'</div></div>';
  });
  html += '</div><div style="text-align:center;margin-top:12px;font-family:Syne,sans-serif;font-size:20px;font-weight:800;color:var(--amber)">🔥 '+streak+' Day'+(streak!==1?'s':'')+'</div></div>';

  html += '<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">🧠 Quiz Scores</div>';
  var qkeys = Object.keys(State.scores);
  if(!qkeys.length){
    html += '<div style="color:var(--muted);font-size:14px">Take quizzes to see scores! <span style="color:var(--teal);cursor:pointer" onclick="go(\'quiz-select\')">Start →</span></div>';
  } else {
    qkeys.forEach(function(id){
      var c = LS_DATA.courses.find(function(x){return x.id===parseInt(id);});
      if(!c) return;
      var s = State.scores[id];
      var color = s>=80?'#22c55e':s>=60?'#f59e0b':'#ef4444';
      html += '<div class="skill-wrap"><div class="skill-hdr"><span>'+c.thumbnail+' '+escH(c.title)+'</span><span style="color:'+color+'">'+s+'%</span></div>'
        +'<div class="skill-track"><div class="skill-fill" style="width:'+s+'%;background:'+color+'"></div></div></div>';
    });
  }
  html += '</div></div></div>'; // end two-col

  // Recommendations
  html += '<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">🎯 Recommended Practice (Min-Heap — weakest first)</div>';
  var recs = DSAEngine.getRecommendations(3);
  if(!recs.length){
    html += '<div style="color:var(--muted)">Take quizzes to get personalized recommendations!</div>';
  } else {
    recs.forEach(function(r){
      html += '<div class="lb-item" style="margin-bottom:10px;cursor:pointer" onclick="startQuiz('+r.course.id+')">'
        +'<span style="font-size:26px">'+r.course.thumbnail+'</span>'
        +'<div style="flex:1"><div style="font-weight:600">'+escH(r.course.title)+'</div>'
        +'<div style="font-size:12px;color:#ef4444">Score: '+r.score+'% — Needs practice</div></div>'
        +'<button class="btn-outline" style="font-size:12px" onclick="event.stopPropagation();startQuiz('+r.course.id+')">Practice</button></div>';
    });
  }
  html += '</div>';
  document.getElementById('page-progress').innerHTML = html;
}

// ── CERTIFICATES ──
function renderCerts(){
  var done = LS_DATA.courses.filter(function(c){ return pct(c.id)>=100; });
  var html = '<div class="sec-hdr"><div><div class="sec-title">🎓 Certificates</div></div></div>';
  if(!done.length){
    html += '<div class="empty-state"><div class="ei">🎓</div><h3>No certificates yet</h3><p>Complete a course to earn your certificate!</p><br><button class="btn-primary" onclick="go(\'my-courses\')">My Courses</button></div>';
  } else {
    done.forEach(function(c){
      html += '<div class="cert-card"><div style="font-size:11px;font-weight:700;letter-spacing:.15em;color:var(--teal);text-transform:uppercase;margin-bottom:12px">Certificate of Completion</div>'
        +'<div style="font-size:40px;margin-bottom:10px">🏅</div>'
        +'<div style="font-family:Syne,sans-serif;font-size:28px;font-weight:800;margin-bottom:8px">This certifies that</div>'
        +'<div style="font-family:Syne,sans-serif;font-size:28px;font-weight:800;color:var(--teal)">'+escH(State.user.name)+'</div>'
        +'<div style="font-size:16px;color:var(--text2);margin:8px 0">has successfully completed</div>'
        +'<div style="font-size:22px;font-weight:700;color:var(--amber)">'+escH(c.title)+'</div>'
        +'<div style="font-size:13px;color:var(--muted);margin-top:8px">Instructor: '+escH(c.instructor)+' • LearnSphere Platform</div>'
        +'<div style="width:100px;height:2px;background:linear-gradient(90deg,var(--teal),var(--purple));margin:16px auto"></div>'
        +'<div style="font-size:12px;color:var(--muted)">Issued: '+new Date().toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'})+'</div>'
        +'</div>';
    });
  }
  document.getElementById('page-certificates').innerHTML = html;
}

// ── FEEDBACK ──
function renderFeedback(){
  var el = LS_DATA.courses.filter(function(c){ return enrolled(c.id); });
  var html = '<div class="sec-hdr"><div><div class="sec-title">⭐ Feedback</div></div></div>';
  html += '<div style="max-width:580px">';
  if(!el.length){
    html += '<div class="empty-state"><div class="ei">💬</div><h3>No enrolled courses</h3><p>Enroll in a course to give feedback!</p></div>';
  }
  el.forEach(function(c){
    var r = State.feedback[c.id] ? State.feedback[c.id].rating||0 : 0;
    html += '<div class="card-box" style="margin-bottom:16px">'
      +'<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px"><span style="font-size:30px">'+c.thumbnail+'</span><div><div style="font-weight:700">'+escH(c.title)+'</div><div style="font-size:12px;color:var(--muted)">'+escH(c.instructor)+'</div></div></div>'
      +'<div style="margin-bottom:12px"><div style="font-size:12px;color:var(--muted);margin-bottom:6px">Rate this course:</div>'
      +'<div style="display:flex;gap:6px" id="stars-'+c.id+'">';
    for(var i=1;i<=5;i++){
      html += '<span style="font-size:24px;cursor:pointer;filter:'+(i<=r?'none':'grayscale(1)')+';transition:.15s" onclick="rateCourse('+c.id+','+i+')">⭐</span>';
    }
    html += '</div></div>'
      +'<textarea id="fb-'+c.id+'" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-family:DM Sans,sans-serif;font-size:13px;outline:none;resize:vertical;min-height:70px" placeholder="Share your thoughts...">'+(State.feedback[c.id]?State.feedback[c.id].comment||'':'')+'</textarea>'
      +'<button class="btn-primary" style="margin-top:8px" onclick="submitFB('+c.id+')">Submit</button>'
      +'</div>';
  });
  html += '</div>';
  document.getElementById('page-feedback').innerHTML = html;
}

function rateCourse(id, rating){
  if(!State.feedback[id]) State.feedback[id]={};
  State.feedback[id].rating=rating;
  var wrap=document.getElementById('stars-'+id);
  if(wrap) wrap.querySelectorAll('span').forEach(function(s,i){ s.style.filter=i<rating?'none':'grayscale(1)'; });
}

function submitFB(id){
  if(!State.feedback[id]) State.feedback[id]={};
  var ta=document.getElementById('fb-'+id);
  if(ta) State.feedback[id].comment=ta.value;
  showToast('⭐ Feedback submitted! Thank you!','ok');
}

// ── PROFILE ──
function renderProfile(){
  var avg = Object.values(State.scores).length
    ? Math.round(Object.values(State.scores).reduce(function(a,b){return a+b;},0)/Object.values(State.scores).length) : 0;
  var streak = DSAEngine.calculateStreak(State.activity);
  var init = (State.user.name||'U').split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase();

  var html = '<div class="profile-hero">'
    +'<div class="sb-avatar" style="width:72px;height:72px;font-size:26px;border:3px solid var(--border2)">'+init+'</div>'
    +'<div><h2 style="font-family:Syne,sans-serif;font-size:22px;font-weight:800">'+escH(State.user.name)+'</h2>'
    +'<div style="color:var(--muted);font-size:14px">'+escH(State.user.email)+'</div>'
    +'<div style="color:var(--teal);font-size:13px;margin-top:3px">'+(State.user.role==='instructor'?'👨‍🏫 Instructor':'🎓 Student')+'</div>'
    +'<div style="color:var(--muted);font-size:12px;margin-top:2px">Member since '+(State.user.joinDate||'2025')+'</div>'
    +'</div></div>';

  html += '<div class="three-col" style="margin-bottom:24px">'
    +'<div class="stat-card teal"><div class="s-icon">📚</div><div class="s-val">'+State.enrolled.length+'</div><div class="s-lbl">Enrolled</div></div>'
    +'<div class="stat-card amber"><div class="s-icon">🧠</div><div class="s-val">'+avg+'%</div><div class="s-lbl">Avg Score</div></div>'
    +'<div class="stat-card blue"><div class="s-icon">🔥</div><div class="s-val">'+streak+'</div><div class="s-lbl">Streak</div></div>'
    +'</div>';

  html += '<div class="two-col">'
    +'<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">✏️ Edit Profile</div>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Full Name</label>'
    +'<input id="e-name" value="'+escH(State.user.name)+'" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-family:DM Sans,sans-serif;font-size:13px;outline:none;margin-bottom:10px" oninput=""/>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Email</label>'
    +'<input id="e-email" value="'+escH(State.user.email)+'" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-family:DM Sans,sans-serif;font-size:13px;outline:none;margin-bottom:10px"/>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">New Password (optional)</label>'
    +'<input type="password" id="e-pass" placeholder="Leave blank to keep" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-family:DM Sans,sans-serif;font-size:13px;outline:none;margin-bottom:14px"/>'
    +'<button class="btn-primary" onclick="saveProfile()">💾 Save</button></div>'

    +'<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">📊 History</div>';
  if(!State.enrolled.length){
    html += '<div style="color:var(--muted)">No activity yet.</div>';
  } else {
    State.enrolled.forEach(function(id){
      var c = LS_DATA.courses.find(function(x){return x.id===id;});
      if(!c) return;
      html += '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">'
        +'<span>'+c.thumbnail+'</span>'
        +'<div style="flex:1"><div style="font-size:13px;font-weight:500">'+escH(c.title)+'</div>'
        +'<div style="font-size:11px;color:var(--muted)">'+pct(id)+'% complete</div></div>'
        +(State.scores[id]!==undefined?'<span style="color:var(--teal);font-size:13px;font-weight:700">'+State.scores[id]+'%</span>':'')
        +'</div>';
    });
  }
  html += '</div></div>';
  document.getElementById('page-profile').innerHTML = html;
}

function saveProfile(){
  State.user.name = document.getElementById('e-name').value;
  State.user.email = document.getElementById('e-email').value;
  var p = document.getElementById('e-pass').value;
  if(p) State.user.password=p;
  saveState(); buildSidebar();
  showToast('✅ Profile saved!','ok');
}

// ── INSTRUCTOR ──
function renderInstDashboard(){
  var html = '<div class="sec-hdr"><div><div class="sec-title">📊 Instructor Dashboard</div><div class="sec-sub">Welcome, '+escH(State.user.name)+'</div></div></div>';
  html += '<div class="stats-grid">'
    +'<div class="stat-card teal"><div class="s-icon">👥</div><div class="s-val">1,240</div><div class="s-lbl">Students</div></div>'
    +'<div class="stat-card amber"><div class="s-icon">📚</div><div class="s-val">'+LS_DATA.courses.length+'</div><div class="s-lbl">Courses</div></div>'
    +'<div class="stat-card purple"><div class="s-icon">📝</div><div class="s-val">240</div><div class="s-lbl">Quizzes Taken</div></div>'
    +'<div class="stat-card blue"><div class="s-icon">⭐</div><div class="s-val">4.8</div><div class="s-lbl">Avg Rating</div></div>'
    +'</div>';
  html += '<div class="two-col">';
  html += '<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">🏆 Student Performance</div>';
  LS_DATA.leaderboard.forEach(function(s){
    html += '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border)">'
      +'<div class="sb-avatar" style="width:32px;height:32px;font-size:12px">'+s.name.split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase()+'</div>'
      +'<div style="flex:1;font-size:13px;font-weight:500">'+escH(s.name)+'</div>'
      +'<div class="skill-track" style="width:80px;margin-right:8px"><div class="skill-fill" style="width:'+s.score+'%;background:linear-gradient(90deg,var(--teal),var(--purple))"></div></div>'
      +'<span style="font-size:13px;font-weight:700;color:var(--teal)">'+s.score+'%</span></div>';
  });
  html += '</div>';
  html += '<div class="card-box"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">📈 Course Stats</div>';
  LS_DATA.courses.forEach(function(c){
    html += '<div class="skill-wrap"><div class="skill-hdr"><span>'+c.thumbnail+' '+escH(c.title)+'</span><span style="color:var(--muted)">'+c.students+'</span></div>'
      +'<div class="skill-track"><div class="skill-fill" style="width:'+Math.min(100,Math.round(c.students/45))+'%;background:linear-gradient(90deg,var(--teal),var(--purple))"></div></div></div>';
  });
  html += '</div></div>';
  document.getElementById('page-inst-dashboard').innerHTML = html;
}

function renderInstCourses(){
  var html = '<div class="sec-hdr"><div><div class="sec-title">📚 Manage Courses</div></div>'
    +'<button class="btn-primary" onclick="toggleAddCourse()">+ Add Course</button></div>';
  html += '<div id="add-course-form" style="display:none" class="card-box" style="margin-bottom:18px">'
    +'<div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">➕ New Course</div>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Title</label><input id="nc-title" placeholder="Course title" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;margin-bottom:10px"/>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Category</label>'
    +'<select id="nc-cat" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;margin-bottom:10px"><option>Technical</option><option>Aptitude</option><option>Academic</option><option>Placement</option></select>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Description</label><textarea id="nc-desc" placeholder="Description..." style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;resize:vertical;min-height:70px;margin-bottom:10px"></textarea>'
    +'<button class="btn-primary" onclick="addCourse()">Create Course</button>'
    +'</div>';
  html += '<div class="courses-grid">';
  LS_DATA.courses.forEach(function(c){ html += courseCard(c); });
  State.instCourses.forEach(function(c){
    html += '<div class="course-card"><div class="c-thumb" style="background:linear-gradient(135deg,#00d4b833,#8b5cf633)"><span class="c-emoji">📘</span></div>'
      +'<div class="c-body"><div class="c-cat">'+escH(c.category)+'</div><div class="c-title">'+escH(c.title)+'</div><div style="font-size:11px;color:var(--teal);margin-top:4px">✅ Your Course</div></div></div>';
  });
  html += '</div>';
  document.getElementById('page-inst-courses').innerHTML = html;
}

function toggleAddCourse(){
  var f=document.getElementById('add-course-form');
  if(f) f.style.display=f.style.display==='none'?'block':'none';
}

function addCourse(){
  var t=document.getElementById('nc-title');
  var cat=document.getElementById('nc-cat');
  var desc=document.getElementById('nc-desc');
  if(!t||!t.value.trim()){showToast('Enter a title','err');return;}
  State.instCourses.push({title:t.value,category:cat.value,description:desc.value});
  showToast('✅ Course created!','ok');
  renderInstCourses();
}

function renderInstQuiz(){
  var html = '<div class="sec-hdr"><div><div class="sec-title">🧠 Manage Quizzes</div></div>'
    +'<button class="btn-primary" onclick="toggleAddQ()">+ Add Question</button></div>';
  html += '<div id="add-q-form" style="display:none" class="card-box" style="margin-bottom:18px">'
    +'<div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:14px">➕ New Question</div>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Course</label>'
    +'<select id="nq-course" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;margin-bottom:10px">'
    +LS_DATA.courses.map(function(c){return '<option value="'+c.id+'">'+escH(c.title)+'</option>';}).join('')+'</select>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Question</label>'
    +'<textarea id="nq-q" placeholder="Question text..." style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;resize:vertical;min-height:60px;margin-bottom:10px"></textarea>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Options (comma separated)</label>'
    +'<input id="nq-opts" placeholder="Option A, Option B, Option C, Option D" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;margin-bottom:10px"/>'
    +'<label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Correct Answer (exact)</label>'
    +'<input id="nq-ans" placeholder="Option A" style="width:100%;padding:10px;background:var(--card2);border:1.5px solid var(--border);border-radius:9px;color:var(--text);font-size:13px;outline:none;margin-bottom:10px"/>'
    +'<button class="btn-primary" onclick="addQ()">Add Question</button>'
    +'</div>';
  LS_DATA.courses.forEach(function(c){
    var qs = LS_DATA.quizzes[c.id]||[];
    html += '<div class="card-box" style="margin-bottom:14px"><div style="font-family:Syne,sans-serif;font-weight:700;margin-bottom:10px">'+c.thumbnail+' '+escH(c.title)+' — '+qs.length+' questions</div>';
    qs.slice(0,3).forEach(function(q,i){
      html += '<div style="padding:8px;background:var(--card2);border-radius:8px;margin-bottom:5px;font-size:13px"><span style="color:var(--teal)">Q'+(i+1)+':</span> '+escH(q.question)+'</div>';
    });
    if(qs.length>3) html += '<div style="font-size:11px;color:var(--muted);margin-top:4px">+'+(qs.length-3)+'more</div>';
    html += '</div>';
  });
  document.getElementById('page-inst-quiz').innerHTML = html;
}

function toggleAddQ(){ var f=document.getElementById('add-q-form'); if(f) f.style.display=f.style.display==='none'?'block':'none'; }

function addQ(){
  var cId=parseInt(document.getElementById('nq-course').value);
  var q=document.getElementById('nq-q').value;
  var opts=(document.getElementById('nq-opts').value||'').split(',').map(function(s){return s.trim();}).filter(Boolean);
  var ans=document.getElementById('nq-ans').value.trim();
  if(!q||opts.length<2||!ans){showToast('Fill all fields','err');return;}
  if(!LS_DATA.quizzes[cId]) LS_DATA.quizzes[cId]=[];
  LS_DATA.quizzes[cId].push({id:'cq_'+Date.now(),question:q,options:opts,correct:ans});
  showToast('✅ Question added!','ok');
  renderInstQuiz();
}

function renderInstStudents(){
  var sorted = DSAEngine.getSortedLeaderboard(LS_DATA.leaderboard.slice());
  var html = '<div class="sec-hdr"><div><div class="sec-title">👥 Students</div><div class="sec-sub">Merge Sort — by score</div></div></div>';
  html += '<div style="max-width:660px">';
  sorted.forEach(function(s,i){
    html += '<div class="lb-item" style="margin-bottom:8px">'
      +'<div style="font-family:Syne,sans-serif;font-size:15px;font-weight:800;color:var(--muted);width:28px;text-align:center">#'+(i+1)+'</div>'
      +'<div class="sb-avatar" style="width:34px;height:34px;font-size:12px">'+s.name.split(' ').map(function(n){return n[0]||'';}).join('').slice(0,2).toUpperCase()+'</div>'
      +'<div style="flex:1;font-weight:500;font-size:14px">'+escH(s.name)+'</div>'
      +'<div class="skill-track" style="width:120px;margin-right:10px"><div class="skill-fill" style="width:'+s.score+'%;background:linear-gradient(90deg,var(--teal),var(--purple))"></div></div>'
      +'<span style="font-family:Syne,sans-serif;font-weight:800;color:var(--teal)">'+s.score+'%</span></div>';
  });
  html += '</div>';
  document.getElementById('page-inst-students').innerHTML = html;
}

// ── TOAST ──
function showToast(msg, type){
  var el=document.getElementById('globalToast');
  if(!el) return;
  document.getElementById('toast-msg').textContent=msg;
  document.getElementById('toast-ico').textContent=type==='ok'?'✅':type==='err'?'❌':'ℹ️';
  el.className='toast-global show '+(type||'info');
  setTimeout(function(){ el.classList.remove('show'); }, 3500);
}

// ── LOGOUT ──
function logout(){
  sessionStorage.removeItem('ls_user');
  window.location.href='auth.html';
}