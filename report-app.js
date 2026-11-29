import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const RESULTS = {
    nodes: {
        N1: [0.000,  0.065, 0.350],
        N2: [0.000, -0.065, 0.350],
        N3: [0.410,  0.000, 0.285],
        N4: [0.385,  0.000, 0.760],
        N5: [0.875,  0.000, 0.735],
        N6: [0.905,  0.000, 0.565],
        N7: [1.080,  0.050, 0.350],
        N8: [1.080, -0.050, 0.350]
    },
    members: [
        { name: "M1 (Seat Tube)", a: "N3", b: "N4", groupIdx: 0, initUtil: 0.24, optUtil: 0.61 },
        { name: "M2 (Top Tube)", a: "N4", b: "N5", groupIdx: 1, initUtil: 0.21, optUtil: 0.54 },
        { name: "M3 (Down Tube)", a: "N3", b: "N6", groupIdx: 2, initUtil: 0.47, optUtil: 0.999 },
        { name: "M4 (Head Tube)", a: "N6", b: "N5", groupIdx: 3, initUtil: 0.31, optUtil: 0.78 }
    ],
    initial_design: [0.034, 0.036, 0.046, 0.044, 0.022, 0.018, 0.032, 0.002, 0.002, 0.002, 0.0025, 0.0018, 0.0016, 0.002],
    optimized_design: [0.025, 0.025, 0.0465694, 0.0411314, 0.0344669, 0.012, 0.0417749, 0.001, 0.001, 0.0011642, 0.0010309, 0.001, 0.001, 0.0010444]
};

function renderMetricsPanels() {
    const initRows = [["Total Frame Mass", "1.9156 kg", "Baseline"], ["Peak Stress Util.", "0.470", "PASS"]];
    const optRows = [["Total Frame Mass", "1.0597 kg (-44.7%)", "OPT"], ["Peak Stress Util.", "0.9994", "PASS"]];
    const makeTable = (rows) => `<table>${rows.map(r => `<tr><td>${r[0]}</td><td style="text-align:right;">${r[1]}</td></tr>`).join("")}</table>`;
    document.getElementById("metrics-initial").innerHTML = makeTable(initRows);
    document.getElementById("metrics-optimized").innerHTML = makeTable(optRows);
}
renderMetricsPanels();

function sequentialBlueColor(t) {
    const clamped = Math.max(0, Math.min(1, t));
    return new THREE.Color((219 + clamped * (30 - 219)) / 255, (234 + clamped * (58 - 234)) / 255, (254 + clamped * (138 - 254)) / 255);
}

function createFrameViewer(containerId, tooltipId, isOptimized) {
    const container = document.getElementById(containerId);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.05, 20);
    camera.position.set(0.55, -1.55, 0.65);
    camera.up.set(0, 0, 1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.54, 0, 0.50);
    controls.update();

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(1.5, -2.0, 2.5);
    scene.add(dirLight);

    const frameGroup = new THREE.Group();
    scene.add(frameGroup);

    RESULTS.members.forEach((m) => {
        const pa = new THREE.Vector3(...RESULTS.nodes[m.a]);
        const pb = new THREE.Vector3(...RESULTS.nodes[m.b]);
        const curve = new THREE.LineCurve3(pa, pb);
        const tubeGeo = new THREE.TubeGeometry(curve, 8, 0.02, 8, false);
        const tubeMat = new THREE.MeshStandardMaterial({ color: sequentialBlueColor(isOptimized ? m.optUtil : m.initUtil) });
        frameGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
    });

    return { container, scene, camera, renderer, controls };
}

createFrameViewer("canvas-initial", "tip-initial", false);
createFrameViewer("canvas-optimized", "tip-optimized", true);