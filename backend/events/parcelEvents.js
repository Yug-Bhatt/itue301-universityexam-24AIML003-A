const EventEmitter = require('events');

const parcelEvents = new EventEmitter();

parcelEvents.on('parcelBooked', (parcel) => {
  console.log(`[EventEmitter] Notification started for tracking ID: ${parcel.trackingId}`);

  setTimeout(() => {
    console.log(
      `[EventEmitter] Notification completed for tracking ID: ${parcel.trackingId} (Destination: ${parcel.destinationCity}, Charge: Rs.${parcel.charge})`
    );
  }, 2000);
});

module.exports = parcelEvents;
