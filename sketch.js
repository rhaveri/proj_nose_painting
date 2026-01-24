let video;

let gemFoundTime = 0;
let level = 1;
const WIN_SCREEN_DURATION = 2000; // 2 seconds



const videoCanvas = document.getElementById("videoCanvas");
const videoCtx = videoCanvas.getContext("2d");
// const paintCanvas = document.getElementById("paintCanvas");
// const paintCtx = paintCanvas.getContext("2d");

const circleRadius = 50;

const scrubSound = document.getElementById('scrubSound');
const winSound = document.getElementById('winSound');   

const frameImg = new Image();
frameImg.src = './frame.png';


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
const gemObj = {
    x: 0,
    y: 0,
    seen: false
};

const GAME_STATE = {
    START: "start",
    PLAYING: "playing",
    GEM_FOUND: "gem_found",
}

let gameState = GAME_STATE.START;
let levelStartTime = 0; 
let elapsedTime = 0;

const shovelObj = {
    x: videoCanvas.width - shovel_size - margin,
    y: margin,
    size: shovel_size,
    held: false

};

const trashObj = {
    x: videoCanvas.width - shovel_size - margin,
    y: margin + 100,
    size: shovel_size

};

const handObj = {
    x: 0,
    y: 0,
    thumbX: 0,
    thumbY: 0,
    pinching: false,
    detected: false
};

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
    const maxX = videoCanvas.width - 120;
    const minY = 80;
    const maxY = videoCanvas.height - 60;

    for(let i=0 ; i<count; i++){
        spots.push({
            id: i+1,
            x: Math.floor(minX +Math.random() * (maxX - minX)),
            y: Math.floor(minY + Math.random() *(maxY - minY)),
            cleaned: false,
            hasGem: false,
            cleanProgress:0 
        });
    }

    const gemIndex = Math.floor(Math.random() * spots.length);
    spots[gemIndex].hasGem = true;

    return spots;

}


let mudSpots = makeRandomMudSpots(52);




scrubSound.volume = 0.5;
winSound.volume = 0.7;

// Explicitly load them
scrubSound.load();
winSound.load();

let soundUNlocked = false;

// This function runs once when you click the screen
function startGame() {
    if (gameState === GAME_STATE.START) {
        // 1. "Wake up" the audio elements
        scrubSound.play();
        scrubSound.pause();
        scrubSound.currentTime = 0;

        winSound.play();
        winSound.pause();
        winSound.currentTime = 0;

        // 2. Allow sound to play during the game
        soundUNlocked = true;

        // 3. Set the timer and change state
        levelStartTime = performance.now();
        gameState = GAME_STATE.PLAYING;

        // 4. Stop listening for clicks so this doesn't run again
        window.removeEventListener('click', startGame);
    }
}

window.addEventListener('click', startGame);

let lastScrubTime = 0;
function playScrubSound() {
    if (soundUNlocked === true) {
        let now = performance.now();
        if (now - lastScrubTime > 200) {
            scrubSound.currentTime = 0;
            scrubSound.play();
            lastScrubTime = now;
        }
    }
}

function playWinSound() {
    if (soundUNlocked === true) {
        winSound.pause();
        winSound.currentTime = 0;
        winSound.play();
    }
}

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
    videoCtx.drawImage(shovel,shovelObj.x, shovelObj.y , shovel_size, shovel_size )
    videoCtx.drawImage(img,shovelObj.x, trashObj.y, shovel_size, shovel_size )
    if (gemObj.seen) {
        videoCtx.drawImage(gem, gemObj.x, gemObj.y, 50, 50);
    }

}

function getDistance(){
    const shovelX = shovelObj.x + shovelObj.size /2 ;
    const shovelY = shovelObj.y + shovelObj.size /2;
    const trashX = trashObj.x + shovelObj.size /2 ;
    const trashY = trashObj.y + shovelObj.size /2;

    const distShovel = Math.sqrt(Math.pow(handObj.x - shovelX, 2) + Math.pow(handObj.y - shovelY, 2));
    const distTrash = Math.sqrt(Math.pow(handObj.x - trashX, 2) + Math.pow(handObj.y - trashY, 2));

    if(handObj.detected){
    
         if(distShovel < 50){
            shovelObj.held= true;   
        } 
    
        if(distTrash< 50){
            shovelObj.held = false;
        }

        videoCtx.beginPath();
        videoCtx.arc(handObj.x, handObj.y, 10, 0, Math.PI * 2);
        videoCtx.fillStyle = "rgba(0,255,0,0.6)";// green dot pointer
        videoCtx.fill();

    }
}

