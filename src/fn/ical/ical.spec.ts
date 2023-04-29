import { getEvents } from "./ical";
import { Test1, Test2, Test3, Test4, Test5, Test6 } from "./ical.test";

describe('getEvents', () => {
  it('should work for a non-recurring event', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-05T00:00:00.000-06:00'); // 5/5/2023, 12:00:00 AM MDT
    const events = getEvents(Test1, start, end);

    expect(events).toEqual([
      {
        summary: "Once at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      }
    ])
  });

  it('should work for a basic recurring event', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-02T00:00:00.000-06:00'); // 5/2/2023, 12:00:00 AM MDT
    const events = getEvents(Test2, start, end);

    expect(events).toEqual([
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-30T14:00:00.000-06:00'),
        end: new Date('2023-04-30T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-01T14:00:00.000-06:00'),
        end: new Date('2023-05-01T15:00:00.000-06:00'),
      },
    ])
  });

  it('should work with one ocurrence changed', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-04T00:00:00.000-06:00'); // 5/4/2023, 12:00:00 AM MDT
    const events = getEvents(Test3, start, end);

    expect(events).toEqual([
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-30T14:00:00.000-06:00'),
        end: new Date('2023-04-30T15:00:00.000-06:00'),
      },
      {
        // This one is changed
        summary: "I'm different! Good job!",
        start: new Date('2023-05-01T16:00:00.000-06:00'),
        end: new Date('2023-05-01T17:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-02T14:00:00.000-06:00'),
        end: new Date('2023-05-02T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-03T14:00:00.000-06:00'),
        end: new Date('2023-05-03T15:00:00.000-06:00'),
      },
    ])
  });

  it('should work with one ocurrence deleted', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-04T00:00:00.000-06:00'); // 5/4/2023, 12:00:00 AM MDT
    const events = getEvents(Test4, start, end);

    expect(events).toEqual([
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-30T14:00:00.000-06:00'),
        end: new Date('2023-04-30T15:00:00.000-06:00'),
      },
      // 5/1/23 is deleted
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-02T14:00:00.000-06:00'),
        end: new Date('2023-05-02T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-03T14:00:00.000-06:00'),
        end: new Date('2023-05-03T15:00:00.000-06:00'),
      },
    ])
  });

  it('should work with a "this and following events" change', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-04T00:00:00.000-06:00'); // 5/4/2023, 12:00:00 AM MDT
    const events = getEvents(Test5, start, end);

    expect(events).toEqual([
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-30T14:00:00.000-06:00'),
        end: new Date('2023-04-30T15:00:00.000-06:00'),
      },
      {
        // This one and following events are changed
        summary: "Daily at 2pm",
        start: new Date('2023-05-01T16:00:00.000-06:00'),
        end: new Date('2023-05-01T17:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-02T16:00:00.000-06:00'),
        end: new Date('2023-05-02T17:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-05-03T16:00:00.000-06:00'),
        end: new Date('2023-05-03T17:00:00.000-06:00'),
      },
    ])
  });

  it.skip('should work with events moved earlier into the range', () => {
    const start = new Date('2023-04-28T00:00:00.000-06:00'); // 4/28/2023, 12:00:00 AM MDT
    const end = new Date('2023-05-03T00:00:00.000-06:00'); // 5/4/2023, 12:00:00 AM MDT
    const events = getEvents(Test6, start, end);

    expect(events).toEqual([
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-29T14:00:00.000-06:00'),
        end: new Date('2023-04-29T15:00:00.000-06:00'),
      },
      {
        summary: "Daily at 2pm",
        start: new Date('2023-04-30T14:00:00.000-06:00'),
        end: new Date('2023-04-30T15:00:00.000-06:00'),
      },
      // These are all squished onto the same day, 5/1/23
      {
        summary: "Squished",
        start: new Date('2023-05-01T14:00:00.000-06:00'),
        end: new Date('2023-05-01T15:00:00.000-06:00'),
      },
      {
        summary: "Squished",
        start: new Date('2023-05-01T15:00:00.000-06:00'),
        end: new Date('2023-05-01T16:00:00.000-06:00'),
      },
      { // FIXME these don't show up (because the original times for these was outside the range)
        summary: "Squished",
        start: new Date('2023-05-01T16:00:00.000-06:00'),
        end: new Date('2023-05-01T17:00:00.000-06:00'),
      },
      {
        summary: "Squished",
        start: new Date('2023-05-01T17:00:00.000-06:00'),
        end: new Date('2023-05-01T18:00:00.000-06:00'),
      },
    ])
  })

  it.todo('should work with events moved later into the range')
})
