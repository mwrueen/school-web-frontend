import React, { useState, useCallback } from 'react';
import { ClassSchedule, ClassInfo, Subject } from '../../types';

interface WeeklyScheduleGridProps {
  schedules: ClassSchedule[];
  classes: ClassInfo[];
  subjects: Subject[];
  onScheduleEdit: (schedule: ClassSchedule) => void;
  onScheduleDelete: (scheduleId: number) => void;
  onScheduleMove?: (scheduleId: number, newDay: number, newTime: string) => void;
}

interface TimeSlot {
  hour: number;
  minute: number;
  display: string;
}

const WeeklyScheduleGrid: React.FC<WeeklyScheduleGridProps> = ({
  schedules,
  classes,
  subjects,
  onScheduleEdit,
  onScheduleDelete,
  onScheduleMove
}) => {
  const [draggedSchedule, setDraggedSchedule] = useState<ClassSchedule | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<{ day: number; time: string } | null>(null);

  const daysOfWeek = [
    { value: 1, label: 'Monday', short: 'Mon' },
    { value: 2, label: 'Tuesday', short: 'Tue' },
    { value: 3, label: 'Wednesday', short: 'Wed' },
    { value: 4, label: 'Thursday', short: 'Thu' },
    { value: 5, label: 'Friday', short: 'Fri' },
    { value: 6, label: 'Saturday', short: 'Sat' }
  ];

  // Generate time slots from 8:00 AM to 6:00 PM
  const timeSlots: TimeSlot[] = [];
  for (let hour = 8; hour <= 18; hour++) {
    timeSlots.push({
      hour,
      minute: 0,
      display: `${hour.toString().padStart(2, '0')}:00`
    });
    if (hour < 18) {
      timeSlots.push({
        hour,
        minute: 30,
        display: `${hour.toString().padStart(2, '0')}:30`
      });
    }
  }

  const getScheduleForSlot = (day: number, timeSlot: TimeSlot): ClassSchedule | null => {
    return schedules.find(schedule => {
      if (schedule.day_of_week !== day) return false;
      
      const startTime = schedule.start_time;
      const endTime = schedule.end_time;
      const slotTime = timeSlot.display;
      
      return startTime <= slotTime && slotTime < endTime;
    }) || null;
  };

  const getClassInfo = (classId: number): ClassInfo | undefined => {
    return classes.find(cls => cls.id === classId);
  };

  const getSubjectInfo = (subjectId: number): Subject | undefined => {
    return subjects.find(subject => subject.id === subjectId);
  };

  const handleDragStart = useCallback((e: React.DragEvent, schedule: ClassSchedule) => {
    setDraggedSchedule(schedule);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, day: number, timeSlot: TimeSlot) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSlot({ day, time: timeSlot.display });
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverSlot(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, day: number, timeSlot: TimeSlot) => {
    e.preventDefault();
    if (draggedSchedule && onScheduleMove) {
      onScheduleMove(draggedSchedule.id, day, timeSlot.display);
    }
    setDraggedSchedule(null);
    setDragOverSlot(null);
  }, [draggedSchedule, onScheduleMove]);

  const handleDragEnd = useCallback(() => {
    setDraggedSchedule(null);
    setDragOverSlot(null);
  }, []);

  const renderScheduleBlock = (schedule: ClassSchedule) => {
    const classInfo = getClassInfo(schedule.class_id);
    const subjectInfo = getSubjectInfo(schedule.subject_id);
    
    return (
      <div
        key={schedule.id}
        draggable={!!onScheduleMove}
        onDragStart={(e) => handleDragStart(e, schedule)}
        onDragEnd={handleDragEnd}
        className={`
          absolute left-1 right-1 bg-blue-100 border-l-4 border-blue-500 rounded p-2 cursor-pointer
          hover:bg-blue-200 transition-colors text-xs
          ${draggedSchedule?.id === schedule.id ? 'opacity-50' : ''}
        `}
        style={{
          top: '2px',
          bottom: '2px',
          zIndex: 10
        }}
        onClick={() => onScheduleEdit(schedule)}
      >
        <div className="font-semibold text-blue-800 truncate">
          {subjectInfo?.name || 'Unknown Subject'}
        </div>
        <div className="text-blue-600 truncate">
          {classInfo?.name || 'Unknown Class'}
        </div>
        <div className="text-blue-500 text-xs">
          {schedule.start_time} - {schedule.end_time}
        </div>
        {schedule.room && (
          <div className="text-blue-500 text-xs truncate">
            📍 {schedule.room}
          </div>
        )}
        
        {/* Delete button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onScheduleDelete(schedule.id);
          }}
          className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 flex items-center justify-center"
          title="Delete schedule"
        >
          ×
        </button>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-gray-50 border-b">
        <h2 className="text-xl font-semibold text-gray-800">Weekly Schedule</h2>
        <p className="text-sm text-gray-600 mt-1">
          Click on a schedule to edit, or drag to move to a different time slot
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-full">
          {/* Header */}
          <div className="grid grid-cols-7 border-b bg-gray-50">
            <div className="p-3 text-sm font-medium text-gray-700 border-r">Time</div>
            {daysOfWeek.map((day) => (
              <div key={day.value} className="p-3 text-sm font-medium text-gray-700 text-center border-r last:border-r-0">
                <div className="hidden sm:block">{day.label}</div>
                <div className="sm:hidden">{day.short}</div>
              </div>
            ))}
          </div>

          {/* Time slots */}
          {timeSlots.map((timeSlot) => (
            <div key={timeSlot.display} className="grid grid-cols-7 border-b last:border-b-0 h-16">
              {/* Time column */}
              <div className="p-2 text-xs text-gray-600 border-r bg-gray-50 flex items-center">
                {timeSlot.display}
              </div>

              {/* Day columns */}
              {daysOfWeek.map((day) => {
                const schedule = getScheduleForSlot(day.value, timeSlot);
                const isDragOver = dragOverSlot?.day === day.value && dragOverSlot?.time === timeSlot.display;
                
                return (
                  <div
                    key={`${day.value}-${timeSlot.display}`}
                    className={`
                      relative border-r last:border-r-0 min-h-full
                      ${isDragOver ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50'}
                      ${onScheduleMove ? 'cursor-pointer' : ''}
                    `}
                    onDragOver={(e) => handleDragOver(e, day.value, timeSlot)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, day.value, timeSlot)}
                  >
                    {schedule && renderScheduleBlock(schedule)}
                    
                    {/* Drop zone indicator */}
                    {isDragOver && (
                      <div className="absolute inset-0 border-2 border-dashed border-blue-400 bg-blue-50 opacity-75 flex items-center justify-center">
                        <span className="text-blue-600 text-xs font-medium">Drop here</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="p-4 bg-gray-50 border-t">
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-100 border-l-2 border-blue-500 rounded"></div>
            <span>Scheduled Class</span>
          </div>
          <div className="flex items-center gap-2">
            <span>💡</span>
            <span>Click to edit, drag to move</span>
          </div>
          <div className="flex items-center gap-2">
            <span>×</span>
            <span>Click to delete</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyScheduleGrid;