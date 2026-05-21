/* ========================================
   ORION — MAIN JAVASCRIPT
   ======================================== */

'use strict';

// ── UTILITIES ──────────────────────────────
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const qs = sel => document.querySelector(sel);
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// ── LOADER ─────────────────────────────────
(function initLoader() {
  const loader   = $('loader');
  const fill     = $('loaderFill');
  const pct      = $('loaderPct');
  const sub      = $('loaderSub');
  const messages = ['Initializing 3D engine...', 'Loading shaders...', 'Compiling components...', 'Almost ready...'];
  let progress = 0;
  let msgIdx = 0;

  // Loader canvas particles
  const lc = $('loaderCanvas');
  if (lc) {
    lc.width = window.innerWidth;
    lc.height = window.innerHeight;
    const lctx = lc.getContext('2d');
    const pts = Array.from({length:60},()=>({
      x: Math.random()*lc.width, y: Math.random()*lc.height,
      vx:(Math.random()-0.5)*0.4, vy:(Math.random()-0.5)*0.4,
      r: Math.random()*2+0.5
    }));
    function drawLoader(){
      lctx.clearRect(0,0,lc.width,lc.height);
      pts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>lc.width) p.vx*=-1;
        if(p.y<0||p.y>lc.height) p.vy*=-1;
        lctx.beginPath();
        lctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        lctx.fillStyle='rgba(74,240,196,0.4)';
        lctx.fill();
      });
      requestAnimationFrame(drawLoader);
    }
    drawLoader();
  }

  const interval = setInterval(()=>{
    progress += Math.random()*12 + 4;
    if (progress > 100) progress = 100;
    fill.style.width = progress + '%';
    pct.textContent = Math.floor(progress) + '%';
    if (msgIdx < messages.length && progress > msgIdx * 25) {
      sub.textContent = messages[msgIdx++];
    }
    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(()=>{
        loader.classList.add('hidden');
        animateHero();
      }, 400);
    }
  }, 80);
})();

