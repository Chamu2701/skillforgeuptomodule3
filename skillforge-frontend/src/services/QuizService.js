import axios from 'axios';
import authHeader from './AuthHeader';

/** * API_URL: Notice there is NO slash at the end. 
 * This prevents double-slash errors (e.g., /quizzes//create) 
 * which cause the "Network Error" you saw.
 */
const API_URL = 'http://localhost:8080/api/quizzes'; 

/**
 * Instructor: Creates a new quiz or updates an existing one for a course.
 */
const createQuiz = (data) => {
    return axios.post(`${API_URL}/create`, data, { headers: authHeader() });
};

/**
 * Student/Instructor: Fetches the quiz details associated with a specific course.
 */
const getQuizByCourse = (courseId) => {
    return axios.get(`${API_URL}/course/${courseId}`, { headers: authHeader() });
};

/**
 * Student: Submits the quiz answers and saves the score to the database.
 */
const submitResult = (data) => {
    return axios.post(`${API_URL}/submit`, data, { headers: authHeader() });
};

/**
 * Dashboard: Fetches the average performance score for the student's top progress bar.
 */
const getPerformance = (userId) => {
    return axios.get(`${API_URL}/performance/${userId}`, { headers: authHeader() });
};

/**
 * Instructor Helper: Checks if a quiz already exists for a course before loading the form.
 */
const checkQuizExists = (courseId) => {
    return axios.get(`${API_URL}/course/${courseId}`, { headers: authHeader() });
};

/**
 * Instructor: Deletes a specific quiz by its course ID.
 */
const deleteQuizByCourse = (courseId) => {
    return axios.delete(`${API_URL}/course/${courseId}`, { headers: authHeader() });
};

// Bundle all methods into a single service object
const QuizService = {
    createQuiz,
    getQuizByCourse,
    submitResult,
    getPerformance,
    checkQuizExists,
    deleteQuizByCourse
};

export default QuizService;