// --- 1. Game Data (Recipes and Ingredients) ---
const recipes = [
    {
        name: "Pizza 🍕",
        id: "pizza",
        imageClass: "pizza", 
        ingredients: ["dough", "tomato sauce", "cheese", "pepperoni", "oregano", "mushroom"]
    },
    {
        name: "Bread 🍞",
        id: "bread",
        imageClass: "bread",
        ingredients: ["flour", "water", "yeast", "salt", "sugar", "butter"]
    },
    {
        name: "Burger 🍔",
        id: "burger",
        imageClass: "burger",
        ingredients: ["bun", "meat", "cheese slice", "lettuce", "tomato", "sauce"]
    },
    {
        name: "Salad 🥗",
        id: "salad",
        imageClass: "salad",
        ingredients: ["lettuce", "cherry tomato", "cucumber", "onion", "olive oil", "salt"]
    }
];

// --- 2. Global State Variables ---
let selectedRecipe = null;
let currentIngredients = []; 
let correctCount = 0;
let gameTimer = 30; // Set to 35 seconds
let prepTimer = 3;  // Countdown duration
let gameTimerInterval = null;
let prepTimerInterval = null;
let isGameActive = false;

// --- 3. DOM Elements ---
const menuScreen = document.getElementById('menuScreen');
const countdownScreen = document.getElementById('countdownScreen'); 
const gameScreen = document.getElementById('gameScreen');
const resultScreen = document.getElementById('resultScreen');
const startButton = document.getElementById('startButton'); 

const countdownDisplay = document.getElementById('countdownDisplay');
const prepRecipeTitle = document.getElementById('prepRecipeTitle');
const prepRecipeImage = document.getElementById('prepRecipeImage');

const timerBox = document.querySelector('.timer-box'); 
const timerDisplay = document.getElementById('timerDisplay');
const recipeTitle = document.getElementById('recipeTitle');
const correctCountDisplay = document.getElementById('correctCount');
const ingredientListDiv = document.getElementById('ingredientList');
const typingInput = document.getElementById('typingInput');

const resultTitle = document.getElementById('resultTitle');
const finalCorrectCountDisplay = document.getElementById('finalCorrectCount');
const resultMessage = document.getElementById('resultMessage');
const playAgainBtn = document.getElementById('playAgainBtn');

// --- 4. Main Game Logic Functions ---

/** Switch the active screen. */
function showScreen(screenToShow) {
    [menuScreen, countdownScreen, gameScreen, resultScreen].forEach(screen => {
        screen.classList.remove('active');
    });
    screenToShow.classList.add('active');
}

/** Selects a recipe randomly. */
function getRandomRecipe() {
    const randomIndex = Math.floor(Math.random() * recipes.length);
    return recipes[randomIndex];
}

/** Starts the 3-second preparation countdown. */
function startPreparation() {
    // 1. Select recipe randomly
    selectedRecipe = getRandomRecipe(); 
    
    // 2. Set UI Countdown Screen
    prepTimer = 3;
    countdownDisplay.textContent = prepTimer;
    prepRecipeTitle.textContent = selectedRecipe.name;
    prepRecipeImage.className = selectedRecipe.imageClass; 
    
    showScreen(countdownScreen);

    // 3. Start countdown
    if (prepTimerInterval) clearInterval(prepTimerInterval);
    prepTimerInterval = setInterval(() => {
        prepTimer--;
        countdownDisplay.textContent = prepTimer > 0 ? prepTimer : "GO!";

        if (prepTimer <= 0) {
            clearInterval(prepTimerInterval);
            startGameActive(); // Transition to active game after countdown
        }
    }, 1000);
}

/** Starts the active game (35 seconds). */
function startGameActive() {
    // 1. Reset game state
    currentIngredients = [...selectedRecipe.ingredients]; 
    correctCount = 0;
    gameTimer = 30; // Reset to 35 seconds
    isGameActive = true;
    timerBox.classList.remove('critical'); 

    // 2. Update Game Screen UI
    recipeTitle.textContent = selectedRecipe.name;
    correctCountDisplay.textContent = correctCount;
    typingInput.value = '';
    typingInput.disabled = false;
    typingInput.focus();

    // 3. Render ingredients
    renderIngredients(selectedRecipe.ingredients); 
    showScreen(gameScreen);
    startTimer();
}