// ── CURSOR ─────────────────────────────────
(function initCursor(){
  const cursor = $('cursor');
  const ring   = $('cursorRing');
  let mx=0, my=0, rx=0, ry=0;

  document.addEventListener('mousemove', e=>{
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx-4}px,${my-4}px)`;
  });

  function animRing(){
    rx += (mx-rx)*0.12;
    ry += (my-ry)*0.12;
    ring.style.transform = `translate(${rx-16}px,${ry-16}px)`;
    requestAnimationFrame(animRing);
  }
  animRing();

  document.querySelectorAll('button,a,[data-tilt]').forEach(el=>{
    el.addEventListener('mouseenter',()=>ring.classList.add('hovered'));
    el.addEventListener('mouseleave',()=>ring.classList.remove('hovered'));
  });
})();

// ── NAV ────────────────────────────────────
(function initNav(){
  const nav    = $('nav') || qs('.nav');
  const burger = $('navBurger');
  const menu   = $('mobileMenu');

  window.addEventListener('scroll',()=>{
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  burger.addEventListener('click',()=>{
    menu.classList.toggle('open');
  });
  $$('.mm-link').forEach(l=>l.addEventListener('click',()=>menu.classList.remove('open')));
})();

// ── HERO 3D (Three.js) ──────────────────────
function animateHero() {
  const canvas = $('heroCanvas');
  if (!canvas || !window.THREE) return;

  const W = canvas.offsetWidth, H = canvas.offsetHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W/H, 0.1, 100);
  camera.position.set(0, 0, 5);

  // Particles
  const count = 3500;
  const positions = new Float32Array(count * 3);
  const colors    = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 8 + Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    positions[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i*3+2] = r * Math.cos(phi);
    const t = Math.random();
    colors[i*3]   = t < 0.5 ? 0.29 + t*0.1 : 0.49;
    colors[i*3+1] = t < 0.5 ? 0.94 - t*0.1 : 0.7;
    colors[i*3+2] = t < 0.5 ? 0.76 : 0.93;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size: 0.03, vertexColors: true, transparent: true, opacity: 0.7 });
  scene.add(new THREE.Points(geo, mat));

  // Central wireframe torus knot
  const kGeo = new THREE.TorusKnotGeometry(1.6, 0.45, 120, 20);
  const kMat = new THREE.MeshBasicMaterial({ color: 0x4af0c4, wireframe: true, transparent: true, opacity: 0.18 });
  const knot = new THREE.Mesh(kGeo, kMat);
  scene.add(knot);

  // Outer ring
  const rGeo = new THREE.TorusGeometry(3, 0.015, 16, 120);
  const rMat = new THREE.MeshBasicMaterial({ color: 0x63b3ed, transparent: true, opacity: 0.25 });
  const ring1 = new THREE.Mesh(rGeo, rMat); ring1.rotation.x = 1.2;
  scene.add(ring1);

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e=>{
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let frame = 0;
  function render() {
    frame++;
    requestAnimationFrame(render);
    knot.rotation.x += 0.003;
    knot.rotation.y += 0.005;
    ring1.rotation.z += 0.004;
    scene.rotation.y += (mouseX * 0.3 - scene.rotation.y) * 0.02;
    scene.rotation.x += (-mouseY * 0.15 - scene.rotation.x) * 0.02;
    renderer.render(scene, camera);
  }
  render();

  window.addEventListener('resize',()=>{
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    renderer.setSize(w,h);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  });

  // Animate hero text
  $$('.title-line').forEach((el,i) => {
    setTimeout(()=>el.classList.add('visible'), i*150);
  });
  setTimeout(()=>qs('.hero-desc')?.classList.add('visible'), 400);
  setTimeout(()=>qs('.hero-ctas')?.classList.add('visible'), 600);
  setTimeout(()=>qs('.hero-trust')?.classList.add('visible'), 800);
}

// ── ABOUT 3D CANVAS ────────────────────────
(function initAboutCanvas(){
  const canvas = $('aboutCanvas');
  if(!canvas || !window.THREE) return;
  const W = canvas.offsetWidth || 400;
  const H = canvas.offsetHeight || 400;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setSize(W,H);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50,W/H,0.1,100);
  camera.position.z = 4;

  const geo = new THREE.IcosahedronGeometry(1.5, 1);
  const mat = new THREE.MeshBasicMaterial({color:0x4af0c4, wireframe:true, transparent:true, opacity:0.35});
  const mesh = new THREE.Mesh(geo,mat);
  scene.add(mesh);

  const pGeo = new THREE.BufferGeometry();
  const pp = new Float32Array(600);
  for(let i=0;i<600;i++) pp[i]=(Math.random()-0.5)*8;
  pGeo.setAttribute('position',new THREE.BufferAttribute(pp,3));
  scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({size:0.04,color:0x63b3ed,transparent:true,opacity:0.5})));

  function render(){
    requestAnimationFrame(render);
    mesh.rotation.x+=0.004; mesh.rotation.y+=0.006;
    renderer.render(scene,camera);
  }
  render();
})();

// ── COUNTER ANIMATION ──────────────────────
(function initCounters(){
  const observed = new Set();
  const io = new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting || observed.has(target)) return;
      observed.add(target);
      const end = parseFloat(target.dataset.target);
      const isFloat = end % 1 !== 0;
      const duration = 1800;
      const step = 16;
      const steps = duration/step;
      let current = 0;
      const inc = end/steps;
      const timer = setInterval(()=>{
        current = Math.min(current+inc, end);
        target.textContent = isFloat ? current.toFixed(2) : Math.floor(current).toLocaleString();
        if(current >= end) clearInterval(timer);
      }, step);
    });
  }, {threshold:0.5});
  $$('[data-target]').forEach(el=>io.observe(el));
})();

// ── TILT CARDS ─────────────────────────────
$$('[data-tilt]').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top ) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave',()=>{
    card.style.transform = '';
  });
});

// ── SCROLL REVEAL ──────────────────────────
(function initReveal(){
  const io = new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting){ target.classList.add('revealed'); io.unobserve(target); }
    });
  },{threshold:0.15});

  const style = document.createElement('style');
  style.textContent = `
    .reveal { opacity:0; transform:translateY(32px); transition: opacity 0.7s cubic-bezier(.4,0,.2,1), transform 0.7s cubic-bezier(.4,0,.2,1); }
    .reveal.revealed { opacity:1; transform:none; }
    .reveal-delay-1 { transition-delay:0.1s; }
    .reveal-delay-2 { transition-delay:0.2s; }
    .reveal-delay-3 { transition-delay:0.3s; }
  `;
  document.head.appendChild(style);

  ['.section-header','.product-card','.pricing-card','.testi-card','.process-step',
   '.contact-left','.contact-form','.stat-item','.value-item','.channel']
    .forEach(sel=>{
      $$(sel).forEach((el,i)=>{
        el.classList.add('reveal');
        if(i%3===1) el.classList.add('reveal-delay-1');
        if(i%3===2) el.classList.add('reveal-delay-2');
        io.observe(el);
      });
    });
})();

// ── CODE DEMO ──────────────────────────────
(function initCodeDemo(){
  const snippets = {
    ts: {
      file: 'index.ts',
      code: `<span class="tok-keyword">import</span> { <span class="tok-type">OrionClient</span> } <span class="tok-keyword">from</span> <span class="tok-string">'@orion/sdk'</span>;

<span class="tok-comment">// Initialize the ORION client</span>
<span class="tok-keyword">const</span> client = <span class="tok-keyword">new</span> <span class="tok-func">OrionClient</span>({
  apiKey: process.env.<span class="tok-type">ORION_API_KEY</span>,
  region: <span class="tok-string">'us-east-1'</span>,
  timeout: <span class="tok-num">5000</span>,
});

<span class="tok-comment">// Deploy a model inference endpoint</span>
<span class="tok-keyword">const</span> endpoint = <span class="tok-keyword">await</span> client.ai.<span class="tok-func">deploy</span>({
  model: <span class="tok-string">'orion/sentiment-v3'</span>,
  replicas: <span class="tok-num">3</span>,
  autoscale: <span class="tok-keyword">true</span>,
});

<span class="tok-comment">// Run inference</span>
<span class="tok-keyword">const</span> result = <span class="tok-keyword">await</span> endpoint.<span class="tok-func">predict</span>({
  text: <span class="tok-string">"ORION is genuinely amazing"</span>,
});
<span class="tok-comment">// → { label: "positive", score: 0.98 }</span>`
    },
    py: {
      file: 'main.py',
      code: `<span class="tok-keyword">from</span> orion <span class="tok-keyword">import</span> <span class="tok-type">OrionClient</span>, <span class="tok-type">DeployConfig</span>
<span class="tok-keyword">import</span> os

<span class="tok-comment"># Initialize client</span>
client = <span class="tok-type">OrionClient</span>(
    api_key=os.environ[<span class="tok-string">"ORION_API_KEY"</span>],
    region=<span class="tok-string">"us-east-1"</span>
)

<span class="tok-comment"># Deploy inference endpoint</span>
config = <span class="tok-type">DeployConfig</span>(
    model=<span class="tok-string">"orion/sentiment-v3"</span>,
    replicas=<span class="tok-num">3</span>,
    autoscale=<span class="tok-keyword">True</span>
)
endpoint = client.ai.<span class="tok-func">deploy</span>(config)

<span class="tok-comment"># Run batch inference</span>
results = endpoint.<span class="tok-func">predict_batch</span>([
    <span class="tok-string">"ORION is incredibly fast"</span>,
    <span class="tok-string">"Deployment was seamless"</span>
])
<span class="tok-comment"># → [{"label":"positive","score":0.97}, ...]</span>`
    },
    go: {
      file: 'main.go',
      code: `<span class="tok-keyword">package</span> main

<span class="tok-keyword">import</span> (
    <span class="tok-string">"context"</span>
    <span class="tok-string">"fmt"</span>
    orion <span class="tok-string">"github.com/orion-dev/sdk-go"</span>
)

<span class="tok-keyword">func</span> <span class="tok-func">main</span>() {
    <span class="tok-comment">// Initialize client</span>
    client := orion.<span class="tok-func">NewClient</span>(
        orion.<span class="tok-func">WithAPIKey</span>(<span class="tok-string">"your_api_key"</span>),
        orion.<span class="tok-func">WithRegion</span>(<span class="tok-string">"us-east-1"</span>),
    )

    <span class="tok-comment">// Deploy a model</span>
    endpoint, _ := client.AI.<span class="tok-func">Deploy</span>(
        context.<span class="tok-func">Background</span>(),
        &amp;orion.DeployConfig{
            Model:     <span class="tok-string">"orion/sentiment-v3"</span>,
            Replicas:  <span class="tok-num">3</span>,
            Autoscale: <span class="tok-keyword">true</span>,
        },
    )

    result, _ := endpoint.<span class="tok-func">Predict</span>(ctx, <span class="tok-string">"ORION ❤"</span>)
    fmt.<span class="tok-func">Println</span>(result.Label) <span class="tok-comment">// positive</span>
}`
    }
  };

  let activeLang = 'ts';

  function setLang(lang){
    activeLang = lang;
    $$('.lang-tab').forEach(t=>t.classList.toggle('active', t.dataset.lang===lang));
    $('codeFilename').textContent = snippets[lang].file;
    $('codeContent').innerHTML = snippets[lang].code;
  }
  setLang('ts');

  $$('.lang-tab').forEach(btn=>btn.addEventListener('click',()=>setLang(btn.dataset.lang)));

  $('codeCopy')?.addEventListener('click',()=>{
    const text = $('codeContent').textContent;
    navigator.clipboard.writeText(text).then(()=>{
      $('codeCopy').textContent = 'Copied!';
      setTimeout(()=>{ $('codeCopy').textContent = 'Copy'; }, 1800);
    });
  });
})();

