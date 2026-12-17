// Goal calendars and rewards read the same completed activity log. Scope the
// personal calendar to the subject, not the goal's current level.
import { courses } from '../../course.mjs';

const levels = new Map(
  Object.entries(courses).flatMap(([track, course]) => course.levels.map(({ id }) => [id, track])),
);
export function activityTrack(event) {
  const scoped =
    /^(?:curriculum-(?:review-)?|workshop-|mentor-recall-|check-|weekly-|arena-)(toeic|aptis|hsk|jlpt|chess)(?:-|$)/.exec(
      event,
    );
  if (scoped) return scoped[1];
  const unit = /^(?:story-|talk-|sentences:)(7-9|[a-z0-9]+)(?:[-:]|$)/.exec(event);
  if (unit) return levels.get(unit[1]);
  if (/^(?:exam|word|review|lesson|dictation):/.test(event)) return 'toeic';
  if (/^aptis:/.test(event)) return 'aptis';
  if (/^hsk:/.test(event)) return 'hsk';
  if (/^(?:chess:|ending-|opening:)/.test(event)) return 'chess';
  return undefined;
}
export const hasStudyDay = (day, track) =>
  Object.entries(day || {}).some(
    ([event, done]) => done === true && (!track || activityTrack(event) === track),
  );
