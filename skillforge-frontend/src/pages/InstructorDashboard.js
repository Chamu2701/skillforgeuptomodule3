import React, { useState, useEffect } from 'react';
import CourseService from '../services/CourseService'; 
import { Trash2, PlusCircle, BookOpen } from 'lucide-react'; 

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState("");

  // This hook runs ONCE when the page loads. No more infinite loops.
  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = () => {
    CourseService.getInstructorCourses()
      .then((response) => {
        setCourses(response.data);
      })
      .catch((error) => {
        console.error("Error fetching instructor courses:", error);
      });
  };

  const handleDelete = (courseId) => {
    if (window.confirm("Warning: This will delete the course, its quiz, and all student results. Proceed?")) {
      CourseService.deleteCourse(courseId)
        .then((response) => {
          setMessage("Course deleted successfully!");
          // Instantly update the UI to show the course is gone
          loadCourses(); 
        })
        .catch((error) => {
          console.error("Delete failed:", error);
          setMessage("Could not delete course. Check backend logs.");
        });
    }
  };

  return (
    <div className="container mt-5">
      {/* <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Instructor Dashboard</h2>
        <button className="btn btn-primary">
          <PlusCircle size={18} className="me-2" /> Upload New Course
        </button>
      </div> */}

      {message && <div className="alert alert-success">{message}</div>}

      {/* <div className="row">
        {courses.length > 0 ? (
          courses.map((course) => (
            <div className="col-md-4 mb-4" key={course.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title text-primary">{course.title}</h5>
                  <p className="card-text text-muted">{course.description}</p>
                </div>
                <div className="card-footer bg-white border-top-0 d-flex justify-content-between">
                  <button className="btn btn-outline-info btn-sm">
                    <BookOpen size={16} className="me-1" /> Quiz
                  </button>
                  <button 
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(course.id)}
                  >
                    <Trash2 size={16} className="me-1" /> Delete Course
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12 text-center mt-5">
            <p className="text-muted">You haven't uploaded any courses yet.</p>
          </div>
        )}
      </div> */}
    </div>
  );
};

export default InstructorDashboard;