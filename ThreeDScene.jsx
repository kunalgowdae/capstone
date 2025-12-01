import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

// ThreeDScene_Demo_Ad_15s.jsx

export default function ThreeDSceneDemoAd15s() {
  const mountRef = useRef(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [isBreach, setIsBreach] = useState(false);
  const [securityStatus, setSecurityStatus] = useState({
    cockpit: 'secure',
    firstClass: 'secure',
    economy: 'secure',
    galley: 'secure',
    cargo: 'secure'
  });

  const refs = useRef({
    scene: null,
    camera: null,
    renderer: null,
    aircraft: null,
    zoneMeshes: [],
    intruder: null,
    audio: null,
    clock: null,
    timers: [],
    securityStatus: {
      cockpit: 'secure',
      firstClass: 'secure',
      economy: 'secure',
      galley: 'secure',
      cargo: 'secure'
    }
  });

  // keep mutable ref in sync so animation loop can read latest state
  useEffect(() => {
    refs.current.securityStatus = securityStatus;
  }, [securityStatus]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x90a7c4);
    scene.fog = new THREE.Fog(0x90a7c4, 30, 120);

    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.set(0, 6, 24);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    hemi.position.set(0, 50, 0);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xffffff, 1.0);
    dir.position.set(12, 20, 10);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 2048;
    dir.shadow.mapSize.height = 2048;
    dir.shadow.camera.left = -30;
    dir.shadow.camera.right = 30;
    dir.shadow.camera.top = 30;
    dir.shadow.camera.bottom = -30;
    scene.add(dir);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0x6ea86e, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = -3.2;
    scene.add(ground);

    // Aircraft
    const aircraft = new THREE.Group();

    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 32, 16),
      new THREE.MeshStandardMaterial({ color: 0xd0d6db, metalness: 0.6, roughness: 0.25 })
    );
    nose.scale.set(0.9, 0.9, 1.9);
    nose.position.set(-8, 0, 0);
    nose.castShadow = true;
    aircraft.add(nose);

    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.25, 18, 32, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe6e9ec, metalness: 0.7, roughness: 0.2 })
    );
    fuselage.rotation.z = Math.PI / 2;
    fuselage.castShadow = true;
    aircraft.add(fuselage);

    const windowMat = new THREE.MeshStandardMaterial({ color: 0x1f5a83, metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 12; i++) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), windowMat);
      w.position.set(-8.5 + i * 1.35, 0.65, 1.45);
      w.rotation.y = Math.PI / 2;
      aircraft.add(w);
    }

    const wingGeo = new THREE.BoxGeometry(20, 0.5, 3.6);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x8b8f94, metalness: 0.5, roughness: 0.35 });
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.position.set(0, -0.2, 0);
    wing.castShadow = true;
    aircraft.add(wing);

    // Tail
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.5, 0.6), wingMat);
    vTail.position.set(8.5, 2.2, 0);
    vTail.castShadow = true;
    aircraft.add(vTail);

    // Engines
    const engineGeo = new THREE.CylinderGeometry(0.65, 0.75, 2.6, 24);
    const engineMat = new THREE.MeshStandardMaterial({ color: 0x30343a, metalness: 0.8, roughness: 0.2 });
    const eng1 = new THREE.Mesh(engineGeo, engineMat);
    eng1.rotation.z = Math.PI / 2;
    eng1.position.set(-1.8, -0.8, 2.1);
    eng1.castShadow = true;
    aircraft.add(eng1);
    const eng2 = eng1.clone();
    eng2.position.set(-1.8, -0.8, -2.1);
    aircraft.add(eng2);

    aircraft.position.y = 0;
    scene.add(aircraft);

    // Zones
    const zones = [
      { name: 'cockpit', pos: [-7.5, 0, 0], size: [2.4, 2.2, 2.6], color: 0x10b981 },
      { name: 'firstClass', pos: [-3.5, 0, 0], size: [3.2, 2.2, 3.2], color: 0xf59e0b },
      { name: 'economy', pos: [1.5, 0, 0], size: [6.8, 2.2, 3.8], color: 0x0080ff },
      { name: 'galley', pos: [6, 0, 0], size: [2.6, 2.2, 2.4], color: 0xff8000 },
      { name: 'cargo', pos: [0, -2.4, 0], size: [8.6, 1.2, 4.2], color: 0x8000ff }
    ];

    const zoneMeshes = [];
    zones.forEach(z => {
      const mat = new THREE.MeshStandardMaterial({ color: z.color, transparent: true, opacity: 0.18 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(...z.size), mat);
      m.position.set(...z.pos);
      m.userData = { zoneName: z.name };
      m.receiveShadow = false;
      scene.add(m);
      zoneMeshes.push(m);
    });

    // Intruder
    const intruder = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.05, roughness: 0.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.5), bodyMat);
    torso.position.set(0, -1.2, 0);
    intruder.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffdbb4 }));
    head.position.set(0, -0.4, 0);
    intruder.add(head);

    const legGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.9, 8);
    const leftLeg = new THREE.Mesh(legGeo, bodyMat);
    leftLeg.position.set(-0.18, -2.05, 0);
    const rightLeg = leftLeg.clone();
    rightLeg.position.set(0.18, -2.05, 0);
    intruder.add(leftLeg);
    intruder.add(rightLeg);

    intruder.position.set(-30, -2.2, 0);
    intruder.traverse(n => { if (n.isMesh) n.castShadow = true; });
    scene.add(intruder);

    // store refs
    refs.current.scene = scene;
    refs.current.camera = camera;
    refs.current.renderer = renderer;
    refs.current.aircraft = aircraft;
    refs.current.zoneMeshes = zoneMeshes;
    refs.current.intruder = intruder;
    refs.current.clock = new THREE.Clock();

    // Interaction (optional): click to select zone
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onClick = (evt) => {
      const rect = mount.getBoundingClientRect();
      mouse.x = ((evt.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((evt.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(zoneMeshes);
      if (intersects.length) {
        const zoneName = intersects[0].object.userData.zoneName;
        setSelectedZone(zoneName);
        setSecurityStatus(prev => ({ ...prev, [zoneName]: 'monitored' }));
      }
    };
    mount.addEventListener('click', onClick);

    // Animation loop
    let animId;
    const animate = () => {
      const dt = refs.current.clock.getDelta();

      aircraft.rotation.y += 0.0015;
      aircraft.position.y = Math.sin(performance.now() * 0.0008) * 0.02;

      intruder.rotation.y = Math.sin(performance.now() * 0.002) * 0.02;

      // read latest security state from refs.current.securityStatus
      zoneMeshes.forEach(m => {
        const s = (refs.current.securityStatus && refs.current.securityStatus[m.userData.zoneName]) || 'secure';
        let hex = 0x10b981; // secure
        if (s === 'monitored') hex = 0xf59e0b;
        if (s === 'alert') hex = 0xf97316;
        if (s === 'breach') hex = 0xff0000;
        m.material.color.setHex(hex);
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    // Resize handler
    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      mount.removeEventListener('click', onClick);

      // clear tracked timers
      (refs.current.timers || []).forEach(id => {
        try { clearInterval(id); clearTimeout(id); } catch (e) {}
      });
      refs.current.timers = [];

      // stop audio if any
      if (refs.current.audio) {
        try {
          refs.current.audio.osc.stop();
          refs.current.audio.ctx.close();
        } catch (e) {}
        refs.current.audio = null;
      }

      // dispose renderer and DOM
      try {
        renderer.dispose();
        mount.removeChild(renderer.domElement);
      } catch (e) {}
    };
  }, []);

  // WebAudio alarm
  const startAlarm = () => {
    if (refs.current.audio) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 720;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.value = 0.0002;
      osc.start();
      gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.12);
      refs.current.audio = { ctx, osc, gain };
    } catch (e) {
      console.warn('Audio not available', e);
    }
  };
  const stopAlarm = () => {
    const a = refs.current.audio;
    if (!a) return;
    try {
      a.gain.gain.linearRampToValueAtTime(0.0001, a.ctx.currentTime + 0.12);
      setTimeout(() => {
        try { a.osc.stop(); a.ctx.close(); } catch (e) {}
        refs.current.audio = null;
      }, 250);
    } catch (e) {
      refs.current.audio = null;
    }
  };

  // Demo timeline for 15s total
  const startDemo = () => {
    if (isDemoRunning) return;
    setIsDemoRunning(true);
    setIsBreach(false);

    // reset intruder and states
    const intr = refs.current.intruder;
    if (intr) intr.position.set(-30, -2.2, 0);
    setSecurityStatus({ cockpit: 'secure', firstClass: 'secure', economy: 'secure', galley: 'secure', cargo: 'secure' });

    // camera cinematic
    const cam = refs.current.camera;
    if (!cam) return;
    const camStart = cam.position.clone();
    const camMid = new THREE.Vector3(-2, 4.2, 10);

    const camTweenStart = performance.now();
    const camTweenDur = 3000;
    const camTween = setInterval(() => {
      const now = performance.now();
      const p = Math.min(1, (now - camTweenStart) / camTweenDur);
      cam.position.lerpVectors(camStart, camMid, p);
      cam.lookAt(0, 0, 0);
      if (p >= 1) clearInterval(camTween);
    }, 30);
    refs.current.timers.push(camTween);

    // Intruder approach between 6s and 10s
    const approachTimeout = setTimeout(() => {
      setSecurityStatus(prev => ({ ...prev, firstClass: 'monitored' }));
      const intruder = refs.current.intruder;
      if (!intruder) return;
      const from = { x: -30, y: -2.2, z: 0 };
      const to = { x: -3.2, y: -2.2, z: 0 };
      const start = performance.now();
      const duration = 4000; // ms

      const stepInterval = setInterval(() => {
        const now = performance.now();
        const p = Math.min(1, (now - start) / duration);
        intruder.position.x = from.x + (to.x - from.x) * p;
        intruder.position.y = from.y + Math.sin(p * Math.PI * 4) * 0.08;

        intruder.children.forEach(ch => {
          if (ch.geometry && ch.geometry.type === 'CylinderGeometry') {
            const sign = ch.position.x < 0 ? 1 : -1;
            ch.rotation.x = Math.sin(now * 0.01 * (1 + p)) * 0.6 * sign;
          }
        });

        if (p >= 1) clearInterval(stepInterval);
      }, 30);
      refs.current.timers.push(stepInterval);
    }, 6000);
    refs.current.timers.push(approachTimeout);

    // Breach at 10s
    const breachTimeout = setTimeout(() => {
      setSecurityStatus(prev => ({ ...prev, firstClass: 'breach' }));
      setIsBreach(true);
      startAlarm();

      // quick camera zoom into the zone
      const cam = refs.current.camera;
      const camZStart = cam.position.clone();
      const camZEnd = new THREE.Vector3(-3.2, 2.6, 7.2);
      const zStart = performance.now();
      const zDur = 1000;
      const zInt = setInterval(() => {
        const now = performance.now();
        const p = Math.min(1, (now - zStart) / zDur);
        cam.position.lerpVectors(camZStart, camZEnd, p);
        cam.lookAt(refs.current.aircraft.position);
        if (p >= 1) clearInterval(zInt);
      }, 25);
      refs.current.timers.push(zInt);

      // end of ad at 15s -> reset
      const endTimeout = setTimeout(() => {
        setIsBreach(false);
        stopAlarm();
        setIsDemoRunning(false);
        setSecurityStatus({ cockpit: 'secure', firstClass: 'secure', economy: 'secure', galley: 'secure', cargo: 'secure' });
        const intr2 = refs.current.intruder;
        if (intr2) intr2.position.set(-30, -2.2, 0);
      }, 5000);
      refs.current.timers.push(endTimeout);
    }, 10000);
    refs.current.timers.push(breachTimeout);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'secure': return '#10b981';
      case 'monitored': return '#f59e0b';
      case 'alert': return '#f97316';
      case 'breach': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{ display: 'flex', gap: 12, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ width: 320, padding: 14, background: '#071024', color: '#e6eef8', borderRadius: 10 }}>
        <h3 style={{ marginTop: 0 }}>15s Demo: Aircraft Security</h3>
        <p style={{ fontSize: 13 }}>Shorter, high-impact demo with a realistic human approach and a quick breach response.</p>

        <div style={{ marginTop: 10 }}>
          <strong>Legend</strong>
          <div style={{ marginTop: 8 }}>
            {Object.entries(securityStatus).map(([z, s]) => (
              <div key={z} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: getStatusColor(s) }} />
                <div style={{ textTransform: 'capitalize' }}>{z}</div>
                <div style={{ marginLeft: 'auto', opacity: 0.9 }}>{s}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={startDemo} style={{ flex: 1, padding: '8px 10px', background: '#06b6d4', border: 'none', color: '#041526', borderRadius: 6 }}>Start 15s Demo</button>
          <button onClick={() => { stopAlarm(); setIsBreach(false); setIsDemoRunning(false); setSecurityStatus({ cockpit: 'secure', firstClass: 'secure', economy: 'secure', galley: 'secure', cargo: 'secure' }); }} style={{ padding: '8px 10px', background: '#374151', border: 'none', color: 'white', borderRadius: 6 }}>Reset</button>
        </div>

        <div style={{ marginTop: 12, fontSize: 12, color: '#9fb0c8' }}>
          <strong>What changed</strong>
          <ul style={{ paddingLeft: 18 }}>
            <li>Duration shortened to 15 seconds.</li>
            <li>More realistic materials and window/cabin cues.</li>
            <li>Intruder is a humanoid figure with walking motion so viewers recognize intent.</li>
          </ul>
        </div>
      </div>

      <div style={{ position: 'relative', flex: 1, height: '72vh', borderRadius: 12, overflow: 'hidden', background: '#000' }}>
        <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

        {isBreach && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: 'rgba(255,0,0,0.92)', color: '#fff', zIndex: 50, textAlign: 'center', padding: 24 }}>
            <h1 style={{ fontSize: 36, margin: 0, letterSpacing: 1.2 }}>EMERGENCY: SECURITY BREACH</h1>
            <p style={{ fontSize: 16, marginTop: 10 }}>Unauthorized person detected near First Class area.</p>
            <p style={{ fontSize: 15, marginTop: 6 }}>Action: <strong>Dispatch Air Marshalls — Proceed to center</strong></p>
            <div style={{ marginTop: 18 }}>
              <button onClick={() => { stopAlarm(); setIsBreach(false); setIsDemoRunning(false); }} style={{ padding: '8px 12px', background: '#041526', color: '#fff', borderRadius: 6, border: 'none', cursor: 'pointer' }}>Acknowledge</button>
            </div>
          </div>
        )}

        {!isDemoRunning && !isBreach && (
          <div style={{ position: 'absolute', left: 14, top: 14, background: 'rgba(2,6,23,0.6)', color: '#fff', padding: 8, borderRadius: 8 }}>Monitoring: <strong>24/7</strong></div>
        )}

        {selectedZone && (
          <div style={{ position: 'absolute', right: 14, top: 14, background: 'rgba(2,6,23,0.6)', color: '#fff', padding: 10, borderRadius: 8 }}>
            <div style={{ fontWeight: 700 }}>{selectedZone}</div>
            <div style={{ fontSize: 12 }}>{securityStatus[selectedZone]}</div>
          </div>
        )}
      </div>
    </div>
  );
}
