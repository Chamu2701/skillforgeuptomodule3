import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizService from "../services/QuizService";
import AuthService from "../services/AuthService";

const QuizPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  
  const currentUser = AuthService.getCurrentUser();

  useEffect(() => {
    QuizService.getQuizByCourse(courseId)
      .then((res) => {
        setQuiz(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("No quiz found for this course", err);
        setLoading(false);
      });
  }, [courseId]);

  const handleOptionChange = (questionId, option) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: option });
  };

  const calculateAndSubmit = () => {
    let scoreCount = 0;
    
    quiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.rightAnswer) {
        scoreCount++;
      }
    });

    const finalScore = Math.round((scoreCount / quiz.questions.length) * 100);

    // FIX: Sending BOTH quizId and courseId to remove NULLs in database
    const resultData = {
      userId: currentUser.id,
      quizId: quiz.id,             // Fixed: Now sends the Quiz ID
      courseId: Number(courseId),  // Fixed: Now sends the Course ID as a Number
      score: finalScore
    };

    QuizService.submitResult(resultData)
      .then(() => {
        alert(`Quiz Submitted Successfully! Your Score: ${finalScore}%`);
        navigate("/dashboard/student");
      })
      .catch((err) => {
        console.error("Submission error", err);
        alert("Error saving score. Please try again.");
      });
  };

  if (loading) return <div className="text-center mt-5">Loading Quiz...</div>;
  if (!quiz) return <div className="text-center mt-5"><h3>No quiz available for this course yet.</h3></div>;

  return (
    <div className="container mt-4 mb-5">
      <h2 className="text-center mb-4">{quiz.title}</h2>
      {quiz.questions.map((q, index) => (
        <div className="card shadow-sm mb-3" key={q.id}>
          <div className="card-body">
            <h5>{index + 1}. {q.questionText}</h5>
            <div className="mt-3">
              {['A', 'B', 'C', 'D'].map((opt) => (
                <div className="form-check" key={opt}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name={`question-${q.id}`}
                    id={`q-${q.id}-${opt}`}
                    onChange={() => handleOptionChange(q.id, opt)}
                  />
                  <label className="form-check-label" htmlFor={`q-${q.id}-${opt}`}>
                    {q['option' + opt]}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <button 
        className="btn btn-primary btn-lg w-100 mt-3" 
        onClick={calculateAndSubmit}
        disabled={Object.keys(selectedAnswers).length < quiz.questions.length}
      >
        Submit Assessment
      </button>
    </div>
  );
};

export default QuizPage;