// ── BILLING TOGGLE ─────────────────────────
(function initBilling(){
  const toggle = $('billingToggle');
  if(!toggle) return;
  toggle.addEventListener('change',()=>{
    const annual = toggle.checked;
    $$('.billing-opt').forEach((el,i)=>el.classList.toggle('active',i===(annual?1:0)));
    $$('.price-amt').forEach(el=>{
      el.textContent = annual ? el.dataset.annual : el.dataset.monthly;
    });
  });

  // Pricing CTA
  $$('.pricing-card button[data-plan]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const plan = btn.dataset.plan;
      if(plan==='Free'){
        alert('Redirecting to sign-up...\n(Connect your auth flow here)');
      } else {
        openModal('demoModal');
      }
    });
  });
})();

// ── TESTIMONIALS SLIDER ────────────────────
(function initTestimonials(){
  const track  = $('testimonialsTrack');
  const cards  = $$('.testi-card');
  const dotsEl = $('testiDots');
  if(!track || !cards.length) return;

  let current = 0;
  const total = cards.length;
  let perView = window.innerWidth < 768 ? 1 : 2;

  // Build dots
  Array.from({length: Math.ceil(total/perView)}).forEach((_,i)=>{
    const d = document.createElement('button');
    d.className = 'testi-dot' + (i===0?' active':'');
    d.addEventListener('click',()=>goTo(i));
    dotsEl.appendChild(d);
  });

  function goTo(idx){
    current = clamp(idx, 0, Math.ceil(total/perView)-1);
    const offset = current * perView * (cards[0].offsetWidth + 20);
    track.scrollTo({left: offset, behavior:'smooth'});
    $$('.testi-dot').forEach((d,i)=>d.classList.toggle('active',i===current));
  }

  $('testiPrev')?.addEventListener('click',()=>goTo(current-1));
  $('testiNext')?.addEventListener('click',()=>goTo(current+1));

  window.addEventListener('resize',()=>{
    perView = window.innerWidth < 768 ? 1 : 2;
    goTo(0);
  });

  // Auto-play
  setInterval(()=>goTo((current+1) % Math.ceil(total/perView)), 5000);
})();

