
const quizQuestions = [
    {
        question: "Названием какого милого существа я люблю тебя называть?",
        answers: ["Кися", "Буся", "Кошечка", "Котеночек"],
        correct: [0]
    },
    {
        question: "Названием какой сладостью я люблю тебя называть?",
        answers: ["Зефирка", "Печенька", "Конфетка", "Булочка"],
        correct: [0]
    },
    {
        question: "Сколько раз я говорил фразу «Птички поют, я тебе видео снимаю», когда я был в Корее?",
        answers: ["Один", "Два", "Три", "Четыре"],
        correct: [1]
    },
    {
        question: "Из-за чего мы с тобой не смогли продолжать наше общение в 2024 году, когда мы впервые познакомились?",
        answers: ["Я был стрёмный", "Я вёл себя как псих", "Из-за твоего возраста", "Всё вместе"],
        correct: [2]
    },
    {
        question: "Сколько всего фильмов мы посмотрели вместе?",
        answers: ["2", "3", "4"],
        correct: [1]
    },
    {
        question: "Куда я направлялся в тот самый день, когда записал тебе свой первый кружок?",
        answers: ["В зал", "В стоматологию", "В магазин", "По делам"],
        correct: [1]
    },
    {
        question: "Что такое мукбанг?",
        answers: ["Заклинание", "Тренд", "Больные фантазии Тимура", "Всё вышеперечисленное"],
        correct: [3]
    },
    {
        question: "Ты меня любишь?",
        answers: ["Да", "Да", "Да", "Всё вышеперечисленное"],
        correct: [0, 1, 2, 3]
    }
];

