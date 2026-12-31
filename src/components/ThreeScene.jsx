import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LANTERN_COLORS } from '../utils/wishCodec';

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 248, 220, 1)');
  grad.addColorStop(0.25, 'rgba(255, 200, 95, 0.75)');
  grad.addColorStop(0.6, 'rgba(255, 130, 40, 0.22)');
  grad.addColorStop(1, 'rgba(255, 100, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createMountainRidge(points, depthZ, color, opacity = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], -20);
  for (let i = 0; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.lineTo(points[points.length - 1][0], -20);
  shape.closePath();

  const geom = new THREE.ShapeGeometry(shape);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.z = depthZ;
  return mesh;
}

function buildLanternMesh(colorHex, glowHex, glowTex, isHero = false) {
  const group = new THREE.Group();

  // Outer paper body (tapered octagonal cylinder)
  const bodyGeom = new THREE.CylinderGeometry(0.68, 0.42, 1.45, 8, 1, true);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    emissive: new THREE.Color(glowHex),
    emissiveIntensity: isHero ? 2.1 : 1.6,
    roughness: 0.45,
    metalness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.96,
  });
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  group.add(body);

  // Top cap
  const capGeom = new THREE.CircleGeometry(0.68, 8);
  const capMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const cap = new THREE.Mesh(capGeom, capMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 0.72;
  group.add(cap);

  // Bottom rim
  const rimGeom = new THREE.TorusGeometry(0.42, 0.03, 6, 8);
  const rimMat = new THREE.MeshBasicMaterial({ color: 0x3b2614 });
  const rim = new THREE.Mesh(rimGeom, rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.72;
  group.add(rim);

  // Inner candle flame core
  const flameGeom = new THREE.SphereGeometry(0.2, 10, 10);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfff9e2 });
  const flame = new THREE.Mesh(flameGeom, flameMat);
  flame.position.y = -0.25;
  group.add(flame);

  // Soft outer halo sprite
  const spriteMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity: isHero ? 1.0 : 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(spriteMat);
  halo.scale.set(isHero ? 6.2 : 4.8, isHero ? 6.2 : 4.8, 1);
  group.add(halo);

  return { group, bodyMat, flame, halo };
}

