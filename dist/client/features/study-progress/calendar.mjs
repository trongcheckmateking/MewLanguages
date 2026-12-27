// Goal calendars and rewards read the same completed activity log. Scope the
// personal calendar to the subject, not the goal's current level.
import { byId } from '../../modules.mjs';
import { packs } from '../../packs.mjs';
import { courses } from '../../course.mjs';

const levels = new Map(
  Object.entries(courses).flatMap(([track, course]) => course.levels.map(({ id }) => [id, track])),
);
const basics = new Map([
  ['zh', 'hsk'],
  ['ja', 'jlpt'],
  ['en', 'toeic'],
]);
export function activityTrack(event) {
  if (typeof event !== 'string') return undefined;
  const daily = /^daily:(toeic|aptis|hsk|jlpt|chess):[a-z][a-z0-9-]{0,32}:\d{1,3}$/.exec(event);
  if (daily) return daily[1];
  const sprint = /^sprint:([^:]+):\d+$/.exec(event);
  if (sprint) return Object.hasOwn(packs, sprint[1]) ? packs[sprint[1]].track : undefined;
  const courseUnit = /^(?:practice|quiz|drill|coach):([^.]+)(?:\.|$)/.exec(event);
  if (courseUnit) return byId.get(courseUnit[1])?.track;
  const starter = /^(?:chart|basics):([a-z]+):/.exec(event);
  if (starter) return basics.get(starter[1]);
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
