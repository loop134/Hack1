/*
  Rural Classroom SPA - HTML/CSS/JS/Tailwind (CDN) only
  Storage: localStorage
  Note: All data and interactions are simulated client-side for demo.
*/

(function () {
  const LS_KEY = 'rural_classroom_state_v1';
  const UID = () => 'id_' + Math.random().toString(36).slice(2, 10);

  // --- App State ---
  const state = loadState() || seedInitialState();
  let session = { currentUserId: null, role: null };
  let currentViewName = 'login';

  // --- DOM Helpers ---
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function saveState() {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }
  function loadState() {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  function seedInitialState() {
    const adminUser = { id: 'admin', role: 'admin', name: 'System Admin', password: 'admin', avatar: avatarFor('admin') };
    const teachers = [
      { id: 'tch001', role: 'teacher', name: 'Alice Johnson', password: '123456', avatar: avatarFor('alice') },
      { id: 'tch002', role: 'teacher', name: 'Bob Singh', password: '123456', avatar: avatarFor('bob') },
    ];
    const students = [];
    const groups = [];
    // seed 30+ students across departments
    const depts = ['CSE', 'IT', 'ECE', 'EEE'];
    let stuCount = 0;
    for (let d of depts) {
      for (let i = 1; i <= 8; i++) { // 32 total
        const id = `stu${String(++stuCount).padStart(3, '0')}`;
        students.push({ id, role: 'student', name: `${d} Student ${i}`, password: '123456', dept: d, avatar: avatarFor(id) });
      }
      groups.push({ id: UID(), name: d, teacherId: 'tch001', studentIds: students.filter(s => s.dept === d).map(s => s.id) });
    }

    // Materials/resources by subject
    const subjects = ['Data Structures', 'Algorithms', 'Networks'];
    const materials = subjects.map((subj, idx) => ({
      id: UID(), type: 'material', subject: subj, title: `${subj} Notes ${idx + 1}`, files: [
        { name: `${subj}_intro.pdf`, url: sampleFileUrl('pdf') },
        { name: `${subj}_diagram.png`, url: sampleFileUrl('img') },
      ], createdBy: 'tch001'
    }));
    const resources = subjects.map((subj, idx) => ({
      id: UID(), type: 'resource', subject: subj, title: `${subj} Lecture ${idx + 1}`,
      videoUrl: sampleFileUrl('mp4'),
      transcript: sampleTranscript(subj),
      createdBy: 'tch001'
    }));

    // Quizzes
    const quizzes = [
      { id: UID(), title: 'DS Quiz 1', subject: 'Data Structures', questions: sampleQuestions(), createdBy: 'tch001', submissions: {} },
      { id: UID(), title: 'Algo Poll 1', subject: 'Algorithms', questions: samplePoll(), createdBy: 'tch001', submissions: {} },
      { id: UID(), title: 'Networks Quiz 1', subject: 'Networks', questions: sampleQuestions(), createdBy: 'tch002', submissions: {} },
    ];

    // Meetings
    const soon = (mins) => new Date(Date.now() + mins * 60000).toISOString();
    const meetings = [
      { id: UID(), title: 'DS Live Session', subject: 'Data Structures', startAt: soon(60), groupId: groups[0].id, hostId: 'tch001', transcript: sampleTranscript('Data Structures'), attendance: {}, chat: sampleChat(), polls: samplePoll(), pollVotes: {}, userPollVotes: {}, screenshots: [] },
      { id: UID(), title: 'Algo Live Session', subject: 'Algorithms', startAt: soon(120), groupId: groups[1].id, hostId: 'tch002', transcript: sampleTranscript('Algorithms'), attendance: {}, chat: sampleChat(), polls: samplePoll(), pollVotes: {}, userPollVotes: {}, screenshots: [] },
      { id: UID(), title: 'Networks Townhall', subject: 'Networks', startAt: soon(180), groupId: groups[2].id, hostId: 'tch001', transcript: sampleTranscript('Networks'), attendance: {}, chat: sampleChat(), polls: samplePoll(), pollVotes: {}, userPollVotes: {}, screenshots: [] },
    ];

    // Notifications
    const notifications = students.slice(0, 20).map((s, i) => ({ id: UID(), toUserId: s.id, title: 'Welcome', message: `Welcome to Rural Classroom (${i + 1})`, read: false, createdAt: new Date().toISOString() }));

    const assignments = [
      { id: UID(), title: 'DS Assignment 1', subject: 'Data Structures', description: 'Implement stack and queue.', dueAt: new Date(Date.now()+5*86400000).toISOString(), createdBy: 'tch001', submissions: {} },
    ];
    return { users: [adminUser, ...teachers, ...students], groups, materials, resources, quizzes, meetings, notifications, notes: {}, leaderboards: {}, assignments };
  }

  function avatarFor(seed) {
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundType=gradientLinear&radius=50`;
  }
  function sampleFileUrl(kind) {
    if (kind === 'pdf') return 'https://files.catbox.moe/2k4r9i.pdf';
    if (kind === 'img') return 'https://picsum.photos/seed/material/600/400';
    if (kind === 'mp4') return 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4';
  }
  function sampleTranscript(topic) {
    return `Transcript for ${topic}: This is a sample transcript intended for low-bandwidth demo. It includes key concepts and explanations.`;
  }
  function sampleQuestions() {
    return [
      { id: UID(), type: 'mcq', q: 'Stack follows?', options: ['FIFO', 'LIFO', 'LILO', 'FILO'], answer: 1 },
      { id: UID(), type: 'mcq', q: 'Queue follows?', options: ['LIFO', 'FIFO', 'DFS', 'BFS'], answer: 1 },
    ];
  }
  function samplePoll() {
    return [
      { id: UID(), type: 'poll', q: 'How is the pace?', options: ['Slow', 'OK', 'Fast'] },
    ];
  }
  function sampleChat() {
    return [
      { id: UID(), user: 'Alice Johnson', text: 'Welcome everyone!', at: Date.now() - 600000 },
      { id: UID(), user: 'CSE Student 1', text: 'Hi ma’am!', at: Date.now() - 580000 },
      { id: UID(), user: 'CSE Student 2', text: 'Audio is clear.', at: Date.now() - 560000 },
    ];
  }

  // --- Auth & Session ---
  function setSession(user) {
    session.currentUserId = user.id;
    session.role = user.role;
    renderTopBar();
    renderSidebar();
    navigateTo(roleHome(user.role));
  }
  function roleHome(role) {
    if (role === 'admin') return 'admin-users';
    if (role === 'teacher') return 'dashboard';
    if (role === 'student') return 'dashboard';
    return 'login';
  }
  function currentUser() { return state.users.find(u => u.id === session.currentUserId) || null; }

  // --- Rendering ---
  function hideAllViews() { $$('#viewRoot > section').forEach(s => s.classList.add('hidden')); }
  function navigateTo(view) {
    hideAllViews();
    const viewId = `#view-${view}`;
    const section = $(viewId);
    if (!section) return;
    section.classList.remove('hidden');
    currentViewName = view;
    renderSidebar();
    // Populate view
    if (view === 'login') renderLogin();
    if (view === 'dashboard') renderDashboard();
    if (view === 'admin-users') renderAdminUsers();
    if (view === 'teacher-groups') renderTeacherGroups();
    if (view === 'teacher-content') renderTeacherContent();
    if (view === 'teacher-timetable') renderTeacherTimetable();
    if (view === 'student-materials') renderStudentMaterials();
    if (view === 'student-resources') renderStudentResources();
    if (view === 'student-quizzes') renderStudentQuizzes();
    if (view === 'student-notes') renderStudentNotes();
    if (view === 'student-timetable') renderStudentTimetable();
    if (view === 'analytics') renderAnalytics();
    if (view === 'meeting') renderMeeting();
  }

  function renderTopBar() {
    const user = currentUser();
    const show = !!user;
    $('#currentUser').classList.toggle('hidden', !show);
    $('#logoutBtn').classList.toggle('hidden', !show);
    $('#top-notify').classList.toggle('hidden', !show || user.role !== 'student');
    if (show) {
      $('#currentUserName').textContent = user.name;
      $('#currentUserRole').textContent = user.role;
      $('#currentUserAvatar').src = user.avatar;
      if (user.role === 'student') updateNotificationDropdown(user.id);
    }
  }

  function renderSidebar() {
    const user = currentUser();
    const side = $('#sidebar');
    const nav = $('#sideNav');
    if (!user) { side.classList.add('hidden'); nav.innerHTML = ''; return; }
    side.classList.remove('hidden');
    const items = [];
    if (user.role === 'admin') {
      items.push(['Users', 'admin-users']);
    } else if (user.role === 'teacher') {
      items.push(['Home', 'dashboard']);
      items.push(['Groups', 'teacher-groups']);
      items.push(['Materials/Quizzes', 'teacher-content']);
      items.push(['Timetable', 'teacher-timetable']);
      items.push(['Analytics', 'analytics']);
    } else if (user.role === 'student') {
      items.push(['Home', 'dashboard']);
      items.push(['Materials', 'student-materials']);
      items.push(['Resources', 'student-resources']);
      items.push(['Quizzes', 'student-quizzes']);
      items.push(['Notes', 'student-notes']);
      items.push(['Timetable', 'student-timetable']);
    }
    nav.innerHTML = '';
    items.forEach(([label, view]) => {
      const b = el('button', 'side-link', label);
      if (view === currentViewName) b.classList.add('active');
      b.addEventListener('click', () => { navigateTo(view); mobileSidebar(false); });
      nav.appendChild(b);
    });
  }

  // --- Views ---
  function renderLogin() {
    $('#logoutBtn').classList.add('hidden');
  }

  function renderDashboard() {
    const user = currentUser();
    const root = $('#dashboardContent');
    root.innerHTML = '';
    if (user.role === 'teacher') {
      // Show quick actions
      $('#dashboardActions').classList.remove('hidden');
      // Upcoming meetings
      const myMeetings = state.meetings.filter(m => m.hostId === user.id).sort((a, b) => a.startAt.localeCompare(b.startAt));
      root.appendChild(card('Upcoming Meetings', listMeetings(myMeetings, true)));
    } else if (user.role === 'student') {
      $('#dashboardActions').classList.add('hidden');
      const myGroupIds = state.groups.filter(g => g.studentIds.includes(user.id)).map(g => g.id);
      const invited = state.meetings.filter(m => myGroupIds.includes(m.groupId)).sort((a, b) => a.startAt.localeCompare(b.startAt));
      root.appendChild(card('Upcoming Invites', listMeetings(invited, false, true)));
      // Unread notifications count handled by top bar
    } else if (user.role === 'admin') {
      $('#dashboardActions').classList.add('hidden');
      root.appendChild(card('System', el('div', '', 'Use the sidebar to manage users.')));
    }
  }

  function renderAdminUsers() {
    const stuRoot = $('#adminStudents');
    const tchRoot = $('#adminTeachers');
    stuRoot.innerHTML = '';
    tchRoot.innerHTML = '';
    state.users.filter(u => u.role === 'student').forEach(u => {
      stuRoot.appendChild(userRow(u));
    });
    state.users.filter(u => u.role === 'teacher').forEach(u => {
      tchRoot.appendChild(userRow(u));
    });
  }

  function userRow(u) {
    const row = el('div', 'flex items-center gap-3 p-2 border rounded');
    row.appendChild(el('img', 'h-8 w-8 rounded-full', '')); row.lastChild.src = u.avatar;
    row.appendChild(el('div', 'text-sm', `<div class="font-medium">${u.name}</div><div class="text-slate-500">${u.id} • ${u.role}</div>`));
    const btns = el('div', 'ml-auto flex items-center gap-2');
    const edit = el('button', 'px-2 py-1 rounded border text-xs', 'Edit');
    const del = el('button', 'px-2 py-1 rounded border text-xs', 'Delete');
    edit.addEventListener('click', () => openUserModal(u));
    del.addEventListener('click', () => { if(confirm('Delete user?')) { state.users = state.users.filter(x => x.id !== u.id); saveState(); renderAdminUsers(); }});
    btns.append(edit, del);
    row.appendChild(btns);
    return row;
  }

  function renderTeacherGroups() {
    const user = currentUser();
    const list = $('#groupsList');
    list.innerHTML = '';
    state.groups.filter(g => g.teacherId === user.id).forEach(g => list.appendChild(groupCard(g)));
  }

  function groupCard(g) {
    const cardEl = el('div', 'bg-white border rounded p-3');
    const header = el('div', 'flex items-center gap-2');
    const nameEl = el('div', 'font-semibold flex-1', g.name);
    const rename = el('button', 'px-2 py-0.5 rounded border text-xs', 'Rename');
    rename.addEventListener('click', () => {
      const nv = prompt('New group name', g.name);
      if (nv) { g.name = nv; saveState(); renderTeacherGroups(); }
    });
    header.append(nameEl, rename);
    cardEl.appendChild(header);
    const count = el('div', 'text-sm text-slate-500', `${g.studentIds.length} students`);
    cardEl.appendChild(count);
    const list = el('div', 'mt-2 space-y-1');
    g.studentIds.map(id => state.users.find(u => u.id === id)).forEach(stu => {
      const row = el('div', 'flex items-center gap-2');
      const name = el('div', 'text-sm flex-1', stu.name);
      const edit = el('button', 'px-2 py-0.5 rounded border text-xs', 'Edit');
      const del = el('button', 'px-2 py-0.5 rounded border text-xs', 'Remove');
      edit.addEventListener('click', () => openStudentEditModal(stu, g));
      del.addEventListener('click', () => { g.studentIds = g.studentIds.filter(x => x !== stu.id); saveState(); renderTeacherGroups(); });
      row.append(name, edit, del);
      list.appendChild(row);
    });
    const btns = el('div', 'mt-3 flex gap-2');
    const addStu = el('button', 'px-3 py-1.5 rounded border', 'Add Student');
    const delGrp = el('button', 'px-3 py-1.5 rounded border', 'Delete Group');
    addStu.addEventListener('click', () => openAddStudentToGroup(g));
    delGrp.addEventListener('click', () => { if(confirm('Delete group?')) { state.groups = state.groups.filter(x => x.id !== g.id); saveState(); renderTeacherGroups(); }});
    cardEl.append(list, btns);
    btns.append(addStu, delGrp);
    return cardEl;
  }

  function renderTeacherContent() {
    const matRoot = $('#teacherMaterials');
    const quizRoot = $('#teacherQuizzes');
    matRoot.innerHTML = '';
    quizRoot.innerHTML = '';
    state.materials.forEach(m => matRoot.appendChild(materialCard(m, true)));
    state.resources.forEach(r => matRoot.appendChild(resourceCard(r, true)));
    state.quizzes.forEach(q => quizRoot.appendChild(quizCard(q, true)));
    state.assignments.forEach(a => quizRoot.appendChild(assignmentCard(a, true)));
  }

  function renderTeacherTimetable() {
    const root = $('#teacherMeetings');
    root.innerHTML = '';
    const user = currentUser();
    state.meetings.filter(m => m.hostId === user.id).forEach(m => root.appendChild(meetingCard(m, true)));
  }

  function renderStudentMaterials() {
    const root = $('#studentMaterials');
    root.innerHTML = '';
    state.materials.forEach(m => root.appendChild(materialCard(m, false)));
  }
  function renderStudentResources() {
    const root = $('#studentResources');
    root.innerHTML = '';
    state.resources.forEach(r => root.appendChild(resourceCard(r, false)));
  }
  function renderStudentQuizzes() {
    const root = $('#studentQuizzes');
    root.innerHTML = '';
    state.quizzes.forEach(q => root.appendChild(quizCard(q, false)));
    state.assignments.forEach(a => root.appendChild(assignmentCard(a, false)));
    // Build per-quiz leaderboard cards
    const lb = $('#leaderboard');
    const cards = state.quizzes.map(q => `<div class=\"bg-white border rounded p-3 card mb-3\"><div class=\"font-semibold mb-2\">${q.title} - Leaderboard</div>${quizLeaderboardHTML(q)}</div>`).join('');
    lb.innerHTML = cards || '<div class="text-sm text-slate-500">No leaderboard yet</div>';
  }
  function renderStudentNotes() {
    const user = currentUser();
    const editor = $('#notesEditor');
    const info = $('#notesSavedAt');
    const right = editor.parentElement.nextElementSibling;
    // Create panel
    let listPanel = right.querySelector('#notesList');
    if (!listPanel) {
      right.appendChild(el('div', 'mt-4 font-semibold', 'My Notes'));
      listPanel = el('div', 'space-y-2'); listPanel.id = 'notesList';
      right.appendChild(listPanel);
      const addBtn = el('button', 'mt-2 px-3 py-1.5 rounded border', 'New Note');
      addBtn.addEventListener('click', () => {
        const title = prompt('Note title'); if (!title) return;
        const n = { id: UID(), title, text: '', savedAt: null };
        if (!Array.isArray(state.notes[user.id])) state.notes[user.id] = [];
        state.notes[user.id].unshift(n);
        saveState(); renderStudentNotes();
      });
      right.appendChild(addBtn);
    }
    // Normalize legacy format
    if (state.notes[user.id] && !Array.isArray(state.notes[user.id])) {
      const old = state.notes[user.id];
      state.notes[user.id] = [{ id: UID(), title: 'Note 1', text: old.text || '', savedAt: old.savedAt || null }];
      saveState();
    }
    let notes = state.notes[user.id] || [];
    // auto-create a default note if none
    if (!notes.length) {
      const n = { id: UID(), title: 'My First Note', text: '', savedAt: null };
      state.notes[user.id] = [n]; notes = state.notes[user.id]; saveState();
    }
    listPanel.innerHTML = '';
    notes.forEach((n, idx) => {
      const row = el('div', 'flex items-center gap-2 p-2 border rounded');
      const title = el('div', 'text-sm flex-1', n.title);
      const open = el('button', 'px-2 py-1 rounded border text-xs', 'Open');
      const del = el('button', 'px-2 py-1 rounded border text-xs', 'Delete');
      open.addEventListener('click', () => { editor.value = n.text || ''; info.textContent = n.savedAt ? `Last saved: ${new Date(n.savedAt).toLocaleString()}` : ''; editor.dataset.noteId = n.id; });
      del.addEventListener('click', () => { if (confirm('Delete note?')) { state.notes[user.id] = notes.filter(x => x.id !== n.id); saveState(); renderStudentNotes(); }});
      row.append(title, open, del);
      listPanel.appendChild(row);
      if (idx === 0 && !editor.dataset.noteId) open.click();
    });
  }
  function renderStudentTimetable() {
    const user = currentUser();
    const myGroups = state.groups.filter(g => g.studentIds.includes(user.id)).map(g => g.id);
    const meetings = state.meetings.filter(m => myGroups.includes(m.groupId));
    const root = $('#studentMeetings');
    root.innerHTML = '';
    meetings.forEach(m => root.appendChild(meetingCard(m, false)));
  }

  function renderAnalytics() {
    // Attendance per student for simplicity compute percent of meetings with any attendance mark
    const users = state.users.filter(u => u.role === 'student');
    const meetingCount = state.meetings.length || 1;
    const rows = users.slice(0, 20).map(u => {
      const attended = state.meetings.reduce((acc, m) => acc + (m.attendance[u.id] ? 1 : 0), 0);
      const pct = Math.round((attended / meetingCount) * 100);
      return `<div class=\"flex items-center gap-2\"><div class=\"w-28 text-sm\">${u.name}</div><div class=\"flex-1 h-2 bg-slate-200 rounded\"><div style=\"width:${pct}%\" class=\"h-2 bg-green-500 rounded\"></div></div><div class=\"w-10 text-right text-sm\">${pct}%</div></div>`;
    }).join('');
    $('#attendanceChart').innerHTML = rows || 'No data';
    // Attendance distribution pie
    const bands = [0,0,0,0];
    users.forEach(u => {
      const attended = state.meetings.reduce((acc, m) => acc + (m.attendance[u.id] ? 1 : 0), 0);
      const pct = Math.round((attended / meetingCount) * 100);
      if (pct <= 25) bands[0]++; else if (pct <= 50) bands[1]++; else if (pct <= 75) bands[2]++; else bands[3]++;
    });
    $('#attendanceChart').appendChild(drawPieChart(bands, ['#ef4444','#f59e0b','#3b82f6','#10b981']));

    // Quiz analysis: leaderboard top scores per quiz
    const qa = state.quizzes.map(q => {
      const scores = Object.values(q.submissions || {}).map(s => s.score || 0);
      const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      return `<div class=\"p-2 border rounded mb-2\"><div class=\"font-medium\">${q.title}</div><div class=\"text-sm text-slate-600\">Average score: ${avg}</div></div>`;
    }).join('');
    $('#quizAnalysis').innerHTML = qa || 'No quiz data yet';
    $('#quizAnalysis').appendChild(drawHistogram(state.quizzes.map(q => Object.values(q.submissions||{}).map(s=>s.score||0)), '#3b82f6'));
  }

  function drawPieChart(values, colors) {
    const total = values.reduce((a,b)=>a+b,0) || 1;
    const c = document.createElement('canvas'); c.width = 160; c.height = 160;
    const ctx = c.getContext('2d');
    let start = -Math.PI/2;
    values.forEach((v, i) => {
      const angle = (v/total) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(80,80); ctx.arc(80,80,70,start,start+angle); ctx.closePath(); ctx.fillStyle = colors[i%colors.length]; ctx.fill();
      start += angle;
    });
    return c;
  }
  function drawHistogram(groupedScores, color) {
    const scores = groupedScores.flat();
    const buckets = new Array(10).fill(0);
    scores.forEach(s => { const idx = Math.min(9, Math.floor((s||0)/10)); buckets[idx]++; });
    const max = Math.max(1, ...buckets);
    const w = 260, h = 160, pad = 20, barW = (w - pad*2) / buckets.length - 4;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,w,h);
    buckets.forEach((v,i)=>{
      const x = pad + i*(barW+4);
      const ht = (v/max)*(h-pad*2);
      ctx.fillStyle = color; ctx.fillRect(x, h-pad-ht, barW, ht);
    });
    return c;
  }

  // --- Cards & Subcomponents ---
  function card(title, bodyEl) {
    const c = el('div', 'bg-white border rounded p-4');
    c.appendChild(el('div', 'font-semibold mb-2', title));
    c.appendChild(bodyEl);
    return c;
  }
  function listMeetings(meetings, teacherView, canJoin = false) {
    const cont = el('div', 'space-y-2');
    meetings.forEach(m => cont.appendChild(meetingRow(m, teacherView, canJoin)));
    return cont;
  }
  function meetingRow(m, teacherView, canJoin) {
    const row = el('div', 'flex items-center gap-3 p-2 border rounded');
    row.appendChild(el('div', 'font-medium', m.title));
    row.appendChild(el('div', 'text-sm text-slate-500', new Date(m.startAt).toLocaleString()));
    const btns = el('div', 'ml-auto flex items-center gap-2');
    if (teacherView) {
      const edit = el('button', 'px-2 py-1 rounded border text-xs', 'Edit');
      const del = el('button', 'px-2 py-1 rounded border text-xs', 'Delete');
      edit.addEventListener('click', () => openMeetingModal(m));
      del.addEventListener('click', () => { if(confirm('Delete meeting?')) { state.meetings = state.meetings.filter(x => x.id !== m.id); saveState(); renderTeacherTimetable(); }});
      btns.append(edit, del);
    }
    if (canJoin || teacherView) {
      const join = el('button', 'px-2 py-1 rounded bg-indigo-600 text-white text-xs', 'Join');
      join.addEventListener('click', () => openMeetingUI(m.id));
      btns.append(join);
    }
    row.appendChild(btns);
    return row;
  }
  function meetingCard(m, teacherView) {
    const cardEl = el('div', 'bg-white border rounded p-3');
    cardEl.appendChild(el('div', 'font-semibold', m.title));
    cardEl.appendChild(el('div', 'text-sm text-slate-500', `${m.subject} • ${new Date(m.startAt).toLocaleString()}`));
    const btns = el('div', 'mt-3 flex items-center gap-2');
    const join = el('button', 'px-3 py-1.5 rounded bg-indigo-600 text-white', 'Join');
    join.addEventListener('click', () => openMeetingUI(m.id));
    btns.append(join);
    if (teacherView) {
      const edit = el('button', 'px-3 py-1.5 rounded border', 'Edit');
      const del = el('button', 'px-3 py-1.5 rounded border', 'Delete');
      edit.addEventListener('click', () => openMeetingModal(m));
      del.addEventListener('click', () => { if(confirm('Delete meeting?')) { state.meetings = state.meetings.filter(x => x.id !== m.id); saveState(); renderTeacherTimetable(); }});
      btns.append(edit, del);
    }
    cardEl.appendChild(btns);
    return cardEl;
  }

  function materialCard(m, canEdit) {
    const cardEl = el('div', 'bg-white border rounded p-3 card');
    const head = el('div', 'flex items-center gap-2');
    head.appendChild(el('div', 'font-semibold flex-1', `${m.subject}: ${m.title}`));
    cardEl.appendChild(head);
    const chips = el('div', 'mt-2');
    m.files.forEach(f => {
      const chip = el('a', 'chip', `<span class=\"dot\"></span><span>${f.name}</span>`);
      chip.href = f.url; chip.download = f.name;
      chips.appendChild(chip);
    });
    cardEl.appendChild(chips);
    if (canEdit) {
      const btns = el('div', 'mt-3 flex gap-2');
      const edit = el('button', 'px-3 py-1.5 rounded border', 'Edit');
      const del = el('button', 'px-3 py-1.5 rounded border', 'Delete');
      edit.addEventListener('click', () => openMaterialModal(m));
      del.addEventListener('click', () => { if (confirm('Delete material?')) { state.materials = state.materials.filter(x => x.id !== m.id); saveState(); renderTeacherContent(); } });
      cardEl.append(btns); btns.append(edit, del);
    }
    return cardEl;
  }
  function resourceCard(r, canEdit) {
    const cardEl = el('div', 'bg-white border rounded p-3');
    const header = el('div', 'flex items-center gap-2');
    header.appendChild(el('div', 'font-semibold flex-1', `${r.subject}: ${r.title}`));
    const play = el('button', 'px-2 py-1 rounded bg-indigo-600 text-white text-xs', 'Play');
    play.addEventListener('click', () => openResourcePlayModal(r));
    header.appendChild(play);
    const t = el('div', 'text-sm text-slate-600 mt-2 whitespace-pre-wrap', r.transcript.slice(0, 180) + (r.transcript.length > 180 ? '...' : ''));
    const dl = el('div', 'mt-2 flex items-center gap-2');
    const dBtn = el('button', 'px-2 py-1 rounded border text-xs', 'Download transcript');
    const sBtn = el('button', 'px-2 py-1 rounded border text-xs', 'Summarize transcript');
    dBtn.addEventListener('click', () => downloadText(`${r.title}-transcript.txt`, r.transcript));
    sBtn.addEventListener('click', () => downloadText(`${r.title}-summary.txt`, summarize(r.transcript)));
    dl.append(dBtn, sBtn);
    cardEl.append(header, t, dl);
    if (canEdit) {
      const btns = el('div', 'mt-3 flex gap-2');
      const edit = el('button', 'px-3 py-1.5 rounded border', 'Edit');
      const del = el('button', 'px-3 py-1.5 rounded border', 'Delete');
      edit.addEventListener('click', () => openResourceModal(r));
      del.addEventListener('click', () => { if (confirm('Delete resource?')) { state.resources = state.resources.filter(x => x.id !== r.id); saveState(); renderTeacherContent(); } });
      cardEl.append(btns); btns.append(edit, del);
    }
    return cardEl;
  }
  function quizCard(q, canEdit) {
    const cardEl = el('div', 'bg-white border rounded p-3 card');
    const head = el('div', 'flex items-center gap-2');
    head.appendChild(el('div', 'font-semibold flex-1', `${q.subject}: ${q.title}`));
    const user = currentUser();
    if (user.role === 'student') {
      const start = el('button', 'px-3 py-1.5 rounded bg-indigo-600 text-white', 'Attempt');
      start.addEventListener('click', () => openQuizModal(q));
      head.appendChild(start);
    }
    if (canEdit) {
      const edit = el('button', 'px-3 py-1.5 rounded border', 'Edit');
      const del = el('button', 'px-3 py-1.5 rounded border', 'Delete');
      edit.addEventListener('click', () => openQuizEditModal(q));
      del.addEventListener('click', () => { if (confirm('Delete quiz?')) { state.quizzes = state.quizzes.filter(x => x.id !== q.id); saveState(); renderTeacherContent(); } });
      head.append(edit, del);
    }
    cardEl.appendChild(head);
    // Questions preview
    const body = el('div', 'mt-2 space-y-2');
    q.questions.forEach((ques, idx) => {
      const row = el('div', 'p-2 border rounded');
      row.appendChild(el('div', 'text-sm', `${idx + 1}. ${ques.q}`));
      const opts = el('div', 'mt-1 flex flex-wrap gap-2');
      ques.options.forEach((o) => { opts.appendChild(el('span', 'px-2 py-0.5 rounded bg-slate-100 text-xs', o)); });
      row.appendChild(opts);
      body.appendChild(row);
    });
    cardEl.appendChild(body);
    // Leaderboard snippet for this quiz
    const lb = el('div', 'mt-3');
    lb.innerHTML = quizLeaderboardHTML(q);
    cardEl.appendChild(lb);
    return cardEl;
  }

  function quizLeaderboardHTML(q) {
    const entries = Object.entries(q.submissions || {}).map(([userId, sub]) => ({ userId, score: sub.score || 0 }))
      .sort((a,b)=> b.score - a.score).slice(0,5);
    if (!entries.length) return '<div class="text-sm text-slate-500">No attempts yet.</div>';
    return entries.map((e, i) => {
      const u = state.users.find(x => x.id === e.userId);
      return `<div class=\"flex items-center gap-2 text-sm\"><div class=\"w-6 text-right\">${i+1}.</div><div class=\"flex-1\">${u?u.name:e.userId}</div><div class=\"w-10 text-right\">${e.score}</div></div>`;
    }).join('');
  }

  function assignmentCard(a, canEdit) {
    const cardEl = el('div', 'bg-white border rounded p-3');
    cardEl.appendChild(el('div', 'font-semibold', `${a.subject}: ${a.title}`));
    cardEl.appendChild(el('div', 'text-sm text-slate-600', a.description));
    cardEl.appendChild(el('div', 'text-xs text-slate-500 mt-1', `Due: ${new Date(a.dueAt).toLocaleString()}`));
    const user = currentUser();
    if (user.role === 'student') {
      const my = a.submissions[user.id];
      const status = el('div', 'text-sm mt-2', my ? `Submitted • ${new Date(my.at).toLocaleString()}` : 'Not submitted');
      const submit = el('button', 'mt-2 px-3 py-1.5 rounded bg-emerald-600 text-white', my ? 'Resubmit' : 'Submit');
      submit.addEventListener('click', () => openAssignmentSubmitModal(a));
      cardEl.append(status, submit);
    }
    if (canEdit) {
      const btns = el('div', 'mt-2 flex gap-2');
      const edit = el('button', 'px-3 py-1.5 rounded border', 'Edit');
      const del = el('button', 'px-3 py-1.5 rounded border', 'Delete');
      edit.addEventListener('click', () => openAssignmentEditModal(a));
      del.addEventListener('click', () => { if (confirm('Delete assignment?')) { state.assignments = state.assignments.filter(x => x.id !== a.id); saveState(); renderTeacherContent(); } });
      cardEl.append(btns); btns.append(edit, del);
    }
    return cardEl;
  }

  function renderLeaderboard() {
    const lb = $('#leaderboard');
    const entries = [];
    state.quizzes.forEach(q => {
      const scores = Object.entries(q.submissions || {}).map(([userId, sub]) => ({ quiz: q.title, userId, score: sub.score || 0 }));
      entries.push(...scores);
    });
    entries.sort((a, b) => b.score - a.score);
    const filter = ($('#leaderboardFilter') && $('#leaderboardFilter').value) || 'all';
    const filtered = filter === 'all' ? entries : entries.filter(e => e.quiz === filter);
    const rows = filtered.slice(0, 20).map(e => {
      const u = state.users.find(x => x.id === e.userId);
      return `<div class=\"flex items-center gap-2 text-sm\"><div class=\"w-40\">${e.quiz}</div><div class=\"flex-1\">${u ? u.name : e.userId}</div><div class=\"w-12 text-right\">${e.score}</div></div>`;
    }).join('');
    lb.innerHTML = rows || 'No leaderboard yet';
  }

  function updateLeaderboardFilter() {
    const sel = $('#leaderboardFilter');
    if (!sel) return;
    const titles = Array.from(new Set(state.quizzes.map(q => q.title)));
    sel.innerHTML = '<option value="all">All</option>' + titles.map(t => `<option value="${t}">${t}</option>`).join('');
    sel.addEventListener('change', () => renderLeaderboard());
  }

  // --- Notifications ---
  function updateNotificationDropdown(userId) {
    const list = state.notifications.filter(n => n.toUserId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const unread = list.filter(n => !n.read).length;
    $('#notifyBadge').textContent = unread;
    const cont = $('#notifyDropdown');
    cont.innerHTML = list.map(n => `<div class=\"p-2 border-b\"><div class=\"font-medium\">${n.title}</div><div class=\"text-sm text-slate-600\">${n.message}</div></div>`).join('') || '<div class="p-2">No notifications</div>';
  }

  // --- Meeting UI ---
  let activeMeetingId = null;
  function openMeetingUI(meetingId) {
    activeMeetingId = meetingId;
    // Mark attendance for current user upon join
    const user = currentUser();
    const meeting = state.meetings.find(m => m.id === activeMeetingId);
    if (meeting && user && user.role === 'student') {
      meeting.attendance[user.id] = true;
      saveState();
    }
    navigateTo('meeting');
  }
  function renderMeeting() {
    const meeting = state.meetings.find(m => m.id === activeMeetingId);
    if (!meeting) return;
    const content = $('[data-panel="chat"]');
    const polls = $('[data-panel="polls"]');
    const people = $('[data-panel="people"]');
    const shots = $('[data-panel="shots"]');
    const inputId = UID();
    content.innerHTML = meeting.chat.map(c => `<div class=\"text-sm mb-1\"><span class=\"font-medium\">${c.user}:</span> ${c.text}</div>`).join('') +
      `<div class=\"mt-3 flex gap-2\"><input id=\"${inputId}\" class=\"flex-1 border rounded px-2 py-1\" placeholder=\"Type a message...\"/><button class=\"px-3 py-1.5 rounded bg-indigo-600 text-white\">Send</button></div>`;
    // wire send
    setTimeout(() => {
      const inp = document.getElementById(inputId);
      const btn = inp?.nextElementSibling;
      btn?.addEventListener('click', () => {
        const txt = inp.value.trim(); if (!txt) return;
        meeting.chat.push({ id: UID(), user: currentUser().name, text: txt, at: Date.now() });
        saveState(); renderMeeting();
      });
      inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { btn?.click(); }});
    }, 0);
    polls.innerHTML = meeting.polls.map(p => pollBlock(p, meeting)).join('');
    const group = state.groups.find(g => g.id === meeting.groupId);
    const attendees = group.studentIds.map(id => state.users.find(u => u.id === id));
    people.innerHTML = attendees.map(a => `<div class=\"flex items-center gap-2 p-1\"><img class=\"h-6 w-6 rounded-full\" src=\"${a.avatar}\"/><div class=\"text-sm\">${a.name}</div></div>`).join('');
    shots.innerHTML = meeting.screenshots.map((src, i) => `<div class=\"mb-2\"><img class=\"w-full rounded\" src=\"${src}\" alt=\"shot ${i+1}\"/></div>`).join('') || '<div class="text-sm text-slate-600">No screenshots yet.</div>';
  }
  function pollBlock(p, meeting) {
    const wrapId = UID();
    const resultsId = UID();
    const opts = p.options.map((o, idx) => `<button data-idx=\"${idx}\" class=\"px-2 py-1 rounded text-white text-xs mr-2 mt-1\" style=\"background:#3b82f6\">${o}</button>`).join('');
    setTimeout(() => {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      wrap.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-idx'));
          const userId = currentUser().id;
          meeting.pollVotes[p.id] = meeting.pollVotes[p.id] || new Array(p.options.length).fill(0);
          meeting.userPollVotes[p.id] = meeting.userPollVotes[p.id] || {};
          if (meeting.userPollVotes[p.id][userId]) return; // already voted
          meeting.pollVotes[p.id][idx] += 1;
          meeting.userPollVotes[p.id][userId] = idx;
          saveState();
          renderPollResults(meeting, p, resultsId);
          // disable buttons after vote
          wrap.querySelectorAll('button').forEach(b => b.disabled = true);
        });
      });
      // show results if voted
      renderPollResults(meeting, p, resultsId);
    }, 0);
    return `<div id=\"${wrapId}\" class=\"p-2 border rounded mb-2\"><div class=\"text-sm\">${p.q}</div><div class=\"mt-1\">${opts}</div><div id=\"${resultsId}\" class=\"mt-2 text-xs text-slate-600\"></div></div>`;
  }

  function renderPollResults(meeting, p, resultsId) {
    const node = document.getElementById(resultsId);
    if (!node) return;
    const counts = meeting.pollVotes?.[p.id] || new Array(p.options.length).fill(0);
    const total = counts.reduce((a,b)=>a+b,0) || 1;
    node.innerHTML = counts.map((c,i)=>{
      const pct = Math.round((c/total)*100);
      return `<div class=\"flex items-center gap-2\"><div class=\"w-20\">${p.options[i]}</div><div class=\"flex-1 h-2 bg-slate-200 rounded\"><div style=\"width:${pct}%\" class=\"h-2 bg-emerald-500 rounded\"></div></div><div class=\"w-8 text-right\">${pct}%</div></div>`;
    }).join('');
  }

  // --- Modals ---
  function openModal(title, contentEl, onOk, okText = 'Save') {
    const root = $('#modalRoot');
    root.innerHTML = '';
    const overlay = el('div', 'fixed inset-0 bg-black/30 flex items-center justify-center z-50');
    const card = el('div', 'bg-white w-full max-w-lg rounded shadow');
    const head = el('div', 'px-4 py-2 border-b font-semibold', title);
    const body = el('div', 'p-4'); body.appendChild(contentEl);
    const foot = el('div', 'px-4 py-2 border-t flex justify-end gap-2');
    const cancel = el('button', 'px-3 py-1.5 rounded border', 'Cancel');
    const ok = el('button', 'px-3 py-1.5 rounded bg-indigo-600 text-white', okText);
    cancel.addEventListener('click', () => root.innerHTML = '');
    ok.addEventListener('click', () => { if (onOk && onOk() !== false) root.innerHTML = ''; });
    foot.append(cancel, ok);
    card.append(head, body, foot);
    overlay.appendChild(card);
    root.appendChild(overlay);
  }

  // User modal (admin)
  function openUserModal(user) {
    const isEdit = !!user;
    const form = el('div', 'space-y-2');
    const role = inputSelect('Role', ['student', 'teacher'], user?.role || 'student');
    const name = inputText('Name', user?.name || '');
    const id = inputText('User ID', user?.id || '');
    const pwd = inputText('Password', user?.password || '', 'password');
    form.append(role.wrap, name.wrap, id.wrap, pwd.wrap);
    openModal(isEdit ? 'Edit User' : 'Add User', form, () => {
      const u = { id: id.input.value.trim(), role: role.input.value, name: name.input.value.trim(), password: pwd.input.value.trim(), avatar: avatarFor(id.input.value) };
      if (!u.id || !u.name || !u.password) return false;
      if (isEdit) {
        Object.assign(user, u);
      } else {
        state.users.push(u);
      }
      saveState(); renderAdminUsers();
    });
  }

  // Student edit inside group
  function openStudentEditModal(stu, group) {
    const name = inputText('Name', stu.name);
    const pwd = inputText('Password', stu.password, 'password');
    const dept = inputText('Department', stu.dept || '');
    const form = el('div', 'space-y-2'); form.append(name.wrap, pwd.wrap, dept.wrap);
    openModal('Edit Student', form, () => {
      stu.name = name.input.value.trim();
      stu.password = pwd.input.value.trim();
      stu.dept = dept.input.value.trim();
      saveState(); renderTeacherGroups();
    });
  }
  function openAddStudentToGroup(group) {
    const available = state.users.filter(u => u.role === 'student' && !group.studentIds.includes(u.id));
    const sel = inputSelect('Student', available.map(a => `${a.id}:${a.name}`), available[0]?.id);
    const form = el('div', 'space-y-2'); form.append(sel.wrap);
    openModal('Add Student', form, () => {
      const id = (sel.input.value.split(':')[0]) || sel.input.value;
      if (id) group.studentIds.push(id);
      saveState(); renderTeacherGroups();
    }, 'Add');
  }

  // Materials/Resources modals
  function openMaterialModal(m) {
    const isEdit = !!m;
    const subj = inputText('Subject', m?.subject || '');
    const title = inputText('Title', m?.title || '');
    const files = inputText('Files (comma names)', m ? m.files.map(f => f.name).join(', ') : '');
    const form = el('div', 'space-y-2'); form.append(subj.wrap, title.wrap, files.wrap);
    openModal(isEdit ? 'Edit Material' : 'Add Material', form, () => {
      const names = files.input.value.split(',').map(s => s.trim()).filter(Boolean);
      const filesArr = names.map(n => ({ name: n, url: sampleFileUrl(n.endsWith('.png') ? 'img' : 'pdf') }));
      if (isEdit) { Object.assign(m, { subject: subj.input.value, title: title.input.value, files: filesArr }); }
      else { state.materials.push({ id: UID(), type: 'material', subject: subj.input.value, title: title.input.value, files: filesArr, createdBy: currentUser().id }); }
      saveState(); renderTeacherContent();
    });
  }
  function openResourceModal(r) {
    const isEdit = !!r;
    const subj = inputText('Subject', r?.subject || '');
    const title = inputText('Title', r?.title || '');
    const vurl = inputText('Video URL', r?.videoUrl || sampleFileUrl('mp4'));
    const trans = inputArea('Transcript', r?.transcript || '');
    const form = el('div', 'space-y-2'); form.append(subj.wrap, title.wrap, vurl.wrap, trans.wrap);
    openModal(isEdit ? 'Edit Resource' : 'Add Resource', form, () => {
      if (isEdit) { Object.assign(r, { subject: subj.input.value, title: title.input.value, videoUrl: vurl.input.value, transcript: trans.input.value }); }
      else { state.resources.push({ id: UID(), type: 'resource', subject: subj.input.value, title: title.input.value, videoUrl: vurl.input.value, transcript: trans.input.value, createdBy: currentUser().id }); }
      saveState(); renderTeacherContent();
    });
  }

  // Quizzes
  function openQuizEditModal(q) {
    const title = inputText('Title', q.title);
    const subj = inputText('Subject', q.subject);
    const form = el('div', 'space-y-2'); form.append(title.wrap, subj.wrap);
    openModal('Edit Quiz', form, () => { q.title = title.input.value; q.subject = subj.input.value; saveState(); renderTeacherContent(); });
  }
  function openQuizModal(q) {
    const user = currentUser();
    let score = 0;
    const body = el('div', 'space-y-3');
    q.questions.forEach((ques, idx) => {
      const wrap = el('div', 'p-2 border rounded');
      wrap.appendChild(el('div', 'font-medium', `${idx + 1}. ${ques.q}`));
      const opts = el('div', 'mt-1');
      ques.options.forEach((o, i) => {
        const b = el('button', 'px-2 py-1 rounded border text-xs mr-2 mt-1', o);
        b.addEventListener('click', () => {
          if (ques.type === 'mcq' && i === ques.answer) { score += 1; }
          [...opts.children].forEach(c => c.disabled = true);
        });
        opts.appendChild(b);
      });
      wrap.appendChild(opts);
      body.appendChild(wrap);
    });
    openModal(q.title, body, () => {
      const total = q.questions.filter(qq => qq.type === 'mcq').length || 1;
      const final = Math.round((score / total) * 100);
      q.submissions[user.id] = { score: final, at: Date.now() };
      saveState(); renderStudentQuizzes(); renderAnalytics();
    }, 'Submit');
  }

  // Assignments
  function openAssignmentEditModal(a) {
    const title = inputText('Title', a.title);
    const subj = inputText('Subject', a.subject);
    const desc = inputArea('Description', a.description);
    const due = inputText('Due (ISO)', a.dueAt);
    const form = el('div', 'space-y-2'); form.append(title.wrap, subj.wrap, desc.wrap, due.wrap);
    openModal('Edit Assignment', form, () => { a.title = title.input.value; a.subject = subj.input.value; a.description = desc.input.value; a.dueAt = due.input.value; saveState(); renderTeacherContent(); });
  }
  function openAssignmentSubmitModal(a) {
    const sol = inputArea('Your submission (paste link/text)', '');
    const form = el('div', 'space-y-2'); form.append(sol.wrap);
    openModal('Submit Assignment', form, () => {
      const u = currentUser();
      a.submissions[u.id] = { content: sol.input.value, at: Date.now() };
      saveState(); renderStudentQuizzes();
    }, 'Submit');
  }

  // Meetings
  function openMeetingModal(m) {
    const isEdit = !!m;
    const title = inputText('Title', m?.title || '');
    const subject = inputText('Subject', m?.subject || '');
    // Meeting time inputs: date and time for UX
    const dateStr = m ? new Date(m.startAt).toISOString().slice(0,10) : new Date().toISOString().slice(0,10);
    const timeStr = m ? new Date(m.startAt).toISOString().slice(11,16) : new Date(Date.now()+3600000).toISOString().slice(11,16);
    const dateInput = inputText('Date (YYYY-MM-DD)', dateStr);
    const timeInput = inputText('Time (HH:MM, 24h)', timeStr);
    const groupSel = inputSelect('Group', state.groups.map(g => `${g.id}:${g.name}`), m?.groupId);
    const form = el('div', 'space-y-2'); form.append(title.wrap, subject.wrap, time.wrap, groupSel.wrap);
    // replace time.wrap with date/time inputs
    form.replaceChild(dateInput.wrap, form.children[2]);
    form.insertBefore(timeInput.wrap, groupSel.wrap);
    openModal(isEdit ? 'Edit Meeting' : 'Schedule Meeting', form, () => {
      const gid = (groupSel.input.value.split(':')[0]) || groupSel.input.value;
      const iso = new Date(`${dateInput.input.value}T${timeInput.input.value}:00`).toISOString();
      if (isEdit) {
        Object.assign(m, { title: title.input.value, subject: subject.input.value, startAt: iso, groupId: gid });
      } else {
        const newMeeting = { id: UID(), title: title.input.value, subject: subject.input.value, startAt: iso, groupId: gid, hostId: currentUser().id, transcript: '', attendance: {}, chat: sampleChat(), polls: samplePoll(), screenshots: [] };
        state.meetings.push(newMeeting);
        // Send notifications to group students
        const grp = state.groups.find(g => g.id === gid);
        if (grp) {
          grp.studentIds.forEach(sid => {
            state.notifications.push({ id: UID(), toUserId: sid, title: 'New Meeting Scheduled', message: `${newMeeting.title} on ${new Date(newMeeting.startAt).toLocaleString()}`, read: false, createdAt: new Date().toISOString() });
          });
        }
      }
      saveState(); renderTeacherTimetable(); renderAnalytics();
    });
  }

  // Inputs
  function inputText(label, value, type = 'text') {
    const wrap = el('label', 'block');
    wrap.appendChild(el('div', 'text-sm', label));
    const input = el('input', 'mt-1 w-full border rounded px-3 py-2'); input.value = value; input.type = type;
    wrap.appendChild(input);
    return { wrap, input };
  }
  function inputArea(label, value) {
    const wrap = el('label', 'block');
    wrap.appendChild(el('div', 'text-sm', label));
    const input = el('textarea', 'mt-1 w-full border rounded px-3 py-2 h-40'); input.value = value;
    wrap.appendChild(input);
    return { wrap, input };
  }
  function inputSelect(label, options, value) {
    const wrap = el('label', 'block');
    wrap.appendChild(el('div', 'text-sm', label));
    const select = el('select', 'mt-1 w-full border rounded px-3 py-2');
    options.forEach(o => {
      const opt = el('option', '', typeof o === 'string' ? o : o.value);
      opt.value = typeof o === 'string' ? o : o.value;
      opt.textContent = typeof o === 'string' ? o : o.label;
      select.appendChild(opt);
    });
    if (value) select.value = value;
    wrap.appendChild(select);
    return { wrap, input: select };
  }

  // Utils
  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function summarize(text) {
    const sents = text.split(/\.(\s|$)/).map(s => s.trim()).filter(Boolean);
    const take = sents.slice(0, Math.max(1, Math.ceil(sents.length / 3)));
    return take.join('. ') + '.';
  }

  // --- Events ---
  $('#loginBtn').addEventListener('click', () => {
    const role = $('#loginRole').value;
    const userId = $('#loginUserId').value.trim();
    const pwd = $('#loginPassword').value.trim();
    const user = state.users.find(u => u.id === userId && u.role === role && u.password === pwd);
    if (!user) { alert('Invalid credentials'); return; }
    setSession(user);
  });
  $('#logoutBtn').addEventListener('click', () => { session = { currentUserId: null, role: null }; renderTopBar(); renderSidebar(); navigateTo('login'); });

  // Notifications toggle
  $('#notifyButton').addEventListener('click', () => {
    const dd = $('#notifyDropdown');
    dd.classList.toggle('hidden');
    const user = currentUser();
    state.notifications.filter(n => n.toUserId === user.id).forEach(n => n.read = true);
    saveState(); updateNotificationDropdown(user.id);
  });

  // Add buttons
  $('#addUserBtn').addEventListener('click', () => openUserModal(null));
  $('#addGroupBtn').addEventListener('click', () => {
    const name = prompt('Group name');
    if (!name) return;
    state.groups.push({ id: UID(), name, teacherId: currentUser().id, studentIds: [] });
    saveState(); renderTeacherGroups();
  });
  $('#addMaterialBtn').addEventListener('click', () => openMaterialModal(null));
  $('#addQuizBtn').addEventListener('click', () => {
    const title = prompt('Quiz title'); if (!title) return;
    const subject = prompt('Subject') || 'General';
    state.quizzes.push({ id: UID(), title, subject, questions: sampleQuestions(), createdBy: currentUser().id, submissions: {} });
    saveState(); renderTeacherContent();
  });
  $('#dashScheduleBtn').addEventListener('click', () => openMeetingModal(null));
  $('#dashCreateQuizBtn').addEventListener('click', () => {
    const title = prompt('Quiz title'); if (!title) return;
    const subject = prompt('Subject') || 'General';
    state.quizzes.push({ id: UID(), title, subject, questions: sampleQuestions(), createdBy: currentUser().id, submissions: {} });
    saveState(); renderDashboard();
  });
  $('#addMeetingBtn').addEventListener('click', () => openMeetingModal(null));
  $('#refreshQuizzesBtn').addEventListener('click', () => renderStudentQuizzes());
  const addAssignBtn = document.getElementById('addAssignmentBtn');
  if (addAssignBtn) {
    addAssignBtn.addEventListener('click', () => {
      const title = prompt('Assignment title'); if (!title) return;
      const subject = prompt('Subject') || 'General';
      const due = prompt('Due ISO (auto +7d if blank)') || new Date(Date.now()+7*86400000).toISOString();
      state.assignments.push({ id: UID(), title, subject, description: '', dueAt: due, createdBy: currentUser().id, submissions: {} });
      saveState(); renderTeacherContent();
    });
  }
  $('#saveNotesBtn').addEventListener('click', () => {
    const user = currentUser();
    const id = $('#notesEditor').dataset.noteId;
    if (!Array.isArray(state.notes[user.id]) || !id) { alert('Select or create a note first'); return; }
    const note = state.notes[user.id].find(n => n.id === id);
    if (!note) { alert('Note not found'); return; }
    note.text = $('#notesEditor').value; note.savedAt = Date.now();
    saveState(); renderStudentNotes();
  });

  // Meeting controls
  $('#meetingToggleChat').addEventListener('click', () => toggleMeetingPanel('chat'));
  $('#meetingTogglePoll').addEventListener('click', () => toggleMeetingPanel('polls'));
  $('#meetingTogglePeople').addEventListener('click', () => toggleMeetingPanel('people'));
  $('#downloadTranscriptBtn').addEventListener('click', () => {
    const meeting = state.meetings.find(m => m.id === activeMeetingId);
    downloadText(`${meeting.title}-transcript.txt`, meeting.transcript || '');
  });
  $('#screenshotBtn').addEventListener('click', async () => {
    const meeting = state.meetings.find(m => m.id === activeMeetingId);
    const node = document.getElementById('videoStage');
    const canvas = await html2canvas(node, { backgroundColor: '#000' });
    const data = canvas.toDataURL('image/png');
    meeting.screenshots.push(data);
    saveState(); renderMeeting();
  });
  $('#leaveMeetingBtn').addEventListener('click', () => {
    activeMeetingId = null;
    navigateTo(roleHome(session.role));
  });
  const mobileBtn = document.getElementById('mobileMenuBtn');
  if (mobileBtn) mobileBtn.addEventListener('click', () => mobileSidebar());
  function mobileSidebar(force) {
    const sb = document.getElementById('sidebar');
    if (window.innerWidth > 640) return;
    if (typeof force === 'boolean') sb.classList.toggle('open', force); else sb.classList.toggle('open');
  }

  function toggleMeetingPanel(which) {
    const container = document.getElementById('meetingRightPanel');
    container.classList.remove('hidden');
    $$('#meetingTabs .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === which));
    $$('#meetingTabContent .panel').forEach(p => p.classList.toggle('hidden', p.getAttribute('data-panel') !== which));
  }

  // --- Initial Render ---
  navigateTo('login');

})();


