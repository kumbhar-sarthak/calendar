
import { useCalendar } from "../context/CalendarContext";
import { useState, useEffect, useRef } from "react";
import "./overlay.css";
import { gsap } from "gsap";

const ModalShell = ({ children, onClose }) => {
  const modalRef = useRef(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    document.body.classList.add("no-scroll");

    gsap.fromTo(
      ".overlay-backdrop",
      { opacity: 0 },
      { opacity: 1, duration: 0.25, ease: "power2.out" },
    );

    gsap.fromTo(
      ".overlay-modal",
      { opacity: 0, scale: 0.85, y: -20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "back.out(1.7)" },
    );

    return () => document.body.classList.remove("no-scroll");
  }, []);

  const handleClose = () => {
    gsap.to(".overlay-backdrop", {
      opacity: 0,
      duration: 0.2,
      ease: "power2.in",
    });
    gsap.to(".overlay-modal", {
      opacity: 0,
      scale: 0.85,
      y: -20,
      duration: 0.2,
      ease: "power2.in",
      onComplete: onClose,
    });
  };

  return (
    <>
      <div
        ref={backdropRef}
        className="overlay-backdrop"
        onClick={handleClose}
      />
      <div ref={modalRef} className="overlay-modal">
        {children}
      </div>
    </>
  );
};

const ModalHeader = ({ title }) => (
  <div className="overlay-header">
    <p className="overlay-header-title">{title}</p>
  </div>
);

const ModalFooter = ({ onClose, onConfirm, confirmLabel = "Save" }) => (
  <div className="overlay-footer">
    <button className="overlay-btn-cancel" onClick={onClose}>
      Cancel
    </button>
    <button className="overlay-btn-confirm" onClick={onConfirm}>
      {confirmLabel}
    </button>
  </div>
);

const NoteOverlay = ({ onClose }) => {
  const { selectedDate, getNoteForDate, setNote } = useCalendar();
  const [text, setText] = useState(getNoteForDate(selectedDate));

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        title={`Note — ${selectedDate.toDateString()}`}
      />
      <textarea
        className="overlay-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a note..."
      />
      <ModalFooter
        onClose={onClose}
        onConfirm={() => {
          setNote(selectedDate, text);
          onClose();
        }}
      />
    </ModalShell>
  );
};

const EmojiOverlay = ({ onClose }) => {
  const { selectedDate, addEvent } = useCalendar();
  const [selected, setSelected] = useState(null);
  const [emojis, setEmojis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchEmojis = async () => {
      try {
        const res = await fetch("https://api.emojisworld.fr/v1/popular");
        const data = await res.json();
        setEmojis(data.results);
      } catch {
        setEmojis(EMOJIS.map((e, i) => ({ id: i, emoji: e, name: e })));
      } finally {
        setLoading(false);
      }
    };
    fetchEmojis();
  }, []);

  const filtered = emojis.filter((e) =>
    e.name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        title={`Pick emoji — ${selectedDate.toDateString()}`}
      />

      <input
        className="overlay-textarea"
        style={{ height: "36px", resize: "none", marginBottom: "10px" }}
        placeholder="Search emoji..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p
          style={{
            fontSize: "13px",
            color: "#888780",
            textAlign: "center",
            margin: "1rem 0",
          }}
        >
          loading...
        </p>
      ) : (
        <div
          className="overlay-emoji-grid"
          style={{ maxHeight: "180px", overflowY: "auto" }}
        >
          {filtered.map((e) => (
            <div
              key={e.id}
              title={e.name}
              onClick={() => setSelected(e.emoji)}
              className={`overlay-emoji-item${selected === e.emoji ? " selected" : ""}`}
            >
              {e.emoji}
            </div>
          ))}
          {filtered.length === 0 && (
            <p
              style={{ fontSize: "13px", color: "#888780", margin: "0.5rem 0" }}
            >
              no results
            </p>
          )}
        </div>
      )}

      <ModalFooter
        onClose={onClose}
        confirmLabel="Add"
        onConfirm={() => {
          if (selected) addEvent(selectedDate, { title: selected });
          onClose();
        }}
      />
    </ModalShell>
  );
};

const HolidayOverlay = ({ onClose }) => {
  const { selectedDate, getHolidaysForDate, getDateKey } = useCalendar();
  const holiday = getHolidaysForDate(getDateKey(selectedDate));

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader title={selectedDate.toDateString()} />
      <div className="overlay-holiday-badge">{holiday}</div>
    </ModalShell>
  );
};

const EventDetailOverlay = ({ onClose }) => {
  const {
    selectedDate,
    getEventsForDate,
    getNoteForDate,
    getRangeNoteForDate,
    removeRangeNote,
    removeEvent,
  } = useCalendar();

  const events = getEventsForDate(selectedDate);
  const note = getNoteForDate(selectedDate);
  const rangeNote = getRangeNoteForDate(selectedDate);

  const isEmpty = !note && !rangeNote && events.length === 0;

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        title={selectedDate.toDateString()}
      />

      <div className="event-detail-container">

        {rangeNote && (
          <section className="event-section range">
            <div className="event-section-header">
              <p>Range Note</p>

              <button
                className="danger-btn"
                onClick={() => {
                    removeRangeNote(rangeNote);
                }}
              >
                Delete
              </button>
            </div>

            <div className="range-dates">
              {rangeNote.start.toDateString()} —{" "}
              {rangeNote.end.toDateString()}
            </div>

            <div className="range-text">
              {rangeNote.text}
            </div>
          </section>
        )}

        {note && (
          <section className="event-section note">
            <div className="event-section-header">
              <p>Note</p>
            </div>

            <div className="note-text">{note}</div>
          </section>
        )}

        {events.length > 0 && (
          <section className="event-section events">
            <div className="event-section-header">
              <p>Events</p>
            </div>

            <div className="event-list">
              {events.map((ev, i) => (
                <div key={i} className="event-item">
                  <span>{ev.title}</span>

                  <button
                    className="remove-event"
                    onClick={() => removeEvent(selectedDate, i)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {isEmpty && (
          <div className="event-empty">
            nothing added for this day
          </div>
        )}
      </div>

      <ModalFooter
        onClose={onClose}
        onConfirm={onClose}
        confirmLabel="Close"
      />
    </ModalShell>
  );
};

const RangeNoteOverlay = ({ onClose }) => {
  const { selectedRange, setRangeNote } = useCalendar();

  const [text, setText] = useState("");

  if (!selectedRange) return null;

  const { start, end } = selectedRange;

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        title={`Range Note — ${start.toDateString()} → ${end.toDateString()}`}
      />

      <textarea
        className="overlay-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write note for selected dates..."
      />

      <ModalFooter
        onClose={onClose}
        onConfirm={() => {
          setRangeNote(start, end, text);
          onClose();
        }}
      />
    </ModalShell>
  );
};

const Overlay = ({ type, onClose }) => {
  if (!type) return null;

  const map = {
    note: NoteOverlay,
    emoji: EmojiOverlay,
    holiday: HolidayOverlay,
    "event-detail": EventDetailOverlay,
    "range-note": RangeNoteOverlay,
  };

  const Component = map[type];
  return Component ? <Component onClose={onClose} /> : null;
};

export default Overlay;
