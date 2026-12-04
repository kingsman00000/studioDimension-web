// Studio Dimension — 3D hero
// Builds a small field of extruded "arch" forms (the brand mark's silhouette)
// floating over a warped dot-grid ground, echoing the identity's own grid motif.
(function () {
  var mount = document.getElementById('hero3d');
  if (!mount || typeof THREE === 'undefined') return;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xefe9df, 0.045);

  var camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100);
  camera.position.set(0, 1.1, 9.5);
  camera.lookAt(0, 0.6, 0);

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  mount.appendChild(renderer.domElement);

  // ---- lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  var key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(4, 6, 5);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0x5b56c8, 0.5);
  rim.position.set(-5, 2, -4);
  scene.add(rim);

  // ---- arch geometry (built from the logomark's silhouette) ----
  function archShape(w, h, r, ah) {
    var shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(w / 2, h);
    shape.lineTo(-w / 2, h);
    shape.lineTo(-w / 2, 0);

    var hole = new THREE.Path();
    hole.moveTo(-r, 0);
    hole.lineTo(-r, ah - r);
    hole.absarc(0, ah - r, r, Math.PI, 0, true);
    hole.lineTo(r, 0);
    hole.lineTo(-r, 0);
    shape.holes.push(hole);
    return shape;
  }

  var geo = new THREE.ExtrudeGeometry(archShape(1, 1.6, 0.34, 0.85), {
    depth: 0.34, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24
  });
  geo.center();

  var palette = [0x5b56c8, 0x7e3220, 0xa8452b, 0x2b2822];
  var group = new THREE.Group();
  var arches = [];
  var count = 6;
  for (var i = 0; i < count; i++) {
    var mat = new THREE.MeshStandardMaterial({
      color: palette[i % palette.length],
      roughness: 0.55, metalness: 0.08
    });
    var mesh = new THREE.Mesh(geo, mat);
    var scl = 0.55 + Math.random() * 0.85;
    mesh.scale.setScalar(scl);
    mesh.position.set(
      (Math.random() - 0.5) * 7.2,
      (Math.random() - 0.2) * 3.0,
      (Math.random() - 0.5) * 4.5 - 1.0
    );
    mesh.rotation.y = (Math.random() - 0.5) * 1.4;
    mesh.rotation.z = (Math.random() - 0.5) * 0.25;
    mesh.userData.spin = (Math.random() - 0.5) * 0.15;
    mesh.userData.bobPhase = Math.random() * Math.PI * 2;
    mesh.userData.baseY = mesh.position.y;
    group.add(mesh);
    arches.push(mesh);
  }
  scene.add(group);

  // ---- warped dot-grid floor (recreates the identity's own grid pattern) ----
  var gridCols = 34, gridRows = 24;
  var positions = [];
  for (var gy = 0; gy < gridRows; gy++) {
    for (var gx = 0; gx < gridCols; gx++) {
      var u = gx / (gridCols - 1) - 0.5;
      var v = gy / (gridRows - 1);
      var x = u * 16;
      var z = v * 14 - 2;
      var warp = Math.sin(u * 3.0 + v * 2.2) * 0.6 + Math.cos(v * 4.0) * 0.3;
      var y = -1.6 + warp * (1 - v) * 0.5;
      positions.push(x, y, z);
    }
  }
  var dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  var dotMat = new THREE.PointsMaterial({ color: 0x2b2822, size: 0.045, transparent: true, opacity: 0.35 });
  var dots = new THREE.Points(dotGeo, dotMat);
  scene.add(dots);

  // ---- interaction: pointer parallax + scroll fade/dolly ----
  var mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', function (e) {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
  });

  var scrollFactor = 0;
  window.addEventListener('scroll', function () {
    scrollFactor = Math.min(window.scrollY / (window.innerHeight * 0.9), 1);
  }, { passive: true });

  function onResize() {
    var w = mount.clientWidth, h = mount.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // ---- animation speed configuration ----
  var SPEED_SPIN = 0.06;   // Arch self-rotation speed (original: 0.01)
  var SPEED_BOB = 2.0;      // Vertical floating/bobbing frequency (original: 0.6)
  var SPEED_MOUSE = 0.08;   // Mouse tracking responsiveness/easing (original: 0.03)

  var clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    var t = clock.getElapsedTime();

    arches.forEach(function (m) {
      m.rotation.y += m.userData.spin * SPEED_SPIN;
      m.position.y = m.userData.baseY + Math.sin(t * SPEED_BOB + m.userData.bobPhase) * 0.12;
    });
    dots.rotation.y = 0.0;

    group.rotation.y += (mouseX * 0.5 - group.rotation.y) * SPEED_MOUSE;
    group.rotation.x += (mouseY * 0.2 - group.rotation.x) * SPEED_MOUSE;

    camera.position.y = 1.1 - scrollFactor * 0.6;
    camera.position.z = 9.5 + scrollFactor * 2.2;
    mount.style.opacity = 1 - scrollFactor * 0.9;

    renderer.render(scene, camera);
  }
  animate();
})();
