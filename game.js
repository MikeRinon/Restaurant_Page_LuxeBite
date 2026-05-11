
//     BURGER TETRIS - LUXEBITE EDITION    //

var Page = {  
  IsSetup: false,
  cvs: null,
  ctx: null,
  unitSize: 30,
  AreaArr: [], 
  
WindowChanged: function() {
    if (!this.cvs) return;

    let screenWidth = window.innerWidth;

    // MOBILE
    if(screenWidth < 600){
        this.cvs.width = 300;
    }

    // TABLET
    else if(screenWidth < 900){
        this.cvs.width = 360;
    }

    // DESKTOP
    else{
        this.cvs.width = 420;
    }

    // PERFECT BLOCK SIZE
    this.unitSize = Math.floor(this.cvs.width / 14);

    // EXACT GAME HEIGHT
    this.cvs.height = this.unitSize * 20;

    for(var i = 0; i < Page.AreaArr.length; i++){
        Page.AreaArr[i].CalculateBounds();
    }

    Page.Game.IsDirty = true;
    Page.UpcomingA.IsDirty = true;
},
  Initialize: function(){

    if (this.IsSetup === false){

      this.cvs = document.getElementById('gameCanvas');

      if (!this.cvs) {
        console.error('Canvas element not found!');
        return;
      }

      this.ctx = this.cvs.getContext('2d');

      this.IsSetup = true;
    }
    
    this.WindowChanged();

    for(var i = 0; i < Page.AreaArr.length; i++){
      Page.AreaArr[i].IsDirty = true;
    }
  },

  Update: function() {
    for(var i = 0; i < Page.AreaArr.length; i++){
      if (Page.AreaArr[i].IsDirty){
        Page.AreaArr[i].Draw();
        Page.AreaArr[i].IsDirty = false;
      }
    }
  }
};

function DrawAreaObj(Left, Top, Width, Height, DrawFunction){
  this.leftBase = Left;
  this.topBase = Top;
  this.widthBase = Width;
  this.heightBase = Height;
  this.left = 0;
  this.top = 0;
  this.W = 0;
  this.H = 0;
  this.IsDirty = false;
  
  this.CalculateBounds = function(){
    this.left = this.leftBase * Page.unitSize;
    this.top = this.topBase * Page.unitSize;
    this.W = this.widthBase * Page.unitSize;
    this.H = this.heightBase * Page.unitSize;
    this.IsDirty = true;
  };
  
  this.Draw = DrawFunction;
  Page.AreaArr.push(this);
}

