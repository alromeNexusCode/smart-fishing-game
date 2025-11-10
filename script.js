// متغيرات اللعبة
let gameState = 'waiting'; // waiting, playing, ended
let score = 0;
let highScore = localStorage.getItem('fishingGameHighScore') || 0;
let timeLeft = 60;
let gameTimer = null;
let currentFish = null;
let fishCaught = 0;

// عناصر DOM
const startScreen = document.getElementById('startScreen');
const resultsModal = document.getElementById('resultsModal');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const gameArea = document.getElementById('gameArea');
const fishContainer = document.getElementById('fishContainer');
const timerElement = document.getElementById('timer');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('finalScore');
const bestScoreElement = document.getElementById('bestScore');
const fishCaughtElement = document.getElementById('fishCaught');
const resultTitle = document.getElementById('resultTitle');

// حالات السمكة المختلفة
const FISH_STATES = {
    CAUTIOUS: 'cautious',
    EXCITED: 'excited', 
    TEMPTED: 'tempted',
    HITTING: 'hitting',
    ESCAPE: 'escape',
    CAUGHT: 'caught'
};

// متغيرات السمكة
let currentFishState = FISH_STATES.CAUTIOUS;
let stateChangeTimer = null;
let clickWindowTimer = null;
let wasInClickWindow = false;

// التهيئة
document.addEventListener('DOMContentLoaded', function() {
    updateHighScore();
    setupEventListeners();
    createBubbles();
    spawnSmartFish();
});

// إعداد مستمعي الأحداث
function setupEventListeners() {
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    
    // مستمع لاختبار التوقيت الصحيح
    document.addEventListener('keydown', function(e) {
        if (gameState === 'playing' && (e.code === 'Space' || e.code === 'Enter')) {
            attemptCatch();
        }
    });
}

// بدء اللعبة
function startGame() {
    startScreen.classList.add('hidden');
    resultsModal.classList.add('hidden');
    gameState = 'playing';
    score = 0;
    fishCaught = 0;
    timeLeft = 60;
    
    updateScore();
    updateTimer();
    startGameTimer();
    
    // بداية دورات ذكية للسمكة
    setTimeout(() => {
        startSmartFishBehavior();
    }, 1000);
}

// إعادة بدء اللعبة
function restartGame() {
    resultsModal.classList.add('hidden');
    startGame();
}

// مؤقت اللعبة
function startGameTimer() {
    gameTimer = setInterval(() => {
        timeLeft--;
        updateTimer();
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// انتهاء اللعبة
function endGame() {
    gameState = 'ended';
    clearInterval(gameTimer);
    clearTimeout(stateChangeTimer);
    clearTimeout(clickWindowTimer);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('fishingGameHighScore', highScore);
        resultTitle.textContent = '🏆 أحسنت! هذا أفضل رقم قياسي جديد!';
    } else {
        resultTitle.textContent = 'انتهى الوقت!';
    }
    
    finalScoreElement.textContent = score;
    bestScoreElement.textContent = highScore;
    fishCaughtElement.textContent = fishCaught;
    
    resultsModal.classList.remove('hidden');
}

// تحديث النتائج
function updateScore() {
    scoreElement.textContent = score;
}

function updateTimer() {
    timerElement.textContent = timeLeft;
}

function updateHighScore() {
    highScoreElement.textContent = highScore;
}

// إنشاء الفقاعات
function createBubbles() {
    const bubblesContainer = document.getElementById('bubblesContainer');
    
    setInterval(() => {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.style.left = Math.random() * 100 + '%';
        bubble.style.width = bubble.style.height = (Math.random() * 20 + 10) + 'px';
        bubble.style.animationDelay = Math.random() * 2 + 's';
        bubblesContainer.appendChild(bubble);
        
        // إزالة الفقاعة بعد انتهاء الحركة
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
        }, 6000);
    }, 1000);
}

// إنشاء سمكة ذكية
function spawnSmartFish() {
    if (currentFish && currentFish.parentNode) {
        currentFish.parentNode.removeChild(currentFish);
    }
    
    const fish = document.createElement('div');
    fish.className = 'smart-fish fish-cautious';
    fish.style.left = '10%';
    fish.style.top = '50%';
    
    fish.innerHTML = `
        <div class="fish-body">
            <div class="fish-eye">
                <div class="fish-pupil"></div>
            </div>
        </div>
    `;
    
    // نقر على السمكة
    fish.addEventListener('click', function() {
        if (gameState === 'playing') {
            handleFishClick();
        }
    });
    
    fishContainer.appendChild(fish);
    currentFish = fish;
}

// سلوك السمكة الذكي
function startSmartFishBehavior() {
    if (gameState !== 'playing' || !currentFish) return;
    
    // تغيير الحالة بطريقة ذكية
    const states = [FISH_STATES.CAUTIOUS, FISH_STATES.EXCITED, FISH_STATES.TEMPTED];
    currentFishState = states[Math.floor(Math.random() * states.length)];
    
    // تحديث فئة السمكة
    currentFish.className = `smart-fish fish-${currentFishState}`;
    
    // تحديد وقت البقاء في هذه الحالة
    let stateDuration;
    switch (currentFishState) {
        case FISH_STATES.CAUTIOUS:
            stateDuration = Math.random() * 3000 + 2000; // 2-5 ثواني
            break;
        case FISH_STATES.EXCITED:
            stateDuration = Math.random() * 2000 + 1000; // 1-3 ثواني
            break;
        case FISH_STATES.TEMPTED:
            stateDuration = Math.random() * 1500 + 500; // 0.5-2 ثانية
            break;
    }
    
    // تحديد إذا كان هذا هو الوقت المناسب للنقر
    if (currentFishState === FISH_STATES.TEMPTED && Math.random() < 0.7) {
        wasInClickWindow = true;
        
        // نافذة قصيرة للنقر
        clickWindowTimer = setTimeout(() => {
            if (wasInClickWindow) {
                // انتهت النافذة - السمكة تهرب
                fishEscape();
                wasInClickWindow = false;
            }
        }, 800);
    } else {
        wasInClickWindow = false;
    }
    
    // الذهاب للحالة التالية
    stateChangeTimer = setTimeout(() => {
        startSmartFishBehavior();
    }, stateDuration);
}

