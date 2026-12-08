const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | email=${email || 'N/A'}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done  | ${new Date().toISOString()} | trackingId=${trackingId} | SMS notification simulated`
        );
      } catch (innerError) {
        console.error('[NOTIFY] error:', innerError.message);
      }
    }, 2000);
  } catch (error) {
    console.error('[NOTIFY] error:', error.message);
  }
});