const quizStyles = `
#quiz-area {
    width: 100%;
}

.love-quiz {
    max-width: 850px;
    margin: 0 auto;
    padding: 20px 0 50px;
    color: #51466f;
}

.love-quiz-card {
    position: relative;
    overflow: hidden;
    padding: 48px 42px;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 30px;
    background: linear-gradient(145deg, rgba(255,255,255,.88), rgba(246,239,255,.88));
    box-shadow: 0 20px 60px rgba(111,85,160,.13);
    text-align: center;
    backdrop-filter: blur(16px);
}

.love-quiz-card::before,
.love-quiz-card::after {
    content: "✦";
    position: absolute;
    color: #c5a9ef;
    font-size: 30px;
    opacity: .55;
}

.love-quiz-card::before {
    top: 22px;
    left: 25px;
}

.love-quiz-card::after {
    right: 25px;
    bottom: 22px;
}

.love-quiz-eyebrow {
    margin-bottom: 14px;
    color: #a18acb;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
}

.love-quiz-title {
    margin: 0 auto 16px;
    color: #66518c;
    font-family: inherit;
    font-size: clamp(26px, 5vw, 38px);
    line-height: 1.25;
}

.love-quiz-description {
    max-width: 540px;
    margin: 0 auto 28px;
    color: #817595;
    font-size: 16px;
    line-height: 1.8;
}

.love-quiz-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 52px;
    padding: 14px 30px;
    border: 0;
    border-radius: 50px;
    background: linear-gradient(110deg, #b99ce9, #e5a9d0);
    box-shadow: 0 8px 22px rgba(172,137,210,.27);
    color: white;
    font-family: inherit;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: transform .25s ease, box-shadow .25s ease;
}

.love-quiz-button:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 28px rgba(172,137,210,.36);
}

.love-quiz-button:disabled {
    opacity: .45;
    cursor: not-allowed;
    transform: none;
}

.love-quiz-progress-info {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 12px;
    color: #8d7da8;
    font-size: 13px;
    font-weight: 700;
}

.love-quiz-progress {
    height: 9px;
    margin-bottom: 32px;
    overflow: hidden;
    border-radius: 20px;
    background: #eee6f7;
}

.love-quiz-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #b69ae8, #e7a9d0);
    transition: width .4s ease;
}

.love-quiz-question {
    min-height: 100px;
    margin: 0 0 25px;
    color: #62517f;
    font-size: clamp(21px, 4vw, 28px);
    line-height: 1.45;
}

.love-quiz-answers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 13px;
    margin-bottom: 26px;
}

.love-quiz-answer {
    min-height: 62px;
    padding: 15px 18px;
    border: 1px solid #e7dcf2;
    border-radius: 17px;
    background: rgba(255,255,255,.75);
    color: #76658f;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all .2s ease;
}

.love-quiz-answer:hover {
    border-color: #c5a9e8;
    background: #f8f2ff;
    transform: translateY(-2px);
}

.love-quiz-answer.selected {
    border-color: #b99be5;
    background: linear-gradient(110deg, #eee4ff, #fce9f5);
    color: #674f8d;
    box-shadow: 0 5px 15px rgba(172,137,210,.13);
}

.love-quiz-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
}

.love-quiz-result-emoji {
    margin-bottom: 16px;
    font-size: 54px;
}

.love-quiz-score {
    margin: 20px 0;
    color: #9b80c4;
    font-size: 42px;
    font-weight: 800;
}

.love-quiz-result-message {
    max-width: 570px;
    margin: 0 auto 28px;
    color: #76658f;
    font-size: 19px;
    line-height: 1.7;
}

.love-quiz-note {
    margin-top: 20px;
    color: #a394b8;
    font-size: 13px;
}

.love-quiz-wrong {
    max-width: 600px;
    margin: 28px auto;
    padding: 24px;
    border: 1px solid #eadcf5;
    border-radius: 20px;
    background: rgba(247, 240, 255, .8);
    text-align: left;
}

.love-quiz-wrong h3 {
    margin: 0 0 18px;
    color: #765b9b;
    font-size: 20px;
    text-align: center;
}

.love-quiz-wrong ol {
    padding-left: 24px;
    color: #76658f;
}

.love-quiz-wrong li {
    margin-bottom: 12px;
    padding-left: 5px;
    line-height: 1.6;
}

.love-quiz-wrong p {
    margin: 18px 0 0;
    color: #a18acb;
    font-size: 14px;
    text-align: center;
}

.love-quiz-perfect {
    max-width: 500px;
    margin: 25px auto;
    padding: 18px;
    border: 1px solid #e5d8f5;
    border-radius: 18px;
    background: #f8f1ff;
    color: #795d9e;
    line-height: 1.6;
}

.love-quiz-screen {
    animation: loveQuizAppear .45s ease both;
}

@keyframes loveQuizAppear {
    from {
        opacity: 0;
        transform: translateY(14px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@media (max-width: 600px) {
    .love-quiz {
        padding: 10px 0 35px;
    }

    .love-quiz-card {
        padding: 38px 20px;
        border-radius: 23px;
    }

    .love-quiz-answers {
        grid-template-columns: 1fr;
        gap: 10px;
    }

    .love-quiz-answer {
        min-height: 56px;
    }

    .love-quiz-question {
        min-height: auto;
    }

    .love-quiz-description {
        font-size: 14px;
    }

    .love-quiz-wrong {
        padding: 20px 16px;
    }
}
`;

const quizStyleElement = document.createElement("style");
quizStyleElement.textContent = quizStyles;
document.head.appendChild(quizStyleElement);

const quizArea = document.getElementById("quiz-area");

