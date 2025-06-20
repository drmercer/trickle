// 'use node';
// import { ConvexError, v } from 'convex/values';
// import { isIcalConnection } from '../../../src/types/connection';
// import { api } from '../../_generated/api';
// import { action } from '../../_generated/server';
// import { getEvents } from '../../../src/fn/ical/ical';
// import type { NewTask } from '../../../src/types/task';

// const OneDayInMillis = 24 * 60 * 60 * 1000;

// export default action({
//   args: {
//     connectionId: v.string(),
//   },
//   async handler({ runQuery, runMutation }, { connectionId }) {
//     const connections = await runQuery(api.connection.list.default, {});
//     const c = connections.find((c) => c.id === connectionId);
//     if (!c || !isIcalConnection(c)) {
//       throw new ConvexError(`Ical connection '${connectionId}' not found`);
//     }

//     const icalData: string = await fetch(c.typeDetails.url).then((r) =>
//       r.text(),
//     );
//     const icalEvents = getEvents(
//       icalData,
//       new Date(),
//       new Date(Date.now() + OneDayInMillis),
//     );

//     for (const icalEvent of icalEvents) {
//       const t: NewTask = {
//         text: icalEvent.summary,
//         urgent: {
//           at: icalEvent.start.getTime(),
//         },
//       };
//       await runMutation(api.task.add.default, { t });
//     }

//     return icalEvents.length;
//   },
// });
