// The three.js classes used by assets/js/avatar-scene.js, bundled into assets/vendor/three-avatar.min.js
// so the site needs no build step and no CDN. Rebuild after changing this list (see README, "Hero avatar").
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshToonMaterial, MeshBasicMaterial,
  SphereGeometry, CapsuleGeometry, BoxGeometry, CylinderGeometry, TorusGeometry, CircleGeometry,
  DataTexture, RedFormat, NearestFilter, HemisphereLight, DirectionalLight, BackSide, Color
} from 'three';
