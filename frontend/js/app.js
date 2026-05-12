/* ============================================
   SMARTBIN AI — app.js
   Full application logic, data, and rendering
   ============================================ */

'use strict';

// ============ STATE ============
const AppState = {
  currentPage: 'dashboard',
  sidebarOpen: true,
  notifPanelOpen: false,
  charts: {},
  intervals: [],
  settings: JSON.parse(localStorage.getItem('smartbin-settings') || '{}'),
  binFilterStatus: 'all',
  binFilterSearch: '',
  reportType: 'all',
  reportPage: 1,
  reportSearch: '',
  alertData: [],
  binData: [],
  routeData: [],
  hotspotData: [],
  complaintData: [],
  notifications: [],
  mapZoomLevel: 1,
  fullMapZoom: 1,
};

// ============ DUMMY DATA ============
const ZONES = ['North Zone','South Zone','East Zone','West Zone','Central','Old City','New Township','Tech Park','Market Area','Residential Block'];
const DRIVERS = ['Rajesh Kumar','Amit Singh','Priya Sharma','Suresh Patel','Meena Devi','Vikram Rao','Anita Nair','Deepak Joshi'];
const AREAS = ['Kotwali','Shyamla Hills','MP Nagar','Arera Colony','Habibganj','Bairagarh','Kolar Road','TT Nagar','Govindpura','Piplani'];
const COMPLAINT_TYPES = ['Overflowing bin not collected','Bin missing from location','Bad odor near bin','Waste not segregated','Bin damaged','Illegal dumping','Collection delay','Bin location issue'];
const COMPLAINT_TEAMS = ['Team Alpha','Team Bravo','Team Charlie','Team Delta','Overflow Squad','Night Shift A'];

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max, dec=1) { return +(Math.random()*(max-min)+min).toFixed(dec); }
function timeAgo(minutes) {
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes/60)}h ago`;
  return `${Math.floor(minutes/1440)}d ago`;
}
function now() { return new Date().toLocaleTimeString(); }

function generateBins() {
  const statuses = ['normal','normal','normal','normal','high','high','high','overflow','overflow','offline'];
  return Array.from({length: 18}, (_, i) => {
    const status = statuses[rand(0, statuses.length - 1)];
    const fill = status === 'overflow' ? rand(90,100) : status === 'high' ? rand(70,89) : status === 'offline' ? 0 : rand(10,65);
    return {
      id: `BIN-${String(i+1).padStart(3,'0')}`,
      area: AREAS[i % AREAS.length],
      street: `${['MG Road','Station Road','Gandhi Nagar','Civil Lines','Park Lane'][rand(0,4)]} ${rand(1,50)}`,
      fill,
      temp: rand(22, 45),
      gas: randFloat(0, 4.5),
      status,
      lastCollected: timeAgo(rand(20, 1440)),
      lat: 50 + Math.random() * 380,
      lng: 30 + Math.random() * 480,
    };
  });
}

function generateRoutes() {
  const statuses = ['active','active','active','delayed','completed','completed'];
  return Array.from({length: 8}, (_, i) => {
    const status = statuses[rand(0, statuses.length-1)];
    const fuel = rand(15, 95);
    const progress = status === 'completed' ? 100 : rand(10, 95);
    return {
      id: `GTV-${String(rand(100,999))}`,
      driver: DRIVERS[i % DRIVERS.length],
      route: `${AREAS[i*2 % AREAS.length]} → ${AREAS[(i*2+1) % AREAS.length]}`,
      status,
      progress,
      fuel,
      binsCollected: rand(5, 40),
      binsTotal: 45,
      eta: status === 'completed' ? '—' : `${rand(5,90)} min`,
      speed: status === 'completed' ? 0 : rand(20, 60),
      distance: rand(5, 35),
    };
  });
}

function generateHotspots() {
  const names = ['Market Square','Bus Terminal','Railway Station','School Zone','Hospital Area','Night Market','College Campus','Industrial Area'];
  const risks = ['critical','critical','high','high','high','medium','medium','medium'];
  return names.map((name, i) => ({
    name,
    area: AREAS[i % AREAS.length],
    risk: risks[i],
    aiPct: risks[i]==='critical' ? rand(80,97) : risks[i]==='high' ? rand(60,79) : rand(40,59),
    predictedTime: `${rand(1,8)} hrs`,
    bins: rand(8,25),
    temp: rand(28,42),
  }));
}

function generateComplaints() {
  return Array.from({length: 12}, (_, i) => {
    const statuses = ['open','open','inprogress','inprogress','resolved'];
    const status = statuses[rand(0, statuses.length-1)];
    return {
      id: `CMP-${String(i+1).padStart(3,'0')}`,
      name: ['Priya Sharma','Rahul Verma','Anita Gupta','Suresh Nair','Meena Patel','Vikram Singh'][rand(0,5)],
      avatar: `https://ui-avatars.com/api/?name=${['P','R','A','S','M','V'][rand(0,5)]}S&background=${['00ff88','00eaff','ff8800','ff3b3b'][rand(0,3)]}&color=050816&bold=true`,
      type: COMPLAINT_TYPES[rand(0, COMPLAINT_TYPES.length-1)],
      area: AREAS[rand(0, AREAS.length-1)],
      status,
      team: COMPLAINT_TEAMS[rand(0, COMPLAINT_TEAMS.length-1)],
      time: timeAgo(rand(10, 2880)),
      icon: ['🗑️','🚫','💨','♻️','⚠️','🏠'][rand(0,5)],
    };
  });
}

