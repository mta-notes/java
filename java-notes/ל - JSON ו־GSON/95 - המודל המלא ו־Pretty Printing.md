---
publish: false
url: json/95-full-model
---
# חלק 95: המודל המלא ו־Pretty Printing

## דוגמה שלישית: המודל המלא

בדוגמה הבאה — וזו בעצם זו שחותמת את החלק הבסיסי בעבודה עם GSON — אני רוצה להראות את הדבר שבפועל אנחנו כנראה נרצה לעשות.

שימו לב, הנה המידע לגבי ה‑`countries` שמפורמל בתצורתו כ‑JSON. אתם זוכרים שכשראינו אותו ב‑XML ורצינו תכל'ס לטעון אותו, ראינו שאנחנו יכולים באמצעות הטכנולוגיה שנקראת JAXB לייצר מחלקות ב‑Java שמדמות את המידע שיושב לנו בקובץ ה‑XML, ואז להשתמש ב‑JAXB כאמצעי שיודע אוטומטית לברוא את המחלקות הרלוונטיות מתוך המידע שהגיע מה‑XML.

בעולם של XML דיברנו גם על XML Schema, שמאפשר לנו ביתר קלות לייצר את אותן מחלקות JAXB עם כל האנוטציות המשוגעות שלהן. אבל מרגע שהיו לנו את מחלקות ה‑JAXB — לא משנה אפילו איך הצלחנו לשים את ידינו עליהן — יכולנו פשוט להשתמש במנגנון שידע לעשות את ההמרה מהעולם ה‑XML חזרה לעולם הג'אוואי, לאובייקטים מורכבים, וכמובן גם את ההמרה ההפוכה מהעולם הג'אוואי דרך JAXB חזרה לעולם ה‑XML.

אך טבעי לצפות — וכמובן זה המצב — שיהיו לנו את היכולות האלה, ויכולות דומות, גם בעולם ה‑JSON. אנחנו רוצים להיות מסוגלים לקחת את המידע שאגור כאן בפורמט JSON‑י ולהמיר אותו למחלקות ג'אוואיות, ולעשות את זה ביתר קלות, בלי שאנחנו צריכים לבוא ולדקור ספציפית עם `JsonObject` פרטי מידע רלוונטיים, כמו שראינו בדוגמה הקודמת. הרבה יותר קל, נעים וכיף לעבוד עם אובייקטים ג'אוואיים שמדמים עבורנו את המידע, מאשר עם אובייקטים גנריים.

אז אני רוצה להראות לכם את הדוגמה הזאת, והיא יושבת כאן בתוך הדבר שנקרא `JsonModel`.

## בונים את המחלקות שמדמות את ה‑JSON

שימו לב, אני מתחיל מזה שאני מייצר מחלקה שנקראת `Countries`. אני רוצה להיות מסוגל למשוך ולטעון את המידע שיושב ב‑JSON של ה‑countries לתוך אובייקטים דומים. אז מה שאני צריך לעשות זה בעצם לבנות אובייקטים שנראים מאוד מאוד זהים למבנה של המידע ב‑JSON, ואז אני אוכל להשתמש ב‑GSON כאמצעי לעשות את ההמרה הלוך וחזור.

בניגוד ל‑JAXB, באופן הטבעי הדיפולטי אנחנו לא צריכים להתעסק פה עם הרבה אנוטציות, ולכן אנחנו יכולים גם לבנות ביתר קלות את האובייקטים האלה בעצמנו.

בואו נראה. ה‑root שלי הוא `countries`, אז הנה יש לי מחלקה שנקראת `Countries`. יש כמובן הסתמכות על **זהות של השמות**:

```java
public static class Countries {

    private List<Country> countries;

    public List<Country> getCountries() { return countries; }
    public void setCountries(List<Country> countries) { this.countries = countries; }

    @Override
    public String toString() {
        return "Countries{countries=" + countries + "}";
    }
}
```

