import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

/**
 * 3D PORTFOLIO ENGINE - UPGRADED VERSION
 */

// Scene setup
const scene = new THREE.Scene();
const container = document.getElementById('canvas-container');
const width = window.innerWidth;
const height = window.innerHeight;

// Camera setup
const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
// Telecamera più vicina al Sole per un impatto iniziale forte
camera.position.set(0, 5, 20);
const homePosition = { x: 0, y: 5, z: 20 };

// WebGL Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// Technical polish for better colors
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
container.appendChild(renderer.domElement);

// CSS2D Renderer setup
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(width, height);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.pointerEvents = 'none'; // Labels won't block mouse
document.body.appendChild(labelRenderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05; // Burroso e fluido
controls.enableZoom = true; // Abilitati zoom e pan per ecosistema Apple gestures
controls.enablePan = true;
controls.autoRotate = false; // Ora ruotano i pianeti e non la camera

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

// High-end grounding light
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
scene.add(hemiLight);

// Main Key Light (Directional)
const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
mainLight.position.set(5, 10, 7);
scene.add(mainLight);

// Rim Light (Backlight for that "pop" effect)
const rimLight = new THREE.DirectionalLight(0x00f2ff, 2);
rimLight.position.set(-10, 10, -10);
scene.add(rimLight);

// Accent Lights
const pointLight = new THREE.PointLight(0x00f2ff, 5, 100);
pointLight.position.set(10, 10, 10);
scene.add(pointLight);

const blueLight = new THREE.PointLight(0x0066ff, 4, 50);
blueLight.position.set(-10, -5, 5);
scene.add(blueLight);

// Generate Environment Map for realistic reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();
scene.environment = pmremGenerator.fromScene(new THREE.Scene()).texture;

/**
 * BACKGROUND PARTICLES (Twinkling)
 */
const particlesCount = 5000;
const positions = new Float32Array(particlesCount * 3);
const sizes = new Float32Array(particlesCount);
for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 800; // Expanded to fill large view
    positions[i * 3 + 1] = (Math.random() - 0.5) * 800;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 800;
    sizes[i] = Math.random();
}
const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
const particlesMaterial = new THREE.PointsMaterial({
    color: 0x00f2ff,
    size: 0.02,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
});
const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

/**
 * MODELS & SECTIONS CONFIGURATION
 */
const sectionConfigs = [
    { id: 'about', title: 'Parlo di me', modelPath: 'models/sun.glb', orbitRadius: 0, orbitSpeed: 0, rotationSpeed: 0.005 },
    { id: 'projects', title: 'Progetti Curricolari e Universitari', modelPath: 'models/planet.glb', orbitRadius: 10, orbitSpeed: 0.05, rotationSpeed: 0.02 },
    { id: 'skills', title: 'Competenze Tecniche', modelPath: 'models/rover.glb', orbitRadius: 18, orbitSpeed: 0.03, rotationSpeed: 0.015 },
    { id: 'experience', title: 'Esperienze e Percorso', modelPath: 'models/station.glb', orbitRadius: 26, orbitSpeed: 0.02, rotationSpeed: 0.01 },
    { id: 'contact', title: 'Collegamenti e Social', modelPath: 'models/satellite.glb', orbitRadius: 34, orbitSpeed: 0.015, rotationSpeed: 0.025 }
];

const interactiveModels = [];
const loader = new GLTFLoader();

// Materiale per le linee delle orbite visibili
const orbitMaterial = new THREE.LineBasicMaterial({
    color: 0x444444,
    transparent: true,
    opacity: 0.3
});

