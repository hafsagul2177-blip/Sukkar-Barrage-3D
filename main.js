
/* ==========================================
   SUKKUR BARRAGE - INTERACTIVE 3D MODEL
   Three.js r128 + OrbitControls
========================================== */

const viewer = document.getElementById("viewer");
const loading = document.getElementById("loading");

// Check that Three.js and OrbitControls loaded
if (typeof THREE === "undefined" || !THREE.OrbitControls) {
    loading.textContent =
        "3D library could not load. Check your internet connection and refresh.";
    throw new Error("Three.js or OrbitControls failed to load.");
}

/* ==========================================
   STAGE INFORMATION
========================================== */

const stages = [
    {
        title: "Natural River Site",
        description: "The natural river channel and river banks before construction.",
        explanation: "The river site is studied to understand its width, flow direction, river banks and ground conditions.",
        purpose: "To select a suitable location and understand the river conditions before construction."
    },
    {
        title: "Geological Investigation",
        description: "The riverbed and foundation area are investigated.",
        explanation: "Engineers study the soil and rock conditions using surveys, boreholes and site investigations.",
        purpose: "To understand foundation strength and identify possible seepage or settlement problems."
    },
    {
        title: "Cofferdam and River Diversion",
        description: "Temporary cofferdams and a diversion arrangement are shown.",
        explanation: "Temporary barriers help isolate the construction area from river water. Diversion arrangements maintain a controlled river flow.",
        purpose: "To create a safer and relatively dry working area for foundation construction."
    },
    {
        title: "Foundation Excavation",
        description: "The riverbed is excavated and a foundation base is prepared.",
        explanation: "Unsuitable material is removed and the foundation surface is prepared according to the engineering design.",
        purpose: "To provide a suitable foundation for the concrete barrage structure."
    },
    {
        title: "Piers and Abutments",
        description: "Concrete piers and side abutments are constructed.",
        explanation: "Piers divide the waterway into bays and support the gates and operating equipment. Abutments connect the structure to the river banks.",
        purpose: "To support the gates and transfer structural loads safely to the foundation."
    },
    {
        title: "Weir Crest Construction",
        description: "The concrete weir floor and crest are added.",
        explanation: "The crest forms the main overflow control level. Water can pass over the crest when the operating conditions allow.",
        purpose: "To regulate the upstream water level and provide a controlled river passage."
    },
    {
        title: "Gate Installation",
        description: "Steel gates are installed between the concrete piers.",
        explanation: "Gates can be raised or lowered to regulate the amount of water passing through the barrage bays.",
        purpose: "To control river discharge and maintain the required upstream water level."
    },
    {
        title: "Stilling Basin",
        description: "The downstream stilling basin and energy dissipators are constructed.",
        explanation: "A stilling basin reduces the energy of fast-moving water. Baffle blocks and an end sill help dissipate energy.",
        purpose: "To reduce downstream erosion and protect the riverbed."
    },
    {
        title: "Under-sluices and Fish Ladder",
        description: "Under-sluice bays and an illustrative fish passage are added.",
        explanation: "Under-sluices help pass sediment-laden water and regulate low-level flow. A fish ladder may be included where required by the design.",
        purpose: "To assist sediment management and, where provided, fish movement."
    },
    {
        title: "Guide Banks and Approach Channel",
        description: "Guide banks and the approach channel are completed.",
        explanation: "Guide banks help direct river flow smoothly towards the barrage and reduce unwanted flow concentration near the river banks.",
        purpose: "To guide the river towards the waterway and protect the approaches."
    },
    {
        title: "Completed Barrage",
        description: "The completed barrage is shown with river water flowing through its bays.",
        explanation: "The completed structure combines gates, piers, crest, stilling basin, under-sluices and guide banks.",
        purpose: "To regulate river water levels and divert water into irrigation canals."
    }
];

let currentStage = 0;
let labelsVisible = true;
let crossSectionMode = false;
let autoTimer = null;
let isPlaying = false;
let lastAnimatedGroup = null;
let groupAnimationStart = 0;


/* ==========================================
   HTML ELEMENTS
========================================== */

const stageTitle = document.getElementById("stage-title");
const stageDescription = document.getElementById("stage-description");
const sideStageTitle = document.getElementById("side-stage-title");
const stageExplanation = document.getElementById("stage-explanation");
const purposeText = document.getElementById("purpose-text");
const stageCounter = document.getElementById("stage-counter");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const stageList = document.getElementById("stage-list");

