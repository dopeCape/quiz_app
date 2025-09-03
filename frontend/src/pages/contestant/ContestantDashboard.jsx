import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext.jsx';
import { userAPI, attemptAPI } from '../../services/api';
import {
  Play,
  Trophy,
  TrendingUp,
  Clock,
  Moon,
  Sun,
  LogOut,
  User,
  Search,
  Filter,
  BookOpen,
  Target,
  Award,
  History,
  Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

const ContestantDashboard = () => {
  const { user, logout, getDisplayName, getUserId } = useAuth();
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
    completedQuizzes: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const contestantId = getUserId();

      if (!contestantId) {
        toast.error('User ID not found');
        return;
      }

      // Load available quizzes for contestant
      const quizzesData = await userAPI.getContestantQuizzes(contestantId);
      setQuizzes(quizzesData);

      // Load contestant attempts
      try {
        const attemptsData = await attemptAPI.getContestantAttempts(contestantId);
        setAttempts(attemptsData);

        // Calculate stats from attempts
        if (attemptsData.length > 0) {
          const scores = attemptsData.map(attempt => (attempt.score / attempt.totalQuestions) * 100 || 0);
          const totalAttempts = attemptsData.length;
          const averageScore = Math.round(scores.reduce((sum, score) => sum + score, 0) / totalAttempts);
          const bestScore = Math.max(...scores);
          const completedQuizzes = new Set(attemptsData.map(attempt => attempt.quizId)).size;

          setStats({
            totalAttempts,
            averageScore,
            bestScore,
            completedQuizzes
          });
        }
      } catch (error) {
        // If no attempts exist, use default stats
        console.log('No attempts found for user');
        setStats({
          totalAttempts: 0,
          averageScore: 0,
          bestScore: 0,
          completedQuizzes: 0
        });
      }

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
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

  // Get quiz difficulty (demo - based on number of questions)
  const getQuizDifficulty = (questionsCount) => {
    if (questionsCount <= 5) return { level: 'Easy', color: 'green' };
    if (questionsCount <= 10) return { level: 'Medium', color: 'yellow' };
    return { level: 'Hard', color: 'red' };
  };

  // Check if quiz was attempted
  const getQuizAttemptInfo = (quizId) => {
    const quizAttempts = attempts.filter(attempt => attempt.quizId === quizId);
    if (quizAttempts.length === 0) {
      return { attempted: false, bestScore: 0, lastAttempt: null };
    }

    const scores = quizAttempts.map(attempt => attempt.score || 0);
    const bestScore = Math.max(...scores);
    const lastAttempt = quizAttempts[quizAttempts.length - 1];

    return { attempted: true, bestScore, lastAttempt, attempts: quizAttempts.length };
  };

  // Filter quizzes
  const filteredQuizzes = quizzes.filter(quizData => {
    const quiz = quizData.quiz || quizData;
    const questions = quizData.questions || [];
    const matchesSearch = quiz?.title?.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterDifficulty === 'all') return matchesSearch;

    const difficulty = getQuizDifficulty(questions.length);
    return matchesSearch && difficulty.level.toLowerCase() === filterDifficulty;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading dashboard...</span>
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
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                Quiz Dashboard
              </h1>
              <span className="px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-full">
                {quizzes.length} available
              </span>
            </div>

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* History Link */}
              <Link
                to="/contestant/history"
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-600 dark:text-gray-400"
                title="View History"
              >
                <History className="w-5 h-5" />
              </Link>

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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back, {getDisplayName()}!
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Ready to challenge yourself with some quizzes?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Attempts */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Quiz Attempts
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.totalAttempts}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  {stats.totalAttempts > 0 ? 'Keep it up!' : 'Start your journey'}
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
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  {stats.averageScore >= 80 ? 'Excellent!' : stats.averageScore >= 60 ? 'Good work!' : stats.totalAttempts > 0 ? 'Keep trying!' : 'Take your first quiz'}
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
                  {stats.bestScore === 100 ? 'Perfect!' : stats.bestScore >= 90 ? 'Almost there!' : stats.bestScore > 0 ? 'Personal best' : 'Set your record'}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                <Trophy className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          {/* Completed Quizzes */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Completed Quizzes
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.completedQuizzes}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                  out of {quizzes.length} available
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
                <Award className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Available Quizzes Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          {/* Section Header */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Available Quizzes
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose a quiz to test your knowledge
                </p>
              </div>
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

                {/* Difficulty Filter */}
                <select
                  value={filterDifficulty}
                  onChange={(e) => setFilterDifficulty(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
                >
                  <option value="all">All Levels</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quizzes Grid */}
          <div className="p-6">
            {filteredQuizzes.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {searchQuery || filterDifficulty !== 'all' ? 'No quizzes found' : 'No quizzes available'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {searchQuery || filterDifficulty !== 'all'
                    ? 'Try adjusting your search or filter'
                    : 'Check back later for new quizzes'
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredQuizzes.map((quizData, index) => {
                  const quiz = quizData.quiz || quizData;
                  const questions = quizData.totalQuestions || [];
                  const difficulty = getQuizDifficulty(questions.length);
                  const attemptInfo = getQuizAttemptInfo(quiz?.id);

                  return (
                    <div
                      key={quiz?.id || index}
                      className="bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-200 dark:border-gray-600 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
                    >
                      {/* Quiz Header */}
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                            {quiz?.title?.substring(0, 2)?.toUpperCase() || 'Q'}
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${difficulty.color === 'green'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                              : difficulty.color === 'yellow'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
                                : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'
                              }`}>
                              {difficulty.level}
                            </span>
                            {attemptInfo.attempted && (
                              <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full">
                                {attemptInfo.bestScore}%
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                          {quiz?.title || 'Untitled Quiz'}
                        </h3>


                        {attemptInfo.attempted && (
                          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-blue-700 dark:text-blue-300">
                                Previous attempts: {attemptInfo.attempts}
                              </span>
                              <span className="text-blue-700 dark:text-blue-300 font-medium">
                                Best: {attemptInfo.bestScore}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quiz Footer */}
                      <div className="px-6 pb-6">
                        {!attemptInfo.attempted && (
                          <Link
                            to={`/quiz/${quiz?.id}`}
                            className="w-full inline-flex items-center justify-center px-4 py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg space-x-2"
                          >
                            <Play className="w-4 h-4" />
                            <span>Start Quiz</span>
                          </Link>
                        )}
                        {attemptInfo.attempted && (
                          <div className="w-full inline-flex items-center justify-center px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium rounded-xl cursor-not-allowed space-x-2">
                            <span>Attempted</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ContestantDashboard;
