import { getEvents } from "./ical";
import { Test1 } from "./ical.test";

describe('getEvents', () => {
  it('should work', () => {
    const start = new Date('2023-04-23T00:00:00.000Z');
    const end = new Date('2023-04-30T00:00:00.000Z');
    const events = getEvents(Test1, start, end);

    expect(events).toEqual([
      {
        summary: "Test event",
        start: new Date('2023-04-23T05:30:00.000Z'),
        end: new Date('2023-04-23T06:30:00.000Z')
      },
      {
        summary: "Test non-recurring event",
        start: new Date('2023-04-23T13:30:00.000Z'),
        end: new Date('2023-04-23T14:30:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-24T05:30:00.000Z'),
        end: new Date('2023-04-24T06:30:00.000Z')
      },
      {
        summary: "Test event beeg",
        start: new Date('2023-04-25T05:00:00.000Z'),
        end: new Date('2023-04-25T06:00:00.000Z')
      },
      { // TODO this one shouldn't be here, why is it here?
        // TODO start with simpler calendars and work up
        summary: "Test event",
        start: new Date('2023-04-25T05:00:00.000Z'),
        end: new Date('2023-04-25T06:00:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-26T05:30:00.000Z'),
        end: new Date('2023-04-26T06:30:00.000Z')
      },
      {
        summary: "Non-recurring 2",
        start: new Date('2023-04-26T22:00:00.000Z'),
        end: new Date('2023-04-26T23:00:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-28T05:30:00.000Z'),
        end: new Date('2023-04-28T06:30:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-29T05:00:00.000Z'),
        end: new Date('2023-04-29T06:00:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-29T05:30:00.000Z'),
        end: new Date('2023-04-29T06:30:00.000Z')
      },
    ])
  })

  it('should work with events moved earlier into the range', () => {
    const start = new Date('2023-04-23T00:00:00.000Z');
    const end = new Date('2023-04-26T00:00:00.000Z');
    const events = getEvents(Test1, start, end);

    expect(events).toEqual([
      {
        summary: "Test event",
        start: new Date('2023-04-23T05:30:00.000Z'),
        end: new Date('2023-04-23T06:30:00.000Z')
      },
      {
        summary: "Test non-recurring event",
        start: new Date('2023-04-23T13:30:00.000Z'),
        end: new Date('2023-04-23T14:30:00.000Z')
      },
      {
        summary: "Test event",
        start: new Date('2023-04-24T05:30:00.000Z'),
        end: new Date('2023-04-24T06:30:00.000Z')
      },
      {
        summary: "Test event beeg",
        start: new Date('2023-04-25T05:00:00.000Z'),
        end: new Date('2023-04-25T06:00:00.000Z')
      },
      { // TODO this one shouldn't be here, why is it here?
        // TODO start with simpler calendars and work up
        summary: "Test event",
        start: new Date('2023-04-25T05:00:00.000Z'),
        end: new Date('2023-04-25T06:00:00.000Z')
      },
    ])
  })
})