const nextButton = document.getElementById("next-button");
const previousButton = document.getElementById("previous-button");
const playButton = document.getElementById("play-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");

const labelsButton = document.getElementById("labels-button");
const sectionButton = document.getElementById("section-button");
const fullscreenButton = document.getElementById("fullscreen-button");
const resetCameraButton = document.getElementById("reset-camera-button");


/* ==========================================
   THREE.JS SCENE
========================================== */

const scene = new THREE.Scene();
scene.background = new THREE.Color("#ffffff");

const camera = new THREE.PerspectiveCamera(
    45,
    viewer.clientWidth / viewer.clientHeight,
    0.1,
    1000
);

camera.position.set(25, 20, 29);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(viewer.clientWidth, viewer.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

if (THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
}

viewer.insertBefore(renderer.domElement, loading);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = true;
controls.minDistance = 12;
controls.maxDistance = 90;
controls.maxPolarAngle = Math.PI / 2.05;
controls.target.set(0, 2, 0);


/* ==========================================
   LIGHTS
========================================== */

scene.add(new THREE.AmbientLight("#ffffff", 0.85));

const sunlight = new THREE.DirectionalLight("#fff4df", 1.5);
sunlight.position.set(20, 30, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.width = 2048;
sunlight.shadow.mapSize.height = 2048;
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight("#e1edf1", 0.7);
fillLight.position.set(-20, 12, -15);
scene.add(fillLight);


/* ==========================================
   MATERIALS
   Representative Sukkur Barrage palette:
   weathered concrete, dark steel, dusty banks,
   and blue-green river water.
========================================== */

const mat = {
    ground: new THREE.MeshStandardMaterial({
        color: "#b5a184",
        roughness: 1
    }),

    riverBed: new THREE.MeshStandardMaterial({
        color: "#a18b6e",
        roughness: 1
    }),

    bank: new THREE.MeshStandardMaterial({
        color: "#a58b69",
        roughness: 1
    }),

    concrete: new THREE.MeshStandardMaterial({
        color: "#858b8d",
        roughness: 0.9
    }),

    concreteLight: new THREE.MeshStandardMaterial({
        color: "#a4a8a8",
        roughness: 0.85
    }),

    concreteDark: new THREE.MeshStandardMaterial({
        color: "#646c70",
        roughness: 0.9
    }),

    steel: new THREE.MeshStandardMaterial({
        color: "#41494d",
        metalness: 0.65,
        roughness: 0.4
    }),

    steelLight: new THREE.MeshStandardMaterial({
        color: "#a4afb2",
        metalness: 0.7,
        roughness: 0.35
    }),

    water: new THREE.MeshStandardMaterial({
        color: "#5599a8",
        transparent: true,
        opacity: 0.75,
        roughness: 0.3,
        metalness: 0.05,
        side: THREE.DoubleSide
    }),

    waterDeep: new THREE.MeshStandardMaterial({
        color: "#387c91",
        transparent: true,
        opacity: 0.78,
        roughness: 0.35,
        side: THREE.DoubleSide
    }),

    soil: new THREE.MeshStandardMaterial({
        color: "#806448",
        roughness: 1
    }),

    marker: new THREE.MeshStandardMaterial({
        color: "#c18a4b",
        roughness: 0.8
    }),

    fishWater: new THREE.MeshStandardMaterial({
        color: "#68a9b5",
        transparent: true,
        opacity: 0.75
    })
};


/* ==========================================
   GROUPS FOR CONSTRUCTION STAGES
========================================== */

const groups = [];

for (let i = 0; i < 11; i++) {
    const group = new THREE.Group();
    group.visible = false;
    scene.add(group);
    groups.push(group);
}

const siteGroup = groups[0];
const investigationGroup = groups[1];
const cofferdamGroup = groups[2];
const foundationGroup = groups[3];
const piersGroup = groups[4];
const crestGroup = groups[5];
const gatesGroup = groups[6];
const basinGroup = groups[7];
const underSluiceGroup = groups[8];
const guideBankGroup = groups[9];
const completedGroup = groups[10];


/* ==========================================
   HELPER FUNCTIONS
========================================== */

function addBox(group, width, height, depth, x, y, z, material) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    group.add(mesh);
    return mesh;
}

function addCylinder(group, radiusTop, radiusBottom, height,
                     x, y, z, material, segments = 12) {
    const geometry = new THREE.CylinderGeometry(
        radiusTop, radiusBottom, height, segments
    );

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    group.add(mesh);
    return mesh;
}

function addGroundPlane(group, width, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        material
    );

    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    group.add(mesh);

    return mesh;
}