// Game board display
Page.Game = new DrawAreaObj(0, 0, 10, 20, function(){
  var uDrawSize = Page.unitSize - 2, drawL, drawT;

  // Dark navy background
  Page.ctx.fillStyle = '#0d1229';
  Page.ctx.fillRect(this.left, this.top, this.W, this.H);
  
  // Grid lines (cyan)
  Page.ctx.strokeStyle = 'rgba(0, 247, 255, 0.1)';
  Page.ctx.lineWidth = 1;
  for(var gx = 0; gx <= 10; gx++){
    Page.ctx.beginPath();
    Page.ctx.moveTo(this.left + gx * Page.unitSize, this.top);
    Page.ctx.lineTo(this.left + gx * Page.unitSize, this.top + this.H);
    Page.ctx.stroke();
  }
  for(var gy = 0; gy <= 20; gy++){
    Page.ctx.beginPath();
    Page.ctx.moveTo(this.left, this.top + gy * Page.unitSize);
    Page.ctx.lineTo(this.left + this.W, this.top + gy * Page.unitSize);
    Page.ctx.stroke();
  }

  // Draw placed blocks
  for(var i = 0; i < GM.StaticUnits.length; i++){
    for(var j = 0; j < GM.StaticUnits[i].length; j++){
      var uValue = GM.StaticUnits[i][j];
      if (uValue !== 0){
        drawL = this.left + i * Page.unitSize + 1;
        drawT = this.top + j * Page.unitSize + 1;
        Page.ctx.fillStyle = GM.IsAlive ? uValue : 'rgba(255,255,255,0.2)';
        Page.ctx.fillRect(drawL, drawT, uDrawSize, uDrawSize);
        // Glow effect
        Page.ctx.strokeStyle = uValue;
        Page.ctx.lineWidth = 1;
        Page.ctx.globalAlpha = 0.6;
        Page.ctx.strokeRect(drawL, drawT, uDrawSize, uDrawSize);
        Page.ctx.globalAlpha = 1;
      }
    }
  }
  
  // Draw falling piece
  if (GM.Pc.Cur !== 0 && GM.IsAlive){
    for(var k = 0; k < GM.Pc.Cur.UO.arr.length; k++){
      drawL = this.left + (GM.Pc.Cur.x + GM.Pc.Cur.UO.arr[k].x) * Page.unitSize + 1;
      drawT = this.top + (GM.Pc.Cur.y + GM.Pc.Cur.UO.arr[k].y) * Page.unitSize + 1;
      
      Page.ctx.fillStyle = GM.Pc.Cur.color;
      Page.ctx.fillRect(drawL, drawT, uDrawSize, uDrawSize);
      
      // Glow
      Page.ctx.shadowColor = GM.Pc.Cur.color;
      Page.ctx.shadowBlur = 10;
      Page.ctx.strokeStyle = GM.Pc.Cur.color;
      Page.ctx.lineWidth = 2;
      Page.ctx.strokeRect(drawL, drawT, uDrawSize, uDrawSize);
      Page.ctx.shadowBlur = 0;
      
      // Draw projection
      if (GM.IsAlive && GM.Pc.ProjY !== 0){
        var projL = drawL, projT = drawT + GM.Pc.ProjY * Page.unitSize;
        Page.ctx.fillStyle = GM.Pc.Cur.color;
        Page.ctx.globalAlpha = 0.2;
        Page.ctx.fillRect(projL, projT, uDrawSize, uDrawSize);
        Page.ctx.globalAlpha = 1;
        Page.ctx.strokeStyle = GM.Pc.Cur.color;
        Page.ctx.lineWidth = 1;
        Page.ctx.globalAlpha = 0.5;
        Page.ctx.strokeRect(projL, projT, uDrawSize, uDrawSize);
        Page.ctx.globalAlpha = 1;
      }
    }
  }
  
  if (!GM.IsAlive){
    DrawText("GAME OVER", '#00f7ff', '700', 'center', 
             Math.floor(Page.unitSize * 1.5), this.left + this.W/2, this.top + this.H/2.5);
  }
});

Page.UpcomingA = new DrawAreaObj(11, 1, 2, 2, function(){
  var uDrawSize = Math.floor(Page.unitSize / 2.5), pcA = GM.Pc.Upcoming[0];
  
  Page.ctx.fillStyle = '#0d1229';
  Page.ctx.fillRect(this.left, this.top, this.W, this.H);
  
  Page.ctx.strokeStyle = '#00f7ff';
  Page.ctx.lineWidth = 1;
  Page.ctx.globalAlpha = 0.3;
  Page.ctx.strokeRect(this.left, this.top, this.W, this.H);
  Page.ctx.globalAlpha = 1;
  
  if (pcA !== 0){
    Page.ctx.fillStyle = pcA.color;
    var totalL = 0, totalT = 0, countedL = [], countedT = [];
    
    for(var i = 0; i < pcA.UO.arr.length; i++){
      var curX = pcA.UO.arr[i].x, curY = pcA.UO.arr[i].y;
      if (countedL.indexOf(curX) < 0){ countedL.push(curX); totalL += curX; }
      if (countedT.indexOf(curY) < 0){ countedT.push(curY); totalT += curY; }
    }
    
    var avgL = uDrawSize * (totalL / countedL.length + 0.5),
        avgT = uDrawSize * (totalT / countedT.length + 0.5),
        offsetL = this.left + this.W/2,
        offsetT = this.top + this.H/2;
    
    for(var j = 0; j < pcA.UO.arr.length; j++){
      var drawL = Math.floor(offsetL - avgL + pcA.UO.arr[j].x * uDrawSize),
          drawT = Math.floor(offsetT - avgT + pcA.UO.arr[j].y * uDrawSize); 
      Page.ctx.fillRect(drawL, drawT, uDrawSize - 1, uDrawSize - 1);
    }
  }
});

