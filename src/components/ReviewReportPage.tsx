import { useState } from 'react';
import { ArrowLeft, Save, CheckCircle, XCircle, FileText, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { useReports } from '../contexts/ReportsContext';
import { useUser } from '../contexts/UserContext';
import { toast } from 'sonner@2.0.3';

interface ReviewReportPageProps {
  isDarkMode: boolean;
  reportId: string;
  onNavigateBack: () => void;
}

export function ReviewReportPage({ isDarkMode, reportId, onNavigateBack }: ReviewReportPageProps) {
  const { getReportById, updateReport, approveReport, rejectReport } = useReports();
  const { user } = useUser();
  const report = getReportById(reportId);

  const [transcription, setTranscription] = useState(report?.transcription || '');
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  if (!report) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
        <div className="max-w-7xl mx-auto text-center">
          <FileText className={`w-16 h-16 mx-auto mb-4 ${
            isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
          }`} />
          <h2 className={`text-xl mb-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Report Not Found
          </h2>
          <Button onClick={onNavigateBack} className="mt-4">
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    updateReport(reportId, { transcription });
    toast.success('Changes saved successfully');
  };

  const handleApprove = () => {
    approveReport(reportId, user?.name || 'Current User', reviewNotes);
    toast.success('Report approved successfully');
    setIsApproveDialogOpen(false);
    setTimeout(() => onNavigateBack(), 1000);
  };

  const handleReject = () => {
    rejectReport(reportId, user?.name || 'Current User', reviewNotes);
    toast.success('Report rejected');
    setIsRejectDialogOpen(false);
    setTimeout(() => onNavigateBack(), 1000);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={onNavigateBack}
            className={`mb-4 ${
              isDarkMode ? 'text-[#8b94a8] hover:text-white' : 'text-[#666666] hover:text-[#1a1a1a]'
            }`}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Reports
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>{report.meetingName}</h1>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                Review and approve meeting transcription
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSave}
                className={isDarkMode 
                  ? 'border-[#2a3544] text-[#c9d1d9] hover:bg-[#1f2937]' 
                  : 'border-[#d1d5db] text-[#1a1a1a] hover:bg-[#f6f8fa]'
                }
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
              <Button
                onClick={() => setIsRejectDialogOpen(true)}
                className="bg-[#da3633] hover:bg-[#b62324] text-white"
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
              <Button
                onClick={() => setIsApproveDialogOpen(true)}
                className="bg-[#238636] hover:bg-[#2ea043] text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve
              </Button>
            </div>
          </div>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-2 gap-6">
          {/* Left Side - Editable Transcription */}
          <div className={`rounded-lg border p-6 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Meeting Transcription
              </h2>
              <span className={`text-xs px-2 py-1 rounded ${
                isDarkMode ? 'bg-[#151d2c] text-[#8b94a8]' : 'bg-[#f6f8fa] text-[#666666]'
              }`}>
                Editable
              </span>
            </div>

            <Textarea
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              rows={25}
              className={`${
                isDarkMode 
                  ? 'bg-[#0f1621] border-[#2a3544] text-white'
                  : 'bg-white border-[#d1d5db] text-[#1a1a1a]'
              } font-mono text-sm leading-relaxed`}
              placeholder="Transcription will appear here..."
            />

            <div className={`mt-4 p-3 rounded-lg ${
              isDarkMode ? 'bg-[#151d2c]' : 'bg-[#f6f8fa]'
            }`}>
              <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                💡 Tip: Edit the transcription to fix any errors before approving
              </p>
            </div>
          </div>

          {/* Right Side - PDF Preview with Metadata */}
          <div className="space-y-6">
            {/* Metadata Card */}
            <div className={`rounded-lg border p-6 ${
              isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
            }`}>
              <h2 className={`text-lg mb-4 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Meeting Details
              </h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className={`w-5 h-5 mt-0.5 ${
                    isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                  }`} />
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      Date
                    </p>
                    <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {formatDate(report.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className={`w-5 h-5 mt-0.5 ${
                    isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                  }`} />
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      Duration
                    </p>
                    <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {report.metadata.duration}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className={`w-5 h-5 mt-0.5 ${
                    isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                  }`} />
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      Location
                    </p>
                    <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {report.metadata.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className={`w-5 h-5 mt-0.5 ${
                    isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                  }`} />
                  <div>
                    <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      Attendees ({report.metadata.attendees.length})
                    </p>
                    <div className="mt-2 space-y-1">
                      {report.metadata.attendees.map((attendee, index) => (
                        <p key={index} className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                          • {attendee}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <p className={`text-xs mb-2 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    Meeting Agenda
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                    {report.metadata.agenda}
                  </p>
                </div>
              </div>
            </div>

            {/* PDF Preview */}
            <div className={`rounded-lg border p-6 ${
              isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
            }`}>
              <h2 className={`text-lg mb-4 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                PDF Preview
              </h2>

              {/* Mock PDF Preview */}
              <div className={`border-2 rounded-lg p-8 min-h-[400px] ${
                isDarkMode ? 'border-[#2a3544] bg-[#0f1621]' : 'border-[#d1d5db] bg-[#f9fafb]'
              }`}>
                <div className="text-center mb-6">
                  <div className={`text-2xl mb-2 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                    {report.meetingName}
                  </div>
                  <div className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    Meeting Report
                  </div>
                  <div className={`text-xs mt-2 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    {formatDate(report.date)}
                  </div>
                </div>

                <div className={`border-t pt-4 ${
                  isDarkMode ? 'border-[#2a3544]' : 'border-[#d1d5db]'
                }`}>
                  <p className={`text-xs mb-3 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    TRANSCRIPTION
                  </p>
                  <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                    {transcription.substring(0, 300)}...
                  </p>
                </div>

                <div className={`mt-6 p-4 rounded-lg text-center ${
                  isDarkMode ? 'bg-[#151d2c]' : 'bg-white'
                }`}>
                  <FileText className={`w-8 h-8 mx-auto mb-2 ${
                    isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
                  }`} />
                  <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                    Full PDF will be generated after approval
                  </p>
                </div>
              </div>
            </div>

            {/* Upload Information */}
            <div className={`rounded-lg border p-4 ${
              isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
            }`}>
              <div className="flex justify-between text-xs">
                <span className={isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}>
                  Uploaded by {report.uploadedBy}
                </span>
                <span className={isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}>
                  {new Date(report.uploadedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className={`${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        } max-w-md`}>
          <DialogHeader>
            <DialogTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
              Approve Report
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
              Are you sure you want to approve this report? This action will mark it as finalized.
            </p>

            <div>
              <Label htmlFor="approve-notes" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                Review Notes (Optional)
              </Label>
              <Textarea
                id="approve-notes"
                placeholder="Add any comments or notes..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={3}
                className={`mt-2 ${
                  isDarkMode 
                    ? 'bg-[#0f1621] border-[#2a3544] text-white'
                    : 'bg-white border-[#d1d5db] text-[#1a1a1a]'
                }`}
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setIsApproveDialogOpen(false)}
              className={isDarkMode 
                ? 'border-[#2a3544] text-[#c9d1d9]' 
                : 'border-[#d1d5db] text-[#1a1a1a]'
              }
            >
              Cancel
            </Button>
            <Button
              onClick={handleApprove}
              className="bg-[#238636] hover:bg-[#2ea043] text-white"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className={`${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        } max-w-md`}>
          <DialogHeader>
            <DialogTitle className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
              Reject Report
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
              Please provide a reason for rejecting this report so the submitter can make corrections.
            </p>

            <div>
              <Label htmlFor="reject-notes" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                Rejection Reason *
              </Label>
              <Textarea
                id="reject-notes"
                placeholder="Explain what needs to be fixed..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={4}
                className={`mt-2 ${
                  isDarkMode 
                    ? 'bg-[#0f1621] border-[#2a3544] text-white'
                    : 'bg-white border-[#d1d5db] text-[#1a1a1a]'
                }`}
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setIsRejectDialogOpen(false)}
              className={isDarkMode 
                ? 'border-[#2a3544] text-[#c9d1d9]' 
                : 'border-[#d1d5db] text-[#1a1a1a]'
              }
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={!reviewNotes.trim()}
              className="bg-[#da3633] hover:bg-[#b62324] text-white"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Reject Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
