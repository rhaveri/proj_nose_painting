let noOfGems = getRandomInt(1, 2);
let foundGems = 0;
let noOfChests = 1;
let foundChests = 0;
let noOfFossils = 1; /// how many, not sure
let foundFossils = 0;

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
            gemFound: false,
            hasFossil: false,
            fossilFound: false,
            hasChest:false,
            chestFound: false,
            cleanProgress:0 
        });
    }

    for(let i=1; i<=noOfGems;i++){
        let gemIndex = Math.floor(Math.random() * spots.length);
        if(spots[gemIndex].hasGem === false){
             spots[gemIndex].hasGem = true;
        }else{
            i--;// If we picked a spot that already has a gem
                // we subtract 1 so the loop repeats this round
        }
       
    }

    let assignedIndexes = [];

    //get already used index from muds with gem 
    for (let i = 0; i < spots.length; i++) {
        if (spots[i].hasGem) {
            assignedIndexes.push(i);
        }
    }

    for (let i = 0; i < noOfChests; i++) {
        let index;
        do {
            index = Math.floor(Math.random() * spots.length);
        } while (assignedIndexes.includes(index));

        spots[index].hasChest = true;
        assignedIndexes.push(index);
    }

    for (let i = 0; i < noOfFossils; i++) {
        let index;
        do {
            index = Math.floor(Math.random() * spots.length);
        } while (assignedIndexes.includes(index));

        spots[index].hasFossil = true;
        assignedIndexes.push(index);
    }

    
    return spots;

}

function getRandomInt(min, max) {
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled);
}

let mudSpots = makeRandomMudSpots(getRandomInt(50,100));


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
    
        if(distTrash< 40){
            shovelObj.held = false;
        }

        videoCtx.beginPath();
        videoCtx.arc(handObj.x, handObj.y, 10, 0, Math.PI * 2);
        videoCtx.fillStyle = "rgba(0,255,0,0.6)";// green dot pointer
        videoCtx.fill();

    }
}


function excavate(){
      if (gameState !== GAME_STATE.PLAYING) return;//dont dig if game finished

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
                if(mud.hasChest && !mud.chestFound){
                    mud.chestFound = true;
                    foundChests++;
                    playWinSound();

                }
                if(mud.hasFossil && !mud.fossilFound){
                    mud.fossilFound = true;
                    foundFossils++;
                    playWinSound();

                }
                if (mud.hasGem && !mud.gemFound)  {
                    mud.gemFound = true;
                    // gemObj.x = mud.x;
                    // gemObj.y = mud.y;
                    foundGems++;
                    playWinSound();                   
                }

                 if(foundGems === noOfGems &&  foundChests === noOfChests && foundFossils === noOfFossils){
                        gameState = GAME_STATE.GEM_FOUND;
                        gemFoundTime = performance.now();
                        // playWinSound();
                       

                    } 
            }
        }
    }      
}

function nextLevel(){
    level++;
    noOfGems = getRandomInt(1,level+2);    // Update number of gems for the new level
    foundGems = 0; // Reset counter
    foundChests =0;
    foundFossils =0;

    mudSpots = makeRandomMudSpots(getRandomInt(50,100));

    // gemObj.seen = false;
    shovelObj.held = false;

    levelStartTime = performance.now();
    elapsedTime =0;

    gameState = GAME_STATE.PLAYING;

    
}

window.addEventListener("keydown", (e) => {

    if (gameState !== GAME_STATE.SET_CODE) return;

    if (e.key >= "0" && e.key <= "9" && code.length < 3) {
        code += e.key;
    }

    if (e.key === "Backspace") {
        code = code.slice(0, -1);
    }

    if (code.length === 3) {
        enteredDigits = code.split("").map(Number);
        revealedDigits = [...enteredDigits];  // show them for now
        gameState = GAME_STATE.START;
    }
});
