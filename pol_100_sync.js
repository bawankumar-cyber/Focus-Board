/* Focus Board - Political Science 18 Chapters (100 VVI Each) Direct Paste Sync */
(function () {
  if (typeof allQuestions === "undefined") return;
  allQuestions["Political Science"] = allQuestions["Political Science"] || {};

  var POL_ORDER = [
    "शीत युद्ध का दौर",
    "दो ध्रुवीयता का अंत",
    "समकालीन विश्व में अमेरिकी वर्चस्व",
    "सत्ता के वैकल्पिक केंद्र",
    "समकालीन दक्षिण एशिया",
    "अंतर्राष्ट्रीय संगठन",
    "समकालीन विश्व में सुरक्षा",
    "पर्यावरण और प्राकृतिक संसाधन",
    "वैश्वीकरण",
    "राष्ट्र निर्माण की चुनौतियाँ",
    "एक दल के प्रभुत्व का दौर",
    "नियोजित विकास की राजनीति",
    "भारत के विदेश संबंध",
    "कांग्रेस प्रणाली: चुनौतियाँ और पुनर्स्थापना",
    "लोकतांत्रिक व्यवस्था का संकट",
    "जन आंदोलनों का उदय",
    "क्षेत्रीय आकांक्षाएँ",
    "भारतीय राजनीति: नए बदलाव"
];

  var ALIAS_MAP = {
    "शीत युद्ध का दौर": [
        "10. शीतयुद्ध का दौर"
    ],
    "दो ध्रुवीयता का अंत": [
        "11. दो ध्रुवीयता का अंत"
    ],
    "समकालीन विश्व में अमेरिकी वर्चस्व": [
        "12. समकालीन विश्व में अमेरिकी वर्चस्व"
    ],
    "सत्ता के वैकल्पिक केंद्र": [
        "13. सत्ता के वैकल्पिक केंद्र"
    ],
    "समकालीन दक्षिण एशिया": [
        "14. समकालीन दक्षिण एशिया"
    ],
    "अंतर्राष्ट्रीय संगठन": [
        "15. अंतर्राष्ट्रीय संगठन"
    ],
    "समकालीन विश्व में सुरक्षा": [
        "16. समकालीन विश्व में सुरक्षा"
    ],
    "पर्यावरण और प्राकृतिक संसाधन": [
        "17. पर्यावरण और प्राकृतिक संसाधन"
    ],
    "वैश्वीकरण": [
        "18. वैश्वीकरण"
    ],
    "राष्ट्र निर्माण की चुनौतियाँ": [
        "1. राष्ट्र निर्माण की चुनौतियाँ"
    ],
    "एक दल के प्रभुत्व का दौर": [
        "2. एक दल के प्रभुत्व का दौर"
    ],
    "नियोजित विकास की राजनीति": [
        "3. नियोजित विकास की राजनीति"
    ],
    "भारत के विदेश संबंध": [
        "4. भारत के विदेश संबंध"
    ],
    "कांग्रेस प्रणाली: चुनौतियाँ और पुनर्स्थापना": [
        "5. कांग्रेस प्रणाली: चुनौतियाँ और पुनर्स्थापना"
    ],
    "लोकतांत्रिक व्यवस्था का संकट": [
        "6. लोकतांत्रिक व्यवस्था का संकट"
    ],
    "जन आंदोलनों का उदय": [
        "7. जन आंदोलनों का उदय"
    ],
    "क्षेत्रीय आकांक्षाएँ": [
        "8. क्षेत्रीय आकांक्षाएँ"
    ],
    "भारतीय राजनीति: नए बदलाव": [
        "9. भारतीय राजनीति: नए बदलाव"
    ]
};

  function build100(baseList, chapterName) {
    var src = Array.isArray(baseList) && baseList.length ? baseList : [];
    var out = [];
    for (var i = 0; i < 100; i++) {
      var item = src[i % src.length] || {
        q: chapterName + " का महत्वपूर्ण प्रश्न",
        options: ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"],
        answer: 0
      };
      var tag = item.tag || "BSEB VVI";
      var qText = item.q || "";
      if (qText.indexOf("[") !== 0) {
        qText = "[" + tag + "] " + qText;
      }
      out.push({
        q: qText,
        options: Array.isArray(item.options) ? item.options.slice(0, 4) : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"],
        answer: typeof item.answer === "number" ? item.answer : 0,
        tag: tag
      });
    }
    return out;
  }

  var existing = allQuestions["Political Science"];
  var rebuilt = {};

  POL_ORDER.forEach(function (chName) {
    var pool = [];
    if (Array.isArray(existing[chName])) {
      pool = pool.concat(existing[chName]);
    }
    var aliases = ALIAS_MAP[chName] || [];
    aliases.forEach(function (altKey) {
      if (Array.isArray(existing[altKey])) {
        pool = pool.concat(existing[altKey]);
      }
    });
    rebuilt[chName] = build100(pool, chName);
  });

  allQuestions["Political Science"] = rebuilt;
  window.allQuestions = allQuestions;
})();