// ── CONTACT FORM ───────────────────────────
$('contactForm')?.addEventListener('submit', e=>{
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.textContent = 'Sending...';
  btn.disabled = true;
  setTimeout(()=>{
    btn.textContent = 'Send Message →';
    btn.disabled = false;
    $('formSuccess').classList.add('show');
    e.target.reset();
    setTimeout(()=>$('formSuccess').classList.remove('show'), 5000);
  }, 1200);
});

// ── MODAL SYSTEM ───────────────────────────
function openModal(id){ $(id)?.classList.add('open'); document.body.style.overflow='hidden'; }
function closeModal(id){ $(id)?.classList.remove('open'); document.body.style.overflow=''; }

$$('.modal-overlay').forEach(ov=>{
  ov.addEventListener('click',e=>{ if(e.target===ov) closeModal(ov.id); });
});

// ── BOOK DEMO MODAL ────────────────────────
(function initBookingModal(){
  const state = { type: null, date: null, time: null, calYear: null, calMonth: null };

  // Open triggers
  ['navDemoBtn','heroDemoBtn','mmDemoBtn','productDemoBtn','enterpriseBtn'].forEach(id=>{
    $(id)?.addEventListener('click',()=>{ resetBooking(); openModal('demoModal'); });
  });
  $('modalClose')?.addEventListener('click',()=>closeModal('demoModal'));

  function resetBooking(){
    state.type=null; state.date=null; state.time=null;
    const d = new Date();
    state.calYear = d.getFullYear();
    state.calMonth = d.getMonth();
    goStep(1);
  }

  function goStep(n){
    $$('.modal-step').forEach(s=>s.classList.remove('active'));
    $('mStep'+n)?.classList.add('active');
    $$('.prog-step').forEach(s=>s.classList.toggle('active', parseInt(s.dataset.step)<=n && n<5));
    $('modalProgress').style.display = n===5 ? 'none' : 'flex';
  }

  // Step 1 — type
  $$('.demo-opt').forEach(btn=>{
    btn.addEventListener('click',()=>{
      $$('.demo-opt').forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
      state.type = btn.dataset.type;
      setTimeout(()=>{ buildCalendar(); goStep(2); }, 250);
    });
  });

  // Step 2 — calendar
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  function buildCalendar(){
    const grid = $('calGrid');
    $('calMonthLabel').textContent = MONTHS[state.calMonth]+' '+state.calYear;
    grid.innerHTML = '';
    DAYS.forEach(d=>{
      const el=document.createElement('div');
      el.className='cal-day-header'; el.textContent=d; grid.appendChild(el);
    });
    const first = new Date(state.calYear, state.calMonth, 1).getDay();
    const total = new Date(state.calYear, state.calMonth+1, 0).getDate();
    const today = new Date();
    for(let i=0;i<first;i++){const e=document.createElement('div');e.className='cal-day empty';grid.appendChild(e);}
    for(let d=1;d<=total;d++){
      const el=document.createElement('div');
      const dt = new Date(state.calYear, state.calMonth, d);
      const isPast = dt < new Date(today.getFullYear(),today.getMonth(),today.getDate());
      const isWknd = dt.getDay()===0||dt.getDay()===6;
      const isToday = dt.toDateString()===today.toDateString();
      el.className = 'cal-day'+(isPast||isWknd?' past':' available')+(isToday?' today':'');
      el.textContent = d;
      if(!isPast && !isWknd){
        el.addEventListener('click',()=>{
          $$('.cal-day').forEach(c=>c.classList.remove('selected-day'));
          el.classList.add('selected-day');
          state.date = dt;
          setTimeout(()=>{ buildTimeSlots(); goStep(3); }, 250);
        });
      }
      grid.appendChild(el);
    }
  }
  $('calPrev')?.addEventListener('click',()=>{
    state.calMonth--; if(state.calMonth<0){state.calMonth=11;state.calYear--;} buildCalendar();
  });
  $('calNext')?.addEventListener('click',()=>{
    state.calMonth++; if(state.calMonth>11){state.calMonth=0;state.calYear++;} buildCalendar();
  });

  // Step 3 — time slots
  const TIMES = ['09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];
  const BOOKED_IDX = [2,5,9];
  function buildTimeSlots(){
    const grid = $('timeGrid');
    const dl   = $('chosenDateLabel');
    if(dl) dl.textContent = '// '+state.date.toDateString();
    grid.innerHTML = '';
    TIMES.forEach((t,i)=>{
      const btn = document.createElement('button');
      const isBooked = BOOKED_IDX.includes(i);
      btn.className = 'time-slot'+(isBooked?' booked':' available');
      btn.textContent = t;
      if(!isBooked){
        btn.addEventListener('click',()=>{
          $$('.time-slot').forEach(s=>s.classList.remove('selected-time'));
          btn.classList.add('selected-time');
          state.time = t;
          setTimeout(()=>goStep(4), 250);
        });
      }
      grid.appendChild(btn);
    });
  }

  // Step 4 — confirm
  $('confirmDemo')?.addEventListener('click',()=>{
    const name  = $('bkName')?.value.trim();
    const email = $('bkEmail')?.value.trim();
    if(!name || !email){ alert('Please fill in your name and email.'); return; }
    $('confirmedMsg').textContent =
      `${state.type} confirmed for ${state.date.toDateString()} at ${state.time}, ${name}.`;
    goStep(5);
  });

  $('closeConfirmed')?.addEventListener('click',()=>closeModal('demoModal'));
})();

// ── VIDEO MODAL ────────────────────────────
$('heroWatchBtn')?.addEventListener('click',()=>openModal('videoModal'));
$('videoClose')?.addEventListener('click',()=>closeModal('videoModal'));

// ── CHAT WIDGET ────────────────────────────
(function initChat(){
  const widget  = $('chatWidget');
  const toggle  = $('chatToggle');
  const panel   = $('chatPanel');
  const msgs    = $('chatMessages');
  const input   = $('chatInput');
  const sendBtn = $('chatSend');
  const unread  = $('chatUnread');
  const qr      = $('chatQuickReplies');
  let open = false;

  const botResponses = {
    default: ["Great question! Our team would love to help you with that. Feel free to book a demo for a detailed walkthrough.", "That's something our solutions engineers can walk you through. Want to book a quick call?", "Thanks for reaching out! I'll make sure our team gets back to you on this very soon."],
    cloud: ["ORION Cloud is our flagship infrastructure platform — infinitely scalable with 99.99% uptime SLA, multi-region deployment, and over 200 API integrations. Would you like a demo?", "ORION Cloud handles everything from auto-scaling pods to real-time observability. It's loved by 50,000+ developers. Want me to connect you with our team?"],
    pricing: ["We offer three plans: Free (great for prototypes), Pro at $79/mo (for production teams), and Enterprise (custom pricing for large orgs). Annual plans save you 20%! Which fits your needs?", "Our pricing is fully transparent — no surprise bills. The Free plan lets you explore, and Pro covers most professional teams at $79/month. Want to discuss Enterprise options?"],
    demo: ["I'd love to help you book a demo! Click the 'Book a Demo' button in the top nav, or I can trigger it for you. What type of session interests you?"],
    support: ["For technical support, you can email support@orion.dev or open a ticket in your dashboard. Pro & Enterprise users get priority response times within 2 hours. What's the issue?"],
  };

  function getResponse(text){
    const t = text.toLowerCase();
    if(t.includes('cloud')||t.includes('infrastructure')) return pick(botResponses.cloud);
    if(t.includes('price')||t.includes('pricing')||t.includes('cost')||t.includes('plan')) return pick(botResponses.pricing);
    if(t.includes('demo')||t.includes('book')||t.includes('call')) return pick(botResponses.demo);
    if(t.includes('support')||t.includes('help')||t.includes('issue')||t.includes('bug')) return pick(botResponses.support);
    return pick(botResponses.default);
  }
  function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  function now(){
    return new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  }

  function addMsg(text, role){
    const div = document.createElement('div');
    div.className = 'chat-msg '+role;
    div.innerHTML = `<div class="msg-content"><div class="msg-bubble">${text}</div><div class="msg-time mono">${now()}</div></div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function showTyping(){
    const div = document.createElement('div');
    div.className = 'chat-msg bot typing-bubble';
    div.innerHTML = `<div class="msg-content"><div class="msg-bubble"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div></div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return div;
  }

  function sendMessage(text){
    if(!text.trim()) return;
    if(qr) qr.remove();
    addMsg(text, 'user');
    input.value = '';
    const typing = showTyping();
    setTimeout(()=>{
      typing.remove();
      const reply = getResponse(text);
      addMsg(reply, 'bot');
      if(reply.includes('Book') || reply.includes('book')){
        setTimeout(()=>{
          const hint = document.createElement('div');
          hint.className = 'chat-msg bot';
          hint.innerHTML = `<div class="msg-content"><div class="msg-bubble"><button class="qr-btn" id="chatBookBtn" style="margin:0">📅 Book a Demo</button></div></div>`;
          msgs.appendChild(hint);
          msgs.scrollTop = msgs.scrollHeight;
          $('chatBookBtn')?.addEventListener('click',()=>{ closeChat(); openModal('demoModal'); });
        }, 400);
      }
    }, 900 + Math.random()*600);
  }

  sendBtn.addEventListener('click',()=>sendMessage(input.value));
  input.addEventListener('keydown',e=>{ if(e.key==='Enter') sendMessage(input.value); });

  $$('.qr-btn').forEach(btn=>{
    btn.addEventListener('click',()=>sendMessage(btn.dataset.reply));
  });

  function openChat(){ open=true; widget.classList.add('open'); unread.classList.add('hidden'); }
  function closeChat(){ open=false; widget.classList.remove('open'); }

  toggle.addEventListener('click',()=>open ? closeChat() : openChat());
  $('chatHeaderClose')?.addEventListener('click',closeChat);
})();

// ── SMOOTH ANCHOR SCROLL ───────────────────
$$('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const target = document.querySelector(a.getAttribute('href'));
    if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth'}); }
  });
});

console.log('%c⬡ ORION','color:#4af0c4;font-size:32px;font-weight:800;font-family:sans-serif');
console.log('%cWelcome to the ORION codebase. Built with Three.js + vanilla JS.','color:#718096;font-size:14px');
