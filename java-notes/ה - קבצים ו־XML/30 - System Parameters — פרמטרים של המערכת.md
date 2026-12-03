---
publish: false
url: files/30-system-parameters
---
# חלק 30: System Parameters — פרמטרים של המערכת

אנחנו מסיימים את הנושא הזה עם משהו שנקרא **System Properties**. זה שווה־פרמטר, שווה־הכרה, סוג של משהו שכדאי שיישב לכם in the back of your mind, כי אולי תיתקלו בזה.

למרות שג'אבה עובדת על פלטפורמות שונות ומתוכננת להיות **Platform Neutral**, יש מקרים שבהם אתם כן צריכים לקבל פרמטרים ספציפיים של המערכת. כשג'אבה עולה באוויר, יש לה אוסף של properties שהיא מקבלת מאחורי הקלעים — סט קבוע של כל מיני נתונים שמגדירים את הסביבה של התהליך הזה שנקרא ג'אבה. אפשר להוסיף properties משלנו, אבל יש set שלם של built-in שמגיע out of the box. לדברים האלה קוראים **System Parameters**.

איך ניגשים אליהם? על `System` יש מתודה שנקראת **`getProperties()`** שמחזירה לכם מחלקה שיודעת לתאר את כל הפרמטרים האלה. הפרמטרים הם בסוף `String` ל־`String` — key ל־value, אין הרבה לאן לברוח. המחלקה שמכילה את כל הקשרים האלה נקראת `Properties`. ויש גם **`getProperty(name)`** שמקבל שם ומחזיר property מסוים, ו־**`setProperty(name, value)`** אם בא לכם לשתול מידע משלכם.

```java
// 1. to print all properties
System.setProperty("z1", "v1");
System.getProperties().list(System.out);
```

שימו לב מה קורה כאן. שתלתי property קטן משלי בשם `z1` עם הערך `v1`, ואז אני מושך את כל ה־`Properties`. על המחלקה `Properties` יש מתודה שנקראת **`list`** שמאפשרת להוציא החוצה את כל הרשימה. ושימו לב מה היא מקבלת: **`PrintStream` או `PrintWriter`**! היא בעצם אומרת "חבר, תן לי יעד שאליו אתה רוצה שאעביר לך את המידע". אז הבאתי לה את `System.out`, כלומר היא תדפיס למסך.

**הנה עוד מקום שבו כל הסטרימים האלה באים לידי ביטוי.** ואם הייתי רוצה, יכולתי לתת לה במקום זה סטרים שכותב לקובץ — ובום, כל ה־properties נשמרים לקובץ.

דרך נוספת, אם אני רוצה לעבור על השמות בעצמי:

```java
// 2. to get available properties names
Set<String> propertyNames = System.getProperties().stringPropertyNames();
for (String propertyName : propertyNames) {
    System.out.println(propertyName + " = " + System.getProperty(propertyName));
}
```

## איך מזריקים פרמטרים מבחוץ: מינוס D

הסטנדרט בג'אבה הוא שאם אני רוצה להעביר system parameter מבחוץ, במסגרת שורת ההפעלה, אני משתמש ב־**`-D`**:

```bash
java -Dserver.port=8080 -Denv=production com.example.MyMain
```

כלומר: `java`, רווח, מינוס D, השם והערך, ואז שם המחלקה והארגומנטים. ככה אני יכול להזריק properties כאלה מבחוץ, ואז לשלוף אותם במסגרת הקוד שלי עם `getProperty`. וככה אני יכול להעלות **את אותו תהליך בדיוק עם הגדרות שונות** — פעם על סביבת פיתוח, פעם על production, בלי לגעת בקוד. גם אם אתם לא תעשו את זה בעצמכם, אתם בטוח תראו הפעלות של תהליכים בהמשך שעושות את זה, ואז תבינו על מה מדובר.

## משתני סביבה

ליד הדבר הזה, אני מניח שכולכם מכירים, יש ברמת מערכת ההפעלה משהו שנקרא **משתני סביבה** (Environment Variables). דיברנו עליהם בהתחלה כשהתקנו את ג'אבה — `JAVA_HOME` וכל הדברים האלה. גם אלה בדרך כלל משתנים שהיינו רוצים שתהיה לנו גישה אליהם.

```java
Map<String, String> envVariables = System.getenv();
System.out.println("Environment Variables:");
for (Map.Entry<String, String> entry : envVariables.entrySet()) {
    System.out.println(entry.getKey() + ": " + entry.getValue());
}
```

על `System` יש מתודה שנקראת **`getenv()`** שמחזירה `Map` מ־`String` ל־`String`, וגם היא מאפשרת לי לחלץ את המידע.

