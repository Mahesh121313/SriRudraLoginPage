document.addEventListener('DOMContentLoaded', () => {
  // Common elements
  const loginForm    = document.getElementById('loginForm'),
        loginView    = document.getElementById('loginView'),
        dashView     = document.getElementById('dashView'),
        timerEl      = document.getElementById('timer'),
        logoutBtn    = document.getElementById('logoutBtn'),
        sessionTotal = document.getElementById('sessionTotal'),
        weekGrid     = document.getElementById('weekGrid'),
        holidaysList = document.getElementById('holidaysList');

  let timerInterval, startTime;

  // If on login page
  if (loginForm) {
    // Always show login
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      // Save login time
      localStorage.setItem('loginTime', new Date().toISOString());
      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    });
    return;
  }

  // Otherwise we're on dashboard.html
  const loginISO = localStorage.getItem('loginTime');
  if (!loginISO) {
    return window.location.href = 'index.html';
  }
  // Show dashboard container
  loginView?.classList.add('hidden');
  dashView?.classList.remove('hidden');

  // Start timer
  startTime = new Date(loginISO);
  updateTimer();
  timerInterval = setInterval(updateTimer, 1000);

  // Render week and holidays
  renderWeek();
  loadHolidays();

  // Logout
  logoutBtn.onclick = () => {
    clearInterval(timerInterval);
    const diff = new Date() - startTime;
    const h = Math.floor(diff/3600000),
          m = Math.floor((diff%3600000)/60000),
          s = Math.floor((diff%60000)/1000);
    sessionTotal.textContent =
      `Session total: ${h}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    logoutBtn.disabled = true;
    // Optionally clear storage:
    // localStorage.removeItem('loginTime');
  };

  // Timer update
  function updateTimer() {
    const diff = new Date() - startTime;
    const h = Math.floor(diff/3600000),
          m = Math.floor((diff%3600000)/60000),
          s = Math.floor((diff%60000)/1000);
    timerEl.textContent =
      `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  }

  // Render Mon–Sun grid
  function renderWeek() {
    weekGrid.innerHTML = '';
    const today = new Date();
    const mon   = new Date(today);
    mon.setDate(mon.getDate() - ((mon.getDay()+6)%7));
    const loginDayStr = new Date(loginISO).toDateString();
    const names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate()+i);
      let status = '';
      if (d.getDay()===0 || d.getDay()===6) status = 'Holiday';
      else if (d.toDateString()===loginDayStr)  status = 'Present';

      const div = document.createElement('div');
      div.className = 'week-day';
      div.innerHTML = `
        <div class="date">${d.getDate()}/${d.getMonth()+1}</div>
        <div class="dow">${names[d.getDay()]}</div>
        <div class="status ${status.toLowerCase()}">${status}</div>`;
      weekGrid.append(div);
    }
  }

  // Fetch next 5 Indian public holidays
  async function loadHolidays() {
    holidaysList.innerHTML = '';
    try {
      const year = new Date().getFullYear();
      const resp = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/IN`);
      const data = await resp.json();
      const todayISO = new Date().toISOString().slice(0,10);
      data.filter(h=>h.date>=todayISO).slice(0,5).forEach(h=>{
        const li = document.createElement('li');
        li.textContent = `${h.date} — ${h.localName}`;
        holidaysList.append(li);
      });
    } catch(err) {
      console.error('Holiday fetch failed:', err);
    }
  }
});