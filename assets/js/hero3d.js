// Studio Dimension — 3D hero
// Renders the exact Studio Dimension folded-arch logo mark in 3D over a warped
// dot-grid floor, with continuous world-up rotation and damped quaternion
// drag-to-orbit controls.
(function () {
  var mount = document.getElementById('hero3d');
  if (!mount || typeof THREE === 'undefined') return;

  var hintEl = document.getElementById('heroHint');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Rotation & damping constants (from reference object-drag-controls) ----
  var AUTO_ROTATION_RADIANS_PER_SECOND = reducedMotion ? 0 : 0.48;
  var DAMPING_RATE = 12;
  var MAX_FRAME_DELTA_SECONDS = 0.1;
  var DRAG_ROTATE_SPEED = 0.008;
  var WORLD_UP = new THREE.Vector3(0, 1, 0);

  // ---- Scene, camera & renderer ----
  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xefe9df, 0.04);

  var camera = new THREE.PerspectiveCamera(
    38,
    Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 1.05, 9.2);
  camera.lookAt(0, 0.45, 0);
  camera.updateMatrixWorld();

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.8));
  renderer.setSize(Math.max(mount.clientWidth, 1), Math.max(mount.clientHeight, 1));
  var canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  mount.appendChild(canvas);

  // ---- Lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  var key = new THREE.DirectionalLight(0xfff8ee, 0.85);
  key.position.set(4, 6, 5);
  scene.add(key);
  var fill = new THREE.DirectionalLight(0x5b56c8, 0.42);
  fill.position.set(-5, 2, -4);
  scene.add(fill);
  var bounce = new THREE.HemisphereLight(0xf4efe4, 0x7e3220, 0.28);
  scene.add(bounce);

  // ---- Helper: add mesh + crisp architectural edge lines ----
  var edgeMat = new THREE.LineBasicMaterial({
    color: 0x1f1b18,
    transparent: true,
    opacity: 0.92
  });

  function createOutlinedMesh(geometry, material) {
    var mesh = new THREE.Mesh(geometry, material);
    var edges = new THREE.EdgesGeometry(geometry, 22);
    var lines = new THREE.LineSegments(edges, edgeMat);
    mesh.add(lines);
    return mesh;
  }

  // ---- Build exact Studio Dimension 3D logo mark ----
  // Three architectural panels matching assets/img/brand/logo-mark.png:
  // 1) Left panel with bottom arch cutout
  // 2) Angled middle connector wall (darker indigo fold)
  // 3) Stepped-up right panel with top U-shaped cutout
  function buildStudioDimensionLogo() {
    var root = new THREE.Group();
    var wallDepth = 0.16;
    var halfD = wallDepth / 2;
    var panelW = 0.90;
    var panelH = 1.96;
    var gap = 0.44;
    var stepY = 0.24;
    var zFront = 0.32;
    var zBack = -0.32;

    var leftMinX = -(gap / 2 + panelW); // -1.12
    var leftMaxX = -(gap / 2);          // -0.22
    var leftMinY = -1.08;
    var leftMaxY = leftMinY + panelH;   // +0.88

    var rightMinX = gap / 2;            // +0.22
    var rightMaxX = gap / 2 + panelW;   // +1.12
    var rightMinY = leftMinY + stepY;   // -0.84
    var rightMaxY = rightMinY + panelH; // +1.12

    var faceMat = new THREE.MeshStandardMaterial({
      color: 0x7373df,
      roughness: 0.48,
      metalness: 0.06
    });
    var foldMat = new THREE.MeshStandardMaterial({
      color: 0x5245c2,
      roughness: 0.52,
      metalness: 0.08
    });

    // 1. Left panel: rectangle with bottom arch doorway cutout
    var leftCenterX = (leftMinX + leftMaxX) / 2;
    var archR = 0.20;
    var archTopStraightY = leftMinY + 0.88;
    var leftShape = new THREE.Shape();
    leftShape.moveTo(leftMinX, leftMinY);
    leftShape.lineTo(leftCenterX - archR, leftMinY);
    leftShape.lineTo(leftCenterX - archR, archTopStraightY);
    leftShape.absarc(leftCenterX, archTopStraightY, archR, Math.PI, 0, true);
    leftShape.lineTo(leftCenterX + archR, leftMinY);
    leftShape.lineTo(leftMaxX, leftMinY);
    leftShape.lineTo(leftMaxX, leftMaxY);
    leftShape.lineTo(leftMinX, leftMaxY);
    leftShape.closePath();

    var leftGeo = new THREE.ExtrudeGeometry(leftShape, {
      depth: wallDepth,
      bevelEnabled: false,
      curveSegments: 28
    });
    leftGeo.translate(0, 0, zFront - halfD);
    root.add(createOutlinedMesh(leftGeo, faceMat));

    // 2. Right panel: rectangle with top U-shaped cutout (stepped up by stepY)
    var rightCenterX = (rightMinX + rightMaxX) / 2;
    var uRadius = 0.20;
    var uCurveCenterY = rightMinY + 1.06;
    var rightShape = new THREE.Shape();
    rightShape.moveTo(rightMinX, rightMinY);
    rightShape.lineTo(rightMaxX, rightMinY);
    rightShape.lineTo(rightMaxX, rightMaxY);
    rightShape.lineTo(rightCenterX + uRadius, rightMaxY);
    rightShape.lineTo(rightCenterX + uRadius, uCurveCenterY);
    rightShape.absarc(rightCenterX, uCurveCenterY, uRadius, 0, Math.PI, true);
    rightShape.lineTo(rightCenterX - uRadius, rightMaxY);
    rightShape.lineTo(rightMinX, rightMaxY);
    rightShape.closePath();

    var rightGeo = new THREE.ExtrudeGeometry(rightShape, {
      depth: wallDepth,
      bevelEnabled: false,
      curveSegments: 28
    });
    rightGeo.translate(0, 0, zBack - halfD);
    root.add(createOutlinedMesh(rightGeo, faceMat));

    // 3. Middle folded connector wall joining leftMaxX to rightMinX seamlessly
    // 8 corners of the sloped architectural slab:
    var p0 = [leftMaxX, leftMinY, zFront + halfD];   // 0: left-bottom-front
    var p1 = [leftMaxX, leftMaxY, zFront + halfD];   // 1: left-top-front
    var p2 = [leftMaxX, leftMaxY, zFront - halfD];   // 2: left-top-back
    var p3 = [leftMaxX, leftMinY, zFront - halfD];   // 3: left-bottom-back
    var p4 = [rightMinX, rightMinY, zBack + halfD];  // 4: right-bottom-front
    var p5 = [rightMinX, rightMaxY, zBack + halfD];  // 5: right-top-front
    var p6 = [rightMinX, rightMaxY, zBack - halfD];  // 6: right-top-back
    var p7 = [rightMinX, rightMinY, zBack - halfD];  // 7: right-bottom-back

    var midPositions = [];
    function addQuad(a, b, c, d) {
      midPositions.push(
        a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
        a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]
      );
    }
    addQuad(p0, p4, p5, p1); // front sloped face
    addQuad(p3, p2, p6, p7); // back sloped face
    addQuad(p1, p5, p6, p2); // top face
    addQuad(p3, p7, p4, p0); // bottom face
    addQuad(p0, p1, p2, p3); // left cap
    addQuad(p7, p6, p5, p4); // right cap

    var midGeo = new THREE.BufferGeometry();
    midGeo.setAttribute('position', new THREE.Float32BufferAttribute(midPositions, 3));
    midGeo.computeVertexNormals();
    root.add(createOutlinedMesh(midGeo, foldMat));

    return root;
  }

  // rotationRoot carries the exact 3D logo orientation (auto-spin + drag orbit)
  // positionRoot handles responsive placement inside the hero framing
  var positionRoot = new THREE.Group();
  var rotationRoot = buildStudioDimensionLogo();
  // Start angled slightly toward the viewer to echo the 2D mark's 3/4 view
  rotationRoot.rotation.set(0.08, -0.28, 0);
  positionRoot.add(rotationRoot);
  scene.add(positionRoot);

  // ---- Warped dot-grid floor (echoes studio grid motif) ----
  var gridCols = 34, gridRows = 24;
  var positions = [];
  for (var gy = 0; gy < gridRows; gy++) {
    for (var gx = 0; gx < gridCols; gx++) {
      var u = gx / (gridCols - 1) - 0.5;
      var v = gy / (gridRows - 1);
      var x = u * 16;
      var z = v * 14 - 2;
      var warp = Math.sin(u * 3.0 + v * 2.2) * 0.6 + Math.cos(v * 4.0) * 0.3;
      var y = -1.75 + warp * (1 - v) * 0.5;
      positions.push(x, y, z);
    }
  }
  var dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  var dotMat = new THREE.PointsMaterial({ color: 0x2b2822, size: 0.045, transparent: true, opacity: 0.32 });
  var dots = new THREE.Points(dotGeo, dotMat);
  scene.add(dots);

  // ---- Responsive framing (desktop right-balance vs mobile top-center) ----
  function updateFraming() {
    var w = Math.max(mount.clientWidth, 1);
    var h = Math.max(mount.clientHeight, 1);
    var aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    if (aspect >= 1.1) {
      positionRoot.position.set(1.45, 0.42, 0);
      positionRoot.scale.setScalar(1.22);
    } else {
      positionRoot.position.set(0, 0.92, 0);
      positionRoot.scale.setScalar(0.95);
    }
  }
  updateFraming();
  window.addEventListener('resize', updateFraming);

  // ---- Object drag controls (quaternion auto-rotation + damped drag orbit) ----
  var renderedQuaternion = rotationRoot.quaternion.clone();
  var targetQuaternion = rotationRoot.quaternion.clone();
  var automaticDelta = new THREE.Quaternion();
  var dragDelta = new THREE.Quaternion();
  var qYaw = new THREE.Quaternion();
  var qPitch = new THREE.Quaternion();
  var camRight = new THREE.Vector3();
  var camUp = new THREE.Vector3();
  var camBack = new THREE.Vector3();

  var raycaster = new THREE.Raycaster();
  var pointerNdc = new THREE.Vector2();
  var dragging = false;
  var hovered = false;
  var activePointerId = null;
  var lastPointerX = 0;
  var lastPointerY = 0;

  function updateCursor() {
    canvas.style.cursor = dragging ? 'grabbing' : hovered ? 'grab' : '';
  }

  function hitsLogo(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(rotationRoot.children, false).length > 0;
  }

  canvas.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1 && hitsLogo(e.touches[0].clientX, e.touches[0].clientY)) {
      e.preventDefault();
    }
  }, { passive: false });

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    var hit = hitsLogo(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse' && !hit) return;

    dragging = true;
    activePointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    if (hintEl) hintEl.classList.add('is-hidden');
    updateCursor();
  });

  canvas.addEventListener('pointermove', function (e) {
    if (dragging && e.pointerId === activePointerId) {
      var dx = e.clientX - lastPointerX;
      var dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      camera.matrixWorld.extractBasis(camRight, camUp, camBack);
      qYaw.setFromAxisAngle(WORLD_UP, dx * DRAG_ROTATE_SPEED);
      qPitch.setFromAxisAngle(camRight, dy * DRAG_ROTATE_SPEED);
      dragDelta.copy(qYaw).multiply(qPitch);
      targetQuaternion.premultiply(dragDelta).normalize();
      return;
    }

    if (e.pointerType === 'mouse') {
      var nextHover = hitsLogo(e.clientX, e.clientY);
      if (nextHover !== hovered) {
        hovered = nextHover;
        updateCursor();
      }
    }
  });

  function endDrag(e) {
    if (!dragging || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;
    dragging = false;
    if (canvas.releasePointerCapture && activePointerId !== null) {
      try { canvas.releasePointerCapture(activePointerId); } catch (err) {}
    }
    activePointerId = null;
    updateCursor();
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', function () {
    if (!dragging && hovered) {
      hovered = false;
      updateCursor();
    }
  });

  // ---- Scroll fade / dolly + off-screen pause ----
  var scrollFactor = 0;
  window.addEventListener('scroll', function () {
    scrollFactor = Math.max(0, Math.min(window.scrollY / (window.innerHeight * 0.9), 1));
    camera.position.y = 1.05 - scrollFactor * 0.55;
    camera.position.z = 9.2 + scrollFactor * 2.0;
    mount.style.opacity = 1 - scrollFactor * 0.9;
  }, { passive: true });

  var isVisible = true;
  var previousFrameTime;
  var rafId = null;

  function renderFrame(frameTime) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);

    var deltaSeconds = previousFrameTime === undefined
      ? 0
      : Math.min(Math.max((frameTime - previousFrameTime) / 1000, 0), MAX_FRAME_DELTA_SECONDS);
    previousFrameTime = frameTime;

    if (AUTO_ROTATION_RADIANS_PER_SECOND !== 0) {
      automaticDelta.setFromAxisAngle(
        WORLD_UP,
        AUTO_ROTATION_RADIANS_PER_SECOND * deltaSeconds
      );
      targetQuaternion.premultiply(automaticDelta).normalize();
      renderedQuaternion.premultiply(automaticDelta).normalize();
    }

    var damping = 1 - Math.exp(-DAMPING_RATE * deltaSeconds);
    renderedQuaternion.slerp(targetQuaternion, damping).normalize();
    rotationRoot.quaternion.copy(renderedQuaternion);

    renderer.render(scene, camera);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        isVisible = entry.isIntersecting;
        if (isVisible && rafId === null) {
          previousFrameTime = undefined;
          rafId = requestAnimationFrame(renderFrame);
        }
      });
    }, { threshold: 0.02 });
    io.observe(mount);
  }

  rafId = requestAnimationFrame(renderFrame);
})();