sectionConfigs.forEach(config => {
    // 1. Gruppo contenitore
    const group = new THREE.Group();
    group.position.set(config.orbitRadius, 0, 0); 
    group.userData = { 
        id: config.id, 
        title: config.title,
        orbitRadius: config.orbitRadius,
        orbitSpeed: config.orbitSpeed,
        rotationSpeed: config.rotationSpeed,
        angle: Math.random() * Math.PI * 2 // angolo di partenza randomico
    };
    scene.add(group);
    interactiveModels.push(group);

    // 1b. Disegna linea dell'orbita visibile
    if (config.orbitRadius > 0) {
        const orbitGeometry = new THREE.BufferGeometry();
        const segments = 64; 
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(Math.cos(theta) * config.orbitRadius, 0, Math.sin(theta) * config.orbitRadius));
        }
        orbitGeometry.setFromPoints(points);
        const orbitLine = new THREE.LineLoop(orbitGeometry, orbitMaterial);
        scene.add(orbitLine);
    }

    // 2. Add HTML Label
    const labelDiv = document.createElement('div');
    labelDiv.className = 'scene-label';
    labelDiv.textContent = config.title;
    const label = new CSS2DObject(labelDiv);
    label.position.set(0, 1.5, 0); // Position above the model
    group.add(label);
    group.userData.label = labelDiv;

    // 3. Load actual GLB model
    loader.load(
        config.modelPath,
        (gltf) => {
            const model = gltf.scene;

            // Auto-scale logic: normalize model to Fit a size of ~2 units
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const scaleFactor = 2 / maxDim;
            model.scale.set(scaleFactor, scaleFactor, scaleFactor);

            // Center the model relative to its group
            const center = box.getCenter(new THREE.Vector3());
            model.position.x += (model.position.x - center.x) * scaleFactor;
            model.position.y += (model.position.y - center.y) * scaleFactor;
            model.position.z += (model.position.z - center.z) * scaleFactor;

            group.add(model);
        },
        undefined,
        (error) => {
            console.warn(`Errore caricamento modello ${config.id}: usando placeholder.`);
            // Fallback: visualizza una forma geometrica se il file non esiste
            const geometry = new THREE.IcosahedronGeometry(0.8);
            const material = new THREE.MeshStandardMaterial({ color: 0x00f2ff, wireframe: true });
            group.add(new THREE.Mesh(geometry, material));
        }
    );
});

/**
 * RAYCASTING & INTERACTIVITY
 */
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredGroup = null;

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

/**
 * NAVIGATION & UI
 */
let currentSection = null;

// State management per la telecamera
let savedCameraPosition = new THREE.Vector3();
let savedControlsTarget = new THREE.Vector3();

const openSection = (sectionId) => {
    // Salva lo stato ESATTO prima di muoversi
    savedCameraPosition.copy(camera.position);
    savedControlsTarget.copy(controls.target);

    currentSection = sectionId;
    const targetGroup = interactiveModels.find(g => g.userData.id === sectionId);
    const targetPos = targetGroup.position;

    // Calcolo inquadratura: dal target verso "fuori" e "in alto"
    const dir = new THREE.Vector3().copy(targetPos).normalize();
    const camTargetPos = targetPos.clone().add(dir.multiplyScalar(8)).add(new THREE.Vector3(0, 3, 0));

    if (targetGroup.userData.orbitRadius === 0) {
        camTargetPos.set(0, 2, 8); // Setup specifico per il Sole centrale
    }

    gsap.to(camera.position, {
        x: camTargetPos.x,
        y: camTargetPos.y,
        z: camTargetPos.z,
        duration: 1.8,
        ease: "expo.out",
        onUpdate: () => controls.update()
    });

    gsap.to(controls.target, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration: 1.8,
        ease: "expo.out"
    });

    document.getElementById(`panel-${sectionId}`).classList.add('active');

    // Hide all labels when inside a section using a CSS class for priority
    interactiveModels.forEach(g => g.userData.label.classList.add('active-section'));
};

const closeSection = () => {
    if (!currentSection) return;
    document.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));

    gsap.to(camera.position, {
        x: savedCameraPosition.x,
        y: savedCameraPosition.y,
        z: savedCameraPosition.z,
        duration: 2,
        ease: "power3.inOut",
        onUpdate: () => controls.update()
    });

    // Anima il target verso l'ultima posizione di osservazione
    gsap.to(controls.target, {
        x: savedControlsTarget.x,
        y: savedControlsTarget.y,
        z: savedControlsTarget.z,
        duration: 2,
        ease: "power3.inOut",
        onComplete: () => {
            currentSection = null;
            // Show labels again
            interactiveModels.forEach(g => g.userData.label.classList.remove('active-section'));
        }
    });
};

