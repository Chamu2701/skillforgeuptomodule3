import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import CourseService from "../services/CourseService";
import QuizService from "../services/QuizService";
import AuthService from "../services/AuthService";

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [performance, setPerformance] = useState(0);
  const [results, setResults] = useState({}); 
  const user = AuthService.getCurrentUser();

  useEffect(() => {
    if (!user?.id) return;

    // 1. Fetch Overall Performance
    QuizService.getPerformance(user.id)
      .then(res => setPerformance(res.data))
      .catch(err => console.error("Error fetching performance:", err));

    // 2. Fetch All Courses and then Results
    CourseService.getAllCourses()
      .then(res => {
        setCourses(res.data);
        return CourseService.getUserResults();
      })
      .then(res => {
        const resultMap = {};
        if (res.data) {
          res.data.forEach(r => {
            // FIX: Map by courseId so it matches course.id in the render
            if (!resultMap[r.courseId] || r.score > resultMap[r.courseId]) {
              resultMap[r.courseId] = r.score;
            }
          });
        }
        console.log("Mapped Scores by Course ID:", resultMap); 
        setResults(resultMap);
      })
      .catch(err => console.error("Error loading dashboard data:", err));

  // The [user?.id] prevents the infinite loop and 401 errors
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const getEmbedUrl = (url) => {
    if (!url) return "";
    if (url.includes("youtube.com/watch?v=")) return url.replace("watch?v=", "embed/");
    if (url.includes("youtu.be/")) return url.replace("youtu.be/", "www.youtube.com/embed/");
    return url;
  };

  const getFeedback = (score) => {
    if (score === undefined || score === null) return { color: "secondary", msg: "Not attempted yet" };
    if (score >= 80) return { color: "success", msg: "Excellent marks!", text: "Green" };
    if (score >= 60) return { color: "warning", msg: "Good! Level unlocked.", text: "Yellow" };
    return { color: "danger", msg: "Score at least 60% to unlock the next level.", text: "Red" };
  };

  const isLocked = (course) => {
    const diff = course.difficulty;
    if (!diff || diff === "Beginner") return false;

    if (diff === "Intermediate") {
      // Unlocks if ANY Beginner course has a score >= 60
      return !courses.some(c => c.difficulty === "Beginner" && (results[c.id] >= 60));
    }
    
    if (diff === "Advanced") {
      // Unlocks if ANY Intermediate course has a score >= 60
      return !courses.some(c => c.difficulty === "Intermediate" && (results[c.id] >= 60));
    }
    return false;
  };

  return (
    <div className="container mt-4">
      <div className="card bg-light p-4 mb-4 shadow-sm text-center border-0">
        <h3>Welcome, {user?.username}!</h3>
        <p className="text-muted">Total Learning Progress</p>
        <div className="progress" style={{ height: "25px" }}>
          <div className="progress-bar bg-success progress-bar-striped" style={{ width: `${performance}%` }}>
            {performance.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="row">
        {courses.map(course => {
          const score = results[course.id]; 
          const feedback = getFeedback(score);
          const locked = isLocked(course);
          const isMaxScore = score === 100;

          return (
            <div className="col-md-6 mb-4" key={course.id}>
              <div className={`card h-100 shadow-sm border-0 ${locked ? "opacity-75" : ""}`}>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold m-0">{course.title}</h5>
                    <span className="badge bg-info">{course.difficulty}</span>
                  </div>
                  
                  {course.materialType === "Video Link" ? (
                    <div className="ratio ratio-16x9 mb-3 shadow-sm rounded overflow-hidden">
                      <iframe src={getEmbedUrl(course.contentUrl)} title={course.title} allowFullScreen></iframe>
                    </div>
                  ) : (
                    <div className="mb-3 text-center p-4 bg-light rounded">
                      <a href={course.contentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary">Open Material</a>
                    </div>
                  )}

                  <p className="text-muted small">{course.description}</p>

                  {score !== undefined && (
                    <div className="mt-auto pt-3">
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Highest Score</span>
                        <span className={`fw-bold text-${feedback.color}`}>{score}%</span>
                      </div>
                      <div className="progress" style={{ height: "10px" }}>
                        <div className={`progress-bar bg-${feedback.color}`} style={{ width: `${score}%` }}></div>
                      </div>
                      <p className={`small mt-2 fw-bold text-${feedback.color}`}>{feedback.msg}</p>
                    </div>
                  )}

                  <div className="mt-3">
                    {locked ? (
                      <button className="btn btn-secondary w-100 disabled">
                        🔒 Complete Beginner First (Need 60%)
                      </button>
                    ) : isMaxScore ? (
                      <button className="btn btn-success w-100 disabled">✔ Mastered (100%)</button>
                    ) : (
                      <Link 
                        to={`/take-quiz/${course.id}`} 
                        className={`btn w-100 ${score !== undefined ? "btn-outline-primary" : "btn-success"}`}
                      >
                        {score !== undefined ? "Retake Quiz" : "Take Quiz"}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StudentDashboard;