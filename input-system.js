const video = document.createElement("video");
video.width = 640;
video.height = 480;
video.autoplay = true;

const camera = new Camera(video, {
    onFrame: async () => {
        await hands.send({ image: video });
    },
    width: 640,
    height: 480
});
camera.start();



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