function generateAlerts() {
  const types = [
    { title:'Bin Overflow Detected', icon:'fa-exclamation-circle', severity:'critical', cat:'Overflow' },
    { title:'Toxic Gas Level High', icon:'fa-skull', severity:'critical', cat:'Toxic Gas' },
    { title:'Fire Hazard Alert', icon:'fa-fire', severity:'critical', cat:'Fire' },
    { title:'Improper Segregation', icon:'fa-recycle', severity:'medium', cat:'Segregation' },
    { title:'Bin Damage Reported', icon:'fa-tools', severity:'medium', cat:'Bin Damage' },
    { title:'High Fill Warning', icon:'fa-exclamation-triangle', severity:'medium', cat:'Overflow' },
    { title:'Collection Delay', icon:'fa-truck', severity:'low', cat:'Operations' },
    { title:'Sensor Malfunction', icon:'fa-microchip', severity:'low', cat:'System' },
  ];
  return Array.from({length: 10}, (_, i) => {
    const t = types[i % types.length];
    return {
      ...t,
      id: `ALT-${String(rand(1000,9999))}`,
      binId: `BIN-${String(rand(1,248)).padStart(3,'0')}`,
      area: AREAS[rand(0, AREAS.length-1)],
      time: timeAgo(rand(1, 120)),
      desc: `${t.cat} issue detected at ${AREAS[rand(0, AREAS.length-1)]}. Immediate attention required.`,
    };
  });
}

function generateReports() {
  const types = ['daily','overflow','vehicle','complaint','ai'];
  const typeLabels = {daily:'Daily Collection',overflow:'Overflow Report',vehicle:'Vehicle Log',complaint:'Citizen Complaint',ai:'AI Prediction'};
  return Array.from({length: 40}, (_, i) => ({
    id: `RPT-${String(2024001+i)}`,
    type: types[rand(0, types.length-1)],
    date: new Date(Date.now() - rand(0, 30)*86400000).toLocaleDateString(),
    area: AREAS[rand(0, AREAS.length-1)],
    status: rand(0,1) ? 'ready' : 'pending',
    size: `${rand(120,4500)} KB`,
  }));
}

// ============ NAVIGATION ============
function navigate(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add('active');
  // Update sidebar
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  AppState.currentPage = page;
  // Init page-specific rendering
  switch(page) {
    case 'dashboard': initDashboard(); break;
    case 'livebins': initLiveBins(); break;
    case 'map': initFullMap(); break;
    case 'alerts': initAlerts(); break;
    case 'analytics': initAnalytics(); break;
    case 'reports': initReports(); break;
    case 'collection': initCollection(); break;
    case 'hotspots': initHotspots(); break;
    case 'citizens': initCitizens(); break;
    case 'settings': initSettings(); break;
  }
  // Mobile: close sidebar
  if (window.innerWidth <= 900) {
    document.getElementById('sidebar').classList.remove('mobile-open');
  }
}

// ============ SIDEBAR TOGGLE ============
document.getElementById('sidebar-toggle').addEventListener('click', () => {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main-content');
  if (window.innerWidth <= 900) {
    sidebar.classList.toggle('mobile-open');
  } else {
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
    AppState.sidebarOpen = !AppState.sidebarOpen;
  }
});

// ============ CLOCK ============
function updateClock() {
  const el = document.getElementById('live-clock');
  if (el) el.textContent = new Date().toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

// ============ PARTICLES ============
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random()-0.5)*0.4,
      vy: (Math.random()-0.5)*0.4,
      size: Math.random()*1.5+0.5,
      opacity: Math.random()*0.4+0.1,
      color: ['#00ff88','#00eaff','#ff8800'][Math.floor(Math.random()*3)],
    };
  }

  particles = Array.from({length: 80}, createParticle);

  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x<0) p.x=canvas.width;
      if (p.x>canvas.width) p.x=0;
      if (p.y<0) p.y=canvas.height;
      if (p.y>canvas.height) p.y=0;
    });
    // Draw connections
    ctx.globalAlpha = 1;
    particles.forEach((p, i) => {
      for (let j=i+1; j<particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x-q.x, p.y-q.y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = (1-d/100)*0.08;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
    animId = requestAnimationFrame(draw);
  }
  draw();
  window.toggleParticles = function() {
    if (canvas.style.display === 'none') { canvas.style.display=''; draw(); }
    else { canvas.style.display='none'; cancelAnimationFrame(animId); }
  };
})();

// ============ ANIMATED COUNTERS ============
function animateCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = target / 50;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.round(current);
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

// ============ DASHBOARD ============
function initDashboard() {
  renderDashboardMap();
  renderAIMessages();
  renderVehicles();
  initDashCharts();
  animateCounters();
}

const AI_MESSAGES = [
  { type:'critical', icon:'fa-exclamation-circle', color:'#ff3b3b', text:'Overflow risk detected at Market Square — BIN-042, BIN-043 at 96% capacity.' },
  { type:'warning', icon:'fa-fire', color:'#ff8800', text:'Hotspot prediction: Bus Terminal area expected to overflow in 2.3 hours.' },
  { type:'info', icon:'fa-route', color:'#00eaff', text:'Route optimization: Rerouting GTV-302 saves 14 km and 22 minutes.' },
  { type:'success', icon:'fa-check-circle', color:'#00ff88', text:'Collection efficiency improved by 8.4% compared to last week.' },
  { type:'warning', icon:'fa-thermometer-full', color:'#ff8800', text:'High temperature (38°C) increasing gas levels in South Zone bins.' },
];

let aiMsgIdx = 0;
function renderAIMessages() {
  const container = document.getElementById('ai-messages');
  if (!container) return;
  container.innerHTML = '';
  const msgs = AI_MESSAGES.slice(0, 4);
  msgs.forEach(msg => {
    const div = document.createElement('div');
    div.className = `ai-msg ${msg.type}`;
    div.innerHTML = `<i class="fas ${msg.icon}" style="color:${msg.color}"></i><span>${msg.text}</span>`;
    container.appendChild(div);
  });
}
setInterval(() => {
  if (AppState.currentPage !== 'dashboard') return;
  aiMsgIdx = (aiMsgIdx+1) % AI_MESSAGES.length;
  const container = document.getElementById('ai-messages');
  if (!container) return;
  const msgs = [];
  for (let i=0; i<4; i++) msgs.push(AI_MESSAGES[(aiMsgIdx+i)%AI_MESSAGES.length]);
  container.innerHTML = '';
  msgs.forEach(msg => {
    const div = document.createElement('div');
    div.className = `ai-msg ${msg.type}`;
    div.innerHTML = `<i class="fas ${msg.icon}" style="color:${msg.color}"></i><span>${msg.text}</span>`;
    container.appendChild(div);
  });
}, 4000);

