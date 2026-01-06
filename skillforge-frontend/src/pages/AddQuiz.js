import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizService from "../services/QuizService";

const AddQuiz = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([
    { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", rightAnswer: "A" }
  ]);

  // --- NEW: Check for existing quiz on load ---
  useEffect(() => {
    QuizService.checkQuizExists(courseId).then((res) => {
      if (res.data === true) {
        const confirmOverwrite = window.confirm(
          "You have already created a quiz for this course. Do you want to delete the existing one and create a new quiz?"
        );

        if (!confirmOverwrite) {
          // If they click 'Cancel', send them back to the dashboard
          navigate("/instructor-dashboard");
        } else {
          // If they click 'OK', the backend logic will overwrite it when you submit
          console.log("User chose to overwrite the existing quiz.");
        }
      }
    });
  }, [courseId, navigate]);

  const handleInputChange = (index, e) => {
    const newQuestions = [...questions];
    newQuestions[index][e.target.name] = e.target.value;
    setQuestions(newQuestions);
  };

  const addQuestionRow = () => {
    setQuestions([...questions, { questionText: "", optionA: "", optionB: "", optionC: "", optionD: "", rightAnswer: "A" }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: title,
      course: { id: courseId },
      questions: questions
    };

    QuizService.createQuiz(payload)
      .then(() => {
        alert("Quiz Saved Successfully!");
        navigate("/dashboard/instructor/manage");
      })
      .catch(err => console.error(err));
  };

  return (
    <div className="container mt-4">
      <h3>Create Quiz for Course #{courseId}</h3>
      <form onSubmit={handleSubmit}>
        <input 
          className="form-control mb-3"
          placeholder="Quiz Title" 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          required 
        />
        
        {questions.map((q, index) => (
          <div key={index} className="card p-3 mb-3 shadow-sm">
            <h5>Question {index + 1}</h5>
            <input name="questionText" className="form-control mb-2" placeholder="Enter Question" onChange={e => handleInputChange(index, e)} required />
            <div className="row">
              <div className="col-6"><input name="optionA" className="form-control mb-2" placeholder="Option A" onChange={e => handleInputChange(index, e)} required /></div>
              <div className="col-6"><input name="optionB" className="form-control mb-2" placeholder="Option B" onChange={e => handleInputChange(index, e)} required /></div>
              <div className="col-6"><input name="optionC" className="form-control mb-2" placeholder="Option C" onChange={e => handleInputChange(index, e)} required /></div>
              <div className="col-6"><input name="optionD" className="form-control mb-2" placeholder="Option D" onChange={e => handleInputChange(index, e)} required /></div>
            </div>
            <label>Correct Answer:</label>
            <select name="rightAnswer" className="form-select w-25" onChange={e => handleInputChange(index, e)}>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
        ))}
        
        <button type="button" className="btn btn-secondary me-2" onClick={addQuestionRow}>+ Add Another Question</button>
        <button type="submit" className="btn btn-success">Publish Quiz</button>
      </form>
    </div>
  );
};

export default AddQuiz;