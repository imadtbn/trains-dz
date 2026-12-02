import assert from 'node:assert/strict';
import {sortJourneys} from '../assets/js/sntf-trains/journey-sort.js';

const journeys=[
  {id:'late-long',departure:9*60,arrival:14*60},
  {id:'early-fast',departure:8*60,arrival:10*60},
  {id:'early-slow',departure:8*60+10,arrival:12*60},
  {id:'transfer',first:{departure:7*60+30,arrival:9*60},second:{departure:9*60+45,arrival:11*60},wait:45}
];
assert.deepEqual(sortJourneys(journeys,'departure').map(x=>x.id),['transfer','early-fast','early-slow','late-long']);
assert.deepEqual(sortJourneys(journeys,'arrival').map(x=>x.id),['early-fast','transfer','early-slow','late-long']);
assert.deepEqual(sortJourneys(journeys,'duration').map(x=>x.id),['early-fast','transfer','early-slow','late-long']);
assert.deepEqual(sortJourneys(journeys).map(x=>x.id),['transfer','early-fast','early-slow','late-long'],'Default order is earliest departure');
assert.deepEqual(sortJourneys([], 'arrival'),[]);
assert.deepEqual(journeys.map(x=>x.id),['late-long','early-fast','early-slow','transfer'],'Sorting must not mutate the source array');
console.log('Journey sorting PASS: departure, arrival, duration, transfers, stable ties and immutable input.');
