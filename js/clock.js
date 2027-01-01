/* บอกว่าตอนนี้นอกเวลางานหรือไม่ ยึดเวลาไทยเสมอ ไม่ว่าผู้ชมอยู่ประเทศไหน */
const SiteClock = (() => {
  // คืนเหตุผลเป็นข้อความ หรือ '' ถ้าอยู่ในเวลางาน
  function offHours(c, now = new Date()) {
    const thai = new Date(now.getTime() + 7 * 3600e3); // ไทยเร็วกว่า UTC 7 ชั่วโมงตลอดปี
    const [day, time] = thai.toISOString().split('T');
    const holiday = c.holidays?.[day];
    if (holiday) return `วันนี้${holiday}`;
    if ([0, 6].includes(thai.getUTCDay())) return 'วันนี้วันหยุดสุดสัปดาห์';
    const clock = time.slice(0, 5);
    return clock >= c.workStart && clock < c.workEnd ? '' : 'ตอนนี้นอกเวลาทำงาน';
  }
  return { offHours };
})();

if (typeof module !== 'undefined') module.exports = SiteClock;
