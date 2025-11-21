// V4 script - audio + visualizer + playlist + UI interactions
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const seek = document.getElementById('seek');
const curTime = document.getElementById('curTime');
const durEl = document.getElementById('dur');
const vis = document.getElementById('vis');
const ctx = vis.getContext('2d');

let isPlaying = false;
let currentIndex = 0;

// Playlist (local files included in the project folder)
const playlist = [
  {
    title:'⚡JESTEM ADMINISTRATOREM SERWERA FASTRP⚡',
    artist:'OWNERS: ! xCloud , Vexer',
    src:'EsDeeKid & Rico Ace - Phantom.mp3',
    cover:'https://media.discordapp.net/attachments/1366800716085203019/1441253391312359576/content.png?ex=69211f51&is=691fcdd1&hm=126e611e48264bf3957ccd2887fca9ccd08314918e2b316e4ec5dec34c67e030&=&format=webp&quality=lossless'
  },
  {
    title:'My head is empty (slowed + reverb)',
    artist:'numb',
    src:'My head is empty .numb (slowed reverb) best part.mp3',
    cover:'https://media.discordapp.net/attachments/1366800716085203019/1441267449105223823/image.png?ex=69212c69&is=691fdae9&hm=c9913c4e362282363206b0a052fa672d0637ef9f8df0171b3d28ae52648a9346&=&format=webp&quality=lossless'
  },
  {
    title:'Track Three',
    artist:'Artist C',
    src:'track3.mp3',
    cover:'cover.jpg'
  }
];



const playlistEl = document.getElementById('playlist');
const playlistPanel = document.getElementById('playlistPanel');
const openPlaylist = document.getElementById('openPlaylist');
const closePlaylist = document.getElementById('closePlaylist');
const rotatingCover = document.getElementById('rotatingCover');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const coverImg = document.getElementById('coverImg');

// populate playlist UI
playlist.forEach((t,i)=>{
  const li = document.createElement('li');
  li.textContent = t.title + ' — ' + t.artist;
  li.addEventListener('click', ()=>{ loadTrack(i); playAudio(); });
  playlistEl.appendChild(li);
});

function loadTrack(i){
  currentIndex = i;
  const t = playlist[i];
  audio.src = t.src;
  trackTitle.textContent = t.title;
  trackArtist.textContent = t.artist;
  coverImg.src = t.cover;
  document.querySelectorAll('#playlist li').forEach((el,idx)=>el.classList.toggle('playing', idx===i));
}

function playAudio(){
  audio.play().catch(e=>console.log('play error',e));
  isPlaying = true;
  document.querySelectorAll('.rotating').forEach(el=>el.classList.add('playing'));
  playBtn.textContent = '⏸';
}

function pauseAudio(){
  audio.pause();
  isPlaying = false;
  document.querySelectorAll('.rotating').forEach(el=>el.classList.remove('playing'));
  playBtn.textContent = '▶️';
}

playBtn.addEventListener('click', ()=>{ isPlaying ? pauseAudio() : playAudio(); });
prevBtn.addEventListener('click', ()=>{ loadTrack((currentIndex-1+playlist.length)%playlist.length); playAudio(); });
nextBtn.addEventListener('click', ()=>{ loadTrack((currentIndex+1)%playlist.length); playAudio(); });

seek.addEventListener('input', ()=>{
  if(audio.duration) audio.currentTime = (seek.value/100)*audio.duration;
});

audio.addEventListener('loadedmetadata', ()=>{
  durEl.textContent = formatTime(audio.duration || 0);
});

audio.addEventListener('timeupdate', ()=>{
  curTime.textContent = formatTime(audio.currentTime);
  if(audio.duration){
    seek.value = (audio.currentTime/audio.duration)*100;
  }
});

// simple auto-next
audio.addEventListener('ended', ()=>{ nextBtn.click(); });

function formatTime(s){ if(isNaN(s)) return '0:00'; const m=Math.floor(s/60); const sec=Math.floor(s%60).toString().padStart(2,'0'); return `${m}:${sec}`; }

// theme toggle
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('theme-light');
  document.body.classList.toggle('theme-dark');
  themeToggle.textContent = document.body.classList.contains('theme-light') ? '🌞' : '🌙';
});

// playlist panel toggle
openPlaylist.addEventListener('click', ()=>{ playlistPanel.style.display = 'block'; playlistPanel.setAttribute('aria-hidden','false'); });
closePlaylist && closePlaylist.addEventListener('click', ()=>{ playlistPanel.style.display = 'none'; playlistPanel.setAttribute('aria-hidden','true'); });

// load first track
loadTrack(0);

// --- Audio visualizer setup ---
let audioCtx, analyser, sourceNode;
function setupVisualizer(){
  try{
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    sourceNode = audioCtx.createMediaElementSource(audio);
    sourceNode.connect(analyser);
    analyser.connect(audioCtx.destination);
    draw();
  }catch(e){
    console.warn('Visualizer not available', e);
    fakeDraw();
  }
}

function draw(){
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  requestAnimationFrame(draw);
  analyser.getByteFrequencyData(dataArray);

  ctx.clearRect(0,0,vis.width,vis.height);
  const barWidth = vis.width / bufferLength;
  for(let i=0;i<bufferLength;i++){
    const v = dataArray[i]/255;
    const h = v * vis.height;
    const x = i*barWidth;
    ctx.fillStyle = `rgba(110,160,255,${0.3 + v*0.7})`;
    ctx.fillRect(x, vis.height - h, barWidth*0.9, h);
  }
}

function fakeDraw(){
  let t = 0;
  function f(){
    requestAnimationFrame(f);
    t += 0.05;
    const n = 64;
    ctx.clearRect(0,0,vis.width,vis.height);
    for(let i=0;i<n;i++){
      const v = Math.abs(Math.sin(t + i*0.2));
      const h = v * vis.height * 0.9;
      const x = i*(vis.width/n);
      ctx.fillStyle = `rgba(110,160,255,${0.3 + v*0.6})`;
      ctx.fillRect(x, vis.height - h, (vis.width/n)*0.8, h);
    }
  }
  f();
}

// resume audio context on user gesture
document.body.addEventListener('click', ()=>{
  if(!audioCtx) setupVisualizer();
  if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}, {once:true});

// accessibility: keyboard shortcuts
document.addEventListener('keydown', (e)=>{
  if(e.code==='Space'){ e.preventDefault(); isPlaying ? pauseAudio() : playAudio(); }
  if(e.code==='ArrowRight') nextBtn.click();
  if(e.code==='ArrowLeft') prevBtn.click();
});
function openContact() {
  document.getElementById("contact-modal").style.display = "block";
}

function closeContact() {
  document.getElementById("contact-modal").style.display = "none";
}
function openContact() {
  document.getElementById("contact-modal").style.display = "block";
}

function closeContact() {
  document.getElementById("contact-modal").style.display = "none";
}

/* ZAMYKANIE PO KLIKNIĘCIU POZA OKNEM */
function outsideClick(e) {
  if (e.target.id === "contact-modal") {
    closeContact();
  }
}
