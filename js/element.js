/* ธาตุประจำวันตามปฏิทินจีน ใช้เลือกสีเสื้อของ Avatar
   คิดเหมือนเว็บปฏิทินจีน: ราศีบนสองตัวต่อหนึ่งธาตุ และใช้วันที่ของเครื่องผู้ชม */
const SiteElement = (() => {
  const ELEMENTS = [
    { key: 'wood', th: 'ไม้', shirt: 'เขียว' },
    { key: 'fire', th: 'ไฟ', shirt: 'แดง' },
    { key: 'earth', th: 'ดิน', shirt: 'น้ำตาล' },
    { key: 'metal', th: 'โลหะ', shirt: 'เทา' },
    { key: 'water', th: 'น้ำ', shirt: 'กรมท่า' },
  ];
  function today(now = new Date()) {
    const days = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
    // 1 ม.ค. 1970 เป็นวัน 辛 (ราศีบนลำดับ 7 นับจาก 0)
    const stem = (((days + 7) % 10) + 10) % 10;
    return ELEMENTS[Math.floor(stem / 2)];
  }
  return { ELEMENTS, today };
})();

if (typeof module !== 'undefined') module.exports = SiteElement;
