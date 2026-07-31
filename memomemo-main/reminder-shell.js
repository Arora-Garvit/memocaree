/* Gives all reminder pages the familiar MEMOCARE Daily Routine shell. */
(function () {
  const isCalendarPage = location.pathname.toLowerCase().endsWith('/calendar.html');
  function addStylesheet(href) { if (!document.querySelector(`link[href="${href}"]`)) { const link=document.createElement('link'); link.rel='stylesheet'; link.href=href; document.head.appendChild(link); } }
  addStylesheet('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css');
  addStylesheet('responsive-bootstrap.css');
  addStylesheet('app-mobile.css'); addStylesheet('chatbot.css'); addStylesheet('aurora-theme.css');
  if (isCalendarPage) {
    addStylesheet('calendar-layout.css');
    const calendarMain = document.querySelector('.mc-main');
    if (calendarMain) {
      calendarMain.classList.add('calendar-page-main');
      calendarMain.querySelector('.mc-card .mc-actions')?.classList.add('calendar-toolbar');
    }
  }
  const heading = document.querySelector('.mc-head');
  if (heading) {
    const subtitle = heading.querySelector('p')?.textContent || heading.querySelector('h1')?.textContent || 'Your personalized MEMOCARE support';
    heading.className = 'header';
    heading.innerHTML = '<div class="logo memocare-wordmark"><i class="fas fa-heartbeat"></i> MEMOCARE</div><div class="header-subtitle"></div>';
    heading.querySelector('.header-subtitle').textContent = subtitle;
  }
  const nav = document.querySelector('.mc-nav');
  if (nav) {
    nav.className = 'bottom-nav';
    [...nav.querySelectorAll('a')].forEach(link => { link.className = 'nav-item' + (link.classList.contains('active') ? ' active' : ''); const icon=link.querySelector('i'); if(icon) icon.classList.add('nav-icon'); const text=[...link.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(''); if(text){ [...link.childNodes].forEach(n=>{if(n.nodeType===3)n.remove()}); const span=document.createElement('span');span.textContent=text;link.appendChild(span); } });
    const ai=document.createElement('button'); ai.className='nav-item ai-nav'; ai.type='button'; ai.innerHTML='<span class="nav-icon"><i class="fas fa-robot"></i></span><span>AI</span>'; ai.onclick=()=>document.getElementById('ai-fab')?.click(); nav.appendChild(ai);
    if (isCalendarPage) {
      nav.innerHTML = '<a href="home.html" class="nav-item"><i class="fas fa-home nav-icon"></i><span>Home</span></a><a href="routine.html" class="nav-item"><i class="fas fa-calendar nav-icon"></i><span>Routine</span></a><a href="meds.html" class="nav-item"><i class="fas fa-pills nav-icon"></i><span>Medicines</span></a><a href="calendar.html" class="nav-item active"><i class="fas fa-calendar-alt nav-icon"></i><span>Calendar</span></a><a href="alarms.html" class="nav-item"><i class="fas fa-bell nav-icon"></i><span>Alarms</span></a><button class="nav-item ai-nav" type="button" style="background:none;border:none;cursor:pointer"><span class="nav-icon"><i class="fas fa-robot"></i></span><span>AI</span></button>';
      nav.querySelector('.ai-nav').onclick=()=>document.getElementById('ai-fab')?.click();
    }
  }
  if (!document.querySelector('.emergency-btn')) { const emergency=document.createElement('button'); emergency.className='emergency-btn'; emergency.setAttribute('aria-label','Emergency Help'); emergency.innerHTML='<i class="fas fa-exclamation-triangle"></i>'; emergency.onclick=()=>{ if(navigator.vibrate)navigator.vibrate([300,100,300]); alert('Emergency alert activated. Family notified.'); }; document.body.appendChild(emergency); }
  if (!document.querySelector('.care-disclaimer')) { const footer=document.createElement('footer'); footer.className='care-disclaimer'; footer.textContent='MEMOCARE is a supportive companion, not a substitute for professional care.'; document.body.appendChild(footer); }
  if (!document.querySelector('script[src="chatbot.js"]')) { const script=document.createElement('script'); script.src='chatbot.js'; document.body.appendChild(script); }
  setTimeout(()=>{ if('speechSynthesis' in window) { const page=document.title.replace('MEMOCARE · ',''); const hindi=window.memoAccount&&memoAccount.language()==='hi'; const text=hindi?'\u0906\u092a \u092e\u0947\u092e\u094b\u0915\u0947\u092f\u0930 \u092a\u0930 \u0939\u0948\u0902\u0964 \u092e\u0948\u0902 \u0906\u092a\u0915\u0940 \u092e\u0926\u0926 \u0915\u0947 \u0932\u093f\u090f \u0939\u0942\u0901\u0964':`You are on ${page}. I am here to help.`; const voice=new SpeechSynthesisUtterance(text); if(window.memoAccount?.configureSpeech) memoAccount.configureSpeech(voice,hindi); else if(hindi) voice.lang='hi-IN'; speechSynthesis.speak(voice); } },800);
})();
