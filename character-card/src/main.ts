import './style.css'
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const cardStage = document.querySelector<HTMLDivElement>('#card-character-stage')!;
const animButtonsContainer = document.querySelector<HTMLDivElement>('#anim-buttons')!;
const sequenceBtn = document.querySelector<HTMLButtonElement>('#sequence-btn')!;

// Status Elements
const elCurrent = document.querySelector<HTMLSpanElement>('#status-current')!;
const elState = document.querySelector<HTMLSpanElement>('#status-state')!;
const elTime = document.querySelector<HTMLSpanElement>('#status-time')!;
const elSpeed = document.querySelector<HTMLSpanElement>('#status-speed')!;
const elWeightsList = document.querySelector<HTMLUListElement>('#weights-list')!;

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 100);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(210, 210);
renderer.setPixelRatio(window.devicePixelRatio);
cardStage.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(2, 2, 5);
scene.add(directionalLight);

// Animation State
let mixer: THREE.AnimationMixer | null = null;
let actions: { [key: string]: THREE.AnimationAction } = {};
let activeAction: THREE.AnimationAction | null = null;

// Sequence State
let isSequenceActive = false;
let sequenceTargetTime = 0; 
const GLOBAL_SPEED = 0.5; 
elSpeed.textContent = `${GLOBAL_SPEED.toFixed(2)}x`;

// Weights Config (Normalized for Actions only)
const WEIGHTS = [
    { name: 'emote-yes', weight: 0.3, label: 'Yes (30%)' },
    { name: 'emote-no', weight: 0.3, label: 'No (30%)' },
    { name: 'interact-right', weight: 0.2, label: 'Right (20%)' },
    { name: 'interact-left', weight: 0.2, label: 'Left (20%)' },
];

let isNextActionIdle = true;

function renderWeights(activeName: string | null) {
    elWeightsList.innerHTML = '';
    
    // Add implicit Idle entry
    const liIdle = document.createElement('li');
    liIdle.textContent = "Idle (Forced 4-6s)";
    if (activeName === 'idle') liIdle.classList.add('active');
    elWeightsList.appendChild(liIdle);

    WEIGHTS.forEach(w => {
        const li = document.createElement('li');
        li.textContent = w.label;
        if (activeName === w.name) {
            li.classList.add('active');
        }
        elWeightsList.appendChild(li);
    });
}

function createButton(name: string, onClick: () => void) {
  const btn = document.createElement('button');
  btn.textContent = name;
  btn.className = 'anim-btn';
  btn.onclick = () => {
    document.querySelectorAll('.anim-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    onClick();
  };
  return btn;
}

function stopSequence() {
  isSequenceActive = false;
  elState.textContent = "Manual Control";
  elTime.textContent = "--";
  sequenceBtn.textContent = "Play Friendly Sequence";
  renderWeights(null);
}

// Fade to a new action
function fadeToAction(name: string, loop: boolean) {
    const action = actions[name];
    if (!action) return;

    if (activeAction !== action) {
        if (activeAction) activeAction.fadeOut(0.5);
        
        action.reset().fadeIn(0.5);
        action.clampWhenFinished = !loop; 
        action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
        action.play();
        
        activeAction = action;
        elCurrent.textContent = name;
    }
}

function playSingleAnimation(name: string) {
  stopSequence();
  fadeToAction(name, true);
}

function startFriendlySequence() {
  isSequenceActive = true;
  isNextActionIdle = true; // Always start with idle
  sequenceBtn.textContent = "Sequence Active (Stop)";
  document.querySelectorAll('.anim-btn').forEach(b => b.classList.remove('active'));
  pickNextSequenceStep();
}

function pickNextSequenceStep() {
  if (!isSequenceActive) return;

  let animName = 'idle';
  let stepDuration = 0;

  if (isNextActionIdle) {
      // --- STATE: IDLE ---
      animName = 'idle';
      // 4-6 seconds
      stepDuration = 4.0 + Math.random() * 2.0; 
      
      fadeToAction(animName, true);
      renderWeights('idle');
      elState.textContent = "Sequence: Idling";
      
      isNextActionIdle = false; // Next time, pick an action
  } else {
      // --- STATE: ACTION ---
      const r = Math.random();
      let accumulated = 0;
      let selection = WEIGHTS[0];

      for (const w of WEIGHTS) {
          accumulated += w.weight;
          if (r <= accumulated) {
              selection = w;
              break;
          }
      }
      
      animName = selection.name;
      // Fallback
      if (!actions[animName]) animName = 'idle';

      renderWeights(selection.name);
      elState.textContent = "Sequence: Acting";

      const action = actions[animName];
      const clipDuration = action.getClip().duration;
      const realDuration = clipDuration / GLOBAL_SPEED; 
      
      stepDuration = realDuration + 0.5;
      
      fadeToAction(animName, false);
      
      const onFinished = (e: any) => {
          if (e.action === action) {
              mixer?.removeEventListener('finished', onFinished);
              if (isSequenceActive && activeAction === action) {
                  fadeToAction('idle', true);
                  elCurrent.textContent = "idle (Sequence Wait)";
              }
          }
      };
      mixer?.addEventListener('finished', onFinished);

      isNextActionIdle = true; // Next time, go back to idle
  }

  sequenceTargetTime = clock.getElapsedTime() + stepDuration;
}

sequenceBtn.onclick = () => {
  if (isSequenceActive) {
      stopSequence();
  } else {
      startFriendlySequence();
  }
};

// Load Model
const loader = new GLTFLoader();
loader.load(
  '/assets/glb/character-female-f.glb',
  (gltf) => {
    const model = gltf.scene;
    scene.add(model);
    
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    
    model.position.x += (model.position.x - center.x);
    model.position.y -= box.min.y;

    const maxHeight = size.y;
    // Portrait Mode: Focus on upper body, keeping full figure
    const focusY = maxHeight * 0.6; 
    const visibleHeight = maxHeight * 1.15; 

    const dist = visibleHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    camera.position.set(0, focusY, dist * 1.1);
    camera.lookAt(0, focusY, 0);

    console.log(`Model Loaded: ${gltf.animations.length} animations`);

    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(model);
      mixer.timeScale = GLOBAL_SPEED; 

      gltf.animations.forEach((clip) => {
        actions[clip.name] = mixer!.clipAction(clip);
        
        const btn = createButton(clip.name, () => {
             playSingleAnimation(clip.name); 
        });
        animButtonsContainer.appendChild(btn);
      });

      renderWeights(null); // Init UI
      startFriendlySequence();
    }
  },
  undefined,
  (error) => {
    console.error(error);
  }
);

// Render Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  
  const delta = clock.getDelta();
  const now = clock.getElapsedTime();

  if (mixer) mixer.update(delta);

  if (isSequenceActive) {
      const remaining = Math.max(0, sequenceTargetTime - now);
      elTime.textContent = remaining.toFixed(2) + 's';

      if (now >= sequenceTargetTime) {
          pickNextSequenceStep();
      }
  }

  renderer.render(scene, camera);
}

animate();
