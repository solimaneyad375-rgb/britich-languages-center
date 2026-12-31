/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, StudentSession } from '../types';

export const STUDENT_SESSION_KEY = 'bcl_student_session';

interface StudentAuthContextType {
  student: StudentSession | null;
  isStudentSignedIn: boolean;
  signInStudent: (student: Student) => StudentSession;
  signOutStudent: () => void;
  isAuthModalOpen: boolean;
  authModalTab: 'register' | 'login';
  openAuthModal: (tab?: 'register' | 'login') => void;
  closeAuthModal: () => void;
}

const StudentAuthContext = createContext<StudentAuthContextType | undefined>(undefined);

function readSession(): StudentSession | null {
  try {
    const raw = sessionStorage.getItem(STUDENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentSession;
    if (parsed && parsed.id && parsed.fullName) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export const StudentAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [student, setStudent] = useState<StudentSession | null>(() => readSession());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'register' | 'login'>('register');

  useEffect(() => {
    const sync = () => setStudent(readSession());
    window.addEventListener('bcl_student_session_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('bcl_student_session_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const signInStudent = (s: Student): StudentSession => {
    const session: StudentSession = {
      id: s.id,
      studentIdNumber: s.studentIdNumber,
      fullName: s.fullNameAr || s.fullNameEn,
      username: s.username || s.studentIdNumber,
      phone: s.phone || '',
      status: s.status || 'active',
      loggedInAt: new Date().toISOString(),
    };
    try {
      sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(session));
    } catch {}
    setStudent(session);
    window.dispatchEvent(new Event('bcl_student_session_updated'));
    return session;
  };

  const signOutStudent = () => {
    try {
      sessionStorage.removeItem(STUDENT_SESSION_KEY);
    } catch {}
    setStudent(null);
    window.dispatchEvent(new Event('bcl_student_session_updated'));
  };

  const openAuthModal = (tab: 'register' | 'login' = 'register') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <StudentAuthContext.Provider
      value={{
        student,
        isStudentSignedIn: !!student,
        signInStudent,
        signOutStudent,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </StudentAuthContext.Provider>
  );
};

export const useStudentAuth = (): StudentAuthContextType => {
  const ctx = useContext(StudentAuthContext);
  if (!ctx) {
    throw new Error('useStudentAuth must be used within a StudentAuthProvider');
  }
  return ctx;
};
