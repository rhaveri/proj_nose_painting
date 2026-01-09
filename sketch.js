let video;
// let poseNet;
let poses = [];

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

const shovel_size = 60;
const margin = 10;

const gem = new Image();
gem.src = './gem.webp';
let gemSeen = false;
let gemX = 0;
let gemY = 0;

const hands = new Hands(
    {
        locateFile: file =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    }
);

hands.setOptions({
    maxNumHands: 1,
    modelComplexity:1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
})

hands.onResults(onHandsResults);

// const removeImg = new Image();
// removeImg.src = './x.png'

video = document.createElement("video");
video.width = 640;
video.height = 480;
video.autoplay = true;

// const mudSpots = [
//   {id:1, x: 100, y: 120, cleaned: false  , hasGem: false},
//   {id:2, x: 250, y: 200, cleaned: false  , hasGem: false},
//   {id:3, x: 400, y: 150, cleaned: false  , hasGem: false},
//   {id:4, x: 180, y: 300, cleaned: false  , hasGem: false},
//   {id:5, x: 350, y: 280, cleaned: false  , hasGem: true}
// ];

function makeRandomMudSpots(count){

    const spots = [];
    const minX = 40; //keep away fRom otheR icons
    const maxX = videoCanvas.width - 40 -shovel_size - 2*margin;
    const minY = 80;
    const maxY = videoCanvas.height - 60;

    for(let i=0 ; i<count; i++){
        spots.push({
            id: i+1,
            x: Math.floor(minX +Math.random() * (maxX - minX)),
            y: Math.floor(minY + Math.random() *(maxY - minY)),
            cleaned: false,
            hasGem: false,
        });
    }

    const gemIndex = Math.floor(Math.random() * spots.length);
    spots[gemIndex].hasGem = true;

    return spots;

}



let mudSpots = makeRandomMudSpots(52);


let x_shovel= 0;
let y_shovel = 0;
let hasShovel = false;


let handX = 0;
let handY = 0;
let handDetected = false;


const circleRadius = 50;
// const step_x = video.width / (icons.length + 1);


// navigator.mediaDevices.getUserMedia({ video: true })
//     .then(stream => {
//     video.srcObject = stream;
//     video.play();
//     });

const camera = new Camera(video, {
    onFrame: async () => {
        await hands.send({ image: video });
    },
    width: 640,
    height: 480
});
camera.start();

// poseNet = ml5.poseNet(video, () => {
//     console.log("PoseNet model loaded");
// });

// poseNet.on("pose", (results) => {
//     poses = results;
// });


function addPalette() {
      for(const mud of mudSpots){
        if(mud.cleaned)continue;
        videoCtx.drawImage(
            img2,
            mud.x,
            mud.y,
            circleRadius*2+10, 
            circleRadius*2+7
        );
    }

    x_shovel = videoCanvas.width - shovel_size - margin;
    y_shovel = margin;
    videoCtx.drawImage(shovel,x_shovel, margin , shovel_size, shovel_size )
    videoCtx.drawImage(img,x_shovel, margin + 100, shovel_size, shovel_size )
    if (gemSeen) {
        videoCtx.drawImage(gem, gemX, gemY, 50, 50);
    }

}


function draw() {
    videoCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.translate(video.width, 0);
    videoCtx.scale(-1, 1);
    videoCtx.drawImage(video, 0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.setTransform(1, 0, 0, 1, 0, 0);


    const x = handX;
    const y = handY;
    const distShovel = Math.sqrt(Math.pow(x - x_shovel, 2) + Math.pow(y - y_shovel, 2));


    if(handDetected){
        
        let x_trash = videoCanvas.width - shovel_size - margin;
        let y_trash = margin + 100;
        const distTrash = Math.sqrt(Math.pow(x - x_trash, 2) + Math.pow(y - y_trash, 2));
    
         if(distShovel < circleRadius){
            hasShovel= true;   
        } else{
            console.log(hasShovel)
        }
    
        if(distTrash< circleRadius){
            hasShovel = false;
        }

        videoCtx.beginPath();
        videoCtx.arc(handX, handY, 10, 0, Math.PI * 2);
        videoCtx.fillStyle = "rgba(0,255,0,0.6)";
        videoCtx.fill();

    }
    

    if(hasShovel){
         videoCtx.drawImage(
            shovel,
            x - shovel_size / 2,
            y - shovel_size /2 ,
            shovel_size,
            shovel_size
            );

            for (const mud of mudSpots) {
            const dist = Math.sqrt(Math.pow(x - mud.x, 2) + Math.pow(y - mud.y, 2));
            if (dist < circleRadius) {
                mud.cleaned = true;
                console.log("Hid mud id:", mud.id);  
                 if (mud.hasGem) {
                    gemSeen = true;
                    gemX = mud.x;
                    gemY = mud.y;
                    }
            }

        }

    }    
    
    else{
        console.log('no shovel')
    }
    

    addPalette();
    requestAnimationFrame(draw);
}

function onHandsResults(results){

    if( results.multiHandLandmarks && results.multiHandLandmarks.length > 0){
        const landmarks = results.multiHandLandmarks[0];
        handX = videoCanvas.width - (landmarks[8].x * videoCanvas.width);
        handY = landmarks[8].y * videoCanvas.height;

    handDetected = true;
    }else {
        handDetected = false;
    }

}

draw();