function addWall(group, length, height, thickness,
                 x, y, z, material, rotationY = 0) {
    const wall = addBox(
        group, length, height, thickness,
        x, y, z, material
    );

    wall.rotation.y = rotationY;
    return wall;
}


/* ==========================================
   STAGE 1 — NATURAL RIVER SITE
========================================== */

// Surrounding ground
addGroundPlane(siteGroup, 100, 100, 0, -0.5, 0, mat.ground);

// River bed
addGroundPlane(siteGroup, 25, 55, 0, -0.15, 0, mat.riverBed);

// Natural river water
addGroundPlane(siteGroup, 20, 48, 0, 0.05, 0, mat.water);

// River banks
addBox(siteGroup, 7, 1.1, 55, -16, 0.1, 0, mat.bank);
addBox(siteGroup, 7, 1.1, 55, 16, 0.1, 0, mat.bank);

// Small natural bank slopes
addBox(siteGroup, 5, 0.5, 48, -12, 0.25, 0, mat.ground);
addBox(siteGroup, 5, 0.5, 48, 12, 0.25, 0, mat.ground);


/* ==========================================
   STAGE 2 — GEOLOGICAL INVESTIGATION
========================================== */

// Survey marker stakes
for (let x = -10; x <= 10; x += 5) {
    addBox(
        investigationGroup,
        0.12, 1.1, 0.12,
        x, 0.55, 0,
        mat.marker
    );
}

// Borehole investigation rigs
[-7, 0, 7].forEach((x) => {
    addBox(
        investigationGroup,
        0.25, 2.2, 0.25,
        x, 1.1, 5,
        mat.steel
    );

    addBox(
        investigationGroup,
        1.1, 0.12, 1.1,
        x, 2.2, 5,
        mat.marker
    );

    addCylinder(
        investigationGroup,
        0.06, 0.06, 1.6,
        x, 0.7, 5,
        mat.steelLight
    );
});

// Geological sample blocks
addBox(
    investigationGroup,
    3.5, 0.4, 2.2,
    -9, 0.1, -6,
    mat.soil
);


/* ==========================================
   STAGE 3 — COFFERDAM / RIVER DIVERSION
========================================== */

// Temporary upstream and downstream cofferdam walls
addWall(
    cofferdamGroup, 27, 2.1, 0.75,
    0, 1.0, 9, mat.soil
);

addWall(
    cofferdamGroup, 27, 2.1, 0.75,
    0, 1.0, -9, mat.soil
);

// Side diversion channel
addBox(
    cofferdamGroup,
    4, 0.15, 28,
    19, 0.15, 0,
    mat.waterDeep
);

// Temporary earth barriers at sides
addWall(
    cofferdamGroup, 29, 1.4, 0.65,
    -13, 0.7, 0, mat.soil
);


/* ==========================================
   STAGE 4 — FOUNDATION EXCAVATION
========================================== */

// Excavated foundation area
addBox(
    foundationGroup,
    23, 0.75, 6,
    0, -0.1, 0,
    mat.soil
);

// Prepared foundation raft
addBox(
    foundationGroup,
    22, 0.65, 5.2,
    0, 0.55, 0,
    mat.concreteDark
);

// Foundation levelling layer
addBox(
    foundationGroup,
    22.5, 0.16, 5.5,
    0, 0.92, 0,
    mat.concreteLight
);


/* ==========================================
   STAGE 5 — PIERS AND ABUTMENTS
========================================== */

const pierPositions = [];

for (let x = -10; x <= 10; x += 2.5) {
    pierPositions.push(x);

    // Main concrete pier
    addBox(
        piersGroup,
        0.75, 4.3, 2.8,
        x, 3.15, 0,
        mat.concrete
    );

    // Pier top cap
    addBox(
        piersGroup,
        1.0, 0.3, 3.1,
        x, 5.45, 0,
        mat.concreteLight
    );

    // Gate guide rails
    addBox(
        piersGroup,
        0.12, 2.8, 0.14,
        x - 0.45, 3.0, 1.48,
        mat.steel
    );

    addBox(
        piersGroup,
        0.12, 2.8, 0.14,
        x + 0.45, 3.0, 1.48,
        mat.steel
    );
}