// التعامل مع نقر السمكة
function handleFishClick() {
    if (!currentFish || wasInClickWindow === null) return;
    
    clearTimeout(clickWindowTimer);
    
    if (wasInClickWindow) {
        // نجح النقر!
        catchFish();
        wasInClickWindow = false;
    } else {
        // فشل - السمكة حذرة جداً
        showWarningMessage();
        wasInClickWindow = false;
    }
}

// محاولة الإمساك
function attemptCatch() {
    if (gameState === 'playing' && currentFish) {
        handleFishClick();
    }
}

// السمكة تهرب
function fishEscape() {
    if (!currentFish) return;
    
    currentFish.className = 'smart-fish fish-escape';
    wasInClickWindow = false;
    
    // إزالة السمكة وإعادة إنشائها
    setTimeout(() => {
        if (currentFish && currentFish.parentNode) {
            currentFish.parentNode.removeChild(currentFish);
        }
        setTimeout(() => {
            spawnSmartFish();
        }, 1000);
    }, 1000);
    
    // تقليل النقاط قليلاً
    score = Math.max(0, score - 10);
    updateScore();
    
    showMessage('🐟 السمكة ماهرة جداً!', 'warning');
}

// إمساك السمكة
function catchFish() {
    if (!currentFish) return;
    
    currentFish.className = 'smart-fish fish-caught';
    
    // حساب النقاط
    let points;
    switch (currentFishState) {
        case FISH_STATES.TEMPTED:
            points = 100; // نقاط عالية للإمساك في اللحظة المناسبة
            break;
        case FISH_STATES.EXCITED:
            points = 75;
            break;
        case FISH_STATES.CAUTIOUS:
            points = 50;
            break;
    }
    
    // نقاط إضافية للصبر
    if (wasInClickWindow) {
        points += 25;
    }
    
    score += points;
    fishCaught++;
    updateScore();
    
    // إظهار النقاط
    showPoints(points);
    
    // أصوات وتأثيرات
    showMessage(`🎉 أحسنت! +${points} نقطة`, 'success');
    
    // إزالة السمكة وإنشاء جديدة
    setTimeout(() => {
        if (currentFish && currentFish.parentNode) {
            currentFish.parentNode.removeChild(currentFish);
        }
        setTimeout(() => {
            spawnSmartFish();
        }, 500);
    }, 500);
}

// إظهار نقاط
function showPoints(points) {
    if (!currentFish) return;
    
    const pointsPopup = document.createElement('div');
    pointsPopup.className = 'points-popup';
    pointsPopup.textContent = `+${points}`;
    pointsPopup.style.left = currentFish.offsetLeft + 'px';
    pointsPopup.style.top = currentFish.offsetTop + 'px';
    
    fishContainer.appendChild(pointsPopup);
    
    setTimeout(() => {
        if (pointsPopup.parentNode) {
            pointsPopup.parentNode.removeChild(pointsPopup);
        }
    }, 1000);
}

// إظهار رسالة تحذير
function showWarningMessage() {
    const warnings = [
        '⚠️ سمكة حذرة!',
        '🧠 السمكة ذكية جداً!',
        '❌ فوت التوقيت!',
        '😤 السمكة تشك!'
    ];
    
    const warning = warnings[Math.floor(Math.random() * warnings.length)];
    showMessage(warning, 'warning');
}

// إظهار الرسائل
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${type === 'success' ? 'rgba(80, 200, 120, 0.9)' : 
                     type === 'warning' ? 'rgba(255, 165, 0, 0.9)' : 
                     'rgba(255, 255, 255, 0.9)'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        font-family: 'Baloo Bhaijaan 2', cursive;
        font-size: 20px;
        font-weight: 700;
        z-index: 2000;
        animation: messagePop 2s ease-out forwards;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
    `;
    
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 2000);
}

// تنظيف عند انتهاء اللعبة
function cleanup() {
    clearInterval(gameTimer);
    clearTimeout(stateChangeTimer);
    clearTimeout(clickWindowTimer);
    
    if (currentFish && currentFish.parentNode) {
        currentFish.parentNode.removeChild(currentFish);
    }
}

// إضافة أنيميشن الرسالة
const style = document.createElement('style');
style.textContent = `
    @keyframes messagePop {
        0% { 
            opacity: 0; 
            transform: translate(-50%, -50%) scale(0.5); 
        }
        20% { 
            opacity: 1; 
            transform: translate(-50%, -50%) scale(1.1); 
        }
        80% { 
            opacity: 1; 
            transform: translate(-50%, -50%) scale(1); 
        }
        100% { 
            opacity: 0; 
            transform: translate(-50%, -50%) scale(0.8); 
        }
    }
`;
document.head.appendChild(style);

// تنظيف عند إغلاق الصفحة
window.addEventListener('beforeunload', cleanup);

// إظهار التعليمات في البداية
setTimeout(() => {
    showMessage('🐟 اضغط على السمكة في الوقت المناسب!', 'success');
}, 2000);