const handleInteract = () => {
    if (hoveredGroup && !currentSection) {
        openSection(hoveredGroup.userData.id);
    }
};

window.addEventListener('click', handleInteract);
window.addEventListener('touchstart', (event) => {
    if (event.touches.length > 0 && !currentSection) {
        // Aggiorna mouse vector per touch start
        mouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
        
        // Raycast specifico per il tocco istantaneo
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(interactiveModels, true);

        if (intersects.length > 0) {
            let object = intersects[0].object;
            while (object.parent && !interactiveModels.includes(object)) {
                object = object.parent;
            }
            if (hoveredGroup !== object) {
                hoveredGroup = object;
            }
            handleInteract();
        }
    }
}, { passive: true });

document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSection();
    });
});

/**
 * ANIMATION LOOP
 */
const clock = new THREE.Clock();
let previousTime = 0;

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();
    const deltaTime = elapsedTime - previousTime;
    previousTime = elapsedTime;

    // Meccaniche Sistema Solare
    interactiveModels.forEach((group, index) => {
        const data = group.userData;
        
        // Rotazione di ogni modello sul proprio asse Y
        group.rotation.y += data.rotationSpeed;

        if (data.orbitRadius > 0) {
            // Mettiamo in pausa le orbite quando c'è una sezione attiva
            if (!currentSection) {
                data.angle += data.orbitSpeed * deltaTime;
            }
            // Aggiorna X e Z circolari
            group.position.x = Math.cos(data.angle) * data.orbitRadius;
            group.position.z = Math.sin(data.angle) * data.orbitRadius;
            
            // Effetto sospensione Float inerziale (su asse Y)
            group.position.y = Math.sin(elapsedTime * 1.5 + index) * 0.4;
        } else {
            // Animazione idle del Sole al centro
            group.position.y = Math.sin(elapsedTime * 1.5) * 0.2;
        }
    });

    // Particle animation & Twinkle
    particles.rotation.y = elapsedTime * 0.02;
    const sizesAttr = particles.geometry.attributes.size;
    if (sizesAttr) {
        for (let i = 0; i < particlesCount; i++) {
            sizesAttr.array[i] = 0.5 + Math.sin(elapsedTime * 2 + i) * 0.5;
        }
        sizesAttr.needsUpdate = true;
    }

    // Raycasting
    if (!currentSection) {
        raycaster.setFromCamera(mouse, camera);
        // Intersect recursive to catch loaded meshes inside groups
        const intersects = raycaster.intersectObjects(interactiveModels, true);

        if (intersects.length > 0) {
            // Find the parent group in interactiveModels
            let object = intersects[0].object;
            while (object.parent && !interactiveModels.includes(object)) {
                object = object.parent;
            }

            if (hoveredGroup !== object) {
                if (hoveredGroup) {
                    // Reset styling for previously hovered group
                    gsap.to(hoveredGroup.scale, { x: 1, y: 1, z: 1, duration: 0.4 });
                    gsap.to(hoveredGroup.userData.label, { 
                        opacity: 0.4, 
                        duration: 0.3, 
                        ease: "power2.out" 
                    });
                }
                hoveredGroup = object;
                // Apply subtle holographic emphasis (Only opacity/glow, NO layout shifts)
                gsap.to(hoveredGroup.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.4 });
                gsap.to(hoveredGroup.userData.label, { 
                    opacity: 1, 
                    duration: 0.3, 
                    ease: "power2.out" 
                });
                document.body.style.cursor = 'pointer';
            }
        } else {
            if (hoveredGroup) {
                // Reset styling when cursor leaves 
                gsap.to(hoveredGroup.scale, { x: 1, y: 1, z: 1, duration: 0.4 });
                gsap.to(hoveredGroup.userData.label, { 
                    opacity: 0.4, 
                    duration: 0.3, 
                    ease: "power2.out" 
                });
                hoveredGroup = null;
                document.body.style.cursor = 'default';
            }
        }
    }

    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}

animate();

/**
 * RESIZE & OPTIMIZATION
 */
window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    labelRenderer.setSize(w, h);
});
