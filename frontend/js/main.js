
  // ── PAGE SWITCHING ──
  const PAGES = ['home','features','howitworks','impact','about'];
  const loginCol = document.getElementById('login-col-home');

  function showPage(pageId, clickedLink) {
    // hide all pages
    PAGES.forEach(id => {
      const el = document.getElementById('page-' + id);
      if (el) el.style.display = 'none';
    });
    // show selected
    const target = document.getElementById('page-' + pageId);
    if (target) target.style.display = (pageId === 'home') ? 'contents' : 'block';

    // show/hide login card (only on home)
    if (loginCol) loginCol.style.display = (pageId === 'home') ? '' : 'none';

    // update active nav link
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    if (clickedLink && !clickedLink.classList.contains('nav-login')) {
      clickedLink.classList.add('active');
    }

    // close mobile menu
    document.getElementById('navlinks').classList.remove('open');

    window.scrollTo(0, 0);
    return false;
  }

  // initialise: home visible, rest hidden
  showPage('home', document.querySelector('.nav-links a'));

  // Particles
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + 10,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.6 + 0.2,
      opacity: 0,
      maxOpacity: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.6 ? '#00ff88' : Math.random() > 0.5 ? '#00e5ff' : '#ffffff',
    };
  }

  for (let i = 0; i < 60; i++) {
    const p = createParticle();
    p.y = Math.random() * canvas.height;
    p.opacity = Math.random() * p.maxOpacity;
    particles.push(p);
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, i) => {
      p.y -= p.speed;
      if (p.y < p.size * 3) p.opacity -= 0.01;
      else if (p.opacity < p.maxOpacity) p.opacity += 0.005;

      if (p.y < -10 || p.opacity <= 0) particles[i] = createParticle();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // Eye toggle
  const eyeBtn = document.getElementById('eyeBtn');
  const pwdInput = document.getElementById('pwdInput');
  const eyeIcon = document.getElementById('eyeIcon');
  eyeBtn.addEventListener('click', () => {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    eyeIcon.className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
  });

  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const navlinks = document.getElementById('navlinks');
  hamburger.addEventListener('click', () => {
    navlinks.classList.toggle('open');
  });

  // Navbar scroll
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    nav.style.background = window.scrollY > 20 
      ? 'rgba(2,8,16,0.92)' 
      : 'rgba(2,10,20,0.7)';
  });

  // Animated stat counters
  function animateCounter(el, target, suffix) {
    const duration = 2000;
    const start = performance.now();
    const isFloat = target % 1 !== 0;
    function update(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const val = target * eased;
      el.textContent = (isFloat ? val.toFixed(1) : Math.round(val).toLocaleString()) + (suffix || '');
      if (elapsed < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // Run counters on load
  setTimeout(() => {
    document.querySelectorAll('.stat-num').forEach(el => {
      const text = el.textContent;
      if (text.includes('2,457')) animateCounter(el, 2457, '');
      else if (text.includes('348')) animateCounter(el, 348, '');
      else if (text.includes('12.8K')) { let v=0; const t=performance.now(); (function up(n){const e=Math.min((n-t)/2000,1),r=1-Math.pow(1-e,3),val=12800*r;el.textContent=(val/1000).toFixed(1)+'K';if(e<1)requestAnimationFrame(up);})(t); }
      else if (text.includes('5.3')) animateCounter(el, 5.3, ' Tons');
    });
  }, 500);

  // //open dashboard function 
   function dashopen(){

  //           let username = document.getElementById("username").value;
  //           let password = document.getElementById("password").value;

  //           // Simple checking
  //           if(username != null && password != null) {

  //               // Dashboard page open

  //           } else {

  //               alert("Wrong Username or Password");
   window.location.href = "page/dashboard.html"; 

  //           }

        

 }

  