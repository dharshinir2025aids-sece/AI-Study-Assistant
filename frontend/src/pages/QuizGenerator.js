import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./QuizGenerator.css";

function QuizGenerator() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        subject: "",
        notes: "",
        numberOfQuestions: 5
    });

    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleGenerate = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");
            setQuiz(null);
            setResult(null);

            const response = await API.post(
                "/quizzes/generate",
                {
                    ...formData,
                    numberOfQuestions: Number(formData.numberOfQuestions)
                }
            );

            const quizId = response.data.quiz._id;

            const quizResponse = await API.get(`/quizzes/${quizId}`);

            setQuiz(quizResponse.data.quiz);

            setAnswers(
                new Array(quizResponse.data.quiz.questions.length).fill("")
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate quiz. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerChange = (questionIndex, selectedAnswer) => {
        const updatedAnswers = [...answers];
        updatedAnswers[questionIndex] = selectedAnswer;
        setAnswers(updatedAnswers);
    };

    const handleSubmit = async () => {
        if (answers.some((answer) => !answer)) {
            setError("Please answer all questions before submitting.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await API.post(
                `/scores/submit/${quiz._id}`,
                { answers }
            );

            setResult(response.data.result);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit quiz."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleNewQuiz = () => {
        setQuiz(null);
        setAnswers([]);
        setResult(null);
        setError("");
    };

    return (
        <div className="quiz-page">

            <nav className="quiz-navbar">
                <div className="quiz-brand">
                    <span>✿</span> StudyBloom
                </div>

                <button onClick={() => navigate("/dashboard")}>
                    ← Dashboard
                </button>
            </nav>

            <main className="quiz-main">

                {!quiz && (
                    <>
                        <section className="quiz-welcome">
                            <div>
                                <span className="quiz-tag">
                                    LEARN • PRACTICE • GROW ✨
                                </span>

                                <h1>Let's test your knowledge! 🌷</h1>

                                <p>
                                    Turn your study notes into fun practice
                                    quizzes and discover how much you've learned.
                                </p>
                            </div>

                            <div className="quiz-welcome-icon">
                                📝
                            </div>
                        </section>

                        <section className="quiz-form-card">

                            <div className="quiz-form-heading">
                                <span>✨</span>
                                <div>
                                    <h2>Create Your Quiz</h2>
                                    <p>Fill in the details to get started.</p>
                                </div>
                            </div>

                            <form onSubmit={handleGenerate}>

                                <label>Quiz Title</label>

                                <input
                                    type="text"
                                    name="title"
                                    placeholder="Example: Python Basics"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Subject</label>

                                <input
                                    type="text"
                                    name="subject"
                                    placeholder="Example: Programming"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Study Notes</label>

                                <textarea
                                    name="notes"
                                    placeholder="Paste your study notes here..."
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="8"
                                    required
                                />

                                <label>Number of Questions</label>

                                <select
                                    name="numberOfQuestions"
                                    value={formData.numberOfQuestions}
                                    onChange={handleChange}
                                >
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                                        (number) => (
                                            <option key={number} value={number}>
                                                {number} Questions
                                            </option>
                                        )
                                    )}
                                </select>

                                <button
                                    type="submit"
                                    className="generate-quiz-button"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Creating your quiz..."
                                        : "✨ Generate My Quiz"}
                                </button>

                            </form>
                        </section>
                    </>
                )}

                {error && (
                    <div className="quiz-error">
                        ⚠️ {error}
                    </div>
                )}

                {quiz && !result && (
                    <section className="quiz-questions">

                        <div className="quiz-question-heading">
                            <span>📝</span>
                            <div>
                                <h2>{quiz.title}</h2>
                                <p>Subject: {quiz.subject}</p>
                            </div>
                        </div>

                        <div className="quiz-progress">
                            <span>
                                Answered: {answers.filter(Boolean).length} / {quiz.questions.length}
                            </span>
                            <div className="quiz-progress-track">
                                <div
                                    className="quiz-progress-fill"
                                    style={{
                                        width: `${(answers.filter(Boolean).length / quiz.questions.length) * 100}%`
                                    }}
                                />
                            </div>
                        </div>

                        {quiz.questions.map((question, index) => (

                            <div className="question-card" key={question._id || index}>

                                <span className="question-number">
                                    QUESTION {index + 1}
                                </span>

                                <h3>{question.question}</h3>

                                <div className="options-list">

                                    {question.options.map((option, optionIndex) => (

                                        <label
                                            key={optionIndex}
                                            className={`quiz-option ${
                                                answers[index] === option
                                                    ? "selected-option"
                                                    : ""
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name={`question-${index}`}
                                                value={option}
                                                checked={answers[index] === option}
                                                onChange={() =>
                                                    handleAnswerChange(index, option)
                                                }
                                            />

                                            <span>{option}</span>
                                        </label>

                                    ))}

                                </div>
                            </div>
                        ))}

                        <button
                            className="submit-quiz-button"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? "Submitting..." : "Submit My Answers →"}
                        </button>

                    </section>
                )}

                {result && (
                    <section className="quiz-result">

                        <div className="result-icon">🏆</div>

                        <span className="quiz-tag">
                            QUIZ COMPLETED
                        </span>

                        <h2>Well Done! 🎉</h2>

                        <p>You have completed your quiz.</p>

                        <div className="result-score">
                            <h3>
                                {result.correctAnswers} / {result.totalQuestions}
                            </h3>
                            <span>Correct Answers</span>
                        </div>

                        <div className="result-percentage">
                            {result.percentage}%
                        </div>

                        <p className="result-message">
                            Keep learning and keep growing! 🌷
                        </p>

                        <button onClick={handleNewQuiz}>
                            ✨ Generate Another Quiz
                        </button>

                        <button
                            className="result-dashboard-button"
                            onClick={() => navigate("/my-scores")}
                        >
                            View My Scores →
                        </button>

                    </section>
                )}

            </main>
        </div>
    );
}

export default QuizGenerator;