// Left and right abutments
addBox(
    piersGroup,
    1.8, 4.4, 3.2,
    -12, 3.2, 0,
    mat.concreteDark
);

addBox(
    piersGroup,
    1.8, 4.4, 3.2,
    12, 3.2, 0,
    mat.concreteDark
);


/* ==========================================
   STAGE 6 — WEIR CREST
========================================== */

// Main concrete weir floor
addBox(
    crestGroup,
    24, 0.7, 4.4,
    0, 1.35, 0,
    mat.concrete
);

// Crest top surface
addBox(
    crestGroup,
    23.5, 0.18, 3.9,
    0, 1.78, 0,
    mat.concreteLight
);

// Upstream apron
addBox(
    crestGroup,
    24, 0.35, 4.5,
    0, 1.05, 4.2,
    mat.concreteLight
);


/* ==========================================
   STAGE 7 — STEEL GATES
========================================== */

for (let i = 0; i < pierPositions.length - 1; i++) {
    const x = (pierPositions[i] + pierPositions[i + 1]) / 2;

    // Gate panel
    addBox(
        gatesGroup,
        2.05, 2.55, 0.24,
        x, 3.0, 1.05,
        mat.steel
    );

    // Gate horizontal strengthening bars
    for (let y = 2.0; y <= 4.0; y += 0.65) {
        addBox(
            gatesGroup,
            2.05, 0.09, 0.32,
            x, y, 1.05,
            mat.steelLight
        );
    }

    // Gate operating beam
    addCylinder(
        gatesGroup,
        0.12, 0.12, 2.1,
        x, 5.8, 0,
        mat.steel,
        12
    );
}

// Upper operating platform
addBox(
    gatesGroup,
    23, 0.25, 1.2,
    0, 5.7, 0,
    mat.concreteLight
);


/* ==========================================
   STAGE 8 — STILLING BASIN
========================================== */

// Basin floor downstream
addBox(
    basinGroup,
    23, 0.45, 8,
    0, 0.85, -7,
    mat.concrete
);

// Side walls of basin
addWall(
    basinGroup, 8, 1.2, 0.35,
    -11.3, 1.45, -7,
    mat.concreteLight
);

addWall(
    basinGroup, 8, 1.2, 0.35,
    11.3, 1.45, -7,
    mat.concreteLight
);

// Baffle blocks
for (let x = -8; x <= 8; x += 2) {
    addBox(
        basinGroup,
        0.65, 1.1, 0.65,
        x, 1.55, -5.8,
        mat.concreteDark
    );
}

// End sill
addBox(
    basinGroup,
    22, 0.8, 0.7,
    0, 1.25, -10.8,
    mat.concreteLight
);


/* ==========================================
   STAGE 9 — UNDER-SLUICES / FISH LADDER
========================================== */

// Under-sluice bay structures on one side
for (let x = -10; x <= -5; x += 2.5) {
    addBox(
        underSluiceGroup,
        1.8, 1.8, 0.25,
        x, 2.1, 2.05,
        mat.steel
    );

    addBox(
        underSluiceGroup,
        0.16, 2.2, 0.35,
        x - 0.95, 2.1, 2.05,
        mat.concreteDark
    );
}

// Fish ladder along one bank (illustrative)
addBox(
    underSluiceGroup,
    2.8, 0.35, 15,
    14.5, 0.6, 0,
    mat.concrete
);

// Fish ladder water
addGroundPlane(
    underSluiceGroup,
    2.25, 14.5,
    14.5, 0.82, 0,
    mat.fishWater
);

// Fish ladder dividing walls
addWall(
    underSluiceGroup,
    14.5, 0.65, 0.18,
    13.1, 1.0, 0,
    mat.concreteLight
);

addWall(
    underSluiceGroup,
    14.5, 0.65, 0.18,
    15.9, 1.0, 0,
    mat.concreteLight
);

// Small fish ladder steps
for (let z = -6; z <= 6; z += 2) {
    addBox(
        underSluiceGroup,
        2.3, 0.18, 0.25,
        14.5, 1.0, z,
        mat.concreteLight
    );
}


/* ==========================================
   STAGE 10 — GUIDE BANKS / APPROACH CHANNEL
========================================== */

// Guide bank embankments on both sides
addBox(
    guideBankGroup,
    2.6, 2.0, 23,
    -14.5, 1.0, 0,
    mat.bank
);

