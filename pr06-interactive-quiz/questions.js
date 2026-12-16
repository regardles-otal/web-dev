export const questions = [
  {
    id: 'dom-tree',
    text: 'What does the DOM represent in a browser?',
    answers: [
      { id: 'tree', text: 'A live tree of document nodes' },
      { id: 'database', text: 'A table stored in a database' },
      { id: 'stylesheet', text: 'A collection of CSS rules only' },
    ],
    correctAnswerId: 'tree',
  },
  {
    id: 'event-target',
    text: 'What does event.target refer to?',
    answers: [
      { id: 'listener', text: 'The element that owns the listener' },
      { id: 'origin', text: 'The deepest element where the event started' },
      { id: 'document', text: 'The document in every case' },
    ],
    correctAnswerId: 'origin',
  },
  {
    id: 'delegation',
    text: 'Why is event delegation useful for rendered lists?',
    answers: [
      { id: 'style', text: 'It automatically adds CSS styles' },
      { id: 'root', text: 'One stable root listener can handle new child elements' },
      { id: 'network', text: 'It prevents network requests' },
    ],
    correctAnswerId: 'root',
  },
  {
    id: 'ui-state',
    text: 'What should be the source of truth for the selected answer?',
    answers: [
      { id: 'color', text: 'The current button background color' },
      { id: 'state', text: 'The selectedAnswerId field in application state' },
      { id: 'history', text: 'The browser history entry' },
    ],
    correctAnswerId: 'state',
  },
];
