const frameImg = new Image();
frameImg.src = 'frame.png';

const img = new Image();
img.src = './trash-icon.webp';

const img2 = new Image();
img2.src = './mud.webp';

const shovel = new Image();
shovel.src = './shovel.webp';

const gem = new Image();
gem.src = './gem.webp';

const openChest = new Image();
openChest.src = './assets/openchest1.png';

const closedChest = new Image();
closedChest.src = './assets/closedchest1.png';

const dremel = new Image();
dremel.src = './assets/demel.png';

const key = new Image();
key.src = './assets/key.png';

const fossil = new Image();
fossil.src = './assets/fossil11.png';

const fossil2 = new Image();
fossil2.src = './assets/fossil22.png';


const scrubSound = document.getElementById('scrubSound');
const winSound = document.getElementById('winSound');   
scrubSound.volume = 0.5;
winSound.volume = 0.7;

scrubSound.load();
winSound.load();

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

function drawObjs() {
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
    // videoCtx.drawImage(closedChest, shovelObj.x, closedChestObj.y, shovel_size, shovel_size)
    videoCtx.drawImage(dremel, dremelObj.x, dremelObj.y, shovel_size, shovel_size)
    // videoCtx.drawImage(fossil, fossilObj.x, fossil.y, shovel_size, shovel_size)

    
    for (const mud of mudSpots) {
        if (mud.gemFound) {
            videoCtx.drawImage(gem, mud.x + 20, mud.y + 20, 50, 50);
        }
        if (mud.chestFound){
            videoCtx.drawImage(closedChest, mud.x + 20, mud.y + 20, 120, 120);
        }
        if (mud.fossilFound){
            videoCtx.drawImage(fossil, mud.x + 20, mud.y + 20, 50, 50);
        }
    }
}

//draws the Win Screen and the Start Screen
function currentGameState(){
    if (gameState === GAME_STATE.SET_CODE){
        videoCtx.fillStyle = "black";
        videoCtx.fillRect(0, 0, videoCanvas.width, videoCanvas.height);

        videoCtx.fillStyle = "white";
        videoCtx.textAlign = "center";
        videoCtx.font = "30px Arial";
        videoCtx.fillText("Supervisor: Enter 3-Digit Code", videoCanvas.width/2, 200);

        videoCtx.font = "40px Arial";
        videoCtx.fillText(code.padEnd(3, "_"), videoCanvas.width/2, 260);

        return;
    }

    if (gameState === GAME_STATE.START) {
        videoCtx.fillStyle = "rgba(0,0,0,0.6)";
        videoCtx.fillRect(0, 0, videoCanvas.width, videoCanvas.height);

        videoCtx.fillStyle = "white";
        videoCtx.textAlign = "center";
        videoCtx.font = "bold 40px Arial";
        videoCtx.fillText("READY TO DIG?", videoCanvas.width / 2, 220);
        
        videoCtx.font = "20px Arial";
        videoCtx.fillText("CLICK ANYWHERE TO START", videoCanvas.width / 2, 270);
        return; 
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
        videoCtx.fillText(" You found the gem!", videoCanvas.width / 2, 220);

        videoCtx.font = "24px Arial";
        videoCtx.fillText(` Time: ${elapsedTime}s`, videoCanvas.width / 2, 260);

        if (elapsed > WIN_SCREEN_DURATION) {
            nextLevel();
        }

    }
        
}

function drawFrame() {
    // the frame covering the entire canvas
    videoCtx.drawImage(
        frameImg,
        0,
        0,
        videoCanvas.width,
        videoCanvas.height
    );
}

// function applyCameraTint() {
//     // Warm dirt-like tint ???
//     videoCtx.fillStyle = "rgba(120, 90, 40, 0.15)";
//     videoCtx.fillRect(0, 0, videoCanvas.width, videoCanvas.height);
// }
