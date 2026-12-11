import React, { useState } from "react";
import API from "../services/api";
import "./QuizGenerator.css";

function QuizGenerator() {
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

    // GENERATE QUIZ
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
                    numberOfQuestions: Number(
                        formData.numberOfQuestions
                    )
                }
            );

            const quizId = response.data.quiz._id;

            // Fetch questions without correct answers
            const quizResponse = await API.get(
                `/quizzes/${quizId}`
            );

            setQuiz(quizResponse.data.quiz);

            setAnswers(
                new Array(
                    quizResponse.data.quiz.questions.length
                ).fill("")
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

    // SELECT ANSWER
    const handleAnswerChange = (questionIndex, selectedAnswer) => {
        const updatedAnswers = [...answers];

        updatedAnswers[questionIndex] = selectedAnswer;

        setAnswers(updatedAnswers);
    };

    // SUBMIT QUIZ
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
                {
                    answers
                }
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

    // START NEW QUIZ
    const handleNewQuiz = () => {
        setQuiz(null);
        setAnswers([]);
        setResult(null);
        setError("");
    };

    return (
        <div className="quiz-page">

            <div className="quiz-header">
                <h1>AI Quiz Generator</h1>
                <p>Test your knowledge with AI-generated quizzes.</p>
            </div>

            {!quiz && (

                <div className="quiz-form-card">

                    <h2>Create Your Quiz</h2>

                    <form onSubmit={handleGenerate}>

                        <label>Quiz Title</label>

                        <input
                            type="text"
                            name="title"
                            placeholder="Enter quiz title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />

                        <label>Subject</label>

                        <input
                            type="text"
                            name="subject"
                            placeholder="Enter subject"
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
                                        {number}
                                    </option>
                                )
                            )}
                        </select>

                        <button type="submit" disabled={loading}>
                            {loading ? "Generating..." : "Generate Quiz"}
                        </button>

                    </form>

                </div>

            )}

            {error && (
                <p className="quiz-error">{error}</p>
            )}

            {quiz && !result && (

                <div className="quiz-questions">

                    <h2>{quiz.title}</h2>
                    <p>Subject: {quiz.subject}</p>

                    {quiz.questions.map((question, index) => (

                        <div className="question-card" key={question._id || index}>

                            <h3>
                                {index + 1}. {question.question}
                            </h3>

                            <div className="options-list">

                                {question.options.map((option, optionIndex) => (

                                    <label
                                        key={optionIndex}
                                        className="quiz-option"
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

                                        {option}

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
                        {loading ? "Submitting..." : "Submit Quiz"}
                    </button>

                </div>

            )}

            {result && (

                <div className="quiz-result">

                    <h2>Quiz Completed!</h2>

                    <h3>
                        Score: {result.correctAnswers} / {result.totalQuestions}
                    </h3>

                    <h3>
                        Percentage: {result.percentage}%
                    </h3>

                    <button onClick={handleNewQuiz}>
                        Generate Another Quiz
                    </button>

                </div>

            )}

        </div>
    );
}

export default QuizGenerator;