var GM = {
  TimeCur: 0,
  TimeEvent: 0,
  TickRate: 0,
  IsAlive: false,
  Level: 0,
  PiecesRemaining: 0,
  ScoreHigh: 0,
  ScoreCur: 0,
  ScoreBonus: 0,
  DifficultFlag: 0,
  StaticUnits: [],
  GameTimer: 60,
  GameStartTime: 0,
  ScoreAnimTime: 0,
  
  Initialize: function(){
    this.Pc.Next = this.Pc.Cur = this.Pc.ProjY = 0;
    for(var i = 0; i < 10; i++){
      this.StaticUnits[i] = [];
      for(var j = 0; j < 20; j++){
        this.StaticUnits[i][j] = 0;
      }
    }
    this.TimeCur = this.TimeEvent = 0;
    this.TickRate = 500;
    this.PiecesRemaining = 10;
    this.Level = 1;
    this.ScoreCur = 0;
    this.GameTimer = 60;
    this.GameStartTime = new Date().getTime();
    this.ScoreAnimTime = 0;
    this.IsAlive = true;
    UpdateScore();
    UpdateGameTimer();
  },

  Update: function(){
    this.TimeCur = new Date().getTime();
    
    // Update countdown timer and difficulty
    var elapsedSeconds = Math.floor((this.TimeCur - this.GameStartTime) / 1000);
    this.GameTimer = Math.max(0, 60 - elapsedSeconds);
    
    // Increase difficulty as time passes (pieces fall faster)
    var baseTick = 500 - (elapsedSeconds * 3); // Speed increases by 3ms per second
    this.TickRate = Math.max(100, baseTick);
    
    if (this.TimeCur >= this.TimeEvent){
      if (GM.Pc.Cur === 0 && this.IsAlive){
        this.Pc.Generate();
      }
      else{
        this.Pc.DoGravity();
        this.Pc.ProjY = this.Pc.TryProject();
        Page.Game.IsDirty = true;
      }      
      this.RefreshTimer();
    }
    
    // Update timer display
    UpdateGameTimer();
  },
  
  RefreshTimer: function(){
    this.TimeEvent = new Date().getTime() + this.TickRate;
  },
  
  PieceSpawned: function(){
    this.PiecesRemaining--;
    if (this.PiecesRemaining <= 0){
      this.AdvanceLevel();
    }
  },
  
  AdvanceLevel: function(){
    this.Level++;
    this.TickRate = Math.floor(555 * Math.exp(this.Level / -10));
    this.PiecesRemaining = Math.floor((5000 / this.TickRate));
  },
  
  CheckUnits: function(checkRowsRaw){
    var scoreMult = 0, pieceScore = 0, checkRows = [];
    
    for(var a = 0; a < 20; a++){
      if (checkRowsRaw.indexOf(a) >= 0) checkRows.push(a);
    }
    
    for(var i = 0; i < checkRows.length; i++){
      var hasGap = false, checkIndex = checkRows[i]; 
      for(var j = 0; j < GM.StaticUnits.length; j++){
        if (GM.StaticUnits[j][checkIndex] === 0){ hasGap = true; break; }
      }
      
      if (hasGap === false){
        for(var k = 0; k < GM.StaticUnits.length; k++){
          GM.StaticUnits[k].splice(checkIndex, 1);
          GM.StaticUnits[k].unshift(0);          
        }
        pieceScore += 100 + 200 * scoreMult;
        if (scoreMult > 2) pieceScore += 100;
        scoreMult++;
      }
    }
    
    if(this.DifficultFlag === 1){
      pieceScore = Math.floor(pieceScore * 1.5);
      this.DifficultFlag = 0;
    }
    
    if (pieceScore > 0){      
      this.ScoreCur += pieceScore;
      this.ScoreAnimTime = 300; // Trigger animation for 300ms
      UpdateScore();
      this.ScoreBonus = 0;
      if (scoreMult > 3) this.DifficultFlag = 1;
    }
  },
  
  GameOver: function(){
    Page.Game.IsDirty = true;
    if (this.ScoreCur > this.ScoreHigh){
      this.ScoreHigh = this.ScoreCur;
    }
    this.IsAlive = false;
  }
};

GM.PcObj = function(color, name, rotCount, units){  
  this.x = 5;
  this.y = 0;
  this.color = color;
  this.name = name;
  this.UO = {};

  this.Rotate = function(){
    this.UO = this.UO.nextUO;
  };

  this.SetUO = function(rotCount, units){    
    var linkedListUO = [];
    linkedListUO[0] = { nextUO: 0, arr:[] };
    linkedListUO[0].arr = units;

    for(var i = 0; i < rotCount; i++){
      var nextI = (i + 1 < rotCount) ? i + 1 : 0;
      linkedListUO[i] = { nextUO: 0, arr:[]};
      if (i > 0) linkedListUO[i-1].nextUO = linkedListUO[i];

      for(var j = 0; j < units.length; j++){
        var unX, unY;
        if (i === 0){
          unX = units[j].x;
          unY = units[j].y;
        }
        else{
          unX = linkedListUO[i-1].arr[j].y * -1;
          unY = linkedListUO[i-1].arr[j].x;  
        }
        linkedListUO[i].arr[j] = { x: unX, y: unY };        
      }      
    }
    
    linkedListUO[rotCount - 1].nextUO = linkedListUO[0];
    this.UO = linkedListUO[0];
  };
  this.SetUO(rotCount, units);
};