function renderDashboardMap() {
  const container = document.getElementById('map-markers-dash');
  if (!container) return;
  container.innerHTML = '';
  const statuses = ['normal','normal','normal','high','high','overflow','offline','vehicle'];
  for (let i=0; i<20; i++) {
    const status = statuses[rand(0, statuses.length-1)];
    const marker = document.createElement('div');
    marker.className = `map-marker ${status} floating`;
    marker.style.left = `${5+Math.random()*88}%`;
    marker.style.top = `${5+Math.random()*80}%`;
    marker.style.animationDelay = `${Math.random()*3}s`;
    marker.innerHTML = `<div class="marker-pin"></div><div class="marker-label">${status === 'vehicle' ? 'GTV' : 'BIN'}-${rand(10,99)}</div>`;
    container.appendChild(marker);
  }
}

function renderVehicles() {
  const container = document.getElementById('vehicles-list');
  if (!container) return;
  const routes = generateRoutes().slice(0, 5);
  container.innerHTML = routes.map(r => `
    <div class="vehicle-card">
      <div class="vehicle-top">
        <span class="vehicle-id"><i class="fas fa-truck"></i> ${r.id}</span>
        <span class="vehicle-status ${r.status}">${r.status.toUpperCase()}</span>
      </div>
      <div class="vehicle-details">
        <span><i class="fas fa-user"></i> ${r.driver}</span>
        <span><i class="fas fa-gas-pump"></i> ${r.fuel}%</span>
        <span><i class="fas fa-tachometer-alt"></i> ${r.speed} km/h</span>
      </div>
      <div class="vehicle-route"><i class="fas fa-route cyan-text"></i> ${r.route}</div>
      <div class="route-bar"><div class="route-fill" style="width:${r.progress}%"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-dim);margin-top:4px">
        <span>${r.binsCollected}/${r.binsTotal} bins</span>
        <span>ETA: ${r.eta}</span>
      </div>
    </div>
  `).join('');
}

let dashChart, dashPie;
function initDashCharts() {
  const chartCtx = document.getElementById('dash-chart');
  const pieCtx = document.getElementById('dash-pie');
  if (!chartCtx || !pieCtx) return;

  if (dashChart) dashChart.destroy();
  if (dashPie) dashPie.destroy();

  Chart.defaults.color = '#7a9ab8';
  Chart.defaults.borderColor = 'rgba(0,255,136,0.08)';

  dashChart = new Chart(chartCtx, {
    type: 'line',
    data: {
      labels: ['6AM','8AM','10AM','12PM','2PM','4PM','6PM','8PM'],
      datasets: [{
        label: 'Bins Collected',
        data: [12,28,45,67,82,95,108,124],
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0,255,136,0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#00ff88',
        pointRadius: 4,
      }]
    },
    options: { ...chartOptions(), plugins: { legend: { display: false } } }
  });

  dashPie = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: ['Organic','Plastic','Paper','Metal','E-Waste'],
      datasets: [{
        data: [45,25,18,8,4],
        backgroundColor: ['#00ff88','#00eaff','#ff8800','#b464ff','#ff3b3b'],
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { font: {family:'Poppins',size:10}, padding: 10 } }
      }
    }
  });
}

function chartOptions() {
  return {
    responsive: true,
    animation: { duration: 800 },
    scales: {
      x: { grid: { color: 'rgba(0,255,136,0.06)' }, ticks: { font: {family:'Poppins',size:10} } },
      y: { grid: { color: 'rgba(0,255,136,0.06)' }, ticks: { font: {family:'Poppins',size:10} } }
    },
    plugins: {
      legend: { labels: { font: {family:'Poppins',size:11}, color: '#7a9ab8', boxWidth: 12 } }
    }
  };
}

// Update vehicle data periodically
setInterval(() => {
  if (AppState.currentPage === 'dashboard') {
    renderVehicles();
    renderDashboardMap();
  }
}, 8000);

// ============ LIVE BINS ============
function initLiveBins() {
  AppState.binData = generateBins();
  renderBins();
}

function renderBins() {
  const grid = document.getElementById('bins-grid');
  if (!grid) return;
  let bins = AppState.binData;
  if (AppState.binFilterStatus !== 'all') {
    bins = bins.filter(b => b.status === AppState.binFilterStatus);
  }
  if (AppState.binFilterSearch) {
    const q = AppState.binFilterSearch.toLowerCase();
    bins = bins.filter(b => b.id.toLowerCase().includes(q) || b.area.toLowerCase().includes(q));
  }
  grid.innerHTML = bins.map(b => buildBinCard(b)).join('');
  drawFillCircles(bins);
}

