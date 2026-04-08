import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const CalendarContext = createContext(null);

const STORAGE_KEY = "calendar_events";
const NOTES_KEY = "calendar_notes";
const RANGE_KEY = "calendar_range_notes";

export const CalendarProvider = ({ children }) => {
  const today = new Date();

  const [selectedDate, setSelectedDate] = useState(today);

  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const [rangeNotes, setRangeNotes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RANGE_KEY)) || [];

      return saved.map((r) => ({
        ...r,
        start: new Date(r.start),
        end: new Date(r.end),
      }));
    } catch {
      return [];
    }
  });
  const [selectedRange, setSelectedRange] = useState(null);

  const currentMonth = currentDate.getMonth();

  const currentYear = currentDate.getFullYear();

  const [events, setEvents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(NOTES_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [holidays, setHolidays] = useState({});

  const [loadingHolidays, setLoadingHolidays] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  const fetchHolidays = useCallback(
    async (year, countryCode = "US") => {
      const key = `${year}-${countryCode}`;
      if (holidays[key]) return;
      setLoadingHolidays(true);
      try {
        const res = await fetch(
          `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
        );
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        const mapped = {};
        data.forEach((h) => {
          mapped[h.date] = h.localName || h.name;
        });
        setHolidays((prev) => ({ ...prev, [key]: mapped }));
      } catch {
        setHolidays((prev) => ({ ...prev, [key]: {} }));
      } finally {
        setLoadingHolidays(false);
      }
    },
    [holidays],
  );

  useEffect(() => {
    fetchHolidays(currentYear);
  }, [currentYear, fetchHolidays]);

  useEffect(() => {
    localStorage.setItem(RANGE_KEY, JSON.stringify(rangeNotes));
  }, [rangeNotes]);

  const getHolidaysForDate = (dateStr) => {
    const year = dateStr.slice(0, 4);
    const key = `${year}-US`;
    return holidays[key]?.[dateStr] || null;
  };

  const getDateKey = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  };

  const addEvent = (date, event) => {
    const key = getDateKey(date);
    setEvents((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), event],
    }));
  };

  const removeEvent = (date, index) => {
    const key = getDateKey(date);
    setEvents((prev) => {
      const updated = [...(prev[key] || [])];
      updated.splice(index, 1);
      return { ...prev, [key]: updated };
    });
  };

  const getEventsForDate = (date) => {
    return events[getDateKey(date)] || [];
  };

  const setNote = (date, text) => {
    const key = getDateKey(date);
    setNotes((prev) => ({ ...prev, [key]: text }));
  };

  const getNoteForDate = (date) => {
    return notes[getDateKey(date)] || "";
  };

  const goToPrevMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      const selectedIsInNewMonth =
        selectedDate.getMonth() === newDate.getMonth() &&
        selectedDate.getFullYear() === newDate.getFullYear();
      if (!selectedIsInNewMonth) {
        setSelectedDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
      }
      return newDate;
    });
  };

  const goToNextMonth = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      const selectedIsInNewMonth =
        selectedDate.getMonth() === newDate.getMonth() &&
        selectedDate.getFullYear() === newDate.getFullYear();
      if (!selectedIsInNewMonth) {
        setSelectedDate(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
      }
      return newDate;
    });
  };

  const setRangeNote = (start, end, text) => {
    const s = new Date(start);
    const e = new Date(end);

    const range =
      s <= e ? { start: s, end: e, text } : { start: e, end: s, text };

    setRangeNotes((prev) => [...prev, range]);
  };

  const removeRangeNote = (rangeToRemove) => {
    setRangeNotes((prev) =>
      prev.filter(
        (r) =>
          !(
            r.start.getTime() === rangeToRemove.start.getTime() &&
            r.end.getTime() === rangeToRemove.end.getTime()
          ),
      ),
    );
  };

  const getRangeNoteForDate = (date) => {
    return rangeNotes.find((r) => date >= r.start && date <= r.end);
  };

  return (
    <CalendarContext.Provider
      value={{
        today,
        selectedDate,
        setSelectedDate,
        currentMonth,
        currentYear,
        goToPrevMonth,
        goToNextMonth,
        events,
        addEvent,
        removeEvent,
        getEventsForDate,
        getDateKey,
        notes,
        setNote,
        getNoteForDate,
        getHolidaysForDate,
        loadingHolidays,
        fetchHolidays,
        setRangeNote,
        getRangeNoteForDate,
        selectedRange,
        setSelectedRange,
        removeRangeNote,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
};

export const useCalendar = () => {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error("useCalendar must be used inside CalendarProvider");
  return ctx;
};
