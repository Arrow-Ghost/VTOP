/**
 * Slot to Time Mapping
 * Maps subject slots to actual time blocks in a weekly timetable
 * This is used for timetable generation and clash detection
 */

export const SLOT_TIMING = {
  // Monday-Friday slots
  A1: { day: 'Monday', time: '08:00-09:00' },
  B1: { day: 'Monday', time: '09:00-10:00' },
  C1: { day: 'Monday', time: '10:00-11:00' },
  D1: { day: 'Monday', time: '11:00-12:00' },
  E1: { day: 'Monday', time: '12:00-13:00' },
  F1: { day: 'Monday', time: '13:00-14:00' },
  G1: { day: 'Monday', time: '14:00-15:00' },
  H1: { day: 'Monday', time: '15:00-16:00' },

  A2: { day: 'Tuesday', time: '08:00-09:00' },
  B2: { day: 'Tuesday', time: '09:00-10:00' },
  C2: { day: 'Tuesday', time: '10:00-11:00' },
  D2: { day: 'Tuesday', time: '11:00-12:00' },
  E2: { day: 'Tuesday', time: '12:00-13:00' },
  F2: { day: 'Tuesday', time: '13:00-14:00' },
  G2: { day: 'Tuesday', time: '14:00-15:00' },
  H2: { day: 'Tuesday', time: '15:00-16:00' },

  A3: { day: 'Wednesday', time: '08:00-09:00' },
  B3: { day: 'Wednesday', time: '09:00-10:00' },
  C3: { day: 'Wednesday', time: '10:00-11:00' },
  D3: { day: 'Wednesday', time: '11:00-12:00' },
  E3: { day: 'Wednesday', time: '12:00-13:00' },
  F3: { day: 'Wednesday', time: '13:00-14:00' },
  G3: { day: 'Wednesday', time: '14:00-15:00' },
  H3: { day: 'Wednesday', time: '15:00-16:00' },

  A4: { day: 'Thursday', time: '08:00-09:00' },
  B4: { day: 'Thursday', time: '09:00-10:00' },
  C4: { day: 'Thursday', time: '10:00-11:00' },
  D4: { day: 'Thursday', time: '11:00-12:00' },
  E4: { day: 'Thursday', time: '12:00-13:00' },
  F4: { day: 'Thursday', time: '13:00-14:00' },
  G4: { day: 'Thursday', time: '14:00-15:00' },
  H4: { day: 'Thursday', time: '15:00-16:00' },

  A5: { day: 'Friday', time: '08:00-09:00' },
  B5: { day: 'Friday', time: '09:00-10:00' },
  C5: { day: 'Friday', time: '10:00-11:00' },
  D5: { day: 'Friday', time: '11:00-12:00' },
  E5: { day: 'Friday', time: '12:00-13:00' },
  F5: { day: 'Friday', time: '13:00-14:00' },
  G5: { day: 'Friday', time: '14:00-15:00' },
  H5: { day: 'Friday', time: '15:00-16:00' },
};

/**
 * Check if two slots clash
 * @param {string} slot1 - First slot
 * @param {string} slot2 - Second slot
 * @returns {boolean} True if slots clash
 */
export const doSlotsClash = (slot1, slot2) => {
  return slot1 === slot2;
};

/**
 * Get timetable for a list of registered subjects
 * @param {Array} registrations - Array of registration objects with slot and subject info
 * @returns {Object} Organized timetable by day and time
 */
export const generateTimetable = (registrations) => {
  const timetable = {};

  for (const reg of registrations) {
    const slot = reg.slot || reg.subject.slot;
    const timing = SLOT_TIMING[slot];

    if (timing) {
      if (!timetable[timing.day]) {
        timetable[timing.day] = {};
      }

      timetable[timing.day][timing.time] = {
        subjectCode: reg.subjectCode || reg.subject.code,
        subjectName: reg.subject.name,
        slot,
        faculty: reg.faculty || null,
      };
    }
  }

  return timetable;
};

