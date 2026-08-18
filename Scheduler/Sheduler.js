import { DateTime } from "luxon";
import { clientName } from "../Authentication/clientCredentails.js";
async function getScheduledAt(country) {
  try {
    const scheduleResponse = await clientName
      .api(
        `/sites/${process.env.SITE_ID}/lists/${process.env.EMAIL_SCHEDULE_ID}/items`,
      )
      .filter(`fields/Country eq '${country}'`)
      .expand("fields")
      .get();

    if (!scheduleResponse.value?.length) {
      console.log(`No schedule found for country: ${country}`);
      return null;
    }

    const schedule = scheduleResponse.value[0].fields;
    const timeZone = schedule.TimeZone;
    const sendHour = Number(schedule.SendHour);

    const now = DateTime.now().setZone(timeZone);

    let scheduledTime = now.set({
      hour: sendHour,
      minute: 0,
      second: 0,
      millisecond: 0,
    });

    if (scheduledTime <= now) {
      scheduledTime = scheduledTime.plus({ days: 1 });
    }
    console.log("Scheduled at:", scheduledTime.toUTC().toISO());
    return scheduledTime.toUTC().toISO();
  } catch (err) {
    console.error("Error calculating ScheduledAt:", err);
    return null;
  }
}

export default getScheduledAt;
