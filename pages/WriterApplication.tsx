import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApplications } from '../context/ApplicationContext';
import { Navigate, Link } from 'react-router-dom';
import { PenTool, Send, Loader2, CheckCircle2, Clock, XCircle, FileText, User, Mail } from 'lucide-react';

const WriterApplication: React.FC = () => {
  const { user } = useAuth();
  const { getUserApplication, submitApplication } = useApplications();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    motivation: '',
    experience: '',
    sampleTopics: ''
  });

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const existingApplication = getUserApplication(user.id);

  if (user.role === 'writer' || user.role === 'admin') {
    return <Navigate to="/profile" replace />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    submitApplication({
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      motivation: formData.motivation,
      experience: formData.experience,
      sampleTopics: formData.sampleTopics
    });

    setIsLoading(false);
  };

  const getStatusDisplay = () => {
    if (!existingApplication) return null;

    switch (existingApplication.status) {
      case 'pending':
        return {
          icon: <Clock className="w-12 h-12 text-yellow-500" />,
          title: 'Application Under Review',
          message: 'Our editorial team is reviewing your application. You will be notified once a decision is made.',
          badgeClass: 'bg-yellow-100 dark:bg-yellow-900/30'
        };
      case 'approved':
        return {
          icon: <CheckCircle2 className="w-12 h-12 text-green-500" />,
          title: 'Application Approved!',
          message: 'Congratulations! You are now a LUTTERME writer. Start creating content from your dashboard.',
          badgeClass: 'bg-green-100 dark:bg-green-900/30'
        };
      case 'rejected':
        return {
          icon: <XCircle className="w-12 h-12 text-red-500" />,
          title: 'Application Not Approved',
          message: existingApplication.reviewNotes || 'Thank you for your interest. Unfortunately, we cannot proceed with your application at this time.',
          badgeClass: 'bg-red-100 dark:bg-red-900/30'
        };
    }
  };

  const statusDisplay = getStatusDisplay();

  if (existingApplication) {
    const status = getStatusDisplay();
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${status?.badgeClass || 'bg-gray-100 dark:bg-gray-800'} mb-6`}>
            {status?.icon}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{status?.title}</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{status?.message}</p>
          
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-left mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
              <Calendar className="w-4 h-4" />
              Submitted: {existingApplication.submittedAt}
            </div>
          </div>

          {existingApplication.status === 'approved' && (
            <Link 
              to="/writer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-ghana-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
            >
              <PenTool className="w-5 h-5" /> Go to Dashboard
            </Link>
          )}

          {existingApplication.status === 'rejected' && (
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-ghana-red text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Return Home
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4 transition-colors">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-ghana-red/10 mb-4">
            <PenTool className="w-8 h-8 text-ghana-red" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Become a Writer</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
            Join our team of storytellers and share your voice with the LUTTERME community. 
            Fill out the application below to get started.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="bg-ghana-black p-4 text-white text-sm font-medium">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Applying as: <span className="font-bold">{user.name}</span>
              <span className="text-gray-400">({user.email})</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <div>
              <label htmlFor="motivation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Why do you want to write for LUTTERME? *
              </label>
              <textarea
                id="motivation"
                name="motivation"
                rows={4}
                required
                minLength={50}
                className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm"
                placeholder="Tell us about your passion for storytelling and why you want to contribute to LUTTERME..."
                value={formData.motivation}
                onChange={handleChange}
              />
              <p className="text-xs text-gray-500 mt-1">Minimum 50 characters</p>
            </div>

            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Writing Experience *
              </label>
              <textarea
                id="experience"
                name="experience"
                rows={4}
                required
                minLength={30}
                className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm"
                placeholder="Describe your writing background, any previous work, blogs, or relevant experience..."
                value={formData.experience}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="sampleTopics" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sample Topics You'd Like to Cover *
              </label>
              <textarea
                id="sampleTopics"
                name="sampleTopics"
                rows={4}
                required
                minLength={30}
                className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-ghana-yellow text-sm"
                placeholder="List 3-5 topics or story ideas you would like to write about (e.g., Tech startups in Accra, Northern Ghana cuisine, Black Stars analysis)..."
                value={formData.sampleTopics}
                onChange={handleChange}
              />
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-2">What happens next?</h4>
              <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                <li>1. Our editorial team will review your application</li>
                <li>2. You'll receive a decision within 3-5 business days</li>
                <li>3. If approved, you'll get access to the writer dashboard</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isLoading || !formData.motivation || !formData.experience || !formData.sampleTopics}
              className="w-full flex justify-center items-center gap-2 py-4 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-ghana-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit Application
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const Calendar = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

export default WriterApplication;