addBox(
    guideBankGroup,
    2.6, 2.0, 23,
    14.5, 1.0, 0,
    mat.bank
);

// Angled upstream guide bank ends
const leftWing = addBox(
    guideBankGroup,
    2.6, 2.0, 9,
    -13.0, 1.0, 13,
    mat.bank
);
leftWing.rotation.y = -0.45;

const rightWing = addBox(
    guideBankGroup,
    2.6, 2.0, 9,
    13.0, 1.0, 13,
    mat.bank
);
rightWing.rotation.y = 0.45;

// Approach channel markers
for (let z = 17; z <= 23; z += 3) {
    addBox(
        guideBankGroup,
        0.18, 0.35, 0.18,
        -9, 0.2, z,
        mat.marker
    );

    addBox(
        guideBankGroup,
        0.18, 0.35, 0.18,
        9, 0.2, z,
        mat.marker
    );
}


/* ==========================================
   STAGE 11 — COMPLETED BARRAGE
========================================== */

// Upstream water surface
addGroundPlane(
    completedGroup,
    23, 19,
    0, 0.18, 11.5,
    mat.water
);

// Downstream water surface
addGroundPlane(
    completedGroup,
    23, 17,
    0, 0.12, -17,
    mat.waterDeep
);

// Flow direction arrows, pointing downstream (-Z)
for (let x = -8; x <= 8; x += 4) {
    const arrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(x, 0.45, -12),
        2.1,
        0xefffff,
        0.65,
        0.4
    );

    completedGroup.add(arrow);
}

// Canal entrance on one side
addBox(
    completedGroup,
    5, 0.18, 8,
    17, 0.25, 13,
    mat.water
);

// Canal side walls
addWall(
    completedGroup, 8, 1.1, 0.3,
    14.3, 0.6, 13,
    mat.concrete
);

addWall(
    completedGroup, 8, 1.1, 0.3,
    19.7, 0.6, 13,
    mat.concrete
);


/* ==========================================
   LABELS
========================================== */

const labelStage = {
    "label-river": 0,
    "label-pier": 4,
    "label-gate": 6,
    "label-crest": 5,
    "label-basin": 7,
    "label-under": 8,
    "label-guide": 9
};

function updateLabels() {
    const labelBox = document.getElementById("labels");
    labelBox.style.display = labelsVisible ? "block" : "none";

    Object.keys(labelStage).forEach((id) => {
        const label = document.getElementById(id);
        label.style.display =
            labelsVisible && currentStage >= labelStage[id]
                ? "block"
                : "none";
    });

    labelsButton.textContent = labelsVisible
        ? "Hide Labels"
        : "Show Labels";
}


/* ==========================================
   CROSS-SECTION / SIDE PROFILE VIEW
========================================== */

let savedCameraPosition = new THREE.Vector3();
let savedTarget = new THREE.Vector3();

function toggleSectionView() {
    crossSectionMode = !crossSectionMode;

    if (crossSectionMode) {
        savedCameraPosition.copy(camera.position);
        savedTarget.copy(controls.target);

        // View along the river to inspect the barrage profile.
        camera.position.set(0, 8, 35);
        controls.target.set(0, 2.3, 0);

        // Hide water surfaces so structural components are easier to see.
        completedGroup.children.forEach((child) => {
            if (child.material === mat.water ||
                child.material === mat.waterDeep) {
                child.visible = false;
            }
        });

        sectionButton.textContent = "Return to 3D View";
    } else {
        camera.position.copy(savedCameraPosition);
        controls.target.copy(savedTarget);

        completedGroup.children.forEach((child) => {
            child.visible = true;
        });

        sectionButton.textContent = "Cross-Section View";
    }

    controls.update();
}


/* ==========================================
   STAGE VISIBILITY AND UPDATE
========================================== */

