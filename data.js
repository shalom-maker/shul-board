// ===== הגדרות הלוח: זה הקובץ היחיד שצריך לערוך =====
window.BOARD = {
  demo: true, // כשהנתונים אמיתיים, לשנות ל-false כדי להסיר את התווית "נתוני דוגמה"

  shulName: 'Chabad of Davie',
  shulSub: 'Davie, Florida',

  // פס חדשות (המקור הראשון ברשימה, והשני כגיבוי). כדי להסיר אותו: enabled: false
  news: { enabled: true, label: 'חדשות מתפרצות מהארץ', rss: ['https://www.c14.co.il/feed', 'https://rss.walla.co.il/feed/22'], seconds: 4 },

  // הקדשה בתחתית הלוח
  dedication: { text: 'הלוח לזכות חברת', name: 'Noah & Paw' },

  // מיקום (מיקוד 33328)
  location: { name: 'Davie, FL', lat: 26.067, lon: -80.272, tz: 'America/New_York' },
  candleMinutes: 18, // הדלקת נרות: דקות לפני השקיעה

  // זמני תפילות
  prayers: {
    weekday: [
      { name: 'שחרית', time: '7:00' },
      { name: 'מנחה', time: '5:30' },
      { name: 'מעריב', time: '6:15' }
    ],
    shabbat: [
      { name: 'קבלת שבת', time: '5:30' },
      { name: 'שחרית', time: '10:00' },
      { name: 'מנחה', time: '5:15' },
      { name: 'מעריב ומוצאי שבת', time: '6:20' }
    ]
  },

  // הגוגל שיט שממנו הלוח קורא (השיט חייב להיות משותף ל"כל מי שיש לו את הקישור")
  sheetId: '10HoE4qnkA5KLFutObxEcTbpLaYTG4TIzA-otgVsLLac',
  sheetUrl: '', // לא חובה: קישור Publish to web, אם רוצים להשתמש בו במקום
  sheetTabs: { events: 2043820424, prayers: 1001, announcements: 1002 }, // מזהי הלשוניות בשיט

  // אירועי הקהילה לפי התאריך העברי. אותן עמודות כמו בגוגל שיט
  // Type: Birthday / Yahrzeit / Anniversary / Other
  // Day: מספר (20) או אותיות (כ׳). Month: באנגלית או בעברית (כסלו)
  // Month: Tishrei, Cheshvan, Kislev, Tevet, Shevat, Adar, Adar I, Adar II, Nisan, Iyar, Sivan, Tammuz, Av, Elul
  events: [
    { Name: 'מענדל כהן', Type: 'Birthday', Day: 18, Month: 'Tevet' },
    { Name: 'יוסי לוי', Type: 'Birthday', Day: 20, Month: 'Tevet' },
    { Name: 'ר׳ יעקב בן משה גולדברג ע״ה', Type: 'Yahrzeit', Day: 22, Month: 'Tevet' },
    { Name: 'שניאור גולדברג', Type: 'Birthday', Day: 24, Month: 'Tevet' },
    { Name: 'דוד ורחל שפירא', Type: 'Anniversary', Day: 2, Month: 'Shevat' },
    { Name: 'אברהם רוזן', Type: 'Birthday', Day: 10, Month: 'Shevat' },
    { Name: 'משה קליין', Type: 'Birthday', Day: 7, Month: 'Adar' },
    { Name: 'חיים ברגר', Type: 'Other', Day: 11, Month: 'Nisan', Note: 'בר מצווה' }
  ],

  // הודעות (מתחלפות כל כמה שניות)
  announcements: [
    'שיעור תניא כל בוקר אחרי שחרית',
    'קידוש השבת בנדבת משפחת לוי לרגל יום ההולדת',
    'התוועדות כ״ד טבת ביום ראשון בערב'
  ]
};