`Countries` מכיל בתוכו — שימו לב — `List` של `Country`. גם ה‑JSON שלי מכיל מערך, אוסף של אובייקטים שהם כנראה מהסוג שאני רוצה לקרוא לו `country`. כלומר, כל המידע שאגור באובייקט הזה מבחינתי הולך להיקרא בתוך הדבר הזה שנקרא `Country`. יש לו getter, יש לו setter, יש לו `toString` — לא מעניין בכלל.

בואו נראה מה קורה בתוך האובייקט `Country`:

```java
public static class Country {

    private String name;
    private String continent;
    private Population population;
    private List<City> cities;

    // getters, setters, toString
}
```

שימו לב, בתוך `country` אחד בודד — זה מה שסימנתי בצד ימין ב‑JSON — אנחנו הולכים לראות שיש לו attribute שנקרא `name` והוא מסוג `String`, ולכן יהיה לנו גם member שנקרא `name` והוא מסוג `String`. יש לנו attribute שנקרא `continent`, אז יהיה לנו גם member שנקרא `continent`. יש לנו attribute שנקרא `population` והוא **אובייקט**, ובתוכו attributes שנקראים `year` ו‑`total`, שני מספרים:

```java
public static class Population {

    private int year;
    private int total;

    // getters, setters, toString
}
```

ולכן בונים גם ב‑Java אובייקט `Population`, יש לו שני members, `year` ו‑`total` מסוג `int`, ואנחנו מקבלים אותם על ידי זה שפשוט ב‑`Country` שלנו נשים member מסוג `Population` — שנקרא **בדיוק בשם** שהוא מצפה למצוא בתוך ה‑JSON.

יש לנו כאן, כמו שאנחנו יכולים לראות, שכל `country` מכיל אוסף של `cities`. כולם נמצאים תחת ה‑attribute שנקרא `cities`, שמכיל מערך של אובייקטים שמכילים `name` ו‑`isCapital`. שימו לב, עשינו כאן במקום מערך — `List`. וכל אחד מהאובייקטים האלה ייקרא אצלנו `City`:

```java
public static class City {

    private String name;
    private boolean isCapital;

    // getters, setters, toString
}
```

הנה יש לי כאן את האובייקט `City`, ו‑`City` מכיל כאמור `name` מסוג `String` ו‑`isCapital` מסוג `boolean`, וכן הלאה וכן הלאה.

כלומר, בעצם מה שעשינו זה לבנות אחד לאחד את האובייקטים שמדמים את המידע ה‑JSON‑י שיושב לנו ביד, ושאליו היינו רוצים להעביר את האובייקטים שלנו.

```mermaid
classDiagram
    class Countries {
        List~Country~ countries
    }
    class Country {
        String name
        String continent
        Population population
        List~City~ cities
    }
    class Population {
        int year
        int total
    }
    class City {
        String name
        boolean isCapital
    }
    Countries --> Country
    Country --> Population
    Country --> City
```

> [!הרחבה משעממת] במאמר מוסגר: נעזרנו ב‑XML Schema בעולם ה‑XML כדי לעשות את ההמרה בין העולם ה‑XML לאותן מחלקות שיודעות לקחת את המידע. שוב, ב‑JAXB מעורבות בזה הרבה אנוטציות ומכאן הרבה מאוד בלגן. יש כלי, כמובן, שנקרא **JSON Schema**, שהוא המקבילה של XML Schema, וגם כאן יש כלים שיכולים לקחת את ה‑JSON Schema ולבנות באמצעותו את המחלקות הרלוונטיות. אני לא מראה בקורס הזה את ה‑JSON Schema — אין פה הרבה התעסקות עם אנוטציות ולכן אפשר ביתר קלות לבנות את האובייקטים האלה בעצמכם. אבל אתם יותר ממעודדים לקרוא על זה לבד ולהחליט שאתם רוצים לשלב גם בפרויקט שלכם עבודה עם JSON Schema, ולו רק כדי להקל על האקט הסיזיפי הזה של הגדרת המחלקות, שכל תפקידן הוא רק לטעון את המידע ה‑JSON‑י.

## הפונקציות שמבצעות את ההמרה

