// Default flashcards
const defaultCards = [
    {
        question: "What is Python?",
        answer: "Python is a high-level, general-purpose programming language."
    },
    {
        question: "What is Artificial Intelligence?",
        answer: "AI is the field of developing systems that perform tasks requiring human-like intelligence."
    },
    {
        question: "What is a variable?",
        answer: "A variable is a name used to refer to a value."
    },
    {
        question: "What is HTML?",
        answer: "HTML stands for HyperText Markup Language."
    },
    {
        question: "What is Machine Learning?",
        answer: "Machine learning is a branch of AI that learns patterns from data."
    },
    {
        question: "What is Data Science?",
        answer: "Data Science is the process of extracting useful insights from data."
    },
    {
        question: "What is CSS?",
        answer: "CSS stands for Cascading Style Sheets and is used to style web pages."
    },
    {
        question: "What is JavaScript?",
        answer: "JavaScript is a programming language used to add interactivity to web applications."
    },
    {
        question: "What is a list in Python?",
        answer: "A list is an ordered, mutable collection of elements."
    },
    {
        question: "What is a database?",
        answer: "A database is an organized collection of data."
    }
];

const storageKey = "flashlearn_cards_v1";
const $ = id => document.getElementById(id);

// Load saved flashcards
function loadCards() {
    try {
        const saved = localStorage.getItem(storageKey);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed) &&
                parsed.every(card =>
                    card &&
                    typeof card.question === "string" &&
                    typeof card.answer === "string"
                )) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Unable to load flashcards:", error);
    }

    return defaultCards.map(card => ({ ...card }));
}

let cards = loadCards();
let currentIndex = 0;
let showingAnswer = false;
let editing = false;
let toastTimer;

const flashcard = $("flashcard");
const dialog = $("cardDialog");
const deleteDialog = $("deleteDialog");
const form = $("cardForm");

// Save flashcards in local storage
function saveCards() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(cards));
        return true;
    } catch (error) {
        alert("Browser storage is unavailable. Changes may not persist.");
        return false;
    }
}

// Notification
function showToast(message) {
    clearTimeout(toastTimer);
    $("toast").textContent = message;
    $("toast").classList.add("visible");

    toastTimer = setTimeout(() => {
        $("toast").classList.remove("visible");
    }, 2200);
}

// Display current flashcard
function displayCard() {
    const hasCards = cards.length > 0;

    $("showAnswer").disabled = !hasCards;
    $("editCard").disabled = !hasCards;
    $("deleteCard").disabled = !hasCards;

    $("previous").disabled = !hasCards || currentIndex === 0;
    $("next").disabled =
        !hasCards || currentIndex === cards.length - 1;

    if (!hasCards) {
        $("cardLabel").textContent = "EMPTY DECK";
        $("cardContent").textContent =
            "Your deck is empty. Add a flashcard to start.";
        $("cardCount").textContent = "Card 0 of 0";
        $("percent").textContent = "0%";
        $("progressBar").style.width = "0%";
        $("showAnswer").textContent = "Show Answer";
        flashcard.classList.remove("answer");
        return;
    }

    const card = cards[currentIndex];

    $("cardLabel").textContent =
        showingAnswer ? "ANSWER" : "QUESTION";

    $("cardContent").textContent =
        showingAnswer ? card.answer : card.question;

    $("showAnswer").textContent =
        showingAnswer ? "Show Question" : "Show Answer";

    flashcard.classList.toggle("answer", showingAnswer);

    $("cardCount").textContent =
        `Card ${currentIndex + 1} of ${cards.length}`;

    const percentage = Math.round(
        ((currentIndex + 1) / cards.length) * 100
    );

    $("percent").textContent = `${percentage}%`;
    $("progressBar").style.width = `${percentage}%`;

    flashcard.classList.remove("flip");
    void flashcard.offsetWidth;
    flashcard.classList.add("flip");
}

// Show Answer button
$("showAnswer").addEventListener("click", () => {
    if (!cards.length) return;

    showingAnswer = !showingAnswer;
    displayCard();
});

// Next card
$("next").addEventListener("click", () => {
    if (currentIndex < cards.length - 1) {
        currentIndex++;
        showingAnswer = false;
        displayCard();
    }
});

// Previous card
$("previous").addEventListener("click", () => {
    if (currentIndex > 0) {
        currentIndex--;
        showingAnswer = false;
        displayCard();
    }
});

// Add flashcard
$("addCard").addEventListener("click", () => {
    editing = false;
    $("formTitle").textContent = "Add Flashcard";
    form.reset();
    dialog.showModal();
});

// Edit flashcard
$("editCard").addEventListener("click", () => {
    if (!cards.length) return;

    editing = true;
    $("formTitle").textContent = "Edit Flashcard";
    $("question").value = cards[currentIndex].question;
    $("answer").value = cards[currentIndex].answer;
    dialog.showModal();
});

// Save new or edited flashcard
form.addEventListener("submit", event => {
    event.preventDefault();

    const question = $("question").value.trim();
    const answer = $("answer").value.trim();

    if (!question || !answer) {
        alert("Please enter both a question and an answer.");
        return;
    }

    const card = { question, answer };

    if (editing) {
        cards[currentIndex] = card;
    } else {
        cards.push(card);
        currentIndex = cards.length - 1;
    }

    showingAnswer = false;
    const saved = saveCards();

    dialog.close();
    form.reset();
    displayCard();

    if (saved) {
        showToast(editing ? "Card updated!" : "Card added!");
    }
});

// Open delete confirmation
$("deleteCard").addEventListener("click", () => {
    if (cards.length) deleteDialog.showModal();
});

// Confirm deletion
$("confirmDelete").addEventListener("click", () => {
    if (!cards.length) return;

    cards.splice(currentIndex, 1);

    currentIndex = Math.max(
        0, Math.min(currentIndex, cards.length - 1)
    );

    showingAnswer = false;
    const saved = saveCards();

    deleteDialog.close();
    displayCard();

    if (saved) showToast("Card deleted!");
});

// Cancel buttons
$("cancel").addEventListener("click", () => {
    dialog.close();
    form.reset();
});

$("cancelDelete").addEventListener("click", () => {
    deleteDialog.close();
});

// Keyboard navigation
document.addEventListener("keydown", event => {
    if (dialog.open || deleteDialog.open || !cards.length) return;

    if (event.key === "ArrowRight") {
        $("next").click();
    }

    if (event.key === "ArrowLeft") {
        $("previous").click();
    }
});

// Initial display
displayCard();