// BURGER INGREDIENT PIECES - Cyberpunk themed
GM.Bun = function(){
  return new GM.PcObj('#D4A574', 'Bun', 2,                
                      [{x:-2,y: 0}, {x:-1,y: 0}, {x: 0,y: 0}, {x: 1,y: 0}]);
};

GM.Lettuce = function(){
  return new GM.PcObj('#00ff00', 'Lettuce', 1,  
                      [{x:-1,y: 0}, {x: 0,y: 0}, {x:-1,y: 1}, {x: 0,y: 1}]);
};

GM.Cheese = function(){ 
  return new GM.PcObj('#FFD700', 'Cheese', 2, 
                      [{x: 0,y: 0}, {x: 1,y: 0}, {x:-1,y: 1}, {x: 0,y: 1}]);
};

GM.Patty = function(){ 
  return new GM.PcObj('#8B4513', 'Patty', 2,
                      [{x:-1,y: 0}, {x: 0,y: 0}, {x: 0,y: 1}, {x: 1,y: 1}]);
};

GM.Tomato = function(){
  return new GM.PcObj('#FF6347', 'Tomato', 4,
                      [{x:-1,y: 0}, {x: 0,y: 0}, {x: 1,y: 0}, {x:-1,y:-1}]);
};

GM.Sauce = function(){
  return new GM.PcObj('#FF1493', 'Sauce', 4,
                      [{x:-1,y: 0}, {x: 0,y: 0}, {x: 1,y: 0}, {x: 1,y:-1}]);
};

GM.Avocado = function(){
  return new GM.PcObj('#00f7ff', 'Avocado', 4,
                      [{x:-1,y: 0}, {x: 0,y: 0}, {x: 1,y: 0}, {x: 0,y:-1}]);
};

GM.Pc = {
  Cur: 0,
  ProjY: 0,
  Upcoming: [0, 0, 0],
  
  Generate: function(){
    this.Cur = this.Upcoming[0];
    this.Upcoming[0] = this.Upcoming[1];
    this.Upcoming[1] = this.Upcoming[2];
           
    if (this.Cur !== 0){
      var spawnCollisions = this.CheckCollisions(0,0,0);
      if (spawnCollisions > 0){
        GM.GameOver();
        this.Freeze();
      }
    }
    
    if (GM.IsAlive !== 0){
      var randInt = Math.floor(Math.random() * 7);
      switch(randInt){
        case 0: this.Upcoming[2] = GM.Bun(); break;
        case 1: this.Upcoming[2] = GM.Lettuce(); break;
        case 2: this.Upcoming[2] = GM.Cheese(); break;
        case 3: this.Upcoming[2] = GM.Patty(); break; 
        case 4: this.Upcoming[2] = GM.Tomato(); break;
        case 5: this.Upcoming[2] = GM.Sauce(); break;
        case 6: this.Upcoming[2] = GM.Avocado(); break;
        default: break;      
      }

      if (this.Cur !== 0){
        GM.PieceSpawned();
        Page.Game.IsDirty = true;
      }
      Page.UpcomingA.IsDirty = true;
    }
  },
  
  Freeze: function(){
    if (GM.IsAlive){
      var affectedRows = [];    
      for(var i = 0; i < this.Cur.UO.arr.length; i++){
        var staticX = this.Cur.x + this.Cur.UO.arr[i].x,
            staticY = this.Cur.y + this.Cur.UO.arr[i].y;
        if (staticY >= 0 && staticY <= GM.StaticUnits[0].length){
          GM.StaticUnits[staticX][staticY] = this.Cur.color;
        }
        if (affectedRows.indexOf(staticY) < 0){
          affectedRows.push(staticY);
        }
      }
      GM.CheckUnits(affectedRows);
      this.Generate();
    }
  },
  
  DoGravity: function(){    
    if (this.Cur !== 0){
      var collisions = this.CheckCollisions(0, 0, 1);
      if (collisions === 0){
        this.Cur.y++;
      }
      else{
        this.Freeze();
      }
    }
    GM.RefreshTimer();
  },
  
  TryRotate: function(){
    if (this.Cur !== 0){    
      var collisions = this.CheckCollisions(1, 0, 0);
      if (collisions === 0){
        this.Cur.Rotate();
        return true;
      }
    }
    return false;
  },
  
  TryMove: function(moveX, moveY){    
    if (this.Cur !== 0){
      var collisions = this.CheckCollisions(0, moveX, moveY);
      if (collisions === 0){
        this.Cur.x += moveX;
        this.Cur.y += moveY;
        if (moveY > 0){
          GM.RefreshTimer();
        }
        return true;
      }
    }
    return false;
  },
  
  TryDrop: function(){ 
    var squaresDropped = 0;
    if (this.Cur !== 0){
      while(this.TryMove(0, 1) === true && squaresDropped < 22){
        squaresDropped++;
      }      
    }
    if (squaresDropped > 0){
      this.Freeze();
      return true;
    }
    else{
      return false;
    }
  },
  
  TryProject: function(){
    var squaresDropped = 0;
    if (this.Cur !== 0){
      while(this.CheckCollisions(0, 0, squaresDropped) === 0 && squaresDropped < 22){
        squaresDropped++;
      }
    }
    return squaresDropped - 1;    
  },
      
  CheckCollisions: function(doRot, offsetX, offsetY){
    var unitArr, collisionCount = 0;    
    if (doRot === 1){
      unitArr = this.Cur.UO.nextUO.arr;
    }
    else{
      unitArr = this.Cur.UO.arr;
    }

    for(var i = 0; i < unitArr.length; i++){
      var testX = this.Cur.x + unitArr[i].x + offsetX,
          testY = this.Cur.y + unitArr[i].y + offsetY,
          limitX = GM.StaticUnits.length,
          limitY = GM.StaticUnits[0].length;
      
      if (testX < 0 || testX >= limitX || testY >= limitY){
        return -1;
      }      
      else if (testY > 0){
        if (GM.StaticUnits[testX][testY] !== 0){
          collisionCount++;
        }
      }
    }    
    return collisionCount;
  }
};