function buildBinCard(b) {
  const statusColor = {normal:'var(--accent)',high:'var(--orange)',overflow:'var(--red)',offline:'#5a7a9a'}[b.status];
  const warning = b.status === 'overflow' ? `<span class="bin-warning"><i class="fas fa-exclamation-triangle"></i> OVERFLOW!</span>` :
    b.status === 'high' ? `<span style="color:var(--orange);font-size:11px"><i class="fas fa-arrow-up"></i> High Fill</span>` : '';
  return `
    <div class="bin-card ${b.status}" data-id="${b.id}">
      <div class="bin-top">
        <span class="bin-id">${b.id}</span>
        <span class="bin-status-dot ${b.status}"></span>
      </div>
      <div class="bin-location"><i class="fas fa-map-marker-alt" style="color:${statusColor}"></i>${b.area} — ${b.street}</div>
      <div class="bin-fill-container">
        <div class="fill-circle" id="circle-${b.id}">
          <canvas width="64" height="64" id="canvas-${b.id}"></canvas>
          <span class="fill-pct" style="color:${statusColor}">${b.fill}%</span>
        </div>
        <div class="bin-stats">
          <div class="bin-stat-item"><span class="bsi-label">Temperature</span><span class="bsi-val" style="color:${b.temp>40?'var(--red)':'inherit'}">${b.status==='offline'?'—':b.temp+'°C'}</span></div>
          <div class="bin-stat-item"><span class="bsi-label">Gas Level</span><span class="bsi-val" style="color:${b.gas>3?'var(--orange)':'inherit'}">${b.status==='offline'?'—':b.gas+' ppm'}</span></div>
          <div class="bin-stat-item"><span class="bsi-label">Status</span><span class="bsi-val" style="color:${statusColor}">${b.status.charAt(0).toUpperCase()+b.status.slice(1)}</span></div>
          <div class="bin-stat-item"><span class="bsi-label">Zone</span><span class="bsi-val">${b.area.split(' ')[0]}</span></div>
        </div>
      </div>
      <div class="bin-footer">
        <span class="bin-last"><i class="fas fa-clock"></i> ${b.lastCollected}</span>
        ${warning}
      </div>
    </div>`;
}

function drawFillCircles(bins) {
  setTimeout(() => {
    bins.forEach(b => {
      const canvas = document.getElementById(`canvas-${b.id}`);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const cx=32, cy=32, r=28;
      const color = {normal:'#00ff88',high:'#ff8800',overflow:'#ff3b3b',offline:'#5a7a9a'}[b.status];
      ctx.clearRect(0,0,64,64);
      ctx.beginPath();
      ctx.arc(cx,cy,r,0,Math.PI*2);
      ctx.strokeStyle='rgba(255,255,255,0.08)';
      ctx.lineWidth=5;
      ctx.stroke();
      if (b.fill > 0) {
        ctx.beginPath();
        ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+(Math.PI*2*(b.fill/100)));
        ctx.strokeStyle=color;
        ctx.lineWidth=5;
        ctx.lineCap='round';
        ctx.shadowColor=color;
        ctx.shadowBlur=8;
        ctx.stroke();
      }
    });
  }, 50);
}

// Live update bins
setInterval(() => {
  if (AppState.currentPage !== 'livebins') return;
  AppState.binData.forEach(b => {
    if (b.status === 'offline') return;
    b.fill = Math.max(0, Math.min(100, b.fill + randFloat(-3, 4)));
    b.temp = Math.max(20, Math.min(50, b.temp + rand(-1,1)));
    b.gas = Math.max(0, Math.min(5, b.gas + randFloat(-0.2, 0.3)));
    if (b.fill >= 90) b.status = 'overflow';
    else if (b.fill >= 70) b.status = 'high';
    else b.status = 'normal';
  });
  renderBins();
}, 4000);

function filterBinStatus(status, btn) {
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  AppState.binFilterStatus = status;
  renderBins();
}

function filterBins() {
  AppState.binFilterSearch = document.getElementById('bin-search').value;
  renderBins();
}

// ============ FULL MAP ============
function initFullMap() {
  renderFullMapMarkers();
  renderHotspotLegend();
}

function renderFullMapMarkers() {
  const container = document.getElementById('full-map-markers');
  if (!container) return;
  container.innerHTML = '';
  const statuses = ['normal','normal','normal','normal','high','high','high','overflow','overflow','offline','vehicle','hotspot'];
  for (let i=0; i<30; i++) {
    const status = statuses[rand(0, statuses.length-1)];
    const marker = document.createElement('div');
    marker.className = `map-marker ${status === 'hotspot' ? 'overflow' : status} ${rand(0,1)?'floating':''}`;
    marker.style.cssText = `left:${3+Math.random()*93}%;top:${3+Math.random()*90}%;position:absolute;animation-delay:${Math.random()*3}s`;
    const label = status === 'vehicle' ? `GTV-${rand(100,999)}` : status === 'hotspot' ? `ZONE-${rand(1,9)}` : `BIN-${rand(1,248).toString().padStart(3,'0')}`;
    marker.innerHTML = `<div class="marker-pin" style="${status==='hotspot'?'background:var(--yellow);box-shadow:0 0 12px var(--yellow)':''}"></div><div class="marker-label">${label}</div>`;
    container.appendChild(marker);
  }
}

function renderHotspotLegend() {
  const el = document.getElementById('hotspot-legend-list');
  if (!el) return;
  const zones = ['Market Square','Bus Terminal','Railway St.'];
  el.innerHTML = zones.map(z => `<div class="hotspot-leg"><i class="fas fa-fire"></i> ${z}</div>`).join('');
}

function refreshMapMarkers() {
  renderFullMapMarkers();
  updateMapCounts();
}

function updateMapCounts() {
  const vals = {normal: rand(140,170), high: rand(40,65), overflow: rand(18,30), offline: rand(8,16)};
  document.getElementById('map-normal-count').textContent = vals.normal;
  document.getElementById('map-high-count').textContent = vals.high;
  document.getElementById('map-overflow-count').textContent = vals.overflow;
  document.getElementById('map-offline-count').textContent = vals.offline;
}

let mapSatellite = false;
function mapToggleSatellite() {
  mapSatellite = !mapSatellite;
  const container = document.getElementById('full-map');
  if (container) {
    container.style.background = mapSatellite
      ? 'linear-gradient(135deg,#1a2a1a,#0a2a0a,#1a3a1a)'
      : 'linear-gradient(135deg,#030b14,#071522,#040e0a)';
  }
}

function mapToggleHeatmap() {
  const existing = document.getElementById('heatmap-overlay');
  if (existing) { existing.remove(); return; }
  const overlay = document.createElement('div');
  overlay.id = 'heatmap-overlay';
  overlay.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 30% 40%,rgba(255,59,59,0.3),transparent 40%),radial-gradient(ellipse at 70% 60%,rgba(255,136,0,0.2),transparent 35%),radial-gradient(ellipse at 50% 20%,rgba(255,59,59,0.15),transparent 30%);pointer-events:none;z-index:5';
  document.getElementById('full-map').appendChild(overlay);
}

