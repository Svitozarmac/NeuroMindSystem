import { useState, useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import { databaseService } from '../../services/databaseService';
import { useSnapshot } from '../../context/SnapshotContext';

interface SnapshotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SnapshotModal = ({ isOpen, onClose }: SnapshotModalProps) => {
  const { setSnapshot } = useSnapshot();
  const [selectedDate, setSelectedDate] = useState('');
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSnapshot, setIsLoadingSnapshot] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadAvailableDates();
      setError(null);
    }
  }, [isOpen]);

  const loadAvailableDates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const dates = await databaseService.listAvailableSnapshotDates();
      setAvailableDates(dates);
    } catch (err) {
      console.error('Error loading snapshot dates:', err);
      setError('Failed to load available snapshots');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateSelect = async (date: string) => {
    setIsLoadingSnapshot(true);
    setError(null);
    try {
      const snapshot = await databaseService.getSnapshotByDate(date);
      if (snapshot && snapshot.length > 0) {
        setSnapshot(date, snapshot);
        onClose();
      } else {
        setError('No snapshot found for this date');
      }
    } catch (err) {
      console.error('Error loading snapshot:', err);
      setError('Error loading snapshot. Please try again.');
    } finally {
      setIsLoadingSnapshot(false);
    }
  };

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setSelectedDate(date);
    if (date) {
      handleDateSelect(date);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">View Table Snapshot</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isLoadingSnapshot}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateInputChange}
              max={new Date().toISOString().split('T')[0]}
              disabled={isLoadingSnapshot}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-4 text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm">Loading available dates...</p>
            </div>
          )}

          {!isLoading && availableDates.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Available Snapshots ({availableDates.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-md p-2">
                {availableDates.map((date) => (
                  <button
                    key={date}
                    onClick={() => handleDateSelect(date)}
                    disabled={isLoadingSnapshot}
                    className="w-full text-left p-3 border border-gray-200 rounded-md hover:bg-gray-50 flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{date}</div>
                    </div>
                    <Calendar className="h-4 w-4 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!isLoading && availableDates.length === 0 && !error && (
            <div className="text-center py-4 text-gray-500">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No snapshots available yet</p>
              <p className="text-xs mt-1">Snapshots are created automatically each day</p>
            </div>
          )}

          {isLoadingSnapshot && (
            <div className="text-center py-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-sm text-blue-600">Loading snapshot...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnapshotModal;