## שאלה על החתימה: Map ולא HashMap

ורגע, שאלה בהקשר לשיעור הקודם: המתודה `getenv` מחזירה `Map<String, String>`. **איזה** Map? מה הדוקומנטציה אומרת? האם זה `HashMap`? `TreeMap`? האם זה thread-safe?

והתשובה היא: **מה אכפת לי?** מישהו כתב חתימה שמחזירה `Map`, והוא מעביר לכם בזה מסר: **you don't care**. אתה לא קורא דוקומנטציה בשביל זה, אתה לא מעז לשאול אם זה instance כזה או אחר, ואתה בטח לא זורק את המילה concurrency סתם ככה בהקשר הזה. הוא מעביר מסר: לא אכפת לי, ולא צריך להיות אכפת גם לך.

אני מדגיש את זה כי זו דוגמה מצוינת לחתימה שבאה להעביר מסר. **תמיד תחזירו את הטיפוס הכי גבוה שאפשר** — זו בדיוק אותה אבסטרקציה שדיברנו עליה כל השיעור.

## שני פרמטרים ששווה להכיר

כשמריצים את זה, רואים גזיליון ארגומנטים שג'אבה עולה איתם: מה מערכת ההפעלה, מה השפה שלה, אם אנחנו במוד debug ועוד ועוד. אני רוצה להתמקד בשניים בלבד, כי הם מסבירים משהו יפה.

**`file.separator`.** כמו שאנחנו יודעים, בווינדוס יש לנו בקסלאש ובלינוקס ובמאק יש פורוורד־סלאש. אז איך יכול להיות שאני כותב ג'אבה פעם אחת, מריץ אותה גם פה וגם פה, וכשאני מחפש קובץ היא יודעת למצוא אותו בשני המקומות?

התשובה: כשאני כותב את הג'אבה פעם אחת, מקמפל, ומריץ פעם על לינוקס ופעם על ווינדוס — **בכל אחד מה־JVM־ים האלה הוא יעלה עם `file.separator` שמכיל את התו המתאים**. ואתם יכולים לנחש שמאחורי הקלעים המחלקה `Path` וחברותיה יודעות לקרוא את הפרמטר הזה, ואיתו להבין איפה עושים את ה־break בין החוליות של הנתיב. והנה — אני כותב את הקוד פעם אחת ומריץ אותו עם פרמטרים שונים.

**`line.separator`.** אני מניח שאתם מכירים: בווינדוס ירידת שורה היא `\r\n`, ובלינוקס ובמאק זה רק `\n`. אז איך מערכת ההפעלה יודעת, כשעשיתי `readLine`, מה התו שסוגר שורה? היא קראה את `line.separator`, ידעה שאני בווינדוס, ולכן עלתה עם הערך המתאים — ולכן קיבלתי את החוויה הנכונה. ואם מישהו מכם ייקח את הקוד שלי ויריץ אותו על מאק, הוא עדיין יצליח לכתוב את הקובץ נכון ולקרוא אותו נכון, כי הוא יעלה עם ה־`line.separator` שלו.

```java
// some of the most commonly used properties are
String[] commonPropertyNames = {"line.separator", "file.separator",
                                "user.name", "user.home"};
for (String commonPropertyName : commonPropertyNames) {
    System.out.println(commonPropertyName + " = '"
            + System.getProperty(commonPropertyName) + "'");
}
```

> [!מושגים] **System Properties** — מפת `String`→`String` שהתהליך עולה איתה, מכילה מידע על הסביבה (`os.name`, `user.home`, `file.separator`, `line.separator`, `java.version` ועוד), ניתנת לקריאה עם `System.getProperty` ולהזרקה מבחוץ עם `-D`. **Environment Variables** — משתני מערכת ההפעלה עצמה, נקראים עם `System.getenv()`.

> [!פלאשבקים מגיא רונן] ב־C# המקבילה למשתני הסביבה היא `Environment.GetEnvironmentVariable("PATH")`, ולמידע על הסביבה יש את `Environment.NewLine` (שהוא בדיוק `line.separator`) ואת `Path.DirectorySeparatorChar` (שהוא בדיוק `file.separator`). אותה בעיה, אותו פתרון, שמות אחרים.

> [!לסיכום] `System.getProperties()` נותן לכם את כל ההגדרות שהתהליך עלה איתן, `System.getProperty(name)` נותן אחת ספציפית, `System.setProperty` שותל חדשה, ו־`-D` בשורת ההפעלה מזריק מבחוץ. `System.getenv()` נותן את משתני הסביבה. ו־`file.separator`ו־`line.separator` הם הסיבה שאותו קוד בדיוק עובד גם בווינדוס וגם בלינוקס.
