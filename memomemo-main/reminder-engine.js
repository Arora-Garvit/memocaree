/* MEMOCARE's shared reminder source of truth.  All generated reminders are
   keyed by their source, so saving a routine/medicine never creates duplicates. */
(function () {
  // Calendar, alarm, and sound pages share the language and voice-command controls.
  if (!document.querySelector('script[src$="language-accessibility.js"]')) {
    const accessibility = document.createElement('script');
    accessibility.src = 'language-accessibility.js';
    document.head.appendChild(accessibility);
  }
  const key = 'smartReminders';
  const appointmentsKey = 'appointments';
  const sounds = ['Morning Spark','Sunny Bell','Happy Day','Gentle Chimes','Fresh Start','Bright Morning','Joyful Bells','Nature Call','Rainbow Tune','Golden Wake-Up','Classic Alarm','Soft Reminder','Peaceful Chime','Energetic Wake-Up','MEMOCARE Signature'];
  /* Royalty-free Mixkit preview audio under the Mixkit Sound Effects License. */
  const soundSources = {
    'Morning Spark':'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
    'Sunny Bell':'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3',
    'Happy Day':'https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3',
    'Gentle Chimes':'https://assets.mixkit.co/active_storage/sfx/2868/2868-preview.mp3',
    'Fresh Start':'https://assets.mixkit.co/active_storage/sfx/2867/2867-preview.mp3',
    'Bright Morning':'https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3',
    'Joyful Bells':'https://assets.mixkit.co/active_storage/sfx/2865/2865-preview.mp3',
    'Nature Call':'https://assets.mixkit.co/active_storage/sfx/2864/2864-preview.mp3',
    'Rainbow Tune':'https://assets.mixkit.co/active_storage/sfx/2863/2863-preview.mp3',
    'Golden Wake-Up':'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
    'Classic Alarm':'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3',
    'Soft Reminder':'https://assets.mixkit.co/active_storage/sfx/2868/2868-preview.mp3',
    'Peaceful Chime':'https://assets.mixkit.co/active_storage/sfx/2867/2867-preview.mp3',
    'Energetic Wake-Up':'https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3',
    'MEMOCARE Signature':'https://assets.mixkit.co/active_storage/sfx/2865/2865-preview.mp3'
  };
  const icons = { medicine:'💊', routine:'🏃', appointment:'📅', personal:'🔔' };
  function canSave(){ return window.memoAccount && memoAccount.isSignedIn; }
  function read(k, fallback){ return canSave() ? memoAccount.getJSON(k, fallback) : fallback; }
  function write(k, value){ if (canSave()) memoAccount.setJSON(k, value); return value; }
  function defaultSound(){ return read('defaultAlarmSound', 'MEMOCARE Signature'); }
  function setDefaultSound(name, applyToExisting=true){
    const sound = sounds.includes(name) ? name : 'MEMOCARE Signature';
    write('defaultAlarmSound', sound);
    if (applyToExisting) write(key, read(key, []).map(reminder => Object.assign(reminder, { sound })));
    return sound;
  }
  function defaultSnoozeSeconds(){ return Math.max(5, Number(read('defaultSnoozeSeconds', 300)) || 300); }
  function setDefaultSnoozeSeconds(seconds){ return write('defaultSnoozeSeconds', Math.max(5, Number(seconds) || 300)); }
  function id(prefix){ return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,8); }
  function timeValue(time){
    if (!time) return '09:00';
    const simple = String(time).match(/^(\d{1,2}):(\d{2})$/); if (simple) return simple[1].padStart(2,'0') + ':' + simple[2];
    const match = String(time).match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
    if (!match) return '09:00'; let h = +match[1], m = match[2] || '00';
    if (/pm/i.test(match[3]) && h !== 12) h += 12; if (/am/i.test(match[3]) && h === 12) h = 0;
    return String(h).padStart(2,'0') + ':' + m;
  }
  function dateISO(d){ return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); }
  function today(){ return dateISO(new Date()); }
  function make(sourceType, sourceId, values){ return Object.assign({ id:id('reminder'), sourceType, sourceId, enabled:true, sound:defaultSound(), repeat:'Every day', completedDates:[], snoozedUntil:null, createdAt:Date.now() }, values); }
  function sync(){
    if (!canSave()) return [];
    const old = read(key, []), retained = old.filter(r => !['routine','medicine','appointment'].includes(r.sourceType));
    const routines = read('customRoutines', []), meds = read('medicines', []), appointments = read(appointmentsKey, []);
    const bySource = new Map(old.map(r => [r.sourceType + ':' + r.sourceId, r]));
    const generated = [];
    routines.forEach(r => { const prior = bySource.get('routine:'+r.id); generated.push(Object.assign(make('routine',r.id,{ title:r.title, time:timeValue(r.time), date:null, details:r.desc || 'Daily routine', category:'Routine' }), prior || {}, {title:r.title,time:timeValue(r.time),details:r.desc || 'Daily routine',category:'Routine',sourceType:'routine',sourceId:r.id})); });
    meds.forEach(m => { const prior = bySource.get('medicine:'+m.id); generated.push(Object.assign(make('medicine',m.id,{ title:'Take '+m.medicineName, time:timeValue(m.time), date:null, startDate:m.startDate || null, endDate:m.endDate || null, details:(m.dose || 'Medicine') + (m.purpose ? ' · '+m.purpose : ''), category:'Medicine', repeat:m.frequency || 'Every day' }), prior || {}, {title:'Take '+m.medicineName,time:timeValue(m.time),startDate:m.startDate || null,endDate:m.endDate || null,details:(m.dose || 'Medicine') + (m.purpose ? ' · '+m.purpose : ''),category:'Medicine',repeat:m.frequency || 'Every day',sourceType:'medicine',sourceId:m.id})); });
    appointments.forEach(a => { const prior = bySource.get('appointment:'+a.id); generated.push(Object.assign(make('appointment',a.id,{title:a.title,time:timeValue(a.time),date:a.date,details:[a.location,a.person].filter(Boolean).join(' · '),category:'Appointment',repeat:a.repeat || 'Does not repeat', reminderOffset:+a.reminderOffset || 0}), prior || {}, {title:a.title,time:timeValue(a.time),date:a.date,details:[a.location,a.person].filter(Boolean).join(' · '),category:'Appointment',repeat:a.repeat || 'Does not repeat',sourceType:'appointment',sourceId:a.id,reminderOffset:+a.reminderOffset || 0})); });
    return write(key, retained.concat(generated));
  }
  function all(){ return sync().filter(r => !r.suppressed); }
  function forDate(date=today()) { return all().filter(r => {
    const snoozedForDate = r.snoozedUntil && r.snoozedUntil.slice(0,10) === date;
    return (!r.date || r.date === date || snoozedForDate) && (!r.startDate || date >= r.startDate) && (!r.endDate || date <= r.endDate);
  }); }
  function ordered(date=today()) { return forDate(date).sort((a,b) => ((a.snoozedUntil && a.snoozedUntil.slice(0,10) === date ? a.snoozedUntil.slice(11,16) : a.time).localeCompare(b.snoozedUntil && b.snoozedUntil.slice(0,10) === date ? b.snoozedUntil.slice(11,16) : b.time))); }
  function update(id, changes){ const list=read(key,[]); const item=list.find(r=>r.id===id); if(!item) return null; Object.assign(item,changes); write(key,list); return item; }
  function remove(id){ const list=read(key,[]), item=list.find(r=>r.id===id); if(item && item.sourceType !== 'personal') item.suppressed=true; else write(key,list.filter(r=>r.id!==id)); if(item && item.sourceType !== 'personal') write(key,list); }
  function complete(id, state='done'){ const r=update(id,{}); if(!r) return; const history=read('reminderHistory',[]); if(!r.completedDates.includes(today())) r.completedDates.push(today()); r.snoozedUntil=null; update(id,r); history.unshift({id:id, reminderId:id,title:r.title,date:new Date().toISOString(),state}); write('reminderHistory',history.slice(0,200)); }
  function snooze(id, seconds=defaultSnoozeSeconds()){ const when=new Date(Date.now()+Number(seconds)*1000), localStamp=dateISO(when)+'T'+when.toTimeString().slice(0,8); update(id,{snoozedUntil:localStamp}); return when; }
  function addPersonal(data){ const r=make('personal',null,{title:data.title,time:timeValue(data.time),date:data.date||today(),details:data.details||'',category:'Personal Reminder',repeat:data.repeat||'Does not repeat',sound:defaultSound()}); const list=read(key,[]); list.push(r); write(key,list); return r; }
  function addAppointment(data){ const list=read(appointmentsKey,[]); const a=Object.assign({id:id('appointment'),repeat:'Does not repeat',reminderOffset:0},data); list.push(a); write(appointmentsKey,list); sync(); return a; }
  let activePreview = null, activeAlarm = null;
  function fallbackTone(name){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const ctx=new AC(), osc=ctx.createOscillator(), gain=ctx.createGain(); osc.type='sine'; osc.frequency.value=440+(sounds.indexOf(name)%8)*35; gain.gain.setValueAtTime(.0001,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.18,ctx.currentTime+.03); gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1.1); osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+1.12); }
  function preview(name){ if(activePreview){activePreview.pause();activePreview=null;} const src=soundSources[name]; if(!src){fallbackTone(name);return;} const audio=new Audio(src); activePreview=audio; audio.volume=.72; audio.addEventListener('error',()=>fallbackTone(name),{once:true}); audio.play().catch(()=>fallbackTone(name)); }
  function stopAlarm(){ if(activeAlarm){activeAlarm.pause();activeAlarm.currentTime=0;activeAlarm=null;} }
  function playAlarm(reminder){ stopAlarm(); const src=soundSources[reminder.sound] || soundSources[defaultSound()]; if(src){ const audio=new Audio(src); activeAlarm=audio; audio.volume=.82; audio.loop=true; audio.play().catch(()=>fallbackTone(reminder.sound)); setTimeout(()=>{if(activeAlarm===audio)stopAlarm()},15000); } else fallbackTone(reminder.sound); window.dispatchEvent(new CustomEvent('memocare:alarm',{detail:reminder})); }
  function notifyDue(){
    const now=new Date(), currentDate=today(), currentTime=now.toTimeString().slice(0,5);
    ordered(currentDate).forEach(r=>{
      const snoozeTime=r.snoozedUntil ? new Date(r.snoozedUntil).getTime() : null;
      const snoozeDue=snoozeTime && now.getTime()>=snoozeTime;
      const routineOrMedicineDue=!r.snoozedUntil && r.time===currentTime;
      const notificationKey=snoozeDue ? `snooze:${r.snoozedUntil}` : `time:${currentDate}:${r.time}`;
      if(r.enabled!==false && (snoozeDue || routineOrMedicineDue) && r.lastNotifiedKey!==notificationKey && !r.completedDates.includes(currentDate)) {
        update(r.id,{lastNotifiedKey:notificationKey});
        playAlarm(r);
        if('Notification' in window && Notification.permission==='granted') new Notification('MEMOCARE · '+r.category,{body:`${r.title}${r.details?' — '+r.details:''}`,icon:'icons/icon-192.png'});
      }
    });
  }
  window.MemoReminders={sounds,soundSources,icons,today,timeValue,defaultSound,setDefaultSound,defaultSnoozeSeconds,setDefaultSnoozeSeconds,sync,all,forDate,ordered,update,remove,complete,snooze,addPersonal,addAppointment,preview,playAlarm,stopAlarm,notifyDue,requestPermission:()=>('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied'))};
  // Import saved routine and medicine timings immediately, including entries
  // added before the user first visits the Alarms page.
  sync();
  notifyDue();
  setInterval(notifyDue, 1000);
})();

/* Reminder screens share this engine, so load their contextual illustration cluster here. */
(function () { const script = document.createElement('script'); script.src = 'care-logo-cluster.js'; script.defer = true; document.head.appendChild(script); }());
