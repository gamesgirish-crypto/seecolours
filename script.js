// STATE
let currentFilter = 'none';
let currentMode = 'correct';
let intensity = 0.8;

// ELEMENTS
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// RESIZE
function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// START CAMERA
async function startCamera(){
  try{
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });

    video.srcObject = stream;

    video.onloadedmetadata = () => {
      video.play();
      requestAnimationFrame(loop);
    };

  } catch(e){
    alert("Camera not working. Use HTTPS or mobile browser.");
    console.error(e);
  }
}
startCamera();

// MATRICES
const sim = {
  deuter:[0.625,0.375,0, 0.7,0.3,0, 0,0.3,0.7],
  protan:[0.567,0.433,0, 0.558,0.442,0, 0,0.242,0.758],
  tritan:[0.95,0.05,0, 0,0.433,0.567, 0,0.475,0.525],
  achro:[0.299,0.587,0.114, 0.299,0.587,0.114, 0.299,0.587,0.114]
};

const corr = {
  deuter:[1,0,0,-0.5,1.5,0,-0.3,0.3,1],
  protan:[0,1.2,-0.2,0,1,0,-0.1,-0.2,1.3],
  tritan:[1.2,-0.2,0,0,1,0,0,0.2,0.8],
  achro:[1.5,-0.3,-0.2,-0.3,1.5,-0.2,-0.2,-0.3,1.5]
};

// FILTER
function apply(image){
  if(currentFilter === 'none') return;

  const m = (currentMode === 'simulate' ? sim : corr)[currentFilter];
  const d = image.data;

  for(let i=0;i<d.length;i+=4){
    const r=d[i], g=d[i+1], b=d[i+2];

    const nr = r*m[0]+g*m[1]+b*m[2];
    const ng = r*m[3]+g*m[4]+b*m[5];
    const nb = r*m[6]+g*m[7]+b*m[8];

    d[i]   += (nr-d[i])*intensity;
    d[i+1] += (ng-d[i+1])*intensity;
    d[i+2] += (nb-d[i+2])*intensity;
  }
}

// LOOP
function loop(){
  if(video.readyState === 4){
    ctx.drawImage(video,0,0,canvas.width,canvas.height);

    if(currentFilter !== 'none'){
      const frame = ctx.getImageData(0,0,canvas.width,canvas.height);
      apply(frame);
      ctx.putImageData(frame,0,0);
    }
  }
  requestAnimationFrame(loop);
}

// UI
function setFilter(f){
  currentFilter = f;
  document.querySelectorAll('.controls button').forEach(b=>b.classList.remove('active'));
  document.getElementById(f).classList.add('active');
}

function setMode(m){
  currentMode = m;
  document.getElementById('sim').classList.toggle('active', m==='simulate');
  document.getElementById('corr').classList.toggle('active', m==='correct');
}

document.getElementById('intensity').oninput = e=>{
  intensity = e.target.value/100;
};

// CAPTURE
function capture(){
  const a = document.createElement('a');
  a.href = canvas.toDataURL();
  a.download = 'photo.png';
  a.click();
}