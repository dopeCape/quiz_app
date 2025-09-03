import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { quizAPI, attemptAPI } from '../services/api';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Flag,
  X,
  Home,
  RotateCcw
} from 'lucide-react';
import toast from 'react-hot-toast';

const QuizInterface = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, getUserId, getDisplayName, isContestant } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Load quiz data
  useEffect(() => {
    loadQuiz();
  }, [id]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load quiz from API
  const loadQuiz = async () => {
    try {
      setLoading(true);
      const quizData = await quizAPI.getQuizById(id);

      if (quizData.quiz) {
        setQuiz(quizData.quiz);
        setQuestions(quizData.questions || []);
      } else {
        toast.error('Quiz not found');
        navigate('/contestant/dashboard');
      }
    } catch (error) {
      console.error('Failed to load quiz:', error);
      toast.error('Failed to load quiz');
      navigate('/contestant/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Handle answer selection
  const handleAnswerSelect = (optionIndex) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: optionIndex
    }));
  };

  // Navigate to next question
  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  // Navigate to previous question
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  // Jump to specific question
  const handleQuestionJump = (index) => {
    setCurrentQuestionIndex(index);
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress
  const getProgress = () => {
    const answeredQuestions = Object.keys(answers).length;
    const totalQuestions = questions.length;
    const progressPercentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

    return { answeredQuestions, totalQuestions, progressPercentage };
  };

  // Submit quiz attempt
  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      if (!isContestant()) {
        toast.error('Only contestants can submit quiz attempts');
        return;
      }

      const contestantId = getUserId();
      if (!contestantId) {
        toast.error('User ID not found');
        return;
      }

      // Convert answers to the format expected by the API
      const formattedAnswers = questions.map((_, index) => answers[index] ?? -1);

      const attemptData = {
        contestantId: contestantId,
        answers: formattedAnswers,
        timeTakenSeconds: timeElapsed
      };

      const result = await attemptAPI.submitAttempt(id, attemptData);

      // Navigate to results page if we have an attempt ID
      if (result.id || result.attemptId) {
        navigate(`/results/${result.id || result.attemptId}`);
      } else {
        // Fallback: navigate to dashboard with success message
        navigate('/contestant/dashboard');
        toast.success('Quiz submitted successfully!');
      }

    } catch (error) {
      console.error('Failed to submit quiz:', error);
      toast.error('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
      setShowConfirmation(false);
    }
  };

  // Handle exit quiz
  const handleExitQuiz = () => {
    if (Object.keys(answers).length > 0) {
      if (window.confirm('Are you sure you want to exit? Your progress will be lost.')) {
        navigate('/contestant/dashboard');
      }
    } else {
      navigate('/contestant/dashboard');
    }
  };

  const progress = getProgress();
  const currentQuestion = questions[currentQuestionIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading quiz...</span>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Quiz Not Available
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            This quiz could not be loaded or contains no questions.
          </p>
          <button
            onClick={() => navigate('/contestant/dashboard')}
            className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors space-x-2"
          >
            <Home className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Quiz Title */}
            <div className="flex items-center space-x-4">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {quiz?.title || 'Quiz'}
              </h1>
              <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeElapsed)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <div className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
                {progress.answeredQuestions} of {progress.totalQuestions} answered
              </div>
              <button
                onClick={handleExitQuiz}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 transition-colors"
                title="Exit Quiz"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {Math.round(progress.progressPercentage)}% Complete
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Navigation Pills */}
          <div className="flex flex-wrap gap-2 mt-4">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => handleQuestionJump(index)}
                className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${index === currentQuestionIndex
                  ? 'bg-green-600 text-white ring-2 ring-green-300 dark:ring-green-700'
                  : answers[index] !== undefined
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/50'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 mb-8">
          {/* Question Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                {currentQuestionIndex + 1}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Question {currentQuestionIndex + 1} of {questions.length}
              </div>
            </div>

            <h2 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white leading-relaxed">
              {currentQuestion.text}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="space-y-4 mb-8">
            {[currentQuestion.optionA, currentQuestion.optionB, currentQuestion.optionC, currentQuestion.optionD].filter(Boolean).map((option, optionIndex) => (
              <button
                key={optionIndex}
                onClick={() => handleAnswerSelect(optionIndex)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${answers[currentQuestionIndex] === optionIndex
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-600 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                  }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${answers[currentQuestionIndex] === optionIndex
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300 dark:border-gray-500'
                    }`}>
                    {answers[currentQuestionIndex] === optionIndex && (
                      <CheckCircle className="w-3 h-3" />
                    )}
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed space-x-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={() => setShowConfirmation(true)}
              disabled={Object.keys(answers).length === 0}
              className="inline-flex items-center px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none space-x-2"
            >
              <Flag className="w-4 h-4" />
              <span>Submit Quiz</span>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl transition-colors space-x-2"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Submission Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 max-w-md w-full">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Flag className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Submit Quiz?
              </h3>

              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You have answered {progress.answeredQuestions} out of {progress.totalQuestions} questions.
                Once submitted, you cannot change your answers.
              </p>

              <div className="space-y-3">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    'Yes, Submit Quiz'
                  )}
                </button>

                <button
                  onClick={() => setShowConfirmation(false)}
                  disabled={submitting}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-colors disabled:opacity-50"
                >
                  Continue Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizInterface;