function fullMapZoom(dir) { AppState.fullMapZoom = Math.max(0.5, Math.min(2, AppState.fullMapZoom + dir*0.1)); }
function mapZoom(dir) {}

setInterval(() => {
  if (AppState.currentPage === 'map') {
    const markers = document.querySelectorAll('#full-map-markers .map-marker');
    markers.forEach(m => {
      const dx = (Math.random()-0.5)*2;
      const dy = (Math.random()-0.5)*2;
      const l = parseFloat(m.style.left) + dx*0.3;
      const t = parseFloat(m.style.top) + dy*0.3;
      m.style.left = `${Math.max(2,Math.min(96,l))}%`;
      m.style.top = `${Math.max(2,Math.min(96,t))}%`;
    });
  }
}, 3000);

// ============ ALERTS ============
function initAlerts() {
  AppState.alertData = generateAlerts();
  renderAlerts();
  updateAlertStats();
}

function renderAlerts() {
  const container = document.getElementById('alerts-list');
  if (!container) return;
  const sorted = [...AppState.alertData].sort((a,b) => {
    const sev = {critical:0,medium:1,low:2};
    return sev[a.severity]-sev[b.severity];
  });
  container.innerHTML = sorted.map((a,i) => `
    <div class="alert-item ${a.severity}" id="alert-${a.id}">
      <div class="alert-icon ${a.severity}"><i class="fas ${a.icon}"></i></div>
      <div class="alert-content">
        <div class="alert-title">${a.title}</div>
        <div class="alert-desc">${a.desc}</div>
        <div class="alert-meta">
          <span><i class="fas fa-trash-alt"></i> ${a.binId}</span>
          <span><i class="fas fa-map-marker-alt"></i> ${a.area}</span>
          <span><i class="fas fa-clock"></i> ${a.time}</span>
        </div>
      </div>
      <span class="alert-badge ${a.severity}">${a.severity.toUpperCase()}</span>
      <div class="alert-actions">
        <button class="alert-btn" onclick="resolveAlert('${a.id}')">Resolve</button>
        <button class="alert-btn dismiss" onclick="dismissAlert('${a.id}')"><i class="fas fa-times"></i></button>
      </div>
    </div>`).join('');
}

function updateAlertStats() {
  const counts = {critical:0,medium:0,low:0};
  AppState.alertData.forEach(a => counts[a.severity]++);
  document.getElementById('alerts-critical').textContent = counts.critical;
  document.getElementById('alerts-medium').textContent = counts.medium;
  document.getElementById('alerts-low').textContent = counts.low;
}

function dismissAlert(id) {
  AppState.alertData = AppState.alertData.filter(a => a.id !== id);
  const el = document.getElementById(`alert-${id}`);
  if (el) { el.style.opacity='0'; el.style.transform='translateX(50px)'; el.style.transition='all 0.3s'; setTimeout(()=>el.remove(),300); }
  updateAlertStats();
  const count = parseInt(document.getElementById('alerts-resolved').textContent)+1;
  document.getElementById('alerts-resolved').textContent = count;
}

function resolveAlert(id) {
  dismissAlert(id);
}

function dismissAllAlerts() {
  AppState.alertData = [];
  renderAlerts();
  updateAlertStats();
}

function generateNewAlert() {
  const types = [
    { title:'New Overflow Detected', icon:'fa-exclamation-circle', severity:'critical', cat:'Overflow' },
    { title:'Citizen Complaint Filed', icon:'fa-user-exclamation', severity:'medium', cat:'Complaint' },
    { title:'Gas Sensor Triggered', icon:'fa-skull', severity:'critical', cat:'Toxic Gas' },
  ];
  const t = types[rand(0,types.length-1)];
  const newAlert = {
    ...t,
    id: `ALT-${rand(1000,9999)}`,
    binId: `BIN-${String(rand(1,248)).padStart(3,'0')}`,
    area: AREAS[rand(0,AREAS.length-1)],
    time: 'just now',
    desc: `New ${t.cat} incident at ${AREAS[rand(0,AREAS.length-1)]}. Review immediately.`,
  };
  AppState.alertData.unshift(newAlert);
  renderAlerts();
  updateAlertStats();
  addNotification(newAlert.title, `${newAlert.area} — ${newAlert.time}`, t.severity);
}

// Auto-generate alerts
setInterval(() => {
  if (Math.random() > 0.7) generateNewAlert();
}, 12000);

// ============ ANALYTICS ============
let analyticsCharts = {};
function initAnalytics() {
  setTimeout(() => {
    initWeeklyChart();
    initSegregationChart();
    initAreaChart();
    initEfficiencyChart();
    initMonthlyChart();
  }, 100);
}

function initWeeklyChart() {
  const ctx = document.getElementById('weekly-chart');
  if (!ctx) return;
  if (analyticsCharts.weekly) analyticsCharts.weekly.destroy();
  analyticsCharts.weekly = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
      datasets: [
        { label:'Collected (tons)', data:[42,58,51,67,73,48,39], backgroundColor:'rgba(0,255,136,0.6)', borderRadius:6 },
        { label:'Generated (tons)', data:[55,65,60,75,80,55,42], backgroundColor:'rgba(0,234,255,0.3)', borderRadius:6 },
      ]
    },
    options: chartOptions()
  });
}

function initSegregationChart() {
  const ctx = document.getElementById('segregation-chart');
  if (!ctx) return;
  if (analyticsCharts.seg) analyticsCharts.seg.destroy();
  analyticsCharts.seg = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Organic','Plastic','Paper','Metal','Glass','E-Waste'],
      datasets: [{
        data: [38,24,17,10,7,4],
        backgroundColor: ['#00ff88','#00eaff','#ff8800','#b464ff','#ffd700','#ff3b3b'],
        borderWidth: 0,
      }]
    },
    options: { responsive: true, plugins: { legend: { position:'bottom', labels:{font:{family:'Poppins',size:10},padding:8}}}}
  });
}