אחרי שהגדרתי את כל המחלקות האלה — כולן, אגב, מוגדרות כמחלקות פנימיות סטטיות בתוך הקובץ שנקרא `JsonModel` — מה שאני רוצה לעשות זה את הדבר הבא. כתבתי כאן פונקציה שנקראת `extractCountriesFromFile`. המטרה כאן תהיה לטעון את כל המידע שיושב בתוך הקובץ `world.json`, ולהמיר אותו אוטומטית למופע של `Countries` שראינו לפני כן. ואז יהיה לי קל מאוד לקחת את ה‑`Countries` הזה ולזרום ממנו לאוסף ה‑`cities`, ומכל `city` ל‑`isCapital`, וכן הלאה וכן הלאה. הרבה יותר נוח, תסכימו איתי, מהחוויה הזאת שבה אני חייב לדקור כל אחד מהמידעים בצורה מפורשת.

```java
public static Countries extractCountriesFromFile() throws IOException {
    Gson gson = new Gson();
    File file = new File("world.json");

    try (FileReader reader = new FileReader(file)) {
        return gson.fromJson(reader, Countries.class);
    }
}
```

שימו לב מה עשיתי כאן. יצרתי מופע של `Gson`, הרמתי אובייקט `File` שמתאר את הקובץ `world.json`, ופשוט קראתי למתודה `fromJson`. הפעם העברתי בארגומנט הראשון לא `String`, אלא פשוט את התוכן של איזה **Reader** — במקרה שלי `FileReader` — שיודע לקרוא את כל המידע מתוך הקובץ `world.json`. ואני רומז ל‑GSON שהמידע שחוזר לי יהיה מהסוג של `Countries.class`.

ושימו לב, ה‑return value אוטומטית יהיה כמובן מהסוג שהעברתי בארגומנט השני, והנה אני מקבל כאן חזרה מופע של `Countries`. מאחורי הקלעים GSON משתמשת ב‑Reflection כדי לנתח את המבנה של `Countries` ולקחת את המידע שנתון פה ב‑`world.json`. היא מצפה כמובן לראות **התאמה מוחלטת** מבחינת השמות של כל ה‑attributes בעולם ה‑JSON‑י ל‑members הרלוונטיים בעולם של Java. ואם היא מוצאת התאמה מוחצת שכזו, היא כמובן מבצעת יצירה של כל המחלקות — של `Countries`, של `City`, של `Population` וכן הלאה וכן הלאה — ומחזירה רפרנס לאותו `Countries` שאנחנו מקבלים כאן.

ברכות, עשינו את המעבר מ‑JSON String חזרה לעולם הג'אוואי.

בכיוון השני, שימו לב, יש פה פונקציה שממש בונה אובייקט `Countries` חדש לחלוטין, ואז קוראת לפונקציה שנקראת `convertToJsonString`:

```java
public static String convertToJsonString(Countries countries) {
    Gson gson = new Gson();
    return gson.toJson(countries);
}
```

היא מקבלת איזה מופע של `Countries`, פשוט קוראת ל‑`toJson` ומעבירה לו את המופע. את זה כבר ראינו גם בדוגמה הקודמת — איך אני יכול לקחת כל מידע ג'אוואי כזה או אחר ולהמיר אותו לפורמט ה‑JSON שלו.

הפונקציה שבונה `Countries` חדשים נראית בערך ככה — היא בונה אובייקט `Countries` חדש, ודוחפת לתוכו איזו מדינה עם שתי ערים כאלה ואחרות, סתם בשביל הכיף:

```java
Countries countries = new Countries();

City jerusalem = new City();
jerusalem.setName("Jerusalem");
jerusalem.setCapital(true);

City telAviv = new City();
telAviv.setName("Tel Aviv");
telAviv.setCapital(false);

Country israel = new Country();
israel.setName("Israel");
israel.setContinent("Asia");
israel.setCities(Arrays.asList(jerusalem, telAviv));

countries.setCountries(Arrays.asList(israel));
```

