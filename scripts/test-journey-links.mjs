import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {journeyPageHref,timetablePageHref} from '../assets/js/sntf-trains/journey-links.js';

const tripId='photo-east-agha-annaba';
assert.equal(journeyPageHref({trip_id:tripId}),'../journeys/photo-east-agha-annaba/');
assert.equal(journeyPageHref({}), '');
assert(existsSync('journeys/'+tripId+'/index.html'),'Representative journey landing page must exist');

const images=JSON.parse(readFileSync('assets/data/sntf/gallery-index.json','utf8')).images;
const image=images.find(item=>item.path.endsWith('/alger-annaba.jpg'));
assert(image,'Representative timetable image must be present in the gallery index');
assert.equal(timetablePageHref(image.path,images),'../timetables/'+encodeURIComponent(image.id)+'/');
assert.equal(timetablePageHref('assets/train-schedules/missing.jpg',images),'','Unknown images must not produce broken timetable links');
assert(existsSync('timetables/'+image.id+'/index.html'),'Matching timetable landing page must exist');
console.log('Journey links PASS: indexable journey and timetable paths, existing pages and missing-image fallback.');