if (quizArea) {
    let currentQuestion = 0;
    let selectedAnswer = null;
    let correctAnswers = 0;
    let wrongQuestions = [];

    function renderQuizIntro() {
        quizArea.innerHTML = `
            <div class="love-quiz love-quiz-screen">
                <div class="love-quiz-card">
                    <div class="love-quiz-eyebrow">Маленькое испытание для любимой</div>
                    <h2 class="love-quiz-title">Ну что, малышка, проверим твои знания? ♡</h2>
                    <p class="love-quiz-description">
                        Впереди тебя ждут 8 вопросов о нас, наших моментах и маленьких секретах.
                        Посмотрим, насколько хорошо ты знаешь моменты из нашей истории!
                    </p>
                    <button class="love-quiz-button" id="quiz-start">Начать тест ♡</button>
                
                </div>
            </div>
        `;

        document.getElementById("quiz-start").addEventListener("click", () => {
            currentQuestion = 0;
            correctAnswers = 0;
            wrongQuestions = [];
            renderQuestion();
        });
    }

    function renderQuestion() {
        selectedAnswer = null;

        const question = quizQuestions[currentQuestion];
        const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

        quizArea.innerHTML = `
            <div class="love-quiz love-quiz-screen">
                <div class="love-quiz-card">
                    <div class="love-quiz-progress-info">
                        <span>ВОПРОС ${currentQuestion + 1} ИЗ ${quizQuestions.length}</span>
                        <span>${Math.round(progress)}%</span>
                    </div>
                    <div class="love-quiz-progress">
                        <div class="love-quiz-progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <h2 class="love-quiz-question">${question.question}</h2>
                    <div class="love-quiz-answers">
                        ${question.answers.map((answer, index) => `
                            <button class="love-quiz-answer" data-answer="${index}">
                                ${answer}
                            </button>
                        `).join("")}
                    </div>
                    <div class="love-quiz-actions">
                        <button class="love-quiz-button" id="quiz-next" disabled>
                            ${currentQuestion === quizQuestions.length - 1 ? "Узнать результат ♡" : "Следующий вопрос →"}
                        </button>
                    </div>
                </div>
            </div>
        `;

        quizArea.querySelectorAll(".love-quiz-answer").forEach(button => {
            button.addEventListener("click", () => {
                selectedAnswer = Number(button.dataset.answer);

                quizArea.querySelectorAll(".love-quiz-answer").forEach(answerButton => {
                    answerButton.classList.remove("selected");
                });

                button.classList.add("selected");
                document.getElementById("quiz-next").disabled = false;
            });
        });

        document.getElementById("quiz-next").addEventListener("click", () => {
            if (selectedAnswer === null) return;

            if (question.correct.includes(selectedAnswer)) {
                correctAnswers++;
            } else {
                wrongQuestions.push(question.question);
            }

            currentQuestion++;

            if (currentQuestion < quizQuestions.length) {
                renderQuestion();
            } else {
                renderResult();
            }
        });
    }

    function renderResult() {
        let message;
        let emoji;

        if (correctAnswers === 8) {
            message = "Ничего себе, какая ты у меня умничка, любимая. Ты ответила на всё!";
            emoji = "🏆";
        } else if (correctAnswers >= 6) {
            message = "Ничего себе, какая ты у меня умничка, любимая. Ты ответила почти на всё!";
            emoji = "🥰";
        } else if (correctAnswers === 5) {
            message = "Атятя, милая моя, неплохо, неплохо";
            emoji = "💕";
        } else {
            message = "Ну как так, любимая? 😢";
            emoji = "🥺";
        }

        const wrongQuestionsMarkup = wrongQuestions.length > 0
            ? `
                <div class="love-quiz-wrong">
                    <h3>Над чем стоит подумать? ♡</h3>
                    <ol>
                        ${wrongQuestions.map(question => `<li>${question}</li>`).join("")}
                    </ol>
                    <p>Попробуй запомнить эти маленькие моменты ❤️</p>
                </div>
            `
            : `
                <div class="love-quiz-perfect">
                    Все ответы правильные! Молодчина! ❤️
                </div>
            `;

quizArea.innerHTML = `
    <div class="love-quiz love-quiz-screen">
        <div class="love-quiz-card">
            <div class="love-quiz-result-emoji">${emoji}</div>
            <div class="love-quiz-eyebrow">Результат</div>
            <h2 class="love-quiz-title">Тест завершён!</h2>
            <div class="love-quiz-score">${correctAnswers} из 8</div>
            <p class="love-quiz-result-message">${message}</p>
            ${wrongQuestionsMarkup}
            <div class="love-quiz-actions">
                <button class="love-quiz-button" id="quiz-restart">Пройти ещё раз ♡</button>
                <img src="photos/bubu_dance.gif" alt="Бубу танцует" class="love-quiz-dance">
            </div>
            ${correctAnswers <= 4 ? '<div class="love-quiz-note">В любом случае ты моя самая любимая девочка ❤️</div>' : ''}
        </div>
    </div>
`;

        document.getElementById("quiz-restart").addEventListener("click", () => {
            currentQuestion = 0;
            correctAnswers = 0;
            wrongQuestions = [];
            renderQuestion();
        });
    }

    renderQuizIntro();
}
