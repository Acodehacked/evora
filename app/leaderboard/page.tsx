'use client';

import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface Student {
  id?: string;
  name: string;
  college: string;
  year: string;
  dept: string;
  phone: string;
  timetaken: string;
  timestamp?: Date;
}

export default function LeaderboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState<Student>({
    name: '',
    college: '',
    year: '',
    dept: '',
    phone: '',
    timetaken: ''
  });
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'students'), orderBy('timetaken', 'asc'));
      const querySnapshot = await getDocs(q);
      const studentsData: Student[] = [];
      querySnapshot.forEach((doc) => {
        studentsData.push({ id: doc.id, ...doc.data() } as Student);
      });
      setStudents(studentsData);
      setIsOffline(false);
    } catch (error: unknown) {
      console.error('Error fetching students:', error);
      const err = error as { code?: string; message?: string };
      if (err.code === 'unavailable') {
        setIsOffline(true);
        setError('Working offline - data will sync when connection is restored');
      } else {
        setError(err.message ?? 'Failed to load data. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await addDoc(collection(db, 'students'), {
        ...formData,
        timestamp: new Date()
      });

      setFormData({
        name: '',
        college: '',
        year: '',
        dept: '',
        phone: '',
        timetaken: ''
      });

    } catch (error: unknown) {
      console.error('Error adding student:', error);
      const err = error as { code?: string; message?: string };
      if (err.code === 'unavailable') {
        setError('Data saved locally - will sync when connection is restored');
      } else {
        setError(err.message ?? 'Failed to save data. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleDelete = async (studentId: string, studentName: string) => {
    if (!studentId) return;

    const confirmed = window.confirm(`Are you sure you want to delete ${studentName}'s entry? This action cannot be undone.`);
    if (!confirmed) return;

    const secretWord = window.prompt('Enter the secret word to confirm deletion:');
    if (secretWord !== 'EV') {
      setError('Invalid secret word. Deletion cancelled.');
      return;
    }

    setDeletingId(studentId);
    setError(null);

    try {
      await deleteDoc(doc(db, 'students', studentId));
      await fetchStudents();
    } catch (error: unknown) {
      console.error('Error deleting student:', error);
      const err = error as { code?: string; message?: string };
      if (err.code === 'unavailable') {
        setError('Cannot delete while offline');
      } else {
        setError(err.message ?? 'Failed to delete entry. Please try again.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  const formatTime = (timeString: string) => {
    if (!timeString.match(/^\d{2}:\d{2}:\d{2}$/)) {
      return timeString;
    }
    return timeString;
  };

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">EVORA RC Race</h1>
          <p className="text-lg text-gray-300">Student Race Timing Leaderboard</p>
          {isOffline && (
            <div className="mt-4 p-3 bg-yellow-900 border border-yellow-600 text-yellow-200 rounded-md">
              ⚠️ Working offline - changes will sync when connection is restored
            </div>
          )}
          {error && (
            <div className="mt-4 p-3 bg-red-900 border border-red-600 text-red-200 rounded-md">
              {error}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Entry Form */}
          <div className="bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-white mb-6">Add New Entry</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                  Student Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="Enter student name"
                />
              </div>

              <div>
                <label htmlFor="college" className="block text-sm font-medium text-gray-300 mb-1">
                  College
                </label>
                <input
                  type="text"
                  id="college"
                  name="college"
                  value={formData.college}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="Enter college name"
                />
              </div>

              <div>
                <label htmlFor="year" className="block text-sm font-medium text-gray-300 mb-1">
                  Year
                </label>
                <input
                  type="text"
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="e.g., 2nd Year, Final Year"
                />
              </div>

              <div>
                <label htmlFor="dept" className="block text-sm font-medium text-gray-300 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  id="dept"
                  name="dept"
                  value={formData.dept}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="e.g., Computer Science, Mechanical"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="e.g., +1234567890"
                />
              </div>

              <div>
                <label htmlFor="timetaken" className="block text-sm font-medium text-gray-300 mb-1">
                  Time Taken (HH:MM:SS)
                </label>
                <input
                  type="text"
                  id="timetaken"
                  name="timetaken"
                  value={formData.timetaken}
                  onChange={handleInputChange}
                  required
                  pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$"
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-white bg-gray-700 placeholder-gray-400"
                  placeholder="00:00:00"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Adding...' : 'Add Entry'}
              </button>
            </form>
          </div>

          {/* Leaderboard */}
          <div className="bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold text-white mb-6">Leaderboard</h2>

            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                <p className="mt-2 text-gray-300">Loading results...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {students.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No entries yet</p>
                ) : (
                  students.map((student, index) => (
                    <div
                      key={student.id}
                      className={`p-4 rounded-lg border ${
                        index === 0
                          ? 'bg-yellow-900 border-yellow-600'
                          : index === 1
                          ? 'bg-gray-700 border-gray-500'
                          : index === 2
                          ? 'bg-orange-900 border-orange-600'
                          : 'bg-gray-700 border-gray-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              index === 0
                                ? 'bg-yellow-500 text-white'
                                : index === 1
                                ? 'bg-gray-400 text-white'
                                : 'bg-blue-500 text-white'
                            }`}
                          >
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">{student.name}</h3>
                            <p className="text-sm text-gray-300">
                              {student.college} • {student.year} • {student.dept}
                            </p>
                            <p className="text-xs text-gray-400">
                              {student.phone}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="text-lg font-bold text-white">
                              {formatTime(student.timetaken)}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDelete(student.id!, student.name)}
                            disabled={deletingId === student.id}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete entry"
                          >
                            {deletingId === student.id ? (
                              <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}