function initAreaChart() {
  const ctx = document.getElementById('area-chart');
  if (!ctx) return;
  if (analyticsCharts.area) analyticsCharts.area.destroy();
  analyticsCharts.area = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: AREAS.slice(0,8),
      datasets: [{
        label:'Collection Rate %',
        data: AREAS.slice(0,8).map(()=>rand(60,98)),
        backgroundColor: 'rgba(0,234,255,0.5)',
        borderColor: 'rgba(0,234,255,0.8)',
        borderWidth: 1,
        borderRadius: 6,
      }]
    },
    options: { ...chartOptions(), indexAxis:'y' }
  });
}

function initEfficiencyChart() {
  const ctx = document.getElementById('efficiency-chart');
  if (!ctx) return;
  if (analyticsCharts.eff) analyticsCharts.eff.destroy();
  analyticsCharts.eff = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Efficient','Inefficient'],
      datasets: [{ data:[87,13], backgroundColor:['#00ff88','rgba(255,255,255,0.08)'], borderWidth:0 }]
    },
    options: {
      cutout:'75%', responsive:true,
      plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>`${c.raw}%`}} }
    }
  });
}

function initMonthlyChart() {
  const ctx = document.getElementById('monthly-chart');
  if (!ctx) return;
  if (analyticsCharts.monthly) analyticsCharts.monthly.destroy();
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  analyticsCharts.monthly = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        { label:'Collection (tons)', data:[820,780,910,870,940,980,1020,1050,990,1100,1080,1150], borderColor:'#00ff88', backgroundColor:'rgba(0,255,136,0.1)', tension:0.4, fill:true },
        { label:'Overflow Incidents', data:[28,24,32,27,21,18,20,22,19,17,15,12], borderColor:'#ff3b3b', backgroundColor:'rgba(255,59,59,0.08)', tension:0.4, fill:true, yAxisID:'y2' },
      ]
    },
    options: {
      ...chartOptions(),
      scales: {
        x: { grid:{color:'rgba(0,255,136,0.06)'}, ticks:{font:{family:'Poppins',size:10}} },
        y: { grid:{color:'rgba(0,255,136,0.06)'}, ticks:{font:{family:'Poppins',size:10}}, title:{display:true,text:'Tons',color:'#7a9ab8'} },
        y2: { position:'right', grid:{display:false}, ticks:{font:{family:'Poppins',size:10}}, title:{display:true,text:'Incidents',color:'#7a9ab8'} }
      }
    }
  });
}

function updateAnalytics(period, btn) {
  document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  // Re-randomize chart data
  Object.values(analyticsCharts).forEach(c => {
    if (!c || !c.data) return;
    c.data.datasets.forEach(ds => {
      ds.data = ds.data.map(v => Math.max(10, Math.round(v * (0.7 + Math.random()*0.6))));
    });
    c.update();
  });
}

// ============ REPORTS ============
let allReports = [];
function initReports() {
  allReports = generateReports();
  renderReports();
}

function renderReports() {
  const tbody = document.getElementById('reports-tbody');
  if (!tbody) return;
  let filtered = allReports;
  if (AppState.reportType !== 'all') filtered = filtered.filter(r => r.type === AppState.reportType);
  if (AppState.reportSearch) {
    const q = AppState.reportSearch.toLowerCase();
    filtered = filtered.filter(r => r.id.toLowerCase().includes(q) || r.area.toLowerCase().includes(q) || r.type.includes(q));
  }
  const perPage = 8;
  const total = filtered.length;
  const pages = Math.ceil(total/perPage);
  AppState.reportPage = Math.max(1, Math.min(AppState.reportPage, pages));
  const start = (AppState.reportPage-1)*perPage;
  const visible = filtered.slice(start, start+perPage);
  const typeClassMap = {daily:'rtb-daily',overflow:'rtb-overflow',vehicle:'rtb-vehicle',complaint:'rtb-complaint',ai:'rtb-ai'};
  const typeLabelMap = {daily:'Daily Collection',overflow:'Overflow Report',vehicle:'Vehicle Log',complaint:'Complaint',ai:'AI Prediction'};
  tbody.innerHTML = visible.map(r => `
    <tr>
      <td><span style="color:var(--cyan);font-family:monospace">${r.id}</span></td>
      <td><span class="report-type-badge ${typeClassMap[r.type]}">${typeLabelMap[r.type]}</span></td>
      <td>${r.date}</td>
      <td>${r.area}</td>
      <td><span class="status-badge ${r.status==='ready'?'sb-ready':'sb-pending'}">${r.status==='ready'?'Ready':'Pending'}</span></td>
      <td style="color:var(--text-dim)">${r.size}</td>
      <td>
        <div style="display:flex;gap:6px">
          <button class="alert-btn" onclick="simulateDownload('${r.id}')"><i class="fas fa-download"></i> Download</button>
          <button class="alert-btn"><i class="fas fa-eye"></i></button>
        </div>
      </td>
    </tr>`).join('');
  // Pagination
  const pag = document.getElementById('report-pagination');
  if (pag) {
    pag.innerHTML = Array.from({length:Math.min(pages,5)},(_,i)=>
      `<button class="page-btn ${i+1===AppState.reportPage?'active':''}" onclick="goReportPage(${i+1})">${i+1}</button>`
    ).join('');
  }
}

function goReportPage(p) {
  AppState.reportPage = p;
  renderReports();
}

