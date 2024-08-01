import * as history from './history.js';

Object.assign(self, {
  trickle: Object.assign((self as any)['trickle'] ?? {}, {
    history,
  }),
});
console.log('Trickle extension debug tools loaded');