function excavate(){
     if(shovelObj.held && handObj.pinching){
         videoCtx.drawImage(
            shovel,
            handObj.x - shovel_size / 2,
            handObj.y - shovel_size /2 ,
            shovel_size,
            shovel_size
            );

            for (const mud of mudSpots) {
            const dist = Math.sqrt(Math.pow(handObj.x - mud.x, 2) + Math.pow(handObj.y - mud.y, 2));
            if (dist < circleRadius && !mud.cleaned)  {
                mud.cleanProgress++;

                playScrubSound();

                if(mud.cleanProgress > 3){
                    mud.cleaned = true;
                }
                // console.log("Hid mud id:", mud.id);  
                 if (mud.hasGem && !gemObj.seen)  {
                    gemObj.seen = true;
                    gemObj.x = mud.x;
                    gemObj.y = mud.y;
                    gameState = GAME_STATE.GEM_FOUND;
                    gemFoundTime = performance.now();

                    playWinSound();
        
                }
            }

        }

    }    
    
    
}

function nextLevel(){
    mudSpots = makeRandomMudSpots(53);

    gemObj.seen = false;
    shovelObj.held = false;

    levelStartTime = performance.now();
    elapsedTime =0;

    gameState = GAME_STATE.PLAYING;

    level++;
}

function currentGameState(){
    if (gameState === GAME_STATE.START) {
        // Darken the background slightly
        videoCtx.fillStyle = "rgba(0,0,0,0.6)";
        videoCtx.fillRect(0, 0, videoCanvas.width, videoCanvas.height);

        // Draw Start Text
        videoCtx.fillStyle = "white";
        videoCtx.textAlign = "center";
        videoCtx.font = "bold 40px Arial";
        videoCtx.fillText("READY TO DIG?", videoCanvas.width / 2, 220);
        
        videoCtx.font = "20px Arial";
        videoCtx.fillText("CLICK ANYWHERE TO START", videoCanvas.width / 2, 270);
        return; // Don't run the rest of the game logic yet
    }


    if( gameState === GAME_STATE.PLAYING){
        elapsedTime = Math.floor(
            (performance.now() - levelStartTime) / 1000
        );
        getDistance();
        excavate();
    }

    if(gameState === GAME_STATE.GEM_FOUND){
        const elapsed = performance.now() - gemFoundTime;

        // draw win screen
        videoCtx.fillStyle = "rgba(0,0,0,0.6)";
        videoCtx.fillRect(0, 0, videoCanvas.width, videoCanvas.height);

        videoCtx.fillStyle = "gold";
        videoCtx.font = "40px Arial";
        videoCtx.textAlign = "center";
        videoCtx.fillText("🎉 You found the gem!", videoCanvas.width / 2, 220);

        videoCtx.font = "24px Arial";
        videoCtx.fillText(`⏱ Time: ${elapsedTime}s`, videoCanvas.width / 2, 260);

        // ⏱ AUTO ADVANCE
        if (elapsed > WIN_SCREEN_DURATION) {
            nextLevel();
        }

    }
        
    if( gameState === GAME_STATE.PLAYING){
        getDistance()
        excavate();
    }
}


function draw() {
    videoCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height); //clear canvas
    //mirrored
    videoCtx.translate(video.width, 0);
    videoCtx.scale(-1, 1);
    videoCtx.drawImage(video, 0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.setTransform(1, 0, 0, 1, 0, 0);
     
    drawFrame();

    addPalette();

    currentGameState();

    

    if (gameState !== GAME_STATE.START) {
        videoCtx.fillStyle = "white"; 
        videoCtx.font = "20px Arial";
        videoCtx.textAlign = "left";
        videoCtx.fillText(`⏱ Time: ${elapsedTime}s`, 20, 30);
        videoCtx.fillText(`Level ${level}`, 20,60);

        // THIS PART HELPS YOU TROUBLESHOOT:
        videoCtx.fillStyle = shovelObj.held ? "lime" : "red";
        videoCtx.fillText(shovelObj.held ? "✅ Shovel Held" : "❌ Shovel Not Held", 20, 85);
        
        videoCtx.fillStyle = handObj.pinching ? "lime" : "red";
        videoCtx.fillText(handObj.pinching ? "✅ Pinching" : "❌ Not Pinching", 20, 110);
    }

       
       requestAnimationFrame(draw);
    
    
}

function drawFrame() {
    // Draw the frame covering the entire canvas
    videoCtx.drawImage(
        frameImg,
        0,
        0,
        videoCanvas.width,
        videoCanvas.height
    );
}


function onHandsResults(results){

    if( results.multiHandLandmarks && results.multiHandLandmarks.length > 0){
        const landmarks = results.multiHandLandmarks[0];
        handObj.x = videoCanvas.width - (landmarks[8].x * videoCanvas.width);
        handObj.y = landmarks[8].y * videoCanvas.height;
        handObj.thumbX = videoCanvas.width - (landmarks[4].x * videoCanvas.width);
        handObj.thumbY = landmarks[4].y * videoCanvas.height;

        const pinchDistance = Math.sqrt(Math.pow(handObj.x - handObj.thumbX, 2) + Math.pow(handObj.y - handObj.thumbY, 2));
        handObj.pinching = pinchDistance < 45;
        handObj.detected = true;
    }else {
        handObj.detected = false;
        handObj.pinching = false;
    }

}

draw();