function filterReportType(type, btn) {
  document.querySelectorAll('.report-type-filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  AppState.reportType = type;
  AppState.reportPage = 1;
  renderReports();
}

function filterReports() {
  AppState.reportSearch = document.getElementById('report-search').value;
  renderReports();
}

function simulateDownload(id) {
  const btn = event.target.closest('button');
  if (btn) { btn.innerHTML='<i class="fas fa-spinner fa-spin"></i>'; setTimeout(()=>btn.innerHTML='<i class="fas fa-check"></i> Done',1200); }
}

function generatePDF() {
  document.getElementById('pdf-popup').classList.remove('hidden');
  const bar = document.getElementById('pdf-progress');
  if (bar) { setTimeout(()=>bar.style.width='100%',100); }
}

function closePDFPopup() {
  document.getElementById('pdf-popup').classList.add('hidden');
  const bar = document.getElementById('pdf-progress');
  if (bar) bar.style.width='0';
}

// ============ COLLECTION ============
function initCollection() {
  AppState.routeData = generateRoutes();
  renderRoutes();
}

function renderRoutes() {
  const grid = document.getElementById('routes-grid');
  if (!grid) return;
  grid.innerHTML = AppState.routeData.map(r => {
    const pfillClass = r.status==='completed'?'gray':r.status==='delayed'?'orange':'green';
    const fuelClass = r.fuel>50?'high':r.fuel>25?'mid':'low';
    return `
    <div class="route-card">
      <div class="route-header">
        <span class="route-truck-id">${r.id}</span>
        <span class="route-status-badge rsb-${r.status}">${r.status.toUpperCase()}</span>
      </div>
      <div class="route-info">
        <div class="ri-item"><span class="ri-label">Driver</span><span class="ri-val">${r.driver}</span></div>
        <div class="ri-item"><span class="ri-label">Speed</span><span class="ri-val">${r.speed} km/h</span></div>
        <div class="ri-item"><span class="ri-label">Bins</span><span class="ri-val">${r.binsCollected}/${r.binsTotal}</span></div>
        <div class="ri-item"><span class="ri-label">Distance</span><span class="ri-val">${r.distance} km</span></div>
      </div>
      <div class="route-progress-label"><span>${r.route}</span><span style="color:var(--text-dim)">${r.progress}%</span></div>
      <div class="route-pbar"><div class="route-pfill ${pfillClass}" style="width:${r.progress}%"></div></div>
      <div class="fuel-bar-wrap">
        <div class="fuel-label"><span><i class="fas fa-gas-pump"></i> Fuel</span><span>${r.fuel}%</span></div>
        <div class="fuel-bar"><div class="fuel-fill ${fuelClass}" style="width:${r.fuel}%"></div></div>
      </div>
      <div class="route-eta" style="margin-top:8px">
        <span>ETA: <span class="eta-val">${r.eta}</span></span>
        <span style="color:${r.status==='delayed'?'var(--orange)':'var(--text-dim)'}"><i class="fas fa-clock"></i></span>
      </div>
    </div>`;
  }).join('');
}

// Update routes periodically
setInterval(() => {
  if (AppState.currentPage !== 'collection') return;
  AppState.routeData.forEach(r => {
    if (r.status === 'completed') return;
    r.progress = Math.min(100, r.progress + rand(0,3));
    if (r.progress >= 100) { r.status='completed'; r.speed=0; r.eta='—'; }
    r.fuel = Math.max(0, r.fuel - randFloat(0,0.5));
    if (r.status==='active') r.speed=rand(20,60);
  });
  renderRoutes();
  document.getElementById('routes-active').textContent = AppState.routeData.filter(r=>r.status==='active').length;
  document.getElementById('routes-completed').textContent = AppState.routeData.filter(r=>r.status==='completed').length;
}, 5000);

// ============ HOTSPOTS ============
function initHotspots() {
  AppState.hotspotData = generateHotspots();
  renderHotspots();
  renderAIRecommendations();
}

function renderHotspots() {
  const grid = document.getElementById('hotspots-grid');
  if (!grid) return;
  grid.innerHTML = AppState.hotspotData.map(h => `
    <div class="hotspot-card ${h.risk}-zone" data-risk="${h.risk}">
      <div class="hotspot-pulse-bg"></div>
      <div class="hotspot-header">
        <span class="hotspot-zone-name">${h.name}</span>
        <span class="hotspot-risk risk-${h.risk}">${h.risk.toUpperCase()}</span>
      </div>
      <div class="hotspot-area"><i class="fas fa-map-marker-alt cyan-text"></i> ${h.area}</div>
      <div class="hotspot-ai-pct">${h.aiPct}%</div>
      <div class="hotspot-pct-label">Overflow Probability (AI)</div>
      <div class="hotspot-bar"><div class="hotspot-fill" style="width:${h.aiPct}%"></div></div>
      <div class="hotspot-meta">
        <span><i class="fas fa-clock"></i> Est. ${h.predictedTime}</span>
        <span><i class="fas fa-trash-alt"></i> ${h.bins} bins</span>
        <span><i class="fas fa-thermometer-half"></i> ${h.temp}°C</span>
      </div>
    </div>`).join('');
}

function renderAIRecommendations() {
  const el = document.getElementById('ai-recommendations');
  if (!el) return;
  const recs = [
    {icon:'fa-truck', color:'var(--cyan)', text:'Deploy extra vehicle to Market Square immediately'},
    {icon:'fa-bell', color:'var(--orange)', text:'Alert collection teams for Bus Terminal area'},
    {icon:'fa-recycle', color:'var(--accent)', text:'Increase frequency at Railway Station zone'},
    {icon:'fa-shield-alt', color:'var(--accent)', text:'Pre-emptive collection reduces overflow by 78%'},
  ];
  el.innerHTML = recs.map(r => `
    <div class="ai-rec">
      <i class="fas ${r.icon}" style="color:${r.color}"></i>
      <span style="font-size:12px">${r.text}</span>
    </div>`).join('');
}

function refreshHotspots() {
  AppState.hotspotData = generateHotspots();
  renderHotspots();
}

setInterval(() => {
  if (AppState.currentPage !== 'hotspots') return;
  AppState.hotspotData.forEach(h => {
    h.aiPct = Math.max(10, Math.min(99, h.aiPct + rand(-3,4)));
  });
  renderHotspots();
}, 6000);

// ============ CITIZENS ============
function initCitizens() {
  AppState.complaintData = generateComplaints();
  renderComplaints();
}

function renderComplaints() {
  const grid = document.getElementById('complaints-grid');
  if (!grid) return;
  const statusClass = {open:'csb-open',inprogress:'csb-progress',resolved:'csb-resolved'};
  const statusLabel = {open:'Open',inprogress:'In Progress',resolved:'Resolved'};
  grid.innerHTML = AppState.complaintData.map(c => `
    <div class="complaint-card" id="cmp-${c.id}">
      <div class="complaint-header">
        <div class="complaint-avatar"><img src="${c.avatar}" alt="${c.name}"></div>
        <div>
          <div class="complaint-user">${c.name}</div>
          <div class="complaint-time"><i class="fas fa-clock"></i> ${c.time}</div>
        </div>
      </div>
      <div class="complaint-img-placeholder">${c.icon}</div>
      <div class="complaint-desc">${c.type}</div>
      <div class="complaint-meta">
        <span class="complaint-area"><i class="fas fa-map-marker-alt"></i> ${c.area}</span>
        <span class="complaint-status-badge ${statusClass[c.status]}">${statusLabel[c.status]}</span>
      </div>
      <div class="complaint-team"><i class="fas fa-users cyan-text"></i> Assigned: ${c.team}</div>
      <div class="complaint-actions">
        <button class="comp-btn resolve" onclick="resolveComplaint('${c.id}')"><i class="fas fa-check"></i> Resolve</button>
        <button class="comp-btn escalate" onclick="escalateComplaint('${c.id}')"><i class="fas fa-arrow-up"></i> Escalate</button>
        <button class="comp-btn"><i class="fas fa-eye"></i> View</button>
      </div>
    </div>`).join('');
  updateCitizenStats();
}

function updateCitizenStats() {
  const counts = {open:0,inprogress:0,resolved:0};
  AppState.complaintData.forEach(c => counts[c.status]++);
  const openEl = document.getElementById('open-complaints');
  const inpEl = document.getElementById('inprogress-complaints');
  const resEl = document.getElementById('resolved-complaints');
  if (openEl) openEl.textContent = counts.open;
  if (inpEl) inpEl.textContent = counts.inprogress;
  if (resEl) resEl.textContent = counts.resolved;
}

function resolveComplaint(id) {
  const c = AppState.complaintData.find(x=>x.id===id);
  if (c) { c.status='resolved'; renderComplaints(); }
}

function escalateComplaint(id) {
  const c = AppState.complaintData.find(x=>x.id===id);
  if (c) { c.status='inprogress'; renderComplaints(); }
}

function generateComplaint() {
  const newC = generateComplaints()[0];
  newC.time = 'just now';
  AppState.complaintData.unshift(newC);
  renderComplaints();
}

// ============ SETTINGS ============
function initSettings() {
  updateSystemHealth();
}

function updateSliderDisplay(slider) {
  const valEl = document.getElementById(`${slider.id}-val`);
  if (valEl) valEl.textContent = slider.value + '%';
}

function toggleTheme() {
  document.body.classList.toggle('light-mode');
  localStorage.setItem('smartbin-theme', document.body.classList.contains('light-mode')?'light':'dark');
}

function saveSettings() {
  localStorage.setItem('smartbin-settings', JSON.stringify(AppState.settings));
  document.getElementById('settings-popup').classList.remove('hidden');
  setTimeout(closeSettingsPopup, 2000);
}

function closeSettingsPopup() {
  document.getElementById('settings-popup').classList.add('hidden');
}

function updateSystemHealth() {
  setInterval(() => {
    if (AppState.currentPage !== 'settings') return;
    const update = (id, barId, color) => {
      const v = rand(20,75);
      const el = document.getElementById(id);
      const bar = document.getElementById(barId);
      if (el) el.textContent = v+'%';
      if (bar) bar.style.width = v+'%';
    };
    update('cpu-val','cpu-bar','green');
    update('mem-val','mem-bar','orange');
    update('net-val','net-bar','cyan');
    update('str-val','str-bar','green');
  }, 2500);
}

// ============ NOTIFICATIONS ============
function initNotifications() {
  const defaultNotifs = [
    { title:'BIN-042 Overflow Alert', detail:'Market Square — 96% fill', color:'var(--red)' },
    { title:'Route Optimized', detail:'GTV-302 rerouted successfully', color:'var(--accent)' },
    { title:'AI Hotspot Detected', detail:'Bus Terminal — 2.3hr risk', color:'var(--orange)' },
    { title:'Collection Complete', detail:'North Zone — 45 bins cleared', color:'var(--cyan)' },
    { title:'New Citizen Complaint', detail:'South Zone — Bin overflow', color:'var(--orange)' },
  ];
  AppState.notifications = defaultNotifs;
  renderNotifications();
}

function renderNotifications() {
  const container = document.getElementById('notif-items');
  if (!container) return;
  container.innerHTML = AppState.notifications.map(n => `
    <div class="notif-item">
      <div class="notif-item-title"><i class="fas fa-circle" style="font-size:8px;color:${n.color}"></i>${n.title}</div>
      <div class="notif-item-time">${n.detail}</div>
    </div>`).join('');
}

function addNotification(title, detail, severity) {
  const color = {critical:'var(--red)',medium:'var(--orange)',low:'var(--accent)'}[severity]||'var(--cyan)';
  AppState.notifications.unshift({title,detail,color});
  if (AppState.notifications.length > 10) AppState.notifications.pop();
  const count = document.getElementById('notif-count');
  if (count) count.textContent = Math.min(parseInt(count.textContent)+1, 99);
  renderNotifications();
}

function toggleNotifPanel() {
  const panel = document.getElementById('notif-panel');
  panel.classList.toggle('hidden');
  AppState.notifPanelOpen = !AppState.notifPanelOpen;
  if (AppState.notifPanelOpen) {
    const count = document.getElementById('notif-count');
    if (count) count.textContent = '0';
  }
}

// ============ BOOT ============
function boot() {
  // Load saved theme
  if (localStorage.getItem('smartbin-theme') === 'light') document.body.classList.add('light-mode');
  initNotifications();
  navigate('dashboard');
}

window.addEventListener('load', boot);
