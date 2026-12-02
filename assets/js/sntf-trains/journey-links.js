import {scheduleEntryFor} from './schedule-links.js';

export const journeyPageHref = trip =>
  trip?.trip_id ? '../journeys/' + encodeURIComponent(trip.trip_id) + '/' : '';

export const timetablePageHref = (imagePath, images = []) => {
  const entry = scheduleEntryFor(imagePath, images);
  return entry?.id ? '../timetables/' + encodeURIComponent(entry.id) + '/' : '';
};