export default function ThreeScene({
  mode = 'intro', // 'intro' | 'sky' | 'compose' | 'sealing' | 'view'
  wishes = [],
  latestLanternTrigger = null,
  midnightBurstCount = 0,
  onSelectWish,
  onHoverWish,
}) {
  const containerRef = useRef(null);
  const modeRef = useRef(mode);
  const wishesRef = useRef(wishes);
  const onSelectRef = useRef(onSelectWish);
  const onHoverRef = useRef(onHoverWish);

  const sceneApiRef = useRef(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    wishesRef.current = wishes;
    if (sceneApiRef.current) {
      sceneApiRef.current.syncWishes(wishes);
    }
  }, [wishes]);

  useEffect(() => {
    onSelectRef.current = onSelectWish;
    onHoverRef.current = onHoverWish;
  }, [onSelectWish, onHoverWish]);

  // Launch a hero lantern when user seals a wish
  useEffect(() => {
    if (latestLanternTrigger && sceneApiRef.current) {
      sceneApiRef.current.launchHeroLantern(latestLanternTrigger);
    }
  }, [latestLanternTrigger]);

  // Trigger Midnight Burst of lanterns
  useEffect(() => {
    if (midnightBurstCount > 0 && sceneApiRef.current) {
      sceneApiRef.current.triggerMidnightBurst();
    }
  }, [midnightBurstCount]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050711);
    scene.fog = new THREE.FogExp2(0x0a0d1c, 0.012);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 300);
    // Start looking up at the stars for 'intro'
    camera.position.set(0, 6, 26);
    camera.lookAt(0, 14, -20);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const glowTex = createGlowTexture();

    // Lighting
    const ambient = new THREE.AmbientLight(0x3a436e, 1.1);
    scene.add(ambient);

    const horizonLight = new THREE.DirectionalLight(0xffb578, 0.9);
    horizonLight.position.set(0, 8, -40);
    scene.add(horizonLight);

    // 1. Starfield Cosmos (2200 stars)
    const starCount = 2200;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const goldColor = new THREE.Color(0xf6e27a);
    const whiteColor = new THREE.Color(0xeef2ff);
    const roseColor = new THREE.Color(0xffc9d6);

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 200;
      starPos[i * 3 + 1] = Math.random() * 110 - 5;
      starPos[i * 3 + 2] = -15 - Math.random() * 130;

      const pick = Math.random();
      const c = pick < 0.45 ? goldColor : pick < 0.88 ? whiteColor : roseColor;
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // 2. Floating golden dust motes in foreground
    const moteCount = 160;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 50;
      motePos[i * 3 + 1] = Math.random() * 30 - 4;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 40 + 4;
    }
    const moteGeom = new THREE.BufferGeometry();
    moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      size: 0.28,
      map: glowTex,
      color: 0xf6e27a,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeom, moteMat);
    scene.add(motes);

    // 3. Twilight Sky Glow Horizon Band
    const horizonGeom = new THREE.PlaneGeometry(240, 42);
    const horizonMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          float y = vUv.y;
          vec3 bottom = vec3(0.42, 0.20, 0.24); // warm rose twilight
          vec3 mid = vec3(0.14, 0.13, 0.26);    // deep indigo
          vec3 top = vec3(0.02, 0.03, 0.07);    // midnight
          vec3 col = mix(bottom, mid, smoothstep(0.0, 0.45, y));
          col = mix(col, top, smoothstep(0.45, 1.0, y));
          float alpha = smoothstep(1.0, 0.1, y) * 0.85;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const horizonMesh = new THREE.Mesh(horizonGeom, horizonMat);
    horizonMesh.position.set(0, 11, -88);
    scene.add(horizonMesh);

    // 4. Layered 3D Mountain Silhouettes (Video 2 Reference)
    const mountainFar = createMountainRidge(
      [
        [-110, 4], [-85, 16], [-62, 9], [-40, 22], [-18, 12],
        [4, 24], [28, 11], [52, 19], [78, 8], [110, 15],
      ],
      -74,
      0x14172b,
      0.95
    );
    const mountainMid = createMountainRidge(
      [
        [-105, 1], [-75, 11], [-48, 5], [-24, 15], [0, 6],
        [22, 14], [48, 4], [74, 13], [105, 3],
      ],
      -58,
      0x0e1120,
      0.98
    );
    const mountainNear = createMountainRidge(
      [
        [-95, -2], [-66, 6], [-38, 1], [-12, 8], [14, 0],
        [40, 7], [68, 2], [95, 5],
      ],
      -42,
      0x080a14,
      1
    );
    scene.add(mountainFar, mountainMid, mountainNear);

    // 5. Reflective 3D Lake Surface
    const lakeGeom = new THREE.PlaneGeometry(220, 110, 64, 32);
    const lakeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(pos.x * 0.45 + uTime * 1.1) * 0.06 + cos(pos.y * 0.7 - uTime * 0.9) * 0.05;
          pos.z += wave;
          vWave = wave;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          float distFromHorizon = 1.0 - vUv.y;
          vec3 deepWater = vec3(0.03, 0.04, 0.09);
          vec3 horizonGlow = vec3(0.28, 0.16, 0.18);
          vec3 col = mix(horizonGlow, deepWater, smoothstep(0.0, 0.65, distFromHorizon));

          // Golden lantern reflection shimmer down the center
          float centerMask = exp(-pow((vUv.x - 0.5) * 4.2, 2.0));
          float shimmer = sin(vUv.y * 85.0 + uTime * 2.4 + vWave * 25.0) * 0.5 + 0.5;
          float shimmer2 = cos(vUv.x * 50.0 - uTime * 1.7) * 0.5 + 0.5;
          col += vec3(0.95, 0.72, 0.32) * centerMask * shimmer * shimmer2 * 0.32;

          // Subtle side lantern reflections
          float sideMask = exp(-pow((vUv.x - 0.28) * 6.0, 2.0)) + exp(-pow((vUv.x - 0.72) * 6.0, 2.0));
          col += vec3(0.85, 0.55, 0.25) * sideMask * shimmer * 0.14;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const lake = new THREE.Mesh(lakeGeom, lakeMat);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(0, -3.5, -18);
    scene.add(lake);

    // 6. Sky Lanterns System (Interactive Wish Lanterns + Ambient Background Lanterns)
    const interactiveMeshes = [];
    const lanterns = [];

    const createLanternInstance = ({
      wish = null,
      colorHex = '#ffaa3b',
      glowHex = '#ff7b1c',
      x,
      y,
      z,
      speed,
      scale = 1,
      isHero = false,
    }) => {
      const { group, bodyMat, flame, halo } = buildLanternMesh(colorHex, glowHex, glowTex, isHero);
      group.position.set(x, y, z);
      group.scale.setScalar(scale);
      group.userData = { wish };
      scene.add(group);

      // Register for raycasting if it carries a wish
      if (wish) {
        group.traverse((child) => {
          if (child.isMesh) {
            child.userData = { wish, lanternGroup: group };
            interactiveMeshes.push(child);
          }
        });
      }

      const item = {
        group,
        bodyMat,
        flame,
        halo,
        wish,
        speed,
        baseX: x,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.35 + Math.random() * 0.5,
        flickerPhase: Math.random() * Math.PI * 2,
        baseScale: scale,
        isHero,
      };
      lanterns.push(item);
      return item;
    };

    // Spawn 36 ambient background lanterns across the lake & sky
    for (let i = 0; i < 36; i++) {
      const palette = LANTERN_COLORS[i % LANTERN_COLORS.length];
      createLanternInstance({
        wish: null,
        colorHex: palette.hex,
        glowHex: palette.glow,
        x: (Math.random() - 0.5) * 48,
        y: -1.5 + Math.random() * 19,
        z: -4 - Math.random() * 34,
        speed: 0.45 + Math.random() * 0.55,
        scale: 0.65 + Math.random() * 0.6,
      });
    }

    // Sync interactive wish lanterns
    const syncWishes = (wishList) => {
      // Remove existing wish-bound lanterns
      for (let i = lanterns.length - 1; i >= 0; i--) {
        if (lanterns[i].wish && !lanterns[i].isHero) {
          scene.remove(lanterns[i].group);
          lanterns.splice(i, 1);
        }
      }
      interactiveMeshes.length = 0;

      wishList.forEach((w, idx) => {
        const palette =
          LANTERN_COLORS.find((c) => c.id === w.lanternColor) || LANTERN_COLORS[0];
        const spreadX = ((idx % 5) - 2) * 4.4 + (Math.random() - 0.5) * 1.8;
        const yPos = 0.5 + (idx % 4) * 2.5;
        const zPos = -3 - (idx % 3) * 5;
        createLanternInstance({
          wish: w,
          colorHex: palette.hex,
          glowHex: palette.glow,
          x: spreadX,
          y: yPos,
          z: zPos,
          speed: 0.38 + (idx % 3) * 0.12,
          scale: 1.15,
        });
      });
    };

    const launchHeroLantern = (wish) => {
      const palette =
        LANTERN_COLORS.find((c) => c.id === wish.lanternColor) || LANTERN_COLORS[0];
      createLanternInstance({
        wish,
        colorHex: palette.hex,
        glowHex: palette.glow,
        x: (Math.random() - 0.5) * 3,
        y: -2.2,
        z: 4,
        speed: 1.55,
        scale: 1.25,
        isHero: true,
      });
    };

    const triggerMidnightBurst = () => {
      for (let i = 0; i < 24; i++) {
        const palette = LANTERN_COLORS[i % LANTERN_COLORS.length];
        createLanternInstance({
          wish: null,
          colorHex: palette.hex,
          glowHex: palette.glow,
          x: (Math.random() - 0.5) * 50,
          y: -3 - Math.random() * 6,
          z: -6 - Math.random() * 38,
          speed: 1.3 + Math.random() * 1.1,
          scale: 0.5 + Math.random() * 0.65,
        });
      }
    };

    sceneApiRef.current = {
      syncWishes,
      launchHeroLantern,
      triggerMidnightBurst,
    };

    syncWishes(wishesRef.current);

    // Mouse / Raycaster interaction
    const pointer = new THREE.Vector2(-99, -99);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let hoveredWish = null;

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handleClick = () => {
      if (modeRef.current === 'intro') return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].object.userData?.wish) {
        onSelectRef.current?.(hits[0].object.userData.wish);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    const clock = new THREE.Clock();
    const targetCamPos = new THREE.Vector3(0, 6, 26);
    const targetLookAt = new THREE.Vector3(0, 14, -20);
    const currentLookAt = new THREE.Vector3(0, 14, -20);
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      lakeMat.uniforms.uTime.value = elapsed;
      horizonMat.uniforms.uTime.value = elapsed;

      // Smooth pointer parallax
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.05;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.05;

      // Camera choreography based on mode
      if (modeRef.current === 'intro') {
        targetCamPos.set(smoothPointer.x * 1.8, 7 + smoothPointer.y * 1.0, 26);
        targetLookAt.set(smoothPointer.x * 0.8, 17 + smoothPointer.y * 0.6, -24);
      } else {
        targetCamPos.set(smoothPointer.x * 2.0, 3.4 + smoothPointer.y * 0.7, 22);
        targetLookAt.set(smoothPointer.x * 0.9, 1.4 + smoothPointer.y * 0.4, -24);
      }

      camera.position.lerp(targetCamPos, 0.045);
      currentLookAt.lerp(targetLookAt, 0.045);
      camera.lookAt(currentLookAt);

      // Rotate starfield gently
      stars.rotation.y = elapsed * 0.008;
      motes.rotation.y = -elapsed * 0.015;
      motes.position.y = Math.sin(elapsed * 0.4) * 0.4;

      // Update lanterns
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        l.group.position.y += l.speed * dt;
        l.group.position.x =
          l.baseX + Math.sin(elapsed * 0.7 + l.swayPhase) * l.swayAmp;
        l.group.rotation.z = Math.sin(elapsed * 1.1 + l.swayPhase) * 0.05;
        l.group.rotation.y += dt * 0.25;

        // Flicker candle flame
        const flicker = 0.88 + Math.sin(elapsed * 9 + l.flickerPhase) * 0.12;
        l.flame.scale.setScalar(flicker);
        l.bodyMat.emissiveIntensity = (l.isHero ? 1.45 : 1.0) * (0.92 + flicker * 0.12);

        // Wrap around when rising past sky top
        if (l.group.position.y > 29) {
          l.group.position.y = -2.5;
          if (l.isHero) {
            l.speed = 0.55; // settle into gentle cruise after initial launch
          }
        }
      }

      // Raycast hover check in sky mode
      if (modeRef.current === 'sky') {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        const found = hits.length > 0 ? hits[0].object.userData?.wish : null;
        if (found?.id !== hoveredWish?.id) {
          hoveredWish = found;
          renderer.domElement.style.cursor = found ? 'pointer' : 'default';
          onHoverRef.current?.(found || null);
        }
      } else if (hoveredWish) {
        hoveredWish = null;
        renderer.domElement.style.cursor = 'default';
        onHoverRef.current?.(null);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="fixed inset-0 z-0" />;
}