document.addEventListener('keydown', function(evt){
  var key = event.keyCode || event.which;

  if (GM.IsAlive){
    switch(key){
      case 38: case 87: // Up/W = rotate     
        evt.preventDefault();
        Page.Game.IsDirty = GM.Pc.TryRotate(); 
        break;
      case 37: case 65: // Left/A = move left
        evt.preventDefault();
        Page.Game.IsDirty = GM.Pc.TryMove(-1, 0);
        break;
      case 39: case 68: // Right/D = move right
        evt.preventDefault();
        Page.Game.IsDirty = GM.Pc.TryMove(1, 0);
        break;
      case 40: case 83: // Down/S = move down
        evt.preventDefault();
        Page.Game.IsDirty = GM.Pc.TryMove(0, 1);
        break;
      case 32: // Space = drop
        evt.preventDefault();
        Page.Game.IsDirty = GM.Pc.TryDrop();
        break;
      default: break;
    }

    if (Page.Game.IsDirty){
      GM.Pc.ProjY = GM.Pc.TryProject();
    }
  }
  else{
    StartGame();
  }
}, false);

window.onresize = function(event) {
  Page.WindowChanged();
};

function DrawText(text, color, weight, alignment, size, left, top){  
  Page.ctx.font = weight + ' ' + size + 'px Poppins, sans-serif';
  Page.ctx.textAlign = alignment;
  Page.ctx.fillStyle = color;
  Page.ctx.fillText(text, left, top);  
}

function UpdateScore(){
  var scoreDisplay = document.getElementById('score');
  if(scoreDisplay) {
    scoreDisplay.textContent = GM.ScoreCur;
    scoreDisplay.classList.remove('score-pop');
    void scoreDisplay.offsetWidth; // Trigger reflow to restart animation
    scoreDisplay.classList.add('score-pop');
  }
}

function UpdateGameTimer(){
  var timerDisplay = document.getElementById('time');
  if(timerDisplay) timerDisplay.textContent = GM.GameTimer;
}

function StartGame(){
  Page.Initialize();
  GM.Initialize();
}

// Set up button listener - only start when button is clicked
document.addEventListener('DOMContentLoaded', function(){
  var startBtn = document.getElementById('startBtn');
  if(startBtn){
    startBtn.addEventListener('click', StartGame);
  }
});

// Check if page is already loaded and set up button listener
if(document.readyState !== 'loading'){
  var startBtn = document.getElementById('startBtn');
  if(startBtn){
    startBtn.addEventListener('click', StartGame);
  }
}

function GameLoop() {  
  Page.Update();
  if (GM.IsAlive){
    GM.Update();
  }
  window.requestAnimationFrame(GameLoop);
}

GameLoop();
