import assert from "node:assert/strict";
import { test } from "node:test";
import { timeOptions } from "../../src/feature/bookings/utils/timeOptions.utils";

test("time options block overlap across other slots and allow shared boundaries", () => {
  const slots = [
    { start: "10:00", end: "13:00" },
    { start: "14:15", end: "16:45" },
    { start: "18:00", end: "19:00" },
  ];
  const starts = timeOptions(slots, 1, "start");
  const ends = timeOptions(slots, 1, "end");
  assert.equal(starts.find((item) => item.value === "09:30")?.inUse, true);
  assert.equal(starts.find((item) => item.value === "13:00")?.inUse, false);
  assert.equal(starts.find((item) => item.value === "14:15")?.label, "2:15 PM");
  assert.equal(ends.find((item) => item.value === "18:00")?.inUse, false);
  assert.equal(ends.find((item) => item.value === "18:30")?.inUse, true);
  assert.equal(ends.find((item) => item.value === "23:59")?.inUse, true);
  assert.ok(starts.every(({ value }) => value < "16:45"));
  assert.ok(ends.every(({ value }) => value > "14:15"));
});

test("the first and last minutes of a day remain selectable", () => {
  const day = [{ start: "00:00", end: "23:59" }];
  assert.deepEqual(timeOptions(day, 0, "start")[0], { value: "00:00", label: "12:00 AM", inUse: false });
  assert.deepEqual(timeOptions(day, 0, "end").at(-1), { value: "23:59", label: "11:59 PM", inUse: false });
});
