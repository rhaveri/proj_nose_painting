function startGame() {
    if (gameState === GAME_STATE.START) {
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


function mainF() {
    videoCtx.clearRect(0, 0, videoCanvas.width, videoCanvas.height); //clear canvas
    //mirrored
    videoCtx.translate(video.width, 0);
    videoCtx.scale(-1, 1);
    videoCtx.drawImage(video, 0, 0, videoCanvas.width, videoCanvas.height);
    videoCtx.setTransform(1, 0, 0, 1, 0, 0);
     
    // applyCameraTint();

    drawFrame();

    drawObjs();

    currentGameState();

    

    if (gameState !== GAME_STATE.START) {
        videoCtx.fillStyle = "white"; 
        videoCtx.font = "20px Arial";
        videoCtx.textAlign = "left";
        videoCtx.fillText(`⏱ Time: ${elapsedTime}s`, 20, 30);
        videoCtx.fillText(`Level ${level}`, 20,60);

        videoCtx.fillStyle = shovelObj.held ? "lime" : "red";
        videoCtx.fillText(shovelObj.held ? "✅ Shovel Held" : "❌ Shovel Not Held", 20, 85);
        
        videoCtx.fillStyle = handObj.pinching ? "lime" : "red";
        videoCtx.fillText(handObj.pinching ? "✅ Pinching" : "❌ Not Pinching", 20, 110);

        videoCtx.fillText(`Gems Found: ${foundGems} / ${noOfGems}`, 20, 135);
    }

       
       requestAnimationFrame(mainF);
    
    
}

mainF();