אם אנחנו נפעיל עכשיו את הדוגמה הזאת, אנחנו רואים כאן קודם כול את ה‑`toString` של `Countries` — זה כאמור רק ה‑`toString` של האובייקט הג'אוואי `Countries` שקיבלנו אחרי ששלפנו והחזרנו אותו מתוך קובץ ה‑JSON. ואתם יכולים לראות כמובן שה‑`Countries` מכיל את כל המידע הרלוונטי. אני לא עובר על זה, זה משעמם.

מה שיותר מעניין להראות לכם זו בעצם השורה השנייה, שבה לקחנו את ה‑`Countries` שבניתי כאן — countries חדשים לגמרי — ואני מקבל אותם בפורמט של JSON. במקרה שלי הוא מכיל מערך שמכיל אובייקט אחד שמתאר את ה‑`country` היחיד שיש שם, וה‑`country` הזה מכיל את ה‑`name` ואת ה‑`continent` ואת ה‑`population` וכן הלאה וכן הלאה.

## Pretty Printing

עכשיו אתם יכולים לבוא ולהגיד, בצדק, שקצת קשה מאוד לקרוא את ה‑JSON הזה בתצורה של שורה אחת ארוכה ככה. ואולי יותר נוח לפרמל אותו בצורה מסודרת: שממש נראה את ה‑attributes, ואם זה מערך אני יורד למטה שורה אחרי שורה.

אז סתם בשביל הכיף, ורק כדי ללמד אתכם — אפשר לבקש מ‑GSON להדפיס לנו, או לעשות את הקונברט, למה שנקרא **pretty JSON**. כשתראו pretty JSON, הכוונה היא ל‑JSON שהוא פשוט מעומד יפה, שורה אחרי שורה, ואחר כך קל יותר לעקוב עליו ולהבין מי נגד מי.

הנה הפונקציה שנקראת `convertToJsonStringPretty`:

```java
public static String convertToJsonStringPretty(Countries countries) {
    Gson gson = new GsonBuilder()
            .setPrettyPrinting()
            .create();

    return gson.toJson(countries);
}
```

הדרך שבה אני עושה את זה היא פשוט לייצר את המופע של `Gson` **לא** באמצעות הקונסטרקטור הפשוט, `Gson gson = new Gson()`, אלא לייצר מופע של **GsonBuilder**, ועליו לקרוא לפונקציה `setPrettyPrinting`, שזו הוראה ל‑GSON מאחורי הקלעים לייצר את הסטרינגים שהוא מייצר בתצורה של pretty JSON. ואז לקרוא למתודה `create`, שהלכה למעשה מחזירה לי מופע של אותו `Gson` שראינו קודם — פשוט לא מייצרת אותו באמצעות הקונסטרקטור הדיפולטי.

ואז אותה קריאה ל‑`gson.toJson` על האובייקט `Countries` מחזירה לי כאמור את ה‑JSON בצורה מסודרת:

```json
{
  "countries": [
    {
      "name": "Israel",
      "continent": "Asia",
      "cities": [
        {
          "name": "Jerusalem",
          "isCapital": true
        },
        {
          "name": "Tel Aviv",
          "isCapital": false
        }
      ]
    }
  ]
}
```

> [!מושגים] **GsonBuilder** — מחלקה שמאפשרת לנו לקנפג ולקסטם את המופע של `Gson` לפני שאנחנו יוצרים אותו. קוראים עליה שרשרת של מתודות הגדרה, ובסוף `create()` שמחזירה את המופע. עוד רגע נראה שדרכה אפשר לעשות הרבה יותר מ‑pretty printing.

> [!לסיכום] זה בעצם מסכם לנו את החלק הבסיסי של עבודה עם GSON: העבודה עם אובייקטים בסיסיים, היכולת לעבוד עם הדבר שנקרא `JsonObject` ולדקור פרטי מידע בסיסיים, והעבודה עם JSON Model — שבו אנחנו בונים מחלקות ג'אוואיות שמדמות את מבנה ה‑JSON, ומשתמשים באותן פונקציות `fromJson` ו‑`toJson` כדי לעשות את ההמרה בין שני העולמות האלה.
