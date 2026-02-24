import { createContext, useContext, useState, ReactNode } from 'react';

export type ReportStatus = 'pending' | 'approved' | 'rejected';

export interface Report {
  id: string;
  meetingName: string;
  date: string;
  status: ReportStatus;
  uploadedBy: string;
  uploadedAt: string;
  audioFile?: File;
  transcription: string;
  metadata: {
    duration: string;
    attendees: string[];
    location: string;
    agenda: string;
  };
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface AuditLog {
  id: string;
  reportId: string;
  action: string;
  performedBy: string;
  performedAt: string;
  details: string;
}

interface ReportsContextType {
  reports: Report[];
  auditLogs: AuditLog[];
  addReport: (report: Omit<Report, 'id' | 'uploadedAt'>) => void;
  updateReport: (id: string, updates: Partial<Report>) => void;
  deleteReport: (id: string) => void;
  getReportById: (id: string) => Report | undefined;
  approveReport: (id: string, reviewedBy: string, notes?: string) => void;
  rejectReport: (id: string, reviewedBy: string, notes?: string) => void;
  addAuditLog: (log: Omit<AuditLog, 'id'>) => void;
}

const ReportsContext = createContext<ReportsContextType | undefined>(undefined);

export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      meetingName: 'Q1 Budget Review Meeting',
      date: '2024-01-15',
      status: 'pending',
      uploadedBy: 'Dr. Ahmed Al-Rashid',
      uploadedAt: '2024-01-15T10:30:00',
      transcription: 'Welcome everyone to the Q1 Budget Review Meeting. Today we will discuss the budget allocation for the upcoming quarter...',
      metadata: {
        duration: '45 minutes',
        attendees: ['Dr. Ahmed Al-Rashid', 'Prof. Sarah Johnson', 'Dr. Mohammed Ali'],
        location: 'Conference Room A',
        agenda: 'Q1 Budget Review and Planning'
      }
    },
    {
      id: '2',
      meetingName: 'Faculty Development Workshop',
      date: '2024-01-20',
      status: 'approved',
      uploadedBy: 'Prof. Sarah Johnson',
      uploadedAt: '2024-01-20T14:00:00',
      transcription: 'Good afternoon everyone. This workshop focuses on innovative teaching methodologies and their implementation...',
      metadata: {
        duration: '90 minutes',
        attendees: ['Prof. Sarah Johnson', 'Dr. Lisa Chen', 'Dr. Michael Brown'],
        location: 'Auditorium B',
        agenda: 'Teaching Innovation and Best Practices'
      },
      reviewedBy: 'Dean Administrator',
      reviewedAt: '2024-01-21T09:00:00',
      reviewNotes: 'Excellent documentation. Approved for records.'
    },
    {
      id: '3',
      meetingName: 'Student Affairs Committee',
      date: '2024-01-25',
      status: 'rejected',
      uploadedBy: 'Dr. Mohammed Ali',
      uploadedAt: '2024-01-25T11:00:00',
      transcription: 'This meeting discusses various student affairs including campus activities...',
      metadata: {
        duration: '60 minutes',
        attendees: ['Dr. Mohammed Ali', 'Dr. Emily White'],
        location: 'Room 205',
        agenda: 'Student Activities and Welfare'
      },
      reviewedBy: 'Dean Administrator',
      reviewedAt: '2024-01-26T10:00:00',
      reviewNotes: 'Incomplete transcription. Please resubmit with full content.'
    }
  ]);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: '1',
      reportId: '2',
      action: 'Approved',
      performedBy: 'Dean Administrator',
      performedAt: '2024-01-21T09:00:00',
      details: 'Report approved with notes: Excellent documentation. Approved for records.'
    },
    {
      id: '2',
      reportId: '3',
      action: 'Rejected',
      performedBy: 'Dean Administrator',
      performedAt: '2024-01-26T10:00:00',
      details: 'Report rejected with notes: Incomplete transcription. Please resubmit with full content.'
    }
  ]);

  const addReport = (report: Omit<Report, 'id' | 'uploadedAt'>) => {
    const newReport: Report = {
      ...report,
      id: Date.now().toString(),
      uploadedAt: new Date().toISOString()
    };
    setReports(prev => [...prev, newReport]);
    
    addAuditLog({
      reportId: newReport.id,
      action: 'Created',
      performedBy: report.uploadedBy,
      performedAt: new Date().toISOString(),
      details: `Report "${report.meetingName}" created and uploaded`
    });
  };

  const updateReport = (id: string, updates: Partial<Report>) => {
    setReports(prev => prev.map(report => 
      report.id === id ? { ...report, ...updates } : report
    ));
  };

  const deleteReport = (id: string) => {
    const report = reports.find(r => r.id === id);
    setReports(prev => prev.filter(report => report.id !== id));
    
    if (report) {
      addAuditLog({
        reportId: id,
        action: 'Deleted',
        performedBy: 'Current User',
        performedAt: new Date().toISOString(),
        details: `Report "${report.meetingName}" deleted`
      });
    }
  };

  const getReportById = (id: string) => {
    return reports.find(report => report.id === id);
  };

  const approveReport = (id: string, reviewedBy: string, notes?: string) => {
    const report = reports.find(r => r.id === id);
    updateReport(id, {
      status: 'approved',
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes
    });

    if (report) {
      addAuditLog({
        reportId: id,
        action: 'Approved',
        performedBy: reviewedBy,
        performedAt: new Date().toISOString(),
        details: `Report "${report.meetingName}" approved${notes ? ` with notes: ${notes}` : ''}`
      });
    }
  };

  const rejectReport = (id: string, reviewedBy: string, notes?: string) => {
    const report = reports.find(r => r.id === id);
    updateReport(id, {
      status: 'rejected',
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes
    });

    if (report) {
      addAuditLog({
        reportId: id,
        action: 'Rejected',
        performedBy: reviewedBy,
        performedAt: new Date().toISOString(),
        details: `Report "${report.meetingName}" rejected${notes ? ` with notes: ${notes}` : ''}`
      });
    }
  };

  const addAuditLog = (log: Omit<AuditLog, 'id'>) => {
    const newLog: AuditLog = {
      ...log,
      id: Date.now().toString()
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  return (
    <ReportsContext.Provider value={{
      reports,
      auditLogs,
      addReport,
      updateReport,
      deleteReport,
      getReportById,
      approveReport,
      rejectReport,
      addAuditLog
    }}>
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (context === undefined) {
    throw new Error('useReports must be used within a ReportsProvider');
  }
  return context;
}
