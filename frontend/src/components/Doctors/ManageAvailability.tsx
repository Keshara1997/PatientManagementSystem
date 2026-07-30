import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit, Clock } from 'lucide-react';
import { AvailabilitySlot, AvailabilitySlotCreate } from '../../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const ManageAvailability: React.FC = () => {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingSlot, setEditingSlot] = useState<AvailabilitySlot | null>(null);
  const [formData, setFormData] = useState<AvailabilitySlotCreate>({
    day_of_week: 0,
    start_time: '09:00',
    end_time: '17:00',
    slot_duration_minutes: 30
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async (): Promise<void> => {
    try {
      const response = await axios.get<AvailabilitySlot[]>('/availability/my-slots');
      setSlots(response.data);
    } catch (error) {
      toast.error('Failed to load availability slots');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    try {
      const url = editingSlot 
        ? `/availability/slots/${editingSlot.id}`
        : '/availability/slots';
      
      const method = editingSlot ? 'put' : 'post';
      await axios[method](url, formData);
      
      toast.success(editingSlot ? 'Slot updated successfully' : 'Slot added successfully');
      setShowForm(false);
      setEditingSlot(null);
      setFormData({
        day_of_week: 0,
        start_time: '09:00',
        end_time: '17:00',
        slot_duration_minutes: 30
      });
      fetchSlots();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to save slot');
    }
  };

  const handleDelete = async (slotId: number): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this availability slot?')) {
      return;
    }

    try {
      await axios.delete(`/availability/slots/${slotId}`);
      toast.success('Slot deleted successfully');
      fetchSlots();
    } catch (error) {
      toast.error('Failed to delete slot');
    }
  };

  const handleEdit = (slot: AvailabilitySlot): void => {
    setEditingSlot(slot);
    setFormData({
      day_of_week: slot.day_of_week,
      start_time: slot.start_time,
      end_time: slot.end_time,
      slot_duration_minutes: slot.slot_duration_minutes
    });
    setShowForm(true);
  };

  const getDayName = (dayIndex: number): string => {
    return DAYS[dayIndex] || 'Unknown';
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Manage Availability</h2>
          <p className="text-sm text-gray-600">Set your working hours and appointment slots</p>
        </div>
        <button
          onClick={() => {
            setEditingSlot(null);
            setFormData({
              day_of_week: 0,
              start_time: '09:00',
              end_time: '17:00',
              slot_duration_minutes: 30
            });
            setShowForm(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Slot
        </button>
      </div>

      {/* Slots List */}
      {slots.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800">No availability slots set</h3>
          <p className="text-gray-500 mt-1">Add your working hours so patients can book appointments</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="divide-y divide-gray-200">
            {slots.map((slot) => (
              <div key={slot.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{getDayName(slot.day_of_week)}</p>
                    <p className="text-sm text-gray-600">
                      {slot.start_time} - {slot.end_time}
                    </p>
                    <p className="text-sm text-gray-500">
                      {slot.slot_duration_minutes} min slots
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(slot)}
                    className="p-2 text-gray-600 hover:text-blue-600 transition"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(slot.id)}
                    className="p-2 text-gray-600 hover:text-red-600 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                {editingSlot ? 'Edit Availability Slot' : 'Add Availability Slot'}
              </h3>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingSlot(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Day of Week
                </label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({ ...formData, day_of_week: parseInt(e.target.value) })}
                  className="input-field"
                  required
                >
                  {DAYS.map((day, index) => (
                    <option key={index} value={index}>{day}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slot Duration (minutes)
                </label>
                <select
                  value={formData.slot_duration_minutes}
                  onChange={(e) => setFormData({ ...formData, slot_duration_minutes: parseInt(e.target.value) })}
                  className="input-field"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingSlot(null);
                  }}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  {editingSlot ? 'Update' : 'Add'} Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAvailability;