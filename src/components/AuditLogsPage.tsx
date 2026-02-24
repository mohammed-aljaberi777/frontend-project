import { Shield, Activity, Filter } from 'lucide-react';
import { useReports } from '../contexts/ReportsContext';
import { Badge } from './ui/badge';
import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface AuditLogsPageProps {
  isDarkMode: boolean;
}

export function AuditLogsPage({ isDarkMode }: AuditLogsPageProps) {
  const { auditLogs, reports } = useReports();
  const [filterAction, setFilterAction] = useState<string>('all');

  const filteredLogs = filterAction === 'all' 
    ? auditLogs 
    : auditLogs.filter(log => log.action.toLowerCase() === filterAction.toLowerCase());

  const getActionBadge = (action: string) => {
    switch (action.toLowerCase()) {
      case 'approved':
        return (
          <Badge className="bg-[#238636] text-white border-[#2ea043]">
            {action}
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-[#da3633] text-white border-[#f85149]">
            {action}
          </Badge>
        );
      case 'created':
        return (
          <Badge className="bg-[#0969da] text-white border-[#1f6feb]">
            {action}
          </Badge>
        );
      case 'deleted':
        return (
          <Badge className="bg-[#6e7781] text-white border-[#8b949e]">
            {action}
          </Badge>
        );
      default:
        return (
          <Badge className={isDarkMode ? 'bg-[#2a3544] text-white' : 'bg-[#f6f8fa] text-[#1a1a1a]'}>
            {action}
          </Badge>
        );
    }
  };

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReportName = (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    return report?.meetingName || 'Unknown Report';
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'} p-8`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-[#da3633] rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Audit Logs</h1>
              <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                Admin-only access • Complete history of all actions
              </p>
            </div>
          </div>

          <div className={`mt-6 p-4 rounded-lg border ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className={`w-5 h-5 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
                <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  Total Events: {filteredLogs.length}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Filter className={`w-4 h-4 ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`} />
                <Select value={filterAction} onValueChange={setFilterAction}>
                  <SelectTrigger className={`w-[180px] ${
                    isDarkMode 
                      ? 'bg-[#0f1621] border-[#2a3544] text-white'
                      : 'bg-white border-[#d1d5db] text-[#1a1a1a]'
                  }`}>
                    <SelectValue placeholder="Filter by action" />
                  </SelectTrigger>
                  <SelectContent className={isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'}>
                    <SelectItem value="all" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                      All Actions
                    </SelectItem>
                    <SelectItem value="created" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                      Created
                    </SelectItem>
                    <SelectItem value="approved" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                      Approved
                    </SelectItem>
                    <SelectItem value="rejected" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                      Rejected
                    </SelectItem>
                    <SelectItem value="deleted" className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>
                      Deleted
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className={`rounded-lg border overflow-hidden ${
          isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
        }`}>
          {/* Table Header */}
          <div className={`grid grid-cols-[1fr_1.5fr_1fr_1fr_2fr] gap-4 px-6 py-4 border-b ${
            isDarkMode ? 'bg-[#151d2c] border-[#2a3544]' : 'bg-[#f8f9fa] border-[#e5e7eb]'
          }`}>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              TIMESTAMP
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              REPORT
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              ACTION
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              PERFORMED BY
            </div>
            <div className={`text-xs uppercase tracking-wider ${
              isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
            }`}>
              DETAILS
            </div>
          </div>

          {/* Table Body */}
          {filteredLogs.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Activity className={`w-12 h-12 mx-auto mb-4 ${
                isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'
              }`} />
              <p className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                No audit logs found for this filter
              </p>
            </div>
          ) : (
            <div>
              {filteredLogs.sort((a, b) => 
                new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime()
              ).map((log) => (
                <div
                  key={log.id}
                  className={`grid grid-cols-[1fr_1.5fr_1fr_1fr_2fr] gap-4 px-6 py-4 border-b ${
                    isDarkMode ? 'border-[#2a3544]' : 'border-[#e5e7eb]'
                  } hover:${isDarkMode ? 'bg-[#151d2c]' : 'bg-[#f8f9fa]'} transition-colors`}
                >
                  {/* Timestamp */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {formatDateTime(log.performedAt)}
                    </span>
                  </div>

                  {/* Report */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {getReportName(log.reportId)}
                    </span>
                  </div>

                  {/* Action */}
                  <div className="flex items-center">
                    {getActionBadge(log.action)}
                  </div>

                  {/* Performed By */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {log.performedBy}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex items-center">
                    <span className={`text-sm ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>
                      {log.details}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <div className={`rounded-lg border p-4 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Total Actions</p>
            <p className={`text-2xl mt-1 ${isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
              {auditLogs.length}
            </p>
          </div>

          <div className={`rounded-lg border p-4 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Approvals</p>
            <p className={`text-2xl mt-1 text-[#238636]`}>
              {auditLogs.filter(log => log.action === 'Approved').length}
            </p>
          </div>

          <div className={`rounded-lg border p-4 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Rejections</p>
            <p className={`text-2xl mt-1 text-[#da3633]`}>
              {auditLogs.filter(log => log.action === 'Rejected').length}
            </p>
          </div>

          <div className={`rounded-lg border p-4 ${
            isDarkMode ? 'bg-[#1a2332] border-[#2a3544]' : 'bg-white border-[#e5e7eb]'
          }`}>
            <p className={`text-xs ${isDarkMode ? 'text-[#8b94a8]' : 'text-[#666666]'}`}>Created</p>
            <p className={`text-2xl mt-1 text-[#0969da]`}>
              {auditLogs.filter(log => log.action === 'Created').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
