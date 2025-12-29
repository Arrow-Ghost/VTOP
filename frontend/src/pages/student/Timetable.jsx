import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTimetable } from '../../store/slices/studentSlice';
import { motion } from 'framer-motion';

/**
 * Timetable Page
 * Displays weekly timetable based on registered courses
 */
const Timetable = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { timetable } = useSelector((state) => state.student);

  useEffect(() => {
    if (user?.student?.id) {
      dispatch(fetchTimetable(user.student.id));
    }
  }, [dispatch, user]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '08:00-09:00',
    '09:00-10:00',
    '10:00-11:00',
    '11:00-12:00',
    '12:00-13:00',
    '13:00-14:00',
    '14:00-15:00',
    '15:00-16:00',
  ];

  const getCellContent = (day, time) => {
    if (!timetable?.timetable) return null;
    const daySchedule = timetable.timetable[day];
    if (!daySchedule) return null;
    return daySchedule[time] || null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Timetable</h1>
        <p className="text-gray-400">Your weekly class schedule</p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-4 border border-dark-border bg-dark-card text-left">Time</th>
              {days.map((day) => (
                <th key={day} className="p-4 border border-dark-border bg-dark-card text-center">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((time) => (
              <tr key={time}>
                <td className="p-4 border border-dark-border bg-dark-card text-sm text-gray-300">
                  {time}
                </td>
                {days.map((day) => {
                  const content = getCellContent(day, time);
                  return (
                    <td
                      key={`${day}-${time}`}
                      className="p-4 border border-dark-border min-w-[150px]"
                    >
                      {content ? (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="bg-primary-600/20 border border-primary-500 rounded p-3"
                        >
                          <p className="font-semibold text-white text-sm">{content.subjectCode}</p>
                          <p className="text-xs text-gray-300 mt-1">{content.subjectName}</p>
                          <p className="text-xs text-primary-400 mt-1">Slot: {content.slot}</p>
                          {content.faculty && (
                            <p className="text-xs text-gray-400 mt-1">
                              {content.faculty.user?.username}
                            </p>
                          )}
                        </motion.div>
                      ) : (
                        <div className="text-gray-600 text-center">-</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Timetable;

