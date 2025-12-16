let video;
let poseNet;
let poses = [];
let colors = [
  "rgba(0,0,0,1)",
  "rgba(255,0,0,1)",
  "rgba(0,255,0,1)",
  "rgba(0,0,255,1)",
  "rgba(255,255,255,1)"
];
let currentColor = colors[1];

const videoCanvas = document.getElementById("videoCanvas");
const videoCtx = videoCanvas.getContext("2d");
// const paintCanvas = document.getElementById("paintCanvas");
// const paintCtx = paintCanvas.getContext("2d");

const img = new Image();
img.src = './trash-icon.webp';

const img2 = new Image();
img2.src = './mud.webp';

const shovel = new Image();
shovel.src = './shovel.webp';

const gem = new Image();
gem.src = './gem.webp';

let icons= [gem, shovel, img]

video = document.createElement("video");
video.width = 640;
video.height = 480;
video.autoplay = true;

const mudSpots = [
  { x: 100, y: 120 },
  { x: 250, y: 200 },
  { x: 400, y: 150 },
  { x: 180, y: 300 },
  { x: 350, y: 280 }
];


const paletteCircles = [];
const circleRadius = 20;
const step_x = video.width / (icons.length + 1);


navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
    video.srcObject = stream;
    video.play();
    });

poseNet = ml5.poseNet(video, () => {
    console.log("PoseNet model loaded");
});

poseNet.on("pose", (results) => {
    poses = results;
});


function addPalette() {
    // paletteCircles.length = 0;
    // for (let i = 0; i < colors.length-1; i++) {
    // const x = step_x * (i + 1);
    // const y = video.height - 40;
    // videoCtx.fillStyle = colors[i];
    // videoCtx.beginPath();
    // videoCtx.arc(x, y, circleRadius, 0, Math.PI * 2);
    // videoCtx.fill();
    // paletteCircles.push({ x: x, y: y, color: colors[i] });
    // }

    const y = video.height - 60; // one shared row

    for (let i = 0; i < icons.length; i++) {
        const x = step_x * (i + 1);

        videoCtx.drawImage(
        icons[i],            // gem, shovel, trash
        x,
        y,
        circleRadius * 2 + 10,
        circleRadius * 2 + 7
        );
    }

    for(const mud of mudSpots){
    videoCtx.drawImage(
        img2,
        mud.x,
        mud.y,
        circleRadius*2+10, 
        circleRadius*2+7

    );
    }

    // paletteCircles.push({ x: x, y: y, color: "clear" });
}

function draw() {
    videoCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.translate(video.width, 0);
    videoCtx.scale(-1, 1);
    videoCtx.drawImage(video, 0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.setTransform(1, 0, 0, 1, 0, 0);

    if (poses[0]) {
    let noseX = poses[0].pose.nose.x;
    let noseY = poses[0].pose.nose.y;

    noseX = videoCanvas.width - noseX; // Mirror the nose coordinates for horizontal flipping

    videoCtx.fillStyle = currentColor;
    videoCtx.beginPath();
    videoCtx.arc(noseX, noseY, 10, 0, Math.PI * 2);
    videoCtx.fill();

    // paintCtx.fillStyle = currentColor;
    // paintCtx.beginPath();
    // paintCtx.arc(noseX, noseY, 10, 0, Math.PI * 2);
    // paintCtx.fill();

    // for (const circle of paletteCircles) {
    //     const dist = Math.sqrt(Math.pow(noseX - circle.x, 2) + Math.pow(noseY - circle.y, 2));
    //     if (dist < circleRadius) {
    //     if (circle.color == "clear") {
    //         paintCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height);
    //     } else {
    //         currentColor = circle.color;
    //     }
    //     }
    // }
    }

    addPalette();
    requestAnimationFrame(draw);
}

draw();
