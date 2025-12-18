let video;
let poseNet;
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

// const removeImg = new Image();
// removeImg.src = './x.png'

video = document.createElement("video");
video.width = 640;
video.height = 480;
video.autoplay = true;

const mudSpots = [
  {id:1, x: 100, y: 120, cleaned: false },
  {id:2, x: 250, y: 200, cleaned: false },
  {id:3, x: 400, y: 150, cleaned: false },
  {id:4, x: 180, y: 300, cleaned: false },
  {id:5, x: 350, y: 280, cleaned: false }
];

let x_shovel= 0;
let y_shovel = 0;
let hasShovel = false;

const circleRadius = 20;
// const step_x = video.width / (icons.length + 1);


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



    let x_trash = videoCanvas.width - shovel_size - margin;
    let y_trash = margin + 100;
    const distTrash = Math.sqrt(Math.pow(noseX - x_trash, 2) + Math.pow(noseY - y_trash, 2));
    const distShovel = Math.sqrt(Math.pow(noseX - x_shovel, 2) + Math.pow(noseY - y_shovel, 2));
    if(distShovel < circleRadius){
        hasShovel= true;   
    } else{
        console.log(hasShovel)
    }
    if(distTrash< circleRadius){
        hasShovel = false;
    }

    if(hasShovel){
         videoCtx.drawImage(
            shovel,
            noseX - shovel_size / 2,
            noseY - shovel_size /2 ,
            shovel_size,
            shovel_size
            );
            for (const mud of mudSpots) {
            const dist = Math.sqrt(Math.pow(noseX - mud.x, 2) + Math.pow(noseY - mud.y, 2));
            if (dist < circleRadius) {
                mud.cleaned = true;
                console.log("Hid mud id:", mud.id);  
            }

        }

    }    
    
    else{
        console.log('no shovel')
    }
    }

    addPalette();
    requestAnimationFrame(draw);
}

draw();
