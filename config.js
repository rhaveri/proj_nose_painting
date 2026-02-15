const videoCanvas = document.getElementById("videoCanvas");
const videoCtx = videoCanvas.getContext("2d");

videoCanvas.width = 640;
videoCanvas.height = 480;

const GAME_STATE = {
    SET_CODE: "set_code",
    START: "start",
    PLAYING: "playing",
    GEM_FOUND: "gem_found",

}

let gameState = GAME_STATE.SET_CODE;  

let code = "";
let digits = [];
let revealedDigits = ["_", "_", "_"];


let level = 1;
let levelStartTime = 0; 
let elapsedTime = 0;
let gemFoundTime = 0;
let soundUNlocked = false;

const shovel_size = 60;
const margin = 10;
const circleRadius = 50;
const WIN_SCREEN_DURATION = 2000; // 2 seconds

const gemObj = {
    x: 0,
    y: 0,
    seen: false
};

const closedChestObj ={
    x: videoCanvas.width - shovel_size - margin,
    y: margin + 300,
    size: shovel_size,
    found: false
}

const fossilObj ={
    x: videoCanvas.width - shovel_size - margin,
    y: margin + 400,
    size: shovel_size,
    found: false
}

const dremelObj = {
    x: videoCanvas.width - shovel_size - margin,
    y: margin + 200,
    size: shovel_size,
    held: false
}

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