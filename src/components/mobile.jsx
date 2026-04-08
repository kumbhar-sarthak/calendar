import { useCalendar } from "../context/CalendarContext";

const MobileAgenda = () => {
  const {
    selectedDate,
    getEventsForDate,
    getNoteForDate,
    getRangeNoteForDate,
    getHolidaysForDate,
    getDateKey,
  } = useCalendar();

  const items = [];

  const key = getDateKey(selectedDate);

  const holiday = getHolidaysForDate(key);
  const events = getEventsForDate(selectedDate);
  const note = getNoteForDate(selectedDate);
  const range = getRangeNoteForDate(selectedDate);

  if (holiday)
    items.push({
      type: "holiday",
      date: selectedDate,
      text: holiday,
    });

  events.forEach((e) =>
    items.push({
      type: "event",
      date: selectedDate,
      text: e.title,
    }),
  );

  if (note)
    items.push({
      type: "note",
      date: selectedDate,
      text: note,
    });

  if (range)
    items.push({
      type: "range",
      date: selectedDate,
      text: range.text,
    });

  return (
    <div className="display-mobile mobile-agenda">
      <div style={{ fontSize: "5vw", marginBottom: "20px" }}>
        What's Scheduled
      </div>

      {items.length === 0 && (
        <div className="agenda-empty">Planning to add something?</div>
      )}

      {items.map((item, i) => (
        <div key={i} className="agenda-item">
          <div className={`agenda-pill ${item.type}`}>
            <div className={`agenda-date ${item.type}`}>
              {item.date.getDate()}
            </div>
            {item.text}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MobileAgenda;