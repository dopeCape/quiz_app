import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { quizAPI } from '../../services/api';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Eye,
  Edit3,
  Check,
  AlertCircle,
  BookOpen,
  Clock,
  Target
} from 'lucide-react';
import toast from 'react-hot-toast';

const QuizBuilder = () => {
  const { getDisplayName, user } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState({
    title: '',
    questions: []
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    questionText: '',
    options: ['', '', '', ''],
    correctOption: 0
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Add or update question
  const handleAddQuestion = () => {
    if (!validateCurrentQuestion()) {
      return;
    }

    const newQuestions = [...quiz.questions];

    if (isEditing) {
      newQuestions[editingIndex] = { ...currentQuestion };
      toast.success('Question updated!');
    } else {
      newQuestions.push({ ...currentQuestion });
      toast.success('Question added!');
    }

    setQuiz(prev => ({ ...prev, questions: newQuestions }));
    resetCurrentQuestion();
  };

  // Reset current question form
  const resetCurrentQuestion = () => {
    setCurrentQuestion({
      questionText: '',
      options: ['', '', '', ''],
      correctOption: 0
    });
    setIsEditing(false);
    setEditingIndex(-1);
    setErrors({});
  };

  // Edit existing question
  const handleEditQuestion = (index) => {
    setCurrentQuestion({ ...quiz.questions[index] });
    setIsEditing(true);
    setEditingIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete question
  const handleDeleteQuestion = (index) => {
    const newQuestions = quiz.questions.filter((_, i) => i !== index);
    setQuiz(prev => ({ ...prev, questions: newQuestions }));
    toast.success('Question deleted');

    // Reset form if editing the deleted question
    if (isEditing && editingIndex === index) {
      resetCurrentQuestion();
    }
  };

  // Update option text
  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion(prev => ({ ...prev, options: newOptions }));

    // Clear option error
    if (errors[`option${index}`]) {
      setErrors(prev => ({ ...prev, [`option${index}`]: '' }));
    }
  };

  // Validate current question
  const validateCurrentQuestion = () => {
    const newErrors = {};

    if (!currentQuestion.questionText.trim()) {
      newErrors.questionText = 'Question text is required';
    }

    const filledOptions = currentQuestion.options.filter(opt => opt.trim());
    if (filledOptions.length < 2) {
      newErrors.options = 'At least 2 options are required';
    }

    currentQuestion.options.forEach((option, index) => {
      if (!option.trim() && index <= 1) {
        newErrors[`option${index}`] = `Option ${index + 1} is required`;
      }
    });

    if (!currentQuestion.options[currentQuestion.correctOption].trim()) {
      newErrors.correctOption = 'The correct answer cannot be empty';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate entire quiz
  const validateQuiz = () => {
    const newErrors = {};

    if (!quiz.title.trim()) {
      newErrors.title = 'Quiz title is required';
    }

    if (quiz.questions.length === 0) {
      newErrors.questions = 'At least one question is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save quiz
  const handleSaveQuiz = async () => {
    if (!validateQuiz()) {
      toast.error('Please fix the errors before saving');
      return;
    }

    try {
      setSaving(true);

      const quizData = {
        createdBy: user.id,
        title: quiz.title.trim(),
        questions: quiz.questions.map(q => ({
          text: q.questionText.trim(),
          optionA: q.options[0],
          optionB: q.options[1],
          optionC: q.options[2],
          optionD: q.options[3],
          correctAnswerIndex: q.correctOption
        }))
      };

      await quizAPI.createQuiz(quizData);
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Failed to save quiz:', error);
      toast.error('Failed to save quiz');
    } finally {
      setSaving(false);
    }
  };

  // Get quiz stats
  const getQuizStats = () => {
    const totalQuestions = quiz.questions.length;
    const estimatedTime = Math.ceil(totalQuestions * 1.5);
    const hasValidQuestions = quiz.questions.every(q =>
      q.questionText.trim() && q.options.filter(opt => opt.trim()).length >= 2
    );

    return { totalQuestions, estimatedTime, hasValidQuestions };
  };

  const stats = getQuizStats();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side */}
            <div className="flex items-center space-x-4">
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
              </Link>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>{showPreview ? 'Hide' : 'Preview'}</span>
              </button>

              <button
                onClick={handleSaveQuiz}
                disabled={saving || !quiz.title.trim() || quiz.questions.length === 0}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed space-x-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Quiz</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quiz Builder Form */}
          <div className="lg:col-span-2">
            {/* Quiz Title */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Quiz Details
              </h2>

              <div>
                <label htmlFor="quizTitle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quiz Title
                </label>
                <input
                  id="quizTitle"
                  type="text"
                  value={quiz.title}
                  onChange={(e) => {
                    setQuiz(prev => ({ ...prev, title: e.target.value }));
                    if (errors.title) {
                      setErrors(prev => ({ ...prev, title: '' }));
                    }
                  }}
                  className={`w-full px-4 py-3 border ${errors.title ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                    } rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-lg`}
                  placeholder="Enter your quiz title..."
                />
                {errors.title && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.title}</p>
                )}
              </div>
            </div>

            {/* Question Builder */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {isEditing ? 'Edit Question' : 'Add New Question'}
                </h3>
                {isEditing && (
                  <button
                    onClick={resetCurrentQuestion}
                    className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* Question Text */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Question Text
                </label>
                <textarea
                  value={currentQuestion.questionText}
                  onChange={(e) => {
                    setCurrentQuestion(prev => ({ ...prev, questionText: e.target.value }));
                    if (errors.questionText) {
                      setErrors(prev => ({ ...prev, questionText: '' }));
                    }
                  }}
                  rows={3}
                  className={`w-full px-4 py-3 border ${errors.questionText ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                    } rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none`}
                  placeholder="Enter your question here..."
                />
                {errors.questionText && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.questionText}</p>
                )}
              </div>

              {/* Options */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Answer Options
                </label>
                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={() => setCurrentQuestion(prev => ({ ...prev, correctOption: index }))}
                        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${currentQuestion.correctOption === index
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-green-400'
                          }`}
                        title="Mark as correct answer"
                      >
                        {currentQuestion.correctOption === index && (
                          <Check className="w-3 h-3" />
                        )}
                      </button>

                      <input
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        className={`flex-1 px-3 py-2 border ${errors[`option${index}`] ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                          } rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors`}
                        placeholder={`Option ${index + 1}${index < 2 ? ' (required)' : ' (optional)'}`}
                      />
                    </div>
                  ))}
                </div>
                {errors.options && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.options}</p>
                )}
                {errors.correctOption && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.correctOption}</p>
                )}
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Click the circle to mark the correct answer. At least 2 options are required.
                </p>
              </div>

              {/* Add Question Button */}
              <button
                onClick={handleAddQuestion}
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>{isEditing ? 'Update Question' : 'Add Question'}</span>
              </button>
            </div>

            {/* Questions List */}
            {quiz.questions.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Questions ({quiz.questions.length})
                </h3>

                <div className="space-y-4">
                  {quiz.questions.map((question, index) => (
                    <div
                      key={index}
                      className={`p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border ${isEditing && editingIndex === index
                        ? 'border-blue-300 dark:border-blue-600'
                        : 'border-gray-200 dark:border-gray-600'
                        } transition-colors`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full">
                              {index + 1}
                            </span>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {question.questionText}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1 ml-4">
                          <button
                            onClick={() => handleEditQuestion(index)}
                            className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors"
                            title="Edit Question"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(index)}
                            className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 transition-colors"
                            title="Delete Question"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {question.options.filter(opt => opt.trim()).map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`flex items-center px-3 py-2 text-sm rounded-lg ${question.correctOption === optIndex
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
                              : 'bg-white dark:bg-gray-600 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-500'
                              }`}
                          >
                            {question.correctOption === optIndex && (
                              <Check className="w-3 h-3 mr-2" />
                            )}
                            {option}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quiz Stats Sidebar */}
          <div className="space-y-6">
            {/* Quiz Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Quiz Stats
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Questions</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {stats.totalQuestions}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Est. Time</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    ~{stats.estimatedTime} min
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</span>
                  </div>
                  <span className={`text-sm font-semibold ${stats.hasValidQuestions && quiz.title.trim()
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-orange-600 dark:text-orange-400'
                    }`}>
                    {stats.hasValidQuestions && quiz.title.trim() ? 'Ready' : 'Draft'}
                  </span>
                </div>
              </div>
            </div>

            {/* Validation Checklist */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Checklist
              </h3>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${quiz.title.trim()
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600'
                    }`}>
                    {quiz.title.trim() && <Check className="w-3 h-3" />}
                  </div>
                  <span className={`text-sm ${quiz.title.trim()
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-400'
                    }`}>
                    Quiz title added
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${quiz.questions.length > 0
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600'
                    }`}>
                    {quiz.questions.length > 0 && <Check className="w-3 h-3" />}
                  </div>
                  <span className={`text-sm ${quiz.questions.length > 0
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-400'
                    }`}>
                    At least one question added
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${stats.hasValidQuestions
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-600'
                    }`}>
                    {stats.hasValidQuestions && <Check className="w-3 h-3" />}
                  </div>
                  <span className={`text-sm ${stats.hasValidQuestions
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-gray-400'
                    }`}>
                    All questions valid
                  </span>
                </div>
              </div>

              {Object.keys(errors).length > 0 && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium text-red-700 dark:text-red-300">
                      Please fix errors before saving
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
                💡 Tips for Great Quizzes
              </h3>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Keep questions clear and concise</li>
                <li>• Provide 3-4 answer options when possible</li>
                <li>• Make sure correct answers are obvious</li>
                <li>• Test your quiz before publishing</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizBuilder;
