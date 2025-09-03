import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { attemptAPI, quizAPI } from '../services/api';
import {
  Trophy,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  Home,
  TrendingUp,
  Award,
  Share,
  Download,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';

const QuizResults = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { getUserId, getDisplayName, isContestant } = useAuth();

  const [attempt, setAttempt] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailedResults, setShowDetailedResults] = useState(false);

  // Load attempt results
  useEffect(() => {
    loadResults();
  }, [attemptId]);

  const loadResults = async () => {
    try {
      setLoading(true);

      if (!isContestant()) {
        toast.error('Access denied');
        navigate('/contestant/dashboard');
        return;
      }

      const contestantId = getUserId();
      if (!contestantId) {
        toast.error('User ID not found');
        navigate('/contestant/dashboard');
        return;
      }

      // Get attempt result
      const attemptData = await attemptAPI.getAttemptResult(attemptId, contestantId);
      setAttempt(attemptData);

      // Get quiz details if we have a quiz ID
      if (attemptData.quizId) {
        try {
          const quizData = await quizAPI.getQuizById(attemptData.quizId);
          setQuiz(quizData.quiz);
          setQuestions(quizData.questions || []);
        } catch (error) {
          console.warn('Could not load quiz details:', error);
        }
      }

    } catch (error) {
      console.error('Failed to load results:', error);
      toast.error('Failed to load quiz results');
      navigate('/contestant/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Get performance level based on score
  const getPerformanceLevel = (percentage) => {
    if (percentage >= 90) return { level: 'Excellent', color: 'green', icon: Trophy };
    if (percentage >= 80) return { level: 'Great', color: 'blue', icon: Award };
    if (percentage >= 70) return { level: 'Good', color: 'yellow', icon: Target };
    if (percentage >= 60) return { level: 'Fair', color: 'orange', icon: TrendingUp };
    return { level: 'Needs Improvement', color: 'red', icon: XCircle };
  };

  // Get encouragement message
  const getEncouragementMessage = (percentage) => {
    if (percentage >= 90) return "Outstanding performance! You've mastered this topic! 🎉";
    if (percentage >= 80) return "Great job! You have a solid understanding of the material! 👏";
    if (percentage >= 70) return "Good work! You're on the right track! 💪";
    if (percentage >= 60) return "Not bad! A bit more study and you'll improve! 📚";
    return "Keep practicing! Every attempt helps you learn! 🚀";
  };

  // Share results
  const handleShare = async () => {
    const shareText = `I just scored ${attempt?.score || 0}% on "${quiz?.title || 'a quiz'}" on QuizApp! 🎯`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Quiz Results',
          text: shareText,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        toast.success('Results copied to clipboard!');
      } catch (error) {
        toast.error('Could not copy to clipboard');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading results...</span>
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Results Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            We couldn't find the quiz results you're looking for.
          </p>
          <Link
            to="/contestant/dashboard"
            className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors space-x-2"
          >
            <Home className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }
  console.log(attempt);

  const score = attempt.percentage || 0;
  const performance = getPerformanceLevel(score);
  const PerformanceIcon = performance.icon;
  const totalQuestions = attempt.totalQuestions;
  const correctAnswers = attempt.score;
  const timeTaken = attempt.timeTakenSeconds || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              Quiz Results
            </h1>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleShare}
                className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors space-x-2"
              >
                <Share className="w-4 h-4" />
                <span>Share</span>
              </button>

              <Link
                to="/contestant/dashboard"
                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors space-x-2"
              >
                <Home className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Result Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-8">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-green-500 to-blue-600 px-8 py-12 text-white text-center">
            <div className="mb-4">
              <PerformanceIcon className="w-16 h-16 mx-auto mb-4 opacity-90" />
              <h2 className="text-3xl md:text-4xl font-bold mb-2">
                {score}%
              </h2>
              <p className="text-xl opacity-90 mb-2">
                {performance.level}
              </p>
              <p className="opacity-80">
                {quiz?.title || 'Quiz Complete'}
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Correct Answers */}
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {correctAnswers}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Correct Answers
                </p>
              </div>

              {/* Total Questions */}
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {totalQuestions}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Questions
                </p>
              </div>

              {/* Time Taken */}
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.floor(timeTaken / 60)}:{(timeTaken % 60).toString().padStart(2, '0')}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Time Taken
                </p>
              </div>
            </div>

            {/* Encouragement Message */}
            <div className={`p-4 rounded-xl border ${performance.color === 'green'
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              : performance.color === 'blue'
                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                : performance.color === 'yellow'
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                  : performance.color === 'orange'
                    ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              } text-center mb-8`}>
              <p className={`font-medium ${performance.color === 'green' ? 'text-green-800 dark:text-green-200'
                : performance.color === 'blue' ? 'text-blue-800 dark:text-blue-200'
                  : performance.color === 'yellow' ? 'text-yellow-800 dark:text-yellow-200'
                    : performance.color === 'orange' ? 'text-orange-800 dark:text-orange-200'
                      : 'text-red-800 dark:text-red-200'
                }`}>
                {getEncouragementMessage(score)}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {quiz?.id && (
                <Link
                  to={`/quiz/${quiz.id}`}
                  className="inline-flex items-center justify-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Quiz</span>
                </Link>
              )}

              <Link
                to="/contestant/history"
                className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 font-semibold transition-colors space-x-2"
              >
                <TrendingUp className="w-4 h-4" />
                <span>View History</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Detailed Results */}
        {questions.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setShowDetailedResults(!showDetailedResults)}
                className="w-full flex items-center justify-between text-left"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Detailed Results
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Question-by-question breakdown
                  </p>
                </div>
                {showDetailedResults ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>

            {showDetailedResults && (
              <div className="p-6">
                <div className="space-y-6">
                  {questions.map((question, index) => {
                    // Demo: Generate whether answer was correct based on score
                    const isCorrect = Math.random() < (score / 100);
                    const userAnswer = Math.floor(Math.random() * question.options.length);
                    const correctAnswer = question.correctOption || 0;

                    return (
                      <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-xl p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isCorrect
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                            }`}>
                            {isCorrect ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                          </div>

                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                              Question {index + 1}: {question.questionText}
                            </h4>

                            <div className="space-y-2">
                              {question.options.map((option, optionIndex) => (
                                <div
                                  key={optionIndex}
                                  className={`p-3 rounded-lg border text-sm ${optionIndex === correctAnswer
                                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
                                    : optionIndex === userAnswer && !isCorrect
                                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                                      : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                                    }`}
                                >
                                  <div className="flex items-center space-x-2">
                                    {optionIndex === correctAnswer && (
                                      <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                                    )}
                                    {optionIndex === userAnswer && !isCorrect && (
                                      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                                    )}
                                    <span>
                                      {option}
                                      {optionIndex === correctAnswer && ' (Correct)'}
                                      {optionIndex === userAnswer && optionIndex !== correctAnswer && ' (Your answer)'}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizResults;
