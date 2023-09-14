/// <reference path="./icaljs.d.ts" />
import * as ICAL from 'ical.js';

interface IcalEvent {
  uid: string;
  summary: string;
  start: Date;
  end: Date;
}

const OneMonthInMillis = 30 * 24 * 60 * 60 * 1000;

/**
 * Parses the given ical event data and returns the events that START in the given range
 */
export function getEvents(
  icalData: string,
  start: Date,
  end: Date,
): IcalEvent[] {
  function matchesQuery(event: any) {
    const eStart: Date = event.startDate.toJSDate();
    return eStart >= start && eStart <= end;
  }

  /**
   *
   * @param icalEvent ICal.Event (https://kewisch.github.io/ical.js/api/ICAL.Event.html)
   * @param overrides occurrenceDetails object (https://kewisch.github.io/ical.js/api/ICAL.Event.html#.occurrenceDetails)
   * @returns IcalEvent
   */
  function parseEvent(icalEvent: any, overrides?: any): IcalEvent {
    return {
      uid: `${encodeURIComponent(icalEvent.uid)}/${encodeURIComponent(
        overrides?.recurrenceId?.toUnixTime() ?? '',
      )}`,
      summary:
        overrides?.item?.summary ?? overrides?.summary ?? icalEvent.summary,
      start: overrides?.startDate?.toJSDate() ?? icalEvent.startDate.toJSDate(),
      end: overrides?.endDate?.toJSDate() ?? icalEvent.endDate.toJSDate(),
    };
  }

  const calendar = new ICAL.Component(ICAL.parse(icalData));

  const events: any[] = calendar.getAllSubcomponents('vevent');

  return events
    .flatMap((rawEvent): IcalEvent[] => {
      const event = new ICAL.Event(rawEvent);

      if (event.isRecurring()) {
        const recur = event.iterator();
        let time;
        const recurrences: IcalEvent[] = [];
        const endPlusBuffer = new Date(end.getTime() + OneMonthInMillis);
        while ((time = recur.next()) && time.toJSDate() < endPlusBuffer) {
          const recurrence = event.getOccurrenceDetails(time);
          if (recurrence && matchesQuery(recurrence)) {
            recurrences.push(parseEvent(event, recurrence));
          }
        }
        return recurrences;
      } else if (matchesQuery(event) && !event.isRecurrenceException()) {
        const icale = parseEvent(event);
        return [icale];
      } else {
        return [];
      }
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}
