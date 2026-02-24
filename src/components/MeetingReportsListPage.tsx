import { useState } from 'react';
import { FileText, Upload, Eye, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useReports } from '../contexts/ReportsContext';
import { ConfirmDialog } from './ConfirmDialog';
import { toast } from 'sonner@2.0.3';

interface MeetingReportsListPageProps {
  isDarkMode: boolean;
  onNavigateToUpload: () => void;
  onNavigateToReview: (reportId: string) => void;
}

export function MeetingReportsListPage({ isDarkMode, onNavigateToUpload, onNavigateToReview }: MeetingReportsListPageProps) {
  const { reports, deleteReport } = useReports();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);

  const handleDeleteClick = (id: string) => {
    setDeletingReportId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingReportId) {
      deleteReport(deletingReportId);
      toast.success('Report deleted successfully');
      setIsDeleteDialogOpen(false);
      setDeletingReportId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-[#238636] text-white border-[#2ea043] hover:bg-[#2ea043]">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-[#da3633] text-white border-[#f85149] hover:bg-[#f85149]">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-[#9e6a03] text-white border-[#bf8700] hover:bg-[#bf8700]">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#3b82f6] rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Meeting Reports</h1>
              <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                AI-powered transcription and approval system
              </p>
            </div>
          </div>
          <Button
            onClick={onNavigateToUpload}
            className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Report
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className={`rounded-lg border p-6 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Total Reports</p>
                <p className={`text-3xl mt-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {reports.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#3b82f6]/10 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#3b82f6]" />
              </div>
            </div>
          </div>

          <div className={`rounded-lg border p-6 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Pending Review</p>
                <p className={`text-3xl mt-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {reports.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#9e6a03]/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#9e6a03]" />
              </div>
            </div>
          </div>

          <div className={`rounded-lg border p-6 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Approved</p>
                <p className={`text-3xl mt-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {reports.filter(r => r.status === 'approved').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-[#238636]/10 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#238636]" />
              </div>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className={`rounded-lg border overflow-hidden ${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        }`}>
          {/* Table Header */}
          <div className={`grid grid-cols-[2fr_1fr_1fr_1fr_1.5fr] gap-4 px-6 py-4 border-b ${
            isDarkMode ? 'bg-[#151d2c] border-[#2a3544]' : 'bg-[#f8f9fa] border-[#e5e7eb]'
          }`}>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              MEETING NAME
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              DATE
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              UPLOADED BY
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              STATUS
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              ACTIONS
            </div>
          </div>

          {/* Table Body */}
          {reports.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <FileText className={`w-12 h-12 mx-auto mb-4 ${
                isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
              }`} />
              <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                No reports yet. Upload your first meeting recording to get started.
              </p>
            </div>
          ) : (
            <div>
              {reports.map((report) => (
                <div
                  key={report.id}
                  className={`grid grid-cols-[2fr_1fr_1fr_1fr_1.5fr] gap-4 px-6 py-4 border-b ${
                    isDarkMode ? 'border-[#2a3544]' : 'border-[#e5e7eb]'
                  } hover:${isDarkMode ? 'bg-[#151d2c]' : 'bg-[#f8f9fa]'} transition-colors`}
                >
                  {/* Meeting Name */}
                  <div className="flex items-center">
                    <div>
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                        {report.meetingName}
                      </p>
                      <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                        {report.metadata.duration} • {report.metadata.attendees.length} attendees
                      </p>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {formatDate(report.date)}
                    </span>
                  </div>

                  {/* Uploaded By */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {report.uploadedBy.split(' ')[0]}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center">
                    {getStatusBadge(report.status)}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigateToReview(report.id)}
                      className={`text-xs ${
                        isDarkMode 
                          ? 'border-[#1f6feb] bg-[#0d1117] text-[#58a6ff] hover:bg-[#1f2937] hover:border-[#1f6feb]' 
                          : 'border-[#0969da] bg-white text-[#0969da] hover:bg-[#f6f8fa]'
                      }`}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Review
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(report.id)}
                      className={`text-xs ${
                        isDarkMode 
                          ? 'border-[#da3633] bg-[#0d1117] text-[#f85149] hover:bg-[#1f2937] hover:border-[#da3633]' 
                          : 'border-[#cf222e] bg-white text-[#cf222e] hover:bg-[#fef2f2]'
                      }`}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Report"
        description="Are you sure you want to delete this report? This action cannot be undone."
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
