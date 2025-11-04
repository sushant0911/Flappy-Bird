// Game configuration
const MOVE_SPEED = 3;
const GRAVITY = 0.25;
const FLAP_SPEED = -6.0;
const PIPE_GAP = 45;
const PIPE_SPAWN_RATE = 115;

// Game elements
const bird = document.querySelector('.bird');
const img = document.getElementById('bird-1');
const background = document.querySelector('.background').getBoundingClientRect();
const score_val = document.querySelector('.score_val');
const message = document.querySelector('.message');
const score_title = document.querySelector('.score_title');

// Sound effects
const sound_point = new Audio('sounds effect/point.mp3');
const sound_die = new Audio('sounds effect/die.mp3');

// Game state variables
let game_state = 'Start';
let bird_dy = 0;
let bird_props = null;
let current_score = 0;
// Flag to indicate countdown is in progress
let isCountingDown = false;

// Initialize game elements
function initGame() {
    bird.style.top = '40vh';
    bird_props = bird.getBoundingClientRect();
    bird_dy = 0;
    current_score = 0;
}

// Function to handle game over
function endGame() {
    game_state = 'End';
    message.innerHTML = 'Game Over'.fontcolor('red') + '<br>Press Space To Restart';
    message.classList.add('messageStyle');
    img.style.display = 'none';
    sound_die.play();
    
    // Clean up event listeners
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
}

// Initialize starting state
initGame();

// Set initial display state
img.style.display = 'none';
message.classList.add('messageStyle');

// Game start handler
document.addEventListener('keydown', (e) => {
    // If Space pressed while counting down, ignore and prevent page scroll
    if ((e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') && isCountingDown) {
        e.preventDefault && e.preventDefault();
        return;
    }

    // Start or restart the game when Space is pressed (robust checks for different browsers)
    // Do not start if a countdown is already in progress
    if ((e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar') && game_state != 'Play' && !isCountingDown){
        try {
            // Clean up any existing game elements
            document.querySelectorAll('.pipe_sprite').forEach((e) => {
                e.remove();
            });
            
            // Reset game state and bird position
            initGame();
            img.style.display = 'block';
            message.classList.remove('messageStyle');
            
                    // Prevent multiple countdowns
                    if (window.countdownInterval) {
                        clearInterval(window.countdownInterval);
                        window.countdownInterval = null;
                        isCountingDown = false;
                    }
            
            // Start countdown
            isCountingDown = true;
            let countdown = 3;
            message.innerHTML = countdown;
            message.classList.add('countdown');
            
            window.countdownInterval = setInterval(() => {
                try {
                    countdown--;
                    if (countdown > 0) {
                        message.innerHTML = countdown;
                    } else {
                        clearInterval(window.countdownInterval);
                        window.countdownInterval = null;
                        isCountingDown = false;
                        game_state = 'Play';
                        message.innerHTML = '';
                        message.classList.remove('countdown');
                        score_title.innerHTML = 'Score : ';
                        score_val.innerHTML = '0';
                        play();
                    }
                } catch (error) {
                    console.error('Error in countdown:', error);
                    clearInterval(window.countdownInterval);
                    window.countdownInterval = null;
                    isCountingDown = false;
                    message.innerHTML = 'Error occurred. Press Space to try again.';
                }
            }, 1000);
        } catch (error) {
            console.error('Error starting game:', error);
            message.innerHTML = 'Error occurred. Press Space to try again.';
            message.classList.add('messageStyle');
        }
    }
});

// Event handler functions
function handleKeyDown(e) {
    // Prevent page scroll when pressing Space
    if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault && e.preventDefault();
    }

    if (game_state === 'Play' && (e.key === 'ArrowUp' || e.code === 'Space' || e.key === ' ')){
        img.src = 'images/Bird-2.png';
        bird_dy = FLAP_SPEED;
    }
}

function handleKeyUp(e) {
    if(e.key === 'ArrowUp' || e.key === ' '){
        img.src = 'images/Bird.png';
    }
}

function play(){
    // Initialize game state
    initGame();
    
    // Set up event listeners
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    function move(){
        if(game_state != 'Play') return;

        let pipe_sprite = document.querySelectorAll('.pipe_sprite');
        pipe_sprite.forEach((element) => {
            let pipe_sprite_props = element.getBoundingClientRect();
            bird_props = bird.getBoundingClientRect();

            if(pipe_sprite_props.right <= 0){
                element.remove();
            }else{
                if(bird_props.left < pipe_sprite_props.left + pipe_sprite_props.width && 
                   bird_props.left + bird_props.width > pipe_sprite_props.left && 
                   bird_props.top < pipe_sprite_props.top + pipe_sprite_props.height && 
                   bird_props.top + bird_props.height > pipe_sprite_props.top){
                    endGame();
                    return;

                }else{
                    if(pipe_sprite_props.right < bird_props.left && 
                       pipe_sprite_props.right + MOVE_SPEED >= bird_props.left && 
                       element.increase_score == '1'){
                        current_score++;
                        score_val.innerHTML = current_score;
                        sound_point.play();
                    }
                    element.style.left = pipe_sprite_props.left - MOVE_SPEED + 'px';
                }
            }
        });
        requestAnimationFrame(move);
    }
    requestAnimationFrame(move);

    // Animation frame for gravity
    function apply_gravity(){
        if(game_state != 'Play') {
            // Clean up event listeners when game is not in play state
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('keyup', handleKeyUp);
            return;
        }

        // Update bird position
        bird_dy = bird_dy + GRAVITY;
        bird.style.top = bird_props.top + bird_dy + 'px';
        bird_props = bird.getBoundingClientRect();
        
        // Check if bird hits the boundaries
        if(bird_props.top <= 0 || bird_props.bottom >= background.bottom){
            endGame();
            return;
        }
        
        requestAnimationFrame(apply_gravity);
    }
    requestAnimationFrame(apply_gravity);

    let pipe_seperation = 0;

    function create_pipe(){
        if(game_state != 'Play') return;

        if(pipe_seperation > PIPE_SPAWN_RATE){
            pipe_seperation = 0;

            let pipe_posi = Math.floor(Math.random() * 43) + 8;
            let pipe_sprite_inv = document.createElement('div');
            pipe_sprite_inv.className = 'pipe_sprite';
            pipe_sprite_inv.style.top = pipe_posi - 70 + 'vh';
            pipe_sprite_inv.style.left = '100vw';

            document.body.appendChild(pipe_sprite_inv);
            let pipe_sprite = document.createElement('div');
            pipe_sprite.className = 'pipe_sprite';
            pipe_sprite.style.top = pipe_posi + PIPE_GAP + 'vh';
            pipe_sprite.style.left = '100vw';
            pipe_sprite.increase_score = '1';

            document.body.appendChild(pipe_sprite);
        }
        pipe_seperation++;
        requestAnimationFrame(create_pipe);
    }
    requestAnimationFrame(create_pipe);
}