function showStage(index) {
    currentStage = Math.max(0, Math.min(index, stages.length - 1));

    groups.forEach((group, i) => {
        group.visible = i <= currentStage;
    });

    // Animate the newest construction group.
    lastAnimatedGroup = groups[currentStage];
    groupAnimationStart = performance.now();

    if (lastAnimatedGroup) {
        lastAnimatedGroup.scale.set(0.94, 0.94, 0.94);
    }

    const data = stages[currentStage];

    stageTitle.textContent =
        `Stage ${currentStage + 1} — ${data.title}`;

    sideStageTitle.textContent = data.title;
    stageDescription.textContent = data.description;
    stageExplanation.textContent = data.explanation;
    purposeText.textContent = data.purpose;

    stageCounter.textContent =
        String(currentStage + 1).padStart(2, "0") + " / 11";

    progressText.textContent = `${currentStage + 1} / 11`;

    progressFill.style.width =
        ((currentStage + 1) / stages.length * 100) + "%";

    const items = stageList.querySelectorAll("li");

    items.forEach((item, i) => {
        item.classList.toggle("active", i === currentStage);
        item.classList.toggle("completed", i < currentStage);
    });

    previousButton.disabled = currentStage === 0;
    nextButton.disabled = currentStage === stages.length - 1;

    updateLabels();

    if (crossSectionMode) {
        completedGroup.children.forEach((child) => {
            if (child.material === mat.water ||
                child.material === mat.waterDeep) {
                child.visible = false;
            }
        });
    }
}


/* ==========================================
   NEXT / PREVIOUS / RESET
========================================== */

function stopAutoPlay() {
    isPlaying = false;

    if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
    }
}

nextButton.addEventListener("click", () => {
    stopAutoPlay();
    showStage(currentStage + 1);
});

previousButton.addEventListener("click", () => {
    stopAutoPlay();
    showStage(currentStage - 1);
});

resetButton.addEventListener("click", () => {
    stopAutoPlay();
    showStage(0);
});

playButton.addEventListener("click", () => {
    stopAutoPlay();

    if (currentStage === stages.length - 1) {
        showStage(0);
    }

    isPlaying = true;

    autoTimer = setInterval(() => {
        if (currentStage < stages.length - 1) {
            showStage(currentStage + 1);
        } else {
            stopAutoPlay();
        }
    }, 4500);
});

pauseButton.addEventListener("click", stopAutoPlay);


/* ==========================================
   CLICKABLE STAGE LIST
========================================== */

stageList.querySelectorAll("li").forEach((item, index) => {
    item.style.cursor = "pointer";

    item.addEventListener("click", () => {
        stopAutoPlay();
        showStage(index);
    });
});


/* ==========================================
   LABEL BUTTON
========================================== */

labelsButton.addEventListener("click", () => {
    labelsVisible = !labelsVisible;
    updateLabels();
});


/* ==========================================
   SECTION VIEW BUTTON
========================================== */

sectionButton.addEventListener("click", toggleSectionView);


/* ==========================================
   FULLSCREEN
========================================== */

fullscreenButton.addEventListener("click", async () => {
    try {
        if (!document.fullscreenElement) {
            await viewer.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.error("Fullscreen error:", error);
    }
});

document.addEventListener("fullscreenchange", () => {
    fullscreenButton.textContent =
        document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";

    resizeViewer();
});


/* ==========================================
   RESET CAMERA
========================================== */

function resetCamera() {
    crossSectionMode = false;
    camera.position.set(25, 20, 29);
    controls.target.set(0, 2, 0);

    completedGroup.children.forEach((child) => {
        child.visible = true;
    });

    sectionButton.textContent = "Cross-Section View";
    controls.update();
}

resetCameraButton.addEventListener("click", resetCamera);


/* ==========================================
   RESIZE
========================================== */

function resizeViewer() {
    const width = viewer.clientWidth;
    const height = viewer.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener("resize", resizeViewer);


/* ==========================================
   ANIMATION LOOP
========================================== */

function animate() {
    requestAnimationFrame(animate);

    // Smoothly reveal the latest construction stage.
    if (lastAnimatedGroup) {
        const elapsed = performance.now() - groupAnimationStart;
        const duration = 450;
        const t = Math.min(elapsed / duration, 1);

        const eased = 1 - Math.pow(1 - t, 3);
        const scale = 0.94 + (0.06 * eased);

        lastAnimatedGroup.scale.setScalar(scale);

        if (t >= 1) {
            lastAnimatedGroup.scale.set(1, 1, 1);
            lastAnimatedGroup = null;
        }
    }

    controls.update();
    renderer.render(scene, camera);
}


/* ==========================================
   START APPLICATION
========================================== */

function startApplication() {
    showStage(0);
    resizeViewer();

    loading.style.display = "none";

    animate();
}

startApplication();
function calculate() {
    let width = Number(document.getElementById("width").value);
    let depth = Number(document.getElementById("depth").value);

    let area = width * depth;

    document.getElementById("result").innerHTML =
        "Flow Area = " + area + " m²";
}