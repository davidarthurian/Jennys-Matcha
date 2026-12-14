// Append to the bundled notification module in a standalone Apps Script project.
function doPost(e) {
  const respond = value => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  const lock=LockService.getScriptLock();
  try {
    if (e.contentLength>12000) throw Error();
    const p=e.parameter;
    const mail=Quotes.notification(p);
    const recipients=PropertiesService.getScriptProperties().getProperty("RECIPIENTS");
    if (!recipients || !lock.tryLock(5000)) throw Error();
    const cache=CacheService.getScriptCache();
    if (!cache.get(p.reference)) {
      const count=Number(cache.get("hour:"+Math.floor(Date.now()/3600000))||0);
      if(count>=12 || MailApp.getRemainingDailyQuota()<recipients.split(",").length) throw Error();
      MailApp.sendEmail(Object.assign({to:recipients},mail));
      cache.put(p.reference,"sent",21600);
      cache.put("hour:"+Math.floor(Date.now()/3600000),String(count+1),3600);
    }
    return respond({reference:p.reference});
  } catch (error) {
    return respond({error:"Unable to confirm delivery"});
  } finally {
    if(lock.hasLock()) lock.releaseLock();
  }
}
