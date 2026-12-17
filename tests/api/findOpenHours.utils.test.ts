import assert from "node:assert/strict";
import { test } from "node:test";
import { maxDailySlots } from "../../src/feature/bookings/data/availability.data";
import { findOpenHours } from "../../src/feature/bookings/utils/findOpenHours.utils";

test("add-hours defaults fit the day's unbooked time and obey the slot limit", () => {
  const slots = [{ start: "10:00", end: "18:00" }];
  assert.deepEqual(findOpenHours(slots), { start: "18:30", end: "20:30" });
  assert.deepEqual(findOpenHours([{ start: "20:00", end: "23:45" }]), { start: "23:45", end: "23:59" });
  assert.deepEqual(findOpenHours([{ start: "00:00", end: "10:00" }, { start: "20:00", end: "23:59" }]), { start: "10:30", end: "12:30" });
  assert.equal(findOpenHours([{ start: "00:00", end: "23:59" }]), null);
  assert.equal(findOpenHours(Array.from({ length: maxDailySlots }, () => slots[0])), null);
});