/** Renders the list of required ingredients. */
function renderIngredients(allIngredients) {
    ingredientListDiv.innerHTML = allIngredients.map((ingredient) => {
        const isCorrect = !currentIngredients.includes(ingredient); 
        const className = isCorrect ? 'correct' : '';
        // Store the original ingredient name in data-ingredient for lookup
        return `<span class="bahan-item ${className}" data-ingredient="${ingredient.toLowerCase()}">${ingredient}</span>`;
    }).join('');
}

/** Activates and runs the game timer (35 seconds). */
function startTimer() {
    timerDisplay.textContent = gameTimer;
    if (gameTimerInterval) clearInterval(gameTimerInterval);

    gameTimerInterval = setInterval(() => {
        gameTimer--;
        timerDisplay.textContent = gameTimer;

        // Visual effect for the last 5 seconds (critical time)
        if (gameTimer <= 5) {
            timerBox.classList.add('critical'); 
        } 

        if (gameTimer <= 0) {
            clearInterval(gameTimerInterval);
            endGame(); // Time's up
        }
    }, 1000);
}

/** Processes the typing input from the player. */
function processInput() {
    if (!isGameActive) return;

    const input = typingInput.value.toLowerCase().trim();
    if (!input) {
        typingInput.value = '';
        return;
    }

    // Find the index of the ingredient in the list of NOT YET typed ingredients
    const index = currentIngredients.findIndex(ingredient => ingredient.toLowerCase() === input);

    if (index !== -1) {
        // Correct and not yet typed!
        correctCount++;
        correctCountDisplay.textContent = correctCount;

        // Remove the ingredient from the current list
        currentIngredients.splice(index, 1);
        
        // Apply visual effect to the list item
        const itemElement = ingredientListDiv.querySelector(`.bahan-item[data-ingredient="${input}"]`);
        if (itemElement) {
            itemElement.classList.add('correct');
        }

        // Check for Win condition
        if (currentIngredients.length === 0) {
            clearInterval(gameTimerInterval);
            endGame(true);
        }
    } else {
        // Incorrect or already typed. Provide error feedback
        typingInput.classList.add('error-pulse');
        setTimeout(() => typingInput.classList.remove('error-pulse'), 300);
    }

    typingInput.value = ''; // Reset input after Enter
}

/** Ends the game and displays the results. */
function endGame(isWin = false) {
    isGameActive = false;
    typingInput.disabled = true;
    clearInterval(gameTimerInterval);

    const totalIngredients = selectedRecipe.ingredients.length;

    // Determine Final Result
    if (correctCount === totalIngredients) {
        isWin = true; 
    }

    if (isWin) {
        resultTitle.textContent = "🏆 Perfect Recipe!";
        resultMessage.textContent = "All ingredients entered successfully! You are a fast chef!";
        resultMessage.className = 'message win';
    } else {
        resultTitle.textContent = "😔 Time's Up!";
        resultMessage.textContent = `Too bad, you only managed to enter ${correctCount} out of ${totalIngredients} ingredients. Try again!`;
        resultMessage.className = 'message lose';
    }

    finalCorrectCountDisplay.textContent = correctCount;
    showScreen(resultScreen);
}

// --- 5. Event Listeners ---

// Initialize menu on page load
document.addEventListener('DOMContentLoaded', () => {
    showScreen(menuScreen);
});

// Event for the "Start Game!" button
startButton.addEventListener('click', startPreparation);

// Event for typing input (when Enter is pressed)
typingInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        processInput();
    }
});

// Event for 'Play Again' button
playAgainBtn.addEventListener('click', () => {
    timerBox.classList.remove('critical'); // Ensure critical effect is gone
    showScreen(menuScreen);
});