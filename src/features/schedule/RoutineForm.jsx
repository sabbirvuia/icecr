/**
 * Modal form to add a weekly class slot (course, day, time, room) to the routine.
 */
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button, Field, Modal, inputClass, useToast } from "@/components/ui";

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function RoutineForm({ courses, onClose, onSaved }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("end") <= f.get("start"))
      return toast.error("End time must be after the start time.");
    setBusy(true);
    const { error } = await supabase.from("routine_slots").insert({
      course_id: f.get("course"),
      weekday: Number(f.get("weekday")),
      start_time: f.get("start"),
      end_time: f.get("end"),
      room: f.get("room").trim(),
      teacher_ini: f.get("teacher").trim() || null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Class added to the routine.");
    onSaved();
  }

  return (
    <Modal title="Add class to routine" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Course">
          <select name="course" required className={inputClass} autoFocus>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code ? `${c.code} · ` : ""}
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Day">
          <select name="weekday" className={inputClass}>
            {WEEKDAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts">
            <input name="start" type="time" required className={inputClass} />
          </Field>
          <Field label="Ends">
            <input name="end" type="time" required className={inputClass} />
          </Field>
        </div>
        <Field label="Room (optional)">
          <input
            name="room"
            maxLength={40}
            className={inputClass}
            placeholder="402"
          />
        </Field>
        <Field label="Faculty (optional)">
          <input
            name="teacher"
            maxLength={100}
            className={inputClass}
            placeholder="First Last"
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="signal" busy={busy}>
            Add class
          </Button>
        </div>
      </form>
    </Modal>
  );
}
