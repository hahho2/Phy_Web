const questions = [
  {
    prompt: "What is the SI unit of force?",
    answers: ["Joule", "Newton", "Pascal", "Watt"],
    correctAnswer: "Newton",
  },
  {
    prompt: "Which quantity equals mass multiplied by acceleration?",
    answers: ["Power", "Force", "Momentum", "Voltage"],
    correctAnswer: "Force",
  },
  {
    prompt: "What is the acceleration due to gravity near Earth's surface?",
    answers: ["4.9 m/s²", "8.9 m/s²", "9.8 m/s²", "12.1 m/s²"],
    correctAnswer: "9.8 m/s²",
  },
  {
    prompt: "Which form of energy is stored in a stretched spring?",
    answers: [
      "Thermal energy",
      "Elastic potential energy",
      "Nuclear energy",
      "Radiant energy",
    ],
    correctAnswer: "Elastic potential energy",
  },
  {
    prompt: "What happens to an object's speed if kinetic energy increases and mass stays constant?",
    answers: [
      "The speed decreases",
      "The speed stays the same",
      "The speed increases",
      "The speed becomes zero",
    ],
    correctAnswer: "The speed increases",
  },
];

const progress = document.getElementById("progress");
const score = document.getElementById("score");
const questionText = document.getElementById("question-text");
const answerList = document.getElementById("answer-list");
const feedback = document.getElementById("feedback");
const submitButton = document.getElementById("submit-button");
const nextButton = document.getElementById("next-button");
const restartButton = document.getElementById("restart-button");

let currentIndex = 0;
let currentScore = 0;
let answered = false;

function setAnswerInputsDisabled(disabled) {
  answerList.querySelectorAll('input[name="answer"]').forEach((input) => {
    input.disabled = disabled;
  });
}

function renderQuestion() {
  const currentQuestion = questions[currentIndex];

  progress.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  score.textContent = `Score: ${currentScore}`;
  questionText.textContent = currentQuestion.prompt;
  feedback.textContent = "";
  answerList.innerHTML = "";
  submitButton.disabled = false;
  submitButton.hidden = false;
  nextButton.hidden = true;
  restartButton.hidden = true;
  answered = false;

  currentQuestion.answers.forEach((answer, index) => {
    const label = document.createElement("label");
    label.className = "answer-option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = answer;
    input.id = `answer-${index}`;

    const text = document.createElement("span");
    text.textContent = answer;

    label.append(input, text);
    answerList.append(label);
  });

  setAnswerInputsDisabled(false);
}

function getSelectedAnswer() {
  const selected = answerList.querySelector('input[name="answer"]:checked');
  return selected ? selected.value : null;
}

function submitAnswer() {
  if (answered) {
    return;
  }

  const selectedAnswer = getSelectedAnswer();
  if (!selectedAnswer) {
    feedback.textContent = "Please select an answer before submitting.";
    return;
  }

  const isCorrect = selectedAnswer === questions[currentIndex].correctAnswer;
  if (isCorrect) {
    currentScore += 1;
    score.textContent = `Score: ${currentScore}`;
    feedback.textContent = "Correct!";
  } else {
    feedback.textContent = `Incorrect. The correct answer is ${questions[currentIndex].correctAnswer}.`;
  }

  answered = true;
  submitButton.disabled = true;
  setAnswerInputsDisabled(true);

  if (currentIndex === questions.length - 1) {
    submitButton.hidden = true;
    nextButton.hidden = true;
    restartButton.hidden = false;
    feedback.textContent = `Quiz finished! Final score: ${currentScore} out of ${questions.length}.`;
    return;
  }

  nextButton.hidden = false;
}

function nextQuestion() {
  if (currentIndex < questions.length - 1) {
    currentIndex += 1;
    renderQuestion();
  }
}

function restartQuiz() {
  currentIndex = 0;
  currentScore = 0;
  renderQuestion();
}

submitButton.addEventListener("click", submitAnswer);
nextButton.addEventListener("click", nextQuestion);
restartButton.addEventListener("click", restartQuiz);

renderQuestion();
