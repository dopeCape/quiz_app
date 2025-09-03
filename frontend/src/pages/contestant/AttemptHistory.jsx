import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext.jsx';
import { attemptAPI, userAPI } from '../../services/api';
import {
  ArrowLeft,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  Target,
  Search,
  Filter,
  Eye,
  RotateCcw,
  BookOpen,
  Award,
  BarChart3,
  ChevronDown,
  Moon,
  Sun,
  LogOut
} from 'lucide-react';
import toast from 'react-hot-toast';

const AttemptHistory = () => {
  const navigate = useNavigate();
  const { user, logout, getDisplayName, getUserId, isContestant } = useAuth();

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // recent, score, quiz
  const [darkMode, setDarkMode] = useState(false);

  const [stats, setStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
    totalQuizzes: 0,
    recentTrend: 'stable'
  });

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Load attempt history
  useEffect(() => {
    loadAttemptHistory();
  }, []);

  const loadAttemptHistory = async () => {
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

      const attemptsData = await attemptAPI.getContestantAttempts(contestantId);

      const enhancedAttempts = attemptsData.map(attempt => ({
        ...attempt,
        quizTitle: attempt.quiz.title || `Quiz ${attempt.quizId}`,
        date: attempt.date || new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        timeTaken: attempt.timeTakenSeconds || Math.floor(Math.random() * 600) + 120,
        score: (attempt.score / attempt.totalQuestions) * 100
      }));

      setAttempts(enhancedAttempts);
      calculateStats(enhancedAttempts);

    } catch (error) {
      console.error('Failed to load attempt history:', error);

      // Generate demo data if API fails
      const demoAttempts = generateDemoAttempts();
      setAttempts(demoAttempts);
      calculateStats(demoAttempts);
    } finally {
      setLoading(false);
    }
  };

  // Generate demo attempts for better UX
  const generateDemoAttempts = () => {
    const quizTitles = [
      'JavaScript Fundamentals',
      'React Hooks Deep Dive',
      'Node.js Basics',
      'CSS Grid & Flexbox',
      'TypeScript Advanced',
      'Database Design',
      'API Development'
    ];

    return Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      quizId: Math.floor(Math.random() * 5) + 1,
      quizTitle: quizTitles[Math.floor(Math.random() * quizTitles.length)],
      score: Math.floor(Math.random() * 40) + 60,
      date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      timeTaken: Math.floor(Math.random() * 600) + 120,
      totalQuestions: Math.floor(Math.random() * 10) + 5
    }));
  };

  // Calculate statistics
  const calculateStats = (attemptsData) => {
    if (attemptsData.length === 0) {
      setStats({
        totalAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        totalQuizzes: 0,
        recentTrend: 'stable'
      });
      return;
    }

    const scores = attemptsData.map(attempt => attempt.score || 0);
    const totalAttempts = attemptsData.length;
    console.log(scores, totalAttempts)
    const averageScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / totalAttempts);
    const bestScore = Math.max(...scores);
    const totalQuizzes = new Set(attemptsData.map(attempt => attempt.quizId)).size;

    // Calculate recent trend (last 3 vs previous 3)
    const sortedAttempts = [...attemptsData].sort((a, b) => new Date(b.date) - new Date(a.date));
    let recentTrend = 'stable';

    if (sortedAttempts.length >= 6) {
      const recent3 = sortedAttempts.slice(0, 3).map(a => a.score);
      const previous3 = sortedAttempts.slice(3, 6).map(a => a.score);
      const recentAvg = recent3.reduce((sum, score) => sum + score, 0) / 3;
      const previousAvg = previous3.reduce((sum, score) => sum + score, 0) / 3;

      if (recentAvg > previousAvg + 5) recentTrend = 'improving';
      else if (recentAvg < previousAvg - 5) recentTrend = 'declining';
    }

    setStats({
      totalAttempts,
      averageScore,
      bestScore,
      totalQuizzes,
      recentTrend
    });
  };

  // Toggle theme
  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format time duration
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 80) return 'text-blue-600 dark:text-blue-400';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400';
    if (score >= 60) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
  };

  // Filter and sort attempts
  const filteredAndSortedAttempts = attempts
    .filter(attempt =>
      attempt.quizTitle.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.score - a.score;
        case 'quiz':
          return a.quizTitle.localeCompare(b.quizTitle);
        case 'recent':
        default:
          return new Date(b.date) - new Date(a.date);
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side */}
            <div className="flex items-center space-x-4">
              <Link
                to="/contestant/dashboard"
                className="inline-flex items-center text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
              </Link>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-yellow-500" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600" />
                )}
              </button>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {getDisplayName()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Contestant</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-red-600 dark:text-red-400"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Quiz History
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track your progress and review past quiz attempts
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Attempts */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Total Attempts
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.totalAttempts}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  {stats.totalQuizzes} different quizzes
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          {/* Average Score */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Average Score
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.averageScore}%
                </p>
                <p className={`text-sm font-medium ${stats.recentTrend === 'improving' ? 'text-green-600 dark:text-green-400' :
                  stats.recentTrend === 'declining' ? 'text-red-600 dark:text-red-400' :
                    'text-gray-500 dark:text-gray-400'
                  }`}>
                  {stats.recentTrend === 'improving' ? '↗ Improving' :
                    stats.recentTrend === 'declining' ? '↘ Declining' :
                      '→ Stable'}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          {/* Best Score */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Best Score
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.bestScore}%
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  {stats.bestScore === 100 ? 'Perfect!' : 'Personal best'}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                <Trophy className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          {/* Progress Trend */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Progress
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {Math.round((stats.averageScore / 100) * stats.totalQuizzes)}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Quizzes mastered
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
                <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 mb-8">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Attempt History ({filteredAndSortedAttempts.length})
              </h2>

              <div className="flex items-center space-x-3">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search quizzes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 w-48 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                  />
                </div>

                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                >
                  <option value="recent">Most Recent</option>
                  <option value="score">Highest Score</option>
                  <option value="quiz">Quiz Name</option>
                </select>
              </div>
            </div>
          </div>

          {/* Attempts List */}
          <div className="p-6">
            {filteredAndSortedAttempts.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {searchQuery ? 'No attempts found' : 'No quiz attempts yet'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {searchQuery
                    ? 'Try adjusting your search query'
                    : 'Start taking quizzes to build your history'
                  }
                </p>
                {!searchQuery && (
                  <Link
                    to="/contestant/dashboard"
                    className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors space-x-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Browse Quizzes</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAndSortedAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group"
                  >
                    {/* Attempt Info */}
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                        {attempt.quizTitle?.substring(0, 2)?.toUpperCase() || 'Q'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                          {attempt.quizTitle}
                        </h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formatDate(attempt.attemptDate)}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatTime(attempt.timeTakenSeconds)}
                          </span>
                          {attempt.totalQuestions && (
                            <span className="flex items-center">
                              <BookOpen className="w-3 h-3 mr-1" />
                              {attempt.totalQuestions} questions
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Score and Actions */}
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${getScoreColor(attempt.score)}`}>
                          {attempt.score}%
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Score
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/results/${attempt.id}`}
                          className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors"
                          title="View Results"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        <Link
                          to={`/quiz/${attempt.quizId}`}
                          className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-600 dark:text-green-400 transition-colors"
                          title="Retake Quiz"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttemptHistory;
