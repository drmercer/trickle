import * as ICAL from 'ical.js';

interface IcalEvent {
  summary: string
  start: Date
  end: Date
}

/**
 * Parses the given ical event data and returns the events that START in the given range
 */
export function getEvents(icalData: string, start: Date, end: Date): IcalEvent[] {
  function matchesQuery(event: any) {
    const eStart: Date = event.startDate.toJSDate();
    return eStart >= start && eStart <= end;
  }

  function parseEvent(icalEvent: any, overrides?: any): IcalEvent {
    // overrides is an occurrenceDetails object (https://kewisch.github.io/ical.js/api/ICAL.Event.html#.occurrenceDetails)
    // icalEvent is an ICal.Event (https://kewisch.github.io/ical.js/api/ICAL.Event.html)
    return {
      summary: overrides?.item?.summary ?? overrides?.summary ?? icalEvent.summary,
      start: overrides?.startDate?.toJSDate() ?? icalEvent.startDate.toJSDate(),
      end: overrides?.endDate?.toJSDate() ?? icalEvent.endDate.toJSDate(),
    }
  }

  const calendar = new ICAL.Component(ICAL.parse(icalData));

  const events: any[] = calendar.getAllSubcomponents('vevent');

  return events
    .flatMap((rawEvent): IcalEvent[] => {
      const event = new ICAL.Event(rawEvent);

      if (event.isRecurring()) {
        const recur = event.iterator()
        let time;
        const recurrences: IcalEvent[] = [];
        // TODO does this work if an event from after `end` is moved to be within the query range?
        while ((time = recur.next()) && time.toJSDate() < end) {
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
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}
