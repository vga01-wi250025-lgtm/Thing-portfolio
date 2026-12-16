import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const container = document.querySelector("#earth-scene");
const status = document.querySelector("#scene-status");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#020712");
const earthRadius = 5;

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
camera.position.set(0, 0, 19);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (error) {
  status.textContent = "WebGL is unavailable in this browser.";
  throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.enablePan = false;
controls.minDistance = 12;
controls.maxDistance = 30;
controls.rotateSpeed = 0.55;

function fitCameraToViewport() {
  const verticalFov = THREE.MathUtils.degToRad(camera.fov);
  const horizontalFov = 2 * Math.atan(
    Math.tan(verticalFov / 2) * camera.aspect
  );
  const narrowFov = Math.min(verticalFov, horizontalFov);
  const fitDistance = earthRadius / Math.sin(narrowFov / 2) * 1.08;
  const distance = Math.max(19, fitDistance);

  camera.position.set(0, 0, distance);
  controls.maxDistance = Math.max(30, distance * 1.2);
  controls.update();
}

fitCameraToViewport();

scene.add(new THREE.AmbientLight(0x8394b5, 0.16));

const sunlight = new THREE.DirectionalLight(0xffffff, 3.2);
sunlight.position.set(-8, 5, -10);
scene.add(sunlight);
const sunDirection = sunlight.position.clone().normalize();

const dayTexture = new THREE.Texture();
const nightTexture = new THREE.Texture();
dayTexture.colorSpace = THREE.SRGBColorSpace;
nightTexture.colorSpace = THREE.SRGBColorSpace;

const earthMaterial = new THREE.MeshStandardMaterial({
  map: dayTexture,
  color: 0xffffff,
  roughness: 1
});

earthMaterial.onBeforeCompile = shader => {
  shader.uniforms.nightMap = { value: nightTexture };
  shader.uniforms.sunDirection = { value: sunDirection };

  shader.vertexShader = shader.vertexShader.replace(
    "#include <common>",
    "#include <common>\nvarying vec3 vEarthWorldNormal;"
  );
  shader.vertexShader = shader.vertexShader.replace(
    "#include <beginnormal_vertex>",
    "#include <beginnormal_vertex>\nvEarthWorldNormal = normalize(mat3(modelMatrix) * objectNormal);"
  );

  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <common>",
    "#include <common>\nuniform sampler2D nightMap;\nuniform vec3 sunDirection;\nvarying vec3 vEarthWorldNormal;"
  );
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `float sunFacing = dot(normalize(vEarthWorldNormal), normalize(sunDirection));
     float dayAmount = smoothstep(-0.16, 0.12, sunFacing);
    vec3 cityLights = texture2D(nightMap, vMapUv).rgb * 3.4;
     outgoingLight = mix(cityLights, outgoingLight, dayAmount);
     #include <opaque_fragment>`
  );
};
earthMaterial.customProgramCacheKey = () => "earth-night-map-v1";

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(earthRadius, 96, 96),
  earthMaterial
);
earth.rotation.z = THREE.MathUtils.degToRad(23.4);
scene.add(earth);

const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(earthRadius + 0.09, 96, 96),
  new THREE.MeshBasicMaterial({
    color: 0x388dff,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.18,
    depthWrite: false
  })
);
scene.add(atmosphere);

const starPositions = new Float32Array(1100 * 3);
for (let index = 0; index < starPositions.length; index += 3) {
  starPositions[index] = (Math.random() - 0.5) * 110;
  starPositions[index + 1] = (Math.random() - 0.5) * 110;
  starPositions[index + 2] = -Math.random() * 85 - 14;
}

const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3)
);
scene.add(new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: 0xc8dcff,
    size: 0.13,
    transparent: true,
    opacity: 0.76,
    sizeAttenuation: true
  })
));

const textureLoader = new THREE.TextureLoader();
let loadedMaps = 0;
let textureFailed = false;

function onMapLoaded() {
  loadedMaps++;
  if (loadedMaps === 2 && !textureFailed) {
    status.textContent = "";
  }
}

function onMapError() {
  textureFailed = true;
  status.textContent = "Earth map could not be loaded.";
}

textureLoader.load(
  "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
  texture => {
    dayTexture.image = texture.image;
    dayTexture.needsUpdate = true;
    onMapLoaded();
  },
  undefined,
  onMapError
);

textureLoader.load(
  "https://threejs.org/examples/textures/planets/earth_lights_2048.png",
  texture => {
    nightTexture.image = texture.image;
    nightTexture.needsUpdate = true;
    onMapLoaded();
  },
  undefined,
  onMapError
);

function resizeScene() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  fitCameraToViewport();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", resizeScene);

function animate() {
  requestAnimationFrame(animate);
  earth.rotation.y += 0.00045;
  controls.update();
  renderer.render(scene, camera);
}

animate();
